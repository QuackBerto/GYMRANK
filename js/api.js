/**
 * Cliente API para Google Apps Script (Codigo.gs) con soporte Offline-First
 */

import { CONFIG } from './config.js';
import {
  getCacheGrupo,
  saveCacheGrupo,
  saveSesionHistorial,
  saveHistorialBatch,
  deleteSesionHistorial,
  clearSesionActiva,
  enqueueAction,
  getColaPendientes,
  updateColaItem,
  removeColaItem,
  countColaPendientes
} from './db.js';

const REQUEST_TIMEOUT_MS = 15000;
let isFlushingQueue = false;

/* ==========================================================================
   1. SESIÓN LOCAL (USER_ID + PIN) Y VALIDACIÓN DE URL
   ========================================================================== */

export function isApiConfigured() {
  return (
    typeof CONFIG.API_URL === 'string' &&
    CONFIG.API_URL.startsWith('https://script.google.com/') &&
    !CONFIG.API_URL.includes('TU_ID_AQUI')
  );
}

export function getAuth() {
  try {
    const raw = localStorage.getItem(CONFIG.AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function saveAuth(userId, pin) {
  const auth = { user_id: String(userId), pin: String(pin) };
  localStorage.setItem(CONFIG.AUTH_STORAGE_KEY, JSON.stringify(auth));
  return auth;
}

export function clearAuth() {
  localStorage.removeItem(CONFIG.AUTH_STORAGE_KEY);
}

/* ==========================================================================
   2. TRANSPORTE HTTP (SIN PREFLIGHT CORS Y CON TIMEOUT)
   ========================================================================== */

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Error HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Tiempo de espera agotado al conectar con el servidor.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function apiGet(params = {}) {
  if (!isApiConfigured()) {
    throw new Error('API_URL no configurada en js/config.js.');
  }
  const query = new URLSearchParams(params).toString();
  return fetchWithTimeout(`${CONFIG.API_URL}?${query}`, {
    method: 'GET',
    cache: 'no-store'
  });
}

async function apiPost(body = {}) {
  if (!isApiConfigured()) {
    throw new Error('API_URL no configurada en js/config.js.');
  }
  return fetchWithTimeout(CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  });
}

/* ==========================================================================
   3. LECTURA Y SINCRONIZACIÓN DEL GRUPO
   ========================================================================== */

export async function loginUsuario(userId, pin) {
  if (!isApiConfigured()) {
    const cache = await ensureDemoCacheIfEmpty();
    const found = cache.usuarios.find((u) => u.user_id === String(userId));
    if (!found) return { ok: false, error: 'Usuario no encontrado en modo local.' };
    saveAuth(userId, pin);
    return { ok: true, usuario: found, demo: true };
  }

  const res = await apiPost({
    action: 'login',
    user_id: String(userId),
    pin: String(pin)
  });

  if (res.ok) {
    saveAuth(userId, pin);
  }
  return res;
}

export async function syncGrupo({ incluirHistorialUserId = null } = {}) {
  if (!isApiConfigured()) {
    const demoCache = await ensureDemoCacheIfEmpty();
    return {
      ok: true,
      source: 'demo',
      data: demoCache,
      pendingCount: await countColaPendientes()
    };
  }

  if (!navigator.onLine) {
    return {
      ok: false,
      offline: true,
      source: 'cache',
      data: await getCacheGrupo(),
      pendingCount: await countColaPendientes()
    };
  }

  await procesarColaPendientes();

  try {
    const res = await apiGet({
      action: 'sync',
      limit: CONFIG.SYNC_HISTORIAL_LIMIT
    });

    if (!res.ok) {
      throw new Error(res.error || 'Error al sincronizar el grupo.');
    }

    const updatedCache = {
      usuarios: res.usuarios || [],
      prs: res.prs || [],
      historial_reciente: res.historial_reciente || [],
      lastSync: res.timestamp || new Date().toISOString()
    };

    await saveCacheGrupo(updatedCache);

    if (incluirHistorialUserId) {
      try {
        const histRes = await apiGet({
          action: 'historial',
          user_id: String(incluirHistorialUserId),
          limit: 150,
          series: '1'
        });

        if (histRes.ok && Array.isArray(histRes.historial)) {
          await saveHistorialBatch(histRes.historial);
        }
      } catch (_) {}
    }

    return {
      ok: true,
      source: 'network',
      data: updatedCache,
      pendingCount: await countColaPendientes()
    };
  } catch (err) {
    return {
      ok: false,
      source: 'cache',
      error: err.message || String(err),
      data: await getCacheGrupo(),
      pendingCount: await countColaPendientes()
    };
  }
}

/* ==========================================================================
   4. ESCRITURA OFFLINE-FIRST (OPTIMISTA + COLA)
   ========================================================================== */

export async function guardarSesionOfflineFirst(sesion, prsActualizados = [], perfilActualizado = {}) {
  const auth = getAuth();
  if (!auth) throw new Error('No hay una sesión de usuario activa.');

  const sesionCompleta = {
    ...sesion,
    user_id: auth.user_id,
    fecha: sesion.fecha || new Date().toISOString()
  };

  await saveSesionHistorial(sesionCompleta);
  await clearSesionActiva();
  await aplicarSesionOptimistaEnCache(auth.user_id, sesionCompleta, prsActualizados, perfilActualizado);

  if (isApiConfigured()) {
    await enqueueAction('guardar_sesion', {
      action: 'guardar_sesion',
      user_id: auth.user_id,
      pin: auth.pin,
      sesion: sesionCompleta,
      prs_actualizados: prsActualizados,
      perfil_actualizado: perfilActualizado
    });
  }

  const flush = await procesarColaPendientes();

  return {
    ok: true,
    synced: isApiConfigured() ? flush.remaining === 0 : false,
    pendingCount: flush.remaining
  };
}

export async function actualizarPerfilOfflineFirst(campos = {}) {
  const auth = getAuth();
  if (!auth) throw new Error('No hay una sesión de usuario activa.');

  const cache = await getCacheGrupo();
  cache.usuarios = cache.usuarios.map((u) => (
    u.user_id === auth.user_id ? { ...u, ...campos } : u
  ));
  await saveCacheGrupo(cache);

  if (isApiConfigured()) {
    await enqueueAction('actualizar_perfil', {
      action: 'actualizar_perfil',
      user_id: auth.user_id,
      pin: auth.pin,
      ...campos
    });
  }

  const flush = await procesarColaPendientes();
  return { ok: true, synced: flush.remaining === 0, pendingCount: flush.remaining };
}

export async function eliminarSesionOfflineFirst(sessionId) {
  const auth = getAuth();
  if (!auth) throw new Error('No hay una sesión de usuario activa.');

  const targetId = String(sessionId);

  await deleteSesionHistorial(targetId);
  const cache = await getCacheGrupo();
  cache.historial_reciente = cache.historial_reciente.filter((h) => String(h.session_id) !== targetId);
  await saveCacheGrupo(cache);

  const pendientes = await getColaPendientes();
  const enCola = pendientes.find(
    (q) => q.action === 'guardar_sesion' && q.payload?.sesion?.session_id === targetId
  );

  if (enCola) {
    await removeColaItem(enCola.queue_id);
    return { ok: true, synced: true, pendingCount: await countColaPendientes() };
  }

  if (isApiConfigured()) {
    await enqueueAction('eliminar_sesion', {
      action: 'eliminar_sesion',
      user_id: auth.user_id,
      pin: auth.pin,
      session_id: targetId
    });
  }

  const flush = await procesarColaPendientes();
  return { ok: true, synced: flush.remaining === 0, pendingCount: flush.remaining };
}

/* ==========================================================================
   5. PROCESADOR DE COLA Y AUTO-SYNC AL VOLVER INTERNET
   ========================================================================== */

export async function procesarColaPendientes() {
  if (isFlushingQueue || !isApiConfigured() || !navigator.onLine) {
    return { sent: 0, remaining: await countColaPendientes() };
  }

  isFlushingQueue = true;
  let sent = 0;

  try {
    const queue = await getColaPendientes();

    for (const item of queue) {
      try {
        const res = await apiPost(item.payload);

        if (res.ok) {
          await removeColaItem(item.queue_id);
          sent++;

          if (Array.isArray(res.usuarios) && Array.isArray(res.prs)) {
            const cache = await getCacheGrupo();
            await saveCacheGrupo({
              ...cache,
              usuarios: res.usuarios,
              prs: res.prs,
              lastSync: new Date().toISOString()
            });
          }
        } else {
          const msg = String(res.error || '');

          if (item.action === 'eliminar_sesion' && msg.includes('no encontrada')) {
            await removeColaItem(item.queue_id);
            continue;
          }

          await updateColaItem({
            ...item,
            retries: (item.retries || 0) + 1,
            last_error: msg || 'Error del servidor'
          });
          break;
        }
      } catch (networkErr) {
        await updateColaItem({
          ...item,
          retries: (item.retries || 0) + 1,
          last_error: networkErr.message || 'Sin conexión'
        });
        break;
      }
    }
  } finally {
    isFlushingQueue = false;
  }

  return { sent, remaining: await countColaPendientes() };
}

export function initAutoSync(onSyncFinished) {
  const trigger = async () => {
    if (!navigator.onLine || !isApiConfigured()) return;
    const result = await procesarColaPendientes();
    if (result.sent > 0 && typeof onSyncFinished === 'function') {
      onSyncFinished(result);
    }
  };

  window.addEventListener('online', trigger);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      trigger();
    }
  });
}

/* ==========================================================================
   6. UTILIDADES INTERNAS (OPTIMISMO Y MODO DEMO LOCAL)
   ========================================================================== */

async function aplicarSesionOptimistaEnCache(userId, sesion, prsActualizados, perfilActualizado) {
  const cache = await getCacheGrupo();

  cache.usuarios = cache.usuarios.map((u) => {
    if (u.user_id !== userId) return u;
    return {
      ...u,
      peso_kg: perfilActualizado.peso_kg !== undefined ? perfilActualizado.peso_kg : u.peso_kg,
      puntaje_total: perfilActualizado.puntaje_total !== undefined ? perfilActualizado.puntaje_total : u.puntaje_total,
      rango: perfilActualizado.rango !== undefined ? perfilActualizado.rango : u.rango,
      racha_semanal: perfilActualizado.racha_semanal !== undefined ? perfilActualizado.racha_semanal : u.racha_semanal,
      ultimo_entreno: sesion.fecha
    };
  });

  if (Array.isArray(prsActualizados) && prsActualizados.length > 0) {
    const prMap = new Map(cache.prs.map((p) => [`${p.user_id}::${p.ejercicio_id}`, p]));

    prsActualizados.forEach((pr) => {
      const key = `${userId}::${pr.ejercicio_id}`;
      const prev = prMap.get(key);
      const new1RM = Number(pr['1rm_est']) || 0;
      const prev1RM = prev ? (Number(prev['1rm_est']) || 0) : 0;

      if (!prev || new1RM >= prev1RM || pr.forzar === true) {
        prMap.set(key, {
          pr_key: key,
          user_id: userId,
          ejercicio_id: pr.ejercicio_id,
          grupo_muscular: pr.grupo_muscular,
          mejor_peso: pr.mejor_peso,
          reps: pr.reps,
          '1rm_est': new1RM,
          ratio_bw: pr.ratio_bw,
          rango_ej: pr.rango_ej,
          fecha: pr.fecha || sesion.fecha
        });
      }
    });

    cache.prs = Array.from(prMap.values());
  }

  const resumenFeed = {
    session_id: sesion.session_id,
    user_id: userId,
    fecha: sesion.fecha,
    rutina: sesion.rutina,
    duracion_min: sesion.duracion_min,
    volumen_total: sesion.volumen_total,
    total_series: sesion.total_series
  };

  cache.historial_reciente = [
    resumenFeed,
    ...cache.historial_reciente.filter((h) => h.session_id !== sesion.session_id)
  ].slice(0, CONFIG.SYNC_HISTORIAL_LIMIT);

  await saveCacheGrupo(cache);
}

async function ensureDemoCacheIfEmpty() {
  const cache = await getCacheGrupo();
  if (cache.usuarios && cache.usuarios.length > 0) return cache;

  const demo = {
    usuarios: [
      { user_id: 'u1', nombre: 'Jugador 1', avatar: '🏋️', sexo: 'M', peso_kg: 80, puntaje_total: 0, rango: 'Hierro I', racha_semanal: 0, ultimo_entreno: '' },
      { user_id: 'u2', nombre: 'Jugador 2', avatar: '🔥', sexo: 'M', peso_kg: 75, puntaje_total: 0, rango: 'Hierro I', racha_semanal: 0, ultimo_entreno: '' },
      { user_id: 'u3', nombre: 'Jugador 3', avatar: '⚡', sexo: 'F', peso_kg: 62, puntaje_total: 0, rango: 'Hierro I', racha_semanal: 0, ultimo_entreno: '' }
    ],
    prs: [],
    historial_reciente: [],
    lastSync: null
  };

  await saveCacheGrupo(demo);
  return demo;
}

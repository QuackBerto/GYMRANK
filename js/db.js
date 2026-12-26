/**
 * Capa de persistencia local en IndexedDB (Offline-First)
 * Almacenes:
 *  - kv              -> sesion_activa, cache_grupo, ajustes locales
 *  - historial       -> sesiones terminadas (indexadas por user_id y fecha)
 *  - rutinas         -> plantillas de entrenamiento editables
 *  - cola_pendientes -> outbox de peticiones POST pendientes de subir a Sheets
 */

import { CONFIG } from './config.js';

const STORES = {
  KV: 'kv',
  HISTORIAL: 'historial',
  RUTINAS: 'rutinas',
  COLA: 'cola_pendientes'
};

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(CONFIG.DB_NAME, CONFIG.DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.KV)) {
        db.createObjectStore(STORES.KV, { keyPath: 'key' });
      }

      if (!db.objectStoreNames.contains(STORES.HISTORIAL)) {
        const hist = db.createObjectStore(STORES.HISTORIAL, { keyPath: 'session_id' });
        hist.createIndex('by_user', 'user_id', { unique: false });
        hist.createIndex('by_fecha', 'fecha', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.RUTINAS)) {
        const rut = db.createObjectStore(STORES.RUTINAS, { keyPath: 'rutina_id' });
        rut.createIndex('by_user', 'user_id', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.COLA)) {
        const cola = db.createObjectStore(STORES.COLA, { keyPath: 'queue_id' });
        cola.createIndex('by_created', 'created_at', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('No se pudo abrir IndexedDB'));
    };
  });

  return dbPromise;
}

function runTx(storeName, mode, operation) {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;

    try {
      result = operation(store, tx);
    } catch (err) {
      reject(err);
      return;
    }

    if (result && typeof result.onsuccess !== 'undefined') {
      result.onsuccess = () => resolve(result.result);
      result.onerror = () => reject(result.error);
    } else {
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transacción abortada'));
    }
  }));
}

/* ==========================================================================
   1. CLAVE-VALOR (Sesión activa y caché del grupo)
   ========================================================================== */

export async function kvGet(key, fallback = null) {
  const row = await runTx(STORES.KV, 'readonly', (s) => s.get(key));
  return row ? row.value : fallback;
}

export async function kvSet(key, value) {
  return runTx(STORES.KV, 'readwrite', (s) => s.put({
    key,
    value,
    updated_at: new Date().toISOString()
  }));
}

export async function kvDelete(key) {
  return runTx(STORES.KV, 'readwrite', (s) => s.delete(key));
}

export const getSesionActiva = () => kvGet('sesion_activa', null);
export const saveSesionActiva = (sesion) => kvSet('sesion_activa', sesion);
export const clearSesionActiva = () => kvDelete('sesion_activa');

export const getCacheGrupo = () => kvGet('cache_grupo', {
  usuarios: [],
  prs: [],
  historial_reciente: [],
  lastSync: null
});

export const saveCacheGrupo = (data) => kvSet('cache_grupo', {
  usuarios: Array.isArray(data.usuarios) ? data.usuarios : [],
  prs: Array.isArray(data.prs) ? data.prs : [],
  historial_reciente: Array.isArray(data.historial_reciente) ? data.historial_reciente : [],
  lastSync: data.lastSync || new Date().toISOString()
});

/* ==========================================================================
   2. HISTORIAL LOCAL Y BÚSQUEDA DE MARCAS ANTERIORES
   ========================================================================== */

export async function saveSesionHistorial(sesion) {
  if (!sesion || !sesion.session_id) return;
  return runTx(STORES.HISTORIAL, 'readwrite', (s) => s.put(sesion));
}

export async function saveHistorialBatch(sesiones = []) {
  if (!Array.isArray(sesiones) || !sesiones.length) return;
  return runTx(STORES.HISTORIAL, 'readwrite', (s) => {
    sesiones.forEach((item) => {
      if (item && item.session_id) {
        s.put(item);
      }
    });
  });
}

export async function getHistorialUsuario(userId, limit = 100) {
  const all = await runTx(STORES.HISTORIAL, 'readonly', (s) => {
    if (!userId) return s.getAll();
    return s.index('by_user').getAll(String(userId));
  });

  return (all || [])
    .sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')))
    .slice(0, limit);
}

export async function deleteSesionHistorial(sessionId) {
  if (!sessionId) return;
  return runTx(STORES.HISTORIAL, 'readwrite', (s) => s.delete(String(sessionId)));
}

export async function getUltimasSeriesEjercicio(userId, ejercicioId) {
  const historial = await getHistorialUsuario(userId, 120);

  for (const sesion of historial) {
    const lista = Array.isArray(sesion.series) ? sesion.series : [];
    const bloque = lista.find((ej) => ej.ejercicio_id === ejercicioId && Array.isArray(ej.sets) && ej.sets.length > 0);
    if (bloque) {
      return {
        fecha: sesion.fecha,
        rutina: sesion.rutina,
        sets: bloque.sets
      };
    }
  }
  return null;
}

/* ==========================================================================
   3. RUTINAS / PLANTILLAS LOCALES
   ========================================================================== */

const RUTINAS_BASE = [
  {
    idSuffix: 'empuje',
    nombre: 'Empuje (Pecho / Hombro / Tríceps)',
    ejercicios: ['press_banca', 'press_inclinado_manc', 'press_militar', 'elevaciones_lat', 'extension_triceps']
  },
  {
    idSuffix: 'jalon',
    nombre: 'Jalón (Espalda / Bíceps)',
    ejercicios: ['peso_muerto', 'jalon_pecho', 'remo_polea', 'curl_barra', 'curl_mancuerna']
  },
  {
    idSuffix: 'pierna',
    nombre: 'Pierna y Core',
    ejercicios: ['sentadilla_libre', 'prensa_pierna', 'peso_muerto_rumano', 'extension_cuadriceps', 'curl_femoral', 'crunch_polea']
  }
];

export async function getRutinasUsuario(userId) {
  const uid = String(userId || 'default');
  let rutinas = await runTx(STORES.RUTINAS, 'readonly', (s) => s.index('by_user').getAll(uid));

  if (!rutinas || rutinas.length === 0) {
    rutinas = RUTINAS_BASE.map((r) => ({
      rutina_id: `${uid}_${r.idSuffix}`,
      user_id: uid,
      nombre: r.nombre,
      ejercicios: [...r.ejercicios],
      updated_at: new Date().toISOString()
    }));

    await runTx(STORES.RUTINAS, 'readwrite', (s) => {
      rutinas.forEach((r) => s.put(r));
    });
  }

  return rutinas.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
}

export async function saveRutina(rutina) {
  const item = {
    rutina_id: rutina.rutina_id || `rut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    user_id: String(rutina.user_id || 'default'),
    nombre: String(rutina.nombre || 'Nueva rutina').trim(),
    ejercicios: Array.isArray(rutina.ejercicios) ? rutina.ejercicios : [],
    updated_at: new Date().toISOString()
  };

  await runTx(STORES.RUTINAS, 'readwrite', (s) => s.put(item));
  return item;
}

export async function deleteRutina(rutinaId) {
  return runTx(STORES.RUTINAS, 'readwrite', (s) => s.delete(String(rutinaId)));
}

/* ==========================================================================
   4. COLA OFFLINE (OUTBOX PARA SINCRONIZACIÓN)
   ========================================================================== */

export async function enqueueAction(action, payload) {
  const item = {
    queue_id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    action,
    payload,
    created_at: new Date().toISOString(),
    retries: 0,
    last_error: null
  };

  await runTx(STORES.COLA, 'readwrite', (s) => s.put(item));
  return item;
}

export async function getColaPendientes() {
  const items = await runTx(STORES.COLA, 'readonly', (s) => s.getAll());
  return (items || []).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
}

export async function updateColaItem(item) {
  return runTx(STORES.COLA, 'readwrite', (s) => s.put(item));
}

export async function removeColaItem(queueId) {
  return runTx(STORES.COLA, 'readwrite', (s) => s.delete(String(queueId)));
}

export async function countColaPendientes() {
  return runTx(STORES.COLA, 'readonly', (s) => s.count());
}

/* ==========================================================================
   5. RESPALDO MANUAL EN JSON Y LIMPIEZA
   ========================================================================== */

export async function exportBackupJSON() {
  const [kv, historial, rutinas, cola] = await Promise.all([
    runTx(STORES.KV, 'readonly', (s) => s.getAll()),
    runTx(STORES.HISTORIAL, 'readonly', (s) => s.getAll()),
    runTx(STORES.RUTINAS, 'readonly', (s) => s.getAll()),
    runTx(STORES.COLA, 'readonly', (s) => s.getAll())
  ]);

  return JSON.stringify({
    app: CONFIG.APP_NAME,
    version: CONFIG.APP_VERSION,
    exported_at: new Date().toISOString(),
    data: { kv, historial, rutinas, cola }
  }, null, 2);
}

export async function importBackupJSON(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!parsed || !parsed.data) {
    throw new Error('Archivo de respaldo no válido.');
  }

  const { kv = [], historial = [], rutinas = [], cola = [] } = parsed.data;

  await Promise.all([
    runTx(STORES.KV, 'readwrite', (s) => kv.forEach((x) => x.key && s.put(x))),
    runTx(STORES.HISTORIAL, 'readwrite', (s) => historial.forEach((x) => x.session_id && s.put(x))),
    runTx(STORES.RUTINAS, 'readwrite', (s) => rutinas.forEach((x) => x.rutina_id && s.put(x))),
    runTx(STORES.COLA, 'readwrite', (s) => cola.forEach((x) => x.queue_id && s.put(x)))
  ]);

  return {
    historial: historial.length,
    rutinas: rutinas.length,
    cola: cola.length
  };
}

export async function clearAllLocalData() {
  await Promise.all([
    runTx(STORES.KV, 'readwrite', (s) => s.clear()),
    runTx(STORES.HISTORIAL, 'readwrite', (s) => s.clear()),
    runTx(STORES.RUTINAS, 'readwrite', (s) => s.clear()),
    runTx(STORES.COLA, 'readwrite', (s) => s.clear())
  ]);
}

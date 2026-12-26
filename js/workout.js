/**
 * Módulo de entrenamiento en vivo:
 * - Gestión de sesión activa persistida en IndexedDB
 * - Detección de Récord Personal (PR) en tiempo real
 * - Temporizador de descanso con alerta sonora/vibración
 * - Guardado offline-first y resumen post-entrenamiento
 */

import { CONFIG } from './config.js';
import {
  getEjercicio,
  evaluarEjercicio,
  calcularResumenUsuario,
  calcularRachaSemanal,
  getTierByScore
} from './ranks.js';
import {
  getSesionActiva,
  saveSesionActiva,
  clearSesionActiva,
  getUltimasSeriesEjercicio,
  getHistorialUsuario
} from './db.js';
import { guardarSesionOfflineFirst } from './api.js';

let callbacks = {};
let activeSession = null;

// Timers
let workoutClockInterval = null;
let restInterval = null;
let restEndAt = 0;
let restTotalSec = 90;
let selectedRestSec = 90;
let saveDebounceTimer = null;
let isFinishing = false;

export function initWorkoutModule(cbs) {
  callbacks = cbs || {};
  bindRestTimerEvents();
  bindWorkoutViewEvents();
}

export function hasActiveWorkout() {
  return Boolean(activeSession);
}

export async function loadActiveWorkoutFromDB() {
  const saved = await getSesionActiva();
  const { auth } = callbacks.getState();

  if (saved && auth && saved.user_id === auth.user_id) {
    activeSession = saved;
    startWorkoutClock();
  } else {
    activeSession = null;
    stopWorkoutClock();
  }
  updateHeaderLivePill();
}

export function stopAllTimers() {
  stopWorkoutClock();
  stopRestTimer();
  activeSession = null;
  updateHeaderLivePill();
}

/* ==========================================================================
   1. INICIAR ENTRENAMIENTO (LIBRE O DESDE RUTINA)
   ========================================================================== */

export async function startEmptyWorkout() {
  if (activeSession) {
    callbacks.navigateTo('workout');
    return;
  }

  const { auth } = callbacks.getState();
  if (!auth) return;

  activeSession = {
    session_id: generateSessionId(auth.user_id),
    user_id: auth.user_id,
    rutina: 'Entrenamiento libre',
    started_at: new Date().toISOString(),
    ejercicios: []
  };

  await saveSesionActiva(activeSession);
  startWorkoutClock();
  updateHeaderLivePill();
  callbacks.navigateTo('workout');
  renderWorkoutView();
}

export async function startWorkoutFromRoutine(rutina) {
  if (activeSession) {
    const ok = window.confirm('Ya tienes un entrenamiento en curso. ¿Quieres ir a él en lugar de empezar uno nuevo?');
    if (ok) {
      callbacks.navigateTo('workout');
    }
    return;
  }

  const { auth } = callbacks.getState();
  if (!auth || !rutina) return;

  const ejerciciosCargados = [];
  for (const ejId of (rutina.ejercicios || [])) {
    const bloque = await buildExerciseBlock(auth.user_id, ejId);
    if (bloque) ejerciciosCargados.push(bloque);
  }

  activeSession = {
    session_id: generateSessionId(auth.user_id),
    user_id: auth.user_id,
    rutina: rutina.nombre || 'Entrenamiento',
    started_at: new Date().toISOString(),
    ejercicios: ejerciciosCargados
  };

  await saveSesionActiva(activeSession);
  startWorkoutClock();
  updateHeaderLivePill();
  callbacks.navigateTo('workout');
  renderWorkoutView();
}

export async function addExerciseToActiveWorkout(ejercicioId) {
  if (!activeSession) return;
  const { auth } = callbacks.getState();
  if (!auth) return;

  const bloque = await buildExerciseBlock(auth.user_id, ejercicioId);
  if (!bloque) return;

  activeSession.ejercicios.push(bloque);
  await saveSesionActiva(activeSession);
  renderWorkoutView();
}

async function buildExerciseBlock(userId, ejercicioId) {
  const ej = getEjercicio(ejercicioId);
  if (!ej) return null;

  const prev = await getUltimasSeriesEjercicio(userId, ejercicioId);
  const prevSets = prev && Array.isArray(prev.sets) ? prev.sets : [];

  const numInicial = Math.max(3, Math.min(prevSets.length || 3, 5));
  const sets = [];

  for (let i = 0; i < numInicial; i++) {
    const p = prevSets[i] || null;
    sets.push({
      peso: p ? String(p.peso) : (ej.tipo === 'peso_corporal' ? '0' : ''),
      reps: p ? String(p.reps) : '',
      prev: p ? `${p.peso}×${p.reps}` : '—',
      done: false
    });
  }

  return {
    block_id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ejercicio_id: ej.id,
    sets
  };
}

/* ==========================================================================
   2. RENDERIZADO DE LA PESTAÑA ENTRENAR (#view-workout)
   ========================================================================== */

export function renderWorkoutView() {
  const container = document.getElementById('view-workout');
  if (!container) return;

  if (!activeSession) {
    renderWorkoutLauncher(container);
    return;
  }

  renderActiveSession(container);
}

function renderWorkoutLauncher(container) {
  const { routines = [] } = callbacks.getState();

  const rutinasHTML = routines.length
    ? routines.map((r) => {
        const nombres = (r.ejercicios || [])
          .slice(0, 4)
          .map((id) => getEjercicio(id)?.nombre || id)
          .join(' · ');
        const extra = (r.ejercicios || []).length > 4 ? ` +${r.ejercicios.length - 4}` : '';

        return `
          <div class="card stack-sm">
            <div class="section-row">
              <div>
                <div class="font-bold">${escapeHtml(r.nombre)}</div>
                <div class="text-xs muted mt-8">${escapeHtml(nombres + extra || 'Sin ejercicios')}</div>
              </div>
              <button type="button" class="btn-icon" data-action="edit-routine" data-id="${escapeAttr(r.rutina_id)}" aria-label="Editar rutina">✎</button>
            </div>
            <button type="button" class="btn-primary btn-block mt-8" data-action="start-routine" data-id="${escapeAttr(r.rutina_id)}">
              ▶ Empezar rutina
            </button>
          </div>
        `;
      }).join('')
    : `<div class="empty-state">Aún no tienes rutinas guardadas. Crea tu primera plantilla abajo.</div>`;

  container.innerHTML = `
    <div class="card-hero stack-md">
      <div>
        <div class="section-title">Entrenamiento rápido</div>
        <h2 style="font-size:20px;font-weight:800;margin-top:4px;">¿Listo para romper tus marcas?</h2>
        <p class="text-sm muted mt-8">Todo se guarda en tu celular al instante, incluso sin señal en el gym.</p>
      </div>
      <button type="button" class="btn-primary btn-block" data-action="start-empty">
        ⚡ Iniciar entrenamiento libre
      </button>
    </div>

    <div class="section-row mt-8">
      <span class="section-title">Mis rutinas</span>
      <button type="button" class="btn-secondary btn-sm" data-action="new-routine">+ Nueva rutina</button>
    </div>

    <div class="stack-md">
      ${rutinasHTML}
    </div>
  `;
}

function renderActiveSession(container) {
  const state = callbacks.getState();
  const user = getCurrentUser(state);
  const bw = Number(user?.peso_kg) || 75;
  const sexo = user?.sexo || 'M';
  const existingPRMap = getUserPRMap(state, user?.user_id);

  const stats = computeLiveStats(activeSession, bw);

  const restPresetsHTML = CONFIG.REST_PRESETS.map((sec) => `
    <button
      type="button"
      class="filter-chip ${selectedRestSec === sec ? 'active' : ''}"
      data-action="set-rest-preset"
      data-sec="${sec}"
    >${formatShortRest(sec)}</button>
  `).join('');

  const exercisesHTML = activeSession.ejercicios.length
    ? activeSession.ejercicios.map((bloque, exIdx) => {
        const ej = getEjercicio(bloque.ejercicio_id);
        const nombreEj = ej ? ej.nombre : bloque.ejercicio_id;
        const notaEj = ej ? ej.nota : '';
        const prevPR1RM = existingPRMap[bloque.ejercicio_id] || 0;

        let bestSessionEval = null;
        bloque.sets.forEach((s) => {
          if (!s.done) return;
          const ev = evaluarEjercicio(bloque.ejercicio_id, s.peso, s.reps, bw, sexo);
          if (ev['1rm_est'] > 0 && (!bestSessionEval || ev['1rm_est'] > bestSessionEval['1rm_est'])) {
            bestSessionEval = ev;
          }
        });

        const isLivePR = bestSessionEval && bestSessionEval['1rm_est'] > prevPR1RM;

        const setsHTML = bloque.sets.map((s, setIdx) => `
          <div class="set-row ${s.done ? 'done' : ''}" data-ex-idx="${exIdx}" data-set-idx="${setIdx}">
            <button type="button" class="set-num" data-action="remove-set" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" title="Toca para eliminar serie">
              ${setIdx + 1}
            </button>
            <div class="set-prev">${escapeHtml(s.prev || '—')}</div>
            <input
              type="number"
              inputmode="decimal"
              step="0.5"
              min="0"
              class="set-input"
              placeholder="${ej?.tipo === 'peso_corporal' ? '+kg' : 'kg'}"
              value="${escapeAttr(s.peso)}"
              data-field="peso"
              data-ex-idx="${exIdx}"
              data-set-idx="${setIdx}"
              aria-label="Peso en kilos"
            />
            <input
              type="number"
              inputmode="numeric"
              min="0"
              class="set-input"
              placeholder="reps"
              value="${escapeAttr(s.reps)}"
              data-field="reps"
              data-ex-idx="${exIdx}"
              data-set-idx="${setIdx}"
              aria-label="Repeticiones"
            />
            <button
              type="button"
              class="set-check-btn"
              data-action="toggle-set"
              data-ex-idx="${exIdx}"
              data-set-idx="${setIdx}"
              aria-label="Completar serie"
            >${s.done ? '✓' : '○'}</button>
          </div>
        `).join('');

        return `
          <article class="workout-ex-card" data-ex-card="${exIdx}">
            <div class="workout-ex-head">
              <div>
                <div class="workout-ex-title">${escapeHtml(nombreEj)}</div>
                <div class="workout-ex-meta">
                  ${escapeHtml(notaEj)}
                  ${prevPR1RM > 0 ? ` · PR: <strong>${prevPR1RM} kg</strong> 1RM` : ''}
                </div>
                <div class="mt-8" data-pr-badge="${exIdx}">
                  ${isLivePR
                    ? `<span class="pr-tag">🏆 NUEVO PR · ${bestSessionEval['1rm_est']} kg (${bestSessionEval.rango_ej})</span>`
                    : (bestSessionEval
                        ? `<span class="text-xs muted">Mejor hoy: ${bestSessionEval['1rm_est']} kg 1RM · ${bestSessionEval.rango_ej}</span>`
                        : '')}
                </div>
              </div>
              <button type="button" class="btn-icon" data-action="remove-ex" data-ex-idx="${exIdx}" aria-label="Quitar ejercicio">✕</button>
            </div>

            <div class="sets-table-head">
              <span>#</span>
              <span>Anterior</span>
              <span>${ej?.tipo === 'peso_corporal' ? '+Lastre' : 'Kg'}</span>
              <span>Reps</span>
              <span>OK</span>
            </div>

            <div class="stack-sm">
              ${setsHTML}
            </div>

            <button type="button" class="btn-ghost btn-sm btn-block" data-action="add-set" data-ex-idx="${exIdx}">
              + Agregar serie
            </button>
          </article>
        `;
      }).join('')
    : `<div class="empty-state">Toca <strong>+ Agregar ejercicio</strong> para empezar a registrar tus series.</div>`;

  container.innerHTML = `
    <div class="workout-topbar">
      <div class="flex-1">
        <input
          type="text"
          id="workout-name-input"
          class="input-field"
          style="padding:7px 10px;font-weight:800;"
          value="${escapeAttr(activeSession.rutina)}"
          maxlength="45"
          aria-label="Nombre de la sesión"
        />
        <div class="text-xs muted mt-8" style="display:flex;gap:12px;">
          <span>⏱ <strong id="wk-elapsed">${formatElapsed(activeSession.started_at)}</strong></span>
          <span>📦 <strong id="wk-vol">${Math.round(stats.volumen)} kg</strong></span>
          <span>✓ <strong id="wk-sets">${stats.totalSeries}</strong> series</span>
        </div>
      </div>
      <button type="button" id="btn-finish-workout" class="btn-primary btn-sm" data-action="finish-workout">
        Terminar
      </button>
    </div>

    <div class="section-row">
      <span class="text-xs muted font-bold">DESCANSO AUTO:</span>
      <div class="chip-scroll">${restPresetsHTML}</div>
    </div>

    <div class="stack-md">
      ${exercisesHTML}
    </div>

    <div class="stack-sm mt-8">
      <button type="button" class="btn-secondary btn-block" data-action="pick-exercise">
        + Agregar ejercicio
      </button>
      <button type="button" class="btn-danger-ghost btn-block" data-action="discard-workout">
        Descartar entrenamiento
      </button>
    </div>
  `;
}

/* ==========================================================================
   3. EVENTOS DEL ENTRENAMIENTO (SIN CERRAR EL TECLADO AL ESCRIBIR)
   ========================================================================== */

function bindWorkoutViewEvents() {
  const container = document.getElementById('view-workout');
  if (!container) return;

  container.addEventListener('input', (e) => {
    if (!activeSession) return;

    if (e.target.id === 'workout-name-input') {
      activeSession.rutina = e.target.value;
      scheduleActiveSessionSave();
      return;
    }

    const input = e.target.closest('.set-input');
    if (!input) return;

    const exIdx = Number(input.dataset.exIdx);
    const setIdx = Number(input.dataset.setIdx);
    const field = input.dataset.field;
    const bloque = activeSession.ejercicios[exIdx];

    if (bloque && bloque.sets[setIdx]) {
      bloque.sets[setIdx][field] = input.value;
      scheduleActiveSessionSave();
      updateLiveTopStats();
    }
  });

  container.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;

    if (action === 'start-empty') {
      await startEmptyWorkout();
      return;
    }

    if (action === 'start-routine') {
      const { routines = [] } = callbacks.getState();
      const rut = routines.find((r) => r.rutina_id === btn.dataset.id);
      if (rut) await startWorkoutFromRoutine(rut);
      return;
    }

    if (action === 'new-routine') {
      callbacks.openRoutineEditor(null);
      return;
    }

    if (action === 'edit-routine') {
      const { routines = [] } = callbacks.getState();
      const rut = routines.find((r) => r.rutina_id === btn.dataset.id);
      if (rut) callbacks.openRoutineEditor(rut);
      return;
    }

    if (!activeSession) return;

    if (action === 'set-rest-preset') {
      selectedRestSec = Number(btn.dataset.sec) || 90;
      renderWorkoutView();
      return;
    }

    if (action === 'pick-exercise') {
      callbacks.openExercisePicker({
        title: 'Agregar ejercicio a la sesión',
        onSelect: (ejId) => addExerciseToActiveWorkout(ejId)
      });
      return;
    }

    if (action === 'add-set') {
      const exIdx = Number(btn.dataset.exIdx);
      const bloque = activeSession.ejercicios[exIdx];
      if (!bloque) return;

      const lastSet = bloque.sets[bloque.sets.length - 1];
      bloque.sets.push({
        peso: lastSet ? lastSet.peso : '',
        reps: lastSet ? lastSet.reps : '',
        prev: '—',
        done: false
      });

      await saveSesionActiva(activeSession);
      renderWorkoutView();
      return;
    }

    if (action === 'remove-set') {
      const exIdx = Number(btn.dataset.exIdx);
      const setIdx = Number(btn.dataset.setIdx);
      const bloque = activeSession.ejercicios[exIdx];
      if (!bloque || bloque.sets.length <= 1) return;

      bloque.sets.splice(setIdx, 1);
      await saveSesionActiva(activeSession);
      renderWorkoutView();
      return;
    }

    if (action === 'remove-ex') {
      const exIdx = Number(btn.dataset.exIdx);
      activeSession.ejercicios.splice(exIdx, 1);
      await saveSesionActiva(activeSession);
      renderWorkoutView();
      return;
    }

    if (action === 'toggle-set') {
      const exIdx = Number(btn.dataset.exIdx);
      const setIdx = Number(btn.dataset.setIdx);
      const bloque = activeSession.ejercicios[exIdx];
      if (!bloque || !bloque.sets[setIdx]) return;

      const set = bloque.sets[setIdx];
      const ej = getEjercicio(bloque.ejercicio_id);

      if (!set.done) {
        const repsNum = Number(set.reps) || 0;
        const pesoNum = Number(set.peso) || 0;
        if (repsNum <= 0) {
          callbacks.showToast('Ingresa las repeticiones antes de marcar la serie.', 'warning');
          return;
        }
        if (ej?.tipo !== 'peso_corporal' && pesoNum <= 0) {
          callbacks.showToast('Ingresa el peso en kg antes de marcar la serie.', 'warning');
          return;
        }
        set.done = true;
        startRestTimer(selectedRestSec);
      } else {
        set.done = false;
      }

      await saveSesionActiva(activeSession);
      renderWorkoutView();
      return;
    }

    if (action === 'finish-workout') {
      await finishActiveWorkout();
      return;
    }

    if (action === 'discard-workout') {
      const ok = window.confirm('¿Descartar este entrenamiento? No se guardará en tu historial.');
      if (!ok) return;

      await clearSesionActiva();
      stopAllTimers();
      renderWorkoutView();
      callbacks.showToast('Entrenamiento descartado.', 'warning');
    }
  });
}

function scheduleActiveSessionSave() {
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    if (activeSession) {
      saveSesionActiva(activeSession).catch(() => {});
    }
  }, 300);
}

function updateLiveTopStats() {
  if (!activeSession) return;
  const user = getCurrentUser(callbacks.getState());
  const stats = computeLiveStats(activeSession, Number(user?.peso_kg) || 75);

  const volEl = document.getElementById('wk-vol');
  const setsEl = document.getElementById('wk-sets');
  if (volEl) volEl.textContent = `${Math.round(stats.volumen)} kg`;
  if (setsEl) setsEl.textContent = String(stats.totalSeries);
}

/* ==========================================================================
   4. TERMINAR Y GUARDAR SESIÓN OFFLINE-FIRST + RESUMEN DE PRS
   ========================================================================== */

async function finishActiveWorkout() {
  if (!activeSession || isFinishing) return;

  const state = callbacks.getState();
  const user = getCurrentUser(state);
  if (!user) return;

  const bw = Number(user.peso_kg) || 75;
  const sexo = user.sexo || 'M';

  const seriesLimpias = [];
  let totalSeries = 0;
  let volumenTotal = 0;

  activeSession.ejercicios.forEach((bloque) => {
    const ej = getEjercicio(bloque.ejercicio_id);
    const setsHechos = bloque.sets
      .filter((s) => s.done && Number(s.reps) > 0)
      .map((s) => {
        const peso = Math.max(0, Number(s.peso) || 0);
        const reps = Math.floor(Number(s.reps) || 0);
        const pesoEfectivo = ej?.tipo === 'peso_corporal' ? (bw + peso) : peso;

        totalSeries++;
        volumenTotal += pesoEfectivo * reps;

        return { peso, reps };
      });

    if (setsHechos.length > 0) {
      seriesLimpias.push({
        ejercicio_id: bloque.ejercicio_id,
        sets: setsHechos
      });
    }
  });

  if (totalSeries === 0) {
    callbacks.showToast('Marca al menos una serie completada (✓) para guardar.', 'warning');
    return;
  }

  isFinishing = true;
  const btnFinish = document.getElementById('btn-finish-workout');
  if (btnFinish) {
    btnFinish.disabled = true;
    btnFinish.textContent = 'Guardando...';
  }

  try {
    const fechaFin = new Date().toISOString();
    const duracionMin = Math.max(
      1,
      Math.round((Date.now() - new Date(activeSession.started_at).getTime()) / 60000)
    );

    const existingPRMap = getUserPRMap(state, user.user_id);
    const mejoresHoyPorEj = new Map();

    seriesLimpias.forEach((bloque) => {
      bloque.sets.forEach((s) => {
        const ev = evaluarEjercicio(bloque.ejercicio_id, s.peso, s.reps, bw, sexo);
        const actual = mejoresHoyPorEj.get(bloque.ejercicio_id);
        if (!actual || ev['1rm_est'] > actual['1rm_est']) {
          mejoresHoyPorEj.set(bloque.ejercicio_id, ev);
        }
      });
    });

    const prsNuevos = [];
    mejoresHoyPorEj.forEach((ev, ejId) => {
      const anterior1RM = existingPRMap[ejId] || 0;
      if (ev['1rm_est'] > anterior1RM) {
        prsNuevos.push({
          ejercicio_id: ejId,
          grupo_muscular: ev.grupo_muscular,
          mejor_peso: ev.mejor_peso,
          reps: ev.reps,
          '1rm_est': ev['1rm_est'],
          ratio_bw: ev.ratio_bw,
          rango_ej: ev.rango_ej,
          fecha: fechaFin
        });
      }
    });

    const userPRsActuales = (state.cache.prs || []).filter((p) => p.user_id === user.user_id);
    const mergedMap = new Map(userPRsActuales.map((p) => [p.ejercicio_id, p]));
    prsNuevos.forEach((pr) => mergedMap.set(pr.ejercicio_id, pr));

    const rangoAnterior = user.rango || 'Hierro I';
    const resumenNuevo = calcularResumenUsuario(Array.from(mergedMap.values()), bw, sexo);

    const historialPrevio = await getHistorialUsuario(user.user_id, 200);
    const fechas = [fechaFin, ...historialPrevio.map((h) => h.fecha)];
    const rachaSemanal = calcularRachaSemanal(fechas);

    const sesionFinal = {
      session_id: activeSession.session_id,
      user_id: user.user_id,
      fecha: fechaFin,
      rutina: String(activeSession.rutina || 'Entrenamiento').trim(),
      duracion_min: duracionMin,
      volumen_total: Math.round(volumenTotal),
      total_series: totalSeries,
      series: seriesLimpias
    };

    const perfilActualizado = {
      peso_kg: bw,
      puntaje_total: resumenNuevo.puntaje_total,
      rango: resumenNuevo.rango,
      racha_semanal: rachaSemanal
    };

    const result = await guardarSesionOfflineFirst(sesionFinal, prsNuevos, perfilActualizado);

    stopAllTimers();
    await callbacks.onDataChanged();
    callbacks.navigateTo('home');

    showSummaryModal({
      sesion: sesionFinal,
      prsNuevos,
      rangoAnterior,
      resumenNuevo,
      rachaSemanal,
      synced: result.synced,
      bw,
      sexo
    });
  } catch (err) {
    callbacks.showToast(`Error al guardar: ${err.message}`, 'error');
  } finally {
    isFinishing = false;
  }
}

function showSummaryModal({ sesion, prsNuevos, rangoAnterior, resumenNuevo, rachaSemanal, synced, bw, sexo }) {
  const subioRango = rangoAnterior !== resumenNuevo.rango && resumenNuevo.puntaje_total > 0;
  const tier = getTierByScore(resumenNuevo.puntaje_total);

  const prsHTML = prsNuevos.length
    ? `
      <div class="mt-16">
        <div class="section-title" style="margin-bottom:8px;">🏆 Nuevos Récords Personales (${prsNuevos.length})</div>
        <div class="stack-sm">
          ${prsNuevos.map((pr) => {
            const ej = getEjercicio(pr.ejercicio_id);
            const prColor = evaluarEjercicio(pr.ejercicio_id, pr.mejor_peso, pr.reps, bw, sexo).tier.color;
            return `
              <div class="card" style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div class="font-bold text-sm">${escapeHtml(ej ? ej.nombre : pr.ejercicio_id)}</div>
                  <div class="text-xs muted">${pr.mejor_peso} kg × ${pr.reps} · 1RM: ${pr['1rm_est']} kg</div>
                </div>
                <span class="rank-pill" style="color:${prColor};">
                  ${escapeHtml(pr.rango_ej)}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `
    : `<p class="text-sm muted mt-12" style="text-align:center;">Buen trabajo de constancia. Cada sesión suma para el siguiente PR.</p>`;

  const html = `
    <div style="text-align:center;">
      <div style="font-size:40px;">${subioRango ? '🎉' : '💪'}</div>
      <h2 style="font-size:21px;font-weight:800;margin-top:6px;">
        ${subioRango ? `¡Subiste a ${escapeHtml(resumenNuevo.rango)}!` : '¡Entrenamiento guardado!'}
      </h2>
      <p class="text-sm muted mt-8">${escapeHtml(sesion.rutina)}</p>
      <div class="mt-12">
        <span class="rank-pill" style="color:${tier.color};">
          ${escapeHtml(resumenNuevo.rango)} · ${resumenNuevo.puntaje_total} pts
        </span>
      </div>
    </div>

    <div class="stat-grid mt-16">
      <div class="stat-box">
        <div class="stat-value">${sesion.duracion_min}m</div>
        <div class="stat-label">Duración</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${sesion.volumen_total.toLocaleString('es-MX')}</div>
        <div class="stat-label">Volumen (kg)</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">🔥 ${rachaSemanal}</div>
        <div class="stat-label">Racha sem.</div>
      </div>
    </div>

    ${prsHTML}

    <p class="text-xs muted mt-16" style="text-align:center;">
      ${synced
        ? '✓ Sincronizado en Google Sheets con el grupo.'
        : '⏳ Guardado en tu teléfono; se subirá automáticamente al tener señal.'}
    </p>
  `;

  callbacks.openSummaryModal(html);
}

/* ==========================================================================
   5. CRONÓMETRO DE SESIÓN Y TEMPORIZADOR DE DESCANSO
   ========================================================================== */

function startWorkoutClock() {
  stopWorkoutClock();
  updateClockDisplays();
  workoutClockInterval = setInterval(updateClockDisplays, 1000);
}

function stopWorkoutClock() {
  if (workoutClockInterval) {
    clearInterval(workoutClockInterval);
    workoutClockInterval = null;
  }
}

function updateClockDisplays() {
  if (!activeSession) return;
  const txt = formatElapsed(activeSession.started_at);

  const inView = document.getElementById('wk-elapsed');
  const inHeader = document.getElementById('active-workout-clock');
  if (inView) inView.textContent = txt;
  if (inHeader) inHeader.textContent = txt;
}

export function updateHeaderLivePill() {
  const pill = document.getElementById('active-workout-pill');
  if (!pill) return;

  const { activeTab } = callbacks.getState();
  const show = Boolean(activeSession) && activeTab !== 'workout';
  pill.classList.toggle('hidden', !show);
}

function bindRestTimerEvents() {
  const bar = document.getElementById('rest-timer-bar');
  if (!bar) return;

  bar.addEventListener('click', (e) => {
    const deltaBtn = e.target.closest('[data-rest-delta]');
    if (deltaBtn) {
      const delta = Number(deltaBtn.dataset.restDelta) || 0;
      adjustRestTimer(delta);
      return;
    }

    if (e.target.closest('#btn-rest-skip')) {
      stopRestTimer();
    }
  });
}

function startRestTimer(seconds) {
  restTotalSec = Math.max(10, Number(seconds) || 90);
  restEndAt = Date.now() + restTotalSec * 1000;

  const bar = document.getElementById('rest-timer-bar');
  if (bar) bar.classList.remove('hidden');

  if (restInterval) clearInterval(restInterval);
  tickRestTimer();
  restInterval = setInterval(tickRestTimer, 250);
}

function adjustRestTimer(deltaSec) {
  if (!restEndAt) return;
  restEndAt += deltaSec * 1000;
  restTotalSec = Math.max(restTotalSec, Math.ceil((restEndAt - Date.now()) / 1000));
  if (restEndAt <= Date.now()) {
    stopRestTimer();
  } else {
    tickRestTimer();
  }
}

function tickRestTimer() {
  const remainingMs = restEndAt - Date.now();
  if (remainingMs <= 0) {
    stopRestTimer();
    playRestFinishedCue();
    callbacks.showToast('¡Tiempo de descanso terminado! A darle.', 'success');
    return;
  }

  const remainingSec = Math.ceil(remainingMs / 1000);
  const display = document.getElementById('rest-timer-display');
  const fill = document.getElementById('rest-progress-fill');

  if (display) display.textContent = formatMMSS(remainingSec);
  if (fill) {
    const pct = Math.min(100, Math.max(0, (remainingMs / (restTotalSec * 1000)) * 100));
    fill.style.width = `${pct}%`;
  }
}

function stopRestTimer() {
  if (restInterval) {
    clearInterval(restInterval);
    restInterval = null;
  }
  restEndAt = 0;
  const bar = document.getElementById('rest-timer-bar');
  if (bar) bar.classList.add('hidden');
}

function playRestFinishedCue() {
  try {
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  } catch (_) {}

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch (_) {}
}

/* ==========================================================================
   6. UTILIDADES INTERNAS
   ========================================================================== */

function computeLiveStats(session, bw) {
  let volumen = 0;
  let totalSeries = 0;

  (session.ejercicios || []).forEach((bloque) => {
    const ej = getEjercicio(bloque.ejercicio_id);
    (bloque.sets || []).forEach((s) => {
      if (!s.done) return;
      const peso = Math.max(0, Number(s.peso) || 0);
      const reps = Math.max(0, Math.floor(Number(s.reps) || 0));
      if (reps <= 0) return;

      const pesoEf = ej?.tipo === 'peso_corporal' ? (bw + peso) : peso;
      volumen += pesoEf * reps;
      totalSeries++;
    });
  });

  return { volumen, totalSeries };
}

function getCurrentUser(state) {
  if (!state?.auth) return null;
  return (state.cache?.usuarios || []).find((u) => u.user_id === state.auth.user_id) || null;
}

function getUserPRMap(state, userId) {
  const map = {};
  (state?.cache?.prs || []).forEach((pr) => {
    if (pr.user_id === userId) {
      map[pr.ejercicio_id] = Number(pr['1rm_est']) || 0;
    }
  });
  return map;
}

function generateSessionId(userId) {
  return `ses_${userId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function formatElapsed(isoStart) {
  const sec = Math.max(0, Math.floor((Date.now() - new Date(isoStart).getTime()) / 1000));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatMMSS(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatShortRest(sec) {
  return sec >= 60 && sec % 60 === 0 ? `${sec / 60}m` : `${sec}s`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

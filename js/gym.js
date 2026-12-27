/**
 * ============================================================================
 * GYM RPG — MÓDULO DE GIMNASIO (ETAPA 3 + INTEGRACIÓN RPG ETAPA 4)
 * ============================================================================
 * Subvistas dentro de #view-workout:
 *  - train    -> Lanzador / Modo entrenamiento en vivo (optimizado para iPhone)
 *  - routines -> Constructor, plantillas, duplicador y programación semanal
 *  - library  -> Biblioteca de 36 ejercicios (8 grupos) con ficha e historial
 */

import {
  MUSCLE_GROUPS,
  EQUIPMENT_TYPES,
  WEEKDAYS,
  STARTER_TEMPLATES,
  getAllExercises,
  getCustomExercises,
  setCustomExercises,
  getExerciseById,
  getMuscleGroupMeta,
  getEquipmentMeta,
  matchesExerciseQuery
} from './exercises.js';
import { renderExerciseMuscleMapSVG } from './art.js';
import {
  getActiveWorkout,
  saveActiveWorkout,
  clearActiveWorkout,
  enqueuePendingWorkout,
  getPendingWorkouts,
  removePendingWorkout
} from './storage.js';
import { api } from './api.js';

const PR_TYPE_LABELS = {
  max_weight: 'Peso máx.',
  max_reps: 'Reps máx.',
  best_1rm: 'Mejor 1RM',
  best_set_volume: 'Vol. serie',
  best_session_volume: 'Vol. sesión'
};

let cbs = {};
let activeSession = null;

const ui = {
  subtab: 'train',
  libGroup: 'todos',
  libEquip: 'todos',
  libSearch: '',
  pickerGroup: 'todos',
  pickerEquip: 'todos',
  pickerSearch: '',
  pickerOnSelect: null,
  editingRoutine: null
};

let workoutClockTimer = null;
let restTimer = null;
let restEndAt = 0;
let restTotalSec = 90;
let saveDebounce = null;
let isSavingWorkout = false;

export function initGymModule(callbacks) {
  cbs = callbacks || {};
  bindWorkoutContainerEvents();
  bindRestBarEvents();
  bindGymModalEvents();
}

export function hasActiveWorkout() {
  return Boolean(activeSession);
}

export function stopGymTimers() {
  stopWorkoutClock();
  stopRestTimer();
  activeSession = null;
  updateLiveHeaderPill();
}

export async function loadActiveWorkoutForUser(userId) {
  const saved = await getActiveWorkout(userId);
  if (saved && saved.user_id === userId) {
    activeSession = saved;
    startWorkoutClock();
  } else {
    activeSession = null;
    stopWorkoutClock();
  }
  updateLiveHeaderPill();
}

/* ============================================================================
   1. INICIO DE ENTRENAMIENTOS (LIBRE O DESDE RUTINA)
   ============================================================================ */

export async function startEmptyWorkout() {
  const { user } = cbs.getState();
  if (!user) return;

  if (activeSession) {
    ui.subtab = 'train';
    cbs.navigateTo('workout');
    return;
  }

  activeSession = {
    workout_id: generateWorkoutId(user.user_id),
    user_id: user.user_id,
    routine_id: '',
    name: 'Entrenamiento libre',
    notes: '',
    started_at: new Date().toISOString(),
    exercises: []
  };

  await saveActiveWorkout(user.user_id, activeSession);
  ui.subtab = 'train';
  startWorkoutClock();
  updateLiveHeaderPill();
  cbs.navigateTo('workout');
}

export async function startWorkoutFromRoutine(routine) {
  const { user } = cbs.getState();
  if (!user || !routine) return;

  if (activeSession) {
    const go = window.confirm('Ya tienes una sesión en curso. ¿Quieres volver a ella?');
    if (go) {
      ui.subtab = 'train';
      cbs.navigateTo('workout');
    }
    return;
  }

  const exercises = (routine.exercises || []).map((ex) =>
    buildSessionExerciseBlock(ex.exercise_id, {
      target_sets: ex.target_sets || 3,
      rest_sec: ex.rest_sec || 90,
      notes: ex.notes || ''
    })
  ).filter(Boolean);

  activeSession = {
    workout_id: generateWorkoutId(user.user_id),
    user_id: user.user_id,
    routine_id: routine.routine_id || '',
    name: routine.name || 'Entrenamiento',
    notes: '',
    started_at: new Date().toISOString(),
    exercises
  };

  await saveActiveWorkout(user.user_id, activeSession);
  ui.subtab = 'train';
  startWorkoutClock();
  updateLiveHeaderPill();
  cbs.navigateTo('workout');
}

function buildSessionExerciseBlock(exerciseId, opts = {}) {
  const meta = getExerciseById(exerciseId);
  if (!meta) return null;

  const prev = findLastExerciseHistory(exerciseId);
  const prevSets = prev ? prev.sets : [];
  const count = Math.max(1, Math.min(Number(opts.target_sets) || prevSets.length || (meta.type === 'cardio' ? 1 : 3), 10));

  const sets = [];
  for (let i = 0; i < count; i++) {
    const p = prevSets[i] || null;
    if (meta.type === 'cardio') {
      const prevMin = p && p.duration_sec ? Math.round((p.duration_sec / 60) * 10) / 10 : '';
      sets.push({
        weight: '',
        reps: '',
        duration_min: prevMin !== '' ? String(prevMin) : '20',
        distance_km: p && p.distance_km ? String(p.distance_km) : '',
        prev: p ? formatPrevCardio(p) : '—',
        done: false
      });
    } else {
      sets.push({
        weight: p ? String(p.weight) : (meta.type === 'peso_corporal' ? '0' : ''),
        reps: p ? String(p.reps) : '',
        duration_min: '',
        distance_km: '',
        prev: p ? `${p.weight}kg × ${p.reps}` : '—',
        done: false
      });
    }
  }

  return {
    block_id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    exercise_id: meta.id,
    name: meta.name,
    muscle_group: meta.group,
    type: meta.type,
    rest_sec: Number(opts.rest_sec) || meta.defaultRest || 90,
    notes: opts.notes || '',
    show_notes: Boolean(opts.notes),
    sets
  };
}

function findLastExerciseHistory(exerciseId) {
  const { workouts = [] } = cbs.getState();
  for (const wk of workouts) {
    const found = (wk.exercises || []).find((e) => e.exercise_id === exerciseId && e.sets?.length);
    if (found) {
      return { date: wk.ended_at || wk.created_at, workout_name: wk.name, sets: found.sets };
    }
  }
  return null;
}

/* ============================================================================
   2. RENDERIZADO PRINCIPAL DE #view-workout
   ============================================================================ */

export function renderGymView() {
  const container = document.getElementById('view-workout');
  if (!container) return;

  const subtabsHTML = `
    <div class="subtabs" role="tablist">
      <button type="button" class="subtab-btn ${ui.subtab === 'train' ? 'active' : ''}" data-gym-subtab="train">
        ${activeSession ? '🟢 Sesión en vivo' : '⚡ Entrenar'}
      </button>
      <button type="button" class="subtab-btn ${ui.subtab === 'routines' ? 'active' : ''}" data-gym-subtab="routines">
        📋 Rutinas
      </button>
      <button type="button" class="subtab-btn ${ui.subtab === 'library' ? 'active' : ''}" data-gym-subtab="library">
        📚 Biblioteca (${getAllExercises().length})
      </button>
    </div>
  `;

  let bodyHTML = '';
  if (ui.subtab === 'train') {
    bodyHTML = activeSession ? buildLiveWorkoutHTML() : buildTrainLauncherHTML();
  } else if (ui.subtab === 'routines') {
    bodyHTML = buildRoutinesTabHTML();
  } else {
    bodyHTML = buildLibraryTabHTML();
  }

  container.innerHTML = subtabsHTML + bodyHTML;
}

function buildTrainLauncherHTML() {
  const { routines = [], pendingWorkoutsCount = 0 } = cbs.getState();
  const todayDay = new Date().getDay();
  const todayName = WEEKDAYS.find((d) => d.id === todayDay)?.name || 'Hoy';
  const todayRoutines = routines.filter((r) => (r.scheduled_days || []).includes(todayDay));

  const pendingBanner = pendingWorkoutsCount > 0
    ? `
      <div class="alert alert-warning row-between">
        <span>⏳ Tienes ${pendingWorkoutsCount} entrenamiento(s) guardados offline pendientes de subir.</span>
        <button type="button" class="btn-secondary btn-sm" data-gym-act="flush-pending">Subir ahora</button>
      </div>
    `
    : '';

  const todayCard = todayRoutines.length
    ? `
      <div class="card stack-sm" style="border-color:rgba(56,189,248,0.35);">
        <div class="row-between">
          <span class="section-heading" style="color:var(--accent);">Programado para ${escapeHtml(todayName)}</span>
          <span class="tag-pill">📅 Hoy</span>
        </div>
        ${todayRoutines.map((r) => `
          <div class="row-between" style="gap:10px;padding-top:6px;">
            <div style="min-width:0;">
              <div class="font-bold">${escapeHtml(r.name)}</div>
              <div class="text-xs muted">${(r.exercises || []).length} ejercicios</div>
            </div>
            <button type="button" class="btn-primary btn-sm" data-gym-act="start-routine" data-id="${escapeAttr(r.routine_id)}">
              ▶ Empezar
            </button>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const quickRoutines = routines.length
    ? routines.map((r) => renderRoutineCardHTML(r, { compact: true })).join('')
    : `
      <div class="card stack-sm" style="text-align:center;">
        <p class="text-sm muted">Aún no tienes rutinas personales. Puedes iniciar libre o clonar una plantilla lista.</p>
        <div class="row-center" style="justify-content:center;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="btn-secondary btn-sm" data-gym-subtab="routines">Ver plantillas y crear rutina</button>
        </div>
      </div>
    `;

  return `
    ${pendingBanner}

    <div class="card-hero stack-md">
      <div>
        <span class="eyebrow">MODO ENTRENAMIENTO EN TIEMPO REAL</span>
        <h2 style="font-size:21px;font-weight:900;margin-top:4px;">Cada serie cuenta</h2>
        <p class="text-sm muted" style="margin-top:4px;">
          Registra series en segundos, controla descansos automáticos y deja que el servidor valide tu XP y tus récords personales.
        </p>
      </div>
      <div class="row-center" style="flex-wrap:wrap;">
        <button type="button" class="btn-primary flex-1" data-gym-act="start-empty">
          ⚡ Iniciar entrenamiento libre
        </button>
        <button type="button" class="btn-secondary" data-gym-act="new-routine">
          + Crear rutina
        </button>
      </div>
    </div>

    ${todayCard}

    <div class="row-between">
      <span class="section-heading">Tus rutinas rápidas</span>
      <button type="button" class="btn-ghost btn-sm" data-gym-subtab="routines">Administrar →</button>
    </div>

    <div class="grid-2">
      ${quickRoutines}
    </div>
  `;
}

function buildLiveWorkoutHTML() {
  const { user, prs = [] } = cbs.getState();
  const bw = Number(user?.body_metrics?.weight_kg) > 30 ? Number(user.body_metrics.weight_kg) : 75;
  const stats = computeLiveStats(activeSession, bw);
  const prMap = Object.fromEntries(prs.map((p) => [p.exercise_id, p]));

  const exercisesHTML = activeSession.exercises.length
    ? activeSession.exercises.map((bloque, exIdx) => {
        const isCardio = bloque.type === 'cardio';
        const pr = prMap[bloque.exercise_id] || null;
        const groupMeta = getMuscleGroupMeta(bloque.muscle_group);

        let livePRText = '';
        if (!isCardio) {
          let bestToday1RM = 0;
          let maxTodayW = 0;
          bloque.sets.forEach((s) => {
            if (!s.done) return;
            const w = Number(s.weight) || 0;
            const r = Math.floor(Number(s.reps) || 0);
            if (r <= 0) return;
            const effW = bloque.type === 'peso_corporal' ? bw + w : w;
            const est = estimate1RMClient(effW, r);
            if (est > bestToday1RM) bestToday1RM = est;
            if (w > maxTodayW) maxTodayW = w;
          });
          if (bestToday1RM > 0 && (!pr || bestToday1RM > pr.best_1rm || maxTodayW > pr.max_weight)) {
            livePRText = `<span class="pr-chip">🏆 Posible PR · 1RM est. ${bestToday1RM} kg</span>`;
          }
        }

        const setsHTML = bloque.sets.map((s, setIdx) => {
          if (isCardio) {
            return `
              <div class="set-row ${s.done ? 'done' : ''}">
                <button type="button" class="set-num" data-gym-act="remove-set" data-ex="${exIdx}" data-set="${setIdx}" title="Eliminar bloque">${setIdx + 1}</button>
                <div class="set-prev">${escapeHtml(s.prev || '—')}</div>
                <input type="number" inputmode="decimal" step="1" min="0" class="set-input" placeholder="min"
                  value="${escapeAttr(s.duration_min)}" data-set-field="duration_min" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Minutos" />
                <input type="number" inputmode="decimal" step="0.1" min="0" class="set-input" placeholder="km"
                  value="${escapeAttr(s.distance_km)}" data-set-field="distance_km" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Kilómetros" />
                <button type="button" class="set-check" data-gym-act="toggle-set" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Completar">${s.done ? '✓' : '○'}</button>
              </div>
            `;
          }
          return `
            <div class="set-row ${s.done ? 'done' : ''}">
              <button type="button" class="set-num" data-gym-act="remove-set" data-ex="${exIdx}" data-set="${setIdx}" title="Toca para quitar serie">${setIdx + 1}</button>
              <div class="set-prev">${escapeHtml(s.prev || '—')}</div>
              <input type="number" inputmode="decimal" step="0.5" min="0" class="set-input"
                placeholder="${bloque.type === 'peso_corporal' ? '+kg' : 'kg'}"
                value="${escapeAttr(s.weight)}" data-set-field="weight" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Peso en kg" />
              <input type="number" inputmode="numeric" min="0" class="set-input" placeholder="reps"
                value="${escapeAttr(s.reps)}" data-set-field="reps" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Repeticiones" />
              <button type="button" class="set-check" data-gym-act="toggle-set" data-ex="${exIdx}" data-set="${setIdx}" aria-label="Completar serie">${s.done ? '✓' : '○'}</button>
            </div>
          `;
        }).join('');

        return `
          <article class="card stack-sm workout-card">
            <div class="row-between" style="align-items:flex-start;">
              <div style="min-width:0;">
                <div class="row-center" style="flex-wrap:wrap;gap:6px;">
                  <strong style="color:var(--accent);font-size:15.5px;">${escapeHtml(bloque.name)}</strong>
                  <span class="tag-pill">${groupMeta.icon} ${escapeHtml(groupMeta.name)}</span>
                </div>
                <div class="text-xs muted" style="margin-top:4px;">
                  Descanso: <strong>${formatShortSec(bloque.rest_sec)}</strong>
                  ${pr && !isCardio ? ` · PR actual: <strong>${pr.max_weight} kg</strong> (1RM ${pr.best_1rm} kg)` : ''}
                </div>
                ${livePRText ? `<div style="margin-top:6px;">${livePRText}</div>` : ''}
              </div>

              <div class="row-center" style="gap:6px;flex-shrink:0;">
                ${['barra', 'smith', 'maquina'].includes(bloque.type)
                  ? `<button type="button" class="icon-btn" data-gym-act="open-plates" data-ex="${exIdx}" title="Calculadora de discos">💿</button>`
                  : ''}
                <button type="button" class="icon-btn" data-gym-act="view-exercise" data-ex-id="${escapeAttr(bloque.exercise_id)}" title="Instrucciones e historial">ⓘ</button>
                <button type="button" class="icon-btn" data-gym-act="toggle-ex-notes" data-ex="${exIdx}" title="Observaciones">📝</button>
                <button type="button" class="icon-btn" data-gym-act="remove-ex" data-ex="${exIdx}" title="Quitar ejercicio">✕</button>
              </div>
            </div>

            ${bloque.show_notes ? `
              <input type="text" class="input-field" style="padding:8px 10px;" maxlength="180"
                placeholder="Observaciones del ejercicio (ej. pausa de 1s, agarre neutro)..."
                value="${escapeAttr(bloque.notes || '')}" data-ex-notes="${exIdx}" />
            ` : ''}

            <div class="sets-head">
              <span>#</span>
              <span>Anterior</span>
              <span>${isCardio ? 'Min' : (bloque.type === 'peso_corporal' ? '+Kg' : 'Kg')}</span>
              <span>${isCardio ? 'Km' : 'Reps'}</span>
              <span>OK</span>
            </div>

            <div class="stack-sm">
              ${setsHTML}
            </div>

            <div class="row-between" style="margin-top:4px;">
              <button type="button" class="btn-ghost btn-sm flex-1" data-gym-act="add-set" data-ex="${exIdx}">
                + Agregar ${isCardio ? 'bloque' : 'serie'}
              </button>
              <button type="button" class="btn-ghost btn-sm" data-gym-act="cycle-rest" data-ex="${exIdx}" title="Cambiar descanso de este ejercicio">
                ⏱ ${formatShortSec(bloque.rest_sec)}
              </button>
            </div>
          </article>
        `;
      }).join('')
    : `
      <div class="stage-notice">
        <p class="text-sm muted">Aún no agregas ejercicios a esta sesión.</p>
        <button type="button" class="btn-primary btn-sm" data-gym-act="pick-exercise">+ Agregar primer ejercicio</button>
      </div>
    `;

  return `
    <div class="card workout-sticky-bar stack-sm">
      <div class="row-between" style="gap:10px;">
        <input type="text" id="live-workout-name" class="input-field flex-1" style="padding:8px 10px;font-weight:800;"
          maxlength="60" value="${escapeAttr(activeSession.name)}" aria-label="Nombre del entrenamiento" />
        <button type="button" id="btn-finish-live-workout" class="btn-primary btn-sm" data-gym-act="finish-workout">
          ✓ Finalizar
        </button>
      </div>
      <div class="row-between text-xs muted">
        <div class="row-center" style="gap:14px;">
          <span>⏱ <strong id="live-wk-clock">${formatElapsed(activeSession.started_at)}</strong></span>
          <span>✓ <strong id="live-wk-sets">${stats.totalSets}</strong> series</span>
          <span>📦 <strong id="live-wk-vol">${Math.round(stats.totalVolume).toLocaleString('es-MX')} kg</strong></span>
        </div>
        <div class="row-center" style="gap:6px;">
          <button type="button" class="btn-ghost btn-sm" style="padding:4px 8px;" data-gym-act="open-plates">💿 Discos</button>
          <button type="button" class="btn-ghost btn-sm" style="padding:4px 8px;" data-gym-act="manual-rest">⏱ Descanso</button>
        </div>
      </div>
    </div>

    <div class="stack-md">
      ${exercisesHTML}
    </div>

    <div class="card stack-sm">
      <label class="field-label mb-0" for="live-workout-notes">Observaciones generales de la sesión (opcional)</label>
      <input type="text" id="live-workout-notes" class="input-field" maxlength="250"
        placeholder="Cómo te sentiste, energía, molestias, ajustes para la próxima..."
        value="${escapeAttr(activeSession.notes || '')}" />
    </div>

    <div class="grid-2">
      <button type="button" class="btn-secondary btn-block" data-gym-act="pick-exercise">
        + Agregar ejercicio
      </button>
      <button type="button" class="btn-danger btn-block" data-gym-act="discard-workout">
        Descartar entrenamiento
      </button>
    </div>
  `;
}

function buildRoutinesTabHTML() {
  const { routines = [] } = cbs.getState();

  const myRoutinesHTML = routines.length
    ? routines.map((r) => renderRoutineCardHTML(r, { compact: false })).join('')
    : `<div class="stage-notice"><p class="text-sm muted">No has creado rutinas aún. Crea una desde cero o clona una plantilla de abajo.</p></div>`;

  const templatesHTML = STARTER_TEMPLATES.map((tpl) => `
    <div class="card stack-sm">
      <div class="row-between">
        <div>
          <div class="font-bold">${escapeHtml(tpl.name)}</div>
          <div class="text-xs muted" style="margin-top:2px;">${escapeHtml(tpl.description)}</div>
        </div>
        <span class="tag-pill">Plantilla</span>
      </div>
      <div class="text-xs muted">
        ${tpl.exercises.map((e) => getExerciseById(e.exercise_id)?.name || e.exercise_id).join(' · ')}
      </div>
      <button type="button" class="btn-secondary btn-sm btn-block" data-gym-act="clone-template" data-id="${escapeAttr(tpl.id)}">
        + Guardar en mis rutinas
      </button>
    </div>
  `).join('');

  return `
    <div class="row-between">
      <div>
        <span class="section-heading">Mis rutinas (${routines.length})</span>
        <p class="text-xs muted">Crea, organiza, programa días de la semana o duplica tus rutinas.</p>
      </div>
      <button type="button" class="btn-primary btn-sm" data-gym-act="new-routine">+ Nueva rutina</button>
    </div>

    <div class="grid-2">
      ${myRoutinesHTML}
    </div>

    <div class="row-between" style="margin-top:8px;">
      <span class="section-heading">Plantillas recomendadas</span>
    </div>

    <div class="grid-2">
      ${templatesHTML}
    </div>
  `;
}

function renderRoutineCardHTML(r, { compact = false } = {}) {
  const days = (r.scheduled_days || [])
    .map((d) => WEEKDAYS.find((w) => w.id === Number(d))?.short)
    .filter(Boolean);

  const preview = (r.exercises || [])
    .slice(0, compact ? 3 : 5)
    .map((e) => `${e.name} (${e.target_sets || 3}×${e.target_reps || '8-12'})`)
    .join(' · ');
  const more = (r.exercises || []).length > (compact ? 3 : 5)
    ? ` +${r.exercises.length - (compact ? 3 : 5)}`
    : '';

  return `
    <div class="card stack-sm">
      <div class="row-between" style="align-items:flex-start;">
        <div style="min-width:0;">
          <div class="font-bold">${escapeHtml(r.name)}</div>
          ${r.description ? `<div class="text-xs muted" style="margin-top:2px;">${escapeHtml(r.description)}</div>` : ''}
        </div>
        ${days.length ? `<span class="tag-pill">📅 ${days.join(' ')}</span>` : ''}
      </div>

      <div class="text-xs muted">${escapeHtml(preview + more || 'Sin ejercicios')}</div>

      <div class="row-center" style="flex-wrap:wrap;margin-top:4px;">
        <button type="button" class="btn-primary btn-sm flex-1" data-gym-act="start-routine" data-id="${escapeAttr(r.routine_id)}">
          ▶ Entrenar
        </button>
        ${compact ? '' : `
          <button type="button" class="btn-secondary btn-sm" data-gym-act="edit-routine" data-id="${escapeAttr(r.routine_id)}">Editar</button>
          <button type="button" class="btn-ghost btn-sm" data-gym-act="dup-routine" data-id="${escapeAttr(r.routine_id)}" title="Duplicar">⧉</button>
          <button type="button" class="btn-danger btn-sm" data-gym-act="del-routine" data-id="${escapeAttr(r.routine_id)}" title="Eliminar">🗑</button>
        `}
      </div>
    </div>
  `;
}

function buildLibraryTabHTML() {
  const all = getAllExercises();
  const filtered = all.filter((ex) => {
    const matchGroup = ui.libGroup === 'todos' || ex.group === ui.libGroup;
    const matchEquip = ui.libEquip === 'todos'
      || (ui.libEquip === 'propios' ? Boolean(ex.isCustom) : ex.type === ui.libEquip);
    return matchGroup && matchEquip && matchesExerciseQuery(ex, ui.libSearch);
  });

  const chipsHTML = [
    { id: 'todos', name: 'Todos', icon: '📚' },
    ...MUSCLE_GROUPS
  ].map((g) => `
    <button type="button" class="subtab-btn ${ui.libGroup === g.id ? 'active' : ''}" data-lib-group="${g.id}">
      ${g.icon} ${escapeHtml(g.name)}
    </button>
  `).join('');

  const customCount = getCustomExercises().length;
  const equipChipsHTML = [
    { id: 'todos', name: 'Todo equipo', icon: '🧰' },
    ...EQUIPMENT_TYPES,
    { id: 'propios', name: `Propios (${customCount})`, icon: '⭐' }
  ].map((eq) => `
    <button type="button" class="equip-chip ${ui.libEquip === eq.id ? 'active' : ''}" data-lib-equip="${eq.id}">
      ${eq.icon} ${escapeHtml(eq.name)}
    </button>
  `).join('');

  const listHTML = filtered.length
    ? filtered.map((ex) => {
        const g = getMuscleGroupMeta(ex.group);
        const eq = getEquipmentMeta(ex.type);
        const diffLabel = ex.difficulty === 'avanzado' ? 'Avanzado' : (ex.difficulty === 'intermedio' ? 'Intermedio' : 'Principiante');
        return `
          <button type="button" class="card library-item" data-gym-act="view-exercise" data-ex-id="${escapeAttr(ex.id)}" style="text-align:left;">
            <div class="row-between" style="align-items:flex-start;gap:8px;">
              <strong class="text-sm">${ex.isCustom ? '⭐ ' : ''}${escapeHtml(ex.name)}</strong>
              <span class="tag-pill" style="flex-shrink:0;">${g.icon} ${escapeHtml(g.name)}</span>
            </div>
            <p class="text-xs muted" style="margin-top:5px;">${escapeHtml(ex.description)}</p>
            <div class="row-center" style="flex-wrap:wrap;gap:6px;margin-top:8px;">
              <span class="ex-meta-pill">${eq.icon} ${escapeHtml(eq.name)}</span>
              ${ex.category ? `<span class="ex-meta-pill">${ex.category === 'compuesto' ? '⚡ Compuesto' : (ex.category === 'cardio' ? '🫀 Cardio' : '🎯 Aislamiento')}</span>` : ''}
              <span class="ex-meta-pill diff-${escapeAttr(ex.difficulty || 'intermedio')}">${diffLabel}</span>
              ${ex.unilateral ? '<span class="ex-meta-pill">1 lado</span>' : ''}
            </div>
            <div class="text-xs" style="color:var(--accent);margin-top:7px;">
              🎯 ${escapeHtml(ex.primary.join(', '))}
            </div>
          </button>
        `;
      }).join('')
    : `
      <div class="stage-notice" style="grid-column:1 / -1;">
        <p class="text-sm muted">No se encontraron ejercicios con ese filtro.</p>
        <button type="button" class="btn-secondary btn-sm" data-gym-act="open-custom-ex">+ Crear ejercicio personalizado</button>
      </div>
    `;

  return `
    <div class="stack-sm">
      <div class="row-between" style="flex-wrap:wrap;gap:8px;">
        <span class="text-xs muted">Mostrando <strong>${filtered.length}</strong> de ${all.length} ejercicios</span>
        <button type="button" class="btn-primary btn-sm" data-gym-act="open-custom-ex">+ Crear ejercicio</button>
      </div>
      <input type="search" id="library-search-input" class="input-field"
        placeholder="Buscar en español o inglés (ej. búlgara, polea, lat pulldown, lagartijas)..."
        value="${escapeAttr(ui.libSearch)}" />
      <div class="subtabs">${chipsHTML}</div>
      <div class="subtabs">${equipChipsHTML}</div>
    </div>

    <div class="grid-2">
      ${listHTML}
    </div>
  `;
}

/* ============================================================================
   3. EVENTOS DE #view-workout
   ============================================================================ */

function bindWorkoutContainerEvents() {
  const container = document.getElementById('view-workout');
  if (!container) return;

  container.addEventListener('input', (e) => {
    if (e.target.id === 'library-search-input') {
      ui.libSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderGymView();
      const fresh = document.getElementById('library-search-input');
      if (fresh) {
        fresh.focus();
        fresh.setSelectionRange(pos, pos);
      }
      return;
    }

    if (!activeSession) return;

    if (e.target.id === 'live-workout-name') {
      activeSession.name = e.target.value;
      scheduleActiveSave();
      return;
    }

    if (e.target.id === 'live-workout-notes') {
      activeSession.notes = e.target.value;
      scheduleActiveSave();
      return;
    }

    if (e.target.dataset.exNotes !== undefined) {
      const idx = Number(e.target.dataset.exNotes);
      if (activeSession.exercises[idx]) {
        activeSession.exercises[idx].notes = e.target.value;
        scheduleActiveSave();
      }
      return;
    }

    const field = e.target.dataset.setField;
    if (field) {
      const exIdx = Number(e.target.dataset.ex);
      const setIdx = Number(e.target.dataset.set);
      const set = activeSession.exercises[exIdx]?.sets?.[setIdx];
      if (set) {
        set[field] = e.target.value;
        scheduleActiveSave();
        updateLiveStatsDisplay();
      }
    }
  });

  container.addEventListener('click', async (e) => {
    const subBtn = e.target.closest('[data-gym-subtab]');
    if (subBtn) {
      ui.subtab = subBtn.dataset.gymSubtab;
      renderGymView();
      return;
    }

    const libGroupBtn = e.target.closest('[data-lib-group]');
    if (libGroupBtn) {
      ui.libGroup = libGroupBtn.dataset.libGroup;
      renderGymView();
      return;
    }

    const libEquipBtn = e.target.closest('[data-lib-equip]');
    if (libEquipBtn) {
      ui.libEquip = libEquipBtn.dataset.libEquip;
      renderGymView();
      return;
    }

    const actBtn = e.target.closest('[data-gym-act]');
    if (!actBtn) return;

    const act = actBtn.dataset.gymAct;
    const { routines = [], user } = cbs.getState();

    if (act === 'start-empty') return startEmptyWorkout();

    if (act === 'start-routine') {
      const r = routines.find((x) => x.routine_id === actBtn.dataset.id);
      if (r) await startWorkoutFromRoutine(r);
      return;
    }

    if (act === 'new-routine') return openRoutineEditorModal(null);

    if (act === 'edit-routine') {
      const r = routines.find((x) => x.routine_id === actBtn.dataset.id);
      if (r) openRoutineEditorModal(r);
      return;
    }

    if (act === 'dup-routine') {
      actBtn.disabled = true;
      const res = await api.duplicateRoutine(actBtn.dataset.id);
      if (res.ok) {
        await cbs.syncGymData();
        cbs.showToast('Rutina duplicada.', 'success');
      } else {
        cbs.showToast(res.error || 'No se pudo duplicar.', 'error');
        actBtn.disabled = false;
      }
      return;
    }

    if (act === 'del-routine') {
      if (!window.confirm('¿Eliminar esta rutina de tu biblioteca?')) return;
      actBtn.disabled = true;
      const res = await api.deleteRoutine(actBtn.dataset.id);
      if (res.ok) {
        await cbs.syncGymData();
        cbs.showToast('Rutina eliminada.', 'warning');
      } else {
        cbs.showToast(res.error || 'No se pudo eliminar.', 'error');
        actBtn.disabled = false;
      }
      return;
    }

    if (act === 'clone-template') {
      const tpl = STARTER_TEMPLATES.find((t) => t.id === actBtn.dataset.id);
      if (!tpl) return;
      actBtn.disabled = true;
      const payload = {
        name: tpl.name,
        description: tpl.description,
        scheduled_days: tpl.scheduled_days,
        is_template: false,
        exercises: tpl.exercises.map((item) => {
          const m = getExerciseById(item.exercise_id);
          return {
            exercise_id: item.exercise_id,
            name: m ? m.name : item.exercise_id,
            muscle_group: m ? m.group : 'pecho',
            type: m ? m.type : 'barra',
            target_sets: item.target_sets,
            target_reps: item.target_reps,
            rest_sec: item.rest_sec,
            notes: ''
          };
        })
      };
      const res = await api.saveRoutine(payload);
      if (res.ok) {
        await cbs.syncGymData();
        cbs.showToast('Plantilla guardada en tus rutinas.', 'success');
      } else {
        cbs.showToast(res.error || 'No se pudo guardar plantilla.', 'error');
        actBtn.disabled = false;
      }
      return;
    }

    if (act === 'view-exercise') {
      openExerciseDetailModal(actBtn.dataset.exId);
      return;
    }

    if (act === 'open-custom-ex') {
      openCustomExerciseModal();
      return;
    }

    if (act === 'flush-pending') {
      await flushPendingWorkouts({ notify: true });
      return;
    }

    if (!activeSession || !user) return;

    if (act === 'pick-exercise') {
      openExercisePickerModal((exId) => {
        const blk = buildSessionExerciseBlock(exId);
        if (!blk) return;
        activeSession.exercises.push(blk);
        saveActiveWorkout(user.user_id, activeSession);
        renderGymView();
      });
      return;
    }

    if (act === 'toggle-ex-notes') {
      const exIdx = Number(actBtn.dataset.ex);
      const blk = activeSession.exercises[exIdx];
      if (blk) {
        blk.show_notes = !blk.show_notes;
        await saveActiveWorkout(user.user_id, activeSession);
        renderGymView();
      }
      return;
    }

    if (act === 'cycle-rest') {
      const presets = [60, 90, 120, 150, 180];
      const exIdx = Number(actBtn.dataset.ex);
      const blk = activeSession.exercises[exIdx];
      if (blk) {
        const i = presets.indexOf(Number(blk.rest_sec));
        blk.rest_sec = presets[(i + 1) % presets.length];
        await saveActiveWorkout(user.user_id, activeSession);
        renderGymView();
      }
      return;
    }

    if (act === 'manual-rest') {
      startRestTimer(90);
      return;
    }

    if (act === 'open-plates') {
      const exIdx = actBtn.dataset.ex !== undefined ? Number(actBtn.dataset.ex) : null;
      openPlateCalculatorModal(exIdx);
      return;
    }

    if (act === 'add-set') {
      const exIdx = Number(actBtn.dataset.ex);
      const blk = activeSession.exercises[exIdx];
      if (!blk) return;
      const last = blk.sets[blk.sets.length - 1];
      blk.sets.push({
        weight: last ? last.weight : (blk.type === 'peso_corporal' ? '0' : ''),
        reps: last ? last.reps : '',
        duration_min: last ? last.duration_min : '15',
        distance_km: last ? last.distance_km : '',
        prev: '—',
        done: false
      });
      await saveActiveWorkout(user.user_id, activeSession);
      renderGymView();
      return;
    }

    if (act === 'remove-set') {
      const exIdx = Number(actBtn.dataset.ex);
      const setIdx = Number(actBtn.dataset.set);
      const blk = activeSession.exercises[exIdx];
      if (!blk || blk.sets.length <= 1) return;
      blk.sets.splice(setIdx, 1);
      await saveActiveWorkout(user.user_id, activeSession);
      renderGymView();
      return;
    }

    if (act === 'remove-ex') {
      const exIdx = Number(actBtn.dataset.ex);
      activeSession.exercises.splice(exIdx, 1);
      await saveActiveWorkout(user.user_id, activeSession);
      renderGymView();
      return;
    }

    if (act === 'toggle-set') {
      const exIdx = Number(actBtn.dataset.ex);
      const setIdx = Number(actBtn.dataset.set);
      const blk = activeSession.exercises[exIdx];
      const set = blk?.sets?.[setIdx];
      if (!set) return;

      if (!set.done) {
        if (blk.type === 'cardio') {
          const mins = Number(set.duration_min) || 0;
          const km = Number(set.distance_km) || 0;
          if (mins <= 0 && km <= 0) {
            cbs.showToast('Ingresa los minutos o kilómetros del bloque de cardio.', 'warning');
            return;
          }
        } else {
          const reps = Number(set.reps) || 0;
          const weight = Number(set.weight) || 0;
          if (reps <= 0) {
            cbs.showToast('Ingresa las repeticiones antes de marcar la serie.', 'warning');
            return;
          }
          if (blk.type !== 'peso_corporal' && weight <= 0) {
            cbs.showToast('Ingresa el peso en kg antes de marcar la serie.', 'warning');
            return;
          }
        }
        set.done = true;
        startRestTimer(blk.rest_sec || 90);
      } else {
        set.done = false;
      }

      await saveActiveWorkout(user.user_id, activeSession);
      renderGymView();
      return;
    }

    if (act === 'finish-workout') {
      await finishActiveWorkout();
      return;
    }

    if (act === 'discard-workout') {
      if (!window.confirm('¿Descartar este entrenamiento? No se guardará en tu historial.')) return;
      await clearActiveWorkout(user.user_id);
      stopGymTimers();
      renderGymView();
      cbs.showToast('Entrenamiento descartado.', 'warning');
    }
  });
}

function scheduleActiveSave() {
  clearTimeout(saveDebounce);
  saveDebounce = setTimeout(() => {
    const { user } = cbs.getState();
    if (activeSession && user) {
      saveActiveWorkout(user.user_id, activeSession).catch(() => {});
    }
  }, 280);
}

/* ============================================================================
   4. FINALIZAR, VALIDAR EN BACKEND Y CELEBRAR PRs + RPG
   ============================================================================ */

async function finishActiveWorkout() {
  if (!activeSession || isSavingWorkout) return;
  const { user } = cbs.getState();
  if (!user) return;

  const cleanExercises = [];
  let totalSets = 0;

  activeSession.exercises.forEach((blk) => {
    const doneSets = (blk.sets || [])
      .filter((s) => s.done)
      .map((s) => {
        totalSets++;
        return {
          weight: Number(s.weight) || 0,
          reps: Math.floor(Number(s.reps) || 0),
          duration_sec: blk.type === 'cardio' ? Math.round((Number(s.duration_min) || 0) * 60) : 0,
          distance_km: blk.type === 'cardio' ? (Number(s.distance_km) || 0) : 0,
          rest_sec: Number(blk.rest_sec) || 90,
          done: true
        };
      });

    if (doneSets.length > 0) {
      cleanExercises.push({
        exercise_id: blk.exercise_id,
        name: blk.name,
        muscle_group: blk.muscle_group,
        type: blk.type,
        rest_sec: Number(blk.rest_sec) || 90,
        notes: blk.notes || '',
        sets: doneSets
      });
    }
  });

  if (totalSets === 0) {
    cbs.showToast('Marca al menos una serie completada (✓) para guardar el entrenamiento.', 'warning');
    return;
  }

  isSavingWorkout = true;
  const btn = document.getElementById('btn-finish-live-workout');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Guardando...';
  }

  const endedAt = new Date().toISOString();
  const durationMin = Math.max(1, Math.round((Date.now() - new Date(activeSession.started_at).getTime()) / 60000));

  const workoutPayload = {
    workout_id: activeSession.workout_id,
    routine_id: activeSession.routine_id || '',
    name: (activeSession.name || 'Entrenamiento libre').trim(),
    started_at: activeSession.started_at,
    ended_at: endedAt,
    duration_min: durationMin,
    notes: (activeSession.notes || '').trim(),
    exercises: cleanExercises
  };

  try {
    const res = await api.saveWorkout(workoutPayload);

    if (res.ok) {
      await clearActiveWorkout(user.user_id);
      stopGymTimers();
      if (res.user && typeof cbs.onUserUpdated === 'function') {
        cbs.onUserUpdated(res.user);
      }
      await cbs.syncGymData();
      if (typeof cbs.syncRPGData === 'function') {
        cbs.syncRPGData({ silent: true });
      }
      openWorkoutSummaryModal({
        workout: res.workout,
        prsBroken: res.prs_broken || [],
        rpg: res.rpg || null,
        offlineSaved: false
      });
      if (res.rpg && typeof cbs.onRPGEvent === 'function') {
        cbs.onRPGEvent(res.rpg);
      }
      renderGymView();
      return;
    }

    if (res.code === 'OFFLINE' || res.code === 'NETWORK_ERROR' || res.code === 'TIMEOUT') {
      await enqueuePendingWorkout(user.user_id, workoutPayload);
      await clearActiveWorkout(user.user_id);
      stopGymTimers();
      await cbs.refreshPendingCount();
      openWorkoutSummaryModal({
        workout: { ...workoutPayload, total_sets: totalSets, total_volume: 0 },
        prsBroken: [],
        rpg: null,
        offlineSaved: true
      });
      renderGymView();
      return;
    }

    cbs.showToast(res.error || 'No se pudo guardar el entrenamiento.', 'error');
  } finally {
    isSavingWorkout = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = '✓ Finalizar';
    }
  }
}

export async function flushPendingWorkouts({ notify = false } = {}) {
  const { user } = cbs.getState();
  if (!user || !navigator.onLine) return 0;

  const pending = await getPendingWorkouts(user.user_id);
  if (!pending.length) return 0;

  let uploaded = 0;
  for (const item of pending) {
    const res = await api.saveWorkout(item.workout);
    if (res.ok) {
      await removePendingWorkout(item.queue_id);
      if (res.user && typeof cbs.onUserUpdated === 'function') {
        cbs.onUserUpdated(res.user);
      }
      uploaded++;
    } else if (res.code === 'OFFLINE' || res.code === 'NETWORK_ERROR' || res.code === 'TIMEOUT') {
      break;
    }
  }

  if (uploaded > 0) {
    await cbs.syncGymData();
    if (typeof cbs.syncRPGData === 'function') cbs.syncRPGData({ silent: true });
    if (notify) cbs.showToast(`Se sincronizaron ${uploaded} entrenamiento(s) pendientes.`, 'success');
  } else if (notify) {
    cbs.showToast('No se pudieron subir aún. Revisa tu conexión.', 'warning');
  }

  await cbs.refreshPendingCount();
  return uploaded;
}

/* ============================================================================
   5. MODALES: SELECTOR DE EJERCICIOS, DETALLE, CONSTRUCTOR RUTINAS Y RESUMEN
   ============================================================================ */

function bindGymModalEvents() {
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close-gym-modal]');
    if (closeBtn) {
      document.getElementById(closeBtn.dataset.closeGymModal)?.classList.add('hidden');
      return;
    }
    if (e.target.classList.contains('modal-overlay') && e.target.id.startsWith('modal-gym-')) {
      e.target.classList.add('hidden');
    }
  });

  document.getElementById('picker-search')?.addEventListener('input', (e) => {
    ui.pickerSearch = e.target.value;
    renderExercisePickerList();
  });

  document.getElementById('picker-groups')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pgrp]');
    if (!btn) return;
    ui.pickerGroup = btn.dataset.pgrp;
    renderExercisePickerGroups();
    renderExercisePickerList();
  });

  document.getElementById('picker-equips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-peq]');
    if (!btn) return;
    ui.pickerEquip = btn.dataset.peq;
    renderExercisePickerGroups();
    renderExercisePickerList();
  });

  document.getElementById('btn-picker-custom-ex')?.addEventListener('click', () => {
    openCustomExerciseModal({
      onCreated: (newEx) => {
        renderExercisePickerGroups();
        renderExercisePickerList();
        if (typeof ui.pickerOnSelect === 'function') {
          const fn = ui.pickerOnSelect;
          document.getElementById('modal-gym-picker')?.classList.add('hidden');
          fn(newEx.id);
        }
      }
    });
  });

  bindCustomExerciseModalEvents();
  bindPlateCalculatorEvents();

  document.getElementById('picker-list')?.addEventListener('click', (e) => {
    const item = e.target.closest('[data-pick-ex-id]');
    if (!item) return;
    const exId = item.dataset.pickExId;
    const fn = ui.pickerOnSelect;
    document.getElementById('modal-gym-picker')?.classList.add('hidden');
    if (typeof fn === 'function') fn(exId);
  });

  document.getElementById('routine-days-selector')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wday]');
    if (!btn || !ui.editingRoutine) return;
    const d = Number(btn.dataset.wday);
    const list = ui.editingRoutine.scheduled_days;
    const idx = list.indexOf(d);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(d);
    renderRoutineEditorDays();
  });

  document.getElementById('btn-rut-add-ex')?.addEventListener('click', () => {
    openExercisePickerModal((exId) => {
      const m = getExerciseById(exId);
      if (!m || !ui.editingRoutine) return;
      ui.editingRoutine.exercises.push({
        exercise_id: m.id,
        name: m.name,
        muscle_group: m.group,
        type: m.type,
        target_sets: m.type === 'cardio' ? 1 : 3,
        target_reps: m.type === 'cardio' ? '20 min' : '8-12',
        rest_sec: m.defaultRest || 90,
        notes: ''
      });
      renderRoutineEditorExercises();
    });
  });

  document.getElementById('routine-editor-ex-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-re-act]');
    if (!btn || !ui.editingRoutine) return;
    const idx = Number(btn.dataset.idx);
    const act = btn.dataset.reAct;
    const arr = ui.editingRoutine.exercises;
    if (act === 'rm') arr.splice(idx, 1);
    else if (act === 'up' && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
    else if (act === 'dn' && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
    renderRoutineEditorExercises();
  });

  document.getElementById('routine-editor-ex-list')?.addEventListener('input', (e) => {
    const field = e.target.dataset.reField;
    if (!field || !ui.editingRoutine) return;
    const idx = Number(e.target.dataset.idx);
    const ex = ui.editingRoutine.exercises[idx];
    if (!ex) return;
    ex[field] = (field === 'target_sets' || field === 'rest_sec') ? Number(e.target.value) : e.target.value;
  });

  document.getElementById('btn-rut-save')?.addEventListener('click', async () => {
    if (!ui.editingRoutine) return;
    const name = document.getElementById('rut-name-input')?.value.trim() || '';
    const description = document.getElementById('rut-desc-input')?.value.trim() || '';

    if (name.length < 2) {
      cbs.showToast('Escribe un nombre de al menos 2 caracteres.', 'warning');
      return;
    }
    if (!ui.editingRoutine.exercises.length) {
      cbs.showToast('Agrega al menos un ejercicio a la rutina.', 'warning');
      return;
    }

    const btn = document.getElementById('btn-rut-save');
    btn.disabled = true;
    btn.textContent = 'Guardando...';

    const res = await api.saveRoutine({
      routine_id: ui.editingRoutine.routine_id || '',
      name,
      description,
      scheduled_days: ui.editingRoutine.scheduled_days,
      exercises: ui.editingRoutine.exercises,
      is_template: false
    });

    btn.disabled = false;
    btn.textContent = 'Guardar rutina';

    if (!res.ok) {
      cbs.showToast(res.error || 'No se pudo guardar la rutina.', 'error');
      return;
    }

    document.getElementById('modal-gym-routine')?.classList.add('hidden');
    await cbs.syncGymData();
    cbs.showToast('Rutina guardada correctamente.', 'success');
  });
}

function openExercisePickerModal(onSelect) {
  ui.pickerOnSelect = onSelect;
  ui.pickerGroup = 'todos';
  ui.pickerEquip = 'todos';
  ui.pickerSearch = '';

  const search = document.getElementById('picker-search');
  if (search) search.value = '';

  renderExercisePickerGroups();
  renderExercisePickerList();
  document.getElementById('modal-gym-picker')?.classList.remove('hidden');
}

function renderExercisePickerGroups() {
  const wrap = document.getElementById('picker-groups');
  if (wrap) {
    wrap.innerHTML = [{ id: 'todos', name: 'Todos', icon: '📚' }, ...MUSCLE_GROUPS].map((g) => `
      <button type="button" class="subtab-btn ${ui.pickerGroup === g.id ? 'active' : ''}" data-pgrp="${g.id}">
        ${g.icon} ${escapeHtml(g.name)}
      </button>
    `).join('');
  }
  const eqWrap = document.getElementById('picker-equips');
  if (eqWrap) {
    eqWrap.innerHTML = [
      { id: 'todos', name: 'Todo equipo', icon: '🧰' },
      ...EQUIPMENT_TYPES,
      { id: 'propios', name: 'Propios', icon: '⭐' }
    ].map((eq) => `
      <button type="button" class="equip-chip ${ui.pickerEquip === eq.id ? 'active' : ''}" data-peq="${eq.id}">
        ${eq.icon} ${escapeHtml(eq.name)}
      </button>
    `).join('');
  }
}

function renderExercisePickerList() {
  const list = document.getElementById('picker-list');
  if (!list) return;
  const matches = getAllExercises().filter((ex) => {
    const okG = ui.pickerGroup === 'todos' || ex.group === ui.pickerGroup;
    const okE = ui.pickerEquip === 'todos'
      || (ui.pickerEquip === 'propios' ? Boolean(ex.isCustom) : ex.type === ui.pickerEquip);
    return okG && okE && matchesExerciseQuery(ex, ui.pickerSearch);
  });

  list.innerHTML = matches.length
    ? matches.map((ex) => {
        const g = getMuscleGroupMeta(ex.group);
        const eq = getEquipmentMeta(ex.type);
        return `
          <button type="button" class="picker-row" data-pick-ex-id="${escapeAttr(ex.id)}">
            <div style="min-width:0;">
              <div class="font-bold text-sm">${ex.isCustom ? '⭐ ' : ''}${escapeHtml(ex.name)}</div>
              <div class="text-xs muted">${eq.icon} ${escapeHtml(eq.name)} · ${escapeHtml(ex.primary.join(', '))}</div>
            </div>
            <span class="tag-pill" style="flex-shrink:0;">${g.icon} ${escapeHtml(g.name)}</span>
          </button>
        `;
      }).join('')
    : `<div style="text-align:center;padding:24px;" class="stack-sm">
         <p class="text-sm muted">Sin coincidencias.</p>
         <button type="button" class="btn-secondary btn-sm" onclick="document.getElementById('btn-picker-custom-ex')?.click()">+ Crear ejercicio propio</button>
       </div>`;
}

let customExOnCreated = null;

function openCustomExerciseModal({ onCreated = null } = {}) {
  customExOnCreated = onCreated;
  const form = document.getElementById('form-custom-exercise');
  form?.reset();
  document.getElementById('modal-custom-exercise')?.classList.remove('hidden');
}

function bindCustomExerciseModalEvents() {
  const modal = document.getElementById('modal-custom-exercise');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close-custom-ex]')) {
      modal.classList.add('hidden');
    }
  });

  document.getElementById('form-custom-exercise')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { user } = cbs.getState();
    if (!user) return;

    const name = document.getElementById('cex-name')?.value.trim() || '';
    const group = document.getElementById('cex-group')?.value || 'pecho';
    const type = document.getElementById('cex-type')?.value || 'maquina';
    const notes = document.getElementById('cex-notes')?.value.trim() || '';
    if (name.length < 2) {
      cbs.showToast('Escribe un nombre de al menos 2 caracteres.', 'warning');
      return;
    }

    const current = Array.isArray(user.profile_config?.custom_exercises)
      ? [...user.profile_config.custom_exercises]
      : [];
    if (current.length >= 60) {
      cbs.showToast('Alcanzaste el límite de 60 ejercicios personalizados.', 'warning');
      return;
    }

    const newItem = {
      id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name,
      group,
      type,
      notes,
      defaultRest: type === 'cardio' ? 60 : 90
    };
    current.unshift(newItem);

    const btn = document.getElementById('btn-cex-save');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

    const res = await api.updateMyProfile({
      profile_config: { custom_exercises: current }
    });

    if (btn) { btn.disabled = false; btn.textContent = 'Guardar ejercicio'; }

    if (!res.ok || !res.user) {
      cbs.showToast(res.error || 'No se pudo guardar el ejercicio.', 'error');
      return;
    }

    setCustomExercises(res.user.profile_config?.custom_exercises || current);
    if (typeof cbs.onUserUpdated === 'function') cbs.onUserUpdated(res.user);
    modal.classList.add('hidden');
    cbs.showToast(`"${name}" agregado a tu biblioteca.`, 'success');

    const cb = customExOnCreated;
    customExOnCreated = null;
    if (typeof cb === 'function') cb(newItem);
    renderGymView();
  });
}

function openRoutineEditorModal(routine) {
  ui.editingRoutine = routine
    ? {
        routine_id: routine.routine_id,
        name: routine.name,
        description: routine.description || '',
        scheduled_days: [...(routine.scheduled_days || [])],
        exercises: (routine.exercises || []).map((e) => ({ ...e }))
      }
    : { routine_id: '', name: '', description: '', scheduled_days: [], exercises: [] };

  document.getElementById('rut-modal-title').textContent = routine ? 'Editar rutina' : 'Nueva rutina';
  document.getElementById('rut-name-input').value = ui.editingRoutine.name;
  document.getElementById('rut-desc-input').value = ui.editingRoutine.description;

  renderRoutineEditorDays();
  renderRoutineEditorExercises();
  document.getElementById('modal-gym-routine')?.classList.remove('hidden');
}

function renderRoutineEditorDays() {
  const wrap = document.getElementById('routine-days-selector');
  if (!wrap || !ui.editingRoutine) return;
  wrap.innerHTML = WEEKDAYS.map((d) => `
    <button type="button" class="day-chip ${ui.editingRoutine.scheduled_days.includes(d.id) ? 'active' : ''}" data-wday="${d.id}" title="${d.name}">
      ${d.short}
    </button>
  `).join('');
}

function renderRoutineEditorExercises() {
  const wrap = document.getElementById('routine-editor-ex-list');
  if (!wrap || !ui.editingRoutine) return;

  if (!ui.editingRoutine.exercises.length) {
    wrap.innerHTML = `<p class="text-xs muted" style="text-align:center;padding:14px;">Agrega ejercicios con el botón superior.</p>`;
    return;
  }

  wrap.innerHTML = ui.editingRoutine.exercises.map((ex, idx) => `
    <div class="card stack-sm" style="padding:11px 12px;">
      <div class="row-between">
        <strong class="text-sm">${idx + 1}. ${escapeHtml(ex.name)}</strong>
        <div class="row-center" style="gap:4px;">
          <button type="button" class="icon-btn" style="width:28px;height:28px;font-size:13px;" data-re-act="up" data-idx="${idx}">↑</button>
          <button type="button" class="icon-btn" style="width:28px;height:28px;font-size:13px;" data-re-act="dn" data-idx="${idx}">↓</button>
          <button type="button" class="icon-btn" style="width:28px;height:28px;font-size:13px;" data-re-act="rm" data-idx="${idx}">✕</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:8px;">
        <div>
          <label class="text-xs muted">Series</label>
          <input type="number" class="input-field" style="padding:6px 8px;" min="1" max="15" value="${ex.target_sets || 3}" data-re-field="target_sets" data-idx="${idx}" />
        </div>
        <div>
          <label class="text-xs muted">Meta reps</label>
          <input type="text" class="input-field" style="padding:6px 8px;" maxlength="18" value="${escapeAttr(ex.target_reps || '8-12')}" data-re-field="target_reps" data-idx="${idx}" />
        </div>
        <div>
          <label class="text-xs muted">Desc. (s)</label>
          <input type="number" class="input-field" style="padding:6px 8px;" min="15" max="600" step="15" value="${ex.rest_sec || 90}" data-re-field="rest_sec" data-idx="${idx}" />
        </div>
      </div>
    </div>
  `).join('');
}

export function openExerciseDetailModal(exerciseId) {
  const ex = getExerciseById(exerciseId);
  if (!ex) return;

  const { workouts = [], prs = [] } = cbs.getState();
  const pr = prs.find((p) => p.exercise_id === exerciseId);
  const g = getMuscleGroupMeta(ex.group);

  const recentLogs = [];
  for (const wk of workouts) {
    const blk = (wk.exercises || []).find((e) => e.exercise_id === exerciseId);
    if (blk) {
      recentLogs.push({ date: wk.ended_at || wk.created_at, name: wk.name, sets: blk.sets || [], notes: blk.notes });
      if (recentLogs.length >= 5) break;
    }
  }

  const prBox = pr
    ? `
      <div class="card" style="padding:12px;border-color:rgba(250,204,21,0.35);">
        <span class="section-heading" style="color:#fde047;">🏆 Tus Récords Personales</span>
        <div class="grid-4" style="margin-top:8px;">
          <div class="attr-box"><span class="text-xs muted">${ex.type === 'cardio' ? 'Máx. km' : 'Peso máx.'}</span><strong>${pr.max_weight}${ex.type === 'cardio' ? ' km' : ' kg'}</strong></div>
          <div class="attr-box"><span class="text-xs muted">${ex.type === 'cardio' ? 'Máx. min' : 'Reps máx.'}</span><strong>${pr.max_reps}</strong></div>
          <div class="attr-box"><span class="text-xs muted">Mejor 1RM</span><strong>${pr.best_1rm} kg</strong></div>
          <div class="attr-box"><span class="text-xs muted">Vol. sesión</span><strong>${Math.round(pr.best_session_volume)}</strong></div>
        </div>
      </div>
    `
    : '';

  const historyHTML = recentLogs.length
    ? recentLogs.map((log) => `
        <div class="session-item" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div class="row-between text-xs">
            <strong>${escapeHtml(log.name)}</strong>
            <span class="muted">${formatShortDate(log.date)}</span>
          </div>
          <div class="text-xs muted">
            ${log.sets.map((s) => ex.type === 'cardio' ? formatPrevCardio(s) : `${s.weight}kg×${s.reps}`).join(' · ')}
          </div>
          ${log.notes ? `<div class="text-xs" style="color:var(--accent);">📝 ${escapeHtml(log.notes)}</div>` : ''}
        </div>
      `).join('')
    : `<p class="text-xs muted">Aún no registras este ejercicio en tu historial.</p>`;

  const eq = getEquipmentMeta(ex.type);
  const diffLabel = ex.difficulty === 'avanzado' ? 'Avanzado' : (ex.difficulty === 'intermedio' ? 'Intermedio' : 'Principiante');
  const muscleMapHTML = renderExerciseMuscleMapSVG(ex.mp || [], ex.ms || []);

  const setupHTML = ex.setup
    ? `<div class="ex-guide-box">
         <span class="section-heading" style="color:var(--accent);">1. Posición inicial</span>
         <p class="text-sm muted" style="margin-top:5px;">${escapeHtml(ex.setup)}</p>
       </div>`
    : '';

  const mistakesHTML = (ex.mistakes || []).length
    ? `<div class="ex-guide-box ex-guide-warn">
         <span class="section-heading" style="color:#fde68a;">⚠️ Errores comunes a evitar</span>
         <ul class="ex-guide-list text-sm muted" style="margin-top:6px;">
           ${ex.mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
         </ul>
       </div>`
    : '';

  const tipHTML = ex.tip
    ? `<div class="ex-guide-box ex-guide-tip">
         <span class="section-heading" style="color:#86efac;">💡 Tip clave</span>
         <p class="text-sm" style="margin-top:4px;">${escapeHtml(ex.tip)}</p>
       </div>`
    : '';

  const deleteCustomBtn = ex.isCustom
    ? `<button type="button" id="btn-del-custom-ex" class="btn-danger btn-block" data-del-cex="${escapeAttr(ex.id)}">
         Eliminar este ejercicio personalizado
       </button>`
    : '';

  const body = document.getElementById('ex-detail-body');
  document.getElementById('ex-detail-title').textContent = ex.name;

  body.innerHTML = `
    <div class="stack-md">
      <div class="row-center" style="flex-wrap:wrap;gap:6px;">
        <span class="tag-pill">${g.icon} ${escapeHtml(g.name)}</span>
        <span class="tag-pill">${eq.icon} ${escapeHtml(eq.name)}</span>
        ${ex.category ? `<span class="tag-pill">${ex.category === 'compuesto' ? '⚡ Compuesto' : (ex.category === 'cardio' ? '🫀 Cardio' : '🎯 Aislamiento')}</span>` : ''}
        <span class="ex-meta-pill diff-${escapeAttr(ex.difficulty || 'intermedio')}">${diffLabel}</span>
        ${ex.unilateral ? '<span class="tag-pill">Unilateral</span>' : ''}
      </div>

      <p class="text-sm">${escapeHtml(ex.description)}</p>

      ${muscleMapHTML}

      <div class="card stack-sm" style="padding:12px;">
        <div class="text-xs"><strong>Equipo:</strong> <span class="muted">${escapeHtml(ex.equipment)}</span></div>
        <div class="text-xs"><strong>Músculos principales:</strong> <span style="color:#fb923c;font-weight:700;">${escapeHtml(ex.primary.join(', '))}</span></div>
        ${ex.secondary.length ? `<div class="text-xs"><strong>Secundarios:</strong> <span style="color:#7dd3fc;">${escapeHtml(ex.secondary.join(', '))}</span></div>` : ''}
        ${(ex.variants || []).length ? `<div class="text-xs"><strong>Variantes:</strong> <span class="muted">${escapeHtml(ex.variants.join(' · '))}</span></div>` : ''}
      </div>

      ${setupHTML}

      <div class="ex-guide-box">
        <span class="section-heading" style="color:var(--accent);">2. Ejecución paso a paso</span>
        <ol class="ex-guide-list text-sm muted" style="margin-top:6px;">
          ${ex.instructions.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
        </ol>
      </div>

      ${mistakesHTML}
      ${tipHTML}
      ${prBox}

      <div class="stack-sm">
        <span class="section-heading">Tu historial reciente en este ejercicio</span>
        ${historyHTML}
      </div>

      ${deleteCustomBtn}
    </div>
  `;

  body.querySelector('#btn-del-custom-ex')?.addEventListener('click', async (ev) => {
    const idToDel = ev.currentTarget.dataset.delCex;
    if (!window.confirm('¿Eliminar este ejercicio personalizado de tu biblioteca? (Tu historial ya registrado se conserva).')) return;
    const { user } = cbs.getState();
    const nextList = (user?.profile_config?.custom_exercises || []).filter((x) => x.id !== idToDel);
    ev.currentTarget.disabled = true;
    const res = await api.updateMyProfile({ profile_config: { custom_exercises: nextList } });
    if (res.ok && res.user) {
      setCustomExercises(res.user.profile_config?.custom_exercises || nextList);
      if (typeof cbs.onUserUpdated === 'function') cbs.onUserUpdated(res.user);
      document.getElementById('modal-gym-ex-detail')?.classList.add('hidden');
      renderGymView();
      cbs.showToast('Ejercicio personalizado eliminado.', 'warning');
    } else {
      ev.currentTarget.disabled = false;
      cbs.showToast(res.error || 'No se pudo eliminar.', 'error');
    }
  });

  document.getElementById('modal-gym-ex-detail')?.classList.remove('hidden');
}

function openWorkoutSummaryModal({ workout, prsBroken = [], rpg = null, offlineSaved = false }) {
  const body = document.getElementById('wk-summary-body');
  if (!body) return;

  const xpHTML = rpg && Array.isArray(rpg.xp_breakdown) && rpg.xp_breakdown.length
    ? `
      <div class="card stack-sm" style="margin-top:14px;padding:12px;border-color:rgba(56,189,248,0.35);">
        <div class="row-between">
          <span class="section-heading" style="color:var(--accent);">⚡ Experiencia validada</span>
          <span class="tag-pill tag-pill-success">+${rpg.xp_gained} XP</span>
        </div>
        ${rpg.xp_breakdown.map((b) => `
          <div class="row-between text-xs">
            <span class="muted">${escapeHtml(b.label)}</span>
            <strong>${b.amount > 0 ? '+' + b.amount + ' XP' : '0 XP'}</strong>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const prsHTML = prsBroken.length
    ? `
      <div class="stack-sm" style="margin-top:14px;">
        <span class="section-heading" style="color:#fde047;">🏆 ¡${prsBroken.length} Récord(s) Personal(es) Detectados!</span>
        ${prsBroken.map((pr) => `
          <div class="card" style="padding:11px 12px;border-color:rgba(250,204,21,0.35);">
            <div class="row-between">
              <strong class="text-sm">${escapeHtml(pr.name)}</strong>
              <span class="pr-chip">${pr.is_first_record ? '🌟 Primera marca' : '🔥 Nuevo PR'}</span>
            </div>
            <div class="text-xs muted" style="margin-top:4px;">
              ${(pr.records_hit || []).map((t) => PR_TYPE_LABELS[t] || t).join(' · ')}
            </div>
          </div>
        `).join('')}
      </div>
    `
    : `<p class="text-sm muted" style="text-align:center;margin-top:12px;">Excelente sesión registrada. La constancia construye resultados.</p>`;

  body.innerHTML = `
    <div style="text-align:center;">
      <div style="font-size:44px;">${prsBroken.length ? '🏆' : '🔥'}</div>
      <h3 style="font-size:20px;font-weight:900;margin-top:6px;">
        ${prsBroken.length ? '¡Entrenamiento con Récords!' : '¡Entrenamiento completado!'}
      </h3>
      <p class="text-sm muted">${escapeHtml(workout.name)}</p>
    </div>

    <div class="grid-4" style="grid-template-columns:repeat(3,1fr);margin-top:14px;">
      <div class="attr-box"><span class="text-xs muted">Duración</span><strong>${workout.duration_min} min</strong></div>
      <div class="attr-box"><span class="text-xs muted">Series</span><strong>${workout.total_sets}</strong></div>
      <div class="attr-box"><span class="text-xs muted">Volumen</span><strong>${Math.round(workout.total_volume || 0).toLocaleString('es-MX')} kg</strong></div>
    </div>

    ${xpHTML}
    ${prsHTML}

    <p class="text-xs muted" style="text-align:center;margin-top:14px;">
      ${offlineSaved
        ? '⏳ Guardado en tu teléfono sin conexión. Se subirá automáticamente al volver internet.'
        : '✓ Validado y guardado de forma segura en el servidor.'}
    </p>
  `;

  document.getElementById('modal-gym-summary')?.classList.remove('hidden');
}

/* ============================================================================
   6. CRONÓMETRO EN VIVO Y TEMPORIZADOR DE DESCANSO
   ============================================================================ */

function startWorkoutClock() {
  stopWorkoutClock();
  updateClockLabels();
  workoutClockTimer = setInterval(updateClockLabels, 1000);
}

function stopWorkoutClock() {
  if (workoutClockTimer) {
    clearInterval(workoutClockTimer);
    workoutClockTimer = null;
  }
}

function updateClockLabels() {
  if (!activeSession) return;
  const txt = formatElapsed(activeSession.started_at);
  const el1 = document.getElementById('live-wk-clock');
  const el2 = document.getElementById('header-live-clock');
  if (el1) el1.textContent = txt;
  if (el2) el2.textContent = txt;
}

export function updateLiveHeaderPill() {
  const pill = document.getElementById('header-live-pill');
  if (!pill) return;
  const { activeView } = cbs.getState();
  pill.classList.toggle('hidden', !activeSession || activeView === 'workout');
}

function updateLiveStatsDisplay() {
  if (!activeSession) return;
  const { user } = cbs.getState();
  const bw = Number(user?.body_metrics?.weight_kg) > 30 ? Number(user.body_metrics.weight_kg) : 75;
  const stats = computeLiveStats(activeSession, bw);
  const setsEl = document.getElementById('live-wk-sets');
  const volEl = document.getElementById('live-wk-vol');
  if (setsEl) setsEl.textContent = String(stats.totalSets);
  if (volEl) volEl.textContent = `${Math.round(stats.totalVolume).toLocaleString('es-MX')} kg`;
}

function bindRestBarEvents() {
  const bar = document.getElementById('rest-bar');
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    const deltaBtn = e.target.closest('[data-rest-delta]');
    if (deltaBtn) {
      const delta = Number(deltaBtn.dataset.restDelta) || 0;
      restEndAt += delta * 1000;
      restTotalSec = Math.max(restTotalSec, Math.ceil((restEndAt - Date.now()) / 1000));
      if (restEndAt <= Date.now()) stopRestTimer();
      else tickRestTimer();
      return;
    }
    if (e.target.closest('#btn-rest-close')) stopRestTimer();
  });
}

function startRestTimer(seconds) {
  restTotalSec = Math.max(10, Number(seconds) || 90);
  restEndAt = Date.now() + restTotalSec * 1000;
  document.getElementById('rest-bar')?.classList.remove('hidden');
  if (restTimer) clearInterval(restTimer);
  tickRestTimer();
  restTimer = setInterval(tickRestTimer, 250);
}

function tickRestTimer() {
  const ms = restEndAt - Date.now();
  if (ms <= 0) {
    stopRestTimer();
    playRestCue();
    cbs.showToast('¡Descanso terminado! Siguiente serie.', 'success');
    return;
  }
  const sec = Math.ceil(ms / 1000);
  const disp = document.getElementById('rest-bar-clock');
  const fill = document.getElementById('rest-bar-fill');
  if (disp) disp.textContent = formatMMSS(sec);
  if (fill) fill.style.width = `${Math.min(100, Math.max(0, (ms / (restTotalSec * 1000)) * 100))}%`;
}

function stopRestTimer() {
  if (restTimer) {
    clearInterval(restTimer);
    restTimer = null;
  }
  restEndAt = 0;
  document.getElementById('rest-bar')?.classList.add('hidden');
}

function playRestCue() {
  try { if (navigator.vibrate) navigator.vibrate([160, 80, 160]); } catch (_) {}
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
  } catch (_) {}
}

/* ============================================================================
   7. UTILIDADES
   ============================================================================ */

function computeLiveStats(session, bw) {
  let totalSets = 0;
  let totalVolume = 0;
  (session.exercises || []).forEach((blk) => {
    (blk.sets || []).forEach((s) => {
      if (!s.done) return;
      totalSets++;
      if (blk.type === 'cardio') return;
      const w = Number(s.weight) || 0;
      const r = Math.floor(Number(s.reps) || 0);
      const effW = blk.type === 'peso_corporal' ? bw + w : w;
      totalVolume += effW * r;
    });
  });
  return { totalSets, totalVolume };
}

function estimate1RMClient(effW, reps) {
  if (effW <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(effW * 100) / 100;
  const base = Math.min(reps, 12);
  const extra = Math.max(0, Math.min(reps, 25) - 12);
  return Math.round(effW * (1 + base / 30 + extra * 0.012) * 100) / 100;
}

function generateWorkoutId(userId) {
  return `wk_${userId.slice(-6)}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
}

function formatPrevCardio(s) {
  const parts = [];
  if (s.duration_sec) parts.push(`${Math.round(s.duration_sec / 60)}m`);
  if (s.distance_km) parts.push(`${s.distance_km}km`);
  return parts.join(' · ') || '—';
}

function formatElapsed(iso) {
  const sec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatMMSS(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function formatShortSec(sec) {
  return sec >= 60 && sec % 60 === 0 ? `${sec / 60}m` : `${sec}s`;
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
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

/* ============================================================================
   8. CALCULADORA RÁPIDA DE DISCOS EN BARRA (v3.3)
   ============================================================================ */

const PLATE_CFG_KEY = 'gymrpg_plate_cfg_v1';

const STANDARD_PLATES = [
  { kg: 25,   color: '#ef4444', h: 82, w: 15, text: '#fff' },
  { kg: 20,   color: '#2563eb', h: 78, w: 14, text: '#fff' },
  { kg: 15,   color: '#eab308', h: 68, w: 13, text: '#090d16' },
  { kg: 10,   color: '#22c55e', h: 58, w: 12, text: '#052e16' },
  { kg: 5,    color: '#e2e8f0', h: 48, w: 11, text: '#0f172a' },
  { kg: 2.5,  color: '#38bdf8', h: 38, w: 10, text: '#04131f' },
  { kg: 1.25, color: '#94a3b8', h: 32, w: 9,  text: '#0f172a' }
];

const BAR_PRESETS = [
  { kg: 20, label: '20 kg · Olímpica' },
  { kg: 15, label: '15 kg · Femenil' },
  { kg: 10, label: '10 kg · Barra Z' },
  { kg: 0,  label: '0 kg · Prensa/Hack' }
];

const plateState = {
  targetKg: 60,
  barKg: 20,
  enabledPlates: [25, 20, 15, 10, 5, 2.5, 1.25],
  contextExIdx: null
};

function loadPlatePrefs() {
  try {
    const raw = localStorage.getItem(PLATE_CFG_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.barKg === 'number') plateState.barKg = parsed.barKg;
    if (Array.isArray(parsed.enabledPlates) && parsed.enabledPlates.length) {
      plateState.enabledPlates = parsed.enabledPlates.map(Number).filter((n) => n > 0);
    }
  } catch (_) {}
}

function savePlatePrefs() {
  try {
    localStorage.setItem(PLATE_CFG_KEY, JSON.stringify({
      barKg: plateState.barKg,
      enabledPlates: plateState.enabledPlates
    }));
  } catch (_) {}
}

function openPlateCalculatorModal(exIdx = null) {
  loadPlatePrefs();
  plateState.contextExIdx = Number.isInteger(exIdx) ? exIdx : null;

  const subEl = document.getElementById('plate-calc-subtitle');
  const blk = plateState.contextExIdx !== null ? activeSession?.exercises?.[plateState.contextExIdx] : null;

  if (blk) {
    if (subEl) subEl.textContent = blk.name;
    // Sugerir barra según ejercicio
    if (blk.exercise_id === 'curl_barra_z' || blk.exercise_id === 'press_frances') {
      plateState.barKg = 10;
    } else if (blk.type === 'maquina') {
      plateState.barKg = 0;
    } else if (plateState.barKg === 0) {
      plateState.barKg = 20;
    }

    // Prellenar con el peso actual o más alto de la tarjeta
    const nextUndone = (blk.sets || []).find((s) => !s.done && Number(s.weight) > 0);
    const maxWeight = Math.max(0, ...(blk.sets || []).map((s) => Number(s.weight) || 0));
    const picked = nextUndone ? Number(nextUndone.weight) : maxWeight;
    if (picked > 0) plateState.targetKg = picked;
  } else {
    if (subEl) subEl.textContent = 'Calcula qué discos cargar por lado';
  }

  renderPlateCalculatorModal();
  document.getElementById('modal-plate-calc')?.classList.remove('hidden');
}

function computePlateBreakdown(targetKg, barKg, enabledPlates) {
  const cleanTarget = Math.max(0, Number(targetKg) || 0);
  const cleanBar = Math.max(0, Number(barKg) || 0);
  const sorted = [...enabledPlates].sort((a, b) => b - a);
  const smallest = sorted.length ? sorted[sorted.length - 1] : 1.25;

  if (cleanTarget <= cleanBar) {
    return {
      barKg: cleanBar,
      perSideTarget: 0,
      perSideLoaded: 0,
      actualTotal: cleanBar,
      diff: Math.round((cleanTarget - cleanBar) * 100) / 100,
      platesPerSide: [],
      grouped: [],
      stepKg: smallest * 2
    };
  }

  const perSideTarget = (cleanTarget - cleanBar) / 2;
  let rem = Math.round(perSideTarget * 1000); // miligramos para evitar flotantes
  const platesPerSide = [];
  const counts = {};

  for (const pKg of sorted) {
    const pMg = Math.round(pKg * 1000);
    while (rem >= pMg && platesPerSide.length < 14) {
      platesPerSide.push(pKg);
      counts[pKg] = (counts[pKg] || 0) + 1;
      rem -= pMg;
    }
  }

  const perSideLoaded = Math.round(platesPerSide.reduce((a, b) => a + b, 0) * 100) / 100;
  const actualTotal = Math.round((cleanBar + perSideLoaded * 2) * 100) / 100;
  const diff = Math.round((cleanTarget - actualTotal) * 100) / 100;

  const grouped = sorted
    .filter((k) => counts[k] > 0)
    .map((k) => ({ kg: k, count: counts[k], meta: STANDARD_PLATES.find((p) => p.kg === k) }));

  return {
    barKg: cleanBar,
    perSideTarget: Math.round(perSideTarget * 100) / 100,
    perSideLoaded,
    actualTotal,
    diff,
    platesPerSide,
    grouped,
    stepKg: smallest * 2
  };
}

function renderBarbellVisualSVG(platesPerSide, barKg) {
  const plateLookup = Object.fromEntries(STANDARD_PLATES.map((p) => [p.kg, p]));
  let x = 94;
  const rects = platesPerSide.map((kg) => {
    const m = plateLookup[kg] || { color: '#38bdf8', h: 40, w: 11, text: '#090d16' };
    const y = 55 - m.h / 2;
    const svg = `
      <g>
        <rect x="${x}" y="${y}" width="${m.w}" height="${m.h}" rx="3" fill="${m.color}" stroke="#090d16" stroke-width="1.2"/>
        <text x="${x + m.w / 2}" y="58" text-anchor="middle" fill="${m.text}" font-size="7.5" font-weight="900">${kg === 1.25 ? '1.2' : kg}</text>
      </g>
    `;
    x += m.w + 2;
    return svg;
  }).join('');

  const sleeveEnd = Math.max(250, x + 28);

  return `
    <div class="barbell-visual-box">
      <svg viewBox="0 0 ${sleeveEnd} 110" class="chart-svg" style="max-height:112px;" role="img" aria-label="Discos por lado en la barra">
        <!-- Eje de la barra -->
        <rect x="6" y="49" width="76" height="12" rx="3" fill="#64748b"/>
        <!-- Moleteado -->
        <rect x="18" y="49" width="38" height="12" fill="#475569" opacity="0.6"/>
        <!-- Tope / collar interno -->
        <rect x="80" y="41" width="11" height="28" rx="3" fill="#cbd5e1"/>
        <!-- Manga para discos -->
        <rect x="91" y="46" width="${sleeveEnd - 98}" height="18" rx="3" fill="#94a3b8"/>
        <!-- Discos apilados -->
        ${rects}
        <!-- Etiqueta de barra -->
        <text x="44" y="84" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="700">Barra ${barKg} kg</text>
        <text x="${Math.min(sleeveEnd - 58, Math.max(145, x / 2 + 45))}" y="102" text-anchor="middle" fill="#38bdf8" font-size="9.5" font-weight="800">
          ${platesPerSide.length ? '← 1 LADO DE LA BARRA →' : 'SOLO BARRA (SIN DISCOS)'}
        </text>
      </svg>
    </div>
  `;
}

function renderPlateCalculatorModal() {
  const body = document.getElementById('plate-calc-body');
  const foot = document.getElementById('plate-calc-foot');
  if (!body) return;

  const calc = computePlateBreakdown(plateState.targetKg, plateState.barKg, plateState.enabledPlates);
  const nearestUp = Math.round((calc.actualTotal + calc.stepKg) * 100) / 100;

  const groupedHTML = calc.grouped.length
    ? calc.grouped.map((g) => `
        <span class="plate-pill" style="border-color:${g.meta?.color || '#38bdf8'};">
          <i class="hm-swatch" style="background:${g.meta?.color || '#38bdf8'};"></i>
          <strong>${g.count}×</strong> ${g.kg} kg
        </span>
      `).join('')
    : `<span class="text-xs muted">${plateState.targetKg < plateState.barKg ? 'El peso objetivo es menor al de la barra.' : 'Solo barra vacía, sin discos adicionales.'}</span>`;

  const diffAlertHTML = Math.abs(calc.diff) >= 0.01
    ? `
      <div class="alert alert-warning row-between" style="flex-wrap:wrap;gap:8px;padding:9px 11px;">
        <span class="text-xs">Con tus discos activos cargas <strong>${calc.actualTotal} kg</strong> (${calc.diff > 0 ? `faltan ${calc.diff} kg` : `sobran ${Math.abs(calc.diff)} kg`}).</span>
        <div class="row-center" style="gap:6px;">
          <button type="button" class="btn-secondary btn-sm" data-plate-set="${calc.actualTotal}">${calc.actualTotal} kg</button>
          <button type="button" class="btn-secondary btn-sm" data-plate-set="${nearestUp}">${nearestUp} kg</button>
        </div>
      </div>
    `
    : '';

  const warmups = [50, 70, 85, 100].map((pct) => {
    const raw = (plateState.targetKg * pct) / 100;
    const rounded = Math.max(plateState.barKg, Math.round(raw / calc.stepKg) * calc.stepKg);
    return { pct, kg: Math.round(rounded * 100) / 100 };
  });

  body.innerHTML = `
    <!-- Input y controles rápidos de peso -->
    <div class="card stack-sm" style="padding:12px;">
      <label class="field-label mb-0" for="plate-target-input">Peso total objetivo (kg)</label>
      <div class="plate-stepper">
        <button type="button" class="btn-secondary btn-sm" data-plate-delta="-5">-5</button>
        <button type="button" class="btn-secondary btn-sm" data-plate-delta="-2.5">-2.5</button>
        <input type="number" id="plate-target-input" inputmode="decimal" step="0.5" min="0" max="600"
          class="input-field" style="text-align:center;font-size:18px;font-weight:900;padding:8px;"
          value="${plateState.targetKg}" />
        <button type="button" class="btn-secondary btn-sm" data-plate-delta="2.5">+2.5</button>
        <button type="button" class="btn-secondary btn-sm" data-plate-delta="5">+5</button>
      </div>
      <div class="row-center" style="flex-wrap:wrap;gap:6px;margin-top:4px;">
        ${[40, 60, 80, 100, 120, 140].map((w) => `
          <button type="button" class="equip-chip ${plateState.targetKg === w ? 'active' : ''}" data-plate-set="${w}">${w} kg</button>
        `).join('')}
      </div>
    </div>

    <!-- Diagrama visual de la barra -->
    ${renderBarbellVisualSVG(calc.platesPerSide, calc.barKg)}

    <!-- Resumen exacto por lado -->
    <div class="card stack-sm" style="padding:12px;">
      <div class="row-between">
        <span class="section-heading">Cargar en CADA lado</span>
        <span class="tag-pill tag-pill-success">${calc.perSideLoaded} kg / lado · Total ${calc.actualTotal} kg</span>
      </div>
      <div class="row-center" style="flex-wrap:wrap;gap:8px;margin-top:4px;">
        ${groupedHTML}
      </div>
    </div>

    ${diffAlertHTML}

    <!-- Series de aproximación / calentamiento -->
    <div class="card stack-sm" style="padding:12px;">
      <span class="section-heading">Aproximación rápida (toca para ver discos)</span>
      <div class="grid-4">
        ${warmups.map((w) => `
          <button type="button" class="warmup-chip ${plateState.targetKg === w.kg ? 'active' : ''}" data-plate-set="${w.kg}">
            <span class="text-xs muted">${w.pct}%</span>
            <strong class="text-sm">${w.kg} kg</strong>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Tipo de barra -->
    <div class="stack-sm">
      <span class="section-heading">Peso de la barra / soporte</span>
      <div class="row-center" style="flex-wrap:wrap;gap:6px;">
        ${BAR_PRESETS.map((b) => `
          <button type="button" class="equip-chip ${plateState.barKg === b.kg ? 'active' : ''}" data-plate-bar="${b.kg}">
            ${b.label}
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Discos disponibles en tu gimnasio -->
    <div class="stack-sm">
      <span class="section-heading">Discos disponibles en tu gym (toca para activar/quitar)</span>
      <div class="row-center" style="flex-wrap:wrap;gap:6px;">
        ${STANDARD_PLATES.map((p) => {
          const on = plateState.enabledPlates.includes(p.kg);
          return `
            <button type="button" class="plate-chip ${on ? 'active' : ''}" data-plate-toggle="${p.kg}">
              <i class="hm-swatch" style="background:${p.color};"></i> ${p.kg} kg
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  if (foot) {
    const blk = plateState.contextExIdx !== null ? activeSession?.exercises?.[plateState.contextExIdx] : null;
    if (blk) {
      foot.innerHTML = `
        <button type="button" id="btn-plate-apply" class="btn-primary btn-block" data-plate-apply="${calc.actualTotal}">
          ✓ Aplicar ${calc.actualTotal} kg a la siguiente serie
        </button>
      `;
      foot.classList.remove('hidden');
    } else {
      foot.classList.add('hidden');
      foot.innerHTML = '';
    }
  }
}

function bindPlateCalculatorEvents() {
  const modal = document.getElementById('modal-plate-calc');
  if (!modal) return;

  modal.addEventListener('click', async (e) => {
    if (e.target === modal || e.target.closest('[data-close-plate-calc]')) {
      modal.classList.add('hidden');
      return;
    }

    const deltaBtn = e.target.closest('[data-plate-delta]');
    if (deltaBtn) {
      const d = Number(deltaBtn.dataset.plateDelta) || 0;
      plateState.targetKg = Math.max(0, Math.round((plateState.targetKg + d) * 100) / 100);
      renderPlateCalculatorModal();
      return;
    }

    const setBtn = e.target.closest('[data-plate-set]');
    if (setBtn) {
      plateState.targetKg = Math.max(0, Number(setBtn.dataset.plateSet) || 0);
      renderPlateCalculatorModal();
      return;
    }

    const barBtn = e.target.closest('[data-plate-bar]');
    if (barBtn) {
      plateState.barKg = Number(barBtn.dataset.plateBar) || 0;
      savePlatePrefs();
      renderPlateCalculatorModal();
      return;
    }

    const togBtn = e.target.closest('[data-plate-toggle]');
    if (togBtn) {
      const kg = Number(togBtn.dataset.plateToggle);
      const idx = plateState.enabledPlates.indexOf(kg);
      if (idx >= 0) {
        if (plateState.enabledPlates.length <= 1) {
          cbs.showToast('Deja al menos un tamaño de disco activo.', 'warning');
          return;
        }
        plateState.enabledPlates.splice(idx, 1);
      } else {
        plateState.enabledPlates.push(kg);
      }
      savePlatePrefs();
      renderPlateCalculatorModal();
      return;
    }

    const applyBtn = e.target.closest('[data-plate-apply]');
    if (applyBtn && activeSession && plateState.contextExIdx !== null) {
      const val = Number(applyBtn.dataset.plateApply) || 0;
      const blk = activeSession.exercises[plateState.contextExIdx];
      const { user } = cbs.getState();
      if (blk && blk.sets?.length) {
        const targetSet = blk.sets.find((s) => !s.done) || blk.sets[blk.sets.length - 1];
        targetSet.weight = String(val);
        if (user) await saveActiveWorkout(user.user_id, activeSession);
        modal.classList.add('hidden');
        renderGymView();
        cbs.showToast(`Peso actualizado a ${val} kg en ${blk.name}.`, 'success');
      }
    }
  });

  modal.addEventListener('input', (e) => {
    if (e.target.id === 'plate-target-input') {
      const raw = e.target.value;
      const pos = e.target.selectionStart;
      const num = Number(raw);
      if (!Number.isNaN(num) && num >= 0 && num <= 600) {
        plateState.targetKg = num;
        renderPlateCalculatorModal();
        const fresh = document.getElementById('plate-target-input');
        if (fresh) {
          fresh.focus();
          try { fresh.setSelectionRange(pos, pos); } catch (_) {}
        }
      }
    }
  });
}

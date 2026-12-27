/**
 * ============================================================================
 * GYM RPG — VISTA DE PROGRESO, RÉCORDS, HISTORIAL, CALENDARIO Y GRÁFICAS
 * ============================================================================
 */

import { MUSCLE_GROUPS, getExerciseById, getMuscleGroupMeta } from './exercises.js';
import { openExerciseDetailModal } from './gym.js';
import { buildCalendarTabHTML, handleMotivationClick } from './motivation.js';
import { renderWeeklyMuscleHeatmapSVG, MUSCLE_HEAT_LABELS, getHeatColorForSets } from './art.js';
import { api } from './api.js';

let cbs = {};

const ui = {
  subtab: 'records',     // records | history | calendar | stats
  prGroup: 'todos',
  chartExerciseId: '',
  heatmapDays: 7         // 7 | 14 | 30
};

export function initProgressModule(callbacks) {
  cbs = callbacks || {};
  bindProgressEvents();
}

export function renderProgressView() {
  const container = document.getElementById('view-progress');
  if (!container) return;

  const { workouts = [], prs = [], motivation = null } = cbs.getState();

  const tabsHTML = `
    <div class="subtabs" role="tablist">
      <button type="button" class="subtab-btn ${ui.subtab === 'records' ? 'active' : ''}" data-prog-tab="records">
        🏆 Récords (${prs.length})
      </button>
      <button type="button" class="subtab-btn ${ui.subtab === 'history' ? 'active' : ''}" data-prog-tab="history">
        🗓️ Historial (${workouts.length})
      </button>
      <button type="button" class="subtab-btn ${ui.subtab === 'calendar' ? 'active' : ''}" data-prog-tab="calendar">
        📅 Calendario
      </button>
      <button type="button" class="subtab-btn ${ui.subtab === 'stats' ? 'active' : ''}" data-prog-tab="stats">
        📊 Gráficas
      </button>
    </div>
  `;

  let bodyHTML = '';
  if (ui.subtab === 'records') {
    bodyHTML = buildRecordsTabHTML(prs);
  } else if (ui.subtab === 'history') {
    bodyHTML = buildHistoryTabHTML(workouts);
  } else if (ui.subtab === 'calendar') {
    bodyHTML = buildCalendarTabHTML(motivation);
  } else {
    bodyHTML = buildStatsTabHTML(workouts);
  }

  container.innerHTML = tabsHTML + bodyHTML;
}

function buildRecordsTabHTML(prs) {
  if (!prs.length) {
    return `
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">🏆</div>
        <h3 style="font-size:17px;font-weight:800;">Sin récords personales todavía</h3>
        <p class="text-sm muted" style="max-width:420px;">
          Completa tu primer entrenamiento para que el servidor registre automáticamente tus marcas máximas de peso, repeticiones, 1RM y volumen.
        </p>
        <button type="button" class="btn-primary btn-sm" data-prog-act="go-workout">Ir a entrenar</button>
      </div>
    `;
  }

  const strengthPRs = prs.filter((p) => {
    const meta = getExerciseById(p.exercise_id);
    return !meta || meta.type !== 'cardio';
  });

  if (!ui.chartExerciseId || !prs.some((p) => p.exercise_id === ui.chartExerciseId)) {
    ui.chartExerciseId = (strengthPRs[0] || prs[0]).exercise_id;
  }

  const selectedPR = prs.find((p) => p.exercise_id === ui.chartExerciseId);
  const selectedMeta = getExerciseById(ui.chartExerciseId);

  const chartCardHTML = selectedPR ? buildExerciseProgressChartCard(selectedPR, selectedMeta, prs) : '';

  const groupChips = [{ id: 'todos', name: 'Todos', icon: '🏆' }, ...MUSCLE_GROUPS].map((g) => `
    <button type="button" class="subtab-btn ${ui.prGroup === g.id ? 'active' : ''}" data-pr-group="${g.id}">
      ${g.icon} ${escapeHtml(g.name)}
    </button>
  `).join('');

  const filtered = ui.prGroup === 'todos'
    ? prs
    : prs.filter((p) => p.muscle_group === ui.prGroup);

  const cardsHTML = filtered.length
    ? filtered.map((pr) => {
        const meta = getExerciseById(pr.exercise_id);
        const name = meta ? meta.name : pr.exercise_id;
        const isCardio = meta?.type === 'cardio';
        const g = getMuscleGroupMeta(pr.muscle_group);

        return `
          <button type="button" class="card library-item" data-prog-act="open-ex" data-id="${escapeAttr(pr.exercise_id)}" style="text-align:left;">
            <div class="row-between">
              <strong class="text-sm">${escapeHtml(name)}</strong>
              <span class="tag-pill">${g.icon} ${escapeHtml(g.name)}</span>
            </div>
            <div class="grid-4" style="margin-top:10px;grid-template-columns:repeat(3,1fr);">
              <div class="attr-box" style="padding:8px;">
                <span class="text-xs muted">${isCardio ? 'Máx. km' : 'Peso máx.'}</span>
                <strong class="text-sm">${pr.max_weight}${isCardio ? ' km' : ' kg'}</strong>
              </div>
              <div class="attr-box" style="padding:8px;">
                <span class="text-xs muted">${isCardio ? 'Máx. min' : 'Mejor 1RM'}</span>
                <strong class="text-sm">${isCardio ? pr.max_reps + 'm' : pr.best_1rm + ' kg'}</strong>
              </div>
              <div class="attr-box" style="padding:8px;">
                <span class="text-xs muted">${isCardio ? 'Total min' : 'Vol. sesión'}</span>
                <strong class="text-sm">${Math.round(pr.best_session_volume)}</strong>
              </div>
            </div>
            <div class="row-between text-xs muted" style="margin-top:8px;">
              <span>${(pr.history || []).length} hito(s) registrados</span>
              <span>Act. ${formatShortDate(pr.updated_at)}</span>
            </div>
          </button>
        `;
      }).join('')
    : `<div class="stage-notice"><p class="text-sm muted">No tienes PRs registrados en este grupo muscular todavía.</p></div>`;

  return `
    ${chartCardHTML}

    <div class="subtabs">${groupChips}</div>

    <div class="grid-2">
      ${cardsHTML}
    </div>
  `;
}

function buildExerciseProgressChartCard(pr, meta, allPRs) {
  const isCardio = meta?.type === 'cardio';
  const points = [...(pr.history || [])]
    .reverse()
    .slice(-10)
    .map((h) => ({
      label: formatShortDate(h.date),
      value: isCardio ? (Number(h.session_volume) || Number(h.reps) || 0) : (Number(h.best_1rm) || Number(h.weight) || 0),
      sub: isCardio ? `${h.weight} km` : `${h.weight}kg × ${h.reps}`
    }));

  const optionsHTML = allPRs.map((item) => {
    const m = getExerciseById(item.exercise_id);
    return `<option value="${escapeAttr(item.exercise_id)}" ${item.exercise_id === pr.exercise_id ? 'selected' : ''}>${escapeHtml(m ? m.name : item.exercise_id)}</option>`;
  }).join('');

  return `
    <div class="card stack-sm">
      <div class="row-between" style="flex-wrap:wrap;gap:8px;">
        <span class="section-heading">Evolución de ${isCardio ? 'rendimiento' : 'fuerza (1RM est.)'}</span>
        <select id="prog-chart-ex-select" class="input-field" style="width:auto;max-width:260px;padding:6px 10px;font-size:13.5px;">
          ${optionsHTML}
        </select>
      </div>
      ${renderLineChartSVG(points, isCardio ? 'min' : 'kg')}
    </div>
  `;
}

function buildHistoryTabHTML(workouts) {
  if (!workouts.length) {
    return `
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">🗓️</div>
        <h3 style="font-size:17px;font-weight:800;">Tu historial está vacío</h3>
        <p class="text-sm muted">Cada entrenamiento que guardes quedará respaldado aquí con todas sus series, pesos y observaciones.</p>
        <button type="button" class="btn-primary btn-sm" data-prog-act="go-workout">Registrar primer entrenamiento</button>
      </div>
    `;
  }

  const totalVolume = workouts.reduce((acc, w) => acc + (Number(w.total_volume) || 0), 0);
  const totalSets = workouts.reduce((acc, w) => acc + (Number(w.total_sets) || 0), 0);
  const avgDur = Math.round(workouts.reduce((acc, w) => acc + (Number(w.duration_min) || 0), 0) / workouts.length);

  const listHTML = workouts.map((wk) => {
    const exList = (wk.exercises || []).slice(0, 3).map((e) => `${e.name} (${(e.sets || []).length})`).join(' · ');
    const extra = (wk.exercises || []).length > 3 ? ` +${wk.exercises.length - 3}` : '';

    return `
      <button type="button" class="card library-item" data-prog-act="open-wk" data-id="${escapeAttr(wk.workout_id)}" style="text-align:left;">
        <div class="row-between">
          <strong style="font-size:15px;">${escapeHtml(wk.name)}</strong>
          <span class="text-xs muted">${formatFullDate(wk.ended_at || wk.created_at)}</span>
        </div>
        <div class="row-center text-xs muted" style="gap:14px;margin-top:6px;">
          <span>⏱ ${wk.duration_min} min</span>
          <span>✓ ${wk.total_sets} series</span>
          <span>📦 ${Math.round(wk.total_volume || 0).toLocaleString('es-MX')} kg</span>
          ${wk.xp_awarded > 0 ? `<span style="color:var(--accent);font-weight:700;">+${wk.xp_awarded} XP</span>` : ''}
        </div>
        ${exList ? `<div class="text-xs" style="color:var(--text-secondary);margin-top:6px;">${escapeHtml(exList + extra)}</div>` : ''}
      </button>
    `;
  }).join('');

  return `
    <div class="grid-4">
      <div class="attr-box"><span class="text-xs muted">Sesiones</span><span class="attr-val">${workouts.length}</span></div>
      <div class="attr-box"><span class="text-xs muted">Series totales</span><span class="attr-val">${totalSets}</span></div>
      <div class="attr-box"><span class="text-xs muted">Volumen total</span><span class="attr-val">${formatCompactKg(totalVolume)}</span></div>
      <div class="attr-box"><span class="text-xs muted">Prom. duración</span><span class="attr-val">${avgDur}m</span></div>
    </div>

    <div class="stack-sm">
      ${listHTML}
    </div>
  `;
}

function openWorkoutDetailModal(wk) {
  const modal = document.getElementById('modal-gym-detail');
  const titleEl = document.getElementById('gym-detail-title');
  const bodyEl = document.getElementById('gym-detail-body');
  const footEl = document.getElementById('gym-detail-foot');
  if (!modal || !bodyEl) return;

  titleEl.textContent = wk.name || 'Entrenamiento';

  const exercisesHTML = (wk.exercises || []).map((ex) => {
    const isCardio = ex.type === 'cardio';
    const setsHTML = (ex.sets || []).map((s, idx) => `
      <div class="row-between text-sm" style="padding:4px 0;">
        <span class="muted">Serie ${idx + 1}</span>
        <strong>${isCardio
          ? `${Math.round((s.duration_sec || 0) / 60)} min${s.distance_km ? ` · ${s.distance_km} km` : ''}`
          : `${s.weight} kg × ${s.reps} reps`}</strong>
      </div>
    `).join('');

    return `
      <div class="card" style="padding:12px;">
        <div class="row-between" style="margin-bottom:6px;">
          <strong class="text-sm" style="color:var(--accent);">${escapeHtml(ex.name)}</strong>
          <span class="text-xs muted">${escapeHtml(getMuscleGroupMeta(ex.muscle_group).name)}</span>
        </div>
        ${setsHTML}
        ${ex.notes ? `<div class="text-xs muted" style="margin-top:6px;">📝 ${escapeHtml(ex.notes)}</div>` : ''}
      </div>
    `;
  }).join('');

  bodyEl.innerHTML = `
    <div class="stack-md">
      <div class="text-xs muted">
        ${formatFullDate(wk.ended_at || wk.created_at)} · ${wk.duration_min} min · ${wk.total_sets} series · ${Math.round(wk.total_volume || 0).toLocaleString('es-MX')} kg
      </div>
      ${wk.notes ? `<div class="card" style="padding:10px 12px;"><span class="text-xs muted">Observaciones:</span><div class="text-sm" style="margin-top:2px;">${escapeHtml(wk.notes)}</div></div>` : ''}
      <div class="stack-sm">${exercisesHTML}</div>
    </div>
  `;

  footEl.innerHTML = `
    <button type="button" id="btn-delete-wk-modal" class="btn-danger btn-block">
      Eliminar entrenamiento (recalcula PRs)
    </button>
  `;
  footEl.classList.remove('hidden');

  footEl.querySelector('#btn-delete-wk-modal')?.addEventListener('click', async (e) => {
    if (!window.confirm('¿Eliminar este entrenamiento? El servidor recalculará tus PRs reales automáticamente.')) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Eliminando...';

    const res = await api.deleteWorkout(wk.workout_id);
    if (res.ok) {
      modal.classList.add('hidden');
      await cbs.syncGymData();
      cbs.showToast('Entrenamiento eliminado y PRs recalculados.', 'warning');
    } else {
      btn.disabled = false;
      btn.textContent = 'Eliminar entrenamiento (recalcula PRs)';
      cbs.showToast(res.error || 'No se pudo eliminar.', 'error');
    }
  });

  modal.classList.remove('hidden');
}

function buildStatsTabHTML(workouts) {
  if (!workouts.length) {
    return `<div class="stage-notice"><p class="text-sm muted">Registra entrenamientos para generar tus gráficas de volumen, frecuencia y balance muscular.</p></div>`;
  }

  const weeks = buildLast8WeeksData(workouts);

  const setsByGroup = Object.fromEntries(MUSCLE_GROUPS.map((g) => [g.id, 0]));
  let maxGroupSets = 1;
  workouts.forEach((wk) => {
    (wk.exercises || []).forEach((ex) => {
      const g = ex.muscle_group;
      if (setsByGroup[g] !== undefined) {
        setsByGroup[g] += (ex.sets || []).length;
        if (setsByGroup[g] > maxGroupSets) maxGroupSets = setsByGroup[g];
      }
    });
  });

  const muscleBarsHTML = MUSCLE_GROUPS.map((g) => {
    const val = setsByGroup[g.id] || 0;
    const pct = Math.round((val / maxGroupSets) * 100);
    return `
      <div class="stack-sm" style="gap:4px;">
        <div class="row-between text-xs">
          <span>${g.icon} <strong>${escapeHtml(g.name)}</strong></span>
          <span class="muted">${val} series</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
      </div>
    `;
  }).join('');

  const heatmapCardHTML = buildMuscleHeatmapCardHTML(workouts, ui.heatmapDays);

  return `
    ${heatmapCardHTML}

    <div class="grid-2">
      <div class="card stack-sm">
        <span class="section-heading">Volumen semanal (últimas 8 semanas)</span>
        ${renderBarChartSVG(weeks.map((w) => ({ label: w.label, value: Math.round(w.volume) })), 'kg', '#38bdf8')}
      </div>

      <div class="card stack-sm">
        <span class="section-heading">Frecuencia semanal (sesiones)</span>
        ${renderBarChartSVG(weeks.map((w) => ({ label: w.label, value: w.sessions })), 'ses', '#22c55e')}
      </div>
    </div>

    <div class="card stack-md">
      <div class="row-between">
        <span class="section-heading">Series acumuladas por grupo muscular</span>
        <span class="text-xs muted">Histórico cargado</span>
      </div>
      <div class="grid-2">
        ${muscleBarsHTML}
      </div>
    </div>
  `;
}


const GROUP_FALLBACK_MP = {
  pecho: ['chest'],
  espalda: ['lats', 'upper_back'],
  hombros: ['front_delts', 'side_delts'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  piernas: ['quads', 'glutes', 'hamstrings'],
  abdomen: ['abs']
};

function computeMuscleHeatmapData(workouts, days) {
  const now = Date.now();
  const cutoff = now - days * 86400000;
  const load = {};
  Object.keys(MUSCLE_HEAT_LABELS).forEach((k) => {
    load[k] = { sets: 0, lastMs: 0 };
  });

  let sessionsInWindow = 0;
  let cardioSessions = 0;

  workouts.forEach((wk) => {
    const t = new Date(wk.ended_at || wk.created_at).getTime();
    if (Number.isNaN(t) || t < cutoff) return;
    sessionsInWindow += 1;

    (wk.exercises || []).forEach((ex) => {
      const setsCount = (ex.sets || []).length;
      if (setsCount <= 0) return;

      if (ex.type === 'cardio' || ex.muscle_group === 'cardio') {
        cardioSessions += 1;
        return;
      }

      const meta = getExerciseById(ex.exercise_id);
      const mp = (meta?.mp && meta.mp.length) ? meta.mp : (GROUP_FALLBACK_MP[ex.muscle_group] || []);
      const ms = (meta?.ms && meta.ms.length) ? meta.ms : [];

      mp.forEach((mKey) => {
        if (!load[mKey]) return;
        load[mKey].sets += setsCount;
        if (t > load[mKey].lastMs) load[mKey].lastMs = t;
      });
      ms.forEach((mKey) => {
        if (!load[mKey]) return;
        load[mKey].sets += setsCount * 0.5;
        if (t > load[mKey].lastMs) load[mKey].lastMs = t;
      });
    });
  });

  const ranked = Object.entries(load)
    .map(([key, v]) => ({
      key,
      label: MUSCLE_HEAT_LABELS[key] || key,
      sets: Math.round(v.sets * 10) / 10,
      daysAgo: v.lastMs ? Math.max(0, Math.floor((now - v.lastMs) / 86400000)) : null,
      heat: getHeatColorForSets(v.sets, days)
    }))
    .sort((a, b) => b.sets - a.sets);

  return {
    load,
    ranked,
    worked: ranked.filter((x) => x.sets > 0),
    rested: ranked.filter((x) => x.sets === 0),
    sessionsInWindow,
    cardioSessions
  };
}

function buildMuscleHeatmapCardHTML(workouts, days) {
  const hm = computeMuscleHeatmapData(workouts, days);
  const svgHTML = renderWeeklyMuscleHeatmapSVG(hm.load, { windowDays: days });

  const workedHTML = hm.worked.length
    ? hm.worked.slice(0, 7).map((item) => {
        const recency = item.daysAgo === 0 ? 'Hoy' : (item.daysAgo === 1 ? 'Ayer' : `Hace ${item.daysAgo}d`);
        return `
          <div class="hm-row">
            <div class="row-center" style="gap:7px;min-width:0;">
              <i class="hm-swatch" style="background:${item.heat.fill};"></i>
              <strong class="text-xs">${escapeHtml(item.label)}</strong>
            </div>
            <div class="row-center" style="gap:8px;flex-shrink:0;">
              <span class="text-xs muted">${recency}</span>
              <span class="hm-pill" style="color:${item.heat.fill};border-color:${item.heat.fill}55;">${item.sets} ser.</span>
            </div>
          </div>
        `;
      }).join('')
    : `<p class="text-xs muted">Sin entrenamientos registrados en los últimos ${days} días. ¡Tu mapa se encenderá con tu próxima sesión!</p>`;

  const restedHTML = hm.rested.length
    ? hm.rested.slice(0, 8).map((item) => `<span class="ex-meta-pill">${escapeHtml(item.label)}</span>`).join('')
    : `<span class="tag-pill tag-pill-success">¡Cuerpo completo trabajado!</span>`;

  return `
    <div class="card stack-md">
      <div class="row-between" style="flex-wrap:wrap;gap:8px;">
        <div>
          <span class="section-heading">🔥 Mapa de calor muscular</span>
          <div class="text-xs muted">
            ${hm.sessionsInWindow} sesión(es) en ${days} días · Series efectivas (principal = 1, secundario = 0.5)
          </div>
        </div>
        <div class="row-center" style="gap:5px;">
          ${[7, 14, 30].map((d) => `
            <button type="button" class="equip-chip ${days === d ? 'active' : ''}" data-hm-days="${d}">${d}d</button>
          `).join('')}
        </div>
      </div>

      <div class="heatmap-layout">
        ${svgHTML}

        <div class="stack-md flex-1" style="min-width:0;">
          <div class="stack-sm">
            <span class="text-xs font-bold muted">MÚSCULOS MÁS TRABAJADOS (${days}D)</span>
            <div class="stack-sm" style="gap:6px;">${workedHTML}</div>
          </div>

          <div class="stack-sm">
            <span class="text-xs font-bold muted">DESCANSADOS / SIN TRABAJO (${hm.rested.length})</span>
            <div class="row-center" style="flex-wrap:wrap;gap:6px;">${restedHTML}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildLast8WeeksData(workouts) {
  const buckets = [];
  const now = new Date();
  const currentMonday = getMonday(now);

  for (let i = 7; i >= 0; i--) {
    const start = new Date(currentMonday);
    start.setDate(start.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    let volume = 0;
    let sessions = 0;
    workouts.forEach((wk) => {
      const d = new Date(wk.ended_at || wk.created_at);
      if (d >= start && d < end) {
        sessions++;
        volume += Number(wk.total_volume) || 0;
      }
    });

    buckets.push({
      label: `${start.getDate()}/${start.getMonth() + 1}`,
      volume,
      sessions
    });
  }
  return buckets;
}

function getMonday(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function renderBarChartSVG(items, unit, color) {
  const maxVal = Math.max(1, ...items.map((x) => x.value));
  const w = 360;
  const h = 155;
  const padB = 26;
  const padT = 22;
  const plotH = h - padB - padT;
  const slot = w / items.length;
  const barW = Math.min(28, slot * 0.56);

  const bars = items.map((it, i) => {
    const bh = Math.max(it.value > 0 ? 4 : 0, Math.round((it.value / maxVal) * plotH));
    const x = i * slot + (slot - barW) / 2;
    const y = padT + (plotH - bh);
    const valLabel = unit === 'kg' && it.value >= 1000 ? `${(it.value / 1000).toFixed(1)}t` : String(it.value);

    return `
      <g>
        <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="5" fill="${color}" opacity="${it.value > 0 ? '0.9' : '0.15'}">
          <title>${it.label}: ${it.value} ${unit}</title>
        </rect>
        ${it.value > 0 ? `<text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="700">${valLabel}</text>` : ''}
        <text x="${x + barW / 2}" y="${h - 8}" text-anchor="middle" fill="#64748b" font-size="9.5">${it.label}</text>
      </g>
    `;
  }).join('');

  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfica semanal">${bars}</svg>`;
}

function renderLineChartSVG(points, unit) {
  if (!points.length) {
    return `<p class="text-xs muted" style="padding:12px 0;">Aún no hay suficientes datos para trazar evolución.</p>`;
  }

  const w = 420;
  const h = 150;
  const padX = 28;
  const padT = 22;
  const padB = 26;
  const plotW = w - padX * 2;
  const plotH = h - padT - padB;

  const vals = points.map((p) => p.value);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(1, maxV - minV);

  const coords = points.map((p, i) => {
    const x = points.length === 1 ? w / 2 : padX + (i / (points.length - 1)) * plotW;
    const y = padT + plotH - ((p.value - minV) / span) * plotH;
    return { ...p, x, y };
  });

  const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  const dots = coords.map((c) => `
    <g>
      <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="#38bdf8" stroke="#090d16" stroke-width="2">
        <title>${c.label}: ${c.value} ${unit} (${c.sub})</title>
      </circle>
      <text x="${c.x}" y="${c.y - 9}" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">${c.value}</text>
      <text x="${c.x}" y="${h - 8}" text-anchor="middle" fill="#64748b" font-size="9">${c.label}</text>
    </g>
  `).join('');

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolución del ejercicio">
      <line x1="${padX}" y1="${padT + plotH}" x2="${w - padX}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.16)" stroke-width="1" />
      ${coords.length > 1 ? `<polyline fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />` : ''}
      ${dots}
    </svg>
  `;
}

function bindProgressEvents() {
  const container = document.getElementById('view-progress');
  if (!container) return;

  container.addEventListener('click', async (e) => {
    if (await handleMotivationClick(e.target)) return;

    const tabBtn = e.target.closest('[data-prog-tab]');
    if (tabBtn) {
      ui.subtab = tabBtn.dataset.progTab;
      renderProgressView();
      return;
    }

    const grpBtn = e.target.closest('[data-pr-group]');
    if (grpBtn) {
      ui.prGroup = grpBtn.dataset.prGroup;
      renderProgressView();
      return;
    }

    const hmBtn = e.target.closest('[data-hm-days]');
    if (hmBtn) {
      ui.heatmapDays = Number(hmBtn.dataset.hmDays) || 7;
      renderProgressView();
      return;
    }

    const actBtn = e.target.closest('[data-prog-act]');
    if (!actBtn) return;

    const act = actBtn.dataset.progAct;
    if (act === 'go-workout') {
      cbs.navigateTo('workout');
    } else if (act === 'open-ex') {
      openExerciseDetailModal(actBtn.dataset.id);
    } else if (act === 'open-wk') {
      const { workouts = [] } = cbs.getState();
      const wk = workouts.find((w) => w.workout_id === actBtn.dataset.id);
      if (wk) openWorkoutDetailModal(wk);
    }
  });

  container.addEventListener('change', (e) => {
    if (e.target.id === 'prog-chart-ex-select') {
      ui.chartExerciseId = e.target.value;
      renderProgressView();
    }
  });
}

function formatCompactKg(kg) {
  if (kg >= 1000000) return `${(kg / 1000000).toFixed(1)}M`;
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${Math.round(kg)}kg`;
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
}

function formatFullDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });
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

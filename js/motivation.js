/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND DE MOTIVACIÓN (ETAPA 5)
 * ============================================================================
 * - Racha semanal inteligente (2–5 días, historial de 12 semanas, sin castigo por descanso)
 * - Misiones semanales reclamables con XP validada en backend
 * - Calendario visual mensual interactivo (entrenamientos vs. descanso)
 * - Compañero / Mascota RPG evolutiva y personalizable
 */

import { api } from './api.js';
import { renderPetSpriteSVG, getPetStageTitle } from './art.js';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const CAL_HEADERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

let cbs = {};

const calUI = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  selectedDate: ''
};

export function initMotivationModule(callbacks) {
  cbs = callbacks || {};
}

export function buildStreakWidgetHTML(motivation, user) {
  const st = motivation?.streak;
  if (!st) {
    const goal = Number(user?.weekly_goal) || 3;
    return `
      <div class="card stack-sm">
        <span class="section-heading">🔥 Racha semanal inteligente</span>
        <p class="text-xs muted">Meta actual: ${goal} entrenamientos/semana · Cargando progreso semanal...</p>
      </div>
    `;
  }

  const flameClass = st.current_week_met ? 'flame-lit' : (st.completed_this_week > 0 ? 'flame-warm' : 'flame-idle');
  const statusCopy = st.current_week_met
    ? `¡Meta cumplida esta semana! Tus días de descanso son tuyos sin perder progreso.`
    : (st.remaining_this_week === 1
        ? `Te falta solo <strong>1 entrenamiento</strong> esta semana para extender tu racha.`
        : `Te faltan <strong>${st.remaining_this_week} entrenamientos</strong> esta semana. Los días de descanso no rompen tu racha.`);

  const weeksBarHTML = (st.week_history || []).map((w) => `
    <div class="week-cell status-${w.status}" title="Semana del ${w.label}: ${w.completed}/${w.goal} entrenos">
      <div class="week-dot">${w.status === 'met' ? '🔥' : (w.status === 'in_progress' ? `${w.completed}/${w.goal}` : '·')}</div>
      <span class="week-lbl">${escapeHtml(w.label)}</span>
    </div>
  `).join('');

  return `
    <div class="card streak-card stack-md">
      <div class="row-between" style="flex-wrap:wrap;">
        <div class="row-center">
          <div class="streak-flame ${flameClass}">🔥</div>
          <div>
            <span class="section-heading">Racha semanal</span>
            <div class="row-center" style="gap:8px;margin-top:2px;">
              <strong style="font-size:24px;line-height:1;">${st.streak_current}</strong>
              <span class="text-sm muted">${st.streak_current === 1 ? 'semana' : 'semanas'}</span>
            </div>
          </div>
        </div>

        <div style="text-align:right;">
          <div class="text-xs muted">Récord histórico: <strong>${st.streak_best} sem.</strong></div>
          <div class="text-xs muted" style="margin-top:2px;">Próximo hito: <strong>${st.next_milestone} sem.</strong></div>
        </div>
      </div>

      <div>
        <div class="row-between text-xs" style="margin-bottom:5px;">
          <span class="muted">Progreso semanal (${st.completed_this_week} / ${st.weekly_goal} entrenos)</span>
          <strong style="color:${st.current_week_met ? 'var(--success)' : 'var(--accent)'};">${st.week_progress_pct}%</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${st.week_progress_pct}%;background:${st.current_week_met ? 'var(--success)' : '#f97316'};"></div>
        </div>
        <p class="text-xs muted" style="margin-top:6px;">${statusCopy}</p>
      </div>

      <div>
        <div class="row-between text-xs muted" style="margin-bottom:6px;">
          <span>Últimas 12 semanas</span>
          <span>Zona: ${escapeHtml(st.timezone)}</span>
        </div>
        <div class="weeks-strip">${weeksBarHTML}</div>
      </div>
    </div>
  `;
}

export function buildMissionsWidgetHTML(motivation) {
  const missions = motivation?.missions || [];
  if (!missions.length) {
    return `
      <div class="card stack-sm">
        <span class="section-heading">🎯 Misiones de la semana</span>
        <p class="text-xs muted">Cargando misiones activas...</p>
      </div>
    `;
  }

  const completedCount = missions.filter((m) => m.completed).length;
  const claimableCount = missions.filter((m) => m.completed && !m.claimed).length;

  const rowsHTML = missions.map((m) => {
    let actionHTML = `<span class="text-xs muted font-bold">${m.current}/${m.target}</span>`;
    if (m.claimed) {
      actionHTML = `<span class="tag-pill tag-pill-success">✓ +${m.xp} XP</span>`;
    } else if (m.completed) {
      actionHTML = `
        <button type="button" class="btn-primary btn-sm" data-mot-claim="${escapeAttr(m.id)}">
          Reclamar +${m.xp} XP
        </button>
      `;
    }

    return `
      <div class="mission-row ${m.claimed ? 'claimed' : (m.completed ? 'ready' : '')}">
        <div class="row-between" style="gap:10px;">
          <div class="row-center" style="min-width:0;">
            <span style="font-size:19px;">${m.icon}</span>
            <div style="min-width:0;">
              <div class="text-sm font-bold">${escapeHtml(m.title)}</div>
              <div class="text-xs muted">${escapeHtml(m.desc)}</div>
            </div>
          </div>
          <div style="flex-shrink:0;">${actionHTML}</div>
        </div>
        <div class="progress-track" style="margin-top:8px;height:6px;">
          <div class="progress-fill" style="width:${m.progress_pct}%;background:${m.completed ? 'var(--success)' : 'var(--accent)'};"></div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="card stack-sm">
      <div class="row-between">
        <span class="section-heading">🎯 Misiones semanales (${completedCount}/${missions.length})</span>
        ${claimableCount > 0 ? `<span class="pr-chip">🎁 ${claimableCount} por reclamar</span>` : `<span class="text-xs muted">Reinicio cada lunes</span>`}
      </div>
      <div class="stack-sm">${rowsHTML}</div>
    </div>
  `;
}

export function buildPetHomeCardHTML(motivation, user) {
  const pet = motivation?.pet;
  if (!pet) {
    const p = user?.pet || { species: 'titan_dragon', name: 'Drako', stage: 1, skin: 'default' };
    return `
      <div class="card stack-sm">
        <span class="section-heading">Compañero RPG</span>
        <div class="row-center">
          <div class="pet-stage-box pet-stage-sm">${renderPetSpriteSVG(p.species, p.stage, p.skin, 54)}</div>
          <div>
            <div class="font-bold text-sm">${escapeHtml(p.name || 'Drako')} · ${escapeHtml(getPetStageTitle(p.species, p.stage))}</div>
            <div class="text-xs muted">Cargando estado evolutivo...</div>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="card pet-card stack-sm">
      <div class="row-between">
        <span class="section-heading">Compañero RPG</span>
        <span class="tag-pill">${pet.skin_icon} ${escapeHtml(pet.stage_name)}</span>
      </div>

      <div class="row-center" style="gap:12px;">
        <div class="pet-stage-box pet-stage-md">
          ${renderPetSpriteSVG(pet.species, pet.stage, pet.skin, 72)}
        </div>
        <div class="flex-1" style="min-width:0;">
          <div class="font-bold">${escapeHtml(pet.name)} <span class="text-xs muted">· ${escapeHtml(pet.species_name)}</span></div>
          <p class="text-xs muted" style="margin-top:3px;">${escapeHtml(pet.mood_text)}</p>
        </div>
      </div>

      <div>
        <div class="row-between text-xs muted" style="margin-bottom:4px;">
          <span>${pet.next_stage_name ? `Evolución a ${escapeHtml(pet.next_stage_name)}` : 'Evolución máxima alcanzada'}</span>
          <strong>${pet.progress_pct}%</strong>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" style="width:${pet.progress_pct}%;background:#c084fc;"></div>
        </div>
      </div>

      <button type="button" class="btn-ghost btn-sm" data-mot-open-pet="1" style="margin-top:2px;">
        Personalizar compañero y apariencias →
      </button>
    </div>
  `;
}

export function buildCalendarTabHTML(motivation) {
  const daysMap = motivation?.calendar_days || {};
  const todayLocal = motivation?.streak?.today_local || formatLocalToday();
  if (!calUI.selectedDate) calUI.selectedDate = todayLocal;

  const year = calUI.year;
  const month = calUI.month;
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;

  let trainedDaysThisMonth = 0;
  let totalSessionsThisMonth = 0;

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(`<div class="cal-cell empty"></div>`);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const info = daysMap[key];
    const hasWorkout = Boolean(info && info.count > 0);
    const isToday = key === todayLocal;
    const isSelected = key === calUI.selectedDate;
    const isFuture = key > todayLocal;

    if (hasWorkout) {
      trainedDaysThisMonth++;
      totalSessionsThisMonth += info.count;
    }

    const classes = [
      'cal-cell',
      hasWorkout ? 'trained' : (isFuture ? 'future' : 'rest'),
      isToday ? 'today' : '',
      isSelected ? 'selected' : ''
    ].filter(Boolean).join(' ');

    cells.push(`
      <button type="button" class="${classes}" data-cal-day="${key}">
        <span class="cal-num">${day}</span>
        <span class="cal-ind">${hasWorkout ? (info.count > 1 ? `🔥${info.count}` : '🔥') : (!isFuture ? '·' : '')}</span>
      </button>
    `);
  }

  const selInfo = daysMap[calUI.selectedDate];
  const isSelFuture = calUI.selectedDate > todayLocal;
  let dayDetailHTML = '';

  if (selInfo && selInfo.workouts?.length) {
    dayDetailHTML = `
      <div class="stack-sm">
        ${selInfo.workouts.map((w) => `
          <div class="session-item">
            <div>
              <strong class="text-sm">${escapeHtml(w.name)}</strong>
              <div class="text-xs muted">⏱ ${w.duration_min} min · ✓ ${w.total_sets} series · 📦 ${Math.round(w.total_volume || 0).toLocaleString('es-MX')} kg</div>
            </div>
            <button type="button" class="btn-secondary btn-sm" data-prog-act="open-wk" data-id="${escapeAttr(w.workout_id)}">Ver</button>
          </div>
        `).join('')}
      </div>
    `;
  } else if (isSelFuture) {
    dayDetailHTML = `<p class="text-sm muted">Día próximo. Puedes programar tus rutinas semanales desde la sección <strong>Entrenar → Rutinas</strong>.</p>`;
  } else {
    dayDetailHTML = `<p class="text-sm muted">😌 Día de descanso y recuperación. En Gym RPG descansar nunca penaliza tu racha ni a tu compañero.</p>`;
  }

  return `
    <div class="card stack-md">
      <div class="row-between">
        <button type="button" class="icon-btn" data-cal-nav="-1" aria-label="Mes anterior">‹</button>
        <div style="text-align:center;">
          <strong style="font-size:16px;">${MONTH_NAMES[month]} ${year}</strong>
          <div class="text-xs muted">${trainedDaysThisMonth} día(s) entrenados · ${totalSessionsThisMonth} sesión(es)</div>
        </div>
        <button type="button" class="icon-btn" data-cal-nav="1" aria-label="Mes siguiente">›</button>
      </div>

      <div class="cal-grid cal-weekdays">
        ${CAL_HEADERS.map((h) => `<span>${h}</span>`).join('')}
      </div>

      <div class="cal-grid">
        ${cells.join('')}
      </div>

      <div class="row-center text-xs muted" style="justify-content:center;gap:14px;">
        <span>🔥 Entrenamiento</span>
        <span>· Descanso (sin castigo)</span>
        <span style="color:var(--accent);">□ Hoy</span>
      </div>
    </div>

    <div class="card stack-sm">
      <div class="row-between">
        <span class="section-heading">Actividad del ${formatPrettyDateKey(calUI.selectedDate)}</span>
        ${selInfo ? `<span class="tag-pill tag-pill-success">${selInfo.count} sesión(es)</span>` : `<span class="tag-pill">Descanso</span>`}
      </div>
      ${dayDetailHTML}
    </div>
  `;
}

export function buildPetProfilePanel(state) {
  const pet = state.motivation?.pet;
  if (!pet) {
    return `
      <div class="card stack-sm" style="text-align:center;padding:28px;">
        <div class="spinner" style="margin:0 auto;"></div>
        <p class="text-sm muted">Cargando datos de tu compañero RPG...</p>
      </div>
    `;
  }

  const speciesHTML = (pet.species_catalog || []).map((sp) => {
    const unlocked = (pet.unlocked_species || []).includes(sp.id);
    const active = pet.species === sp.id;
    const previewStage = pet.stage || 1;
    const stageLabel = getPetStageTitle(sp.id, previewStage);
    return `
      <button type="button" class="pet-choice-card ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}"
        data-pet-species="${sp.id}" ${unlocked ? '' : 'disabled'}>
        <div class="pet-choice-svg">${renderPetSpriteSVG(sp.id, previewStage, active ? pet.skin : 'default', 58)}</div>
        <div class="font-bold text-xs" style="margin-top:4px;">${escapeHtml(sp.name)}</div>
        <div class="text-xs muted" style="font-size:10.5px;">${escapeHtml(stageLabel)}</div>
        <div class="text-xs" style="margin-top:3px;color:${active ? '#d8b4fe' : 'var(--text-muted)'};">${unlocked ? (active ? '✓ Activo' : 'Elegir senda') : `🔒 ${escapeHtml(sp.req_label)}`}</div>
      </button>
    `;
  }).join('');

  const skinsHTML = (pet.skins_catalog || []).map((sk) => {
    const unlocked = (pet.unlocked_skins || []).includes(sk.id);
    const active = pet.skin === sk.id;
    return `
      <button type="button" class="pet-choice-card ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}"
        data-pet-skin="${sk.id}" ${unlocked ? '' : 'disabled'}>
        <div style="font-size:24px;">${sk.icon}</div>
        <div class="font-bold text-xs" style="margin-top:4px;">${escapeHtml(sk.name)}</div>
        <div class="text-xs muted">${unlocked ? (active ? '✓ Equipado' : 'Equipar') : `🔒 ${escapeHtml(sk.req_label)}`}</div>
      </button>
    `;
  }).join('');

  const thresholds = pet.stage_thresholds || [
    { stage: 1, min_score: 0 },
    { stage: 2, min_score: 15 },
    { stage: 3, min_score: 45 },
    { stage: 4, min_score: 100 },
    { stage: 5, min_score: 200 }
  ];

  const evoTrackHTML = thresholds.map((t) => {
    const reached = (pet.stage || 1) >= t.stage;
    const isCurrent = (pet.stage || 1) === t.stage;
    const title = getPetStageTitle(pet.species, t.stage);
    return `
      <div class="evo-node ${reached ? 'reached' : 'locked'} ${isCurrent ? 'current' : ''}">
        <div class="evo-sprite-wrap ${reached ? '' : 'silhouette'}">
          ${renderPetSpriteSVG(pet.species, t.stage, reached ? pet.skin : 'default', 56)}
        </div>
        <div class="font-bold text-xs" style="margin-top:4px;">F${t.stage} · ${escapeHtml(title)}</div>
        <div class="text-xs muted" style="font-size:10px;">${reached ? (isCurrent ? 'Actual' : 'Alcanzada') : `${t.min_score} pts`}</div>
      </div>
    `;
  }).join('');

  return `
    <div class="stack-md">
      <div class="card-hero stack-md" style="text-align:center;">
        <div class="pet-stage-box pet-stage-lg">
          ${renderPetSpriteSVG(pet.species, pet.stage, pet.skin, 118)}
        </div>
        <div>
          <span class="eyebrow">${escapeHtml(pet.stage_name)}</span>
          <h2 style="font-size:22px;font-weight:900;margin-top:2px;">${escapeHtml(pet.name)}</h2>
          <p class="text-sm muted" style="margin-top:4px;">${escapeHtml(pet.mood_text)}</p>
        </div>

        <div style="max-width:440px;margin:0 auto;width:100%;">
          <div class="row-between text-xs muted" style="margin-bottom:5px;">
            <span>Poder evolutivo: <strong>${pet.score} pts</strong></span>
            <span>${pet.next_stage_name ? `Faltan ${pet.points_to_next} pts para ${escapeHtml(pet.next_stage_name)}` : 'Evolución máxima'}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pet.progress_pct}%;background:#c084fc;"></div>
          </div>
          <p class="text-xs muted" style="margin-top:8px;">
            Evoluciona permanentemente con tu XP, sesiones, logros y mejor racha. Nunca pierde progreso por descansar.
          </p>
        </div>
      </div>

      <div class="card stack-sm">
        <div class="row-between">
          <span class="section-heading">Línea evolutiva (${escapeHtml(pet.species_name)})</span>
          <span class="text-xs muted">Fase ${pet.stage || 1} / 5</span>
        </div>
        <div class="evo-track">${evoTrackHTML}</div>
      </div>

      <form id="form-pet-name" class="card stack-sm">
        <span class="section-heading">Nombre de tu compañero</span>
        <div class="row-center">
          <input type="text" id="pet-name-input" class="input-field flex-1" minlength="2" maxlength="22" value="${escapeAttr(pet.name)}" required />
          <button type="submit" id="btn-save-pet-name" class="btn-primary btn-sm">Guardar</button>
        </div>
      </form>

      <div class="card stack-sm">
        <span class="section-heading">Especies desbloqueables</span>
        <div class="grid-4">${speciesHTML}</div>
      </div>

      <div class="card stack-sm">
        <span class="section-heading">Accesorios y apariencias coleccionables</span>
        <div class="grid-4">${skinsHTML}</div>
      </div>
    </div>
  `;
}

export async function handleMotivationClick(target) {
  const claimBtn = target.closest('[data-mot-claim]');
  if (claimBtn) {
    const missionId = claimBtn.dataset.motClaim;
    claimBtn.disabled = true;
    claimBtn.textContent = 'Reclamando...';

    const res = await api.claimMission(missionId);
    if (res.ok) {
      cbs.onMotivationUpdated({
        user: res.user,
        missions: res.missions,
        pet: res.pet,
        rpg: res.rpg
      });
      cbs.showToast(`¡Recompensa reclamada! +${res.claimed_mission.xp} XP`, 'success');
    } else {
      claimBtn.disabled = false;
      claimBtn.textContent = 'Reclamar';
      cbs.showToast(res.error || 'No se pudo reclamar la misión.', 'error');
    }
    return true;
  }

  if (target.closest('[data-mot-open-pet]')) {
    cbs.openPetTab();
    return true;
  }

  const calNav = target.closest('[data-cal-nav]');
  if (calNav) {
    const delta = Number(calNav.dataset.calNav) || 0;
    const d = new Date(calUI.year, calUI.month + delta, 1);
    calUI.year = d.getFullYear();
    calUI.month = d.getMonth();
    cbs.rerenderCurrentView();
    return true;
  }

  const dayBtn = target.closest('[data-cal-day]');
  if (dayBtn) {
    calUI.selectedDate = dayBtn.dataset.calDay;
    cbs.rerenderCurrentView();
    return true;
  }

  const spBtn = target.closest('[data-pet-species]');
  if (spBtn && !spBtn.disabled) {
    spBtn.disabled = true;
    const res = await api.updatePet({ species: spBtn.dataset.petSpecies });
    if (res.ok) {
      cbs.onMotivationUpdated({ user: res.user, pet: res.pet });
      cbs.showToast('Compañero actualizado.', 'success');
    } else {
      spBtn.disabled = false;
      cbs.showToast(res.error || 'No se pudo cambiar la especie.', 'error');
    }
    return true;
  }

  const skBtn = target.closest('[data-pet-skin]');
  if (skBtn && !skBtn.disabled) {
    skBtn.disabled = true;
    const res = await api.updatePet({ skin: skBtn.dataset.petSkin });
    if (res.ok) {
      cbs.onMotivationUpdated({ user: res.user, pet: res.pet });
      cbs.showToast('Accesorio equipado.', 'success');
    } else {
      skBtn.disabled = false;
      cbs.showToast(res.error || 'No se pudo equipar el accesorio.', 'error');
    }
    return true;
  }

  return false;
}

export async function handleMotivationSubmit(form) {
  if (form.id !== 'form-pet-name') return false;
  const input = form.querySelector('#pet-name-input');
  const btn = form.querySelector('#btn-save-pet-name');
  const name = (input?.value || '').trim();
  if (name.length < 2) {
    cbs.showToast('El nombre debe tener al menos 2 caracteres.', 'warning');
    return true;
  }
  if (btn) { btn.disabled = true; btn.textContent = '...'; }
  const res = await api.updatePet({ name });
  if (btn) { btn.disabled = false; btn.textContent = 'Guardar'; }
  if (res.ok) {
    cbs.onMotivationUpdated({ user: res.user, pet: res.pet });
    cbs.showToast(`Tu compañero ahora se llama ${name}.`, 'success');
  } else {
    cbs.showToast(res.error || 'No se pudo renombrar.', 'error');
  }
  return true;
}

function formatLocalToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatPrettyDateKey(key) {
  const parts = String(key || '').split('-').map(Number);
  if (parts.length !== 3) return key;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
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

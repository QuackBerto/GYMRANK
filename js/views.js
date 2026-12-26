/**
 * Vistas principales de GymRank PWA:
 * - Inicio (resumen de liga, mapa muscular SVG interactivo, actividad del grupo)
 * - Ranking (general, por ejercicio y por músculo + comparativa cara a cara)
 * - Historial (sesiones locales detalladas y eliminación)
 * - Perfil (edición de peso/avatar/sexo, lista de PRs, respaldos JSON y cierre de sesión)
 */

import {
  EJERCICIOS,
  GRUPOS_MUSCULARES,
  getEjercicio,
  getTierByScore,
  evaluarPRGuardado,
  calcularResumenUsuario
} from './ranks.js';
import { hasActiveWorkout } from './workout.js';

const AVATAR_PRESETS = ['🏋️', '🔥', '⚡', '🦍', '🦈', '🦁', '🦾', '🏆', '💀', '🎯'];

const rankUI = {
  mode: 'general',
  exerciseId: 'press_banca',
  muscleId: 'pecho',
  sortBy: 'puntaje'
};

let latestCtx = null;

/* ==========================================================================
   1. VISTA INICIO (#view-home)
   ========================================================================== */

export function renderHomeView(ctx) {
  latestCtx = ctx;
  const container = document.getElementById('view-home');
  if (!container) return;

  bindHomeEventsOnce(container);

  const { state, currentUser, myPRs, mySummary } = ctx;
  const tier = mySummary.tier;
  const racha = Number(currentUser?.racha_semanal) || 0;
  const totalSesiones = state.myHistory.length;
  const enVivo = hasActiveWorkout();

  const progresoTexto = tier.siguiente
    ? `Faltan <strong>${tier.puntosFaltantes} pts</strong> para ${escapeHtml(tier.siguiente)}`
    : '¡Estás en la liga máxima!';

  const feedHTML = buildGroupFeedHTML(state.cache.historial_reciente || [], state.cache.usuarios || []);

  container.innerHTML = `
    <!-- Tarjeta principal de rango -->
    <div class="card-hero stack-md">
      <div class="section-row">
        <div>
          <span class="section-title">Tu rango global</span>
          <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
            <span class="rank-pill" style="color:${tier.color};font-size:14px;padding:5px 12px;">
              ${escapeHtml(mySummary.rango)}
            </span>
            <span class="font-bold" style="font-size:18px;">${mySummary.puntaje_total} pts</span>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="text-xs muted">Peso corporal</div>
          <div class="font-bold">${Number(currentUser?.peso_kg) || 75} kg</div>
        </div>
      </div>

      <div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${tier.progreso}%;background:${tier.color};"></div>
        </div>
        <div class="section-row mt-8">
          <span class="text-xs muted">${progresoTexto}</span>
          <span class="text-xs font-bold">${tier.progreso}%</span>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-value">🔥 ${racha}</div>
          <div class="stat-label">Racha sem.</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${myPRs.length}</div>
          <div class="stat-label">PRs activos</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${totalSesiones}</div>
          <div class="stat-label">Sesiones</div>
        </div>
      </div>

      <button type="button" class="btn-primary btn-block" data-home-action="go-workout">
        ${enVivo ? '● Volver al entrenamiento en curso' : '⚡ Empezar a entrenar'}
      </button>
    </div>

    <!-- Mapa muscular SVG + desglose por grupo -->
    <div class="card stack-md">
      <div class="section-row">
        <span class="section-title">Mapa muscular</span>
        <span class="text-xs muted">Toca un grupo para ver tus PRs</span>
      </div>

      <div class="muscle-map-wrap">
        ${buildMuscleMapSVG(mySummary.grupos)}
        <div class="muscle-list">
          ${GRUPOS_MUSCULARES.map((g) => {
            const info = mySummary.grupos[g.id];
            const sinDatos = info.ejerciciosRegistrados === 0;
            return `
              <button type="button" class="muscle-row" data-home-action="muscle-detail" data-muscle="${g.id}">
                <span class="font-bold" style="display:flex;align-items:center;gap:6px;">
                  <span style="width:9px;height:9px;border-radius:50%;background:${sinDatos ? '#334155' : info.color};display:inline-block;"></span>
                  ${escapeHtml(g.nombre)}
                </span>
                <span class="text-xs" style="color:${sinDatos ? 'var(--text-muted)' : info.color};font-weight:700;">
                  ${sinDatos ? 'Sin PR' : `${escapeHtml(info.nombre)} · ${info.puntaje}`}
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <!-- Actividad reciente del grupo -->
    <div class="section-row mt-8">
      <span class="section-title">Actividad reciente del grupo</span>
      <button type="button" class="btn-link" data-home-action="go-ranking">Ver ranking →</button>
    </div>
    <div class="stack-sm">
      ${feedHTML}
    </div>
  `;
}

function bindHomeEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', (e) => {
    const el = e.target.closest('[data-home-action]');
    if (!el || !latestCtx) return;

    const action = el.dataset.homeAction;
    if (action === 'go-workout') {
      latestCtx.actions.navigateTo('workout');
    } else if (action === 'go-ranking') {
      latestCtx.actions.navigateTo('ranking');
    } else if (action === 'muscle-detail') {
      openMuscleDetailModal(el.dataset.muscle, latestCtx);
    }
  });
}

function buildMuscleMapSVG(grupos) {
  const colorOf = (id) => {
    const g = grupos[id];
    return g && g.ejerciciosRegistrados > 0 ? g.color : '#263249';
  };

  return `
    <svg class="muscle-svg" viewBox="0 0 140 230" role="img" aria-label="Mapa muscular de rangos">
      <circle cx="70" cy="20" r="13" fill="#233048" />
      <rect x="63" y="32" width="14" height="9" rx="4" fill="#233048" />

      <path class="muscle-zone" data-home-action="muscle-detail" data-muscle="espalda"
        fill="${colorOf('espalda')}"
        d="M39 58 L49 58 L51 98 L42 90 Z M101 58 L91 58 L89 98 L98 90 Z" />

      <g class="muscle-zone" data-home-action="muscle-detail" data-muscle="hombro" fill="${colorOf('hombro')}">
        <ellipse cx="38" cy="52" rx="11" ry="10" />
        <ellipse cx="102" cy="52" rx="11" ry="10" />
      </g>

      <g class="muscle-zone" data-home-action="muscle-detail" data-muscle="pecho" fill="${colorOf('pecho')}">
        <path d="M47 45 Q59 42 69 47 L69 72 Q56 75 46 66 Z" />
        <path d="M93 45 Q81 42 71 47 L71 72 Q84 75 94 66 Z" />
      </g>

      <g class="muscle-zone" data-home-action="muscle-detail" data-muscle="brazos" fill="${colorOf('brazos')}">
        <rect x="24" y="61" width="14" height="54" rx="7" transform="rotate(6 31 88)" />
        <rect x="102" y="61" width="14" height="54" rx="7" transform="rotate(-6 109 88)" />
      </g>

      <g class="muscle-zone" data-home-action="muscle-detail" data-muscle="core" fill="${colorOf('core')}">
        <rect x="52" y="75" width="36" height="44" rx="8" />
      </g>

      <g class="muscle-zone" data-home-action="muscle-detail" data-muscle="pierna" fill="${colorOf('pierna')}">
        <path d="M48 122 L68 122 L65 174 L50 174 Z" />
        <path d="M72 122 L92 122 L90 174 L75 174 Z" />
        <rect x="50" y="177" width="14" height="44" rx="6" />
        <rect x="76" y="177" width="14" height="44" rx="6" />
      </g>
    </svg>
  `;
}

function openMuscleDetailModal(muscleId, ctx) {
  const grupo = GRUPOS_MUSCULARES.find((g) => g.id === muscleId);
  if (!grupo) return;

  const { currentUser, myPRs, mySummary } = ctx;
  const bw = Number(currentUser?.peso_kg) || 75;
  const sexo = currentUser?.sexo || 'M';
  const infoGrupo = mySummary.grupos[muscleId];

  const ejerciciosGrupo = EJERCICIOS.filter((e) => e.grupo === muscleId);
  const prMap = Object.fromEntries(myPRs.map((p) => [p.ejercicio_id, p]));

  const rowsHTML = ejerciciosGrupo.map((ej) => {
    const pr = prMap[ej.id];
    if (!pr) {
      return `
        <div class="card" style="padding:11px 12px;display:flex;justify-content:space-between;align-items:center;opacity:0.65;">
          <div>
            <div class="font-bold text-sm">${escapeHtml(ej.nombre)}</div>
            <div class="text-xs muted">Sin marca registrada</div>
          </div>
          <span class="text-xs muted">—</span>
        </div>
      `;
    }

    const ev = evaluarPRGuardado(pr, bw, sexo);
    return `
      <div class="card" style="padding:11px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div class="font-bold text-sm">${escapeHtml(ej.nombre)}</div>
          <div class="text-xs muted">${pr.mejor_peso} kg × ${pr.reps} · 1RM: <strong>${ev['1rm_est']} kg</strong> (${ev.ratio_bw}× BW)</div>
        </div>
        <span class="rank-pill" style="color:${ev.tier.color};">${escapeHtml(ev.rango_ej)}</span>
      </div>
    `;
  }).join('');

  ctx.actions.openGenericModal({
    title: `${grupo.nombre} · ${infoGrupo.nombre}`,
    bodyHTML: `
      <div class="card-hero" style="padding:12px 14px;margin-bottom:12px;">
        <div class="section-row">
          <span class="text-sm muted">Puntaje del grupo</span>
          <span class="rank-pill" style="color:${infoGrupo.color};">${infoGrupo.puntaje} pts</span>
        </div>
        <div class="progress-track mt-8">
          <div class="progress-fill" style="width:${infoGrupo.progreso}%;background:${infoGrupo.color};"></div>
        </div>
      </div>
      <div class="stack-sm">${rowsHTML}</div>
    `
  });
}

function buildGroupFeedHTML(historialReciente, usuarios) {
  if (!historialReciente.length) {
    return `<div class="empty-state">Todavía no hay entrenamientos del grupo. ¡Sé el primero en registrar hoy!</div>`;
  }

  const userMap = Object.fromEntries(usuarios.map((u) => [u.user_id, u]));

  return historialReciente.slice(0, 8).map((item) => {
    const u = userMap[item.user_id] || { nombre: item.user_id, avatar: '🏋️' };
    return `
      <div class="card" style="padding:11px 13px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <span class="avatar-sm">${escapeHtml(u.avatar || '🏋️')}</span>
          <div style="min-width:0;">
            <div class="text-sm font-bold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHtml(u.nombre)} · <span style="color:var(--accent);">${escapeHtml(item.rutina || 'Entreno')}</span>
            </div>
            <div class="text-xs muted">
              ${Number(item.total_series) || 0} series · ${Number(item.volumen_total || 0).toLocaleString('es-MX')} kg · ${Number(item.duracion_min) || 0}m
            </div>
          </div>
        </div>
        <span class="text-xs muted" style="flex-shrink:0;">${formatRelativeDate(item.fecha)}</span>
      </div>
    `;
  }).join('');
}

/* ==========================================================================
   2. VISTA RANKING (#view-ranking)
   ========================================================================== */

export function renderRankingView(ctx) {
  latestCtx = ctx;
  const container = document.getElementById('view-ranking');
  if (!container) return;

  bindRankingEventsOnce(container);

  const { state, currentUser } = ctx;
  const usuarios = state.cache.usuarios || [];
  const allPRs = state.cache.prs || [];

  const usuariosConResumen = usuarios.map((u) => {
    const prsU = allPRs.filter((p) => p.user_id === u.user_id);
    const resumen = calcularResumenUsuario(prsU, Number(u.peso_kg) || 75, u.sexo || 'M');
    const puntaje = prsU.length > 0 ? resumen.puntaje_total : (Number(u.puntaje_total) || 0);
    const tier = getTierByScore(puntaje);
    return { ...u, prs: prsU, resumen, puntaje, tier };
  });

  let contentHTML = '';
  if (rankUI.mode === 'general') {
    contentHTML = buildGeneralLeaderboardHTML(usuariosConResumen, currentUser?.user_id);
  } else if (rankUI.mode === 'ejercicio') {
    contentHTML = buildExerciseLeaderboardHTML(usuariosConResumen, allPRs, currentUser?.user_id);
  } else {
    contentHTML = buildMuscleLeaderboardHTML(usuariosConResumen, currentUser?.user_id);
  }

  container.innerHTML = `
    <div class="chip-scroll">
      <button type="button" class="filter-chip ${rankUI.mode === 'general' ? 'active' : ''}" data-rank-mode="general">
        🏆 General
      </button>
      <button type="button" class="filter-chip ${rankUI.mode === 'ejercicio' ? 'active' : ''}" data-rank-mode="ejercicio">
        🏋️ Por ejercicio
      </button>
      <button type="button" class="filter-chip ${rankUI.mode === 'musculo' ? 'active' : ''}" data-rank-mode="musculo">
        💪 Por músculo
      </button>
    </div>

    ${contentHTML}
  `;
}

function bindRankingEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', (e) => {
    if (!latestCtx) return;

    const modeBtn = e.target.closest('[data-rank-mode]');
    if (modeBtn) {
      rankUI.mode = modeBtn.dataset.rankMode;
      renderRankingView(latestCtx);
      return;
    }

    const sortBtn = e.target.closest('[data-rank-sort]');
    if (sortBtn) {
      rankUI.sortBy = sortBtn.dataset.rankSort;
      renderRankingView(latestCtx);
      return;
    }

    const muscleBtn = e.target.closest('[data-rank-muscle]');
    if (muscleBtn) {
      rankUI.muscleId = muscleBtn.dataset.rankMuscle;
      renderRankingView(latestCtx);
      return;
    }

    const userRow = e.target.closest('[data-compare-user]');
    if (userRow) {
      openUserComparisonModal(userRow.dataset.compareUser, latestCtx);
    }
  });

  container.addEventListener('change', (e) => {
    if (!latestCtx) return;
    if (e.target.id === 'rank-exercise-select') {
      rankUI.exerciseId = e.target.value;
      renderRankingView(latestCtx);
    }
  });
}

function buildGeneralLeaderboardHTML(usuariosConResumen, myUserId) {
  const sorted = [...usuariosConResumen].sort((a, b) => b.puntaje - a.puntaje);

  if (!sorted.length) {
    return `<div class="empty-state">No hay integrantes cargados aún.</div>`;
  }

  return `
    <p class="text-xs muted">Toca a cualquier integrante para comparar sus grupos musculares y PRs contra los tuyos.</p>
    <div class="stack-sm">
      ${sorted.map((u, idx) => `
        <button type="button" class="leaderboard-row ${u.user_id === myUserId ? 'is-me' : ''}" data-compare-user="${escapeAttr(u.user_id)}" style="width:100%;text-align:left;">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="rank-pos">${medalFor(idx)}</span>
            <span class="avatar-sm">${escapeHtml(u.avatar || '🏋️')}</span>
            <div style="min-width:0;">
              <div class="font-bold text-sm">
                ${escapeHtml(u.nombre)} ${u.user_id === myUserId ? '<span class="text-xs" style="color:var(--accent);">(Tú)</span>' : ''}
              </div>
              <div class="text-xs muted">
                ${u.prs.length} PRs · 🔥 ${Number(u.racha_semanal) || 0} sem · ${Number(u.peso_kg) || 75} kg
              </div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div class="rank-pill" style="color:${u.tier.color};">${escapeHtml(u.tier.nombre)}</div>
            <div class="text-xs muted mt-8"><strong>${u.puntaje}</strong> pts</div>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}

function buildExerciseLeaderboardHTML(usuariosConResumen, allPRs, myUserId) {
  const userMap = Object.fromEntries(usuariosConResumen.map((u) => [u.user_id, u]));
  const selectedEj = getEjercicio(rankUI.exerciseId) || EJERCICIOS[0];

  const optionsHTML = GRUPOS_MUSCULARES.map((g) => {
    const lista = EJERCICIOS.filter((e) => e.grupo === g.id);
    return `
      <optgroup label="${escapeAttr(g.nombre)}">
        ${lista.map((ej) => `
          <option value="${ej.id}" ${ej.id === selectedEj.id ? 'selected' : ''}>
            ${escapeHtml(ej.nombre)}
          </option>
        `).join('')}
      </optgroup>
    `;
  }).join('');

  const entries = allPRs
    .filter((pr) => pr.ejercicio_id === selectedEj.id)
    .map((pr) => {
      const u = userMap[pr.user_id];
      if (!u) return null;
      const ev = evaluarPRGuardado(pr, Number(u.peso_kg) || 75, u.sexo || 'M');
      return { user: u, pr, ev };
    })
    .filter(Boolean)
    .sort((a, b) => (
      rankUI.sortBy === '1rm'
        ? b.ev['1rm_est'] - a.ev['1rm_est']
        : b.ev.puntaje - a.ev.puntaje
    ));

  const listHTML = entries.length
    ? entries.map((item, idx) => `
        <div class="leaderboard-row ${item.user.user_id === myUserId ? 'is-me' : ''}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="rank-pos">${medalFor(idx)}</span>
            <span class="avatar-sm">${escapeHtml(item.user.avatar || '🏋️')}</span>
            <div style="min-width:0;">
              <div class="font-bold text-sm">${escapeHtml(item.user.nombre)}</div>
              <div class="text-xs muted">
                ${item.pr.mejor_peso} kg × ${item.pr.reps} · <strong>${item.ev['1rm_est']} kg</strong> 1RM (${item.ev.ratio_bw}× BW)
              </div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div class="rank-pill" style="color:${item.ev.tier.color};">${escapeHtml(item.ev.rango_ej)}</div>
            <div class="text-xs muted mt-8">${item.ev.puntaje} pts</div>
          </div>
        </div>
      `).join('')
    : `<div class="empty-state">Nadie en el grupo tiene un PR registrado en <strong>${escapeHtml(selectedEj.nombre)}</strong> todavía.</div>`;

  return `
    <div class="card stack-sm">
      <label class="field-label mb-0" for="rank-exercise-select">Ejercicio</label>
      <select id="rank-exercise-select" class="input-field">${optionsHTML}</select>
      <div class="section-row mt-8">
        <span class="text-xs muted">Ordenar por:</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="filter-chip ${rankUI.sortBy === 'puntaje' ? 'active' : ''}" data-rank-sort="puntaje">
            Relativo (BW)
          </button>
          <button type="button" class="filter-chip ${rankUI.sortBy === '1rm' ? 'active' : ''}" data-rank-sort="1rm">
            1RM Total (kg)
          </button>
        </div>
      </div>
    </div>

    <div class="stack-sm">
      ${listHTML}
    </div>
  `;
}

function buildMuscleLeaderboardHTML(usuariosConResumen, myUserId) {
  const chips = GRUPOS_MUSCULARES.map((g) => `
    <button type="button" class="filter-chip ${rankUI.muscleId === g.id ? 'active' : ''}" data-rank-muscle="${g.id}">
      ${escapeHtml(g.nombre)}
    </button>
  `).join('');

  const sorted = [...usuariosConResumen]
    .map((u) => ({ user: u, grupo: u.resumen.grupos[rankUI.muscleId] }))
    .sort((a, b) => b.grupo.puntaje - a.grupo.puntaje);

  return `
    <div class="chip-scroll">${chips}</div>
    <div class="stack-sm">
      ${sorted.map((item, idx) => `
        <button type="button" class="leaderboard-row ${item.user.user_id === myUserId ? 'is-me' : ''}" data-compare-user="${escapeAttr(item.user.user_id)}" style="width:100%;text-align:left;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="rank-pos">${medalFor(idx)}</span>
            <span class="avatar-sm">${escapeHtml(item.user.avatar || '🏋️')}</span>
            <div>
              <div class="font-bold text-sm">${escapeHtml(item.user.nombre)}</div>
              <div class="text-xs muted">${item.grupo.ejerciciosRegistrados} ejercicio(s) en este grupo</div>
            </div>
          </div>
          <div style="text-align:right;">
            <span class="rank-pill" style="color:${item.grupo.color};">${escapeHtml(item.grupo.nombre)}</span>
            <div class="text-xs muted mt-8"><strong>${item.grupo.puntaje}</strong> pts</div>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}

function openUserComparisonModal(targetUserId, ctx) {
  const { state, currentUser, mySummary } = ctx;
  const target = (state.cache.usuarios || []).find((u) => u.user_id === targetUserId);
  if (!target) return;

  const isMe = target.user_id === currentUser?.user_id;
  const targetPRs = (state.cache.prs || []).filter((p) => p.user_id === target.user_id);
  const bw = Number(target.peso_kg) || 75;
  const sexo = target.sexo || 'M';
  const targetSummary = calcularResumenUsuario(targetPRs, bw, sexo);

  const gruposHTML = GRUPOS_MUSCULARES.map((g) => {
    const theirs = targetSummary.grupos[g.id];
    const mine = mySummary.grupos[g.id];
    const diff = mine.puntaje - theirs.puntaje;
    const diffTag = isMe
      ? ''
      : `<span class="text-xs" style="color:${diff >= 0 ? 'var(--success)' : 'var(--danger)'};font-weight:700;">
           ${diff >= 0 ? `+${diff}` : diff}
         </span>`;

    return `
      <div class="section-row" style="padding:7px 0;border-bottom:1px solid var(--border);">
        <span class="text-sm font-bold">${escapeHtml(g.nombre)}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          ${diffTag}
          <span class="rank-pill" style="color:${theirs.color};">${escapeHtml(theirs.nombre)} · ${theirs.puntaje}</span>
        </div>
      </div>
    `;
  }).join('');

  const topPRsHTML = targetPRs
    .map((pr) => ({ pr, ev: evaluarPRGuardado(pr, bw, sexo) }))
    .sort((a, b) => b.ev.puntaje - a.ev.puntaje)
    .slice(0, 6)
    .map(({ pr, ev }) => {
      const ej = getEjercicio(pr.ejercicio_id);
      return `
        <div class="card" style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div class="font-bold text-sm">${escapeHtml(ej ? ej.nombre : pr.ejercicio_id)}</div>
            <div class="text-xs muted">${pr.mejor_peso} kg × ${pr.reps} · 1RM ${ev['1rm_est']} kg</div>
          </div>
          <span class="rank-pill" style="color:${ev.tier.color};">${escapeHtml(ev.rango_ej)}</span>
        </div>
      `;
    }).join('');

  ctx.actions.openGenericModal({
    title: `${target.avatar || '🏋️'} ${target.nombre}`,
    bodyHTML: `
      <div class="card-hero" style="padding:12px 14px;margin-bottom:14px;">
        <div class="section-row">
          <div>
            <div class="text-xs muted">Rango global</div>
            <div class="mt-8">
              <span class="rank-pill" style="color:${targetSummary.tier.color};">
                ${escapeHtml(targetSummary.rango)} · ${targetSummary.puntaje_total} pts
              </span>
            </div>
          </div>
          <div style="text-align:right;">
            <div class="text-xs muted">Peso · Racha</div>
            <div class="font-bold mt-8">${bw} kg · 🔥 ${Number(target.racha_semanal) || 0}</div>
          </div>
        </div>
      </div>

      <div class="section-title" style="margin-bottom:6px;">
        ${isMe ? 'Tus grupos musculares' : 'Grupos musculares (diferencia contigo)'}
      </div>
      <div style="margin-bottom:16px;">${gruposHTML}</div>

      <div class="section-title" style="margin-bottom:8px;">Mejores marcas (PRs)</div>
      <div class="stack-sm">
        ${topPRsHTML || '<div class="empty-state">Sin PRs registrados aún.</div>'}
      </div>
    `
  });
}

/* ==========================================================================
   3. VISTA HISTORIAL (#view-history)
   ========================================================================== */

export function renderHistoryView(ctx) {
  latestCtx = ctx;
  const container = document.getElementById('view-history');
  if (!container) return;

  bindHistoryEventsOnce(container);

  const history = ctx.state.myHistory || [];
  const totalVolumen = history.reduce((acc, s) => acc + (Number(s.volumen_total) || 0), 0);
  const promMin = history.length
    ? Math.round(history.reduce((acc, s) => acc + (Number(s.duracion_min) || 0), 0) / history.length)
    : 0;

  const listHTML = history.length
    ? history.map((ses) => {
        const seriesList = Array.isArray(ses.series) ? ses.series : [];
        const preview = seriesList
          .slice(0, 3)
          .map((b) => `${getEjercicio(b.ejercicio_id)?.nombre || b.ejercicio_id} (${(b.sets || []).length})`)
          .join(' · ');
        const extra = seriesList.length > 3 ? ` +${seriesList.length - 3}` : '';

        return `
          <button type="button" class="history-card" data-open-session="${escapeAttr(ses.session_id)}" style="width:100%;text-align:left;">
            <div class="section-row">
              <strong style="font-size:15px;">${escapeHtml(ses.rutina || 'Entrenamiento')}</strong>
              <span class="text-xs muted">${formatFullDate(ses.fecha)}</span>
            </div>
            <div class="text-xs muted" style="display:flex;gap:12px;">
              <span>⏱ ${Number(ses.duracion_min) || 0} min</span>
              <span>✓ ${Number(ses.total_series) || 0} series</span>
              <span>📦 ${Number(ses.volumen_total || 0).toLocaleString('es-MX')} kg</span>
            </div>
            ${preview ? `<div class="text-xs" style="color:var(--text-secondary);">${escapeHtml(preview + extra)}</div>` : ''}
          </button>
        `;
      }).join('')
    : `
      <div class="empty-state">
        Aún no tienes entrenamientos guardados en este dispositivo.<br />
        <button type="button" class="btn-primary btn-sm mt-12" data-history-go-workout="1">Iniciar primero</button>
      </div>
    `;

  container.innerHTML = `
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-value">${history.length}</div>
        <div class="stat-label">Sesiones</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${formatCompactKg(totalVolumen)}</div>
        <div class="stat-label">Vol. total</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${promMin}m</div>
        <div class="stat-label">Prom. sesión</div>
      </div>
    </div>

    <div class="section-row mt-8">
      <span class="section-title">Tus sesiones</span>
      <span class="text-xs muted">Toca para ver detalle</span>
    </div>

    <div class="stack-sm">
      ${listHTML}
    </div>
  `;
}

function bindHistoryEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', (e) => {
    if (!latestCtx) return;

    if (e.target.closest('[data-history-go-workout]')) {
      latestCtx.actions.navigateTo('workout');
      return;
    }

    const card = e.target.closest('[data-open-session]');
    if (!card) return;

    const sessionId = card.dataset.openSession;
    const ses = (latestCtx.state.myHistory || []).find((h) => h.session_id === sessionId);
    if (ses) openSessionDetailModal(ses, latestCtx);
  });
}

function openSessionDetailModal(ses, ctx) {
  const series = Array.isArray(ses.series) ? ses.series : [];

  const blocksHTML = series.length
    ? series.map((b) => {
        const ej = getEjercicio(b.ejercicio_id);
        const setsHTML = (b.sets || []).map((s, idx) => `
          <div class="section-row text-sm" style="padding:4px 0;">
            <span class="muted">Serie ${idx + 1}</span>
            <strong>${s.peso} kg × ${s.reps} reps</strong>
          </div>
        `).join('');

        return `
          <div class="card" style="padding:11px 13px;">
            <div class="font-bold text-sm" style="color:var(--accent);margin-bottom:6px;">
              ${escapeHtml(ej ? ej.nombre : b.ejercicio_id)}
            </div>
            ${setsHTML}
          </div>
        `;
      }).join('')
    : `<div class="empty-state">Esta sesión solo contiene resumen general.</div>`;

  ctx.actions.openGenericModal({
    title: ses.rutina || 'Detalle de sesión',
    bodyHTML: `
      <div class="text-xs muted" style="margin-bottom:12px;">
        ${formatFullDate(ses.fecha)} · ${Number(ses.duracion_min) || 0} min · ${Number(ses.total_series) || 0} series · ${Number(ses.volumen_total || 0).toLocaleString('es-MX')} kg
      </div>
      <div class="stack-sm">${blocksHTML}</div>
    `,
    footerHTML: `
      <button type="button" id="btn-modal-delete-session" class="btn-danger-ghost flex-1">
        Eliminar sesión
      </button>
    `,
    onBind: ({ footerEl, close }) => {
      footerEl.querySelector('#btn-modal-delete-session')?.addEventListener('click', async () => {
        const ok = window.confirm('¿Eliminar esta sesión de tu historial y de Google Sheets?');
        if (!ok) return;
        close();
        await ctx.actions.deleteSession(ses.session_id);
      });
    }
  });
}

/* ==========================================================================
   4. VISTA PERFIL (#view-profile)
   ========================================================================== */

export function renderProfileView(ctx) {
  latestCtx = ctx;
  const container = document.getElementById('view-profile');
  if (!container) return;

  bindProfileEventsOnce(container);

  const { state, currentUser, myPRs, mySummary } = ctx;
  const bw = Number(currentUser?.peso_kg) || 75;
  const sexo = String(currentUser?.sexo || 'M').toUpperCase();
  const avatarActual = currentUser?.avatar || '🏋️';

  const avatarChips = AVATAR_PRESETS.map((em) => `
    <button
      type="button"
      class="filter-chip ${avatarActual === em ? 'active' : ''}"
      style="font-size:18px;padding:6px 11px;"
      data-profile-avatar="${em}"
    >${em}</button>
  `).join('');

  const topPRsHTML = myPRs
    .map((pr) => ({ pr, ev: evaluarPRGuardado(pr, bw, sexo) }))
    .sort((a, b) => b.ev.puntaje - a.ev.puntaje)
    .map(({ pr, ev }) => {
      const ej = getEjercicio(pr.ejercicio_id);
      return `
        <div class="card" style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div class="font-bold text-sm">${escapeHtml(ej ? ej.nombre : pr.ejercicio_id)}</div>
            <div class="text-xs muted">${pr.mejor_peso} kg × ${pr.reps} · 1RM ${ev['1rm_est']} kg (${ev.ratio_bw}× BW)</div>
          </div>
          <span class="rank-pill" style="color:${ev.tier.color};">${escapeHtml(ev.rango_ej)}</span>
        </div>
      `;
    }).join('');

  const lastSyncText = state.cache.lastSync
    ? formatFullDate(state.cache.lastSync)
    : 'Sin sincronizar aún';

  container.innerHTML = `
    <!-- Formulario de perfil -->
    <form id="profile-form" class="card stack-md">
      <div class="section-row">
        <span class="section-title">Datos personales</span>
        <span class="rank-pill" style="color:${mySummary.tier.color};">${escapeHtml(mySummary.rango)}</span>
      </div>

      <div>
        <span class="field-label">Avatar</span>
        <div class="chip-scroll">${avatarChips}</div>
        <input type="hidden" id="prof-avatar" value="${escapeAttr(avatarActual)}" />
      </div>

      <div>
        <label class="field-label" for="prof-nombre">Nombre visible</label>
        <input type="text" id="prof-nombre" class="input-field" value="${escapeAttr(currentUser?.nombre || '')}" maxlength="30" required />
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <label class="field-label" for="prof-peso">Peso corporal (kg)</label>
          <input type="number" id="prof-peso" class="input-field" step="0.5" min="35" max="250" value="${bw}" required />
        </div>
        <div>
          <label class="field-label" for="prof-sexo">Categoría de tabla</label>
          <select id="prof-sexo" class="input-field">
            <option value="M" ${sexo === 'M' ? 'selected' : ''}>Masculino</option>
            <option value="F" ${sexo === 'F' ? 'selected' : ''}>Femenino</option>
          </select>
        </div>
      </div>

      <button type="submit" class="btn-primary btn-block">Guardar cambios</button>
    </form>

    <!-- Sincronización y respaldos -->
    <div class="card stack-sm">
      <span class="section-title">Sincronización y respaldos</span>
      <div class="text-xs muted">
        Última sync: <strong>${escapeHtml(lastSyncText)}</strong> · Cola pendiente: <strong>${state.pendingCount}</strong>
      </div>

      <button type="button" class="btn-secondary btn-block mt-8" data-prof-action="sync">
        ↻ Sincronizar con Google Sheets ahora
      </button>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
        <button type="button" class="btn-ghost btn-sm" data-prof-action="export">⬇ Exportar JSON</button>
        <button type="button" class="btn-ghost btn-sm" data-prof-action="import">⬆ Importar JSON</button>
      </div>
      <input type="file" id="prof-import-file" accept=".json,application/json" class="hidden" />
    </div>

    <!-- Todos mis PRs -->
    <div class="section-row mt-8">
      <span class="section-title">Mis marcas registradas (${myPRs.length})</span>
    </div>
    <div class="stack-sm">
      ${topPRsHTML || '<div class="empty-state">Completa tu primer entrenamiento para calcular tus PRs y rangos.</div>'}
    </div>

    <!-- Sesión y caché -->
    <div class="stack-sm mt-12">
      <button type="button" class="btn-secondary btn-block" data-prof-action="logout">
        Cambiar de usuario / Cerrar sesión
      </button>
      <button type="button" class="btn-danger-ghost btn-block" data-prof-action="reset">
        Borrar caché local y reiniciar app
      </button>
    </div>
  `;
}

function bindProfileEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', async (e) => {
    if (!latestCtx) return;

    const avBtn = e.target.closest('[data-profile-avatar]');
    if (avBtn) {
      const emoji = avBtn.dataset.profileAvatar;
      const hidden = container.querySelector('#prof-avatar');
      if (hidden) hidden.value = emoji;
      container.querySelectorAll('[data-profile-avatar]').forEach((b) => {
        b.classList.toggle('active', b === avBtn);
      });
      return;
    }

    const actBtn = e.target.closest('[data-prof-action]');
    if (!actBtn) return;

    const action = actBtn.dataset.profAction;
    if (action === 'sync') {
      await latestCtx.actions.syncNow({ silent: false, incluirHistorial: true });
    } else if (action === 'export') {
      await latestCtx.actions.exportBackup();
    } else if (action === 'import') {
      container.querySelector('#prof-import-file')?.click();
    } else if (action === 'logout') {
      latestCtx.actions.logout();
    } else if (action === 'reset') {
      const ok = window.confirm('¿Borrar la caché local de este teléfono? Tus datos en Google Sheets no se borrarán.');
      if (ok) await latestCtx.actions.resetLocalData();
    }
  });

  container.addEventListener('submit', async (e) => {
    if (e.target.id !== 'profile-form' || !latestCtx) return;
    e.preventDefault();

    const nombre = container.querySelector('#prof-nombre')?.value.trim();
    const avatar = container.querySelector('#prof-avatar')?.value.trim() || '🏋️';
    const peso_kg = Number(container.querySelector('#prof-peso')?.value);
    const sexo = container.querySelector('#prof-sexo')?.value || 'M';

    if (!nombre || !peso_kg || peso_kg < 35) {
      latestCtx.actions.showToast('Revisa tu nombre y peso corporal.', 'warning');
      return;
    }

    await latestCtx.actions.updateProfile({ nombre, avatar, peso_kg, sexo });
  });

  container.addEventListener('change', async (e) => {
    if (e.target.id !== 'prof-import-file' || !latestCtx) return;
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await latestCtx.actions.importBackup(file);
    } catch (err) {
      latestCtx.actions.showToast(`Error al importar: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });
}

/* ==========================================================================
   5. FORMATEADORES Y UTILIDADES
   ========================================================================== */

function medalFor(index) {
  if (index === 0) return '🥇';
  if (index === 1) return '🥈';
  if (index === 2) return '🥉';
  return String(index + 1);
}

function formatCompactKg(kg) {
  if (kg >= 1000000) return `${(kg / 1000000).toFixed(1)}M`;
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${Math.round(kg)}kg`;
}

function formatFullDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatRelativeDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Ahora';
  if (diffMin < 60) return `Hace ${diffMin}m`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `Hace ${diffHrs}h`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays}d`;
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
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

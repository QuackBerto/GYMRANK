/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND DE COMPETICIÓN (ETAPA 7)
 * ============================================================================
 */

import { getRankMeta } from './config.js';
import { renderRankEmblemSVG } from './art.js';
import { api } from './api.js';
import { openPublicProfileModal } from './social.js';

const RANKING_CATEGORIES = [
  { id: 'xp_global',      label: '⚡ XP Global' },
  { id: 'rank',           label: '🏅 Rango' },
  { id: 'xp_weekly',      label: '📅 Semanal (7d)' },
  { id: 'xp_monthly',     label: '🗓️ Mensual (30d)' },
  { id: 'streak',         label: '🔥 Constancia' },
  { id: 'sport_sessions', label: '🏋️ Sesiones (30d)' },
  { id: 'sport_sets',     label: '📊 Series (30d)' }
];

const CHALLENGE_TYPES = [
  { id: 'workouts_count', label: 'Completar sesiones',        unit: 'sesiones', defaultTarget: 3,  min: 1,  max: 35 },
  { id: 'sets_count',     label: 'Acumular series efectivas', unit: 'series',   defaultTarget: 45, min: 10, max: 600 },
  { id: 'prs_count',      label: 'Mejorar marcas (PRs)',      unit: 'PRs',      defaultTarget: 2,  min: 1,  max: 15 },
  { id: 'streak_weeks',   label: 'Semanas de constancia',     unit: 'semanas',  defaultTarget: 4,  min: 1,  max: 12 }
];

let cbs = {};

const ui = {
  subtab: 'rankings',
  scope: 'friends',
  category: 'xp_global',

  rankingsData: null,
  rankingsLoaded: false,

  challenges: [],
  challengesLoaded: false,
  friendsCache: [],

  seasonsData: null,
  seasonsLoaded: false
};

export function initCompetitionModule(callbacks) {
  cbs = callbacks || {};
  bindRankingsEvents();
  bindChallengeModalEvents();
}

export function resetCompetitionState() {
  ui.rankingsData = null;
  ui.rankingsLoaded = false;
  ui.challenges = [];
  ui.challengesLoaded = false;
  ui.friendsCache = [];
  ui.seasonsData = null;
  ui.seasonsLoaded = false;
}

export async function syncRankings({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getRankings(ui.category, ui.scope);
  if (res.ok) {
    ui.rankingsData = res;
    ui.rankingsLoaded = true;
    if (cbs.getState().activeView === 'rankings') renderCompetitionView();
    if (!silent) cbs.showToast('Ranking actualizado.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }
}

export async function syncChallenges({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getChallenges();
  if (res.ok) {
    ui.challenges = res.challenges || [];
    ui.challengesLoaded = true;
    if (cbs.getState().activeView === 'rankings') renderCompetitionView();
    if (!silent) cbs.showToast('Desafíos actualizados.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }
}

export async function syncSeasons({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getSeasonsBundle(ui.scope);
  if (res.ok) {
    ui.seasonsData = res;
    ui.seasonsLoaded = true;
    if (cbs.getState().activeView === 'rankings') renderCompetitionView();
    if (!silent) cbs.showToast('Temporada actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }
}

export function renderCompetitionView() {
  const container = document.getElementById('view-rankings');
  if (!container) return;

  if (ui.subtab === 'rankings' && !ui.rankingsLoaded) syncRankings({ silent: true });
  if (ui.subtab === 'challenges' && !ui.challengesLoaded) syncChallenges({ silent: true });
  if (ui.subtab === 'seasons' && !ui.seasonsLoaded) syncSeasons({ silent: true });

  const pendingInvites = ui.challenges.filter((c) => c.my_status === 'invited').length;

  const headerTabs = `
    <div class="row-between" style="flex-wrap:wrap;gap:10px;">
      <div class="subtabs">
        <button type="button" class="subtab-btn ${ui.subtab === 'rankings' ? 'active' : ''}" data-comp-tab="rankings">
          🏆 Rankings
        </button>
        <button type="button" class="subtab-btn ${ui.subtab === 'challenges' ? 'active' : ''}" data-comp-tab="challenges">
          ⚔️ Desafíos${pendingInvites > 0 ? ` <span style="color:#facc15;">(+${pendingInvites})</span>` : ''}
        </button>
        <button type="button" class="subtab-btn ${ui.subtab === 'seasons' ? 'active' : ''}" data-comp-tab="seasons">
          👑 Temporadas
        </button>
      </div>
      <button type="button" class="btn-ghost btn-sm" data-comp-act="refresh">↻ Actualizar</button>
    </div>
  `;

  let bodyHTML = '';
  if (ui.subtab === 'rankings') {
    bodyHTML = buildRankingsTabHTML();
  } else if (ui.subtab === 'challenges') {
    bodyHTML = buildChallengesTabHTML();
  } else {
    bodyHTML = buildSeasonsTabHTML();
  }

  container.innerHTML = headerTabs + bodyHTML;
}

function buildRankingsTabHTML() {
  const scopeRow = `
    <div class="row-between" style="flex-wrap:wrap;gap:8px;">
      <div class="segmented" style="max-width:260px;grid-template-columns:1fr 1fr;">
        <button type="button" class="seg-btn ${ui.scope === 'friends' ? 'active' : ''}" data-comp-scope="friends">👥 Amigos</button>
        <button type="button" class="seg-btn ${ui.scope === 'global' ? 'active' : ''}" data-comp-scope="global">🌐 Global</button>
      </div>
      ${ui.rankingsData?.my_position
        ? `<span class="tag-pill tag-pill-success">Tu posición: #${ui.rankingsData.my_position} de ${ui.rankingsData.total_participants}</span>`
        : ''}
    </div>
  `;

  const catChips = `
    <div class="subtabs">
      ${RANKING_CATEGORIES.map((c) => `
        <button type="button" class="subtab-btn ${ui.category === c.id ? 'active' : ''}" data-rank-cat="${c.id}">
          ${c.label}
        </button>
      `).join('')}
    </div>
  `;

  if (!ui.rankingsLoaded) {
    return `${scopeRow}${catChips}<div class="card" style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-sm muted" style="margin-top:10px;">Calculando clasificación verificada...</p></div>`;
  }

  const list = ui.rankingsData?.leaderboard || [];
  if (!list.length) {
    return `${scopeRow}${catChips}<div class="stage-notice"><p class="text-sm muted">No hay participantes visibles en esta clasificación todavía.</p></div>`;
  }

  const podiumHTML = list.length >= 2 ? buildPodiumHTML(list.slice(0, 3)) : '';

  const rowsHTML = list.map((item) => {
    const rank = getRankMeta(item.rank_id);
    const medal = item.position === 1 ? '🥇' : (item.position === 2 ? '🥈' : (item.position === 3 ? '🥉' : `#${item.position}`));
    const diffText = item.position === 1
      ? 'Líder'
      : (item.diff_from_above > 0 ? `-${item.diff_from_above.toLocaleString('es-MX')} del #${item.position - 1}` : 'Empate');

    return `
      <button type="button" class="card lb-row ${item.is_me ? 'is-me' : ''}" data-comp-profile="${escapeAttr(item.user_id)}" style="text-align:left;">
        <div class="row-center" style="min-width:0;flex:1;">
          <span class="lb-pos">${medal}</span>
          <div class="avatar-chip">${escapeHtml(item.avatar || '⚔️')}</div>
          <div style="min-width:0;">
            <div class="row-center" style="gap:6px;flex-wrap:wrap;">
              <strong class="text-sm">${escapeHtml(item.display_name)}</strong>
              ${item.is_me ? '<span class="text-xs" style="color:var(--accent);font-weight:700;">(Tú)</span>' : ''}
            </div>
            <div class="text-xs muted">
              <span class="rank-inline" style="color:${rank.color};font-weight:700;">${renderRankEmblemSVG(rank.id, 16)} ${escapeHtml(rank.name)}</span> · Nv.${item.level} · @${escapeHtml(item.username)}
            </div>
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div class="font-bold text-sm">${item.score.toLocaleString('es-MX')} <span class="text-xs muted">${escapeHtml(item.unit)}</span></div>
          <div class="text-xs muted">${diffText}</div>
        </div>
      </button>
    `;
  }).join('');

  return `
    ${scopeRow}
    ${catChips}
    ${podiumHTML}
    <div class="stack-sm">${rowsHTML}</div>
  `;
}

function buildPodiumHTML(top3) {
  const ordered = [top3[1], top3[0], top3[2]].filter(Boolean);
  return `
    <div class="podium-grid">
      ${ordered.map((u) => {
        const rank = getRankMeta(u.rank_id);
        const cls = u.position === 1 ? 'podium-1' : (u.position === 2 ? 'podium-2' : 'podium-3');
        const medal = u.position === 1 ? '🥇' : (u.position === 2 ? '🥈' : '🥉');
        return `
          <button type="button" class="card podium-card ${cls}" data-comp-profile="${escapeAttr(u.user_id)}">
            <div style="font-size:20px;">${medal}</div>
            <div class="avatar-chip" style="margin:6px auto;">${escapeHtml(u.avatar || '⚔️')}</div>
            <div class="font-bold text-xs" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${escapeHtml(u.display_name)}</div>
            <div class="text-xs rank-inline" style="color:${rank.color};font-weight:700;margin-top:3px;justify-content:center;">${renderRankEmblemSVG(rank.id, 18)} ${escapeHtml(rank.name)}</div>
            <div class="font-bold text-sm" style="margin-top:4px;">${u.score.toLocaleString('es-MX')}</div>
            <div class="text-xs muted" style="font-size:10.5px;">${escapeHtml(u.unit)}</div>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function buildChallengesTabHTML() {
  const topBar = `
    <div class="row-between" style="flex-wrap:wrap;gap:8px;">
      <div>
        <span class="section-heading">Desafíos activos e invitaciones</span>
        <div class="text-xs muted">Compite en constancia, sesiones, series o mejoras personales (sin cargas peligrosas).</div>
      </div>
      <button type="button" class="btn-primary btn-sm" data-comp-act="open-new-challenge">+ Crear desafío</button>
    </div>
  `;

  if (!ui.challengesLoaded) {
    return `${topBar}<div class="card" style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div></div>`;
  }

  if (!ui.challenges.length) {
    return `
      ${topBar}
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">⚔️</div>
        <h3 style="font-size:17px;font-weight:800;">Sin desafíos activos</h3>
        <p class="text-sm muted" style="max-width:440px;">
          Crea un desafío personal o reta a tus amigos a cumplir sesiones, series o semanas de constancia y gana XP extra al lograrlo.
        </p>
        <button type="button" class="btn-primary btn-sm" data-comp-act="open-new-challenge">Crear primer desafío</button>
      </div>
    `;
  }

  const invites = ui.challenges.filter((c) => c.my_status === 'invited');
  const active = ui.challenges.filter((c) => c.my_status === 'accepted' && c.status === 'active');
  const ended = ui.challenges.filter((c) => c.my_status === 'accepted' && c.status === 'ended');

  return `
    ${topBar}
    ${invites.length ? `
      <div class="stack-sm">
        <span class="section-heading" style="color:#fde047;">Invitaciones pendientes (${invites.length})</span>
        ${invites.map(buildChallengeCardHTML).join('')}
      </div>
    ` : ''}

    ${active.length ? `
      <div class="stack-sm">
        <span class="section-heading">En curso (${active.length})</span>
        <div class="grid-2">${active.map(buildChallengeCardHTML).join('')}</div>
      </div>
    ` : ''}

    ${ended.length ? `
      <div class="stack-sm">
        <span class="section-heading">Finalizados (${ended.length})</span>
        <div class="grid-2">${ended.map(buildChallengeCardHTML).join('')}</div>
      </div>
    ` : ''}
  `;
}

function buildChallengeCardHTML(c) {
  const isInvite = c.my_status === 'invited';

  const participantsHTML = (c.participants || []).map((p) => `
    <div class="stack-sm" style="gap:3px;">
      <div class="row-between text-xs">
        <span>${escapeHtml(p.avatar)} <strong>${escapeHtml(p.display_name)}</strong> ${p.status === 'invited' ? '<span class="muted">(invitado)</span>' : ''}</span>
        <span>${p.completed ? '✅ ' : ''}${p.progress}/${c.target_value} ${escapeHtml(c.unit)}</span>
      </div>
      <div class="progress-track" style="height:5px;">
        <div class="progress-fill" style="width:${p.progress_pct}%;background:${p.completed ? 'var(--success)' : 'var(--accent)'};"></div>
      </div>
    </div>
  `).join('');

  let footerHTML = '';
  if (isInvite) {
    footerHTML = `
      <div class="row-center" style="gap:8px;margin-top:6px;">
        <button type="button" class="btn-primary btn-sm flex-1" data-chl-resp="accept" data-id="${escapeAttr(c.challenge_id)}">Aceptar desafío</button>
        <button type="button" class="btn-ghost btn-sm" data-chl-resp="decline" data-id="${escapeAttr(c.challenge_id)}">Rechazar</button>
      </div>
    `;
  } else if (c.can_claim) {
    footerHTML = `
      <button type="button" class="btn-primary btn-sm btn-block" data-chl-claim="${escapeAttr(c.challenge_id)}" style="margin-top:6px;">
        🎁 Reclamar recompensa (+${c.xp_reward} XP)
      </button>
    `;
  } else if (c.reward_claimed) {
    footerHTML = `<div class="tag-pill tag-pill-success" style="margin-top:6px;justify-content:center;">✓ Recompensa reclamada (+${c.xp_reward} XP)</div>`;
  } else if (c.status === 'active') {
    footerHTML = `
      <div class="row-between text-xs muted" style="margin-top:6px;">
        <span>Recompensa: <strong>+${c.xp_reward} XP</strong></span>
        <button type="button" class="btn-ghost btn-sm" style="padding:4px 8px;" data-chl-resp="leave" data-id="${escapeAttr(c.challenge_id)}">Salir</button>
      </div>
    `;
  }

  return `
    <div class="card stack-sm" style="${isInvite ? 'border-color:rgba(250,204,21,0.4);' : ''}">
      <div class="row-between" style="align-items:flex-start;">
        <div>
          <strong class="text-sm">${escapeHtml(c.title)}</strong>
          <div class="text-xs muted">${escapeHtml(c.type_label)} · Meta: ${c.target_value} ${escapeHtml(c.unit)}</div>
        </div>
        <span class="tag-pill">${c.status === 'ended' ? 'Finalizado' : `${c.days_left}d restantes`}</span>
      </div>

      <div class="stack-sm" style="margin-top:4px;">
        ${participantsHTML}
      </div>

      ${footerHTML}
    </div>
  `;
}

function buildSeasonsTabHTML() {
  if (!ui.seasonsLoaded) {
    return `<div class="card" style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-sm muted" style="margin-top:10px;">Cargando temporada activa...</p></div>`;
  }

  const active = ui.seasonsData?.active_season;
  const past = ui.seasonsData?.past_seasons || [];
  if (!active) {
    return `<div class="stage-notice"><p class="text-sm muted">No hay temporada activa disponible.</p></div>`;
  }

  const scopeToggle = `
    <div class="segmented" style="max-width:240px;grid-template-columns:1fr 1fr;">
      <button type="button" class="seg-btn ${ui.scope === 'friends' ? 'active' : ''}" data-comp-scope="friends">👥 Amigos</button>
      <button type="button" class="seg-btn ${ui.scope === 'global' ? 'active' : ''}" data-comp-scope="global">🌐 Global</button>
    </div>
  `;

  const milestonesHTML = (active.milestones || []).map((m) => {
    let actionEl = `<span class="text-xs muted font-bold">${m.current.toLocaleString('es-MX')}/${m.target.toLocaleString('es-MX')}</span>`;
    if (m.claimed) {
      actionEl = `<span class="tag-pill tag-pill-success">✓ Reclamado</span>`;
    } else if (m.completed) {
      actionEl = `<button type="button" class="btn-primary btn-sm" data-season-claim="${escapeAttr(m.id)}">Reclamar +${m.xp} XP</button>`;
    }

    return `
      <div class="mission-row ${m.claimed ? 'claimed' : (m.completed ? 'ready' : '')}">
        <div class="row-between" style="gap:10px;">
          <div class="row-center">
            <span style="font-size:18px;">${m.icon}</span>
            <div>
              <div class="text-sm font-bold">${escapeHtml(m.title)}</div>
              <div class="text-xs muted">
                +${m.xp} XP${m.title_reward ? ` · 🏷️ Título exclusivo: ${escapeHtml(m.title_reward)}` : ''}
              </div>
            </div>
          </div>
          <div style="flex-shrink:0;">${actionEl}</div>
        </div>
        <div class="progress-track" style="margin-top:8px;height:6px;">
          <div class="progress-fill" style="width:${m.progress_pct}%;background:${m.completed ? 'var(--success)' : '#f59e0b'};"></div>
        </div>
      </div>
    `;
  }).join('');

  const standingsHTML = (active.standings || []).map((item) => {
    const rank = getRankMeta(item.rank_id);
    const medal = item.position === 1 ? '🥇' : (item.position === 2 ? '🥈' : (item.position === 3 ? '🥉' : `#${item.position}`));
    return `
      <button type="button" class="card lb-row ${item.is_me ? 'is-me' : ''}" data-comp-profile="${escapeAttr(item.user_id)}" style="text-align:left;">
        <div class="row-center" style="min-width:0;flex:1;">
          <span class="lb-pos">${medal}</span>
          <div class="avatar-chip">${escapeHtml(item.avatar || '⚔️')}</div>
          <div style="min-width:0;">
            <div class="font-bold text-sm">${escapeHtml(item.display_name)} ${item.is_me ? '<span class="text-xs" style="color:var(--accent);">(Tú)</span>' : ''}</div>
            <div class="text-xs muted rank-inline">${renderRankEmblemSVG(rank.id, 15)} ${escapeHtml(rank.name)} · Nv.${item.level}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="font-bold text-sm">${item.season_xp.toLocaleString('es-MX')} <span class="text-xs muted">XP</span></div>
          <div class="text-xs muted">${item.position === 1 ? 'Líder' : `-${item.diff_from_leader.toLocaleString('es-MX')} del #1`}</div>
        </div>
      </button>
    `;
  }).join('');

  const pastHTML = past.length
    ? `
      <div class="card stack-sm">
        <span class="section-heading">Historial de temporadas pasadas</span>
        ${past.map((s) => `
          <div class="session-item" style="flex-direction:column;align-items:stretch;gap:6px;">
            <div class="row-between">
              <strong class="text-sm">${escapeHtml(s.name)}</strong>
              <span class="text-xs muted">${formatShortDate(s.start_date)} – ${formatShortDate(s.end_date)}</span>
            </div>
            <div class="text-xs muted">
              ${(s.top_standings || []).slice(0, 3).map((u, i) => `${i === 0 ? '🥇' : (i === 1 ? '🥈' : '🥉')} ${escapeHtml(u.display_name)} (${u.season_xp} XP)`).join(' · ') || 'Sin clasificación pública registrada'}
            </div>
          </div>
        `).join('')}
      </div>
    `
    : '';

  return `
    <div class="card-hero stack-md">
      <div class="row-between" style="flex-wrap:wrap;gap:10px;">
        <div>
          <span class="eyebrow">TEMPORADA ACTIVA (${active.duration_weeks} SEMANAS)</span>
          <h2 style="font-size:21px;font-weight:900;margin-top:3px;">👑 ${escapeHtml(active.name)}</h2>
          <p class="text-xs muted" style="margin-top:4px;">
            ${formatShortDate(active.start_date)} – ${formatShortDate(active.end_date)} · Al finalizar conservas tu nivel, rango y logros históricos.
          </p>
        </div>
        <div style="text-align:right;">
          <span class="tag-pill">⏳ ${active.days_left} día(s) restantes</span>
          <div class="text-xs muted" style="margin-top:6px;">Tu XP de temporada: <strong>${active.my_season_xp.toLocaleString('es-MX')} XP</strong></div>
        </div>
      </div>
      ${scopeToggle}
    </div>

    <div class="card stack-sm">
      <span class="section-heading">Objetivos y recompensas de temporada</span>
      <div class="stack-sm">${milestonesHTML}</div>
    </div>

    <div class="stack-sm">
      <span class="section-heading">Clasificación de temporada</span>
      ${standingsHTML || '<div class="stage-notice"><p class="text-sm muted">Aún no hay actividad en esta temporada.</p></div>'}
    </div>

    ${pastHTML}
  `;
}

async function openCreateChallengeModal() {
  const modal = document.getElementById('modal-create-challenge');
  const friendsWrap = document.getElementById('chl-friends-list');
  if (!modal || !friendsWrap) return;

  document.getElementById('form-create-challenge')?.reset();
  const typeSel = document.getElementById('chl-type');
  const targetInput = document.getElementById('chl-target');
  if (typeSel && targetInput) {
    typeSel.value = 'workouts_count';
    targetInput.value = '3';
  }

  friendsWrap.innerHTML = `<p class="text-xs muted">Cargando amigos...</p>`;
  modal.classList.remove('hidden');

  const res = await api.getFriendsBundle();
  ui.friendsCache = res.ok ? (res.friends || []) : [];

  if (!ui.friendsCache.length) {
    friendsWrap.innerHTML = `<p class="text-xs muted">Aún no tienes amigos agregados. Puedes crear este desafío como reto personal.</p>`;
    return;
  }

  friendsWrap.innerHTML = ui.friendsCache.map((f) => `
    <label class="check-row" style="padding:6px 8px;border-radius:8px;background:rgba(9,13,22,0.5);">
      <input type="checkbox" value="${escapeAttr(f.user_id)}" class="chl-friend-chk" />
      <span>${escapeHtml(f.avatar || '⚔️')} <strong>${escapeHtml(f.display_name)}</strong> <span class="muted">@${escapeHtml(f.username)}</span></span>
    </label>
  `).join('');
}

function bindChallengeModalEvents() {
  const modal = document.getElementById('modal-create-challenge');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close-chl-modal]')) {
      modal.classList.add('hidden');
    }
  });

  document.getElementById('chl-type')?.addEventListener('change', (e) => {
    const def = CHALLENGE_TYPES.find((t) => t.id === e.target.value);
    const targetEl = document.getElementById('chl-target');
    const unitEl = document.getElementById('chl-unit-label');
    if (def && targetEl) {
      targetEl.min = def.min;
      targetEl.max = def.max;
      targetEl.value = def.defaultTarget;
    }
    if (def && unitEl) unitEl.textContent = `Objetivo (${def.unit})`;
  });

  document.getElementById('form-create-challenge')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('chl-title')?.value.trim() || '';
    const type = document.getElementById('chl-type')?.value || 'workouts_count';
    const target_value = Number(document.getElementById('chl-target')?.value);
    const duration_days = Number(document.getElementById('chl-days')?.value) || 7;
    const invited_user_ids = Array.from(modal.querySelectorAll('.chl-friend-chk:checked')).map((el) => el.value);

    const btn = document.getElementById('btn-submit-challenge');
    if (btn) { btn.disabled = true; btn.textContent = 'Creando...'; }

    const res = await api.createChallenge({ title, type, target_value, duration_days, invited_user_ids });
    if (btn) { btn.disabled = false; btn.textContent = 'Crear desafío'; }

    if (!res.ok) {
      cbs.showToast(res.error || 'No se pudo crear el desafío.', 'error');
      return;
    }

    modal.classList.add('hidden');
    cbs.showToast(res.message || 'Desafío creado.', 'success');
    ui.subtab = 'challenges';
    await syncChallenges({ silent: true });
  });
}

function bindRankingsEvents() {
  const container = document.getElementById('view-rankings');
  if (!container) return;

  container.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-comp-tab]');
    if (tabBtn) {
      ui.subtab = tabBtn.dataset.compTab;
      renderCompetitionView();
      return;
    }

    const scopeBtn = e.target.closest('[data-comp-scope]');
    if (scopeBtn) {
      ui.scope = scopeBtn.dataset.compScope;
      ui.rankingsLoaded = false;
      ui.seasonsLoaded = false;
      renderCompetitionView();
      return;
    }

    const catBtn = e.target.closest('[data-rank-cat]');
    if (catBtn) {
      ui.category = catBtn.dataset.rankCat;
      ui.rankingsLoaded = false;
      renderCompetitionView();
      return;
    }

    const profBtn = e.target.closest('[data-comp-profile]');
    if (profBtn) {
      openPublicProfileModal(profBtn.dataset.compProfile);
      return;
    }

    const actBtn = e.target.closest('[data-comp-act]');
    if (actBtn) {
      const act = actBtn.dataset.compAct;
      if (act === 'open-new-challenge') {
        openCreateChallengeModal();
      } else if (act === 'refresh') {
        if (ui.subtab === 'rankings') await syncRankings({ silent: false });
        else if (ui.subtab === 'challenges') await syncChallenges({ silent: false });
        else await syncSeasons({ silent: false });
      }
      return;
    }

    const respBtn = e.target.closest('[data-chl-resp]');
    if (respBtn) {
      const decision = respBtn.dataset.chlResp;
      if (decision === 'leave' && !window.confirm('¿Salir de este desafío?')) return;
      respBtn.disabled = true;
      const res = await api.respondChallenge(respBtn.dataset.id, decision);
      if (res.ok) {
        cbs.showToast(decision === 'accept' ? '¡Desafío aceptado! A darle.' : 'Desafío actualizado.', 'success');
        await syncChallenges({ silent: true });
      } else {
        respBtn.disabled = false;
        cbs.showToast(res.error || 'Error al responder.', 'error');
      }
      return;
    }

    const claimChl = e.target.closest('[data-chl-claim]');
    if (claimChl) {
      claimChl.disabled = true;
      claimChl.textContent = 'Reclamando...';
      const res = await api.claimChallengeReward(claimChl.dataset.chlClaim);
      if (res.ok) {
        cbs.onCompetitionReward({ user: res.user, rpg: res.rpg });
        cbs.showToast(`¡Desafío completado! +${res.xp_awarded} XP`, 'success');
        await syncChallenges({ silent: true });
      } else {
        claimChl.disabled = false;
        claimChl.textContent = 'Reclamar recompensa';
        cbs.showToast(res.error || 'No se pudo reclamar.', 'error');
      }
      return;
    }

    const claimSeason = e.target.closest('[data-season-claim]');
    if (claimSeason) {
      claimSeason.disabled = true;
      claimSeason.textContent = 'Reclamando...';
      const res = await api.claimSeasonMilestone(claimSeason.dataset.seasonClaim);
      if (res.ok) {
        cbs.onCompetitionReward({ user: res.user, rpg: res.rpg });
        cbs.showToast(`¡Objetivo de temporada reclamado! +${res.xp_awarded} XP`, 'success');
        await syncSeasons({ silent: true });
      } else {
        claimSeason.disabled = false;
        claimSeason.textContent = 'Reclamar';
        cbs.showToast(res.error || 'No se pudo reclamar.', 'error');
      }
    }
  });
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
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

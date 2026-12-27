/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND SOCIAL Y NOTIFICACIONES (ETAPA 6)
 * ============================================================================
 * - Actividad: Feed estilo Duolingo (reacciones, felicitaciones rápidas y comentarios)
 * - Amigos: Búsqueda segura, solicitudes, lista de amigos y bloqueos
 * - Perfil público: Respeta privacidad granular + comparativa amistosa
 * - Centro de Notificaciones: Independiente con badge en vivo sin recargar la app
 */

import { getRankMeta } from './config.js';
import { renderRankEmblemSVG, renderRankBadgeHTML } from './art.js';
import { getExerciseById, getMuscleGroupMeta } from './exercises.js';
import { ACHIEVEMENT_MAP } from './rpg.js';
import { api } from './api.js';

const REACTIONS_META = [
  { key: 'fire',   emoji: '🔥', label: 'Fuego' },
  { key: 'muscle', emoji: '💪', label: 'Fuerza' },
  { key: 'clap',   emoji: '👏', label: 'Bravo' },
  { key: 'trophy', emoji: '🏆', label: 'Crack' }
];

const QUICK_CHEERS = ['¡Brutal! 🔥', '¡A seguir así! 💪', '¡Felicidades! 🏆'];

const NOTIF_ICONS = {
  friend_requests: '👥',
  reactions: '🔥',
  comments: '💬',
  friend_prs: '🏆',
  rank_ups: '🏅',
  achievements: '🎖️',
  streaks: '🔥',
  challenges: '⚔️',
  seasons: '👑',
  weekly_summary: '📊'
};

let cbs = {};
let pollInterval = null;

const ui = {
  activitySubtab: 'feed',
  feedScope: 'friends',
  feedEvents: [],
  feedLoaded: false,
  openComments: new Set(),

  friendsBundle: { friends: [], incoming_requests: [], outgoing_requests: [], blocked_users: [] },
  friendsLoaded: false,
  searchQuery: '',
  searchResults: null,
  searching: false,

  notifications: [],
  unreadCount: 0,
  notifsLoaded: false,
  notifFilter: 'all'
};

export function initSocialModule(callbacks) {
  cbs = callbacks || {};
  bindActivityEvents();
  bindNotificationEvents();
  bindPublicProfileModalEvents();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && cbs.getState?.().user) {
      syncNotifications({ silent: true });
    }
  });
}

export function resetSocialState() {
  stopNotificationPolling();
  ui.feedEvents = [];
  ui.feedLoaded = false;
  ui.openComments.clear();
  ui.friendsBundle = { friends: [], incoming_requests: [], outgoing_requests: [], blocked_users: [] };
  ui.friendsLoaded = false;
  ui.searchQuery = '';
  ui.searchResults = null;
  ui.notifications = [];
  ui.unreadCount = 0;
  ui.notifsLoaded = false;
  updateNotificationBadges(0);
}

export function startNotificationPolling() {
  stopNotificationPolling();
  syncNotifications({ silent: true });
  pollInterval = setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine && cbs.getState?.().user) {
      syncNotifications({ silent: true });
    }
  }, 45000);
}

export function stopNotificationPolling() {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
}

export async function syncActivityFeed({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getActivityFeed(ui.feedScope, 40);
  if (res.ok) {
    ui.feedEvents = res.events || [];
    ui.feedLoaded = true;
    if (cbs.getState().activeView === 'activity') renderActivityView();
    if (!silent) cbs.showToast('Actividad actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }
}

export async function syncFriendsBundle({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getFriendsBundle();
  if (res.ok) {
    ui.friendsBundle = {
      friends: res.friends || [],
      incoming_requests: res.incoming_requests || [],
      outgoing_requests: res.outgoing_requests || [],
      blocked_users: res.blocked_users || []
    };
    ui.friendsLoaded = true;
    if (cbs.getState().activeView === 'activity') renderActivityView();
    if (!silent) cbs.showToast('Lista de amigos actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'warning');
  }
}

export async function syncNotifications({ silent = true } = {}) {
  if (!cbs.getState?.().user) return;
  const res = await api.getNotifications(60);
  if (res.ok) {
    ui.notifications = res.notifications || [];
    ui.unreadCount = Number(res.unread_count) || 0;
    ui.notifsLoaded = true;
    updateNotificationBadges(ui.unreadCount);
    if (cbs.getState().activeView === 'notifications') renderNotificationsView();
    if (!silent) cbs.showToast('Notificaciones actualizadas.', 'success');
  }
}

function updateNotificationBadges(count) {
  const sideBadge = document.getElementById('sidebar-notif-badge');
  const headDot = document.getElementById('header-notif-dot');

  if (sideBadge) {
    sideBadge.textContent = count > 99 ? '99+' : String(count);
    sideBadge.classList.toggle('hidden', count <= 0);
  }
  if (headDot) {
    headDot.classList.toggle('hidden', count <= 0);
  }
}

export function renderActivityView() {
  const container = document.getElementById('view-activity');
  if (!container) return;

  if (ui.activitySubtab === 'feed' && !ui.feedLoaded) {
    syncActivityFeed({ silent: true });
  }
  if (!ui.friendsLoaded) {
    syncFriendsBundle({ silent: true });
  }

  const incomingCount = ui.friendsBundle.incoming_requests.length;

  const subtabsHTML = `
    <div class="row-between" style="flex-wrap:wrap;gap:10px;">
      <div class="subtabs">
        <button type="button" class="subtab-btn ${ui.activitySubtab === 'feed' ? 'active' : ''}" data-soc-subtab="feed">
          🔥 Feed de Actividad
        </button>
        <button type="button" class="subtab-btn ${ui.activitySubtab === 'friends' ? 'active' : ''}" data-soc-subtab="friends">
          👥 Amigos (${ui.friendsBundle.friends.length})${incomingCount > 0 ? ` · <span style="color:#facc15;">+${incomingCount}</span>` : ''}
        </button>
      </div>
      <button type="button" class="btn-ghost btn-sm" data-soc-act="refresh-activity">↻ Actualizar</button>
    </div>
  `;

  const bodyHTML = ui.activitySubtab === 'feed'
    ? buildFeedTabHTML()
    : buildFriendsTabHTML();

  container.innerHTML = subtabsHTML + bodyHTML;
}

function buildFeedTabHTML() {
  const { user } = cbs.getState();
  const priv = user?.privacy || {};
  const sharingAny = priv.share_workouts_feed || priv.share_prs_feed || priv.share_ranks_feed || priv.share_streaks_feed || priv.share_achievements_feed;

  const privacyBanner = !sharingAny
    ? `
      <div class="card row-between" style="padding:12px 14px;border-color:rgba(56,189,248,0.3);flex-wrap:wrap;">
        <div class="text-xs muted">
          🔒 Tus publicaciones automáticas están desactivadas por privacidad. Puedes elegir qué logros compartir cuando quieras.
        </div>
        <button type="button" class="btn-secondary btn-sm" data-soc-act="go-privacy">Configurar</button>
      </div>
    `
    : '';

  const scopesHTML = `
    <div class="subtabs">
      <button type="button" class="subtab-btn ${ui.feedScope === 'friends' ? 'active' : ''}" data-feed-scope="friends">👥 Amigos y yo</button>
      <button type="button" class="subtab-btn ${ui.feedScope === 'community' ? 'active' : ''}" data-feed-scope="community">🌐 Comunidad pública</button>
      <button type="button" class="subtab-btn ${ui.feedScope === 'mine' ? 'active' : ''}" data-feed-scope="mine">🛡️ Solo mi actividad</button>
    </div>
  `;

  if (!ui.feedLoaded) {
    return `${scopesHTML}<div class="card" style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-sm muted" style="margin-top:10px;">Cargando eventos reales...</p></div>`;
  }

  if (!ui.feedEvents.length) {
    return `
      ${privacyBanner}
      ${scopesHTML}
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">🔥</div>
        <h3 style="font-size:17px;font-weight:800;">Aún no hay publicaciones aquí</h3>
        <p class="text-sm muted" style="max-width:440px;">
          El feed se genera únicamente con logros reales (entrenamientos, PRs, subidas de rango y rachas). Agrega amigos o activa qué eventos deseas compartir en Privacidad.
        </p>
        <div class="row-center" style="flex-wrap:wrap;justify-content:center;">
          <button type="button" class="btn-primary btn-sm" data-soc-subtab="friends">Buscar amigos</button>
          <button type="button" class="btn-secondary btn-sm" data-soc-act="go-privacy">Ajustar privacidad</button>
        </div>
      </div>
    `;
  }

  return `
    ${privacyBanner}
    ${scopesHTML}
    <div class="stack-md">
      ${ui.feedEvents.map(buildFeedCardHTML).join('')}
    </div>
  `;
}

function buildFeedCardHTML(ev) {
  const author = ev.author || {};
  const rank = getRankMeta(author.rank_id);
  const copy = describeFeedEvent(ev);
  const commentsOpen = ui.openComments.has(ev.event_id);
  const commentsCount = (ev.comments || []).length;

  const reactionsHTML = REACTIONS_META.map((rm) => {
    const data = ev.reactions?.[rm.key] || { count: 0, reacted: false };
    return `
      <button type="button" class="react-btn ${data.reacted ? 'active' : ''}"
        data-soc-react="${rm.key}" data-event-id="${escapeAttr(ev.event_id)}" title="${rm.label}">
        <span>${rm.emoji}</span>
        ${data.count > 0 ? `<span class="react-count">${data.count}</span>` : ''}
      </button>
    `;
  }).join('');

  const commentsBlockHTML = commentsOpen
    ? `
      <div class="comments-box stack-sm">
        ${commentsCount
          ? ev.comments.map((c) => `
              <div class="comment-item">
                <button type="button" class="avatar-chip" style="width:28px;height:28px;font-size:14px;" data-open-profile="${escapeAttr(c.user_id)}">${escapeHtml(c.avatar || '⚔️')}</button>
                <div class="flex-1" style="min-width:0;">
                  <div class="row-between text-xs">
                    <strong>${escapeHtml(c.display_name)} <span class="muted">@${escapeHtml(c.username)}</span></strong>
                    <span class="muted">${formatRelativeTime(c.created_at)}</span>
                  </div>
                  <p class="text-sm" style="margin-top:2px;word-break:break-word;">${escapeHtml(c.text)}</p>
                </div>
                ${c.can_delete
                  ? `<button type="button" class="icon-btn" style="width:26px;height:26px;font-size:12px;" data-del-comment="${escapeAttr(c.comment_id)}" data-event-id="${escapeAttr(ev.event_id)}" title="Eliminar">✕</button>`
                  : ''}
              </div>
            `).join('')
          : `<p class="text-xs muted">Sé el primero en felicitar a ${escapeHtml(author.display_name)}.</p>`}

        <div class="row-center" style="flex-wrap:wrap;gap:6px;">
          ${QUICK_CHEERS.map((txt) => `
            <button type="button" class="tag-pill" style="cursor:pointer;" data-quick-cheer="${escapeAttr(txt)}" data-event-id="${escapeAttr(ev.event_id)}">${txt}</button>
          `).join('')}
        </div>

        <form class="comment-form row-center" data-comment-form="${escapeAttr(ev.event_id)}">
          <input type="text" class="input-field flex-1" style="padding:8px 10px;" maxlength="240" placeholder="Escribe un comentario o felicitación..." required />
          <button type="submit" class="btn-primary btn-sm">Enviar</button>
        </form>
      </div>
    `
    : '';

  return `
    <article class="card feed-card stack-sm" data-event-card="${escapeAttr(ev.event_id)}">
      <div class="row-between" style="align-items:flex-start;">
        <button type="button" class="row-center" style="text-align:left;min-width:0;" data-open-profile="${escapeAttr(author.user_id)}">
          <div class="avatar-chip">${escapeHtml(author.avatar || '⚔️')}</div>
          <div style="min-width:0;">
            <div class="row-center" style="gap:6px;flex-wrap:wrap;">
              <strong class="text-sm">${escapeHtml(author.display_name)}</strong>
              ${renderRankBadgeHTML(rank, { size: 16 })}
            </div>
            <div class="text-xs muted">@${escapeHtml(author.username)} · ${formatRelativeTime(ev.created_at)}</div>
          </div>
        </button>
        <span class="tag-pill" style="flex-shrink:0;">${copy.badge}</span>
      </div>

      <div class="feed-highlight" style="border-left-color:${copy.accent};">
        <div class="font-bold text-sm">${copy.headline}</div>
        ${copy.detail ? `<div class="text-xs muted" style="margin-top:4px;">${copy.detail}</div>` : ''}
      </div>

      <div class="row-between" style="flex-wrap:wrap;gap:8px;padding-top:4px;">
        <div class="row-center" style="gap:6px;flex-wrap:wrap;">
          ${reactionsHTML}
        </div>
        <button type="button" class="btn-ghost btn-sm" data-toggle-comments="${escapeAttr(ev.event_id)}">
          💬 ${commentsCount > 0 ? `${commentsCount} comentario(s)` : 'Comentar'}
        </button>
      </div>

      ${commentsBlockHTML}
    </article>
  `;
}

function describeFeedEvent(ev) {
  const p = ev.payload || {};
  const name = escapeHtml(ev.author?.display_name || 'Usuario');

  switch (ev.event_type) {
    case 'workout_completed': {
      const groups = (p.muscle_groups || []).map((g) => getMuscleGroupMeta(g).name).join(', ');
      return {
        badge: '🏋️ Entrenamiento',
        accent: '#38bdf8',
        headline: `${name} completó "${escapeHtml(p.name || 'Entrenamiento')}"`,
        detail: `${p.exercises_count || 0} ejercicios · ${p.total_sets || 0} series · ${p.duration_min || 0} min${groups ? ` · ${escapeHtml(groups)}` : ''}`
      };
    }
    case 'pr_achieved': {
      const metric = p.type === 'cardio'
        ? `${escapeHtml(p.exercise_name || 'Cardio')}`
        : `${p.max_weight} kg en ${escapeHtml(p.exercise_name || 'ejercicio')} (1RM est. ${p.best_1rm} kg)`;
      const extra = p.extra_prs_count > 0 ? ` · +${p.extra_prs_count} récord(s) más en la sesión` : '';
      return {
        badge: '🏆 Nuevo PR',
        accent: '#facc15',
        headline: `${name} consiguió un nuevo récord personal: ${metric}`,
        detail: extra ? extra.slice(3) : 'Verificado automáticamente por el servidor.'
      };
    }
    case 'rank_up': {
      const r = getRankMeta(p.rank_id);
      return {
        badge: `${r.icon} Rango`,
        accent: r.color,
        headline: `${name} subió al rango ${escapeHtml(p.rank_name || r.name)} ${r.icon}`,
        detail: 'Nueva etapa desbloqueada de forma permanente.'
      };
    }
    case 'streak_milestone':
      return {
        badge: '🔥 Constancia',
        accent: '#f97316',
        headline: `${name} alcanzó ${p.streak_weeks || 1} semana(s) consecutivas de constancia`,
        detail: `Objetivo semanal cumplido (${p.weekly_goal || 3} entrenamientos/semana).`
      };
    case 'achievement_unlocked': {
      const extra = p.extra_count > 0 ? ` y ${p.extra_count} logro(s) más` : '';
      return {
        badge: '🎖️ Logro',
        accent: '#c084fc',
        headline: `${name} desbloqueó el logro "${escapeHtml(p.name || 'Logro')}" ${p.icon || '🎖️'}${extra}`,
        detail: p.rarity ? `Rareza: ${escapeHtml(p.rarity)}` : ''
      };
    }
    case 'challenge_completed':
      return {
        badge: '⚔️ Desafío',
        accent: '#22c55e',
        headline: `${name} completó el desafío "${escapeHtml(p.title || 'Desafío')}"`,
        detail: p.detail ? escapeHtml(p.detail) : ''
      };
    default:
      return {
        badge: '⚡ Actividad',
        accent: '#38bdf8',
        headline: `${name} registró un nuevo hito en Gym RPG`,
        detail: ''
      };
  }
}

function buildFriendsTabHTML() {
  const { friends, incoming_requests, outgoing_requests, blocked_users } = ui.friendsBundle;

  let searchResultsHTML = '';
  if (ui.searching) {
    searchResultsHTML = `<p class="text-xs muted">Buscando usuarios...</p>`;
  } else if (Array.isArray(ui.searchResults)) {
    if (!ui.searchResults.length) {
      searchResultsHTML = `<p class="text-xs muted">No se encontraron usuarios con "${escapeHtml(ui.searchQuery)}".</p>`;
    } else {
      searchResultsHTML = `
        <div class="stack-sm">
          ${ui.searchResults.map((u) => {
            const rank = getRankMeta(u.rank_id);
            let actionBtn = '';
            if (u.relationship === 'accepted') {
              actionBtn = `<span class="tag-pill tag-pill-success">✓ Amigos</span>`;
            } else if (u.relationship === 'pending_outgoing') {
              actionBtn = `<span class="tag-pill">Pendiente</span>`;
            } else if (u.relationship === 'pending_incoming') {
              actionBtn = `<button type="button" class="btn-primary btn-sm" data-req-resp="accept" data-uid="${escapeAttr(u.user_id)}">Aceptar</button>`;
            } else if (u.allow_friend_requests) {
              actionBtn = `<button type="button" class="btn-primary btn-sm" data-send-req="${escapeAttr(u.user_id)}">+ Agregar</button>`;
            } else {
              actionBtn = `<span class="text-xs muted">No acepta solicitudes</span>`;
            }

            return `
              <div class="session-item">
                <button type="button" class="row-center" style="text-align:left;min-width:0;" data-open-profile="${escapeAttr(u.user_id)}">
                  <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
                  <div style="min-width:0;">
                    <div class="font-bold text-sm">${escapeHtml(u.display_name)}</div>
                    <div class="text-xs muted">@${escapeHtml(u.username)} · <span class="rank-inline">${renderRankEmblemSVG(rank.id, 15)} ${escapeHtml(rank.name)}</span> Nv.${u.level}</div>
                  </div>
                </button>
                <div style="flex-shrink:0;">${actionBtn}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  }

  const incomingHTML = incoming_requests.length
    ? `
      <div class="card stack-sm" style="border-color:rgba(250,204,21,0.35);">
        <span class="section-heading" style="color:#fde047;">Solicitudes recibidas (${incoming_requests.length})</span>
        ${incoming_requests.map((u) => `
          <div class="session-item">
            <button type="button" class="row-center" style="text-align:left;min-width:0;" data-open-profile="${escapeAttr(u.user_id)}">
              <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
              <div>
                <div class="font-bold text-sm">${escapeHtml(u.display_name)}</div>
                <div class="text-xs muted">@${escapeHtml(u.username)} · ${formatRelativeTime(u.requested_at)}</div>
              </div>
            </button>
            <div class="row-center" style="gap:6px;">
              <button type="button" class="btn-primary btn-sm" data-req-resp="accept" data-uid="${escapeAttr(u.user_id)}">Aceptar</button>
              <button type="button" class="btn-ghost btn-sm" data-req-resp="reject" data-uid="${escapeAttr(u.user_id)}">Rechazar</button>
            </div>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const friendsHTML = friends.length
    ? friends.map((u) => {
        const rank = getRankMeta(u.rank_id);
        return `
          <div class="card row-between" style="padding:12px 14px;">
            <button type="button" class="row-center" style="text-align:left;min-width:0;" data-open-profile="${escapeAttr(u.user_id)}">
              <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
              <div style="min-width:0;">
                <div class="font-bold text-sm">${escapeHtml(u.display_name)}</div>
                <div class="text-xs muted">@${escapeHtml(u.username)} · <span class="rank-inline">${renderRankEmblemSVG(rank.id, 15)} ${escapeHtml(rank.name)}</span> Nv.${u.level}</div>
              </div>
            </button>
            <div class="row-center" style="gap:6px;flex-shrink:0;">
              <button type="button" class="btn-secondary btn-sm" data-open-profile="${escapeAttr(u.user_id)}">Ver perfil</button>
              <button type="button" class="icon-btn" data-remove-friend="${escapeAttr(u.user_id)}" title="Eliminar amigo">✕</button>
            </div>
          </div>
        `;
      }).join('')
    : `<div class="stage-notice"><p class="text-sm muted">Aún no tienes amigos agregados. Busca a tus compañeros por su nombre de usuario arriba.</p></div>`;

  const outgoingHTML = outgoing_requests.length
    ? `
      <div class="card stack-sm">
        <span class="section-heading">Solicitudes enviadas (${outgoing_requests.length})</span>
        ${outgoing_requests.map((u) => `
          <div class="session-item">
            <div class="row-center">
              <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
              <div>
                <div class="font-bold text-sm">${escapeHtml(u.display_name)}</div>
                <div class="text-xs muted">@${escapeHtml(u.username)} · Enviada ${formatRelativeTime(u.requested_at)}</div>
              </div>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-remove-friend="${escapeAttr(u.user_id)}">Cancelar</button>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const blockedHTML = blocked_users.length
    ? `
      <div class="card stack-sm">
        <span class="section-heading">Usuarios bloqueados (${blocked_users.length})</span>
        ${blocked_users.map((u) => `
          <div class="session-item">
            <div class="text-sm"><strong>${escapeHtml(u.display_name)}</strong> <span class="muted">@${escapeHtml(u.username)}</span></div>
            <button type="button" class="btn-ghost btn-sm" data-unblock-user="${escapeAttr(u.user_id)}">Desbloquear</button>
          </div>
        `).join('')}
      </div>
    `
    : '';

  return `
    <form id="form-search-users" class="card stack-sm">
      <span class="section-heading">Buscar usuarios por nombre</span>
      <div class="row-center">
        <input type="search" id="input-search-users" class="input-field flex-1"
          placeholder="Escribe al menos 2 letras (ej. ShadowLift)..."
          value="${escapeAttr(ui.searchQuery)}" minlength="2" maxlength="32" required />
        <button type="submit" class="btn-primary btn-sm">Buscar</button>
      </div>
      ${searchResultsHTML}
    </form>

    ${incomingHTML}

    <div class="stack-sm">
      <span class="section-heading">Mis amigos (${friends.length})</span>
      <div class="grid-2">${friendsHTML}</div>
    </div>

    ${outgoingHTML}
    ${blockedHTML}
  `;
}

export function renderNotificationsView() {
  const container = document.getElementById('view-notifications');
  if (!container) return;

  if (!ui.notifsLoaded) {
    syncNotifications({ silent: true });
  }

  const socialTypes = ['friend_requests', 'reactions', 'comments'];
  const filtered = ui.notifications.filter((n) => {
    if (ui.notifFilter === 'unread') return !n.is_read;
    if (ui.notifFilter === 'social') return socialTypes.includes(n.type);
    if (ui.notifFilter === 'progress') return !socialTypes.includes(n.type);
    return true;
  });

  const listHTML = !ui.notifsLoaded
    ? `<div class="card" style="text-align:center;padding:24px;"><div class="spinner" style="margin:0 auto;"></div></div>`
    : (filtered.length
        ? filtered.map((n) => `
            <button type="button" class="card notif-card ${n.is_read ? 'read' : 'unread'}"
              data-notif-open="${escapeAttr(n.notif_id)}" data-notif-type="${escapeAttr(n.type)}" style="text-align:left;">
              <div class="row-center" style="align-items:flex-start;gap:12px;">
                <div class="avatar-chip">${n.actor ? escapeHtml(n.actor.avatar) : (NOTIF_ICONS[n.type] || '🔔')}</div>
                <div class="flex-1" style="min-width:0;">
                  <div class="text-sm ${n.is_read ? '' : 'font-bold'}">${escapeHtml(n.text)}</div>
                  <div class="text-xs muted" style="margin-top:4px;">${formatRelativeTime(n.created_at)}</div>
                </div>
                ${n.is_read ? '' : `<span class="unread-indicator" title="Sin leer"></span>`}
              </div>
            </button>
          `).join('')
        : `<div class="stage-notice"><p class="text-sm muted">No tienes notificaciones en esta categoría.</p></div>`);

  container.innerHTML = `
    <div class="row-between" style="flex-wrap:wrap;gap:8px;">
      <div>
        <span class="section-heading">Centro de notificaciones</span>
        <div class="text-xs muted">${ui.unreadCount > 0 ? `${ui.unreadCount} pendiente(s) por leer` : 'Todo al día'}</div>
      </div>
      <div class="row-center" style="gap:6px;flex-wrap:wrap;">
        ${ui.unreadCount > 0 ? `<button type="button" class="btn-secondary btn-sm" data-notif-act="mark-all">✓ Marcar todas</button>` : ''}
        <button type="button" class="btn-ghost btn-sm" data-notif-act="refresh">↻</button>
        <button type="button" class="btn-ghost btn-sm" data-notif-act="prefs">⚙️</button>
      </div>
    </div>

    <div class="subtabs">
      <button type="button" class="subtab-btn ${ui.notifFilter === 'all' ? 'active' : ''}" data-notif-filter="all">Todas (${ui.notifications.length})</button>
      <button type="button" class="subtab-btn ${ui.notifFilter === 'unread' ? 'active' : ''}" data-notif-filter="unread">Sin leer (${ui.unreadCount})</button>
      <button type="button" class="subtab-btn ${ui.notifFilter === 'social' ? 'active' : ''}" data-notif-filter="social">👥 Social</button>
      <button type="button" class="subtab-btn ${ui.notifFilter === 'progress' ? 'active' : ''}" data-notif-filter="progress">🏆 Progreso</button>
    </div>

    <div class="stack-sm">
      ${listHTML}
    </div>
  `;
}

export async function openPublicProfileModal(targetUserId) {
  const modal = document.getElementById('modal-public-profile');
  const titleEl = document.getElementById('pub-prof-title');
  const bodyEl = document.getElementById('pub-prof-body');
  if (!modal || !bodyEl) return;

  titleEl.textContent = 'Perfil de jugador';
  bodyEl.innerHTML = `<div style="text-align:center;padding:30px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-xs muted" style="margin-top:10px;">Consultando perfil autorizado...</p></div>`;
  modal.classList.remove('hidden');

  const res = await api.getPublicProfile(targetUserId);
  if (!res.ok || !res.profile) {
    bodyEl.innerHTML = `<div class="stage-notice"><p class="text-sm muted">${escapeHtml(res.error || 'Este perfil no está disponible.')}</p></div>`;
    return;
  }

  const p = res.profile;
  const rank = getRankMeta(p.rank_id);
  titleEl.textContent = `@${p.username}`;

  let relButtonsHTML = '';
  if (p.relationship === 'self') {
    relButtonsHTML = `<span class="tag-pill tag-pill-success">Tu perfil</span>`;
  } else if (p.relationship === 'accepted') {
    relButtonsHTML = `
      <span class="tag-pill tag-pill-success">✓ Amigos</span>
      <button type="button" class="btn-ghost btn-sm" data-pub-act="remove" data-uid="${escapeAttr(p.user_id)}">Eliminar</button>
      <button type="button" class="btn-danger btn-sm" data-pub-act="block" data-uid="${escapeAttr(p.user_id)}">Bloquear</button>
    `;
  } else if (p.relationship === 'pending_outgoing') {
    relButtonsHTML = `
      <span class="tag-pill">Solicitud enviada</span>
      <button type="button" class="btn-danger btn-sm" data-pub-act="block" data-uid="${escapeAttr(p.user_id)}">Bloquear</button>
    `;
  } else if (p.relationship === 'pending_incoming') {
    relButtonsHTML = `
      <button type="button" class="btn-primary btn-sm" data-pub-act="accept" data-uid="${escapeAttr(p.user_id)}">Aceptar solicitud</button>
      <button type="button" class="btn-danger btn-sm" data-pub-act="block" data-uid="${escapeAttr(p.user_id)}">Bloquear</button>
    `;
  } else {
    relButtonsHTML = `
      ${p.allow_friend_requests ? `<button type="button" class="btn-primary btn-sm" data-pub-act="add" data-uid="${escapeAttr(p.user_id)}">+ Enviar solicitud</button>` : `<span class="text-xs muted">No acepta solicitudes</span>`}
      <button type="button" class="btn-danger btn-sm" data-pub-act="block" data-uid="${escapeAttr(p.user_id)}">Bloquear</button>
    `;
  }

  let sharedBodyHTML = '';
  if (p.is_locked) {
    sharedBodyHTML = `
      <div class="stage-notice">
        <div style="font-size:28px;">🔒</div>
        <strong>Perfil privado</strong>
        <p class="text-xs muted">Este usuario mantiene su perfil privado. Envía una solicitud de amistad para ver la información que decida compartir.</p>
      </div>
    `;
  } else {
    const sh = p.shared || {};

    const badgesHTML = (sh.favorite_badges || [])
      .map((id) => ACHIEVEMENT_MAP[id])
      .filter(Boolean)
      .map((b) => `<span class="tag-pill">${b.icon} ${escapeHtml(b.name)}</span>`)
      .join('');

    const comparisonHTML = sh.comparison
      ? `
        <div class="card stack-sm" style="padding:12px;">
          <span class="section-heading">Comparativa compartida (Tú vs ${escapeHtml(p.display_name)})</span>
          <div class="grid-4" style="grid-template-columns:repeat(3,1fr);">
            <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Nivel</span><strong class="text-sm">${sh.comparison.my_level} vs ${sh.comparison.their_level}</strong></div>
            ${sh.comparison.their_workouts !== null
              ? `<div class="attr-box" style="padding:8px;"><span class="text-xs muted">Entrenos</span><strong class="text-sm">${sh.comparison.my_workouts} vs ${sh.comparison.their_workouts}</strong></div>`
              : ''}
            ${sh.comparison.their_streak !== null
              ? `<div class="attr-box" style="padding:8px;"><span class="text-xs muted">Racha</span><strong class="text-sm">🔥 ${sh.comparison.my_streak} vs ${sh.comparison.their_streak}</strong></div>`
              : ''}
          </div>
        </div>
      `
      : '';

    const statsHTML = sh.stats
      ? `
        <div class="card stack-sm" style="padding:12px;">
          <span class="section-heading">Estadísticas compartidas</span>
          <div class="grid-4" style="grid-template-columns:repeat(3,1fr);">
            <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Sesiones</span><strong>${sh.stats.total_workouts}</strong></div>
            <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Series</span><strong>${sh.stats.total_sets}</strong></div>
            <div class="attr-box" style="padding:8px;"><span class="text-xs muted">Volumen</span><strong>${Math.round(sh.stats.total_volume / 1000)}t</strong></div>
          </div>
        </div>
      `
      : '';

    const prsHTML = Array.isArray(sh.prs) && sh.prs.length
      ? `
        <div class="card stack-sm" style="padding:12px;">
          <span class="section-heading">Récords compartidos (${sh.prs.length})</span>
          ${sh.prs.slice(0, 6).map((pr) => {
            const meta = getExerciseById(pr.exercise_id);
            return `
              <div class="row-between text-xs" style="padding:4px 0;border-bottom:1px solid var(--border);">
                <strong>${escapeHtml(meta ? meta.name : pr.exercise_id)}</strong>
                <span class="muted">${pr.max_weight} kg · 1RM ${pr.best_1rm} kg</span>
              </div>
            `;
          }).join('')}
        </div>
      `
      : '';

    const nothingShared = !sh.stats && !sh.streak && !sh.prs && !sh.achievements;
    sharedBodyHTML = `
      ${p.bio ? `<p class="text-sm muted">"${escapeHtml(p.bio)}"</p>` : ''}
      ${badgesHTML ? `<div class="row-center" style="flex-wrap:wrap;gap:6px;">${badgesHTML}</div>` : ''}
      ${sh.streak ? `<div class="tag-pill">🔥 Racha actual: ${sh.streak.current} sem. (récord: ${sh.streak.best} sem.)</div>` : ''}
      ${comparisonHTML}
      ${statsHTML}
      ${prsHTML}
      ${sh.achievements ? `<div class="text-xs muted">🎖️ ${sh.achievements.count} logro(s) desbloqueados</div>` : ''}
      ${nothingShared ? `<p class="text-xs muted">Este usuario comparte solo su tarjeta básica de personaje.</p>` : ''}
    `;
  }

  bodyEl.innerHTML = `
    <div class="stack-md">
      <div class="card-hero stack-sm" style="padding:16px;">
        <div class="row-center">
          <div class="brand-emblem brand-emblem-sm">${escapeHtml(p.avatar || '⚔️')}</div>
          <div>
            <span class="eyebrow">${escapeHtml(p.title_active || 'Principiante')}</span>
            <h3 style="font-size:19px;font-weight:900;">${escapeHtml(p.display_name)}</h3>
            <div style="margin-top:5px;">${renderRankBadgeHTML(rank, { size: 22, extraText: `Nv. ${p.level}` })}</div>
          </div>
        </div>
        <div class="row-center" style="flex-wrap:wrap;gap:8px;margin-top:8px;">
          ${relButtonsHTML}
        </div>
      </div>

      ${sharedBodyHTML}
    </div>
  `;
}

function bindActivityEvents() {
  const container = document.getElementById('view-activity');
  if (!container) return;

  container.addEventListener('click', async (e) => {
    const subBtn = e.target.closest('[data-soc-subtab]');
    if (subBtn) {
      ui.activitySubtab = subBtn.dataset.socSubtab;
      renderActivityView();
      return;
    }

    const scopeBtn = e.target.closest('[data-feed-scope]');
    if (scopeBtn) {
      ui.feedScope = scopeBtn.dataset.feedScope;
      ui.feedLoaded = false;
      renderActivityView();
      return;
    }

    const openProf = e.target.closest('[data-open-profile]');
    if (openProf) {
      openPublicProfileModal(openProf.dataset.openProfile);
      return;
    }

    const actBtn = e.target.closest('[data-soc-act]');
    if (actBtn) {
      const act = actBtn.dataset.socAct;
      if (act === 'refresh-activity') {
        if (ui.activitySubtab === 'feed') await syncActivityFeed({ silent: false });
        else await syncFriendsBundle({ silent: false });
      } else if (act === 'go-privacy') {
        cbs.openPrivacyTab();
      }
      return;
    }

    const reactBtn = e.target.closest('[data-soc-react]');
    if (reactBtn) {
      const eventId = reactBtn.dataset.eventId;
      const reaction = reactBtn.dataset.socReact;
      reactBtn.disabled = true;
      const res = await api.toggleReaction(eventId, reaction);
      if (res.ok && res.event) {
        replaceFeedEvent(res.event);
        renderActivityView();
      } else {
        reactBtn.disabled = false;
        if (res.error) cbs.showToast(res.error, 'error');
      }
      return;
    }

    const toggleCmt = e.target.closest('[data-toggle-comments]');
    if (toggleCmt) {
      const id = toggleCmt.dataset.toggleComments;
      if (ui.openComments.has(id)) ui.openComments.delete(id);
      else ui.openComments.add(id);
      renderActivityView();
      return;
    }

    const cheerBtn = e.target.closest('[data-quick-cheer]');
    if (cheerBtn) {
      const eventId = cheerBtn.dataset.eventId;
      const text = cheerBtn.dataset.quickCheer;
      cheerBtn.disabled = true;
      const res = await api.addComment(eventId, text);
      if (res.ok && res.event) {
        replaceFeedEvent(res.event);
        renderActivityView();
      } else {
        cheerBtn.disabled = false;
        if (res.error) cbs.showToast(res.error, 'error');
      }
      return;
    }

    const delCmt = e.target.closest('[data-del-comment]');
    if (delCmt) {
      delCmt.disabled = true;
      const res = await api.deleteComment(delCmt.dataset.eventId, delCmt.dataset.delComment);
      if (res.ok && res.event) {
        replaceFeedEvent(res.event);
        renderActivityView();
      } else {
        delCmt.disabled = false;
      }
      return;
    }

    const sendReq = e.target.closest('[data-send-req]');
    if (sendReq) {
      sendReq.disabled = true;
      const res = await api.sendFriendRequest(sendReq.dataset.sendReq);
      if (res.ok) {
        cbs.showToast(res.message || 'Solicitud enviada.', 'success');
        await syncFriendsBundle({ silent: true });
        if (ui.searchQuery.length >= 2) await runUserSearch(ui.searchQuery);
      } else {
        sendReq.disabled = false;
        cbs.showToast(res.error || 'No se pudo enviar la solicitud.', 'error');
      }
      return;
    }

    const respBtn = e.target.closest('[data-req-resp]');
    if (respBtn) {
      respBtn.disabled = true;
      const decision = respBtn.dataset.reqResp;
      const res = await api.respondFriendRequest(respBtn.dataset.uid, decision);
      if (res.ok) {
        cbs.showToast(decision === 'accept' ? '¡Ahora son amigos!' : 'Solicitud rechazada.', 'success');
        await syncFriendsBundle({ silent: true });
        syncActivityFeed({ silent: true });
      } else {
        respBtn.disabled = false;
        cbs.showToast(res.error || 'Error al responder solicitud.', 'error');
      }
      return;
    }

    const rmBtn = e.target.closest('[data-remove-friend]');
    if (rmBtn) {
      if (!window.confirm('¿Quitar esta amistad o solicitud?')) return;
      rmBtn.disabled = true;
      const res = await api.removeFriend(rmBtn.dataset.removeFriend);
      if (res.ok) {
        cbs.showToast('Relación eliminada.', 'warning');
        await syncFriendsBundle({ silent: true });
      } else {
        rmBtn.disabled = false;
        cbs.showToast(res.error || 'No se pudo eliminar.', 'error');
      }
      return;
    }

    const unbBtn = e.target.closest('[data-unblock-user]');
    if (unbBtn) {
      unbBtn.disabled = true;
      const res = await api.unblockUser(unbBtn.dataset.unblockUser);
      if (res.ok) {
        cbs.showToast('Usuario desbloqueado.', 'success');
        await syncFriendsBundle({ silent: true });
      } else {
        unbBtn.disabled = false;
      }
    }
  });

  container.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (e.target.id === 'form-search-users') {
      const q = container.querySelector('#input-search-users')?.value.trim() || '';
      if (q.length < 2) {
        cbs.showToast('Escribe al menos 2 caracteres.', 'warning');
        return;
      }
      await runUserSearch(q);
      return;
    }

    const cmtForm = e.target.closest('[data-comment-form]');
    if (cmtForm) {
      const eventId = cmtForm.dataset.commentForm;
      const input = cmtForm.querySelector('input');
      const btn = cmtForm.querySelector('button[type="submit"]');
      const text = (input?.value || '').trim();
      if (!text) return;

      if (btn) btn.disabled = true;
      const res = await api.addComment(eventId, text);
      if (res.ok && res.event) {
        replaceFeedEvent(res.event);
        renderActivityView();
      } else {
        if (btn) btn.disabled = false;
        cbs.showToast(res.error || 'No se pudo publicar el comentario.', 'error');
      }
    }
  });
}

async function runUserSearch(query) {
  ui.searchQuery = query;
  ui.searching = true;
  renderActivityView();

  const res = await api.searchUsers(query);
  ui.searching = false;
  ui.searchResults = res.ok ? (res.users || []) : [];
  if (!res.ok && res.error) cbs.showToast(res.error, 'warning');
  renderActivityView();
}

function bindNotificationEvents() {
  const container = document.getElementById('view-notifications');
  if (!container) return;

  container.addEventListener('click', async (e) => {
    const filterBtn = e.target.closest('[data-notif-filter]');
    if (filterBtn) {
      ui.notifFilter = filterBtn.dataset.notifFilter;
      renderNotificationsView();
      return;
    }

    const actBtn = e.target.closest('[data-notif-act]');
    if (actBtn) {
      const act = actBtn.dataset.notifAct;
      if (act === 'refresh') {
        await syncNotifications({ silent: false });
      } else if (act === 'prefs') {
        cbs.openPrivacyTab();
      } else if (act === 'mark-all') {
        actBtn.disabled = true;
        const res = await api.markAllNotificationsRead();
        if (res.ok) {
          ui.notifications.forEach((n) => { n.is_read = true; });
          ui.unreadCount = 0;
          updateNotificationBadges(0);
          renderNotificationsView();
          cbs.showToast('Todas las notificaciones marcadas como leídas.', 'success');
        }
      }
      return;
    }

    const card = e.target.closest('[data-notif-open]');
    if (card) {
      const notifId = card.dataset.notifOpen;
      const type = card.dataset.notifType;
      const item = ui.notifications.find((n) => n.notif_id === notifId);

      if (item && !item.is_read) {
        item.is_read = true;
        ui.unreadCount = Math.max(0, ui.unreadCount - 1);
        updateNotificationBadges(ui.unreadCount);
        api.markNotificationRead(notifId);
      }

      if (type === 'friend_requests') {
        ui.activitySubtab = 'friends';
        cbs.navigateTo('activity');
      } else if (['reactions', 'comments', 'friend_prs'].includes(type)) {
        ui.activitySubtab = 'feed';
        cbs.navigateTo('activity');
      } else if (['rank_ups', 'achievements'].includes(type)) {
        cbs.openRPGTab();
      } else if (type === 'streaks') {
        cbs.navigateTo('home');
      } else if (['challenges', 'seasons'].includes(type)) {
        cbs.navigateTo('rankings');
      } else {
        renderNotificationsView();
      }
    }
  });
}

function bindPublicProfileModalEvents() {
  const modal = document.getElementById('modal-public-profile');
  if (!modal) return;

  modal.addEventListener('click', async (e) => {
    if (e.target === modal || e.target.closest('[data-close-pub-modal]')) {
      modal.classList.add('hidden');
      return;
    }

    const btn = e.target.closest('[data-pub-act]');
    if (!btn) return;
    const act = btn.dataset.pubAct;
    const uid = btn.dataset.uid;

    btn.disabled = true;
    let res;
    if (act === 'add') {
      res = await api.sendFriendRequest(uid);
    } else if (act === 'accept') {
      res = await api.respondFriendRequest(uid, 'accept');
    } else if (act === 'remove') {
      if (!window.confirm('¿Eliminar de tus amigos?')) { btn.disabled = false; return; }
      res = await api.removeFriend(uid);
    } else if (act === 'block') {
      if (!window.confirm('¿Bloquear a este usuario? Dejarán de ver su actividad y perfil.')) { btn.disabled = false; return; }
      res = await api.blockUser(uid);
      if (res.ok) modal.classList.add('hidden');
    }

    if (res && res.ok) {
      cbs.showToast(res.message || 'Acción realizada.', 'success');
      await syncFriendsBundle({ silent: true });
      syncActivityFeed({ silent: true });
      if (act !== 'block') openPublicProfileModal(uid);
    } else if (res) {
      btn.disabled = false;
      cbs.showToast(res.error || 'Error al realizar acción.', 'error');
    }
  });
}

function replaceFeedEvent(updated) {
  const idx = ui.feedEvents.findIndex((x) => x.event_id === updated.event_id);
  if (idx >= 0) ui.feedEvents[idx] = updated;
}

function formatRelativeTime(iso) {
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

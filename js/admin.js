/**
 * ============================================================================
 * GYM RPG — MÓDULO FRONTEND DE ADMINISTRACIÓN (ETAPA 9)
 * ============================================================================
 * Acceso restringido: todos los endpoints validan role === 'admin' en backend.
 */

import { RPG_RANKS, getRankMeta } from './config.js';
import { api } from './api.js';

let cbs = {};

const ui = {
  subtab: 'overview',
  dashboard: null,
  dashboardLoaded: false,

  users: [],
  usersLoaded: false,
  userQuery: '',
  userStatus: 'all',

  alerts: [],
  alertsLoaded: false,

  auditLogs: [],
  auditLoaded: false,

  editingTargetUser: null
};

export function initAdminModule(callbacks) {
  cbs = callbacks || {};
  bindAdminEvents();
  bindAdminModalEvents();
}

export function resetAdminState() {
  ui.dashboard = null;
  ui.dashboardLoaded = false;
  ui.users = [];
  ui.usersLoaded = false;
  ui.userQuery = '';
  ui.userStatus = 'all';
  ui.alerts = [];
  ui.alertsLoaded = false;
  ui.auditLogs = [];
  ui.auditLoaded = false;
  ui.editingTargetUser = null;
}

export async function syncAdminDashboard({ silent = true } = {}) {
  const res = await api.adminDashboard();
  if (res.ok) {
    ui.dashboard = res.stats;
    ui.dashboardLoaded = true;
    if (cbs.getState?.().activeView === 'admin') renderAdminView();
    if (!silent) cbs.showToast('Panel administrativo actualizado.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'error');
  }
}

export async function syncAdminUsers({ silent = true } = {}) {
  const res = await api.adminListUsers(ui.userQuery, ui.userStatus);
  if (res.ok) {
    ui.users = res.users || [];
    ui.usersLoaded = true;
    if (cbs.getState?.().activeView === 'admin') renderAdminView();
    if (!silent) cbs.showToast('Lista de usuarios actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'error');
  }
}

export async function syncAdminAlerts({ silent = true } = {}) {
  const res = await api.adminSuspiciousActivity();
  if (res.ok) {
    ui.alerts = res.alerts || [];
    ui.alertsLoaded = true;
    if (cbs.getState?.().activeView === 'admin') renderAdminView();
    if (!silent) cbs.showToast('Revisión antifraude actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'error');
  }
}

export async function syncAdminAudit({ silent = true } = {}) {
  const res = await api.adminAuditLogs();
  if (res.ok) {
    ui.auditLogs = res.logs || [];
    ui.auditLoaded = true;
    if (cbs.getState?.().activeView === 'admin') renderAdminView();
    if (!silent) cbs.showToast('Bitácora actualizada.', 'success');
  } else if (!silent && res.error) {
    cbs.showToast(res.error, 'error');
  }
}

export function renderAdminView() {
  const container = document.getElementById('view-admin');
  if (!container) return;

  const { user } = cbs.getState();
  if (!user || user.role !== 'admin') {
    container.innerHTML = `
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">🔒</div>
        <h3>Acceso restringido</h3>
        <p class="text-sm muted">Solo administradores autorizados en el servidor pueden abrir este panel.</p>
      </div>
    `;
    return;
  }

  if (ui.subtab === 'overview' && !ui.dashboardLoaded) syncAdminDashboard({ silent: true });
  if (ui.subtab === 'users' && !ui.usersLoaded) syncAdminUsers({ silent: true });
  if (ui.subtab === 'alerts' && !ui.alertsLoaded) syncAdminAlerts({ silent: true });
  if (ui.subtab === 'audit' && !ui.auditLoaded) syncAdminAudit({ silent: true });

  const headerTabs = `
    <div class="row-between" style="flex-wrap:wrap;gap:10px;">
      <div class="subtabs">
        <button type="button" class="subtab-btn ${ui.subtab === 'overview' ? 'active' : ''}" data-adm-tab="overview">📊 Resumen</button>
        <button type="button" class="subtab-btn ${ui.subtab === 'users' ? 'active' : ''}" data-adm-tab="users">👥 Usuarios</button>
        <button type="button" class="subtab-btn ${ui.subtab === 'alerts' ? 'active' : ''}" data-adm-tab="alerts">🚨 Antifraude${ui.alerts.length ? ` (${ui.alerts.length})` : ''}</button>
        <button type="button" class="subtab-btn ${ui.subtab === 'audit' ? 'active' : ''}" data-adm-tab="audit">📜 Auditoría</button>
      </div>
      <button type="button" class="btn-ghost btn-sm" data-adm-act="refresh">↻ Actualizar</button>
    </div>
  `;

  let bodyHTML = '';
  if (ui.subtab === 'overview') bodyHTML = buildOverviewTabHTML();
  else if (ui.subtab === 'users') bodyHTML = buildUsersTabHTML();
  else if (ui.subtab === 'alerts') bodyHTML = buildAlertsTabHTML();
  else bodyHTML = buildAuditTabHTML();

  container.innerHTML = headerTabs + bodyHTML;
}

function buildOverviewTabHTML() {
  if (!ui.dashboardLoaded) {
    return `<div class="card" style="text-align:center;padding:28px;"><div class="spinner" style="margin:0 auto;"></div><p class="text-xs muted" style="margin-top:8px;">Cargando métricas globales...</p></div>`;
  }

  const s = ui.dashboard || {};
  const season = s.active_season;

  return `
    <div class="grid-4">
      <div class="attr-box"><span class="text-xs muted">Usuarios totales</span><span class="attr-val">${s.total_users || 0}</span><span class="text-xs muted">${s.active_users || 0} activos · ${s.suspended_users || 0} susp.</span></div>
      <div class="attr-box"><span class="text-xs muted">Activos (7 días)</span><span class="attr-val">${s.active_users_7d || 0}</span><span class="text-xs muted">${s.workouts_7d || 0} sesiones/7d</span></div>
      <div class="attr-box"><span class="text-xs muted">Entrenamientos</span><span class="attr-val">${s.total_workouts || 0}</span><span class="text-xs muted">${s.total_prs || 0} PRs en sistema</span></div>
      <div class="attr-box"><span class="text-xs muted">Social e IA</span><span class="attr-val">${s.total_feed_events || 0}</span><span class="text-xs muted">${s.total_ai_calls || 0} llamadas IA</span></div>
    </div>

    <div class="grid-2">
      <div class="card stack-md">
        <span class="section-heading">👑 Gestión de temporadas (8–12 semanas)</span>

        ${season
          ? `
            <div class="session-item" style="flex-direction:column;align-items:stretch;gap:6px;">
              <div class="row-between">
                <strong class="text-sm">${escapeHtml(season.name)}</strong>
                <span class="tag-pill tag-pill-success">Activa</span>
              </div>
              <div class="text-xs muted">${formatShortDate(season.start_date)} – ${formatShortDate(season.end_date)}</div>
              <button type="button" class="btn-danger btn-sm" data-adm-act="close-season" style="margin-top:4px;">
                Cerrar y archivar temporada activa
              </button>
            </div>
          `
          : `<p class="text-xs muted">No hay temporada activa en este momento.</p>`}

        <form id="form-adm-season" class="stack-sm" style="padding-top:8px;border-top:1px solid var(--border);">
          <div class="text-xs font-bold muted">Crear y activar nueva temporada</div>
          <input type="text" id="adm-season-name" class="input-field" maxlength="50" placeholder="Ej. Temporada 2 · Ascenso" required />
          <div class="row-center">
            <select id="adm-season-weeks" class="input-field flex-1">
              <option value="8">8 semanas</option>
              <option value="10" selected>10 semanas</option>
              <option value="12">12 semanas</option>
            </select>
            <button type="submit" id="btn-adm-create-season" class="btn-primary btn-sm">Activar</button>
          </div>
        </form>
      </div>

      <div class="card stack-md">
        <span class="section-heading">🧹 Moderación de contenido (Feed)</span>
        <p class="text-xs muted">
          Elimina una publicación específica del feed usando su <code>event_id</code> (visible en la pestaña <code>FeedEvents</code>). La acción queda registrada en auditoría.
        </p>

        <form id="form-adm-del-event" class="stack-sm">
          <label class="field-label" for="adm-event-id">ID de publicación</label>
          <input type="text" id="adm-event-id" class="input-field input-mono" maxlength="40" placeholder="ev_xxxxxxxxxxxxxx" required />
          <button type="submit" id="btn-adm-del-event" class="btn-danger btn-block">Eliminar publicación del feed</button>
        </form>
      </div>
    </div>
  `;
}

function buildUsersTabHTML() {
  const { user: currentAdmin } = cbs.getState();

  const listHTML = !ui.usersLoaded
    ? `<div class="card" style="text-align:center;padding:24px;"><div class="spinner" style="margin:0 auto;"></div></div>`
    : (ui.users.length
        ? ui.users.map((u) => {
            const rank = getRankMeta(u.rank_id);
            const isSuspended = u.status === 'suspended';
            const isSelf = u.user_id === currentAdmin?.user_id;

            return `
              <div class="card stack-sm" style="${isSuspended ? 'border-color:rgba(239,68,68,0.45);' : ''}">
                <div class="row-between" style="align-items:flex-start;flex-wrap:wrap;">
                  <div class="row-center">
                    <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
                    <div>
                      <div class="row-center" style="gap:6px;flex-wrap:wrap;">
                        <strong class="text-sm">${escapeHtml(u.display_name)}</strong>
                        ${u.role === 'admin' ? '<span class="tag-pill" style="color:#fde047;">ADMIN</span>' : ''}
                        <span class="tag-pill ${isSuspended ? 'sev-alta' : 'tag-pill-success'}">${isSuspended ? 'Suspendida' : 'Activa'}</span>
                      </div>
                      <div class="text-xs muted">@${escapeHtml(u.username)} · Alta: ${formatShortDate(u.created_at)}</div>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <span class="rank-badge" style="color:${rank.color};font-size:11.5px;">${rank.icon} ${escapeHtml(rank.name)} · Nv.${u.level}</span>
                    <div class="text-xs muted" style="margin-top:4px;">${u.xp_total.toLocaleString('es-MX')} XP · ${u.workouts_count} entrenos · 🔥${u.streak_current}</div>
                  </div>
                </div>

                <div class="row-center" style="flex-wrap:wrap;gap:8px;padding-top:4px;">
                  <button type="button" class="btn-secondary btn-sm" data-adm-open-rpg="${escapeAttr(u.user_id)}">
                    ⚡ Ajustar XP / Rango
                  </button>
                  ${isSelf
                    ? `<span class="text-xs muted">(Tu cuenta)</span>`
                    : (isSuspended
                        ? `<button type="button" class="btn-primary btn-sm" data-adm-status="active" data-uid="${escapeAttr(u.user_id)}">Reactivar cuenta</button>`
                        : `<button type="button" class="btn-danger btn-sm" data-adm-status="suspended" data-uid="${escapeAttr(u.user_id)}">Suspender cuenta</button>`)}
                </div>
              </div>
            `;
          }).join('')
        : `<div class="stage-notice"><p class="text-sm muted">No se encontraron usuarios con esos filtros.</p></div>`);

  return `
    <form id="form-adm-search-users" class="card row-center" style="flex-wrap:wrap;">
      <input type="search" id="adm-user-query" class="input-field flex-1" placeholder="Buscar por @usuario o nombre..." value="${escapeAttr(ui.userQuery)}" />
      <select id="adm-user-status" class="input-field" style="width:auto;">
        <option value="all" ${ui.userStatus === 'all' ? 'selected' : ''}>Todos</option>
        <option value="active" ${ui.userStatus === 'active' ? 'selected' : ''}>Activos</option>
        <option value="suspended" ${ui.userStatus === 'suspended' ? 'selected' : ''}>Suspendidos</option>
      </select>
      <button type="submit" class="btn-primary btn-sm">Filtrar</button>
    </form>

    <div class="stack-sm">
      ${listHTML}
    </div>
  `;
}

function buildAlertsTabHTML() {
  if (!ui.alertsLoaded) {
    return `<div class="card" style="text-align:center;padding:24px;"><div class="spinner" style="margin:0 auto;"></div></div>`;
  }

  if (!ui.alerts.length) {
    return `
      <div class="stage-notice">
        <div class="brand-emblem brand-emblem-sm">✅</div>
        <strong>Sin anomalías detectadas</strong>
        <p class="text-sm muted">No hay volúmenes extremos (>60,000 kg/sesión), spam diario (>3 entrenos/día) ni bloqueos activos por fuerza bruta.</p>
      </div>
    `;
  }

  return `
    <div class="stack-sm">
      ${ui.alerts.map((a) => `
        <div class="card row-between" style="flex-wrap:wrap;gap:10px;">
          <div style="min-width:0;flex:1;">
            <div class="row-center" style="gap:6px;flex-wrap:wrap;">
              <span class="tag-pill sev-${escapeAttr(a.severity)}">Severidad ${escapeHtml(a.severity)}</span>
              <strong class="text-sm">${escapeHtml(a.username)}</strong>
              <span class="text-xs muted">· ${formatShortDate(a.date)}</span>
            </div>
            <p class="text-sm muted" style="margin-top:4px;">${escapeHtml(a.detail)}</p>
          </div>
          ${a.user_id
            ? `<button type="button" class="btn-secondary btn-sm" data-adm-jump-user="${escapeAttr(a.username)}">Revisar usuario</button>`
            : ''}
        </div>
      `).join('')}
    </div>
  `;
}

function buildAuditTabHTML() {
  if (!ui.auditLoaded) {
    return `<div class="card" style="text-align:center;padding:24px;"><div class="spinner" style="margin:0 auto;"></div></div>`;
  }

  if (!ui.auditLogs.length) {
    return `<div class="stage-notice"><p class="text-sm muted">Aún no se han registrado acciones administrativas.</p></div>`;
  }

  return `
    <div class="card stack-sm">
      <span class="section-heading">Últimas ${ui.auditLogs.length} acciones auditadas</span>
      ${ui.auditLogs.map((log) => `
        <div class="session-item" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div class="row-between text-xs">
            <strong>@${escapeHtml(log.admin_username)} · <span style="color:var(--accent);">${escapeHtml(log.action)}</span></strong>
            <span class="muted">${formatFullDate(log.created_at)}</span>
          </div>
          <div class="text-xs muted">
            Objetivo: <code>${escapeHtml(log.target_id || '—')}</code> · ${escapeHtml(formatAuditDetails(log.details))}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function openAdminRPGModal(userObj) {
  ui.editingTargetUser = userObj;
  const modal = document.getElementById('modal-admin-rpg');
  const titleEl = document.getElementById('adm-rpg-title');
  const rankSel = document.getElementById('adm-rpg-rank');
  if (!modal || !rankSel) return;

  titleEl.textContent = `Ajustar RPG · @${userObj.username}`;
  document.getElementById('adm-rpg-xp').value = '0';
  document.getElementById('adm-rpg-reason').value = '';

  rankSel.innerHTML = RPG_RANKS.map((r) => `
    <option value="${r.id}" ${r.id === userObj.rank_id ? 'selected' : ''}>${r.icon} ${escapeHtml(r.name)}</option>
  `).join('');

  modal.classList.remove('hidden');
}

function bindAdminModalEvents() {
  const modal = document.getElementById('modal-admin-rpg');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close-adm-modal]')) {
      modal.classList.add('hidden');
    }
  });

  document.getElementById('form-admin-rpg')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ui.editingTargetUser) return;

    const xp_delta = parseInt(document.getElementById('adm-rpg-xp')?.value, 10) || 0;
    const rank_id = document.getElementById('adm-rpg-rank')?.value || '';
    const reason = document.getElementById('adm-rpg-reason')?.value.trim() || '';
    if (reason.length < 3) {
      cbs.showToast('Escribe un motivo breve para la auditoría.', 'warning');
      return;
    }

    const btn = document.getElementById('btn-adm-rpg-save');
    if (btn) { btn.disabled = true; btn.textContent = 'Aplicando...'; }

    const res = await api.adminAdjustUserRPG({
      target_user_id: ui.editingTargetUser.user_id,
      xp_delta,
      rank_id,
      reason
    });

    if (btn) { btn.disabled = false; btn.textContent = 'Aplicar ajuste auditado'; }

    if (!res.ok) {
      cbs.showToast(res.error || 'No se pudo aplicar el ajuste.', 'error');
      return;
    }

    modal.classList.add('hidden');
    cbs.showToast(res.message || 'Ajuste aplicado.', 'success');
    ui.auditLoaded = false;
    await syncAdminUsers({ silent: true });
  });
}

function bindAdminEvents() {
  const container = document.getElementById('view-admin');
  if (!container) return;

  container.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-adm-tab]');
    if (tabBtn) {
      ui.subtab = tabBtn.dataset.admTab;
      renderAdminView();
      return;
    }

    const actBtn = e.target.closest('[data-adm-act]');
    if (actBtn) {
      const act = actBtn.dataset.admAct;
      if (act === 'refresh') {
        if (ui.subtab === 'overview') await syncAdminDashboard({ silent: false });
        else if (ui.subtab === 'users') await syncAdminUsers({ silent: false });
        else if (ui.subtab === 'alerts') await syncAdminAlerts({ silent: false });
        else await syncAdminAudit({ silent: false });
      } else if (act === 'close-season') {
        if (!window.confirm('¿Cerrar y archivar la temporada activa ahora?')) return;
        actBtn.disabled = true;
        const res = await api.adminCloseSeason();
        if (res.ok) {
          cbs.showToast(res.message || 'Temporada cerrada.', 'success');
          ui.auditLoaded = false;
          await syncAdminDashboard({ silent: true });
        } else {
          actBtn.disabled = false;
          cbs.showToast(res.error || 'Error al cerrar temporada.', 'error');
        }
      }
      return;
    }

    const jumpBtn = e.target.closest('[data-adm-jump-user]');
    if (jumpBtn) {
      ui.userQuery = jumpBtn.dataset.admJumpUser;
      ui.userStatus = 'all';
      ui.subtab = 'users';
      ui.usersLoaded = false;
      renderAdminView();
      return;
    }

    const openRpgBtn = e.target.closest('[data-adm-open-rpg]');
    if (openRpgBtn) {
      const target = ui.users.find((u) => u.user_id === openRpgBtn.dataset.admOpenRpg);
      if (target) openAdminRPGModal(target);
      return;
    }

    const statusBtn = e.target.closest('[data-adm-status]');
    if (statusBtn) {
      const nextStatus = statusBtn.dataset.admStatus;
      const uid = statusBtn.dataset.uid;
      const reason = window.prompt(
        nextStatus === 'suspended' ? 'Motivo de la suspensión (se guardará en auditoría):' : 'Motivo de reactivación:',
        nextStatus === 'suspended' ? 'Incumplimiento de normas' : 'Cuenta revisada'
      );
      if (reason === null) return;

      statusBtn.disabled = true;
      const res = await api.adminSetUserStatus(uid, nextStatus, reason.trim() || 'Acción administrativa');
      if (res.ok) {
        cbs.showToast(res.message || 'Estado actualizado.', 'success');
        ui.dashboardLoaded = false;
        ui.auditLoaded = false;
        await syncAdminUsers({ silent: true });
      } else {
        statusBtn.disabled = false;
        cbs.showToast(res.error || 'No se pudo cambiar el estado.', 'error');
      }
    }
  });

  container.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (e.target.id === 'form-adm-search-users') {
      ui.userQuery = container.querySelector('#adm-user-query')?.value.trim() || '';
      ui.userStatus = container.querySelector('#adm-user-status')?.value || 'all';
      await syncAdminUsers({ silent: true });
      return;
    }

    if (e.target.id === 'form-adm-season') {
      const name = container.querySelector('#adm-season-name')?.value.trim() || '';
      const weeks = Number(container.querySelector('#adm-season-weeks')?.value) || 10;
      const btn = container.querySelector('#btn-adm-create-season');
      if (btn) { btn.disabled = true; btn.textContent = '...'; }

      const res = await api.adminCreateSeason(name, weeks);
      if (btn) { btn.disabled = false; btn.textContent = 'Activar'; }

      if (res.ok) {
        e.target.reset();
        cbs.showToast(res.message || 'Temporada activada.', 'success');
        ui.auditLoaded = false;
        await syncAdminDashboard({ silent: true });
      } else {
        cbs.showToast(res.error || 'No se pudo activar la temporada.', 'error');
      }
      return;
    }

    if (e.target.id === 'form-adm-del-event') {
      const eventId = container.querySelector('#adm-event-id')?.value.trim() || '';
      if (!eventId) return;
      if (!window.confirm(`¿Eliminar permanentemente la publicación ${eventId}?`)) return;

      const btn = container.querySelector('#btn-adm-del-event');
      if (btn) { btn.disabled = true; btn.textContent = 'Eliminando...'; }
      const res = await api.adminDeleteFeedEvent(eventId);
      if (btn) { btn.disabled = false; btn.textContent = 'Eliminar publicación del feed'; }

      if (res.ok) {
        e.target.reset();
        cbs.showToast('Publicación eliminada y registrada en auditoría.', 'warning');
        ui.dashboardLoaded = false;
        ui.auditLoaded = false;
      } else {
        cbs.showToast(res.error || 'No se pudo eliminar la publicación.', 'error');
      }
    }
  });
}

function formatAuditDetails(details) {
  if (!details || typeof details !== 'object') return '';
  return Object.entries(details)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' · ');
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatFullDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('es-MX', {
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

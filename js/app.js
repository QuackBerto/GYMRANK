/**
 * ============================================================================
 * GYM RPG — CONTROLADOR PRINCIPAL DEFINITIVO (v3.0 · ETAPAS 2 A 10)
 * ============================================================================
 */

import { CONFIG, AVATAR_OPTIONS, getRankMeta } from './config.js';
import { renderRankBadgeHTML } from './art.js';
import { api, getToken, clearToken, getUserSnapshot, setOnUnauthorized } from './api.js';
import { WEEKDAYS, getExerciseById, setCustomExercises } from './exercises.js';
import { openGymDB, getGymCache, saveGymCache, countPendingWorkouts } from './storage.js';
import {
  initGymModule,
  loadActiveWorkoutForUser,
  renderGymView,
  flushPendingWorkouts,
  updateLiveHeaderPill,
  stopGymTimers,
  hasActiveWorkout
} from './gym.js';
import { initProgressModule, renderProgressView } from './progress.js';
import {
  initRPGModule,
  computeLevelLocal,
  buildRPGProfilePanel,
  handleRPGProfileClick,
  showRPGCelebrationIfNeeded,
  ACHIEVEMENT_MAP
} from './rpg.js';
import {
  initMotivationModule,
  buildStreakWidgetHTML,
  buildMissionsWidgetHTML,
  buildPetHomeCardHTML,
  buildPetProfilePanel,
  handleMotivationClick,
  handleMotivationSubmit
} from './motivation.js';
import {
  initSocialModule,
  resetSocialState,
  startNotificationPolling,
  renderActivityView,
  renderNotificationsView,
  syncActivityFeed,
  syncNotifications
} from './social.js';
import {
  initCompetitionModule,
  resetCompetitionState,
  renderCompetitionView
} from './competition.js';
import {
  initCoachModule,
  resetCoachState,
  openCoachModal,
  buildCoachHomeCardHTML,
  handleCoachHomeClick
} from './coach.js';
import {
  initAdminModule,
  resetAdminState,
  renderAdminView
} from './admin.js';

const VIEW_META = {
  home:          { title: 'Inicio' },
  workout:       { title: 'Entrenar' },
  progress:      { title: 'Progreso' },
  activity:      { title: 'Actividad' },
  rankings:      { title: 'Rankings y Temporadas' },
  profile:       { title: 'Personaje y Cuenta' },
  notifications: { title: 'Notificaciones' },
  admin:         { title: 'Administración' }
};

const DASHBOARD_WIDGET_DEFS = [
  { id: 'streak',       label: '🔥 Racha semanal inteligente',         desc: 'Contador de semanas, progreso semanal y tira de 12 semanas.' },
  { id: 'workouts',     label: '🏋️ Próximo y último entrenamiento',    desc: 'Acceso rápido a la rutina de hoy y resumen de tu última sesión.' },
  { id: 'missions_pet', label: '🎯 Misiones semanales y Compañero',    desc: 'Recompensas semanales reclamables y estado de tu mascota RPG.' },
  { id: 'coach',        label: '🤖 Resumen del Entrenador IA',         desc: 'Acceso directo a análisis, chat, generador de rutinas e informes.' },
  { id: 'prs',          label: '🏆 Récords personales recientes',      desc: 'Tus últimas marcas verificadas por el servidor.' },
  { id: 'attributes',   label: '🛡️ Atributos y posición en ranking',   desc: 'Fuerza, Resistencia, Constancia, Disciplina y puesto en la tabla.' }
];

const DEFAULT_DASHBOARD_WIDGETS = ['streak', 'workouts', 'missions_pet', 'coach', 'prs', 'attributes'];

const state = {
  user: null,
  session: null,
  activeView: 'home',
  profileSubtab: 'rpg',

  routines: [],
  workouts: [],
  prs: [],
  pendingWorkoutsCount: 0,

  rpgProfile: null,
  motivation: null,
  rankingSummary: null,

  sessionsList: [],
  sessionsLoaded: false,
  offline: !navigator.onLine,
  pendingRecoveryDone: null
};

document.addEventListener('DOMContentLoaded', () => {
  init().catch((err) => {
    console.error('Error al iniciar Gym RPG:', err);
    setSplashStatus('No se pudo inicializar la aplicación. Recarga la página.');
  });
});

async function init() {
  registerServiceWorker();
  await openGymDB();

  bindAuthEvents();
  bindNavigationEvents();
  bindRecoveryModalEvents();
  bindDashboardConfigModal();
  bindKeyboardShortcuts();

  const sharedCallbacks = {
    getState: () => state,
    navigateTo,
    showToast,
    syncGymData,
    syncRPGData,
    refreshPendingCount,
    onUserUpdated: (updatedUser) => {
      state.user = updatedUser;
      setCustomExercises(updatedUser?.profile_config?.custom_exercises || []);
      updateShellChrome();
    },
    onRPGEvent: (rpgSummary) => {
      setTimeout(() => showRPGCelebrationIfNeeded(rpgSummary), 320);
    }
  };

  initGymModule(sharedCallbacks);
  initProgressModule(sharedCallbacks);
  initRPGModule({
    showToast,
    rerenderProfile: renderProfileView,
    updateUser: (updatedUser) => {
      state.user = updatedUser;
      updateShellChrome();
      renderProfileView();
    }
  });
  initMotivationModule({
    showToast,
    rerenderCurrentView: renderCurrentView,
    openPetTab: () => {
      state.profileSubtab = 'pet';
      navigateTo('profile');
    },
    onMotivationUpdated: ({ user, missions, pet, rpg }) => {
      if (user) state.user = user;
      if (!state.motivation) state.motivation = {};
      if (missions) state.motivation.missions = missions;
      if (pet) state.motivation.pet = pet;
      updateShellChrome();
      renderCurrentView();
      if (rpg) {
        syncRPGData({ silent: true });
        showRPGCelebrationIfNeeded(rpg);
      }
    }
  });
  initSocialModule({
    getState: () => state,
    navigateTo,
    showToast,
    openPrivacyTab: () => {
      state.profileSubtab = 'privacy';
      navigateTo('profile');
    },
    openRPGTab: () => {
      state.profileSubtab = 'rpg';
      navigateTo('profile');
    }
  });
  initCompetitionModule({
    getState: () => state,
    showToast,
    onCompetitionReward: ({ user, rpg }) => {
      if (user) state.user = user;
      updateShellChrome();
      syncRPGData({ silent: true });
      syncRankingSummary();
      if (rpg) showRPGCelebrationIfNeeded(rpg);
    }
  });
  initCoachModule({
    showToast,
    onOverviewUpdated: () => {
      if (state.activeView === 'home') renderHomeView();
    },
    onRoutineSaved: async () => {
      await syncGymData({ silent: true });
      navigateTo('workout');
    }
  });
  initAdminModule({
    getState: () => state,
    showToast
  });

  setOnUnauthorized((reason) => {
    clearAllSessionState();
    showAuthScreen('login');
    showAuthAlert(reason || 'Tu sesión expiró. Inicia sesión nuevamente.', 'warning');
  });

  window.addEventListener('online', async () => {
    state.offline = false;
    updateStatusPill('online');
    if (state.user) {
      await flushPendingWorkouts({ notify: true });
    }
  });

  window.addEventListener('offline', () => {
    state.offline = true;
    updateStatusPill('offline');
  });

  const token = getToken();
  if (!token) {
    showAuthScreen('login');
    hideSplash();
    return;
  }

  setSplashStatus('Validando sesión en el servidor...');
  const res = await api.me();

  if (res.ok && res.user) {
    state.user = res.user;
    state.session = res.session || null;
    await enterApp();
    hideSplash();
    return;
  }

  if (res.code === 'OFFLINE' || res.code === 'NETWORK_ERROR' || res.code === 'TIMEOUT') {
    const snap = getUserSnapshot();
    if (snap) {
      state.user = snap;
      state.offline = true;
      await enterApp();
      updateStatusPill('offline');
      hideSplash();
      showToast('Sin conexión. Usando datos locales guardados.', 'warning');
      return;
    }
  }

  clearToken();
  showAuthScreen('login');
  hideSplash();
  if (res.error) showAuthAlert(res.error, 'warning');
}

function registerServiceWorker() {
  const verEl = document.getElementById('app-version-label');
  if (verEl) verEl.textContent = `v${CONFIG.APP_VERSION} · Edición Completa`;

  if (!('serviceWorker' in navigator)) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => { reg.update().catch(() => {}); })
    .catch(() => {});
}

function setSplashStatus(msg) {
  const el = document.getElementById('splash-status');
  if (el) el.textContent = msg;
}

function hideSplash() {
  document.getElementById('splash-screen')?.classList.add('hidden');
}

function clearAllSessionState() {
  stopGymTimers();
  resetSocialState();
  resetCompetitionState();
  resetCoachState();
  resetAdminState();

  setCustomExercises([]);
  state.user = null;
  state.session = null;
  state.routines = [];
  state.workouts = [];
  state.prs = [];
  state.pendingWorkoutsCount = 0;
  state.rpgProfile = null;
  state.motivation = null;
  state.rankingSummary = null;
  state.sessionsList = [];
  state.sessionsLoaded = false;
}

function showAuthScreen(tab = 'login') {
  document.getElementById('app-layout')?.classList.add('hidden');
  document.getElementById('auth-screen')?.classList.remove('hidden');
  switchAuthTab(tab);
}

function switchAuthTab(tab) {
  hideAuthAlert();
  document.querySelectorAll('.seg-btn[data-auth-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.authTab === tab);
  });
  document.getElementById('form-login')?.classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-register')?.classList.toggle('hidden', tab !== 'register');
  document.getElementById('form-recover')?.classList.toggle('hidden', tab !== 'recover');
}

function showAuthAlert(message, type = 'error') {
  const box = document.getElementById('auth-alert');
  if (!box) return;
  box.textContent = message;
  box.className = `alert alert-${type}`;
}

function hideAuthAlert() {
  const box = document.getElementById('auth-alert');
  if (box) box.className = 'alert hidden';
}

function bindAuthEvents() {
  document.querySelectorAll('.seg-btn[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  document.getElementById('form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthAlert();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const remember = document.getElementById('login-remember').checked;
    const btn = document.getElementById('btn-login-submit');

    setBtnLoading(btn, true, 'Verificando...');
    const res = await api.login({ username, password, remember });
    setBtnLoading(btn, false, 'Entrar a Gym RPG');

    if (!res.ok) {
      showAuthAlert(res.error || 'No se pudo iniciar sesión.', 'error');
      return;
    }

    document.getElementById('login-password').value = '';
    clearAllSessionState();
    state.user = res.user;
    state.session = res.session;
    await enterApp();
    showToast(`Bienvenido de vuelta, ${res.user.display_name}.`, 'success');
  });

  document.getElementById('form-register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthAlert();

    const username = document.getElementById('reg-username').value.trim();
    const display_name = document.getElementById('reg-display').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-password-confirm').value;
    const remember = document.getElementById('reg-remember').checked;
    const btn = document.getElementById('btn-register-submit');

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
      showAuthAlert('El usuario debe tener 3–20 caracteres (solo letras, números o _).', 'error');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      showAuthAlert('La contraseña requiere mínimo 8 caracteres con al menos una letra y un número.', 'error');
      return;
    }
    if (password !== confirm) {
      showAuthAlert('Las contraseñas no coinciden.', 'error');
      return;
    }

    setBtnLoading(btn, true, 'Creando personaje...');
    const res = await api.register({ username, display_name, password, remember });
    setBtnLoading(btn, false, 'Crear personaje y entrar');

    if (!res.ok) {
      showAuthAlert(res.error || 'No se pudo crear la cuenta.', 'error');
      return;
    }

    document.getElementById('form-register').reset();
    clearAllSessionState();
    state.user = res.user;
    state.session = res.session;

    openRecoveryModal(res.recovery_code, async () => {
      await enterApp();
      showToast('Personaje creado. Tu perfil inicia privado por defecto.', 'success');
    });
  });

  document.getElementById('form-recover')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthAlert();

    const username = document.getElementById('rec-username').value.trim();
    const recovery_code = document.getElementById('rec-code').value.trim();
    const new_password = document.getElementById('rec-new-password').value;
    const btn = document.getElementById('btn-recover-submit');

    if (new_password.length < 8 || !/[A-Za-z]/.test(new_password) || !/[0-9]/.test(new_password)) {
      showAuthAlert('La nueva contraseña requiere mínimo 8 caracteres, letra y número.', 'error');
      return;
    }

    setBtnLoading(btn, true, 'Restableciendo...');
    const res = await api.recoverPassword({ username, recovery_code, new_password });
    setBtnLoading(btn, false, 'Restablecer contraseña');

    if (!res.ok) {
      showAuthAlert(res.error || 'No se pudo restablecer la contraseña.', 'error');
      return;
    }

    document.getElementById('form-recover').reset();
    openRecoveryModal(res.new_recovery_code, () => {
      switchAuthTab('login');
      document.getElementById('login-username').value = username;
      showAuthAlert('Contraseña actualizada. Inicia sesión con tu nueva contraseña.', 'success');
    });
  });
}

function bindRecoveryModalEvents() {
  const chk = document.getElementById('chk-recovery-saved');
  const btnConfirm = document.getElementById('btn-confirm-recovery-saved');
  const btnCopy = document.getElementById('btn-copy-recovery');

  chk?.addEventListener('change', () => {
    if (btnConfirm) btnConfirm.disabled = !chk.checked;
  });

  btnCopy?.addEventListener('click', async () => {
    const code = document.getElementById('recovery-code-value')?.textContent || '';
    try {
      await navigator.clipboard.writeText(code);
      showToast('Código copiado al portapapeles.', 'success');
    } catch (_) {
      showToast('Selecciona y copia el código manualmente.', 'warning');
    }
  });

  btnConfirm?.addEventListener('click', () => {
    document.getElementById('modal-recovery-code')?.classList.add('hidden');
    const cb = state.pendingRecoveryDone;
    state.pendingRecoveryDone = null;
    if (typeof cb === 'function') cb();
  });
}

function openRecoveryModal(code, onDone) {
  const modal = document.getElementById('modal-recovery-code');
  const codeEl = document.getElementById('recovery-code-value');
  const chk = document.getElementById('chk-recovery-saved');
  const btn = document.getElementById('btn-confirm-recovery-saved');

  if (codeEl) codeEl.textContent = code;
  if (chk) chk.checked = false;
  if (btn) btn.disabled = true;

  state.pendingRecoveryDone = onDone;
  modal?.classList.remove('hidden');
}

async function enterApp() {
  document.getElementById('auth-screen')?.classList.add('hidden');
  document.getElementById('app-layout')?.classList.remove('hidden');

  if (state.user) {
    setCustomExercises(state.user.profile_config?.custom_exercises || []);
    const cached = await getGymCache(state.user.user_id);
    state.routines = cached.routines || [];
    state.workouts = cached.workouts || [];
    state.prs = cached.prs || [];
    await loadActiveWorkoutForUser(state.user.user_id);
    await refreshPendingCount();
  }

  updateShellChrome();
  navigateTo(state.activeView || 'home');

  if (state.user && navigator.onLine) {
    startNotificationPolling();
    await flushPendingWorkouts({ notify: true });
    await syncGymData({ silent: true });
    syncMotivationData({ silent: true });
    syncRPGData({ silent: true });
    syncRankingSummary();
  }
}

async function syncGymData({ silent = true } = {}) {
  if (!state.user) return;
  const res = await api.getGymBundle(100);
  if (res.ok) {
    state.routines = res.routines || [];
    state.workouts = res.workouts || [];
    state.prs = res.prs || [];
    await saveGymCache(state.user.user_id, {
      routines: state.routines,
      workouts: state.workouts,
      prs: state.prs,
      lastSync: res.timestamp
    });
    renderCurrentView();
    syncMotivationData({ silent: true });
    syncActivityFeed({ silent: true });
    syncNotifications({ silent: true });
    if (!silent) showToast('Entrenamientos y rutinas sincronizados.', 'success');
  }
}

async function syncRPGData({ silent = true } = {}) {
  if (!state.user) return;
  const res = await api.getRPGProfile();
  if (res.ok) {
    state.rpgProfile = res;
    if (res.user) state.user = res.user;
    updateShellChrome();
    if (state.activeView === 'profile' || state.activeView === 'home') renderCurrentView();
    if (!silent) showToast('Progresión RPG actualizada.', 'success');
  }
}

async function syncMotivationData({ silent = true } = {}) {
  if (!state.user) return;
  const res = await api.getMotivationBundle();
  if (res.ok) {
    state.motivation = {
      streak: res.streak,
      missions: res.missions,
      pet: res.pet,
      calendar_days: res.calendar_days
    };
    if (res.user) state.user = res.user;
    updateShellChrome();
    if (['home', 'progress', 'profile'].includes(state.activeView)) renderCurrentView();
    if (!silent) showToast('Rachas y misiones actualizadas.', 'success');
  }
}

async function syncRankingSummary() {
  if (!state.user || !navigator.onLine) return;
  const res = await api.getRankings('xp_global', 'friends');
  if (res.ok) {
    state.rankingSummary = {
      position: res.my_position,
      total: res.total_participants
    };
    if (state.activeView === 'home') renderHomeView();
  }
}

async function refreshPendingCount() {
  state.pendingWorkoutsCount = state.user ? await countPendingWorkouts(state.user.user_id) : 0;
}

function bindNavigationEvents() {
  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (!navEl || !state.user) return;
    navigateTo(navEl.dataset.nav);
  });

  document.getElementById('btn-sidebar-coach')?.addEventListener('click', () => {
    if (state.user) openCoachModal('analysis');
  });

  document.getElementById('header-coach-btn')?.addEventListener('click', () => {
    if (state.user) openCoachModal('analysis');
  });

  document.getElementById('btn-sidebar-logout')?.addEventListener('click', handleManualLogout);

  document.getElementById('btn-sync-me')?.addEventListener('click', async () => {
    if (!state.user) return;
    updateStatusPill('syncing');
    const res = await api.me();
    if (res.ok && res.user) {
      state.user = res.user;
      state.session = res.session || state.session;
      state.offline = false;
      updateShellChrome();
      await flushPendingWorkouts({ notify: false });
      await syncGymData({ silent: true });
      await syncRPGData({ silent: true });
      syncRankingSummary();
      updateStatusPill('online');
      showToast('Todo sincronizado con el servidor.', 'success');
    } else {
      updateStatusPill(navigator.onLine ? 'online' : 'offline');
      if (res.error) showToast(res.error, 'warning');
    }
  });
}

function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-overlay:not(.hidden)').forEach((m) => {
      if (m.id !== 'modal-recovery-code') m.classList.add('hidden');
    });
  });
}

function navigateTo(viewName) {
  if (!VIEW_META[viewName]) return;
  if (viewName === 'admin' && state.user?.role !== 'admin') {
    showToast('Acceso restringido a administradores.', 'error');
    return;
  }

  state.activeView = viewName;

  document.querySelectorAll('[data-nav]').forEach((el) => {
    if (el.classList.contains('side-link') || el.classList.contains('mob-link')) {
      el.classList.toggle('active', el.dataset.nav === viewName);
    }
  });

  document.querySelectorAll('.view').forEach((v) => {
    v.classList.toggle('active', v.id === `view-${viewName}`);
  });

  const main = document.getElementById('app-main');
  if (main) main.scrollTop = 0;

  updateShellChrome();
  updateLiveHeaderPill();
  renderCurrentView();
}

function updateShellChrome() {
  const u = state.user;
  if (!u) return;

  const rank = getRankMeta(u.rank_id);
  const titleEl = document.getElementById('header-title');
  const subEl = document.getElementById('header-sub');
  const avEl = document.getElementById('header-avatar');

  if (titleEl) titleEl.textContent = VIEW_META[state.activeView]?.title || 'Gym RPG';
  if (subEl) subEl.textContent = `Nv. ${u.level} · ${rank.name} · ${Number(u.xp_total || 0).toLocaleString('es-MX')} XP`;
  if (avEl) avEl.textContent = u.avatar || '⚔️';

  const isAdmin = u.role === 'admin';
  document.getElementById('sidebar-admin-btn')?.classList.toggle('hidden', !isAdmin);
  document.getElementById('header-admin-btn')?.classList.toggle('hidden', !isAdmin);

  const sideCard = document.getElementById('sidebar-user-card');
  if (sideCard) {
    sideCard.innerHTML = `
      <div class="row-center">
        <div class="avatar-chip">${escapeHtml(u.avatar || '⚔️')}</div>
        <div style="min-width:0;">
          <div class="font-bold text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(u.display_name)}
          </div>
          <div class="text-xs muted">@${escapeHtml(u.username)}</div>
        </div>
      </div>
      <div class="row-between" style="margin-top:10px;">
        ${renderRankBadgeHTML(rank, { size: 20 })}
        <span class="text-xs font-bold">Nv. ${u.level}</span>
      </div>
    `;
  }

  updateStatusPill(state.offline ? 'offline' : 'online');
}

function updateStatusPill(mode) {
  const pill = document.getElementById('btn-sync-me');
  const text = document.getElementById('status-pill-text');
  if (!pill || !text) return;

  pill.classList.remove('syncing', 'offline');
  if (mode === 'syncing') {
    pill.classList.add('syncing');
    text.textContent = 'Sync...';
  } else if (mode === 'offline') {
    pill.classList.add('offline');
    text.textContent = 'Offline';
  } else {
    text.textContent = 'Al día';
  }
}

function renderCurrentView() {
  switch (state.activeView) {
    case 'home':
      renderHomeView();
      break;
    case 'workout':
      renderGymView();
      break;
    case 'progress':
      renderProgressView();
      break;
    case 'activity':
      renderActivityView();
      break;
    case 'rankings':
      renderCompetitionView();
      break;
    case 'profile':
      renderProfileView();
      break;
    case 'notifications':
      renderNotificationsView();
      break;
    case 'admin':
      renderAdminView();
      break;
  }
}

function getEnabledDashboardWidgets(user) {
  const saved = user?.profile_config?.dashboard_widgets;
  const validIds = new Set(DASHBOARD_WIDGET_DEFS.map((w) => w.id));
  if (Array.isArray(saved)) {
    const filtered = saved.filter((id) => validIds.has(id));
    if (filtered.length > 0) return filtered;
  }
  return DEFAULT_DASHBOARD_WIDGETS;
}

function renderHomeView() {
  const container = document.getElementById('view-home');
  if (!container || !state.user) return;

  bindHomeEventsOnce(container);

  const u = state.user;
  const rank = getRankMeta(u.rank_id);
  const lvInfo = computeLevelLocal(u.xp_total);
  const attrs = u.attributes || { fuerza: 10, resistencia: 10, constancia: 10, disciplina: 10 };
  const isPrivate = !u.privacy?.profile_public;
  const enabled = new Set(getEnabledDashboardWidgets(u));

  const favBadges = (u.profile_config?.favorite_badges || [])
    .map((id) => ACHIEVEMENT_MAP[id])
    .filter(Boolean);

  const todayDay = new Date().getDay();
  const nextRut = state.routines.find((r) => (r.scheduled_days || []).includes(todayDay)) || state.routines[0] || null;
  const lastWk = state.workouts[0] || null;
  const topPRs = state.prs.slice(0, 3);
  const greeting = getTimeGreeting();

  const workoutsWidget = enabled.has('workouts')
    ? `
      <div class="grid-2">
        <div class="card stack-sm">
          <div class="row-between">
            <span class="section-heading">Próximo entrenamiento</span>
            ${hasActiveWorkout() ? '<span class="tag-pill tag-pill-success">● En curso</span>' : ''}
          </div>
          ${nextRut
            ? `<div class="font-bold">${escapeHtml(nextRut.name)}</div>
               <div class="text-xs muted">${(nextRut.exercises || []).length} ejercicios · ${(nextRut.scheduled_days || []).map((d) => WEEKDAYS.find((w) => w.id === d)?.short).join(' ') || 'Flexible'}</div>`
            : `<p class="text-sm muted">Crea tu primera rutina o inicia un entrenamiento libre.</p>`}
          <button type="button" class="btn-primary btn-sm" style="margin-top:6px;" data-nav="workout">
            ${hasActiveWorkout() ? 'Volver a la sesión en vivo →' : 'Ir a entrenar →'}
          </button>
        </div>

        <div class="card stack-sm">
          <span class="section-heading">Último entrenamiento</span>
          ${lastWk
            ? `<div class="font-bold">${escapeHtml(lastWk.name)}</div>
               <div class="text-xs muted">${formatFullDate(lastWk.ended_at || lastWk.created_at)}</div>
               <div class="text-xs muted">⏱ ${lastWk.duration_min} min · ✓ ${lastWk.total_sets} series · 📦 ${Math.round(lastWk.total_volume || 0).toLocaleString('es-MX')} kg</div>`
            : `<p class="text-sm muted">Aún no registras entrenamientos. ¡Tu primera sesión aparecerá aquí!</p>`}
          <button type="button" class="btn-ghost btn-sm" style="margin-top:6px;" data-nav="progress">
            Ver historial, calendario y gráficas →
          </button>
        </div>
      </div>
    `
    : '';

  const missionsPetWidget = enabled.has('missions_pet')
    ? `
      <div class="grid-2">
        ${buildMissionsWidgetHTML(state.motivation)}
        ${buildPetHomeCardHTML(state.motivation, u)}
      </div>
    `
    : '';

  const prsWidget = enabled.has('prs')
    ? `
      <div class="card stack-sm">
        <div class="row-between">
          <span class="section-heading">Récords personales recientes (${state.prs.length})</span>
          <button type="button" class="btn-ghost btn-sm" data-nav="progress">Ver todos</button>
        </div>
        ${topPRs.length
          ? `<div class="stack-sm">${topPRs.map((pr) => {
              const meta = getExerciseById(pr.exercise_id);
              return `
                <div class="session-item">
                  <div>
                    <strong class="text-sm">${escapeHtml(meta ? meta.name : pr.exercise_id)}</strong>
                    <div class="text-xs muted">Peso máx: ${pr.max_weight} kg · 1RM est: ${pr.best_1rm} kg</div>
                  </div>
                  <span class="pr-chip">🏆 PR</span>
                </div>
              `;
            }).join('')}</div>`
          : `<p class="text-xs muted">Tus récords aparecerán automáticamente al completar entrenamientos.</p>`}
      </div>
    `
    : '';

  const attrsWidget = enabled.has('attributes')
    ? `
      <div class="card stack-md">
        <div class="row-between" style="flex-wrap:wrap;">
          <span class="section-heading">Atributos de personaje</span>
          <div class="row-center" style="gap:6px;">
            ${state.rankingSummary?.position
              ? `<button type="button" class="tag-pill tag-pill-success" style="cursor:pointer;" data-nav="rankings">🏆 Ranking amigos: #${state.rankingSummary.position}/${state.rankingSummary.total}</button>`
              : `<button type="button" class="btn-ghost btn-sm" data-nav="rankings">Ver rankings →</button>`}
          </div>
        </div>
        <div class="grid-4">
          <div class="attr-box"><span class="text-xs muted">⚔️ Fuerza</span><span class="attr-val">${attrs.fuerza}</span></div>
          <div class="attr-box"><span class="text-xs muted">🫀 Resistencia</span><span class="attr-val">${attrs.resistencia}</span></div>
          <div class="attr-box"><span class="text-xs muted">🔥 Constancia</span><span class="attr-val">${attrs.constancia}</span></div>
          <div class="attr-box"><span class="text-xs muted">🛡️ Disciplina</span><span class="attr-val">${attrs.disciplina}</span></div>
        </div>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="card-hero stack-md">
      <div class="row-between" style="flex-wrap:wrap;">
        <div class="row-center">
          <div class="brand-emblem brand-emblem-sm">${escapeHtml(u.avatar || '⚔️')}</div>
          <div>
            <span class="eyebrow">${escapeHtml(u.title_active || 'Principiante')}</span>
            <h1 style="font-size:21px;font-weight:900;">${greeting}, ${escapeHtml(u.display_name)}</h1>
            <p class="text-xs muted">@${escapeHtml(u.username)} · Miembro desde ${formatShortDate(u.created_at)}</p>
          </div>
        </div>
        ${renderRankBadgeHTML(rank, { size: 28, extraText: `Nv. ${lvInfo.level}`, large: true })}
      </div>

      <div>
        <div class="row-between text-xs muted" style="margin-bottom:6px;">
          <span>Experiencia: <strong>${lvInfo.total_xp.toLocaleString('es-MX')} XP</strong></span>
          <span>Nv. ${lvInfo.level + 1}: faltan <strong>${lvInfo.remaining_xp} XP</strong> (${lvInfo.progress_pct}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${lvInfo.progress_pct}%;background:${rank.color};"></div>
        </div>
        ${favBadges.length ? `
          <div class="row-center" style="flex-wrap:wrap;margin-top:10px;gap:6px;">
            ${favBadges.map((b) => `<span class="tag-pill">${b.icon} ${escapeHtml(b.name)}</span>`).join('')}
          </div>
        ` : ''}
      </div>

      <div class="row-between" style="flex-wrap:wrap;gap:8px;">
        <div class="row-center" style="flex-wrap:wrap;">
          <span class="tag-pill">🔥 Racha: ${u.streak_current} sem. (${u.weekly_goal}/sem)</span>
          <span class="tag-pill ${isPrivate ? 'tag-pill-success' : ''}">
            ${isPrivate ? '🔒 Privado' : '🌐 Público'}
          </span>
        </div>
        <button type="button" id="btn-open-dash-config" class="btn-ghost btn-sm">
          🎛️ Personalizar inicio
        </button>
      </div>
    </div>

    ${enabled.has('streak') ? buildStreakWidgetHTML(state.motivation, u) : ''}
    ${workoutsWidget}
    ${missionsPetWidget}
    ${enabled.has('coach') ? buildCoachHomeCardHTML() : ''}
    ${prsWidget}
    ${attrsWidget}
  `;
}

function bindHomeEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', async (e) => {
    if (e.target.closest('#btn-open-dash-config')) {
      openDashboardConfigModal();
      return;
    }
    if (await handleCoachHomeClick(e.target)) return;
    if (await handleMotivationClick(e.target)) return;
  });
}

function openDashboardConfigModal() {
  const modal = document.getElementById('modal-dashboard-config');
  const list = document.getElementById('dash-widgets-list');
  if (!modal || !list || !state.user) return;

  const activeSet = new Set(getEnabledDashboardWidgets(state.user));
  list.innerHTML = DASHBOARD_WIDGET_DEFS.map((w) => `
    <label class="toggle-row" style="cursor:pointer;">
      <div>
        <div class="text-sm font-bold">${w.label}</div>
        <div class="text-xs muted">${w.desc}</div>
      </div>
      <span class="switch">
        <input type="checkbox" class="dash-widget-chk" value="${w.id}" ${activeSet.has(w.id) ? 'checked' : ''} />
        <span class="switch-slider"></span>
      </span>
    </label>
  `).join('');

  modal.classList.remove('hidden');
}

function bindDashboardConfigModal() {
  const modal = document.getElementById('modal-dashboard-config');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close-dash-modal]')) {
      modal.classList.add('hidden');
    }
  });

  document.getElementById('form-dashboard-config')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const selected = Array.from(modal.querySelectorAll('.dash-widget-chk:checked')).map((el) => el.value);
    if (!selected.length) {
      showToast('Deja al menos un módulo activo en tu Inicio.', 'warning');
      return;
    }

    const btn = document.getElementById('btn-save-dash-config');
    setBtnLoading(btn, true, 'Guardando...');
    const res = await api.updateMyProfile({
      profile_config: { dashboard_widgets: selected }
    });
    setBtnLoading(btn, false, 'Guardar diseño');

    if (res.ok && res.user) {
      state.user = res.user;
      modal.classList.add('hidden');
      renderHomeView();
      showToast('Diseño del Dashboard guardado.', 'success');
    } else {
      showToast(res.error || 'No se pudo guardar el diseño.', 'error');
    }
  });
}

function renderProfileView() {
  const container = document.getElementById('view-profile');
  if (!container || !state.user) return;

  bindProfileEventsOnce(container);

  const sub = state.profileSubtab;
  let panelHTML = '';

  if (sub === 'rpg') {
    panelHTML = buildRPGProfilePanel(state);
    if (!state.rpgProfile) syncRPGData({ silent: true });
  } else if (sub === 'pet') {
    panelHTML = buildPetProfilePanel(state);
    if (!state.motivation) syncMotivationData({ silent: true });
  } else if (sub === 'character') {
    panelHTML = buildCharacterPanel(state.user);
  } else if (sub === 'privacy') {
    panelHTML = buildPrivacyPanel(state.user);
  } else {
    panelHTML = buildSecurityPanel();
    if (!state.sessionsLoaded) loadSessionsList();
  }

  container.innerHTML = `
    <div class="subtabs" role="tablist">
      <button type="button" class="subtab-btn ${sub === 'rpg' ? 'active' : ''}" data-profile-tab="rpg">
        ⚔️ Progresión RPG
      </button>
      <button type="button" class="subtab-btn ${sub === 'pet' ? 'active' : ''}" data-profile-tab="pet">
        🐣 Compañero
      </button>
      <button type="button" class="subtab-btn ${sub === 'character' ? 'active' : ''}" data-profile-tab="character">
        🛡️ Personaje
      </button>
      <button type="button" class="subtab-btn ${sub === 'privacy' ? 'active' : ''}" data-profile-tab="privacy">
        🔒 Privacidad
      </button>
      <button type="button" class="subtab-btn ${sub === 'security' ? 'active' : ''}" data-profile-tab="security">
        🔑 Seguridad
      </button>
    </div>

    ${panelHTML}
  `;
}

function buildCharacterPanel(u) {
  const metrics = u.body_metrics || {};
  const avatarsHTML = AVATAR_OPTIONS.map((em) => `
    <button type="button" class="avatar-opt ${u.avatar === em ? 'active' : ''}" data-pick-avatar="${em}">
      ${em}
    </button>
  `).join('');

  return `
    <div class="grid-2">
      <form id="form-profile-character" class="card stack-md">
        <span class="section-heading">Ficha de personaje</span>

        <div>
          <span class="field-label">Avatar</span>
          <div class="avatar-grid">${avatarsHTML}</div>
          <input type="hidden" id="prof-avatar" value="${escapeAttr(u.avatar || '⚔️')}" />
        </div>

        <div>
          <label class="field-label" for="prof-display">Nombre visible</label>
          <input type="text" id="prof-display" class="input-field" value="${escapeAttr(u.display_name)}" minlength="2" maxlength="32" required />
        </div>

        <div>
          <label class="field-label" for="prof-bio">Biografía / lema (opcional)</label>
          <input type="text" id="prof-bio" class="input-field" value="${escapeAttr(u.bio || '')}" maxlength="140" placeholder="Ej. Construyendo constancia semana a semana" />
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="prof-goal">Objetivo semanal (racha)</label>
            <select id="prof-goal" class="input-field">
              ${[2, 3, 4, 5].map((n) => `
                <option value="${n}" ${Number(u.weekly_goal) === n ? 'selected' : ''}>${n} entrenamientos / semana</option>
              `).join('')}
            </select>
            <span class="text-xs muted">Máx. 1 cambio cada 7 días para proteger la racha.</span>
          </div>
          <div>
            <label class="field-label" for="prof-tz">Zona horaria</label>
            <input type="text" id="prof-tz" class="input-field" value="${escapeAttr(u.timezone || 'America/Mexico_City')}" maxlength="60" required />
          </div>
        </div>

        <button type="submit" id="btn-save-character" class="btn-primary btn-block">
          Guardar cambios del personaje
        </button>
      </form>

      <form id="form-body-metrics" class="card stack-md">
        <div class="row-between">
          <span class="section-heading">Medidas y objetivo personal</span>
          <span class="tag-pill tag-pill-success">🔒 Privado</span>
        </div>
        <p class="text-xs muted">
          Información opcional y estrictamente privada. Nunca se muestra a otros usuarios ni en el feed.
        </p>

        <div class="grid-2">
          <div>
            <label class="field-label" for="met-weight">Peso corporal (kg)</label>
            <input type="number" id="met-weight" class="input-field" step="0.1" min="30" max="300" placeholder="Opcional" value="${metrics.weight_kg ?? ''}" />
          </div>
          <div>
            <label class="field-label" for="met-height">Estatura (cm)</label>
            <input type="number" id="met-height" class="input-field" step="1" min="100" max="250" placeholder="Opcional" value="${metrics.height_cm ?? ''}" />
          </div>
        </div>

        <div>
          <label class="field-label" for="met-goal">Objetivo personal</label>
          <input type="text" id="met-goal" class="input-field" maxlength="120" placeholder="Ej. Ganar fuerza y mantener 4 días/semana" value="${escapeAttr(metrics.goal || '')}" />
        </div>

        <button type="submit" id="btn-save-metrics" class="btn-secondary btn-block">
          Guardar medidas privadas
        </button>
      </form>
    </div>
  `;
}

function buildPrivacyPanel(u) {
  const p = u.privacy || {};
  const n = u.notif_prefs || {};

  const privacyRows = [
    ['profile_public', 'Perfil visible en comunidad y ranking global', 'Desactivado por defecto. Si está apagado, solo tus amigos pueden ver lo que compartas.'],
    ['allow_friend_requests', 'Permitir solicitudes de amistad', 'Permite que otros usuarios te agreguen buscando tu nombre.'],
    ['show_stats', 'Compartir estadísticas generales', 'Muestra sesiones totales, series y atributos en tu perfil compartido.'],
    ['show_prs', 'Compartir récords personales (PRs)', 'Permite ver y comparar tus PRs en perfiles compartidos.'],
    ['show_streaks', 'Compartir racha semanal', 'Muestra tus semanas consecutivas de constancia.'],
    ['show_achievements', 'Compartir logros e insignias', 'Muestra tus medallas destacadas y logros.'],
    ['share_workouts_feed', 'Publicar entrenamientos en Actividad', 'Crea publicación automática real al terminar una sesión.'],
    ['share_prs_feed', 'Publicar nuevos PRs en Actividad', 'Anuncia automáticamente tus nuevos récords personales.'],
    ['share_ranks_feed', 'Publicar subidas de rango en Actividad', 'Comparte cuando asciendes de rango RPG.'],
    ['share_streaks_feed', 'Publicar hitos de racha en Actividad', 'Comparte semanas consecutivas cumplidas.'],
    ['share_achievements_feed', 'Publicar logros en Actividad', 'Comparte logros desbloqueados.']
  ];

  const notifRows = [
    ['friend_requests', 'Solicitudes de amistad'],
    ['reactions', 'Nuevas reacciones en tus publicaciones'],
    ['comments', 'Comentarios en tus publicaciones'],
    ['friend_prs', 'Récords personales de amigos'],
    ['rank_ups', 'Subidas de rango'],
    ['achievements', 'Logros desbloqueados'],
    ['streaks', 'Rachas semanales completadas'],
    ['challenges', 'Desafíos entre amigos'],
    ['seasons', 'Inicio y cierre de temporadas'],
    ['weekly_summary', 'Resúmenes semanales']
  ];

  return `
    <form id="form-privacy" class="grid-2">
      <div class="card">
        <div class="section-heading" style="margin-bottom:8px;">Privacidad del perfil y feed</div>
        ${privacyRows.map(([key, label, desc]) => `
          <div class="toggle-row">
            <div>
              <div class="text-sm font-bold">${label}</div>
              <div class="text-xs muted">${desc}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-priv-key="${key}" ${p[key] ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>
        `).join('')}
      </div>

      <div class="stack-md">
        <div class="card">
          <div class="section-heading" style="margin-bottom:8px;">Preferencias de notificaciones</div>
          ${notifRows.map(([key, label]) => `
            <div class="toggle-row">
              <span class="text-sm font-bold">${label}</span>
              <label class="switch">
                <input type="checkbox" data-notif-key="${key}" ${n[key] !== false ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
          `).join('')}
        </div>

        <button type="submit" id="btn-save-privacy" class="btn-primary btn-block">
          Guardar privacidad y notificaciones
        </button>
      </div>
    </form>
  `;
}

function buildSecurityPanel() {
  const sessionsHTML = !state.sessionsLoaded
    ? `<p class="text-sm muted">Cargando sesiones activas desde el servidor...</p>`
    : (state.sessionsList.length
        ? state.sessionsList.map((s) => `
            <div class="session-item">
              <div style="min-width:0;">
                <div class="row-center" style="flex-wrap:wrap;">
                  <strong class="text-sm">${escapeHtml(s.device_label || 'Dispositivo')}</strong>
                  ${s.is_current ? '<span class="tag-pill tag-pill-success">Sesión actual</span>' : ''}
                </div>
                <div class="text-xs muted" style="margin-top:4px;">
                  Iniciada: ${formatFullDate(s.created_at)} · Expira: ${formatShortDate(s.expires_at)}
                </div>
              </div>
              ${s.is_current
                ? ''
                : `<button type="button" class="btn-danger btn-sm" data-revoke-session="${escapeAttr(s.session_id)}">Cerrar</button>`}
            </div>
          `).join('')
        : `<p class="text-sm muted">No se encontraron otras sesiones activas.</p>`);

  return `
    <div class="grid-2">
      <div class="card stack-md">
        <div class="row-between">
          <span class="section-heading">Sesiones activas (máx. 30 días)</span>
          <button type="button" class="btn-ghost btn-sm" id="btn-reload-sessions">↻ Actualizar</button>
        </div>

        <div id="sessions-list" class="stack-sm">${sessionsHTML}</div>

        <div class="stack-sm" style="padding-top:8px;border-top:1px solid var(--border);">
          <button type="button" id="btn-logout-current" class="btn-secondary btn-block">
            Cerrar sesión en este dispositivo
          </button>
          <button type="button" id="btn-logout-all" class="btn-danger btn-block">
            Cerrar TODAS las sesiones activas
          </button>
        </div>
      </div>

      <div class="stack-md">
        <form id="form-change-password" class="card stack-sm">
          <span class="section-heading">Cambiar contraseña</span>
          <p class="text-xs muted">Al cambiarla se cerrarán automáticamente las demás sesiones abiertas.</p>
          <div>
            <label class="field-label" for="pwd-current">Contraseña actual</label>
            <input type="password" id="pwd-current" class="input-field" autocomplete="current-password" required />
          </div>
          <div>
            <label class="field-label" for="pwd-new">Nueva contraseña</label>
            <input type="password" id="pwd-new" class="input-field" minlength="8" maxlength="72" placeholder="Mín. 8 caracteres, letra y número" autocomplete="new-password" required />
          </div>
          <button type="submit" id="btn-change-pwd" class="btn-primary btn-block">Actualizar contraseña</button>
        </form>

        <form id="form-regen-recovery" class="card stack-sm">
          <span class="section-heading">Regenerar código de recuperación</span>
          <p class="text-xs muted">Invalida tu código anterior y genera uno nuevo de un solo uso.</p>
          <div>
            <label class="field-label" for="regen-pwd">Confirma tu contraseña actual</label>
            <input type="password" id="regen-pwd" class="input-field" autocomplete="current-password" required />
          </div>
          <button type="submit" id="btn-regen-code" class="btn-secondary btn-block">Generar nuevo código</button>
        </form>
      </div>
    </div>
  `;
}

function bindProfileEventsOnce(container) {
  if (container.dataset.bound === '1') return;
  container.dataset.bound = '1';

  container.addEventListener('click', async (e) => {
    if (await handleRPGProfileClick(e.target, state)) return;
    if (await handleMotivationClick(e.target)) return;

    const tabBtn = e.target.closest('[data-profile-tab]');
    if (tabBtn) {
      state.profileSubtab = tabBtn.dataset.profileTab;
      renderProfileView();
      return;
    }

    const avBtn = e.target.closest('[data-pick-avatar]');
    if (avBtn) {
      const hidden = container.querySelector('#prof-avatar');
      if (hidden) hidden.value = avBtn.dataset.pickAvatar;
      container.querySelectorAll('[data-pick-avatar]').forEach((b) => {
        b.classList.toggle('active', b === avBtn);
      });
      return;
    }

    if (e.target.closest('#btn-reload-sessions')) {
      await loadSessionsList();
      return;
    }

    const revokeBtn = e.target.closest('[data-revoke-session]');
    if (revokeBtn) {
      const sid = revokeBtn.dataset.revokeSession;
      setBtnLoading(revokeBtn, true, '...');
      const res = await api.revokeSession(sid);
      if (res.ok) {
        showToast('Sesión cerrada remotamente.', 'success');
        await loadSessionsList();
      } else {
        showToast(res.error || 'No se pudo cerrar esa sesión.', 'error');
        setBtnLoading(revokeBtn, false, 'Cerrar');
      }
      return;
    }

    if (e.target.closest('#btn-logout-current')) {
      await handleManualLogout();
      return;
    }

    if (e.target.closest('#btn-logout-all')) {
      if (!window.confirm('¿Cerrar sesión en TODOS tus dispositivos (incluido este)?')) return;
      const btn = e.target.closest('#btn-logout-all');
      setBtnLoading(btn, true, 'Cerrando sesiones...');
      const res = await api.logoutAll();
      if (res.ok) {
        clearAllSessionState();
        showAuthScreen('login');
        showAuthAlert('Se cerraron todas tus sesiones activas.', 'success');
      } else {
        setBtnLoading(btn, false, 'Cerrar TODAS las sesiones activas');
        showToast(res.error || 'Error al cerrar sesiones.', 'error');
      }
    }
  });

  container.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (await handleMotivationSubmit(e.target)) return;

    if (e.target.id === 'form-profile-character') {
      const btn = container.querySelector('#btn-save-character');
      setBtnLoading(btn, true, 'Guardando...');
      const res = await api.updateMyProfile({
        avatar: container.querySelector('#prof-avatar')?.value,
        display_name: container.querySelector('#prof-display')?.value.trim(),
        bio: container.querySelector('#prof-bio')?.value.trim(),
        weekly_goal: Number(container.querySelector('#prof-goal')?.value),
        timezone: container.querySelector('#prof-tz')?.value.trim()
      });
      setBtnLoading(btn, false, 'Guardar cambios del personaje');

      if (!res.ok) {
        showToast(res.error || 'No se pudo actualizar el perfil.', 'error');
        return;
      }
      state.user = res.user;
      updateShellChrome();
      syncMotivationData({ silent: true });
      showToast('Ficha de personaje actualizada.', 'success');
      return;
    }

    if (e.target.id === 'form-body-metrics') {
      const btn = container.querySelector('#btn-save-metrics');
      setBtnLoading(btn, true, 'Guardando...');
      const w = container.querySelector('#met-weight')?.value;
      const h = container.querySelector('#met-height')?.value;
      const goal = container.querySelector('#met-goal')?.value.trim();

      const res = await api.updateBodyMetrics({
        weight_kg: w === '' ? null : Number(w),
        height_cm: h === '' ? null : Number(h),
        goal
      });
      setBtnLoading(btn, false, 'Guardar medidas privadas');

      if (!res.ok) {
        showToast(res.error || 'Error al guardar medidas.', 'error');
        return;
      }
      state.user = res.user;
      showToast('Medidas privadas actualizadas.', 'success');
      return;
    }

    if (e.target.id === 'form-privacy') {
      const btn = container.querySelector('#btn-save-privacy');
      const privacy = {};
      const notif_prefs = {};
      container.querySelectorAll('[data-priv-key]').forEach((el) => { privacy[el.dataset.privKey] = el.checked; });
      container.querySelectorAll('[data-notif-key]').forEach((el) => { notif_prefs[el.dataset.notifKey] = el.checked; });

      setBtnLoading(btn, true, 'Guardando...');
      const res = await api.updatePrivacy(privacy, notif_prefs);
      setBtnLoading(btn, false, 'Guardar privacidad y notificaciones');

      if (!res.ok) {
        showToast(res.error || 'No se pudo guardar la privacidad.', 'error');
        return;
      }
      state.user = res.user;
      showToast('Preferencias de privacidad guardadas.', 'success');
      return;
    }

    if (e.target.id === 'form-change-password') {
      const currentPwd = container.querySelector('#pwd-current')?.value || '';
      const newPwd = container.querySelector('#pwd-new')?.value || '';
      const btn = container.querySelector('#btn-change-pwd');

      if (newPwd.length < 8 || !/[A-Za-z]/.test(newPwd) || !/[0-9]/.test(newPwd)) {
        showToast('La nueva contraseña requiere mínimo 8 caracteres, letra y número.', 'warning');
        return;
      }

      setBtnLoading(btn, true, 'Actualizando...');
      const res = await api.changePassword(currentPwd, newPwd);
      setBtnLoading(btn, false, 'Actualizar contraseña');

      if (!res.ok) {
        showToast(res.error || 'No se pudo cambiar la contraseña.', 'error');
        return;
      }
      e.target.reset();
      showToast(res.message || 'Contraseña actualizada.', 'success');
      await loadSessionsList();
      return;
    }

    if (e.target.id === 'form-regen-recovery') {
      const pwd = container.querySelector('#regen-pwd')?.value || '';
      const btn = container.querySelector('#btn-regen-code');

      setBtnLoading(btn, true, 'Generando...');
      const res = await api.regenerateRecoveryCode(pwd);
      setBtnLoading(btn, false, 'Generar nuevo código');

      if (!res.ok) {
        showToast(res.error || 'Contraseña incorrecta.', 'error');
        return;
      }
      e.target.reset();
      openRecoveryModal(res.recovery_code, () => {
        showToast('Nuevo código de recuperación activo.', 'success');
      });
    }
  });
}

async function loadSessionsList() {
  const res = await api.getSessions();
  if (res.ok) {
    state.sessionsList = res.sessions || [];
    state.sessionsLoaded = true;
    if (state.activeView === 'profile' && state.profileSubtab === 'security') {
      renderProfileView();
    }
  } else if (res.error) {
    showToast(res.error, 'warning');
  }
}

async function handleManualLogout() {
  await api.logout();
  clearAllSessionState();
  showAuthScreen('login');
  showAuthAlert('Sesión cerrada correctamente.', 'success');
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function setBtnLoading(btn, isLoading, text) {
  if (!btn) return;
  btn.disabled = isLoading;
  btn.textContent = text;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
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

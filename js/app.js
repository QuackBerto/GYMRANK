/**
 * Controlador principal de GymRank PWA
 */

import { EJERCICIOS, GRUPOS_MUSCULARES, calcularResumenUsuario } from './ranks.js';
import {
  openDB,
  getCacheGrupo,
  getHistorialUsuario,
  getRutinasUsuario,
  saveRutina,
  deleteRutina,
  countColaPendientes,
  exportBackupJSON,
  importBackupJSON,
  clearAllLocalData
} from './db.js';
import {
  isApiConfigured,
  getAuth,
  clearAuth,
  loginUsuario,
  syncGrupo,
  actualizarPerfilOfflineFirst,
  eliminarSesionOfflineFirst,
  initAutoSync
} from './api.js';
import {
  initWorkoutModule,
  loadActiveWorkoutFromDB,
  startEmptyWorkout,
  startWorkoutFromRoutine,
  renderWorkoutView,
  updateHeaderLivePill,
  stopAllTimers
} from './workout.js';
import {
  renderHomeView,
  renderRankingView,
  renderHistoryView,
  renderProfileView
} from './views.js';

const TAB_TITLES = {
  home: 'Inicio',
  workout: 'Entrenar',
  ranking: 'Ranking del Grupo',
  history: 'Historial',
  profile: 'Mi Perfil'
};

const state = {
  auth: null,
  cache: { usuarios: [], prs: [], historial_reciente: [], lastSync: null },
  myHistory: [],
  routines: [],
  pendingCount: 0,
  activeTab: 'home',
  syncStatus: 'idle'
};

let selectedLoginUser = null;
let enteredPin = '';
let isVerifyingPin = false;

let pickerCallback = null;
let pickerFilterGroup = 'todos';

let editingRoutine = null;

/* ==========================================================================
   1. ARRANQUE DE LA APLICACIÓN (OFFLINE-FIRST)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initApp().catch((err) => {
    console.error('Error crítico al iniciar:', err);
    const status = document.getElementById('splash-status');
    if (status) status.textContent = 'Error al cargar base de datos local.';
  });
});

async function initApp() {
  registerServiceWorker();
  await openDB();

  bindGlobalNavigation();
  bindAuthEvents();
  bindModalEvents();

  initWorkoutModule({
    getState: () => state,
    onDataChanged: refreshLocalAndRender,
    openExercisePicker,
    openRoutineEditor,
    openSummaryModal,
    showToast,
    navigateTo
  });

  state.auth = getAuth();
  state.cache = await getCacheGrupo();
  state.pendingCount = await countColaPendientes();

  initAutoSync(async (result) => {
    await refreshLocalAndRender();
    showToast(`Se sincronizaron ${result.sent} cambio(s) pendiente(s).`, 'success');
  });

  window.addEventListener('online', () => updateSyncBadge());
  window.addEventListener('offline', () => updateSyncBadge());

  if (!state.auth) {
    if (!state.cache.usuarios.length) {
      setSplashStatus('Conectando con el grupo...');
      const res = await syncGrupo();
      state.cache = res.data;
    }

    showAuthScreen();
    hideSplash();

    if (navigator.onLine && isApiConfigured()) {
      syncGrupo().then((res) => {
        if (res.ok) {
          state.cache = res.data;
          if (!selectedLoginUser) renderAuthUserGrid();
        }
      });
    }
    return;
  }

  await enterAuthenticatedApp();
  hideSplash();
  syncNow({ silent: true, incluirHistorial: true });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch((err) => {
    console.warn('Service Worker no registrado:', err);
  });
}

function setSplashStatus(text) {
  const el = document.getElementById('splash-status');
  if (el) el.textContent = text;
}

function hideSplash() {
  const el = document.getElementById('splash-loader');
  if (el) el.classList.add('hidden');
}

/* ==========================================================================
   2. FLUJO DE AUTENTICACIÓN (SELECTOR DE PERFIL + TECLADO PIN)
   ========================================================================== */

function showAuthScreen() {
  document.getElementById('app-shell')?.classList.add('hidden');
  document.getElementById('auth-screen')?.classList.remove('hidden');

  selectedLoginUser = null;
  enteredPin = '';
  document.getElementById('auth-pin-panel')?.classList.add('hidden');
  document.getElementById('auth-user-list')?.classList.remove('hidden');
  hideAuthError();

  const subtitle = document.getElementById('auth-subtitle');
  if (subtitle) {
    subtitle.textContent = isApiConfigured()
      ? 'Elige tu perfil e ingresa tu PIN'
      : 'Modo prueba local (cualquier PIN de 4 dígitos)';
  }

  renderAuthUserGrid();
}

function renderAuthUserGrid() {
  const grid = document.getElementById('auth-user-list');
  if (!grid) return;

  const usuarios = state.cache.usuarios || [];
  if (!usuarios.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        No se encontraron usuarios. Verifica tu conexión y la URL de <code>js/config.js</code>.
      </div>
    `;
    return;
  }

  grid.innerHTML = usuarios.map((u) => `
    <button type="button" class="auth-user-card" data-login-user="${escapeAttr(u.user_id)}">
      <div class="avatar-lg">${escapeHtml(u.avatar || '🏋️')}</div>
      <div class="user-name">${escapeHtml(u.nombre)}</div>
      <span class="text-xs muted">${escapeHtml(u.rango || 'Hierro I')}</span>
    </button>
  `).join('');
}

function bindAuthEvents() {
  const userGrid = document.getElementById('auth-user-list');
  userGrid?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-login-user]');
    if (!card) return;

    const uid = card.dataset.loginUser;
    const found = (state.cache.usuarios || []).find((u) => u.user_id === uid);
    if (!found) return;

    selectedLoginUser = found;
    enteredPin = '';
    hideAuthError();
    updatePinDots();

    document.getElementById('pin-user-avatar').textContent = found.avatar || '🏋️';
    document.getElementById('pin-user-name').textContent = found.nombre;
    document.getElementById('auth-user-list').classList.add('hidden');
    document.getElementById('auth-pin-panel').classList.remove('hidden');
  });

  document.getElementById('btn-change-user')?.addEventListener('click', () => {
    selectedLoginUser = null;
    enteredPin = '';
    hideAuthError();
    document.getElementById('auth-pin-panel').classList.add('hidden');
    document.getElementById('auth-user-list').classList.remove('hidden');
  });

  document.getElementById('pin-keypad')?.addEventListener('click', async (e) => {
    const keyBtn = e.target.closest('[data-key]');
    if (!keyBtn || !selectedLoginUser || isVerifyingPin) return;

    const key = keyBtn.dataset.key;
    hideAuthError();

    if (key === 'clear') {
      enteredPin = '';
    } else if (key === 'back') {
      enteredPin = enteredPin.slice(0, -1);
    } else if (/^\d$/.test(key) && enteredPin.length < 4) {
      enteredPin += key;
    }

    updatePinDots();

    if (enteredPin.length === 4) {
      await submitPinLogin();
    }
  });

  document.getElementById('btn-auth-refresh')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-auth-refresh');
    if (btn) btn.textContent = 'Actualizando...';
    const res = await syncGrupo();
    state.cache = res.data;
    renderAuthUserGrid();
    if (btn) btn.textContent = '↻ Actualizar lista del grupo';
    showToast(res.ok ? 'Lista del grupo actualizada.' : 'Sin conexión; usando caché local.', res.ok ? 'success' : 'warning');
  });
}

async function submitPinLogin() {
  isVerifyingPin = true;
  try {
    const res = await loginUsuario(selectedLoginUser.user_id, enteredPin);
    if (!res.ok) {
      showAuthError(res.error || 'PIN incorrecto.');
      triggerPinShake();
      enteredPin = '';
      updatePinDots();
      return;
    }

    state.auth = getAuth();
    await enterAuthenticatedApp();
    syncNow({ silent: true, incluirHistorial: true });
    showToast(`¡Bienvenido, ${selectedLoginUser.nombre}!`, 'success');
  } catch (err) {
    showAuthError(err.message || 'No se pudo validar el PIN. Revisa tu conexión.');
    enteredPin = '';
    updatePinDots();
  } finally {
    isVerifyingPin = false;
  }
}

function updatePinDots() {
  const dots = document.querySelectorAll('#pin-dots .pin-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('filled', i < enteredPin.length);
  });
}

function triggerPinShake() {
  const el = document.getElementById('pin-dots');
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideAuthError() {
  document.getElementById('auth-error')?.classList.add('hidden');
}

/* ==========================================================================
   3. APLICACIÓN AUTENTICADA, NAVEGACIÓN Y SINCRONIZACIÓN
   ========================================================================== */

async function enterAuthenticatedApp() {
  document.getElementById('auth-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('hidden');

  await loadActiveWorkoutFromDB();
  await refreshLocalAndRender();
}

async function refreshLocalAndRender() {
  if (!state.auth) return;

  const [cache, history, routines, pendingCount] = await Promise.all([
    getCacheGrupo(),
    getHistorialUsuario(state.auth.user_id, 150),
    getRutinasUsuario(state.auth.user_id),
    countColaPendientes()
  ]);

  state.cache = cache;
  state.myHistory = history;
  state.routines = routines;
  state.pendingCount = pendingCount;

  updateHeaderInfo();
  updateSyncBadge();
  renderActiveTab();
}

function bindGlobalNavigation() {
  document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.tab);
    });
  });

  document.getElementById('active-workout-pill')?.addEventListener('click', () => {
    navigateTo('workout');
  });

  document.getElementById('sync-badge')?.addEventListener('click', () => {
    syncNow({ silent: false, incluirHistorial: true });
  });
}

export function navigateTo(tabName) {
  if (!TAB_TITLES[tabName]) return;
  state.activeTab = tabName;

  document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${tabName}`);
  });

  const main = document.getElementById('main-content');
  if (main) main.scrollTop = 0;

  updateHeaderInfo();
  updateHeaderLivePill();
  renderActiveTab();
}

function renderActiveTab() {
  const ctx = buildViewContext();

  switch (state.activeTab) {
    case 'home':
      renderHomeView(ctx);
      break;
    case 'workout':
      renderWorkoutView();
      break;
    case 'ranking':
      renderRankingView(ctx);
      break;
    case 'history':
      renderHistoryView(ctx);
      break;
    case 'profile':
      renderProfileView(ctx);
      break;
  }
}

function buildViewContext() {
  const currentUser = getCurrentUser();
  const bw = Number(currentUser?.peso_kg) || 75;
  const sexo = currentUser?.sexo || 'M';
  const myPRs = (state.cache.prs || []).filter((p) => p.user_id === state.auth?.user_id);
  const mySummary = calcularResumenUsuario(myPRs, bw, sexo);

  return {
    state,
    currentUser,
    myPRs,
    mySummary,
    actions: {
      navigateTo,
      startEmptyWorkout,
      startWorkoutFromRoutine,
      openRoutineEditor,
      openGenericModal,
      closeModal,
      showToast,
      syncNow,
      refreshLocalAndRender,
      updateProfile,
      deleteSession,
      logout,
      exportBackup,
      importBackup,
      resetLocalData
    }
  };
}

function getCurrentUser() {
  if (!state.auth) return null;
  return (state.cache.usuarios || []).find((u) => u.user_id === state.auth.user_id) || {
    user_id: state.auth.user_id,
    nombre: state.auth.user_id,
    avatar: '🏋️',
    sexo: 'M',
    peso_kg: 75,
    puntaje_total: 0,
    rango: 'Hierro I',
    racha_semanal: 0
  };
}

function updateHeaderInfo() {
  const user = getCurrentUser();
  const avatarEl = document.getElementById('header-avatar');
  const titleEl = document.getElementById('header-title');
  const subEl = document.getElementById('header-subtitle');

  if (avatarEl && user) avatarEl.textContent = user.avatar || '🏋️';
  if (titleEl) titleEl.textContent = TAB_TITLES[state.activeTab] || 'GymRank';
  if (subEl && user) {
    subEl.textContent = `${user.nombre} · ${user.rango || 'Hierro I'}`;
  }
}

async function syncNow({ silent = false, incluirHistorial = false } = {}) {
  if (!isApiConfigured()) {
    updateSyncBadge();
    if (!silent) showToast('Modo local activo: pega tu URL /exec en js/config.js para sincronizar.', 'warning');
    return;
  }

  state.syncStatus = 'syncing';
  updateSyncBadge();

  const res = await syncGrupo({
    incluirHistorialUserId: incluirHistorial ? state.auth?.user_id : null
  });

  state.pendingCount = res.pendingCount || 0;

  if (res.ok) {
    state.syncStatus = state.pendingCount > 0 ? 'pending' : 'idle';
    await refreshLocalAndRender();
    if (!silent) showToast('Datos del grupo sincronizados.', 'success');
  } else if (res.offline) {
    state.syncStatus = 'offline';
    updateSyncBadge();
    if (!silent) showToast('Sin internet. Tus cambios se guardan en el celular.', 'warning');
  } else {
    state.syncStatus = 'error';
    updateSyncBadge();
    if (!silent) showToast(`Error al sincronizar: ${res.error || 'intenta más tarde'}`, 'error');
  }
}

function updateSyncBadge() {
  const badge = document.getElementById('sync-badge');
  const text = document.getElementById('sync-badge-text');
  if (!badge || !text) return;

  badge.classList.remove('syncing', 'pending', 'offline', 'error');

  if (!isApiConfigured()) {
    badge.classList.add('pending');
    text.textContent = 'Local';
    return;
  }

  if (state.syncStatus === 'syncing') {
    badge.classList.add('syncing');
    text.textContent = 'Sync...';
    return;
  }

  if (!navigator.onLine) {
    badge.classList.add('offline');
    text.textContent = state.pendingCount > 0 ? `Offline (${state.pendingCount})` : 'Offline';
    return;
  }

  if (state.pendingCount > 0) {
    badge.classList.add('pending');
    text.textContent = `Cola (${state.pendingCount})`;
    return;
  }

  if (state.syncStatus === 'error') {
    badge.classList.add('error');
    text.textContent = 'Reintentar';
    return;
  }

  text.textContent = 'Al día';
}

/* ==========================================================================
   4. ACCIONES DE PERFIL, HISTORIAL Y RESPALDOS
   ========================================================================== */

async function updateProfile(campos) {
  const user = getCurrentUser();
  const nuevoPeso = campos.peso_kg !== undefined ? Number(campos.peso_kg) : Number(user.peso_kg);
  const nuevoSexo = campos.sexo !== undefined ? String(campos.sexo).toUpperCase() : user.sexo;

  const myPRs = (state.cache.prs || []).filter((p) => p.user_id === state.auth.user_id);
  const resumen = calcularResumenUsuario(myPRs, nuevoPeso, nuevoSexo);

  await actualizarPerfilOfflineFirst({
    ...campos,
    peso_kg: nuevoPeso,
    sexo: nuevoSexo,
    puntaje_total: resumen.puntaje_total,
    rango: resumen.rango
  });

  await refreshLocalAndRender();
  showToast('Perfil actualizado.', 'success');
}

async function deleteSession(sessionId) {
  await eliminarSesionOfflineFirst(sessionId);
  await refreshLocalAndRender();
  showToast('Sesión eliminada.', 'warning');
}

function logout() {
  stopAllTimers();
  clearAuth();
  state.auth = null;
  state.myHistory = [];
  state.routines = [];
  showAuthScreen();
}

async function exportBackup() {
  const json = await exportBackupJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gymrank-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Respaldo JSON descargado.', 'success');
}

async function importBackup(file) {
  const text = await file.text();
  const res = await importBackupJSON(text);
  await refreshLocalAndRender();
  showToast(`Importado: ${res.historial} sesiones y ${res.rutinas} rutinas.`, 'success');
}

async function resetLocalData() {
  stopAllTimers();
  await clearAllLocalData();
  clearAuth();
  window.location.reload();
}

/* ==========================================================================
   5. MODALES (SELECTOR DE EJERCICIOS, EDITOR DE RUTINAS, RESUMEN, GENÉRICO)
   ========================================================================== */

function bindModalEvents() {
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }

    if (e.target.classList.contains('modal-overlay')) {
      closeModal(e.target.id);
    }
  });

  document.getElementById('exercise-search-input')?.addEventListener('input', renderExercisePickerList);

  document.getElementById('exercise-group-filters')?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-group]');
    if (!chip) return;
    pickerFilterGroup = chip.dataset.group;
    renderExerciseGroupFilters();
    renderExercisePickerList();
  });

  document.getElementById('exercise-picker-list')?.addEventListener('click', (e) => {
    const item = e.target.closest('[data-pick-ex]');
    if (!item) return;
    const ejId = item.dataset.pickEx;
    const cb = pickerCallback;
    closeModal('modal-exercise-picker');
    if (typeof cb === 'function') cb(ejId);
  });

  document.getElementById('btn-routine-add-ex')?.addEventListener('click', () => {
    openExercisePicker({
      title: 'Agregar ejercicio a la rutina',
      onSelect: (ejId) => {
        if (!editingRoutine) return;
        editingRoutine.ejercicios.push(ejId);
        renderRoutineEditorExercises();
      }
    });
  });

  document.getElementById('routine-exercises-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rut-action]');
    if (!btn || !editingRoutine) return;

    const idx = Number(btn.dataset.idx);
    const act = btn.dataset.rutAction;

    if (act === 'remove') {
      editingRoutine.ejercicios.splice(idx, 1);
    } else if (act === 'up' && idx > 0) {
      [editingRoutine.ejercicios[idx - 1], editingRoutine.ejercicios[idx]] =
        [editingRoutine.ejercicios[idx], editingRoutine.ejercicios[idx - 1]];
    }
    renderRoutineEditorExercises();
  });

  document.getElementById('btn-routine-save')?.addEventListener('click', async () => {
    if (!editingRoutine || !state.auth) return;
    const nameInput = document.getElementById('routine-name-input');
    const nombre = (nameInput?.value || '').trim();

    if (!nombre) {
      showToast('Ponle un nombre a tu rutina.', 'warning');
      return;
    }
    if (!editingRoutine.ejercicios.length) {
      showToast('Agrega al menos un ejercicio.', 'warning');
      return;
    }

    await saveRutina({
      rutina_id: editingRoutine.rutina_id,
      user_id: state.auth.user_id,
      nombre,
      ejercicios: editingRoutine.ejercicios
    });

    closeModal('modal-routine-editor');
    await refreshLocalAndRender();
    showToast('Rutina guardada.', 'success');
  });

  document.getElementById('btn-routine-delete')?.addEventListener('click', async () => {
    if (!editingRoutine?.rutina_id) return;
    const ok = window.confirm(`¿Eliminar la rutina "${editingRoutine.nombre}"?`);
    if (!ok) return;

    await deleteRutina(editingRoutine.rutina_id);
    closeModal('modal-routine-editor');
    await refreshLocalAndRender();
    showToast('Rutina eliminada.', 'warning');
  });
}

export function openExercisePicker({ title = 'Agregar ejercicio', onSelect }) {
  pickerCallback = onSelect;
  pickerFilterGroup = 'todos';

  const titleEl = document.getElementById('picker-title');
  const searchEl = document.getElementById('exercise-search-input');
  if (titleEl) titleEl.textContent = title;
  if (searchEl) searchEl.value = '';

  renderExerciseGroupFilters();
  renderExercisePickerList();
  openModal('modal-exercise-picker');
}

function renderExerciseGroupFilters() {
  const wrap = document.getElementById('exercise-group-filters');
  if (!wrap) return;

  const grupos = [{ id: 'todos', nombre: 'Todos' }, ...GRUPOS_MUSCULARES];
  wrap.innerHTML = grupos.map((g) => `
    <button
      type="button"
      class="filter-chip ${pickerFilterGroup === g.id ? 'active' : ''}"
      data-group="${g.id}"
    >${escapeHtml(g.nombre)}</button>
  `).join('');
}

function renderExercisePickerList() {
  const list = document.getElementById('exercise-picker-list');
  const search = (document.getElementById('exercise-search-input')?.value || '').trim().toLowerCase();
  if (!list) return;

  const filtered = EJERCICIOS.filter((ej) => {
    const matchGroup = pickerFilterGroup === 'todos' || ej.grupo === pickerFilterGroup;
    const matchText = !search || ej.nombre.toLowerCase().includes(search) || ej.grupo.includes(search);
    return matchGroup && matchText;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No hay ejercicios que coincidan con "${escapeHtml(search)}".</div>`;
    return;
  }

  list.innerHTML = filtered.map((ej) => `
    <button type="button" class="picker-item" data-pick-ex="${ej.id}">
      <div>
        <div class="font-bold text-sm">${escapeHtml(ej.nombre)}</div>
        <div class="text-xs muted">${escapeHtml(ej.nota)}</div>
      </div>
      <span class="text-xs muted" style="text-transform:capitalize;">${escapeHtml(ej.grupo)}</span>
    </button>
  `).join('');
}

export function openRoutineEditor(rutina) {
  editingRoutine = rutina
    ? { ...rutina, ejercicios: [...(rutina.ejercicios || [])] }
    : { rutina_id: null, nombre: '', ejercicios: [] };

  document.getElementById('routine-editor-title').textContent = rutina ? 'Editar rutina' : 'Nueva rutina';
  document.getElementById('routine-name-input').value = editingRoutine.nombre;
  document.getElementById('btn-routine-delete').classList.toggle('hidden', !rutina);

  renderRoutineEditorExercises();
  openModal('modal-routine-editor');
}

function renderRoutineEditorExercises() {
  const list = document.getElementById('routine-exercises-list');
  if (!list || !editingRoutine) return;

  if (!editingRoutine.ejercicios.length) {
    list.innerHTML = `<div class="empty-state">Aún no hay ejercicios. Toca <strong>+ Agregar</strong> arriba.</div>`;
    return;
  }

  list.innerHTML = editingRoutine.ejercicios.map((ejId, idx) => {
    const ej = EJERCICIOS.find((x) => x.id === ejId);
    return `
      <div class="card" style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span class="text-sm font-bold">${idx + 1}. ${escapeHtml(ej ? ej.nombre : ejId)}</span>
        <div style="display:flex;gap:6px;">
          ${idx > 0 ? `<button type="button" class="btn-icon" data-rut-action="up" data-idx="${idx}" aria-label="Subir">↑</button>` : ''}
          <button type="button" class="btn-icon" data-rut-action="remove" data-idx="${idx}" aria-label="Quitar">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

export function openSummaryModal(html) {
  const content = document.getElementById('session-summary-content');
  if (content) content.innerHTML = html;
  openModal('modal-session-summary');
}

export function openGenericModal({ title, bodyHTML, footerHTML = '', onBind = null }) {
  const titleEl = document.getElementById('modal-generic-title');
  const bodyEl = document.getElementById('modal-generic-body');
  const footerEl = document.getElementById('modal-generic-footer');

  if (titleEl) titleEl.textContent = title || 'Detalle';
  if (bodyEl) bodyEl.innerHTML = bodyHTML || '';

  if (footerEl) {
    footerEl.innerHTML = footerHTML;
    footerEl.classList.toggle('hidden', !footerHTML);
  }

  openModal('modal-generic');
  if (typeof onBind === 'function') {
    onBind({ bodyEl, footerEl, close: () => closeModal('modal-generic') });
  }
}

export function openModal(modalId) {
  document.getElementById(modalId)?.classList.remove('hidden');
}

export function closeModal(modalId) {
  document.getElementById(modalId)?.classList.add('hidden');
}

/* ==========================================================================
   6. NOTIFICACIONES TOAST Y ESCAPE HTML
   ========================================================================== */

export function showToast(message, type = 'success') {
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
  }, 2900);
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

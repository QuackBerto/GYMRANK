/**
 * ============================================================================
 * GYM RPG — CLIENTE HTTP COMPLETO (ETAPAS 2 A 10 UNIFICADAS)
 * ============================================================================
 */

import { CONFIG } from './config.js';

let onUnauthorizedCallback = null;

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

export function getToken() {
  return (
    localStorage.getItem(CONFIG.TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(CONFIG.TOKEN_STORAGE_KEY) ||
    null
  );
}

export function saveToken(token, remember = true) {
  clearToken();
  if (!token) return;
  if (remember) {
    localStorage.setItem(CONFIG.TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.setItem(CONFIG.TOKEN_STORAGE_KEY, token);
  }
}

export function clearToken() {
  localStorage.removeItem(CONFIG.TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(CONFIG.TOKEN_STORAGE_KEY);
  localStorage.removeItem(CONFIG.USER_CACHE_KEY);
}

export function saveUserSnapshot(user) {
  try {
    if (user) localStorage.setItem(CONFIG.USER_CACHE_KEY, JSON.stringify(user));
  } catch (_) {}
}

export function getUserSnapshot() {
  try {
    const raw = localStorage.getItem(CONFIG.USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function detectDeviceLabel() {
  const ua = navigator.userAgent || '';
  let os = 'Equipo';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua)) os = 'iPad';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Mac OS X/i.test(ua)) os = 'Mac';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Navegador';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/FxiOS|Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  return `${os} · ${standalone ? 'App PWA' : browser}`;
}

export function detectTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City';
  } catch (_) {
    return 'America/Mexico_City';
  }
}

async function request(action, data = {}, { requireToken = true } = {}) {
  const payload = { action, ...data };

  if (requireToken) {
    const token = getToken();
    if (!token) {
      return { ok: false, code: 'NO_TOKEN', error: 'No hay sesión activa.' };
    }
    payload.token = token;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!res.ok) throw new Error(`Error del servidor (HTTP ${res.status})`);

    const json = await res.json();

    if (
      requireToken &&
      !json.ok &&
      ['UNAUTHORIZED', 'SESSION_REVOKED', 'SESSION_EXPIRED', 'ACCOUNT_SUSPENDED'].includes(json.code)
    ) {
      clearToken();
      if (typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback(json.error || 'Tu sesión expiró.');
      }
    }

    return json;
  } catch (err) {
    if (err.name === 'AbortError') {
      return { ok: false, code: 'TIMEOUT', error: 'El servidor tardó demasiado en responder.' };
    }
    if (!navigator.onLine) {
      return { ok: false, code: 'OFFLINE', error: 'Sin conexión a internet.' };
    }
    return { ok: false, code: 'NETWORK_ERROR', error: err.message || 'Error de conexión.' };
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  // --- Etapa 2: Autenticación, Sesiones y Privacidad ---
  ping: () => request('ping', {}, { requireToken: false }),

  register: async ({ username, display_name, password, remember = true }) => {
    const res = await request('register', {
      username,
      display_name,
      password,
      remember,
      timezone: detectTimezone(),
      device_label: detectDeviceLabel()
    }, { requireToken: false });
    if (res.ok && res.token) {
      saveToken(res.token, remember);
      saveUserSnapshot(res.user);
    }
    return res;
  },

  login: async ({ username, password, remember = true }) => {
    const res = await request('login', {
      username,
      password,
      remember,
      device_label: detectDeviceLabel()
    }, { requireToken: false });
    if (res.ok && res.token) {
      saveToken(res.token, remember);
      saveUserSnapshot(res.user);
    }
    return res;
  },

  recoverPassword: ({ username, recovery_code, new_password }) =>
    request('recover_password', { username, recovery_code, new_password }, { requireToken: false }),

  me: async () => {
    const res = await request('me');
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  logout: async () => {
    const res = await request('logout');
    clearToken();
    return res;
  },

  logoutAll: async () => {
    const res = await request('logout_all');
    if (res.ok) clearToken();
    return res;
  },

  getSessions: () => request('get_sessions'),
  revokeSession: (session_id) => request('revoke_session', { session_id }),
  changePassword: (current_password, new_password) =>
    request('change_password', { current_password, new_password }),
  regenerateRecoveryCode: (current_password) =>
    request('regenerate_recovery_code', { current_password }),

  updateMyProfile: async (fields) => {
    const res = await request('update_my_profile', fields);
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  updatePrivacy: async (privacy, notif_prefs) => {
    const res = await request('update_privacy', { privacy, notif_prefs });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  updateBodyMetrics: async (metrics) => {
    const res = await request('update_body_metrics', metrics);
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  // --- Etapa 3: Gimnasio ---
  getGymBundle: (limit = 100) => request('get_gym_bundle', { limit }),
  getWorkouts: (limit = 120) => request('get_workouts', { limit }),
  getPRs: () => request('get_prs'),
  saveRoutine: (routine) => request('save_routine', { routine }),
  duplicateRoutine: (routine_id) => request('duplicate_routine', { routine_id }),
  deleteRoutine: (routine_id) => request('delete_routine', { routine_id }),
  saveWorkout: async (workout) => {
    const res = await request('save_workout', { workout });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  deleteWorkout: (workout_id) => request('delete_workout', { workout_id }),

  // --- Etapa 4: Motor RPG ---
  getRPGProfile: async () => {
    const res = await request('get_rpg_profile');
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  equipTitle: async (title) => {
    const res = await request('equip_title', { title });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  equipFavoriteBadges: async (badges) => {
    const res = await request('equip_favorite_badges', { badges });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  // --- Etapa 5: Motivación ---
  getMotivationBundle: async () => {
    const res = await request('get_motivation_bundle');
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  claimMission: async (mission_id) => {
    const res = await request('claim_mission', { mission_id });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  updatePet: async ({ name, species, skin }) => {
    const res = await request('update_pet', { name, species, skin });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  // --- Etapa 6: Comunidad y Notificaciones ---
  searchUsers: (query) => request('search_users', { query }),
  getFriendsBundle: () => request('get_friends_bundle'),
  sendFriendRequest: (target_user_id) => request('send_friend_request', { target_user_id }),
  respondFriendRequest: (requester_user_id, decision) =>
    request('respond_friend_request', { requester_user_id, decision }),
  removeFriend: (target_user_id) => request('remove_friend', { target_user_id }),
  blockUser: (target_user_id) => request('block_user', { target_user_id }),
  unblockUser: (target_user_id) => request('unblock_user', { target_user_id }),
  getPublicProfile: (target_user_id) => request('get_public_profile', { target_user_id }),
  getActivityFeed: (scope = 'friends', limit = 40) => request('get_activity_feed', { scope, limit }),
  toggleReaction: (event_id, reaction) => request('toggle_reaction', { event_id, reaction }),
  addComment: (event_id, text) => request('add_comment', { event_id, text }),
  deleteComment: (event_id, comment_id) => request('delete_comment', { event_id, comment_id }),
  getNotifications: (limit = 60) => request('get_notifications', { limit }),
  markNotificationRead: (notif_id) => request('mark_notification_read', { notif_id }),
  markAllNotificationsRead: () => request('mark_all_notifications_read'),

  // --- Etapa 7: Competición ---
  getRankings: (category = 'xp_global', scope = 'friends') => request('get_rankings', { category, scope }),
  getChallenges: () => request('get_challenges'),
  createChallenge: (payload) => request('create_challenge', payload),
  respondChallenge: (challenge_id, decision) => request('respond_challenge', { challenge_id, decision }),
  claimChallengeReward: async (challenge_id) => {
    const res = await request('claim_challenge_reward', { challenge_id });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },
  getSeasonsBundle: (scope = 'friends') => request('get_seasons_bundle', { scope }),
  claimSeasonMilestone: async (milestone_id) => {
    const res = await request('claim_season_milestone', { milestone_id });
    if (res.ok && res.user) saveUserSnapshot(res.user);
    return res;
  },

  // --- Etapa 8: Entrenador IA ---
  getAIOverview: () => request('get_ai_overview'),
  aiChat: (message, history = []) => request('ai_chat', { message, history }),
  aiGenerateRoutine: (prefs) => request('ai_generate_routine', prefs),
  aiGenerateReport: (period = 'weekly') => request('ai_generate_report', { period }),

  // --- Etapa 9: Administración ---
  adminDashboard: () => request('admin_dashboard'),
  adminListUsers: (query = '', status = 'all') => request('admin_list_users', { query, status }),
  adminSetUserStatus: (target_user_id, status, reason = '') =>
    request('admin_set_user_status', { target_user_id, status, reason }),
  adminAdjustUserRPG: ({ target_user_id, xp_delta = 0, rank_id = '', reason = '' }) =>
    request('admin_adjust_user_rpg', { target_user_id, xp_delta, rank_id, reason }),
  adminCreateSeason: (name, weeks = 10) => request('admin_create_season', { name, weeks }),
  adminCloseSeason: () => request('admin_close_season'),
  adminDeleteFeedEvent: (event_id) => request('admin_delete_feed_event', { event_id }),
  adminSuspiciousActivity: () => request('admin_suspicious_activity'),
  adminAuditLogs: () => request('admin_audit_logs')
};

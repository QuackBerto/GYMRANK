export const CONFIG = {
  APP_NAME: 'Gym RPG',
  APP_VERSION: '3.0.0-final',

  // Endpoint de Google Apps Script publicado
  API_URL: 'https://script.google.com/macros/s/AKfycbyV1_JYAFoN5EsI_hi2snbkdJZOvd_p1HmA0HFTAn2Awz1_4dk9B7aF0iBX205KVbp-4A/exec',

  // Claves de sesión cliente (el token se valida siempre en backend contra su hash)
  TOKEN_STORAGE_KEY: 'gymrpg_session_token_v2',
  USER_CACHE_KEY: 'gymrpg_user_snapshot_v2',

  REQUEST_TIMEOUT_MS: 18000
};

export const RPG_RANKS = [
  { id: 'cobre',    name: 'Cobre',    icon: '🛡️', color: '#b87333', minXP: 0 },
  { id: 'bronce',   name: 'Bronce',   icon: '🥉', color: '#d97706', minXP: 600 },
  { id: 'plata',    name: 'Plata',    icon: '⚔️', color: '#cbd5e1', minXP: 1800 },
  { id: 'oro',      name: 'Oro',      icon: '🏅', color: '#facc15', minXP: 4200 },
  { id: 'platino',  name: 'Platino',  icon: '💠', color: '#22d3ee', minXP: 8000 },
  { id: 'diamante', name: 'Diamante', icon: '💎', color: '#818cf8', minXP: 14000 },
  { id: 'maestro',  name: 'Maestro',  icon: '🔱', color: '#c084fc', minXP: 23000 },
  { id: 'elite',    name: 'Élite',    icon: '🔥', color: '#fb7185', minXP: 36000 },
  { id: 'leyenda',  name: 'Leyenda',  icon: '👑', color: '#f59e0b', minXP: 55000 }
];

export const AVATAR_OPTIONS = [
  '⚔️', '🛡️', '🏋️', '🔥', '⚡', '🐺', '🦁', '🦍', '🐉', '🦅', '🦾', '👑'
];

export function getRankMeta(rankId) {
  return RPG_RANKS.find((r) => r.id === rankId) || RPG_RANKS[0];
}

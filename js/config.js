export const CONFIG = {
  APP_NAME: 'GymRank',
  APP_VERSION: '1.0.0',

  // Pega aquí la URL /exec de tu Google Apps Script publicado
  API_URL: 'https://script.google.com/macros/s/AKfycbyV1_JYAFoN5EsI_hi2snbkdJZOvd_p1HmA0HFTAn2Awz1_4dk9B7aF0iBX205KVbp-4A/exec',

  // Base de datos local IndexedDB
  DB_NAME: 'GymRankDB',
  DB_VERSION: 1,

  // Tiempos de descanso rápidos (en segundos)
  REST_PRESETS: [60, 90, 120, 180],

  // Límite de sesiones recientes que se traen en el sync inicial
  SYNC_HISTORIAL_LIMIT: 40,

  // Clave en localStorage para recordar sesión iniciada (user_id + pin)
  AUTH_STORAGE_KEY: 'gymrank_auth_v1'
};

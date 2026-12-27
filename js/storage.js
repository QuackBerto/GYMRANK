/**
 * ============================================================================
 * GYM RPG — CAPA OFFLINE EN INDEXEDDB (AISLADA POR USER_ID)
 * ============================================================================
 * - kv: sesión de entrenamiento activa + caché de rutinas/historial/PRs por usuario
 * - outbox: cola de entrenamientos terminados sin señal esperando sincronización
 */

const DB_NAME = 'GymRPG_OfflineDB';
const DB_VERSION = 1;

const STORES = {
  KV: 'kv',
  OUTBOX: 'outbox'
};

let dbPromise = null;

export function openGymDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORES.KV)) {
        db.createObjectStore(STORES.KV, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORES.OUTBOX)) {
        const ob = db.createObjectStore(STORES.OUTBOX, { keyPath: 'queue_id' });
        ob.createIndex('by_user', 'user_id', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Error al abrir IndexedDB'));
    };
  });

  return dbPromise;
}

function runTx(storeName, mode, op) {
  return openGymDB().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let res;
    try {
      res = op(store, tx);
    } catch (err) {
      reject(err);
      return;
    }
    if (res && typeof res.onsuccess !== 'undefined') {
      res.onsuccess = () => resolve(res.result);
      res.onerror = () => reject(res.error);
    } else {
      tx.oncomplete = () => resolve(res);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transacción abortada'));
    }
  }));
}

async function kvGet(key, fallback = null) {
  const row = await runTx(STORES.KV, 'readonly', (s) => s.get(key));
  return row ? row.value : fallback;
}

async function kvSet(key, value) {
  return runTx(STORES.KV, 'readwrite', (s) => s.put({
    key,
    value,
    updated_at: new Date().toISOString()
  }));
}

async function kvDel(key) {
  return runTx(STORES.KV, 'readwrite', (s) => s.delete(key));
}

export const getActiveWorkout = (userId) =>
  userId ? kvGet(`active_workout::${userId}`, null) : Promise.resolve(null);

export const saveActiveWorkout = (userId, session) =>
  userId ? kvSet(`active_workout::${userId}`, session) : Promise.resolve();

export const clearActiveWorkout = (userId) =>
  userId ? kvDel(`active_workout::${userId}`) : Promise.resolve();

export const getGymCache = (userId) =>
  userId
    ? kvGet(`gym_cache::${userId}`, { routines: [], workouts: [], prs: [], lastSync: null })
    : Promise.resolve({ routines: [], workouts: [], prs: [], lastSync: null });

export const saveGymCache = (userId, data) => {
  if (!userId) return Promise.resolve();
  return kvSet(`gym_cache::${userId}`, {
    routines: Array.isArray(data.routines) ? data.routines : [],
    workouts: Array.isArray(data.workouts) ? data.workouts : [],
    prs: Array.isArray(data.prs) ? data.prs : [],
    lastSync: data.lastSync || new Date().toISOString()
  });
};

export async function enqueuePendingWorkout(userId, workoutPayload) {
  const item = {
    queue_id: `qwk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    user_id: String(userId),
    workout: workoutPayload,
    created_at: new Date().toISOString()
  };
  await runTx(STORES.OUTBOX, 'readwrite', (s) => s.put(item));
  return item;
}

export async function getPendingWorkouts(userId) {
  if (!userId) return [];
  const all = await runTx(STORES.OUTBOX, 'readonly', (s) => s.index('by_user').getAll(String(userId)));
  return (all || []).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
}

export async function removePendingWorkout(queueId) {
  return runTx(STORES.OUTBOX, 'readwrite', (s) => s.delete(String(queueId)));
}

export async function countPendingWorkouts(userId) {
  const list = await getPendingWorkouts(userId);
  return list.length;
}

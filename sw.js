const CACHE_NAME = 'gymrpg-v3.3.2-netfirst';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/config.js',
  './js/art.js',
  './js/api.js',
  './js/exercises.js',
  './js/storage.js',
  './js/gym.js',
  './js/progress.js',
  './js/rpg.js',
  './js/motivation.js',
  './js/social.js',
  './js/competition.js',
  './js/coach.js',
  './js/admin.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((old) => caches.delete(old))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Jamás cachear llamadas al backend de Google Apps Script ni datos privados
  if (
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('googleusercontent.com')
  ) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Network-First: siempre trae la versión más reciente de GitHub Pages si hay señal,
  // y usa el caché local solo si estás sin conexión.
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('Sin conexión', { status: 503 });
        })
      )
  );
});

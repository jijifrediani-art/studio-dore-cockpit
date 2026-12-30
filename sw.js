// Service Worker léger - Le Studio Doré (Espace Dirigeante)
// Stratégie Network-First pour toujours recevoir les mises à jour instantanément,
// avec repli hors-ligne sur le cache local si le réseau est coupé.

const CACHE_NAME = 'studio-dore-shell-v26';
const APP_SHELL = [
  './',
  './index.html',
  './vitrine.html',
  './reserver.html',
  './config.js',
  './manifest.json',
  './img/logo-studio-dore.jpg?v=24',
  './img/logo-studio-dore-badge.jpg?v=24',
  './img/logo-studio-dore-icon.png?v=24'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;

  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
  }
});

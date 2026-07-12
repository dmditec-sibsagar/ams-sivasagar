// ============================================================
// Service Worker — AMS Sivasagar PWA wrapper
// ============================================================
// This only caches the tiny wrapper shell (index.html, manifest,
// icons). It deliberately does NOT cache anything from the
// Apps Script /exec URL — that content is dynamic (live
// attendance data, login state) and must always be fetched
// fresh from Google's servers.
// ============================================================

const CACHE_NAME = 'ams-shell-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Never intercept calls to script.google.com — always go to network.
  if (url.indexOf('script.google.com') !== -1) {
    return;
  }

  // For the shell files only: try cache first, fall back to network.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});

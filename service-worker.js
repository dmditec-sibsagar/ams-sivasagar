// Attendance Management System PWA Service Worker
// Caches only the app SHELL (this wrapper page), NOT the live GAS content,
// since attendance data must always be fetched fresh from Google Apps Script.

const CACHE_NAME = "attendance-shell-v1";
const SHELL_FILES = [
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./offline.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never intercept requests going to Google (script.google.com, googleusercontent, etc.)
  // Let those hit the network directly so the live app always works normally.
  if (url.origin !== self.location.origin) {
    return;
  }

  // For our own shell files: try cache first, fall back to network, fall back to offline page.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => caches.match("./offline.html"))
      );
    })
  );
});

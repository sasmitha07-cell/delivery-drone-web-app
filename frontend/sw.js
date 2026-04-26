// Service worker disabled — no more stale CSS caching
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  // Pass-through: always fetch from network so CSS changes apply instantly
  event.respondWith(fetch(event.request));
});

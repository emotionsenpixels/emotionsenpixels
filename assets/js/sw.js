// Cache the site shell and local typography for offline page loads.
const CACHE_NAME = 'eep-v43';
const CRITICAL_ASSETS = [
  '/index.html',
  '/assets/img/logo.svg',
  '/assets/img/logo-dark.svg',
  '/assets/css/style.css?v=42',
  '/assets/js/main.js?v=2',
  '/assets/js/theme.js?v=8',
  '/assets/police/general.ttf',
  '/assets/police/titre.ttf',
  '/assets/cursor/ALEXalesha%20Gradient%20Light%20Pointer.cur',
  '/assets/cursor/ALEXalesha%20Gradient%20Light%20Link.cur',
  '/assets/cursor/ALEXalesha%20Gradient%20Light%20Text.cur',
  '/assets/cursor/ALEXalesha%20Gradient%20Light%20Unavailable.cur',
  '/assets/cursor/ALEXalesha%20Gradient%20Light%20Precision.cur'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CRITICAL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((name) => name.startsWith('eep-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(request).then(async (networkResponse) => {
        if (networkResponse.ok && isCriticalAsset(request.url)) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      }).catch(async () => {
        if (request.mode === 'navigate') {
          const offlinePage = await caches.match('/index.html');
          if (offlinePage) return offlinePage;
        }
        return Response.error();
      });
    })
  );
});

function isCriticalAsset(url) {
  const pathname = new URL(url).pathname;
  return CRITICAL_ASSETS.some((asset) => new URL(asset, self.location.origin).pathname === pathname);
}
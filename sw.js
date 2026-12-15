const CACHE_NAME = 'eep-v50';
const CRITICAL_ASSETS = [
  '/index.html',
  '/assets/img/logo.svg',
  '/assets/img/logo-dark.svg',
  '/assets/img/apple-touch-icon.png',
  '/assets/img/pwa-icon-192.png',
  '/assets/img/pwa-icon-512.png',
  '/assets/img/pwa-icon-maskable-512.png',
  '/assets/css/style.css?v=47',
  '/assets/js/main.js?v=5',
  '/assets/js/theme.js?v=9',
  '/assets/js/theme-transition.js?v=1',
  '/assets/js/i18n-loader.js?v=1',
  '/assets/police/general.woff2',
  '/assets/police/titre.woff2',
  '/site.webmanifest'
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
  return CRITICAL_ASSETS.some((asset) => new URL(asset, self.location.origin).pathname === pathname)
    || /^\/assets\/js\/i18n\/(?:fr|en|nl)\.js$/.test(pathname);
}

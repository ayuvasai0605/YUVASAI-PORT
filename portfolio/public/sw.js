/* Service worker: caches only public static assets. Never caches admin or API data. */
const CACHE = 'portfolio-static-v3';
const ASSETS = [
  '/',
  '/css/styles.css',
  '/js/site.js',
  '/assets/avatar.svg',
  '/assets/favicon.svg',
  '/assets/icon.svg',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never cache private or dynamic routes.
  if (url.pathname.startsWith('/api') || url.pathname.startsWith('/admin') || url.pathname === '/sw.js') {
    return;
  }

  // Static assets: cache first, then update from the network.
  if (/^\/(css|js|assets)\//.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fresh = fetch(request)
          .then((response) => {
            if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
            return response;
          })
          .catch(() => cached);
        return cached || fresh;
      }),
    );
    return;
  }

  // Page navigations: network first, fall back to the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && (url.pathname === '/' || url.pathname === '/index.html')) {
            caches.open(CACHE).then((cache) => cache.put('/', response.clone()));
          }
          return response;
        })
        .catch(() => caches.match('/')),
    );
  }
});

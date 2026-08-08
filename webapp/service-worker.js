const CACHE_NAME = 'ai-app-v5';
const ASSETS = [
  '/',
  '/index.html',
  '/settings.html',
  '/manifest.json',
  '/service-worker.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  const isHtmlRequest = request.mode === 'navigate' || request.destination === 'document';
  const isDynamicApiRequest = url.origin === self.location.origin && (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/v1/') ||
    url.pathname === '/health'
  );
  const isStaticFile = /\.(html|css|js|json|png|jpg|svg|ico)$/i.test(url.pathname);

  if (isDynamicApiRequest) {
    if (request.method === 'GET') {
      event.respondWith(
        fetch(request, { cache: 'no-store' })
      );
      return;
    }
    // Don't intercept POST/PUT/PATCH/DELETE API calls; let them go directly to the network.
    return;
  }

  if (isHtmlRequest) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() => {
          // Only fallback to index.html if it's a route navigation, not a static file
          if (isStaticFile) {
            throw new Error('Static file not found');
          }
          return caches.match('/index.html');
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request)
      .then(response => response || fetch(request))
      .catch(() => {
        // Only fallback to index.html for navigation requests
        if (!isStaticFile && isHtmlRequest) {
          return caches.match('/index.html');
        }
        throw new Error('Resource not found');
      })
  );
});
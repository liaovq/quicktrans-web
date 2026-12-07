const CACHE_VERSION = 'quicktrans-shell-v1.5.0';
const APP_SHELL = [
  './',
  './styles.css?v=1.5.0',
  './app.js?v=1.5.0',
  './manifest.webmanifest?v=1.5.0',
  './icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('quicktrans-shell-') && k !== CACHE_VERSION)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/sw.js')) return;

  const isHtmlNav =
    request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  if (isHtmlNav) {
    // Stale-while-revalidate for instant repeat page open + fresh background update
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request, { ignoreSearch: true }) || (await cache.match('./'));
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              cache.put('./', res.clone());
            }
            return res;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        return (await networkPromise) || new Response('Offline', { status: 503 });
      })
    );
    return;
  }

  // Versioned assets & static icons: cache-first with network fallback
  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const res = await fetch(request);
      if (res && res.ok) {
        cache.put(request, res.clone());
      }
      return res;
    })
  );
});

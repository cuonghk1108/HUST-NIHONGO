const CACHE_NAME = 'hust-nihongo-v3-public-offline';
const STATIC_ASSETS = ['/', '/index.html', '/logo.png', '/manifest.json'];

// SEC-008: Strict allowlist of PUBLIC, non-PII catalog endpoints safe to cache offline
const PUBLIC_CACHEABLE_API_PREFIXES = [
  '/api/v1/learning/levels',
  '/api/v1/learning/vocabulary',
  '/api/v1/learning/grammar',
  '/api/v1/learning/kanji',
  '/api/v1/learning/kaiwa',
  '/api/v1/v2/tools/readers',
  '/api/v1/v2/tools/counters',
  '/api/v1/v2/tools/confusables',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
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

  // NEVER cache authenticated requests, private user data, auth, admin, or media streams
  if (
    req.headers.has('Authorization') ||
    url.pathname.startsWith('/api/v1/auth') ||
    url.pathname.startsWith('/api/v1/users') ||
    url.pathname.startsWith('/api/v1/admin') ||
    url.pathname.startsWith('/api/v1/v2/admin') ||
    url.pathname.startsWith('/api/v1/media') ||
    url.pathname.startsWith('/api/v1/progress') ||
    url.pathname.startsWith('/api/v1/streak') ||
    url.pathname.startsWith('/api/v1/rewards') ||
    url.pathname.includes('/srs/') ||
    url.pathname.includes('/mistakes') ||
    url.pathname.includes('/journal') ||
    url.pathname.includes('/exam-plan') ||
    url.pathname.includes('/resume')
  ) {
    return;
  }

  // Network-first with offline cache fallback ONLY for public read-only catalog APIs
  const isPublicCatalogApi = PUBLIC_CACHEABLE_API_PREFIXES.some((prefix) =>
    url.pathname.startsWith(prefix)
  );
  if (isPublicCatalogApi) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const cacheControl = (res.headers.get('Cache-Control') || '').toLowerCase();
          if (res.ok && !cacheControl.includes('no-store') && !cacheControl.includes('private')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Stale-while-revalidate for static app assets (never API routes)
  if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const fetched = fetch(req)
          .then((res) => {
            if (res.ok && res.type === 'basic') {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
  }
});

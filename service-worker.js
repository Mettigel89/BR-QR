const CACHE_NAME = 'br-pwa-v7-' + (self.registration ? (self.registration.scope || '') : '') + String(Date.now());
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/js/qrcode.bootstrap.js',
  '/assets/js/qrcode.placeholder.js',
  '/assets/js/pdfkit.standalone.js',
  '/assets/js/blob-stream.js',
  '/assets/js/pdf-utils.js',
  '/assets/css/style.css',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png'
];

// CDN vendors to cache for offline QR generation AFTER first load
const QR_CDNS = [
  'https://unpkg.com/qrcodejs@1.0.0/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.filter(Boolean).map(p => new Request(p, {cache:'reload'})));
    // attempt to pre-cache vendors (best effort)
    for (const url of QR_CDNS) {
      try {
        const res = await fetch(url, {mode: 'cors'});
        if (res && res.ok) {
          await cache.put(url, res.clone());
        }
      } catch(e) {
        // ignore
      }
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : Promise.resolve()));
    self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Serve cached vendor if available
  if (QR_CDNS.includes(event.request.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request.url);
      if (cached) return cached;
      try {
        const res = await fetch(event.request);
        if (res && res.ok) {
          cache.put(event.request.url, res.clone());
        }
        return res;
      } catch(e) {
        // fallback to placeholder if truly offline and vendor not cached
        const ph = await caches.match('/assets/js/qrcode.placeholder.js');
        return new Response(ph ? await ph.text() : '// offline', {headers: {'Content-Type':'application/javascript'}});
      }
    })());
    return;
  }

  // App shell: cache-first
  if (APP_SHELL.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request, {ignoreVary:true});
      if (cached) return cached;
      const res = await fetch(event.request);
      if (res && res.ok) cache.put(event.request, res.clone());
      return res;
    })());
    return;
  }

  // Default: network falling back to cache
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const res = await fetch(event.request);
      if (res && res.ok) cache.put(event.request, res.clone());
      return res;
    } catch(e) {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      return new Response('Offline', {status: 503});
    }
  })());
});
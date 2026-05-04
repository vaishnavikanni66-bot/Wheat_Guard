/* WheatGuard AI — Service Worker (PWA) */
const CACHE = 'wheatguard-v1';
const STATIC = [
  '/',
  '/static/css/style.css',
  '/static/js/i18n.js',
  '/static/js/app.js',
  '/static/assets/wheat-logo.png',
  '/static/assets/wheat-farming.jpg',
  '/static/assets/wheat-grains.jpg',
  '/static/assets/anime-farmer.jpg',
  '/static/manifest.json',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Network-first for API calls
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(e.request).catch(() =>
        new Response(JSON.stringify({error:'Offline'}), {
          status:503, headers:{'Content-Type':'application/json'}
        })
      )
    );
    return;
  }
  // Cache-first for static assets
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

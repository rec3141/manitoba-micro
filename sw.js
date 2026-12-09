// Manitoba Micro service worker: makes the game and its textbooks installable and usable offline.
// Pages (HTML) come from the network first, so updates show at once, with the cached copy as the offline fallback.
// Everything else on this site is served from the cache and refreshed in the background (stale-while-revalidate).
// Never cached: the chat relay, other sites (map tiles, OpenRouter) and non-GET requests.
const VERSION = 'mm-2026-12-09a'; // tools/deploy-cryomics.sh stamps a new one on every deploy, so phones always update
const CORE = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg',
  'js/vendor/leaflet/leaflet.js', 'js/vendor/leaflet/leaflet.css',
  'js/data.js', 'js/data-real.js', 'js/basemap.js', 'js/phylo-gtdb.js', 'js/world.js', 'js/draw.js', 'js/sizes.js', 'js/field.js', 'js/ui.js',
  'textbook/', 'textbook/book.css', 'textbook/basic/', 'textbook/intermediate/', 'textbook/advanced/', 'textbook/professional/',
  'textbook/fonts/Literata-400.woff2', 'textbook/fonts/Literata-600.woff2', 'textbook/fonts/Literata-700.woff2',
  'textbook/fonts/Literata-Italic-400.woff2', 'textbook/fonts/Literata-Italic-700.woff2',
  'textbook/fonts/Nunito-400.woff2', 'textbook/fonts/Nunito-600.woff2', 'textbook/fonts/Nunito-700.woff2',
  'textbook/fonts/Nunito-800.woff2', 'textbook/fonts/Nunito-900.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('chat.php')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c => c.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});

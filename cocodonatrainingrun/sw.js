// Offline support. App files: network first with a short wait, then the saved copy. Topo tiles: saved copy first.
const SHELL = 'cct-shell-v6', TILES = 'cct-tiles-v1';
const APP = ['./', 'index.html', 'event.js', 'course.js', 'core.js', 'theme.css', 'aravaipa.png', 'badge.webp', 'icon-192.png', 'manifest.webmanifest', 'lib/leaflet.js', 'lib/leaflet.css', 'fonts/ubuntu-latin-700-normal.woff2', 'fonts/lato-latin-400-normal.woff2', 'fonts/lato-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(APP.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cct-') && k !== SHELL && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'basemap.nationalmap.gov') return e.respondWith(caches.open(TILES).then(async c => (await c.match(r.url)) || fetch(r)).catch(() => new Response('', { status: 504 })));
  if (u.origin === location.origin) e.respondWith(app(r));
});
async function app(r) {
  const c = await caches.open(SHELL), hit = await c.match(r, { ignoreSearch: true });
  const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x });
  if (!hit) return net.catch(() => new Response('Offline', { status: 503 }));
  return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 3000))]);
}

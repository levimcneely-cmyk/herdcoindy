// Dust Bowl course marking — offline support.
// App files: network first (so updates arrive), cache as fallback.
// Libraries and fonts: cache first. USGS map tiles: cache first (public domain, saved for offline).
// OpenStreetMap tiles and the shared sheet are never cached here.
const SHELL = 'dbv-shell-v6', LIBS = 'dbv-libs-v1', TILES = 'dbv-tiles-v1';
const APP = ['./', 'index.html', 'board.html', 'routes.js', 'config.js', 'geo.js', 'logo.png', 'icon-192.png', 'manifest.webmanifest', 'lib/leaflet.js', 'lib/leaflet.css'];
const LIBURLS = [];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const s = await caches.open(SHELL); await Promise.all(APP.map(u => s.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    const l = await caches.open(LIBS); await Promise.all(LIBURLS.map(u => l.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('dbv-') && ![SHELL, LIBS, TILES].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'basemap.nationalmap.gov') return e.respondWith(cacheFirst(r, TILES, true));
  if (u.hostname === 'cdnjs.cloudflare.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(r, LIBS, true));
  if (u.origin === self.location.origin) return e.respondWith(networkFirst(r));
});
async function cacheFirst(r, name, store) {
  const c = await caches.open(name), hit = await c.match(r, { ignoreVary: true });
  if (hit) return hit;
  try { const res = await fetch(r); if (store && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }
  catch (e) { return new Response('', { status: 504 }); }
}
async function networkFirst(r) {
  const c = await caches.open(SHELL);
  try { const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res; }
  catch (e) { return (await c.match(r, { ignoreSearch: true })) || (await c.match('index.html')) || new Response('Offline', { status: 503 }); }
}

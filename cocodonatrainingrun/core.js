/* Shared by the volunteer app and the admin page: storage, icons, geometry, GPX, network. */
(function () {
const E = window.EVENT, API = (E.api || '').trim(), $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const K = 'cm-' + E.id + '-';
const G = { get(k, d) { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v)); return true } catch (e) { return false } } };
function toast(t, ms) { let e = $('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e) } e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, ms || 2000) }
async function timed(url, opt, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, Object.assign({ signal: c.signal }, opt)); return await r.json() } finally { clearTimeout(t) } }
const get = q => timed(API + '?' + q, { cache: 'no-store' }, 20000);
const post = o => timed(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }, o.ph ? 90000 : 25000);

const PATH = {
  left: '<path d="M20 12H5M11 5l-7 7 7 7"/>', right: '<path d="M4 12h15M13 5l7 7-7 7"/>', up: '<path d="M12 20V5M5 11l7-7 7 7"/>',
  tape: '<path d="M8 3v18M8 4h9l-3 4 3 4H8"/><circle cx="11.5" cy="8" r=".7" fill="currentColor"/>', flag: '<path d="M6 21V4l12 4.5L6 13"/>',
  wrong: '<path d="M6 6l12 12M18 6L6 18"/>', warn: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/>',
  aid: '<path d="M12 5v14M5 12h14"/>', water: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  list: '<path d="M4 7h16M4 12h16M4 17h16"/>', gps: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  menu: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', map: '<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5zM9 4v13M15 6.5v13"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>' };
const svg = (n, px) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (px ? ' style="width:' + px + 'px;height:' + px + 'px"' : '') + '>' + (PATH[n] || '') + '</svg>';
const code = c => E.codes[c] || { n: c, say: c, ic: 'warn' };
const pin = (s, cls) => '<div class="pin ' + esc(s.code) + ' ' + (cls || '') + '">' + svg(code(s.code).ic) + (s.n > 1 ? '<b>' + (+s.n) + '</b>' : '') + '</div>';

/* geometry */
const R = 6371000, rad = Math.PI / 180, MI = 1609.344;
const dist = (a, b) => { const p = (b[0] - a[0]) * rad, l = (b[1] - a[1]) * rad, h = Math.sin(p / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(l / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) };
const brg = (a, b) => { const y = Math.sin((b[1] - a[1]) * rad) * Math.cos(b[0] * rad), x = Math.cos(a[0] * rad) * Math.sin(b[0] * rad) - Math.sin(a[0] * rad) * Math.cos(b[0] * rad) * Math.cos((b[1] - a[1]) * rad); return (Math.atan2(y, x) / rad + 360) % 360 };
const rawCum = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i - 1], pts[i]) / MI); return c };
// Official miles: stretch the measured line so it matches the race's own checkpoint mileages [[measured, official], ...]
function official(c, an) { if (!an || an.length < 2) return c; let k = 0; return c.map(m => { while (k < an.length - 2 && m > an[k + 1][0]) k++; const [a, A] = an[k], [b, B] = an[k + 1]; return A + (m - a) * (B - A) / ((b - a) || 1) }) }
function line(pts, anchors) {
  const cum = official(rawCum(pts), anchors), total = cum[cum.length - 1];
  const at = mi => { mi = Math.max(0, Math.min(total, mi)); let a = 0, b = cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= mi ? a = m : b = m } const t = (mi - cum[a]) / ((cum[b] - cum[a]) || 1); return [pts[a][0] + (pts[b][0] - pts[a][0]) * t, pts[a][1] + (pts[b][1] - pts[a][1]) * t] };
  function snap(p, lo, hi) { // nearest spot on the line itself, not only its corners
    const kx = Math.cos(p[0] * rad) * R * rad, ky = R * rad; let best = 1e18, bm = 0;
    for (let i = 0; i < pts.length - 1; i++) { if (cum[i + 1] < lo || cum[i] > hi) continue;
      const ax = (pts[i][1] - p[1]) * kx, ay = (pts[i][0] - p[0]) * ky, dx = (pts[i + 1][1] - pts[i][1]) * kx, dy = (pts[i + 1][0] - pts[i][0]) * ky;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / ((dx * dx + dy * dy) || 1))), d = (ax + dx * t) ** 2 + (ay + dy * t) ** 2;
      if (d < best) { best = d; bm = cum[i] + (cum[i + 1] - cum[i]) * t } }
    return { mi: bm, off: Math.sqrt(best) } }
  const turn = (mi, w) => { w = w || 0.03; return (brg(at(mi), at(mi + w)) - brg(at(mi - w), at(mi)) + 540) % 360 - 180 };
  return { pts, cum, total, at, snap, turn };
}
const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const from = (L, mi) => mi < 0.05 ? '' : DIRS[Math.round(brg(L.at(mi), L.at(mi - 0.06)) / 45) % 8];

/* GPX: reads CalTopo, Ride with GPS and Garmin exports, including files that hold several tracks */
function parseGPX(text) {
  const tracks = [], chunks = text.match(/<trk\b[\s\S]*?<\/trk>|<rte\b[\s\S]*?<\/rte>/g) || [];
  chunks.forEach(t => { const pts = []; for (const m of t.matchAll(/<(?:trkpt|rtept)\b([^>]*)>(?:\s*<ele>([-\d.]+))?/g)) { const a = /lat=["']([-\d.]+)/.exec(m[1]), o = /lon=["']([-\d.]+)/.exec(m[1]); if (!a || !o) continue; const q = [+(+a[1]).toFixed(6), +(+o[1]).toFixed(6)]; if (m[2]) q.push(+m[2]); const l = pts[pts.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) pts.push(q) } if (pts.length > 1) tracks.push(pts) });
  if (!tracks.length) throw new Error('No route found in that file. Export it as GPX.');
  return tracks;
}
function simplify(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]], kx = Math.cos(pts[0][0] * rad) * R * rad, ky = R * rad;
  while (st.length) { const [a, b] = st.pop(), dx = (pts[b][1] - pts[a][1]) * kx, dy = (pts[b][0] - pts[a][0]) * ky, L2 = dx * dx + dy * dy; let w = 0, wi = -1;
    for (let i = a + 1; i < b; i++) { const x = (pts[i][1] - pts[a][1]) * kx, y = (pts[i][0] - pts[a][0]) * ky, t = L2 ? Math.max(0, Math.min(1, (x * dx + y * dy) / L2)) : 0, d = Math.hypot(x - dx * t, y - dy * t); if (d > w) { w = d; wi = i } }
    if (w > tol) { keep[wi] = 1; st.push([a, wi], [wi, b]) } }
  return pts.filter((p, i) => keep[i]);
}
function checkpoints(text) { return [...text.matchAll(/<wpt\b([^>]*)>([\s\S]*?)<\/wpt>/g)].map(m => { const a = /lat=["']([-\d.]+)/.exec(m[1]), o = /lon=["']([-\d.]+)/.exec(m[1]), n = /<name>([\s\S]*?)<\/name>/.exec(m[2]), mi = /<desc>\s*Mile ([\d.]+)/i.exec(m[2]); return a && o && mi ? { p: [+a[1], +o[1]], mi: +mi[1], name: n ? n[1].trim() : '' } : null }).filter(Boolean) }
// Signs and stations the director placed as waypoints: "Arrow - R", "Sign - WW", "CRITICAL TURN AHEAD", "Aid - Cottonwood Creek"
const SIGN = [[/critical/i, 'K'], [/\bww\b|wrong/i, 'W'], [/arrow.*\b(l|left)\b/i, 'L'], [/arrow.*\b(r|right)\b/i, 'R'], [/arrow.*\b(s|straight)\b/i, 'S'], [/sign.*\b(l|left)\b/i, 'LS'], [/sign.*\b(r|right)\b/i, 'RS'], [/caution|danger/i, 'C'], [/flag/i, 'F'], [/tape|ribbon/i, 'P']];
function waypoints(text) { const out = { signs: [], places: [] };
  for (const m of text.matchAll(/<wpt\b([^>]*)>([\s\S]*?)<\/wpt>/g)) { const a = /lat=["']([-\d.]+)/.exec(m[1]), o = /lon=["']([-\d.]+)/.exec(m[1]), n = ((/<name>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/name>/.exec(m[2]) || [])[1] || '').trim(); if (!a || !o || !n) continue;
    const p = [+(+a[1]).toFixed(6), +(+o[1]).toFixed(6)], st = /^(aid|water)\s*[-:]\s*(.+)/i.exec(n), k = SIGN.find(x => x[0].test(n));
    if (st) out.places.push({ code: /aid/i.test(st[1]) ? 'A' : 'H', name: st[2].slice(0, 40), p }); else if (k) out.signs.push({ code: k[1], p }) }
  return out }
function pickRoute(tracks) {
  const len = t => rawCum(t).pop(), end = t => t[t.length - 1], want = E.miles * 0.9;
  const face = t => E.start && dist(t[0], E.start) > dist(end(t), E.start) + 200 ? t.slice().reverse() : t;
  const near = E.start ? t => Math.min(dist(t[0], E.start), dist(end(t), E.start)) : () => 0;
  const whole = tracks.filter(t => len(t) >= want).sort((a, b) => near(a) - near(b) || len(a) - len(b))[0];
  if (whole) return face(whole);
  const left = tracks.slice().sort((a, b) => near(a) - near(b)); let out = face(left.shift());
  for (;;) { let bi = -1, bd = 300, rev = false; left.forEach((t, i) => { const a = dist(end(out), t[0]), b = dist(end(out), end(t)); if (a < bd) { bd = a; bi = i; rev = false } if (b < bd) { bd = b; bi = i; rev = true } }); if (bi < 0) break; const t = left.splice(bi, 1)[0]; out = out.concat(rev ? t.slice().reverse() : t) }
  return out;
}
// Elevation in feet every tenth of a mile, lightly smoothed
function climb(pts, cum, total) {
  const h = pts.map((p, i) => [cum[i], p[2]]).filter(x => x[1] != null); if (h.length < 20) return null;
  const at = mi => { let a = 0, b = h.length - 1; while (b - a > 1) { const m = (a + b) >> 1; h[m][0] <= mi ? a = m : b = m } const t = (mi - h[a][0]) / ((h[b][0] - h[a][0]) || 1); return h[a][1] + (h[b][1] - h[a][1]) * Math.max(0, Math.min(1, t)) };
  const out = []; for (let k = 0; k <= Math.round(total * 10); k++) { const m = Math.min(total, k / 10); out.push(Math.round((at(Math.max(0, m - .04)) + at(m) * 2 + at(Math.min(total, m + .04))) / 4 * 3.28084)) }
  return out;
}
let seq = 0; const newId = p => p + Date.now().toString(36) + (seq++).toString(36);
function place(L, s) { const p = L.at(s.mi); s.mi = +s.mi.toFixed(2); s.lat = +p[0].toFixed(6); s.lon = +p[1].toFixed(6); return s }
function findTurn(L, mi, dir) { let best = null, bs = 20; for (let d = -0.3; d <= 0.3; d += 0.01) { const m = mi + d; if (m < 0.03 || m > L.total - 0.03) continue; const t = L.turn(m); if (dir === 'L' && t > 0 || dir === 'R' && t < 0) continue; const sc = Math.min(Math.abs(t), 110) - 130 * Math.abs(d); if (Math.abs(t) > 35 && sc > bs) { bs = sc; best = { mi: m, t } } } return best }
function fillGaps(L, signs, gap) { // confidence tape wherever the next marking is more than one gap away
  const ms = [0].concat(signs.map(s => s.mi).sort((a, b) => a - b), [L.total]), add = [];
  for (let i = 0; i < ms.length - 1; i++) { const d = ms[i + 1] - ms[i], n = Math.ceil(d / gap - 0.2); for (let k = 1; k < n; k++) add.push(place(L, { id: newId('p'), mi: ms[i] + d * k / n, code: 'P', n: 1, note: '' })) }
  return signs.concat(add).sort((a, b) => a.mi - b.mi) }
function buildCourse(text) {
  let pts = pickRoute(parseGPX(text)), L = line(pts), full = L.total, trimmed = false;
  const cps = checkpoints(text), stop = E.cut && L.total > E.cut.to + 1 ? L.snap(E.cut.near, E.cut.from, E.cut.to).mi : null;
  if (stop) { const e = L.at(stop); pts = pts.filter((p, i) => L.cum[i] < stop).concat([e]); trimmed = true }
  const raw = pts, rawC = line(pts).cum;
  pts = simplify(pts, 2.5).map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]); L = line(pts);
  const anchors = []; cps.sort((a, b) => a.mi - b.mi).forEach(c => { if (c.mi > L.total * 1.08) return; const s = L.snap(c.p, c.mi * 0.9 - 0.3, c.mi * 1.1 + 0.3); if (s.off < 200 && (!anchors.length || s.mi > anchors[anchors.length - 1][0] + 0.5)) anchors.push([+s.mi.toFixed(3), c.mi]) });
  if (anchors.length < 2) { // no official mileages in the file, so keep the miles of the full-detail track
    const RL = line(raw); anchors.length = 0; anchors.push([0, 0]); for (let m = .5; m < RL.total - .3; m += .5) { const q = L.snap(RL.at(m), m * .95 - .3, m + .2); if (q.off < 15 && q.mi > anchors[anchors.length - 1][0] + .2) anchors.push([+q.mi.toFixed(3), +m.toFixed(1)]) } anchors.push([+L.total.toFixed(3), +RL.total.toFixed(2)]) }
  L = line(pts, anchors);
  const prof = climb(raw, cps.length > 1 ? official(rawC, anchors) : rawC, L.total);
  if (E.start && dist(pts[0], E.start) > 8000) throw new Error('That route starts ' + Math.round(dist(pts[0], E.start) / MI) + ' miles from the ' + E.name + ' start. Check the file.');
  const wp = waypoints(text), spot = p => L.snap(p, 0, L.total), places = wp.places.map(x => ({ x, s: spot(x.p) })).filter(o => o.s.off < 300).map(o => ({ code: o.x.code, name: o.x.name, mi: +o.s.mi.toFixed(2), lat: o.x.p[0], lon: o.x.p[1] }));
  let signs = [];
  if (wp.signs.length) { // the director's own signs, kept exactly where he put them. Matching ones at the same spot become one stop with a count.
    wp.signs.map(x => ({ x, s: spot(x.p) })).filter(o => o.s.off < 300).sort((a, b) => a.s.mi - b.s.mi).forEach(({ x, s }) => { const t = signs.find(q => q.code === x.code && dist([q.lat, q.lon], x.p) < 20); if (t) { t.lat = +((t.lat * t.n + x.p[0]) / (t.n + 1)).toFixed(6); t.lon = +((t.lon * t.n + x.p[1]) / (t.n + 1)).toFixed(6); t.n++ } else signs.push({ id: newId('k'), mi: +s.mi.toFixed(2), code: x.code, n: 1, note: '', lat: x.p[0], lon: x.p[1] }) });
    E.key.forEach(k => { if (!k.turn) return; const t = signs.filter(q => /^[LR]/.test(q.code) && !q.note && Math.abs(q.mi - k.mi) < .15).sort((a, b) => Math.abs(a.mi - k.mi) - Math.abs(b.mi - k.mi))[0]; if (t) t.note = k.note });
  } else signs = E.key.filter(k => k.mi < L.total).map(k => { const s = { id: newId('k'), mi: k.mi, code: k.code || 'C', n: 1, note: k.note, chk: 1 }; if (k.turn) { const t = findTurn(L, k.mi, k.turn); if (t) { s.mi = t.mi; s.code = t.t < 0 ? 'L' : 'R' } else if (k.turn !== '?') s.code = k.turn } return place(L, s) });
  if (!wp.signs.length) signs = fillGaps(L, signs, E.gap);
  const sections = E.sections.filter(s => s.from < L.total).map(s => Object.assign({}, s, { to: +Math.min(s.to, L.total).toFixed(1) }));
  return { name: E.name + ' ' + E.sub, mi: +L.total.toFixed(1), pts, anchors, prof, signs, places, sections, full: +full.toFixed(1), trimmed };
}

/* photos wait in IndexedDB, because a day with no signal can outgrow localStorage */
const idb = () => new Promise((ok, no) => { const r = indexedDB.open('cm-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
const tx = async (mode, f) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('p', mode), q = f(t.objectStore('p')); t.oncomplete = () => { ok(q.result); d.close() }; t.onerror = () => { no(t.error); d.close() } }) };
const photos = { put: (k, v) => tx('readwrite', s => s.put(v, k)), get: k => tx('readonly', s => s.get(k)), del: k => tx('readwrite', s => s.delete(k)) };

const USGS = 'https://basemap.nationalmap.gov/arcgis/rest/services/';
const cached = n => L_.tileLayer(USGS + n + '/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16, attribution: 'USGS The National Map' });
// Full-detail aerial photos (public domain NAIP, about 2 feet per pixel) for zoom 16 and closer. The USGS tiles above stop there.
function closeUp() {
  const t = L_.tileLayer('', { minZoom: 16, maxZoom: 19, maxNativeZoom: 18, tileSize: 512, keepBuffer: 1, updateWhenIdle: true, attribution: 'USDA NAIP' });
  t.getTileUrl = function (c) { const m = 20037508.342789244, w = 2 * m * 2 / 2 ** this._getZoomForUrl(), x = c.x * w - m, y = m - c.y * w;
    return 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?bbox=' + [x, y - w, x + w, y].map(v => v.toFixed(2)).join(',') + '&bboxSR=3857&imageSR=3857&size=1024,1024&format=jpg&f=image' };
  return t;
}
const base = k => k === 'sat' ? L_.layerGroup([cached('USGSImageryTopo'), closeUp()]) : cached('USGSTopo');
const L_ = window.L;
function drawPlaces(map, P, z) { (P.places || []).forEach(x => L_.marker([x.lat, x.lon], { icon: L_.divIcon({ className: '', iconSize: z < 14 ? [22, 22] : [32, 32], html: '<div class="pin ' + x.code + ' stn ' + (z < 14 ? 'sm' : '') + '">' + svg(code(x.code).ic) + '</div>' }) }).bindPopup('<b>' + esc(x.name) + '</b><br>' + (x.code === 'A' ? 'Aid station' : 'Water') + ', mile ' + x.mi.toFixed(1)).addTo(map)) }
function drawRoute(map, pts) { return [['#fff', 9, .9], ['#403764', 6, 1], ['#DC5045', 3, 1]].map(([color, weight, opacity]) => L_.polyline(pts, { color, weight, opacity, interactive: false }).addTo(map)) }
// The climb profile. It fills in green as markings go up. o: {signs, done(s), from, to, here, people:[{mi,name}]}
function profile(P, w, h, o) {
  const pf = P.prof || (window.COURSE && window.COURSE.prof); if (!pf || w < 80) return '';
  const T = line(P.pts, P.anchors).total, a = o.from || 0, b = Math.min(o.to || T, T), top = 30, bot = h - 20, i0 = Math.floor(a * 10), i1 = Math.min(pf.length - 1, Math.ceil(b * 10)), cut = pf.slice(i0, i1 + 1), lo = Math.min(...cut), hi = Math.max(...cut), pad = (hi - lo) * .12 + 20;
  const X = m => (m - a) / (b - a) * w, Y = f => bot - (f - lo + pad) / (hi - lo + pad) * (bot - top), ft = m => { const k = Math.max(0, Math.min(pf.length - 1, m * 10)), i = Math.floor(k); return pf[i] + ((pf[i + 1] == null ? pf[i] : pf[i + 1]) - pf[i]) * (k - i) };
  const ln = (x, y) => { let d = ''; for (let m = x; m < y; m = Math.floor(m * 10 + 1.0001) / 10) d += (d ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(ft(m)).toFixed(1); return d + 'L' + X(y).toFixed(1) + ' ' + Y(ft(y)).toFixed(1) };
  const area = (x, y) => ln(x, y) + 'V' + bot + 'H' + X(x).toFixed(1) + 'Z', S = o.signs.filter(s => s.mi >= a - .001 && s.mi <= b + .001); let green = '';
  for (let i = 0; i < S.length; i++) { if (!o.done(S[i])) continue; const x = i ? (S[i - 1].mi + S[i].mi) / 2 : a; while (i + 1 < S.length && o.done(S[i + 1])) i++; green += area(x, i + 1 < S.length ? (S[i].mi + S[i + 1].mi) / 2 : b) }
  const st = S.concat((P.places || []).filter(s => s.mi >= a - .001 && s.mi <= b + .001)).filter(s => s.code === 'A' || s.code === 'H').map(s => '<path d="M' + X(s.mi).toFixed(1) + ' ' + Y(ft(s.mi)).toFixed(1) + 'V' + bot + '" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 3"/><circle cx="' + X(s.mi).toFixed(1) + '" cy="' + Y(ft(s.mi)).toFixed(1) + '" r="4.5" fill="#1F6F79" stroke="#fff" stroke-width="2"/>').join('');
  const hm = a + cut.indexOf(hi) / 10, lab = (x, y, t, an, c) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + an + '" fill="' + (c || '#52606B') + '">' + esc(t) + '</text>', an = x => x < 40 ? 'start' : x > w - 40 ? 'end' : 'middle';
  const n = b - a > 20 ? 10 : b - a > 6 ? 2 : 1; let ax = ''; for (let m = Math.ceil(a / n) * n; m <= b + .01; m += n) { const x = X(m); if (x > w - 58) break; ax += lab(x, h - 5, m === 0 ? 'Mile 0' : String(m), x < 12 ? 'start' : 'middle') } ax += lab(w, h - 5, b.toFixed(1), 'end');
  const ppl = (o.people || []).map(p => ({ x: X(p.mi), y: Y(ft(p.mi)), t: p.name })).filter(p => p.x >= -1 && p.x <= w + 1).map(p => { const cx = Math.max(12, Math.min(w - 12, p.x)); return '<g><title>' + esc(p.t) + '</title><path d="M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'V' + (p.y - 9).toFixed(1) + '" stroke="#0D1F2D" stroke-width="2"/><circle cx="' + cx.toFixed(1) + '" cy="' + (p.y - 19).toFixed(1) + '" r="11" fill="#0D1F2D" stroke="#fff" stroke-width="2"/><text x="' + cx.toFixed(1) + '" y="' + (p.y - 14.5).toFixed(1) + '" text-anchor="middle" fill="#fff" style="font-weight:700;font-size:12px">' + esc(p.t.trim().charAt(0).toUpperCase()) + '</text></g>' }).join('');
  const me = o.here != null && o.here >= a - .1 && o.here <= b + .1 ? '<circle cx="' + X(o.here).toFixed(1) + '" cy="' + Y(ft(Math.min(b, Math.max(a, o.here)))).toFixed(1) + '" r="7" fill="#1277E8" stroke="#fff" stroke-width="3"/>' : '';
  return '<svg class="prof" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Elevation from ' + lo.toLocaleString() + ' to ' + hi.toLocaleString() + ' feet"><path d="' + area(a, b) + '" fill="#887AC5" opacity=".55"/><path d="' + green + '" fill="#1F7A4F"/><path d="' + ln(a, b) + '" fill="none" stroke="#403764" stroke-width="2.5" stroke-linejoin="round"/>' + st + lab(X(hm), Y(hi) - ((o.people || []).some(p => Math.abs(X(p.mi) - X(hm)) < 50) ? 36 : 9), hi.toLocaleString() + ' ft', an(X(hm)), '#403764') + ax + me + ppl + '</svg>' }
const land = '<svg class="land" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path fill="#887AC5" d="M0 78 38 44l30 20 46-46 44 44 52-20 40 26 60-46 48 40 42-22v110H0z"/><path fill="#5E538F" d="M0 100l50-22 40 18 62-34 50 32 70-24 58 30 70-28v78H0z"/><path fill="#BE452A" d="M0 118h30l8-20h44l8 20h120l10-26h60l10 26h110v32H0z"/><path fill="#533C36" d="M0 134c90-14 150 8 230-2s120-8 170 2v16H0z"/></svg>';
window.CM = { E, API, $, esc, G, toast, get, post, svg, code, pin, dist, line, from, buildCourse, fillGaps, place, newId, photos, base, drawRoute, drawPlaces, profile, land, USGS, rad };
})();

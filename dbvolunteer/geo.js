// Dust Bowl course tools: GPX parsing, turn detection, overlap with other courses.
// Same rules used to build the original pins (turns >40°, hairpins dropped, specials from waypoints).
(function () {
  const R = 6371000, rad = Math.PI / 180, MI = 1609.34;
  const hav = (a, b) => { const dp = (b[0] - a[0]) * rad, dl = (b[1] - a[1]) * rad, h = Math.sin(dp / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dl / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) };
  const brg = (a, b) => { const y = Math.sin((b[1] - a[1]) * rad) * Math.cos(b[0] * rad), x = Math.cos(a[0] * rad) * Math.sin(b[0] * rad) - Math.sin(a[0] * rad) * Math.cos(b[0] * rad) * Math.cos((b[1] - a[1]) * rad); return (Math.atan2(y, x) / rad + 360) % 360 };
  const turnDelta = (a, b) => (b - a + 540) % 360 - 180;
  const cumOf = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + hav(pts[i - 1], pts[i])); return c };

  function parseGPX(text) {
    // Regex rather than an XML parser: Ride with GPS exports can contain characters strict parsers reject.
    const pts = [];
    const ll = s => { const a = /lat="([-\d.]+)"/.exec(s), o = /lon="([-\d.]+)"/.exec(s); return a && o ? [+a[1], +o[1]] : null };
    const unx = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
    const tx = (s, t) => { const m = new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>').exec(s); return m ? unx(m[1]) : '' };
    for (const m of text.matchAll(/<(?:trkpt|rtept)\b([^>]*)>/g)) { const q = ll(m[1]); const l = pts[pts.length - 1]; if (q && (!l || l[0] !== q[0] || l[1] !== q[1])) pts.push(q) }
    const wpts = [];
    for (const m of text.matchAll(/<wpt\b([^>]*)>([\s\S]*?)<\/wpt>/g)) { const q = ll(m[1]); if (q) wpts.push({ lat: q[0], lon: q[1], name: tx(m[2], 'name'), desc: tx(m[2], 'desc'), type: tx(m[2], 'type') }) }
    const meta = /<metadata>([\s\S]*?)<\/metadata>/.exec(text), trk = /<trk>([\s\S]*?)<\/trk>/.exec(text);
    const name = (meta && tx(meta[1], 'name')) || (trk && tx(trk[1], 'name')) || 'New course';
    if (pts.length < 2) throw new Error('No track found in that GPX file');
    return { name, pts: pts.map(p => [Math.round(p[0] * 1e6) / 1e6, Math.round(p[1] * 1e6) / 1e6]), wpts };
  }

  function detectTurns(pts, cum) {
    const walk = (i, d, dr) => { let j = i; while (j + dr > 0 && j + dr < pts.length - 1 && Math.abs(cum[j] - cum[i]) < d) j += dr; return j };
    const raw = [];
    for (let i = 1; i < pts.length - 1; i++) { const a = walk(i, 60, -1), b = walk(i, 60, 1); if (a === i || b === i) continue; const d = turnDelta(brg(pts[a], pts[i]), brg(pts[i], pts[b])); if (Math.abs(d) > 50) raw.push([i, d]) }
    const cl = [];
    raw.forEach(r => { const last = cl[cl.length - 1]; if (last && cum[r[0]] - cum[last[last.length - 1][0]] < 120) last.push(r); else cl.push([r]) });
    let turns = [];
    cl.forEach(c => { const i = c.reduce((m, x) => Math.abs(x[1]) > Math.abs(m[1]) ? x : m)[0]; const a = walk(i, 150, -1), b = walk(i, 150, 1); const net = turnDelta(brg(pts[a], pts[i]), brg(pts[i], pts[b])); if (Math.abs(net) >= 40) turns.push({ i, mi: cum[i] / MI, net }) });
    const hp = turns.filter(t => Math.abs(t.net) > 150), bad = new Set();
    hp.forEach(x => hp.forEach(y => { if (x !== y && Math.abs(x.mi - y.mi) < 0.4) { bad.add(x.i); bad.add(y.i) } }));
    return turns.filter(t => !bad.has(t.i) && t.mi > 0.2);
  }

  // ---- overlap (local planar metres) ----
  const KX = 111320 * Math.cos(39.6 * rad), KY = 110540;
  const xy = p => [p[1] * KX, p[0] * KY];
  function dens(pts, step) {
    const S = [], D = [], SD = []; let c = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = xy(pts[i]), b = xy(pts[i + 1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue;
      const n = Math.max(1, Math.floor(L / step)), h = Math.atan2(b[0] - a[0], b[1] - a[1]) / rad;
      for (let k = 0; k < n; k++) { S.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); D.push(h); SD.push(c + L * k / n) }
      c += L;
    }
    return { S, D, SD };
  }
  function segGrid(pts) {
    const g = new Map(), C = 60, segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = xy(pts[i]), b = xy(pts[i + 1]); if (a[0] === b[0] && a[1] === b[1]) continue;
      const s = { a, b, h: Math.atan2(b[0] - a[0], b[1] - a[1]) / rad }; segs.push(s);
      const x0 = Math.floor(Math.min(a[0], b[0]) / C) - 1, x1 = Math.floor(Math.max(a[0], b[0]) / C) + 1, y0 = Math.floor(Math.min(a[1], b[1]) / C) - 1, y1 = Math.floor(Math.max(a[1], b[1]) / C) + 1;
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = x + ',' + y; if (!g.has(k)) g.set(k, []); g.get(k).push(s) }
    }
    return p => g.get(Math.floor(p[0] / C) + ',' + Math.floor(p[1] / C)) || [];
  }
  function covered(den, other) {
    const near = segGrid(other), out = new Uint8Array(den.S.length);
    den.S.forEach((p, i) => {
      for (const s of near(p)) {
        const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L2 = dx * dx + dy * dy;
        const t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / L2));
        const d = Math.hypot(p[0] - (s.a[0] + dx * t), p[1] - (s.a[1] + dy * t));
        if (d <= 25 && Math.abs(turnDelta(s.h, den.D[i])) < 35) { out[i] = 1; break }
      }
    });
    return out;
  }

  // others: [{name, pts}] — shorter courses whose crews sign shared stretches
  function applyOverlap(course, others) {
    if (!others || !others.length) { course.shared = []; return course }
    const den = dens(course.pts, 10), cum = cumOf(course.pts), cov = new Uint8Array(den.S.length), lab = new Array(den.S.length).fill('');
    others.forEach(o => { const c = covered(den, o.pts); c.forEach((v, i) => { if (v && !cov[i]) { cov[i] = 1; lab[i] = o.name } }) });
    course.signs = course.signs.filter(s => {
      const q = xy([s.lat, s.lon]), m0 = s.mi * MI; let best = 1e12, m = m0;
      den.SD.forEach((d, i) => { if (Math.abs(d - m0) < 800) { const dd = Math.hypot(den.S[i][0] - q[0], den.S[i][1] - q[1]); if (dd < best) { best = dd; m = d } } });
      const turn = ['L', 'R', 'CL', 'CR'].includes(s.code); let n = 0, k = 0;
      den.SD.forEach((d, i) => { if (d >= m - 120 && d <= (turn ? m + 120 : m)) { n++; k += cov[i] } });
      return !(n && k / n > (turn ? 0.97 : 0.8));
    });
    const runs = []; let i = 0;
    while (i < den.S.length) {
      if (cov[i]) { let j = i; while (j + 1 < den.S.length && cov[j + 1]) j++;
        if (den.SD[j] - den.SD[i] > 250) { const cnt = {}; for (let k = i; k <= j; k++) cnt[lab[k]] = (cnt[lab[k]] || 0) + 1;
          const names = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
          const idx = d => { let a = 0; while (a < cum.length - 1 && cum[a] < d) a++; return a };
          runs.push([idx(den.SD[i]), idx(den.SD[j]), names.join(' and ')]) }
        i = j + 1 } else i++;
    }
    course.shared = runs; return course;
  }

  function buildCourse(g) {
    const pts = g.pts, cum = cumOf(pts), total = cum[cum.length - 1] / MI;
    const signs = detectTurns(pts, cum).map(t => ({ mi: +t.mi.toFixed(2), lat: pts[t.i][0], lon: pts[t.i][1], code: t.net < 0 ? 'L' : 'R', n: 1, note: '' }));
    const snapMi = (lat, lon) => { let b = 1e12, bi = 0; pts.forEach((p, i) => { const d = hav(p, [lat, lon]); if (d < b) { b = d; bi = i } }); return { mi: +(cum[bi] / MI).toFixed(2), p: pts[bi] } };
    const info = [];
    (g.wpts || []).forEach(w => {
      const s = snapMi(w.lat, w.lon), nm = w.name, txt = (w.desc || '').replace(/\s+/g, ' ');
      const add = (code, n, note) => signs.push({ mi: s.mi, lat: s.p[0], lon: s.p[1], code, n, note });
      if (/barricade/i.test(nm)) add('CS', 4, 'Before the bridge (barricades)');
      else if (/aid station/i.test(nm) && !/water/i.test(nm)) { add('SAG', 1, nm.replace(/ Aid Station.*/i, '') + ' aid station'); info.push({ lat: w.lat, lon: w.lon, name: nm, txt }) }
      else if (/water/i.test(nm)) { add('GP', 2, 'Water station'); add('SS', 1, 'Water station'); info.push({ lat: w.lat, lon: w.lon, name: nm, txt }) }
      else if (/downhill/i.test(nm)) add('CS', 1, 'Steep downhill');
      else if (/trail/i.test(nm)) add('TS', 1, nm);
      else if (/private/i.test(nm)) info.push({ lat: w.lat, lon: w.lon, name: 'Private property', txt });
      else if (/finish|start/i.test(nm)) info.push({ lat: w.lat, lon: w.lon, name: 'Start / Finish', txt: '' });
      else if (nm) info.push({ lat: w.lat, lon: w.lon, name: nm, txt });
    });
    signs.sort((a, b) => a.mi - b.mi);
    const stamp = Date.now().toString(36);
    signs.forEach((s, k) => s.id = 'g' + stamp + '-' + (k + 1));
    return { name: g.name, mi: +total.toFixed(1), pts, signs, info, shared: [] };
  }

  window.DBGeo = { parseGPX, buildCourse, applyOverlap, hav, brg, cumOf };
})();

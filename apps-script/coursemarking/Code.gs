/**
 * Course marking backend. One deployment serves every Aravaipa race: rows are kept apart by the race id in event.js.
 *
 * SETUP (about 3 minutes, signed in as levi@herdcoindy.com)
 *  1. script.google.com > New project. Paste this whole file over what's there. Save.
 *  2. Type a passcode for the admin page between the quotes in NEW_PASSCODE. Pick setPasscode in the toolbar. Run. Approve.
 *  3. Clear NEW_PASSCODE back to '' and Save.
 *  4. Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > Deploy.
 *  5. Copy the Web app URL into event.js (api).
 *  Owner passcode (Herd Co only): put it in NEW_OWNER_PASSCODE, run setOwnerPasscode, then clear it. It opens the same admin
 *  page with route uploads turned on. The race director's passcode can never change a route or add a race.
 *  To update later: Deploy > Manage deployments > edit > New version. That keeps the URL.
 */
const NEW_PASSCODE = '';
const NEW_OWNER_PASSCODE = '';
// Every race sold gets a line here. ends: when it goes read-only. route: fingerprint of the approved course line (dev: sha256 of its points).
const RACES = {
  cocotrain27: { ends: '2027-04-17T00:00:00-07:00', route: '8yO8J7H8Q0h5SaYzPERQeOU6YZuKz0wKMSgdY5PoReQ=' },
};
const NAME = 'Aravaipa Course Marking';
const MAX_TRIES = 10, LOCK_MINUTES = 15, CHUNK = 45000;
const TABS = {
  Marks: ['When', 'Race', 'Marking', 'Mode', 'State', 'Name', 'Lat', 'Lon', 'Photo', 'Device', 'Key', 'Note'],
  Pins: ['Race', 'Version', 'Name', 'Updated', 'By', 'Data'],
};

function setup() {
  const p = PropertiesService.getScriptProperties();
  let ss = null; const id = p.getProperty('SHEET_ID');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(NAME); p.setProperty('SHEET_ID', ss.getId()); }
  Object.keys(TABS).forEach(function (n) {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) { sh.appendRow(TABS[n]); sh.setFrozenRows(1); }
  });
  const first = ss.getSheetByName('Sheet1'); if (first) ss.deleteSheet(first);
  if (!p.getProperty('PHOTO_FOLDER')) p.setProperty('PHOTO_FOLDER', DriveApp.createFolder(NAME + ' Photos').getId());
  Logger.log('Sheet: ' + ss.getUrl());
}
function setPasscode() {
  if (String(NEW_PASSCODE).length < 6) throw new Error('Set NEW_PASSCODE (6 or more characters) first.');
  setup();
  const p = PropertiesService.getScriptProperties(), salt = Utilities.getUuid();
  p.setProperty('PASS_SALT', salt); p.setProperty('PASS_HASH', hash_(salt + NEW_PASSCODE));
  Logger.log('Passcode set. Clear NEW_PASSCODE and save.');
}
function setOwnerPasscode() {
  if (String(NEW_OWNER_PASSCODE).length < 6) throw new Error('Set NEW_OWNER_PASSCODE (6 or more characters) first.');
  if (role_(NEW_OWNER_PASSCODE) === 'admin') throw new Error('Pick something different from the race director passcode.');
  const p = PropertiesService.getScriptProperties(), salt = Utilities.getUuid();
  p.setProperty('OWNER_SALT', salt); p.setProperty('OWNER_HASH', hash_(salt + NEW_OWNER_PASSCODE));
  Logger.log('Owner passcode set. Clear NEW_OWNER_PASSCODE and save.');
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  try {
    if (q.a === 'state') return out_(Object.assign({ race: q.race }, state_(clean_(q.race), Number(q.v || 0)))); // Google reserves the names c and sid in URLs
    return out_({ ok: true, service: 'coursemarking' });
  }  catch (err) { return out_({ error: String(err.message || err) }); }
}
function doPost(e) {
  let b = {};
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return out_({ error: 'bad json' }); }
  try {
    const race = RACES[clean_(b.c)]; if (!race) return out_({ error: 'This race is not set up' });
    const over = Date.now() >= +new Date(race.ends);
    if (b.a === 'mark') return out_(over ? { error: 'closed' } : mark_(b));
    if (['pins', 'board', 'resolve', 'clear'].indexOf(b.a) < 0) return out_({ error: 'unknown action' });
    const who = auth_(b.pass); if (!who) return out_({ error: 'wrong passcode' });
    if (b.a === 'board') return out_(Object.assign(board_(clean_(b.c)), { role: who, closed: over }));
    if (over && who !== 'owner') return out_({ error: 'closed' });
    if (b.a === 'pins') return out_(savePins_(b, who, race));
    if (b.a === 'clear') { sheet_('Marks').appendRow([new Date(), clean_(b.c), 'all', 'clear', 0, 'Admin']); return out_({ ok: true }); }
    return out_(mark_({ c: b.c, id: b.id, m: 'issue', s: 0, n: 'Admin', t: b.t }));
  } catch (err) { return out_({ error: String(err.message || err) }); }
}

function mark_(b) {
  const c = clean_(b.c), id = String(b.id || '').replace(/[^\w-]/g, '').slice(0, 40), m = ['up', 'down', 'sweep', 'issue'].indexOf(b.m) >= 0 ? b.m : null;
  if (!c || !id || !m) return { error: 'missing fields' };
  const key = String(b.k || '').replace(/[^\w-]/g, '').slice(0, 60), cache = CacheService.getScriptCache();
  if (key && cache.get('k:' + key)) return { ok: true, photo: cache.get('p:' + key) || '' };
  let photo = '';
  if (typeof b.ph === 'string' && /^data:image\/jpeg;base64,/.test(b.ph) && b.ph.length < 2.5e6) {
    const f = DriveApp.getFolderById(prop_('PHOTO_FOLDER')).createFile(Utilities.newBlob(Utilities.base64Decode(b.ph.split(',')[1]), 'image/jpeg', c + '-' + id + '-' + Date.now() + '.jpg'));
    try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) { /* Workspace policy may block link sharing */ }
    photo = 'https://drive.google.com/file/d/' + f.getId() + '/view';
  }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    sheet_('Marks').appendRow([new Date(Number(b.t) || Date.now()), c, id, m, Number(b.s) || 0, text_(b.n, 40), num_(b.lat), num_(b.lon), photo, text_(b.dev, 40), key, text_(b.note, 280)]);
  } finally { lock.releaseLock(); }
  if (key) { cache.put('k:' + key, '1', 21600); if (photo) cache.put('p:' + key, photo, 21600); }
  return { ok: true, photo: photo };
}
function savePins_(b, who, race) {
  const c = clean_(b.c); if (!c || !b.pins || !b.pins.pts || !b.pins.signs) return { error: 'missing fields' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const cur = latest_(c), v = cur ? cur.version : 0;
    if (Number(b.base) !== v) return { conflict: true, version: v };
    // The course line is locked. Only the owner passcode can publish a different one.
    const okd = cur ? hash_(JSON.stringify(JSON.parse(cur.json).pts)) : race.route;
    if (who !== 'owner' && hash_(JSON.stringify(b.pins.pts)) !== okd) return { error: 'The route is set for this race. Send Levi the new GPX and he will load it.' };
    const json = JSON.stringify(b.pins), parts = [];
    for (let i = 0; i < json.length; i += CHUNK) parts.push('~' + json.slice(i, i + CHUNK)); // the ~ keeps Sheets from reading a chunk as a number or formula
    sheet_('Pins').appendRow([c, v + 1, text_(b.pins.name, 60), new Date(), text_(b.by, 40)].concat(parts));
    return { ok: true, version: v + 1 };
  } finally { lock.releaseLock(); }
}
function state_(c, have) {
  const cur = latest_(c), v = cur ? cur.version : 0, m = marks_(c, false).marks; delete m.issue;
  return { version: v, pins: v > have ? JSON.parse(cur.json) : null, marks: m, t: Date.now() };
}
function board_(c) {
  const cur = latest_(c), r = marks_(c, true), pins = cur ? JSON.parse(cur.json) : null; if (pins) pins.version = cur.version;
  return { pins: pins, marks: r.marks, recent: r.recent, t: Date.now() };
}
// Rows are applied in the order things happened on the trail, not the order phones found signal.
function marks_(c, full) {
  let rows = sheet_('Marks').getDataRange().getValues().slice(1).filter(function (r) { return r[1] === c; });
  // A clear row from the admin page wipes everything before it. The rows stay in the Sheet as a record.
  let cut = -1; rows.forEach(function (r, i) { if (r[3] === 'clear') cut = i; });
  rows = rows.slice(cut + 1);
  rows.sort(function (a, b) { return +new Date(a[0]) - +new Date(b[0]); });
  const o = { up: {}, down: {}, sweep: {}, issue: {} };
  rows.forEach(function (r) {
    const g = o[r[3]], id = String(r[2]), s = Number(r[4]); if (!g) return;
    if (s > 0) { g[id] = { s: s, n: String(r[5]), t: +new Date(r[0]), p: r[8] || (g[id] && g[id].p) || '' }; if (full && r[3] === 'issue') { g[id].note = String(r[11]); g[id].lat = r[6]; g[id].lon = r[7]; } }
    else delete g[id];
  });
  const recent = full ? rows.slice(-40).reverse().map(function (r) { return { t: +new Date(r[0]), id: String(r[2]), m: r[3], s: Number(r[4]), n: String(r[5]), p: r[8] }; }) : [];
  return { marks: o, recent: recent };
}
function latest_(c) {
  const sh = sheet_('Pins'), n = sh.getLastRow(); if (n < 2) return null;
  const ids = sh.getRange(2, 1, n - 1, 2).getValues(); let row = 0, v = 0;
  ids.forEach(function (r, i) { if (r[0] === c && Number(r[1]) > v) { v = Number(r[1]); row = i + 2; } });
  return row ? { version: v, json: sh.getRange(row, 6, 1, sh.getLastColumn() - 5).getValues()[0].filter(String).map(function (x) { return String(x).slice(1); }).join('') } : null;
}

function sheet_(n) { return SpreadsheetApp.openById(prop_('SHEET_ID')).getSheetByName(n); }
function prop_(k) { const v = PropertiesService.getScriptProperties().getProperty(k); if (!v) throw new Error('Run setPasscode first'); return v; }
function clean_(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20); }
function text_(s, n) { s = String(s == null ? '' : s).slice(0, n); return /^[=+\-@']/.test(s) ? "'" + s : s; } // never let typed text run as a formula
function num_(x) { if (x === undefined || x === null || x === '') return ''; const n = Number(x); return isFinite(n) ? Math.round(n * 1e6) / 1e6 : ''; }
function hash_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function auth_(pass) {
  const cache = CacheService.getScriptCache(), n = Number(cache.get('fails') || 0);
  if (n >= MAX_TRIES) throw new Error('Too many wrong passcodes. Try again in ' + LOCK_MINUTES + ' minutes.');
  const who = role_(pass);
  if (!who) cache.put('fails', String(n + 1), LOCK_MINUTES * 60);
  return who;
}
function role_(pass) {
  const p = PropertiesService.getScriptProperties(), is = function (k) { const h = p.getProperty(k + '_HASH'); return !!h && hash_(p.getProperty(k + '_SALT') + String(pass || '')) === h; };
  return is('OWNER') ? 'owner' : is('PASS') ? 'admin' : '';
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/**
 * Stamp finder backend (herdcoindy.com/stamps). Keeps the list in a Google Sheet and asks Claude for names and prices.
 *
 * SETUP (about 10 minutes, signed in as levi@herdcoindy.com)
 *  1. script.google.com > New project. Paste this whole file over what's there. Save.
 *  2. Project Settings (gear) > Script Properties > Add script property, twice:
 *       ANTHROPIC_KEY   your API key from the Claude Console
 *       PASSCODE        the passcode for the page, 6 or more characters
 *  3. Back in the editor, pick setup in the toolbar. Run. Approve. It makes the Sheet and scrambles the passcode.
 *  4. Pick testLookup. Run. The log shows what one lookup found and what it cost.
 *  5. Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > Deploy.
 *  6. The Web app URL goes in stamps/config.js.
 *  New passcode later: add PASSCODE again and run setup.
 *  To update the code later: Deploy > Manage deployments > edit > New version. That keeps the URL.
 *  Stronger model: add a MODEL property set to claude-sonnet-5-6 (about 10 cents a lookup).
 */
const NAME = 'Stamp Finder';
const DAILY_CAP = 150;               // most requests to Claude in one day, whatever happens
const MAX_TRIES = 10, LOCK_MINUTES = 15, CELL = 49000;
const PRICES = { 'claude-haiku-5-5': [0.1, 0.5], 'claude-sonnet-5-6': [2, 10] }; // dollars per million tokens, Dec 2026
const TABS = { Items: ['Id', 'Updated', 'Name', 'Data'], Log: ['When', 'Kind', 'Searches', 'Tokens in', 'Tokens out', 'About $'] };
const SEED = [];

function setup() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('SHEET_ID');
  let ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(NAME); p.setProperty('SHEET_ID', ss.getId()); }
  Object.keys(TABS).forEach(function (n) {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) { sh.appendRow(TABS[n]); sh.setFrozenRows(1); }
  });
  const first = ss.getSheetByName('Sheet1'); if (first) ss.deleteSheet(first);
  const pass = p.getProperty('PASSCODE');
  if (pass) {
    if (pass.length < 6) throw new Error('Make PASSCODE 6 or more characters, then run setup again.');
    const salt = Utilities.getUuid();
    p.setProperty('PASS_SALT', salt); p.setProperty('PASS_HASH', hash_(salt + pass)); p.deleteProperty('PASSCODE');
  }
  if (!p.getProperty('PASS_HASH')) throw new Error('Add the PASSCODE script property, then run setup again.');
  if (!p.getProperty('ANTHROPIC_KEY')) throw new Error('Add the ANTHROPIC_KEY script property, then run setup again.');
  if (SEED.length && sheet_('Items').getLastRow() < 2) SEED.forEach(function (d) { save_(d); });
  Logger.log('Ready. Sheet: ' + ss.getUrl());
}
function testLookup() {
  const r = ask_({ kind: 'test', search: 2, prompt: 'Research a Stampin\' Up! product: the Pine Tree Punch, item 149521. Do at most 2 web searches. Reply with only JSON: {"first_catalog":"","original_price":null,"bundle":"","used_price_low":null,"used_price_high":null,"sources":[{"title":"","url":""}]}' });
  Logger.log(JSON.stringify(r, null, 1));
  Logger.log('Right answers: 2019 Holiday Catalog, $18, Perfectly Plaid Bundle, about $18 to $30 used.');
}

function doGet() { return out_({ ok: true, service: 'stamps' }); }
function doPost(e) {
  let b = {};
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return out_({ error: 'bad_request' }); }
  try {
    const bad = auth_(b.pass); if (bad) return out_({ error: bad });
    if (b.a === 'list') return out_({ ok: true, items: list_() });
    if (b.a === 'save') { save_(b.item); return out_({ ok: true }); }
    if (b.a === 'del') { del_(b.id); return out_({ ok: true }); }
    if (b.a === 'ask') return out_(ask_(b));
    return out_({ error: 'bad_request' });
  } catch (err) { return out_({ error: 'failed', detail: String(err.message || err).slice(0, 200) }); }
}

/* The list */
function list_() {
  const sh = sheet_('Items'), n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 4, n - 1, 1).getValues().map(function (r) { try { return JSON.parse(String(r[0]).slice(1)); } catch (x) { return null; } }).filter(Boolean);
}
function row_(sh, id) {
  const n = sh.getLastRow(); if (n < 2) return 0;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return 0;
}
function save_(d) {
  const id = String((d && d.id) || '').replace(/[^\w-]/g, '').slice(0, 40); if (!id || typeof d.name !== 'string') throw new Error('missing fields');
  let json = JSON.stringify(d); if (json.length > CELL) { delete d.thumb; json = JSON.stringify(d); }
  if (json.length > CELL) throw new Error('too big');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sheet_('Items'), row = row_(sh, id), v = [id, new Date(), "'" + d.name.slice(0, 120), '~' + json]; // the ~ and ' keep Sheets from reading text as a formula
    if (row) sh.getRange(row, 1, 1, 4).setValues([v]); else sh.appendRow(v);
  } finally { lock.releaseLock(); }
}
function del_(id) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { const sh = sheet_('Items'), row = row_(sh, String(id)); if (row) sh.deleteRow(row); } finally { lock.releaseLock(); }
}

/* Claude */
function ask_(b) {
  const prompt = String(b.prompt || ''), images = Array.isArray(b.images) ? b.images.slice(0, 4) : [], n = Math.min(3, Math.max(0, Number(b.search) || 0));
  if (!prompt || prompt.length > 12000 || prompt.indexOf("Stampin' Up!") < 0) return { error: 'bad_request' };
  if (images.some(function (x) { return typeof x !== 'string' || x.length > 3e6; })) return { error: 'bad_picture' };
  if (!count_()) return { error: 'day_cap' };
  const p = PropertiesService.getScriptProperties(), model = p.getProperty('MODEL') || 'claude-haiku-5-5';
  const content = images.map(function (x) { return { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: x } }; }).concat([{ type: 'text', text: prompt }]);
  const req = { model: model, max_tokens: 5000, messages: [{ role: 'user', content: content }] };
  if (n) req.tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: n, user_location: { type: 'approximate', country: 'US' } }];
  let blocks = [], used = { i: 0, o: 0, s: 0 }, stop = '';
  for (let k = 0; k < 3; k++) {
    let res;
    try {
      res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify(req),
        headers: { 'x-api-key': p.getProperty('ANTHROPIC_KEY'), 'anthropic-version': '2023-06-01' } });
    } catch (x) { return { error: 'slow' }; }
    const code = res.getResponseCode(), text = res.getContentText();
    if (code !== 200) {
      console.error(code + ' ' + text.slice(0, 500));
      return { error: /credit balance|billing|spend limit|usage limits/i.test(text) ? 'credits' : code === 401 || code === 403 ? 'key' : code === 429 || code >= 500 ? 'busy' : 'failed', detail: text.slice(0, 200) };
    }
    const r = JSON.parse(text), u = r.usage || {};
    used.i += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); used.o += u.output_tokens || 0; used.s += (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
    blocks = blocks.concat(r.content || []); stop = r.stop_reason;
    if (stop !== 'pause_turn') break;
    req.messages = [req.messages[0], { role: 'assistant', content: blocks }];
  }
  const rate = PRICES[model] || PRICES['claude-sonnet-5-6'], cost = used.s * 0.01 + (used.i * rate[0] + used.o * rate[1]) / 1e6;
  try { sheet_('Log').appendRow([new Date(), String(b.kind || '').slice(0, 20), used.s, used.i, used.o, Math.round(cost * 10000) / 10000]); } catch (x) { /* the log is only for Levi */ }
  // Keep only links that the search returned, so a made-up address never reaches the page.
  const seen = {}; let last = -1;
  blocks.forEach(function (c, i) { if (c.type === 'web_search_tool_result') { last = i; if (Array.isArray(c.content)) c.content.forEach(function (w) { if (w.url) seen[norm_(w.url)] = 1; }); } });
  const v = json_(blocks.slice(last + 1).filter(function (c) { return c.type === 'text'; }).map(function (c) { return c.text; }).join(''));
  if (!v) return { error: 'unclear' };
  if (n) v.sources = (Array.isArray(v.sources) ? v.sources : []).filter(function (s) { return s && seen[norm_(s.url)]; });
  return { ok: true, v: v, searched: used.s > 0, cost: cost };
}
function norm_(u) { return String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/[#].*$/, '').replace(/\/$/, '').toLowerCase(); }
function json_(t) {
  const a = t.indexOf('{'), z = t.lastIndexOf('}'); if (a < 0 || z < a) return null;
  try { return JSON.parse(t.slice(a, z + 1)); } catch (x) { return null; }
}
function count_() {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const p = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), 'America/Indiana/Indianapolis', 'yyyy-MM-dd'), c = (p.getProperty('DAY') || '').split(' '), n = c[0] === day ? Number(c[1]) : 0;
    if (n >= DAILY_CAP) return false;
    p.setProperty('DAY', day + ' ' + (n + 1)); return true;
  } finally { lock.releaseLock(); }
}

/* Passcode: 10 wrong tries locks the page for 15 minutes. */
function auth_(pass) {
  const p = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache(), h = p.getProperty('PASS_HASH'), n = Number(c.get('tries') || 0);
  if (!h) return 'not_set_up';
  if (n >= MAX_TRIES) return 'locked';
  if (hash_(p.getProperty('PASS_SALT') + String(pass || '')) === h) return '';
  c.put('tries', String(n + 1), LOCK_MINUTES * 60);
  return 'wrong_passcode';
}
function hash_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function sheet_(n) { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName(n); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

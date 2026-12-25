/* Take my biology with me: one file, made and read on the device (step 5.7 of the study plan). Described in docs/records.md; change both together.
 * The file is a page that opens without internet, sign-in or this site. It has no program in it, except the small one that asks for the password when there is one.
 * The same work stands in it as plain data, one thing on each line, before the page itself: a file that is cut or damaged loses a few lines and not all of it.
 * EVERYTHING in a file is a stranger's until clean() has looked at it: only known kinds, known shapes and plain text go on. Nothing of a file is ever put into a page as HTML.
 * No screen code, so node can test it (.claude-tools/test-keepfile.mjs). Password: the Web Crypto of the browser (PBKDF2 and AES-GCM), nothing home-made. */
(function (root) {
'use strict';
var FORMAT = 'my-biology', V = 1, TURNS = 600000, PART = 40000, BIG = 20e6, KINDS = { explanation: 'nu.explain.v1', proof: 'nu.proof.v1', review: 'nu.review.v1' }, STEPS = ['know', 'rebuild', 'explain', 'use'], OPEN = '<script type="application/json" id="' + FORMAT + '">';
var C = root.crypto || (typeof globalThis === 'object' ? globalThis.crypto : null), own = Object.prototype.hasOwnProperty;
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function line(x) { return JSON.stringify(x).replace(/[<>&\u2028\u2029]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); }); }   // no < in the data: nothing can end the block early
function hex(b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
function b64(b) { var u = new Uint8Array(b), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
function un64(s) { var t = atob(s), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
function bytes(s) { return new TextEncoder().encode(s); }
async function sum(lines) { return C && C.subtle ? hex(await C.subtle.digest('SHA-256', bytes(lines.join('\n')))) : ''; }

// ---- what a record of a file may look like ----
function word(x) { return typeof x === 'string' && /^[A-Za-z0-9_.-]{1,100}$/.test(x) && !(x in {}); }
function day(k) { var m = typeof k === 'string' && /^(\d{4})-(\d\d)-(\d\d)$/.exec(k), d = m && new Date(+m[1], m[2] - 1, +m[3]); return !!d && d.getMonth() === m[2] - 1 && d.getDate() === +m[3] && +m[1] > 2000 && +m[1] < 2200; }
function when(t) { var d = typeof t === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]{5,12}Z$/.test(t) ? +new Date(t) : NaN; return d > 9.4e11 && d < Date.now() + 731 * 864e5; }   // two years: the clock of a device can be wrong
function text(x, n) { return typeof x === 'string' ? x.slice(0, n) : undefined; }
function clean(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x) || !own.call(KINDS, x.kind) || !word(x.id) || x.id.indexOf(x.kind + '.') !== 0 || typeof x.about !== 'string' || !/^(idea|link)\.[a-z0-9.-]{1,90}$/.test(x.about) || !when(x.made)) return null;
  var r = { id: x.id, kind: x.kind, v: x.v > 0 && x.v < 1000 ? Math.floor(x.v) : 1, about: x.about, made: x.made, changed: when(x.changed) ? x.changed : x.made }, f = x.from && typeof x.from === 'object' ? x.from : {}, known = {};
  function put(k, v) { known[k] = 1; if (v !== undefined) r[k] = v; }
  function yes(l) { l.forEach(function (k) { put(k, typeof x[k] === 'boolean' ? x[k] : undefined); }); } function names(l) { l.forEach(function (k) { put(k, word(x[k]) ? x[k] : undefined); }); }
  ['id', 'kind', 'v', 'about', 'made', 'changed', 'from'].forEach(function (k) { known[k] = 1; });
  if (x.kind === 'explanation') {
    put('text', text(x.text, 5000) || ''); put('ask', text(x.ask, 600)); names(['prompt']); put('sketch', x.sketch === 'paper' ? 'paper' : undefined); yes(['said', 'test', 'draft']); put('checked', undefined);
    if (x.checked && typeof x.checked === 'object') { r.checked = {}; ['cause', 'how', 'result'].forEach(function (k) { if (own.call(x.checked, k) && typeof x.checked[k] === 'boolean') r.checked[k] = x.checked[k]; }); }
  } else {
    if (STEPS.indexOf(x.step) < 0) return null; put('step', x.step);
    if (x.kind === 'proof') { yes(['right', 'reason', 'hint', 'paper', 'data', 'test']); names(['case', 'mixup', 'words']); put('missing', x.missing >= 0 && x.missing <= 3 ? Math.floor(x.missing) : undefined); put('mixups', Array.isArray(x.mixups) ? x.mixups.filter(word).slice(0, 10) : undefined); }
    else { if (!day(x.due)) return null; put('due', x.due); put('wait', x.wait >= 0 && x.wait < 5000 ? Math.round(x.wait) : 0); names(['last']); }
  }
  Object.keys(x).slice(0, 60).forEach(function (k) { if (!known[k] && /^[a-z][A-Za-z0-9]{0,30}$/.test(k) && !(k in {}) && (typeof x[k] === 'boolean' || (typeof x[k] === 'number' && isFinite(x[k])) || typeof x[k] === 'string')) r[k] = typeof x[k] === 'string' ? x[k].slice(0, 5000) : x[k]; });   // from a newer page: kept as plain text
  r.from = { by: ['student', 'site', 'file'].indexOf(f.by) > -1 ? f.by : 'student', at: text(f.at, 120) || '' }; return r;
}

// ---- make ----
var NOTE = '<!-- My biology. This file is private: keep it safe.\n  It opens in any browser, without internet. The work also stands here as plain data (JSON): the block "' + FORMAT + '" below, one thing on each line.\n  kind "explanation": my own words. "proof": one time I showed something. "review": the next visit. "idea", "link", "word", "exercise": what they are about. Dates are in UTC.\n  To bring it back: My Study Plan, My biology map, Take it with me. -->\n';
var STYLE = 'body{margin:0;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#000;background:#f1f6f0}header{background:#014a27;color:#fff;padding:10px 16px}h1{margin:0;font-size:1.4rem;color:#FFD100}main{max-width:860px;margin:0 auto;padding:8px 12px;display:grid;gap:8px}section{background:#fff;border:1px solid #c9d6cd;border-radius:12px;padding:8px 12px;min-width:0}h2{font-size:1.2rem;color:#014a27;margin:0 0 4px}h3{font-size:1rem;margin:8px 0 2px}p,ul,ol{margin:4px 0}ul,ol{padding-left:20px}.me{border-left:4px solid #016836;padding:2px 8px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}.two{display:grid;gap:8px}@media(min-width:640px){.two{grid-template-columns:1fr 1fr}}summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}summary::before{content:"\\25B8";margin-right:8px}details[open]>summary::before{content:"\\25BE"}input,button{font:inherit;min-height:44px;padding:6px 12px;border:2px solid #014a27;border-radius:10px}button{background:#FFD100;font-weight:700}a{color:#014a27}@media print{section{break-inside:avoid}}';
// the only program that can be in a file: it asks for the password. It has no student text in it, and the page allows nothing else to run (its SHA-256 stands in the page)
var UNLOCK = '(function(){var f=document.getElementById("pw"),m=document.getElementById("msg");function u(s){var t=atob(s),a=new Uint8Array(t.length);for(var i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a}f.onsubmit=async function(e){e.preventDefault();var c=window.crypto&&crypto.subtle;if(!c){m.textContent="This browser cannot open it here. Try Chrome, Edge or Firefox on a computer, or bring it back on the site.";return}m.textContent="One moment\\u2026";try{var d=document.getElementById("' + FORMAT + '").textContent.split("\\n").filter(Boolean),h=JSON.parse(d[0]+"]}"),L=h.locked,k=await c.importKey("raw",new TextEncoder().encode(document.getElementById("p").value.normalize("NFC")),"PBKDF2",false,["deriveKey"]);k=await c.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:u(L.salt),iterations:L.turns},k,{name:"AES-GCM",length:256},false,["decrypt"]);var out="";for(var i=0;i<L.parts;i++){var p;try{p=JSON.parse(d[i+1].replace(/,$/,"")).split(".");p=new TextDecoder().decode(await c.decrypt({name:"AES-GCM",iv:u(p[0]),additionalData:new TextEncoder().encode("' + FORMAT + '|"+h.v+"|"+i+"|"+L.parts)},k,u(p[1])))}catch(x){if(!i)throw x;continue}if(p[0]==="h")out+=p.slice(1)}document.getElementById("app").innerHTML=out}catch(x){m.textContent="That password does not open this file."}}})()';
function shell(head, block, body) {
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' + NOTE + '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'' + (head ? '; script-src \'sha256-' + head + '\'' : '') + '">\n<title>My biology</title>\n' + OPEN + '\n' + block + '\n</script>\n<style>' + STYLE + '</style>\n</head>\n<body>\n<header><h1>My biology</h1></header>\n<main id="app">\n' + body + '\n</main>\n</body>\n</html>\n';
}
async function keyOf(password, salt, turns, use) {
  var k = await C.subtle.importKey('raw', bytes(String(password).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: turns }, k, { name: 'AES-GCM', length: 256 }, false, [use]);
}
function aad(v, i, n) { return bytes(FORMAT + '|' + v + '|' + i + '|' + n); }
// list: the records and what they are about. body: the page, made with esc() for every text. password: '' = none
async function make(list, body, password, made) {
  var lines = list.map(line), head = { format: FORMAT, v: V, made: made || new Date().toISOString(), count: lines.length };
  if (!password) { head.sum = await sum(lines); return shell('', line(head).slice(0, -1) + ',"list":[\n' + lines.join(',\n') + '\n]}', body); }
  if (!C || !C.subtle) throw new Error('no crypto'); var parts = ['k' + FORMAT], one = '', i; lines.forEach(function (l) { if (one && one.length + l.length > PART) { parts.push('d' + one); one = ''; } one += (one ? '\n' : '') + l; }); if (one) parts.push('d' + one);
  for (i = 0; i < body.length;) { var e = Math.min(body.length, i + PART), c = body.charCodeAt(e - 1); if (e < body.length && c >= 0xD800 && c < 0xDC00) e--; parts.push('h' + body.slice(i, e)); i = e; }
  var salt = C.getRandomValues(new Uint8Array(16)), key = await keyOf(password, salt, TURNS, 'encrypt'), out = [];
  for (i = 0; i < parts.length; i++) { var iv = C.getRandomValues(new Uint8Array(12)); out.push(JSON.stringify(b64(iv) + '.' + b64(await C.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: aad(V, i, parts.length) }, key, bytes(parts[i]))))); }
  var h = { format: FORMAT, v: V, locked: { how: 'AES-GCM 256, key from PBKDF2 SHA-256', salt: b64(salt), turns: TURNS, parts: parts.length } }, hash = b64(await C.subtle.digest('SHA-256', bytes(UNLOCK)));
  return shell(hash, line(h).slice(0, -1) + ',"list":[\n' + out.join(',\n') + '\n]}', '<section><h2>This file has a password</h2><form id="pw"><p><label for="p">Password</label></p><p><input type="password" id="p" autocomplete="off"> <button>Open</button></p></form><p id="msg" role="status"></p><p>If you forget it, nobody can open the file, not even us.</p></section>\n<script>' + UNLOCK + '</script>');
}

// ---- read. Gives {ok, why, v, newer, made, locked, wrong, lost, cut, changed, list: records that are clean, other: how many lines about ideas} ----
async function read(txt, password) {
  var o = { ok: false, why: '', v: 0, newer: false, made: '', locked: false, wrong: false, lost: 0, cut: false, changed: false, list: [], other: 0 }; txt = String(txt); if (txt.length > BIG) { o.why = 'big'; return o; }
  var a = txt.indexOf('{"format":"' + FORMAT + '"'); if (a < 0) { a = txt.indexOf(OPEN); if (a < 0) { o.why = 'other'; return o; } a += OPEN.length; } var z = txt.indexOf('</script', a), ls = txt.slice(a, z < 0 ? undefined : z).split(/\r?\n/).filter(function (l) { return l.trim(); }), h = null, end = ls[ls.length - 1] === ']}';
  try { h = JSON.parse(ls[0] + ']}'); } catch (e) { /* the first line is damaged */ } if (!h || typeof h !== 'object') h = {}; o.cut = !end; o.v = h.v > 0 ? Math.floor(h.v) : 0; o.newer = o.v > V; if (when(h.made)) o.made = h.made; ls = ls.slice(1, end ? -1 : undefined).map(function (l) { return l.replace(/,\s*$/, ''); }); var k = h.locked;
  if (k && typeof k === 'object') {
    o.locked = true; if (!password) { o.why = 'password'; return o; } if (!C || !C.subtle) { o.why = 'crypto'; return o; }
    var turns = +k.turns, n = +k.parts, key, plain = []; if (!(turns >= 1e5 && turns <= 2e6 && n > 0 && n < 5000 && typeof k.salt === 'string')) { o.why = 'other'; return o; }   // a file cannot keep this page busy for hours
    try { key = await keyOf(password, un64(k.salt), turns, 'decrypt'); } catch (e) { o.why = 'other'; return o; }
    var good = 0; for (var i = 0; i < Math.min(n, ls.length); i++) { try { var p = JSON.parse(ls[i]).split('.'), t = new TextDecoder().decode(await C.subtle.decrypt({ name: 'AES-GCM', iv: un64(p[0]), additionalData: aad(o.v, i, n) }, key, un64(p[1]))); good++; if (t[0] === 'd') plain = plain.concat(t.slice(1).split('\n')); } catch (e) { o.lost++; } }
    if (!good) { o.why = 'password'; o.wrong = true; o.lost = 0; return o; } if (n > ls.length) o.cut = true; ls = plain;
  } else if (h.sum && !o.cut) o.changed = !!C && !!C.subtle && (await sum(ls)) !== h.sum;
  var ids = Object.create(null); ls.forEach(function (l) {
    var x; try { x = JSON.parse(l); } catch (e) { o.lost++; return; } if (x && ['idea', 'link', 'word', 'exercise', 'visit'].indexOf(x.kind) > -1) { o.other++; return; }
    var r = clean(x); if (!r) { o.lost++; return; } if (!ids[r.id] && o.list.length < 20000) { ids[r.id] = 1; o.list.push(r); } });
  o.ok = o.list.length > 0; if (!o.ok) o.why = o.other || h.count === 0 ? 'empty' : 'other'; return o;
}
// What a file adds to this device: only records that are not here yet. Nothing here is changed
function fresh(list, here) { var ids = Object.create(null); here.forEach(function (r) { ids[r.id] = 1; }); return list.filter(function (r) { return !ids[r.id]; }).map(function (r) { return Object.assign({}, r, { from: { by: 'file', at: r.from.at } }); }); }
var api = { FORMAT: FORMAT, V: V, KINDS: KINDS, esc: esc, clean: clean, make: make, read: read, fresh: fresh };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KeepFile = api;
})(typeof window === 'undefined' ? this : window);

/* Speak my week: the screen. The student talks (or types), the calendar fills in while they talk, and one question at a time asks for what is missing.
 * The words in the box are the only source: every change of the words is read again by speak-parse.js. A row changed by hand (fixes) wins until its words change.
 * The voice: the speech service of the browser (Chrome, Edge, Safari). No voice there (Firefox): typing, or the microphone on the phone keyboard. Nothing said is saved, only the schedule.
 * Where the voice goes: on the device when the browser can (SpeechRecognition.available with processLocally), else to the service of the browser. priv() says which, and it never changes from device to service without a tap.
 * open(box, o): o = {first, plan, sem, cat, edit(item, f), hand(), back(), done(plan)}
 */
(function () {
'use strict';
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ORDER = [1, 2, 3, 4, 5, 6, 0], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var EX1 = 'My BIOS 101 lab is Thursday 2 to 4:50. I have Chem 102 Monday and Wednesday 11 to 11:50. Psych 101 is online. I work Friday and Saturday 4 to 9.', EX2 = 'I work Friday 5 to 9 now. Drop Soc 101. My chem exam is February 19.';
var Rec = window.SpeechRecognition || window.webkitSpeechRecognition, P = window.SpeakParse, courses = null, box, o, words = '', live = '', on = false, rec = null, quiet = 0, open_ = false, heard = false, meterOn = null, waiting = 0, fixes = {}, gone = {}, extra = {}, seen = null, askFor = '', nid = 0, note = '';
fetch('courses.json?v=2').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { courses = j; if (box && seen) paint(); }).catch(function () { /* it works without the list */ });

function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function mins(t) { var a = t.split(':'); return a[0] * 60 + +a[1]; }
function clock(t) { var m = mins(t), h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); }
function days(d) { return d.length === 7 ? 'Every day' : ORDER.filter(function (n) { return d.indexOf(n) > -1; }).map(function (n) { return DAYS[n]; }).join(' '); }
function when(it) { var f = P.often(it); return it.online ? 'Online, no class time' : (it.days.length ? days(it.days) : 'Day?') + ', ' + (it.start ? clock(it.start) + (it.end ? ' to ' + clock(it.end) : '') : 'time?') + (f ? ', ' + f + (it.every > 1 && it.from ? ' from ' + date(first(it)) : '') : ''); }
function first(it) { var d = P.dt(it.from), i = 0; while (i++ < 40 && (it.days.indexOf(d.getDay()) < 0 || !P.on(it, P.iso(d)) || P.iso(d) < o.sem.first)) d.setDate(d.getDate() + 1); return P.iso(d); }
function date(k) { var a = k.split('-'), d = new Date(+a[0], a[1] - 1, +a[2]); return DAYS[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
function what(x) { return { practical: 'lab practical', 'lab-exam': 'lab exam', 'lecture-exam': 'lecture exam', quiz: 'quiz', final: 'final exam' }[x.kind] || 'exam'; }
function newId() { return 'v' + Date.now().toString(36) + (++nid); }

// ---- what was understood, with the changes made by hand ----
function read(text) {
  var r = P.parse(text, { sem: o.sem, courses: courses, have: o.first ? null : o.plan }), n = {};
  function hand(it) { if (!it) return it; var k = P.norm(it.name), was; n[k] = (n[k] || 0) + 1; k += '#' + n[k]; was = JSON.stringify(it); it.key = k; it.was = was; if (gone[k] === was) return null; if (fixes[k] && fixes[k].was === was) { var f = JSON.parse(JSON.stringify(fixes[k].it)); f.key = k; f.was = was; return f; } return it; }
  if (r.lab) r.lab.name = 'BIOS 101 lab'; r.lab = hand(r.lab); r.items = r.items.map(hand).filter(Boolean);
  r.own = r.own.filter(function (x) { x.key = 'own' + P.norm(x.name) + x.due; return !gone[x.key]; }); r.drop = r.drop.filter(function (x) { x.key = 'drop' + P.norm(x.name); return !gone[x.key]; });
  return r;
}
function question(r) {   // the first thing that is missing
  var it = r.lab && P.missing(r.lab) ? r.lab : null, m; if (!it) it = r.items.filter(function (x) { return P.missing(x); })[0];
  if (it) { m = P.missing(it); if (m === 'week' || m === 'nth') return { it: it, name: it.name, pick: m, q: m === 'week' ? it.name + ': which is the first one?' : it.name + ': which ' + days(it.days) + ' of the month?' }; return { it: it, name: it.name, q: (m === 'days' ? 'Which day is ' : m === 'end' ? 'When does it end: ' : m === 'time' ? 'What time is ' : 'When is ') + it.name + '?' }; }
  if (o.first && !r.lab) return { it: null, name: 'BIOS 101 lab', q: 'When is your BIOS 101 lab?' };
  var e = r.own.filter(function (x) { return !x.due; })[0]; if (e) return { own: e, name: e.name + ' ' + what(e), q: 'What date is the ' + e.name + ' ' + what(e) + '?' };
  return null;
}
function clashes(l) {
  var out = []; l = l.filter(function (x) { return x.start && x.end && /^(class|work|other)$/.test(x.cat); });
  l.forEach(function (a, i) { l.slice(i + 1).forEach(function (b) { var d = P.both(a, b, o.sem); if (d > -1 && mins(a.start) < mins(b.end) && mins(b.start) < mins(a.end)) out.push(a.name + ' and ' + b.name + ' are at the same time on ' + DAYS[d] + '.'); }); }); return out.slice(0, 2);
}
// meals and breaks: never put in without asking. In the plan already, or tapped here
function has(x) { return o.plan.items.some(function (it) { return it.name === x.name; }); }
function wants(x) { return x.name in extra ? extra[x.name] : has(x); }
function result(r) {
  var p = Object.assign({}, o.plan), l = o.extras; p.items = o.plan.items.filter(function (it) { var x = l.filter(function (y) { return y.name === it.name; })[0]; return !x || wants(x); }).concat(l.filter(function (x) { return wants(x) && !has(x); }).map(function (x) { return Object.assign({}, x, { id: newId() }); }));
  return P.apply(p, r, newId);
}
function extras(r) {
  var l = o.extras.filter(function (x) { return !(x.menu && r.meals[x.menu]); }), n = l.filter(wants).length;
  return '<div class="more"><p><b>Meals and breaks.</b> Tap the ones you want. The others stay out.</p><div class="row">' + l.map(function (x) { return '<button type="button" class="b" data-extra="' + esc(x.name) + '" aria-pressed="' + wants(x) + '">' + (wants(x) ? '✓ ' : '+ ') + esc(x.name.replace(/[:,].*/, '')) + '</button>'; }).join('') + '<button type="button" class="b" id="xAll">' + (n ? 'None' : 'All of them') + '</button></div></div>';
}
function ready(r) { var c = JSON.parse(JSON.stringify(r)), good = function (x) { return !P.missing(x); }; c.items = c.items.filter(good); if (c.lab && !good(c.lab)) c.lab = null; c.own = c.own.filter(function (x) { return x.due; }); return c; }

// ---- the small calendar ----
function week(r) {
  var p = result(ready(r)), l = p.items.filter(function (it) { return it.days.length && it.start; });
  if (o.first ? r.lab && !P.missing(r.lab) : p.set.day) l = l.concat([{ name: 'BIOS 101 lab', cat: 'class', days: [p.set.day], start: p.set.start, end: p.set.end }]);
  var fresh = {}; r.items.concat(r.lab ? [r.lab] : []).forEach(function (x) { fresh[P.norm(x.name)] = 1; });
  function end(it) { var e = mins(it.end); return e <= mins(it.start) ? 1440 : e; }
  var h0 = Math.min.apply(null, [540].concat(l.map(function (x) { return mins(x.start); }))), h1 = Math.max.apply(null, [1020].concat(l.map(end))); h0 = Math.floor(h0 / 60); h1 = Math.ceil(h1 / 60); var H = h1 - h0;
  return '<div class="mini" aria-hidden="true"><div class="mh"><span></span>' + ORDER.map(function (n) { return '<b>' + DAYS[n] + '</b>'; }).join('') + '</div><div class="mg" style="--n:' + H + '"><div class="mt">' + Array.apply(null, Array(H)).map(function (x, i) { var h = h0 + i; return i % 2 ? '' : '<span style="top:' + 100 * i / H + '%">' + (h % 12 || 12) + (h < 12 || h === 24 ? 'a' : 'p') + '</span>'; }).join('') + '</div>' + ORDER.map(function (n) { return '<div class="md">' + l.filter(function (it) { return it.days.indexOf(n) > -1; }).map(function (it) { var a = mins(it.start), b = end(it); return '<i class="' + (!o.first && fresh[P.norm(it.name)] ? 'new' : '') + (P.often(it) ? ' some' : '') + '" style="--c:' + o.cat[it.cat][1] + ';top:' + 100 * (a - h0 * 60) / (H * 60) + '%;height:' + 100 * (b - a) / (H * 60) + '%">' + esc(it.name) + '</i>'; }).join('') + '</div>'; }).join('') + '</div></div>';
}

// ---- the list ----
function flip(t) { return ('0' + (mins(t) / 60 + 12 | 0) % 24).slice(-2) + t.slice(2); }
function row(it) {
  var tag = it.unknown ? 'Not in the UWP catalog. Check the number.' : it.title ? it.title : '', t = it.start && it.ampm ? '<button type="button" class="b" data-flip="' + it.key + '">Make it ' + (mins(it.start) < 720 ? 'PM' : 'AM') + '</button>' : '';
  return '<li style="--c:' + o.cat[it.cat][1] + '"><span class="dot"></span><span class="grow"><b>' + esc(it.name) + '</b> ' + esc(when(it)) + (it.guess ? ' <span class="nw">(end is a guess)</span>' : '') + (tag ? '<br>' + esc(tag) : '') + '</span>' + t + '<button type="button" class="b" data-fix="' + it.key + '" aria-label="Change ' + esc(it.name) + '">Change</button><button type="button" class="b" data-gone="' + it.key + '" aria-label="Remove ' + esc(it.name) + '">✕</button></li>';
}
function paint() {
  var mine = (words + live).trim(), example = !mine, r = seen = read(example ? (o.first ? EX1 : EX2) : mine), h = '', q = example ? null : question(r), all = (r.lab ? [r.lab] : []).concat(r.items), rows = all.map(row);
  r.own.forEach(function (x) { rows.push('<li style="--c:' + o.cat.practice[1] + '"><span class="dot"></span><span class="grow"><b>' + esc(x.name) + (x.exam ? ' ' + what(x) : '') + '</b> ' + (x.due ? (x.exam ? '' : 'due ') + date(x.due) : 'Date?') + '</span><button type="button" class="b" data-gone="' + esc(x.key) + '" aria-label="Remove ' + esc(x.name) + '">✕</button></li>'); });
  Object.keys(r.ex).forEach(function (k) { rows.push('<li style="--c:' + o.cat.practice[1] + '"><span class="dot"></span><span class="grow"><b>BIOS101 Lab Exam ' + k + '</b> ' + date(r.ex[k]) + '</span></li>'); });
  r.drop.forEach(function (x) { rows.push('<li style="--c:#d62f2f"><span class="dot"></span><span class="grow"><b>Take out: ' + esc(x.name) + '</b>' + (x.days ? ' on ' + days(x.days) : '') + '</span><button type="button" class="b" data-gone="' + esc(x.key) + '">Keep it</button></li>'); });
  var s = r.set, me = []; if (s.wake) me.push('Wake up ' + clock(s.wake)); if (s.sleep) me.push('Sleep ' + clock(s.sleep)); ['b', 'l', 'd'].forEach(function (k) { if (r.meals[k]) me.push({ b: 'Breakfast ', l: 'Lunch ', d: 'Dinner ' }[k] + clock(r.meals[k].start)); }); if (s.diet) me.push(s.diet.charAt(0).toUpperCase() + s.diet.slice(1)); if (s.best) me.push('Best study time: ' + { am: 'morning', pm: 'afternoon', eve: 'evening' }[s.best]); if (s.max) me.push('Study up to ' + s.max / 60 + ' h a day');
  if (o.first && !example && !(s.wake && s.sleep)) me.unshift((s.wake ? '' : 'Wake up ' + clock(o.plan.set.wake) + ' ') + (s.sleep ? '' : 'Sleep ' + clock(o.plan.set.sleep) + ' ') + '(a guess: say your own)');
  if (me.length) rows.push('<li style="--c:' + o.cat.sleep[1] + '"><span class="dot"></span><span class="grow"><b>My day</b> ' + esc(me.join(' · ')) + '</span></li>');
  (r.no || []).forEach(function (n) { rows.push('<li style="--c:' + o.cat.sleep[1] + '"><span class="dot"></span><span class="grow"><b>No study</b> ' + esc((n.days.length === 7 ? 'Every day' : days(n.days)) + (n.start && n.end ? ', ' + clock(n.start) + ' to ' + clock(n.end) : n.start ? ', after ' + clock(n.start) : n.end ? ', before ' + clock(n.end) : ', all day')) + '</span></li>'); });
  var c = clashes(all), miss = r.unused.map(function (u) { return u.txt; }).filter(Boolean);
  if (q && !(on && !askFor)) h += '<div class="note askone"><p><b>' + esc(q.q) + '</b></p><div class="row">' + (q.pick ? picks(q) : on ? '<span>Say it now.</span>' : '<button type="button" class="b go" id="aSay">' + (Rec ? '🎤 Say it' : 'Type it') + '</button>') + (q.own || q.pick ? '' : '<button type="button" class="b" id="aTap">Tap it in</button>') + (q.it && !q.pick && q.it.cat === 'class' && q.it !== r.lab ? '<button type="button" class="b" id="aOn">It is online</button>' : '') + (q.it ? '<button type="button" class="b" id="aNo">Leave it out</button>' : q.own ? '<button type="button" class="b" data-gone="' + esc(q.own.key) + '">Leave it out</button>' : '') + '</div></div>';
  h += '<h2>' + (example ? 'Example: these words made this calendar' : o.first ? 'Your week so far' : 'Your week with the changes') + '</h2>' + (example ? '<p class="say">“' + esc(o.first ? EX1 : EX2) + '”</p>' : '') + (example && !o.first ? '' : week(r));
  if (!example) h += (rows.length ? '<ul class="list">' + rows.join('') + '</ul>' : '<p>Nothing for the calendar yet. Say a class, a day and a time.</p>') + (c.length ? '<p class="err">' + esc(c.join(' ')) + '</p>' : '') + (miss.length ? '<p>Not used: “' + esc(miss.join('”, “')) + '”</p>' : '');
  if (!example || !o.first) h += extras(r);
  el('out').innerHTML = h; el('out').className = example ? 'ex' : '';
  var ok = { lab: !!r.lab && !P.missing(r.lab), cls: r.items.some(function (x) { return x.cat === 'class'; }), work: r.items.some(function (x) { return x.cat === 'work'; }), more: r.items.some(function (x) { return !/class|work/.test(x.cat); }), day: !!(s.wake || s.sleep), exam: !!(r.own.length || Object.keys(r.ex).length) };
  box.querySelectorAll('[data-cue]').forEach(function (e) { e.className = !example && ok[e.dataset.cue] ? 'yes' : ''; });
  if (o.first && !example && o.keep) o.keep(result(ready(r)));
  el('sGo').disabled = !(!example && (rows.length || r.lab)) && !Object.keys(extra).length; wire(r, q);
}
function picks(q) {   // the first date of "every other week", or the week of the month
  if (q.pick === 'nth') return [[1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [-1, 'Last']].map(function (x) { return '<button type="button" class="b" data-nth="' + x[0] + '">' + x[1] + '</button>'; }).join('');
  var now = P.iso(new Date()), d = P.dt(now > o.sem.first ? now : o.sem.first), h = '', got = {}, n = 0;
  for (var i = 0; i < 40 && n < q.it.every; i++) { var k = P.iso(d), w = P.iso(P.monday(k)); if (q.it.days.indexOf(d.getDay()) > -1 && !got[w]) { got[w] = 1; n++; h += '<button type="button" class="b" data-from="' + k + '">' + date(k) + '</button>'; } d.setDate(d.getDate() + 1); } return h;
}
function wire(r, q) {
  function each(s, f) { el('out').querySelectorAll(s).forEach(function (b) { b.onclick = function () { f(b.dataset, b); }; }); }
  function get(k) { return (r.lab ? [r.lab] : []).concat(r.items).filter(function (x) { return x.key === k; })[0]; }
  function fix(it, f) { var x = JSON.parse(JSON.stringify(it)); delete x.was; delete x.key; f(x); fixes[it.key] = { was: it.was, it: x }; paint(); }
  function change(it) { stop(); o.edit({ id: 'x', cat: it.cat, name: it.name, days: it.days, start: it.start, end: it.end, study: it.cat === 'class' ? 3 : undefined, every: it.every, from: it.from, nth: it.nth }, function (n) { if (!n) { gone[it.key] = it.was; paint(); return; } fix(it, function (x) { x.name = it === r.lab ? it.name : n.name; x.days = it === r.lab ? [n.days.filter(function (d) { return it.days.indexOf(d) < 0; })[0]].concat(n.days).filter(function (d) { return d !== undefined; }).slice(0, 1) : n.days; x.start = n.start; x.end = n.end; x.online = it.cat === 'class' && it !== r.lab && !n.days.length; x.guess = x.ampm = false; x.every = n.every; x.from = n.from; x.nth = n.nth; delete x.askNth; x.moved = true; }); }); }
  each('[data-extra]', function (d) { var x = o.extras.filter(function (y) { return y.name === d.extra; })[0]; extra[x.name] = !wants(x); paint(); var b = [].filter.call(el('out').querySelectorAll('[data-extra]'), function (y) { return y.dataset.extra === d.extra; })[0]; if (b) b.focus({ preventScroll: true }); });
  if (el('xAll')) el('xAll').onclick = function () { var some = o.extras.some(wants); o.extras.forEach(function (x) { extra[x.name] = !some; }); paint(); el('xAll').focus({ preventScroll: true }); };
  each('[data-flip]', function (d) { fix(get(d.flip), function (x) { x.start = flip(x.start); if (x.end) x.end = flip(x.end); }); });
  each('[data-fix]', function (d) { change(get(d.fix)); }); each('[data-gone]', function (d) { var it = get(d.gone); gone[d.gone] = it ? it.was : 1; paint(); });
  each('[data-from]', function (d) { fix(q.it, function (x) { x.from = d.from; }); }); each('[data-nth]', function (d) { fix(q.it, function (x) { x.nth = [+d.nth]; delete x.askNth; }); });
  if (!q) return; function click(id, f) { if (el(id)) el(id).onclick = f; }
  click('aSay', function () { answer(q.name); });
  click('aOn', function () { fix(q.it, function (x) { x.online = true; }); }); click('aNo', function () { gone[q.it.key] = q.it.was; paint(); });
  click('aTap', function () { if (q.it) return change(q.it); stop(); o.edit({ id: 'x', cat: 'other', name: q.name, days: [], start: '', end: '' }, function (n) { if (!n) return; words = words.trim() + '\n' + 'BIOS 101 lab: ' + DAYS[n.days[0]] + ' ' + clock(n.start) + ' to ' + clock(n.end) + '. '; show(); }); });
}
function answer(name) { askFor = name; words = words.trim() + '\n' + name + ': '; show(); if (Rec) start(); else { var w = el('words'); w.focus(); w.selectionStart = w.selectionEnd = w.value.length; } }

// ---- where the voice becomes words ----
var here = '', asking = null;   // here: '' = the service of the browser · 'yes' = on this device · 'can' = after the student loads the voice file of the browser · 'failed'
var LOCAL = { langs: ['en-US'], processLocally: true };
function place() {
  if (here || !Rec || typeof Rec.available !== 'function' || !('processLocally' in Rec.prototype)) return; var me, set = function (x) { if (asking !== me) return; asking = null; here = x === 'available' ? 'yes' : /^download/.test(x) && Rec.install ? 'can' : ''; priv(); };
  try { me = asking = Promise.race([Rec.available(LOCAL), new Promise(function (f) { setTimeout(f, 1500); })]); me.then(set, function () { set(''); }); } catch (e) { asking = null; }
}
function priv() {
  var p = el('priv'); if (!p) return; var end = ' This site keeps only the schedule, never your voice.';
  p.innerHTML = here === 'yes' ? 'Your voice stays on this device.' + end : 'Your browser turns your voice into words. In Chrome, Google does that.' + end + (here === 'can' ? ' <button type="button" class="b" id="sKeep">Keep my voice on this device</button> Your browser loads a voice file once.' : here === 'load' ? ' <b>Loading the voice file…</b>' : here === 'failed' ? ' <b>Keeping it on this device did not work.</b>' : '');
  if (el('sKeep')) el('sKeep').onclick = function () {
    function end2(ok) { here = ok ? 'yes' : 'failed'; priv(); if (el('mic')) el('mic').focus({ preventScroll: true }); }
    stop(); here = 'load'; priv(); try { Rec.install(LOCAL).then(end2, function () { end2(false); }); } catch (e) { end2(false); }
  };
}

// ---- the microphone ----
function show() { var w = el('words'); if (!w) return; w.value = words + live; w.scrollTop = w.scrollHeight; paint(); }
function mic() {
  var b = el('mic'); if (!b) return; b.setAttribute('aria-pressed', on); b.className = on && !open_ ? 'wait' : '';
  b.querySelector('b').textContent = !on ? (words.trim() ? 'Tap and say more' : 'Tap and talk') : open_ ? 'Listening. Tap to stop' : 'Turning on the microphone…'; el('sErr').textContent = note;
  el('hear').hidden = !on; el('hearT').textContent = !open_ ? 'If your browser asks, choose Allow.' : heard ? 'I hear you.' : 'Talk now.';
}
// the bar that moves with the voice. Computers only: on a phone two listeners at once get in each other's way
function meter() {
  if (meterOn || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || !navigator.mediaDevices || !window.AudioContext) return; var me = meterOn = {};
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
    if (meterOn !== me) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
    var ac = new AudioContext(), an = ac.createAnalyser(), d = new Uint8Array(an.fftSize = 512); ac.createMediaStreamSource(st).connect(an); if (ac.state !== 'running') ac.resume(); me.st = st; me.ac = ac; me.name = (st.getAudioTracks()[0] || {}).label || ''; el('level').hidden = false;
    me.t = setInterval(function () { an.getByteTimeDomainData(d); var m = 0; for (var i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); me.top = Math.max(me.top || 0, m); if (el('level')) el('level').firstChild.style.width = Math.min(100, m * 1.6) + '%'; }, 80);
  }).catch(function () { /* the words still work without the bar */ });
}
function meterOff() { var m = meterOn; meterOn = null; if (m && m.t) { clearInterval(m.t); m.st.getTracks().forEach(function (t) { t.stop(); }); m.ac.close(); } if (el('level')) el('level').hidden = true; }
function silence() {   // on for 8 seconds and no word yet: say why
  if (!on || heard) return; var n = meterOn && meterOn.name ? ' (' + meterOn.name + ')' : '', none = meterOn && meterOn.t && meterOn.ac.state === 'running' && !(meterOn.top > 3);
  note = none ? 'Your microphone' + n + ' is silent. Is it muted, or is another microphone the right one?' : 'No words yet. Talk a little louder, or closer to the microphone' + n + '.'; mic();
}
function keepLive() { if (live.trim()) words = words + live.trim() + ' '; live = ''; }
function listen() {
  var android = /Android/i.test(navigator.userAgent), base = 0, got = false; rec = new Rec(); var me = rec; rec.lang = 'en-US'; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = !android; if (here === 'yes') rec.processLocally = true;   // Chrome on Android repeats itself when it listens on and on: there, one sentence at a time
  rec.onaudiostart = function () { if (me !== rec) return; if (!open_) { open_ = true; clearTimeout(waiting); waiting = setTimeout(silence, 8000); meter(); mic(); } };
  rec.onresult = function (e) {
    if (me !== rec) return; quiet = 0; got = true; if (!heard || !open_) { heard = open_ = true; note = ''; mic(); } var fin = '', now = ''; for (var i = base; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) { fin += P.pick(Array.prototype.map.call(e.results[i], function (a) { return a.transcript; }), { sem: o.sem, courses: courses }).trim() + ' '; if (i === base) base++; } else now += t; }
    if (fin) words = words.replace(/\S$/, '$& ') + fin; live = now; show();
  };
  rec.onerror = function (e) {
    if (me !== rec) return; if (e.error === 'no-speech' || e.error === 'aborted') return;
    if (here === 'yes' && !/not-allowed|audio-capture/.test(e.error)) { here = 'failed'; priv(); note = 'Listening on this device did not work. Tap to use the voice service of your browser. Or type below.'; stop(); return; }
    note = /not-allowed|service-not-allowed/.test(e.error) ? 'The microphone is blocked for this page. Click the icon left of the web address, allow the microphone, then tap again. Or type below.' : e.error === 'audio-capture' ? 'No microphone found. Type below.' : 'The voice service of your browser does not answer (' + e.error + '). Try again, or type below.'; stop();
  };
  rec.onend = function () { if (me !== rec) return; keepLive(); if (!got) quiet++; if (on && quiet < 3) { try { listen(); show(); return; } catch (x) { /* stop below */ } } if (on && !note) note = heard ? 'I stopped listening, because it was quiet. Tap to say more.' : 'I stopped, because I heard no words. Tap to try again, or type below.'; stop(); };
  rec.start();
}
function start() {
  if (on || here === 'load') return; note = ''; quiet = 0; open_ = heard = false; on = true; var ask = asking;
  function go() { try { listen(); } catch (e) { on = false; note = 'The microphone did not start. Try again, or type below.'; } }
  if (ask) { var again = function () { if (on && !rec) { go(); mic(); paint(); } }; ask.then(again, again); } else go();   // first know where the voice goes
  mic(); paint();
}
function stop() { var r = rec, was = on; on = open_ = false; rec = null; askFor = ''; clearTimeout(waiting); meterOff(); if (r) { try { r.stop(); } catch (e) { /* it was over */ } } keepLive(); mic(); if (was && el('words')) show(); }

function open(b, x) {
  if (box && o && o.plan === x.plan && el('words')) { return; }
  stop(); box = b; o = x; words = live = note = askFor = ''; fixes = {}; gone = {}; extra = {};
  var cues = o.first ? [['lab', 'Your BIOS 101 lab'], ['cls', 'Your classes'], ['work', 'Work'], ['more', 'Sports, clubs, church, family'], ['day', 'When you wake up and sleep'], ['exam', 'Exam dates you know']] : [['cls', 'A class that changed'], ['work', 'New work hours'], ['more', 'Something new in your week'], ['exam', 'An exam date']];
  box.innerHTML = '<section class="card ask talk"><div class="top"><h2 id="qh" tabindex="-1">' + (o.first ? 'Say your week' : 'Say what is new') + '</h2></div><div class="tk"><div class="tl">' + (Rec ? '<button type="button" id="mic" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4Zm7-4a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11h2a5 5 0 0 0 10 0Z"/></svg><b>Tap and talk</b></button><div id="hear" hidden><b id="hearT" role="status"></b><span id="level" aria-hidden="true" hidden><i></i></span></div>' : '<p><b>This browser cannot listen.</b> Type below, or tap the microphone on your phone keyboard. In Chrome, Edge or Safari you can talk.</p>') + '<p class="err" id="sErr" role="alert"></p><p>Talk the way you talk. Any order.</p><ul class="cues">' + cues.map(function (c) { return '<li data-cue="' + c[0] + '">' + c[1] + '</li>'; }).join('') + '</ul><label class="f wide">Your words. You can type here too.<textarea id="words" rows="4" spellcheck="false"></textarea></label>' + (Rec ? '<p class="priv" id="priv"></p>' : '') + '</div><div id="out"></div></div><div class="row"><button type="button" class="b go big" id="sGo">' + (o.first ? 'Build my semester' : 'Put it in my plan') + '</button><button type="button" class="b" id="sHand">Fill it in by hand</button><button type="button" class="b" id="sBack">' + (o.first ? 'Back to the example' : 'Cancel') + '</button></div></section>';
  if (Rec) el('mic').onclick = function () { if (on) stop(); else start(); };
  el('words').oninput = function () { if (on) stop(); words = el('words').value; live = ''; paint(); mic(); };
  function leave(f) { stop(); box = null; f(); } el('sHand').onclick = function () { leave(o.hand); }; el('sBack').onclick = function () { leave(o.back); };
  el('sGo').onclick = function () {
    stop(); var q = question(seen); if (q) { paint(); var a = el('out').querySelector('.askone'); a.scrollIntoView({ block: 'center' }); a.querySelector('button').focus({ preventScroll: true }); return; }
    var said = (words + live).trim(), p = result(said ? ready(seen) : P.parse('', { sem: o.sem, courses: courses })); leave(function () { o.done(p); });
  };
  place(); priv(); paint(); mic(); if (o.listen && Rec) start();   // the button that opened this page was the tap: talk right away
}
document.addEventListener('visibilitychange', function () { if (document.hidden && on) stop(); });
window.Speak = { open: open, seen: function () { return seen; } };
})();

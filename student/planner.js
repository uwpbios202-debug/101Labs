/* My Study Plan: a Pomodoro calendar that plans itself.
 * The lab steps and lab weeks come live from shared/labs.json, so a new step shows up here by itself.
 * The plan is never stored. It is worked out again from: the lab time, the free hours, what is done, and what was moved.
 * So a missed block needs no fixing: the next free time gets it.
 * One block = 30 minutes on the calendar: 25 + 5, or 12 + 3 twice.
 * Saved in bios101.studyPlan.v1 (label in shared/bios101-sync.js). The running timer is in sessionStorage: it is not work.
 */
(function () {
'use strict';
var KEY = 'bios101.studyPlan.v1', RUN = 'bios101.studyPlan.run', BASE = '/101Labs/', MIN = 60000, DAY = 86400000;
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var KIND = { pre: ['Pre-Lab', '--pre'], post: ['Post-Lab', '--post'], quiz: ['Quiz study', '--quiz'], exam: ['Exam study', '--quiz'], again: ['One more look', '--quiz'], own: ['My own', '--own'] };
var RANK = { exam: 0, quiz: 1, own: 2, again: 3, post: 4, pre: 5 };
var QUIZ = { 2: 1, 3: 2, 4: 3, 5: 4, 7: 5, 8: 6, 9: 7, 10: 8 };   // lab manual: the quiz at the start of this lab covers that lab (same list as site-map.html)
var EXAM = { 1: [1, 5], 2: [6, 10] };
var app = document.getElementById('app'), dlg = document.getElementById('sheet'), labs = [], S, plan, run = null, weekAt = null, step = 0, draft = null, ticker = 0, sound = null, lock = null;

function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function two(n) { return ('0' + n).slice(-2); }
function iso(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function at(day, time) { var a = day.split('-'), b = (time || '00:00').split(':'); return new Date(+a[0], a[1] - 1, +a[2], +b[0], +b[1]); }
function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function hm(d) { return two(d.getHours()) + ':' + two(d.getMinutes()); }
function clock(d) { return (d.getHours() % 12 || 12) + ':' + two(d.getMinutes()) + (d.getHours() < 12 ? ' AM' : ' PM'); }
function date(d) { return DAYS[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
function near(d) { var n = Math.round((midnight(d) - midnight(new Date())) / DAY); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : date(d); }
function monday(d) { var x = midnight(d); return plus(x, -((x.getDay() + 6) % 7)); }
function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function tell(t) { el('say').textContent = ''; setTimeout(function () { el('say').textContent = t; }, 30); }

// ---- what is saved ----
function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
function load() {
  var x = null; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start empty */ }
  x = obj(x); S = { set: x.set && x.set.free ? x.set : null, made: x.made || 0, own: Array.isArray(x.own) ? x.own : [] };
  ['done', 'r', 'pins', 'off', 'again', 'let', 'ex'].forEach(function (k) { S[k] = obj(x[k]); });
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { tell('Not saved. This device is full.'); } }
function change(f) { load(); f(); save(); draw(); }

// ---- the tasks: every lab step, with the time it belongs in ----
function labTime(l) { var d = iso(plus(at(l.week), S.set.day - 1)); return { start: at(d, S.set.start), end: at(d, S.set.end) }; }
function blocksOf(s) { if (s.b) return s.b; if (!s.time || /due/i.test(s.time)) return 1; var m = s.time.match(/(\d+)\D+(\d+)?\s*min/); return m ? Math.max(1, Math.ceil((+m[2] || +m[1]) / 25)) : 1; }
function steps(l, k) {
  if (l.stages && l.stages[k]) return l.stages[k];
  return k === 'pre' ? [{ label: 'Pre-Lab page', href: l.folder + '/prelab/prelab.html', b: 2 }] : [{ label: 'Lab manual questions', href: l.folder + '/index.html' }];   // short labs: the work is in the manual
}
function recallPage(l) {   // the best page to practice from memory
  var p = steps(l, 'post'); return (p.filter(function (s) { return s.label === 'Study'; })[0] || p.filter(function (s) { return /Questions|Mastery/.test(s.label); })[0] || p[p.length - 1]).href;
}
function tasks() {
  var out = [], by = {};
  function add(t) { t.need = t.need || 1; out.push(t); by[t.id] = t; }
  labs.forEach(function (l, i) {
    var T = labTime(l), before = labs[i - 1] ? labTime(labs[i - 1]).end : null, early = plus(T.start, -10);
    steps(l, 'pre').forEach(function (s) { add({ id: 'L' + l.n + '.pre.' + s.label, kind: 'pre', lab: l.n, name: s.label, href: s.href, need: blocksOf(s), from: before && before > early ? before : early, due: T.start }); });
    steps(l, 'post').forEach(function (s) { add({ id: 'L' + l.n + '.post.' + s.label, kind: 'post', lab: l.n, name: s.label, href: s.href, need: blocksOf(s), from: T.end, due: plus(T.start, 7) }); });
    var q = labs.filter(function (x) { return +x.n === QUIZ[l.n]; })[0];
    if (q) add({ id: 'quiz.' + l.n, kind: 'quiz', lab: q.n, name: 'Lab ' + q.n + ' from memory', href: recallPage(q), from: new Date(Math.max(plus(T.start, -3), labTime(q).end)), due: T.start, why: 'The quiz at the start of Lab ' + l.n + ' covers Lab ' + q.n + '.' });
  });
  Object.keys(EXAM).forEach(function (k) {
    if (!S.ex[k]) return; var d = at(S.ex[k]);
    labs.forEach(function (l) { if (+l.n >= EXAM[k][0] && +l.n <= EXAM[k][1]) add({ id: 'exam' + k + '.' + l.n, kind: 'exam', lab: l.n, name: 'Lab ' + l.n + ' from memory', href: recallPage(l), from: plus(d, -9), due: d, why: 'Lab Exam ' + k + ' is ' + date(d) + '.' }); });
  });
  S.own.forEach(function (o) { add({ id: 'own.' + o.id, kind: 'own', name: o.name, need: o.n, from: new Date(o.made || 0), due: plus(at(o.due), 1) }); });
  Object.keys(S.again).forEach(function (id) { var t = by[id], d = at(S.again[id]); if (t) add({ id: 'again.' + id, base: id, kind: 'again', lab: t.lab, name: t.name, href: t.href, from: d, due: plus(d, 8) }); });
  return out;
}
function rounds() { return S.set.len === 25 ? 1 : 2; }   // focus rounds in one block

// ---- the planner ----
function build() {
  var now = new Date(), soon = new Date(now - 10 * MIN), all = tasks(), taken = {}, perDay = {}, blocks = [], shelf = [], miss = [], groups = {};
  var classes = labs.map(function (l) { var T = labTime(l); return { lab: l, at: T.start, end: T.end }; }), classOn = {};
  classes.forEach(function (c) { classOn[iso(c.at)] = c; });
  function slots(d) {   // the free half hours of one day
    var k = iso(d), out = []; if (S.off[k]) return out;
    (S.set.free[d.getDay()] || []).slice().sort(function (a, b) { return a - b; }).forEach(function (h) { [0, 30].forEach(function (m) { var s = at(k, two(h) + ':' + two(m)), c = classOn[k]; if (!(c && s < c.end && +s + 30 * MIN > +c.at)) out.push(s); }); });
    return out;
  }
  function put(t, k, d, pin) { var b = { t: t, k: k, at: d, pin: !!pin }; taken[+d] = b; perDay[iso(d)] = (perDay[iso(d)] || 0) + 1; blocks.push(b); return b; }
  function drop(b) { delete taken[+b.at]; perDay[iso(b.at)]--; blocks.splice(blocks.indexOf(b), 1); }
  function open(from, due) {
    var d = midnight(new Date(Math.max(from, soon)));
    for (var i = 0; i < 200 && d < due; i++, d = plus(d, 1)) { if ((perDay[iso(d)] || 0) >= S.set.max) continue; var s = slots(d).filter(function (x) { return x >= from && x >= soon && +x + 30 * MIN <= +due && !taken[+x]; })[0]; if (s) return s; }
    return null;
  }
  var today = iso(now), did = 0; Object.keys(S.done).forEach(function (id) { if (iso(new Date(S.done[id])) === today) did++; }); if (did) perDay[today] = did;
  all = all.filter(function (t) { return !S.done[t.id] && !S.let[t.id]; });
  var todo = [];
  all.forEach(function (t) {
    var used = Math.min(t.need - 1, Math.floor((S.r[t.id] || 0) / rounds())), pinned = false; t.left = [];
    for (var k = used; k < t.need; k++) {
      var p = S.pins[t.id + '#' + k], d = p && at(p.slice(0, 10), p.slice(11));
      if (d && d >= soon && !taken[+d]) { put(t, k, d, true); pinned = true; } else t.left.push(k);
    }
    if (!t.left.length) return;
    if (t.due <= now) { if (!pinned && t.due > S.made) shelf.push(t); return; }
    todo.push(t);
  });
  todo.forEach(function (t) { (groups[+t.due] = groups[+t.due] || []).push(t); });
  function place(list) { var done = [], no = []; list.forEach(function (t) { t.left.forEach(function (k) { var s = open(t.from, t.due); if (s) done.push(put(t, k, s)); else no.push({ t: t, k: k }); }); }); return { done: done, no: no }; }
  Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).forEach(function (g) {
    var l = groups[g].sort(function (a, b) { return RANK[a.kind] - RANK[b.kind]; }), r = place(l);
    if (r.no.some(function (x) { return x.t.kind === 'pre'; })) {   // too full: Pre-Lab has to be ready for class, Post-Lab can wait
      r.done.forEach(drop); r = place(l.slice().sort(function (a, b) { return (a.kind === 'post') - (b.kind === 'post') || RANK[a.kind] - RANK[b.kind]; }));
    }
    miss = miss.concat(r.no);
  });
  miss = miss.filter(function (x) { if (x.t.kind === 'pre' || x.t.kind === 'quiz' || x.t.kind === 'exam') return true; var s = open(x.t.from, plus(x.t.due, 14)); if (s) put(x.t, x.k, s); return !s; });
  blocks.sort(function (a, b) { return a.at - b.at; });
  // the parts of one step in the order of the calendar
  var seen = {}; blocks.forEach(function (b) { seen[b.t.id] = (seen[b.t.id] || 0) + 1; b.part = b.t.need > 1 ? b.t.need - b.t.left.length - blocks.filter(function (x) { return x.t === b.t && x.pin; }).length + seen[b.t.id] : 0; });
  return { blocks: blocks, classes: classes, shelf: shelf, miss: miss, slots: slots, taken: taken, all: tasks() };
}
function find(id) { return plan.all.filter(function (t) { return t.id === id; })[0]; }
function title(t) { return (t.kind === 'again' ? 'Again: ' : '') + t.name; }
function what(t) { return t.kind === 'own' ? 'My own' : KIND[t.kind][0] + (t.lab && t.kind !== 'quiz' && t.kind !== 'exam' ? ' ' + t.lab : ''); }
function blocksLen() { return S.set.len === 25 ? '25 minutes, then a 5 minute break' : '12 minutes, then a 3 minute break'; }

// ---- pictures ----
var BODY = 'M60 34C40 22 10 30 10 66c0 30 22 46 50 46s50-16 50-46C110 30 80 22 60 34Z';
function tomato(part, id) {   // part = how much of it is red
  var y = 24 + 90 * (1 - part);
  return '<svg class="tom" viewBox="0 0 120 120" aria-hidden="true"><clipPath id="c' + id + '"><path d="' + BODY + '"/></clipPath><path d="' + BODY + '" fill="#a9c97a"/><g clip-path="url(#c' + id + ')"><rect ' + (id === 'run' ? 'id="juice" ' : '') + 'x="0" width="120" y="' + y + '" height="' + (120 - y) + '" fill="#d8321f"/></g><path d="' + BODY + '" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 58c3-10 9-15 17-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M60 36c-6-8-16-9-25-5 7 2 11 6 12 12 5-3 9-3 12-1l2 12 4-12c4-2 8-1 12 2 1-6 5-10 12-12-9-5-19-3-25 4l1-18-7-2Z" fill="#2f7d32" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
}
function truss(n, ripe) {   // one fruit for each step of the lab
  var stems = '', fruit = '', per = n > 8 ? 4 : n > 4 ? 3 : 2, rows = Math.ceil(n / per), r = per === 4 ? 10 : 11, dy = Math.min(24, 62 / rows), last = 0;
  for (var i = 0; i < n; i++) {
    var w = Math.floor(i / per), inRow = Math.min(per, n - w * per), x = 50 + (i % per - (inRow - 1) / 2) * (2 * r + 3), y = 16 + w * dy; last = y;
    stems += '<path d="M50 ' + (y - 12) + 'Q' + x + ' ' + (y - 14) + ' ' + x + ' ' + (y - r) + '" stroke="#347a3a" stroke-width="2" fill="none"/>';
    fruit += '<ellipse class="fruit' + (i < ripe ? ' ripe' : '') + '" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r - 1) + '" stroke-width="1.5"/><path d="M' + (x - 5) + ' ' + (y - r + 2) + 'l3 1 2 4 2-4 3-1-5-2Z" fill="#2f7d32"/>';
  }
  return '<svg viewBox="0 0 100 78" aria-hidden="true"><path d="M50 0V' + (last - 10) + '" stroke="#347a3a" stroke-width="3"/>' + stems + fruit + '</svg>';
}

// ---- first time: three questions ----
function setup() {
  el('tools').hidden = true; var d = draft, h = '<section class="card ask"><div class="top"><h2 id="qh" tabindex="-1">' + ['When is your lab?', 'When can you study?', 'How long can you focus?'][step] + '</h2><div class="steps">' + [0, 1, 2].map(function (i) { return '<button type="button" data-s="' + i + '" aria-label="Question ' + (i + 1) + '"' + (i === step ? ' aria-current="step"' : '') + (i > step && !ready(i) ? ' disabled' : '') + '>' + (i + 1) + '</button>'; }).join('') + '</div></div>';
  if (step === 0) h += '<div class="row" role="group" aria-label="Lab day">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="b" data-day="' + n + '" aria-pressed="' + (d.day === n) + '">' + LONG[n] + '</button>'; }).join('') + '</div><div class="row"><label class="f">Starts<input type="time" id="t1" value="' + esc(d.start) + '"></label><label class="f">Ends<input type="time" id="t2" value="' + esc(d.end) + '"></label></div>';
  if (step === 1) {
    h += '<p>Tap every hour that is <b>usually</b> free. Leave room for meals, work and rest.</p><div class="row" role="group" aria-label="Fill in many hours at once"><b>Quick fill:</b>' + [['wm', 'Mornings'], ['wa', 'Afternoons'], ['we', 'Evenings'], ['sa', 'Weekend']].map(function (x) { return '<button type="button" class="b" data-fill="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button type="button" class="b" data-fill="no">Clear</button></div><div class="free" id="free"><span></span>' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<span class="d">' + DAYS[n] + '</span>'; }).join('');
    for (var t = 7; t < 23; t++) h += '<span class="t">' + (t % 12 || 12) + (t < 12 ? ' am' : ' pm') + '</span>' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { var inLab = n === d.day && t * 60 < mins(d.end) && t * 60 + 60 > mins(d.start), on = (d.free[n] || []).indexOf(t) > -1; return '<button type="button" data-h="' + n + '.' + t + '" aria-label="' + LONG[n] + ' ' + (t % 12 || 12) + (t < 12 ? ' AM' : ' PM') + (inLab ? ', lab' : '') + '" aria-pressed="' + on + '"' + (inLab ? ' disabled>Lab' : '>' + (on ? '✓' : '')) + '</button>'; }).join('');
    h += '</div>';
  }
  if (step === 2) h += '<div class="pick">' + [[12, '12 minutes', 'Then a 3 minute break. A good place to start.'], [25, '25 minutes', 'Then a 5 minute break. Pick this when 12 feels easy.']].map(function (x) { return '<button type="button" class="b" data-len="' + x[0] + '" aria-pressed="' + (d.len === x[0]) + '"><b>' + x[1] + '</b>' + x[2] + '</button>'; }).join('') + '</div><h2>Most half hours in one day?</h2><div class="row" role="group" aria-label="Most half hours in one day">' + [1, 2, 3, 4].map(function (n) { return '<button type="button" class="b" data-max="' + n + '" aria-pressed="' + (d.max === n) + '">' + n + '</button>'; }).join('') + '<span>2 a day fits most weeks.</span></div>';
  h += '<p class="err" id="err" role="alert"></p><div class="row"><button type="button" class="b go big" id="next">' + (step < 2 ? 'Next' : S.set ? 'Save my times' : 'Build my plan') + '</button>' + (S.set ? '<button type="button" class="b" id="back">Cancel</button>' + (step === 2 ? '<button type="button" class="b" id="wipe">Erase my whole plan</button>' : '') : '') + '</div></section>';
  app.innerHTML = h;
  app.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { if (keep()) { step = +b.dataset.s; setup(); el('qh').focus(); } }; });
  function press(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); app.querySelectorAll(sel).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; }); }
  press('[data-day]', function (b) { d.day = +b.dataset.day; }); press('[data-len]', function (b) { d.len = +b.dataset.len; }); press('[data-max]', function (b) { d.max = +b.dataset.max; });
  if (step === 1) hours();
  el('next').onclick = function () {
    if (!keep()) return;
    if (step < 2) { step++; setup(); el('qh').focus(); window.scrollTo(0, 0); return; }
    var first = !S.set; draft = null; weekAt = null; change(function () { S.set = d; if (!S.made) S.made = Date.now(); }); window.scrollTo(0, 0); tell(first ? 'Your plan is ready.' : 'Saved. Your plan is up to date.');
  };
  if (el('back')) el('back').onclick = function () { draft = null; draw(); };
  if (el('wipe')) el('wipe').onclick = function () { if (!el('wipe').dataset.sure) { el('wipe').dataset.sure = 1; el('wipe').textContent = 'Tap again to erase everything here'; return; } draft = null; run = null; keepRun(); step = 0; try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ } load(); draw(); };
}
function mins(t) { var a = String(t).split(':'); return a[0] * 60 + +a[1]; }
function ready(i) { return !(i > 0 && !draft.day) && !(i > 1 && !hasHours()); }
function hasHours() { return Object.keys(draft.free).some(function (k) { return draft.free[k].some(function (t) { return !(+k === draft.day && t * 60 < mins(draft.end) && t * 60 + 60 > mins(draft.start)); }); }); }
function keep() {   // is this question answered?
  var bad = '';
  if (step === 0) { draft.start = el('t1').value; draft.end = el('t2').value; if (!draft.day) bad = 'Tap your lab day.'; else if (!draft.start || !draft.end) bad = 'Fill in when your lab starts and ends.'; else if (mins(draft.end) <= mins(draft.start)) bad = 'The end has to be after the start.'; }
  if (step === 1 && !hasHours()) bad = 'Tap at least one free hour.';
  el('err').textContent = bad; return !bad;
}
function hours() {
  var box = el('free'), paint = null;
  function put(b, on) { var a = b.dataset.h.split('.'), l = draft.free[a[0]] = (draft.free[a[0]] || []).filter(function (x) { return x !== +a[1]; }); if (on) l.push(+a[1]); el('err').textContent = ''; b.setAttribute('aria-pressed', on); b.textContent = on ? '✓' : ''; }
  function cell(e) { var b = e.target.closest && e.target.closest('[data-h]'); return b && !b.disabled ? b : null; }
  box.onpointerdown = function (e) { var b = cell(e); if (!b || e.pointerType !== 'mouse' || e.button) return; paint = b.getAttribute('aria-pressed') !== 'true'; put(b, paint); };   // a mouse can drag over many hours
  box.onpointerover = function (e) { var b = cell(e); if (b && paint !== null && e.buttons) put(b, paint); };
  window.onpointerup = function () { setTimeout(function () { paint = null; }, 0); };
  box.onclick = function (e) { var b = cell(e); if (b && paint === null) put(b, b.getAttribute('aria-pressed') !== 'true'); };
  app.querySelectorAll('[data-fill]').forEach(function (f) { f.onclick = function () {
    var k = f.dataset.fill, days = k === 'sa' ? [6, 0] : [1, 2, 3, 4, 5], span = { wm: [9, 12], wa: [14, 17], we: [18, 21], sa: [13, 16] }[k];
    box.querySelectorAll('[data-h]:not(:disabled)').forEach(function (b) { var a = b.dataset.h.split('.'); if (k === 'no') put(b, false); else if (days.indexOf(+a[0]) > -1 && +a[1] >= span[0] && +a[1] < span[1]) put(b, true); });
  }; });
}

// ---- the plan on the screen ----
function draw() {
  if (dlg.open) dlg.close();
  if (!S.set || draft) { if (!draft) { draft = { day: 0, start: '', end: '', free: {}, len: 12, max: 2 }; } if (step > 2) step = 0; return setup(); }
  plan = build(); if (run) return focus();
  el('tools').hidden = false; el('sub').textContent = 'Miss a block? It moves to your next free time.';
  var n = plan.blocks[0], h = '', out = false; try { out = !localStorage.getItem('bios101_session'); } catch (e) { /* storage is off */ }
  // 1. now
  h += '<section class="card now"><div class="main">' + tomato(n ? 0 : 1, 'now') + '<div>';
  if (n) h += '<p class="when">' + (n.at <= new Date() ? 'Now' : near(n.at) + ', ' + clock(n.at)) + ' · ' + esc(what(n.t)) + (n.part ? ' · part ' + n.part + ' of ' + n.t.need : '') + '</p><h2>' + esc(title(n.t)) + '</h2>' + (n.t.why ? '<p>' + esc(n.t.why) + '</p>' : '') + '<div class="row"><button type="button" class="b go big" id="start">Start ' + S.set.len + ' minutes</button><button type="button" class="b" id="mv">Move it</button>' + (iso(n.at) === iso(new Date()) ? '<button type="button" class="b" id="notToday">Not today</button>' : '') + '</div>';
  else h += '<h2>Nothing left to do</h2><p>Every block is done. Rest is part of the plan.</p>';
  h += '</div></div>' + (plan.blocks.length > 1 ? '<div class="then"><p class="when">After that</p><ol>' + plan.blocks.slice(1, 4).map(function (b) { return '<li><b>' + near(b.at) + ', ' + clock(b.at) + '</b> ' + esc(title(b.t)) + '</li>'; }).join('') + '</ol></div>' : '') + '</section>';
  // 2. what needs a decision
  if (plan.miss.length) { var f = plan.miss[0].t; h += '<div class="note"><p><b>' + many(plan.miss.length, 'block') + ' ' + (plan.miss.length === 1 ? 'does' : 'do') + ' not fit</b> ' + (f.kind === 'pre' ? 'before Lab ' + f.lab : 'by ' + date(f.due)) + (plan.miss.some(function (x) { return x.t.due > f.due; }) ? ' and later' : '') + '. Add free hours, or allow more in one day.</p><button type="button" class="b" id="fit">Change my times</button></div>'; }
  if (plan.shelf.length) h += '<div class="note"><p><b>' + many(plan.shelf.length, 'step') + ' from before.</b> Pick one, or let them go.</p><button type="button" class="b" id="shelf">Look at them</button></div>';
  if (out) h += '<div class="note"><p>Your plan is saved on this device only.</p><a class="b" href="' + BASE + 'account/index.html">Sign in to keep it everywhere</a></div>';
  // 3. the week
  if (!weekAt) weekAt = iso(monday(n ? n.at : new Date()));
  var M = at(weekAt), end = plus(M, 7), wl = labs.filter(function (l) { return l.week === weekAt; })[0];
  h += '<section class="card"><div class="top" style="flex-wrap:wrap"><h2>' + (wl ? 'Lab ' + wl.n + ' week · ' : '') + MON[M.getMonth()] + ' ' + M.getDate() + ' to ' + MON[plus(M, 6).getMonth()] + ' ' + plus(M, 6).getDate() + '</h2><div class="row noprint"><button type="button" class="b" id="wPrev" aria-label="Week before">←</button><button type="button" class="b" id="wNow">Next block</button><button type="button" class="b" id="wNext" aria-label="Week after">→</button><button type="button" class="b" id="ics">Send to my phone calendar</button><button type="button" class="b" id="print">Print</button></div></div><div class="week">';
  for (var i = 0; i < 7; i++) {
    var d = plus(M, i), k = iso(d), past = d < midnight(new Date()), items = [];
    plan.all.forEach(function (t) { if (S.done[t.id] && iso(new Date(S.done[t.id])) === k) items.push([S.done[t.id], '<button type="button" class="bl did" data-did="' + esc(t.id) + '" style="--c:var(' + KIND[t.kind][1] + ')"><b>✓ Done</b> ' + esc(title(t)) + '</button>']); });
    plan.classes.forEach(function (c) { if (iso(c.at) === k) items.push([+c.at, '<button type="button" class="bl cls" data-lab="' + c.lab.n + '" style="--c:var(--in)"><b>' + clock(c.at) + '</b><br>Lab ' + c.lab.n + ': ' + esc(c.lab.title) + '</button>']); });
    Object.keys(EXAM).forEach(function (x) { if (S.ex[x] === k) items.push([+d, '<button type="button" class="bl cls" data-ex style="--c:var(--in)"><b>Lab Exam ' + x + '</b><br>Labs ' + EXAM[x].join(' to ') + '</button>']); });
    plan.blocks.forEach(function (b, j) { if (iso(b.at) === k) items.push([+b.at, '<button type="button" class="bl" draggable="true" data-b="' + j + '" style="--c:var(' + KIND[b.t.kind][1] + ')"><b>' + clock(b.at) + '</b> <span class="nw">' + esc(what(b.t)) + '</span><br>' + esc(title(b.t)) + (b.part ? ' (' + b.part + '\u00a0of\u00a0' + b.t.need + ')' : '') + '</button>']); });
    items.sort(function (a, b) { return a[0] - b[0]; });
    h += '<div class="day' + (k === iso(new Date()) ? ' today' : '') + (past && !items.length ? ' gone' : '') + '" data-d="' + k + '"><div class="dh"><h3>' + DAYS[d.getDay()] + ' ' + d.getDate() + '</h3>' + (past ? '' : '<button type="button" data-off="' + k + '" aria-label="' + (S.off[k] ? 'Study on ' : 'Take off ') + date(d) + '">' + (S.off[k] ? 'Turn on' : 'Day off') + '</button>') + '</div>' + items.map(function (x) { return x[1]; }).join('') + (S.off[k] ? '<p>Day off</p>' : items.length || past ? '' : '<p>Free</p>') + '</div>';
  }
  h += '</div><p class="key">' + [['Pre-Lab', '--pre'], ['Lab class', '--in'], ['Post-Lab', '--post'], ['From memory', '--quiz'], ['My own', '--own']].map(function (x) { return '<span style="--c:var(' + x[1] + ')">' + x[0] + '</span>'; }).join('') + '</p></section>';
  // 4. the semester
  h += '<section class="card vcard"><h2>My semester: one tomato for each step. Finish it, and it turns red.</h2><div class="vine">' + labs.map(function (l) { var s = labSteps(l), r = s.filter(function (t) { return S.done[t.id]; }).length; return '<button type="button" class="truss' + (l.week === weekAt ? ' here' : '') + '" data-lab="' + l.n + '" aria-label="Lab ' + l.n + ', ' + esc(l.title) + ': ' + r + ' of ' + s.length + ' steps done">' + truss(s.length, r) + '<b>Lab ' + l.n + '</b><span>' + r + ' of ' + s.length + '</span></button>'; }).join('') + '</div></section>';
  app.innerHTML = h; wire(n);
}
function labSteps(l) { return plan.all.filter(function (t) { return t.lab === l.n && (t.kind === 'pre' || t.kind === 'post'); }); }
function wire(n) {
  function on(id, f) { if (el(id)) el(id).onclick = f; }
  function each(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }
  function week(f) { return function () { weekAt = f ? iso(plus(at(weekAt), f)) : null; draw(); }; }
  function off(k) { change(function () { if (S.off[k]) delete S.off[k]; else { S.off[k] = 1; Object.keys(S.pins).forEach(function (p) { if (S.pins[p].slice(0, 10) === k) delete S.pins[p]; }); } }); tell(S.off[k] ? 'Day off. The blocks moved.' : 'Day is on again.'); }
  on('start', function () { start(n.t); }); on('mv', function () { move(n); }); on('notToday', function () { off(iso(new Date())); });
  on('fit', function () { times(1); }); on('shelf', shelf); on('wPrev', week(-7)); on('wNext', week(7)); on('wNow', week(0)); on('ics', calendar); on('print', function () { window.print(); });
  each('[data-off]', function (b) { off(b.dataset.off); }); each('[data-lab]', function (b) { labSheet(b.dataset.lab); }); each('[data-b]', function (b) { blockSheet(plan.blocks[b.dataset.b]); }); each('[data-ex]', exams); each('[data-did]', function (b) { doneSheet(b.dataset.did); });
  // a mouse can drag a block to another day
  var held = null;
  app.querySelectorAll('[data-b]').forEach(function (b) { b.ondragstart = function (e) { held = plan.blocks[b.dataset.b]; e.dataTransfer.setData('text/plain', b.dataset.b); e.dataTransfer.effectAllowed = 'move'; }; b.ondragend = function () { held = null; }; });
  app.querySelectorAll('.day').forEach(function (d) {
    d.ondragover = function (e) { if (held) { e.preventDefault(); d.classList.add('over'); } }; d.ondragleave = function () { d.classList.remove('over'); };
    d.ondrop = function (e) { e.preventDefault(); d.classList.remove('over'); var b = held; held = null; if (!b || iso(b.at) === d.dataset.d) return; var s = openOn(d.dataset.d)[0]; if (s) pin(b, s); else move(b, 'No free hour is left on ' + date(at(d.dataset.d)) + '. Pick another time.'); };
  });
}
function openOn(k) { return plan.slots(at(k)).filter(function (s) { return s > new Date() && !plan.taken[+s]; }); }
function pin(b, d) { change(function () { S.pins[b.t.id + '#' + b.k] = iso(d) + 'T' + hm(d); }); weekAt = iso(monday(d)); draw(); tell('Moved to ' + near(d) + ', ' + clock(d) + '.'); }
function times(s) { load(); draft = JSON.parse(JSON.stringify(S.set)); step = s; draw(); window.scrollTo(0, 0); el('qh').focus(); }

// ---- small windows ----
function sheet(t, body) {
  dlg.innerHTML = '<div><div class="top"><h2 id="sheetT">' + t + '</h2><button type="button" class="b" id="shut">Close</button></div>' + body + '<p class="err" id="err" role="alert"></p></div>';
  el('shut').onclick = function () { dlg.close(); }; if (!dlg.open) dlg.showModal();
}
function link(t) { return t.href ? '<a class="b" href="' + esc(BASE + t.href) + '" target="_blank" rel="noopener">Open the page</a>' : ''; }
function blockSheet(b) {
  sheet(esc(title(b.t)), '<p><b>' + near(b.at) + ', ' + clock(b.at) + '</b> · ' + esc(what(b.t)) + '</p>' + (b.t.why ? '<p>' + esc(b.t.why) + '</p>' : '') + '<div class="row"><button type="button" class="b go" id="s1">Start ' + S.set.len + ' minutes</button><button type="button" class="b" id="s2">Move it</button><button type="button" class="b" id="s3">I did this already</button>' + link(b.t) + (b.t.kind === 'own' ? '<button type="button" class="b" id="s4">Delete this task</button>' : '') + '</div>');
  el('s1').onclick = function () { start(b.t); }; el('s2').onclick = function () { move(b); }; el('s3').onclick = function () { finish(b.t.id, true); draw(); tell('Done.'); };
  if (el('s4')) el('s4').onclick = function () { change(function () { S.own = S.own.filter(function (o) { return 'own.' + o.id !== b.t.id; }); }); };
}
function doneSheet(id) { var t = find(id); sheet(esc(title(t)), '<p>You finished this.</p><div class="row"><button type="button" class="b" id="u">Not done: put it back</button>' + link(t) + '</div>'); el('u').onclick = function () { change(function () { undo(id); }); }; }
function undo(id) { delete S.done[id]; delete S.r[id]; delete S.again[id]; }
function move(b, why) {
  var l = [], d = midnight(new Date()); for (var i = 0; i < 21 && l.length < 12; i++) l = l.concat(openOn(iso(plus(d, i)))); if (b.at - new Date() > 10 * DAY) { l = []; for (i = -3; i < 14 && l.length < 12; i++) l = l.concat(openOn(iso(plus(midnight(b.at), i)))); }
  l = l.slice(0, 12);
  sheet('Move: ' + esc(title(b.t)), (why ? '<p><b>' + why + '</b></p>' : '') + (l.length ? '<p>Your next free times:</p><div class="row">' + l.map(function (s, j) { return '<button type="button" class="b" data-m="' + j + '">' + near(s) + ', ' + clock(s) + '</button>'; }).join('') + '</div>' : '') + '<p>Or any other time:</p><div class="row"><label class="f">Day<input type="date" id="md" value="' + iso(b.at) + '"></label><label class="f">Time<input type="time" id="mt" step="1800" value="' + hm(b.at) + '"></label><button type="button" class="b go" id="mg">Move here</button></div>' + (b.pin ? '<div class="row"><button type="button" class="b" id="mu">Let the planner pick again</button></div>' : ''));
  dlg.querySelectorAll('[data-m]').forEach(function (x) { x.onclick = function () { pin(b, l[x.dataset.m]); }; });
  el('mg').onclick = function () { var a = el('md').value, t = el('mt').value, x = a && t && at(a, t); el('err').textContent = !x ? 'Fill in the day and the time.' : x < new Date() ? 'That time is already over.' : plan.taken[+x] && plan.taken[+x] !== b ? 'Another block is there. Pick another time.' : ''; if (!el('err').textContent) pin(b, x); };
  if (el('mu')) el('mu').onclick = function () { change(function () { delete S.pins[b.t.id + '#' + b.k]; }); };
}
function labSheet(n) {
  var l = labs.filter(function (x) { return x.n === String(n); })[0], T = labTime(l);
  sheet('Lab ' + l.n + ': ' + esc(l.title), '<p>Lab class: <b>' + date(T.start) + ', ' + clock(T.start) + '</b></p><p>Check what you did already.</p><ul class="list">' + labSteps(l).map(function (t) { return '<li><label><input type="checkbox" data-t="' + esc(t.id) + '"' + (S.done[t.id] ? ' checked' : '') + '>' + KIND[t.kind][0] + ': ' + esc(t.name) + '</label><a href="' + esc(BASE + t.href) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(t.name) + '">Open</a></li>'; }).join('') + '</ul><div class="row"><button type="button" class="b" id="lw">Show this week</button><a class="b" href="' + esc(BASE + l.folder) + '/index.html" target="_blank" rel="noopener">Open Lab ' + l.n + '</a></div>');
  dlg.querySelectorAll('[data-t]').forEach(function (c) { c.onchange = function () { load(); if (c.checked) S.done[c.dataset.t] = Date.now(); else undo(c.dataset.t); save(); dlg.dataset.again = 1; }; });
  el('lw').onclick = function () { weekAt = l.week; draw(); };
}
dlg.addEventListener('close', function () { if (dlg.dataset.again) { delete dlg.dataset.again; draw(); } });
function shelf() {
  sheet('From before', '<p>These did not get done in time. That is fine.</p><ul class="list">' + plan.shelf.map(function (t, i) { return '<li><span style="flex:1 1 9rem">' + esc(what(t)) + ': ' + esc(title(t)) + '</span><button type="button" class="b" data-go="' + i + '">Start</button><button type="button" class="b" data-let="' + i + '">Let it go</button></li>'; }).join('') + '</ul><div class="row"><button type="button" class="b" id="allgo">Let them all go</button></div>');
  var l = plan.shelf; function drop(a) { change(function () { a.forEach(function (t) { S.let[t.id] = 1; }); }); if (plan.shelf.length) shelf(); }
  dlg.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { start(l[b.dataset.go]); }; }); dlg.querySelectorAll('[data-let]').forEach(function (b) { b.onclick = function () { drop([l[b.dataset.let]]); }; }); el('allgo').onclick = function () { drop(l); };
}
function exams() {
  sheet('Exam dates', '<p>Your instructor gives the date. Then the planner adds one block for each lab in the 9 days before it.</p><div class="row">' + [1, 2].map(function (k) { return '<label class="f">Lab Exam ' + k + ' (Labs ' + EXAM[k].join(' to ') + ')<input type="date" id="e' + k + '" value="' + esc(S.ex[k] || '') + '"></label>'; }).join('') + '</div><div class="row"><button type="button" class="b go" id="eg">Save</button></div>');
  el('eg').onclick = function () { var v = [el('e1').value, el('e2').value]; change(function () { [1, 2].forEach(function (k) { if (v[k - 1]) S.ex[k] = v[k - 1]; else delete S.ex[k]; }); }); tell('Saved.'); };
}
function addOwn() {
  sheet('My own task', '<p>Any class. Make it small: “Chem, problems 1 to 5”, not “study chem”.</p><label class="f">What will you do?<input type="text" id="on" maxlength="60" autocomplete="off"></label><div class="row"><label class="f">Half hours<select id="oc">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></label><label class="f">Done by<input type="date" id="od" value="' + iso(plus(new Date(), 7)) + '"></label><button type="button" class="b go" id="og">Add it</button></div>');
  el('og').onclick = function () { var n = el('on').value.trim(), c = +el('oc').value, d = el('od').value; el('err').textContent = !n ? 'Write what you will do.' : !d || d < iso(new Date()) ? 'Pick a day that is not over.' : ''; if (el('err').textContent) return; weekAt = null; change(function () { S.own.push({ id: Date.now().toString(36), name: n, n: c, due: d, made: Date.now() }); }); tell('Added. It is in your plan.'); };
}

// ---- the timer ----
function keepRun() { try { if (run) sessionStorage.setItem(RUN, JSON.stringify(run)); else sessionStorage.removeItem(RUN); } catch (e) { /* the timer still works until a reload */ } }
function chime(ms) {   // set now, so it rings on time while the student is in another tab
  try {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return; hush(); var c = new A(); if (c.resume) c.resume().catch(function () {}); sound = c;
    [523, 659, 784].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + ms / 1000 + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1); });
  } catch (e) { /* no sound: the page still shows it */ }
}
function hush() { if (sound) { try { sound.close().catch(function () {}); } catch (e) { /* closed */ } sound = null; } }
function awake() { try { if (navigator.wakeLock && run && run.end) navigator.wakeLock.request('screen').then(function (l) { if (lock) lock.release(); lock = l; if (!run || !run.end) { l.release(); lock = null; } }).catch(function () {}); } catch (e) { /* the screen may turn off */ } }
function sleepOk() { if (lock) { lock.release(); lock = null; } }
function begin(phase, minutes) { run.phase = phase; run.full = minutes * MIN; run.end = Date.now() + run.full; delete run.left; keepRun(); chime(run.full); awake(); }
function start(t) { run = { id: t.id, name: title(t), href: t.href || '' }; begin('focus', S.set.len); draw(); window.scrollTo(0, 0); el('fh').focus(); }
function finish(id, sure) {
  load(); var again = id.indexOf('again.') === 0, base = again ? id.slice(6) : id;
  if (again) delete S.again[base]; else S.done[id] = Date.now();
  if (!sure) S.again[base] = iso(plus(new Date(), 2));
  save();
}
function focus() {
  el('tools').hidden = true; el('sub').textContent = 'One thing at a time.'; clearInterval(ticker);
  var t = find(run.id), p = run.phase, h = '<section class="card focus">'; if (!t && p !== 'break' && p !== 'over') { run = null; keepRun(); return draw(); }
  if (p === 'focus') h += '<h2 id="fh" tabindex="-1">' + esc(run.name) + '</h2>' + tomato(0, 'run') + '<p class="left" id="left"></p><div class="row">' + (run.href ? '<a class="b go big" href="' + esc(BASE + run.href) + '" target="_blank" rel="noopener">Open the page</a>' : '') + '<button type="button" class="b" id="pause">' + (run.left ? 'Go on' : 'Pause') + '</button><button type="button" class="b" id="early">I am done early</button><button type="button" class="b" id="quit">Stop</button></div><p>' + (run.href ? 'It opens in a new tab. A sound calls you back here.' : 'Phone out of reach. A sound tells you when to stop.') + '</p>';
  if (p === 'check') h += tomato(1, 'run') + '<h2 id="fh" tabindex="-1">Look away. Say one thing you just learned.</h2><p>Out loud is best. Then pick one:</p><div class="row"><button type="button" class="b go big" id="yes">Finished, and I know it</button><button type="button" class="b big" id="shaky">Finished, but shaky</button><button type="button" class="b big" id="more">Not finished yet</button></div><p>Shaky? It comes back in 2 days.</p>';
  if (p === 'break') h += '<h2 id="fh" tabindex="-1">Break. Stand up.</h2>' + tomato(1, 'run') + '<p class="left" id="left"></p><p>Water, stretch, look out of a window. No scrolling.</p><div class="row"><button type="button" class="b" id="skip">End the break</button><button type="button" class="b" id="quit">Stop here for now</button></div>';
  if (p === 'over') { var same = t && !S.done[run.id] && (t.kind !== 'again' || S.again[t.base] <= iso(new Date())) ? t : null, n = same || (plan.blocks[0] || {}).t; h += tomato(1, 'run') + '<h2 id="fh" tabindex="-1">Another round?</h2>' + (n ? '<p>' + (same ? 'Keep going with ' : 'Next: ') + '<b>' + esc(title(n)) + '</b></p>' : '<p>Nothing is left.</p>') + '<div class="row">' + (n ? '<button type="button" class="b go big" id="again">Start ' + S.set.len + ' minutes</button>' : '') + '<button type="button" class="b big" id="quit">Stop here for now</button></div><p>Stopping is fine. Your place is saved.</p>'; }
  app.innerHTML = h + '</section>';
  function on(id, f) { if (el(id)) el(id).onclick = f; }
  function to(phase) { run.phase = phase; delete run.end; delete run.left; keepRun(); hush(); sleepOk(); draw(); el('fh').focus(); }
  function rest(f) { f(); begin('break', S.set.len === 25 ? 5 : 3); draw(); el('fh').focus(); }
  on('pause', function () { if (run.left) { run.end = Date.now() + run.left; delete run.left; chime(run.end - Date.now()); awake(); } else { run.left = Math.max(1, run.end - Date.now()); delete run.end; hush(); sleepOk(); } keepRun(); draw(); el('pause').focus(); });
  on('early', function () { to('check'); }); on('skip', function () { to('over'); }); on('quit', function () { hush(); sleepOk(); run = null; keepRun(); weekAt = null; draw(); window.scrollTo(0, 0); });
  on('yes', function () { rest(function () { finish(run.id, true); }); }); on('shaky', function () { rest(function () { finish(run.id, false); }); }); on('more', function () { rest(function () {}); });
  on('again', function () { start(n); });
  function show() {
    if (!run) return clearInterval(ticker);
    var left = run.left || run.end - Date.now();
    if (left <= 0) { clearInterval(ticker); if (run.phase === 'focus') { load(); S.r[run.id] = (S.r[run.id] || 0) + 1; save(); run.phase = 'check'; } else run.phase = 'over'; delete run.end; keepRun(); sleepOk(); document.title = run.phase === 'check' ? 'Time! | My Study Plan' : 'Break is over | My Study Plan'; draw(); el('fh').focus(); return; }
    var m = Math.ceil(left / MIN), s = (run.left ? 'Paused: ' : '') + (left < MIN ? 'Less than a minute' : many(m, 'minute') + ' left'); if (el('left').textContent !== s) el('left').textContent = s;
    document.title = (run.left ? 'Paused' : m + ' min') + ' · ' + (run.phase === 'break' ? 'Break' : run.name);
    var part = run.phase === 'break' ? left / run.full : 1 - left / run.full, y = 24 + 90 * (1 - part); el('juice').setAttribute('y', y); el('juice').setAttribute('height', 120 - y);
  }
  if (p === 'focus' || p === 'break') { show(); if (run && (run.end || run.left) && run.phase === p) ticker = setInterval(show, 500); }
}

// ---- to the calendar on the phone or computer ----
function calendar() {
  function st(d) { return iso(d).replace(/-/g, '') + 'T' + hm(d).replace(':', '') + '00'; } function txt(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }
  function fold(s) { var out = '', n = 0; Array.from(s).forEach(function (c) { var w = unescape(encodeURIComponent(c)).length; if (n + w > 73) { out += '\r\n '; n = 1; } out += c; n += w; }); return out; }
  var stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BIOS101 Labs//My Study Plan//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:BIOS101 study plan', 'BEGIN:VTIMEZONE', 'TZID:America/Chicago', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0600', 'TZOFFSETTO:-0500', 'TZNAME:CDT', 'DTSTART:20070311T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0600', 'TZNAME:CST', 'DTSTART:20071104T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE'];
  function ev(uid, a, b, name, url) { L.push('BEGIN:VEVENT', 'UID:' + uid.replace(/[^A-Za-z0-9.#-]/g, '_') + '@bios101-study-plan', 'DTSTAMP:' + stamp, 'DTSTART;TZID=America/Chicago:' + st(a), 'DTEND;TZID=America/Chicago:' + st(b), 'SUMMARY:' + txt(name)); if (url) { url = new URL(BASE + url, location.href).href; L.push('DESCRIPTION:' + txt(url), 'URL:' + url); } L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(name), 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT'); }
  plan.blocks.forEach(function (b) { ev(b.t.id + '#' + b.k, b.at, new Date(+b.at + 30 * MIN), what(b.t) + ': ' + title(b.t), b.t.href); });
  plan.classes.forEach(function (c) { if (c.end > new Date()) ev('class.' + c.lab.n, c.at, c.end, 'BIOS101 Lab ' + c.lab.n + ': ' + c.lab.title, c.lab.folder + '/index.html'); });
  L.push('END:VCALENDAR'); var u = URL.createObjectURL(new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'bios101-study-plan.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  sheet('Your calendar file is ready', '<ol style="list-style:decimal;padding-left:1.4em"><li>Open the file <b>bios101-study-plan.ics</b>.</li><li>Say yes to add the events.</li><li>Your phone reminds you 10 minutes before each block.</li></ol><p>The file is a copy of today’s plan. It does not change when you move a block here.</p>');
}

// ---- start ----
el('bAdd').onclick = addOwn; el('bExam').onclick = exams; el('bSet').onclick = function () { times(0); };
document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (run) { awake(); return; } if (S && S.set && labs.length && !draft && !dlg.open) { load(); draw(); } });   // a new day, or work from another tab
setInterval(function () { if (!document.hidden && !run && !draft && !dlg.open && S && S.set && plan && plan.blocks[0] && plan.blocks[0].at < Date.now() - 10 * MIN) { load(); draw(); } }, 60000);
fetch(BASE + 'shared/labs.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
  labs = j.filter(function (l) { return l.week; }); load(); try { run = JSON.parse(sessionStorage.getItem(RUN)); } catch (e) { run = null; } if (!run || !run.id || !S.set) run = null; draw();
}).catch(function (e) { console.error(e); app.innerHTML = '<p>The list of labs did not load. Check your connection, then open this page again.</p>'; });
window.__plan = { get: function () { return plan; }, S: function () { return S; }, run: function () { return run; }, skip: function (left) { run.end = Date.now() + (left || 300); keepRun(); } };
})();

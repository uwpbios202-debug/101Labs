/* Short question sets, one question on the screen (from Lab 3 Questions, 12/23/2026). Used by Lab 1 Retrieval and Lab 1 Cell Sizes. After read-number.js. Raise ?v= in the pages when this changes.
 * TapSets({ key, title, intro, sets, top(): html above the home page, old: [[saved name, label], ...] answers from an earlier page })
 * Set: { name, story: text the questions are about, qs }. Question: { id, src: manual page, parts, write: [label, placeholder], model: answer to compare with after writing }
 * Part, tap:  { q, o: choices, a: the right one or [..] = tap them all (order: true = in that order), no: hint, yes: line that stays }
 * Part, type: { q, num: number, unit, no, yes }. A second miss offers "Show me".
 * Part, conversion: a type part with conv: [number as text, from, to] ('um' = µm): two boxes, decimal and exponential, and the train track shows with the answer (needs own-track.js).
 * Saved: q[id] = { p: part, x: wrong taps, g: right taps so far, n: wrong tries typed, m: missed once, d: done, w: words }, set, id, again. Other names in the same record are never touched. */
window.TapSets = function (cfg) {
'use strict';
var KEY = cfg.key, SETS = cfg.sets, app = document.getElementById('app'), S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.q = S.q && typeof S.q === 'object' ? S.q : {};
// takes what is on the device now, puts in the questions in l and the place; so a second tab of the page loses nothing
function save(l) {
  var x; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* private window */ }
  if (x && typeof x === 'object' && !Array.isArray(x)) { x.q = x.q && typeof x.q === 'object' ? x.q : {}; (l || []).forEach(function (q) { x.q[q.id] = S.q[q.id]; }); x.id = S.id; x.again = S.again; S = x; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ }
}
var ALL = []; SETS.forEach(function (s, i) { s.qs.forEach(function (q) { q.set = i; ALL.push(q); }); });
function by(id) { return ALL.filter(function (q) { return q.id === id; })[0]; }
function st(q) { return S.q[q.id] || (S.q[q.id] = { p: 0 }); }
function done(q) { return !!(S.q[q.id] && S.q[q.id].d); }
function left(i) { return SETS[i].qs.filter(function (q) { return !done(q); }); }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function dots(i, now) { return '<span class="dots" role="img" aria-label="' + (SETS[i].qs.length - left(i).length) + ' of ' + SETS[i].qs.length + ' done">' + SETS[i].qs.map(function (q) { return '<i class="' + (q === now ? 'c' : done(q) ? 'd' : '') + '"></i>'; }).join('') + '</span>'; }
function put(h, focus, asking) { app.innerHTML = h; document.body.classList.toggle('asking', !!asking); if (focus) { var f = app.querySelector(focus); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }
function right(p, v) { return Math.abs(v - p.num) <= Math.abs(p.num) * 0.001; }
function line(x) { return '<li>' + x.yes + (x.conv ? OwnTrack.picture.apply(null, x.conv) : '') + '</li>'; }
function learned(q) { return '<ul class="got">' + q.parts.map(line).join('') + '</ul>' + (S.q[q.id] && S.q[q.id].w ? '<p class="mine"><b>In your words:</b> ' + esc(S.q[q.id].w) + '</p>' : ''); }
function older() { return (cfg.old || []).filter(function (x) { return S[x[0]] !== undefined && String(S[x[0]]).trim() !== ''; }); }

function home(focus) {
  S.id = null; S.again = null; save();
  var n = ALL.filter(done).length, i = 0; while (i < SETS.length && !left(i).length) i++;
  var miss = ALL.filter(function (q) { return S.q[q.id] && S.q[q.id].m && done(q); }), all = n === ALL.length, big;
  big = !all ? '<button type="button" class="go big" data-set="' + i + '">' + (n ? 'Keep going: ' : 'Start: ') + SETS[i].name + '</button>'
    : miss.length ? '<button type="button" class="go big" data-again="miss">Practice the ' + miss.length + ' you missed</button>' : '<button type="button" class="go big" data-again="all">Do them all again</button>';
  put('<div class="head"><h1 tabindex="-1">' + cfg.title + '</h1><p>' + (all ? '<b>All ' + n + ' done.</b> Your work is saved.' : n ? '<b>' + n + ' of ' + ALL.length + ' done.</b> Your work is saved.' : cfg.intro) + '</p></div>' + big + (cfg.top ? cfg.top() : '') +
    '<div class="sets">' + SETS.map(function (s, k) { var l = left(k).length; return '<button type="button" data-set="' + k + '" class="' + (!l ? 'all' : k === i ? 'now' : '') + '"><span class="no">' + (l ? k + 1 : '✓') + '</span><span><b>' + s.name + '</b>' + (l ? s.qs.length + ' questions' : 'Done. Look back.') + '</span>' + dots(k) + '</button>'; }).join('') + '</div>' +
    '<div class="foot">' + (older().length ? '<button type="button" class="soft" id="old">My earlier answers</button>' : '') + (n ? '<button type="button" class="soft" id="print">Print my answers</button>' : '') + '</div>');
  on('[data-set]', function (b) { open(+b.dataset.set); });
  on('[data-again]', function (b) { var l = b.dataset.again === 'miss' ? miss : ALL; S.again = l.map(function (q) { return q.id; }); l.forEach(function (q) { S.q[q.id] = { p: 0, w: S.q[q.id].w, d: 1 }; }); save(l); show(by(S.again[0]), true); });
  on('#old', function () { list('My earlier answers', '<ul class="old">' + older().map(function (x) { return '<li><b>' + x[1] + '</b><br>' + esc(S[x[0]]) + '</li>'; }).join('') + '</ul>'); });
  on('#print', function () { list(cfg.title, SETS.map(function (s) { var d = s.qs.filter(done); return d.length ? '<h2>' + s.name + '</h2>' + d.map(function (q) { return '<p class="src">Manual ' + q.src + '</p>' + learned(q); }).join('') : ''; }).join('')); window.print(); });
  if (focus) { app.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
function list(name, h) { put('<div class="head"><h1 tabindex="-1">' + name + '</h1><button type="button" class="end" id="home">All sets</button></div><div class="q">' + h + '</div>', 'h1'); on('#home', function () { home(true); }); }
function open(i) { S.again = null; save(); var l = left(i); if (l.length) show(l[0], true); else list(SETS[i].name, SETS[i].qs.map(function (q) { return '<p class="src">Manual ' + q.src + '</p>' + learned(q); }).join('')); }
function follow(q) {      // the next open question of this set, after q, then from the start of the set (skipped ones)
  if (S.again) return by(S.again[S.again.indexOf(q.id) + 1]);
  var qs = SETS[q.set].qs, k = qs.indexOf(q), order = qs.slice(k + 1).concat(qs.slice(0, k)); return order.filter(function (x) { return !done(x); })[0];
}
function show(q, focus, hint) {
  S.id = q.id; var s = st(q), p = q.parts[s.p], many = p && Array.isArray(p.a), typed = p && p.num !== undefined, story = SETS[q.set].story, first = SETS[q.set].qs[0] === q && !s.p && !S.again, h; save([q]);
  h = '<div class="head"><h1>' + (S.again ? 'Practice' : SETS[q.set].name) + '</h1>' + (S.again ? '<p><b>' + (S.again.indexOf(q.id) + 1) + ' of ' + S.again.length + '</b></p>' : dots(q.set, q)) + '<button type="button" class="end" id="home">All sets</button></div>' +
    (story ? '<details class="story"' + (first ? ' open' : '') + '><summary>' + (first ? 'Read this first' : 'Read it again') + '</summary>' + story + '</details>' : '') + '<section class="q"><p class="src">Manual ' + q.src + '</p>';
  if (s.p) h += '<ul class="got">' + q.parts.slice(0, s.p).map(line).join('') + '</ul>';
  if (p) {
    h += '<h2 tabindex="-1">' + p.q + '</h2>' + (many ? '<p class="count">' + (s.g || []).length + ' of ' + p.a.length + '</p>' : '');
    if (typed && p.conv) h += '<form class="type two"><label>Decimal <span><input id="num" type="text" autocomplete="off" autocapitalize="off"><b>' + p.unit + '</b></span></label><label>Exponential <span><input id="numx" type="text" autocomplete="off" autocapitalize="off" placeholder="like 4.8 x 10^-3"><b>' + p.unit + '</b></span></label><button type="submit" class="go">Check</button>' + (s.n > 1 ? '<button type="button" class="soft" id="tell">Show me</button>' : '') + '</form>';
    else if (typed) h += '<form class="type"><input id="num" type="text" inputmode="text" autocomplete="off" autocapitalize="off" aria-label="Your answer in ' + p.unit + '"><b>' + p.unit + '</b><button type="submit" class="go">Check</button>' + (s.n > 1 ? '<button type="button" class="soft" id="tell">Show me</button>' : '') + '</form>' + (p.tip ? '<p class="tip">' + p.tip + '</p>' : '');
    else h += '<div class="opts">' + p.o.map(function (o, i) {
      var x = (s.x || []).indexOf(i) > -1, y = (s.g || []).indexOf(i) > -1;
      return '<button type="button" data-o="' + i + '" class="' + (many ? 'chip ' : '') + (x ? 'x' : y ? 'y' : '') + '"' + (x || y ? ' disabled' : '') + '>' + (y ? (p.order ? p.a.indexOf(i) + 1 + '. ' : '✓ ') : '') + o + '</button>'; }).join('') + '</div>';
    if (hint) h += '<p class="msg" role="alert">' + hint + '</p>';
    if (!s.p && follow(q)) h += '<div class="foot"><button type="button" class="soft" id="skip">Skip for now</button></div>';
  } else {
    if (q.write) h += '<label for="w">' + q.write[0] + '</label><textarea id="w" placeholder="' + q.write[1] + '">' + esc(s.w || '') + '</textarea>';
    if (q.write && q.model) h += '<details class="story model"><summary>Compare with a model answer</summary><p>' + q.model + '</p></details>';
    h += '<div class="foot"><button type="button" class="go" id="next">' + (follow(q) ? 'Next' : 'Finish') + '</button></div>';
  }
  put(h + '</section>', focus && (p ? 'h2' : q.write ? '#w' : '#next'), true);
  function on1() { s.p++; s.x = s.g = null; s.n = 0; if (s.p === q.parts.length && !q.write) s.d = 1; show(q, true); }
  on('#home', function () { home(true); });
  on('#skip', function () { show(follow(q), true); });
  on('#tell', on1);
  var f = app.querySelector('.type');
  if (f) f.onsubmit = function (e) {
    e.preventDefault(); var t = document.getElementById('num').value, v = readNumber(t);
    if (p.conv) {
      var tx = document.getElementById('numx').value; if (!t.trim()) return document.getElementById('num').focus(); if (!tx.trim()) return document.getElementById('numx').focus();
      var why = OwnTrack.check(t, tx, p.num); if (!why) return on1();
      s.n = (s.n || 0) + 1; s.m = 1; show(q, false, 'Not yet. ' + why + ' ' + p.no); document.getElementById('num').value = t; document.getElementById('numx').value = tx; return;
    }
    if (!t.trim()) return document.getElementById('num').focus();
    if (right(p, v)) return on1();
    if (isNaN(v)) { show(q, false, 'Type a number, such as 0.05 or 5 x 10^-2.'); }
    else { s.n = (s.n || 0) + 1; s.m = 1; show(q, false, 'Not yet. ' + p.no); }
    var n = document.getElementById('num'); n.value = t; n.focus({ preventScroll: true });
  };
  on('[data-o]', function (b) {
    var i = +b.dataset.o, ok = p.order ? i === p.a[(s.g || []).length] : many ? p.a.indexOf(i) > -1 : i === p.a;
    if (!ok) { s.x = (s.x || []).concat(i); s.m = 1; return show(q, false, 'Not that one. ' + p.no); }
    if (p.order) s.x = null;      // a step tapped too early opens again
    if (many) { s.g = (s.g || []).concat(i); if (s.g.length < p.a.length) return show(q); }
    on1();
  });
  var w = document.getElementById('w'); if (w) w.oninput = function () { s.w = w.value; save([q]); };
  on('#next', function () { s.d = 1; save([q]); var n = follow(q); if (n) show(n, true); else finish(q); });
}
function finish(q) {
  var was = S.again, i = q.set; S.id = null; S.again = null; save();
  var next = 0; while (next < SETS.length && !left(next).length) next++;
  put('<div class="head"><h1>' + (was ? 'Practice' : SETS[i].name) + '</h1>' + (was ? '' : dots(i)) + '</div><section class="q"><h2 tabindex="-1">' + (was ? 'Practice done.' : next === SETS.length ? 'All ' + ALL.length + ' done!' : 'Set done!') + '</h2><p class="msg ok">Your work is saved. This is a good place to stop.</p><div class="foot"><button type="button" class="soft" id="home">' + (next === SETS.length ? 'All sets' : 'Stop here') + '</button>' + (next < SETS.length ? '<button type="button" class="go" id="on">Next set: ' + SETS[next].name + '</button>' : '') + '</div></section>', 'h2');
  on('#home', function () { home(true); }); on('#on', function () { open(next); });
}
window.TapSetsNow = { sets: SETS, all: ALL, state: function () { return S; }, number: readNumber };      // for the test
if (S.id && by(S.id) && !(S.again && S.again.indexOf(S.id) < 0)) show(by(S.id)); else home();
};

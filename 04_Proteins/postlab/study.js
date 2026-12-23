/* Study Lab 4 for the exam. One big button: the student goes through Lab 4 again in its own order, from memory.
 * Right from memory = skipped from then on (asked once more on another day, then "exam ready"). Wrong = the answer shows, it comes back a few questions later, and it stays on the list.
 * The questions are read from the lab pages themselves (their Bench4.init, like sheet.js), so a change there shows here. The lab work is never read or changed.
 * Saved in lab4.study.v1: {k:{'page:id':{n: 0 not yet, 1 right on one day, 2 right on two days; d: day of the last right answer; t: day it was finished for today; m: misses}}} */
(function () {
'use strict';
var KEY = 'lab4.study.v1', ROOT = '/101Labs/04_Proteins/', esc = Mastery.esc, quote = Mastery.quote;
var LAB = [   // name, page, the ids in order
  ['Proteins and enzymes', 'prelab/prelab.html', 'p1 p2 p3 e1 e2 r2 e3 r3'],
  ['Amino acid structure', 'prelab/amino.html', 'b1 f1 f2 f3 f5 q2 q3 r3'],
  ['Protein folding', 'fold/index.html', 'g1 g2 d2 r1 r3 r2'],
  ['Enzymes', 'prelab/enzymes.html', 'q7 r2 r3'],
  ['Functional groups', 'during_lab/models.html', 'a5 t4 a6 r3'],
  ['Dipeptide', 'during_lab/peptidebonds.html', 'c1 c2 j3 r2 r3 q2'],
  ['Polypeptide', 'during_lab/polypeptide.html', 'c1 j3 r2 r3'],
  ['Lipase', 'during_lab/Lipase.html', 'q2 c2 q4 r1 r3'],
  ['Cat tongue', 'during_lab/CatTongue.html', 'r1 p1 p2 p3 p4 p5 r3'],
  ['Hemoglobin', 'during_lab/Hemoglobin.html', 'r1 q1 c2 q6b r2 r3'],
  ['Name the proteins', 'postlab/postlab.html', 'n1 n2 n3 n4']
];
var WORDS = { 'during_lab/models.html:a5': 'Write the formula of the methyl group', 'during_lab/Hemoglobin.html:q1': 'How many polypeptide subunits make up one hemoglobin protein?' };   // asked from memory, without the model
var KEYS = { a5: '–CH₃', t4: '–OH is hydroxyl. –CH₃ is methyl.', n1: 'actin and myosin', n2: 'collagen, elastin and keratin', n3: 'hemoglobin', n4: 'lipase' };
var ALL = [], S = { k: {} }, stage = document.getElementById('study'), now = null, later = [], asked = 0, sec = -1, run = null, mols = {}, erase = 0;
function el(id) { return document.getElementById(id); }
function day() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function load() { var x = null; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start empty */ } S = x && x.k && typeof x.k === 'object' && !Array.isArray(x.k) ? x : { k: {} }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* full: the page still works */ } }
function rec(x) { var r = S.k[x.key]; return r && typeof r === 'object' ? r : {}; }
function knows(x) { return (rec(x).n || 0) > 0; }
function due(x) { var r = rec(x); return r.t !== day() && ((r.n || 0) === 0 || (r.n === 1 && r.d !== day())); }
function count(l, f) { return l.filter(f).length; }
function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// ---- the questions, from the lab pages ----
function config(path) {
  return fetch(ROOT + path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    var code = [].map.call(new DOMParser().parseFromString(t, 'text/html').scripts, function (s) { return s.textContent; }).filter(function (s) { return s.indexOf('Bench4.init(') > -1; })[0], cfg = null;
    new Function('Bench4', code)({ init: function (c) { cfg = c; }, TIMES: Bench4.TIMES }); return cfg;
  });
}
function pull(L, i, cfg) {
  L[2].split(' ').forEach(function (id) {
    cfg.steps.some(function (st) {
      var it = (st.items || []).concat(st.seq || []).filter(function (x) { return x.id === id; })[0]; if (!it) return false;
      ALL.push({ key: L[1] + ':' + id, id: id, sec: i, it: it, st: st, type: it.type === 'find' || it.type === 'make' || it.type === 'num' || it.type === 'row' ? it.type : 'choice' }); return true;
    });
  });
}
// ---- first screen and last screen ----
function home() {
  now = null; later = []; asked = 0; sec = -1;
  var d = count(ALL, due), k = count(ALL, knows), two = count(ALL, function (x) { return rec(x).n === 2; }), weak = count(ALL, function (x) { return rec(x).m && !knows(x); }), any = Object.keys(S.k).length, h = '<section class="card st-home"><h2>';
  if (d) h += (any ? 'Welcome back' : 'Go through Lab 4 again, from memory') + '</h2><button type="button" class="go st-big" id="go">' + (any ? 'Keep going: ' + d + ' to do' : 'Study Lab 4 now') + '</button>';
  else if (weak) h += 'You went through all of Lab 4 today</h2><button type="button" class="go st-big" id="go">Go again: ' + weak + ' you missed</button>';
  else h += (two === ALL.length ? 'You are exam ready on Lab 4' : 'Done for today') + '</h2><p>' + (two === ALL.length ? 'Every question was right on two different days.' : 'You know every one. Come back tomorrow: each one is asked one more time, so it stays.') + '</p>';
  h += '<p><b>Lab Exam 1</b> is after Lab 5 and before Lab 6.</p><ul class="st-how"><li><b>Know it?</b> It is skipped.</li><li><b>Do not know it?</b> You see the answer, and it comes back.</li><li><b>Stop any time.</b> Your place is saved.</li></ul></section>';
  h += '<section class="card"><h2>You know ' + k + ' of ' + ALL.length + '</h2>' + (two ? '<p>' + two + ' are exam ready: right on 2 different days.</p>' : '') + '<ul class="st-secs">' + LAB.map(function (L, i) {
    var l = ALL.filter(function (x) { return x.sec === i; }), n = count(l, knows), w = count(l, function (x) { return rec(x).m && !knows(x); });
    return '<li class="' + (n === l.length ? 'full' : w ? 'weak' : '') + '"><a href="' + ROOT + L[1] + '">' + L[0] + '</a><span>' + (n === l.length ? '✓ ' : '') + n + ' of ' + l.length + (w ? ' · study this' : '') + '</span></li>';
  }).join('') + '</ul><p>This page never changes your lab work. The questions you answered in your own words are on <a href="sheet.html">My Lab 4 Sheet</a>: cover the answers and say them first.</p>' + (any ? '<div class="row"><button type="button" id="over">Start my studying over</button></div>' : '') + '</section>';
  stage.innerHTML = h; bar();
  if (el('go')) el('go').onclick = function () { if (!d) { ALL.forEach(function (x) { if (!knows(x) && S.k[x.key]) delete S.k[x.key].t; }); save(); } next(); };
  if (el('over')) el('over').onclick = function () { if (!erase) { el('over').textContent = 'Tap again to start over'; erase = setTimeout(function () { erase = 0; if (el('over')) el('over').textContent = 'Start my studying over'; }, 5000); return; } clearTimeout(erase); erase = 0; S = { k: {} }; save(); home(); window.scrollTo(0, 0); };
}
function bar() { var k = count(ALL, knows); el('kick').textContent = now ? LAB[now.sec][0] : 'Lab 4 · Proteins'; el('known').textContent = 'You know ' + k + ' of ' + ALL.length; el('barFill').style.width = (ALL.length ? 100 * k / ALL.length : 0) + '%'; }
// ---- which question comes now ----
function next() {
  load();   // another tab or the account may have newer work
  var waiting = later.map(function (l) { return l.x; }), todo = ALL.filter(function (x) { return due(x) && waiting.indexOf(x) < 0; }), x = todo[0], ripe = later.filter(function (l) { return asked >= l.at; })[0];
  if (!ripe && later.length && (!x || x.sec !== later[0].x.sec)) ripe = later[0];   // finish this part before the next one
  if (ripe) { later.splice(later.indexOf(ripe), 1); return ask(ripe.x, true); }
  if (!x) { home(); window.scrollTo(0, 0); return; }
  if (sec > -1 && x.sec !== sec) return rest(x);
  ask(x, false);
}
function rest(x) {
  var l = ALL.filter(function (y) { return y.sec === sec; }), n = count(l, knows), miss = l.filter(function (y) { return !knows(y); });
  now = null; bar();
  stage.innerHTML = '<section class="card st-home"><h2 tabindex="-1" id="qh">' + LAB[sec][0] + ': you know ' + n + ' of ' + l.length + '</h2>' + (miss.length ? '<p>' + (miss.length === 1 ? 'The one you missed comes' : 'The ' + miss.length + ' you missed come') + ' back next time. <a href="' + ROOT + LAB[sec][1] + '">See it in the lab</a></p>' : '<p>You know all of it. It is skipped now.</p>') + '<button type="button" class="go st-big" id="on">Next: ' + LAB[x.sec][0] + '</button><div class="row"><button type="button" id="stop">Stop here for now</button></div></section>';
  sec = x.sec; el('on').onclick = next; el('stop').onclick = function () { home(); window.scrollTo(0, 0); }; el('qh').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
// ---- one question ----
function text(x) { var it = x.it; return WORDS[x.key] || (x.type === 'choice' ? it.q : x.type === 'num' ? it.label : it.lead); }
function ask(x, again) {
  now = x; sec = x.sec; run = { again: again, bad: 0, at: 0 }; bar();
  var it = x.it, h = '<section class="card st-q"><p class="tiny">' + (again ? 'This one is back' : LAB[x.sec][0]) + '</p><h2 id="qh" tabindex="-1">' + esc(text(x)) + '</h2><div id="body">';
  if (x.type === 'choice') h += '<div class="st-opts">' + mix(it.opts.map(function (o, i) { return i; })).map(function (i) { return '<button type="button" class="opt" data-c="' + i + '">' + esc(it.opts[i]) + '</button>'; }).join('') + '</div>';
  if (x.type === 'num') h += '<div class="row numrow"><input type="text" inputmode="numeric" autocomplete="off" id="n" aria-label="' + esc(text(x)) + '"><button type="button" class="go" id="check">Check</button></div>';
  if (x.type === 'row') h += '<div class="rows">' + it.rows.map(function (r) { return '<div class="rw"><span>' + esc(r[0]) + '</span><span class="cells">' + r[1].map(function (id, i) { return '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-r="' + id + '" style="width:' + (r[2] || 7) + 'em" aria-label="' + esc(r[0]) + (r[1].length > 1 ? ', blank ' + (i + 1) : '') + '">'; }).join('') + '</span></div>'; }).join('') + '</div><div class="row"><button type="button" class="go" id="check">Check</button></div>';
  if (x.type === 'find') h += '<p>Tap it on the molecule.</p>';
  if (x.type === 'make') h += '<div id="mk"></div>';
  h += '</div><p id="say" role="status" class="msg" hidden></p><div class="row" id="under"><button type="button" id="dont">I do not know yet</button></div></section>';
  if (x.type === 'find' || x.type === 'make') h = '<div class="st-two">' + h + '<section class="card mol"><h2>' + esc(x.st.molTitle || 'Model') + '</h2><div id="slot"></div></section></div>';
  stage.innerHTML = h;
  [].forEach.call(stage.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { answer(+b.getAttribute('data-c') === it.a, b); }; });
  if (el('check')) el('check').onclick = check;
  [].forEach.call(stage.querySelectorAll('input'), function (b) { b.onkeydown = function (e) { if (e.key !== 'Enter') return; e.preventDefault(); var l = [].slice.call(stage.querySelectorAll('input')), n = l[l.indexOf(b) + 1]; if (n) n.focus(); else check(); }; });
  el('dont').onclick = function () { answer(false); };
  if (el('slot')) model(x);
  if (x.type === 'make') step();
  window.scrollTo(0, 0); (stage.querySelector('input') || el('qh')).focus({ preventScroll: true });
}
function check() {
  var it = now.it, m;
  if (now.type === 'num') { var t = el('n').value.trim(); if (!/^\d+$/.test(t)) return hint('Type a number. Or tap “I do not know yet”.'); return answer(!it.check(+t)); }
  var l = [].slice.call(stage.querySelectorAll('[data-r]')); if (l.some(function (b) { return !b.value.trim(); })) return hint('Fill in every box. Or tap “I do not know yet”.');
  m = it.check(function (id) { return stage.querySelector('[data-r="' + id + '"]').value.trim().toLowerCase(); }); answer(!m);
}
function hint(t) { var s = el('say'); s.hidden = false; s.className = 'msg'; s.textContent = t; }
function right(x) {
  var it = x.it, n;
  if (x.type === 'choice') return it.opts[it.a];
  if (x.type === 'num') { for (n = 0; n < 200; n++) if (!it.check(n)) return String(n); return ''; }
  if (x.type === 'row') return KEYS[x.id];
  return x.type === 'find' ? 'It is glowing on the molecule.' : 'amino group – alpha carbon (with hydrogen and R) – carboxyl group';
}
function answer(yes, btn) {
  if (!now || run.over) return; run.over = true;
  var x = now, it = x.it, r = S.k[x.key] = rec(x), s = el('say'), t = day(), first = !run.again;
  if (yes && first) { if (r.n === 1 && r.d !== t) r.n = 2; else if (!r.n) r.n = 1; r.d = t; r.t = t; }
  else if (yes) r.t = t;   // right after seeing the answer: done for today, still on the list
  else { r.n = 0; r.m = (r.m || 0) + 1; delete r.t; later.push({ x: x, at: asked + 4 }); }
  asked++; save(); bar();
  [].forEach.call(stage.querySelectorAll('#body button, #body input'), function (b) { b.disabled = true; if (+b.getAttribute('data-c') === it.a && b.hasAttribute('data-c')) b.classList.add('yes'); });
  if (btn && !yes) btn.classList.add('no');
  if (mols.on) { mols.on.find(null, null); if (x.type === 'find') mols.on.light(it.ok); }
  s.hidden = false; s.className = 'msg ' + (yes ? 'ok' : 'bad');
  s.innerHTML = yes ? (first ? (r.n === 2 ? '<b>Yes. Exam ready:</b> right on 2 different days.' : '<b>Yes. You know it.</b> It is skipped now.') : '<b>Yes. You have it now.</b> It comes back next time to make sure it stays.')
    : '<b>' + (run.said ? 'That is ' + esc(run.said) + '. ' : '') + 'The answer:</b> ' + esc(right(x)) + '<br>Say it out loud. It comes back in a few questions.';
  var why = (it.quote ? quote(it.quote) : it.x ? '<p>' + esc(it.x) + '</p>' : '') + (it.note ? '<p>' + esc(it.note) + '</p>' : '');
  if (!yes && why) s.insertAdjacentHTML('afterend', '<div id="why">' + why + '</div>');
  el('under').innerHTML = '<button type="button" class="go" id="nx">Next</button>' + (yes ? '' : ' <a class="btn" href="' + ROOT + LAB[x.sec][1] + '">See it in the lab</a>') + ' <button type="button" id="stop">Stop here</button>';
  el('nx').onclick = next; el('stop').onclick = function () { home(); window.scrollTo(0, 0); }; el('nx').focus({ preventScroll: true });
  var b = el('nx').getBoundingClientRect().bottom; if (b > innerHeight - 8) window.scrollBy(0, b - innerHeight + 8);
}
// ---- the 3D molecule: tap a group, or build it one decision at a time ----
function model(x) {
  var it = x.it, st = x.st; mols.on = null;
  if (!window.ProteinModel) { el('slot').innerHTML = '<p>The molecule did not load. Reload the page.</p>'; return; }
  var m = mols[st.mol] || (mols[st.mol] = ProteinModel(st.mol)); mols.on = m; window.__mol = m; el('slot').appendChild(m.el);
  m.front(); m.still(true); m.light(''); m.find(null, null);
  m.show(x.type === 'make' ? 0 : it.view !== undefined ? it.view : st.view !== undefined ? st.view : m.views.rest || 0, true);
  if (x.type === 'find') m.find(it.ok, function (yes, name) { run.said = yes ? '' : name; answer(yes); });
}
function step() {
  var n = run.at, p = Bench4.ask4(now.it, n), h = '<p class="tiny">Atom ' + (n + 1) + ' of ' + Bench4.ATOMS + '</p><p class="q">' + esc(p.q) + '</p><div class="st-opts">' + mix(p.opts).map(function (o) { return '<button type="button" class="opt" data-b="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  el('mk').innerHTML = h;
  [].forEach.call(el('mk').querySelectorAll('[data-b]'), function (b) { b.onclick = function () {
    if (b.getAttribute('data-b') !== '0') { run.bad++; b.disabled = true; b.classList.add('no'); return hint('Not that one. ' + p.hint); }
    el('say').hidden = true; run.at++; if (mols.on) { mols.on.show(run.at); mols.on.light('fresh'); }
    if (run.at < Bench4.ATOMS) return step(); answer(!run.bad);
  }; });
}
Promise.all(LAB.map(function (L) { return config(L[1]).catch(function () { return null; }); })).then(function (l) {
  if (l.some(function (c) { return !c; })) { stage.innerHTML = '<section class="card"><p class="msg bad">Some questions did not load. Reload the page.</p></section>'; return; }
  LAB.forEach(function (L, i) { pull(L, i, l[i]); }); load(); home();
  window.__study = { all: ALL, S: function () { return S; }, now: function () { return now; }, right: right };   // for the tests
});
})();

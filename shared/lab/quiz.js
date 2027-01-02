/* The Questions page as a choice: One at a time (the page as it is) or Full quiz in an exam room (Stephen, 12/25/2026: "as if they were in the MCAT room").
 * Load after LabBench.init: LabQuiz({ lab: 6, next: 'sheet.html' }).
 * The room fills the screen: a clock, Flag for Review, highlight, cross out, Navigation, a review screen, no hints and no answers before the end, then the score.
 * It takes every question that can be tapped or typed: Mastery items, ask, pick, text, num, table, match, and a model with many: [labels] + right: [labels]. Drawings, labels on a picture and models stay on "One at a time".
 * The quiz is saved in S.v.quiz. At the end each FIRST answer goes to the same place as on the page (My Sheet reads it there); work that is already there is never changed. A miss stays open on the page.
 * Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var CSS = '.qmode{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:0 0 6px}.lb main .qmode button{margin:0;min-height:44px}.lb main .qmode button[aria-pressed=true]{background:var(--g);color:#fff}' +
'#room{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:#000;font-size:1.0625rem;line-height:1.45}#room[open]{display:flex;flex-direction:column}' +
'#room .rb{display:flex;align-items:center;justify-content:space-between;gap:4px 12px;padding:4px 14px;background:#1b5c96;color:#fff;flex:none}#room .rb.sub{background:#6f9dc6;color:#000;padding:3px 14px;border-top:2px solid #fff}#room .rb b{font-size:1.1rem}#room .rb .rt{text-align:right;line-height:1.3;margin-left:auto}' +
'#room button{margin:0;min-height:44px;padding:4px 12px;font:inherit;font-weight:700;border-radius:4px;cursor:pointer}#room .rb button{background:none;border:0;color:#fff}#room .rb.sub button{color:#000;min-height:40px}#room .rb button:hover,#room .rb button:focus-visible{outline:2px solid #ffd100;outline-offset:-2px}#room .rb.sub button[aria-pressed=true]{background:#ffd100}#room .rb button:disabled{opacity:.45;cursor:default}' +
'#room .clock{font-variant-numeric:tabular-nums;padding:0 6px;min-height:28px}#room .bd{flex:1 1 auto;overflow:auto;padding:14px 18px;overscroll-behavior:contain}#room .one{max-width:900px}#room .two{display:grid;grid-template-columns:1fr 1fr;height:100%;margin:-14px -18px}#room .two>div{padding:14px 18px;overflow:auto;min-width:0}#room .two>div+div{border-left:4px solid #1b5c96}' +
'#room .stem{font-size:1.15rem;margin:0 0 12px}#room .stem mark{background:#fff176;color:#000;cursor:pointer}#room .op{display:flex;align-items:center;gap:4px;margin:0 0 6px}#room .op label{flex:1 1 auto;display:flex;gap:10px;align-items:baseline;padding:9px 10px;border:1px solid #b9c7d4;border-radius:4px;cursor:pointer;min-width:0}#room .op label:has(:checked){border-color:#1b5c96;background:#e3eef8;box-shadow:inset 0 0 0 1px #1b5c96}#room .op input{width:20px;height:20px;min-height:0;margin:0;flex:none;align-self:center;accent-color:#1b5c96}#room .op.x label span{text-decoration:line-through;text-decoration-thickness:2px}' +
'#room .op button{flex:none;width:44px;padding:0;border:1px solid #b9c7d4;background:#fff;color:#000}#room .op button[aria-pressed=true]{background:#dfe5ea}#room textarea{display:block;width:100%;box-sizing:border-box;min-height:190px;padding:10px;font:inherit;color:#000;border:2px solid #1b5c96;border-radius:4px}#room .fld{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:0 0 6px}#room .fld input,#room .fld select{min-height:44px;width:auto;max-width:100%;box-sizing:border-box;padding:4px 10px;font:inherit;color:#000;border:2px solid #1b5c96;border-radius:4px;background:#fff}#room .fld input{width:110px}' +
'#room table{border-collapse:collapse;width: auto; min-width: min(100%, 340px); max-width: 100%}#room th,#room td{border:1px solid #9fb3c6;padding:5px 9px;text-align:left;color:#000}#room thead th{background:#dce8f3}#room td input,#room td select{min-height:40px;font:inherit;max-width:100%;padding:2px 8px;border:2px solid #1b5c96;border-radius:4px;box-sizing:border-box;color:#000;background:#fff}#room td input{width:90px}' +
'#room .btns{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#room .btns button,#room .btns a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:4px 16px;border:2px solid #1b5c96;border-radius:4px;background:#fff;color:#1b5c96;font-weight:700;text-decoration:none}#room .btns .go{background:#1b5c96;color:#fff}' +
'#room h2{margin:0 0 8px;font-size:1.35rem;color:#000}#room h3{margin:14px 0 6px;font-size:1.1rem;color:#000}#room p{margin:0 0 8px}#room ul{margin:0 0 8px;padding-left:22px}#room .nv{position:absolute;inset:auto 14px 64px auto;width:min(520px,calc(100vw - 28px));max-height:70vh;overflow:auto;box-sizing:border-box;padding:12px;background:#fff;border:3px solid #1b5c96;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.4)}#room .li{all:unset;cursor:pointer;text-decoration:underline;color:#0b4a86;font-weight:700;display:block;min-height:40px;line-height:40px}#room .li:focus-visible{outline:2px solid #1b5c96}' +
'#room .no{color:#a3161c;font-weight:700}#room .ok{color:#135c2c;font-weight:700}#room .rs{border:1px solid #9fb3c6;border-left:6px solid #1b5c96;border-radius:4px;padding:8px 12px;margin:0 0 8px}#room .rs.bad{border-left-color:#a3161c}#room .rs.good{border-left-color:#135c2c}#room .rs p{margin:0 0 4px}#room .big{font-size:1.6rem;font-weight:700}#room .rl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:8px;align-items:start}#room .rl .rs{margin:0}#room summary{min-height:44px;line-height:44px;font-weight:700;cursor:pointer}#room img{max-width:100%;height:auto}' +
'@media(max-width:760px){#room .two{display:block;height:auto}#room .two>div+div{border-left:0;border-top:4px solid #1b5c96}#room .bd{padding:10px 12px}#room .two{margin:-10px -12px}#room .two>div{padding:10px 12px}#room .rb{padding:3px 8px}#room .rb button{padding:4px 7px;font-size:.95rem}#room .hide{display:none}#room textarea{min-height:140px}}' +
'@media print{#room{display:none}}';
function low(t) { return String(t).trim().replace(/\s+/g, ' '); }
window.LabQuiz = function (cfg) {
  var A = window.__mastery, B = window.LabBench, rich = B.rich, esc = B.esc, main = document.querySelector('main'), top = main && main.querySelector('.top'); if (!A || !top) return;
  document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');
  // ---- the questions ----
  var L = [], rest = [];
  A.STEPS.forEach(function (st, si) {
    (st.items || []).forEach(function (it) { [it].concat(it.follow || []).forEach(function (x) { L.push({ it: x, k: 'item', st: st.name }); }); });
    (st.seq || []).forEach(function (it) {
      var k = it.off ? '' : /^(ask|pick)$/.test(it.type) && typeof it.a === 'number' && !it.most ? 'one' : it.type === 'text' && !it.read ? 'text' : it.type === 'num' && it.a !== undefined && !it.check ? 'num' :
        it.type === 'table' && B.cells(it).every(function (c) { return c.a !== undefined && !c.check; }) ? 'table' : it.type === 'match' ? 'match' : it.many && it.right ? 'many' : '';
      if (k) L.push({ it: it, k: k, st: st.name }); else rest.push([si, it, st.name]);
    });
  });
  var N = L.length, written = L.filter(function (q) { return q.k === 'text'; }).length, FULL = L.reduce(function (n, q) { return n + (/^(text|table|match)$/.test(q.k) ? 180 : 96); }, 0), room, view = '', nav = false, only = null, left = FULL, tick = 0, timeUp = false, noClock = false, hideClock = false, hl = {}, say = '';
  function S() { return A.S(); }
  function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function Q() { var q = S().v.quiz; if (!q || typeof q !== 'object') q = S().v.quiz = { at: 0, c: {}, f: {}, x: {}, see: {}, left: FULL, end: 0 }; ['c', 'f', 'x', 'see'].forEach(function (k) { q[k] = o(q[k]); }); q.at = Math.max(0, Math.min(N - 1, q.at | 0)); return q; }
  function save() { Q().left = Math.round(left); A.save(); }
  function order(q) { return q.it.ord || q.it.opts.map(function (x, i) { return i; }); }
  function keys(q) { return q.k === 'table' ? B.cells(q.it).map(function (c) { return c.id; }) : q.it.pairs.map(function (p, i) { return String(i); }); }
  function full(q, v) { return q.k === 'table' || q.k === 'match' ? keys(q).every(function (k) { return low(o(v)[k] === undefined ? '' : o(v)[k]) !== ''; }) : q.k === 'many' ? Array.isArray(v) && v.length > 0 : v !== undefined && low(v) !== ''; }
  function state(q) { var z = Q(); return full(q, z.c[q.it.id]) ? 'Complete' : z.see[q.it.id] ? 'Incomplete' : 'Unseen'; }
  function same(c, t) { return Math.abs(B.num(t) - c.a) <= (c.tol || 0) + 1e-9; }
  function right(q, v) {
    var it = q.it; if (!full(q, v)) return q.k === 'text' ? null : false;
    if (q.k === 'item' || q.k === 'one') return +v === it.a;
    if (q.k === 'num') return same(it, v);
    if (q.k === 'table') return B.cells(it).every(function (c) { return c.opts ? +v[c.id] === c.a : same(c, v[c.id]); });
    if (q.k === 'match') return it.pairs.every(function (p, i) { return v[i] === p[1]; });
    if (q.k === 'many') return v.length === it.right.length && it.right.every(function (r) { return v.indexOf(r) > -1; });
    return null;
  }
  function ask(it) { return it.q || it.label || it.lead || ''; }
  // ---- the end: first answers go to the page ----
  function file() {
    var s = S(), z = Q();
    L.forEach(function (q) {
      var id = q.it.id, v = z.c[id], ok = right(q, v), a; if (!full(q, v)) return;
      if (q.k === 'item') { a = s.ans[id] = o(s.ans[id]); if (a.first === undefined) a.first = ok; if (!a.sure) a.sure = 'quiz'; if (ok) a.done = true; else if (!a.done) { a.no = a.no || []; if (a.no.indexOf(+v) < 0) a.no.push(+v); } return; }
      if (q.k === 'text') { if (!low(s.v[id] || '')) s.v[id] = v; return; }   // finished when the student compares it
      if (s.first[id] === undefined) s.first[id] = ok; if (q.it.sure && !s.sure[id]) s.sure[id] = 'quiz';
      if (!ok || s.done[id]) return;
      if (q.k === 'one') s.v[id] = +v; else if (q.k === 'num') s.v[id] = v; else if (q.k === 'table') keys(q).forEach(function (k) { s.v[k] = v[k]; }); else if (q.k === 'match') s.v[id] = JSON.parse(JSON.stringify(v)); else s.v[id] = { on: v.slice() };
      s.done[id] = 1; delete s.v[id + '_r'];
    });
    z.end = Date.now(); z.score = tally(); save();
  }
  function tally() { var z = Q(), r = [0, 0]; L.forEach(function (q) { if (q.k === 'text') return; r[1]++; if (right(q, z.c[q.it.id])) r[0]++; }); return r; }
  // ---- the switch on the page ----
  var bar = document.createElement('div'); bar.className = 'qmode'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'How to do the questions'); top.insertAdjacentElement('afterend', bar);
  function paintBar() {
    var z = o(S().v.quiz), t = z.end ? 'My last quiz: <b>' + o1(z.score) + '</b> right.' : z.on ? 'My quiz is saved at question ' + ((z.at | 0) + 1) + ' of ' + N + '.' : 'Full quiz: ' + N + ' questions with a clock, like an exam room.';
    var h = '<button type="button" aria-pressed="true" data-qm="one">One at a time</button><button type="button" aria-pressed="false" data-qm="all">' + (z.end ? 'Full quiz: see my score' : z.on ? 'Go on with my full quiz' : 'Full quiz') + '</button><span>' + t + '</span>';
    if (bar.innerHTML !== h && bar.getAttribute('data-h') !== h) { bar.innerHTML = h; bar.setAttribute('data-h', h); }
    bar.hidden = !!S().prac;
  }
  function o1(r) { return Array.isArray(r) ? r[0] + ' of ' + r[1] : ''; }
  bar.onclick = function (e) { var b = e.target.closest('[data-qm]'); if (b && b.getAttribute('data-qm') === 'all') enter(); };
  new MutationObserver(paintBar).observe(document.getElementById('stage'), { childList: true }); paintBar();
  // ---- the room ----
  function enter() {
    var z = o(S().v.quiz); left = typeof z.left === 'number' ? z.left : FULL; timeUp = false; noClock = !!z.noClock; only = null; nav = false; hl = {}; view = z.end ? 'score' : z.on ? 'q' : 'intro';
    room = document.createElement('dialog'); room.id = 'room'; room.setAttribute('aria-label', 'Full quiz'); main.appendChild(room);
    room.addEventListener('cancel', function (e) { e.preventDefault(); if (nav) { nav = false; paint(); } });
    room.addEventListener('close', function () { clearInterval(tick); if (o(S().v.quiz).on) save(); room.remove(); room = null; document.body.style.overflow = ''; A.render(); bar.querySelector('[data-qm=all]').focus(); });
    room.addEventListener('click', click); room.addEventListener('input', input); room.addEventListener('mousedown', function (e) { if (e.target.closest('[data-hl]')) e.preventDefault(); });
    document.body.style.overflow = 'hidden'; room.showModal(); paint();
    tick = setInterval(function () {
      if (document.hidden || timeUp || noClock || !/^(q|review|sure)$/.test(view)) return;
      left = Math.max(0, left - 1); if (left % 20 === 0) save();
      var c = room.querySelector('.clock'); if (c && !hideClock) c.textContent = clock();
      if (!left) { timeUp = true; nav = false; view = 'time'; save(); paint(); }
    }, 1000);
  }
  function clock() { if (noClock) return 'No clock'; if (hideClock) return 'Show the clock'; var m = Math.floor(left / 60), s = Math.floor(left % 60); return 'Time Remaining ' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function head(sub) { return '<div class="rb"><b>Lab ' + esc(cfg.lab) + ' Quiz</b><div class="rt">' + (/^(q|review|sure)$/.test(view) ? '<button type="button" class="clock" data-clock title="Tap to hide or show the clock">' + clock() + '</button>' : '') + (view === 'q' ? '<div>' + (Q().at + 1) + ' of ' + N + '</div>' : '') + '</div></div>' + (sub || ''); }
  function foot(l, r) { return '<div class="rb ft"><div>' + l + '</div><div>' + r + '</div></div>'; }
  var LEAVE = '<button type="button" data-leave>Save<span class="hide"> and leave</span></button>';
  function choices(q) {
    var z = Q(), id = q.it.id, v = z.c[id], x = o(z.x[id]);
    return '<div role="radiogroup" aria-label="Choices">' + order(q).map(function (i, n) { var c = 'ABCDEFGH'[n]; return '<div class="op' + (x[i] ? ' x' : '') + '"><label><input type="radio" name="rq" value="' + i + '"' + (v !== undefined && +v === i ? ' checked' : '') + '><b>' + c + '.</b><span>' + rich(q.it.opts[i]) + '</span></label><button type="button" data-x="' + i + '" aria-pressed="' + !!x[i] + '" aria-label="Cross out ' + c + '" title="Cross out"><s>' + c + '</s></button></div>'; }).join('') + '</div>';
  }
  function pickOne(attrs, list, v) { return '<select ' + attrs + '><option value="">Choose…</option>' + list.map(function (x) { return '<option value="' + B.att(x[0]) + '"' + (v !== undefined && String(v) === String(x[0]) ? ' selected' : '') + '>' + esc(B.plain(x[1])) + '</option>'; }).join('') + '</select>'; }
  function field(q) {
    var it = q.it, v = Q().c[it.id], w = o(v);
    if (q.k === 'item' || q.k === 'one') return choices(q);
    if (q.k === 'text') return '<textarea data-txt aria-label="My answer" placeholder="Type your answer">' + esc(v || '') + '</textarea>';
    if (q.k === 'num') return '<div class="fld"><input type="text" inputmode="decimal" autocomplete="off" data-txt aria-label="My number" value="' + B.att(v || '') + '"><span>' + rich(it.unit || '') + '</span></div>';
    if (q.k === 'many') return it.many.map(function (l, i) { return '<div class="op"><label><input type="checkbox" data-many="' + i + '"' + ((v || []).indexOf(l) > -1 ? ' checked' : '') + '><b>' + 'ABCDEFGH'[i] + '.</b><span>' + rich(l) + '</span></label></div>'; }).join('');
    if (q.k === 'match') { var r = it.pairs.map(function (p) { return p[1]; }).concat(it.extra || []).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); return it.pairs.map(function (p, i) { return '<div class="fld"><b>' + rich(p[0]) + '</b>' + pickOne('data-cell="' + i + '" aria-label="' + B.att(B.plain(p[0])) + '"', r.map(function (x) { return [x, x]; }), w[i]) + '</div>'; }).join(''); }
    return '<table><thead><tr>' + it.cols.map(function (c) { return '<th scope="col">' + rich(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + it.rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { if (typeof c === 'string') return i ? '<td>' + rich(c) + '</td>' : '<th scope="row">' + rich(c) + '</th>'; if (!c.id) return '<th scope="row">' + rich(c.text || '') + '</th>'; var n = 'data-cell="' + c.id + '" aria-label="' + B.att(B.plain((r[0].text || r[0]) + ', ' + it.cols[i])) + '"'; return '<td>' + (c.opts ? pickOne(n, c.opts.map(function (x, k) { return [k, x]; }), w[c.id]) : '<input type="text" inputmode="decimal" autocomplete="off" ' + n + ' value="' + B.att(w[c.id] || '') + '">') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
  }
  function picOf(it) { return it.html && it.type !== 'grid' ? (typeof it.html === 'function' ? it.html({ S: S, pic: B.pic, rich: rich, esc: esc, val: function (id) { return S().v[id] || ''; } }) : it.html) : it.pic ? B.pic(it.pic, it.over) : ''; }
  function question() {
    var z = Q(), q = L[z.at], it = q.it, side = picOf(it) + (q.k === 'text' && it.quote ? B.quote(it.quote) : ''), body = '<div class="stem">' + (hl[it.id] || rich(ask(it))) + '</div>' + field(q); z.see[it.id] = 1; z.on = 1; save();
    return head('<div class="rb sub"><div><button type="button" data-hl>Highlight</button><span role="status" id="rSay">' + say + '</span></div><button type="button" data-flag aria-pressed="' + !!z.f[it.id] + '">⚑ ' + (z.f[it.id] ? 'Flagged' : 'Flag for Review') + '</button></div>') +
      '<div class="bd" tabindex="-1">' + (side ? '<div class="two"><div>' + side + '</div><div>' + body + '</div></div>' : '<div class="one">' + body + '</div>') + '</div>' + (nav ? '<div class="nv" role="group" aria-label="Navigation"><h2>Navigation</h2>' + list() + '<div class="btns"><button type="button" data-nav>Close</button></div></div>' : '') +
      foot(LEAVE, '<button type="button" data-go="-1"' + (z.at ? '' : ' disabled') + '>← <span class="hide">Previous</span></button><button type="button" data-nav aria-expanded="' + nav + '">Navigation</button><button type="button" data-go="1">Next →</button>');
  }
  function list(f) { var z = Q(); return '<table><thead><tr><th>Question</th><th>Status</th><th>Flagged</th></tr></thead><tbody>' + L.map(function (q, i) { return f && !f(q) ? '' : '<tr><td><button type="button" class="li" data-to="' + i + '">Question ' + (i + 1) + '</button></td><td class="' + (state(q) === 'Complete' ? '' : 'no') + '">' + state(q) + '</td><td>' + (z.f[q.it.id] ? '⚑ Yes' : '') + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function openOnes() { return L.filter(function (q) { return state(q) !== 'Complete'; }).length; }
  function flagged() { var z = Q(); return L.filter(function (q) { return z.f[q.it.id]; }).length; }
  var min = Math.ceil(FULL / 60);
  var VIEW = {
    intro: function () { return head() + '<div class="bd" tabindex="-1"><div class="one"><h2>Before you begin</h2><ul><li><b>' + N + ' questions</b>' + (written ? ': ' + (N - written) + ' to choose or fill in, ' + written + ' to write' : '') + '.</li><li><b>' + min + ' minutes.</b> Tap the clock to hide it.</li><li><b>No hints.</b> You see the answers at the end.</li><li>Not sure? Tap <b>Flag for Review</b> and move on.</li><li>Tap a crossed letter to cross out a choice.</li><li>You can stop any time. Your quiz is saved, and the clock waits.</li></ul><p>Close your manual.</p><div class="btns"><button type="button" class="go" data-start>Start the quiz</button><button type="button" data-start="free">Start without a clock</button></div></div></div>' + foot('<button type="button" data-leave>← Back to the page</button>', ''); },
    q: question,
    review: function () { var n = openOnes(), f = flagged(); return head() + '<div class="bd" tabindex="-1"><div class="one"><h2>Section Review</h2><p>' + (n ? '<b>' + n + '</b> not complete. ' : 'Every question is complete. ') + (f ? '<b>' + f + '</b> flagged.' : '') + '</p>' + list() + '</div></div>' + foot(LEAVE, (n ? '<button type="button" data-rev="open"><span class="hide">Review </span>Incomplete</button>' : '') + (f ? '<button type="button" data-rev="flag"><span class="hide">Review </span>Flagged</button>' : '') + '<button type="button" data-end>End Quiz</button>'); },
    sure: function () { var n = openOnes(); return head() + '<div class="bd" tabindex="-1"><div class="one"><h2>End the quiz?</h2><p>' + (n ? '<b>' + n + (n > 1 ? ' questions are' : ' question is') + ' not complete.</b> An empty question counts as a miss.' : 'Every question is complete.') + '</p><p>You cannot change your answers after this.</p><div class="btns"><button type="button" class="go" data-end="yes">Yes, show my score</button><button type="button" data-back>No, go back</button></div></div></div>' + foot(LEAVE, ''); },
    time: function () { return head() + '<div class="bd" tabindex="-1"><div class="one"><h2>Time is up</h2><p>You have two choices.</p><div class="btns"><button type="button" class="go" data-end="yes">Show my score</button><button type="button" data-more>Keep working without the clock</button></div></div></div>' + foot(LEAVE, ''); },
    score: score
  };
  function told(q, v) {
    var it = q.it; if (!full(q, v) && !(q.k === 'table' || q.k === 'match')) return '(no answer)';
    if (q.k === 'item' || q.k === 'one') return rich(it.opts[+v]); if (q.k === 'num' || q.k === 'text') return esc(v) + (it.unit ? ' ' + rich(it.unit) : ''); if (q.k === 'many') return v.map(rich).join(', ');
    return '';
  }
  function truth(q) {
    var it = q.it, w = o(Q().c[it.id]); if (q.k === 'item' || q.k === 'one') return rich(it.opts[it.a]); if (q.k === 'num') return it.a + ' ' + rich(it.unit || ''); if (q.k === 'many') return it.right.map(rich).join(', ');
    var rows = q.k === 'match' ? it.pairs.map(function (p, i) { return [p[0], w[i] || '', p[1], w[i] === p[1]]; }) : B.cells(it).map(function (c) { var t = w[c.id]; return [(c.row || '') + (it.cols.length > 2 ? ', ' + c.col : ''), t === undefined || t === '' ? '' : c.opts ? c.opts[+t] : t, c.opts ? c.opts[c.a] : c.a, t !== undefined && t !== '' && (c.opts ? +t === c.a : same(c, t))]; });
    return '<table><thead><tr><th></th><th>Mine</th><th>Right answer</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + rich(r[0]) + '</td><td class="' + (r[3] ? 'ok' : 'no') + '">' + (r[3] ? '✓ ' : '✗ ') + (r[1] === '' ? '(empty)' : rich(r[1])) + '</td><td>' + rich(r[2]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  // the model answer of a written question comes from the database, once something was written
  var shut = {};
  function model(it, v, wrote) {
    var k = BKey.html(it.key);
    if (k) return '<div><b>Compare it with:</b> ' + k + '</div>';
    if (!wrote) return '<p>Write an answer to see the model answer.</p>';
    if (shut[it.id]) return '<p class="no">' + shut[it.id] + '</p>';
    BKey.open(it.key, v).then(again, function (e) { shut[it.id] = e.message; again(); });
    return '<p>Opening the model answer…</p>';
  }
  function again() { if (room && view === 'score') paint(true); }
  function why(it) { return (it.x ? '<p>' + rich(it.x) + '</p>' : '') + (it.quote ? B.quote(it.quote) : '') + (it.note ? '<p>' + rich(it.note) + '</p>' : ''); }
  function score() {
    var z = Q(), r = tally(), miss = '', good = '', wr = '', by = {}, ng = 0;
    L.forEach(function (q, i) {
      var it = q.it, v = z.c[it.id], ok = right(q, v), h = '<p><b>' + (i + 1) + '.</b> ' + rich(ask(it)) + '</p>', rate;
      if (q.k === 'text') {
        rate = S().v[it.id + '_r']; h += '<p>Mine: <b>' + told(q, v) + '</b></p>' + (it.key ? model(it, v, full(q, v)) : '');
        if (full(q, v)) h += '<p>Does yours say the same thing?</p><div class="btns">' + ['Same idea', 'Not yet'].map(function (t) { return '<button type="button" data-rate="' + it.id + '|' + t + '"' + (rate === t ? ' class="go" aria-pressed="true"' : ' aria-pressed="false"') + '>' + (t === 'Not yet' ? 'Not yet, show me again later' : t) + '</button>'; }).join('') + '</div>';
        wr += '<div class="rs">' + h + '</div>'; return;
      }
      by[q.st] = by[q.st] || [0, 0]; by[q.st][1]++; if (ok) by[q.st][0]++;
      var grid = q.k === 'table' || q.k === 'match';
      if (ok) { ng++; good += '<div class="rs good">' + h + '<p class="ok">✓ ' + (grid ? 'All right' : told(q, v)) + '</p>' + why(it) + '</div>'; }
      else miss += '<div class="rs bad">' + h + (grid ? truth(q) : '<p class="no">✗ Mine: ' + told(q, v) + '</p><p class="ok">✓ Right answer: ' + truth(q) + '</p>') + why(it) + '</div>';
    });
    return head() + '<div class="bd" tabindex="-1"><h2>My score</h2><p class="big">' + r[0] + ' of ' + r[1] + ' right</p><p>' + Object.keys(by).map(function (k) { return rich(k) + ': <b>' + by[k][0] + ' of ' + by[k][1] + '</b>'; }).join(' &nbsp;·&nbsp; ') + '</p>' +
      (miss ? '<h3>Look at these again</h3><div class="rl">' + miss + '</div>' : '<p class="ok">No misses.</p>') + (wr ? '<h3>What I wrote</h3><div class="rl">' + wr + '</div>' : '') + (good ? '<details><summary>What I got right (' + ng + ')</summary><div class="rl">' + good + '</div></details>' : '') +
      (rest.length ? '<h3>Still to do on “One at a time”</h3><p>These need a drawing, a picture or longer notes: ' + rest.map(function (x) { return '<b>' + rich(x[1].lead) + '</b>'; }).join(', ') + '.</p>' : '') +
      '<div class="btns"><button type="button" class="go" data-leave>Back to the questions</button><button type="button" data-again>Take the quiz again</button>' + (cfg.next ? '<a href="' + cfg.next + '">Next: My Sheet</a>' : '') + '</div></div>' + foot('<button type="button" data-leave>← Back to the questions</button>', '');
  }
  function paint(keep) {
    if (!room) return; var bd = room.querySelector('.bd'), y = keep && bd ? bd.scrollTop : 0;
    room.innerHTML = VIEW[view](); say = ''; bd = room.querySelector('.bd'); bd.scrollTop = y; if (!keep) bd.focus({ preventScroll: true });
  }
  function put(v) { var z = Q(); z.c[L[z.at].it.id] = v; save(); }
  function input(e) {
    var t = e.target, z = Q(), q = L[z.at], v; if (view !== 'q') return;
    if (t.name === 'rq') { put(+t.value); var x = o(z.x[q.it.id]); if (x[t.value]) { delete x[t.value]; paint(true); } }
    else if (t.hasAttribute('data-txt')) put(t.value);
    else if (t.hasAttribute('data-cell')) { v = o(z.c[q.it.id]); if (t.value === '') delete v[t.getAttribute('data-cell')]; else v[t.getAttribute('data-cell')] = t.value; put(v); }
    else if (t.hasAttribute('data-many')) put([].filter.call(room.querySelectorAll('[data-many]'), function (c) { return c.checked; }).map(function (c) { return q.it.many[+c.getAttribute('data-many')]; }));
  }
  function mark() {
    var st = room.querySelector('.stem'), s = window.getSelection(), r = s && s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null;
    if (!r || !st.contains(r.commonAncestorContainer)) { room.querySelector('#rSay').textContent = 'Select words in the question first.'; return; }
    var m = document.createElement('mark'); try { m.appendChild(r.extractContents()); m.querySelectorAll('mark').forEach(function (x) { x.replaceWith.apply(x, x.childNodes); }); r.insertNode(m); } catch (e) { return; }
    s.removeAllRanges(); hl[L[Q().at].it.id] = st.innerHTML; room.querySelector('#rSay').textContent = '';
  }
  function go(i) { Q().at = i; view = 'q'; nav = false; save(); paint(); }
  function step(d) {   // with a review list (incomplete or flagged) Next goes through that list, then back to the review screen
    var z = Q(), i = z.at + d; while (only && i >= 0 && i < N && only.indexOf(i) < 0) i += d;
    if (i >= N || i < 0) { only = null; if (i < 0 && z.at === 0) return; view = 'review'; nav = false; paint(); return; } go(i);
  }
  function click(e) {
    var b = e.target.closest('button'), z, x, v; if (!b) { if (e.target.tagName === 'MARK' && e.target.closest('.stem')) { var st = e.target.closest('.stem'); e.target.replaceWith.apply(e.target, [].slice.call(e.target.childNodes)); hl[L[Q().at].it.id] = st.innerHTML; } return; }
    function has(a) { return b.hasAttribute('data-' + a); } function val(a) { return b.getAttribute('data-' + a); }
    if (has('leave')) { room.close(); return; }
    if (has('start')) { z = Q(); z.on = 1; noClock = val('start') === 'free'; if (noClock) z.noClock = 1; left = FULL; go(0); return; }
    if (has('clock')) { hideClock = !hideClock; b.textContent = clock(); return; }
    if (has('nav')) { nav = !nav; paint(true); if (nav) room.querySelector('.nv .li').focus(); return; }
    if (has('to')) { only = null; go(+val('to')); return; }
    if (has('go')) { step(+val('go')); return; }
    if (has('hl')) { mark(); return; }
    if (has('flag')) { z = Q(); x = L[z.at].it.id; if (z.f[x]) delete z.f[x]; else z.f[x] = 1; save(); b.setAttribute('aria-pressed', !!z.f[x]); b.textContent = '⚑ ' + (z.f[x] ? 'Flagged' : 'Flag for Review'); return; }
    if (has('x')) { z = Q(); x = L[z.at].it.id; v = z.x[x] = o(z.x[x]); if (v[val('x')]) delete v[val('x')]; else { v[val('x')] = 1; if (z.c[x] !== undefined && String(z.c[x]) === val('x')) delete z.c[x]; } save(); paint(true); room.querySelector('[data-x="' + val('x') + '"]').focus({ preventScroll: true }); return; }
    if (has('rev')) { z = Q(); only = []; L.forEach(function (q, i) { if (val('rev') === 'open' ? state(q) !== 'Complete' : z.f[q.it.id]) only.push(i); }); go(only[0]); return; }
    if (has('back')) { view = 'review'; paint(); return; }
    if (has('more')) { noClock = true; timeUp = false; Q().noClock = 1; view = 'q'; save(); paint(); return; }
    if (has('end')) { if (val('end') === 'yes') { file(); view = 'score'; } else view = 'sure'; paint(); return; }
    if (has('rate')) { v = val('rate').split('|'); x = S(); x.v[v[0] + '_r'] = v[1]; x.done[v[0]] = 1; A.save(); paint(true); return; }
    if (has('again')) { delete S().v.quiz; left = FULL; timeUp = noClock = false; hl = {}; only = null; view = 'intro'; A.save(); paint(); }
  }
};
})();

/* Think like a scientist: one new situation for each lab (step 5.6 of the study plan). think.html shows the list, think.html?lab=5 opens one.
 * The situations: student/think.json, checked by .claude-tools/test-think-rules.mjs. Nothing is saved and there is no score. */
(function () {
'use strict';
var app = document.getElementById('app'), D = null, x = null, i = 0, miss = [], done = {};
var SKILL = { know: 'Know the idea', judge: 'Judge the experiment', read: 'Read the data', reason: 'Reason with it' };
var STEP = [['question', 'The question'], ['hypothesis', 'The hypothesis'], ['method', 'The method', 'know'], ['groups', 'The two groups', 'judge'], ['data', 'The numbers', 'read'], ['result', 'The result', 'reason'], ['weak', 'One weakness'], ['last', '']];
function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function put(h, f) { app.innerHTML = h; fit(); app.querySelectorAll('details').forEach(function (d) { d.ontoggle = fit; }); app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { f[b.dataset.go](b); }; }); }
// large letters: a table that is wider than its card shows its rows under each other
function fit() { app.querySelectorAll('.la-tab').forEach(function (t) { t.classList.remove('th-under'); if (t.getClientRects().length && t.getBoundingClientRect().right > t.closest('.la-c').getBoundingClientRect().right - 8) t.classList.add('th-under'); }); }
window.addEventListener('resize', fit);
function top() { window.scrollTo(0, 0); var h = app.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); el('live').textContent = h.textContent; } }
function btn(k, t, c, a) { return '<button type="button" class="la-b ' + (c || '') + '" data-go="' + k + '"' + (a || '') + '>' + t + '</button>'; }
function mixed(l) { var a = l.slice(), n, j, t; for (n = a.length - 1; n > 0; n--) { j = Math.floor(Math.random() * (n + 1)); t = a[n]; a[n] = a[j]; a[j] = t; } return a; }
function lines(l) { return '<ul class="la-l">' + l.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
function link(s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>'; }
function from(q) {   // where an answer comes from: pages of the lab manual, and the numbers of the sources on the last screen
  var a = []; if (q.pages.length) a.push('Lab manual p. ' + q.pages.join(', ')); if (q.src.length) a.push((q.src.length > 1 ? 'Sources ' : 'Source ') + q.src.map(function (n) { return n + 1; }).join(', ') + ', at the end');
  return '<span class="la-pg">' + (a.length ? esc(a.join('. ')) : 'From the numbers above') + '</span>';
}
function label(l) { return l.mcat ? 'Optional: thinking for the MCAT' : 'Optional: think like a scientist'; }

// ---- the numbers: bars, a table or two lines ----
function numbers(d) {
  var h = '<div class="la-box th-num"><b>' + esc(d.name) + '</b>', W = 280, X = function (n) { return 46 + n * 68; }, Y = function (v) { return 154 - v / d.max * 128; };
  if (d.kind === 'bars') h += '<ul class="th-bars">' + d.rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + r[1] + (d.unit === '%' ? '%' : d.unit ? ' ' + esc(d.unit) : '') + '</b><i><b style="width:' + r[1] / d.max * 100 + '%"></b></i></li>'; }).join('') + '</ul>';
  if (d.kind === 'table') h += '<table class="la-tab" aria-label="' + esc(d.name) + '"><thead><tr>' + d.head.map(function (t) { return '<th scope="col">' + esc(t).replace(/ (?=cm|°C)/, '\u00a0') + '</th>'; }).join('') + '</tr></thead><tbody>' + d.rows.map(function (r) { return '<tr>' + r.map(function (c, n) { return n ? '<td data-h="' + esc(d.head[n]) + '">' + esc(typeof c === 'number' && d.rows.some(function (q) { return q[n] % 1; }) ? c.toFixed(1) : c) + '</td>' : '<th scope="row">' + esc(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  if (d.kind === 'line') h += '<div class="th-key">' + d.rows.map(function (r, n) { return '<span><svg width="34" height="12" aria-hidden="true"><path d="M0 6H34" stroke="' + INK[n] + '" stroke-width="4"' + (n ? ' stroke-dasharray="8 5"' : '') + '/></svg>' + esc(r[0]) + '</span>'; }).join('') + '</div>' +
    '<svg class="th-line" viewBox="0 0 ' + W + ' 202" role="img" aria-label="' + esc(d.name + '. ' + d.rows.map(function (r) { return r[0] + ': ' + r[1].map(function (v, n) { return d.xname.toLowerCase() + ' ' + d.x[n] + ', ' + v; }).join('; '); }).join('. ')) + '"><path d="M28 14V154H' + (W - 4) + '" fill="none" stroke="#000" stroke-width="2"/><text x="24" y="159" text-anchor="end">0</text>' +
    d.x.map(function (t, n) { return '<text x="' + X(n) + '" y="175" text-anchor="middle">' + esc(t) + '</text>'; }).join('') + '<text x="' + X(1.5) + '" y="196" text-anchor="middle">' + esc(d.xname) + '</text>' +
    d.rows.map(function (r, k) { return '<path d="M' + r[1].map(function (v, n) { return X(n) + ' ' + Y(v); }).join('L') + '" fill="none" stroke="' + INK[k] + '" stroke-width="4"' + (k ? ' stroke-dasharray="8 5"' : '') + '/>' + r[1].map(function (v, n) { var same = k && d.rows[0][1][n] === v; return '<circle cx="' + X(n) + '" cy="' + Y(v) + '" r="5" fill="' + INK[k] + '"/>' + (same ? '' : '<text x="' + (X(n) + (k ? 0 : 6)) + '" y="' + (Y(v) + (k ? 24 : -9)) + '" text-anchor="middle">' + v + '</text>'); }).join(''); }).join('') + '</svg>';
  return h + (d.after ? '<span>' + esc(d.after) + '</span>' : '') + '<span><b>' + esc(d.note) + '</b></span></div>';
}
var INK = ['#016836', '#1a5fb4'];

// ---- one piece of the study ----
function piece(k) {
  if (k === 'method') return lines(x.method);
  if (k === 'groups') { var g = x.grp || ['Control group', 'Test group']; return '<div class="la-two"><div class="la-box"><b>' + g[0] + '</b><p>' + esc(x.control) + '</p></div><div class="la-box on"><b>' + g[1] + '</b><p>' + esc(x.test) + '</p></div></div>'; }
  return k === 'data' ? numbers(x.data) : '<p>' + esc(x[k]) + '</p>';
}
function sofar(n) {   // what was read already, open on a wide screen
  if (!n) return '<section class="la-c"><h2>From your lab</h2><p>' + esc(x.lab_did) + '</p><p>' + pagesOf(x.labp) + '</p></section>';
  return '<section class="la-c"><details class="th-far"' + (window.matchMedia('(min-width: 760px)').matches ? ' open' : '') + '><summary>The study so far</summary><div>' + STEP.slice(0, n).map(function (s) { return '<b>' + s[1] + '</b>' + piece(s[0]); }).join('') + '</div></details></section>';
}
function pagesOf(l) { return '<span class="la-pg">Lab manual p. ' + l.join(', ') + '</span>'; }

function list() {
  x = null; history.replaceState(null, '', location.pathname);
  put('<section class="la-c la-now"><h2>Choose a lab</h2><p>Each one is a new situation, not from your lab manual.</p><p>You read a short study, one step at a time. You tap your answers.</p><p><b>Optional.</b> No score. Nothing is saved. Stop anytime.</p></section>' +
    '<div class="th-list">' + D.labs.map(function (l) { return btn('open', '<b>Lab ' + l.lab + ': ' + esc(l.title) + '</b><span>' + esc(l.question) + '</span>', '', ' data-lab="' + l.lab + '"'); }).join('') + '</div>' +
    '<section class="la-c"><div class="la-row"><a class="la-b" href="planner.html">Next: My Study Plan</a></div></section>', { open: function (b) { open(+b.dataset.lab); } }); top();
}
function open(n) {
  x = D.labs.filter(function (l) { return l.lab === n; })[0]; if (!x) return list(); i = 0; miss = []; done = {}; history.replaceState(null, '', '?lab=' + n);
  put('<section class="la-c la-now"><div class="la-row"><span class="th-tag">New situation</span><span>Lab ' + x.lab + '</span></div><h2>' + esc(x.title) + '</h2><p>' + esc(x.question) + '</p><p>You read a short study, one step at a time.</p><p>Eight short screens. No score. Stop anytime.</p><div class="la-row">' + btn('go', 'Start', 'la-go') + btn('list', 'All situations') + '</div></section>' +
    '<div class="la-two"><section class="la-c"><h2>From your lab</h2><p>' + esc(x.lab_did) + '</p><p>' + pagesOf(x.labp) + '</p></section>' +
    '<section class="la-c"><h2>' + label(x) + '</h2>' + (x.mcat ? '<p>It fits this ' + x.mcat.kind.toLowerCase() + ' of the official outline:</p><p><b>' + esc(x.mcat.topic) + '</b> (' + esc(x.mcat.where) + ')</p><p>This is not a practice exam.</p>' : '<p>It trains how to judge a study and read its numbers.</p>') + '</section></div>', { go: function () { step(0); }, list: list }); top();
}
function step(n) {
  i = n; var s = STEP[n], q = s[2] && x[s[2]], last = s[0] === 'last', old = q && done[s[2]];
  var h = '<div class="la-two"><section class="la-c la-now"><div class="la-bar"><b>' + (n + 1) + ' of ' + STEP.length + '</b>' + btn('back', 'Back') + btn('stop', 'Stop') + '</div>';
  if (last) h += '<h2>' + esc(x.last.q) + '</h2><p>Think first. Say your answer in your head, or out loud.</p><div id="cmp"><div class="la-row">' + btn('show', 'Show an answer to compare', 'la-go') + '</div></div>';
  else h += '<h2>' + s[1] + '</h2>' + piece(s[0]) + (q ? '<div class="th-ask"><p><b>' + SKILL[s[2]] + '</b></p><h3 id="q">' + esc(q.q) + '</h3><div class="la-o" role="group" aria-labelledby="q">' + mixed(q.opts.map(function (t, k) { return k; })).map(function (k) { return btn('pick', esc(q.opts[k]), '', ' data-i="' + k + '"'); }).join('') + '</div><div id="fb"></div></div>' : '<div class="la-row">' + btn('next', 'Next', 'la-go') + '</div>');
  put(h + '</section><div class="la-side">' + sofar(n) + '</div></div>', { stop: list, back: function () { if (n) step(n - 1); else open(x.lab); }, next: function () { step(n + 1); }, show: show, pick: function (b) { pick(q, s[2], +b.dataset.i); } });
  if (old != null) pick(q, s[2], old, true); top();
}
function mark(b, t) { b.insertAdjacentHTML('afterbegin', '<span class="la-sr">' + t + '</span>'); }   // a screen reader does not see the color or the border
function pick(q, k, c, again) {
  var right = c === q.a; done[k] = c; if (!again) { miss = miss.filter(function (m) { return m !== k; }); if (!right) miss.push(k); }
  app.querySelectorAll('[data-i]').forEach(function (b) { var n = +b.dataset.i; b.disabled = true; if (n === q.a) { b.classList.add('ok'); mark(b, 'The right answer: '); } else if (n === c) { b.classList.add('no'); mark(b, 'Your answer: '); } });
  el('fb').innerHTML = '<div class="la-fb"><p><b>' + (right ? 'Right.' : 'Not this one. The right answer is marked.') + '</b></p><p>' + esc(q.say) + '</p>' + from(q) + '<div class="la-row"><button type="button" class="la-b la-go" id="on">Next</button></div></div>';
  el('on').onclick = function () { step(i + 1); }; if (again) return; el('on').focus({ preventScroll: true }); el('on').scrollIntoView({ block: 'nearest' }); el('live').textContent = (right ? 'Right. ' : 'Not this one. The right answer: ' + q.opts[q.a] + '. ') + q.say;
}
function show() {
  var l = x.last; el('cmp').innerHTML = '<div class="la-fb"><p><b>An answer to compare</b></p>' + lines(l.answer) + '<p><b>A better test:</b> ' + esc(l.better) + '</p><p>' + esc(l.also) + '</p>' + from(l) + '<div class="la-row"><button type="button" class="la-b la-go" id="on">Next</button></div></div>';
  el('on').onclick = end; el('on').focus({ preventScroll: true }); el('cmp').scrollIntoView({ block: 'nearest' }); el('live').textContent = 'An answer to compare. ' + l.answer.join(' ');
}
function end() {
  var n = D.labs[D.labs.indexOf(x) + 1];
  put('<section class="la-c la-now"><h2>You judged a study</h2><p>You read it, checked its groups, read its numbers and found its limit.</p>' + (miss.length ? '<p><b>Read again:</b></p>' + lines(miss.map(function (k) { return x[k].q + ' ' + x[k].opts[x[k].a] + '. ' + x[k].say; })) : '') +
    '<div class="la-row">' + (n ? btn('on', 'Next: Lab ' + n.lab + ', ' + esc(n.title), 'la-go') : '') + '<a class="la-b' + (n ? '' : ' la-go') + '" href="planner.html">' + (n ? '' : 'Next: ') + 'My Study Plan</a>' + btn('again', 'Do it again') + btn('list', 'All situations') + '</div></section>' +
    '<section class="la-c"><h2>Where the facts come from</h2><ol class="th-src">' + x.sources.map(function (s, k) { return '<li><b>Source ' + (k + 1) + '.</b> ' + link(s) + '<p>' + esc(s.fact) + '</p></li>'; }).join('') + '<li>Your lab manual, p. ' + pagesUsed().join(', ') + '.</li>' + (x.mcat ? '<li>The ' + x.mcat.kind.toLowerCase() + ' “' + esc(x.mcat.topic) + '” (' + esc(x.mcat.where) + '): ' + link(D.aamc) + '</li>' : '') + '<li>The study itself: ' + esc(x.data.note) + '</li></ol></section>',
    { on: function () { open(n.lab); }, again: function () { open(x.lab); }, list: list }); top();
}
function pagesUsed() {
  var l = x.labp.slice(); ['know', 'judge', 'read', 'reason', 'last'].forEach(function (k) { x[k].pages.forEach(function (p) { if (l.indexOf(p) < 0) l.push(p); }); });
  return l.sort(function (a, b) { a = a.split('-'); b = b.split('-'); return a[0] - b[0] || a[1] - b[1]; });
}
function begin() { fetch('think.json?v=2').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { D = d; var n = +new URLSearchParams(location.search).get('lab'); if (n) open(n); else list(); })
  .catch(function () { put('<section class="la-c"><h2>This page did not load</h2><p>Check your internet, then load it again.</p><div class="la-row">' + btn('load', 'Load again', 'la-go') + '<a class="la-b" href="planner.html">My Study Plan</a></div></section>', { load: begin }); top(); }); }
begin();
})();

/* Lab 4 Post-Lab: Build a Protein. One chain from start to finish: join, grow, read, break, fold.
 * STEPS is the whole activity in order. The model is worked out from the step, so Undo and a reload are just "go to that step".
 * Saved: at = the step, miss = steps missed at least once, g = the two guesses, played = times finished. */
(function () {
'use strict';
var KEY = 'lab4.build.v1', $ = function (i) { return document.getElementById(i); }, S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ } }
var NAME = ['glycine', 'alanine', 'valine', 'threonine'], ROUND = ['Join', 'Grow', 'Read', 'Break', 'Fold'];
var OH = 'hydroxyl group (–OH)';

/* ---- taps: t = what was tapped { k: kind, i: which amino acid } ; answer '' = right, words = why not ---- */
function wantOH(n) { return function (t) {
  if (t.k === 'oh' && t.i === n) return '';
  if (t.k === 'oh') return 'That one does not face ' + NAME[n + 1] + '. Use the one on ' + NAME[n] + '.';
  if (t.k === 'r') return 'That is in an R group. The ' + OH + ' leaves from the carboxyl group.';
  if (t.k === 'o') return 'That oxygen stays. Look for –OH on the carboxyl group.';
  if (t.k === 'h1' || t.k === 'h2') return 'The –H comes next. Tap the –OH first.';
  return 'Look for –OH on the carboxyl group of ' + NAME[n] + '.';
}; }
function wantH(n) { return function (t) {
  if ((t.k === 'h1' || t.k === 'h2') && t.i === n) return '';
  if (t.k === 'h1' || t.k === 'h2') return 'Use the amino group of ' + NAME[n] + '. It faces the –OH.';
  if (t.k === 'ha') return 'That –H is on the alpha carbon. Use one on the amino group.';
  if (t.k === 'r') return 'That is an R group. The –H leaves from the amino group.';
  return 'Look for –H on the amino group (red N) of ' + NAME[n] + '.';
}; }
function wantEnd(t) { return t.i === 0 && /^(n|h1|h2)$/.test(t.k) ? '' : t.i === 3 && /^(c|o|oh)$/.test(t.k) ? 'That is the carboxyl end. Go to the other end.' : 'Look for the free amino group: N with two H.'; }
function wantBack(t) { return /^(n|ca|c|pb)$/.test(t.k) ? '' : t.k === 'r' ? 'That is a side chain. The backbone is what it is attached to.' : 'Tap N or C in the long line that repeats.'; }

var ALL = [0, 1, 2, 3], J2 = [0, 0, 1], J3 = [0, 1, 1], J4 = [1, 1, 1], J0 = [0, 0, 0];
function join(r, a, j, w) { return [
  { r: r, tap: wantOH(a), res: r ? ALL : [2, 3], look: [a, a + 1], j: j, w: w, q: 'Tap the ' + OH + ' that leaves', p: 'You are joining ' + NAME[a] + ' and ' + NAME[a + 1] + '.', yes: 'The –OH leaves from the carboxyl group.' },
  { r: r, tap: wantH(a + 1), sel: a, res: r ? ALL : [2, 3], look: [a, a + 1], j: j, w: w, q: 'Now tap the –H that leaves', p: 'It is on the amino group of ' + NAME[a + 1] + '.', yes: 'One water came out. The amino acids are joined.' }]; }
var STEPS = [].concat(
  join(0, 2, J0, 0),
  { r: 0, bond: 1, res: [2, 3], j: J2, w: 1, q: 'Tap the peptide bond', p: 'It joins the two amino acids.', yes: 'That is the peptide bond.' },
  { r: 0, end: 1, res: [2, 3], j: J2, w: 1, q: 'You made a dipeptide', p: 'Joining by taking out water is a <b>dehydration reaction</b>.' },
  { r: 1, guess: 1, id: 'grow', res: ALL, j: J2, w: 1, q: 'You will make a chain of four. How many waters will come out in all?', p: 'Guess first. One is out already.', o: ['2', '3', '4'], yes: 'You will see.' },
  join(1, 1, J2, 1), join(1, 0, J3, 2),
  { r: 1, res: ALL, j: J4, w: 3, q: 'How many waters came out in all?', p: 'Four amino acids are in the chain.', o: ['4', '2', '3'], a: 2, no: 'Count the waters above the model. Each peptide bond let one go.', yes: function () { return (S.g && S.g.grow === '3' ? 'You guessed 3, and it is 3.' : 'It is 3.') + ' Four amino acids have three bonds between them.'; } },
  { r: 1, end: 1, res: ALL, j: J4, w: 3, q: 'You made a polypeptide', p: 'One or more polypeptides form a protein.' },
  { r: 2, tap: wantEnd, res: ALL, j: J4, q: 'Tap the amino end', p: 'It is one end of the chain.', yes: 'The amino end has the free amino group.' },
  { r: 2, tap: wantBack, res: ALL, j: J4, q: 'Tap the backbone', p: 'It repeats: N, C, C, then N, C, C again.', yes: 'The side chains are attached to the backbone.' },
  { r: 2, sides: 1, res: ALL, j: J4, q: 'Tap all four side chains', p: 'Another name for a side chain is an R group.', yes: 'The side chains are what make each amino acid different.' },
  { r: 2, order: 1, res: ALL, j: J4, q: 'Tap the amino acids in order, 1 to 4', p: 'Start at the amino end.', yes: 'Glycine, alanine, valine, threonine.' },
  { r: 2, res: ALL, j: J4, num: 1, q: 'This order is the…', o: ['quaternary structure', 'primary structure', 'active site'], a: 1, no: 'It is the first level.', yes: 'Primary structure is the unique sequence of the amino acids.' },
  { r: 2, end: 1, res: ALL, j: J4, num: 1, q: 'You can read a chain', p: 'Start at the amino end. Read the side chains in order.' },
  { r: 3, guess: 1, id: 'split', res: ALL, j: J4, q: 'You will split the chain into four. How many waters must go in?', p: 'Guess first.', o: ['4', '3', '1'], yes: 'You will see.' },
  { r: 3, cut: 1, res: ALL, j: J4, q: 'Tap each peptide bond to split it', p: 'One water goes into each bond.', yes: 'All three bonds are split.' },
  { r: 3, res: ALL, j: J0, w: 3, into: 1, q: 'How many waters went in?', o: ['3', '4', '1'], a: 0, no: 'Count the waters above the model. One went into each bond.', yes: function () { return (S.g && S.g.split === '3' ? 'You guessed 3, and it is 3.' : 'It is 3.') + ' One for each peptide bond.'; } },
  { r: 3, res: ALL, j: J0, w: 3, into: 1, q: 'Splitting a chain by adding water is…', o: ['dehydration', 'denaturation', 'hydrolysis'], a: 2, no: 'Hydro- means water. -lysis means split.', yes: 'Hydrolysis is the reverse of the dehydration reaction.' },
  { r: 3, end: 1, res: ALL, j: J0, w: 3, into: 1, q: 'You have four amino acids again', p: 'Water out joins them. Water in splits them.' },
  { r: 4, f: 'line', q: 'Which level is this?', p: 'Now a longer chain. One ball is one amino acid.', o: ['secondary', 'primary', 'tertiary', 'quaternary'], a: 1, no: 'Only the order of the amino acids shows here.', yes: 'Primary: the sequence of the amino acids.' },
  { r: 4, f: 'coil', q: 'The chain moved. Which level is this?', p: 'Look for a coil, and a stretch folded back beside itself.', o: ['secondary', 'tertiary', 'quaternary'], a: 0, no: 'Only stretches of the chain have changed. It is the next level after primary.', yes: 'Secondary: stretches of the chain coil or fold.' },
  { r: 4, f: 'fold', q: 'It moved again. Which level is this?', p: 'Look at the shape of the whole chain.', o: ['quaternary', 'tertiary', 'secondary'], a: 1, no: 'This is still one chain. Its whole shape has changed.', yes: 'Tertiary: the 3D shape of the whole chain.' },
  { r: 4, f: 'four', q: 'More came in. Which level is this?', p: 'Each color is one polypeptide chain.', o: ['tertiary', 'secondary', 'quaternary'], a: 2, no: 'Count the colors. There is more than one chain.', yes: 'Quaternary: more than one polypeptide chain.' },
  { r: 4, f: 'fold', q: 'This enzyme gets very hot. What will happen?', o: ['the balls come apart', 'it unfolds', 'nothing'], a: 1, no: 'Heat changes the shape. The peptide bonds stay.', yes: 'It unfolded. This is <b>denaturation</b>.' },
  { r: 4, f: 'loose', q: 'It unfolded. What was lost?', p: 'The same balls are here, in the same order.', o: ['its amino acids', 'its primary structure', 'its biological activity'], a: 2, no: 'The balls and their order did not change.', yes: 'A denatured protein is biologically inactive.' },
  { r: 4, f: 'loose', q: 'It cools down again. The enzyme activity is…', o: ['sometimes regained', 'always regained', 'never regained'], a: 0, no: 'The manual says this inactivation is sometimes reversible.', yes: 'Sometimes it folds back and works again.' },
  { r: 4, last: 1, f: 'fold' });
STEPS.forEach(function (s, i) { s.n = i; });
if (!(S.at >= 0 && S.at < STEPS.length)) S.at = 0;
S.miss = S.miss || {}; S.g = S.g || {};
var here = [], told = '', wrong = '';      // here = taps made inside this step (side chains, order, cuts)
function graded(s) { return !s.end && !s.last && !s.guess; }

function next(msg) { told = msg || ''; wrong = ''; here = []; S.at = Math.min(STEPS.length - 1, S.at + 1); if (STEPS[S.at].last) S.played = (S.played || 0) + 1; save(); paint(true); }
function yes(s) { next(typeof s.yes === 'function' ? s.yes() : s.yes); }
function no(s, why) { if (graded(s) && !S.miss[s.n]) { S.miss[s.n] = 1; save(); } wrong = why; paint(); }
function undo() { told = wrong = ''; if (here.length) here.pop(); else { S.at = Math.max(0, S.at - 1); here = []; save(); } paint(true); }
function restart() { S.at = 0; S.miss = {}; S.g = {}; here = []; told = wrong = ''; save(); paint(true); }

function paint(moved) {
  var s = STEPS[S.at], h = '';
  $('rounds').innerHTML = ROUND.map(function (r, i) { var d = i < s.r || s.last; return '<li class="' + (d ? 'done' : i === s.r ? 'now' : '') + '"' + (i === s.r && !s.last ? ' aria-current="step"' : '') + '><b>' + (d ? '✓' : i + 1) + '</b><span>' + r + '</span></li>'; }).join('');
  if (told) h += '<p class="msg ok">' + (/^You guessed \d\. /.test(told) ? '' : '✓ ') + told + '</p>';
  if (s.last) h += finish();
  else {
    h += '<h2 tabindex="-1">' + s.q + '</h2>' + (s.p ? '<p>' + s.p + '</p>' : '');
    if (s.sides) h += '<p><b>' + here.length + ' of 4</b></p>';
    if (s.cut) h += '<p><b>' + here.length + ' of 3</b></p>';
    if (s.order) h += '<p><b>' + (here.length ? here.map(function (i, k) { return (k + 1) + ' ' + NAME[i]; }).join(', ') : 'Which is 1?') + '</b></p>';
    if (s.o) h += '<div class="row">' + s.o.map(function (o, i) { return '<button type="button" class="opt" data-o="' + i + '">' + o + '</button>'; }).join('') + '</div>';
    if (s.end) h += '<div class="row"><button type="button" class="go" id="on">Round ' + (s.r + 2) + ': ' + ROUND[s.r + 1] + '</button></div>';
    if (wrong) h += '<p class="msg bad" role="alert">Not yet. ' + wrong + '</p>';
  }
  $('foot').innerHTML = S.at || here.length ? (s.last ? '' : '<button type="button" id="undo">Undo</button>') + '<button type="button" id="again">Start over</button>' : '';
  $('ask').innerHTML = h;
  $('ask').querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () {
    var i = +b.dataset.o; if (s.guess) { S.g[s.id] = s.o[i]; return next('You guessed ' + s.o[i] + '. ' + s.yes); }
    if (i === s.a) yes(s); else no(s, s.no);
  }; });
  if ($('on')) $('on').onclick = function () { next(); };
  if ($('undo')) $('undo').onclick = undo;
  if ($('again')) $('again').onclick = restart;
  var w = s.cut ? here.length : s.w || 0, into = s.cut || s.into;
  $('tray').innerHTML = w ? (into ? 'Water in:' : 'Water out:') + new Array(w + 1).join('<i>H₂O</i>') : '';
  $('kit').hidden = !!s.f;
  if (s.f) balls(s.f); else chain(s);
  if (moved && $('ask').querySelector('h2')) $('ask').querySelector('h2').focus({ preventScroll: true });
}
function finish() {
  var all = STEPS.filter(graded), bad = all.filter(function (s) { return S.miss[s.n]; }), rs = ROUND.filter(function (r, i) { return bad.some(function (s) { return s.r === i; }); });
  return '<h2 tabindex="-1">You built a protein</h2><p><b>' + (all.length - bad.length) + ' of ' + all.length + '</b> right on the first try.</p>' + (rs.length ? '<p>Try these rounds again: <b>' + rs.join(', ') + '</b>.</p>' : '<p>Nothing missed.</p>') + '<div class="row"><a class="btn" href="study.html">Next: Study</a></div>';
}

/* ---- the chain: a flat structural formula, R group below as in the manual. On a phone it runs top to bottom. ---- */
var NS = 'http://www.w3.org/2000/svg', svg = null, tall = null, G = [], COL = { N: ['#d3222a', '#fff'], C: ['#222', '#fff'], O: ['#1f6fdb', '#fff'], H: ['#fff', '#000'] };
var SIDE = [[['H', 'H', 1, 1.05]], [['CH₃', 'C', 1, 1.05]], [['CH', 'C', 1, 1.05], ['CH₃', 'C', .4, 2.02], ['CH₃', 'C', 1.6, 2.02]], [['CH', 'C', 1, 1.05], ['OH', 'O', .4, 2.02], ['CH₃', 'C', 1.6, 2.02]]];
var SPOT = { h1: [-.98, 0], n: [0, 0], h2: [0, -1], ca: [1, 0], ha: [1, -1], c: [2, 0], o: [2, -1.05], oh: [2.98, 0], r: [1, 1.5], pb: [2.75, 0] };
var SAY = { h1: 'hydrogen on the amino group', h2: 'hydrogen on the amino group', n: 'nitrogen of the amino group', ca: 'alpha carbon', ha: 'hydrogen on the alpha carbon', c: 'carbon of the carboxyl group', o: 'double-bonded oxygen', oh: 'hydroxyl group', r: 'side chain', pb: 'peptide bond after' };
function xy(x, y) { return tall ? [y, x] : [x, y]; }
function el(t, a, p) { var e = document.createElementNS(NS, t); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); if (p) p.appendChild(e); return e; }
function line(p, a, b, w, c) { a = xy(a[0], a[1]); b = xy(b[0], b[1]); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c || '#444', 'stroke-width': w || .1 }, p); }
function ball(p, t, c, x, y) { var q = xy(x, y), r = t.length > 1 ? .43 : c === 'H' ? .33 : .4; el('circle', { cx: q[0], cy: q[1], r: r, fill: COL[c][0], stroke: '#222', 'stroke-width': .04 }, p); el('text', { x: q[0], y: q[1], 'font-size': t.length > 2 ? .34 : .42, fill: COL[c][1] }, p).textContent = t; el('circle', { cx: q[0], cy: q[1], r: r + .1, 'class': 'ring' }, p); }
function spot(g, k, i) { var e = el('g', { 'class': 'tap', 'data-k': k, 'data-i': i, role: 'button', tabindex: 0, 'aria-label': SAY[k] + (k === 'pb' ? ' ' : ', ') + NAME[i] }, g); return e; }
function build() {
  svg = el('svg', { role: 'group', 'aria-label': 'The chain of amino acids' }); G = [];
  NAME.forEach(function (nm, i) {
    var g = el('g', { 'class': 'res' }, svg), a, b, e; G.push(g);
    e = spot(g, 'pb', i); line(e, [2.38, 0], [3.12, 0], .34, '#f2a900').setAttribute('class', 'pbl');
    a = el('g', { 'class': 'leave', 'data-l': 'h1' }, g); line(a, [-.7, 0], [-.3, 0]); b = el('g', { 'class': 'leave', 'data-l': 'oh' }, g); line(b, [2.3, 0], [2.7, 0]);
    line(g, [0, -.35], [0, -.75]); line(g, [.3, 0], [.7, 0]); line(g, [1.3, 0], [1.7, 0]); line(g, [1, -.3], [1, -.75]); line(g, [1.92, -.35], [1.92, -.75], .07); line(g, [2.08, -.35], [2.08, -.75], .07); line(g, [1, .3], [1, .7]);
    e = spot(g, 'r', i); var two = SIDE[i].length > 1, p = xy(two ? -.12 : .5, .56), q = xy(two ? 2.12 : 1.5, two ? 2.52 : 1.54);
    el('rect', { x: p[0], y: p[1], width: q[0] - p[0], height: q[1] - p[1], rx: .25, fill: '#ffe27a', 'class': 'rbox' }, e); line(e, [1, .56], [1, .8]);
    if (two) { line(e, [.85, 1.3], [.55, 1.75]); line(e, [1.15, 1.3], [1.45, 1.75]); } SIDE[i].forEach(function (s) { ball(e, s[0], s[1], s[2], s[3]); });
    [['h1', 'H', a], ['oh', 'OH', b], ['h2', 'H', g], ['n', 'N', g], ['ca', 'C', g], ['ha', 'H', g], ['c', 'C', g], ['o', 'O', g]].forEach(function (z) { ball(spot(z[2], z[0], i), z[1], z[1] === 'OH' ? 'O' : z[1], SPOT[z[0]][0], SPOT[z[0]][1]); });
    p = tall ? [2.75, 1] : [1, 2.95]; e = el('text', { x: p[0], y: p[1], 'font-size': .46, fill: '#000', 'class': 'nm' }, g); if (tall) e.style.textAnchor = 'start';
  });
  svg.addEventListener('click', function (e) { var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); hit(p); });
  svg.addEventListener('keydown', function (e) { var t = e.target.closest('.tap'); if (!t || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); act({ k: t.dataset.k, i: +t.dataset.i }); });
}
var now = null;      // { s, j, x } as drawn
function shown(i, k) { return now.s.res.indexOf(i) > -1 && !(k === 'oh' && now.j[i]) && !(k === 'h1' && i && now.j[i - 1]) && !(k === 'pb' && !now.j[i]); }
function hit(p) {      // the nearest thing to the finger, at most a fingertip away
  var u = svg.getScreenCTM().a, best = null, bd = Math.max(.6, 26 / u);
  now.s.res.forEach(function (i) { Object.keys(SPOT).forEach(function (k) {
    if (!shown(i, k)) return; if (k === 'pb' && !(now.s.bond || now.s.cut)) return;
    var x = (tall ? p.y : p.x) - now.x[i], y = tall ? p.x : p.y, d;
    if (k === 'r') { var two = SIDE[i].length > 1, a = two ? -.12 : .5, b = two ? 2.12 : 1.5; d = Math.hypot(Math.max(a - x, 0, x - b), Math.max(.56 - y, 0, y - (two ? 2.52 : 1.54))); }
    else d = Math.hypot(x - SPOT[k][0], y - SPOT[k][1]) - (k === 'pb' ? .35 : 0);
    if (d < bd) { bd = d; best = { k: k, i: i }; }
  }); });
  if (best) act(best);
}
function act(t) {
  var s = now.s, why;
  if (s.tap) { why = s.tap(t); return why ? no(s, why) : yes(s); }
  if (s.bond) return t.k === 'pb' ? yes(s) : no(s, 'It is the bond between the two amino acids, from C to N.');
  if (s.sides) { if (t.k !== 'r') return no(s, 'That is not a side chain. They are shaded yellow.'); if (here.indexOf(t.i) < 0) here.push(t.i); wrong = ''; return here.length === 4 ? yes(s) : paint(); }
  if (s.order) { if (here.indexOf(t.i) > -1) return; if (t.i !== here.length) return no(s, here.length ? 'Go along the chain from the amino end.' : 'Start at the amino end: N with two H.'); here.push(t.i); wrong = ''; return here.length === 4 ? yes(s) : paint(); }
  if (s.cut) { if (t.k !== 'pb') return no(s, 'Tap a peptide bond. They are gold.'); here.push(t.i); wrong = ''; return here.length === 3 ? yes(s) : paint(); }
}
function chain(s) {
  var t = window.innerWidth < 700; if (!svg || t !== tall) { tall = t; build(); }
  if ($('view').firstChild !== svg) { stop(); $('view').textContent = ''; $('view').appendChild(svg); }
  var j = s.j.slice(), x = [], at = 0; if (s.cut) here.forEach(function (i) { j[i] = 0; });
  s.res.forEach(function (i, n) { if (n) at += j[i - 1] ? 3.5 : 4.9; x[i] = at; }); now = { s: s, j: j, x: x };
  var taps = !!(s.tap || s.bond || s.sides || s.order || s.cut);
  G.forEach(function (g, i) {
    var on = s.res.indexOf(i) > -1, p = xy(x[i] || 0, 0); g.style.display = on ? '' : 'none'; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
    g.querySelectorAll('.leave').forEach(function (e) { e.classList.toggle('gone', on && !shown(i, e.dataset.l)); });
    g.querySelector('.pbl').style.opacity = shown(i, 'pb') ? 1 : 0;
    g.querySelectorAll('.tap').forEach(function (e) { var k = e.dataset.k; e.setAttribute('tabindex', taps && on && shown(i, k) && (k !== 'pb' || s.bond || s.cut) ? 0 : -1); });
    g.querySelector('[data-k="oh"] .ring').classList.toggle('on', s.sel === i);
    g.querySelector('.rbox').classList.toggle('glow', !!s.sides && here.indexOf(i) > -1);
    var k = s.num ? i : s.order ? here.indexOf(i) : -1; g.querySelector('.nm').textContent = (k > -1 ? (k + 1) + ' ' : '') + NAME[i];
  });
  var L = s.look && (tall || s.res.length > 3) && tall ? s.look : [s.res[0], s.res[s.res.length - 1]], a = x[L[0]] - 1.5, b = x[L[1]] + 3.55, lo = -1.6, hi = tall ? 5.3 : 3.35;
  svg.setAttribute('viewBox', tall ? [lo, a, hi - lo, b - a].join(' ') : [a, lo, b - a, hi - lo].join(' '));
}

/* ---- the longer chain: one ball is one amino acid. The same shapes as the Protein Folding page. ---- */
var N = 24, HUE = ['#f6c85f', '#6f95cf', '#5fae8b', '#b98bcb', '#e08a7d'], FOUR = ['#5b8bd0', '#e39a3b', '#4aa37c', '#a678c0'], CORNER = [[-2.5, 2.3, 1.2], [2.5, 2.3, -1.2], [-2.5, -2.3, -1.2], [2.5, -2.3, 1.2]];
function along(f, t0, t1) {
  var pts = [], len = [0], i, out = [], c = [0, 0, 0], j = 0; for (i = 0; i <= 900; i++) { pts.push(f(t0 + (t1 - t0) * i / 900)); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); }
  var k = .92 * (N - 1) / len[900]; for (i = 0; i < N; i++) { while (j < 900 && len[j] < len[900] * i / (N - 1)) j++; out.push(pts[j].map(function (v) { return v * k; })); }
  out.forEach(function (p) { for (i = 0; i < 3; i++) c[i] += p[i] / N; }); return out.map(function (p) { return p.map(function (v, i) { return v - c[i]; }); });
}
function mid(o) { var c = [0, 0, 0]; o.forEach(function (p) { p.forEach(function (v, i) { c[i] += v / o.length; }); }); return o.map(function (p) { return p.map(function (v, i) { return v - c[i]; }); }); }
var SHAPE = {
  line: function () { return along(function (t) { return [t, .25 * Math.sin(t * 3), 0]; }, 0, 21); },
  coil: function () { var o = [], i; for (i = 0; i < 13; i++) o.push([-6 + i * .5, 1.05 * Math.cos(i * 1.745), 1.05 * Math.sin(i * 1.745)]); for (i = 0; i < 5; i++) o.push([.9 + i * .92, .75, (i % 2 ? .22 : -.22)]); o.push([5.3, 0, 0]); for (i = 0; i < 5; i++) o.push([4.58 - i * .92, -.75, (i % 2 ? .22 : -.22)]); return mid(o); },
  fold: function () { return along(function (t) { return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -1.3 * Math.sin(3 * t)]; }, .35, 6); },
  loose: function () { return along(function (t) { return [1.5 * t, 1.5 * Math.sin(t * 1.3) + .8 * Math.sin(t * 2.9), Math.cos(t * 1.9)]; }, 0, 8); }
};
function balls4(n) { if (n !== 'four') return SHAPE[n]().map(function (p, i) { return { p: p, c: HUE[i * 7 % 5], o: 1 }; }); var f = SHAPE.fold(), o = []; CORNER.forEach(function (c, k) { f.forEach(function (p) { o.push({ p: p.map(function (v, i) { return v + c[i]; }), c: FOUR[k], o: 1 }); }); }); return o; }
var cv = null, cx, from = [], to = [], t0 = 0, raf = 0, name = '', size = [8, 8], calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function stop() { cancelAnimationFrame(raf); raf = 0; name = ''; from = to = []; }
function balls(n) {
  if (!cv) { cv = document.createElement('canvas'); cx = cv.getContext('2d'); cv.setAttribute('role', 'img'); }
  if ($('view').firstChild !== cv) { $('view').textContent = ''; $('view').appendChild(cv); }
  cv.setAttribute('aria-label', { line: 'A chain of balls in a row', coil: 'The chain with a coil and a stretch folded back beside itself', fold: 'The whole chain folded into a compact shape', four: 'Four folded chains together, each its own color', loose: 'The chain unfolded, the balls still joined in the same order' }[n]);
  if (n !== name) { from = to; to = balls4(n); name = n; t0 = performance.now(); size = [Math.max.apply(0, to.map(function (b) { return Math.hypot(b.p[0], b.p[2] * .5); })) + .8, Math.max.apply(0, to.map(function (b) { return Math.abs(b.p[1]); })) + 1.1]; }
  var w = $('view').clientWidth; cv.style.height = Math.round(Math.max(110, Math.min(w * size[1] / size[0], w < 600 ? 300 : 400))) + 'px';
  if (!raf) raf = requestAnimationFrame(frame);
}
var seen = [12, 4];
function frame(t) {
  var d = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, k = calm ? 1 : Math.min(1, (t - t0) / 1200), e = k * k * (3 - 2 * k), a = calm ? .3 : .45 * Math.sin(t / 1700), c = Math.cos(a), s = Math.sin(a);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  seen = seen.map(function (v, i) { return calm ? size[i] : v + (size[i] - v) * .08; });
  var u = Math.min(W / 2 / seen[0], H / 2 / seen[1], 46), P = to.map(function (b, i) { var o = from[i] || { p: b.p.map(function (v) { return v * 2.4; }) }, p = b.p.map(function (v, q) { return o.p[q] + (v - o.p[q]) * e; }); return { x: W / 2 + (p[0] * c + p[2] * s) * u, y: H / 2 - p[1] * u, z: p[2] * c - p[0] * s, c: b.c, i: i }; });
  cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H); var L = [];
  P.forEach(function (p, i) { L.push({ z: p.z, b: p }); if ((i + 1) % N) L.push({ z: Math.min(p.z, P[i + 1].z) - .01, l: [p, P[i + 1]] }); });
  L.sort(function (m, n) { return m.z - n.z; }).forEach(function (q) {
    if (q.l) { cx.beginPath(); cx.moveTo(q.l[0].x, q.l[0].y); cx.lineTo(q.l[1].x, q.l[1].y); cx.lineWidth = .3 * u; cx.strokeStyle = '#555'; cx.stroke(); return; }
    var r = .46 * u, g = cx.createRadialGradient(q.b.x - r * .35, q.b.y - r * .4, r * .1, q.b.x, q.b.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, q.b.c); g.addColorStop(1, q.b.c); cx.beginPath(); cx.arc(q.b.x, q.b.y, r, 0, 7); cx.fillStyle = g; cx.fill(); cx.lineWidth = 1; cx.strokeStyle = '#333'; cx.stroke();
  });
  raf = calm && k === 1 && document.visibilityState ? 0 : requestAnimationFrame(frame);
}
window.addEventListener('resize', function () { var s = STEPS[S.at]; if (s.f) balls(s.f); else chain(s); });
window.BuildProtein = { steps: STEPS, state: function () { return S; } };      // for the test
paint();
})();

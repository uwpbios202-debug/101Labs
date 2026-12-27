/* Lab 4 Post-Lab: Build a Protein. One chain from start to finish: join, grow, read, break, fold, denature.
 * STEPS is the whole activity in order. The model is worked out from the step, so Undo and a reload are just "go to that step".
 * Saved: at = the step, ok = steps answered, miss = steps missed at least once, tried = the ways to denature it that were opened, g = the two guesses, played = times finished. */
(function () {
'use strict';
var KEY = 'lab4.build.v1', $ = function (i) { return document.getElementById(i); }, S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ } }
var NAME = ['glycine', 'alanine', 'valine', 'threonine'], ROUND = ['Join', 'Grow', 'Read', 'Break', 'Fold', 'Denature'];
var WAYS = [   // name, id in protein-models.js, the kitchen
  ['Heat', 'heat', 'Cook an egg white: heat unfolds its proteins, and they tangle into a solid.'],
  ['Extreme pH', 'ph', 'Add lemon juice to milk: the acid changes the charges on the proteins, and they clump into curds.'],
  ['Detergent', 'soap', 'Wash a raw-meat cutting board: dish soap wedges into the proteins and pulls them apart.'],
  ['High Salt', 'salt', 'Cure jerky or fish: salt draws the water away, and the proteins pack tight and firm.']];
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
var BACK = ['n', 'ca', 'c'], LETTER = ['N', 'C', 'C'], PART = ['the nitrogen (N)', 'the alpha carbon (C)', 'the carbon of the carboxyl group (C)'];
function wantBack(t) {   // the backbone, atom by atom: N C C, four times
  var i = Math.floor(here.length / 3), k = here.length % 3; if (t.i === i && t.k === BACK[k]) return '';
  if (t.k === 'r') return 'That is a side chain. The backbone is what it is attached to.';
  if (/^(o|oh|h1|h2|ha)$/.test(t.k)) return 'The backbone is only N, C, C. Now tap ' + PART[k] + ' of ' + NAME[i] + '.';
  return (here.length ? 'Go along the chain, one atom at a time. ' : 'Start at the amino end. ') + 'Now tap ' + PART[k] + ' of ' + NAME[i] + '.';
}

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
  { r: 2, back: 1, res: ALL, j: J4, q: 'Tap the backbone, atom by atom', p: 'Start at the amino end: N, C, C. Then N, C, C again, to the end of the chain.', yes: 'N, C, C, four times. The side chains are attached to this backbone.' },
  { r: 2, sides: 1, res: ALL, j: J4, q: 'Tap all four side chains', p: 'Another name for a side chain is an R group.', yes: 'The side chains are what make each amino acid different.' },
  { r: 2, order: 1, res: ALL, j: J4, q: 'Tap the amino acids in order, 1 to 4', p: 'Start at the amino end.', yes: 'Glycine, alanine, valine, threonine.' },
  { r: 2, res: ALL, j: J4, num: 1, q: 'This order is the…', o: ['quaternary structure', 'primary structure', 'active site'], a: 1, no: 'It is the first level.', yes: 'Primary structure is the unique sequence of the amino acids.' },
  { r: 2, end: 1, res: ALL, j: J4, num: 1, q: 'You can read a chain', p: 'Start at the amino end. Read the side chains in order.' },
  { r: 3, guess: 1, id: 'split', res: ALL, j: J4, q: 'You will split the chain into four. How many waters must go in?', p: 'Guess first.', o: ['4', '3', '1'], yes: 'You will see.' },
  { r: 3, cut: 1, res: ALL, j: J4, q: 'Tap each peptide bond to split it', p: 'One water goes into each bond.', yes: 'All three bonds are split.' },
  { r: 3, res: ALL, j: J0, w: 3, into: 1, q: 'How many waters went in?', o: ['3', '4', '1'], a: 0, no: 'Count the waters above the model. One went into each bond.', yes: function () { return (S.g && S.g.split === '3' ? 'You guessed 3, and it is 3.' : 'It is 3.') + ' One for each peptide bond.'; } },
  { r: 3, res: ALL, j: J0, w: 3, into: 1, q: 'Splitting a chain by adding water is…', o: ['dehydration', 'denaturation', 'hydrolysis'], a: 2, no: 'Hydro- means water. -lysis means split.', yes: 'Hydrolysis is the reverse of the dehydration reaction.' },
  { r: 3, end: 1, res: ALL, j: J0, w: 3, into: 1, q: 'You have four amino acids again', p: 'Water out joins them. Water in splits them.' },
  { r: 4, f: ['fold', 2], q: 'Which level is this?', p: 'Now a longer chain, 14 amino acids. Tap <b>Next amino acid</b> to add them in order.', o: ['secondary', 'primary', 'tertiary', 'quaternary'], a: 1, no: 'Only the order of the amino acids shows here.', yes: 'Primary: the sequence of the amino acids.' },
  { r: 4, f: ['fold', 3], q: 'The backbone coiled. Which level is this?', p: 'This is an α helix. The green lines are hydrogen bonds. Move the slider under it.', o: ['secondary', 'tertiary', 'quaternary'], a: 0, no: 'Only a stretch of the backbone has changed. It is the next level after primary.', yes: 'Secondary: stretches of the backbone coil or fold.' },
  { r: 4, add: 1, f: ['fold', 4], q: 'This is secondary structure too. What holds the strands together?', p: 'This is a β pleated sheet. Follow the green lines.', o: ['peptide bonds', 'R groups', 'hydrogen bonds of the backbone'], a: 2, no: 'Look at what the green lines join: O of C=O and H of N–H. Both are in the backbone.', yes: 'Hydrogen bonds between C=O and N–H of the backbone hold the α helix and the β pleated sheet.' },
  { r: 4, add: 1, f: ['fold', 5], q: 'Now something else pulls the chain together. What?', p: 'The purple ribbon is the backbone.', o: ['R groups', 'the backbone', 'water'], a: 0, no: 'These parts stick out from the backbone.', yes: 'R groups attract each other, and the whole chain folds.' },
  { r: 4, f: ['fold', 6], q: 'One whole chain has folded. Which level is this?', p: 'Find the α helix and the β strands in it.', o: ['quaternary', 'tertiary', 'secondary'], a: 1, no: 'This is still one chain. Its whole shape has changed.', yes: 'Tertiary: the 3D shape of the whole chain.' },
  { r: 4, f: ['fold', 7], q: 'More chains came in. Which level is this?', p: 'Two are purple and two are blue.', o: ['tertiary', 'secondary', 'quaternary'], a: 2, no: 'Count the chains. There is more than one.', yes: 'Quaternary: more than one polypeptide chain.' },
  { r: 4, add: 2, end: 1, f: ['fold', 7], q: 'You folded a protein', p: 'Primary, secondary, tertiary, quaternary.' },
  { r: 5, add: 2, lab: 1, f: ['stress', 0], q: 'What makes a protein lose its shape?', p: 'Tap each one. Watch the four chains.', yes: '' },
  { r: 5, f: ['denature', 0], q: 'This enzyme gets very hot. What will happen?', p: 'One chain. Yellow is the amino end, purple is the carboxyl end.', o: ['the amino acids come apart', 'it unfolds', 'nothing'], a: 1, no: 'Heat changes the shape. The peptide bonds stay.', yes: 'It unfolded. This is <b>denaturation</b>.' },
  { r: 5, f: ['denature', 1], q: 'It unfolded. What was lost?', p: 'The same amino acids are here, in the same order.', o: ['its amino acids', 'its primary structure', 'its biological activity'], a: 2, no: 'The amino acids and their order did not change.', yes: 'A denatured protein is biologically inactive.' },
  { r: 5, f: ['denature', 1], q: 'It cools down again. The enzyme activity is…', o: ['sometimes regained', 'always regained', 'never regained'], a: 0, no: 'The manual says this inactivation is sometimes reversible.', yes: 'Sometimes it folds back and works again.' },
  { r: 5, last: 1, f: ['denature', 0] });
STEPS.forEach(function (s, i) { s.n = i; });
if ((S.v || 1) < 3) {   // steps were added twice on 12/24/2026: saved places move with them
  var OLD = STEPS.filter(function (s) { return !s.add || (S.v === 2 && s.add === 1); }), mv = {}; S.v = 3; if (S.at) S.at = (OLD[S.at] || { n: 0 }).n;
  Object.keys(S.miss || {}).forEach(function (k) { if (OLD[k]) mv[OLD[k].n] = 1; }); S.miss = mv;
}
if (!(S.at >= 0 && S.at < STEPS.length)) S.at = 0;
if (S.v < 4) { S.v = 4; S.ok = {}; STEPS.forEach(function (s) { if (s.n < S.at) S.ok[s.n] = 1; }); }   // before rounds could be skipped, everything behind you was answered
S.ok = S.ok || {};
S.miss = S.miss || {}; S.g = S.g || {}; S.tried = S.tried || [];
var way = '';      // the way that is on now
var here = [], told = '', wrong = '';      // here = taps made inside this step (side chains, order, cuts)
function graded(s) { return !s.end && !s.last && !s.guess && !s.lab; }

function roundDone(i) { return STEPS.every(function (s) { return s.r !== i || s.end || s.last || S.ok[s.n]; }); }
function jump(i, k) {   // straight to round i, step k of it
  var l = STEPS.filter(function (s) { return s.r === i && !s.last; }); if (!l.length) return;
  S.at = l[Math.max(0, Math.min(l.length - 1, k || 0))].n; here = []; told = wrong = ''; save(); paint(true);
}
function fromLink() {   // build.html#fold opens round 5, build.html#fold-3 its third step
  var m = /^#([a-z]+)(?:-(\d+))?$/.exec(location.hash), i = m ? ROUND.map(function (r) { return r.toLowerCase(); }).indexOf(m[1]) : -1; if (i < 0) return false;
  history.replaceState(null, '', location.pathname + location.search); jump(i, m[2] ? m[2] - 1 : 0); return true;
}
function next(msg) { if (!STEPS[S.at].end) S.ok[S.at] = 1; told = msg || ''; wrong = ''; here = []; S.at = Math.min(STEPS.length - 1, S.at + 1); if (STEPS[S.at].last && ROUND.every(function (x, i) { return roundDone(i); })) S.played = (S.played || 0) + 1; save(); paint(true); }
function yes(s) { next(typeof s.yes === 'function' ? s.yes() : s.yes); }
function no(s, why) { if (graded(s) && !S.miss[s.n]) { S.miss[s.n] = 1; save(); } wrong = why; paint(); }
function undo() { told = wrong = ''; if (here.length) here.pop(); else { S.at = Math.max(0, S.at - 1); here = []; save(); } paint(true); }
var gone = null;   // what "Start over" took, for Undo; only in memory
function unrestart() { if (!gone) return; Object.assign(S, JSON.parse(gone)); gone = null; here = []; told = wrong = ''; save(); paint(true); }
function restart() { gone = JSON.stringify(S); S.at = 0; S.miss = {}; S.ok = {}; S.g = {}; S.tried = []; here = []; told = wrong = ''; save(); paint(true); }

function paint(moved) {
  var s = STEPS[S.at], h = ''; if (!s.lab) way = '';
  $('rounds').innerHTML = ROUND.map(function (r, i) { var d = roundDone(i), n = i === s.r && !s.last; return '<li class="' + (d ? 'done' : '') + (n ? ' now' : '') + '"><button type="button" data-r="' + i + '"' + (n ? ' aria-current="step"' : '') + ' aria-label="Round ' + (i + 1) + ', ' + r + (d ? ', finished' : '') + '"><b>' + (d && !n ? '✓' : i + 1) + '</b><span>' + r + '</span></button></li>'; }).join('');
  $('rounds').querySelectorAll('button').forEach(function (b) { b.onclick = function () { jump(+b.dataset.r); }; });
  if (told) h += '<p class="msg ok">' + (/^You guessed \d\. /.test(told) ? '' : '✓ ') + told + '</p>';
  if (s.last) h += finish();
  else {
    h += '<h2 tabindex="-1">' + s.q + '</h2>' + (s.p ? '<p>' + s.p + '</p>' : '');
    if (s.back) h += '<p class="ncc" aria-label="' + here.length + ' of 12 atoms tapped">' + NAME.map(function (nm, i) { return '<span>' + LETTER.map(function (l, k) { var d = i * 3 + k; return '<b class="' + (l === 'N' ? 'n' : 'c') + (d < here.length ? ' in' : d === here.length ? ' due' : '') + '">' + l + '</b>'; }).join('') + '</span>'; }).join('') + '</p>';
    if (s.sides) h += '<p><b>' + here.length + ' of 4</b></p>';
    if (s.cut) h += '<p><b>' + here.length + ' of 3</b></p>';
    if (s.order) h += '<p><b>' + (here.length ? here.map(function (i, k) { return (k + 1) + ' ' + NAME[i]; }).join(', ') : 'Which is 1?') + '</b></p>';
    if (s.o) h += '<div class="row">' + s.o.map(function (o, i) { return '<button type="button" class="opt" data-o="' + i + '">' + o + '</button>'; }).join('') + '</div>';
    if (s.lab) {
      var W = WAYS.filter(function (w) { return w[1] === way; })[0], left = 4 - S.tried.length;
      h += '<div class="ways">' + WAYS.map(function (w) { return '<button type="button" class="way" data-w="' + w[1] + '" aria-pressed="' + (w[1] === way) + '">' + w[0] + (S.tried.indexOf(w[1]) > -1 ? ' <span aria-label="seen">✓</span>' : '') + '</button>'; }).join('') + '</div><p class="kitchen">' + (W ? W[2] : 'The protein is intact. Four chains hold together in one working shape.') + '</p>';
      h += '<div class="row"><button type="button" id="reset"' + (way ? '' : ' disabled') + '>Reset Protein</button>' + (left ? '<span class="left">' + S.tried.length + ' of 4 seen</span>' : '<button type="button" class="go" id="on">Go on</button>') + '</div>';
    }
    if (s.end) h += '<div class="row"><button type="button" class="go" id="on">Round ' + (s.r + 2) + ': ' + ROUND[s.r + 1] + '</button></div>';
    if (wrong) h += '<p class="msg bad" role="alert">Not yet. ' + wrong + '</p>';
  }
  $('foot').innerHTML = S.at || here.length ? (s.last ? '' : '<button type="button" id="undo">Undo</button>') + '<button type="button" id="again">Start over</button>' : '';
  if (gone && !S.at && !here.length) $('foot').innerHTML = '<button type="button" id="unrestart">↶ Undo start over</button>';
  if ($('unrestart')) $('unrestart').onclick = unrestart;
  $('ask').innerHTML = h;
  $('ask').querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () {
    var i = +b.dataset.o; if (s.guess) { S.g[s.id] = s.o[i]; return next('You guessed ' + s.o[i] + '. ' + s.yes); }
    if (i === s.a) yes(s); else no(s, s.no);
  }; });
  $('ask').querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { var k = b.dataset.w; told = ''; way = way === k ? '' : k; if (S.tried.indexOf(k) < 0) { S.tried.push(k); save(); } paint(); $('ask').querySelector('[data-w="' + k + '"]').focus({ preventScroll: true }); }; });
  if ($('reset')) $('reset').onclick = function () { told = ''; way = ''; paint(); };
  if ($('on')) $('on').onclick = function () { next(); };
  if ($('undo')) $('undo').onclick = undo;
  if ($('again')) $('again').onclick = restart;
  var w = s.cut ? here.length : s.w || 0, into = s.cut || s.into;
  $('tray').innerHTML = w ? (into ? 'Water in:' : 'Water out:') + new Array(w + 1).join('<i>H₂O</i>') : '';
  $('kit').hidden = !!s.f;
  if (s.f) model(s.f); else chain(s);
  if (moved && $('ask').querySelector('h2')) $('ask').querySelector('h2').focus({ preventScroll: true });
}
function finish() {
  var all = STEPS.filter(graded), right = all.filter(function (s) { return S.ok[s.n] && !S.miss[s.n]; }).length, bad = all.filter(function (s) { return S.miss[s.n]; });
  var open = ROUND.filter(function (r, i) { return !roundDone(i); }), rs = ROUND.filter(function (r, i) { return roundDone(i) && bad.some(function (s) { return s.r === i; }); });
  return '<h2 tabindex="-1">' + (open.length ? 'You reached the end' : 'You built a protein') + '</h2><p><b>' + right + ' of ' + all.length + '</b> right on the first try.</p>' + (open.length ? '<p>Not finished yet: <b>' + open.join(', ') + '</b>. Tap a round at the top.</p>' : '') + (rs.length ? '<p>Try these rounds again: <b>' + rs.join(', ') + '</b>.</p>' : open.length ? '' : '<p>Nothing missed.</p>') + '<div class="row"><a class="btn" href="study.html">Next: Study</a></div>';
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
  if (s.back) { why = wantBack(t); if (why) return no(s, why); here.push(t.i + t.k); wrong = ''; return here.length === 12 ? yes(s) : paint(); }
  if (s.sides) { if (t.k !== 'r') return no(s, 'That is not a side chain. They are shaded yellow.'); if (here.indexOf(t.i) < 0) here.push(t.i); wrong = ''; return here.length === 4 ? yes(s) : paint(); }
  if (s.order) { if (here.indexOf(t.i) > -1) return; if (t.i !== here.length) return no(s, here.length ? 'Go along the chain from the amino end.' : 'Start at the amino end: N with two H.'); here.push(t.i); wrong = ''; return here.length === 4 ? yes(s) : paint(); }
  if (s.cut) { if (t.k !== 'pb') return no(s, 'Tap a peptide bond. They are gold.'); here.push(t.i); wrong = ''; return here.length === 3 ? yes(s) : paint(); }
}
function chain(s) {
  var t = window.innerWidth < 700; if (!svg || t !== tall) { tall = t; build(); }
  if ($('view').firstChild !== svg) { $('view').textContent = ''; $('view').appendChild(svg); }
  var j = s.j.slice(), x = [], at = 0; if (s.cut) here.forEach(function (i) { j[i] = 0; });
  s.res.forEach(function (i, n) { if (n) at += j[i - 1] ? 3.5 : 4.9; x[i] = at; }); now = { s: s, j: j, x: x };
  var taps = !!(s.tap || s.back || s.bond || s.sides || s.order || s.cut);
  G.forEach(function (g, i) {
    var on = s.res.indexOf(i) > -1, p = xy(x[i] || 0, 0); g.style.display = on ? '' : 'none'; g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
    g.querySelectorAll('.leave').forEach(function (e) { e.classList.toggle('gone', on && !shown(i, e.dataset.l)); });
    g.querySelector('.pbl').style.opacity = shown(i, 'pb') ? 1 : 0;
    g.querySelectorAll('.tap').forEach(function (e) { var k = e.dataset.k; e.setAttribute('tabindex', taps && on && shown(i, k) && (k !== 'pb' || s.bond || s.cut) ? 0 : -1); });
    g.querySelector('[data-k="oh"] .ring').classList.toggle('on', s.sel === i);
    BACK.forEach(function (k) { g.querySelector('[data-k="' + k + '"] .ring').classList.toggle('on', !!s.back && here.indexOf(i + k) > -1); });
    g.querySelector('.rbox').classList.toggle('glow', !!s.sides && here.indexOf(i) > -1);
    var k = s.num ? i : s.order ? here.indexOf(i) : -1; g.querySelector('.nm').textContent = (k > -1 ? (k + 1) + ' ' : '') + NAME[i];
  });
  var L = s.look && (tall || s.res.length > 3) && tall ? s.look : [s.res[0], s.res[s.res.length - 1]], a = x[L[0]] - 1.5, b = x[L[1]] + 3.55, lo = -1.6, hi = tall ? 5.3 : 3.35;
  svg.setAttribute('viewBox', tall ? [lo, a, hi - lo, b - a].join(' ') : [a, lo, b - a, hi - lo].join(' '));
}

/* ---- the longer chain: the same 3D models as the Protein Folding page (../protein-models.js) ---- */
var mols = {};
function model(f) {
  if (!window.ProteinModel) return; var m = mols[f[0]] || (mols[f[0]] = ProteinModel(f[0]));
  if ($('view').firstChild !== m.el) { $('view').textContent = ''; $('view').appendChild(m.el); }
  if (m.cur() !== f[1]) m.show(f[1], m.cur() < 0);
  if (m.stress && f[0] === 'stress') m.stress(way);
  m.el.firstChild.setAttribute('aria-label', way ? { heat: 'The four chains shake, uncoil and tangle together', ph: 'The charges disappear. The four chains unfold in part and clump together', soap: 'Detergent wedges in and the four chains come apart', salt: 'The water around the protein leaves and the four chains pack tight' }[way] : { stress0: 'The intact protein, four chains', fold2: 'A chain of 14 amino acids with their names, in a row', fold3: 'The backbone coiled into a helix, with hydrogen bonds in green', fold4: 'Three strands of the backbone side by side, with hydrogen bonds in green between them', fold5: 'A ribbon folded back on itself. Pairs of side groups hold it: hydrogen bond, hydrophobic, disulfide bridge, ionic bond', fold6: 'One whole chain folded, drawn as a ribbon', fold7: 'Four folded chains together, two purple and two blue', denature0: 'One enzyme, folded', denature1: 'The same chain, unfolded' }[f[0] + f[1]] + '. Drag to turn it.');
  window.__mol = m;   // for the test
}
window.addEventListener('resize', function () { var s = STEPS[S.at]; if (!s.f) chain(s); });
window.BuildProtein = { steps: STEPS, state: function () { return S; } };      // for the test
window.addEventListener('hashchange', fromLink);
if (!fromLink()) paint();
// for shared/clear-work.js: "this step" is the round on the screen
window.CLEAR = { stepName: 'Clear this round', step: function (all) {
  var x = all[KEY], r = STEPS[S.at].r, l = STEPS.filter(function (s) { return s.r === r && !s.last; }); if (!x) return;
  l.forEach(function (s) { ['ok', 'miss'].forEach(function (m) { if (x[m]) delete x[m][s.n]; }); if (s.guess && x.g) delete x.g[s.id]; if (s.lab) x.tried = []; }); x.at = l[0].n;
} };
})();

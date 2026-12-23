/* Lab 3 Post-Lab: the 25 written questions of manual pages 3-2, 3-7 (4 to 10) and 3-15, for a student with ADHD.
 * Six small sets, one question on the screen, long questions cut into taps. A wrong tap is crossed out with a hint; nothing is ever failed.
 * Part: { q, o: choices, a: right one, no: hint, yes: line kept on the screen }; a: [..] = tap them all. write = last, in their own words.
 * Saved as lab3.questions.v1: q[id] = { p: part, x: wrong taps in this part, g: right taps so far, m: missed once, d: done, w: words }, set, id. */
(function () {
'use strict';
var KEY = 'lab3.questions.v1', app = document.getElementById('app'), S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.q = S.q || {};
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ } }

/* ---- small drawings in the kit colors: [symbol, x, y] and [from, to, how many bonds]; '' = the rest of the molecule ---- */
var INK = { C: ['#222', '#fff'], O: ['#1f6fdb', '#fff'], N: ['#d3222a', '#fff'], H: ['#fff', '#000'] };
function pic(say, atoms, bonds) {
  var xs = atoms.map(function (a) { return a[1]; }), ys = atoms.map(function (a) { return a[2]; }), x0 = Math.min.apply(0, xs) - .5, y0 = Math.min(-1, Math.min.apply(0, ys)) - .5, w = Math.max.apply(0, xs) + .5 - x0, h = Math.max(1, Math.max.apply(0, ys)) + .5 - y0;
  return '<svg viewBox="' + [x0, y0, w, h].join(' ') + '" role="img" aria-label="' + say + '">' + bonds.map(function (b) {
    var p = atoms[b[0]], q = atoms[b[1]], dx = q[1] - p[1], dy = q[2] - p[2], l = Math.hypot(dx, dy), n = b[2] || 1;
    return (n === 1 ? [0] : [-.11, .11]).map(function (o) { return '<line x1="' + (p[1] - dy / l * o) + '" y1="' + (p[2] + dx / l * o) + '" x2="' + (q[1] - dy / l * o) + '" y2="' + (q[2] + dx / l * o) + '" stroke="#444" stroke-width=".1"/>'; }).join('');
  }).join('') + atoms.map(function (a) { return a[0] ? '<circle cx="' + a[1] + '" cy="' + a[2] + '" r="' + (a[0] === 'H' ? .32 : .4) + '" fill="' + INK[a[0]][0] + '" stroke="#222" stroke-width=".05"/><text x="' + a[1] + '" y="' + a[2] + '" fill="' + INK[a[0]][1] + '">' + a[0] + '</text>' : ''; }).join('') + '</svg>';
}
var OH = pic('O bonded to H', [['', 0, 0], ['O', 1.1, 0], ['H', 2.1, 0]], [[0, 1], [1, 2]]);
var CO = pic('C with a double bond to O', [['', .3, -.8], ['', .3, .8], ['C', 1.1, 0], ['O', 2.3, 0]], [[0, 2], [1, 2], [2, 3, 2]]);
var COOH = pic('C with a double bond to O and a single bond to O H', [['', 0, 0], ['C', 1, 0], ['O', 1.75, -.9], ['O', 1.75, .9], ['H', 2.75, .9]], [[0, 1], [1, 2, 2], [1, 3], [3, 4]]);
var NH2 = pic('N bonded to two H', [['', 0, 0], ['N', 1, 0], ['H', 1.75, -.85], ['H', 1.75, .85]], [[0, 1], [1, 2], [1, 3]]);
var C2H4 = pic('two C with a double bond, each with two H', [['C', 1, 0], ['C', 2.3, 0], ['H', .3, -.8], ['H', .3, .8], ['H', 3, -.8], ['H', 3, .8]], [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]]);
var CO2 = pic('C between two O, each a double bond', [['O', 0, 0], ['C', 1.3, 0], ['O', 2.6, 0]], [[0, 1, 2], [1, 2, 2]]);
var C3H8 = pic('three C in a row with eight H', [['C', 1, 0], ['C', 2, 0], ['C', 3, 0], ['H', 0, 0], ['H', 4, 0], ['H', 1, -1], ['H', 1, 1], ['H', 2, -1], ['H', 2, 1], ['H', 3, -1], ['H', 3, 1]], [[0, 1], [1, 2], [0, 3], [2, 4], [0, 5], [0, 6], [1, 7], [1, 8], [2, 9], [2, 10]]);
var GROUPS = [COOH, OH, NH2, CO], MOLS = [C3H8, C2H4, CO2];
var TERMS = ['many units joined in a chain', 'one small unit', 'splitting by adding water', 'joining by taking out water'];
function pick(q, o, a, no, yes) { return { q: q, o: o, a: a, no: no, yes: yes }; }

var SETS = [
 { name: 'Carbon', qs: [
  { id: 'a1', src: 'p. 3-2, question 1', parts: [
   pick('How many valence electrons does a carbon atom have?', ['2', '4', '6'], 1, 'Look at the black carbon in the kit. Count its holes.', 'Valence electrons: <b>4</b>'),
   pick('So how many single covalent bonds does it form?', ['4', '1', '8'], 0, 'One bond for each valence electron.', 'Single covalent bonds: <b>4</b>')] },
  { id: 'a2', src: 'p. 3-2, question 2', parts: [
   pick('Besides carbon, tap the other five most common elements in living things.', ['hydrogen', 'sodium', 'oxygen', 'sulfur', 'helium', 'nitrogen', 'iron', 'phosphorus'], [0, 2, 3, 5, 7], 'Not one of the five. Manual p. 3-1 names most of them.', '<b>Hydrogen, oxygen, nitrogen, phosphorus, sulfur</b>')] },
  { id: 'a4', src: 'p. 3-2, question 4', parts: [
   pick('Tap C₂H₄', MOLS, 1, 'Count the black carbons. You need 2.', 'C₂H₄: 2 carbons with a <b>double bond</b>, 4 hydrogens'),
   pick('Tap CO₂', MOLS, 2, 'One carbon, two blue oxygens.', 'CO₂: 1 carbon, a <b>double bond</b> to each oxygen'),
   pick('Tap C₃H₈', MOLS, 0, 'Count the black carbons. You need 3.', 'C₃H₈: 3 carbons in a row, 8 hydrogens. Now draw all three in your manual.')] }] },
 { name: 'Groups and words', qs: [
  { id: 'a3', src: 'p. 3-2, question 3', parts: [
   pick('Tap the hydroxyl group', GROUPS, 1, 'It is just –OH.', 'Hydroxyl: <b>–OH</b>'),
   pick('Tap the carbonyl group', GROUPS, 3, 'One carbon, one oxygen, a double bond.', 'Carbonyl: <b>C=O</b>'),
   pick('Tap the carboxyl group', GROUPS, 0, 'It has a C=O and an –OH on the same carbon.', 'Carboxyl: <b>–COOH</b>'),
   pick('Tap the amino group', GROUPS, 2, 'Look for nitrogen (red).', 'Amino: <b>–NH₂</b>. Now draw all four in your manual.')] },
  { id: 'a5', src: 'p. 3-2, question 5', parts: [
   pick('What is a monomer?', TERMS, 1, 'Mono- means one.', 'Monomer: <b>one small unit</b>'),
   pick('What is a polymer?', TERMS, 0, 'Poly- means many.', 'Polymer: <b>many units joined in a chain</b>'),
   pick('What is a dehydration reaction?', TERMS, 3, 'Dehydration means “loss of water”.', 'Dehydration reaction: <b>joining by taking out water</b>'),
   pick('What is a hydrolysis reaction?', TERMS, 2, 'It is the reverse of dehydration.', 'Hydrolysis reaction: <b>splitting by adding water</b>')] },
  { id: 'a6', src: 'p. 3-2, question 6', parts: [
   pick('Tap the four major classes of large biological molecules.', ['proteins', 'water', 'lipids', 'salts', 'carbohydrates', 'nucleic acids', 'oxygen'], [0, 2, 4, 5], 'That one is not a large biological molecule.', '<b>Carbohydrates, lipids, proteins, nucleic acids</b>')] }] },
 { name: 'Starch, glycogen, cellulose', qs: [
  { id: 'b4', src: 'p. 3-7, question 4', parts: [pick('Which one do plants use for storage?', ['glycogen', 'starch', 'cellulose'], 1, 'You found it in the potato.', 'Storage in plants: <b>starch</b> (amylose and amylopectin)')] },
  { id: 'b5', src: 'p. 3-7, question 5', parts: [pick('Which one is stored in animal liver and muscle cells?', ['starch', 'cellulose', 'glycogen'], 2, 'It is the one plants do not have.', 'Storage in animals: <b>glycogen</b>')] },
  { id: 'b6', src: 'p. 3-7, question 6', parts: [pick('Which one builds plant structure and is never branched?', ['cellulose', 'starch', 'glycogen'], 0, 'It is in the cell walls.', 'Structure in plants, always unbranched: <b>cellulose</b>')] },
  { id: 'b7', src: 'p. 3-7, question 7', parts: [pick('About how many cellulose molecules make one microfibril?', ['about 8', 'about 80', 'about 8,000'], 1, 'Check textbook Fig. 5.6 c.', 'One microfibril: <b>about 80</b> cellulose molecules')] }] },
 { name: 'Who can digest cellulose?', qs: [
  { id: 'b8', src: 'p. 3-7, question 8', parts: [
   pick('Starch is made from which glucose?', ['alpha (α)', 'beta (β)'], 0, 'Manual p. 3-5: starch and glycogen use the same one.', 'Starch: <b>alpha (α)</b> glucose'),
   pick('Cellulose is made from which glucose?', ['alpha (α)', 'beta (β)'], 1, 'It is not the one in starch.', 'Cellulose: <b>beta (β)</b> glucose'),
   pick('Our enzymes can break only one kind of link. Which one?', ['the beta links in cellulose', 'the alpha links in starch'], 1, 'We can digest potatoes, but not cotton.', 'Our enzymes break <b>alpha links</b>, not beta links')],
   write: ['Your turn: why can we digest starch but not cellulose?', 'We can digest starch because…'] },
  { id: 'b9', src: 'p. 3-7, question 9', parts: [
   pick('We cannot digest cellulose. What do we call it in food?', ['sugar', 'fiber', 'starch'], 1, 'Look for this word on a cereal box.', 'In food, cellulose is <b>fiber</b>'),
   pick('How does it help us?', ['It gives us quick energy', 'It helps food pass through the digestive tract', 'It turns into glycogen'], 1, 'We cannot break it down, so it gives us no energy.', 'It <b>helps food pass smoothly</b> through the digestive tract')],
   write: ['Your turn: why is cellulose important in a healthful diet?', 'Cellulose is important because…'] },
  { id: 'b10', src: 'p. 3-7, question 10', parts: [
   pick('Who breaks down the cellulose for a cow?', ['the cow’s own stomach acid', 'microorganisms living in its gut', 'the grass itself'], 1, 'The cow has helpers.', 'Cow: <b>microorganisms in its gut</b> hydrolyze the cellulose'),
   pick('And for a termite?', ['microorganisms living in its gut', 'its strong jaws'], 0, 'The manual says “similarly”.', 'Termite: <b>the same way</b>')],
   write: ['Your turn: say it in one sentence.', 'Cows and termites can use cellulose because…'] }] },
 { name: 'Sugar on the move', qs: [
  { id: 'c1', src: 'p. 3-15, question 1', parts: [pick('What does phloem do?', ['It carries water up from the roots', 'It carries sugars to where they are needed', 'It holds the stem up'], 1, 'Water goes in the xylem.', 'Phloem: <b>transports sugars</b> from where they are made to where they are needed')] },
  { id: 'c2', src: 'p. 3-15, question 2', parts: [
   pick('What is a sugar source?', ['an organ that uses up sugar', 'an organ that makes more sugar than it uses'], 1, 'Source means where it comes from.', 'Sugar source: a <b>net producer</b> of sugar'),
   pick('Tap the two examples.', ['mature leaves doing photosynthesis', 'growing roots', 'a storage organ breaking down its starch', 'fruits'], [0, 2], 'That one takes sugar in.', 'Examples: <b>mature leaves</b>, and <b>storage organs breaking down starch</b>')] },
  { id: 'c3', src: 'p. 3-15, question 3', parts: [
   pick('What is a sugar sink?', ['an organ that uses or stores sugar', 'an organ that makes sugar'], 0, 'A sink is where it ends up.', 'Sugar sink: a <b>net consumer or depository</b> of sugar'),
   pick('Tap the four examples.', ['growing roots', 'mature leaves', 'stems', 'buds', 'fruits'], [0, 2, 3, 4], 'That one makes sugar. It is a source.', 'Examples: <b>growing roots, stems, buds, fruits</b>')] },
  { id: 'c4', src: 'p. 3-15, question 4', parts: [
   pick('In summer, a tuber stockpiles sugar. So it is a…', ['source', 'sink'], 1, 'Sugar is going in.', 'Summer: a <b>sink</b>. It stockpiles sugars.'),
   pick('In spring, its starch breaks down and the sugar leaves. So it is a…', ['source', 'sink'], 0, 'Sugar is going out.', 'Spring: a <b>source</b>. Its sugars go to the growing shoot tips.')],
   write: ['Your turn: how can a tuber be both?', 'In summer… In spring…'] },
  { id: 'c5', src: 'p. 3-15, question 5', parts: [pick('Tap the two kinds of human cells that store glycogen.', ['nerve cells', 'liver cells', 'skin cells', 'skeletal muscle cells'], [1, 3], 'Not that one. See manual p. 3-3.', 'Glycogen is stored in <b>liver cells</b> and <b>skeletal muscle cells</b>')] },
  { id: 'c6', src: 'p. 3-15, question 6', parts: [pick('Without food, how long does the glycogen last?', ['about an hour', 'about a day', 'about a month'], 1, 'See manual p. 3-3.', 'Glycogen lasts <b>about a day</b>')] }] },
 { name: 'Cells of the stem', qs: [
  { id: 'c7', src: 'p. 3-15, question 7', parts: [pick('Which cells sit just below the epidermis and give flexible support?', ['collenchyma', 'sclerenchyma', 'xylem'], 0, 'The strings in celery are made of these.', 'Flexible support: <b>collenchyma</b>')] },
  { id: 'c8', src: 'p. 3-15, question 8', parts: [pick('What do sclerenchyma cells do?', ['store starch', 'carry sugar', 'give rigid support'], 2, 'Their walls are very thick.', 'Sclerenchyma: <b>rigid support</b>')] },
  { id: 'c9', src: 'p. 3-15, question 9', parts: [pick('Compared to collenchyma, sclerenchyma cells are…', ['less rigid', 'more rigid'], 1, 'One is flexible. One is rigid.', 'Sclerenchyma cells are <b>more</b> rigid')] },
  { id: 'c10', src: 'p. 3-15, question 10', parts: [pick('When sclerenchyma cells are mature and working, they are…', ['living', 'dead'], 1, 'Their thick walls do the job alone. Textbook p. 764.', 'Sclerenchyma cells are <b>dead</b> at functional maturity')] },
  { id: 'c11', src: 'p. 3-15, question 11', parts: [
   pick('Which sclerenchyma did you see in the sunflower stem?', ['sclereids', 'fibers'], 1, 'They are long, and sit in the vascular bundles.', '<b>Fibers</b>: vascular bundles of the sunflower stem'),
   pick('Which did you see in the pear?', ['sclereids', 'fibers'], 0, 'They make the pear gritty.', '<b>Sclereids</b>: pear fruit')] },
  { id: 'c12', src: 'p. 3-15, question 12', parts: [
   pick('Inside the ring of vascular bundles is the…', ['pith', 'cortex'], 0, 'It is the center of the stem.', 'Inside the ring: <b>pith</b>'),
   pick('Outside the ring is the…', ['pith', 'cortex'], 1, 'It is between the ring and the epidermis.', 'Outside the ring: <b>cortex</b>')] }] }
];
var ALL = []; SETS.forEach(function (s, i) { s.qs.forEach(function (q) { q.set = i; ALL.push(q); }); });
function by(id) { return ALL.filter(function (q) { return q.id === id; })[0]; }
function st(q) { return S.q[q.id] || (S.q[q.id] = { p: 0 }); }
function done(q) { return !!(S.q[q.id] && S.q[q.id].d); }
function left(i) { return SETS[i].qs.filter(function (q) { return !done(q); }); }
function dots(i, now) { return '<span class="dots" role="img" aria-label="' + (SETS[i].qs.length - left(i).length) + ' of ' + SETS[i].qs.length + ' done">' + SETS[i].qs.map(function (q) { return '<i class="' + (q === now ? 'c' : done(q) ? 'd' : '') + '"></i>'; }).join('') + '</span>'; }
function put(h, focus) { app.innerHTML = h; if (focus) { var f = app.querySelector(focus); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }

function home(focus) {
  S.id = null; S.again = null; save();
  var n = ALL.filter(done).length, i = 0; while (i < SETS.length && !left(i).length) i++;
  var miss = ALL.filter(function (q) { return S.q[q.id] && S.q[q.id].m && done(q); });
  put('<div class="head"><h1 tabindex="-1">Lab 3 Questions</h1><p>' + (n === ALL.length ? '<b>All 25 done.</b>' : n ? '<b>' + n + ' of 25 done.</b> Your work is saved.' : 'Six short sets. Do one, then stop or keep going.') + '</p></div>' +
    (i < SETS.length ? '<button type="button" class="go big" data-set="' + i + '">' + (n ? 'Keep going: ' : 'Start: ') + SETS[i].name + '</button>' : miss.length ? '<button type="button" class="go big" id="again">Practice the ' + miss.length + ' you missed</button>' : '<p class="msg ok">Nothing left to practice. You are ready.</p>') +
    '<div class="sets">' + SETS.map(function (s, k) { var l = left(k).length; return '<button type="button" data-set="' + k + '" class="' + (!l ? 'all' : k === i ? 'now' : '') + '"><span class="no">' + (l ? k + 1 : '✓') + '</span><span><b>' + s.name + '</b>' + (l ? l + (l === 1 ? ' question' : ' questions') + (l < s.qs.length ? ' left' : '') : 'Done. Tap to look back.') + '</span>' + dots(k) + '</button>'; }).join('') + '</div>', focus && 'h1');
  on('[data-set]', function (b) { open(+b.dataset.set); });
  on('#again', function () { S.again = miss.map(function (q) { return q.id; }); miss.forEach(function (q) { S.q[q.id] = { p: 0, w: S.q[q.id].w, d: 1, r: 1 }; }); show(by(S.again[0]), true); });
}
function open(i) { S.again = null; var l = left(i); if (l.length) show(l[0], true); else review(i); }
function review(i) {
  put('<div class="head"><h1 tabindex="-1">' + SETS[i].name + '</h1><button type="button" class="end" id="home">All sets</button></div><div class="q">' + SETS[i].qs.map(function (q) { return '<p class="src">' + q.src + '</p><ul class="got">' + q.parts.map(function (p) { return '<li>' + p.yes + '</li>'; }).join('') + (st(q).w ? '<li>' + esc(st(q).w) + '</li>' : '') + '</ul>'; }).join('') + '</div>', 'h1');
  on('#home', function () { home(true); });
}
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function follow(q) {      // the next open question of this set, after q, then from the start of the set (skipped ones)
  if (S.again) return by(S.again[S.again.indexOf(q.id) + 1]);
  var qs = SETS[q.set].qs, k = qs.indexOf(q), order = qs.slice(k + 1).concat(qs.slice(0, k)); return order.filter(function (x) { return !done(x); })[0];
}
function show(q, focus, hint) {
  S.id = q.id; var s = st(q), p = q.parts[s.p], many = p && Array.isArray(p.a), h; save();
  h = '<div class="head"><h1>' + (S.again ? 'Practice' : SETS[q.set].name) + '</h1>' + (S.again ? '<p><b>' + (S.again.indexOf(q.id) + 1) + ' of ' + S.again.length + '</b></p>' : dots(q.set, q)) + '<button type="button" class="end" id="home">All sets</button></div><section class="q"><p class="src">Manual ' + q.src + '</p>';
  if (s.p) h += '<ul class="got">' + q.parts.slice(0, s.p).map(function (x) { return '<li>' + x.yes + '</li>'; }).join('') + '</ul>';
  if (p) {
    h += '<h2 tabindex="-1">' + p.q + '</h2>' + (many ? '<p class="count">' + (s.g || []).length + ' of ' + p.a.length + '</p>' : '') + '<div class="opts">' + p.o.map(function (o, i) {
      var x = (s.x || []).indexOf(i) > -1, y = (s.g || []).indexOf(i) > -1, svg = o.charAt(0) === '<';
      return '<button type="button" data-o="' + i + '" class="' + (svg ? 'pic ' : many ? 'chip ' : '') + (x ? 'x' : y ? 'y' : '') + '"' + (x || y ? ' disabled' : '') + '>' + (y ? '✓ ' : '') + o + '</button>'; }).join('') + '</div>';
    if (hint) h += '<p class="msg" role="alert">Not that one. ' + hint + '</p>';
    if (!s.p && follow(q)) h += '<div class="foot"><button type="button" class="soft" id="skip">Skip for now</button></div>';
  } else {
    if (q.write) h += '<label for="w">' + q.write[0] + '</label><textarea id="w" placeholder="' + q.write[1] + '">' + esc(s.w || '') + '</textarea>';
    h += '<div class="foot"><button type="button" class="go" id="next">' + (follow(q) ? 'Next' : 'Finish') + '</button></div>';
  }
  put(h + '</section>', focus && (p ? 'h2' : q.write ? '#w' : '#next'));
  on('#home', function () { home(true); });
  on('#skip', function () { show(follow(q), true); });
  on('[data-o]', function (b) {
    var i = +b.dataset.o, right = many ? p.a.indexOf(i) > -1 : i === p.a;
    if (!right) { s.x = (s.x || []).concat(i); s.m = 1; return show(q, false, p.no); }
    if (many) { s.g = (s.g || []).concat(i); if (s.g.length < p.a.length) return show(q); }
    s.p++; s.x = s.g = null; if (s.p === q.parts.length && !q.write) s.d = 1; show(q, true);
  });
  var w = document.getElementById('w'); if (w) w.oninput = function () { s.w = w.value; save(); };
  on('#next', function () { s.d = 1; var n = follow(q); if (n) show(n, true); else finish(q); });
}
function finish(q) {
  var was = S.again, i = q.set; S.id = null; S.again = null; save();
  var next = 0; while (next < SETS.length && !left(next).length) next++;
  put('<div class="head"><h1>' + (was ? 'Practice' : SETS[i].name) + '</h1>' + (was ? '' : dots(i)) + '</div><section class="q"><h2 tabindex="-1">' + (was ? 'Practice done.' : next === SETS.length ? 'All 25 done!' : 'Set done!') + '</h2><p class="msg ok">Your work is saved. This is a good place to stop.</p><div class="foot"><button type="button" class="soft" id="home">' + (next === SETS.length ? 'All sets' : 'Stop here') + '</button>' + (next < SETS.length ? '<button type="button" class="go" id="on">Next set: ' + SETS[next].name + '</button>' : '') + '</div></section>', 'h2');
  on('#home', function () { home(true); }); on('#on', function () { open(next); });
}
window.Lab3Questions = { sets: SETS, all: ALL, state: function () { return S; } };      // for the test
if (S.id && by(S.id) && !(S.again && S.again.indexOf(S.id) < 0)) show(by(S.id)); else home();
})();

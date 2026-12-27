/* Pre-Lab, Genes and Crosses: "How gametes form". Campbell Biology, Figure 13.7, one pair of chromosomes, with allele letters written on it.
 * ../images/gam_cells.jpg = the figure without chromosomes; gam_chrom.png = only the chromosomes, so they can move. Load after film.js, manual10.js and genetics.js. */
(function () {
'use strict';
var F = LabFilm, M = M10, W = 800, H = 1073, CELLS = '../images/gam_cells.jpg', CHROM = '../images/gam_chrom.png', SRC = 'Campbell 12th ed., Figure 13.7';
var CREDIT = '<p class="tiny">Campbell Biology, Figure 13.7, allele letters added</p>';
function text(x, y, s, size, fill) { return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 30) + '" font-weight="700" text-anchor="middle" fill="' + (fill || '#000') + '"' + (fill ? '' : ' font-style="italic"') + '>' + s + '</text>'; }
var BASE = '<image href="' + CELLS + '" width="' + W + '" height="' + H + '"/>' + text(407, 37, 'before meiosis', 26, '#000') + text(407, 542, 'meiosis I', 28, '#000') + text(407, 806, 'meiosis II', 28, '#000');
// where the chromosomes stand: [x, y, w, h], the side(s) for the letters, and how far the piece comes from
var AT = [
  [{ r: [362, 101, 26, 106], at: [342], c: 0 }, { r: [424, 101, 26, 106], at: [470], c: 1 }],
  [{ r: [364, 347, 36, 104], at: [342], two: 1, from: [-7, -245], c: 0 }, { r: [412, 347, 36, 104], at: [472], two: 1, from: [7, -245], c: 1 }],
  [{ r: [142, 617, 48, 102], at: [127, 205], from: [216, -269], c: 0 }, { r: [622, 617, 48, 102], at: [607, 685], from: [-216, -269], c: 1 }],
  [{ r: [95, 892, 26, 104], at: [138], from: [59, -276], c: 0 }, { r: [220, 892, 26, 104], at: [263], from: [-67, -276], c: 0 }, { r: [572, 892, 26, 104], at: [615], from: [62, -276], c: 1 }, { r: [695, 892, 26, 104], at: [738], from: [-61, -276], c: 1 }]];
function piece(p, al, move) {
  var r = p.r, y = r[1] + 30, a = al[p.c], inner = F.cut(CHROM, W, H, r) + '<rect x="' + (r[0] + 3) + '" y="' + y + '" width="' + (r[2] - 6) + '" height="9" fill="#000"/>' +
    p.at.map(function (x) { return '<circle cx="' + x + '" cy="' + (y + 5) + '" r="' + (p.two ? 24 : 18) + '" fill="#fff" stroke="#000" stroke-width="2"/>' + text(x, y + 15, p.two ? a + a : a, p.two ? 28 : 30); }).join('');
  return move && p.from ? '<g class="go2" style="--x:' + p.from[0] + 'px;--y:' + p.from[1] + 'px;animation-delay:.3s">' + inner + '</g>' : '<g>' + inner + '</g>';
}
function stage(i, al, move) { return AT[i].map(function (p) { return piece(p, al, move); }).join(''); }
function cover(y) { return '<rect x="0" y="' + y + '" width="' + W + '" height="' + (H - y) + '" fill="#fff"/>'; }
function only(v, inner) { return '<svg x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" viewBox="' + v.join(' ') + '">' + inner + '</svg>'; }
var VB = [[150, 0, 514, 244], [150, 60, 514, 432], [40, 310, 730, 430], [30, 585, 745, 420], [30, 876, 745, 134]];
var MOVES = ['Copy', 'Pair separates', 'Sisters separate', 'Count'];
function film(al, said) {
  var more = [BASE + cover(242) + stage(0, al), BASE + cover(500) + stage(0, al) + stage(1, al, true), BASE + cover(745) + stage(1, al) + stage(2, al, true), BASE + stage(2, al) + stage(3, al, true), BASE + stage(3, al)];
  return more.map(function (m, i) { return { vb: VB[i], mv: i - 1, say: said[i], more: only(VB[i], m), alt: 'A cell with ' + al.join(' and ') + ' going through meiosis, picture ' + (i + 1) + ' of 5' }; });
}
var HET = film(['P', 'p'], [
  'A purple pea plant, <b>Pp</b>. Its cells have <b>two</b> chromosomes of this pair: one carries <b>P</b>, the other <b>p</b>.',
  'First the DNA is copied. Each chromosome is now <b>two identical sisters</b>: PP on one, pp on the other.',
  '<b>Meiosis I: the pair separates.</b> One cell gets the P chromosome, the other the p chromosome. This is segregation.',
  '<b>Meiosis II: the sisters separate.</b> Each cell now has <b>one</b> chromosome, so <b>one</b> allele.',
  '<b>Four gametes:</b> two carry P and two carry p. Half and half.']);
var HOM = film(['P', 'P'], [
  'A <b>PP</b> plant: <b>two</b> chromosomes, and both carry <b>P</b>.',
  'The DNA is copied: PP on one chromosome, PP on the other.',
  '<b>Meiosis I:</b> the pair separates. Both cells get P.',
  '<b>Meiosis II:</b> the sisters separate. Each cell has one chromosome.',
  '<b>Four gametes, all P.</b> So a PP plant makes only <b>one kind</b> of gamete: P.']);
function view(vb, inner, alt, wide) { return '<svg viewBox="' + vb.join(' ') + '" role="img" aria-label="' + alt + '" style="display:block;width:100%;max-width:' + (wide || 340) + 'px;height:auto">' + inner + '</svg>' + CREDIT; }
function start(al, words) { return view([150, 0, 514, 244], BASE + cover(242) + stage(0, al), 'A cell with two chromosomes, carrying ' + al.join(' and ')) + '<p>' + words + '</p>'; }
var TREE = view([30, 0, 745, 752], BASE + cover(750) + stage(0, ['P', 'p']) + stage(1, ['P', 'p']) + stage(2, ['P', 'p']), 'A Pp cell before meiosis, after its DNA is copied, and the two cells after meiosis I', 330);
var GRID = '<svg viewBox="0 0 200 200" role="img" aria-label="An empty Punnett square with four boxes" style="display:block;width:150px;height:150px"><path d="M40 40H180V180H40ZM110 40V180M40 110H180" fill="none" stroke="#000" stroke-width="3"/></svg>';
var KINDS = ['P', 'PP', 'p', 'Pp'], START = '<svg viewBox="150 0 514 244" role="img" aria-label="A cell with two chromosomes, each carrying P" style="display:block;width:100%;max-width:340px;height:auto">' + BASE + cover(242) + stage(0, ['P', 'P']) + '</svg><p>A purple pea plant is <b>PP</b>.</p>' + CREDIT;
function back(b) {
  var S = b.S(), g = S.v.gm_g, su = S.sure.gm_g, how = { guess: 'Guessing', think: 'Think so', sure: 'Sure' }[su];
  if (g === undefined) return '<p><b>A PP plant makes gametes with P.</b></p>';
  var right = +g === 0;
  return '<p class="msg' + (right ? ' ok' : ' bad') + '">At the start you said a gamete of a PP plant has <b>' + KINDS[+g] + '</b>' + (how ? ', and you were <b>' + how + '</b>' : '') + '. It has <b>P</b>. ' + (right ? 'Now you can say how it gets there.' : su === 'sure' ? '<b>Sure and wrong:</b> watch out for this idea.' : 'So something has to change in your picture.') + '</p>';
}
// ---- four gametes, how many kinds? the student puts the matching ones together ----
function ball(x, y, a, to, wait) { var inner = '<circle cx="' + x + '" cy="' + y + '" r="30" fill="#fbd3a0" stroke="#c98a4b" stroke-width="3"/>' + text(x, y + 11, a, 32); return to === null ? inner : '<g class="go2" style="--x:' + (x - to) + 'px;--y:0px;animation-delay:' + (wait || 0) + 's"><g transform="translate(' + (to - x) + ' 0)">' + inner + '</g></g>'; }
function row(al, on) {
  var X = [50, 130, 210, 290], to = al[0] === al[3] ? [170, 170, 170, 170] : [90, 90, 250, 250], n = al[0] === al[3] ? 1 : 2;
  return '<svg viewBox="0 0 340 100" role="img" aria-label="Four gametes: ' + al.join(', ') + (on ? '. Grouped into ' + n : '') + '" style="display:block;width:100%;max-width:340px;height:auto">' + al.map(function (a, i) { return on ? (function () { var d = X[i] - to[i]; return '<g class="go2" style="--x:' + d + 'px;--y:0px">' + ball(to[i], 40, a, null) + '</g>'; })() : ball(X[i], 40, a, null); }).join('') +
    (on ? '<g class="tw" style="animation-delay:1.4s">' + (n === 1 ? text(170, 94, '1 kind: P', 22, '#000') : text(90, 94, 'kind 1: P', 22, '#000') + text(250, 94, 'kind 2: p', 22, '#000')) + '</g>' : '') + '</svg>';
}
function group(el, saved, b) {
  var s = { a: !!(saved && saved.a), c: !!(saved && saved.c) };
  function part(k, name, al) { return '<p><b>' + name + '</b> plant: its four gametes</p>' + row(al, s[k]) + (s[k] ? '' : '<div class="row"><button type="button" data-g="' + k + '">Put the matching ones together</button></div>'); }
  function draw() { el.innerHTML = '<div class="fm">' + part('a', 'PP', ['P', 'P', 'P', 'P']) + part('c', 'Pp', ['P', 'P', 'p', 'p']) + (s.a && s.c ? '<p class="msg ok"><b>Four gametes each time.</b> PP: one kind. Pp: two kinds. Same letters, one kind. Different letters, two kinds.</p>' : '') + '</div>'; }
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-g]'); if (!t) return; s[t.getAttribute('data-g')] = true; draw(); b.S().v.gm_group = s; b.save(); });
  draw(); return { data: function () { return s; }, check: function () { return s.a && s.c ? { ok: true } : { ok: false, say: 'Put both sets together first.' }; } };
}
// ---- the square is made from the kinds, not from every gamete ----
function square(boxes, four) {
  var top = four ? ['P', 'P'] : ['P'], o = '<rect width="340" height="260" fill="#fff"/>' + text(215, 24, four ? 'PP: P written twice' : 'PP plant: one kind', 18, '#000') + '<text x="18" y="150" font-size="18" font-weight="700" text-anchor="middle" fill="#000" transform="rotate(-90 18 150)">Pp plant: two kinds</text>', w = four ? 100 : 200;
  top.forEach(function (a, i) { o += ball(115 + i * w + w / 2, 66, a, null); });
  ['P', 'p'].forEach(function (a, j) { o += ball(70, 140 + j * 80, a, null); top.forEach(function (t, i) { o += '<rect x="' + (115 + i * w) + '" y="' + (100 + j * 80) + '" width="' + w + '" height="80" fill="#fdf6d8" stroke="#000" stroke-width="3"/>'; if (boxes) o += '<g class="tw" style="animation-delay:' + (.3 + .4 * (i + j)) + 's">' + text(115 + i * w + w / 2, 152 + j * 80, t + a, 38) + '</g>'; }); });
  return o;
}
var SQF = [['Write each <b>kind</b> once: PP gives <b>P</b>. Pp gives <b>P</b> and <b>p</b>.', square(false), 'A Punnett square with one gamete on top and two on the side'], ['<b>Two boxes:</b> half PP, half Pp.', square(true), 'Two boxes: PP and Pp'], ['If you write P twice you get four boxes: 2 PP and 2 Pp. <b>Still half and half.</b>', square(true, true), 'Four boxes: PP, PP, Pp, Pp']]
  .map(function (f, i) { return { vb: [0, 0, 340, 260], mv: i, say: f[0], more: f[1], alt: f[2] }; });
window.GAMETES10 = { name: 'How gametes form', doneMsg: 'You can make gametes now. Next: two gametes join.', seq: [
  { id: 'gm_g', type: 'ask', why: false, sure: true, lead: 'Guess first', q: 'What is in <b>one</b> gamete of this plant?', html: START, opts: KINDS },
  { id: 'gm_w1', type: 'model', sheet: false, lead: 'Watch a Pp cell make gametes', make: F.film('gm_w1', HET, { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'Two alleles in the parent, one in each gamete.' },
  { id: 'gm_two', html: TREE, type: 'ask', sure: true, a: 0, lead: 'Where did two become one?', q: 'At which move did P and p end up in <b>different</b> cells?', opts: ['meiosis I, when the pair separated', 'when the DNA was copied', 'meiosis II, when the sisters separated'], x: 'The pair separates in meiosis I. That is the Law of Segregation.', quote: M.seg, hints: ['Which move pulled the two chromosomes apart?'], draft: true, src: SRC },
  { id: 'gm_p', html: start(['P', 'P'], 'This plant is <b>PP</b>.'), type: 'ask', sure: true, a: 0, lead: 'Predict', q: 'Now a <b>PP</b> plant goes through meiosis. What will its four gametes be?', opts: ['all four P', 'two P and two p', 'all four PP'], x: 'Both chromosomes carry P, so every gamete gets P.', hints: ['Which letters are on the two chromosomes at the start?'], draft: true, src: SRC },
  { id: 'gm_w2', type: 'model', sheet: false, lead: 'Check your prediction', make: F.film('gm_w2', HOM, { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'From PP to P: each gamete gets one chromosome of the two.' },
  { id: 'gm_w', html: start(['p', 'p'], 'A white plant: <b>pp</b>.'), type: 'ask', sure: true, a: 0, lead: 'Without the picture', q: 'A white plant is <b>pp</b>. What do its gametes carry?', opts: ['every one carries p', 'every one carries pp', 'half carry P, half carry p'], x: 'One chromosome each, and both kinds of chromosome carry p.', quote: M.gamete, hints: ['A gamete has one allele for each locus.'], draft: true, src: SRC },
  { id: 'gm_gg', html: start(['G', 'g'], 'A plant with yellow seeds: <b>Gg</b>.'), type: 'text', line: true, sure: true, lead: 'A new letter', label: 'A plant with yellow seeds is Gg. Write the two kinds of gametes it makes.', ph: 'Two letters', hints: [M.mono, 'One allele goes into each gamete.'], answer: 'G, g', read: Gen.list(['G', 'g']), draft: true, src: SRC },
  { id: 'gm_back', type: 'text', lead: 'Look back at your guess', html: back, label: 'How does a PP plant get to a P gamete? Say it in your own words.', ph: 'The plant has two…', key: '<p>The PP plant has two chromosomes of the pair, each with P. Meiosis separates the pair and then the sisters. Each gamete gets one chromosome, so one P.</p>' },
  { id: 'gm_sq', html: GRID, type: 'ask', sure: true, a: 0, lead: 'Where the gametes go', q: 'In a Punnett square, where do you write the gametes?', opts: ['across the top and down the left side', 'inside the four boxes', 'under the square'], x: 'The boxes are for the zygotes.', quote: M.grid, hints: ['The boxes show what two gametes make together.'], draft: true, src: SRC },
  { id: 'gm_group', type: 'model', sheet: false, lead: 'Four gametes, how many kinds?', make: group, btn: 'Go on', play: function (d) { d.querySelectorAll('[data-g]').forEach(function (x) { var k = d.querySelector('[data-g]'); if (k) k.click(); }); }, x: 'Every parent makes several gametes. What differs is how many kinds.' },
  { id: 'gm_box', type: 'ask', sure: true, a: 0, lead: 'Predict the square', q: 'Cross <b>PP x Pp</b>. If you write each <b>kind</b> of gamete only once, how many boxes does the square need?', html: row(['P', 'P', 'P', 'P'], false) + row(['P', 'P', 'p', 'p'], false), opts: ['2 boxes', '4 boxes', '16 boxes'], x: 'PP has one kind, Pp has two: 1 x 2 = 2 boxes.', quote: M.grid, hints: ['How many kinds does PP have? How many does Pp have?'], draft: true, src: SRC },
  { id: 'gm_sqf', type: 'model', sheet: false, lead: 'Watch the square', make: F.film('gm_sqf', SQF, { moves: ['Kinds', 'Boxes', 'Written twice'] }), btn: 'I saw all three', play: F.all, x: 'The square lists kinds of gametes.' }
] };
})();

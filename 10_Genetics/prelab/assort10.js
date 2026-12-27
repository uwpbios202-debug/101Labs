/* Pre-Lab, Genes and Crosses: "Two genes, four gametes". Campbell Biology, Figure 15.2: two pairs of chromosomes go through meiosis, two ways.
 * ../images/assort_cells.jpg = the figure without its chromosomes; assort_chrom.png = only the chromosomes and their letters, so they can move.
 * The letters in both are the lab manual's (G g seed color, F f flower color), not the textbook's Y y, R r.
 * The student guesses first, says how sure, watches, turns the pair, sees whether the guess was right, and picks what to watch again. Load after film.js, manual10.js and genetics.js. */
(function () {
'use strict';
var F = LabFilm, M = M10, W = 1402, H = 1022, CELLS = '../images/assort_cells.jpg', CHROM = '../images/assort_chrom.png', SRC = 'Campbell 12th ed., Figure 15.2';
var CREDIT = '<p class="tiny">Campbell Biology, Figure 15.2, letters changed to match the lab manual</p>';
function cover(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#e9e6d7"/>'; }
var BASE = '<image href="' + CELLS + '" width="' + W + '" height="' + H + '"/>' + cover(0, 175, 405, 235) + cover(933, 140, 469, 282) +   // the two law boxes, and below the titles and stage names: the words beside the picture say them
  cover(0, 55, 425, 70) + cover(866, 20, 536, 92) + cover(610, 240, 154, 48) + cover(582, 298, 195, 84) + cover(580, 500, 214, 44) + cover(586, 606, 200, 80);
// show only the part `part` of the figure, in the place `box`: nothing outside it can peep in
function only(part, inner, box) { var b = box || part; return '<svg x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" viewBox="' + part.join(' ') + '">' + inner + '</svg>'; }
// one piece of the chromosome layer: [x, y, w, h] where it stands, from = how far away it starts
function P(r, from, wait) { return F.cut(CHROM, W, H, r, from ? { from: from, wait: wait === undefined ? .2 : wait } : {}); }
function set(rects, moves, wait) { return rects.map(function (r, i) { return P(r, moves && moves[i], wait); }).join(''); }
// ---- where the chromosomes stand, stage by stage: [left way, right way] ----
var F1 = [[[550, 85, 120, 105]], [[712, 85, 120, 105]]];
var M1 = [[[462, 274, 44, 72], [506, 274, 42, 72], [462, 348, 44, 56], [506, 348, 46, 56]], [[820, 268, 37, 74], [857, 268, 42, 74], [813, 342, 44, 56], [857, 342, 42, 56]]];
var A1 = [[[352, 468, 50, 60], [410, 462, 48, 66], [352, 532, 48, 48], [412, 532, 56, 46]], [[912, 466, 44, 62], [962, 466, 50, 62], [903, 532, 46, 46], [970, 532, 50, 46]]];
var M2 = [[[244, 634, 44, 72], [244, 706, 44, 60], [538, 634, 38, 72], [538, 706, 44, 60]], [[800, 634, 34, 72], [798, 706, 36, 60], [1084, 634, 40, 72], [1084, 706, 42, 60]]];
function G(x) { return [x - 47, 810, 94, 94]; }
var GAM = [[G(211), G(347), G(482), G(617)], [G(753), G(888), G(1023), G(1159)]];
// the F1 cell's chromosomes fly to their places at the middle of the cell
var TO_M1 = [[[95, -195], [58, -152], [133, -206], [108, -256]], [[-95, -147], [-135, -190], [-57, -200], [-83, -250]]];
var TO_A1 = [[[108, -188], [94, -185], [109, -180], [87, -180]], [[-94, -192], [-112, -192], [-91, -185], [-117, -185]]];
var TO_M2 = [[[111, -172], [110, -180], [-124, -175], [-120, -180]], [[117, -173], [110, -181], [-116, -173], [-110, -181]]];
var TO_G = [[[66, -159], [-70, -159], [66, -159], [-69, -159]], [[71, -159], [-64, -159], [71, -159], [-65, -159]]];
function f1(side) {   // the four chromosomes of the F1 cell are one picture each, so each can leave on its own
  return set(F1[side]);
}
// the genotype circles under the braces
function names(side) { return side ? cover(700, 912, 690, 80) : cover(150, 912, 540, 80); }
// hide what has not happened yet, and the other way
function hide(side, below) {
  var h = cover(0, below, W, H - below);
  return h + (side ? cover(0, 0, 686, 225) + cover(0, 225, 578, 800) + cover(578, 625, 42, 150) + cover(578, 778, 110, 244)
    : cover(686, 0, 716, 225) + cover(793, 225, 609, 800) + cover(755, 625, 38, 150) + cover(692, 778, 101, 244));
}
var VB = [[[490, 40, 210, 180], [400, 45, 290, 375], [325, 260, 260, 345], [200, 450, 420, 320], [155, 625, 520, 370]],
  [[672, 40, 210, 180], [682, 45, 250, 375], [780, 258, 270, 347], [755, 450, 420, 320], [697, 625, 520, 370]]];
function way(side) {
  var other = side ? 'the F pair turned around' : 'F and G on the same side';
  var said = side ? [
    'The same plant, <b>Gg Ff</b>. Another of its cells starts meiosis.',
    '<b>Metaphase I.</b> This time the <b>F pair has turned around</b>: f is on the left. The G pair stands as before. It is chance.',
    '<b>Anaphase I.</b> The pairs separate. Now <b>f goes with G</b>, and F goes with g.',
    '<b>Meiosis II.</b> Two cells, each with one long and one short chromosome.',
    '<b>Four gametes:</b> two <b>Gf</b> and two <b>gF</b>. Two new kinds.'] : [
    'One pea plant, <b>Gg Ff</b>. G and g (seed color) are on the short pair. F and f (flower color) are on the long pair: two <b>different</b> pairs.',
    '<b>Metaphase I.</b> The DNA is copied, and the two pairs line up. Here F and G stand on the same side.',
    '<b>Anaphase I.</b> Each pair separates. F and f go apart. G and g go apart. This is <b>segregation</b>.',
    '<b>Meiosis II.</b> Two cells. One has F and G, the other has f and g.',
    '<b>Four gametes:</b> two <b>GF</b> and two <b>gf</b>. Only 2 kinds so far.'];
  var more = [
    BASE + hide(side, 215) + f1(side),
    BASE + hide(side, 418) + set(M1[side], TO_M1[side]),
    BASE + hide(side, 606) + set(M1[side]) + set(A1[side], TO_A1[side]),
    BASE + hide(side, 778) + set(M1[side]) + set(A1[side]) + set(M2[side], TO_M2[side]),
    BASE + hide(side, 1000) + set(A1[side]) + set(M2[side]) + set(GAM[side], TO_G[side])];
  return more.map(function (m, i) { return { vb: VB[side][i], mv: i - 1, say: said[i], more: only(VB[side][i], m + (i < 4 ? names(side) : '')), alt: 'Meiosis of a Gg Ff cell with ' + other + '. Picture ' + (i + 1) + ' of 5' }; });
}
var MOVES = ['Line up', 'Pairs separate', 'Sisters separate', 'Gametes'];
// ---- the student turns the pair ----
function shut(side) { return side ? cover(0, 225, 578, 800) + cover(578, 625, 42, 150) + cover(578, 778, 110, 244) : cover(793, 225, 609, 800) + cover(755, 625, 38, 150) + cover(692, 778, 101, 244); }
function view(side) {
  var vb = [side ? 705 : 155, 255, 510, 735];
  return { vb: vb, alt: side ? 'A cell in metaphase I with the F pair turned: f is on the left' : 'A cell in metaphase I with F and G on the left',
    top: function (go) { var r = M1[side], cell = [side ? 768 : 421, 252, 170, 172]; return only(cell, BASE + cover(0, 418, W, 604) + shut(side) + (go ? P(r[0], [side ? 36 : -36, 0], 0) + P(r[1], [side ? -36 : 36, 0], 0) : P(r[0]) + P(r[1])) + P(r[2]) + P(r[3]), [vb[0], vb[1] + 60, 510, 516]); },   // before dividing: the one cell, large
    down: only(vb, BASE + shut(side) + set(M1[side]) + set(A1[side], TO_A1[side], 0) + set(M2[side], TO_M2[side], .8) + set(GAM[side], TO_G[side], 1.6)) };
}
function kind(cx) { return '<svg viewBox="' + (cx - 32) + ' 921 64 64" aria-hidden="true"><image href="' + CELLS + '" width="' + W + '" height="' + H + '"/></svg>'; }
var TURN = { pair: 'F pair', kinds: [290, 569, 850, 1115].map(kind), views: [view(0), view(1)] };
var START = '<svg viewBox="490 40 210 180" role="img" aria-label="A pea cell with a long pair of chromosomes carrying F and f, and a short pair carrying G and g" style="display:block;width:100%;max-width:300px;height:auto">' + BASE + cover(686, 0, 716, 225) + f1(0) + '</svg><p>A pea plant with yellow seeds and purple flowers: <b>Gg Ff</b>. G and g are on one pair of chromosomes. F and f are on another pair.</p>' + CREDIT;
var GUESS = ['2 kinds', '4 kinds', '8 kinds', '16 kinds'];
// the honest look back: what was said, how sure, and the answer
function back(b) {
  var S = b.S(), g = S.v.as_g, su = S.sure.as_g, right = g !== undefined && +g === 1, how = { guess: 'Guessing', think: 'Think so', sure: 'Sure' }[su];
  if (g === undefined) return '<p><b>It is 4 kinds:</b> GF, gf, Gf, gF.</p>';
  return '<p class="msg' + (right ? ' ok' : ' bad') + '">At the start you said <b>' + GUESS[+g] + '</b>' + (how ? ', and you were <b>' + how + '</b>' : '') + '. It is <b>4 kinds</b>. ' +
    (right ? (su === 'sure' ? 'Right, and you knew it.' : 'Right. Now you can be sure, because you can say why.') : su === 'sure' ? '<b>Sure and wrong:</b> watch out for this idea. It felt right.' : 'So something has to change in your picture.') + '</p>';
}
function again(id, words) { return '<button type="button" data-re="' + id + '">' + words + '</button>'; }
var NEXT = '<p>Which part is still unclear? Open it again. After it you come back here.</p><div class="row">' + again('as_w1', 'How the chromosomes move') + again('as_t', 'Why turning gives new kinds') + again('as_ff', 'Which pairs count in 2ⁿ') + again('as_link', 'When the law does not work') + '</div>';
window.ASSORT10 = { name: 'Two genes, four gametes', doneMsg: 'Now you know why. In lab you put these gametes into a Punnett square.', seq: [
  { id: 'as_g', type: 'ask', why: false, sure: true, lead: 'Guess first', q: 'How many <b>different</b> kinds of gametes can this plant make?', html: START, opts: GUESS },
  { id: 'as_w1', type: 'model', sheet: false, lead: 'Watch one cell', make: F.film('as_w1', way(0), { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'One cell gave two kinds: GF and gf.' },
  { id: 'as_p', type: 'ask', sure: true, a: 0, lead: 'Predict', q: 'In another cell of the same plant, the long F pair can line up <b>the other way around</b>. The short G pair stays. What gametes will that cell give?', opts: ['Gf and gF', 'GF and gf again', 'Gg and Ff'], x: 'F now travels with g, and f travels with G.', hints: ['Each gamete gets one chromosome of each pair. Which two are now on the same side?'], draft: true, src: SRC },
  { id: 'as_w2', type: 'model', sheet: false, lead: 'Check your prediction', make: F.film('as_w2', way(1), { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'The other way of lining up gave two new kinds.' },
  { id: 'as_t', type: 'model', sheet: false, lead: 'Now you turn it', q: 'Find all four kinds of gametes.', make: F.turn('as_t', TURN), btn: 'Go on', html: CREDIT, play: function (d) { ['d', 't', 'd'].forEach(function (k) { d.querySelector('[data-u="' + k + '"]').click(); }); }, x: '2 kinds from one way, 2 from the other way: 4 kinds.' },
  { id: 'as_one', type: 'ask', sure: true, a: 0, lead: 'One cell or one plant?', q: '<b>One</b> cell goes through meiosis. How many different kinds of gametes can that one cell give?', opts: ['2 kinds', '4 kinds', '1 kind'], x: 'Its pairs line up only one way. The 4 kinds come from many cells.', hints: ['Think of the first cell you watched. What came out?'], draft: true, src: SRC },
  { id: 'as_3', type: 'num', lead: 'Find the rule', label: 'One heterozygous pair: 2 kinds. Two pairs: 2 x 2 = 4 kinds. How many kinds with three pairs?', a: 8, hint: 'Each new pair doubles the number.', x: '2 x 2 x 2 = 8. The rule: 2<sup>n</sup> kinds, where n is the number of heterozygous pairs.', draft: true, src: SRC },
  { id: 'as_ff', type: 'num', sure: true, lead: 'Careful', label: 'A plant is Gg FF. How many different kinds of gametes can it make?', a: 2, hint: 'Turn the FF pair around. Does anything change?', quotes: [M.rule], x: 'Only Gg is heterozygous, so n = 1: GF and gF.', draft: true, src: SRC },
  { id: 'as_link', type: 'ask', sure: true, a: 0, lead: 'What if they were together?', q: 'Suppose G and F were on the <b>same</b> chromosome, g and f on its partner, and nothing is traded. How many kinds of gametes then?', opts: ['2 kinds: GF and gf', '4 kinds, as before', '1 kind'], x: 'G and F travel together, so no new mixes. That is why the law needs different chromosomes.', quote: M.valid, hints: ['Turn that one pair around. Do G and F ever come apart?'], draft: true, src: SRC },
  { id: 'as_tr', type: 'text', line: true, sure: true, lead: 'A new plant, without the picture', label: 'T = tall, t = short. R = red flowers, r = white. Write the four kinds of gametes of a Tt Rr plant.', ph: 'Four pairs of letters', hints: [M.combine, 'Start with T: it can go with R or with r. Then do the same with t.'], answer: 'TR, Tr, tR, tr', read: Gen.list(['T R', 'T r', 't R', 't r']), draft: true, src: SRC },
  { id: 'as_back', type: 'text', lead: 'Look back at your guess', html: back, label: 'What did you picture when you chose that number?', ph: 'I pictured…' },
  { id: 'as_why', type: 'text', lead: 'Say why', label: 'Why 4 kinds and not 2? Use the words “pair” and “turn”.', ph: 'Because each pair…', key: '<p>The two pairs are different chromosomes. Each pair can turn either way, no matter how the other one stands. So each allele of one gene can go with either allele of the other gene.</p>' + Mastery.quote(M.assort), hints: ['What did you change in “Now you turn it”?'], draft: true, src: SRC },
  { id: 'as_next', type: 'act', sheet: false, lead: 'Your next move', html: NEXT, btn: 'I can explain it now' }
] };
})();

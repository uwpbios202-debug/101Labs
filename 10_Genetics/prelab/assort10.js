/* Pre-Lab, Genes and Crosses: "Two genes, four gametes". Campbell Biology, Figure 15.2: two pairs of chromosomes go through meiosis, two ways.
 * ../images/assort_chrom2.png = only the chromosomes and their letters, so they can move (tips crossed over, on the arm without the gene).
 * ../images/assort_cells.jpg = the figure without them; only its genotype circles are used here.
 * The letters in both are the lab manual's (G g seed color, F f flower color), not the textbook's Y y, R r.
 * The student guesses first, says how sure, watches, turns the pair, sees whether the guess was right, and picks what to watch again. Load after film.js, manual10.js and genetics.js. */
(function () {
'use strict';
var F = LabFilm, M = M10, W = 1402, H = 1022, CELLS = '../images/assort_cells.jpg', CHROM = '../images/assort_chrom2.png', SRC = 'Campbell 12th ed., Figure 15.2';
var CREDIT = '<p class="tiny">Campbell Biology, Figures 15.2 and 13.8, letters changed to match the lab manual</p>';
function cover(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#e9e6d7"/>'; }
// ---- where the chromosomes stand on the sheet, stage by stage: [left way, right way] ----
var F1 = [[[550, 85, 120, 105]], [[712, 85, 120, 105]]];
var M1 = [[[462, 274, 44, 72], [506, 274, 42, 72], [462, 348, 44, 56], [506, 348, 46, 56]], [[820, 268, 37, 74], [857, 268, 42, 74], [813, 342, 44, 56], [857, 342, 42, 56]]];
var A1 = [[[352, 468, 50, 60], [410, 462, 48, 66], [352, 532, 48, 48], [412, 532, 56, 46]], [[912, 466, 44, 62], [962, 466, 50, 62], [903, 532, 46, 46], [970, 532, 50, 46]]];
var M2 = [[[244, 634, 44, 72], [244, 706, 44, 60], [538, 634, 38, 72], [538, 706, 44, 60]], [[800, 634, 34, 72], [798, 706, 36, 60], [1084, 634, 40, 72], [1084, 706, 42, 60]]];
function G(x) { return [x - 47, 810, 94, 94]; }
var GAM = [[G(211), G(347), G(482), G(617)], [G(753), G(888), G(1023), G(1159)]];
// ---- one large stage, the same for every picture, so that each thing moves from where it just was ----
var VB = [0, 0, 560, 420];
function go(inner, from, wait) { return from ? '<g class="go2" style="--x:' + from[0] + 'px;--y:' + from[1] + 'px;animation-delay:' + (wait === undefined ? .2 : wait) + 's">' + inner + '</g>' : '<g>' + inner + '</g>'; }
// the piece `r` of the chromosome sheet; the sheet point (ax, ay) is put at (tx, ty), `k` times larger
function put(r, ax, ay, tx, ty, k) { return '<svg x="' + (tx + k * (r[0] - ax)) + '" y="' + (ty + k * (r[1] - ay)) + '" width="' + k * r[2] + '" height="' + k * r[3] + '" viewBox="' + r.join(' ') + '"><image href="' + CHROM + '" width="' + W + '" height="' + H + '"/></svg>'; }
function cell(x, y, rx, ry, from) { return go('<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="#fdebd0" stroke="#c98a4b" stroke-width="4"/>', from, 0); }
function fibers(pts) { return '<g class="new">' + pts.map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + 'Q' + (p[0] + p[2]) / 2 + ' ' + p[1] + ' ' + p[2] + ' ' + p[3] + '" fill="none" stroke="#9a8f80" stroke-width="2.5"/>'; }).join('') + '<circle cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="9" fill="#FFD100" stroke="#000"/><circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="9" fill="#FFD100" stroke="#000"/></g>'; }
var MX = [[505.5, 340], [849, 340]], AX = [[406, 523], [956, 523]], NX = [[278, 706, 550, 706], [824, 706, 1093, 706]];
function prophase(side) { var r = F1[side][0]; return cell(280, 210, 195) + put(r, r[0] + 60, r[1] + 52, 280, 210, 2.7); }
// metaphase I. `turn` = only the long F pair changes places as we watch; otherwise the partners come together
function meta(side, mode) {
  var m = MX[side], q = M1[side];
  return cell(280, 210, 205, 195) + '<path d="M280 40V380" stroke="#9a8f80" stroke-width="2" stroke-dasharray="7 7"/>' + fibers([[88, 210, 250, 135], [88, 210, 250, 285], [472, 210, 310, 135], [472, 210, 310, 285]]) +
    q.map(function (r, i) { var left = r[0] + r[2] / 2 < m[0]; return go(put(r, m[0], m[1], 280, 210, 2.3), mode === 'turn' ? (i < 2 ? [left ? 100 : -100, 0] : null) : mode === 'in' ? [left ? -75 : 75, 0] : null); }).join('');
}
function ana(side) {
  var a = AX[side];
  return cell(280, 210, 262, 185) + fibers([[40, 210, 160, 140], [40, 210, 160, 280], [520, 210, 400, 140], [520, 210, 400, 280]]) +
    A1[side].map(function (r) { var left = r[0] + r[2] / 2 < a[0]; return go(put(r, a[0], a[1], left ? 220 : 340, 210, 2.3), [left ? 75 : -75, 0]); }).join('');
}
function two(side) {
  var n = NX[side];
  return cell(143, 210, 135, 160, [137, 0]) + cell(417, 210, 135, 160, [-137, 0]) +
    M2[side].map(function (r, i) { var k = i < 2 ? 0 : 1; return go(put(r, n[2 * k], n[2 * k + 1], k ? 417 : 143, 210, 1.9), [k ? -85 : 85, 0], 0); }).join('');
}
var LABEL = [['GF', 'GF', 'gf', 'gf'], ['Gf', 'Gf', 'gF', 'gF']], AT4 = [[140, 103], [140, 315], [420, 103], [420, 315]];
function four(side) {
  return AT4.map(function (p, i) {
    var r = GAM[side][i], from = [(i < 2 ? 143 : 417) - p[0], 210 - p[1]];
    return cell(p[0], p[1], 101, 101, from) + go(put(r, r[0] + 47, r[1] + 47, p[0], p[1] - 6, 1.65), from, 0) +
      '<g class="tw" style="animation-delay:1.5s"><rect x="' + (p[0] + 74) + '" y="' + (p[1] - 17) + '" width="56" height="34" rx="9" fill="#FFD100" stroke="#000"/><text x="' + (p[0] + 102) + '" y="' + (p[1] + 8) + '" font-size="23" font-weight="700" font-style="italic" text-anchor="middle" fill="#000">' + LABEL[side][i] + '</text></g>';
  }).join('');
}
function way(side) {
  var other = side ? 'the F pair turned around' : 'F and G on the same side';
  var said = side ? [
    'The same plant, <b>Gg Ff</b>. Another of its cells starts meiosis.',
    '<b>Metaphase I.</b> This time the <b>F pair has turned around</b>: f is on the left. The G pair stands as before. It is chance.',
    '<b>Anaphase I.</b> The pairs separate. Now <b>f goes with G</b>, and F goes with g.',
    '<b>Meiosis II.</b> The sisters come next. Two cells, each with one long and one short chromosome.',
    '<b>Four gametes:</b> two <b>Gf</b> and two <b>gF</b>. Two new kinds.'] : [
    'One cell of a pea plant, <b>Gg Ff</b>. G and g (seed color) are on the short pair. F and f (flower color) are on the long pair: two <b>different</b> pairs.',
    '<b>Metaphase I.</b> The two pairs line up. F and G stand on the same side. See the <b>swapped tips</b>: the partners <b>crossed over</b>. That tells you this is meiosis. The genes are not on those tips.',
    '<b>Anaphase I.</b> Each pair is pulled apart. F and f separate. G and g separate. This is <b>segregation</b>.',
    '<b>Meiosis II.</b> Two cells. One has F and G, the other has f and g.',
    '<b>Four gametes:</b> two <b>GF</b> and two <b>gf</b>. Only 2 kinds so far.'];
  return [prophase(side), meta(side, 'in'), ana(side), two(side), four(side)].map(function (m, i) { return { vb: VB, mv: i - 1, say: said[i], more: m, alt: 'Meiosis of a Gg Ff cell with ' + other + '. Picture ' + (i + 1) + ' of 5' }; });
}
var MOVES = ['Line up', 'Pairs separate', 'Sisters separate', 'Gametes'];
// ---- the student turns the pair. Every division's gametes STAY on the screen, under the way the F pair was facing ----
var SAY_TIPS = 'A chromosome with two colors crossed over. The genes are not on the swapped tip, so the letters do not change.';
var FOUND = ['F pair as before (F on the left)', 'F pair turned (f on the left)'];
function one(side, i) {
  var r = GAM[side][i];
  return '<svg viewBox="0 0 210 262" aria-hidden="true" style="display:block;width:100%;height:auto">' + cell(105, 105, 101) + put(r, r[0] + 47, r[1] + 47, 105, 105, 1.65) +
    '<rect x="55" y="212" width="100" height="46" rx="11" fill="#FFD100" stroke="#000"/><text x="105" y="247" font-size="34" font-weight="700" font-style="italic" text-anchor="middle" fill="#000">' + LABEL[side][i] + '</text></svg>';
}
function result(side, fresh) {
  return '<div' + (fresh ? ' class="new"' : '') + ' role="group" aria-label="' + FOUND[side] + ': gametes ' + LABEL[side].join(', ') + '" style="border:2px solid ' + (fresh ? '#000' : '#bbb') + ';border-radius:10px;padding:8px;margin:8px 0;max-width:640px"><p style="margin:0 0 6px"><b>' + FOUND[side] + '</b> gives <b><i>' + LABEL[side][0] + '</i></b> and <b><i>' + LABEL[side][2] + '</i></b></p>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">' + [0, 1, 2, 3].map(function (i) { return one(side, i); }).join('') + '</div></div>';
}
function turnIt(id) { return function (el, saved, b) {
  var h = saved && /^[td]{1,9}$/.test(saved.h) ? saved.h : '', last = '';
  function at() { var side = 0, got = [0, 0], order = []; h.split('').forEach(function (k) { if (k === 't') side = 1 - side; else { got[side] = 1; order = order.filter(function (x) { return x !== side; }).concat(side); } }); return { side: side, got: got, order: order, down: /d$/.test(h) }; }
  function draw() {
    var s = at(), n = 2 * (s.got[0] + s.got[1]);
    var say = n === 4 ? '<b>✓ All 4 kinds:</b> <i>GF, gf</i> from one way, <i>Gf, gF</i> from the other. Compare the two boxes.' : s.down ? '<b>2 kinds.</b> Now turn the F pair and divide again.' : h ? (n ? 'You turned the F pair. The G pair did not move. Now divide.' : 'You turned the F pair. Now divide.') : 'Divide the cell. Which kinds come out?';
    el.innerHTML = '<div class="fm"><p class="say msg" role="status">' + say + '</p><div class="row"><button type="button" data-u="b"' + (h ? '' : ' disabled') + '>← One back</button><button type="button" data-u="t"' + (n === 4 ? ' disabled' : '') + '>↻ Turn the F pair</button><button type="button" data-u="d"' + (s.down ? ' disabled' : '') + '>Divide ↓</button></div>' +
      (s.down ? '' : '<div class="fp"><svg viewBox="' + VB.join(' ') + '" role="img" aria-label="A cell in metaphase I with ' + (s.side ? 'the F pair turned: f is on the left' : 'F and G on the left') + '" style="display:block;width:100%;max-width:340px;height:auto">' + meta(s.side, last === 't' ? 'turn' : '') + '</svg></div>') +
      '<p><b>Kinds found: ' + n + ' of 4</b></p>' + s.order.map(function (side) { return result(side, last === 'd' && side === s.side); }).join('') + (n ? '<p class="tiny">' + SAY_TIPS + '</p>' : '') + '</div>';
  }
  el.addEventListener('click', function (e) { var g = e.target.closest('[data-u]'); if (!g || g.disabled) return; var k = g.getAttribute('data-u'); if (k === 'b' || (k === 't' && /t$/.test(h))) h = h.slice(0, -1); else h += k; last = k; draw(); b.S().v[id] = { h: h }; b.save(); var f = el.querySelector('[data-u="' + k + '"]'); (f.disabled ? el.querySelector('[data-u]:not([disabled])') : f).focus({ preventScroll: true }); });
  draw();
  return { data: function () { return { h: h }; }, check: function () { var g = at().got; return g[0] && g[1] ? { ok: true } : { ok: false, say: 'Find all four kinds first. Divide, turn the F pair, then divide again.' }; } };
}; }
// ---- find the rule: ONE small move on each screen. 1 pair, 2 pairs, predict 3, then say the rule ----
var PAIRS = [['F', 'f'], ['G', 'g'], ['H', 'h']];
function pairPic(k) {   // k pairs of chromosomes side by side, the new one ringed
  var o = '', i;
  for (i = 0; i < k; i++) {
    var x = i * 130, src = i === 0 ? [BARE[0], BARE[1]] : [BARE[2], BARE[3]], tall = i === 0 ? 150 : i === 1 ? 118 : 96;
    o += (i === k - 1 && k > 1 ? '<rect x="' + (x + 6) + '" y="4" width="118" height="192" rx="14" fill="#fff6c2" stroke="#000" stroke-width="2"/>' : '') +
      src.map(function (r, j) { return '<svg x="' + (x + 38 + j * 28) + '" y="' + (10 + (150 - tall) / 2) + '" width="26" height="' + tall + '" viewBox="' + r.join(' ') + '" preserveAspectRatio="none"><image href="' + CHROM + '" width="' + W + '" height="' + H + '"/></svg>' + word(x + 24 + j * 82, 96, PAIRS[i][j]); }).join('');
  }
  return '<svg viewBox="0 0 ' + k * 130 + ' 200" role="img" aria-label="' + k + ' heterozygous ' + (k > 1 ? 'pairs' : 'pair') + '" style="display:block;width:100%;max-width:' + k * 130 + 'px;height:auto">' + o + '</svg>';
}
function forks(k) {   // every kind, as a tree that splits once for each pair
  var N = Math.pow(2, k), H2 = N * 34, o = '', c, i;
  function y(col, n) { return (n + .5) * H2 / Math.pow(2, col); }
  for (c = 1; c <= k; c++) for (i = 0; i < Math.pow(2, c); i++) {
    var x = 34 + (c - 1) * 66, px = c === 1 ? 4 : x - 66 + 15, py = c === 1 ? H2 / 2 : y(c - 1, Math.floor(i / 2));
    o += '<g class="tw" style="animation-delay:' + ((c - 1) * .5) + 's"><path d="M' + px + ' ' + py + 'L' + (x - 15) + ' ' + y(c, i) + '" stroke="#555" stroke-width="2.5"/><text x="' + x + '" y="' + (y(c, i) + 8) + '" font-size="24" font-weight="700" font-style="italic" text-anchor="middle" fill="#000">' + PAIRS[c - 1][i % 2] + '</text></g>';
  }
  for (i = 0; i < N; i++) { var g = ''; for (c = 0; c < k; c++) g += PAIRS[c][(i >> (k - 1 - c)) & 1]; o += '<g class="tw" style="animation-delay:' + (k * .5) + 's"><rect x="' + (34 + k * 66 - 30) + '" y="' + (y(k, i) - 14) + '" width="66" height="28" rx="8" fill="#FFD100" stroke="#000"/><text x="' + (34 + k * 66 + 3) + '" y="' + (y(k, i) + 7) + '" font-size="21" font-weight="700" font-style="italic" text-anchor="middle" fill="#000">' + g + '</text></g>'; }
  var w = 34 + k * 66 + 40;
  return '<svg viewBox="0 0 ' + w + ' ' + H2 + '" role="img" aria-label="' + N + ' kinds of gametes" style="display:block;width:100%;max-width:' + w + 'px;height:auto">' + o + '</svg>';
}
function ruleIt(id) { return function (el, saved, b) {
  var s = saved && saved.st >= 1 && saved.st <= 5 ? JSON.parse(JSON.stringify(saved)) : { st: 1, ok: false, sure: '', pick: 0 }, say = '';
  var HOW = { guess: 'Guessing', think: 'Think so', sure: 'Sure' };
  function btn(a, t, on, off) { return '<button type="button" data-a="' + a + '" aria-pressed="' + !!on + '"' + (on ? ' style="background:#FFD100;border-color:#000;color:#000"' : '') + (off ? ' disabled' : '') + ' >' + t + '</button>'; }
  function nums(list, off) { return '<div class="row">' + list.map(function (v) { return btn('n' + v, v, false, off); }).join('') + '</div>'; }
  function draw() {
    var k = Math.min(s.st, 3), o = (s.st < 5 ? '<style>.now [data-model]{display:none}</style>' : '') + '<div class="fm" style="display:block" data-st="' + s.st + '"><p style="font-size:1.3em;margin:0" aria-label="Part ' + Math.min(s.st, 4) + ' of 4">' + [1, 2, 3, 4].map(function (i) { return i < s.st ? '●' : i === s.st ? '◉' : '○'; }).join(' ') + '</p>';
    if (s.st <= 3) {
      o += '<p class="q"><b>' + k + (k > 1 ? ' pairs' : ' pair') + '.</b> ' + (s.ok ? '' : k === 3 ? 'Predict: how many kinds?' : 'How many kinds of gametes?') + '</p>' + pairPic(k);
      if (s.ok) o += forks(k) + '<p class="msg ok"><b>' + Math.pow(2, k) + ' kinds.</b> ' + (k === 1 ? 'The pair splits: F or f.' : k === 2 ? 'Each one split again.' : 'Each one split again.' + (s.sure ? ' You were: ' + HOW[s.sure] + '.' : '')) + '</p><div class="row"><button type="button" class="go" data-a="next">' + (k < 3 ? 'Add a pair' : 'Say the rule') + '</button></div>';
      else if (k === 3) o += '<p>How sure are you?</p><div class="row">' + Object.keys(HOW).map(function (h) { return btn('s' + h, HOW[h], s.sure === h); }).join('') + '</div>' + nums([6, 8, 9], !s.sure);
      else o += nums(k === 1 ? [1, 2, 4] : [2, 3, 4]);
    } else if (s.st === 4) o += '<p class="q">1 pair: <b>2</b>. 2 pairs: <b>4</b>. 3 pairs: <b>8</b>.<br>A new pair…</p><div class="row">' + btn('ra', 'adds 2') + btn('rx', 'doubles it') + '</div>';
    else o += '<p class="msg ok" style="font-size:1.25em">Kinds = <b>2<sup>n</sup></b><br>n = heterozygous pairs</p><div class="row"><button type="button" data-a="again">See it again</button></div>';
    el.innerHTML = o + (say ? '<p class="msg bad" role="status">' + say + '</p>' : '') + '</div>';
  }
  function act(a) {
    var v = a.slice(1); say = '';
    if (a === 'next') { s.st++; s.ok = false; }
    else if (a === 'again') { s = { st: 1, ok: false, sure: '', pick: 0 }; }
    else if (a === 'rx') s.st = 5;
    else if (a === 'ra') say = 'Look: from 4 to 8 is 4 more, not 2.';
    else if (a[0] === 's') s.sure = v;
    else if (a[0] === 'n') { s.pick = +v; if (+v === Math.pow(2, s.st)) s.ok = true; else say = (s.st === 3 && +v === 6 ? 'That counts the letters. Every one of the 4 kinds splits in two.' : s.st === 1 ? 'One pair: F goes to one gamete, f to another.' : 'F can go with G or g. So can f. Count those.') + (s.st === 3 && s.sure === 'sure' ? ' <b>Sure and wrong:</b> watch this one.' : ''); }
    draw(); b.S().v[id] = s; b.save(); var f = el.querySelector('[data-a="' + a + '"]:not([disabled])') || el.querySelector('[data-a]:not([disabled])'); if (f) f.focus({ preventScroll: true });
  }
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (t && !t.disabled) act(t.getAttribute('data-a')); });
  draw();
  return { data: function () { return s; }, check: function () { return s.st === 5 ? { ok: true } : { ok: false, say: 'Finish the four dots first.' }; } };
}; }
var START = '<svg viewBox="0 0 560 420" role="img" aria-label="A pea cell with a long pair of chromosomes carrying F and f, and a short pair carrying G and g" style="display:block;width:100%;max-width:340px;height:auto">' + prophase(0) + '</svg><p>A pea plant with yellow seeds and purple flowers: <b>Gg Ff</b>. G and g are on one pair of chromosomes. F and f are on another pair.</p>' + CREDIT;
// ---- the picture a question is about ----
function view1(vb, inner, alt, wide) { return '<svg viewBox="' + vb.join(' ') + '" role="img" aria-label="' + alt + '" style="display:block;width:100%;max-width:' + (wide || 320) + 'px;height:auto">' + inner + '</svg>'; }
function word(x, y, t) { return '<text x="' + x + '" y="' + y + '" font-size="30" font-weight="700" font-style="italic" text-anchor="middle" fill="#000">' + t + '</text>'; }
// one chromosome without its letter: 0, 1 = the long pair, 2, 3 = the short pair; blue = a red one shown blue
var BARE = [[489, 274, 17, 72], [506, 274, 17, 72], [489, 348, 17, 56], [506, 348, 17, 56]];
function bare(i) { var m = MX[0]; return put(BARE[i], m[0], m[1], 200, 190, 2.3); }
var DISH = '<ellipse cx="200" cy="190" rx="170" ry="180" fill="#fdebd0" stroke="#c98a4b" stroke-width="4"/>';
function lettered(l, r, l2, r2) { return view1([0, 0, 400, 380], DISH + bare(0) + bare(1) + bare(2) + bare(3) + word(130, 100, l) + word(270, 100, r) + word(130, 320, l2) + word(270, 320, r2), 'A cell with two pairs of chromosomes: ' + [l, r, l2, r2].join(', ')); }
var TWO = view1([60, 0, 440, 420], meta(0, ''), 'A cell in metaphase I with two pairs, F and G on the same side') + CREDIT;
var BOTHWAYS = view1([0, 0, 1140, 420], meta(0, '') + '<g transform="translate(580 0)">' + meta(1, '') + '</g>', 'Two cells in metaphase I: the F pair stands one way in the first and the other way in the second', 620) + CREDIT;
var FFPIC = lettered('F', 'F', 'G', 'g') + CREDIT;
var TTRR = lettered('T', 't', 'R', 'r') + CREDIT;
var GUESS = ['2 kinds', '4 kinds', '8 kinds', '16 kinds'];
// the honest look back: what was said, how sure, and the answer
function back(b) {
  var S = b.S(), g = S.v.as_g, su = S.sure.as_g, right = g !== undefined && +g === 1, how = { guess: 'Guessing', think: 'Think so', sure: 'Sure' }[su];
  if (g === undefined) return '<p><b>It is 4 kinds:</b> GF, gf, Gf, gF.</p>';
  return '<p class="msg' + (right ? ' ok' : ' bad') + '">At the start you said <b>' + GUESS[+g] + '</b>' + (how ? ', and you were <b>' + how + '</b>' : '') + '. It is <b>4 kinds</b>. ' +
    (right ? (su === 'sure' ? 'Right, and you knew it.' : 'Right. Now you can be sure, because you can say why.') : su === 'sure' ? '<b>Sure and wrong:</b> watch out for this idea. It felt right.' : 'So something has to change in your picture.') + '</p>';
}
function again(id, words) { return '<button type="button" data-re="' + id + '">' + words + '</button>'; }
var NEXT = '<p>Which part is still unclear? Open it again. After it you come back here.</p><div class="row">' + again('as_w1', 'How the chromosomes move') + again('as_t', 'Why turning gives new kinds') + again('as_ff', 'Which pairs count in 2ⁿ') + '</div><p><a href="../advanced/optional.html#build">Gamete Builder: list the gametes for 4 and 5 genes</a></p>';
window.ASSORT10 = { name: 'Two genes, four gametes', doneMsg: 'Now you know why. In lab you put these gametes into a Punnett square.', seq: [
  { id: 'as_g', type: 'ask', why: false, sure: true, lead: 'Guess first', q: 'How many <b>different</b> kinds of gametes can this plant make?', html: START, opts: GUESS },
  { id: 'as_w1', type: 'model', sheet: false, lead: 'Watch one cell', make: F.film('as_w1', way(0), { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'One cell gave two kinds: GF and gf.' },
  { id: 'as_p', html: TWO, type: 'ask', sure: true, a: 0, lead: 'Predict', q: 'In another cell of the same plant, the long F pair can line up <b>the other way around</b>. The short G pair stays. What gametes will that cell give?', opts: ['Gf and gF', 'GF and gf again', 'Gg and Ff'], x: 'F now travels with g, and f travels with G.', hints: ['Each gamete gets one chromosome of each pair. Which two are now on the same side?'], draft: true, src: SRC },
  { id: 'as_w2', type: 'model', sheet: false, lead: 'Check your prediction', make: F.film('as_w2', way(1), { moves: MOVES }), btn: 'I saw all five', play: F.all, html: CREDIT, x: 'The other way of lining up gave two new kinds.' },
  { id: 'as_t', type: 'model', sheet: false, lead: 'Now you turn it', q: 'Find all four kinds of gametes.', make: turnIt('as_t'), btn: 'Go on', html: CREDIT, play: function (d) { ['d', 't', 'd'].forEach(function (k) { d.querySelector('[data-u="' + k + '"]').click(); }); }, x: '2 kinds from one way, 2 from the other way: 4 kinds.' },
  { id: 'as_one', html: TWO, type: 'ask', sure: true, a: 0, lead: 'One cell or one plant?', q: 'This plant has 2 heterozygous pairs. But look at just <b>this one cell</b>, lined up as in the picture. How many different kinds of gametes will it give?', opts: ['2 kinds', '4 kinds', '1 kind'], x: 'This one cell gives two GF and two gf: 2 kinds, because its pairs line up only one way. The whole plant has many cells, lined up both ways, so the plant makes 2<sup>2</sup> = 4 kinds.', hints: ['Think of the first cell you watched. What came out?'], draft: true, src: SRC },
  { id: 'as_rule', type: 'model', sheet: false, lead: 'Find the rule', make: ruleIt('as_rule'), btn: 'Go on', play: function (d) { var t = { 1: ['n2'], 2: ['n4'], 3: ['ssure', 'n8'], 4: ['rx'] }; for (var k = 0; k < 9; k++) { var st = d.querySelector('[data-st]'); if (!st || !t[st.getAttribute('data-st')]) break; t[st.getAttribute('data-st')].forEach(function (a) { var x = d.querySelector('[data-a="' + a + '"]'); if (x) x.click(); }); var nx = d.querySelector('[data-a="next"]'); if (nx) nx.click(); } }, x: 'Each new heterozygous pair doubles the number of kinds: 2<sup>n</sup>.', draft: true, src: SRC },
  { id: 'as_ff', html: FFPIC, type: 'num', sure: true, lead: 'Careful', label: 'A plant is Gg FF. How many different kinds of gametes can it make?', a: 2, hint: 'Turn the FF pair around. Does anything change?', quotes: [M.rule], x: 'Only Gg is heterozygous, so n = 1: GF and gF.', draft: true, src: SRC },
  { id: 'as_tr', html: TTRR, type: 'text', line: true, sure: true, lead: 'A new plant, without the picture', label: 'T = tall, t = short. R = red flowers, r = white. Write the four kinds of gametes of a Tt Rr plant.', ph: 'Four pairs of letters', hints: [M.combine, 'Start with T: it can go with R or with r. Then do the same with t.'], answer: 'TR, Tr, tR, tr', read: Gen.list(['T R', 'T r', 't R', 't r']), draft: true, src: SRC },
  { id: 'as_back', type: 'text', lead: 'Look back at your guess', html: back, label: 'What did you picture when you chose that number?', ph: 'I pictured…' },
  { id: 'as_why', html: BOTHWAYS, type: 'text', lead: 'Say why', label: 'Why 4 kinds and not 2? Use the words “pair” and “turn”.', ph: 'Because each pair…', key: '<p>The two pairs are different chromosomes. Each pair can turn either way, no matter how the other one stands. So each allele of one gene can go with either allele of the other gene.</p>' + Mastery.quote(M.assort), hints: ['What did you change in “Now you turn it”?'], draft: true, src: SRC },
  { id: 'as_next', type: 'act', sheet: false, lead: 'Your next move', html: NEXT, btn: 'I can explain it now' }
] };
})();

/* Lab 7, Chromatin, step "In the textbook": Campbell Figure 16.22 as one moving picture (Stephen, 12/27/2026: "these images need to be animated").
 * The student guesses each move, watches it, compares, and can drag the slider to pack and unpack. The pieces are cut out of the figure (images/packing), so they can move.
 * One number holds the whole picture: t = 0 double helix, 1 beads, 2 30-nm fiber, 3 loops and 300-nm fiber, 4 chromosome, 5 all together. pose(t) draws any moment. */
(function () {
'use strict';
var DIR = '../images/packing/', RATIO = .5;
// q = the guess before the move, a = the right one, cap = [from, words] while it moves, say = what happened, w = widths
var MOVES = [
  { name: 'DNA to beads', q: 'Histones are coming. What will the DNA do?', o: ['It breaks into pieces', 'It winds around them', 'It gets longer'], a: 1, ms: 14000, cap: [[0, 'The histones arrive.'], [.31, 'The DNA winds around them: in front, behind, and around once more.'], [.62, 'It happens again and again: beads on a string.']], say: 'The DNA <b>winds around histones</b>. Each bead is a <b>nucleosome</b>.', w: '2 nm → 10 nm' },
  { name: 'Beads to 30-nm fiber', q: 'How will the string of beads get thicker?', o: ['It coils up', 'More DNA is made', 'The histones leave'], a: 0, ms: 7500, cap: [[0, 'The beads pull together.'], [.35, 'The string of beads coils up.']], say: 'The string of beads <b>coils up</b> into a thick fiber. No new DNA was made.', w: '10 nm → 30 nm' },
  { name: '30-nm fiber to loops', q: 'What will the 30-nm fiber do next?', o: ['It unwinds', 'It splits into two', 'It folds into loops'], a: 2, ms: 8500, cap: [[0, 'We zoom out. The fiber looks thin now, but it is the same fiber.'], [.42, 'It folds into loops.'], [.72, 'Many loops together make a thicker fiber.']], say: 'The 30-nm fiber <b>folds into loops</b>. The loops make the 300-nm fiber.', w: '30 nm → 300 nm' },
  { name: 'Loops to chromosome', q: 'The cell prepares to divide. What happens to the 300-nm fiber?', o: ['It condenses even more', 'It goes back to thin DNA', 'It loses its DNA'], a: 0, ms: 8000, cap: [[0, 'The fiber condenses: one chromatid.'], [.62, 'Its copy is packed in the same way: the second chromatid.']], say: 'The fiber <b>condenses even more</b>. Now it is a mitotic chromosome with two sister chromatids.', w: '300 nm → 700 nm for one chromatid' }
];
var PHOTO = [[723, 206, 'a thin dark line'], [720, 214, 'a thin line with dark dots at even distances'], [653, 314, 'thick gray fibers'], [726, 607, 'many thin loops come out of a dark scaffold'], [221, 567, 'one chromosome with two chromatids']];
var NEAR = [735, 385, 340], CAM = [[20, 330, 900], [745, 318, 600], [1075, 285, 1010], [2050, 690, 450], [1950, 410, 900], [10, 285, 2790]];
// beads: picture, corner, middle of the ball. The first three stand where the figure has them; the others make the string longer
var BEADS = [['bead1', 800, 405], ['bead2', 900, 480], ['bead3', 1012, 418]], MID = { bead1: [55, 70], bead2: [57, 73], bead3: [55, 70] }, IN = { bead1: 116, bead2: 34, bead3: 113 }, OUT = { bead1: [100, 109], bead2: [110, 51], bead3: [113, 119] }, SIZE = { bead1: [110, 135], bead2: [110, 135], bead3: [113, 134] };
(function () { var x = 1125, y = 537, i; for (i = 0; i < 8; i++) { if (i % 2) { BEADS.push(['bead1', x, y - 116]); x += 100; y -= 7; } else { BEADS.push(['bead2', x, y - 34]); x += 110; y += 17; } } })();
var LINE = [[1178, 510], [1418, 470], [1598, 490], [1738, 590], [1878, 680], [2018, 750]];   // the middle of the 30-nm fiber
// chromatids: G = foot of the groove between them, up = along it, side = across it
var G = [2538, 815], UP = [.366, -.931], SIDE = [.931, .366], LOOP = [2203, 806];
var LABELS = [
  [['DNA double helix', 470, 380, 'middle', 470, 470], ['2 nm', 150, 735, 'middle', 150, 645]],
  [['nucleosome, 10 nm', 960, 368, 'middle', 1055, 440], ['DNA', 800, 590, 'middle', 806, 526]],
  [['30-nm fiber', 1330, 720, 'middle', 1330, 590]],
  [['loops', 2095, 722, 'middle', 2150, 756], ['300-nm fiber', 2400, 885, 'middle', 2385, 830]],
  [['one chromatid,', 2440, 470, 'end', 2612, 500], ['700 nm', 2440, 512, 'end'], ['300-nm fiber', 2310, 700, 'middle', 2370, 800]],
  [['2 nm', 170, 800, 'middle'], ['10 nm', 960, 690, 'middle'], ['30 nm', 1450, 720, 'middle'], ['300 nm', 1960, 865, 'middle'], ['700 nm', 2400, 480, 'middle']]
];
document.head.insertAdjacentHTML('beforeend', '<style>.k7{display:grid;gap:8px 16px;align-items:start}@media(min-width:760px){.k7{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}}.k7 svg{display:block;width:100%;height:auto;max-width:900px}.k7 p{color:#000;margin:0 0 6px}.k7 .q{font-weight:700}.k7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;fill:#000}.k7 .cap{min-height:1.5em;font-weight:700}' +
  '.k7 input[type=range]{width:100%;max-width:900px;height:44px;margin:0;accent-color:#046A38;cursor:pointer}.k7 .sl{display:block;color:#000}.k7 .sl[hidden]{display:none}.k7 .ph7{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:6px 0}.k7 .ph7 img{display:block;width:auto;height:auto;max-width:100%;max-height:112px;border-radius:6px}.k7 .ph7.all img{max-height:150px}.k7 .ph7 span{color:#000}.p7a{display:block;width:100%;max-width:350px;height:auto}.p7a text{font:700 17px "Segoe UI",Arial,sans-serif;fill:#000}.k7 .ph7.all{flex-wrap:nowrap}.k7 .ph7.all svg{min-width:0;flex:0 1 350px}.k7 .opts{display:grid;gap:6px}.k7 .opts button{text-align:left}</style>');
var EDGE = { f: 70, l: 24 };     // soft edge of a part that grows
// how the DNA runs around the ball, read from the figure: f = in front, b = behind
var WAY = {
  bead1: 'f 0 116 14 115 28 110 40 104 50 95 55 82 57 68 54 56 47 47 37 45 b 41 54 45 72 46 89 49 99 f 58 102 66 97 71 85 73 70 71 57 65 47 57 42 49 42 b 49 56 57 75 66 89 74 95 87 102 100 109',
  bead2: 'f 0 34 15 37 30 40 42 44 51 52 57 65 57 82 52 97 43 104 b 44 93 45 74 46 56 47 43 f 55 41 64 45 71 56 74 70 72 86 66 97 57 102 b 54 90 60 70 67 54 76 48 92 50 110 51',
  bead3: 'f 0 113 14 112 28 108 40 103 50 94 55 82 57 68 54 56 47 47 37 45 b 41 54 45 72 46 89 49 99 f 58 102 66 97 71 85 73 70 71 57 65 47 57 42 49 42 b 49 56 57 75 66 89 78 98 95 111 113 119'
}, WAYS = {};
// eight histones: middle of the ball, end of the tail, as in the figure
var HIS = [[36, 58, 25, 9], [50, 58, 60, 15], [66, 60, 80, 18], [73, 68, 100, 37], [29, 77, 5, 103], [40, 88, 30, 125], [66, 88, 77, 127], [54, 86, 64, 112]];
Object.keys(WAY).forEach(function (k) {     // a smooth line through the points, cut into equal small steps
  var P = [], z = 1, a = WAY[k].split(' '), i, j, D = [], L = 0, out = []; for (i = 0; i < a.length; i++) { if (a[i] === 'f') z = 1; else if (a[i] === 'b') z = 0; else { P.push([+a[i], +a[i + 1], z]); i++; } }
  function at(n) { return P[Math.max(0, Math.min(P.length - 1, n))]; }
  for (i = 0; i < P.length - 1; i++) for (j = 0; j < 20; j++) { var u = j / 20, q = [0, 1].map(function (c) { var A = at(i - 1)[c], B = at(i)[c], C = at(i + 1)[c], E = at(i + 2)[c]; return .5 * (2 * B + (C - A) * u + (2 * A - 5 * B + 4 * C - E) * u * u + (3 * B - A - 3 * C + E) * u * u * u); }); D.push([q[0], q[1], at(i)[2]]); }
  D.push(P[P.length - 1]); var S = [0]; for (i = 1; i < D.length; i++) S.push(L += Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
  for (i = 0, j = 0; i <= 200; i++) { var s = L * i / 200; while (j < D.length - 2 && S[j + 1] < s) j++; var f = cl((s - S[j]) / (S[j + 1] - S[j])); out.push([mix(D[j][0], D[j + 1][0], f), mix(D[j][1], D[j + 1][1], f), D[j][2]]); }
  WAYS[k] = out;
});
function wind(k, p) {     // the string when the part p of it lies around the ball: d in front, d behind, the loose end, and how much of the loose end is in front
  var w = WAYS[k], n = p * 200, i = Math.min(199, Math.floor(n)), f = n - i, P = [mix(w[i][0], w[i + 1][0], f), mix(w[i][1], w[i + 1][1], f)], d = ['', ''], j, last = -1, E = w[200], sl = k === 'bead2' ? 0 : .25, at = function (n) { n = Math.max(0, Math.min(200, n)); var m = Math.min(199, Math.floor(n)); return [mix(w[m][0], w[m + 1][0], n - m), mix(w[m][1], w[m + 1][1], n - m)]; }, a = at(n - 11), b = at(n + 11), T = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(T[0], T[1]) || 1, far = Math.hypot(E[0] - P[0], E[1] - P[1]), h = Math.min(.55 * far, 46), g = Math.min(.4 * far, 34), top = 0;
  for (j = 0; j <= i; j++) { var z = w[j][2]; if (z !== last) { if (last >= 0) d[last] += 'L' + w[j][0].toFixed(1) + ' ' + w[j][1].toFixed(1); d[z] += 'M'; last = z; } else d[z] += 'L'; d[z] += w[j][0].toFixed(1) + ' ' + w[j][1].toFixed(1); }
  d[last] += 'L' + P[0].toFixed(1) + ' ' + P[1].toFixed(1);
  for (j = -9; j <= 9; j++) top += w[Math.max(0, Math.min(200, i + j))][2] / 19;     // it goes behind little by little, no jump
  return { f: d[1], b: d[0], top: top, end: 'M' + P[0].toFixed(1) + ' ' + P[1].toFixed(1) + 'C' + (P[0] + T[0] / l * h).toFixed(1) + ' ' + (P[1] + T[1] / l * h).toFixed(1) + ' ' + (E[0] - g).toFixed(1) + ' ' + (E[1] - g * sl).toFixed(1) + ' ' + E[0] + ' ' + E[1] };
}
function rope(k) { return '<g data-r="' + k + '"><path fill="none" stroke="#2273a8" stroke-width="6" stroke-linejoin="round"/><path fill="none" stroke="#5ba9d8" stroke-width="2.4" stroke-linejoin="round"/></g>'; }
function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function part(t, a, b) { return cl((t - a) / (b - a)); }                 // how far t is between a and b
function ez(x) { return x * x * (3 - 2 * x); }
function mix(a, b, p) { return a + (b - a) * p; }
function im(n, x, y, w, h, more) { return '<image href="' + DIR + n + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (more || '') + '/>'; }
function onLine(x) { for (var i = 1; i < LINE.length - 1 && x > LINE[i][0]; i++); var a = LINE[i - 1], b = LINE[i]; return mix(a[1], b[1], cl((x - a[0]) / (b[0] - a[0]))); }
function petals() {     // one line: the fiber comes in and makes eight loops around the scaffold
  var d = 'M2096 780', i, u; for (i = 0; i <= 320; i++) { u = Math.PI + i / 320 * 2 * Math.PI; d += 'L' + (LOOP[0] + 46 * Math.cos(u) + 24 * Math.cos(7 * u)).toFixed(1) + ' ' + (LOOP[1] + 42 * Math.sin(u) - 22 * Math.sin(7 * u)).toFixed(1); } return d;
}
function build(uid) {
  function soft(k, x) { return '<mask id="' + uid + k + '" maskUnits="userSpaceOnUse" x="1000" y="200" width="1900" height="800"><rect data-c="' + k + 'r" x="' + x + '" y="200" width="0" height="800" fill="#fff"/><rect data-c="' + k + 'e" x="' + x + '" y="200" width="' + EDGE[k] + '" height="800" fill="url(#' + uid + 'g)"/></mask>'; }
  var h = '<defs><linearGradient id="' + uid + 'g"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' + soft('f', 1100) + soft('l', 2118) + '<clipPath id="' + uid + 'c"><polygon data-c="cl" points="0,0"/><polygon data-c="cr" points="0,0"/></clipPath></defs>';
  h += im('helix', 40, 440, 750, 220);
  h += BEADS.map(function () { return '<g data-k="join">' + rope('j') + '</g>'; }).join('');
  BEADS.forEach(function (b, i) {
    var z = SIZE[b[0]], n = b[0].slice(-1);
    h += '<g data-bead="' + i + '"><g data-k="raw" transform="translate(' + b[1] + ' ' + b[2] + ')">' + rope('b') + rope('eb') + '<g data-k="his">' + (i < 5 ? HIS.map(function (x, j) { return '<g data-h="' + j + '">' + im('histone', -84, -76, 120, 110) + '</g>'; }).join('') : '') + '</g><g data-k="core">' + im('core' + n, 0, 0, z[0], z[1]) + '</g>' + rope('f') + rope('ef') + '</g>' +
      '<g data-k="art">' + im(b[0], b[1], b[2], z[0], z[1]) + '</g></g>';
  });
  h += '<g data-k="fiber" mask="url(#' + uid + 'f)">' + im('fiber', 1118, 300, 1672, 590) + '</g>';
  h += '<g data-k="petals"><path d="' + petals() + '" pathLength="100" stroke-dasharray="100" fill="none" stroke="#7d4a9e" stroke-width="10" stroke-linejoin="round"/><path d="' + petals() + '" pathLength="100" stroke-dasharray="100" fill="none" stroke="#bd93d6" stroke-width="5" stroke-linejoin="round"/></g>';
  h += '<g data-k="loops" mask="url(#' + uid + 'l)">' + im('fiber', 1118, 300, 1672, 590) + '</g><g clip-path="url(#' + uid + 'c)">' + im('fiber', 1118, 300, 1672, 590) + '</g>';
  return h + '<g data-k="labels"></g>';
}
// the parts of a chromosome, on his colored photo: red ends = telomeres (Stephen, 12/27/2026)
function parts(color) {
  function l(y, t, to) { return to.map(function (p) { return '<path d="M168 ' + (y - 6) + 'L' + p[0] + ' ' + p[1] + '" stroke="#000" stroke-width="2.5"/>'; }).join('') + '<text x="174" y="' + y + '">' + t + '</text>'; }
  return '<svg class="p7a" viewBox="0 0 350 306" role="img" aria-label="A chromosome with labels: telomeres at both ends, two sister chromatids, centromere at the narrow place"><image href="' + DIR + color + '.webp" x="4" y="3" width="111" height="300"/>' +
    l(24, 'telomeres', [[98, 14]]) + l(80, 'two sister chromatids', [[36, 72], [88, 82]]) + l(130, 'centromere', [[78, 122]]) + l(286, 'telomeres', [[98, 280]]) + '</svg>';
}
var count = 0;
function make(box, saved, b) {
  var id = make.id, s = { n: 0, g: [] }, t, raf = 0, still = false, uid = 'k7' + (++count), redo = -1, whole = false, cur = 0;
  if (saved && typeof saved.n === 'number') { s.n = Math.max(0, Math.min(4, saved.n)); s.g = Array.isArray(saved.g) ? saved.g.slice(0, 4) : []; }
  t = s.n; whole = s.n > 3; if (whole) t = 5;
  box.innerHTML = '<div class="k7"><div><svg role="img" preserveAspectRatio="xMidYMid meet">' + build(uid) + '</svg><label class="sl" hidden><span>Drag: pack it and unpack it</span><input type="range" min="0" max="100" step="1"></label><div class="fin" hidden><div class="ph7 all"><img src="../images/pack-5-photo.webp" width="221" height="567" alt="Electron microscope photo: one chromosome with two chromatids">' + parts('blue') + '</div><p>Every chromosome is packed like this. Here is the photo, and the same photo in color with its parts.</p><p><b>Centromere:</b> the narrow place. It holds the two sister chromatids together.<br><b>Telomeres:</b> the ends of the chromosome (red).</p></div><p>Campbell Biology, Figure 16.22</p></div><div class="say7"></div></div>';
  var svg = box.querySelector('svg'), say = box.querySelector('.say7'), sl = box.querySelector('.sl'), bar = sl.querySelector('input'), lab = svg.querySelector('[data-k="labels"]'), last = '';
  function q(k) { return svg.querySelector('[data-k="' + k + '"]'); } function c(k) { return svg.querySelector('[data-c="' + k + '"]'); }
  function op(e, v) { e.setAttribute('opacity', v.toFixed(3)); e.style.display = v > 0 ? '' : 'none'; }
  function rp(g, d) { g.firstChild.setAttribute('d', d); g.lastChild.setAttribute('d', d); }
  var beads = [].map.call(svg.querySelectorAll('[data-bead]'), function (g) { function f(x) { return g.querySelector(x); } return { raw: f('[data-k="raw"]'), art: f('[data-k="art"]'), his: f('[data-k="his"]'), core: f('[data-k="core"]'), hs: [].slice.call(g.querySelectorAll('[data-h]')), f: f('[data-r="f"]'), b: f('[data-r="b"]'), ef: f('[data-r="ef"]'), eb: f('[data-r="eb"]') }; }), pet = [].slice.call(q('petals').children), joins = [].slice.call(svg.querySelectorAll('[data-k="join"]'));
  function cam(t) {
    var i = Math.min(4, Math.floor(t)), f = t - i, A = CAM[i], B = CAM[i + 1]; if (!i) { if (f < .6) { B = NEAR; f = part(f, 0, .22); } else { A = NEAR; f = part(f, .62, .8); } }
    var p = ez(i === 0 ? f : i === 2 ? part(f, 0, .4) : i === 1 ? part(f, .05, .6) : part(f, 0, .45)), r = i === 4 ? mix(RATIO, .225, p) : RATIO;
    // to the middle of the next place; the width changes with it
    var w = mix(A[2], B[2], p), x = mix(A[0], B[0], p), y = mix(A[1], B[1], p); return [x, y, w, w * r];
  }
  function half(from, to, dir) {      // a slab on one side of the groove, from .. to along it, with round ends
    var P = [], o; for (o = 0; o <= 100; o += 10) P.push([to - Math.pow((o - 45) / 45, 2) * 26, o]); P.push([from, 400], [from, 0]);
    return P.map(function (p) { return (G[0] + UP[0] * p[0] + SIDE[0] * p[1] * dir).toFixed(1) + ',' + (G[1] + UP[1] * p[0] + SIDE[1] * p[1] * dir).toFixed(1); }).join(' ');
  }
  function grow(k, x, w) { w = Math.max(0, w); c(k + 'r').setAttribute('width', Math.max(0, w - EDGE[k] + (w > EDGE[k] ? 2 : 0)).toFixed(1)); c(k + 'e').setAttribute('x', (x + Math.max(0, w - EDGE[k])).toFixed(1)); }
  function pose(now) {
    t = now; var v = cam(t), m1 = part(t, 0, 1), m2 = part(t, 1, 2), m3 = part(t, 2, 3), m4 = part(t, 3, 4), front = mix(1118, 2010, ez(part(m2, .3, .98)));
    svg.setAttribute('viewBox', v.map(function (x) { return x.toFixed(1); }).join(' '));
    var at = [];
    beads.forEach(function (o, i) {
      var B = BEADS[i], mid = MID[B[0]], cx = B[1] + mid[0], cy = B[2] + mid[1], k = Math.min(i, 4), come = i ? .48 + .02 * k : .12, go = i ? .65 + .03 * k : .3, stop = i ? go + .18 : .6, art = part(m1, stop, stop + .03);
      // the first bead slowly and near, then the others
      op(o.raw, art < 1 ? 1 : 0);
      if (art < 1) {
        var ball = part(m1, come + .15, come + .19), run = part(m1, go, stop), x = wind(B[0], (run + ez(run)) / 2);
        op(o.core, ball); op(o.his, m1 > come ? 1 - part(m1, come + .18, come + .2) : 0);
        o.hs.forEach(function (g, j) {      // eight histones fly in and make one ball
          var p = ez(part(m1, come + j * .008, come + .1 + j * .008)), up = j % 2 ? 1 : -1, H = HIS[j], turn = Math.atan2(H[3] - H[1], H[2] - H[0]) * 180 / Math.PI + 138;
          g.setAttribute('transform', 'translate(' + mix(mid[0] + (j - 3.5) * 50, H[0], p).toFixed(1) + ' ' + mix(mid[1] + up * (190 + j * 10), H[1], p).toFixed(1) + ') rotate(' + mix(turn + up * 150, turn, p).toFixed(1) + ') scale(.43)'); });
        rp(o.f, x.f); rp(o.b, x.b); rp(o.ef, x.end); rp(o.eb, x.end); op(o.ef, x.top);
      }
      at[i] = [0, 0, 1]; if (i < 3) { op(o.art, art); return; }
      // the longer string: each bead goes to its place in the fiber, turning around the middle line
      var j = i - 3, to = 1190 + j * 92, p = ez(part(m2, .04 + j * .05, .34 + j * .075)), yy = onLine(to), turn = Math.sin(p * Math.PI * 4 + j) * 70 * Math.sin(p * Math.PI);
      at[i] = [(to - cx) * p, (yy - cy) * p + turn, 1 - part(front, to + 10, to + 90)]; op(o.art, Math.min(art, at[i][2]));
      o.art.setAttribute('transform', 'translate(' + at[i][0].toFixed(1) + ' ' + at[i][1].toFixed(1) + ')');
    });
    // the DNA between two beads is never broken
    joins.forEach(function (e, i) {
      var B = BEADS[i], y = B[2] + IN[B[0]], A = i ? BEADS[i - 1] : null, a = i ? [A[1] + OUT[A[0]][0] + at[i - 1][0] - 1, A[2] + OUT[A[0]][1] + at[i - 1][1]] : [784, 517];
      op(e, i ? Math.min(at[i - 1][2], at[i][2]) : at[i][2]); var x = B[1] + at[i][0] + 1, y2 = y + at[i][1], bend = Math.min(34, 5 + Math.abs(y2 - a[1]) * .5);
      rp(e.firstChild, 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'C' + (a[0] + bend).toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + (x - bend).toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y2.toFixed(1));
    });
    op(q('fiber'), m2 > .3 ? 1 : 0); grow('f', 1100, m3 > 0 ? mix(910, 1040, ez(part(m3, .2, .45))) + 30 * part(m3, .72, .8) : front - 1080);
    var draw = 100 - 100 * part(m3, .42, .7); pet.forEach(function (e) { e.setAttribute('stroke-dashoffset', draw.toFixed(1)); });
    op(q('petals'), m3 > .42 ? 1 - part(m3, .74, .8) : 0); op(q('loops'), part(m3, .7, .78));
    grow('l', 2118, mix(190, 350, ez(part(m3, .78, 1))) + 62 * part(m4, .1, .26));
    c('cl').setAttribute('points', m4 > .25 ? half(mix(60, -70, ez(part(m4, .25, .42))), mix(60, 510, ez(part(m4, .25, .64))), -1) : '0,0');
    c('cr').setAttribute('points', m4 > .6 ? half(-60, mix(-55, 510, ez(part(m4, .64, .97))), 1) : '0,0');
    labels(v[2]);
  }
  function labels(w) {
    var i = Math.round(t), key = i + '|' + w.toFixed(0) + '|' + svg.clientWidth; if (Math.abs(t - i) > .004) key = ''; if (key === last) return; last = key;
    if (!key) { lab.innerHTML = ''; return; }
    var u = w / (svg.clientWidth || 640), f = (svg.clientWidth < 480 ? 14 : 18) * u;
    lab.innerHTML = LABELS[i].map(function (l, j) { var y = l[0] === '700 nm' && i === 4 ? LABELS[4][0][2] + f * 1.15 : l[2]; return (l[4] ? '<path d="M' + (l[3] === 'end' ? l[1] + 6 * u : l[1]) + ' ' + (l[5] > y ? (l[3] === 'end' ? y - f * .3 : y + f * .3) : y - f * .9) + 'L' + l[4] + ' ' + l[5] + '" stroke="#000" stroke-width="' + 2 * u + '"/>' : '') + '<text x="' + l[1] + '" y="' + y + '" text-anchor="' + l[3] + '" font-size="' + f.toFixed(1) + '" stroke="#fff" stroke-width="' + (4 * u).toFixed(1) + '" paint-order="stroke">' + l[0] + '</text>'; }).join('');
  }
  function photo(i) { var p = PHOTO[i]; return '<div class="ph7"><img src="../images/pack-' + (i + 1) + '-photo.webp" width="' + p[0] + '" height="' + p[1] + '" alt="Electron microscope photo: ' + p[2] + '"><span>The real thing, in an electron microscope</span></div>'; }
  function keep() { if (b && b.S && b.S()) { b.S().v[id] = { n: s.n, g: s.g }; b.save(); } }
  function go(from, to, ms, caps, end) {
    cancelAnimationFrame(raf); var t0 = 0, shown = -1; still = true; bar.disabled = true;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) ms = 1;
    function step(now) {
      if (!t0) t0 = now; var p = cl((now - t0) / ms), k = -1; if (!box.isConnected) p = 1; pose(p < 1 ? from + (to - from) * p : to); bar.value = t * 100;
      if (caps) { caps.forEach(function (x, j) { if (p >= x[0]) k = j; }); if (k !== shown) { shown = k; var e = say.querySelector('.cap'); if (e) e.textContent = caps[k][1]; } }
      if (p < 1) raf = requestAnimationFrame(step); else { still = false; bar.disabled = false; end(); }
    }
    raf = requestAnimationFrame(step);
  }
  function watch(i) {       // move i + 1
    var m = MOVES[i]; cur = i; whole = false; svg.setAttribute('aria-label', m.name);
    say.innerHTML = '<p class="q">Move ' + (i + 1) + ' of 4: ' + m.name + '</p><p class="cap" aria-live="polite"></p><div class="row"><button type="button" data-k7="skip">Skip to the end</button></div>'; sl.hidden = true; box.querySelector('.fin').hidden = true; wait();
    var top = svg.getBoundingClientRect().top; if (top < 70) window.scrollBy(0, top - 80);     // on a phone the buttons stand under the picture
    go(i, i + 1, m.ms, m.cap, function () { after(i); });
  }
  function focus(sel) { var f = say.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
  function after(i) {
    var m = MOVES[i], g = s.g[i], had = say.contains(document.activeElement) || document.activeElement === document.body;
    if (s.n < i + 1) { s.n = i + 1; keep(); }
    say.innerHTML = '<p class="q">Move ' + (i + 1) + ' of 4: ' + m.name + '</p>' + (redo < 0 && typeof g === 'number' ? '<p class="msg ' + (g === m.a ? 'ok' : 'bad') + '" role="status">' + (g === m.a ? '✓ Your guess was right.' : 'Your guess was: “' + m.o[g] + '”. Compare it with what you saw.') + '</p>' : '') +
      '<p>' + m.say + '</p><p><b>' + m.w + '</b></p>' + photo(i + 1) + '<div class="row"><button type="button" class="go" data-k7="next">' + (redo >= 0 || i > 2 ? 'See all of it' : 'Next move') + '</button><button type="button" data-k7="again">Watch again</button></div>';
    slider(); wait(); if (had) focus('.go');
  }
  function ask() {
    var m = MOVES[s.n]; svg.setAttribute('aria-label', 'The DNA after ' + s.n + ' of 4 moves');
    say.innerHTML = '<p class="q">Move ' + (s.n + 1) + ' of 4. Guess first, then watch.</p><p>' + m.q + '</p><div class="opts">' + m.o.map(function (x, j) { return '<button type="button" class="opt" data-g="' + j + '">' + x + '</button>'; }).join('') + '</div>';
    slider(); wait();
  }
  function end() {
    var ok = s.g.filter(function (x, i) { return x === MOVES[i].a; }).length; whole = true; redo = -1; svg.setAttribute('aria-label', 'All levels: double helix 2 nm, beads 10 nm, fiber 30 nm, loops 300 nm, chromatid 700 nm');
    say.innerHTML = '<p class="q">From 2 nm to 700 nm: the same DNA</p>' + (s.g.length ? '<p>You guessed <b>' + ok + ' of 4</b> moves right.</p>' : '') + '<p>Say each move in your own words. <b>Which one can you not explain yet?</b> Tap it and watch it again.</p><div class="opts">' + MOVES.map(function (m, i) { return '<button type="button" data-re="' + i + '">' + (i + 1) + '. ' + m.name + '</button>'; }).join('') + '</div>';
    slider(); wait();
  }
  function slider() { box.querySelector('.fin').hidden = !whole; sl.hidden = s.n < 1 || whole; bar.max = s.n * 100; bar.value = t * 100; bar.setAttribute('aria-label', 'Pack and unpack the DNA'); }
  function wait() { box.toggleAttribute('data-wait', !(s.n > 3 && whole)); }
  function all() { sl.hidden = true; whole = true; go(4, 5, 2600, null, end); }
  bar.addEventListener('input', function (e) { e.stopPropagation(); if (!still) pose(+bar.value / 100); });
  bar.addEventListener('change', function (e) { e.stopPropagation(); });
  box.addEventListener('click', function (e) {
    var a = e.target.closest('[data-k7]'), g = e.target.closest('[data-g]'), r = e.target.closest('[data-re]'), i;
    if (g && !still) { i = s.n; s.g[i] = +g.getAttribute('data-g'); redo = -1; return watch(i); }
    if (r && !still) { redo = +r.getAttribute('data-re'); return watch(redo); }
    if (!a) return; a = a.getAttribute('data-k7');
    if (a === 'skip') { cancelAnimationFrame(raf); still = false; bar.disabled = false; pose(cur + 1); return after(cur); }
    if (still) return;
    if (a === 'again') return watch(cur);
    if (redo >= 0 || s.n > 3) { pose(4); return all(); }
    pose(s.n); ask(); focus('.opt');
  });
  window.addEventListener('resize', function () { if (box.isConnected && !still) pose(t); });
  box.firstChild.pose7 = pose; box.firstChild.wind7 = wind;     // for the test
  // the box may not stand on the page yet: labels need its width
  pose(t); if (whole) end(); else ask(); requestAnimationFrame(function () { last = ''; pose(t); });
  return { data: function () { return { n: s.n, g: s.g }; }, check: function () { return s.n > 3 ? { ok: true } : { ok: false, say: 'Watch all four moves first.' }; } };
}
make.id = 'mv';
function play(d) { for (var i = 0; i < 12; i++) { var x = d.querySelector('[data-k7="skip"],[data-g],[data-k7="next"]'); if (!x) return; x.click(); } }
window.Pack7 = { make: make, play: play, bare: { src: DIR + 'pink.webp', w: 223, h: 603, max: 150, alt: 'A pink chromosome with red ends. No labels.', credit: 'Campbell Biology, Figure 16.22, colored' }, named: { svg: '<div>' + parts('pink') + '</div>', w: 350, h: 306, max: 350, alt: 'The same chromosome with labels: telomeres, two sister chromatids, centromere.', credit: 'Campbell Biology, Figure 16.22, colored' } };
})();

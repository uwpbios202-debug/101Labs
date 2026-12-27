/* Lab 7, Chromatin, step "In the textbook": Campbell Figure 16.22 as one moving picture (Stephen, 12/27/2026: "these images need to be animated").
 * The student guesses each move, watches it, compares, and can drag the slider to pack and unpack. The pieces are cut out of the figure (images/packing), so they can move.
 * One number holds the whole picture: t = 0 double helix, 1 beads, 2 30-nm fiber, 3 loops and 300-nm fiber, 4 chromosome, 5 all together. pose(t) draws any moment. */
(function () {
'use strict';
var DIR = '../images/packing/', RATIO = .5;
// q = the guess before the move, a = the right one, cap = [from, words] while it moves, say = what happened, w = widths
var MOVES = [
  { name: 'DNA to beads', q: 'Histones are coming. What will the DNA do?', o: ['It breaks into pieces', 'It winds around them', 'It gets longer'], a: 1, ms: 8000, cap: [[0, 'The histones arrive.'], [.5, 'The DNA winds around them.']], say: 'The DNA <b>winds around histones</b>. Each bead is a <b>nucleosome</b>.', w: '2 nm → 10 nm' },
  { name: 'Beads to 30-nm fiber', q: 'How will the string of beads get thicker?', o: ['It coils up', 'More DNA is made', 'The histones leave'], a: 0, ms: 7500, cap: [[0, 'The beads pull together.'], [.35, 'The string of beads coils up.']], say: 'The string of beads <b>coils up</b> into a thick fiber. No new DNA was made.', w: '10 nm → 30 nm' },
  { name: '30-nm fiber to loops', q: 'What will the 30-nm fiber do next?', o: ['It unwinds', 'It splits into two', 'It folds into loops'], a: 2, ms: 8500, cap: [[0, 'We zoom out. The fiber looks thin now, but it is the same fiber.'], [.42, 'It folds into loops.'], [.72, 'Many loops together make a thicker fiber.']], say: 'The 30-nm fiber <b>folds into loops</b>. The loops make the 300-nm fiber.', w: '30 nm → 300 nm' },
  { name: 'Loops to chromosome', q: 'The cell prepares to divide. What happens to the 300-nm fiber?', o: ['It condenses even more', 'It goes back to thin DNA', 'It loses its DNA'], a: 0, ms: 8000, cap: [[0, 'The fiber condenses: one chromatid.'], [.62, 'Its copy is packed in the same way: the second chromatid.']], say: 'The fiber <b>condenses even more</b>. Now it is a mitotic chromosome with two sister chromatids.', w: '300 nm → 700 nm for one chromatid' }
];
var PHOTO = [[723, 206, 'a thin dark line'], [720, 214, 'a thin line with dark dots at even distances'], [653, 314, 'thick gray fibers'], [726, 607, 'many thin loops come out of a dark scaffold'], [221, 567, 'one chromosome with two chromatids']];
var CAM = [[20, 330, 900], [745, 318, 600], [1075, 285, 1010], [2050, 690, 450], [1950, 410, 900], [10, 285, 2790]];
// beads: picture, corner, middle of the ball. The first three stand where the figure has them; the others make the string longer
var BEADS = [['bead1', 800, 405], ['bead2', 900, 480], ['bead3', 1012, 418]], MID = { bead1: [55, 70], bead2: [57, 73], bead3: [55, 70] }, IN = { bead1: 115, bead2: 34, bead3: 113 }, OUT = { bead1: [102, 107], bead2: [110, 51], bead3: [113, 119] }, SIZE = { bead1: [110, 135], bead2: [110, 135], bead3: [113, 134] };
(function () { var x = 1122, y = 537, i; for (i = 0; i < 8; i++) { if (i % 2) { BEADS.push(['bead1', x, y - 115]); x += 102; y -= 8; } else { BEADS.push(['bead2', x, y - 34]); x += 110; y += 17; } } })();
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
  '.k7 input[type=range]{width:100%;max-width:900px;height:44px;margin:0;accent-color:#046A38;cursor:pointer}.k7 .sl{display:block;color:#000}.k7 .sl[hidden]{display:none}.k7 .ph7{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:6px 0}.k7 .ph7 img{display:block;width:auto;height:auto;max-width:100%;max-height:112px;border-radius:6px}.k7 .ph7.all img{max-height:150px}.k7 .ph7 span{color:#000}.k7 .opts{display:grid;gap:6px}.k7 .opts button{text-align:left}</style>');
var EDGE = { f: 70, l: 24 };     // soft edge of a part that grows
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
  h += '<path data-k="thread" d="M784 517Q800 524 850 518T955 523T1067 532T1180 545T1290 548T1400 556T1510 556T1620 565T1740 564T2100 570" fill="none" stroke="#2f86bd" stroke-width="6"/>' + im('helix', 40, 440, 750, 220);
  h += BEADS.map(function () { return '<path data-k="join" fill="none" stroke="#2f86bd" stroke-width="6"/>'; }).join('');
  BEADS.forEach(function (b, i) {
    var c = [b[1] + MID[b[0]][0], b[2] + MID[b[0]][1]], j;
    h += '<g data-bead="' + i + '">'; if (i < 5) { h += '<g data-k="raw">'; for (j = 0; j < 8; j++) h += '<g data-h="' + j + '">' + im('histone', -84, -76, 120, 110) + '</g>';
      h += [-3, 11].map(function (x) { return '<ellipse data-k="wind" cx="' + (c[0] + x) + '" cy="' + c[1] + '" rx="13" ry="33" pathLength="100" stroke-dasharray="100" fill="none" stroke="#2f86bd" stroke-width="6"/>'; }).join('') + '</g>'; }
    h += '<g data-k="art">' + im(b[0], b[1], b[2], SIZE[b[0]][0], SIZE[b[0]][1]) + '</g></g>';
  });
  h += '<g data-k="fiber" mask="url(#' + uid + 'f)">' + im('fiber', 1118, 300, 1672, 590) + '</g>';
  h += '<g data-k="petals"><path d="' + petals() + '" pathLength="100" stroke-dasharray="100" fill="none" stroke="#7d4a9e" stroke-width="10" stroke-linejoin="round"/><path d="' + petals() + '" pathLength="100" stroke-dasharray="100" fill="none" stroke="#bd93d6" stroke-width="5" stroke-linejoin="round"/></g>';
  h += '<g data-k="loops" mask="url(#' + uid + 'l)">' + im('fiber', 1118, 300, 1672, 590) + '</g><g clip-path="url(#' + uid + 'c)">' + im('fiber', 1118, 300, 1672, 590) + '</g>';
  return h + '<g data-k="labels"></g>';
}
var count = 0;
function make(box, saved, b) {
  var id = make.id, s = { n: 0, g: [] }, t, raf = 0, still = false, uid = 'k7' + (++count), redo = -1, whole = false, cur = 0;
  if (saved && typeof saved.n === 'number') { s.n = Math.max(0, Math.min(4, saved.n)); s.g = Array.isArray(saved.g) ? saved.g.slice(0, 4) : []; }
  t = s.n; whole = s.n > 3; if (whole) t = 5;
  box.innerHTML = '<div class="k7"><div><svg role="img" preserveAspectRatio="xMidYMid meet">' + build(uid) + '</svg><label class="sl" hidden><span>Drag: pack it and unpack it</span><input type="range" min="0" max="100" step="1"></label><div class="fin" hidden><div class="ph7 all"><img src="../images/pack-5-photo.webp" width="221" height="567" alt="Electron microscope photo: one chromosome with two chromatids"><img src="' + DIR + 'blue.webp" width="223" height="603" alt="The same photo, colored blue"><img src="' + DIR + 'pink.webp" width="223" height="603" alt="The same photo, colored pink"></div><p>Every chromosome is packed like this. The photo, and the same photo in color.</p></div><p>Campbell Biology, Figure 16.22</p></div><div class="say7"></div></div>';
  var svg = box.querySelector('svg'), say = box.querySelector('.say7'), sl = box.querySelector('.sl'), bar = sl.querySelector('input'), lab = svg.querySelector('[data-k="labels"]'), last = '';
  function q(k) { return svg.querySelector('[data-k="' + k + '"]'); } function c(k) { return svg.querySelector('[data-c="' + k + '"]'); }
  function op(e, v) { e.setAttribute('opacity', v.toFixed(3)); e.style.display = v > 0 ? '' : 'none'; }
  var beads = [].map.call(svg.querySelectorAll('[data-bead]'), function (g) { return { g: g, raw: g.querySelector('[data-k="raw"]'), art: g.querySelector('[data-k="art"]'), hs: [].slice.call(g.querySelectorAll('[data-h]')), wind: [].slice.call(g.querySelectorAll('[data-k="wind"]')) }; }), pet = [].slice.call(q('petals').children), joins = [].slice.call(svg.querySelectorAll('[data-k="join"]'));
  function cam(t) {
    var i = Math.min(4, Math.floor(t)), f = t - i, A = CAM[i], B = CAM[i + 1], p = ez(i === 2 ? part(f, 0, .4) : i === 0 ? part(f, 0, .3) : i === 1 ? part(f, .05, .6) : part(f, 0, .45)), r = i === 4 ? mix(RATIO, .225, p) : RATIO;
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
    op(q('thread'), 1 - part(m1, .85, 1));
    var at = [];
    beads.forEach(function (o, i) {
      var B = BEADS[i], mid = MID[B[0]], cx = B[1] + mid[0], cy = B[2] + mid[1], k = Math.min(i, 4) * .035, art = part(m1, .72 + k * .6, .8 + k * .6);
      if (o.raw) {
        op(o.raw, m1 > .02 ? 1 - part(m1, .78 + k * .6, .85 + k * .6) : 0);
        o.hs.forEach(function (g, j) {      // eight histones fly in and make one ball
          var p = ez(part(m1, .1 + k + j * .02, .4 + k + j * .02)), up = j % 2 ? 1 : -1, sx = cx + (j - 3.5) * 46, sy = cy + up * (240 + j * 14), ex = cx + (j % 2 ? 9 : -9), ey = cy - 27 + Math.floor(j / 2) * 18;
          g.setAttribute('transform', 'translate(' + mix(sx, ex, p).toFixed(1) + ' ' + mix(sy, ey, p).toFixed(1) + ') scale(.46) rotate(' + mix(up * 160, (j % 2 ? 100 : -10) + (Math.floor(j / 2) - 1.5) * (j % 2 ? 26 : -26), p).toFixed(0) + ')'); });
        o.wind.forEach(function (e, j) { e.setAttribute('stroke-dashoffset', (100 - 100 * part(m1, .5 + k + j * .1, .62 + k + j * .1)).toFixed(1)); });
      }
      at[i] = [0, 0, art]; if (i < 3) { op(o.art, art); return; }
      // the longer string: each bead goes to its place in the fiber, turning around the middle line
      var j = i - 3, to = 1190 + j * 92, p = ez(part(m2, .04 + j * .05, .34 + j * .075)), yy = onLine(to), turn = Math.sin(p * Math.PI * 4 + j) * 70 * Math.sin(p * Math.PI);
      at[i] = [(to - cx) * p, (yy - cy) * p + turn, Math.min(art, 1 - part(front, to + 10, to + 90))]; op(o.art, at[i][2]);
      o.art.setAttribute('transform', 'translate(' + at[i][0].toFixed(1) + ' ' + at[i][1].toFixed(1) + ')');
    });
    // the DNA between two beads is never broken
    joins.forEach(function (e, i) {
      var B = BEADS[i], y = B[2] + IN[B[0]], A = i ? BEADS[i - 1] : null, a = i ? [A[1] + OUT[A[0]][0] + at[i - 1][0] - 4, A[2] + OUT[A[0]][1] + at[i - 1][1]] : [784, 517];
      op(e, i ? Math.min(at[i - 1][2], at[i][2]) : at[i][2]); var x = B[1] + at[i][0] + 6, y2 = y + at[i][1], bend = Math.min(34, 5 + Math.abs(y2 - a[1]) * .5);
      e.setAttribute('d', 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'C' + (a[0] + bend).toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + (x - bend).toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y2.toFixed(1));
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
  box.firstChild.pose7 = pose;     // for the test
  // the box may not stand on the page yet: labels need its width
  pose(t); if (whole) end(); else ask(); requestAnimationFrame(function () { last = ''; pose(t); });
  return { data: function () { return { n: s.n, g: s.g }; }, check: function () { return s.n > 3 ? { ok: true } : { ok: false, say: 'Watch all four moves first.' }; } };
}
make.id = 'mv';
function play(d) { for (var i = 0; i < 12; i++) { var x = d.querySelector('[data-k7="skip"],[data-g],[data-k7="next"]'); if (!x) return; x.click(); } }
window.Pack7 = { make: make, play: play };
})();

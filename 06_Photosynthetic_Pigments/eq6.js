/* Lab 6 Pre-Lab: the equation of photosynthesis as the focal point (6-15). Raise ?v= in the pages when this changes.
 * <script src="../eq6.js" data-bar="scene|journeys|light" data-hide="Write it"> puts the equation on top of the page. Without data-bar (My Sheet, Study) it only offers the pictures.
 * Eq6.scene(...) = a textbook picture with parts that move. <eq-atoms> = the atoms rearrange. */
(function () {
'use strict';
var me = document.currentScript, still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var T = 'font-family="Segoe UI,Arial,sans-serif" font-weight="700" text-anchor="middle"';
// the five parts, left to right as in the equation. t = short name on a moving part
var P = {
  co2: { n: 6, f: 'CO<sub>2</sub>', t: 'CO₂', name: 'carbon dioxide', j: 'Carbon dioxide', c: '#3f4650', s: '#e9ebee' },
  water: { n: 6, f: 'H<sub>2</sub>O', t: 'H₂O', name: 'water', j: 'Water', c: '#0b5a9e', s: '#e0effb' },
  light: { n: '', f: 'light', t: 'light', name: 'energy', j: 'Light', c: '#7a4b00', s: '#fff3c4' },
  glucose: { n: '', f: 'C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>', t: 'sugar', name: 'glucose', j: 'Glucose', c: '#0b6b43', s: '#ddf3e6' },
  oxygen: { n: 6, f: 'O<sub>2</sub>', t: 'O₂', name: 'oxygen', j: 'Oxygen', c: '#b3141c', s: '#fde6e6' }
};
var COL = { C: '#30343a', O: '#d9252b', H: '#ffffff' };
function ball(x, y, r, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + COL[k] + '" stroke="#000" stroke-width="1.5"/>'; }
function mol(k) {
  var h = '', i, a;
  if (k === 'co2') h = ball(11, 17, 9, 'O') + ball(49, 17, 9, 'O') + ball(30, 17, 11, 'C');
  if (k === 'water') h = ball(17, 23, 7, 'H') + ball(43, 23, 7, 'H') + ball(30, 14, 11, 'O');
  if (k === 'oxygen') h = ball(21, 17, 11, 'O') + ball(39, 17, 11, 'O');
  if (k === 'light') { for (i = 0; i < 8; i++) { a = i * Math.PI / 4; h += '<path d="M' + (30 + 11 * Math.cos(a)).toFixed(1) + ' ' + (17 + 11 * Math.sin(a)).toFixed(1) + 'L' + (30 + 16 * Math.cos(a)).toFixed(1) + ' ' + (17 + 16 * Math.sin(a)).toFixed(1) + '" stroke="#b36b00" stroke-width="3"/>'; } h += '<circle cx="30" cy="17" r="8.5" fill="#ffd21f" stroke="#b36b00" stroke-width="2"/>'; }
  if (k === 'glucose') { for (i = 0; i < 6; i++) { a = i * Math.PI / 3 - Math.PI / 6; h += ball((30 + 11 * Math.cos(a)).toFixed(1), (17 + 11 * Math.sin(a)).toFixed(1), 5.5, i ? 'C' : 'O'); } h += ball(12, 17, 4, 'O') + ball(48, 25, 4, 'O') + ball(48, 6, 4, 'O'); }
  return '<svg viewBox="0 0 60 34" aria-hidden="true">' + h + '</svg>';
}

// ---- pictures that move ----
// go: [{ k: part, d: path, t: other text, n: 1..5 = number of its dot }], here: [x, y, text], tags: [[x, y, text, color, size]]
var PIC = {
  tree: { src: '../images/eq-tree.jpg', w: 634, h: 1049, u: 30, us: 30, max: 340, credit: 'Campbell Biology, Figure 10.22. Moving parts added.' },
  chloroplast: { src: '../images/eq-chloroplast.jpg', w: 1316, h: 1080, u: 44, us: 56, max: 620, credit: 'Campbell Biology, Figure 10.6. Moving parts added.' },
  leaf: { src: '../images/leaf-cutaway-unlabeled.jpg', w: 850, h: 990, u: 32, us: 36, max: 460, credit: 'Campbell Biology, leaf anatomy. Moving parts added.' },
  green: { src: '../images/eq-green.jpg', w: 964, h: 969, u: 34, us: 42, max: 420, credit: 'Campbell Biology, Figure 10.8. Moving parts added.' }
};
function token(g, u) {
  var p = P[g.k], t = g.t || p.t, w = Math.max(1.5, t.length * .36 + .45) * u, lightish = g.k === 'light' && !g.c, end = g.d.match(/(-?[\d.]+)[ ,](-?[\d.]+)\s*$/);
  var body = '<ellipse rx="' + w + '" ry="' + u * .95 + '" fill="' + (g.c || (lightish ? '#ffd21f' : p.c)) + '" stroke="' + (lightish ? '#000' : '#fff') + '" stroke-width="' + u * .1 + '"/><text y="' + u * .34 + '" ' + T + ' font-size="' + u + '" fill="' + (lightish ? '#000' : '#fff') + '">' + t + '</text>';
  return '<g class="mv mv' + (g.n || 0) + '">' + (still ? '<path d="' + g.d + '" fill="none" stroke="' + p.c + '" stroke-width="' + u * .16 + '" stroke-dasharray="' + u * .4 + ' ' + u * .3 + '"/><g transform="translate(' + end[1] + ' ' + end[2] + ')">' + body + '</g>'
    : '<g opacity="0">' + body + '<set attributeName="opacity" to="1" begin="0.05s" fill="freeze"/><animateMotion dur="' + (g.s || 4) + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;.8;1" path="' + g.d + '"/></g>') + '</g>';
}
function wrap(svg, cls, calm) { return '<div class="eqs' + (cls || '') + '">' + svg + (still || calm ? '' : '<button type="button" class="eqpause">Pause</button>') + '</div>'; }
var small = innerWidth < 600;   // on a phone the words on a picture are larger, so they stay readable
function scene(name, alt, o) {
  var p = PIC[name], u = small ? p.us : p.u, h = '<image href="' + p.src + '" width="' + p.w + '" height="' + p.h + '"/>';
  (o.tags || []).forEach(function (t) { if (small && /ADP⁺|^ADP$/.test(t[2])) return; if (small && t[4]) t = [t[0], t[1], t[2], t[3], name === 'tree' ? Math.max(28, t[4]) : 54]; h += '<text x="' + t[0] + '" y="' + (t[1] + (t[4] || u) * .34) + '" ' + T + ' font-size="' + (t[4] || u) + '" fill="' + (t[3] || '#fff') + '">' + t[2] + '</text>'; });
  if (o.here) { var a = o.here, w = a[2].length * u * .56 + u, x = Math.min(p.w - w / 2 - 6, Math.max(w / 2 + 6, a[0])), y = a[1] + (a[3] || 2.4) * u;
    h += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + u * 1.25 + '" fill="none" stroke="#000" stroke-width="' + u * .3 + '"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + u * 1.25 + '" fill="none" stroke="#FFD100" stroke-width="' + u * .16 + '"/><rect x="' + (x - w / 2) + '" y="' + (y - u * .75) + '" width="' + w + '" height="' + u * 1.5 + '" rx="' + u * .3 + '" fill="#fff" stroke="#000" stroke-width="2.5"/><text x="' + x + '" y="' + (y + u * .34) + '" ' + T + ' font-size="' + u + '" fill="#000">' + a[2] + '</text>'; }
  (o.go || []).forEach(function (g) { h += token(g, u); });
  return { svg: wrap('<svg class="' + name + '" viewBox="0 0 ' + p.w + ' ' + p.h + '" role="img" aria-label="' + alt + '">' + h + '</svg>', p.max < 500 ? ' slim' : '', !(o.go || []).length), max: o.max || p.max, credit: (o.go || []).length ? p.credit : p.credit.replace(' Moving parts added.', '') };
}
var WAY = {   // the roads on each picture
  tree: { light: 'M88 85L405 190', water: 'M135 1020C200 1000 270 980 297 935L302 780L303 620L275 440C270 370 278 300 290 270L312 235L390 205', co2: 'M498 50C490 110 470 150 445 180', oxygen: 'M410 172C385 140 372 110 356 50', glucose: 'M425 250L371 320L340 400L322 550L318 730L315 900C320 950 380 955 455 980' },
  chloroplast: { light: 'M215 110L364 376', water: 'M434 56L434 420', oxygen: 'M434 640L434 952', co2: 'M929 56L929 340Q1050 360 1066 506', glucose: 'M1066 506Q1050 630 938 660L938 975' }
};
var TAGS = {
  tree: [[356, 47, 'O₂', '#fff', 27], [499, 47, 'CO₂', '#fff', 27], [312, 235, 'H₂O', '#fff', 25], [135, 1020, 'H₂O', '#fff', 25], [371, 324, 'sugar', '#fff', 30]],
  chloroplast: [[434, 56, 'H₂O'], [929, 56, 'CO₂'], [434, 952, 'O₂'], [940, 975, 'sugar'], [130, 60, 'light', '#000'], [677, 317, 'NADP⁺', '#000', 34], [675, 403, 'ADP', '#000', 34], [679, 623, 'ATP', '#000', 34], [679, 714, 'NADPH', '#000', 34]]
};
var ORDER = ['light', 'water', 'oxygen', 'co2', 'glucose'];   // the order of the dots
function whole(name, alt, keys, tags) { return scene(name, alt, { tags: tags === false ? [] : TAGS[name], go: (keys || ORDER).map(function (k) { return { k: k, d: WAY[name][k], n: ORDER.indexOf(k) + 1, s: k === 'light' ? 3 : k === 'glucose' || k === 'water' ? 5 : 4 }; }) }); }

// Water is split: a magnifier over the chloroplast. Two waters come in, light energy hits, the bonds break: O2, four H+, and four electrons that go to the chlorophyll. One clock (DUR) for all parts
function split() {
  var DUR = 11, f = small ? 1.1 : 1, k = '0;.12;.42;.62;1', cx = 905, cy = 520;
  function mv(a, b, c) { return ' transform="translate(' + c + ')">' + (still ? '' : '<animateTransform attributeName="transform" type="translate" dur="' + DUR + 's" repeatCount="indefinite" keyTimes="' + k + '" values="' + [a, b, b, c, c].join(';') + '"/>'); }
  function op(times, vals, last) { return still ? '<set attributeName="opacity" to="' + last + '"/>' : '<animate attributeName="opacity" dur="' + DUR + 's" repeatCount="indefinite" keyTimes="' + times + '" values="' + vals + '"/>'; }
  function txt(x, y, t, s, c) { return '<text x="' + x + '" y="' + y + '" ' + T + ' font-size="' + s * f + '" fill="' + (c || '#000') + '">' + t + '</text>'; }
  function atom(k2, r, a, b, c, t1, t2) {   // t1 before, t2 after the split
    var s = r * .95, y = s * .35 * f, w = k2 === 'O' ? '#fff' : '#000';
    return '<g' + mv(a, b, c) + '<circle r="' + r + '" fill="' + COL[k2] + '" stroke="#000" stroke-width="3"/>' + (t1 === t2 ? txt(0, y, t1, s, w) : '<g opacity="0">' + op('0;.42;.46;1', '1;1;0;0', 0) + txt(0, y, t1, s, w) + '</g><g opacity="' + (still ? 1 : 0) + '">' + op('0;.42;.46;1', '0;0;1;1', 1) + txt(0, y, t2, s, w) + '</g>') + '</g>';
  }
  var h = '', bonds = '', bolt = 'M-34 -250L30 -190 -4 -178 44 -112 -44 -166 -8 -180Z';
  [-1, 1].forEach(function (m) {
    var ox = m * 122, oy = -62;
    [-1, 1].forEach(function (n, i) {
      var hx = ox + n * 62, hy = oy + 66, out = n === m, ex = m * (out ? 240 : 210), ey = out ? -30 : 82;
      bonds += '<path d="M' + ox + ' ' + oy + 'L' + hx + ' ' + hy + '" stroke="#000" stroke-width="12"/>';
      h += atom('H', 38, [hx + m * 40, hy - 150], [hx, hy], [ex, ey], 'H', 'H⁺');
    });
    h += atom('O', 54, [ox + m * 40, oy - 150], [ox, oy], [m * 44, 100], 'O', 'O');
  });
  var es = [-184, -60, 60, 184].map(function (x, i) { var to = [434 - cx + [-45, 40, -40, 45][i], 520 - cy + [-10, 20, 95, 120][i]];
    return '<g opacity="' + (still ? 1 : 0) + '">' + op('0;.42;.44;1', '0;0;1;1', 1) + '<g' + mv([x, -20], [x, -20], to) + '<circle r="27" fill="#ffd21f" stroke="#000" stroke-width="3"/>' + txt(0, 11 * f, 'e⁻', 32) + '</g></g>'; }).join('');
  var p = PIC.chloroplast, u = p.u, svg = '<svg class="chloroplast split" viewBox="0 0 ' + p.w + ' ' + p.h + '" role="img" aria-label="Inside a chloroplast, enlarged: light energy splits two water molecules. They become oxygen gas, four hydrogen ions, and four electrons that go to the chlorophyll."><image href="' + p.src + '" width="' + p.w + '" height="' + p.h + '"/>' +
    txt(434, 56 + 15, 'H₂O', u / f, '#fff') + txt(434, 952 + 15, 'O₂', u / f, '#fff') + txt(130, 75, 'light', u / f) +
    '<path d="M540 480L640 330M540 640L650 740" stroke="#4B2E83" stroke-width="6"/><circle cx="' + cx + '" cy="' + cy + '" r="345" fill="#fff" stroke="#4B2E83" stroke-width="10"/><g transform="translate(' + cx + ' ' + cy + ')">' +
    '<g opacity="0">' + op('0;.2;.21;1', '1;1;0;0', 0) + txt(0, -225, 'Water comes in', 44) + '</g>' +
    '<g opacity="0">' + op('0;.21;.22;.42;.43;1', '0;0;1;1;0;0', 0) + '<path d="' + bolt + '" transform="translate(0 25) scale(1.25)" fill="#ffd21f" stroke="#b36b00" stroke-width="4"/>' + txt(-165, -205, 'light', 44) + txt(165, -205, 'energy', 44) + '</g>' +
    '<g opacity="' + (still ? 1 : 0) + '">' + op('0;.43;.44;1', '0;0;1;1', 1) + txt(0, -225, 'Water is split', 48, '#b3141c') + txt(0, -165, '2 H₂O → O₂ + 4 H⁺ + 4 e⁻', 38) + '</g>' +
    '<g opacity="0">' + op('0;.12;.14;.40;.42;1', '1;1;1;1;0;0', 0) + '<g' + (still ? '>' : '><animateTransform attributeName="transform" type="translate" dur="' + DUR + 's" repeatCount="indefinite" keyTimes="0;.12;1" values="0 -150;0 0;0 0"/>') + bonds + '</g></g>' +
    h + '<g opacity="' + (still ? 1 : 0) + '">' + op('0;.62;.64;1', '0;0;1;1', 1) + txt(0, 210, 'oxygen gas, O₂', 42) + txt(0, 262, 'hydrogen ions, H⁺', 42) + '</g>' + es + '</g>' +
    '<g opacity="' + (still ? 1 : 0) + '">' + op('0;.62;.64;1', '0;0;1;1', 1) + '<rect x="' + (385 - 215 * f) + '" y="705" width="' + 430 * f + '" height="' + 104 * f + '" rx="14" fill="#fff" stroke="#000" stroke-width="3"/>' + txt(385, 705 + 44 * f, 'electrons, e⁻,', 42) + txt(385, 705 + 88 * f, 'go to chlorophyll', 42) + '</g></svg>';
  return { svg: wrap(svg), max: p.max, credit: p.credit };
}
// The strip in its chamber (6-3, 6-4). 1 cm = 40. The solvent in the chamber (0.6 cm) stays below the origin (1 cm); only the front climbs in the paper.
function Y(cm) { return 420 - cm * 40; }
function strip(run) {
  var end = 8.4, K = '0;.04;.75;1', b = [['#e08a00', .95], ['#ead94a', .36], ['#1f7f6b', .2], ['#8fb51e', .12]];
  function an(a, l) { return still ? '' : '<animate attributeName="' + a + '" dur="9s" repeatCount="indefinite" keyTimes="' + K + '" values="' + l.join(';') + '"/>'; }
  function lab(y, t, c) { return '<text x="250" y="' + (y + 6) + '" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="18" fill="' + (c || '#000') + '">' + t + '</text><path d="M246 ' + y + 'H194" stroke="#000" stroke-width="2"/>'; }
  var h = '<rect width="400" height="450" fill="#fff"/><rect x="62" y="6" width="176" height="438" rx="14" fill="#f4f8fa" stroke="#555" stroke-width="3"/><rect x="56" y="2" width="188" height="16" rx="5" fill="#30343a"/><rect x="110" y="24" width="80" height="396" rx="2" fill="#fbfaf4" stroke="#555" stroke-width="2"/>';
  if (run) h += '<rect x="111" y="' + Y(end) + '" width="78" height="' + end * 40 + '" fill="#cfe6f3">' + an('y', [Y(.6), Y(1), Y(end), Y(end)]) + an('height', [24, 40, end * 40, end * 40]) + '</rect>';
  h += '<path d="M110 ' + Y(1) + 'H190" stroke="#333" stroke-width="2.5"/>';
  if (run) b.forEach(function (x) { var y = Y(1 + (end - 1) * x[1]) - 9; h += '<rect x="117" y="' + y + '" width="66" height="18" rx="7" fill="' + x[0] + '">' + an('y', [Y(1) - 9, Y(1) - 9, y, y]) + '</rect>'; });
  else h += '<rect x="117" y="' + (Y(1) - 7) + '" width="66" height="14" rx="7" fill="#3f8f3a"/>';
  if (run) h += '<g><path d="M110 0H190" stroke="#0b5a9e" stroke-width="3" stroke-dasharray="7 5"/>' + '<g><path d="M246 0H194" stroke="#000" stroke-width="2"/><text x="250" y="6" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="18">solvent front</text>' + (still ? '' : '<animate attributeName="opacity" dur="9s" repeatCount="indefinite" keyTimes="0;.12;.15;1" values="0;0;1;1"/>') + '</g>' + (still ? '' : '<animateTransform attributeName="transform" type="translate" dur="9s" repeatCount="indefinite" keyTimes="' + K + '" values="0 ' + [Y(.6), Y(1), Y(end), Y(end)].join(';0 ') + '"/>') + '</g>';
  if (run && still) h = h.replace(/<g><path d="M110 0H190"/, '<g transform="translate(0 ' + Y(end) + ')"><path d="M110 0H190"');
  h += '<rect x="65" y="' + Y(.6) + '" width="170" height="42" fill="#8fc4e8" opacity=".6"/><path d="M65 ' + Y(.6) + 'H235" stroke="#0b5a9e" stroke-width="3"/>' + lab(Y(1) - 6, 'origin') + '<text x="250" y="' + (Y(.6) + 24) + '" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="18">solvent</text>';
  var s = '<svg viewBox="0 0 400 450" role="img" aria-label="Drawing of a paper strip in its chamber. The solvent stays below the origin line' + (run ? ', and the solvent front climbs up the paper' : '') + '.">' + h + '</svg>';
  return { svg: run ? wrap(s) : '<div class="eqs">' + s + '</div>', max: 300, credit: 'Drawing. The solvent in the chamber stays below the origin.' };
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.eqpause'); if (!b) return;
  var s = b.parentNode.querySelector('svg'), p = s.animationsPaused(); if (p) s.unpauseAnimations(); else s.pauseAnimations(); b.textContent = p ? 'Pause' : 'Play';
});

// ---- the atoms: 6 CO2 + 12 H2O become glucose + 6 O2 + 6 H2O; 12 in and 6 out = 6 net ----
var SAY = [
  ['Six carbon dioxide and twelve water molecules go in.', '6 CO<sub>2</sub> + 12 H<sub>2</sub>O'],
  ['The energy of light splits the water. Its oxygen (blue ring) leaves as oxygen gas. Its hydrogen stays.', '6 CO<sub>2</sub> + 24 H + 6 O<sub>2</sub>'],
  ['Carbon dioxide and hydrogen are built into glucose. Six new water molecules (gold box) are left over.', 'C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 H<sub>2</sub>O + 6 O<sub>2</sub>'],
  ['Twelve water went in and six came out (gold box). So the leaf used up six. That is the net amount in the simplified equation.', '<span>12 − 6 = 6 H<sub>2</sub>O</span><br><span>6 CO<sub>2</sub> + 6 H<sub>2</sub>O</span> <span>→ C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O<sub>2</sub></span>']
];
function atoms(tall) {   // every atom with its place at stage 0, 1, 2; every bond with the stages in which it is there
  var A = [], B = [], i, j, C = [], OC = [], H = [], OW = [];
  function at(k, p, w) { A.push({ k: k, p: p, w: w }); return A.length - 1; }
  function bond(a, b, s, d) { B.push({ a: a, b: b, s: s, d: d }); }
  for (i = 0; i < 6; i++) { var x = 60 + (i % 2) * 120, y = 55 + Math.floor(i / 2) * 85; C.push(at('C', [[x, y], [x, y]])); OC.push(at('O', [[x - 32, y], [x - 32, y]]), at('O', [[x + 32, y], [x + 32, y]])); bond(C[i], OC[2 * i], [0, 1], 1); bond(C[i], OC[2 * i + 1], [0, 1], 1); }
  for (i = 0; i < 12; i++) { x = 330 + (i % 4) * 94; y = 45 + Math.floor(i / 4) * 88; var o2x = 592 + (Math.floor(i / 2) % 2) * 84 - 15 + (i % 2) * 30, o2y = 55 + Math.floor(i / 4) * 85; OW.push(at('O', [[x, y], [o2x, o2y], [o2x, o2y]], 1));
    for (j = 0; j < 2; j++) { var n = 2 * i + j; H.push(at('H', [[x + (j ? 21 : -21), y + 17], [300 + (n % 6) * 38, 45 + Math.floor(n / 6) * 56]])); bond(OW[i], H[n], [0]); } if (i % 2) bond(OW[i - 1], OW[i], [1, 2, 3], 1); }
  // glucose around (140, 150)
  var cx = 135, cy = 158, R = 50, ring = [], h = 0, wo = 0;
  function pol(r, d) { return [cx + r * Math.cos(d * Math.PI / 180), cy + r * Math.sin(d * Math.PI / 180)]; }
  function put(a, p) { A[a].p[2] = p; return a; }
  ring.push(put(OC[wo++], pol(R, -30))); [30, 90, 150, 210, 270].forEach(function (d, k) { ring.push(put(C[k], pol(R, d))); });
  for (i = 0; i < 6; i++) bond(ring[i], ring[(i + 1) % 6], [2, 3]);
  [30, 90, 150, 210].forEach(function (d, k) { var q = pol(R + 34, d), o = put(OC[wo++], q), e = put(H[h++], [q[0] + (d === 30 ? 17 : d === 90 ? 20 : -17), q[1] + (d === 90 ? 6 : d > 180 ? -13 : 13)]), g = put(H[h++], pol(R - 24, d)); bond(ring[k + 1], o, [2, 3]); bond(o, e, [2, 3]); bond(ring[k + 1], g, [2, 3]); });
  var g5 = put(H[h++], pol(R - 24, 270)), c6 = put(C[5], [cx, cy - R - 36]), o6 = put(OC[wo++], [cx + 35, cy - R - 50]); bond(ring[5], g5, [2, 3]); bond(ring[5], c6, [2, 3]); bond(c6, o6, [2, 3]);
  bond(o6, put(H[h++], [cx + 56, cy - R - 38]), [2, 3]); bond(c6, put(H[h++], [cx - 25, cy - R - 32]), [2, 3]); bond(c6, put(H[h++], [cx - 7, cy - R - 60]), [2, 3]);
  for (i = 0; i < 6; i++) { x = 345 + (i % 2) * 100; y = 45 + Math.floor(i / 2) * 85; var ow = put(OC[wo++], [x, y]); for (j = 0; j < 2; j++) bond(ow, put(H[h++], [x + (j ? 21 : -21), y + 17]), [2, 3]); }
  A.forEach(function (a) { a.p[3] = a.p[2]; if (tall) a.p = a.p.map(function (p) { return low(p); }); }); return { A: A, B: B };
}
function low(p) { return p[0] > 290 ? [p[0] - 284, p[1] + 320] : p; }
var at = 0;   // stays when the page draws again
if (window.customElements && !customElements.get('eq-atoms')) customElements.define('eq-atoms', class extends HTMLElement {
  connectedCallback() {
    if (this.firstChild) return;
    var tall = (this.clientWidth || innerWidth) < 560, M = atoms(tall), r = { C: 14, O: 12.5, H: tall ? 11 : 8.5 }, fs = function (k) { return tall ? 17.5 : r[k] * 1.2; }, self = this, h = '';
    h += '<rect class="net" x="' + (tall ? 22 : 306) + '" y="' + (tall ? 334 : 14) + '" width="178" height="302" rx="14" fill="#FFF3B0" stroke="#FFD100" stroke-width="6"/>';   // the new water stands in a gold box
    h += '<g class="bs">' + M.B.map(function () { return '<path class="bd" stroke="#000" fill="none" stroke-width="3"/>'; }).join('') + '</g>';
    h += M.A.map(function (a) { return '<g class="a"><circle r="' + r[a.k] + '" fill="' + COL[a.k] + '" stroke="' + (a.w ? '#0b5a9e' : '#000') + '" stroke-width="' + (a.w ? 5 : 1.5) + '"/><text y="' + fs(a.k) * .35 + '" ' + T + ' font-size="' + fs(a.k) + '" fill="' + (a.k === 'H' ? '#000' : '#fff') + '">' + a.k + '</text></g>'; }).join('');
    h += [[0, 1, 120, 'carbon dioxide'], [0, 0, 471, 'water'], [1, 1, 395, 'hydrogen'], [1, 3, 634, 'oxygen gas'], [2, 3, 135, 'glucose'], [2, 3, 395, 'new water']].map(function (l) { var q = tall ? low([l[2], 308]) : [l[2], 308]; return '<text class="lab" data-s="' + l[0] + '" data-e="' + l[1] + '" x="' + q[0] + '" y="' + q[1] + '" ' + T + ' font-size="19">' + l[3] + '</text>'; }).join('');
    this.innerHTML = '<div class="at2"><svg viewBox="0 0 ' + (tall ? '428 640' : '710 320') + '" role="img">' + h + '</svg><div><p class="eqline"></p><p class="eqsay" role="status"></p><p class="key"><span>' + ['C carbon', 'O oxygen', 'H hydrogen'].map(function (t) { return '<svg viewBox="0 0 22 22" aria-hidden="true">' + ball(11, 11, 9, t[0]) + '</svg> ' + t.slice(2); }).join('</span><span>') + '</span><span><svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="#d9252b" stroke="#0b5a9e" stroke-width="4"/></svg> oxygen that came in with water</span></p><div class="row"><button type="button" data-atom="-1">Back</button><button type="button" class="go" data-atom="1">Next change</button></div></div></div>';
    var G = this.querySelectorAll('g.a'), L = this.querySelectorAll('.bd'), t = 0;
    function lines(s) { M.B.forEach(function (b, i) { var on = b.s.indexOf(s) > -1, p = M.A[b.a].p[s], q = M.A[b.b].p[s], d = ''; if (on) { var l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * 3.5, y = (q[0] - p[0]) / l * 3.5; d = (b.d ? [1, -1] : [0]).map(function (k) { return 'M' + (p[0] + x * k) + ' ' + (p[1] + y * k) + 'L' + (q[0] + x * k) + ' ' + (q[1] + y * k); }).join(''); L[i].setAttribute('d', d); } L[i].style.opacity = on ? 1 : 0; }); }
    function show(first) {
      M.A.forEach(function (a, i) { var p = a.p[at]; G[i].style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; });
      clearTimeout(t); if (first || still) lines(at); else { [].forEach.call(L, function (l) { l.style.opacity = 0; }); t = setTimeout(function () { lines(at); }, 1300); }
      [].forEach.call(self.querySelectorAll('.lab'), function (l) { l.style.opacity = at >= +l.dataset.s && at <= +l.dataset.e ? 1 : 0; });
      self.querySelector('.net').style.opacity = at > 1 ? 1 : 0;
      self.querySelector('svg').setAttribute('aria-label', SAY[at][0]); self.querySelector('.eqline').innerHTML = SAY[at][1]; self.querySelector('.eqsay').textContent = SAY[at][0];
      var b = self.querySelectorAll('[data-atom]'); b[0].disabled = !at; b[1].textContent = at === 3 ? 'Play again' : 'Next change';
    }
    this.onclick = function (e) { var b = e.target.closest('[data-atom]'); if (!b) return; at = b.dataset.atom === '1' ? (at + 1) % 4 : Math.max(0, at - 1); show(); };
    show(true);
  }
});

// ---- the equation on top of the page ----
function tile(k) { var p = P[k]; return '<button type="button" data-eq="' + k + '" style="--c:' + p.c + ';--s:' + p.s + '" aria-label="' + (k === 'light' ? 'light energy' : p.name) + '"><span class="f">' + p.f + '</span>' + mol(k) + '<span class="nm">' + p.name + '</span></button>'; }
// the arrow: light energy above, chlorophyll in chloroplasts below
function arrow(up, down) { return '<span class="eqto"><span class="up">' + up + '</span><svg class="arr" viewBox="0 0 200 20" preserveAspectRatio="none" role="img" aria-label="becomes"><path d="M0 10H186" stroke="#000" stroke-width="4"/><path d="M182 1L200 10L182 19Z"/></svg><span class="down">' + down + '</span></span>'; }
function row(one, up, down) { var plus = '<span class="eqop" aria-hidden="true">+</span>'; return '<div class="eqrow"><div class="eqside">' + one('co2') + plus + one('water') + '</div>' + arrow(up, down) + '<div class="eqside">' + one('glucose') + plus + one('oxygen') + '</div></div>'; }
var plain = '<div class="eqplain">' + row(function (k) { return '<span class="f">' + (P[k].n ? P[k].n + ' ' : '') + P[k].f + '</span>'; }, 'light energy', 'chlorophyll, in chloroplasts') + '</div>';
// ---- the roads: tap a part, and the leaf shows where it comes from, what it does and where it goes. No questions ----
// at = the place on the photo (643 x 437), d = the way to it from the stop before, on = the structures that light up (leafmap6.js), then: rays that spread from here, then: its new name when it has become something else,
// then: { feed: tiny CO2 and H2O arrive, card: a ring of Lab 3 (CARD), b: cells where light bursts, m: cells where chlorophyll molecules show, soft: no gold outlines }. two = the same molecule on a second way, from stop `from` on: both layers have chloroplasts
// one chlorophyll molecule: a ring with a tail
function molecule(cls) { return '<g class="' + cls + '"><path d="M4 5Q9 8 7 12T12 19" fill="none" stroke="#fff" stroke-width="5"/><path d="M4 5Q9 8 7 12T12 19" fill="none" stroke="#0b7a35" stroke-width="2.4"/>' + [[-4, -4], [4, -4], [-4, 4], [4, 4]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#7CF29A" stroke="#064d20" stroke-width="1.8"/>'; }).join('') + '<circle r="2.4" fill="#fff" stroke="#064d20" stroke-width="1.4"/></g>'; }
var MOL = '<svg class="moli" viewBox="-11 -11 26 33" role="img" aria-label="a ring with a tail">' + molecule('') + '</svg>';
// places inside the green cells (from the traced cells, green-points.mjs). Close together in the palisade, far apart in the spongy layer
var CELLS = {
  upper: [[40, 51], [92, 45], [128, 45], [183, 43], [335, 47], [375, 47], [440, 48], [510, 49], [548, 49], [606, 46]], lower: [[35, 390], [98, 392], [168, 392], [236, 392], [299, 393], [364, 391], [527, 388], [591, 386]], guard: [[229, 38], [294, 39], [413, 383], [478, 382]],
  spongy: [[162, 190], [606, 200], [562, 220], [326, 202], [440, 215], [506, 206], [234, 230], [194, 262], [372, 246], [294, 234], [478, 258], [266, 300], [606, 274], [350, 290], [506, 300], [586, 320], [194, 322], [306, 340], [414, 330], [138, 354], [240, 356]],
  palisade: [[150, 24], [180, 38], [224, 32], [262, 28], [294, 24], [322, 32], [360, 39], [404, 36], [446, 38], [490, 33], [527, 27], [564, 31], [600, 35]].reduce(function (l, p, i) { [84, 109, 134, 159].forEach(function (y, j) { l.push([p[0] + p[1] / 2 + (j % 2 ? 3 : -3), y + (i % 2 ? 8 : 0)]); }); return l; }, [])
};
var STAR = (function () { var d = '', i, a, r; for (i = 0; i < 16; i++) { a = i * Math.PI / 8; r = i % 2 ? 4 : 12; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } return d + 'Z'; })();
function effects(f) {   // feed: tiny molecules arrive. b: bursts of light run through the leaf from the top to the bottom
  function each(k, draw) { return [].concat(f[k] || []).map(function (n) { return CELLS[n].map(draw).join(''); }).join(''); }
  return (f.feed ? feed() : '') + each('m', function (p) { return '<g transform="translate(' + p + ') scale(.95)">' + molecule('mo') + '</g>'; }) + each('b', function (p, i) { return '<g transform="translate(' + p + ')"><path class="bu" style="animation-delay:' + (p[1] / 437 * 1.6 + i % 3 * .12).toFixed(2) + 's" d="' + STAR + '"/></g>'; });
}
// tiny CO2 and H2O on their way to one chloroplast, again and again
var FEED = { co2: 'M447 428L447 385 458 330 440 270 421 200 421 132', water: 'M22 172L60 185 118 190 200 150 330 140 421 130' };
function feed() {
  var u = small ? 34 : 21, h = '', k, n;
  function tiny(k) { return k === 'co2' ? ball(-8, 0, 5, 'O') + ball(8, 0, 5, 'O') + ball(0, 0, 6, 'C') : ball(-6, 4, 4, 'H') + ball(6, 4, 4, 'H') + ball(0, 0, 6, 'O'); }
  for (k in FEED) { h += '<path class="way" d="' + FEED[k] + '"/>'; for (n = 0; n < 6; n++) h += '<g class="tiny">' + tiny(k) + (still ? '' : '<animateMotion dur="5.4s" begin="' + (-n * .9 - (k === 'co2' ? 0 : .45)) + 's" repeatCount="indefinite" path="' + FEED[k] + '"/>') + '</g>'; }
  if (still) { n = 0; h = h.replace(/<g class="tiny">/g, function () { var q = n++, w = q > 5; return '<g class="tiny" transform="translate(' + (w ? 100 + (q - 6) * 55 : 447 - q * 4) + ' ' + (w ? 185 - (q - 6) * 9 : 385 - q * 40) + ')">'; }); }
  return h + [['CO₂', 500, 418], ['H₂O', 46, 150]].map(function (t) { return '<text x="' + t[1] + '" y="' + t[2] + '" ' + T + ' font-size="' + u + '" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">' + t[0] + '</text>'; }).join('') + [[398, 96], [444, 104], [404, 158]].map(function (p, i) { return '<g transform="translate(' + p + ')"><path class="bu" style="animation-delay:' + i * .7 + 's" d="' + STAR + '"/></g>'; }).join('');
}
// ---- the rings of Lab 3, carbons numbered 1 to 6. six: glucose, five: fructose (as it stands in sucrose) ----
var SIX = [[16, -26, 'O'], [31, 0, 1], [16, 26, 2], [-16, 26, 3], [-31, 0, 4], [-16, -26, 5]], FIVE = [[0, -27, 'O'], [-27, -4, 2], [-16, 25, 3], [16, 25, 4], [27, -4, 5]];
function ring(x, y, at, arms, cls) {
  var d = at.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join('') + 'Z';
  return '<g transform="translate(' + x + ' ' + y + ')" class="' + (cls || '') + '"><path class="rl" pathLength="1" d="' + d + '" fill="' + (at === SIX ? '#ffe9a8' : '#ffd3c2') + '" stroke="#000" stroke-width="3"/>' + arms.map(function (a) { return '<path d="M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3] + '" stroke="#000" stroke-width="3"/>'; }).join('') +
    at.concat(arms.map(function (a) { return [a[2], a[3], a[4]]; })).map(function (p) { var ox = p[2] === 'O'; return '<g class="at" style="animation-delay:' + (ox ? 2 : p[2] * .3).toFixed(1) + 's"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9.5" fill="' + (ox ? COL.O : COL.C) + '" stroke="#000"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" ' + T + ' font-size="14" fill="#fff">' + p[2] + '</text></g>'; }).join('') + '</g>';
}
function hexa(x, y, k, five) { var q = five ? FIVE : SIX; return '<path d="' + q.map(function (p, i) { return (i ? 'L' : 'M') + (x + p[0] * k).toFixed(1) + ' ' + (y + p[1] * k).toFixed(1); }).join('') + 'Z" fill="' + (five ? '#ffd3c2' : '#ffe9a8') + '" stroke="#000" stroke-width="2"/>'; }
function say(x, y, t, size, c) { return '<text x="' + x + '" y="' + y + '" ' + T + ' font-size="' + (size || 17) + '" fill="' + (c || '#000') + '">' + t + '</text>'; }
var A6 = [-16, -26, -16, -50, 6], CARD = {
  glucose: ['Glucose: one six-sided ring, 6 carbons', say(78, 72, '6 CO₂ + 6 H₂O') + '<path d="M22 92H130M122 85L134 92L122 99" fill="none" stroke="#000" stroke-width="3"/>' + say(78, 118, 'light energy', 17, '#7a4b00') + ring(218, 100, SIX, [A6], 'build') + say(300, 88, '6 sides') + say(300, 110, '6 C')],
  sucrose: ['Sucrose: 6 sides + 5 sides', '<path d="M121 92L152 74L183 88" fill="none" stroke="#000" stroke-width="3"/>' + ring(90, 92, SIX, [A6]) + '<circle cx="152" cy="74" r="9.5" fill="' + COL.O + '" stroke="#000"/>' + say(152, 79, 'O', 14, '#fff') + ring(210, 92, FIVE, [[-27, -4, -27, -34, 1], [27, -4, 27, -34, 6]]) + say(90, 148, 'glucose') + say(210, 148, 'fructose') + say(292, 84, '6 + 5') + say(292, 106, 'sides')],
  starch: ['Starch: many glucose rings in a chain', '<ellipse cx="170" cy="92" rx="160" ry="40" fill="#f4f1ea" stroke="#54534a" stroke-width="3"/>' + [0, 1, 2, 3, 4].map(function (i) { var x = 62 + i * 54; return (i < 4 ? '<path d="M' + (x + 18) + ' 92H' + (x + 36) + '" stroke="#000" stroke-width="3"/>' : '') + hexa(x, 92, .62); }).join('') + say(170, 153, 'an amyloplast, as in the potato')]
};
function card(k) { return '<svg viewBox="0 0 340 162" role="img" aria-label="' + CARD[k][0] + '">' + say(170, 22, CARD[k][0], 17, '#8a4b00') + CARD[k][1] + '</svg>'; }
var ROAD = {
  co2: { t: 'CO₂', c: '#30343a', name: 'Carbon dioxide', from: [447, 428], two: { from: 3, at: [470, 312], d: 'L436 262L421 130' }, s: [
    ['Comes from', 'the air around the leaf.', '', ''],
    ['Goes in', 'through the <b>stoma pores</b>, at the top and at the bottom.', 'L447 385', 'pore'],
    ['Circulates', 'in the <b>air spaces</b> between the loose cells.', 'L458 330L420 285L398 272L425 288L470 312', 'air'],
    ['Goes to', 'the cells of <b>both</b> layers, palisade and spongy, into their <b>chloroplasts with chlorophyll</b>.', 'L519 284L548 232', 'chloroplast'],
    ['What it does', 'Its carbon is built into <b>glucose</b>.', '', 'chloroplast']] },
  water: { t: 'H₂O', c: '#0b5a9e', name: 'Water', from: [22, 172], two: { from: 2, at: [60, 185], d: 'L118 200L196 262L262 266L350 250L440 236L548 232' }, s: [
    ['Comes from', 'the soil. The <b>roots</b> absorb it.', '', ''],
    ['Goes up', 'in the <b>xylem</b> of the vein.', 'L60 185', 'xylem'],
    ['Goes to', 'the cells of <b>both</b> layers, palisade and spongy, by osmosis, and into their <b>chloroplasts with chlorophyll</b>.', 'L118 190L200 150L330 140L421 130', 'chloroplast'],
    ['What it does', 'Light energy splits it. Its electrons and hydrogen help to build <b>glucose</b>.', '', 'chloroplast'],
    ['What is left', 'Its oxygen leaves as <b>O<sub>2</sub></b>.', '', 'chloroplast']] },
  light: { t: 'light', c: '#ffd21f', ink: '#000', name: 'Light energy', from: [470, 14], s: [
    ['Comes from', 'the sun.', '', ''],
    ['Goes through', 'the clear <b>cuticle</b> and the <b>upper epidermis</b>.', 'L455 45', 'cuticle upper'],
    ['Reaches', '<b>every green cell</b>, from the top of the leaf to the bottom.', 'L440 80', 'upper palisade spongy lower guard', 0, 0, { b: ['upper', 'palisade', 'spongy', 'lower', 'guard'], soft: 1 }],
    ['Most of it', 'is absorbed in the <b>palisade mesophyll</b>. Its cells are tall, stand close together and are full of chloroplasts.', 'L421 110', 'palisade', 0, 0, { b: ['palisade'] }],
    ['Scatters', 'in the <b>spongy mesophyll</b>. The rest of the light bounces between the loose cells, and the chlorophyll in their chloroplasts absorbs it.', 'L440 215', 'spongy', ['M440 215L385 250 345 222 300 270 250 238 195 292', 'M440 215L478 272 430 300 372 330 322 288 268 336', 'M440 215L502 246 540 292 592 258 612 318 560 338'], 0, { b: ['spongy'] }],
    ['What it does', '<b>Chlorophyll</b> absorbs it. The energy splits water and helps to build glucose.', 'L548 232', 'palisade spongy guard', 0, 0, { b: ['palisade', 'spongy', 'guard'], m: ['palisade', 'spongy', 'guard'], soft: 1 }],
    ['Ends up', 'as energy stored in <b>glucose</b>.', '', 'chloroplast']] },
  chl: { t: 'chlorophyll', c: '#0f5f2a', name: 'Chlorophyll', from: [110, 345], s: [
    ['Where it is', 'in the <b>chloroplasts</b> of all green cells: palisade, spongy and guard cells. ' + MOL + ' = one molecule, drawn much too big.', '', 'palisade spongy guard', 0, 0, { m: ['palisade', 'spongy', 'guard'], soft: 1 }],
    ['What it does', 'It is a pigment. It absorbs the <b>light</b>, in every one of these cells.', '', 'palisade spongy guard', 0, 0, { b: ['palisade', 'spongy', 'guard'], m: ['palisade', 'spongy', 'guard'], soft: 1 }],
    ['Palisade', 'Built to <b>catch light</b>. The cells are dense, near the top and full of chloroplasts. <b>Most photosynthesis happens here.</b>', '', 'palisade', 0, 0, { b: ['palisade'], m: ['palisade'] }],
    ['Spongy', 'Built to <b>let gases move</b>. The cells are loose, with fewer chloroplasts. They do photosynthesis too, but less.', '', 'spongy', 0, 0, { b: ['spongy'], m: ['spongy'] }],
    ['Goes to', 'nowhere. It stays in the chloroplast. It is not used up, so it stands under the arrow.', '', 'palisade spongy guard', 0, 0, { m: ['palisade', 'spongy', 'guard'], soft: 1 }]] },
  glucose: { t: 'glucose', c: '#8a4b00', name: 'Glucose, a sugar', from: [421, 130], s: [
    ['Before it', 'Tiny <b>CO<sub>2</sub></b> (from the stoma pores) and tiny <b>H<sub>2</sub>O</b> (from the xylem) come to the <b>chloroplast</b>.', '', 'chloroplast', 0, '-', { feed: 1 }],
    ['Is built', 'Light energy is used. The carbon of CO<sub>2</sub> is <b>fixed</b> into <b>glucose</b>. Remember Lab 3? It is a <b>six-sided ring</b>.', '', 'chloroplast', 0, 0, { feed: 1, card: 'glucose' }],
    ['Becomes', '<b>sucrose</b>, in the mesophyll cell, outside the chloroplast. Remember Lab 3? Glucose (6 sides) + fructose (5 sides) = sucrose.', 'L372 168', 'palisade', 0, 'sucrose', { card: 'sucrose' }],
    ['Goes to', 'the <b>phloem</b> of the vein, as sucrose.', 'L330 180L200 220L118 262L62 272', 'phloem', 0, 'sucrose'],
    ['Leaves', 'the leaf as sucrose, to the <b>roots</b> and other plant areas.', 'L62 352', '', 0, 'sucrose'],
    ['What it does', 'Cells split the sucrose. They use it for energy, or store it as <b>starch in amyloplasts</b>. Remember the potato cells?', '', '', 0, 'sucrose', { card: 'starch' }]] },
  oxygen: { t: 'O₂', c: '#b3141c', name: 'Oxygen gas', from: [548, 232], s: [
    ['Comes from', '<b>water</b>, when light energy splits it in the <b>chloroplast</b>.', '', 'chloroplast'],
    ['Moves', 'into the <b>air spaces</b>.', 'L519 284L470 312', 'air'],
    ['Goes out', 'through the <b>stoma pores</b>, at the top and at the bottom.', 'L455 335L447 385', 'pore'],
    ['Goes to', 'the air. Plants and animals use it in cellular respiration.', 'L447 428', '']] }
}, ROADS = ['co2', 'water', 'light', 'chl', 'glucose', 'oxygen'];
// ---- many at once: when a journey is over, its dots flow. "Show all together" adds one part after the other ----
// p: the ways, in: they end on a traced chloroplast, out: they begin on one. at: where the names stand. CO2 keeps left in the pores and O2 keeps right
var FLOW = {
  co2: { c: '#fff', n: 'CO₂', v: 75, p: ['M442 437L442 385L450 330L440 300L432 262L419 137', 'M442 437L442 385L452 330L488 300L518 284L538 243', 'M252 0L252 40L257 120L258 200L318 210L366 210L373 118'], at: [[388, 430], [205, 20]], say: 'CO<sub>2</sub> flows in from the air, all the time, to the chloroplasts.', all: '<b>comes in</b> through the stoma pores.' },
  water: { c: '#3fa9ff', n: 'H₂O', v: 75, p: ['M0 180L60 185L118 190L200 150L330 140L373 118', 'M0 200L60 200L118 206L196 262L262 266L350 250L440 236L538 243'], at: [[42, 160]], say: 'H<sub>2</sub>O flows in from the xylem to the chloroplasts.', all: '<b>comes in</b> through the xylem.' },
  light: { c: '#ffd21f', n: 'light', v: 110, p: ['M398 0L373 118', 'M446 0L419 137', 'M492 0L461 155', 'M606 0L538 243'], at: [[545, 20]], say: 'Light shines in from above. The chlorophyll in the chloroplasts absorbs it.', all: '<b>comes in</b> from above.' },
  chl: { all: 'in the chloroplasts (gold rings) <b>absorbs</b> the light. CO<sub>2</sub>, H<sub>2</sub>O and light are used here.' },
  glucose: { c: '#c58bff', n: 'sugar', v: 75, out: 1, p: ['M373 118L330 186L200 226L118 262L62 268L0 272', 'M538 243L440 262L350 276L262 290L196 290L118 284L62 292L0 296'], at: [[48, 338]], say: 'Sugar is built in the chloroplasts. It flows out through the phloem, as sucrose.', all: '<b>goes out</b> through the phloem, as sucrose.' },
  oxygen: { c: '#ff6b6b', n: 'O₂', v: 75, out: 1, p: ['M538 243L528 290L498 308L462 334L453 385L453 437', 'M373 118L378 198L318 198L269 192L268 120L264 40L264 0'], at: [[500, 430], [305, 20]], say: 'O<sub>2</sub> flows out through the stoma pores, into the air.', all: '<b>goes out</b> through the stoma pores.' }
};
function streams(keys, now, fresh) {   // now: the clock of the svg. fresh: only this part begins at its start, the others are on their way
  var ways = '', ring, rings = '', dots = '', names = '', u = small ? 34 : 21;
  keys.forEach(function (k, z) {
    var f = FLOW[k]; if (!f.p) return;
    f.p.forEach(function (d, j) {
      var q = document.createElementNS('http://www.w3.org/2000/svg', 'path'), len, dur, n, i, e; q.setAttribute('d', d); len = q.getTotalLength(); dur = Math.max(2.6, len / f.v) / (f.out ? 1 : .85); n = Math.max(2, Math.round(dur / 1.9)); e = q.getPointAtLength(f.out ? 0 : len);
      ways += '<path class="way" d="' + d + '" style="stroke:' + f.c + '"/>'; ring = '<circle class="end" r="13" cx="' + Math.round(e.x) + '" cy="' + Math.round(e.y) + '"/>'; if (rings.indexOf(ring) < 0) rings += ring;   // one chloroplast takes in all three and gives off sugar and O2
      for (i = 0; i < n; i++) {
        if (still) { e = q.getPointAtLength(len * (i + .5) / n); dots += '<circle class="fd" data-k="' + k + '" r="7.5" fill="' + f.c + '" cx="' + e.x + '" cy="' + e.y + '"/>'; continue; }
        var t = (now + (fresh === k ? i * dur / n + j * .3 : i * dur / n - dur)).toFixed(2);
        dots += '<g opacity="0"><set attributeName="opacity" to="1" begin="' + t + 's" fill="freeze"/><circle class="fd" data-k="' + k + '" r="7.5" fill="' + f.c + '"/><animateMotion dur="' + dur.toFixed(2) + 's" begin="' + t + 's" repeatCount="indefinite" calcMode="linear" keyPoints="' + (f.out ? '0;1" keyTimes="0;1' : '0;1;1" keyTimes="0;.85;1') + '" path="' + d + '"/></g>';
      }
    });
    f.at.forEach(function (a, i) { if (small && i) return; names += '<text x="' + a[0] + '" y="' + a[1] + '" ' + T + ' font-size="' + u + '" fill="' + f.c + '" stroke="#000" stroke-width="5" paint-order="stroke">' + f.n + '</text>'; });
  });
  return ways + rings + (keys.indexOf('chl') > -1 ? [[419, 137], [373, 118], [461, 155], [538, 243]].map(function (p, i) { return '<g transform="translate(' + p + ')"><path class="bu" style="animation-delay:' + i * .4 + 's" d="' + STAR + '"/></g>'; }).join('') : '') + dots + names;
}
function sign(k) { return k === 'light' ? 'light energy' : k === 'chl' ? 'chlorophyll' : P[k].f; }
function roads(box, saved, b) {
  var d = saved && typeof saved === 'object' ? JSON.parse(JSON.stringify(saved)) : {}, at = 'co2', i = 0, t0 = 0, run = false, frame = 0, gone = 0, GO = 1500, STAY = 2600, flow = null, off = {}, held = false, wait = 0;   // flow: the parts that flow now, all: every part together
  function start(k) { var r = ROAD[at], p = r.from, j; for (j = 1; j <= k; j++) { var m = r.s[j][2].match(/([\d.]+) ([\d.]+)$/); if (m) p = [+m[1], +m[2]]; } return p; }
  var all5 = false;
  function draw() {
    var r = ROAD[at], u = small ? 38 : 24, w = wide(r.t), all = 'M' + r.from.join(' ') + r.s.map(function (x) { return x[2]; }).join('');
    function token(c) { return '<g class="' + c + '"><rect x="' + -w / 2 + '" y="' + -u * .75 + '" width="' + w + '" height="' + u * 1.5 + '" rx="' + u * .75 + '" fill="' + r.c + '" stroke="' + (r.ink || '#fff') + '" stroke-width="2.5"/><text y="' + u * .34 + '" ' + T + ' font-size="' + u + '" fill="' + (r.ink || '#fff') + '">' + r.t + '</text></g>'; }
    function btn(k) { return '<button type="button" class="idp' + (d[k] ? ' ok' : '') + '" data-road="' + k + '" aria-pressed="' + (all5 ? flow.indexOf(k) > -1 : at === k) + '"><span class="f">' + sign(k) + '</span></button>'; }
    box.innerHTML = '<div class="idq">' + row(btn, btn('light'), btn('chl')) + '</div><div class="road"><div class="roadpic"><div class="ph"><svg class="lf" viewBox="0 0 643 437" role="img" aria-label="The leaf model. ' + r.name + ' moves through it.">' + LeafMap.inner() +
      (all.indexOf('L') > -1 ? '<path class="way" d="' + all + '"/>' : '') + (r.two ? '<path class="way" d="M' + r.two.at.join(' ') + r.two.d + '"/>' : '') + '<g class="fx"></g><g class="fan"></g><g class="str"></g>' + (r.two ? token('tok2') : '') + token('tok') + '</svg><div class="ringcard" hidden></div></div>' +
      '<div class="row"><button type="button" data-play></button><button type="button" data-again>↻ Show it again</button><button type="button" data-all aria-pressed="' + all5 + '">Show all together</button></div></div><div class="roadtxt"><h3>' + (all5 ? 'All together' : r.name) + '</h3>' + (all5 ? '<ol>' + ROADS.map(function (k) { return '<li data-in="' + k + '"><button type="button" data-only="' + k + '"><i style="background:' + (FLOW[k].c || '#0b7a35') + '"></i><span><b>' + (k === 'chl' ? 'Chlorophyll' : k === 'glucose' ? 'Sugar' : k === 'light' ? 'Light' : P[k].f) + '</b> ' + FLOW[k].all + '</span></button></li>'; }).join('') + '</ol><p class="flowsay" role="status"></p>' : '<ol>' + r.s.map(function (x, j) { return '<li><button type="button" data-stop="' + j + '"><b class="n">' + (j + 1) + '</b><span><b>' + x[0] + ':</b> ' + x[1] + '</span></button></li>'; }).join('') + '</ol><p class="flowsay" role="status"></p>') + '</div></div>';
    show();
  }
  function wide(t) { return (t.length * .56 + 1) * (small ? 38 : 24); }
  function name() { var n = ROAD[at].s[i][5]; return n && n !== '-' ? n : ROAD[at].t; }
  function label() {   // the part gets its new name, with a flash
    var g = box.querySelector('.tok'), mini = g.querySelector('.mini'), t = name(), x = g.querySelector('text'), q = g.querySelector('rect'), w = wide(t), other = t !== ROAD[at].t; g.style.visibility = ROAD[at].s[i][5] === '-' ? 'hidden' : '';   // glucose is not there yet
    if (at === 'glucose') { if (!mini) { mini = document.createElementNS('http://www.w3.org/2000/svg', 'g'); mini.setAttribute('class', 'mini'); g.appendChild(mini); } var e = small ? 1 : .62, up = small ? -56 : -36; mini.innerHTML = other ? hexa(-29 * e, up, e) + '<path d="M' + 2 * e + ' ' + up + 'h' + 8 * e + '" stroke="#fff" stroke-width="4"/>' + hexa(37 * e, up, e, 1) : hexa(0, up, e); }
    if (x.textContent === t) return;
    x.textContent = t; q.setAttribute('width', w); q.setAttribute('x', -w / 2); q.setAttribute('fill', other ? '#6b2fa0' : ROAD[at].c); q.classList.toggle('new', other);
  }
  function put(p, part) {   // the name stays inside the picture, also at its edges. part = how much of the way of this stop is done
    var u = small ? 38 : 24, h = wide(name()) / 2 + 4, two = ROAD[at].two, z = box.querySelector('.tok2');
    if (two) { z.style.display = i < two.from ? 'none' : ''; if (i >= two.from) { var q = document.createElementNS('http://www.w3.org/2000/svg', 'path'), e; q.setAttribute('d', 'M' + two.at.join(' ') + two.d); e = q.getPointAtLength(q.getTotalLength() * (i > two.from || part === undefined ? 1 : part)); z.setAttribute('transform', 'translate(' + e.x + ' ' + e.y + ')'); } }
    box.querySelector('.tok').setAttribute('transform', 'translate(' + Math.max(h, Math.min(643 - h, p[0])) + ' ' + Math.max(u, Math.min(437 - u, p[1])) + ')');
  }
  function pour(fresh) {   // the dots of the parts in flow. off: the student took this one out
    var svg = box.querySelector('.lf'), g = svg.querySelector('.str'), keys = (flow || []).filter(function (k) { return !off[k]; });
    svg.classList.toggle('flow', !!flow); g.innerHTML = flow ? streams(keys, svg.getCurrentTime(), fresh) : '';
    box.querySelector('.flowsay').innerHTML = !flow ? '' : !all5 ? FLOW[at].say : flow.length < 6 ? '' : 'It all happens at the same time. Tap a line to take it out or bring it back.';
    if (all5) ROADS.forEach(function (k) { var on = flow.indexOf(k) > -1, l = box.querySelector('[data-in="' + k + '"]'), x = l.firstChild; l.classList.toggle('yet', !on); x.setAttribute('aria-pressed', String(on && !off[k])); x.disabled = flow.length < 6; box.querySelector('[data-road="' + k + '"]').setAttribute('aria-pressed', String(on && !off[k])); });
  }
  function hold(x) { var svg = box.querySelector('.lf'); held = x; if (x) svg.pauseAnimations(); else svg.unpauseAnimations(); }
  function dry() { clearTimeout(wait); flow = null; off = {}; if (held) hold(false); }
  function together() {   // one part after the other
    dry(); run = false; all5 = true; flow = still ? ROADS.slice() : []; draw(); d.all = 1; keep();
    if (still) return;
    (function next() { if (!box.isConnected || !all5) return; if (held) { wait = setTimeout(next, 400); return; } var k = ROADS[flow.length]; flow.push(k); pour(k); if (flow.length < 6) wait = setTimeout(next, 3200); })();
  }
  function show() {   // the stop we are at
    if (flow) {   // the whole leaf in view, no outlines, no card
      var sv = box.querySelector('.lf'), py = box.querySelector('[data-play]'); LeafMap.pick(sv, []); sv.classList.remove('soft'); box.querySelector('.ringcard').hidden = true; sv.querySelector('.fx').removeAttribute('data-at');
      [].forEach.call(box.querySelectorAll('[data-stop]'), function (x) { x.removeAttribute('aria-current'); }); py.hidden = still; py.textContent = held ? 'Play' : 'Pause'; pour(all5 ? '' : at); return;
    }
    pour();
    var on = ROAD[at].s[i][3].split(' ').filter(Boolean), svg = box.querySelector('.lf'); if (svg.getAttribute('data-hl') !== on.join(' ')) LeafMap.pick(svg, on, { part: on.indexOf('cuticle') > -1 ? 'top' : '' });
    var fx = ROAD[at].s[i][6], g = svg.querySelector('.fx'), key = at + i; svg.classList.toggle('soft', !!(fx && fx.soft)); if (g.getAttribute('data-at') !== key) { g.setAttribute('data-at', key); g.innerHTML = fx ? effects(fx) : ''; var rc = box.querySelector('.ringcard'); rc.hidden = !(fx && fx.card); rc.innerHTML = fx && fx.card ? card(fx.card) : ''; }
    var fan = svg.querySelector('.fan'), rays = ROAD[at].s[i][4] || []; if (fan.childNodes.length !== rays.length) fan.innerHTML = rays.map(function (x, j) { return '<g><path pathLength="1" d="' + x + '"/>' + (still ? '' : [0, 1, 2].map(function (n) { return '<circle r="6"><animateMotion dur="4.5s" begin="' + (-n * 1.5 - j * .5) + 's" repeatCount="indefinite" path="' + x + '"/></circle>'; }).join('')) + '</g>'; }).join('');
    [].forEach.call(box.querySelectorAll('[data-stop]'), function (x, j) { if (j === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
    label();
    var pl = box.querySelector('[data-play]'); pl.textContent = run ? 'Pause' : 'Play'; pl.hidden = still || (!run && i === ROAD[at].s.length - 1);
    if (!run) put(start(i));
  }
  function tick(now) {
    if (!run) { frame = 0; return; }
    if (!box.isConnected) { gone = gone || now; if (now - gone > 2000) { run = false; frame = 0; return; } frame = requestAnimationFrame(tick); return; }
    gone = 0; if (!t0) t0 = now;
    var seg = ROAD[at].s[i][2], ms = now - t0, move = seg ? GO : 0;
    if (seg && ms < move) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M' + start(i - 1).join(' ') + seg); var q = p.getPointAtLength(p.getTotalLength() * ms / move); put([q.x, q.y], ms / move); }
    else { put(start(i)); var end = i === ROAD[at].s.length - 1, fx = ROAD[at].s[i][6]; if (ms > move + (end && fx && fx.card ? 7000 : STAY)) { if (!end) { i++; t0 = now; show(); } else { run = false; if (FLOW[at].p) flow = [at]; d[at] = 1; keep(); show(); } } }
    frame = requestAnimationFrame(tick);
  }
  function keep() { b.S().v.road1 = d; b.save(); var x = box.querySelector('[data-road="' + at + '"]'); if (x) x.classList.add('ok'); }
  function play(from) { dry(); i = from; t0 = 0; gone = 0; run = !still; show(); if (run && !frame) frame = requestAnimationFrame(tick); }
  box.onclick = function (e) {
    var x = e.target.closest('button'); if (!x) return;
    if (x.hasAttribute('data-all') || (all5 && x.hasAttribute('data-again'))) { together(); box.querySelector('[data-all]').focus({ preventScroll: true }); if (small) box.querySelector('.road').scrollIntoView({ block: 'nearest' }); }
    else if (x.dataset.only) { var o = x.dataset.only; off[o] = !off[o]; pour(''); }
    else if (x.hasAttribute('data-play') && flow) { hold(!held); x.textContent = held ? 'Play' : 'Pause'; }
    else if (x.dataset.road) { dry(); all5 = false; at = x.dataset.road; run = false; i = 0; draw(); if (still) keep(); play(0); d[at] = 1; keep(); box.querySelector('[data-road="' + at + '"]').focus({ preventScroll: true }); if (small) box.querySelector('.road').scrollIntoView({ block: 'nearest' }); }
    else if (x.dataset.stop) { dry(); run = false; i = +x.dataset.stop; show(); }
    else if (x.hasAttribute('data-again')) play(0);
    else if (x.hasAttribute('data-play')) { if (run) { run = false; show(); } else play(i); }
  };
  draw(); if (!still) setTimeout(function () { if (box.isConnected && !all5) play(0); }, 300);
  return { data: function () { return d; }, check: function () { return { ok: true }; } };
}
function bar() {
  var kind = me.getAttribute('data-bar'), hide = me.getAttribute('data-hide'), m = document.querySelector('main'), pr = m && m.querySelector('.prog'); if (!pr) return;
  var line = { scene: 'Tap a part to see where it moves in the chloroplast.', journeys: 'Tap a part to follow its journey.', light: 'This page is about the light: how pigments absorb it. Tap a part to go to its journey.' }[kind], old = '';
  pr.insertAdjacentHTML('beforebegin', '<section id="eqbar" aria-label="The equation of photosynthesis"></section>');
  var box = document.getElementById('eqbar'), name = document.getElementById('stepName'), full = row(tile, '<button type="button" data-eq="light" style="--c:' + P.light.c + ';--s:' + P.light.s + '"><span class="f">light energy</span></button>', 'chlorophyll, in chloroplasts') + '<p>' + line + '</p>';
  function step(k) { var b = [].filter.call(document.querySelectorAll('#stepsList button'), function (x) { return x.textContent.replace(/^\s*(✓|\d+)\s*/, '') === P[k].j; })[0]; if (b) b.click(); }
  function sync() {
    var g = document.querySelector('#stage .idq') && document.querySelector('#stage [data-model]'); if (g && g.textContent !== 'Go on') g.textContent = 'Go on';
    var s = name.textContent.trim(), want = hide && s === hide ? '<p><b>The equation is hidden on this step.</b> Write it from memory.</p>' : full; box.hidden = s === me.getAttribute('data-off');
    if (want !== old) box.innerHTML = old = want;
    var o = document.querySelector('#stage [data-see][aria-pressed="true"]'), on = kind === 'light' ? 'light' : o ? o.getAttribute('data-see') : Object.keys(P).filter(function (k) { return P[k].j === s; })[0];
    [].forEach.call(box.querySelectorAll('[data-eq]'), function (b) { var v = String(b.getAttribute('data-eq') === on); if (b.getAttribute('aria-current') !== v) b.setAttribute('aria-current', v); });
  }
  box.onclick = function (e) {
    var b = e.target.closest('[data-eq]'), k = b && b.getAttribute('data-eq'); if (!k) return;
    if (kind === 'journeys') return step(k);
    if (kind === 'light') { location.href = 'journeys.html#' + k; return; }
    var s = document.querySelector('#stage [data-see="' + k + '"]');
    if (!s) { var f = [].filter.call(document.querySelectorAll('#stepsList button'), function (x) { return /Look inside$/.test(x.textContent.trim()); })[0]; if (f) f.click(); var again = document.querySelector('#stage [data-re="look1"]'); if (again) again.click(); s = document.querySelector('#stage [data-see="' + k + '"]'); }
    if (s) s.click();
  };
  new MutationObserver(sync).observe(document.getElementById('stage'), { childList: true, subtree: true });
  new MutationObserver(sync).observe(name, { childList: true, characterData: true, subtree: true });
  sync();
  if (kind === 'journeys' && P[location.hash.slice(1)]) step(location.hash.slice(1));
}
if (me && me.hasAttribute('data-bar')) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar(); }
window.Eq6 = { roads: roads, plain: plain, scene: scene, whole: whole, split: split, strip: strip, WAY: WAY, TAGS: TAGS, ORDER: ORDER };
})();

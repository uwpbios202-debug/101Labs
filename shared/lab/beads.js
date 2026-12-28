/* Pop-bead chromosomes, 2n = 4 (lab manual 8-2, 9-7, 10-13, 10-14). LabBeads(el, opts) = the model a student moves; LabBeads.picture(stage, opts), .still(state), .strands(genes) = drawings.
 * How to use it: docs/labs6-10-kit.md. Raise ?v= in the pages when this changes.
 * State: { cells: 1|2|4, nucleus, cent: 1|2|'poles', spin, copied, crossed: {1, 2}, units: [{ id, pair, from: 'p'|'m', sis, cell, z, mate, s: [strand, strand] }] }
 * strand = [[letter, from], ...] one per gene. Places z: N loose, T top pole, U just above the plate, P on the plate, L just below it, B bottom pole. */
(function () {
'use strict';
var RED = '#d62f2f', BLUE = '#3f7fd6', WHITE = '#ffffff', YEL = '#f5c518';
// beads of a gene, its colors, the place of the centromere (before gene number c)
var PAIRS = { 1: { n: [2, 4, 6], c: 2, col: [{ R: RED, r: BLUE }, { T: WHITE, t: YEL }, { A: BLUE, B: RED, o: WHITE }], size: 'long' }, 2: { n: [2, 4, 3], c: 1, col: [{ F: YEL, f: BLUE }, { W: WHITE, w: RED }, { B: BLUE, b: YEL }], size: 'short' } };
var GENES = { p1: 'RTA', m1: 'RTB', p2: 'FWB', m2: 'FWb' }, D = 10, ZN = { T: 'the top pole', U: 'just above the plate', P: 'on the plate', L: 'just below the plate', B: 'the bottom pole', N: 'loose in the cell' };
var ORDER = { mitosis: ['G1', 'S', 'G2', 'prophase', 'metaphase', 'anaphase', 'telophase'], meiosis: ['G1', 'S', 'G2', 'prophase1', 'metaphase1', 'anaphase1', 'telophase1', 'prophase2', 'metaphase2', 'anaphase2', 'telophase2'] };
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function long(p) { return (PAIRS[p].n.reduce(function (a, b) { return a + b; }) + 1.6) * D; }
function letter(pair, i, l) { return pair === 1 && i === 2 ? (l === 'o' ? 'i<sup>o</sup>' : 'I<sup>' + l + '</sup>') : l; }
function fresh(genes) {
  var g = {}, k; for (k in GENES) g[k] = (genes && genes[k]) || GENES[k];
  return { cells: 1, nucleus: true, cent: 1, spin: false, copied: false, crossed: {}, units: ['p1', 'm1', 'p2', 'm2'].map(function (id) { return { id: id, pair: +id[1], from: id[0], sis: id, cell: 0, z: 'N', mate: false, s: [g[id].split('').map(function (l) { return [l, id[0]]; })] }; }) };
}
function of(s, pair, from, cell) { return s.units.filter(function (u) { return u.pair === pair && (!from || u.from === from) && (cell === undefined || u.cell === cell); }); }
function name(u) { return (u.s.length > 1 ? 'copied ' : '') + PAIRS[u.pair].size + ' chromosome, ' + (u.from === 'p' ? 'blue (paternal)' : 'yellow (maternal)'); }

// ---- what the student (or a picture) does. Each returns '' or why it cannot be done ----
var act = {
  copy: function (s) { if (s.copied) return 'The DNA is already copied.'; if (s.cells > 1) return 'There is no S phase between the two divisions.'; s.copied = true; s.units.forEach(function (u) { u.s.push(copy(u.s[0])); }); return ''; },
  nucleus: function (s) { s.nucleus = !s.nucleus; if (s.nucleus) s.units.forEach(function (u) { u.z = 'N'; }); return ''; },
  centrioles: function (s) { s.cent = s.cent === 1 ? 2 : s.cent === 2 ? 'poles' : 1; if (s.cent !== 'poles') s.spin = false; return ''; },
  spindle: function (s) { if (!s.spin && s.cent !== 'poles') return 'The spindle grows between the two poles. Move the centrioles to the poles first.'; s.spin = !s.spin; return ''; },
  cross: function (s, pair) {
    var p = of(s, pair, 'p')[0], m = of(s, pair, 'm')[0]; if (!s.copied || s.cells > 1 || p.s.length < 2) return 'Crossing over needs copied chromosomes in prophase I.';
    if (!p.mate) return 'First put the two homologous chromosomes side by side.';
    var t = p.s[1][2]; p.s[1][2] = m.s[0][2]; m.s[0][2] = t; s.crossed[pair] = !s.crossed[pair]; return '';
  },
  split: function (s, id, b, mei) {
    var l = s.units.filter(function (u) { return u.s.length > 1 && (id ? u.id === id : u.z === 'P'); });
    if (!s.copied) return 'There are no sister chromatids yet. The DNA is not copied.';
    if (!l.length && mei && s.cells === 1 && s.units.some(function (u) { return u.s.length > 1 && (u.z === 'U' || u.z === 'L'); })) return 'Not in meiosis I. Here the homologous chromosomes separate; the sisters stay together until anaphase II.';
    if (!l.length) return s.units.some(function (u) { return u.s.length > 1; }) ? 'The sister chromatids separate at the metaphase plate. Line the chromosomes up first.' : 'The sister chromatids are already apart.';
    l.forEach(function (u) { var i = s.units.indexOf(u), a = copy(u), b = copy(u); a.id = u.id + 'a'; b.id = u.id + 'b'; a.s = [u.s[0]]; b.s = [u.s[1]]; a.z = 'U'; b.z = 'L'; a.mate = b.mate = false; s.units.splice(i, 1, a, b); }); return '';
  },
  pull: function (s) { if (!s.spin) return 'Nothing pulls yet. The cell needs its spindle.'; var l = s.units.filter(function (u) { return u.z === 'U' || u.z === 'L'; }); if (!l.length) return 'Nothing is ready to be pulled. Chromosomes on the plate are held from both sides.'; l.forEach(function (u) { u.z = u.z === 'U' ? 'T' : 'B'; u.mate = false; }); return ''; },
  divide: function (s) { if (s.cells === 4) return 'The two divisions are finished.'; if (s.units.some(function (u) { return u.z !== 'T' && u.z !== 'B'; })) return 'First move every chromosome to a pole. A chromosome in the middle would be cut off.'; s.units.forEach(function (u) { u.cell = u.cell * 2 + (u.z === 'B' ? 1 : 0); u.z = 'N'; u.mate = false; }); s.cells *= 2; s.cent = 1; s.spin = false; s.nucleus = false; return ''; },
  move: function (s, id, z) { var u = s.units.filter(function (x) { return x.id === id; })[0]; if (!u) return ''; if (s.nucleus && z !== 'N') return 'The nuclear membrane is still around the chromosomes.'; if (u.mate && z !== 'N') of(s, u.pair).forEach(function (x) { x.mate = false; }); u.z = z; return ''; },
  pair: function (s, a, b) {
    var x = s.units.filter(function (u) { return u.id === a; })[0], y = s.units.filter(function (u) { return u.id === b; })[0]; if (!x || !y || x === y) return '';
    if (x.pair !== y.pair) return 'These two are not homologous. Compare the length, the place of the centromere and the genes.';
    if (x.s.length < 2 || s.cells > 1) return 'Homologous chromosomes pair in prophase I, after the DNA is copied.';
    if (x.from === y.from) return ''; x.mate = y.mate = true; x.z = y.z = 'N'; return '';
  }
};
function build(stage, o) {   // a finished stage
  o = o || {}; var mei = o.model === 'meiosis' || /[12]$/.test(stage) && stage !== 'G1' && stage !== 'G2', l = ORDER[mei ? 'meiosis' : 'mitosis'], n = l.indexOf(stage), s = fresh(o.genes), up = o.up || { 1: 'p', 2: 'm' };
  if (n < 0) throw new Error('No stage ' + stage);
  function each(f) { s.units.slice().forEach(f); }
  function err2() { var u = s.units.filter(function (x) { return x.cell === 0 && x.pair === 1 && x.z === 'B'; })[0]; if (u) u.z = 'T'; }
  l.slice(0, n + 1).forEach(function (t) {
    if (t === 'S') act.copy(s);
    if (t === 'G2') s.cent = 2;
    if (/^prophase/.test(t)) { s.nucleus = false; s.cent = 'poles'; s.spin = true; }
    if (t === 'prophase1') { act.pair(s, 'p1', 'm1'); act.pair(s, 'p2', 'm2'); if (o.crossed !== false) { act.cross(s, 1); act.cross(s, 2); } }
    if (t === 'metaphase' || t === 'metaphase2') each(function (u) { u.z = 'P'; });
    if (t === 'metaphase1') each(function (u) { u.mate = false; u.z = u.from === up[u.pair] ? 'U' : 'L'; });
    if (t === 'anaphase' || t === 'anaphase2') { act.split(s); act.pull(s); if (t === 'anaphase2' && o.error === 'II') err2(); }
    if (t === 'anaphase1') { act.pull(s); if (o.error === 'I') of(s, 1).forEach(function (u) { u.z = 'T'; }); }
    if (/^telophase/.test(t)) { act.divide(s); if (t !== 'telophase1') s.nucleus = true; }
  });
  return s;
}
function counts(s) { var c = [], i; for (i = 0; i < s.cells; i++) c.push(s.units.filter(function (u) { return u.cell === i; }).length); return c; }
function same(a, b) { return a.slice().sort().join() === b.slice().sort().join(); }

// ---- is this the stage? The first thing that is not right yet comes back as a hint ----
function check(s, stage, o) {
  o = o || {}; var U = s.units, err = o.error, one = U.every(function (u) { return u.s.length === 1; }), two = U.every(function (u) { return u.s.length === 2; }), c;
  function no(t) { return { ok: false, say: t }; }
  function all(z) { return U.every(function (u) { return z.indexOf(u.z) > -1; }); }
  function spindle() { return s.cent !== 'poles' ? 'Where are the centrioles now? They go to opposite poles.' : !s.spin ? 'Add the spindle.' : ''; }
  function apart(l) { return l.length === 2 && ((l[0].z === 'T' && l[1].z === 'B') || (l[0].z === 'B' && l[1].z === 'T')); }
  function together(l) { return l.length === 2 && l[0].z === l[1].z && /[TB]/.test(l[0].z); }
  var need = /^telophase$|^(telophase1|prophase2|metaphase2|anaphase2)$/.test(stage) ? 2 : stage === 'telophase2' ? 4 : 1, m;
  if (s.cells !== need) return no(s.cells < need ? 'Count the cells. This stage needs ' + need + '. The cytoplasm divides at the end of a division.' : 'You are past this stage: there are already ' + s.cells + ' cells. Use Undo or Start over.');
  if (stage === 'G1') return s.copied ? no('In G1 the DNA is not copied yet.') : !s.nucleus ? no('In interphase the nuclear membrane is whole.') : { ok: true, say: '' };
  if (!s.copied) return no('Look at the chromosomes. Their DNA is not copied yet. When does that happen?');
  if (stage === 'S' || stage === 'G2') return !s.nucleus ? no('In interphase the nuclear membrane is whole.') : stage === 'G2' && s.cent === 1 ? no('Something else is also copied before the cell divides. Look near the nucleus.') : s.cent === 'poles' ? no('The centrioles do not move to the poles yet.') : { ok: true, say: '' };
  if (/^telophase$|2$/.test(stage) && !/^telo/.test(stage) && s.nucleus) return no('The chromosomes must be free to move. What happens to the nuclear membrane?');
  if (/^(prophase|metaphase|anaphase)1?$/.test(stage) && s.nucleus) return no('The chromosomes must be free to move. What happens to the nuclear membrane?');
  if (/^(pro|meta|ana)/.test(stage) && (m = spindle())) return no(m);
  if (/^prophase/.test(stage)) {
    if (!two) return no('The sister chromatids are still joined in this stage.');
    if (!all('N')) return no('Not lined up yet: in this stage the chromosomes are still loose in the cell.');
    if (stage === 'prophase1') { if (!U.every(function (u) { return u.mate; })) return no('In prophase I each chromosome looks for a partner. Which two belong together?'); if (o.needCross !== false && !s.crossed[1] && !s.crossed[2]) return no('The homologous chromosomes are side by side. Now show what non-sister chromatids do here.'); }
  }
  if (stage === 'metaphase' || stage === 'metaphase2') { if (!two) return no('The sister chromatids are still joined in this stage.'); if (!all('P')) return no('Every chromosome goes on the metaphase plate, one by one, not in pairs.'); }
  if (stage === 'metaphase1') {
    if (!two) return no('The sister chromatids stay joined during the whole first division.');
    if (U.some(function (u) { return u.z === 'P'; })) return no('Single file is mitosis. Here the homologous chromosomes line up together: one just above the plate, its partner just below it.');
    if ([1, 2].some(function (p) { var l = of(s, p); return !(l[0].z === 'U' && l[1].z === 'L' || l[0].z === 'L' && l[1].z === 'U'); })) return no('Look at each homologous pair. The two partners face opposite poles, one on each side of the plate.');
  }
  if (stage === 'anaphase') {
    if (!one) return no('What happens to the sister chromatids now?'); if (!all('TB')) return no('Move every chromosome all the way to a pole.');
    if (['p1', 'm1', 'p2', 'm2'].some(function (k) { return !apart(U.filter(function (u) { return u.sis === k; })); })) return no('Each pole needs one of every sister pair. Look for two sisters at the same pole.');
  }
  if (stage === 'anaphase1') {
    if (!two) return no('Not the sister chromatids. In this stage something else separates.'); if (!all('TB')) return no('Move every chromosome all the way to a pole.');
    var ok1 = [1, 2].filter(function (p) { return apart(of(s, p)); }).length;
    if (err === 'I' ? ok1 !== 1 : ok1 !== 2) return no(err === 'I' ? (ok1 === 2 ? 'This is a normal anaphase I. Now show the error: one homologous pair does not separate.' : 'Only one pair fails. The other pair separates normally.') : 'The two partners of a homologous pair go to opposite poles.');
  }
  if (stage === 'anaphase2') {
    if (!one) return no('What happens to the sister chromatids now? Look in both cells.'); if (!all('TB')) return no('Move every chromosome all the way to a pole, in both cells.');
    var fail = [], g = {}; U.forEach(function (u) { var k = u.cell + u.sis; (g[k] = g[k] || []).push(u); }); Object.keys(g).forEach(function (k) { if (!apart(g[k])) fail.push(g[k]); });
    if (err === 'II' ? !(fail.length === 1 && together(fail[0])) : fail.length) return no(err === 'II' ? (fail.length ? 'Only one chromosome in one cell fails. The others separate normally.' : 'This is a normal anaphase II. Now show the error: in one cell, one pair of sisters does not separate.') : 'Each pole needs one of every sister pair. Look for two sisters at the same pole.');
  }
  if (/^telophase/.test(stage)) {
    c = counts(s);
    if (stage === 'telophase1' ? !two : !one) return no(stage === 'telophase1' ? 'The sister chromatids are still joined after the first division.' : 'The sister chromatids are not apart yet.');
    var want = stage === 'telophase' ? [4, 4] : stage === 'telophase1' ? (err === 'I' ? [3, 1] : [2, 2]) : err === 'I' ? [3, 3, 1, 1] : err === 'II' ? [3, 1, 2, 2] : [2, 2, 2, 2];
    if (!same(c, want)) return no('Count the chromosomes in each cell: ' + c.join(', ') + '. That does not fit. Go back with Undo and look at anaphase.');
    var full = function (i) { return [1, 2].every(function (p) { var l = of(s, p, 0, i), f = l.map(function (u) { return u.from; }); return stage === 'telophase' ? l.length === 2 && f[0] !== f[1] : l.length === 1; }); };
    if (!err) for (var i = 0; i < s.cells; i++) if (!full(i)) return no('Look at cell ' + (i + 1) + '. It does not have one of each kind.');
    if (s.spin) return no('Is the spindle still needed?');
    if (stage !== 'telophase1' && !s.nucleus) return no('What forms again around the chromosomes?');
  }
  return { ok: true, say: '' };
}

// ---- drawing ----
var W = 560, H = 400;
function boxes(n, low) { var y = low ? 232 : 206; return n === 1 ? [[4, 4, 552, 392]] : n === 2 ? [[4, 4, 272, 392], [284, 4, 272, 392]] : [[4, 4, 272, 190], [4, y, 272, 190], [284, 4, 272, 190], [284, y, 272, 190]]; }   // low = room for a line under each cell
function layout(s, low) {   // the middle of every chromosome
  var at = {}, B = boxes(s.cells, low);
  B.forEach(function (b, c) {
    var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, small = b[3] < 200, gap = s.cells > 1 ? 8 : 13, max = b[2] - 14;
    function pack(list, y, dir, rowH) {   // rows of chromosomes side by side; dir -1, 0, 1 = more rows go up, both ways, down
      var rows = [[]], w = 0; list.forEach(function (u) { var l = long(u.pair); if (w + l > max && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push(u); w += l + gap; });
      rows.forEach(function (r, i) { var t = r.reduce(function (a, u) { return a + long(u.pair); }, 0) + gap * (r.length - 1), x = cx - t / 2; r.forEach(function (u) { at[u.id] = [x + long(u.pair) / 2, y + (dir ? dir * i * rowH : (i - (rows.length - 1) / 2) * rowH)]; x += long(u.pair) + gap; }); });
    }
    var In = s.units.filter(function (u) { return u.cell === c; }).sort(function (a, b) { return a.pair - b.pair || (a.from < b.from ? 1 : a.from > b.from ? -1 : a.id < b.id ? -1 : 1); }), z = function (k) { return In.filter(function (u) { return u.z === k; }); };
    var py = small ? 44 : 62; pack(z('T'), b[1] + py, 1, 24); pack(z('B'), b[1] + b[3] - py, -1, 24); pack(z('P'), cy, 0, 30); pack(z('U'), cy - (small ? 18 : 22), -1, 26); pack(z('L'), cy + (small ? 18 : 22), 1, 26);
    // when some already stand at the plate, the loose ones wait below it, so that none lies on top of another
    var N = z('N'), low = z('P').length + z('U').length + z('L').length ? 80 : 0; if (!N.length) return;
    if (low && !N.some(function (u) { return u.mate; })) { pack(N, cy + (small ? 44 : 66), 1, 26); return; }
    if (s.cells > 1 || N.some(function (u) { return u.s.length === 1 && s.copied; })) { N.forEach(function (u, i) { at[u.id] = [cx, cy + (i - (N.length - 1) / 2) * 30]; }); return; }
    N.forEach(function (u) { var col = u.pair === 1 ? cx - 82 : cx + 82; at[u.id] = u.mate ? [col, cy + low + (u.from === 'p' ? -13 : 13)] : low ? [col, cy + low] : [u.from === 'p' ? col : cx + (u.pair === 1 ? 66 : -66), cy + (u.from === 'p' ? -40 : 44) + (u.pair === 1 ? 0 : 6)]; });
  });
  return at;
}
function strand(pair, g, x, y, d, from, rest) {   // one row of beads; blue edge = paternal, dark edge = maternal (blue = father on the whole site; the printed manual, p. 8-2 and 9-7, has it the other way), so an exchanged piece can be seen
  var P = PAIRS[pair], h = '', w = (P.n.reduce(function (a, b) { return a + b; }) + 1.6) * d, X = x - w / 2; h += '<line x1="' + (X + d / 2) + '" x2="' + (X + w - d / 2) + '" y1="' + y + '" y2="' + y + '" stroke="#000" stroke-width="' + d * .18 + '"/>';
  P.n.forEach(function (n, i) {
    if (i === P.c) { if (!rest) h += centromere(X + .8 * d, y, d, from); X += 1.6 * d; }
    for (var k = 0; k < n; k++) { h += '<circle cx="' + (X + d / 2) + '" cy="' + y + '" r="' + d * .44 + '" fill="' + P.col[i][g[i][0]] + '" stroke="' + (g[i][1] === 'p' ? '#0b2f7a' : '#5a4300') + '" stroke-width="' + d * .13 + '"' + (g[i][1] === from ? '' : ' data-swapped=""') + '/>'; X += d; }
  }); return h;
}
function centromere(x, y, d, from) { return from === 'm' ? '<rect x="' + (x - d * .72) + '" y="' + (y - d * .72) + '" width="' + d * 1.44 + '" height="' + d * 1.44 + '" fill="#FFD100" stroke="#000" stroke-width="' + d * .16 + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + d * .78 + '" fill="#1f5fd0" stroke="#000" stroke-width="' + d * .16 + '"/>'; }
function cenX(u) { var P = PAIRS[u.pair], a = 0, i; for (i = 0; i < P.c; i++) a += P.n[i]; return (a + .8) * D - long(u.pair) / 2; }
function unit(u, p) {
  var dy = u.s.length > 1 ? 5.6 : 0, h = u.s.map(function (g, i) { return strand(u.pair, g, p[0], p[1] + (u.s.length > 1 ? (i ? dy : -dy) : 0), D, u.from, u.s.length > 1); }).join('');
  if (u.s.length > 1) { var x = p[0] + cenX(u); h += u.from === 'm' ? '<rect x="' + (x - 7.5) + '" y="' + (p[1] - 12) + '" width="15" height="24" fill="#FFD100" stroke="#000" stroke-width="1.6"/>' : '<ellipse cx="' + x + '" cy="' + p[1] + '" rx="8" ry="12.5" fill="#1f5fd0" stroke="#000" stroke-width="1.6"/>'; }
  return h;
}
function cent(x, y) { return '<g stroke="#000" stroke-width="1.2"><rect x="' + (x - 15) + '" y="' + (y - 4) + '" width="14" height="8" rx="2" fill="#f08a24"/><rect x="' + (x + 3) + '" y="' + (y - 7) + '" width="8" height="14" rx="2" fill="#f08a24"/></g>'; }
function draw(s, o) {
  o = o || {}; var at = layout(s, o.counts), B = boxes(s.cells, o.counts), h = '';
  B.forEach(function (b, c) {
    var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, top = b[1] + 14, bot = b[1] + b[3] - 14, mine = s.units.filter(function (u) { return u.cell === c; });
    h += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="' + Math.min(110, b[3] / 2.2) + '" fill="#fdf6e3" stroke="#000" stroke-width="2.5"/>';
    if (s.nucleus) h += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (s.cells === 1 ? 210 : 112) + '" ry="' + (s.cells === 1 ? 100 : 68) + '" fill="#efe7fb" stroke="#4B2E83" stroke-width="3" stroke-dasharray="16 5"/>' + (s.cells === 1 ? '<circle cx="' + cx + '" cy="' + (cy - 78) + '" r="13" fill="#8d6bc7" stroke="#4B2E83" stroke-width="1.5"/>' : '');
    if (s.cent === 'poles') {
      if (s.spin) {
        [-90, -30, 30, 90].forEach(function (d) { h += '<path d="M' + cx + ' ' + top + 'Q' + (cx + d * (b[2] / 260)) + ' ' + cy + ' ' + cx + ' ' + bot + '" fill="none" stroke="#7a8a7a" stroke-width="1.3"/>'; });
        mine.forEach(function (u) { if (u.z === 'N') return; var x = at[u.id][0] + cenX(u), y = at[u.id][1]; if (/[TUP]/.test(u.z)) h += '<line x1="' + cx + '" y1="' + top + '" x2="' + x + '" y2="' + (y - 8) + '" stroke="#2c5e2c" stroke-width="1.8"/>'; if (/[BLP]/.test(u.z)) h += '<line x1="' + cx + '" y1="' + bot + '" x2="' + x + '" y2="' + (y + 8) + '" stroke="#2c5e2c" stroke-width="1.8"/>'; });
        if (mine.some(function (u) { return /[UPL]/.test(u.z); }) || o.plate) h += '<line x1="' + (b[0] + 8) + '" x2="' + (b[0] + b[2] - 8) + '" y1="' + cy + '" y2="' + cy + '" stroke="#000" stroke-width="1.4" stroke-dasharray="4 6"/>';
      }
      h += cent(cx, top) + cent(cx, bot);
    } else { h += cent(cx + (s.cells === 1 ? 60 : 0), top + (s.cells === 1 ? 24 : 2)); if (s.cent === 2) h += cent(cx + (s.cells === 1 ? 98 : 36), top + (s.cells === 1 ? 24 : 2)); }
  });
  s.units.forEach(function (u) {
    var p = at[u.id], w = long(u.pair) + 10, hh = u.s.length > 1 ? 30 : 20, sel = o.sel === u.id;
    h += '<g' + (o.live ? ' class="bu" data-u="' + u.id + '" tabindex="0" role="button" aria-pressed="' + sel + '" aria-label="' + esc(name(u) + ', ' + (u.mate ? 'beside its partner' : ZN[u.z]) + (s.cells > 1 ? ', cell ' + (u.cell + 1) : '')) + '"' : '') + '>' + (o.live ? '<rect class="bh" x="' + (p[0] - w / 2) + '" y="' + (p[1] - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="8" fill="' + (sel ? '#fff27a' : 'transparent') + '" stroke="' + (sel ? '#000' : 'none') + '" stroke-width="2.5"/>' : '') + unit(u, p) + '</g>';
  });
  var c = counts(s);
  if (o.counts) B.forEach(function (b, i) { h += '<text x="' + (b[0] + b[2] / 2) + '" y="' + (b[1] + b[3] + 24) + '" text-anchor="middle" font-size="24" font-weight="700" fill="#000">' + c[i] + (s.cells === 4 ? ' (n' + (c[i] > 2 ? ' + 1' : c[i] < 2 ? ' − 1' : '') + ')' : '') + '</text>'; });
  return '<svg viewBox="0 0 ' + W + ' ' + (o.counts ? (s.cells === 4 ? 456 : 428) : H) + '" xmlns="http://www.w3.org/2000/svg" ' + (o.live ? 'role="group" aria-label="The cell. Pick a chromosome, then a place."' : 'role="img" aria-label="' + esc(o.alt || describe(s)) + '"') + '>' + (o.title ? '<title>' + esc(o.title) + '</title>' : '') + h + '</svg>';
}
function describe(s) {
  return s.cells + (s.cells > 1 ? ' cells' : ' cell') + ', ' + (s.nucleus ? 'nuclear membrane whole' : 'no nuclear membrane') + (s.spin ? ', spindle' : '') + '. ' + counts(s).map(function (n, i) {
    return (s.cells > 1 ? 'Cell ' + (i + 1) + ': ' : '') + s.units.filter(function (u) { return u.cell === i; }).map(function (u) { return name(u) + ' ' + (u.mate ? 'beside its partner' : ZN[u.z]); }).join('; '); }).join('. ') + '.';
}
function gametes(s) { return counts(s).map(function (n, i) { return s.units.filter(function (u) { return u.cell === i; }).map(function (u) { return u.s.map(function (g) { return g.map(function (x) { return x[0]; }).join(''); }); }); }); }
function lettersHtml(s) {
  return '<p class="blt">' + counts(s).map(function (n, i) { return '<span><b>' + (s.cells > 1 ? 'Cell ' + (i + 1) : 'Alleles') + ':</b> ' + s.units.filter(function (u) { return u.cell === i; }).map(function (u) { return u.s.map(function (g) { return g.map(function (x, k) { return letter(u.pair, k, x[0]); }).join(' '); }).filter(function (t, k, l) { return !k || t !== l[0]; }).join(' / '); }).join(' · ') + '</span>'; }).join('') + '</p>';
}
// the four strands alone, large, one under the other (Lab 10 bead person)
function strands(genes, o) {
  o = o || {}; var g = fresh(genes), d = 22, y = 0, h = '';
  g.units.forEach(function (u, i) { y += i === 2 ? 74 : 52; var P = PAIRS[u.pair], x = 180 - (P.n.reduce(function (a, b) { return a + b; }) + 1.6) * d / 2; h += strand(u.pair, u.s[0], 180, y, d, u.from);
    if (o.letters) P.n.forEach(function (n, k) { if (k === P.c) x += 1.6 * d; h += '<text x="' + (x + n * d / 2) + '" y="' + (y + 28) + '" text-anchor="middle" font-size="18" font-weight="700">' + (u.pair === 1 && k === 2 ? (u.s[0][k][0] === 'o' ? 'i' : 'I') + '<tspan dy="-6" font-size="14">' + u.s[0][k][0] + '</tspan>' : u.s[0][k][0]) + '</text>'; x += n * d; }); });
  return '<svg viewBox="0 0 360 ' + (y + 40) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(o.alt || 'Four strands of beads: two long ones with the centromere in the middle, two short ones with the centromere off center.') + '">' + h + '</svg>';
}

// ---- the model on the page ----
var css = '.beads{container-type:inline-size}.bg{display:grid;gap:4px 16px;align-items:start}@container (min-width:720px){.bg{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}}.beads .bc button{padding:4px 10px}.beads .bc .q{font-size:1rem}.beads .bv{max-width:700px}.beads svg{display:block;width:100%;height:auto;touch-action:pan-y;user-select:none;-webkit-user-select:none}.beads .bu{cursor:grab;touch-action:none;outline:none}.beads .bu:focus-visible .bh{stroke:#1a5fb4;stroke-width:4}.beads .row{margin:6px 0 0}.beads .bk{display:flex;flex-wrap:wrap;gap:2px 16px;margin:4px 0 0}.beads .bk i{display:inline-block;width:15px;height:15px;margin-right:5px;border:2px solid #000;vertical-align:-2px}.beads .bk i.p{background:#1f5fd0;border-radius:50%}.beads .bk i.m{background:#FFD100}.beads .bk i.c{background:#f08a24;width:18px;height:10px;vertical-align:0}.blt{display:flex;flex-wrap:wrap;gap:2px 18px;margin:4px 0}.beads .bs{min-height:1.5em;margin:6px 0 0;font-weight:700}';
function style() { if (!document.getElementById('beadsCss')) { var c = document.createElement('style'); c.id = 'beadsCss'; c.textContent = css; document.head.appendChild(c); } }
function LabBeads(el, o) {
  o = o || {}; style(); var mei = o.model === 'meiosis', s = o.start && o.start !== 'G1' ? build(o.start, o) : fresh(o.genes), past = [], sel = '', say = '', api, tools = o.tools || ['copy', 'nucleus', 'centrioles', 'spindle', 'cross', 'split', 'pull', 'divide'], drag = null;
  el.className = (el.className + ' beads').trim(); el.innerHTML = '<div class="bg"><div class="bv"></div><div class="bc"><div class="bz"></div><p class="bs" role="status"></p><div class="bt"></div><p class="bk"><span><i class="p"></i>paternal (blue, round)</span><span><i class="m"></i>maternal (yellow, square)</span><span><i class="c"></i>centrioles</span></p><div class="bl"></div></div></div>';
  var V = el.querySelector('.bv'), Z = el.querySelector('.bz'), T = el.querySelector('.bt'), M = el.querySelector('.bs'), Lt = el.querySelector('.bl');
  function u(id) { return s.units.filter(function (x) { return x.id === id; })[0]; }
  function run(k, a, b) { var was = copy(s), why = act[k](s, a, b, mei); if (why) { s = was; say = why; } else { past.push(was); if (past.length > 60) past.shift(); say = ''; if (sel && !u(sel)) sel = ''; if (o.onChange) o.onChange(copy(s)); } render(); return !why; }
  function btn(k, t, a, off) { return '<button type="button" data-t="' + k + '"' + (a === undefined ? '' : ' data-a="' + a + '"') + (off ? ' disabled' : '') + '>' + t + '</button>'; }
  function render() {
    var f = document.activeElement, had = f && el.contains(f) ? (f.getAttribute('data-u') ? '[data-u="' + f.getAttribute('data-u') + '"]' : f.getAttribute('data-t') ? '[data-t="' + f.getAttribute('data-t') + '"]' + (f.getAttribute('data-a') ? '[data-a="' + f.getAttribute('data-a') + '"]' : '') : '') : '';
    V.innerHTML = draw(s, { live: true, sel: sel });
    var x = u(sel), h = '';
    if (x) {
      h = '<p class="q">Move the ' + name(x) + ':</p><div class="row">' + ['T', 'U', 'P', 'L', 'B', 'N'].filter(function (z) { return mei || !/[UL]/.test(z) || x.s.length === 1; }).map(function (z) { return btn('move', { T: 'Top pole', U: 'Above the plate', P: 'On the plate', L: 'Below the plate', B: 'Bottom pole', N: 'Loose' }[z], z, x.z === z && !x.mate); }).join('');
      if (mei && s.cells === 1 && x.s.length > 1 && x.z === 'N' && !x.mate) h += s.units.filter(function (y) { return y !== x && y.z === 'N'; }).map(function (y) { return btn('pair', 'Beside the ' + PAIRS[y.pair].size + ' ' + (y.from === 'p' ? 'blue' : 'yellow') + ' one', y.id); }).join('');
      h += '</div>';
    } else h = '<p class="how">Drag a chromosome, or tap it and then tap a place.</p>';
    Z.innerHTML = h; M.textContent = say; M.hidden = !say;
    function has(k) { return tools.indexOf(k) > -1; }
    T.innerHTML = '<div class="row">' + [has('copy') && s.cells === 1 && !s.copied ? btn('copy', 'Copy the DNA') : '', has('centrioles') && s.cent !== 'poles' ? btn('centrioles', s.cent === 1 ? 'Copy the centrioles' : 'Centrioles to the poles') : '', has('nucleus') ? btn('nucleus', s.nucleus ? 'Nuclear membrane: remove' : 'Nuclear membrane: form') : '', has('spindle') ? btn('spindle', s.spin ? 'Spindle: remove' : 'Spindle: add') : '',
      mei && has('cross') && s.cells === 1 ? [1, 2].map(function (p) { var l = of(s, p); return l[0].mate ? btn('cross', 'Cross over: ' + PAIRS[p].size + ' pair', p) : ''; }).join('') : '', has('split') && s.copied ? btn('split', 'Separate the sisters') : '', has('pull') && s.spin ? btn('pull', 'Pull to the poles') : '', has('divide') && s.cells < (mei ? 4 : 2) ? btn('divide', s.cells > 1 ? 'Divide both cells' : 'Divide the cell') : ''].join('') +
      '<button type="button" data-t="undo"' + (past.length ? '' : ' disabled') + '>Undo</button><button type="button" data-t="over">Start over</button></div>';
    Lt.innerHTML = o.letters ? lettersHtml(s) : '';
    if (had) { var t = el.querySelector(had); if (!t || t.disabled) t = sel && el.querySelector('[data-u="' + sel + '"]') || T.querySelector('button:not([disabled])'); if (t) t.focus({ preventScroll: true }); }
  }
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !el.contains(b)) return; var k = b.getAttribute('data-t'), a = b.getAttribute('data-a');
    if (k === 'undo') { if (past.length) { s = past.pop(); sel = u(sel) ? sel : ''; say = ''; if (o.onChange) o.onChange(copy(s)); render(); } }
    else if (k === 'over') { past.push(copy(s)); s = o.start && o.start !== 'G1' ? build(o.start, o) : fresh(o.genes); sel = ''; say = 'Back at the start. Undo brings your cell back.'; if (o.onChange) o.onChange(copy(s)); render(); }
    else if (k === 'move') { var was = sel; if (run('move', sel, a)) { sel = was; render(); } }
    else if (k === 'pair') { if (run('pair', sel, a)) { sel = ''; render(); } }
    else if (k === 'cross') run('cross', +a); else if (k) run(k);
  });
  // touch and mouse: the nearest chromosome within a finger's width
  function pt(e) { var r = V.firstChild.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, W / r.width]; }
  function near(p, not) { var at = layout(s), best = '', d = 1e9; s.units.forEach(function (x) { if (x.id === not) return; var q = at[x.id], w = long(x.pair) / 2, dx = Math.max(0, Math.abs(p[0] - q[0]) - w), dy = Math.max(0, Math.abs(p[1] - q[1]) - 8), t = Math.hypot(dx, dy); if (t < d) { d = t; best = x.id; } }); return d < 18 * p[2] ? best : ''; }
  function zone(p, id) { var b = boxes(s.cells)[u(id).cell], y = (p[1] - b[1]) / b[3]; return y < .27 ? 'T' : y > .73 ? 'B' : (mei && u(id).s.length > 1 && s.cells === 1) || u(id).s.length === 1 ? (y < .47 ? 'U' : y > .53 ? 'L' : 'P') : 'P'; }
  V.addEventListener('pointerdown', function (e) { if (e.button) return; var p = pt(e), id = near(p); drag = { id: id, from: p, x: e.clientX, y: e.clientY, on: false }; if (id && e.pointerType === 'mouse') e.preventDefault(); });
  function moved(e) { if (!drag || !drag.id) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.on = true; var p = pt(e), g = V.querySelector('[data-u="' + drag.id + '"]'); if (g) g.setAttribute('transform', 'translate(' + (p[0] - drag.from[0]) + ' ' + (p[1] - drag.from[1]) + ')'); }
  function up(e) {
    if (!drag) return; var g = drag, p = pt(e), a, b; drag = null; if (e.type === 'pointercancel') { render(); return; }
    if (g.on) { sel = g.id; a = u(g.id); b = near(p, g.id) && u(near(p, g.id)); if (mei && s.cells === 1 && a.z === 'N' && a.s.length > 1 && b && b.z === 'N' && !a.mate) { if (run('pair', g.id, b.id)) { sel = ''; render(); } } else run('move', g.id, s.nucleus ? 'P' : zone(p, g.id)); return; }
    if (!V.contains(e.target)) return;
    if (g.id) { a = u(sel); b = u(g.id); if (mei && a && a !== b && a.pair === b.pair && a.from !== b.from && a.z === 'N' && b.z === 'N' && !a.mate && a.s.length > 1 && s.cells === 1) { if (run('pair', a.id, b.id)) { sel = ''; render(); } return; } sel = sel === g.id ? '' : g.id; say = ''; render(); }
    else if (sel) run('move', sel, zone(p, sel));
  }
  window.addEventListener('pointermove', moved); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  V.addEventListener('keydown', function (e) {
    var g = e.target.closest('[data-u]'); if (!g) return; var id = g.getAttribute('data-u'), x = u(id), l = mei || x.s.length === 1 ? ['T', 'U', 'P', 'L', 'B'] : ['T', 'P', 'B'], i = l.indexOf(x.z);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = sel === id ? '' : id; say = ''; render(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); sel = id; run('move', id, x.z === 'N' ? 'P' : l[Math.max(0, Math.min(l.length - 1, i + (e.key === 'ArrowUp' ? -1 : 1)))]); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); var n = [].slice.call(V.querySelectorAll('[data-u]')), k = n.indexOf(g); n[(k + (e.key === 'ArrowRight' ? 1 : n.length - 1)) % n.length].focus(); }
    else if (e.key === 'Escape') { sel = ''; render(); }
  });
  api = { check: function (st) { return check(s, st, o); }, state: function () { return copy(s); }, load: function (x) { if (x && Array.isArray(x.units) && x.units.length) { s = copy(x); past = []; sel = ''; say = ''; render(); } }, set: function (st) { past.push(copy(s)); s = build(st, o); sel = ''; say = ''; if (o.onChange) o.onChange(copy(s)); render(); }, undo: function () { if (past.length) { s = past.pop(); if (o.onChange) o.onChange(copy(s)); render(); } }, counts: function () { return counts(s); }, gametes: function () { return gametes(s); } };
  el.__b = api; render(); return api;
}
LabBeads.picture = function (stage, o) { return draw(build(stage, o), o); };
LabBeads.still = function (st, o) { style(); try { return draw(st, o) + (o && o.letters ? lettersHtml(st) : ''); } catch (e) { return ''; } };
LabBeads.strands = strands; LabBeads.build = build; LabBeads.check = check; LabBeads.stages = ORDER; LabBeads.genes = GENES; LabBeads.pairs = PAIRS;
window.LabBeads = LabBeads;
})();

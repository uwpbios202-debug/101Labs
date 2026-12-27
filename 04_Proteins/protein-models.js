/* 3D molecules for Lab 4, the way Lab 3's sugar-builder.js does it for sugars. Needs three.js r128 (global THREE); styles are sugar-builder.css and bench4.css.
 * var m = ProteinModel(name): m.el goes on the page (it can be moved, it keeps its place), m.show(i) glides to view i, m.light(group) glows a group,
 * m.find(group, cb) waits for a tap: cb(true or false, name of what was tapped). m.still(true) stops the turning while a student aims.
 * Models: amino (general formula) glycine alanine valine threonine dipeptide polypeptide (built atom by atom, colors of the lab's model kit)
 * and fold denature hemoglobin (atoms first, then ribbons from protein-shapes.js, which these three need). Atoms keep their ids from view to view, so what moves glides.
 * slide = the view has a slider under it (straight chain to coil, strands apart to together) and a pull test: at(s) gives the places at s = 0 to 1, need[j] = when hydrogen bond j snaps on. Hydrogen bonds are the thick green lines.
 * A view may also have ribs (ribbons), dots (hydrogen bonds: [atom, atom]), tags (words), turn ([x, y] it is seen from), enter (it comes in from the right), extra() (other shapes), reach. */
(function () {
'use strict';
var KIT = { C: [0x222222, .36], H: [0xffffff, .22], O: [0x1f6fdb, .33], N: [0xd3222a, .34], R: [0xf2c230, .62], S: [0xb59a00, .5] };
var STEP = 1.22, ZIG = .42, TILT = -.7, GAP = 1.9;
function add(a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function sub(a, b) { return add(a, b, -1); }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function unit(a) { var l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }
// three more bonds on an atom that already has one coming in along d
function three(d, turn) {
  var u = unit(cross(d, Math.abs(d[0]) > .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u);
  return [0, 1, 2].map(function (i) { var f = (turn || 0) + i * 2.0944; return add(add([d[0] / 3, d[1] / 3, d[2] / 3], u, .943 * Math.cos(f)), v, .943 * Math.sin(f)); });
}
// ---- one amino acid, drawn as in the manual: NH2, COOH, H and R on the alpha carbon. at = its place in the chain (0, 1, 2...), dx = shifted right by
function amino(kind, p, at, dx) {
  var A = {}, B = [], G = { amino: [], carboxyl: [], alpha: [], alphaH: [], r: [] };
  function pos(k) { return [k * STEP + dx, k % 2 ? -ZIG : ZIG, 0]; }
  function atom(id, t, q, g) { A[p + id] = { t: t, p: q }; G[g].push(p + id); }
  function bond(a, b, n) { B.push([p + a, p + b, n || 1]); }
  var k = at * 3, up = k % 2 ? -1 : 1, n = pos(k), ca = pos(k + 1), c = pos(k + 2), ox = pos(k + 3);
  atom('N', 'N', n, 'amino'); atom('H1', 'H', [n[0] - .3, n[1] + up * .4, .72], 'amino'); atom('H2', 'H', [n[0] - .3, n[1] + up * .4, -.72], 'amino');
  atom('CA', 'C', ca, 'alpha'); atom('HA', 'H', add(ca, [0, -up * .5, up * .82]), 'alphaH');
  atom('C', 'C', c, 'carboxyl'); atom('O', 'O', [c[0], c[1] + up * 1.15, 0], 'carboxyl');
  atom('OX', 'O', ox, 'carboxyl'); atom('HX', 'H', [ox[0] + .8, ox[1] + up * .3, 0], 'carboxyl');
  bond('N', 'H1'); bond('N', 'H2'); bond('N', 'CA'); bond('CA', 'HA'); bond('CA', 'C'); bond('C', 'O', 2); bond('C', 'OX'); bond('OX', 'HX');
  var d = unit([0, -up * .5, -up * .82]);   // left-handed (L), as in living things
  function carbon(id, from, dir) { atom(id, 'C', add(A[p + from].p, dir, 1.35), 'r'); bond(from, id); return A[p + id].p; }
  function hyd(id, from, dir) { atom(id, 'H', add(A[p + from].p, dir, .96), 'r'); bond(from, id); }
  function methyl(id, from, dir) { carbon(id, from, dir); three(dir, .5).forEach(function (h, i) { hyd(id + 'h' + i, id, h); }); }
  if (kind === 'any') { atom('R', 'R', add(ca, d, 1.5), 'r'); bond('CA', 'R'); }
  if (kind === 'gly') { hyd('RH', 'CA', d); }
  if (kind === 'ala') methyl('CB', 'CA', d);
  if (kind === 'val' || kind === 'thr') {
    var cb = carbon('CB', 'CA', d), s = three(d, kind === 'val' ? .3 : 0);
    if (kind === 'val') { hyd('HB', 'CB', s[0]); methyl('G1', 'CB', s[1]); methyl('G2', 'CB', s[2]); }
    else {   // carbon 3 of natural threonine is R: OH, alpha carbon, CH3 run clockwise with H at the back
      if (dot(cross(s[0], sub(ca, cb)), s[1]) > 0) s = [s[1], s[0], s[2]];
      atom('OG', 'O', add(cb, s[0], 1.25), 'r'); bond('CB', 'OG'); atom('HG', 'H', add(A[p + 'OG'].p, three(s[0], 1)[0], .85), 'r'); bond('OG', 'HG');
      methyl('G2', 'CB', s[1]); hyd('HB', 'CB', s[2]);
    }
  }
  return { atoms: A, bonds: B, groups: G };
}
var WORD = { amino: 'the amino group', carboxyl: 'the carboxyl group', alpha: 'the alpha carbon', alphaH: 'the hydrogen on the alpha carbon', r: 'an R group (side chain)', water: 'water', subunit: 'a polypeptide chain', heme: 'a heme group', iron: 'iron (Fe)', oxygen: 'oxygen', rib: 'a polypeptide chain' };
function level(m) {   // tip the model so side chains point up and down, then centre it
  var c = Math.cos(TILT), s = Math.sin(TILT), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
  Object.keys(m.atoms).forEach(function (i) { var q = m.atoms[i].p; q = m.atoms[i].p = [q[0], q[1] * c - q[2] * s, q[1] * s + q[2] * c]; [0, 1, 2].forEach(function (k) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }); });
  Object.keys(m.atoms).forEach(function (i) { m.atoms[i].p = m.atoms[i].p.map(function (v, k) { return v - (lo[k] + hi[k]) / 2; }); });
  return m;
}
// a row of amino acids. gaps[i] = is there a gap (not yet joined) before amino acid i+1. wet[i] = the water from that join is still shown
function chain(kinds, joined, wet) {
  var m = { atoms: {}, bonds: [], groups: { amino: [], carboxyl: [], alpha: [], alphaH: [], r: [], water: [], link: [], leave: [], backbone: [], end: [] } }, dx = 0;
  kinds.forEach(function (kind, i) {
    if (i && !joined[i - 1]) dx += GAP + STEP;
    var a = amino(kind, 'abcd'.charAt(i), i, dx);
    Object.assign(m.atoms, a.atoms); m.bonds = m.bonds.concat(a.bonds);
    Object.keys(a.groups).forEach(function (g) { m.groups[g] = m.groups[g].concat(a.groups[g]); });
  });
  kinds.forEach(function (kind, i) {
    var p = 'abcd'.charAt(i), q = 'abcd'.charAt(i + 1); m.groups.backbone.push(p + 'N', p + 'CA', p + 'C');
    if (i === kinds.length - 1) return;
    var w = [p + 'OX', p + 'HX', q + 'H2']; m.groups.leave = m.groups.leave.concat(w);
    if (!joined[i]) return;
    var up = (i + 1) * 3 % 2 ? -1 : 1, n = m.atoms[q + 'N'].p;
    m.atoms[q + 'H1'].p = [n[0], n[1] + up * .95, 0];
    m.bonds = m.bonds.filter(function (b) { return !(b[0] === p + 'C' && b[1] === p + 'OX') && !(b[0] === q + 'N' && b[1] === q + 'H2'); });
    m.bonds.push([p + 'C', q + 'N', 1]); m.groups.link.push(p + 'C', q + 'N');
    if (!wet || !wet[i]) { w.forEach(function (id) { delete m.atoms[id]; }); m.bonds = m.bonds.filter(function (b) { return w.indexOf(b[0]) < 0 && w.indexOf(b[1]) < 0; }); return; }
    var o = [n[0] - .6, 0, 4.2]; m.atoms[w[0]].p = o; m.atoms[w[1]].p = add(o, [-.72, 0, .5]); m.atoms[w[2]].p = add(o, [.72, 0, .5]);   // water: below the chain once it is tipped
    m.bonds.push([w[0], w[2], 1]); m.groups.water = m.groups.water.concat(w);
  });
  m.groups.end = ['aN', 'aH1', 'aH2'];
  Object.keys(m.groups).forEach(function (g) { m.groups[g] = m.groups[g].filter(function (i, k, all) { return m.atoms[i] && all.indexOf(i) === k; }); });
  ['amino', 'carboxyl'].forEach(function (g) { m.groups[g] = m.groups[g].filter(function (i) { return m.groups.water.indexOf(i) < 0; }); });
  return level(m);
}
// ---- how a protein folds, drawn like the textbook's four levels (Fig. 5.18): real atoms first, then ribbons. Everything is in angstroms ----
var LET = 'abcdefghijklmnopqrstuvwxyz', SEQ = ['Gly', 'Pro', 'Thr', 'Gly', 'Thr', 'Gly', 'Glu', 'Ser', 'Lys', 'Cys', 'Pro', 'Leu', 'Met', 'Val'];   // the first 14 of transthyretin, as in the textbook
var LINK = { ion: '#c2185b', ss: '#7a6600', hp: '#b85000' }, PURPLE = 0x9a4fa3, BLUE = 0x7f93d1, ALPHA = 0x5468b4, BETA = 0x22b3a6;
function mean(l) { return l.reduce(function (s, p) { return add(s, p, 1 / l.length); }, [0, 0, 0]); }
function spread(m) { return Object.assign({ atoms: {}, bonds: [], groups: {}, ribs: [], dots: [], tags: [] }, m); }
function set(m, id, t, p, g, r) { m.atoms[id] = { t: t, p: p, r: r }; (Array.isArray(g) ? g : [g]).forEach(function (k) { (m.groups[k] = m.groups[k] || []).push(id); }); }
function place(a, b, c, l, ang, dih) {   // the next atom of a chain, from bond length, angle and twist
  ang *= Math.PI / 180; dih *= Math.PI / 180; var bc = unit(sub(c, b)), n = unit(cross(sub(b, a), bc)), q = cross(n, bc);
  return add(add(add(c, bc, -l * Math.cos(ang)), q, l * Math.sin(ang) * Math.cos(dih)), n, l * Math.sin(ang) * Math.sin(dih));
}
function backbone(n, phi, psi) {   // [{N, CA, C, O, H}] with real bond lengths
  var a = [[0, 0, 0], [1.46, 0, 0]], out = [], i, k; a.push(place([0, 1, 0], a[0], a[1], 1.53, 111, 180));
  for (i = 1; i < n + 1; i++) { k = a.length; a.push(place(a[k - 3], a[k - 2], a[k - 1], 1.33, 117, psi)); a.push(place(a[k - 2], a[k - 1], a[k], 1.46, 121, 180)); a.push(place(a[k - 1], a[k], a[k + 1], 1.53, 111, phi)); }
  for (i = 0; i < n; i++) { var N = a[i * 3], A = a[i * 3 + 1], C = a[i * 3 + 2], M = a[i * 3 + 3], P = i ? a[i * 3 - 1] : add(N, sub(N, A)); out.push({ N: N, CA: A, C: C, O: add(C, unit(add(unit(sub(C, A)), unit(sub(C, M)))), 1.23), H: i ? add(N, unit(add(unit(sub(N, P)), unit(sub(N, A)))), 1.01) : add(N, unit(sub(N, A)), 1.01) }); }
  return out;
}
function turnTo(res, ex, ey) {   // turn a backbone so ex lies along x and ey (made square) along y
  var y = unit(sub(ey, ex.map(function (v) { return v * dot(ey, ex); }))), z = cross(ex, y), c = mean(res.map(function (r) { return r.CA; }));
  return res.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { var q = sub(r[k], c); o[k] = [dot(q, ex), dot(q, y), dot(q, z)]; }); return o; });
}
function sides(r, how) {   // where the R group and the H of the alpha carbon go
  var b = unit(add(unit(sub(r.CA, r.N)), unit(sub(r.CA, r.C)))), p = unit(cross(sub(r.CA, r.N), sub(r.C, r.CA)));
  r.R = add(r.CA, unit(add(b.map(function (v) { return v * (how === 'flat' ? .9 : .58); }), p, how === 'flat' ? -.4 : -.82)), 1.75); r.HA = add(r.CA, unit(add(b.map(function (v) { return v * (how === 'flat' ? .3 : .58); }), p, .9)), 1.05); return r;
}
var LINE = backbone(24, 180, 180); LINE = turnTo(LINE, unit(sub(LINE[22].CA, LINE[0].CA)), [0, 1, 0]).map(function (r) { return sides(r, 'flat'); });
function residue(m, p, r, first, last, ball) {   // one amino acid of a chain
  set(m, p + 'N', 'N', r.N, ['amino', 'backbone']); if (first) { set(m, p + 'H1', 'H', add(r.N, [-.5, 0, .85]), 'amino'); set(m, p + 'H2', 'H', add(r.N, [-.5, 0, -.85]), 'amino'); m.bonds.push([p + 'N', p + 'H2', 1]); } else set(m, p + 'H1', 'H', r.H, 'amino');
  set(m, p + 'CA', 'C', r.CA, ['alpha', 'backbone']); set(m, p + 'HA', 'H', r.HA, 'alphaH'); set(m, p + 'R', 'R', r.R, 'r', ball); set(m, p + 'C', 'C', r.C, ['carboxyl', 'backbone']); set(m, p + 'O', 'O', r.O, 'carboxyl');
  m.bonds.push([p + 'N', p + 'H1', 1], [p + 'N', p + 'CA', 1], [p + 'CA', p + 'HA', 1], [p + 'CA', p + 'R', 1], [p + 'CA', p + 'C', 1], [p + 'C', p + 'O', 2]);
  if (last) { var d = unit(sub(r.C, r.CA)), o = unit(sub(r.C, r.O)), x = unit(add(d, o)); set(m, p + 'OX', 'O', add(r.C, x, 1.33), 'carboxyl'); set(m, p + 'HX', 'H', add(add(r.C, x, 1.33), d, .95), 'carboxyl'); m.bonds.push([p + 'C', p + 'OX', 1], [p + 'OX', p + 'HX', 1]); }
}
var FULL = { Gly: 'glycine', Pro: 'proline', Thr: 'threonine', Glu: 'glutamic acid', Ser: 'serine', Lys: 'lysine', Cys: 'cysteine', Leu: 'leucine', Met: 'methionine', Val: 'valine' };
function link(m, i) { m.bonds.push([LET[i] + 'C', LET[i + 1] + 'N', 1]); (m.groups.link = m.groups.link || []).push(LET[i] + 'C', LET[i + 1] + 'N'); }
function moved(r, f) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = f(r[k]); }); return o; }
function four(on) {   // four amino acids, apart or joined; three waters
  var m = spread(), i, gap = on ? 0 : 3.1, dy = on ? 1.6 : 0; if (on) m.turn = [0, 0];
  for (i = 0; i < 4; i++) {
    var r = moved(LINE[i], function (p) { return add(p, [i * gap, dy, 0]); }), p = LET[i]; residue(m, p, r, true, true); if (on && i) { delete m.atoms[p + 'H2']; m.atoms[p + 'H1'].p = r.H; }
    if (on && i < 3) { delete m.atoms[p + 'OX']; delete m.atoms[p + 'HX']; }
  }
  if (on) for (i = 0; i < 3; i++) {   // the –OH of one and an –H of the next leave as water
    var w = [LINE[0].CA[0] + 3 + i * 3.7, -4.4, 0], a = LET[i], b = LET[i + 1]; link(m, i);
    m.atoms[a + 'OX'] = { t: 'O', p: w }; m.atoms[a + 'HX'] = { t: 'H', p: add(w, [-.75, -.5, 0]) }; m.atoms[b + 'H2'] = { t: 'H', p: add(w, [.75, -.5, 0]) };
    m.bonds.push([a + 'OX', b + 'H2', 1]); (m.groups.water = m.groups.water || []).push(a + 'OX', a + 'HX', b + 'H2'); m.tags.push({ t: 'H₂O', p: add(w, [0, -1.9, 0]) });
  }
  m.bonds = m.bonds.filter(function (b) { return m.atoms[b[0]] && m.atoms[b[1]] && !(on && (/OX$/.test(b[1]) && /C$/.test(b[0]) && b[0][0] !== 'd') && b[0][1] === 'C') && !(on && /H2$/.test(b[1]) && /N$/.test(b[0]) && b[0][0] !== 'a'); });
  ['amino', 'carboxyl'].forEach(function (g) { m.groups[g] = m.groups[g].filter(function (id) { return m.atoms[id] && (m.groups.water || []).indexOf(id) < 0; }); });
  return centre(m);
}
function centre(m) { var ids = Object.keys(m.atoms), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; ids.forEach(function (i) { m.atoms[i].p.forEach(function (v, k) { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); }); var c = lo.map(function (v, k) { return (v + hi[k]) / 2; }); ids.forEach(function (i) { m.atoms[i].p = sub(m.atoms[i].p, c); }); m.tags.forEach(function (t) { t.p = sub(t.p, c); }); m.ribs.forEach(function (r) { r.p = r.p.map(function (p) { return sub(p, c); }); }); return m; }
function primary() {   // 14 amino acids in a row that turns once, so it fits
  var m = spread(), R = 5.4, L = 18.4, x0 = LINE[0].N[0];
  function bend(p) { var s = p[0] - x0, h = p[1], a; if (s < L) return [s, R + h, p[2]]; if (s < L + Math.PI * R) { a = (s - L) / R; return [L + (R + h) * Math.sin(a), (R + h) * Math.cos(a), p[2]]; } return [L - (s - L - Math.PI * R), -R - h, p[2]]; }
  for (var i = 0; i < 14; i++) { residue(m, LET[i], moved(LINE[i], bend), !i, i === 13); if (i) link(m, i - 1); m.tags.push({ t: SEQ[i], p: add(m.atoms[LET[i] + 'R'].p, [0, 0, .9]), s: 1, w: i }); }
  m.walk = SEQ;   // read one at a time, from the amino end
  m.tags.push({ t: 'H₂O', p: [0, 0, 0], g: 'water' }, { t: 'Peptide bond', p: [0, 0, 0], g: 'bond', n: 1, c: '#0a5c66' });
  return centre(m);
}
function helix() {   // and every shape on the way from the straight chain to the coil: only the two twists of the backbone change, no bond gets longer
  var N = 40, frames = [], i, k, m;
  function build(r) { var q = spread(); r.forEach(function (x, j) { residue(q, LET[j], x, !j, j === 13, .5); if (j) link(q, j - 1); }); return q; }
  for (k = N; k >= 0; k--) {   // from the coil back to straight, each one turned to fit the one before
    var f = k / N, r = backbone(14, -139 + 82 * f, 135 - 182 * f), ca = r.map(function (q) { return q.CA; }), last = frames[0];
    r = turnTo(r, unit(sub(mean(ca.slice(10)), mean(ca.slice(0, 4)))), [.01, 1, .02]).map(function (q) { return sides(q); });
    if (last) { var c = 0, z = 0; r.forEach(function (q, j) { var p = q.CA, o = last[j].CA; c += p[1] * o[1] + p[2] * o[2]; z += p[1] * o[2] - p[2] * o[1]; }); var l = Math.hypot(c, z) || 1; c /= l; z /= l; r = r.map(function (q) { return moved(q, function (p) { return [p[0], p[1] * c - p[2] * z, p[1] * z + p[2] * c]; }); }); }
    frames.unshift(r);
  }
  m = build(frames[N]); var shapes = frames.map(function (r) { return build(r).atoms; });
  for (i = 4; i < 14; i++) { m.dots.push([LET[i - 4] + 'O', LET[i] + 'H1']); (m.groups.hbond = m.groups.hbond || []).push(LET[i - 4] + 'O', LET[i] + 'H1'); }
  function rib(s) { var x = s * N, j = Math.min(N - 1, Math.floor(x)); return { id: 'a', t: 'HHHHHHHHHHHHHH', p: frames[j].map(function (q, n) { return add(q.CA, sub(frames[j + 1][n].CA, q.CA), x - j); }), w: frames[j].map(function () { return [s * s, 1.02 - s, 0]; }), c: PURPLE, o: .5 }; }
  m.ribs.push(rib(1)); m.turn = [.15, 0]; m.tags.push({ t: 'α helix', p: [0, 6.6, 0] });
  m.slide = { ends: ['Straight', 'Coiled'], name: 'Hydrogen bonds', start: 'Slide it. Each green line is a hydrogen bond.', holds: 'It holds. One hydrogen bond is weak. ' + m.dots.length + ' together are strong.', opens: 'The coil opened. The peptide bonds still hold the chain in one piece.',
    need: m.dots.map(function (d, j) { return .78 + .2 * j / 9; }), rib: rib, at: function (s) { var x = s * N, j = Math.min(N - 1, Math.floor(x)), o = {}; Object.keys(m.atoms).forEach(function (id) { var p = shapes[j][id].p; o[id] = add(p, sub(shapes[j + 1][id].p, p), x - j); }); return o; } };
  return m;
}
function sheet() {   // three strands side by side; the chain turns back between them
  var m = spread(), n = 6, one = LINE.slice(0, n).map(function (r) { return { N: r.N, CA: r.CA, C: r.C, O: r.O, H: r.H }; }), rib = { id: 'a', t: '', p: [], w: [], c: PURPLE, o: .5 };
  function centreOf(r) { return [(r.H[0] + r.O[0]) / 2, (r.H[1] + r.O[1]) / 2]; }
  function side(r) { return r.O[1] > r.CA[1] ? 1 : -1; }
  function flip(s, k, dir) { var c = centreOf(s[k]), y = c[1] + dir * .98; return s.map(function (r) { return moved(r, function (p) { return [2 * c[0] - p[0], 2 * y - p[1], p[2]]; }); }); }
  one[0].H = add(one[0].N, [0, one[1].H[1] > one[1].N[1] ? -1 : 1, 0]);
  var k = side(one[2]) < 0 ? 2 : 3, two = flip(one, k, -1), k2 = side(two[2]) < 0 ? 2 : 3, all = [one, two, flip(two, k2, -1)];
  all.forEach(function (s, q) {
    var ca = s.map(function (r) { return r.CA[0]; }), up = q % 2 ? 1 : -1;
    function pleat(p) { var i = 0, d = ca[1] > ca[0] ? 1 : -1; while (i < n - 2 && (p[0] - ca[i + 1]) * d > 0) i++; var f = (p[0] - ca[i]) / (ca[i + 1] - ca[i]), z = i % 2 ? 1 : -1; f = Math.max(-.4, Math.min(1.4, f)); return [p[0], p[1], .55 * z * (1 - 2 * f) * up]; }
    s.forEach(function (r, i) {
      r = moved(r, pleat); var z = (i % 2 ? 1 : -1) * up, y = r.O[1] > r.CA[1] ? -1 : 1, id = LET[q * n + i]; r.R = add(r.CA, unit([0, y * .5, z]), 1.6); r.HA = add(r.CA, unit([0, y * .85, -z * .5]), 1.05);
      residue(m, id, r, false, false, .5); if (i) link(m, q * n + i - 1); rib.t += 'E'; rib.p.push(r.CA); rib.w.push([0, 1, 0]);
    });
    if (q < 2) { var e = s[n - 1].CA, b = all[q + 1][0].CA, dir = e[0] > s[0].CA[0] ? 1 : -1; [.12, .32, .5, .68, .88].forEach(function (f) { var a = Math.PI * f; rib.t += 'L'; rib.p.push([e[0] + (b[0] - e[0]) * f + dir * 4.2 * Math.sin(a), e[1] + (b[1] - e[1]) * (1 - Math.cos(a)) / 2, 0]); rib.w.push([0, 0, 1]); }); }
  });
  m.ribs.push(rib);
  var O = [], H = []; Object.keys(m.atoms).forEach(function (i) { if (/O$/.test(i)) O.push(i); if (/H1$/.test(i)) H.push(i); });
  O.forEach(function (o) { H.forEach(function (h) { var a = m.atoms[o].p, b = m.atoms[h].p, d = sub(a, b); if (Math.floor(LET.indexOf(o[0]) / n) !== Math.floor(LET.indexOf(h[0]) / n) && Math.sqrt(dot(d, d)) < 2.6) { m.dots.push([o, h]); (m.groups.hbond = m.groups.hbond || []).push(o, h); } }); });
  centre(m); m.turn = [-.5, 0]; var top = Math.max.apply(null, Object.keys(m.atoms).map(function (i) { return m.atoms[i].p[1]; })); m.tags.push({ t: 'β pleated sheet', p: [0, top + 1.6, 0] });
  // the slider: the first strand comes down to the middle one, then the last strand comes up to it
  function off(q, s) { var k = Math.max(0, Math.min(1, q ? (s - .45) / .5 : s / .5)); return q === 1 ? 0 : (q ? -5 : 5) * (1 - k); }
  function row(id) { return Math.floor(LET.indexOf(id[0]) / n); }
  m.dots.sort(function (a, b) { return Math.min(row(a[0]), row(a[1])) - Math.min(row(b[0]), row(b[1])) || m.atoms[a[0]].p[0] - m.atoms[b[0]].p[0]; });
  var half = m.dots.filter(function (d) { return Math.min(row(d[0]), row(d[1])) === 0; }).length;
  m.slide = { ends: ['Apart', 'Together'], name: 'Green bonds', start: 'Slide it. Watch the green lines.', holds: 'It holds. One green bond is weak. ' + m.dots.length + ' together are strong.', opens: 'The strands came apart. The chain itself did not break.',
    need: m.dots.map(function (d, j) { return j < half ? .36 + .12 * j / half : .84 + .15 * (j - half) / (m.dots.length - half); }),
    at: function (s) { var o = {}; Object.keys(m.atoms).forEach(function (id) { o[id] = add(m.atoms[id].p, [0, off(row(id), s), 0]); }); return o; },
    rib: function (s) { return Object.assign({}, rib, { p: rib.p.map(function (p, i) { var q = Math.floor(i / (n + 5)), k = i % (n + 5), f = k < n ? 0 : (k - n + 1) / 6; return add(p, [0, off(q, s) * (1 - f) + (q < 2 ? off(q + 1, s) * f : 0), 0]); }) }); } };
  return m;
}
// what holds the folded chain: R groups, after the textbook figure with the four kinds of bonds
function pulls() {
  var m = spread(), S = 32; function at(x, y, z) { return [(x - 560) / S, (420 - y) / S, z || 0]; }
  var way = [[190, 30], [400, 55], [600, 80], [780, 120], [900, 175], [965, 245], [905, 325], [760, 362], [560, 368], [360, 362], [200, 372], [95, 410], [75, 470], [170, 540], [340, 610], [520, 672], [700, 728], [860, 770], [960, 800]];
  m.ribs.push({ id: 'a', t: way.map(function () { return 'W'; }).join(''), p: way.map(function (p) { return at(p[0], p[1]); }), w: way.map(function () { return [0, .5, .87]; }), c: PURPLE, o: 1 });
  var k = 0; function a(t, x, y, g, z) { var id = 'q' + k++; set(m, id, t, at(x, y, z), ['r', g]); return id; }
  function b(x, y, n) { m.bonds.push([x, y, n || 1]); }
  function hs(id, g, dx, dy, n) { var p = m.atoms[id].p; (n === 1 ? [0] : [-1, 1]).forEach(function (z) { var h = id + 'h' + z; set(m, h, 'H', add(p, [dx, dy, z * .7]), ['r', g]); b(id, h); }); }
  function stem(id, x, y) { var h = id + 's'; set(m, h, 'C', at(x, y), 'chain', .2); b(id, h); }
  var c, o, h, d, e, f, n, ends;
  // hydrogen bond: –CH2–OH ... O=C(NH2)–CH2–
  c = a('C', 262, 95, 'hb'); hs(c, 'hb', -.7, 0); stem(c, 262, 42); o = a('O', 262, 140, 'hb'); b(c, o); h = a('H', 262, 170, 'hb'); b(o, h);
  d = a('O', 262, 226, 'hb'); e = a('C', 240, 262, 'hb'); b(d, e, 2); n = a('N', 198, 250, 'hb'); b(e, n); hs(n, 'hb', -.6, .3); f = a('C', 240, 310, 'hb'); b(e, f); hs(f, 'hb', .7, 0); stem(f, 240, 362); m.dots.push([h, d]);
  // hydrophobic: two –CH(CH3)2
  [[128, 170, 74, 1], [330, 288, 368, -1]].forEach(function (y) { c = a('C', 640, y[0], 'hp'); stem(c, 640, y[2]); (ends = ends || []).push(c); hs(c, 'hp', 0, 0, 1); m.atoms[c + 'h0'].p = add(m.atoms[c].p, [0, 0, 1]); [600, 680].forEach(function (x) { var q = a('C', x, y[1], 'hp'); b(c, q); hs(q, 'hp', x < 640 ? -.6 : .6, -.3 * y[3]); }); });
  m.dots.push([ends[0], ends[1], 'hp']);
  // ionic: –COO(-) ... (+)H3N–(CH2)4–
  c = a('C', 850, 385, 'ion'); hs(c, 'ion', .7, 0); stem(c, 850, 342); d = a('C', 850, 432, 'ion'); b(c, d); e = a('O', 812, 452, 'ion'); b(d, e, 2); o = a('O', 876, 474, 'ion'); b(d, o); n = a('N', 876, 540, 'ion'); hs(n, 'ion', -.75, .1); m.dots.push([o, n, 'ion']);
  [[850, 582], [876, 624], [850, 666], [876, 708]].forEach(function (p) { var q = a('C', p[0], p[1], 'ion'); b(n, q); hs(q, 'ion', p[0] < 860 ? -.75 : .75, 0); n = q; }); stem(n, 876, 774);
  // disulfide bridge: –CH2–S–S–CH2–
  c = a('C', 440, 420, 'ss'); hs(c, 'ss', -.7, 0); stem(c, 440, 366); d = a('S', 440, 478, 'ss'); b(c, d); e = a('S', 440, 544, 'ss'); m.dots.push([d, e, 'ss']); f = a('C', 440, 600, 'ss'); b(e, f); hs(f, 'ss', .7, 0); stem(f, 440, 648);
  Object.keys(m.atoms).forEach(function (i) { var x = m.atoms[i]; if (!x.r) x.r = KIT[x.t][1] * 1.25; });   // a little bigger: this view is wide
  m.tags = [{ t: 'Hydrogen bond', n: 1, j: 0, c: '#0a7a33', p: at(435, 200, 1) }, { t: 'Hydrophobic', n: 1, j: 1, c: LINK.hp, p: at(812, 228, 1) }, { t: 'Ionic bond', n: 1, j: 2, c: LINK.ion, p: at(690, 508, 1) }, { t: '−', s: 1, j: 2, p: at(918, 462, 2) }, { t: '+', s: 1, j: 2, p: at(930, 548, 2) }, { t: 'Disulfide bridge', n: 1, j: 3, c: LINK.ss, p: at(262, 500, 1) }]; m.turn = [0, 0];
  // the chain closes: the top comes down to the middle, two links; then the bottom comes up, two links. Between the snaps there is time to read
  function lift(y, k) { var top = Math.max(0, 1 - k / .18), low = 1 - Math.max(0, Math.min(1, (k - .46) / .22)), v = 420 - y * S; return v < 200 ? 4.4 * top : v < 325 ? 4.4 * top * (325 - v) / 125 : v < 400 ? 0 : v < 480 ? -4.4 * low * (v - 400) / 80 : -4.4 * low; }
  var level = {}; Object.keys(m.atoms).forEach(function (i) { var v = 420 - m.atoms[i].p[1] * S; level[i] = v < 205 ? 0 : v < 482 ? 380 : 700; });   // a side group moves with the part of the ribbon it hangs on
  m.slide = { ends: ['Open', 'Closed'], name: 'Links', ms: 9000, need: [.18, .42, .68, .92], start: 'Watch the chain close. Tap a name to see it again.',
    links: [['Hydrogen bond', '#0a7a33', 'Hydrogen bond: the H of one part is pulled to the O of the other.'], ['Hydrophobic', LINK.hp, 'Hydrophobic: both parts avoid water, so they crowd together.'], ['Ionic bond', LINK.ion, 'Ionic bond: a plus charge and a minus charge attract.'], ['Disulfide bridge', LINK.ss, 'Disulfide bridge: two sulfurs join by a covalent bond. It is the strongest of the four.']],
    at: function (k) { var o = {}; Object.keys(m.atoms).forEach(function (i) { o[i] = add(m.atoms[i].p, [0, lift((420 - level[i]) / S, k), 0]); }); return o; },
    rib: function (k) { var x = m.ribs[0]; return Object.assign({}, x, { p: x.p.map(function (p) { return add(p, [0, lift(p[1], k), 0]); }) }); } };
  return m;
}
function shape(d, id, c, f, more) {   // a chain from protein-shapes.js
  var p = [], w = [], i; f = f || function (q) { return q; }; for (i = 0; i < d.p.length; i += 3) { p.push(f([d.p[i] / 10, d.p[i + 1] / 10, d.p[i + 2] / 10])); w.push(unit(f([d.w[i], d.w[i + 1], d.w[i + 2]]))); }
  return Object.assign({ id: id, t: d.t, p: p, w: w, c: c, o: 1 }, more);
}
function halfTurn(q) { return [-q[0], -q[1], q[2]]; }
function data() { return window.PROTEIN_SHAPES || { hb: [], ttr: [], lys: [] }; }
function tertiary() {   // turned like the textbook figure: long side across, the helix on the left
  var m = spread(), d = data().ttr[0], q = shape(d, 'a', PURPLE), c = mean(q.p), hx = sub(mean(q.p.slice(74, 83)), c), x, y, z, k;
  function wide(skip) { var v = [.3, .5, .8]; for (var i = 0; i < 60; i++) { var o = [0, 0, 0]; q.p.forEach(function (p) { p = sub(p, c); if (skip) p = add(p, skip, -dot(p, skip)); o = add(o, p, dot(p, v)); }); v = unit(o); } return v; }
  x = wide(); y = wide(x); if (dot(hx, x) > 0) x = x.map(function (v) { return -v; }); if (dot(hx, y) > 0) y = y.map(function (v) { return -v; }); z = cross(x, y);
  function f(p) { return [dot(p, x), dot(p, y), dot(p, z)]; }
  k = shape(d, 'a', PURPLE, f); c = mean(k.p); k.p = k.p.map(function (p) { return sub(p, c); }); k.body = 3.4; m.ribs.push(k); m.turn = [0, 0]; m.groups.subunit = [];
  var h = mean(k.p.slice(74, 83)), e = mean(k.p.slice(104, 111)); m.tags = [{ t: 'α helix', to: h, p: add(h, [-15, -8, 0]) }, { t: 'β pleated sheet', to: e, p: [e[0], (e[1] < 0 ? -1 : 1) * 21, 0] }]; return m;
}
function quaternary() {   // turned so that all four chains can be seen. They come from the four corners, one after another
  var d = data().ttr, m = spread(), l = [shape(d[0], 'a', PURPLE), shape(d[1], 'b', BLUE), shape(d[0], 'c', PURPLE, halfTurn), shape(d[1], 'd', BLUE, halfTurn)], c = l.map(function (r) { return mean(r.p); }), mid = mean(c), u = unit(sub(c[0], c[2])), w = sub(c[1], c[3]), z = unit(cross(u, w)), v = cross(z, u), p = dot(w, u), q = dot(w, v);
  var t = (Math.atan2(q, p) + (q < 0 ? Math.PI : 0)) / 2, x = add(u.map(function (k) { return k * Math.cos(t); }), v, Math.sin(t)), y = cross(z, x);   // left to right runs between the two diagonals
  function f(g) { g = sub(g, mid); return [dot(g, x), dot(g, y), dot(g, z)]; }
  l.forEach(function (r) { r.p = r.p.map(f); r.w = r.w.map(function (k) { return f(add(k, mid)); }); r.body = 3.2; m.ribs.push(r); }); m.turn = [0, 0];
  var go = l.map(function (r) { var k = mean(r.p); return [k[0] < 0 ? -1 : 1, k[1] < 0 ? -1 : 1]; }), need = [.4, .6, .8, .98];
  m.slide = { ends: ['Apart', 'Together'], name: 'Chains', ms: 5200, again: 1, need: need, start: 'Slide it. Four chains, each one already folded.', done: 'Four chains together make one working protein.', at: function () { return {}; },
    move: function (k) { return l.map(function (r, i) { var e = Math.max(0, Math.min(1, (k - need[i] + .4) / .4)); e = 1 - e * e * (3 - 2 * e); return [go[i][0] * 40 * e, go[i][1] * 21 * e, 0]; }); } };
  return m;
}
function enzyme(loose) {   // lysozyme. Light at the amino end, dark at the carboxyl end, so the order can be followed
  var m = spread(), r = shape(data().lys[0], 'a', 0, null, { grad: [0xffc83d, 0x8a2f9b] }), n = r.p.length;
  if (loose) {   // the same 129 amino acids, every one still joined to the next
    var f = function (t) { return [t * 8 + 6 * Math.sin(t * 3.4), 13 * Math.sin(t * 2.7) + 6 * Math.sin(t * 6.1 + 1), 9 * Math.cos(t * 3.7) + 5 * Math.sin(t * 7.3)]; }, pts = [], len = [0], i, j = 0; for (i = 0; i <= 3000; i++) { pts.push(f(i / 3000 * 9)); if (i) len.push(len[i - 1] + Math.sqrt(dot(sub(pts[i], pts[i - 1]), sub(pts[i], pts[i - 1])))); }
    r.p = r.p.map(function (q, i) { while (j < 3000 && len[j] < len[3000] * i / (n - 1)) j++; return pts[j]; }); r.t = r.t.replace(/./g, 'L'); var c = mean(r.p); r.p = r.p.map(function (p) { return sub(p, c); });
  }
  m.ribs.push(r); m.tags = [{ t: 'amino end', p: add(r.p[0], loose ? [5, 6, 0] : [0, 3, 0]) }, { t: 'carboxyl end', p: add(r.p[n - 1], loose ? [-6, -6, 0] : [0, -3, 0]) }]; m.turn = [0, 0]; return m;
}
function hemo(ox) {   // seen down the hole in the middle, as in the textbook
  var m = spread(), tilt = function (q) { return [q[0], q[2], -q[1]]; }; m.groups = { heme: [], iron: [], oxygen: [], subunit: [] };
  data().hb.forEach(function (d, k) {
    var p = LET[k], h = d.heme, i, fe = tilt(h.fe).map(function (v) { return v / 10; }), b = k % 2; m.ribs.push(shape(d, p, b ? BETA : ALPHA, tilt));
    for (i = 0; i < h.h.length; i += 3) { m.atoms[p + 'h' + i] = { t: 'B', c: 0xe8412a, r: .95, p: tilt([h.h[i] / 10, h.h[i + 1] / 10, h.h[i + 2] / 10]) }; m.groups.heme.push(p + 'h' + i); }
    m.atoms[p + 'Fe'] = { t: 'B', c: 0x1c1c1c, r: 1.55, p: fe }; m.groups.iron.push(p + 'Fe');
    var N = h.n.map(function (q) { return tilt(q).map(function (v) { return v / 10; }); }), z = unit(cross(sub(N[0], N[2]), sub(N[1], N[3]))), out = dot(z, sub(fe, mean(m.ribs[k].p))) > 0 ? 1 : -1, mid = mean(N); if (dot(sub(fe, mid), z) * out > 0) out = -out;   // oxygen sits on the open side of the iron
    if (ox) { m.atoms[p + 'o1'] = { t: 'B', c: 0x1f6fdb, r: 1.5, p: add(fe, z, out * 2.3) }; m.atoms[p + 'o2'] = { t: 'B', c: 0x1f6fdb, r: 1.5, p: add(add(fe, z, out * 3.9), N[0].map(function (v, i) { return v - mid[i]; }), .6) }; m.bonds.push([p + 'o1', p + 'o2', 2]); m.groups.oxygen.push(p + 'o1', p + 'o2'); }
    var c = mean(m.ribs[k].p), l = Math.hypot(c[0], c[1]) || 1; m.tags.push({ t: (b ? 'β' : 'α') + ' subunit', edge: b ? '#0f8f83' : '#5468b4', p: [c[0] + c[0] / l * 21, c[1] + c[1] / l * 15, 0] });
  });
  m.turn = [0, 0]; return m;
}
function cells() {   // red blood cells: round, thin in the middle, no nucleus
  var m = spread({ reach: [31, 20] }); m.extra = function () {
    var g = new THREE.Group(), pts = [], i, x, y, mat = new THREE.MeshPhongMaterial({ color: 0xd8301c, shininess: 25, side: THREE.DoubleSide });
    function half(x) { return Math.sqrt(Math.max(0, 1 - x * x)) * (.1 + .62 * x * x - .28 * x * x * x * x) * 9; }
    for (i = 0; i <= 26; i++) { x = Math.sin(i / 26 * Math.PI / 2); pts.push(new THREE.Vector2(9 * x, -half(x))); } for (i = 25; i >= 0; i--) { x = Math.sin(i / 26 * Math.PI / 2); pts.push(new THREE.Vector2(9 * x, half(x))); }
    var geo = new THREE.LatheGeometry(pts, 40); [[-17, 6, 0, 1.2, .3], [0, 9, -8, .5, -.5], [16, 6, -2, 1.0, .5], [-7, -7, 5, 1.35, -.25], [11, -8, 3, .75, .2], [27, -5, -8, .2, .9], [-26, -7, -7, .4, .7]].forEach(function (c) { var q = new THREE.Mesh(geo, mat); q.position.set(c[0], c[1], c[2]); q.rotation.set(c[3], 0, c[4]); g.add(q); }); return g;
  }; m.turn = [0, 0]; return m;
}
// built atom by atom, left to right, from the amino end to the carboxyl end. An atom shows its empty bonds until the next atom comes
var PIECES = [[], ['N'], ['H1', 'H2'], ['CA'], ['HA'], null, ['C'], ['O'], ['OX', 'HX']];   // null = the whole R group
// ---- how the four chains lose their shape. Each way is a film of 48 frames made once: the chains go from key shape to key shape and no link of a chain gets longer
function losing(kind, rest) {
  var seed = { heat: 7, ph: 21, soap: 5, salt: 11 }[kind], N = 48, all = mean([].concat.apply([], rest)), mid = rest.map(mean);
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function dir() { var v; do { v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]; } while (dot(v, v) > 1 || dot(v, v) < .01); return unit(v); }
  function coil(n, from, at, R, keep) {   // a loose chain that wanders about inside a ball. The ball may move along
    var p = from, d = dir(), l = [p], i, k; for (i = 1; i < n; i++) { var c = typeof at === 'function' ? at(i / (n - 1)) : at, b = sub(c, p), far = Math.sqrt(dot(b, b)); d = unit(add(add(d.map(function (v) { return v * keep; }), dir(), .75), b, far > R ? .06 * (far - R) + .3 * far / R / R * 4 : .1 / R)); p = add(p, d, 3.8); l.push(p); }
    for (k = 0; k < 3; k++) l = l.map(function (q, i) { return i && i < n - 1 ? add(add(l[i - 1].map(function (v) { return v * .25; }), q, .5), l[i + 1], .25) : q; }); return l;
  }
  function turned(l, c, to, ang, size) { var a = dir(), co = Math.cos(ang), si = Math.sin(ang); return l.map(function (p) { p = sub(p, c); var x = cross(a, p), k = dot(a, p) * (1 - co); return add(to, [0, 1, 2].map(function (i) { return p[i] * co + x[i] * si + a[i] * k; }), size || 1); }); }
  function same(x) { return rest.map(function (l) { return l.map(function () { return x; }); }); }
  function away(k) { return rest.map(function (l, c) { var o = sub(mid[c], all); return l.map(function (p) { return add(p, o, k); }); }); }
  var keys = [{ s: 0, p: rest, u: same(0) }];
  if (kind === 'heat') keys.push({ s: .3, p: rest, u: same(.12) }, { s: 1, p: rest.map(function (l, c) { return coil(l.length, add(all, sub(mid[c], all), .7), all, 19, .9); }), u: same(1) });
  if (kind === 'soap') keys.push({ s: .42, p: away(.35), u: same(.15) }, { s: 1, p: rest.map(function (l, c) { var row = [0, 1, 2, 3].sort(function (a, b) { return mid[b][1] - mid[a][1]; }).indexOf(c), y = 28.5 - 19 * row, line = function (t) { return add(all, [(row % 2 ? -1 : 1) * (t * 88 - 44), y + 3 * Math.sin(t * 5 + c), 0]); }; return coil(l.length, line(0), line, 4.5, .9); }), u: same(1) });
  if (kind === 'salt') keys.push({ s: .36, p: rest, u: same(0) }, { s: 1, p: rest.map(function (l, c) { return turned(l, mid[c], add(all, sub(mid[c], all), .42), .5, .8); }), u: same(.3) });
  if (kind === 'ph') { var core = function (i, n) { return i > 30 && i < n - 32; }, to = [[-15, 9, 4], [9, 13, -6], [17, -6, 5], [-5, -12, -3]];
    keys.push({ s: .3, p: rest, u: same(0) }, { s: .52, p: away(.4), u: same(.1) }, { s: 1, p: rest.map(function (l, c) { var n = l.length, m = turned(l, mid[c], add(all, to[c]), .7 + c * .35), a = coil(32, m[31], add(all, to[c]), 17, 1), b = coil(33, m[n - 33], add(all, to[c]), 17, 1); return m.map(function (p, i) { return i < 31 ? a[31 - i] : i > n - 33 ? b[i - n + 33] : p; }); }), u: rest.map(function (l) { return l.map(function (p, i) { return core(i, l.length) ? .1 : 1; }); }) }); }
  function gaps(p) { return p.map(function (l) { return l.map(function (q, i) { var d = i ? sub(q, l[i - 1]) : [0, 0, 0]; return Math.sqrt(dot(d, d)); }); }); }
  keys.forEach(function (k) { k.g = gaps(k.p); k.j = Math.round(k.s * N); });
  var film = [], j, n = 1;
  for (j = 0; j <= N; j++) {   // straight from key to key, then pushed back to the right length between neighbors. The push fades at each key, so nothing jumps
    if (j > keys[n].j) n++; var A = keys[n - 1], B = keys[n], f = (j - A.j) / (B.j - A.j), push = Math.min(1, 6 * f * (1 - f));
    film.push({ p: rest.map(function (z, c) {
      var l = z.map(function (p, i) { return add(A.p[c][i], sub(B.p[c][i], A.p[c][i]), f); }), m = l.slice(), k, i;
      for (k = 0; k < 14; k++) for (i = 1; i < m.length; i++) { var d = sub(m[i], m[i - 1]), len = Math.sqrt(dot(d, d)) || 1, off = (len - (A.g[c][i] * (1 - f) + B.g[c][i] * f)) / len * .5; m[i - 1] = add(m[i - 1], d, off); m[i] = add(m[i], d, -off); }
      return l.map(function (p, i) { return add(p, sub(m[i], p), push); });
    }), u: A.u.map(function (l, c) { return l.map(function (v, i) { return v + (B.u[c][i] - v) * f; }); }) });
  }
  return film;
}
function one(kind, r) {
  return function () {
    var keep = {}, v = PIECES.map(function (ids) {
      var m = chain([kind], []), now = ids ? ids.map(function (i) { return 'a' + i; }) : m.groups.r, full = m.atoms;
      now.forEach(function (id) { keep[id] = 1; });
      m.open = m.bonds.filter(function (b) { return !keep[b[0]] !== !keep[b[1]]; }).map(function (b) { return keep[b[0]] ? [b[0], full[b[1]].p, b[2]] : [b[1], full[b[0]].p, b[2]]; });
      m.bonds = m.bonds.filter(function (b) { return keep[b[0]] && keep[b[1]]; });
      m.atoms = {}; Object.keys(full).forEach(function (id) { if (keep[id]) m.atoms[id] = full[id]; });
      Object.keys(m.groups).forEach(function (k) { m.groups[k] = m.groups[k].filter(function (id) { return keep[id]; }); });
      m.groups.fresh = ids && ids[0] === 'H1' ? m.groups.amino : ids && ids[0] === 'OX' ? m.groups.carboxyl : now;   // a finished group glows as a whole
      m.fresh = 'fresh'; return m;
    });
    v.says = ['Nothing yet. You start on the left.', 'Start on the left: one nitrogen. It has 3 bonds.', 'Nitrogen and two hydrogens: this is the amino group, –NH₂.', 'Add the alpha carbon. It has 4 bonds.', 'Add one hydrogen to the alpha carbon.', 'Add the R group, ' + r + '.', 'Add a carbon. The carboxyl group starts here.', 'Add one oxygen with a double bond.', 'Add the hydroxyl group, –OH. Now it is the carboxyl group, –COOH, an acid.'];
    v.rest = 8; return v;
  };
}
var MODELS = {
  amino: one('any', 'different in each amino acid'), glycine: one('gly', '–H'), alanine: one('ala', '–CH₃'), valine: one('val', '–CH(CH₃)₂'), threonine: one('thr', '–CH(OH)CH₃'),
  dipeptide: function () { var k = ['val', 'thr']; return [chain(k, [0]), chain(k, [1], [1]), chain(k, [1])]; },
  polypeptide: function () { var k = ['gly', 'ala', 'val', 'thr']; return [chain(k, [0, 0, 1]), chain(k, [1, 1, 1], [1, 1, 0]), chain(k, [1, 1, 1]), chain(k, [1, 1, 1], [1, 1, 1]), chain(k, [0, 0, 0])]; },
  fold: function () { var v = [four(), four(1), primary(), helix(), sheet(), pulls(), tertiary(), quaternary()]; v[0].enter = 34; return v; },
  denature: function () { return [enzyme(), enzyme(1), enzyme()]; },
  stress: function () { var v = quaternary(); delete v.slide; return [v]; },
  hemoglobin: function () { return [cells(), hemo(), hemo(1)]; }
};
var sphere = {}, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function start(name) {
  var views = MODELS[name](), el = document.createElement('div'), box = document.createElement('div'), spin = document.createElement('button'), api, waiting = null, turnTo = false, stale = true;
  el.className = 'mol-in'; box.className = 'mol-view'; box.setAttribute('role', 'img'); spin.type = 'button'; spin.className = 'mol-spin'; el.appendChild(box); el.appendChild(spin);
  var atoms = {}, cur = -1, from = {}, to = {}, t0 = 0, D = calm ? 1 : 1300, moving = false, auto = !calm, held = false, swing = 0, far = [20, 20], drag = null;
  var wide = name === 'polypeptide' || name === 'dipeptide' || name === 'fold' || name === 'denature' || name === 'stress' || name === 'hemoglobin';
  function has(id, g) { return (views[cur].groups[g] || []).indexOf(id) > -1; }
  function nameOf(id) { if (id === '#rib') return WORD.rib; var k = ['water', 'iron', 'heme', 'oxygen', 'amino', 'carboxyl', 'alphaH', 'alpha', 'r', 'subunit'].filter(function (g) { return has(id, g); })[0]; return WORD[k] || 'something else'; }
  api = { el: el, views: views, cur: function () { return cur; }, show: show, light: light, find: function (g, cb, front) { waiting = g ? { g: g, cb: cb, front: front } : null; turnTo = !!g; box.classList.toggle('aim', !!g); }, still: function (x) { held = x; }, front: function () { if (all) all.rotation.set(0, .5, 0); stale = true; }, ok: true };
  var scene, cam, ren, all, bonds, tube, glow, ribs = {}, tags, extras = {}, mats = {}, bodies, lines, hMat, hGlow, rodGeo, face0 = null, bar, slide = 1, cut = false, holding = false, play = null, next = false, focus = -1, seen = -1;
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee); cam = new THREE.PerspectiveCamera(36, 1.4, .5, 900);
    ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); box.appendChild(ren.domElement);
  } catch (e) { api.ok = false; box.innerHTML = '<p>The 3D model cannot open on this device. Use the figure in your textbook, and tap “Show me” to go on.</p>'; spin.hidden = true; api.show = function (i) { cur = i; }; api.light = function () {}; return api; }
  scene.add(new THREE.AmbientLight(0xffffff, .68)); var sun = new THREE.DirectionalLight(0xffffff, .65); sun.position.set(4, 8, 9); scene.add(sun);
  all = new THREE.Group(); scene.add(all); all.rotation.y = views.says ? .5 : /peptide/.test(name) ? .25 : 0;   // so both hydrogens of NH2 show
  bonds = new THREE.Group(); all.add(bonds); bodies = new THREE.Group(); all.add(bodies); lines = new THREE.Group(); all.add(lines); tags = new THREE.Group(); all.add(tags); hMat = new THREE.MeshBasicMaterial({ color: 0x0a8f3c, transparent: true }); hGlow = new THREE.MeshBasicMaterial({ color: 0x2fe070, transparent: true, opacity: .4, depthWrite: false }); rodGeo = new THREE.CylinderGeometry(1, 1, 1, 12); tube = new THREE.MeshPhongMaterial({ color: 0xbdbdbd });
  glow = new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: .85, depthWrite: false, side: THREE.BackSide });
  function ball(r) { var k = r.toFixed(2); return sphere[k] || (sphere[k] = new THREE.SphereGeometry(r, 24, 16)); }
  function spec(a) { return a.t === 'B' ? [a.c, a.r] : a.r ? [KIT[a.t][0], a.r] : KIT[a.t]; }
  function V(i) { return typeof i === 'object' ? i : views[i]; }
  function reach(v) {
    if (v.reach) return v.reach; var w = 0, h = 0, pts = Object.keys(v.atoms).map(function (i) { return v.atoms[i].p; }); (v.ribs || []).forEach(function (r) { pts = pts.concat(r.p); if (r.body) r.p.forEach(function (p) { pts.push([p[0] + (p[0] > 0 ? 3.5 : -3.5), p[1] + (p[1] > 0 ? 3.5 : -3.5), p[2]]); }); }); (v.tags || []).forEach(function (t) { if (!t.g) pts.push(t.p); });
    pts.forEach(function (p) { w = Math.max(w, wide ? Math.abs(p[0]) + Math.abs(p[2]) * .3 : Math.hypot(p[0], p[2])); h = Math.max(h, Math.hypot(p[1], p[2] * .5)); }); return [w + .8, h + .8];
  }
  function tall(g) { var narrow = box.clientWidth < 420; return g.s ? (narrow ? 15 : 20) : g.n ? (narrow ? 17 : 21) : narrow ? 20 : 25; }   // height of a word on the screen
  function dist(i) {
    var r = reach(V(i)), t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(r[0] / (t * cam.aspect), r[1] / t) + (wide ? 1 + r[0] * .3 : r[0] * .6), W = Math.max(1, box.clientWidth);
    (V(i).tags || []).forEach(function (g) { var half = tall(g) * (g.t.length * .2 + .3); d = Math.max(d, Math.abs(g.p[0]) / (t * cam.aspect * Math.max(.3, 1 - 2 * half / W)) + Math.abs(g.p[2])); });   // the words stay inside the picture
    return d;
  }
  function zoom(i) { if (views[i].slide) return dist(shapeAt(views[i], slide)); return dist(views.says ? views.length - 1 : i); }   // a molecule being built stays the same size
  function fit() { var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h); stale = true; cam.aspect = w / h; cam.updateProjectionMatrix(); if (cur > -1) { far = [zoom(cur), zoom(cur)]; if (st && st.on) { frame(st.on); lose(performance.now()); } sizeTags(); } }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box); window.addEventListener('resize', fit);
  // ---- the slider: 0 = straight or apart, 1 = coiled or together. cut = the student broke the hydrogen bonds
  function shapeAt(v, s) { if (v.slide.move) { var g = v.slide.move(s); return { atoms: {}, tags: v.tags, ribs: v.ribs.map(function (r, i) { return { body: r.body, p: r.p.map(function (q) { return add(q, g[i]); }) }; }) }; } var p = v.slide.at(s), a = {}; Object.keys(p).forEach(function (id) { a[id] = { p: p[id] }; }); return { atoms: a, ribs: [], tags: v.tags }; }
  function bondOn(j) { var S = views[cur].slide; if (!S) return true; if (cut) return play && play.off && play.k < .3 * (j + 1) / S.need.length; return holding || slide >= S.need[j]; }
  function shift(s, e) { views[cur].slide.move(s).forEach(function (g, i) { var id = views[cur].ribs[i].id, k = i ? 1 : e; ribs[id].mesh.position.set(g[0] * k, g[1] * k, 0); bodies.children.forEach(function (b) { if (b.userData.rib === id) b.position.copy(ribs[id].mesh.position); }); }); }
  function slideTo(s) {
    var v = views[cur], S = v.slide, p = S.at(s), z, o; slide = s; Object.keys(p).forEach(function (id) { if (atoms[id]) atoms[id].position.set(p[id][0], p[id][1], p[id][2]); });
    if (S.move) shift(s, 1); else v.ribs.forEach(function (r) { o = ribs[r.id]; if (o) { o.from = null; o.to = band(S.rib(s)); skin(o, 1); o.mesh.material.opacity = r.o === 1 ? 1 : r.o * (.35 + .65 * s); } });
    z = holding ? far[1] : zoom(cur); far = [z, z]; sizeTags(); stick(); dots(); tagShow(); stale = true; said();
  }
  function tagShow() { if (toBond) toBond.visible = !!views[cur].walk && !!step && !moving && (!fly || fly.k > BOND); tags.children.forEach(function (t) { var j = t.userData.tag.j; t.visible = t.userData.tag.g ? !!step && (t.userData.tag.g === 'water' ? !!fly && fly.k > .45 && fly.k < .93 : !fly || fly.k > BOND) : t.userData.tag.w !== undefined ? t.userData.tag.w <= step : j === undefined ? !views[cur].slide || slide > .9 : bondOn(j); }); }
  function said() {
    var S = views[cur].slide, n = S.need.filter(function (x, j) { return bondOn(j); }).length; bar.range.value = Math.round(slide * 100); bar.range.setAttribute('aria-valuetext', S.name + ': ' + n + ' of ' + S.need.length);
    bar.n.innerHTML = '<i></i>' + S.name + ': <b>' + n + '</b> of ' + S.need.length; bar.el.classList.toggle('all', n === S.need.length);
    if (S.links) { bar.links.querySelectorAll('button').forEach(function (b, j) { b.disabled = j >= n; b.setAttribute('aria-pressed', String(focus === j)); }); if (n !== seen) { focus = n && n > seen ? n - 1 : -1; seen = n; bar.say.textContent = n && focus > -1 ? S.links[focus][2] : S.start; } }
  }
  function run(o) { play = Object.assign({ t: performance.now() }, o); if (calm) play.t = -1e9; stale = true; }
  function playing(now) {
    var P = play, k = P.k = Math.min(1, (now - P.t) / P.ms); 
    if (P.hold) { slideTo(1 - .13 * Math.abs(Math.sin(k * 2 * Math.PI))); } else { var q = P.off ? Math.max(0, (k - .35) / .65) : k; if (!views[cur].slide.links) q = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; slideTo(P.a + (P.b - P.a) * q); }
    if (k >= 1) { play = null; holding = false; slideTo(P.b); if (P.say || views[cur].slide.done) bar.say.textContent = P.say || views[cur].slide.done; }
  }
  function makeBar() {
    var d = document.createElement('div'), id = 'molSlide' + name; d.className = 'mol-bar'; d.hidden = true;
    d.innerHTML = '<div class="mb-row"><label for="' + id + '" class="mb-a"></label><input type="range" id="' + id + '" min="0" max="100" step="1"><span class="mb-b" aria-hidden="true"></span><span class="mb-n"></span></div><div class="mb-row mb-links"></div><div class="mb-row"><button type="button" class="mb-again">Play again</button><button type="button" class="mb-pull">Pull on it</button><button type="button" class="mb-cut">Break them, then pull</button><p class="mb-say" role="status"></p></div>';
    function q(x) { return d.querySelector(x); } bar = { el: d, a: q('.mb-a'), b: q('.mb-b'), range: q('input'), n: q('.mb-n'), say: q('.mb-say'), links: q('.mb-links'), again: q('.mb-again'), pull: q('.mb-pull'), cut: q('.mb-cut') };
    bar.again.onclick = function () { if (moving) return; seen = -1; focus = -1; bar.say.textContent = views[cur].slide.start; slideTo(0); run({ a: 0, b: 1, ms: views[cur].slide.ms }); };
    bar.range.addEventListener('input', function () { if (moving || !views[cur].slide) return; play = null; holding = false; cut = false; slideTo(+bar.range.value / 100); bar.say.textContent = views[cur].slide.start; });
    q('.mb-pull').onclick = function () { if (moving) return; cut = false; holding = true; slideTo(1); bar.say.textContent = ''; run({ hold: 1, a: 1, b: 1, ms: 2200, say: views[cur].slide.holds }); };
    q('.mb-cut').onclick = function () { if (moving) return; holding = false; cut = true; slideTo(1); bar.say.textContent = ''; run({ off: 1, a: 1, b: 0, ms: 3600, k: 0, say: views[cur].slide.opens }); };
    el.appendChild(d);
    if (!document.getElementById('molBarCss')) { var c = document.createElement('style'); c.id = 'molBarCss'; c.textContent = '.mol-in{display:grid;grid-template-columns:minmax(0,1fr)}.mol-in>.mol-view{grid-area:1/1}.mol-in>.mol-spin.mol-spin{grid-area:1/1;position:relative;align-self:end;justify-self:end;z-index:1}.mol-bar{grid-area:2/1;margin-top:6px}.mol-bar[hidden],.mol-bar [hidden]{display:none!important}.mol-bar,.mol-bar *{font-size:max(16px,1em)}.mb-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}.mb-row+.mb-row{margin-top:4px}.mb-links button{background:#fff;font-weight:700}.mb-links button[aria-pressed=true]{box-shadow:0 0 0 2px currentColor}.mb-links button:disabled{opacity:1;color:#444!important;border:2px dashed #777!important}.mb-a,.mb-b{font-weight:700}@media(max-width:520px){.mol-bar:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}.mb-row{display:contents}.mol-bar input{flex-basis:calc(100% - 190px)}}.mol-bar input{flex:1 1 120px;min-width:0;height:44px;margin:0;accent-color:#0a8f3c;cursor:pointer}.mol-walk button[aria-disabled=true]{opacity:.45}.mb-n{padding:3px 10px;border:2px solid #0a8f3c;border-radius:8px;background:#fff;color:#000}.mol-bar.all .mb-n{background:#c9f2d6}.mb-n i{display:inline-block;width:18px;height:7px;border-radius:4px;margin-right:6px;vertical-align:2px;background:#0a8f3c}.mol-bar .mb-say{flex:1 1 220px;margin:0!important;min-height:1.5em;font-weight:600;color:#000}'; document.head.appendChild(c); }
  }
  // ---- the walk along the chain: one amino acid lights up at a time, the ones to come are faint
  var walk = null, step = 0, player = 0, pale = null;
  function makeWalk() {
    var d = document.createElement('div'), id = 'molWalk' + name; d.className = 'mol-bar mol-walk'; d.hidden = true;
    d.innerHTML = '<div class="mb-row"><label for="' + id + '" class="mb-a">Amino end</label><input type="range" id="' + id + '" min="1" step="1"><span class="mb-b" aria-hidden="true">Carboxyl end</span><span class="mb-n"></span></div><div class="mb-row"><button type="button" class="mw-back">Back</button><button type="button" class="mw-next">Next amino acid</button><button type="button" class="mw-play">Play all</button><button type="button" class="mw-speed" aria-label="Speed 1 times. Tap to change">Speed 1×</button><p class="mb-say" role="status"></p></div>';
    function q(x) { return d.querySelector(x); } walk = { el: d, range: q('input'), n: q('.mb-n'), say: q('.mb-say'), back: q('.mw-back'), next: q('.mw-next'), play: q('.mw-play'), speed: q('.mw-speed') };
    walk.back.onclick = function () { halt(); walkTo(step - 1); }; walk.next.onclick = function () { halt(); grow(); };
    walk.speed.onclick = function () { var o = speed; speed = speed === 4 ? 1 : speed * 2; walk.speed.textContent = 'Speed ' + speed + '×'; walk.speed.setAttribute('aria-label', 'Speed ' + speed + ' times. Tap to change'); if (fly) { var n = performance.now(); fly.t = n - (n - fly.t) * o / speed; } };
    walk.range.addEventListener('input', function () { halt(); walkTo(walk.range.value - 1); });
    walk.play.onclick = function () { if (player) return halt(); if (!step || step === views[cur].walk.length - 1) walkTo(0); walk.play.textContent = 'Stop'; player = setTimeout(turn, 300); };
    el.appendChild(d);
  }
  function turn() { if (!player || !views[cur].walk) return; if (step === views[cur].walk.length - 1) return halt(); grow(); player = calm ? setTimeout(turn, 1600 / speed) : 1; }   // Play all: one after the other
  // ---- the chain grows: a whole amino acid comes in, OH and H leave as water, then the peptide bond forms
  var fly = null, speed = 1, caps = null, BOND = .7;
  function lerp(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  function P(id) { return views[cur].atoms[id].p; }
  function endOH(i) { var p = LET[i], d = unit(sub(P(p + 'C'), P(p + 'CA'))), o = unit(sub(P(p + 'C'), P(p + 'O'))), O = add(P(p + 'C'), unit(add(d, o)), 1.33); return [O, add(O, d, .95)]; }   // the OH at the carboxyl end
  function capMesh() { caps = {}; [['O1', 'O'], ['H1', 'H'], ['H2', 'H'], ['O3', 'O'], ['H3', 'H']].forEach(function (x) { var q = KIT[x[1]], m = caps[x[0]] = new THREE.Mesh(ball(q[1]), new THREE.MeshPhongMaterial({ color: q[0], shininess: 55, transparent: true })); m.raycast = function () {}; m.visible = false; all.add(m); }); }
  function at(m, p, o) { m.visible = o !== 0; m.position.set(p[0], p[1], p[2]); m.material.opacity = o === undefined ? 1 : o; }
  function grow() {
    if (step === views[cur].walk.length - 1) return; var easy = calm || moving; walkTo(step + 1); if (easy) return;
    var p = LET[step], q = LET[step - 1], c = mean(['N', 'CA', 'C', 'R'].map(function (x) { return P(p + x); })), u = unit(sub(P(p + 'N'), P(q + 'C'))), w = sub(P(q + 'C'), P(q + 'O')); w = unit(add(unit(add(w, u, -dot(w, u))), [0, 0, 1.1]));
    fly = { t: performance.now(), k: 0, u: u, w: w, from: c.map(function (v) { return -v * .85; }), gap: u.map(function (v) { return v * 3.6; }) }; said2 = ''; flying(fly.t);
  }
  var said2 = '', toBond = null;
  function flying(now) {
    var k = fly.k = Math.min(1, (now - fly.t) * speed / 2300), p = LET[step], q = LET[step - 1], off = k < .4 ? lerp(fly.from, fly.gap, soft(k / .4)) : lerp(fly.gap, [0, 0, 0], soft(ramp(k, .5, BOND)));
    Object.keys(atoms).forEach(function (id) { if (id[0] === p) atoms[id].position.fromArray(add(P(id), off)); });
    var oh = endOH(step - 1), H = add(add(P(p + 'N'), off), fly.u, -.98), go = soft(ramp(k, .42, .95)), O = add(oh[0], fly.w, 5.5 * go), o = 1 - ramp(k, .84, .97), join = soft(ramp(k, .42, .56));
    at(caps.O1, O, o); at(caps.H1, lerp(add(oh[1], fly.w, 5.5 * go), add(O, [.75, .6, 0]), join), o); at(caps.H2, lerp(H, add(O, [-.75, .6, 0]), join), o);
    if (step < views[cur].walk.length - 1) { var e = endOH(step); at(caps.O3, add(e[0], off)); at(caps.H3, add(e[1], off)); } else { caps.O3.visible = caps.H3.visible = false; }
    tags.children.forEach(function (t) { var g = t.userData.tag; if (g.w === step) t.position.fromArray(add(g.p, off)); if (g.g === 'water') t.position.fromArray(add(O, [0, 2, 1])); });
    var say = k < .42 ? ' It comes in.' : k < BOND ? ' Water, H₂O, leaves.' : ' The peptide bond formed.'; if (say !== said2) { said2 = say; tell(say); }
    if (k >= 1) { fly = null; rest(); if (step === views[cur].walk.length - 1) { tell(' The peptide bond formed.'); halt(); } else if (player) player = setTimeout(turn, 250 / speed); }
    stick(); tagShow(); stale = true;
  }
  function rest() {   // the end of the chain keeps its OH until the next one comes
    if (!caps) capMesh(); Object.keys(caps).forEach(function (x) { caps[x].visible = false; }); if (!views[cur].walk) return;
    if (!moving && step < views[cur].walk.length - 1) { var e = endOH(step); at(caps.O3, e[0]); at(caps.H3, e[1]); }
  }
  function capBonds() { if (!caps) return []; var l = [], C = caps; function b(m, n, ok) { if (ok && m && m.visible && n.visible && n.material.opacity > .5) l.push([m, n.position, 1]); } b(atoms[LET[step] + 'C'], C.O3, 1); b(C.O3, C.H3, 1); b(C.O1, C.H1, 1); if (fly) { b(atoms[LET[step - 1] + 'C'], C.O1, fly.k < .43); b(atoms[LET[step] + 'N'], C.H2, fly.k < .46); b(C.O1, C.H2, fly.k >= .53); } return l; }
  function tell(x) { var W = views[cur].walk; walk.say.innerHTML = '<b>' + W[step] + '</b> is ' + FULL[W[step]] + '.' + (x || '') + (step === W.length - 1 && !fly ? ' That is the whole order.' : ''); }
  function halt() { clearTimeout(player); player = 0; walk.play.textContent = 'Play all'; }
  function later(id) { return !!views[cur].walk && LET.indexOf(id[0]) > step; }
  function walkTo(n) {
    var W = views[cur].walk, z = W.length - 1; if (fly) { fly = null; Object.keys(atoms).forEach(function (id) { atoms[id].position.fromArray(P(id)); }); } step = Math.max(0, Math.min(z, n)); rest();
    if (step === z) walk.seen = true; walk.next.classList.toggle('nudge', !walk.seen);
    tags.children.forEach(function (t) { var g = t.userData.tag; if (g.w !== undefined) t.position.fromArray(g.p); if (g.g === 'bond' && step) { var a = P(LET[step - 1] + 'C'), b = P(LET[step] + 'N'), m = lerp(a, b, .5), l = Math.hypot(m[0], m[1]) || 1; var e = [m[0] - m[0] / l * 7, m[1] - m[1] / l * 7, 1]; t.position.fromArray(e); if (!toBond) { toBond = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x0a5c66, depthTest: false, transparent: true })); toBond.renderOrder = 11; toBond.raycast = function () {}; all.add(toBond); } toBond.geometry.setFromPoints([new THREE.Vector3().fromArray(e), new THREE.Vector3().fromArray(m)]); } });
    Object.keys(atoms).forEach(function (id) { var m = atoms[id].material; m.transparent = later(id); m.opacity = LET.indexOf(id[0]) === step + 1 ? 0 : later(id) ? .1 : 1; m.needsUpdate = true; });
    walk.range.max = z + 1; walk.range.value = step + 1; walk.range.setAttribute('aria-valuetext', step + 1 + ' of ' + (z + 1) + ', ' + FULL[W[step]]); walk.n.innerHTML = '<b>' + (step + 1) + '</b> of ' + (z + 1); walk.el.classList.toggle('all', step === z);
    tell(step ? ' The peptide bond formed.' : ''); walk.back.setAttribute('aria-disabled', String(!step)); walk.next.setAttribute('aria-disabled', String(step === z));
    light(''); if (!moving) { stick(); dots(); } tagShow(); sizeTags(); stale = true;
  }
  function show(i, jump) {
    var first = cur < 0, v = views[i]; cur = i; play = null; holding = cut = false; bar.el.hidden = !v.slide; halt(); fly = null; if (caps) Object.keys(caps).forEach(function (x) { caps[x].visible = false; }); walk.el.hidden = !v.walk;
    var way = v.slide && !calm; slide = way ? 0 : 1; next = !!way; var spot = v.slide && v.slide.at(slide); seen = -1; focus = -1;
    if (v.slide) { bar.a.textContent = v.slide.ends[0]; bar.b.textContent = v.slide.ends[1]; bar.say.textContent = v.slide.start; var L = v.slide.links; bar.links.hidden = !L; bar.again.hidden = !L && !v.slide.again; bar.pull.hidden = bar.cut.hidden = !bar.again.hidden; bar.links.textContent = '';
      (L || []).forEach(function (l, j) { var b = document.createElement('button'); b.type = 'button'; b.textContent = l[0]; b.style.color = b.style.borderColor = l[1]; b.onclick = function () { focus = j; bar.say.textContent = l[2]; bar.links.querySelectorAll('button').forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === j)); }); if (!play && !moving) { stick(); dots(); } stale = true; }; bar.links.appendChild(b); });
      if (L && !way) seen = L.length; said(); } el.setAttribute('data-view', i); from = {}; to = {};
    Object.keys(atoms).forEach(function (id) { if (!v.atoms[id]) { all.remove(atoms[id]); atoms[id].material.dispose(); delete atoms[id]; } });
    Object.keys(v.atoms).forEach(function (id) {
      var a = v.atoms[id], s = spec(a), m = atoms[id];
      if (!m) {
        m = atoms[id] = new THREE.Mesh(ball(s[1]), new THREE.MeshPhongMaterial({ color: s[0], shininess: 55 })); m.userData.id = id; all.add(m); m.position.set.apply(m.position, spot ? spot[id] : a.p); if (views.says && !first) m.position.multiplyScalar(2.2); if (v.enter && !calm) m.position.x += v.enter;   // new pieces fly in
        var g = new THREE.Mesh(ball(s[1] + Math.max(.13, s[1] * .3)), glow); g.visible = false; g.raycast = function () {}; m.add(g); m.userData.glow = g;
      }
      m.material.color.setHex(s[0]); if (m.geometry !== ball(s[1])) { m.geometry = ball(s[1]); m.userData.glow.geometry = ball(s[1] + Math.max(.13, s[1] * .3)); } from[id] = m.position.clone(); var P = spot ? spot[id] : a.p; to[id] = new THREE.Vector3(P[0], P[1], P[2]);
    });
    if (((first || jump) && !v.enter) || calm) Object.keys(to).forEach(function (id) { atoms[id].position.copy(to[id]); from[id] = to[id].clone(); });
    far = [first || jump ? zoom(i) : far[1], zoom(i)]; t0 = performance.now(); moving = true; light(''); ribbons(way && v.slide.rib ? { ribs: [v.slide.rib(0)] } : v, first || jump || calm); if (v.slide && v.slide.move) shift(slide, way ? 0 : 1); words(v);
    if (v.walk) walkTo(0); else Object.keys(atoms).forEach(function (id) { var m = atoms[id].material; if (m.transparent) { m.transparent = false; m.opacity = 1; m.needsUpdate = true; } });
    Object.keys(extras).forEach(function (k) { extras[k].visible = +k === i; }); if (v.extra && !extras[i]) all.add(extras[i] = v.extra());
    face0 = v.turn ? [all.rotation.x, all.rotation.y, v.turn[0], v.turn[1]] : null; if (face0 && (first || jump || calm)) { all.rotation.set(v.turn[0], v.turn[1], 0); face0 = null; } swing = 0;
  }
  // ---- ribbons: a flat band along the alpha carbons. Wide for a helix or a strand (with an arrowhead), thin for a loop
  var SUB = 5, SIDES = 10, WIDE = { H: [1.35, .22], E: [1.25, .22], L: [.3, .3], W: [1.5, .16] };
  function band(r) {   // the centre, the width direction and the size at every step
    var n = r.p.length, out = [], i, k; function P(i) { return r.p[Math.max(0, Math.min(n - 1, i))]; }
    for (i = 0; i < n - 1; i++) for (k = 0; k < SUB + (i === n - 2 ? 1 : 0); k++) {
      var t = k / SUB, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), q = [0, 1, 2].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); });
      var A = r.t[i], B = r.t[i + 1], u = WIDE[A], v = WIDE[B], s = A === B ? 1 - t : t < .5 ? 1 : 0, w = add(r.w[i].map(function (x) { return x * (1 - t); }), r.w[i + 1], t), z = [u[0] * s + v[0] * (1 - s), u[1] * s + v[1] * (1 - s)];
      if (A === 'E' && B === 'E' && r.t[i + 2] !== 'E') z = [2.2 * (1 - t) + .3 * t, .22]; else if (A === 'E' && B !== 'E') z = WIDE.L;
      out.push([q, w, z[0], z[1]]);
    }
    return out;
  }
  function skin(o, e) {   // the surface, e of the way from the last shape to this one
    var n = o.to.length, pos = o.geo.attributes.position.array, S = o.from, T = o.to, i, k; function at(i) { return S ? S[i][0].map(function (v, j) { return v + (T[i][0][j] - v) * e; }) : T[i][0]; }
    var c = T.map(function (x, i) { return at(i); });
    for (i = 0; i < n; i++) {
      var t = unit(sub(c[Math.min(n - 1, i + 1)], c[Math.max(0, i - 1)]).map(function (v) { return v + 1e-9; })), w = S ? add(S[i][1].map(function (v) { return v * (1 - e); }), T[i][1], e) : T[i][1], f = dot(w, t); w = unit(add(w, t, -f).map(function (v) { return v + 1e-9; })); var m = cross(t, w), a = S ? S[i][2] + (T[i][2] - S[i][2]) * e : T[i][2], b = S ? S[i][3] + (T[i][3] - S[i][3]) * e : T[i][3];
      if (!i || i === n - 1) { a *= .05; b *= .05; }
      for (k = 0; k < SIDES; k++) { var g = k / SIDES * 2 * Math.PI, x = Math.cos(g) * a, y = Math.sin(g) * b, q = (i * SIDES + k) * 3; pos[q] = c[i][0] + w[0] * x + m[0] * y; pos[q + 1] = c[i][1] + w[1] * x + m[1] * y; pos[q + 2] = c[i][2] + w[2] * x + m[2] * y; }
    }
    o.geo.attributes.position.needsUpdate = true; o.geo.computeVertexNormals(); o.geo.computeBoundingSphere();
  }
  function ribbons(v, now) {
    var want = {}; (v.ribs || []).forEach(function (r) { want[r.id] = r; });
    Object.keys(ribs).forEach(function (id) { if (!want[id]) { all.remove(ribs[id].mesh); ribs[id].geo.dispose(); ribs[id].mesh.material.dispose(); delete ribs[id]; } });
    Object.keys(want).forEach(function (id) {
      var r = want[id], o = ribs[id], s = band(r), n = s.length, i, k, same = o && o.to.length === n;
      if (o && !same) { all.remove(o.mesh); o.geo.dispose(); o.mesh.material.dispose(); o = null; }
      if (!o) {
        o = ribs[id] = { geo: new THREE.BufferGeometry() }; o.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * SIDES * 3), 3)); var ix = [];
        for (i = 0; i < n - 1; i++) for (k = 0; k < SIDES; k++) { var a = i * SIDES + k, b = i * SIDES + (k + 1) % SIDES; ix.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); } o.geo.setIndex(ix);
        if (r.grad) { var col = new Float32Array(n * SIDES * 3), c0 = new THREE.Color(r.grad[0]), c1 = new THREE.Color(r.grad[1]); for (i = 0; i < n; i++) for (k = 0; k < SIDES; k++) c0.clone().lerp(c1, i / (n - 1)).toArray(col, (i * SIDES + k) * 3); o.geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
        o.mesh = new THREE.Mesh(o.geo, new THREE.MeshPhongMaterial({ color: r.grad ? 0xffffff : r.c, vertexColors: !!r.grad, shininess: 40, side: THREE.DoubleSide, transparent: true, opacity: now ? r.o : 0, depthWrite: r.o === 1 })); o.mesh.renderOrder = r.o < 1 ? 2 : 0; all.add(o.mesh); o.op = [now ? r.o : 0, r.o];
      } else { o.op = [o.mesh.material.opacity, r.o]; o.mesh.material.color.setHex(r.grad ? 0xffffff : r.c); o.mesh.material.depthWrite = r.o === 1; }
      o.mesh.position.set(0, 0, 0); o.from = same && !now ? o.to : null; o.to = s; skin(o, o.from ? 0 : 1);
    });
    body(v);
  }
  // the faint cloud around a chain: strongest near the ribbon, fading to nothing, no edge. Rings of growing size, every spot painted once (stencil), behind the ribbon
  var disc = null;
  function cloud(group, pts, near, wide, color, strong, ref, order) {
    if (!disc) { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 128; x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); disc = new THREE.CanvasTexture(c); }
    var pos = []; pts.forEach(function (p) { pos.push(p[0], p[1], p[2]); }); var N = 14, l = [];
    for (var j = 0; j < N; j++) {
      var t = j / (N - 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      var m = new THREE.Points(g, new THREE.PointsMaterial({ color: color, map: disc, size: 2 * (near + (wide - near) * t) / Math.tan(cam.fov * Math.PI / 360), transparent: true, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
      m.material.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_particle_fragment>', '#include <map_particle_fragment>\n if ( texture2D( map, gl_PointCoord ).a < .5 ) discard;'); };   // round, and the stencil only where it is round
      m.userData.op = strong * Math.pow(1 - t, 1.4) + .004; m.frustumCulled = false; m.renderOrder = order + j * .01; fade(m, 1); group.add(m); l.push(m);
    }
    return l;
  }
  function fade(m, k) { m.material.color.copy(m.userData.c || (m.userData.c = m.material.color.clone())); m.material.opacity = m.userData.op * k; }
  function body(v) {
    while (bodies.children.length) { var c = bodies.children.pop(); c.geometry.dispose(); c.material.dispose(); }
    (v.ribs || []).forEach(function (r, k) { if (r.body) cloud(bodies, band(r).filter(function (x, i) { return i % 2 === 0; }).map(function (x) { return x[0]; }), 1.4, r.body * 2.1, r.c, .28, k + 1, -20 + k).forEach(function (m) { m.userData.rib = r.id; }); });
  }
  function words(v) {
    while (tags.children.length) { var c = tags.children.pop(); c.material.map.dispose(); c.material.dispose(); }
    (v.tags || []).forEach(function (t) {
      var c = document.createElement('canvas'), g = c.getContext('2d'), F = 'bold 40px system-ui,sans-serif'; g.font = F; var w = c.width = Math.ceil(g.measureText(t.t).width) + 28; c.height = 56; g = c.getContext('2d'); if (!t.s) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, 56); g.strokeStyle = t.edge || t.c || '#222'; g.lineWidth = t.edge ? 10 : t.c ? 6 : 4; g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, 56 - g.lineWidth); }
      g.fillStyle = t.c || '#000'; g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t.s) { g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeText(t.t, w / 2, 30); } g.fillText(t.t, w / 2, 30);
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.userData = { ratio: w / 56, tag: t }; s.position.set(t.p[0], t.p[1], t.p[2]); s.renderOrder = 12; tags.add(s);
    }); sizeTags();
    while (lines.children.length) { var q = lines.children.pop(); q.geometry.dispose(); q.material.dispose(); }
    (v.tags || []).forEach(function (t) { if (!t.to) return; var g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3().fromArray(t.p), new THREE.Vector3().fromArray(t.to)]), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x111111, depthTest: false, transparent: true })); l.renderOrder = 11; lines.add(l); });
  }
  function sizeTags() { if (!tags || cur < 0) return; var k = 2 * far[1] * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, box.clientHeight); tags.children.forEach(function (s) { var h = k * tall(s.userData.tag) * (views[cur].walk && s.userData.tag.w === step ? 1.4 : 1); s.scale.set(h * s.userData.ratio, h, 1); }); }
  // the iron sits inside the heme: when it is lit, it and its gold light are drawn in front of everything
  var halo = [], haloMap = null;
  function shine(on) {
    halo.forEach(function (h) { all.remove(h); h.material.dispose(); }); halo = []; if (cur < 0) return;
    (views[cur].groups.iron || []).forEach(function (id) {
      var m = atoms[id]; if (!m) return; m.material.depthTest = !on; m.material.transparent = on; m.material.needsUpdate = true; m.renderOrder = on ? 9 : 0; if (!on) return;
      if (!haloMap) { var c = document.createElement('canvas'), x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 8, 64, 64, 64); c.width = c.height = 128; q.addColorStop(0, 'rgba(255,214,0,1)'); q.addColorStop(.45, 'rgba(255,205,0,.95)'); q.addColorStop(.62, 'rgba(255,200,0,.5)'); q.addColorStop(1, 'rgba(255,200,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); haloMap = new THREE.CanvasTexture(c); }
      var h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, depthTest: false, transparent: true })); h.renderOrder = 8; h.raycast = function () {}; h.userData = { of: m, r: m.geometry.parameters.radius }; h.position.copy(m.position); all.add(h); halo.push(h);
    });
  }
  function light(g) { stale = true; shine(!!g && g.split(' ').indexOf('iron') > -1); if (!g && cur > -1 && views[cur].walk) return Object.keys(atoms).forEach(function (id) { atoms[id].userData.glow.visible = id[0] === LET[step]; }); Object.keys(atoms).forEach(function (id) { atoms[id].userData.glow.visible = !!g && g.split(' ').some(function (x) { return has(id, x); }); }); }
  function stick() {
    while (bonds.children.length) { var c = bonds.children.pop(); if (!c.userData.dot) c.geometry.dispose(); }
    var list = views[cur].bonds.map(function (b) { return [atoms[b[0]], atoms[b[1]] && atoms[b[1]].position, b[2], later(b[0]) || later(b[1])]; });
    if (views[cur].walk) { list = list.filter(function (x, i) { var b = views[cur].bonds[i], a = LET.indexOf(b[0][0]), c = LET.indexOf(b[1][0]); return a !== step + 1 && c !== step + 1 && !(fly && fly.k < BOND && a !== c && c === step); }); list = list.concat(moving ? [] : capBonds()); }
    (views[cur].open || []).forEach(function (b) { var A = atoms[b[0]]; list.push([A, A.position.clone().lerp(new THREE.Vector3(b[1][0], b[1][1], b[1][2]), .6), b[2]]); });   // an empty bond
    list.forEach(function (b) {
      var A = b[0], B = b[1]; if (!A || !B) return;
      var d = new THREE.Vector3().subVectors(B, A.position), l = d.length(), n = d.clone().normalize(), off = new THREE.Vector3().crossVectors(n, new THREE.Vector3(1, 0, 0)).normalize();
      (b[2] === 2 ? [-.11, .11] : [0]).forEach(function (o) {
        var c = new THREE.Mesh(new THREE.CylinderGeometry(b[2] === 2 ? .055 : .085, b[2] === 2 ? .055 : .085, l, 10), b[3] ? pale || (pale = new THREE.MeshPhongMaterial({ color: tube.color, transparent: true, opacity: .1 })) : tube);
        c.position.copy(A.position).addScaledVector(d, .5).addScaledVector(off, o); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); bonds.add(c);
      });
    });
  }
  function linkMat(k) { if (!k) return [hMat, hGlow]; return mats[k] || (mats[k] = [new THREE.MeshBasicMaterial({ color: LINK[k], transparent: true }), new THREE.MeshBasicMaterial({ color: { ion: 0xff5c9a, ss: 0xffd83d, hp: 0xff9a3c }[k], transparent: true, opacity: .4, depthWrite: false })]); }
  function dots() {   // hydrogen bonds: thick green dashes with a glow, drawn when the atoms have arrived. The four kinds of R group links each have a color
    (views[cur].dots || []).forEach(function (b, j) {
      var A = atoms[b[0]], B = atoms[b[1]], i, c; if (!A || !B || !bondOn(j)) return;
      var d = new THREE.Vector3().subVectors(B.position, A.position), l = d.length(), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), w = holding || focus === j ? 1.5 : 1, on = linkMat(b[2]);
      if (b[2] === 'hp') { c = new THREE.Mesh(ball(1), on[1]); c.position.lerpVectors(A.position, B.position, .5); c.scale.set(focus === j ? 2.9 : 2.5, focus === j ? 2.9 : 2.5, 1.6); c.userData.dot = 1; c.renderOrder = 3; bonds.add(c); return; }
      function rod(f, len, thick, mat) { c = new THREE.Mesh(rodGeo, mat); c.position.lerpVectors(A.position, B.position, f); c.quaternion.copy(turn); c.scale.set(thick, len, thick); c.userData.dot = 1; c.renderOrder = 3; bonds.add(c); }
      if (b[2] === 'ss') rod(.5, l, .2 * w, on[0]); else for (i = 0; i < 3; i++) rod(.24 + i * .26, l * .17, .17 * w, on[0]);
      rod(.5, l * .74, (b[2] === 'ss' ? .75 : .4) * w, on[1]);
    });
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (!box.isConnected || cur < 0 || !box.clientWidth) return;
    if (!moving && !play && !fly && !st.v && !turnTo && !drag && !(auto && !held) && !stale && !(halo.length && !calm)) return;   // nothing changed: save the battery
    stale = false;
    var k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    if (moving) { Object.keys(to).forEach(function (id) { atoms[id].position.lerpVectors(from[id], to[id], e); }); stick(); if (e > .97) dots(); tags.visible = lines.visible = bodies.visible = e > .8; tagShow();
      Object.keys(ribs).forEach(function (i) { var o = ribs[i]; o.mesh.material.opacity = o.op[0] + (o.op[1] - o.op[0]) * e; if (o.from) skin(o, e); }); if (views[cur].slide && views[cur].slide.move) shift(slide, e);
      if (face0 && !drag) all.rotation.set(face0[0] + (face0[2] - face0[0]) * e, face0[1] + (face0[3] - face0[1]) * e, 0); if (k >= 1) { moving = false; face0 = null; if (views[cur].walk) { rest(); stick(); } tagShow(); if (next) { next = false; run({ a: 0, b: 1, ms: views[cur].slide.ms || 2600 }); } } }
    else if (play) playing(now);
    else if (fly) flying(now);
    else if (st.v) stressTick(now);
    halo.forEach(function (h) { var z = h.userData.r * (calm ? 6.4 : 6.4 + 1.6 * Math.sin(now / 300)); h.position.copy(h.userData.of.position); h.scale.set(z, z, 1); });
    var beat = calm ? .45 : .4 + .18 * Math.sin(now / 260); hGlow.opacity = beat; Object.keys(mats).forEach(function (k) { mats[k][1].opacity = beat; });
    cam.position.set(0, 0, far[0] + (far[1] - far[0]) * e);
    if (turnTo && !moving) { turnTo = false; face(waiting.g, waiting.front); }
    if (auto && !held && !drag) { swing += .011; all.rotation.y += wide ? .0035 * Math.cos(swing) : .005; }
    ren.render(scene, cam);
  }
  // ---- losing the shape: api.stress('heat' | 'ph' | 'soap' | 'salt'), and '' folds it again. A second choice first folds it back
  var st = { on: '', want: '', s: 0, v: 0, t: 0 }, films = {}, TIME = { heat: 6500, ph: 7000, soap: 7000, salt: 6000 }, stuff = null;
  function ramp(x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }
  function soft(x) { return x * x * (3 - 2 * x); }
  function many(geo, mat, n) { var g = new THREE.InstancedMesh(geo, mat, n); g.frustumCulled = false; stuff.add(g); return g; }
  function put(kind) {   // the charges, the detergent, the water and the salt
    if (stuff) { all.remove(stuff); stuff.traverse(function (c) { if (c.geometry && !c.isSprite) c.geometry.dispose(); if (c.material) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); } }); stuff = null; }
    if (!kind) return; stuff = new THREE.Group(); all.add(stuff); var F = films[kind][0].p, seed = 3, i, M = new THREE.Matrix4(); function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var D3 = []; for (i = 0; i < 80; i++) { var y = 1 - (i + .5) / 40, q = Math.sqrt(1 - y * y), a = i * 2.39996; D3.push([Math.cos(a) * q, y, Math.sin(a) * q]); }   // evenly round a ball
    if (kind === 'ph') {
      var draw = function (t) { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; if (t) { g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(18, 32); g.lineTo(46, 32); if (t === '+') { g.moveTo(32, 18); g.lineTo(32, 46); } g.stroke(); } else { g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#444'; g.lineWidth = 4; g.stroke(); } var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(4.4, 4.4, 1); s.renderOrder = t ? 9 : 8; stuff.add(s); return s; };
      stuff.userData.marks = []; F.forEach(function (l, c) { var m = mean(l), far = l.map(function (p, i) { return [Math.hypot(p[0], p[1]), i]; }).sort(function (a, b) { return b[0] - a[0]; }), got = []; far.forEach(function (x) { if (got.length < 4 && got.every(function (g) { var d = sub(l[g], l[x[1]]); return dot(d, d) > 190; })) got.push(x[1]); }); got.forEach(function (i, k) { stuff.userData.marks.push({ c: c, i: i, out: unit(sub(l[i], m)), ring: draw(''), sign: draw(k % 2 ? '+' : '−') }); }); });
    }
    if (kind === 'soap') {   // a round head that likes water, a tail that does not. The tail goes in first
      var half = function (up) { var p = []; for (var k = 0; k <= 8; k++) { var a = k / 8 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(.001, Math.cos(a)), up * (1.5 + Math.sin(a)))); } p.unshift(new THREE.Vector2(1, 0)); return new THREE.LatheGeometry(p, 14); }, n = 44;
      stuff.userData.pill = [many(half(1), new THREE.MeshPhongMaterial({ color: 0x3f8f98, side: THREE.DoubleSide, shininess: 30 }), n), many(half(-1), new THREE.MeshPhongMaterial({ color: 0xe9dfc0, side: THREE.DoubleSide, shininess: 30 }), n)];
      stuff.userData.at = []; for (i = 0; i < n; i++) stuff.userData.at.push({ c: i % 4, i: 6 + Math.floor((Math.floor(i / 4) + rnd()) / 11 * 114), d: D3[(i * 29) % 80], w: rnd() * .16 });
    }
    if (kind === 'salt') {
      stuff.userData.halo = cloud(stuff, [].concat.apply([], F), 5, 12, 0x4f9fc4, .3, 30, -40);
      stuff.userData.ion = many(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhongMaterial({ color: 0x9a9f9f, shininess: 30 }), 80); stuff.userData.at = D3.map(function (d) { return { d: d, r: 27 + rnd() * 17, w: rnd() * .2 }; });
    }
  }
  function quick(o, r, p, u) {   // band() and skin() in one, with plain numbers: this runs in every frame, also on a phone
    var B = o.base || (o.base = band(r)), n = B.length, N = p.length, C = o.mid || (o.mid = new Float64Array(n * 3)), pos = o.geo.attributes.position.array, nor = o.geo.attributes.normal.array, i, j, k, h;
    for (i = 0; i < n; i++) {
      j = Math.min(N - 2, Math.floor(i / SUB)); var t = (i - j * SUB) / SUB, a = p[j ? j - 1 : 0], b = p[j], c = p[j + 1], d = p[j + 2 < N ? j + 2 : N - 1], t2 = t * t, t3 = t2 * t;
      for (k = 0; k < 3; k++) C[i * 3 + k] = .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
    }
    for (i = 0; i < n; i++) {
      var y = Math.min(n - 1, i + 1) * 3, z = Math.max(0, i - 1) * 3, tx = C[y] - C[z] + 1e-9, ty = C[y + 1] - C[z + 1], tz = C[y + 2] - C[z + 2], l = 1 / Math.sqrt(tx * tx + ty * ty + tz * tz), w = B[i][1], q = w[0], v = w[1], x = w[2]; tx *= l; ty *= l; tz *= l;
      h = q * tx + v * ty + x * tz; q -= h * tx; v -= h * ty; x -= h * tz; l = 1 / Math.sqrt(q * q + v * v + x * x + 1e-12); q *= l; v *= l; x *= l;
      var mx = ty * x - tz * v, my = tz * q - tx * x, mz = tx * v - ty * q, s = Math.min(N - 2, Math.floor(i / SUB)), g = u[s] + (u[s + 1] - u[s]) * (i / SUB - s), W = B[i][2] * (1 - g) + WIDE.L[0] * g, H = B[i][3] * (1 - g) + WIDE.L[1] * g; if (!i || i === n - 1) { W *= .05; H *= .05; }
      for (k = 0; k < SIDES; k++) {
        var e = (i * SIDES + k) * 3, co = COS[k], si = SIN[k], X = co * W, Y = si * H, nx = co * H, ny = si * W; l = 1 / Math.sqrt(nx * nx + ny * ny + 1e-12); nx *= l; ny *= l;
        pos[e] = C[i * 3] + q * X + mx * Y; pos[e + 1] = C[i * 3 + 1] + v * X + my * Y; pos[e + 2] = C[i * 3 + 2] + x * X + mz * Y; nor[e] = q * nx + mx * ny; nor[e + 1] = v * nx + my * ny; nor[e + 2] = x * nx + mz * ny;
      }
    }
    o.geo.attributes.position.needsUpdate = o.geo.attributes.normal.needsUpdate = true; o.mesh.frustumCulled = false;
  }
  var COS = [], SIN = []; for (var ck = 0; ck < SIDES; ck++) { COS.push(Math.cos(ck / SIDES * 2 * Math.PI)); SIN.push(Math.sin(ck / SIDES * 2 * Math.PI)); }
  function lose(now) {   // draw the chains at st.s
    var film = films[st.on], q = soft(st.s), x = q * (film.length - 1), j = Math.min(film.length - 2, Math.floor(x)), f = x - j, up = st.v > 0, P = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), U = stuff.userData;
    var shake = !up ? 0 : st.on === 'heat' ? .85 * ramp(q, 0, .3) * (1 - ramp(q, .55, .97)) : st.on === 'salt' ? .5 * (1 - ramp(q, .1, .4)) * ramp(q, 0, .04) : 0, sp = st.on === 'heat' ? .021 : .004;
    views[cur].ribs.forEach(function (r, c) {
      var a = film[j].p[c], b = film[j + 1].p[c], ua = film[j].u[c], ub = film[j + 1].u[c], n = a.length, p = new Array(n), u = new Array(n), i, A, B, w = now * sp;
      for (i = 0; i < n; i++) { A = a[i]; B = b[i]; p[i] = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]; u[i] = ua[i] + (ub[i] - ua[i]) * f; if (shake) { p[i][0] += shake * Math.sin(w + i * .8 + c); p[i][1] += shake * Math.sin(w * 1.13 + i * .7 + 2 + c); p[i][2] += shake * Math.sin(w * .91 + i * .9 + 4); } }
      P.push(p); quick(ribs[r.id], r, p, u);
    });
    var hide = st.on === 'salt' ? 1 - ramp(q, .3, .5) : 1 - ramp(q, .02, .2); bodies.visible = hide > 0; bodies.children.forEach(function (b) { fade(b, hide); });
    if (U.marks) U.marks.forEach(function (m) { var p = add(P[m.c][m.i], m.out, 3.4), i = ramp(q, 0, .03); m.ring.position.set(p[0], p[1], p[2]); m.sign.position.copy(m.ring.position); m.sign.material.opacity = i * (1 - ramp(q, .1, .22)); m.ring.material.opacity = i * (1 - ramp(q, .22, .34)); });
    if (U.pill) { U.at.forEach(function (k, i) { var e = soft(ramp(q, k.w, k.w + .4)), d = 4.5 + 32 * (1 - e), p = add(P[k.c][k.i], k.d, d), z = ramp(q, 0, .06); M.compose(new THREE.Vector3(p[0], p[1], p[2]), Q.setFromUnitVectors(Y, new THREE.Vector3(k.d[0], k.d[1], k.d[2])), new THREE.Vector3(z, z, z)); U.pill[0].setMatrixAt(i, M); U.pill[1].setMatrixAt(i, M); }); U.pill.forEach(function (g) { g.instanceMatrix.needsUpdate = true; }); }
    if (U.halo) U.halo.forEach(function (g) { fade(g, ramp(q, 0, .04) * (1 - ramp(q, .12, .4))); });
    if (U.ion) { U.at.forEach(function (k, i) { var z = .75 * soft(ramp(q, .1 + k.w, .24 + k.w)), d = k.r - 7 * ramp(q, .35, 1); M.compose(new THREE.Vector3(k.d[0] * d * 1.25, k.d[1] * d, k.d[2] * d), Q.set(0, 0, 0, 1), new THREE.Vector3(z, z, z)); U.ion.setMatrixAt(i, M); }); U.ion.instanceMatrix.needsUpdate = true; }
    var z = film.near + (film.far - film.near) * (st.on === 'salt' ? ramp(q, 0, .05) : q); far = [z, z]; stale = true;
  }
  function stressTick(now) {
    var dt = Math.min(150, now - st.t); st.t = now; st.s = Math.max(0, Math.min(1, calm ? (st.v > 0 ? 1 : 0) : st.s + dt * (st.v > 0 ? 1 / TIME[st.on] : -1 / (st.want ? 1000 : 1700))));
    var done = st.v > 0 ? st.s === 1 : st.s === 0; lose(now); if (!done) return; if (st.v > 0) { st.v = 0; return; } st.v = 0; st.on = ''; put(''); bodies.visible = true; if (st.want) begin(st.want);
  }
  function frame(kind) { var F = films[kind], end = dist({ atoms: {}, tags: [], ribs: F[F.length - 1].p.map(function (p) { return { p: p, body: 1 }; }) }); F.near = dist(cur); F.far = kind === 'salt' ? F.near * 1.1 : end * (kind === 'heat' ? 1 : 1.12); }   // how far away the camera stands
  function begin(kind) {
    if (!films[kind]) films[kind] = losing(kind, views[cur].ribs.map(function (r) { return r.p; })); frame(kind); put(kind); st.on = kind; st.want = kind; st.s = 0; st.v = 1; st.t = performance.now(); stale = true;
  }
  function stress(kind) { if (kind === st.want && (st.on || !kind)) return; st.want = kind; if (st.on) { st.v = -1; st.t = performance.now(); stale = true; } else if (kind) begin(kind); }
  function setSpin(x) { auto = x; spin.textContent = x ? 'Stop turning' : 'Turn it'; spin.setAttribute('aria-pressed', String(x)); }
  spin.onclick = function () { setSpin(!auto); }; setSpin(auto); makeBar(); makeWalk();
  var cv = ren.domElement, ray = new THREE.Raycaster(); cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var x = e.clientX - drag.x, y = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); if (drag.far > 10) { all.rotation.y += x * .01; all.rotation.x = Math.max(-1.4, Math.min(1.4, all.rotation.x + y * .01)); stale = true; } drag.x = e.clientX; drag.y = e.clientY; });
  cv.addEventListener('pointercancel', function () { drag = null; });
  cv.addEventListener('pointerup', function (e) {
    var d = drag; drag = null; if (!d || d.far > 10 || !waiting) return;
    var id = pick(e.clientX, e.clientY); if (!id) return;
    var w = waiting; if (w.g === 'iron' && (id === '#rib' || has(id, 'heme'))) id = under(e.clientX, e.clientY, views[cur].groups.iron, 26) || id;   // the red heme atoms can hide it
    w.cb(has(id, w.g), nameOf(id));
  });
  // the atom under the finger, or the nearest one within a fingertip
  function under(x, y, l, near) { var best = null; l.forEach(function (i) { if (!atoms[i]) return; var q = where(i), d = Math.hypot(q[0] - x, q[1] - y); if (d < near) { near = d; best = i; } }); return best; }
  function pick(x, y) {
    var r = cv.getBoundingClientRect(), p = new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); ray.setFromCamera(p, cam);
    var h = ray.intersectObjects(Object.keys(atoms).map(function (i) { return atoms[i]; }))[0]; if (h) return h.object.userData.id;
    var hit = ray.intersectObjects(Object.keys(ribs).map(function (i) { return ribs[i].mesh; }))[0];
    var best = null, near = 22; Object.keys(atoms).forEach(function (i) { var q = where(i), d = Math.hypot(q[0] - x, q[1] - y); if (d < near) { near = d; best = i; } }); return best || (hit ? '#rib' : null);
  }
  function where(id, rim) { var r = cv.getBoundingClientRect(), q = atoms[id].getWorldPosition(new THREE.Vector3()); if (rim) q.x += atoms[id].geometry.parameters.radius; q.project(cam); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }
  // before a student has to tap a group: turn the molecule until some of that group is in plain sight
  function face(g, front) {   // front = keep the amino group on the left
    var want = Object.keys(atoms).filter(function (id) { return has(id, g); }), y0 = all.rotation.y, best = null, most = 0;
    function open(id) { var q = where(id), e = where(id, 1), r = Math.hypot(e[0] - q[0], e[1] - q[1]) * .6; return [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].filter(function (d) { return pick(q[0] + d[0], q[1] + d[1]) === id; }).length; }
    cam.updateMatrixWorld();
    [[0, y0], [0, 0], [0, .5], [0, -.5], [.5, .3], [-.5, .3], [.5, -.4], [0, 1.1], [0, -1.1], [.9, 0], [-.9, 0], [0, 3.1]].filter(function (a) { return !front || Math.abs(a[1]) <= .5; }).some(function (a) {
      all.rotation.set(a[0], a[1], 0); all.updateMatrixWorld(true); var n = Math.max.apply(null, want.map(open)); if (n > most) { most = n; best = a; } return n === 5;
    });
    if (best) all.rotation.set(best[0], best[1], 0);
  }
  api.walk = function () { return views[cur].walk ? { at: step, lit: Object.keys(atoms).filter(function (id) { return atoms[id].userData.glow.visible; }).map(function (id) { return id[0]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(''), names: tags.children.filter(function (t) { return t.visible && t.userData.tag.w !== undefined; }).length, fly: fly ? fly.k : null, water: !!caps && caps.O1.visible, speed: speed, pale: Object.keys(atoms).filter(function (id) { return atoms[id].material.opacity < 1; }).length } : null; };
  api.flyAt = function (k) { if (fly) { fly.t = performance.now() - k * 2300 / speed; flying(performance.now()); } };
  api.shining = function () { return halo.length; };
  api.where = where; api.pick = pick; api.moving = function () { return moving || turnTo || !!play || !!fly || next || !!st.v; }; api.stress = stress; api.lose = function (s) { st.s = s; lose(performance.now()); }; api.stressed = function () { return { on: st.on, s: st.s, v: st.v }; }; api.ends = function () { return views[cur].ribs.map(function (r) { return ribs[r.id].mid ? ribs[r.id].to.map(function (q, i) { return Array.prototype.slice.call(ribs[r.id].mid, i * 3, i * 3 + 3); }) : ribs[r.id].to.map(function (q) { return q[0]; }); }); };
  api.slide = function (s) { play = null; next = holding = cut = false; slideTo(s); }; api.bonds = function () { return (views[cur].dots || []).filter(function (d, j) { return bondOn(j); }).length; };   // for the tests
  requestAnimationFrame(loop);
  return api;
}
window.ProteinModel = start; start.MODELS = MODELS;
})();

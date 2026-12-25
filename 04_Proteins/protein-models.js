/* 3D molecules for Lab 4, the way Lab 3's sugar-builder.js does it for sugars. Needs three.js r128 (global THREE); styles are sugar-builder.css and bench4.css.
 * var m = ProteinModel(name): m.el goes on the page (it can be moved, it keeps its place), m.show(i) glides to view i, m.light(group) glows a group,
 * m.find(group, cb) waits for a tap: cb(true or false, name of what was tapped). m.still(true) stops the turning while a student aims.
 * Models: amino (general formula) glycine alanine valine threonine dipeptide polypeptide (built atom by atom, colors of the lab's model kit)
 * and fold denature hemoglobin (atoms first, then ribbons from protein-shapes.js, which these three need). Atoms keep their ids from view to view, so what moves glides.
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
var PURPLE = 0x9a4fa3, BLUE = 0x7f93d1, ALPHA = 0x5468b4, BETA = 0x22b3a6;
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
  for (var i = 0; i < 14; i++) { residue(m, LET[i], moved(LINE[i], bend), !i, i === 13); if (i) link(m, i - 1); m.tags.push({ t: SEQ[i], p: add(m.atoms[LET[i] + 'R'].p, [0, 0, .9]), s: 1 }); }
  return centre(m);
}
function helix() {
  var r = backbone(14, -57, -47), ax = [0, 0, 0], i, m = spread(), d = []; for (i = 1; i < 13; i++) d.push(sub(add(r[i - 1].CA, r[i + 1].CA), add(r[i].CA, r[i].CA))); for (i = 1; i < 12; i++) ax = add(ax, cross(d[i - 1], d[i]));
  ax = unit(ax); if (dot(ax, sub(r[13].CA, r[0].CA)) < 0) ax = ax.map(function (v) { return -v; }); r = turnTo(r, ax, [0, 1, 0]).map(function (q) { return sides(q); });
  r.forEach(function (q, i) { residue(m, LET[i], q, !i, i === 13, .5); if (i) link(m, i - 1); if (i > 3) { m.dots.push([LET[i - 4] + 'O', LET[i] + 'H1']); (m.groups.hbond = m.groups.hbond || []).push(LET[i - 4] + 'O', LET[i] + 'H1'); } });
  m.ribs.push({ id: 'a', t: 'HHHHHHHHHHHHHH', p: r.map(function (q) { return q.CA; }), w: r.map(function () { return [1, 0, 0]; }), c: PURPLE, o: .5 }); m.turn = [.15, 0]; m.tags.push({ t: 'α helix', p: [0, 6.6, 0] }); return m;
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
  centre(m); m.turn = [-.5, 0]; var top = Math.max.apply(null, Object.keys(m.atoms).map(function (i) { return m.atoms[i].p[1]; })); m.tags.push({ t: 'β pleated sheet', p: [0, top + 1.6, 0] }); return m;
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
  var c, o, h, d, e, f, n;
  // hydrogen bond: –CH2–OH ... O=C(NH2)–CH2–
  c = a('C', 262, 95, 'hb'); hs(c, 'hb', -.7, 0); stem(c, 262, 42); o = a('O', 262, 140, 'hb'); b(c, o); h = a('H', 262, 170, 'hb'); b(o, h);
  d = a('O', 262, 226, 'hb'); e = a('C', 240, 262, 'hb'); b(d, e, 2); n = a('N', 198, 250, 'hb'); b(e, n); hs(n, 'hb', -.6, .3); f = a('C', 240, 310, 'hb'); b(e, f); hs(f, 'hb', .7, 0); stem(f, 240, 362); m.dots.push([h, d]);
  // hydrophobic: two –CH(CH3)2
  [[128, 170, 74, 1], [330, 288, 368, -1]].forEach(function (y) { c = a('C', 640, y[0], 'hp'); stem(c, 640, y[2]); hs(c, 'hp', 0, 0, 1); m.atoms[c + 'h0'].p = add(m.atoms[c].p, [0, 0, 1]); [600, 680].forEach(function (x) { var q = a('C', x, y[1], 'hp'); b(c, q); hs(q, 'hp', x < 640 ? -.6 : .6, -.3 * y[3]); }); });
  // ionic: –COO(-) ... (+)H3N–(CH2)4–
  c = a('C', 850, 385, 'ion'); hs(c, 'ion', .7, 0); stem(c, 850, 342); d = a('C', 850, 432, 'ion'); b(c, d); e = a('O', 812, 452, 'ion'); b(d, e, 2); o = a('O', 876, 474, 'ion'); b(d, o); n = a('N', 876, 540, 'ion'); hs(n, 'ion', -.75, .1); m.dots.push([o, n]);
  [[850, 582], [876, 624], [850, 666], [876, 708]].forEach(function (p) { var q = a('C', p[0], p[1], 'ion'); b(n, q); hs(q, 'ion', p[0] < 860 ? -.75 : .75, 0); n = q; }); stem(n, 876, 774);
  // disulfide bridge: –CH2–S–S–CH2–
  c = a('C', 440, 420, 'ss'); hs(c, 'ss', -.7, 0); stem(c, 440, 366); d = a('S', 440, 478, 'ss'); b(c, d); e = a('S', 440, 544, 'ss'); b(d, e); f = a('C', 440, 600, 'ss'); b(e, f); hs(f, 'ss', .7, 0); stem(f, 440, 648);
  Object.keys(m.atoms).forEach(function (i) { var x = m.atoms[i]; if (!x.r) x.r = KIT[x.t][1] * 1.25; });   // a little bigger: this view is wide
  m.tags = [{ t: 'Hydrogen bond', n: 1, p: at(435, 200, 1) }, { t: 'Hydrophobic', n: 1, p: at(812, 228, 1) }, { t: 'Disulfide bridge', n: 1, p: at(262, 500, 1) }, { t: 'Ionic bond', n: 1, p: at(690, 560, 1) }]; m.turn = [0, 0];
  return m;
}
function shape(d, id, c, f, more) {   // a chain from protein-shapes.js
  var p = [], w = [], i; f = f || function (q) { return q; }; for (i = 0; i < d.p.length; i += 3) { p.push(f([d.p[i] / 10, d.p[i + 1] / 10, d.p[i + 2] / 10])); w.push(unit(f([d.w[i], d.w[i + 1], d.w[i + 2]]))); }
  return Object.assign({ id: id, t: d.t, p: p, w: w, c: c, o: 1 }, more);
}
function halfTurn(q) { return [-q[0], -q[1], q[2]]; }
function data() { return window.PROTEIN_SHAPES || { hb: [], ttr: [], lys: [] }; }
function tertiary() { var m = spread(), r = shape(data().ttr[0], 'a', PURPLE), c = mean(r.p); r.p = r.p.map(function (p) { return sub(p, c); }); m.ribs.push(r); m.turn = [0, 0]; m.groups.subunit = []; m.tags = [{ t: 'α helix', p: add(mean(r.p.slice(74, 83)), [3, -7, 0]) }, { t: 'β strands', p: add(mean(r.p.slice(104, 111)), [-4, 9, 0]) }]; return m; }
function quaternary() { var d = data().ttr, m = spread(); m.ribs.push(shape(d[0], 'a', PURPLE), shape(d[1], 'b', BLUE), shape(d[0], 'c', PURPLE, halfTurn), shape(d[1], 'd', BLUE, halfTurn)); m.turn = [0, 0]; return m; }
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
    var c = mean(m.ribs[k].p), l = Math.hypot(c[0], c[1]) || 1; m.tags.push({ t: (b ? 'β' : 'α') + ' subunit', p: [c[0] + c[0] / l * 21, c[1] + c[1] / l * 15, 0] });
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
  hemoglobin: function () { return [cells(), hemo(), hemo(1)]; }
};
var sphere = {}, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function start(name) {
  var views = MODELS[name](), el = document.createElement('div'), box = document.createElement('div'), spin = document.createElement('button'), api, waiting = null, turnTo = false, stale = true;
  el.className = 'mol-in'; box.className = 'mol-view'; box.setAttribute('role', 'img'); spin.type = 'button'; spin.className = 'mol-spin'; el.appendChild(box); el.appendChild(spin);
  var atoms = {}, cur = -1, from = {}, to = {}, t0 = 0, D = calm ? 1 : 1300, moving = false, auto = !calm, held = false, swing = 0, far = [20, 20], drag = null;
  var wide = name === 'polypeptide' || name === 'dipeptide' || name === 'fold' || name === 'denature' || name === 'hemoglobin';
  function has(id, g) { return (views[cur].groups[g] || []).indexOf(id) > -1; }
  function nameOf(id) { if (id === '#rib') return WORD.rib; var k = ['water', 'iron', 'heme', 'oxygen', 'amino', 'carboxyl', 'alphaH', 'alpha', 'r', 'subunit'].filter(function (g) { return has(id, g); })[0]; return WORD[k] || 'something else'; }
  api = { el: el, views: views, cur: function () { return cur; }, show: show, light: light, find: function (g, cb, front) { waiting = g ? { g: g, cb: cb, front: front } : null; turnTo = !!g; box.classList.toggle('aim', !!g); }, still: function (x) { held = x; }, front: function () { if (all) all.rotation.set(0, .5, 0); stale = true; }, ok: true };
  var scene, cam, ren, all, bonds, tube, glow, ribs = {}, tags, extras = {}, dotMat, face0 = null;
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee); cam = new THREE.PerspectiveCamera(36, 1.4, .5, 900);
    ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); box.appendChild(ren.domElement);
  } catch (e) { api.ok = false; box.innerHTML = '<p>The 3D model cannot open on this device. Use the figure in your textbook, and tap “Show me” to go on.</p>'; spin.hidden = true; api.show = function (i) { cur = i; }; api.light = function () {}; return api; }
  scene.add(new THREE.AmbientLight(0xffffff, .68)); var sun = new THREE.DirectionalLight(0xffffff, .65); sun.position.set(4, 8, 9); scene.add(sun);
  all = new THREE.Group(); scene.add(all); all.rotation.y = views.says ? .5 : /peptide/.test(name) ? .25 : 0;   // so both hydrogens of NH2 show
  bonds = new THREE.Group(); all.add(bonds); tags = new THREE.Group(); all.add(tags); dotMat = new THREE.MeshBasicMaterial({ color: 0x111111 }); tube = new THREE.MeshPhongMaterial({ color: 0xbdbdbd });
  glow = new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: .85, depthWrite: false, side: THREE.BackSide });
  function ball(r) { var k = r.toFixed(2); return sphere[k] || (sphere[k] = new THREE.SphereGeometry(r, 24, 16)); }
  function spec(a) { return a.t === 'B' ? [a.c, a.r] : a.r ? [KIT[a.t][0], a.r] : KIT[a.t]; }
  function reach(v) {
    if (v.reach) return v.reach; var w = 0, h = 0, pts = Object.keys(v.atoms).map(function (i) { return v.atoms[i].p; }); (v.ribs || []).forEach(function (r) { pts = pts.concat(r.p); }); (v.tags || []).forEach(function (t) { pts.push(t.p); });
    pts.forEach(function (p) { w = Math.max(w, wide ? Math.abs(p[0]) + Math.abs(p[2]) * .3 : Math.hypot(p[0], p[2])); h = Math.max(h, Math.hypot(p[1], p[2] * .5)); }); return [w + .8, h + .8];
  }
  function tall(g) { var narrow = box.clientWidth < 420; return g.s ? (narrow ? 15 : 20) : g.n ? (narrow ? 17 : 21) : narrow ? 20 : 25; }   // height of a word on the screen
  function dist(i) {
    var r = reach(views[i]), t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(r[0] / (t * cam.aspect), r[1] / t) + (wide ? 1 + r[0] * .3 : r[0] * .6), W = Math.max(1, box.clientWidth);
    (views[i].tags || []).forEach(function (g) { var half = tall(g) * (g.t.length * .2 + .3); d = Math.max(d, Math.abs(g.p[0]) / (t * cam.aspect * Math.max(.3, 1 - 2 * half / W)) + Math.abs(g.p[2])); });   // the words stay inside the picture
    return d;
  }
  function zoom(i) { return dist(views.says ? views.length - 1 : i); }   // a molecule being built stays the same size
  function fit() { var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h); stale = true; cam.aspect = w / h; cam.updateProjectionMatrix(); if (cur > -1) { far = [zoom(cur), zoom(cur)]; sizeTags(); } }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box); window.addEventListener('resize', fit);
  function show(i, jump) {
    var first = cur < 0, v = views[i]; cur = i; el.setAttribute('data-view', i); from = {}; to = {};
    Object.keys(atoms).forEach(function (id) { if (!v.atoms[id]) { all.remove(atoms[id]); atoms[id].material.dispose(); delete atoms[id]; } });
    Object.keys(v.atoms).forEach(function (id) {
      var a = v.atoms[id], s = spec(a), m = atoms[id];
      if (!m) {
        m = atoms[id] = new THREE.Mesh(ball(s[1]), new THREE.MeshPhongMaterial({ color: s[0], shininess: 55 })); m.userData.id = id; all.add(m); m.position.set(a.p[0], a.p[1], a.p[2]); if (views.says && !first) m.position.multiplyScalar(2.2); if (v.enter && !calm) m.position.x += v.enter;   // new pieces fly in
        var g = new THREE.Mesh(ball(s[1] + Math.max(.13, s[1] * .3)), glow); g.visible = false; g.raycast = function () {}; m.add(g); m.userData.glow = g;
      }
      m.material.color.setHex(s[0]); if (m.geometry !== ball(s[1])) { m.geometry = ball(s[1]); m.userData.glow.geometry = ball(s[1] + Math.max(.13, s[1] * .3)); } from[id] = m.position.clone(); to[id] = new THREE.Vector3(a.p[0], a.p[1], a.p[2]);
    });
    if (((first || jump) && !v.enter) || calm) Object.keys(to).forEach(function (id) { atoms[id].position.copy(to[id]); from[id] = to[id].clone(); });
    far = [first || jump ? zoom(i) : far[1], zoom(i)]; t0 = performance.now(); moving = true; light(''); ribbons(v, first || jump || calm); words(v);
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
      o.from = same && !now ? o.to : null; o.to = s; skin(o, o.from ? 0 : 1);
    });
  }
  // ---- words on the model: the same height on the screen at any distance
  function words(v) {
    while (tags.children.length) { var c = tags.children.pop(); c.material.map.dispose(); c.material.dispose(); }
    (v.tags || []).forEach(function (t) {
      var c = document.createElement('canvas'), g = c.getContext('2d'), F = 'bold 40px system-ui,sans-serif'; g.font = F; var w = c.width = Math.ceil(g.measureText(t.t).width) + 28; c.height = 56; g = c.getContext('2d'); if (!t.s) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, 56); g.strokeStyle = '#222'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, 52); }
      g.fillStyle = '#000'; g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t.s) { g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeText(t.t, w / 2, 30); } g.fillText(t.t, w / 2, 30);
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.userData = { ratio: w / 56, tag: t }; s.position.set(t.p[0], t.p[1], t.p[2]); s.renderOrder = 12; tags.add(s);
    }); sizeTags();
  }
  function sizeTags() { if (!tags || cur < 0) return; var k = 2 * far[1] * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, box.clientHeight); tags.children.forEach(function (s) { var h = k * tall(s.userData.tag); s.scale.set(h * s.userData.ratio, h, 1); }); }
  function light(g) { stale = true; Object.keys(atoms).forEach(function (id) { atoms[id].userData.glow.visible = !!g && g.split(' ').some(function (x) { return has(id, x); }); }); }
  function stick() {
    while (bonds.children.length) { var c = bonds.children.pop(); if (!c.userData.dot) c.geometry.dispose(); }
    var list = views[cur].bonds.map(function (b) { return [atoms[b[0]], atoms[b[1]] && atoms[b[1]].position, b[2]]; });
    (views[cur].open || []).forEach(function (b) { var A = atoms[b[0]]; list.push([A, A.position.clone().lerp(new THREE.Vector3(b[1][0], b[1][1], b[1][2]), .6), b[2]]); });   // an empty bond
    list.forEach(function (b) {
      var A = b[0], B = b[1]; if (!A || !B) return;
      var d = new THREE.Vector3().subVectors(B, A.position), l = d.length(), n = d.clone().normalize(), off = new THREE.Vector3().crossVectors(n, new THREE.Vector3(1, 0, 0)).normalize();
      (b[2] === 2 ? [-.11, .11] : [0]).forEach(function (o) {
        var c = new THREE.Mesh(new THREE.CylinderGeometry(b[2] === 2 ? .055 : .085, b[2] === 2 ? .055 : .085, l, 10), tube);
        c.position.copy(A.position).addScaledVector(d, .5).addScaledVector(off, o); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); bonds.add(c);
      });
    });
  }
  function dots() {   // hydrogen bonds: dotted, drawn when the atoms have arrived
    (views[cur].dots || []).forEach(function (b) { var A = atoms[b[0]], B = atoms[b[1]]; if (!A || !B) return; for (var i = 1; i < 5; i++) { var c = new THREE.Mesh(ball(.1), dotMat); c.position.lerpVectors(A.position, B.position, (i + .45) / 5.9); c.userData.dot = 1; bonds.add(c); } });
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (!box.isConnected || cur < 0 || !box.clientWidth) return;
    if (!moving && !turnTo && !drag && !(auto && !held) && !stale) return;   // nothing changed: save the battery
    stale = false;
    var k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    if (moving) { Object.keys(to).forEach(function (id) { atoms[id].position.lerpVectors(from[id], to[id], e); }); stick(); if (e > .97) dots(); tags.visible = e > .8;
      Object.keys(ribs).forEach(function (i) { var o = ribs[i]; o.mesh.material.opacity = o.op[0] + (o.op[1] - o.op[0]) * e; if (o.from) skin(o, e); });
      if (face0 && !drag) all.rotation.set(face0[0] + (face0[2] - face0[0]) * e, face0[1] + (face0[3] - face0[1]) * e, 0); if (k >= 1) { moving = false; face0 = null; } }
    cam.position.set(0, 0, far[0] + (far[1] - far[0]) * e);
    if (turnTo && !moving) { turnTo = false; face(waiting.g, waiting.front); }
    if (auto && !held && !drag) { swing += .011; all.rotation.y += wide ? .0035 * Math.cos(swing) : .005; }
    ren.render(scene, cam);
  }
  function setSpin(x) { auto = x; spin.textContent = x ? 'Stop turning' : 'Turn it'; spin.setAttribute('aria-pressed', String(x)); }
  spin.onclick = function () { setSpin(!auto); }; setSpin(auto);
  var cv = ren.domElement, ray = new THREE.Raycaster(); cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var x = e.clientX - drag.x, y = e.clientY - drag.y; drag.far += Math.abs(x) + Math.abs(y); if (drag.far > 6) { all.rotation.y += x * .01; all.rotation.x = Math.max(-1.4, Math.min(1.4, all.rotation.x + y * .01)); stale = true; } drag.x = e.clientX; drag.y = e.clientY; });
  cv.addEventListener('pointercancel', function () { drag = null; });
  cv.addEventListener('pointerup', function (e) {
    var d = drag; drag = null; if (!d || d.far > 6 || !waiting) return;
    var id = pick(e.clientX, e.clientY); if (!id) return;
    var w = waiting; w.cb(has(id, w.g), nameOf(id));
  });
  // the atom under the finger, or the nearest one within a fingertip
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
  api.where = where; api.pick = pick; api.moving = function () { return moving || turnTo; };   // for the tests
  requestAnimationFrame(loop);
  return api;
}
window.ProteinModel = start; start.MODELS = MODELS;
})();

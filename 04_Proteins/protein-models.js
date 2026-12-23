/* 3D molecules for Lab 4, the way Lab 3's sugar-builder.js does it for sugars. Needs three.js r128 (global THREE); styles are sugar-builder.css and bench4.css.
 * var m = ProteinModel(name): m.el goes on the page (it can be moved, it keeps its place), m.show(i) glides to view i, m.light(group) glows a group,
 * m.find(group, cb) waits for a tap: cb(true or false, name of what was tapped). m.still(true) stops the turning while a student aims.
 * Models: amino (general formula) glycine alanine valine threonine dipeptide polypeptide (built atom by atom, colors of the lab's model kit)
 * and fold denature hemoglobin (simplified: one ball = one amino acid). Atoms keep their ids from view to view, so what moves glides. */
(function () {
'use strict';
var KIT = { C: [0x222222, .36], H: [0xffffff, .22], O: [0x1f6fdb, .33], N: [0xd3222a, .34], R: [0xf2c230, .62], Fe: [0xe8730c, .5] };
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
var WORD = { amino: 'the amino group', carboxyl: 'the carboxyl group', alpha: 'the alpha carbon', alphaH: 'the hydrogen on the alpha carbon', r: 'an R group (side chain)', water: 'water', subunit: 'a polypeptide chain', heme: 'a heme group', iron: 'iron (Fe)', oxygen: 'oxygen', bead: 'an amino acid' };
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
// ---- simplified proteins: one ball is one amino acid ----
var N = 24, HUES = [0xf6c85f, 0x6f95cf, 0x5fae8b, 0xb98bcb, 0xe08a7d], CHAIN = [0x5b8bd0, 0xe39a3b, 0x4aa37c, 0xa678c0];
function along(f, t0, t1, gap) {   // N balls, evenly spaced along a curve, centred
  var pts = [], len = [0], i, a = f(t0), out = [], c = [0, 0, 0];
  for (i = 0; i <= 900; i++) { var b = f(t0 + (t1 - t0) * i / 900); if (i) len.push(len[i - 1] + Math.sqrt(dot(sub(b, a), sub(b, a)))); pts.push(b); a = b; }
  var k = gap * (N - 1) / len[900], j = 0;
  for (i = 0; i < N; i++) { while (j < 900 && len[j] * k < i * gap - 1e-6) j++; out.push([pts[j][0] * k, pts[j][1] * k, pts[j][2] * k]); }
  out.forEach(function (p) { c = add(c, p, 1 / N); }); return out.map(function (p) { return sub(p, c); });
}
var SHAPE = {
  line: function () { return along(function (t) { return [t, .25 * Math.sin(t * 3), 0]; }, 0, 21, .92); },
  coil: function () {   // a helix, then a strand that folds back beside itself
    var o = [], i; for (i = 0; i < 13; i++) o.push([-6 + i * .5, 1.05 * Math.cos(i * 1.745), 1.05 * Math.sin(i * 1.745)]);
    for (i = 0; i < 5; i++) o.push([.6 + i * .95, 1.0, i % 2 ? .35 : -.35]); o.push([5.1, 0, 0]);
    for (i = 0; i < 5; i++) o.push([4.4 - i * .95, -1.0, i % 2 ? .35 : -.35]); return o;
  },
  fold: function () { return along(function (t) { return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -1.3 * Math.sin(3 * t)]; }, .35, 6.0, .92); },
  loose: function () { return along(function (t) { return [1.5 * t, 1.5 * Math.sin(t * 1.3) + .8 * Math.sin(t * 2.9), Math.cos(t * 1.9)]; }, 0, 8, .92); }
};
function beads(shape, p, off, hue) {
  var m = { atoms: {}, bonds: [], groups: { bead: [], subunit: [] } };
  SHAPE[shape]().forEach(function (q, i) { m.atoms[p + i] = { t: 'B', p: add(q, off || [0, 0, 0]), c: hue === undefined ? HUES[(i * 7 + (i >> 2)) % 5] : hue }; m.groups[hue === undefined ? 'bead' : 'subunit'].push(p + i); if (i) m.bonds.push([p + (i - 1), p + i, 1]); });
  return m;
}
function merge(list) {
  var m = { atoms: {}, bonds: [], groups: {} };
  list.forEach(function (x) { Object.assign(m.atoms, x.atoms); m.bonds = m.bonds.concat(x.bonds); Object.keys(x.groups).forEach(function (g) { m.groups[g] = (m.groups[g] || []).concat(x.groups[g]); }); });
  return m;
}
var CORNER = [[-2.5, 2.3, 1.2], [2.5, 2.3, -1.2], [-2.5, -2.3, -1.2], [2.5, -2.3, 1.2]];
function globin(k, ox) {   // one chain with its heme: a flat ring with one iron atom in the middle
  var p = 'abcd'.charAt(k), o = CORNER[k], m = beads('fold', p, o, CHAIN[k]), side = o[0] < 0 ? -1 : 1, mid = add(o, [side * 2.7, 0, 1.9]), i;
  m.groups.heme = []; m.groups.iron = [p + 'Fe']; m.groups.oxygen = [];
  for (i = 0; i < 8; i++) { m.atoms[p + 'h' + i] = { t: 'B', p: add(mid, [.95 * Math.cos(i * .7854), .95 * Math.sin(i * .7854), 0]), c: 0x4a4a4a, r: .26 }; m.groups.heme.push(p + 'h' + i); m.bonds.push([p + 'h' + i, p + 'h' + (i + 1) % 8, 1]); if (i % 2) m.bonds.push([p + 'Fe', p + 'h' + i, 1]); }
  m.atoms[p + 'Fe'] = { t: 'Fe', p: mid };
  if (ox) { m.atoms[p + 'o1'] = { t: 'O', p: add(mid, [0, .1, .95]) }; m.atoms[p + 'o2'] = { t: 'O', p: add(mid, [.45, .5, 1.45]) }; m.bonds.push([p + 'Fe', p + 'o1', 1], [p + 'o1', p + 'o2', 2]); m.groups.oxygen = [p + 'o1', p + 'o2']; }
  return m;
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
    v.says = ['Nothing yet. You start on the left.', 'Start on the left: one nitrogen. It has 3 bonds.', 'Nitrogen and two hydrogens: this is the amino group, –NH₂.', 'Add the alpha carbon. It has 4 bonds.', 'Add one hydrogen to the alpha carbon.', 'Add the R group, ' + r + '.', 'Add a carbon. The carboxyl group starts here.', 'Add one oxygen with a double bond.', 'One oxygen with its hydrogen: now it is the carboxyl group, –COOH, an acid.'];
    v.rest = 8; return v;
  };
}
var MODELS = {
  amino: one('any', 'different in each amino acid'), glycine: one('gly', '–H'), alanine: one('ala', '–CH₃'), valine: one('val', '–CH(CH₃)₂'), threonine: one('thr', '–CH(OH)CH₃'),
  dipeptide: function () { var k = ['val', 'thr']; return [chain(k, [0]), chain(k, [1], [1]), chain(k, [1])]; },
  polypeptide: function () { var k = ['gly', 'ala', 'val', 'thr']; return [chain(k, [0, 0, 1]), chain(k, [1, 1, 1], [1, 1, 0]), chain(k, [1, 1, 1]), chain(k, [1, 1, 1], [1, 1, 1]), chain(k, [0, 0, 0])]; },
  fold: function () { return [beads('line', 'a'), beads('coil', 'a'), beads('fold', 'a'), merge([0, 1, 2, 3].map(function (i) { return beads('fold', 'abcd'.charAt(i), CORNER[i], CHAIN[i]); }))]; },
  denature: function () { return [beads('fold', 'a'), beads('loose', 'a'), beads('fold', 'a')]; },
  hemoglobin: function () { var all = [0, 1, 2, 3]; return [merge(all.map(function (i) { return globin(i); })), merge(all.map(function (i) { return globin(i, 1); }))]; }
};
var sphere = {}, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function start(name) {
  var views = MODELS[name](), el = document.createElement('div'), box = document.createElement('div'), spin = document.createElement('button'), api, waiting = null, turnTo = false, stale = true;
  el.className = 'mol-in'; box.className = 'mol-view'; box.setAttribute('role', 'img'); spin.type = 'button'; spin.className = 'mol-spin'; el.appendChild(box); el.appendChild(spin);
  var atoms = {}, cur = -1, from = {}, to = {}, t0 = 0, D = calm ? 1 : 1300, moving = false, auto = !calm, held = false, swing = 0, far = [20, 20], drag = null;
  var wide = name === 'polypeptide' || name === 'dipeptide' || name === 'fold' || name === 'denature' || name === 'hemoglobin';
  function has(id, g) { return (views[cur].groups[g] || []).indexOf(id) > -1; }
  function nameOf(id) { var k = ['water', 'iron', 'heme', 'oxygen', 'amino', 'carboxyl', 'alphaH', 'alpha', 'r', 'subunit', 'bead'].filter(function (g) { return has(id, g); })[0]; return WORD[k] || 'something else'; }
  api = { el: el, views: views, cur: function () { return cur; }, show: show, light: light, find: function (g, cb, front) { waiting = g ? { g: g, cb: cb, front: front } : null; turnTo = !!g; box.classList.toggle('aim', !!g); }, still: function (x) { held = x; }, front: function () { if (all) all.rotation.set(0, .5, 0); stale = true; }, ok: true };
  var scene, cam, ren, all, bonds, tube, glow;
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee); cam = new THREE.PerspectiveCamera(36, 1.4, .1, 300);
    ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); box.appendChild(ren.domElement);
  } catch (e) { api.ok = false; box.innerHTML = '<p>The 3D model cannot open on this device. Use the figure in your textbook, and tap “Show me” to go on.</p>'; spin.hidden = true; api.show = function (i) { cur = i; }; api.light = function () {}; return api; }
  scene.add(new THREE.AmbientLight(0xffffff, .68)); var sun = new THREE.DirectionalLight(0xffffff, .65); sun.position.set(4, 8, 9); scene.add(sun);
  all = new THREE.Group(); scene.add(all); all.rotation.y = views.says ? .5 : /peptide/.test(name) ? .25 : 0;   // so both hydrogens of NH2 show
  bonds = new THREE.Group(); all.add(bonds); tube = new THREE.MeshPhongMaterial({ color: 0xbdbdbd });
  glow = new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: .85, depthWrite: false, side: THREE.BackSide });
  function ball(r) { var k = r.toFixed(2); return sphere[k] || (sphere[k] = new THREE.SphereGeometry(r, 24, 16)); }
  function spec(a) { return a.t === 'B' ? [a.c, a.r || .44] : KIT[a.t]; }
  function reach(v) { var w = 0, h = 0; Object.keys(v.atoms).forEach(function (i) { var p = v.atoms[i].p; w = Math.max(w, wide ? Math.abs(p[0]) + Math.abs(p[2]) * .3 : Math.hypot(p[0], p[2])); h = Math.max(h, Math.hypot(p[1], p[2] * .5)); }); return [w + .8, h + .8]; }
  function dist(i) { var r = reach(views[i]), t = Math.tan(cam.fov * Math.PI / 360); return Math.max(r[0] / (t * cam.aspect), r[1] / t) + (wide ? 1 + r[0] * .3 : r[0] * .6); }
  function zoom(i) { return dist(views.says ? views.length - 1 : i); }   // a molecule being built stays the same size
  function fit() { var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h); stale = true; cam.aspect = w / h; cam.updateProjectionMatrix(); if (cur > -1) far = [zoom(cur), zoom(cur)]; }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box); window.addEventListener('resize', fit);
  function show(i, jump) {
    var first = cur < 0, v = views[i]; cur = i; el.setAttribute('data-view', i); from = {}; to = {};
    Object.keys(atoms).forEach(function (id) { if (!v.atoms[id]) { all.remove(atoms[id]); atoms[id].material.dispose(); delete atoms[id]; } });
    Object.keys(v.atoms).forEach(function (id) {
      var a = v.atoms[id], s = spec(a), m = atoms[id];
      if (!m) {
        m = atoms[id] = new THREE.Mesh(ball(s[1]), new THREE.MeshPhongMaterial({ color: s[0], shininess: 55 })); m.userData.id = id; all.add(m); m.position.set(a.p[0], a.p[1], a.p[2]); if (views.says && !first) m.position.multiplyScalar(2.2);   // new pieces fly in
        var g = new THREE.Mesh(ball(s[1] + .13), glow); g.visible = false; g.raycast = function () {}; m.add(g); m.userData.glow = g;
      }
      m.material.color.setHex(s[0]); from[id] = m.position.clone(); to[id] = new THREE.Vector3(a.p[0], a.p[1], a.p[2]);
    });
    if (first || jump || calm) Object.keys(to).forEach(function (id) { atoms[id].position.copy(to[id]); from[id] = to[id].clone(); });
    far = [first || jump ? zoom(i) : far[1], zoom(i)]; t0 = performance.now(); moving = true; light('');
  }
  function light(g) { stale = true; Object.keys(atoms).forEach(function (id) { atoms[id].userData.glow.visible = !!g && g.split(' ').some(function (x) { return has(id, x); }); }); }
  function stick() {
    while (bonds.children.length) { var c = bonds.children.pop(); c.geometry.dispose(); }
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
  function loop(now) {
    requestAnimationFrame(loop);
    if (!box.isConnected || cur < 0 || !box.clientWidth) return;
    if (!moving && !turnTo && !drag && !(auto && !held) && !stale) return;   // nothing changed: save the battery
    stale = false;
    var k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    if (moving) { Object.keys(to).forEach(function (id) { atoms[id].position.lerpVectors(from[id], to[id], e); }); stick(); if (k >= 1) moving = false; }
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
    var best = null, near = 22; Object.keys(atoms).forEach(function (i) { var q = where(i), d = Math.hypot(q[0] - x, q[1] - y); if (d < near) { near = d; best = i; } }); return best;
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

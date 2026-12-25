/* 3D lipid models for sugar-builder.js (Lab 3): glycerol, fatty acids, fat, phospholipid. Load this file first.
   One state per caption: {atoms:{id:{t,p}}, bonds:[[a,b] or [a,b,2] for a double bond], nums:{id:'1'}, hi:[ids that glow], tags:[{t:'words',p:[x,y,z]}]}.
   A tag with on:[ids] and c:'#color' stays beside those atoms while the model turns; zones:[[ids,'#color']] = a halo in that color. Head = orange, tails = purple, on the model, in its labels and in the words.
   Kit colors (Stephen 12/22): C black, H white, O blue, N red, as in Labs 3 and 4. The kit has no phosphorus: the phosphate group is one gold ball.
   The three fatty acids are the ones on lab manual p. 5-1: a) 6 carbons, b) 4 carbons, c) 6 carbons with two double bonds. */
(function () {
  var HEADC = '#b34700', TAILC = '#6a1b9a', AMP = .35, ROW = [2.3, 0, -2.3], AWAY = 2.4;
  function part() { return { atoms: {}, bonds: [], nums: {}, hi: [], tags: [] }; }
  function put(m, id, t, x, y, z) { m.atoms[id] = { t: t, p: [x, y, z || 0] }; }
  function merge() {
    var m = part();
    [].forEach.call(arguments, function (s) { Object.assign(m.atoms, s.atoms); Object.assign(m.nums, s.nums); m.bonds = m.bonds.concat(s.bonds); m.hi = m.hi.concat(s.hi); m.tags = m.tags.concat(s.tags); });
    return m;
  }
  function drop(m, ids) {
    ids.forEach(function (i) { delete m.atoms[i]; delete m.nums[i]; });
    m.bonds = m.bonds.filter(function (b) { return m.atoms[b[0]] && m.atoms[b[1]]; }); return m;
  }
  function hi(m, ids) { m.hi = ids; return m; }
  function tag(m, t, x, y) { m.tags.push({ t: t, p: [x, y, .9] }); return m; }
  function map(m, f) { Object.keys(m.atoms).forEach(function (i) { m.atoms[i].p = f(m.atoms[i].p); }); m.tags.forEach(function (t) { if (t.p) t.p = f(t.p); }); return m; }
  function middle(m) {   // put the middle of the model at 0,0
    var a = [1e9, 1e9], b = [-1e9, -1e9], pts = Object.keys(m.atoms).map(function (i) { return m.atoms[i].p; }).concat(m.tags.filter(function (t) { return t.p; }).map(function (t) { return t.p; }));
    pts.forEach(function (p) { for (var k = 0; k < 2; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } });
    return map(m, function (p) { return [p[0] - (a[0] + b[0]) / 2, p[1] - (a[1] + b[1]) / 2, p[2]]; });
  }
  // glycerol, standing up: three carbons, each with one -OH on the right
  function glycerol() {
    var m = part();
    [1.5, 0, -1.5].forEach(function (y, i) {
      var c = 'gC' + (i + 1), s = 1 - i, oy = s * 2.1; put(m, c, 'C', 0, y);
      put(m, 'gO' + (i + 1), 'O', 1.1, oy); put(m, 'gHO' + (i + 1), 'H', 1.7, oy + (s < 0 ? -.35 : .35));
      m.bonds.push([c, 'gO' + (i + 1)], ['gO' + (i + 1), 'gHO' + (i + 1)]);
      if (s) { put(m, c + 'a', 'H', -.55, y + s * .4, .7); put(m, c + 'b', 'H', -.55, y + s * .4, -.7); m.bonds.push([c, c + 'a'], [c, c + 'b']); }
      else { put(m, c + 'a', 'H', -.95, 0); m.bonds.push([c, c + 'a']); }
    });
    m.bonds.push(['gC1', 'gC2'], ['gC2', 'gC3']); return m;
  }
  // fatty acid lying down, carbon 1 (the carboxyl carbon) at x, y. n carbons; dbl = [2,5]: double bonds after carbons 2 and 5
  function acid(pre, n, dbl, x, y, joined) {
    var m = part(), i;
    function D(k) { return dbl.indexOf(k) > -1; }
    for (i = 1; i <= n; i++) {
      var out = i % 2 ? 1 : -1, c = pre + 'C' + i, cx = x + (i - 1), cy = y + out * AMP;
      put(m, c, 'C', cx, cy); if (i > 1) m.bonds.push([pre + 'C' + (i - 1), c].concat(D(i - 1) ? 2 : []));
      function H(k, a, b, z) { put(m, c + k, 'H', a, b, z); m.bonds.push([c, c + k]); }
      if (i === 1) {
        put(m, pre + 'Od', 'O', cx, cy + 1.05); m.bonds.push([c, pre + 'Od', 2]);
        if (!joined) { put(m, pre + 'Oh', 'O', cx - 1, cy - .45); put(m, pre + 'Ho', 'H', cx - 1.65, cy - .1); m.bonds.push([c, pre + 'Oh'], [pre + 'Oh', pre + 'Ho']); }
      } else if (i < n) {
        if (D(i - 1) || D(i)) H('a', cx, cy + out * .92, 0); else { H('a', cx, cy + out * .6, .7); H('b', cx, cy + out * .6, -.7); }
      } else {
        H('a', cx + .8, cy - out * .5, 0);
        if (D(i - 1)) H('b', cx, cy + out * .92, 0); else { H('b', cx + .1, cy + out * .6, .7); H('c', cx + .1, cy + out * .6, -.7); }
      }
    }
    return m;
  }
  function count(m, pre, n) { for (var i = 1; i <= n; i++) m.nums[pre + 'C' + i] = String(i); return m; }
  function chain(m, pre) { return Object.keys(m.atoms).filter(function (i) { return i.indexOf(pre) === 0 && !/C1$|Od$|Oh$|Ho$/.test(i); }); }
  function acids() { return [['a', 6, []], ['b', 4, [3]], ['c', 6, [2, 5]]]; }
  // fat with the first k fatty acids joined. Water = -OH from the acid + H from glycerol
  function fat(k) {
    var m = glycerol();
    acids().forEach(function (f, r) {
      var on = r < k; m = merge(m, acid(f[0], f[1], f[2], 2.2 + (on ? 0 : AWAY), ROW[r], on));
      if (!on) return;
      var o = f[0] + 'Oh', h1 = f[0] + 'Ho', h2 = 'gHO' + (r + 1), y = ROW[r];
      put(m, o, 'O', -2.9, y); put(m, h1, 'H', -3.5, y - .45); put(m, h2, 'H', -2.3, y - .45);
      m.bonds = m.bonds.filter(function (b) { return b.indexOf(h2) < 0; });
      m.bonds.push([o, h1], [o, h2], ['gO' + (r + 1), f[0] + 'C1']); tag(m, 'Water ' + (r + 1), -2.9, y + .8);
    });
    return m;
  }
  function groups() { var g = []; ['a', 'b', 'c'].forEach(function (p, i) { g.push(p + 'Oh', p + 'Ho', p + 'C1', p + 'Od', 'gO' + (i + 1), 'gHO' + (i + 1)); }); return g; }
  function links(k) { var g = []; ['a', 'b', 'c'].slice(0, k).forEach(function (p, i) { g.push('gO' + (i + 1), p + 'C1', p + 'Od'); }); return g; }
  var WATER = ['aOh', 'aHo', 'gHO1', 'bOh', 'bHo', 'gHO2', 'cOh', 'cHo', 'gHO3'];
  function down(m) { return map(m, function (p) { return [p[1], -p[0], p[2]]; }); }   // tails point down, head up
  // glycerol with two (or three) joined tails, no water shown
  function tails(three) {
    var m = drop(merge(glycerol(), acid('a', 6, [], 2.2, ROW[0], true), acid('c', 6, [2, 5], 2.2, ROW[1], true), three ? acid('b', 4, [3], 2.2, ROW[2], true) : part()), three ? ['gHO1', 'gHO2', 'gHO3'] : ['gHO1', 'gHO2']);
    m.bonds.push(['gO1', 'aC1'], ['gO2', 'cC1']); if (three) m.bonds.push(['gO3', 'bC1']);
    return m;
  }
  // the phosphate group and its attachments: one gold ball, like the heads in the bilayer (Stephen 12/22: the kit has no phosphorus)
  function head(m) {
    drop(m, ['gHO3']);
    put(m, 'gO3', 'O', -1.15, -1.9); put(m, 'gC3a', 'H', .5, -1.95, .7); put(m, 'gC3b', 'H', .5, -1.95, -.7);
    put(m, 'pP', 'PHOS', -2.8, -1.7); m.nums.pP = '−'; m.bonds.push(['gO3', 'pP']);
    return m;
  }
  function headIds(m) { return Object.keys(m.atoms).filter(function (i) { return i === 'pP'; }); }
  function bilayer() {
    var m = part(), x, s, k;
    for (x = 0; x < 6; x++) [1, -1].forEach(function (s) {
      var id = 'l' + x + (s > 0 ? 'u' : 'd'), X = (x - 2.5) * 1.5; put(m, id + 'h', 'HEAD', X, s * 3.3);
      [-.32, .32].forEach(function (dx, t) { for (k = 0; k < 5; k++) { put(m, id + t + k, 'TAIL', X + dx + (k % 2 ? .1 : -.1), s * (2.6 - k * .55)); m.bonds.push([k ? id + t + (k - 1) : id + 'h', id + t + k]); } });
    });
    [[-3.6, 4.9], [-1.5, 5.3], [.7, 4.8], [2.8, 5.2], [-3.1, -5], [-.8, -4.8], [1.4, -5.3], [3.5, -4.8]].forEach(function (p, i) {
      put(m, 'w' + i, 'O', p[0], p[1]); put(m, 'w' + i + 'a', 'H', p[0] - .42, p[1] - .32); put(m, 'w' + i + 'b', 'H', p[0] + .42, p[1] - .32); m.bonds.push(['w' + i, 'w' + i + 'a'], ['w' + i, 'w' + i + 'b']);
    });
    function ids(re) { return Object.keys(m.atoms).filter(function (i) { return re.test(i); }); }
    m.tags = [{ t: 'Water', on: ids(/^w[0-3]$/), c: '#14509b' }, { t: 'Hydrophilic heads', on: ids(/^l\duh$/), c: HEADC }, { t: 'Hydrophobic tails', on: ids(/^l\d[ud]\d4$/), c: TAILC }, { t: 'Hydrophilic heads', on: ids(/^l\ddh$/), c: HEADC }, { t: 'Water', on: ids(/^w[4-7]$/), c: '#14509b' }];
    return m;
  }
  function all(list) { return list.map(middle); }
  window.SB_MODELS = {
    glycerol: function () {
      var c = ['gC1', 'gC2', 'gC3'], oh = ['gO1', 'gHO1', 'gO2', 'gHO2', 'gO3', 'gHO3'];
      function numbered() { var m = glycerol(); c.forEach(function (i, k) { m.nums[i] = String(k + 1); }); return m; }
      var last = hi(glycerol(), oh); [2.1, 0, -2.1].forEach(function (y, i) { tag(last, '–OH ' + (i + 1), 2.75, y); });
      return all([glycerol(), hi(numbered(), c), last]);
    },
    fattyacids: function () {
      function A() { return count(acid('a', 6, [], 0, 0), 'a', 6); }
      function B() { return count(acid('b', 4, [3], 0, 0), 'b', 4); }
      function C(y) { return count(acid('c', 6, [2, 5], 0, y || 0), 'c', 6); }
      var end = tag(tag(hi(A(), ['aC1', 'aOd', 'aOh', 'aHo']), 'Carboxyl group', -.4, 2.2), 'Hydrocarbon chain', 3.6, -1.9);
      var a = A(); hi(a, chain(a, 'a').filter(function (i) { return !/C\d$/.test(i); }));
      var two = merge(count(acid('a', 6, [], 0, 1.9), 'a', 6), C(-1.9)); hi(two, chain(two, 'a').concat(chain(two, 'c')).filter(function (i) { return !/C\d$/.test(i); }));
      tag(tag(two, 'a) 11 H on the chain', 3, 3.9), 'c) 7 H on the chain', 3, .1);
      var P = count(acid('p', 16, [], 0, 0), 'p', 16);
      return all([end, a, hi(B(), ['bC3', 'bC4']), hi(C(), ['cC2', 'cC3', 'cC5', 'cC6']), two, P]);
    },
    fat: function () {
      var split = hi(fat(0), WATER);
      return all([fat(0), hi(fat(0), groups()), hi(fat(1), WATER.slice(0, 3)), hi(fat(2), WATER.slice(0, 6)), hi(fat(3), WATER), hi(fat(3), links(3)), split]);
    },
    phospholipid: function () {
      function lipid(glow) {   // glow: 'h' the head, 't' the tails, 'ht' both
        var m = down(head(tails())), H = headIds(m).concat('gO3'), T = chain(m, 'a').concat(chain(m, 'c')); m.zones = [];
        if (glow.indexOf('h') > -1) m.zones.push([H, HEADC]); if (glow.indexOf('t') > -1) m.zones.push([T, TAILC]);
        m.tags.push({ t: 'Hydrophilic head', on: headIds(m), c: HEADC }, { t: 'Hydrophobic tails', on: T, c: TAILC }); return m;
      }
      var f = down(tails(true)), two = hi(down(tails()), ['gO3', 'gHO3']), p = down(head(tails())), h = lipid('h'), t = lipid('t'), whole = lipid('ht'); p.zones = [[['pP', 'gO3'], HEADC]]; p.tags.push({ t: 'Phosphate group', on: ['pP'], c: HEADC });
      return all([f, two, p, h, t, whole, bilayer()]);
    }
  };
  window.SB_COLORS = { N: 0xd32f2f, PHOS: 0xffb300, HEAD: 0xffb300, TAIL: 0x444444 };
  window.SB_SIZES = { N: .35, PHOS: .95, HEAD: .55, TAIL: .16 };
})();

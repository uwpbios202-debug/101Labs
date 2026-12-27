/* 3D sugar model builder for the Carbohydrates In-Lab (fructose, sucrose, maltose).
   Page markup:
     <div class="sb" data-model="sucrose">
       <div class="sb-view"></div>
       <ol class="sb-steps"><li>caption for step 1</li>...</ol>   (captions are lab-manual quotes)
       <div class="sb-ctrl"><button class="sb-prev">..</button><span class="sb-count"></span><button class="sb-next">..</button></div>
       <button class="sb-spin">..</button>
     </div>
   Each model below has one atom state per caption. Atoms keep their ids from step to step,
   so moving atoms (the water that leaves in dehydration, or comes back in hydrolysis) glide.
   Needs three.js r128 (global THREE). */
(function () {
  var D2R = Math.PI / 180, R6 = 1.45, R5 = 1.25, SUB = 1.05;
  var COLORS = { C: 0x222222, H: 0xffffff, O: 0x1f6fdb };
  var SIZES = { C: 0.36, H: 0.22, O: 0.33 };
  Object.assign(COLORS, window.SB_COLORS); Object.assign(SIZES, window.SB_SIZES);   // Lab 5 lipids add their own atoms and models (05_Lipids/during_lab/lipid-models.js)

  // ---- one sugar ring with its groups. kind: 'glc' (alpha glucose) or 'fru' (beta fructose) ----
  function sugar(kind, pre, off, flip) {
    var A = {}, B = [], ring, ang, r, pos = {}, out = {};
    function add(id, t, p) { A[pre + id] = { t: t, p: p }; }
    function bond(a, b) { B.push([pre + a, pre + b]); }
    if (kind === 'glc' || kind === 'glcb') { ring = ['C1', 'C2', 'C3', 'C4', 'C5', 'O5']; ang = [0, 60, 120, 180, 240, 300]; r = R6; }
    else { ring = ['C2', 'C3', 'C4', 'C5', 'O5']; ang = [-18, 54, 126, 198, 270]; r = R5; }
    ring.forEach(function (id, i) {
      var a = ang[i] * D2R, u = [Math.cos(a), 0, Math.sin(a)];
      out[id] = u; pos[id] = [r * u[0], 0, r * u[2]];
      add(id, id.charAt(0), pos[id]);
    });
    ring.forEach(function (id, i) { bond(id, ring[(i + 1) % ring.length]); });
    function sub(c, up, k) { var u = out[c], p = pos[c]; k = k || 1; return [p[0] + u[0] * .55 * k, p[1] + (up ? SUB : -SUB) * k, p[2] + u[2] * .55 * k]; }
    function OH(c, up, n) {
      var o = sub(c, up), u = out[c];
      add('O' + n, 'O', o); add('HO' + n, 'H', [o[0] + u[0] * .55, o[1] + (up ? .3 : -.3), o[2] + u[2] * .55]);
      bond(c, 'O' + n); bond('O' + n, 'HO' + n);
    }
    function H(c, up) { add('H' + c, 'H', sub(c, up, .85)); bond(c, 'H' + c); }
    function CH2OH(c, up, n) {
      var p = sub(c, up), u = out[c], s = up ? 1 : -1, t = [-u[2], 0, u[0]];
      add('C' + n, 'C', p); bond(c, 'C' + n);
      add('H' + n + 'a', 'H', [p[0] + t[0] * .6 + u[0] * .2, p[1] + s * .2, p[2] + t[2] * .6 + u[2] * .2]);
      add('H' + n + 'b', 'H', [p[0] - t[0] * .6 + u[0] * .2, p[1] + s * .2, p[2] - t[2] * .6 + u[2] * .2]);
      bond('C' + n, 'H' + n + 'a'); bond('C' + n, 'H' + n + 'b');
      var o = [p[0] + u[0] * .45, p[1] + s * .85, p[2] + u[2] * .45];
      add('O' + n, 'O', o); add('HO' + n, 'H', [o[0] + u[0] * .5, o[1] + s * .2, o[2] + u[2] * .5]);
      bond('C' + n, 'O' + n); bond('O' + n, 'HO' + n);
    }
    if (kind === 'glc' || kind === 'glcb') {   // alpha (glc): OH on carbon 1 below the ring; beta (glcb): above
      OH('C1', kind === 'glcb', 1); H('C1', kind !== 'glcb'); OH('C2', false, 2); H('C2', true); OH('C3', true, 3); H('C3', false);
      OH('C4', false, 4); H('C4', true); CH2OH('C5', true, 6); H('C5', false);
    } else {                // beta fructose, the form found in sucrose
      CH2OH('C2', false, 1); OH('C2', true, 2); OH('C3', true, 3); H('C3', false);
      OH('C4', false, 4); H('C4', true); CH2OH('C5', true, 6); H('C5', false);
    }
    Object.keys(A).forEach(function (id) {
      var p = A[id].p; if (flip) p = [-p[0], -p[1], p[2]];
      A[id].p = [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
    });
    var nums = {}; ['1', '2', '3', '4', '5', '6'].forEach(function (n) { if (A[pre + 'C' + n]) nums[pre + 'C' + n] = n; });
    return { atoms: A, bonds: B, nums: nums };
  }
  function merge() {
    var m = { atoms: {}, bonds: [], nums: {}, hi: [] };
    Array.prototype.forEach.call(arguments, function (s) {
      Object.assign(m.atoms, s.atoms); m.bonds = m.bonds.concat(s.bonds); Object.assign(m.nums, s.nums || {});
    });
    return m;
  }
  function only(m, ids) {   // keep just these atoms (ring-only views)
    var keep = {}; ids.forEach(function (i) { keep[i] = 1; });
    Object.keys(m.atoms).forEach(function (i) { if (!keep[i]) delete m.atoms[i]; });
    m.bonds = m.bonds.filter(function (b) { return keep[b[0]] && keep[b[1]]; });
    return m;
  }
  // Join: atom `lost` (an O) and its H leave with the H `lostH` from the other OH; `bridge` O links c1-c2.
  function join(m, c1, lostO, lostH1, bridge, lostH2, c2) {
    var a = m.atoms, p1 = a[c1].p, p2 = a[c2].p;
    var mid = [(p1[0] + p2[0]) / 2, Math.min(p1[1], p2[1]) - 1.0, (p1[2] + p2[2]) / 2];
    a[bridge].p = mid;
    a[lostO].p = [mid[0], mid[1] - 2.0, mid[2] + 1.6];
    a[lostH1].p = [mid[0] - .75, mid[1] - 2.45, mid[2] + 1.6];
    a[lostH2].p = [mid[0] + .75, mid[1] - 2.45, mid[2] + 1.6];
    m.bonds = m.bonds.filter(function (b) { return !(b.indexOf(lostO) >= 0 || b.indexOf(lostH2) >= 0); });
    m.bonds.push([c1, bridge], [lostO, lostH1], [lostO, lostH2]);
    return m;
  }
  function hi(m, ids) { m.hi = ids; return m; }

  var GAP = 3.2, JOIN = 1.7;
  var MODELS = {
    glucose: function () {
      var c = ['gC1', 'gC2', 'gC3', 'gC4', 'gC5', 'gC6'], ring = ['gC1', 'gC2', 'gC3', 'gC4', 'gC5', 'gO5'], c1oh = ['gO1', 'gHO1'];
      function g(k) { return merge(sugar(k || 'glc', 'g', [0, 0, 0])); }
      return [hi(g(), c), only(g(), ring.concat('gC6')), hi(only(g(), ring.concat('gC6', 'gHC1', c1oh)), ['gC1']), g(), hi(g(), c1oh), hi(g('glcb'), c1oh), hi(g(), c1oh)];
    },
    fructose: function () {
      var ringF = ['fC2', 'fC3', 'fC4', 'fC5', 'fO5'];
      var ringG = ['gC1', 'gC2', 'gC3', 'gC4', 'gC5', 'gO5'];
      return [
        hi(merge(sugar('fru', 'f', [0, 0, 0])), ['fC1', 'fC2', 'fC3', 'fC4', 'fC5', 'fC6']),
        only(merge(sugar('fru', 'f', [0, 0, 0])), ringF.concat('fC1', 'fC6')),
        merge(sugar('fru', 'f', [0, 0, 0])),
        merge(sugar('glc', 'g', [-(R6 + 2.6), 0, 0]), sugar('fru', 'f', [R5 + 2.6, 0, 0])),
        hi(merge(sugar('glc', 'g', [-(R6 + 2.6), 0, 0]), sugar('fru', 'f', [R5 + 2.6, 0, 0])), ringG.concat(ringF))
      ];
    },
    sucrose: function () {
      var fz = -R5 * Math.sin(-18 * D2R);            // line fructose carbon 2 up with glucose carbon 1
      var fc = R5 * Math.cos(18 * D2R);              // fructose carbon 2 sits this far from its ring centre
      function pair(gap) { return merge(sugar('glc', 'g', [-(gap / 2 + R6), 0, 0]), sugar('fru', 'f', [gap / 2 + fc, 0, fz], true)); }
      function apart() { return pair(GAP); }
      function joined() { return join(pair(JOIN), 'gC1', 'gO1', 'gHO1', 'fO2', 'fHO2', 'fC2'); }
      var w = ['gO1', 'gHO1', 'fHO2'];
      return [
        apart(),
        hi(apart(), w),
        hi(joined(), ['gC1', 'fO2', 'fC2']),
        hi(joined(), w),
        hi(apart(), w)
      ];
    },
    maltose: function () {
      function apart() { return merge(sugar('glc', 'a', [-(R6 + GAP / 2), 0, 0]), sugar('glc', 'b', [R6 + GAP / 2, 0, 0])); }
      function joined() {
        var m = merge(sugar('glc', 'a', [-(R6 + JOIN / 2), 0, 0]), sugar('glc', 'b', [R6 + JOIN / 2, 0, 0]));
        return join(m, 'aC1', 'aO1', 'aHO1', 'bO4', 'bHO4', 'bC4');
      }
      var w = ['aO1', 'aHO1', 'bHO4'];
      return [
        hi(apart(), ['aO1', 'aHO1', 'bO1', 'bHO1']),
        hi(apart(), w),
        hi(joined(), ['aC1', 'bO4', 'bC4'])
      ];
    }
  };

  Object.assign(MODELS, window.SB_MODELS);

  // ---- rendering ----
  function words(text, color) {   // a label with words (states with tags)
    var c = document.createElement('canvas'), g = c.getContext('2d'), F = 'bold 40px system-ui,sans-serif'; g.font = F;
    var w = c.width = Math.ceil(g.measureText(text).width) + 36; c.height = 60; g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, 60); g.strokeStyle = color || '#006836'; g.lineWidth = color ? 9 : 6; g.strokeRect(3, 3, w - 6, 54);
    g.fillStyle = color || '#000'; g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 32);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.userData.ratio = w / 60; s.renderOrder = 12; return s;
  }
  function label(text, bg, fg) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    g.fillStyle = bg || 'rgba(255,209,0,.95)'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
    g.fillStyle = fg || '#212721'; g.font = 'bold 36px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 34);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.scale.set(.5, .5, .5); s.renderOrder = 10; return s;
  }

  // ---- glucose only: count by position, show the ring plane, break and re-make bonds on carbon 1 ----
  var COUNT = [
    'Carbons are labeled by position. Find the oxygen (O) in the ring.',
    '1: the first carbon clockwise from the oxygen.',
    '2: the next carbon, going clockwise.',
    '3: the next carbon.',
    '4: the next carbon.',
    '5: the last carbon in the ring. The oxygen gets no number.',
    '6: not in the ring. It is attached to carbon 5.'
  ];
  function glucoseExtras(root, view, group) {
    view.style.position = 'relative';
    var UP = '#6a1b9a', DOWN = '#b34700';   // above = purple, below = orange: label and arrow match
    function tag(text, edge, color) {
      var d = document.createElement('div'); d.className = 'sb-side'; d.textContent = text;
      d.style.cssText = 'position:absolute;left:10px;' + edge + ':8px;font-weight:700;color:' + color + ';background:#fff;border:3px solid ' + color + ';border-radius:8px;padding:2px 10px;pointer-events:none';
      view.appendChild(d); return d;
    }
    var above = tag('↑ Above the ring', 'top', UP), below = tag('↓ Below the ring', 'bottom', DOWN);
    function arrow(dir, color) {   // stands on the plane and points out of it
      var a = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.3, 14), m); shaft.position.y = dir * .65;
      var head = new THREE.Mesh(new THREE.ConeGeometry(.36, .6, 20), m); head.position.y = dir * 1.6; if (dir < 0) head.rotation.x = Math.PI;
      a.add(shaft); a.add(head); return a;
    }
    var arrows = new THREE.Group(); arrows.add(arrow(1, UP)); arrows.add(arrow(-1, DOWN)); group.add(arrows);
    var plane = new THREE.Mesh(new THREE.CircleGeometry(R6 + 1.5, 48), new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false }));
    plane.rotation.x = -Math.PI / 2; group.add(plane);
    var oxy = label('O'); group.add(oxy);
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0 0';
    var say = document.createElement('p'); say.className = 'sb-say'; say.setAttribute('aria-live', 'polite'); say.style.cssText = 'margin:0;flex:1 1 240px;font-weight:700';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'sb-again'; again.style.cssText = 'min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #006836;background:#fff;color:#006836;font:inherit;font-weight:700;cursor:pointer';
    row.appendChild(say); row.appendChild(again); view.parentNode.insertBefore(row, view.nextSibling);
    function halo(color) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: .6, depthWrite: false }); }
    var glowUp = halo(UP), glowDown = halo(DOWN);
    return { up: UP, down: DOWN, glowUp: glowUp, glowDown: glowDown, above: above, below: below, arrows: arrows, plane: plane, oxy: oxy, row: row, say: say, again: again,
      text: function (t) { if (say.textContent !== t) say.textContent = t; } };
  }
  function mix(a, b, k) { k = Math.max(0, Math.min(1, k)); return new THREE.Vector3().lerpVectors(a, b, k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); }

  // ---- fructose only: make the ring size impossible to miss (seen from above, ring filled, big number inside) ----
  var FRU_RING = ['fO5', 'fC2', 'fC3', 'fC4', 'fC5'], GLC_RING = ['gO5', 'gC1', 'gC2', 'gC3', 'gC4', 'gC5'];
  var RINGS = { 1: [FRU_RING], 3: [GLC_RING, FRU_RING], 4: [GLC_RING, FRU_RING] };   // view number (from 0) -> rings to mark
  var RING_SAY = ['', '1: the oxygen (O).', '2: a carbon.', '3: a carbon.', '4: a carbon.'];
  function ringMarks(view, group, spheres, sprites, bondGroup, bondMat) {
    var marks = new THREE.Group(); group.add(marks);
    var gold = new THREE.MeshPhongMaterial({ color: 0xe0a000 }), faint = new THREE.MeshPhongMaterial({ color: 0xbdbdbd, transparent: true, opacity: .25 });
    var fill = new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false });
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0 0';
    var say = document.createElement('p'); say.className = 'sb-say'; say.setAttribute('aria-live', 'polite'); say.style.cssText = 'margin:0;flex:1 1 240px;font-weight:700;font-size:1.2rem';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'sb-again'; again.textContent = 'Count again';
    again.style.cssText = 'min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #006836;background:#fff;color:#006836;font:inherit;font-weight:700;cursor:pointer';
    row.appendChild(say); row.appendChild(again); view.parentNode.insertBefore(row, view.nextSibling); row.style.display = 'none';
    var cur = -1, t0 = 0, drawn = '';
    again.addEventListener('click', function () { t0 = performance.now() - 700; });
    function fade(keep) {
      Object.keys(spheres).forEach(function (id) {
        var m = spheres[id].material, o = !keep || keep[id] ? 1 : .25;
        if (m.opacity !== o) { m.transparent = o < 1; m.opacity = o; m.needsUpdate = true; }
      });
    }
    function clear() { while (marks.children.length) { var c = marks.children.pop(); if (c.geometry) c.geometry.dispose(); } drawn = ''; }
    function draw(rings, n) {   // n: how many atoms of the single ring have been counted
      clear();
      rings.forEach(function (ids) {
        var pts = ids.map(function (id) { return spheres[id].position; }), mid = new THREE.Vector3();
        pts.forEach(function (p) { mid.addScaledVector(p, 1 / pts.length); });
        var full = rings.length > 1 || n >= ids.length;
        if (full) {
          var v = [];
          pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length]; v.push(mid.x, mid.y, mid.z, p.x, p.y, p.z, q.x, q.y, q.z); });
          var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
          marks.add(new THREE.Mesh(g, fill));
          var big = label(String(ids.length), '#006836', '#fff'); big.scale.set(1.5, 1.5, 1.5); big.position.copy(mid); marks.add(big);
        } else {
          for (var i = 0; i < n; i++) {
            var s = label(String(i + 1), '#006836', '#fff'); s.scale.set(.75, .75, .75); s.position.copy(spheres[ids[i]].position); marks.add(s);
          }
        }
      });
    }
    return {
      show: function (i) { cur = RINGS[i] ? i : -1; t0 = performance.now(); clear(); row.style.display = cur < 0 ? 'none' : 'flex'; again.hidden = cur !== 1; say.textContent = ''; if (cur < 0) fade(null); },
      frame: function (now) {
        if (cur < 0) return;
        var rings = RINGS[cur], keep = {}, key;
        rings.forEach(function (r) { r.forEach(function (id) { keep[id] = 1; }); });
        fade(keep);
        var n = cur === 1 ? Math.max(0, Math.min(5, Math.floor((now - t0 - 700) / 1100))) : 9;
        var moving = now - t0 < 900;
        key = cur + ':' + n;
        if (key !== drawn || moving) { draw(rings, n); drawn = key; }
        Object.keys(sprites).forEach(function (id) { sprites[id].visible = cur !== 1 || (n === 5 && (id === 'fC1' || id === 'fC6')); });
        var text = cur !== 1 ? 'Glucose ring: 6 atoms. Fructose ring: 5 atoms.'
          : n < 5 ? (n ? RING_SAY[n] : 'Count the atoms in the ring.') : '5 atoms make the ring: 4 carbons and 1 oxygen. Carbons 1 and 6 are outside it.';
        if (say.textContent !== text) say.textContent = text;
        bondGroup.children.forEach(function (c) { var inRing = rings.some(function (r) { return r.indexOf(c.userData.a) >= 0 && r.indexOf(c.userData.b) >= 0; });
          c.material = inRing ? gold : faint; c.scale.x = c.scale.z = inRing ? 2 : 1; });
      },
      off: function () { bondGroup.children.forEach(function (c) { c.material = bondMat; c.scale.x = c.scale.z = 1; }); },
      on: function () { return cur >= 0; }
    };
  }

  function start(root) {
    var states = MODELS[root.dataset.model]();
    var caps = root.querySelectorAll('.sb-steps > li');
    var view = root.querySelector('.sb-view');
    var count = root.querySelector('.sb-count'), prev = root.querySelector('.sb-prev'), next = root.querySelector('.sb-next'), spin = root.querySelector('.sb-spin');
    if (caps.length !== states.length) console.warn('sugar-builder: ' + caps.length + ' captions, ' + states.length + ' states');
    root.classList.add('sb-on'); prev.textContent = '← Previous view'; next.textContent = 'Next view →';   // the page has its own Next (shared/hub-steps.js): it says which step comes next

    var nudge = /\/03_Carbohydrates\//.test(location.pathname), seenAll = false;   // Next view moves until the last view has been seen (Lab 3 for now)
    var scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee);
    var camera = new THREE.PerspectiveCamera(40, 1, .1, 200); camera.position.set(0, 0, 20);
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    view.appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight(0xffffff, .65));
    var dl = new THREE.DirectionalLight(0xffffff, .7); dl.position.set(4, 8, 6); scene.add(dl);
    var group = new THREE.Group(); scene.add(group); group.rotation.x = root.dataset.tilt ? +root.dataset.tilt : .35;   // data-tilt: look down on the ring more

    var tagGroup = new THREE.Group(); group.add(tagGroup);
    if (root.dataset.turn) group.rotation.y = +root.dataset.turn;
    var spheres = {}, sprites = {}, bondGroup = new THREE.Group(); group.add(bondGroup);
    var bondMat = new THREE.MeshPhongMaterial({ color: 0xbdbdbd });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: .45, depthWrite: false });
    function reach(st) {   // widest horizontal reach (any turn) and tallest reach of one step
      var hr = 0, vr = 0;
      Object.keys(st.atoms).forEach(function (id) { var p = st.atoms[id].p; hr = Math.max(hr, Math.hypot(p[0], p[2])); vr = Math.max(vr, Math.abs(p[1])); });
      return [Math.max(hr, 2.6) + .45, Math.max(vr, 1.6) + .45];
    }
    var camFrom = 20, camTo = 20, pluck = false;
    var wide = 0, wideTo = 0;   // still models: step back when the student turns them
    function tagPx() { return view.clientWidth < 420 ? 20 : 26; }   // height of a word label on the screen
    // labels that belong to a part (tag.on = its atoms): they stay beside the model, at the height of their part, with a line to it. They never turn with the model.
    function parts(i) { return (states[i].tags || []).filter(function (t) { return t.on; }); }
    function round(i) { return Math.max.apply(null, Object.keys(states[i].atoms).map(function (id) { var a = states[i].atoms[id]; return Math.hypot(a.p[0], a.p[2]) + SIZES[a.t] + .1; })); }
    function perPx(d) { return 2 * d * Math.tan(camera.fov * D2R / 2) / Math.max(view.clientHeight, 1); }
    function partDist(i) {   // room for the model at any turn, a gap and the widest label
      var tv = Math.tan(camera.fov * D2R / 2), r = round(i), L = Math.max.apply(null, parts(i).map(function (t) { return t.ratio = t.ratio || words(t.t).userData.ratio; })) * tagPx();
      return Math.max((r + .5) / (tv * camera.aspect * .97 - tv * L / Math.max(view.clientHeight, 1)), (reach(states[i])[1] + .5) / tv + r * .5);
    }
    var marks = [];
    function markParts(st) {
      marks.forEach(function (m) { scene.remove(m.s); scene.remove(m.l); m.l.geometry.dispose(); }); marks = [];
      parts(cur).forEach(function (t) { var m = { t: t, s: words(t.t, t.c), l: new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(t.c || '#006836') })) }; scene.add(m.s); scene.add(m.l); marks.push(m); });
      (st.zones || []).forEach(function (z) { var mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(z[1]), transparent: true, opacity: .35, depthWrite: false }); z[0].forEach(function (id) { if (spheres[id]) { spheres[id].userData.glow.material = mat; spheres[id].userData.glow.visible = true; } }); });
    }
    function placeParts() {
      if (!marks.length) { group.position.x = 0; return; }
      var d = camera.position.z, k = perPx(d), h = k * tagPx(), r = round(cur), half = d * Math.tan(camera.fov * D2R / 2) * camera.aspect, L = Math.max.apply(null, marks.map(function (m) { return m.s.userData.ratio; })) * h, all = 2 * r + .8 + L;
      group.position.x = -all / 2 + r; group.updateMatrixWorld(true);
      var list = marks.map(function (m) { var c = new THREE.Vector3(), far = -1e9, v = new THREE.Vector3(), n = 0; m.t.on.forEach(function (id) { if (!spheres[id]) return; spheres[id].getWorldPosition(v); c.add(v); n++; if (v.x > far) far = v.x; }); c.multiplyScalar(1 / Math.max(n, 1)); return { m: m, y: c.y, x: far, py: c.y }; }).sort(function (a, b) { return b.y - a.y; });
      list.forEach(function (q, i) { if (i && list[i - 1].y - q.y < h * 1.4) q.y = list[i - 1].y - h * 1.4; });
      list.forEach(function (q) {
        var w = q.m.s.userData.ratio * h, x0 = all / 2 - L, th = 2.5 * k; q.m.s.scale.set(w, h, 1); q.m.s.position.set(x0 + w / 2, q.y, 0);
        var a = Math.min(q.x + .3, x0 - .15), dx = x0 - a, dy = q.y - q.py, len = Math.hypot(dx, dy); q.m.l.scale.set(len, th, th); q.m.l.position.set(a + dx / 2, q.py + dy / 2, 0); q.m.l.rotation.z = Math.atan2(dy, dx);
      });
    }
    function snug(i) {   // still models: the closest the camera can stand with every atom and label in view
      var q = new THREE.Quaternion().setFromEuler(new THREE.Euler(+root.dataset.tilt || .35, +root.dataset.turn || 0, 0)), tv = Math.tan(camera.fov * D2R / 2) * .95, th = tv * camera.aspect, d = 6, h = tagPx();
      function need(p, r, px, py) { var v = new THREE.Vector3(p[0], p[1], p[2]).applyQuaternion(q); d = Math.max(d, (Math.abs(v.x) + r) / (th * (1 - px)) + v.z, (Math.abs(v.y) + r) / (tv * (1 - py)) + v.z); }   // px, py: share of the half picture a label needs
      Object.keys(states[i].atoms).forEach(function (id) { need(states[i].atoms[id].p, Math.max(.55, SIZES[states[i].atoms[id].t] + .2), 0, 0); });
      (states[i].tags || []).forEach(function (t) { if (!t.on) need(t.p, 0, Math.min(.7, 1.1 * h * words(t.t).userData.ratio / Math.max(view.clientWidth, 1)), h / Math.max(view.clientHeight, 1)); });
      return d;
    }
    function distFor(i) {
      if (parts(i).length) return partDist(i);
      if (root.dataset.still) return snug(i);
      var r = reach(states[i]), v = camera.fov * D2R, hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
      return (G && i > 1 ? .82 : 1) * Math.max(r[0] / Math.tan(hf / 2), (r[1] + r[0] * .35) / Math.tan(v / 2)) + r[0] * .3 + (G && i > 3 ? 1.5 : 0);   // glucose: closer, with room to pull groups off carbon 1
    }
    function fit() {
      var w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;   // its card is not on screen
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      if (cur >= 0) { camFrom = camTo = distFor(cur); camera.position.set(0, 0, camTo); }
    }
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(view);

    var G = root.dataset.model === 'glucose', x = G ? glucoseExtras(root, view, group) : null;
    var R = root.dataset.model === 'fructose' ? ringMarks(view, group, spheres, sprites, bondGroup, bondMat) : null;
    var beta = 5;   // glucose step with the beta form
    var ATTACH = 2, joined = '', rebond = false;   // glucose: the view where H and OH go onto carbon 1 of the bare ring
    var cur = -1, from = {}, to = {}, t0 = 0, DUR = 700, turnFrom = null, turnTo = null, done = false;
    function show(i) {
      var was = cur;
      cur = Math.max(0, Math.min(states.length - 1, i));
      root.dataset.view = cur;
      pluck = G && was >= 0 && (was === beta) !== (cur === beta);   // carbon 1 changes form
      DUR = pluck ? 3600 : G ? 1200 : 700; done = false;
      var s = states[cur];
      Array.prototype.forEach.call(caps, function (li, k) { li.hidden = k !== cur; });
      var tag = caps[cur] && caps[cur].getAttribute('data-tag');   // optional label, e.g. alpha (α)
      count.textContent = 'View ' + (cur + 1) + ' of ' + states.length;
      if (tag) { var tg = document.createElement('span'); tg.className = 'sb-tag'; tg.textContent = tag; count.appendChild(tg); }
      prev.disabled = cur === 0; next.disabled = cur === states.length - 1;
      if (cur === states.length - 1) seenAll = true;
      next.classList.toggle('sb-nudge', nudge && !seenAll);
      from = {}; to = {};
      Object.keys(spheres).forEach(function (id) {
        if (!s.atoms[id]) { group.remove(spheres[id]); delete spheres[id]; if (sprites[id]) { group.remove(sprites[id]); delete sprites[id]; } }
      });
      Object.keys(s.atoms).forEach(function (id) {
        var a = s.atoms[id];
        if (!spheres[id]) {
          var m = new THREE.Mesh(new THREE.SphereGeometry(SIZES[a.t], 24, 16), new THREE.MeshPhongMaterial({ color: COLORS[a.t], shininess: 60 }));
          m.position.set(a.p[0], a.p[1], a.p[2]); group.add(m); spheres[id] = m;
          var glow = new THREE.Mesh(new THREE.SphereGeometry(SIZES[a.t] + .2, 20, 14), glowMat); glow.visible = false; m.add(glow); m.userData.glow = glow;
        }
        if (s.nums[id] && !sprites[id]) { sprites[id] = label(s.nums[id]); group.add(sprites[id]); }
        from[id] = spheres[id].position.clone(); to[id] = new THREE.Vector3(a.p[0], a.p[1], a.p[2]);
        spheres[id].userData.glow.material = glowMat; spheres[id].userData.glow.visible = (s.hi || []).indexOf(id) >= 0;
      });
      Object.keys(sprites).forEach(function (id) { if (!s.nums[id]) { group.remove(sprites[id]); delete sprites[id]; } });
      camFrom = camera.position.z; camTo = distFor(cur);
      while (tagGroup.children.length) tagGroup.remove(tagGroup.children[0]);
      markParts(s);
      (s.tags || []).forEach(function (t) { if (t.on) return; var w = words(t.t), k = camTo * .728 / Math.max(view.clientHeight, 1) * tagPx(); w.scale.set(k * w.userData.ratio, k, 1); w.position.set(t.p[0], t.p[1], t.p[2]); tagGroup.add(w); });   // same height on the screen at any zoom
      t0 = performance.now();
      if (G) { view3(was); x.arrows.children[0].visible = x.arrows.children[1].visible = true; }
      if (R) {
        var had = R.on(); R.show(cur);
        if (R.on() || had) {   // ring views are seen from above and hold still
          var tau = Math.PI * 2; turnFrom = [group.rotation.x, group.rotation.y];
          turnTo = [R.on() ? Math.PI / 2 : .35, Math.round(group.rotation.y / tau) * tau];
          setSpin(!R.on()); if (!R.on()) R.off();
        }
      }
      root.dispatchEvent(new Event('sbview'));
    }
    function setSpin(on) { auto = on; if (on && root.dataset.still) wideTo = 1; spin.textContent = on ? 'Stop turning' : 'Turn the model'; spin.setAttribute('aria-pressed', String(on)); }
    function view3(was) {   // glucose: where each step looks from, and what it shows
      var tau = Math.PI * 2, y = Math.round(group.rotation.y / tau) * tau;
      joined = '';
      var tilt = cur === 1 ? Math.PI / 2 : cur === 0 ? +root.dataset.tilt || .35 : .28;   // step 2 from the top, then from the side
      turnFrom = [group.rotation.x, group.rotation.y]; turnTo = [tilt, cur === 0 ? group.rotation.y : y];
      if (was < 0) group.rotation.set(turnTo[0], turnTo[1], 0), turnFrom = turnTo;
      setSpin(cur === 0 || cur === 3);
      x.plane.visible = x.arrows.visible = cur > 1; x.above.hidden = x.below.hidden = cur < 3; x.oxy.visible = cur === 1;
      x.row.style.display = cur === 1 || cur === ATTACH || (cur > 3 && (cur !== 4 || was === beta)) ? 'flex' : 'none';
      x.again.textContent = cur === 1 ? 'Count again' : 'Show it again';
      x.text('');
    }
    function drawBonds() {
      while (bondGroup.children.length) { var c = bondGroup.children.pop(); c.geometry.dispose(); }
      var loose = pluck && !done;
      states[cur].bonds.forEach(function (b) {
        if (loose && b[0] === 'gC1' && (b[1] === 'gO1' || b[1] === 'gHC1')) return;   // broken while the groups move
        var A = spheres[b[0]], B = spheres[b[1]]; if (!A || !B || A.userData.away || B.userData.away) return;   // no bond until the atom has arrived
        var d = new THREE.Vector3().subVectors(B.position, A.position), len = d.length();
        var cyl = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, len, 10), bondMat);
        cyl.position.copy(A.position).addScaledVector(d, .5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        cyl.userData = { a: b[0], b: b[1] };
        bondGroup.add(cyl);
        if (b[2] === 2) {   // double bond: two bars side by side
          var off = new THREE.Vector3(-d.y, d.x, 0); if (off.length() < .1) off.set(1, 0, 0); off.setLength(.13);
          var two = cyl.clone(); two.geometry = cyl.geometry.clone(); cyl.position.add(off); two.position.sub(off); bondGroup.add(two);
        }
      });
    }
    var auto = true, drag = null, lastFrame = 0;
    function loop(now) {
      var k = Math.min(1, (now - t0) / DUR), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      Object.keys(to).forEach(function (id) {
        if (!spheres[id]) return;
        if (pluck && (id === 'gO1' || id === 'gHO1' || id === 'gHC1')) {   // pull off, trade places, put back
          var out = new THREE.Vector3(1.5, 0, 0), a = from[id].clone().add(out), b = to[id].clone().add(out);
          if (k < .25) spheres[id].position.copy(mix(from[id], a, k / .25));
          else if (k < .75) {
            var m = (k - .25) / .5; spheres[id].position.copy(mix(a, b, m));
            spheres[id].position.z += (id === 'gHC1' ? -1 : 1) * Math.sin(Math.PI * m) * 1.1;   // pass side by side, not through each other
          } else spheres[id].position.copy(mix(b, to[id], (k - .75) / .25));
        } else spheres[id].position.lerpVectors(from[id], to[id], pluck ? 1 : e);
      });
      camera.position.set(0, 0, (camFrom + (camTo - camFrom) * e) * (pluck && camera.aspect < 1.2 ? 1 + .4 * Math.max(0, Math.min(1, k * 6, (1 - k) * 6)) : 1));   // narrow screen: step back for the move
      if (root.dataset.still) {
        wide += (wideTo - wide) * .12; var rr = reach(states[cur]);
        if (wide > .01 && !marks.length) camera.position.z += wide * Math.max(0, rr[0] / (Math.tan(camera.fov * D2R / 2) * camera.aspect) + rr[0] * .5 - camera.position.z);
      }
      if ((G || R) && turnTo && !drag && k <= 1 && !done) {
        group.rotation.x = turnFrom[0] + (turnTo[0] - turnFrom[0]) * Math.min(1, k * (pluck ? 4 : 1));
        if (!auto) group.rotation.y = turnFrom[1] + (turnTo[1] - turnFrom[1]) * Math.min(1, k * (pluck ? 4 : 1));
      }
      var front = new THREE.Vector3(0, .05, .45).applyQuaternion(group.quaternion.clone().invert());   // keep numbers on the near side
      Object.keys(sprites).forEach(function (id) { sprites[id].position.copy(spheres[id].position).add(front); });
      if (G) glucoseFrame(now, k, front);
      var redraw = !done || !lastFrame || rebond; rebond = false;
      if (k >= 1) done = true;
      if (redraw) drawBonds();
      if (R) R.frame(now);
      lastFrame = now;
      if (auto && !drag) group.rotation.y += .004;
      placeParts();
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    function glucoseFrame(now, k, front) {
      // the OH on carbon 1 pulses in the colour of the side it is on: orange below (alpha), purple above (beta)
      var beat = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? .5 : (1 + Math.sin(now / 1000 * Math.PI * 2 / 1.1)) / 2;
      ['gO1', 'gHO1'].forEach(function (id) {
        if (!spheres[id]) return;
        var glow = spheres[id].userData.glow, on = cur > 3;
        glow.material = !on ? glowMat : spheres[id].position.y > 0 ? x.glowUp : x.glowDown;
        glow.scale.setScalar(on ? 1 + .45 * beat : 1);
      });
      x.glowUp.opacity = x.glowDown.opacity = .35 + .45 * beat;
      count.querySelectorAll('.sb-tag').forEach(function (t) { t.style.color = cur === beta ? x.up : x.down; });
      attach(now);
      var turn = group.rotation.y, R = Math.min(R6 + 1.3, camera.position.z * Math.tan(camera.fov * D2R / 2) * camera.aspect - .45);   // narrow screen: keep the arrows in the picture   // the arrows stay at the left edge of the plane while the model turns
      x.arrows.position.set(-R * Math.cos(turn), 0, -R * Math.sin(turn));
      if (spheres.gO5) x.oxy.position.copy(spheres.gO5.position).add(front);
      if (cur === 1) {   // number one carbon at a time
        var n = Math.max(0, Math.min(6, Math.floor((now - t0 - DUR) / 1400)));
        for (var c = 1; c <= 6; c++) {
          if (sprites['gC' + c]) sprites['gC' + c].visible = c <= n;
          if (spheres['gC' + c]) spheres['gC' + c].userData.glow.visible = c === n;
        }
        x.text(COUNT[n]);
      } else {
        Object.keys(sprites).forEach(function (id) { sprites[id].visible = true; });
        if (pluck) x.text(k < .25 ? 'Break the two bonds on carbon 1.' : k < .75 ? 'Trade places: H and OH swap.' : k < 1 ? 'Make two new bonds.' :
          'A group cannot just rotate from below to above. Bonds must break and re-form.');
      }
    }
    function attach(now) {   // bare ring first; then the H comes down from above and the OH comes up from below
      var here = cur === ATTACH, ms = here ? now - t0 : 1e9, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var H = 2600, OH = 5800, FLY = 1600, state = '';
      [['gHC1', H, 1], ['gO1', OH, -1], ['gHO1', OH, -1]].forEach(function (a) {
        var m = spheres[a[0]]; if (!m) return;
        var p = still ? (ms >= a[1] ? 1 : 0) : Math.max(0, Math.min(1, (ms - a[1]) / FLY));
        m.visible = ms >= a[1]; m.userData.away = p < 1; state += p < 1 ? '0' : '1';
        if (here && p < 1) m.position.y += a[2] * 1.8 * (1 - p) * (1 - p);
      });
      if (state !== joined) { joined = state; rebond = true; }
      if (!here) return;
      x.above.hidden = ms < H; x.below.hidden = ms < OH;
      x.arrows.children[0].visible = ms >= H; x.arrows.children[1].visible = ms >= OH;
      x.text(ms < H ? 'The bare ring. It lies flat: it has a side above and a side below.' : ms < OH ? 'On carbon 1, attach an H above the ring.' :
        ms < OH + FLY ? 'Now attach the OH (hydroxyl group) below the ring.' : 'Carbon 1: H above the ring, OH below. Next view: the whole molecule.');
    }
    x && x.again.addEventListener('click', function () {
      if (cur === 1) { t0 = performance.now() - DUR; return; }
      if (cur === ATTACH) { t0 = performance.now(); done = false; return; }
      var i = cur; show(i === beta ? 4 : beta); done = true; pluck = false;   // jump to the other form, then animate back
      Object.keys(to).forEach(function (id) { if (spheres[id]) spheres[id].position.copy(to[id]); });
      show(i);
    });
    var el = renderer.domElement; el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (root.dataset.still) wideTo = 1;
      group.rotation.y += (e.clientX - drag.x) * .01; group.rotation.x = Math.max(-1.4, Math.min(1.4, group.rotation.x + (e.clientY - drag.y) * .01));
      drag = { x: e.clientX, y: e.clientY };
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { drag = null; }); });
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    spin.addEventListener('click', function () { setSpin(!auto); });
    fit(); show(0); lastFrame = 0; if (root.dataset.still) setSpin(false);   // long molecules start facing the reader
    requestAnimationFrame(loop);
    root.sbShow = show; root.sbParts = function () { return marks.map(function (m) { return { t: m.t.t, y: m.s.position.y, x: m.s.position.x, w: m.s.scale.x, model: group.position.x + round(cur) }; }); };   // for the tests
  }
  function boot() { document.querySelectorAll('.sb[data-model]').forEach(start); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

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
      return [hi(g(), c), only(g(), ring), g(), hi(g(), c1oh), hi(g('glcb'), c1oh), hi(g(), c1oh)];
    },
    fructose: function () {
      var ringF = ['fC2', 'fC3', 'fC4', 'fC5', 'fO5'];
      var ringG = ['gC1', 'gC2', 'gC3', 'gC4', 'gC5', 'gO5'];
      return [
        hi(merge(sugar('fru', 'f', [0, 0, 0])), ['fC1', 'fC2', 'fC3', 'fC4', 'fC5', 'fC6']),
        only(merge(sugar('fru', 'f', [0, 0, 0])), ringF),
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

  // ---- rendering ----
  function label(text) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(255,209,0,.95)'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
    g.fillStyle = '#212721'; g.font = 'bold 36px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 34);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.scale.set(.5, .5, .5); s.renderOrder = 10; return s;
  }

  function start(root) {
    var states = MODELS[root.dataset.model]();
    var caps = root.querySelectorAll('.sb-steps > li');
    var view = root.querySelector('.sb-view');
    var count = root.querySelector('.sb-count'), prev = root.querySelector('.sb-prev'), next = root.querySelector('.sb-next'), spin = root.querySelector('.sb-spin');
    if (caps.length !== states.length) console.warn('sugar-builder: ' + caps.length + ' captions, ' + states.length + ' states');
    root.classList.add('sb-on');

    var scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee);
    var camera = new THREE.PerspectiveCamera(40, 1, .1, 200); camera.position.set(0, 0, 20);
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    view.appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight(0xffffff, .65));
    var dl = new THREE.DirectionalLight(0xffffff, .7); dl.position.set(4, 8, 6); scene.add(dl);
    var group = new THREE.Group(); scene.add(group); group.rotation.x = root.dataset.tilt ? +root.dataset.tilt : .35;   // data-tilt: look down on the ring more

    var spheres = {}, sprites = {}, bondGroup = new THREE.Group(); group.add(bondGroup);
    var bondMat = new THREE.MeshPhongMaterial({ color: 0xbdbdbd });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: .45, depthWrite: false });
    function reach(st) {   // widest horizontal reach (any turn) and tallest reach of one step
      var hr = 0, vr = 0;
      Object.keys(st.atoms).forEach(function (id) { var p = st.atoms[id].p; hr = Math.max(hr, Math.hypot(p[0], p[2])); vr = Math.max(vr, Math.abs(p[1])); });
      return [Math.max(hr, 2.6) + .45, Math.max(vr, 1.6) + .45];
    }
    var camFrom = 20, camTo = 20;
    function distFor(i) {
      var r = reach(states[i]), v = camera.fov * D2R, hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
      return Math.max(r[0] / Math.tan(hf / 2), (r[1] + r[0] * .35) / Math.tan(v / 2)) + r[0] * .3;
    }
    function fit() {
      var w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      if (cur >= 0) { camFrom = camTo = distFor(cur); camera.position.set(0, 0, camTo); }
    }
    window.addEventListener('resize', fit);

    var cur = -1, from = {}, to = {}, t0 = 0, DUR = 700;
    function show(i) {
      cur = Math.max(0, Math.min(states.length - 1, i));
      var s = states[cur];
      Array.prototype.forEach.call(caps, function (li, k) { li.hidden = k !== cur; });
      var tag = caps[cur] && caps[cur].getAttribute('data-tag');   // optional label, e.g. alpha (α)
      count.textContent = 'Step ' + (cur + 1) + ' of ' + states.length;
      if (tag) { var tg = document.createElement('span'); tg.className = 'sb-tag'; tg.textContent = tag; count.appendChild(tg); }
      prev.disabled = cur === 0; next.disabled = cur === states.length - 1;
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
        spheres[id].userData.glow.visible = (s.hi || []).indexOf(id) >= 0;
      });
      Object.keys(sprites).forEach(function (id) { if (!s.nums[id]) { group.remove(sprites[id]); delete sprites[id]; } });
      camFrom = camera.position.z; camTo = distFor(cur);
      t0 = performance.now();
    }
    function drawBonds() {
      while (bondGroup.children.length) { var c = bondGroup.children.pop(); c.geometry.dispose(); }
      states[cur].bonds.forEach(function (b) {
        var A = spheres[b[0]], B = spheres[b[1]]; if (!A || !B) return;
        var d = new THREE.Vector3().subVectors(B.position, A.position), len = d.length();
        var cyl = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, len, 10), bondMat);
        cyl.position.copy(A.position).addScaledVector(d, .5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        bondGroup.add(cyl);
      });
    }
    var auto = true, drag = null, lastFrame = 0;
    function loop(now) {
      var k = Math.min(1, (now - t0) / DUR), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      Object.keys(to).forEach(function (id) { if (spheres[id]) spheres[id].position.lerpVectors(from[id], to[id], e); });
      camera.position.set(0, 0, camFrom + (camTo - camFrom) * e);
      Object.keys(sprites).forEach(function (id) { sprites[id].position.copy(spheres[id].position).add(new THREE.Vector3(0, .05, .45)); });
      if (k < 1 || !lastFrame) drawBonds();
      lastFrame = now;
      if (auto && !drag) group.rotation.y += .004;
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    var el = renderer.domElement; el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      group.rotation.y += (e.clientX - drag.x) * .01; group.rotation.x = Math.max(-1.4, Math.min(1.4, group.rotation.x + (e.clientY - drag.y) * .01));
      drag = { x: e.clientX, y: e.clientY };
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { drag = null; }); });
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    spin.addEventListener('click', function () { auto = !auto; spin.textContent = auto ? 'Stop turning' : 'Turn the model'; spin.setAttribute('aria-pressed', String(auto)); });
    fit(); show(0); lastFrame = 0; requestAnimationFrame(loop);
    root.sbShow = show;
  }
  function boot() { document.querySelectorAll('.sb[data-model]').forEach(start); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

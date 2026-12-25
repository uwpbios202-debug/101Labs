/* Lab 6 models. Each one is the make(box, saved, b) of a kit item { type: 'model' }: it returns { data(), check() }.
 * Drawings and numbers come from D6 in manual6.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function on(box, sel, fn, ev) { [].forEach.call(box.querySelectorAll(sel), function (e) { e['on' + (ev || 'click')] = function (x) { fn(e, x); }; }); }
// keeps the half-done model of this item, so a reload does not lose it
function keep(b, id, d) { if (!b || !b.S || !id) return; var S = b.S(); if (!S) return; S.v = S.v || {}; S.v[id] = d; if (b.save) b.save(); }

// Enter in the number box = the Check button of the kit
function enter(box) { box.querySelector('input.l6-n').onkeydown = function (e) { if (e.key !== 'Enter') return; e.preventDefault(); var li = box.closest('.now') || document, g = li.querySelector('[data-model]'); if (g) g.click(); }; }

// ---- count the oxygens (6-2) ----
function oxygens(which, id) {
  return function (box, saved, b) {
    var m = D6.mol[which], up = m.t === 'OH' && (box.clientWidth || innerWidth) < 480; if (up) m = D6.upright(m); var d = obj(saved), tapped = Array.isArray(d.o) ? d.o.slice() : [], n = d.n === undefined ? '' : String(d.n), say = '';
    function draw() {
      var r = m.s * .82, h = '<path d="' + m.path + '" stroke="#000" stroke-width="2.6" fill="none"/>';
      m.n.forEach(function (x, i) { h += '<g data-x="' + x[0] + '"><circle cx="' + x[1][0] + '" cy="' + x[1][1] + '" r="14" fill="#fff"/><text x="' + x[1][0] + '" y="' + (x[1][1] + 7) + '" text-anchor="middle" font-size="20" font-family="Segoe UI,Arial">' + x[0] + '</text></g>'; });
      m.o.forEach(function (o, i) { var y = tapped.indexOf(i) > -1, near = 1e9, c; m.o.forEach(function (q, j) { if (j !== i) near = Math.min(near, Math.hypot(q[0] - o[0], q[1] - o[1]) / 2); }); c = Math.min(m.hit, near); h += '<g data-o="' + i + '" role="button" tabindex="0" aria-pressed="' + y + '" aria-label="' + (m.t === 'OH' ? 'OH group ' : 'Oxygen ') + (i + 1) + '"><circle class="hit" cx="' + o[0] + '" cy="' + o[1] + '" r="' + c + '" fill="transparent"/><circle class="dot0" cx="' + o[0] + '" cy="' + o[1] + '" r="' + r + '" fill="' + (y ? '#a4243b' : '#fff') + '"' + (y ? ' stroke="#000" stroke-width="3"' : '') + '/><text x="' + o[0] + '" y="' + (o[1] + m.s * .36) + '" text-anchor="middle" font-size="' + m.s + '" font-weight="700" font-family="Segoe UI,Arial" fill="' + (y ? '#fff' : '#000') + '">' + (o[2] || m.t) + '</text></g>'; });
      box.innerHTML = '<div class="l6-mol ' + (up ? 'tall' : m.t === 'OH' ? 'wide' : '') + '"><div class="l6-molpic"><svg viewBox="' + m.box.join(' ') + '" role="group" aria-label="Structure of ' + m.name + '. Tap each oxygen.">' + h + '</svg><p class="l6-cap">Drawing of ' + m.name + '</p></div><div><p>Tap each oxygen (O). You marked <b>' + tapped.length + '</b>.' + (m.t === 'OH' && m.o.length ? ' Each OH (or HO) holds one oxygen.' : '') + '</p><p role="status">' + say + '</p><label class="t" for="' + id + '_n">How many oxygens are in ' + m.name + '?</label><input class="line l6-n" id="' + id + '_n" inputmode="numeric" autocomplete="off" value="' + esc(n) + '"></div></div>';
      box.querySelector('input').oninput = function () { n = this.value; keep(b, id, data()); }; enter(box);
      var sv = box.querySelector('svg');
      sv.onclick = function (e) {
        var g = e.target.closest('[data-o]'), i = g ? +g.getAttribute('data-o') : -1, x = e.target.closest('[data-x]');
        if (i < 0 && !x) { var q = sv.createSVGPoint(), best = 1e9, k; q.x = e.clientX; q.y = e.clientY; q = q.matrixTransform(sv.getScreenCTM().inverse()); m.o.forEach(function (o, j) { k = Math.hypot(o[0] - q.x, o[1] - q.y); if (k < best) { best = k; i = j; } }); if (best * sv.getScreenCTM().a > 24) i = -1; }
        if (i > -1) tap(i); else { say = x ? 'That one is ' + (x.getAttribute('data-x') === 'Mg' ? 'magnesium (Mg)' : 'nitrogen (N)') + ', not oxygen.' : ''; draw(); }
      };
      on(box, '[data-o]', function (g, e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var i = +g.getAttribute('data-o'); tap(i); box.querySelector('[data-o="' + i + '"]').focus(); } }, 'keydown');
    }
    function tap(i) { var k = tapped.indexOf(i); if (k < 0) tapped.push(i); else tapped.splice(k, 1); say = ''; draw(); keep(b, id, data()); }
    function data() { return { o: tapped, n: n }; }
    draw();
    return { data: data, check: function () {
      var t = n.trim(), left = m.o.length - tapped.length;
      if (!/^\d+$/.test(t)) return { ok: false, say: 'Type your count as a number.' + (m.o.length ? '' : ' If you find no O at all, type 0.') };
      if (+t === m.o.length) return { ok: true, say: m.name + ': ' + t + (t === '1' ? ' oxygen.' : t === '0' ? ' oxygens. It holds only carbon and hydrogen.' : ' oxygens.') };
      return { ok: false, say: +t > m.o.length ? 'That is too many. Count only the letter O, not N or Mg.' : left && m.o.length > 4 ? 'There are more. Look at the bottom of the drawing, and at the top right.' : 'Look at both ends of the drawing.' };
    } };
  };
}

// ---- the paper strip (6-3, 6-4). Four small jobs, each its own item. 10 cm of paper: 1 cm = 40 ---- 
function Y(cm) { return 420 - cm * 40; }
function chamber(o) {
  var h = '<rect width="300" height="450" fill="#fff"/>', i, w = '';
  if (o.jar) h += '<rect x="62" y="6" width="176" height="438" rx="14" fill="#f4f8fa" stroke="#555" stroke-width="3"/><rect x="56" y="2" width="188" height="16" rx="5" fill="#7b8794"/>';
  h += '<rect x="110" y="20" width="80" height="400" rx="2" fill="#fbfaf4" stroke="#555" stroke-width="2"/>';
  if (o.front > 0) h += '<rect x="111" y="' + Y(o.front) + '" width="78" height="' + (o.front * 40) + '" fill="#dfeef5" opacity=".8"/>';
  if (o.ruler) for (i = 0; i <= 10; i++) h += '<path d="M' + (i % 5 ? 88 : 80) + ' ' + Y(i) + 'H106" stroke="#000" stroke-width="2"/><text x="74" y="' + (Y(i) + 6) + '" text-anchor="end" font-size="17" font-family="Segoe UI,Arial">' + (i === 10 ? '10 cm' : i) + '</text>';
  if (o.line !== undefined) h += '<path d="M110 ' + Y(o.line) + 'H190" stroke="#333" stroke-width="2.5"/>';
  if (o.dots) h += '<rect x="118" y="' + (Y(o.line) - 6) + '" width="64" height="12" rx="6" fill="#3f8f3a" opacity="' + Math.min(1, .12 + o.dots * .088) + '"/>' + (o.wet ? '<rect x="112" y="' + (Y(o.line) - 12) + '" width="76" height="24" rx="12" fill="none" stroke="#2f5fa8" stroke-width="3" stroke-dasharray="5 4"/>' : '');
  if (o.front > 0) D6.BANDS.forEach(function (x) { var y = Y(1 + (Math.max(1, o.front) - 1) * x[4]), t = 5 + (o.front - 1) * .8; h += '<rect x="117" y="' + (y - t) + '" width="66" height="' + 2 * t + '" rx="6" fill="' + x[3] + '" opacity=".92"/>'; });
  if (o.front > 0) h += '<path d="M110 ' + Y(o.front) + 'H190" stroke="#2f5fa8" stroke-width="3" stroke-dasharray="7 5"/>';
  if (o.solvent) h += '<rect x="65" y="' + Y(o.solvent) + '" width="170" height="' + (o.solvent * 40 + 18) + '" fill="#8fc4e8" opacity=".5"/><path d="M65 ' + Y(o.solvent) + 'H235" stroke="#2f5fa8" stroke-width="3"/>';
  if (o.marked) w += '<path d="M104 ' + Y(o.front) + 'H196" stroke="#000" stroke-width="4"/>';
  return '<svg viewBox="0 0 300 450" role="img" aria-label="Drawing of the paper strip">' + h + w + '</svg>';
}
function two(pic, side) { return '<div class="l6-two"><div class="l6-pic">' + pic + '<p class="l6-cap">Drawing</p></div><div>' + side + '</div></div>'; }
function slider(id, label, v, min, max, step, unit) { return '<label class="t" for="' + id + '">' + label + ': <b><span data-out>' + v + '</span> ' + unit + '</b></label><div class="l6-range"><button type="button" data-step="-1" aria-label="Lower">−</button><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '"><button type="button" data-step="1" aria-label="Higher">+</button></div>'; }
function bindSlider(box, get, set, min, max, step, pic) {
  var r = box.querySelector('input[type=range]');
  function put(v) { v = Math.round(Math.max(min, Math.min(max, v)) * 10) / 10; set(v); r.value = v; box.querySelector('[data-out]').textContent = v.toFixed(1); box.querySelector('.l6-pic svg').outerHTML = pic(); }
  r.oninput = function () { put(+r.value); };
  on(box, '[data-step]', function (e) { put(get() + step * +e.getAttribute('data-step')); });
}
function originLine(id) {
  return function (box, saved, b) {
    var v = typeof obj(saved).cm === 'number' ? saved.cm : 4;
    function pic() { return chamber({ ruler: 1, line: v }); }
    box.innerHTML = two(pic(), slider(id + '_r', 'Your pencil line', v.toFixed(1), 0.5, 9, 0.5, 'cm'));
    bindSlider(box, function () { return v; }, function (x) { v = x; keep(b, id, { cm: v }); }, .5, 9, .5, pic);
    return { data: function () { return { cm: v }; }, check: function () { return v === 1 ? { ok: true, say: 'The line is 1 cm from the end. It is called the origin.' } : { ok: false, say: 'Read the ruler. The manual says 1 cm from one end.' }; } };
  };
}
function extract(id) {
  return function (box, saved, b) {
    var d = obj(saved), n = +d.n || 0, wet = !!d.wet, say = '';
    function data() { return { n: n, wet: wet }; }
    function draw(f) {
      box.innerHTML = two(chamber({ line: 1, dots: n, wet: wet }), '<p>Dried applications: <b>' + (n - (wet ? 1 : 0)) + ' of 10</b></p><p>The extract is <b>' + (wet ? 'wet' : n ? 'dry' : 'not on the paper yet') + '</b>.</p><div class="row"><button type="button" data-do="put">Drag the micropipette across the line</button><button type="button" data-do="dry">Hold it near the heat lamp</button>' + (n - (wet ? 1 : 0) >= 3 && n < 10 ? '<button type="button" data-do="rest">Do the other ' + (10 - n) + ' the same way</button>' : '') + '</div><p role="status">' + say + '</p>');
      on(box, '[data-do]', function (e) {
        var k = e.getAttribute('data-do'); say = '';
        if (k === 'put') { if (wet) say = 'Wait. The last extract is still wet. Dry it first.'; else if (n >= 10) say = 'You have 10 applications. That is enough.'; else { n++; wet = true; } }
        if (k === 'dry') { if (wet) { wet = false; say = '5-6 seconds. Dry.'; } else say = 'There is nothing wet to dry.'; }
        if (k === 'rest') { n = 10; wet = false; say = 'Extract, dry, extract, dry… until 10.'; }
        keep(b, id, data()); draw(k);
      });
      if (f) { var g = box.querySelector('[data-do="' + f + '"]') || box.querySelector('[data-do]'); g.focus({ preventScroll: true }); }
    }
    draw();
    return { data: data, check: function () { return n < 10 ? { ok: false, say: 'The manual says at least 10 applications. You have ' + n + '.' } : wet ? { ok: false, say: 'The last one is still wet.' } : { ok: true, say: '10 applications, each one dried. Now the pigments are thick enough to see.' }; } };
  };
}
function solvent(id) {
  return function (box, saved, b) {
    var v = Math.min(.9, typeof obj(saved).cm === 'number' ? saved.cm : .1);   // the slider ends below the origin (1 cm)
    function pic() { return chamber({ jar: 1, line: 1, dots: 10, solvent: v }); }
    box.innerHTML = two(pic(), slider(id + '_r', 'Solvent in the chamber', v.toFixed(1), 0.1, 0.9, 0.1, 'cm deep') + '<p>The origin is 1 cm from the end of the strip. The solvent is never above the origin.</p>');
    bindSlider(box, function () { return v; }, function (x) { v = x; keep(b, id, { cm: v }); }, .1, .9, .1, pic);
    return { data: function () { return { cm: v }; }, check: function () {
      if (v >= .9) return { ok: false, say: 'That is too close to the origin. If the solvent touches the extract, the pigments wash off into the chamber. Go a little lower.' };
      if (v < .3) return { ok: false, say: 'That is too little. The end of the paper must stand in the solvent.' };
      return { ok: true, say: 'The paper stands in the solvent, and the origin stays above it.' };
    } };
  };
}
function run(id) {
  return function (box, saved, b) {
    var d = obj(saved), f = +d.f || 0, st = d.st || 'wait', say = '', t = 0, last = 0;   // wait, run, out, marked
    function data() { return { f: Math.round(f * 100) / 100, st: st === 'run' ? 'wait' : st }; }
    function side() {
      var h = '<p>Solvent front: <b><span data-front>' + Math.max(f, .6).toFixed(1) + '</span> cm</b> of 10 cm</p><div class="row">';
      if (st === 'wait') h += '<button type="button" class="go" data-do="start">' + (f ? 'Go on' : 'Put the strip in') + '</button>';
      if (st === 'run') h += (still ? '<button type="button" data-do="step">Wait a little</button>' : '') + '<button type="button" class="go" data-do="out">Take the strip out</button>';
      if (st === 'out') h += '<button type="button" class="go" data-do="mark">Mark the solvent front with the pencil</button>';
      if (st === 'out' || st === 'marked') h += '<button type="button" data-do="again">Run it again</button>';
      return h + '</div><p role="status">' + say + '</p>';
    }
    function pic() { var inn = st === 'wait' || st === 'run'; return chamber({ ruler: !inn, jar: inn, solvent: inn ? .6 : 0, line: 1, dots: f > 1.2 ? 0 : 10, front: f, marked: st === 'marked' }); }
    function draw(focus) { box.innerHTML = two(pic(), side()); on(box, '[data-do]', act); if (focus) { var g = box.querySelector('[data-do]'); if (g) g.focus({ preventScroll: true }); } }
    function move(to) { f = Math.min(10, to); var s = box.querySelector('.l6-pic svg'); if (s) s.outerHTML = pic(); var o = box.querySelector('[data-front]'); if (o) o.textContent = f.toFixed(1); }
    function tick(now) {
      if (st !== 'run' || !box.isConnected) return;
      var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; move(f + dt * (1.15 - f * .055));
      if (f >= 9.95) { over(); return; } requestAnimationFrame(tick);
    }
    function over() { st = 'wait'; f = 0; say = 'Too late: the front reached the top of the paper. Stop it within 2 cm of the top. Try again.'; keep(b, id, data()); draw(1); }
    function act(e) {
      var k = e.getAttribute('data-do'); say = '';
      if (k === 'start') { st = 'run'; f = f || .6; last = 0; draw(1); if (!still) requestAnimationFrame(tick); return; }
      if (k === 'step') { move(f + 1.3); if (f >= 9.95) over(); return; }
      if (k === 'out') { if (f < 8) { st = 'wait'; say = 'Not yet. The front is ' + (10 - f).toFixed(1) + ' cm from the top. Wait until it is within 2 cm.'; } else { st = 'out'; say = 'Now quickly, before it dries…'; } }
      if (k === 'mark') { st = 'marked'; say = 'Marked.'; }
      if (k === 'again') { st = 'wait'; f = 0; }
      keep(b, id, data()); draw(1);
    }
    draw();
    return { data: data, check: function () { return st === 'marked' ? { ok: true, say: 'Four colors, one leaf. The front is marked.' } : { ok: false, say: st === 'out' ? 'Mark the solvent front first.' : 'Run the strip until the front is within 2 cm of the top. Then take it out and mark the front.' }; } };
  };
}

// ---- the keys of the spectrophotometer (6-7 to 6-9) ----
var PAR = ['Measurement Mode', 'Start Wavelength', 'Stop Wavelength', 'Interval', 'Auto Save Data'], TESTS = ['Absorbance Ratio', 'Kinetics', 'Scanning', 'Standard Curve'];
var RUNS = {
  scan: [
    { say: 'Go back to the home screen.', key: 'Esc', scr: 'Measuring…' },
    { say: 'Open the list of tests.', key: 'Test', scr: 'Home screen' },
    { say: 'Go to Scanning with ▲ or ▼. Then press Enter.', menu: TESTS, want: 2 },
    { say: 'Measurement Mode says Absorbance. Good. Go to Start Wavelength. Press Enter.', menu: PAR, want: 1 },
    { say: 'Our start wavelength is 400 nm. Press 4 0 0, then Enter.', num: '400', name: 'Start Wavelength' },
    { say: 'Go to Stop Wavelength. Press Enter.', menu: PAR, want: 2 },
    { say: 'Our stop wavelength is 700 nm. Press the numbers, then Enter.', num: '700', name: 'Stop Wavelength' },
    { say: 'Go to Interval. Press Enter.', menu: PAR, want: 3 },
    { say: 'Choose the interval we use: 5.0 nm. Press Enter.', menu: ['1.0 nm', '2.0 nm', '5.0 nm', '10.0 nm'], want: 2, name: 'Interval' },
    { say: 'Auto Save Data is On. Run the test: press the key under Run Test.', soft: ['', 'Save Test', 'Stored Tests', 'Run Test'], want: 3, par: 1 },
    { say: 'Measure the blank first. Press the key under Collect Baseline.', soft: ['', 'Collect Baseline', 'Measure Sample', ''], want: 1, scr: 'Scanning 400 to 700 nm' },
    { say: 'WAIT until the beep. Then press the key under Measure Sample.', soft: ['', 'Collect Baseline', 'Measure Sample', ''], want: 2, scr: 'Baseline done. Beep!' }
  ],
  save: [
    { say: 'The last reading is complete. Press the key under Edit Graph.', soft: ['Edit Graph', '', 'Measure Sample', ''], want: 0, graph: 1 },
    { say: 'Press the key under Save Data.', soft: ['', 'Save Data', '', ''], want: 1, graph: 1 },
    { say: 'Take the old name away. Press the key under Delete Character.', soft: ['Add Character', 'Delete Character', 'Accept Name', ''], want: 1, scr: 'Test Name = X' },
    { say: 'Go to the letter C with ▲ or ▼. Then press the key under Add Character.', menu: ['A', 'B', 'C', 'D'], want: 2, soft: ['Add Character', 'Delete Character', 'Accept Name', ''], softWant: 0, name: 'Test Name =' },
    { say: 'You add the other letters the same way. The name is Chloro. Press the key under Accept Name.', soft: ['Add Character', 'Delete Character', 'Accept Name', ''], want: 2, scr: 'Test Name = Chloro' },
    { say: 'Go back to the screen with the graph.', key: 'Esc', scr: 'Saved: Chloro' }
  ]
};
function keypad(name, id) {
  var L = RUNS[name];
  return function (box, saved, b) {
    var d = obj(saved), at = Math.min(+d.at || 0, L.length), cur = 0, typed = '', say = '', bad = false;
    function data() { return { at: at }; }
    function screen(s) {
      if (!s) return '<p>' + (name === 'scan' ? 'Scanning the sample… WAIT!' : 'Graph: Chloro') + '</p>';
      if (s.num) return '<p>' + s.name + '</p><p class="on">' + (typed || '_') + ' nm</p>';
      var h = s.graph ? '<svg viewBox="0 0 200 60" aria-hidden="true"><path d="M4 40Q14 4 24 20T44 52Q100 56 140 50T170 14T196 54" fill="none" stroke="#000" stroke-width="2"/></svg>' : '';
      if (s.scr) h += '<p>' + s.scr + '</p>';
      if (s.name) h += '<p>' + s.name + '</p>';
      if (s.menu) h += s.menu.map(function (m, i) { return '<p' + (i === cur ? ' class="on"' : '') + '>' + (i === cur ? '▸ ' : '') + m + val(m) + '</p>'; }).join('');
      if (s.par) h += PAR.map(function (m) { return '<p>' + m + val(m) + '</p>'; }).join('');
      return h;
    }
    function val(m) { return m === 'Measurement Mode' ? ': Absorbance' : m === 'Auto Save Data' ? ': On' : m === 'Start Wavelength' ? ': ' + (at > 4 ? '400' : '190') + ' nm' : m === 'Stop Wavelength' ? ': ' + (at > 6 ? '700' : '1100') + ' nm' : m === 'Interval' ? ': ' + (at > 8 ? '5.0' : '1.0') + ' nm' : ''; }
    function draw(f) {
      var s = L[at], sf = s && s.soft || ['', '', '', ''];
      box.innerHTML = '<p class="q" aria-live="polite">' + (s ? (at + 1) + ' of ' + L.length + '. ' + s.say : 'All keys pressed.') + '</p><div class="l6-spec"><div class="l6-lcd" role="img" aria-label="Screen">' + screen(s) + '</div><div class="l6-soft">' + sf.map(function (t, i) { return '<button type="button" data-k="F' + i + '" aria-label="Key under ' + (t || 'an empty place') + '"><span>' + (t || '&nbsp;') + '</span><b aria-hidden="true">▲</b></button>'; }).join('') + '</div><div class="l6-keys">' + ['Esc', '1', '2', '3', 'Clear', '▲', '4', '5', '6', 'Enter', '▼', '7', '8', '9', 'Print', 'Utility', '.', '0', '−', 'Test'].map(function (k) { return '<button type="button" data-k="' + k + '"' + (/^[\d.−]$/.test(k) ? ' class="num"' : '') + (k === '▲' ? ' aria-label="Up"' : k === '▼' ? ' aria-label="Down"' : '') + '>' + k + '</button>'; }).join('') + '</div></div><p class="l6-cap">Drawing. Your screen may look different.</p><p role="status" class="' + (say ? 'msg' + (bad ? ' bad' : ' ok') : '') + '">' + say + '</p>';
      on(box, '[data-k]', function (e) { press(e.getAttribute('data-k')); });
      if (f) { var g = [].filter.call(box.querySelectorAll('[data-k]'), function (x) { return x.getAttribute('data-k') === f; })[0]; if (g) g.focus({ preventScroll: true }); }
    }
    function next(k) { at++; cur = 0; typed = ''; keep(b, id, data()); draw(k); }
    function no(k, t) { say = t; bad = true; draw(k); }
    function press(k) {
      var s = L[at]; say = ''; bad = false; if (!s) return;
      if (s.menu && (k === '▲' || k === '▼')) { cur = Math.max(0, Math.min(s.menu.length - 1, cur + (k === '▼' ? 1 : -1))); return draw(k); }
      if (s.num) {
        if (/^\d$/.test(k)) { if (typed.length < 4) typed += k; return draw(k); }
        if (k === 'Clear') { typed = ''; return draw(k); }
        if (k === 'Enter') { if (typed === s.num) return next(k); typed = ''; return no(k, 'Read the line above again. Which number do you need?'); }
        return no(k, 'Type the number first. Then press Enter.');
      }
      if (s.menu) { var go = s.softWant === undefined ? 'Enter' : 'F' + s.softWant; if (k !== go) return no(k, 'Use ▲ or ▼ to move. Then press ' + (go === 'Enter' ? 'Enter' : 'the key under Add Character') + '.'); return cur === s.want ? next(k) : no(k, 'The mark ▸ is not on the right line yet.'); }
      if (s.soft) return k === 'F' + s.want ? next(k) : no(k, 'Look at the words on the bottom of the screen. Press the dark key right under them.');
      return k === s.key ? next(k) : no(k, 'Not that key. ' + (s.key === 'Esc' ? 'Which key means “escape”, so you leave this screen?' : 'Which key says what you want to open?'));
    }
    draw();
    return { data: data, check: function () { return at >= L.length ? { ok: true, say: 'Every key, in the right order.' } : { ok: false, say: 'Go on with the keys: ' + at + ' of ' + L.length + ' done.' }; } };
  };
}

// ---- the student's own graph (6-6 to 6-12) ----
var KS = ['chloro', 'carot', 'antho'];
function clean(d) { var o = {}; d = obj(d); KS.forEach(function (k) { var a = Array.isArray(d[k]) ? d[k] : []; o[k] = D6.WL.map(function (w, i) { return typeof a[i] === 'number' && isFinite(a[i]) ? a[i] : null; }); }); return o; }
function count(a) { return a.filter(function (x) { return x !== null; }).length; }
function peak(a, lo, hi) { var b = -1; a.forEach(function (v, i) { if (v !== null && D6.WL[i] >= lo && D6.WL[i] <= hi && (b < 0 || v > a[b])) b = i; }); return b < 0 ? null : D6.WL[b]; }
// Reads what was typed or pasted: one column (starts at 400 nm), or wavelength + 1 to 3 columns
function parse(t, k, D) {
  var rows = t.split(/\r?\n/).map(function (l) { return l.trim() ? l.trim().split(/[\t,; ]+/).map(function (x) { return /^[-+−]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(x) ? parseFloat(x.replace('−', '-')) : NaN; }) : []; }).filter(function (r) { return r.length && !isNaN(r[0]); });
  var wide = rows.filter(function (r) { return r.length > 1 && !isNaN(r[1]) && r[0] >= 190 && r[0] <= 1100; }), n = 0, skip = 0, max = 0;
  function put(key, i, v) { if (i < 0 || i > 60 || i % 1 || isNaN(v) || v < -1 || v > 10) { skip++; return; } D[key][i] = Math.round(v * 1000) / 1000; n++; }
  if (wide.length) { wide.forEach(function (r) { max = Math.max(max, r.filter(function (x) { return !isNaN(x); }).length - 1); }); wide.forEach(function (r) { var i = (r[0] - 400) / 5; if (max > 1) KS.forEach(function (key, j) { if (r[j + 1] !== undefined && !isNaN(r[j + 1])) put(key, i, r[j + 1]); }); else put(k, i, r[1]); }); }
  else { var c = []; rows.forEach(function (r) { r.forEach(function (x) { if (!isNaN(x)) c.push(x); }); }); c.forEach(function (v, i) { put(k, i, v); }); }
  return { n: n, skip: skip, cols: max > 1 ? Math.min(max, 3) : 1 };
}
function show(slot, D, keys, tag) {   // the graph with a reader line; keyboard: the slider under it
  var at = 0, sm = (slot.clientWidth || innerWidth) < 480, g = sm ? D6.CHS : D6.CH;
  function read() { return keys.map(function (k) { var v = D[k][at]; return D6.LINE[k][0] + ' ' + (v === null || v === undefined ? 'no reading' : v.toFixed(3)); }).join(' · '); }
  function col(w) { var c = D6.COLORS.filter(function (x) { return w >= x[1] && w < x[2]; })[0] || D6.COLORS[5]; return { Yel: 'yellow', Org: 'orange' }[c[0]] || c[0].toLowerCase(); }
  slot.innerHTML = '<div class="l6-chart">' + D6.chart(keys.map(function (k) { return [k, D[k]]; }), { tag: tag || '', small: sm }) + '<i aria-hidden="true"></i></div>' + D6.key(keys) + '<label class="t">Read the graph: <span data-read></span><input type="range" min="0" max="60" value="0" aria-label="Wavelength"></label>';
  var r = slot.querySelector('input'), bar = slot.querySelector('i'), c = slot.querySelector('.l6-chart');
  function set(i) { at = Math.max(0, Math.min(60, i)); r.value = at; r.setAttribute('aria-valuetext', D6.WL[at] + ' nm. ' + read()); slot.querySelector('[data-read]').textContent = D6.WL[at] + ' nm (' + col(D6.WL[at]) + '): ' + read(); bar.style.left = D6.chX(D6.WL[at], g) / g.w * 100 + '%'; bar.style.top = g.y0 / g.h * 100 + '%'; bar.style.height = (g.y1 - g.y0) / g.h * 100 + '%'; }
  r.oninput = function () { set(+r.value); };
  c.onpointermove = c.onpointerdown = function (e) { var q = c.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * g.w; set(Math.round((x - g.x0) / (g.x1 - g.x0) * 60)); };
  set(0);
}
var mineNow = null;
function mine(k) { if (mineNow) return mineNow[k]; try { return clean(obj(JSON.parse(localStorage.getItem('lab6.absorption.v1'))).v.graph)[k]; } catch (e) { return clean({})[k]; } }
function graph(id) {
  return function (box, saved, b) {
    var D = clean(saved), k = 'chloro', way = 'paste', at = 0, ex = false, say = '', armed = 0; mineNow = D;
    function data() { return D; }
    function draw(f) {
      var h = '<div class="row" role="group" aria-label="Pigment">' + KS.map(function (x) { return '<button type="button" data-p="' + x + '" aria-pressed="' + (x === k) + '">' + D6.LINE[x][0] + ': ' + count(D[x]) + ' of 61</button>'; }).join('') + '</div><div class="l6-data"><div>';
      h += '<div class="row"><button type="button" data-w="paste" aria-pressed="' + (way === 'paste') + '">Paste a column</button><button type="button" data-w="type" aria-pressed="' + (way === 'type') + '">Type one by one</button></div>';
      if (way === 'paste') h += '<label class="t" for="l6p">Paste the ' + D6.LINE[k][0].toLowerCase() + ' readings from your file (400 to 700 nm)</label><textarea id="l6p" placeholder="One reading on each line. Or wavelength and reading."></textarea><div class="row"><button type="button" class="go" data-put>Put them in my graph</button></div>';
      else h += '<label class="t" for="l6t">' + D6.LINE[k][0] + ' at <b>' + D6.WL[at] + ' nm</b></label><div class="row"><button type="button" data-n="-1" aria-label="5 nm lower"' + (at ? '' : ' disabled') + '>←</button><input class="line l6-n" id="l6t" inputmode="decimal" autocomplete="off" value="' + (D[k][at] === null ? '' : D[k][at]) + '"><button type="button" class="go" data-n="1">Save, next →</button></div>';
      h += '<p role="status">' + say + '</p>' + (count(D[k]) ? '<div class="row"><button type="button" data-clear>Clear ' + D6.LINE[k][0].toLowerCase() + '</button></div>' : '');
      h += '<div class="row"><button type="button" data-ex aria-pressed="' + ex + '">' + (ex ? 'Back to my own graph' : 'No data yet? Look at an example') + '</button></div></div><div data-graph></div></div>';
      box.innerHTML = h;
      show(box.querySelector('[data-graph]'), ex ? D6.EX : D, KS, ex ? 'Example, not a result' : 'My readings');
      on(box, '[data-p]', function (e) { k = e.getAttribute('data-p'); at = 0; say = ''; draw('[data-p="' + k + '"]'); });
      on(box, '[data-w]', function (e) { way = e.getAttribute('data-w'); say = ''; draw(way === 'paste' ? '#l6p' : '#l6t'); });
      on(box, '[data-ex]', function () { ex = !ex; draw('[data-ex]'); });
      on(box, '[data-put]', function () {
        var r = parse(box.querySelector('#l6p').value, k, D);
        say = r.n ? r.n + ' readings are in your graph.' + (r.skip ? ' ' + r.skip + ' did not fit (400 to 700 nm in steps of 5).' : '') + (r.cols > 1 ? ' ' + r.cols + ' pigments found.' : '') : 'No numbers found. Copy the numbers from the column and paste them here.';
        if (r.n) { ex = false; keep(b, id, D); } draw('[data-put]');
      });
      on(box, '[data-n]', function (e) { step(+e.getAttribute('data-n')); });
      on(box, '#l6t', function (e, x) { if (x.key === 'Enter') { x.preventDefault(); step(1); } }, 'keydown');
      on(box, '[data-clear]', function (e) { if (!armed) { e.textContent = 'Tap again to clear'; armed = setTimeout(function () { armed = 0; if (e.isConnected) e.textContent = 'Clear ' + D6.LINE[k][0].toLowerCase(); }, 5000); return; } clearTimeout(armed); armed = 0; D[k] = D[k].map(function () { return null; }); say = 'Cleared.'; keep(b, id, D); draw('[data-p="' + k + '"]'); });
      if (f) { var g = box.querySelector(f); if (g) g.focus({ preventScroll: true }); }
    }
    function step(n) {
      var t = box.querySelector('#l6t').value.trim().replace(',', '.').replace('−', '-'), v = parseFloat(t); say = '';
      if (t && (isNaN(v) || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) || v < -1 || v > 10)) { say = 'Type the absorbance as a number, for example 0.352.'; draw('#l6t'); return; }
      D[k][at] = t ? v : null; ex = false; keep(b, id, D); at = Math.max(0, Math.min(60, at + n)); if (n > 0 && at === 60 && D[k][60] !== null) say = 'That was the last one, 700 nm.'; draw('#l6t');
    }
    draw();
    return { data: data, check: function () { var n = KS.map(function (x) { return count(D[x]); }), m = Math.max.apply(null, n); return m >= 20 ? { ok: true, say: 'Your graph is saved. ' + n.filter(function (x) { return x >= 20; }).length + ' of 3 pigments are in it. You can open this step again and add more.' } : { ok: false, say: 'Put in at least 20 readings of one pigment. You have ' + m + '. No data yet? Leave it for now and come back.' }; } };
  };
}
// practice: read the highest place of the example curve
function readExample(k, id) {
  return function (box, saved, b) {
    var n = obj(saved).n || '', D = {}; D[k] = D6.EX[k];
    box.innerHTML = '<div class="l6-data"><div data-graph></div><div><label class="t" for="' + id + '_n">At which wavelength is this example the highest?</label><div class="row"><input class="line l6-n" id="' + id + '_n" inputmode="numeric" autocomplete="off" value="' + esc(n) + '"><span>nm</span></div><p>Move the reader line: slide the bar, or tap the graph.</p></div></div>';
    show(box.querySelector('[data-graph]'), D, [k], 'Example, not a result');
    box.querySelector('#' + id + '_n').oninput = function () { n = this.value; keep(b, id, { n: n }); }; enter(box);
    return { data: function () { return { n: n }; }, check: function () { var v = parseFloat(n), p = peak(D6.EX[k], 400, 700); return Math.abs(v - p) <= 5 ? { ok: true, say: 'You can read an absorption graph. Now use your own.' } : { ok: false, say: isNaN(v) ? 'Type a wavelength.' : 'Slide the reader line and watch the number. Find where it is the largest.' }; } };
  };
}
// a number checked against the student's own readings: inside lo to hi, and at the highest place of the student's graph
function checkPeak(k, lo, hi) { return function (v) { if (!(v >= lo && v <= hi)) return 'Here you need a wavelength from ' + lo + ' to ' + hi + ' nm.'; var a = mine(k), p = count(a) >= 20 ? peak(a, lo, hi) : null; if (p === null) return 'Your graph has no ' + D6.LINE[k][0].toLowerCase() + ' readings here yet. Put them in on the step “My graph” first, or leave this for now.'; return Math.abs(v - p) <= 5 ? '' : 'Look at your own graph again. Move the reader line to the highest place' + (lo > 500 ? ' above 600 nm' : '') + '.'; }; }

// ---- guard cells and the pore (6-14, 6-16) ----
function guard(id) {
  return function (box, saved, b) {
    var d = obj(saved), o = typeof d.o === 'number' ? d.o : .5, seen = obj(d.seen), raf = 0;
    function pic() { return '<svg viewBox="0 0 300 260" role="img" aria-label="Drawing of two guard cells and their pore"><rect width="300" height="260" fill="#f3f7e6"/>' + D6.stoma(150, 130, o, 2) + '</svg>'; }
    function words() { return '<p>Guard cells: <b>' + (o > .75 ? 'turgid (full of water)' : o < .25 ? 'limp (little water)' : 'in between') + '</b></p>'; }
    function go(to) { cancelAnimationFrame(raf); var from = o, t0 = 0; function f(t) { t0 = t0 || t; var k = still ? 1 : Math.min(1, (t - t0) / 700); o = from + (to - from) * k; if (!box.isConnected) return; box.querySelector('.l6-pic svg').outerHTML = pic(); box.querySelector('[data-say]').innerHTML = words(); if (k < 1) raf = requestAnimationFrame(f); else { seen[to ? 'full' : 'limp'] = 1; keep(b, id, data()); } } raf = requestAnimationFrame(f); }
    function data() { return { o: Math.round(o), seen: seen }; }
    box.innerHTML = two(pic(), '<div data-say aria-live="polite">' + words() + '</div><div class="row"><button type="button" data-to="1">Water moves into the guard cells</button><button type="button" data-to="0">Water leaves the guard cells</button></div><p>Watch the pore between the two cells.</p>');
    on(box, '[data-to]', function (e) { go(+e.getAttribute('data-to')); });
    return { data: data, check: function () { return seen.full && seen.limp ? { ok: true, say: 'You saw both. Now say what the pore did.' } : { ok: false, say: 'Try both buttons and watch the pore.' }; } };
  };
}
window.Lab6 = { readExample: readExample, oxygens: oxygens, originLine: originLine, extract: extract, solvent: solvent, run: run, keypad: keypad, graph: graph, checkPeak: checkPeak, guard: guard, show: show, parse: parse, clean: clean, peak: peak };
})();

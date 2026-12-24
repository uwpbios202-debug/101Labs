/* "Put the cell in" (Water Balance, step 1): an animal or a plant cell in one of three solutions. Guess, then watch the water and the cell. After bench5.js.
 * Blue = water, orange = solute. Cell contents: about 1% solute (lab manual p. 5-11, 5-13). The words after each run are the reasons Stephen approved on 12/22/2026 (water-balance.html).
 * Opens on a finished example (animal cell, equal solute). Nothing is graded; what was seen and guessed is kept in S.sim.
 * A drawing, not to scale. Reduced motion: the end picture shows at once. CellSim.html(S), CellSim.mount(stage, api), CellSim.done(S). Raise ?v= in the page when this changes. */
(function () {
'use strict';
var W = 360, H = 250, CX = 180, CY = 125, MS = 3600, raf = 0;
var ENV = [['Distilled water', '0% solute', 'hypotonic', 'less solute than the cell', 0], ['Same as the cell', 'about 1% solute', 'isotonic', 'the same amount of solute as the cell', 26], ['10% NaCl', '10% solute', 'hypertonic', 'more solute than the cell', 130]];
var END = {   // what the cell does: [0 swells / 1 stays / 2 shrinks, name, sentence]
  animal: [[0, 'Swells and lyses', 'Water enters. There is no wall to stop it.'], [1, 'Stable', 'Water moves equally in and out.'], [2, 'Shrivels', 'Water leaves.']],
  plant: [[0, 'Turgor pressure', 'Water enters and pushes on the wall.'], [1, 'Flaccid', 'No net water enters, so nothing pushes on the wall.'], [2, 'Plasmolysis', 'Water leaves. The membrane pulls away from the wall.']]
};
var GUESS = ['Water enters', 'Equal, in and out', 'Water leaves'];
function rnd(s) { return function () { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; }; }
function sim(S) { var x = S.sim; if (!x || typeof x !== 'object' || Array.isArray(x)) x = S.sim = {}; if (!x.seen || typeof x.seen !== 'object') x.seen = {}; if (x.kind !== 'plant') x.kind = 'animal'; if (!(x.env >= 0 && x.env <= 2)) x.env = 1; return x; }
function key(x) { return x.kind.charAt(0) + x.env; }
function count(x) { return ['a0', 'a1', 'a2', 'p0', 'p1', 'p2'].filter(function (k) { return x.seen[k] !== undefined; }).length; }
function done(S) { return count(sim(S)) === 6; }
// half width and half height of the membrane at time t (0 to 1)
function size(kind, env, t) {
  var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, a = kind === 'plant' ? [88, 66] : [62, 62], b = kind === 'plant' ? [[93, 71], a, [54, 38]][env] : [[90, 90], a, [42, 42]][env];
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
}
function shape(kind, env, t) {
  var s = size(kind, env, t), p = [], i, n = 72, a, k, x, y, wob = kind === 'animal' && env === 2 ? .13 * t : 0, sq = kind === 'plant' ? (env === 2 ? 5 - 2.6 * t : 5) : 2;
  for (i = 0; i < n; i++) { a = i / n * 2 * Math.PI; k = 1 + wob * Math.sin(a * 9); x = Math.cos(a); y = Math.sin(a); p.push((CX + s[0] * k * Math.sign(x) * Math.pow(Math.abs(x), 2 / sq)).toFixed(1) + ' ' + (CY + s[1] * k * Math.sign(y) * Math.pow(Math.abs(y), 2 / sq)).toFixed(1)); }
  return 'M' + p.join('L') + 'Z';
}
function dots(kind, env) {      // solute outside; it stays outside. Equal solute is drawn equally crowded inside and outside
  var r = rnd(11), h = '', at = [], n = ENV[env][4], x, y, g = 0;
  while (at.length < n && g++ < 20000) {
    x = 10 + r() * (W - 20); y = 10 + r() * (H - 20);
    if (kind === 'plant' ? Math.abs(x - CX) < 106 && Math.abs(y - CY) < 84 : Math.hypot(x - CX, y - CY) < 72) continue;
    if (at.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < (env === 1 ? 24 : 12); })) continue;
    at.push([x, y]); h += '<circle class="cs-sol" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4"/>';
  }
  return h;
}
function svg(x) {
  var r = rnd(5), i, inn = '', w = '', a, d;
  var m = x.kind === 'plant' ? 9 : 5;
  for (i = 0; i < m; i++) { a = i * 2.4; d = .2 + .52 * Math.sqrt(i / m); inn += '<circle class="cs-sol" data-in="' + (Math.cos(a) * d).toFixed(3) + ',' + (Math.sin(a) * d).toFixed(3) + '" r="4"/>'; }
  for (i = 0; i < 24; i++) w += '<circle class="cs-wat" data-w="' + i + '" r="3.4"/>';
  var way = x.env === 0 ? ['in', 'in', 'in', 'in'] : x.env === 2 ? ['out', 'out', 'out', 'out'] : ['in', 'out', 'in', 'out'];
  var arr = way.map(function (v, k) { return '<g transform="rotate(' + [0, 90, 180, 270][k] + ' ' + CX + ' ' + CY + ')"><path class="cs-arr" data-way="' + v + '" d="M0 0"/></g>'; }).join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="csAlt"><title id="csAlt"></title><defs><marker id="csTip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0b57a4"/></marker></defs><rect class="cs-bath" x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10"/>' + dots(x.kind, x.env) +
    (x.kind === 'plant' ? '<rect class="cs-wall" id="csWall" rx="16"/>' : '') + '<path class="cs-mem" id="csMem"/><g id="csIn">' + inn + '</g><g>' + w + '</g><g id="csArr">' + arr + '</g></svg>';
}
function frame(box, x, t, still) {
  var s = size(x.kind, x.env, t), mem = box.querySelector('#csMem'), lyse = x.kind === 'animal' && x.env === 0 && t > .93, wall = box.querySelector('#csWall');
  mem.setAttribute('d', shape(x.kind, x.env, t)); mem.classList.toggle('lysed', lyse);
  if (wall) { var g = x.env === 0 ? 5 * t : 0; wall.setAttribute('x', CX - 94 - g); wall.setAttribute('y', CY - 72 - g); wall.setAttribute('width', 188 + 2 * g); wall.setAttribute('height', 144 + 2 * g); }
  box.querySelectorAll('[data-in]').forEach(function (c) { var p = c.getAttribute('data-in').split(','); c.setAttribute('cx', CX + p[0] * s[0]); c.setAttribute('cy', CY + p[1] * s[1]); });
  box.querySelectorAll('[data-w]').forEach(function (c) {      // each drop crosses the membrane; net movement goes one way, equal solute goes both ways
    var i = +c.getAttribute('data-w'), a = i * 2.399, into = x.env === 0 || (x.env === 1 && i % 2 === 0), u = ((t * 2.2 + i / 24) % 1), f = into ? 1.32 - .74 * u : .58 + .74 * u;
    c.setAttribute('cx', CX + Math.cos(a) * (s[0] * f)); c.setAttribute('cy', CY + Math.sin(a) * (s[1] * f)); c.style.opacity = still || t >= 1 ? 0 : Math.min(1, 5 * u, 5 * (1 - u));
  });
  box.querySelectorAll('[data-way]').forEach(function (p, k) { var e = k % 2 ? s[1] : s[0], o = Math.min(e + 26, k % 2 ? CY - 6 : CX - 8), n = e - 20; p.setAttribute('d', p.getAttribute('data-way') === 'in' ? 'M' + (CX + o) + ' ' + CY + 'L' + (CX + n) + ' ' + CY : 'M' + (CX + n) + ' ' + CY + 'L' + (CX + o) + ' ' + CY); });
}
function choice(name, list, now) { return '<p class="q">' + name + '</p><div class="row' + (list.length === 3 ? ' three' : '') + '">' + list.map(function (l) { return '<button type="button" class="opt" data-cs="' + l[0] + '" aria-pressed="' + (l[0] === now) + '">' + l[1] + '</button>'; }).join('') + '</div>'; }
function html(S) {
  var x = sim(S);
  return '<section class="card cs"><div class="cs-pic" id="csPic">' + svg(x) + '</div><div class="cs-side"><p class="tiny cs-key"><i class="w"></i> water <i class="s"></i> solute. A drawing, not to scale.</p>' +
    choice('1. Pick a cell', [['animal', 'Animal cell'], ['plant', 'Plant cell']], x.kind) + choice('2. Pick a solution', ENV.map(function (e, i) { return ['e' + i, e[0] + '<br><small>' + e[1] + '</small>']; }), 'e' + x.env) + '<div id="csSay" role="status"></div></div></section>';
}
function mount(stage, api) {
  var S = api.S(), x = sim(S), box = stage.querySelector('#csPic'), say = stage.querySelector('#csSay'), example = !x.touched, calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  cancelAnimationFrame(raf);
  function alt(t) { box.querySelector('title').textContent = t; }
  function result(quick) {
    var e = END[x.kind][x.env], g = x.seen[key(x)], n = count(x), had = g !== undefined && !example;
    alt((x.kind === 'plant' ? 'Plant cell' : 'Animal cell') + ' in ' + ENV[x.env][0] + ', ' + ENV[x.env][1] + '. ' + e[2] + ' ' + e[1] + '.'); box.querySelector('#csArr').style.display = '';
    say.innerHTML = '<div class="msg ok"><p><b>' + e[1] + '.</b> ' + e[2] + '</p><p>This solution is <b>' + ENV[x.env][2] + '</b>: ' + ENV[x.env][3] + '.</p></div>' + (had ? '<p>' + (g === e[0] ? 'You guessed right.' : 'Your guess was: ' + GUESS[g].toLowerCase() + '. Now you have seen it.') + '</p>' : '') +
      '<div class="row"><button type="button" data-again>Watch again</button></div><p class="tiny">' + (example ? 'This is an example. Now you try: pick another solution.' : n === 6 ? 'You have seen all 6.' : 'You have seen ' + n + ' of 6. Pick another cell or solution.') + '</p>';
    say.querySelector('[data-again]').onclick = function () { play(); };
    if (n === 6) { var tick = document.querySelector('#stepsList [aria-current] b'); if (tick) tick.textContent = '✓'; }
    if (!quick) say.scrollIntoView({ block: 'nearest' });
  }
  function play() {
    cancelAnimationFrame(raf); if (calm) { frame(box, x, 1, true); result(); return; }
    var t0 = 0; say.innerHTML = '<p class="msg">Watch the blue water.</p>'; box.querySelector('#csArr').style.display = ''; box.scrollIntoView({ block: 'nearest' });
    (function step(now) { if (!document.body.contains(box)) return; if (!t0 && now) t0 = now; var t = t0 ? Math.min(1, (now - t0) / MS) : 0; frame(box, x, t); if (t < 1) raf = requestAnimationFrame(step); else result(); })(0);
  }
  function ask() {
    frame(box, x, 0, true); box.querySelector('#csArr').style.display = 'none'; alt((x.kind === 'plant' ? 'Plant cell' : 'Animal cell') + ' in ' + ENV[x.env][0] + ', ' + ENV[x.env][1] + ', before any water moves.');
    say.innerHTML = '<p class="q">3. Guess: which way will water move?</p><div class="row">' + GUESS.map(function (g, i) { return '<button type="button" class="opt" data-g="' + i + '">' + g + '</button>'; }).join('') + '</div><p class="tiny">Water moves by osmosis toward more solute.</p>';
    say.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { x.seen[key(x)] = +b.getAttribute('data-g'); api.save(); play(); }; });
  }
  stage.querySelectorAll('[data-cs]').forEach(function (b) { b.onclick = function () {
    var v = b.getAttribute('data-cs'); x.touched = 1; if (v.charAt(0) === 'e') x.env = +v.charAt(1); else x.kind = v; api.save(); api.render();
    var f = document.querySelector('[data-cs="' + v + '"]'); if (f) f.focus({ preventScroll: true });
  }; });
  if (example || x.seen[key(x)] !== undefined) { frame(box, x, 1, true); result(true); } else ask();
}
window.CellSim = { html: html, mount: mount, done: done };
})();

/* Films on textbook pictures, with labels that move, for the lessons of Labs 9 and 10. The pattern of Lab 7, Copying DNA (07_Nucleic Acids/rep7.js, which stays as it is).
 * LabFilm.film(id, frames, { moves }) = a `make` for a bench item of type model. frame = { vb: [x, y, w, h], pv: the same for a phone, alt, more: svg, say, mv: which move }.
 * LabFilm.tap(id, tasks) = the student taps structures on the picture. task = { q, vb, alt, more, hits: [[x, y, w, h]], want: [0, 1], hint, ok }.
 * LabFilm.tag(words, x, y, px, py, wait, kind, size) = a label with a pointer. `|` = new line. kind: father (blue), mother (red), nothing = yellow. LabFilm.tag2 = one label, two pointers.
 * LabFilm.cut(src, w, h, [x, y, w, h], { from: [dx, dy], wait }) = one part of a picture; it moves from there to its place.
 * LabFilm.ball(path, words, color, { secs, wait }) = a ball that walks along a path. LabFilm.path(names, ways, steps) = the path line with So far / Now on each step.
 * LabFilm.turn(id, { views: [{ vb, alt, top: svg, down: svg }, the other way], kinds: [svg, x4], pair: 'short pair' }) = the student turns one pair, divides the cell and collects the four kinds.
 * Load after bench.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), cuts = 0;
document.head.insertAdjacentHTML('beforeend', '<style>.fm{display:grid;gap:6px 16px}.fm svg{display:block;width:100%;height:auto;background:#fff;max-height:var(--fm,max(200px,50vh))}.lb main .fm .say,.lb main .fm .row{margin:0}.fm text,svg text.fmw{font-family:"Segoe UI",Arial,sans-serif;font-weight:700}' +
 '.lb main .fm .mvf,.lb main .where .wayf{display:flex;flex-wrap:wrap;gap:3px 6px;align-items:center;margin:0;color:#000}.lb main .where .wayf{margin-bottom:4px}.mvf span,.wayf span{border:2px solid #4b2a86;border-radius:9px;padding:0 9px;color:#000;background:#fff}.mvf .was,.wayf .was{background:#e4dcf3}.mvf .on,.wayf .on{background:#4b2a86;color:#fff;font-weight:700}.sof{display:block;color:#000}' +
 '.lb main .dad,.lb main .mom{padding:0 8px;border-radius:7px;color:#fff;background:#0b5c80;white-space:nowrap}.lb main .mom{background:#b3141b}' +
 '.fm .hit{fill:#fff;fill-opacity:0;cursor:pointer;outline:none}.fm .hit:hover,.fm .hit:focus-visible{stroke:#000;stroke-width:2;stroke-dasharray:6 4}.fm .hit.got{stroke:#FFD100;stroke-width:5;stroke-dasharray:none}' +
 '@media(max-width:600px){.lb main .where .wayf{font-size:1rem;gap:3px}.wayf i{display:none}.wayf span{padding:0 5px;border-width:1px}.lb main .fm .mvf{gap:3px 4px}.fm svg{max-height:52vh}}' +
 '@media(min-width:900px){.fm{grid-template-columns:minmax(0,1.35fr) minmax(270px,1fr);grid-template-rows:auto auto auto 1fr;align-items:start}.fm>.fp{grid-column:1;grid-row:1/span 4}.fm>:not(.fp){grid-column:2}.fm svg{max-height:var(--fm,62vh)}.pw .fm{display:block}}' +
 '.tray div{display:flex;gap:8px}.tray span{width:64px;height:64px;border:2px dashed #000;border-radius:12px;display:grid;place-items:center;font-size:1.5rem;font-weight:700;color:#000;background:#fff}.tray .on{border:2px solid #4b2a86}.lb main .tray svg{width:50px;height:50px;max-height:none}' +
 '.fm .tl{stroke-dasharray:1}@media not (prefers-reduced-motion:reduce){.fm .tl{animation:fm-line .5s ease-out both}.fm .tw{animation:fm-pop .45s ease-out both}.fm .tp{transform-box:fill-box;transform-origin:center;animation:fm-pulse 1.1s ease-in-out infinite alternate both}.fm .go2{animation:fm-go 1.5s ease-in-out both}.fm .glow{animation:fm-glow .8s ease-in-out infinite alternate}.fm .new{animation:fm-in .5s ease-out both}}' +
 '@keyframes fm-line{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes fm-pop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes fm-pulse{from{opacity:.55;transform:scale(.7)}to{opacity:1;transform:scale(1.35)}}@keyframes fm-go{from{transform:translate(var(--x),var(--y))}to{transform:none}}@keyframes fm-glow{from{opacity:.25}to{opacity:1}}@keyframes fm-in{from{opacity:0}}</style>');
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function keep(b, id, v) { if (b && b.S && b.S()) { b.S().v[id] = v; b.save(); } }
function svg(f, vb, over) { return '<svg viewBox="' + vb.join(' ') + '" role="img" aria-label="' + f.alt + '">' + f.more + (over || '') + '</svg>'; }
var KIND = { father: ['#0b5c80', '#fff'], mother: ['#b3141b', '#fff'], '': ['#FFD100', '#000'] };
function line(x, y, px, py, wait, z) {
  var d = ' style="animation-delay:' + (wait || 0) + 's"';
  return '<path class="tl"' + d + ' pathLength="1" d="M' + x + ' ' + y + 'L' + px + ' ' + py + '" stroke="#000" stroke-width="' + z / 8 + '" fill="none"/><circle class="tp"' + d + ' cx="' + px + '" cy="' + py + '" r="' + z / 3.4 + '" fill="#FFD100" stroke="#000" stroke-width="' + z / 12 + '"/>';
}
function box(s, x, y, wait, kind, z) {
  var L = s.split('|'), h = (L.length - 1) * z * 1.2, c = KIND[kind || ''], w = Math.max.apply(null, L.map(function (l) { return l.length; })) * z * .56 + z;
  return '<g class="tw" style="animation-delay:' + (wait || 0) + 's"><rect x="' + (x - w / 2) + '" y="' + (y - z * .75 - h / 2) + '" width="' + w + '" height="' + (z * 1.5 + h) + '" rx="' + z / 3 + '" fill="' + c[0] + '" stroke="#000" stroke-width="' + z / 14 + '"/>' + L.map(function (l, i) { return '<text x="' + x + '" y="' + (y + z * .36 - h / 2 + i * z * 1.2) + '" font-size="' + z + '" text-anchor="middle" fill="' + c[1] + '">' + l + '</text>'; }).join('') + '</g>';
}
function tag(s, x, y, px, py, wait, kind, z) { z = z || 24; return (px === undefined || px === null ? '' : line(x, y, px, py, wait, z)) + box(s, x, y, wait, kind, z); }
function tag2(s, x, y, px, py, qx, qy, wait, kind, z) { z = z || 24; return line(x, y, px, py, wait, z) + line(x, y, qx, qy, wait, z) + box(s, x, y, wait, kind, z); }
function pop(s, x, y, wait, col, z) { return '<text class="tw fmw" style="animation-delay:' + (wait || 0) + 's" x="' + x + '" y="' + y + '" font-size="' + (z || 28) + '" text-anchor="middle" fill="' + (col || '#000') + '">' + s + '</text>'; }
function cut(src, w, h, r, o) {
  o = o || {}; var id = 'fmc' + (++cuts), at = o.at || [0, 0], f = o.from;
  return '<g' + (f ? ' class="go2" style="--x:' + f[0] + 'px;--y:' + f[1] + 'px;animation-delay:' + (o.wait || 0) + 's"' : '') + '><clipPath id="' + id + '"><rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '"/></clipPath><g clip-path="url(#' + id + ')"><image href="' + src + '" x="' + at[0] + '" y="' + at[1] + '" width="' + w + '" height="' + h + '"/></g></g>';
}
function pale(x, y, w, h, much) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" fill-opacity="' + (much || .86) + '"/>'; }
function ball(d, words, col, o) {   // without motion it stands at the end of its path
  o = o || {}; var z = o.r || 30, p = d.trim().split(/[ ,]+/).slice(-2).map(parseFloat), id = 'b' + (++cuts);
  return '<g' + (STILL ? ' transform="translate(' + p + ')"' : ' opacity="0"') + '><circle r="' + z + '" fill="' + col + '" stroke="#fff" stroke-width="4"/><text y="' + z * .36 + '" font-size="' + z + '" text-anchor="middle" fill="#fff">' + words + '</text>' +
    (STILL ? '' : '<animateMotion path="' + d + '" dur="' + (o.secs || 6) + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;' + (o.a || .05) + ';' + (o.z || .7) + ';1"/><animate attributeName="opacity" dur="' + (o.secs || 6) + 's" repeatCount="indefinite" calcMode="discrete" values="0;1;1" keyTimes="0;' + (o.a || .05) + ';1"/>') + '</g>';
}
// SMIL counts from the moment the page opened: each new picture starts its own clock
function clock(el) { var s = el.querySelector('svg'); if (s && s.setCurrentTime) s.setCurrentTime(0); }
function film(id, F, o) { o = o || {}; return function (el, saved, b) {
  var i = Math.max(0, Math.min(F.length - 1, +obj(saved).i || 0)), far = Math.max(i, Math.min(F.length - 1, +obj(saved).far || 0));
  function draw() {
    var f = F[i], small = (el.clientWidth || 999) < 600;
    el.innerHTML = '<div class="fm"><p class="say msg" role="status"><b>' + (i + 1) + ' of ' + F.length + '.</b> ' + f.say + '</p><div class="row"><button type="button" data-r="-1"' + (i ? '' : ' disabled') + '>← One back</button><button type="button" data-r="1"' + (i < F.length - 1 ? '' : ' disabled') + (far < F.length - 1 ? ' class="nudge"' : '') + '>Next picture →</button><button type="button" data-r="0">↻ Play again</button></div>' +
      (o.moves ? '<p class="mvf"><b>Moves:</b> ' + o.moves.map(function (m, k) { return '<span' + (k === f.mv ? ' class="on"' : k < f.mv ? ' class="was"' : '') + '>' + m + '</span>'; }).join('<i>→</i>') + '</p>' : '') + '<div class="new fp">' + svg(f, small && f.pv || f.vb) + '</div></div>'; clock(el);
  }
  el.addEventListener('click', function (e) { var g = e.target.closest('[data-r]'); if (!g) return; var k = +g.getAttribute('data-r'); i = Math.max(0, Math.min(F.length - 1, i + k)); far = Math.max(far, i); draw(); keep(b, id, { i: i, far: far }); var n = el.querySelector('[data-r="' + k + '"]'); (n.disabled ? el.querySelector('[data-r="' + -k + '"]') : n).focus({ preventScroll: true }); });
  draw(); return { data: function () { return { i: i, far: far }; }, check: function () { return far === F.length - 1 ? { ok: true } : { ok: false, say: 'Look at all ' + F.length + ' pictures first.' }; } };
}; }
function tap(id, T) { return function (el, saved, b) {
  var n = Math.max(0, Math.min(T.length, +obj(saved).n || 0)), got = [], say = '';
  function store() { keep(b, id, { n: n }); }
  function draw(at) {
    var over = n >= T.length, t = T[over ? T.length - 1 : n], on = over ? t.want : got;
    el.innerHTML = '<div class="fm"><p class="say msg" role="status">' + (over ? '<b>✓ ' + t.ok + '</b>' : (n && !got.length && !say ? '<b>✓ ' + T[n - 1].ok + '</b><br>' : '') + (T.length > 1 ? '<b>' + (n + 1) + ' of ' + T.length + '.</b> ' : '') + t.q + (got.length ? ' <b>One is right. Now the other.</b>' : '') + (say ? '<br>' + say : '')) + '</p><div class="row"><button type="button" data-t="-1"' + (n || got.length ? '' : ' disabled') + '>← One back</button></div><div class="fp">' +
      svg(t, t.vb, t.hits.map(function (h, k) { return '<rect class="hit' + (on.indexOf(k) > -1 ? ' got' : '') + '" data-h="' + k + '" x="' + h[0] + '" y="' + h[1] + '" width="' + h[2] + '" height="' + h[3] + '" rx="8"' + (over ? '' : ' tabindex="0" role="button" aria-label="' + h[4] + '"') + '/>'; }).join('')).replace('role="img"', 'role="group"') + '</div></div>';
    if (at !== undefined) { var f = el.querySelector('[data-h="' + at + '"][tabindex]') || el.querySelector('[data-t]'); if (f) f.focus({ preventScroll: true }); }
  }
  function hit(k) {
    if (n >= T.length || got.indexOf(k) > -1) return; var t = T[n]; say = '';
    if (t.want.indexOf(k) < 0) say = 'Not this one. ' + t.hint; else { got.push(k); if (got.length === t.want.length) { got = []; n++; store(); } }
    draw(k);
  }
  el.addEventListener('click', function (e) { var h = e.target.closest('[data-h]'), t = e.target.closest('[data-t]'); if (h) hit(+h.getAttribute('data-h')); else if (t) { say = ''; if (got.length) got.pop(); else { n = Math.max(0, n - 1); store(); } draw(-1); } });
  el.addEventListener('keydown', function (e) { var h = e.target.closest('[data-h]'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hit(+h.getAttribute('data-h')); } });
  draw(); return { data: function () { return { n: n }; }, check: function () { return n >= T.length ? { ok: true } : { ok: false, say: 'Tap the picture first. ' + T[n].hint }; } };
}; }
// h = what the student did: t = turned, d = divided. Everything else follows from it
function turn(id, o) { return function (el, saved, b) {
  var h = /^[td]{1,9}$/.test(obj(saved).h) ? obj(saved).h : '', last = '';
  function at() { var side = 0, got = [0, 0]; h.split('').forEach(function (k) { if (k === 't') side = 1 - side; else got[side] = 1; }); return { side: side, got: got, down: /d$/.test(h) }; }
  function draw() {
    var s = at(), v = o.views[s.side], n = 2 * (s.got[0] + s.got[1]), say = n === 4 ? '<b>✓ All 4 kinds.</b> One pair turned around, and there are two new kinds.' : s.down ? '<b>2 kinds.</b> The cell can make 2 more. What do you have to change?' : h ? 'You turned the ' + o.pair + '. The other pair did not move. Now divide.' : 'Divide the cell. Which kinds come out?';
    el.innerHTML = '<div class="fm"><p class="say msg" role="status">' + say + '</p><div class="row"><button type="button" data-u="b"' + (h ? '' : ' disabled') + '>← One back</button><button type="button" data-u="t"' + (n === 4 ? ' disabled' : '') + '>↻ Turn the ' + o.pair + '</button><button type="button" data-u="d"' + (s.down ? ' disabled' : '') + '>Divide ↓</button></div>' +
      '<div class="tray"><b>Kinds found: ' + n + ' of 4</b><div>' + o.kinds.map(function (k, i) { var on = s.got[i > 1 ? 1 : 0]; return '<span class="' + (on ? 'on' : '') + '">' + (on ? k : '?') + '</span>'; }).join('') + '</div></div><div class="fp">' + svg({ alt: v.alt + (s.down ? '. Below: two cells, then four cells' : ''), more: s.down ? v.down : v.top(last === 't') }, v.vb) + '</div></div>'; clock(el);
  }
  el.addEventListener('click', function (e) { var g = e.target.closest('[data-u]'); if (!g || g.disabled) return; var k = g.getAttribute('data-u'); if (k === 'b' || (k === 't' && /t$/.test(h))) h = h.slice(0, -1); else h += k; last = k; draw(); keep(b, id, { h: h }); var f = el.querySelector('[data-u="' + k + '"]'); (f.disabled ? el.querySelector('[data-u]:not([disabled])') : f).focus({ preventScroll: true }); });
  draw(); return { data: function () { return { h: h }; }, check: function () { var g = at().got; return g[0] && g[1] ? { ok: true } : { ok: false, say: 'Find all four kinds first. Divide, turn the ' + o.pair + ', then divide again.' }; } };
}; }
function path(names, ways, list) {
  list.forEach(function (st, i) { var was = st.mount, y = ways[i]; st.mount = function (a, c, d) {
    var p = document.querySelector('main .where'); if (p && y) p.innerHTML = '<span class="wayf">' + names.map(function (n, k) { return '<span' + (k === y[0] ? ' class="on" aria-current="step"' : k < y[0] ? ' class="was"' : '') + '>' + (k < y[0] ? '✓ ' : '') + n + '</span>'; }).join('<i>→</i>') + '</span><span class="sof">' + (y[1] ? '<b>So far:</b> ' + y[1] + ' ' : '') + '<b>Now:</b> ' + y[2] + '</span>';
    if (was) return was.call(st, a, c, d); }; });
  return list;
}
// for the tests and the "show me": every picture of a film once
function all(d) { for (var k = 0, n; k < 20 && (n = d.querySelector('[data-r="1"]')) && !n.disabled; k++) n.click(); }
function hits(list) { return function (d) { list.forEach(function (k) { var h = d.querySelector('[data-h="' + k + '"]'); if (h) h.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); }; }   // the same for tap
window.LabFilm = { hits: hits, film: film, tap: tap, turn: turn, tag: tag, tag2: tag2, pop: pop, cut: cut, pale: pale, ball: ball, path: path, all: all };
})();

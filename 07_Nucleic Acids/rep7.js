/* Lab 7 Pre-Lab, How DNA Is Copied. Tools on the textbook pictures, with labels that move (Stephen, 12/25/2026: without them the pictures are not useful) (Stephen's plan, 12/25/2026). Raise ?v= in prelab/copy-dna.html when this changes.
 * Rep7.film(id, frames) = one picture at a time: { src, w, h, vb, alt, more: svg on top, say }.
 * Rep7.film(id, frames, { moves, known }) = the same, with the moves and the players over the picture. Rep7.FORK, Rep7.SEE = Figure 16.17 and its spots.
 * Load after bench.js and know.js, before the page's own script. */
(function () {
'use strict';
document.head.insertAdjacentHTML('beforeend', '<style>.r7{display:grid;gap:6px 16px}.r7 svg{display:block;width:100%;height:auto;background:#fff}.lb main .r7 .say{margin:0}.lb main .r7 .row{margin:0}.r7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700}.lb main .r7 ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}.lb main .r7 li{display:grid;grid-template-columns:18px minmax(0,1fr);gap:8px;padding:4px 0;border-bottom:1px solid var(--line)}.r7 li i{width:18px;height:18px;margin-top:4px;border-radius:50%;border:1px solid #000}.r7 .x7{font-weight:700;border:2px solid #4b2a86;border-radius:10px;padding:0 7px;white-space:nowrap}.r7 .tall svg{max-height:max(200px,46vh)}@media(min-width:700px){.lb main .r7 ol{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 16px}}@media not (prefers-reduced-motion:reduce){.r7 .new7{animation:r7-in .6s ease-out both}}@keyframes r7-in{from{opacity:0}}</style>');
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function keep(b, id, v) { if (b && b.S && b.S()) { b.S().v[id] = v; b.save(); } }
function img(f, more) { return '<svg viewBox="' + f.vb.join(' ') + '" role="img" aria-label="' + f.alt + '"><image href="' + f.src + '" width="' + f.w + '" height="' + f.h + '"/>' + (f.more || '') + (more || '') + '</svg>'; }
// a label that moves: the pointer is drawn from the words to the structure, then the words appear and the spot pulses. kind: old, new, or nothing = yellow
var TAG = { old: ['#0b5c80', '#fff'], new: ['#d3e3f1', '#000'], '': ['#FFD100', '#000'] };
function tag(s, x, y, px, py, wait, kind, z) {
  z = z || 24; var L = s.split('|'), h = (L.length - 1) * z * 1.2, c = TAG[kind || ''], w = Math.max.apply(null, L.map(function (l) { return l.length; })) * z * .56 + z, d = ' style="animation-delay:' + (wait || 0) + 's"', far = Math.round(Math.hypot(px - x, py - y));
  return '<g class="tg"><path class="tl"' + d + ' pathLength="1" d="M' + x + ' ' + y + 'L' + px + ' ' + py + '" stroke="#000" stroke-width="' + z / 8 + '" fill="none"/>' + (far ? '<circle class="tp"' + d + ' cx="' + px + '" cy="' + py + '" r="' + z / 3 + '" fill="#FFD100" stroke="#000" stroke-width="' + z / 12 + '"/>' : '') + '<g class="tw"' + d + '><rect x="' + (x - w / 2) + '" y="' + (y - z * .75 - h / 2) + '" width="' + w + '" height="' + (z * 1.5 + h) + '" rx="' + z / 3 + '" fill="' + c[0] + '" stroke="#000" stroke-width="' + z / 14 + '"/>' + L.map(function (l, i) { return '<text x="' + x + '" y="' + (y + z * .36 - h / 2 + i * z * 1.2) + '" font-size="' + z + '" text-anchor="middle" fill="' + c[1] + '">' + l + '</text>'; }).join('') + '</g></g>';
}
function pop(s, x, y, wait, col, z) { return '<text class="tw" style="animation-delay:' + (wait || 0) + 's" x="' + x + '" y="' + y + '" font-size="' + (z || 28) + '" text-anchor="middle" fill="' + (col || '#fff') + '">' + s + '</text>'; }
function still(f) { return '<div class="r7"><div class="tall">' + img(f) + '</div></div>'; }
document.head.insertAdjacentHTML('beforeend', '<style>.r7 .tl{stroke-dasharray:1}@media not (prefers-reduced-motion:reduce){.r7 .tl{animation:r7-line .5s ease-out both}.r7 .tw{animation:r7-pop .45s ease-out both}.r7 .tp{transform-box:fill-box;transform-origin:center;animation:r7-pulse 1.1s ease-in-out infinite alternate both}.r7 .slide{animation:r7-slide 1.1s ease-in-out both}.r7 .glow{animation:r7-glow .8s ease-in-out infinite alternate}.r7 .run{stroke-dasharray:22 22;animation:r7-run 1s linear infinite}}@keyframes r7-line{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes r7-pop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes r7-pulse{from{opacity:.55;transform:scale(.7)}to{opacity:1;transform:scale(1.35)}}@keyframes r7-slide{from{opacity:var(--o,1);transform:translateX(var(--x))}to{opacity:1;transform:none}}@keyframes r7-glow{from{opacity:.25}to{opacity:1}}@keyframes r7-run{to{stroke-dashoffset:-44}}</style>');
// moves: the steps of the dance, the current one is dark. cast: the players that are on the picture so far; a frame has mv (which move) and who (its players)
var CAST = { topo: ['topoisomerase', '#3fa9d6'], helicase: ['helicase', '#4caf50'], ssb: ['binding proteins', '#9a9a9a'], primase: ['primase', '#e6399b'], pol: ['DNA polymerase III', '#f0644b'], poli: ['DNA polymerase I', '#f5b942'], ligase: ['DNA ligase', '#2aa79b'] };
function strips(F, i, o) {
  var known = (o.known || []).slice(), now = F[i].who || [], all;
  F.slice(0, i + 1).forEach(function (f) { (f.who || []).forEach(function (k) { if (known.indexOf(k) < 0) known.push(k); }); }); all = known.length;
  return '<p class="mv7"><b>Moves:</b> ' + o.moves.map(function (m, k) { return '<span' + (k === F[i].mv ? ' class="on"' : k < F[i].mv ? ' class="was"' : '') + '>' + m + '</span>'; }).join('<i>→</i>') + '</p><p class="mv7"><b>Players: ' + all + '</b> ' + known.map(function (k) { return '<span class="pl' + (now.indexOf(k) > -1 ? ' on' : '') + '"><i style="background:' + CAST[k][1] + '"></i><em>' + CAST[k][0] + '</em>' + ((o.known || []).length && o.known.indexOf(k) < 0 ? ' <u>new</u>' : '') + '</span>'; }).join('') + '</p>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .r7 .mv7{margin:0;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;color:#000}.strip7{display:flex;flex-wrap:wrap;gap:4px 24px}.mv7 span{border:2px solid #4b2a86;border-radius:9px;padding:0 9px;color:#000;background:#fff}.mv7 .was{background:#e4dcf3}.mv7 .on{background:#4b2a86;color:#fff;font-weight:700}.mv7 .pl{display:inline-flex;gap:6px;align-items:center;border-color:#777}.mv7 .pl.on{background:#FFD100;color:#000;border-color:#000}.mv7 .pl i{width:15px;height:15px;border-radius:50%;border:1px solid #000}.mv7 em{font-style:normal}@media(max-width:600px){.lb main .r7 .mv7{gap:3px 4px;font-size:.9rem}.mv7 i{font-style:normal}.strip7 p:first-child i{display:none}.mv7 span{padding:0 6px}}.mv7 u{text-decoration:none;font-weight:700;border-left:2px solid #000;padding-left:6px}</style>');
// a frame with ask = { q, opts, a, who: { opts, a } } is shown only after the student says what has to happen and then which protein does it (Stephen, 12/26/2026)
function film(id, F, o) { return function (box, saved, b) {
  var i = Math.max(0, Math.min(F.length - 1, +obj(saved).i || 0)), far = Math.max(i, Math.min(F.length - 1, +obj(saved).far || 0));
  var got = [].concat(obj(saved).got || []), ask = -1, note = '', who = 0;
  if (F[0].ask && !far && got.indexOf(0) < 0) ask = 0;
  function mem() { return { i: i, far: far, got: got }; }
  function draw() {
    var q = ask > -1 && F[ask].ask, f = ask === 0 ? Object.assign({}, F[0], { more: '' }) : F[i];
    var top = q ? '<p class="say msg" role="status">' + (who ? '<b>✓ ' + q.opts[q.a] + '.</b><br>' + q.q + '<br><b>Which protein does it?</b>' : '<b>What has to happen?</b> ' + q.q) + '</p><div class="row">' + (who ? q.who : q).opts.map(function (t, k) { return '<button type="button" class="opt" data-' + (who ? 'pw' : 'pa') + '="' + k + '">' + t + '</button>'; }).join('') + '</div>' + (note ? '<p class="msg bad" role="status">' + note + '</p>' : '') :
      '<p class="say msg" role="status"><b>' + (i + 1) + ' of ' + F.length + '.</b> ' + F[i].say + '</p>';
    box.innerHTML = '<div class="r7">' + top + '<div class="row"><button type="button" data-r="-1"' + (i ? '' : ' disabled') + '>← One back</button><button type="button" data-r="1"' + (!q && i < F.length - 1 ? '' : ' disabled') + (far < F.length - 1 ? ' class="nudge"' : '') + '>Next picture →</button><button type="button" data-r="0">↻ Play again</button></div>' + (o && ask !== 0 ? '<div class="strip7">' + strips(F, i, o) + '</div>' : '') + '<div class="new7 tall">' + img(f.pv && (box.clientWidth || 999) < 600 ? Object.assign({}, f, { vb: f.pv }) : f) + '</div></div>';
  }
  box.addEventListener('click', function (e) {
    var p = e.target.closest('[data-pa],[data-pw]');
    if (p) {
      var A = F[ask].ask;
      if (who ? +p.getAttribute('data-pw') !== A.who.a : +p.getAttribute('data-pa') !== A.a) { note = who ? 'Not yet. Which protein has that job?' : 'Not yet. Read the problem again.'; draw(); return box.querySelector(who ? '[data-pw]' : '[data-pa]').focus({ preventScroll: true }); }
      if (!who && A.who) { who = 1; note = ''; draw(); return box.querySelector('[data-pw]').focus({ preventScroll: true }); }
      who = 0;
      got.push(ask); i = ask; far = Math.max(far, i); ask = -1; note = ''; draw(); keep(b, id, mem()); var m = box.querySelector('[data-r="1"]:not([disabled])') || box.querySelector('[data-r="0"]'); return m.focus({ preventScroll: true });
    }
    var g = e.target.closest('[data-r]'); if (!g) return; var k = +g.getAttribute('data-r'), to = Math.max(0, Math.min(F.length - 1, i + k)); note = ''; who = 0;
    if (!k && ask > -1) return draw();   // Play again must not skip the question
    if (k > 0 && to > far && F[to].ask && got.indexOf(to) < 0) ask = to; else { ask = -1; i = to; far = Math.max(far, i); }
    draw(); keep(b, id, mem()); var n = ask > -1 ? box.querySelector('[data-pa],[data-pw]') : box.querySelector('[data-r="' + k + '"]'); if (n.disabled) n = box.querySelector('[data-r="' + -k + '"]'); n.focus({ preventScroll: true });
  });
  draw(); return { data: mem, check: function () { return far === F.length - 1 ? { ok: true } : { ok: false, say: 'Look at all ' + F.length + ' pictures first.' }; } };
}; }
// goes through a film the way a student does (used by the page's play)
function playFilm(F) { return function (d) { for (var n = 0, x; n < 40; n++) { var p = d.querySelector('[data-pa],[data-pw]'); if (p) { var cur = d.querySelector('.say').textContent; x = F.filter(function (f) { return f.ask && cur.indexOf(f.ask.q.replace(/<[^>]+>/g, '')) > -1; })[0]; p = d.querySelector(p.hasAttribute('data-pw') ? '[data-pw="' + x.ask.who.a + '"]' : '[data-pa="' + x.ask.a + '"]'); } else p = d.querySelector('[data-r="1"]:not([disabled])'); if (!p) break; p.click(); } }; }
// Figure 16.17 without the small overview; the numbers of the pieces are the ones in the book
var NUM = [[453, 512, 5], [652, 567, 4], [928, 605, 3], [1072, 608, 2], [1243, 609, 1]].map(function (n) { return '<text x="' + n[0] + '" y="' + (n[1] + 7) + '" font-size="20" text-anchor="middle">' + n[2] + '</text>'; }).join('');
var KEY = '<g font-size="25"><rect x="822" y="80" width="580" height="272" fill="#fff"/><rect x="900" y="205" width="34" height="22" fill="#0b6d96"/><text x="946" y="226">old strand</text><rect x="900" y="243" width="34" height="22" fill="#8fb4d3"/><text x="946" y="264">new strand</text><rect x="900" y="281" width="34" height="22" fill="#e2512c"/><text x="946" y="302">RNA primer</text></g>';
var TOPO = '<svg x="18" y="369" width="117" height="99" viewBox="105 170 260 220"><image href="../images/fork-start.webp" width="1402" height="530"/></svg>';
var ENDS = '<g font-size="30" text-anchor="middle"><text x="158" y="392">5′</text><text x="158" y="474">3′</text><text x="298" y="444">3′</text><text x="845" y="236">5′</text><text x="516" y="548">5′</text><text x="722" y="575">3′</text></g>';
var FORK = { src: '../images/fork-team.webp', w: 1402, h: 690, vb: [0, 185, 1402, 500], alt: 'A replication fork. The upper new strand is one long piece. The lower new strand is made of short pieces with red starts. Colored proteins sit on the DNA', more: '<g font-family="Segoe UI,Arial,sans-serif" font-weight="700">' + TOPO + KEY + NUM + ENDS + '</g>' };
var SEE = {
  topo: [['e', 76, 423, 62, 52]],
  helicase: [['e', 231, 447, 38, 34]], ssb: [['e', 248, 400, 26, 28], ['e', 305, 476, 32, 30]], primase: [['e', 396, 513, 46, 52]],
  pol: [['e', 316, 373, 54, 54], ['e', 656, 593, 48, 50]], poli: [['e', 1006, 626, 46, 40]], ligase: [['e', 1210, 632, 50, 40]],
  primer: [['l', 30, 358, 478, 386, 492], ['l', 32, 532, 554, 622, 578], ['l', 32, 742, 596, 836, 611]],
  lead: [['l', 24, 357, 372, 429, 322, 500, 282, 607, 247, 714, 230, 821, 229]], lag: [['l', 30, 632, 580, 690, 590], ['l', 32, 842, 611, 968, 620, 1164, 624, 1393, 624]]
};
window.Rep7 = { play: playFilm, film: film, tag: tag, pop: pop, still: still, FORK: FORK, SEE: SEE };
// a link from another page may open one step: copy-dna.html#s5
window.addEventListener('load', function () { var m = /^#s(\d+)$/.exec(location.hash), M = window.__mastery; if (m && M && M.STEPS[m[1] - 1]) { history.replaceState(null, '', location.pathname + location.search); M.go(m[1] - 1); } });
})();

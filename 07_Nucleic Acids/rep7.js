/* Lab 7 Pre-Lab, How DNA Is Copied. Tools on the textbook pictures, with labels that move (Stephen, 12/25/2026: without them the pictures are not useful) (Stephen's plan, 12/25/2026). Raise ?v= in prelab/copy-dna.html when this changes.
 * Rep7.film(id, frames) = one picture at a time: { src, w, h, vb, alt, more: svg on top, say }.
 * Rep7.team(id) = one problem at a time, then the protein that solves it lights up on Figure 16.17 and stays lit.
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
function film(id, F) { return function (box, saved, b) {
  var i = Math.max(0, Math.min(F.length - 1, +obj(saved).i || 0)), far = Math.max(i, Math.min(F.length - 1, +obj(saved).far || 0));
  function draw() {
    box.innerHTML = '<div class="r7"><p class="say msg" role="status"><b>' + (i + 1) + ' of ' + F.length + '.</b> ' + F[i].say + '</p><div class="row"><button type="button" data-r="-1"' + (i ? '' : ' disabled') + '>← One back</button><button type="button" data-r="1"' + (i < F.length - 1 ? '' : ' disabled') + '>Next picture →</button><button type="button" data-r="0">↻ Play again</button></div><div class="new7 tall">' + img(F[i].pv && (box.clientWidth || 999) < 600 ? Object.assign({}, F[i], { vb: F[i].pv }) : F[i]) + '</div></div>';
  }
  box.addEventListener('click', function (e) { var g = e.target.closest('[data-r]'); if (!g) return; var k = +g.getAttribute('data-r'); i = Math.max(0, Math.min(F.length - 1, i + k)); far = Math.max(far, i); draw(); keep(b, id, { i: i, far: far }); var n = box.querySelector('[data-r="' + k + '"]'); (n.disabled ? box.querySelector('[data-r="' + -k + '"]') : n).focus({ preventScroll: true }); });
  draw(); return { data: function () { return { i: i, far: far }; }, check: function () { return far === F.length - 1 ? { ok: true } : { ok: false, say: 'Look at all ' + F.length + ' pictures first.' }; } };
}; }
// Figure 16.17 without the small overview; the numbers of the pieces are the ones in the book
var NUM = [[453, 512, 5], [652, 567, 4], [928, 605, 3], [1072, 608, 2], [1243, 609, 1]].map(function (n) { return '<text x="' + n[0] + '" y="' + (n[1] + 7) + '" font-size="20" text-anchor="middle">' + n[2] + '</text>'; }).join('');
var KEY = '<g font-size="25"><rect x="822" y="80" width="580" height="272" fill="#fff"/><rect x="900" y="205" width="34" height="22" fill="#0b6d96"/><text x="946" y="226">old strand</text><rect x="900" y="243" width="34" height="22" fill="#8fb4d3"/><text x="946" y="264">new strand</text><rect x="900" y="281" width="34" height="22" fill="#e2512c"/><text x="946" y="302">RNA primer</text></g>';
var ENDS = '<g font-size="26" text-anchor="middle"><text x="100" y="392">5′</text><text x="100" y="470">3′</text><text x="298" y="444">3′</text><text x="845" y="236">5′</text><text x="516" y="548">5′</text><text x="722" y="575">3′</text></g>';
var FORK = { src: '../images/fork-team.webp', w: 1402, h: 690, vb: [0, 185, 1402, 500], alt: 'A replication fork. The upper new strand is one long piece. The lower new strand is made of short pieces with red starts. Colored proteins sit on the DNA', more: '<g font-family="Segoe UI,Arial,sans-serif" font-weight="700">' + KEY + NUM + ENDS + '</g>' };
var SEE = {
  helicase: [['e', 231, 447, 38, 34]], ssb: [['e', 248, 400, 26, 28], ['e', 305, 476, 32, 30]], primase: [['e', 396, 513, 46, 52]],
  pol: [['e', 316, 373, 54, 54], ['e', 656, 593, 48, 50]], poli: [['e', 1006, 626, 46, 40]], ligase: [['e', 1210, 632, 50, 40]],
  primer: [['l', 30, 358, 478, 386, 492], ['l', 32, 532, 554, 622, 578], ['l', 32, 742, 596, 836, 611]],
  lead: [['l', 24, 357, 372, 429, 322, 500, 282, 607, 247, 714, 230, 821, 229]], lag: [['l', 30, 632, 580, 690, 590], ['l', 32, 842, 611, 968, 620, 1164, 624, 1393, 624]]
};
var TEAM = [
  ['helicase', 'Helicase', '#4caf50', 'The two old strands are held together by hydrogen bonds.', 'It <b>unzips</b> the DNA at the fork. <b>Helic</b>- = helix.'],
  ['ssb', 'Single-strand binding proteins', '#9a9a9a', 'The open strands could close again.', 'They <b>hold</b> the single strands open.', 1],
  ['primase', 'Primase', '#e6399b', 'DNA polymerase cannot start on a bare strand. It needs a 3′ end.', 'It makes the RNA <b>primer</b>: a short start with a 3′ end.'],
  ['pol', 'DNA polymerase III', '#f0644b', 'There is a start. Now the new strand must be built.', 'It <b>adds nucleotides</b> at the 3′ end. A <b>polymer</b> is a long chain.'],
  ['poli', 'DNA polymerase I', '#f5b942', 'The primers are RNA. RNA does not belong in DNA.', 'It <b>replaces</b> the RNA with DNA.', 1],
  ['ligase', 'DNA ligase', '#2aa79b', 'The pieces lie side by side, but they are not joined.', 'It <b>joins</b> the pieces. <b>Lig</b>- = tie.']];
var NAME = { helicase: ['helicase', 130, 560, 225, 465], ssb: ['binding proteins', 135, 530, 290, 485], primase: ['primase', 480, 425, 405, 495], pol: ['DNA polymerase III', 690, 470, 660, 565], poli: ['DNA polymerase I', 1000, 520, 1006, 605], ligase: ['DNA ligase', 1210, 520, 1210, 610] };   // words, their place, the spot
function shape(s, g, col) {
  if (s[0] === 'e') return '<ellipse cx="' + s[1] + '" cy="' + s[2] + '" rx="' + (s[3] + g) + '" ry="' + (s[4] + g) + '" fill="' + col + '"/>';
  return '<polyline points="' + s.slice(2).join(' ') + '" fill="none" stroke="' + col + '" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + (s[1] + 2 * g) + '"/>';
}
function team(id) { return function (box, saved, b) {
  var n = Math.max(0, Math.min(TEAM.length, +obj(saved).n || 0)), wait = !!obj(saved).wait && n < TEAM.length, uid = 'tm' + Math.random().toString(36).slice(2);   // n = solved; wait = the last one is on the screen
  function ring(k, g, col) { return SEE[k].map(function (s) { return shape(s, g, col); }).join(''); }
  function draw() {
    var t = TEAM[n], done = TEAM.slice(0, n), last = done[n - 1], v = FORK.vb, r = ' x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '"';
    var over = '<mask id="' + uid + '" maskUnits="userSpaceOnUse"' + r + '><rect' + r + ' fill="#fff"/>' + done.map(function (d) { return ring(d[0], 0, '#000'); }).join('') + '<rect x="890" y="195" width="300" height="120" fill="#000"/></mask><g mask="url(#' + uid + ')"><rect' + r + ' fill="#fff" opacity=".62"/>' + (last ? '<g class="new7">' + ring(last[0], 8, '#FFD100') + '</g>' : '') + '</g>';
    var f = FORK, s = last && SEE[last[0]][last[0] === 'pol' ? 1 : 0]; if (s && (box.clientWidth || 999) < 600) { f = Object.assign({}, FORK); f.vb = [Math.max(0, Math.min(882, s[1] - 260)), Math.max(185, Math.min(375, s[2] - 150)), 520, 300]; }   // on a phone: close to the protein
    box.innerHTML = '<div class="r7">' +
      (wait || n === TEAM.length ? '<p class="say msg ok" role="status"><b>' + last[1] + '.</b> ' + last[4] + '</p>' : '<p class="say msg" role="status"><b>Problem ' + (n + 1) + ' of ' + TEAM.length + '.</b> ' + t[3] + '</p>') +
      '<div class="row">' + (n === TEAM.length ? '' : wait ? '<button type="button" class="go" data-t7="next">Next problem</button>' : '<button type="button" class="go" data-t7="show">Who solves it?</button>') + (n ? '<button type="button" data-t7="again">Start again</button>' : '') + '</div><div class="tall">' + img(f, over + (last ? tag.apply(null, NAME[last[0]].concat([.4, '', 28])) : '')) + '</div>' +
      (n ? '<ol>' + done.map(function (d) { return '<li><i style="background:' + d[2] + '"></i><span><b>' + d[1] + '</b>' + (d[5] ? ' <span class="x7">extra</span>' : '') + '<br>' + d[4].split('. <b>')[0].replace(/\.$/, '') + '.</span></li>'; }).join('') + '</ol>' : '') + '</div>';
  }
  box.addEventListener('click', function (e) {
    var g = e.target.closest('[data-t7]'), k = g && g.getAttribute('data-t7'); if (!k) return;
    if (k === 'show') { n++; wait = n < TEAM.length; } else if (k === 'next') wait = false; else { n = 0; wait = false; }
    draw(); keep(b, id, { n: n, wait: wait }); var f = box.querySelector('.go') || box.querySelector('[data-t7]'); if (f) f.focus({ preventScroll: true });
  });
  draw(); return { data: function () { return { n: n, wait: wait }; }, check: function () { return n === TEAM.length ? { ok: true } : { ok: false, say: 'Solve all ' + TEAM.length + ' problems first.' }; } };
}; }
window.Rep7 = { film: film, tag: tag, pop: pop, still: still, team: team, FORK: FORK, SEE: SEE };
// a link from another page may open one step: copy-dna.html#s5
window.addEventListener('load', function () { var m = /^#s(\d+)$/.exec(location.hash), M = window.__mastery; if (m && M && M.STEPS[m[1] - 1]) { history.replaceState(null, '', location.pathname + location.search); M.go(m[1] - 1); } });
})();

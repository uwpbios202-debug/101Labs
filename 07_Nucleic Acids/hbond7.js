/* Lab 7, Build DNA, step "Questions 2, 6 and 7": why the manual asks for water and ammonia (Stephen, 12/27/2026). One DNA rung, one hydrogen bond close up, then water and ammonia with the same kind of bond.
 * Use: <div data-hbond7></div> inside an item. Nothing is saved. Raise ?v= in build-dna.html when this changes.
 * Pictures: cut out of Campbell Figure 16.8 (images/hb-rung.webp) and Figure 2.14 (hb-water.webp, hb-ammonia.webp), not redrawn. The numbers below are the points of those figures. */
(function () {
'use strict';
var IMG = '../images/', W = 700, LAST = 6, PINK = '#c4007a';
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .h7{display:grid;gap:8px 16px}.lb main .h7 svg{display:block;width:100%;max-width:min(100%,56vh);height:auto;border:1px solid #111;border-radius:8px;background:#fff}.h7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;fill:#000;font-size:30px;stroke:#fff;stroke-width:7px;paint-order:stroke;stroke-linejoin:round}.lb main .h7 .say{margin:0;min-height:5em}.lb main .h7 .row{margin:0 0 8px}.lb main .h7 .tiny{margin:4px 0 0}' +
  '@media(min-width:560px){.lb main .h7{grid-template-columns:minmax(0,min(56vh,55%)) minmax(0,1fr);align-items:start}.lb main .h7 .txt{order:2}.lb main .h7 .say{min-height:0}}' +
  '.h7 .mv{transition:transform .9s ease-in-out,opacity .5s ease-in-out}.h7 .hid{opacity:0}.h7 .rg{fill:none;stroke:' + PINK + ';stroke-width:2.5;transform-box:fill-box;transform-origin:center}.h7 [data-g="mol"] .rg{stroke-width:6}.h7 .rw{fill:none;stroke:#fff;stroke-width:12}.h7 .rg.gold{fill:#FFD100;stroke:none;mix-blend-mode:multiply;transform-box:fill-box;transform-origin:center}.h7 .rg.on{animation:h7-r .6s ease-in-out .8s 4 alternate both}@keyframes h7-r{from{transform:scale(.8);opacity:.4}to{transform:scale(1.1);opacity:1}}' +
  '@media (prefers-reduced-motion:reduce){.h7 .mv{transition:none}.h7 .rg.on{animation:none}}</style>');

var SAY = [
  '<b>One rung of your ladder:</b> adenine with thymine.<br>The dotted lines are the <b>hydrogen bonds</b>.<br>The upper one goes to an oxygen (O).<br>The lower one goes to a nitrogen (N). <b>Look at the lower one.</b>',
  '<b>Now come closer.</b> One hydrogen bond has two sides:<br>a <b>hydrogen</b> atom of thymine,<br>a <b>nitrogen</b> atom of adenine.',
  '<b>Why do they attract?</b><br>The hydrogen has a partial positive charge (<b>δ+</b>).<br>The nitrogen has a partial negative charge (<b>δ−</b>).<br>δ+ and δ− attract. That is the hydrogen bond.',
  '<b>Now a small molecule: water (H₂O).</b><br>Its hydrogen is <b>δ+</b>, like the hydrogen in your rung.',
  '<b>Another small molecule: ammonia (NH₃).</b><br>Its nitrogen is <b>δ−</b>, like the nitrogen in your rung.',
  '<b>They come near.</b><br>The δ+ hydrogen of water and the δ− nitrogen of ammonia attract.<br>The dotted line is the <b>hydrogen bond</b>.',
  '<b>Look at both: the same kind of bond.</b><br>Hydrogen on one side, nitrogen on the other.<br>This is the kind of bond that holds your DNA rungs together.<br><b>Now sketch it yourself</b>, with water and ammonia. Tap Go on.'
];
var ALT = ['Adenine and thymine, joined by two dotted lines', 'One hydrogen bond close up: hydrogen of thymine, dotted line, nitrogen of adenine', 'The same bond: the hydrogen is partially positive, the nitrogen is partially negative', 'A water molecule: one oxygen and two hydrogens', 'A water molecule and an ammonia molecule, not joined yet', 'Water and ammonia: a dotted line from a hydrogen of water to the nitrogen of ammonia', 'Side by side: the DNA rung, and water with ammonia. In both, a dotted line joins a hydrogen and a nitrogen'];

function ring(k, cx, cy, rx, ry) { var a = ' cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (ry || rx) + '"/>'; return '<g class="mv hid" data-r="' + k + '">' + (k === 'an' ? '<ellipse class="rw"' + a : '') + '<ellipse class="' + (ry ? 'gold rg' : 'rg') + '"' + a + '</g>'; }
function lab(k, t, a) { return '<g class="mv hid" data-l="' + k + '"><text text-anchor="' + (a || 'middle') + '">' + [].concat(t).map(function (s, i) { return '<tspan x="0" dy="' + (i ? 36 : 0) + '">' + s + '</tspan>'; }).join('') + '</text></g>'; }

var k = 0, seen = 0;
function make(box) {
  var d = document.createElement('div'), dots = ''; d.className = 'h7';
  for (var i = 0; i < 5; i++) dots += '<circle cx="622" cy="' + (452 + i * 24.6) + '" r="8"/>';     // the five dots of Figure 2.14
  d.innerHTML = '<div class="txt"><div class="row"><button type="button" class="go" data-h="1">Next →</button><button type="button" data-h="-1">← One step back</button><button type="button" data-h="0">Start again</button></div><div class="say" role="status"></div></div>' +
    '<div><svg role="img"><g class="mv" data-g="dna"><image href="' + IMG + 'hb-rung.webp" x="60" y="55" width="610" height="365"/>' + ring('up', 415, 150, 25, 13) + ring('low', 354, 274, 23, 13) + ring('dh', 393, 273, 18) + ring('dn', 315, 273, 18) + '</g>' +
    '<g class="mv hid" data-g="mol"><image href="' + IMG + 'hb-water.webp" x="456" y="8" width="416" height="420"/><g class="mv hid" data-g="dots">' + ring('gb', 622, 501, 26, 68).replace(' hid', '') + dots + '</g>' + ring('wh', 615, 376, 36) +
    '<g class="mv" data-g="nh3"><image href="' + IMG + 'hb-ammonia.webp" x="418" y="566" width="434" height="444"/>' + ring('an', 630, 718, 36) + '</g></g>' +
    lab('n', 'nitrogen') + lab('h', 'hydrogen') + lab('n2', 'δ−') + lab('h2', 'δ+') + lab('w', ['water', '(H₂O)'], 'end') + lab('a', ['ammonia', '(NH₃)'], 'end') + lab('b', 'hydrogen bond', 'start') + lab('c1', 'your DNA rung') + lab('c2', 'water and ammonia') +
    '</svg><p class="tiny">Campbell Biology, Figures 16.8 and 2.14</p></div>';
  box.appendChild(d);
  function q(s) { return d.querySelector(s); }
  function move(e, x, y, s) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)' + (s ? ' scale(' + s + ')' : ''); }
  function see(e, on) { e.classList.toggle('hid', !on); }
  function show() {
    var D = k === 0 ? [1.08, -44, -52] : k < 3 ? [1.9, -322, -329] : [0.62, -30, 95],                 // scale, x, y of the rung
      M = k < 6 ? [0.68, -35, 4] : [0.47, 230, 50], far = k === 4 ? 60 : 0;                           // and of the two molecules
    function a(x, y) { return [D[1] + x * D[0], D[2] + y * D[0]]; }
    function m(x, y) { return [M[1] + x * M[0], M[2] + y * M[0]]; }
    q('svg').setAttribute('viewBox', '0 0 ' + W + ' ' + [405, 380, 380, 345, 740, 700, 535][k]);     // as high as the picture: no empty space
    q('svg').setAttribute('aria-label', ALT[k]);
    var dna = k < 3 || k === 6, mol = k > 2, g = q('[data-g="dna"]'); see(g, dna); move(g, D[1], D[2], D[0]);
    g = q('[data-g="mol"]'); see(g, mol); move(g, M[1], M[2], M[0]);
    g = q('[data-g="nh3"]'); see(g, k > 3); move(g, 0, k === 3 ? 200 : far); see(q('[data-g="dots"]'), k > 4);
    var on = { up: k === 0, low: dna, gb: k > 4, dh: dna && k, dn: dna && k, wh: mol, an: k > 3 };
    Object.keys(on).forEach(function (n) { var r = q('[data-r="' + n + '"]'), e = r.querySelector('.rg'); see(r, on[n]); e.classList.remove('on'); if (on[n]) { e.getBoundingClientRect(); e.classList.add('on'); } });
    function put(n, vis, p, dx, dy) { var e = q('[data-l="' + n + '"]'); see(e, vis); move(e, p[0] + (dx || 0), p[1] + (dy || 0)); }
    // the names travel: first beside the atoms of the rung, then beside the atoms of water and ammonia
    if (k < 3) { put('n', k > 0, a(315, 273), 42, 100); put('h', k > 0, a(393, 273), 60, 100); put('n2', k === 2, a(315, 273), 0, -56); put('h2', k === 2, a(393, 273), 0, -56); }
    else if (k < 6) { put('h', true, m(615, 376), 180, 14); put('h2', true, m(615, 376), 278, 14); put('n', k > 3, m(735, 600 + far), 105, 6); put('n2', k > 3, m(735, 600 + far), 200, 6); }
    else { put('h', false, m(615, 376)); put('n', false, m(630, 718)); put('h2', true, m(615, 376), 88, 14); put('n2', true, m(630, 718), 88, -66); }
    put('w', k > 2 && k < 6, m(456, 190), -14, 0); put('a', k === 4 || k === 5, m(424, 730 + far), -14, 0);
    put('b', k === 5, m(622, 501), 26, 10); put('c1', k === 6, [195, 34]); put('c2', k === 6, [540, 34]);
    q('.say').innerHTML = SAY[k];
    seen = Math.max(seen, k); q('[data-h="1"]').classList.toggle('nudge', seen < LAST); q('[data-h="1"]').disabled = k === LAST; q('[data-h="-1"]').disabled = q('[data-h="0"]').disabled = !k;
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-h]'); if (!b) return; var c = +b.getAttribute('data-h');
    k = c ? Math.max(0, Math.min(LAST, k + c)) : 0; show();
    if (b.disabled) q(k ? '[data-h="-1"]' : '[data-h="1"]').focus({ preventScroll: true });
  });
  show();
}
// the page draws the question again: put the picture back, at the same click
function mount() { document.querySelectorAll('[data-hbond7]').forEach(function (x) { if (!x.querySelector('.h7')) make(x); }); }
new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true }); mount();
})();

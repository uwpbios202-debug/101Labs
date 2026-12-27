/* Lab 7, Build DNA, step Strand 1: optional "Watch it first" (Stephen, 12/26/2026). One nucleotide is put together from the kit pieces, then eight nucleotides join and make the backbone.
 * Use: <section class="card" data-chain7><h2>…</h2></section> in the side of a step: always in view, also when the step is done. Nothing is saved. Raise ?v= in build-dna.html when this changes.
 * The pieces are cut out of Stephen's photo of the real kit (12/27/2026: the fork photo in manual-pages/DNA_Replication_Offline_Package). images/kit: sugar with its peg, white tube, four base tubes, rod.
 * As in the kit, all base tubes have the same length, and the peg of a sugar goes into the white tube of the next nucleotide. A free peg = the 3′ end. */
(function () {
'use strict';
var KIT = '../images/kit/', PIC = { A: 'orange', G: 'yellow', T: 'green', C: 'blue' }, NAME = { A: 'adenine', G: 'guanine', T: 'thymine', C: 'cytosine' };
var SEQ = 'ATGCCATG'.split(''), N = 8, P = 110, PEG = 28, X = 100, RAIL = 130, W = 400, H = 200, LAST = 12;
var ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .c7{display:grid;gap:8px 16px;margin-top:8px}.lb main .c7 svg{display:block;width:100%;max-width:min(100%,56vh);height:auto;border:0;border-radius:8px;background:#d7e6ee}.c7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;fill:#000}.lb main .c7 .say{margin:0;min-height:4.7em}.lb main .c7 .row{margin:0}' +
  '@media(min-width:560px){.lb main .c7{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start}.lb main .c7 .txt{order:2}.lb main .c7 .say{min-height:0}}' +
  '.c7 .mv{transition:transform .9s ease-in-out,opacity .5s ease-in-out}.c7 .hid{opacity:0}.c7 [data-b] text{transition:font-size .9s ease-in-out}.c7 .ring{fill:none;stroke:#c4007a;stroke-width:4;transform-box:fill-box;transform-origin:center}.c7 .ring.on{animation:c7-r .6s ease-in-out .8s 4 alternate both}.c7 .rail{fill:none;stroke:#FFD100;stroke-width:36;stroke-linecap:round;opacity:0;transition:opacity .8s}.c7 .rail.on{opacity:.75}@keyframes c7-r{from{transform:scale(.7);opacity:.4}to{transform:scale(1.25);opacity:1}}' +
  '@media (prefers-reduced-motion:reduce){.c7 .mv,.c7 .rail{transition:none}.c7 .ring.on{animation:none}}</style>');

function img(n, x, y, w, h) { return '<image href="' + KIT + n + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>'; }
function unit(b, i) {     // units = the points of the photo. The white tube is drawn over the peg of the sugar above it
  var y = i * P;
  return '<g class="mv" data-u="' + i + '"><g class="mv" data-b>' + img(PIC[b], X + 26, y + 87, 78, 15) + '<text x="' + (X + 109) + '" y="' + (y + 94.5) + '" dominant-baseline="central">' + b + '</text></g>' + img('sugar', X - 4, y + 78, 31.6, 59.6) + '<g class="mv" data-p>' + img('white', X - 5, y, 10.4, 83) + '</g></g>';
}
function lab(k, a, lines) { return '<g class="mv hid" data-l="' + k + '"><text text-anchor="' + a + '" font-size="19">' + lines.map(function (s, i) { return '<tspan x="0" dy="' + (i ? 22 : 0) + '">' + s + '</tspan>'; }).join('') + '</text></g>'; }

function say(k) {
  if (k === 0) return 'Three pieces from your kit:<br>black pentagon = <b>sugar</b><br>white tube = <b>phosphate group</b><br>colored tube = <b>base</b>';
  if (k === 1) return 'The <b>phosphate group</b> joins the <b>sugar</b>.';
  if (k === 2) return 'The <b>base</b> joins the <b>sugar</b>. This base is adenine (A).<br>Now you have <b>one nucleotide</b>.';
  if (k === 3) return 'A nucleotide has two ends.<br><b>5′ end</b>: the side with the phosphate group.<br><b>3′ end</b>: the side without a phosphate group. Here the black peg is free.';
  if (k === 4) return 'Here comes the second nucleotide, with thymine (T).<br>It points the same way: <b>5′ end up</b>.';
  if (k === 5) return 'Look at the pink ring. The black peg goes into the white tube.<br>The <b>phosphate group</b> of the second nucleotide joins the <b>sugar</b> of the first.<br>This is a <b>covalent bond</b>.';
  if (k < LAST) { var n = k - 3; return 'The ' + ORD[n] + ' nucleotide joins, with ' + NAME[SEQ[n - 1]] + ' (' + SEQ[n - 1] + ').<br>Again: its <b>phosphate group</b> joins the <b>sugar</b> above.' + (n === N ? '<br>The chain has <b>eight</b>.' : ''); }
  return 'Follow the gold: phosphate, sugar, phosphate, sugar…<br>This is the <b>backbone</b>, one side rail of the ladder.<br>The <b>bases</b> are not in the rail. They point to the side.<br><b>Now build your own.</b> You choose the order.';
}

var k = 0, seen = 0;
function make(box) {
  var d = document.createElement('div'); d.className = 'c7';
  d.innerHTML = '<div class="txt"><div class="row"><button type="button" class="go" data-c="1">Next →</button><button type="button" data-c="-1">← One step back</button><button type="button" data-c="0">Start again</button></div><p class="say" role="status"></p></div>' +   // the buttons are on top: they never move
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img"><g class="mv" data-cam><path class="rail" d="M' + X + ' 20V' + (N * P + 2) + '"/>' + SEQ.map(unit).join('') + '<circle class="ring hid" r="18"/></g>' +
    lab('p', 'end', ['phosphate', 'group']) + lab('s', 'end', ['sugar']) + lab('b', 'middle', ['base']) + lab('5', 'middle', ['5′ end']) + lab('3', 'middle', ['3′ end']) + lab('r', 'end', ['backbone']) + '</svg>';
  box.appendChild(d);
  function q(s) { return d.querySelector(s); }
  function move(e, x, y, s) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)' + (s ? ' scale(' + s + ')' : ''); }
  function show() {
    var n = k < 4 ? 1 : k === 4 ? 2 : Math.min(N, k - 3), wait = k === 4 ? 24 : 0;      // n = nucleotides in the picture
    var s = Math.min(1.7, (380 + 30 * n) / (n * P + PEG)), top = k < 3 ? (k < 1 ? 48 : 8) : 32, tx = RAIL - X * s;
    function at(x, y) { return [tx + x * s, top + y * s]; }
    q('svg').setAttribute('viewBox', '0 0 ' + W + ' ' + Math.ceil(top + (n * P + PEG + wait) * s + (k < 3 ? 6 : 28)));     // as high as the picture: no empty space
    move(q('[data-cam]'), tx, top, s);
    d.querySelectorAll('[data-u]').forEach(function (g, i) { var on = i < n; g.classList.toggle('hid', !on); move(g, on ? 0 : 60, on ? (i === 1 ? wait : 0) : 70); });
    move(q('[data-u="0"] [data-p]'), 0, k < 1 ? -22 : 0); move(q('[data-u="0"] [data-b]'), k < 2 ? 16 : 0, 0);
    function put(name, on, p, dx, dy) { var g = q('[data-l="' + name + '"]'); g.classList.toggle('hid', !on); move(g, p[0] + dx, p[1] + dy); }
    put('p', k < 4, at(X - 6, k < 1 ? 16 : 38), -8, -4); put('s', k < 4, at(X - 5, 97), -8, 6); put('b', k < 4, at(X + 65 + (k < 2 ? 16 : 0), 102), 0, 20);
    put('5', k > 2, at(X, 0), 0, -9); put('3', k > 2, at(X + 1, n * P + PEG + wait), 0, 20); put('r', k === LAST, at(X - 18, N * P / 2), -6, 6);
    d.querySelectorAll('[data-b] text').forEach(function (e) { e.style.fontSize = (24 / s).toFixed(1) + 'px'; });
    var r = q('.ring'), join = k > 4 && k < LAST; r.classList.remove('on'); r.classList.toggle('hid', !join);
    if (join) { r.setAttribute('cx', X); r.setAttribute('cy', (n - 1) * P + 6); r.getBoundingClientRect(); r.classList.add('on'); }
    q('.rail').classList.toggle('on', k === LAST);
    q('svg').setAttribute('aria-label', k < 2 ? 'Kit pieces of one nucleotide: phosphate group, sugar and base' : n === 1 ? 'One nucleotide: phosphate group, sugar and base' : 'A chain of ' + (k === 4 ? 'one nucleotide, and a second one that comes near' : n + ' nucleotides. Bases from 5 prime to 3 prime: ' + SEQ.slice(0, n).join(', ')));
    q('.say').innerHTML = say(k);
    seen = Math.max(seen, k); q('[data-c="1"]').classList.toggle('nudge', seen < LAST); q('[data-c="1"]').disabled = k === LAST; q('[data-c="-1"]').disabled = q('[data-c="0"]').disabled = !k;
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]'); if (!b) return; var c = +b.getAttribute('data-c');
    k = c ? Math.max(0, Math.min(LAST, k + c)) : 0; show();
    if (b.disabled) q(k ? '[data-c="-1"]' : '[data-c="1"]').focus({ preventScroll: true });
  });
  show();
}
// step One nucleotide, "Find the materials": the photo of each piece beside its name (Stephen, 12/26/2026). No letter: that is the answer. Order = the pairs of n2 in build-dna.html
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .mt button[data-left]{display:inline-flex;align-items:center;gap:10px;padding-left:6px}.lb main .mt button[data-left]::before{content:"";flex:none;width:68px;height:48px;border-radius:6px;background:#d7e6ee center/58px auto no-repeat}' +
  [['sugar', 'auto 44px'], ['white-side'], ['orange'], ['yellow'], ['green'], ['blue'], ['rod', '16px auto']].map(function (x, i) { return '.lb main .mt button[data-left="' + i + '"]::before{background-image:url("' + KIT + x[0] + '.webp")' + (x[1] ? ';background-size:' + x[1] : '') + '}'; }).join('') + '</style>');
// the page draws its cards again after an answer: put the animation back, at the same click
function mount() { document.querySelectorAll('[data-chain7]').forEach(function (x) { if (!x.querySelector('.c7')) make(x); }); }
new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true }); mount();
// a link may open one step: build-dna.html#s3
function hash() { var m = /^#s(\d+)$/.exec(location.hash), M = window.__mastery; if (m && M && M.STEPS[m[1] - 1]) { history.replaceState(null, '', location.pathname + location.search); M.go(m[1] - 1); } }
addEventListener('load', hash); addEventListener('hashchange', hash);
})();

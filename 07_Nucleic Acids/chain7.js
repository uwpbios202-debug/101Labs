/* Lab 7, Build DNA, step Strand 1: optional "Watch it first" (Stephen, 12/26/2026). One nucleotide is put together from the kit pieces, then eight nucleotides join and make the backbone.
 * Use: <section class="card" data-chain7><h2>…</h2></section> in the side of a step: always in view, also when the step is done. Nothing is saved. Raise ?v= in build-dna.html when this changes.
 * The pieces are the kit on lab manual p. 7-2: black pentagon, white tube, colored base tubes. Same colors as models7.js. */
(function () {
'use strict';
var COL = { A: '#F5A03C', G: '#FFDF5A', T: '#6CC58A', C: '#86B9F0' }, NAME = { A: 'adenine', G: 'guanine', T: 'thymine', C: 'cytosine' };
var SEQ = 'ATGCCATG'.split(''), N = 8, P = 70, X = 100, RAIL = 130, W = 400, H = 200, LAST = 12;
var ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .c7{display:grid;gap:8px 16px;margin-top:8px}.lb main .c7 svg{display:block;width:100%;max-width:min(100%,56vh);height:auto;border:0;background:#fff}.c7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;fill:#000}.lb main .c7 .say{margin:0;min-height:4.7em}.lb main .c7 .row{margin:0}' +
  '@media(min-width:560px){.lb main .c7{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start}.lb main .c7 .txt{order:2}.lb main .c7 .say{min-height:0}}' +
  '.c7 .mv{transition:transform .9s ease-in-out,opacity .5s ease-in-out}.c7 .hid{opacity:0}.c7 .ring{fill:none;stroke:#c4007a;stroke-width:4;transform-box:fill-box;transform-origin:center}.c7 .ring.on{animation:c7-r .6s ease-in-out .8s 4 alternate both}.c7 .rail{fill:none;stroke:#FFD100;stroke-width:58;stroke-linecap:round;opacity:0;transition:opacity .8s}.c7 .rail.on{opacity:.75}@keyframes c7-r{from{transform:scale(.7);opacity:.4}to{transform:scale(1.25);opacity:1}}' +
  '@media (prefers-reduced-motion:reduce){.c7 .mv,.c7 .rail{transition:none}.c7 .ring.on{animation:none}}</style>');

function pent(y) { var p = []; for (var i = 0; i < 5; i++) { var a = (-90 + i * 72) * Math.PI / 180; p.push((X + 22 * Math.cos(a)).toFixed(1) + ',' + (y + 22 * Math.sin(a)).toFixed(1)); } return p.join(' '); }
function unit(b, i) {
  var y = i * P, w = b === 'A' || b === 'G' ? 88 : 62;     // a purine has two rings: longer, as in the ladder model
  return '<g class="mv" data-u="' + i + '"><g class="mv" data-p><rect x="' + (X - 9) + '" y="' + (y + 1) + '" width="18" height="29" rx="5" fill="#fff" stroke="#111" stroke-width="2"/></g>' +
    '<g class="mv" data-b><rect x="' + (X + 18) + '" y="' + (y + 29) + '" width="' + w + '" height="24" rx="6" fill="' + COL[b] + '" stroke="#111" stroke-width="1.5"/><text x="' + (X + 18 + w / 2) + '" y="' + (y + 48.5) + '" text-anchor="middle" font-size="21">' + b + '</text></g><polygon points="' + pent(y + 49) + '" fill="#111"/></g>';
}
function lab(k, a, lines) { return '<g class="mv hid" data-l="' + k + '"><text text-anchor="' + a + '" font-size="19">' + lines.map(function (s, i) { return '<tspan x="0" dy="' + (i ? 22 : 0) + '">' + s + '</tspan>'; }).join('') + '</text></g>'; }

function say(k) {
  if (k === 0) return 'Three pieces from your kit:<br>black pentagon = <b>sugar</b><br>white tube = <b>phosphate group</b><br>colored tube = <b>base</b>';
  if (k === 1) return 'The <b>phosphate group</b> joins the <b>sugar</b>.';
  if (k === 2) return 'The <b>base</b> joins the <b>sugar</b>. This base is adenine (A).<br>Now you have <b>one nucleotide</b>.';
  if (k === 3) return 'A nucleotide has two ends.<br><b>5′ end</b>: the side with the phosphate group.<br><b>3′ end</b>: the side without a phosphate group.';
  if (k === 4) return 'Here comes the second nucleotide, with thymine (T).<br>It points the same way: <b>5′ end up</b>.';
  if (k === 5) return 'Look at the pink ring. The <b>phosphate group</b> of the second nucleotide joins the <b>sugar</b> of the first.<br>This is a <b>covalent bond</b>.';
  if (k < LAST) { var n = k - 3; return 'The ' + ORD[n] + ' nucleotide joins, with ' + NAME[SEQ[n - 1]] + ' (' + SEQ[n - 1] + ').<br>Again: its <b>phosphate group</b> joins the <b>sugar</b> above.' + (n === N ? '<br>The chain has <b>eight</b>.' : ''); }
  return 'Follow the gold: phosphate, sugar, phosphate, sugar…<br>This is the <b>backbone</b>, one side rail of the ladder.<br>The <b>bases</b> are not in the rail. They point to the side.<br><b>Now build your own.</b> You choose the order.';
}

var k = 0;
function make(box) {
  var d = document.createElement('div'); d.className = 'c7';
  d.innerHTML = '<div class="txt"><div class="row"><button type="button" class="go" data-c="1">Next →</button><button type="button" data-c="-1">← One step back</button><button type="button" data-c="0">Start again</button></div><p class="say" role="status"></p></div>' +   // the buttons are on top: they never move
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img"><g class="mv" data-cam><path class="rail" d="M' + X + ' 32V' + (N * P - 32) + '"/>' + SEQ.map(unit).join('') + '<circle class="ring hid" r="17"/></g>' +
    lab('p', 'end', ['phosphate', 'group']) + lab('s', 'end', ['sugar']) + lab('b', 'middle', ['base']) + lab('5', 'middle', ['5′ end']) + lab('3', 'middle', ['3′ end']) + lab('r', 'end', ['backbone']) + '</svg>';
  box.appendChild(d);
  function q(s) { return d.querySelector(s); }
  function move(e, x, y, s) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)' + (s ? ' scale(' + s + ')' : ''); }
  function show() {
    var n = k < 4 ? 1 : k === 4 ? 2 : Math.min(N, k - 3), wait = k === 4 ? 24 : 0;      // n = nucleotides in the picture
    var s = Math.min(n === 1 ? 2.1 : 2, 436 / (n * P)), top = k < 3 ? (k < 1 ? 54 : 6) : 32, tx = RAIL - X * s;
    function at(x, y) { return [tx + x * s, top + y * s]; }
    q('svg').setAttribute('viewBox', '0 0 ' + W + ' ' + Math.ceil(top + (n * P + wait) * s + (k < 3 ? 2 : 26)));     // as high as the picture: no empty space
    move(q('[data-cam]'), tx, top, s);
    d.querySelectorAll('[data-u]').forEach(function (g, i) { var on = i < n; g.classList.toggle('hid', !on); move(g, on ? 0 : 60, on ? (i === 1 ? wait : 0) : 70); });
    move(q('[data-u="0"] [data-p]'), 0, k < 1 ? -24 : 0); move(q('[data-u="0"] [data-b]'), k < 2 ? 16 : 0, 0);
    function put(name, on, p, dx, dy) { var g = q('[data-l="' + name + '"]'); g.classList.toggle('hid', !on); move(g, p[0] + dx, p[1] + dy); }
    put('p', k < 4, at(X - 9, k < 1 ? -9 : 15), -8, -4); put('s', k < 4, at(X - 21, 49), -6, 6); put('b', k < 4, at(X + 62 + (k < 2 ? 16 : 0), 53), 0, 24);
    put('5', k > 2, at(X, 0), 0, -9); put('3', k > 2, at(X, n * P + wait), 0, 18); put('r', k === LAST, at(X - 29, N * P / 2), -6, 6);
    var r = q('.ring'), join = k > 4 && k < LAST; r.classList.remove('on'); r.classList.toggle('hid', !join);
    if (join) { r.setAttribute('cx', X); r.setAttribute('cy', (n - 1) * P); r.getBoundingClientRect(); r.classList.add('on'); }
    q('.rail').classList.toggle('on', k === LAST);
    q('svg').setAttribute('aria-label', k < 2 ? 'Kit pieces of one nucleotide: phosphate group, sugar and base' : n === 1 ? 'One nucleotide: phosphate group, sugar and base' : 'A chain of ' + (k === 4 ? 'one nucleotide, and a second one that comes near' : n + ' nucleotides. Bases from 5 prime to 3 prime: ' + SEQ.slice(0, n).join(', ')));
    q('.say').innerHTML = say(k);
    q('[data-c="1"]').disabled = k === LAST; q('[data-c="-1"]').disabled = q('[data-c="0"]').disabled = !k;
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]'); if (!b) return; var c = +b.getAttribute('data-c');
    k = c ? Math.max(0, Math.min(LAST, k + c)) : 0; show();
    if (b.disabled) q(k ? '[data-c="-1"]' : '[data-c="1"]').focus({ preventScroll: true });
  });
  show();
}
// step One nucleotide, "Find the materials": a picture of each piece beside its name (Stephen, 12/26/2026). No letter on the base tubes: that is the answer. Order = the pairs of n2 in build-dna.html
function tube(c, w, h) { return '<rect x="' + (32 - w / 2) + '" y="' + (18 - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + Math.min(6, h / 2) + '" fill="' + c + '" stroke="#111" stroke-width="2"/>'; }
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .mt button[data-left]{display:inline-flex;align-items:center;gap:10px;padding-left:8px}.lb main .mt button[data-left]::before{content:"";flex:none;width:64px;height:36px;border-radius:6px;background:#fff center/contain no-repeat}' +
  ['<polygon points="32,2 48.2,13.8 42,32.8 22,32.8 15.8,13.8" fill="#111"/>', tube('#fff', 30, 18), tube(COL.A, 58, 18), tube(COL.G, 58, 18), tube(COL.T, 42, 18), tube(COL.C, 42, 18), tube('#fff', 24, 7)].map(function (x, i) {
    return '.lb main .mt button[data-left="' + i + '"]::before{background-image:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 36">' + x + '</svg>') + '")}'; }).join('') + '</style>');
// the page draws its cards again after an answer: put the animation back, at the same click
function mount() { document.querySelectorAll('[data-chain7]').forEach(function (x) { if (!x.querySelector('.c7')) make(x); }); }
new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true }); mount();
// a link may open one step: build-dna.html#s3
function hash() { var m = /^#s(\d+)$/.exec(location.hash), M = window.__mastery; if (m && M && M.STEPS[m[1] - 1]) { history.replaceState(null, '', location.pathname + location.search); M.go(m[1] - 1); } }
addEventListener('load', hash); addEventListener('hashchange', hash);
})();

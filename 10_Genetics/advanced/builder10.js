/* Build the Gametes (Stephen, 12/30/2026): the end of Lab 10, optional but highly suggested. On the exam students find all 16 gametes of a parent.
 * The method: 1 write 2 or 1 under each gene, 2 calculate 2^n and verify it, 3 branch gene by gene, 4 read each path. A homozygous gene never splits a branch.
 * GAMETE10.watch / halves = the two films. GAMETE10.build(id, loci) = a parent with help. GAMETE10.exam(id) = 16 gametes without help.
 * The letters are chosen so that capital and small look different (no C, K, O, P, S, U, V, W, X, Z). Load after bench.js and film.js. */
(function () {
'use strict';
var LETTERS = ['A', 'B', 'D', 'E', 'G', 'H', 'R', 'T'], SURE = { guess: 'Guessing', think: 'Think so', sure: 'Sure' };
document.head.insertAdjacentHTML('beforeend', '<style>.gb .par{font-size:1.35em;font-weight:700;letter-spacing:1px}.lb main .gb p{margin:4px 0}.gb .loci{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.gb .lo{border:2px solid #000;border-radius:10px;padding:6px 8px;text-align:center;background:#fff;color:#000}.gb .lo b{display:block;font-size:1.3em}.gb .lo.two{background:#fff3b0}.gb .lo .row{justify-content:center;margin:4px 0 0}.gb .lo button{min-width:44px;min-height:44px;padding:2px 10px}.gb [aria-pressed=true]{background:#FFD100!important;border-color:#000!important;color:#000!important}' +
  '.gb .list{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:6px;margin:6px 0}.gb .list.big{grid-template-columns:repeat(4,1fr)}.gb .list label{display:flex;align-items:center;gap:6px;color:#000}.gb .list label b{min-width:1.6em;text-align:right}.gb .list input{flex:1;min-width:0;width:100%;min-height:44px;padding:4px 5px;font-size:1.1em;font-weight:700;letter-spacing:.5px;box-sizing:border-box;border:2px solid #555;border-radius:8px;color:#000;background:#fff}.gb .list .ok input{border-color:#1b6e2a;background:#e6f4ea}.gb .list .no input{border-color:#b3141b;border-style:dashed;background:#fdecec}.gb .list i{font-style:normal;font-weight:700;min-width:1em}' +
  '.gb .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px;margin:6px 0}@media(min-width:900px){.gb .all{grid-template-columns:repeat(8,1fr)}}.gb .all span{border:2px solid #000;border-radius:8px;background:#FFD100;color:#000;font-weight:700;text-align:center;padding:2px 4px;letter-spacing:1px}.gb .all .mis{background:#fff;border-style:dashed}@media(max-width:600px){.gb .list,.gb .list.big{grid-template-columns:1fr 1fr;gap:6px 4px}.gb .list label{gap:3px}.gb .list label b{min-width:1.5em}.gb .list input{font-size:16px;letter-spacing:0;padding:4px}}' +
 '.gb .head{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:0 0 6px;color:#000}.gb .head .row,.gb .line .row{margin:0}.gb .line{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:4px 0;color:#000}.gb .side{display:grid;gap:8px 20px}.gb .side>div{min-width:0}.gb .side svg{display:block;max-width:100%;height:auto}' +
 '.gb .mv{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px;color:#000}.lb main .gb .mv li{margin:0;padding:2px 10px;border:2px solid #bbb;border-radius:8px;background:#fff;line-height:1.35}.lb main .gb .mv li.was{border-color:#1b6e2a;background:#e6f4ea}.lb main .gb .mv li.on{border-color:#000;background:#fff3b0;font-weight:700}' +
 '.gb .calc{border:2px solid #000;border-radius:10px;background:#fff;color:#000;padding:8px 12px;margin:6px 0;display:grid;gap:6px}.gb .calc .big{font-size:1.5em;font-weight:700;line-height:1.3}.gb .calc sup{font-size:.7em;line-height:0}.gb .calc .slot{background:#FFD100;border-radius:5px;padding:0 5px}.gb .calc .row{margin:0}' +
 '@keyframes gbh{0%{opacity:0}15%,80%{opacity:1}100%{opacity:0}}.gb .gh{opacity:0;animation:gbh ease-in-out}.gb .mv.two{grid-template-columns:1fr}@media(max-width:899px){.gb .mv.two{display:none}}@media(min-width:900px){.gb .mv.two{grid-template-columns:1fr 1fr}}@media(min-width:1201px){.gb .mv.tall{grid-template-columns:1fr}}@media(min-width:900px) and (max-width:1200px){.gb .mv.k16{display:none}}@keyframes gbl{to{stroke-dashoffset:0}}@keyframes gbt{to{opacity:1}}.gb .gl{stroke-dasharray:1;stroke-dashoffset:1;animation:gbl linear forwards}.gb .gt{opacity:0;animation:gbt .3s linear forwards}@media(prefers-reduced-motion:reduce){.gb .gl{animation:none;stroke-dashoffset:0}.gb .gt{animation:none;opacity:1}}' +
 '@media(min-width:900px){.gb .loci{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr))}.gb .lo{padding:6px 2px}.gb .lo .row{gap:4px;flex-wrap:nowrap}.gb .lo button{padding:2px 6px}.gb .side{grid-template-columns:minmax(0,1fr) auto;align-items:start}.gb .side.film{grid-template-columns:auto minmax(0,1fr)}.gb .mv{margin-top:8px}}</style>');
function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function isHet(p) { return p[0] !== p[1]; }
function gives(p) { return isHet(p) ? [p[0], p[1]] : [p[0]]; }
function count(g) { return g.filter(isHet).length; }
function parent(n, h) { var L = mix(LETTERS).slice(0, n).sort(), het = mix(L.map(function (x, i) { return i; })).slice(0, h); return L.map(function (x, i) { var s = x.toLowerCase(); return het.indexOf(i) > -1 ? x + s : Math.random() < .5 ? x + x : s + s; }); }
function kinds(g) { return g.reduce(function (l, p) { var o = []; l.forEach(function (x) { gives(p).forEach(function (a) { o.push(x + a); }); }); return o; }, ['']); }
function times(g) { return g.map(function (p) { return gives(p).length; }).join(' x '); }
function good(g) { return Array.isArray(g) && g.length > 3 && g.length < 7 && g.every(function (p) { return /^[A-Za-z]{2}$/.test(p) && p[0].toLowerCase() === p[1].toLowerCase(); }); }
// ---- the picture: a card with 2 or 1 over each column, then the branches. upto = the genes already branched, list = the gametes at the end of the paths ----
var COL = 70;
function cards(g, nums) { return g.map(function (p, i) { var x = 40 + i * COL, two = isHet(p); return '<g><rect x="' + (x - 27) + '" y="4" width="54" height="' + (nums ? 58 : 32) + '" rx="8" fill="' + (two && nums ? '#FFD100' : '#fff') + '" stroke="#000" stroke-width="2"/><text x="' + x + '" y="27" font-size="22" font-weight="700" text-anchor="middle" fill="#000">' + p + '</text>' + (nums ? '<text' + (nums === 2 ? ' class="tw" style="animation-delay:' + i * .35 + 's"' : '') + ' x="' + x + '" y="54" font-size="22" font-weight="700" text-anchor="middle" fill="#000">' + (two ? 2 : 1) + '</text>' : '') + '</g>'; }).join(''); }
function tree(g, upto, list, o) {
  o = o || {}; var lv = [['']], i, c, W = 80 + (g.length - 1) * COL + (o.list ? 40 + g.length * 15 : 0), row;
  for (i = 0; i < upto; i++) { var next = []; lv[i].forEach(function (x) { gives(g[i]).forEach(function (a) { next.push(x + a); }); }); lv.push(next); }
  var N = lv[upto].length; row = o.row || Math.max(o.list ? 21 : 22, 260 / N); var full = o.full === undefined ? N : o.full, H = o.full === 0 ? 0 : full * row, out = cards(g, o.nums === undefined ? 1 : o.nums);
  // slow: one line is drawn, its letter appears, then the next line, from top to bottom
  var each = o.still ? 0 : Math.min(o.slow || 1.4, 9 / N), end = each * N;
  function y(c, k) { return 72 + (k + .5) * H / lv[c].length; }
  for (c = 1; c <= upto; c++) lv[c].forEach(function (x, k) {
    var par = Math.floor(k / (lv[c].length / lv[c - 1].length)), cx = 40 + (c - 1) * COL, px = c === 1 ? 6 : cx - COL + 13, py = c === 1 ? 72 + H / 2 : y(c - 1, par), fresh = c === upto && !o.still;
    out += '<path d="M' + px + ' ' + py + 'L' + (cx - 13) + ' ' + y(c, k) + '"' + (fresh ? ' class="gl" pathLength="1" style="animation-duration:' + each * .6 + 's;animation-delay:' + k * each + 's"' : '') + ' stroke="#b3141b" stroke-width="2.5" fill="none"/><text x="' + cx + '" y="' + (y(c, k) + 7) + '"' + (fresh ? ' class="gt" style="animation-delay:' + (k + .6) * each + 's"' : '') + ' font-size="21" font-weight="700" text-anchor="middle" fill="#000">' + x.slice(-1) + '</text>';
  });
  // the next column: what does each branch get?
  if (o.next && upto < g.length) lv[upto].forEach(function (x, k) { var cx = 40 + upto * COL, yy = y(upto, k), px = upto ? cx - COL + 13 : 6; out += '<g' + (end ? ' class="gt" style="animation-delay:' + end + 's"' : '') + '><path d="M' + px + ' ' + yy + 'H' + (cx - 14) + '" stroke="#777" stroke-width="2" stroke-dasharray="5 5"/><text x="' + cx + '" y="' + (yy + 7) + '" font-size="21" font-weight="700" text-anchor="middle" fill="#000">?</text></g>'; });
  // reading, letter by letter: from = the first path read now (those before it are full), to = the last one
  if (o.path) { var S = 21, bw = 12 + g.length * S, bx = 40 + (g.length - 1) * COL + 34, at = 0, T = .9; lv[upto].forEach(function (x, k) {
    var yy = y(upto, k), now = k >= o.path[0] && k <= o.path[1], h = Math.min(30, row - 3);
    out += '<rect x="' + bx + '" y="' + (yy - h / 2) + '" width="' + bw + '" height="' + h + '" rx="7" fill="' + (k > o.path[1] ? '#fff' : '#FFD100') + '" stroke="#000"' + (k > o.path[1] ? ' stroke-dasharray="4 4"' : '') + '/>' + (o.path[2] ? '<g class="gt" style="animation-delay:' + k * .7 + 's"><circle cx="' + (bx + bw + 20) + '" cy="' + yy + '" r="13" fill="#000"/><text x="' + (bx + bw + 20) + '" y="' + (yy + 6) + '" font-size="18" font-weight="700" text-anchor="middle" fill="#fff">' + (k + 1) + '</text></g>' : '');
    x.split('').forEach(function (a, c) {
      var cx = bx + 6 + S * (c + .5), k0 = Math.floor(k / (N / lv[c + 1].length)), d = 'style="animation-duration:' + T + 's;animation-delay:' + (at + c * T) + 's"';
      if (now) out += '<circle class="gh" ' + d + ' cx="' + (40 + c * COL) + '" cy="' + y(c + 1, k0) + '" r="15" fill="none" stroke="#4b2a85" stroke-width="4"/><circle class="gh" ' + d + ' cx="' + cx + '" cy="' + yy + '" r="13" fill="#fff" stroke="#4b2a85" stroke-width="3"/>';
      if (k <= o.path[1]) out += '<text' + (now ? ' class="gt gr" style="animation-delay:' + (at + c * T + .2) + 's"' : '') + ' x="' + cx + '" y="' + (yy + 7) + '" font-size="20" font-weight="700" text-anchor="middle" fill="#000">' + a + '</text>';
    });
    if (now) at += g.length * T + .5;
  }); W = bx + bw + 38; }
  if (list) { var w = 14 + g.length * 15, lx = 40 + (g.length - 1) * COL + 26; lv[upto].forEach(function (x, k) { out += '<g class="tw" style="animation-delay:' + k * (o.read || .25) + 's"><rect x="' + lx + '" y="' + (y(upto, k) - Math.min(13, row / 2 - 1)) + '" width="' + w + '" height="' + Math.min(26, row - 2) + '" rx="6" fill="#FFD100" stroke="#000"/><text x="' + (lx + w / 2) + '" y="' + (y(upto, k) + 7) + '" font-size="19" font-weight="700" text-anchor="middle" fill="#000">' + x + '</text></g>'; }); }
  return { vb: [0, 0, W, H ? H + 78 : 68], svg: out, n: N };
}
function show(t, words, zoom) { return '<svg viewBox="' + t.vb.join(' ') + '" role="img" aria-label="' + words + '" style="display:block;width:' + Math.round(t.vb[2] * (zoom || 1)) + 'px;max-width:100%;height:auto">' + t.svg + '</svg>'; }
// ---- the moves of the method, always in view: done, now, still to come ----
var MOVE = ['Write <b>2 or 1</b> under each one', '<b>2ⁿ</b>: calculate, then verify', '<b>Branch</b>, one locus at a time', '<b>Read</b> each path', '<b>Check:</b> found all 2ⁿ?'];
function moves(list, at, cls) { return '<ol class="mv' + (cls || '') + '">' + list.map(function (m, i) { return '<li' + (i === at ? ' class="on" aria-current="step"' : i < at ? ' class="was"' : '') + '>' + (i < at ? '✓' : i + 1 + '.') + ' ' + m + '</li>'; }).join('') + '</ol>'; }
// ---- the formula: 2 to the power n, the number plugged in, Calculate, Verify. n = 0: not plugged in yet ----
function pow(e, slot) { return '2<sup>' + (slot ? '<span class="slot">' + e + '</span>' : e) + '</sup>'; }
function twos(n) { return Array(n + 1).join('2 x ').slice(0, -3); }
function hets(g) { return g.filter(isHet).join(', '); }
function formula(n, done) { return '<div class="big">Number of gametes = ' + pow('n') + (n ? ' = ' + pow(n, true) : '') + (done ? ' = ' + (n > 1 ? twos(n) + ' = ' : '') + '<span class="slot">' + Math.pow(2, n) + '</span>' : '') + '</div>'; }
// a film: the picture on the left, the words, the buttons and the moves beside it. frame = { mv, say, t: { vb, svg }, alt }
function film(id, F, list, zoom) { return function (el, saved, b) {
  var i = saved && saved.i > 0 && saved.i < F.length ? +saved.i : 0, far = saved && saved.far < F.length ? Math.max(i, +saved.far || 0) : i, c = saved && saved.c > 0 && saved.c < 4 ? +saved.c : 0;
  function data() { return { i: i, far: far, c: c }; }
  function calc() {   // the program plugs in the numbers, the student calculates and verifies
    return '<div class="calc" aria-live="polite">' + formula(c ? 2 : 0, c > 1) + '<div>n = the number of <b>heterozygous</b> loci' + (c ? ' = <b>2</b> (Aa, Bb)' : '') + '</div>' + (c > 2 ? '<div><b>✓ Verified:</b> 2 x 2 x 1 x 1 = <b>4</b>. The same answer.</div>' : '') + (c < 3 ? '<div class="row"><button type="button" class="nudge" data-r="c">' + ['Plug in the numbers', 'Calculate', 'Verify: multiply the 2s and 1s'][c] + '</button></div>' : '') + '</div>';
  }
  function draw() {
    var f = F[i], wait = f.calc && c < 3 && far === i;
    el.innerHTML = (far < F.length - 1 ? '<style>.now [data-model]{display:none}</style>' : '') + '<div class="gb"><div class="side film"><div>' + show(f.calc ? plan(c > 2) : f.t, f.alt, f.calc && zoom ? 1.3 : zoom) + '</div><div><p class="say msg" role="status"><b>' + (i + 1) + ' of ' + F.length + '.</b> ' + f.say + '</p>' + (f.calc ? calc() : f.end ? '<div class="calc">' + formula(2, true) + '<div>The formula says: <b>4</b>. You found: <b>4</b>.</div><div><b>✓ All 4 gametes. None is missing.</b></div></div>' : '') + '<div class="row"><button type="button" data-r="-1"' + (i ? '' : ' disabled') + '>← One back</button><button type="button" data-r="1"' + (i < F.length - 1 && !wait ? '' : ' disabled') + (far < F.length - 1 && !wait ? ' class="nudge"' : '') + '>Next picture →</button><button type="button" data-r="0">↻ Play again</button></div>' + (f.calc ? '' : moves(list, f.mv, f.end ? ' k16' : '')) + '</div></div></div>';
  }
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-r]'); if (!t || t.disabled) return; var k = t.getAttribute('data-r'); if (k === 'c') { c++; draw(); b.S().v[id] = data(); b.save(); (el.querySelector('[data-r="c"]') || el.querySelector('[data-r="1"]')).focus({ preventScroll: true }); return; } k = +k; if (!k && F[i].calc) c = 0; i = Math.max(0, Math.min(F.length - 1, i + k)); far = Math.max(far, i); draw(); b.S().v[id] = data(); b.save(); var n = el.querySelector('[data-r="' + k + '"]'); (n.disabled ? el.querySelector('[data-r="c"]') || el.querySelector('[data-r="' + -k + '"]') : n).focus({ preventScroll: true }); });
  draw(); return { data: data, check: function () { return far === F.length - 1 ? { ok: true } : { ok: false, say: 'Look at all ' + F.length + ' pictures first.' }; } };
}; }
// ---- film 1: the method, with 4 gametes ----
var W4 = ['Aa', 'Bb', 'DD', 'ee'];
function big(x, y, t, size, wait) { return '<text' + (wait === undefined ? '' : ' class="tw" style="animation-delay:' + wait + 's"') + ' x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="#000">' + t + '</text>'; }
function plan(done) {   // the parent, what each locus can give, 2 or 1, and the multiplication
  var o = '';
  W4.forEach(function (p, i) { var x = 48 + i * 92, two = isHet(p), d = done ? undefined : .4 + i * .5;
    o += '<rect x="' + (x - 40) + '" y="4" width="80" height="112" rx="10" fill="' + (two ? '#fff3b0' : '#fff') + '" stroke="#000" stroke-width="2"/>' + big(x, 34, p, 28) + big(x, 62, two ? p[0] + ' or ' + p[1] : 'only ' + p[0], 17, d) + big(x, 104, two ? 2 : 1, 34, d) + (i < 3 ? big(x + 46, 160, 'x', 24) : '') + big(x, 162, two ? 2 : 1, 30); });
  return { vb: [0, 0, 372, 206], svg: o + (done ? '<rect class="tw" x="8" y="172" width="356" height="32" rx="8" fill="#FFD100" stroke="#000" stroke-width="2"/>' + big(186, 196, '= 4 gametes', 24, .2) : '<rect x="8" y="172" width="356" height="32" rx="8" fill="#fff" stroke="#777" stroke-width="2" stroke-dasharray="6 5"/>' + big(186, 196, '= ?', 24)) };
}
function shot(upto, path, say, alt) { return { mv: path ? path[2] ? 4 : 3 : 2, end: path && path[2], say: say, t: tree(W4, upto, false, { list: true, still: !!path, path: path, slow: 1.8, row: 36, full: 4, next: !path }), alt: alt }; }
var WATCH = film('gb_watch', [
  { mv: 0, say: 'This parent has <b>four loci</b>, each on a different pair of chromosomes. <b>Write how many different letters each one can give.</b> Aa gives A or a: 2. DD gives only D: 1.', t: plan(false), alt: 'Aa 2, Bb 2, DD 1, ee 1' },
  { mv: 1, say: '<b>How many gametes?</b> Use the formula.', calc: true, alt: '2 x 2 x 1 x 1 = 4 gametes' },
  shot(1, false, '<b>Branch.</b> Start with Aa. First the line up to <b>A</b>. Then the line down to <b>a</b>.', 'Two branches: A and a'),
  shot(2, false, 'Bb is heterozygous, so <b>every branch splits in two</b>. From A: up to B, down to b. Then from a: up to B, down to b.', 'Four branches'),
  shot(3, false, 'DD is homozygous, so <b>no split</b>. Every branch gets D.', 'Still four branches, each with D'),
  shot(4, false, 'ee is homozygous too. Every branch gets e.', 'Still four branches, each with e'),
  shot(4, [0, 0], '<b>Read the first path</b> from left to right: <b>A, B, D, e</b>. Each letter goes into the yellow box. That is one gamete.', 'The first path, read letter by letter: ABDe'),
  shot(4, [1, 3], '<b>Read the other three paths</b> the same way, from top to bottom.', 'Four gametes: ABDe, AbDe, aBDe, abDe'),
  shot(4, [4, 3, 1], '<b>Count them.</b> Do you have as many as the formula says?', 'Four gametes, counted 1, 2, 3, 4')
], MOVE, 1.45);
// ---- film 2: 16 lines without a tree: 8 and 8, 4 and 4, 2 and 2, 1 and 1 ----
var W16 = ['Aa', 'Bb', 'Dd', 'Ee', 'RR'];
function lines(upto) {
  var o = W16.map(function (p, i) { var x = 74 + i * 72; return '<rect x="' + (x - 28) + '" y="3" width="56" height="28" rx="8" fill="' + (isHet(p) ? '#FFD100' : '#fff') + '" stroke="#000" stroke-width="2"/>' + big(x, 24, p, 20); }).join('');
  kinds(W16).forEach(function (k, r) {
    var y = 52 + r * 22, half = Math.pow(2, 4 - upto); if (upto && upto < 5 && Math.floor(r / half) % 2 === 0) o += '<rect x="' + (74 + (upto - 1) * 72 - 26) + '" y="' + (y - 17) + '" width="52" height="22" fill="#e4dcf3"/>';
    o += '<text x="26" y="' + y + '" font-size="16" text-anchor="end" fill="#000">' + (r + 1) + '.</text><path d="M34 ' + (y + 5) + 'H392" stroke="#bbb"/>';
    for (var c = 0; c < upto; c++) o += big(74 + c * 72, y, k[c], 19, c === upto - 1 ? r * .06 : undefined);
  });
  return { vb: [0, 0, 396, 392], svg: o };
}
var HALF = ['This parent is Aa Bb Dd Ee RR: 2 x 2 x 2 x 2 x 1 = 16. <b>Write the numbers 1 to 16 first.</b> Now you cannot lose one.', '<b>Aa: 8 and 8.</b> The first half gets A, the second half gets a.', '<b>Bb: 4 and 4.</b> Then 4 and 4 again, to the bottom.', '<b>Dd: 2 and 2</b>, to the bottom.', '<b>Ee: 1 and 1.</b> E, e, E, e, to the bottom.', '<b>RR: no choice.</b> Every line gets R. Read each line: 16 gametes, all different.'];
var HALVES = film('gb_half', HALF.map(function (h, i) { return { mv: i, say: h, t: lines(i), alt: 'Sixteen numbered lines, ' + i + ' of 5 columns filled' }; }), ['Write <b>1 to 16</b>', 'First heterozygous locus: <b>8 and 8</b>', 'Second: <b>4 and 4</b>', 'Third: <b>2 and 2</b>', 'Fourth: <b>1 and 1</b>', 'Homozygous: <b>the same letter</b> on every line'], .86);
// ---- the numbered boxes: one gamete in each ----
function boxes(s, K, b, big) { return '<div class="list' + (big ? ' big' : '') + '">' + K.map(function (k, i) { var m = s.mark && s.mark[i]; return '<label class="' + (m === 1 ? 'ok' : m ? 'no' : '') + '"><b>' + (i + 1) + '.</b><input type="text" data-in="' + i + '" value="' + b.esc(s.w[i] || '') + '" aria-label="Gamete ' + (i + 1) + '" maxlength="12" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><i aria-hidden="true">' + (m === 1 ? '✓' : m === 2 ? '✗' : m === 3 ? '2x' : '') + '</i></label>'; }).join('') + '</div>'; }
function marks(s, K) {   // 1 right, 2 not possible, 3 written twice
  var had = {}, r = { ok: 0, no: 0, two: 0, empty: 0 }; s.mark = K.map(function (x, i) { var t = String(s.w[i] || '').replace(/[^A-Za-z]/g, ''); if (!t) { r.empty++; return 0; } if (K.indexOf(t) < 0) { r.no++; return 2; } if (had[t]) { r.two++; return 3; } had[t] = 1; r.ok++; return 1; });
  r.miss = K.filter(function (k) { return !had[k]; }); return r;
}
function why(s, K, g) {   // the first thing to repair
  var i = s.mark.indexOf(2), t; if (i < 0) return ''; t = String(s.w[i]).replace(/[^A-Za-z]/g, '');
  if (t.length !== g.length) return 'Number ' + (i + 1) + ' has ' + t.length + ' letters. A gamete of this parent has ' + g.length + ': one for each locus.';
  for (var c = 0; c < g.length; c++) if (gives(g[c]).indexOf(t[c]) < 0) return t[c].toLowerCase() === g[c][0].toLowerCase() ? 'Number ' + (i + 1) + ': ' + g[c] + ' can give only ' + g[c][0] + '.' : 'Number ' + (i + 1) + ': keep the order of the parent, ' + g.map(function (p) { return p[0].toUpperCase(); }).join(', ') + '.';
  return '';
}
function told(r, n) { return '<b>' + r.ok + ' of ' + n + ' right.</b>' + (r.no ? ' ' + r.no + ' not possible (✗).' : '') + (r.two ? ' ' + r.two + ' written twice (2x).' : '') + (r.miss.length ? ' ' + r.miss.length + ' still missing.' : ''); }
function all(K, miss) { return '<div class="all">' + K.map(function (k) { return '<span' + (miss && miss.indexOf(k) > -1 ? ' class="mis"' : '') + '>' + k + '</span>'; }).join('') + '</div>'; }
function btn(a, words, on, more) { return '<button type="button" data-a="' + a + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + (more || '') + '>' + words + '</button>'; }
function playFilm(el) { for (var k = 0, t; k < 40 && (t = el.querySelector('[data-r="c"]') || el.querySelector('[data-r="1"]:not([disabled])')); k++) t.click(); }
function hide(s) { return s.st < 4 ? '<style>.now [data-model]{display:none}</style>' : ''; }   // "I am done" comes when a parent is finished
function wire(el, act, typed) {
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (t && !t.disabled) act(t.getAttribute('data-a')); });
  el.addEventListener('input', function (e) { if (e.target.matches('[data-in]')) typed(+e.target.getAttribute('data-in'), e.target); });
  el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || !e.target.matches('[data-in]')) return; e.preventDefault(); e.stopPropagation(); var n = el.querySelector('[data-in="' + (+e.target.getAttribute('data-in') + 1) + '"]'); if (n) n.focus(); else act('check'); });
}
function type(s, i, x) { s.w[i] = x.value; if (!s.mark || !s.mark.some(Boolean)) { var old = x.closest('.gb').querySelector('.msg.bad[role=status]'); if (old) old.remove(); } if (s.mark && s.mark[i]) { s.mark[i] = 0; var l = x.closest('label'); l.className = ''; l.querySelector('i').textContent = ''; } }
function focus(el, a) { var f = el.querySelector('[data-a="' + a + '"]:not([disabled])') || el.querySelector('.msg.bad') || el.querySelector('[data-in]') || el.querySelector('[data-a]:not([disabled])'); if (f) { if (f.matches('.msg')) f.tabIndex = -1; f.focus({ preventScroll: true }); } }
// ---- with help: one parent, four moves ----
function build(id, n) { return function (el, saved, b) {
  var s = saved && good(saved.g) && saved.g.length === n && saved.w ? JSON.parse(JSON.stringify(saved)) : fresh(0, 2), say = '', ok = false, moved = false;
  function fresh(done, h) { return { g: parent(n, h), h: h, st: 0, num: [], n: 0, calc: false, ver: false, at: 0, add: [], w: [], tries: 0, done: done }; }
  function draw() {
    var g = s.g, K = kinds(g), st = s.st, L = '', R = '', at = st === 2 ? s.at : n;
    var head = '<div class="head"><b>Heterozygous loci:</b><div class="row">' + [2, 3, 4].map(function (h) { return btn('h' + h, h + (h === 4 ? ' (exam)' : ''), s.h === h); }).join('') + '</div><span>Parent: <span class="par">' + g.join(' ') + '</span></span>' + (st < 4 ? '<div class="row">' + (st ? btn('back', '← One step back') : '') + btn('new', 'A different parent') + '</div>' : '') + '</div>';
    if (st > 1) L += '<div class="calc">' + formula(count(g), true) + (st === 4 ? '<div>The formula says: <b>' + K.length + '</b>. ' + (s.shown ? 'You saw all ' + K.length + '.' : 'You found: <b>' + K.length + '</b>. <b>✓ None is missing.</b>') + '</div>' : '<div>✓ Verified: ' + times(g) + ' = <b>' + K.length + '</b></div>') + '</div>';
    if (st === 0) L += '<p class="q">How many <b>different</b> letters can each one give?</p><div class="loci">' + g.map(function (p, i) { return '<div class="lo" role="group" aria-label="' + p + '"><b>' + p + '</b><div class="row">' + btn('u' + i + '1', '1', s.num[i] === 1) + btn('u' + i + '2', '2', s.num[i] === 2) + '</div></div>'; }).join('') + '</div><div class="row"><button type="button" class="go" data-a="c0">Check</button></div>' + note();
    if (st === 1) L += '<p class="q">Plug in n. Then calculate. Then verify.</p><div class="calc">' + formula(s.n, s.calc) + '<div class="line"><span>n = the number of <b>heterozygous</b> loci =</span><div class="row">' + g.map(function (p, i) { return btn('n' + (i + 1), i + 1, s.n === i + 1); }).join('') + '</div></div>' + (s.calc ? '' : '<div class="row"><button type="button" class="go" data-a="calc"' + (s.n ? '' : ' disabled') + '>Calculate</button></div>') + (s.calc && !s.ver ? '<div class="row"><button type="button" class="go" data-a="verify">Verify: multiply the 2s and 1s</button></div>' : '') + '</div>' + (s.ver ? (s.n === count(g) ? '<p class="msg ok" role="status"><b>✓ Verified:</b> ' + times(g) + ' = <b>' + K.length + '</b>. The same answer.</p><div class="row"><button type="button" class="go" data-a="branch">Now branch →</button></div>' : '<p class="msg bad" role="status"><b>Not the same:</b> ' + times(g) + ' = <b>' + K.length + '</b>, but your answer is ' + Math.pow(2, s.n) + '. Count only the heterozygous loci: ' + hets(g) + '. Change n.</p>') : '') + note();
    if (st === 2) { var U = g[s.at][0].toUpperCase(); L += '<p class="q">Now <b>' + g[s.at] + '</b> (' + (s.at + 1) + ' of ' + n + '). ' + (s.at ? 'What does each branch get?' : 'What do you start with?') + '</p><div class="row">' + [U, U.toLowerCase()].map(function (a) { return btn('a' + a, a, s.add.indexOf(a) > -1); }).join('') + '<button type="button" class="go" data-a="c2">Add to the branches</button></div>' + note(); }
    if (st === 3) L += '<p class="q">Read each path from left to right. Write the gametes.</p>' + boxes(s, K, b) + '<div class="row"><button type="button" class="go" data-a="check">Check my gametes</button>' + (s.tries > 1 ? btn('show', 'Show them') : '') + '</div>' + note();
    if (st === 4) L += '<p class="msg ok"><b>All ' + K.length + ' gametes.</b>' + (s.h < 4 ? ' Next, try ' + (s.h + 1) + ' heterozygous loci: twice as many.' : ' This is what the exam asks.') + '</p><div class="row">' + (s.h < 4 ? '<button type="button" class="go" data-a="h' + (s.h + 1) + '">Try ' + (s.h + 1) + ' heterozygous loci</button>' : '') + btn('new', 'Another parent like this') + '<span>Parents finished: ' + s.done + '</span></div>';
    if (st > 1) R = show(tree(g, at, st === 4, { still: !moved, list: st === 4, next: st === 2 }), 'Branches with ' + kinds(g.slice(0, at)).length + ' paths');
    if (st < 2) R = (st ? show({ vb: [0, 0, 80 + (n - 1) * COL, 68], svg: cards(g, 1) }, 'The parent with 2 or 1 under each locus') : '') + moves(MOVE, st); else L += moves(MOVE, st, (n === 4 && st === 4 && K.length === 16 ? '' : ' two') + (st === 3 && K.length === 16 || st === 4 && K.length < 16 && n > 4 ? ' k16' : '') + (st !== 3 && kinds(g.slice(0, at)).length === 16 ? ' tall' : ''));
    el.innerHTML = hide(s) + '<div class="gb">' + head + '<div class="side"><div>' + L + '</div><div>' + R + '</div></div></div>';
  }
  function note() { return say ? '<p class="msg' + (ok ? ' ok' : ' bad') + '" role="status">' + say + '</p>' : ''; }
  function act(a) {
    var g = s.g, K = kinds(g), v = a.slice(1), i; say = ''; ok = moved = false;
    if (a === 'new') s = fresh(s.done, s.h);
    else if (/^h\d$/.test(a)) s = fresh(s.done, +v);
    else if (a === 'back') { if (s.st === 3) { s.st = 2; s.at = n - 1; s.add = []; } else if (s.st === 2 && s.at) { s.at--; s.add = []; } else s.st--; }
    else if (a === 'show') { s.st = 4; s.shown = true; s.done++; }
    else if (a[0] === 'u') s.num[+v[0]] = +v[1];
    else if (a === 'c0') { i = g.map(function (p, k) { return s.num[k] === gives(p).length; }).indexOf(false); if (i < 0) s.st = 1; else say = !s.num[i] ? 'Choose 1 or 2 for ' + g[i] + '.' : isHet(g[i]) ? g[i] + ' has two different letters. It can give ' + g[i][0] + ' or ' + g[i][1] + '.' : g[i] + ' has the same letter twice. It can give only ' + g[i][0] + '.'; }
    else if (a === 'c2') { var p = g[s.at], need = gives(p); if (s.add.slice().sort().join() === need.slice().sort().join()) { s.at++; s.add = []; ok = moved = true; say = need.length > 1 ? 'Every branch split in two.' : 'No split. Every branch got ' + p[0] + '.'; if (s.at === n) { s.st = 3; say = ''; } } else say = !s.add.length ? 'Tap the letter or letters first.' : isHet(p) ? p + ' has two different letters. Every branch splits in two.' : p + ' can give only ' + p[0] + '.'; }
    else if (a === 'check') { var r = marks(s, K); if (r.ok === K.length) { s.st = 4; s.shown = false; s.done++; } else { s.tries++; say = told(r, K.length) + (why(s, K, g) ? '<br>' + why(s, K, g) : ''); } }
    else if (a === 'calc') { if (s.n) s.calc = true; }
    else if (a === 'verify') s.ver = true;
    else if (a === 'branch') { s.st = 2; s.at = 0; }
    else if (a[0] === 'n') { s.n = +v; s.calc = s.ver = false; }
    else if (a[0] === 'a') { i = s.add.indexOf(v); if (i > -1) s.add.splice(i, 1); else s.add.push(v); }
    draw(); keep(); focus(el, a);
  }
  function keep() { b.S().v[id] = s; b.save(); }
  wire(el, act, function (i, x) { type(s, i, x); keep(); }); draw();
  return { data: function () { return s; }, check: function () { return s.done ? { ok: true } : { ok: false, say: 'Finish one parent first.' }; } };
}; }
// ---- as on the exam: 16 gametes, no help. On the screen or on paper ----
function exam(id) { return function (el, saved, b) {
  var s = saved && good(saved.g) && count(saved.g) === 4 && saved.w ? JSON.parse(JSON.stringify(saved)) : fresh(0, 0), say = '';
  function fresh(done, best) { return { g: parent(4 + Math.floor(Math.random() * 3), 4), st: 0, sure: '', w: [], first: null, paper: false, done: done, best: best }; }
  function draw() {
    var g = s.g, K = kinds(g), o = hide(s) + '<div class="gb"><div class="head"><span>Parent: <span class="par">' + g.join(' ') + '</span></span><b>Find all the possible gametes.</b>' + (s.st > 0 && s.st < 4 ? '<div class="row">' + btn('back', '← One step back') + '</div>' : '') + '</div>';
    if (s.st === 0) o += '<div class="line"><span>How sure are you that you can find every one?</span><div class="row">' + Object.keys(SURE).map(function (k) { return btn('s' + k, SURE[k]); }).join('') + '</div></div>';
    if (s.st === 1) o += '<div class="line"><span>Where do you want to write them?</span><div class="row">' + btn('screen', 'Here on the screen') + btn('paper', 'On paper, as on the exam') + '</div></div>';
    if (s.st === 2) o += (s.paper ? '<p>Write them on paper. Work until you think you have every one. Then compare.</p><div class="row"><button type="button" class="go" data-a="see">I am done. Show the gametes</button></div>' : boxes(s, K, b, true) + '<div class="row"><button type="button" class="go" data-a="check">Check my gametes</button>' + (s.first !== null ? btn('show', 'Show the missing ones') : '') + '</div>');
    if (s.st === 3) o += all(K) + '<p class="q">Tick them off on your paper. How many of the 16 did you have?</p><div class="row">' + ['16', '12 to 15', '8 to 11', 'fewer than 8'].map(function (x, i) { return btn('r' + i, x); }).join('') + '</div>';
    if (s.st === 4) o += all(K, s.miss) + '<p class="msg' + (s.first === 16 ? ' ok' : ' bad') + '">First check: <b>' + (s.said || s.first + ' of 16') + '</b>. The formula says 2<sup>4</sup> = <b>16</b>. You were: <b>' + SURE[s.sure] + '</b>. ' + (s.first === 16 ? (s.sure === 'sure' ? 'Right, and you knew it.' : 'You can do more than you thought.') : s.sure === 'sure' ? '<b>Sure and wrong:</b> number your lines 1 to 16 first.' : 'Number your lines 1 to 16 first. Then 8 and 8, 4 and 4, 2 and 2, 1 and 1.') + '</p>' + (s.miss && s.miss.length ? '<p>The boxes with a broken line are the ones you missed.</p>' : '') + '<div class="row"><button type="button" class="go" data-a="new">Another parent</button></div><p>Parents with all 16 at the first check: ' + s.best + ' of ' + s.done + '</p>';
    el.innerHTML = o + (say ? '<p class="msg bad" role="status">' + say + '</p>' : '')+ '</div>';
  }
  function end(n) { if (s.first === null) s.first = n; s.st = 4; s.done++; if (s.first === 16) s.best++; }
  function act(a) {
    var K = kinds(s.g), v = a.slice(1), r; say = '';
    if (a === 'new') s = fresh(s.done, s.best);
    else if (a === 'back') { s.st--; }
    else if (a === 'screen' || a === 'paper') { s.paper = a === 'paper'; s.st = 2; }
    else if (a === 'see') s.st = 3;
    else if (a === 'show') { r = marks(s, K); s.miss = r.miss; end(r.ok); }
    else if (a === 'check') { r = marks(s, K); if (r.ok + r.no + r.two === 0) say = 'Write some gametes first.'; else { if (s.first === null) s.first = r.ok; if (r.ok === K.length) { s.miss = []; end(16); } else say = told(r, 16) + (why(s, K, s.g) ? '<br>' + why(s, K, s.g) : '') + '<br>Repair them, then check again.'; } }
    else if (a[0] === 'r') { s.said = ['16 of 16', '12 to 15 of 16', '8 to 11 of 16', 'fewer than 8 of 16'][+v]; end([16, 12, 8, 0][+v]); }
    else if (a[0] === 's') { s.sure = v; s.st = 1; }
    draw(); keep(); focus(el, a);
  }
  function keep() { b.S().v[id] = s; b.save(); }
  wire(el, act, function (i, x) { type(s, i, x); keep(); }); draw();
  return { data: function () { return s; }, check: function () { return s.done ? { ok: true } : { ok: false, say: 'Finish one parent first.' }; } };
}; }
function solve(el) {   // for the tests and My Sheet: one parent, all right
  var q = function (x) { return el.querySelector('[data-a="' + x + '"]'); }, g = el.querySelector('.par').textContent.split(' '), K = kinds(g);
  if (q('sthink')) { q('sthink').click(); q('screen').click(); }
  else if (q('c0')) { g.forEach(function (p, i) { q('u' + i + gives(p).length).click(); }); q('c0').click(); q('n' + count(g)).click(); q('calc').click(); q('verify').click(); q('branch').click(); g.forEach(function (p) { gives(p).forEach(function (a) { q('a' + a).click(); }); q('c2').click(); }); }
  if (q('check')) { K.forEach(function (k, i) { var x = el.querySelector('[data-in="' + i + '"]'); x.value = k; x.dispatchEvent(new Event('input', { bubbles: true })); }); q('check').click(); }
}
window.GAMETE10 = { watch: WATCH, halves: HALVES, playFilm: playFilm, build: build, exam: exam, solve: solve, kinds: kinds, parent: parent };
})();

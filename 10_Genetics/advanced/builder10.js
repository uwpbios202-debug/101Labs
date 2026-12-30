/* Build the Gametes (Stephen, 12/30/2026): the end of Lab 10, optional but highly suggested. On the exam students find all 16 gametes of a parent.
 * The method: 1 write 2 or 1 under each gene, 2 calculate 2^n and verify it, 3 branch gene by gene, 4 read each path. A homozygous gene never splits a branch.
 * GAMETE10.watch = the film. GAMETE10.build(id, loci) = a parent with help. GAMETE10.exam(id) = 16 gametes without help.
 * Everything reads straight down: the sentence, the button, the picture, then what comes next below it.
 * One screen = one sentence, one picture, one main button, always in the same place (Stephen, 12/30/2026: two boxes, a list and three buttons at once were too much).
 * Letters have the size of normal text and the page is as narrow as the work: no empty areas (Stephen, 12/30/2026). All styles are here, so an old copy of the page looks right too.
 * The letters are chosen so that capital and small look different (no C, K, O, P, S, U, V, W, X, Z). Load after bench.js and film.js. */
(function () {
'use strict';
var LETTERS = ['A', 'B', 'D', 'E', 'G', 'H', 'R', 'T'], SURE = { guess: 'Guessing', think: 'Think so', sure: 'Sure' };
document.head.insertAdjacentHTML('beforeend', '<style>.gb .par{font-size:1.1em;font-weight:700;letter-spacing:1px}.lb main .gb p{margin:4px 0}.gb .loci{display:flex;flex-wrap:wrap;gap:8px}.gb .lo{border:2px solid #000;border-radius:8px;padding:4px 8px 6px;text-align:center;background:#fff;color:#000}.gb .lo b{display:block;font-size:1.1em}.gb .lo.two{background:#fff3b0}.gb .lo .row{justify-content:center;margin:4px 0 0}.gb .lo .row{gap:4px;flex-wrap:nowrap}.gb .lo button{min-width:44px;min-height:44px;padding:2px 6px}.gb [aria-pressed=true]{background:#FFD100!important;border-color:#000!important;color:#000!important}' +
  '.gb .list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 6px;margin:0;width:max-content;max-width:100%}.gb .list input{max-width:92px}.gb .list.big{grid-template-columns:repeat(4,1fr);margin:0 0 8px}.lb main .gb .list.one{grid-template-columns:minmax(0,170px)}.gb .list label{display:flex;align-items:center;gap:4px;color:#000}.gb .list label b{min-width:1.6em;text-align:right}.gb .list input{flex:1;min-width:0;width:100%;min-height:44px;padding:2px 5px;font-size:1em;font-weight:700;letter-spacing:.5px;box-sizing:border-box;border:2px solid #555;border-radius:8px;color:#000;background:#fff}.gb .list .ok input{border-color:#1b6e2a;background:#e6f4ea}.gb .list .no input{border-color:#b3141b;border-style:dashed;background:#fdecec}.gb .list i{font-style:normal;font-weight:700;min-width:1em}' +
  '.gb .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px;margin:6px 0}@media(min-width:700px){.gb .all{grid-template-columns:repeat(8,minmax(0,1fr))}}.gb .all span{border:2px solid #000;border-radius:8px;background:#FFD100;color:#000;font-weight:700;text-align:center;padding:1px 2px;font-size:.95em}.gb .all .mis{background:#fff;border-style:dashed}@media(max-width:600px){.gb .list,.gb .list.big{grid-template-columns:1fr 1fr;gap:6px 4px}.gb .list label{gap:3px}.gb .list label b{min-width:1.5em}.gb .list input{font-size:16px;letter-spacing:0;padding:4px}}' +
 '.gb .head{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:0 0 6px;color:#000}.gb .head .row,.gb .line .row{margin:0}.gb .line{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:4px 0;color:#000}.gb .side{display:grid;gap:8px 16px;align-items:start}.gb .side>div{min-width:0}.gb .side svg{display:block;max-width:100%;height:auto}' +
 'main .card:has(.gb),main .card:has(.gb) .seq,main .now:has(.gb),main .now .mdl:has(.gb){container-type:normal!important}body.lb main{max-width:700px!important}.lb main .card:has(.gb){padding:8px 14px 10px;width:fit-content;max-width:100%;box-sizing:border-box}.lb main .now:has(.gb){border:0!important;padding:0!important;margin:0}main .f10,main .rst,main #stage .tiny,main:has(.now .gb) .nextrow{display:none}.now:has(.gb) #nowLead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
 '.gb{line-height:1.35;color:#000}.lb main .gb .ask p{margin:0}.gb .acts{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:6px 0 8px}.gb .acts button.go{min-width:110px;margin:0}.lb main .gb .acts button.go:not([disabled]){background:#FFD100;color:#000;border:2px solid #000;font-weight:700}.lb main .gb button.lk{margin:0;border:0;background:none;box-shadow:none;padding:0;color:#000;font-weight:400;text-decoration:underline}.gb .calc{margin:8px 0 0}.gb .calc sup{font-size:.75em;line-height:0}.gb .calc .slot{background:#FFD100;border-radius:4px;padding:0 4px}.gb .mid{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 0}.lb main .gb .mid button{min-width:36px;padding:2px 8px}' +
 '@media(min-width:700px){.lb main .top .kick{display:none}.lb main .top h1{font-size:1.2rem}.lb main .top>button,.lb main .top>details>summary{min-height:34px!important;padding:2px 10px!important;font-size:.9rem!important}.lb main .top{flex-wrap:nowrap;gap:8px}.gb .side{grid-template-columns:auto auto}.lb main .gb button{min-height:34px;padding-top:2px;padding-bottom:2px}.gb .list input{min-height:34px}.gb .lo button{min-width:32px}}' +
 '.gb .across{display:flex;align-items:flex-start}.gb .across>div:first-child{flex:none}.gb .across svg{display:block;max-width:none!important}.lb main .gb .across .list{display:grid;grid-template-columns:auto;grid-auto-rows:var(--line);gap:0;margin:0;padding:var(--top) 0 0}.gb .across .list label{height:var(--line)}.lb main .gb .across .list input{flex:none;width:96px;min-height:0;height:calc(var(--line) - 4px);padding:0 5px;border-width:1.5px}.gb .across .list label b{min-width:1.5em}@media(max-width:599px){.lb main .gb .across .list input{width:86px;font-size:16px}}' +
 '.lb main .gb .goal{margin:0 0 4px}' +
 '@keyframes gbh{0%{opacity:0}15%,80%{opacity:1}100%{opacity:0}}.gb .gh{opacity:0;animation:gbh ease-in-out}@keyframes gbl{to{stroke-dashoffset:0}}@keyframes gbt{to{opacity:1}}.gb .gl{stroke-dasharray:1;stroke-dashoffset:1;animation:gbl linear forwards}.gb .gt{opacity:0;animation:gbt .2s linear forwards}@media(prefers-reduced-motion:reduce){.gb .gl{animation:none;stroke-dashoffset:0}.gb .gt{animation:none;opacity:1}}' +
 '</style>');
function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function isHet(p) { return p[0] !== p[1]; }
function gives(p) { return isHet(p) ? [p[0], p[1]] : [p[0]]; }
function count(g) { return g.filter(isHet).length; }
function parent(n, h) { var L = mix(LETTERS).slice(0, n).sort(), het = mix(L.map(function (x, i) { return i; })).slice(0, h); return L.map(function (x, i) { var s = x.toLowerCase(); return het.indexOf(i) > -1 ? x + s : Math.random() < .5 ? x + x : s + s; }); }
function kinds(g) { return g.reduce(function (l, p) { var o = []; l.forEach(function (x) { gives(p).forEach(function (a) { o.push(x + a); }); }); return o; }, ['']); }
function times(g) { return g.map(function (p) { return gives(p).length; }).join(' x '); }
// every parent has at least one homozygous locus (Stephen, 12/30/2026), so 16 gametes need 5 or 6 loci
function good(g) { return Array.isArray(g) && g.length > 3 && g.length < 7 && count(g) < g.length && g.every(function (p) { return /^[A-Za-z]{2}$/.test(p) && p[0].toLowerCase() === p[1].toLowerCase(); }); }
// ---- the picture: a card with 2 or 1 over each column, then the branches. upto = the genes already branched, list = the gametes at the end of the paths ----
var COL = 58;
function cards(g, nums) { return g.map(function (p, i) { var x = 40 + i * COL, two = isHet(p); return '<g><rect x="' + (x - 25) + '" y="4" width="50" height="' + (nums ? 58 : 32) + '" rx="8" fill="' + (two && nums ? '#FFD100' : '#fff') + '" stroke="#000" stroke-width="2"/><text x="' + x + '" y="27" font-size="22" font-weight="700" text-anchor="middle" fill="#000">' + p + '</text>' + (nums ? '<text' + (nums === 2 ? ' class="tw" style="animation-delay:' + i * .35 + 's"' : '') + ' x="' + x + '" y="54" font-size="22" font-weight="700" text-anchor="middle" fill="#000">' + (two ? 2 : 1) + '</text>' : '') + '</g>'; }).join(''); }
function tree(g, upto, list, o) {
  o = o || {}; var COL = o.col || 58, X0 = o.bare ? 26 : 40, Y0 = o.bare ? 0 : 72, GAP = COL < 45 ? 10 : 13, lv = [['']], i, c, W = 2 * X0 + (g.length - 1) * COL + (o.list ? X0 + g.length * 15 : 0), row;
  for (i = 0; i < upto; i++) { var next = []; lv[i].forEach(function (x) { gives(g[i]).forEach(function (a) { next.push(x + a); }); }); lv.push(next); }
  var N = lv[upto].length; row = o.row || Math.max(o.list ? 20 : 21, Math.min(40, 170 / N)); var full = o.full === undefined ? N : o.full, H = o.full === 0 ? 0 : full * row, out = o.bare ? '' : cards(g, 1);
  // slow: one line is drawn, its letter appears, then the next line, from top to bottom
  var each = o.still ? 0 : Math.min(o.slow || .55, 4 / N), end = each * N;
  function y(c, k) { return Y0 + (k + .5) * H / lv[c].length; }
  // a pale band behind each finished path. Up to 4 paths: the whole way. More, or a start that all paths share: its own part in color, the shared part light gray, so nothing gets dark
  if (upto === g.length && (o.path || o.shade)) { var TINT = ['#2e9e5b', '#8a5cc7', '#1a9c9c', '#c9762b'], thick = Math.min(24, row - 5), bands = '', grey = {};
    lv[upto].forEach(function (x, k) {
      if (o.path && k > o.path[1]) return;
      var pts = [[6, Y0 + H / 2]], own = 0, cc, kk, m, wait = o.path ? k >= o.path[0] ? (k - o.path[0]) * (g.length * .35 + .25) : -1 : end || -1;
      for (cc = 1; cc <= upto; cc++) { m = N / lv[cc].length; kk = Math.floor(k / m); pts.push([X0 + (cc - 1) * COL, y(cc, kk)]); var shared = N > 4 ? m > 1 : m === N; if (shared) { own = cc; grey[cc + '-' + kk] = [pts[cc - 1], pts[cc]]; } }
      pts.push([X0 + (g.length - 1) * COL + (o.path ? 36 : o.list || list ? 28 : o.across ? X0 : 14), y(upto, k)]);
      bands += '<path class="band' + (wait < 0 ? '' : ' gt') + '"' + (wait < 0 ? '' : ' style="animation-delay:' + wait + 's;animation-duration:.6s"') + ' d="M' + pts.slice(own).join('L') + '" fill="none" stroke="' + TINT[k % 4] + '" stroke-opacity=".17" stroke-width="' + thick + '" stroke-linejoin="round"/>';
    });
    out += Object.keys(grey).map(function (q) { return '<path' + (end ? ' class="gt" style="animation-delay:' + end + 's"' : '') + ' d="M' + grey[q].join('L') + '" fill="none" stroke="#f1f1f1" stroke-width="' + thick + '" stroke-linecap="round"/>'; }).join('') + bands; }
  for (c = 1; c <= upto; c++) lv[c].forEach(function (x, k) {
    var par = Math.floor(k / (lv[c].length / lv[c - 1].length)), cx = X0 + (c - 1) * COL, px = c === 1 ? 6 : cx - COL + GAP, py = c === 1 ? Y0 + H / 2 : y(c - 1, par), fresh = c === upto && !o.still;
    out += '<path d="M' + px + ' ' + py + 'L' + (cx - GAP) + ' ' + y(c, k) + '"' + (fresh ? ' class="gl" pathLength="1" style="animation-duration:' + each * .6 + 's;animation-delay:' + k * each + 's"' : '') + ' stroke="#b3141b" stroke-width="2.5" fill="none"/><text x="' + cx + '" y="' + (y(c, k) + 7) + '"' + (fresh ? ' class="gt" style="animation-delay:' + (k + .6) * each + 's"' : '') + ' font-size="21" font-weight="700" text-anchor="middle" fill="#000">' + x.slice(-1) + '</text>';
  });
  // the next column: what does each branch get?
  if (o.next && upto < g.length) lv[upto].forEach(function (x, k) { var cx = X0 + upto * COL, yy = y(upto, k), px = upto ? cx - COL + GAP : 6; out += '<g' + (end ? ' class="gt" style="animation-delay:' + end + 's"' : '') + '><path d="M' + px + ' ' + yy + 'H' + (cx - 14) + '" stroke="#777" stroke-width="2" stroke-dasharray="5 5"/><text x="' + cx + '" y="' + (yy + 7) + '" font-size="21" font-weight="700" text-anchor="middle" fill="#000">?</text></g>'; });
  // reading, letter by letter: from = the first path read now (those before it are full), to = the last one
  if (o.path) { var S = 21, bw = 12 + g.length * S, bx = X0 + (g.length - 1) * COL + 34, at = 0, T = .35; lv[upto].forEach(function (x, k) {
    var yy = y(upto, k), now = k >= o.path[0] && k <= o.path[1], h = Math.min(30, row - 3);
    out += '<rect x="' + bx + '" y="' + (yy - h / 2) + '" width="' + bw + '" height="' + h + '" rx="7" fill="' + (k > o.path[1] ? '#fff' : '#FFD100') + '" stroke="#000"' + (k > o.path[1] ? ' stroke-dasharray="4 4"' : '') + '/>' + (o.path[2] ? '<text class="gt" style="animation-delay:' + k * .4 + 's" x="' + (bx + bw + 10) + '" y="' + (yy + 6) + '" font-size="18" font-weight="700" fill="#000">Gamete ' + (k + 1) + '</text>' : '');
    x.split('').forEach(function (a, c) {
      var cx = bx + 6 + S * (c + .5), k0 = Math.floor(k / (N / lv[c + 1].length)), d = 'style="animation-duration:' + T + 's;animation-delay:' + (at + c * T) + 's"';
      if (now) out += '<circle class="gh" ' + d + ' cx="' + (X0 + c * COL) + '" cy="' + y(c + 1, k0) + '" r="15" fill="none" stroke="#4b2a85" stroke-width="4"/><circle class="gh" ' + d + ' cx="' + cx + '" cy="' + yy + '" r="13" fill="#fff" stroke="#4b2a85" stroke-width="3"/>';
      if (k <= o.path[1]) out += '<text' + (now ? ' class="gt gr" style="animation-delay:' + (at + c * T + .08) + 's"' : '') + ' x="' + cx + '" y="' + (yy + 7) + '" font-size="20" font-weight="700" text-anchor="middle" fill="#000">' + a + '</text>';
    });
    if (now) at += g.length * T + .25;
  }); W = bx + bw + 104; }
  if (list) { var w = 14 + g.length * 15, lx = X0 + (g.length - 1) * COL + 26; lv[upto].forEach(function (x, k) { out += '<g class="tw" style="animation-delay:' + k * (o.read || .25) + 's"><rect x="' + lx + '" y="' + (y(upto, k) - Math.min(13, row / 2 - 1)) + '" width="' + w + '" height="' + Math.min(26, row - 2) + '" rx="6" fill="#FFD100" stroke="#000"/><text x="' + (lx + w / 2) + '" y="' + (y(upto, k) + 7) + '" font-size="18" font-weight="700" text-anchor="middle" fill="#000">' + x + '</text><text x="' + (lx + w + 8) + '" y="' + (y(upto, k) + 6) + '" font-size="17" fill="#000">Gamete ' + (k + 1) + '</text></g>'; }); W = lx + w + 100; }
  return { vb: [0, 0, W, o.bare ? H : H ? H + 78 : 68], svg: out, n: N };
}
function show(t, words, zoom) { return '<svg viewBox="' + t.vb.join(' ') + '" role="img" aria-label="' + words + '" style="display:block;width:' + Math.round(t.vb[2] * (zoom || 1)) + 'px;max-width:100%;height:auto">' + t.svg + '</svg>'; }
// ---- the formula: 2 to the power n, the number plugged in, Calculate, Verify. n = 0: not plugged in yet ----
function pow(e, slot) { return '2<sup>' + (slot ? '<span class="slot">' + e + '</span>' : e) + '</sup>'; }
function twos(n) { return Array(n + 1).join('2 x ').slice(0, -3); }
function hets(g) { return g.filter(isHet).join(', '); }
// the top of every screen: one sentence, one button. Done stands in the same place as Next: it presses the page's own button, which is hidden
var HIDE = '<style>.now [data-model]{display:none}</style>';
// the one way on: it says where it goes, and goes straight there (no empty "done" screen in between)
var WHERE = { gb_watch: 'four loci', gb4: 'five loci', gb5: 'six loci', gb6: 'one question', gb_exam: 'look back' };
function next(id) { var m = window.__mastery, w = id === 'gb6' && m && m.S().done.gb_big ? 'the exam question' : WHERE[id]; return '<button type="button" class="go" data-done>Next: ' + w + ' →</button>'; }
document.addEventListener('click', function (e) { var d = e.target.closest('.gb [data-done]'), m = d && d.closest('.now') && d.closest('.now').querySelector('[data-model]'); if (!m) return; m.click(); var n = document.getElementById('next'); if (n && !n.disabled && !document.querySelector('#stage .now')) n.click(); });
function ask(words, buttons) { return '<div class="ask"><p role="status">' + words + '</p></div><div class="acts">' + buttons + '</div>'; }
function link(attr, words) { return '<button type="button" class="lk" ' + attr + '>' + words + '</button>'; }
function go(a, words, off) { return '<button type="button" class="go" data-a="' + a + '"' + (off ? ' disabled' : '') + '>' + words + '</button>'; }
function formula(n, done) { return '<div class="big"><b>Number of gametes</b> = ' + pow('n') + (n ? ' = ' + pow(n, true) : '') + (done ? ' = ' + (n > 1 ? twos(n) + ' = ' : '') + '<span class="slot">' + Math.pow(2, n) + '</span> gametes' : '') + '</div>'; }
// a film: a sentence, the main button, the picture. frame = { say, t: { vb, svg }, alt }, or calc: true = the formula in five looks: formula, find n, plug in, calculate, verify, or end: the formula under the picture
var CALC = [['<b>a. How many gametes?</b> This is the formula.', 'Find n'], ['<b>n = the number of heterozygous loci.</b> Watch the count.', 'Plug in the numbers'], ['n is <b>2</b>. The 2 now stands in the place of n.', 'Calculate'], ['2 x 2 = <b>4 gametes</b>.', 'Verify'], ['2 x 2 x 1 x 1 is also <b>4 gametes</b>. ✓ The same answer.', '']];
function exq(geno) { return '<b>Exam question.</b> A parent has the genotype <b>' + geno + '</b>.<br><b>a.</b> How many different gametes can this parent make?<br><b>b.</b> List them.'; }   // two parts, as on the exam
function film(id, F) { return function (el, saved, b) {
  var i = saved && saved.i > 0 && saved.i < F.length ? +saved.i : 0, far = saved && saved.far < F.length ? Math.max(i, +saved.far || 0) : i, c = saved && saved.c > 0 && saved.c < 5 ? +saved.c : 0;
  function data() { return { i: i, far: far, c: c }; }
  function draw() {
    var f = F[i], k = f.calc && c < 4, last = i === F.length - 1;
    el.innerHTML = HIDE + '<div class="gb">' + ask(f.calc ? CALC[c][0] : f.say, (last ? next(id) : '<button type="button" class="go" data-r="' + (k ? 'c' : 1) + '">' + (k ? CALC[c][1] : f.start || 'Next →') + '</button>') + (i ? link('data-r="-1"', '← Back') + link('data-r="0"', '↻ Show it again') : '')) +
      '<div class="pic">' + (f.html || show(f.calc ? c === 1 || c === 2 ? counted(c > 1) : plan(4, c > 3) : f.t, f.alt, f.zoom || 1)) + '</div>' + (f.calc || f.end ? '<div class="calc">' + (f.calc && c === 1 ? '<div class="gt" style="animation-delay:2.6s"><b>n = 2</b> heterozygous loci: Aa and Bb</div>' : formula(f.end || c > 1 ? 2 : 0, f.end || c > 2)) + '</div>' : '') + '</div>';
  }
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-r]'), k; if (!t) return; k = t.getAttribute('data-r');
    if (k === 'c') c++; else { k = +k; if (F[i].calc && k < 1) { if (!k || c) { c = k ? c - 1 : 0; k = 0; } } i = Math.max(0, Math.min(F.length - 1, i + k)); far = Math.max(far, i); }
    draw(); b.S().v[id] = data(); b.save(); var n = el.querySelector('.acts button') || el.querySelector('[data-r]'); if (n) n.focus({ preventScroll: true });
  });
  draw(); return { data: data, check: function () { return far === F.length - 1 ? { ok: true } : { ok: false, say: 'Look at all the pictures first.' }; } };
}; }
// ---- film 1: the method, with 4 gametes ----
var W4 = ['Aa', 'Bb', 'DD', 'EE'];
function big(x, y, t, size, wait) { return '<text' + (wait === undefined ? '' : ' class="tw" style="animation-delay:' + wait + 's"') + ' x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="#000">' + t + '</text>'; }
function plan(k, sum) {   // the parent. k loci are answered: what they can give, and 2 or 1. sum = multiply them
  var o = '';
  W4.forEach(function (p, i) { var x = 36 + i * 82, two = isHet(p), on = i < k, now = on && i === k - 1 && sum === undefined;
    o += '<rect x="' + (x - 33) + '" y="2" width="66" height="78" rx="8" fill="' + (now ? '#fff3b0' : '#fff') + '" stroke="#000" stroke-width="' + (now ? 3 : 1.5) + '"/>' + big(x, 22, p, 18) + (on ? big(x, 45, two ? p[0] + ' or ' + p[1] : 'only ' + p[0], 15, now ? .2 : undefined) + big(x, 70, two ? 2 : 1, 18, now ? .5 : undefined) : big(x, 70, '?', 18)) + (sum && i < 3 ? big(x + 41, 69, 'x', 15) : ''); });
  if (sum) o += '<text x="322" y="70" font-size="18" font-weight="700" fill="#000">= 4 gametes</text>';
  return { vb: [0, 0, sum ? 440 : 318, 82], svg: o };
}
function counted(still) {   // how to find n: go from locus to locus and count only the heterozygous ones
  var o = '', k = 0;
  W4.forEach(function (p, i) { var x = 54 + i * 110, two = isHet(p), d = still ? undefined : .2 + i * .6; if (two) k++;
    o += '<rect x="' + (x - 50) + '" y="2" width="100" height="78" rx="8" fill="#fff" stroke="#000" stroke-width="1.5"/>' + (two ? '<rect' + (still ? '' : ' class="gt" style="animation-delay:' + d + 's"') + ' x="' + (x - 50) + '" y="2" width="100" height="78" rx="8" fill="#FFD100" stroke="#000" stroke-width="2.5"/>' : '') + big(x, 22, p, 18) + big(x, 45, two ? 'heterozygous' : 'homozygous', 14, d) + big(x, 70, two ? k : 'not counted', two ? 18 : 14, d === undefined ? d : d + .2); });
  return { vb: [0, 0, 440, 82], svg: o };
}
function shot(upto, path, say, alt) { return { end: path && path[2], zoom: .85, say: say, t: tree(W4, upto, false, { list: true, still: !!path, path: path, slow: .7, row: 32, full: 4, next: !path }), alt: alt }; }
function give(k, say) { return { say: say, t: plan(k), alt: W4.slice(0, k).map(function (p) { return p + ' ' + gives(p).length; }).join(', ') }; }
var WATCH = film('gb_watch', [
  { say: exq('AaBbDDEE'), start: 'Show me how →', html: '<small>Optional, but highly suggested.</small>' },
  { say: '<b>Separate the loci.</b> Each pair of letters is one locus.', t: plan(0), alt: 'The parent: Aa Bb DD EE' },
  give(1, 'The <b>1st locus, Aa</b>, can give <b>allele A or allele a</b>. Write <b>2</b>.'),
  give(2, 'The <b>2nd locus, Bb</b>, can give <b>allele B or allele b</b>. Write <b>2</b>.'),
  give(3, 'The <b>3rd locus, DD</b>, can give <b>only allele D</b>. Write <b>1</b>.'),
  give(4, 'The <b>4th locus, EE</b>, can give <b>only allele E</b>. Write <b>1</b>.'),
  { calc: true, alt: 'Aa 2, Bb 2, DD 1, EE 1' },
  shot(1, false, '<b>b. List them.</b> Aa: a line up to <b>A</b>, a line down to <b>a</b>.', 'Two branches: A and a'),
  shot(2, false, 'Bb: <b>every branch splits</b>, up to B, down to b.', 'Four branches'),
  shot(3, false, 'DD: <b>no split</b>. Every branch gets D.', 'Still four branches, each with D'),
  shot(4, false, 'EE: <b>no split</b>. Every branch gets E.', 'Still four branches, each with E'),
  shot(4, [0, 0], '<b>Watch: the first path</b> is one gamete.', 'The first path, read letter by letter: ABDE'),
  shot(4, [1, 3], '<b>Watch: the other three paths</b> are three more gametes.', 'Four gametes: ABDE, AbDE, aBDE, abDE'),
  shot(4, [4, 3, 1], '<b>a.</b> The formula says <b>4 gametes</b>. <b>b.</b> You found <b>4</b>. ✓ None is missing.', 'Four gametes, counted 1, 2, 3, 4')
]);
// ---- the numbered boxes: one gamete in each ----
function boxes(s, K, b, big) { return '<div class="list' + (big ? ' big' : K.length < 5 ? ' one' : '') + '">' + K.map(function (k, i) { var m = s.mark && s.mark[i]; return '<label class="' + (m === 1 ? 'ok' : m ? 'no' : '') + '"><b>' + (i + 1) + '.</b><input type="text" data-in="' + i + '" value="' + b.esc(s.w[i] || '') + '" aria-label="Gamete ' + (i + 1) + '" maxlength="12" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><i aria-hidden="true">' + (m === 1 ? '✓' : m === 2 ? '✗' : m === 3 ? '2x' : '') + '</i></label>'; }).join('') + '</div>'; }
function marks(s, K) {   // 1 right, 2 not possible, 3 written twice
  var had = {}, r = { ok: 0, no: 0, two: 0, empty: 0 }; s.mark = K.map(function (x, i) { var t = String(s.w[i] || '').replace(/[^A-Za-z]/g, ''); if (!t) { r.empty++; return 0; } if (K.indexOf(t) < 0) { r.no++; return 2; } if (had[t]) { r.two++; return 3; } had[t] = 1; r.ok++; return 1; });
  r.miss = K.filter(function (k) { return !had[k]; }); return r;
}
function why(s, K, g) {   // the first thing to repair
  var i = s.mark.indexOf(2), t; if (i < 0) return ''; t = String(s.w[i]).replace(/[^A-Za-z]/g, '');
  if (t.length !== g.length) return 'Number ' + (i + 1) + ' has ' + t.length + ' letters. A gamete of this parent has ' + g.length + ': one for each locus.';
  for (var c = 0; c < g.length; c++) if (gives(g[c]).indexOf(t[c]) < 0) return t[c].toLowerCase() === g[c][0].toLowerCase() ? 'Number ' + (i + 1) + ': ' + g[c] + ' can give only allele ' + g[c][0] + '.' : 'Number ' + (i + 1) + ': keep the order of the parent, ' + g.map(function (p) { return p[0].toUpperCase(); }).join(', ') + '.';
  return '';
}
function told(r, n) { return '<b>' + r.ok + ' of ' + n + ' right.</b>' + (r.no ? ' ' + r.no + ' not possible (✗).' : '') + (r.two ? ' ' + r.two + ' written twice (2x).' : '') + (r.miss.length ? ' ' + r.miss.length + ' still missing.' : ''); }
function all(K, miss) { return '<div class="all">' + K.map(function (k) { return '<span' + (miss && miss.indexOf(k) > -1 ? ' class="mis"' : '') + '>' + k + '</span>'; }).join('') + '</div>'; }
function btn(a, words, on, more) { return '<button type="button" data-a="' + a + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + (more || '') + '>' + words + '</button>'; }
function playFilm(el) { for (var k = 0, t; k < 40 && (t = el.querySelector('[data-r="c"]') || el.querySelector('[data-r="1"]:not([disabled])')); k++) t.click(); }
function hide(s) { return HIDE; }
// ---- every gamete found: the celebration (party.js). The harder the parent, the more: 4 loci confetti, 5 loci or 8 gametes balloons too, 6 loci or 16 gametes the fireworks ----
function party(g) { var n = kinds(g).length; if (window.PARTY) PARTY.go(n > 8 || g.length > 5 ? 3 : n > 4 || g.length > 4 ? 2 : 1); }
function cheer(show) { return show && window.PARTY ? link('data-p="again"', '🎆 Celebrate again') + link('data-p="sound"', PARTY.sound() ? '🔊 Turn sound off' : '🔇 Turn sound on') : ''; }
document.addEventListener('click', function (e) {
  var t = e.target.closest('.gb [data-p]'), k, g; if (!window.PARTY) return;
  if (!t) { if (e.target.closest('main button, nav a, header a')) PARTY.stop(); return; }
  g = t.closest('.gb').querySelector('.par').textContent.split(' '); k = t.getAttribute('data-p');
  if (k === 'again') party(g); else t.textContent = PARTY.sound(!PARTY.sound()) ? '🔊 Turn sound off' : '🔇 Turn sound on';
}, true);   // "I am done" comes when a parent is finished
function wire(el, act, typed) {
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (t && !t.disabled) act(t.getAttribute('data-a')); });
  el.addEventListener('input', function (e) { if (e.target.matches('[data-in]')) typed(+e.target.getAttribute('data-in'), e.target); });
  el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || !e.target.matches('[data-in]')) return; e.preventDefault(); e.stopPropagation(); var n = el.querySelector('[data-in="' + (+e.target.getAttribute('data-in') + 1) + '"]'); if (n) n.focus(); else act('check'); });
}
function type(s, i, x) { s.w[i] = x.value; if (!s.mark || !s.mark.some(Boolean)) { var old = x.closest('.gb').querySelector('.msg.bad[role=status]'); if (old) old.remove(); } if (s.mark && s.mark[i]) { s.mark[i] = 0; var l = x.closest('label'); l.className = ''; l.querySelector('i').textContent = ''; } }
function focus(el, a) { var f = el.querySelector('[data-a="' + a + '"]:not([disabled])') || el.querySelector('.msg.bad') || el.querySelector('[data-in]') || el.querySelector('[data-a]:not([disabled])'); if (f) { if (f.matches('.msg')) f.tabIndex = -1; f.focus({ preventScroll: true }); } }
// ---- branch one locus, judge it, read the paths: the practice parents and the exam question on the screen ----
function branchScreen(g, s, tools, note, moved) {
  var p = g[s.at], U = p[0].toUpperCase();
  return ask('<b>' + p + ':</b> what does ' + (s.at ? 'each branch get?' : 'it give?') + ' Tap one letter or both. Then press Draw it.', [U, U.toLowerCase()].map(function (a) { return btn('a' + a, a, s.add.indexOf(a) > -1); }).join('') + go('c2', 'Draw it') + tools) + note +
    show(tree(g, s.at, false, { still: !moved, next: true, shade: true }), 'Branches with ' + kinds(g.slice(0, s.at)).length + ' paths', .85);
}
function branchJudge(g, s) {   // right: the branches grow by one locus
  var p = g[s.at], need = gives(p);
  if (s.add.slice().sort().join() === need.slice().sort().join()) { s.at++; s.add = []; return { ok: true, say: '' }; }
  return { ok: false, say: !s.add.length ? 'Tap the letter or letters first.' : isHet(p) ? p + ' has two different letters. Every branch splits in two.' : p + ' can give only allele ' + p[0] + '.' };
}
function branchTap(s, v) { var i = s.add.indexOf(v); if (i > -1) s.add.splice(i, 1); else s.add.push(v); }
function readScreen(g, s, b, buttons, note, moved) {   // each box on the line of its own branch
  var n = g.length, K = kinds(g), phone = window.innerWidth < 600, z = phone ? 1 : .85, P = phone ? 40 : K.length > 8 ? 29 : 36;   // P = the height of one line: branch and box
  return ask('<b>Read each path.</b> Write one gamete in each box.', buttons) + note + '<div class="across" style="--line:' + P + 'px;--top:' + (phone ? 0 : 72 * z) + 'px"><div>' +
    show(tree(g, n, false, { still: !moved, shade: true, across: true, bare: phone, row: P / z, col: phone ? Math.min(58, Math.floor((window.innerWidth - 246) / (n - 1))) : 58 }), 'Branches with ' + K.length + ' paths', z) + '</div>' + boxes(s, K, b) + '</div>';
}
function fullTree(g, still) { return show(tree(g, g.length, true, { still: still, list: true, shade: true }), 'Branches with ' + kinds(g).length + ' paths, each with its gamete', .85); }
// ---- with help: one parent, four moves ----
function build(id, n) { return function (el, saved, b) {
  var s = saved && good(saved.g) && saved.g.length === n && saved.w ? JSON.parse(JSON.stringify(saved)) : fresh(0, 2), say = '', ok = false, moved = false, win = 0;
  function fresh(done, h) { return { g: parent(n, h), h: h, asked: false, st: 0, num: [], n: 0, calc: false, ver: false, at: 0, add: [], w: [], tries: 0, done: done }; }
  function draw() {
    var g = s.g, K = kinds(g), st = s.st, right = s.ver && s.n === count(g), o;
    function pic(t, words) { return show(t, words, 1); }
    var tools = (st || s.asked ? link('data-a="back"', '← Back') : '') + link('data-a="new"', 'A different parent');
    if (st === 0 && !s.asked) o = ask(exq(g.join('')), go('start', 'Start →') + tools);   // the question comes first, every time
    else if (st === 0) o = ask('How many <b>different</b> alleles can each locus give? Tap 1 or 2 under each one.', go('c0', 'Check') + tools) + note() + '<div class="loci">' + g.map(function (p, i) { return '<div class="lo" role="group" aria-label="' + p + '"><b>' + p + '</b><div class="row">' + btn('u' + i + '1', '1', s.num[i] === 1) + btn('u' + i + '2', '2', s.num[i] === 2) + '</div></div>'; }).join('') + '</div>';
    var nums = g.map(function (p, i) { return btn('n' + (i + 1), i + 1, s.n === i + 1); }).join('');
    if (st === 1) o = (right ? ask('✓ <b>Verified:</b> ' + times(g) + ' = ' + K.length + ' gametes. The same answer.', go('branch', 'Now branch →') + tools) : s.calc && !s.ver ? ask('Is it right? Press Verify. It multiplies the 2s and 1s.', go('verify', 'Verify') + tools) : ask(s.n && !s.ver ? '<b>n = ' + s.n + '.</b> Now press Calculate.' : '<b>How many loci are heterozygous?</b> Tap ' + g.map(function (p, i) { return i + 1; }).join(', ').replace(/, (\d)$/, ' or $1') + '.', nums + (s.n && !s.ver ? go('calc', 'Calculate') : '') + tools)) +
      (s.ver && !right ? '<p class="msg bad" role="status"><b>Not the same:</b> ' + times(g) + ' = <b>' + K.length + ' gametes</b>, not ' + Math.pow(2, s.n) + '. Heterozygous: ' + hets(g) + '. Tap another number.</p>' : '') +
      pic({ vb: [12, 0, 56 + (n - 1) * COL, 66], svg: cards(g, 1) }, 'The parent with 2 or 1 under each locus') + '<div class="calc">' + formula(s.n, s.calc) + '</div>';
    if (st === 2) o = branchScreen(g, s, tools, ok ? '' : note(), moved);
    if (st === 3) o = readScreen(g, s, b, go('check', 'Check') + (s.tries > 1 ? btn('show', 'Show them') : '') + tools, note(), moved);
    if (st === 4) o = ask('<b>a.</b> The formula says <b>' + K.length + ' gametes</b>. <b>b.</b> ' + (s.shown ? 'Here are all ' + K.length + '.' : 'You found <b>' + K.length + '</b>. ✓ None is missing.'), next(id) + cheer(!s.shown)) + fullTree(g, !moved) + '<div class="calc">' + formula(count(g), true) + '</div><div class="mid"><span>Build another. Heterozygous loci:</span>' + [2, 3, 4].filter(function (h) { return h < n; }).map(function (h) { return btn('h' + h, h === 4 ? '4 (exam)' : h); }).join('') + '</div>';
    el.innerHTML = hide(s) + '<div class="gb"><span class="par" hidden>' + g.join(' ') + '</span>' + o + '</div>';
  }
  function note() { return say ? '<p class="msg' + (ok ? ' ok' : ' bad') + '" role="status">' + say + '</p>' : ''; }
  function act(a) {
    var g = s.g, K = kinds(g), v = a.slice(1), i; say = ''; ok = moved = false;
    if (a === 'new') s = fresh(s.done, s.h);
    else if (/^h\d$/.test(a)) s = fresh(s.done, +v);
    else if (a === 'start') s.asked = true;
    else if (a === 'back') { if (!s.st) s.asked = false; else if (s.st === 3) { s.st = 2; s.at = n - 1; s.add = []; } else if (s.st === 2 && s.at) { s.at--; s.add = []; } else s.st--; }
    else if (a === 'show') { s.st = 4; s.shown = true; s.done++; }
    else if (a[0] === 'u') s.num[+v[0]] = +v[1];
    else if (a === 'c0') { i = g.map(function (p, k) { return s.num[k] === gives(p).length; }).indexOf(false); if (i < 0) s.st = 1; else say = !s.num[i] ? 'Choose 1 or 2 for ' + g[i] + '.' : isHet(g[i]) ? g[i] + ' has two different letters. It can give allele ' + g[i][0] + ' or allele ' + g[i][1] + '.' : g[i] + ' has the same letter twice. It can give only allele ' + g[i][0] + '.'; }
    else if (a === 'c2') { var j = branchJudge(g, s); ok = moved = j.ok; say = j.say; if (s.at === n) s.st = 3; }
    else if (a === 'check') { var r = marks(s, K); if (r.ok === K.length) { s.st = 4; s.shown = false; s.done++; win = K.length; } else { s.tries++; say = told(r, K.length) + (why(s, K, g) ? '<br>' + why(s, K, g) : ''); } }
    else if (a === 'calc') { if (s.n) s.calc = true; }
    else if (a === 'verify') s.ver = true;
    else if (a === 'branch') { s.st = 2; s.at = 0; }
    else if (a[0] === 'n') { s.n = +v; s.calc = s.ver = false; }
    else if (a[0] === 'a') branchTap(s, v);
    draw(); keep(); focus(el, a); if (win) party(s.g); win = 0;
  }
  function keep() { b.S().v[id] = s; b.save(); }
  wire(el, act, function (i, x) { type(s, i, x); keep(); }); draw();
  return { data: function () { return s; }, check: function () { return s.done ? { ok: true } : { ok: false, say: 'Finish one parent first.' }; } };
}; }
// ---- the exam question: 16 gametes. On the screen: step by step, with the branches. On paper: as on the exam, no help ----
function exam(id) { return function (el, saved, b) {
  var s = saved && good(saved.g) && count(saved.g) === 4 && saved.w ? JSON.parse(JSON.stringify(saved)) : fresh(0, 0), say = '', moved = false;
  if (!s.add) { s.at = 0; s.add = []; }   // work saved before the branches were here
  function fresh(done, best) { return { g: parent(5 + Math.floor(Math.random() * 2), 4), st: 0, sure: '', at: 0, add: [], w: [], first: null, paper: false, done: done, best: best }; }
  var win = 0;
  function draw() {
    if (s.st === 2 && !s.paper) { steps(); return; }
    var g = s.g, K = kinds(g), o = hide(s) + '<div class="gb"><div class="head"><span class="par" hidden>' + g.join(' ') + '</span><span>' + exq(g.join('')) + '</span>' + (s.st > 0 && s.st < 4 ? link('data-a="back"', '← Back') : '') + '</div>';
    if (s.st === 0) o += '<div class="line"><span>How sure are you that you can answer both parts?</span><div class="row">' + Object.keys(SURE).map(function (k) { return btn('s' + k, SURE[k]); }).join('') + '</div></div>';
    if (s.st === 1 && !s.a) o += '<div class="line"><span><b>a.</b> How many?</span><div class="row">' + [4, 8, 16, 32, 64].map(function (v) { return btn('k' + v, v); }).join('') + '</div></div>';
    if (s.st > 0 && s.a) o += '<p class="msg' + (s.a === 16 ? ' ok' : ' bad') + '"><b>a.</b> ' + (s.a === 16 ? '✓ ' : 'You said ' + s.a + '. ') + '4 heterozygous loci (' + hets(g) + '): 2<sup>4</sup> = <b>16 gametes</b>.</p>';
    if (s.st === 1 && s.a) o += '<div class="line"><span><b>b.</b> List them. Where?</span><div class="row">' + btn('screen', 'Here on the screen, step by step') + btn('paper', 'On paper, as on the exam') + '</div></div>';
    if (s.st === 2) o += '<p>Write them on paper. Work until you think you have every one. Then compare.</p><div class="row"><button type="button" class="go" data-a="see">I am done. Show the gametes</button></div>';
    if (s.st === 3) o += all(K) + '<p class="q">Tick them off on your paper. How many of the 16 did you have?</p><div class="row">' + ['16', '12 to 15', '8 to 11', 'fewer than 8'].map(function (x, i) { return btn('r' + i, x); }).join('') + '</div>';
    var clean = !s.paper && !(s.miss && s.miss.length), END = '<div class="acts">' + next(id) + link('data-a="new"', 'Another parent') + cheer(!(s.miss && s.miss.length) && (!s.said || s.first === 16)) + '</div>';
    if (s.st === 4) o += (clean ? '' : all(K, s.miss)) + '<p class="msg' + (s.first === 16 ? ' ok' : ' bad') + '"><b>b.</b> First check: <b>' + (s.said || s.first + ' of 16') + '</b>. You were: <b>' + SURE[s.sure] + '</b>. ' + (s.first === 16 && s.a !== 16 ? 'Part b is right. Look at part a again.' : s.first === 16 ? (s.sure === 'sure' ? 'Right, and you knew it.' : 'You can do more than you thought.') : s.sure === 'sure' ? '<b>Sure and wrong:</b> draw the branches first. Then read each path.' : 'Draw the branches first. Then read each path.') + '</p>' + (s.miss && s.miss.length ? '<p>The boxes with a broken line are the ones you missed.</p>' : '') + END + (clean ? fullTree(g, true) : '') + '<p>Parents with all 16 at the first check: ' + s.best + ' of ' + s.done + '</p>';
    el.innerHTML = o + (say ? '<p class="msg bad" role="status">' + say + '</p>' : '')+ '</div>';
  }
  function steps() {   // one locus at a time, then read the paths
    var g = s.g, bad = say ? '<p class="msg bad" role="status">' + say + '</p>' : '', back = link('data-a="back"', '← Back');
    el.innerHTML = hide(s) + '<div class="gb"><span class="par" hidden>' + g.join(' ') + '</span><p class="goal"><b>b.</b> List the 16 gametes of <b>' + g.join('') + '</b>.</p>' +
      (s.at < g.length ? branchScreen(g, s, back, bad, moved) : readScreen(g, s, b, go('check', 'Check') + (s.first !== null ? btn('show', 'Show the missing ones') : '') + back, bad, moved)) + '</div>';
  }
  function end(n) { if (s.first === null) s.first = n; s.st = 4; s.done++; if (s.first === 16) s.best++; }
  function act(a) {
    var K = kinds(s.g), v = a.slice(1), r; say = ''; moved = false;
    if (a === 'new') s = fresh(s.done, s.best);
    else if (a === 'back') { if (s.st === 2 && !s.paper && s.at) { s.at--; s.add = []; } else if (s.st === 1 && s.a) s.a = 0; else s.st--; }
    else if (a[0] === 'k') s.a = +v;
    else if (a === 'screen' || a === 'paper') { s.paper = a === 'paper'; s.st = 2; s.at = 0; s.add = []; }
    else if (a === 'c2') { r = branchJudge(s.g, s); moved = r.ok; say = r.say; }
    else if (a[0] === 'a') branchTap(s, v);
    else if (a === 'see') s.st = 3;
    else if (a === 'show') { r = marks(s, K); s.miss = r.miss; end(r.ok); }
    else if (a === 'check') { r = marks(s, K); if (r.ok + r.no + r.two === 0) say = 'Write some gametes first.'; else { if (s.first === null) s.first = r.ok; if (r.ok === K.length) { s.miss = []; end(16); win = 16; } else say = told(r, 16) + (why(s, K, s.g) ? '<br>' + why(s, K, s.g) : '') + '<br>Repair them, then check again.'; } }
    else if (a[0] === 'r') { s.said = ['16 of 16', '12 to 15 of 16', '8 to 11 of 16', 'fewer than 8 of 16'][+v]; end([16, 12, 8, 0][+v]); if (v === '0') win = 16; }
    else if (a[0] === 's') { s.sure = v; s.st = 1; }
    draw(); keep(); focus(el, a); if (win) party(s.g); win = 0;
  }
  function keep() { b.S().v[id] = s; b.save(); }
  wire(el, act, function (i, x) { type(s, i, x); keep(); }); draw();
  return { data: function () { return s; }, check: function () { return s.done ? { ok: true } : { ok: false, say: 'Finish one parent first.' }; } };
}; }
function solve(el) {   // for the tests and My Sheet: one parent, all right
  var q = function (x) { return el.querySelector('[data-a="' + x + '"]'); }, g = el.querySelector('.par').textContent.split(' '), K = kinds(g);
  if (q('sthink')) { q('sthink').click(); q('k16').click(); q('screen').click(); }
  if (q('start')) q('start').click();
  if (q('c0')) { g.forEach(function (p, i) { q('u' + i + gives(p).length).click(); }); q('c0').click(); q('n' + count(g)).click(); q('calc').click(); q('verify').click(); q('branch').click(); }
  for (var k = 0; k < 12 && q('c2'); k++) { var U = el.querySelector('.acts [data-a^="a"]').textContent; g.forEach(function (p) { if (p[0].toUpperCase() === U) gives(p).forEach(function (a) { q('a' + a).click(); }); }); q('c2').click(); }
  if (q('check')) { K.forEach(function (k, i) { var x = el.querySelector('[data-in="' + i + '"]'); x.value = k; x.dispatchEvent(new Event('input', { bubbles: true })); }); q('check').click(); }
}
window.GAMETE10 = { watch: WATCH, playFilm: playFilm, build: build, exam: exam, solve: solve, kinds: kinds, parent: parent };
})();

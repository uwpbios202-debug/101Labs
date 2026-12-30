/* Build the Gametes (Stephen, 12/30/2026): the end of Lab 10, optional but highly suggested. On the exam students find all 16 gametes of a parent.
 * The method: 1 write 2 or 1 under each gene, 2 multiply, 3 branch gene by gene, 4 read each path. A homozygous gene never splits a branch.
 * GAMETE10.watch / halves = the two films. GAMETE10.build(id, loci) = a parent with help. GAMETE10.exam(id) = 16 gametes without help.
 * The letters are chosen so that capital and small look different (no C, K, O, P, S, U, V, W, X, Z). Load after bench.js and film.js. */
(function () {
'use strict';
var LETTERS = ['A', 'B', 'D', 'E', 'G', 'H', 'R', 'T'], SURE = { guess: 'Guessing', think: 'Think so', sure: 'Sure' };
document.head.insertAdjacentHTML('beforeend', '<style>.gb .par{font-size:1.35em;font-weight:700;letter-spacing:1px}.lb main .gb p{margin:4px 0}.gb .loci{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.gb .lo{border:2px solid #000;border-radius:10px;padding:6px 8px;text-align:center;background:#fff;color:#000}.gb .lo b{display:block;font-size:1.3em}.gb .lo.two{background:#fff3b0}.gb .lo .row{justify-content:center;margin:4px 0 0}.gb .lo button{min-width:44px;min-height:44px;padding:2px 10px}.gb [aria-pressed=true]{background:#FFD100!important;border-color:#000!important;color:#000!important}' +
  '.gb .list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:6px 0;max-width:760px}.gb .list label{display:flex;align-items:center;gap:6px;color:#000}.gb .list label b{min-width:1.6em;text-align:right}.gb .list input{flex:1;min-width:0;width:100%;min-height:44px;padding:4px 8px;font-size:1.15em;font-weight:700;letter-spacing:1px;box-sizing:border-box;border:2px solid #555;border-radius:8px;color:#000;background:#fff}.gb .list .ok input{border-color:#1b6e2a;background:#e6f4ea}.gb .list .no input{border-color:#b3141b;border-style:dashed;background:#fdecec}.gb .list i{font-style:normal;font-weight:700;min-width:1em}' +
  '.gb .all{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px;margin:6px 0;max-width:640px}.gb .all span{border:2px solid #000;border-radius:8px;background:#FFD100;color:#000;font-weight:700;text-align:center;padding:2px 4px;letter-spacing:1px}.gb .all .mis{background:#fff;border-style:dashed}@media(max-width:600px){.gb .list{grid-template-columns:1fr 1fr;gap:6px 4px}.gb .list label{gap:3px}.gb .list label b{min-width:1.5em}.gb .list input{font-size:16px;letter-spacing:0;padding:4px}}@media(min-width:900px){.gb .side{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:start}}</style>');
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
  o = o || {}; var lv = [['']], i, c, W = 80 + (g.length - 1) * COL + (o.list ? 40 + g.length * 15 : 0), row = o.row || 30;
  for (i = 0; i < upto; i++) { var next = []; lv[i].forEach(function (x) { gives(g[i]).forEach(function (a) { next.push(x + a); }); }); lv.push(next); }
  var N = lv[upto].length, full = o.full === undefined ? N : o.full, H = o.full === 0 ? 0 : Math.max(full, 2) * row, out = cards(g, o.nums === undefined ? 1 : o.nums);
  function y(c, k) { return 72 + (k + .5) * H / lv[c].length; }
  for (c = 1; c <= upto; c++) lv[c].forEach(function (x, k) {
    var par = Math.floor(k / (lv[c].length / lv[c - 1].length)), cx = 40 + (c - 1) * COL, px = c === 1 ? 6 : cx - COL + 13, py = c === 1 ? 72 + H / 2 : y(c - 1, par), fresh = c === upto && !o.still;
    out += '<path d="M' + px + ' ' + py + 'L' + (cx - 13) + ' ' + y(c, k) + '"' + (fresh ? ' class="tl" pathLength="1"' : '') + ' stroke="#b3141b" stroke-width="2.5" fill="none"/><text x="' + cx + '" y="' + (y(c, k) + 7) + '"' + (fresh ? ' class="tw" style="animation-delay:.3s"' : '') + ' font-size="21" font-weight="700" text-anchor="middle" fill="#000">' + x.slice(-1) + '</text>';
  });
  if (list) { var w = 14 + g.length * 15, lx = 40 + (g.length - 1) * COL + 26; lv[upto].forEach(function (x, k) { out += '<g class="tw" style="animation-delay:' + k * .25 + 's"><rect x="' + lx + '" y="' + (y(upto, k) - 13) + '" width="' + w + '" height="26" rx="7" fill="#FFD100" stroke="#000"/><text x="' + (lx + w / 2) + '" y="' + (y(upto, k) + 7) + '" font-size="19" font-weight="700" text-anchor="middle" fill="#000">' + x + '</text></g>'; }); }
  return { vb: [0, 0, W, H ? H + 78 : 68], svg: out, n: N };
}
function show(t, words) { return '<svg viewBox="' + t.vb.join(' ') + '" role="img" aria-label="' + words + '" style="display:block;width:' + t.vb[2] + 'px;max-width:100%;height:auto">' + t.svg + '</svg>'; }
// ---- film 1: the method, with 4 gametes ----
var W4 = ['Aa', 'Bb', 'DD', 'ee'];
function shot(mv, upto, o, say, alt) { o.list = true; o.full = upto ? 4 : 0; o.row = 44; var t = tree(W4, upto, o.read, o); return { vb: t.vb, mv: mv, say: say, more: t.svg, alt: alt }; }
var WATCH = LabFilm.film('gb_watch', [
  shot(-1, 0, { nums: 0 }, 'A parent with <b>four loci</b>: Aa Bb DD ee. Each locus is on a different pair of chromosomes.', 'Four cards: Aa, Bb, DD, ee'),
  shot(0, 0, { nums: 2 }, '<b>Under each one, write how many different letters it can give.</b> Aa gives A or a: 2. DD gives only D: 1.', 'Under the cards: 2, 2, 1, 1'),
  shot(1, 0, { nums: 1 }, '<b>Multiply:</b> 2 x 2 x 1 x 1 = <b>4 gametes</b>. It is the same as 2ⁿ. Here n = 2 heterozygous loci.', 'The numbers 2, 2, 1, 1'),
  shot(2, 1, {}, '<b>Branch.</b> Start with Aa: one branch for A, one for a.', 'Two branches: A and a'),
  shot(2, 2, {}, 'Bb is heterozygous, so <b>every branch splits in two</b>: B and b.', 'Four branches'),
  shot(2, 3, {}, 'DD is homozygous, so <b>no split</b>. Every branch gets D.', 'Still four branches, each with D'),
  shot(2, 4, {}, 'ee is homozygous too. Every branch gets e.', 'Still four branches, each with e'),
  shot(3, 4, { read: true, still: true }, '<b>Read each path</b> from left to right. Four paths, four gametes.', 'Four gametes: ABDe, AbDe, aBDe, abDe')
], { moves: ['2 or 1', 'Multiply', 'Branch', 'Read'] });
// ---- film 2: 16 lines without a tree: 8 and 8, 4 and 4, 2 and 2, 1 and 1 ----
var W16 = ['Aa', 'Bb', 'Dd', 'Ee', 'RR'];
function lines(upto) {
  var K = kinds(W16), o = '<rect width="430" height="452" fill="#fff"/>' + W16.map(function (p, i) { var x = 90 + i * 72; return '<rect x="' + (x - 28) + '" y="4" width="56" height="30" rx="8" fill="' + (isHet(p) ? '#FFD100' : '#fff') + '" stroke="#000" stroke-width="2"/><text x="' + x + '" y="26" font-size="20" font-weight="700" text-anchor="middle" fill="#000">' + p + '</text>'; }).join('');
  K.forEach(function (k, r) {
    var y = 58 + r * 25; if (upto) { var half = Math.pow(2, 4 - Math.min(upto, 4)); if (upto < 5 && Math.floor(r / half) % 2 === 0) o += '<rect x="' + (90 + (upto - 1) * 72 - 26) + '" y="' + (y - 18) + '" width="52" height="25" fill="#e4dcf3"/>'; }
    o += '<text x="34" y="' + y + '" font-size="16" text-anchor="end" fill="#000">' + (r + 1) + '.</text><path d="M44 ' + (y + 6) + 'H414" stroke="#bbb"/>';
    for (var c = 0; c < upto; c++) o += '<text x="' + (90 + c * 72) + '" y="' + y + '"' + (c === upto - 1 ? ' class="tw" style="animation-delay:' + r * .06 + 's"' : '') + ' font-size="20" font-weight="700" text-anchor="middle" fill="#000">' + k[c] + '</text>';
  });
  return o;
}
var HALF = ['This parent is Aa Bb Dd Ee RR. 2 x 2 x 2 x 2 x 1 = 16. So <b>write the numbers 1 to 16 first</b>. Now you cannot lose one.', '<b>Aa: 8 and 8.</b> The first half gets A, the second half gets a.', '<b>Bb: 4 and 4.</b> Then 4 and 4 again, to the bottom.', '<b>Dd: 2 and 2</b>, to the bottom.', '<b>Ee: 1 and 1.</b> E, e, E, e, to the bottom.', '<b>RR: no choice.</b> Every line gets R. Read each line: 16 gametes, all different.'];
var HALVES = LabFilm.film('gb_half', HALF.map(function (s, i) { return { vb: [0, 0, 430, 452], mv: i, say: s, more: lines(i), alt: 'Sixteen numbered lines, ' + i + ' of 5 columns filled' }; }), { moves: ['1 to 16', '8 and 8', '4 and 4', '2 and 2', '1 and 1', 'Same'] });
// ---- the numbered boxes: one gamete in each ----
function boxes(s, K, b) { return '<div class="list">' + K.map(function (k, i) { var m = s.mark && s.mark[i]; return '<label class="' + (m === 1 ? 'ok' : m ? 'no' : '') + '"><b>' + (i + 1) + '.</b><input type="text" data-in="' + i + '" value="' + b.esc(s.w[i] || '') + '" aria-label="Gamete ' + (i + 1) + '" maxlength="12" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><i aria-hidden="true">' + (m === 1 ? '✓' : m === 2 ? '✗' : m === 3 ? '2x' : '') + '</i></label>'; }).join('') + '</div>'; }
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
  var s = saved && good(saved.g) && saved.g.length === n && saved.w ? JSON.parse(JSON.stringify(saved)) : fresh(0, 2), say = '', ok = false;
  function fresh(done, h) { return { g: parent(n, h), h: h, st: 0, num: [], guess: 0, sure: '', at: 0, add: [], w: [], tries: 0, done: done }; }
  function draw() {
    var g = s.g, K = kinds(g), o = hide(s) + '<div class="gb"><p><b>Heterozygous loci:</b></p><div class="row">' + [2, 3, 4].map(function (h) { return btn('h' + h, h + (h === 4 ? ' (exam)' : ''), s.h === h); }).join('') + '</div><p>Parent: <span class="par">' + g.join(' ') + '</span></p>';
    if (s.st === 0) o += '<p class="q">1. How many <b>different</b> letters can each one give?</p><div class="loci">' + g.map(function (p, i) { return '<div class="lo" role="group" aria-label="' + p + '"><b>' + p + '</b><div class="row">' + btn('u' + i + '1', '1', s.num[i] === 1) + btn('u' + i + '2', '2', s.num[i] === 2) + '</div></div>'; }).join('') + '</div><div class="row"><button type="button" class="go" data-a="c0">Check</button></div>';
    if (s.st === 1) o += show(tree(g, 0, false, { nums: 1, full: 0 }), 'Under each gene 2 or 1') + '<p class="q">2. Multiply: ' + times(g) + ' = ? First say how sure you are.</p><div class="row">' + Object.keys(SURE).map(function (k) { return btn('s' + k, SURE[k], s.sure === k); }).join('') + '</div><div class="row">' + [2, 4, 8, 16, 32].map(function (v) { return btn('n' + v, v, undefined, s.sure ? '' : ' disabled'); }).join('') + '</div>';
    if (s.st > 1) o += '<p class="msg' + (s.guess === K.length ? ' ok' : ' bad') + '">' + times(g) + ' = <b>' + K.length + ' gametes</b>, the same as 2<sup>' + count(g) + '</sup>. You said ' + s.guess + ' (' + SURE[s.sure] + ').' + (s.guess !== K.length && s.sure === 'sure' ? ' <b>Sure and wrong:</b> watch this one.' : '') + '</p>';
    if (s.st === 2) { var L = g[s.at][0].toUpperCase(); o += '<p class="q">3. Branch. Now <b>' + g[s.at] + '</b> (' + (s.at + 1) + ' of ' + n + '). ' + (s.at ? 'What does each branch get?' : 'What do you start with?') + '</p><div class="row">' + [L, L.toLowerCase()].map(function (a) { return btn('a' + a, a, s.add.indexOf(a) > -1); }).join('') + '<button type="button" class="go" data-a="c2">Add to the branches</button></div>' + note(); }
    if (s.st === 3) o += '<p class="q">4. Read each path from left to right. Write the gametes.</p>';
    if (s.st > 1) { var pic = show(tree(g, s.st === 2 ? s.at : n, s.st === 4, { still: s.st > 2, list: s.st === 4 }), 'Branches with ' + kinds(g.slice(0, s.st === 2 ? s.at : n)).length + ' paths'); o += s.st === 3 ? '<div class="side"><div>' + pic + '</div><div>' + boxes(s, K, b) + '<div class="row"><button type="button" class="go" data-a="check">Check my gametes</button>' + (s.tries > 1 ? btn('show', 'Show them') : '') + '</div>' + note() + '</div></div>' : pic; }
    if (s.st === 4) o += '<p class="msg ok"><b>All ' + K.length + ' gametes.</b>' + (s.h < 4 ? ' Next, try ' + (s.h + 1) + ' heterozygous loci: twice as many.' : ' This is what the exam asks.') + '</p><div class="row">' + (s.h < 4 ? '<button type="button" class="go" data-a="h' + (s.h + 1) + '">Try ' + (s.h + 1) + ' heterozygous loci</button>' : '') + btn('new', 'Another parent like this') + '</div><p>Parents finished: ' + s.done + '</p>';
    el.innerHTML = o + (s.st === 3 || s.st === 2 ? '' : note()) + (s.st < 4 ? '<div class="row">' + (s.st ? btn('back', '← One step back') : '') + btn('new', 'A different parent') + '</div>' : '') + '</div>';
  }
  function note() { return say ? '<p class="msg' + (ok ? ' ok' : ' bad') + '" role="status">' + say + '</p>' : ''; }
  function act(a) {
    var g = s.g, K = kinds(g), v = a.slice(1), i; say = ''; ok = false;
    if (a === 'new') s = fresh(s.done, s.h);
    else if (/^h\d$/.test(a)) s = fresh(s.done, +v);
    else if (a === 'back') { if (s.st === 3) { s.st = 2; s.at = n - 1; s.add = []; } else if (s.st === 2 && s.at) { s.at--; s.add = []; } else s.st--; }
    else if (a === 'show') { s.st = 4; s.done++; }
    else if (a[0] === 'u') s.num[+v[0]] = +v[1];
    else if (a === 'c0') { i = g.map(function (p, k) { return s.num[k] === gives(p).length; }).indexOf(false); if (i < 0) s.st = 1; else say = !s.num[i] ? 'Choose 1 or 2 for ' + g[i] + '.' : isHet(g[i]) ? g[i] + ' has two different letters. It can give ' + g[i][0] + ' or ' + g[i][1] + '.' : g[i] + ' has the same letter twice. It can give only ' + g[i][0] + '.'; }
    else if (a === 'c2') { var p = g[s.at], need = gives(p); if (s.add.slice().sort().join() === need.slice().sort().join()) { s.at++; s.add = []; ok = true; say = need.length > 1 ? 'Every branch split in two.' : 'No split. Every branch got ' + p[0] + '.'; if (s.at === n) { s.st = 3; say = ''; } } else say = !s.add.length ? 'Tap the letter or letters first.' : isHet(p) ? p + ' has two different letters. Every branch splits in two.' : p + ' can give only ' + p[0] + '.'; }
    else if (a === 'check') { var r = marks(s, K); if (r.ok === K.length) { s.st = 4; s.done++; } else { s.tries++; say = told(r, K.length) + (why(s, K, g) ? '<br>' + why(s, K, g) : ''); } }
    else if (a[0] === 's') s.sure = v;
    else if (a[0] === 'n' && s.sure) { s.guess = +v; s.st = 2; s.at = 0; }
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
    var g = s.g, K = kinds(g), o = hide(s) + '<div class="gb"><p>Parent: <span class="par">' + g.join(' ') + '</span></p><p class="q">Find all the possible gametes.</p>';
    if (s.st === 0) o += '<p>How sure are you that you can find every one?</p><div class="row">' + Object.keys(SURE).map(function (k) { return btn('s' + k, SURE[k]); }).join('') + '</div>';
    if (s.st === 1) o += '<p>Where do you want to write them?</p><div class="row">' + btn('screen', 'Here on the screen') + btn('paper', 'On paper, as on the exam') + '</div>';
    if (s.st === 2) o += (s.paper ? '<p>Write them on paper. Work until you think you have every one. Then compare.</p><div class="row"><button type="button" class="go" data-a="see">I am done. Show the gametes</button></div>' : boxes(s, K, b) + '<div class="row"><button type="button" class="go" data-a="check">Check my gametes</button>' + (s.first !== null ? btn('show', 'Show the missing ones') : '') + '</div>');
    if (s.st === 3) o += all(K) + '<p class="q">Tick them off on your paper. How many of the 16 did you have?</p><div class="row">' + ['16', '12 to 15', '8 to 11', 'fewer than 8'].map(function (x, i) { return btn('r' + i, x); }).join('') + '</div>';
    if (s.st === 4) o += all(K, s.miss) + '<p class="msg' + (s.first === 16 ? ' ok' : ' bad') + '">First check: <b>' + (s.said || s.first + ' of 16') + '</b>. You were: <b>' + SURE[s.sure] + '</b>. ' + (s.first === 16 ? (s.sure === 'sure' ? 'Right, and you knew it.' : 'You can do more than you thought.') : s.sure === 'sure' ? '<b>Sure and wrong:</b> number your lines 1 to 16 first.' : 'Number your lines 1 to 16 first. Then 8 and 8, 4 and 4, 2 and 2, 1 and 1.') + '</p>' + (s.miss && s.miss.length ? '<p>The boxes with a broken line are the ones you missed.</p>' : '') + '<div class="row"><button type="button" class="go" data-a="new">Another parent</button></div><p>Parents with all 16 at the first check: ' + s.best + ' of ' + s.done + '</p>';
    el.innerHTML = o + (say ? '<p class="msg bad" role="status">' + say + '</p>' : '') + (s.st > 0 && s.st < 4 ? '<div class="row">' + btn('back', '← One step back') + '</div>' : '') + '</div>';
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
  if (q('sthink') && !q('n4')) { q('sthink').click(); q('screen').click(); }
  else if (q('c0')) { g.forEach(function (p, i) { q('u' + i + gives(p).length).click(); }); q('c0').click(); q('sthink').click(); q('n' + K.length).click(); g.forEach(function (p) { gives(p).forEach(function (a) { q('a' + a).click(); }); q('c2').click(); }); }
  if (q('check')) { K.forEach(function (k, i) { var x = el.querySelector('[data-in="' + i + '"]'); x.value = k; x.dispatchEvent(new Event('input', { bubbles: true })); }); q('check').click(); }
}
window.GAMETE10 = { watch: WATCH, halves: HALVES, build: build, exam: exam, solve: solve, kinds: kinds, parent: parent };
})();

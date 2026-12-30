/* Lab 10 only: the Punnett square, the pedigree and the bead trait as LabBench items (type 'model'). Load after bench.js and before manual10.js's pages use it.
 * Gen.square({ id, lead, top, side, phen, ... }) -> item. The student makes the gametes, fills the boxes, counts their own boxes.
 *   top, side  { name, g: [['G','g'],['F','f']] } = the two alleles at each locus; X-linked: ['XN','Xn'] and ['XN','Y']
 *   phen       [{ n: 'yellow', one: 'seeds', c: '#ffd84d', t: boxKeys => true }], t(k) = does a box (key like 'Gg Ff') show it?
 *   sexes      true = no counting of kinds; use ask
 *   geno       true = count the genotypes too;   same: true = the second parent makes the same gametes, filled in for the student
 *   ask        [{ q, a, unit, hint, x, of }] questions while the square stays on the screen
 * Gen.pedigree({ id, lead, fig: 'alb' | 'color' | 'hd' | 'tay' | 'achon' }) -> item. Every person: (shape,) shading, genotype, with a reason as hint.
 * Gen.trait({...}), Gen.own({...}) = the bead person: checked against the student's own beads.
 * Nothing is judged when b.live(item) says no (a draft answer that Stephen has not approved yet): the student fills everything in and it is saved. */
(function () {
'use strict';
var SRC14 = 'Campbell 12th ed., Ch. 14', SRC15 = 'Campbell 12th ed., Ch. 15';
var ORD = ['XN', 'Xn', 'XO', 'Xo', 'Y', 'IA', 'IB', 'io', 'R1', 'R2'];
var HTML = { XN: 'X<sup>N</sup>', Xn: 'X<sup>n</sup>', XO: 'X<sup>O</sup>', Xo: 'X<sup>o</sup>', Y: 'Y', IA: 'I<sup>A</sup>', IB: 'I<sup>B</sup>', io: 'i<sup>o</sup>', R1: 'R<sup>1</sup>', R2: 'R<sup>2</sup>' };
var TXT = { XN: 'Xᴺ', Xn: 'Xⁿ', XO: 'Xᴼ', Xo: 'Xᵒ', Y: 'Y', IA: 'Iᴬ', IB: 'Iᴮ', io: 'iᵒ', R1: 'R¹', R2: 'R²' };
var SAY = { XN: 'X big N', Xn: 'X small n', XO: 'X big O', Xo: 'X small o', IA: 'I A', IB: 'I B', io: 'i o', R1: 'R 1', R2: 'R 2' };
var ITEMS = {};
function esc(s) { return Mastery.esc(s); }
function rank(a) { var i = ORD.indexOf(a); return i > -1 ? i : a === a.toUpperCase() ? 0 : 1; }
function pair(a, b) { return rank(a) <= rank(b) ? a + '|' + b : b + '|' + a; }
function al(a) { return HTML[a] || a; }
function txt(a) { return TXT[a] || a; }
// a box key 'G|g F|f' as html, as text, and for a screen reader
function html(k) { return k.split(' ').map(function (p) { return p.split('|').map(al).join(''); }).join(' '); }
function text(k) { return k.split(' ').map(function (p) { return p.split('|').map(txt).join(''); }).join(' '); }
function said(k) { return k.split(' ').map(function (p) { return p.split('|').map(function (a) { return SAY[a] || (a === 'Y' ? 'Y' : (a === a.toUpperCase() ? 'big ' : 'small ') + a); }).join(' '); }).join(', '); }
function plain(k) { return k.replace(/\|/g, ''); }
function has(k, a) { return k.split(/[| ]/).indexOf(a) > -1; }
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function arr(v) { return Array.isArray(v) ? v : []; }
function draft(it, src) { it.draft = true; it.src = src || SRC14; return it; }
function live(b, it) { return !b || !b.live || b.live(it) !== false; }
function gametes(g) { return g.reduce(function (l, loc) { var o = []; l.forEach(function (x) { loc.forEach(function (a) { o.push(x ? x + ' ' + a : a); }); }); return o; }, ['']); }
function boxKey(t, s) { var a = t.split(' '), b = s.split(' '); return a.map(function (x, i) { return pair(x, b[i]); }).join(' '); }
// finished: press the kit's own button, so the kit writes down the result and shows the reason
function auto(box) { var li = box.closest('li'), g = li && li.querySelector('[data-model]'); if (g) setTimeout(function () { if (document.contains(g)) g.click(); }, 0); }
function uniq(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
function sorted(l) { return l.slice().sort().join(','); }

// ---- small pictures: a word always stands beside the color ----
function dot(p) { return '<i class="gx-dot' + (p.shape ? ' ' + p.shape : '') + '" style="background:' + p.c + '" aria-hidden="true"></i>'; }

// ================= Punnett square =================
function square(c) {
  var T = gametes(c.top.g), D = gametes(c.side.g), N = T.length, n = c.top.g.length;
  var keys = []; D.forEach(function (d) { T.forEach(function (t) { keys.push(boxKey(t, d)); }); });
  var per = c.top.g.map(function (loc, i) {          // the genotypes to choose from, one row of buttons for each locus
    var a = uniq(loc.concat(c.side.g[i])), y = a.indexOf('Y') > -1, l = [];
    if (c.pool) a = c.pool[i];
    a = a.slice().sort(function (p, q) { return rank(p) - rank(q); });
    a.forEach(function (p, x) { a.slice(x).forEach(function (q) { if (!(p === 'Y' && q === 'Y')) l.push(pair(p, q)); }); });
    return uniq(l);
  });
  var count = [];
  (c.phen || []).forEach(function (p, i) { count.push({ id: 'p' + i, kind: 'phen', html: dot(p) + ' ' + esc(p.n), name: p.n, a: keys.filter(p.t).length, hint: p.hint }); });
  if (c.geno) uniq(keys).sort(function (a, b) { return per[0].indexOf(a) - per[0].indexOf(b); }).forEach(function (k, i) { count.push({ id: 'g' + i, kind: 'geno', html: html(k), name: text(k), a: keys.filter(function (x) { return x === k; }).length }); });
  var kinds = uniq(count.map(function (x) { return x.kind; }));
  function ratio(kind, S) { return count.filter(function (x) { return x.kind === kind && +obj(S.c)[x.id] > 0; }).map(function (x) { return +S.c[x.id] + ' ' + x.name; }).join(' : '); }
  function fix(v) { v = obj(v); v.t = arr(v.t).slice(0, N); v.d = arr(v.d).slice(0, N); v.b = arr(v.b).slice(0, N * N); v.c = obj(v.c); v.ok = obj(v.ok); v.q = obj(v.q); return v; }
  function stage(S) {
    if (S.t.length < N) return 't'; if (S.d.length < N) return 'd'; if (S.b.length < N * N) return 'b';
    var k = kinds.filter(function (x) { return !S.ok[x]; })[0]; if (k) return k;
    var q = (c.ask || []).findIndex(function (x, i) { return !S.ok['q' + i]; }); return q > -1 ? 'q' + q : 'end';
  }
  function grid(S, st) {
    var at = st === 'b' ? S.b.length : -1, row = Math.floor(at / N), col = at % N, showPh = c.phen && (S.ok.phen || !kinds.length);
    function head(l, i, on, slot) { return '<span class="gx-g' + (on ? ' on' : '') + (slot ? ' slot' : '') + '">' + (l[i] ? l[i].split(' ').map(al).join(' ') + word(l[i]) : '?') + '</span>'; }
    var h = '<table class="gx-sq n' + N + '"><caption>' + esc(c.top.name) + ' across the top: <b>' + html(c.top.g.map(function (x) { return pair(x[0], x[1]); }).join(' ')) + '</b><br>' + esc(c.side.name) + ' down the left side: <b>' + html(c.side.g.map(function (x) { return pair(x[0], x[1]); }).join(' ')) + '</b></caption><tr><td class="gx-0"></td>';
    for (var i = 0; i < N; i++) h += '<th scope="col">' + head(S.t, i, i === col && at > -1, st === 't' && i === S.t.length) + '</th>';
    h += '</tr>';
    for (var r = 0; r < N; r++) { h += '<tr><th scope="row">' + head(S.d, r, r === row && at > -1, st === 'd' && r === S.d.length) + '</th>';
      for (i = 0; i < N; i++) { var k = r * N + i, v = S.b[k], p = v && showPh ? c.phen.filter(function (x) { return x.t(v); })[0] : null;
        h += '<td class="' + (k === at ? 'now' : v ? 'in' : '') + '"' + (p ? ' style="background:' + (p.bg || '#fff') + '"' : '') + '>' + (v ? html(v) + (p ? '<small>' + esc(p.s || p.n) + '</small>' : '') : k === at ? '?' : '') + (v && !p ? word(v) : '') + '</td>'; }
      h += '</tr>'; }
    return h + '</table>';
  }
  function word(k) { return c.word ? '<small>' + k.split(/[| ]/).map(function (a) { return c.word[a] || ''; }).filter(Boolean).join(' + ') + '</small>' : ''; }
  function chips(l, attr, cls) { return '<div class="row gx-ch">' + l.map(function (k) { return '<button type="button" class="' + (cls || 'opt') + '" ' + attr + '="' + k + '" aria-label="' + said(k) + '">' + html(k) + '</button>'; }).join('') + '</div>'; }
  function make(box, saved, b) {
    var S = fix(saved), msg = '', miss = {}, half = {}, on = live(b, it);
    function keep() { if (b && b.S) { b.S().v[c.id] = S; b.save(); } }
    function gamChips(p) {
      var l = uniq(gametes(p.g)), both = p.g[0].join('|'), x = c.extra || (n === 1 ? [pair(p.g[0][0], p.g[0][1])] : [p.g.map(function (y) { return pair(y[0], y[1]); }).join(' '), pair(p.g[0][0], p.g[0][1]), pair(p.g[1][0], p.g[1][1])]);
      if (n === 1 && c.pool) l = uniq(c.pool[0].concat(l));
      return { real: l, extra: x, both: both };
    }
    function draw(focus) {
      var st = stage(S), h = '<div class="gx' + (st === 'end' ? ' fin' : '') + '"><div class="gx-l">' + grid(S, st) + '</div><div class="gx-r">';
      if (kinds.indexOf('phen') > -1 && S.ok.phen) h += '<p class="msg ok"><b>Phenotypic ratio:</b> ' + esc(ratio('phen', S)) + '</p>';
      if (S.ok.geno) h += '<p class="msg ok"><b>Genotypic ratio:</b> ' + esc(ratio('geno', S)) + '</p>';
      (c.ask || []).forEach(function (q, i) { if (S.ok['q' + i]) h += '<p class="msg ok"><b>' + esc(q.q) + '</b> ' + esc(S.q[i]) + (q.unit || '') + (on && q.x ? '. ' + esc(q.x) : '') + '</p>'; });
      if (st === 't' || st === 'd') {
        var P = st === 't' ? c.top : c.side, g = gamChips(P), l = S[st];
        h += '<p class="q" tabindex="-1">' + (st === 't' ? '1' : '2') + '. Gametes of ' + esc(P.name) + '</p><p>' + esc(P.name) + ' is <b>' + html(P.g.map(function (x) { return pair(x[0], x[1]); }).join(' ')) + '</b>. ' + (n > 1 ? (uniq(gametes(P.g)).length === N ? 'Tap its ' + N + ' different gametes.' : 'Fill its ' + N + ' places. The same gamete can come more than once.') : 'Tap what goes into each of its two gametes.') + '</p>';
        h += '<div class="row gx-ch">' + g.real.map(function (k) { return '<button type="button" class="opt" data-gam="' + k + '" aria-label="' + said(k) + '">' + k.split(' ').map(al).join(' ') + word(k) + '</button>'; }).join('') + g.extra.map(function (k) { return '<button type="button" class="opt" data-gam="' + k + '" aria-label="' + said(k) + '">' + html(k) + word(k) + '</button>'; }).join('') + '</div>';
        if (l.length) h += '<div class="row"><button type="button" data-undo>Undo</button></div>';
      } else if (st === 'b') {
        var a = S.b.length;
        h += '<p class="q" tabindex="-1">3. Fill the gold box (' + (a + 1) + ' of ' + N * N + ')</p><p>One gamete from the top, one from the left side.</p>';
        per.forEach(function (l, i) { h += (n > 1 ? '<p class="gx-loc">' + esc(c.loci[i]) + '</p>' : '') + '<div class="row gx-ch">' + l.map(function (k) { return '<button type="button" class="opt" data-box="' + i + '" data-k="' + k + '" aria-label="' + said(k) + '" aria-pressed="' + (half[i] === k) + '">' + html(k) + word(k) + '</button>'; }).join('') + '</div>'; });
        h += '<div class="row">' + (a ? '<button type="button" data-undo>Undo</button>' : '') + (N > 2 && a >= N && on ? '<button type="button" class="go" data-rest>I see the pattern: fill the rest</button>' : '') + '</div>';
      } else if (st === 'phen' || st === 'geno') {
        h += '<p class="q" tabindex="-1">4. Count your boxes: ' + (st === 'phen' ? 'phenotypes' : 'genotypes') + '</p><p>' + (st === 'phen' ? 'How does each one look?' : 'Which alleles does each one have?') + ' All together: ' + N * N + '.</p>';
        count.filter(function (x) { return x.kind === st; }).forEach(function (x) { h += '<div class="gx-n"><label for="gx_' + c.id + x.id + '">' + x.html + '</label><input type="text" inputmode="numeric" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" id="gx_' + c.id + x.id + '" data-c="' + x.id + '" value="' + esc(S.c[x.id] === undefined ? '' : S.c[x.id]) + '"></div>'; });
        h += '<div class="row"><button type="button" class="go" data-count>Check my count</button></div>';
      } else if (st.charAt(0) === 'q') {
        var i = +st.slice(1), q = c.ask[i];
        h += '<p class="q" tabindex="-1">' + esc(q.q) + '</p>' + (q.of ? '<p>' + esc(q.of) + '</p>' : '');
        if (q.opts) h += '<div class="row">' + q.opts.map(function (o) { return '<button type="button" class="opt" data-qo="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
        else h += '<div class="gx-n"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="' + esc(q.q) + '" data-qv value="' + esc(S.q[i] === undefined ? '' : S.q[i]) + '"><span>' + (q.unit || '') + '</span><button type="button" class="go" data-qc>Check</button></div>';
      }
      if (msg) h += '<p class="msg bad" role="alert">' + msg + '</p>';
      box.innerHTML = h + '</div></div>';
      bind(st);
      if (focus && st === 'end') { if (on) auto(box); }
      else if (focus) { var f = box.querySelector(msg ? 'input' : '.gx-r .q') || box.querySelector('.gx-r .q'); if (f) f.focus({ preventScroll: true }); }
    }
    function all(sel, fn) { box.querySelectorAll(sel).forEach(function (e) { e.onclick = function () { fn(e); }; }); }
    function no(k, first, then) { miss[k] = (miss[k] | 0) + 1; msg = 'Not yet. ' + (miss[k] > 1 && then ? then : first); }
    function bind(st) {
      all('[data-undo]', function () { msg = ''; half = {}; if (st === 'b') S.b.pop(); else S[st].pop(); keep(); draw(1); });
      all('[data-gam]', function (e) {
        var P = st === 't' ? c.top : c.side, k = e.getAttribute('data-gam'), l = S[st]; msg = '';
        if (on && (k.indexOf('|') > -1)) no('g', 'By the Law of Segregation a gamete gets only one allele of each pair.');
        else if (on && n > 1 && uniq(gametes(P.g)).length === N && l.indexOf(k) > -1) msg = 'You already have that one. Each gamete here is different.';
        else { l.push(k); if (l.length === N && on && sorted(l) !== sorted(gametes(P.g))) { S[st] = []; no('h' + st, 'Look at the genotype again. Its two alleles go into two separate gametes.', 'This parent has ' + P.g[0].map(function (a) { return '<b>' + al(a) + '</b>'; }).join(' and ') + '. One goes into each gamete.'); }
          else if (l.length === N && st === 't' && c.same) S.d = S.t.slice(); }
        keep(); draw(1);
      });
      all('[data-box]', function (e) {
        half[e.getAttribute('data-box')] = e.getAttribute('data-k'); msg = '';
        if (per.some(function (x, i) { return !half[i]; })) { draw(); var nx = box.querySelector('[data-box="' + per.findIndex(function (x, i) { return !half[i]; }) + '"]'); if (nx) nx.focus({ preventScroll: true }); return; }
        var k = per.map(function (x, i) { return half[i]; }).join(' '), a = S.b.length, t = S.t[a % N], d = S.d[Math.floor(a / N)], want = on ? boxKey(t, d) : k; half = {};
        if (k === want) S.b.push(k); else no('b' + a, 'Read the gold letter on top and the gold letter on the left side. Put those two together.', 'On top: <b>' + t.split(' ').map(al).join(' ') + '</b>. On the left: <b>' + d.split(' ').map(al).join(' ') + '</b>.');
        keep(); draw(1);
      });
      all('[data-rest]', function () { while (S.b.length < N * N) { var a = S.b.length; S.b.push(boxKey(S.t[a % N], S.d[Math.floor(a / N)])); } msg = ''; keep(); draw(1); });
      box.querySelectorAll('[data-c]').forEach(function (e) { e.oninput = function () { S.c[e.getAttribute('data-c')] = e.value.trim(); keep(); }; });
      box.querySelectorAll('input').forEach(function (e) { e.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); var g = box.querySelector('[data-count],[data-qc]'); if (g) g.click(); } }; });
      all('[data-count]', function () {
        var l = count.filter(function (x) { return x.kind === st; }), sum = 0, bad = null; msg = '';
        if (l.some(function (x) { return !/^\d+$/.test(S.c[x.id] || ''); })) { msg = 'Type a number in each box. Write 0 if there are none.'; draw(1); return; }
        l.forEach(function (x) { sum += +S.c[x.id]; if (+S.c[x.id] !== x.a && !bad) bad = x; });
        if (on && bad) no('c' + st, sum !== N * N ? 'Your numbers add up to ' + sum + '. There are ' + N * N + ' boxes.' : 'Count again, one box at a time.', bad.hint || 'Look again at: ' + bad.html + '.'); else S.ok[st] = 1;
        keep(); draw(1);
      });
      function answer(v) {
        var i = +st.slice(1), q = c.ask[i], x = String(v).trim().replace('%', '').replace(',', '.'); S.q[i] = q.opts ? v : x; msg = '';
        if (!x || (!q.opts && isNaN(+x))) msg = 'Type a number.'; else if (on && (q.opts ? v !== q.a : Math.abs(+x - q.a) > .01)) no(st, q.hint || 'Look at your square again.'); else S.ok[st] = 1;
        keep(); draw(1);
      }
      all('[data-qc]', function () { answer(box.querySelector('[data-qv]').value); });
      all('[data-qo]', function (e) { answer(e.getAttribute('data-qo')); });
    }
    draw();
    return { data: function () { return S; }, check: function () { return stage(S) === 'end' ? { ok: true, say: c.x || '' } : { ok: false, say: 'Finish the square first.' }; } };
  }
  var it = draft({ id: c.id, type: 'model', lead: c.lead, q: c.q, html: c.html, make: make, x: c.x || 'Your square is finished.', wide: N > 2 }, c.src);
  it.play = function (el) {   // for the tests: does the item the way a student would
    function q(s) { return el.querySelector(s); } var i, e, g = [gametes(c.top.g), gametes(c.side.g)];
    for (i = 0; i < 200 && !q('.gx.fin'); i++) {
      if (q('[data-gam]')) { var row = c.top && q('.gx-sq th[scope=col] .slot') ? 0 : 1, n0 = el.querySelectorAll(row ? 'th[scope=row] .gx-g' : 'th[scope=col] .gx-g'), k = [].findIndex.call(n0, function (x) { return x.classList.contains('slot'); }); q('[data-gam="' + g[row][k] + '"]').click(); }
      else if (q('[data-rest]')) q('[data-rest]').click();
      else if (q('[data-box]')) { var at = el.querySelectorAll('td.in').length, w = boxKey(g[0][at % N], g[1][Math.floor(at / N)]).split(' '); w.forEach(function (x, l) { q('[data-box="' + l + '"][data-k="' + x + '"]').click(); }); }
      else if (q('[data-count]')) { count.forEach(function (x) { e = q('[data-c="' + x.id + '"]'); if (e) { e.value = x.a; e.oninput(); } }); q('[data-count]').click(); }
      else if (q('[data-qc]')) { e = c.ask[el.querySelectorAll('.gx-r .msg.ok').length - kinds.length]; q('[data-qv]').value = e.a; q('[data-qc]').click(); }
      else if (q('[data-qo]')) { e = c.ask[el.querySelectorAll('.gx-r .msg.ok').length - kinds.length]; [].filter.call(el.querySelectorAll('[data-qo]'), function (x) { return x.getAttribute('data-qo') === e.a; })[0].click(); }
    } };
  ITEMS[c.id] = it; it.square = c; it.keys = keys; it.count = count;
  // for My Sheet and for a card beside a later question
  it.show = function (saved) { var S = fix(saved); return S.t.length ? '<div class="gx-print">' + grid(S, 'x') + kinds.filter(function (k) { return S.ok[k]; }).map(function (k) { return '<p><b>' + (k === 'phen' ? 'Phenotypic' : 'Genotypic') + ' ratio:</b> ' + esc(ratio(k, S)) + '</p>'; }).join('') + (c.ask || []).map(function (q, i) { return S.ok['q' + i] ? '<p><b>' + esc(q.q) + '</b> ' + esc(S.q[i]) + (q.unit || '') + '</p>' : ''; }).join('') + '</div>' : ''; };
  it.print = function (v) { return it.show(v) || '<p class="sh-a sh-no">Not done yet</p>'; };   // My Sheet
  return it;
}

// ================= pedigrees =================
// people: n, sex, x, y, s = shading as printed ('w' none, 's' shaded, 'c' small shape inside, '?' the student decides), S = shading (when '?' or built), g = accepted genotypes, why = hint
var A = 'A|A', H = 'A|a', R = 'a|a', XX = 'XN|XN', XC = 'XN|Xn', XR = 'Xn|Xn', MN = 'XN|Y', MR = 'Xn|Y';
var Y1 = 24, Y2 = 132, Y3 = 240;
var FIG = {
  // Figure 10-1, checked against the picture in the manual: 13 people, 1, 2, 6 and 11 with a question mark
  alb: { name: 'Figure 10-1', w: 350, dom: false, cond: 'albinism', alleles: ['A', 'a'], people: [
    { n: 1, sex: 'm', x: 125, y: Y1, s: '?', S: 'c', g: [H], why: 'Children 3, 5, 7 and 9 are aa. Each got one a from this parent. Children 4 and 8 do not have albinism.' },
    { n: 2, sex: 'f', x: 175, y: Y1, s: '?', S: 'c', g: [H], why: 'Children 3, 5, 7 and 9 are aa. Each got one a from this parent. Children 4 and 8 do not have albinism.' },
    { n: 3, sex: 'm', x: 25, y: Y2, s: 's', g: [R], why: 'Shaded: this person has albinism. It is recessive, so how many a alleles are needed?' },
    { n: 4, sex: 'f', x: 75, y: Y2, s: 'w', g: [A, A + ' or ' + H], why: 'Look at the key: a white circle means the person does not possess the allele.' },
    { n: 5, sex: 'm', x: 125, y: Y2, s: 's', g: [R], why: 'Shaded: this person has albinism. It is recessive, so how many a alleles are needed?' },
    { n: 6, sex: 'f', x: 175, y: Y2, s: '?', S: 'c', g: [H], why: 'Child 13 is aa: one a came from this parent. Child 12 is a carrier: where did its A come from, if parent 5 is aa?' },
    { n: 7, sex: 'f', x: 225, y: Y2, s: 's', g: [R], why: 'Shaded: this person has albinism. It is recessive, so how many a alleles are needed?' },
    { n: 8, sex: 'm', x: 275, y: Y2, s: 'w', g: [A, A + ' or ' + H], why: 'Look at the key: a white square means the person does not possess the allele.' },
    { n: 9, sex: 'f', x: 325, y: Y2, s: 's', g: [R], why: 'Shaded: this person has albinism. It is recessive, so how many a alleles are needed?' },
    { n: 10, sex: 'm', x: 25, y: Y3, s: 'c', g: [H], why: 'The small shape inside means carrier: one allele of each kind.' },
    { n: 11, sex: 'f', x: 75, y: Y3, s: '?', S: 'c', S2: 's', g: [H + ' or ' + R], why: 'The parents are aa and Aa. Cross them. Which two kinds of children can they have?' },
    { n: 12, sex: 'm', x: 125, y: Y3, s: 'c', g: [H], why: 'The small shape inside means carrier: one allele of each kind.' },
    { n: 13, sex: 'm', x: 175, y: Y3, s: 's', g: [R], why: 'Shaded: this person has albinism. It is recessive, so how many a alleles are needed?' }],
    mates: [[1, 2, [3, 4, 5, 7, 8, 9]], [5, 6, [11, 12, 13]], [10, 11, []]], order: [3, 5, 7, 9, 13, 10, 12, 4, 8, 1, 2, 6, 11] },
  // Figure 10-2: 14 people, 7 to 11 with a question mark
  color: { name: 'Figure 10-2', w: 350, x: true, cond: 'color-blindness', alleles: ['XN', 'Xn'], people: [
    { n: 1, sex: 'm', x: 150, y: Y1, s: 's', g: [MR], why: 'A shaded square: a man who is color-blind. He has one X and one Y.' },
    { n: 2, sex: 'f', x: 200, y: Y1, s: 'c', g: [XC], why: 'The small circle inside means carrier: one allele of each kind.' },
    { n: 3, sex: 'm', x: 75, y: Y2, s: 'w', g: [MN], why: 'A white square: a man with normal vision. He has one X and one Y.' },
    { n: 4, sex: 'f', x: 125, y: Y2, s: 's', g: [XR], why: 'A shaded circle: a woman who is color-blind. The trait is recessive and she has two X chromosomes.' },
    { n: 5, sex: 'm', x: 175, y: Y2, s: 's', g: [MR], why: 'A shaded square: a man who is color-blind. He has one X and one Y.' },
    { n: 6, sex: 'm', x: 225, y: Y2, s: 'w', g: [MN], why: 'A white square: a man with normal vision. He has one X and one Y.' },
    { n: 7, sex: 'f', x: 275, y: Y2, s: '?', S: 'c', g: [XC], why: 'Son 12 is color-blind, and a son gets his X from his mother. Daughter 13 has no color-blind allele.' },
    { n: 8, sex: 'f', x: 25, y: Y3, s: '?', S: 'c', g: [XC], why: 'A daughter gets one X from each parent. Look at 3 and at 4.' },
    { n: 9, sex: 'm', x: 75, y: Y3, s: '?', S: 's', g: [MR], why: 'A son gets his X from his mother and his Y from his father. Look at 4.' },
    { n: 10, sex: 'm', x: 125, y: Y3, s: '?', S: 's', g: [MR], why: 'A son gets his X from his mother and his Y from his father. Look at 4.' },
    { n: 11, sex: 'f', x: 175, y: Y3, s: '?', S: 'c', g: [XC], why: 'A daughter gets one X from each parent. Look at 3 and at 4.' },
    { n: 12, sex: 'm', x: 225, y: Y3, s: 's', g: [MR], why: 'A shaded square: a man who is color-blind. He has one X and one Y.' },
    { n: 13, sex: 'f', x: 275, y: Y3, s: 'w', g: [XX], why: 'A white circle: she does not possess the allele.' },
    { n: 14, sex: 'f', x: 325, y: Y3, s: 'c', g: [XC], why: 'The small circle inside means carrier: one allele of each kind.' }],
    mates: [[1, 2, [4, 5, 6]], [3, 4, [8, 9, 10, 11]], [6, 7, [12, 13, 14]]], order: [1, 2, 3, 4, 5, 6, 12, 13, 14, 7, 8, 9, 10, 11] },
  // Figure 10-3: 7 people, 5 with a question mark
  hd: { name: 'Figure 10-3', w: 310, dom: true, cond: 'Huntington’s Disease', alleles: ['H', 'h'], people: [
    { n: 1, sex: 'f', x: 120, y: Y1, s: 'w', g: ['h|h'], why: 'She does not have the disease. The disease allele is dominant, so can she have an H?' },
    { n: 2, sex: 'm', x: 190, y: Y1, s: 's', g: ['H|h'], why: 'He has the disease, so he has an H. Child 3 is hh: what did child 3 get from him?' },
    { n: 3, sex: 'm', x: 50, y: Y2, s: 'w', g: ['h|h'], why: 'He does not have the disease. The disease allele is dominant, so can he have an H?' },
    { n: 4, sex: 'f', x: 120, y: Y2, s: 's', g: ['H|h'], why: 'She has the disease, so she has an H. What did she get from her mother, person 1?' },
    { n: 5, sex: 'm', x: 190, y: Y2, s: '?', S: 's', g: ['H|h'], why: 'Child 7 has the disease. Person 6 has no H to give. So where did the H come from? And what did person 1 give?' },
    { n: 6, sex: 'f', x: 270, y: Y2, s: 'w', g: ['h|h'], why: 'She does not have the disease. The disease allele is dominant, so can she have an H?' },
    { n: 7, sex: 'm', x: 230, y: Y3, s: 's', g: ['H|h'], why: 'He has the disease, so he has an H. What did he get from person 6?' }],
    mates: [[1, 2, [3, 4, 5]], [5, 6, [7]]], order: [1, 3, 6, 2, 4, 7, 5] },
  // Problem 1, p. 10-9: the student draws it
  tay: { name: 'Problem 1', w: 330, build: true, cond: 'Tay-Sachs disease', alleles: ['T', 't'], people: [
    { n: 1, l: 'father', sex: 'm', x: 170, y: Y1, S: 'c', g: ['T|t'], why: 'He does not have the disease, but his son does (tt). One t came from him.' },
    { n: 2, l: 'mother', sex: 'f', x: 240, y: Y1, S: 'c', g: ['T|t'], why: 'She does not have the disease, but her son does (tt). One t came from her.' },
    { n: 3, l: 'husband', sex: 'm', x: 45, y: Y2, S: 'c', g: ['T|t'], why: 'He does not have the disease, but his daughter does (tt). One t came from him.' },
    { n: 4, l: 'daughter 1', sex: 'f', x: 125, y: Y2, S: 'c', g: ['T|t'], why: 'She does not have the disease, but her daughter does (tt). One t came from her.' },
    { n: 5, l: 'daughter 2', sex: 'f', x: 212, y: Y2, S: 'w', g: ['T|T'], why: 'Her DNA test shows that she does not carry the recessive allele.' },
    { n: 6, l: 'son', sex: 'm', x: 285, y: Y2, S: 's', g: ['t|t'], why: 'He has the disease. The allele is recessive, so how many t alleles are needed?' },
    { n: 7, l: 'their daughter', sex: 'f', x: 85, y: Y3, S: 's', g: ['t|t'], why: 'She has the disease. The allele is recessive, so how many t alleles are needed?' }],
    mates: [[1, 2, [4, 5, 6]], [3, 4, [7]]], order: [1, 2, 4, 5, 6, 3, 7], last: true },
  // Problem 2, p. 10-9
  achon: { name: 'Problem 2', w: 330, build: true, dom: true, cond: 'achondroplasia', alleles: ['D', 'd'], people: [
    { n: 1, l: 'father', sex: 'm', x: 150, y: Y1, S: 's', g: ['D|d'], why: 'He has achondroplasia, so he has a D. His daughter is dd: what did she get from him?' },
    { n: 2, l: 'mother', sex: 'f', x: 220, y: Y1, S: 's', g: ['D|d'], why: 'She has achondroplasia, so she has a D. Her daughter is dd: what did she get from her?' },
    { n: 3, l: 'wife', sex: 'f', x: 55, y: Y2, S: 'w', g: ['d|d'], why: 'She has normal height. D is dominant, so can she have a D?' },
    { n: 4, l: 'son', sex: 'm', x: 135, y: Y2, S: 's', g: ['D|d'], why: 'He has achondroplasia, so he has a D. His own daughter is dd: what did she get from him?' },
    { n: 5, l: 'daughter', sex: 'f', x: 235, y: Y2, S: 'w', g: ['d|d'], why: 'She has normal height. D is dominant, so can she have a D?' },
    { n: 6, l: 'their daughter', sex: 'f', x: 95, y: Y3, S: 'w', g: ['d|d'], why: 'She does not have the condition. D is dominant, so can she have a D?' }],
    mates: [[1, 2, [4, 5]], [3, 4, [6]]], order: [1, 2, 4, 5, 3, 6] },
  // the finished example on p. 10-8
  ex: { name: 'Example', w: 200, cond: 'the disease', alleles: ['A', 'a'], people: [
    { n: 1, sex: 'm', x: 60, y: Y1, s: 'c', g: [H] }, { n: 2, sex: 'f', x: 140, y: Y1, s: 'c', g: [H] },
    { n: 3, sex: 'f', x: 60, y: Y2, s: 's', g: [R] }, { n: 4, sex: 'm', x: 140, y: Y2, s: 'w', g: [A] }], mates: [[1, 2, [3, 4]]], order: [] }
};
function subs(F, k) { return k.replace(/A/g, F.alleles[0]).replace(/a/g, F.alleles[1]); }
function svgAl(k) { // 'XN|Y' in svg, with raised letters
  return k.split('|').map(function (a) { var m = /^(X|I|i|R)(.)$/.exec(a); return m ? m[1] + '<tspan dy="-5" font-size="16.5">' + m[2] + '</tspan><tspan dy="5">​</tspan>' : a; }).join('');
}
var SZ = 17;
function shape(x, y, form, s, extra) {
  var f = s === 's' ? '#000' : '#fff', o = form === 'f' ? '<circle cx="' + x + '" cy="' + y + '" r="' + SZ + '" fill="' + f + '" stroke="#000" stroke-width="2"' + (extra || '') + '/>' : '<rect x="' + (x - SZ + 1) + '" y="' + (y - SZ + 1) + '" width="' + (2 * SZ - 2) + '" height="' + (2 * SZ - 2) + '" fill="' + f + '" stroke="#000" stroke-width="2"' + (extra || '') + '/>';
  if (s === 'c') o += form === 'f' ? '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#000"/>' : '<rect x="' + (x - 6) + '" y="' + (y - 6) + '" width="12" height="12" fill="#000"/>';
  if (s === '?') o += '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="18" font-weight="700">?</text>';
  return o;
}
var WORD = { w: 'white', s: 'shaded', c: 'small shape inside', '?': 'question mark' };
// st: the student's answers {n: {f, s, g}}, now = the person that is asked
function pedSvg(F, st, now, opt) {
  st = st || {}; opt = opt || {}; var by = {}, h = '', maxY = 0;
  F.people.forEach(function (p) { by[p.n] = p; maxY = Math.max(maxY, p.y); });
  function line(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#000" stroke-width="2" fill="none"/>'; }
  F.mates.forEach(function (m) {
    var a = by[m[0]], b = by[m[1]], mid = (a.x + b.x) / 2; h += line(a.x, a.y, b.x, b.y);
    if (!m[2].length) return;
    var k = m[2].map(function (n) { return by[n]; }), yb = k[0].y - 32; h += line(mid, a.y, mid, k.length > 1 ? yb : k[0].y);
    if (k.length > 1) h += line(k[0].x, yb, k[k.length - 1].x, yb) + k.map(function (c) { return line(c.x, yb, c.x, c.y); }).join('');
  });
  F.people.forEach(function (p) {
    var a = st[p.n] || {}, on = p.n === now, form = F.build && !opt.key ? a.f : p.sex, s = opt.key ? (p.S || p.s) : a.s || (F.build ? 'w' : p.s), g = opt.key ? p.g[p.g.length > 1 ? 0 : 0] && subs(F, p.g[0]) : a.g;
    h += '<g data-p="' + p.n + '">' + (on ? '<rect x="' + (p.x - 22) + '" y="' + (p.y - 22) + '" width="44" height="44" rx="8" fill="#FFD100"/>' : '');
    if (form) h += shape(p.x, p.y, form, s);
    else h += '<rect x="' + (p.x - SZ) + '" y="' + (p.y - SZ) + '" width="' + 2 * SZ + '" height="' + 2 * SZ + '" rx="10" fill="#fff" stroke="#000" stroke-width="2" stroke-dasharray="5 4"/>';
    var L = p.l || p.n, two = g && g.indexOf(' or ') > -1 ? g.split(' or ') : null;
    h += '<text x="' + p.x + '" y="' + (p.y + 34) + '" text-anchor="middle" font-size="' + (F.w > 340 ? 18 : 16) + '" fill="#00499c">' + L + '</text>';
    if (g) h += '<text x="' + p.x + '" y="' + (p.y + 54) + '" text-anchor="middle" font-size="17" font-weight="700">' + (two ? svgAl(two[0]) + ' or' : svgAl(g)) + '</text>' + (two ? '<text x="' + p.x + '" y="' + (p.y + 71) + '" text-anchor="middle" font-size="17" font-weight="700">' + svgAl(two[1]) + '</text>' : '');
    h += '</g>';
  });
  var said = F.name + ', a family with ' + F.cond + '. ' + F.people.map(function (p) { var a = st[p.n] || {}; return (p.l || 'Person ' + p.n) + ': ' + (F.build && !a.f && !opt.key ? 'not drawn yet' : (p.sex === 'f' ? 'circle' : 'square') + ', ' + WORD[opt.key ? p.S || p.s : a.s || p.s || 'w']) + (a.g ? ', ' + text(a.g) : ''); }).join('. ');
  return '<svg class="gx-ped" viewBox="0 0 ' + F.w + ' ' + (maxY + 78) + '" style="width:' + F.w + 'px;max-width:100%" role="img" aria-label="' + esc(said).replace(/"/g, '&quot;') + '" font-family="inherit">' + h + '</svg>';
}
function icon(form, s) { return '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">' + shape(20, 20, form, s) + '</svg>'; }
function pedigree(c) {
  var F = FIG[c.fig], by = {}; F.people.forEach(function (p) { by[p.n] = p; });
  var GS = F.x ? [XX, XC, XR, MN, MR] : F.build || F.dom ? [A, H, R].map(function (k) { return subs(F, k); }) : [A, H, R, A + ' or ' + H, H + ' or ' + R];
  function need(p) { return (F.build ? ['f'] : []).concat(F.build || p.s === '?' ? ['s'] : [], ['g']); }
  function fix(v) { v = obj(v); v.a = obj(v.a); Object.keys(v.a).forEach(function (n) { if (!by[n]) delete v.a[n]; else v.a[n] = obj(v.a[n]); }); return v; }
  function left(S, p) { var a = S.a[p.n] || {}; return need(p).filter(function (k) { return !a[k]; }); }
  function next(S) { if (S.at && by[S.at] && left(S, by[S.at]).length) return by[S.at]; var n = F.order.filter(function (k) { return left(S, by[k]).length; })[0]; return n ? by[n] : null; }
  function who(p) { return p.l ? p.l : 'Person ' + p.n; }
  function make(box, saved, b) {
    var S = fix(saved), msg = '', good = '', miss = {}, on = live(b, it);
    function keep() { if (b && b.S) { b.S().v[c.id] = S; b.save(); } }
    function draw(focus) {
      var p = next(S), k = p && left(S, p)[0], n = F.people.filter(function (x) { return !left(S, x).length; }).length;
      var h = '<div class="gx gx-pd' + (p ? '' : ' fin') + '"><div class="gx-l gx-fit">' + pedSvg(F, S.a, p && p.n) + '</div><div class="gx-r">';
      if (good) h += '<p class="msg ok">' + good + '</p>';
      if (p) {
        h += '<p class="q" tabindex="-1">' + esc(who(p)).replace(/^./, function (x) { return x.toUpperCase(); }) + ' (' + (n + 1) + ' of ' + F.people.length + ')</p>';
        if (k === 'f') h += '<p>Which symbol?</p><div class="row"><button type="button" class="opt gx-i" data-set="m">' + icon('m', 'w') + ' square</button><button type="button" class="opt gx-i" data-set="f">' + icon('f', 'w') + ' circle</button></div>';
        else if (k === 's') { var fm = p.sex; h += '<p>Which shading?</p><div class="row">' + ['w', 's', 'c'].map(function (x) { return '<button type="button" class="opt gx-i" data-set="' + x + '">' + icon(fm, x) + ' ' + (x === 'c' ? 'small ' + (fm === 'f' ? 'circle' : 'square') + ' inside' : WORD[x]) + '</button>'; }).join('') + '</div>'; }
        else h += '<p>Which genotype?</p><div class="row gx-ch">' + GS.map(function (x) { return '<button type="button" class="opt" data-set="' + x + '">' + x.split(' or ').map(html).join(' or ') + '</button>'; }).join('') + '</div>';
      }
      if (msg) h += '<p class="msg bad" role="alert">' + msg + '</p>';
      if (Object.keys(S.a).length) h += '<div class="row"><button type="button" data-undo>Undo</button></div>';
      box.innerHTML = h + '</div></div>';
      box.querySelectorAll('[data-set]').forEach(function (e) { e.onclick = function () { set(p, k, e.getAttribute('data-set')); }; });
      var u = box.querySelector('[data-undo]'); if (u) u.onclick = function () { var l = arr(S.log), z = l.pop(); S.log = l; if (z && S.a[z[0]]) { delete S.a[z[0]][z[1]]; if (!Object.keys(S.a[z[0]]).length) delete S.a[z[0]]; S.at = z[0]; } msg = good = ''; keep(); draw(1); };
      if (focus && !p) { if (on) auto(box); }
      else if (focus) { var f = box.querySelector('.gx-r .q'); if (f) f.focus({ preventScroll: true }); }
    }
    function set(p, k, v) {
      var ok = !on || (k === 'f' ? v === p.sex : k === 's' ? v === p.S || v === p.S2 : p.g.map(function (g) { return F.x ? g : subs(F, g); }).indexOf(v) > -1), key = p.n + k; msg = good = '';
      if (ok) { S.a[p.n] = S.a[p.n] || {}; S.a[p.n][k] = v; S.log = arr(S.log); S.log.push([p.n, k]); S.at = p.n;
        if (on && k === 'g' && p.g.length > 1) good = 'By the key, white means the person does not possess the allele: <b>' + html(subs(F, p.g[0])) + '</b>. Without the key, <b>' + html(subs(F, H)) + '</b> would also be possible.';
        if (on && k === 's' && p.S2) good = 'Two shadings are possible for this person. Show both genotypes next.'; }
      else { miss[key] = (miss[key] | 0) + 1;
        msg = 'Not yet. ' + (k === 'f' ? 'Females are symbolized with a circle and males with a square.' : F.x && k === 'g' && (v.indexOf('Y') > -1) !== (p.sex === 'm') ? (p.sex === 'm' ? 'A square is a male: X Y.' : 'A circle is a female: X X.') : esc(p.why)); }
      keep(); draw(1);
    }
    draw();
    return { data: function () { return S; }, check: function () { return next(S) ? { ok: false, say: 'Finish the pedigree first.' } : { ok: true, say: c.x || '' }; } };
  }
  var it = draft({ id: c.id, type: 'model', lead: c.lead, q: c.q, html: c.html, make: make, x: c.x || 'Your pedigree is finished.', wide: true }, c.src || (F.x ? SRC15 : SRC14));
  it.play = function (el) { for (var i = 0; i < 200 && !el.querySelector('.gx.fin'); i++) {
    var n = el.querySelector('rect[fill="#FFD100"]').parentNode.getAttribute('data-p'), p = by[n], b = function (v) { return el.querySelector('[data-set="' + v + '"]'); }, g = F.x ? p.g[0] : subs(F, p.g[0]);
    (b(g) || (b('m') ? b(p.sex) : b(p.S))).click(); } };
  ITEMS[c.id] = it; it.fig = F; it.need = need; it.sub = function (g) { return F.x ? g : subs(F, g); };
  it.show = function (saved) { var S = fix(saved); return Object.keys(S.a).length ? '<div class="gx-fit">' + pedSvg(F, S.a) + '</div>' : ''; };
  it.print = function (v) { return it.show(v) || '<p class="sh-a sh-no">Not done yet</p>'; };   // My Sheet
  return it;
}

// ================= the bead person (10-13 to 10-15): checked against the student's own beads =================
var BEAD = { red: '#c62828', blue: '#1f5fbf', white: '#ffffff', yellow: '#ffd21f' };
var TRAIT = {
  roll: { len: 2, al: [['red', 'R'], ['blue', 'r']], name: 'tongue rolling' }, cf: { len: 4, al: [['white', 'T'], ['yellow', 't']], name: 'membrane protein' },
  abo: { len: 6, al: [['blue', 'IA'], ['red', 'IB'], ['white', 'io']], name: 'blood type' }, ear: { len: 2, al: [['yellow', 'F'], ['blue', 'f']], name: 'earlobes' },
  peak: { len: 4, al: [['white', 'W'], ['red', 'w']], name: 'widow’s peak' }, hb: { len: 3, al: [['blue', 'B'], ['yellow', 'b']], name: 'hemoglobin' }
};
function beads(col, n) { var h = '<svg viewBox="0 0 ' + (n * 18 + 4) + ' 22" width="' + (n * 18 + 4) + '" height="22" aria-hidden="true">'; for (var i = 0; i < n; i++) h += '<circle cx="' + (11 + i * 18) + '" cy="11" r="8" fill="' + BEAD[col] + '" stroke="#000" stroke-width="1.5"/>'; return h + '</svg>'; }
function geno(b, t) { var v = b && b.S && obj(obj(b.S().v)['t_' + t]); return v && v.g ? v.g : ''; }
function trait(c) {
  var T = TRAIT[c.t], opts = []; T.al.forEach(function (x, i) { T.al.slice(i).forEach(function (y) { opts.push(pair(x[1], y[1])); }); });
  function make(box, saved, b) {
    var S = obj(saved), msg = '';
    function keep() { b.S().v['t_' + c.t] = S; b.save(); }
    function line(i) { return '<p class="gx-loc">' + (i ? 'The other chromosome of the pair' : 'One chromosome of the pair') + '</p><div class="row">' + T.al.map(function (x) { return '<button type="button" class="opt gx-i" data-bead="' + i + '" data-col="' + x[0] + '" aria-pressed="' + (S[i] === x[0]) + '">' + beads(x[0], T.len) + ' ' + x[0] + '</button>'; }).join('') + '</div>'; }
    function draw(f) {
      var h = '<div class="gx gx-tr' + (S.g ? ' fin' : '') + '"><div class="gx-l"><p>Which color are the <b>' + ['', '', 'two', 'three', 'four', '', 'six'][T.len] + ' beads</b> on your strands?</p>' + line(0) + (S[0] ? line(1) : '') + '</div><div class="gx-r">';
      if (S[0] && S[1]) { h += '<p class="q" tabindex="-1">The genotype of this person is…</p>' + (c.key || '') + '<div class="row gx-ch">' + opts.map(function (k) { return '<button type="button" class="opt" data-g="' + k + '" aria-pressed="' + (S.g === k) + '" aria-label="' + said(k) + '">' + html(k) + '</button>'; }).join('') + '</div>'; }
      if (msg) h += '<p class="msg bad" role="alert">' + msg + '</p>';
      box.innerHTML = h + '</div></div>';
      box.querySelectorAll('[data-bead]').forEach(function (e) { e.onclick = function () { S[e.getAttribute('data-bead')] = e.getAttribute('data-col'); delete S.g; msg = ''; keep(); draw(1); }; });
      box.querySelectorAll('[data-g]').forEach(function (e) { e.onclick = function () {
        var k = e.getAttribute('data-g'), L = {}; T.al.forEach(function (x) { L[x[0]] = x[1]; }); msg = '';
        if (k === pair(L[S[0]], L[S[1]])) S.g = k; else { delete S.g; msg = 'Not yet. Use the key: one letter for each of your two colors, ' + S[0] + ' and ' + S[1] + '.'; }
        keep(); draw(1); }; });
      it.x = S.g ? 'Beads ' + S[0] + ' and ' + S[1] + ': <b>' + html(S.g) + '</b>' : 'Saved.';
      if (f && S.g) auto(box); else if (f) { var q = box.querySelector('.gx-r .q'); if (q) q.focus({ preventScroll: true }); }
    }
    draw();
    return { data: function () { return S; }, check: function () { return S.g ? { ok: true, say: '' } : { ok: false, say: 'Tap the color of both strands, then the genotype.' }; } };
  }
  var it = { id: 't_' + c.t, type: 'model', x: 'Saved.', lead: c.lead, quotes: c.quotes, html: c.html, make: make, trait: c.t, show: function (v) { v = obj(v); return v.g ? '<p class="sh-a">' + v[0] + ' and ' + v[1] + ': ' + html(v.g) + '</p>' : ''; } };
  it.play = function (el) { el.querySelector('[data-bead="0"]').click(); el.querySelector('[data-bead="1"]:last-child').click(); var a = T.al[0][1], z = T.al[T.al.length - 1][1]; el.querySelector('[data-g="' + pair(a, z) + '"]').click(); };
  it.print = function (v) { return it.show(v) || '<p class="sh-a sh-no">Not done yet</p>'; };   // My Sheet
  return it;
}
// a question about the student's own bead person. right(g) = the right option for these genotypes; from = the traits it needs
function own(c) {
  function make(box, saved, b) {
    var S = obj(saved), msg = '', G = {}, miss = c.from.filter(function (t) { return !(G[t] = geno(b, t)); });
    function keep() { b.S().v[c.id] = S; b.save(); }
    function draw(f) {
      if (miss.length) { box.innerHTML = '<p class="msg">First find the genotype for ' + miss.map(function (t) { return TRAIT[t].name; }).join(' and ') + '. Open it with “All steps”, then come back.</p>'; return; }
      var a = c.right(G), ok = S.p === a;
      it.x = ok ? c.x(G) : 'Saved.'; box.innerHTML = '<div class="gx1' + (ok ? ' fin' : '') + '">' + (c.showG === false ? '' : '<p>Your person: <b>' + c.from.map(function (t) { return html(G[t]); }).join(' &nbsp; ') + '</b></p>') + '<div class="row gx-ch">' + c.opts.map(function (o, i) { return '<button type="button" class="opt' + (ok && i === a ? ' yes' : '') + '" data-o="' + i + '" aria-pressed="' + (S.p === i) + '">' + o + '</button>'; }).join('') + '</div>' + (ok ? '' : msg ? '<p class="msg bad" role="alert">' + msg + '</p>' : '') + '</div>';
      box.querySelectorAll('[data-o]').forEach(function (e) { e.onclick = function () { S.p = +e.getAttribute('data-o'); msg = S.p === c.right(G) ? '' : 'Not yet. ' + c.hint; keep(); draw(1); }; });
      if (f && ok) auto(box);
    }
    draw();
    return { data: function () { return S; }, check: function () { if (miss.length) return { ok: false, say: 'Find the genotype first.' }; return S.p === c.right(G) ? { ok: true, say: '' } : { ok: false, say: S.p === undefined ? 'Tap an answer.' : c.hint }; } };
  }
  var it = { id: c.id, type: 'model', lead: c.lead, q: c.q, x: 'Saved.', make: make, own: c, show: function (v) { v = obj(v); return v.p === undefined ? '' : '<p class="sh-a">' + c.opts[v.p] + '</p>'; } };
  it.play = function (el) { for (var i = 0; i < c.opts.length && !el.querySelector('.fin'); i++) el.querySelector('[data-o="' + i + '"]').click(); };
  it.print = function (v) { return it.show(v) || '<p class="sh-a sh-no">Not done yet</p>'; };   // My Sheet
  return it;
}

// ================= corn (Table 10-1): only the student's own counts =================
// '4.6 : 1', dividing both numbers by the lower one
function one(x) { return String(Math.round(x * 10) / 10); }
function ratio(p, y) { p = +p || 0; y = +y || 0; if (!p && !y) return ''; if (!y) return 'all purple'; if (!p) return 'all yellow'; return p >= y ? one(p / y) + ' : 1' : '1 : ' + one(y / p); }
function count(v) { v = String(v === undefined || v === null ? '' : v).trim(); return /^\d+$/.test(v) ? +v : NaN; }   // a whole number, or not a count
function row(b, i) { return { p: count(b.val('c' + i + 'p')), y: count(b.val('c' + i + 'y')) }; }
// the ratio of one row. Never a ratio when one of the two counts is still missing
function rowRatio(b, i) { var r = row(b, i), n = isNaN(r.p) + isNaN(r.y); return n === 2 ? '' : n ? 'type both counts' : ratio(r.p, r.y); }
function counted(v) { return isNaN(count(v)) ? 'Type how many you counted. Write 0 if there are none.' : ''; }
function ratioSay(t, p, y) {   // '' = right
  t = String(t).trim().toLowerCase().replace(/,/g, '.'); if (isNaN(p) || isNaN(y) || !(p + y > 0)) return 'Type your two counts first.';
  var c = p ? 'purple' : 'yellow', d = p ? 'yellow' : 'purple', n = t.split(/:|\bto\b|\//).map(parseFloat), raw = n[0] === p && n[1] === y;
  if (!p || !y) {
    if (n.length > 1 && !isNaN(n[0]) && !isNaN(n[1])) return n[0] > 0 === p > 0 && n[1] > 0 === y > 0 ? '' : n[1] > 0 === p > 0 && n[0] > 0 === y > 0 ? 'Purple goes first.' : 'You counted 0 ' + d + ' seeds, so one side has to be 0.';
    return t.indexOf(c) > -1 && t.indexOf(d) < 0 ? '' : t.indexOf(d) > -1 ? 'You counted ' + (p + y) + ' ' + c + ' and 0 ' + d + ' seeds. Which color do they all have?' : 'There is no ' + d + ' seed, so you cannot divide by the lower number. Say it in words: all …';
  }
  if (/all|purple|yellow/.test(t) && isNaN(n[0])) return 'You counted both colors: ' + p + ' purple and ' + y + ' yellow.';
  var lo = Math.min(p, y), a = p / lo, b = y / lo;
  if (n.length < 2) n = p >= y ? [n[0], 1] : [1, n[0]];
  if (isNaN(n[0]) || isNaN(n[1]) || !(n[0] > 0) || !(n[1] > 0)) return 'Write two numbers with a colon between them, for example 4.6 : 1';
  function near(u, v) { return Math.abs(u - a) < .1 && Math.abs(v - b) < .1; }
  function same(u, v) { return Math.abs(u / v / (p / y) - 1) < .015; }   // reduced in another way: 3 : 2 for 30 and 20
  if (near(n[0], n[1])) return '';
  if (raw) return 'These are your two counts. Now divide both by ' + lo + ', the lower one.';
  if (same(n[0], n[1])) return '';
  if (near(n[1], n[0]) || same(n[1], n[0])) return 'The numbers are right, but purple goes first.';
  if ((n[1] === 1 || n[0] === 1) && Math.abs(n[0] - a) <= .5 && Math.abs(n[1] - b) <= .5) return 'You are close. Do not round to a whole number: keep one decimal.';
  return p > y && n[0] < n[1] || p < y && n[0] > n[1] ? 'You counted more ' + (p > y ? 'purple' : 'yellow') + ' seeds. Your ratio says the opposite.' : 'Divide both of your counts, ' + p + ' and ' + y + ', by ' + lo + ', the lower one.';
}
function totals(b, n) { var p = 0, y = 0, i, r; for (i = 1; i <= n; i++) { r = row(b, i); if (!isNaN(r.p) && !isNaN(r.y)) { p += r.p; y += r.y; } } return { p: p, y: y }; }
function parents(c) {   // which of the five crosses fits the student's own counts. f = the predicted share of purple seeds
  var X = [['RR x Rr', 1], ['rr x rr', 0], ['Rr x Rr', .75], ['rr x RR', 1], ['Rr x rr', .5]];
  function chi(p, y, f) { var n = p + y, a = n * f, b = n * (1 - f); return (p - a) * (p - a) / a + (y - b) * (y - b) / b; }
  // ok: the crosses that follow from the counts. far: neither 3 : 1 nor 1 : 1 is near. two: too few seeds to choose between them
  function judge(p, y) {
    if (!p || !y) return { ok: X.map(function (x) { return x[1] === (p ? 1 : 0); }), few: Math.pow(p ? .75 : .5, p + y) > .05 };
    var a = chi(p, y, .75), b = chi(p, y, .5), q = p / y, two = Math.max(a, b) < 3.84;
    return { both: true, two: two, far: a <= b ? q < 2.3 || q > 4 : q > 1.4 || q < 1 / 1.4, best: a <= b ? 2 : 4, ok: X.map(function (x, i) { return i === 2 ? two || a <= b : i === 4 ? two || b < a : false; }) };
  }
  function no(i, p, y, J) {
    if (J.both && i !== 2 && i !== 4) return i === 1 ? 'This cross gives only yellow seeds. You counted ' + p + ' purple.' : 'This cross gives only purple seeds. You counted ' + y + ' yellow.';
    if (J.both) return 'This cross can give both colors. But which predicted ratio is closer to yours, 3 : 1 or 1 : 1?';
    if (p) return i === 1 ? 'This cross gives only yellow seeds. Yours are all purple.' : 'This cross also gives yellow seeds. You counted none.';
    return i === 4 || i === 2 ? 'This cross also gives purple seeds. You counted none.' : 'This cross gives only purple seeds. Yours are all yellow.';
  }
  function yes(p, y, J) {
    var r = ratio(p, y), best = J.both && X[J.best][0], say = J.best === 2 ? '3 : 1' : '1 : 1';
    if (!J.both) return (p ? 'All your seeds are purple. RR x Rr and rr x RR both give only purple seeds, so your counts cannot tell them apart.' : 'All your seeds are yellow. Only rr x rr gives only yellow seeds.') + (J.few ? ' But you counted few seeds. The other color could be missing by chance: count more.' : '');
    if (J.two) return 'With only ' + (p + y) + ' seeds, both Rr x Rr (3 : 1) and Rr x rr (1 : 1) are still possible. The closest is ' + say + ', from ' + best + '. Count more seeds, or add the counts of the class.';
    if (J.far) return 'Only Rr x Rr and Rr x rr can give both colors. But your ratio, ' + r + ', is not near 3 : 1 or 1 : 1. The closest one is ' + say + ', from ' + best + '. Count again, or add the counts of the class.';
    return 'Your ratio, ' + r + ', is ' + (r === say ? 'the same as' : 'close to') + ' the predicted ratio of ' + best + (r === say ? '' : ', ' + say) + '.';
  }
  function make(box, saved, b) {
    var S = obj(saved), msg = '', t = totals(b, c.rows), J = judge(t.p, t.y);
    function draw(go) {
      if (!(t.p + t.y)) { box.innerHTML = '<p class="msg">First count your seeds: step “Count”. This question uses your own numbers.</p>'; return; }
      var ok = S.p !== undefined && J.ok[S.p]; it.x = ok ? yes(t.p, t.y, J) : 'Saved.';
      box.innerHTML = '<div class="gx1' + (ok ? ' fin' : '') + '"><p>Your totals: <b>' + t.p + ' purple, ' + t.y + ' yellow</b>. Your ratio: <b>' + ratio(t.p, t.y) + '</b>.</p><div class="row gx-ch">' + X.map(function (x, i) { return '<button type="button" class="opt" data-o="' + i + '" aria-pressed="' + (S.p === i) + '">' + x[0] + '</button>'; }).join('') + '</div>' + (msg ? '<p class="msg bad" role="alert">' + msg + '</p>' : '') + '</div>';
      box.querySelectorAll('[data-o]').forEach(function (e) { e.onclick = function () { S.p = +e.getAttribute('data-o'); msg = J.ok[S.p] ? '' : 'Not yet. ' + no(S.p, t.p, t.y, J); b.S().v[c.id] = S; b.save(); draw(1); }; });
      if (go && ok) auto(box);
    }
    draw();
    return { data: function () { return S; }, check: function () { return S.p !== undefined && J.ok[S.p] ? { ok: true, say: '' } : { ok: false, say: 'Tap the cross that fits your counts.' }; } };
  }
  var it = { id: c.id, type: 'model', lead: c.lead, q: c.q, x: 'Saved.', make: make, corn: true, show: function (v) { v = obj(v); return v.p === undefined ? '' : '<p class="sh-a">' + X[v.p][0] + '</p>'; } };
  it.play = function (el) { for (var i = 0; i < 5 && !el.querySelector('.fin'); i++) el.querySelector('[data-o="' + i + '"]').click(); };
  it.print = function (v) { return it.show(v) || '<p class="sh-a sh-no">Not done yet</p>'; };   // My Sheet
  return it;
}

window.Gen = { square: square, ratio: ratio, row: row, rowRatio: rowRatio, counted: counted, ratioSay: ratioSay, totals: totals, parents: parents, pedigree: pedigree, trait: trait, own: own, geno: geno, draft: draft, html: html, text: text, txt: txt, al: al, has: has, pair: pair, plain: plain, pedSvg: pedSvg, icon: icon, FIG: FIG, TRAIT: TRAIT, beads: beads, SRC14: SRC14, SRC15: SRC15,
  // a square or pedigree the student made on another step of the page, for the side card. n = number of the step to go to
  shown: function (b, id, n) { var it = ITEMS[id], h = it && it.show(obj(obj(b.S().v)[id])); return h || '<p>Not made yet.</p>'; },
  // a list of gametes: every one once, in any order
  list: function (want) { return function (t) {
    var l = String(t).replace(/\b(and|or)\b/gi, ' ').replace(/[^A-Za-z]/g, ''), n = want[0].replace(/ /g, '').length, got = [], i, x; for (i = 0; i < l.length; i += n) got.push(l.slice(i, i + n));
    if (!l) return { ok: false, say: 'Write the letters.' };
    var loci = want[0].replace(/ /g, '').toLowerCase(); function at(c) { return loci.indexOf(c.toLowerCase()); } got = got.map(function (g) { return g.split('').sort(function (a, b) { return at(a) - at(b); }).join(''); });   // FG or GF: the order of the loci does not matter
    if (l.length % n) return { ok: false, say: 'Each gamete has one letter for each locus: ' + n + ' letters.' };
    if (got.some(function (g) { return g.length === 2 && g.charAt(0).toLowerCase() === g.charAt(1).toLowerCase(); })) return { ok: false, say: 'One of yours has two alleles of the same locus. Take one letter for each locus.' };
    x = want.filter(function (w) { return got.indexOf(w.replace(/ /g, '')) < 0; }).length;
    if (x) return { ok: false, say: x + ' of the ' + want.length + ' ' + (x > 1 ? 'are' : 'is') + ' still missing.' };
    if (got.length > want.length) return { ok: false, say: 'You have some more than once. There are ' + want.length + ' different ones.' };
    return { ok: true, say: 'Yes, all ' + want.length + ': ' + want.join(', ') }; }; },
  // the case of the letter matters: 'tt Rr'. read(typed) for a text item
  read: function (want, hint, yes) { return function (t) {
    var x = String(t).trim().replace(/[,;]+/g, ' ').replace(/\s+/g, ' '), n = x.replace(/ /g, ''), w = want.replace(/ /g, '');
    if (!n) return { ok: false, say: 'Write the letters.' };
    if (n === w) return { ok: true, say: want.indexOf(' ') > -1 && x !== want ? 'Yes. The manual puts a space between the two loci: ' + want : 'Yes. ' + (yes || want) };
    if (n.split('').sort().join('') === w.split('').sort().join('')) return { ok: true, say: 'Yes. We usually write it like this: ' + want };
    if (n.toLowerCase() === w.toLowerCase()) return { ok: false, say: 'Right letters. Now look at upper case and lower case.' };
    return { ok: false, say: hint }; }; } };
})();

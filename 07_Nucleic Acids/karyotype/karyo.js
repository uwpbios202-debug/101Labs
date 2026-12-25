/* Human chromosomes for Make a Karyotype and Patient Cases (Lab 7). Load after karyo-data.js. Raise ?v= in the pages when this changes.
 * Karyo.draw(n, o)      one chromosome as svg: o = {s: px per million bases, w: width in px, bend, rot} (radians)
 * Karyo.clue(yours, t)  {kind: size | centromere | bands, say, at}: one true difference, worked out from the data
 * Karyo.board(el, o)    the karyotype with loose chromosomes: drag, tap and tap, or keyboard
 * Karyo.still(el, set, o)  a finished karyotype, only to look at. o.tap(slot) = every place is a button, o.mark = the slot already found */
(function () {
'use strict';
var D = window.KaryoData, SLOTS = [], i;
for (i = 1; i <= 22; i++) SLOTS.push(String(i)); SLOTS.push('sex');
var GROUPS = [['A', 0, 3], ['B', 3, 5], ['C', 5, 12], ['D', 12, 15], ['E', 15, 18], ['F', 18, 20], ['G', 20, 22], ['', 22, 23]];
function slotOf(n) { return n === 'X' || n === 'Y' ? 'sex' : n; }
function called(n) { return n === 'X' || n === 'Y' ? 'The ' + n + ' chromosome' : 'Number ' + n; }
function low(n) { return n === 'X' || n === 'Y' ? 'the ' + n + ' chromosome' : 'number ' + n; }
function seed(t) { var s = 7, k; for (k = 0; k < t.length; k++) s = (Math.imul(s, 31) + t.charCodeAt(k)) >>> 0; s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; }

// ---- drawing ----
function grey(d) {
  var v = d === 'c' ? 128 : d === 'v' ? 172 : d === 's' ? 222 : Math.round(238 - 214 * Math.pow(d / 100, 0.85));
  return 'rgb(' + v + ',' + v + ',' + v + ')';
}
function f1(x) { return Math.round(x * 10) / 10; }
var memo = {}, kept = 0;
function draw(n, o) {   // the same picture is made only once
  o = o || {}; var k = [n, o.s, o.w, o.bend, o.rot, o.hide].join(); if (memo[k]) return memo[k];
  if (++kept > 400) { memo = {}; kept = 1; } return (memo[k] = make(n, o));
}
function make(n, o) {
  var d = D[n], s = o.s || 1, L = d.l * s, c = d.c * s, w = o.w || 20, h = w / 2, b = o.bend || 0, r = o.rot || 0;
  var R = Math.min(w * 0.36, L * 0.2), k = w * 0.3, sat = [], from = 0;
  d.b.forEach(function (x) { if (x[1] === 's') sat = [from * s, x[0] * s]; from = x[0]; });
  function half(u) {   // half of the width at u: round ends, narrow at the centromere, thin stalk
    var e = Math.min(u, L - u), v = h;
    if (e < R) v = h - R + Math.sqrt(Math.max(0, R * R - (R - e) * (R - e)));
    v = Math.min(v, h * (1 - 0.5 * Math.exp(-Math.pow((u - c) / k, 2))));
    if (sat.length && u > sat[0] && u < sat[1]) v = Math.min(v, h * 0.62);
    return v;
  }
  function pt(u, off) {
    var x, y, a = 0;
    if (Math.abs(b) < 0.01) { x = off; y = u; }
    else { var a0 = -b / 2, q = L / b; a = b * (u / L - 0.5); x = q * (Math.cos(a0) - Math.cos(a)) + off * Math.cos(a); y = q * (Math.sin(a) - Math.sin(a0)) - off * Math.sin(a); }
    return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
  }
  function strip(u0, u1) {
    var n1 = Math.max(1, Math.ceil((u1 - u0) / 1.5)), l = [], m = [], j, u;
    for (j = 0; j <= n1; j++) { u = u0 + (u1 - u0) * j / n1; l.push(pt(u, -half(u))); m.unshift(pt(u, half(u))); }
    return l.concat(m);
  }
  function path(p) { return 'M' + p.map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join('L') + 'Z'; }
  function line(u0, u1, off) { var m = [], j, n1 = Math.max(1, Math.ceil((u1 - u0) / 4)); for (j = 0; j <= n1; j++) m.push(pt(u0 + (u1 - u0) * j / n1, off)); return 'M' + m.map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join('L'); }
  var all = strip(0, L), out = path(all), xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; });
  var x0 = Math.min.apply(0, xs) - 1, y0 = Math.min.apply(0, ys) - 1, W = Math.max.apply(0, xs) - x0 + 1, H = Math.max.apply(0, ys) - y0 + 1, g = '';
  from = 0;
  d.b.forEach(function (x) { g += '<path data-b="' + x[1] + '" fill="' + grey(x[1]) + '" d="' + path(strip(from * s, x[0] * s)) + '"/>'; from = x[0]; });
  var gap = Math.max(0.8, w * 0.055), sh = 'fill="none" stroke="#fff" stroke-linecap="round" ';
  g += '<path ' + sh + 'stroke-opacity=".17" stroke-width="' + f1(w * 0.17) + '" d="' + line(R, L - R, -h * 0.5) + line(R, L - R, h * 0.5) + '"/>';
  g += '<path ' + sh + 'stroke-opacity=".8" stroke-width="' + f1(gap) + '" d="' + (c - k > 1 ? line(0, c - k * 0.9, 0) : '') + line(c + k * 0.9, L, 0) + '"/>';
  g += '<path fill="none" stroke="#222" stroke-width="' + (w > 24 ? 1.2 : 0.8) + '" d="' + out + '"/>';
  return { w: W, h: H, c: c, l: L, svg: '<svg class="kr" data-n="' + (o.hide ? '' : n) + '" width="' + f1(W) + '" height="' + f1(H) + '" viewBox="' + [f1(x0), f1(y0), f1(W), f1(H)].join(' ') + '" aria-hidden="true" focusable="false">' + g + '</svg>' };
}

// ---- one true difference between two chromosomes ----
function dark(d, a, z) {   // mean darkness from a to z (Mb)
  var from = 0, t = 0; d.b.forEach(function (x) { var o = Math.min(z, x[0]) - Math.max(a, from); if (o > 0) t += o * (x[1] === 'c' ? 50 : x[1] === 'v' ? 35 : x[1] === 's' ? 0 : x[1]); from = x[0]; }); return t / (z - a);
}
var ZONES = [['p', 0, 1 / 3, 'at the tip of the short arm'], ['p', 1 / 3, 2 / 3, 'in the middle of the short arm'], ['p', 2 / 3, 1, 'in the short arm, next to the centromere'], ['q', 0, 0.25, 'in the long arm, next to the centromere'], ['q', 0.25, 0.5, 'in the upper half of the long arm'], ['q', 0.5, 0.75, 'in the lower half of the long arm'], ['q', 0.75, 1, 'at the tip of the long arm']];
function zone(d, z) { return z[0] === 'p' ? [d.c * z[1], d.c * z[2]] : [d.c + (d.l - d.c) * z[1], d.c + (d.l - d.c) * z[2]]; }
function clue(yours, t) {
  var u = D[yours], v = D[t], q = v.l / u.l, N = called(t), up = q > 1, m = up ? q : 1 / q;
  if (m >= 1.12) return { kind: 'size', say: N + ' is ' + (m >= 1.6 ? 'much ' : m < 1.25 ? 'a little ' : '') + (up ? 'longer' : 'shorter') + ' than yours.' };
  var a = u.c / u.l, b = v.c / v.l;
  if (Math.abs(a - b) >= 0.075) return { kind: 'centromere', say: 'The size is close. Look at the centromere: in ' + low(t) + ' it is closer to ' + (b > a ? 'the middle' : 'the end') + '.' };
  var best = null, noP = a < 0.32 && b < 0.32 && u.b.concat(v.b).some(function (x) { return x[1] === 's'; });
  ZONES.forEach(function (z) { if (z[0] === 'p' && noP) return; var y = zone(u, z), w = zone(v, z), df = dark(v, w[0], w[1]) - dark(u, y[0], y[1]); if (!best || Math.abs(df) > Math.abs(best.df)) best = { df: df, z: z, at: [y, w] }; });
  return { kind: 'bands', df: best.df, zone: best.z, at: best.at, say: 'Size and centromere are close. Look at the bands ' + best.z[3] + ': ' + low(t) + ' is ' + (best.df > 0 ? 'darker' : 'lighter') + ' there.' };
}
function words(n) {   // for a screen reader: what the eye would see
  var d = D[n], a = d.c / d.l;
  return (d.l > 180 ? 'very long' : d.l > 125 ? 'long' : d.l > 75 ? 'middle size' : 'short') + ', centromere ' + (a > 0.42 ? 'in the middle' : a > 0.32 ? 'a little above the middle' : a > 0.2 ? 'near one end' : 'very close to one end') + ', ' + d.b.filter(function (x) { return x[1] > 60; }).length + ' dark bands';
}

// ---- the karyotype ----
function rowsFor(W) {
  if (W >= 690) return [[0, 1, 2], [3, 4, 5, 6, 7]];
  if (W >= 318) return [[0, 1], [2], [3, 4], [5, 6, 7]];
  return [[0, 1], [[5, 9]], [[9, 12]], [3, 4], [5, 6, 7]];
}
// set = {slot: ['1', '1']}; o = {W, H, tag: 'button' | 'div', ghost}
function boardHtml(set, o) {
  var plan = rowsFor(o.W).map(function (r) { return r.map(function (g) { return Array.isArray(g) ? ['C', g[0], g[1]] : GROUPS[g]; }); });
  function names(sl) { var l = set[sl] || []; return l.length ? l : o.ghost ? [sl === 'sex' ? 'X' : sl] : []; }
  var rows = plan.map(function (r) {
    var p = 0, q = 0, units = 0;
    r.forEach(function (g) { for (var i = g[1]; i < g[2]; i++) { names(SLOTS[i]).concat(SLOTS[i] === 'sex' ? ['X'] : [SLOTS[i]]).forEach(function (n) { p = Math.max(p, D[n].c); q = Math.max(q, D[n].l - D[n].c); }); units += Math.max(2, (set[SLOTS[i]] || []).length); } });
    return { g: r, p: p, q: q, u: units };
  });
  var tall = rows.reduce(function (t, r) { return t + r.p + r.q; }, 0), s = o.H ? Math.max(0.46, Math.min(1.05, (o.H - rows.length * 37) / tall)) : 0.5;
  var h = '<div class="k-board">' + rows.map(function (r) {
    var unit = (o.W - (r.g.length - 1) * 6) / r.u, w = Math.max(11, Math.min(unit - 4, 25 * s, 24));
    if (w < 13 && unit > 17) w = 13;
    return '<div class="k-row" style="--p:' + f1(r.p * s) + 'px">' + r.g.map(function (g) {
      var u = 0, x = '';
      for (var i = g[1]; i < g[2]; i++) {
        var sl = SLOTS[i], have = set[sl] || [], n = Math.max(2, have.length), lab = sl === 'sex' ? 'sex' : sl; u += n;
        var pics = have.map(function (c) { var d = draw(c, { s: s, w: w }); return '<i style="margin-top:' + f1((r.p - D[c].c) * s) + 'px"' + (o.isNew === sl && have.lastIndexOf(c) > 0 ? ' class="k-new"' : '') + '>' + d.svg + '</i>'; });
        if (!have.length && o.ghost) { var gn = sl === 'sex' ? 'X' : sl; pics.push('<i class="k-ghost" style="margin-top:' + f1((r.p - D[gn].c) * s) + 'px">' + draw(gn, { s: s, w: w }).svg + '</i>'); }
        if (have.length === 1 && o.tag === 'button') { var e = D[have[0]]; pics.push('<i class="k-gap" style="margin-top:' + f1((r.p - e.c) * s) + 'px;width:' + f1(w) + 'px;height:' + f1(e.l * s) + 'px"></i>'); }
        x += (o.tag === 'button' ? '<button type="button" tabindex="-1"' : '<div') + ' class="k-slot" data-slot="' + sl + '" style="flex:' + n + ' 1 0;height:' + f1((r.p + r.q) * s + 30) + 'px" aria-label="' + (sl === 'sex' ? 'Sex chromosomes' : 'Place ' + sl) + ': ' + (have.length ? have.length + (have.length > 1 ? ' chromosomes' : ' chromosome') + (sl === 'sex' ? ', ' + have.join(' and ') : '') : 'empty') + '"' + (o.tag === 'button' ? '' : ' role="img"') + '><span class="k-pics">' + pics.join('') + '</span><b>' + lab + '</b>' + (o.tag === 'button' ? '</button>' : '</div>');
      }
      return '<div class="k-group" style="flex:' + u + ' 1 0">' + x + '</div>';
    }).join('') + '</div>';
  }).join('') + '</div>';
  return { html: h, s: s };
}
function room(el, less) {   // how much height is left on the screen for the karyotype
  var top = el.getBoundingClientRect().top + window.scrollY;
  return Math.max(430, window.innerHeight - top - (less || 84));
}
function watch(el, fn) {   // draw again when the width changes
  var last = el.clientWidth; if (!window.ResizeObserver) return;
  new ResizeObserver(function () { var w = el.clientWidth; if (w && Math.abs(w - last) > 1) { last = w; fn(); } }).observe(el);
}
function still(el, set, o) {
  function go() {
    if (!el.clientWidth) return; el.innerHTML = boardHtml(set, { W: el.clientWidth, H: window.innerWidth < 900 ? 0 : Math.min(room(el, 82), 600), tag: o && o.tap ? 'button' : '' }).html;
    if (!o || !o.tap) return; el.querySelectorAll('.k-slot').forEach(function (b) { b.tabIndex = 0; if (b.dataset.slot === o.mark) b.classList.add('k-yes'); });
  }
  if (o && o.tap) el.onclick = function (e) { var b = e.target.closest('[data-slot]'); if (b) { o.tap(b.dataset.slot); if (b.classList.contains('k-yes')) o.mark = b.dataset.slot; } };
  go(); watch(el, go);
}

/* o = { set: {slot: [names already there]}, loose: [{key, n}], done(key), put(key, firstTry), say, one: true = one unknown at a time, picked by itself,
 *       story: text that stays beside the karyotype, deal: how many lie loose at once, quiet: a third one is not announced, ghost: the key is shown pale in empty places, end: text when all are placed } */
function board(el, o) {
  var pick = null, cmp = null, msg = '', bad = false, missed = {}, now = '', isNew = '', at = '1', drag = null, noClick = 0;
  el.className = 'kb' + (o.one ? ' kb-one' : '');
  el.innerHTML = '<div class="k-left"><div class="k-tray" role="group" aria-label="Loose chromosomes"></div><div class="k-low"><div class="k-hand"></div><p class="k-say msg" role="status"></p></div>' + (o.story ? '<p class="k-story">' + o.story + '</p>' : '') + '</div><div class="k-right"></div>';
  var tray = el.querySelector('.k-tray'), hand = el.querySelector('.k-hand'), say = el.querySelector('.k-say'), right = el.querySelector('.k-right'), scale = 0.5, wide = 12;
  function left() { return o.loose.filter(function (x) { return !o.done(x.key); }); }
  function open() { return left().slice(0, o.one ? 1 : o.deal || 99); }
  function set() { var s = {}, k; for (k in o.set) s[k] = o.set[k].slice(); o.loose.forEach(function (x) { if (o.done(x.key)) { var t = slotOf(x.n); (s[t] = s[t] || []).push(x.n); } }); if (s.sex) s.sex.sort(); return s; }
  function big(n, z, more) { return draw(n, { s: z, w: Math.min(46, 25 * z), hide: true }).svg + (more || ''); }
  function handHtml() {
    function short(x) { return x === 'X' || x === 'Y' ? x : 'No. ' + x; }
    var H = el.clientWidth < 690 ? 122 : o.one ? 230 : 150, z, u;
    if (cmp) {   // yours and the one you tapped, enlarged alike, with a mark where to look
      var a = cmp.a, b = cmp.b, c = cmp.c; z = Math.min(2.4, H / Math.max(D[a].l, D[b].l));
      var fig = function (n, i, lab) {
        var m = '', d = D[n];
        if (c && c.kind === 'size') m = '<em class="k-end" style="top:' + f1(d.l * z + 1) + 'px"></em>';
        if (c && c.kind === 'centromere') m = '<em class="k-arrow" style="top:' + f1(d.c * z - 9) + 'px">▶</em>';
        if (c && c.kind === 'bands') m = '<em class="k-zone" style="top:' + f1(c.at[i][0] * z) + 'px;height:' + f1((c.at[i][1] - c.at[i][0]) * z) + 'px"></em>';
        return '<figure><div class="k-big" style="height:' + f1(Math.max(D[a].l, D[b].l) * z + 5) + 'px">' + m + (c && !i ? '<span class="k-grab" data-grab>' + big(n, z) + '</span>' : big(n, z)) + '</div><figcaption>' + lab + '</figcaption></figure>';
      };
      return '<div class="k-cmp">' + fig(a, 0, c ? 'yours' : short(a)) + fig(b, 1, short(b)) + '</div>';
    }
    if (pick) {
      u = pick.n; z = Math.min(2.4, H / D[u].l);
      if (!o.one && z < scale * 1.25) return '';   // it stands upright among the loose ones, that is large enough
      return '<div class="k-cmp">' + (o.one ? '<figure><div class="k-big" style="height:' + f1(D[u].l * z + 5) + 'px"><span>' + draw(u, { s: scale, w: wide, hide: true }).svg + '</span></div><figcaption>real scale</figcaption></figure><figure><div class="k-big" style="height:' + f1(D[u].l * z + 5) + 'px"><span class="k-grab" data-grab>' + big(u, z) + '</span></div><figcaption>enlarged</figcaption></figure>' : '<figure><div class="k-big" style="height:' + f1(D[u].l * z + 5) + 'px"><span class="k-grab" data-grab>' + big(u, z) + '</span></div><figcaption>enlarged</figcaption></figure>') + '</div>';
    }
    return '';
  }
  function paint(focus) {
    var list = open(), all = left(), m;
    if (o.one) pick = list[0] || null;
    if (pick && o.done(pick.key)) pick = null;
    var phone = el.clientWidth < 690, b = boardHtml(set(), { W: right.clientWidth || el.clientWidth, H: phone ? 0 : room(right), tag: 'button', ghost: o.ghost, isNew: isNew }); isNew = ''; scale = b.s;
    right.innerHTML = b.html; var one = right.querySelector('.k-slot svg'); wide = one ? Math.max(11, parseFloat(one.getAttribute('width')) - 2) : 12;
    tray.innerHTML = o.one ? '' : list.map(function (x, i) {
      var me = pick === x, r = seed(x.key + x.n), q = seed(x.n + x.key + 'b'), d = draw(x.n, me ? { s: scale, w: wide, hide: true } : { s: scale, w: wide, hide: true, bend: (r > 0.5 ? 1 : -1) * (0.45 + 0.7 * q), rot: (q - 0.5) * 2 * Math.min(1.3, 80 / D[x.n].l) + (r * 10 % 1 > 0.6 ? Math.PI : 0) });
      return '<button type="button" class="k-loose" data-key="' + x.key + '" aria-pressed="' + me + '" aria-label="Loose chromosome ' + (i + 1) + ' of ' + list.length + ': ' + words(x.n) + '">' + d.svg + '</button>'; }).join('');
    tray.hidden = !tray.innerHTML; hand.innerHTML = handHtml(); hand.hidden = !hand.innerHTML;
    if (msg) m = msg;
    else if (!all.length) m = o.end || 'All are placed.';
    else if (o.one) m = 'Chromosome ' + (o.loose.length - all.length + 1) + ' of ' + o.loose.length + '. ' + (o.last && all.length === 1 ? o.last : 'Tap its homologous chromosome.');
    else m = pick ? 'Now tap its partner in the karyotype.' : (o.say || '') + ' Tap a chromosome, or drag it to its partner.' + (o.deal && all.length > list.length ? ' ' + all.length + ' left.' : '');
    if (say.innerHTML !== m) say.innerHTML = m; say.className = 'k-say msg' + (bad ? ' bad' : msg ? ' ok' : '');
    var cur = right.querySelector('[data-slot="' + at + '"]'); if (cur) cur.tabIndex = 0;
    right.classList.toggle('k-on', !!pick);
    if (cmp && cmp.t) { var hit = right.querySelector('[data-slot="' + cmp.t + '"]'); if (hit) hit.classList.add(bad ? 'k-no' : 'k-yes'); }
    if (focus) { var f = focus === 'slot' ? cur : tray.querySelector(focus === 'loose' ? '.k-loose' : focus); if (f) f.focus({ preventScroll: focus !== 'slot' }); }
  }
  function choose(x, key) { pick = pick === x && !o.one ? null : x; cmp = null; msg = ''; bad = false; paint(key && pick ? 'slot' : '[data-key="' + x.key + '"]'); }
  function place(t, key) {
    at = t; var inIt = set()[t] || [], x = pick;
    if (!x) {   // nothing picked: just a closer look
      var n = inIt[0] || (o.ghost ? (t === 'sex' ? 'X' : t) : ''); if (!n) return;
      bad = false; cmp = { a: n, b: inIt[1] || n, t: t }; msg = (t === 'sex' ? 'The sex chromosomes' : 'Number ' + t) + ', enlarged. ' + (left().length ? 'Pick a loose chromosome to place it.' : ''); paint(key ? 'slot' : ''); return;
    }
    if (t === slotOf(x.n)) {
      var other = inIt[0]; o.put(x.key, !missed[x.key]); isNew = t; pick = null; bad = false;
      cmp = { a: other || x.n, b: x.n, t: t };
      msg = '<b>Yes.</b> ' + (inIt.length > 1 && o.quiet ? (t === 'sex' ? 'It is a sex chromosome.' : 'It is a number ' + t + '.') : inIt.length > 1 ? 'A third one: ' + (t === 'sex' ? inIt.concat(x.n).sort().join(', ') : 'number ' + t) + '.' : t === 'sex' && o.quiet ? 'It is a sex chromosome.' : t === 'sex' && inIt.length && inIt[0] !== x.n ? 'X and Y are not alike, but they belong together: the sex chromosomes.' : !inIt.length ? called(x.n) + '. The same size, centromere and bands as the key.' : (t === 'sex' ? 'Two X chromosomes' : 'Pair number ' + t) + ': same size, same centromere, same bands.');
      var more = left().length; if (!more) msg += ' ' + (o.end || '');
      paint(key ? (more && !o.one ? 'loose' : 'slot') : ''); if (o.after) o.after(more, key); return;
    }
    // not its partner: it goes back, with one true clue
    missed[x.key] = 1; if (o.miss) o.miss(x.key);
    var near = (inIt.length ? inIt : [t === 'sex' ? 'X' : t]).slice().sort(function (p, q) { return Math.abs(D[p].l - D[x.n].l) - Math.abs(D[q].l - D[x.n].l); })[0], c = clue(x.n, near);
    cmp = { a: x.n, b: near, c: c, t: t }; bad = true; msg = '<b>Not its partner.</b> ' + c.say; paint(key ? 'slot' : '');
  }
  // tap and keyboard
  el.addEventListener('click', function (e) {
    if (Date.now() < noClick) return; var b = e.target.closest('button'), key = e.detail === 0; if (!b || !el.contains(b)) return;
    if (b.dataset.key) { var x = o.loose.filter(function (q) { return q.key === b.dataset.key; })[0]; if (x) choose(x, key); }
    else if (b.dataset.slot) place(b.dataset.slot, key);
  });
  el.addEventListener('keydown', function (e) {
    var b = e.target.closest('[data-slot]'), k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 'd', ArrowUp: 'u', Home: 'h', End: 'e' }[e.key];
    if (e.key === 'Escape' && pick && !o.one) { var was = pick.key; pick = null; cmp = null; msg = ''; bad = false; paint('[data-key="' + was + '"]'); return; }
    if (!b || !k) return; e.preventDefault();
    var i = SLOTS.indexOf(b.dataset.slot), to = typeof k === 'number' ? SLOTS[i + k] : k === 'h' ? '1' : k === 'e' ? 'sex' : null;
    if (k === 'd' || k === 'u') {   // the nearest place in the row below or above
      var r = b.getBoundingClientRect(), best = null; right.querySelectorAll('[data-slot]').forEach(function (s) { var q = s.getBoundingClientRect(), dy = k === 'd' ? q.top - r.top : r.top - q.top; if (dy < 5) return; var v = dy * 10 + Math.abs(q.left + q.width / 2 - r.left - r.width / 2); if (!best || v < best[0]) best = [v, s.dataset.slot]; }); to = best && best[1];
    }
    if (!to) return; var n = right.querySelector('[data-slot="' + to + '"]'); b.tabIndex = -1; n.tabIndex = 0; at = to; n.focus();
  });
  // drag
  function slotAt(e) { var t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest && t.closest('[data-slot]'); return s && right.contains(s) ? s : null; }
  function stop() { if (!drag) return; if (drag.g) drag.g.remove(); el.classList.remove('k-drag'); right.querySelectorAll('.k-over').forEach(function (s) { s.classList.remove('k-over'); }); drag = null; }
  el.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.k-loose,[data-grab]'); if (!b || (e.button && e.pointerType === 'mouse')) return;
    var x = b.dataset.key ? o.loose.filter(function (q) { return q.key === b.dataset.key; })[0] : pick; if (!x) return;
    drag = { x: x, sx: e.clientX, sy: e.clientY, id: e.pointerId, g: null };
  });
  function move(e) {
    if (!el.isConnected) { off(); return; }
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.g) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
      drag.g = document.createElement('div'); drag.g.className = 'k-ghosty'; drag.g.innerHTML = draw(drag.x.n, { s: scale, w: wide, hide: true }).svg; document.body.appendChild(drag.g); el.classList.add('k-drag');
    }
    e.preventDefault(); drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
    var s = slotAt(e); right.querySelectorAll('.k-over').forEach(function (q) { if (q !== s) q.classList.remove('k-over'); }); if (s) s.classList.add('k-over');
    if (e.clientY > window.innerHeight - 40) window.scrollBy(0, 12); else if (e.clientY < 90) window.scrollBy(0, -12);
  }
  function up(e) {
    if (!el.isConnected) { off(); return; }
    if (!drag || e.pointerId !== drag.id) return; var g = drag.g, x = drag.x, s = g && e.type === 'pointerup' ? slotAt(e) : null; stop();
    if (!g) return; noClick = Date.now() + 80;
    if (s) { pick = x; place(s.dataset.slot); } else { pick = x; cmp = null; msg = ''; bad = false; paint(); }
  }
  function off() { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); if (drag) stop(); }
  document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  paint(); watch(el, function () { paint(); });
  return { paint: paint, left: left, place: place, choose: choose };
}
window.Karyo = { D: D, SLOTS: SLOTS, draw: draw, clue: clue, dark: dark, zone: zone, words: words, board: board, still: still, slotOf: slotOf };
})();

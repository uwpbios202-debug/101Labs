/* Lab 7 models. Each one is one item of a page: { id, type: 'model', make: M7.make('ladder', id, opts) } (M7.make is in manual7.js).
 * make(box, saved, b): draws into box, saves after every tap, check() says if it is finished. Needs lab7.css. Raise ?v= in the pages when this changes.
 * Colors of the bases = the model kit on lab manual p. 7-2 (A orange, G yellow, T green, C blue). The letter is always written too. */
(function () {
'use strict';
var COL = { A: '#F5A03C', G: '#FFDF5A', T: '#6CC58A', C: '#86B9F0', U: '#D3B6F2' };
var NAME = { A: 'adenine', G: 'guanine', T: 'thymine', C: 'cytosine', U: 'uracil' };
var PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, RPAIR = { A: 'U', T: 'A', G: 'C', C: 'G' };
var BONDS = { A: 2, T: 2, G: 3, C: 3, U: 2 };
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 18) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.f || '#000') + '">' + esc(s) + '</text>'; }
function line(x1, y1, x2, y2, c, w, d) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || '#000') + '" stroke-width="' + (w || 2) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
function svg(w, h, alt, body, max) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(alt).replace(/"/g, '&quot;') + '" style="max-width:' + (max || w) + 'px" font-family="Open Sans,Segoe UI,sans-serif">' + body + '</svg>'; }
function baseBtns(l) { return '<div class="row m7-bases">' + l.map(function (x) { return '<button type="button" class="m7-b" data-base="' + x + '" style="background:' + COL[x] + '"><b>' + x + '</b> ' + NAME[x] + '</button>'; }).join('') + '</div>'; }
function say(m, ok) { return m ? '<p class="msg ' + (ok ? 'ok' : 'bad') + '" role="status">' + m + '</p>' : '<p class="m7-say" role="status"></p>'; }

/* the frame every model stands in: picture beside the controls */
function frame(box, first, saved, keep, draw) {
  var s = saved && typeof saved === 'object' && !Array.isArray(saved) ? JSON.parse(JSON.stringify(saved)) : {}, note = '', good = false, hist = [], now = '';   // hist = the steps before this one, for One step back (Stephen, 12/25/2026)
  Object.keys(first).forEach(function (k) { if (s[k] === undefined || Array.isArray(first[k]) !== Array.isArray(s[k]) || typeof s[k] !== typeof first[k]) s[k] = JSON.parse(JSON.stringify(first[k])); });
  var m = { s: s, tell: function (x, ok) { note = x || ''; good = !!ok; }, put: function (focus) {
    var on = document.activeElement, sel = box.contains(on) && on.getAttribute('data-f');
    var d = draw(m); box.className = 'm7' + (d.wide ? ' m7-wide' : '');
    box.innerHTML = '<div class="m7-pic">' + d.pic + '</div><div class="m7-ctl">' + d.ctl + say(note, good) + (d.reset === false ? '' : '<div class="row m7-again">' + ((d.back ? d.can : hist.length && !/←|data-back/.test(d.ctl)) ? '<button type="button" data-f="undo1" data-undo1>← One step back</button>' : '') + '<button type="button" data-f="again" data-again>Start this model again</button></div>') + '</div>';
    if (d.on) d.on(box);
    now = JSON.stringify(s);
    var u = box.querySelector('[data-undo1]'); if (u) u.onclick = function () {
      if (d.back) d.back(); else { var old = JSON.parse(hist.pop()); Object.keys(s).forEach(function (k) { delete s[k]; }); Object.keys(old).forEach(function (k) { s[k] = old[k]; }); }
      note = ''; keep(s); m.put();
    };
    var g = box.querySelector('[data-again]'); if (g) g.onclick = function () { Object.keys(s).forEach(function (k) { delete s[k]; }); Object.keys(first).forEach(function (k) { s[k] = JSON.parse(JSON.stringify(first[k])); }); note = ''; hist = []; m.put(); keep(s); };
    var f = focus ? box.querySelector(focus) : sel ? box.querySelector('[data-f="' + sel + '"]') : null; if (f && !f.disabled) f.focus({ preventScroll: true });
  }, save: function () { if (now && now !== JSON.stringify(s)) hist.push(now); keep(s); m.put(); } };
  box.innerHTML = ''; m.put(); return m;
}
function each(box, sel, fn) { box.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { fn(b); }; }); }

/* ---- drawings used again and again ---- */
// The pieces of the real kit, cut out of Stephen's photo (12/27/2026): images/kit. As in the kit, all base tubes have the same length and the peg of a sugar goes into the white tube of the next nucleotide.
// Every piece is drawn from its rail point: the base goes to the right (+x), the 5′ side is up, the peg (3′ side) is down. put() turns it: 180 = the partner strand of the ladder, 90 and -90 = the fork.
var TUBE = { A: 'orange', G: 'yellow', T: 'green', C: 'blue' };
function kit(n, x, y, w, h) { return '<image href="../images/kit/' + n + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>'; }
function put(x, y, turn, body) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + turn + ')">' + body + '</g>'; }
function ladder(L, R, at, o) {      // the white tubes are shorter than in the kit, so that eight rungs fit on a screen
  o = o || {}; var n = o.n || 8, P = 56, H = n * P + 76, XL = 50, XR = 284, h = '', tubes = '', top = '', y, i;
  function nt(x, y, b, turn) {
    h += put(x, y, turn, kit('sugar', -3, -16, 31.6, 59.6)); tubes += put(x, y, turn, kit('white', -4, -42, 10.4, 30));
    h += b ? put(x, y, turn, kit(TUBE[b], 27, -11, 78, 22)) : '<rect x="' + (turn ? x - 105 : x + 27) + '" y="' + (y - 11) + '" width="78" height="22" rx="6" fill="#fff" stroke="#111" stroke-width="2" stroke-dasharray="5 4"/>';
    top += t(turn ? x - 66 : x + 66, y + 7, b || '?', { s: 20 });
  }
  h += '<rect width="334" height="' + H + '" rx="8" fill="#d7e6ee"/>' + t(XL, 18, '5′');
  if (R && !o.dir) h += line(XR, 26, XR, H - 26, '#111', 3, '7 6');
  for (i = 0; i < n; i++) {
    y = 66 + i * P; var l = L[i], r = R ? R[i] : undefined;
    if (l || i === at) nt(XL, y, l, 0);
    if (R && (r || i === at)) nt(XR, y, r, 180);
    if (l && r) top += dots((XL + XR) / 2, y, BONDS[l]);
    if (i === at) top += '<path d="M' + (R ? XR + 14 : XL + 112) + ' ' + y + ' l12 -8 v16 z" fill="#4B2E83"/>';
  }
  var a = Math.min(n, L.length + (at === L.length ? 1 : 0)) - 1, on = [];     // the end labels stand right beside the ends, also while a strand grows
  for (i = 0; i < n; i++) if (R && (R[i] || i === at)) on.push(i);
  top += t(XL, 66 + a * P + 61, '3′') + (o.dir && on.length ? t(XR, 66 + on[0] * P - 48, '3′') + t(XR, 66 + on[on.length - 1] * P + 61, '5′') : '');
  return svg(334, H, 'DNA ladder made of the kit pieces: ' + L.map(function (x, k) { return (x || '?') + (R ? '-' + (R[k] || '?') : ''); }).join(', '), h + tubes + top, 334);
}
function dots(x, y, n) { var h = ''; for (var i = 0; i < n; i++) { var yy = y + (i - (n - 1) / 2) * 7; h += line(x - 9, yy, x + 9, yy, '#111', 2.5, '3 3'); } return h; }
/* The twist (Stephen, 12/27/2026): the same kit pieces in depth, on a canvas. tw = 0 is exactly the ladder drawing, tw = 1 the helix; turn = the whole model turned around its middle (radians).
 * Right-handed: in front a strand runs from top right to bottom left. 10 base pairs in one turn, as in Campbell Figure 16.7. The top rung turns only a little (-.5, so that no label covers a letter at the end), the ladder turns below it. The rungs go straight through the middle, as in the kit. */
var HX = { w: 334, h: 524, R: 117, step: Math.PI * 2 / 10, pics: null, wait: [] };
function hxPics(then) {
  if (HX.pics) return then(); HX.wait.push(then); if (HX.wait.length > 1) return;
  var names = ['sugar', 'orange', 'yellow', 'green', 'blue'], got = {}, left = names.length;
  names.forEach(function (n) { var i = new Image(); i.onload = i.onerror = function () { got[n] = [i]; if (!--left) { HX.pics = got; HX.wait.splice(0).forEach(function (f) { f(); }); } }; i.src = '../images/kit/' + n + '.webp'; });
}
function hxPic(n, fog) {     // the farther back, the paler: six ready copies of every piece
  var l = HX.pics[n], k = Math.round(fog * 10), i = l[0], c, g; if (!k || !i.width) return i;
  if (!l[k]) { c = l[k] = document.createElement('canvas'); c.width = i.width; c.height = i.height; g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k / 10; g.fillStyle = '#d7e6ee'; g.fillRect(0, 0, c.width, c.height); }
  return l[k];
}
function mix(a, b, f) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); }).join(',') + ')'; }
function helix(cv, L, R, tw, turn) {
  var g = cv.getContext('2d'), n = L.length, BG = [215, 230, 238], rise = 56 - 9 * tw, tilt = .2 * tw, st = Math.sin(tilt), ct = Math.cos(tilt), mid = 262, parts = [], i;
  g.setTransform(cv.width / HX.w, 0, 0, cv.height / HX.h, 0, 0); g.clearRect(0, 0, HX.w, HX.h); g.fillStyle = '#d7e6ee'; g.fillRect(0, 0, HX.w, HX.h);
  function ang(p, s) { return tw * (HX.step * p - .5) + turn + (s ? 0 : Math.PI); }
  // a point: p = place along the ladder, s = strand, r = how far from the middle. d = toward the eye
  function at(p, s, r) { var a = ang(p, s), z = r * Math.sin(a), y = (p - (n - 1) / 2) * rise, k; k = 1 + .1 * tw * z / HX.R; return { x: HX.w / 2 + r * Math.cos(a) * k, y: mid + (y * ct + z * st) * k, d: z, k: k }; }
  function fog(d) { return tw * Math.max(0, Math.min(.5, .24 - .3 * d / HX.R)); }
  function add(d, f) { parts.push([d, f]); }
  function strip(s, p, q, w, dark, light) {     // a round tube along the strand, in short pieces so that it can pass behind and in front
    for (var m = Math.max(2, Math.round((q - p) * 9)), k = 0; k < m; k++) (function (a, b) {
      var A = at(a, s, HX.R), B = at(b, s, HX.R), d = (A.d + B.d) / 2, f = fog(d), l = Math.sqrt(Math.pow(B.x - A.x, 2) + Math.pow(B.y - A.y, 2)) || 1, e = 0, W = w * (A.k + B.k) / 2;
      add(d, function () { [[W, dark, 0], [W * .74, light, -.06], [W * .3, [255, 255, 255], -.12]].forEach(function (z, i) { if (i === 2 && light[0] < 100) return; g.strokeStyle = mix(z[1], BG, f); g.lineWidth = z[0]; g.lineCap = 'butt'; var o = z[2] * W; e = i ? 1.6 / l : .2 / l; g.beginPath(); g.moveTo(A.x - (B.x - A.x) * e + o, A.y - (B.y - A.y) * e); g.lineTo(B.x + (B.x - A.x) * e + o, B.y + (B.y - A.y) * e); g.stroke(); }); });
    })(p + (q - p) * k / m, p + (q - p) * (k + 1) / m);
  }
  function cap(P, w, c, a) { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(P.x, P.y, Math.max(.5, w / 2 * Math.abs(Math.sin(a))), w / 2, 0, 0, 7); g.fill(); g.stroke(); }
  function nt(i, s, b) {
    var a = ang(i, s), O = at(i, s, HX.R), P = at(i, s, HX.R - 25), Q = at(i, s, 12), up = at(i - .2, s, HX.R), dn = at(i + .2, s, HX.R), f = fog(O.d), w = 22 * (P.k + Q.k) / 2;
    add(O.d + 3, function () {     // the sugar lies along its strand and points to the middle
      var tx = dn.x - up.x, ty = dn.y - up.y, l = Math.sqrt(tx * tx + ty * ty) || 1, v = s ? -1 : 1, ux = (P.x - O.x) / 25, uy = (P.y - O.y) / 25, im = hxPic('sugar', f); tx *= v / l * O.k; ty *= v / l * O.k;
      g.strokeStyle = mix([28, 28, 31], BG, f); g.lineWidth = 11.5 * O.k; g.lineCap = 'round'; g.beginPath(); g.moveTo(O.x - tx * 11, O.y - ty * 11); g.lineTo(O.x + tx * 11, O.y + ty * 11); g.stroke();     // its edge, also seen from the side
      if (!im.width) return; g.save(); g.transform(ux, uy, tx, ty, O.x, O.y); g.drawImage(im, 0, 0, im.width, im.height * .6, -3, -16, 31.6, 35.8); g.restore();
    });
    add((P.d + Q.d) / 2, function () {
      var F = fog((P.d + Q.d) / 2), im = hxPic(TUBE[b], F), dx = Q.x - P.x, dy = Q.y - P.y, l = Math.sqrt(dx * dx + dy * dy), t = Math.atan2(dy, dx);
      g.save(); g.translate(P.x, P.y); g.rotate(t); if (im.width) g.drawImage(im, 0, -w / 2, l, w); g.restore();
      cap(P.d > Q.d ? P : Q, w * .96, mix(HXC[b], BG, F), a);
      if (l > 26) { g.fillStyle = '#000'; g.font = '700 ' + (l > 40 ? 19 : 16) + 'px "Segoe UI",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b, (P.x + Q.x) / 2, (P.y + Q.y) / 2 + 1); }
    });
    return Q;
  }
  for (i = 0; i < n; i++) (function (i) {
    var A = nt(i, 0, L[i]), B = nt(i, 1, R[i]), dx = B.x - A.x, dy = B.y - A.y;
    add(0, function () { for (var m = BONDS[L[i]], k = 0; k < m; k++) { var o = (k - (m - 1) / 2) * 7; g.strokeStyle = '#111'; g.lineWidth = 2.5; g.lineCap = 'butt'; g.setLineDash(Math.abs(dx) > 14 ? [3, 3] : []); g.beginPath(); g.moveTo(A.x + dx * .12, A.y + dy * .12 + o); g.lineTo(B.x - dx * .12, B.y - dy * .12 + o); g.stroke(); g.setLineDash([]); } });
  })(i);
  var DW = [176, 166, 156], LW = [236, 229, 222], DB = [12, 12, 14], LB = [38, 38, 42];
  for (i = 0; i < n - 1; i++) { strip(0, i, i + 1, 10.4, DW, LW); strip(1, i, i + 1, 10.4, DW, LW); }
  strip(0, -.72, 0, 10.4, DW, LW); strip(1, n - 1, n - .28, 10.4, DW, LW);     // free phosphate groups = the 5′ ends
  strip(0, n - 1, n - .25, 8.6, DB, LB); strip(1, -.75, 0, 8.6, DB, LB);     // free pegs = the 3′ ends
  parts.map(function (p, i) { return [p[0], i, p[1]]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).forEach(function (p) { p[2](); });
  g.font = '700 18px "Segoe UI",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#d7e6ee'; g.lineJoin = 'round'; g.fillStyle = '#000';
  [['5′', 0, -.75, -15], ['3′', 1, -.75, -15], ['3′', 0, n - .25, 15], ['5′', 1, n - .25, 15]].forEach(function (z, k, all) {     // the two labels of one end never lie on each other
    var P = at(z[2], z[1], HX.R), other = at(z[2], 1 - z[1], HX.R), x = P.x, gap = P.x - other.x; if (Math.abs(gap) < 30) x += (gap === 0 ? (z[1] ? 1 : -1) : Math.sign(gap)) * (30 - Math.abs(gap)) / 2;
    g.strokeText(z[0], x, P.y + z[3]); g.fillText(z[0], x, P.y + z[3]);
  });
}
var HXC = { A: [176, 98, 34], G: [205, 178, 48], T: [104, 146, 52], C: [78, 126, 156] };
var CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function helixPlay(cv, L, R, twist, round) {     // twist: the ladder turns into the helix; round: then once around, and it stops
  hxPics(function () {
    if (CALM || (!twist && !round)) return helix(cv, L, R, 1, CALM && round ? (cv.__a = (cv.__a || 0) + Math.PI / 4) : 0);
    var id = cv.__run = (cv.__run || 0) + 1, t0 = 0, T = twist ? 2600 : 0, wait = twist ? 500 : 0, U = 11000;
    function ease(x) { return x * x * (3 - 2 * x); }
    (function go(t) {
      if (cv.__run !== id || (t && !cv.isConnected)) return; if (!t0 && t) t0 = t; var p = t ? t - t0 : 0;
      helix(cv, L, R, T ? ease(Math.min(1, p / T)) : 1, p > T + wait ? Math.PI * 2 * ease(Math.min(1, (p - T - wait) / U)) : 0);
      if (p < T + wait + U) requestAnimationFrame(go);
    })(0);
  });
}

// fun fact beside the helix (Stephen, 12/27/2026). The hand is the one in Campbell Figure 16.7
var HAND = '<div style="display:flow-root;border-left:6px solid #FFD100;background:#fffbe9;padding:8px 10px;margin:8px 0;color:#000"><img src="../images/right-hand.webp" alt="A right hand holds a DNA double helix, thumb up. A red arrow follows one strand up, from the lower left to the upper right" style="float:left;width:76px;height:auto;margin:0 10px 4px 0;mix-blend-mode:multiply">' +
  '<p style="margin:0 0 4px"><b>Fun fact: DNA is right-handed</b></p><p style="margin:0 0 4px">Look at the strand in <b>front</b>. It climbs from the lower left to the upper right, like the red arrow.</p><p style="margin:0 0 4px">Make a thumbs-up with your <b>right</b> hand. Your fingers curl the way the strand turns as it climbs toward your thumb.</p><p style="margin:0 0 4px">Turn DNA upside down: it is still right-handed. Only in a <b>mirror</b> does it become left-handed.</p><p style="margin:0">Most screws and jar lids have the same twist.</p></div>';
var K = {};

/* 1. Build DNA: the student's own strand, then the direction, then the partners, then the twist */
K.ladder = function (box, saved, keep) {
  // Strand 2 starts at the bottom, at its 5′ end, and grows up at its 3′ end (Stephen, 12/27/2026). s.r holds its lowest rungs, from top to bottom, so a finished one reads like strand 1.
  var fresh = false;
  var m = frame(box, { l: [], dir: '', r: [], twist: false }, saved, keep, function (m) {
    var s = m.s, n = 8, ctl, pic, up = n - s.r.length;     // up = how many rungs are still open, above strand 2
    if (up > 0 && s.r.some(function (x, k) { return PAIR[s.l[up + k]] !== x; })) { s.r = []; up = n; }     // half a strand saved when it still grew from the top
    if (s.l.length < n) {
      pic = ladder(s.l, null, s.l.length, { n: n });
      ctl = '<p class="q">Strand 1: add nucleotide ' + (s.l.length + 1) + ' of 8</p><p>You choose the order. Each one brings its own sugar and phosphate.</p>' + baseBtns(['A', 'T', 'G', 'C']);
    } else if (!s.dir) {
      pic = ladder(s.l, [], -1, { n: n });
      ctl = '<p class="q">Which way does strand 2 run?</p><p>Strand 1 has its 5′ end at the top.</p><div class="row"><button type="button" class="opt" data-dir="same">Its 5′ end is at the top too</button><button type="button" class="opt" data-dir="anti">Its 5′ end is at the bottom</button></div>';
    } else if (s.r.length < n) {
      pic = ladder(s.l, new Array(up).fill('').concat(s.r), up - 1, { n: n, dir: s.dir });
      ctl = '<p class="q">Strand 2: which base pairs with ' + s.l[up - 1] + '?</p><p>Pair ' + (s.r.length + 1) + ' of 8. ' + (s.r.length ? 'Add the next nucleotide at the <b>3′ end</b>. The strand grows up.' : 'Start at the bottom, at the <b>5′ end</b> of strand 2.') + '</p>' + baseBtns(['A', 'T', 'G', 'C']);
    } else {
      pic = s.twist ? '<canvas width="' + HX.w * 2 + '" height="' + HX.h * 2 + '" role="img" aria-label="The ladder twisted into a double helix. Pairs from top to bottom: ' + s.l.map(function (x, k) { return x + '-' + s.r[k]; }).join(', ') + '" style="display:block;width:100%;max-width:' + HX.w + 'px;height:auto;margin:0 auto;border-radius:8px"></canvas>' : ladder(s.l, s.r, -1, { n: n, dir: s.dir });
      ctl = '<p class="q">' + (s.twist ? 'A double helix' : 'Eight rungs. All pairs fit.') + '</p><p>' + (s.twist ? 'The rails turn around each other. The base pairs stay inside.' : 'Now twist the ladder.') + '</p><div class="row"><button type="button" class="' + (s.twist ? '' : 'go') + '" data-f="tw" data-twist>' + (s.twist ? 'Show the ladder' : 'Twist it') + '</button>' + (s.twist ? '<button type="button" class="go" data-f="ro" data-round>Turn it around</button>' : '') + '</div>' + (s.twist ? HAND : '');
    }
    return { pic: pic, ctl: ctl, on: function (box) {
      each(box, '[data-base]', function (b) {
        var x = b.getAttribute('data-base'), at = n - 1 - s.r.length, f = '[data-base="A"]';
        if (s.l.length < n) { s.l.push(x); m.tell(''); return m.save(); }
        if (PAIR[s.l[at]] !== x) { var pu = function (z) { return z === 'A' || z === 'G'; }; m.tell(pu(x) === pu(s.l[at]) ? 'Not yet. ' + (pu(x) ? 'Two double-ring bases are too wide for one rung.' : 'Two single-ring bases are too short for one rung.') : 'Not yet. The size fits, but these two do not make the right hydrogen bonds. Try the other one.'); return m.put(f); }
        s.r.unshift(x); m.tell(s.l[at] + ' and ' + x + ': ' + BONDS[x] + ' hydrogen bonds.', true); m.save();
      });
      each(box, '[data-dir]', function (b) { if (b.getAttribute('data-dir') === 'same') { m.tell('Not yet. “Antiparallel” means side by side, but in opposite directions.'); return m.put('[data-dir]'); } s.dir = 'anti'; m.tell('Yes. The two strands are antiparallel.', true); m.save(); });
      each(box, '[data-twist]', function () { s.twist = !s.twist; fresh = s.twist; m.tell(''); m.save(); });
      var cv = box.querySelector('canvas'); if (cv) { helixPlay(cv, s.l, s.r, fresh, fresh); fresh = false; each(box, '[data-round]', function () { helixPlay(cv, s.l, s.r, false, true); }); }
    } };
  });
  return { data: function () { return m.s; }, check: function () { var s = m.s; return s.r.length < 8 ? { ok: false, say: 'Finish both strands first: 8 rungs.' } : s.twist || s.seen ? { ok: true, say: 'Eight rungs, antiparallel strands, twisted into a helix.' } : { ok: false, say: 'Twist the ladder first.' }; } };
};

document.head.insertAdjacentHTML('beforeend', '<style>@media not (prefers-reduced-motion:reduce){.nt-in{animation:nt-in .6s ease-out both}.nt-3{transform-box:fill-box;transform-origin:center;animation:nt-3 .8s ease-in-out infinite alternate}}@keyframes nt-3{from{transform:scale(.85)}to{transform:scale(1.2)}}@keyframes nt-in{from{opacity:0;transform:translateY(var(--y,26px))}}</style>');
/* 2. Copy DNA: open the fork, leading strand toward the fork, lagging strand away from it */
var OLD1 = 'TACGGACT'.split(''), OLD2 = OLD1.map(function (x) { return PAIR[x]; });      // top 3′ to 5′, bottom 5′ to 3′
// one nucleotide of the fork: small sugar, base tube, letter upright. turn 90 = base down, 5′ to the right; -90 = base up, 5′ to the left
function nt7(x, y, turn, b, nw, peg) {     // peg: only the last sugar at the 3′ end shows it, the others have it inside the next white tube
  var d = turn < 0 ? -1 : 1, by = d > 0 ? y + 13 : y - 43;
  return (b ? put(x, y, turn, (peg ? kit('sugar', -2, -8, 16, 30) : '<svg x="-2" y="-8" width="16" height="18" overflow="hidden" style="overflow:hidden;width:16px;height:18px">' + kit('sugar', 0, 0, 16, 30) + '</svg>') + kit(TUBE[b], 13, -12, 30, 24)) : '') + '<rect x="' + (x - 12) + '" y="' + by + '" width="24" height="30" rx="4" fill="' + (b ? 'none' : '#fff') + '" stroke="' + (nw ? '#4B2E83' : '#111') + '" stroke-width="' + (nw ? 3 : 1.5) + '"' + (b ? '' : ' stroke-dasharray="4 3"') + '/>' + t(x, by + 22, b || '?', { s: 18 });
}
function white7(x1, y1, x2, y2) {     // the white tube from the 5′ side of one sugar to the sugar beside it; at the end of a strand it is free
  var out = x2 < 50 || x2 > 344 ? 26 : 34, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx) * 180 / Math.PI;
  return '<g transform="translate(' + x1 + ' ' + y1 + ') rotate(' + a.toFixed(1) + ')">' + kit('white-side', 7, -3, l - 42 + out - 7, 6) + '</g>';
}
function fork(s) {
  var h = '', i, x, open = s.open, W = 400, X = function (i) { return 50 + i * 42; };
  function up(i) { return i < open ? 0 : 44; }
  function edge(y0, sign) { var d = 'M26 ' + (y0 + sign * up(0)); for (var i = 0; i < 8; i++) d += ' L' + X(i) + ' ' + (y0 + sign * up(i)); return '<path d="' + d + ' L' + (W - 26) + ' ' + (y0 + sign * up(7)) + '" fill="none" stroke="#014a27" stroke-width="11" stroke-linejoin="round"/>'; }     // green edge = old strand
  h += edge(30, 1) + edge(330, -1);
  for (i = 0; i < 8; i++) { x = X(i); h += nt7(x, 30 + up(i), 90, OLD1[i], 0, i === 0) + nt7(x, 330 - up(i), -90, OLD2[i], 0, i === 7); if (i >= open) h += line(x, 121, x, 239, '#111', 2, '3 4'); }
  for (i = 0; i < 8; i++) { h += white7(X(i), 30 + up(i), X(i + 1), i < 7 ? 30 + up(i + 1) : 30 + up(i)) + white7(X(i), 330 - up(i), X(i - 1), 330 - up(i ? i - 1 : 0)); }
  // new strands. tip = the 3′ end, pink, and it pulses on the strand that grows now
  function tip(x, y, now) { return '<g class="' + (now ? 'nt-3' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="13" fill="#c4007a"/>' + t(x, y + 6, '3′', { s: 17, f: '#fff' }) + '</g>'; }
  function fresh(x, y, turn, b, now) { var d = turn < 0 ? -1 : 1; return '<g' + (now ? ' class="nt-in"' : '') + '>' + (b ? line(x - 21, y, x + 21, y, '#4B2E83', 11) : '') + nt7(x, y, turn, b, 1, 1) + (b ? white7(x, y, x + d * 42, y) : '') + '</g>'; }     // purple edge = new strand
  var lead = s.lead, lag = s.lag, order = [3, 2, 1, 0, 7, 6, 5, 4];
  for (i = 0; i < open; i++) {
    x = X(i);
    if (i < lead.length || (s.on === 'lead' && i === lead.length)) h += fresh(x, 130, -90, lead[i], s.on === 'lead' && i === lead.length - 1);
    var k = order.indexOf(i);
    if (k < lag.length || (s.on === 'lag' && k === lag.length)) h += fresh(x, 230, 90, lag[k], s.on === 'lag' && k === lag.length - 1);
  }
  if (lead.length) h += line(X(0) - 18, 143, X(lead.length - 1) + 2, 143, '#4B2E83', 5) + '<path d="M' + X(lead.length - 1) + ' 135 l13 8 l-13 8z" fill="#4B2E83"/>' + t(X(0) - 35, 136, '5′', { s: 16, f: '#4B2E83' }) + tip(X(lead.length - 1) + 27, 130, s.on === 'lead');
  function piece(a, z) { return line(X(a) - 4, 217, X(z) - 2, 217, '#4B2E83', 5) + '<path d="M' + X(z) + ' 209 l-13 8 l13 8z" fill="#4B2E83"/>' + t(X(a) + 9, 223, '5′', { s: 16, f: '#4B2E83' }) + tip(X(z) - 25, 230, s.on === 'lag' && (a === 7) === (lag.length > 4)); }
  if (lag.length) h += piece(3, 4 - Math.min(4, lag.length)); if (lag.length > 4) h += piece(7, 8 - (lag.length - 4));
  h += t(12, 36 + up(0), '3′') + t(W - 12, 36 + up(7), '5′') + t(12, 336 - up(0), '5′') + t(W - 12, 336 - up(7), '3′');   // right beside the ends of the old strands (Stephen, 12/25/2026)
  if (lead.length) h += t(open < 8 ? 96 : 200, 166, 'Leading strand', { s: 17, f: '#3a2170' }); if (lag.length) h += t(open < 8 ? 96 : 200, 194, 'Lagging strand', { s: 17, f: '#3a2170' });
  if (open < 8 && !lead.length) h += open ? t(100, 185, 'fork opens this way →', { s: 16 }) : '';
  return svg(W, 360, 'Replication fork drawing. Made of the kit pieces. Old strands have a dark green edge, new strands a purple edge with an arrow. ' + open + ' of 8 pairs are open.', h, 460);
}
function two() {
  var h = '', X = function (i) { return 50 + i * 42; };
  [[34, 'Molecule 1', 0], [204, 'Molecule 2', 1]].forEach(function (z) {
    var y = z[0], i; h += t(200, y - 12, z[1], { s: 17 }) + t(12, y + 6, '3′') + t(388, y + 6, '5′') + t(12, y + 110, '5′') + t(388, y + 110, '3′');
    for (var r = 0; r < 2; r++) { var old = (r === 0) === (z[2] === 0), yy = r ? y + 104 : y; h += line(26, yy, 374, yy, old ? '#014a27' : '#4B2E83', 11, old ? '' : '12 5'); }
    for (i = 0; i < 8; i++) h += nt7(X(i), y, 90, OLD1[i], z[2] === 1, i === 0) + nt7(X(i), y + 104, -90, OLD2[i], z[2] === 0, i === 7) + line(X(i), y + 45, X(i), y + 59, '#111', 2.5, '3 3');
    for (i = 0; i < 8; i++) h += white7(X(i), y, X(i + 1), y) + white7(X(i), y + 104, X(i - 1), y + 104);
    h += t(200, y + 128, z[2] === 0 ? 'top strand old, bottom strand new' : 'top strand new, bottom strand old', { s: 16, w: 600 });
  });
  return svg(400, 340, 'Two finished DNA molecules. Each has one old strand (solid line) and one new strand (dashed line).', h, 460);
}
// o.left: the same model with the fork opening to the left, as in the pictures of the Pre-Lab
function mirror(svgText) { return svgText.replace(/(<svg[^>]*>)([\s\S]*)(<\/svg>)/, function (all, a, body, z) { return a + '<g transform="translate(400 0) scale(-1 1)">' + body.replace(/<text x="([\d.]+)"/g, '<text transform="translate($1 0) scale(-1 1) translate(-$1 0)" x="$1"').replace('opens this way →', 'opens this way') + '</g>' + z; }); }
function swap(s) { return s.replace(/\b(left|right)\b/g, function (w) { return w === 'left' ? 'right' : 'left'; }); }
K.fork = function (box, saved, keep, o) {
  var left = o && o.left;
  var order = [3, 2, 1, 0, 7, 6, 5, 4];
  var m = frame(box, { open: 0, on: '', lead: [], lag: [], q1: false, q2: false, q3: false, end: false }, saved, keep, function (m) {
    var s = m.s, c, pick = null;
    if (s.open < 4) c = '<p class="q">Unzip the first four pairs</p><p>Break the hydrogen bonds, one pair at a time.</p><div class="row"><button type="button" class="go" data-f="open" data-open>Unzip one pair</button></div>';
    else if (!s.q1) c = '<p class="q">New nucleotides join only at the 3′ end.</p><p>Look at the top old strand: 3′ is on the left. Which way does its new strand grow?</p><div class="row"><button type="button" class="opt" data-q1="1">To the right, toward the fork</button><button type="button" class="opt" data-q1="0">To the left, away from the fork</button></div>';
    else if (s.lead.length < 4) { pick = OLD1[s.lead.length]; c = '<p class="q">Leading strand: what pairs with ' + pick + '?</p><p>It joins at the <b>3′ end</b> (pink).</p>'; }
    else if (!s.q2) c = '<p class="q">Now the bottom old strand: 5′ is on the left.</p><p>Which way does its new strand grow?</p><div class="row"><button type="button" class="opt" data-q2="0">To the right, toward the fork</button><button type="button" class="opt" data-q2="1">To the left, away from the fork</button></div>';
    else if (s.lag.length < 4) { pick = OLD2[order[s.lag.length]]; c = '<p class="q">Lagging strand: what pairs with ' + pick + '?</p><p>It joins at the <b>3′ end</b> (pink). So this strand grows from right to left.</p>'; }
    else if (s.open < 8) c = '<p class="q">Unzip the last four pairs</p><div class="row"><button type="button" class="go" data-f="open" data-open>Unzip one pair</button></div>';
    else if (s.lead.length < 8) c = '<p class="q">The leading strand just goes on.</p><p>Its <b>3′ end</b> (pink) points at the fork. What pairs with ' + (pick = OLD1[s.lead.length]) + '?</p>';
    else if (!s.q3) c = '<p class="q">Can the lagging strand just go on too?</p><div class="row"><button type="button" class="opt" data-q3="0">Yes, it goes on to the right</button><button type="button" class="opt" data-q3="1">No, it starts a new piece near the fork</button></div>';
    else if (s.lag.length < 8) c = '<p class="q">Second piece of the lagging strand: what pairs with ' + (pick = OLD2[order[s.lag.length]]) + '?</p><p>It starts near the fork. Each nucleotide joins at the <b>3′ end</b> (pink), from right to left.</p>';
    else if (!s.end) c = '<p class="q">Both new strands are complete.</p><p>The pieces of the lagging strand are joined.</p><div class="row"><button type="button" class="go" data-f="end" data-end>Show the two molecules</button></div>';
    else c = '<p class="q">Two molecules, the same order of bases.</p><p>Each one kept one old strand. That is why it is called <b>semiconservative</b>.</p>';
    // every new nucleotide is added one at a time, in both halves (Stephen, 12/25/2026: the second half must not just appear)
    var onLead = s.lead.length < 4 || (s.open === 8 && s.lead.length < 8); s.on = pick ? (onLead ? 'lead' : 'lag') : '';
    if (pick) c += baseBtns(['A', 'T', 'G', 'C']);
    var pic = s.end ? two() : fork(s);
    return { pic: left ? mirror(pic) : pic, ctl: left ? swap(c) : c, can: s.open > 0, back: function () {   // from the work itself, so it also works after the page was closed
      if (s.end) s.end = false; else if (s.lag.length > 4) s.lag.pop(); else if (s.q3) s.q3 = false; else if (s.lead.length > 4) s.lead.pop(); else if (s.open > 4) s.open--;
      else if (s.lag.length) s.lag.pop(); else if (s.q2) s.q2 = false; else if (s.lead.length) s.lead.pop(); else if (s.q1) s.q1 = false; else if (s.open) s.open--;
    }, on: function (box) {
      each(box, '[data-open]', function () { s.open++; m.tell(''); m.save(); });
      function q(k, attr, yes, no, next) { each(box, '[data-' + attr + ']', function (b) { if (b.getAttribute('data-' + attr) === '0') { m.tell(left ? swap(no) : no); return m.put('[data-' + attr + ']'); } s[k] = true; if (next !== undefined) s.on = next; m.tell(left ? swap(yes) : yes, true); m.save(); }); }
      q('q1', 'q1', 'Yes. This is the leading strand: one long strand.', 'Not yet. The new strand runs opposite to the old one: its 5′ is on the left, its 3′ on the right.', 'lead');
      q('q2', 'q2', 'Yes. This is the lagging strand: it grows away from the fork.', 'Not yet. The new strand runs opposite to the old one, so its 3′ end is on the left.', 'lag');
      q('q3', 'q3', 'Yes. The lagging strand is made in short pieces.', 'Not yet. On the right it ends with 5′. Nucleotides join only at the 3′ end.');
      each(box, '[data-base]', function (b) {
        var x = b.getAttribute('data-base'), L = onLead;
        if (PAIR[pick] !== x) { m.tell('Not yet. Which base always pairs with ' + pick + '?'); return m.put('[data-base="A"]'); }
        (L ? s.lead : s.lag).push(x); m.tell(''); m.save();
      });
      each(box, '[data-end]', function () { s.end = true; m.tell(''); m.save(); });
    } };
  });
  return { data: function () { return m.s; }, check: function () { return m.s.end ? { ok: true, say: 'One old strand and one new strand in each molecule.' } : { ok: false, say: 'Go on until you see two molecules.' }; } };
};

/* the genetic code (textbook p. 341, Figure 17.6) */
var CODE = {}, AA = { Phe: 'phenylalanine', Leu: 'leucine', Ile: 'isoleucine', Met: 'methionine', Val: 'valine', Ser: 'serine', Pro: 'proline', Thr: 'threonine', Ala: 'alanine', Tyr: 'tyrosine', Stop: 'stop: no amino acid', His: 'histidine', Gln: 'glutamine', Asn: 'asparagine', Lys: 'lysine', Asp: 'aspartic acid', Glu: 'glutamic acid', Cys: 'cysteine', Trp: 'tryptophan', Arg: 'arginine', Gly: 'glycine' };
(function () {
  var l = 'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr Stop Stop Cys Cys Stop Trp Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'.split(' '), b = 'UCAG', i, j, k, n = 0;
  for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) for (k = 0; k < 4; k++) CODE[b[i] + b[j] + b[k]] = l[n++];
})();
function cell(x, y, b, s, w) { return '<rect x="' + x + '" y="' + y + '" width="' + (w || 24) + '" height="30" rx="5" fill="' + (b ? COL[b] : '#fff') + '" stroke="#111" stroke-width="' + (s ? 3 : 1.3) + '"' + (b ? '' : ' stroke-dasharray="4 3"') + '/>' + t(x + (w || 24) / 2, y + 22, b || '', { s: 18 }); }

/* what is left of the genetic code after 0, 1 or 2 letters: 64 codons, 16, 4 (Stephen, 12/27/2026: he did not know what to do here) */
function codes(f) {
  var B = ['U', 'C', 'A', 'G'];
  if (!f) return '<p>There are 64 codons. Each letter you tap leaves fewer.</p>';
  function td(x) { return '<td style="padding:3px 5px">' + x + ' <b>' + CODE[x] + '</b></td>'; }
  return '<p>' + (f.length === 1 ? '16 codons start with ' : 'Only 4 codons start with ') + '<b>' + f + '</b>:</p><table class="m7-code">' +
    (f.length === 1 ? B.map(function (z) { return '<tr>' + B.map(function (y) { return td(f + y + z); }).join('') + '</tr>'; }).join('') : '<tr>' + B.map(function (z) { return td(f + z); }).join('') + '</tr>') + '</table>';
}

/* 3. Gene to protein: transcribe base by base, then find each codon in the table. opts: gene (DNA strand that is read), codons already known, mark = a base to show in a ring */
K.gene = function (box, saved, keep, o) {
  var D = o.gene.split(''), n = D.length / 3, per = Math.min(n, 4), first = { r: [], f: [], aa: [] };
  var m = frame(box, first, saved, keep, function (m) {
    var s = m.s, i, h = '', c, at = s.r.length, k = s.aa.length, W = 372, want, x;
    var gap = (W - 16 - D.length * 24) / Math.max(1, n - 1); if (gap > 26) gap = 26; var x0 = (W - D.length * 24 - gap * (n - 1)) / 2;
    function X(i) { return x0 + i * 24 + Math.floor(i / 3) * gap; }
    h += t(x0, 18, 'DNA strand that is read', { a: 'start', s: 16 });
    for (i = 0; i < D.length; i++) { h += cell(X(i), 26, D[i], i === at || i === o.mark); if (i < at) h += line(X(i) + 12, 58, X(i) + 12, 76, '#111', 2, '3 3') + cell(X(i), 78, s.r[i], at === D.length && Math.floor(i / 3) === k); else if (i === at) h += cell(X(i), 78, '', true); }
    if (at === D.length && k < n) h += '<rect x="' + (X(k * 3 + s.f.length) - 3) + '" y="75" width="30" height="36" rx="8" fill="none" stroke="#B3261E" stroke-width="4"/>';     // the letter to tap now
    if (o.mark !== undefined) h += '<circle cx="' + (X(o.mark) + 12) + '" cy="41" r="21" fill="none" stroke="#B3261E" stroke-width="3.5"/>';
    h += t(x0, 128, 'mRNA', { a: 'start', s: 16 });
    if (at === D.length) {
      h += t(x0, 154, 'amino acids', { a: 'start', s: 16 });
      for (i = 0; i < n; i++) { x = X(i * 3 + 1) + 12; var a = s.aa[i]; if (i && a && a !== 'Stop') h += line(X(i * 3 - 2) + 38, 184, x - 27, 184, '#111', 4); h += a === 'Stop' ? '<rect x="' + (x - 28) + '" y="166" width="56" height="36" fill="#fff" stroke="#B3261E" stroke-width="3"/>' + t(x, 191, 'Stop', { s: 18 }) : '<circle cx="' + x + '" cy="184" r="27" fill="' + (a ? '#FFE9A8' : '#fff') + '" stroke="#111" stroke-width="' + (i === k ? 3 : 1.5) + '"' + (a ? '' : ' stroke-dasharray="5 4"') + '/>' + t(x, 190, a || '?', { s: 18 }); }
    }
    if (at < D.length) c = '<p class="q">Transcription: which RNA base pairs with ' + D[at] + '?</p><p>Base ' + (at + 1) + ' of ' + D.length + '. RNA has U in place of T.</p>' + baseBtns(['A', 'U', 'G', 'C']);
    else if (k < n) {
      want = s.r.slice(k * 3, k * 3 + 3); var f = s.f, w = ['first', 'second', 'third'];
      c = '<p class="q">Translation: which amino acid is codon ' + (k + 1) + ', ' + want.join('') + '?</p><p>Look it up in the genetic code, one letter at a time.</p>' +
        '<p><b>Tap the ' + w[f.length] + ' letter of ' + want.join('') + ': ' + want[f.length] + '</b></p>' + baseBtns(['U', 'C', 'A', 'G']) + codes(f.join(''));
    } else c = '<p class="q">' + (o.done || 'The message is translated.') + '</p><p>' + s.aa.map(function (a) { return a === 'Stop' ? '<b>Stop</b>: the ribosome lets go' : '<b>' + a + '</b> ' + AA[a]; }).join('<br>') + '</p>';
    return { pic: svg(W, at === D.length ? 214 : 136, 'DNA ' + o.gene + ', mRNA ' + (s.r.join('') || 'not started') + ', amino acids ' + (s.aa.join(', ') || 'none yet'), h, 480), ctl: c, on: function (box) {
      var now = box.closest('.now'), go = now && now.querySelector('[data-model]'); if (go) go.style.display = k < n ? 'none' : '';     // nothing to check before the last codon
      each(box, '[data-base]', function (b) {
        var x = b.getAttribute('data-base'), f = '[data-base]';
        if (at < D.length) {
          if (RPAIR[D[at]] !== x) { m.tell(D[at] === 'A' && x === 'T' ? 'T is not in RNA.' : 'Not yet. ' + (D[at] === 'A' ? 'In DNA, A pairs with T. RNA has U in place of T.' : 'Which base always pairs with ' + D[at] + '?')); return m.put(f); }
          s.r.push(x); m.tell(''); return m.save();
        }
        if (want[s.f.length] !== x) { m.tell('Not yet. The codon is ' + want.join('') + '. Its ' + ['first', 'second', 'third'][s.f.length] + ' base is ' + want[s.f.length] + '.'); return m.put(f); }
        s.f.push(x); m.tell('');
        if (s.f.length === 3) { var a = CODE[s.f.join('')]; s.aa.push(a); s.f = []; m.tell(want.join('') + ' = ' + a + ' (' + AA[a] + ')', true); }
        m.save();
      });
    } };
  });
  return { data: function () { return m.s; }, check: function () { return m.s.aa.length === n ? { ok: true, say: 'Every codon is translated.' } : { ok: false, say: m.s.r.length < D.length ? 'Finish the mRNA first.' : 'Translate every codon first.' }; } };
};

/* 4b. Change one base inside the first positions of a real protein (Stephen, 12/27/2026: he did not know what to do here, and wanted the normal and the abnormal sequence as in the textbook).
 * opts: seven = DNA triplets, pos = which one changes (from 0), want = the amino acid. Every try starts again from the normal triplet, so it is always ONE change. Human beta-globin gene: NM_000518, UniProt P68871 */
function changeIn(box, saved, keep, o) {
  var from = o.seven[o.pos], nth = ['first', 'second', 'third'];
  function rna(x) { return x.split('').map(function (b) { return RPAIR[b]; }).join(''); }
  function right(s) { return CODE[rna(s.t.join(''))] === o.want; }
  function letters(x, old) { return '<span class="m7-tri">' + x.split('').map(function (b, i) { return '<b style="background:' + COL[b] + (old && old[i] !== b ? ';outline:3px solid #B3261E' : '') + '">' + b + '</b>'; }).join('') + '</span>'; }
  function row(name, list, only) {
    return '<p class="q">' + name + '</p><div class="m7-seq" role="group" aria-label="' + name + '"><span class="m7-pos m7-key"><span>Position</span><span>DNA</span><span>mRNA</span><span>Protein</span></span>' + list.map(function (x, i) {
      if (only && i !== o.pos) return '';
      var old = o.seven[i], dif = CODE[rna(x)] !== CODE[rna(old)];
      return '<span class="m7-pos' + (i === o.pos ? ' on' : '') + '"><span>' + (i + 1) + '</span>' + letters(x, old) + letters(rna(x), rna(old)) + '<b class="m7-aa"' + (dif ? ' style="background:#B3261E;color:#fff"' : '') + '>' + CODE[rna(x)] + '</b></span>'; }).join('') + '</div>';
  }
  var m = frame(box, { t: from.split(''), at: -1, tries: 0 }, saved, keep, function (m) {
    var s = m.s, now = s.t.join(''), ok = right(s), was = CODE[rna(from)], list = o.seven.slice(), c; list[o.pos] = now;
    var val = Object.keys(CODE).filter(function (k) { return CODE[k] === o.want; });
    if (ok) c = '<p class="q">You made the sickle-cell change.</p><p>DNA: <b>' + from + '</b> became <b>' + now + '</b>.<br>mRNA: <b>' + rna(from) + '</b> became <b>' + rna(now) + '</b>.<br>Protein: <b>' + was + '</b> became <b>' + o.want + '</b>.</p><p>Compare the two rows. All the other amino acids are the same.</p>';
    else c = '<p class="q">Make position ' + (o.pos + 1) + ' ' + o.want + ' (' + AA[o.want] + '), not ' + was + '.</p><p>The codon now: <b>' + rna(from) + '</b> = ' + was + '<br>Codons for ' + o.want + ': <b>' + val.join(', ') + '</b></p>' +
      '<p><b>1. Which DNA base must change? Tap it.</b></p><div class="row">' + from.split('').map(function (b, i) { return '<button type="button" class="m7-b" data-f="p' + i + '" data-at="' + i + '" aria-label="' + nth[i] + ' base, ' + b + '" aria-pressed="' + (s.at === i) + '" style="background:' + COL[b] + '"><b>' + b + '</b></button>'; }).join('') + '</div>' +
      (s.at > -1 ? '<p><b>2. Tap the new letter for the ' + nth[s.at] + ' base.</b></p>' + baseBtns(['A', 'T', 'G', 'C'].filter(function (b) { return b !== from[s.at]; })) : '');
    return { pic: row(o.name || 'Normal', o.seven) + (o.note ? '<p>' + o.note + '</p>' : '') + (now === from ? '' : row(ok ? o.sick || 'Changed' : 'Your change', list, !ok)), ctl: c, on: function (box) {
      var card = box.closest('.now'), go = card && card.querySelector('[data-model]'); if (go) go.style.display = ok ? '' : 'none';     // nothing to check before the change is right
      each(box, '[data-at]', function (b) { s.at = +b.getAttribute('data-at'); s.t = from.split(''); m.tell(''); m.save(); });
      each(box, '[data-base]', function (b) {
        s.t = from.split(''); s.t[s.at] = b.getAttribute('data-base'); s.tries++; var x = s.t.join(''), aa = CODE[rna(x)];
        s.at = -1; m.tell(right(s) ? '' : 'Not yet. ' + x + ' gives the codon ' + rna(x) + ' = ' + aa + (aa === was ? '. The amino acid did not change.' : ', not ' + o.want + '.') + ' Compare ' + rna(from) + ' with the codons for ' + o.want + '. Then tap a base again.'); m.save();
      });
    } };
  });
  return { data: function () { return m.s; }, check: function () { return right(m.s) ? { ok: true, say: o.x } : { ok: false, say: 'Change one base first.' }; } };
}

/* 4. Change one base: a normal triplet and the changed one, side by side. The student changes one base and sees codon and amino acid */
K.change = function (box, saved, keep, o) {
  if (o.seven) return changeIn(box, saved, keep, o);
  var m = frame(box, { t: o.from.split(''), at: -1, tries: 0 }, saved, keep, function (m) {
    var s = m.s, h = '', now = s.t.map(function (x) { return RPAIR[x]; }).join(''), was = o.from.split('').map(function (x) { return RPAIR[x]; }).join(''), diff = s.t.filter(function (x, i) { return x !== o.from[i]; }).length;
    function col(x, name, T, R) { var g = t(x + 48, 20, name, { s: 17 }) + t(x + 48, 44, 'DNA', { s: 16, w: 600 }); T.forEach(function (b, i) { g += cell(x + i * 32, 52, b, b !== o.from[i], 30) + cell(x + i * 32, 112, R[i], b !== o.from[i], 30) + line(x + i * 32 + 15, 83, x + i * 32 + 15, 90, '#111', 2); }); return g + t(x + 48, 106, 'mRNA', { s: 16, w: 600 }) + '<circle cx="' + (x + 48) + '" cy="186" r="30" fill="' + (CODE[R] === CODE[was] ? '#FFE9A8' : '#fff') + '" stroke="' + (CODE[R] === CODE[was] ? '#111' : '#B3261E') + '" stroke-width="3"/>' + t(x + 48, 192, CODE[R], { s: 18 }); }
    h = col(30, 'Normal', o.from.split(''), was) + col(222, 'Changed', s.t, now) + line(150, 186, 200, 186, '#111', 3) + '<path d="M198 178 l14 8 l-14 8z"/>';
    var c = '<p class="q">' + o.q + '</p><p>Tap a base of the changed DNA triplet. Then tap its new letter.</p><div class="row">' + s.t.map(function (b, i) { return '<button type="button" class="m7-b" data-f="p' + i + '" data-at="' + i + '" aria-pressed="' + (s.at === i) + '" style="background:' + COL[b] + '">' + (i + 1) + ': <b>' + b + '</b></button>'; }).join('') + '</div>' + (s.at > -1 ? '<p><b>Change base ' + (s.at + 1) + ' to:</b></p>' + baseBtns(['A', 'T', 'G', 'C']) : '') + '<p>' + (diff === 0 ? 'Nothing is changed yet.' : diff + (diff > 1 ? ' bases are' : ' base is') + ' changed. Codon ' + now + ' = <b>' + CODE[now] + '</b>, ' + AA[CODE[now]] + '.') + '</p>';
    return { pic: svg(350, 226, 'Normal DNA ' + o.from + ', codon ' + was + ', ' + CODE[was] + '. Changed DNA ' + s.t.join('') + ', codon ' + now + ', ' + CODE[now], h, 440), ctl: c, on: function (box) {
      each(box, '[data-at]', function (b) { s.at = +b.getAttribute('data-at'); m.tell(''); m.put(); });
      each(box, '[data-base]', function (b) { s.t[s.at] = b.getAttribute('data-base'); s.at = -1; s.tries++; m.tell(''); m.save(); });
    } };
  });
  return { data: function () { return m.s; }, check: function () {
    var s = m.s, diff = s.t.filter(function (x, i) { return x !== o.from[i]; }).length, a = CODE[s.t.map(function (x) { return RPAIR[x]; }).join('')];
    if (!diff) return { ok: false, say: 'Change one base first.' };
    if (diff > 1) return { ok: false, say: 'A point mutation changes only one base pair. You changed ' + diff + '.' };
    return a === o.want ? { ok: true, say: o.x } : { ok: false, say: 'This change gives ' + a + '. ' + o.no };
  } };
};

/* 5. Chromatin packing: the student says what comes next, the drawing packs one step more */
var PACK = [
  ['DNA double helix', 'Only DNA. No protein yet.', function () { var a = '', b = '', h = '', x; for (x = 20; x <= 340; x += 4) { var y = 90 + 34 * Math.sin(x / 22), z = 90 - 34 * Math.sin(x / 22); a += (a ? 'L' : 'M') + x + ' ' + y.toFixed(1); b += (b ? 'L' : 'M') + x + ' ' + z.toFixed(1); if (x % 12 === 8) h += line(x, y, x, z, '#8a6d00', 3); } return h + '<path d="' + a + '" fill="none" stroke="#014a27" stroke-width="6"/><path d="' + b + '" fill="none" stroke="#4B2E83" stroke-width="6"/>'; }],
  ['10-nm fiber: beads on a string', 'Histones are here now. Look closely: what could a bead be, and what is the string?', function () { var h = '<path d="M10 100 H350" stroke="#014a27" stroke-width="5"/>', i, x; for (i = 0; i < 5; i++) { x = 42 + i * 69; h += '<circle cx="' + x + '" cy="92" r="25" fill="#E9B8D4" stroke="#111" stroke-width="2"/><path d="M' + (x - 27) + ' 100 q27 -22 54 -6 M' + (x - 27) + ' 86 q27 -20 54 -6" fill="none" stroke="#014a27" stroke-width="5"/>'; } return h; }],
  ['30-nm fiber', 'The string of beads coils up.', function () { var h = '', i, x; for (i = 0; i < 17; i++) { x = 26 + i * 19; h += '<circle cx="' + x + '" cy="' + (i % 2 ? 62 : 118) + '" r="17" fill="#E9B8D4" stroke="#111" stroke-width="1.6"/>' + (i ? line(x - 19, i % 2 ? 118 : 62, x, i % 2 ? 62 : 118, '#014a27', 4) : ''); } return h; }],
  ['300-nm fiber: loops', 'The 30-nm fiber folds into loops. They hang on a scaffold of protein.', function () { var h = '<rect x="10" y="84" width="340" height="14" rx="6" fill="#C9C2B0" stroke="#111"/>', i, x; for (i = 0; i < 7; i++) { x = 34 + i * 48; h += '<path d="M' + x + ' 84 C' + (x - 34) + ' 6 ' + (x + 46) + ' 6 ' + (x + 12) + ' 84 M' + x + ' 98 C' + (x - 34) + ' 176 ' + (x + 46) + ' 176 ' + (x + 12) + ' 98" fill="none" stroke="#B0568A" stroke-width="8"/>'; } return h; }],
  ['Mitotic chromosome', 'Fully condensed. Two sister chromatids, joined at the centromere.', function () { return '<g fill="#B0568A" stroke="#111" stroke-width="2.5"><path d="M150 12 q-22 0 -18 26 q6 36 32 52 q-28 18 -34 54 q-4 26 18 26 q20 0 26 -30 q6 -28 2 -50 q6 -22 -2 -48 q-6 -30 -24 -30z"/><path d="M212 12 q22 0 18 26 q-6 36 -32 52 q28 18 34 54 q4 26 -18 26 q-20 0 -26 -30 q-6 -28 -2 -50 q-6 -22 2 -48 q6 -30 24 -30z"/></g><circle cx="181" cy="90" r="9" fill="#FFD100" stroke="#111" stroke-width="2"/>'; }]
];
K.pack = function (box, saved, keep) {
  var m = frame(box, { n: 1, look: 0 }, saved, keep, function (m) {
    var s = m.s, see = s.look, p = PACK[see], left = PACK.slice(s.n), mixd = left.slice().sort(function (a, b) { return a[0] < b[0] ? 1 : -1; });
    var c = '<p class="q">' + (see + 1) + ' of 5: ' + p[0] + '</p><p>' + p[1] + '</p>' + (s.n < 5 ? '<p><b>What does it form next?</b></p><div class="row">' + mixd.map(function (x) { return '<button type="button" class="opt" data-next="' + PACK.indexOf(x) + '">' + x[0] + '</button>'; }).join('') + '</div>' : '<p><b>Look at each level again:</b></p>') + (s.n > 1 ? '<div class="row">' + PACK.slice(0, s.n).map(function (x, i) { return '<button type="button" data-f="l' + i + '" data-look="' + i + '" aria-pressed="' + (i === see) + '" aria-label="Look at ' + x[0] + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '');
    return { pic: svg(360, 184, 'Drawing: ' + p[0], p[2](), 520), ctl: c, on: function (box) {
      each(box, '[data-next]', function (b) { var i = +b.getAttribute('data-next'); if (i !== s.n) { m.tell('Not yet. That is a later step. Each step is a little thicker than the one before.'); return m.put('[data-next]'); } s.n++; s.look = i; m.tell(''); m.save(); });
      each(box, '[data-look]', function (b) { s.look = +b.getAttribute('data-look'); m.tell(''); m.save(); });
    } };
  });
  return { data: function () { return m.s; }, check: function () { return m.s.n >= 5 ? { ok: true, say: 'From a thin double helix to a chromosome you can see.' } : { ok: false, say: 'Pack it all the way to the chromosome.' }; } };
};

/* 6. Spinach: one drawing per step (0 to 5), and clocks */
function glass(n) {
  var h = '', g = '#6FA84F';
  function tube(x, a) { return '<path d="M' + x + ' 20 V150 a24 24 0 0 0 48 0 V20" fill="#fff" stroke="#111" stroke-width="3"/>' + a + '<path d="M' + (x - 5) + ' 20 h58" stroke="#111" stroke-width="4"/>'; }
  function lab(x, y, s, x2, y2) { return line(x - 4, y - 5, x2, y2, '#111', 1.5) + t(x, y, s, { a: 'start', s: 17 }); }
  if (n === 0) h = '<path d="M90 40 h90 l-12 110 h-66z" fill="#EAF3E3" stroke="#111" stroke-width="3"/><rect x="98" y="150" width="74" height="28" rx="6" fill="#555"/><path d="M104 146 l-5 -46 h72 l-5 46z" fill="' + g + '"/><path d="M120 142 l30 0 M126 132 l18 0" stroke="#111" stroke-width="4"/>' + '<ellipse cx="118" cy="96" rx="16" ry="8" fill="#2F7A34"/><ellipse cx="146" cy="90" rx="17" ry="9" fill="#2F7A34"/>' + lab(200, 74, 'spinach', 160, 90) + lab(200, 114, 'water and salt', 162, 120) + lab(200, 146, 'blade', 150, 142);
  if (n === 1) h = '<path d="M80 26 h110 l-44 52 v22 h-22 v-22z" fill="#fff" stroke="#111" stroke-width="3"/><path d="M88 30 q47 34 94 0 l-34 40 h-26z" fill="#F3ECD8" stroke="#8a6d00" stroke-width="2" stroke-dasharray="4 3"/><path d="M122 84 v26 l-38 62 q-4 10 8 10 h86 q12 0 8 -10 l-38 -62 v-26" fill="none" stroke="#111" stroke-width="3"/><path d="M94 156 l-8 16 q-3 8 6 8 h86 q9 0 6 -8 l-8 -16z" fill="' + g + '"/>' + line(135, 100, 135, 150, g, 5) + lab(214, 40, 'cheesecloth', 176, 40) + lab(214, 80, 'funnel', 152, 74) + lab(214, 166, 'green extract', 176, 168);
  if (n === 2) h = '<path d="M122 26 v60 l-46 84 q-4 12 8 12 h102 q12 0 8 -12 l-46 -84 v-60" fill="#fff" stroke="#111" stroke-width="3"/><path d="M96 136 l-18 34 q-3 9 7 9 h100 q10 0 7 -9 l-18 -34z" fill="' + g + '"/><path d="M104 160 a32 9 0 1 0 62 -4" fill="none" stroke="#fff" stroke-width="4"/><path d="M168 146 l2 14 l-13 -4z" fill="#fff"/>' + lab(212, 100, 'detergent goes in', 146, 60) + lab(212, 160, 'swirl gently', 172, 156);
  if (n > 2) h = tube(110, n === 3 ? '<path d="M112 96 V150 a22 22 0 0 0 44 0 V96z" fill="' + g + '"/>' : '<path d="M112 96 V150 a22 22 0 0 0 44 0 V96z" fill="' + g + '"/><rect x="112" y="46" width="44" height="50" fill="#E4F1FA"/>' + line(112, 96, 156, 96, '#111', 1.5) + (n === 5 ? '<path d="M116 92 q8 -20 15 -4 t14 -8 t9 10 M120 84 q10 -16 18 -2 t14 -6 M118 78 q14 -14 30 4" fill="none" stroke="#fff" stroke-width="5"/><path d="M116 92 q8 -20 15 -4 t14 -8 t9 10 M120 84 q10 -16 18 -2 t14 -6 M118 78 q14 -14 30 4" fill="none" stroke="#555" stroke-width="1.2"/>' : '')) + lab(186, 140, 'spinach extract', 152, 130) + (n > 3 ? lab(186, 58, 'ethanol', 152, 60) : '') + (n === 5 ? lab(186, 100, 'DNA', 150, 86) : '');
  return svg(360, 190, ['Blender with spinach, water and salt', 'Funnel with cheesecloth over a flask', 'Flask: swirl gently with detergent', 'Test tube with green extract', 'Test tube with a clear layer of ethanol on top of the green extract', 'White threads of DNA where the two layers meet'][n], h, 420);
}
// the clocks of the act items: they go on after a reload
function clocks(stage, b) {
  stage.querySelectorAll('[data-clock]').forEach(function (d) {
    var id = 'clk_' + d.getAttribute('data-clock'), sec = +d.getAttribute('data-sec'), out = d.querySelector('b'), go = d.querySelector('button');
    function show() {
      if (!document.body.contains(d)) return clearInterval(run);
      var to = +b.S().v[id] || 0, x = to ? Math.ceil((to - Date.now()) / 1000) : sec, s = x <= 0 ? 'Time is up.' : Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2);
      if (out.textContent !== s) out.textContent = s; if (to) go.textContent = 'Start the clock again';
    }
    var run = setInterval(show, 500); show();
    go.onclick = function () { b.S().v[id] = Date.now() + sec * 1000; b.save(); show(); };
  });
}

/* 7. Chromosomes: real lengths and centromere places (million base pairs), band pattern simplified */
var CHR = { 1: [249, 125], 2: [243, 93], 3: [198, 91], 4: [191, 50], 5: [181, 48], 6: [171, 61], 7: [159, 60], 8: [146, 46], 9: [141, 49], 10: [136, 40], 11: [135, 54], 12: [134, 36], 13: [115, 18], 14: [107, 18], 15: [103, 19], 16: [90, 37], 17: [81, 24], 18: [78, 17], 19: [59, 27], 20: [63, 28], 21: [48, 13], 22: [51, 15], X: [155, 61], Y: [59, 13] };
var ALL = Object.keys(CHR).filter(function (k) { return k !== 'X' && k !== 'Y'; }).map(String).concat(['X', 'Y']);
function chrom(k, x, cy, sc, w) {        // cy = the centromere line
  var L = CHR[k][0] * sc, c = CHR[k][1] * sc, top = cy - c, seed = (ALL.indexOf(k) + 3) * 7919, h = '', y = 5, id = 'c' + k + Math.round(x) + '_' + Math.round(cy), n = 0; w = w || 15;
  h += '<clipPath id="' + id + '"><rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (c - 1) + '" rx="' + w / 2 + '"/><rect x="' + x + '" y="' + (cy + 1) + '" width="' + w + '" height="' + (L - c - 1) + '" rx="' + w / 2 + '"/></clipPath><g clip-path="url(#' + id + ')"><rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + L + '" fill="#F1EAF8"/>';
  while (y < L && n++ < 30) { seed = (seed * 1103515 + 12345) % 2147483; var b = 3 + seed % 7, g = 3 + (seed >> 5) % 8; h += '<rect x="' + x + '" y="' + (top + y).toFixed(1) + '" width="' + w + '" height="' + b + '" fill="' + (seed % 3 ? '#4A3A6B' : '#8E7BB5') + '"/>'; y += b + g; }
  return h + '</g><rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (c - 1) + '" rx="' + w / 2 + '" fill="none" stroke="#111" stroke-width="1.4"/><rect x="' + x + '" y="' + (cy + 1) + '" width="' + w + '" height="' + (L - c - 1) + '" rx="' + w / 2 + '" fill="none" stroke="#111" stroke-width="1.4"/>';
}
/* 7a. Practice: find the number of one chromosome, then place its homolog. opts.set = the chromosomes of the example, mixed */
K.sort = function (box, saved, keep, o) {
  var set = o.set, keys = set.filter(function (k, i) { return set.indexOf(k) === i; }).sort(function (a, b) { return ALL.indexOf(a) - ALL.indexOf(b); });
  var m = frame(box, { n: 0 }, saved, keep, function (m) {
    var s = m.s, i, h = '', cw = 356 / keys.length, k = set[s.n], c;
    keys.forEach(function (q, j) {
      var got = set.slice(0, s.n).filter(function (z) { return z === q; }).length, x = 2 + j * cw + cw / 2;
      h += line(x - cw * .36, 196, x + cw * .36, 196, '#111', 2) + t(x, 216, q, { s: 18 });
      for (i = 0; i < got; i++) h += chrom(q, got === 1 ? x - 7 : x - 16 + i * 17, 88, .7, 14);
    });
    h += line(0, 88, 360, 88, '#B3261E', 1.5, '7 5');
    var one = k ? svg(90, 190, 'One chromosome from the cup', chrom(k, 34, 88, .7, 20) + line(6, 88, 84, 88, '#B3261E', 1.5, '6 4'), 90) : '';
    c = k ? '<p class="q">Chromosome ' + (s.n + 1) + ' of ' + set.length + ': which one is it?</p><div class="m7-one">' + one + '<div>' + '<p>Compare it with the key: size, centromere, arms, bands.</p><div class="row">' + keys.map(function (q) { return '<button type="button" class="m7-n" data-f="n' + q + '" data-n="' + q + '">' + q + '</button>'; }).join('') + '</div></div></div>' : '<p class="q">All ' + set.length + ' are on the board.</p><p>' + (o.done || '') + '</p>';
    var kw = 356 / keys.length, key = keys.map(function (q, j) { return chrom(q, 2 + j * kw + kw / 2 - 7, 88, .7, 14) + t(2 + j * kw + kw / 2, 216, q, { s: 18 }); }).join('');
    return { pic: '<p class="q">Chromosome key</p>' + svg(360, 222, 'Chromosome key: ' + keys.join(', '), key + line(0, 88, 360, 88, '#B3261E', 1.5, '7 5'), 440) + '<p class="q">Your board</p>' + svg(360, 222, 'Layout board with ' + s.n + ' of ' + set.length + ' chromosomes', h, 440), ctl: c, on: function (box) {
      each(box, '[data-n]', function (b) {
        var q = b.getAttribute('data-n');
        if (q !== k) { m.tell('Not yet. ' + (Math.abs(CHR[q][0] - CHR[k][0]) > 12 ? 'Yours is ' + (CHR[k][0] > CHR[q][0] ? 'longer' : 'shorter') + ' than number ' + q + '.' : 'The size is close. Compare the centromere and the bands.')); return m.put(); }
        var first = set.slice(0, s.n).indexOf(k) < 0; s.n++; m.tell(first ? 'Yes, ' + k + '. ' + (k === 'X' || k === 'Y' ? '' : 'Its homolog is still in the cup.') : 'Yes. The homologous pair ' + k + ' is complete.', true); m.save();
      });
    } };
  });
  return { data: function () { return m.s; }, check: function () { return m.s.n >= set.length ? { ok: true, say: 'The example is sorted.' } : { ok: false, say: 'Place every chromosome first.' }; } };
};
/* 7b. The board of the student's own cup: works with any cup. It counts what the student placed and never names a condition */
K.board = function (box, saved, keep, o) {
  function tot(s) { return ALL.reduce(function (a, k) { return a + (s.c[k] || 0); }, 0); }
  var m = frame(box, { c: {} }, saved, keep, function (m) {
    var s = m.s, n = tot(s); ALL.forEach(function (k) { var v = +s.c[k]; s.c[k] = v > 0 && v < 10 ? v | 0 : 0; });
    var pic = '<div class="m7-board">' + ALL.map(function (k) { var c = s.c[k], w = Math.max(44, 12 + c * 15), g = ''; for (var i = 0; i < c; i++) g += chrom(k, 6 + i * 15, 33, .25, 11); return '<div class="m7-slot"><button type="button" data-f="a' + k + '" data-add="' + k + '" aria-label="Add one chromosome ' + k + '. Now ' + c + '"><b>' + k + '</b><svg viewBox="0 0 ' + w + ' 68" aria-hidden="true" style="width:' + w + 'px;height:68px">' + g + '</svg><span>' + c + '</span></button><button type="button" data-f="d' + k + '" data-del="' + k + '" aria-label="Take one chromosome ' + k + ' away"' + (c ? '' : ' disabled') + '>−</button></div>'; }).join('') + '</div>';
    return { wide: true, pic: pic, ctl: '<p class="q">On your board: ' + n + ' chromosomes</p>', on: function (box) {
      each(box, '[data-add]', function (b) { var k = b.getAttribute('data-add'); if (s.c[k] < 4) s.c[k]++; m.tell(''); m.save(); });
      each(box, '[data-del]', function (b) { var k = b.getAttribute('data-del'); if (s.c[k]) s.c[k]--; m.tell(''); m.save(); });
    } };
  });
  return { data: function () { return m.s; }, check: function () { var n = tot(m.s), z = ALL.filter(function (k) { return k !== 'X' && k !== 'Y' && !m.s.c[k]; }); return n < 40 ? { ok: false, say: 'You have ' + n + '. Put every chromosome of the cup on the board first.' } : z.length ? { ok: false, say: 'Nothing is on number ' + z.join(', ') + '. Compare those again with the key.' } : { ok: true, say: 'Your board is saved with ' + n + ' chromosomes. Check it with your group.' }; } };
};

/* 8. Nondisjunction: choose where the mishap is, watch one pair, see what each gamete has */
function blob(x, y, big, c, two) { var h = big ? 30 : 20, f = c ? '#4B2E83' : '#F5A03C'; return two ? '<g stroke="#111" stroke-width="1.5"><rect x="' + (x - 11) + '" y="' + (y - h / 2) + '" width="9" height="' + h + '" rx="4.5" fill="' + f + '"/><rect x="' + (x + 2) + '" y="' + (y - h / 2) + '" width="9" height="' + h + '" rx="4.5" fill="' + f + '"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="#fff"/></g>' : '<g stroke="#111" stroke-width="1.5"><rect x="' + (x - 4.5) + '" y="' + (y - h / 2) + '" width="9" height="' + h + '" rx="4.5" fill="' + f + '"/><circle cx="' + x + '" cy="' + y + '" r="4" fill="#fff"/></g>'; }
function meio(kind, st) {
  var h = '', E = 'ellipse', cellx = function (x, y, r) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="28" fill="#FFF6DC" stroke="#111" stroke-width="2"/>'; };
  h += cellx(180, 36, 60) + blob(162, 36, 1, 1, 1) + blob(194, 36, 1, 0, 1);
  if (st > 0) { h += line(150, 62, 100, 84) + line(210, 62, 260, 84) + cellx(92, 112, 56) + cellx(268, 112, 56);
    if (kind === 'I') h += blob(78, 112, 1, 1, 1) + blob(108, 112, 1, 0, 1); else h += blob(92, 112, 1, 1, 1) + blob(268, 112, 1, 0, 1); }
  if (st > 1) { [48, 136, 224, 312].forEach(function (x, i) { h += line(i < 2 ? 92 + (i ? 14 : -14) : 268 + (i > 2 ? 14 : -14), 139, x, 162) + cellx(x, 190, 38); });
    var g = kind === 'I' ? [[1, 0], [1, 0], [], []] : kind === 'II' ? [[1, 1], [], [0], [0]] : [[1], [1], [0], [0]];
    g.forEach(function (l, i) { l.forEach(function (c, j) { h += blob([48, 136, 224, 312][i] + (l.length > 1 ? (j ? 11 : -11) : 0), 190, 1, c, 0); }); }); }
  return svg(360, 226, 'Meiosis of one homologous pair, ' + (kind === 'ok' ? 'normal' : 'nondisjunction in meiosis ' + kind) + (st > 1 ? '. Chromosomes in the four gametes: ' + (kind === 'I' ? '2, 2, 0, 0' : kind === 'II' ? '2, 0, 1, 1' : '1, 1, 1, 1') : ''), h, 460);
}
K.nondis = function (box, saved, keep) {
  var ANS = { ok: [23, 23, 23, 23], I: [24, 24, 22, 22], II: [24, 22, 23, 23] }, NM = { ok: 'Normal meiosis', I: 'Mishap in meiosis I', II: 'Mishap in meiosis II' }, SAY = { ok: 'The pair separates. Then the sister chromatids separate.', I: 'The homologous pair does not separate. Both go to the same cell.', II: 'One chromosome’s sister chromatids do not separate.' };
  var m = frame(box, { kind: 'ok', st: 0, got: {}, a: [] }, saved, keep, function (m) {
    var s = m.s, k = ANS[s.kind] ? s.kind : 'ok', seq = ['ok', 'I', 'II'], c, i = s.a.length;
    c = '<div class="row">' + seq.map(function (x) { return '<button type="button" data-f="k' + x + '" data-k="' + x + '" aria-pressed="' + (x === k) + '">' + (s.got[x] ? '✓ ' : '') + NM[x] + '</button>'; }).join('') + '</div><p>' + SAY[k] + '</p>';
    if (s.st < 2) c += '<div class="row"><button type="button" class="go" data-f="step" data-step>' + (s.st ? 'Meiosis II' : 'Meiosis I') + '</button></div>';
    else if (!s.got[k]) c += '<p class="q">The other 22 pairs separate normally. How many chromosomes are in gamete ' + (i + 1) + ' (from the left)?</p><div class="row">' + [22, 23, 24].map(function (x) { return '<button type="button" class="m7-n" data-f="g' + x + '" data-g="' + x + '">' + x + '</button>'; }).join('') + '</div>' + (i ? '<p>So far: ' + s.a.join(', ') + '</p>' : '');
    else c += '<p class="q">Gametes: ' + ANS[k].join(', ') + '</p>' + (seq.some(function (x) { return !s.got[x]; }) ? '<p>Now tap another one above.</p>' : '<p>You have seen all three.</p>');
    return { pic: meio(k, s.st), ctl: c, on: function (box) {
      each(box, '[data-k]', function (b) { s.kind = b.getAttribute('data-k'); s.a = []; s.st = s.got[s.kind] ? 2 : 0; m.tell(''); m.save(); });
      each(box, '[data-step]', function () { s.st++; m.tell(''); m.save(); });
      each(box, '[data-g]', function (b) { var v = +b.getAttribute('data-g'); if (v !== ANS[k][i]) { m.tell('Not yet. Count this pair’s chromosomes in the drawing, then add the other 22.'); return m.put(); } s.a.push(v); m.tell('Yes. 22 + ' + (v - 22) + ' = ' + v, true); if (s.a.length === 4) { s.got[k] = 1; s.a = []; } m.save(); });
    } };
  });
  return { data: function () { return m.s; }, check: function () { var g = m.s.got; return g.ok && g.I && g.II ? { ok: true, say: 'A gamete can have one too many (24) or one too few (22).' } : { ok: false, say: 'Try all three: normal, meiosis I and meiosis II.' }; } };
};

/* 9. Mitosis and meiosis side by side, 2n = 4, step by step */
function divide(st) {
  var h = t(90, 18, 'Mitosis', { s: 18 }) + t(270, 18, 'Meiosis', { s: 18 }) + line(180, 4, 180, 300, '#111', 1.5, '6 5');
  function c(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#FFF6DC" stroke="#111" stroke-width="2"/>'; }
  function set(x, y, two) { return blob(x - 38, y, 1, 1, two) + blob(x - 13, y, 1, 0, two) + blob(x + 13, y, 0, 1, two) + blob(x + 38, y, 0, 0, two); }
  h += c(90, 58, 66, 30) + set(90, 58, st > 0) + c(270, 58, 66, 30) + set(270, 58, st > 0);
  if (st > 1) { [90, 270].forEach(function (x, j) { h += line(x - 20, 88, x - 44, 116) + line(x + 20, 88, x + 44, 116); [-44, 44].forEach(function (d, i) { h += c(x + d, 150, 41, 34); if (!j) h += blob(x + d - 26, 150, 1, 1) + blob(x + d - 9, 150, 1, 0) + blob(x + d + 9, 150, 0, 1) + blob(x + d + 26, 150, 0, 0); else h += blob(x + d - 14, 150, 1, i ? 0 : 1, 1) + blob(x + d + 14, 150, 0, i ? 1 : 0, 1); }); }); }
  if (st > 2) { h += t(90, 236, 'finished', { s: 17 }); [-66, -22, 22, 66].forEach(function (d, i) { var a = i < 2; h += line(270 + (a ? -44 : 44), 184, 270 + d, 212) + c(270 + d, 246, 21, 32) + blob(270 + d - 8, 246, 1, a ? 1 : 0) + blob(270 + d + 8, 246, 0, a ? 0 : 1); }); }
  return svg(360, 304, 'Mitosis and meiosis from the same cell with 4 chromosomes, step ' + (st + 1) + ' of 4', h + t(90, 294, st > 1 ? '2 cells, 2n = 4' : '2n = 4', { s: 16 }) + t(270, 294, st > 2 ? '4 cells, n = 2' : st > 1 ? '2 cells, n = 2' : '2n = 4', { s: 16 }), 480);
}
var DSAY = ['The same diploid cell on both sides: 4 chromosomes, 2 pairs.', 'Both copy their DNA first. Each chromosome now has two sister chromatids.', 'First division. Mitosis separates the <b>sister chromatids</b>. Meiosis separates the <b>homologous pairs</b>.', 'Mitosis has finished. Meiosis divides once more: now the sister chromatids separate.'];
K.divide = function (box, saved, keep) {
  var m = frame(box, { st: 0, max: 0 }, saved, keep, function (m) {
    var s = m.s; s.st = Math.min(3, Math.max(0, s.st | 0));
    return { pic: divide(s.st), ctl: '<p class="q">Step ' + (s.st + 1) + ' of 4</p><p>' + DSAY[s.st] + '</p><div class="row"><button type="button" data-f="b" data-d="-1"' + (s.st ? '' : ' disabled') + '>Step back</button><button type="button" class="go' + (s.st < 3 ? ' nudge' : '') + '" data-f="n" data-d="1"' + (s.st < 3 ? '' : ' disabled') + '>Next step</button></div>', on: function (box) { each(box, '[data-d]', function (b) { s.st += +b.getAttribute('data-d'); s.max = Math.max(s.max, s.st); m.save(); }); } };
  });
  return { data: function () { return m.s; }, check: function () { return m.s.max >= 3 ? { ok: true, say: 'Mitosis: 2 cells, 2n. Meiosis: 4 cells, n.' } : { ok: false, say: 'Go through all 4 steps first.' }; } };
};

window.Model7 = { kinds: K, CODE: CODE, AA: AA, CHR: CHR, glass: glass, clocks: clocks, ladder: ladder, helix: helix, hxPics: hxPics, divide: divide, meio: meio, chrom: chrom, two: two, fork: fork, mirror: mirror };
})();

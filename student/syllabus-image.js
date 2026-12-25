/* Cleans a photo of a page before the letters are read: even light, straight lines, a good size. Only numbers in, numbers out: no page, no network.
 * It runs as a worker of syllabus-photo.js, so the page never freezes. Node loads it for the tests.
 *   clean(rgba, w, h) gives {g: gray picture, w, h, angle, side: the lines run up and down, blur}
 *   lines(g, w, h)    gives the lines drawn on the page (the borders of a table): [vertical?, place, from, to]
 */
(function (root) {
'use strict';
var WIDE = 1700;   // about 200 dots for each inch of a letter page

function gray(p, w, h) { var g = new Uint8Array(w * h); for (var i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (p[j] * 77 + p[j + 1] * 151 + p[j + 2] * 28) >> 8; return g; }
function size(g, w, h, W) {   // to the width W: the mean when it gets smaller, a smooth mix when it gets bigger
  var H = Math.max(1, Math.round(h * W / w)), o = new Uint8Array(W * H), s = w / W, x, y; if (Math.abs(s - 1) < .02) return { g: g, w: w, h: h };
  if (s > 1.3) { var r = new Float32Array(W + 1); for (x = 0; x <= W; x++) r[x] = x * s; for (y = 0; y < H; y++) { var y0 = Math.floor(y * s), y1 = Math.min(h, Math.max(y0 + 1, Math.floor((y + 1) * s))); for (x = 0; x < W; x++) { var x0 = Math.floor(r[x]), x1 = Math.min(w, Math.max(x0 + 1, Math.floor(r[x + 1]))), t = 0, n = 0; for (var j = y0; j < y1; j++) for (var i = x0; i < x1; i++) { t += g[j * w + i]; n++; } o[y * W + x] = n ? t / n : 255; } } return { g: o, w: W, h: H }; }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) o[y * W + x] = at(g, w, h, (x + .5) * s - .5, (y + .5) * s - .5, true); return { g: o, w: W, h: H };
}
function at(g, w, h, x, y, edge) { if (edge) { x = x < 0 ? 0 : x > w - 1.001 ? w - 1.001 : x; y = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y; } else if (x < 0 || y < 0 || x > w - 1.001 || y > h - 1.001) return 255; var a = x | 0, b = y | 0, u = x - a, v = y - b, k = b * w + a; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + w] * (1 - u) + g[k + w + 1] * u) * v; }
function light(g, w, h) {   // how bright is the paper at each place? Everything is measured against that: a shadow goes away
  var B = Math.max(12, Math.round(w / 60)), cw = Math.ceil(w / B), ch = Math.ceil(h / B), m = new Float32Array(cw * ch), hist = new Uint32Array(256), i, j, x, y;
  for (j = 0; j < ch; j++) for (i = 0; i < cw; i++) { hist.fill(0); var n = 0; for (y = j * B; y < Math.min(h, j * B + B); y += 2) for (x = i * B; x < Math.min(w, i * B + B); x += 2) { hist[g[y * w + x]]++; n++; } var c = 0, v = 255; while (v > 0 && (c += hist[v]) < n * .15) v--; m[j * cw + i] = v; }
  function pass(f) { var o = new Float32Array(cw * ch); for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) { var l = []; for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) if (i + a >= 0 && i + a < cw && j + b >= 0 && j + b < ch) l.push(m[(j + b) * cw + i + a]); o[j * cw + i] = f(l); } m = o; }
  pass(function (l) { return l.sort(function (a, b) { return b - a; })[Math.min(2, l.length - 1)]; }); pass(function (l) { return l.reduce(function (a, b) { return a + b; }) / l.length; });
  var o = new Uint8Array(w * h), k = new Uint32Array(256); for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var q = g[y * w + x] * 235 / Math.max(12, at(m, cw, ch, x / B - .5, y / B - .5, true)); q = q > 255 ? 255 : q; o[y * w + x] = q; k[q | 0]++; }
  // the ink becomes black, the paper white
  var need = 0; for (i = 0; i < 185; i++) need += k[i]; need = Math.min(w * h * .012, need * .35); var   // a page with few lines has little ink: its paper must not become ink
    s = 0, lo = 0; while (lo < 200 && (s += k[lo]) < need) lo++; lo = Math.min(lo, 170); var f = 255 / (225 - lo); for (i = 0; i < o.length; i++) { var z = (o[i] - lo) * f; o[i] = z < 0 ? 0 : z > 255 ? 255 : z; } return o;
}
function turn(g, w, h, a) {   // by a small angle, around the middle; new corners are white
  var c = Math.cos(a), s = Math.sin(a), W = Math.ceil(w * Math.abs(c) + h * Math.abs(s)), H = Math.ceil(h * Math.abs(c) + w * Math.abs(s)), o = new Uint8Array(W * H); for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var u = x - W / 2, v = y - H / 2; o[y * W + x] = at(g, w, h, c * u - s * v + w / 2, s * u + c * v + h / 2); } return { g: o, w: W, h: H };
}
function sharp(P, w, h, a, side) {   // straight lines of text make a profile with high steps
  var n = (side ? w : h) + 2, r = new Float32Array(n), t = Math.tan(a), s = 0; for (var i = 0; i < P.length; i += 2) { var x = P[i], y = P[i + 1], k = side ? x + t * (y - h / 2) : y - t * (x - w / 2); k = Math.round(k); if (k >= 0 && k < n) r[k]++; } for (i = 1; i < n; i++) s += (r[i] - r[i - 1]) * (r[i] - r[i - 1]); return s / (P.length / 2 || 1);
}
function skew(g, w, h, side) {
  var S = size(g, w, h, Math.min(w, Math.round(800 * Math.max(1, w / h)))), P = [], m = 6, d = new Uint8Array(S.w * S.h), i, j, k; function runs(n, l, f) { for (i = 0; i < n; i++) for (j = 0; j < l; j++) { for (k = j; k < l && S.g[f(i, k)] < 150; k++); if (k - j > 26) for (; j < k; j++) d[f(i, j)] = 1; else j = k; } } runs(S.h, S.w, function (a, b) { return a * S.w + b; }); runs(S.w, S.h, function (a, b) { return b * S.w + a; });   // borders of a table tell nothing
  for (var y = m; y < S.h - m; y++) for (var x = m; x < S.w - m; x++) if (!d[y * S.w + x] && S.g[y * S.w + x] < 140 && (S.g[y * S.w + x - 1] >= 140 || S.g[(y - 1) * S.w + x] >= 140)) P.push(x, y); if (P.length < 400) return { a: 0, side: false };
  function best(side) { var b = { a: 0, s: -1 }, q, z; for (q = -16; q <= 16; q += .5) { z = sharp(P, S.w, S.h, q * Math.PI / 180, side); if (z > b.s) b = { a: q, s: z }; } var m0 = b.a; for (q = m0 - .5; q <= m0 + .5; q += .1) { z = sharp(P, S.w, S.h, q * Math.PI / 180, side); if (z > b.s) b = { a: q, s: z }; } return b; }
  var A = best(false), B = best(true); if (side === undefined) side = B.s > 1.25 * A.s; return { a: (side ? B.a : A.a) * Math.PI / 180, side: side };
}
function quarter(g, w, h) { var o = new Uint8Array(w * h); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) o[x * h + (h - 1 - y)] = g[y * w + x]; return { g: o, w: h, h: w }; }   // a quarter turn to the right
function plain(p, w, h) {   // how little color? Paper has none, also in a shadow. A table of wood has some
  var W = 300, H = Math.round(h * W / w), o = new Uint8Array(W * H), s = w / W, st = Math.max(1, s / 4 | 0); for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var r = 0, g = 0, b = 0; for (var j = y * s | 0; j < Math.min(h, (y + 1) * s); j += st) for (var i = x * s | 0; i < Math.min(w, (x + 1) * s); i += st) { var k = (j * w + i) * 4; r += p[k]; g += p[k + 1]; b += p[k + 2]; } var m = Math.max(r, g, b); o[y * W + x] = m ? 255 * Math.min(r, g, b) / m : 255; } return { g: o, w: W, h: H };
}
function paper(g, w, h) {   // where is the sheet? Its four corners, if it stands out from the table under it
  var S = size(g, w, h, Math.min(w, 300)), W = S.w, H = S.h, n = W * H, k = new Float64Array(256), i, x, y, sum = 0; for (i = 0; i < n; i++) { k[S.g[i]]++; sum += S.g[i]; }
  var c = 0, sb = 0, top = -1, T = 128; for (i = 0; i < 256; i++) { c += k[i]; if (!c || c === n) continue; sb += i * k[i]; var d = sb / c - (sum - sb) / (n - c), v = c * (n - c) * d * d; if (v > top) { top = v; T = i; } }
  // letters are dark too: close small holes, then take the biggest bright piece
  var b = new Uint8Array(n), R = 3; for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (S.g[y * W + x] > T) for (var j = Math.max(0, y - R); j <= Math.min(H - 1, y + R); j++) for (i = Math.max(0, x - R); i <= Math.min(W - 1, x + R); i++) b[j * W + i] = 1;
  var o = new Uint8Array(n); for (y = R; y < H - R; y++) for (x = R; x < W - R; x++) { var all = 1; for (j = -R; j <= R && all; j++) for (i = -R; i <= R; i++) if (!b[(y + j) * W + x + i]) { all = 0; break; } o[y * W + x] = all; }
  var seen = new Uint8Array(n), best = []; for (i = 0; i < n; i++) { if (!o[i] || seen[i]) continue; var l = [i]; seen[i] = 1; for (var q = 0; q < l.length; q++) { var z = l[q], zx = z % W; [zx ? z - 1 : -1, zx < W - 1 ? z + 1 : -1, z - W, z + W].forEach(function (a) { if (a >= 0 && a < n && o[a] && !seen[a]) { seen[a] = 1; l.push(a); } }); } if (l.length > best.length) best = l; }
  if (best.length < .2 * n) return null; var C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (s) { var m = 1e9, at = null; best.forEach(function (z) { var x = z % W, y = z / W | 0, v = s[0] * x + s[1] * y; if (v < m) { m = v; at = [x, y]; } }); return at; }), A = 0; C.forEach(function (a, i) { var b = C[(i + 1) % 4]; A += a[0] * b[1] - b[0] * a[1]; }); A = Math.abs(A) / 2;
  if (A < .2 * n || best.length / A < .9 || best.length / A > 1.12 || !box(C) || C.every(function (a) { return (a[0] < 8 || a[0] > W - 9) && (a[1] < 8 || a[1] > H - 9); })) return null; var f = w / W; return C.map(function (a) { return [a[0] * f, a[1] * f]; });
}
function box(C) {   // four sides that can be a sheet of paper
  var l = C.map(function (a, i) { var b = C[(i + 1) % 4]; return [b[0] - a[0], b[1] - a[1], Math.hypot(b[0] - a[0], b[1] - a[1])]; }); function like(a, b) { return a / b > .7 && a / b < 1.43; } var r = l[0][2] / l[1][2];
  return like(l[0][2], l[2][2]) && like(l[1][2], l[3][2]) && r > .5 && r < 2 && l.every(function (a, i) { var b = l[(i + 1) % 4]; return Math.abs(a[0] * b[0] + a[1] * b[1]) / (a[2] * b[2]) < .3; });
}
function lay(g, w, h, C) {   // the sheet as if seen from straight above
  function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); } var W = Math.round(Math.max(d(C[0], C[1]), d(C[3], C[2]))), H = Math.round(Math.max(d(C[0], C[3]), d(C[1], C[2]))), o = new Uint8Array(W * H), a = C[0], b = C[1], c = C[2], e = C[3];
  var dx1 = b[0] - c[0], dx2 = e[0] - c[0], sx = a[0] - b[0] + c[0] - e[0], dy1 = b[1] - c[1], dy2 = e[1] - c[1], sy = a[1] - b[1] + c[1] - e[1], D = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / D, K = (dx1 * sy - sx * dy1) / D;
  var A = b[0] - a[0] + G * b[0], B = e[0] - a[0] + K * e[0], E = b[1] - a[1] + G * b[1], F = e[1] - a[1] + K * e[1]; for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var u = x / W, v = y / H, z = G * u + K * v + 1; o[y * W + x] = at(g, w, h, (A * u + B * v + a[0]) / z, (E * u + F * v + a[1]) / z, true); } return { g: o, w: W, h: H };
}
function rub(g, w, h, l) {   // the borders of a table go away: they cut letters into pieces
  function ends(s, d) { var v = s[0], m = s[4][d < 0 ? 0 : s[4].length - 1], a = d < 0 ? s[2] - 1 : s[3], n = 0, N = v ? h : w; for (; n < 100 && a >= 0 && a < N; n++, a += d) { var on = false; for (var b = Math.round(m[0]) - 1; b <= Math.round(m[1]) + 1; b++) if (b >= 0 && b < (v ? w : h) && g[v ? a * w + b : b * w + a] < 170) { on = true; break; } if (!on) break; } return n; }
  var E = l.map(function (s) { return [ends(s, -1), ends(s, 1)]; });   // the line goes on a little: its corners look like quotes and dashes
  l.forEach(function (s, q) { var v = s[0]; for (var a = s[2] - E[q][0]; a < s[3] + E[q][1]; a++) { var i = Math.max(0, Math.min(s[4].length - 1, (a - s[2]) / 24 | 0)), m = s[4][i]; for (var b = Math.round(m[0]) - 2; b <= Math.round(m[1]) + 2; b++) if (b >= 0 && b < (v ? w : h) && a < (v ? h : w)) g[v ? a * w + b : b * w + a] = 255; } });
}
function clean(p, w, h, side) {
  var S = { g: gray(p, w, h), w: w, h: h }, C = paper(S.g, w, h); if (!C) { var Q = plain(p, w, h); C = paper(Q.g, Q.w, Q.h); if (C) C = C.map(function (a) { return [a[0] * w / Q.w, a[1] * h / Q.h]; }); } if (C) S = lay(S.g, w, h, C); S.g = light(S.g, S.w, S.h); var k = skew(S.g, S.w, S.h, side); if (k.side) { S = quarter(S.g, S.w, S.h); k = Object.assign(skew(S.g, S.w, S.h, false), { side: true }); }
  if (Math.abs(k.a) > .002) S = turn(S.g, S.w, S.h, k.a); S = size(S.g, S.w, S.h, WIDE); return { g: S.g, w: S.w, h: S.h, angle: Math.round(k.a * 1800 / Math.PI) / 10, side: k.side, sheet: !!C };
}
function lines(g, w, h) {   // long dark runs that may climb a little: the page is never quite flat
  var out = [], T = 190, L = 44; function dark(x, y, v) { return v ? g[x * w + y] < T : g[y * w + x] < T; }   // for the upright ones x and y change places
  [0, 1].forEach(function (v) {
    var n = v ? h : w, m = v ? w : h, step = 24, open = [], done = []; for (var x = 0; x + step <= n; x += step) {
      var hit = []; for (var y = 1; y < m - 1; y++) { var c = 0; for (var i = 0; i < step; i += 2) if (dark(x + i, y, v) || dark(x + i, y - 1, v) || dark(x + i, y + 1, v)) c++; if (c >= step / 2 - 1) { var e = y; while (e < m - 1 && e - y < 14) { var d = 0; for (i = 0; i < step; i += 2) if (dark(x + i, e, v)) d++; if (d < step / 4) break; e++; } if (e - y < 10) hit.push([(y + e) / 2, y, e]); y = Math.max(y, e); } }
      var next = []; open.forEach(function (o) { var b = -1; hit.forEach(function (q, k) { if (q !== null && Math.abs(q[0] - o.at) < 4 && (b < 0 || Math.abs(q[0] - o.at) < Math.abs(hit[b][0] - o.at))) b = k; }); if (b > -1) { while (o.b < x) { o.p.push([hit[b][1], hit[b][2]]); o.b += step; } o.at = hit[b][0]; o.s += hit[b][0]; o.n++; o.p.push([hit[b][1], hit[b][2]]); o.b = x + step; hit[b] = null; next.push(o); } else if (x - o.b < 2 * step) next.push(o); else done.push(o); }); hit.forEach(function (q) { if (q !== null) next.push({ at: q[0], s: q[0], n: 1, a: x, b: x + step, p: [[q[1], q[2]]] }); }); open = next;
    } done.concat(open).forEach(function (o) { if (o.b - o.a > (v ? L * 1.3 : L * 3) && o.n > (o.b - o.a) / step * .8) out.push([v, o.s / o.n, o.a, o.b, o.p]); });
  }); return out;
}

var api = { clean: clean, lines: lines, rub: rub, gray: gray, size: size };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else if (typeof window === 'undefined') root.onmessage = function (e) { var m = e.data; try { var r = clean(new Uint8ClampedArray(m.p), m.w, m.h, m.side); r.seg = lines(r.g, r.w, r.h); rub(r.g, r.w, r.h, r.seg); r.seg = r.seg.map(function (s) { return s.slice(0, 4); }); r.id = m.id; root.postMessage(r, [r.g.buffer]); } catch (x) { root.postMessage({ id: m.id, error: String(x) }); } };
else root.SyllabusImage = api;
})(typeof self === 'undefined' ? this : self);

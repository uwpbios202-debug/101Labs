/* The syllabus reader: a file in, plain text out. Everything happens on this device: nothing is sent, nothing is kept.
 * SyllabusRead.read(file, {progress}) gives a promise of {text, pages, blank: [numbers of pages without text]}
 * It fails with {code}: big, type, photo, oldword, locked, broken, scan, empty.
 * Text: a tab between the cells of a table, \v for a new line inside a cell. syllabus-parse.js reads it.
 *   PDF   pdf.js (lib/pdfjs, Apache 2.0, version 4.10.38), loaded only when a PDF was chosen. The rows of a table come from the lines drawn on the page and the place of the words.
 *   Word  a .docx is a zip: opened with DecompressionStream of the browser, no library.
 */
(function (root) {
'use strict';
var MAX = 20 * 1048576, PAGES = 60, P = root.SyllabusParse || (typeof require === 'function' ? require('./syllabus-parse.js') : null);
var HERE = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '', lib = null;
function fail(code) { var e = new Error(code); e.code = code; return e; }

function read(file, o) {
  o = o || {}; var n = (file.name || '').toLowerCase(), ext = (n.match(/\.(\w+)$/) || ['', ''])[1];
  if (file.size > MAX) return Promise.reject(fail('big')); if (/^(png|jpe?g|heic|heif|webp|gif|bmp|tiff?)$/.test(ext) || /^image\//.test(file.type || '')) return Promise.reject(fail('photo'));
  return file.arrayBuffer().then(function (b) {
    var u = new Uint8Array(b); if (!u.length) throw fail('empty'); var head = String.fromCharCode.apply(null, u.slice(0, 1024));
    if (head.indexOf('%PDF-') > -1) return pdf(u, o); if (ext === 'pdf') throw fail('broken');
    if (u[0] === 0xD0 && u[1] === 0xCF) throw fail(ext === 'docx' ? 'locked' : 'oldword'); if (u[0] === 0x50 && u[1] === 0x4B) return word(u); if (ext === 'docx') throw fail('broken'); if (ext === 'doc') throw fail('oldword');
    if (!/^(txt|text|md|csv|tsv|)$/.test(ext) && !/^text\//.test(file.type || '')) throw fail('type');
    var t = u[0] === 0xFF && u[1] === 0xFE ? new TextDecoder('utf-16le').decode(u) : u[0] === 0xFE && u[1] === 0xFF ? new TextDecoder('utf-16be').decode(u) : utf(u); if (/\u0000/.test(t.slice(0, 4000))) throw fail('type'); if (!t.trim()) throw fail('empty');
    if (/^html?$/.test(ext) || /^\s*<(?:!doctype|html)/i.test(t)) throw fail('type'); if (ext === 'csv') t = t.split('\n').map(csv).join('\n'); return { text: t, pages: 1, blank: [] };
  });
}
function utf(u) { try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { return new TextDecoder('windows-1252').decode(u); } }
function csv(l) { var out = [], m, re = /(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g; l = l.replace(/\r$/, ''); if (!l) return ''; while ((m = re.exec(l))) { out.push((m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]).trim()); if (re.lastIndex >= l.length) break; if (!m[0]) re.lastIndex++; } return out.join('\t'); }

// ---- Word ----
function unzip(u, name) {
  var v = new DataView(u.buffer, u.byteOffset, u.byteLength), e = -1; for (var i = u.length - 22; i >= 0 && i > u.length - 65600; i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; } if (e < 0) return Promise.reject(fail('broken'));
  var n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true), hit = null, names = [];
  for (i = 0; i < n && p + 46 <= u.length && v.getUint32(p, true) === 0x02014b50; i++) { var nl = v.getUint16(p + 28, true), nm = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); names.push(nm); if (nm === name) hit = { flag: v.getUint16(p + 8, true), how: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), at: v.getUint32(p + 42, true) }; p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  if (!hit) return Promise.reject(fail(names.some(function (x) { return /^(xl|ppt)\//.test(x); }) ? 'type' : 'broken')); if (hit.flag & 1) return Promise.reject(fail('locked')); if (hit.full > 60 * 1048576) return Promise.reject(fail('big'));
  var a = hit.at + 30 + v.getUint16(hit.at + 26, true) + v.getUint16(hit.at + 28, true), raw = u.subarray(a, a + hit.size); if (hit.how === 0) return Promise.resolve(new TextDecoder().decode(raw)); if (hit.how !== 8) return Promise.reject(fail('broken'));
  if (typeof DecompressionStream === 'undefined') return Promise.reject(fail('oldbrowser'));
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().catch(function () { throw fail('broken'); });
}
function word(u) { return unzip(u, 'word/document.xml').then(function (x) { var t = wordText(x); if (!t.replace(/\s/g, '')) throw fail(/<w:drawing|<w:pict/.test(x) ? 'scan' : 'empty'); return { text: t, pages: 1, blank: [] }; }); }
function un(s) { return s.replace(/&#x([0-9a-f]+);/gi, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); }).replace(/&#(\d+);/g, function (m, h) { return String.fromCodePoint(+h); }).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
function wordText(x) {
  x = x.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, ''); var out = [], stack = [], para = '', cell = null, m, re = /<(\/?)(w:p|w:t|w:tbl|w:tr|w:tc|w:tab|w:br|w:cr|w:vMerge|w:gridSpan|w:numPr|w:noBreakHyphen)(?=[\s/>])([^>]*?)(\/?)>([^<]*)/g, T = null;
  function put(s) { if (cell) cell.t.push(s); else out.push(s); }
  while ((m = re.exec(x))) {
    var end = m[1], g = m[2], self = m[4];
    if (g === 'w:p') { if (end || self) { var s = para.replace(/[ ]+$/, ''); if (!cell && s.split('\t').filter(function (c) { return c.trim(); }).length < 2) s = s.replace(/\t+/g, ' ').trim(); if (cell) s = s.replace(/\t+/g, ' ').trim(); put(s); para = ''; } else para = ''; }
    else if (g === 'w:t' && !end && !self) para += un(m[5]); else if (g === 'w:tab' && !end && !/w:val=/.test(m[3])) para += '\t'; else if ((g === 'w:br' || g === 'w:cr') && !end) { if (cell) para += '\v'; else if (/type="(page|column)"/.test(m[3])) para += ' '; else { put(para.replace(/\t+/g, function (z) { return z; })); para = ''; } } else if (g === 'w:noBreakHyphen') para += '-'; else if (g === 'w:numPr' && !end && !self) para = '\u2022 ' + para;
    else if (g === 'w:tbl') { if (!end) { stack.push({ T: T, cell: cell }); T = { up: {} }; cell = null; } else { var b = stack.pop(); T = b.T; cell = b.cell; if (!cell) out.push(''); } }
    else if (g === 'w:tr' && T) { if (!end) T.row = []; else { var r = T.row.map(function (c) { return c.replace(/[\t\n]+/g, ' '); }); if (stack[stack.length - 1].cell) stack[stack.length - 1].cell.t.push(r.filter(Boolean).join(', ')); else out.push(r.join('\t') + (r.length < 2 ? '\t' : '')); } }
    else if (g === 'w:tc' && T) { if (!end) cell = { t: [], span: 1, up: '' }; else if (cell) { var c = cell.t.filter(function (q) { return q.trim(); }).join('\v'), i = T.row.length; if (cell.up === 'go') { c = T.up[i] && P.dates(T.up[i]).length ? T.up[i] : ''; } else T.up[i] = c; T.row.push(c); while (--cell.span > 0) T.row.push(''); cell = null; } }
    else if (g === 'w:vMerge' && cell && !end) cell.up = /val="restart"/.test(m[3]) ? 'top' : 'go'; else if (g === 'w:gridSpan' && cell && !end) cell.span = Math.min(12, +(m[3].match(/val="(\d+)"/) || [0, 1])[1]);
  }
  return out.join('\n');
}

// ---- PDF ----
function load() {
  if (!lib) lib = import(new URL('lib/pdfjs/pdf.min.mjs', HERE || location.href).href).then(function (L) { L.GlobalWorkerOptions.workerSrc = new URL('lib/pdfjs/pdf.worker.min.mjs', HERE || location.href).href; return L; }).catch(function () { lib = null; throw fail('noreader'); }); return lib;
}
function pdf(u, o) {
  return (o.lib ? Promise.resolve(o.lib) : load()).then(function (L) {
    var task = L.getDocument({ data: u, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, enableXfa: false, verbosity: 0 }), locked = false; task.onPassword = function () { locked = true; task.destroy(); };
    return task.promise.catch(function (e) { throw fail(locked || (e && e.name === 'PasswordException') ? 'locked' : 'broken'); }).then(function (doc) {
      if (doc.numPages > PAGES) { task.destroy(); throw fail('big'); }
      var out = [], blank = [], seq = Promise.resolve();
      for (var i = 1; i <= doc.numPages; i++) (function (i) { seq = seq.then(function () { if (o.progress) o.progress(i, doc.numPages); return doc.getPage(i); }).then(function (pg) { return Promise.all([pg.getTextContent(), pg.getOperatorList(), pg.getViewport({ scale: 1 })]); }).then(function (a) { var it = words(a[0]); if (!it.length) blank.push(i); out.push(page(it, rules(a[1], L.OPS, a[2]), a[2].width)); }); })(i);
      return seq.then(function () { task.destroy(); var t = out.join('\n'); if (t.replace(/\s/g, '').length < 40) throw fail(blank.length ? 'scan' : 'empty'); return { text: t, pages: out.length, blank: blank }; }, function (e) { task.destroy(); throw e.code ? e : fail('broken'); });
    });
  });
}
function words(tc) {
  return tc.items.filter(function (i) { return i.str && i.str.trim() && Math.abs(i.transform[1]) < .01 * Math.abs(i.transform[0] || 1); }).map(function (i) { var h = Math.abs(i.transform[3]) || i.height || 10, l = i.str.length - i.str.replace(/^\s+/, '').length, one = i.width / i.str.length; return { s: i.str.trim(), x: i.transform[4] + l * one, y: i.transform[5], w: Math.max(1, i.width - (i.str.length - i.str.trim().length) * one), h: h }; });
}
function rules(ops, O, vp) {   // the lines of the tables: [vertical?, place, from, to]
  var out = [], m = [1, 0, 0, 1, 0, 0], st = []; function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; } function pt(x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function seg(a, b) { var dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); if (dy < 1.5 && dx > 3) out.push([0, (a[1] + b[1]) / 2, Math.min(a[0], b[0]), Math.max(a[0], b[0])]); else if (dx < 1.5 && dy > 3) out.push([1, (a[0] + b[0]) / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])]); }
  ops.fnArray.forEach(function (f, i) {
    var a = ops.argsArray[i]; if (f === O.save) st.push(m); else if (f === O.restore) m = st.pop() || m; else if (f === O.transform) m = mul(m, a); else if (f === O.paintFormXObjectBegin) { st.push(m); if (a && a[0]) m = mul(m, a[0]); } else if (f === O.paintFormXObjectEnd) m = st.pop() || m;
    else if (f === O.constructPath) {
      var c = a[1], k = 0, at = null, go = null; a[0].forEach(function (p) {
        if (p === O.rectangle) { var x = c[k++], y = c[k++], w = c[k++], h = c[k++], A = pt(x, y), B = pt(x + w, y + h), W = Math.abs(A[0] - B[0]), H = Math.abs(A[1] - B[1]); if (W > vp.width * .93 && H > vp.height * .5) return; if (H < 3.5) seg([A[0], (A[1] + B[1]) / 2], [B[0], (A[1] + B[1]) / 2]); else if (W < 3.5) seg([(A[0] + B[0]) / 2, A[1]], [(A[0] + B[0]) / 2, B[1]]); else { seg(A, [B[0], A[1]]); seg([A[0], B[1]], B); seg(A, [A[0], B[1]]); seg([B[0], A[1]], B); } }
        else if (p === O.moveTo) at = go = pt(c[k++], c[k++]); else if (p === O.lineTo) { var n = pt(c[k++], c[k++]); if (at) seg(at, n); at = n; } else if (p === O.curveTo) { k += 4; at = pt(c[k++], c[k++]); } else if (p === O.curveTo2 || p === O.curveTo3) { k += 2; at = pt(c[k++], c[k++]); } else if (p === O.closePath && at && go) seg(at, go);
      });
    }
  }); return out;
}
function near(l, tol) { var o = []; l.slice().sort(function (a, b) { return a - b; }).forEach(function (v) { if (!o.length || v - o[o.length - 1] > tol) o.push(v); }); return o; }
function join(s) {   // short pieces on one line become one line
  var o = []; s.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; }).forEach(function (r) { for (var i = o.length - 1; i >= 0 && i > o.length - 60; i--) { var p = o[i]; if (p[0] === r[0] && Math.abs(p[1] - r[1]) < 1.6 && r[2] <= p[3] + 5 && r[3] >= p[2] - 5) { p[2] = Math.min(p[2], r[2]); p[3] = Math.max(p[3], r[3]); return; } } o.push(r.slice()); }); return o;
}
function tables(seg) {   // lines that touch each other are one table
  var s = join(seg), id = s.map(function (x, i) { return i; }); function top(i) { while (id[i] !== i) i = id[i]; return i; }
  s.forEach(function (a, i) { s.forEach(function (b, j) { if (j <= i || a[0] === b[0]) return; var h = a[0] ? b : a, v = a[0] ? a : b; if (v[1] >= h[2] - 4 && v[1] <= h[3] + 4 && h[1] >= v[2] - 4 && h[1] <= v[3] + 4) id[top(i)] = top(j); }); });
  var g = {}; s.forEach(function (x, i) { (g[top(i)] = g[top(i)] || []).push(x); });
  return Object.keys(g).map(function (k) { var l = g[k], H = l.filter(function (x) { return !x[0]; }), V = l.filter(function (x) { return x[0]; }), ys = near(H.map(function (x) { return x[1]; }), 4), xs = near(V.map(function (x) { return x[1]; }), 4); return { H: H, V: V, xs: xs, ys: ys, y1: ys[0], y2: ys[ys.length - 1], x1: xs[0], x2: xs[xs.length - 1] }; }).filter(function (t) { return t.xs.length > 2 && t.ys.length > 2; });
}
function cellText(l) { return lines(l).map(function (r) { return r.i.map(function (w, k) { var p = r.i[k - 1]; return (p && w.x - (p.x + p.w) > TIGHT * w.h ? ' ' : '') + w.s; }).join(''); }).join('\v'); }
function lines(l) {
  var o = []; l.slice().sort(function (a, b) { return b.y - a.y || a.x - b.x; }).forEach(function (w) { var p = o[o.length - 1]; if (p && Math.abs(p.y - w.y) < .5 * Math.min(p.h, w.h) + .5) { p.i.push(w); p.h = Math.max(p.h, w.h); } else o.push({ y: w.y, h: w.h, i: [w] }); });
  o.forEach(function (r) { r.i.sort(function (a, b) { return a.x - b.x; }); }); return o;
}
function grid(t, it) {   // every word goes into its cell; cells without a line between them are one cell
  var R = t.ys.length - 1, C = t.xs.length - 1, id = [], i, j; function n(r, c) { return r * C + c; } function top(k) { while (id[k] !== k) k = id[k]; return k; } for (i = 0; i < R * C; i++) id.push(i);
  function hasH(r, c) { var y = t.ys[r], x = (t.xs[c] + t.xs[c + 1]) / 2; return t.H.some(function (h) { return Math.abs(h[1] - y) < 4.5 && h[2] <= x && h[3] >= x; }); } function hasV(r, c) { var x = t.xs[c], y = (t.ys[r] + t.ys[r + 1]) / 2; return t.V.some(function (v) { return Math.abs(v[1] - x) < 4.5 && v[2] <= y && v[3] >= y; }); }
  for (i = 0; i < R; i++) for (j = 0; j < C; j++) { if (i && !hasH(i, j)) id[top(n(i, j))] = top(n(i - 1, j)); if (j && !hasV(i, j)) id[top(n(i, j))] = top(n(i, j - 1)); }
  var w = {}; it.forEach(function (x) { var cx = x.x + Math.min(x.w / 2, 12), cy = x.y + x.h * .3, r = 0, c = 0; while (r < R - 1 && cy > t.ys[r + 1]) r++; while (c < C - 1 && cx > t.xs[c + 1]) c++; var k = top(n(r, c)); (w[k] = w[k] || []).push(x); });
  var out = []; for (i = R - 1; i >= 0; i--) { var row = [], any = false; for (j = 0; j < C; j++) { var k = top(n(i, j)), txt = w[k] ? cellText(w[k]) : '', left = j && top(n(i, j - 1)) === k, up = i < R - 1 && top(n(i + 1, j)) === k; if (left || (up && !P.dates(txt).length)) txt = ''; if (txt) any = true; row.push(txt); } if (any) out.push(row.join('\t')); } return out;
}
function gutter(it, width) {   // two columns of text on a page: where is the empty strip between them?
  var best = null; for (var x = width * .35; x < width * .65; x += 3) { var over = it.filter(function (w) { return w.x < x + 5 && w.x + w.w > x - 5; }); if (!best || over.length < best.n) best = { x: x, n: over.length, over: over }; } if (!best) return null;
  var a = it.filter(function (w) { return w.x + w.w <= best.x + 5 && best.over.indexOf(w) < 0; }), b = it.filter(function (w) { return w.x >= best.x - 5 && best.over.indexOf(w) < 0; }), la = lines(a), lb = lines(b); if (la.length < 8 || lb.length < 8 || best.over.length > .2 * (la.length + lb.length)) return null;
  best.over = it.filter(function (w) { return best.over.some(function (z) { return Math.abs(z.y - w.y) < 2; }); }); a = a.filter(function (w) { return best.over.indexOf(w) < 0; }); b = b.filter(function (w) { return best.over.indexOf(w) < 0; });
  function wide(l) { var s = l.map(function (r) { var z = r.i[r.i.length - 1]; return z.x + z.w - r.i[0].x; }).sort(function (p, q) { return p - q; }); return s[Math.floor(s.length * .75)]; } var x0 = Math.min.apply(null, it.map(function (w) { return w.x; })), x1 = Math.max.apply(null, it.map(function (w) { return w.x + w.w; }));
  var sched = la.filter(function (r) { return P.dates(r.i.map(function (w) { return w.s; }).join(' ').slice(0, 16)).length; }).length > .3 * la.length;   // a schedule is one table, not two columns of text
  return Math.min(wide(la), wide(lb)) > (sched ? .28 : .22) * width && wide(la) > .55 * (best.x - x0) && wide(lb) > .55 * (x1 - best.x) ? { a: a, b: b, over: best.over } : null;
}
var TIGHT = .12;   // a smaller gap between two pieces is inside a word. A photo gives whole words
function page(it, seg, width, whole) {
  TIGHT = whole ? -99 : .12;
  var T = tables(seg), rest = it, parts = [];
  T.forEach(function (t) { var inn = rest.filter(function (w) { var y = w.y + w.h * .3; return y > t.y1 && y < t.y2 && w.x + w.w / 2 > t.x1 - 3 && w.x + w.w / 2 < t.x2 + 3; }); if (inn.length < 3) return; rest = rest.filter(function (w) { return inn.indexOf(w) < 0; }); parts.push({ y: t.y2, t: [''].concat(grid(t, inn), ['']) }); });
  var g = gutter(rest, width); if (!g) parts = parts.concat(flow(rest)); else { var cut = lines(g.over).map(function (r) { return r.y; }).concat([-1e9]), up = 1e9; cut.forEach(function (y) { [g.a, g.b].forEach(function (side, k) { var f = flow(side.filter(function (w) { return w.y < up && w.y > y; })); if (f.length) parts.push({ y: up - .01 - k * .01, t: [].concat.apply([''], f.map(function (p) { return p.t; })) }); }); if (y > -1e9) parts = parts.concat(flow(g.over.filter(function (w) { return Math.abs(w.y - y) < 2; }))); up = y; }); }
  return parts.sort(function (a, b) { return b.y - a.y; }).map(function (p) { return p.t.join('\n'); }).join('\n');
}
function flow(it) {   // text without drawn lines: a wide gap is a new cell, and an empty cell keeps its place
  var out = [], last = null, was = false, L = lines(it).map(function (r) {
    var c = [], xs = []; r.i.forEach(function (w, k) { var p = r.i[k - 1], g = p ? w.x - (p.x + p.w) : 0; if (!p) { c.push(w.s); xs.push(w.x); } else if (g > Math.max(9, w.h * 1.05) && !/^[\u2022\u25cf\u25aa\u25e6\uf0b7o*-]$|^\d{1,2}[.)]$/.test(c[c.length - 1])) { c.push(w.s); xs.push(w.x); } else c[c.length - 1] += (g > TIGHT * w.h ? ' ' : '') + w.s; });
    return { y: r.y, h: r.h, c: c, xs: xs };
  }).filter(function (r) { return !(r.c.length === 1 && /^(?:page\s*)?\d{1,3}(?:\s*(?:of|\/)\s*\d{1,3})?$/i.test(r.c[0])); });
  // lines that stand close together share their columns
  var run = []; function end() { var X = [], many = run.filter(function (r) { return r.c.length > 1; }); many.forEach(function (r) { r.xs.forEach(function (x) { var h = X.filter(function (z) { return Math.abs(z.x - x) < 5; })[0]; if (h) h.n++; else X.push({ x: x, n: 1 }); }); });
    X = X.filter(function (z) { return z.n > 1; }).map(function (z) { return z.x; }).sort(function (a, b) { return a - b; }); if (many.length > 2 && X.length > 1) run.forEach(function (r) { var at = r.xs.map(function (x) { return X.findIndex(function (z) { return Math.abs(z - x) < 5; }); }); if (at.indexOf(-1) < 0 && (r.c.length > 1 || at[0] > 0)) { r.col = at; r.n = X.length; } }); run = []; }
  L.forEach(function (r, i) { if (i && L[i - 1].y - r.y > 3.4 * r.h) end(); run.push(r); }); end();
  L.forEach(function (r) {
    var gap = last ? last.y - r.y : 0, pr = out[out.length - 1], cell = r.c, xs = r.xs; if (r.col) { cell = []; for (var k = 0; k < r.n; k++) cell.push(''); r.col.forEach(function (k, i) { cell[k] = r.c[i]; }); }
    if (was && last && gap < 1.45 * r.h) {   // the second line of a cell. A new date is a new row
      var P0 = pr.t[pr.t.length - 1].split('\t'), to = xs.map(function (x) { return was.findIndex(function (z, i) { return i && Math.abs(z - x) < 4; }); });
      if (to.indexOf(-1) < 0) { if (last.col) to = to.map(function (k) { return last.col[k]; }); if (!r.c.some(function (x, i) { return P.dates(x).length && P.dates(P0[to[i]] || '').length; })) { r.c.forEach(function (x, i) { P0[to[i]] = (P0[to[i]] ? P0[to[i]] + '\v' : '') + x; }); pr.t[pr.t.length - 1] = P0.join('\t'); last = { y: r.y, h: r.h, col: last.col }; return; } }
    }
    out.push({ y: r.y, t: (gap > 1.75 * r.h && !(r.col && last && last.col) ? [''] : []).concat([cell.join('\t')]) }); was = r.c.length > 1 ? xs : null; last = r;
  }); return out;
}

function pictures(file, nums, max) {   // the pages of a scan, each one as a picture when it is its turn. Only one is in memory
  return Promise.all([load(), file.arrayBuffer()]).then(function (a) { var task = a[0].getDocument({ data: new Uint8Array(a[1]), isEvalSupported: false, verbosity: 0 }); return task.promise.then(function (doc) {
    if (!nums) { nums = []; for (var i = 1; i <= doc.numPages; i++) nums.push(i); } if (nums.length > (max || 20)) { task.destroy(); throw fail('longscan'); }
    return nums.map(function (n) { return { get: function () { return doc.getPage(n).then(function (pg) { var v = pg.getViewport({ scale: 1 }), c = document.createElement('canvas'); v = pg.getViewport({ scale: 1700 / Math.min(v.width, v.height) }); c.width = Math.round(v.width); c.height = Math.round(v.height); return pg.render({ canvasContext: c.getContext('2d', { willReadFrequently: true }), viewport: v }).promise.then(function () { pg.cleanup(); return c; }); }); } }; });
  }); }).catch(function (e) { throw e.code ? e : fail('broken'); });
}

var api = { pictures: pictures, read: read, wordText: wordText, page: page, words: words, rules: rules };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SyllabusRead = api;
})(typeof window === 'undefined' ? this : window);

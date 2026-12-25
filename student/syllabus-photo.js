/* Photos of a printed syllabus: the letters are read on this device, by Tesseract.js (lib/tesseract, Apache 2.0, 7.0.0). It loads from this site, and only after a photo or a scan was chosen.
 *   open(file)            a photo: {file, small: a small picture, turn: 0-3, cut: {t, r, b, l}}      view(photo, max) how it looks now
 *   read(pages, {progress(page, of, share)})   pages: from open(), or {get: gives a canvas}. Gives {text, pages: [{ok, conf, n, ms}], lines, crop(src, name), hard(src), poor(used)}
 *   stop()                ends the work and frees the memory
 * Fails with {code}: heic, photobroken, noreader, slow, stopped. Nothing is saved and nothing is sent: the pictures live only in this page.
 */
(function (root) {
'use strict';
var HERE = document.currentScript ? document.currentScript.src : location.href, LONG = 2400, SLOW = 120000, eng = null, img = null, run = 0, V = '?v=2', hot = null;
function url(f) { return new URL(f, HERE).href; }
function fail(code) { var e = new Error(code); e.code = code; return e; }

function load(file) { return new Promise(function (ok, no) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); no(fail(/hei[cf]/i.test(file.type + file.name) ? 'heic' : 'photobroken')); }; i.src = u; }); }
function shrink(i, max) { var k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'), x; c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); x = c.getContext('2d'); if (!x) throw fail('photobroken'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c; }
function open(file) { return load(file).then(function (i) { return { file: file, small: shrink(i, 900), turn: 0, cut: { t: 0, r: 0, b: 0, l: 0 } }; }); }   // only a small picture stays in memory
function flat(p, cv, max) {   // the page as the student turned and cut it
  var w = cv.width, h = cv.height, q = p.turn % 4, W = q % 2 ? h : w, H = q % 2 ? w : h, c = document.createElement('canvas'), k = p.cut, x0 = W * k.l, y0 = H * k.t, cw = Math.max(1, W * (1 - k.l - k.r)), ch = Math.max(1, H * (1 - k.t - k.b)), s = max ? Math.min(1, max / Math.max(cw, ch)) : 1; c.width = Math.round(cw * s); c.height = Math.round(ch * s);
  var x = c.getContext('2d', { willReadFrequently: !max }); x.scale(s, s); x.translate(-x0, -y0); x.translate(W / 2, H / 2); x.rotate(q * Math.PI / 2); x.drawImage(cv, -w / 2, -h / 2); return c;
}
function view(p, max) { return flat(p, p.small, max); }
function full(p) { return p.get ? p.get() : load(p.file).then(function (i) { var c = shrink(i, LONG), o; i.src = ''; if (!(p.turn % 4) && !p.cut.t && !p.cut.r && !p.cut.b && !p.cut.l) return c; o = flat(p, c); c.width = c.height = 1; return o; }); }

function engine(tell) {
  if (eng) return eng; eng = (root.Tesseract ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url('lib/tesseract/tesseract.min.js'); s.onload = ok; s.onerror = no; document.head.appendChild(s); })).then(function () {
    var simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));   // faster on newer devices
    return new Promise(function (ok, no) { root.Tesseract.createWorker('eng', 1, { workerPath: url('lib/tesseract/worker.min.js'), corePath: url('lib/tesseract/tesseract-core-' + (simd ? 'simd-' : '') + 'lstm.wasm.js'), langPath: url('lib/tesseract'), workerBlobURL: false, cacheMethod: 'none', gzip: true, logger: function (m) { if (hot) hot(m); }, errorHandler: no }).then(ok, no); });   // cut off in the middle: Tesseract only tells its errorHandler, the promise would wait for ever
  }).catch(function () { eng = null; throw fail('noreader'); }); return eng;
}
function clean(c, side) {
  return new Promise(function (ok, no) { if (!img) { img = new Worker(url('syllabus-image.js') + V); } var d = c.getContext('2d').getImageData(0, 0, c.width, c.height), w = c.width, h = c.height; c.width = c.height = 1; img.onmessage = function (e) { img.terminate(); img = null; if (e.data.error) no(fail('photobroken')); else ok(e.data); }; img.onerror = function () { no(fail('noreader')); }; img.postMessage({ p: d.data.buffer, w: w, h: h, side: side }, [d.data.buffer]); });
}
function bmp(P, half) {   // the clean picture as a file for the reader, one number for each dot. half: upside down
  var w = P.w, h = P.h, pad = (w + 3) & ~3, n = 1078 + pad * h, b = new Uint8Array(n), v = new DataView(b.buffer), i, y; b[0] = 66; b[1] = 77; v.setUint32(2, n, true); v.setUint32(10, 1078, true); v.setUint32(14, 40, true); v.setInt32(18, w, true); v.setInt32(22, h, true); v.setUint16(26, 1, true); v.setUint16(28, 8, true); v.setUint32(34, pad * h, true); v.setUint32(38, 7874, true); v.setUint32(42, 7874, true); v.setUint32(46, 256, true);
  for (i = 0; i < 256; i++) b[54 + i * 4] = b[55 + i * 4] = b[56 + i * 4] = i; for (y = 0; y < h; y++) b.set(P.g.subarray(y * w, y * w + w), 1078 + (h - 1 - y) * pad); return new Blob([b], { type: 'image/bmp' });
}
function part(P) {   // the piece with the most letters: enough to see which way is up
  var W = Math.min(P.w, 1000), H = Math.min(P.h, 500), best = -1, X = 0, Y = 0; for (var y = 0; y <= P.h - H; y += 100) for (var x = 0; x <= P.w - W; x += 175) { var n = 0; for (var j = y; j < y + H; j += 5) for (var i = x; i < x + W; i += 5) if (P.g[j * P.w + i] < 110) n++; if (n > best) { best = n; X = x; Y = y; } }
  var g = new Uint8Array(W * H); for (y = 0; y < H; y++) g.set(P.g.subarray((Y + y) * P.w + X, (Y + y) * P.w + X + W), y * W); return { g: g, w: W, h: H, seg: [] };
}
function flip(P) { P.g.reverse(); P.seg = P.seg.map(function (s) { return s[0] ? [1, P.w - s[1], P.h - s[3], P.h - s[2]] : [0, P.h - s[1], P.w - s[3], P.w - s[2]]; }); }

function words(d) {
  var o = []; (d.blocks || []).forEach(function (b) { b.paragraphs.forEach(function (p) { p.lines.forEach(function (l) { var hs = l.words.map(function (w) { return w.bbox.y1 - w.bbox.y0; }).sort(function (a, b) { return a - b; }), H = l.rowAttributes && l.rowAttributes.rowHeight * 1.1 || hs[Math.floor(hs.length * .7)] || 20; l.words.forEach(function (w) { var t = w.text.trim(), x = w.bbox; if (!t || x.x1 - x.x0 < 2) return; var B = l.baseline, y = B && B.x1 > B.x0 ? B.y0 + (B.y1 - B.y0) * ((x.x0 + x.x1) / 2 - B.x0) / (B.x1 - B.x0) : x.y1; o.push({ s: t, c: w.confidence, x0: x.x0, y0: x.y0, x1: x.x1, y1: x.y1, y: Math.abs(y - x.y1) > H ? x.y1 : y, h: H }); }); }); }); }); var m = o.map(function (w) { return w.h; }).sort(function (a, b) { return a - b; })[o.length >> 1]; o.forEach(function (w) { if (w.h < .7 * m || w.h > 2.6 * m) w.h = m; }); return o;
}
function score(l) { var t = l.filter(function (w) { return /[a-z\d]{2}/i.test(w.s); }), n = 0, s = 0; t.forEach(function (w) { s += w.c; if (w.c > 70) n++; }); return { n: t.length, good: n, conf: t.length ? Math.round(s / t.length) : 0 }; }
function known(l) { var o = {}; return l.filter(function (w) { var t = key(w.s); if (o[t] || w.c < 60 || w.s.length < 3) return false; o[t] = 1; return /^(?:the|and|for|with|will|are|is|due|exam|quiz|week|date|class|points?|final|spring|summer|fall|winter|homework|assignment|chapter|project|paper|jan|feb|mar|apr|may|jun|aug|sep|oct|nov|dec|monday|tuesday|wednesday|thursday|friday|20[2-4]\d)[.,:;]?$/i.test(w.s); }).length; }   // everyday words: this way is up
function okay(q) { return q.good >= 12 && q.good >= .55 * q.n && q.conf >= 60; }

// letters that look like numbers, and months with one wrong letter
var MONTHS = 'january february march april june july august september october november december'.split(' ');
function short(w) { var l = ['jan', 'feb', 'mar', 'apr', 'may'], t = w.toLowerCase(); if (l.indexOf(t) > -1) return w; l = l.filter(function (m) { var d = 0; for (var i = 0; i < 3; i++) if (m[i] !== t[i]) d++; return d === 1; }); return l.length === 1 ? l[0].charAt(0).toUpperCase() + l[0].slice(1) : w; }   // Fcb is Feb
function alike(t) { return t.toLowerCase().replace(/ri|ii/g, 'n').replace(/rn/g, 'm'); }   // letters that run together: Apnl is April
function mend(s) {
  s = s.replace(/^([A-Za-z]{4,9})\.?(\d{1,2})?(?=$|[^\dA-Za-z])/, function (m, a, d) { var M = MONTHS.filter(function (x) { return x.length > 3 && alike(x) === alike(a); })[0]; return !M || M === a.toLowerCase() && !d ? m : M.charAt(0).toUpperCase() + M.slice(1) + (d ? ' ' + d : ''); });
  s = s.replace(/^((?:mon|tues?|wed|thur?s?|fri|sat|sun)[,.])([a-z]{3})\.?(\d{1,2})$/i, function (m, d, w, n) { return d + ' ' + short(w) + ' ' + n; });
  s = s.replace(/^((?:jan|feb|mar|apr|may|jun|aug|sep|sept|oct|nov|dec)[a-z]{0,6})\.?(\d{1,2})(?=$|[^\d])/i, '$1 $2');
  s = s.replace(/^((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.?)[lI|!\]](\d)(?=\D?$)/, '$1 1$2');   // Febl2 is Feb 12. The row asks anyway
  s = s.replace(/^([A-Za-z]*[a-z]{3})(Due)$/, '$1 $2');
  if (/^[(\[]?[\dOoIl|]{1,2}[\/\-][\dOoIl|]{1,2}(?:[\/\-]\d{2,4})?[).,;:\]]*$/.test(s) && /\d/.test(s)) return s.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1'); var w = s.toLowerCase().replace(/[^a-z0-9]/g, ''); if (w.length < 4 || MONTHS.indexOf(w) > -1) return s;
  var m = MONTHS.filter(function (M) { if (M.length !== w.length || M.length < 5) return false; for (var i = 0, d = 0; i < w.length; i++) if (w[i] !== M[i]) d++; return d === 1; })[0]; return m ? s.replace(/[a-z0-9]+/i, m.charAt(0).toUpperCase() + m.slice(1)) : s;
}

var DAY = /^(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:[a-z]*day)?[.,]*$/i;
function slash(it) {   // "Wed 317" was "Wed 3/17": the reader sometimes misses the thin line
  var col = it.filter(function (w) { return /^\d{1,2}\/\d{1,2}$/.test(w.s); }); it.forEach(function (w) {
    var m = w.s.match(/^(\d{1,2}?)([0-3]?\d)([.,:]?)$/), t = w.s.replace(/\D/g, ''); if (!m || t.length < 3 || t.length > 4) return; var near = it.some(function (z) { return DAY.test(z.s) && Math.abs(z.y - w.y) < .4 * w.h && w.x > z.x && w.x - z.x - z.w < 1.2 * w.h; }) || col.filter(function (z) { return Math.abs(z.x - w.x) < w.h; }).length > 2; if (!near) return;
    var c = t.length === 4 ? [[t.slice(0, 2), t.slice(2)]].concat(/[17]/.test(t[1]) ? [[t[0], t.slice(2)]] : []) : [[t[0], t.slice(1)], [t.slice(0, 2), t[2]]]; c = c.filter(function (q) { return +q[0] > 0 && +q[0] < 13 && +q[1] > 0 && +q[1] < 32 && q[1][0] !== '0' && q[0][0] !== '0'; }); if (c.length) w.s = c[0].join('/') + m[3];
    if (c.length) w.fix = 1;
  }); it.forEach(function (w) { if (/^W?[wW]{1,2}$/.test(w.s) && w.s.length > 1 && it.some(function (z) { return Math.abs(z.y - w.y) < .4 * w.h && /^\d{1,2}\/\d{1,2}/.test(z.s) && z.x > w.x && z.x - w.x - w.w < w.h; })) w.s = 'W'; if (/^[IlT|]{2,3}[.,:)]?$/.test(w.s) && it.some(function (z) { return Math.abs(z.y - w.y) < .4 * w.h && /^(?:exam|test|midterm|paper|part|unit)$/i.test(z.s) && w.x > z.x && w.x - z.x - z.w < w.h; })) w.s = w.s.replace(/[lT|]/g, 'I'); });   // Exam IIT is Exam III
  it.forEach(function (w) { if (!/^[a-z]{3}$/i.test(w.s)) return; function by(f) { return it.some(function (z) { return z !== w && Math.abs(z.y - w.y) < .4 * w.h && f(z); }); } if (by(function (z) { return DAY.test(z.s) && w.x > z.x && w.x - z.x - z.w < w.h; }) && by(function (z) { return /^\d{1,2}[,.]?$/.test(z.s) && z.x > w.x && z.x - w.x - w.w < w.h; })) w.s = short(w.s); });
  it.forEach(function (w) { var m = w.s.match(/^\(?([1-9])[17](\d{1,2})-([1-9])[17](\d{1,2})\)?$/); if (m && (m[1] === m[3] ? +m[4] > +m[2] && m[4] - m[2] < 8 : m[3] - m[1] === 1 && +m[4] < 8)) w.s = '(' + m[1] + '/' + m[2] + '-' + m[3] + '/' + m[4] + ')'; });   // (211-215) was (2/1-2/5)
  return it;
}
function read(pages, o) {
  o = o || {}; var me = ++run, res = [], seq = Promise.resolve(), t0 = 0; function live() { if (me !== run) throw fail('stopped'); }
  pages.forEach(function (p, i) {
    seq = seq.then(function () { live(); t0 = performance.now(); if (o.progress) o.progress(i + 1, pages.length, 0); return full(p); }).then(function (c) { live(); return clean(c); }).then(function (P) {
      live(); var T; function tell(m) { if (me !== run || !o.progress) return; if (m.status === 'recognizing text') o.progress(i + 1, pages.length, m.progress); else o.progress(i + 1, pages.length, 0, 'load'); } hot = tell;
      function look(Q) { return engine().then(function (W) { live(); T = T || performance.now(); return new Promise(function (ok, no) { var z = setTimeout(function () { no(fail('slow')); }, o.slow || SLOW); W.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }).then(function () { return W.recognize(bmp(Q), {}, { blocks: true, text: false }); }).then(function (r) { clearTimeout(z); ok(words(r.data)); }, function () { clearTimeout(z); no(fail('noreader')); }); }); }); }
      function up() {   // no words? Then the page may stand on its head or on its side
        function fit(l) { var a = score(l), k = known(l); return { v: a.good * a.good / Math.max(1, a.n) + 3 * k, fine: a.good > 4 && a.good >= .5 * a.n || k > 2 && k > .08 * a.n }; }
        var q = part(P), was; hot = null; return look(q).then(function (l) { was = fit(l); if (was.fine) throw 'fine'; flip(q); return look(q); }).then(function (l) { live(); var b = fit(l); if (b.fine) { flip(P); return true; } return full(p).then(function (c) { return clean(c, !P.side); }).then(function (S) { live(); var c = part(S), n; return look(c).then(function (l) { n = fit(l); if (n.fine) return n; flip(c); return look(c).then(fit); }).then(function (m) { live(); if (n.fine || m.fine) { P.g = null; P = S; if (m !== n) flip(P); return true; } if (b.v > 1.5 * was.v && b.v > 4) { flip(P); return true; } return was.v > 4; }); }); });
      }
      // first a small piece: which way is up, and are there letters at all? A blurry photo gets its answer in seconds
      return up().catch(function (e) { if (e === 'fine') return true; throw e; }).then(function (y) { live(); if (!y) return [[], score([])]; hot = tell; return look(P).then(function (m) { return [m, score(m)]; }); }).then(function (x) { live(); res.push({ P: P, w: x[0], ok: okay(x[1]), conf: x[1].conf, n: x[1].n, good: x[1].good, angle: P.angle, ms: Math.round(performance.now() - t0), readMs: Math.round(performance.now() - T) }); });
    });
  });
  return seq.then(function () { hot = null; return result(res); }, function (e) { hot = null; if (me === run) stop(); throw e.code ? e : fail('noreader'); });
}
function stop() { run++; hot = null; var e = eng; eng = null; if (e) e.then(function (w) { return w.terminate(); }).catch(function () {}); if (img) { img.terminate(); img = null; } }

// ---- from words with a place to text, and back from a line of text to the piece of the photo ----
function runs(it, seg) {   // words that stand close together are one piece, as in a file. A border of a table keeps them apart
  var o = []; it.slice().sort(function (a, b) { return b.y - a.y || a.x - b.x; }).forEach(function (w) { var p = o.filter(function (z) { var g = w.x - z.x - z.w; return Math.abs(z.y - w.y) < .4 * w.h && g > -.3 * w.h && g < .62 * w.h && !seg.some(function (s) { return s[0] && s[1] > z.x + z.w - 2 && s[1] < w.x + 2 && s[2] < w.y + 4 && s[3] > w.y; }); }).pop(); if (p) { p.s += ' ' + w.s; p.w = w.x + w.w - p.x; } else o.push({ s: w.s, x: w.x, y: w.y, w: w.w, h: w.h }); }); return o;
}
function sides(seg) {   // a table without its left or right border: the lines across show where it ends
  var H = seg.filter(function (s) { return !s[0]; }), out = [], done = [], drop = []; H.forEach(function (a, i) { if (done[i]) return; var g = H.filter(function (b, j) { var q = !done[j] && Math.abs(a[2] - b[2]) < 9 && Math.abs(a[3] - b[3]) < 9; if (q) done[j] = 1; return q; }); if (g.length < 3) return; var y = g.map(function (b) { return b[1]; }), y1 = Math.min.apply(null, y), y2 = Math.max.apply(null, y); if (!seg.some(function (s) { return s[0] && s[1] > a[2] + 12 && s[1] < a[3] - 12 && Math.min(s[3], y2) - Math.max(s[2], y1) > .6 * (y2 - y1); })) { drop.push([a[2], a[3], y1, y2]); return; } [2, 3].forEach(function (k) { var x = g.map(function (b) { return b[k]; }).sort(function (p, q) { return p - q; })[g.length >> 1]; if (!seg.some(function (s) { return s[0] && Math.abs(s[1] - x) < 10 && s[3] - s[2] > .7 * (y2 - y1); })) out.push([1, x, y1, y2]); }); }); return seg.filter(function (s) { return !drop.some(function (d) { return s[0] ? s[1] > d[0] - 9 && s[1] < d[1] + 9 && s[2] < d[3] && s[3] > d[2] : s[1] > d[2] - 9 && s[1] < d[3] + 9; }); }).concat(out);   // lines only across: the gaps between the words tell the columns
}
function key2(s) { return s.split(/\s+/).map(key).filter(function (t) { return t.length > 1; }); }
function key(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); }
function result(res) {
  var U = 612, text = [], L = []; res.forEach(function (r, pg) {
    var k = U / r.P.w, H = r.P.h, use = r.w.filter(function (w) { return !(w.c < 25 && !/\d|[a-z]{2}/i.test(w.s)) && !/^[|_~=.,:;'"`\u2018\u2019\u201c\u201d\u00a6\[\]{}()]+$/.test(w.s); }).filter(function (w, i, a) { return !/^[\-\u2013\u2014]+$/.test(w.s) || a.some(function (z) { return z !== w && Math.abs(z.y - w.y) < .5 * w.h && w.x0 >= z.x1 - 2 && w.x0 - z.x1 < w.h; }); }); use = use.filter(function (w) { return w.c >= 45 || /\d/.test(w.s) || w.s.length > 3 || use.some(function (z) { return z !== w && Math.abs(z.y - w.y) < .5 * w.h && Math.max(z.x0 - w.x1, w.x0 - z.x1) < 1.2 * w.h; }); }); r.lines = [];   // a spot far from every word is no word
    var it = use.map(function (w) { return { s: mend(w.s).replace(/^[\u2018\u2019'"\u201c\u201d`](?=\w)/, '').replace(/^[|\u00a6\[]+(?=\w)|(?:\w)?[|\u00a6]+$/g, function (m) { return m.replace(/[|\u00a6\[]/g, ''); }), x: w.x0 * k, y: (H - w.y) * k, w: (w.x1 - w.x0) * k, h: Math.max(5, w.h * k), o: w }; }).filter(function (w) { return w.s; }).map(function (w) { if (/^[\u00ab\u00bb+*\u00a2\u00b0]$/.test(w.s)) w.s = '\u2022'; return w; });
    var seg = r.P.seg.filter(function (s) { var z = s[0] ? r.P.w : H; return s[1] > .012 * z && s[1] < .988 * z; }).map(function (s) { s = [s[0], s[1], s[2] - 20, s[3] + 20]; return s[0] ? [1, s[1] * k, (H - s[3]) * k, (H - s[2]) * k] : [0, (H - s[1]) * k, s[2] * k, s[3] * k]; }); slash(it); seg = sides(seg); it = it.filter(function (w) { return !(/^[Iil1!|\]\[]$/.test(w.s) && seg.some(function (s) { return s[0] && Math.abs(s[1] - w.x - w.w / 2) < 5 && s[2] < w.y + 6 && s[3] > w.y; })); });   // a rest of a border is no letter
    r.seg = seg; r.runs = runs(it, seg); if (r.ok) text.push(root.SyllabusRead.page(r.runs, seg, U, true)); r.it = it;
    it.slice().sort(function (a, b) { return b.y - a.y; }).forEach(function (w) { var p = r.lines[r.lines.length - 1]; if (p && Math.abs(p.y - w.y) < .5 * w.h) p.w.push(w); else r.lines.push({ y: w.y, w: [w], pg: pg }); }); r.lines.forEach(function (l) { l.w.sort(function (a, b) { return a.x - b.x; }); L.push(l); });
  });
  function pic(pg, ws, y0, y1, m) {   // a piece of the clean page, as wide as its words
    var P = res[pg].P, x0 = Math.max(0, ws[0].x0 - m) | 0, x1 = Math.min(P.w, ws[ws.length - 1].x1 + m) | 0, w = x1 - x0, h; y0 = Math.max(0, y0 - 7) | 0; y1 = Math.min(P.h, y1 + 7) | 0; h = y1 - y0; if (w < 3 || h < 3) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), d = x.createImageData(w, h);
    for (var y = 0, i = 0; y < h; y++) for (var q = 0; q < w; q++, i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = P.g[(y0 + y) * P.w + x0 + q]; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return { src: c.toDataURL('image/jpeg', .8), w: Math.round(w * .6), h: Math.round(h * .6), t: ws.map(function (z) { return z.s; }).join(' ') };
  }
  function pieces(l, only, good) {   // short pictures that a small screen can put under each other. A cell or a sentence is shown whole: a word left out would mislead
    var ws = l.w.map(function (w) { return w.o; }), cells = [], out = [], h = l.w[0].h * res[l.pg].P.w / 612, y0 = Math.min.apply(null, ws.map(function (o) { return o.y0; })), y1 = Math.max.apply(null, ws.map(function (o) { return o.y1; }));
    ws.forEach(function (o) { var c = cells[cells.length - 1], p = c && c[c.length - 1]; if (p && o.x0 - p.x1 < 1.6 * h) c.push(o); else cells.push([o]); }); function hit(o) { return !only || parts(o).some(function (t) { return only[t]; }); } var mine = cells.filter(function (c) { return c.some(hit); }), best = good ? mine.filter(function (c) { return c.some(good); }) : mine;
    (best.length ? best : mine).forEach(function (c) { var g = []; c.forEach(function (o) { if (g.length && o.x1 - g[0].x0 > 440) { out.push({ w: g }); g = []; } g.push(o); }); out.push({ w: g, far: true }); }); return out.map(function (p) { p.pg = l.pg; p.y0 = y0; p.y1 = y1; return p; });
  }
  function dim(ws) { return ws.some(function (w, i) { var z = ws[i + 1], t = w.o.s; return w.o.c < 70 && (/^[a-z]{3,9}\.?\d{1,2}[.,;:)]?$/i.test(t) || /^[a-z]{3,9}[.,]?$/i.test(t) && z && /^\d{1,2}[.,;:)]?$/.test(z.o.s)); }); }   // an unclear word beside a number may be a day: "Apnl 7"
  function parts(o) { return o.k || (o.k = [key(o.s)].concat(key2(mend(o.s))).concat(mend(o.s).split(/\s+/).map(key))); }
  function shoot(p) { return pic(p.pg, p.w, p.y0, p.y1, p.far ? 9 : 5); }
  function find(src) {   // the lines whose words are in this text
    var set = {}, all = 0; src.split(/\s+/).forEach(function (t) { t = key(t); if (t && !set[t]) { set[t] = 1; all++; } }); if (!all) return []; function worth(l) { var s = 0, seen = {}; l.w.forEach(function (w) { w.s.split(/\s+/).forEach(function (t) { t = key(t); if (t && set[t] && !seen[t]) { seen[t] = 1; s += Math.min(8, t.length) + (/\d/.test(t) ? 3 : 0); } }); }); l.hit = Object.keys(seen); l.part = l.hit.length / Math.max(1, l.w.length); return s; }
    var best = null, top = 0; L.forEach(function (l) { l.v = worth(l); if (l.v * (.4 + l.part) > top) { top = l.v * (.4 + l.part); best = l; } }); if (!best) return []; var i = L.indexOf(best), g = [best], j; for (j = i - 1; j >= 0 && L[j].pg === best.pg && L[j].part > .65 && g.length < 4; j--) g.unshift(L[j]); for (j = i + 1; j < L.length && L[j].pg === best.pg && L[j].part > .65 && g.length < 6; j++) g.push(L[j]);
    var out = [{ pg: best.pg, l: g, set: set }], got = {}; g.forEach(function (l) { l.hit.forEach(function (t) { got[t] = 1; }); }); var miss = Object.keys(set).filter(function (t) { return !got[t] && /\d/.test(t); }); if (miss.length) { var o = null, n = 0; L.forEach(function (l) { var c = l.hit.filter(function (t) { return miss.indexOf(t) > -1; }).length; if (c > n && g.indexOf(l) < 0) { n = c; o = l; } }); if (o) out.unshift({ pg: o.pg, l: [o], set: set }); } return out;
  }
  return {
    text: text.join('\n\n'), raw: function () { return res.map(function (r) { return { runs: r.runs, seg: r.seg }; }); },   // for the tests
    pages: res.map(function (r) { return { ok: r.ok, conf: r.conf, n: r.n, good: r.good, ms: r.ms, readMs: r.readMs, angle: r.angle }; }),
    crop: function (src, name) {   // of a wide table only the cells with the day and the name
      var want = {}; key2(name || '').forEach(function (t) { want[t] = 1; }); function good(o) { return parts(o).some(function (t) { return want[t] || t.length > 2 && MONTHS.some(function (m) { return m.indexOf(t) === 0; }); }) || /\d|exam|quiz|test|final|due|midterm/i.test(o.s) || DAY.test(o.s); }
      var l = []; find(src).forEach(function (f) { f.l.forEach(function (q) { l = l.concat(pieces(q, f.set, good)); }); }); return l.slice(0, 10).map(shoot).filter(Boolean);
    },
    hard: function (src) { return find(src).some(function (f) { return f.l.some(function (l) { return l.w.some(function (w) { return parts(w.o).some(function (t) { return f.set[t]; }) && /\d/.test(w.s) && w.o.c < 70; }); }); }); },
    poor: function (used) {   // lines the reader was not sure of, and that are in no date
      var all = key(used.join(' ')); return L.filter(function (l) { if (!res[l.pg].ok) return false; var t = l.w.filter(function (w) { return /[a-z\d]/i.test(w.s); }), s = 0; t.forEach(function (w) { s += w.o.c; }); return t.length && key(t.map(function (w) { return w.s; }).join('')).length > 5 && (s / t.length < 62 || dim(l.w)) && all.indexOf(key(l.w.map(function (w) { return w.s; }).join(''))) < 0; }).slice(0, 12).map(function (l) { return pieces(l).map(shoot).filter(Boolean); }).filter(function (c) { return c.length; });
    }
  };
}
root.SyllabusPhoto = { open: open, view: view, read: read, stop: stop, mend: mend };
})(window);

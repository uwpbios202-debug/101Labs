// Size Calculator: Field Diameter Mastery, Step 4 (from Stephen's own calculator). Put cells along the diameter, count N,
// size = field diameter / N, then mm -> µm on the train track. SizeCalc.mount(element, { done: fn }).
// Pictures: cells/*.webp. Photos: cheek, Euglena, Paramecium, Amoeba. Drawings: .claude-tools/cells/draw.html. Needs own-track.js and bios101-reftables.js.
(function () {
  'use strict';
  // Jump anywhere (Stephen, 12/31): any cell, any lens, any part, any unit. New cell stays on the part the student jumped to.
  // Convert without a measurement: the cells line up by themselves and the size in mm is given. The exam opens after each part was done once.
  // um = typical size of what is measured; box = the measured part of the picture (left, right), mid = its middle line, all as fractions
  var CELLS = [
    { id: 'anabaena', name: 'Anabaena', it: 1, um: 5, chain: 45, dim: 'Length', q: 'What is the length of one <i>Anabaena</i> cell?', wh: [1800, 110] },
    { id: 'hydra', name: 'Hydra', it: 1, um: 1200, dim: 'Length', q: 'What is the length of a <i>Hydra</i> body, without the tentacles?', wh: [1200, 640], box: [.008, .617], mid: .6 },
    { id: 'onion', name: 'Onion cell', um: 250, dim: 'Length', q: 'What is the length of an onion cell?', wh: [900, 250] },
    { id: 'cheek', name: 'Cheek cell', um: 60, dim: 'Diameter', q: 'What is the diameter of a human cheek cell?', wh: [431, 262] },
    { id: 'paramecium', name: 'Paramecium', it: 1, um: 250, dim: 'Length', q: 'What is the length of a <i>Paramecium</i>?', wh: [544, 181] },
    { id: 'stentor', name: 'Stentor', it: 1, um: 800, dim: 'Length', q: 'What is the length of a <i>Stentor</i>?', wh: [1000, 470], box: [.006, .955] },
    { id: 'carrot', name: 'Carrot cell', um: 80, dim: 'Width', q: 'What is the width of a carrot cell?', wh: [620, 560] },
    { id: 'euglena', name: 'Euglena', it: 1, um: 50, dim: 'Length', q: 'What is the length of a <i>Euglena</i>, without the flagellum?', wh: [393, 166], box: [.3, 1], mid: .68 },
    { id: 'sperm', name: 'Sperm cell', um: 55, dim: 'Length', q: 'What is the length of a sperm cell, from head to tail?', wh: [1100, 130] },
    { id: 'amoeba', name: 'Amoeba', it: 1, um: 500, dim: 'Length', q: 'What is the length of an <i>Amoeba</i>?', wh: [323, 219] },
    { id: 'neutrophil', name: 'Neutrophil', um: 12, dim: 'Diameter', q: 'What is the diameter of a neutrophil?', wh: [520, 520] }
  ];
  // real = the field as it is seen (the 4x field reads 4.65 mm on the ruler of Step 1); fd = the rounded number to calculate with
  var LENS = [{ x: 4, real: 4.65, fd: 5 }, { x: 10, real: 1.86, fd: 2 }, { x: 40, real: 0.465, fd: 0.5 }];
  var NS = 'http://www.w3.org/2000/svg', C = 210, RAD = 180, L0 = C - RAD, R0 = C + RAD;
  // the required units: f = how many of it in 1 mm. plain = also typed as a plain number; meters and kilometers stay in exponential form
  var TO = {
    um: { s: 'µm', f: 1e3, plain: 'micrometers', no: '1 mm = 1000 µm. Micrometers are smaller, so you need more of them. Move the decimal point 3 places to the right.' },
    nm: { s: 'nm', f: 1e6, plain: 'nanometers', no: '1 mm = 1,000,000 nm. Nanometers are smaller, so you need more of them. Move the decimal point 6 places to the right.' },
    cm: { s: 'cm', f: .1, plain: 'centimeters', no: '10 mm = 1 cm. Centimeters are larger, so you need fewer of them. Move the decimal point 1 place to the left.' },
    m: { s: 'm', f: 1e-3 }, km: { s: 'km', f: 1e-6 }
  };
  var UN = Object.keys(TO), PARTS = [[1, 'Formula'], [2, 'Type the formula'], [3, 'Type the numbers'], [4, 'Convert']];
  var root, opt, S = {}, items = [], sel = null, drag = null, last = -1;
  var part = 0, to = 'um', ever = {};   // part = the part the student jumped to; ever = parts done at least once
  function $(k) { return root.querySelector('[data-k="' + k + '"]'); }
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function px() { return 2 * RAD / (S.lens.real * 1000); }                      // pixels for 1 µm
  function len() { return S.cell.um * (S.cell.chain || 1) * px(); }             // length of one item on the screen
  function sig(n) { return parseFloat(n.toPrecision(3)); }
  function plain(n) { return String(+n.toFixed(8)); }
  function name() { return S.cell.it ? '<i>' + S.cell.name + '</i>' : S.cell.name; }
  function val(s) { s = String(s).trim(); if (/^[1-9]\d{0,2}(,\d{3})+\D*$/.test(s)) s = s.replace(/,/g, ''); s = s.replace(/[\s,]|mm|µm|um|nm|cm/gi, function (m) { return m === ',' ? '.' : ''; }); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN; }

  function html() {
    var step = function (n, t, body) { return '<section class="sc-step" data-step="' + n + '"><h3><span>' + n + '</span>' + t + '</h3><div class="sc-body">' + body + '</div><div class="sc-say" role="status" hidden></div></section>'; };
    var btn = function (k, t, c) { return '<button type="button" data-k="' + k + '" class="' + (c || '') + '">' + t + '</button>'; };
    var frac = function (a, b) { return '<span class="fraction"><span class="numerator">' + a + '</span><span class="denominator">' + b + '</span></span>'; };
    var inp = function (k, w, l) { return '<input data-k="' + k + '" class="' + w + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="' + l + '">'; };
    return '<div class="sc-q"><b data-k="q"></b><span class="sc-pick"><select data-k="cell" aria-label="Choose a cell">' + CELLS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('') + '</select>' + btn('new', '🔀 New cell') + '</span></div>' +
      '<div class="sc-jump" role="group" aria-label="Jump to a part"><b>Jump to:</b>' + PARTS.map(function (p) { return '<button type="button" data-part="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sc-two"><figure class="sc-close" data-k="close"></figure><div class="sc-left">' +
      '<div class="sc-lens"><b>Objective lens:</b>' + LENS.map(function (l) { return '<button type="button" class="l' + l.x + '" data-lens="' + l.x + '">' + l.x + 'x</button>'; }).join('') + '<span data-k="specs"></span></div>' +
      '<div class="sc-view"><svg viewBox="20 20 380 380" role="group" aria-label="Field of view. Drag the cells onto the diameter, or use Auto-Fit."><defs>' +
      '<radialGradient id="scLight"><stop offset="0" stop-color="#fffef6"/><stop offset=".72" stop-color="#f7f3e3"/><stop offset="1" stop-color="#dcd3b6"/></radialGradient>' +
      '<mask id="scMask"><rect width="420" height="420" fill="#fff"/><circle cx="210" cy="210" r="180" fill="#000"/></mask></defs>' +
      '<rect width="420" height="420" fill="#2a2140"/><circle cx="210" cy="210" r="180" fill="url(#scLight)"/>' +
      '<line x1="30" x2="390" y1="210" y2="210" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="7 5"/>' +
      '<g data-k="items"></g><g data-k="ruler"></g>' +
      '<rect width="420" height="420" fill="#2a2140" opacity=".72" mask="url(#scMask)" pointer-events="none"/><circle cx="210" cy="210" r="182" fill="none" stroke="#000" stroke-width="4" pointer-events="none"/></svg>' +
      '<div class="sc-warn" data-k="warn" role="status" hidden></div></div>' +
      '<div class="sc-tools">' + btn('fit', '↔ Auto-Fit', 'main') + btn('add', '＋ Add') + btn('del', '－ Remove') + btn('turn', '⟳ Rotate') + btn('clear', 'Clear') + '</div>' +
      '<p class="sc-n"><b>N = <span data-k="n">0</span></b> <span data-k="nsay" role="status"></span></p></div>' +
      '<div class="sc-right">' +
      step(1, 'Study the formula', '<p class="sc-line"><span class="sc-chip a" data-k="dim"></span> = ' + frac('<span class="sc-chip d">Field Diameter</span>', '<span class="sc-chip n">Number that fit</span>') + btn('know', 'I know it. Hide it', 'main') + '</p>') +
      step(2, 'Write the short formula', '<form class="sc-line"><span class="sc-chip a" data-k="sym"></span> = ' + frac(inp('top', 'w', 'Top of the fraction'), inp('bot', 'w', 'Bottom of the fraction')) + '<button class="main">Check</button>' + btn('peek', 'Show the formula') + '</form>') +
      step(3, 'Plug in the numbers', '<form class="sc-line"><span class="sc-chip a" data-k="sym2"></span> = ' + frac(inp('fd', 'n', 'Field diameter in mm') + ' mm', inp('num', 'n', 'Number that fit')) + '<button class="main">Calculate</button></form>' +
        '<form class="sc-line" data-k="round" hidden><span>= <b data-k="raw"></b> mm.</span> Round it to 3 significant figures: <span>' + inp('sf', 'n', 'The size with 3 significant figures, in mm') + ' mm</span><button class="main">Check</button></form>') +
      step(4, 'Convert mm to <b data-k="toh"></b>', '<p class="sc-line sc-units"><b>Unit:</b>' + UN.map(function (u) { return '<button type="button" data-to="' + u + '">' + TO[u].s + '</button>'; }).join('') + '</p><p class="sc-line"><b data-k="have"></b>' + btn('track', 'Open the train track', 'main') + '</p><div data-k="work"></div><form class="sc-line" data-k="dec" hidden>Now as a plain number: <span>' + inp('um', 'n', 'The size as a plain number') + ' <span data-k="tos"></span></span><button class="main">Check</button></form>') +
      step(5, 'Submit', btn('submit', 'Submit my answer', 'main') + '<p class="sc-final" data-k="final" role="status" hidden></p>') + '</div></div>';
  }

  /* ---------- the field of view ---------- */
  function place(t) { t.g.setAttribute('transform', 'translate(' + t.x + ' ' + t.y + ') rotate(' + t.r + ')'); }
  function addItem(x, y) {
    var c = S.cell, b = c.box || [0, 1], w = len() / (b[1] - b[0]), h = w * c.wh[1] / c.wh[0], g = el('g', { class: 'sc-item' }, $('items'));
    el('rect', { x: -Math.max(len(), 44) / 2, y: -Math.max(h * .7, 44) / 2, width: Math.max(len(), 44), height: Math.max(h * .7, 44), fill: 'transparent' }, g);
    var im = el('image', { x: -len() / 2 - b[0] * w, y: -h * (c.mid || .5), width: w, height: h }, g);
    im.setAttribute('href', 'cells/' + c.id + '.webp?v=2');
    var t = { g: g, x: x, y: y, r: 0 }; items.push(t); place(t);
    g.addEventListener('pointerdown', function (e) { grab(e, t); }); hold(g);
    return t;
  }
  function hold(g) { g.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false }); }   // a finger on a cell moves the cell, not the page
  function wipe() { items.forEach(function (t) { t.g.remove(); }); items = []; sel = null; }
  function pick(t) { sel = t; items.forEach(function (i) { i.g.classList.toggle('on', i === t); }); }
  function point(e) { var r = root.querySelector('.sc-view svg').getBoundingClientRect(); return [20 + (e.clientX - r.left) * 380 / r.width, 20 + (e.clientY - r.top) * 380 / r.height]; }
  function grab(e, t) {
    if (drag) return;
    e.preventDefault(); var p = point(e); drag = { t: t, dx: t.x - p[0], dy: t.y - p[1], id: e.pointerId };
    if (t.g.setPointerCapture) t.g.setPointerCapture(e.pointerId);
    if (t !== S.ruler) { pick(t); items.forEach(function (i) { if (i !== t && t.g.compareDocumentPosition(i.g) & 4) $('items').insertBefore(i.g, t.g); }); }   // on top; moving t itself would cancel the touch
    t.g.addEventListener('pointermove', move); t.g.addEventListener('pointerup', drop); t.g.addEventListener('pointercancel', drop);
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var p = point(e), t = drag.t; t.x = Math.max(-150, Math.min(570, p[0] + drag.dx)); t.y = Math.max(10, Math.min(410, p[1] + drag.dy)); place(t);
    if (t !== S.ruler) count();
  }
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var t = drag.t; drag = null;
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (n) { t.g.removeEventListener(n, n === 'pointermove' ? move : drop); });
    if (t === S.ruler) return;
    if (Math.abs(t.y - C) < 26) {                                               // it clicks onto the line, and against its neighbor or the edge
      t.y = C; var w = len(), near = 11, to = null, ends = [L0];
      items.forEach(function (i) { if (i !== t && i.y === C && flat(i)) ends.push(i.x + w / 2); });
      ends.forEach(function (x) { var d = Math.abs(t.x - w / 2 - x); if (d < near) { near = d; to = x + w / 2; } });
      items.forEach(function (i) { if (i !== t && i.y === C && flat(i)) { var d = Math.abs(t.x + w / 2 - (i.x - w / 2)); if (d < near) { near = d; to = i.x - w; } } });
      if (Math.abs(t.x + w / 2 - R0) < near) to = R0 - w / 2;
      if (to !== null) t.x = to;
      place(t);
    }
    count();
  }
  function flat(t) { return t.r % 180 === 0; }
  // N counts the part of each cell that is inside the field, on the diameter
  function count() {
    var w = len(), sum = 0, parts = [], off = 0;
    items.forEach(function (t) {
      if (Math.abs(t.y - C) >= 20) return;
      if (!flat(t)) { off++; return; }
      var a = Math.max(t.x - w / 2, L0), b = Math.min(t.x + w / 2, R0);
      if (b > a) { sum += (b - a) / w * (S.cell.chain || 1); parts.push([a, b]); }
    });
    parts.sort(function (a, b) { return a[0] - b[0]; });
    var cover = 0, over = 0, end = L0; parts.forEach(function (p) { if (p[0] < end) over += Math.min(p[1], end) - p[0]; if (p[1] > end) { cover += p[1] - Math.max(p[0], end); end = p[1]; } });
    S.full = cover / (2 * RAD); S.over = over / (2 * RAD); S.N = +sum.toFixed(2); S.off = off; S.ok = S.full >= .97 && S.over <= .03 && !off;
    $('n').textContent = S.N;
    $('nsay').textContent = S.ok ? '✓ The diameter is full.' : off ? 'Rotate it so it lies along the red line.' : S.over > .03 ? 'The cells overlap. Put them end to end.' : S.full < .01 ? 'Put cells on the red line, end to end.' : 'Keep going: ' + Math.round(S.full * 100) + '% of the diameter is full.';
    root.querySelector('.sc-n').classList.toggle('ok', S.ok);
    if (S.step >= 3 && S.used !== undefined && S.used !== S.N) { S.used = undefined; back3(); }   // the count changed: calculate again
  }
  function scatter() {
    wipe(); var n = Math.min(24, Math.max(1, Math.ceil(2 * RAD / len()) + (len() > 200 ? 0 : 1)));
    for (var i = 0; i < n; i++) addItem(C + (Math.random() - .5) * 150, i % 2 ? 60 + Math.random() * 95 : (S.lens.x === 4 ? 325 : 265) + Math.random() * (S.lens.x === 4 ? 30 : 95));
    count();
  }
  function fit() {
    var w = len(), n = Math.ceil(2 * RAD / w - .001);
    while (items.length > n) items.pop().g.remove();
    while (items.length < n) addItem(0, 0);
    items.forEach(function (t, i) { t.r = 0; t.y = C; t.x = L0 + w * (i + .5); place(t); });
    count();
  }
  // the mm ruler of Step 1, only at 4x: the other fields are too small for it
  function ruler() {
    var g = $('ruler'); g.innerHTML = ''; S.ruler = null; if (S.lens.x !== 4) return;
    var u = 2 * RAD / S.lens.real, r = el('g', { class: 'sc-item' }, g), i;
    el('rect', { x: 0, y: 0, width: 5 * u, height: 54, fill: '#eef1f3', opacity: .88 }, r);
    for (i = 0; i <= 50; i++) el('line', { x1: i / 10 * u, x2: i / 10 * u, y1: 0, y2: i % 10 ? i % 5 ? 10 : 17 : 26, stroke: '#000', 'stroke-width': i % 10 ? 1 : 2.4 }, r);
    el('line', { x1: 0, x2: 5 * u, y1: 0, y2: 0, stroke: '#000', 'stroke-width': 2 }, r);
    for (i = 0; i <= 5; i++) el('text', { x: i * u + (i ? 0 : 6), y: 43, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700 }, r).textContent = i;
    el('text', { x: 2.5 * u, y: 43, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700 }, r).textContent = 'mm';
    S.ruler = { g: r, x: L0, y: C + 40, r: 0 }; place(S.ruler);
    r.addEventListener('pointerdown', function (e) { if (S.ruler) grab(e, S.ruler); }); hold(r);
  }
  function fits(c, l) {
    var k = c.um * (c.chain || 1) / (l.real * 1000);
    return (c.id === 'hydra' && l.x !== 4) || k > 1.5 ? 'large' : k < .02 ? 'small' : '';
  }
  function setLens(x, quiet) {
    S.lens = LENS.find(function (l) { return l.x === x; });
    root.querySelectorAll('[data-lens]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.lens === x); });
    $('specs').innerHTML = 'Total magnification <b>' + 10 * x + 'x</b> · Field diameter <b>' + S.lens.fd + '\u00a0mm</b>';
    var bad = fits(S.cell, S.lens); S.bad = bad; wipe(); ruler();
    $('warn').hidden = !bad;
    $('warn').innerHTML = !bad ? '' : bad === 'large' ? '<b>🛑 ' + name() + ' is too large.</b> The field diameter is only ' + S.lens.fd + ' mm. Use a lower magnification.' : '<b>🤏 ' + name() + ' is too small.</b> The field diameter is ' + S.lens.fd + ' mm. Use a higher magnification.';
    ['fit', 'add', 'del', 'turn', 'clear'].forEach(function (k) { $(k).disabled = !!bad; });
    if (bad) count(); else scatter();
    if (S.step >= 3 && !quiet) { if (S.given) { S.mm = undefined; if (bad) { clear4(); go(4); say(4, 'Change the lens first. ' + $('warn').textContent); } else enter(4); } else back3(); }
  }

  /* ---------- the five steps ---------- */
  function say(n, t, ok) { var b = root.querySelector('[data-step="' + n + '"] .sc-say'); b.hidden = !t; b.className = 'sc-say ' + (ok ? 'yes' : 'no'); b.innerHTML = t || ''; }
  function go(n, focus) {
    S.step = n;
    root.querySelectorAll('.sc-step').forEach(function (b) {
      var k = +b.dataset.step; b.className = 'sc-step ' + (k === n ? 'now' : k < n && S.done[k] ? 'ok' : 'wait');
      b.querySelectorAll('input, button').forEach(function (e) { e.disabled = k !== n; });
    });
    root.classList.toggle('hid', n > 1);
    root.querySelectorAll('[data-part]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.part === n); b.classList.toggle('did', !!ever[b.dataset.part]); });
    if (focus) { var f = root.querySelector('.sc-step.now input:not([disabled]), .sc-step.now button'); if (f) f.focus({ preventScroll: true }); see(root.querySelector('.sc-step.now')); }
  }
  function finish(n) { S.done[n] = ever[n] = 1; }
  // open one part, empty, ready to work on
  function enter(n, focus) {
    if (n === 2) { $('top').value = $('bot').value = ''; say(2); }
    if (n === 3) back3();
    if (n === 4) {
      if (S.mm === undefined) give();
      clear4();
    }
    go(n, focus);
  }
  // Convert was opened before measuring: line the cells up and give the size in mm
  function give() {
    if (S.bad) setLens(LENS.filter(function (l) { return !fits(S.cell, l); }).pop().x, true);
    fit(); S.given = true; S.raw = S.lens.fd / S.N; S.mm = sig(S.raw);
  }
  function clear4() {
    var mm = S.mm === undefined ? '' : plain(S.mm) + ' mm';
    $('have').innerHTML = !mm ? '' : S.given ? S.cell.dim[0] + ' = ' + S.lens.fd + ' mm / ' + S.N + ' = ' + mm : S.cell.dim[0] + ' = ' + mm;
    $('toh').textContent = $('tos').textContent = TO[to].s; $('dec').hidden = true; $('work').innerHTML = ''; $('um').value = ''; $('final').hidden = true; say(4); say(5);
    units();
  }
  function units() { root.querySelectorAll('[data-to]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.to === to); b.classList.toggle('did', !!S.units[b.dataset.to]); }); }
  function converted() { S.units[to] = 1; finish(4); units(); }
  function jump(n) { part = n > 1 ? n : 0; enter(n, true); }
  function see(b) {
    if (!b) return; var nav = document.querySelector('.bios-nav'), head = (nav ? nav.getBoundingClientRect().height : 0) + 8, r = b.getBoundingClientRect();
    var by = r.top < head ? r.top - head : r.bottom > innerHeight - 10 ? Math.min(r.bottom - innerHeight + 10, r.top - head) : 0;
    if (by) window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function back3() { $('round').hidden = true; $('dec').hidden = true; $('work').innerHTML = ''; $('final').hidden = true; ['num', 'fd', 'sf', 'um'].forEach(function (k) { $(k).value = ''; }); say(3); say(4); say(5); S.used = S.mm = undefined; S.given = false; go(3); }
  function start(c, x) {
    S = { cell: c, step: 1, done: {}, units: {} }; $('cell').value = c.id; last = CELLS.indexOf(c);
    $('q').innerHTML = c.q; $('dim').textContent = c.dim; $('sym').textContent = $('sym2').textContent = c.dim[0];
    ['top', 'bot', 'fd', 'num', 'sf', 'um'].forEach(function (k) { $(k).value = ''; });
    [1, 2, 3, 4, 5].forEach(function (n) { say(n); }); $('round').hidden = $('dec').hidden = $('final').hidden = true; $('work').innerHTML = '';
    $('toh').textContent = TO[to].s; closeUp(c); setLens(x); enter(part || 1);
  }
  // the cell up close, with the part to measure marked
  function closeUp(c) {
    var w = c.wh[0], h = c.wh[1], b = c.box || [0, 1], v = c.chain ? 360 : w, a = b[0] * v, z = b[1] * v, u = v / 100;
    if (c.chain) { a = 120; z = 160; }
    $('close').innerHTML = '<svg style="--ar:' + ((v + 6 * u) / (h + 9 * u)).toFixed(3) + '" viewBox="' + [-3 * u, 0, v + 6 * u, h + 9 * u].join(' ') + '" role="img" aria-label="' + c.name + ' up close"><image href="cells/' + c.id + '.webp?v=2" width="' + w + '" height="' + h + '"/>' +
      '<path d="M' + a + ' ' + (h + u) + 'v' + 6 * u + 'M' + z + ' ' + (h + u) + 'v' + 6 * u + 'M' + a + ' ' + (h + 4 * u) + 'H' + z + '" stroke="#8a1c5a" stroke-width="' + 1.2 * u + '" fill="none"/></svg>' +
      '<figcaption>Close-up. The line marks the <span class="sc-chip a">' + c.dim + '</span></figcaption>';
  }
  var tries = 0;
  function formula() {
    var a = $('top').value.trim().toLowerCase(), b = $('bot').value.trim().toLowerCase();
    var up = /^f\.?d\.?$|field/.test(a) && !/number/.test(a), dn = /^(n|#)$|number|how many/.test(b);
    if (!a || !b) return say(2, 'Fill in the top and the bottom.');
    if (!up || !dn) { tries++; return say(2, tries > 1 ? 'Top: <b>FD</b> (Field Diameter). Bottom: <b>N</b> (Number that fit).' : !up ? '<b>Not yet.</b> Top: what distance is it across the whole circle?' : '<b>Not yet.</b> Bottom: what did you count along the diameter?'); }
    tries = 0; say(2, '<b>✓ ' + S.cell.dim[0] + ' = FD / N</b>', true); finish(2); enter(3, true);
  }
  function calc() {
    if (S.bad) return say(3, 'Change the lens first. ' + $('warn').textContent);
    if (!S.ok) return say(3, '<b>Fill the diameter first.</b> ' + $('nsay').textContent + ' Auto-Fit can do it.');
    var fd = val($('fd').value), n = val($('num').value);
    if (isNaN(fd) || isNaN(n)) return say(3, 'Type a number in both boxes.');
    if (Math.abs(fd - S.lens.fd) > 1e-9) return say(3, Math.abs(fd - S.lens.real) < .02 * S.lens.real ? '<b>Round it.</b> Use the number you memorized for the ' + S.lens.x + 'x lens.' : '<b>Check the field diameter</b> of the ' + S.lens.x + 'x lens. It is one of the Big Three.');
    if (Math.abs(n - S.N) > Math.max(S.N * .05, S.N < 2 ? .06 : .1)) return say(3, '<b>Check N.</b> Read it under the circle: N = ' + S.N + '.');
    S.used = S.N; S.raw = fd / n; S.mm = sig(S.raw); $('raw').textContent = plain(S.raw); $('round').hidden = false; say(3); $('sf').focus({ preventScroll: true }); see($('round').closest('.sc-step'));
  }
  function round3() {
    var v = val($('sf').value);
    if (isNaN(v)) return say(3, 'Type the rounded number.');
    if (Math.abs(v - S.mm) > S.mm * 1e-6) {
      // how many significant figures were typed, and is it a right rounding of the answer?
      var typed = $('sf').value.replace(/[^\d.]/g, ''), figs = typed.replace('.', '').replace(/^0+/, '').length, close = figs > 0 && figs < 16 && Math.abs(v - parseFloat(S.raw.toPrecision(figs))) <= S.raw * 1e-6, zero = S.raw < 1 && /^0\./.test(typed);
      return say(3, close ? '<b>Almost. ' + (zero ? 'Your 0. is right, and so is' : 'You have') + ' the number.</b> It has ' + figs + ' significant figure' + (figs === 1 ? '' : 's') + '. Write 3.'
        : '<b>Not yet.</b> ' + (S.raw < 1 ? 'Write the 0. first. Then keep every zero, and the first 3 digits after the zeros. Round the last one.' : 'Keep the first 3 digits. Round the last one.'));
    }
    say(3, '<b>✓ ' + S.cell.dim[0] + ' = ' + S.lens.fd + ' mm / ' + S.N + ' = ' + plain(S.mm) + ' mm</b>' + ([$('fd'), $('sf')].some(function (i) { return /^\s*\./.test(i.value); }) ? '<br>Place a zero before the decimal point: 0.5, not .5.' : ''), true); finish(3); enter(4, true);
  }
  function track() {
    if (S.mm === undefined) return say(4, 'Change the lens first. ' + $('warn').textContent);
    var v = plain(S.mm), u = to;
    OwnTrack.open({ v: v, from: 'mm', to: u, thing: S.cell.name.toLowerCase().indexOf('cell') > -1 ? S.cell.name.toLowerCase() : S.cell.name,
      done: function () { $('work').innerHTML = OwnTrack.picture(v, 'mm', u); if (TO[u].plain) { $('dec').hidden = false; $('um').disabled = false; $('um').value = OwnTrack.decimal(v, 'mm', u); } else converted(); },
      next: function () { return null; },
      closed: function () { if (!TO[u].plain && S.units[u] && $('work').innerHTML) { say(4, '<b>✓ ' + expo() + ' = ' + OwnTrack.decimal(plain(S.mm), 'mm', to) + ' ' + TO[to].s + '</b>', true); return go(5, true); } ($('dec').hidden ? $('track') : $('um')).focus({ preventScroll: true }); see($('dec').closest('.sc-step')); } });
  }
  function decimal() {
    var v = val($('um').value), um = S.mm * TO[to].f;
    if (isNaN(v)) return say(4, 'Type the number of ' + TO[to].plain + '.');
    if (Math.abs(v - um) > um * .01) return say(4, '<b>Not yet.</b> ' + TO[to].no);
    converted(); say(4, '<b>✓ ' + plain(um) + ' ' + TO[to].s + '</b>', true); go(5, true);
  }
  function expo() { var e = (S.mm * TO[to].f).toExponential(2).split('e'); return e[0] + ' × 10<sup>' + +e[1] + '</sup> ' + TO[to].s; }
  function submit() {
    var left = PARTS.filter(function (p) { return p[0] > 1 && !ever[p[0]]; }).map(function (p) { return p[1]; }), more = UN.filter(function (u) { return !S.units[u]; })[0];
    $('final').innerHTML = '<b>✓ ' + S.cell.dim + ' = ' + plain(S.mm) + ' mm = ' + expo() + (TO[to].plain ? ' = ' + plain(S.mm * TO[to].f) + ' ' + TO[to].s : '') + '.</b> A typical one is about ' + S.cell.um + ' µm.' +
      (left.length ? '<br>Before the Final Exam, do this once: <b>' + left.join(', ') + '</b>.' : '') +
      (more ? '<br><button type="button" data-more="' + more + '">Now convert it to ' + TO[more].s + '</button>' : '<br><b>✓ You converted it to all five units.</b>');
    $('final').hidden = false; S.done[5] = 1; go(6); var b = $('final').querySelector('[data-more]'); if (b) b.disabled = false, b.onclick = function () { to = more; enter(4, true); }; if (opt.done && !left.length) opt.done(S.cell.id);
  }
  function next() {
    var i; do { i = Math.floor(Math.random() * CELLS.length); } while (i === last);
    start(CELLS[i], LENS[Math.floor(Math.random() * 3)].x); see(root.querySelector('.sc-q'));
  }

  window.SizeCalc = {
    mount: function (box, o) {
      root = box; opt = o || {}; root.classList.add('sc'); root.innerHTML = html();
      $('new').onclick = next; $('fit').onclick = fit; $('clear').onclick = function () { wipe(); count(); };
      $('add').onclick = function () { pick(addItem(C + (Math.random() - .5) * 120, Math.random() < .5 ? 110 : 310)); count(); };
      $('del').onclick = function () { var t = sel || items[items.length - 1]; if (t) { t.g.remove(); items.splice(items.indexOf(t), 1); sel = null; count(); } };
      $('turn').onclick = function () { var t = sel || items[items.length - 1]; if (t) { pick(t); t.r = (t.r + 45) % 360; place(t); count(); } };
      root.querySelectorAll('[data-lens]').forEach(function (b) { b.onclick = function () { if (+b.dataset.lens !== S.lens.x) setLens(+b.dataset.lens); }; });
      $('know').onclick = function () { finish(1); enter(2, true); };
      $('peek').onclick = function () { go(1, true); };
      root.querySelectorAll('[data-part]').forEach(function (b) { b.onclick = function () { jump(+b.dataset.part); }; });
      root.querySelectorAll('[data-to]').forEach(function (b) { b.onclick = function () { to = b.dataset.to; if (S.mm === undefined) { units(); return track(); } enter(4); }; });
      $('cell').onchange = function () { var c = CELLS.find(function (c) { return c.id === $('cell').value; }), l = fits(c, S.lens) ? LENS.filter(function (l) { return !fits(c, l); }).pop() : S.lens; start(c, l.x); };
      $('track').onclick = track; $('submit').onclick = submit;
      var on = { 2: [formula], 3: [calc, round3], 4: [decimal] };
      Object.keys(on).forEach(function (n) { root.querySelectorAll('[data-step="' + n + '"] form').forEach(function (f, i) { f.onsubmit = function (e) { e.preventDefault(); if (S.step === +n) on[n][i](); }; }); });
      start(CELLS[0], 40);
    },
    start: function (id, x) { start(CELLS.find(function (c) { return c.id === id; }), x); },
    state: function () { return { cell: S.cell.id, lens: S.lens.x, N: S.N, ok: S.ok, step: S.step, mm: S.mm, bad: S.bad, items: items.length }; }
  };
})();

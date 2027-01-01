/* The same tool twice: LeafPin (Leaf Model) and StripPin (Chromatography: my own strip, six names written on the photo).
 * Lab 6 Leaf Model: my photo of the model. Take it, pin 12 structures on it, then a partner names the pins. LeafPin.make is a { type: 'model' } item, LeafPin.print its place on My Sheet.
 * Needs leafmap6.js (names and numbers) and shared/lab/photo.js (makes the photo small). Saved in S.v[id]: { p: the photo, or 'site' for the photo of this site, w, h, pins: { key: [x, y] in percent }, skip: [keys], no: [keys the partner doubted], best, paper } */
(function () {
'use strict';
function tool(K) {   // K: at { key: [name] }, id, site [photo, w, h], hint, both, sum, names (write the name, not a number), play, say {}
var AT = K.at, ALL = Object.keys(AT), SITE = K.site[0], T = K.say, HINT = K.hint, BOTH = K.both || {};
function no(k) { return ALL.indexOf(k) + 1; }
function name(k) { return AT[k][0]; }
function mix(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
// the names on the photo: never on top of each other, each with a line to its place
function tags(v) {
  if (!K.names) return ''; var g = 7.6 * v.w / v.h, l = pinnedOf(v).map(function (k) { var x = v.pins[k][0], r = x > 58; return { k: k, x: x, y: v.pins[k][1], t: v.pins[k][1], r: r, e: x + (r ? -9 : 9) }; }).sort(function (a, b) { return a.y - b.y || ALL.indexOf(a.k) - ALL.indexOf(b.k); }), n, i, d;
  for (n = 0; n < 80; n++) { for (i = 1; i < l.length; i++) { d = g - (l[i].t - l[i - 1].t); if (d > .01) { l[i].t += d / 2; l[i - 1].t -= d / 2; } } l.forEach(function (q, i) { q.t = Math.max(g * (i + .5), Math.min(100 - g * (l.length - i - .5), q.t)); }); }
  return '<svg class="lpn" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + l.map(function (q) { var p = 'M' + q.x + ' ' + q.y + 'L' + q.e + ' ' + q.t.toFixed(2); return '<path d="' + p + '" stroke="#fff" stroke-width="5"/><path d="' + p + '" stroke="#000" stroke-width="2"/>'; }).join('') + '</svg>' + l.map(function (q) { return '<b class="lpt2" style="' + (q.r ? 'right:' + (100 - q.e) : 'left:' + q.e) + '%;top:' + q.t.toFixed(2) + '%">' + name(q.k) + '</b>'; }).join('');
}
function pinnedOf(v) { return ALL.filter(function (k) { return v.pins[k]; }); }
function sum() { return K.sum ? K.sum(no) : ''; }
function src(v) { return v.p === 'site' ? SITE : v.p; }
function pin(k, v, cls, t) { return '<span class="pin ' + (cls || '') + (K.names ? ' nm' : '') + '" style="left:' + v.pins[k][0] + '%;top:' + v.pins[k][1] + '%">' + (t || (K.names ? '' : no(k))) + '</span>'; }
function safe(v) {   // what was saved can be old or damaged
  v = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; var p = v.pins && typeof v.pins === 'object' ? v.pins : {}, o = { p: v.p === 'site' || /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v.p || '') ? v.p : '', w: +v.w || K.site[1], h: +v.h || K.site[2], pins: {}, skip: [], no: [], best: v.best && +v.best[1] ? [+v.best[0] || 0, +v.best[1]] : null, paper: !!v.paper };
  ALL.forEach(function (k) { var a = p[k]; if (Array.isArray(a) && isFinite(a[0]) && isFinite(a[1])) o.pins[k] = [+a[0], +a[1]]; ['skip', 'no'].forEach(function (m) { if (Array.isArray(v[m]) && v[m].indexOf(k) > -1) o[m].push(k); }); }); return o;
}
function make(box, saved, b) {
  var v = safe(saved), id = K.id, img = null, turn = 0, aim = '', hint = false, past = [], game = null, say = '', cur = [50, 50], keys = false, phone = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function left() { return ALL.filter(function (k) { return !v.pins[k] && v.skip.indexOf(k) < 0; }); }
  function pinned() { return ALL.filter(function (k) { return v.pins[k]; }); }
  function keep() { past.push(JSON.stringify(v)); if (past.length > 30) past.shift(); }
  function save() { b.S().v[id] = JSON.parse(JSON.stringify(v)); b.changed(); }
  function now() { return aim || left()[0] || ''; }
  function btn(k, t, c) { return '<button type="button" data-lp="' + k + '"' + (c ? ' class="' + c + '"' : '') + '>' + t + '</button>'; }
  function draw() {
    var h = '', k = now(), side = '', top = '';
    if (!v.p) {
      h = '<div class="lp0"><p class="ask">' + T.start + '</p><div class="row">' + (phone ? btn('take', '📷 Take a photo', 'main') : '') + btn('pick', '🖼 ' + T.choose, phone ? '' : 'main') + btn('site', T.none) + btn('paper', v.paper ? '✓ I drew it on paper' : 'I drew it on paper') + '</div>' +
        '<p>' + T.how + (phone ? '' : ' Is the photo on your phone? <span class="bios-closed-only">Sign in there and open this page.</span><span class="bios-open-only">Open this page there. The photo stays on that device.</span>') + '</p>' + (v.paper ? '<p><b>Good.</b> ' + T.paper + '</p>' : '') + '<p class="lpsay" role="status">' + say + '</p></div>';
    } else if (game) {
      if (game.i < game.list.length) {
        k = game.list[game.i]; top = '<p class="lpq"><small>Pin ' + (game.i + 1) + ' of ' + game.list.length + '</small><b>What is at the ?</b></p>';
        side = '<div class="lpo">' + game.opts.map(function (x) { return '<button type="button" data-ans="' + x + '"' + (game.bad.indexOf(x) > -1 ? ' disabled' : '') + '>' + name(x) + '</button>'; }).join('') + '</div><p class="lpsay" role="status">' + say + '</p><div class="row">' + (game.bad.length ? btn('doubt', '✋ I disagree with this pin') : '') + btn('stop', 'Stop') + '</div>';
      } else {
        top = '<p class="lpq"><small>Done</small><b>' + game.ok + ' of ' + game.list.length + ' on the first try</b></p>';
        side = (v.no.length ? '<p><b>Talk about it:</b> ' + v.no.map(function (x) { return no(x) + ' ' + name(x); }).join(', ') + '. Look at the model together. Move the pin if it is wrong.</p>' : '<p>You agreed on every pin.</p>') + '<div class="row">' + btn('play', '↻ Play again', 'main') + btn('stop', 'Back to my pins') + '</div>';
      }
    } else {
      top = K.photo ? '<p class="lpq"><small>Saved</small><b>' + (v.p === 'site' ? 'Our photo' : 'My photo') + '</b></p><p>' + T.next + '</p>' : k ? '<p class="lpq"><small>' + (aim && v.pins[aim] ? 'Move the pin' : 'Find it on your photo, and tap it') + '</small><b><span class="pin">' + no(k) + '</span> ' + name(k) + '</b></p>' : '<p class="lpq"><small>All done</small><b>' + pinned().length + (K.names ? ' names on ' : ' pins on ') + (v.p === 'site' ? 'the' : 'my') + ' photo</b></p>';
      side = K.photo ? '' : (k ? '<div class="row">' + btn('hint', 'Hint') + (aim ? btn('stop', 'Cancel') : btn('skip', 'Skip it')) + '</div>' + (hint ? '<p class="lpsay">' + HINT[k] + '</p>' : '') : '<p>' + sum() + '</p>' + (K.play && pinned().length > 3 ? '<div class="row">' + btn('play', '▶ Play: my partner names my pins', 'main') + '</div>' + (v.best ? '<p>Best game: ' + v.best[0] + ' of ' + v.best[1] + '.</p>' : '<p>Hide the names and hand it over. No partner? Play it yourself.</p>') : '')) +
        '<details' + (k ? '' : ' open') + '><summary>All ' + ALL.length + '. Tap one to put it on or to move it.</summary><div class="lpl">' + ALL.map(function (x) { return '<button type="button" data-aim="' + x + '"' + (x === k ? ' aria-current="true"' : '') + '>' + (v.pins[x] ? '✓ ' : v.skip.indexOf(x) > -1 ? '– ' : '') + no(x) + ' ' + name(x) + (v.no.indexOf(x) > -1 ? ' ✋' : '') + '</button>'; }).join('') + '</div></details>';
      side += '<div class="row">' + (past.length ? btn('undo', '↶ Undo') : '') + (img && !pinned().length ? btn('turn', '↻ Turn the photo') : '') + btn('off', 'New photo') + '</div><p class="lpsay" role="status">' + say + '</p>';
    }
    if (v.p) h = '<div class="lp"><div class="lpt">' + top + '</div><div class="lpp" style="aspect-ratio:' + v.w + '/' + v.h + ';--r:' + v.w / v.h + '"' + (!game && k ? ' tabindex="0" role="application" aria-label="My photo. Tap the place, or use the arrow keys and Enter."' : '') + '><img src="' + src(v) + '" alt="' + T.alt + '" draggable="false">' +
      (game ? (game.i < game.list.length ? pin(game.list[game.i], v, 'ask', '?') : pinned().map(function (x) { return pin(x, v, v.no.indexOf(x) > -1 ? 'doubt' : ''); }).join('')) : pinned().map(function (x) { return pin(x, v, x === aim ? 'ask' : ''); }).join('') + tags(v) + (k && keys ? '<i class="lpx" style="left:' + cur[0] + '%;top:' + cur[1] + '%"></i>' : '')) + '</div><div class="lps">' + side + '</div></div>';
    box.innerHTML = h + '<input type="file" hidden data-in="take" capture="environment" aria-label="Take a photo"><input type="file" hidden data-in="pick" aria-label="Choose a photo">';
    box.querySelectorAll('input[type=file]').forEach(function (n) { LabPhoto.accept(n); n.onchange = function (e) { e.stopPropagation(); LabPhoto.open(n.files[0], function (t) { say = t; var s = box.querySelector('.lpsay[role]'); if (s) s.textContent = t; }, function (i) { img = i; turn = 0; keep(); shot(); say = ''; draw(); }); n.value = ''; }; });
  }
  function shot() { var r = LabPhoto.whole(img, turn); v.p = r.src; v.w = r.w; v.h = r.h; v.pins = {}; v.skip = []; v.no = []; v.best = null; v.paper = false; aim = ''; game = null; save(); }
  function place(x, y) {
    var k = now(); if (!k || game) return; keep(); v.pins[k] = [Math.round(Math.max(0, Math.min(100, x)) * 10) / 10, Math.round(Math.max(0, Math.min(100, y)) * 10) / 10];
    v.skip = v.skip.filter(function (z) { return z !== k; }); v.no = v.no.filter(function (z) { return z !== k; }); aim = ''; hint = false; say = ''; save(); draw();
  }
  function ask() {
    var k = game.list[game.i]; if (!k) { if (!v.best || game.ok / game.list.length >= v.best[0] / v.best[1]) v.best = [game.ok, game.list.length]; save(); return; }
    game.bad = []; game.opts = mix([k].concat(mix(ALL.filter(function (x) { return x !== k && (BOTH[k] || []).indexOf(x) < 0; })).slice(0, 2)));
  }
  box.onclick = function (e) {
    var t = e.target, a = t.closest('[data-aim]'), s = t.closest('[data-ans]'), p = t.closest('.lpp'), k = t.closest('[data-lp]'), foc = '';
    if (p && !game) { var r = p.getBoundingClientRect(); keys = false; return place((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }
    if (a) { aim = a.getAttribute('data-aim'); hint = false; say = ''; draw(); var tp = box.querySelector('.lpt'); if (tp.getBoundingClientRect().top < 60) tp.scrollIntoView({ block: 'center' }); return; }
    if (s) {
      var x = s.getAttribute('data-ans'), g = game.list[game.i];
      if (x === g) { if (!game.bad.length) game.ok++; say = '<b>Yes: ' + name(g) + '.</b> Next one:'; game.i++; ask(); if (game.i >= game.list.length) say = ''; } else { game.bad.push(x); say = 'The pin says something else. Look again. Still sure? Then disagree.'; }
      return draw();
    }
    if (!k) return; k = k.getAttribute('data-lp');
    if (k === 'take' || k === 'pick') return box.querySelector('[data-in="' + k + '"]').click();
    if (k === 'site') { keep(); v = safe({ p: 'site', w: K.site[1], h: K.site[2] }); img = null; say = ''; save(); }
    if (k === 'paper') { v.paper = !v.paper; save(); }
    if (k === 'hint') hint = !hint;
    if (k === 'skip') { keep(); v.skip.push(now()); hint = false; save(); }
    if (k === 'turn') { turn = (turn + 1) % 4; shot(); }
    if (k === 'off') { keep(); v = safe({}); img = null; aim = ''; say = 'Your old photo is gone.'; save(); }
    if (k === 'undo') { v = safe(JSON.parse(past.pop())); aim = ''; game = null; say = ''; save(); }
    if (k === 'play') { v.no = []; game = { list: mix(pinned()).slice(0, 6), i: 0, ok: 0 }; aim = ''; say = ''; ask(); foc = 1; }
    if (k === 'doubt') { v.no.push(game.list[game.i]); say = 'Noted. You two talk about it at the end.'; game.i++; ask(); if (game.i >= game.list.length) say = ''; save(); }
    if (k === 'stop') { game = null; aim = ''; say = ''; }
    draw(); if (foc && box.querySelector('.lpt').getBoundingClientRect().top < 60) box.querySelector('.lpt').scrollIntoView({ block: 'center' });
  };
  box.onkeydown = function (e) {
    if (!e.target.classList.contains('lpp') || game) return; var d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (d) { e.preventDefault(); keys = true; cur = [Math.max(0, Math.min(100, cur[0] + d[0])), Math.max(0, Math.min(100, cur[1] + d[1]))]; draw(); box.querySelector('.lpp').focus(); }
    else if (e.key === 'Enter') { e.preventDefault(); keys = true; place(cur[0], cur[1]); var p = box.querySelector('.lpp[tabindex]'); if (p) p.focus(); }
  };
  draw();
  return { data: function () { return JSON.parse(JSON.stringify(v)); }, check: function () { var n = left().length; if (v.paper && !v.p) return { ok: true }; if (!v.p) return { ok: false, say: 'Add a photo first, or tap “I drew it on paper”.' }; return n ? { ok: false, say: 'Put on or skip ' + (n === 1 ? 'one more name.' : n + ' more names.') } : { ok: true }; } };
}
function print(saved) {
  var v = safe(saved); if (!v.p) return '<p class="sh-a">' + (v.paper ? 'Drawn on paper.' : 'No photo yet.') + '</p>';
  return '<div class="lpp lpr" style="aspect-ratio:' + v.w + '/' + v.h + '"><img src="' + src(v) + '" alt="' + T.alt + ', with my labels">' + ALL.filter(function (k) { return v.pins[k]; }).map(function (k) { return pin(k, v); }).join('') + tags(v) + '</div>' + (K.names && ALL.every(function (k) { return v.pins[k]; }) ? '' : '<p>' + ALL.map(function (k) { return '<b>' + no(k) + '</b> ' + name(k) + (v.pins[k] ? '' : ' (not found yet)'); }).join(' &nbsp; ') + '</p>') + (K.sum ? '<p>' + sum() + '</p>' : '');
}
return { make: make, print: print };
}
document.head.insertAdjacentHTML('beforeend', '<style>.lpp{position:relative;width:100%;touch-action:manipulation;user-select:none;-webkit-user-select:none}.lb main .lpp img{display:block;width:100%;height:100%;border:0;border-radius:8px}.lpp[tabindex]{cursor:crosshair}.lpp[tabindex]:focus-visible{outline:4px solid #FFD100}' +
  '.pin{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;box-sizing:border-box;border:2px solid #000;border-radius:50%;background:#FFD100;color:#000;font:700 16px/1 "Segoe UI",Arial,sans-serif}.lpp .pin{position:absolute;margin:-14px 0 0 -14px;pointer-events:none;box-shadow:0 0 0 2px #fff}.lpp .pin.ask{width:36px;height:36px;margin:-18px 0 0 -18px;font-size:22px;background:#fff;border-width:3px}.lpp .pin.doubt{background:#fff}' +
  '.lpp .pin.nm{width:14px;height:14px;margin:-7px 0 0 -7px}.lpp .pin.nm.ask{width:20px;height:20px;margin:-10px 0 0 -10px}.lpp svg.lpn{position:absolute;inset:0;display:block;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0;border:0;background:none;pointer-events:none}.lpn path{vector-effect:non-scaling-stroke;fill:none}.lpt2{position:absolute;transform:translateY(-50%);padding:0 6px;border:2px solid #000;border-radius:6px;background:#FFD100;color:#000;font:700 14px/1.3 "Segoe UI",Arial,sans-serif;white-space:nowrap;pointer-events:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}.lpx{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border:3px solid #000;box-shadow:0 0 0 2px #FFD100;border-radius:50%;pointer-events:none}.lb main .lp{display:grid;gap:8px 18px}.lb main .lp p,.lb main .lp0 p{margin:0 0 6px}.lb main .lp .lpq{margin:0;padding:8px 12px;border:3px solid #FFD100;border-radius:10px;background:#fffbe6;color:#000}.lpq small{display:block;font-size:1rem}.lpq b{display:flex;gap:8px;align-items:center;font-size:1.3rem}' +
  '.lb main .lp button,.lb main .lp0 button{min-height:44px;margin:0;padding:4px 12px;border:2px solid var(--g,#00502f);border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:600}.lb main .lp button.main,.lb main .lp0 button.main{background:#FFD100;border-color:#000}.lb main .lp .row,.lb main .lp0 .row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.lpo{display:grid;gap:8px;margin:0 0 8px}.lb main .lpo button{text-align:left;font-size:1.1rem}.lb main .lpo button:disabled{opacity:.55;text-decoration:line-through}' +
  '.lpl{display:flex;flex-wrap:wrap;gap:6px;padding:6px 0}.lb main .lpl button{font-weight:400;padding:4px 9px}.lb main .lpl button[aria-current]{background:#fff7cc;border-color:#000}.lb main .lp summary{min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer}' +
  '@media(min-width:900px){.lb main .lp{grid-template-columns:auto minmax(320px,1fr);grid-template-rows:auto 1fr;align-items:start}.lp .lpp{grid-column:1;grid-row:1/span 2;width:min(56vw,calc((100vh - 330px)*var(--r)));min-width:240px}}.lb main .lpr{max-width:600px}' +
  '@media not (prefers-reduced-motion:reduce){.lpp .pin.ask{animation:lpb 1s ease-in-out infinite alternate}@keyframes lpb{to{transform:scale(1.25)}}}@media print{.pin{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style>');
if (window.LeafMap) window.LeafPin = tool({ at: LeafMap.AT, id: 'pins', site: ['../images/leaf-model.jpg', 643, 437], play: true,
 hint: { cuticle: 'The thin layer on the outside of the epidermis.', upper: 'The top layer of cells.', guard: 'Two cells with a gap between them.', pore: 'The opening between two guard cells.', palisade: 'Tall cells, side by side.', chloroplast: 'Small green dots inside the cells.', vein: 'The group of cells that holds the xylem and the phloem.', xylem: 'In the upper half of the vein.', phloem: 'In the lower half of the vein.', spongy: 'Irregular cells with space between them.', air: 'The gaps between the loose cells.', lower: 'The bottom layer of cells.' },
 // two names that can both be true for one pin are never offered together
 both: { vein: ['xylem', 'phloem'], xylem: ['vein'], phloem: ['vein'], chloroplast: ['palisade', 'spongy'], palisade: ['chloroplast'], spongy: ['chloroplast'] },
 sum: function (no) { return '<b>' + no('guard') + ' + ' + no('pore') + '</b> = a stoma. <b>' + no('palisade') + ' + ' + no('spongy') + '</b> = the mesophyll layers, made of parenchyma cells.'; },
 say: { start: '<b>1. Snap</b> the model. &nbsp;<b>2. Pin</b> 12 structures on your photo. &nbsp;<b>3. Play:</b> a partner names your pins.', choose: 'Choose a photo of the model', none: 'No camera? Use our photo', how: 'Stand in front of the cut side. Get the whole model in the picture.', paper: 'Label all 12 structures on your sketch. Then go on.', alt: 'My photo of the leaf model' } });
// the photo is taken once, at the end of Chromatography (StripPhoto), and labeled on Pigment Bands (StripPin.mine)
window.StripPhoto = tool({ at: {}, id: 'strip', site: ['../images/strip-photo.webp', 687, 566], photo: true, hint: {}, say: { start: '<b>Take a photo of your strip.</b> You label it on the next page, Pigment Bands.', next: 'You label it on the next page, Pigment Bands.', choose: 'Choose a photo of my strip', none: 'No camera or no strip? Use our photo', how: 'Put the strip on white paper. Get close. Keep the solvent front at the top.', paper: 'Keep your sketch. You label it on the next page.', alt: 'My photo of my paper strip' } });
window.StripPin = tool({ at: { front: ['solvent front'], carotene: ['carotene'], xanthophyll: ['xanthophyll'], chla: ['chlorophyll a'], chlb: ['chlorophyll b'], origin: ['origin'] }, id: 'strip', site: ['../images/strip-photo.webp', 687, 566], names: true,
 hint: { front: 'The pencil mark near the top. The solvent stopped there.', carotene: 'Orange or dark yellow. It moved the farthest.', xanthophyll: 'Light yellow.', chla: 'Bluish-green. It is just under the yellow.', chlb: 'Yellow-green. It moved the least.', origin: 'The pencil line at 1 cm. You put the extract there.' },
 say: { start: '<b>1. Snap</b> your strip. &nbsp;<b>2. Label</b> it: tap your photo, and the name goes there.', choose: 'Choose a photo of my strip', none: 'No camera or no strip? Use our photo', how: 'Put the strip on white paper. Get close. Keep the solvent front at the top.', paper: 'Write all 6 names on your sketch. Then go on.', alt: 'My photo of my paper strip' } });
StripPin.mine = function (box, saved, b) {
  var c = null; if (!saved || !saved.p && !saved.paper) try { c = JSON.parse(localStorage.getItem('lab6.chromatography.v1')).v.strip; } catch (e) {}
  return StripPin.make(box, c && (c.p || c.paper) ? c : saved, b);
};
})();

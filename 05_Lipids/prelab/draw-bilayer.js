/* "See how to draw it": the lipid bilayer drawn one step at a time, in the colors of the sketch pad. Closed until the student opens it.
 * Steps 1 to 5 are the sketch of lab manual p. 5-4 with its five labels; 6 to 9 are the other parts of the reference picture. */
(function () {
'use strict';
var K = '#000000', Y = '#B07800', V = '#6B4C9A', G = '#016836', R = '#A4243B';
var X = [], i; for (i = 0; i < 14; i++) X.push(60 + i * 40);
var GAP = [6, 7];   // room for the protein
function head(x, y) { return { d: 'M' + (x - 15) + ' ' + y + 'a15 14 0 1 1 30 0a15 14 0 1 1 -30 0', c: K, f: '#e4e4e4' }; }
function tails(x, y, s) { return [-6, 6].map(function (o) { return { d: 'M' + (x + o) + ' ' + (y + 14 * s) + 'q' + o * .8 + ' ' + 12 * s + ' 0 ' + 24 * s + 't0 ' + 24 * s, c: Y }; }); }
function lipid(x, up) { return up ? [head(x, 130)].concat(tails(x, 130, 1)) : [head(x, 262)].concat(tails(x, 262, -1)); }
function row(up, from) { return X.reduce(function (l, x, n) { return n < from || GAP.indexOf(n) > -1 ? l : l.concat(lipid(x, up)); }, []); }
function arrow(x, y, a, b) { var t = Math.atan2(b - y, a - x), p = function (o) { return (a - 13 * Math.cos(t + o)).toFixed(1) + ' ' + (b - 13 * Math.sin(t + o)).toFixed(1); }; return { d: 'M' + x + ' ' + y + 'L' + a + ' ' + b + 'M' + p(.5) + 'L' + a + ' ' + b + 'L' + p(-.5), c: K, w: 3 }; }
function sugar(x, y, dx) { return [0, 1, 2, 3].map(function (n) { var a = x + n * dx, b = y - n * 19; return { d: 'M' + (a - 8) + ' ' + b + 'a8 8 0 1 1 16 0a8 8 0 1 1 -16 0', c: G, f: '#cfe8d8' }; }); }
function wave(y, s) { var d = 'M20 ' + y; for (var n = 0; n < 10; n++) d += 'q15 ' + (n % 2 ? 16 : -16) * s + ' 30 0t30 0'; return { d: d, c: K, w: 3 }; }
var SIDES = [{ t: 'extracellular side', x: 632, y: 32, a: 'end' }, { t: 'cytoplasmic side', x: 632, y: 408, a: 'end' }];
var STEPS = [
 { n: 'One phospholipid', say: 'Draw one <b>oval</b> in black. This is the head. Draw <b>two lines</b> down in gold. These are the tails.', s: lipid(X[0], true) },
 { n: 'A row of them', say: 'Draw more, side by side. Leave a <b>gap</b> in the middle for a protein.', s: row(true, 1) },
 { n: 'The second row, upside down', say: 'Tails meet tails in the <b>middle</b>. Heads face the <b>water</b> on both sides.', s: row(false, 0) },
 { n: 'An integral protein', say: 'Fill the gap in purple. It goes <b>all the way through</b>.', s: [{ d: 'M322 104c34 -6 42 34 30 66c-8 24 12 42 8 76c-4 40 -30 48 -46 44c-32 -6 -40 -40 -30 -70c8 -24 -10 -42 -6 -72c4 -30 22 -42 44 -44z', c: V, f: '#e2daf0' }] },
 { n: 'Name the parts', say: 'Use <b>Arrow</b>. These are the five labels of lab manual p. 5-4.', s: [arrow(66, 70, 62, 112), arrow(80, 318, 80, 206), arrow(400, 318, 356, 272)],
   l: SIDES.concat([{ t: 'hydrophilic heads', x: 8, y: 60 }, { t: 'hydrophobic tails', x: 8, y: 344 }, { t: 'integral protein', x: 400, y: 344, a: 'middle', low: 1 }]) },
 { n: 'Extra: cholesterol', say: 'Draw it small and red, <b>between the tails</b>.', s: [{ d: 'M480 152l9 5v11l-9 5l-9 -5v-11zM480 173l9 5v10l-9 5l-9 -5v-10z', c: R, f: '#f6d5da', w: 3 }, arrow(480, 318, 480, 200)], l: SIDES.concat([{ t: 'cholesterol', x: 480, y: 344, a: 'middle' }]), own: 1 },
 { n: 'Extra: a peripheral protein', say: 'It sits <b>on the surface</b>. It does not go through.', s: [{ d: 'M142 296c-2 -22 26 -20 44 -20c22 0 44 0 40 22c-4 20 -26 22 -44 22c-20 0 -38 -4 -40 -24z', c: V, f: '#e2daf0' }, arrow(110, 342, 146, 312)], l: SIDES.concat([{ t: 'peripheral protein', x: 8, y: 366 }]), own: 1 },
 { n: 'Extra: carbohydrates', say: 'Draw green chains on the <b>extracellular side only</b>.', s: sugar(322, 92, 3).concat(sugar(140, 106, -4)).concat([arrow(76, 48, 116, 72)]), l: SIDES.concat([{ t: 'carbohydrates', x: 8, y: 32, w: 1 }]), own: 1 },
 { n: 'Extra: the cytoskeleton', say: 'Draw long wavy fibers on the <b>cytoplasmic side</b>. Now close this and draw it all from memory.', s: [wave(338, 1), wave(352, -1), arrow(120, 384, 140, 362)], l: SIDES.concat([{ t: 'cytoskeleton', x: 8, y: 410 }]), own: 1 }
];
var at = 0, speed = 1, timer = 0, open = false, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (x) { return box.querySelector(x); };
var css = document.createElement('style'); css.textContent =
 '.howto{border:3px solid #FFD100;border-radius:10px;padding:8px 10px;background:#fff;color:#000}.howto[hidden]{display:none}.howto svg{display:block;width:100%;height:auto;background:#fff;border:1px solid #bbb;border-radius:8px;margin:6px 0}.howto svg path{fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.howto text{font-family:"Segoe UI",system-ui,sans-serif;font-weight:700;fill:#000;stroke:#fff;stroke-width:6px;paint-order:stroke}' +
 '.howto .now{stroke-dasharray:1;stroke-dashoffset:1;fill-opacity:0;animation:howtoLine var(--t) ease-in-out var(--d) forwards,howtoFill .2s linear calc(var(--d) + var(--t)) forwards}.howto text.now{stroke-dasharray:none;opacity:0;fill-opacity:1;animation:howtoText .3s linear var(--d) forwards}@keyframes howtoLine{to{stroke-dashoffset:0}}@keyframes howtoFill{to{fill-opacity:1}}@keyframes howtoText{to{opacity:1}}' +
 '.howto p{margin:0;font-size:1rem;line-height:1.4}.howto .ht-row{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}.howto h3{margin:0;font-size:1.1rem;flex:1 1 auto}.phase-card .howto button,.phase-card #howtoOpen{padding:4px 12px;min-height:44px}.howto button[aria-disabled=true]{opacity:.45}.phase-card #howtoOpen{margin-left:8px!important}' +
 '@media(min-width:900px){#phase2.guiding{grid-template-rows:auto auto auto auto 1fr auto}#phase2.guiding>.howto{grid-area:3/2}#phase2.guiding>.canvas-container{grid-area:3/1/span 3/auto}#phase2.guiding>h3{grid-area:4/2}#phase2.guiding>#labels{grid-area:5/2}#phase2.guiding>.backrow{grid-row:6}}';
document.head.appendChild(css);
var seenAll = false, nudgeCss = document.createElement('link'); nudgeCss.rel = 'stylesheet'; nudgeCss.href = '/101Labs/shared/nudge.css'; document.head.appendChild(nudgeCss);
var card = document.getElementById('phase2'), btn = document.createElement('button'), box = document.createElement('section');
btn.type = 'button'; btn.id = 'howtoOpen'; btn.className = 'secondary'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'howto'); btn.textContent = 'See how to draw it';
box.id = 'howto'; box.className = 'howto'; box.hidden = true; box.setAttribute('aria-label', 'How to draw the lipid bilayer');
box.innerHTML = '<div class="ht-row"><h3></h3><b class="ht-n"></b></div><p class="ht-say" role="status"></p><svg viewBox="0 0 640 420" role="img"></svg><div class="ht-row"><button type="button" class="secondary ht-back">Back</button><button type="button" class="secondary ht-next">Next part</button><button type="button" class="secondary ht-play">Play all</button><button type="button" class="secondary ht-speed" aria-label="Speed 1 times. Tap to change">Speed 1×</button></div>';
card.querySelector('.phase-header + p').appendChild(btn); card.insertBefore(box, card.querySelector('.canvas-container'));
function size() {   // the words stay 16 px on the screen. A very small phone gets a taller picture, so they do not meet
  var w = $('svg').clientWidth, slim = w < 320; if (!w) return; $('svg').style.fontSize = Math.max(20, 16.5 * 640 / w) + 'px'; $('svg').setAttribute('viewBox', slim ? '0 -42 640 520' : '0 0 640 420');
  box.querySelectorAll('text').forEach(function (e) { var y = +e.dataset.y; e.setAttribute('y', !slim ? y : y < 40 ? y - 34 : y > 400 ? y + 58 : e.dataset.low ? y + 50 : y); });
}
function show(n, still) {
  at = Math.max(0, Math.min(STEPS.length - 1, n)); var st = STEPS[at], h = '', total = Math.min(3.2, .7 * st.s.length) / speed, t = total / st.s.length;
  STEPS.forEach(function (q, k) { if (k > at) return; q.s.forEach(function (p, j) {
    if (k < at && (k === 4 || (q.own && p.w === 3 && /M.*L.*M.*L/.test(p.d)))) return;   // arrows belong to their own step
    var on = k === at && !still && !calm; h += '<path pathLength="1" d="' + p.d + '" stroke="' + p.c + '"' + (p.f ? ' style="fill:' + p.f : ' style="') + (p.w ? ';stroke-width:' + p.w : '') + (on ? ';--t:' + t.toFixed(2) + 's;--d:' + (t * j).toFixed(2) + 's' : '') + '"' + (on ? ' class="now"' : '') + '/>'; }); });
  (st.l || []).forEach(function (q, j) { var on = !still && !calm; h += '<text x="' + q.x + '" y="' + q.y + '" data-y="' + q.y + '"' + (q.low ? ' data-low="1"' : '') + ' text-anchor="' + (q.a || 'start') + '"' + (on ? ' class="now" style="--d:' + (total * .6 + j * .25 / speed).toFixed(2) + 's"' : '') + '>' + q.t + '</text>'; });
  $('svg').innerHTML = h; $('svg').setAttribute('aria-label', st.n + '. ' + st.say.replace(/<[^>]+>/g, '')); $('h3').textContent = st.n; $('.ht-n').textContent = at + 1 + ' of ' + STEPS.length; $('.ht-say').innerHTML = st.say;
  $('.ht-back').setAttribute('aria-disabled', String(!at)); $('.ht-next').setAttribute('aria-disabled', String(at === STEPS.length - 1)); if (at === STEPS.length - 1) seenAll = true; $('.ht-next').classList.toggle('nudge', !seenAll); size(); return total;
}
function stop() { clearTimeout(timer); timer = 0; $('.ht-play').textContent = 'Play all'; }
function turn(n) { var s = show(n); if (at === STEPS.length - 1) return stop(); timer = setTimeout(function () { turn(at + 1); }, (s + 2.2 / speed) * 1000); }
$('.ht-back').onclick = function () { stop(); if (at) show(at - 1, true); };
$('.ht-next').onclick = function () { stop(); if (at < STEPS.length - 1) show(at + 1); };
$('.ht-play').onclick = function () { if (timer) return stop(); $('.ht-play').textContent = 'Stop'; turn(at === STEPS.length - 1 ? 0 : at); };
$('.ht-speed').onclick = function () { speed = speed === 4 ? 1 : speed * 2; $('.ht-speed').textContent = 'Speed ' + speed + '×'; $('.ht-speed').setAttribute('aria-label', 'Speed ' + speed + ' times. Tap to change'); };
btn.onclick = function () { open = !open; stop(); box.hidden = !open; card.classList.toggle('guiding', open); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close the drawing guide' : 'See how to draw it'; if (open) show(at); };
if (window.ResizeObserver) new ResizeObserver(size).observe(box);
})();

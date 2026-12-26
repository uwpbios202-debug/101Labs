/* Lab 7, How DNA Is Copied: the fork opens and the lagging strand is made, as one animation (Stephen, 12/26/2026: the fork must not disappear).
 * On Figure 16.13. The view rides with the fork: DNA feeds in from the left, finished pieces drift away to the right, and new empty strand shows next to the fork.
 * Lag7.make is a bench 'model' item. Lag7.play goes through it for the page's tests. */
(function () {
'use strict';
var PIC = '../images/fork-start.webp';
var WAY = 'M806 322C850 350 880 366 930 388C975 405 1015 420 1060 434C1110 448 1155 455 1215 460';   // along the lower old strand, from the fork
var PRIMER = 8, LEN = 32, STEP = 33;   // in hundredths of WAY
// each scene: ms, what it says when done, and the question before it
var SCENES = [
  { ms: 2600, say: 'Helicase unzips the DNA. The fork moves <b>left</b>. The lower old strand is <b>empty</b>, with no 3′ end. (The view moves along with the fork.)' },
  { ms: 1800, say: '<b>Primase</b> makes an RNA primer <b>next to the fork</b>.', q: 'The lower strand is empty. There is no 3′ end to start from.', acts: [['Add DNA at once', 'Make an RNA primer', 'Join the two strands'], 1], who: [['DNA polymerase III', 'DNA ligase', 'Primase'], 2] },
  { ms: 3200, say: '<b>DNA polymerase III</b> adds DNA to the primer. Look which way: <b>away from the fork</b>. This is piece 1.', q: 'Now there is a primer with a 3′ end.', acts: [['Add DNA at its 3′ end', 'Add DNA at its 5′ end', 'Take the primer out'], 0], who: [['DNA polymerase III', 'Helicase', 'Primase'], 0] },
  { ms: 3400, say: 'The fork opens more. Piece 1 is left behind. Next to the fork there is <b>new empty strand</b>.' },
  { ms: 3800, say: '<b>Piece 2</b> starts with a new primer at the fork and grows until it reaches piece 1.', q: 'Piece 1 points away from the fork. The strand next to the fork is empty.', acts: [['Piece 1 grows toward the fork', 'A new primer starts a new piece at the fork', 'The fork closes'], 1], who: [['DNA ligase', 'Primase', 'DNA polymerase I'], 1] },
  { ms: 5600, say: 'Open, prime, build, <b>again and again</b>. So this strand is made in pieces: <b>Okazaki fragments</b>. They are not joined yet.' }];
document.head.insertAdjacentHTML('beforeend', '<style>.lg svg{display:block;width:100%;height:auto;max-height:62vh;background:#fff}.lg text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700}.lb main .lg .say,.lb main .lg .row{margin:6px 0}</style>');
function ball(id, col, words) { return '<g id="' + id + '" display="none"><circle r="30" fill="' + col + '" fill-opacity=".92" stroke="#fff" stroke-width="5"/><text y="12" font-size="34" text-anchor="middle" fill="#fff">' + words + '</text></g>'; }
function chip(x, y, w, words, fill, ink, more) { return '<g ' + (more || '') + ' transform="translate(' + x + ' ' + y + ')"><rect x="' + (-w / 2) + '" y="-30" width="' + w + '" height="52" rx="12" fill="' + fill + '" stroke="#000" stroke-width="2"/><text y="8" font-size="32" text-anchor="middle" fill="' + ink + '">' + words + '</text></g>'; }
function seg(id, col) { return '<path id="' + id + '" d="' + WAY + '" pathLength="100" fill="none" stroke="' + col + '" stroke-width="20" stroke-dasharray="0 200"/>'; }
function art(n) {
  var c = 'lgc' + n;
  return '<svg viewBox="450 130 800 420" role="img" aria-label="A replication fork. The lower new strand is made in short pieces that grow away from the fork">' +
    '<clipPath id="' + c + 'a"><path d="M430 130H1250V300H785V270H690V130ZM430 130H1250V550H430Z"/></clipPath><image href="' + PIC + '" width="1402" height="530"/>' +
    '<clipPath id="' + c + '"><rect x="440" y="244" width="160" height="96"/></clipPath><g clip-path="url(#' + c + ')"><rect x="440" y="244" width="160" height="96" fill="#fff"/><image id="lgFeed" href="' + PIC + '" width="1402" height="530"/></g>' +
    '<path d="M700 0H1250V300H785V268H700Z" fill="#fff" fill-opacity=".84"/>' +
    seg('p1d', '#8fb4d3') + seg('p1r', '#e2512c') + seg('p2d', '#8fb4d3') + seg('p2r', '#e2512c') + seg('p3d', '#8fb4d3') + seg('p3r', '#e2512c') +
    ball('lgPr', '#e6399b', 'P') + ball('lgP3', '#f0644b', 'III') +
    chip(575, 190, 200, '← fork opens', '#FFD100', '#000') + '<path d="M640 214L735 278" stroke="#000" stroke-width="4" fill="none"/>' +
    chip(640, 450, 170, 'helicase', '#4caf50', '#000') + '<path d="M660 418L690 372" stroke="#000" stroke-width="4" fill="none"/>' +
    chip(0, 0, 56, '1', '#d3e3f1', '#000', 'id="l1" display="none"') + chip(0, 0, 56, '2', '#d3e3f1', '#000', 'id="l2" display="none"') + chip(0, 0, 56, '3', '#d3e3f1', '#000', 'id="l3" display="none"') + '</svg>';
}
// where the three pieces are: [start along WAY, how long is built], for scene k at part t (0 to 1)
function state(k, t) {
  var p = [null, null, null], who = '', feed = false, one = function (x) { return Math.max(0, Math.min(1, x)); };
  if (k === 0) feed = t < 1;
  if (k === 1) { p[0] = [1, PRIMER * one(t / .8)]; who = 'pr'; }
  if (k === 2) { p[0] = [1, PRIMER + (LEN - PRIMER) * t]; who = 'p3'; }
  if (k === 3) { p[0] = [1 + STEP * t, LEN]; feed = t < 1; }
  if (k === 4) { p[0] = [1 + STEP, LEN]; p[1] = [1, t < .3 ? PRIMER * one(t / .25) : PRIMER + (LEN - PRIMER) * one((t - .3) / .7)]; who = t < .3 ? 'pr' : 'p3'; }
  if (k === 5) {
    var s = one(t / .4); p[0] = [1 + STEP + STEP * s, LEN]; p[1] = [1 + STEP * s, LEN]; feed = t < .4;
    if (t > .4) { p[2] = [1, t < .6 ? PRIMER * one((t - .4) / .18) : PRIMER + (LEN - PRIMER) * one((t - .6) / .4)]; who = t < .6 ? 'pr' : 'p3'; }
  }
  return { p: p, who: who, feed: feed };
}
function paint(box, k, t) {
  var st = state(k, t), way = box.querySelector('#p1d'); if (!way) return;
  var total = way.getTotalLength(), at = function (s) { return way.getPointAtLength(total * Math.min(100, s) / 100); };
  function dash(id, from, len) { var e = box.querySelector('#' + id); e.setAttribute('stroke-dasharray', len > 0 ? '0 ' + from + ' ' + len + ' 200' : '0 200'); }
  var tip = null;
  st.p.forEach(function (p, i) {
    var n = i + 1, l = box.querySelector('#l' + n);
    if (!p) { dash('p' + n + 'r', 0, 0); dash('p' + n + 'd', 0, 0); l.setAttribute('display', 'none'); return; }
    var r = Math.min(PRIMER, p[1]), d = p[1] - r;
    dash('p' + n + 'r', p[0], r); dash('p' + n + 'd', p[0] + PRIMER, d);
    if (p[1] > PRIMER + 6) { var m = at(p[0] + p[1] / 2); l.setAttribute('display', ''); l.setAttribute('transform', 'translate(' + Math.min(1215, m.x + 14) + ' ' + (m.y - 50) + ')'); } else l.setAttribute('display', 'none');
    var newest = i === 0 ? !st.p[1] : i === 1 ? !st.p[2] : true; if (newest) tip = at(p[0] + p[1]);
  });
  ['pr', 'p3'].forEach(function (w) { var e = box.querySelector('#lg' + (w === 'pr' ? 'Pr' : 'P3')); if (st.who === w && tip) { e.setAttribute('display', ''); e.setAttribute('transform', 'translate(' + (tip.x + 6) + ' ' + (tip.y - 58) + ')'); } else e.setAttribute('display', 'none'); });
  box.querySelector('#lgFeed').setAttribute('transform', 'translate(' + (st.feed ? (t * SCENES[k].ms / 700 % 1) * 42 : 0) + ' 0)');   // one pair of bases at a time
}
var serial = 0;
function make(box, saved, b) {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, n = ++serial;
  var k = Math.max(0, Math.min(SCENES.length - 1, +(saved && saved.k) || 0)), far = Math.max(k, Math.min(SCENES.length - 1, +(saved && saved.far) || 0)), seen = !!(saved && saved.seen);
  var t = seen || k ? 1 : 0, part = 0, ask = -1, note = '', frame = 0, running = false;
  function keep() { if (b && b.S && b.S()) { b.S().v.lagfork = { k: k, far: far, seen: seen }; b.save(); } }
  function stop() { cancelAnimationFrame(frame); running = false; }
  function ui() {
    var s = SCENES[k], A = ask > -1 && SCENES[ask], top;
    if (A) top = '<p class="say msg" role="status">' + (part ? '<b>✓ ' + A.acts[0][A.acts[1]] + '.</b><br>' + A.q + '<br><b>Which protein does it?</b>' : '<b>What has to happen?</b> ' + A.q) + '</p><div class="row">' + (part ? A.who : A.acts)[0].map(function (x, i) { return '<button type="button" class="opt" data-lg="' + (part ? 'w' : 'a') + i + '">' + x + '</button>'; }).join('') + '</div>' + (note ? '<p class="msg bad" role="status">' + note + '</p>' : '');
    else top = '<p class="say msg" role="status"><b>' + (k + 1) + ' of ' + SCENES.length + '.</b> ' + (t < 1 && !running ? (k || t ? 'Paused.' : 'The lower old strand. Press Play. The view moves along with the fork, so the DNA feeds in from the left.') : s.say) + '</p>';
    box.querySelector('.lg-top').innerHTML = top;
    var last = k === SCENES.length - 1;
    box.querySelector('.lg-row').innerHTML = '<button type="button" class="go" data-lg="go"' + (A || (last && t >= 1 && !running) ? ' disabled' : '') + '>' + (running ? '⏸ Pause' : t < 1 ? '▶ Play' : 'Next part →') + '</button><button type="button" data-lg="back"' + (k || A ? '' : ' disabled') + '>← One back</button><button type="button" data-lg="again"' + (A ? ' disabled' : '') + '>↻ Play again</button>';
  }
  function run() {
    stop(); if (still) { t = 1; done(); return; }
    var from = performance.now() - t * SCENES[k].ms; running = true; ui();
    (function tick(now) { if (!document.contains(box)) return stop(); t = Math.min(1, Math.max(0, ((now || performance.now()) - from) / SCENES[k].ms)); paint(box, k, t); if (t < 1) frame = requestAnimationFrame(tick); else done(); })();
  }
  function done() { running = false; t = 1; paint(box, k, 1); if (k === SCENES.length - 1 && !seen) { seen = true; } keep(); ui(); }
  function next() { var to = k + 1; if (to >= SCENES.length) return; if (to > far && SCENES[to].q) { ask = to; part = 0; note = ''; ui(); } else { k = to; far = Math.max(far, k); t = 0; paint(box, k, 0); keep(); run(); } }
  box.innerHTML = '<div class="lg"><div class="lg-top"></div><div class="row lg-row"></div>' + art(n) + '</div>';
  box.addEventListener('click', function (e) {
    var g = e.target.closest('[data-lg]'); if (!g || g.disabled) return; var c = g.getAttribute('data-lg'), A = ask > -1 && SCENES[ask];
    if (c === 'go') { if (running) { stop(); ui(); } else if (t < 1) run(); else next(); }
    else if (c === 'again') { t = 0; run(); }
    else if (c === 'back') { stop(); note = ''; if (A) ask = -1; else if (k) k--; t = 1; paint(box, k, 1); keep(); ui(); }
    else if (A) {
      if (+c.slice(1) !== (part ? A.who : A.acts)[1]) note = part ? 'Not yet. Which protein has that job?' : 'Not yet. Read the problem again.';
      else if (!part) { part = 1; note = ''; }
      else { k = ask; far = Math.max(far, k); ask = -1; note = ''; t = 0; paint(box, k, 0); keep(); run(); }
      if (ask > -1) ui();
    }
    var f = box.querySelector('.lg [data-lg]:not([disabled])'); if (f) f.focus({ preventScroll: true });
  });
  box.querySelector('.lg').__finish = function () { stop(); ask = -1; k = far = SCENES.length - 1; t = 1; seen = true; paint(box, k, 1); keep(); ui(); };
  paint(box, k, t); ui();
  return { data: function () { return { k: k, far: far, seen: seen }; }, check: function () { return seen ? { ok: true } : { ok: false, say: 'Watch all six parts first.' }; } };
}
// for the page's tests: straight to the finished state
function play(box) { var e = box.querySelector('.lg'); if (e) e.__finish(); }
window.Lag7 = { make: make, play: play };
})();

/* The drawing that follows the narration, like figure-tour.js. The molecules, words and drawings come from draw-molecules.js; the times from draw-cues.js (written by the narration tool).
 * An atom comes in when the voice says "enters", a line when it says "draw", and the words being spoken are marked. After each molecule the voice waits while the student draws. */
(function () {
'use strict';
var D = window.DrawMolecules, CUES = window.DRAW_CUES, MOLS = D.mols, LAST = D.clips.length, $ = function (id) { return document.getElementById(id); };
var box = $('tour'), stage = $('tourStage'), audio = $('drawAudio'), shown = null, held = -1, reveal = -1, at = -1;
// every cue: t start, s starts of the sentences, w the sentences, m molecule, b beat (below 0 = the rule, r = which line of it), own = the student draws
var mol = 0, R = D.rules.length, L = CUES.map(function (c) {
  var o = { t: c[1][0], s: c[1], w: D.clips[c[0] - 1].match(/[^.?!]+[.?!]/g), n: c[0], m: mol, b: -1 };
  if (c[0] === LAST) { o.own = true; o.b = MOLS[mol].beats.length; mol++; }
  else if (c[0] <= R) { o.r = c[0] - 1; o.b = o.r - R; }
  else { o.b = c[0] - MOLS[mol].first; o.x = MOLS[mol].beats[o.b]; o.enter = find(o.w, /enters/); o.line = find(o.w, /\bdraw (the|one|a) /i); }
  return o;
});
function find(w, r) { for (var i = 0; i < w.length; i++) if (r.test(w[i])) return i; return 0; }
function clock(t) { var s = Math.floor(t % 60); return Math.floor(t / 60) + ':' + (s < 10 ? '0' : '') + s; }
function go(t) { held = -1; reveal = -1; audio.currentTime = t + .03; audio.play().catch(function () {}); }

// the jump buttons: the rule, then for each molecule its start, the hydrogens and the count
var AREAS = [[L[0].t, 'The rule']];
MOLS.forEach(function (M, m) {
  var l = L.filter(function (c) { return c.m === m && c.x; }), h = l.filter(function (c) { return c.x[0] === 4; })[0], k = l.filter(function (c) { return c.x[0] === 5; })[0];
  AREAS.push([l[0].t, M.f]); if (m < 3) AREAS.push([h.t, M.f + ' hydrogens']); AREAS.push([k.t, M.f + ' count']);
});
var areas = AREAS.map(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = clock(a[0]) + ' ' + a[1]; b.onclick = function () { go(a[0]); }; $('tourAreas').appendChild(b); return b; });
function markArea(t) {
  var i = 0; AREAS.forEach(function (a, n) { if (a[0] <= t) i = n; }); if (i === at) return; at = i;
  areas.forEach(function (b, n) { b.setAttribute('aria-current', n === i); });
  var row = $('tourAreas'); row.scrollLeft = areas[i].offsetLeft - (row.clientWidth - areas[i].offsetWidth) / 2;
}

function draw() {
  if (!box.open) return;
  var t = audio.currentTime + .05, i = 0, k = 0; markArea(t);
  L.forEach(function (c, n) { if (c.t <= t) i = n; });
  var c = L[i]; c.s.forEach(function (x, n) { if (x <= t) k = n; });
  // the voice waits here while the student draws
  if (c.own && held !== i && !audio.paused && t > (L[i + 1] ? L[i + 1].t : audio.duration) - 1.2) { held = i; audio.pause(); }
  var key = [i, k, reveal === i, held === i].join(); if (key === shown) return; shown = key;
  var M = MOLS[c.m], step = c.own ? 8 : c.x ? c.x[0] : 0, ask = c.x && c.x[3], pic, end = L[i + 1];
  if (c.b < 0) {   // "One." = one bond on the ball; the atom before leaves with its bonds in the first sentence
    var count = c.w.slice(0, k + 1).filter(function (x) { return /^\s*(One|Two|Three|Four)\.$/.test(x); }).length, now = /^\s*(One|Two|Three|Four)\.$/.test(c.w[k]);
    pic = D.rule(c.r, count, now, k === 0 && c.r > 0 && D.rules[c.r - 1][1]);
  }
  else if (c.own) pic = reveal === i ? D.picture(M, M.beats.length) + '<div class="dm-go dt-show">' + next() + '</div>' : '<div class="dm-hide"><b>' + M.f + '</b><div class="dt-go"><button type="button" class="go" id="dtShow">Show me</button>' + next() + '</div></div>';
  else { var came = !c.x[2].a || k >= c.enter, n = came ? c.b : c.b - 1; 
    var w = find(c.w, /Write the numbers/), nums = /Write the numbers/.test(c.w[w]) ? c.w.slice(w, k + 1).filter(function (x) { return /^\s*(Two|Three)\.$/.test(x); }).length : undefined;   // one number for each number spoken
    pic = D.picture(M, n, !!ask, came && c.x[2].b && k < c.line, nums) + D.tray(M, n);
  }
  function next() { return '<button type="button" id="dtNext">' + (end ? 'Go on ▶ ' + MOLS[c.m + 1].f : 'Close') + '</button>'; }
  stage.innerHTML = '<div class="dm run"><div class="dt-top"><h2>' + (c.b < 0 ? 'The rule' : M.f + ' · ' + M.kind) + '</h2><p class="dm-rule"><b>Bonds:</b> ' + ['H', 'O', 'N', 'C'].map(function (s) { return '<span>' + D.ball(s) + ' <b>' + D.need[s] + '</b></span>'; }).join('') + '</p></div>' +
    '<ol class="dm-steps">' + D.steps.map(function (x, n) { return '<li class="' + (n + 1 === step ? 'now' : n + 1 < step ? 'past' : '') + '"><b>' + (n + 1) + '</b><span>' + x + '</span></li>'; }).join('') + '</ol>' +
    '<div class="dm-two"><div class="dm-pic">' + pic + '</div><div class="dm-words"><p class="dm-say dt-say">' + c.w.map(function (x, n) { return '<span class="' + (n === k ? 'now' : '') + '">' + D.shown(x.trim()) + '</span>'; }).join(' ') + '</p>' +
    (ask && k === c.w.length - 1 ? '<p class="dt-think">Count, and say it before the voice does: ' + ask.o.join(' or ').replace(/ or (?=.* or )/, ', ') + '?</p>' : '') + (reveal === i ? '<p class="dt-think">Compare. The same atoms? The same lines?</p>' : held === i ? '<p class="dt-think">The voice is waiting for you. Draw, then tap Show me.</p>' : '') + '</div></div></div>';
  if (window.DRAW_DRAFT) { $('draft').hidden = false; $('draft').textContent = 'Draft voice · Part ' + c.n + ' of ' + LAST; }
  if ($('dtShow')) $('dtShow').onclick = function () { reveal = held = i; audio.pause(); shown = null; draw(); };
  if ($('dtNext')) $('dtNext').onclick = function () { if (end) go(end.t); else box.close(); };
}
$('wall').innerHTML = MOLS.map(function (M, m) { return '<button type="button" data-m="' + m + '"><b>' + M.f + '</b><span>' + M.atoms.map(function (a) { return a[0]; }).sort().map(D.ball).join('') + '</span><small>' + M.kind + '</small></button>'; }).join('');
[].forEach.call($('wall').children, function (b) { b.onclick = function () { open(L.filter(function (c) { return c.m === +b.dataset.m && c.b === 0; })[0].t); }; });
function open(t) { box.showModal(); shown = null; at = -1; draw(); if (typeof t === 'number') go(t); else audio.play().catch(function () {}); }
$('tourOpen').onclick = function () { open(); }; $('tourClose').onclick = function () { box.close(); };
box.addEventListener('close', function () { audio.pause(); });
function minutes() { if (audio.duration) $('mins').textContent = Math.round(audio.duration / 60); }
audio.addEventListener('loadedmetadata', minutes); minutes();
var clockwork = 0;   // timeupdate comes only 4 times a second: too late for "draw the line"
audio.addEventListener('play', function () { clearInterval(clockwork); clockwork = setInterval(draw, 80); });
audio.addEventListener('pause', function () { clearInterval(clockwork); draw(); });
audio.addEventListener('seeked', function () { var i = 0, t = audio.currentTime + .05; L.forEach(function (c, n) { if (c.t <= t) i = n; }); if (i !== held) held = reveal = -1; draw(); });
window.DrawTour = { cues: L, areas: AREAS };   // for the test
})();

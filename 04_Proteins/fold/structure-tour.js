// Magnified pictures that follow the narration (media/structure.mp3). Same idea as Lab 3 figure-tour.js, with several pictures.
// Times and areas: structure-cues.js, written by the narration tool. A new recording = run the tool again.
(function () {
  'use strict';
  var CUES = window.STRUCTURE_CUES, AREAS = window.STRUCTURE_AREAS;
  // picture: [width, height, [file, x, y, width, height] ...]
  var PICS = {
    spread: [2075, 1080, ['primary', 0, 0, 655, 1080], ['levels', 673, 232, 1402, 616]],
    primary: [655, 1080, ['primary', 0, 0, 655, 1080]],
    start: [805, 587, ['primary-start', 0, 0, 805, 587]],
    secondary: [972, 1080, ['secondary', 0, 0, 972, 1080]],
    levels: [1402, 616, ['levels', 0, 0, 1402, 616]],
    tertiary: [956, 905, ['tertiary', 0, 0, 956, 905]],
    bonds: [1402, 859, ['bonds', 0, 0, 1402, 859]],
    quaternary: [789, 900, ['quaternary', 0, 0, 789, 900]],
    hemoglobin: [1157, 1060, ['hemoglobin', 0, 0, 1157, 1060]]
  };
  // on a phone the two textbook pages stand one above the other, so they can be read
  var tall = Math.min(innerWidth, screen.width) < 600, K = 655 / 1402;
  if (tall) PICS.spread = [655, 1376, ['primary', 0, 0, 655, 1080], ['levels', 0, 1088, 655, 288]];
  var $ = function (id) { return document.getElementById(id); };
  var box = $('tour'), stage = $('tourStage'), audio = $('figureAudio'), whole = $('tourWhole');
  var follow = true, shown = null, on = null, at = -1;

  Object.keys(PICS).forEach(function (k) {
    var p = PICS[k], d = document.createElement('div');
    d.className = 'pic'; d.style.width = p[0] + 'px'; d.style.height = p[1] + 'px';
    p.slice(2).forEach(function (f) {
      var i = document.createElement('img');
      i.alt = ''; i.dataset.src = 'images/' + f[0] + '.jpg';
      i.style.cssText = 'left:' + f[1] + 'px;top:' + f[2] + 'px;width:' + f[3] + 'px;height:' + f[4] + 'px';
      d.appendChild(i);
    });
    stage.appendChild(d); p.el = d; p.marks = [];
  });

  function go(t) { audio.currentTime = t + 0.05; audio.play().catch(function () {}); }
  var areas = AREAS.map(function (a) {
    var b = document.createElement('button'), s = Math.floor(a[0] % 60);
    b.type = 'button';
    b.textContent = Math.floor(a[0] / 60) + ':' + (s < 10 ? '0' : '') + s + ' ' + a[1];
    b.addEventListener('click', function () { go(a[0]); });
    $('tourAreas').appendChild(b);
    return b;
  });
  function markArea() {
    var i = 0;
    AREAS.forEach(function (a, n) { if (a[0] <= audio.currentTime) i = n; });
    if (i === at) return;
    at = i;
    areas.forEach(function (b, n) { b.setAttribute('aria-current', n === i); });
    var row = $('tourAreas');   // keep the current one in sight where the row swipes (phones)
    row.scrollLeft = areas[i].offsetLeft - (row.clientWidth - areas[i].offsetWidth) / 2;
  }

  function draw() {
    if (!box.open) return;
    markArea();
    var cue = CUES[0];
    CUES.forEach(function (c) { if (c[0] <= audio.currentTime) cue = c; });
    var key = CUES.indexOf(cue) + ':' + follow + ':' + stage.clientWidth + 'x' + stage.clientHeight;
    if (key === shown) return;
    shown = key;
    var p = PICS[cue[1]], W = p[0], H = p[1], r = follow && cue[2] || [0, 0, W, H], sw = stage.clientWidth, sh = stage.clientHeight;
    var s = Math.min(sw / r[2], sh / r[3], Math.max(1.8, sw / W));
    // centre the part, but never pull the picture's edge into the window
    var place = function (view, size, mid) { return size * s <= view ? (view - size * s) / 2 : Math.min(0, Math.max(view - size * s, view / 2 - mid * s)); };
    var move = 'translate(' + place(sw, W, r[0] + r[2] / 2) + 'px,' + place(sh, H, r[1] + r[3] / 2) + 'px) scale(' + s + ')';
    if (on !== p) {   // another picture: it appears in place, only the same picture glides
      if (on) on.el.classList.remove('on');
      p.el.style.transform = move; void p.el.offsetWidth; p.el.classList.add('on'); on = p;
    } else p.el.style.transform = move;
    mark(p, cue[3] || [], 4 / s);
  }

  // marks: [x,y,w,h] a box (a square is a ring), [x,y,w,h,'2'] with a number on top, {p: points, s: seconds} a line that is traced
  function mark(p, list, line) {
    var glide = list.length === 1 && p.marks.length === 1 && !list[0].p && !p.marks[0].p;   // one box to the next: it moves
    if (!glide) { p.marks.forEach(function (m) { m.el.remove(); }); p.marks = []; }
    list.forEach(function (m, n) {
      if (tall && p === PICS.spread && !m.p && m[0] >= 673) m = [(m[0] - 673) * K, 1088 + (m[1] - 232) * K, m[2] * K, m[3] * K];
      if (m.p) { p.marks.push({ p: true, el: trace(p, m, line) }); return; }
      var e = glide ? p.marks[0].el : document.createElement('div');
      e.className = 'mark' + (m[2] === m[3] ? ' ring' : '');
      var small = m[2] < 110, bw = small ? 1.5 * line : line;   // small things get a bold ring with a dark edge
      e.style.cssText = 'left:' + (m[0] - bw) + 'px;top:' + (m[1] - bw) + 'px;width:' + (m[2] + 2 * bw) + 'px;height:' + (m[3] + 2 * bw) + 'px;border-width:' + bw + 'px' + (small ? ';border-color:#FFD100;box-shadow:0 0 0 ' + line / 2 + 'px #000,inset 0 0 0 ' + line / 2 + 'px #000' : '');
      e.textContent = m[4] || '';
      if (!glide) { p.el.appendChild(e); p.marks.push({ el: e }); }
    });
  }
  function trace(p, m, line) {
    var NS = 'http://www.w3.org/2000/svg', v = document.createElementNS(NS, 'svg'), d = 'M' + m.p.map(function (q) { return q.join(' '); }).join('L');
    v.setAttribute('class', 'trace'); v.setAttribute('width', p[0]); v.setAttribute('height', p[1]);
    v.innerHTML = '<path pathLength="1" d="' + d + '" style="stroke-width:' + 1.5 * line + 'px;animation-duration:' + m.s + 's"/><circle r="' + 2.5 * line + '" style="offset-path:path(\'' + d + '\');animation-duration:' + m.s + 's"/>';
    p.el.appendChild(v); return v;
  }

  function open(t) {
    [].forEach.call(stage.querySelectorAll('img[data-src]'), function (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    box.showModal(); shown = null; at = -1; draw();
    if (typeof t === 'number') go(t); else audio.play().catch(function () {});
  }
  $('tourOpen').addEventListener('click', function () { open(); });
  [].forEach.call(document.querySelectorAll('#wall button'), function (b) {
    b.addEventListener('click', function () { open(AREAS.filter(function (a) { return a[1] === b.dataset.area; })[0][0]); });
  });
  $('tourClose').addEventListener('click', function () { box.close(); });
  box.addEventListener('close', function () { audio.pause(); });
  whole.addEventListener('click', function () {
    follow = !follow;
    whole.textContent = follow ? 'Whole picture' : 'Follow the voice';
    draw();
  });
  function minutes() { if (audio.duration) $('mins').textContent = Math.round(audio.duration / 60); }
  audio.addEventListener('loadedmetadata', minutes); minutes();
  // timeupdate comes about 4 times a second, too slow for word by word
  function run() { draw(); if (!audio.paused && box.open) requestAnimationFrame(run); }
  audio.addEventListener('playing', run);
  audio.addEventListener('timeupdate', draw);
  audio.addEventListener('seeked', draw);
  window.addEventListener('resize', draw);
})();

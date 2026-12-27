/* Front pages of Labs 6 to 10: the front page of Lab 5 as shared code. The page holds only its own words: LabHub.init({lab, title, goalsKey, week, goals, extra}). See docs/labs6-10-kit.md. */
(function () {
'use strict';
function rich(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;(\/?(?:i|b|em|sub|sup))>/g, '<$1>'); }
function att(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
function read(k) { try { var x = JSON.parse(localStorage.getItem(k)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage is off: the page still works */ } }
function link(l) { return '<a href="' + att(l[1]) + '">' + rich(l[0]) + '</a>'; }
function init(cfg) {
  var $ = function (id) { return document.getElementById(id); }, html = document.documentElement, n = String(cfg.lab), goals = cfg.goals || [], extra = cfg.extra || [], week = cfg.week || {};
  try { var th = localStorage.getItem('theme'); if (th) html.setAttribute('data-theme', th); } catch (e) { /* storage is off */ }
  function card(st, a, b) { return '<div class="stage-card" data-st="' + st + '"><h2>' + a + ' <span>' + b + '</span></h2><ol></ol></div>'; }
  function stars(id) { var h = '<div class="stars" data-id="' + id + '" role="group" aria-label="How sure, 1 to 5">', i; for (i = 1; i < 6; i++) h += '<button type="button" class="star" data-star="' + i + '" aria-label="' + i + ' of 5" aria-pressed="false">☆</button>'; return h + '</div>'; }
  $('hub').innerHTML = '<nav class="bios-nav"><div class="bios-nav-inner"><a href="/101Labs/index.html" class="bios-home">BIOS101</a><button class="bios-toggle" aria-label="Toggle menu">☰</button><div class="bios-menus" id="biosMenus"></div></div></nav>' +
    '<header class="lab-hero"><canvas class="cells" aria-hidden="true"></canvas><div class="lab-hero-in"><div class="lab-hero-top"><h1>Lab ' + n + ' · <em>' + rich(cfg.title) + '</em></h1><button class="theme-mini" id="themeToggle" aria-label="Toggle dark mode">◐<span> Dark mode</span></button></div>' +
    '<div class="stage-cards" id="stageCards">' + card('pre', 'Pre-Lab', 'Prime') + card('in', 'In-Lab', 'Perform') + card('post', 'Post-Lab', 'Reflect') + '</div></div></header>' +
    '<div class="container"><section class="objectives" aria-labelledby="objh"><h3 id="objh">This week</h3><div class="obj-grid">' +
    [['Build', week.build], ['Observe', week.observe], ['Decide', week.decide]].map(function (w) { return '<div><h4>' + w[0] + '</h4><ul>' + (w[1] || []).map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></section>' +
    '<div class="mores">' + (goals.length ? '<details class="more" id="goals"><summary>Lab manual goals: <span id="count"></span></summary><div><div class="top"><p>Check a goal when you can do it. Tap the stars to rate how sure you are (1 to 5).</p><button type="button" class="btn" id="nextBtn">Next unchecked</button><button type="button" class="btn btn-secondary" id="resetBtn">Reset all</button></div>' +
    '<table><thead><tr><th scope="col">Lab manual, Exercise ' + n + '</th><th scope="col">Goals</th><th scope="col">How sure (1 to 5)</th></tr></thead>' + goals.map(function (g) {
      return '<tbody>' + g.rows.map(function (r, i) { return '<tr>' + (i ? '' : '<th class="part" scope="rowgroup" rowspan="' + g.rows.length + '">' + rich(g.part) + (g.links && g.links.length ? '<br>' + g.links.map(link).join('') : '') + '</th>') + '<td class="goal"><label><input type="checkbox" class="goal-check" id="' + att(r[0]) + '"><span>' + rich(r[1]) + '</span></label></td><td class="sure">' + stars(att(r[0])) + '</td></tr>'; }).join('') + '</tbody>'; }).join('') + '</table></div></details>' : '') +
    (extra.length ? '<details class="more" id="extra"><summary>Extra practice (optional)</summary><div>' + extra.map(link).join('') + '</div></details>' : '') + '</div></div>' +
    '<footer><p><strong>UW–Parkside Biological Sciences – Lab ' + n + '</strong></p><small>Your checkmarks are saved on this device.</small></footer>';
  $('themeToggle').onclick = function () { var t = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; html.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch (e) { /* storage is off */ } };
  if (goals.length) goalsOn($, cfg.goalsKey);
  steps(n, cfg.stepsKey || 'lab' + n + '.stepsDone');
  [].forEach.call(document.querySelectorAll('canvas.cells'), cells);
}
// every change starts from what is on the device now, so a second tab loses nothing
function goalsOn($, KEY) {
  var saved = read(KEY), checks = [].slice.call(document.querySelectorAll('.goal-check')), rows = [].slice.call(document.querySelectorAll('.stars')), next = $('nextBtn');
  function change(id, k, v) { saved = read(KEY); if (!saved[id] || typeof saved[id] !== 'object') saved[id] = {}; saved[id][k] = v; write(KEY, saved); show(); }
  function show() {
    checks.forEach(function (cb) { cb.checked = !!(saved[cb.id] && saved[cb.id].checked); });
    rows.forEach(function (r) { var n = Number(saved[r.dataset.id] && saved[r.dataset.id].rating) || 0; r.querySelectorAll('.star').forEach(function (s) { var on = Number(s.dataset.star) <= n; s.classList.toggle('on', on); s.textContent = on ? '★' : '☆'; s.setAttribute('aria-pressed', String(Number(s.dataset.star) === n)); }); });
    var d = checks.filter(function (cb) { return cb.checked; }).length; $('count').textContent = d + ' of ' + checks.length; next.disabled = d === checks.length;
  }
  checks.forEach(function (cb) { cb.onchange = function () { change(cb.id, 'checked', cb.checked); }; });
  rows.forEach(function (r) { r.onclick = function (e) { var s = e.target.closest('.star'); if (s) change(r.dataset.id, 'rating', Number(s.dataset.star)); }; });
  next.onclick = function () { var t = checks.filter(function (cb) { return !cb.checked; })[0]; if (t) { t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); t.focus({ preventScroll: true }); } };
  var armed = null, gone = null;
  var undoB = document.createElement('button'); undoB.type = 'button'; undoB.id = 'undoReset'; undoB.className = $('resetBtn').className; undoB.textContent = '↶ Undo'; undoB.disabled = true; $('resetBtn').parentNode.insertBefore(undoB, $('resetBtn'));
  undoB.onclick = function () { if (gone === null) return; try { localStorage.setItem(KEY, gone); } catch (x) { /* storage is off */ } saved = read(KEY); gone = null; undoB.disabled = true; show(); };
  $('resetBtn').onclick = function (e) {
    var b = e.currentTarget;
    if (!armed) { b.textContent = 'Tap again to reset all'; armed = setTimeout(function () { armed = null; b.textContent = 'Reset all'; }, 5000); return; }
    clearTimeout(armed); armed = null; b.textContent = 'Reset all'; try { gone = localStorage.getItem(KEY); } catch (x) { gone = null; } undoB.disabled = gone === null; saved = {}; try { localStorage.removeItem(KEY); } catch (x) { /* storage is off */ } show();
  };
  window.addEventListener('storage', function (e) { if (e.key === KEY) { saved = read(KEY); show(); } });
  show();
}
// each card lists that stage's steps, from labs.json (the same list the navbar shows), one tick per step
function steps(n, KEY) {
  fetch('/101Labs/shared/labs.json').then(function (r) { return r.json(); }).then(function (labs) {
    var lab = labs.filter(function (l) { return l.n === n; })[0], all = []; if (!lab || !lab.stages) return;
    [].forEach.call(document.querySelectorAll('.stage-card'), function (c) {
      var st = c.getAttribute('data-st'), ol = c.querySelector('ol'), note = (lab.stageNotes || {})[st];
      if (note) { var nt = document.createElement('div'); nt.className = 'stage-note'; nt.textContent = note; c.insertBefore(nt, ol); }
      (lab.stages[st] || []).forEach(function (t) {
        var at = t.href.split('#'), li = document.createElement('li'), a = document.createElement('a'), l = document.createElement('label'), k = document.createElement('input');
        a.href = '/101Labs/' + at[0].split('/').map(encodeURIComponent).join('/') + (at[1] ? '#' + at[1] : ''); a.textContent = t.label;
        if (t.time) { var sm = document.createElement('small'); sm.textContent = t.time; a.appendChild(sm); }
        k.type = 'checkbox'; k.setAttribute('aria-label', t.label + ': done');
        k.onchange = function () { var d = read(KEY); if (k.checked) d[t.href] = true; else delete d[t.href]; write(KEY, d); show(); };
        l.className = 'tick'; l.appendChild(k); li.appendChild(a); li.appendChild(l); ol.appendChild(li); all.push([t.href, k, li]);
      });
    });
    function show() {
      var d = read(KEY), x = document.querySelector('.stage-card .nx'); if (x) { x.closest('li').classList.remove('next'); x.remove(); }
      all.forEach(function (r) { r[1].checked = !!d[r[0]]; r[2].classList.toggle('done', !!d[r[0]]); });
      var li = document.querySelector('.stage-card li:not(.done)'); if (!li) return;
      var a = li.querySelector('a'), b = document.createElement('b'); b.className = 'nx'; b.textContent = 'Next'; li.classList.add('next'); a.insertBefore(b, a.querySelector('small'));
    }
    window.addEventListener('storage', function (e) { if (e.key === KEY) show(); }); show();
  }).catch(function () { document.getElementById('stageCards').insertAdjacentHTML('afterend', '<p role="alert">The steps did not load. Reload the page.</p>'); });
}
// drifting volvox, as on the home page (still for reduced motion)
function cells(cv) {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, cx = cv.getContext('2d'), W, H, P = [];
  function start() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; P = []; for (var i = 0, n = Math.round(W * H / 26000); i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 26, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, g: Math.random() < .18 }); }
  function draw() {
    cx.clearRect(0, 0, W, H);
    P.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; if (p.x < -40) p.x = W + 40; if (p.x > W + 40) p.x = -40; if (p.y < -40) p.y = H + 40; if (p.y > H + 40) p.y = -40;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fillStyle = p.g ? 'rgba(255,209,0,.10)' : 'rgba(255,255,255,.05)'; cx.fill();
      cx.lineWidth = 1.5; cx.strokeStyle = p.g ? 'rgba(255,209,0,.28)' : 'rgba(255,255,255,.14)'; cx.stroke();
      cx.beginPath(); cx.arc(p.x + p.r * .25, p.y - p.r * .2, p.r * .32, 0, 6.283); cx.stroke(); });
    if (!reduce) requestAnimationFrame(draw);
  }
  start(); draw(); window.addEventListener('resize', function () { start(); if (reduce) draw(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (cv.offsetHeight !== H) { start(); if (reduce) draw(); } }).observe(cv.parentNode);
}
window.LabHub = { init: init };
})();

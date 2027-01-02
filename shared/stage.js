/* A lab's Pre-Lab, In-Lab or Post-Lab landing page: that stage's steps as a list, in the navbar's color.
 * The folder says which stage; the steps and the ticks are the same ones the lab's front page uses. */
(function () {
  'use strict';
  var root = document.getElementById('stage'), parts = decodeURIComponent(location.pathname).replace(/^\/101Labs\//, '').split('/');
  var folder = parts[0], st = /^prelab$/.test(parts[1]) ? 'pre' : /^during/.test(parts[1]) ? 'in' : 'post';
  var NAME = { pre: ['Pre-Lab', 'Prime'], 'in': ['In-Lab', 'Perform'], post: ['Post-Lab', 'Reflect'] }[st];
  document.body.className = 'st-' + st;
  function el(tag, text, at) { var e = document.createElement(tag); if (text) e.textContent = text; return Object.assign(e, at || {}); }
  fetch('/101Labs/shared/labs.json').then(function (r) { return r.json(); }).then(function (labs) {
    var lab = labs.filter(function (l) { return l.folder === folder; })[0];
    var KEY = 'lab' + lab.n + '.stepsDone', note = (lab.stageNotes || {})[st], ol = el('ol'), rows = [];
    function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    document.title = 'Lab ' + lab.n + ' ' + NAME[0];
    var h = el('h1', 'Lab ' + lab.n + ' · ');
    h.append(el('em', lab.title));
    var card = el('section', '', { className: 'stage-card' }), h2 = el('h2', NAME[0] + ' ');
    card.dataset.n = { pre: 1, 'in': 2, post: 3 }[st];
    h2.append(el('span', NAME[1]));
    (lab.stages[st] || []).forEach(function (t) {
      var at = t.href.split('#'), id = t.href.replace(/#rows$/, ''), li = el('li'), a = el('a'), l = el('label', '', { className: 'tick' }), k = el('input', '', { type: 'checkbox' });
      a.href = '/101Labs/' + at[0].split('/').map(encodeURIComponent).join('/') + (at[1] ? '#' + at[1] : '');
      a.append(el('span', t.label));
      if (t.time) a.append(el('small', t.time));
      k.setAttribute('aria-label', t.label + ': done');
      k.onchange = function () { var d = read(); if (k.checked) d[id] = true; else delete d[id]; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage off */ } show(); };
      l.append(k); li.append(a, l); ol.append(li); rows.push([id, k, li]);
    });
    function show() {
      var d = read(), next = true;
      rows.forEach(function (r) {
        r[1].checked = !!d[r[0]];
        r[2].className = d[r[0]] ? 'done' : next ? 'next' : '';
        var old = r[2].querySelector('.nx'); if (old) old.remove();
        if (r[2].className === 'next') r[2].querySelector('a').append(el('b', 'Next', { className: 'nx' }));
        if (!d[r[0]]) next = false;
      });
    }
    card.append(h2);
    if (note) card.append(el('div', note, { className: 'stage-note' }));
    ol.style.setProperty('--rows', Math.ceil(rows.length / 2));
    if (rows.length > 8) ol.className = 'two';
    card.append(ol);
    root.replaceChildren(h, card);
    window.addEventListener('storage', function (e) { if (e.key === KEY) show(); });
    window.addEventListener('pageshow', show);
    show();
  }).catch(function () { root.replaceChildren(el('p', 'The steps did not load. Reload the page.', { role: 'alert' })); });
  var cv = el('canvas', '', { className: 'cells' }), cx, W, H, P, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); cx = cv.getContext('2d');
  function init() {
    W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; P = [];
    for (var i = 0, n = Math.round(W * H / 26000); i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 26, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, g: Math.random() < .18 });
  }
  function draw() {
    cx.clearRect(0, 0, W, H);
    P.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -40) p.x = W + 40; if (p.x > W + 40) p.x = -40; if (p.y < -40) p.y = H + 40; if (p.y > H + 40) p.y = -40;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fillStyle = p.g ? 'rgba(255,209,0,.10)' : 'rgba(255,255,255,.05)'; cx.fill();
      cx.lineWidth = 1.5; cx.strokeStyle = p.g ? 'rgba(255,209,0,.28)' : 'rgba(255,255,255,.14)'; cx.stroke();
    });
    if (!still) requestAnimationFrame(draw);
  }
  init(); draw(); addEventListener('resize', function () { init(); if (still) draw(); });
})();

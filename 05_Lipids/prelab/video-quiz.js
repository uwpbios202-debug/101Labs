/* Lab 5 video quizzes (Cell Membrane, Diffusion, Osmosis, and the three extra ones). Raise ?v= in the pages when this changes.
 * VideoQuiz({key, src, note, next:[label, href], items:[{at: seconds, q, opts, a: index} or {at, q, blank: 'answer'}, x: explanation]})
 * Saved under key: a = answers in the video, t = place in the video, q = per question {m missed last time, w comes back once on another day, d day}. */
(function () {
'use strict';
window.VideoQuiz = function (cfg) {
  var S, side = document.getElementById('side'), v = document.getElementById('vid'), now = null, round = null, returning = false, N = cfg.items.length;
  function o(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  try { S = o(JSON.parse(localStorage.getItem(cfg.key))); } catch (e) { S = {}; }
  S.a = o(S.a); S.q = o(S.q); S.t = +S.t || 0;
  function save() { try { localStorage.setItem(cfg.key, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function today() { return new Date().toLocaleDateString('en-CA'); }
  function time(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function done() { return cfg.items.map(function (x, i) { return i; }).filter(function (i) { return S.a[i]; }); }
  function score() { return done().filter(function (i) { return S.a[i].ok; }).length; }
  function groups() {
    var g = { m: [], w: [], r: [] };
    done().forEach(function (i) { var e = o(S.q[i]); (e.m ? g.m : e.w && e.d < today() ? g.w : g.r).push(i); });
    return g;
  }
  function status() { var g = groups(), n = g.m.length; return n ? n + ' question' + (n > 1 ? 's' : '') + ' left to fix' : g.w.length ? g.w.length + ' to check once more' : 'Nothing left to fix'; }
  function quick() { var g = groups(), old = mix(g.r).sort(function (a, b) { var x = o(S.q[a]).d || '', y = o(S.q[b]).d || ''; return x < y ? -1 : x > y ? 1 : 0; }); return mix(g.m).concat(mix(g.w), old).slice(0, 5); }
  // one letter off still counts; a different word does not
  function same(a, b) {
    a = a.toLowerCase().replace(/[^a-z0-9]/g, ''); b = b.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (a === b) return true; if (b.length < 6 || Math.abs(a.length - b.length) > 1 || /^(hyper|hypo|iso)/.test(b)) return false;
    var i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++d > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function bar() {
    document.getElementById('stepName').textContent = round ? 'Practice again' : 'Video questions';
    document.getElementById('stepNum').textContent = round ? 'question ' + Math.min(round.at + 1, round.q.length) + ' of ' + round.q.length : done().length + ' of ' + N + ' answered';
    document.getElementById('barFill').style.width = Math.round((round ? round.at / round.q.length : done().length / N) * 100) + '%';
  }
  function put(h) { side.innerHTML = h; bar(); }
  function buttons() { var n = done().length; return n ? '<button type="button" class="go" data-do="quick">' + Math.min(5, n) + ' quick question' + (n > 1 ? 's' : '') + '</button>' + (n > 5 ? '<button type="button" data-do="all">All ' + n + '</button>' : '') : ''; }
  function over() { return done().length ? '<button type="button" data-do="over">Start over</button>' : ''; }
  function home() {
    now = null; round = null; var left = N - done().length, h = '<section class="card">';
    if (returning) h += '<h2>Welcome back. ' + status() + '.</h2><p>' + (left ? left + ' question' + (left > 1 ? 's' : '') + ' still to come in the video.' : 'First try: <mark>' + score() + ' of ' + N + '</mark>.') + '</p>';
    else h += '<h2>How this works</h2><ul><li>Press Play.</li><li>The video stops when there is a question.</li><li>Answer it, read why, then go on.</li></ul>';
    h += '<div class="row">' + (left ? '<button type="button" class="' + (returning ? '' : 'go') + '" data-do="play">' + (S.t > 2 ? 'Continue the video at ' + time(S.t) : '▶ Play') + '</button>' : '') + (returning ? buttons() + over() : '') + '</div>';
    if (!left && cfg.next) h += '<p><a class="btn" href="' + cfg.next[1] + '">Next: ' + cfg.next[0] + '</a></p>';
    put(h + '</section>' + (cfg.note ? '<section class="card note">' + cfg.note + '</section>' : ''));
  }
  function finished() {
    now = null; returning = true; var miss = done().filter(function (i) { return !S.a[i].ok; });
    put('<section class="card"><h2>Every question is answered</h2><p>First try: <mark>' + score() + ' of ' + N + '</mark>.</p>' + (miss.length ? '<p class="q">Look at these again:</p><ul>' + miss.map(function (i) { return '<li>' + esc(cfg.items[i].q) + '</li>'; }).join('') + '</ul>' : '<p class="msg ok">No misses on the first try.</p>') +
      '<div class="row">' + buttons() + over() + (cfg.next ? '<a class="btn" href="' + cfg.next[1] + '">Next: ' + cfg.next[0] + '</a>' : '') + '</div></section>');
  }
  function ask(i, order) {
    now = i; var x = cfg.items[i], ord = order || (x.opts || []).map(function (_, k) { return k; });
    var h = '<section class="card" id="qcard"><h2 tabindex="-1" id="qh">' + (round ? 'From memory' : 'Question ' + (i + 1) + ' of ' + N) + '</h2><p class="q">' + esc(x.q) + '</p>';
    h += x.opts ? '<div class="row">' + ord.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + esc(x.opts[k]) + '</button>'; }).join('') + '</div>'
      : '<div class="row numrow"><input class="line" id="blank" type="text" autocomplete="off" aria-label="Your answer" placeholder="Type the missing word"><button type="button" class="go" data-do="blank">Check</button></div><p class="msg bad" id="empty" role="alert" hidden>Type a word first.</p>';
    put(h + '<div id="fb" role="status" aria-live="polite"></div></section>');
    var b = document.getElementById('blank') || document.getElementById('qh'); b.focus({ preventScroll: true });
    var r = side.getBoundingClientRect(); if (r.top > innerHeight - 200 || r.top < 60) side.scrollIntoView({ block: 'nearest' });
  }
  function answer(ok, k) {
    var i = now, x = cfg.items[i], e = o(S.q[i]);
    if (round) { if (!ok) round.miss++; S.q[i] = { m: ok ? 0 : 1, w: !ok || (e.w && (e.m || e.d === today())) ? 1 : 0, d: today() }; }
    else { S.a[i] = { ok: ok ? 1 : 0 }; S.q[i] = { m: ok ? 0 : 1, w: ok ? 0 : 1, d: today() }; }
    save(); bar();
    side.querySelectorAll('[data-k]').forEach(function (b) { b.disabled = true; var n = +b.getAttribute('data-k'); if (n === x.a) b.classList.add('yes'); else if (n === k) b.classList.add('no'); });
    var bl = document.getElementById('blank'); if (bl) { bl.disabled = true; side.querySelector('[data-do="blank"]').hidden = true; document.getElementById('empty').hidden = true; }
    var end = round ? round.at >= round.q.length - 1 : done().length >= N;
    document.getElementById('fb').innerHTML = '<p class="msg ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Yes.' : 'Not this time.' + (x.blank ? ' The word is “' + esc(x.blank) + '”.' : '')) + '</b> ' + esc(x.x) + '</p><div class="row"><button type="button" class="go" data-do="' + (round ? 'nextp' : end ? 'fin' : 'play') + '">' + (round ? (end ? 'See how you did' : 'Next question') : end ? 'See how you did' : 'Continue the video') + '</button></div>';
    side.querySelector('#fb .go').focus({ preventScroll: true });
  }
  function start(list) { v.pause(); round = { q: mix(list), at: 0, miss: 0 }; pose(); }
  function pose() { var i = round.q[round.at], x = cfg.items[i]; ask(i, x.opts && x.opts.length > 2 ? mix(x.opts.map(function (_, k) { return k; })) : null); }
  function nextp() {
    round.at++; if (round.at < round.q.length) { pose(); return; }
    var n = round.q.length, m = round.miss; now = null;
    put('<section class="card"><h2>How you did</h2><p>From memory: <mark>' + (n - m) + ' of ' + n + '</mark>. ' + status() + '.</p><div class="row">' + buttons() + '<button type="button" data-do="home">Back to the video</button></div></section>');
    round = null; returning = true; document.getElementById('stepName').textContent = 'Practice again'; document.getElementById('stepNum').textContent = 'Round done';
  }
  function due() { for (var i = 0; i < N; i++) if (!S.a[i] && v.currentTime >= cfg.items[i].at) return i; return -1; }
  function tick() {
    if (v.paused || round) return;
    var i = due();
    if (i >= 0) { v.pause(); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); ask(i); }
  }
  var armed = 0;
  side.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.getAttribute('data-do');
    if (b.hasAttribute('data-k')) { var k = +b.getAttribute('data-k'); answer(k === cfg.items[now].a, k); }
    else if (d === 'blank') { var t = document.getElementById('blank').value.trim(); if (!t) document.getElementById('empty').hidden = false; else answer(same(t, cfg.items[now].blank)); }
    else if (d === 'play') { now = null; if (due() < 0 || v.paused) { v.play().catch(function () {}); } watching(); }
    else if (d === 'fin') finished(); else if (d === 'nextp') nextp(); else if (d === 'home') home();
    else if (d === 'quick') start(quick()); else if (d === 'all') start(done());
    else if (d === 'over') { if (!armed) { b.textContent = 'Tap again to erase'; armed = setTimeout(function () { armed = 0; b.textContent = 'Start over'; }, 5000); return; } clearTimeout(armed); armed = 0; S = { a: {}, q: {}, t: 0 }; save(); v.pause(); v.currentTime = 0; returning = false; home(); }
  });
  side.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'blank') { e.preventDefault(); side.querySelector('[data-do="blank"]').click(); } });
  function watching() { var n = cfg.items.filter(function (x, i) { return !S.a[i]; }); put('<section class="card"><h2>Watch</h2><p>' + (n.length ? 'Next question at ' + time(n[0].at) + '.' : 'Every question is answered.') + '</p></section>' + (cfg.note ? '<section class="card note">' + cfg.note + '</section>' : '')); }
  v.addEventListener('play', function () { if (round || now !== null) { v.pause(); return; } watching(); });
  v.addEventListener('timeupdate', function () { if (v.currentTime > 1) S.t = v.currentTime; tick(); });
  v.addEventListener('pause', save); window.addEventListener('pagehide', save);
  v.addEventListener('ended', function () { S.t = 0; save(); var i = due(); if (i >= 0) ask(i); else finished(); });
  v.addEventListener('error', function () { document.getElementById('vmsg').hidden = false; }, true);
  document.getElementById('back10').onclick = function () { v.currentTime = Math.max(0, v.currentTime - 10); };
  document.getElementById('fwd10').onclick = function () { v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); };
  function seek() { if (S.t > 2) v.currentTime = Math.min(S.t, (v.duration || S.t) - 1); }
  if (v.readyState) seek(); else v.addEventListener('loadedmetadata', seek, { once: true });
  returning = done().length > 0; home(); window.__vq = { S: function () { return S; }, items: cfg.items };
};
})();

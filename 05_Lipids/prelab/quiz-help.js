/* Lab 5 video quizzes (Stephen 12/22): the question is always the top card.
   "How to use this quiz" sits under it, closed, and opens only with its button, so the page fits one screen.
   Before the video starts, "Press Play" and the equation reminder (if the quiz has one) show in the question's place. */
/* Is a typed answer right? Case, commas, "and" and % do not matter ("high low" = "high, low"; "90%" = "90"), higher = high, lower = low.
   One slip in a long word still counts, and the right spelling is shown. One slip never turns hypotonic into hypertonic (that takes two). */
var quizLast = null;      // the answer just checked, for saving
window.sameAnswer = function (typed, question) { var ok = checkAnswer(typed, question); quizLast = { n: question.number, v: String(typed).slice(0, 80), ok: ok ? 1 : 0 }; return ok; };
function checkAnswer(typed, question) {
  var key = question.correctAnswer;
  if (question.type !== 'Fill in the Blank') return String(typed).toUpperCase() === key.toUpperCase();
  function list(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w && !/^(and|to|then|the|a|an)$/.test(w); }).map(function (w) { return w === 'higher' ? 'high' : w === 'lower' ? 'low' : w; }); }
  function slip(a, b) {      // at most one letter wrong, missing, added, or two swapped
    if (a === b) return true;
    var i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  var a = list(typed), k = list(key), wrong = [];
  if (key === 'central vacuole' && a.length === 1) k = ['vacuole'];
  var ok = a.length === k.length && k.every(function (w, i) {
    if (a[i] === w) return true;
    if (w.length < 6 || !slip(a[i], w)) return false;
    wrong.push(a[i] + ' ➜ ' + w); return true;
  });
  if (ok && wrong.length) setTimeout(function () {
    var f = document.getElementById('feedbackContainer'), p = document.createElement('p');
    p.innerHTML = '<b>Check your spelling:</b> ' + wrong.join(', '); f.appendChild(p);      // letters and digits only, see list()
  }, 0);
  return ok;
}
(function () {
  var help = document.getElementById('instructions'), q = document.getElementById('questionContent');
  if (!help || !q) return;
  var css = document.createElement('style');
  css.textContent = '.quiz-layout { align-items: start; margin-top: 8px !important; } .question-section { padding: 12px !important; min-height: 0 !important; }' +
    ' #helpBtn { display: block; width: 100%; min-height: 44px; margin: 10px 0 0; padding: 8px 14px; background: #fff; color: #4B2E83; border: 2px solid #4B2E83; border-radius: 8px; font: 600 1rem "Segoe UI", system-ui, sans-serif; text-align: left; cursor: pointer; }' +
    ' #instructions { margin-top: 10px; } #quizStart { background: #fff; border: 2px solid #FFD100; border-radius: 4px; padding: 12px 16px; } #goOnBtn { min-height: 44px; margin-top: 10px; padding: 8px 20px; background: #4B2E83; color: #fff; border: 0; border-radius: 8px; font: 700 1rem "Segoe UI", system-ui, sans-serif; cursor: pointer; } #quizStart p { margin: 0; font-weight: 700; font-size: 1.1rem; color: #4B2E83; } #quizStart .equation-box { margin: 10px 0 0; }' +
    ' @media (max-width: 768px) { .quiz-layout { gap: 8px !important; } .question-section { padding: 8px !important; } #quizStart { padding: 8px 10px; } #quizStart .equation-box { padding: 8px 10px; margin-top: 6px; } }';
  document.head.appendChild(css);

  var start = document.createElement('div'), eq = help.querySelector('.equation-box');
  start.id = 'quizStart';
  start.innerHTML = '<p>Press Play to begin.</p>';
  if (eq) start.appendChild(eq);
  help.lastElementChild.remove();      // its own "Click Play" line: the start card says it
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'helpBtn';
  btn.setAttribute('aria-controls', 'instructions');
  q.before(start);
  q.after(btn, help);

  var open = false, name = 'how to use this quiz' + (help.querySelector('.key-concepts-box') ? ' and the key concepts' : '');
  function shut(el) { return el.classList.contains('hidden'); }
  function set(on) {
    open = on;
    help.classList.toggle('hidden', !on);
    btn.textContent = (on ? 'Hide ' : 'Show ') + name;
    btn.setAttribute('aria-expanded', String(on));
  }
  btn.addEventListener('click', function () { set(!open); });

  // the quiz opens the instructions itself when it starts over: keep them closed and show the start card
  new MutationObserver(function () { if (!open && !shut(help)) { set(false); start.hidden = false; } }).observe(help, { attributes: true, attributeFilter: ['class'] });

  // a new question closes the instructions; the button opens them again under it
  var asking = false;
  new MutationObserver(function () {
    var now = !shut(q);
    if (now) start.hidden = true;
    if (now && !asking) set(false);
    asking = now;
  }).observe(q, { attributes: true, attributeFilter: ['class'] });

  // playing closes them too, also with the video's own play button

  // ---- Saving, and "Go on" after each answer. score, questionsAnswered, quizData and showFinalResults belong to the page. ----
  // Saved: a = { question number: { v typed or letter, ok } }, t = place in the video, b = best finished score. bios101-sync.js copies it to the account.
  var KEY = document.currentScript.getAttribute('data-key'), S = {}, go = null, N = quizData.length;
  function el(id) { return document.getElementById(id); }
  function video() { return document.querySelector('video'); }
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* damaged or off: start empty */ }
  if (typeof S !== 'object' || Array.isArray(S)) S = {};
  if (!S.a || typeof S.a !== 'object' || Array.isArray(S.a)) S.a = {};
  Object.keys(S.a).forEach(function (n) { if (!S.a[n] || typeof S.a[n].v !== 'string' || !quizData.some(function (x) { return String(x.number) === n; })) delete S.a[n]; });
  function count() { return Object.keys(S.a).length; }
  function right() { return Object.keys(S.a).filter(function (n) { return S.a[n].ok; }).length; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage is off: the quiz still works */ } }
  function place() { var v = video(); if (v && count() && count() < N && v.currentTime > 1) { S.t = Math.round(v.currentTime * 10) / 10; save(); } }
  function greet() { start.firstChild.textContent = count() ? 'Welcome back. ' + count() + ' of ' + N + ' answered. Press Play to go on.' : S.b ? 'Your best score: ' + S.b + ' of ' + N + '. Press Play to begin.' : 'Press Play to begin.'; }

  // the page gives the next thing to do (play on, or show the score); it waits for the button, so there is time to read
  window.afterAnswer = function (next) {
    if (quizLast) { S.a[quizLast.n] = { v: quizLast.v, ok: quizLast.ok }; if (count() >= N) S.b = Math.max(S.b || 0, right()); place(); save(); }
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'goOnBtn';
    b.textContent = questionsAnswered >= N ? 'See my score' : 'Go on';
    go = function () { go = null; b.remove(); next(); };
    b.onclick = function () { if (go) go(); };
    el('submitBtn').after(b); b.focus({ preventScroll: true });
    var r = b.getBoundingClientRect(); if (r.bottom > innerHeight) b.scrollIntoView({ block: 'end' });
  };
  document.addEventListener('play', function () {
    if (go) { go(); return; }                                   // Play on the video means the same as Go on
    if (!shut(q) && !shut(el('submitBtn'))) { video().pause(); bqMsg('Answer this question first. Then the video goes on.'); return; }   // it could be skipped, and then the score never came
    if (!start.hidden) { start.hidden = true; set(false); }
  }, true);
  document.addEventListener('pause', place, true);
  window.addEventListener('pagehide', place);

  function restore() {
    quizData.forEach(function (x) { if (S.a[x.number]) x.hasTriggered = true; });
    score = right(); questionsAnswered = count(); el('currentScore').textContent = score;
    if (count() >= N) { start.hidden = true; showFinalResults(); }
  }
  document.addEventListener('loadedmetadata', function (e) { if (count() && count() < N && S.t > 1 && e.target.currentTime < 1) e.target.currentTime = S.t; }, true);

  // starting over erases the answers, so with answers saved Restart asks for a second tap
  var sure = 0, rb = el('restartBtn'), was = rb.textContent;
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#restartBtn') || !count()) return;
    if (!sure) { e.stopPropagation(); rb.textContent = 'Tap again to erase'; sure = setTimeout(function () { sure = 0; rb.textContent = was; }, 5000); return; }
    clearTimeout(sure); sure = 0; rb.textContent = was;
  }, true);
  // Undo after Restart: the answers come back and the page opens again. The copy is only in memory
  function offerUndo(gone) {
    var u = el('undoRestart'); if (!u) { u = document.createElement('button'); u.type = 'button'; u.id = 'undoRestart'; u.className = rb.className; u.textContent = '↶ Undo restart'; rb.parentNode.insertBefore(u, rb.nextSibling); }
    u.onclick = function () { S = JSON.parse(gone); save(); location.reload(); };
  }
  ['restartBtn', 'retakeBtn'].forEach(function (id) {
    var b = el(id);
    if (b) b.addEventListener('click', function () {
      go = null; if (el('goOnBtn')) el('goOnBtn').remove();
      if (count()) offerUndo(JSON.stringify(S));
      S.a = {}; delete S.t; save();
      setTimeout(function () { set(false); start.hidden = false; greet(); }, 0);
    });
  });
  greet(); restore();
  set(false);
})();

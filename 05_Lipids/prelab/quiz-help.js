/* Lab 5 video quizzes (Stephen 12/22): the question is always the top card.
   "How to use this quiz" sits under it, closed, and opens only with its button, so the page fits one screen.
   Before the video starts, "Press Play" and the equation reminder (if the quiz has one) show in the question's place. */
/* Is a typed answer right? Case, commas, "and" and % do not matter ("high low" = "high, low"; "90%" = "90"), higher = high, lower = low.
   One slip in a long word still counts, and the right spelling is shown. One slip never turns hypotonic into hypertonic (that takes two). */
window.sameAnswer = function (typed, question) {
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
};
(function () {
  var help = document.getElementById('instructions'), q = document.getElementById('questionContent');
  if (!help || !q) return;
  var css = document.createElement('style');
  css.textContent = '.quiz-layout { align-items: start; margin-top: 8px !important; } .question-section { padding: 12px !important; min-height: 0 !important; }' +
    ' #helpBtn { display: block; width: 100%; min-height: 44px; margin: 10px 0 0; padding: 8px 14px; background: #fff; color: #4B2E83; border: 2px solid #4B2E83; border-radius: 8px; font: 600 1rem "Segoe UI", system-ui, sans-serif; text-align: left; cursor: pointer; }' +
    ' #instructions { margin-top: 10px; } #quizStart { background: #fff; border: 2px solid #FFD100; border-radius: 4px; padding: 12px 16px; } #quizStart p { margin: 0; font-weight: 700; font-size: 1.1rem; color: #4B2E83; } #quizStart .equation-box { margin: 10px 0 0; }' +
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
  document.addEventListener('play', function () { if (!start.hidden) { start.hidden = true; set(false); } }, true);
  ['restartBtn', 'retakeBtn'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { setTimeout(function () { set(false); start.hidden = false; }, 0); });
  });
  set(false);
})();

/* Lab 5 video quizzes (Stephen 12/22): the question is always the top card.
   "How to use this quiz" sits under it and opens with a button. It is open before the video starts. */
(function () {
  var help = document.getElementById('instructions'), q = document.getElementById('questionContent');
  if (!help || !q) return;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'helpBtn';
  btn.setAttribute('aria-controls', 'instructions');
  btn.style.cssText = 'display:block;width:100%;min-height:44px;margin:10px 0;padding:8px 14px;background:#fff;color:#4B2E83;border:2px solid #4B2E83;border-radius:8px;font:600 1rem "Segoe UI",system-ui,sans-serif;text-align:left;cursor:pointer';
  q.after(btn, help);

  var started = false, asking = false;
  function shut(el) { return el.classList.contains('hidden'); }
  function label() {
    btn.textContent = shut(help) ? 'Show how to use this quiz' : 'Hide how to use this quiz';
    btn.setAttribute('aria-expanded', String(!shut(help)));
  }
  btn.addEventListener('click', function () { help.classList.toggle('hidden'); });
  new MutationObserver(label).observe(help, { attributes: true, attributeFilter: ['class'] });

  // a new question closes the instructions; the button opens them again under it
  new MutationObserver(function () {
    var now = !shut(q);
    if (now && !asking) help.classList.add('hidden');
    asking = now;
  }).observe(q, { attributes: true, attributeFilter: ['class'] });

  // the first play closes them too, also when the video's own play button is used
  document.addEventListener('play', function () { if (!started) { started = true; help.classList.add('hidden'); } }, true);
  ['restartBtn', 'retakeBtn'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { started = false; });
  });
  label();
})();

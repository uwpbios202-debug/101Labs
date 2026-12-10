/* Lipids In-Lab stations: tap-to-answer checks.
   Markup: <div class="st-q" data-answer="osmosis" data-why="Water moved, not a solute.">
             <p>Question?</p><div class="st-opts"><button>osmosis</button><button>dialysis</button></div></div>
   Tapping a button marks it right or wrong and shows the reason. A wrong tap can be retried. */
(function () {
  function norm(s) { return String(s).trim().toLowerCase(); }
  var qs = Array.prototype.slice.call(document.querySelectorAll('.st-q'));
  var score = document.getElementById('st-score');
  function update() {
    if (!score) return;
    var done = qs.filter(function (q) { return q.dataset.got === '1'; }).length;
    score.textContent = done === qs.length ? 'All ' + qs.length + ' right. Nice work!' : done + ' of ' + qs.length + ' right so far.';
  }
  qs.forEach(function (q) {
    var why = document.createElement('p');
    why.className = 'st-why';
    why.setAttribute('aria-live', 'polite');
    q.appendChild(why);
    q.querySelectorAll('.st-opts button').forEach(function (b) {
      b.type = 'button';
      b.addEventListener('click', function () {
        var right = norm(b.textContent) === norm(q.dataset.answer);
        q.querySelectorAll('.st-opts button').forEach(function (x) { x.classList.remove('st-wrong'); });
        b.classList.add(right ? 'st-right' : 'st-wrong');
        why.className = 'st-why ' + (right ? 'st-ok' : 'st-no');
        why.textContent = right ? '✓ ' + (q.dataset.why || 'Correct.') : 'Not quite. Try another answer.';
        if (right) { q.dataset.got = '1'; update(); }
      });
    });
  });
  update();
})();

/* The four sugar pages, one card at a time (hub-steps.js): rate yourself, guess before the model shows, rate again.
   Also keeps the card in view after a button press. Needs sugar-builder.js first. Saved as lab3.<sugar>.v1 (bios101-sync.js). */
(function () {
  var sb = document.querySelector('.sb[data-model]'); if (!sb) return;
  var model = sb.getAttribute('data-model'), KEY = 'lab3.' + model + '.v1';
  var CAN = {
    glucose: ['Number the carbons of glucose, 1 to 6.', 'Say what is above and below the plane of the ring.', 'Tell alpha (α) glucose from beta (β) glucose.'],
    fructose: ['Say how many sides the fructose ring has.', 'Number the carbons of fructose, 1 to 6.', 'Explain why glucose and fructose are structural isomers.'],
    sucrose: ['Name the two sugars that make sucrose.', 'Say what leaves in a dehydration reaction.', 'Explain what hydrolysis does.'],
    maltose: ['Say which form of glucose builds maltose.', 'Name the two carbons that link.', 'Say what leaves when the link forms.']
  }[model];
  // view number (from 0): [question asked before that view shows, choices, right choice]
  var GUESS = {
    glucose: { 1: ['Which atom in the ring gets no number?', ['Oxygen', 'Carbon'], 0], 4: ['To change alpha to beta, what happens to the –OH on carbon 1?', ['It just turns around', 'Its bond breaks and re-forms'], 1] },
    fructose: { 1: ['How many sides does the fructose ring have?', ['5', '6'], 0], 4: ['Glucose and fructose: same molecular formula?', ['Same', 'Different'], 0] },
    sucrose: { 2: ['The two sugars join. What leaves?', ['Water', 'Oxygen gas'], 0], 4: ['To split sucrose again, what must be added?', ['Water', 'Nothing'], 0] },
    maltose: { 1: ['Two glucose molecules join. What is lost?', ['Water', 'A carbon'], 0], 2: ['Which carbons link in maltose?', ['1 and 2', '1 and 4'], 1] }
  }[model];
  var SURE = ['Not yet', 'Almost', 'Yes'], data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
  data.before = data.before || []; data.after = data.after || []; data.guess = data.guess || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // ---- "How sure are you?" before and after ----
  var before = document.querySelector('[data-sm="before"]'), after = document.querySelector('[data-sm="after"]');
  function rate(card, when) {
    var box = card.querySelector('.sm-rate') || card.appendChild(el('div', 'sm-rate'));
    box.textContent = '';
    CAN.forEach(function (text, i) {
      var row = el('div', 'sm-row'), label = el('p', null, text), btns = el('div', 'sm-btns');
      if (when === 'after' && data.before[i] != null) label.appendChild(el('span', 'sm-was', 'At the start: ' + SURE[data.before[i]]));
      SURE.forEach(function (s, k) {
        var b = el('button', null, s); b.type = 'button'; b.setAttribute('aria-pressed', String(data[when][i] === k));
        b.addEventListener('click', function () {
          data[when][i] = k; save();
          Array.prototype.forEach.call(btns.children, function (c, j) { c.setAttribute('aria-pressed', String(j === k)); });
          verdict();
        });
        btns.appendChild(b);
      });
      row.appendChild(label); row.appendChild(btns); box.appendChild(row);
    });
    if (when === 'after') { box.appendChild(el('p', 'sm-verdict')).setAttribute('aria-live', 'polite'); var back = el('button', 'sm-again', 'Look at the model again'); back.type = 'button'; box.appendChild(back);
      back.addEventListener('click', function () { var go = document.querySelector('.hs-list [data-go="1"]'); if (go) go.click(); }); verdict(); }
  }
  function verdict() {
    var p = after.querySelector('.sm-verdict'), back = after.querySelector('.sm-again'); if (!p) return;
    var done = CAN.every(function (t, i) { return data.after[i] != null; });
    var todo = CAN.filter(function (t, i) { return data.after[i] != null && data.after[i] < 2; });
    p.textContent = todo.length ? 'Study next: ' + todo.join(' ') : done ? 'You marked all three “Yes”. Prove it: say each one out loud without looking.' : '';
    back.hidden = !todo.length;
  }
  rate(before, 'before'); rate(after, 'after');
  // the last card shows the first answers, which may have changed since the page loaded
  new MutationObserver(function () { if (!after.hidden) rate(after, 'after'); }).observe(after, { attributes: true, attributeFilter: ['hidden'] });

  // ---- the manual's questions as a quiz: answers save as typed, Submit locks them ----
  function quiz() {
    var items = document.querySelectorAll('.st-mq-lab li'); if (!items.length) return;
    var card = items[0].closest('section'), Q = data.quiz = data.quiz || {}; Q.a = Q.a || {};
    var fields = [];   // {n: question number on the page, get(), lock(on)}
    function field(input, id, n, label) {
      input.value = Q.a[id] || ''; input.setAttribute('aria-label', label); input.className = 'sm-in';
      input.addEventListener('input', function () { Q.a[id] = input.value; save(); note.textContent = ''; });
      fields.push({ n: n, get: function () { return input.value.trim(); }, lock: function (on) { input.readOnly = on; } });
      return input;
    }
    Array.prototype.forEach.call(items, function (li, i) {
      var text = li.textContent, n = (text.match(/^\s*(\w+)\)|^\s*(\w)\./) || [0, i + 1]).slice(1).filter(Boolean)[0] || i + 1;
      var choice = text.match(/\(\s*(the same|polar) or (different|nonpolar)\s*\)/);
      var parts = text.split(/_{3,}/);
      li.textContent = '';
      parts.forEach(function (part, k) {
        li.appendChild(document.createTextNode(part));
        if (k < parts.length - 1) li.appendChild(field(el('input'), i + '.' + k, n, 'Question ' + n + ', blank ' + (k + 1)));
      });
      if (choice) {
        var id = i + '.c', box = el('div', 'sm-btns sm-choice'), locked = false;
        [choice[1], choice[2]].forEach(function (word) {
          var b = el('button', null, word); b.type = 'button'; b.setAttribute('aria-pressed', String(Q.a[id] === word));
          b.addEventListener('click', function () {
            if (locked) return;
            Q.a[id] = word; save(); note.textContent = '';
            Array.prototype.forEach.call(box.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
          });
          box.appendChild(b);
        });
        li.appendChild(box);
        fields.push({ n: n, get: function () { return Q.a[id] || ''; }, lock: function (on) { locked = on; } });
      }
      // no blank in the line, or "Explain why" after a choice: a writing box
      if (parts.length === 1 && (!choice || /Explain/.test(text))) { var t = el('textarea'); t.rows = 2; li.appendChild(field(t, i + '.t', n, 'Question ' + n)); }
    });
    var foot = el('div', 'sm-submit'), ask = el('p', null, 'Before you submit: how sure are you of your answers?'), sure = el('div', 'sm-btns');
    var note = el('p', 'sm-note'), done = el('p', 'sm-done'), row = el('div', 'sm-btns');
    note.setAttribute('aria-live', 'polite'); done.setAttribute('aria-live', 'polite');
    var send = el('button', 'sm-send', 'Submit my answers'), print = el('button', null, 'Print my answers'), change = el('button', null, 'Change my answers');
    [send, print, change].forEach(function (b) { b.type = 'button'; row.appendChild(b); });
    ['Guessing', 'Think so', 'Sure'].forEach(function (word, k) {
      var b = el('button', null, word); b.type = 'button';
      b.addEventListener('click', function () { if (Q.at) return; Q.sure = k; save(); note.textContent = ''; paint(); });
      sure.appendChild(b);
    });
    function paint() {
      Array.prototype.forEach.call(sure.children, function (b, k) { b.setAttribute('aria-pressed', String(Q.sure === k)); });
      fields.forEach(function (f) { f.lock(!!Q.at); });
      card.classList.toggle('sm-sent', !!Q.at);
      send.hidden = !!Q.at; print.hidden = change.hidden = !Q.at;
      done.textContent = Q.at ? 'Submitted ' + new Date(Q.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '.' : '';
    }
    send.addEventListener('click', function () {
      var miss = fields.filter(function (f) { return !f.get(); }).map(function (f) { return f.n; }).filter(function (n, i, all) { return all.indexOf(n) === i; });
      if (miss.length) { note.textContent = 'Still to answer: question ' + miss.join(', ') + '.'; return; }
      if (Q.sure == null) { note.textContent = 'Choose how sure you are, then submit.'; return; }
      Q.at = new Date().toISOString(); note.textContent = ''; save(); paint();
    });
    change.addEventListener('click', function () { delete Q.at; save(); paint(); });
    print.addEventListener('click', function () { document.documentElement.classList.add('sm-print'); card.classList.add('sm-printing'); window.print(); });
    window.addEventListener('afterprint', function () { document.documentElement.classList.remove('sm-print'); card.classList.remove('sm-printing'); });
    [ask, sure, note, done, row].forEach(function (e) { foot.appendChild(e); });
    card.appendChild(foot); paint();
  }
  quiz();

  // ---- keep what was pressed in view ----
  function navH() { var n = document.querySelector('.bios-nav'); return n ? Math.max(0, n.getBoundingClientRect().bottom) : 0; }
  function center(card, from) {   // from: what to put at the top (the card, or the progress bar above it)
    setTimeout(function () {
      var r = card.getBoundingClientRect(), top = navH();
      if (card.hidden || (r.top >= top && r.bottom <= window.innerHeight)) return;   // already all on screen
      window.scrollBy({ top: (from || card).getBoundingClientRect().top - top - 6, behavior: 'instant' });
    }, 0);
  }
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.sb, .cc');
    if (card && e.target.closest('button, .cc-c')) center(card);
    if (e.target.closest('.hs-nav button, .hs-list button, .sm-again')) {   // a new step: progress bar at the top
      var shown = Array.prototype.filter.call(document.querySelectorAll('[data-steps] section.st-card'), function (c) { return !c.hidden; })[0];
      if (shown) center(shown, document.querySelector('.hs-top'));
    }
  });

  // ---- the model: picture beside the controls, and a guess before some views ----
  function setUp() {
    var view = sb.querySelector('.sb-view'), side = el('div', 'sm-side'), ctrl = sb.querySelector('.sb-ctrl'), next = sb.querySelector('.sb-next');
    Array.prototype.slice.call(sb.children).forEach(function (c) { if (c !== view && c.tagName !== 'H2') side.appendChild(c); });
    sb.appendChild(side);
    var box = el('div', 'sm-guess'), q = el('p'), btns = el('div', 'sm-btns'); box.hidden = true; box.appendChild(q); box.appendChild(btns);
    side.insertBefore(box, ctrl);
    var seen = null;   // the view a guess result belongs to
    ctrl.addEventListener('click', function (e) {
      var to = +sb.dataset.view + 1, g = GUESS[to];
      if (e.target !== next) return;
      if (!g || data.guess[to] != null) return;
      e.stopPropagation();   // guess first
      center(sb);
      box.hidden = false; next.disabled = true; btns.textContent = ''; q.textContent = 'Guess first: ' + g[0];
      g[1].forEach(function (text, k) {
        var b = el('button', null, text); b.type = 'button';
        b.addEventListener('click', function () {
          data.guess[to] = k; save(); seen = to; sb.sbShow(to);
          box.hidden = false; btns.textContent = '';
          q.textContent = (k === g[2] ? 'You guessed right: ' : 'You guessed “' + g[1][k] + '”. It is: ') + g[1][g[2]] + '.';
          center(sb);
        });
        btns.appendChild(b);
      });
    }, true);
    sb.addEventListener('sbview', function () { if (+sb.dataset.view !== seen) box.hidden = true; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUp); else setUp();
})();

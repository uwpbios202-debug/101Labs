/* Teach me something: if you can teach it, you know it. One idea in the student's own words, how sure they are,
 * a check against the course material, then a second try. One screen at a time. Saved to the student's account.
 * window.TEACH = { key: 'lab1.teach.v1', ideas: [{ t: idea, href: where to check it }] } */
(function () {
  'use strict';
  var C = window.TEACH, root = document.getElementById('teach');
  var S = { idea: '', at: 0, by: {} };
  try { var v = JSON.parse(localStorage.getItem(C.key)); if (v && v.by) S = v; } catch (e) { /* nothing saved, or damaged */ }
  function save() { try { localStorage.setItem(C.key, JSON.stringify(S)); } catch (e) { /* storage full or off: the words stay on the screen */ } }
  function el(tag, text, at) { var e = document.createElement(tag); if (text) e.textContent = text; return Object.assign(e, at || {}); }
  var SURE = ['Not yet', 'With my notes', 'Without anything'], NAMES = ['Pick one idea', 'Teach me', 'How do you see it?', 'Check yourself', 'Teach it again'];
  function mine() { return S.by[S.idea] || (S.by[S.idea] = {}); }
  function chosen() { return C.ideas.filter(function (x) { return x.t === S.idea; })[0]; }
  function go(n) { S.at = n; save(); draw(); window.scrollTo(0, 0); var h = root.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
  function picks(list, now, fn, cls) {
    var d = el('div', '', { className: cls });
    list.forEach(function (t, k) { var b = el('button', t, { type: 'button' }); b.setAttribute('aria-pressed', String(now === k)); b.onclick = function () { fn(k); }; d.append(b); });
    return d;
  }
  function box(field, label) {
    var t = el('textarea', '', { rows: 6, value: mine()[field] || '' });
    t.setAttribute('aria-label', label);
    t.oninput = function () { mine()[field] = t.value; save(); foot(); };
    return t;
  }
  var nextBtn;
  function ready() {
    if (!chosen()) return false;
    var m = mine();
    return S.at === 0 ? true : S.at === 1 ? !!(m.first || '').trim() : S.at === 2 ? m.sure !== undefined : S.at === 3 ? !!(m.gap || '').trim() : true;
  }
  function foot() { if (nextBtn) nextBtn.disabled = !ready(); }
  function draw() {
    if (!chosen()) { S.idea = ''; S.at = 0; }
    var card = el('section', '', { className: 'tm-card' }), h = el('h2', NAMES[S.at], { tabIndex: -1 });
    card.append(h);
    if (S.at) card.append(el('p', S.idea, { className: 'tm-idea' }));
    if (S.at === 0) {
      card.append(el('p', 'Choose something from this lab that you want to be able to explain.'),
        picks(C.ideas.map(function (x) { return x.t; }), C.ideas.map(function (x) { return x.t; }).indexOf(S.idea), function (k) { S.idea = C.ideas[k].t; go(1); }, 'tm-ideas'));
    } else if (S.at === 1) {
      card.append(el('p', 'Close everything. Explain it in your own words, as if I have never heard of it.'), box('first', 'Your explanation'));
    } else if (S.at === 2) {
      card.append(el('p', 'Could you teach it out loud right now?'), picks(SURE, mine().sure, function (k) { mine().sure = k; save(); draw(); }, 'tm-sure'));
    } else if (S.at === 3) {
      card.append(el('p', 'Open the course material, then come back with your browser\'s Back button.'),
        el('a', 'Open the course material', { href: chosen().href, className: 'tm-open' }),
        el('p', 'What did you leave out or get wrong?'), box('gap', 'What you left out or got wrong'));
    } else {
      var m = mine(), first = el('p', m.first || 'Nothing written yet.', { className: 'tm-first' });
      card.append(el('p', 'You rated yourself: ' + (SURE[m.sure] || 'not rated') + '. Now fix what you missed.'),
        el('strong', 'Your first try'), first, el('strong', 'Teach it again'), box('again', 'Your second explanation'),
        el('p', 'Ask yourself: what changed, and would you rate yourself the same way now? In lab, teach it to your group.'));
    }
    var nav = el('div', '', { className: 'tm-nav' }), back = el('button', '‹ Back', { type: 'button', disabled: S.at === 0 });
    back.onclick = function () { go(S.at - 1); };
    nextBtn = null;
    var count = el('span', (S.at + 1) + ' of 5');
    if (S.at < 4) { nextBtn = el('button', 'Next ›', { type: 'button', className: 'go' }); nextBtn.onclick = function () { go(S.at + 1); }; }
    else { nextBtn = null; }
    var last = nextBtn || el('button', 'Teach another', { type: 'button', className: 'go', onclick: function () { S.idea = ''; go(0); } });
    nav.append(back, count, last);
    root.replaceChildren(card, nav);
    foot();
  }
  draw();
})();

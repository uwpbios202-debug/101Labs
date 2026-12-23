/* The Quiz card on the four lipid pages. One question on the screen, number buttons above it, an answer after each one.
   The questions, choices, hints and key are read from fat.html / membrane.html (their Bench5.init), so there is one copy of each.
   Answers are saved where those pages save them (lab5.fat.v1, lab5.membrane.v1), so My Lab 5 Sheet shows them. */
(function () {
  'use strict';
  var L = window.LQ, box = document.getElementById('lq'); if (!L || !box) return;
  var esc = Mastery.esc, quote = Mastery.quote, list = [], at = 0, note = null, hints = {};
  function read() { var x; try { x = JSON.parse(localStorage.getItem(L.key)); } catch (e) {} if (!x || typeof x !== 'object') x = {}; ['v', 'done'].forEach(function (k) { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; }); return x; }
  function keep(id, v, done) { var x = read(); x.v[id] = v; if (done) x.done[id] = 1; try { localStorage.setItem(L.key, JSON.stringify(x)); } catch (e) {} }
  function saved(it) { var v = read().v[it.id]; return v === undefined || v === null ? '' : String(v); }
  function done(it) { return !!read().done[it.id] && saved(it) !== ''; }
  function choice(it) { return it.type === 'ask' || it.type === 'pick'; }
  function hint(it) {
    var all = it.hints || (it.hint ? [it.hint] : []), n = hints[it.id] || 0;
    return all.slice(0, n).map(function (h) { return typeof h === 'string' ? '<p class="lq-hint">Hint: ' + esc(h) + '</p>' : quote(h); }).join('') + (n < all.length ? '<button type="button" data-hint>' + (n ? 'Another hint' : 'Give me a hint') + '</button>' : '');
  }
  function draw(focus) {
    var it = list[at], v = saved(it), ok = done(it), left = list.filter(function (q) { return !done(q); }).length;
    var h = '<div class="lq-nums">' + (list.length > 1 ? list.map(function (q, i) { return '<button type="button" data-q="' + i + '"' + (i === at ? ' aria-current="step"' : '') + ' aria-label="Question ' + (i + 1) + (done(q) ? ', answered' : '') + '">' + (i + 1) + (done(q) ? ' ✓' : '') + '</button>'; }).join('') : '') + '</div>';
    h += '<div class="lq-box"><p class="lq-q" tabindex="-1">' + esc(it.q || it.label) + '</p>';
    if (choice(it)) {
      h += '<div class="sm-btns">' + it.opts.map(function (o, i) { return '<button type="button" data-a="' + i + '" aria-pressed="' + (ok && i === it.a) + '"' + (ok ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
      if (ok) h += '<p class="lq-yes">✓ Yes. ' + (it.x ? esc(it.x) : '') + '</p>' + (it.quote ? quote(it.quote) : '') + (it.quote2 ? quote(it.quote2) : '');
    } else if (it.type === 'num') h += '<div class="sm-btns"><input class="sm-in" inputmode="numeric" aria-label="' + esc(it.label) + '" value="' + esc(v) + '"><span class="lq-unit">' + esc(it.unit) + '</span><button type="button" class="lq-go" data-num>Check</button></div>' + (ok ? '<p class="lq-yes">✓ Yes.</p>' : '');
    else h += '<textarea class="sm-in" rows="2" aria-label="' + esc(it.label) + '" placeholder="' + esc(it.ph || '') + '">' + esc(v) + '</textarea><div class="sm-btns"><button type="button" class="lq-go" data-save>Save my answer</button></div>' + (ok ? '<p class="lq-yes">✓ Saved.</p>' + (it.key ? '<p><b>Compare it with yours:</b></p>' + it.key : '') : '');
    if (note) h += '<p class="lq-no" role="alert">' + esc(note) + '</p>';
    if (!ok) h += '<div class="lq-help">' + hint(it) + '</div>';
    if (ok && left) h += '<div class="sm-btns"><button type="button" class="lq-go" data-more>Next question</button></div>';
    h += '</div>';
    h += left ? '' : '<p class="lq-all">All ' + (list.length > 1 ? list.length + ' answers are' : 'done. Your answer is') + ' on <a href="../postlab/sheet.html">My Lab 5 Sheet</a>.</p>';
    box.innerHTML = h; note = null;
    var f = box.querySelector('.sm-in'); if (f && !choice(it)) f.addEventListener('input', function () { var t = box.querySelector('.lq-yes'); if (t) t.remove(); if (it.type === 'text') keep(it.id, f.value); });
    if (f && f.tagName === 'INPUT') f.addEventListener('keydown', function (e) { if (e.key === 'Enter') box.querySelector('[data-num]').click(); });
    if (focus) box.querySelector('.lq-q').focus({ preventScroll: true });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'), it = list[at]; if (!b) return;
    if (b.hasAttribute('data-q')) { at = +b.getAttribute('data-q'); draw(true); }
    else if (b.hasAttribute('data-more')) { do { at = (at + 1) % list.length; } while (done(list[at])); draw(true); }
    else if (b.hasAttribute('data-hint')) { hints[it.id] = (hints[it.id] || 0) + 1; draw(); }
    else if (b.hasAttribute('data-a')) { var i = +b.getAttribute('data-a'); if (i === it.a) keep(it.id, i, true); else { note = 'Not yet. Try again.'; hints[it.id] = Math.max(1, hints[it.id] || 0); } draw(); }
    else if (b.hasAttribute('data-num')) { var t = box.querySelector('.sm-in').value.trim(), n = /^\d+$/.test(t) ? +t : ({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 })[t.toLowerCase()], bad = n === undefined ? 'Type a number.' : it.check(n); if (bad) { note = 'Not yet. ' + bad; draw(); box.querySelector('.sm-in').value = t; } else { keep(it.id, String(n), true); draw(); } }
    else if (b.hasAttribute('data-save')) { var w = box.querySelector('.sm-in').value.trim(); if (!w) { note = 'Write something first, even a rough idea.'; draw(); } else { keep(it.id, w, true); draw(); } }
  });
  fetch(L.from).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    var code = [].map.call(new DOMParser().parseFromString(t, 'text/html').scripts, function (s) { return s.textContent; }).filter(function (s) { return s.indexOf('Bench5.init(') > -1; })[0], cfg;
    new Function('Bench5', code)({ init: function (c) { cfg = c; } });
    var all = {}; cfg.steps.forEach(function (st) { (st.seq || []).forEach(function (it) { all[it.id] = it; }); });
    list = L.ids.map(function (i) { return all[i]; }); at = Math.max(0, list.findIndex(function (it) { return !done(it); })); draw(); window.__lq = list;
  }).catch(function () { box.innerHTML = '<p class="lq-no">The quiz did not load. Reload the page.</p>'; });
})();

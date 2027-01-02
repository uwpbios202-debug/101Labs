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
    var h = el('h1', 'Lab ' + lab.n + ' · ' + NAME[0] + ' ');
    h.append(el('span', NAME[1]));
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
        if (!d[r[0]]) next = false;
      });
    }
    root.replaceChildren(h);
    if (note) root.append(el('p', note, { className: 'note' }));
    root.append(ol);
    window.addEventListener('storage', function (e) { if (e.key === KEY) show(); });
    window.addEventListener('pageshow', show);
    show();
  }).catch(function () { root.replaceChildren(el('p', 'The steps did not load. Reload the page.', { role: 'alert' })); });
})();

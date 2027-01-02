/* Lab 1 MindMirror: one question on the screen, with a progress bar; where there is room, the seven part names sit together beside the microscope. The page's own questions and grading are unchanged.
 * Answers and the place are saved in lab1.mindMirror.v1 (they follow the student's account). Raise ?v= in mindmirror.html when this changes. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var g = document.getElementById('answer17').closest('.question'); g.parentNode.appendChild(g);   // list the parts A to G
  var KEY = 'lab1.mindMirror.v1', cards = [].slice.call(document.querySelectorAll('.question')), content = document.querySelector('.content'), end = document.querySelector('.submit-section'), at = 0, S = {};
  var fields = [].slice.call(document.querySelectorAll('.content input, .content select')).filter(function (f) { return !f.readOnly && (f.id || f.name); });
  function name(f) { return f.type === 'checkbox' ? f.name + ':' + f.value : f.id; }
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }

  var style = document.createElement('style');
  style.textContent = '.mm-off{display:none!important}' +
    '.mm-bar{display:flex;align-items:center;gap:10px;margin:0 0 8px}.mm-bar b{white-space:nowrap;color:#00502f}.mm-bar div{flex:1;height:12px;background:#DBD9D6;border-radius:6px;overflow:hidden}.mm-bar i{display:block;height:100%;background:#016836}' +
    '.mm-nav{display:flex;justify-content:space-between;gap:10px;margin:8px 0}.mm-nav button{min-height:48px;padding:8px 22px;font:700 1rem system-ui,sans-serif;border-radius:10px;border:2px solid #016836;background:#fff;color:#016836;cursor:pointer}.mm-nav .go{background:#016836;color:#fff}.mm-nav button:disabled{visibility:hidden}' +
    '@media (max-width:768px){.mm-scope{max-width:250px}}' +
    // tablets and half-screen windows have room for the question beside the photo
    '@media (min-width:600px) and (max-width:768px){.mm-grid{grid-template-columns:minmax(0,280px) minmax(0,1fr)}.mm-scope{max-width:none;margin:0}}' +
    '.mm-short{display:none}.mm-many .mm-long{display:none}.mm-many .mm-short{display:inline}' +
    '.mm-many .question{flex-wrap:nowrap;align-items:flex-start;gap:8px;margin:0 0 4px;padding:3px 8px}.mm-many .question-title{flex:0 0 20px;line-height:40px}' +
    '.mm-many .question .input-group{flex:1 1 auto;min-width:0;gap:4px 6px}.mm-many .text-input{flex:1 1 90px}.mm-many .check-btn{padding:6px 10px}';
  document.head.appendChild(style);

  var grid = document.querySelector('.mm-grid'), parts = cards.filter(function (c) { return grid.contains(c); }), room = window.matchMedia('(min-width:600px)');
  parts.forEach(function (c) {
    var h = c.querySelector('.question-title'), long = document.createElement('span'), short = document.createElement('span'), letter = h.textContent.trim().replace(/:$/, '').slice(-1);
    long.className = 'mm-long'; while (h.firstChild) long.appendChild(h.firstChild);
    short.className = 'mm-short'; short.textContent = letter; if (letter === 'G') short.style.color = '#6a1b9a';
    h.appendChild(long); h.appendChild(short); c.querySelector('input').setAttribute('aria-label', 'Name of part ' + letter);
  });
  // the screens: each is the list of questions shown together
  function screens() { return room.matches ? [parts].concat(cards.slice(parts.length).map(function (c) { return [c]; })) : cards.map(function (c) { return [c]; }); }
  function where() { var s = screens(), k = 0; while (k < s.length - 1 && s[k].indexOf(cards[at]) < 0) k++; return { s: s, k: k }; }
  function step(d) { var w = where(), to = w.s[w.k + d]; if (to) show(cards.indexOf(to[0]), true); }
  var bar = document.createElement('div'); bar.className = 'mm-bar'; bar.innerHTML = '<b id="mmCount" aria-live="polite"></b><div aria-hidden="true"><i></i></div>';
  content.insertBefore(bar, content.firstChild);
  var nav = document.createElement('div'); nav.className = 'mm-nav'; nav.innerHTML = '<button type="button" id="mmBack">← Back</button><button type="button" class="go" id="mmOn">Next question →</button>';
  content.insertBefore(nav, end);

  function save() {
    var v = {}; fields.forEach(function (f) { if (f.type === 'checkbox') { if (f.checked) v[name(f)] = 1; } else if (f.value) v[name(f)] = f.value; });
    var c = [].slice.call(document.querySelectorAll('.check-btn')).map(function (b) { return b.dataset.question; }).filter(function (n) { return document.getElementById('feedback' + n).style.display === 'block'; });
    try { if (Object.keys(v).length || at) localStorage.setItem(KEY, JSON.stringify({ v: v, c: c, at: at })); else localStorage.removeItem(KEY); } catch (e) { /* private window */ }
  }
  function show(i, move) {
    at = Math.max(0, Math.min(cards.length - 1, i));
    var w = where(), now = w.s[w.k], first = cards.indexOf(now[0]) + 1, upto = first + now.length - 1, last = w.k === w.s.length - 1;
    cards.forEach(function (c) { c.classList.toggle('mm-off', now.indexOf(c) < 0); });
    grid.classList.toggle('mm-many', now.length > 1);
    [].forEach.call(document.querySelectorAll('.content > .section'), function (s) { s.classList.toggle('mm-off', !s.contains(now[0])); });
    document.getElementById('mmCount').textContent = (now.length > 1 ? 'Questions ' + first + '–' + upto : 'Question ' + first) + ' of ' + cards.length;
    bar.querySelector('i').style.width = upto / cards.length * 100 + '%';
    document.getElementById('mmBack').disabled = !w.k;
    document.getElementById('mmOn').classList.toggle('mm-off', last);
    document.getElementById('submitBtn').classList.toggle('mm-off', !last);
    document.getElementById('mmNext').classList.toggle('mm-off', !last);
    if (move) { window.scrollTo(0, 0); save(); }
  }

  var v = S.v || {};
  fields.forEach(function (f) { if (f.type === 'checkbox') f.checked = !!v[name(f)]; else if (v[name(f)] !== undefined) f.value = v[name(f)]; });
  var mid = document.getElementById('answer9b-flipped1'); if (mid.value) mid.dispatchEvent(new Event('input'));
  (S.c || []).forEach(function (n) { var b = document.querySelector('.check-btn[data-question="' + n + '"]'); if (b) b.click(); });
  show(+S.at || 0);
  setTimeout(function () { window.scrollTo(0, 0); }, 50);

  document.getElementById('mmBack').onclick = function () { step(-1); };
  document.getElementById('mmOn').onclick = function () { step(1); };
  room.addEventListener('change', function () { show(at); });
  content.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; var card = e.target.closest('.question'), b = card && card.querySelector('.check-btn'); if (b) { e.preventDefault(); b.click(); } });
  ['input', 'change', 'click'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(save, 0); }); });
});

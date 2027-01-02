/* Lab 1 MindMirror: one question on the screen, with a progress bar. The page's own questions and grading are unchanged.
 * Answers and the place are saved in lab1.mindMirror.v1 (they follow the student's account). Raise ?v= in mindmirror.html when this changes. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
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
    '@media (min-width:600px) and (max-width:768px){.mm-grid{grid-template-columns:minmax(0,300px) minmax(0,1fr)}.mm-scope{max-width:none;margin:0}}';
  document.head.appendChild(style);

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
    cards.forEach(function (c, k) { c.classList.toggle('mm-off', k !== at); });
    [].forEach.call(document.querySelectorAll('.content > .section'), function (s) { s.classList.toggle('mm-off', !s.contains(cards[at])); });
    var last = at === cards.length - 1;
    document.getElementById('mmCount').textContent = 'Question ' + (at + 1) + ' of ' + cards.length;
    bar.querySelector('i').style.width = (at + 1) / cards.length * 100 + '%';
    document.getElementById('mmBack').disabled = !at;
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

  document.getElementById('mmBack').onclick = function () { show(at - 1, true); };
  document.getElementById('mmOn').onclick = function () { show(at + 1, true); };
  content.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; var b = cards[at].querySelector('.check-btn'); if (b) { e.preventDefault(); b.click(); } });
  ['input', 'change', 'click'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(save, 0); }); });
});

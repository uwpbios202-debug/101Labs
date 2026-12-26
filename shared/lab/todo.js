/* "1 Study, 2 Name as many as you can": tells the student that number 2 must be done before Next step opens (Stephen, 12/25/2026).
 * A gold "To do" tag on button 2, a gold line that says why Next step is locked, and both flash when the student taps the locked button.
 * Works by itself on every step with .ways [data-way=name] (know.js, Lab 6 The Leaf). Load after bench.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var stage = document.getElementById('stage') || document.querySelector('main'); if (!stage || !window.__mastery) return;
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .td-tag{display:inline-block;margin-left:8px;padding:0 9px;border:2px solid #000;border-radius:99px;background:#FFD100;color:#000;font-size:.95rem;line-height:1.5;font-weight:800}.lb main .td-say{flex:0 0 100%;box-sizing:border-box;margin:6px 0;padding:6px 10px;border:2px solid #000;border-radius:8px;background:#FFD100;color:#000;line-height:1.35}' +
  '.lb main .td-lock #next:disabled{pointer-events:none}.lb main .td-lock{cursor:pointer}@media not (prefers-reduced-motion:reduce){.td-tag{animation:td-p 1.1s ease-in-out 6 alternate}.td-hit{animation:td-s .5s ease-in-out 2}}@keyframes td-p{to{transform:scale(1.12);box-shadow:0 0 0 5px rgba(255,209,0,.45)}}@keyframes td-s{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}</style>');
function put() {
  var now = document.querySelector('#stage .now'), tab = now && now.querySelector('.ways [data-way="name"]'), next = document.getElementById('next'), nav = next && next.closest('.nextrow'), say = document.querySelector('.td-say'); if (!nav) return;
  if (!tab || !next.disabled) { if (say) say.remove(); nav.classList.remove('td-lock'); return; }
  if (!tab.querySelector('.td-tag')) tab.insertAdjacentHTML('beforeend', ' <span class="td-tag">To do</span>');
  if (!say) { say = document.createElement('p'); say.className = 'td-say'; say.setAttribute('role', 'status'); }
  if (say.nextElementSibling !== nav) nav.before(say);
  var naming = tab.getAttribute('aria-pressed') === 'true', save = now.querySelector('[data-table]'), t = naming ? '<b>To do:</b> type every name you know. Then tap <b>' + (save ? save.textContent.trim() : 'Save and go on') + '</b>.' : '<b>Next step is locked.</b> When you are ready, do number 2: <b>Name as many as you can</b>.';
  if (say.getAttribute('data-t') !== t) { say.setAttribute('data-t', t); say.innerHTML = t; } nav.classList.add('td-lock');
}
document.querySelector('main').addEventListener('click', function (e) {
  var nav = e.target.closest('.td-lock'), n = document.getElementById('next'); if (!nav || !n.disabled) return;
  var r = n.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
  [document.querySelector('.td-say'), document.querySelector('.ways [data-way="name"]')].forEach(function (x) { if (!x) return; x.classList.remove('td-hit'); void x.offsetWidth; x.classList.add('td-hit'); });
});
new MutationObserver(put).observe(document.querySelector('main'), { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'disabled'] }); put();
})();

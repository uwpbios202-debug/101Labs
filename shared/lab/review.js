/* A Review button next to Check: opens a Pre-Lab picture on top of the page, and closes again. Nothing on the page moves or is lost (Stephen, 12/25/2026).
 * Load after bench.js: LabReview({ 'lead of the question': { title, q, make: a { type: 'model' } make, own: function () { html under the picture }, back: 'Back to my table', href: 'the full Pre-Lab' } }).
 * Only where a Pre-Lab picture helps with the question. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .rv-open{margin:0}dialog.rv{width:min(96vw,1180px);max-height:94vh;box-sizing:border-box;padding:12px 16px;border:3px solid var(--g,#00502f);border-radius:14px;background:#fff;color:#000;overflow:auto;overscroll-behavior:contain}dialog.rv::backdrop{background:rgba(0,0,0,.6)}' +
  '.lb main .rv h2{margin:0;font-size:1.3rem}.lb main .rv-top{position:sticky;top:-12px;z-index:3;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:-12px 0 6px;padding:10px 0 6px;background:#fff}.lb main .rv-top button{margin:0}.lb main .rv p{margin:4px 0 8px}</style>');
window.LabReview = function (list) {
  var main = document.querySelector('main'), d = null;
  function open(r) {
    var y = window.scrollY, from = document.activeElement; if (d) d.remove();
    d = document.createElement('dialog'); d.className = 'rv'; d.setAttribute('aria-labelledby', 'rvT');
    d.innerHTML = '<div class="rv-top"><h2 id="rvT">Review: ' + r.title + '</h2><button type="button" class="go" data-rv-close>' + (r.back || 'Back to my question') + '</button></div>' + (r.q ? '<p>' + r.q + '</p>' : '') + '<div data-rv-pic></div>' + (r.own ? r.own() : '') + '<p><a href="' + r.href + '" target="_blank" rel="noopener">Open the full Pre-Lab in a new tab</a></p>';
    main.appendChild(d); r.make(d.querySelector('[data-rv-pic]'), null, null);
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-rv-close]')) d.close(); });
    d.addEventListener('close', function () { d.remove(); d = null; window.scrollTo(0, y); if (from && from.isConnected) from.focus({ preventScroll: true }); });
    d.showModal(); d.scrollTop = 0;
  }
  function put() {
    var now = document.querySelector('#stage .now'), lead = now && now.querySelector('#nowLead'), r = lead && list[lead.textContent.trim()]; if (!r || now.querySelector('.rv-open')) return;
    var go = now.querySelectorAll('.row > .go'), row = go.length ? go[go.length - 1].parentNode : null;
    if (!row) { row = document.createElement('div'); row.className = 'row'; now.appendChild(row); }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'rv-open'; b.textContent = 'Review: ' + (r.short || r.title); b.onclick = function () { open(r); }; row.appendChild(b);
  }
  new MutationObserver(put).observe(main, { childList: true, subtree: true }); put();
};
})();

/* Lab 10 Pre-Lab only, for attention and self-checking (Stephen's yes, 12/27/2026). Shared files are not changed.
 * Genes and Crosses: the five core steps come first, the rest are "Extra"; what you will be able to do; "sure and wrong" at the end; study tables show one row.
 * Words: one card at a time. Journeys: a stop shows its first line and the question; the rest opens on a tap. */
(function () {
'use strict';
var CORE = ['Alleles on chromosomes', 'One pair apart', 'How gametes form', 'The Punnett square', 'Two genes, 4 kinds of gametes'];
var NEXT = { 'How gametes form': 'Next: the Punnett square.', 'The Punnett square': 'Next: two genes at once.', 'From parents to offspring': 'Next: what you see, and which alleles are there.', 'Phenotype and genotype': 'Next: degrees of dominance.' };
var css = document.createElement('style');
css.textContent = '.f10{border:2px solid #000;border-radius:12px;padding:10px 14px;margin:0 0 10px;background:#fffbe6;color:#000}.f10 ul{margin:6px 0;padding-left:1.2em}.f10 p{margin:6px 0}' +
  '.know .learn tbody tr[data-k]:not(.on){display:none}.w-list.one .w-box:not(.cur){display:none}.stop-more summary{cursor:pointer;font-weight:700;padding:10px 0;min-height:44px}';
document.head.appendChild(css);
// ---- Genes and Crosses ----
window.FOCUS10 = function (steps) {
  var by = {}; steps.forEach(function (s) { by[s.name] = s; });
  var core = CORE.map(function (n) { return by[n]; }), back = steps.filter(function (s) { return s.back; }), extra = steps.filter(function (s) { return !s.back && core.indexOf(s) < 0; });
  extra.forEach(function (s) { if (NEXT[s.name]) s.doneMsg = NEXT[s.name]; s.name = 'Extra: ' + s.name; });
  core.forEach(function (s) { if (NEXT[s.name]) s.doneMsg = NEXT[s.name]; });
  var all = core.concat(extra, back), tasks = core.reduce(function (n, s) { return n + (s.seq || []).length; }, 0);
  function card(stage, html) { var old = stage.querySelector('.f10'); if (old) old.remove(); var d = document.createElement('div'); d.className = 'f10'; d.innerHTML = html; stage.insertBefore(d, stage.firstChild); return d; }
  function after(s, fn) { var was = s.mount; s.mount = function (stage, api, b) { if (was) was.call(s, stage, api, b); fn(stage, api, b); }; }
  after(core[0], function (stage) {
    card(stage, '<p><b>After this you can:</b></p><ul><li>say how two alleles differ</li><li>make a parent’s gametes</li><li>cross them in a Punnett square</li><li>list the gametes for two genes</li></ul><p><b>Must do:</b> steps 1 to 5 (' + tasks + ' tasks). <b>Extra:</b> steps 6 to 9.</p>');
  });
  after(back[0], function (stage, api, b) {
    var S = b.S(), miss = [];
    all.forEach(function (st, i) { (st.seq || []).forEach(function (it) { if (S.sure[it.id] === 'sure' && S.first[it.id] === false) miss.push({ i: i, id: it.id, name: (it.lead || st.name) + ' (step ' + (i + 1) + ')' }); }); });
    var d = card(stage, miss.length ? '<p><b>You were sure, and it was wrong.</b> Go back to these:</p><div class="row">' + miss.map(function (m, k) { return '<button type="button" data-miss10="' + k + '">' + m.name + '</button>'; }).join('') + '</div>' : '<p><b>No “sure and wrong” answers so far.</b></p>');
    d.addEventListener('click', function (e) { var t = e.target.closest('[data-miss10]'); if (!t) return; var m = miss[+t.getAttribute('data-miss10')]; b.go(m.i, m.id); });
  });
  return all;
};
// ---- the other pages: tidy what the shared code draws, each time it draws ----
var at = 0;
function tidy() {
  document.querySelectorAll('.know .learn').forEach(function (box) { if (!box.hidden && !box.querySelector('tr.on')) { var r = box.querySelector('tbody tr[data-k]'); if (r) r.click(); } });
  document.querySelectorAll('.w-list').forEach(function (list) {
    if (list.dataset.f10) return; list.dataset.f10 = 1;
    var boxes = list.querySelectorAll('.w-box'), nav = document.createElement('div'); nav.className = 'row'; list.parentNode.insertBefore(nav, list);
    function show(one) {
      list.classList.toggle('one', one); var tip = list.parentNode.querySelector('.w-word span'); if (tip) tip.style.display = one ? 'none' : ''; at = Math.max(0, Math.min(boxes.length - 1, at)); boxes.forEach(function (x, i) { x.classList.toggle('cur', i === at); });
      nav.innerHTML = one ? '<button type="button" data-f="-1"' + (at ? '' : ' disabled') + '>← Back</button><b>' + (at + 1) + ' of ' + boxes.length + '</b><button type="button" class="go" data-f="1"' + (at < boxes.length - 1 ? '' : ' disabled') + '>Next word →</button><button type="button" data-f="all">Show all</button>' : '<button type="button" data-f="one">One at a time</button>';
    }
    nav.addEventListener('click', function (e) { var t = e.target.closest('[data-f]'); if (!t) return; var k = t.getAttribute('data-f'); if (k === 'all') show(false); else { if (k !== 'one') at += +k; show(true); var f = nav.querySelector('[data-f="' + k + '"]:not([disabled])') || nav.querySelector('button:not([disabled])'); if (f) f.focus({ preventScroll: true }); } });
    show(true);
  });
  document.querySelectorAll('.stop').forEach(function (s) {
    if (s.parentNode.classList.contains('stop-more')) return;
    var d = document.createElement('details'); d.className = 'stop-more'; d.innerHTML = '<summary>Tell me more about this stop</summary>'; s.parentNode.insertBefore(d, s); d.appendChild(s);
  });
}
var waiting = false;
new MutationObserver(function () { if (waiting) return; waiting = true; setTimeout(function () { waiting = false; tidy(); }, 0); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();

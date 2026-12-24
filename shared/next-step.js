/* The "Next: ..." button for a page that has no way on of its own (12/23/2026).
 *   <script src="/101Labs/shared/next-step.js" data-in="footer"></script>
 * data-in      where the button goes: the end of this element (an existing row, so the page gets no taller)
 * data-before  or: on its own slim row before this element
 * data-end     while this element is on the screen the button moves into it (the "Quiz Complete" box of the video quizzes)
 * The next step is read from shared/labs.json, the same list as the navbar, so a new or moved step needs no change here.
 * On a page with its own Next (#next) the button takes its place on the last step. */
(function () {
  'use strict';
  var me = document.currentScript, BASE = '/101Labs/', NAME = { pre: 'Pre-Lab', 'in': 'In-Lab', post: 'Post-Lab' };
  var COLOR = { pre: '#4B2E83', 'in': '#016836', post: '#00626E' }, ORDER = ['pre', 'in', 'post'];
  function file(h) { return h.split('#')[0]; }
  function find(labs) {
    var here = decodeURIComponent(location.pathname).split(BASE)[1] || '', out = null;
    labs.forEach(function (lab) {
      var all = [];
      ORDER.forEach(function (g) { ((lab.stages || {})[g] || []).forEach(function (s) { all.push([g, s]); }); });
      all.forEach(function (x, i) { if (file(x[1].href) === here && all[i + 1] && file(all[i + 1][1].href) !== here) out = { from: x[0], to: all[i + 1][0], step: all[i + 1][1] }; });
    });
    return out;
  }
  function start(labs) {
    var n = find(labs); if (!n) return;
    var css = document.createElement('style');
    css.textContent = '.nx-row{display:flex;justify-content:flex-end;margin:6px 0 0;padding:0 8px}.modules-section>a.nx-go,main>a.nx-go{display:flex;width:fit-content}' +
      'a.nx-go{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:44px;max-width:100%;margin:0 0 0 auto;align-self:center;padding:6px 16px;border-radius:10px;border:2px solid ' + COLOR[n.to] + ';' +
      'background:' + COLOR[n.to] + ';color:#fff!important;font:700 1rem/1.25 Inter,system-ui,sans-serif;text-align:center;text-decoration:none!important}' +
      '.question-section>a.nx-go{margin-top:8px}.note>a.nx-go{margin-left:10px}a.nx-go:hover,a.nx-go:focus-visible{outline:3px solid #FFD100;outline-offset:1px}' +
      '#next:not([hidden])~a.nx-go{display:none}@media print{.nx-row,a.nx-go{display:none!important}}';
    document.head.appendChild(css);
    var a = document.createElement('a'), row = null, before = me.getAttribute('data-before'), end = me.getAttribute('data-end');
    a.className = 'nx-go'; a.href = BASE + n.step.href.split('#').map(encodeURI).join('#');
    a.textContent = 'Next: ' + (n.to !== n.from ? NAME[n.to] + ' · ' : '') + n.step.label + ' →';
    if (before) { row = document.createElement('div'); row.className = 'nx-row'; row.appendChild(a); }
    function put() {
      if (before) { var b = document.querySelector(before); if (b && b.previousElementSibling !== row) b.parentNode.insertBefore(row, b); return; }
      var e = end && document.querySelector(end), box = e && e.offsetParent ? e : document.querySelector(me.getAttribute('data-in'));
      if (box && a.parentNode !== box) box.appendChild(a);
    }
    put();
    // some pages draw their rows again after a tap
    new MutationObserver(put).observe(document.body, { childList: true, subtree: true, attributes: !!end, attributeFilter: end ? ['class'] : undefined });
  }
  fetch(BASE + 'shared/labs.json').then(function (r) { return r.json(); }).then(start).catch(function () {});
})();

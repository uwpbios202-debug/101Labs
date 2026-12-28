/* Lab 9, for attention and phones (Stephen's yes, 12/27/2026). Shared files are not changed. Load after bench.js, before the page calls LabBench.init.
 * Phone: the picture is above the words in a film; a journey stop shows its first line and the question; quiz pictures are not higher than the answers allow.
 * Meiosis Pre-Lab: what you will be able to do, Must do and Extra, and where to stop. */
(function () {
'use strict';
var css = document.createElement('style');
css.textContent = '.f9{border:2px solid #000;border-radius:12px;padding:10px 14px;margin:0 0 10px;background:#fffbe6;color:#000}.f9 p{margin:6px 0}.f9 ul{margin:6px 0;padding-left:1.2em}' +
  '.stop-more summary{cursor:pointer;font-weight:700;padding:10px 0;min-height:44px}' +
  '.f9 summary{cursor:pointer;font-weight:700;min-height:30px}' +
  '@media(max-width:899px){body.lb main .where .wayf{display:none}body.lb main .fm>.fp{order:-1}body.lb main .fm .fp svg{max-height:34vh}' +
  'body.lb main .now figure:not(:has(.dot)):not(:has(.here)) img{max-height:30vh;width:auto;max-width:100%;display:block;margin-left:auto;margin-right:auto}}';
document.head.appendChild(css);
function tidy() {
  document.querySelectorAll('#stage .stop').forEach(function (s) {
    if (s.parentNode.classList.contains('stop-more')) return;
    var d = document.createElement('details'); d.className = 'stop-more'; d.innerHTML = '<summary>Tell me more about this stop</summary>'; s.parentNode.insertBefore(d, s); d.appendChild(s);
  });
}
var waiting = false;
new MutationObserver(function () { if (waiting) return; waiting = true; setTimeout(function () { waiting = false; tidy(); }, 0); }).observe(document.documentElement, { childList: true, subtree: true });
// ---- the Meiosis Pre-Lab: its story order stays; only the signs are new ----
var STOP = { 2: 'Good place to stop. Your answers are kept.', 5: 'Good place to stop. Your answers are kept.', 8: 'That was the last Must do step. The two life cycles are Extra.' };
var init = window.LabBench && LabBench.init;
if (init) LabBench.init = function (cfg) {
  if (cfg && cfg.key === 'lab9.meiosis.v1' && cfg.steps) {
    var s = cfg.steps, must = 0, extra = [];
    s.forEach(function (st, i) { var n = (st.seq || []).length; if (/^Life cycle/.test(st.name)) { extra.push(i + 1); st.name = 'Extra: ' + st.name; } else if (!st.back) must += n; if (STOP[i]) st.doneMsg = STOP[i] + (st.doneMsg ? ' ' + st.doneMsg : ''); });
    var first = s[0], was = first.mount;
    first.mount = function (stage) {
      if (was) was.apply(this, arguments);
      if (stage.querySelector('.f9')) return;
      var d = document.createElement('details'); d.className = 'f9';
      d.innerHTML = '<summary>What you will learn. Must do: ' + must + ' tasks</summary><p><b>After this you can:</b></p><ul><li>say why an egg and a sperm have half</li><li>follow one cell to four</li><li>say why the four are different</li></ul><p><b>Extra:</b> steps ' + extra.join(' and ') + ', the life cycles.</p><p><b>Good places to stop:</b> after step 3 and after step 6.</p>';
      stage.insertBefore(d, stage.firstChild);
    };
  }
  return init.apply(this, arguments);
};
})();

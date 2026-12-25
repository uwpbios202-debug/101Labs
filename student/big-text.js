/* Big letters: a student can make the text of the phone or the browser up to twice as big. This measures the real letters (the size in the style
 * sheet does not change on a phone) and puts the class "bigtext" on the page when few letters fit in one line. The rules for it are at the end of planner.css. */
(function () {
'use strict';
function measure() {
  var e = document.createElement('span'); e.textContent = '0000000000'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;font-size:1rem;letter-spacing:0;white-space:nowrap';
  document.body.appendChild(e); var w = e.getBoundingClientRect().width; e.remove();
  var fit = document.documentElement.clientWidth / w;   // 10 normal letters are about 100 px. From 140 on they were made bigger: then a tablet needs the simple order too
  if (w) document.documentElement.classList.toggle('bigtext', fit < 2.4 || (w >= 140 && fit < 5.5));
}
measure();
window.addEventListener('resize', measure); window.addEventListener('load', measure); window.addEventListener('pageshow', measure);
})();

/* Lab 9, Testis, "Practice on a photo": once the student has named the tubule, every tubule in the photo lights up, one after another, and stays.
 * Stephen, 12/27/2026. Traced on ../images/testis_photo.jpg (1157 x 868). Not before the answer: it would give it away. */
(function () {
'use strict';
var T = ['M0 22Q30 0 140 0Q122 80 136 180Q150 270 126 330Q75 372 0 378Z',
  'M178 130Q205 55 265 18Q320 0 420 0L700 0Q766 25 758 70Q720 120 590 196Q490 250 395 272Q285 272 222 240Q170 190 178 130Z',
  'M656 232Q690 182 790 108Q870 40 935 0L1157 0L1157 222Q1080 270 960 303Q850 320 750 306Q660 285 656 232Z',
  'M0 500Q90 430 230 368Q390 290 505 274Q610 268 655 312Q675 370 620 445Q540 540 430 610Q280 700 90 772L0 792Z',
  'M570 575Q585 500 660 420Q750 335 855 325Q975 318 1040 372Q1085 435 1040 505Q975 590 850 625Q720 650 630 630Q570 610 570 575Z',
  'M500 868Q640 750 800 665Q960 590 1060 512L1157 437L1157 645Q1030 735 830 868Z',
  'M0 795Q90 758 215 765Q325 785 326 828Q320 855 300 868L0 868Z',
  'M862 868Q990 765 1157 668L1157 798Q1060 840 1000 868Z'];
var css = document.createElement('style');
css.textContent = '.tubes{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.tubes path{fill:#FFD100;fill-opacity:.16;stroke:#FFD100;stroke-width:9;stroke-linejoin:round}.tubes .e{stroke:#000;stroke-width:15;fill:none}' +
  '@media not (prefers-reduced-motion:reduce){.tubes g{animation:tube-on .5s ease-out both}}@keyframes tube-on{from{opacity:0}}.tubesay{margin:8px 0;color:#000;font-weight:700}';
document.head.appendChild(css);
function draw(pw) {
  var old = pw.querySelector('.tubes'); if (old) old.remove();
  pw.querySelector('img').insertAdjacentHTML('afterend', '<svg class="tubes" viewBox="0 0 1157 868" preserveAspectRatio="none" aria-hidden="true">' + T.map(function (d, i) { return '<g style="animation-delay:' + (.3 + i * .6) + 's"><path class="e" d="' + d + '"/><path d="' + d + '"/></g>'; }).join('') + '</svg>');
}
function look() {
  var img = document.querySelector('#stage .now .pw img[src*="testis_photo"]'); if (!img) return;
  var now = img.closest('.now'), pw = img.closest('.pw');
  var named = [].some.call(now.querySelectorAll('button,li'), function (e) { return /✓\s*seminiferous tubule/i.test(e.textContent); });
  if (!named || pw.querySelector('.tubes')) return;
  draw(pw);
  var old = now.querySelector('.tubesay'); if (old) old.remove();
  var d = document.createElement('div'); d.className = 'tubesay'; d.innerHTML = '<p>Each gold shape is one seminiferous tubule. Count them: 8, some cut off by the edge.</p><div class="row"><button type="button">↻ Show the tubules again</button></div>';
  (pw.closest('figure') || pw).insertAdjacentElement('afterend', d);
  d.querySelector('button').addEventListener('click', function () { draw(pw); });
}
var waiting = false;
new MutationObserver(function () { if (waiting) return; waiting = true; setTimeout(function () { waiting = false; look(); }, 60); }).observe(document.body, { childList: true, subtree: true });
look();
})();

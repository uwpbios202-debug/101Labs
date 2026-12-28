/* Read first: the lab manual's own words, one short card on the screen. On the Scientific Method and Pseudoscience pages.
 * <div id="readCards" data-set="method"></div>  Nothing is saved and nothing waits for it. Raise ?v= in both pages when this changes. */
(function () {
'use strict';
var SETS = {
  method: [
    ['What is science?', '“Science is a way of asking and answering questions about the physical world.”', '1-3'],
    ['What makes science different?', '“… only in science are the hypotheses <b>put to the test</b>.”', '1-4'],
    ['Hypothesis', '“Scientists propose <b>possible answers</b> called hypotheses, to the question.” A hypothesis is also called an “explanation on trial”.', '1-3'],
    ['Can it be proven?', '“A hypothesis can be proven to be false (rejected) but a hypothesis can <b>never be proven to be correct</b>.”', '1-4'],
    ['Theory', 'A theory explains <b>how and why</b>. <b>Many disciplines come to the same conclusion.</b> The manual adds that theories are “supported by a <b>large body of evidence</b>.”', '1-4'],
    ['Natural law and scientific law', 'A <b>natural law</b> is the regularity in nature itself; a <b>scientific law</b> is our description of it, and it can be <b>revised</b> when new observations require it. The natural law itself does not change. <b>A theory does not turn into a law</b>, although manual p. 1-4 words it that way. <a href="/101Labs/01_Science_of_Biology/prelab/laws-theories.html">How your instructor teaches it</a>', '1-4'],
    ['Who checks the results?', 'Results are reported so that “anyone with the proper equipment can <b>verify</b> the results. Scientific results, in other words, must be <b>reproducible</b>.”', '1-5']],
  pseudo: [
    ['The test that defines science', '“If an idea <b>cannot be tested</b>, it simply isn’t part of science.”', '1-2'],
    ['Pseudoscience', '“Pseudoscience lies outside the domain of science, in the realm of <b>belief</b> or dogma.”', '1-2'],
    ['Examples', '“creationism, extrasensory perception (ESP), UFOs, astrology, crystal power, reincarnation”', '1-2'],
    ['Do not mix them up', '<b>Astrology</b> is a pseudoscience. <b>Astronomy</b> “is a natural science that studies celestial objects (planets, moon, stars, galaxies, comets)”.', '1-2']]
};
var box = document.getElementById('readCards'), L = SETS[box.dataset.set], at = 0, css = document.createElement('style');
css.textContent = '#readCards{background:#fff;color:#000;border:2px solid #4B2E83;border-radius:10px;padding:8px 14px;margin:0 0 8px}#readCards h2{margin:0;padding:0;border:0;background:none;font-size:1.15rem;line-height:1.3;color:#4B2E83}#readCards h2:focus{outline:none}#readCards p{margin:4px 0;font-size:1.05rem;line-height:1.45;color:#000;max-width:900px}' +
  '#readCards .rc-foot{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}#readCards .rc-foot span{font-weight:700;margin-right:auto}#readCards button{min-height:44px;margin:0;padding:6px 16px;border:2px solid #4B2E83;border-radius:8px;background:#fff;color:#4B2E83;font:inherit;font-weight:700;cursor:pointer}#readCards button.on{background:#4B2E83;color:#fff}@media(max-width:600px){#readCards .rc-foot span{flex:1 1 100%}#readCards button.on{margin-left:auto}}';
document.head.appendChild(css);
function show(focus) {
  var c = L[at], last = at === L.length - 1;
  box.innerHTML = '<h2 tabindex="-1">' + c[0] + '</h2><p>' + c[1] + '</p><div class="rc-foot"><span>Read first: ' + (at + 1) + ' of ' + L.length + ' · manual p. ' + c[2] + '</span>' + (at ? '<button type="button" data-go="-1">Back</button>' : '') + '<button type="button" class="on" data-go="1">' + (last ? 'Read again' : 'Next card') + '</button></div>';
  box.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { at = last && b.dataset.go === '1' ? 0 : at + +b.dataset.go; show(true); }; });
  if (focus) box.querySelector('h2').focus({ preventScroll: true });
}
show();
})();

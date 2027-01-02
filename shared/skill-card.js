/* Lab front page: the four steps the instructor watches in this lab (shared/check-skills.js).
 * <script src="/101Labs/shared/skill-card.js" data-lab="4"></script>, after the stage cards and check-skills.js. */
(function () {
  var lab = +document.currentScript.getAttribute('data-lab'), after = document.getElementById('stageCards');
  if (!after || !window.BIOS101_SKILL) return;
  var s = BIOS101_SKILL(lab), css = document.createElement('style'), el = document.createElement('section');
  css.textContent = '.skill-card{margin:8px 0 0;padding:8px 12px;background:#fff;color:#000;border:2px solid #016836;border-radius:12px;text-align:left}' +
    '.skill-card h2{margin:0;padding:0;border:0;background:none;color:#016836;font-size:1.05rem;line-height:1.3;text-align:left;text-shadow:none}' +
    '.skill-card p{margin:2px 0 4px;color:#000;font-size:.95rem;text-shadow:none}' +
    '.skill-card ol{display:grid;grid-template-columns:minmax(0,1fr);gap:4px 36px;margin:0;padding:0 0 0 20px;list-style:decimal}' +
    '@media (min-width:700px){.skill-card ol{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '.skill-card li{margin:0;padding:0;color:#000;font-size:.95rem;line-height:1.35;text-shadow:none}' +
    '.skill-card a{display:inline-flex;align-items:center;min-height:44px;color:#016836;font-weight:700}';
  el.className = 'skill-card'; el.setAttribute('aria-label', 'Skill check in lab');
  el.innerHTML = '<h2>Skill check in lab: ' + s.name + ' · 2 points</h2><p>Your instructor watches you for 2 minutes. Practice all four.</p><ol>' +
    s.steps.map(function (x) { return '<li>' + x[2] + '</li>'; }).join('') + '</ol>' +
    (lab <= 3 ? '<a href="/101Labs/01_Science_of_Biology/microscpy/MicroscopeMastery.html#estimate">Practice size and units</a>' : '');
  document.head.appendChild(css); after.insertAdjacentElement('afterend', el);
})();

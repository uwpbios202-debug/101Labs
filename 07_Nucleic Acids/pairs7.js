/* Lab 7, Make a Karyotype: the chromosomes fly in (1 from mom, 1 from dad, 2 from mom...), then chromatids, centromere and the three homologous pairs, shown one after another on the picture of the textbook (Stephen, 12/27/2026: "please animate this").
 * The chromosomes are cut out of Campbell Figure 13.4 (images/homologs), so they can move. Pairs7.make = one model item; Pairs7.ring = the same picture as M7.pic.chrom with a ring on the centromere.
 * M = from the mother (red), P = from the father (blue). box = place in the cell, c = middle, cen = centromere, rot = turn to stand upright */
(function () {
'use strict';
var C = {
  longM: { box: [268, 60, 62, 140], c: [298.5, 129.5], len: 138.7, rot: 10.3, cen: [298.5, 128.9] },
  shortM: { box: [137, 70, 64, 58], c: [169.1, 98.7], len: 58.2, rot: -55.6, cen: [173.8, 95.8] },
  longP: { box: [46, 121, 42, 141], c: [66.5, 191.4], len: 140.0, rot: -0.1, cen: [66.5, 191.4] },
  midM: { box: [159, 225, 80, 87], c: [198.6, 268.1], len: 90.2, rot: 39.1, cen: [190.4, 258.0] },
  shortP: { box: [289, 240, 55, 64], c: [315.9, 271.5], len: 58.0, rot: -27.1, cen: [319.0, 265.9] },
  midP: { box: [117, 302, 93, 65], c: [162.7, 334.1], len: 90.8, rot: 66.9, cen: [151.3, 329.6] }
}, PAIRS = [['long', 'longest', 'long'], ['mid', 'middle', 'middle-sized'], ['short', 'shortest', 'short']], SPOT = { longM: [298, 222], longP: [118, 200], midM: [262, 262], midP: [175, 384], shortM: [170, 60], shortP: [330, 326] }, ORDER = ['longM', 'longP', 'midM', 'midP', 'shortM', 'shortP'];
document.head.insertAdjacentHTML('beforeend', '<style>.p7{display:grid;gap:8px 16px;align-items:start}@media(min-width:760px){.p7{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}}.p7 svg{display:block;width:100%;height:auto;max-width:715px}.p7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;font-size:24px;fill:#000}' +
  '.now:has([data-wait]) [data-model]{display:none}.p7 .ch{transition:transform 1.6s ease-in-out,opacity .4s}.p7 .ch.tap{cursor:pointer}.p7 .ch:focus{outline:none}.p7 .ch .fr{fill:none;stroke:none}.p7 .ch.on .fr{stroke:#000;stroke-width:5}.p7 .ch.tap:hover .fr,.p7 .ch.tap:focus-visible .fr{stroke:#1a5fb4;stroke-width:4}.p7 .ch.dim{opacity:.35}.p7 .q{margin:0 0 4px;font-weight:700}.p7 p{color:#000}' +
  '@media not (prefers-reduced-motion:reduce){.p7 .pu{animation:p7-pu 1.1s ease-in-out infinite}.p7 .ch.on .fr{animation:p7-fr 1.1s ease-in-out infinite}.p7 .in{animation:p7-in .5s 1.3s both}}@media(prefers-reduced-motion:reduce){.p7 .ch{transition:none}}@keyframes p7-pu{50%{transform:scale(1.25)}}@keyframes p7-fr{50%{stroke-width:9}}@keyframes p7-in{from{opacity:0}}.p7 .pu{transform-box:fill-box;transform-origin:center}</style>');
function tx(x, y, s, more) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke"' + (more || '') + '>' + s + '</text>'; }
function make(box, saved, b) {
  var n = saved && typeof saved.n === 'number' ? Math.max(0, Math.min(6, saved.n)) : 0, wide = !window.matchMedia || matchMedia('(min-width:760px)').matches, come = n ? 6 : 0, timer = 0;   // n: 0 they fly in, 1 chromatids, 2 centromere, 3 4 5 the pairs, 6 finished. come = how many are in the cell
  var AT = wide ? [[488, 190], [580, 190], [668, 190]] : [[85, 497], [210, 497], [325, 497]];
  function place(k) { var p = PAIRS.findIndex(function (x) { return k.indexOf(x[0]) === 0; }), c = C[k], a = c.rot * Math.PI / 180, dx = c.cen[0] - c.c[0], dy = c.cen[1] - c.c[1], up = dx * Math.sin(a) + dy * Math.cos(a);   // the centromeres stand on one line, as in a karyotype
    return 'translate(' + (AT[p][0] + (/M$/.test(k) ? -22 : 22) - c.c[0]) + 'px,' + (AT[p][1] - up - c.c[1]) + 'px) rotate(' + c.rot + 'deg)'; }
  box.innerHTML = '<div class="p7"><div><svg viewBox="' + (wide ? '0 0 715 412' : '0 0 420 412') + '" role="group" aria-label="A cell with three red and three blue chromosomes"><image href="../images/homologs/cell.webp" width="420" height="412"/>' +
    ORDER.map(function (k) { var c = C[k]; return '<g class="ch" data-ch="' + k + '" style="transform-origin:' + c.c[0] + 'px ' + c.c[1] + 'px"><g transform="rotate(' + -c.rot + ' ' + c.c[0] + ' ' + c.c[1] + ')"><rect class="fr" pointer-events="all" x="' + (c.c[0] - 27) + '" y="' + (c.c[1] - c.len / 2 - 7) + '" width="54" height="' + (c.len + 14) + '" rx="20"/></g><image href="../images/homologs/' + k + '.webp" x="' + c.box[0] + '" y="' + c.box[1] + '" width="' + c.box[2] + '" height="' + c.box[3] + '"/></g>'; }).join('') + '<g class="top"></g></svg><p>Campbell Biology, Figure 13.4</p></div><div class="say7" aria-live="polite"></div></div>';
  var top = box.querySelector('.top'), say = box.querySelector('.say7');
  // the chromosomes come from outside: the mother's from the left, the father's from the right
  function far(k) { return 'translate(' + (/M$/.test(k) ? -C[k].c[0] - 90 : (wide ? 800 : 510) - C[k].c[0]) + 'px,' + (/M$/.test(k) ? -60 : 60) + 'px) rotate(' + (/M$/.test(k) ? -200 : 200) + 'deg)'; }
  function name(k) { return 'Chromosome ' + (PAIRS.findIndex(function (x) { return k.indexOf(x[0]) === 0; }) + 1) + ' from ' + (/M$/.test(k) ? 'mom' : 'dad'); }
  function fly7() {
    return '<p class="q">Your chromosomes come from two parents</p>' + (come ? '<ol style="margin:4px 0;padding-left:0;list-style:none">' + ORDER.slice(0, come).map(function (k) { return '<li><span style="display:inline-block;width:16px;height:16px;border:2px solid #000;border-radius:5px;vertical-align:-2px;margin-right:8px;background:' + (/M$/.test(k) ? '#e02020' : '#0b8fd6') + '"></span><b>' + name(k) + '</b></li>'; }).join('') + '</ol>' : '<p>Watch them come in, one by one.</p>') +
      (come < 6 ? '<div class="row"><button type="button" data-p7="all">Show all now</button></div>' : '<p>A cell with <b>6 chromosomes</b>: 3 from mom and 3 from dad. Your own cells have 46: 23 and 23.</p><div class="row"><button type="button" class="go" data-p7="go">Now the parts</button><button type="button" data-p7="again">Watch again</button></div>');
  }
  function fly() { clearTimeout(timer); if (n || come > 5) return; timer = setTimeout(function () { if (!box.isConnected) return fly(); come++; draw(null, come > 5 && box.contains(document.activeElement)); fly(); }, come ? 2100 : 900); }
  function ring(k) { var c = C[k]; return '<g transform="rotate(' + -c.rot + ' ' + c.cen[0] + ' ' + c.cen[1] + ')"><ellipse class="pu" cx="' + c.cen[0] + '" cy="' + c.cen[1] + '" rx="27" ry="12" fill="none" stroke="#000" stroke-width="5"/></g>'; }
  function draw(note, focus) {
    var p = PAIRS[n - 3], h = '', L = C.longP.box;
    if (!wide) box.querySelector('svg').setAttribute('viewBox', '0 0 420 ' + (n > 3 ? 610 : 412));     // on a phone the row of pairs stands under the cell, only when there is a pair
    ORDER.forEach(function (k) {
      var g = box.querySelector('[data-ch="' + k + '"]'), i = PAIRS.findIndex(function (x) { return k.indexOf(x[0]) === 0; }), home = n - 3 > i, tap = !!p && !home && k !== p[0] + 'M';
      var away = n === 0 && ORDER.indexOf(k) >= come; g.style.transform = away ? far(k) : home ? place(k) : ''; g.style.opacity = away ? 0 : ''; g.setAttribute('class', 'ch' + (p && k === p[0] + 'M' ? ' on' : '') + (tap ? ' tap' : '') + (n === 1 && k !== 'longP' ? ' dim' : ''));
      if (tap) { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', PAIRS[i][2] + (/M$/.test(k) ? ' red' : ' blue') + ' chromosome'); } else { g.removeAttribute('role'); g.removeAttribute('tabindex'); g.removeAttribute('aria-label'); }
    });
    if (n === 1) h = '<rect class="pu" x="' + (L[0] - 2) + '" y="' + (L[1] - 4) + '" width="21" height="' + (L[3] + 8) + '" rx="10" fill="none" stroke="#000" stroke-width="4"/><rect class="pu" x="' + (L[0] + 23) + '" y="' + (L[1] - 4) + '" width="21" height="' + (L[3] + 8) + '" rx="10" fill="none" stroke="#000" stroke-width="4"/>' + tx(190, 185, 'two sister') + tx(190, 213, 'chromatids') + '<path d="M96 192H128" stroke="#000" stroke-width="4"/>';
    if (n === 2) h = ORDER.map(ring).join('') + tx(185, 40, 'centromere') + '<path d="M250 46L284 112" stroke="#000" stroke-width="4"/>';
    if (n === 0) h = ORDER.slice(0, come).map(function (k, i) { var c = C[k], q = SPOT[k]; return '<g' + (i === come - 1 ? ' class="in"' : '') + '>' + tx(q[0], q[1], (PAIRS.findIndex(function (x) { return k.indexOf(x[0]) === 0; }) + 1) + (/M$/.test(k) ? ' mom' : ' dad')) + '</g>'; }).join('');
    PAIRS.forEach(function (x, i) { if (n - 3 > i) h += '<g' + (n - 4 === i ? ' class="in"' : '') + '>' + (wide ? tx(AT[i][0], 305, 'Pair ' + (i + 1)) : tx(AT[i][0], 596, 'Pair ' + (i + 1))) + '</g>'; });
    top.innerHTML = h;
    var w = n === 0 ? fly7() : n === 1 ? '<p class="q">1. Two sister chromatids</p><p>This is <b>one</b> chromosome. It was copied, so it has two equal halves: <b>two sister chromatids</b>.</p><div class="row"><button type="button" class="go" data-p7="go">Show me the centromere</button></div>' :
      n === 2 ? '<p class="q">2. The centromere</p><p>Look at the rings. The <b>centromere</b> is the narrow place. It holds the two sister chromatids together.</p><p>Every chromosome has one: 6 chromosomes, 6 centromeres.</p><div class="row"><button type="button" class="go" data-p7="go">Find the homologs</button></div>' :
      p ? '<p class="q">3. Homologous pair ' + (n - 2) + ' of 3</p><p>The ' + p[1] + ' red chromosome is framed. It came from the <b>mother</b>.</p><p><b>Tap its homolog in the cell.</b></p>' :
      '<p class="q">Three homologous pairs</p><p>Each pair has the <b>same length</b> and the centromere in the <b>same place</b>. One is from the mother (red), one from the father (blue).</p><p>3 pairs = 6 chromosomes. In a karyotype they stand like this, the longest first.</p>';
    say.innerHTML = w + (note ? '<p class="msg ' + note[1] + '" role="status">' + note[0] + '</p>' : '') + (n ? '<div class="row"><button type="button" data-p7="back">← One step back</button><button type="button" data-p7="again">Watch again</button></div>' : '');
    box.toggleAttribute('data-wait', n < 6);     // go on only after the third pair
    if (focus) { var f = say.querySelector('.go') || say.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  }
  function to(k, note) { n = k; if (b && b.S && b.S()) { b.S().v[make.id || 'hom'] = { n: n }; b.save(); } draw(note, true); }
  box.addEventListener('click', function (e) {
    var a = e.target.closest('[data-p7]'), g = e.target.closest('.ch.tap');
    if (a) { a = a.getAttribute('data-p7'); if (a === 'all') { clearTimeout(timer); come = 6; return draw(null, true); } if (a === 'again') { come = 0; to(0); return fly(); } if (a === 'back') come = 6; return to(a === 'go' ? n + 1 : n - 1); }
    if (!g) return;
    var k = g.getAttribute('data-ch'), p = PAIRS[n - 3];
    if (k === p[0] + 'P') return to(n + 1, ['✓ Right. The same length, one from each parent: homologous pair ' + (n - 2) + '.', 'ok']);
    draw([/M$/.test(k) ? 'Not yet. That one is red: it is from the mother too. A homolog comes from the <b>other</b> parent.' : 'Not yet. It is from the father, but it does not have the same <b>length</b>.', 'bad']);
  });
  box.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.ch.tap'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  draw(); fly();
  return { data: function () { return { n: n }; }, check: function () { return n > 5 ? { ok: true } : { ok: false, say: 'Find all three pairs first.' }; } };
}
function play(d) { for (var i = 0; i < 12; i++) { var g = d.querySelector('[data-p7="all"],[data-p7="go"]'), on = d.querySelector('.ch.on'), t = on && d.querySelector('[data-ch="' + on.getAttribute('data-ch').replace('M', 'P') + '"]'); if (g) g.click(); else if (t) t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }
var ring = '<div class="p7r"><svg viewBox="0 0 440 415" style="display:block;width:100%;height:auto"><image href="../images/chromosomes-cell-u.jpg" width="440" height="415"/><g transform="rotate(' + -C.longM.rot + ' ' + C.longM.cen[0] + ' ' + C.longM.cen[1] + ')"><ellipse cx="' + C.longM.cen[0] + '" cy="' + C.longM.cen[1] + '" rx="28" ry="12" fill="none" stroke="#000" stroke-width="4"/></g></svg></div>';
window.Pairs7 = { make: make, play: play, ring: { svg: ring, w: 440, h: 415, max: 440, alt: 'A cell with six duplicated chromosomes, three red and three blue. No labels. A ring stands around the narrow place of the long red one.', credit: 'Campbell Biology, Figure 13.4' } };
})();

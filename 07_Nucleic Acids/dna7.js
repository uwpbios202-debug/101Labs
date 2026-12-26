/* Lab 7, DNA to Chromosome: two things to do on a textbook picture (Stephen, 12/25/2026). Raise ?v= in dna.html when this changes.
 * Dna7.count = tap the carbons of the sugar in order, 1′ to 5′, the way of Lab 3 (Glucose). Dna7.bonds = make the hydrogen bonds of A with T (2) and G with C (3). Load after bench.js. */
(function () {
'use strict';
document.head.insertAdjacentHTML('beforeend', '<style>.lb main .d7 svg{display:block;width:100%;height:auto;border:0;background:#fff}.lb main .d7{display:grid;gap:8px 16px}.d7 [data-t]{cursor:pointer}.d7 [data-t] .r{fill:#fff;fill-opacity:0;stroke:#4b2a86;stroke-width:3;stroke-dasharray:6 5}.d7 [data-t].on .r{fill:#FFD100;fill-opacity:.55;stroke:#000;stroke-dasharray:none;stroke-width:4}.d7 [data-t].ok .r{stroke:#1b7a3d;stroke-dasharray:none}.d7 [data-t]:focus{outline:none}.d7 [data-t]:focus-visible .r{stroke:#000;stroke-width:6}.d7 text{font-family:"Segoe UI",Arial,sans-serif;font-weight:700}' +
  '.lb main .d7 .say{margin:0;min-height:1.4em}.lb main .d7 ol{margin:0;padding-left:0;list-style:none}.lb main .d7 li{padding:4px 0;border-bottom:1px solid var(--line)}.lb main .d7 li b{color:#4b2a86}.lb main .d7.pr .two7{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:8px 16px}.lb main .d7 h3{margin:0;font-size:1.1rem;color:#000}@media(min-width:900px){.lb main .d7.ct{grid-template-columns:minmax(0,460px) minmax(0,1fr);align-items:start}.lb main .d7.pr{max-width:1000px}}</style>');
var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function tapOn(box, fn) {
  function hit(e) { var g = e.target.closest('[data-t]'); if (g) { fn(g.getAttribute('data-t')); var n = box.querySelector('[data-t="' + g.getAttribute('data-t') + '"]'); if (n) n.focus({ preventScroll: true }); } }
  box.addEventListener('click', hit); box.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-t]')) { e.preventDefault(); hit(e); } });
}
// ---- the carbons. x, y = the carbon, bx, by = where its number stands ----
var CARB = [[781, 546, 836, 560, 'The base is attached here.'], [747, 588, 784, 640, 'H is here in DNA. OH is here in RNA.'], [688, 588, 652, 640, 'The next nucleotide joins here.'], [655, 546, 606, 566, 'It is the last corner, next to the ring oxygen.'], [668, 490, 668, 436, 'It is outside the ring. The phosphate group is attached here.']];
function count(box, saved, b) {
  var n = saved && +saved.n || 0, say = 'Start at the first carbon to the right of the ring oxygen.', ok = true;
  function draw() {
    box.innerHTML = '<div class="d7 ct"><svg viewBox="428 330 464 350" role="group" aria-label="One nucleotide. Tap the carbons of the sugar in order"><image href="../images/nucleotide-u.jpg" width="900" height="950"/>' + CARB.map(function (c, i) {
      var done = i < n; return '<g data-t="' + i + '" class="' + (done ? 'ok' : '') + '" tabindex="0" role="button" aria-label="' + ['right corner', 'front right corner', 'front left corner', 'left corner', 'carbon above the ring'][i] + (done ? ', carbon ' + (i + 1) + ' prime' : '') + '"><circle class="r" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (i === 4 ? 30 : 23) + '"/>' + (done ? '<circle cx="' + c[2] + '" cy="' + c[3] + '" r="23" fill="#FFD100" stroke="#000" stroke-width="3"/><text x="' + c[2] + '" y="' + (c[3] + 9) + '" font-size="26" text-anchor="middle">' + (i + 1) + '′</text>' : '') + '</g>'; }).join('') +
      '</svg><div><p class="say msg' + (ok ? '' : ' bad') + '" role="status">' + say + '</p><ol>' + CARB.slice(0, n).map(function (c, i) { return '<li><b>' + (i + 1) + '′</b> ' + c[4] + '</li>'; }).join('') + '</ol></div></div>';
  }
  tapOn(box, function (t) {
    t = +t; if (t < n) return; ok = t === n;
    if (ok) { n++; say = n < 5 ? 'Yes, ' + n + '′. ' + (n === 4 ? 'Now the carbon that is not in the ring.' : 'Go on around the ring, clockwise.') : 'All five. Read the list once more.'; }
    else say = n ? 'Not yet. Go clockwise to the next carbon. You need ' + (n + 1) + '′.' : 'Not yet. Find the O in the ring. Take the corner to its right.';
    if (b && b.save) b.save(); draw();
  });
  draw(); return { data: function () { return { n: n }; }, check: function () { return n === 5 ? { ok: true } : { ok: false, say: 'Tap ' + (n + 1) + '′ next.' }; } };
}
// ---- the hydrogen bonds. h = hydrogens, a = O or N, w = the white box over the printed dots ----
var P = [
  { id: 'at', name: 'Adenine and thymine', vb: '55 8 620 432', left: 'adenine', right: 'thymine', lab: [['Adenine', 200, 425], ['Thymine', 560, 425]],
    h: [[377, 148, 'adenine'], [393, 274, 'thymine'], [280, 77, 'adenine']], a: [[455, 148, 'O', 'thymine'], [315, 274, 'N', 'adenine'], [454, 395, 'O', 'thymine']], ok: { '0': 0, '1': 1 }, w: [[390, 134, 50, 32], [330, 260, 49, 30]] },
  { id: 'gc', name: 'Guanine and cytosine', vb: '800 -50 600 490', left: 'guanine', right: 'cytosine', lab: [['Guanine', 905, 400], ['Cytosine', 1310, 400]],
    h: [[1127, 93, 'cytosine'], [1114, 216, 'guanine'], [1113, 337, 'guanine'], [1226, 20, 'cytosine'], [1008, 406, 'guanine']], a: [[1051, 93, 'O', 'guanine'], [1189, 216, 'N', 'cytosine'], [1190, 337, 'O', 'cytosine']], ok: { '0': 0, '1': 1, '2': 2 }, w: [[1066, 78, 48, 32], [1129, 202, 46, 32], [1129, 325, 45, 32]] }];
function bonds(box, saved, b) {
  var got = { at: saved && saved.at ? saved.at.slice() : [], gc: saved && saved.gc ? saved.gc.slice() : [] }, on = null, say = 'Tap a hydrogen (H) between the two bases.', good = true;
  function need(p) { return Object.keys(p.ok).length; }
  function pic(p) {
    var g = got[p.id];
    return '<div><h3>' + p.name + ': ' + g.length + ' of ' + (g.length === need(p) ? need(p) : '?') + ' hydrogen bonds</h3><svg viewBox="' + p.vb + '" role="group" aria-label="' + p.name + '. Tap a hydrogen, then the O or N that faces it"><image href="../images/pairs-big.webp" width="1402" height="480"/>' + p.w.map(function (w, i) { return '<rect x="' + w[0] + '" y="' + w[1] + '" width="' + w[2] + '" height="' + w[3] + '" fill="#fff"/>'; }).join('') +
      g.map(function (i) { var h = p.h[i], a = p.a[p.ok[i]], s = a[0] > h[0] ? 1 : -1; return '<path d="M' + (h[0] + 14 * s) + ' ' + h[1] + 'H' + (a[0] - 14 * s) + '" stroke="#c2185b" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 15" fill="none">' + (still ? '' : '<animate attributeName="stroke-dashoffset" from="16" to="0" dur=".8s" repeatCount="indefinite"/>') + '</path>'; }).join('') +
      p.h.map(function (h, i) { return spot(p.id + 'h' + i, h, 'hydrogen of ' + h[2], g.indexOf(i) > -1, 'δ+'); }).join('') + p.a.map(function (a, i) { return spot(p.id + 'a' + i, a, (a[2] === 'O' ? 'oxygen' : 'nitrogen') + ' of ' + a[3], g.some(function (k) { return p.ok[k] === i; }), 'δ−'); }).join('') +
      p.lab.map(function (l) { return '<text x="' + l[1] + '" y="' + l[2] + '" font-size="28" text-anchor="middle">' + l[0] + '</text>'; }).join('') + '</svg></div>';
  }
  function spot(t, at, name, done, d) { return '<g data-t="' + t + '" class="' + (done ? 'ok' : on === t ? 'on' : '') + '" tabindex="0" role="button" aria-label="' + name + (done ? ', bonded' : '') + '"><circle class="r" cx="' + at[0] + '" cy="' + at[1] + '" r="29"/><text x="' + at[0] + '" y="' + (at[1] - 32) + '" font-size="22" text-anchor="middle" fill="' + (d === 'δ+' ? '#1a4fa3' : '#b3141c') + '">' + d + '</text></g>'; }
  function draw() { box.innerHTML = '<div class="d7 pr"><p class="say msg' + (good ? '' : ' bad') + '" role="status">' + say + '</p><div class="two7">' + P.map(pic).join('') + '</div></div>'; }
  tapOn(box, function (t) {
    var p = P[t.slice(0, 2) === 'at' ? 0 : 1], k = t.charAt(2), i = +t.slice(3), g = got[p.id], h; good = true;
    if (k === 'h') {
      if (g.indexOf(i) > -1) say = 'This hydrogen has its bond already.';
      else if (p.ok[i] === undefined) { good = false; on = null; say = 'This hydrogen points away from the other base. Take one between the two bases.'; }
      else { on = t; say = 'Good. This hydrogen is δ+. Now tap the O or N that faces it: it is δ−.'; }
    } else if (!on || on.slice(0, 2) !== p.id) { good = false; say = 'First tap a hydrogen (H) of this pair.'; }
    else {
      h = +on.slice(3); if (p.ok[h] === i) { g.push(h); on = null; say = '<b>Yes.</b> The hydrogen of ' + p.h[h][2] + ' and the ' + (p.a[i][2] === 'O' ? 'oxygen' : 'nitrogen') + ' of ' + p.a[i][3] + ' attract each other. ' + (g.length === need(p) ? '<b>' + p.name + ': ' + g.length + ' hydrogen bonds.</b>' : 'Find the next one.'); }
      else { good = false; say = 'Too far away. Tap the O or N straight across from the yellow hydrogen.'; }
    }
    if (b && b.save) b.save(); draw();
  });
  draw(); return { data: function () { return { at: got.at.slice(), gc: got.gc.slice() }; }, check: function () { var m = P.filter(function (p) { return got[p.id].length < need(p); }); return m.length ? { ok: false, say: m[0].name + ': one more hydrogen bond is waiting.' } : { ok: true }; } };
}
window.Dna7 = { count: count, bonds: bonds };
})();

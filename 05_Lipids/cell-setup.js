/* The "cell" in its beaker (Start the Cells): a bag and a beaker that fill with what the student picks. Blue = water, orange = NaCl (the solute), as in cell-sim.js.
 * CellSetup.html({name, bag, bath, inside, guess, weight, note}): bag and bath = % NaCl (10, 0, or undefined = still empty); inside = the bag is in the beaker;
 * guess = 0 gains, 1 loses, 2 stays (arrows of the student's own guess, never the answer); weight = grams, the bag is on the balance. A drawing, not to scale. Raise ?v= in the page when this changes. */
(function () {
'use strict';
function rnd(s) { return function () { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; }; }
function salt(n, x, y, w, h, seed, gap, skip) {   // evenly spread dots
  var r = rnd(seed), at = [], g = 0, p; while (at.length < n && g++ < 9000) { p = [x + r() * w, y + r() * h]; if (skip && skip(p)) continue; if (at.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < gap; })) continue; at.push(p); }
  return at.map(function (q) { return '<circle class="cu-salt" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4"/>'; }).join('');
}
function what(p) { return p === undefined ? 'empty' : p ? p + '% NaCl' : '0% NaCl'; }
function water(p) { return p === undefined ? '' : p ? '(' + (100 - p) + '% water)' : '(100% water)'; }
function bag(x, y, p, cls) {   // dialysis tubing, folded and clipped at both ends
  return '<g class="cu-bag ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path class="cu-skin' + (p === undefined ? '' : ' full') + '" d="M-16 -62C-46 -50 -46 50 -16 62L16 62C46 50 46 -50 16 -62Z"/>' + (p ? salt(13, -28, -46, 56, 92, 7, 13) : '') + '<rect class="cu-clip" x="-27" y="-74" width="54" height="12" rx="4"/><rect class="cu-clip" x="-27" y="62" width="54" height="12" rx="4"/></g>';
}
function words(x, y, a, b, end) { return '<text x="' + x + '" y="' + y + '"' + (end ? ' text-anchor="' + end + '"' : '') + '><tspan class="cu-b">' + a + '</tspan>' + (b ? '<tspan x="' + x + '" dy="24">' + b + '</tspan>' : '') + '</text>'; }
function html(c) {
  var W = 480, H = 250, cx = 360, cy = 150, L = 262, R = 458, T = 62, B = 234, h = '', inn = c.inside, bx = inn ? cx : 92;
  h += '<path class="cu-water' + (c.bath === undefined ? ' none' : '') + '" d="M' + (L + 3) + ' ' + T + 'H' + (R - 3) + 'V' + (B - 12) + 'Q' + (R - 3) + ' ' + (B - 3) + ' ' + (R - 12) + ' ' + (B - 3) + 'H' + (L + 12) + 'Q' + (L + 3) + ' ' + (B - 3) + ' ' + (L + 3) + ' ' + (B - 12) + 'Z"/>';
  if (c.bath) h += salt(inn ? 34 : 60, L + 12, T + 12, R - L - 24, B - T - 26, 3, 15, inn ? function (p) { return Math.abs(p[0] - cx) < 50 && Math.abs(p[1] - cy) < 88; } : null);
  if (c.weight !== undefined && !inn) h += '<path class="cu-scale" d="M30 221H154L164 250H20Z"/><text class="cu-b" x="92" y="242" text-anchor="middle" style="fill:#fff">' + (c.weight ? c.weight + ' g' : '? g') + '</text>';
  h += bag(bx, inn ? cy : c.weight !== undefined ? 150 : 142, c.bag, inn ? 'in' : '');
  h += '<path class="cu-glass" d="M' + (L - 6) + ' 30H' + L + 'V' + (B - 12) + 'Q' + L + ' ' + B + ' ' + (L + 12) + ' ' + B + 'H' + (R - 12) + 'Q' + R + ' ' + B + ' ' + R + ' ' + (B - 12) + 'V30H' + (R + 6) + '"/>';
  if (inn && c.guess !== undefined) [[-1, 0], [1, 0]].forEach(function (d, i) {
    var a = [cx + d[0] * 78, cx + d[0] * 24], way = c.guess === 2 ? i : c.guess; h += '<line class="cu-arr" x1="' + a[way ? 1 : 0] + '" x2="' + a[way ? 0 : 1] + '" y1="' + cy + '" y2="' + cy + '" marker-end="url(#cuTip)"/>'; });
  if (inn) { h += words(4, 70, 'In the bag:', '') + words(4, 94, what(c.bag), water(c.bag)) + '<line class="cu-lead" x1="160" y1="102" x2="' + (cx - 22) + '" y2="102"/>' + words(4, 180, 'In the beaker:', '') + words(4, 204, what(c.bath), water(c.bath)) + '<line class="cu-lead" x1="160" y1="212" x2="' + (L + 14) + '" y2="212"/>'; }
  else h += words(92, 22, 'Bag: ' + what(c.bag), water(c.bag), 'middle') + words(cx, 16, 'Beaker: ' + what(c.bath), water(c.bath), 'middle');
  var alt = c.name + '. In the bag: ' + what(c.bag) + '. In the beaker: ' + what(c.bath) + '.' + (inn ? ' The bag is in the beaker.' : '') + (c.guess === undefined ? '' : ' Arrows show your guess: water moves ' + ['into the bag', 'out of the bag', 'both ways the same'][c.guess] + '.');
  return '<div class="cu"><h2>' + c.name + '</h2><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + alt + '"><defs><marker id="cuTip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0b57a4"/></marker></defs>' + h + '</svg><p class="cu-say"><b>Bag:</b> ' + what(c.bag) + ' ' + water(c.bag) + '<br><b>Beaker:</b> ' + what(c.bath) + ' ' + water(c.bath) + '</p>' + (c.note ? '<p>' + c.note + '</p>' : '') + '</div>';
}
window.CellSetup = { html: html, key: '<p class="cu-key"><i class="w"></i>water <i class="s"></i>NaCl, the solute. A drawing, not to scale.</p>' };
})();

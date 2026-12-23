/* The solution equation, set out as on the board (Stephen, 12/22/2026): the word equation, then the values plugged in under each word, then solve.
 * solute + solvent = solution ; 10% + ? = 100% ; 100% - 10% = 90% water. It is taught once, to show why; after that everything runs on solute: water moves by osmosis toward more solute.
 * Used by prelab/equation.html, before bench5.js runs. Compare only solutions of the same kind. */
(function () {
'use strict';
// every value row names the component in small letters under the value; the word equation itself does not need it
function line(cls, label, a, b, c) {
  function cell(k, v, name) { return '<b' + (k ? ' class="' + k + '"' : '') + '>' + v + (cls === 'eq-words' ? '' : '<small>' + name + '</small>') + '</b>'; }
  return '<div class="eq-row ' + cls + '"><p class="eq-l">' + label + '</p>' + cell('eq-s', a, 'solute') + '<i>+</i>' + cell('eq-w', b, 'solvent') + '<i>=</i>' + cell('', c, 'solution') + '</div>';
}
var WORDS = line('eq-words', 'Word equation', 'solute', 'solvent', 'solution');
var Q = '<span class="eq-q">?</span>';
function num(id, lead, label, n, hint, unit) { return { id: id, type: 'num', lead: lead, label: label, unit: unit || '% water', n: n, check: function (v) {
  var sol = unit === '% solute';
  if (v === n) return '';
  if (v === 100 - n) return v + '% is the ' + (sol ? 'water' : 'solute') + '. This box asks for the ' + (sol ? 'solute' : 'water') + '. ' + hint;      // the usual slip: the number they were given
  return 'Not yet. ' + hint; } }; }
// one solution. o: solute, solvent, name (what they are), s (percent solute), known 's' or 'w'; show: which blanks are filled in
function one(title, o, show) {
  var w = 100 - o.s, a = o.known === 'w' ? w : o.s, b = 100 - a;
  return '<section class="card"><h2>' + title + '</h2><div class="eq">' + WORDS +
    (o.solute ? line('', 'In this solution', show.solute ? o.solute : Q, show.solvent ? o.solvent : Q, o.name) : '') +
    line('eq-plug', 'Plug in the values', o.known === 'w' && !show.solved ? Q : o.s + '%', o.known !== 'w' && !show.solved ? Q : w + '%', '100%') +
    (show.solved ? '<div class="eq-solve"><p class="eq-l">Solve</p>100% − ' + a + '% = <b class="' + (o.known === 'w' ? 'eq-s' : 'eq-w') + '">' + b + '% ' + (o.known === 'w' ? 'solute' : 'water') + '</b></div>' : '') + '</div></section>';
}
// two sides of a membrane: only the solute matters for tonicity (Stephen, 12/22/2026). o: {out, inn, more: id, ton: [id, word], go: [id, 'in'|'out'|'same']}
function sides(b, o) {
  var d = b.S().done, t = d[o.ton[0]], w = d[o.go[0]];
  var m = d[o.more];
  function side(name, n, other, tag) { var w = !m ? '' : n > other ? 'more solute' : n < other ? 'less solute' : 'equal solute'; return '<div class="sd-box' + (m && n >= other ? ' sd-more' : '') + '"><p class="eq-l">' + name + '</p><b class="eq-s sd-n">' + n + '%</b> solute<span class="sd-m">' + w + '</span>' + (tag ? '<b class="sd-t">' + (tag === '?' ? Q : tag) + '</b>' : '') + '</div>'; }
  return '<section class="card"><h2>Two sides of the membrane</h2><div class="eq"><div class="sd">' + side('Outside the cell', o.out, o.inn, t ? o.ton[1] : '?') + side('Inside the cell', o.inn, o.out, '') +
    // the arrow crosses the membrane the way the water really goes in this picture: outside is on the left, inside on the right
    (w ? '<div class="sd-arrow" data-way="' + o.go[1] + '"><span>' + { out: '⬅ water', in: 'water ➡', same: '⬅ water ➡' }[o.go[1]] + '</span></div>' : '') + '</div></div>' +
    (w ? '<p class="wf-go">' + { out: 'Water moves by osmosis <b>out of the cell</b>, toward more solute.', in: 'Water moves by osmosis <b>into the cell</b>, toward more solute.', same: 'Water moves <b>equally both ways</b>. The solute is equal.' }[o.go[1]] + '</p>' : '') +
    '<p class="sd-rule">' + (w ? (o.go[1] === 'same' ? 'There is no net movement.' : '<b>Why?</b> More solute means less water.') : '<b>Water moves toward more solute.</b> Why? More solute means less water.') + '</p></section>';
}
// several solutions in one card, one row each: [id, label, percent solute, 'w' if the water is the number given]. Solved rows stay, with the last one worked out below
function list(b, title, L) {
  var d = b.S().done, last = null, h = L.map(function (x) {
    var s = x[2] + '%', w = (100 - x[2]) + '%'; if (d[x[0]]) last = x;
    return line('eq-plug', x[1], x[3] && !d[x[0]] ? Q : s, x[3] || d[x[0]] ? w : Q, '100%'); }).join('');
  if (last) h += '<div class="eq-solve"><p class="eq-l">Solve: ' + last[1] + '</p>100% − ' + (last[3] ? 100 - last[2] : last[2]) + '% = <b class="' + (last[3] ? 'eq-s' : 'eq-w') + '">' + (last[3] ? last[2] + '% solute' : (100 - last[2]) + '% water') + '</b></div>';
  return '<section class="card"><h2>' + title + '</h2><div class="eq">' + WORDS + h + '</div></section>';
}
// What just changed blinks twice, then stays gold until the next change (Stephen, 12/22/2026). The page is redrawn after every answer, so the old and new text are compared.
var seen = {}, fresh = {};
function parts() {
  var out = {};
  document.querySelectorAll('#stage .eq').forEach(function (q) {
    var h = q.closest('.card').querySelector('h2'); if (!h) return; h = h.textContent + document.getElementById('stepName').textContent;      // the memory step has no card title: nothing to blink
    q.querySelectorAll('.eq-row').forEach(function (r) { r.querySelectorAll('b').forEach(function (c, i) { out[h + '|' + r.querySelector('.eq-l').textContent + '|' + i] = [c, c.firstChild.textContent]; }); });
    q.querySelectorAll('.sd-box').forEach(function (c, i) { out[h + '|side' + i] = [c, c.classList.contains('sd-more') ? 'more' : '?']; });      // the side with more solute lights up
    var w = q.querySelector('.sd-arrow span'); out[h + '|arrow'] = [w, w ? w.textContent : '?'];
    q.querySelectorAll('.sd-t').forEach(function (c, i) { out[h + '|ton' + i] = [c, c.textContent]; });
    var s = q.querySelector('.eq-solve'), g = q.parentNode.querySelector('.wf-go'); out[h + '|solve'] = [s, s ? s.textContent : '?']; out[h + '|go'] = [g, g ? g.textContent : '?'];
  });
  return out;
}
function compare() {
  var now = parts(), next = {}, any = false, k;
  for (k in now) if (seen[k] !== undefined && seen[k] !== now[k][1] && now[k][1] !== '?') { next[k] = 1; any = true; }
  for (k in fresh) if (!any && now[k] && seen[k] === now[k][1]) next[k] = 2;
  seen = {}; for (k in now) seen[k] = now[k][1];
  fresh = next;
  for (k in fresh) if (now[k][0]) now[k][0].classList.add('eq-new', fresh[k] === 1 ? 'eq-blink' : 'eq-still');
}
document.addEventListener('DOMContentLoaded', function () { var st = document.getElementById('stage'); if (st && !document.getElementById('sheet5')) { new MutationObserver(compare).observe(st, { childList: true }); compare(); } });
// Reads the word equation a student types (Stephen, 12/22/2026). Either order counts, so does a rearranged one (solution - solute = solvent).
// A misspelled word still counts, and the right spelling is shown. Returns { ok, say }.
var THREE = ['solute', 'solvent', 'solution'];
function apart(a, b) {      // how many slips between two words; two swapped letters are one slip
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99) : j; }
  return d[a.length][b.length];
}
function word(w) {
  var r = THREE.map(function (t) { return [Math.min(apart(w, t), apart(w, t + 's')), t]; }).sort(function (a, b) { return a[0] - b[0]; });
  return r[0][0] <= 2 && r[0][0] < r[1][0] ? r[0][1] : '';
}
function read(v) {
  var t = String(v).toLowerCase().replace(/[-=]+>|[→⇒]/g, '=').replace(/[−–—]/g, '-').replace(/&/g, '+').replace(/\b(plus|and)\b/g, '+').replace(/\bminus\b/g, '-').replace(/\b(equals?|is|makes?|gives?)\b/g, '=').replace(/\b(the|a|an)\b/g, ' ').replace(/[^a-z+=\- ]/g, ' ').replace(/^[\s\-+=]+/, '').trim();
  var typed = t.match(/[a-z]+/g) || [], fix = [], odd = [], have = {}, sum = { solute: 0, solvent: 0, solution: 0 }, sides = t.split(/=+/), glued = false;
  function no(m) { return { ok: false, say: m }; }
  if (!typed.length) return no('Write the equation first. A guess is fine.');
  typed.forEach(function (w) { var k = word(w); if (!k) odd.push(w); else { have[k] = 1; if (w !== k && w !== k + 's' && !fix.some(function (f) { return f[0] === w; })) fix.push([w, k]); } });
  if (odd.length) return no('“' + odd[0] + '” is not one of the three words. Each word starts with sol-.');
  var n = Object.keys(have).length;
  if (n < 3) return no('You have ' + n + ' of the 3 words. What is missing?');
  if (sides.length !== 2) return no('You have all three words. Use one equals sign (=).');
  sides.forEach(function (s, i) { (s.match(/[+-]?[^+-]+/g) || []).forEach(function (p) {
    var w = p.match(/[a-z]+/g) || []; if (w.length > 1) glued = true;
    if (w.length === 1) sum[word(w[0])] += (i ? -1 : 1) * (p.charAt(0) === '-' ? -1 : 1);
  }); });
  if (glued) return no('You have all three words. Put a plus sign (+) between the two that mix.');
  if (!sum.solution || sum.solute !== -sum.solution || sum.solvent !== -sum.solution) return no('You have all three words. Which one is made when the other two mix? Put that one alone on its side of the =.');
  return { ok: true, say: 'Yes.' + (t.indexOf('-') >= 0 ? ' It is the same equation, rearranged.' : word(typed[0]) === 'solution' ? ' You can write it in either order. It says the same thing.' : '') +
    fix.map(function (f) { return '<br><b>Check your spelling:</b> ' + f[0] + ' ➜ <b>' + f[1] + '</b>'; }).join('') };
}
window.WaterFirst = { read: read, list: list, WORDS: '<div class="eq">' + WORDS + '</div>', num: num, one: one, sides: sides };
})();

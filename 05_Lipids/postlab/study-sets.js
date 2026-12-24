/* Study Lab 5 for Lab Exam 1: Lab 5 again in its own order, from memory. The questions are read live from the lab pages (their Bench5.init, as sheet.js does), so a change there shows here.
 * Only the five questions in NEW are asked here alone; their meanings are the ones on ../prelab/words.js. Lab results that can differ from group to group (most: true) are not asked.
 * Progress is separate from the lab work (lab5.study.v1), which is never changed. Shape of a question: shared/recall.js. Raise ?v= in study.html when this changes. */
(function () {
'use strict';
var ROOT = '/101Labs/05_Lipids/', D = 'during_lab/', esc = Mastery.esc;
var P = { read: 'prelab/prelab', dia: 'prelab/dialysis', cmp: 'prelab/comparison', start: D + '03_membrane_model_setup', fat: D + 'fat', adi: D + 'Adipose', mem: D + 'membrane', egg: D + '05_macroscopic_osmosis_egg', dye: D + '02_simple_diffusion_demo', starch: D + '04_visualizing_selectivity', pot: D + '07_tissue_turgor_potato', oni: D + '08_cellular_plasmolysis_onion', cells: D + '06_membrane_model_analysis', wb: 'postlab/water-balance' };
function match(id, text, pairs, extra, why) { return { id: id, text: text, type: 'matching', pairs: pairs.map(function (p) { return { prompt: p[0], target: p[1] }; }), options: pairs.map(function (p) { return p[1]; }).concat(extra || []), why: why }; }
var NEW = {
  n1: match('n1', 'Salt water: which is which?', [['What is dissolved, like the NaCl', 'solute'], ['What it is dissolved in: water', 'solvent'], ['Both together', 'solution']], [], 'solute + solvent = solution'),
  n2: match('n2', 'Compare the solution with the cell.', [['More solute than the cell', 'hypertonic'], ['Less solute than the cell', 'hypotonic'], ['The same amount of solute', 'isotonic']], [], 'Hyper- means above. Hypo- means below. Iso- means equal.'),
  n3: match('n3', 'What happens in the plant cell?', [['Water leaves. The membrane pulls away from the cell wall', 'plasmolysis'], ['Water enters and pushes on the cell wall', 'turgor pressure']], ['dialysis'], 'Plasmolysis: limp. Turgor pressure: firm.'),
  n4: match('n4', 'How does it act with water?', [['Mixes poorly, if at all, with water', 'hydrophobic'], ['Has an affinity for water', 'hydrophilic'], ['Has both regions', 'amphipathic']], [], '-phobic: fearing. -philic: loving. Amphi-: both.'),
  n5: { id: 'n5', text: 'A 10% NaCl solution: how much of it is water?', type: 'numeric', unit: '%', correct: 90, tip: 'solute + water = 100%', why: '100% − 10% = 90% water.' }
};
// a question that needs its page to make sense, asked in full here
var FULL = { 'starch:q3': 'A bag of starch sits in iodine solution. Do starch molecules leave the bag?', 'oni:q4': 'Which onion cells show plasmolysis?', 'starch:r2': 'One bag of starch sits in plain water. Why?', 'pot:q4': 'Potato cells in 10% NaCl … turgor pressure.', 'pot:q9': 'Potato cells in distilled water … turgor pressure.' };
var WHY = { 'fat:g3': 'Each one can hold one fatty acid. That is why a fat has three.', 'fat:j3': 'One water leaves for each new ester linkage.' };
var TOPICS = [
  ['Lipids and fatty acids', D + 'fatty-acids.html', 'fat:c1 fat:c2 fat:c3 fat:g3 fat:r1 fat:r2 fat:q1 fat:q2 fat:q3 fat:q4 fat:q5'],
  ['Build a fat', D + 'fat-model.html', 'fat:r3 fat:j3 fat:r4 fat:r5 fat:j5 fat:j6'],
  ['Adipose tissue', D + 'Adipose.html', 'adi:c1 adi:c2 adi:r1 adi:r2 adi:c3 adi:r5 adi:r4'],
  ['Phospholipids and membranes', D + 'membrane.html', 'mem:c1 mem:c2 n4 mem:c3 mem:r1 mem:r2 mem:r3 mem:g1 mem:g2 mem:g3'],
  ['Words for solutions', 'prelab/words.html', 'n1 n5 n2 n3'],
  ['Diffusion, osmosis, dialysis', 'prelab/comparison.html', 'dye:r1 dye:r2 dye:r3 cmp:t1 dia:r1 dia:r2 egg:r1 dia:k1 cmp:a1'],
  ['The “cells”', D + '06_membrane_model_analysis.html', 'start:c1 cells:w7 cells:a7 cells:w5 cells:b5 cells:n1 cells:r1 cells:r2 cells:r3 cells:n3', '<p><b>Cell 1:</b> 10% NaCl in the bag, distilled water in the beaker. <b>Cell 2:</b> distilled water in the bag, 10% NaCl in the beaker.</p>'],
  ['Egg and starch bags', D + '04_visualizing_selectivity.html', 'egg:r2 egg:q1 starch:r1 starch:q3 starch:r2'],
  ['Potato and red onion', D + '08_cellular_plasmolysis_onion.html', 'pot:r1 pot:q1 pot:q4 pot:q6 pot:q9 oni:r1 oni:q4'],
  ['Water balance of cells', 'postlab/water-balance.html', 'wb:a1 wb:a2 wb:a3 wb:p1 wb:p2 wb:p3']
];
function config(path) {
  return fetch(ROOT + path + '.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    var code = [].map.call(new DOMParser().parseFromString(t, 'text/html').scripts, function (s) { return s.textContent; }).filter(function (s) { return s.indexOf('Bench5.init(') > -1; })[0], cfg = null;
    new Function('Bench5', code)({ init: function (c) { cfg = c; } }); return cfg;
  });
}
function question(id, cfgs) {
  if (NEW[id]) return NEW[id];
  var k = id.split(':'), it = null, n;
  cfgs[k[0]].steps.some(function (st) { it = (st.items || []).concat(st.seq || []).filter(function (x) { return x.id === k[1]; })[0]; return it; });
  if (!it) throw new Error('No question ' + id);
  var q = { id: id, text: esc(FULL[id] || it.q || it.label), why: WHY[id] ? WHY[id] : it.x ? esc(it.x) : it.quote ? '“' + esc(it.quote.t) + '” Lab manual p. ' + it.quote.p : '' };
  if (it.type === 'num') { for (n = 0; n < 100 && it.check(n); n++); q.type = 'numeric'; q.correct = n; q.unit = ''; q.tip = esc(it.check(n + 1)); }
  else { q.type = 'mc'; q.options = it.opts.map(esc); q.correct = it.a; }
  return q;
}
var names = Object.keys(P);
Promise.all(names.map(function (n) { return config(P[n]); })).then(function (l) {
  var cfgs = {}; names.forEach(function (n, i) { cfgs[n] = l[i]; });
  Recall({ key: 'lab5.study.v1', title: 'Study Lab 5 for the Exam', by: 'topic', ready: true,
    topics: TOPICS.map(function (t) { return { name: t[0], link: ROOT + t[1], story: t[3], qs: t[2].split(' ').map(function (id) { return question(id, cfgs); }) }; }),
    note: '<p><b>Lab Exam 1</b> is after this lab and before Lab 6. What you know is skipped. What you miss comes back.</p><p>Your written answers are on <a href="sheet.html">My Lab 5 Sheet</a>: cover them and say them first.</p>',
    start: function (any, due) { return any ? 'Keep going: ' + due + ' to do' : 'Study Lab 5 now'; } });
}).catch(function () { document.getElementById('app').innerHTML = '<p class="lead">The questions did not load. Reload the page.</p>'; });
})();

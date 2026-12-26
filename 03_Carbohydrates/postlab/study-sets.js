/* Study Lab 3 for Lab Exam 1: Lab 3 again in its own order. Most questions come from questions.js (one place to edit); the ones only this page asks are below, from manual pages 3-1 to 3-9.
 * Progress is separate from the Questions page (lab3.study.v1). Shape of a question: shared/recall.js. Raise ?v= in study.html when this changes. */
(function () {
'use strict';
var L = '/101Labs/03_Carbohydrates/', HUB = {};
// a question with several taps needs one line above them
var HEAD = { a1: 'Carbon: electrons and bonds', a3: 'Find the four functional groups', a4: 'Which molecule is which?', a5: 'Four words to know', b8: 'Why can we digest starch, but not cellulose?', b9: 'Cellulose in our food', b10: 'Cows and termites',
  c2: 'Sugar sources', c3: 'Sugar sinks', c4: 'A tuber in summer and in spring', c11: 'Two kinds of sclerenchyma', c12: 'Inside and outside the ring' };
window.LAB3_SETS.forEach(function (s) { s.qs.forEach(function (q) {
  var one = q.parts.length === 1, parts = q.parts.map(function (p) { return { q: one ? '' : p.q, o: p.o, a: [].concat(p.a), many: Array.isArray(p.a), yes: p.yes }; });
  HUB[q.id] = { id: q.id, type: 'taps', text: one ? q.parts[0].q : HEAD[q.id], parts: parts, why: q.fig ? q.why : parts.map(function (p) { return p.yes; }).join('<br>') };
}); });
[
 { id: 'w1', text: 'What is the molecular formula of water?', type: 'mc', options: ['H₂O', 'HO₂', 'H₂O₂'], correct: 0, why: 'Two hydrogens and one oxygen.' },
 { id: 'w2', text: 'Are water molecules polar or nonpolar?', type: 'mc', options: ['polar', 'nonpolar'], correct: 0, why: 'The electrons are shared, but not equally.' },
 { id: 'w3', text: 'In water, which atom has the partial negative charge?', type: 'mc', options: ['oxygen', 'hydrogen'], correct: 0, why: 'Each hydrogen has a partial positive charge.' },
 { id: 'w4', text: 'Which bonds join hydrogen and oxygen inside one water molecule?', type: 'mc', options: ['polar covalent bonds', 'nonpolar covalent bonds', 'hydrogen bonds'], correct: 0, why: 'Covalent: the electrons are shared. Polar: not equally.' },
 { id: 's1', text: 'How do you tell glucose and fructose apart?', type: 'matching', pairs: [{ prompt: 'Glucose', target: 'six-sided ring' }, { prompt: 'Fructose', target: 'five-sided ring' }], options: ['six-sided ring', 'five-sided ring'], why: 'Both have six carbons.' },
 { id: 's2', text: 'Glucose and fructose have the same molecular formula. Which one?', type: 'mc', options: ['C₆H₁₂O₆', 'C₁₂H₂₂O₁₁', 'C₆H₆O₁₂'], correct: 0, why: 'Two hydrogens for each oxygen, the same ratio as in water.' },
 { id: 's3', text: 'Same molecular formula, different structure. What are glucose and fructose?', type: 'mc', options: ['structural isomers', 'polymers', 'functional groups'], correct: 0, why: 'They differ in the covalent arrangements of their atoms.' },
 { id: 's4', text: 'Which two sugars build it?', type: 'matching', pairs: [{ prompt: 'Sucrose', target: 'glucose + fructose' }, { prompt: 'Maltose', target: 'glucose + glucose' }], options: ['glucose + fructose', 'glucose + glucose', 'fructose + fructose'], why: 'Both are disaccharides: di- means two.' },
 { id: 's5', text: 'Which glycosidic linkage?', type: 'matching', pairs: [{ prompt: 'Sucrose', target: '1–2' }, { prompt: 'Maltose', target: '1–4' }], options: ['1–2', '1–4', '1–6'], why: 'The numbers are the carbons that link.' },
 { id: 's6', text: 'Two sugars join. What leaves?', type: 'mc', options: ['a water molecule', 'an oxygen molecule', 'a carbon atom'], correct: 0, why: 'That is why it is called a dehydration reaction: “loss of water”.' },
 { id: 's7', text: 'Which one is malt sugar, used in brewing beer?', type: 'mc', options: ['maltose', 'sucrose', 'fructose'], correct: 0, why: 'You built it from two alpha glucose molecules.' },
 // 12/26, chosen by Stephen. The pigment absorbs the light, not the organelle
 { id: 's8', text: 'In which organelles does photosynthesis make glucose?', type: 'mc', options: ['chloroplasts', 'mitochondria', 'amyloplasts'], correct: 0, why: 'A pigment inside them, chlorophyll, absorbs the sunlight. The glucose is made from carbon dioxide and water.' },
 { id: 's9', text: 'Dehydration reaction. Finish it: glucose + glucose → ?', type: 'mc', options: ['maltose + water', 'maltose', 'sucrose + water'], correct: 0, why: 'Two sugars join and one water molecule leaves.' },
 { id: 's10', text: 'Hydrolysis reaction. Finish it: sucrose + water → ?', type: 'mc', options: ['glucose + fructose', 'glucose + glucose', 'maltose'], correct: 0, why: 'Water is added and the bond breaks. The enzyme sucrase is needed.' },
 { id: 'x1', text: 'In a vascular bundle on your slide, you see greenish cells. What are they?', type: 'mc', options: ['phloem', 'xylem', 'sclerenchyma fibers'], correct: 0, why: 'Phloem is next to the xylem, toward the outside.' },
 { id: 'i1', text: 'What does iodine do?', type: 'matching', pairs: [{ prompt: 'On starch', target: 'turns blue/black' }, { prompt: 'On cotton (cellulose)', target: 'no color change' }], options: ['turns blue/black', 'no color change'], why: 'Blue/black means there is starch.' },
 { id: 'i2', text: 'In a potato cell, where is the starch?', type: 'mc', options: ['inside the amyloplasts', 'all through the cytoplasm', 'in the cell wall'], correct: 0, why: 'Only the small “bubbles” turn purple with iodine.' },
 { id: 'i3', text: 'Why don’t the potato cell walls turn purple with iodine?', type: 'mc', options: ['They are made of cellulose, not starch', 'Iodine cannot reach them', 'They are too thin to see'], correct: 0, why: 'Cellulose is the primary structural component of plant cell walls.' }
].forEach(function (q) { HUB[q.id] = q; });
var FIG = '<details class="look3"><summary>Look at the picture</summary><a href="images/polymers.jpg" target="_blank" rel="noopener"><img src="images/polymers.jpg" alt="Starch, glycogen and cellulose in plants and animals"></a></details>';
function topic(name, link, ids, story) { return { name: name, link: link, story: story, qs: ids.split(' ').map(function (id) { return HUB[id]; }) }; }
window.LAB3_STUDY = [
 topic('Water', L + 'prelab/water.html', 'w1 w4 w2 w3'),
 topic('Carbon and its groups', L + 'postlab/draw.html', 'a1 a2 a3 a4 a5 a6'),
 topic('Simple sugars', L + 'during_lab/glucose.html', 's8 s1 s2 s3'),
 topic('Double sugars', L + 'during_lab/sucrose.html', 's4 s6 s9 s10 s5 s7'),
 topic('Starch, glycogen, cellulose', L + 'postlab/postlab.html', 'b4 b5 b6 b7'),
 topic('Picture: starch and glycogen', L + 'postlab/postlab.html', 'f2 f3 f10 f7 f6', FIG),
 topic('Picture: bonds and cellulose', L + 'postlab/postlab.html', 'f4 f1 f5 f8 f9', FIG),
 topic('Iodine and potato cells', L + 'during_lab/IodineTest.html#potato', 'i1 i2 i3'),
 topic('Who can digest cellulose?', L + 'postlab/questions.html', 'b8 b9 b10'),
 topic('Sugar on the move', L + 'postlab/questions.html', 'c1 c2 c3 c4 c5 c6'),
 topic('Cells of the stem and pear', L + 'during_lab/SunFlower.html', 'c7 c8 c9 c10 c11 c12 x1')
];
})();

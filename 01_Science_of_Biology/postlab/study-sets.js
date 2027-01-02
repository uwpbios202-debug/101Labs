/* Study Lab 1 for Lab Exam 1: Lab 1 again in its own order. Most questions come from mastery-sets.js (one place to edit); the ones only this page asks are below.
 * Progress is separate from the Mastery Hub (lab1.study.v1). Shape of a question: shared/recall.js. Raise ?v= in study.html when this changes. */
(function () {
'use strict';
var L = '/101Labs/01_Science_of_Biology/', HUB = {}; LAB1_TOPICS.forEach(function (t) { t.qs.forEach(function (q) { HUB[q.id] = q; }); });
var NEW = [
 { id: 'x1', text: 'A theory that is well supported becomes a law.', type: 'tf-justify', boolCorrect: false, justifyOptions: ['A law describes a pattern; a theory explains how and why', 'It takes a vote by scientists', 'It only takes more time'], justifyCorrect: 0, why: 'Your instructor teaches this differently from manual p. 1-4: one does not turn into the other.' },
 { id: 'x7', text: 'A scientific law can be revised when new observations require it.', type: 'tf-justify', boolCorrect: true, justifyOptions: ['It is our description, and descriptions can improve', 'Nature changes to fit the law', 'Scientists vote on it every year'], justifyCorrect: 0, why: 'A scientific law can be revised when new observations require it. The natural law itself does not change.' },
 { id: 'x2', text: 'What makes science different from other fields of knowledge?', type: 'mc', options: ['Its hypotheses are put to the test', 'It asks questions', 'It makes observations'], correct: 0, why: 'All fields ask questions and make observations. Only science tests its hypotheses.' },
 { id: 'x3', text: 'What does the label mean?', type: 'matching', pairs: [{ prompt: 'c.s.', target: 'cross section' }, { prompt: 'l.s.', target: 'longitudinal section' }, { prompt: 'w.m.', target: 'whole mount' }], options: ['cross section', 'longitudinal section', 'whole mount', 'wet mount'], why: 'c.s.: cut across the width. l.s.: cut along the length. w.m.: not sectioned.' },
 { id: 'x4', text: 'The working distance is the space between…', type: 'mc', options: ['the slide and the objective', 'your eye and the ocular', 'the light and the stage'], correct: 0, why: 'Measured when the object is in focus.' },
 { id: 'x5', text: 'As the objective magnification increases, the working distance…', type: 'mc', options: ['decreases', 'increases', 'stays the same'], correct: 0, why: 'The 4X lens gives the most working distance.' },
 { id: 'x6', text: 'Why do you never move the coarse focus knob at 40X?', type: 'mc', options: ['The lens is long and may crack the slide', 'It turns off the light', 'It makes the cells move'], correct: 0, why: 'Use only the fine focus knob at 40X.' },
 { id: 'x7', text: 'At 40X, what do you usually need to do to the light?', type: 'mc', options: ['Increase it', 'Decrease it'], correct: 0, why: 'A higher lens lets in less light.' },
 { id: 'x8', text: 'Which objective lens has the largest field of view?', type: 'mc', options: ['4X', '10X', '40X'], correct: 0, why: 'Higher magnification, smaller field.' },
 { id: 'x9', text: 'Field diameter with the 4X lens?', type: 'numeric', unit: 'mm', correct: 5, tip: 'You measured it with the ruler slide, then rounded up.', why: 'You measure this one with the ruler slide.' },
 { id: 'x10', text: 'Field diameter with the 10X lens? The 4X field is 5 mm.', type: 'numeric', unit: 'mm', correct: 2, divides: 1, tip: 'A higher lens, a smaller field.', formula: 'HPD = LPD × (LPM ÷ HPM)' },
 { id: 'x11', text: 'Field diameter with the 40X lens? The 4X field is 5 mm.', type: 'numeric', unit: 'mm', correct: 0.5, divides: 1, tip: 'A higher lens, a smaller field.', formula: 'HPD = LPD × (LPM ÷ HPM)' },
 { id: 'x12', conv: ['0.05', 'mm', 'um'], text: '40X lens: 10 of these organisms fit across the field (0.5 mm). How long is one, in µm?', type: 'numeric', unit: 'µm', correct: 50, divides: 1, tip: 'Divide first. Then 1 mm = 1000 µm.', formula: 'length of one = field diameter ÷ how many fit' },
 { id: 'x13', text: 'Prokaryotic or eukaryotic?', type: 'matching', pairs: [{ prompt: 'Has a true nucleus', target: 'eukaryotic' }, { prompt: 'DNA is in a nucleoid, without a membrane', target: 'prokaryotic' }, { prompt: 'Lacks other membrane-enclosed organelles', target: 'prokaryotic' }], options: ['prokaryotic', 'eukaryotic'], why: 'The prokaryotic cell is much simpler in structure.' },
 { id: 'x14', text: 'What kind of cell is it?', type: 'matching', pairs: [{ prompt: '<i>Anabaena</i>', target: 'prokaryotic' }, { prompt: 'Your cheek cell', target: 'eukaryotic' }], options: ['prokaryotic', 'eukaryotic'], why: '<i>Anabaena</i> is a type of bacteria. The cheek cell has a nucleus, and it is many times larger.' }];
NEW.forEach(function (q) { HUB[q.id] = q; });
function topic(name, link, ids, story) { return { name: name, link: link, story: story, qs: ids.split(' ').map(function (id) { return HUB[id]; }) }; }
window.LAB1_STUDY = [
 topic('The scientific method', L + 'prelab/Overview.html', 'q1 q3 x2 q23 q24 q25 x1 q30'),
 topic('Variables and groups', L + 'prelab/Overview.html', 'q26_28 q29 q13 q14'),
 topic('Coleus plants', L + 'prelab/ScienceDetective.html', 'q4 q5 q6 q7 q8 q9 q12', LAB1_TOPICS[1].story),
 topic('Cinnamon study', L + 'prelab/ScienceDetective.html', 'q15 q17 q18 q19 q20 q21', LAB1_TOPICS[2].story),
 topic('Metric conversions', '/101Labs/metric/index.html', 'q31 q32 q33 q34 q35'),
 topic('Kinds of microscopes', L + 'microscpy/MicroscopeMastery.html', 'q37 q38 q39 q40 q41 q42 q43 q44 q45_46'),
 topic('Your light microscope', L + 'microscpy/MicroscopeMastery.html', 'q47 q48 q52 x3 q53 x4 x5 x6 x7'),
 topic('Field diameters', L + 'during_lab/01_FieldDiameter.html', 'x8 x9 x10 x11'),
 topic('Cells and their sizes', L + 'during_lab/02_Anabaena_Size.html', 'x13 x14 q54 q50 q51 x12')
];
})();

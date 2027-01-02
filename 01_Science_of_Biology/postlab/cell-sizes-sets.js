/* Lab 1 Cell Sizes, after class: the manual's questions that need the results of the lab (pages 1-20 to 1-26). The student's own results are read
 * from the In-Lab pages and shown on top; they are never changed here. Engine: shared/tap-sets.js. Raise ?v= when this changes. */
(function () {
'use strict';
function pick(q, o, a, no, yes) { return { q: q, o: o, a: a, no: no, yes: yes }; }
function type(q, num, unit, no, yes, tip) { return { q: q, num: num, unit: unit, no: no, yes: yes, tip: tip || '' }; }
function conv(c, part) { part.conv = c; return part; }
function read(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
function esc(t) { return String(t).trim().replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function unit(v, u) { v = v === undefined || v === null ? '' : esc(v); return v ? (/[a-zµμ]$/i.test(v) ? v : v + '\u00a0' + u) : ''; }
function top() {
  var f = read('bios101.fieldDiameter.v1').fields || {}, a = read('anabaenaSizingLab').inputs || {}, c = read('cheekCellSizingLab').inputs || {}, IN = '../during_lab/';
  function box(name, v, page) { return v ? '<div>' + name + '<b>' + v + '</b></div>' : '<a href="' + IN + page + '">' + name + '<b>Measure it</b></a>'; }
  function size(x) { return [unit(x.cellSizeMM, 'mm'), unit(x.cellSizeUM, 'µm')].filter(Boolean).join(' = '); }
  return '<p class="lead">Your results from class</p><div class="res">' + box('<i>Hydra</i> length', unit(f['fd-hydra-length'], 'mm'), '01_FieldDiameter.html') + box('<i>Anabaena</i> cell', size(a), '02_Anabaena_Size.html') + box('Cheek cell', size(c), '03_Cheek.html') +
    (c.timesLarger ? '<div>Cheek cell is larger<b>' + esc(c.timesLarger).replace(/\s*(times|x|×)$/i, '') + ' times</b></div>' : '') + '</div>';
}
var SETS = [
 { name: 'Field diameters', qs: [
  { id: 'f1', src: 'p. 1-26, question 9', parts: [
   type('Field diameter with the 4X lens?', 5, 'mm', 'You measured it with the ruler slide, then rounded up.', '4X: <b>5 mm</b>'),
   type('With the 10X lens?', 2, 'mm', 'HPD = LPD × LPM ÷ HPM. That is 5 mm × 4 ÷ 10.', '10X: <b>2 mm</b>'),
   type('With the 40X lens?', 0.5, 'mm', 'HPD = LPD × LPM ÷ HPM. That is 5 mm × 4 ÷ 40.', '40X: <b>0.5 mm</b>')] },
  { id: 'f2', src: 'p. 1-20', parts: [pick('Which equation gives the field diameter of a higher lens?', ['HPD = LPD × LPM ÷ HPM', 'HPD = LPD × HPM ÷ LPM', 'HPD = LPM + HPM'], 0, 'A higher lens shows a smaller field, so divide by the higher magnification.', '<b>HPD = LPD × LPM ÷ HPM</b>')] },
  { id: 'f5', src: 'p. 1-26, question 5', parts: [pick('Which objective lens has the largest field of view?', ['40X', '10X', '4X'], 2, 'You see the most of the slide with the shortest lens.', 'Largest field of view: <b>4X</b>')] }] },
 { name: 'Estimate the length', qs: [
  { id: 'z1', src: 'p. 1-26, question 10', parts: [
   pick('40X lens: 10 organisms fit across the field. Which equation gives the length of one?', ['2 mm ÷ 10', '0.5 mm ÷ 10', '10 ÷ 0.5 mm'], 1, 'Divide the field diameter by the number that fit. Which field diameter goes with 40X?', 'Equation: <b>0.5 mm ÷ 10</b>'),
   type('So how long is one, in millimeters?', 0.05, 'mm', 'Field diameter ÷ how many fit. The 40X field is 0.5 mm.', '0.5 mm ÷ 10 = <b>0.05 mm</b>'),
   conv(['0.05', 'mm', 'um'], type('Now in micrometers.', 50, 'µm', '1 mm = 1000 µm. Micrometers are smaller, so the number gets bigger.', '0.05 mm = <b>50 µm</b>'))] },
  { id: 'z2', src: 'p. 1-26, question 11', parts: [
   pick('10X lens: 4 organisms fit across the field. Which equation gives the length of one?', ['2 mm ÷ 4', '0.5 mm ÷ 4', '2 mm × 4'], 0, 'Divide the field diameter by the number that fit. Which field diameter goes with 10X?', 'Equation: <b>2 mm ÷ 4</b>'),
   type('So how long is one, in millimeters?', 0.5, 'mm', 'Field diameter ÷ how many fit. The 10X field is 2 mm.', '2 mm ÷ 4 = <b>0.5 mm</b>'),
   conv(['0.5', 'mm', 'um'], type('Now in micrometers.', 500, 'µm', '1 mm = 1000 µm.', '0.5 mm = <b>500 µm</b>'))] },
  { id: 'z3', src: 'p. 1-26, question 12', parts: [
   pick('4X lens: 2 organisms fit across the field. Which equation gives the length of one?', ['5 mm × 2', '2 mm ÷ 2', '5 mm ÷ 2'], 2, 'Divide the field diameter by the number that fit. Which field diameter goes with 4X?', 'Equation: <b>5 mm ÷ 2</b>'),
   type('So how long is one, in millimeters?', 2.5, 'mm', 'Field diameter ÷ how many fit. The 4X field is 5 mm.', '5 mm ÷ 2 = <b>2.5 mm</b>'),
   conv(['2.5', 'mm', 'um'], type('Now in micrometers.', 2500, 'µm', '1 mm = 1000 µm.', '2.5 mm = <b>2500 µm</b>'))] },
  { id: 'z4', src: 'p. 1-10 and 1-11', parts: [
   conv(['20', 'um', 'mm'], type('Now the other way. A cell is 20 µm long. Write it in millimeters.', 0.02, 'mm', '1000 µm = 1 mm. Millimeters are bigger, so the number gets smaller.', '20 µm = <b>0.02 mm</b>'))] }] },
 { name: 'Using the microscope', qs: [
  { id: 'u2', src: 'p. 1-25, question 2', parts: [pick('The field is too dark, and the light dial is already up. What do you adjust, just under the stage?', ['the coarse focus knob', 'the iris diaphragm lever', 'the revolving nosepiece'], 1, 'It controls how much light goes through the slide.', 'Too dark: adjust the <b>iris diaphragm lever</b>')] },
  { id: 'u3', src: 'p. 1-25, question 3', parts: [pick('At 40X, you usually needed to do what to the light?', ['increase it', 'decrease it', 'leave it as it was at 4X'], 0, 'A higher lens lets in less light.', 'At 40X: <b>increase</b> the light')] },
  { id: 'u4', src: 'p. 1-25, question 4', parts: [pick('Why should you never move the coarse focus knob at 40X?', ['The field becomes too dark to see', 'The object moves out of the center', 'The lens is long and may crack the slide'], 2, 'Think of the working distance at 40X.', 'The 40X lens is long. It <b>may crack or break the slide</b>.')] },
  { id: 'u6', src: 'p. 1-26, question 6', parts: [
   pick('What is a wet mount?', ['a slide you make with water and a coverslip', 'a slide with a glued coverslip', 'an object mounted whole, not sectioned'], 0, 'You made two of them in class.', '<b>Wet mount</b>: made with water and a coverslip, not saved'),
   pick('What does “w.m.” on a label mean?', ['wet mount', 'whole mount', 'cross section'], 1, 'The object is not sectioned.', '<b>w.m.</b>: whole mount. The object is mounted whole, not sectioned.')] }] },
 { name: 'Two kinds of cells', qs: [
  { id: 'k1', src: 'p. 1-22, question 1', parts: [
   pick('Which cell has a true nucleus?', ['eukaryotic', 'prokaryotic', 'both'], 0, 'Eu- means true. Karyo- means nucleus.', '<b>Eukaryotic</b>: a true nucleus'),
   pick('Where is the DNA of a prokaryotic cell?', ['in a small nucleus', 'in the nucleoid, a region without a membrane', 'it has no DNA'], 1, 'Every cell has DNA. This one has no nucleus.', '<b>Prokaryotic</b>: no nucleus. The DNA is in the <b>nucleoid</b>, a region without a membrane.'),
   pick('Which cell also lacks other membrane-enclosed organelles?', ['prokaryotic', 'eukaryotic', 'neither'], 0, 'It is the simpler one.', '<b>Prokaryotic</b>: no membrane-enclosed organelles, so it is simpler')],
   write: ['Your turn: name two major differences.', 'A prokaryotic cell… A eukaryotic cell…'],
   model: 'A eukaryotic cell has a true nucleus; a prokaryotic cell keeps its DNA in a nucleoid with no membrane. A eukaryotic cell has membrane-enclosed organelles; a prokaryotic cell does not.' },
  { id: 'k7', src: 'p. 1-26, question 7', parts: [
   pick('What do most cells of an <i>Anabaena</i> filament do?', ['only photosynthesis', 'only nitrogen fixation', 'both at the same time'], 0, 'Most cells are light green from chlorophyll.', 'Most cells: <b>photosynthesis</b>'),
   pick('What does a heterocyst do?', ['only photosynthesis', 'only nitrogen fixation', 'both at the same time'], 1, 'It is a specialized cell. Manual p. 1-23.', 'Heterocyst: <b>nitrogen fixation</b>')] },
  { id: 'k8', src: 'p. 1-26, question 8', parts: [pick('Which cell is larger?', ['the <i>Anabaena</i> cell', 'the cheek cell', 'they are about the same'], 1, 'Compare your two results from class.', 'The <b>eukaryotic</b> cheek cell is many times larger')],
   write: ['About how many times larger? Use your results.', 'Cheek cell ÷ Anabaena cell = …'],
   model: 'Put both sizes in the same unit, then divide. With example numbers: a 50 µm cheek cell ÷ a 5 µm <i>Anabaena</i> cell = about 10 times larger.' }] }
];
TapSets({ key: 'lab1.cellSizes.v1', title: 'Cell Sizes', intro: 'Four short sets about what you saw in class.', sets: SETS, top: top });
})();

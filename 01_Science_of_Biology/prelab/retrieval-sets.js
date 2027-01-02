/* Lab 1 Retrieval: the manual's questions a student can answer before class (pages 1-1 to 1-19). The cell size questions are in postlab/cell-sizes-sets.js.
 * The engine and the shape of a question: shared/tap-sets.js. Same saved record as the earlier page (lab1.retrieval.v1), so what was typed there stays. Raise ?v= when this changes. */
(function () {
'use strict';
function conv(c, part) { part.conv = c; return part; }
function pick(q, o, a, no, yes) { return { q: q, o: o, a: a, no: no, yes: yes }; }
function type(q, num, unit, no, yes, tip) { return { q: q, num: num, unit: unit, no: no, yes: yes, tip: tip || '' }; }
function tip(level) { return 'You can type 3.2 x 10^-3 or 0.0032. <a class="paper" target="_blank" rel="noopener" href="OnPaper.html?level=' + level + '">Do it on paper: Level ' + level + '</a>'; }
var SETS = [
 { name: 'What is science?', qs: [
  { id: 's1', src: 'p. 1-1', parts: [
   pick('Tap three things all sciences share.', ['They ask questions about the physical world', 'Their ideas can never change', 'They use the scientific method', 'Their ideas can be tested', 'They depend on belief'], [0, 2, 3], 'That one does not fit science. See manual p. 1-2 and 1-3.', 'All sciences <b>ask questions about the physical world</b>, <b>use the scientific method</b>, and have ideas that <b>can be tested</b>'),
   pick('What makes science unique?', ['It asks questions', 'It puts its hypotheses to the test', 'It makes observations'], 1, 'All fields of knowledge do that one. See manual p. 1-4.', 'Only in science are the <b>hypotheses put to the test</b>')] },
  { id: 's3', src: 'p. 1-1, 1-2', parts: [
   pick('Tap three examples of non-science.', ['crystal power', 'astronomy', 'astrology', 'geology', 'reincarnation'], [0, 2, 4], 'That one is a science. Its ideas can be tested.', 'Non-science: <b>astrology, crystal power, reincarnation</b>'),
   pick('Why are they not science?', ['They are too old', 'Their ideas cannot be tested', 'Too few people believe them'], 1, 'Think of the test that defines science. Manual p. 1-2.', 'If an idea <b>cannot be tested</b>, it isn’t part of science')] }] },
 { name: 'Words of science', qs: [
  { id: 'w0', src: 'p. 1-3 to 1-5', parts: [{ q: 'Tap the steps of the scientific method in order.', o: ['test the hypothesis', 'make an observation', 'repeat the test', 'propose a hypothesis', 'accept or reject it', 'ask a question'], a: [1, 5, 3, 0, 4, 2], order: true, no: 'Which step comes next?', yes: 'Observe → ask → hypothesis → test → accept or reject → repeat' }] },
  { id: 'w1', src: 'p. 1-9, question 1', parts: [pick('What is a hypothesis?', ['a fact that has been proven', 'a possible answer to a question, still on trial', 'a list of observations'], 1, 'The manual calls it an “explanation on trial”.', 'Hypothesis: a <b>possible answer</b> to a question, an “explanation on trial”')] },
  { id: 'w2', src: 'p. 1-9, question 2', parts: [
   pick('Which one is broader?', ['a hypothesis, which answers one question', 'a scientific theory, which explains many observations', 'a scientific law, which explains why a pattern happens'], 1, 'One of them explains a whole range of observations.', 'A <b>theory</b> is much broader: it explains a range of observations'),
   pick('Why is a theory more widely accepted?', ['It is older', 'A famous scientist wrote it', 'A large body of evidence supports it'], 2, 'Think of what scientists keep collecting.', 'A theory is supported by a <b>large body of evidence</b>')],
   write: ['Your turn: how is a theory different from a hypothesis?', 'A theory is… A hypothesis is…'] },
  { id: 'w3', src: 'p. 1-9, question 3', parts: [
   pick('What is a scientific law?', ['a concise description of a consistently observed pattern in nature', 'a theory that has been proven', 'a first guess'], 0, 'It describes; it does not explain why.', 'Scientific law: a <b>concise description</b> of a consistently observed pattern in nature'),
   pick('New observations do not fit a scientific law. What can change?', ['Nature itself', 'Our description: the scientific law', 'Nothing: a law is final'], 1, 'Nature operates the same. Think about which one we wrote.', 'The <b>scientific law can be revised</b>; the natural law itself does not change'),
   pick('Does a well-supported theory turn into a law?', ['Yes, after enough time', 'No: a law describes, a theory explains how and why', 'Yes, once it is proven'], 1, 'Your instructor teaches this differently from manual p. 1-4.', 'No. A law <b>describes</b> the pattern; a theory <b>explains</b> how and why. <a href="/101Labs/01_Science_of_Biology/prelab/laws-theories.html">Laws and theories</a>')] },
  { id: 'w6', src: 'p. 1-9, question 6', parts: [pick('Tap two things that help uncover false claims.', ['Other scientists repeat the experiment', 'Results stay secret', 'Results are reported so anyone can verify them', 'One test is enough'], [0, 2], 'That one would hide a false claim. Manual p. 1-5.', 'False claims are found because others <b>repeat</b> the experiment and <b>verify</b> the results')] }] },
 { name: 'Variables and groups', qs: [
  { id: 'v4', src: 'p. 1-9, question 4', parts: [
   pick('Which variable does the researcher change?', ['dependent', 'control', 'independent'], 2, 'The “I” in the name: I change it.', '<b>Independent</b> variable: the one the researcher changes'),
   pick('Which variable is measured or counted?', ['dependent', 'independent', 'control'], 0, 'What happens to it depends on what was changed.', '<b>Dependent</b> variable: the outcome that is measured or counted'),
   pick('Which variables must stay constant?', ['independent', 'dependent', 'control'], 2, 'These are kept under control.', '<b>Control</b> variables: all others, kept constant')] },
  { id: 'v5', src: 'p. 1-9, question 5', parts: [
   pick('Which group is given the independent variable?', ['the control group', 'the experimental group', 'both groups'], 1, 'The other group goes without it.', '<b>Experimental group</b>: is given the independent variable'),
   pick('Why is a control group necessary?', ['It keeps the independent variable the same in both groups', 'It proves the hypothesis is correct', 'It gives something to compare with'], 2, 'Without it, how would you know what changed?', '<b>Control group</b>: does not get it, so there is something to <b>compare</b> with')] },
  { id: 'v7', src: 'p. 1-7, part B', parts: [
   pick('“The leaf is smooth and green.” What kind of observation is this?', ['quantitative', 'qualitative', 'neither: it is a hypothesis'], 1, 'Quantity means a number. Is there a number?', '<b>Qualitative</b>: describes, such as “smooth and green”'),
   pick('Tap the quantitative observation.', ['The leaf is 5 cm long', 'The water smells bad', 'The stem feels soft'], 0, 'Look for something you can measure.', '<b>Quantitative</b>: has a number, such as “5 cm long”')],
   write: ['Your turn: write one of each.', 'Qualitative: … Quantitative: …'] }] },
 { name: 'Coleus plants', story: '<p>A researcher wants to investigate whether the addition of nitrogen to the water would stimulate <i>Coleus</i> plants to grow thicker stems.</p>', qs: [
  { id: 'c1', src: 'p. 1-6, question 1', parts: [pick('Which one is the hypothesis?', ['Coleus plants need water', 'Water containing nitrogen will stimulate Coleus plants to grow thicker stems', 'Do Coleus plants like nitrogen?'], 1, 'A hypothesis is an answer you can test, not a question.', 'Hypothesis: <b>water containing nitrogen will stimulate Coleus plants to grow thicker stems</b>')] },
  { id: 'c2', src: 'p. 1-6, question 2', parts: [pick('Which one is the prediction, in “if-then” form?', ['If the stems are thick, then the plant is a Coleus', 'Nitrogen is good for plants', 'If Coleus plants get water + nitrogen, then their stems will grow thicker than with water alone'], 2, '“If” is what you do. “Then” is what you expect to see.', 'Prediction: <b>if</b> they get water + nitrogen, <b>then</b> their stems will grow thicker than with water alone')] },
  { id: 'c3', src: 'p. 1-7, questions 3 and 4', parts: [
   pick('What is the independent variable?', ['thickness of the stems', 'nitrogen in the water', 'amount of light'], 1, 'What does the researcher change?', 'Independent variable: <b>nitrogen</b>, present or absent'),
   pick('What is the dependent variable?', ['nitrogen in the water', 'size of the pot', 'thickness of the stems'], 2, 'What does the researcher measure?', 'Dependent variable: <b>thickness of the stems</b>')] },
  { id: 'c5', src: 'p. 1-7, question 5', parts: [pick('Tap the three control variables.', ['amount of water', 'amount of light', 'amount of nitrogen', 'type of soil', 'thickness of the stems'], [0, 1, 3], 'Is that one changed or measured? Then it is not a control variable.', 'Kept constant: <b>water, light, soil</b>')] },
  { id: 'c6', src: 'p. 1-7, question 6', parts: [pick('Why must everything except nitrogen be the same for both groups?', ['To save water', 'So that a difference can only come from the nitrogen', 'So that both groups grow the same'], 1, 'If two things differ, which one caused the change?', 'Then a difference can only come from the <b>nitrogen</b>')] },
  { id: 'c7', src: 'p. 1-7, questions 7 and 8', parts: [
   pick('The hypothesis is accepted. What did the researcher see?', ['The nitrogen group has thicker stems', 'Both groups have the same stems', 'The control group has thicker stems'], 0, 'Accepted means the prediction came true.', 'Accepted: the nitrogen group has <b>thicker stems</b> than the control group'),
   pick('The hypothesis is rejected. What did the researcher see?', ['The nitrogen group has thicker stems', 'The nitrogen group’s stems are no thicker than the control group’s', 'The control group was given nitrogen too, by mistake'], 1, 'Rejected means the prediction did not come true.', 'Rejected: the nitrogen group’s stems are <b>no thicker</b>')] },
  { id: 'c9', src: 'p. 1-7, question 9', parts: [pick('The hypothesis is accepted. Has it been proven correct?', ['Yes, one good experiment proves it', 'No, it is only the best explanation we have now', 'Yes, if the experiment is repeated once'], 1, 'Manual p. 1-4: a hypothesis can be proven false, but never…', '<b>No.</b> A hypothesis can never be proven correct. It is the best explanation available at the time.')],
   write: ['Your turn: explain why not.', 'It is not proven because…'] }] },
 { name: 'Cinnamon study', story: '<p>Does taking cinnamon every day change the blood glucose, fat and cholesterol of patients with type 2 diabetes?</p><ul><li><b>60 patients:</b> 1 g, 3 g or 6 g of cinnamon every day for 40 days (20 patients each).</li><li><b>60 more patients with type 2 diabetes:</b> a placebo (wheat flour) in the same amounts, also for 40 days.</li><li><b>Before and after:</b> blood glucose, fat and cholesterol were measured for every patient.</li><li><b>Results:</b> placebo, no change. Cinnamon, a drop of 18-29%.</li></ul><p>The full study is on manual p. 1-8.</p>', qs: [
  { id: 'd1', src: 'p. 1-8, question 1', parts: [pick('Which one is the hypothesis?', ['Does cinnamon change blood glucose in these patients?', 'Cinnamon every day will lower blood glucose, fat and cholesterol in patients with type 2 diabetes', 'The patients who took cinnamon had an 18-29% drop'], 1, 'A hypothesis answers the research question.', 'Hypothesis: <b>cinnamon every day will lower</b> blood glucose, fat and cholesterol in these patients')] },
  { id: 'd2', src: 'p. 1-8, question 2', parts: [pick('Which one is the prediction?', ['If patients have diabetes, then they like cinnamon', 'Cinnamon is a spice', 'If patients take cinnamon every day, then their levels will drop more than with the placebo'], 2, 'Look for “if” what is done, “then” what is expected.', 'Prediction: <b>if</b> patients take cinnamon every day, <b>then</b> their levels will drop more than with the placebo')] },
  { id: 'd3', src: 'p. 1-8, questions 3 and 4', parts: [
   pick('What is the independent variable?', ['blood glucose', 'amount of cinnamon', 'number of days'], 1, 'What did the researchers change from group to group?', 'Independent variable: the <b>amount of cinnamon</b>'),
   pick('Tap the three things that were measured: the dependent variable.', ['blood glucose', 'cinnamon', 'fat', 'cholesterol', 'wheat flour'], [0, 2, 3], 'That was given to the patients, not measured in the blood.', 'Dependent variable: the levels of <b>blood glucose, fat and cholesterol</b>')] },
  { id: 'd5', src: 'p. 1-8, question 5', parts: [pick('Tap two control variables from the study.', ['40 days for everyone', 'the amount of cinnamon', 'all patients have type 2 diabetes', 'the drop in cholesterol'], [0, 2], 'That one was different between the groups.', 'Kept constant: <b>40 days</b>, and <b>type 2 diabetes</b>')] },
  { id: 'd6', src: 'p. 1-8, questions 6 and 7', parts: [
   pick('Who is the experimental group?', ['the 60 patients who took cinnamon', 'the 60 patients who took the placebo', 'the researchers'], 0, 'Which group got the independent variable?', 'Experimental group: the <b>60 patients who took cinnamon</b>'),
   pick('Who is the control group?', ['the 20 patients who took 1 g of cinnamon', 'the 60 patients who took the placebo', 'all 120 patients'], 1, 'They got no cinnamon at all.', 'Control group: the <b>60 patients who took the placebo</b>'),
   pick('Why was the control group important?', ['To use up the wheat flour', 'To show that the drop came from the cinnamon', 'To have more patients'], 1, 'Their levels did not change. What does that tell you?', 'It shows that the drop came <b>from the cinnamon</b>, not from something else')] },
  { id: 'd8', src: 'p. 1-8, question 8', parts: [pick('Can this experiment prove the hypothesis?', ['Yes, the levels dropped', 'No, it can only support it', 'Yes, 120 patients is a large group'], 1, 'Can any hypothesis be proven correct?', '<b>No.</b> The results support it. A hypothesis can never be proven correct.')],
   write: ['Your turn: explain why not.', 'It cannot be proven because…'] }] },
 { name: 'Metric conversions', qs: [
  { id: 'm1', src: 'p. 1-10', parts: [conv(['4.8', 'm', 'km'], type('4.8 m = ? km', 0.0048, 'km', '1 km = 1000 m. Kilometers are bigger, so the number gets smaller.', '4.8 m = <b>4.8 × 10⁻³ km</b>', tip(1)))] },
  { id: 'm2', src: 'p. 1-10', parts: [conv(['709', 'cm', 'mm'], type('709 cm = ? mm', 7090, 'mm', '1 cm = 10 mm. Millimeters are smaller, so the number gets bigger.', '709 cm = <b>7.09 × 10³ mm</b>', tip(2)))] },
  { id: 'm3', src: 'p. 1-10', parts: [conv(['21.2', 'L', 'mL'], type('21.2 L = ? mL', 21200, 'mL', '1 L = 1000 mL. Milliliters are smaller, so the number gets bigger.', '21.2 L = <b>2.12 × 10⁴ mL</b>', tip(1)))] },
  { id: 'm4', src: 'p. 1-10', parts: [conv(['55', 'ug', 'g'], type('55 µg = ? g', 0.000055, 'g', '1 g = 1,000,000 µg. Grams are bigger, so the number gets smaller.', '55 µg = <b>5.5 × 10⁻⁵ g</b>', tip(1)))] },
  { id: 'm5', src: 'p. 1-10', parts: [conv(['334', 'nm', 'm'], type('334 nm = ? m', 3.34e-7, 'm', '1 m = 1,000,000,000 nm. Meters are bigger, so the number gets smaller.', '334 nm = <b>3.34 × 10⁻⁷ m</b>', tip(1)))] },
  { id: 'm6', src: 'p. 1-10', parts: [conv(['0.0076', 'km', 'mm'], type('0.0076 km = ? mm', 7600, 'mm', 'Go to meters first: 1 km = 1000 m. Then 1 m = 1000 mm.', '0.0076 km = <b>7.6 × 10³ mm</b>', tip(2)))] }] },
 { name: 'Two kinds of microscopes', qs: [
  { id: 'e1', src: 'p. 1-14, questions 1 and 2', parts: [
   pick('When was the light microscope (LM) invented?', ['about 1590', 'about 1790', 'about 1950'], 0, 'Scientists already used them in the 1600s.', 'Light microscope: <b>about 1590</b>'),
   pick('When did the electron microscope (EM) come to biology?', ['about 1850', 'about 1950', 'about 2000'], 1, 'It is much newer than the light microscope.', 'Electron microscope: <b>about 1950</b>')] },
  { id: 'e3', src: 'p. 1-14, questions 3 and 4', parts: [
   pick('Which one has better resolution?', ['LM', 'EM', 'they are the same'], 1, 'Which one shows more detail?', 'Better resolution: <b>EM</b>'),
   pick('Why? Compared to visible light, electrons have…', ['longer wavelengths', 'shorter wavelengths', 'the same wavelengths'], 1, 'Finer detail needs the other one. Manual p. 1-13.', 'Electrons have much <b>shorter wavelengths</b> than visible light')] },
  { id: 'e5', src: 'p. 1-14, question 5', parts: [
   pick('How small can an LM resolve detail?', ['2 nm', '200 nm', '20,000 nm'], 1, 'Manual p. 1-13: 0.2 micrometers.', 'LM: <b>200 nm</b>'),
   pick('How small can an EM resolve detail?', ['2 nm', '200 nm'], 0, 'It sees smaller things than the LM.', 'EM: about <b>2 nm</b>'),
   pick('So how many times better is the EM?', ['about 10 times', 'about 100 times', 'about 1,000 times'], 1, 'Divide: 200 nm ÷ 2 nm.', '200 ÷ 2 = about <b>100 times</b> better')] },
  { id: 'e6', src: 'p. 1-14, question 6', parts: [
   pick('You want to watch a living cell move. Which microscope?', ['light microscope', 'electron microscope'], 0, 'Will the cell still be alive?', 'Living cell: <b>light microscope</b>'),
   pick('Why?', ['It has better resolution', 'Preparing cells for an electron microscope kills them', 'It can magnify more'], 1, 'Think about what happens to the cell first. Textbook p. 94-97.', 'Preparing cells for an electron microscope <b>kills them</b>')] },
  { id: 'e8', src: 'p. 1-13', parts: [
   pick('You want to see a structure only 10 nm wide. Which microscope?', ['light microscope', 'electron microscope'], 1, 'The light microscope resolves 200 nm.', '10 nm: <b>electron microscope</b>'),
   pick('Why?', ['It has glass lenses that magnify more', 'You can keep raising its magnification', 'Electrons have much shorter wavelengths than light'], 2, 'Resolution is detail, not size of the image. Manual p. 1-13.', 'Electrons have much <b>shorter wavelengths</b> than light, so the detail is finer')] },
  { id: 'e7', src: 'p. 1-14, question 7', parts: [
   pick('Which EM shows the inside of a cell?', ['SEM', 'TEM', 'both'], 1, 'T is for transmission: the beam goes through a thin section.', '<b>TEM</b>: the <b>inside</b>, from a thin section'),
   pick('Which EM shows the surface and looks 3-D?', ['SEM', 'TEM', 'both'], 0, 'S is for scanning: the beam scans the outside.', '<b>SEM</b>: the <b>surface</b>, looks 3-D')] }] },
 { name: 'Your light microscope', qs: [
  { id: 'l1', src: 'p. 1-15', parts: [
   type('Total magnification with the 4X objective?', 40, 'X', 'Multiply: ocular × objective. The ocular is always 10X.', '10X × 4X = <b>40X</b>'),
   type('And with the 10X objective?', 100, 'X', 'Multiply: 10 × 10.', '10X × 10X = <b>100X</b>'),
   type('And with the 40X objective?', 400, 'X', 'Multiply: 10 × 40.', '10X × 40X = <b>400X</b>')] },
  { id: 'l2', src: 'p. 1-18', parts: [
   pick('A slide label says c.s. What does it mean?', ['cell sample', 'cross section', 'clean slide'], 1, 'It is cut across the width.', '<b>c.s.</b> (or x.s.): cross section, cut across the width'),
   pick('And l.s.?', ['longitudinal section', 'large slide', 'living specimen'], 0, 'It is cut along the length.', '<b>l.s.</b>: longitudinal section, cut along the length'),
   pick('And w.m.?', ['wet mount', 'whole mount', 'white microscope'], 1, 'Careful: it is not a wet mount.', '<b>w.m.</b>: whole mount, not sectioned')] },
  { id: 'l3', src: 'p. 1-19', parts: [
   pick('Working distance is the space between…', ['the slide and the objective', 'your eye and the ocular', 'the light and the stage'], 0, 'It is where you would add a drop of iodine.', 'Working distance: the space between the <b>slide and the objective</b>'),
   pick('A higher objective magnification makes the working distance…', ['increase', 'decrease', 'stay the same'], 1, 'Longer lenses come closer to the slide.', 'Higher magnification: the working distance <b>decreases</b>')] }] }
];
TapSets({ key: 'lab1.retrieval.v1', title: 'Retrieval', intro: 'Eight short sets, from memory. Do one, then stop or keep going.', sets: SETS, old: window.RETRIEVAL_OLD || [] });
})();

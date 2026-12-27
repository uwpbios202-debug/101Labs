/* Study Lab 2 for Lab Exam 1: Exercise 2 again in its own order. Every question comes from the lab manual, pages 2-1 to 2-13 (p = its page, checked by .claude-tools/test-lab2-study.mjs).
 * Page 2-5 (leaf cells, the demonstration photo) is left out until the Spring 2027 manual. Shape of a question: shared/recall.js. Raise ?v= in study.html when this changes. */
(function () {
'use strict';
var L = '/101Labs/02_Eukaryotes/', D = L + 'during-lab/';
function mc(id, p, text, options, why) { return { id: id, p: p, type: 'mc', text: text, options: options, correct: 0, why: why }; }   // the first choice is the right one: the page mixes them
function pairs(id, p, text, list, why, more) { var o = []; list.forEach(function (x) { if (o.indexOf(x[1]) < 0) o.push(x[1]); }); return { id: id, p: p, type: 'matching', text: text, pairs: list.map(function (x) { return { prompt: x[0], target: x[1] }; }), options: o.concat(more || []), why: why }; }
function all(id, p, text, right, wrong, why) { return { id: id, p: p, type: 'mc-multi', text: text, options: right.concat(wrong), correct: right.map(function (x, i) { return i; }), why: why }; }
var EU = '<i>Euglena</i>', PA = '<i>Paramecium</i>', ST = '<i>Stentor</i>', VO = '<i>Vorticella</i>';
function topic(name, link, qs) { return { name: name, link: link, qs: qs }; }
window.LAB2_STUDY = [
 topic('Why cells are small', D + 'Eukaryote_Cell%20Detective.html', [
  pairs('z1', '2-1', 'How big are they?', [['Most bacteria', '1 to 10 µm'], ['Eukaryotic cells', '10 to 100 µm']], 'Eukaryotic cells are about ten times larger.', ['100 to 1,000 µm']),
  pairs('z2', '2-1', 'A cube is 2 cm on each side.', [['Surface area', '24 cm²'], ['Volume', '8 cm³'], ['Surface area to volume ratio', '3 : 1']], '6 sides × 4 cm² = 24 cm². 2 × 2 × 2 = 8 cm³. 24 divided by 8 is 3.'),
  pairs('z3', '2-2', 'You double the size of the cube.', [['Surface area', '4 times larger'], ['Volume', '8 times larger']], 'The volume increases more rapidly than the surface area.', ['2 times larger']),
  mc('z4', '2-2', 'A cell becomes larger. What happens to its surface area to volume ratio?', ['It decreases', 'It increases', 'It stays the same'], 'The volume grows faster than the surface area.'),
  mc('z5', '2-2', 'Why is a small surface area to volume ratio a disadvantage for a cell?', ['Not enough molecules can pass through the plasma membrane fast enough', 'The cell has no nucleus', 'The cell cannot make a cell wall'], 'Nutrients must come in and wastes must go out through the plasma membrane.'),
  mc('z6', '2-1', 'How is a large organism different from a small one?', ['It has more small cells', 'It has larger cells'], 'Large organisms do not have larger cells than smaller organisms.')
 ]),
 topic('Plant cells and the onion', D + 'Eukaryote_Onion.html', [
  mc('p1', '2-3', 'What do all eukaryotic cells contain?', ['a nucleus', 'a cell wall', 'chloroplasts'], 'In living cells it is often very hard to see.'),
  all('p2', '2-3', 'Which three do plant cells have, but animal cells lack?', ['cell wall', 'central vacuole', 'plastids'], ['mitochondria', 'ribosomes', 'nucleus'], 'Plastids are chloroplasts, amyloplasts and chromoplasts.'),
  mc('p3', '2-3', 'Why do you add a stain to the onion cells?', ['To make the nuclei easier to see', 'To keep the cells alive', 'To make the cells larger'], 'Let the stain work for about three minutes.'),
  mc('p4', '2-3', 'What is chromatin?', ['DNA and proteins', 'only proteins', 'oil droplets'], 'You labeled it inside the nucleus.'),
  mc('p5', '2-3', 'You see a tiny round region inside the nucleus. What is it?', ['the nucleolus', 'a chloroplast', 'a food vacuole'], 'One is a nucleolus. Two or more are nucleoli.'),
  mc('p6', '2-3', 'What do onion cells store in their cytoplasm as food?', ['oil droplets', 'chlorophyll', 'mucus'], 'Look for them with the 40X lens.')
 ]),
 topic('Parenchyma cells and plastids', D + 'Eukaryote_Carrot.html', [
  mc('c1', '2-4', 'Which plant cell is the least specialized, the “typical” plant cell?', ['the parenchyma cell', 'the epidermal cell', 'the sperm cell'], 'Parenchyma cells make and store products for the plant.'),
  pairs('c2', '2-13', 'Which plastids are in these cells?', [['Carrot root cells', 'chromoplasts'], ['Leaf cells', 'chloroplasts']], 'Both are parenchyma cells.', ['amyloplasts']),
  pairs('c3', '2-13', 'Which pigment is in these plastids?', [['Chromoplasts of the carrot', 'carotene'], ['Chloroplasts of the leaf', 'chlorophyll']], 'Carotene is orange. Chlorophyll is green.'),
  mc('c4', '2-4', 'What is the main job of parenchyma cells in a leaf?', ['photosynthesis', 'movement', 'getting rid of water'], 'They contain chloroplasts.'),
  mc('c5', '2-4', 'Other parenchyma cells, in stems and roots, have no chloroplasts. What is their main job?', ['to store starch', 'to do photosynthesis', 'to capture food'], 'Most fruit is also made of parenchyma cells.')
 ]),
 topic('Flagella', D + 'Eukaryote_Euglena.html', [
  mc('f1', '2-13', 'Which protist uses a flagellum to move?', [EU, 'the amoeba', PA], 'It also has green chloroplasts.'),
  mc('f2', '2-13', 'Which animal cells use a flagellum to move?', ['sperm cells', 'neutrophils', 'red blood cells'], 'The flagellum moves them toward the egg cell.'),
  pairs('f3', '2-7', 'Where is the flagellum?', [[EU, 'at the front (anterior) end'], ['Sperm cell', 'at the back (posterior) end']], EU + ' pulls itself forward.'),
  pairs('f4', '2-6', 'Flagella or cilia?', [['One or a few, and long', 'flagella'], ['Many, and short', 'cilia']], 'They are similar in composition.'),
  mc('f5', '2-6', 'Which organelle does ' + EU + ' share with plant leaf cells?', ['chloroplasts', 'the cell wall', 'chromoplasts'], 'They hold the green pigment chlorophyll.'),
  mc('f6', '2-7', 'Why do you add methyl cellulose to the ' + EU + ' slide?', ['It slows them down', 'It stains the nucleus', 'It feeds them'], 'It makes the water thicker. Look right away: soon they stop completely.')
 ]),
 topic('Cilia', D + 'Eukaryote_Paramecium.html', [
  all('i1', '2-13', 'Which three protists have cilia?', [PA, ST, VO], [EU, 'the amoeba'], 'Cilia are tiny hairlike extensions of the cell.'),
  mc('i2', '2-8', 'What does ' + PA + ' use its cilia for?', ['to swim', 'to make sugar', 'to pump out water'], 'Cilia beat in a rapid, precisely coordinated way.'),
  pairs('i3', '2-8', 'What do these words mean?', [['Motile', 'it can swim freely'], ['Sessile', 'it is attached to something']], VO + ' is sessile. ' + ST + ' can be both.'),
  mc('i4', '2-8', 'How do sessile organisms get food with their cilia?', ['The cilia make water currents that bring food', 'The cilia digest the food', 'The cilia carry the cell to the food'], 'The organism itself stays attached.'),
  mc('i5', '2-9', 'Which organism has a macronucleus like a long string of beads?', [ST, EU, 'the amoeba'], 'Its cilia are easiest to see at the top of the funnel.'),
  mc('i6', '2-13', 'Cilia of ' + PA + ' and cilia of the human trachea: how is the inside structure?', ['the same', 'different'], 'Very different organisms share the same structure.')
 ]),
 topic('Cilia in the trachea', D + 'Eukaryote_CPCE.html', [
  mc('t1', '2-13', 'Which animal tissue in the trachea has cells with cilia?', ['ciliated pseudostratified columnar epithelium', 'loose connective tissue', 'parenchyma'], 'The trachea is the windpipe.'),
  mc('t2', '2-13', 'What do the cilia in the trachea move?', ['mucus and trapped particles', 'the whole cell', 'blood cells'], 'The mucus traps dirt and bacteria.'),
  mc('t3', '2-10', 'Where do the cilia move the mucus?', ['up to the throat', 'down to the lungs', 'into the blood'], 'There you swallow it.'),
  mc('t4', '2-10', 'Why is it good that the particles go to the digestive system?', ['It can dispose of them better than the delicate lungs', 'They are food for the cells', 'The lungs need the space for blood'], 'Mucus protects the lungs.'),
  mc('t5', '2-10', 'What is directly under the thin epithelium layer?', ['loose connective tissue', 'the inside space of the trachea', 'mucus'], 'Air passes on the other side, next to the cilia.')
 ]),
 topic('Water balance', D + 'Eukaryote_Stentor.html', [
  mc('w1', '2-13', 'These protists live in freshwater. What kind of environment is that for the cell?', ['hypotonic', 'hypertonic'], 'Freshwater has fewer solutes than the cell.'),
  mc('w2', '2-13', 'What does the water do?', ['It enters the cell', 'It leaves the cell'], 'It enters by osmosis.'),
  mc('w3', '2-13', 'Which organelle pumps the water out?', ['the contractile vacuole', 'the food vacuole', 'the macronucleus'], 'It collects the water first, then pumps it out.'),
  mc('w4', '2-9', 'What is the word for the control of solutes and water balance?', ['osmoregulation', 'phagocytosis', 'photosynthesis'], 'The contractile vacuole does this work.'),
  pairs('w5', '2-9', 'How do you tell the vacuoles of ' + ST + ' apart?', [['Contractile vacuole', 'large, round and clear'], ['Food vacuole', 'small and dark']], 'Both are usually visible in ' + ST + '.')
 ]),
 topic('Pseudopodia', D + 'Eukaryote_Amoeba.html', [
  mc('a1', '2-11', 'What does “pseudopodia” mean?', ['false feet', 'cell eating', 'tiny hairs'], 'They can bulge from anywhere on the cell surface.'),
  mc('a2', '2-13', 'Which protist moves and captures food with pseudopodia?', ['the amoeba', PA, EU], 'It continually changes its shape.'),
  mc('a3', '2-13', 'Which blood cells also use pseudopodia?', ['neutrophils', 'red blood cells', 'platelets'], 'They are white blood cells.'),
  mc('a4', '2-13', 'Besides movement, what do neutrophils use pseudopodia for?', ['to engulf bacteria', 'to carry oxygen', 'to pump out water'], 'This is phagocytosis: “cell eating”.'),
  mc('a5', '2-11', 'A food vacuole forms in the amoeba. What digests the food?', ['enzymes from a lysosome', 'the contractile vacuole', 'the nucleus'], 'The lysosome fuses with the food vacuole.'),
  mc('a6', '2-12', 'How do you find a neutrophil in the blood smear?', ['Its nucleus has many lobes', 'It is a small pink disc', 'It has a flagellum'], 'The small pink discs are red blood cells.'),
  mc('a7', '2-12', 'Which lens do you use for the blood smear?', ['100X oil immersion', '10X', '4X'], 'The cells are very small.')
 ]),
 topic('Animal cell or plant cell?', L + 'postlab/postlab.html#compare', [
  all('v1', '2-12', 'Which five do animal cells AND plant cells have?', ['plasma membrane', 'mitochondrion', 'nucleus', 'chromatin', 'ribosome'], ['cell wall', 'chloroplast'], 'Both are eukaryotic cells.'),
  pairs('v2', '2-12', 'Which cells have it?', [['Cell wall', 'plant cells'], ['Chloroplast', 'plant cells'], ['Central vacuole', 'plant cells'], ['Lysosome', 'animal cells']], 'In plant cells, the central vacuole does much of the work of lysosomes.'),
  pairs('v3', '2-12', 'Animal cells or plant cells?', [['Pseudopodia', 'animal cells'], ['Cilia', 'animal cells']], 'Neutrophils have pseudopodia. Cells of the trachea have cilia.', ['plant cells'])
 ]),
 topic('Protists are eukaryotic', L + 'prelab/Eukaryote2.html', [
  mc('e1', '2-6', 'What is a protist?', ['a eukaryote that is not a plant, animal or fungus', 'a prokaryote that lives in water', 'a small animal'], 'It is an informal word.'),
  mc('e2', '2-13', 'Are unicellular protists eukaryotic or prokaryotic?', ['eukaryotic', 'prokaryotic'], 'One cell does all the work of the organism.'),
  all('e3', '2-13', 'Which two did you see in lab that prove it?', ['a nucleus', 'organelles such as vacuoles'], ['cells as small as bacteria', 'no membranes inside the cell'], 'You saw the nucleus in the stained amoeba, and the macronucleus in ' + PA + ' and ' + ST + '.')
 ])
];
})();

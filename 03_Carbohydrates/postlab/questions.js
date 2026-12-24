/* Lab 3 Post-Lab: 10 questions about the Biologist's Eye picture (look(), 12/23: they were on that page), then the 25 written questions of manual pages 3-2, 3-7 (4 to 10) and 3-15, for a student with ADHD.
 * Eight small sets, one question on the screen, long questions cut into taps. A wrong tap is crossed out with a hint; nothing is ever failed.
 * Part: { q, o: choices, a: right one, no: hint, yes: line kept on the screen }; a: [..] = tap them all. write = last, in their own words.
 * Saved as lab3.questions.v1: q[id] = { p: part, x: wrong taps in this part, g: right taps so far, m: missed once, d: done, w: words, h: [molecule, beat] in the drawing lesson, hd: lesson seen }, set, id. */
(function () {
'use strict';
var KEY = 'lab3.questions.v1', app = document.getElementById('app'), S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.q = S.q || {};
// takes what is on the device now, puts in (or clears) the questions in l and the place; so a second tab of the page loses nothing
function save(l) {
  var x; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* private window */ }
  if (x && typeof x === 'object' && !Array.isArray(x)) { x.q = x.q && typeof x.q === 'object' ? x.q : {}; (l || []).forEach(function (q) { if (S.q[q.id]) x.q[q.id] = S.q[q.id]; else delete x.q[q.id]; }); x.id = S.id; x.again = S.again; S = x; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ }
}

/* ---- small drawings in the kit colors: [symbol, x, y] and [from, to, how many bonds]; '' = the rest of the molecule ---- */
var INK = { C: ['#222', '#fff'], O: ['#1f6fdb', '#fff'], N: ['#d3222a', '#fff'], H: ['#fff', '#000'] };
function pic(say, atoms, bonds) {
  var xs = atoms.map(function (a) { return a[1]; }), ys = atoms.map(function (a) { return a[2]; }), x0 = Math.min.apply(0, xs) - .5, y0 = Math.min(-1, Math.min.apply(0, ys)) - .5, w = Math.max.apply(0, xs) + .5 - x0, h = Math.max(1, Math.max.apply(0, ys)) + .5 - y0;
  return '<svg viewBox="' + [x0, y0, w, h].join(' ') + '" role="img" aria-label="' + say + '">' + bonds.map(function (b) {
    var p = atoms[b[0]], q = atoms[b[1]], dx = q[1] - p[1], dy = q[2] - p[2], l = Math.hypot(dx, dy), n = b[2] || 1;
    return (n === 1 ? [0] : n === 2 ? [-.11, .11] : [-.2, 0, .2]).map(function (o) { return '<line x1="' + (p[1] - dy / l * o) + '" y1="' + (p[2] + dx / l * o) + '" x2="' + (q[1] - dy / l * o) + '" y2="' + (q[2] + dx / l * o) + '" stroke="#444" stroke-width=".1"/>'; }).join('');
  }).join('') + atoms.map(function (a) { return a[0] ? '<circle cx="' + a[1] + '" cy="' + a[2] + '" r="' + (a[0] === 'H' ? .32 : .4) + '" fill="' + INK[a[0]][0] + '" stroke="#222" stroke-width=".05"/><text x="' + a[1] + '" y="' + a[2] + '" fill="' + INK[a[0]][1] + '">' + a[0] + '</text>' : ''; }).join('') + '</svg>';
}
var OH = pic('O bonded to H', [['', 0, 0], ['O', 1.1, 0], ['H', 2.1, 0]], [[0, 1], [1, 2]]);
var CO = pic('C with a double bond to O', [['', .3, -.8], ['', .3, .8], ['C', 1.1, 0], ['O', 2.3, 0]], [[0, 2], [1, 2], [2, 3, 2]]);
var COOH = pic('C with a double bond to O and a single bond to O H', [['', 0, 0], ['C', 1, 0], ['O', 1.75, -.9], ['O', 1.75, .9], ['H', 2.75, .9]], [[0, 1], [1, 2, 2], [1, 3], [3, 4]]);
var NH2 = pic('N bonded to two H', [['', 0, 0], ['N', 1, 0], ['H', 1.75, -.85], ['H', 1.75, .85]], [[0, 1], [1, 2], [1, 3]]);
var C2H4 = pic('two C with a double bond, each with two H', [['C', 1, 0], ['C', 2.3, 0], ['H', .3, -.8], ['H', .3, .8], ['H', 3, -.8], ['H', 3, .8]], [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]]);
var CO2 = pic('C between two O, each a double bond', [['O', 0, 0], ['C', 1.3, 0], ['O', 2.6, 0]], [[0, 1, 2], [1, 2, 2]]);
var C2H2 = pic('two C with a triple bond, each with one H', [['H', 0, 0], ['C', 1, 0], ['C', 2.4, 0], ['H', 3.4, 0]], [[0, 1], [1, 2, 3], [2, 3]]);
var C3H8 = pic('three C in a row with eight H', [['C', 1, 0], ['C', 2, 0], ['C', 3, 0], ['H', 0, 0], ['H', 4, 0], ['H', 1, -1], ['H', 1, 1], ['H', 2, -1], ['H', 2, 1], ['H', 3, -1], ['H', 3, 1]], [[0, 1], [1, 2], [0, 3], [2, 4], [0, 5], [0, 6], [1, 7], [1, 8], [2, 9], [2, 10]]);
var GROUPS = [COOH, OH, NH2, CO], MOLS = [C3H8, C2H4, C2H2, CO2];
var TERMS = ['many units joined in a chain', 'one small unit', 'splitting by adding water', 'joining by taking out water'];
function pick(q, o, a, no, yes) { return { q: q, o: o, a: a, no: no, yes: yes }; }

function look(id, q, o, a, no, why) { return { id: id, fig: 1, src: 'From the picture', why: why, parts: [pick(q, o, a, no, '<b>' + o[a] + '</b>')] }; }   // the picture stands beside the question
var FIG = '<a class="fig" href="images/polymers.jpg" target="_blank" title="Open the picture full size"><img src="images/polymers.jpg" alt="Starch, glycogen and cellulose in plants and animals"></a>';

var SETS = [
 { name: 'Picture: starch and glycogen', qs: [
  look('f2', 'A student examines the image showing starch granules in potato tuber cells and glycogen granules in muscle tissue. Which statement accurately explains the localization of these storage polysaccharides?', [
    'Starch and glycogen are both stored in mitochondria, because that is where cells respire glucose.',
    'Starch is stored in the plant cell wall; glycogen is stored inside the lysosomes of muscle cells.',
    'Starch floats free in the plant cell cytoplasm; glycogen is stored inside plastids in muscle cells.',
    'Starch is stored in amyloplasts of plant cells; glycogen is stored as granules in the muscle cytoplasm.',
    'Starch and glycogen are both stored outside cells, in the spaces between them, ready for quick use.'], 3, 'Read the two labels next to the microscope photos.',
    'The image explicitly labels \'Storage structures (plastids) containing starch granules in a potato tuber cell\' and \'Glycogen granules stored in muscle tissue.\' Starch is synthesized and stored within amyloplasts (a type of plastid) in plant storage tissues like potato tubers (parenchyma cells). Glycogen, the animal equivalent, is stored as granules in the cytoplasm of liver and muscle cells—not within membrane-bound organelles.'),
  look('f3', 'Comparing the molecular structures shown in the image, which polymer exhibits the MOST extensive branching, and what functional advantage does this provide?', [
    'Cellulose; its many branches give more surface for hydrogen bonding between neighbouring microfibrils.',
    'Amylose; a branch every 10 to 15 glucose units packs it tightly, so more energy fits in each cell.',
    'Glycogen; a branch every 8 to 12 glucose units gives many chain ends for releasing glucose quickly.',
    'Amylopectin; it has more branches than glycogen, so plants can release energy faster than animals.',
    'All three branch equally, because they are all built from glucose monomers joined the same way.'], 2, 'Look for the words “extensively branched”.',
    'The image clearly labels glycogen as \'extensively branched\' with visible branch points. Glycogen has α-1,6-glycosidic bonds approximately every 8-12 glucose residues, creating a highly branched structure. This maximizes the number of non-reducing ends where enzymes (glycogen phosphorylase) can simultaneously cleave glucose units, enabling rapid energy mobilization in muscle tissue during contraction.'),
  look('f10', 'A runner\'s muscles mobilize glycogen during a sprint, while a potato tuber cell maintains its starch reserves. Why is glycogen more extensively branched than amylopectin in starch, despite both serving energy storage functions?', [
    'Animals move and need energy fast, while plants stay still, so their starch has no branches at all.',
    'The two branch identically; the faster release in muscle comes only from using different enzymes.',
    'Its branches hold more energy per gram, because branching adds extra bonds to every glucose unit.',
    'Its more frequent branches give more chain ends, so enzymes can release glucose from many at once.',
    'Starch is the more branched of the two, so a tuber can release its energy faster than a muscle can.'], 3, 'Count the ends of the glycogen chains.',
    'The image labels glycogen as \'extensively branched,\' showing dense branching compared to amylose (unbranched) and amylopectin (somewhat branched). The functional reason is kinetic: during muscle contraction, ATP demand spikes, requiring rapid glucose release. Glycogen phosphorylase and debranching enzymes work simultaneously on many branch termini (non-reducing ends). More branches = more enzyme binding sites = faster mobilization.'),
  look('f7', 'A researcher isolates starch-containing amyloplasts from potato tuber tissue. Which combination of tissue type, cell type, and organelle classification is correct?', [
    'Muscle tissue → storage cells → amyloplasts, which are organelles that work like mitochondria.',
    'Parenchyma tissue → storage cells → amyloplasts, which are plastids that have no chlorophyll.',
    'Vascular tissue → xylem cells → amyloplasts, which are building parts of the plant cell wall.',
    'Parenchyma tissue → leaf cells → amyloplasts, which are organelles that carry out photosynthesis.',
    'Connective tissue → glycogen-storing cells → amyloplasts, which are a modified kind of lysosome.'], 1, 'It is a potato, and storage structures there have no green color.',
    'The image labels the source as \'potato tuber cell\' and shows \'storage structures (plastids) containing starch granules.\' Potato tubers are storage organs composed of parenchyma tissue—simple plant tissue with large vacuoles and plastids specialized for storage. Amyloplasts are a type of plastid (like chloroplasts) but lack chlorophyll and specialize in starch synthesis/storage.'),
  look('f6', 'If the enzyme amylase hydrolyzes starch into disaccharide units during digestion, which statement correctly describes the relationship between monomers, disaccharides, and polymers in this process?', [
    'Starch is a disaccharide of amylose and amylopectin monomers; amylase turns it into glucose polymers.',
    'Glucose is a polymer made of starch monomers; amylase breaks this polymer into maltose disaccharides.',
    'Starch is a polymer of glucose; amylase breaks it into maltose, a disaccharide of two glucose monomers.',
    'Maltose is a polymer of glucose and starch is a monomer; amylase turns these monomers into polymers.',
    'Amylose and amylopectin are disaccharides; amylase joins them into a glucose polymer called starch.'], 2, 'Mono- means one. Di- means two. Poly- means many.',
    'The image shows starch (amylose) as a polymer—long chains of glucose monomers (single hexagonal rings) connected by glycosidic bonds. A monomer is the building block (glucose), a polymer is many monomers linked (starch = 100s-1000s of glucose units), and a disaccharide is two monomers (maltose = 2 glucose). Amylase hydrolyzes starch by breaking internal α-1,4-glycosidic bonds, producing maltose.')] },
 { name: 'Picture: bonds and cellulose', qs: [
  look('f4', 'During starch synthesis in potato amyloplasts, glucose monomers are joined through which reaction, and what is required to break these bonds during digestion?', [
    'Hydrolysis joins them by adding water; dehydration synthesis breaks the bonds by removing water.',
    'Phosphorylation joins them by adding phosphate; dephosphorylation breaks the bonds by removing it.',
    'Oxidation joins them by removing electrons; reduction breaks the bonds by adding electrons back.',
    'Dehydration synthesis joins them with hydrogen bonds; hydrolysis breaks those hydrogen bonds again.',
    'Dehydration synthesis joins them by removing water; hydrolysis breaks the bonds by adding water.'], 4, 'Dehydration means “loss of water”. Hydrolysis is the reverse.',
    'Polysaccharide synthesis (starch, glycogen, cellulose) occurs via dehydration synthesis: two monosaccharides approach, a hydroxyl (-OH) from one and a hydrogen (-H) from the other are removed to form H₂O, creating a glycosidic bond (C-O-C). The image shows glucose monomers linked in chains—each linkage required removal of H₂O. Digestion reverses this: hydrolysis adds H₂O back across the glycosidic bond, breaking it into monosaccharides.'),
  look('f1', 'What structural difference between amylose and cellulose accounts for their drastically different physical properties and biological functions?', [
    'Amylose is built from α-glucose and cellulose from β-glucose, but their bonds give the same chain shape.',
    'Amylose has α-1,4 bonds and coils into a helix; cellulose has β-1,4 bonds and forms straight chains.',
    'Amylose has many α-1,6 branch points that make it compact; cellulose is unbranched and stays soluble.',
    'Amylose is stored inside plastids and cellulose outside the cell, but their molecules are identical.',
    'Amylose alternates α and β glucose in a straight chain; cellulose has only β-glucose in a branched one.'], 1, 'Look at the chains: one coils, one is straight.',
    'The image clearly shows that amylose (starch) forms a helical structure due to α-1,4-glycosidic bonds between α-glucose monomers, making it compact and suitable for energy storage in amyloplasts. In contrast, cellulose contains β-1,4-glycosidic bonds between β-glucose units, which flip every other glucose 180°, creating linear chains that associate via hydrogen bonds into rigid microfibrils for structural support in plant cell walls.'),
  look('f5', 'The image shows cellulose microfibrils with \'hydrogen bonds between parallel cellulose molecules hold them together.\' Why are hydrogen bonds critical for cellulose\'s structural role in plant cell walls, but NOT emphasized in starch\'s storage function?', [
    'Straight cellulose chains lie side by side and bond to each other; coiled starch chains pack for storage.',
    'Hydrogen bonds in cellulose are covalent and stronger than glycosidic bonds; starch has none at all.',
    'Cellulose meets water in the cell wall and so can hydrogen bond; starch is stored dry and cannot.',
    'Cellulose and starch bond the same way, but starch is digested too fast for its bonds to matter.',
    'Cellulose chains hydrogen bond only to lignin in the wall; starch chains bond only to glycogen.'], 0, 'Look at the dotted lines. Which chains lie side by side?',
    'The image depicts cellulose microfibrils as bundles of ~80 linear cellulose molecules held together by extensive hydrogen bonding. The β-1,4-glycosidic bonds force adjacent glucose units to flip 180°, creating fully extended, linear chains with -OH groups projecting outward for maximal H-bonding with neighboring chains. This creates rigid, insoluble microfibrils that resist tension—essential for cell wall strength.'),
  look('f8', 'A biologist compares the properties of cellulose in plant cell walls and starch in potato amyloplasts. Which pairing of properties correctly distinguishes structural from storage polysaccharides?', [
    'Cellulose: branched α-linked chains, easily broken for energy. Starch: unbranched, insoluble chains for support.',
    'Cellulose: coiled α-1,4 chains that store energy in chloroplasts. Starch: β-1,4 chains that stiffen cell walls.',
    'Cellulose and starch: the same chains with the same uses, differing only in being in plant or animal cells.',
    'Cellulose: fructose chains that store energy in muscle. Starch: galactose chains that support the cell wall.',
    'Cellulose: unbranched, insoluble β-1,4 chains for support. Starch: α-linked chains, easily broken for energy.'], 4, 'Cellulose is in the cell wall. Starch is in the potato.',
    'The image clearly distinguishes these polymers: cellulose (bottom panel) shows unbranched chains forming microfibrils with extensive H-bonding in cell walls—this rigidity provides structural support. Most animals lack cellulase enzymes to break β-1,4-bonds. Starch (top panel) shows amylose (unbranched helix) and amylopectin (branched) stored in amyloplasts; α-1,4/α-1,6-bonds are readily hydrolyzed by amylases for energy release.'),
  look('f9', 'The image depicts cellulose microfibrils as \'bundles of about 80 cellulose molecules\' in plant cell walls. What level of structural organization does a microfibril represent, and what forces maintain this organization?', [
    'Quaternary: many cellulose chains assembled together, held by hydrogen bonds between neighbouring chains.',
    'Primary: one cellulose molecule on its own, folded up and held in shape by peptide bonds along the chain.',
    'Secondary: one cellulose chain coiled into an α-helix and held in shape by covalent disulfide bonds.',
    'Tertiary: one cellulose chain folded into a compact ball and held in shape by hydrophobic interactions.',
    'Primary: many free glucose monomers bundled together and held in place by glycosidic bonds between them.'], 0, 'Many chains together, held by the dotted lines.',
    'Structural biology defines protein organization as: primary (sequence), secondary (local folding like α-helices), tertiary (3D fold of one chain), quaternary (multiple chains associating). This terminology extends to polysaccharides: a single cellulose chain is analogous to \'primary\' (glucose sequence + glycosidic bonds), but microfibrils represent ~80 parallel cellulose chains held together by inter-chain hydrogen bonds—analogous to quaternary structure (multi-chain assembly).')] },
 { name: 'Carbon', qs: [
  { id: 'a1', src: 'Manual p. 3-2, question 1', parts: [
   pick('How many valence electrons does a carbon atom have?', ['2', '4', '6'], 1, 'Look at the black carbon in the kit. Count its pegs.', 'Valence electrons: <b>4</b>'),
   pick('So how many single covalent bonds does it form?', ['4', '1', '8'], 0, 'One bond for each valence electron.', 'Single covalent bonds: <b>4</b>')] },
  { id: 'a2', src: 'Manual p. 3-2, question 2', parts: [
   pick('Besides carbon, tap the other five most common elements in living things.', ['hydrogen', 'sodium', 'oxygen', 'sulfur', 'helium', 'nitrogen', 'iron', 'phosphorus'], [0, 2, 3, 5, 7], 'Not one of the five. Manual p. 3-1 names most of them.', '<b>Hydrogen, oxygen, nitrogen, phosphorus, sulfur</b>')] },
  { id: 'a4', src: 'Manual p. 3-2, question 4', how: 1, parts: [      // how: the drawing lesson (draw-molecules.js) comes first; its place is saved in q.a4.h
   pick('Tap C₂H₄', MOLS, 1, 'You need 2 black carbons and 4 hydrogens.', 'C₂H₄: 2 carbons with a <b>double bond</b>, 4 hydrogens'),
   pick('Tap C₂H₂', MOLS, 2, 'You need 2 black carbons and only 2 hydrogens.', 'C₂H₂: 2 carbons with a <b>triple bond</b>, 2 hydrogens'),
   pick('Tap CO₂', MOLS, 3, 'One carbon, two blue oxygens.', 'CO₂: 1 carbon, a <b>double bond</b> to each oxygen'),
   pick('Tap C₃H₈', MOLS, 0, 'Count the black carbons. You need 3.', 'C₃H₈: 3 carbons in a row, 8 hydrogens. Now draw C₂H₄, CO₂ and C₃H₈ in your manual.')] }] },
 { name: 'Groups and words', qs: [
  { id: 'a3', src: 'Manual p. 3-2, question 3', parts: [
   pick('Tap the hydroxyl group', GROUPS, 1, 'It is just –OH.', 'Hydroxyl: <b>–OH</b>'),
   pick('Tap the carbonyl group', GROUPS, 3, 'One carbon, one oxygen, a double bond.', 'Carbonyl: <b>C=O</b>'),
   pick('Tap the carboxyl group', GROUPS, 0, 'It has a C=O and an –OH on the same carbon.', 'Carboxyl: <b>–COOH</b>'),
   pick('Tap the amino group', GROUPS, 2, 'Look for nitrogen (red).', 'Amino: <b>–NH₂</b>. Now draw all four in your manual.')] },
  { id: 'a5', src: 'Manual p. 3-2, question 5', parts: [
   pick('What is a monomer?', TERMS, 1, 'Mono- means one.', 'Monomer: <b>one small unit</b>'),
   pick('What is a polymer?', TERMS, 0, 'Poly- means many.', 'Polymer: <b>many units joined in a chain</b>'),
   pick('What is a dehydration reaction?', TERMS, 3, 'Dehydration means “loss of water”.', 'Dehydration reaction: <b>joining by taking out water</b>'),
   pick('What is a hydrolysis reaction?', TERMS, 2, 'It is the reverse of dehydration.', 'Hydrolysis reaction: <b>splitting by adding water</b>')] },
  { id: 'a6', src: 'Manual p. 3-2, question 6', parts: [
   pick('Tap the four major classes of large biological molecules.', ['proteins', 'water', 'lipids', 'salts', 'carbohydrates', 'nucleic acids', 'oxygen'], [0, 2, 4, 5], 'That one is not a large biological molecule.', '<b>Carbohydrates, lipids, proteins, nucleic acids</b>')] }] },
 { name: 'Starch, glycogen, cellulose', qs: [
  { id: 'b4', src: 'Manual p. 3-7, question 4', parts: [pick('Which one do plants use for storage?', ['glycogen', 'starch', 'cellulose'], 1, 'You found it in the potato.', 'Storage in plants: <b>starch</b> (amylose and amylopectin)')] },
  { id: 'b5', src: 'Manual p. 3-7, question 5', parts: [pick('Which one is stored in animal liver and muscle cells?', ['starch', 'cellulose', 'glycogen'], 2, 'It is the one plants do not have.', 'Storage in animals: <b>glycogen</b>')] },
  { id: 'b6', src: 'Manual p. 3-7, question 6', parts: [pick('Which one builds plant structure and is never branched?', ['cellulose', 'starch', 'glycogen'], 0, 'It is in the cell walls.', 'Structure in plants, always unbranched: <b>cellulose</b>')] },
  { id: 'b7', src: 'Manual p. 3-7, question 7', parts: [pick('About how many cellulose molecules make one microfibril?', ['about 8', 'about 80', 'about 8,000'], 1, 'Check textbook Fig. 5.6 c.', 'One microfibril: <b>about 80</b> cellulose molecules')] }] },
 { name: 'Who can digest cellulose?', qs: [
  { id: 'b8', src: 'Manual p. 3-7, question 8', parts: [
   pick('Starch is made from which glucose?', ['alpha (α)', 'beta (β)'], 0, 'Manual p. 3-5: starch and glycogen use the same one.', 'Starch: <b>alpha (α)</b> glucose'),
   pick('Cellulose is made from which glucose?', ['alpha (α)', 'beta (β)'], 1, 'It is not the one in starch.', 'Cellulose: <b>beta (β)</b> glucose'),
   pick('Our enzymes can break only one kind of link. Which one?', ['the beta links in cellulose', 'the alpha links in starch'], 1, 'We can digest potatoes, but not cotton.', 'Our enzymes break <b>alpha links</b>, not beta links')],
   write: ['Your turn: why can we digest starch but not cellulose?', 'We can digest starch because…'] },
  { id: 'b9', src: 'Manual p. 3-7, question 9', parts: [
   pick('We cannot digest cellulose. What do we call it in food?', ['sugar', 'fiber', 'starch'], 1, 'Look for this word on a cereal box.', 'In food, cellulose is <b>fiber</b>'),
   pick('How does it help us?', ['It gives us quick energy', 'It helps food pass through the digestive tract', 'It turns into glycogen'], 1, 'We cannot break it down, so it gives us no energy.', 'It <b>helps food pass smoothly</b> through the digestive tract')],
   write: ['Your turn: why is cellulose important in a healthful diet?', 'Cellulose is important because…'] },
  { id: 'b10', src: 'Manual p. 3-7, question 10', parts: [
   pick('Who breaks down the cellulose for a cow?', ['the cow’s own stomach acid', 'microorganisms living in its gut', 'the grass itself'], 1, 'The cow has helpers.', 'Cow: <b>microorganisms in its gut</b> hydrolyze the cellulose'),
   pick('And for a termite?', ['microorganisms living in its gut', 'its strong jaws'], 0, 'The manual says “similarly”.', 'Termite: <b>the same way</b>')],
   write: ['Your turn: say it in one sentence.', 'Cows and termites can use cellulose because…'] }] },
 { name: 'Sugar on the move', qs: [
  { id: 'c1', src: 'Manual p. 3-15, question 1', parts: [pick('What does phloem do?', ['It carries water up from the roots', 'It carries sugars to where they are needed', 'It holds the stem up'], 1, 'Water goes in the xylem.', 'Phloem: <b>transports sugars</b> from where they are made to where they are needed')] },
  { id: 'c2', src: 'Manual p. 3-15, question 2', parts: [
   pick('What is a sugar source?', ['an organ that uses up sugar', 'an organ that makes more sugar than it uses'], 1, 'Source means where it comes from.', 'Sugar source: a <b>net producer</b> of sugar'),
   pick('Tap the two examples.', ['mature leaves doing photosynthesis', 'growing roots', 'a storage organ breaking down its starch', 'fruits'], [0, 2], 'That one takes sugar in.', 'Examples: <b>mature leaves</b>, and <b>storage organs breaking down starch</b>')] },
  { id: 'c3', src: 'Manual p. 3-15, question 3', parts: [
   pick('What is a sugar sink?', ['an organ that uses or stores sugar', 'an organ that makes sugar'], 0, 'A sink is where it ends up.', 'Sugar sink: a <b>net consumer or depository</b> of sugar'),
   pick('Tap the four examples.', ['growing roots', 'mature leaves', 'stems', 'buds', 'fruits'], [0, 2, 3, 4], 'That one makes sugar. It is a source.', 'Examples: <b>growing roots, stems, buds, fruits</b>')] },
  { id: 'c4', src: 'Manual p. 3-15, question 4', parts: [
   pick('In summer, a tuber stockpiles sugar. So it is a…', ['source', 'sink'], 1, 'Sugar is going in.', 'Summer: a <b>sink</b>. It stockpiles sugars.'),
   pick('In spring, its starch breaks down and the sugar leaves. So it is a…', ['source', 'sink'], 0, 'Sugar is going out.', 'Spring: a <b>source</b>. Its sugars go to the growing shoot tips.')],
   write: ['Your turn: how can a tuber be both?', 'In summer… In spring…'] },
  { id: 'c5', src: 'Manual p. 3-15, question 5', parts: [pick('Tap the two kinds of human cells that store glycogen.', ['nerve cells', 'liver cells', 'skin cells', 'skeletal muscle cells'], [1, 3], 'Not that one. See manual p. 3-3.', 'Glycogen is stored in <b>liver cells</b> and <b>skeletal muscle cells</b>')] },
  { id: 'c6', src: 'Manual p. 3-15, question 6', parts: [pick('Without food, how long does the glycogen last?', ['about an hour', 'about a day', 'about a month'], 1, 'See manual p. 3-3.', 'Glycogen lasts <b>about a day</b>')] }] },
 { name: 'Cells of the stem', qs: [
  { id: 'c7', src: 'Manual p. 3-15, question 7', parts: [pick('Which cells sit just below the epidermis and give flexible support?', ['collenchyma', 'sclerenchyma', 'xylem'], 0, 'The strings in celery are made of these.', 'Flexible support: <b>collenchyma</b>')] },
  { id: 'c8', src: 'Manual p. 3-15, question 8', parts: [pick('What do sclerenchyma cells do?', ['store starch', 'carry sugar', 'give rigid support'], 2, 'Their walls are very thick.', 'Sclerenchyma: <b>rigid support</b>')] },
  { id: 'c9', src: 'Manual p. 3-15, question 9', parts: [pick('Compared to collenchyma, sclerenchyma cells are…', ['less rigid', 'more rigid'], 1, 'One is flexible. One is rigid.', 'Sclerenchyma cells are <b>more</b> rigid')] },
  { id: 'c10', src: 'Manual p. 3-15, question 10', parts: [pick('When sclerenchyma cells are mature and working, they are…', ['living', 'dead'], 1, 'Their thick walls do the job alone. Textbook p. 764.', 'Sclerenchyma cells are <b>dead</b> at functional maturity')] },
  { id: 'c11', src: 'Manual p. 3-15, question 11', parts: [
   pick('Which sclerenchyma did you see in the sunflower stem?', ['sclereids', 'fibers'], 1, 'They are long, and sit in the vascular bundles.', '<b>Fibers</b>: vascular bundles of the sunflower stem'),
   pick('Which did you see in the pear?', ['sclereids', 'fibers'], 0, 'They make the pear gritty.', '<b>Sclereids</b>: pear fruit')] },
  { id: 'c12', src: 'Manual p. 3-15, question 12', parts: [
   pick('Inside the ring of vascular bundles is the…', ['pith', 'cortex'], 0, 'It is the center of the stem.', 'Inside the ring: <b>pith</b>'),
   pick('Outside the ring is the…', ['pith', 'cortex'], 1, 'It is between the ring and the epidermis.', 'Outside the ring: <b>cortex</b>')] }] }
];
window.LAB3_SETS = SETS;
if (window.LAB3_SETS_ONLY) return;      // the Study page (study-sets.js) takes the questions from here and runs none of this page
var ALL = []; SETS.forEach(function (s, i) { s.qs.forEach(function (q) { q.set = i; ALL.push(q); }); });
function by(id) { return ALL.filter(function (q) { return q.id === id; })[0]; }
function st(q) { return S.q[q.id] || (S.q[q.id] = { p: 0 }); }
function touched(s) { return !!(s && (s.p || s.h || s.d || s.w || (s.x || []).length || (s.g || []).length)); }
function done(q) { return !!(S.q[q.id] && S.q[q.id].d); }
function left(i) { return SETS[i].qs.filter(function (q) { return !done(q); }); }
function dots(i, now) { return '<span class="dots" role="img" aria-label="' + (SETS[i].qs.length - left(i).length) + ' of ' + SETS[i].qs.length + ' done">' + SETS[i].qs.map(function (q) { return '<i class="' + (q === now ? 'c' : done(q) ? 'd' : '') + '"></i>'; }).join('') + '</span>'; }
function put(h, focus) { DrawMolecules.stop(); app.innerHTML = h; if (focus) { var f = app.querySelector(focus); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }

/* ---- Clear: this question, a finished set, or everything; two taps, then Undo. The old answers are kept only in memory until the page is left, so the next student on this computer cannot find them ---- */
var undo = null;
function wipe(qs, what) { save(); undo = { q: {}, what: what, id: qs.length === 1 ? qs[0].id : null }; qs.forEach(function (q) { if (S.q[q.id]) { undo.q[q.id] = S.q[q.id]; delete S.q[q.id]; } }); save(qs); }
function bar(q) { return undo && (!q || undo.id === q.id) ? '<div id="clearedBar" role="status"><span>' + undo.what + '</span><button type="button" id="undo">Undo</button></div>' : ''; }
function undoOn(back) { on('#undo', function () { Object.keys(undo.q).forEach(function (k) { S.q[k] = undo.q[k]; }); save(Object.keys(undo.q).map(by)); undo = null; back(); }); }
function twice(sel, sure, f) { on(sel, function (b) { if (b.dataset.sure) return f(); var name = b.textContent; b.dataset.sure = 1; b.textContent = sure; setTimeout(function () { delete b.dataset.sure; b.textContent = name; }, 5000); }); }

function home(focus) {
  S.id = null; S.again = null; save();
  var n = ALL.filter(done).length, i = 0; while (i < SETS.length && !left(i).length) i++;
  var miss = ALL.filter(function (q) { return S.q[q.id] && S.q[q.id].m && done(q); });
  put(bar() + '<div class="head"><h1 tabindex="-1">Lab 3 Questions</h1><p>' + (n === ALL.length ? '<b>All ' + ALL.length + ' done.</b>' : n ? '<b>' + n + ' of ' + ALL.length + ' done.</b> Your work is saved.' : 'Eight short sets. Do one, then stop or keep going.') + '</p></div>' +
    (i < SETS.length ? '<button type="button" class="go big" data-set="' + i + '">' + (n ? 'Keep going: ' : 'Start: ') + SETS[i].name + '</button>' : miss.length ? '<button type="button" class="go big" id="again">Practice the ' + miss.length + ' you missed</button>' : '<p class="msg ok">Nothing left to practice. You are ready.</p>') +
    '<div class="sets">' + SETS.map(function (s, k) { var l = left(k).length; return '<button type="button" data-set="' + k + '" class="' + (!l ? 'all' : k === i ? 'now' : '') + '"><span class="no">' + (l ? k + 1 : '✓') + '</span><span><b>' + s.name + '</b>' + (l ? l + (l === 1 ? ' question' : ' questions') + (l < s.qs.length ? ' left' : '') : 'Done. Tap to look back.') + '</span>' + dots(k) + '</button>'; }).join('') + '</div>' + (Object.keys(S.q).some(function (k) { return touched(S.q[k]); }) ? '<div class="foot"><button type="button" class="soft" id="clearAll">Clear all ' + ALL.length + ' questions</button></div>' : ''), focus && 'h1');
  undoOn(function () { home(true); });
  twice('#clearAll', 'Tap again to clear all ' + ALL.length, function () { wipe(ALL, 'All ' + ALL.length + ' questions are empty.'); home(true); });
  on('[data-set]', function (b) { open(+b.dataset.set); });
  on('#again', function () { S.again = miss.map(function (q) { return q.id; }); miss.forEach(function (q) { S.q[q.id] = { p: 0, w: S.q[q.id].w, d: 1, r: 1 }; }); save(miss); show(by(S.again[0]), true); });
}
function open(i) { S.again = null; save(); var l = left(i); if (l.length) show(l[0], true); else review(i); }
function review(i) {
  put('<div class="head"><h1 tabindex="-1">' + SETS[i].name + '</h1><button type="button" class="end" id="home">All sets</button></div><div class="q">' + SETS[i].qs.map(function (q) { return '<p class="src">' + q.src + '</p><ul class="got">' + q.parts.map(function (p) { return '<li>' + p.yes + '</li>'; }).join('') + (st(q).w ? '<li>' + esc(st(q).w) + '</li>' : '') + '</ul>'; }).join('') + '</div><div class="foot"><button type="button" class="soft" id="clearSet">Clear this set</button></div>', 'h1');
  twice('#clearSet', 'Tap again to clear this set', function () { wipe(SETS[i].qs, SETS[i].name + ' is empty.'); home(true); });
  on('#home', function () { home(true); });
}
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function follow(q) {      // the next open question of this set, after q, then from the start of the set (skipped ones)
  if (S.again) return by(S.again[S.again.indexOf(q.id) + 1]);
  var qs = SETS[q.set].qs, k = qs.indexOf(q), order = qs.slice(k + 1).concat(qs.slice(0, k)); return order.filter(function (x) { return !done(x); })[0];
}
function show(q, focus, hint) {
  S.id = q.id; var s = st(q), p = q.parts[s.p], many = p && Array.isArray(p.a), h; save([q]);
  if (q.how && !s.hd && !s.d && !s.p && !S.again) return lesson(q, focus);
  var clr = !S.again && touched(s) ? '<button type="button" class="soft" id="clearQ">Clear this question</button>' : '';
  h = bar(q) + '<div class="head"><h1>' + (S.again ? 'Practice' : SETS[q.set].name) + '</h1>' + (S.again ? '<p><b>' + (S.again.indexOf(q.id) + 1) + ' of ' + S.again.length + '</b></p>' : dots(q.set, q)) + '<button type="button" class="end" id="home">All sets</button></div><section class="q' + (q.fig ? ' look' : '') + '"><div><p class="src">' + q.src + '</p>';
  if (s.p) h += '<ul class="got">' + q.parts.slice(0, s.p).map(function (x) { return '<li>' + x.yes + '</li>'; }).join('') + '</ul>';
  if (p) {
    h += '<h2 tabindex="-1">' + p.q + '</h2>' + (many ? '<p class="count">' + (s.g || []).length + ' of ' + p.a.length + '</p>' : '') + '<div class="opts">' + p.o.map(function (o, i) {
      var x = (s.x || []).indexOf(i) > -1, y = (s.g || []).indexOf(i) > -1, svg = o.charAt(0) === '<';
      return '<button type="button" data-o="' + i + '" class="' + (svg ? 'pic ' : many ? 'chip ' : '') + (x ? 'x' : y ? 'y' : '') + '"' + (x || y ? ' disabled' : '') + '>' + (y ? '✓ ' : '') + o + '</button>'; }).join('') + '</div>';
    if (hint) h += '<p class="msg" role="alert">Not that one. ' + hint + '</p>';
    var skip = !s.p && follow(q) ? '<button type="button" class="soft" id="skip">Skip for now</button>' : '';
    var how = q.how && !S.again ? '<button type="button" class="soft" id="how">How to draw them</button>' : '';
    if (skip || clr || how) h += '<div class="foot">' + how + skip + clr + '</div>';
  } else {
    if (q.why) h += '<details class="why"><summary>Why?</summary><p>' + q.why + '</p></details>';
    if (q.write) h += '<label for="w">' + q.write[0] + '</label><textarea id="w" placeholder="' + q.write[1] + '">' + esc(s.w || '') + '</textarea>';
    h += '<div class="foot">' + clr + '<button type="button" class="go" id="next">' + (follow(q) ? 'Next' : 'Finish') + '</button></div>';
  }
  put(h + '</div>' + (q.fig ? FIG : '') + '</section>', focus && (p ? 'h2' : q.write ? '#w' : '#next'));
  on('#home', function () { home(true); });
  undoOn(function () { show(q, true); });
  twice('#clearQ', 'Tap again to clear', function () { wipe([q], 'This question is empty.'); show(q, true); });
  on('#skip', function () { show(follow(q), true); });
  on('#how', function () { delete s.h; lesson(q, true); });
  on('[data-o]', function (b) {
    var i = +b.dataset.o, right = many ? p.a.indexOf(i) > -1 : i === p.a;
    if (!right) { s.x = (s.x || []).concat(i); s.m = 1; return show(q, false, p.no); }
    if (many) { s.g = (s.g || []).concat(i); if (s.g.length < p.a.length) return show(q); }
    s.p++; s.x = s.g = null; if (s.p === q.parts.length && !q.write) s.d = 1; show(q, true);
  });
  var w = document.getElementById('w'); if (w) w.oninput = function () { s.w = w.value; save([q]); };
  on('#next', function () { s.d = 1; save([q]); var n = follow(q); if (n) show(n, true); else finish(q); });
}
function lesson(q, focus) {      // how to draw a molecule, before the taps
  var s = st(q);
  function keep() { S.id = q.id; S.q[q.id] = s; save([q]); }
  keep();
  put(bar(q) + '<div class="head"><h1>' + SETS[q.set].name + '</h1>' + dots(q.set, q) + '<button type="button" class="end" id="home">All sets</button></div><section class="q" id="how1"></section>');
  on('#home', function () { home(true); }); undoOn(function () { show(q, true); });
  DrawMolecules.open(document.getElementById('how1'), { m: s.h && s.h[0], b: s.h && s.h[1], save: function (m, b) { s.h = [m, b]; keep(); }, done: function () { s.hd = 1; delete s.h; keep(); show(q, true); } });
  if (focus) { app.querySelector('#how1 h2').focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
function finish(q) {
  var was = S.again, i = q.set; S.id = null; S.again = null; save();
  var next = 0; while (next < SETS.length && !left(next).length) next++;
  put('<div class="head"><h1>' + (was ? 'Practice' : SETS[i].name) + '</h1>' + (was ? '' : dots(i)) + '</div><section class="q"><h2 tabindex="-1">' + (was ? 'Practice done.' : next === SETS.length ? 'All ' + ALL.length + ' done!' : 'Set done!') + '</h2><p class="msg ok">Your work is saved. This is a good place to stop.</p><div class="foot"><button type="button" class="soft" id="home">' + (next === SETS.length ? 'All sets' : 'Stop here') + '</button>' + (next < SETS.length ? '<button type="button" class="go" id="on">Next set: ' + SETS[next].name + '</button>' : '') + '</div></section>', 'h2');
  on('#home', function () { home(true); }); on('#on', function () { open(next); });
}
window.Lab3Questions = { sets: SETS, all: ALL, state: function () { return S; } };      // for the test
if (S.id && by(S.id) && !(S.again && S.again.indexOf(S.id) < 0)) show(by(S.id)); else home();
})();

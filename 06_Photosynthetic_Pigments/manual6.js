/* Lab 6: every lab manual sentence the pages show, with its page. 101Labs/.claude-tools/labs610/test-lab6-quotes.mjs checks each one word for word.
 * Load after mastery.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var Q = Mastery.Q;
window.M6 = {
 // Introduction
 pigment: Q('A pigment is a substance that absorbs light.', '6-1'),
 reflect: Q('Most pigments absorb some of the visible light wavelengths while reflecting others.', '6-1'),
 yellow: Q('Yellow pigments, for example, reflect light wavelengths in the yellow portion of the visible light spectrum, green reflects in the green portion, and so on.', '6-1'),
 green: Q('Green colors in plants are produced by the presence of chlorophyll a and chlorophyll b located in the chloroplasts (cellular organelles).', '6-1'),
 carot: Q('Yellow, orange, and bright red colors are produced by carotenoids, also located in chloroplasts and chromoplasts, which are plastids without chlorophyll.', '6-1'),
 antho: Q('Blues, violets, purples, pinks, and dark reds are usually produced by a group of water-soluble pigments, the anthocyanins, that are located in cell vacuoles.', '6-1'),
 leaves: Q('The leaves of a plant are the primary sites of photosynthesis; leaf structure is closely linked with this important function.', '6-1'),
 meso: Q('The cells that form the middle mesophyll layer of the leaf contain numerous small chloroplasts which contain the pigments.', '6-1'),
 enzymes: Q('Also in the chloroplasts are vital enzymes which are needed to catalyze the complex reactions of photosynthesis.', '6-1'),
 writing: Q('The scientist coined the term chromatography, which in Greek means “color writing,” to describe the process that produced colored zones, each with a different hue of green, in his column.', '6-1'),
 // I. Chromatography
 overview: Q('You will prepare an extract of chloroplast pigments from fresh geranium leaves.', '6-1'),
 rates: Q('The various pigment molecules will move at different rates, depending on their solubility in the solvent (polarity), their size and shape, and their degree of attraction to the paper strip.', '6-1'),
 climb: Q('As the nonpolar solvent moves up the strip, the pigments will also move.', '6-1'),
 like: Q('Nonpolar molecules are attracted to nonpolar molecules to varying degrees.', '6-2'),
 paper: Q('The chromatography paper (cellulose) is a polar (charged) substance.', '6-2'),
 far: Q('The most nonpolar substance will dissolve in the nonpolar solvent first and will move the farthest from the origin.', '6-2'),
 near: Q('The least nonpolar (more polar) substance will be attracted to the polar chromatography paper; therefore, it will move last and travel the least distance from the origin.', '6-2'),
 besides: Q('Besides polarity, characteristics like shape, size, and affinity to the paper strip, can also influence the amount of separation between the pigment molecules.', '6-2'),
 count: Q('To determine polarity, count the number of oxygens present in each molecule.', '6-2'),
 fewer: Q('The fewer the oxygens, the more nonpolar the molecule.', '6-2'),
 station: Q('Go to a station that is set up for the chromatography experiment.', '6-3'),
 obtain: Q('You should obtain a small paper strip and a developing chamber with an organic solvent from the instructor’s desk.', '6-3'),
 edges: Q('Carry the paper strip by the edges to avoid touching the surface.', '6-3'),
 rupture: Q('It is first necessary to rupture the membranes of the leaf cells and membranes of the chloroplast organelles within the cells in order to extract the pigment molecules from the leaves.', '6-3'),
 cut: Q('Use the scissors to cut 2-3 leaves into tiny pieces and place them in the mortar with a pinch of sand.', '6-3'),
 grind: Q('Using the pestle, grind the leaves for about a minute and then carefully add 5 ml of the nonpolar acetone solvent.', '6-3'),
 again: Q('Grind the leaves for another 40-60 seconds (do not allow all of the solvent to evaporate).', '6-3'),
 clear: Q('The liquid should now be a clear green color.', '6-3'),
 pour: Q('Carefully pour this green extract into a small test tube.', '6-3'),
 clean: Q('In order to avoid exposing the mortar and pestle to water (a polar solvent), clean by using dry paper towels to discard the leaf pieces in the trash can and then to wipe the mortar and pestle as thoroughly as possible.', '6-3'),
 measure: Q('From one end of the strip, use a metric ruler to measure 1 cm.', '6-3'),
 pencil: Q('Using a pencil, draw a light horizontal line onto the paper strip at this 1 cm distance.', '6-3'),
 origin: Q('This line is where the extract will be placed and is called the origin.', '6-3'),
 drag: Q('Using a micropipette, dip the tip into the extract and then lightly drag the tip across the pencil line on the paper strip (at the origin) to release the fluid from the tip.', '6-3'),
 ten: Q('Therefore, the extract application should be repeated at least 10 times in order to be able to see the colored pigment bands after separation.', '6-3'),
 dry: Q('The crucial step is to allow each application of extract to dry thoroughly before placing more extract on top of the previous application.', '6-3'),
 lamp: Q('hold it near the heat lamp for 5-6 seconds after each application.', '6-3'),
 table: Q('When you have completed 10 extract applications, return to your lab table before placing your paper strip within the developing chamber.', '6-3'),
 forceps: Q('Unscrew the top of the developing chamber then use the forceps to quickly and carefully position the paper strip (extract line down) inside the chamber and replace the lid.', '6-3'),
 tilt: Q('Experience has shown that instead of placing the strip in the grooves of the chamber, it works better to place the strip so that it tilts against the grooves.', '6-3'),
 still: Q('Avoid moving the chamber once the strip has been positioned.', '6-3'),
 watch: Q('Watch the strip as the solvent flows upward and the separation of the pigment molecules proceeds.', '6-3'),
 front: Q('The leading edge of the solvent is called the “solvent front”.', '6-3'),
 stop: Q('Allow the chromatography to continue until the solvent front has reached within 2 cm of the top of the paper strip (requires about 5 minutes), then use the forceps to carefully remove the strip and place on a paper towel.', '6-4'),
 mark: Q('Immediately mark where the clear solvent front ended (before it dries).', '6-4'),
 giveback: Q('Return the developing chamber back to the instructor and the forceps back to the station.', '6-4'),
 which: Q('Study your chromatography paper strip in order to determine which specific pigment each colored band represents.', '6-4'),
 four: Q('The four pigments that are usually present include chlorophyll a (bluish-green), chlorophyll b (yellow-green), xanthophyll (light yellow), and carotene (orange or dark yellow).', '6-4'),
 grey: Q('Sometimes a grey band is visible below the carotene band.', '6-4'),
 pheo: Q('This is pheophytin, an electron acceptor in the light reaction of photosynthesis.', '6-4'),
 sketch: Q('Make a sketch of your paper strip below and add the pigment labels.', '6-4'),
 checked: Q('Have the instructor check your finished sketch', '6-4'),
 // Leaf color
 deciduous: Q('Leaf abscission is an example of senescence in plants.', '6-5'),
 sunscreen: Q('Recent studies indicate that anthocyanins are nature’s “sunscreen”.', '6-12'),
 fall: Q('The red anthocyanins are not present in summer leaves; these pigments are made fresh in the fall.', '6-12'),
 screen: Q('Scientists have learned that anthocyanin pigments screen out the blue light that normally drives photosynthesis which gradually turns off the reaction.', '6-12'),
 unplug: Q('Like unplugging an electric motor before taking it apart, this eases the tree’s task of recycling the “goodies” from its doomed leaves.', '6-12'),
 // II. Absorption spectra
 three: Q('Three sets of data will be collected and then used to prepare absorption spectra for chlorophyll (green), carotene (orange), and anthocyanin (red).', '6-6'),
 spectrum: Q('An absorption spectrum is the absorption pattern for a particular pigment, showing relative absorbance at different wavelengths of light.', '6-6'),
 chlA: Q('For example, we know that chlorophyll a is a green pigment and that it reflects green wavelengths of light.', '6-6'),
 suggests: Q('This information is of interest as it suggests wavelengths showing the greatest absorbance are important for photosynthesis.', '6-6'),
 instrument: Q('The absorption spectrum can be determined with an instrument called a spectrophotometer; it measures the proportions of light of different wavelengths (colors) absorbed and transmitted by a pigment solution.', '6-6'),
 beam: Q('A beam of light of a particular wavelength (designated by the operator) is passed through the pigment solution being tested.', '6-6'),
 measures: Q('The spectrophotometer then measures the proportion of light transmitted or, conversely, absorbed by that particular pigment.', '6-6'),
 blank: Q('acetone (clear) which is the reference or blank', '6-6'),
 demo: Q('The instructor will demonstrate how to use the spectrophotometer.', '6-6'),
 usb: Q('Insert a USB disk into the USB port', '6-7'),
 fill: Q('Fill 3 cuvettes with solutions (cuvettes may already be filled and equilibrating to room temp.)', '6-7'),
 wipes: Q('Hold cuvette with KimWipes', '6-7'),
 fingers: Q('Do NOT hold/touch the clear sides of the cuvettes with naked fingers!', '6-7'),
 beamside: Q('Position cuvettes so that the clear sides face the light beam.', '6-7'),
 alignq: Q('An alignment mark “Q” on the cuvette helps you orient it consistently and correctly.', '6-7'),
 lid: Q('Raise the lid of the sample compartment', '6-7'),
 cells: Q('B = blank and 1-5 = sample positions.', '6-7'),
 cellB: Q('Position (place) cuvette with Acetone into cell B', '6-7'),
 cell1: Q('Position (place) cuvette with Chlorophyll (Green) liquid into cell 1', '6-7'),
 close: Q('Close the lid of the sample compartment', '6-7'),
 verify: Q('Verify “Measurement Mode” says Absorbance', '6-7'),
 start: Q('Note: our start wavelength is 400 nm', '6-7'),
 press700: Q('Press 7 0 0 on the keypad', '6-8'),
 autosave: Q('Verify Auto Save data is On', '6-8'),
 keepB: Q('Keep cuvette with Acetone into cell B', '6-8'),
 out1: Q('Remove cuvette with Chlorophyll (Green) liquid from cell 1', '6-8'),
 carot1: Q('Position (place) cuvette with Carotene (Orange) liquid into cell 1', '6-8'),
 usbok: Q('Verify your stored files are on the USB drive', '6-9'),
 wipeusb: Q('Delete all the files on the USB drive (failure to follow this instruction will result in a -2 points)', '6-9'),
 eject: Q('Safely eject the USB drive and return the drive to the work station', '6-9'),
 canvas: Q('On CANVAS copy the provided Anthocyanin data', '6-9'),
 pickout: Q('You should be able to pick out which absorption spectrum belongs to each of these three pigment if asked on a similar graph.', '6-13'),
 hypothesis: Q('Hypothesis: Chlorophyll molecules absorb violet/blue and red wavelengths most effectively.', '6-13'),
 tested: Q('You tested this hypothesis using a chlorophyll pigment solution and a spectrophotometer.', '6-13'),
 depend: Q('The dependent variable is the observed (measured or counted) outcome of the test.', '1-6'),
 indep: Q('The independent variable is one that can be manipulated or changed by the researcher.', '1-6'),
 controlv: Q('Control variables are all other variables that must remain constant during the test.', '1-6'),
 waves: Q('Light is a form of energy that travels in rhythmic waves.', '6-13'),
 range: Q('The segment of the electromagnetic spectrum that is most important to life ranges from about 380 nm to 750 nm in wavelength.', '6-13'),
 inverse: Q('The amount of energy of light is inversely related to the wavelength of the light', '6-13'),
 direct: Q('chlorophyll a participates directly in the light reactions but there are also accessory pigments', '6-13'),
 mostimp: Q('Chlorophyll a is the most important pigment for photosynthesis yet the absorption spectrum for chlorophyll a is different from the action spectrum of photosynthesis.', '6-13'),
 // III. Leaf structure
 linked: Q('the structure of a leaf is closely linked with its function which is to capture the radiant energy of sunlight and transform it into usable chemical energy (glucose); collectively these reactions are called photosynthesis.', '6-14'),
 auto: Q('Organisms that have the ability for photosynthesis are called autotrophs while organisms that cannot manufacture their own energy source are called heterotrophs.', '6-14'),
 model: Q('Make a sketch of the model and label all the structures/layers listed below.', '6-14'),
 lily: Q('Find the demonstration microscope on a side counter that contains a slide of lily leaf epidermis.', '6-14'),
 surface: Q('This mount shows the surface-view of numerous stomata (microscopic pores in the epidermis layer)', '6-14'),
 guard: Q('Two large guard cells (specialized epidermal cells) surround each stoma pore.', '6-14'),
 regulate: Q('The guard cells regulate the size of the pore depending on environmental cues and conditions.', '6-14'),
 lilysketch: Q('Make a sketch of this epidermis layer including at least two stoma with their guard cells below.', '6-14'),
 reverse: Q('The overall chemical change during photosynthesis is the reverse of the one that occurs during cellular respiration.', '6-15'),
 both: Q('Both of these metabolic processes occur in plant cells.', '6-15'),
 site: Q('The chloroplast organelle is the site of photosynthesis.', '6-15'),
 sandwich: Q('The mesophyll region of a leaf is sandwiched between the upper and lower epidermal layers.', '6-15'),
 airspace: Q('air spaces between the irregularly shaped parenchyma cells which allow the gases to circulate throughout the interior of the leaf', '6-15'),
 columnar: Q('forms the upper half of the leaf and is made up of parenchyma cells that are columnar in shape', '6-15'),
 thirty: Q('Because of the irregular shapes of these cells, the leaf’s internal surface area may be 10 to 30 times greater than the external surface area.', '6-15'),
 water: Q('Water absorbed by the roots is delivered to the leaves in veins (also called vascular bundles).', '6-16'),
 sugar: Q('Leaves also use veins (vascular bundles) to export sugar to roots and other plant areas.', '6-16'),
 dehydr: Q('For any land plant, dehydration is always an issue.', '6-16'),
 // from earlier exercises
 capture: Q('Plants are able to capture light energy from the sun and by the process of photosynthesis, convert inorganic carbon dioxide (absorbed from the air) and water (absorbed by the plant) to organic molecules like glucose.', '3-3'),
 fuel: Q('This glucose is then used (through cellular respiration) by plant and animal cells as fuel that can be readily used for cellular work.', '3-3'),
 parench: Q('The parenchyma cells in a leaf contain chloroplasts; the primary function of these cells is photosynthesis.', '2-4')
};

/* ---- Our own drawings (stand-ins, labeled "Drawing"). To swap one for a picture: put the file in images/ and give its line in D6 { src: '../images/x.png', alt: '…', credit: '…' } ---- */
var T = 'font-family="Segoe UI,Arial,sans-serif"';
function rnd(n) { var s = n; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function txt(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" ' + T + ' font-size="' + (o.s || 20) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || '#000') + '" text-anchor="' + (o.a || 'middle') + '">' + t + '</text>'; }
function el(x, y, a, b, f, st, ex) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (st ? ' stroke="' + st + '" stroke-width="2"' : '') + (ex || '') + '/>'; }
function chl(x, y, r) { return el(x, y, 7, 4.5, '#2f8f3a', '#17591f', ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"'); }

// A slice through a leaf. Percent places of its structures: LEAF.
var LEAF = { cuticle: [50, 4.4], upper: [10, 13], palisade: [22, 32], spongy: [15, 65], air: [32.5, 74], bundle: [87, 58], xylem: [73, 48.5], phloem: [73, 67.5], lower: [82, 89], guard: [30, 85], pore: [37.6, 98.6], chloroplast: [44.2, 28] };
function leaf() {
  var r = rnd(7), h = '<rect width="600" height="420" fill="#fff"/><rect y="70" width="600" height="282" fill="#e6f2fa"/>', x, k, i;
  h += '<rect y="12" width="600" height="14" fill="#f3d36b" stroke="#8a6a00"/><rect y="394" width="180" height="8" fill="#f3d36b" stroke="#8a6a00"/><rect y="394" x="240" width="360" height="8" fill="#f3d36b" stroke="#8a6a00"/>';
  for (x = 0; x < 600; x += 60) h += '<rect x="' + x + '" y="26" width="60" height="44" rx="9" fill="#eef6dc" stroke="#5a7a2a" stroke-width="2"/>';
  for (x = 2, i = 0; x < 598; x += 42.6, i++) {
    h += '<rect x="' + x + '" y="73" width="39" height="122" rx="14" fill="#cfe9b8" stroke="#3f7a2a" stroke-width="2"/>';
    for (k = 0; k < 7; k++) h += chl(x + 9, 88 + k * 15.5, 90) + chl(x + 30, 88 + k * 15.5, 90);
  }
  [[38, 226, 33, 23], [105, 222, 27, 20], [165, 232, 30, 25], [232, 220, 32, 20], [300, 230, 25, 24], [30, 282, 25, 27], [90, 272, 29, 22], [150, 292, 24, 27], [215, 274, 26, 21], [272, 290, 27, 22], [328, 288, 22, 25], [60, 326, 32, 17], [128, 332, 25, 14], [292, 330, 32, 16], [358, 332, 24, 15], [548, 318, 34, 22], [580, 222, 24, 20], [575, 275, 22, 24], [478, 330, 27, 15], [418, 330, 27, 14]].forEach(function (c, n) {
    var p = '', a, m = 12, q = rnd(n + 3); q();
    for (a = 0; a < m; a++) { var t = a / m * 6.283, w = .86 + .22 * q(); p += (a ? 'L' : 'M') + (c[0] + c[2] * w * Math.cos(t)).toFixed(1) + ' ' + (c[1] + c[3] * w * Math.sin(t)).toFixed(1); }
    h += '<path d="' + p + 'Z" fill="#d9eec6" stroke="#3f7a2a" stroke-width="2" stroke-linejoin="round"/>';
    for (a = 0; a < 5; a++) h += chl((c[0] + c[2] * .62 * Math.cos(a * 1.257 + n)).toFixed(1), (c[1] + c[3] * .58 * Math.sin(a * 1.257 + n)).toFixed(1), Math.round(r() * 180));
  });
  h += el(440, 240, 98, 74, '#f6f0df', '#7a6a3a');
  for (i = 0; i < 9; i++) { x = 380 + (i % 5) * 30 + (i > 4 ? 15 : 0); h += '<circle cx="' + x + '" cy="' + (i > 4 ? 226 : 198) + '" r="13" fill="#fff" stroke="#a3322a" stroke-width="5"/>'; }
  for (i = 0; i < 17; i++) { x = 372 + (i % 9) * 17 + (i > 8 ? 9 : 0); h += '<circle cx="' + x + '" cy="' + (i > 8 ? 282 : 265) + '" r="7" fill="#d5e4fb" stroke="#2f5fa8" stroke-width="2.5"/>'; }
  [0, 60, 120, 240, 300, 360, 420, 480, 540].forEach(function (x) { h += '<rect x="' + (x || 2) + '" y="352" width="' + (x === 120 || x === 240 ? 58 : 60) + '" height="42" rx="9" fill="#eef6dc" stroke="#5a7a2a" stroke-width="2"/>'; });
  h += '<path d="M180 354 Q206 356 204 374 Q202 392 180 396 Z" fill="#a9d98a" stroke="#2b5f1c" stroke-width="3"/><path d="M240 354 Q214 356 216 374 Q218 392 240 396 Z" fill="#a9d98a" stroke="#2b5f1c" stroke-width="3"/>';
  h += chl(190, 366, 20) + chl(190, 384, -20) + chl(230, 366, -20) + chl(230, 384, 20);
  return '<svg viewBox="0 0 600 420" role="img" aria-label="Drawing of a slice through a leaf">' + h + '</svg>';
}
// The lower or upper surface of a lily leaf. open: 0 (closed) to 1 (wide open)
var LILY = { pore: [38.5, 63], guard: [80.5, 60], nucleus: [60.2, 20], epidermal: [51, 72] };
function stoma(cx, cy, open, k) {
  k = k || 1; var a = 4 + 14 * open, H = 56, w = 30 + 6 * open;
  function g(s) { return 'M' + (cx) + ' ' + (cy - H * k) + ' Q' + (cx + s * (w + a) * 1.5 * k) + ' ' + cy + ' ' + cx + ' ' + (cy + H * k) + ' Q' + (cx + s * a * 1.7 * k) + ' ' + cy + ' ' + cx + ' ' + (cy - H * k) + 'Z'; }
  var h = '<path d="M' + cx + ' ' + (cy - H * k) + ' Q' + (cx + a * 1.7 * k) + ' ' + cy + ' ' + cx + ' ' + (cy + H * k) + ' Q' + (cx - a * 1.7 * k) + ' ' + cy + ' ' + cx + ' ' + (cy - H * k) + 'Z" fill="#1d2b24"/>';
  [-1, 1].forEach(function (s) {
    h += '<path d="' + g(s) + '" fill="#a9d98a" stroke="#2b5f1c" stroke-width="3"/>';
    var x = cx + s * (a * .85 + (w + a) * .75) / 2 * 1.02 * k; h += el(x, cy, 6 * k, 9 * k, '#7a4aa0', '#4a2470');
    [-28, -17, 18, 29].forEach(function (d) { h += '<circle cx="' + (cx + s * (a * .5 + (w + a) * .75 * .62) * k * (1 - Math.abs(d) / 120)).toFixed(1) + '" cy="' + (cy + d * k) + '" r="' + 3.4 * k + '" fill="#2f8f3a"/>'; });
  });
  return h;
}
function lily(open) {
  var h = '<rect width="600" height="400" fill="#f3f7e6"/>', x, i, y, o = open === undefined ? .8 : open;
  for (x = 0, i = 0; x < 600; x += 75, i++) { h += '<path d="M' + x + ' 0 Q' + (x + 8) + ' 100 ' + x + ' 200 T' + x + ' 400" fill="none" stroke="#7f9a55" stroke-width="3"/>'; for (y = (i % 2 ? 60 : 262); y < 400; y += 262) if (i !== 1 && i !== 5) h += '<path d="M' + x + ' ' + y + ' L' + (x + 75) + ' ' + (y + 14) + '" stroke="#7f9a55" stroke-width="3"/>'; }
  [[187, 60], [187, 350], [337, 262], [487, 130], [40, 200], [562, 330]].forEach(function (p) { h += el(p[0], p[1], 9, 12, '#b79ad0', '#6a4a90'); });
  h += '<g>' + stoma(150, 162, o) + stoma(450, 270, o) + stoma(337, 80, o) + '</g><path d="M150 162L231 252" stroke="#fff" stroke-width="8"/><path d="M150 162L231 252" stroke="#000" stroke-width="3"/><circle cx="150" cy="162" r="5" fill="#fff" stroke="#000" stroke-width="2.5"/>';
  return '<svg viewBox="0 0 600 400" role="img" aria-label="Drawing of a lily leaf surface with three stomata">' + h + '</svg>';
}
// What goes into a leaf and what comes out (6-15)
var FLOW = { light: [24.5, 23], co2: [14, 50.5], oxygen: [89, 31], water: [43.5, 84], glucose: [66, 75] };
function arrow(x1, y1, x2, y2, c, w) { var a = Math.atan2(y2 - y1, x2 - x1), s = 15; return '<path d="M' + x1 + ' ' + y1 + 'L' + (x2 - s * Math.cos(a)) + ' ' + (y2 - s * Math.sin(a)) + '" stroke="' + c + '" stroke-width="' + (w || 6) + '"/><path d="M' + x2 + ' ' + y2 + 'L' + (x2 - s * 1.5 * Math.cos(a - .45)) + ' ' + (y2 - s * 1.5 * Math.sin(a - .45)) + 'L' + (x2 - s * 1.5 * Math.cos(a + .45)) + ' ' + (y2 - s * 1.5 * Math.sin(a + .45)) + 'Z" fill="' + c + '"/>'; }
function flow(ask) {
  function n(x, y, t, c) { return txt(x, y, ask ? '?' : t, { s: ask ? 34 : 32, c: c }); }
  var h = '<rect width="600" height="400" fill="#eef6fb"/><rect y="352" width="600" height="48" fill="#c9a77c"/>', i;
  h += '<circle cx="62" cy="50" r="30" fill="#ffd21f" stroke="#b36b00" stroke-width="3"/>';
  h += '<path d="M330 400 V210" stroke="#3f7a2a" stroke-width="30"/><path d="M324 400 V214" stroke="#2f5fa8" stroke-width="6"/><path d="M337 400 V214" stroke="#a5480a" stroke-width="6"/>';
  h += '<path d="M140 180 Q250 70 420 110 Q470 122 500 176 Q420 236 300 232 Q190 232 140 180Z" fill="#7cc05f" stroke="#2b5f1c" stroke-width="4"/><path d="M148 180 Q320 150 492 176" fill="none" stroke="#e7f5d9" stroke-width="5"/>';
  for (i = 0; i < 6; i++) h += '<path d="M' + (210 + i * 44) + ' ' + (170 - (i > 2 ? 6 : 0)) + ' l22 ' + (i % 2 ? 34 : -34) + '" stroke="#e7f5d9" stroke-width="3"/>';
  h += '<g>' + arrow(92, 66, 205, 122, '#b36b00') + arrow(210, 372, 312, 300, '#2f5fa8') + arrow(348, 270, 440, 330, '#a5480a') + arrow(34, 214, 138, 192, '#444') + arrow(492, 150, 572, 100, '#a4243b') + '</g>';
  h += n(200, 58, 'light', '#6b3f00') + (ask ? n(70, 164, '?', '#000') : n(66, 124, 'carbon', '#000') + n(66, 156, 'dioxide', '#000')) + n(530, 72, 'oxygen', '#7a1024') + n(178, 336, 'water', '#17407c') + n(520, 320, 'glucose', '#6b2c00');
  return '<svg viewBox="0 0 600 400" role="img" aria-label="Drawing of a leaf on a plant with five arrows">' + h + '</svg>';
}
// A finished strip. names: show the names. The order is the manual's (6-4); the places are measured on two real strips (share of the way from the origin to the solvent front). Your own strip differs a little.
var BANDS = [['carotene', 'Carotene', 'orange or dark yellow', '#e08a00', .95], ['xanthophyll', 'Xanthophyll', 'light yellow', '#ead94a', .36], ['chla', 'Chlorophyll a', 'bluish-green', '#1f7f6b', .2], ['chlb', 'Chlorophyll b', 'yellow-green', '#8fb51e', .12]];
var STRIP = { front: [66, 14.7], carotene: [44, 18.2], xanthophyll: [57, 60.1], chla: [40, 71.5], chlb: [57, 77.2], origin: [40, 85.7] };
function bandY(f) { return 420 - f * 348; }
function strip(o) {
  o = o || {}; var h = '<rect width="300" height="510" fill="#fff"/><rect x="105" y="10" width="90" height="470" rx="3" fill="#fbfaf4" stroke="#555" stroke-width="2"/>';
  BANDS.forEach(function (b) { h += '<rect x="112" y="' + (bandY(b[4]) - 9) + '" width="76" height="18" rx="8" fill="' + b[3] + '"/>'; });
  h += '<path d="M105 72H195" stroke="#000" stroke-width="2" stroke-dasharray="6 5"/><path d="M105 420H195" stroke="#444" stroke-width="2.5"/>';
  if (o.names) BANDS.forEach(function (b) { h += txt(203, bandY(b[4]) + 7, b[1], { a: 'start', s: 15 }); });
  if (o.names) h += txt(97, 77, 'solvent front', { a: 'end', s: 15 }) + txt(97, 425, 'origin', { a: 'end', s: 15 });
  return '<svg viewBox="0 0 310 490" role="img" aria-label="Drawing of a finished paper strip with four colored bands">' + h + '</svg>';
}
// The four molecules of 6-2, drawn from the structures in the manual. o = places of the oxygens
function line(a, b, dbl) {
  var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 3.4, ny = dx / L * 3.4;
  function p(k) { return 'M' + (a[0] + nx * k).toFixed(1) + ' ' + (a[1] + ny * k).toFixed(1) + 'L' + (b[0] + nx * k).toFixed(1) + ' ' + (b[1] + ny * k).toFixed(1); }
  return dbl ? p(1) + p(-1) : p(0);
}
function chlorophyll(b) {
  var A = { C1: [198, 206], C2: [182, 180], C3: [206, 152], C4: [240, 170], N1: [232, 206], C5: [258, 155], C6: [276, 170], C7: [310, 152], C8: [332, 180], C9: [316, 206], N2: [281, 206], C10: [330, 234], C11: [316, 262], C12: [332, 290], C13: [308, 316], C14: [280, 298], N3: [281, 262], C15: [258, 314], C16: [240, 302], C17: [206, 316], C18: [182, 292], C19: [198, 262], N4: [232, 262], C20: [184, 234], V: [262, 348], K: [298, 350] };
  var s = 'C1-C2 C3-C4 N1-C1 N1-C4 C2-C3 C4-C5 C6-C7 C8-C9 N2-C6 C9-C10 C11-C12 N3-C11 N3-C14 C13-C14 C15-C16 C16-C17 C17-C18 C18-C19 N4-C19 C20-C1 C15-V V-K K-C13'.split(' '), d = 'C1-C2 C3-C4 C5-C6 C7-C8 N2-C9 C10-C11 C12-C13 C14-C15 N4-C16 C19-C20'.split(' '), p = '';
  s.filter(function (e) { return d.indexOf(e) < 0; }).forEach(function (e) { e = e.split('-'); p += line(A[e[0]], A[e[1]]); });
  d.forEach(function (e) { e = e.split('-'); p += line(A[e[0]], A[e[1]], 1); });
  p += line(A.C3, [206, 116]) + line([206, 116], [234, 98], 1) + line(A.C2, [152, 176]) + line(A.C7, [314, 114]) + line(A.C8, [364, 170]) + line([364, 170], [386, 198]) + line(A.C18, [154, 296]) + line(A.C12, [364, 296]);
  p += line(A.K, [322, 380], 1) + line(A.V, [244, 384]) + line([244, 384], [208, 384], 1) + line([244, 384], [264, 418]) + line([264, 418], [292, 442]);
  p += line(A.C17, [206, 352]) + line([206, 352], [176, 372]) + line([176, 372], [174, 416]) + line([174, 416], [212, 446], 1) + line([174, 416], [138, 440]);
  var t = [[138, 440], [106, 422], [78, 438], [48, 420], [48, 376], [76, 354], [76, 318], [104, 300], [104, 264], [76, 246], [76, 210], [48, 192], [48, 156], [76, 138], [76, 102], [104, 84], [104, 48]];
  for (var i = 1; i < t.length; i++) p += line(t[i - 1], t[i], i === 3);
  p += line(t[3], [22, 436]) + line(t[7], [130, 288]) + line(t[11], [22, 206]) + line(t[15], [132, 100]);
  p += ['N1', 'N2', 'N3', 'N4'].map(function (n) { return line(A[n], [256, 234]); }).join('');
  var o = [[322, 380], [208, 384], [264, 418], [212, 446], [138, 440]], n = [['N', A.N1], ['N', A.N2], ['N', A.N3], ['N', A.N4], ['Mg', [256, 234]]];
  if (b) { o.push([344, 90]); p += line([314, 114], [344, 90], 1); }
  return { hit: 30, box: [0, 30, 400, 446], path: p, n: n, o: o, name: 'Chlorophyll ' + (b ? 'b' : 'a'), t: 'O', s: 22 };
}
function carotenoid(oh) {
  var p = '', x0 = 128, dx = 32, c = [], i, y;
  for (i = 0; i < 18; i++) c.push([x0 + i * dx, i % 2 ? 158 : 136]);
  for (i = 1; i < 18; i++) p += line(c[i - 1], c[i], i % 2);
  [2, 6, 11, 15].forEach(function (i) { y = i % 2 ? 194 : 100; p += line(c[i], [c[i][0], y]); });
  function ring(s, x) {   // s = 1 left end, -1 right end; C6 joins the chain
    var j = s > 0 ? c[0] : c[17], u = s > 0 ? 1 : -1, C6 = [j[0] - 32 * s, j[1] + 22 * u], cy = C6[1], r = 38, cx = C6[0] - r * s, a = [0, 60, 120, 180, 240, 300].map(function (g) { g = g * Math.PI / 180; return [cx + s * r * Math.cos(g), cy - u * r * Math.sin(g)]; }), q = line(j, a[0]);
    for (var k = 0; k < 6; k++) q += line(a[k], a[(k + 1) % 6], k === 5);
    q += line(a[1], [a[1][0] - 12 * s, a[1][1] - 28 * u]) + line(a[1], [a[1][0] + 18 * s, a[1][1] - 26 * u]) + line(a[5], [a[5][0] + 12 * s, a[5][1] + 28 * u]);
    var h = [a[3][0] - 46 * s, a[3][1], s > 0 ? 'HO' : 'OH']; if (oh) { q += line(a[3], h); O.push(h); } return q;
  }
  var O = []; p += ring(1) + ring(-1);
  return { hit: 60, box: [-75, 55, 950, 175], path: p, n: [], o: O, name: oh ? 'Xanthophyll' : 'Carotene', t: 'OH', s: 34 };
}
// the same long molecule standing up, for phones: larger letters and larger places to tap
function upright(m) {
  return { hit: 42, box: [-215, -60, 130, 920], path: m.path.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, function (a, c, x, y) { return c + (-y).toFixed(1) + ' ' + x; }), n: [], o: m.o.map(function (o) { return [-o[1] + 10, o[0], 'OH']; }), name: m.name, t: 'OH', s: 32 };
}
// Absorption graph, 400 to 700 nm (Figure 6-1). EX = example curves drawn from the usual shapes of these pigments. They are not a result.
function hump(x, m, w, h) { return h * Math.exp(-Math.pow((x - m) / w, 2)); }
var CURVE = {
  chla: function (x) { return hump(x, 431, 13, 1.5) + hump(x, 409, 17, .95) + hump(x, 578, 22, .12) + hump(x, 617, 14, .22) + hump(x, 662, 11, 1.25) + .02; },
  chlb: function (x) { return hump(x, 455, 13, 1.6) + hump(x, 430, 18, .5) + hump(x, 598, 20, .16) + hump(x, 645, 11, .6) + .02; },
  carot: function (x) { return hump(x, 451, 14, 1.25) + hump(x, 480, 13, 1.05) + hump(x, 424, 18, .75) + .02; },
  antho: function (x) { return hump(x, 522, 34, 1.1) + hump(x, 405, 40, .22) + .03; }
};
CURVE.chloro = function (x) { return .88 * CURVE.chla(x) + .28 * CURVE.chlb(x); };
var WL = [], EX = {}; for (var wl = 400; wl <= 700; wl += 5) WL.push(wl);
Object.keys(CURVE).forEach(function (k) { EX[k] = WL.map(function (x) { return Math.round(CURVE[k](x) * 1000) / 1000; }); });
var LINE = { chloro: ['Chlorophyll', '#016836', ''], carot: ['Carotene', '#D96B00', '12 6'], antho: ['Anthocyanin', '#8E1B7E', '3 6'], chla: ['Chlorophyll a', '#016836', ''], chlb: ['Chlorophyll b', '#1F6FDB', '12 6'] };
var COLORS = [['Violet', 400, 450, '#7d3fc4', '#fff'], ['Blue', 450, 500, '#1f5fd0', '#fff'], ['Green', 500, 570, '#1f7a2c', '#fff'], ['Yel', 570, 590, '#f4dd1c', '#000'], ['Org', 590, 620, '#f08a00', '#000'], ['Red', 620, 700, '#cf2020', '#fff']];
var CH = { x0: 62, x1: 640, y0: 24, y1: 300, w: 660, h: 400 };
var CHS = { x0: 40, x1: 312, y0: 34, y1: 232, w: 330, h: 342 };   // for phones: the same chart with larger words
function chX(x, g) { g = g || CH; return g.x0 + (x - 400) / 300 * (g.x1 - g.x0); }
// series: [[key, values], …]; a line has its own color AND its own dashes, so color is never alone
function chart(series, o) {
  o = o || {}; var g = o.small ? CHS : CH, sm = !!o.small, up = sm ? 30 : 0, f = sm ? 16 : 17, top = 2, h = '<rect width="' + g.w + '" height="' + g.h + '" fill="#fff"/>', i, v;
  series.forEach(function (s) { s[1].forEach(function (y) { if (y !== null && y > top) top = Math.ceil(y * 2) / 2; }); });
  function X(x) { return chX(x, g); }
  function Y(y) { return g.y1 - Math.max(0, y) / top * (g.y1 - g.y0); }
  for (i = 0; i <= 4; i++) { v = top * i / 4; h += '<path d="M' + g.x0 + ' ' + Y(v) + 'H' + g.x1 + '" stroke="' + (i ? '#dcdcdc' : '#000') + '"/>' + txt(g.x0 - 6, Y(v) + 6, v % 1 ? (v * 10 % 1 ? v.toFixed(2) : v.toFixed(1)) : v + '.0', { a: 'end', s: v * 10 % 1 && sm ? 14 : f, w: 400 }); }
  COLORS.forEach(function (c) { var a = X(c[1]), b = X(c[2]); var thin = c[0] === 'Yel' || c[0] === 'Org', m = (a + b) / 2; h += '<rect x="' + a + '" y="' + (g.y1 + 4) + '" width="' + (b - a) + '" height="' + (sm ? 56 : 26) + '" fill="' + c[3] + '"/>' + (sm && thin ? '<g transform="translate(' + (m + 5) + ' ' + (g.y1 + 32) + ') rotate(-90)">' + txt(0, 0, c[0] === 'Yel' ? 'Yellow' : 'Orange', { s: 15, c: c[4] }) + '</g>' : txt(m, g.y1 + (sm ? 38 : 23), c[0], { s: sm ? 15 : 16, c: c[4] })); });
  for (i = 400; i <= 700; i += sm ? 100 : 50) h += '<path d="M' + X(i) + ' ' + (g.y1 + 30 + up) + 'v6" stroke="#000"/>' + txt(X(i), g.y1 + 52 + up, i, { s: f, w: 400 });
  h += sm ? txt(176, g.y1 + 74 + up, 'Wavelength (nm)', { s: 16 }) + txt(2, 15, 'Absorbance', { a: 'start', s: 16 }) : txt(351, 382, 'Wavelength (nm)', { s: 18 }) + '<g transform="translate(16 162) rotate(-90)">' + txt(0, 0, 'Absorbance', { s: 18 }) + '</g>';
  series.forEach(function (s) {
    var L = LINE[s[0]], d = '', up = 0, n = 0;
    s[1].forEach(function (y, k) { if (y === null || y === undefined || isNaN(y)) { up = 0; return; } d += (up ? 'L' : 'M') + X(WL[k]).toFixed(1) + ' ' + Y(y).toFixed(1); up = 1; n++; });
    if (n < 30) s[1].forEach(function (y, k) { if (y !== null && y !== undefined && !isNaN(y)) h += '<circle cx="' + X(WL[k]).toFixed(1) + '" cy="' + Y(y).toFixed(1) + '" r="4" fill="' + L[1] + '"/>'; });
    h += '<path d="' + d + '" fill="none" stroke="' + L[1] + '" stroke-width="3" stroke-linejoin="round"' + (L[2] ? ' stroke-dasharray="' + L[2] + '"' : '') + '/>';
  });
  if (o.tag) h += txt(sm ? 326 : 634, sm ? 15 : 20, o.tag, { a: 'end', s: sm ? 16 : 18 });
  if (o.marks) o.marks.forEach(function (m) { var y = g.y0 + (m[2] - CH.y0) / (CH.y1 - CH.y0) * (g.y1 - g.y0); h += '<circle cx="' + X(m[1]) + '" cy="' + y + '" r="' + (sm ? 13 : 15) + '" fill="#fff" stroke="#000" stroke-width="2"/>' + txt(X(m[1]), y + 7, m[0], { s: 19 }); });
  return '<svg class="' + (sm ? 'sm' : 'bg') + '" viewBox="0 0 ' + g.w + ' ' + g.h + '" role="img" aria-label="' + (o.title || 'Absorption graph') + '">' + h + '</svg>';
}
function both(series, o) { var q = {}, k; for (k in o) q[k] = o[k]; q.small = 1; return '<div class="l6-both">' + chart(series, o) + chart(series, q) + '</div>'; }
function key(ks) { return '<p class="l6-key">' + ks.map(function (k) { var L = LINE[k]; return '<span><svg viewBox="0 0 44 12" width="44" height="12" aria-hidden="true"><path d="M0 6H44" stroke="' + L[1] + '" stroke-width="4"' + (L[2] ? ' stroke-dasharray="' + L[2] + '"' : '') + '/></svg> ' + L[0] + '</span>'; }).join('') + '</p>'; }
// Light through a cuvette (6-6)
function beam() {
  var h = '<rect width="600" height="150" fill="#fff"/><circle cx="50" cy="62" r="26" fill="#ffd21f" stroke="#b36b00" stroke-width="3"/><path d="M78 62H250" stroke="#cf2020" stroke-width="16"/><path d="M330 62H470" stroke="#cf2020" stroke-width="5"/><rect x="250" y="14" width="80" height="98" rx="4" fill="#bfe3ae" stroke="#2b5f1c" stroke-width="3" opacity=".9"/><rect x="470" y="34" width="84" height="56" rx="8" fill="#2f4152"/>' + txt(512, 69, '0.42', { c: '#fff', s: 22 });
  var sm = '<rect width="330" height="144" fill="#fff"/><circle cx="26" cy="68" r="20" fill="#ffd21f" stroke="#b36b00" stroke-width="3"/><path d="M48 68H130" stroke="#cf2020" stroke-width="14"/><path d="M186 68H254" stroke="#cf2020" stroke-width="5"/><rect x="130" y="30" width="56" height="78" rx="4" fill="#bfe3ae" stroke="#2b5f1c" stroke-width="3" opacity=".9"/><rect x="254" y="44" width="70" height="48" rx="8" fill="#2f4152"/>' + txt(289, 75, '0.42', { c: '#fff', s: 20 }) + txt(26, 130, 'light', { s: 16 }) + txt(60, 20, 'one wavelength', { s: 16 }) + txt(158, 130, 'cuvette', { s: 16 }) + txt(224, 20, 'less light', { s: 16 }) + txt(289, 130, 'reading', { s: 16 });
  return '<svg class="sm" viewBox="0 0 330 144" role="img" aria-label="Drawing: light goes through a cuvette. Less light comes out.">' + sm + '</svg><svg class="bg" viewBox="0 0 600 150" role="img" aria-label="Drawing: light goes through a cuvette. Less light comes out.">' + h + txt(56, 136, 'light', { s: 18 }) + txt(168, 40, 'one wavelength', { s: 18 }) + txt(290, 136, 'cuvette', { s: 18 }) + txt(400, 40, 'less light', { s: 18 }) + txt(512, 136, 'reading', { s: 18 }) + '</svg>';
}
// Leaf colors in the year (6-5, 6-12)
function fall() {
  function lf(c, sp) { var h = '<path d="M100 14 Q176 66 150 132 Q130 164 100 172 Q70 164 50 132 Q24 66 100 14Z" fill="' + c + '" stroke="#4a3a10" stroke-width="3"/><path d="M100 30V196M100 80l32-20M100 80l-32-20M100 118l34-20M100 118l-34-20" stroke="#4a3a10" stroke-width="3" fill="none"/>'; if (sp) h += '<path d="M100 14 Q176 66 150 132 L100 100Z" fill="#b8242c" opacity=".85"/>'; return '<svg viewBox="0 0 200 200" aria-hidden="true">' + h + '</svg>'; }
  return '<div class="l6-fall"><div>' + lf('#3f9a3a') + '<p>Summer</p></div><div>' + lf('#efc22e') + '<p>Early autumn</p></div><div>' + lf('#efa52e', 1) + '<p>Late autumn</p></div></div><p class="l6-cap">Drawing</p>';
}
window.D6 = { upright: upright,
  // models live in lab6.js; My Sheet and Study read a page without it, so they are looked up only when a page draws them
  m: function (name, a, b) { return function (box, saved, h) { return window.Lab6[name](a, b)(box, saved, h); }; },
  near: function (k, lo, hi) { return function (v) { return window.Lab6 ? window.Lab6.checkPeak(k, lo, hi)(v) : ''; }; },
  beam: '<div class="l6-beam l6-both">' + beam() + '</div><p class="l6-cap">Drawing. The number is an example.</p>', fall: fall(),
  WL: WL, EX: EX, LINE: LINE, COLORS: COLORS, CH: CH, CHS: CHS, chX: chX, chart: chart, key: key,
  abc: { svg: both([['antho', EX.antho], ['chloro', EX.chloro], ['carot', EX.carot]], { tag: 'Example, not a result', title: 'Example graph with three lines, A, B and C', marks: [['A', 545, 128], ['B', 676, 130], ['C', 492, 118]] }), alt: 'Example graph with three lines, A, B and C', credit: 'Drawing. Example, not a result.' },
  two: { svg: both([['chla', EX.chla], ['chlb', EX.chlb]], { tag: 'Example, not a result', title: 'Example graph of chlorophyll a and chlorophyll b' }), alt: 'Example graph of chlorophyll a and chlorophyll b', credit: 'Drawing. Example, not a result.' },
  // the student's own graph on My Sheet
  graph: function (v) { v = v && typeof v === 'object' ? v : {}; var k = ['chloro', 'carot', 'antho'].filter(function (x) { return Array.isArray(v[x]) && v[x].some(function (n) { return typeof n === 'number'; }); }); return k.length ? '<div style="max-width:560px">' + both(k.map(function (x) { return [x, v[x]]; }), { tag: 'My readings', title: 'My absorption graph' }) + key(k) + '</div>' : ''; },
  LEAF: LEAF, LILY: LILY, FLOW: FLOW, STRIP: STRIP, BANDS: BANDS, stoma: stoma, bandY: bandY,
  mol: { chla: chlorophyll(0), chlb: chlorophyll(1), carotene: carotenoid(0), xanthophyll: carotenoid(1) },
  leaf: { svg: leaf(), alt: 'A slice through a leaf', credit: 'Drawing' },
  lily: { svg: lily(), alt: 'The surface of a lily leaf', credit: 'Drawing' }, lilySvg: lily,
  flow: { svg: flow(), alt: 'What goes into a leaf and what comes out', credit: 'Drawing' },
  flowAsk: { svg: flow(1), alt: 'A leaf with five arrows. The names are hidden.', credit: 'Drawing' },
  strip: { svg: strip(), alt: 'A finished paper strip', credit: 'Drawing', max: 260 },
  stripNamed: { svg: strip({ names: 1 }), alt: 'A finished paper strip with names', credit: 'Drawing', max: 300 }
};
})();

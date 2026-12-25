/* Lab 8: every lab manual sentence the pages show, with its page. .claude-tools/labs610/check-quotes89.mjs checks each one word for word.
 * 'after 7-14' = the two Pre-Lab Assignment pages for Exercise 8, which have no printed number. Load after mastery.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var Q = Mastery.Q, A = 'after 7-14';
window.M8 = {
 // 7-14 and the Pre-Lab Assignment
 diploid: Q('Any cell with two chromosome sets is called a diploid cell (2n).', '7-14'),
 haploid: Q('Gametes (sperm and egg cells) contain a single chromosome set and are called haploid cells (n).', '7-14'),
 somatic: Q('Multicellular organisms have diploid somatic (body) cells that divide by mitosis for growth and development as well as for tissue renewal or repair.', '7-14'),
 twonuclei: Q('In these somatic cells, a nucleus divides by mitosis into two daughter nuclei, which have the same number of chromosomes and the same genes as the parent cell.', '7-14'),
 assign: Q('Answer the following questions about the cell cycle and the mechanics of mitosis so that you’ll be familiar with the characteristics of each of the mitotic phases.', A),
 clones: Q('Plants, unicellular organisms, and some simple animals (not vertebrates) are able to use mitosis to produce genetically identical offspring (clones).', A),
 asexual: Q('This type of reproduction is called asexual reproduction.', A),
 growth: Q('Remember that somatic cells use mitosis to accomplish growth and tissue repair.', A),
 kinetoplace: Q('Some of the microtubules attach to specialized structures located at the centromere region of the sister chromatids.', A),
 jerky: Q('The microtubules cause the chromosomes to move starting with jerky movements.', A),
 underway: Q('The division of the cytoplasm is usually well underway by this time.', A),
 tricky: Q('Some of the terms that you have been using as you discuss mitosis are tricky and are often used incorrectly because they sound very similar to each other.', A),
 // introduction, 8-1
 preexisting: Q('All cells are formed by the division of preexisting cells.', '8-1'),
 onecopy: Q('Most cell divisions in the body (somatic) cells of eukaryotes involve a process called mitosis, which ensures that each daughter cell receives one copy of every chromosome in the parent cell.', '8-1'),
 precise: Q('When a cell divides, copies of its genes must be precisely transmitted to each daughter cell through a complex series of stages.', '8-1'),
 replaced: Q('Cells that die in your body are replaced by mitotic cell division - the M phase of the cell cycle.', '8-1'),
 stomach: Q('The cells of your stomach lining last no more than about 5 days.', '8-1'),
 mphase: Q('Mitosis (part of the M phase) is the division of the nucleus and is usually (but not always) followed by cytokinesis (also part of the M phase) the division of the cytoplasm.', '8-1'),
 haploidtoo: Q('But, you should note that haploid cells can also undergo mitosis, and when studying the life cycle of plants, the gametophyte generation is formed by mitotic divisions of a haploid spore cell.', '8-1'),
 ninety: Q('The M phase alternates with a much longer stage called interphase, which accounts for about 90% of the cell cycle.', '8-1'),
 three: Q('Interphase is divided into three subphases:  G1, S, and G2', '8-1'),
 hours: Q('Of this time, interphase would occupy about 23 hours of the cell cycle (G1 would last about 5-6 hours, S would last about 10-12 hours,  G2 would take about 4-6 hours), and the M phase (mitosis and cytokinesis) would take less than 1 hour.', '8-1'),
 g1vary: Q('G1 is the most variable in length in different types of cells.', '8-1'),
 g0: Q('These cells spend their time in G1 (or a related phase called G0) doing their job for the organism (for example, a nerve cell’s job is to carry impulses).', '8-1'),
 mature: Q('Some cell types like red blood cells, skeletal muscle cells, and certain nerve cells do not divide again once they are mature.', '8-1'),
 cycle: Q('In cells that are capable of dividing, the cell cycle is the time between the beginning of one division to the beginning of the next; this includes the mitotic (M) phase (mitosis and cytokinesis) and interphase.', '8-1'),
 eighttwenty: Q('The length of time of a cell cycle in actively growing plants and animals can vary widely, but it is often about 8 to 20 hours.', '8-1'),
 size: Q('Once a cell reaches a certain size, it must divide or stop growing.', '8-1'),
 // bead model, 8-2 and 8-3
 fourstages: Q('the 4 mitotic stages (prophase (combine what the textbook calls prophase and prometaphase), metaphase, anaphase, and telophase)', '8-2'),
 pan: Q('first obtain one of the large aluminum pans on a side counter.', '8-2'),
 practice: Q('You will use the materials in the pan to practice the movements and correct positions of the chromosomes, centrosomes, spindle fibers, etc. during a typical cell cycle', '8-2'),
 verify: Q('Verify that the following materials representing an animal cell are present in the aluminum pan', '8-2'),
 papers: Q('3 round white pieces of filter paper - one large “cell” and two smaller “daughter cells”', '8-2'),
 nucleus: Q('a “nucleus” with a nuclear membrane, uncondensed chromatin, and a nucleolus', '8-2'),
 rods: Q('4 colored rods - centrioles (located within centrosomes of animal cells)', '8-2'),
 strings: Q('strings (tied to the colored rods) - represent the spindle fibers (microtubules)', '8-2'),
 eight: Q('eight single strands of beads - two pairs of homologous chromosomes (4) with', '8-2'),
 replicates: Q('4 replicate strands (to be added after DNA replication)', '8-2'),
 yellow: Q('yellow centromeres - paternal chromosomes', '8-2'),
 blue: Q('blue centromeres - maternal chromosomes', '8-2'),
 twon4: Q('The example cell you will be studying here has a diploid number (2n) of four chromosomes (which consists of two pairs of homologous chromosomes or 2 sets (2n) of chromosomes).', '8-2'),
 b1: Q('In order to represent a cell in interphase, begin by placing the large paper circle on the lab table.', '8-2'),
 b1b: Q('Add the nucleus (surrounded by the nuclear membrane and containing uncondensed chromatin and a nucleolus).', '8-2'),
 pretend: Q('you should pretend to be able to see what is occurring during interphase by placing the appropriate bead strands inside the nuclear membrane as you review what is occurring during the subphases of interphase.', '8-2'),
 granular: Q('the nucleus looks granular under the microscope throughout all three of the subphases', '8-2'),
 uncond: Q('Even though the chromatin is uncondensed during interphase', '8-2'),
 homolog: Q('Homologous chromosomes are identical in size, centromere position, chromosome length, and banding pattern but originate from different parents.', '7-9'),
 homdef: Q('Define homologous chromosomes (include three characteristics that enable a scientist to identify which chromosomes are homologous).', '8-2'),
 g1set: Q('Study the bead strands to find the two pairs of single stranded homologous chromosomes as they would exist in G1 (before replication has occurred) and place the appropriate bead strands inside the nucleus.', '8-2'),
 sphase: Q('Explain below what occurs during the S phase of interphase and then demonstrate what happens using the bead strands (a replicated chromosome consists of two identical sister chromatids)', '8-3'),
 replicated: Q('a replicated chromosome consists of two identical sister chromatids', '8-3'),
 addpair: Q('if so, add another pair of centrioles to the cell', '8-3'),
 mstages: Q('Now use the materials to demonstrate what occurs during each stage of the mitotic (M) phase, which includes both mitosis (division of the nucleus) and cytokinesis (division of the cytoplasm).', '8-3'),
 proset: Q('Include what happens to the uncondensed chromatin, the nuclear membrane, the nucleolus, and the centrioles (within the centrosomes).', '8-3'),
 metaset: Q('Next, set up the cell to show metaphase.', '8-3'),
 anaset: Q('Next, set up the cell in anaphase.', '8-3'),
 teloset: Q('Finally, set up the cell in telophase/cytokinesis (use the two smaller circles to show the cleavage furrow that forms for the two daughter animal cells).', '8-3'),
 // microscope, 8-4
 best: Q('you are to find the best examples that you can of cells that are in interphase and the four stages of the M phase (prophase, metaphase, anaphase, telophase/cytokinesis).', '8-4'),
 combined: Q('Since cytokinesis is usually well underway during telophase, those two stages will be combined for your sketches.', '8-4'),
 initial: Q('Once you have finished a set of sketches and have added the labels, ask the instructor to check your work and to initial each set of sketches.', '8-4'),
 decide: Q('Note that you need to decide where the labels best belong.', '8-4'),
 cap: Q('The rounded end of the root is the tip, and is covered by the cells of the root cap.', '8-4'),
 capjob: Q('Their function is simply protection of the deeper tissues.', '8-4'),
 zone: Q('The cells which will be dividing are concentrated just behind this cap in an area which is called the zone of cell division', '8-4'),
 dense: Q('The cytoplasm of these cells is much denser and many dividing cells should be visible if you move the slide around a bit.', '8-4'),
 nosequence: Q('The cells are not dividing in sequence, so consecutive stages will not be right next to each other.', '8-4'),
 mounts: Q('Most slides contain 2-3 root tip mounts so if you can’t find all of the stages on one root tip, move the slide to view another one.', '8-4'),
 dead: Q('Remember that these cells are no longer alive so they won’t change stages before your eyes but there will be cells that are in transition between all the stages since the cell cycle is a dynamic process.', '8-4'),
 // onion, 8-5
 tray: Q('Find the slide tray of onion root tips on a side counter to observe on your own microscope.', '8-5'),
 demo: Q('Be sure to look at the demonstration microscope that is set up next to the slide tray to see a good example of an interphase nucleus that contains at least one nucleolus (often more).', '8-5'),
 vanish: Q('Remember that the nuclear membrane and the nucleoli will disappear during prophase of the M phase.', '8-5'),
 o4: Q('Start with the 4X lens to locate the root tips on this slide.', '8-5'),
 o10: Q('Once you’ve located the zone of cell division, change to the 10X lens and try to find some cells with visible chromosomes.', '8-5'),
 o40: Q('Then change to the 40X lens and adjust the iris diaphragm lever as necessary for the best lighting.', '8-5'),
 around: Q('You must look around and focus carefully to find good examples of all of the stages of the cell cycle.', '8-5'),
 olabels: Q('You must decide which sketches should be labeled with the terms listed below; some labels can be added to multiple sketches.', '8-5'),
 oinit: Q('Have the instructor initial your set of sketches.', '8-5'),
 // whitefish, 8-6
 blastula: Q('blastula-an embryonic stage of fish development', '8-6'),
 wtray: Q('Find the tray of whitefish slides on a side counter to observe on your own microscope.', '8-6'),
 w4: Q('Start with the 4X lens to locate several clusters of dividing cells.', '8-6'),
 w10: Q('Choose a cluster and change to the 10X lens and look for some good stages and then change to the 40X lens.', '8-6'),
 wmany: Q('You will probably need to observe several cell clusters in order to locate all the stages.', '8-6'),
 wcent: Q('Even though these are animal cells, the centrioles do not show clearly here so you are not asked to find or label them on this slide (you will be able to see them clearly on the roundworm slide).', '8-6'),
 oil: Q('There will be purple spheres of stained oil scattered over and among the cells which are stored food for the embryo.', '8-6'),
 winit: Q('Have the instructor initial your sketches after you’ve added the labels.', '8-6'),
 // Ascaris, 8-7
 uterus: Q('These slides contain a section from the uterus of a nematode worm after fertilization has occurred and a shell has formed around each cell.', '8-7'),
 few: Q('This roundworm has only a few chromosomes in each cell which makes it challenging to determine each mitotic stage, however, these animal cells are excellent for seeing the presence of centrioles (within the centrosomes).', '8-7'),
 demos: Q('In order to ensure that you sketch good examples, demonstrations microscopes are set up on a side counter.', '8-7'),
 inorder: Q('It is recommended that you sketch the stages of the cell cycle in order starting with interphase to avoid getting confused.', '8-7'),
 shell: Q('Remember that each round dark purple cell is surrounded by a bluish colored shell.', '8-7'),
 drawshell: Q('Draw the shell in each sketch since it is present, but it is the purple cell within that will be in different mitotic stages.', '8-7'),
 ainit: Q('Have the instructor initial your sketches.', '8-7'),
 // squash, 8-8 and 8-9
 q1: Q('Obtain an onion root tip from your instructor (cut to a short length, ½ cm).', '8-8'),
 q1b: Q('Be sure to remove that entire root, to avoid another student from using that “shortened’ root.', '8-8'),
 q2: Q('Using forceps, transfer the root tip to a depression on the spot plate that has been filled with 18% HCl (by the instructor).  Leave for 4 minutes.', '8-8'),
 q3: Q('After the 4 min. in HCl, transfer the root tip into a container of fixative (Carnoy fluid).  Leave for 4 minutes.', '8-8'),
 q4: Q('Remove the root tip from fixative and place it on your clean slide.', '8-8'),
 q5: Q('Cover the small root tip with a drop of toluidine blue stain for 20 – 30 seconds.', '8-8'),
 q6: Q('After ~20 – 30 seconds. CAREFULLY blot away the stain with a Kim Wipe.', '8-8'),
 q7: Q('After removing the stain, cover the root tip with a drop of water.', '8-8'),
 q8: Q('Cover the root tip with a coverslip and place a piece of Kim Wipe over the coverslip and slide.', '8-8'),
 q9: Q('FIRMLY press down on the coverslip (do NOT twist) to spread the cells out into a single layer.', '8-8'),
 q10: Q('Observe the slide using the 10X and 40X lenses to find and sketch any cells seen in different stages of the cell cycle on the next page.', '8-8'),
 q11: Q('Show your slide to the instructor and get your sketches initialed.', '8-8'),
 patient: Q('Once you have prepared your onion root tip squash slide, you must patiently search for the various stages of mitosis.', '8-9'),
 advice: Q('If you are having trouble locating any stages, ask the instructor for advice regarding where to look for the best chance of finding the actively dividing cells.', '8-9'),
 eachstage: Q('Make a sketch of each stage in the boxes below.', '8-9'),
 // review questions, 8-10: a question that states a fact about its stage
 r1: Q('During which stage are the chromosomes lined up at the cell’s equator?', '8-10'),
 r2: Q('During which stage do the chromosomes first condense and coil becoming visible with a microscope?', '8-10'),
 r3: Q('During which stage does cytokinesis occur, the nuclear envelope re-forms, nucleoli become apparent, and the chromosomes uncoil?', '8-10'),
 r4: Q('During which stage are the sister chromatids first separated and are being pulled toward opposite poles of the cell?', '8-10'),
 rsom: Q('Somatic cells are capable of mitosis but not meiosis.', '8-10'),
 rroles: Q('Mitotic cell division plays several important roles in life.', '8-10'),
 rsketch: Q('Make a large sketch of a replicated chromosome (p. 236, Figures 12.4 and 12.5):', '8-10'),
 // microscope rules of Lab 1
 four: Q('Make sure that the 4X objective (the scanning objective) is clicked into place before trying to mount the slide on the mechanical stage.', '1-17'),
 nocoarse: Q('Remember that the coarse focus adjustment should NOT be moved when using the 40X lens because this lens is long and may crack or break the slide.', '1-18'),
 center: Q('Using the 10X lens, center the object in the field-of-view and make sure the object is in focus.', '1-18')
};
})();
/* Lab 8 drawings, our own (credit "Drawing"). D8.cell(kind, stage) = one cell in a 240 x 200 box, the spindle runs up and down.
 * kind: 'plant' (onion), 'fish' (whitefish), 'worm' (Ascaris in its shell), 'animal' (the process pages: 2n = 4, yellow dot = paternal, blue dot = maternal).
 * To use a real photo instead: put it in images/ and change the one line in D8.photo below. */
(function () {
'use strict';
var STAGES = ['interphase', 'prophase', 'metaphase', 'anaphase', 'telophase'];
var NAME = { interphase: 'Interphase', prophase: 'Prophase', metaphase: 'Metaphase', anaphase: 'Anaphase', telophase: 'Telophase & cytokinesis' };
var INK = '#3a1a5e', SP = '#8a6a1c';
function rnd(seed) { var s = seed; return function () { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % 10000 / 10000; }; }
function f(n) { return Math.round(n * 10) / 10; }
function line(x1, y1, x2, y2, c, w, more) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (more || '') + '/>'; }
function path(d, c, w, more) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>'; }
// two sister chromatids side by side, held at the centromere
function pair(x, y, L, ang, c, w, dot, off) {
  var g = w * .8, m = L * (off || 0), h = '';
  [-1, 1].forEach(function (s) { h += path('M' + f(s * (g + 1.5)) + ' ' + f(-L / 2) + ' Q' + f(s * g) + ' ' + f(m - 5) + ' ' + f(s * w * .35) + ' ' + f(m) + ' Q' + f(s * g) + ' ' + f(m + 5) + ' ' + f(s * (g + 1.5)) + ' ' + f(L / 2), c, w); });
  return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + h + (dot ? '<circle cy="' + f(m) + '" r="' + f(w * .85) + '" fill="' + dot + '" stroke="#000" stroke-width=".8"/>' : '') + '</g>';
}
// one chromosome that is being pulled: a V whose tip points to its pole (dir -1 = up)
function vee(x, y, L, dir, c, w, dot, off) {
  var a = L * (.5 + (off || 0)), b = L - a, s = Math.min(9, L * .28);
  return path('M' + f(x - s) + ' ' + f(y - dir * a) + ' Q' + f(x - s * .7) + ' ' + f(y - dir * 3) + ' ' + f(x) + ' ' + f(y) + ' Q' + f(x + s * .7) + ' ' + f(y - dir * 3) + ' ' + f(x + s) + ' ' + f(y - dir * b), c, w) + (dot ? '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(w * .85) + '" fill="' + dot + '" stroke="#000" stroke-width=".8"/>' : '');
}
function rod(x, y, L, ang, c, w, dot, off) { var m = L * (off || 0); return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + ang + ')">' + line(0, -L / 2, 0, L / 2, c, w) + (dot ? '<circle cy="' + f(m) + '" r="' + f(w * .85) + '" fill="' + dot + '" stroke="#000" stroke-width=".8"/>' : '') + '</g>'; }
function grains(cx, cy, r, n, seed, c) { var R = rnd(seed), h = '', i, a, d; for (i = 0; i < n; i++) { a = R() * 6.283; d = Math.sqrt(R()) * (r - 4); h += '<circle cx="' + f(cx + Math.cos(a) * d) + '" cy="' + f(cy + Math.sin(a) * d * .95) + '" r="' + f(1 + R() * 1.7) + '" fill="' + c + '"/>'; } return h; }
function threads(cx, cy, r, n, seed, c, w) {
  var R = rnd(seed), h = '', i, k, a, d, p; function pt() { a = R() * 6.283; d = Math.sqrt(R()) * (r - 6); return f(cx + Math.cos(a) * d) + ' ' + f(cy + Math.sin(a) * d); }
  for (i = 0; i < n; i++) { p = 'M' + pt(); for (k = 0; k < 2; k++) p += ' Q' + pt() + ' ' + pt(); h += path(p, c, w); } return h;
}
function nucleus(cx, cy, r, seed, o) {
  var h = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#d9c9ec" stroke="#5b3a86" stroke-width="3"/>' + threads(cx, cy, r, Math.round(r / 5), seed, '#7b5ca6', 1.4) + grains(cx, cy, r, Math.round(r * 2.4), seed + 5, INK);
  (o.nucleoli || [[-.3, .2]]).forEach(function (q) { h += '<circle cx="' + f(cx + q[0] * r) + '" cy="' + f(cy + q[1] * r) + '" r="' + f(r * .2) + '" fill="#25103f"/>'; });
  return h;
}
function spindle(cx, py, qy, spread, n, c) { var h = '', i, x; for (i = 0; i < n; i++) { x = cx + (i / (n - 1) * 2 - 1) * spread; h += path('M' + cx + ' ' + py + ' Q' + f(x) + ' ' + f(py + (qy - py) * .2) + ' ' + f(x) + ' ' + f((py + qy) / 2) + ' Q' + f(x) + ' ' + f(qy - (qy - py) * .2) + ' ' + cx + ' ' + qy, c, 1.1, ' opacity=".85"'); } return h; }
// a centrosome: a pair of centrioles with short microtubules around it
function centro(x, y, big) { var h = '', i, a; for (i = 0; i < 12; i++) { a = i * Math.PI / 6; h += line(x + Math.cos(a) * 4, y + Math.sin(a) * 4, x + Math.cos(a) * (big || 12), y + Math.sin(a) * (big || 12), SP, 1.1); } return h + '<rect x="' + (x - 5) + '" y="' + (y - 2) + '" width="10" height="4" rx="1" fill="#e0a100" stroke="#000" stroke-width=".8"/><rect x="' + (x - 2) + '" y="' + (y - 6) + '" width="4" height="9" rx="1" fill="#e0a100" stroke="#000" stroke-width=".8"/>'; }
var BODY = { plant: ['#fbeeda', '#a2602a'], fish: ['#f7dfe9', '#b0557f'], worm: ['#cdb4e4', '#4d2f78'], animal: ['#fff3dc', '#9a6a1f'] };
var PAT = '#7a3fa0', MAT = '#1d7a80', YEL = '#ffd21f', BLU = '#2f6fe0';
// x of the chromosomes on the plate, length, color, centromere dot, place of the centromere
function set(kind) {
  if (kind === 'animal') return [[-45, 46, PAT, YEL, 0], [-16, 46, MAT, BLU, 0], [14, 28, PAT, YEL, -.18], [40, 28, MAT, BLU, -.18]];
  if (kind === 'worm') return [[-33, 30, INK, '', 0], [-11, 26, INK, '', 0], [11, 28, INK, '', 0], [33, 30, INK, '', 0]];
  return [-45, -27, -9, 9, 27, 45].map(function (x, i) { return [x, kind === 'fish' ? 17 : 27 + (i * 7) % 9, INK, '', 0]; });
}
function cell(kind, stage) {
  var b = BODY[kind], cx = 120, h = '', S = set(kind), w = kind === 'animal' ? 5.5 : kind === 'fish' ? 4 : kind === 'worm' ? 5.5 : 5, plant = kind === 'plant', tel = stage === 'telophase', R = kind === 'worm' ? 66 : 84, top = plant ? 36 : 100 - R + 16, bot = 200 - top, cen = kind === 'animal' || kind === 'worm';
  if (plant) h += '<rect x="36" y="8" width="168" height="184" rx="3" fill="#a2602a"/><rect x="43" y="15" width="154" height="170" rx="6" fill="' + b[0] + '" stroke="#5f7a2a" stroke-width="2"/>' + grains(120, 100, 74, 60, 11, '#e3c9a0');
  else {
    if (kind === 'worm') h += '<ellipse cx="120" cy="100" rx="96" ry="94" fill="#eaf4fb" stroke="#6f9fc4" stroke-width="9"/>';
    if (tel) h += '<path d="M' + (120 - R * .28) + ' 100 C' + (120 - R * 1.25) + ' ' + (100 - R * .35) + ' ' + (120 - R * .8) + ' ' + (100 - R * 1.04) + ' 120 ' + (100 - R * 1.04) + ' C' + (120 + R * .8) + ' ' + (100 - R * 1.04) + ' ' + (120 + R * 1.25) + ' ' + (100 - R * .35) + ' ' + (120 + R * .28) + ' 100 C' + (120 + R * 1.25) + ' ' + (100 + R * .35) + ' ' + (120 + R * .8) + ' ' + (100 + R * 1.04) + ' 120 ' + (100 + R * 1.04) + ' C' + (120 - R * .8) + ' ' + (100 + R * 1.04) + ' ' + (120 - R * 1.25) + ' ' + (100 + R * .35) + ' ' + (120 - R * .28) + ' 100 Z" fill="' + b[0] + '" stroke="' + b[1] + '" stroke-width="3"/>';
    else h += '<circle cx="120" cy="100" r="' + R + '" fill="' + b[0] + '" stroke="' + b[1] + '" stroke-width="3"/>';
    if (kind === 'fish') h += [[52, 62], [186, 74], [178, 148], [62, 142]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#9b6cc4" stroke="#5b3a86"/>'; }).join('');
  }
  if (stage === 'interphase') {
    h += nucleus(120, cen ? 112 : 100, plant ? 46 : kind === 'worm' ? 34 : 42, 21, { nucleoli: plant ? [[-.3, .2], [.35, -.25]] : [[-.3, .2]] });
    if (cen) h += centro(120, kind === 'worm' ? 60 : 48, 10);
  } else if (stage === 'prophase') {
    h += '<circle cx="120" cy="100" r="' + (plant ? 47 : kind === 'worm' ? 34 : 45) + '" fill="#e7dbf3" stroke="#5b3a86" stroke-width="2.5" stroke-dasharray="7 8"/>';
    var spots = S.length === 4 ? [[-20, -14, 40], [17, -16, -35], [-15, 20, -60], [20, 17, 65]] : [[-24, -14, 30], [2, -27, 80], [25, -8, 15], [-22, 16, -25], [2, 2, -60], [12, 26, 60]], k = kind === 'worm' ? .75 : 1;
    S.forEach(function (c, i) { h += pair(120 + spots[i][0] * k, 100 + spots[i][1] * k, c[1] * .9 * k, spots[i][2], c[2], w * .85, c[3], c[4]); });
    if (cen) { h += centro(100 - (kind === 'worm' ? 12 : 26), kind === 'worm' ? 62 : 50, 11) + centro(140 + (kind === 'worm' ? 12 : 26), kind === 'worm' ? 138 : 150, 11); }
  } else if (stage === 'metaphase') {
    h += spindle(cx, top, bot, 50, 9, SP); S.forEach(function (c) { h += pair(120 + c[0], 100, c[1], 90 * 0, c[2], w, c[3], c[4]); });
    if (cen) h += centro(120, top, 12) + centro(120, bot, 12);
  } else if (stage === 'anaphase') {
    h += spindle(cx, top, bot, 50, 9, SP); S.forEach(function (c) { var q = kind === 'worm' ? 27 : 42, bow = Math.abs(c[0]) * .3; h += vee(120 + c[0] * .85, 100 - q + bow, c[1] * .8, -1, c[2], w, c[3], c[4]) + vee(120 + c[0] * .85, 100 + q - bow, c[1] * .8, 1, c[2], w, c[3], c[4]); });
    if (cen) h += centro(120, top, 12) + centro(120, bot, 12);
  } else {
    [[plant ? 55 : 100 - R * .54, 31], [plant ? 145 : 100 + R * .54, 47]].forEach(function (p) { h += nucleus(120, f(p[0]), plant ? 27 : kind === 'worm' ? 22 : 25, p[1], {}); });
    if (plant) h += line(56, 100, 184, 100, '#a2602a', 5, ' stroke-dasharray="11 7"');
    if (cen) h += centro(160, f(100 - R * .7), 8) + centro(160, f(100 + R * .7), 8);
  }
  return h;
}
// G1, S and G2 for the process pages: the strands are shown although they cannot be seen in a real nucleus (manual p. 8-2, "pretend")
function inter(sub) {
  var S = set('animal'), at = [[-20, -12, 35], [16, -14, -30], [-16, 18, -65], [19, 15, 60]], h = '<circle cx="120" cy="100" r="84" fill="' + BODY.animal[0] + '" stroke="' + BODY.animal[1] + '" stroke-width="3"/><circle cx="120" cy="112" r="46" fill="#efe6f8" stroke="#5b3a86" stroke-width="3"/><circle cx="140" cy="134" r="7" fill="#25103f"/>';
  S.forEach(function (c, i) { var x = 120 + at[i][0], y = 112 + at[i][1]; h += sub === 'g1' ? rod(x, y, c[1] * .85, at[i][2], c[2], 4, c[3], c[4]) : pair(x, y, c[1] * .85, at[i][2], c[2], 3.6, c[3], c[4]); });
  return h + (sub === 'g1' ? centro(120, 44, 10) : centro(104, 44, 10) + centro(136, 44, 10));
}
function svg(inner, w, h, title) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (w || 240) + ' ' + (h || 200) + '" role="img" aria-label="' + (title || 'Drawing of a cell') + '" font-family="Open Sans, Segoe UI, sans-serif">' + inner + '</svg>'; }
function put(inner, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + inner + '</g>'; }
function text(x, y, t, size, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 20) + '" font-weight="700" text-anchor="middle" fill="#000"' + (more || '') + '>' + t + '</text>'; }
// the whole cell cycle, read left to right, two rows
var ROW = [['G1', 'g1'], ['S', 's'], ['G2', 'g2'], ['Prophase', 'prophase'], ['Metaphase', 'metaphase'], ['Anaphase', 'anaphase'], ['Telophase', 'telophase'], ['Two cells', 'two']];
// above each cell there is room for its number, so that it never covers the cell
var TOP = 84;
function tall(names) { return 2 * TOP + (names === false ? 416 : 510); }
function at(i, names) { return { x: Math.round(((i % 4) * 250 + 120) / 9.9), y: Math.round(((i < 4 ? 0 : TOP + (names ? 258 : 212)) + 42) / tall(names || false) * 1000) / 10 }; }
function cycle(names) {
  var h = ''; ROW.forEach(function (r, i) {
    var x = (i % 4) * 250, y = TOP + (i < 4 ? 0 : TOP + (names === false ? 212 : 258)), in1 = r[1] === 'g1' || r[1] === 's' || r[1] === 'g2' ? inter(r[1]) : r[1] === 'two' ? put(inter('g1'), 58, -2, .52) + put(inter('g1'), 58, 98, .52) : cell('animal', r[1]);
    h += put(in1, x, y) + (names === false ? '' : text(x + 120, y + 240, r[0], 40));
    if (i % 4 < 3) h += '<path d="M' + (x + 222) + ' ' + (y + 104) + ' h26 m-9 -8 l9 8 l-9 8" fill="none" stroke="#000" stroke-width="4"/>';
  });
  return svg(h, 990, tall(names), 'The cell cycle: G1, S, G2, prophase, metaphase, anaphase, telophase, then two cells');
}
// the root tip at 4X, long section. a = above the zone, b = zone of cell division, c = root cap
function root() {
  var h = '<circle cx="200" cy="200" r="196" fill="#fffaf0" stroke="#000" stroke-width="5"/><path d="M128 8 L128 250 Q132 350 200 372 Q268 350 272 250 L272 8 Z" fill="#f4dcc0" stroke="#a2602a" stroke-width="3"/>', R = rnd(9), y, x, n;
  for (y = 20; y < 175; y += 36) for (x = 132; x < 262; x += 23) h += '<rect x="' + x + '" y="' + y + '" width="22" height="35" fill="#fbeeda" stroke="#a2602a"/><circle cx="' + (x + 11) + '" cy="' + (y + 14 + R() * 8) + '" r="3.4" fill="#7b5ca6"/>';
  for (y = 186; y < 318; y += 12) { n = y < 270 ? 66 : 66 - (y - 270) * .55; for (x = 200 - n; x < 200 + n - 8; x += 12) h += '<rect x="' + f(x) + '" y="' + y + '" width="11.4" height="11.4" fill="#e6c3dc" stroke="#a2602a" stroke-width=".7"/>' + (R() < .2 ? line(x + 3, y + 5.7, x + 9, y + 5.7, INK, 3.2) : '<circle cx="' + f(x + 5.7) + '" cy="' + (y + 5.7) + '" r="3.4" fill="#5b2f86"/>'); }
  h += '<path d="M136 288 Q142 350 200 372 Q258 350 264 288 Q246 332 200 336 Q154 332 136 288 Z" fill="#f7e8b8" stroke="#a2602a" stroke-width="2.5"/>';
  for (x = 158; x < 246; x += 14) h += '<circle cx="' + x + '" cy="' + f(349 - Math.abs(x - 200) * .32) + '" r="2" fill="#a2602a"/>';
  return svg(h, 400, 400, 'Drawing of an onion root tip at 4X');
}
// many cells at once; list = stages, left to right, top to bottom
function field(kind, list, cols) {
  var h = '', k = .8, W = kind === 'plant' ? 137 : 176, H = kind === 'plant' ? 150 : kind === 'worm' ? 166 : 156;
  list.forEach(function (s, i) { h += put(cell(kind, s), (i % cols) * W - (kind === 'plant' ? 27 : 8), Math.floor(i / cols) * H - (kind === 'plant' ? 5 : 0), k); });
  var w = cols * W + 6, t = Math.ceil(list.length / cols) * H + 8;
  return { svg: svg('<rect width="' + w + '" height="' + t + '" fill="' + (kind === 'plant' ? '#a2602a' : '#fdf6fb') + '"/>' + h, w, t, 'Drawing: many cells in different stages'), w: w, h: t,
    spots: list.map(function (s, i) { return { id: 'c' + (i + 1), stage: s, name: 'Cell ' + (i + 1), x: f(((i % cols) * W + (kind === 'plant' ? 69 : 88)) / w * 100), y: f((Math.floor(i / cols) * H + (kind === 'plant' ? 75 : 80)) / t * 100), r: 11 }; }) };
}
// one large replicated chromosome (8-10, question 11)
function big() { return svg(pair(120, 100, 160, 0, PAT, 24, YEL, -.12), 240, 200, 'A replicated chromosome'); }
// one replicated and one single chromosome beside each other
function two() { return svg(pair(70, 92, 120, 0, PAT, 14, YEL, 0) + rod(175, 92, 120, 0, PAT, 14, YEL, 0) + text(70, 188, 'A', 24) + text(175, 188, 'B', 24), 240, 200, 'Two chromosomes, A and B'); }
// A = cell plate, B = cleavage furrow
function twoways() { return svg(put(cell('plant', 'telophase'), 0, 0) + put(cell('fish', 'telophase'), 240, 0) + text(120, 222, 'A', 24) + text(360, 222, 'B', 24), 480, 230, 'Two cells in telophase, A and B'); }
var PHOTO = { plant: { prophase: 'plant_prophase.jpg', metaphase: 'plant_metaphase.jpg', anaphase: 'plant_anaphase.jpg', telophase: 'plant_telophase.jpg' } };   // real pictures; everything else is a drawing
function pic(kind, stage, max) {
  var p = (PHOTO[kind] || {})[stage], a = { plant: 'An onion cell', fish: 'A whitefish cell', worm: 'An Ascaris cell in its shell', animal: 'An animal cell' }[kind];
  if (p) return { src: '../images/' + p, alt: a + ' under the microscope', credit: 'Campbell Biology, Figure 12.11', max: max || 240 };
  return { svg: svg(cell(kind, stage), 240, 200, a), alt: a, credit: 'Drawing', max: max || 340 };
}
/* Tap every label that belongs. right = must be tapped, maybe = either way is fine. Used as a 'model' item. */
function choose(labels, right, maybe) {
  return function (box, saved, b) {
    var on = saved && Array.isArray(saved.on) ? saved.on.slice() : [];
    box.innerHTML = '<div class="row">' + labels.map(function (l, i) { return '<button type="button" data-lab="' + i + '" aria-pressed="' + (on.indexOf(l) > -1) + '">' + b.esc(l) + '</button>'; }).join('') + '</div>';
    box.querySelectorAll('[data-lab]').forEach(function (x) {
      function show() { var yes = on.indexOf(labels[+x.getAttribute('data-lab')]) > -1; x.setAttribute('aria-pressed', yes); x.style.background = yes ? 'var(--g)' : '#fff'; x.style.color = yes ? '#fff' : 'var(--g)'; x.textContent = (yes ? '✓ ' : '') + labels[+x.getAttribute('data-lab')]; }
      x.onclick = function () { var l = labels[+x.getAttribute('data-lab')], k = on.indexOf(l); if (k > -1) on.splice(k, 1); else on.push(l); show(); if (b.save) b.save(); }; show();
    });
    return { data: function () { return { on: on.slice() }; },
      check: function () {
        var extra = on.filter(function (l) { return right.indexOf(l) < 0 && (maybe || []).indexOf(l) < 0; }), miss = right.filter(function (l) { return on.indexOf(l) < 0; });
        if (extra.length) return { ok: false, say: (extra.length === 1 ? 'One label does' : extra.length + ' labels do') + ' not belong in this stage. Look at the cell again.' };
        if (miss.length) return { ok: false, say: miss.length + (miss.length === 1 ? ' label is' : ' labels are') + ' still missing.' };
        return { ok: true, say: 'These labels belong here: ' + right.join(', ') + '.' + ((maybe || []).length ? ' Fine either way: ' + maybe.join(', ') + '.' : '') };
      } };
  };
}
// for the tests: taps the right labels
function tapper(labels, right) { return function (box) { right.forEach(function (l) { var x = box.querySelector('[data-lab="' + labels.indexOf(l) + '"]'); if (x.getAttribute('aria-pressed') !== 'true') x.click(); }); }; }
// a picture as html, for a compare card
function show(p, cap) { return '<figure style="margin:6px 0;max-width:' + (p.max || 320) + 'px">' + (p.svg || '<img src="' + p.src + '" alt="' + p.alt + '" style="display:block;width:100%;height:auto">') + '<figcaption>' + (cap ? cap + ' ' : '') + '(' + p.credit + ')</figcaption></figure>'; }
/* The five sketches of one slide, as steps: sketch it, choose its labels, compare. cfg = { kind, lens, labels, right: {stage: [...]}, maybe: {stage: [...]}, quote: [Q], tip, hint, look: {stage: '...'} } */
function sketches(cfg) {
  return STAGES.map(function (st, i) {
    var n = NAME[st], id = st.slice(0, 2);
    return { name: n.split(' ')[0], doneMsg: 'Your ' + n.toLowerCase() + ' sketch is done.', seq: [
      { id: id + '_s', type: 'draw', lens: cfg.lens || '40X', lead: 'Sketch: ' + n.toUpperCase(), quote: cfg.quote[i % cfg.quote.length], more: (cfg.tip && cfg.tip[st] ? cfg.tip[st] + ' ' : '') + 'Labels to choose from: ' + cfg.labels.join(', ') + '.', list: [[id + '_a', 'I drew one cell, large'], [id + '_b', 'I added the labels that belong']] },
      { id: id + '_l', type: 'model', lead: n + ': which labels belong?', q: 'Tap every label that belongs on this sketch.', right: cfg.right[st], make: choose(cfg.labels, cfg.right[st], (cfg.maybe || {})[st]), play: tapper(cfg.labels, cfg.right[st]), hints: [cfg.hint[st]], draft: true, src: 'Campbell 12th ed., Ch. 12' },
      { id: id + '_c', type: 'act', lead: 'Compare your sketch with this one', html: show(pic(cfg.kind, st)), more: cfg.look[st], btn: 'I compared them' }] };
  });
}
// a textbook picture from images/
var SIZE = { animal_metaphase: [460, 444], cell_cycle: [900, 608], cell_cycle_labeled: [900, 608], cell_plate: [560, 376], chromosome_sem: [760, 279], cleavage_furrow: [440, 370], newt_metaphase: [402, 440], newt_prophase: [403, 440], newt_telophase: [402, 440], plant_prophase_early: [398, 520], role_amoeba: [300, 225], role_marrow: [300, 239], role_zygote: [300, 267] };
function fig(file, no, alt, max) { var z = SIZE[file] || []; return { w: z[0], h: z[1], src: '../images/' + file + '.jpg', alt: alt, credit: 'Campbell Biology, Figure ' + no, max: max || 300 }; }
function side(list) { return '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">' + list.join('') + '</div>'; }
// several quotes of one manual page as one checklist in one box, with one source line
function quoteList(qs) { return '<div class="quote"><ul style="margin:0;padding-left:22px">' + qs.map(function (q) { return '<li>“' + q.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '”</li>'; }).join('') + '</ul><small>Lab manual p. ' + qs[0].p + '</small></div>'; }
window.D8 = { quoteList: quoteList, tapper: tapper, fig: fig, side: side, show: show, sketches: sketches, STAGES: STAGES, NAME: NAME, cell: cell, inter: inter, svg: svg, put: put, text: text, cycle: cycle, at: at, root: root, field: field, big: big, two: two, twoways: twoways, pic: pic, choose: choose, pair: pair, rod: rod, vee: vee, centro: centro, nucleus: nucleus, spindle: spindle, grains: grains, threads: threads, rnd: rnd };
})();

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
/* Lab 8 pictures: textbook figures (Campbell) and photos of real slides. Nothing is drawn by us (Stephen, 12/25/2026).
 * D8.fig(file, no, alt, max) = a textbook picture. D8.stops + D8.at(i) = the seven stops of the cell cycle in one picture. D8.pic(kind, stage) = one cell to compare a sketch with.
 * D8.field(kind) = a slide to search, with the places of its cells. */
(function () {
'use strict';
var STAGES = ['interphase', 'prophase', 'metaphase', 'anaphase', 'telophase'];
var NAME = { interphase: 'Interphase', prophase: 'Prophase', metaphase: 'Metaphase', anaphase: 'Anaphase', telophase: 'Telophase & cytokinesis' };
var AT = [[16, 17], [44, 16], [35, 36], [80, 11], [4, 57], [38, 56], [71, 56]];
function at(i) { return { x: AT[i][0], y: AT[i][1] }; }
var STOPS = { src: '../images/cycle_stops.jpg', w: 1402, h: 1140, alt: 'Top left: the cell cycle as a round chart with G1, S and G2. Then cells in prophase, metaphase, anaphase and telophase', credit: 'Campbell Biology, Figures 12.6 and 12.7' };
// six photos of single cells, two in a row; the number stands in the corner, so it hides nothing
var FIELD = {
  plant: { pic: { src: '../images/onion_field.jpg', w: 850, h: 1079, alt: 'Six photos of onion root tip cells', credit: 'Photos of an onion root tip slide', max: 420 }, cells: ['interphase', 'metaphase', 'telophase', 'prophase', 'metaphase', 'anaphase'] },
  fish: { pic: { src: '../images/whitefish_field.jpg', w: 850, h: 1070, alt: 'Six photos of whitefish cells', credit: 'Photos of whitefish slides', max: 420 }, cells: ['interphase', 'anaphase', 'prophase', 'metaphase', 'telophase', 'metaphase'] } };
function field(kind) { var F = FIELD[kind]; return { pic: F.pic, spots: F.cells.map(function (c, i) { return { id: 'c' + (i + 1), stage: c, name: 'Cell ' + (i + 1), x: i % 2 ? 57 : 6, y: 5 + Math.floor(i / 2) * 33.7 }; }) }; }
var B12 = 'Campbell Biology, Figure 12.', NOSHELL = B12 + '7. An animal cell. The shell is not shown';
var PHOTO = {
  plant: { interphase: ['onion_interphase', 'Photo of an onion root tip slide', 320], prophase: ['plant_prophase', B12 + '11'], metaphase: ['plant_metaphase', B12 + '11'], anaphase: ['plant_anaphase', B12 + '11'], telophase: ['plant_telophase', B12 + '11'] },
  fish: ['interphase', 'prophase', 'metaphase', 'anaphase', 'telophase'].reduce(function (o, s) { o[s] = ['whitefish_' + s, 'Photo of a whitefish slide', 340]; return o; }, {}),
  worm: { interphase: ['interphase_cell', NOSHELL, 300], prophase: ['animal_prophase', NOSHELL, 300], metaphase: ['animal_metaphase', NOSHELL, 300], anaphase: ['ascaris_anaphase', 'Photo of an Ascaris slide', 340], telophase: ['ascaris_telophase', 'Photo of an Ascaris slide', 340] } };
function pic(kind, stage, max) { var p = PHOTO[kind][stage]; return { src: '../images/' + p[0] + '.jpg', alt: { plant: 'An onion cell', fish: 'A whitefish cell', worm: 'An animal cell' }[kind] + ' in ' + stage, credit: p[1], max: max || p[2] || 240 }; }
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
      { id: id + '_s', type: 'draw', photo: 'your slide', colors: cfg.colors, lens: cfg.lens || '40X', lead: 'Sketch: ' + n.toUpperCase(), quote: cfg.quote[i % cfg.quote.length], more: (cfg.tip && cfg.tip[st] ? cfg.tip[st] + ' ' : '') + 'Labels to choose from: ' + cfg.labels.join(', ') + '.', list: [[id + '_a', 'I drew one cell, large'], [id + '_b', 'I added the labels that belong']] },
      { id: id + '_l', type: 'model', lead: n + ': which labels belong?', q: 'Tap every label that belongs on this sketch.', right: cfg.right[st], make: choose(cfg.labels, cfg.right[st], (cfg.maybe || {})[st]), play: tapper(cfg.labels, cfg.right[st]), hints: [cfg.hint[st]], draft: true, src: 'Campbell 12th ed., Ch. 12' },
      { id: id + '_c', type: 'act', lead: 'Compare your sketch with this one', html: show(pic(cfg.kind, st)), more: cfg.look[st], btn: 'I compared them' }] };
  });
}
// a textbook picture from images/
var SIZE = { ascaris_anaphase: [670, 650], root_tip: [450, 990], animal_metaphase: [460, 444], cell_cycle: [900, 608], cell_cycle_labeled: [900, 608], cell_plate: [560, 376], chromosome_sem: [760, 279], cleavage_furrow: [440, 370], newt_metaphase: [402, 440], newt_prophase: [403, 440], newt_telophase: [402, 440], plant_prophase_early: [398, 520], role_amoeba: [300, 225], role_marrow: [300, 239], role_zygote: [300, 267] };
function fig(file, no, alt, max) { var z = SIZE[file] || []; return { w: z[0], h: z[1], src: '../images/' + file + '.jpg', alt: alt, credit: 'Campbell Biology, Figure ' + no, max: max || 300 }; }
function side(list) { return '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">' + list.join('') + '</div>'; }
// several quotes of one manual page as one checklist in one box, with one source line
function quoteList(qs) { return '<div class="quote"><ul style="margin:0;padding-left:22px">' + qs.map(function (q) { return '<li>“' + q.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '”</li>'; }).join('') + '</ul><small>Lab manual p. ' + qs[0].p + '</small></div>'; }
window.D8 = { quoteList: quoteList, tapper: tapper, fig: fig, side: side, show: show, sketches: sketches, STAGES: STAGES, NAME: NAME, at: at, stops: STOPS, field: field, pic: pic, choose: choose };
})();

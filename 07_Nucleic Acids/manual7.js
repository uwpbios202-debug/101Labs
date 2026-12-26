/* Lab 7: every lab manual sentence the pages show, with its page. .claude-tools/labs610/check-quotes7.mjs checks each one word for word.
 * Load after ../02_Eukaryotes/prelab/mastery.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var Q = Mastery.Q;
window.M7 = {
 // 7-1 Nucleic acids
 two: Q('The two classes of nucleic acids found in cells are: ribonucleic acids (RNA) and deoxyribonucleic acids (DNA).', '7-1'),
 nucleotide: Q('The small subunits that are joined to form these nucleic acid polymers are called nucleotides which consists of a five-carbon sugar (ribose or deoxyribose), a phosphate group, and a nitrogenous base (adenine, guanine, cytosine, thymine) in DNA.', '7-1'),
 sequence: Q('The specific information of the nucleic acid is coded in the sequence of these different nucleotide subunits.', '7-1'),
 helix: Q('A DNA molecule consists of a pair of nucleotide chains twisted together in an elegant spiral known as a double helix; a RNA molecule is single stranded and replaces the thymine with the uracil nucleotide.', '7-1'),
 same: Q('The building blocks are the same in all animals, plants, and bacteria, what varies is the order in which they are strung together.', '7-1'),
 worm: Q('A thymine in a human is identical to that of a worm, but the sequence in which it resides is different.', '7-1'),
 rails: Q('the side rails of the ladder are made of the phosphate and deoxyribose sugar portion of the nucleotides which are linked by covalent bonds.', '7-1'),
 rungs: Q('The rungs of the ladder are made of the nitrogen bases which are linked to the sugars by covalent bonds.', '7-1'),
 rung: Q('Each rung consists of a single-ring nitrogen base (pyrimidine) linked to a double-ring nitrogen base (purine).', '7-1'),
 at: Q('Adenine (a double-ring base called a purine base) is always linked with thymine (a single-ring base called a pyrimidine base).', '7-1'),
 gc: Q('Guanine (a purine base) is always linked with cytosine (a pyrimidine base).', '7-1'),
 hbond: Q('These bases are connected by non-covalent chemical bonds called hydrogen bonds (the same bonds that hold liquid water molecules together).', '7-1'),
 hforce: Q('Hydrogen bonds are a force that links a hydrogen atom of one nitrogen base to an oxygen or nitrogen atom of the other base.', '7-1'),
 worksheet: Q('The instructor will hand out a worksheet that asks questions about DNA and about the semiconservative DNA replication process.', '7-1'),
 ch16: Q('Refer to Chapter 16 (The Molecular Basis of Inheritance) for the information necessary to complete the worksheet.', '7-1'),
 initial: Q('Once you have completed this worksheet, ask the instructor to check and initial it.', '7-1'),
 before: Q('Your worksheet should be checked before continuing with building a DNA molecule.', '7-1'),
 // 7-2 Building DNA, replication
 materials: Q('Locate the materials for constructing a DNA molecular model.', '7-2'),
 eight: Q('there should be enough materials to make at least an eight rung ladder.', '7-2'),
 anti: Q('Be sure that your strands are “antiparallel.”', '7-2'),
 five: Q('You should note that the black piece has five sides representing the deoxyribose sugar.', '7-2'),
 colors: Q('You do not have to memorize the colors that represent the bases, but you do need to know which bases are complementary to each other.', '7-2'),
 twist: Q('The DNA “ladder” when completed should be twisted into the helix that is characteristic of a DNA molecule.', '7-2'),
 show: Q('Show your completed model to the instructor.', '7-2'),
 faithful: Q('Successive divisions took the number up into the trillions, and at each division the DNA was faithfully copied.', '7-2'),
 amount: Q('This means that both the quality and the quantity of the DNA must remain the same in cells derived from the same parent cell.', '7-2'),
 zipper: Q('Imagine that the weak hydrogen bonds, which hold together the double helix of the DNA, work somewhat like a zipper.', '7-2'),
 unzip: Q('By starting at one end of the molecule, each pair can be unzipped (separated) from its base partner, one at a time.', '7-2'),
 fall: Q('new nucleotides (consisting of a sugar, phosphate group, and a base) that can pair with the original nitrogen base fall into place.', '7-2'),
 attach: Q('A new cytosine nucleotide group attaches itself to the guanine by means of hydrogen bonds.', '7-2'),
 opposite: Q('On the opposite side, the original cytosine forms new hydrogen bonds to a new guanine nucleotide to begin a new double chain.', '7-2'),
 // 7-3
 semi: Q('Use the model of DNA that you constructed to demonstrate semiconservative DNA replication.', '7-3'),
 single: Q('Prepare several single nucleotides with different types of bases.', '7-3'),
 unzipm: Q('unzip the model by separating the nitrogen bases at the hydrogen bonds.', '7-3'),
 match: Q('Using the new nucleotide partners, match up the original nucleotides with new partners to complete two DNA helix “ladders.”', '7-3'),
 strands: Q('Be able to differentiate between the leading strand and the lagging strand of the replication fork.', '7-3'),
 fivethree: Q('Remember that DNA polymerases are only able to add nucleotides in the 5\' ------> 3\' direction.', '7-3'),
 observe: Q('Ask the instructor to observe as you explain and demonstrate semiconservative DNA', '7-3'),
 sketchh: Q('Sketch an example of a hydrogen bond that joins a hydrogen atom of water (H2O) with the nitrogen atom of ammonia (NH3).', '7-3'),
 dotted: Q('(Use a dotted line to represent the hydrogen bond)', '7-3'),
 // 7-4 Gene to protein
 express: Q('Gene expression is the process by which DNA directs the synthesis of proteins.', '7-4'),
 stages: Q('The expression of genes that code for proteins includes two stages: transcription and translation.', '7-4'),
 triplet: Q('The genetic code, the flow of information from gene to protein, is based on a triplet code.', '7-4'),
 four: Q('If each single nucleotide base could code for an amino acid, only 4 of the 20 amino acids could be specified.', '7-4'),
 sixtyfour: Q('more than enough to specify all 20 of the amino acids.', '7-4'),
 codons: Q('Experiments have verified that the genetic instructions for a polypeptide chain are written in the DNA as a series of nonoverlapping, three-nucleotide “words” called triplet codons.', '7-4'),
 notperfect: Q('An additional important property of DNA replication is that it is not perfect.', '7-4'),
 mutations: Q('Mutations are changes that occur in the nucleotide sequence of an organism’s DNA.', '7-4'),
 benefit: Q('These mistakes can be detrimental (e.g., 1 birth in 10 has some mild to severe genetic defect), but some mutations benefit the individual and ultimately the species.', '7-4'),
 evolution: Q('Mutations are what make evolution possible.', '7-4'),
 sixth: Q('globin polypeptide of hemoglobin has glutamic acid (Glu) in the 6th position.', '7-4'),
 ctc: Q('Recall from Ex.4 that the base triplet that codes for Glu is CTC', '7-4'),
 // 7-5 Chromatin
 histones: Q('In the cell, eukaryotic DNA combined with large amounts of proteins called histones.', '7-5'),
 chromatin: Q('Together, this complex of DNA and protein, called chromatin, fits into the nucleus through an elaborate, multilevel system of DNA packing.', '7-5'),
 units: Q('Within the nucleus, the chromatin is organized into discrete units called chromosomes.', '7-5'),
 condense: Q('as a cell prepares to divide, the thin chromatin fibers coil up (condense), becoming thick enough to be distinguished as the familiar separate structures known as chromosomes.', '7-5'),
 number: Q('Each eukaryotic species has a characteristic number of chromosomes present in their somatic (body) cells.', '7-5'),
 species: Q('One type of desert plant has 4 chromosomes per cell, fruit fly-8, cabbage-20, bread wheat-42, humans-46, and one species of fern has about 1,250 chromosomes.', '7-5'),
 half: Q('Small proteins called histones, which are composed of about 100 amino acids, make-up about half of the total mass of chromatin.', '7-5'),
 beads: Q('The 10-nm fiber of unfolded chromatin resembles “beads on a string”.', '7-5'),
 thirty: Q('The next level of packing forms a 30-nm fiber which then forms loops to form a 300-nm fiber.', '7-5'),
 further: Q('There is further compacting to produce the fully condensed mitotic chromosome.', '7-5'),
 // 7-5, 7-6 Spinach
 s150: Q('Collect 150 ml of loosely packed fresh spinach in beaker and place spinach in Blender.', '7-6'),
 unplugged: Q('While Blender is unplugged, set up small blender with blade in bottom.', '7-6'),
 salt: Q('Add ¼ spoon of NaCl salt and 50 ml of purified water to spinach in Blender.', '7-6'),
 blend: Q('Blend/chop spinach at high speed for a full 45 seconds.', '7-6'),
 lid: Q('Plug in Blender and add lid.', '7-6'),
 fold: Q('Fold Cheesecloth in half (double layer) and placed in funnel in 125 ml Flask.', '7-6'),
 strain: Q('Strain liquid extract (dark green) from blender through cheesecloth into flask for 1 minute.', '7-6'),
 discard: Q('Discard cheesecloth with spinach pieces into garbage can.', '7-6'),
 detergent: Q('To filtered spinach extract in flask, add 4 ml of “50% Detergent”, and gently swirl 10 – 15 times to mix, but without forming bubbles/frothing.', '7-6'),
 transfer: Q('Transfer 5 ml of filtered spinach extract (use 10 ml graduated cylinder) from flask to test tube.', '7-6'),
 ethanol: Q('Very slowly and gently (without mixing) pour 5 ml of 95% ethanol (ethyl alcohol) over spinach extract in test tube.', '7-6'),
 layers: Q('Do it gently so that two clear layers form.', '7-6'),
 wait: Q('Let test tube set undisturbed for at least 5 minutes in tube rack.', '7-6'),
 web: Q('Look for the cotton-like, “spider web” looking material that will form at extract-ethanol interphase layer, but this material might eventually float to top of the ethanol.', '7-6'),
 lysis: Q('During the extraction the detergent disrupts membranes and breaks open (lysis) cells and nuclei, releasing the DNA that dissolved in water, since both DNA and water are polar.', '7-6'),
 sodium: Q('The Na+ cations from the salt associate with the negatively charged phosphate groups at every nucleotide in the backbone of DNA (and RNA).', '7-6'),
 cotton: Q('You see the precipitating DNA appearing as “cotton white” looking material.', '7-6'),
 miles: Q('Although it might not look like a large amount, in fact you are looking at many miles of very thin strands of spinach DNA.', '7-6'),
 meters: Q('Calculate how many meters of DNA each of your cells has, using the provided data/facts and conversions on Lab Manual page 1-11:', '7-6'),
 billion: Q('Each human cell has ~6 billion base pairs of DNA', '7-6'),
 pair34: Q('Each base pair of DNA is 0.34 nanometers in length', '7-6'),
 // 7-7
 trillion: Q('Adult human has 30 trillion cells', '7-7'),
 mile: Q('One mile equals 1609 meters', '7-7'),
 diploidq: Q('The amount of DNA estimated in your body in Question #2 is for the diploid amount of DNA.', '7-7'),
 wrap: Q('how many times could all of your DNA wrap around planet Earth?', '7-7'),
 genomics: Q('With the genomes of many species fully sequenced, scientists can study whole sets of genes and their interactions, an approach called genomics.', '7-7'),
 bioinf: Q('there is now a new discipline called bioinformatics the application of computational methods to the storage and analysis of biological data.', '7-7'),
 omics: Q('analogous technologies catalog other molecules found in cells and organisms including, but not limited to, protein (proteomics), RNA (transcriptomics), lipids  (lipidomics), metabolites (metabolomics), etc. in a similar fashion.', '7-7'),
 // 7-8 Karyotypes
 drug: Q('The cells are treated with a drug to stimulate mitosis since it is only during mitosis that the chromosomes are condensed and visible under a microscope.', '7-8'),
 arrest: Q('Another drug is added to arrest the cells in a certain mitotic phase.', '7-8'),
 scope: Q('Locate the demonstration microscope on a side counter that contains a slide of human chromosomes prior to being photographed and organized into a karyotype.', '7-8'),
 sketchc: Q('Sketch several of these replicated chromosomes below', '7-8'),
 fortysix: Q('A completed karyotype has a person’s 46 chromosomes arranged in homologous pairs, starting with the longest ones.', '7-8'),
 xy: Q('instead of having a homologous pair of X chromosomes like females, they have one X and one Y chromosome.', '7-8'),
 // 7-9
 aneu: Q('Aneuploidy is the term for an abnormal chromosome number; if the chromosome is present in triplicate, it is said to be trisomic and if a chromosome is missing, the aneuploid cell is monosomic.', '7-9'),
 mishap: Q('Aneuploidy is caused by an occasional mishap during meiosis (a cell division process) called nondisjunction.', '7-9'),
 syndrome: Q('a syndrome- characteristic of the type of aneuploidy.', '7-9'),
 lost: Q('most of these chromosomal alterations are so disastrous to development that the embryos are spontaneously (naturally) aborted long before birth.', '7-9'),
 survive: Q('These individuals can survive to birth and beyond.', '7-9'),
 list: Q('trisomy 8, 9, 22, Patau syndrome (trisomy 13), Edward’s syndrome (trisomy 18), Down syndrome (trisomy 21), Klinefelter syndrome (XXY), XYY, XXX, and Turner syndrome (X0).', '7-9'),
 mono: Q('Autosomal monosomies are as likely to occur as autosomal trisomies, however, autosomal monosomies are not viable.', '7-9'),
 need: Q('a metaphase spread of magnetic chromosomes (container cups labeled A, B, or C), a magnetic layout board, and a chromosome key.', '7-9'),
 one: Q('Your group will prepare one set of chromosomes and then leave it set-up for other groups to observe.', '7-9'),
 spread: Q('Remove the magnetic chromosomes from the container cup and spread them out face up on your table.', '7-9'),
 choose: Q('Choose a chromosome and identify which chromosome it represents by comparing it to the chromosome key.', '7-9'),
 lookat: Q('Look carefully at distinguishing characteristics such as chromosome size, centromere position, length of chromosome arms, and banding pattern.', '7-9'),
 place: Q('place it on the magnetic layout board, just above the short, solid line with the chromosome’s number (or letter, for sex chromosomes) below it.', '7-9'),
 lineup: Q('Line up the centromere with the long, dashed, horizontal line.', '7-9'),
 homolog: Q('Homologous chromosomes are identical in size, centromere position, chromosome length, and banding pattern but originate from different parents.', '7-9'),
 beside: Q('Place this chromosome beside its homolog on the layout board.', '7-9'),
 arrange: Q('Arrange all of the chromosomes in this manner until the karyotype is complete.', '7-9'),
 // 7-12, 7-13 Apoptosis
 community: Q('Cells communicate with each other, work together, reproduce, and die, all to the benefit of the larger organism of which they are a part.', '7-12'),
 signals: Q('These signals tell the cell to move or don’t move, to grow or don’t grow, to release the molecules that they’ve been storing, to divide or don’t divide, or to die.', '7-12'),
 dying: Q('Billions of cells per hour are dying in us by programmed cell death, or apoptosis.', '7-12'),
 told: Q('Cells have an intrinsic program for cell death; a cell is not killed, it is told to die.', '7-12'),
 neat: Q('The cell organizes its own death and does it in a neat way to avoid causing an inflammatory response.', '7-12'),
 engulf: Q('The corpse is then engulfed by other cells so all evidence is destroyed.', '7-12'),
 worm131: Q('The timely suicide of cells occurs exactly 131 times in the course of this worm’s development.', '7-12'),
 cutup: Q('The apoptosis pathway activates proteases and nucleases, enzymes that cut up proteins and DNA of the cell.', '7-12'),
 decide: Q('A cell must make life-or-death “decisions” by somehow integrating the signals it receives, both “death” signals and “life” signals such as growth factors.', '7-12'),
 webbing: Q('a fetus in the womb has webbing between the fingers and toes.', '7-12'),
 duck: Q('In humans as well as chickens, the cells in between the digits die, however, in the duck the webbing remains.', '7-13'),
 tadpole: Q('A hormone signals the cells in the tail to undergo apoptosis.', '7-13'),
 brain: Q('this overproduction allows the number of nerve cells to match the number of target cells in the body.', '7-13'),
 damage: Q('Cells that have suffered irreparable damage (including DNA damage) normally generate internal signals that trigger apoptosis.', '7-13'),
 cancers: Q('some cancers result from a failure of cell suicide.', '7-13'),
 paw: Q('It is also important for normal morphogenesis of hand and feet in humans and paws of other mammals.', '7-13'),
 // 7-14 Mitosis and meiosis
 diploid: Q('Any cell with two chromosome sets is called a diploid cell (2n).', '7-14'),
 haploid: Q('Gametes (sperm and egg cells) contain a single chromosome set and are called haploid cells (n).', '7-14'),
 mitosis: Q('In these somatic cells, a  nucleus divides by mitosis into two daughter nuclei, which have the same number of chromosomes and the same genes as the parent cell.', '7-14'),
 mitfor: Q('Multicellular organisms have diploid somatic (body) cells that divide by mitosis for growth and development as well as for tissue renewal or repair.', '7-14'),
 meiosis: Q('This type of cell division results in four daughter nuclei with unique combinations of genes and half the number of chromosomes (haploid gametes or spores) compared to the beginning diploid germ cell.', '7-14'),
 germ: Q('nuclei of certain diploid germ cells in the ovary or testis (or sporangium in plants) go through two sets of divisions to form haploid cells', '7-14')
};
// a side card with the manual's own sentences
M7.card = function (t, qs, more) { return '<section class="card"><h2>' + t + '</h2>' + qs.map(Mastery.quote).join('') + (more || '') + '</section>'; };
// one item with a model of models7.js: M7.model('ladder', 'm1', 'Build it', { x: '...' }, { options of the model })
M7.model = function (kind, id, lead, more, opts) {
 var it = { id: id, type: 'model', lead: lead, wide: true, sheet: false, make: function (box, saved, b) { return Model7.kinds[kind](box, saved, function (s) { b.S().v[id] = JSON.parse(JSON.stringify(s)); b.save(); }, opts || {}, b); } }, k;
 for (k in more) it[k] = more[k]; return it;
};
// "Which step can I not explain yet?" list: [['name', step number on this page, or an address]]. The answer gives one way back
M7.yet = function (id, list, lead) {
 return { id: id, type: 'model', show: true, sheet: false, play: function () {}, lead: lead || 'Be honest with yourself', q: 'Which step can you <b>not</b> explain yet?', make: function (box, saved, b) {
  var at = saved && typeof saved.at === 'number' ? saved.at : -1;
  function draw() {
   var g = list[at]; box.innerHTML = '<div class="row chips">' + list.map(function (x, i) { return '<button type="button" data-y="' + i + '" aria-pressed="' + (i === at) + '">' + x[0] + '</button>'; }).join('') + '<button type="button" data-y="99" aria-pressed="' + (at === 99) + '">I can explain all of them</button></div>' +
    (g ? '<p class="msg" role="status">Good to know. Look at it once more, then come back.</p><div class="row">' + (typeof g[1] === 'number' ? '<button type="button" data-back7="' + g[1] + '">Go back to: ' + g[0] + '</button>' : '<a class="btn" href="' + g[1] + '">Open the Pre-Lab: ' + g[0] + '</a>') + '</div>' : at === 99 ? '<p class="msg ok" role="status">Then tell it to a partner, without looking.</p>' : '');
  }
  box.addEventListener('click', function (e) {
   var y = e.target.closest('[data-y]'), g = e.target.closest('[data-back7]');
   if (g) { window.__mastery.go(+g.getAttribute('data-back7') - 1); return; }
   if (y) { at = +y.getAttribute('data-y'); draw(); if (b && b.S && b.S()) { b.S().v[id] = { at: at }; b.save(); } box.querySelector('[data-y="' + at + '"]').focus({ preventScroll: true }); }
  });
  draw(); return { data: function () { return { at: at }; }, check: function () { return { ok: true }; } };
 } };
};
// a clock inside an act item; Model7.clocks (step.mount) starts it
M7.clock = function (id, sec, name) { return '<div class="row m7-tm" data-clock="' + id + '" data-sec="' + sec + '"><button type="button" class="m7-go">Start the clock: ' + name + '</button><b class="m7-clock" role="timer"></b></div>'; };
// pictures. To swap one: replace the file, or the line here
var C = 'Campbell Biology, Figure ';
M7.pic = {
 nuc: { src: '../images/nucleotide-u.jpg', w: 900, h: 950, max: 520, alt: 'A strand of nucleotides, and one nucleotide enlarged. No labels.', credit: C + '5.23' },
 nucL: { src: '../images/nucleotide-l.jpg', w: 900, h: 950, max: 520, alt: 'The same picture with labels: 5 prime end, 3 prime end, sugar-phosphate backbone, phosphate group, sugar, nitrogenous base.', credit: C + '5.23' },
 bases: { src: '../images/bases-u.jpg', w: 837, h: 1066, max: 440, alt: 'Five nitrogenous bases without names: three with a single ring, two with a double ring.', credit: C + '5.23' },
 basesL: { src: '../images/bases-l.jpg', w: 837, h: 1066, max: 440, alt: 'Pyrimidines: cytosine, thymine, uracil. Purines: adenine, guanine.', credit: C + '5.23' },
 dna: { src: '../images/dna-u.jpg', w: 600, h: 874, max: 400, alt: 'A DNA double helix, and a part of it enlarged. No labels.', credit: C + '5.24' },
 dnaL: { src: '../images/dna-l.jpg', w: 600, h: 874, max: 400, alt: 'The same double helix with labels: sugar-phosphate backbones, hydrogen bonds, base pairs A with T and G with C, 5 prime and 3 prime ends.', credit: C + '5.24' },
 gene: { src: '../images/gene-to-protein-u.jpg', w: 900, h: 1005, max: 500, alt: 'A cell with its nucleus, a DNA double helix, a red strand leaving the nucleus, and a brown structure in the cytoplasm that makes a chain of beads. No labels.', credit: C + '5.22' },
 geneL: { src: '../images/gene-to-protein-l.jpg', w: 900, h: 1005, max: 500, alt: 'The same picture with labels: DNA, mRNA, nucleus, cytoplasm, ribosome, amino acids, polypeptide.', credit: C + '5.22' },
 pairs: { src: '../images/pairs-u.jpg', w: 1000, h: 369, max: 640, alt: 'Two base pairs drawn as structures. Dotted lines join the two bases of each pair.', credit: C + '16.8' },
 pairsL: { src: '../images/pairs-l.jpg', w: 1000, h: 369, max: 640, alt: 'The same picture with labels: adenine with thymine, two dotted lines; guanine with cytosine, three dotted lines.', credit: C + '16.8' },
 fork: { src: '../images/fork-u.jpg', w: 1000, h: 553, max: 620, alt: 'A piece of DNA opened in the middle. New strands, drawn as light arrows, grow inside the opening: some long, some in short pieces.', credit: C + '16.15' },
 forkL: { src: '../images/fork-l.jpg', w: 1000, h: 553, max: 620, alt: 'The same picture with labels: origin of replication, primer, leading strand, lagging strand, overall directions of replication.', credit: C + '16.15' },
 packA: { src: '../images/pack-a-u.jpg', w: 1000, h: 555, max: 640, alt: 'A blue double helix winds around purple balls and coils into a thick fiber. No labels.', credit: C + '16.22' },
 packAL: { src: '../images/pack-a-l.jpg', w: 1000, h: 555, max: 640, alt: 'The same picture with labels: DNA double helix 2 nm, histones, histone tail, H1, nucleosome 10 nm.', credit: C + '16.22' },
 packB: { src: '../images/pack-b-u.jpg', w: 1000, h: 690, max: 640, alt: 'A thick purple fiber forms loops and ends in an X-shaped structure. No labels.', credit: C + '16.22' },
 packBL: { src: '../images/pack-b-l.jpg', w: 1000, h: 690, max: 640, alt: 'The same picture with labels: 30-nm fiber, looped domain, scaffold, 300-nm fiber, chromatid 700 nm, replicated chromosome 1,400 nm.', credit: C + '16.22' },
 tem: { src: '../images/beads-tem-u.jpg', w: 733, h: 193, max: 560, alt: 'Electron microscope photo: a thin line with dark round dots at even distances.', credit: C + '16.22' },
 chrom: { src: '../images/chromosomes-cell-u.jpg', w: 440, h: 415, max: 440, alt: 'A cell with six duplicated chromosomes, three red and three blue. No labels.', credit: C + '13.4' },
 chromL: { src: '../images/chromosomes-l.jpg', w: 1000, h: 626, max: 560, alt: 'The same picture with labels: maternal set red, paternal set blue, sister chromatids, centromere, pair of homologous chromosomes.', credit: C + '13.4' },
 nondis: { src: '../images/nondis-u.jpg', w: 1000, h: 740, max: 560, alt: 'Two cells go through two divisions and make four gametes each. A yellow star shows where a mistake happens: on the left in the first division, on the right in the second.', credit: C + '15.13' },
 nondisL: { src: '../images/nondis-l.jpg', w: 1000, h: 974, max: 560, alt: 'The same picture with labels. Left: n+1, n+1, n-1, n-1. Right: n+1, n-1, n, n.', credit: C + '15.13' },
 sickle: { src: '../images/sickle-u.jpg', w: 1000, h: 749, max: 560, alt: 'Left: a round red blood cell, DNA, mRNA and three amino acids. Right: the same for a curved red blood cell, with one dark place in each row.', credit: C + '17.26' },
 sickleL: { src: '../images/sickle-l.jpg', w: 1000, h: 749, max: 560, alt: 'The same picture with labels: normal CTC, GAG, Glu; sickle cell CAC, GUG, Val.', credit: C + '17.26' },
 code: { src: '../images/code-l.jpg', w: 955, h: 1080, max: 560, alt: 'The table of the genetic code: first mRNA base on the left, second on top, third on the right.', credit: C + '17.6' },
 silent: { src: '../images/silent-l.jpg', w: 1000, h: 604, max: 620, alt: 'A silent substitution: one base pair is changed, and the protein is the same.', credit: C + '17.27' },
 karyo: { src: '../images/karyo-l.jpg', w: 743, h: 855, max: 440, alt: 'A finished karyotype: 22 numbered pairs, and one X and one Y.', credit: C + '13.3' },
 karyoLab: { src: '../images/karyo-lab-l.jpg', w: 800, h: 544, max: 520, alt: 'A person at a microscope. The screen shows many colored chromosomes lying in no order.', credit: C + '13.3' }
};
})();

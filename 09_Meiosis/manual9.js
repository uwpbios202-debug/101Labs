/* Lab 9: every lab manual sentence the pages show, with its page. .claude-tools/labs610/check-quotes89.mjs checks each one word for word.
 * Load after mastery.js. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var Q = Mastery.Q;
window.M9 = {
 // I. Asexual versus sexual, 9-1
 single: Q('In asexual reproduction, a single individual is the sole parent.', '9-1'),
 clone: Q('The offspring develops by mitosis and is, therefore, a genetic clone of this parent.', '9-1'),
 sexual: Q('In sexual reproduction, the offspring is genetically different from either of the two parents who supplied the gametes (sperm and egg).', '9-1'),
 products: Q('The products of meiosis are gametes in animals and spores in plants.', '9-1'),
 sporesgrow: Q('The plant spores will develop into gametophytes that will then produce gametes by mitosis.', '9-1'),
 unique: Q('The products of meiosis contribute to genetic variability among the offspring by generating unique combinations of genes.', '9-1'),
 bulbs: Q('Plants commonly use both types of reproduction, for example, bulbs and tubers are asexual structures, while seeds are the result of sexual reproduction.', '9-1'),
 budding: Q('Many invertebrate animals can reproduce asexually by fission or by budding, however, vertebrate animals cannot.', '9-1'),
 hydra: Q('The <i>Hydra</i>, a relative of the jellyfish, commonly reproduces by budding.', '9-1'),
 bud: Q('The cells of the bud are derived from mitosis, therefore, this offspring is a clone of the parent', '9-1'),
 hydraslide: Q('Locate the demonstration microscope with a slide of a  <i>Hydra</i> budding and sketch below.', '9-1'),
 vertebrate: Q('Vertebrate animals, including humans, only reproduce sexually.', '9-1'),
 lifecycle: Q('A sexual life cycle is the generation-to-generation sequence of stages from conception to the production of its own offspring.', '9-1'),
 timing: Q('Although the alternation of meiosis and fertilization is common to all organisms that reproduce sexually, the timing of these two events varies, depending on the species.', '9-1'),
 human: Q('The human life cycle is a typical animal example.', '9-1'),
 onlyhaploid: Q('Gametes are the only haploid cells.', '9-1'),
 nofurther: Q('Meiosis occurs to produce the gametes, which do NOT undergo any further cell division prior to fertilization.', '9-1'),
 zygote: Q('The diploid zygote divides by mitosis to produce a diploid multicellular organism.', '9-1'),
 alternation: Q('A second type of life cycle occurs in plants; it is called alternation of generations.', '9-1'),
 bothstages: Q('This life cycle includes both diploid and haploid multicellular stages.', '9-1'),
 spores: Q('Meiosis in plants produces haploid cells called spores.', '9-1'),
 unlike: Q('Unlike a gamete, the spore divides mitotically to form a multicellular haploid gametophyte generation.', '9-1'),
 gametophyte: Q('The gametophyte then produces gametes by mitosis.', '9-1'),
 // II. Life cycles, 9-2
 drawanimal: Q('Draw a typical animal sexual life cycle below:', '9-2'),
 drawplant: Q('Draw a typical plant sexual life cycle below (alternation of generations):', '9-2'),
 allterms: Q('Include all of the following terms in your sketch (they are not in correct order):', '9-2'),
 notsame: Q('The haploid cells that result directly from meiosis are not functionally the same in plants and animals.', '9-2'),
 twogen: Q('The life cycles of all plants (NOT animals) alternate between two generations of distinct multicellular organisms (alternation of generations).', '9-2'),
 sporophyte: Q('diploid multicellular organism (sporophyte)', '9-2'),
 gametophyte2: Q('haploid multicellular organism (gametophyte)', '9-2'),
 // III. Meiosis, 9-3 and 9-4
 understand: Q('In order to appreciate how sexual reproduction results in offspring that have unique combinations of genes inherited from two parents, you need to understand how meiosis contributes to genetic variation.', '9-3'),
 lengthy: Q('The cell division process called meiosis is lengthy and complicated.', '9-3'),
 days: Q('It may require days instead of the minutes or hours required for mitosis to occur.', '9-3'),
 fourcells: Q('Meiosis involves two series of divisions; it begins with one diploid cell and ends with four haploid cells.', '9-3'),
 terms: Q('You will need to become familiar with terms like homologous chromosomes, synapsis, tetrads, chiasmata, and crossing over.', '9-3'),
 assign: Q('Assign a specific stage of interphase or meiosis including a I or II (e.g. anaphase I) to each of the following descriptive statements.', '9-3'),
 s1: Q('One cell divides to form two daughters containing three replicated chromosomes.', '9-3'),
 s2: Q('Each of two cells contain six single chromosomes moving toward each pole.', '9-3'),
 s3: Q('DNA replication occurs.', '9-3'),
 s4: Q('Homologous chromosome pairs are aligned at the equator with their homologues oriented toward opposite poles.', '9-3'),
 s5: Q('Synapsis and crossing over occurs and homologue pairs are held together by chiasmata.', '9-3'),
 s6: Q('Each of two cells divides to form daughters each containing three single chromosomes.', '9-3'),
 s7: Q('One cell contains six replicated chromosomes being pulled to opposite poles of the cell.', '9-3'),
 s8: Q('Each of two cells has three replicated chromosomes aligned at the equator.', '9-3'),
 profound: Q('Sexual reproduction has profound evolutionary significance because it rapidly produces new combinations of genes.', '9-4'),
 twoevents: Q('Two events of meiosis that contribute to genetic variation are: 1) crossing over and 2) independent assortment of chromosomes.', '9-4'),
 fert: Q('In addition to crossing over and independent assortment that occur during meiosis, random fertilization also adds to genetic variation.', '9-4'),
 fertq: Q('Explain what is meant by random fertilization in humans (include number of possible diploid combinations from one set of parents).', '9-4'),
 gamhap: Q('Gametes are haploid.', '9-4'),
 // IV. Testis, 9-5
 gonads: Q('The reproductive organs or gonads (ovaries and testes) are the only organs where meiosis occurs.', '9-5'),
 names: Q('in the ovary, it is called oogenesis, and in the testis, it is called spermatogenesis.', '9-5'),
 foursperm: Q('in male spermatogenesis, each diploid germ cell that goes through meiosis produces four functional sperm cells; in female oogenesis, each diploid germ cell results in just one functional ovum (egg) and three small polar bodies.', '9-5'),
 bothhap: Q('In both cases, however, the gametes (sperm and egg) are haploid cells.', '9-5'),
 testis: Q('Find the slide of a section from a testis.', '9-5'),
 t10: Q('Examine this slide with the 10X lens and note the large circular or oval seminiferous tubules (most are cut in cross section).', '9-5'),
 t40: Q('Choose one of these tubules to examine with the 40X lens.', '9-5'),
 wall: Q('Look closely at the wall of the tubule as well as the inside space.', '9-5'),
 wallcells: Q('The cells seen in the wall are in various stages of meiosis.', '9-5'),
 leydig: Q('Also note the clusters of Leydig cells located completely separate from and between the tubules.', '9-5'),
 testosterone: Q('These cells do not produce sperm; their function is the secretion of the hormone testosterone into the blood.', '9-5'),
 tsketch: Q('Make a sketch of this section of the testis below.', '9-5'),
 // Anther, 9-6
 anther: Q('The specific male flower part where meiosis occurs in called the anther; the specific female flower part is like in animals called the ovary.', '9-6'),
 plantspores: Q('There is a significant difference in the name of the haploid cells that result from plant meiosis; the cells are called spores (female megaspores and male microspores).', '9-6'),
 notgametes: Q('These cells are haploid but they are NOT called gametes at this stage in the reproductive cycle.', '9-6'),
 pollen: Q('These spores grow mitotically into gametophytes (like pollen) which then eventually form plant gametes.', '9-6'),
 atray: Q('Find the slide tray of anther, c.s. slides and view at the lowest magnification.', '9-6'),
 five: Q('Each slide has five or six anthers that are surrounding a central ovary.', '9-6'),
 oneanther: Q('You are only interested in sketching one entire anther.', '9-6'),
 fourcomp: Q('Each anther has four compartments that are filled with cells undergoing meiosis.', '9-6'),
 micros: Q('These cells will eventually form haploid microspores which grow into pollen grains and are eventually released when the anther breaks open.', '9-6'),
 mostpro: Q('Most of the cells seen here are in Prophase I.', '9-6'),
 twosk: Q('You will make two sketches; the first will be of an entire anther with the 4X lens while the second will be a sketch with the 40X lens of the cells within a compartment of the anther undergoing meiosis.', '9-6'),
 a4: Q('Sketch of an entire anther, c.s.', '9-6'),
 a10: Q('Sketch one of the internal compartments', '9-6'),
 a40: Q('Sketch several cells in Prophase I', '9-6'),
 flower: Q('Locate the flower model and identify the anthers and the ovary of the flower; these specific plant organs are where meiosis occurs to form spores (microspores and megaspores).', '9-6'),
 flowersk: Q('A sketch of this model is optional yet you are responsible for knowing these two flower parts.', '9-6'),
 // V. Beads, 9-7 to 9-9
 groups: Q('Now you will work in small groups using these same materials to illustrate the stages of meiosis (both sets of divisions); each group will be tested orally by the instructor later in this lab period.', '9-7'),
 quiz: Q('This quiz grade cannot be dropped.', '9-7'),
 strands: Q('Do NOT disconnect the bead strands.', '9-7'),
 gene: Q('The length of each bead color must remain consistent between homologous chromosomes since a common gene (e.g. eye color) is distinguished by its bead length.', '9-7'),
 alleles: Q('Alleles are alternate forms of a gene, for example, one allele for eye color may code for brown eyes while another may code for green eyes.', '9-7'),
 onegene: Q('only one gene for each homologous pair of chromosomes has two different alleles (represented by two different colors yet the same bead length)', '9-7'),
 simple: Q('For simplicity, these chromosomes contain three or four total genes whereas real chromosomes contain hundreds or thousands of genes.', '9-7'),
 papers: Q('round pieces of filter paper - various cell sizes', '9-7'),
 nucleus: Q('a “nucleus” with a membrane and chromatin', '9-7'),
 rods: Q('colored rods – centrioles and attached strings - spindle fibers', '9-7'),
 eight: Q('eight single strands of beads - two pairs of homologous chromosomes & replicates', '9-7'),
 yellow: Q('yellow centromeres - paternal chromosomes', '9-7'),
 blue: Q('blue centromeres - maternal chromosomes', '9-7'),
 four: Q('The example animal cell you will be studying here has a diploid number of four chromosomes (which consists of two pairs of homologous chromosomes).', '9-7'),
 inter: Q('The subphases of interphase are the same whether the cell is preparing for meiosis or mitosis.', '9-7'),
 g1: Q('Start by setting the cell up in G1 and continue through S and G2', '9-7'),
 discuss: Q('Next you should discuss what is occurring during each stage of the two divisions of meiosis while also using the materials to demonstrate what is occurring.', '9-7'),
 synapsis: Q('Synapsis occurs in this first stage of meiosis yet it does not occur in prophase of mitosis.', '9-7'),
 nonsister: Q('What does it mean to say that crossing over occurs between non-sister chromatids?', '9-8'),
 showcross: Q('have the instructor show you how to demonstrate crossing over with the bead strands', '9-8'),
 mendel: Q('Be able to demonstrate Mendel’s Law of Independent Assortment with the chromosomes during metaphase I.', '9-8'),
 strictly: Q('Strictly speaking, the law applies only to genes (allele pairs) located on different chromosomes – that is, on chromosomes that are not homologous.', '9-8'),
 checkins: Q('Check with the instructor to make sure that you understand this concept.', '9-8'),
 orient: Q('During independent assortment of chromosomes, each homologous pair may orient with either its maternal or paternal homolog closer to a given pole.', '9-8'),
 pause: Q('The length of time between Meiosis I and Meiosis II varies between species.', '9-9'),
 m2set: Q('Prophase II through Telophase II: set-up the cell in each of these stages', '9-9'),
 // VI. Nondisjunction, 9-10 and 9-11
 error: Q('Alterations of chromosome number result when there is an error in regard to how the meiotic spindle distributes chromosomes to daughter cells.', '9-10'),
 nondis: Q('When the members of a pair of homologous chromosomes do not move apart properly during meiosis I or when sister chromatids fail to separate during meiosis II, it is called nondisjunction.', '9-10'),
 some: Q('In these cases, some of the gametes may receive two of the same type of chromosome while other gametes may not receive any copy of that chromosome.', '9-10'),
 n1: Q('Start with a cell (2n=4) in metaphase I which has two different pairs of homologous chromosomes.', '9-10'),
 n1b: Q('Out of the two pairs, only one pair of chromosomes does not separate properly (nondisjunction) during anaphase I.', '9-10'),
 n1c: Q('Because what occurs in meiosis I also affects meiosis II, your sketch should include the stages through telophase II.', '9-10'),
 n1d: Q('Indicate the chromosome number of each of the four gametes that are formed, for example, “n+1".', '9-10'),
 n2: Q('Start with two normal cells (from an original cell of 2n=4) in metaphase II.', '9-11'),
 n2b: Q('Assume that nondisjunction occurs in only one pair of chromosomes of only one of  these cells; the other cell’s chromosomes divide normally in anaphase II.', '9-11'),
 n2c: Q('Show how the gametes are affected in telophase II by indicating the chromosome number of each of the four gametes as you did on the previous page.', '9-11'),
 down: Q('Explain how nondisjunction could result in a person that has Down Syndrome (provide details including which chromosome pair is involved)', '9-11'),
 // microscope rules of Lab 1, and Exercise 7 and 8
 four4: Q('Make sure that the 4X objective (the scanning objective) is clicked into place before trying to mount the slide on the mechanical stage.', '1-17'),
 center: Q('Using the 10X lens, center the object in the field-of-view and make sure the object is in focus.', '1-18'),
 nocoarse: Q('Remember that the coarse focus adjustment should NOT be moved when using the 40X lens because this lens is long and may crack or break the slide.', '1-18'),
 diploid: Q('Any cell with two chromosome sets is called a diploid cell (2n).', '7-14'),
 haploid: Q('Gametes (sperm and egg cells) contain a single chromosome set and are called haploid cells (n).', '7-14'),
 four7: Q('This type of cell division results in four daughter nuclei with unique combinations of genes and half the number of chromosomes (haploid gametes or spores) compared to the beginning diploid germ cell.', '7-14'),
 same7: Q('In these somatic cells, a nucleus divides by mitosis into two daughter nuclei, which have the same number of chromosomes and the same genes as the parent cell.', '7-14'),
 replaced: Q('Cells that die in your body are replaced by mitotic cell division - the M phase of the cell cycle.', '8-1'),
 replicated: Q('a replicated chromosome consists of two identical sister chromatids', '8-3'),
 somatic: Q('Somatic cells are capable of mitosis but not meiosis.', '8-10')
};
/* ---- Pictures: textbook figures (Campbell) and photos of real slides. Nothing is drawn by us (Stephen, 12/25/2026). ---- */
// the eight stops of meiosis in one picture; numbers 6 to 8 stand between the two cells
var AT = [[8, 6], [21, 4], [42, 9], [62, 3], [85, 2], [36.5, 62], [62, 62], [88, 63]];
function at(i) { return { x: AT[i][0], y: AT[i][1] }; }
var STOPS = { src: '../images/meiosis_stops.jpg', w: 1402, h: 1190, alt: 'Meiosis from one cell to four. Top row: interphase and meiosis I. Below: meiosis II in both cells', credit: 'Campbell Biology, Figures 13.10 and 13.8. Blue: from the father. Red: from the mother' };
// one picture of a stage or a slide: [file, w, h, credit, max]
var B13 = 'Campbell Biology, Figure 13.', PICS = {
  metaphase: ['cell_mitosis_meta', 538, 538, B13 + '10', 280], anaphase: ['cell_mitosis_ana', 455, 490, 'Campbell Biology, Figure 12.7', 280], metaphase1: ['cell_meta1', 320, 320, B13 + '8', 280], anaphase1: ['cell_ana1', 335, 365, B13 + '8', 280], metaphase2: ['cell_meta2', 290, 795, B13 + '8', 170], prophase1: ['cell_pro1', 488, 488, B13 + '8', 300],
  fail: ['nondis_fail', 484, 484, 'Campbell Biology, Figure 15.13', 300], uneven: ['nondis_uneven', 752, 352, 'Campbell Biology, Figure 15.13', 420], gametes: ['nondis_gametes', 824, 216, 'Campbell Biology, Figure 15.13', 460],
  testis10: ['testis_photo', 1157, 868, 'Photo of a testis slide', 480], anther4: ['anther_photo', 1139, 854, 'Photo of an anther slide', 460], anther10: ['anther_compartment', 670, 620, 'Photo of an anther slide', 340] };
function pic(name, alt, max) { var p = PICS[name]; return { src: '../images/' + p[0] + '.jpg', w: p[1], h: p[2], alt: alt, credit: p[3], max: max || p[4] }; }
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
// a textbook picture from images/
var SIZE = { assort: [900, 526], crossing: [543, 800], cycle_animal: [753, 760], cycle_animal_labeled: [753, 760], cycle_plant: [748, 820], cycle_plant_labeled: [748, 820], flower: [700, 578], flower_labeled: [700, 578], hydra: [395, 640], karyotype21: [676, 700], meiosis1: [1000, 361], meiosis2: [1000, 593], nondis1_labeled: [370, 560], nondis2_labeled: [376, 560], synapsis: [640, 239], tubule_wall: [320, 500], versus: [900, 481] };
function fig(file, no, alt, max) { var z = SIZE[file] || []; return { w: z[0], h: z[1], src: '../images/' + file + '.jpg', alt: alt, credit: 'Campbell Biology, Figure ' + no, max: max || 300 }; }
function side(list) { return '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">' + list.join('') + '</div>'; }
// several quotes of one manual page as one checklist in one box, with one source line
function quoteList(qs) { return '<div class="quote"><ul style="margin:0;padding-left:22px">' + qs.map(function (q) { return '<li>“' + q.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '”</li>'; }).join('') + '</ul><small>Lab manual p. ' + qs[0].p + '</small></div>'; }
// Mastery.quote shows tags as letters; the genus name in a quote stays italic
if (window.Mastery && Mastery.quote) { var plainQuote = Mastery.quote; Mastery.quote = function (m) { return plainQuote(m).replace(/&lt;(\/?i)&gt;/g, '<$1>'); }; }
window.D9 = { quoteList: quoteList, at: at, stops: STOPS, pic: pic, fig: fig, side: side, show: show, choose: choose, tapper: tapper };
})();

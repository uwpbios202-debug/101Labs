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
/* ---- Drawings: D9. Stand-ins until we have photos of our own slides. The small helpers are the same as in manual8.js. ---- */
var INK = '#3a1a5e', SP = '#8a6a1c', P = '#7a3fa0', M = '#1d7a80', YEL = '#ffd21f', BLU = '#2f6fe0';
function rnd(seed) { var s = seed; return function () { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % 10000 / 10000; }; }
function f(n) { return Math.round(n * 10) / 10; }
function line(x1, y1, x2, y2, c, w, more) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (more || '') + '/>'; }
function path(d, c, w, more) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>'; }
function threads(cx, cy, r, n, seed, c, w) {
  var R = rnd(seed), h = '', i, k, a, d, p; function pt() { a = R() * 6.283; d = Math.sqrt(R()) * (r - 6); return f(cx + Math.cos(a) * d) + ' ' + f(cy + Math.sin(a) * d); }
  for (i = 0; i < n; i++) { p = 'M' + pt(); for (k = 0; k < 2; k++) p += ' Q' + pt() + ' ' + pt(); h += path(p, c, w); } return h;
}
function spindle(cx, py, qy, spread, n, c) { var h = '', i, x; for (i = 0; i < n; i++) { x = cx + (i / (n - 1) * 2 - 1) * spread; h += path('M' + cx + ' ' + py + ' Q' + f(x) + ' ' + f(py + (qy - py) * .2) + ' ' + f(x) + ' ' + f((py + qy) / 2) + ' Q' + f(x) + ' ' + f(qy - (qy - py) * .2) + ' ' + cx + ' ' + qy, c, 1.1, ' opacity=".85"'); } return h; }
// a centrosome: a pair of centrioles with short microtubules around it
function svg(inner, w, h, title) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (w || 240) + ' ' + (h || 200) + '" role="img" aria-label="' + (title || 'Drawing of a cell') + '" font-family="Open Sans, Segoe UI, sans-serif">' + inner + '</svg>'; }
function put(inner, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + inner + '</g>'; }
// the whole cell cycle, read left to right, two rows/* Tap every label that belongs. right = must be tapped, maybe = either way is fine. Used as a 'model' item. */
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

// one lying chromatid, L long; swap = its right tip came from the homolog
function bar(x, y, L, c, swap, dot) { var h = line(x - L / 2, y, x + L / 2, y, c, 7); if (swap) h += line(x + L * .22, y, x + L / 2, y, swap, 7); return h + (dot === null ? '' : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="5" fill="' + (dot || YEL) + '" stroke="#000" stroke-width="1"/>'); }
// a replicated chromosome; swap marks one chromatid only (up = the upper one)
function dup(x, y, L, c, o) { o = o || {}; return bar(x, y - 4.5, L, c, o.swap && o.up ? o.swap : '', null) + bar(x, y + 4.5, L, c, o.swap && !o.up ? o.swap : '', null) + '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="5" ry="8" fill="' + (c === P ? YEL : BLU) + '" stroke="#000" stroke-width="1"/>'; }
function one(x, y, L, c, swap) { return bar(x, y, L, c, swap, c === P ? YEL : BLU); }
function ring(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff3dc" stroke="#9a6a1f" stroke-width="3"/>'; }
function poles(cx, a, b, s) { return spindle(cx, a, b, s, 5, SP) + [a, b].map(function (y) { return '<circle cx="' + cx + '" cy="' + y + '" r="5" fill="#e08a3c" stroke="#000"/>'; }).join(''); }
// one cell with 2n = 4 on its way through meiosis. Purple with a yellow centromere = from the father, green with a blue one = from the mother
function cell(st) {
  var A = 78, B = 46, h = '';
  if (st === 'inter') return ring(120, 100, 100, 88) + '<ellipse cx="120" cy="100" rx="76" ry="62" fill="#efe6fb" stroke="' + INK + '" stroke-width="2.5"/>' + dup(118, 64, A, P) + dup(122, 137, A, M) + dup(158, 100, B, P) + dup(78, 100, B, M);
  if (st === 'pro1') return ring(120, 100, 100, 88) + '<ellipse cx="120" cy="100" rx="80" ry="68" fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="7 9"/>' + dup(110, 72, A, P, { swap: M }) + dup(110, 91, A, M, { swap: P, up: true }) + dup(135, 122, B, M) + dup(135, 141, B, P);
  if (st === 'meta1') return ring(120, 100, 100, 88) + poles(120, 20, 180, 66) + dup(82, 90.5, A, P, { swap: M }) + dup(82, 109.5, A, M, { swap: P, up: true }) + dup(166, 90.5, B, M) + dup(166, 109.5, B, P);
  if (st === 'ana1') return ring(120, 100, 100, 88) + poles(120, 20, 180, 66) + dup(88, 56, A, P, { swap: M }) + dup(160, 56, B, M) + dup(88, 144, A, M, { swap: P, up: true }) + dup(160, 144, B, P);
  if (st === 'telo1') return ring(120, 53, 84, 45) + ring(120, 147, 84, 45) + dup(92, 53, A, P, { swap: M }) + dup(164, 53, B, M) + dup(92, 147, A, M, { swap: P, up: true }) + dup(164, 147, B, P);
  function two(fn) { return fn(54, P, M, M) + fn(164, M, P, P); }
  if (st === 'meta2') return two(function (x, c, sw, sh) { return ring(x, 100, 52, 80) + poles(x, 28, 172, 32) + dup(x - 16, 100, 46, c, { swap: sw, up: c === M }) + dup(x + 28, 100, 28, sh); });
  if (st === 'ana2') return two(function (x, c, sw, sh) { var u = c === M ? [sw, ''] : ['', sw]; return ring(x, 100, 52, 80) + poles(x, 28, 172, 32) + one(x - 16, 62, 46, c, u[0]) + one(x + 28, 62, 28, sh) + one(x - 16, 138, 46, c, u[1]) + one(x + 28, 138, 28, sh); });
  return two(function (x, c, sw, sh) { var u = c === M ? [sw, ''] : ['', sw]; return ring(x, 52, 51, 42) + ring(x, 148, 51, 42) + one(x - 16, 52, 46, c, u[0]) + one(x + 28, 52, 28, sh) + one(x - 16, 148, 46, c, u[1]) + one(x + 28, 148, 28, sh); });
}
// the whole process: 8 pictures in 2 rows of 4, read left to right
var ROW = ['inter', 'pro1', 'meta1', 'ana1', 'telo1', 'meta2', 'ana2', 'four'];
// above each cell there is room for its number, so that it never covers the cell
var TOP = 84;
function cycle() {
  var h = '', i; for (i = 0; i < 8; i++) h += put(cell(ROW[i]), (i % 4) * 250, i < 4 ? TOP : 2 * TOP + 200);
  for (i = 0; i < 8; i++) if (i % 4 < 3) { var x = (i % 4) * 250 + 226, y = (i < 4 ? TOP : 2 * TOP + 200) + 100; h += line(x, y, x + 24, y, '#000', 3) + path('M' + (x + 17) + ' ' + (y - 7) + ' L' + (x + 25) + ' ' + y + ' L' + (x + 17) + ' ' + (y + 7), '#000', 3); }
  return svg(h, 990, 2 * TOP + 400, 'One cell becomes four cells in eight pictures, two rows, read left to right');
}
function at(i) { return { x: Math.round(((i % 4) * 250 + 120) / 9.9), y: Math.round(((i < 4 ? 0 : TOP + 200) + 42) / (2 * TOP + 400) * 1000) / 10 }; }
function spermcell(x, y, a, k) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ') scale(' + (k || 1) + ')">' + path('M3 0 Q12 -5 20 0 T36 0', '#6d4a8f', 1.3) + '<ellipse rx="4" ry="2.4" fill="' + INK + '"/></g>'; }
function field(inner, w) { return svg('<defs><clipPath id="fv"><circle cx="150" cy="150" r="145"/></clipPath></defs><g clip-path="url(#fv)"><rect width="300" height="300" fill="#fdf3f7"/>' + inner + '</g><circle cx="150" cy="150" r="146" fill="none" stroke="#000" stroke-width="4"/>', 300, 300, w); }
function leydig(x, y, k, seed) { var R = rnd(seed), h = '', i; for (i = 0; i < 6; i++) { var a = i * 1.05, r = (i ? 11 : 0) * k; h += '<circle cx="' + f(x + Math.cos(a) * r) + '" cy="' + f(y + Math.sin(a) * r) + '" r="' + f(6.5 * k) + '" fill="#f3a8a0" stroke="#a5463c" stroke-width="1"/><circle cx="' + f(x + Math.cos(a) * r + R() * 2) + '" cy="' + f(y + Math.sin(a) * r) + '" r="' + f(2.6 * k) + '" fill="' + INK + '"/>'; } return h; }
function tubule(cx, cy, r, seed) {
  var R = rnd(seed), h = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + f(r * .92) + '" fill="#ecd3ea" stroke="#8e4b86" stroke-width="2.5"/><circle cx="' + cx + '" cy="' + cy + '" r="' + f(r * .36) + '" fill="#fffafc"/>', k, i, n, a;
  [[.88, 3], [.72, 3], [.57, 2.4], [.45, 1.8]].forEach(function (q) { n = Math.floor(6.28 * r * q[0] / (q[1] * 3)); for (i = 0; i < n; i++) { a = i / n * 6.283 + R() * .1; h += '<circle cx="' + f(cx + Math.cos(a) * r * q[0]) + '" cy="' + f(cy + Math.sin(a) * r * q[0] * .92) + '" r="' + q[1] + '" fill="' + INK + '" opacity=".85"/>'; } });
  for (i = 0; i < 12; i++) { a = i / 12 * 6.283; h += path('M' + f(cx + Math.cos(a) * r * .38) + ' ' + f(cy + Math.sin(a) * r * .36) + ' Q' + f(cx + Math.cos(a + .4) * r * .22) + ' ' + f(cy + Math.sin(a + .4) * r * .2) + ' ' + f(cx + Math.cos(a + .2) * r * .08) + ' ' + f(cy + Math.sin(a + .2) * r * .08), '#6d4a8f', 1.1); }
  return h;
}
function testis10() { return field(tubule(88, 92, 62, 3) + tubule(222, 84, 58, 5) + tubule(150, 214, 64, 7) + tubule(20, 214, 50, 9) + tubule(284, 210, 52, 11) + leydig(154, 125, 1, 2) + leydig(82, 176, .9, 4) + leydig(218, 160, .9, 6), 'Testis at 10X'); }
function testis40() {
  var cx = 150, cy = 330, h = '<circle cx="150" cy="330" r="250" fill="#ecd3ea" stroke="#8e4b86" stroke-width="5"/><circle cx="150" cy="330" r="112" fill="#fffafc"/>', R = rnd(21), i, a;
  function rowOf(r, s, step, fill, look) { for (a = 3.5; a < 5.95; a += step) { var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; h += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + s + '" fill="' + fill + '" stroke="#8e4b86"/>' + (look ? threads(x, y, s * .8, 5, Math.round(a * 100), INK, 1.8) : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(s * .55) + '" fill="' + INK + '"/>'); } }
  rowOf(232, 12, .115, '#f7e6f5'); rowOf(200, 16, .17, '#f7e6f5', true); rowOf(168, 12, .155, '#fbf0fa'); rowOf(143, 8, .125, '#fbf0fa');
  for (i = 0; i < 15; i++) { a = 3.65 + i * .15; h += spermcell(cx + Math.cos(a) * (118 - R() * 8), cy + Math.sin(a) * (118 - R() * 8), a * 57.3 + 180, 1.15); }
  return field(h + leydig(30, 82, 2, 3) + leydig(262, 74, 2, 8), 'The wall of one tubule at 40X');
}
// anther, cross section: four compartments
var LOBE = [[92, 96], [208, 96], [92, 204], [208, 204]];
function pros(x, y, r, seed, big) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="#fbeeda" stroke="#a2602a" stroke-width="' + (big ? 2.5 : 1) + '"/>' + (big ? threads(x, y, r * .72, 7, seed, INK, 3.4) : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * .55) + '" fill="' + INK + '"/>'); }
function pack(cx, cy, r, s, seed) { var R = rnd(seed), h = '', y, x, o = 0; for (y = -r; y <= r; y += s * 1.9) { o = o ? 0 : s * 1.08; for (x = -r + o; x <= r; x += s * 2.16) if (x * x + y * y < (r - s) * (r - s)) h += pros(cx + x + R() * 2, cy + y + R() * 2, s, Math.round(seed + x * 7 + y * 13 + 900), s > 16); } return h; }
function anther4() {
  var h = '<rect x="118" y="70" width="64" height="160" rx="26" fill="#d9e8b8" stroke="#5b7a2a" stroke-width="2"/>'; LOBE.forEach(function (p, i) { h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="54" ry="50" fill="#c9dd9e" stroke="#5b7a2a" stroke-width="3"/><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="42" ry="38" fill="#fffaf0" stroke="#a2602a" stroke-width="1.5"/>' + pack(p[0], p[1], 40, 5, i + 3); });
  return field(h + '<circle cx="150" cy="150" r="13" fill="#e8c27a" stroke="#5b7a2a" stroke-width="2"/>', 'One anther, cross section, at 4X');
}
function anther10() { return field('<ellipse cx="150" cy="150" rx="140" ry="132" fill="#c9dd9e" stroke="#5b7a2a" stroke-width="4"/><ellipse cx="150" cy="150" rx="126" ry="118" fill="none" stroke="#5b7a2a" stroke-width="2" stroke-dasharray="14 4"/><ellipse cx="150" cy="150" rx="112" ry="104" fill="#fffaf0" stroke="#a2602a" stroke-width="3"/>' + pack(150, 150, 106, 11, 5), 'One compartment at 10X'); }
function anther40() { return field('<rect width="300" height="300" fill="#fffaf0"/>' + [[92, 88], [196, 74], [60, 186], [156, 170], [248, 164], [114, 262], [214, 254]].map(function (p, i) { return pros(p[0], p[1], 46, 31 + i * 17, true); }).join(''), 'Cells in prophase I at 40X'); }
function pic(name, alt, max) { return { svg: { testis10: testis10, testis40: testis40, anther4: anther4, anther10: anther10, anther40: anther40, cycle: cycle }[name](), alt: alt, credit: 'Drawing', max: max || 420 }; }
// several quotes of one manual page as one checklist in one box, with one source line
function quoteList(qs) { return '<div class="quote"><ul style="margin:0;padding-left:22px">' + qs.map(function (q) { return '<li>“' + q.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '”</li>'; }).join('') + '</ul><small>Lab manual p. ' + qs[0].p + '</small></div>'; }
// Mastery.quote shows tags as letters; the genus name in a quote stays italic
if (window.Mastery && Mastery.quote) { var plainQuote = Mastery.quote; Mastery.quote = function (m) { return plainQuote(m).replace(/&lt;(\/?i)&gt;/g, '<$1>'); }; }
window.D9 = { quoteList: quoteList, cell: function (st, max) { return { svg: svg(cell(st), 240, 200, 'A cell in meiosis'), alt: 'A cell in meiosis', credit: 'Drawing', max: max || 280 }; }, cycle: cycle, at: at, pic: pic, fig: fig, side: side, show: show, choose: choose, tapper: tapper };
})();

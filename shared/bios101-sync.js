/* BIOS101: lab work follows the student. Backend: supabase/bios101-work.sql.
 * A lab page keeps saving on the device as before. This script copies the saved names to the account and back.
 * Use, in <head>, before the page's own scripts (names = what the page keeps in localStorage):
 *   <script src="/101Labs/shared/bios101-sync.js" data-work="lab1.runSheet"></script>
 * A page with a sign-out button needs it too, without data-work: then it never blocks or reloads the page.
 * Rules:
 *   Signed out, server down, or function missing: the page works as it always did.
 *   Newer work in the account: it is put in place and the page reloads once, before the student types.
 *   Different work in both places: the student is asked. Nothing is overwritten silently.
 *   Practice history (bios101.mastery.*) is a list of checks: both lists are joined, so there is nothing to ask.
 *   The device's work is marked with whose it is. When someone else (or nobody) is signed in, it is put away
 *   under its owner's mark: not shown, not uploaded, and back when the owner signs in again.
 *   Work typed signed out has no owner. The next person to sign in is asked once: "Is this work yours?" Nothing of it is
 *   sent before the answer. "No" puts it away under "unowned": never shown, sent or asked about again, and not deleted.
 *   The same page in two tabs: a tab whose work was changed by the other one may not save its old copy over it. It opens again with
 *   the newest work when the student comes back to it.
 *   Sign-out: save, then remove. If saving fails, nothing is removed and the student stays signed in.
 */
(function () {
  'use strict';
  if (window.BIOS101Sync) return;
  var me = document.currentScript;
  var page = ((me && me.getAttribute('data-work')) || '').split(/\s+/).filter(Boolean);

  // Every name that can be saved to the account, and what the student calls it. A new page adds its name here.
  var NAMES = {
    'lab1.opening.v1': 'Lab 1 Who Remembers?',
    'lab1.week6.v1': 'Lab 1 Week 6 Exam',
    'lab1.spacing.v1': 'Lab 1 When To Study Again',
    'lab1.plan.v1': 'Lab 1 Study Plan',
    'lab1.runSheet': 'Run Sheet',
    'lab1.retrieval.v1': 'Lab 1 Retrieval',
    'lab1.cellSizes.v1': 'Lab 1 Cell Sizes', 'lab1.mindMirror.v1': 'Lab 1 MindMirror',
    'lab1.study.v1': 'Lab 1 studying',
    'lab1.hydraSketch.v1': 'Hydra sketches',
    'bios101.studyPlan.v1': 'My Study Plan',
    'nu.explain.v1': 'My explanations',
    'nu.proof.v1': 'What I can do',
    'nu.review.v1': 'My next visits',
    'noetuni.map.v1': 'My 4-year map',
    'lab1.stepsDone': 'Lab 1 checkmarks',
    'bios101.fieldDiameter.v1': 'Field Diameter',
    'anabaenaSizingLab': 'Anabaena Size',
    'cheekCellSizingLab': 'Cheek Cell Size',
    'bios101.tableCoverslip.v1': 'Table and Coverslip',
    'uwp_metric_train_tracks': 'Table and Coverslip (first version)',
    'bio101_assessment_v1': 'Lab 1 Post-Lab',
    'uwp_lab1_metacognition': 'Metacognition log',
    'metacognitionDiscoveryLab': 'Metacognition Discovery Lab',
    'bios101-find1-best': 'Find the 1, best time',
    'bios101-find1-best-p2': 'Find the 1 Part 2, best time',
    'bios101.mcatStyle.v1': 'MCAT-style scores',
    'bios101.prefixCheck.v1': 'Prefix check and my sentence',
    'lab1.oilVideo.v1': 'Oil Immersion questions',
    'bios101.metricPath': 'Metric Conversion checkmarks',
    'bios101.onPaper.v1': 'On Paper count',
    'bios101.scienceTerms.v1': 'Science Terms',
    'bios101.pseudoscience.v1': 'Pseudoscience',
    'bios101.scienceDetective.v1': 'Science Detective',
    'bios101.case-astrology.v1': 'Astrology',
    'bios101.case-emily.v1': 'Emily Rosa',
    'bios101.case-crystals.v1': 'Crystal Healing',
    'lab2.stepsDone': 'Lab 2 checkmarks',
    'lab2.selfCheck': 'Lab 2 self-check',
    'lab2.cellDetective.v1': 'Cell Detective',
    'euk_postlab_v2': 'Lab 2 In-Lab Quiz',
    'cellRowChallenge': 'Cell Row Challenge',
    'cellCompareChallenge': 'Animal vs Plant Compare',
    'lab1.teach.v1': 'Lab 1 Teach me something',
    'lab2.teach.v1': 'Lab 2 Teach me something',
    'lab3.teach.v1': 'Lab 3 Teach me something',
    'lab4.teach.v1': 'Lab 4 Teach me something',
    'lab5.teach.v1': 'Lab 5 Teach me something',
    'lab6.teach.v1': 'Lab 6 Teach me something',
    'lab7.teach.v1': 'Lab 7 Teach me something',
    'lab8.teach.v1': 'Lab 8 Teach me something',
    'lab9.teach.v1': 'Lab 9 Teach me something',
    'lab10.teach.v1': 'Lab 10 Teach me something',
    'lab2.eukPath.v1': 'Eukaryotic Cells, Step 6',
    'lab2.eukCompare.v1': 'Eukaryotic Cells, Step 7',
    'lab2.eukRecall.v1': 'Eukaryotic Cells, Step 8',
    'lab2.eukRQR.v1': 'Eukaryotic Cells, Step 5 questions',
    'lab2.opening.v1': 'Lab 2 No Legs?',
    'lab3.opening.v1': 'Lab 3 Eat Wood?',
    'lab2.introVideo.v1': 'Intro Video questions',
    'bios101.review.v1': 'Daily Review',
    'nu.slide.anabaena.v1': 'My photo of Anabaena',
    'nu.slide.cheek.v1': 'My photo of cheek cells',
    'lab2.cellsize.v1': 'Cell Size',
    'lab2.plastids.v1': 'Plastids',
    'lab2.cilia.v1': 'Cilia',
    'lab2.flagella.v1': 'Flagella',
    'lab2.pseudopodia.v1': 'Pseudopodia',
    'lab2.onion.v1': 'Onion Cells',
    'lab2.carrot.v1': 'Carrot Cells',
    'lab2.leaf.v1': 'Leaf Cells',
    'lab2.euglena.v1': 'Euglena',
    'lab2.sperm.v1': 'Sperm',
    'lab2.paramecium.v1': 'Paramecium',
    'lab2.stentor.v1': 'Stentor',
    'lab2.cpce.v1': 'Ciliated Epithelium',
    'lab2.neutrophil.v1': 'Neutrophil',
    'lab2.amoeba.v1': 'Amoeba',
    'lab2.study.v1': 'Lab 2 studying',
    'lab3.stepsDone': 'Lab 3 step checkmarks',
    'carbs_lab_tracker_v2': 'Lab 3 goals',
    'lab3.water.v1': 'Water',
    'lab3.prelab.v1': 'Lab 3 Pre-Lab',
    'lab3.drawing.v1': 'Lab 3 molecule drawing',
    'lab3.glucose.v1': 'Glucose',
    'lab3.fructose.v1': 'Fructose',
    'lab3.sucrose.v1': 'Sucrose',
    'lab3.maltose.v1': 'Maltose',
    'lab3.iodine.v1': 'Iodine Test',
    'lab3.sunflower.v1': 'Sunflower Stem',
    'lab3.pear.v1': 'Pear Tissue',
    'lab3.postlab.v1': 'Lab 3 Post-Lab',
    'lab3.questions.v1': 'Lab 3 Questions',
    'lab3.study.v1': 'Lab 3 studying',
    'proteins_ch4_goals_tracker': 'Lab 4 checkmarks',
    'lab4.stepsDone': 'Lab 4 step checkmarks',
    'lipids_ch5_goals_tracker': 'Lab 5 checkmarks',
    'lab5.stepsDone': 'Lab 5 step checkmarks',
    'lab5.ditki.v1': 'DITKI: cell membrane drawing notes',
    'lab5.adipose.v1': 'Adipose Tissue',
    'lab5.readFirst.v1': 'Lab 5 Read First',
    'lab5.words.v1': 'Lab 5 Words to Know',
    'lab5.equation.v1': 'The Solution Equation',
    'lab5.membraneVideo.v1': 'Cell Membrane video questions',
    'lab5.diffusionVideo.v1': 'Diffusion video questions',
    'lab5.osmosisVideo.v1': 'Osmosis video questions',
    'lab5.boundariesVideo.v1': 'Cell Boundaries video questions',
    'lab5.solutionsVideo.v1': 'Solutions video questions',
    'lab5.diffusion2Video.v1': 'Diffusion and Osmosis video, more questions',
    'lab5.dialysis.v1': 'Osmosis and Dialysis',
    'lab5.comparison.v1': 'Diffusion, Osmosis or Dialysis',
    'lab5.cells.v1': 'Start the Cells',
    'lab5.fat.v1': 'Build a Fat',
    'lab5.glycerol.v1': 'Glycerol',
    'lab5.fattyAcids.v1': 'Fatty Acids',
    'lab5.fatModel.v1': 'Fat',
    'lab5.phospholipid.v1': 'Phospholipid',
    'lab5.membrane.v1': 'Lipid Bilayer',
    'lab5.egg.v1': 'Egg',
    'lab5.dye.v1': 'Purple Dye',
    'lab5.starch.v1': 'Starch Bags',
    'lab5.potato.v1': 'Potato',
    'lab5.onion.v1': 'Red Onion',
    'lab5.cellsEnd.v1': 'Finish the Cells',
    'lab5.waterBalance.v1': 'Water Balance',
    'lab5.questions.v1': 'Lab 5 Questions',
    'lab5.study.v1': 'Lab 5 studying',
    'photosynthesis_ch6_goals_tracker': 'Lab 6 checkmarks',
    'lab6.stepsDone': 'Lab 6 step checkmarks',
    'lab6.readFirst.v1': 'Lab 6 Pigments',
    'lab6.paperStrip.v1': 'Lab 6 Pre-Lab Chromatography',
    'lab6.words.v1': 'Lab 6 Words',
    'lab6.opening.v1': 'Lab 6 Make Sugar?',
    'lab6.leaf.v1': 'Lab 6 The Leaf',
    'lab6.focal.v1': 'Lab 6 The Equation',
    'lab6.journeys.v1': 'Lab 6 Journeys',
    'lab6.chromatography.v1': 'Lab 6 Chromatography',
    'lab6.bands.v1': 'Lab 6 Pigment Bands',
    'lab6.leafColor.v1': 'Lab 6 Leaf Color',
    'lab6.spectrophotometer.v1': 'Lab 6 Spectrophotometer',
    'lab6.absorption.v1': 'Lab 6 Absorption Graph',
    'lab6.leafModel.v1': 'Lab 6 Leaf Model',
    'lab6.lily.v1': 'Lab 6 Lily Leaf',
    'lab6.rebuild.v1': 'Lab 6 Rebuild It',
    'lab6.newCase.v1': 'Lab 6 New Case',
    'lab6.questions.v1': 'Lab 6 Questions',
    'lab6.study.v1': 'Lab 6 studying',
    'mitosis_ch8_tracker': 'Lab 7 checkmarks',
    'lab7.stepsDone': 'Lab 7 step checkmarks',
    'lab7.dna.v1': 'Lab 7 DNA to Chromosome',
    'lab7.copyDna.v1': 'Lab 7 How DNA Is Copied',
    'lab7.readFirst.v1': 'Lab 7 Read and Answer',
    'lab7.words.v1': 'Lab 7 Words',
    'lab7.focal.v1': 'Lab 7 Gene to Protein',
    'lab7.journeys.v1': 'Lab 7 Journeys',
    'lab7.makeKaryotype.v1': 'Lab 7 Make a Karyotype',
    'lab7.patients.v1': 'Lab 7 Patients',
    'lab7.buildDna.v1': 'Lab 7 Build DNA',
    'lab7.replication.v1': 'Lab 7 Copy DNA',
    'lab7.protein.v1': 'Lab 7 Make a Protein',
    'lab7.mutation.v1': 'Lab 7 Point Mutation',
    'lab7.chromatin.v1': 'Lab 7 Chromatin',
    'lab7.spinach.v1': 'Lab 7 Spinach DNA',
    'lab7.dnaLength.v1': 'Lab 7 DNA Length',
    'lab7.karyotypes.v1': 'Lab 7 Karyotypes',
    'lab7.nondisjunction.v1': 'Lab 7 Nondisjunction',
    'lab7.divide.v1': 'Lab 7 Mitosis or Meiosis',
    'lab7.rebuild.v1': 'Lab 7 Rebuild It',
    'lab7.newCase.v1': 'Lab 7 New Case',
    'lab7.questions.v1': 'Lab 7 Questions',
    'lab7.study.v1': 'Lab 7 studying',
    'lab7.dnaNames.v1': 'DNA Names',
    'mitosis_ch8_goals_tracker': 'Lab 8 checkmarks',
    'lab8.stepsDone': 'Lab 8 step checkmarks',
    'lab8.cell.v1': 'Lab 8 The Dividing Cell',
    'lab8.readFirst.v1': 'Lab 8 Read and Answer',
    'lab8.words.v1': 'Lab 8 Words',
    'lab8.focal.v1': 'Lab 8 One Cell to Two',
    'lab8.journeys.v1': 'Lab 8 Journeys',
    'lab8.cellCycle.v1': 'Lab 8 Cell Cycle',
    'lab8.beads.v1': 'Lab 8 Bead Model',
    'lab8.onion.v1': 'Lab 8 Onion Root Tip',
    'lab8.whitefish.v1': 'Lab 8 Whitefish',
    'lab8.ascaris.v1': 'Lab 8 Ascaris',
    'lab8.squash.v1': 'Lab 8 Root Tip Squash',
    'lab8.rebuild.v1': 'Lab 8 Rebuild It',
    'lab8.newCase.v1': 'Lab 8 New Case',
    'lab8.questions.v1': 'Lab 8 Questions',
    'lab8.study.v1': 'Lab 8 studying',
    'lab8.cycLingo.v1': 'DNA Names',
    'meiosis_ch9_tracker': 'Lab 9 checkmarks',
    'lab9.stepsDone': 'Lab 9 step checkmarks',
    'lab9.meiosis.v1': 'Lab 9 Meiosis',
    'lab9.readFirst.v1': 'Lab 9 Read and Answer',
    'lab9.words.v1': 'Lab 9 Words',
    'lab9.focal.v1': 'Lab 9 One Cell to Four',
    'lab9.journeys.v1': 'Lab 9 Journeys',
    'lab9.hydra.v1': 'Lab 9 Hydra',
    'lab9.lifeCycles.v1': 'Lab 9 Life Cycles',
    'lab9.stages.v1': 'Lab 9 Meiosis Stages',
    'lab9.variation.v1': 'Lab 9 Variation',
    'lab9.testis.v1': 'Lab 9 Testis',
    'lab9.anther.v1': 'Lab 9 Anther',
    'lab9.beads.v1': 'Lab 9 Bead Model',
    'lab9.nondisjunction.v1': 'Lab 9 Nondisjunction',
    'lab9.compare.v1': 'Lab 9 Mitosis or Meiosis',
    'lab9.rebuild.v1': 'Lab 9 Rebuild It',
    'lab9.newCase.v1': 'Lab 9 New Case',
    'lab9.questions.v1': 'Lab 9 Questions',
    'lab9.study.v1': 'Lab 9 studying',
    'genetics_ch10_tracker': 'Lab 10 checkmarks',
    'lab10.stepsDone': 'Lab 10 step checkmarks',
    'lab10.genes.v1': 'Lab 10 Genes and Crosses',
    'lab10.readFirst.v1': 'Lab 10 Read and Answer',
    'lab10.words.v1': 'Lab 10 Words',
    'lab10.focal.v1': 'Lab 10 Alleles to Offspring',
    'lab10.journeys.v1': 'Lab 10 Journeys',
    'lab10.symbols.v1': 'Lab 10 Symbols',
    'lab10.monohybrid.v1': 'Lab 10 One Trait',
    'lab10.dihybrid.v1': 'Lab 10 Two Traits',
    'lab10.corn.v1': 'Lab 10 Corn',
    'lab10.snapdragon.v1': 'Lab 10 Snapdragon',
    'lab10.bloodTypes.v1': 'Lab 10 Blood Types',
    'lab10.babies.v1': 'Lab 10 Baby Mix-Up',
    'lab10.colorBlindness.v1': 'Lab 10 Color Blindness',
    'lab10.pedigrees.v1': 'Lab 10 Pedigrees',
    'lab10.beadPerson.v1': 'Lab 10 Bead Person',
    'lab10.rebuild.v1': 'Lab 10 Rebuild It',
    'lab10.newCase.v1': 'Lab 10 New Case',
    'lab10.questions.v1': 'Lab 10 Questions',
    'lab10.study.v1': 'Lab 10 studying',
    'lab10.optional.v1': 'Lab 10 extra practice',
    'lab10.gametes.v1': 'Lab 10 build the gametes',
    'lab4.peptide.v1': 'Monomer to Dimer',
    'lab4.readFirst.v1': 'Lab 4 Read First',
    'lab4.amino.v1': 'Amino Acid Structure',
    'lab4.fold.v1': 'Protein Folding',
    'lab4.enzymes.v1': 'Enzymes',
    'lab4.models.v1': 'Amino Acids',
    'lab4.dipeptide.v1': 'Dipeptide',
    'lab4.polypeptide.v1': 'Polypeptide',
    'lab4.lipase.v1': 'Lipase',
    'lab4.tongue.v1': 'Cat Tongue',
    'lab4.hemoglobin.v1': 'Hemoglobin',
    'lab4.questions.v1': 'Lab 4 Questions',
    'lab4.build.v1': 'Build a Protein',
    'lab4.study.v1': 'Lab 4 studying',
    'photosynthesis_ch6_goals_tracker': 'Lab 6 checkmarks',
    'mitosis_ch8_tracker': 'Lab 7 checkmarks',
    'meiosis_ch9_tracker': 'Lab 9 checkmarks',
    'genetics_ch10_tracker': 'Lab 10 checkmarks',
    'lipaseExperimentData': 'Lipase data',
    'bios101.words.lab2': 'EukaryLingo words',
    'bios101.words.lab3': 'CarboLingo words',
    'bios101.words.lab4': 'ProteinLingo words',
    'bios101.words.lab5': 'LipiLingo words',
    'bios101.words.lab6': 'LeafLingo words',
    'bios101.words.lab7': 'NucleoLingo words',
    'bios101.words.lab8': 'MitoLingo words',
    'bios101.words.lab9': 'MeioLingo words',
    'bios101.words.lab10': 'GeneLingo words'
  };
  var HISTORY = /^bios101\.mastery\.[A-Za-z0-9_.-]{1,60}$/;     // shared/bios101-mastery.js: the last 60 checks of one tool and level
  var RECORDS = /^nu\.(explain|proof|review)\.v1$/;              // shared/records.js: lists of records with an id. Both lists are joined
  var OLD = /^(lab[12]\.)?completed_/;                          // ticks of the first Lab pages: put away with the rest, not sent
  // Which tab or step is open is not work. On these pages a 0 at the top is not work either.
  var SKIP = { 'bios101.scienceTerms.v1': ['tab'], 'bios101.fieldDiameter.v1': ['shown', 'part'], 'lab3.iodine.v1': ['at'], 'lab3.pear.v1': ['at'], 'lab3.sunflower.v1': ['at'], 'bios101.scienceDetective.v1': ['at', 'pos'], 'lab2.cellDetective.v1': ['c'], 'lab2.introVideo.v1': ['t'], 'lab1.oilVideo.v1': ['t'],
    'lab5.membraneVideo.v1': ['t'], 'lab5.diffusionVideo.v1': ['t'], 'lab5.osmosisVideo.v1': ['t'], 'lab5.boundariesVideo.v1': ['t'], 'lab5.solutionsVideo.v1': ['t'], 'lab5.diffusion2Video.v1': ['t'],
    'bios101.case-astrology.v1': ['at', 'view'], 'bios101.case-emily.v1': ['at', 'view'], 'bios101.case-crystals.v1': ['at', 'view'] };
  var BOXES = /^(lab1\.runSheet|bios101\.fieldDiameter\.v1|[a-z]+_(ch\d+_|lab_)(goals_)?tracker(_v2)?)$/;   // false = a box not checked

  var META = 'bios101_work.', OWNER = 'bios101_work_owner', KEPT = 'bios101_work_kept.', HELD = 'bios101_work_held.', INCOMING = 'bios101_work_incoming';
  var LOAD = 'bios101_work_load', SAVE = 'bios101_work_save';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var rawSet = window.Storage && Storage.prototype.setItem, rawRemove = window.Storage && Storage.prototype.removeItem;
  function set(k, v) { if (v === null) rawRemove.call(localStorage, k); else rawSet.call(localStorage, k, v); }
  function json(s) { try { return JSON.parse(s); } catch (e) { return null; } }
  function hash(s) {
    if (s === null || s === undefined) return '-';
    var a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) + '.' + s.length;
  }
  // Nothing typed, checked or chosen yet: some pages save an empty sheet just by opening
  function empty(x, boxes, skip) {
    if (x === null || x === undefined || x === '' || (boxes && x === false)) return true;
    if (typeof x !== 'object') return false;
    return Object.keys(x).every(function (k) { return (skip && (x[k] === 0 || skip.indexOf(k) >= 0)) || empty(x[k], boxes); });
  }
  function blank(n, v) {
    if (v === null || !v.trim()) return true;
    var x; try { x = JSON.parse(v); } catch (e) { return false; }
    return empty(x, BOXES.test(n), SKIP[n]);
  }
  function whoNow() {
    var s = json(get('bios101_session'));
    return s && s.token && s.email ? hash(String(s.email).trim().toLowerCase()) : null;
  }
  // What this device knows about a name: v, h = version and content last matched with the account; at = last change here;
  // sent = saves that may have arrived without an answer; ap = changes each time the account's copy is put in place
  function meta(n) { return json(get(META + n)) || {}; }
  function setMeta(n, m) { try { set(META + n, JSON.stringify(m)); } catch (e) { /* full: the next sync compares again */ } }
  function changed(n, m) { return hash(get(n)) !== (m.h || '-'); }
  function keysLike(test) {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (test(k)) out.push(k); } } catch (e) { /* storage is off */ }
    return out;
  }
  function keptKey(w, n) { return KEPT + w + '.' + n; }
  function keptOf(n) { return (who && json(get(keptKey(who, n)))) || []; }
  function keptNames() {
    var start = keptKey(who, '');
    return keysLike(function (k) { return k.indexOf(start) === 0; }).map(function (k) { return k.slice(start.length); });
  }
  function deviceNames() { return Object.keys(NAMES).concat(keysLike(function (k) { return HISTORY.test(k) || OLD.test(k); })); }
  function histories(rows) {
    return keysLike(function (k) { return HISTORY.test(k); }).concat(keptNames(), Object.keys(rows || {}))
      .filter(function (n, i, all) { return HISTORY.test(n) && all.indexOf(n) === i; });
  }

  var who = null, seen = {}, ap = {}, paused = {}, pending = {}, incoming = null, hooked = null;
  var off = false, loaded = false, stop = false, signingOut = false, retryAt = 0, lastLoad = 0;
  var unclaimed = false, probe = null, small = null, shown = {};   // shown = what this page read when it opened

  // ---- Whose work is on this device ----
  function putAway(owner, names) {
    var put = false;
    names.forEach(function (n) {
      var v = get(n), m = meta(n);
      if (v !== null && !blank(n, v)) {
        var k = keptKey(owner, n), list = json(get(k)) || [];
        if (!list.some(function (x) { return x.value === v; })) { list.push({ value: v, meta: m }); set(k, JSON.stringify(list)); }
        if (NAMES[n]) put = true;
      }
      set(n, null); set(META + n, null);
    });
    return put;
  }
  // The study round that is running (planner.js, round-bar.js) stays on the device and has no owner: it ends when the student changes
  function dropRound() { set('bios101.studyPlan.run', null); set('bios101.studyPlan.seen', null); }
  function bringBack() {
    keptNames().forEach(function (n) {
      var k = keptKey(who, n), list = json(get(k)) || [], here = get(n);
      if (here === null || (blank(n, here) && !meta(n).v)) {
        var first = list.shift();
        if (first) { set(n, first.value); setMeta(n, first.meta || {}); }
      } else list = list.filter(function (x) { return x.value !== here; });
      set(k, list.length ? JSON.stringify(list) : null);
    });
  }
  function boot() {
    who = whoNow(); loaded = false; pending = {}; paused = {};
    var owner = get(OWNER), put = false;
    try {
      if (owner && owner !== who) {
        put = putAway(owner, deviceNames()); dropRound();
        set(OWNER, null);
      }
      release();
    } catch (e) {
      stop = true;
      if (page.length) tell('This computer is full.', 'It still holds another student\'s work, so this page is closed here. Use another computer, or tell your instructor.');
      return;
    }
    unclaimed = !!who && get(OWNER) !== who && deviceNames().some(function (n) { return !blank(n, get(n)); });
    if (unclaimed) { if (!page.length) hold(); }
    else { take(); takeIncoming(); }
    look(); shown = Object.assign({}, seen);
    if (put && !who && page.length) notice();
  }
  function take() { if (who) { try { set(OWNER, who); bringBack(); } catch (e) { /* what did not fit stays put away */ } } }
  function look() { page.forEach(function (n) { seen[n] = get(n); ap[n] = meta(n).ap; }); }

  // ---- Work typed signed out: whose is it? ----
  // A page that is not covered by the question (dashboard, sign-in, games) sets the work aside first, so it does not show.
  function hold() {
    try {
      deviceNames().forEach(function (n) {
        var v = get(n); if (blank(n, v)) return;
        set(HELD + n, JSON.stringify({ value: v, meta: meta(n) })); set(n, null); set(META + n, null);
      });
    } catch (e) { /* full: it stays where it is, and is still asked about */ }
  }
  function heldNames() { return keysLike(function (k) { return k.indexOf(HELD) === 0; }).map(function (k) { return k.slice(HELD.length); }); }
  function release() {
    heldNames().forEach(function (n) {
      var x = json(get(HELD + n)), here = get(n);
      if (x && blank(n, here)) { set(n, x.value); setMeta(n, x.meta || {}); }
      else if (x && HISTORY.test(n)) set(n, join(n, [x.value, here]));
      else if (x && RECORDS.test(n)) set(n, joinRecords([x.value, here]));
      else if (x && x.value !== here) {   // typed again since: keep both, the older one put away
        var k = keptKey('unowned', n); set(k, JSON.stringify((json(get(k)) || []).concat(x)));
      }
      set(HELD + n, null);
    });
  }
  // True when the work on this device has an owner, so it may be sent
  async function claim() {
    if (!unclaimed) return true;
    var w = who;
    function gone() { return stop || who !== w || whoNow() !== w || !unclaimed; }
    // No question while the database does not have the functions: then everything stays as it always was
    probe = Promise.race([call(LOAD, { p_names: [] }), new Promise(function (ok) { setTimeout(ok, 5000); })]).catch(function (e) {
      if (!missing(e) || gone()) return;
      turnOff(); unclaimed = false;
      try { release(); } catch (x) { /* stays set aside until the next page */ }
    });
    await probe;
    if (gone()) return false;
    var yes = await askOwner();
    if (gone()) return false;
    try { release(); if (!yes) putAway('unowned', deviceNames()); }
    catch (e) { tell('This device is full.', 'Nothing was sent to your account. Use another device, or tell your instructor.'); stop = true; return false; }
    unclaimed = false; take();
    if (page.some(function (n) { return get(n) !== shown[n] && !(blank(n, get(n)) && blank(n, shown[n])); })) { reload(); return false; }
    look();
    return true;
  }
  // The account's copy goes in before the page's own scripts run, so the page's memory can never write over it
  function takeIncoming() {
    var x = null;
    try { x = json(sessionStorage.getItem(INCOMING)); sessionStorage.removeItem(INCOMING); } catch (e) { return; }
    if (!x || x.who !== who || Date.now() - x.t > 30000) return;
    Object.keys(x.work).forEach(function (n) {
      var w = x.work[n], now = get(n), m = meta(n);
      try {
        if (hash(now) !== w.was && !blank(n, now)) {   // changed in the moment before the reload: keep that copy too, and ask
          set(keptKey(who, n), JSON.stringify(keptOf(n).concat({ value: now, meta: m })));
          place(n, w.value, w.meta);
        } else { place(n, w.value, w.meta); set(keptKey(who, n), null); }
      } catch (e) { paused[n] = 1; }
    });
  }
  function place(n, value, m) { set(n, value); m.ap = Math.random().toString(36).slice(2); setMeta(n, m); }

  // ---- Talking to the account ----
  async function call(fn, args) {
    return window.BIOS101.call(fn, args).then(function (r) {
      if (r === null || r === undefined) throw new Error('Your sign-in has ended. Please sign in again.');
      return r;
    });
  }
  function missing(e) { return !!e && e.status === 404; }   // the database does not have the functions yet
  function turnOff() { off = true; if (get(OWNER) === who) set(OWNER, null); }
  function mine() { return !stop && who && whoNow() === who && get(OWNER) === who; }
  var busy = Promise.resolve();
  function run(job) { var p = busy.then(job); busy = p.catch(function () {}); return p; }

  async function save(n, value, base, quiet) {
    var m = meta(n), h = hash(value);
    m.sent = (m.sent || []).filter(function (x) { return x !== h; }).concat(h).slice(-8); setMeta(n, m);
    var r = await call(SAVE, { p_name: n, p_value: value, p_base: base });
    if (!mine()) return;
    if (r.saved) { m = meta(n); m.v = r.version; m.h = h; delete m.sent; setMeta(n, m); }
    else if (!quiet) await settle(n, r);
  }

  // One name: this device against the account. Asks only when both hold different work.
  async function settle(n, row) {
    if (!mine()) return;
    if (HISTORY.test(n)) return settleHistory(n, row);
    if (RECORDS.test(n)) return settleRecords(n, row);
    var m = meta(n), cur = get(n), sv = typeof row.value === 'string' ? row.value : null, sh = hash(sv), v = row.version || 0;
    if (!v && m.v) { m = { at: m.at, ap: m.ap }; setMeta(n, m); }                                                  // the account lost its copy: send it again
    if (v > (m.v || 0) && (m.sent || []).indexOf(sh) >= 0) { m.v = v; m.h = sh; delete m.sent; setMeta(n, m); }    // our own save, its answer was lost
    if (v && hash(cur) === sh) { m.v = v; m.h = sh; delete m.sent; setMeta(n, m); }

    var list = [];
    if (changed(n, m) && !blank(n, cur)) list.push({ value: cur, at: m.at, v: m.v || 0, here: true });
    keptOf(n).forEach(function (k) {
      var km = k.meta || {}, h = hash(k.value);
      if (h !== km.h && h !== sh && k.value !== cur && !blank(n, k.value)) list.push({ value: k.value, at: km.at, v: km.v || 0 });
    });
    if (!list.length) {
      set(keptKey(who, n), null);
      if (v === (m.v || 0)) { if (v && changed(n, m)) await save(n, cur, v); return; }   // cleared on this device
      if (blank(n, sv) && blank(n, cur)) { m.v = v; m.h = hash(cur); setMeta(n, m); return; }
      return bring(n, cur, sv, { v: v, h: sh });
    }
    if (!blank(n, sv) && list.some(function (c) { return c.v !== v; })) list.push({ value: sv, at: row.updated_at, account: true });
    var win = list.length === 1 ? list[0] : await ask(n, list);
    if (!win) { paused[n] = 1; return; }
    if (!mine()) return;
    if (get(n) !== cur) return settle(n, row);
    if (win.account) return bring(n, cur, sv, { v: v, h: sh });
    if (!win.here) return bring(n, cur, win.value, { v: v, h: sh, at: win.at });
    set(keptKey(who, n), null);
    m = meta(n); m.v = v; m.h = sh; setMeta(n, m);
    await save(n, cur, v);
  }
  function join(n, values) {
    var copies = values.map(json).filter(Boolean), byTime = {};
    if (!copies.length) return null;
    if (/\.masteredAt$/.test(n)) return String(Math.min.apply(null, copies.map(Number).filter(Boolean)));
    copies.forEach(function (c) { if (Array.isArray(c)) c.forEach(function (x) { if (x && x.t && !byTime[x.t]) byTime[x.t] = x; }); });
    return JSON.stringify(Object.keys(byTime).map(Number).sort(function (a, b) { return a - b; }).slice(-60).map(function (t) { return byTime[t]; }));
  }
  // Practice history: join the checks from every copy (each check has its own time). The tools read it fresh, so no reload.
  async function settleHistory(n, row) {
    var sv = typeof row.value === 'string' ? row.value : null, v = row.version || 0, cur = get(n), all;
    all = join(n, [sv, cur].concat(keptOf(n).map(function (k) { return k.value; })));
    if (all === null) return;
    if (all !== cur) set(n, all);
    set(keptKey(who, n), null);
    var m = meta(n); m.v = v; m.h = hash(sv); delete m.sent; setMeta(n, m);
    if (all !== sv) await save(n, all, v);
  }
  // Records of a student (docs/records.md): every record of both copies stays. The same id in both: the one changed last
  function joinRecords(values) {
    var at = Object.create(null), out = null;
    values.map(json).forEach(function (c) {
      if (!c || !Array.isArray(c.list)) return;
      if (!out) out = Object.assign({}, c, { list: [] });
      c.list.forEach(function (r) {
        var id = r && typeof r.id === 'string' ? r.id : JSON.stringify(r);
        if (!(id in at)) { at[id] = out.list.length; out.list.push(r); }
        else if (r && r.id && String(r.changed || '') > String(out.list[at[id]].changed || '')) out.list[at[id]] = r;
      });
    });
    return out ? JSON.stringify(out) : null;
  }
  async function settleRecords(n, row) {
    var sv = typeof row.value === 'string' ? row.value : null, v = row.version || 0, cur = get(n), m = { v: v, h: hash(sv) };
    var all = joinRecords([sv, cur].concat(keptOf(n).map(function (k) { return k.value; })));
    if (all === null) return;
    if (joinRecords([cur]) !== all && page.indexOf(n) >= 0 && !loaded && !signingOut) return bring(n, cur, all, m);   // the page opens again with all of it
    if (all !== cur) { set(n, all); seen[n] = held[n] = all; }   // in the middle of a step: no reload. idea.js reads the records again each time
    set(keptKey(who, n), null);
    setMeta(n, Object.assign(meta(n), m, { sent: undefined }));
    if (all !== sv) await save(n, all, v);
  }
  // Puts another copy on this page: with a reload, or at once when signing out
  async function bring(n, cur, value, m) {
    if (!signingOut) { incoming = incoming || {}; incoming[n] = { value: value, meta: m, was: hash(cur) }; return; }
    place(n, value, m); set(keptKey(who, n), null);
    if (changed(n, m)) await save(n, value, m.v);
  }
  function reload() { stop = true; location.reload(); }
  function reloadWithIncoming() {
    var work = incoming; incoming = null;
    if (!work || !mine()) return false;
    try { sessionStorage.setItem(INCOMING, JSON.stringify({ who: who, t: Date.now(), work: work })); }
    catch (e) { Object.keys(work).forEach(function (n) { paused[n] = 1; }); return false; }
    reload(); return true;
  }
  function byName(rows) { var o = {}; (Array.isArray(rows) ? rows : []).forEach(function (r) { o[r.name] = r; }); return o; }

  function sync() {
    return run(async function () {
      if (off || !mine()) return;
      lastLoad = Date.now();
      var rows = byName(await call(LOAD, { p_names: page.concat(histories()) })), i;
      for (i = 0; i < page.length; i++) if (!paused[page[i]]) await settle(page[i], rows[page[i]] || {});
      loaded = true; retryAt = 0;
      if (reloadWithIncoming()) return;
      // Work left by pages that closed before it was sent. Anything that needs a question waits for its own page.
      var rest = Object.keys(NAMES).filter(function (n) { return page.indexOf(n) < 0; });
      for (i = 0; i < rest.length && mine(); i++) {
        var n = rest[i], m = meta(n), cur = get(n), v = (rows[n] || {}).version || 0;
        if (v === (m.v || 0) && changed(n, m) && (v || !blank(n, cur)) && !keptOf(n).length) await save(n, cur, v, true);
      }
      if (mine()) await syncHistories(rows);
    }).catch(trouble);
  }
  async function syncHistories(rows) {
    var todo = histories(rows).filter(function (n) { var m = meta(n); return changed(n, m) || keptOf(n).length || ((rows[n] || {}).version || 0) !== (m.v || 0); });
    var unseen = todo.filter(function (n) { return rows[n] && !('value' in rows[n]); });   // in the account, new to this device
    if (unseen.length) { var more = byName(await call(LOAD, { p_names: unseen })); unseen.forEach(function (n) { rows[n] = more[n] || {}; }); }
    for (var i = 0; i < todo.length; i++) await settle(todo[i], rows[todo[i]] || {});
  }
  function flush() {
    if (off || !who || stop) return;
    if (!loaded) { sync(); return; }
    run(async function () {
      for (var i = 0; i < page.length && mine(); i++) {
        var n = page[i], m = meta(n), cur = get(n);
        if (!paused[n] && m.ap === ap[n] && changed(n, m) && (m.v || !blank(n, cur))) await save(n, cur, m.v || 0);
      }
      reloadWithIncoming();
    }).catch(trouble);
  }
  function trouble(e) {
    if (missing(e)) return turnOff();
    incoming = null; retryAt = Date.now() + 15000;
    console.warn('BIOS101: work not saved to the account yet:', e && e.message);
  }

  // The browser puts typed text back into the boxes when someone presses Back, also after a sign-out.
  // Signed in, this page fills its own boxes, so the browser is told not to.
  function noRefill() {
    if (!who || !page.length) return;
    document.querySelectorAll('input:not([autocomplete=off]), textarea:not([autocomplete=off]), select:not([autocomplete=off])').forEach(function (x) { x.setAttribute('autocomplete', 'off'); });
  }

  // ---- Watching the page ----
  function note() {
    var now = Date.now();
    page.forEach(function (n) {
      var v = get(n); if (v === seen[n]) return;
      seen[n] = v;
      if (!blank(n, v)) { var m = meta(n); m.at = now; setMeta(n, m); }
      if (!pending.first) pending.first = now;
      pending.last = now;
    });
  }
  function tick() {
    if (stop) return;
    noRefill();
    if (window.BIOS101 && window.BIOS101.beforeSignOut && window.BIOS101 !== hooked) { hooked = window.BIOS101; hooked.beforeSignOut(leave); }
    if (signingOut) return;
    if (whoNow() !== who) {                    // signed in or out, here or in another tab
      if (page.length) return reload();        // this page may still show the other person's work
      boot(); if (who && !stop) start();
      return;
    }
    if (unclaimed && get(OWNER) === who) {     // the question was answered in another tab
      if (page.length) return reload();
      if (small) { small.remove(); small = null; }
      boot(); start();
      return;
    }
    if (page.some(function (n) { return meta(n).ap !== ap[n]; })) return reload();   // another tab put newer work in place
    note();
    var now = Date.now();
    if (!who || off || now < retryAt) return;
    if (!loaded) { if (retryAt) { retryAt = now + 15000; sync(); } return; }
    if (pending.last ? now - pending.last > 1200 || now - pending.first > 10000 : retryAt) { pending = {}; retryAt = 0; flush(); }
  }

  // ---- Sign-out: save everything, then take it off this device ----
  async function leave() {
    if (off || stop || !who || whoNow() !== who) return;
    if (unclaimed) {
      await probe;
      if (off) return;
      if (unclaimed) throw new Error('First answer the question on this page: is this work yours?');
    }
    signingOut = true; note(); paused = {};
    try {
      await run(async function () {
        var rows = byName(await call(LOAD, {})), names = Object.keys(NAMES).concat(histories(rows));
        for (var i = 0; i < names.length; i++) await settle(names[i], rows[names[i]] || {});
        names.forEach(function (n) {
          if (!mine()) throw new Error('Your sign-in has ended.');
          if (paused[n]) throw new Error('First choose which ' + NAMES[n] + ' to keep. Then sign out again.');
          if (keptOf(n).length || (changed(n, meta(n)) && !blank(n, get(n)))) throw new Error('Your work changed while it was being saved. Sign out again.');
        });
        names.forEach(function (n) { set(n, null); set(META + n, null); }); dropRound();
        putAway(who, keysLike(function (k) { return OLD.test(k); }));
        // the owner's mark stays, so anything an open page still writes is put away and never shown to the next person
      });
    } catch (e) {
      if (missing(e)) return turnOff();
      if (/sign-in has ended/i.test(e.message)) return;   // nothing removed: it is put away for its owner
      throw e;                                            // the sign-out page shows this reason
    } finally { signingOut = false; }
  }

  // ---- Messages ----
  var dlg = null, asking = false;
  function style() {
    if (document.getElementById('b101-css')) return;
    var st = document.createElement('style'); st.id = 'b101-css';
    st.textContent = '.b101w{box-sizing:border-box;width:min(440px,calc(100vw - 20px));max-height:calc(100vh - 20px);overflow:auto;margin:auto;padding:14px;border:0;border-top:6px solid #016836;border-radius:12px;background:#1b231e;color:#fff;font:16px/1.4 Inter,"Segoe UI",system-ui,sans-serif;text-align:left}' +
      '.b101w::backdrop{background:rgba(0,0,0,.6)}.b101w.quiet,.b101w.quiet::backdrop{opacity:0}' +
      '.b101w.solid::backdrop{background:#0f2c1e;opacity:1}.b101s{position:fixed;z-index:2147483000;left:10px;right:10px;bottom:10px;width:auto;max-width:440px;max-height:70vh;box-shadow:0 4px 24px rgba(0,0,0,.5)}' +
      '.b101w ul{max-height:30vh;overflow:auto;margin:0 0 8px;padding:0;list-style:none}.b101w li{margin:0;padding:4px 0;border-top:1px solid #3a463e;color:#fff;font-size:16px}.b101w li small{display:block;color:#d5ddd7;font-size:14px}' +
      '.b101w h2{margin:0 0 6px;padding:0;border:0;background:none;color:#FFD100;font-size:20px;line-height:1.25}.b101w p{margin:0 0 8px;color:#fff;font-size:16px}' +
      '.b101w button{box-sizing:border-box;display:block;width:100%;min-height:48px;margin:8px 0 0;padding:8px 12px;border:2px solid #5d6b62;border-radius:8px;background:#28332c;color:#fff;font:inherit;text-align:left;cursor:pointer}' +
      '.b101w button small{display:block;color:#d5ddd7;font-size:14px}.b101w button[aria-pressed=true]{border-color:#FFD100;background:#016836}' +
      '.b101w button.go{background:#FFD100;border-color:#FFD100;color:#000;font-weight:700;text-align:center}.b101w button.go:disabled{opacity:.45;cursor:default}' +
      '.b101w button.no{border-color:transparent;background:none;text-align:center;text-decoration:underline}.b101w button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '.b101n{position:fixed;z-index:2147483000;left:10px;right:10px;bottom:10px;box-sizing:border-box;max-width:560px;margin:0 auto;padding:8px 8px 8px 14px;display:flex;align-items:center;gap:8px;border-radius:10px;border:1px solid #FFD100;background:#1b231e;color:#fff;font:15px/1.35 Inter,"Segoe UI",system-ui,sans-serif}' +
      '.b101n span{flex:1}.b101n a,.b101n button{display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;color:#FFD100;background:none;border:0;font:inherit;font-weight:700;cursor:pointer}';
    document.head.appendChild(st);
  }
  function box() {
    style();
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); });
      dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.preventDefault(); });
      document.documentElement.appendChild(dlg);
    }
    dlg.className = 'b101w'; dlg.textContent = '';
    if (!dlg.open) dlg.showModal();
    return dlg;
  }
  function add(p, tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; p.appendChild(e); return e; }
  function close() { if (dlg && dlg.open) dlg.close(); }
  function tell(title, text) { var b = box(); add(b, 'h2', title); add(b, 'p', text); }
  function when(at) {
    var d = at ? new Date(at) : null;
    return d && !isNaN(d) ? 'Last changed ' + d.toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Date not known';
  }
  function askOwner() {
    var rows = {}, order = [];
    function take1(n, v, m) {
      if (blank(n, v)) return;
      var name = NAMES[n] || (HISTORY.test(n) ? 'Metric practice' : 'Lab checkmarks'), list = json(v);
      var at = HISTORY.test(n) ? (Array.isArray(list) && list.length ? list[list.length - 1].t : 0) : m.at;
      if (!(name in rows)) { rows[name] = 0; order.push(name); }
      rows[name] = Math.max(rows[name], at || 0);
    }
    deviceNames().forEach(function (n) { take1(n, get(n), meta(n)); });
    heldNames().forEach(function (n) { var x = json(get(HELD + n)); if (x) take1(n, x.value, x.meta || {}); });
    asking = true;
    return new Promise(function (done) {
      var b;
      if (page.length) { b = box(); b.classList.add('solid'); }
      else { style(); b = small = document.createElement('section'); b.className = 'b101w b101s'; b.setAttribute('aria-label', 'Is this work yours?'); document.body.appendChild(b); }
      add(b, 'h2', 'Is this work yours?').setAttribute('role', 'status');
      add(b, 'p', 'It was saved here by someone who was not signed in.');
      var ul = add(b, 'ul', ''); ul.tabIndex = 0;
      order.forEach(function (name) { add(add(ul, 'li', name), 'small', when(rows[name])); });
      function button(text, cls, yes) {
        var x = add(b, 'button', text, cls); x.type = 'button';
        x.onclick = function () { asking = false; if (small) { small.remove(); small = null; } else close(); done(yes); };
      }
      button('Yes, it is mine', 'go', true); button('No, not mine', '', false);
      add(b, 'p', 'No: you will not see it, and it will not go into your account.').style.margin = '8px 0 0';
    });
  }
  function ask(n, list) {
    asking = true;
    return new Promise(function (done) {
      var b = box(), pick = null, here = 0;
      add(b, 'h2', 'Which work do you want to keep?');
      add(b, 'p', NAMES[n] + ' is different in two places.');
      var opts = list.map(function (c) {
        var o = add(b, 'button', c.account ? 'My account' : here++ ? 'This device, older copy' : 'This device');
        add(o, 'small', when(c.at)); o.type = 'button'; o.setAttribute('aria-pressed', 'false');
        o.onclick = function () { pick = c; opts.forEach(function (x) { x.setAttribute('aria-pressed', String(x === o)); }); go.disabled = false; };
        return o;
      });
      var go = add(b, 'button', 'Keep this one', 'go'), no = add(b, 'button', 'Not now', 'no');
      add(b, 'p', 'The one you do not keep is erased.').style.margin = '8px 0 0';
      go.type = no.type = 'button'; go.disabled = true;
      function end(x) { asking = false; close(); done(x); }
      go.onclick = function () { end(pick); };
      no.onclick = function () { end(null); };
    });
  }
  function notice() {
    function show() {
      style();
      var d = document.createElement('div'); d.className = 'b101n'; d.setAttribute('role', 'status');
      add(d, 'span', 'You are signed out. Saved work on this device is put away until its owner signs in.');
      add(d, 'a', 'Sign in').href = '/101Labs/account/index.html?next=' + encodeURIComponent(location.href);
      var x = add(d, 'button', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close this message'); x.onclick = function () { d.remove(); };
      document.body.appendChild(d);
    }
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  // ---- Start ----
  // The sign-in helper: the page's own copy, or loaded once
  async function helper() {
    if (!page.length && document.readyState === 'loading') await new Promise(function (ok) { document.addEventListener('DOMContentLoaded', ok); });
    if (window.BIOS101) return;
    await new Promise(function (ok, no) {
      var sc = document.querySelector('script[src*="shared/bios101-account.js"]'), own = !sc;
      if (own) { sc = document.createElement('script'); sc.src = '/101Labs/shared/bios101-account.js?v=2'; }
      sc.addEventListener('load', ok); sc.addEventListener('error', function () { no(new Error('Could not reach the server.')); });
      if (own) document.head.appendChild(sc);
    });
  }
  // Signed in: the page waits for the account, 5 seconds at most, so nothing is typed on an old copy
  function start() {
    var waiting = page.length > 0, asked = unclaimed;
    function done() { if (waiting) { waiting = false; if (!asking && !stop) close(); } }
    function wait() {
      if (!waiting) return;
      var b = box(); b.classList.add('quiet'); if (unclaimed) b.classList.add('solid');   // work without an owner is not shown before the answer
      add(b, 'h2', 'Getting your saved work…').setAttribute('role', 'status');
      setTimeout(function () { if (waiting) b.classList.remove('quiet'); }, 400);
      if (!unclaimed) setTimeout(done, 5000);
    }
    wait();
    helper().catch(function (e) { if (!unclaimed) throw e; }).then(function () { tick(); return claim(); }).then(function (mineNow) {
      if (!mineNow) return;
      if (asked) wait();
      return sync();
    }).catch(trouble).then(done);
  }

  // ---- The same page open in two tabs ----
  // Pages keep their work in memory and save all of it at once. held = what this page last read or wrote; when the device holds
  // something else, another tab changed it: this page's save is refused, and the page opens again with the newest work.
  var held = {}, behind = false;
  function stale() { return behind || page.some(function (n) { return get(n) !== held[n]; }); }
  function renew() { if (stop || asking || signingOut || !stale()) return false; behind = true; if (!document.hidden) reload(); return true; }
  function guard() {
    page.forEach(function (n) { held[n] = get(n); });
    function own(box, k) { try { return box === window.localStorage && page.indexOf(k) >= 0; } catch (e) { return false; } }
    Storage.prototype.setItem = function (k, v) {
      k = String(k); if (!own(this, k)) return rawSet.call(this, k, v);
      if (behind || get(k) !== held[k]) { behind = true; setTimeout(renew, 0); return; }
      rawSet.call(this, k, v); held[k] = String(v);
    };
    Storage.prototype.removeItem = function (k) {
      k = String(k); if (!own(this, k)) return rawRemove.call(this, k);
      if (behind || get(k) !== held[k]) { behind = true; setTimeout(renew, 0); return; }
      rawRemove.call(this, k); held[k] = null;
    };
    window.addEventListener('focus', renew);
    window.addEventListener('pageshow', renew);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) renew(); });
    ['pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function (e) { if (renew()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); });
  }

  // For a page that only reads the work of another page (My Study Plan reads the lab checkmarks): what the account has that is newer
  // than this device. Nothing is written and nothing is asked. A name that was changed in both places is left out: this device counts.
  function peek(names) {
    return !who ? Promise.resolve({}) : helper().then(function () { return run(async function () {
      if (off || unclaimed || !mine()) return {};
      var rows = byName(await call(LOAD, { p_names: names })), out = {};
      names.forEach(function (n) { var x = rows[n], m = meta(n), here = get(n); if (x && typeof x.value === 'string' && x.version > (m.v || 0) && RECORDS.test(n)) out[n] = joinRecords([x.value, here]);
        else if (x && typeof x.value === 'string' && x.version > (m.v || 0) && (blank(n, here) || !changed(n, m))) out[n] = x.value; });
      return out;
    }); }).catch(function () { return {}; });
  }
  window.BIOS101Sync = { names: NAMES, peek: peek };
  boot();
  if (stop) return;
  if (page.length && rawSet) guard();
  tick();
  if (who) start();
  setInterval(tick, 1000);
  window.addEventListener('storage', function (e) { if (e.key === null || e.key === 'bios101_session' || e.key.indexOf(META) === 0) tick(); });
  window.addEventListener('online', function () { if (retryAt) { retryAt = 1; tick(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) tick(); });
  function sendNow() { noRefill(); if (stop) return; note(); if (pending.last) { pending = {}; flush(); } }
  window.addEventListener('pagehide', sendNow);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return sendNow();
    tick();
    if (!stop && who && !off && loaded && Date.now() - lastLoad > 20000) sync();
  });
})();

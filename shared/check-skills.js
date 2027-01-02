/* The skill the instructor watches in each lab: four taps, all four = the 2 Exercise points.
 * Used by instructor/check.html and the student dashboard. From the lab manual's own "ask the instructor" steps
 * (Lab 10 has none there). The four keys are the database's (supabase/bios101-checks.sql): change only the words. */
(function () {
  var K = ['start', 'focus', 'size', 'convert'];
  function skill(name, steps) { return { name: name, steps: steps.map(function (s, i) { return [K[i], s[0], s[1]]; }) }; }
  var scope = skill('Microscope', [['Start at 4X', 'Start at 4X.'], ['Focus', 'Focus on the specimen.'], ['Estimate', 'Estimate its size.'], ['Convert', 'Convert the size to the unit you are given.']]);
  var ALL = {
    1: scope, 2: scope, 3: scope,
    4: skill('Dipeptide model', [['Parts', 'Show the amino group, carboxyl group and R group.'], ['Bond', 'Join two amino acids by removing one water.'], ['Peptide bond', 'Point to the peptide bond.'], ['Split', 'Add the water back and name it hydrolysis.']]),
    5: skill('Fat model', [['Parts', 'Show the glycerol and the fatty acids.'], ['Saturated?', 'Tell a saturated fatty acid from an unsaturated one.'], ['Join', 'Join three fatty acids to one glycerol.'], ['Water', 'Say how many waters come out.']]),
    6: skill('Chromatogram', [['Origin, front', 'Point to the origin and the solvent front.'], ['Name bands', 'Name each pigment band.'], ['Colors', 'Give the color of each pigment.'], ['Why farthest', 'Explain why one pigment moved farthest.']]),
    7: skill('DNA replication model', [['Unzip', 'Separate the strands at the hydrogen bonds.'], ['Pair bases', 'Add new nucleotides with the right bases.'], ['5′ to 3′', 'Show the leading and the lagging strand.'], ['Half old', 'Explain why replication is semiconservative.']]),
    8: skill('Mitosis on your slide', [['Prophase', 'Find and name prophase.'], ['Metaphase', 'Find and name metaphase.'], ['Anaphase', 'Find and name anaphase.'], ['Telophase', 'Find and name telophase.']]),
    9: skill('Meiosis with beads', [['Pairs', 'Pair the homologous chromosomes.'], ['Cross over', 'Show crossing over.'], ['Meiosis I', 'Separate the homologs.'], ['Meiosis II', 'Separate the sister chromatids.']]),
    10: skill('Genetics cross', [['Key', 'Write the key for the alleles.'], ['Gametes', 'List the gametes of each parent.'], ['Punnett', 'Fill in the Punnett square.'], ['Ratios', 'Give the genotype and phenotype ratios.']])
  };
  window.BIOS101_SKILL = function (lab) { return ALL[lab] || scope; };
})();

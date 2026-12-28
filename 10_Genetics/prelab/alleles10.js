/* Pre-Lab, Genes and Crosses: "One pair apart". Campbell Biology, Figure 14.4: the two stretches of DNA of the two alleles.
 * alleles_u.jpg = colors only (the student looks for the difference), alleles_l.jpg = with the textbook's letters. Load after film.js and manual10.js. */
(function () {
'use strict';
var F = LabFilm, M = M10, U = '../images/alleles_u.jpg', L = '../images/alleles_l.jpg', W = 1402, SRC = 'Campbell 12th ed., Figure 14.4';
var CREDIT = '<p class="tiny">Campbell Biology, Figure 14.4</p>';
// where the ten base pairs stand in the figure, left to right
var AT = [330, 364, 397, 430, 463, 496, 529, 563, 596, 629], X = 23, TOP = 84, LOW = 551;
function strip(src, h, from, y) { return '<svg x="' + X + '" y="' + y + '" width="334" height="90" viewBox="312 ' + from + ' 334 90"><image href="' + src + '" width="' + W + '" height="' + h + '"/></svg>'; }
function word(y, s, size) { return '<text x="190" y="' + y + '" font-size="' + (size || 17) + '" font-weight="700" text-anchor="middle" fill="#000">' + s + '</text>'; }
function col(i) { return X + AT[i] - 312 - 15; }
function box(i, y, color, wait, cls) { return '<g class="' + (cls || 'tw') + '" style="animation-delay:' + (wait || 0) + 's"><rect x="' + col(i) + '" y="' + y + '" width="30" height="86" rx="6" fill="none" stroke="#000" stroke-width="6"/><rect x="' + col(i) + '" y="' + y + '" width="30" height="86" rx="6" fill="none" stroke="' + color + '" stroke-width="3.5"/></g>'; }
function pair(low, move) {   // the two stretches: apart, or the white one brought up under the purple one
  var w = strip(L, 735, LOW, low) + chip('DNA of the white allele', low + 108, null, 0);
  return '<rect width="380" height="380" fill="#fff"/>' + chip('DNA of the purple allele', 17, null, 1) + strip(L, 735, TOP, 32) + (move ? '<g class="go2" style="--x:0px;--y:' + move + 'px">' + w + '</g>' : w);
}
var VB = [0, 0, 380, 380];
// a label in the color of its words (his ruling, 12/27/2026): purple on purple, white on white with black text
// the same two colors on the words in a sentence: purple on purple, anything about white on white
function paint(t) { return t.replace(/no <b>purple color<\/b>|no purple color|two <b>recessive<\/b> alleles|<b>purple( color)?<\/b>|purple( allele| color)?|[Ww]hite( allele| one)?/g, function (m) { return '<span style="white-space:nowrap;border-radius:6px;padding:0 5px;border:2px solid #000;' + (/purple/.test(m) && !/^no/.test(m) ? 'background:#4b2a86;color:#fff' : 'background:#fff;color:#000') + '">' + m + '</span>'; }); }
function chip(s, y, wait, purple) { var w = s.length * 22 * .56 + 22; return (wait === null ? '<g>' : '<g class="tw" style="animation-delay:' + wait + 's">') + '<rect x="' + (190 - w / 2) + '" y="' + (y - 16.5) + '" width="' + w + '" height="33" rx="7" fill="' + (purple ? '#4b2a86' : '#fff') + '" stroke="#000" stroke-width="1.6"/><text x="190" y="' + (y + 8) + '" font-size="22" text-anchor="middle" fill="' + (purple ? '#fff' : '#000') + '">' + s + '</text></g>'; }
// the picture a question is about: two stretches of DNA with their names
function two(top, bottom, low, alt) { return '<svg viewBox="0 0 380 256" role="img" aria-label="' + alt + '" style="display:block;width:100%;max-width:340px;height:auto">' + chip(top, 17, null, /purple/.test(top)) + strip(L, 735, low[0], 30) + strip(L, 735, low[1], 126) + chip(bottom, 236, null, /purple/.test(bottom)) + '</svg>' + CREDIT; }
var BOTH = two('DNA of the purple allele', 'DNA of the white allele', [TOP, LOW], 'The DNA of the purple allele above the DNA of the white allele');
var WHITES = two('white allele, from one parent', 'white allele, from the other', [LOW, LOW], 'Two copies of the DNA of the white allele');
function frame(mv, say, more, alt) { return { vb: VB, mv: mv, say: paint(say), more: more, alt: alt }; }
var same = AT.slice(1).map(function (x, k) { return box(k + 1, 34, '#FFD100', k * .25) + box(k + 1, 144, '#FFD100', k * .25); }).join('');
var differ = box(0, 34, '#e0131b', 0, 'glow') + box(0, 144, '#e0131b', 0, 'glow');
var FILM = [
  frame(-1, 'One locus, on two homologous chromosomes. Each <b>allele</b> is a version of the DNA at that place.', pair(250), 'Two stretches of DNA, far apart, ten base pairs each'),
  frame(0, 'Put them one under the other, so that place 1 is under place 1.', pair(142, 108), 'The white allele’s DNA moves up under the purple allele’s DNA'),
  frame(1, 'Compare place by place. Places 2 to 10 are <b>the same</b>.', pair(142) + same, 'Gold boxes appear around places 2 to 10 in both'),
  frame(2, 'Place 1 is different: <b>C–G</b> in the purple allele, <b>A–T</b> in the white allele. This one change is why one allele is <b>dominant</b> and the other <b>recessive</b>.', pair(142) + differ + chip('dominant allele: C–G', 290, .3, 1) + chip('recessive allele: A–T', 340, 1, 0), 'A red box blinks around place 1 in both stretches'),
  frame(3, 'What follows: the purple allele makes <b>purple color</b>. The white allele makes <b>no purple color</b>.', pair(142) + differ + chip('purple allele: purple color', 290, .2, 1) + chip('white allele: no purple color', 340, 1, 0), 'The purple allele makes purple color. The white allele makes none'),
  frame(4, 'A plant with <b>one of each</b>: the one purple allele makes enough color, so the flower is <b>purple</b>. That is what <b>dominant</b> means. White shows only with two <b>recessive</b> alleles.', pair(142) + differ + chip('one of each → purple', 290, .2, 1) + chip('two recessive → white', 340, 1, 0), 'One of each allele gives purple. Two recessive alleles give white')];
var FIND = [{ q: 'These are the two alleles, one under the other. <b>Find the difference.</b> Tap it.', vb: [0, 0, 380, 254], alt: 'Two stretches of DNA with ten colored base pairs each', ok: 'You found it: place 1.', hint: 'Compare the colors place by place, from the left.',
  more: '<rect width="380" height="254" fill="#fff"/>' + chip('purple allele', 17, null, 1) + strip(U, 718, TOP, 32) + strip(U, 718, LOW, 128) + chip('white allele', 236, null, 0),
  hits: AT.map(function (x, i) { return [col(i) + 1, 34, 28, 182, 'place ' + (i + 1)]; }), want: [0] }];
window.ALLELES10 = { name: 'One pair apart', doneMsg: 'Next: how a parent makes gametes.', seq: [
  { id: 'al_find', type: 'model', sheet: false, lead: 'Find it yourself first', make: F.tap('al_find', FIND), btn: 'Go on', html: CREDIT, play: F.hits([0]), x: 'One place out of ten is different.' },
  { id: 'al_film', type: 'model', sheet: false, lead: 'Watch the difference', make: F.film('al_film', FILM, { moves: ['Line up', 'Same', 'Different', 'What follows', 'Which one shows'] }), btn: 'I saw all six', play: F.all, html: CREDIT, x: 'Same locus, one base pair apart.' },
  { id: 'al_how', html: BOTH, type: 'ask', sure: true, a: 0, lead: 'How different?', q: 'In this figure, how do the two alleles differ?', opts: ['one base pair of the ten shown', 'every base pair', 'they are at different loci'], x: 'A small change in the DNA makes a different allele.', quote: M.allele, hints: ['Think of the blinking box.'], draft: true, src: SRC },
  { id: 'al_dom', html: BOTH, type: 'ask', sure: true, a: 0, lead: 'What “dominant” means', q: 'The purple allele is <b>dominant</b>. What does that tell you?', opts: ['it shows even when the other allele is the white one', 'its base pair destroys the other allele', 'it is the more common allele'], x: 'Both alleles stay as they are. One working copy is enough to see purple.', quote: M.normal, hints: ['Think of the plant with one of each.'], draft: true, src: SRC },
  { id: 'al_why', html: WHITES, type: 'ask', sure: true, a: 0, lead: 'Why white?', q: 'Why are the flowers white when both alleles are the white one?', opts: ['neither allele makes purple color', 'the white allele paints the flower white', 'the chromosome is shorter'], x: 'No purple color is made, so the flower is white. One purple allele would be enough to make it purple.', hints: ['What does the white allele not make?'], draft: true, src: SRC }
] };
})();

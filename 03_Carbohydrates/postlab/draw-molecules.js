/* How to draw a molecule, one atom and one line at a time (Lab 3 Questions, manual p. 3-2 question 4). Stephen 12/23/2026.
 * Text by Stephen, 12/23 (his Speech Script): hydrogens go around the carbons, one each, and a full carbon is skipped. The same seven steps for every molecule.
 * Four molecules: C3H8 (single bonds), C2H4 (double), C2H2 (triple), CO2 (the student answers). Every beat = one spoken clip = one change in the drawing.
 * The words on the screen are the spoken words (numbers written as digits), so change them only here, then write the script again: node .claude-tools/draw-script.mjs
 * Beat: [step 1-7, words, what changes, question]. Changes: a = atom enters, b = one more line between two atoms, f = look at these atoms. Question: { o: choices, a: right one, no: hint }.
 * Clips: media/draw/<number>.mp3, numbered as in clips(). Stephen's recording, cut by 101Labs-preview/narration/draw-molecules/real.py. RECORDED = false, or a missing file: the voice of the student's own device reads the words. */
window.DrawMolecules = (function () {
'use strict';
var RECORDED = true, FOLDER = 'media/draw/';
var NEED = { H: 1, O: 2, N: 3, C: 4 }, INK = { C: ['#222', '#fff'], O: ['#1f6fdb', '#fff'], N: ['#d3222a', '#fff'], H: ['#fff', '#000'] }, NAME = { C: 'Carbon', O: 'Oxygen' };
var STEPS = ['Read', 'Place', 'Join', 'Add', 'Count', 'Fix', 'Check'];
// the rule, one atom at a time: [words, atom]. Each counted word ("One.") puts one bond on the ball; the bonds leave when the next atom comes. The kit has PEGS, not holes (Stephen)
var RULES = [
 ['Let us draw ball and stick models. Here is the only rule you need. In these molecules, every atom makes a set number of bonds.'],
 ['Pick up a hydrogen. Hydrogen makes one bond. Place it on the ball. One. Hydrogen is full.', 'H'],
 ['Pick up an oxygen. Oxygen makes two bonds. Place them on the ball. One. Two. Oxygen is full. Now look at the angle. The two bonds lean to the same side. Remember that angle. You will need it for the last molecule.', 'O'],
 ['Pick up a nitrogen. Nitrogen makes three bonds. Place them on the ball. One. Two. Three. Nitrogen is full.', 'N'],
 ['Pick up a carbon. Carbon makes four bonds. Place them on the ball. One. Two. Three. Four. Carbon is full.', 'C'],
 ['Forgot? Pick up the atom from your model kit and count the pegs. One peg is one bond. Counting bonds is the key to drawing the model from a formula.']
], R = RULES.length;
var NOW = 'Now it is your turn. The drawing is hidden. Draw it yourself, from memory, one step at a time. Then tap show me, and compare. If something is different, fix it before you go on.';
// kind: the label. Never name the double or triple bond there: the student finds it by counting (Stephen)
var MOLS = [
 { f: 'C₃H₈', kind: 'first', box: [-2.2, -2.1, 8.4, 5.8], pill: 2.55,
   atoms: [['C', 0, 0], ['C', 2, 0], ['C', 4, 0], ['H', 0, -1.5], ['H', 2, -1.5], ['H', 4, -1.5], ['H', 0, 1.5], ['H', 2, 1.5], ['H', 4, 1.5], ['H', -1.6, 0], ['H', 5.6, 0]],
   beats: [
    [1, 'First molecule. C three H eight. Read the formula. Three carbons. Eight hydrogens. That is all you get. Not one atom more, and not one atom less.', {}],
    [2, 'Carbon goes first, because carbon makes the most bonds. Carbon one enters. It needs four bonds. On your drawing it has zero.', { a: [0] }],
    [2, 'Carbon two enters. It sits to the right of carbon one.', { a: [1] }],
    [2, 'Carbon three enters. It sits to the right of carbon two. All three carbons are here, standing in a row.', { a: [2] }],
    [3, 'Now join the neighbors. Draw one line from carbon one to carbon two. One line is one bond. Carbon one now has one bond. Carbon two also has one bond.', { b: [[0, 1]] }],
    [3, 'Draw one line from carbon two to carbon three. Carbon two is in the middle, so it now has two bonds. Carbon three has one.', { b: [[1, 2]] }],
    [4, 'Now the hydrogens. Look at your kit. Every hydrogen has one peg, so it makes one bond, and only one.', {}],
    [4, 'Before you add any, count what each carbon still needs. Carbon one has one, so it needs three more. Carbon two has two, so it needs two more. Carbon three has one, so it needs three more. Write the numbers beside the carbons. Three. Two. Three.', { f: [0, 1, 2] }],
    [4, 'Here is the order. Give one hydrogen to carbon one, then one to carbon two, then one to carbon three. Then go back to carbon one and go around again. Each time you add a hydrogen, change the number beside that carbon. If a carbon is full, skip it.', { f: [0, 1, 2] }],
    [4, 'Round one. Above. Hydrogen one enters. It goes above carbon one. Draw the line. Carbon one has two. It needs two more.', { a: [3], b: [[0, 3]] }],
    [4, 'Hydrogen two enters. It goes above carbon two. Draw the line. Carbon two has three. It needs one more.', { a: [4], b: [[1, 4]] }],
    [4, 'Hydrogen three enters. It goes above carbon three. Draw the line. Carbon three has two. It needs two more.', { a: [5], b: [[2, 5]] }],
    [4, 'Round two. Below. Hydrogen four enters. It goes below carbon one. Draw the line. Carbon one has three. It needs one more.', { a: [6], b: [[0, 6]] }],
    [4, 'Hydrogen five enters. It goes below carbon two. Draw the line. Carbon two has four. It is full. Do not touch it again.', { a: [7], b: [[1, 7]] }],
    [4, 'Hydrogen six enters. It goes below carbon three. Draw the line. Carbon three has three. It needs one more.', { a: [8], b: [[2, 8]] }],
    [4, 'Round three. The ends. Hydrogen seven enters. It goes on the left side of carbon one. Draw the line. Carbon one has four. It is full. Do not touch it again.', { a: [9], b: [[0, 9]] }],
    [4, 'Next is carbon two. Carbon two is full. Skip it.', { f: [1] }],
    [4, 'Hydrogen eight enters. It goes on the right side of carbon three. Draw the line. Carbon three has four. It is full. And the hydrogens are used up. Stop.', { a: [10], b: [[2, 10]] }],
    [5, 'Now count. Never skip the count. Put your pencil on carbon one. Count the lines that touch it. One. Two. Three. Four. Good.', { f: [0] }],
    [5, 'Put your pencil on carbon two. Count the lines. One. Two. Three. Four. Good.', { f: [1] }],
    [5, 'Put your pencil on carbon three. Count the lines. One. Two. Three. Four. Good.', { f: [2] }],
    [6, 'Is any carbon short? No. So there is nothing to fix. Every line stays a single bond.', { f: [0, 1, 2] }],
    [7, 'Last check. Read the formula again. Three carbons. Eight hydrogens, and each one has one line. Every atom is full. You just drew C three H eight.', { f: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }]] },
 { f: 'C₂H₄', kind: 'second', box: [-3.2, -1.8, 8.4, 5.2], pill: 2.25,
   atoms: [['C', 0, 0], ['C', 2, 0], ['H', -1.2, -1.2], ['H', 3.2, -1.2], ['H', -1.2, 1.2], ['H', 3.2, 1.2]],
   beats: [
    [1, 'Second molecule. C two H four. Read the formula. Two carbons. Four hydrogens.', {}],
    [2, 'Carbon one enters. It needs four bonds. It has zero.', { a: [0] }],
    [2, 'Carbon two enters. It sits to the right of carbon one.', { a: [1] }],
    [3, 'Join the neighbors. Draw one line from carbon one to carbon two. Each carbon has one bond.', { b: [[0, 1]] }],
    [4, 'Now the hydrogens. First, count what each carbon still needs. Each carbon has one bond, so each one needs three more. Write the numbers beside the carbons. Three. Three.', { f: [0, 1] }],
    [4, 'You have four hydrogens. Give one to carbon one, then one to carbon two. Then go around again.', { f: [0, 1] }],
    [4, 'Round one. The upper corners. Hydrogen one enters. It goes at the upper left of carbon one. Draw the line. Carbon one has two. It needs two more.', { a: [2], b: [[0, 2]] }],
    [4, 'Hydrogen two enters. It goes at the upper right of carbon two. Draw the line. Carbon two has two. It needs two more.', { a: [3], b: [[1, 3]] }],
    [4, 'Round two. The lower corners. Hydrogen three enters. It goes at the lower left of carbon one. Draw the line. Carbon one has three. It needs one more.', { a: [4], b: [[0, 4]] }],
    [4, 'Hydrogen four enters. It goes at the lower right of carbon two. Draw the line. Carbon two has three. It needs one more.', { a: [5], b: [[1, 5]] }],
    [4, 'Stop. The hydrogens are used up. You may want to add one more. Do not. The formula says four, and you have four.', { f: [2, 3, 4, 5] }],
    [5, 'Now count. Put your pencil on carbon one. Count the lines that touch it. One. Two. Three. Carbon needs four. Carbon one is one short.', { f: [0] }],
    [5, 'Your turn. Put your pencil on carbon two and count the lines. How many more bonds does it need?', { f: [1] }, { o: ['0', '1', '2'], a: 1, no: 'Count the lines that touch Carbon 2. Carbon needs 4.' }],
    [6, 'One more. So carbon one is one short, and carbon two is one short, and they are neighbors. They fix it together. Draw a second line between them.', { b: [[0, 1]] }],
    [7, 'Check again. Put your pencil on carbon one. One. Two. Three. Four. Now carbon two. One. Two. Three. Four. Both are full.', { f: [0, 1] }],
    [7, 'Read the formula again. Two carbons. Four hydrogens. It matches. Two lines between the same two atoms is a double bond. You did not guess it. You counted, and the count told you. You just drew C two H four.', { f: [0, 1] }]] },
 { f: 'C₂H₂', kind: 'third', box: [-3.2, -1.7, 8.4, 4], pill: 1.15,
   atoms: [['C', 0, 0], ['C', 2, 0], ['H', -1.7, 0], ['H', 3.7, 0]],
   beats: [
    [1, 'Third molecule. C two H two. Read the formula. Two carbons. Two hydrogens. Only two hydrogens. Something interesting is about to happen.', {}],
    [2, 'Carbon one enters. It needs four bonds. It has zero.', { a: [0] }],
    [2, 'Carbon two enters. It sits to the right of carbon one.', { a: [1] }],
    [3, 'Join the neighbors. Draw one line from carbon one to carbon two. Each carbon has one bond.', { b: [[0, 1]] }],
    [4, 'Now the hydrogens. Each carbon has one bond, so each one needs three more. Write the numbers beside the carbons. Three. Three. But you have only two hydrogens. So there is only one round. One for carbon one, then one for carbon two.', { f: [0, 1] }],
    [4, 'Hydrogen one enters. It goes on the left side of carbon one. Draw the line. Carbon one has two. It needs two more.', { a: [2], b: [[0, 2]] }],
    [4, 'Hydrogen two enters. It goes on the right side of carbon two. Draw the line. Carbon two has two. It needs two more.', { a: [3], b: [[1, 3]] }],
    [4, 'Stop. The hydrogens are used up. The formula says two, and you have two.', { f: [2, 3] }],
    [5, 'Now count. Put your pencil on carbon one and count the lines. How many more bonds does it need?', { f: [0] }, { o: ['1', '2', '3'], a: 1, no: 'Count the lines that touch Carbon 1. Carbon needs 4.' }],
    [5, 'Two more. Now carbon two. It has two lines, so it is two short as well. Both are short, and they are neighbors. You know what to do.', { f: [0, 1] }],
    [6, 'Draw a second line between them. Count. Carbon one has three. Carbon two has three. Is that enough? No. Carbon needs four. Keep going.', { b: [[0, 1]] }],
    [6, 'Draw a third line between them. Count. Carbon one has four. Carbon two has four. Now stop.', { b: [[0, 1]] }],
    [7, 'Check again. Put your pencil on carbon one. One line goes to the hydrogen. Three lines go to carbon two. One plus three is four. Full.', { f: [0] }],
    [7, 'Put your pencil on carbon two. Three lines go to carbon one. One line goes to the hydrogen. Three plus one is four. Full.', { f: [1] }],
    [7, 'Read the formula again. Two carbons. Two hydrogens. It matches. Three lines between the same two atoms is a triple bond. You just drew C two H two. Its name is acetylene.', { f: [0, 1] }]] },
 { f: 'CO₂', kind: 'you decide', box: [-4.2, -1.1, 8.4, 3.7], pill: 1.45,
   atoms: [['C', 0, 0], ['O', -2, 0], ['O', 2, 0]],
   beats: [
    [1, 'Last molecule. C O two. This time you make the decisions. Read the formula. One carbon. Two oxygens. The small two belongs to the oxygen, not to the carbon.', {}],
    [2, 'The atom that makes the most bonds goes in the middle. Which one is it?', {}, { o: ['oxygen', 'carbon'], a: 1, no: 'Look at the rule. Oxygen makes 2 bonds. Carbon makes 4.' }],
    [2, 'Carbon. The carbon enters, and it takes the middle. It needs four bonds. It has zero.', { a: [0] }],
    [2, 'Oxygen one enters. It sits on the left side of the carbon. Turn it until both pegs lean toward the carbon. Oxygen needs two bonds.', { a: [1] }],
    [2, 'Oxygen two enters. It sits on the right side of the carbon. Turn it until both pegs lean toward the carbon. It also needs two bonds.', { a: [2] }],
    [3, 'Join the neighbors. Draw one line from the carbon to oxygen one. The carbon has one. Oxygen one has one.', { b: [[0, 1]] }],
    [3, 'Draw one line from the carbon to oxygen two. The carbon has two. Oxygen two has one.', { b: [[0, 2]] }],
    [4, 'Hydrogens. Look at the formula. There is no H. So there is nothing to add. Go straight to the count.', {}],
    [5, 'Put your pencil on the carbon and count the lines. How many more bonds does it need?', { f: [0] }, { o: ['1', '2', '3'], a: 1, no: 'Count the lines that touch the carbon. Carbon needs 4.' }],
    [5, 'Two more. Now put your pencil on one oxygen. How many more bonds does it need?', { f: [1, 2] }, { o: ['0', '1', '2'], a: 1, no: 'Count the lines that touch it. Oxygen needs 2.' }],
    [6, 'One more. So each oxygen is one short, and the carbon is two short. Remember the angle. The second peg of oxygen one already leans toward the carbon. Draw a second line from the carbon to oxygen one. Oxygen one has two. Full. The carbon has three.', { b: [[0, 1]] }],
    [6, 'Draw a second line from the carbon to oxygen two. Oxygen two has two. Full. The carbon has four. Full.', { b: [[0, 2]] }],
    [7, 'Check again. The carbon has two lines on the left and two lines on the right. That is four. Each oxygen has two. Every atom is full.', { f: [0, 1, 2] }],
    [7, 'Read the formula again. One carbon. Two oxygens. It matches. Two lines on the left is a double bond. Two lines on the right is another double bond. You just drew C O two.', { f: [0, 1, 2] }]] }
];
// every spoken clip in order: 1 to 6 = the rule, then the beats, last = now it is your turn (played after each molecule)
function clips() { var l = RULES.map(function (r) { return r[0]; }); MOLS.forEach(function (m) { m.first = l.length + 1; m.beats.forEach(function (b) { l.push(b[1]); }); }); l.push(NOW); return l; }
var CLIPS = clips();
var DIGIT = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
function shown(t) {   // the spoken words as they stand on the screen
  return t.replace(/C three H eight/g, '<b>C₃H₈</b>').replace(/C two H four/g, '<b>C₂H₄</b>').replace(/C two H two/g, '<b>C₂H₂</b>').replace(/C O two/g, '<b>CO₂</b>')
    .replace(/\b(carbon|hydrogen|oxygen) (one|two|three|four|five|six|seven|eight)\b/gi, function (x, a, n) { return '<b>' + a.charAt(0).toUpperCase() + a.slice(1).toLowerCase() + ' ' + DIGIT[n.toLowerCase()] + '</b>'; })
    .replace(/(single|double|triple) bond/g, '<b>$1 bond</b>');
}

/* ---- the voice: a recorded clip, or the voice of the device ---- */
var audio = null, turn = 0, keep = null, timer = 0;
function quiet() { turn++; clearTimeout(timer); if (audio) { audio.pause(); audio = null; } if (window.speechSynthesis) speechSynthesis.cancel(); keep = null; }
function speak(n, then) {
  quiet(); var me = turn, over = false, t = CLIPS[n - 1];
  function end() { if (me !== turn || over) return; over = true; clearTimeout(timer); timer = setTimeout(function () { if (me === turn) then(); }, 600); }
  if (RECORDED) { audio = new Audio(FOLDER + n + '.mp3'); audio.onended = end; audio.onerror = device; audio.play().catch(device); } else device();
  function device() {
    if (me !== turn || over || keep) return;
    timer = setTimeout(end, 3000 + t.length * 110);   // a device without a voice still goes on, slowly enough to read
    if (!window.speechSynthesis) return;
    var u = keep = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(function (x) { return /^en[-_]US/i.test(x.lang); });
    u.voice = v.filter(function (x) { return /natural/i.test(x.name); })[0] || v.filter(function (x) { return /google|samantha/i.test(x.name); })[0] || v[0] || null; u.lang = 'en-US'; u.rate = .95; u.onend = end;
    speechSynthesis.speak(u);
  }
}

/* ---- the drawing after beat n ---- */
function state(m, n, early) {   // early: the lines of beat n are not drawn yet (draw.html, until the voice says so)
  var on = {}, bonds = {}, fresh = { a: {}, b: {} };
  m.beats.slice(0, n + 1).forEach(function (b, i) {
    (b[2].a || []).forEach(function (k) { on[k] = 1; if (i === n) fresh.a[k] = 1; });
    if (!early || i < n) (b[2].b || []).forEach(function (p) { var k = p.join('-'); bonds[k] = (bonds[k] || 0) + 1; if (i === n) fresh.b[k] = 1; });
  });
  var has = m.atoms.map(function (a, i) { return Object.keys(bonds).reduce(function (s, k) { return s + (k.split('-').indexOf(String(i)) > -1 ? bonds[k] : 0); }, 0); });
  return { on: on, bonds: bonds, fresh: fresh, has: has, look: (m.beats[n] && m.beats[n][2].f) || [] };
}
// the angle between the two pegs of an oxygen. d = 1: they lean to the right, -1: to the left
function arc(x, y, d, r, w) { return '<path class="angle" style="stroke-width:' + w + '" d="M' + (x + d * .616 * r) + ' ' + (y - .788 * r) + ' A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + (x + d * .616 * r) + ' ' + (y + .788 * r) + '"/>'; }
// nums: how many of the numbers beside the carbons are written already (left out = all); a number = what that carbon still needs, and it goes when the carbon is full
function picture(m, n, asked, early, nums) {
  var s = state(m, n, early), h = '', no = {}, say = [];
  Object.keys(s.bonds).forEach(function (k) {
    var p = k.split('-'), a = m.atoms[p[0]], b = m.atoms[p[1]], c = s.bonds[k], dx = b[1] - a[1], dy = b[2] - a[2], l = Math.hypot(dx, dy), i;
    if (b[0] === 'O') {   // the bond leaves the oxygen along its peg, at the angle, and curves into the carbon: first the upper peg, then the lower one (Stephen, 12/24)
      var t = b[1] < 0 ? 1 : -1;
      for (i = 0; i < c; i++) { var u = i ? 1 : -1; h += '<path class="curve' + (s.fresh.b[k] && i === c - 1 ? ' new' : '') + '" d="M' + (b[1] + t * .3) + ' ' + u * .38 + ' C' + (b[1] + t * .66) + ' ' + u * .86 + ' ' + (a[1] - t * .66) + ' ' + u * .86 + ' ' + (a[1] - t * .3) + ' ' + u * .38 + '"/>'; }
      return;
    }
    for (i = 0; i < c; i++) { var o = (i - (c - 1) / 2) * .27, x = -dy / l * o, y = dx / l * o; h += '<line class="' + (s.fresh.b[k] && i === c - 1 ? 'new' : '') + '" x1="' + (a[1] + x) + '" y1="' + (a[2] + y) + '" x2="' + (b[1] + x) + '" y2="' + (b[2] + y) + '"/>'; }
  });
  var wrote = -1; m.beats.forEach(function (b, i) { if (/Write the numbers/.test(b[1])) wrote = i; });
  m.atoms.forEach(function (a, i) {      // oxygen: the pegs that are still free lean toward the carbon
    if (a[0] !== 'O' || !s.on[i]) return; var d = a[1] < 0 ? 1 : -1;
    [-1, 1].slice(s.has[i]).forEach(function (y) { h += '<line class="peg" style="stroke:#1f6fdb;stroke-width:.2" x1="' + (a[1] + d * .3) + '" y1="' + y * .38 + '" x2="' + (a[1] + d * .57) + '" y2="' + y * .73 + '"/>'; });
    h += arc(a[1], 0, d, .74, .06);
  });
  if (wrote > -1 && n >= wrote && !asked) m.atoms.forEach(function (a, i) {
    var left = NEED.C - s.has[i]; if (a[0] !== 'C' || !left || (n === wrote && nums !== undefined && i >= nums)) return;
    var x = m.atoms.length > 8 ? 1 : 0, y = m.atoms.length > 8 ? -.78 : -1.2, b = m.beats[n][2].b, now = n === wrote ? nums === undefined || i === nums - 1 : !early && b && b[0].indexOf(i) > -1;
    h += '<text class="need' + (now ? ' fresh' : '') + '" x="' + (a[1] + x) + '" y="' + (a[2] + y) + '" font-size=".72">' + left + '</text>';
  });
  m.atoms.forEach(function (a, i) {
    if (!s.on[i]) return; var r = a[0] === 'H' ? .4 : .5, full = s.has[i] === NEED[a[0]], many = m.atoms.filter(function (x) { return x[0] === a[0]; }).length > 1;
    no[a[0]] = (no[a[0]] || 0) + 1;
    h += '<g class="' + (s.fresh.a[i] ? 'in' : '') + '">' + (s.look.indexOf(i) > -1 ? '<circle class="look" cx="' + a[1] + '" cy="' + a[2] + '" r="' + (r + .17) + '"/>' : '') + '<circle cx="' + a[1] + '" cy="' + a[2] + '" r="' + r + '" fill="' + INK[a[0]][0] + '" stroke="' + (full ? '#1f9d4d' : '#222') + '" stroke-width="' + (full ? .1 : .05) + '"/><text x="' + a[1] + '" y="' + a[2] + '" font-size=".55" fill="' + INK[a[0]][1] + '">' + a[0] + '</text></g>';
    if (NAME[a[0]]) {
      say.push(NAME[a[0]] + (many ? ' ' + no[a[0]] : '') + ': ' + (asked ? '?' : s.has[i]) + ' of ' + NEED[a[0]] + ' bonds');
      h += '<g class="pill' + (full ? ' full' : '') + '"><rect x="' + (a[1] - .88) + '" y="' + (m.pill - .42) + '" width="1.76" height="1.42" rx=".2"/><text x="' + a[1] + '" y="' + (m.pill - .15) + '" font-size=".36">' + NAME[a[0]] + (many ? ' ' + no[a[0]] : '') + '</text><text x="' + a[1] + '" y="' + (m.pill + .3) + '" font-size=".44">' + (asked ? '?' : s.has[i]) + ' of ' + NEED[a[0]] + (full ? ' ✓' : '') + '</text><text x="' + a[1] + '" y="' + (m.pill + .73) + '" font-size=".34">' + (asked ? 'count it' : full ? 'full' : 'needs ' + (NEED[a[0]] - s.has[i])) + '</text></g>';
    }
  });
  return '<svg class="dm-svg" viewBox="' + m.box.join(' ') + '" role="img" aria-label="' + (say.join('. ') || 'Empty. No atom is placed yet.') + '">' + h + '</svg>';
}
/* ---- the rule: a big ball with its pegs; bonds come in and leave. on = bonds in place, fresh = the last one is new (Infinity = all come in, one after the other), gone = the atom before, leaving ---- */
// oxygen: both pegs lean to one side (104 degrees, as in the Water page), so both can point to the same carbon (Stephen)
var SPOT = { H: [[1, 0]], O: [[.616, -.788], [.616, .788]], N: [[0, -1], [.866, .5], [-.866, .5]], C: [[0, -1], [1, 0], [0, 1], [-1, 0]] };
function sticks(s, on, how) {
  return SPOT[s].map(function (d, i) { return '<line class="peg" x1="' + d[0] * .9 + '" y1="' + d[1] * .9 + '" x2="' + d[0] * 1.28 + '" y2="' + d[1] * 1.28 + '" style="stroke:#222;stroke-width:.34"/><line class="peg" x1="' + d[0] * .9 + '" y1="' + d[1] * .9 + '" x2="' + d[0] * 1.24 + '" y2="' + d[1] * 1.24 + '" style="stroke:' + INK[s][0] + ';stroke-width:.24"/>'; }).join('') +
    SPOT[s].slice(0, on).map(function (d, i) { var c = how === 'out' ? 'leave' : how === Infinity || (how && i === on - 1) ? 'come' : ''; return '<line class="stick ' + c + '" style="--x:' + d[0] * 2.4 + 'px;--y:' + d[1] * 2.4 + 'px;animation-delay:' + (how === Infinity ? .9 + i * .9 : 0) + 's" x1="' + d[0] * 1.02 + '" y1="' + d[1] * 1.02 + '" x2="' + d[0] * 2.1 + '" y2="' + d[1] * 2.1 + '"/>'; }).join('');
}
function bigBall(s, on, how, cls) { return '<g class="' + (cls || '') + '">' + sticks(s, on, how) + '<circle r="1" fill="' + INK[s][0] + '" stroke="' + (on === NEED[s] && how !== Infinity ? '#1f9d4d' : '#222') + '" stroke-width=".12"/><text font-size="1.1" fill="' + INK[s][1] + '">' + s + '</text></g>'; }
function rule(r, on, fresh, gone) {
  var s = RULES[r][1], all = ['H', 'O', 'N', 'C'];
  if (!s) return '<div class="dm-big">' + all.map(function (x) { return '<span><svg class="dm-svg" viewBox="-2.3 -2.3 4.6 4.6" role="img" aria-label="' + x + '">' + bigBall(x, r ? NEED[x] : 0) + '</svg>' + (r ? '<b>' + NEED[x] + (NEED[x] > 1 ? ' bonds' : ' bond') + '</b>' : '') + '</span>'; }).join('') + '</div>';
  var n = fresh === Infinity ? NEED[s] : on;
  return '<svg class="dm-svg dm-rulepic" viewBox="-4.6 -2.3 9.2 4.6" role="img" aria-label="' + n + ' of ' + NEED[s] + ' bonds on the ball">' + (gone ? bigBall(gone, NEED[gone], 'out', 'goes') : '') + bigBall(s, n, fresh, gone ? 'in later' : fresh === Infinity || !on ? 'in' : '') + (s === 'O' && n === 2 ? '<g class="ang' + (fresh === Infinity ? ' wait' : '') + '">' + arc(0, 0, 1, 1.62, .12) + '<text x="2.75" y="0" font-size=".62">angle</text></g>' : '') + '</svg><p class="dm-tray"><b>' + (fresh === Infinity ? NEED[s] + (NEED[s] > 1 ? ' bonds' : ' bond') : on + ' of ' + NEED[s] + (NEED[s] > 1 ? ' bonds' : ' bond') + (on === NEED[s] ? ' ✓' : '')) + '</b></p>';
}
function ball(s) { return '<i class="ball" style="background:' + INK[s][0] + ';color:' + INK[s][1] + '">' + s + '</i>'; }
function tray(m, n) { var s = state(m, n), left = m.atoms.filter(function (a, i) { return !s.on[i]; }); return '<p class="dm-tray"><b>' + (left.length ? 'Still to place:' : 'All atoms are placed.') + '</b> ' + left.map(function (a) { return ball(a[0]); }).join('') + '</p>'; }

/* ---- the lesson. o = { m: molecule, b: beat (-6 to -1 = the rule, last + 1 = draw it yourself), save(m, b), done() } ---- */
var play = false, sound = false;
function open(box, o) {
  var m = Math.min(Math.max(o.m || 0, 0), MOLS.length - 1), b = Math.min(Math.max(o.b === undefined ? -R : o.b, m ? 0 : -R), MOLS[m].beats.length), start = o.m === undefined, reveal = false, right = {};
  play = false;
  function to(mm, bb) { m = mm; b = bb; reveal = false; start = false; o.save(m, b); draw(true); }
  function next() { if (b < MOLS[m].beats.length) to(m, b + 1); else if (m < MOLS.length - 1) to(m + 1, 0); else { quiet(); play = false; o.done(); } }
  function back() { if (b > (m ? 0 : -R)) to(m, b - 1); else if (m) to(m - 1, MOLS[m - 1].beats.length); }
  function waits() { var x = MOLS[m].beats[b]; return !!(x && x[3] && !right[m + '-' + b]); }
  function voice() { if (!sound) return; var last = b === MOLS[m].beats.length; speak(b < 0 ? b + R + 1 : last ? CLIPS.length : MOLS[m].first + b, function () { if (play && !last && !waits()) next(); }); }
  function draw(talk, hint) {
    var M = MOLS[m], x = M.beats[b], last = b === M.beats.length, ask = x && x[3], step = x ? x[0] : last ? 8 : 0, h;
    h = '<div class="dm' + (start ? '' : ' run') + '"><div class="dm-top"><h2 tabindex="-1">How to draw a ball and stick model</h2><p class="dm-rule"><b>Bonds:</b> ' + ['H', 'O', 'N', 'C'].map(function (s) { return '<span>' + ball(s) + ' <b>' + NEED[s] + '</b></span>'; }).join('') + '</p><button type="button" class="soft" id="dmSkip">Skip<span> to the questions</span></button></div>' +
      '<div class="dm-mols">' + MOLS.map(function (y, i) { return '<button type="button" data-m="' + i + '"' + (i === m && !start ? ' aria-current="true"' : '') + '><b>' + y.f + '</b><small>' + y.kind + '</small></button>'; }).join('') + '</div>';
    if (start) h += '<p class="dm-say">Four molecules. One atom and one line at a time. Have a pencil and paper ready.</p><div class="dm-go"><button type="button" class="go" id="dmSound">▶ Start with sound</button><button type="button" id="dmRead">Read it myself</button></div>';
    else {
      h += '<ol class="dm-steps">' + STEPS.map(function (t, i) { return '<li class="' + (i + 1 === step ? 'now' : i + 1 < step ? 'past' : '') + '"' + (i + 1 === step ? ' aria-current="step"' : '') + '><b>' + (i + 1) + '</b><span>' + t + '</span></li>'; }).join('') + '</ol><div class="dm-two"><div class="dm-pic">' +
        (b < 0 ? rule(b + R, 0, Infinity, b + R > 0 && RULES[b + R - 1][1]) : last && !reveal ? '<div class="dm-hide"><b>' + M.f + '</b><button type="button" class="go" id="dmShow">Show me</button></div>' : picture(M, b, waits()) + (last ? '' : tray(M, b))) +
        '</div><div class="dm-words"><p class="dm-say" aria-live="polite">' + shown(b < 0 ? RULES[b + R][0] : last ? NOW : x[1]) + '</p>' +
        (ask ? '<div class="opts dm-ask">' + ask.o.map(function (t, i) { var y = right[m + '-' + b] && i === ask.a; return '<button type="button" data-a="' + i + '" class="' + (y ? 'y' : hint && hint.indexOf(i) > -1 ? 'x' : '') + '"' + (y || right[m + '-' + b] || (hint && hint.indexOf(i) > -1) ? ' disabled' : '') + '>' + (y ? '✓ ' : '') + t + '</button>'; }).join('') + '</div>' + (hint ? '<p class="msg" role="alert">Not that one. ' + ask.no + '</p>' : '') : '') +
        '</div></div><div class="dm-bar"><button type="button" id="dmBack" aria-label="Back"' + (m === 0 && b === -R ? ' disabled' : '') + '>←<span> Back</span></button><button type="button" id="dmPlay">' + (play ? '❚❚ Pause' : '▶ Play') + '</button><button type="button" id="dmAgain" aria-label="Say it again">↺<span> Again</span></button><span class="dm-no">' + (b < 0 ? 'The rule: ' + (b + R + 1) + ' of ' + R : last ? 'Your turn' : b + 1 + ' of ' + M.beats.length) + '</span><button type="button" class="go" id="dmNext"' + (waits() ? ' disabled' : '') + '>' + (last ? (m < MOLS.length - 1 ? 'Next: ' + MOLS[m + 1].f : 'Go to the questions') : 'Next →') + '</button></div>';
    }
    box.innerHTML = h + '</div>';
    function on(id, f) { var e = document.getElementById(id); if (e) e.onclick = f; }
    on('dmSkip', function () { quiet(); play = false; o.done(); });
    on('dmSound', function () { play = sound = true; to(0, -R); }); on('dmRead', function () { play = sound = false; to(0, -R); });
    on('dmNext', next); on('dmBack', back); on('dmAgain', function () { sound = true; draw(true); });
    on('dmPlay', function () { play = !play; if (play) { sound = true; draw(true); } else { quiet(); sound = false; draw(false); } });
    on('dmShow', function () { quiet(); reveal = true; draw(false); });
    [].forEach.call(box.querySelectorAll('[data-m]'), function (e) { e.onclick = function () { to(+e.dataset.m, 0); }; });
    [].forEach.call(box.querySelectorAll('[data-a]'), function (e) { e.onclick = function () {
      var i = +e.dataset.a; if (i !== ask.a) return draw(false, (hint || []).concat(i));
      right[m + '-' + b] = 1; quiet(); draw(false); if (play) { var me = turn; timer = setTimeout(function () { if (me === turn) next(); }, 700); }
    }; });
    if (hint) box.querySelector('.msg').scrollIntoView({ block: 'nearest' });   // never under the button row
    if (talk) { voice(); var f = document.getElementById(waits() ? 'none' : 'dmNext'); if (f) f.focus({ preventScroll: true }); }
  }
  draw(false);
}
return { open: open, stop: function () { play = false; quiet(); }, mols: MOLS, clips: CLIPS, state: state, need: NEED, steps: STEPS, picture: picture, tray: tray, shown: shown, ball: ball, rules: RULES, rule: rule };
})();

/* Lab 7: the seven proteins of DNA replication, told ONE way on every page (Stephen, 12/26/2026). Change a line here and it changes everywhere.
 * Names7.pairs = [problem, protein] for matching. Names7.line[id] = what the protein does.
 * Names7.item = "Read the name" (How DNA Is Copied, before the leading strand): guess the job from the name, say how sure, see the clue.
 * Names7.summary = the seven lines at the top of the Words page: LabWords.init({ top: Names7.summary }). */
(function () {
'use strict';
// id, protein, the problem it solves, what it does. In the order of the process
var SEVEN = [
  ['topo', 'Topoisomerase', 'The DNA ahead twists too tight', 'takes out the twist'],
  ['helicase', 'Helicase', 'The two strands are zipped together', 'unzips the DNA double helix'],
  ['ssb', 'Single-strand binding proteins', 'The open strands could close again', 'hold the strands apart'],
  ['primase', 'Primase', 'DNA polymerase cannot start on its own', 'makes an RNA primer'],
  ['pol3', 'DNA polymerase III', 'The new DNA must be built', 'adds many nucleotides, starting from the primer'],
  ['pol1', 'DNA polymerase I', 'RNA is left in the DNA', 'removes the RNA primer and adds DNA'],
  ['ligase', 'DNA ligase', 'The DNA pieces are not joined', 'joins the pieces']];
var LINE = {}; SEVEN.forEach(function (x) { LINE[x[0]] = x[3]; });
var JOB = { unzip: LINE.helicase, twist: LINE.topo, hold: LINE.ssb, prime: LINE.primase, build: LINE.pol3, swap: LINE.pol1, join: LINE.ligase };
// name, clue in the name, how much the name tells, the right job first, then the order on screen
var P = [
  { id: 'topo', n: 'Topoisomerase', c: [['topo-', 'place, shape'], ['isomer-', 'same parts, another form'], ['-ase', 'an enzyme']], t: 'The name gives only part: it changes the <b>shape</b> of the DNA. Learn that this takes out the <b>twist</b>.', j: ['twist', 'prime', 'join'], o: [1, 2, 0] },
  { id: 'helicase', n: 'Helicase', c: [['helic-', 'helix: the DNA double helix'], ['-ase', 'an enzyme, a protein that does a job']], t: 'The name gives you most of it: it works on the <b>DNA double helix</b>. Learn that it <b>unzips</b> it.', j: ['unzip', 'join', 'prime'], o: [1, 0, 2] },
  { id: 'ssb', n: 'Single-strand binding proteins', c: [['single strand', 'one strand alone'], ['binding', 'holding on']], t: 'The name says it all: they hold on to each single strand, so the two cannot close.', j: ['hold', 'join', 'build'], o: [2, 0, 1] },
  { id: 'primase', n: 'Primase', c: [['prim-', 'primer, the first piece'], ['-ase', 'an enzyme']], t: 'The name gives you the primer. Add the why: <b>DNA polymerase cannot start on its own</b>, so primase makes an RNA primer first.', j: ['prime', 'swap', 'unzip'], o: [2, 1, 0] },
  { id: 'pol3', n: 'DNA polymerase III', c: [['poly-', 'many, more than one'], ['-mer-', 'part: here, a nucleotide'], ['-ase', 'an enzyme']], more: '<p><b>A short lesson: poly = many</b></p><p><b>mono</b> = one: <span class="nm-nt">A</span> one nucleotide.</p><p><b>poly</b> = more than one, many: <span style="white-space:nowrap"><span class="nm-nt">A</span><span class="nm-nt">T</span><span class="nm-nt">G</span><span class="nm-nt">C</span><span class="nm-nt">A</span></span> a <b>polynucleotide</b>, a strand of DNA.</p><p><b>DNA polymerase</b> is the enzyme that makes it. It adds nucleotides <b>one at a time</b>, again and again: not one, but many.</p>', t: 'So the name says: it joins many nucleotides into DNA. The number <b>III</b> says nothing about the job. Learn it: <b>III adds many nucleotides, starting from the primer</b>.', j: ['build', 'swap', 'join'], o: [0, 1, 2] },
  { id: 'pol1', n: 'DNA polymerase I', c: [['poly-', 'many, more than one'], ['-mer-', 'part: here, a nucleotide'], ['-ase', 'an enzyme']], more: '<p><b>DNA polymerase I has two jobs: remove and add.</b></p><p>1. <b>Remove</b> the RNA primer.</p><p>2. <b>Add</b> DNA nucleotides where the primer was.</p>', t: '<b>Poly</b> again: it adds nucleotides, one after another. The number <b>I</b> says nothing about the job. Learn it: <b>I removes and adds</b>.', j: ['swap', 'prime', 'join'], o: [1, 0, 2] },
  { id: 'ligase', n: 'DNA ligase', c: [['lig-', 'tie, bind (a ligament ties bones)'], ['-ase', 'an enzyme']], t: 'The name gives it away: ligase ties pieces together.', j: ['join', 'unzip', 'build'], o: [0, 2, 1] }];
document.head.insertAdjacentHTML('beforeend', '<style>main .nm{border:4px solid #f2c230;border-radius:14px;background:#fff;margin:0 0 12px;overflow:hidden}main .nm>header{background:var(--g);color:#fff;padding:10px 14px}main .nm>header h2,main .nm>header p{margin:0;color:#fff}' +
  'main .nm>div{padding:10px 14px}main .nm .nm-dots{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;padding:0;list-style:none}main .nm .nm-dots li{width:30px;height:30px;border-radius:50%;border:2px solid var(--g);display:grid;place-items:center;font-weight:700;color:#000;background:#fff}main .nm .nm-dots li.on{background:#f2c230;border-color:#000}main .nm .nm-dots li.was{background:#e4dcf3}' +
  'main .nm .nm-name{font-size:clamp(1.5rem,6vw,2.2rem);font-weight:700;color:var(--g);margin:0 0 6px;line-height:1.15}main .nm .row{margin:8px 0}main .nm .nm-bits{display:flex;flex-wrap:wrap;gap:6px 8px;margin:8px 0}main .nm .nm-bit{border:2px solid #000;border-radius:10px;background:#fff3c4;padding:4px 12px;color:#000}main .nm .nm-bit b{display:block;font-size:1.25rem}' +
  'main .nm .nm-lesson{border-left:6px solid var(--g);background:#f5f1fb;border-radius:8px;padding:6px 12px;margin:8px 0;color:#000}main .nm .nm-lesson p{margin:6px 0}main .nm .nm-nt{display:inline-block;min-width:28px;text-align:center;border:2px solid #000;border-radius:6px;background:#d3e3f1;font-weight:700;margin:0 1px}main .nm .nm-all{margin:8px 0;padding-left:22px}main .nm .nm-all li{margin:0 0 8px}main .nm .nm-clue{color:#000}@media print{main .nm button{display:none}}</style>');
function all(S) { var v = S.v.nm; return v && typeof v === 'object' && !Array.isArray(v) ? v : (S.v.nm = {}); }
function done(a) { return a && a.k !== undefined && a.s !== undefined; }
function at(S) { var v = all(S), i = 0; while (i < P.length && done(v[P[i].id]) && v[P[i].id].seen) i++; return i; }
function html(S) {
  var v = all(S), i = at(S), h = '<section class="nm" aria-label="The seven proteins"><header><h2>⭐ The 7 proteins: read the name</h2><p>Guess the job from the name alone. Then look inside the name.</p></header><div>';
  h += '<ol class="nm-dots" aria-label="Protein ' + Math.min(i + 1, P.length) + ' of ' + P.length + '">' + P.map(function (p, k) { return '<li class="' + (k === i ? 'on' : k < i ? 'was' : '') + '">' + (k < i ? '✓' : k + 1) + '</li>'; }).join('') + '</ol>';
  if (i >= P.length) {
    var right = P.filter(function (p) { return v[p.id].k === 0; }), trap = P.filter(function (p) { return v[p.id].s === 1 && v[p.id].k !== 0; });
    return h + '<p class="nm-name" tabindex="-1">' + right.length + ' of 7 from the name</p><p>That was before looking inside.' + (trap.length ? ' You were sure but not right about: <b>' + trap.map(function (p) { return p.n; }).join(', ') + '</b>. Look at those again.' : '') + '</p>' +
      '<ul class="nm-all">' + P.map(function (p) { return '<li><b>' + p.n + '</b> (' + p.c.map(function (c) { return c[0]; }).join(' + ') + '): ' + JOB[p.j[0]] + '</li>'; }).join('') + '</ul><div class="row"><button type="button" data-nm="again">↻ Guess again</button></div></div></section>';
  }
  var p = P[i], a = v[p.id] || {};
  h += '<p class="nm-name" tabindex="-1">' + p.n + '</p>';
  if (a.k === undefined) h += '<p>What do you think it does?</p><div class="row">' + p.o.map(function (x) { return '<button type="button" class="opt" data-nm="k' + x + '">' + JOB[p.j[x]] + '</button>'; }).join('') + '</div>';
  else if (a.s === undefined) h += '<p>You chose: <b>' + JOB[p.j[a.k]] + '</b>. How sure are you?</p><div class="row"><button type="button" class="opt" data-nm="s1">I am sure</button><button type="button" class="opt" data-nm="s0">I am guessing</button></div>';
  else h += '<p class="msg ' + (a.k === 0 ? 'ok' : 'bad') + '" role="status">' + (a.k === 0 ? (a.s ? '✓ Right, and you knew it.' : '✓ Right. Your guess came from somewhere: look.') : (a.s ? 'Not this one, and you felt sure. Look closely.' : 'Not this one. Look inside the name.')) + ' It ' + JOB[p.j[0]] + '.</p>' +
    '<div class="nm-bits">' + p.c.map(function (c) { return '<span class="nm-bit"><b>' + c[0] + '</b>' + c[1] + '</span>'; }).join('') + '</div>' + (p.more ? '<div class="nm-lesson">' + p.more + '</div>' : '') + '<p>' + p.t + '</p><div class="row"><button type="button" class="go" data-nm="next">' + (i < P.length - 1 ? 'Next protein →' : 'See how you did') + '</button></div>';
  if (i || a.k !== undefined) h += '<div class="row"><button type="button" data-nm="back">← One back</button></div>';
  return h + '</div></section>';
}
function mount(stage, S, again) {
  [].forEach.call(stage.querySelectorAll('[data-nm]'), function (b) { b.onclick = function () {
    var c = b.getAttribute('data-nm'), v = all(S), i = at(S), p = P[i], a = p && (v[p.id] || (v[p.id] = {}));
    if (c === 'again') S.v.nm = {};
    else if (c === 'back') { if (a.s !== undefined) delete a.s; else if (a.k !== undefined) delete a.k; else { delete v[P[i - 1].id].seen; } }
    else if (c === 'next') a.seen = 1;
    else if (c.charAt(0) === 'k') a.k = +c.slice(1);
    else a.s = +c.slice(1);
    again();
    var f = stage.querySelector('.nm [data-nm]'); if (f) f.focus({ preventScroll: true });
  }; });
}
// "Read the name" as one item of a lesson: its own small state, saved as the item's answer
function item(box, saved, b) {
  var S = { v: { nm: saved && typeof saved === 'object' ? JSON.parse(JSON.stringify(saved)) : {} } };
  function draw() { box.innerHTML = html(S); mount(box, S, again); }
  function again() { draw(); if (b && b.S && b.S()) { b.S().v.nm7 = S.v.nm; b.save(); } }
  draw();
  return { data: function () { return S.v.nm; }, check: function () { return at(S) >= P.length ? { ok: true } : { ok: false, say: 'Finish all seven names first.' }; } };
}
function play(box) { for (var i = 0, x; i < 60; i++) { x = box.querySelector('[data-nm="k0"]') || box.querySelector('[data-nm="s1"]') || box.querySelector('[data-nm="next"]'); if (!x) break; x.click(); } }
var summary = { mount: function () {}, holds: function (s) { return !!(s.v && s.v.nm); }, clear: function (s) { if (s.v) delete s.v.nm; }, html: function () {
  return '<section class="nm" aria-label="The seven proteins"><header><h2>⭐ The 7 proteins of DNA replication</h2><p>Each one solves one problem. Look inside each name.</p></header><div><ol class="nm-all">' +
    SEVEN.map(function (x) { var c = P.filter(function (p) { return p.id === x[0]; })[0].c; return '<li>' + x[2] + ' → <b>' + x[1] + '</b> ' + x[3] + '.<br><span class="nm-clue">' + c.map(function (w) { return '<b>' + w[0] + '</b> ' + w[1]; }).join(' · ') + '</span></li>'; }).join('') + '</ol></div></section>';
} };
window.Names7 = { pairs: SEVEN.map(function (x) { return [x[2], x[1]]; }), line: LINE, item: item, play: play, summary: summary };
})();

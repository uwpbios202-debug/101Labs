/* Words to Know, Lab 5 Pre-Lab: 15 words. All of them show at once, as in ../../02_Eukaryotes/prelab/Eukaryote2.html; the student opens the ones they need.
 * Runs on mastery.js (saving, Back, Next). Stephen, 12/22/2026: word parts only for the last seven but plasmolysis; diffusion, osmosis and dialysis ask what moves.
 * His rule: solute moves by diffusion, WATER MOVES BY OSMOSIS. Never "water diffuses".
 * Sounds: media/words/<word>.mp3 = the word and its meaning; <word>-say.mp3 = the word only. RECORDED false = the computer voice. */
(function () {
'use strict';
var RECORDED = true;
// word, parts [part, meaning, wrong, wrong, hint], meaning, wrong, wrong. MOVE = compare instead of parts
function move(what, x, mem) { return [['What moves?', what, x, '', 'solute + solvent = solution. Is it the solute, or the water?'], ['Through a membrane?', mem, mem === 'yes' ? 'no' : 'yes', '', 'Think of purple dye in an open beaker of water. That is diffusion.']]; }
var W = [
 ['Solute', [], 'what is dissolved, like the NaCl in salt water', 'what the NaCl is dissolved in', 'the salt and the water together'],
 ['Solvent', [], 'what the solute is dissolved in. In this lab, it is water', 'what is dissolved, like the NaCl in salt water', 'the salt and the water together'],
 ['Solution', [], 'the solute and the solvent together: solute + solvent = solution', 'only the part that is dissolved', 'only the water'],
 ['Permeable', [], 'able to be passed through', 'full of water', 'the same on both sides'],
 ['Diffusion', move('solute', 'water', 'no'), 'solute moves by diffusion, from more solute to less solute', 'water moves through a selectively permeable membrane', 'solute moves through a selectively permeable membrane'],
 ['Osmosis', move('water', 'solute', 'yes'), 'water moves by osmosis, through a selectively permeable membrane, toward more solute', 'solute moves through a selectively permeable membrane, from more solute to less solute', 'solute spreads out in open water'],
 ['Dialysis', move('solute', 'water', 'yes'), 'solute moves by dialysis, through a selectively permeable membrane, from more solute to less solute', 'water moves through a selectively permeable membrane, toward more solute', 'solute spreads out in open water'],
 ['Hypertonic', [['hyper-', 'above, more', 'below, less', 'equal', 'A hyperactive child has more energy.'], ['-tonic', 'solute concentration', 'cell wall', 'process', 'How much is dissolved?']], 'a solution with more solute than the cell', 'a solution with less solute than the cell', 'a solution with the same amount of solute as the cell'],
 ['Hypotonic', [['hypo-', 'below, less', 'above, more', 'equal', 'Hypothermia is a low body temperature.'], ['-tonic', 'solute concentration', 'water', 'both', 'How much is dissolved?']], 'a solution with less solute than the cell', 'a solution with more solute than the cell', 'a solution with the same amount of solute as the cell'],
 ['Isotonic', [['iso-', 'equal', 'above, more', 'below, less', 'An isosceles triangle has two equal sides.'], ['-tonic', 'solute concentration', 'fearing', 'pouring', 'How much is dissolved?']], 'a solution with the same amount of solute as the cell', 'a solution with more solute than the cell', 'a solution with less solute than the cell'],
 ['Plasmolysis', [], 'water leaves a plant cell, and the membrane pulls away from the cell wall', 'water enters a plant cell, and pushes on the cell wall', 'water moves equally in and out of a plant cell'],
 ['Turgor', [['turg-', 'swollen', 'empty', 'apart', 'A turgid cell is full and firm.'], ['-or', 'condition', 'water', 'choose', 'It names how something is.']], 'water enters a plant cell, and pushes on the cell wall: the cell becomes firm', 'water leaves a plant cell: the cell becomes limp', 'solutes leave a plant cell'],
 ['Hydrophobic', [['hydro-', 'water', 'fat', 'both', 'A fire hydrant is full of it.'], ['-phobic', 'fearing', 'loving', 'pushing', 'A phobia is a fear.']], 'mixes poorly, if at all, with water', 'has an affinity for water', 'has the same amount of solute as water'],
 ['Hydrophilic', [['hydro-', 'water', 'sugar', 'through', 'A fire hydrant is full of it.'], ['-philic', 'loving', 'fearing', 'separate', 'It is the opposite of -phobic.']], 'has an affinity for water', 'mixes poorly, if at all, with water', 'has more solute than the cell'],
 ['Amphipathic', [['amphi-', 'both', 'water', 'below', 'An amphibian lives both in water and on land.'], ['-pathic', 'feeling', 'pouring', 'equal', 'Empathy has this part too.']], 'has both a hydrophilic region and a hydrophobic region', 'has only a hydrophobic region', 'has only a hydrophilic region']
].map(function (x) { return { w: x[0], id: x[0].toLowerCase(), parts: x[1], move: !!x[1].length && /\?$/.test(x[1][0][0]), opts: x.slice(2) }; });
var TIP = { solute: 'Which one gets dissolved?', solvent: 'Which one does the dissolving?', solution: 'Both parts make 100%.', permeable: 'Think of the ending: -able.', plasmolysis: 'The cell goes limp.' };
var MORE = { permeable: 'A selectively permeable membrane allows some substances to pass through, but not others.' }, N = W.length;
var S, api, sound = new Audio(), bad = {}, focusOn = false, stage = document.getElementById('stage');
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function esc(s) { return Mastery.esc(s); }
function mixed(n, seed) { var a = [], i, j, t, s = 7; for (i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; j = (s >>> 8) % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function at(w) { return S.w[w.id] | 0; }               // 0 listen, then the parts one by one, then the meaning, then done
function end(w) { return w.parts.length + 2; }
function done(w) { return at(w) >= end(w); }
function meaning(w) { return w.opts[0].charAt(0).toUpperCase() + w.opts[0].slice(1) + '.' + (MORE[w.id] ? ' ' + MORE[w.id] : ''); }
// ---- sound ----
var playing = null, active = -1;                      // the button whose sound is on; the card being read (all other cards are shaded)
function mark(btn) {
  if (playing) { playing.innerHTML = playing.getAttribute('data-was'); playing.classList.remove('go'); }
  playing = btn || null;
  if (btn) { btn.setAttribute('data-was', btn.innerHTML); btn.textContent = '■ Stop'; btn.classList.add('go'); }
}
function light(i) { active = i; stage.querySelectorAll('.w-list .w-box').forEach(function (c, n) { c.classList.toggle('now', n === i); }); }
function hush() { sound.onerror = sound.onended = null; sound.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); mark(null); }
function voice(t) { if (!('speechSynthesis' in window)) { mark(null); return; } var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = S.slow ? .6 : .95; var b = playing; u.onend = u.onerror = function () { if (playing === b) mark(null); }; speechSynthesis.speak(u); }
var START = { w: 'Words to Know', id: 'start', parts: [], opts: ['choose the words you need. Listen to the word, break it into its parts, put it back together with its meaning, then say it aloud'] };      // welcome and how to study
function say(w, all, btn) {
  var same = playing === btn; hush(); if (same) return;      // a second tap stops it
  mark(btn);
  var t = w.w + '.' + (all ? ' ' + w.parts.map(function (p) { return p[0].replace(/-/g, '') + (w.move ? ' ' : ' means ') + p[1] + '. '; }).join('') + meaning(w) : '');
  if (!RECORDED) { voice(t); return; }
  sound.onerror = function () { sound.onerror = null; voice(t); }; sound.onended = function () { mark(null); };
  sound.src = 'media/words/' + w.id + (all ? '' : '-say') + '.mp3'; sound.defaultPlaybackRate = sound.playbackRate = S.slow ? .7 : 1;
  sound.play().catch(function () {});
}
function slowBox() { return '<label class="w-slow"><input type="checkbox" id="wSlow"' + (S.slow ? ' checked' : '') + '> Slow</label>'; }
function tiles(w, n) { return '<div class="w-parts">' + w.parts.map(function (p, i) { return (i && !w.move ? '<span class="w-plus">+</span>' : '') + '<div class="w-part"><b>' + esc(p[0]) + '</b>' + (i < n ? esc(p[1]) : '?') + '</div>'; }).join('') + '</div>'; }
function choices(list, seed) {
  var b = o(bad[seed]), any = Object.keys(b).length;
  return '<div class="row">' + mixed(list.length, seed).filter(function (i) { return list[i]; }).map(function (i) { return '<button type="button" class="opt' + (b[i] ? ' no' : '') + '" data-pick="' + i + '"' + (b[i] ? ' disabled' : '') + '>' + esc(list[i]) + '</button>'; }).join('') + '</div>' + (any ? '<p class="msg bad" role="alert">Not yet. ' : '');
}
function box(n, name, state, body) { return '<section class="w-box ' + state + '"><h2' + (state === 'now' ? ' id="nowLead" tabindex="-1"' : '') + '><b>' + (state === 'ok' ? '✓' : n) + '</b> ' + name + '</h2>' + body + '</section>'; }
function wordCard(w) {
  var k = at(w), m = w.parts.length, n = 1, p = k > 0 && k <= m ? w.parts[k - 1] : null, h, i = W.indexOf(w);
  h = '<div class="card"><div class="w-word"><strong>' + w.w + '</strong><button type="button" id="wSay">🔊 Pronounce</button><button type="button" id="wTell">🔊 Explain it</button>' + slowBox() + '<button type="button" id="wBack">All 15 words</button></div><div class="w3">';
  h += box(n++, 'Listen, then say it aloud', k ? 'ok' : 'now', k ? '' : '<div class="row"><button type="button" class="go" id="wSaid">I said it aloud</button></div>');
  if (m) h += box(n++, w.move ? 'Compare it' : 'Deconstruct it', k > m ? 'ok' : k ? 'now' : '', k ? tiles(w, k - 1) + (p ? '<p class="q">' + (w.move ? esc(w.w + ': ' + p[0].charAt(0).toLowerCase() + p[0].slice(1)) : 'What does <mark>' + esc(p[0]) + '</mark> mean?') + '</p>' + tail(choices(p.slice(1, 4), w.id + k), 'Hint: ' + p[4]) : '') : '');
  h += box(n++, m && !w.move ? 'Synthesize it' : 'What does it mean?', k > m + 1 ? 'ok' : k === m + 1 ? 'now' : '', k === m + 1 ? '<p class="q">' + (m ? 'Put it together. ' : '') + 'What does <mark>' + w.w.toLowerCase() + '</mark> mean?</p>' + tail(choices(w.opts, w.id + k), m ? 'Look at your two answers in box 2.' : TIP[w.id]) : k > m + 1 ? '<p>' + esc(meaning(w)) + '</p>' : '');
  h += box(n, 'Speak: say the word and its meaning', done(w) ? 'ok' : '', done(w) ? '<div class="row"><button type="button" id="wAll">🔊 Explain it</button><button type="button" class="go" id="wBack2">All 15 words</button>' + (i < N - 1 ? '<button type="button" data-open="' + (i + 1) + '">Next: ' + W[i + 1].w + '</button>' : '') + '</div>' : '');
  return h + '</div></div>';
}
function tail(h, hint) { return /Not yet\. $/.test(h) ? h + esc(hint) + '</p>' : h; }
// ---- from memory: the meaning is shown, pick the word. A miss comes back at the end of the line ----
// four words that are easy to mix up: 0 solute, 1 solvent, 2 solution, 3 permeable, 4 diffusion, 5 osmosis, 6 dialysis, 7 hyper, 8 hypo, 9 iso, 10 plasmolysis, 11 turgor, 12 phobic, 13 philic, 14 amphi
var MIX = [[0, 1, 2, 4], [0, 1, 2, 5], [0, 1, 2, 9], [3, 13, 11, 9], [4, 5, 6, 0], [4, 5, 6, 1], [4, 5, 6, 3], [7, 8, 9, 11], [7, 8, 9, 10], [7, 8, 9, 3], [10, 11, 5, 8], [10, 11, 5, 7], [12, 13, 14, 7], [12, 13, 14, 3], [12, 13, 14, 9]];
function memCard() {
  var q = S.mem.q, h = '<div class="card"><h2>From memory</h2>';
  if (!q.length) return h + '<p class="msg ok">All 15 words, from memory. ' + (S.mem.miss.length ? 'You missed these the first time. Tap one to practice it:' : 'No misses.') + '</p><div class="row">' + S.mem.miss.map(function (i) { return '<button type="button" data-open="' + i + '">' + W[i].w + '</button>'; }).join('') + '<button type="button" id="wAgain">Do it again</button></div></div>';
  var w = W[q[0]], n = q[0], ids = MIX[n], b = o(bad['m' + n]);
  return h + '<p>' + q.length + ' left. No looking back.</p><p class="q" id="nowLead" tabindex="-1">Which word means: ' + esc(w.opts[0]) + '?</p><div class="row">' + mixed(4, 'mem' + n).map(function (i) { var x = ids[i]; return '<button type="button" class="opt' + (b[x] ? ' no' : '') + '" data-mem="' + x + '"' + (b[x] ? ' disabled' : '') + '>' + W[x].w + '</button>'; }).join('') + '</div>' + (Object.keys(b).length ? '<p class="msg bad" role="alert">Not yet. ' + (w.move ? 'What moves: ' + esc(w.parts[0][1]) + '. Through a membrane: ' + w.parts[1][1] : w.parts.length ? 'The parts mean: ' + esc(w.parts.map(function (p) { return p[1]; }).join(' + ')) : TIP[w.id].replace(/[.]$/, '')) + (TIP[w.id] && /[?]$/.test(TIP[w.id]) ? '' : '.') + '</p>' : '') + '</div>';
}
function listCard() {
  return '<div class="card"><div class="w-word"><h2>All 15 words</h2><span>Click the ones you need. The bright card is the one you are on.</span><button type="button" id="wStart">🔊 How to study</button>' + slowBox() + '<button type="button" id="wPrint">Print</button><a class="btn" href="/101Labs/05_Lipids/LipiLingo.html">LipiLingo</a></div><div class="w-list">' + W.map(function (w, i) {
    return '<div class="w-box' + (done(w) ? ' ok' : '') + '"><strong>' + w.w + (done(w) ? ' <i>✓</i>' : '') + '</strong><button type="button" data-hear="' + i + '" aria-label="Pronounce ' + w.w + '">🔊 Pronounce</button>' +
      (w.parts.length ? '<p>' + w.parts.map(function (p) { return w.move ? esc(p[0]) + ' <b>' + esc(p[1]) + '</b>' : '<b>' + esc(p[0]) + '</b> (' + esc(p[1]) + ')'; }).join(w.move ? '<br>' : ' + ') + '</p>' : '') +
      '<p>' + esc(meaning(w)) + '</p><div class="w-go"><button type="button" data-open="' + i + '" aria-label="Practice ' + w.w + '">Practice</button><button type="button" data-tell="' + i + '" aria-label="Explain ' + w.w + '">🔊 Explain it</button></div></div>'; }).join('') + '</div></div>';
}
// ---- in my words: the 5 terms the manual asks for but does not define (p. 4-15). Saved with the other six of Read First (lab5.readFirst.v1, t7 to t11), where My Lab 5 Sheet reads them ----
var MINE = 'lab5.readFirst.v1', FIVE = [['t7', 7, 'Hypertonic solution'], ['t8', 8, 'Hypotonic solution'], ['t9', 9, 'Isotonic solution'], ['t10', 10, 'Plasmolysis'], ['t11', 11, 'Turgor pressure']];
function mine() { var x; try { x = JSON.parse(localStorage.getItem(MINE)); } catch (e) { /* start empty */ } x = o(x); x.v = o(x.v); return x; }
function myCard() {
  var v = mine().v;
  return '<div class="card"><h2>In my words</h2><p>The manual asks for these 5 terms (p. 4-15). Write first. Then open the check under the box.</p><div class="defs">' + FIVE.map(function (f) {
    return '<div class="def"><label class="t" for="m_' + f[0] + '">' + f[2] + '</label><textarea id="m_' + f[0] + '" data-mine="' + f[0] + '" placeholder="In my words…">' + esc(v[f[0]] || '') + '</textarea><details class="more"><summary>Check it</summary><p>' + esc(meaning(W[f[1]])) + '</p></details></div>'; }).join('') +
    '</div><p>Saved on <a href="../postlab/sheet.html">My Lab 5 Sheet</a>.</p></div>';
}
function openWord(i) { hush(); if (i > -1) active = i; S.open = i; focusOn = true; if (S.step !== 0) api.go(0); else { api.save(); api.render(); } window.scrollTo(0, 0); }
var STEPS = [
  { name: 'All words', holds: function (s) { var x = W[s.open]; return x ? o(s.w)[x.id] !== undefined : Object.keys(o(s.w)).length > 0; }, custom: function (s) { S = s; return W[S.open] ? wordCard(W[S.open]) : listCard(); }, ok: function () { return W.every(done); }, clearName: function (s) { return W[s.open] && 'Clear this word'; }, clear: function (s) { var x = W[s.open]; if (x) delete s.w[x.id]; else s.w = {}; } },
  { name: 'From memory', holds: function (s) { return o(s.mem).q.length < N || s.mem.miss.length > 0; }, custom: function (s) { S = s; return memCard(); }, ok: function () { return !S.mem.q.length; }, clear: function (s) { s.mem = { n: N, q: mixed(N, 'again' + Date.now()), miss: [] }; } },
  { name: 'In my words', holds: function () { var v = mine().v; return FIVE.some(function (f) { return String(v[f[0]] || '').trim(); }); }, custom: function (s) { S = s; return myCard(); }, ok: function () { var v = mine().v; return FIVE.every(function (f) { return String(v[f[0]] || '').trim(); }); }, clear: function () { var x = mine(); FIVE.forEach(function (f) { delete x.v[f[0]]; }); try { localStorage.setItem(MINE, JSON.stringify(x)); } catch (e) { /* stays */ } } }
];
function again() { hush(); focusOn = true; api.save(); var y = window.scrollY; api.render(); window.scrollTo(0, y); }
(Mastery.forgets = Mastery.forgets || []).push(function () { hush(); bad = {}; });
Mastery.init({ key: 'lab5.words.v1', also: [MINE], next: 'cellmembraneVideoQuiz.html', steps: STEPS,
  fix: function (s) { S = s; s.w = o(s.w); s.mem = o(s.mem); if (typeof s.open !== 'number') s.open = -1; if (!Array.isArray(s.mem.q) || s.mem.n !== N) s.mem = { n: N, q: mixed(N, 'line'), miss: [] }; if (!Array.isArray(s.mem.miss)) s.mem.miss = []; },
  after: function (s, a) {
    S = s; api = a; var w = W[S.open];
    document.body.classList.add('two');
    function on(sel, f) { stage.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }
    var list = document.getElementById('stepsList');
    list.innerHTML = '<button type="button" data-w="-1"><b>☰</b> See all 15</button>' + W.map(function (x, i) { return '<button type="button" data-w="' + i + '"' + (S.step === 0 && S.open === i ? ' aria-current="step"' : '') + '><b>' + (done(x) ? '✓' : i + 1) + '</b> ' + x.w + '</button>'; }).join('');
    list.querySelectorAll('button').forEach(function (b) { b.onclick = function () { document.getElementById('stepsMenu').open = false; openWord(+b.getAttribute('data-w')); }; });
    on('[data-open]', function (b) { openWord(+b.getAttribute('data-open')); }); on('#wBack', function () { openWord(-1); }); on('#wBack2', function () { openWord(-1); });
    on('#wSay', function (b) { say(w, false, b); }); on('#wAll', function (b) { say(w, true, b); }); on('#wTell', function (b) { say(w, true, b); }); on('[data-hear]', function (b) { say(W[+b.getAttribute('data-hear')], false, b); }); on('[data-tell]', function (b) { say(W[+b.getAttribute('data-tell')], true, b); }); on('#wStart', function (b) { say(START, true, b); });
    stage.querySelectorAll('.w-list .w-box').forEach(function (c, i) { c.addEventListener('click', function () { light(i); }); c.addEventListener('focusin', function () { light(i); }); }); if (active > -1) light(active);
    on('#wSaid', function () { S.w[w.id] = 1; again(); });
    on('[data-pick]', function (b) { var i = +b.getAttribute('data-pick'), k = w.id + at(w); if (i === 0) { S.w[w.id] = at(w) + 1; delete bad[k]; } else (bad[k] = o(bad[k]))[i] = 1; again(); });
    on('[data-mem]', function (b) { var x = +b.getAttribute('data-mem'), n = S.mem.q[0], k = 'm' + n; if (x === n) { S.mem.q.shift(); if (bad[k]) S.mem.q.push(n); delete bad[k]; } else { (bad[k] = o(bad[k]))[x] = 1; if (S.mem.miss.indexOf(n) < 0) S.mem.miss.push(n); } again(); });
    on('#wAgain', function () { S.mem = { n: N, q: mixed(N, 'again' + Date.now()), miss: [] }; again(); });
    stage.querySelectorAll('[data-mine]').forEach(function (t) { t.oninput = function () { var x = mine(); x.v[t.getAttribute('data-mine')] = t.value; try { localStorage.setItem(MINE, JSON.stringify(x)); } catch (e) { /* full: the page still works */ } }; });
    on('#wPrint', function () { window.print(); });
    var c = document.getElementById('wSlow'); if (c) c.onchange = function () { S.slow = c.checked; api.save(); };
    if (focusOn) { focusOn = false; var q = document.getElementById('nowLead'), nx = document.getElementById('next'); if (q) { q.focus({ preventScroll: true }); var r = (q.closest('.w-box') || q).getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) window.scrollTo(0, Math.max(0, scrollY + r.top - 64)); } else if (!nx.disabled) nx.focus(); }
  } });
document.getElementById('next').addEventListener('click', hush); document.getElementById('back').addEventListener('click', hush);
})();

/* Words to Know, for Labs 6 to 10: a copy of 05_Lipids/prelab/words.js as shared code. All words show at once; the student opens the ones they need. After bench.js.
 * LabWords.init({ lab, key, words: [...], lingo, next, mine, steps, top }). top = { html(S), mount(stage, S, again), clear(s) }: a section of its own above All words. See docs/labs6-10-kit.md, part 9. */
(function () {
'use strict';
var L = LabBench, rich = L.rich, plain = L.plain;
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function idOf(t) { return plain(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function mixed(n, seed) { var a = [], i, j, t, s = 7; for (i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; j = (s >>> 8) % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function cap(t) { return t.replace(/^((?:<\w+>)*)(.)/, function (x, a, b) { return a + b.toUpperCase(); }); }

function init(cfg) {
  var W = cfg.words.filter(function (x) { return L.live(x, cfg.lab); }).map(function (x) {
    var p = x.parts || []; return { w: x.w, id: x.id || idOf(x.w), parts: p, move: !!p.length && /\?$/.test(p[0][0]), opts: [x.mean].concat(x.wrong || []), tip: x.tip || '', more: x.more || '', mix: x.mix };
  }), N = W.length, by = {}, SIGN = W.map(function (w) { return w.id; }).join(' '), SAY = cfg.sounds || '';
  W.forEach(function (w, i) { if (by[w.id] !== undefined) console.warn('Words: two with the id ' + w.id); by[w.id] = i; });
  W.forEach(function (w, i) {   // four words that are easy to mix up; without mix: the neighbors in the list
    var l = (w.mix || []).map(function (m) { var k = by[idOf(m)]; if (k === undefined) console.warn('Words: ' + w.w + ', mix: no word ' + m); return k; }).filter(function (k) { return k !== undefined && k !== i; });
    for (var d = 1; l.length < 3 && d < N; d++) [i - d, i + d].forEach(function (k) { if (W[k] && l.length < 3 && l.indexOf(k) < 0) l.push(k); });
    w.four = [i].concat(l.slice(0, 3)).sort(function (a, b) { return a - b; });
    if (w.opts.length !== 3) console.warn('Words: ' + w.w + ' needs two wrong meanings');
    if (!w.parts.length && !w.tip) console.warn('Words: ' + w.w + ' has no parts, so it needs a tip');
  });
  var S, api, sound = new Audio(), bad = {}, focusOn = false, stage, playing = null, active = -1;   // the button whose sound is on; the card being read
  function at(w) { return S.w[w.id] | 0; }               // 0 listen, then the parts one by one, then the meaning, then done
  function done(w) { return at(w) >= w.parts.length + 2; }
  function meaning(w) { return cap(w.opts[0]) + '.' + (w.more ? ' ' + w.more : ''); }
  // ---- sound ----
  function mark(btn) {
    if (playing) { playing.innerHTML = playing.getAttribute('data-was'); playing.classList.remove('go'); }
    playing = btn || null;
    if (btn) { btn.setAttribute('data-was', btn.innerHTML); btn.textContent = '■ Stop'; btn.classList.add('go'); }
  }
  function light(i) { active = i; stage.querySelectorAll('.w-list .w-box').forEach(function (c, n) { c.classList.toggle('now', n === i); }); }
  function hush() { sound.onerror = sound.onended = null; sound.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); mark(null); }
  function voice(t) { if (!('speechSynthesis' in window)) { mark(null); return; } var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = S.slow ? .6 : .95; var b = playing; u.onend = u.onerror = function () { if (playing === b) mark(null); }; speechSynthesis.speak(u); }
  var START = { w: 'Words to Know', id: 'start', parts: [], more: '', opts: ['choose the words you need. Listen to the word, break it into its parts, put it back together with its meaning, then say it aloud'] };
  function say(w, all, btn) {
    var same = playing === btn; hush(); if (same) return;      // a second tap stops it
    mark(btn);
    var t = plain(w.w + '.' + (all ? ' ' + w.parts.map(function (p) { return p[0].replace(/-/g, '') + (w.move ? ' ' : ' means ') + p[1] + '. '; }).join('') + meaning(w) : ''));
    if (!SAY) { voice(t); return; }
    sound.onerror = function () { sound.onerror = null; voice(t); }; sound.onended = function () { mark(null); };
    sound.src = SAY + w.id + (all ? '' : '-say') + '.mp3'; sound.defaultPlaybackRate = sound.playbackRate = S.slow ? .7 : 1;
    sound.play().catch(function () {});
  }
  // ---- the cards ----
  function slowBox() { return '<label class="w-slow"><input type="checkbox" id="wSlow"' + (S.slow ? ' checked' : '') + '> Slow</label>'; }
  function tiles(w, n) { return '<div class="w-parts">' + w.parts.map(function (p, i) { return (i && !w.move ? '<span class="w-plus">+</span>' : '') + '<div class="w-part"><b>' + rich(p[0]) + '</b>' + (i < n ? rich(p[1]) : '?') + '</div>'; }).join('') + '</div>'; }
  function choices(list, seed, hint) {
    var b = o(bad[seed]);
    return '<div class="row">' + mixed(list.length, seed).filter(function (i) { return list[i]; }).map(function (i) { return '<button type="button" class="opt' + (b[i] ? ' no' : '') + '" data-pick="' + i + '"' + (b[i] ? ' disabled' : '') + '>' + rich(list[i]) + '</button>'; }).join('') + '</div>' + (Object.keys(b).length ? '<p class="msg bad" role="alert">Not yet. ' + rich(hint) + '</p>' : '');
  }
  function box(n, name, state, body) { return '<section class="w-box ' + state + '"><h2' + (state === 'now' ? ' id="nowLead" tabindex="-1"' : '') + '><b>' + (state === 'ok' ? '✓' : n) + '</b> ' + name + '</h2>' + body + '</section>'; }
  function wordCard(w) {
    var k = at(w), m = w.parts.length, n = 1, p = k > 0 && k <= m ? w.parts[k - 1] : null, h, i = W.indexOf(w);
    h = '<div class="card"><div class="w-word"><strong>' + rich(w.w) + '</strong><button type="button" id="wSay">🔊 Pronounce</button><button type="button" id="wTell">🔊 Explain it</button>' + slowBox() + '<button type="button" id="wBack">All ' + N + ' words</button></div>' + (k || Object.keys(o(bad[w.id + k])).length ? '<div class="row w-undo"><button type="button" id="wPrev">← One step back</button><button type="button" id="wClear">Clear this word</button></div>' : '') + (goneW && goneW.id === w.id ? '<div class="row w-undo"><button type="button" id="wUnclear">↶ Undo</button></div>' : '') + '<div class="w3">';
    h += box(n++, 'Listen, then say it aloud', k ? 'ok' : 'now', k ? '' : '<div class="row"><button type="button" class="go" id="wSaid">I said it aloud</button></div>');
    if (m) h += box(n++, w.move ? 'Compare it' : 'Deconstruct it', k > m ? 'ok' : k ? 'now' : '', k ? tiles(w, k - 1) + (p ? '<p class="q">' + (w.move ? rich(w.w + ': ' + p[0].charAt(0).toLowerCase() + p[0].slice(1)) : 'What does <mark>' + rich(p[0]) + '</mark> mean?') + '</p>' + choices(p.slice(1, 4), w.id + k, 'Hint: ' + p[4]) : '') : '');
    h += box(n++, m && !w.move ? 'Synthesize it' : 'What does it mean?', k > m + 1 ? 'ok' : k === m + 1 ? 'now' : '', k === m + 1 ? '<p class="q">' + (m ? 'Put it together. ' : '') + 'What does <mark>' + rich(low(w.w)) + '</mark> mean?</p>' + choices(w.opts, w.id + k, m ? 'Look at your two answers in box 2.' : w.tip) : k > m + 1 ? '<p>' + rich(meaning(w)) + '</p>' : '');
    h += box(n, 'Speak: say the word and its meaning', done(w) ? 'ok' : '', done(w) ? '<div class="row"><button type="button" id="wAll">🔊 Explain it</button><button type="button" class="go" id="wBack2">All ' + N + ' words</button>' + (i < N - 1 ? '<button type="button" data-open="' + (i + 1) + '">Next: ' + rich(W[i + 1].w) + '</button>' : '') + '</div>' : '');
    return h + '</div></div>';
  }
  function low(t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }   // DNA and G1 keep their letters
  // ---- from memory: the meaning is shown, pick the word. A miss comes back at the end of the line ----
  function memCard() {
    var q = S.mem.q, h = '<div class="card"><h2>From memory</h2>';
    if (!q.length) return h + '<p class="msg ok">All ' + N + ' words, from memory. ' + (S.mem.miss.length ? 'You missed these the first time. Tap one to practice it:' : 'No misses.') + '</p><div class="row">' + S.mem.miss.map(function (i) { return '<button type="button" data-open="' + i + '">' + rich(W[i].w) + '</button>'; }).join('') + '<button type="button" id="wAgain">Do it again</button></div></div>';
    var n = q[0], w = W[n], ids = w.four, b = o(bad['m' + n]), tip = w.move ? w.parts.map(function (p) { return plain(p[0]).replace(/\?$/, '') + ': ' + p[1]; }).join('. ') : w.parts.length ? 'The parts mean: ' + w.parts.map(function (p) { return p[1]; }).join(' + ') : w.tip;
    return h + '<p>' + q.length + ' left. No looking back.</p><p class="q" id="nowLead" tabindex="-1">Which word means: ' + rich(w.opts[0]) + '?</p><div class="row">' + mixed(ids.length, 'mem' + n).map(function (i) { var x = ids[i]; return '<button type="button" class="opt' + (b[x] ? ' no' : '') + '" data-mem="' + x + '"' + (b[x] ? ' disabled' : '') + '>' + rich(W[x].w) + '</button>'; }).join('') + '</div>' + (Object.keys(b).length ? '<p class="msg bad" role="alert">Not yet. ' + rich(tip) + (/[.?!]$/.test(tip) ? '' : '.') + '</p>' : '') + '</div>';
  }
  function listCard() {
    var g = cfg.lingo;
    return '<div class="card"><div class="w-word"><h2>All ' + N + ' words</h2><span>Click the ones you need. The bright card is the one you are on.</span><button type="button" id="wStart">🔊 How to study</button>' + slowBox() + '<button type="button" id="wPrint">Print</button>' + (g ? '<a class="btn" href="' + L.att(/^\//.test(g[1]) ? g[1] : L.root(cfg.lab) + g[1]) + '">' + rich(g[0]) + '</a>' : '') + '</div><div class="w-list">' + W.map(function (w, i) {
      return '<div class="w-box' + (done(w) ? ' ok' : '') + '"><strong>' + rich(w.w) + (done(w) ? ' <i class="w-ok">✓</i>' : '') + '</strong><button type="button" data-hear="' + i + '" aria-label="Pronounce ' + L.att(plain(w.w)) + '">🔊 Pronounce</button>' +
        (w.parts.length ? '<p>' + w.parts.map(function (p) { return w.move ? rich(p[0]) + ' <b>' + rich(p[1]) + '</b>' : '<b>' + rich(p[0]) + '</b> (' + rich(p[1]) + ')'; }).join(w.move ? '<br>' : ' + ') + '</p>' : '') +
        '<p>' + rich(meaning(w)) + '</p><div class="w-go"><button type="button" data-open="' + i + '" aria-label="Practice ' + L.att(plain(w.w)) + '">Practice</button><button type="button" data-tell="' + i + '" aria-label="Explain ' + L.att(plain(w.w)) + '">🔊 Explain it</button></div></div>'; }).join('') + '</div></div>';
  }
  // ---- in my words: terms the manual asks for but does not define. Saved with this page, printed on My Sheet ----
  function myCard() {
    return '<div class="card"><h2>In my words</h2><p>' + rich(cfg.mine.text || 'Write first. Then open the check under the box.') + '</p><div class="defs">' + cfg.mine.terms.map(function (f) {
      var w = W[by[idOf(f[1])]]; return '<div class="def"><label class="t" for="m_' + f[0] + '">' + rich(f[2] || f[1]) + '</label><textarea id="m_' + f[0] + '" data-v="' + f[0] + '" placeholder="In my words…">' + L.esc(typeof S.v[f[0]] === 'string' ? S.v[f[0]] : '') + '</textarea>' + (w ? '<details class="more"><summary>Check it</summary><p>' + rich(meaning(w)) + '</p></details>' : '') + '</div>'; }).join('') +
      '</div><p>Saved on <a href="' + L.att(L.root(cfg.lab)) + 'postlab/sheet.html">My Lab ' + L.esc(cfg.lab) + ' Sheet</a>.</p></div>';
  }
  function openWord(i) { hush(); if (i > -1) active = i; S.open = i; focusOn = true; if (S.step !== 0) api.go(0); else { api.save(); api.render(); } window.scrollTo(0, 0); }
  var goneW = null;   // what "Clear this word" took, for Undo; only in memory
  function again() { hush(); focusOn = true; api.save(); var y = window.scrollY; api.render(); window.scrollTo(0, y); }
  function mount(st, a) {
    stage = st; api = a; var w = W[S.open];
    if (cfg.top && !w) cfg.top.mount(stage, S, again);
    function on(sel, f) { stage.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }
    on('[data-open]', function (b) { openWord(+b.getAttribute('data-open')); }); on('#wBack', function () { openWord(-1); }); on('#wBack2', function () { openWord(-1); });
    on('#wSay', function (b) { say(w, false, b); }); on('#wAll', function (b) { say(w, true, b); }); on('#wTell', function (b) { say(w, true, b); }); on('[data-hear]', function (b) { say(W[+b.getAttribute('data-hear')], false, b); }); on('[data-tell]', function (b) { say(W[+b.getAttribute('data-tell')], true, b); }); on('#wStart', function (b) { say(START, true, b); });
    stage.querySelectorAll('.w-list .w-box').forEach(function (c, i) { c.addEventListener('click', function () { light(i); }); c.addEventListener('focusin', function () { light(i); }); }); if (active > -1) light(active);
    // inside a word: back one step, or empty the word (Stephen, 12/25/2026)
    on('#wPrev', function () { var k = at(w); if (Object.keys(o(bad[w.id + k])).length) delete bad[w.id + k]; else if (k > 0) { S.w[w.id] = Math.min(k, w.parts.length + 2) - 1; delete bad[w.id + S.w[w.id]]; } again(); });
    on('#wUnclear', function () { if (goneW.at !== undefined) S.w[w.id] = goneW.at; Object.assign(bad, goneW.bad); goneW = null; again(); });
    on('#wClear', function () { goneW = { id: w.id, at: S.w[w.id], bad: {} }; Object.keys(bad).forEach(function (x) { if (x.replace(/\d+$/, '') === w.id) goneW.bad[x] = bad[x]; }); delete S.w[w.id]; Object.keys(bad).forEach(function (x) { if (x.replace(/\d+$/, '') === w.id) delete bad[x]; }); again(); });
    on('#wSaid', function () { S.w[w.id] = 1; again(); });
    on('[data-pick]', function (b) { var i = +b.getAttribute('data-pick'), k = w.id + at(w); if (i === 0) { S.w[w.id] = at(w) + 1; delete bad[k]; } else (bad[k] = o(bad[k]))[i] = 1; again(); });
    on('[data-mem]', function (b) { var x = +b.getAttribute('data-mem'), n = S.mem.q[0], k = 'm' + n; if (x === n) { S.mem.q.shift(); if (bad[k]) S.mem.q.push(n); delete bad[k]; } else { (bad[k] = o(bad[k]))[x] = 1; if (S.mem.miss.indexOf(n) < 0) S.mem.miss.push(n); } again(); });
    on('#wAgain', function () { S.mem = { n: SIGN, r: (S.mem.r | 0) + 1, q: mixed(N, 'again' + Date.now()), miss: [] }; again(); });
    on('#wPrint', function () { window.print(); });
    var c = document.getElementById('wSlow'); if (c) c.onchange = function () { S.slow = c.checked; api.save(); };
    if (focusOn) { focusOn = false; var q = document.getElementById('nowLead'), nx = document.getElementById('next'); if (q) { q.focus({ preventScroll: true }); var r = (q.closest('.w-box') || q).getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) window.scrollTo(0, Math.max(0, scrollY + r.top - 64)); } else if (!nx.disabled) nx.focus(); }
  }
  var steps = [
    { name: 'All words', holds: function (s) { return !!(cfg.top && cfg.top.clear && (!cfg.top.holds || cfg.top.holds(s))) || Object.keys(o(s.w)).length > 0; }, custom: function () { return W[S.open] ? wordCard(W[S.open]) : (cfg.top ? cfg.top.html(S) : '') + listCard(); }, mount: mount, ticked: function () { return W.every(done); }, clear: function (s) { s.w = {}; if (cfg.top) cfg.top.clear(s); if (s !== S) return; s.open = -1; active = -1; hush(); Object.keys(bad).forEach(function (k) { delete bad[k]; }); } },
    { name: 'From memory', holds: function (s) { return o(s.mem).q.length < N || s.mem.miss.length > 0; }, custom: memCard, mount: mount, ticked: function () { return !S.mem.q.length; }, clear: function (s) { s.mem = { n: SIGN, r: (o(s.mem).r | 0) + 1, q: mixed(N, 'line'), miss: [] }; } }];
  if (cfg.memory === false) steps.pop();   // a page may leave out "From memory"
  if (cfg.mine) steps.push({ name: 'In my words', holds: function (s) { return cfg.mine.terms.some(function (f) { return String(o(s.v)[f[0]] || '').trim(); }); }, custom: myCard, mount: mount, ticked: function () { return cfg.mine.terms.every(function (f) { return String(S.v[f[0]] || '').trim(); }); }, clear: function (s) { cfg.mine.terms.forEach(function (f) { delete o(s.v)[f[0]]; }); } });
  var c = {}, k; for (k in cfg) c[k] = cfg[k]; c.steps = steps.concat(cfg.steps || []);
  c.fix = function (s) {
    S = s; s.w = o(s.w); s.mem = o(s.mem); if (typeof s.open !== 'number') s.open = -1;
    if (!Array.isArray(s.mem.q) || s.mem.n !== SIGN) s.mem = { n: SIGN, r: 0, q: mixed(N, 'line'), miss: [] }; if (!Array.isArray(s.mem.miss)) s.mem.miss = [];
    if (cfg.fix) cfg.fix(s);
  };
  // two tabs: the one that is further in "From memory" wins; the words themselves are joined by bench.js
  c.joined = function (t, s) { var a = o(t.mem), b = s.mem; if (a.n !== SIGN || !Array.isArray(a.q) || !Array.isArray(a.miss)) return false; if ((a.r | 0) > (b.r | 0) || ((a.r | 0) === (b.r | 0) && a.q.length < b.q.length)) { s.mem = a; return true; } return false; };
  c.menu = function (list, a) {   // "All words": every word, then the steps after them
    api = a; var g = [].slice.call(list.querySelectorAll('[data-go]')).slice(1);
    list.innerHTML = '<button type="button" data-w="-1"><b>☰</b> See all ' + N + '</button>' + W.map(function (x, i) { return '<button type="button" data-w="' + i + '"' + (S.step === 0 && S.open === i ? ' aria-current="step"' : '') + '><b>' + (done(x) ? '✓' : i + 1) + '</b> ' + rich(x.w) + '</button>'; }).join('');
    g.forEach(function (b) { list.appendChild(b); });
    list.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { document.getElementById('stepsMenu').open = false; openWord(+b.getAttribute('data-w')); }; });
  };
  document.body.classList.add('lb-words');
  document.querySelector('main').innerHTML = '<div class="top"><h1>' + rich(cfg.title || 'Words to Know') + '</h1><p class="kick">Listen, deconstruct, synthesize, speak. Click any word.</p><details id="stepsMenu"><summary>All words</summary><div id="stepsList"></div></details></div>' +
    '<div class="prog"><div class="lab"><span id="stepName"></span><span id="stepNum"></span></div><div class="bar"><i id="barFill"></i></div></div><div id="stage"></div><div class="nextrow"><button id="back" type="button">Back</button><button id="next" type="button" class="go">Next</button></div>';
  L.init(c);
  if (c.steps.length < 2) document.getElementById('stepsMenu').style.display = 'none';   // only All words: no list of single words either (Stephen, 12/25/2026)
  document.getElementById('next').addEventListener('click', hush); document.getElementById('back').addEventListener('click', hush);
}
window.LabWords = { init: init };
})();

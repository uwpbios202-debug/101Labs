/* Word practice: recall first, say how sure, pick, then hear it and say it. 5 words a round; a missed word comes back.
 * The page sets window.WORDS = {lab, key, sets:[{name, words:[{w, say, q, pg, a?, p?}]}]}. Made by .claude-tools/word-practice.mjs.
 * q = an exact lab manual sentence with the word in {braces}. pg = its page. a = a sound file. p = word parts.
 * WORDS.sounds = a folder with our own recordings: <word>.mp3 = the word and its meaning, <word>-say.mp3 = the word only, start.mp3 = how to study words.
 */
(function () {
  'use strict';
  // The manual explains many word parts, not all. They show only in the labs whose list Stephen approved (to look at the others: ?parts=1).
  var PARTS_OK = [2, 3, 4, 5, 6, 7, 8, 9, 10];   // approved 12/19/2026. Lab 2: only the parts the manual itself explains
  var D = window.WORDS, box = document.getElementById('wp'), parts = PARTS_OK.indexOf(+D.lab) > -1 || /[?&]parts=1/.test(location.search);
  var all = [], st = load(), q = null, audio = null, mr = null, timer = 0;
  D.sets.forEach(function (s, i) { s.words.forEach(function (w) { w.set = i; all.push(w); }); });

  function load() { try { var o = JSON.parse(localStorage.getItem(D.key)); if (o && o.w) return o; } catch (e) { /* start new */ } return { w: {}, r: 0 }; }
  function save() { try { localStorage.setItem(D.key, JSON.stringify(st)); } catch (e) { /* private window: practice still works */ } }
  function rec(w) { return st.w[w.w] || { n: 0, m: 0, r: 0 }; }   // n = rounds right without guessing, m = missed last time, r = last round
  function known(w) { return rec(w).n >= 2; }
  function count(list) { return list.filter(known).length; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function on(sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), function (b) { b.addEventListener('click', function () { fn(b); }); }); }
  function show(html, focus) {
    box.innerHTML = html;
    if (!focus) return;
    var h = box.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  // keep = Back from the first word: the round waits
  function home(focus, keep) {
    stopRec(); hush(); if (!keep) q = null;
    var k = count(all);
    show('<div class="wp-home"><section class="card"><h2>One round = <em>5 words</em></h2><ol><li>Read a sentence from your lab manual. One word is missing.</li><li>Think of the word. Say how sure you are.</li><li>Pick the word.</li><li>Hear it and say it out loud.</li></ol>' +
      (D.sounds ? '<div class="row">' : '') + '<button type="button" class="wp-big" id="go">' + (q ? 'Continue this round' : st.r ? 'Next 5 words' : 'Start 5 words') + '</button>' +
      (D.sounds ? '<button type="button" class="plain" id="how">🔊 How to study words</button></div>' : '') + '</section>' +
      '<section class="card"><h2>You know <em>' + k + ' of ' + all.length + '</em> words</h2><div class="wp-bar" aria-hidden="true"><i style="width:' + Math.round(100 * k / all.length) + '%"></i></div>' +
      '<p class="wp-note">A word counts when you get it right in 2 rounds without guessing.</p><div class="wp-sets">' + D.sets.map(function (s, i) {
        return '<button type="button" data-set="' + i + '"><span>' + esc(s.name) + '</span><small>' + count(s.words) + ' of ' + s.words.length + '</small></button>';
      }).join('') + '</div></section></div>', focus);
    on('#go', function () { if (q) view(); else start(pick()); });
    on('#how', function (b) { play('start', b); });
    on('[data-set]', function (b) { start(mix(D.sets[+b.getAttribute('data-set')].words)); });
  }

  // Up to 2 words from before (missed first, then the oldest), then new ones: every later round has review in it
  function pick() {
    var old = all.filter(function (w) { return rec(w).r && !known(w); }).sort(function (a, b) { return rec(b).m - rec(a).m || rec(a).r - rec(b).r; });
    var fresh = all.filter(function (w) { return !rec(w).r; }), done = all.filter(known).sort(function (a, b) { return rec(a).r - rec(b).r; });
    var f = fresh.slice(0, 5 - Math.min(2, old.length));
    return mix(old.slice(0, 5 - f.length).concat(f, done).slice(0, 5));
  }
  function start(words) { st.r++; save(); q = { line: words.slice(), first: {}, total: words.length, done: 0, seen: [], at: 0 }; view(); }

  // q.seen = the words already answered, in order; q.at = the one on the screen (past the end = the next question)
  function view() { stopRec(); hush(); if (q.at < q.seen.length) reveal(q.seen[q.at]); else ask(); }
  function back() { if (q.at > 0) { q.at--; view(); } else home(true, true); }
  function next() { q.at++; view(); }
  function nav(label) { return '<div class="nav"><button type="button" class="plain" id="back">← Back</button><button type="button" id="next"' + (label ? '' : ' disabled') + '>' + (label || 'Next') + ' →</button></div>'; }

  function sentence(w, open) { return esc(w.q).replace(/\{([^}]*)\}/g, open ? '<mark>$1</mark>' : '<span class="blank"><span>blank</span>&nbsp;</span>'); }

  function ask() {
    var w = q.line[0]; if (!w) return end();
    var again = !!q.first[w.w];
    show('<section class="card two"><p class="count">' + (again ? 'Once more: you missed this one' : 'Word ' + (q.done + 1) + ' of ' + q.total) + '</p>' +
      '<div class="story"><p>' + sentence(w) + '</p></div><h2>What is the missing word?</h2>' +
      '<div id="work"><p>Say it first, out loud or in your head. How sure are you?</p><div class="row"><button type="button" class="option" data-s="2">Sure</button><button type="button" class="option" data-s="1">Kind of</button><button type="button" class="option" data-s="0">Guessing</button></div></div>' +
      '<div class="feedback" role="status"></div>' + nav() + '</section>', true);
    on('[data-s]', function (b) { choose(w, +b.getAttribute('data-s'), again); }); on('#back', back);
  }

  function choose(w, sure, again) {
    var opts = mix([w].concat(mix(D.sets[w.set].words.filter(function (x) { return x !== w; })).slice(0, 3)));
    var work = document.getElementById('work');
    work.innerHTML = '<p>Now pick it.</p><div class="row">' + opts.map(function (o) { return '<button type="button" class="option" data-w="' + esc(o.w) + '">' + esc(o.w) + '</button>'; }).join('') + '</div>';
    work.querySelector('button').focus({ preventScroll: true });
    on('[data-w]', function (b) { answer(w, sure, again, b.getAttribute('data-w')); });
  }

  function answer(w, sure, again, picked) {
    var right = picked === w.w, r = rec(w), n = box.querySelector('.count').textContent;
    if (!again) {
      q.first[w.w] = { w: w, right: right, sure: sure }; q.done++;
      st.w[w.w] = { n: right ? (sure ? r.n + 1 : r.n) : 0, m: right ? 0 : 1, r: st.r }; save();
    }
    q.line.shift(); if (!right) q.line.splice(Math.min(2, q.line.length), 0, w);   // back after 2 others
    q.seen.push({ w: w, sure: sure, again: again, picked: picked, right: right, count: n });
    reveal(q.seen[q.at]);
  }

  function reveal(x) {
    var w = x.w, last = q.at === q.seen.length - 1 && !q.line.length;
    show('<section class="card two"><p class="count">' + x.count + '</p><div class="story"><p>' + sentence(w, true) + '</p></div><h2>' + (x.right ? 'Yes.' : 'Not yet. You picked ' + esc(x.picked) + '.') + '</h2>' +
      '<div id="work"><p class="wp-word">' + esc(w.w) + '</p><p class="wp-say">Say it: ' + esc(w.say) + '<br>Lab manual page ' + esc(w.pg) + '</p>' +
      (parts && w.p ? '<p class="wp-parts">' + w.p.map(function (y) { return '<b>' + esc(y[0]) + '</b> = ' + esc(y[1]); }).join(' &nbsp;+&nbsp; ') + '</p>' : '') +
      '<div class="row"><button type="button" class="plain" id="hear">🔊 ' + (D.sounds ? 'Hear the word' : 'Hear it') + '</button>' + (D.sounds ? '<button type="button" class="plain" id="mean">🔊 Word and meaning</button>' : '') + (canRec() ? '<button type="button" class="plain" id="rec">🎤 Record yourself</button>' : '') + '</div><p>Say it out loud 2 times.</p></div>' +
      '<div class="feedback ' + (x.right ? 'good' : 'hint') + '" role="status"></div>' + nav(last ? 'See how you did' : 'Next word') + '</section>', true);
    box.querySelector('.feedback').textContent = x.right ? (x.again ? 'You got it this time. It comes back in a later round.' : x.sure ? 'Right, and you were not guessing.' : 'Right, but you were guessing. It comes back in a later round.')
      : (x.sure === 2 ? 'You felt sure, so study this word first. It comes back in this round.' : 'It comes back in this round.');
    on('#hear', function (b) { if (D.sounds) play(idOf(w) + '-say', b, w); else hear(w); }); on('#mean', function (b) { play(idOf(w), b, w); }); on('#rec', record); on('#back', back); on('#next', next);
    document.getElementById('next').focus({ preventScroll: true });
  }

  function end() {
    var f = Object.keys(q.first).map(function (k) { return q.first[k]; });
    var get = function (right, sure) { return f.filter(function (x) { return x.right === right && (x.sure === 2) === sure; }).map(function (x) { return x.w.w; }); };
    var sr = get(true, true), sw = get(false, true), n = sr.length + sw.length;
    var part = function (t, list, c) { return list.length ? '<div' + (c ? ' class="first"' : '') + '><p><b>' + t + '</b></p><p>' + list.map(esc).join(', ') + '</p></div>' : ''; };
    show('<section class="card"><h2>You got <em>' + f.filter(function (x) { return x.right; }).length + ' of ' + f.length + '</em> on the first try</h2><p>' +
      (n ? 'You felt sure of ' + n + '. You got ' + sr.length + ' of those right.' : 'You did not feel sure of any yet. That is normal for new words.') + '</p><div class="wp-res">' +
      part('Study first: you felt sure, but missed it', sw, 1) + part('Practice: not sure, and missed it', get(false, false)) +
      part('Right, but not sure yet', get(true, false)) + part('Sure and right', sr) + '</div>' +
      '<p>You can stop here. The words you are still learning come back next time.</p><div class="nav"><button type="button" class="plain" id="back">← Back</button><button type="button" class="plain" id="stop">Stop for now</button><button type="button" id="more">5 more words →</button></div></section>', true);
    on('#back', back);
    on('#more', function () { start(pick()); }); on('#stop', function () { home(true); });
  }

  // Sound: a recording of this exact word when there is one, otherwise the device's own voice
  function speak(w) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(w.w); u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u); }
  function hear(w) {
    if (audio) audio.pause();
    if (!w.a) return speak(w);
    var once = false, back = function () { if (!once) { once = true; speak(w); } };
    audio = new Audio('https://ssl.gstatic.com/dictionary/static/sounds/20200429/' + w.a + '--_us_1.mp3');
    audio.onerror = back; var p = audio.play(); if (p) p.catch(function (e) { if (e.name !== 'AbortError') back(); });
  }

  // Our own recordings. A second tap stops the sound; a new sound or a new screen stops it too
  var ours = null;
  function idOf(w) { return w.w.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function hush() { if (audio) audio.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); if (ours) { ours.b.textContent = ours.t; ours = null; } }
  function play(name, b, w) {
    var same = ours && ours.b === b; hush(); if (same) return;
    var me = ours = { b: b, t: b.textContent }, a = audio = new Audio(D.sounds + name + '.mp3');
    b.style.minWidth = b.offsetWidth + 'px'; b.textContent = '⏹ Stop';
    a.onended = function () { if (ours === me) hush(); };
    a.onerror = function () { if (ours !== me) return; hush(); if (w) speak(w); };
    var p = a.play(); if (p) p.catch(function (e) { if (e.name !== 'AbortError') a.onerror(); });
  }

  // Record and listen back. The recording stays in this page's memory: never saved, never sent.
  function canRec() { return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function stopRec() { clearTimeout(timer); if (mr && mr.state === 'recording') mr.stop(); mr = null; }
  function record(b) {
    if (mr) return stopRec();
    hush();
    b.disabled = true;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      var off = function () { s.getTracks().forEach(function (t) { t.stop(); }); };
      if (!document.body.contains(b)) return off();
      var bits = []; mr = new MediaRecorder(s); b.disabled = false; b.textContent = '⏹ Stop and listen';
      mr.ondataavailable = function (e) { bits.push(e.data); };
      mr.onstop = function () {
        off(); if (!document.body.contains(b)) return;
        b.textContent = '🎤 Record again';
        var u = URL.createObjectURL(new Blob(bits, { type: bits[0] && bits[0].type })), a = new Audio(u); a.onended = function () { URL.revokeObjectURL(u); }; a.play().catch(function () {});
      };
      mr.start(); timer = setTimeout(stopRec, 5000);
    }).catch(function () { b.disabled = true; b.textContent = 'Microphone is off'; });
  }

  home(false);
})();

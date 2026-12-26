/* Add my syllabi: the screen. Pick a class, give the syllabus (file, paste, typing, voice), check the list, "Add these dates".
 *   syllabus-read.js   a file becomes text, on this device     syllabus-parse.js   text becomes a list of dates
 *   syllabus-photo.js  a photo or a scan becomes text, on this device. Its rows are never sure: each one is asked, with its piece of the photo
 *   plan-dates.js      StudyPlan.addDates() puts the checked list in the plan (see docs/agent-1.md)
 * The file and its text live only in this page: never sent, never saved, gone after "Add these dates" and when the page is left. Saved are only the accepted dates, each with its one line.
 * Not sure rows come first and must be answered. A row the student did not accept never goes into the plan.
 */
(function () {
'use strict';
var P = window.SyllabusParse, R = window.SyllabusRead, F = window.SyllabusPhoto, app = document.getElementById('app');
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var KIND = { 'lecture-exam': ['Lecture exam', '#a3140a', 'lecture exams'], 'lab-exam': ['Lab exam', '#8a4b00', 'lab exams'], practical: ['Lab practical', '#8a4b00', 'lab practicals'], final: ['Final exam', '#a3140a', 'final exams'], quiz: ['Quiz', '#7a1f4b', 'quizzes'], assignment: ['Homework or paper', '#1a4fbf', 'things to hand in'], project: ['Project', '#1a4fbf', 'projects'], presentation: ['Presentation', '#5b2fb0', 'presentations'], reading: ['Reading', '#50606b', 'readings'], 'no-class': ['No class', '#016836', 'times without class'] };
var EXAMS = /^(quiz|lecture-exam|lab-exam|practical|final)$/;
var SEM = { name: 'Spring 2027', first: '2027-01-27', last: '2027-05-10', break1: '2027-03-22', break2: '2027-03-28', finals1: '2027-05-11', finals2: '2027-05-14' };   // shared/semester.json wins, if it is there
var EX = 'PSYC 101 Introduction to Psychological Science\nSpring 2027. Monday and Wednesday 1:00-2:15 pm\nQuiz 1: Mon, Feb 8\nPaper 1 due Wed, Feb 17 (50 pts)\nExam 1: Wed, Mar 3\nSpring break: March 22-28\nExam 2: Tuesday, April 14\nFinal exam: Wed, May 12, 1:00 pm';
var courses = null, S = null, pick = '', undo = [], nid = 0, voice = null, tick = 0, shots = [];

// ---- the plan of the student: one small adapter. Without plan-dates.js nothing is saved, and the page says so ----
var Plan = {
  on: function () { return !!(window.StudyPlan && window.StudyPlan.addDates); },
  classes: function () { try { return this.on() ? window.StudyPlan.classes() : []; } catch (e) { return []; } },
  add: function (l, o) { return window.StudyPlan.addDates(l, o); },
  set: function (c, f) { return window.StudyPlan.setClass(c, f); },
  meets: function (c) { return this.on() && window.StudyPlan.meets ? window.StudyPlan.meets(c) : null; },
  days: function (course, lab) {   // the days the student has this class
    var x = {}; try { x = JSON.parse(localStorage.getItem('bios101.studyPlan.v1')) || {}; } catch (e) { /* no plan yet */ } var d = [];
    (x.items || []).forEach(function (it) { if (it.cat === 'class' && same(it.name, course) && / lab$/i.test(it.name) === !!lab) (it.days || []).forEach(function (n) { if (d.indexOf(n) < 0) d.push(n); }); }); if (lab && same(course, 'BIOS 101') && x.set && x.set.day) d = [x.set.day]; return d;
  }
};
function same(a, b) { function k(s) { var m = String(s || '').match(/^\s*([a-z]{2,5})[ -]?(\d{3})/i); return m ? (m[1] + m[2]).toUpperCase() : String(s || '').trim().toUpperCase(); } return k(a) === k(b); }

function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function date(k) { var a = k.split('-'); return DAYS[P.wday(k)] + ', ' + MON[a[1] - 1] + ' ' + (+a[2]) + (a[0] !== SEM.first.slice(0, 4) ? ', ' + a[0] : ''); }
function short(k) { var a = k.split('-'); return MON[a[1] - 1] + ' ' + (+a[2]); }
function clock(t) { var h = +t.slice(0, 2); return (h % 12 || 12) + t.slice(2) + (h < 12 ? ' AM' : ' PM'); }
function n1(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
function say(t) { el('say').textContent = t; }
function btn(attr, t, c) { return '<button type="button" class="b' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
function show(h, t) { app.innerHTML = h; window.scrollTo(0, 0); var q = app.querySelector('[data-h]'); if (q) { q.tabIndex = -1; q.focus({ preventScroll: true }); } if (t) say(t); }
function on(id, f) { if (el(id)) el(id).onclick = f; }

// ---- the first screen: the ways in, the classes, a full example ----
function ways(err) {
  return '<section class="card ways" id="ways"><h2 data-h>' + (pick ? 'The syllabus of ' + esc(pick) : 'Give me one syllabus') + '</h2><p>I find the exams, quizzes and due dates. <b>Your file stays on this device.</b></p><div class="row">'
    + btn('id="bFile"', '📄 Choose a file', 'go big') + btn('id="bPhoto"', '📷 ' + (touch() ? 'Take a photo' : 'Photo or scan')) + btn('id="bPaste"', 'Paste or type') + (canHear() ? btn('id="bVoice"', '🎤 Read it aloud') : '') + (pick ? btn('id="bAny"', 'Not ' + esc(pick)) : '') + '</div><p>PDF, Word, text, a photo or a scan.' + (canHear() ? '' : ' This browser cannot listen, so there is no voice here.') + '</p><input type="file" id="cam" hidden accept="image/*"' + (touch() ? ' capture="environment"' : ' multiple') + '><input type="file" id="file" hidden multiple accept="image/*,.pdf,.docx,.txt,.csv,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></section>' + (err || '');
}
function touch() { return matchMedia('(pointer: coarse)').matches; }
function canHear() { return !!(window.Speak && (window.SpeechRecognition || window.webkitSpeechRecognition)); }
function cards() {
  var l = Plan.classes(); if (!l.length) l = [{ course: 'BIOS 101', dates: 0 }];
  return '<section class="card"><h2>My classes</h2><ul class="cls" id="classes">' + l.map(function (c) {
    var a = c.syllabus === 'added', no = c.syllabus === 'none', d = esc(c.course);
    return '<li data-course="' + d + '" class="' + (a ? 'added' : '') + (same(pick, c.course) && pick ? ' on' : '') + '"><b>' + d + '</b><span class="st">' + (a ? '✓ Added' : no ? 'I have no syllabus' : 'Not yet') + (c.dates ? ', ' + n1(c.dates, 'date') + ' in my plan' : '') + '</span><div class="row">' + btn('data-add', a ? 'Add a newer one' : 'Add syllabus') + (a ? '' : btn('data-none aria-pressed="' + no + '"', 'I have no syllabus')) + '</div></li>';
  }).join('') + '</ul><p>Your class is not here? Give the syllabus. I read the name of the class.</p></section>';
}
function example() {
  var r = P.parse(EX, { sem: SEM, courses: courses }); r.rows.forEach(function (x, i) { x.id = 'ex' + i; });
  return '<section class="card" id="example"><h2>Example: this syllabus gave these dates</h2><div class="two"><div class="paper">' + esc(EX) + '</div><ul class="dates">' + r.rows.map(function (x) { return line(x, x.sure ? '' : '<span class="q1">Not sure: ' + esc(why(x)) + ' You decide.</span>'); }).join('') + '</ul></div></section>';
}
function home(err) { S = null; shots = []; end(); show(ways(err) + '<div class="two even">' + cards() + example() + '</div>'); wireWays(); }
function wireWays() {
  on('bFile', function () { el('file').click(); }); on('bPhoto', function () { el('cam').click(); }); ['file', 'cam'].forEach(function (id) { if (el(id)) el(id).onchange = function () { if (this.files[0]) take(this.files); }; });
  on('bPaste', paste); on('bVoice', talk); on('bAny', function () { pick = ''; home(); });
  app.querySelectorAll('[data-way]').forEach(function (b) { b.onclick = function () { ({ paste: paste, voice: talk, file: function () { home(); el('file').click(); }, photo: function () { home(); el('cam').click(); } })[b.dataset.way](); }; });
  app.querySelectorAll('#classes [data-add]').forEach(function (b) { b.onclick = function () { pick = b.closest('li').dataset.course; home(); say('The syllabus of ' + pick); }; });
  app.querySelectorAll('#classes [data-none]').forEach(function (b) { b.onclick = function () { var c = b.closest('li').dataset.course, no = b.getAttribute('aria-pressed') !== 'true'; if (!Plan.on() || !Plan.set(c, { syllabus: no ? 'none' : '' })) return stopNote('This was not saved. Your browser is full, or it blocks saving.'); home(); }; });
}
function stopNote(t) { var d = el('stop') || document.createElement('p'); d.id = 'stop'; d.className = 'card stop'; d.setAttribute('role', 'alert'); d.textContent = t; app.insertBefore(d, app.firstChild); d.scrollIntoView({ block: 'nearest' }); }

// ---- a file ----
var FAIL = {
  blur: ['I cannot read this photo', 'The letters are too blurry, too dark or too small. There may be exams in it.</p><p>Lay it flat. Use good light. Hold still.'], scan: ['This file is a picture of the pages', 'I could not read the letters in it. There may be exams in it.'], longscan: ['This scan is long', 'I can read 20 pages of a scan. Take photos of the pages with the dates.'], slow: ['This takes too long on this device', 'I stopped. Paste the text, or use a computer. There may be exams in it.'], heic: ['This browser cannot open this kind of photo', 'It is a HEIC photo. Take a new one with “Take a photo”, or save it as JPG.'], photobroken: ['I cannot open this photo', 'It may be damaged. Take a new one.'], nophoto: ['The letter reader did not load', 'Check your connection and try again. Or paste the text.'], locked: ['This file has a password', 'Open it with the password, copy the text, and paste it here.'],
  big: ['This file is too big', 'I can read up to 20 MB and 60 pages. Is it the syllabus?'], broken: ['I cannot open this file', 'It may be damaged. Download it again, or paste the text.'], oldword: ['This is an old Word file (.doc)', 'Save it as .docx or PDF, or copy the text and paste it here.'],
  type: ['I cannot read this kind of file', 'I can read PDF, Word (.docx), text and photos.'], empty: ['There is no text in this file', 'Is it the right one?'], oldbrowser: ['This browser cannot open Word files', 'Save the syllabus as a PDF, or paste the text.'], noreader: ['The PDF reader did not load', 'Check your connection and try again. Or paste the text.']
};
function fail(code, again) { var f = FAIL[code] || FAIL.broken; home('<section class="card stop" id="fail" data-code="' + code + '" role="alert"><h2>' + f[0] + '</h2><p>' + f[1] + '</p><div class="row">' + (again ? btn('data-way="again"', 'Try again', 'go') : '') + btn('data-way="paste"', 'Paste or type', again ? '' : 'go') + (canHear() ? btn('data-way="voice"', '🎤 Read it aloud') : '') + (/blur|slow|heic|photo|scan/.test(code) ? btn('data-way="photo"', '📷 A new photo') : '') + btn('data-way="file"', 'Another file') + '</div></section>'); if (again) app.querySelector('[data-way=again]').onclick = again; el('fail').scrollIntoView({ block: 'nearest' }); }
function isPhoto(f) { return /^image\//.test(f.type || '') || /\.(png|jpe?g|heic|heif|webp|gif|bmp|tiff?)$/i.test(f.name || ''); }
function take(files) {
  var l = [].slice.call(files), ph = l.filter(isPhoto), file = l[0]; if (ph.length) { addPhotos(ph); return; }
  var me = busy('Reading your syllabus…', 'On this device.');
  R.read(file, { progress: function (i, n) { if (me === tick && el('prog')) el('prog').textContent = 'Page ' + i + ' of ' + n; } }).then(function (x) { if (me === tick) check(x.text, { blank: x.blank, file: x.blank && x.blank.length ? file : null }); }, function (e) { if (me !== tick) return; if (e.code === 'scan' && /pdf$/i.test(file.name + file.type)) scan(file); else fail(e.code || 'broken'); });
}
function busy(h, t) { var me = ++tick; show('<section class="card" id="busy"><h2 data-h>' + h + '</h2><p id="prog" role="status">' + t + '</p><div class="bar" aria-hidden="true"><i id="bar"></i></div><div id="late"></div><div class="row">' + btn('id="bStop"', 'Stop') + '</div></section>'); on('bStop', function () { tick++; F.stop(); if (shots.length) photos(); else home(); }); return me; }

// ---- photos: look at them, turn them, cut them. Then the letters are read here, on this device ----
function addPhotos(l) {
  var me = ++tick, bad = ''; if (!el('shots')) show('<section class="card" id="busy"><h2 data-h>Opening your photo…</h2></section>'); l = l.slice(0, Math.max(0, 10 - shots.length));
  l.reduce(function (q, f) { return q.then(function () { return F.open(f); }).then(function (p) { if (me === tick) shots.push(p); }, function (e) { bad = e.code || 'photobroken'; }); }, Promise.resolve()).then(function () { if (me !== tick) return; if (!shots.length) fail(bad || 'photobroken'); else photos(bad ? FAIL[bad][0] + '.' : ''); });
}
function photos(note, cut) {
  var many = shots.length > 1; end(); show('<section class="card" id="shots"><h2 data-h>' + (many ? 'Your ' + shots.length + ' pages' : 'Your photo') + '</h2>' + (note ? '<p class="err" role="alert">' + note + '</p>' : '') + '<ul class="tips"><li>Lay it flat.</li><li>Good light.</li><li>One page at a time.</li></ul><p>I read printed letters, not handwriting.</p><div class="shots">' + shots.map(function (p, i) {
    var n = many ? ' page ' + (i + 1) : ''; return '<figure data-shot="' + i + '"><canvas role="img" aria-label="Your photo' + n + '"></canvas><figcaption>' + (many ? '<b>Page ' + (i + 1) + '</b>' : '') + '<div class="row">' + (cut === i ? [['t', 'top'], ['b', 'bottom'], ['l', 'left'], ['r', 'right']].map(function (k) { return btn('data-cut="' + k[0] + '" aria-label="Cut a strip off the ' + k[1] + '"', 'Cut ' + k[1]); }).join('') + btn('data-whole', 'Put it back') + btn('data-cutok', 'Done', 'go') : btn('data-turn aria-label="Turn' + n + '"', '↻ Turn') + btn('data-crop', 'Cut the edges') + btn('data-drop', many ? 'Take it out' : 'Not this one')) + '</div></figcaption></figure>';
  }).join('') + '</div></section><section class="card end"><div class="row">' + btn('id="bRead"', many ? 'Read the ' + shots.length + ' pages' : 'Read it', 'go big') + (shots.length < 10 ? btn('id="bPage"', '+ Another page') : '') + btn('id="bHome"', 'Back') + '</div></section><input type="file" id="cam" hidden accept="image/*"' + (touch() ? '' : ' multiple') + '>');
  app.querySelectorAll('[data-shot]').forEach(function (f) {
    var i = +f.dataset.shot, p = shots[i], c = f.querySelector('canvas'); function paint() { var v = F.view(p, 900); c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); } paint(); function at(s, g) { f.querySelectorAll(s).forEach(function (b) { b.onclick = function () { g(b); }; }); } function again(n) { var y = window.scrollY; photos('', n); window.scrollTo(0, y); }
    at('[data-turn]', function () { var k = p.cut; p.cut = { t: k.l, r: k.t, b: k.r, l: k.b }; p.turn = (p.turn + 1) % 4; paint(); say('Turned.'); }); at('[data-crop]', function () { again(i); }); at('[data-cutok]', function () { again(); }); at('[data-drop]', function () { shots.splice(i, 1); if (shots.length) photos(); else home(); }); at('[data-whole]', function () { p.cut = { t: 0, r: 0, b: 0, l: 0 }; paint(); }); at('[data-cut]', function (b) { var k = b.dataset.cut, o = { t: 'b', b: 't', l: 'r', r: 'l' }[k]; if (p.cut[k] + p.cut[o] < .8) p.cut[k] += .05; paint(); });
  });
  on('bHome', function () { home(); }); on('bPage', function () { el('cam').click(); }); el('cam').onchange = function () { if (this.files[0]) addPhotos([].slice.call(this.files)); }; on('bRead', function () { letters(shots, 'blur', function (x) { shots = []; check(x.text, { photo: x }); }); });
}
function letters(pages, bad, done) {   // reads the pages one after the other. Slow devices get a way out early
  var me = busy('Reading the letters…', 'On this device. The first time takes longer.'), t0 = Date.now(), last = 0;
  var z = setInterval(function () { if (me !== tick) { clearInterval(z); return; } if (Date.now() - t0 > 25000 && el('late') && !el('late').firstChild) { el('late').innerHTML = '<p><b>This is slow on this device.</b> You can wait, or do it another way.</p><div class="row">' + btn('id="lPaste"', 'Paste or type') + (canHear() ? btn('id="lVoice"', '🎤 Read it aloud') : '') + '</div>'; on('lPaste', function () { tick++; F.stop(); shots = []; paste(); }); on('lVoice', function () { tick++; F.stop(); shots = []; talk(); }); } }, 500);
  F.read(pages, { progress: function (i, n, p, w) { if (me !== tick || !el('prog')) return; var all = (i - 1 + p) / n; if (all > last) last = all; el('bar').style.width = Math.round(last * 100) + '%'; el('prog').textContent = w ? 'Getting the letter reader. The first time takes longer.' : (n > 1 ? 'Page ' + i + ' of ' + n + ', ' : '') + Math.round(p * 100) + '%'; } }).then(function (x) {
    clearInterval(z); if (me !== tick) return; F.stop(); if (!x.pages.some(function (p) { return p.ok; })) { fail(bad); return; } done(x);
  }, function (e) { clearInterval(z); if (me === tick) { F.stop(); if (e.code === 'noreader') { var l = shots; fail('nophoto', function () { shots = l; letters(pages, bad, done); }); } else fail(e.code || 'photobroken'); } });
}
function scan(file, nums, done) { var me = busy('This file is a scan…', 'I read the letters from the picture.'); R.pictures(file, nums).then(function (l) { if (me === tick) letters(l, 'scan', done || function (x) { check(x.text, { photo: x }); }); }, function (e) { if (me === tick) fail(e.code || 'broken'); }); }
function unsure(rows, ph) { rows.forEach(function (x) { x.sure = false; x.why = x.why.concat(['photo']); x.crop = ph.crop(x.src, x.name); x.hard = ph.hard(x.src); }); return rows; }

// ---- paste or type ----
function paste() {
  var clip = navigator.clipboard && navigator.clipboard.readText;
  show('<section class="card ways"><h2 data-h>' + (pick ? 'Paste the syllabus of ' + esc(pick) : 'Paste the syllabus') + '</h2><p>Copy all of it: the name of the class and the table with the dates. Or type one date on each line.</p><label class="f wide">The text<textarea id="text" rows="8" autocomplete="off" spellcheck="false" placeholder="' + esc('CHEM 102, Spring 2027\nQuiz 1: Tue, Feb 9\nExam 1: Tue, Feb 23') + '"></textarea></label><p id="tErr" class="err" role="alert"></p><div class="row">' + btn('id="bFind"', 'Find the dates', 'go big') + (clip ? btn('id="bClip"', 'Paste what I copied') : '') + btn('id="bHome"', 'Back') + '</div></section>');
  if (matchMedia('(min-width: 900px)').matches) el('text').focus();
  on('bClip', function () { navigator.clipboard.readText().then(function (t) { el('text').value = t; }, function () { el('tErr').textContent = 'The browser did not allow it. Hold your finger on the box and choose Paste.'; }); });
  on('bHome', function () { home(); }); on('bFind', function () { var t = el('text').value; if (!t.trim()) { el('tErr').textContent = 'Paste or type the syllabus first.'; el('text').focus(); return; } check(t, {}); });
}

// ---- the voice: speak.js listens, this page reads the words. First the notice, then the microphone ----
function talk() {
  show('<section class="card ways"><h2 data-h>Before you talk</h2><p>Your browser turns your voice into words. For that, it may send your voice to its maker.</p><p>In Chrome, that is Google.</p><p>This site never gets your voice.</p><p><b>Rather not?</b> Paste or type. It works just as well.</p><div class="row">' + btn('id="bMic"', '🎤 OK, use my voice', 'go big') + btn('id="bPaste"', 'Paste or type') + btn('id="bHome"', 'Back') + '</div></section>');
  on('bHome', function () { home(); }); on('bPaste', paste); on('bMic', listen);
}
function listen() {
  show('<section class="card"><h2 data-h>Read the dates aloud</h2><p>Say what it is, then the day: “Quiz one is February ninth. Exam one is February twenty-third.”</p></section><div id="voice"></div><section class="card end"><p id="vCount" role="status">No dates yet.</p><div class="row">' + btn('id="bDone" disabled', 'Check the dates', 'go big') + btn('id="bHome"', 'Back') + '</div></section>');
  var box = el('voice'), last = '', cat = {}; ['class', 'practice', 'sleep', 'other', 'work', 'study', 'srs', 'brk', 'meal', 'well', 'fun'].forEach(function (k) { cat[k] = [k, '#014a27']; });
  function words() { return el('words') ? el('words').value : last; }
  window.Speak.open(box, { first: false, plan: { set: { wake: '07:00', sleep: '23:00' }, items: [], own: [], ex: {} }, sem: SEM, cat: cat, extras: [], edit: function (a, f) { f(null); }, hand: function () {}, back: function () { last = words(); }, done: function () {} });
  if (el('qh')) el('qh').textContent = pick || 'Your syllabus';
  voice = setInterval(function () { var w = words(); if (w === last) return; last = w; var n = P.parse(w, opt({ spoken: true })).rows.length; el('vCount').textContent = n ? 'I have ' + n1(n, 'date') + '. Keep going, or check them.' : 'No dates yet.'; el('bDone').disabled = !w.trim(); }, 400);
  function off() { clearInterval(voice); var b = el('sBack'); if (b) b.click(); voice = null; } on('bHome', function () { off(); home(); }); on('bDone', function () { off(); check(last, { spoken: true }); });
}
function end() { if (voice) { clearInterval(voice); voice = null; if (el('sBack')) el('sBack').click(); } }

// ---- check, then add ----
function opt(o) { return Object.assign({ sem: SEM, courses: courses, course: pick }, o); }
function check(text, o) {
  var q = opt(o), r = P.parse(text, q), c = pick || r.cls.course, lab = r.rows.some(function (x) { return x.kind === 'lab-exam' || x.kind === 'practical'; }) || /\blab(?:oratory)?\s+syllabus\b/i.test(text.slice(0, 1500)), d = r.cls.course || c ? Plan.days(r.cls.course || c, lab) : [];
  if (d.length && !r.cls.days.length) { q.days = d; r = P.parse(text, q); }
  delete q.photo; delete q.file; var ph = o.photo; if (ph) unsure(r.rows, ph);
  S = { text: text, o: q, r: r, photo: ph, file: o.file, course: c, rows: [], out: [], blank: o.blank || ph && ph.pages.map(function (p, i) { return p.ok ? 0 : i + 1; }).filter(Boolean) || [], lab: lab, final: '', edit: '', chips: {} };
  var mt = r.cls.meets; S.meet = { days: mt ? mt.days.slice() : [], start: mt ? mt.start : '', end: mt ? mt.end : '', found: !!mt, also: (mt && mt.also || []).map(function (x, i, l) { return { kind: x.kind, days: x.days, start: x.start, end: x.end, on: l.filter(function (y) { return y.kind === x.kind; }).length === 1 }; }) };
  S.rows = r.rows.map(function (x) { x.id = 'r' + (++nid); x.st = x.sure ? 'ok' : 'ask'; return x; });
  if (!S.rows.length && !r.unused.length) { none(); return; } if (ph) hazy(ph); draw(true); say('I found ' + n1(S.rows.length, 'date') + '.');
}
function hazy(ph) {   // what the photo shows, but the reader is not sure of
  S.r.unused.forEach(function (u) { if (!u.crop && u.src) u.crop = ph.crop(u.src, ''); }); var used = S.rows.concat(S.r.unused, S.r.topics).map(function (x) { return x.src || ''; }); ph.poor(used).forEach(function (c) { S.r.unused.push({ src: '', crop: c, why: 'hazy' }); });
}
function none() {
  var t = S.r.topics.length, ph = S.photo; S.text = '';
  home('<section class="card stop" id="none" role="alert"><h2>I found no dates of exams or homework</h2><p>' + (t ? 'I saw ' + n1(t, 'day') + ' with only a topic.' : 'Is this the syllabus? The dates may be on another page or in another file.') + '</p><p>That does not mean there are none.</p><div class="row">' + btn('data-way="paste"', 'Paste or type', 'go') + (ph ? btn('data-way="photo"', '📷 A new photo') : '') + btn('data-way="file"', 'Another file') + '</div></section>');
}
function has(x, w) { return x.why.indexOf(w) > -1; }
function why(x) {
  if (has(x, 'tba')) return 'The syllabus gives no day yet.'; if (x.week) return 'The syllabus says only “Week ' + x.week + '”.'; if (!x.date && x.from) return 'The syllabus gives a week, ' + short(x.from) + ' to ' + short(x.to) + '.';
  if (has(x, 'day')) return 'The syllabus says ' + (x.wd > -1 ? LONG[x.wd] : 'another weekday') + ', but ' + short(x.date) + ' is a ' + LONG[P.wday(x.date)] + '.'; if (has(x, 'out')) return 'This day is outside the semester.'; if (has(x, 'order')) return 'Is it ' + short(x.date) + (x.alt ? ' or ' + short(x.alt) : '') + '?';
  if (has(x, 'range')) return 'The syllabus gives a week, ' + short(x.from) + ' to ' + short(x.to) + '. Your class meets on ' + LONG[P.wday(x.date)] + '.'; if (has(x, 'break')) return 'This day is in a break.'; if (has(x, 'weekend')) return 'This is a ' + LONG[P.wday(x.date)] + '.'; if (has(x, 'classday')) return 'This is a ' + LONG[P.wday(x.date)] + '. The class meets on other days.';
  if (has(x, 'opens')) return 'The syllabus gives only the day it opens.'; if (has(x, 'blank')) return 'The day stands on another line.'; if (has(x, 'many')) return 'There is more than one thing or day in this line.'; if (has(x, 'kind')) return 'Is this something to hand in or to do on this day?'; if (has(x, 'repeat')) return 'It repeats.'; if (has(x, 'photo')) return x.hard ? 'This is hard to read. Look closely.' : 'Is this what the paper says?'; return 'Please check it.';
}
function hue(kind) { return S && S.course && window.StudyPlan && window.StudyPlan.ink ? window.StudyPlan.ink(S.course) : KIND[kind][1]; }   // the color of the class, as in the planner
function line(x, more, act) {
  var k = KIND[x.kind], d = x.date ? date(x.date) + (x.to && x.to !== x.date && x.kind === 'no-class' ? ' to ' + date(x.to) : '') : x.week ? 'Week ' + x.week : x.from ? short(x.from) + ' to ' + short(x.to) : 'No day yet';
  return '<li data-row="' + x.id + '" style="--c:' + hue(x.kind) + '"><div class="main"><span class="d">' + d + '</span> <span class="kd">' + k[0] + '</span> <b>' + esc(x.name) + '</b>' + (x.time ? ', ' + clock(x.time) : '') + (x.open && x.open !== x.date ? ', opens ' + short(x.open) : '') + (x.pts ? ', ' + x.pts + ' points' : '') + (x.src ? '<span class="src">' + esc(x.src) + '</span>' : '<span class="src">You added this.</span>') + '</div>' + (more || '') + (act || '') + (S && S.edit === x.id ? form(x) : '') + '</li>';
}
function form(x) {
  return '<div class="edit"><div class="fields"><label class="f">What is it?<select id="eKind">' + Object.keys(KIND).map(function (k) { return '<option value="' + k + '"' + (k === x.kind ? ' selected' : '') + '>' + KIND[k][0] + '</option>'; }).join('') + '</select></label><label class="f">Name<input id="eName" maxlength="80" autocomplete="off" value="' + esc(x.name) + '"></label><label class="f">Day<input type="date" id="eDate" min="' + SEM.first + '" max="' + SEM.finals2 + '" value="' + (x.date || '') + '"></label><label class="f">Time, if you know it<input type="time" id="eTime" value="' + (x.time || '') + '"></label></div><p class="err" id="eErr" role="alert"></p><div class="row">' + btn('id="eSave"', 'Save', 'go') + (x.fresh ? '' : btn('id="eOut"', 'Take it out')) + btn('id="eNo"', 'Cancel') + '</div></div>';
}
function ask(x) {   // one question for one row
  var h = '', w = why(x); if (x.moved) return '<li data-row="' + x.id + '"><p class="q1">' + esc(x.name) + ' has another day now. Which one is right?</p>' + src(x) + '<div class="row">' + btn('data-new', 'New: ' + date(x.date) + (x.time ? ', ' + clock(x.time) : ''), 'go') + btn('data-old', 'Old: ' + date(x.moved.date) + (x.moved.time ? ', ' + clock(x.moved.time) : '')) + btn('data-both', 'Both') + '</div></li>';
  if (!x.date && x.from) for (var d = x.from; d <= x.to; d = P.plus(d, 1)) h += btn('data-pick="' + d + '"', date(d)); else if (x.date && has(x, 'order') && x.alt) h = btn('data-pick="' + x.date + '"', date(x.date)) + btn('data-pick="' + x.alt + '"', date(x.alt)); else if (x.date && !has(x, 'out')) h = btn('data-yes', has(x, 'kind') ? 'Yes, add it' : 'Yes, ' + date(x.date), 'go');
  return '<li data-row="' + x.id + '"><p class="q1"><span class="kd" style="--c:' + hue(x.kind) + '">' + KIND[x.kind][0] + '</span> ' + esc(x.name) + (x.date ? ': ' + date(x.date) + '?' : ': which day?') + '</p><p>' + esc(w) + '</p>' + src(x) + '<div class="row">' + h + btn('data-edit', x.date || x.from ? 'Another day' : 'I know the day', h ? '' : 'go') + btn('data-out', 'Leave it out') + '</div>' + (S.edit === x.id ? form(x) : '') + '</li>';
}
function src(x) { return (x.crop && x.crop.length ? '<span class="crop">' + x.crop.map(function (c) { return '<img alt="' + esc(c.t) + '" src="' + c.src + '" width="' + c.w + '" height="' + c.h + '">'; }).join('') + '</span>' : '') + (x.src ? '<span class="src">' + (x.crop && x.crop.length ? 'I read: ' : '') + esc(x.src) + '</span>' : ''); }
function group(l) {   // a quiz every Friday: one question for all its days
  var x = l[0], c = S.chips[x.rep]; return '<li data-group="' + x.rep + '"><p class="q1"><span class="kd" style="--c:' + hue(x.kind) + '">' + KIND[x.kind][0] + '</span> ' + esc(x.name) + ': ' + n1(l.length, 'date') + '. Is that right?</p>' + src(x) + (c ? '<p>Tap a day to leave it out.</p><div class="row">' + l.map(function (y) { return btn('data-chip="' + y.id + '" aria-pressed="' + !c[y.id] + '"', (c[y.id] ? '' : '✓ ') + short(y.date)); }).join('') + '</div>' : '<p>' + date(x.date) + ' to ' + date(l[l.length - 1].date) + ', without the days off.</p>') + '<div class="row">' + btn('data-all', c ? 'Take the marked days' : 'Yes, all ' + l.length, 'go') + (c ? '' : btn('data-each', 'Look at each day')) + btn('data-none', 'Leave them out') + '</div></li>';
}
function weekGroup(l) {   // a lab syllabus gives weeks: one tap for the day of the student
  var known = l.every(function (x) { return x.date && has(x, 'range'); }), n = known ? P.wday(l[0].date) : -1;
  return '<li data-weeks><p class="q1">' + n1(l.length, 'date') + ' give' + (l.length === 1 ? 's' : '') + ' only a week. ' + (known ? 'Is your class on ' + LONG[n] + '?' : 'Which day is your class?') + '</p><p>' + l.slice(0, 3).map(function (x) { return esc(x.name) + ', ' + short(x.from) + ' to ' + short(x.to); }).join('. ') + (l.length > 3 ? ' …' : '.') + '</p><div class="row">' + (known ? btn('data-wd="' + n + '"', 'Yes, ' + LONG[n], 'go') : '') + [1, 2, 3, 4, 5].filter(function (d) { return d !== n; }).map(function (d) { return btn('data-wd="' + d + '"', LONG[d]); }).join('') + btn('data-wd="-1"', 'One by one') + '</div></li>';
}
function clash(l) { var x = l[0]; return '<li data-clash="' + x.clash + '"><p class="q1">' + esc(x.name) + ' has ' + (l.length === 2 ? 'two' : l.length) + ' dates in this syllabus. Which one is right?</p>' + l.map(src).join('') + '<div class="row">' + l.map(function (y) { return btn('data-pick="' + y.date + '" data-id="' + y.id + '"', y.date ? date(y.date) + (y.time ? ', ' + clock(y.time) : '') : 'The week of ' + short(y.from)); }).join('') + btn('data-both', l.length === 2 ? 'Both are right' : 'All are right') + btn('data-none', l.length === 2 ? 'Leave both out' : 'Leave them out') + '</div></li>'; }

function list(x) {   // a row as the plan wants it. A break is one row for each weekday
  var b = { course: S.course, kind: x.kind, name: x.name, date: x.date, time: x.time || '', pts: x.pts || null, src: x.src || '', sure: true, _id: x.id }; if (x.useId) b.id = x.useId; if (x.both) b.both = true; if (x.kind !== 'no-class') return [b];
  var out = [], z = x.to && x.to > x.date ? x.to : x.date; for (var d = x.date; d <= z && out.length < 40; d = P.plus(d, 1)) if (z === x.date || (P.wday(d) > 0 && P.wday(d) < 6)) out.push(Object.assign({}, b, { date: d, both: true })); return out;
}
function compare() {   // what is in the plan already? What has another day there?
  S.rows.forEach(function (x) { delete x.moved; delete x.known; }); if (!Plan.on() || !S.course || S.r.old) return; var l = []; S.rows.forEach(function (x) { if (x.date && !(x.st === 'ask' && x.why.length)) l = l.concat(list(x)); }); if (!l.length) return;
  var d = Plan.add(l, { course: S.course, dry: true }), by = {}, add = {}; S.rows.forEach(function (x) { by[x.id] = x; }); d.added.forEach(function (a) { add[a.row._id] = 1; }); d.same.forEach(function (a) { if (!add[a.row._id] && !a.row.id && a.id) by[a.row._id].known = true; }); d.changed.forEach(function (a) { var x = by[a.row._id]; if (!x.keepOld) { x.moved = a.old; x.moved.id = a.id; x.st = 'ask'; } });
}
function open_() { return S.rows.filter(function (x) { return x.st === 'ask' && x.kind; }); }
function draw(top) {
  compare(); var r = S.r, old = r.old, rows = S.rows, A = [], Y = window.scrollY, h = '';
  var q = rows.filter(function (x) { return x.st === 'ask'; }), done = {}; function first(x) { return (EXAMS.test(x.kind) ? 0 : 1); }
  var wk = q.filter(function (x) { return x.from && !x.clash && !x.moved && (has(x, 'range')) && !S.single; }); if (wk.length > 2) { A.push(weekGroup(wk)); wk.forEach(function (x) { done[x.id] = 1; }); }
  var od = orders(); if (od.length > 1) od.forEach(function (x) { done[x.id] = 1; });   // one question at the top for all of them
  if (r.askYear && !S.yearOk) q.forEach(function (x) { if (x.date && x.why.filter(function (w) { return w !== 'photo'; }).join() === 'year') done[x.id] = 1; });
  q.slice().sort(function (a, b) { return first(a) - first(b); }).forEach(function (x) {
    if (done[x.id]) return; var l; if (x.moved) { A.push(ask(x)); return; } if (x.rep) { l = q.filter(function (y) { return y.rep === x.rep; }); if (l.length > 1) { l.forEach(function (y) { done[y.id] = 1; }); A.push(group(l)); return; } } if (x.clash) { l = q.filter(function (y) { return y.clash === x.clash; }); if (l.length > 1) { l.forEach(function (y) { done[y.id] = 1; }); A.push(clash(l)); return; } } A.push(ask(x));
  });
  var ok = rows.filter(function (x) { return x.st === 'ok'; }), sure = ok.filter(function (x) { return x.kind !== 'reading' && !x.known; }), reads = ok.filter(function (x) { return x.kind === 'reading' && !x.known; }), known = ok.filter(function (x) { return x.known; }), change = function () { return btn('data-edit', 'Change'); };
  h += '<div id="check" class="stack"><section class="card"><h2 data-h>' + (old ? 'This syllabus is not for ' + SEM.name : 'Check the dates') + '</h2>' + who() + '</section>';
  h += warn(); if (!old) {
    h += meetCard();
    var od2 = offDay(); if (A.length) h += '<section class="card"><h2>' + n1(A.length, 'question') + ' for you</h2>' + (od2.length > 1 ? '<div class="row">' + btn('id="bOffDay"', 'Yes to the ' + od2.length + ' dates that are not on class days', 'go') + '</div>' : '') + '<ul class="dates" id="ask">' + A.join('') + '</ul></section>';
    if (S.rule) h += '<section class="card note" id="rule"><p><b>Is every “' + KIND[S.rule.from][0] + '” in this class a “' + KIND[S.rule.to][0] + '”?</b> There ' + (S.rule.n === 1 ? 'is one more.' : 'are ' + S.rule.n + ' more.') + '</p><div class="row">' + btn('data-ruleyes', 'Yes, change ' + (S.rule.n === 1 ? 'it' : 'them') + ' too', 'go') + btn('data-ruleno', 'No') + '</div></section>';
    h += '<section class="card"><h2>' + (sure.length ? 'These look right' : 'Dates') + '</h2>' + (sure.length ? '<p>The line under each date is from your syllabus.</p>' : '') + '<ul class="dates wide" id="sure">' + sure.map(function (x) { return line(x, '', change()); }).join('') + (S.edit === 'new' ? '<li data-row="new">' + form(S.fresh) + '</li>' : '') + '</ul>'
      + (reads.length ? '<details id="reads"' + (S.openR ? ' open' : '') + '><summary>' + n1(reads.length, 'reading') + '</summary><div class="row" style="margin-bottom:6px">' + btn('data-noreads', 'Leave the readings out') + '</div><ul class="dates wide">' + reads.map(function (x) { return line(x, '', change()); }).join('') + '</ul></details>' : '')
      + (known.length ? '<details id="known"><summary>' + n1(known.length, 'date is', 'dates are') + ' already in your plan</summary><ul class="dates wide">' + known.map(function (x) { return line(x); }).join('') + '</ul></details>' : '')
      + '<div class="row">' + btn('id="bMore"', '+ Add one by hand') + (S.out.length ? btn('id="bBack"', '↶ Put back: ' + esc(S.out[S.out.length - 1].length > 1 ? S.out[S.out.length - 1].length + ' dates' : S.out[S.out.length - 1][0].name)) : '') + '</div></section>' + gaps();
  } else h += '<section class="card"><h2>What I found in it</h2><ul class="dates wide">' + rows.map(function (x) { return line(x); }).join('') + '</ul></section>';
  h += rest(); if (!old) h += foot(ok, known); app.innerHTML = h + '</div>'; wire(); if (top) { window.scrollTo(0, 0); var t = app.querySelector('[data-h]'); t.tabIndex = -1; t.focus({ preventScroll: true }); } else window.scrollTo(0, Y);
}
function who() {
  var c = S.r.cls, l = Plan.classes().map(function (x) { return x.course; }), w = ''; if (S.course && c.course && !same(S.course, c.course) && !S.sureCourse) return '<div class="note"><p><b>You picked ' + esc(S.course) + '. This syllabus says ' + esc(c.course) + '.</b></p>' + btn('data-class="' + esc(c.course) + '"', 'It is ' + esc(c.course), 'go') + btn('data-class="' + esc(S.course) + '"', 'It is ' + esc(S.course)) + '</div>';
  if (!S.course || S.asks) { if (c.course && l.indexOf(c.course) < 0) l.push(c.course); w = '<p><b>Which class is this?</b></p><div class="row">' + l.map(function (x) { return btn('data-class="' + esc(x) + '"', esc(x)); }).join('') + '</div><div class="row"><label class="f">Another class<input id="cName" autocomplete="off" placeholder="CHEM 102" value=""></label>' + btn('id="cGo"', 'Use this name') + '</div>'; return w; }
  return '<div class="row"><p class="grow"><b>' + esc(S.course) + '</b>' + (same(S.course, c.course) && c.title ? ' ' + esc(c.title) : '') + (c.instructor ? ', ' + esc(c.instructor) : '') + '</p>' + (S.r.old ? '' : btn('id="cAsk"', 'Another class')) + '</div>';
}
// when the class meets: from the syllabus, or asked here. Not asked for a lab syllabus, or for a class that has its days
function asksMeet() { if (!S.course || S.lab || !Plan.on()) return false; var x = Plan.meets(S.course); return !x || !x.days.length; }
function meetCard() {
  if (!asksMeet()) return ''; var m = S.meet;
  return '<section class="card" id="meets"><h2>When does ' + esc(S.course) + ' meet?</h2><p>' + (m.found ? 'I read this in your syllabus. Change it if it is wrong.' : 'Tap the days. Online, with no set time? Leave them off.') + '</p><div class="row" role="group" aria-label="Days">' + [1, 2, 3, 4, 5, 6].map(function (n) { return btn('data-md="' + n + '" aria-label="' + LONG[n] + '" aria-pressed="' + (m.days.indexOf(n) > -1) + '"', DAYS[n]); }).join('') + '</div><div class="fields"><label class="f">Starts<input type="time" id="mStart" value="' + m.start + '"></label><label class="f">Ends<input type="time" id="mEnd" value="' + m.end + '"></label></div>' + (m.also.length ? '<p>It also lists ' + (m.also.length > 1 ? 'these times. Keep yours.' : 'this time. Keep it if it is yours.') + '</p><div class="row" role="group" aria-label="Other class times">' + m.also.map(function (x, i) { return btn('data-also="' + i + '" aria-pressed="' + x.on + '"', (x.on ? '✓ ' : '') + alsoText(x)); }).join('') + '</div>' : '') + '</section>';
}
function alsoText(x) { return (x.kind === 'lab' ? 'Lab: ' : 'Discussion: ') + x.days.map(function (n) { return DAYS[n]; }).join(' ') + ', ' + clock(x.start) + ' to ' + clock(x.end); }
function meetBad() { var m = S.meet; return !asksMeet() || !m.days.length ? '' : !m.start || !m.end ? 'Fill in when ' + S.course + ' starts and ends, or take the days off.' : m.end <= m.start ? 'The class has to end after it starts.' : ''; }
function warn() {
  var r = S.r, h = ''; if (r.old) {
    var o = r.old, soft = o.how === 'weekday' || o.how === 'classday';
    h = '<h2>' + (o.how === 'term' || o.how === 'dates' ? 'It is from ' + (o.season ? o.season.charAt(0).toUpperCase() + o.season.slice(1) + ' ' : '') + o.year : o.how === 'classday' ? 'The dates do not fit the days of this class' : 'The weekdays do not fit ' + SEM.first.slice(0, 4) + (o.year ? '. They fit ' + o.year : '')) + '</h2><p>Its dates are not your dates, so I add none of them.</p><p>Look for the ' + SEM.name + ' syllabus.</p><div class="row">' + btn('data-way="file"', 'Another file', 'go') + btn('data-way="paste"', 'Paste or type') + (soft ? btn('id="notOld"', 'It is the ' + SEM.name + ' syllabus') : '') + '</div>';
  } else if (r.askYear && !S.yearOk) h = '<h2>Is this the ' + SEM.name + ' syllabus?</h2><p>I found no year in it.</p><div class="row">' + btn('id="yearYes"', 'Yes, ' + SEM.name, 'go') + btn('id="yearNo"', 'No, or not sure') + '</div>' + (S.yearNo ? '<p><b>Then do not use these dates.</b> Look for the new syllabus.</p>' : '');
  else { var m = orders(); if (m.length > 1) h = '<h2>How does this syllabus write a day?</h2><span class="src">' + esc(m[0].src) + '</span><div class="row">' + btn('data-order="1"', date(m[0].date), S.r.order ? 'go' : '') + btn('data-order="2"', date(m[0].alt)) + '</div><p>I use your answer for all ' + m.length + ' dates like this.</p>'; }
  if (S.photo && !r.old) h = '<p><b>I read this from a photo.</b> Some letters may be wrong or missing.</p><p>Look at the picture beside each date.</p>' + h;
  if (S.blank.length) h += S.file ? '<p><b>Page ' + S.blank.join(', ') + (S.blank.length > 1 ? ' are pictures.' : ' is a picture.') + '</b> There may be more dates.</p><div class="row">' + btn('id="bBlank"', 'Read ' + (S.blank.length > 1 ? 'these pages' : 'this page') + ' too', 'go') + '</div>' : '<p><b>I could not read page ' + S.blank.join(', ') + '.</b> Look there for more dates.</p>'; return h ? '<section class="card ' + (r.old ? 'stop' : 'note') + '" id="warn"><div>' + h + '</div></section>' : '';
}
function offDay() { return S.rows.filter(function (x) { return x.st === 'ask' && x.date && !x.clash && !x.moved && !x.rep && x.why.join() === 'classday'; }); }   // right dates, only not on a class day: one tap for all
function orders() { return S.rows.filter(function (x) { return x.st === 'ask' && has(x, 'order') && x.alt; }); }
function count(k) { return S.rows.filter(function (x) { return x.st !== 'out' && (k === 'exam' ? /exam|practical/.test(x.kind) && x.kind !== 'final' : x.kind === k); }).length; }
function gaps() {   // what seems to be missing
  var r = S.r, l = []; if (!count('final') && !r.noFinal && !S.final) l.push('<li><span><b>No final exam found.</b> Is there one?</span>' + btn('id="addFinal"', 'Add it', 'go') + btn('id="noFinal"', 'No final exam') + '</li>');
  if (r.says.quiz && count('quiz') < r.says.quiz) l.push('<li><span>The syllabus says <b>' + r.says.quiz + ' quizzes</b>. I found ' + count('quiz') + '.</span></li>'); if (r.says.exam && count('exam') + count('final') < r.says.exam) l.push('<li><span>The syllabus says <b>' + r.says.exam + ' exams</b>. I found ' + (count('exam') + count('final')) + '.</span></li>');
  return l.length ? '<section class="card" id="gaps"><h2>Is something missing?</h2><ul class="plain">' + l.join('') + '</ul></section>' : '';
}
function rest() {
  var r = S.r, h = ''; if (r.unused.length) h += '<section class="card" id="unused"><h2>I did not understand these</h2><p>Is there a date for you in them?</p><ul class="plain">' + r.unused.map(function (u, i) { return '<li><span>' + (u.crop ? src(u) : esc(u.src)) + (u.why === 'hazy' ? '<b>This is hard to read.</b>' : '') + (u.why === 'nodate' ? ' <b>I found no day for it.</b>' : '') + '</span>' + (r.old ? '' : btn('data-use="' + i + '"', 'Make it a date')) + '</li>'; }).join('') + '</ul></section>';
  if (r.topics.length) h += '<section class="card" id="topics"><details><summary>' + n1(r.topics.length, 'day has', 'days have') + ' only a topic</summary><ul class="plain">' + r.topics.map(function (u, i) { return '<li><span>' + esc(u.src) + '</span>' + (r.old ? '' : btn('data-top="' + i + '"', 'Make it a date')) + '</li>'; }).join('') + '</ul></details></section>'; return h;
}
function counted(l) { var n = {}, o = []; l.forEach(function (x) { n[x.kind] = (n[x.kind] || 0) + 1; }); Object.keys(KIND).forEach(function (k) { if (n[k]) o.push(n1(n[k], KIND[k][0].toLowerCase().replace('homework or paper', 'thing to hand in').replace('no class', 'time without class'), KIND[k][2])); }); return o.join(', '); }
function foot(ok, known) {
  var n = ok.length - known.length, q = open_().length;
  return '<section class="card end' + (S.edit ? ' still' : '') + '" id="count">' + (S.stop ? '<div id="leave" role="alert"><p><b>' + S.stop + '</b></p>' + (q && S.course && !(S.r.askYear && !S.yearOk) ? '<div class="row">' + btn('id="bLook"', 'Show me the first one', 'go') + (n ? btn('id="bLeave"', 'Leave ' + (q === 1 ? 'it' : 'them') + ' out, add the rest') : '') + '</div>' : '') + '</div>' : '') + '<p>' + (S.rows.some(function (x) { return x.st !== 'out'; }) ? '<b>' + counted(S.rows.filter(function (x) { return x.st !== 'out'; })) + '.</b> Is that right?' : '<b>The list is empty.</b>') + '</p>' + (S.error ? '<p class="err" role="alert">' + esc(S.error) + '</p>' : '') + '<div class="row">' + btn('id="bAdd"' + (n + q ? '' : ' disabled'), n || q ? 'Add these dates' + (n ? ' (' + n + ')' : '') : 'All of them are in your plan', 'go big') + btn('id="bQuit"', 'Cancel') + '</div></section>';
}

function wire() {
  function row(b) { var e = b.closest('[data-row]'), id = e && e.dataset.row; return S.rows.filter(function (x) { return x.id === id; })[0]; }
  function each(s, f) { app.querySelectorAll(s).forEach(function (b) { b.onclick = function () { S.stop = S.error = ''; f(b, row(b)); }; }); }
  function yes(x, d) { if (d) x.date = d; x.st = 'ok'; x.why = []; delete x.clash; delete x.rep; delete x.from; if (x.kind !== 'no-class') x.to = ''; }
  function out(l) { l.forEach(function (x) { x.was = x.st; x.st = 'out'; }); S.out.push(l); }
  each('[data-md]', function (b) { var n = +b.dataset.md, i = S.meet.days.indexOf(n); if (i < 0) S.meet.days.push(n); else S.meet.days.splice(i, 1); b.setAttribute('aria-pressed', i < 0); });
  each('[data-also]', function (b) { var x = S.meet.also[+b.dataset.also]; x.on = !x.on; b.setAttribute('aria-pressed', x.on); b.textContent = (x.on ? '✓ ' : '') + alsoText(x); });
  ['mStart', 'mEnd'].forEach(function (id) { if (el(id)) el(id).onchange = function () { S.meet[id === 'mStart' ? 'start' : 'end'] = this.value; }; });
  wireWays(); each('#ask [data-row] [data-yes]', function (b, x) { yes(x); draw(); }); each('#ask [data-row] [data-pick]', function (b, x) { yes(x, b.dataset.pick); draw(); }); each('#ask [data-row] [data-out]', function (b, x) { out([x]); draw(); });
  each('[data-new]', function (b, x) { x.useId = x.moved.id; yes(x); draw(); }); each('[data-old]', function (b, x) { x.keepOld = 1; out([x]); draw(); }); each('#ask [data-row] [data-both]', function (b, x) { x.both = 1; yes(x); draw(); });
  each('[data-edit]', function (b, x) { S.edit = S.edit === x.id ? '' : x.id; if (x.kind === 'reading') S.openR = 1; draw(); var e = el('eName'); if (e) { e.closest('.edit').scrollIntoView({ block: 'nearest' }); (x.date ? el('eKind') : el('eDate')).focus({ preventScroll: true }); } });
  // groups
  function of(b, k) { var v = b.closest('[data-' + k + ']').dataset[k]; return S.rows.filter(function (x) { return x.st === 'ask' && x[k === 'group' ? 'rep' : 'clash'] === v; }); }
  each('[data-group] [data-all]', function (b) { var l = of(b, 'group'), c = S.chips[l[0].rep] || {}, no = l.filter(function (x) { return c[x.id]; }); l.forEach(function (x) { if (!c[x.id]) yes(x); }); if (no.length) out(no); draw(); }); each('[data-group] [data-each]', function (b) { S.chips[of(b, 'group')[0].rep] = {}; draw(); }); each('[data-group] [data-none]', function (b) { out(of(b, 'group')); draw(); });
  each('[data-chip]', function (b) { var l = of(b, 'group'), c = S.chips[l[0].rep], k = b.dataset.chip; c[k] = !c[k]; draw(); var z = app.querySelector('[data-chip="' + k + '"]'); if (z) z.focus({ preventScroll: true }); });
  each('[data-clash] [data-pick]', function (b) { var l = of(b, 'clash'), k = b.dataset.id; out(l.filter(function (x) { return x.id !== k; })); l.forEach(function (x) { if (x.id !== k) return; if (x.date) yes(x); else delete x.clash; }); draw(); }); each('[data-clash] [data-both]', function (b) { of(b, 'clash').forEach(function (x) { if (x.date) { x.both = 1; yes(x); } else delete x.clash; }); draw(); }); each('[data-clash] [data-none]', function (b) { out(of(b, 'clash')); draw(); });
  each('[data-wd]', function (b) { var n = +b.dataset.wd; if (n < 0) { S.single = 1; draw(); return; } S.rows.forEach(function (x) { if (x.st !== 'ask' || !x.from || !has(x, 'range') || x.clash || x.moved) return; for (var d = x.from; d <= x.to; d = P.plus(d, 1)) if (P.wday(d) === n) { x.date = d; x.why = x.why.filter(function (w) { return w !== 'range'; }); if (!x.why.length) yes(x); break; } }); S.single = 1; draw(); });
  // a change by hand, and the rule that follows from it
  on('eNo', function () { S.edit = ''; draw(); }); on('eOut', function () { var x = S.rows.filter(function (y) { return y.id === S.edit; })[0]; S.edit = ''; out([x]); draw(); });
  on('eSave', function () {
    var k = el('eKind').value, nm = el('eName').value.trim(), d = el('eDate').value, t = el('eTime').value, x = S.edit === 'new' ? S.fresh : S.rows.filter(function (y) { return y.id === S.edit; })[0]; if (!d || d < P.plus(SEM.first, -7) || d > SEM.finals2) { el('eErr').textContent = d ? 'This day is not in ' + SEM.name + '.' : 'Pick the day.'; el('eDate').focus(); return; }
    var from = x.kind, moved = d !== x.date; x.kind = k; x.name = nm || KIND[k][0]; x.time = t; if (moved && x.to && d > x.to) x.to = ''; if (moved) { delete x.useId; delete x.moved; } var to = x.to; yes(x, d); if (k === 'no-class') x.to = to; if (S.edit === 'new') { delete x.fresh; S.rows.push(x); S.rows.sort(function (a, b) { return (a.date || 'z') < (b.date || 'z') ? -1 : 1; }); if (x.unused) S.r.unused = S.r.unused.filter(function (u) { return u !== x.unused; }); delete x.unused; }
    S.edit = ''; var more = S.rows.filter(function (y) { return y !== x && y.kind === from && y.st !== 'out'; }).length; S.rule = from !== k && more && !x.hand ? { from: from, to: k, n: more } : null; draw(); say('Saved.');
  });
  each('[data-ruleyes]', function () { S.rows.forEach(function (y) { if (y.kind === S.rule.from && y.st !== 'out') { y.kind = S.rule.to; if (y.name === KIND[S.rule.from][0]) y.name = KIND[S.rule.to][0]; } }); S.rule = null; draw(); }); each('[data-ruleno]', function () { S.rule = null; draw(); });
  function fresh(k, nm, s, u) { S.fresh = { id: 'r' + (++nid), kind: k, name: nm, date: u && u.date || '', time: '', src: s, why: [], st: 'ask', fresh: 1, hand: 1, unused: u }; S.edit = 'new'; draw(); el('eName').closest('.edit').scrollIntoView({ block: 'center' }); el(nm ? 'eDate' : 'eName').focus({ preventScroll: true }); }
  on('bMore', function () { fresh('assignment', '', ''); }); on('addFinal', function () { fresh('final', 'Final exam', ''); }); on('noFinal', function () { S.final = 'no'; draw(); });
  each('[data-use]', function (b) { var u = S.r.unused[+b.dataset.use]; if (!u.src) { fresh('assignment', '', '', u); return; } var k = P.kinds(u.src).filter(function (z) { return KIND[z.kind]; })[0]; fresh(k ? k.kind : 'assignment', k && k.n ? P.chunks(k.txt)[0] : u.src.replace(/^.* \| /, '').slice(0, 60), u.src, u); }); each('[data-top]', function (b) { var u = S.r.topics[+b.dataset.top]; fresh('assignment', u.src.replace(/^.* \| /, '').slice(0, 60), u.src, u); });
  on('bBack', function () { S.out.pop().forEach(function (x) { x.st = x.was; delete x.keepOld; }); draw(); }); each('[data-noreads]', function () { out(S.rows.filter(function (x) { return x.kind === 'reading' && x.st === 'ok'; })); draw(); });
  // the class, the year, the order of day and month
  each('[data-class]', function (b) { S.course = b.dataset.class; S.sureCourse = 1; S.asks = 0; draw(); }); on('cAsk', function () { S.asks = 1; draw(); }); on('cGo', function () { var m = el('cName').value.trim(); if (!m) { el('cName').focus(); return; } var c = m.match(/^([a-z]{2,5})[ -]?(\d{3}\w?)$/i); S.course = c ? c[1].toUpperCase() + ' ' + c[2].toUpperCase() : m.slice(0, 40); S.sureCourse = 1; S.asks = 0; S.stop = ''; draw(); });
  function drop(w, f) { S.rows.forEach(function (x) { if (x.st !== 'ask' || !has(x, w)) return; if (f) f(x); x.why = x.why.filter(function (y) { return y !== w; }); if (!x.why.length && x.date) yes(x); }); }
  on('yearYes', function () { S.yearOk = 1; S.stop = ''; drop('year'); draw(); }); on('yearNo', function () { S.yearNo = 1; draw(); }); on('notOld', function () { S.o.yearOk = true; var t = S.text, o = S.o, c = S.course; o.blank = S.blank; o.photo = S.photo; o.file = S.file; check(t, o); if (S) S.course = c; });
  each('[data-order]', function (b) { drop('order', function (x) { if (b.dataset.order === '2' && x.alt) { var a = x.date; x.date = x.alt; x.alt = a; } if (x.date < P.plus(SEM.first, -7) || x.date > SEM.finals2) x.why.push('out'); }); draw(); });
  on('bBlank', function () {   // a file with letters, and some pages that are only pictures
    var was = S, nums = S.blank.slice(); scan(S.file, nums, function (x) {
      var r = P.parse(x.text, Object.assign({}, was.o, { yearOk: true, order: was.r.order || undefined })), n = 0; S = was; unsure(r.rows, x).forEach(function (y) { if (S.rows.some(function (z) { return z.kind === y.kind && z.date === y.date && z.n === y.n; })) return; y.id = 'r' + (++nid); y.st = 'ask'; n++; S.rows.push(y); });
      S.r.unused = S.r.unused.concat(r.unused); S.r.topics = S.r.topics.concat(r.topics); hazy(x); S.blank = x.pages.map(function (p, i) { return p.ok ? 0 : nums[i]; }).filter(Boolean); S.file = null; draw(true); say('I found ' + n1(n, 'more date') + '.');
    });
  });
  on('bOffDay', function () { S.stop = S.error = ''; offDay().forEach(function (x) { yes(x); }); draw(); });
  on('bQuit', function () { S = null; home(); }); on('bAdd', function () { save(false); }); on('bLeave', function () { save(true); }); on('bLook', function () { S.stop = ''; draw(); var a = el('ask'); if (!a || orders().length > 1) a = el('warn'); if (a) { a.firstChild.scrollIntoView({ block: 'center' }); a.querySelector('button').focus({ preventScroll: true }); } });
}

function save(rest) {
  var q = open_(); S.stop = S.error = ''; if (!S.course) { S.stop = 'Which class is this? Tell me at the top.'; draw(); window.scrollTo(0, 0); return; } if (S.r.askYear && !S.yearOk) { S.stop = 'First tell me if this is the ' + SEM.name + ' syllabus.'; draw(); window.scrollTo(0, 0); return; }
  if (q.length && !rest) { S.stop = q.length === 1 ? 'One date still needs your answer.' : q.length + ' dates still need your answer.'; draw(); return; }
  if (!Plan.on()) { S.error = 'The planner did not load, so nothing was saved. Load the page again.'; draw(); return; }
  if (meetBad()) { S.stop = meetBad(); draw(); return; }
  var rows = S.rows.filter(function (x) { return x.st === 'ok' && x.date; }), l = []; rows.forEach(function (x) { l = l.concat(list(x)); }); l.forEach(function (x) { delete x._id; });
  var c = S.course, was = Plan.classes().filter(function (x) { return same(x.course, c); })[0] || {}, a = Plan.add(l, { course: c }); if (!a.saved) { S.error = 'Nothing was saved. Your browser is full, or the plan is open and was changed in another tab. Close the other tab and try again.'; draw(); return; }
  var cl = !S.lab && window.StudyPlan.addClass ? window.StudyPlan.addClass(c, S.meet) : {};
  var parts = !S.lab && window.StudyPlan.addPart ? S.meet.also.filter(function (x) { return x.on; }).map(function (x) { return window.StudyPlan.addPart(c, x.kind, x).undo; }) : [];
  var f = S.r.cls, facts = { syllabus: 'added' }, back = { syllabus: was.syllabus || '' }; [['teacher', f.instructor], ['first', f.first], ['last', f.last]].forEach(function (x) { if (x[1]) { facts[x[0]] = x[1]; back[x[0]] = was[x[0]] || ''; } }); Plan.set(c, facts);
  var fresh = rows.filter(function (x) { return !x.known; }), bad = a.bad.length + a.changed.length; undo.push({ u: a.undo, c: c, back: back, cl: cl.undo, parts: parts }); S = null; pick = '';   // the text is gone from here on
  show('<section class="card" id="done"><h2 data-h>✓ ' + (fresh.length ? n1(fresh.length, 'date is', 'dates are') + ' in your plan' : 'Your plan is up to date') + '</h2><p><b>' + esc(c) + '.</b> ' + esc(counted(fresh)) + '</p>' + (bad ? '<p class="err">' + n1(bad, 'date was', 'dates were') + ' not saved. Look at them in your plan.</p>' : '') + '<p>I kept only the dates and the line beside each. Your syllabus is gone from this page.</p><div class="row">' + btn('id="bNext"', 'Next class', 'go big') + '<a class="b" id="bPlan" href="planner.html">Open my plan</a>' + btn('id="bUndo"', 'Undo') + '</div></section>' + cards(), 'Added.');
  wireWays(); on('bNext', function () { home(); }); on('bUndo', function () { var z = undo.pop(); if (!z) return; var ok = window.StudyPlan.undo(z.u); if (window.StudyPlan.undoClass) { window.StudyPlan.undoClass(z.cl); z.parts.forEach(window.StudyPlan.undoClass); } Plan.set(z.c, z.back); home('<section class="card note" role="status"><p><b>' + (ok ? 'Undone. The dates of ' + esc(z.c) + ' are out of your plan again.' : 'Undo did not work. Your browser blocks saving.') + '</b></p></section>'); });
}

// a file dropped on the page
document.addEventListener('dragover', function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') > -1) { e.preventDefault(); app.classList.add('drop'); } }); document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) app.classList.remove('drop'); });
document.addEventListener('drop', function (e) { app.classList.remove('drop'); if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); take(e.dataTransfer.files); } });
window.addEventListener('pagehide', function () { S = null; shots = []; tick++; F.stop(); end(); app.innerHTML = ''; }); window.addEventListener('pageshow', function (e) { if (e.persisted) home(); });   // nothing of the syllabus stays when the page is left

function get(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
Promise.all([get('courses.json?v=2'), get('/101Labs/shared/semester.json')]).then(function (a) {
  courses = a[0]; var d = a[1] && a[1].dates; if (d) { ['first', 'last', 'break1', 'break2', 'finals1', 'finals2'].forEach(function (k) { if (d[k] && d[k].confirmed && d[k].date) SEM[k] = d[k].date; }); if (a[1].name) SEM.name = a[1].name; }
  home(); window.__syl.ready = true;
});
window.__syl = { ready: false, shots: function () { return shots.length; }, rows: function () { return S && S.rows; } };
})();

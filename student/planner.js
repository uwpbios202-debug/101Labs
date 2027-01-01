/* My Study Plan: the whole semester of a student, planned with the Pomodoro Technique.
 * From Stephen's three calendars: every minute of the day (sleep, meals, classes, work, rest), color coded, each block opens minute by minute and can be edited.
 * From Cirillo's book (Appendix 1, Rules): 25 minutes and a 5 minute break; a 15-30 minute break after every four; a pomodoro is indivisible (no pause) and has to ring;
 *   done early = keep reviewing until it rings; stopped = void, it does not count; more than 5-7 pomodoros = break the task down; write interruptions down for later; compare the plan with what it took.
 * The BIOS101 steps and lab weeks come live from shared/labs.json, the dates of the semester from shared/semester.json, so a new step shows up here by itself.
 * The plan is never stored. build() works it out again from: the fixed things of each day, what is done, and what was moved. So a missed pomodoro goes to the next free time.
 * Every block has a key that stays the same (task#pomodoro, or item@date), so notes and minutes never land on another block.
 * Saved in bios101.studyPlan.v1 (label in shared/bios101-sync.js). The running round is in bios101.studyPlan.run (shared/round-bar.js), so every page can show it: it is not work.
 */
(function () {
'use strict';
var KEY = 'bios101.studyPlan.v1', BASE = '/101Labs/', MIN = 60000, DAY = 86400000;
/* EVERY NEW SEMESTER: change shared/semester.json and the weeks in shared/labs.json. Nothing here. A date that is not confirmed is never used as a fact. */
var SEM = {}, QUIZ = [], EXAM = {}, SEMX = {};   // the days of the semester, the lab quizzes, the labs in each lab exam, the whole file
function semester(j) {
  function sure(x) { return x && x.confirmed && x.date ? x.date : ''; }
  SEMX = j; Object.keys(j.dates).forEach(function (k) { SEM[k] = sure(j.dates[k]); }); SEM.name = j.name; SEM.rest = j.breakName || 'Break';
  SEM.sure = !!(SEM.first && SEM.last); if (!SEM.sure) { SEM.first = SEM.first || j.dates.first.date; SEM.last = SEM.last || j.dates.last.date; }   // it needs a start and an end to plan at all. Then the page says that they are not confirmed
  SEM.end = SEM.finals2 || SEM.last; QUIZ = arr(j.quizzes); EXAM = {}; arr(j.labExams).forEach(function (x) { EXAM[x.n] = x.labs; });
}
// the day of a BIOS 101 lab exam: from the student's syllabus, then what the student typed, then the shared date when it is confirmed
function given(l, k) { var x = arr(l).filter(function (y) { return String(y.n) === String(k); })[0]; return x && x.confirmed && x.date ? x : null; }
function ownLab(k) { return S.own.filter(function (o) { return SP.labExam(o) === +k; })[0]; }
function labExam(k) { return (ownLab(k) || {}).due || S.ex[k] || (given(SEMX.labExams, k) || {}).date || ''; }
function numberOf(s) { return (String(s).match(/\d+/) || [''])[0]; }
function shared() {   // the lecture exams and the final that are confirmed in shared/semester.json, for as long as the student has no date of their own
  return arr(SEMX.lectureExams).concat(Object.assign({ last: 1, name: 'Final exam' }, SEMX.final)).filter(function (x) { return x.confirmed && x.date; }).map(function (x) { return { id: 'sem' + (x.last ? 'final' : x.n), shared: 1, course: 'BIOS 101', kind: x.last ? 'final' : 'lecture-exam', name: x.name || 'Lecture Exam ' + x.n, due: x.date, time: x.time || '', exam: 1, made: 0 }; });
}
function mineFor(x) { return S.own.filter(function (o) { return SP.kind(o).group === 'lec' && SP.same(o.course || '', 'BIOS 101') && (x.kind === 'final' ? o.kind === 'final' : o.kind !== 'final' && (o.due === x.due || (numberOf(x.name) && numberOf(o.name) === numberOf(x.name)))); })[0]; }
function every() { return S.own.concat(shared().filter(function (x) { return !mineFor(x); })); }
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var CAT = { class: ['Class', '#014a27'], study: ['Study', '#2563eb'], srs: ['From memory', '#0f8f83'], practice: ['Exam practice', '#d62f2f'], brk: ['Long break', '#10a06f'], meal: ['Meal', '#d98200'], well: ['Well-being', '#8b5cf6'], fun: ['Fun', '#d6397f'], work: ['Work', '#7a4a12'], sleep: ['Sleep', '#6b7280'], other: ['Other', '#50606b'] };
var KIND = { read: ['Reading', 'study'], pre: ['Pre-Lab', 'study'], post: ['Post-Lab', 'study'], quiz: ['Quiz study', 'srs'], exam: ['Exam study', 'practice'], again: ['One more look', 'srs'], own: ['My task', 'study'], test: ['Exam study', 'practice'], study: ['Study', 'study'], review: ['After class', 'srs'], recall: ['Last week', 'srs'], idea: ['Big idea', 'srs'], weak: ['What you missed', 'srs'], stay: ['From weeks ago', 'srs'] };
var RANK = { exam: 0, test: 0, quiz: 1, own: 2, review: 3, weak: 3.5, again: 4, idea: 4, stay: 4, read: 4.5, pre: 5, post: 6, recall: 7, study: 8 }, WEEKLY = { study: 1, review: 1, recall: 1 };
var FIRM = { class: 1, work: 1, other: 1 }, LONGBREAK = 20;
var LEN = { 25: [5, 3, '25 minutes', 'The real Pomodoro: 25, then a 5 minute break.'], 12: [3, 4, '12 minutes', 'A warm-up. Move to 25 when 12 feels easy.'], 50: [10, 2, '50 minutes', 'Long focus, for when 25 feels short. Then a 10 minute break.'] };   // break, most in a row for one task
var MENU = {
  omnivore: { b: 'Egg sandwich on whole-grain bread, milk or almond milk, one piece of fruit', l: 'Grilled chicken or tofu bowl with brown rice, mixed vegetables, avocado', d: 'Salmon or tempeh, quinoa, roasted vegetables, side salad', s: 'Greek yogurt, a handful of nuts, a banana' },
  vegetarian: { b: 'Egg sandwich or tofu scramble, whole-grain bread, milk, fruit', l: 'Lentil and bean salad with quinoa, mixed greens, avocado', d: 'Tempeh or paneer, sweet potato, steamed greens', s: 'Hummus and carrot sticks, a handful of almonds' },
  vegan: { b: 'Tofu scramble, whole-grain bread, almond milk, fruit', l: 'Chickpea salad, brown rice, mixed vegetables', d: 'Lentil stew, quinoa, steamed greens', s: 'Fruit and nut butter, trail mix' },
  'dairy-free': { b: 'Egg sandwich or tofu scramble, whole-grain bread, oat milk, fruit', l: 'Grilled chicken or tempeh bowl, brown rice, vegetables', d: 'Fish or tempeh, sweet potato, greens', s: 'Fruit and nut mix, rice cakes with avocado' } };
var shownExample = false;   // the student asked to see the example, although classes are already in
var exampleDay = '', passed = [];   // the day in the example; what the student did not want now ("Not this one")
var SYLLABUS_OPEN = true;   // true = the button "Add my syllabi" shows and opens student/syllabus.html. The main session switches it on
var RB = window.BIOS101Round, SP = window.StudyPlan, app = document.getElementById('app'), dlg = document.getElementById('sheet'), labs = [], S, plan, run = null, view = 'week', dayAt = null, step = 0, draft = null, ticker = 0, lock = null, sheetEv = null, demo = null;   // demo = the example a new student sees; it holds the real (still empty) work

function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function two(n) { return ('0' + n).slice(-2); }
function iso(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function at(day, time) { var a = day.split('-'), b = (time || '00:00').split(':'); return new Date(+a[0], a[1] - 1, +a[2], +b[0], +b[1]); }
function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function hm(d) { return two(d.getHours()) + ':' + two(d.getMinutes()); }
function clock(d) { return (d.getHours() % 12 || 12) + ':' + two(d.getMinutes()) + (d.getHours() < 12 ? ' AM' : ' PM'); }
function date(d) { return DAYS[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
function near(d) { var n = Math.round((midnight(d) - midnight(new Date())) / DAY); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : date(d); }
function monday(d) { var x = midnight(d); return plus(x, -((x.getDay() + 6) % 7)); }
function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function tell(t) { el('say').textContent = ''; setTimeout(function () { el('say').textContent = t; }, 30); }

// ---- what is saved ----
function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
function arr(x) { return Array.isArray(x) ? x : []; }
function load() {
  var x = null; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start empty */ }
  x = obj(x); if (demo && !(x.set && x.set.wake)) return;   // the example lives in memory only
  demo = null; S = { set: x.set && x.set.wake && Array.isArray(x.items) ? x.set : null, old: x.set && x.set.day && !x.set.wake ? x.set : null, made: x.made || 0, items: arr(x.items), own: arr(x.own), log: arr(x.log), pad: arr(x.pad) };
  ['done', 'r', 'pins', 'off', 'again', 'let', 'ex', 'x'].forEach(function (k) { S[k] = obj(x[k]); });
  Object.keys(x).forEach(function (k) { if (!(k in S)) S[k] = x[k]; });   // cls (the classes), me (about me), and what a newer planner adds
}
function save() { if (demo) return; var o = S.old; if (S.set) { delete S.old; if (!S.sem && !oldPlan()) S.sem = SEM.name; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { tell('Not saved. This device is full.'); } if (!S.set) S.old = o; }
// a first visit that stops halfway: what was said so far waits in S.draft. Only the schedule, never the words
function keepDraft(p) { if (demo || S.set) return; S.draft = JSON.parse(JSON.stringify(p)); save(); }
function started() { var d = obj(demo && demo.draft); return d.set && (d.set.day || arr(d.items).length || arr(d.own).length) ? d : null; }
function ready(d) { return !!(d.set.day && d.set.start && d.set.end); }
function goOn() { var d = started(); demo = null; load(); if (!ready(d)) { draft = { set: Object.assign(fresh().set, d.set), items: arr(d.items), said: d.own ? d : null }; step = 0; draw(); window.scrollTo(0, 0); el('qh').focus({ preventScroll: true }); return; } first(d); }
function side(n) { return (/\b(lab|discussion)\b/i.exec(n) || [''])[0].toLowerCase(); }
function keptClasses(l, was) { return l.concat(arr(was).filter(function (c) { return c.cat === 'class' && !l.some(function (x) { return x.id === c.id || (x.cat === 'class' && SP.same(x.name, c.name) && side(x.name) === side(c.name)); }); })); }   // classes from a syllabus stay
function first(d) {   // the first plan: with the lab alone it can already be used. The rest comes later, one card at a time
  var have = S.own.map(function (o) { return o.id; }), l = arr(d.items); change(function () { S.set = d.set; l = keptClasses(l, S.items); S.items = l; S.own = S.own.concat(arr(d.own).filter(function (o) { return have.indexOf(o.id) < 0; })); Object.assign(S.ex, obj(d.ex)); delete S.draft; S.made = S.made || Date.now(); todos(l); });
  view = 'week'; dayAt = null; draw(); window.scrollTo(0, 0); tell('Your plan is ready.');
}
function todos(l) { function no(f) { return !l.some(f); } S.todo = {}; if (SYLLABUS_OPEN && !Object.keys(obj(S.cls)).some(function (n) { return obj(S.cls[n]).syllabus === 'added'; })) S.todo.syl = 1; if (no(function (x) { return x.cat === 'class'; })) S.todo.cls = 1; if (no(function (x) { return x.cat === 'work' || x.cat === 'other'; })) S.todo.work = 1; S.todo.day = 1; if (!S.own.length) S.todo.date = 1; if (no(function (x) { return x.cat === 'meal'; })) S.todo.meal = 1; }
function change(f) { load(); f(); save(); draw(); }
function X(key) { return obj(S.x[key]); }
function setX(key, k, v) { load(); var o = S.x[key] = obj(S.x[key]); if (v === '' || v === null || v === false) delete o[k]; else o[k] = v; if (!Object.keys(o).length) delete S.x[key]; save(); }
function errBox() { return (dlg.open ? dlg : app).querySelector('#err'); }
function mins(t) { var a = String(t).split(':'); return a[0] * 60 + +a[1]; }
function hhmm(m) { m = ((m % 1440) + 1440) % 1440; return two(Math.floor(m / 60)) + ':' + two(m % 60); }
function add(d, m) { return new Date(+d + m * MIN); }
function long(m) { m = Math.round(m); var h = Math.floor(m / 60); return (h ? h + ' h' : '') + (h && m % 60 ? ' ' : '') + (m % 60 || !h ? m % 60 + ' min' : ''); }
function inTerm(k) { return k >= SEM.first && k <= SEM.last && !resting(k); }
function resting(k) { return !!SEM.break1 && k >= SEM.break1 && k <= SEM.break2; }
function pom() { return S.set.len + LEN[S.set.len][0]; }   // one pomodoro with its break
// a gap too short for a round of 25 can hold 12 minutes and a short break. Two of them are one round. Only when the student wants it (set.gaps)
var HALF = { 25: 12, 50: 25 };
function half() { return S.set.gaps && HALF[S.set.len] || 0; }
function rounds(l) { return Math.ceil(l.reduce(function (a, b) { return a + (b.half ? .5 : b.ks.length); }, 0)); }
function halfDone(id) { var h = HALF[S.set.len]; return h ? S.log.filter(function (l) { return l.id === id && l.len === h; }).length % 2 : 0; }
function perDay() { return Math.max(1, Math.floor(S.set.max / pom())); }

// ---- the example: a full semester to look at and try, never saved. The classes are those of Stephen's own semester planner. ----
function example() {
  demo = S; var f = fresh(), n = 0; function c(cat, name, days, a, b, study) { f.items.push({ id: 'x' + (++n), cat: cat, name: name, days: days, start: a, end: b, study: study }); }
  c('class', 'CHEM 102', [1, 2, 3, 4], '11:00', '11:53', 4); c('class', 'BIOS 101 lecture', [1, 3], '09:30', '10:45', 3); c('class', 'BIOS 210 Stats', [2], '14:00', '16:50', 3); c('class', 'CHEM 104 Lab', [4], '14:00', '16:50', 2); c('class', 'PSYC 101', [], '', '', 2); c('class', 'SOCA 101', [], '', '', 2); c('work', 'Work', [5, 6], '16:00', '20:00');
  Object.assign(f.set, { day: 3, start: '14:00', end: '16:50' });
  S = { set: f.set, made: Date.now(), items: f.items, own: [], log: [], pad: [], done: {}, r: {}, pins: {}, off: {}, again: {}, let: {}, ex: {}, x: {} };
  var t = iso(new Date()); dayAt = t < SEM.first || t > SEM.last ? SEMX.example.today : t; exampleDay = dayAt;
  function on(n) { var d = plus(at(exampleDay), n); while (d.getDay() < 1 || d.getDay() > 4) d = plus(d, 1); return iso(d); }   // CHEM 102 meets Monday to Thursday
  [['quiz', 'CHEM 102', 'Quiz 2', 2], ['assignment', 'BIOS 210', 'Homework 3', 5], ['lecture-exam', 'CHEM 102', 'Exam 1', 10], ['project', 'PSYC 101', 'Poster', 20]].forEach(function (x, i) { var o = { id: 'x' + i, kind: x[0], course: x[1], name: x[2], due: on(x[3]), made: 0 }; if (SP.KINDS[x[0]].exam) o.exam = 1; S.own.push(o); });
  S.cls = { 'CHEM 102': { sure: 'hard' } };
  view = 'week';
}
function mine() { demo = null; load(); draft = Object.assign(fresh(), { items: keptClasses(fresh().items, S.items) }); step = 0; dayAt = null; draw(); window.scrollTo(0, 0); el('qh').focus({ preventScroll: true }); }

// ---- say it out loud (speak.js shows the screen, speak-parse.js understands the words) ----
function speak() { if (!demo) load(); var first = !!demo || !S.set; if (demo) { demo = null; load(); } dayAt = first ? null : dayAt; draft = first ? fresh() : JSON.parse(JSON.stringify({ set: S.set, items: S.items })); draft.talk = true; draft.first = first; if (first) draft.items = [];   /* only what the student says */ draw(); window.scrollTo(0, 0); el('qh').focus({ preventScroll: true }); }
function talk() {
  el('tools').hidden = true; el('today').hidden = true; var d = draft;
  Speak.open(app, { first: d.first, listen: true, extras: fresh().items, plan: { set: d.set, items: d.items, own: S.own, ex: S.ex }, sem: SEM, cat: CAT, edit: function (it, f) { itemSheet(it, false, f); },
    keep: keepDraft,
    hand: function () { d.talk = false; if (d.first) d.items = fresh().items; step = d.first ? 0 : 1; draw(); window.scrollTo(0, 0); el('qh').focus(); }, back: function () { draft = null; draw(); },
    done: function (p) { draft = null; if (d.first) { view = 'week'; var w2 = iso(plus(monday(at(SEM.first)), 7)); dayAt = iso(new Date()) < w2 ? w2 : null; } change(function () { Object.keys(p.ex).forEach(function (k) { if (p.ex[k] === S.ex[k]) return; p.own.forEach(function (o) { if (SP.labExam(o) === +k) o.due = p.ex[k]; }); });   /* said now: newer than the syllabus */ S.set = p.set; S.items = d.first ? keptClasses(p.items, S.items) : p.items; S.own = p.own; S.ex = p.ex; if (!S.made) S.made = Date.now(); if (d.first) { delete S.draft; todos(S.items); } }); window.scrollTo(0, 0); tell(d.first ? 'Your semester is planned.' : 'Your plan is up to date.'); } });
}

// ---- better guesses (step 4.1): what the last ones really took ----
// The middle of the last 5 finished ones, of the same class and the same kind of work. Three are needed, so one strange day changes nothing. Exams are left out: they are studied on set days.
// Counted each time from S.done and S.r. Only a "no" is saved: S.keep[class|kind] = how many were finished then. It is asked again after three more
function sort1(o) { var k = o.kind || '', a = SP.act(o); if (SP.kind(o).exam || k === 'no-class') return ''; if (k === 'reading' || a === 'read') return 'reading'; return a || k; }
function group(o) { var c = SP.courseOf(o), k = sort1(o); return c && k ? c + '|' + k : ''; }
function took(o) {   // the real rounds of a finished one, else 0
  var id = 'own.' + o.id, d = S.done; if (!(d[id] || (d[id + '.a'] && d[id + '.b'] && d[id + '.c']) || (o.kind === 'quiz' && (d[id + '.1'] || (d[id + '.3'] && (o.n || guessOf(o, 1)) === 1))))) return 0;
  return Object.keys(S.r).reduce(function (n, k) { return k === id || k.indexOf(id + '.') === 0 ? n + S.r[k] : n; }, 0);
}
function learned(g) {   // {n, last, count} for a group, or null
  if (demo || !g) return null; var l = []; S.own.forEach(function (o) { if (group(o) === g && took(o)) l.push([Math.max.apply(null, Object.keys(S.done).filter(function (k) { return k === 'own.' + o.id || k.indexOf('own.' + o.id + '.') === 0; }).map(function (k) { return +S.done[k] || 0; })), took(o)]); });
  if (g === 'BIOS 101|reading') labs.forEach(function (x) { var id = 'L' + x.n + '.read'; if (S.done[id] && S.r[id]) l.push([S.done[id], S.r[id]]); });
  var all = l.length; if (all < 3 || (obj(S.keep)[g] !== undefined && all < S.keep[g] + 3)) return null;
  l = l.sort(function (a, b) { return a[0] - b[0]; }).slice(-5).map(function (x) { return x[1]; }); var s = l.slice().sort(function (a, b) { return a - b; }); return { n: Math.min(12, s[(s.length - 1) >> 1]), last: l, count: all };
}
function guessOf(o, first) { var x = first ? null : learned(group(o)); return x ? x.n : SP.guess(o); }
function readNeed(first) { var x = first ? null : learned('BIOS 101|reading'); return x ? x.n : need({ m: 50 }); }
function noun(g) { var k = g.split('|')[1]; return { quiz: 'quizzes', assignment: 'homeworks', project: 'projects', presentation: 'presentations', reading: 'readings', solve: 'problem sets', write: 'papers', explain: 'talks' }[k] || 'tasks'; }
function learnBox(g, was) {   // why, and the student can say no
  var x = learned(g); if (!x || x.n === was) return ''; var l = x.last; return '<div class="row" id="lb"><p role="status">Your last ' + l.length + ' ' + esc(g.split('|')[0]) + ' ' + noun(g) + ' took ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] + ' rounds. So the next one gets <b>' + x.n + '</b>.</p><button type="button" class="b" id="lno" data-g="' + esc(g) + '">No, keep ' + was + '</button></div>';
}
function wireLearn(f) { if (el('lno')) el('lno').onclick = function () { var g = el('lno').dataset.g; load(); S.keep = obj(S.keep); S.keep[g] = learned(g).count; save(); el('lb').outerHTML = '<p role="status" id="lb" tabindex="-1"><b>Kept as it was.</b></p>'; el('lb').focus({ preventScroll: true }); if (f) f(); }; }
function boxFor(t) { var o = t && t.own && S.own.filter(function (x) { return x.id === t.own; })[0]; return !t ? '' : t.kind === 'read' ? learnBox('BIOS 101|reading', readNeed(1)) : o && !o.n ? learnBox(group(o), SP.guess(o)) : ''; }
// ---- the tasks ----
function labTime(l) { var d = iso(plus(at(l.week), S.set.day - 1)); return { start: at(d, S.set.start), end: at(d, S.set.end) }; }
function need(s) { var m = s.time && !/due/i.test(s.time) && s.time.match(/(\d+)\D+(\d+)?\s*min/); return Math.max(1, Math.ceil((m ? +m[2] || +m[1] : s.m || 25) / S.set.len)); }
function steps(l, k) {
  if (l.stages && l.stages[k]) return l.stages[k];
  return k === 'pre' ? [{ label: 'Pre-Lab page', href: l.folder + '/prelab/prelab.html', m: 50 }] : [{ label: 'Lab manual questions', href: l.folder + '/index.html' }];   // short labs: the work is in the manual
}
function recallPage(l) {   // the best page to practice from memory
  var p = steps(l, 'post'); return (p.filter(function (s) { return s.label === 'Study'; })[0] || p.filter(function (s) { return /Questions|Mastery/.test(s.label); })[0] || p[p.length - 1]).href;
}
function labsNote(k) { var x = arr(SEMX.labExams).filter(function (y) { return String(y.n) === String(k); })[0] || {}; return x.confirmed || !x.from ? '' : ' Labs ' + x.labs.join(' to ') + ', as in ' + x.from + '. Check your syllabus.'; }
// a quiz of BIOS 101 from the student's own syllabus stands in for the built-in one: a lab quiz with its number, or a quiz on that lab day
function ownQuiz(z, l) { var k = iso(labTime(l).start); return S.own.some(function (o) { return o.kind === 'quiz' && SP.same(o.course || '', 'BIOS 101') && (o.due === k || (/\blab\b/i.test(o.course) && +numberOf(o.name) === z.n)); }); }
function quizPage(o) { if (o.kind !== 'quiz' || !/\blab\b/i.test(o.course || '') || !SP.same(o.course, 'BIOS 101')) return undefined; var z = QUIZ.filter(function (x) { return x.n === +numberOf(o.name); })[0], l = z && labs.filter(function (x) { return +x.n === z.covers; })[0]; return l ? recallPage(l) : undefined; }
function readings(o) {   // a lecture exam of BIOS 101: the readings since the lecture exam before it
  if (SP.kind(o).group !== 'lec' || !SP.same(o.course || '', 'BIOS 101')) return ''; var before = every().filter(function (x) { return x !== o && SP.kind(x).group === 'lec' && SP.same(x.course || '', 'BIOS 101') && x.due < o.due; }).map(function (x) { return x.due; }).sort().pop() || '';
  var l = labs.filter(function (x) { return x.read && x.week < o.due && x.week >= before; }); return l.length ? ' Go back to the readings of these weeks. ' + l.map(function (x) { return 'Lab ' + x.n + ': ' + x.read; }).join('. ') + '.' + (SEMX.readings.confirmed ? '' : ' These are the ' + SEMX.readings.from + ' pages.') + ' Check your syllabus: it says what the exam covers.' : '';
}
// ---- what the student said about a class (step 2.2): sure = sure, okay or hard; the grade they want; the hardest topic ----
// hard: its rounds get the best time of the day first, and one more look before an exam. An A wanted and not sure: one more look too. Sure: its rounds take the times that are left
function about(t) { return obj(obj(S.cls)[t.cls || '']); }
function hard(t) { return about(t).sure === 'hard'; }
function more(c) { var a = obj(obj(S.cls)[c]); return a.sure === 'hard' || (a.grade === 'A' && a.sure !== 'sure'); }
function topic(c) { var a = obj(obj(S.cls)[c]); return a.topic ? ' Start with ' + a.topic + ': you said it is the hardest.' : ''; }
function looks(c) { return more(c) ? [7, 5, 3, 1] : [7, 3, 1]; }
// ---- the time for a thing with a kind ----
// The first guess for the rounds is in KINDS (plan-dates.js): homework 2, quiz 2, presentation 4, project 6, reading 2, exam 2 each time. The student can change it.
// Every part ends the day before, and starts before the last night. `hard` = the real end: only when the days before are full
var LEAD = { assignment: 7, reading: 7, presentation: 14, project: 21 }, PARTS = ['Plan', 'First draft', 'Finish'];
function work(o) {
  var K = SP.kind(o), nm = SP.label(o), n = o.n || guessOf(o), due = at(o.due), id = 'own.' + o.id, hard = o.time ? at(o.due, o.time) : K.test ? due : plus(due, 1);
  if (K.exam) return looks(SP.courseOf(o)).map(function (b) { return { id: id + '.' + b, own: o.id, kind: 'test', what: K.name, name: nm, need: n, from: plus(due, -b), due: b === 1 ? due : plus(due, b === 5 ? -3 : -b + 2), hard: hard, w: 2, why: 'The exam is ' + date(due) + '.' + topic(SP.courseOf(o)) + ' You study ' + looks(SP.courseOf(o)).join(', ').replace(/, 1$/, ' and 1') + ' days before.' + readings(o) }; });
  if (K.test) { var half = Math.ceil(n / 2); return [[3, half], [1, n - half]].filter(function (x) { return x[1]; }).map(function (x) { return { id: id + '.' + x[0], own: o.id, kind: 'test', what: K.name, href: quizPage(o), name: nm, need: x[1], from: plus(due, -x[0]), due: x[0] === 1 ? due : plus(due, -1), hard: hard, w: 1, why: 'The quiz is ' + date(due) + '.' + topic(SP.courseOf(o)) }; }); }
  var from = new Date(Math.max(o.made || 0, plus(due, -(LEAD[o.kind] || 7)))), t = { id: id, own: o.id, kind: 'own', what: K.name, name: nm, need: n, from: from, due: due, hard: hard, tries: [plus(due, -1), due], w: .7, why: 'Due ' + date(due) + '.' };
  if (n < 3 || !(o.kind === 'project' || o.kind === 'presentation' || n > 3)) return [t];
  var first = midnight(from), days = Math.round((due - first) / DAY), a = Math.max(1, Math.round(n / 6)), c = Math.max(1, Math.round(n / 3)), cut = days < 3 ? [0, 0, 0, 0] : [0, Math.floor(days / 3), Math.floor(days * 2 / 3), days];
  return [a, n - a - c, c].map(function (k, i) { return { id: id + '.' + 'abc'[i], own: o.id, part: i, kind: 'own', what: K.name, name: PARTS[i] + ': ' + nm, need: k, from: i ? new Date(Math.max(from, plus(first, cut[i]))) : from, due: days < 3 ? due : plus(first, cut[i + 1]), hard: hard, tries: [due], w: .7, why: 'Due ' + date(due) + '. Big work goes better in parts, on different days.' }; });
}
function tasks() {
  var out = [], by = {}, end = plus(at(SEM.last), 1);
  function put(t) { t.need = Math.max(1, t.need || 1); if (t.lab) t.cls = 'BIOS 101'; else if (t.course) t.cls = SP.key(t.name); else if (t.own) t.cls = SP.courseOf(every().filter(function (o) { return o.id === t.own; })[0] || {}); out.push(t); by[t.id] = t; }
  labs.forEach(function (l, i) {
    var T = labTime(l), before = labs[i - 1] ? labTime(labs[i - 1]).end : null, early = plus(T.start, -10);
    if (l.read) put({ id: 'L' + l.n + '.read', kind: 'read', lab: l.n, name: 'Read for Lab ' + l.n, need: readNeed(), from: new Date(Math.max(before && before > early ? before : early, at(SEM.first))), due: T.start, w: .5, why: 'Textbook (Campbell, 12th ed.): ' + l.read + '.' + (SEMX.readings.confirmed ? '' : ' These are the ' + SEMX.readings.from + ' pages. Check your syllabus.') });
    steps(l, 'pre').forEach(function (s) { put({ id: 'L' + l.n + '.pre.' + s.label, kind: 'pre', lab: l.n, name: s.label, href: s.href, need: need(s), from: before && before > early ? before : early, due: T.start, w: .5 }); });
    steps(l, 'post').forEach(function (s) { put({ id: 'L' + l.n + '.post.' + s.label, kind: 'post', lab: l.n, name: s.label, href: s.href, need: need(s), from: T.end, due: plus(T.start, 7), w: 1.5 }); });
    var z = QUIZ.filter(function (x) { return x.lab === +l.n; })[0], q = z && labs.filter(function (x) { return +x.n === z.covers; })[0];
    if (q && !ownQuiz(z, l)) put({ id: 'quiz.' + l.n, kind: 'quiz', lab: q.n, name: 'Lab ' + q.n + ' from memory', href: recallPage(q), from: new Date(Math.max(plus(T.start, -3), labTime(q).end)), due: T.start, w: .2, why: 'The quiz at the start of Lab ' + l.n + ' covers Lab ' + q.n + '.' + (z.confirmed ? '' : ' That is the ' + z.from + ' order. Check your syllabus.') });
  });
  Object.keys(EXAM).forEach(function (k) {
    if (!labExam(k)) return; var d = at(labExam(k));
    labs.forEach(function (l) { if (+l.n >= EXAM[k][0] && +l.n <= EXAM[k][1]) put({ id: 'exam' + k + '.' + l.n, kind: 'exam', lab: l.n, name: 'Lab ' + l.n + ' from memory', href: recallPage(l), from: plus(d, -9), due: d, w: .2, why: 'Lab Exam ' + k + ' is ' + date(d) + '.' + labsNote(k) }); });
    if (more('BIOS 101')) put({ id: 'exam' + k + '.more', kind: 'exam', lab: String(EXAM[k][1]), name: 'The lab you know least', from: plus(d, -3), due: d, w: .2, why: 'Lab Exam ' + k + ' is ' + date(d) + '.' + topic('BIOS 101') + ' One more look, because you said this class is hard or you want an A.' });
  });
  every().forEach(function (o) {
    if (o.kind === 'no-class' || EXAM[SP.labExam(o)]) return; if (o.kind) { work(o).forEach(put); return; } var due = at(o.due), nm = o.name; if (o.exam) looks(SP.courseOf(o)).forEach(function (b) { put({ id: 'own.' + o.id + '.' + b, own: o.id, kind: 'test', name: nm, need: o.n || guessOf(o), from: plus(due, -b), due: b === 1 ? due : plus(due, b === 5 ? -3 : -b + 2), w: 2, why: 'The exam is ' + date(due) + '.' + topic(SP.courseOf(o)) + ' You study ' + looks(SP.courseOf(o)).join(', ').replace(/, 1$/, ' and 1') + ' days before.' + readings(o) }); });
    else put({ id: 'own.' + o.id, own: o.id, kind: 'own', href: quizPage(o), name: nm, need: o.n || guessOf(o), from: new Date(o.made || 0), due: plus(due, 1), w: .7 });
  });
  S.items.filter(function (c) { return c.cat === 'class' && c.study; }).forEach(function (c) {   // each class: right after class, last week from memory, and the rest is study
    for (var m = monday(at(SEM.first)), n = 0; m < end; m = plus(m, 7), n++) {
      var days = c.days.map(function (d) { return iso(plus(m, (d + 6) % 7)); }).filter(inTerm).filter(function (k) { return SpeakParse.on(c, k); }).sort(), open = [0, 1, 2, 3, 4].filter(function (i) { return inTerm(iso(plus(m, i))); }).length, all = Math.round(c.study * 60 / pom() * open / 5), wk = iso(m);   // the first and last week are short
      if (!open) continue;
      var rv = days.slice(0, Math.max(0, all - 2)), rc = n > 0 && all > 1 ? 1 : 0, due = new Date(Math.min(plus(m, 7), end)), from = new Date(Math.max(m, at(SEM.first)));
      rv.forEach(function (k) { var e = at(k, c.end); put({ id: 'rv.' + c.id + '.' + k, kind: 'review', course: c.id, name: c.name, from: e, due: add(e, 30 * 60), w: 6 }); });
      if (rc) put({ id: 'rc.' + c.id + '.' + wk, kind: 'recall', course: c.id, name: c.name, from: from, due: due, w: .3 });
      if (all - rv.length - rc > 0) put({ id: 'st.' + c.id + '.' + wk, kind: 'study', course: c.id, name: c.name, need: all - rv.length - rc, from: from, due: due, w: .15 });
    }
  });
  weakSpots(out, put); comeBack(out, by, put); bigIdeas(out, put); stayed(out, put);
  return out;
}
// ---- what was shaky comes back, and the week does not get longer (step 2.7) ----
// All of one lab, or of one class, is one round. A quiz or exam round on the same thing within two weeks takes it along. Else it takes the place of one round of the weekly study
function comeBack(out, by, put) {
  var g = {}, now = new Date(); Object.keys(S.again).forEach(function (id) { var t = by[id]; if (t && t.kind !== 'idea') { var k = t.lab ? 'lab' + t.lab : t.cls || id; (g[k] = g[k] || []).push(t); } });
  Object.keys(g).forEach(function (k) {
    var l = g[k].sort(function (a, b) { return S.again[a.id] < S.again[b.id] ? -1 : S.again[a.id] > S.again[b.id] ? 1 : 0; }), t = l[0], ids = l.map(function (x) { return x.id; }), d = at(S.again[t.id]), last = at(S.again[l[l.length - 1].id]), names = and(l.map(function (x) { return x.name; }));
    var to = out.filter(function (x) { return /^(quiz|exam|test)$/.test(x.kind) && ids.indexOf(x.id) < 0 && !isDone(x) && !S.let[x.id] && (t.lab ? x.lab === t.lab : x.cls === t.cls) && x.due > now && x.due > d && x.due <= plus(d, 14); }).sort(function (a, b) { return a.due - b.due; })[0];
    if (to) { to.also = ids; to.why += ' Start with what was shaky: ' + names + '.'; return; }
    put({ id: 'again.' + t.id, base: t.id, also: ids, kind: 'again', lab: t.lab, name: names, href: t.href, from: d, due: plus(last, 8), w: 1 }); var a = by['again.' + t.id]; if (!t.lab) a.cls = t.cls;
    inPlace(a, out, ids);
  });
}
function inPlace(a, out, ids) {   // it takes the place of one round of the weekly study: first of the same class
  var now = new Date(), d = a.from; if (a.due <= now) return; var m = monday(new Date(Math.max(d, now))), z = plus(m, 7), swap = out.filter(function (x) { return WEEKLY[x.kind] && !S.let[x.id] && x.need > (S.r[x.id] || 0) && x.due > now && x.from < z && x.due > m && ids.indexOf(x.id) < 0; }).map(function (x) { return [x.cls === a.cls ? 0 : 1, x.kind === 'study' ? 0 : x.kind === 'recall' ? 1 : 2, about(x).sure === 'sure' ? 0 : hard(x) ? 2 : 1, out.indexOf(x), x]; }).sort(function (p, q) { return p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3]; })[0];
    if (swap) { swap = swap[4]; a.swap = swap.id; if (swap.need > 1) swap.need--; else out.splice(out.indexOf(swap), 1); }
}
// ---- topics missed on the Study pages of the labs (step 3.4) ----
// labN.study.v1 is only read here, never changed. {n: 0 missed, 1 or 2 right; m: misses} for each question; student/study-topics.json says which topic it belongs to (made by .claude-tools/make-study-topics.mjs)
// One round for each lab, before the next quiz or exam on it. Right on the Study page = gone from here
var topics = {};
function missedOf(n) { var x = obj(ticks['w' + n]), r = obj(x._p || x.k); return arr(topics[n]).map(function (t) { return { name: t[0], n: t[1].filter(function (id) { var q = obj(r[id]); return q.m > 0 && !(q.n > 0); }).length }; }).filter(function (t) { return t.n; }).sort(function (a, b) { return b.n - a.n; }); }
function weakSpots(out, put) {
  if (demo) return; var now = new Date(), today = midnight(now); labs.forEach(function (l) {
    var m = missedOf(l.n); if (!m.length) return; var test = out.filter(function (t) { return (t.kind === 'quiz' || t.kind === 'exam') && t.lab === l.n && t.due > now; }).sort(function (a, b) { return a.due - b.due; })[0], due = test && test.due, id = test ? test.id : '';
    if (!test) { var k = Object.keys(EXAM).filter(function (x) { return +l.n >= EXAM[x][0] && +l.n <= EXAM[x][1]; })[0], next = k && labs.filter(function (x) { return +x.n === EXAM[k][1] + 1; })[0]; if (!k || labExam(k) || now > (next ? labTime(next).start : at(SEM.last))) return; due = plus(monday(now), 7); id = iso(monday(now)); }   // the day of the lab exam is not known: this week
    var l3 = m.slice(0, 3), t = { id: 'weak.' + l.n + '.' + id, kind: 'weak', lab: l.n, topics: m, name: 'Lab ' + l.n + ': what you missed', href: recallPage(l), from: today, due: due, w: .5, why: 'You missed ' + l3.map(function (x, i) { return (i ? x.n : many(x.n, 'question')) + ' on ' + x.name; }).join(', ') + '.' + (m.length > 3 ? ' And ' + many(m.length - 3, 'more topic') + '.' : '') + ' Get them right on the Study page, and this round goes away.' };
    put(t); if (!isDone(t)) inPlace(t, out, []);
  });
}
// ---- questions of the Study pages that were finished weeks ago (step 5.4). shared/recall.js counts the same way: n 2 = finished, d = that day, w = days to wait, 21 when it is not there ----
// One lab in a week. A quiz or exam round on that lab within two weeks takes them along. Else they take the place of one round of the weekly study. No such round left: nothing is added
function stayOf(n) { var r = obj(obj(ticks['w' + n])._p), t = midnight(new Date()); return Object.keys(r).filter(function (id) { var q = obj(r[id]); return q.n === 2 && SP.real(q.d) && Math.round((t - at(q.d)) / DAY) >= (q.w > 0 ? q.w : 21); }).length; }
function stayed(out, put) {
  if (demo) return; var now = new Date(), t = midnight(now), m = monday(t), wk = iso(m), z = plus(m, 7), did = Object.keys(S.done).some(function (k) { return k.slice(-11) === '.' + wk && k.indexOf('stay.') === 0; });
  if (did) { inPlace({ from: t, due: z, cls: 'BIOS 101' }, out, []); return; }   // done this week: it still stands for one round
  var l = labs.map(function (x) { return { l: x, n: stayOf(x.n) }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
  l = l.filter(function (x) { var to = out.filter(function (y) { return (y.kind === 'quiz' || y.kind === 'exam') && y.lab === x.l.n && !isDone(y) && !S.let[y.id] && y.due > now && y.due <= plus(t, 14); }).sort(function (a, b) { return a.due - b.due; })[0]; if (to) to.why += ' Some questions you knew weeks ago are back on the Study page.'; return !to; });
  if (!l.length || examWeek(m) || resting(iso(t)) || z > at(SEM.finals1 || SEM.last)) return; var x = l[0], a = { id: 'stay.' + x.l.n + '.' + wk, kind: 'stay', lab: x.l.n, cls: 'BIOS 101', name: 'Lab ' + x.l.n + ': did it stay?', href: recallPage(x.l), from: t, due: z, w: .5, why: many(x.n, 'question') + (x.n === 1 ? ' is' : ' are') + ' back on the Study page. You knew ' + (x.n === 1 ? 'it' : 'them') + ' weeks ago.' };
  inPlace(a, out, []); if (a.swap) put(a);
}
function and(l) { return l.length < 3 ? l.join(' and ') : l.slice(0, 2).join(', ') + ' and ' + (l.length - 2) + ' more'; }
function stuck(t) { var ids = t.also || [t.id]; for (var i = S.log.length - 1; i >= 0; i--) if (ids.indexOf(S.log[i].id.replace(/^again\./, '')) > -1) return S.log[i].stuck || ''; return ''; }   // what the student said got in the way, the last time
// ---- the big ideas come back (steps 2.7 and 5.4) ----
// shared/ideas.json: only the ideas with a ladder (exercises: student/idea.html). The first visit comes after the lab of the idea; every next one is the date in nu.review.v1, which student/idea.html writes. Here it is only read, on the device or newer in the account
// At most two in a week, never in the week of an exam (or the days right before one), never in a break or finals week. An idea comes after the ideas it needs
var IDEAS_OPEN = true, ideas = [], DOES = { know: 'tell it apart from ideas like it', rebuild: 'put it together from memory', explain: 'explain why it happens, in my own words', use: 'use it in a new case' };
function records(n) { var x = null; try { x = JSON.parse(n in acct ? acct[n] : localStorage.getItem(n)); } catch (e) { /* none */ } return arr(obj(x).list).filter(function (y) { return y && /^idea\./.test(y.about); }); }   // not the links of the map: student/map.js
function examWeek(m) {   // m = a Monday. An exam on the Monday or Tuesday after it is studied for in this week
  var z = iso(plus(m, 9)), a = iso(m); return every().some(function (o) { return !o.practice && SP.kind(o).exam && o.due >= a && o.due < z; }) || Object.keys(EXAM).some(function (k) { var d = labExam(k); return d && d >= a && d < z; });
}
function ideaDay(d) {   // the first day from d on that may have a round on an idea, or null
  var f = monday(at(SEM.finals1 || SEM.last)); for (var i = 0; i < 30; i++) { var m = monday(d); if (m >= f) return null; if (!examWeek(m) && !resting(iso(d))) return d; d = plus(m, 7); } return null;
}
function lastDay(a, d) {   // the end of the semester is full of exams: the last free week before that date
  var ps = records('nu.proof.v1').map(function (p) { return p.made ? +new Date(p.made) : 0; }), l = plus(midnight(new Date(Math.max.apply(null, [0].concat(ps)))), 7); if (l < a) l = a;
  for (var m = monday(d), i = 0; i < 6; i++, m = plus(m, -7)) { var x = m < l ? l : m; if (monday(x) > m) return null; if (m < monday(at(SEM.finals1 || SEM.last)) && !examWeek(m) && !resting(iso(x))) return x; } return null;
}
function bigIdeas(out, put) {
  if (!ideas.length || demo) return; var knows = {}, had = {}, week = {}, days = {}, today = midnight(new Date()), seenIt = {}, reviews = records('nu.review.v1');
  records('nu.proof.v1').forEach(function (p) { if (p.right && /^(rebuild|explain|use)$/.test(p.step)) knows[p.about] = 1; seenIt[p.about] = 1; var d = p.made ? new Date(p.made) : null; if (d && !isNaN(d) && !p.test) days[iso(d)] = d; });
  Object.keys(days).forEach(function (k) { var w = iso(monday(days[k])); week[w] = (week[w] || 0) + 1; });
  var did_ = {}; Object.keys(days).concat(Object.keys(S.done).filter(function (k) { return k.indexOf('idea.') === 0; }).map(function (k) { return iso(new Date(S.done[k])); })).forEach(function (k) { if (k >= iso(monday(today)) && !did_[k]) { did_[k] = 1; inPlace({ from: at(k), due: plus(monday(today), 7) }, out, []); } });   // done this week: it still stands for one round of the weekly study
  function one(id) { return ideas.filter(function (x) { return x.id === id; })[0]; }
  function before(id, l, seen) { arr((one(id) || {}).first).forEach(function (f) { if (seen[f] || knows[f] || !one(f)) return; seen[f] = 1; before(f, l, seen); l.push(f); }); return l; }
  function lab(n) { return labs.filter(function (l) { return l.n === String(n); })[0]; }
  function add_(id, key, t) {   // one round, in a week that still has room
    var from = ideaDay(t.from) || lastDay(today, t.from); while (from && (week[iso(monday(from))] || 0) >= 2) from = ideaDay(plus(monday(from), 7)); if (!from) return null; week[iso(monday(from))] = (week[iso(monday(from))] || 0) + 1;
    var x = one(id), due = plus(from, t.room || 3), n = out.length; if (due > plus(monday(from), 7)) due = plus(monday(from), 7);
    put({ id: key, kind: 'idea', idea: id, needs: before(id, [], {}), step: t.step, lab: String(x.start || arr(x.labs)[0] || ''), name: x.name, href: x.ladder ? 'student/idea.html?i=' + x.ladder : '', from: from, due: due, w: .5, why: t.why }); if (out.length > n) inPlace(out[n], out, []); had[id] = due; return due;
  }
  function again(key, from) {   // ticked off here, but the step itself was not finished on its page: it comes once more, a week later
    for (var i = 0; S.done[key] && i < 30; i++) { put({ id: key, kind: 'idea', idea: key.split('.').slice(0, 2).join('.'), step: '', lab: '', name: one(key.split('.').slice(0, 2).join('.')).name, from: midnight(new Date(S.done[key])), due: plus(midnight(new Date(S.done[key])), 1), w: .5, why: '' }); from = new Date(Math.max(from, plus(midnight(new Date(S.done[key])), 7))); key += '+'; } return [key, from];
  }
  reviews.filter(function (r) { return one(r.about) && SP.real(r.due); }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : before(a.about, [], {}).length - before(b.about, [], {}).length; }).forEach(function (r) {
    var seen = {}; seen[r.about] = 1; var from = new Date(Math.max(today, at(r.due))), z = plus(from, 7), here = arr(one(r.about).labs).map(lab).filter(function (l) { return l && monday(labTime(l).start) >= from && monday(labTime(l).start) <= z; })[0]; if (here) from = monday(labTime(here).start);   // a lab that uses the idea is near: meet it there
    before(r.about, [], seen).concat(r.about).forEach(function (id) {
      if (had[id]) { from = new Date(Math.max(from, had[id])); return; } var mine = reviews.filter(function (y) { return y.about === id; })[0], k = again('idea.' + id.replace('idea.', '') + '.' + r.due, from);
      var d = add_(id, k[0], { from: k[1], step: id === r.about ? r.step || 'know' : mine ? mine.step : 'rebuild', why: id !== r.about ? 'You need this idea first, for ' + one(r.about).name + '.' : here ? 'Lab ' + here.n + ' uses this idea again.' : 'It is time to see this idea again.' }); if (d) from = d;
    });
  });
  ideas.forEach(function (x) {   // the first visit: after its lab
    if (!x.start || had[x.id] || seenIt[x.id] || !lab(x.start) || reviews.some(function (r) { return r.about === x.id; })) return; var k = again('idea.' + x.id.replace('idea.', '') + '.first', new Date(Math.max(today, plus(midnight(labTime(lab(x.start)).end), 1))));
    add_(x.id, k[0], { from: k[1], room: 6, step: 'know', why: 'A big idea of Lab ' + x.start + ', in small steps.' });
  });
}
// ---- steps ticked on the lab pages (step 3.2): labN.stepsDone = {address: true}. Only read here, never changed ----
var acct = {}, asked = 0, ticks = {};   // acct = newer checkmarks in the account, from another device
function readTicks() {
  ticks = {}; labs.forEach(function (l) { if (!l.stages) return; var n = 'lab' + l.n + '.stepsDone', x = null; try { x = JSON.parse(n in acct ? acct[n] : localStorage.getItem(n)); } catch (e) { /* not readable: no checkmarks */ } ticks[l.n] = obj(x); });
  Object.keys(topics).forEach(function (k) { var n = 'lab' + k + '.study.v1', x = null; try { x = JSON.parse(n in acct ? acct[n] : localStorage.getItem(n)); } catch (e) { /* not readable: nothing missed */ } ticks['w' + k] = obj(x); });
}
function ticked(t) { return !demo && (t.kind === 'pre' || t.kind === 'post') && obj(ticks[t.lab])[String(t.href).replace(/#rows$/, '')] === true; }   // #rows: as in 02_Eukaryotes/index.html
function askTicks() {
  var y = window.BIOS101Sync; if (!y || !y.peek || Date.now() - asked < 20000) return; asked = Date.now();
  y.peek(labs.filter(function (l) { return l.stages; }).map(function (l) { return 'lab' + l.n + '.stepsDone'; }).concat(Object.keys(topics).map(function (k) { return 'lab' + k + '.study.v1'; }), IDEAS_OPEN ? ['nu.proof.v1', 'nu.review.v1'] : [])).then(function (x) { if (JSON.stringify(x) === JSON.stringify(acct)) return; acct = x; if (S && S.set && !run && !draft && !dlg.open) { load(); draw(); } });
}
function did(t) { return !!S.done[t.id] || ticked(t); }
function isDone(t) { return did(t) || (WEEKLY[t.kind] && (S.r[t.id] || 0) >= t.need); }
function title(t) { return ({ idea: 'Big idea: ', again: 'Again: ', review: 'Review ', recall: 'Recall ', study: 'Study ', test: t.what ? 'Study for ' : 'Exam: ' }[t.kind] || '') + t.name; }
function what(t) { return t.what ? t.what : KIND[t.kind][0] + (t.lab && (t.kind === 'pre' || t.kind === 'post' || t.kind === 'again') ? ' ' + t.lab : ''); }
// ---- the dated things: exams, quizzes, due dates, no class ----
function mark(o) { var c = SP.courseOf(o); return '<span class="mk ' + SP.kind(o).group + '"' + (c ? ' style="--k:' + inkOf(c) + '"' : '') + '>' + esc(SP.kind(o).name) + '</span>'; }
function dated(k) { return every().filter(function (o) { return o.due === k; }).map(function (o) { return { id: 'own' + o.id, own: o, kind: o.kind || (o.exam ? 'exam' : ''), cat: SP.kind(o).test ? 'practice' : 'other', name: SP.label(o), time: o.time || '', o: o }; }).concat(Object.keys(EXAM).filter(function (x) { return labExam(x) === k && !ownLab(x); }).map(function (x) { var o = { kind: 'lab-exam', name: 'Lab Exam ' + x + ' (Labs ' + EXAM[x].join(' to ') + ')', course: 'BIOS 101', exam: 1 }; return { id: 'ex' + x, lab: x, kind: 'lab-exam', cat: 'practice', name: 'BIOS 101 ' + o.name, time: '', o: o }; })).sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }); }
function noClass(it, k) { return S.own.some(function (o) { return o.kind === 'no-class' && o.due === k && SP.covers(o.course || '', it.name); }); }
function dateLine(n) { return '<button type="button" class="ev full' + (SP.kind(n.o).exam ? ' ex' : '') + '" style="--c:' + (SP.courseOf(n.o) ? inkOf(SP.courseOf(n.o)) : OFF_CLASS) + '" ' + (n.own && !n.own.shared ? 'data-own="' + esc(n.own.id) + '"' : 'data-labexam="' + n.lab + '"') + '>' + mark(n.o) + ' <b>' + esc(n.name) + '</b>' + (n.time ? ' <span class="nw">' + clock(at('2027-01-01', n.time)) + '</span>' : '') + '</button>'; }
function short(d) { return MON[d.getMonth()] + ' ' + d.getDate(); }
function find(id) { return plan.all.filter(function (t) { return t.id === id; })[0]; }

// ---- one day: the things that do not move by themselves ----
function fixed(d, pins) {
  var k = iso(d), wake = at(k, S.set.wake), sleep = at(k, S.set.sleep), ev = [], lost = []; if (sleep <= wake) sleep = plus(sleep, 1);
  function free(a, b) { return a >= wake && b <= sleep && !ev.some(function (e) { return a < e.b && b > e.a; }); }
  function make(it, a, b) { return { key: it.id + '@' + k, id: it.id, cat: it.cat, name: it.name, a: a, b: b, item: it, lab: it.lab }; }
  var list = S.items.filter(function (it) { return it.days.indexOf(d.getDay()) > -1 && SpeakParse.on(it, k) && (it.cat !== 'class' || inTerm(k)); });
  labs.forEach(function (l) { var T = labTime(l); if (iso(T.start) === k) list.push({ id: 'lab' + l.n, cat: 'class', name: 'BIOS101 Lab ' + l.n + ': ' + l.title, start: S.set.start, end: S.set.end, lab: l }); });
  var notes = dated(k); list = list.filter(function (it) { return !(it.cat === 'class' && noClass(it, k)); }); var skipped = list.filter(function (it) { return X(it.id + '@' + k).skip; }); list = list.filter(function (it) { return skipped.indexOf(it) < 0; });
  function span(it) { var o = X(it.id + '@' + k), a = at(k, o.at || it.start), len = mins(it.end) - mins(it.start); if (len <= 0) len += 1440; return [a, add(a, len), !!o.at]; }
  list.filter(function (it) { return FIRM[it.cat] || X(it.id + '@' + k).at; }).forEach(function (it) { var s = span(it); ev.push(make(it, s[0], s[1])); });
  notes.forEach(function (n) {   // an exam with a time, outside of its class: that time is taken. The end is not known, so one hour is held
    if (!n.own || !n.time || !SP.kind(n.own).test) return; var a = at(k, n.time), b = add(a, 60); if (free(a, b)) ev.push({ key: 'due' + n.own.id + '@' + k, id: 'due' + n.own.id, cat: 'practice', name: n.name, a: a, b: b, hold: 1, own: n.own });
  });
  pins.forEach(function (p) { ev.push(p); });
  list.filter(function (it) { return !FIRM[it.cat] && !X(it.id + '@' + k).at; }).sort(function (p, q) { return (p.cat !== 'meal') - (q.cat !== 'meal'); }).forEach(function (it) {   // meals and rest make room for classes: the nearest free time, then a shorter one
    var s = span(it), len = (s[1] - s[0]) / MIN, ok = null;
    [len, Math.min(len, 20)].some(function (n) { for (var o = 0; o <= 150 && !ok; o += 5) [o, -o].some(function (z) { var a = add(s[0], z), b = add(a, n); if (free(a, b)) { ok = [a, b]; return true; } }); return ok; });
    if (ok) ev.push(make(it, ok[0], ok[1])); else lost.push(it.name);
  });
  ev.sort(function (a, b) { return a.a - b.a; });
  return { k: k, d: d, wake: wake, sleep: sleep, ev: ev, notes: notes, lost: lost, skipped: skipped, trips: trips(ev), no: arr(S.set.no).filter(function (n) { return n.days.indexOf(d.getDay()) > -1; }).map(function (n) { var a = at(k, n.start), b = at(k, n.end); return { a: a, b: b <= a ? plus(b, 1) : b }; }) };
}
// the way there and back, when it is longer than 10 minutes. Between two things that are close together the student stays there
function trip(e) { var i = e.item || {}; return i.trip !== undefined ? i.trip : e.hold || e.cat === 'other' || S.set.trip === undefined ? 10 : S.set.trip; }
function near2(p, q) { return (q.a - p.b) / MIN < trip(p) + trip(q) + 60; }
function trips(ev) {
  var l = ev.filter(firm), out = []; l.forEach(function (e, i) { var p = l[i - 1], q = l[i + 1], m = trip(e); if (m <= 10) return; 
    // a meal in that time is eaten there first. a to b gets no study, s to z is shown
    var z = e.a, s = e.b, soft = ev.filter(function (x) { return !firm(x) && !x.t; }); soft.slice().reverse().forEach(function (x) { if (x.a < z && x.b > add(z, -m)) z = x.a; }); soft.forEach(function (x) { if (x.b > s && x.a < add(s, m)) s = x.b; });
    if (!p || !near2(p, e)) out.push({ a: add(z, -m), b: e.a, s: add(z, -m), z: z }); if (!q || !near2(e, q)) out.push({ a: e.b, b: add(s, m), s: s, z: add(s, m) }); }); return out;
}
function firm(e) { return FIRM[e.cat] || e.hold; }
function slots(day) {   // the free time of a day, cut into pomodoros; after four, room for the long break
  var P = pom(), H = half(), out = [], t = day.wake, busy = day.ev.concat(day.trips, day.no).sort(function (a, b) { return a.a - b.a; }), gap = 0; out.short = []; if (isOff(day.k)) return out;
  function fill(a, b) { gap++; if (H && add(a, P) > b && add(a, P / 2) <= b) out.short.push({ at: a, end: add(a, P / 2) }); for (var i = 0; add(a, P) <= b; i++) { out.push({ at: a, end: add(a, P), gap: gap, i: i }); a = add(a, i % 4 === 3 ? P + LONGBREAK - LEN[S.set.len][0] : P); } }
  function walk(e) { return e && firm(e) ? Math.min(10, trip(e)) : 0; }   // 10 minutes to get there and back
  var last = null; busy.forEach(function (e) { if (e.a > t) fill(add(t, walk(last)), add(e.a, -walk(e))); if (e.b > t) { t = e.b; last = e; } }); fill(add(t, walk(last)), day.sleep);
  return out;
}

// ---- the planner ----
function build() {
  var now = new Date(), soon = add(now, -10), all = (readTicks(), tasks()), days = {}, pinned = {}, atoms = [], shelf = [], miss = [], todo = [], limit = perDay(), want = { am: 10.5, pm: 15, eve: 19 }[S.set.best] || 15;
  var P = pom(), H = half(), used = {}, slow = easy(), slowEnd = slow && plus(at(slow.to), 1), wait = {}; if (slow) arr(slow.wait).forEach(function (id) { wait[id] = 1; });
  function cap(k) { return slow && k <= slow.to ? Math.min(limit, slow.cap) : limit; }
  if (slow) all.forEach(function (t) { if (wait[t.id] && t.due > slowEnd && t.from < slowEnd) t.from = slowEnd; });
  S.log.forEach(function (l) { var k = iso(new Date(l.at)); used[k] = (used[k] || 0) + (l.len < S.set.len && H ? .5 : 1); });
  all.forEach(function (t) {
    if (isDone(t) || S.let[t.id]) return; var u = Math.min(t.need - 1, S.r[t.id] || 0), pin = false; t.left = []; t.k0 = u;
    for (var k = u; k < t.need; k++) { var p = S.pins[t.id + '#' + k], d = p && at(p.slice(0, 10), p.slice(11)); if (d && d >= soon) { var a = { t: t, k: k, a: d, b: add(d, P), pin: true, cat: 'study' }; (pinned[iso(d)] = pinned[iso(d)] || []).push(a); atoms.push(a); pin = true; } else t.left.push(k); }
    if (!t.left.length) return; if ((t.hard || t.due) <= now) { if (!pin && !WEEKLY[t.kind] && t.due > S.made) shelf.push(t); return; } todo.push(t);
  });
  function day(d) { var k = iso(d); if (!days[k]) { var x = days[k] = fixed(midnight(d), pinned[k] || []); x.slots = slots(x); x.load = (used[k] || 0) + (pinned[k] || []).length; x.t = {}; (pinned[k] || []).forEach(function (a) { x.t[a.t.id] = 1; }); } return days[k]; }
  function best(t, n, due) {
    var from = new Date(Math.max(t.from, soon)), win = null, top = 1e9, pull = { hard: 1, sure: .05 }[about(t).sure] || .25;
    for (var d = midnight(from), i = 0; d < due && i < 120; d = plus(d, 1), i++) {
      var x = day(d); var most = cap(x.k); if (x.load + n > most) continue; var s = x.slots, base = x.load / most * 4 + i * t.w + (x.t[t.id] ? 3 : 0); if (base >= top) continue;
      for (var j = 0; j + n <= s.length; j++) {
        var a = s[j], z = s[j + n - 1]; if (a.at < from || z.end > due || a.gap !== z.gap || Math.floor(a.i / 4) !== Math.floor(z.i / 4)) continue;
        var ok = true; for (var q = j; q < j + n; q++) if (s[q].t) ok = false; if (!ok) continue;
        var h = a.at.getHours() + a.at.getMinutes() / 60, near = t.kind === 'review' ? (a.at - t.from) / 36e5 : Math.abs(h - want) * pull, touch = (j && s[j - 1].t && s[j - 1].gap === a.gap) ? -.3 : 0, score = base + near + touch;
        if (score < top) { top = score; win = { day: x, j: j, n: n }; }
      }
    }
    return win;
  }
  function place(t, due) {
    while (t.left.length) {
      var w = null; for (var n = Math.min(t.left.length, LEN[S.set.len][1]); n > 0 && !w; n--) w = best(t, n, due); if (!w) return;
      for (var q = 0; q < w.n; q++) { var s = w.day.slots[w.j + q], a = { t: t, k: t.left.shift(), a: s.at, b: s.end, s: s }; s.t = t; atoms.push(a); } w.day.load += w.n; w.day.t[t.id] = 1;
    }
  }
  function gaps(t, due) {   // what found no full round: two short ones, in gaps that are too small. Not for lab steps and the parts of big work
    if (!H || /^(pre|post|read)$/.test(t.kind) || t.part !== undefined) return;
    while (t.left.length) {
      var got = [], want2 = t.k0 === t.left[0] && halfDone(t.id) ? 1 : 2, from = new Date(Math.max(t.from, soon));
      for (var d = midnight(from), i = 0; d < due && i < 60 && got.length < want2; d = plus(d, 1), i++) { var x = day(d); x.slots.short.forEach(function (s) { if (got.length < want2 && !s.t && s.at >= from && s.end <= due && x.load + .5 * (got.filter(function (g) { return g.x === x; }).length + 1) <= cap(x.k)) got.push({ s: s, x: x }); }); }
      if (got.length < want2) return; var k = t.left.shift(); got.forEach(function (g, j) { g.s.t = t; g.x.load += .5; atoms.push({ t: t, k: k, a: g.s.at, b: g.s.end, half: j + 1 }); });
    }
  }
  function turn(t) { return t.due - (t.what ? 3 * DAY : 0); }   // a real date goes before the weekly study
  todo.sort(function (a, b) { return (wait[a.id] || 0) - (wait[b.id] || 0) || turn(a) - turn(b) || hard(b) - hard(a) || RANK[a.kind] - RANK[b.kind]; }).forEach(function (t) { (t.tries && t.part === undefined ? t.tries : [t.due].concat(t.tries || [])).forEach(function (d) { if (d > now) place(t, d); }); if (t.left.length && t.hard) { place(t, t.hard); if (t.hard > t.due) t.due = t.hard; } if (t.left.length && !t.hard && (t.kind === 'post' || t.kind === 'own')) place(t, plus(t.due, 10)); if (t.left.length) gaps(t, t.hard || t.due); if (t.left.length && !(wait[t.id] && WEEKLY[t.kind])) miss.push(t); });
  // the steps of one Pre-Lab or Post-Lab stay in their order: same times, first step first
  var groups = {}; atoms.forEach(function (a) { if (!a.pin && (a.t.kind === 'pre' || a.t.kind === 'post' || a.t.part !== undefined)) { var g = a.t.part !== undefined ? 'own' + a.t.own : a.t.kind + a.t.lab; (groups[g] = groups[g] || []).push(a); } });
  Object.keys(groups).forEach(function (g) { var l = groups[g], w = l.map(function (a) { return [all.indexOf(a.t), a.k, a.t]; }).sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }); l.sort(function (p, q) { return p.a - q.a; }).forEach(function (a, i) { a.t = w[i][2]; a.k = w[i][1]; }); });
  // pomodoros of the same task in a row = one block
  atoms.sort(function (a, b) { return a.a - b.a; }); var blocks = [];
  atoms.forEach(function (a) { var b = blocks[blocks.length - 1]; if (b && !a.half && !b.half && b.t === a.t && +b.b === +a.a && b.ks.length < 4) { b.ks.push(a.k); b.b = a.b; b.pin = b.pin || a.pin; } else blocks.push({ t: a.t, ks: [a.k], a: a.a, b: a.b, pin: a.pin, half: a.half, key: a.t.id + '#' + a.k + (a.half ? '.' + a.half : ''), cat: KIND[a.t.kind][1], name: title(a.t) }); });
  function show(d) {   // everything on one day, in order
    var x = day(d), k = x.k, ev = x.ev.filter(function (e) { return !e.t; }).concat(blocks.filter(function (b) { return iso(b.a) === k; }));
    S.log.forEach(function (l, i) { if (iso(new Date(l.at)) === k) { var p = ev[ev.length - 1]; if (p && p.log && p.id === l.id && l.at - p.b < 40 * MIN) { p.b = new Date(l.at); p.n++; } else ev.push({ log: true, id: l.id, key: 'log' + i, cat: l.c, name: l.name, a: new Date(l.at - (l.len || 25) * MIN), b: new Date(l.at), n: 1 }); } });
    x.slots.forEach(function (s, i) { var n = x.slots[i + 1]; if (s.i % 4 === 3 && s.t && n && n.gap === s.gap && n.t && [1, 2, 3].every(function (j) { return x.slots[i - j] && x.slots[i - j].t; })) ev.push({ key: 'lb@' + +s.end, cat: 'brk', name: 'Long break', a: s.end, b: n.at }); });
    ev.sort(function (a, b) { return a.a - b.a || a.b - b.b; }); return { k: k, d: d, ev: ev, notes: x.notes, lost: x.lost, skipped: x.skipped, trips: x.trips, wake: x.wake, sleep: x.sleep };
  }
  return { all: all, blocks: blocks, shelf: shelf, miss: miss, show: show, day: day };
}

// ---- pictures ----
var BODY = 'M60 34C40 22 10 30 10 66c0 30 22 46 50 46s50-16 50-46C110 30 80 22 60 34Z';
function tomato(part, id) {   // part = how much of it is red
  var y = 24 + 90 * (1 - part);
  return '<svg class="tom" viewBox="0 0 120 120" aria-hidden="true"><clipPath id="c' + id + '"><path d="' + BODY + '"/></clipPath><path d="' + BODY + '" fill="#a9c97a"/><g clip-path="url(#c' + id + ')"><rect ' + (id === 'run' ? 'id="juice" ' : '') + 'x="0" width="120" y="' + y + '" height="' + (120 - y) + '" fill="#d8321f"/></g><path d="' + BODY + '" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 58c3-10 9-15 17-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M60 36c-6-8-16-9-25-5 7 2 11 6 12 12 5-3 9-3 12-1l2 12 4-12c4-2 8-1 12 2 1-6 5-10 12-12-9-5-19-3-25 4l1-18-7-2Z" fill="#2f7d32" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
}
function truss(n, ripe) {   // one fruit for each step of the lab
  var stems = '', fruit = '', per = n > 8 ? 4 : n > 4 ? 3 : 2, rows = Math.ceil(n / per), r = per === 4 ? 10 : 11, dy = Math.min(24, 62 / rows), last = 0;
  for (var i = 0; i < n; i++) {
    var w = Math.floor(i / per), inRow = Math.min(per, n - w * per), x = 50 + (i % per - (inRow - 1) / 2) * (2 * r + 3), y = 16 + w * dy; last = y;
    stems += '<path d="M50 ' + (y - 12) + 'Q' + x + ' ' + (y - 14) + ' ' + x + ' ' + (y - r) + '" stroke="#347a3a" stroke-width="2" fill="none"/>';
    fruit += '<ellipse class="fruit' + (i < ripe ? ' ripe' : '') + '" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r - 1) + '" stroke-width="1.5"/><path d="M' + (x - 5) + ' ' + (y - r + 2) + 'l3 1 2 4 2-4 3-1-5-2Z" fill="#2f7d32"/>';
  }
  return '<svg viewBox="0 0 100 78" aria-hidden="true"><path d="M50 0V' + (last - 10) + '" stroke="#347a3a" stroke-width="3"/>' + stems + fruit + '</svg>';
}

// ---- first time: four questions ----
function fresh() {
  var o = S.old || {}, n = 0; function it(cat, name, days, a, b, x) { return Object.assign({ id: 'i' + (++n) + Date.now().toString(36), cat: cat, name: name, days: days, start: a, end: b }, x || {}); }
  var all = [0, 1, 2, 3, 4, 5, 6];
  return { set: { day: o.day || 0, start: o.start || '', end: o.end || '', wake: '07:00', sleep: '23:00', diet: 'omnivore', len: 25, max: 240, best: 'pm', gaps: 1 }, items: [
    it('well', 'Morning routine', all, '07:00', '07:30', { edge: 'wake' }), it('meal', 'Breakfast', all, '07:30', '08:00', { menu: 'b' }), it('meal', 'Lunch', all, '12:30', '13:10', { menu: 'l' }), it('meal', 'Snack', [1, 2, 3, 4, 5], '15:30', '15:45', { menu: 's' }), it('meal', 'Dinner', all, '18:30', '19:10', { menu: 'd' }),
    it('well', 'Move: walk or gym', [1, 3, 5], '17:30', '18:15'), it('fun', 'Fun, no school work', [6], '15:00', '17:00'), it('well', 'Wind down, no screens', all, '22:20', '23:00', { edge: 'sleep' })] };
}
var ASK = ['When is your BIOS101 lab?', 'What else is fixed in your week?', 'How does your day look?', 'How do you focus?'];
function dayList(l) { return l.length === 7 ? 'Every day' : l.slice().sort(function (a, b) { return (a + 6) % 7 - (b + 6) % 7; }).map(function (n) { return DAYS[n]; }).join(' '); }
function dayTaps(l) { return '<div class="row" role="group" aria-label="Days">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<button type="button" class="b" data-n="' + n + '" aria-label="' + LONG[n] + '" aria-pressed="' + (l.indexOf(n) > -1) + '">' + DAYS[n] + '</button>'; }).join('') + '</div>'; }
function wireDays(l) { dlg.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n, i = l.indexOf(n); if (i < 0) l.push(n); else l.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }; }); }
function noSheet() {   // hours that never get study: only for the planner, nothing is shown there
  var days = []; sheet('Hours without study', '<p>The planner puts no study here.</p>' + dayTaps(days) + '<div class="row"><button type="button" class="b" id="nAll">Every day</button><label class="f">From<input type="time" id="n1"></label><label class="f">To<input type="time" id="n2"></label></div><div class="row"><button type="button" class="b go" id="nGo">Save</button></div>'); wireDays(days);
  el('nAll').onclick = function () { dlg.querySelectorAll('[data-n][aria-pressed=false]').forEach(function (b) { b.click(); }); };
  el('nGo').onclick = function () { var a = el('n1').value, b = el('n2').value; errBox().textContent = !days.length ? 'Tap at least one day.' : !a || !b ? 'Fill in the start and the end.' : a === b ? 'The end has to be after the start.' : ''; if (errBox().textContent) return; draft.set.no = arr(draft.set.no).concat({ days: days, start: a, end: b }); dlg.close(); setup(); };
}
function rowOf(it) { return '<li style="--c:' + (it.cat === 'class' ? inkOf(it.name) : OFF_CLASS) + '"><span class="dot"></span><span class="grow"><b>' + esc(it.name) + '</b> ' + (it.days.length ? dayList(it.days) : 'Online, no class time') + (it.days.length ? ', ' + clock(at('2027-01-01', it.start)) + ' to ' + clock(at('2027-01-01', it.end)) + (SpeakParse.often(it) ? ', ' + SpeakParse.often(it) : '') : '') + (it.study ? ' · study ' + it.study + ' h a week' : '') + '</span><button type="button" class="b" data-it="' + it.id + '" aria-label="Change ' + esc(it.name) + '">Change</button></li>'; }
function setup() {
  el('tools').hidden = true; el('today').hidden = true; var d = draft.set, quick = !S.set && step === 0, h = '<section class="card ask"><div class="top"><h2 id="qh" tabindex="-1">' + ASK[step] + '</h2><div class="steps">' + ASK.map(function (q, i) { return '<button type="button" data-s="' + i + '" aria-label="Question ' + (i + 1) + ': ' + q + '"' + (i === step ? ' aria-current="step"' : '') + (i > step && !(d.day && d.start && d.end) ? ' disabled' : '') + '>' + (i + 1) + '</button>'; }).join('') + '</div></div>';
  function chips(l, k, v) { return l.map(function (x) { return '<button type="button" class="b" data-' + k + '="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + '</button>'; }).join(''); }
  var got = step === 0 && !S.set ? draft.items.filter(function (c) { return c.cat === 'class'; }) : [];
  if (got.length) h += '<p id="got"><b>' + (got.length === 1 ? 'Your class is' : 'Your ' + got.length + ' classes are') + ' in: ' + esc(got.map(function (c) { return c.name; }).join(', ')) + '.</b> One thing is missing.</p>';
  if (step === 0) h += '<div class="row" role="group" aria-label="Lab day">' + chips([1, 2, 3, 4, 5, 6].map(function (n) { return [n, LONG[n]]; }), 'day', d.day) + '</div><div class="row"><label class="f">Starts<input type="time" id="t1" value="' + esc(d.start) + '"></label><label class="f">Ends<input type="time" id="t2" value="' + esc(d.end) + '"></label></div>';
  if (step === 1 || step === 2) {
    var mine = draft.items.filter(function (it) { return step === 1 ? FIRM[it.cat] : !FIRM[it.cat]; });
    if (step === 1) h += '<p>Add every class, also the online ones. Add work, practice, church, childcare. The planner studies <b>around</b> them.</p>';
    else h += '<div class="row"><label class="f">I wake up<input type="time" id="t1" value="' + esc(d.wake) + '"></label><label class="f">I go to sleep<input type="time" id="t2" value="' + esc(d.sleep) + '"></label><p id="hrs"></p><label class="f">Food<select id="diet">' + [['omnivore', 'I eat everything'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['dairy-free', 'No dairy']].map(function (x) { return '<option value="' + x[0] + '"' + (d.diet === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label></div><p>Food, rest and fun are part of the plan. When a class is in the way, they move over.</p>';
    h += (mine.length ? '<ul class="list two">' + mine.map(rowOf).join('') + '</ul>' : '') + '<div class="row">' + (step === 1 ? [['class', '+ Class'], ['work', '+ Work'], ['other', '+ Something else']] : [['meal', '+ Meal'], ['well', '+ Well-being'], ['fun', '+ Fun'], ['nap', '+ Power nap']]).map(function (x) { return '<button type="button" class="b" data-new="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (step === 1 ? '<h2>How long does it take to get there?</h2><div class="row" role="group" aria-label="How long does it take to get there">' + chips([0, 10, 20, 30, 45, 60, 90].map(function (n) { return [n, n ? n + ' min' : 'No travel']; }), 'trip', d.trip === undefined ? 10 : d.trip) + '</div>' : '');
  }
  if (step === 3) h += '<div class="pick">' + [25, 12, 50].map(function (n) { return '<button type="button" class="b" data-len="' + n + '" aria-pressed="' + (d.len === n) + '"><b>' + LEN[n][2] + '</b>' + LEN[n][3] + '</button>'; }).join('') + '</div><p>After every 4 rounds: a long break of ' + LONGBREAK + ' minutes.</p><h2>Most study time in one day?</h2><div class="row" role="group" aria-label="Most study time in one day">' + chips([1, 2, 3, 4, 5, 6].map(function (n) { return [n * 60, n + ' h']; }), 'max', d.max) + '</div><h2>When do you think best?</h2><div class="row" role="group" aria-label="When do you think best">' + chips([['am', 'Morning'], ['pm', 'Afternoon'], ['eve', 'Evening']], 'best', d.best) + '</div><h2>Hours that never get study</h2>' + (arr(d.no).length ? '<ul class="list two">' + d.no.map(function (n, i) { return '<li><span class="grow"><b>' + clock(at('2027-01-01', n.start)) + ' to ' + clock(at('2027-01-01', n.end)) + '</b> ' + dayList(n.days) + '</span><button type="button" class="b" data-no="' + i + '" aria-label="Take out ' + clock(at('2027-01-01', n.start)) + '">Take out</button></li>'; }).join('') + '</ul>' : '') + '<div class="row"><button type="button" class="b" id="noNew">+ Hours without study</button></div>' + (HALF[d.len] ? '<h2>Use short gaps?</h2><div class="row" role="group" aria-label="Use short gaps">' + chips([[1, 'Yes, short rounds'], [0, 'No']], 'gaps', d.gaps ? 1 : 0) + '</div><p>When a week is full, a short gap gets ' + HALF[d.len] + ' minutes.</p>' : '');
  h += '<p class="err" id="err" role="alert"></p><div class="row">' + (quick ? '<button type="button" class="b go big" id="fast">Show my plan</button>' : '') + '<button type="button" class="b ' + (quick ? 'big' : 'go big') + '" id="next">' + (quick ? 'More questions first' : step < 3 ? 'Next' : S.set ? 'Save' : 'Build my semester') + '</button>' + (S.set ? (step < 3 ? '<button type="button" class="b" id="now">Save and close</button>' : '') + '<button type="button" class="b" id="back">Cancel</button>' + (step === 3 ? '<button type="button" class="b" id="wipe">Erase my whole plan</button>' : '') : '<button type="button" class="b" id="back">Back to the example</button>') + '</div></section>';
  app.innerHTML = h;
  function each(s, f) { app.querySelectorAll(s).forEach(function (b) { b.onclick = function () { f(b); }; }); }
  function hold() { if (!S.set) { S.draft.set = JSON.parse(JSON.stringify(d)); save(); } }
  function press(k, num) { each('[data-' + k + ']', function (b) { d[k] = num ? +b.dataset[k] : b.dataset[k]; hold(); app.querySelectorAll('[data-' + k + ']').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); }
  press('trip', 1); press('gaps', 1); each('[data-no]', function (b) { d.no.splice(+b.dataset.no, 1); setup(); }); if (el('noNew')) el('noNew').onclick = noSheet;
  press('day', 1); press('len', 1); press('max', 1); press('best');
  each('[data-s]', function (b) { if (keep()) { step = +b.dataset.s; setup(); el('qh').focus(); } });
  each('[data-it]', function (b) { if (step === 2) keep(); itemSheet(draft.items.filter(function (x) { return x.id === b.dataset.it; })[0], false); });
  each('[data-new]', function (b) { if (step === 2) keep(); var c = b.dataset.new, base = { id: 'i' + Date.now().toString(36), cat: c, name: '', days: [], start: '', end: '' }; if (c === 'class') base.study = 3; if (c === 'nap') Object.assign(base, { cat: 'well', name: 'Power nap', days: [1, 2, 3, 4, 5], start: '14:30', end: '14:50' }); itemSheet(base, true); });
  if (step === 2) { var hrs = function () { var n = (mins(el('t1').value || '7:00') - mins(el('t2').value || '23:00') + 1440) % 1440; el('hrs').innerHTML = '<b>' + long(n) + ' of sleep.</b>' + (n < 420 ? ' Try for 7 hours or more.' : ''); }; hrs(); el('t1').oninput = el('t2').oninput = hrs; }
  function done() { var x = draft; draft = null; change(function () { if (S.todo && step === 2) delete S.todo.day; S.set = x.set; S.items = S.set ? x.items : keptClasses(x.items, S.items); if (x.said) S.own = S.own.concat(arr(x.said.own)); delete S.draft; if (!S.made) S.made = Date.now(); }); window.scrollTo(0, 0); }
  el('next').onclick = function () { if (!keep()) return; if (step < 3) { step++; setup(); el('qh').focus(); window.scrollTo(0, 0); return; } var first = !S.set; if (first) { view = 'week'; dayAt = null; } done(); tell(first ? 'Your semester is planned.' : 'Saved. Your plan is up to date.'); };
  if (!S.set) { keepDraft({ set: d, items: step ? draft.items : arr((draft.said || {}).items), own: (draft.said || {}).own, ex: (draft.said || {}).ex }); ['t1', 't2'].forEach(function (i) { if (el(i) && step === 0) el(i).addEventListener('change', function () { d[i === 't1' ? 'start' : 'end'] = el(i).value; hold(); }); }); }
  if (el('fast')) el('fast').onclick = function () { if (!keep()) return; var o = draft.said || {}; draft = null; first({ set: d, items: o.items, own: o.own, ex: o.ex }); };
  if (el('now')) el('now').onclick = function () { if (keep()) done(); };
  if (el('back')) el('back').onclick = function () { draft = null; shownExample = !S.set || shownExample; draw(); };
  if (el('wipe')) el('wipe').onclick = function () { if (!el('wipe').dataset.sure) { el('wipe').dataset.sure = 1; el('wipe').textContent = 'Tap again to erase everything here'; return; } draft = null; run = null; keepRun(); step = 0; var gone = null; try { gone = localStorage.getItem(KEY); } catch (e) { gone = null; } if (gone !== null) offerUndo(gone); try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ } load(); draw(); };
}
function keep() {
  var bad = '', d = draft.set;
  if (step === 0) { d.start = el('t1').value; d.end = el('t2').value; bad = !d.day ? 'Tap your lab day.' : !d.start || !d.end ? 'Fill in when your lab starts and ends.' : mins(d.end) <= mins(d.start) ? 'The end has to be after the start.' : ''; }
  if (step === 2) {
    var w = el('t1').value, s = el('t2').value, up = w && s && (mins(s) - mins(w) + 1440) % 1440; bad = !w || !s ? 'Fill in when you wake up and go to sleep.' : up < 480 ? 'That leaves less than 8 hours awake. Check the two times.' : '';
    if (!bad) { draft.items.forEach(function (it) { var n = mins(it.end) - mins(it.start); if (it.edge === 'wake' && d.wake !== w) { it.start = w; it.end = hhmm(mins(w) + n); } if (it.edge === 'sleep' && d.sleep !== s) { it.end = s; it.start = hhmm(mins(s) - (n + 1440) % 1440); } }); d.wake = w; d.sleep = s; d.diet = el('diet').value; }
  }
  if (errBox()) errBox().textContent = bad; return !bad;
}
function itemSheet(it, isNew, back) {   // a class, work, a meal ... every week. Used in the questions, and on the calendar
  var days = it.days.slice(), cls = it.cat === 'class', tset = (draft || S).set || {}, tr0 = it.cat === 'other' || tset.trip === undefined ? 10 : tset.trip, tr = it.trip === undefined ? tr0 : it.trip;
  sheet(isNew ? 'New: ' + CAT[it.cat][0].toLowerCase() : esc(it.name), '<label class="f">Name<input type="text" id="iName" maxlength="50" autocomplete="off" value="' + esc(it.name) + '"' + (cls ? ' placeholder="CHEM 102"' : '') + '></label><div class="row" role="group" aria-label="Days">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<button type="button" class="b" data-n="' + n + '" aria-label="' + LONG[n] + '" aria-pressed="' + (days.indexOf(n) > -1) + '">' + DAYS[n] + '</button>'; }).join('') + '</div>' + (cls ? '<p>Online with no class time? Leave the days off.</p>' : '') + '<div class="row"><label class="f">Starts<input type="time" id="i1" value="' + esc(it.start) + '"></label><label class="f">Ends<input type="time" id="i2" value="' + esc(it.end) + '"></label>' + (cls ? '<label class="f">Study each week<select id="iS">' + [0, 1, 2, 3, 4, 5, 6, 8, 10].map(function (n) { return '<option value="' + n + '"' + (it.study === n ? ' selected' : '') + '>' + (n ? n + ' h' : 'None') + '</option>'; }).join('') + '</select></label>' : '') + (FIRM[it.cat] ? '<label class="f">The way there<select id="iT">' + options([0, 10, 20, 30, 45, 60, 90].map(function (n) { return [String(n), n ? n + ' min' : 'None, at home']; }), String(tr)) + '</select></label>' : '') + '<label class="f">How often<select id="iE">' + [['1', 'Every week'], ['2', 'Every other week'], ['3', 'Every 3 weeks'], ['4', 'Every 4 weeks'], ['m', 'Once or twice a month']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === ((it.nth || []).length ? 'm' : String(it.every || 1)) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label><label class="f" id="iFb">First day<input type="date" id="iF" value="' + esc(it.from || '') + '"></label></div><div class="row" id="iM" role="group" aria-label="Which of the month">' + [[1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [-1, 'Last']].map(function (x) { return '<button type="button" class="b" data-w="' + x[0] + '" aria-pressed="' + ((it.nth || []).indexOf(x[0]) > -1) + '">' + x[1] + '</button>'; }).join('') + '<span>of the month</span></div><div class="row"><button type="button" class="b go" id="iGo">' + (isNew ? 'Add it' : 'Save') + '</button>' + (isNew ? '' : '<button type="button" class="b" id="iDel">Delete, every week</button>') + '</div>');
  dlg.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n, i = days.indexOf(n); if (i < 0) days.push(n); else days.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }; });
  var nth = (it.nth || []).slice(); function oft() { var v = el('iE').value; el('iFb').hidden = !(+v > 1); el('iM').hidden = v !== 'm'; } el('iE').onchange = oft; oft();
  dlg.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.w, i = nth.indexOf(n); if (i < 0) nth.push(n); else nth.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }; });
  function store(list) { return list.filter(function (x) { return x.id !== it.id; }); }
  function end(f) { if (back) { var o = { items: [it] }; f(o); dlg.close(); back(o.items[0] || null); } else if (draft) { f(draft); dlg.close(); setup(); } else change(function () { f(S); }); }
  el('iGo').onclick = function () {
    var n = el('iName').value.trim(), a = el('i1').value, b = el('i2').value, len = a && b ? mins(b) - mins(a) : 0;
    errBox().textContent = !n ? 'Write a name.' : !days.length && !cls ? 'Tap at least one day.' : days.length && (!a || !b) ? 'Fill in the start and the end.' : days.length && len <= 0 && !(it.cat === 'work' || it.cat === 'fun' || it.edge === 'sleep') ? 'The end has to be after the start.' : days.length && +el('iE').value > 1 && !el('iF').value ? 'Pick the first day.' : days.length && el('iE').value === 'm' && !nth.length ? 'Tap which one of the month.' : ''; if (errBox().textContent) return;
    var x = Object.assign({}, it, { name: n, days: days, start: a, end: b }); if (cls) x.study = +el('iS').value; if (el('iT')) { if (+el('iT').value !== tr0) x.trip = +el('iT').value; else delete x.trip; } delete x.every; delete x.from; delete x.nth; if (days.length && el('iE').value === 'm') x.nth = nth.sort(function (p, q) { return (p < 0 ? 9 : p) - (q < 0 ? 9 : q); }); else if (days.length && +el('iE').value > 1) { x.every = +el('iE').value; x.from = el('iF').value; }
    end(function (o) { var i = o.items.map(function (y) { return y.id; }).indexOf(it.id); if (i < 0) o.items.push(x); else o.items[i] = x; });
  };
  if (el('iDel')) el('iDel').onclick = function () { end(function (o) { o.items = store(o.items); }); };
}

// ---- the plan on the screen ----
// ---- a new semester (step 6.3): shared/semester.json has moved on, and this plan is from the one before ----
// S.sem = the semester of the plan (saved since step 6.3; before that the day the plan was made tells). S.past = [{sem, on, plan}]: the whole old plan, never changed. Classes stay only when the student says so
var leaving = null, notNow = false;
function oldPlan() { return !!(S.set && !demo && SEM.sure && S.made && (S.made < +plus(at(SEM.first), -60) || (S.sem && S.sem !== SEM.name && S.made < +at(SEM.first)))); }
function oldName() { return S.sem && S.sem !== SEM.name ? S.sem : 'Your last semester'; }
function newSemester() {
  if (!leaving) { leaving = {}; S.items.forEach(function (it) { leaving[it.id] = it.cat !== 'class'; }); } var c = S.items.filter(function (it) { return it.cat === 'class'; }), o = S.items.filter(function (it) { return it.cat !== 'class'; }), n = S.own.filter(function (x) { return x.due >= SEM.first; }).length;
  function li(it) { return '<li><label><input type="checkbox" data-stay="' + esc(it.id) + '"' + (leaving[it.id] ? ' checked' : '') + '><span><b>' + esc(it.name) + '</b> ' + (it.days.length && it.start ? dayList(it.days) + ', ' + clock(at('2027-01-01', it.start)) : 'Online') + '</span></label></li>'; }
  el('tools').hidden = true; el('today').hidden = true; el('sub').textContent = SEM.name;
  app.innerHTML = '<section class="card" id="newsem"><h2 tabindex="-1" id="nsT">' + esc(SEM.name) + ' starts ' + date(at(SEM.first)) + '</h2><p>' + (oldName() === 'Your last semester' ? 'Your last semester' : 'Your ' + esc(oldName()) + ' plan') + ' is kept. You can always read it.</p>' + (c.length ? '<h2>Which classes go on?</h2><p>Tap only the ones you have again.</p><ul class="list">' + c.map(li).join('') + '</ul>' : '') + (o.length ? '<h2>The rest of your week</h2><p>Still true? Take the tick away if not.</p><ul class="list two">' + o.map(li).join('') + '</ul>' : '') + '<p>Your BIOS 101 lab was ' + DAYS[S.set.day] + ', ' + clock(at('2027-01-01', S.set.start)) + '. Is that different now? Change it after this, under My week.</p>' + (n ? '<p>' + many(n, 'date') + ' of ' + esc(SEM.name) + (n === 1 ? ' is' : ' are') + ' already here. ' + (n === 1 ? 'It stays.' : 'They stay.') + '</p>' : '') + '<div class="row"><button type="button" class="b go big" id="nsGo">Start ' + esc(SEM.name) + '</button><button type="button" class="b" id="nsNo">Not now</button></div></section>';
  app.querySelectorAll('[data-stay]').forEach(function (b) { b.onchange = function () { leaving[b.dataset.stay] = b.checked; }; }); el('nsNo').onclick = function () { notNow = true; draw(); };
  el('nsGo').onclick = function () { load(); if (!oldPlan()) { draw(); return; } moveOn(); };
}
function moveOn() {
  var before = localStorage.getItem(KEY), was = JSON.parse(before), past = arr(was.past), stay = leaving || {}; delete was.past; S.past = past.concat([{ sem: S.sem || '', on: iso(new Date()), plan: was }]);
  var gone = S.items.filter(function (it) { return it.cat === 'class' && stay[it.id] === false; }); S.items = S.items.filter(function (it) { return stay[it.id] !== false; }); S.own = S.own.filter(function (o) { return o.due >= SEM.first; });
  ['done', 'r', 'pins', 'off', 'again', 'let', 'ex', 'x'].forEach(function (k) { S[k] = {}; }); S.log = []; ['look', 'keep', 'slow', 'stops'].forEach(function (k) { delete S[k]; }); if (S.me) delete S.me.goal;
  Object.keys(obj(S.cls)).forEach(function (k) { if (gone.some(function (it) { return SP.same(SP.key(it.name), k); })) delete S.cls[k]; else delete S.cls[k].syllabus; }); S.made = Date.now(); S.sem = SEM.name; todos(S.items); leaving = null; dayAt = null; var txt = JSON.stringify(S);
  try { localStorage.setItem(KEY, txt); } catch (e) { /* full */ } if (localStorage.getItem(KEY) !== txt) { try { localStorage.setItem(KEY, before); } catch (e) { /* it was never overwritten */ } load(); notNow = true; draw(); tell('This device is full. Nothing was changed.'); return; }
  draw(); window.scrollTo(0, 0); tell(SEM.name + ' is ready. Your old plan is under My classes.');
}
function pastSheet(i) {   // the old record: to read, never changed
  var l = arr(S.past), n = i === undefined ? l.length - 1 : i, x = l[n]; if (!x) return; var p = obj(x.plan), log = arr(p.log), c = {}, own = arr(p.own).slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }), cl = arr(p.items).filter(function (it) { return it.cat === 'class'; });
  log.forEach(function (r) { var k = r.cls || (/^(L\d|quiz|exam\d|weak|stay|idea)/.test(r.id) ? 'BIOS 101' : 'Other'); (c[k] = c[k] || []).push(r); }); var name = x.sem || 'Until ' + short(at(x.on)) + ', ' + x.on.slice(0, 4);
  sheet(esc(name), '<div id="cp">' + (l.length > 1 ? '<div class="row">' + l.map(function (y, j) { return '<button type="button" class="b" data-past="' + j + '" aria-pressed="' + (j === n) + '">' + esc(y.sem || short(at(y.on))) + '</button>'; }).join('') + '</div>' : '') + (obj(p.me).goal ? '<p>My goal: <b>' + esc(p.me.goal) + '</b></p>' : '') + '<h2>What I did</h2>' + (log.length ? '<ul class="list">' + Object.keys(c).sort().map(function (k) { return '<li><span class="grow"><b>' + esc(k) + '</b> ' + long(sum(c[k])) + ', ' + many(c[k].length, 'round') + '</span></li>'; }).join('') + '</ul>' : '<p>No rounds were written down.</p>') +
    '<h2>Classes</h2><ul class="list">' + cl.map(function (it) { var has = S.items.some(function (y) { return y.id === it.id; }); return '<li><span class="grow"><b>' + esc(it.name) + '</b>' + (obj(obj(p.cls)[SP.key(it.name)]).teacher ? '<br>' + esc(p.cls[SP.key(it.name)].teacher) : '') + '</span>' + (has ? '' : '<button type="button" class="b" data-back="' + esc(it.id) + '">Add to ' + esc(SEM.name) + '</button>') + '</li>'; }).join('') + '</ul>' + '<h2>Dates</h2>' + (own.length ? '<ul class="list">' + own.map(function (o) { return '<li><b>' + short(at(o.due)) + '</b><span class="grow">' + esc(SP.label(o)) + '</span></li>'; }).join('') + '</ul>' : '<p>No dates.</p>') + (arr(p.log).length ? '<details><summary>Every round</summary><ul class="list">' + log.map(function (r) { return '<li><b>' + short(new Date(r.at)) + '</b><span class="grow">' + esc(r.name) + '</span></li>'; }).join('') + '</ul></details>' : '') + '<div class="row"><button type="button" class="b" id="cpBack">All my classes</button></div></div>');
  dlg.querySelectorAll('[data-past]').forEach(function (b) { b.onclick = function () { pastSheet(+b.dataset.past); }; }); dlg.querySelectorAll('[data-back]').forEach(function (b) { b.onclick = function () { var it = cl.filter(function (y) { return y.id === b.dataset.back; })[0]; load(); S.items.push(JSON.parse(JSON.stringify(it))); var k = SP.key(it.name), o = obj(p.cls)[k]; if (o) { S.cls = obj(S.cls); S.cls[k] = Object.assign({}, o); delete S.cls[k].syllabus; } save(); pastSheet(n); dlg.dataset.again = 1; }; }); el('cpBack').onclick = classSheet; el('shut').focus();
}
// Undo after "erase everything here": the copy is only in memory, so it is gone when the page is left
function offerUndo(gone) {
  var u = el('undoWipe'); if (!u) { u = document.createElement('button'); u.type = 'button'; u.id = 'undoWipe'; u.textContent = '↶ Undo erase'; u.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;min-height:44px;padding:0 14px;font-weight:700;background:#fff6d6;color:#000;border:2px solid #b88a00;border-radius:8px'; document.body.appendChild(u); }
  u.onclick = function () { try { localStorage.setItem(KEY, gone); } catch (e) { return; } u.remove(); draft = null; load(); draw(); };
}
function draw() {
  if (dlg.open) dlg.close(); clearInterval(ticker);
  if (draft) return draft.talk ? talk() : setup();
  if (!S.set && !demo && !shownExample && S.items.some(function (c) { return c.cat === 'class'; })) { var w = obj(obj(S.draft).set); draft = Object.assign(fresh(), { items: keptClasses(fresh().items, S.items) }); Object.assign(draft.set, w); step = 0; return setup(); }
  if (!S.set) example();
  if (!run && !notNow && oldPlan()) { plan = build(); return newSemester(); }
  plan = build(); if (run) return focus();
  if (!dayAt) { var t0 = iso(new Date()); dayAt = t0 < SEM.first ? SEM.first : t0; }
  el('tools').hidden = !!demo; el('bMenu').hidden = !!demo; SP.inks(S); el('today').hidden = false; el('today').innerHTML = nowCard(); el('sub').textContent = SEM.name + (SEM.sure ? '' : ' (the dates are not confirmed yet)') + '. Miss a round? It moves to your next free time.'; document.title = 'My Study Plan | BIOS101 Labs';
  var N = notes(), h = (demo ? N[0] : '') + '<div class="tabs" role="group" aria-label="View">' + [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['sem', 'Semester']].map(function (x) { return '<button type="button" class="b" data-v="' + x[0] + '" aria-pressed="' + (view === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + { day: dayView, week: weekView, month: monthView, sem: semView }[view]() + (demo ? '' : N[0]) + N[1] + '<div class="row noprint"><button type="button" class="b" id="ics">Send to my phone calendar</button><button type="button" class="b" id="print">Print</button></div>';
  app.innerHTML = h + (demo ? '<p class="safe">' + SAFE + '</p>' : '');
  var w7 = el('week7'), cal = app.querySelector('.tabs'); if (w7 && cal && !demo && window.innerWidth < 600) { w7.className = 'card then low'; app.insertBefore(w7, cal.nextElementSibling.nextElementSibling); }
  wire();
}
// ---- color = whose it is, a word and a border = what it is (step 7.3) ----
var OFF_CLASS = '#59636b', STUDY = { study: 1, srs: 1, practice: 1 };
function inkOf(c) { return SP.ink(c, S); }
function evCls(e) { var c = e.cat === 'class' ? SP.key(e.name) : e.t ? e.t.cls : e.log ? clsOf(e.log === true ? e : e.log) : ''; return c === 'No class' || c === 'Other' ? '' : c || ''; }
function evInk(e) { var c = evCls(e); return c ? inkOf(c) : OFF_CLASS; }
function evType(e) { return e.cat === 'class' ? ' cls' : e.cat === 'practice' ? ' ex' : ''; }
function evName(e) { var c = STUDY[e.cat] ? evCls(e) : ''; return c && String(e.name).replace(/\s/g, '').toUpperCase().indexOf(c.replace(/\s/g, '').toUpperCase()) < 0 ? c + ' · ' + e.name : e.name; }
function key() {
  var l = myClasses().map(function (c) { return '<span style="--c:' + inkOf(c.course) + '">' + esc(c.course) + '</span>'; }).join('');
  return '<p class="key">' + l + '<span class="k-cls">Class time</span><span class="k-st">Study round</span><span class="k-ex">Exam study</span><span style="--c:' + OFF_CLASS + '">Not a class</span></p>';
}
function marks(k) { return S.log.filter(function (l) { return iso(new Date(l.at)) === k; }).length; }
// ---- Today: one thing, and why ----
// THE RULE, always in this order (test-next.mjs checks it):
// 1. Time left against work left: the days until it has to be done, minus the days of work that are left. Less than 1 day of room, less than 3, less than 7, more.
//    The weekly study of a class has no real date, so it is never in the first group.
// 2. An exam or a quiz goes before other work. 3. Then a class the student marked hard. 4. Then what was shaky. The same in all four: what is due first.
function clockNow() { var n = new Date(); return demo && exampleDay !== iso(n) ? at(exampleDay, '09:00') : n; }   // the example stands on its own day
function left(t) { return Math.max(1, t.need - (S.r[t.id] || 0)); }
function weigh(t, now) { var room = (t.due - now) / DAY - left(t) / perDay(); return [room < 1 && !WEEKLY[t.kind] ? 0 : room < 3 ? 1 : room < 7 ? 2 : 3, /^(exam|test|quiz)$/.test(t.kind) ? 0 : 1, hard(t) ? 0 : 1, t.kind === 'again' ? 0 : 1, +t.due]; }
function choices() {   // what can be done now, best first. Empty when today is off, or has no room left
  var now = clockNow(), k = iso(now), seen = {}; if (isOff(k) || !plan.blocks.some(function (b) { return iso(b.a) === k; })) return [];
  return plan.all.filter(function (t) {
    if (isDone(t) || S.let[t.id]) return false; var g = t.part !== undefined ? t.own : t.kind === 'pre' || t.kind === 'post' ? t.kind + t.lab : ''; if (g) { if (seen[g]) return false; seen[g] = 1; }   // steps and parts go in their order
    if (t.needs && t.needs.some(function (id) { return plan.all.some(function (x) { return x.idea === id && !isDone(x); }); })) return false;   // an idea waits for the ideas it needs
    if (t.from > now || (t.hard || t.due) <= now) return false; for (var i = Math.min(t.need - 1, S.r[t.id] || 0), all = true; i < t.need; i++) { var p = S.pins[t.id + '#' + i]; if (!p || at(p.slice(0, 10), p.slice(11)) <= now) all = false; } return !all;   // moved to later by the student: not now
  }).map(function (t, i) { return { t: t, w: weigh(t, now), i: i }; }).sort(function (a, b) { for (var j = 0; j < 5; j++) if (a.w[j] !== b.w[j]) return a.w[j] - b.w[j]; return a.i - b.i; }).map(function (x) { return x.t; });
}
function nextUp() {
  var l = choices(); if (l.length) { var n = l.filter(function (t) { return passed.indexOf(t.id) < 0; }); if (!n.length) { passed = []; n = l; } return n[0]; }
  return (plan.blocks[0] || {}).t || null;
}
// something new and hard starts with 12 minutes. Also when the student said that it was not clear how it works
function fresh1(t) { if (/^(again|review|recall|idea|weak|stay)$/.test(t.kind) || S.r[t.id]) return false; var key = goal1(t).key; return !S.log.some(function (l) { if (WEEKLY[t.kind]) return l.id.split('.')[1] === t.course; var x = find(l.id); return x && goal1(x).key === key; }); }
function small(t) { return S.set.len > 12 && ((hard(t) && fresh1(t)) || stuck(t) === 'how'); }
function inDays(d) { var n = Math.round((midnight(d) - midnight(clockNow())) / DAY); return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'; }
function reason(t) {
  var s, o = t.own && every().filter(function (x) { return x.id === t.own; })[0], k = SP.kind(o || {}), l = t.lab && labs.filter(function (x) { return x.n === t.lab; })[0], first = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
  if (t.kind === 'test') s = (SP.courseOf(o) || o.name) + ' ' + k.name.toLowerCase() + ' ' + inDays(at(o.due)) + '.';
  else if (t.kind === 'own') s = (o.kind ? k.name + ' for ' + (SP.courseOf(o) || 'you') + '. ' : '') + 'Due ' + inDays(at(o.due)) + '.';
  else if (t.kind === 'exam') s = 'Lab Exam ' + t.id.charAt(4) + ' ' + inDays(t.due) + '.'; else if (t.kind === 'quiz') s = 'Lab ' + t.id.split('.')[1] + ' is ' + inDays(t.due) + '. It can start with a quiz on Lab ' + t.lab + '.';
  else if (t.kind === 'pre' || t.kind === 'read') s = 'Lab ' + t.lab + ' is ' + inDays(labTime(l).start) + '.'; else if (t.kind === 'post') s = 'Lab ' + t.lab + ' is still fresh. Finish it ' + (Math.round((midnight(t.due) - midnight(clockNow())) / DAY) < 2 ? inDays(t.due) : 'before ' + date(t.due)) + '.';
  else if (t.kind === 'review') s = 'You had this class ' + (iso(t.from) === iso(clockNow()) ? 'today' : 'yesterday') + '. Now it sticks best.'; else if (t.kind === 'recall') s = 'What do you still know from last week?'; else if (t.kind === 'again') s = 'It was shaky last time. One more look.'; else if (t.kind === 'idea' || t.kind === 'stay') s = t.why; else if (t.kind === 'weak') s = 'You missed ' + many(t.topics[0].n, 'question') + ' on ' + t.topics[0].name + (t.topics.length > 1 ? ', and ' + many(t.topics.length - 1, 'more topic') : '') + '.'; else s = many(left(t), 'round') + ' for this class left this week.';
  return first(s) + (small(t) ? hard(t) && fresh1(t) ? ' New and hard: start small.' : ' Small steps this time.' : hard(t) ? ' You marked it hard.' : '') + (/^(own|pre|post)$/.test(t.kind) && weigh(t, clockNow())[0] === 0 && !/today|tomorrow/.test(s) ? ' Little time is left.' : '');
}
function first12(t) { return small(t) ? 12 : fits(); }
function nowCard() {
  var now = clockNow(), t = plan.show(now), on = t.ev.filter(function (e) { return !e.log && !e.t && e.cat !== 'brk' && e.a <= now && e.b > now; })[0], l = choices(), T = nextUp(), b = T && plan.blocks.filter(function (x) { return x.t === T; })[0], x = marks(t.k), todo = rounds(plan.blocks.filter(function (y) { return iso(y.a) === t.k; })), h, w = [], F = T ? first12(T) : 0;
  if (demo) w.push('Example, ' + date(now)); if (T && !l.length && b) w.push(near(b.a) + ', ' + clock(b.a)); else if (on && !demo) w.push(esc(on.name) + ' until ' + clock(on.b)); else if (T && !demo) w.push('Now'); if (T) { if (T.cls && title(T).indexOf(T.cls) < 0) w.push(esc(T.cls)); w.push(many(left(T), 'round') + ' left'); }
  h = '<div class="main">' + tomato(x + todo ? x / (x + todo) : 0, 'now') + '<div><p class="when">' + (w.join(' · ') || 'Today') + '</p>';
  if (T) h += '<h2>' + esc(title(T)) + '</h2><p class="why">' + esc(reason(T)) + '</p><div class="row"><button type="button" class="b go big" id="start">Start ' + F + ' minutes</button>' + (l.length > 1 ? '<button type="button" class="b" id="other">Not this one</button>' : '') + (F > 12 ? '<button type="button" class="b" id="quick">I have 15 minutes</button>' : small(T) && fits() > 12 ? '<button type="button" class="b" id="full">Start ' + fits() + '</button>' : '') + '</div>' + '<!--rounds-->' + (demo ? '' : '<label class="aim">In this round I will<input type="text" id="goal" maxlength="120" autocomplete="off" value="' + esc(goalOf(T)) + '"></label><details class="more"><summary>Move it, or no study today</summary><div class="row">' + (b ? '<button type="button" class="b" id="mv">Move it</button>' : '') + (l.length ? '<button type="button" class="b" id="notToday">No study today</button>' : '') + '</div></details>');
  else h += '<h2>Nothing left to study</h2><p class="why">Rest is part of the plan.</p>';
  var door = demo && !started() ? '<div class="note ex"><p><b>This is an example.</b> Give me your syllabi, and it becomes your own calendar.</p>' + (SYLLABUS_OPEN ? '<a class="b go big" id="mineSyl" href="syllabus.html">Add my syllabi</a>' : '') + '<button type="button" class="b" id="talk">🎤 Say my week</button><button type="button" class="b" id="mine">Fill it in by hand</button></div>' : '';
  var todays = demo ? [] : t.ev.filter(function (e) { return e.ks && !e.log && e.b > now; }), mineNow = todays.slice(0, 3).map(function (e) { return '<li style="--c:' + evInk(e) + '"><span class="dot"></span><span class="grow"><b>' + clock(e.a) + '</b> ' + esc(evName(e)) + ' <span class="nw">(' + many(e.ks.length, 'round') + ')</span></span></li>'; }).join('') + (todays.length > 3 ? '<li><span class="grow">and ' + (todays.length - 3) + ' more in the calendar</span></li>' : '');
  var list = mineNow ? '<ul class="rounds" aria-label="Today’s rounds">' + mineNow + '</ul>' : ''; h = h.indexOf('<!--rounds-->') > -1 ? h.replace('<!--rounds-->', list) : h + list;
  return door + h + '</div></div>' + (started() ? '<div class="note ex"><p><b>You started already.</b> Kept: ' + kept(started()) + '.</p><button type="button" class="b go big" id="goOn">Go on</button><button type="button" class="b" id="anew">Start again</button></div>' : '') + '<div class="then" id="week7">' + week7(now) + '<p>Today: ' + x + ' of ' + many(x + todo, 'round') + ' done.</p></div>';
}
function kept(d) { var l = []; if (d.set.day) l.push('lab ' + LONG[d.set.day] + (d.set.start ? ', ' + clock(at('2027-01-01', d.set.start)) : '')); if (arr(d.items).length) l = l.concat(arr(d.items).slice(0, 3).map(function (x) { return esc(x.name); })); if (arr(d.own).length) l.push(many(d.own.length, 'date')); return l.join(', '); }
// the last week of the semester and the finals: then and now, and the file to take along (steps 5.7 and 5.8). Once; S.bye = the semester that was said good-bye to
function byeCard() { var t = iso(new Date()); if (S.bye === SEM.name || t < iso(plus(at(SEM.last), -7)) || t > iso(plus(at(SEM.finals2 || SEM.last), 60)) || !(/"about"/.test('nu.proof.v1' in acct ? acct['nu.proof.v1'] : localStorage.getItem('nu.proof.v1')))) return ''; return '<div class="note" id="bye"><p><b>See how far you came.</b> Your first words and your words now. Take them with you in one file.</p><a class="b" href="map.html">My biology map</a><button type="button" class="b" id="noBye">Not now</button></div>'; }
// what can come later, one card at a time (S.todo: what was not said yet)
var LATER = {
  syl: ['Exams and due dates.', 'I find them in your syllabi.', 'Next: add my syllabi', 'Later'],   // once, right after the first week is saved
  cls: ['Your other classes.', 'The plan studies around them.', '+ Class', 'That is all'], work: ['Work, children, sport.', 'The plan keeps that time free.', '+ Work', 'That is all', '+ Something else'],
  day: ['Your day.', '', 'Change it', 'That is right'], date: ['Exams and due dates.', 'You study on the days before.', '+ Exam or due date', 'Not now'], meal: ['Meals and breaks.', 'Tap the ones you want.', 'Pick them', 'Not now'] };
function later() { return S.todo ? Object.keys(LATER).filter(function (k) { return S.todo[k]; })[0] : ''; }
function laterCard() {
  var k = later(), L = LATER[k], n = k && S.items.filter(function (x) { return k === 'cls' ? x.cat === 'class' : k === 'work' && (x.cat === 'work' || x.cat === 'other'); }); if (!k) return '';
  return '<div class="note" id="more1"><p><b>' + L[0] + '</b> ' + (n.length ? 'In the plan: ' + esc(n.map(function (x) { return x.name; }).join(', ')) + '. Another one?' : k === 'day' ? 'Now the plan uses ' + clock(at('2027-01-01', S.set.wake)) + ' to ' + clock(at('2027-01-01', S.set.sleep)) + '.' : L[1]) + '</p>' + (k === 'syl' ? '<a class="b" id="m1a" href="syllabus.html">' + L[2] + '</a>' : '<button type="button" class="b" id="m1a">' + L[2] + '</button>') + (L[4] ? '<button type="button" class="b" id="m1b">' + L[4] + '</button>' : '') + '<button type="button" class="b" id="m1x">' + L[3] + '</button></div>';
}
function past(k) { change(function () { delete S.todo[k]; if (!Object.keys(S.todo).length) delete S.todo; }); if (el('more1')) el('more1').querySelector('a, button').focus({ preventScroll: true }); }
function wireLater() {
  var k = later(); if (!k || !el('more1')) return; function add(c) { itemSheet(Object.assign({ id: 'i' + Date.now().toString(36), cat: c, name: '', days: [], start: '', end: '' }, c === 'class' ? { study: 3 } : {}), true); }
  el('m1x').onclick = function () { past(k); }; if (el('m1b')) el('m1b').onclick = function () { add('other'); };
  el('m1a').onclick = function () { if (k === 'syl') past(k); else if (k === 'cls') add('class'); else if (k === 'work') add('work'); else if (k === 'day') times(2); else if (k === 'date') addOwn('', { test: true }); else mealSheet(); };
}
function mealSheet() {
  var l = fresh().items; sheet('Meals and breaks', '<p>Tap the ones you want. Change the time later.</p><div class="row">' + l.map(function (x, i) { return '<button type="button" class="b" data-meal="' + i + '" aria-pressed="false">' + esc(x.name.replace(/[:,].*/, '')) + ', ' + clock(at('2027-01-01', x.start)) + '</button>'; }).join('') + '</div><div class="row"><button type="button" class="b go" id="mealGo">Put them in</button></div>');
  dlg.querySelectorAll('[data-meal]').forEach(function (b) { b.onclick = function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }; });
  el('mealGo').onclick = function () { var p = [].map.call(dlg.querySelectorAll('[data-meal][aria-pressed=true]'), function (b) { return l[b.dataset.meal]; }); if (!p.length) { errBox().textContent = 'Tap at least one.'; return; } load(); S.items = S.items.concat(p); save(); past('meal'); };
}
function week7(now) {   // the next 7 days of exams, quizzes and due dates
  var h = '', n = 0; for (var i = 0; i < 7; i++) dated(iso(plus(midnight(now), i))).forEach(function (d) { if (d.kind === 'no-class') return; n++; h += '<li><b>' + (i ? DAYS[plus(now, i).getDay()] : 'Today') + '</b>' + dateLine(d) + '</li>'; });
  if (n) return '<p class="when">The next 7 days</p><ul class="dues">' + h + '</ul>';
  for (i = 7; i < 130; i++) { var l = dated(iso(plus(midnight(now), i))).filter(function (d) { return d.kind !== 'no-class'; }); if (l.length) return '<p class="when">Nothing in the next 7 days</p><p>Then:</p><ul class="dues"><li><b>' + short(plus(now, i)) + '</b>' + dateLine(l[0]) + '</li></ul>'; }
  return '<p class="when">No dates yet</p><p>Tap “+ Task or exam” and add your exams and due dates.</p>';
}
var SAFE = 'Your instructor cannot see this plan on the site.';
function notes() {
  if (demo) return [(demo.own.length ? '<div class="note"><p><b>' + many(demo.own.length, 'date') + ' from your syllabi ' + (demo.own.length === 1 ? 'is' : 'are') + ' saved.</b> Now add your week. Then the plan makes the study time.</p></div>' : ''), ''];
  var l = [], h = '', out = false; function put(x) { if (x) l.push(x); } try { out = !localStorage.getItem('bios101_session'); } catch (e) { /* storage is off */ }
  put(threeDays()); put(laterCard()); h = '';
  var full = plan.miss.filter(function (t) { return !inEasy(t); }); if (full.length) { var F = fullWeek(full); h += '<div class="note" id="tight"><p><b>The week of ' + short(at(F.w)) + ' is too full.</b> ' + many(over(F.l), 'round') + ' did not fit: ' + esc(F.l.slice(0, 3).map(title).join(', ')) + (F.l.length > 3 ? ' and more' : '') + '.</p><button type="button" class="b" id="fit">Make it fit</button></div>'; put(h); h = ''; }
  put(lookCard());
  if (plan.shelf.length) h += '<div class="note"><p><b>' + many(plan.shelf.length, 'step') + ' from before.</b> Pick one, or let them go.</p><button type="button" class="b" id="shelf">Look at them</button></div>'; put(h); h = '';
  if (!S.later && !later() && !myClasses().some(said)) h += '<div class="note"><p><b>3 quick questions for each class.</b> Then a hard class gets your best time.</p><button type="button" class="b" id="askCls">Answer them</button><button type="button" class="b" id="noCls">Not now</button></div>'; put(h); h = '';
  put(byeCard());
  if (S.pad.length) h += '<div class="note"><p><b>' + many(S.pad.length, 'thing') + ' you wrote down</b> while you studied.</p><button type="button" class="b" id="pad">Look at them</button></div>'; put(h); h = '';
  if (out) h += '<div class="note"><p>Your plan is saved on this device only. ' + SAFE + '</p><a class="b bios-closed-only" href="' + BASE + 'account/index.html">Sign in to keep it everywhere</a></div>'; put(h); h = out ? '' : '<p class="safe">Your plan is saved in your account. ' + SAFE + '</p>';
  return [l.slice(0, 3).join(''), l.slice(3).join('') + h];   // never more than three cards above the calendar. The others are under it
}
function offBtn(k) { return k < iso(new Date()) ? '' : '<button type="button" class="b" data-off="' + k + '">' + (isOff(k) ? 'Study on this day' : 'No study this day') + '</button>'; }
function strip() { var m = monday(at(dayAt)), t = iso(new Date()); return '<div class="strip"><button type="button" class="b" data-go="' + iso(plus(m, -7)) + '" aria-label="Week before">←</button>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { var d = plus(m, i), k = iso(d); return '<button type="button" class="b' + (k === t ? ' today' : '') + '" data-go="' + k + '" aria-label="' + LONG[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + '" aria-pressed="' + (k === dayAt) + '"><span>' + DAYS[d.getDay()] + '</span><b>' + d.getDate() + '</b></button>'; }).join('') + '<button type="button" class="b" data-go="' + iso(plus(m, 7)) + '" aria-label="Week after">→</button></div>'; }
function dayName(k) { return k === SEM.first ? 'First day of classes. ' : resting(k) ? SEM.rest + '. ' : SEM.finals1 && k >= SEM.finals1 && k <= SEM.finals2 ? 'Final exams. ' : k === SEM.last ? 'Last day of classes. ' : ''; }
function dayView() {
  var d = at(dayAt), s = plan.show(d), now = new Date(), t = s.wake, rows = '', can = s.ev.filter(function (e) { return e.cat !== 'brk'; }), did = can.filter(function (e) { return e.log || X(e.key).done; }).length;
  s.notes.forEach(function (n) { rows += '<li class="whole">' + dateLine(n) + '</li>'; });
  function gap(a, b) { var m = (b - a) / MIN; if (m >= 20) rows += '<li class="free"><span class="tm">' + clock(a) + '</span><span>Free, ' + long(m) + '</span></li>'; }
  function free(a, b) { s.trips.forEach(function (x) { var p = Math.max(a, x.s), q = Math.min(b, x.z); if (q <= p) return; gap(a, new Date(p)); rows += '<li class="free"><span class="tm">' + clock(new Date(p)) + '</span><span>Travel, ' + long((q - p) / MIN) + '</span></li>'; a = new Date(q); }); if (b > a) gap(a, b); }
  s.ev.forEach(function (e) {
    if (e.a > t) free(t, e.a); if (e.b > t) t = e.b;
    rows += '<li><span class="tm">' + clock(e.a) + '</span>' + tile(e, now, true) + '</li>';
  }); if (t < s.sleep) free(t, s.sleep);
  rows += '<li><span class="tm">' + clock(s.sleep) + '</span><div class="ev" style="--c:' + CAT.sleep[1] + '"><b>Sleep</b> ' + long((mins(S.set.wake) - mins(S.set.sleep) + 1440) % 1440) + '</div></li>';
  return '<section class="card">' + strip() + '<div class="top wrap"><h2>' + LONG[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + '</h2><div class="row">' + (dayAt !== iso(now) ? '<button type="button" class="b" data-go="' + iso(now) + '">Today</button>' : '') + offBtn(dayAt) + '</div></div>' + (dayName(dayAt) ? '<p><b>' + dayName(dayAt) + '</b></p>' : '') + (s.lost.length ? '<p><b>No room today for: ' + esc(s.lost.join(', ')) + '.</b></p>' : '') + (s.skipped.length ? '<p class="row">Skipped: ' + s.skipped.map(function (it) { return '<button type="button" class="b" data-un="' + esc(it.id + '@' + s.k) + '">Put back ' + esc(it.name) + '</button>'; }).join('') + '</p>' : '') + '<div class="prog" role="img" aria-label="' + did + ' of ' + can.length + ' blocks done"><i style="width:' + (can.length ? 100 * did / can.length : 0) + '%"></i></div><ol class="line" style="--r:' + Math.ceil((rows.match(/<li/g) || []).length / 2) + '">' + rows + '</ol>' + key() + '</section>';
}
function tile(e, now, big) {
  var on = !e.log && e.a <= now && e.b > now, n = e.ks ? e.ks.length : e.log ? e.n : 0, done = e.log || X(e.key).done, more = (e.t ? what(e.t) : CAT[e.cat] && e.cat !== 'brk' ? CAT[e.cat][0] : 'Walk, eat, rest'), c = '--c:' + evInk(e);
  return '<button type="button" class="ev' + (on ? ' on' : '') + (done ? ' did' : '') + evType(e) + '" data-e="' + esc(e.key) + '" data-k="' + iso(e.a) + '" style="' + c + '">' + (big ? '<b>' + (done ? '✓ ' : '') + esc(evName(e)) + '</b> <span class="nw">' + esc(more) + '</span> <span class="nw">' + long((e.b - e.a) / MIN) + '</span>' + (n ? '<span class="toms" aria-label="' + many(n, 'round') + '">' + new Array(n + 1).join('<i' + (e.log ? ' class="ripe"' : '') + '></i>') + '</span>' : '') + (X(e.key).notes ? '<span class="nt">' + esc(X(e.key).notes) + '</span>' : '') : '') + '</button>';
}
function weekView() {
  var narrow = window.innerWidth < 900, n = narrow ? 3 : 7, m = narrow ? at(dayAt) : monday(at(dayAt)), mon = monday(at(dayAt)), now = new Date(), H = narrow ? 80 : 56, h0 = Math.floor(mins(S.set.wake) / 60), sl = mins(S.set.sleep), h1 = Math.ceil((sl <= mins(S.set.wake) ? sl + 1440 : sl) / 60), lab = labs.filter(function (l) { return l.week === iso(mon); })[0], hd = '<span></span>', cols = '', hrs = '', due = '';
  for (var t = h0; t < h1; t++) hrs += '<span style="top:' + (t - h0) * H + 'px">' + (t % 12 || 12) + (t % 24 < 12 ? ' am' : ' pm') + '</span>';
  if (narrow) { var first = []; for (var j = 0; j < n; j++) plan.show(plus(m, j)).ev.forEach(function (e) { first.push(e.a.getHours()); }); if (first.length) h0 = Math.max(h0, Math.min.apply(null, first)); hrs = ''; for (t = h0; t < h1; t++) hrs += '<span style="top:' + (t - h0) * H + 'px">' + (t % 12 || 12) + (t % 24 < 12 ? ' am' : ' pm') + '</span>'; }
  for (var i = 0; i < n; i++) {
    var d = plus(m, i), s = plan.show(d), k = s.k; hd += '<button type="button" class="wd' + (k === iso(now) ? ' today' : '') + '" data-day="' + k + '" aria-label="Open ' + LONG[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + '"><b>' + DAYS[d.getDay()] + '</b> ' + d.getDate() + (s.notes.length ? s.notes.map(function (n) { return SP.kind(n.o); }).filter(function (x, i, l) { return l.map(function (y) { return y.short; }).indexOf(x.short) === i; }).slice(0, 3).map(function (x) { return ' <span class="mk ' + x.group + '"><span class="wide">' + x.name + '</span><span class="thin">' + x.short + '</span></span>'; }).join('') : isOff(k) ? ' <span class="exm">Off</span>' : '') + '</button>';
    s.notes.forEach(function (n) { due += '<li><b>' + DAYS[d.getDay()] + ' ' + d.getDate() + '</b>' + dateLine(n) + '</li>'; }); var last = null; cols += '<div class="wc" data-d="' + k + '" style="height:' + (h1 - h0) * H + 'px">' + s.ev.map(function (e) {
      var top = ((e.a - midnight(d)) / 36e5 - h0) * H, ht = Math.max(13, (e.b - e.a) / 36e5 * H - 2), over = last && e.a < last ? ' half' : '', done = e.log || X(e.key).done; last = !last || e.b > last ? e.b : last; if (top < 0) { ht += top; top = 0; if (ht < 8) return ''; }
      return '<button type="button" class="wb' + (done ? ' did' : '') + evType(e) + (e.ks && !e.half ? ' rounds' : '') + (ht < 36 ? ' one' : '') + over + '" ' + (e.log || e.hold || e.cat === 'brk' ? '' : 'draggable="true" ') + 'data-e="' + esc(e.key) + '" data-k="' + k + '" style="--c:' + evInk(e) + ';--r:' + S.set.len * H / 60 + 'px;--p:' + pom() * H / 60 + 'px;top:' + top + 'px;height:' + ht + 'px" title="' + esc(clock(e.a) + ' to ' + clock(e.b) + ': ' + e.name) + '" aria-label="' + esc(LONG[d.getDay()] + ' ' + clock(e.a) + ' to ' + clock(e.b) + ', ' + evName(e) + (done ? ', done' : '')) + '"><b>' + (done ? '✓ ' : '') + esc(evName(e)) + '</b>' + (ht >= (narrow ? 60 : 36) ? '<span>' + clock(e.a) + (e.half ? '' : e.ks ? ' · ' + many(e.ks.length, 'round') : '') + '</span>' : '') + '</button>';
    }).join('') + (k === iso(now) ? '<i class="nowline" style="top:' + ((now - midnight(now)) / 36e5 - h0) * H + 'px"></i>' : '') + '</div>';
  }
  return '<section class="card"><div class="top wrap"><h2>' + (narrow ? DAYS[m.getDay()] + ' ' + MON[m.getMonth()] + ' ' + m.getDate() + ' to ' + DAYS[plus(m, 2).getDay()] + ' ' + plus(m, 2).getDate() : weekName(m)) + '</h2><div class="row noprint"><button type="button" class="b" data-go="' + iso(plus(at(dayAt), -n)) + '" aria-label="' + (narrow ? 'Three days before' : 'Week before') + '">←</button><button type="button" class="b" data-go="' + iso(now) + '">' + (narrow ? 'Today' : 'This week') + '</button><button type="button" class="b" data-go="' + iso(plus(at(dayAt), n)) + '" aria-label="' + (narrow ? 'Three days after' : 'Week after') + '">→</button></div></div><div class="wk' + (narrow ? ' three' : '') + '"><div class="wh">' + hd + '</div><div class="wg" style="--h:' + H + 'px"><div class="hrs">' + hrs + '</div>' + cols + '</div></div>' + (due ? '<h2>Quizzes, exams and due dates this week</h2><ul class="dues">' + due + '</ul>' : '') + '<p class="noprint"><span class="mouse">Click a block to open it minute by minute, or drag it to another time.</span><span class="touch">Tap a day at the top to read the names.</span></p>' + key() + '</section>';
}
// a month at once (step 4.2): dates, labs, and how full each day is. On a phone the marks are in the grid and the names under it
function monthView() {
  var d0 = at(dayAt), first = new Date(d0.getFullYear(), d0.getMonth(), 1), next = new Date(d0.getFullYear(), d0.getMonth() + 1, 1), now = iso(new Date()), cells = '', names = '', lim = perDay();
  for (var d = monday(first); d < next || d.getDay() !== 1; d = plus(d, 1)) {
    var k = iso(d), out = d < first || d >= next, x = plan.day(d), l = dated(k), lab = labs.filter(function (z) { return iso(labTime(z).start) === k; })[0], free = lab && noClass({ name: 'BIOS101 Lab' }, k), load = isOff(k) && !x.load ? 0 : x.load, part = Math.min(1, load / lim);
    if (lab && free) lab = null; var say = LONG[d.getDay()] + ', ' + short(d) + ': ' + (l.length ? l.map(function (n) { return SP.kind(n.o).name + ' ' + n.name; }).join(', ') + ', ' : '') + (lab ? 'Lab ' + lab.n + ', ' : '') + (isOff(k) ? 'no study' : many(Math.ceil(load), 'round'));
    cells += '<button type="button" class="mo-d' + (out ? ' out' : '') + (k === now ? ' today' : '') + '" data-day="' + k + '" aria-label="' + esc(say) + '"><b>' + (d.getDate() === 1 ? '<span class="wide">' + MON[d.getMonth()] + ' </span>' : '') + d.getDate() + '</b>' + l.slice(0, 4).map(function (n) { var z = SP.kind(n.o); return '<span class="mk ' + z.group + '"><span class="wide">' + esc(n.name) + '</span><span class="thin">' + z.short + '</span></span>'; }).join('') + (l.length > 4 ? '<span>+' + (l.length - 4) + '</span>' : '') + (lab ? '<span class="mo-l"><span class="wide">Lab ' + lab.n + '</span><span class="thin">L' + lab.n + '</span></span>' : '') + (resting(k) ? '<span class="wide">' + SEM.rest + '</span>' : '') + '<i class="mo-b"><i style="width:' + Math.round(100 * part) + '%"></i></i></button>';
    if (!out || l.length) l.forEach(function (n) { names += '<li><b>' + DAYS[d.getDay()] + ' ' + d.getDate() + '</b>' + dateLine(n) + '</li>'; });
  }
  var before = new Date(d0.getFullYear(), d0.getMonth() - 1, 1);
  return '<section class="card"><div class="top wrap"><h2>' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][first.getMonth()] + ' ' + first.getFullYear() + '</h2><div class="row noprint"><button type="button" class="b" data-go="' + iso(before) + '" aria-label="Month before">←</button><button type="button" class="b" data-go="' + now + '">This month</button><button type="button" class="b" data-go="' + iso(next) + '" aria-label="Month after">→</button></div></div><div class="mo-h" aria-hidden="true">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<b>' + DAYS[n] + '</b>'; }).join('') + '</div><div class="mo-g">' + cells + '</div><p>Tap a day to open it. The bar shows how full it is.</p>' + (names ? '<div class="touch"><h2>Exams, quizzes and due dates</h2><ul class="dues">' + names + '</ul></div>' : '<p>No exams or due dates this month.</p>') + '</section>';
}
function weekNo(m) { return Math.round((m - monday(at(SEM.first))) / (7 * DAY)) + 1; }
function weekName(m) { var e = plus(m, 6), n = weekNo(m), l = labs.filter(function (x) { return x.week === iso(m); })[0]; return (SEM.break1 && iso(m) === iso(monday(at(SEM.break1))) ? SEM.rest + ' · ' : iso(m) >= iso(monday(at(SEM.first))) && iso(m) <= SEM.last ? 'Week ' + n + (l ? ' · Lab ' + l.n : '') + ' · ' : '') + MON[m.getMonth()] + ' ' + m.getDate() + ' to ' + MON[e.getMonth()] + ' ' + e.getDate(); }
function labSteps(l) { return plan.all.filter(function (t) { return t.lab === l.n && (t.kind === 'pre' || t.kind === 'post'); }); }
function semView() {
  var h = '', now = iso(monday(new Date())), rows = [], top = 1;
  for (var m = monday(at(SEM.first)); iso(m) <= SEM.end; m = plus(m, 7)) { var a = iso(m), z = iso(plus(m, 7)), p = rounds(plan.blocks.filter(function (b) { var k = iso(b.a); return k >= a && k < z; })), d = S.log.filter(function (l) { var k = iso(new Date(l.at)); return k >= a && k < z; }).length, ex = [], few = 0; for (var i = 0; i < 7; i++) dated(iso(plus(m, i))).forEach(function (n) { if (SP.kind(n.o).exam) ex.push(mark(n.o) + ' ' + esc(short(plus(m, i)) + ', ' + n.name)); else if (n.kind !== 'no-class') few++; }); if (SEM.finals1 && SEM.finals1 >= a && SEM.finals1 < z) ex.push('<b>Final exams week</b>'); if (few) ex.push(few + (few === 1 ? ' quiz or due date' : ' quizzes and due dates')); rows.push([m, p, d, ex]); top = Math.max(top, p + d); }
  rows.forEach(function (r) { var k = iso(r[0]); h += '<li><button type="button" class="wr' + (k === now ? ' today' : '') + '" data-week="' + k + '"><b>' + weekName(r[0]) + '</b><span class="bar"><i class="ripe" style="width:' + 100 * r[2] / top + '%"></i><i style="width:' + 100 * r[1] / top + '%"></i></span><span>' + (r[2] ? r[2] + ' done, ' : '') + many(r[1], 'round') + (r[2] ? ' to go' : '') + '</span>' + (r[3].length ? '<span class="wd3">' + r[3].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>' : '') + '</button></li>'; });
  return '<section class="card"><h2>' + SEM.name + ', week by week</h2><ol class="weeks">' + h + '</ol></section><section class="card"><h2>BIOS101: one tomato for each step. Finish it, and it turns red.</h2><div class="vine">' + labs.map(function (l) { var s = labSteps(l), r = s.filter(did).length; return '<button type="button" class="truss" data-lab="' + l.n + '" aria-label="Lab ' + l.n + ', ' + esc(l.title) + ': ' + r + ' of ' + s.length + ' steps done">' + truss(s.length, r) + '<b>Lab ' + l.n + '</b><span>' + r + ' of ' + s.length + '</span></button>'; }).join('') + '</div></section>';
}
function isOff(k) { return k in S.off ? !!S.off[k] : resting(k); }
function flip(k) { change(function () { S.off[k] = isOff(k) ? 0 : 1; if (S.off[k]) Object.keys(S.pins).forEach(function (p) { if (S.pins[p].slice(0, 10) === k) delete S.pins[p]; }); }); tell(isOff(k) ? 'No study that day. The rounds moved.' : 'Study is on again.'); }
function wire() {
  function on(id, f) { if (el(id)) el(id).onclick = f; } function each(s, f) { [app, el('today')].forEach(function (z) { z.querySelectorAll(s).forEach(function (b) { b.onclick = function () { f(b.dataset, b); }; }); }); }
  var T = nextUp(), n = T && plan.blocks.filter(function (b) { return b.t === T; })[0];
  on('mine', mine); on('goOn', goOn); on('noBye', function () { change(function () { S.bye = SEM.name; }); }); on('anew', function () { demo = null; load(); delete S.draft; if (S.own.length || S.cls || S.me) save(); else try { localStorage.removeItem(KEY); } catch (e) { /* storage is off */ } draw(); }); wireLater(); on('talk', speak); on('start', function () { start(T, first12(T)); }); on('full', function () { start(T, fits()); }); if (el('goal')) el('goal').oninput = function () { var v = el('goal').value.trim(); if (v) goals[T.id] = v; else delete goals[T.id]; }; on('quick', function () { start(T, 12); }); on('other', function () { passed.push(T.id); draw(); tell('Now: ' + title(nextUp())); if (el('other')) el('other').focus({ preventScroll: true }); }); on('mv', function () { move(n); }); on('notToday', function () { flip(iso(new Date())); }); on('fit', fitSheet); on('look', lookBack); on('lookNo', function () { change(function () { S.look = { w: iso(lookWeek()) }; }); }); on('slowOff', function () { change(function () { delete S.slow; }); }); on('shelf', shelf); on('pad', pad); on('askCls', function () { askClass(myClasses()[0].course, true); }); on('noCls', function () { change(function () { S.later = 1; }); }); on('ics', calendar); on('print', function () { window.print(); });
  each('[data-v]', function (x) { view = x.v; draw(); }); each('[data-go]', function (x) { dayAt = x.go; draw(); var b = app.querySelector('[data-go="' + x.go + '"]'); if (b) b.focus({ preventScroll: true }); }); each('[data-day]', function (x) { dayAt = x.day; view = 'day'; draw(); }); each('[data-week]', function (x) { dayAt = x.week; view = 'week'; draw(); }); each('[data-off]', function (x) { flip(x.off); }); each('[data-lab]', function (x) { labSheet(x.lab); });
  each('[data-un]', function (x) { change(function () { if (S.x[x.un]) delete S.x[x.un].skip; }); }); each('[data-e]', function (x) { evSheet(evOf(x.k, x.e)); }); each('[data-own]', function (x) { dateSheet(x.own); }); each('[data-labexam]', exams);
  var held = null, grab = 0;   // a mouse can drag a block to another time
  app.querySelectorAll('[draggable]').forEach(function (b) { b.ondragstart = function (e) { held = evOf(b.dataset.k, b.dataset.e); grab = e.clientY - b.getBoundingClientRect().top; e.dataTransfer.setData('text/plain', ''); e.dataTransfer.effectAllowed = 'move'; }; b.ondragend = function () { held = null; }; });
  app.querySelectorAll('.wc').forEach(function (c) {
    c.ondragover = function (e) { if (held) { e.preventDefault(); c.classList.add('over'); } }; c.ondragleave = function () { c.classList.remove('over'); };
    c.ondrop = function (e) { e.preventDefault(); c.classList.remove('over'); var ev = held; held = null; if (!ev) return; var m = Math.floor(mins(S.set.wake) / 60) * 60 + Math.round((e.clientY - grab - c.getBoundingClientRect().top) / (parseFloat(c.parentNode.style.getPropertyValue('--h')) || 56) * 12) * 5, bad = put(ev, add(at(c.dataset.d), m)); if (bad) move(ev, bad); };
  });
}
function evOf(k, key) { return plan.show(at(k)).ev.filter(function (e) { return e.key === key; })[0]; }
function put(e, d) {   // moves a block to a time; gives back why not
  var end = add(d, e.half ? pom() : (e.b - e.a) / MIN), x = plan.show(d), hit = x.ev.filter(function (o) { return o.key !== e.key && !o.log && o.cat !== 'brk' && (o.t || firm(o)) && d < o.b && end > o.a && (!o.t || o.pin); })[0];
  if (end < new Date()) return 'That time is already over.'; if (hit) return esc(hit.name) + ' is there. Pick another time.';
  if (e.item && iso(d) !== iso(e.a)) return 'This one stays on its day. Pick another time on ' + LONG[e.a.getDay()] + ', or change it for every week.';
  if (d < x.wake || end > x.sleep) return 'You are asleep then. Pick another time.';
  dayAt = iso(d); change(function () { if (e.t) e.ks.forEach(function (k, i) { var t = add(d, i * pom()); S.pins[e.t.id + '#' + k] = iso(t) + 'T' + hm(t); }); else { var o = S.x[e.key] = obj(S.x[e.key]); o.at = hm(d); } }); tell('Moved to ' + near(d) + ', ' + clock(d) + '.'); return '';
}
function times(s) { load(); draft = JSON.parse(JSON.stringify({ set: S.set, items: S.items })); step = s; draw(); window.scrollTo(0, 0); el('qh').focus(); }

// ---- small windows ----
function sheet(t, body) {
  sheetEv = null; dlg.innerHTML = '<div><div class="top"><h2 id="sheetT">' + t + '</h2><button type="button" class="b" id="shut">Close</button></div>' + body + '<p class="err" id="err" role="alert"></p></div>';
  el('shut').onclick = function () { dlg.close(); }; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
function link(t) { return t && t.href ? '<a class="b" href="' + esc(BASE + t.href) + '" target="_blank" rel="noopener">Open the page</a>' : ''; }
// what to do in each part of a block: [minutes, text, is a break]
function parts(e) {
  var name = e.t ? e.t.name : e.name, L = e.half ? HALF[S.set.len] : S.set.len, B = LEN[L][0], n = e.ks ? e.ks.length : 0, out = [], len = (e.b - e.a) / MIN, k = e.t && e.t.kind, RUL = ['Stand up. Stretch. Water.', 'Look out of a window. Let your mind wander.', 'Move around. No scrolling.', 'Write down the next step.'];
  if (e.cat === 'brk') return [[len, 'Walk, eat, rest. No screens.', 1]];
  if (!e.t) return e.cat === 'meal' ? [[len, (MENU[S.set.diet] || MENU.omnivore)[(e.item || {}).menu] || 'Eat and drink. No studying.', 1]] : e.cat === 'class' ? [[len, e.lab ? 'Lab class. Bring your lab manual.' : 'Class. Write questions down as you go.']] : e.cat === 'well' && /routine/i.test(e.name) && len >= 20 ? [[5, 'Water'], [len - 10, 'Wash, dress, light stretching'], [5, 'Slow breathing. Look at your plan.']] : [[len, e.name]];
  for (var i = 0; i < n; i++) {
    if (KIND[k][1] !== 'study') { var a = Math.round(L * .4), c = Math.round(L * .4); out.push([a, i ? 'Again, without looking: say or write what you know' : 'Notes closed. Write down all you remember']); out.push([c, 'Open your notes. Find what you missed']); out.push([L - a - c, 'Fix the mistakes. Say them once more']); }
    else if (i === 0) { var s = Math.min(3, L); out.push([s, 'Write one small goal for this round']); out.push([L - s, k === 'study' ? 'The hardest part first: ' + (about(e.t).topic || name) : name]); }
    else if (i === n - 1) { out.push([L - 5, 'Finish: ' + name]); out.push([5, 'Close your notes. Say what you learned']); }
    else out.push([L, 'Go on, or the second task: ' + name]);
    out.push([B, RUL[i % 4], 1]);
  }
  return out;
}
function evSheet(e, all) {
  if (!e) return; if (e.hold) return dateSheet(e.own.id); if (e.log) { var lt = find(e.id); sheet(esc(e.name), '<p><b>' + clock(e.a) + ' to ' + clock(e.b) + '</b> · ' + many(e.n, 'round') + ' done</p>' + (S.done[e.id] ? '<div class="row"><button type="button" class="b" id="u">Not finished: put it back</button>' + link(lt) + '</div>' : '<div class="row">' + link(lt) + '</div>')); if (el('u')) el('u').onclick = function () { change(function () { undo(e.id); }); }; sheetEv = e; return; }
  var x = X(e.key), P = parts(e), len = Math.round((e.b - e.a) / MIN), rows = '', t = 0, each = len <= 60 ? 1 : 5;
  function line(id, a, n, txt, br) { var own = obj(x.m)[id]; return '<li' + (br ? ' class="br"' : '') + '><span>' + clock(add(e.a, a)) + (all ? '' : '<small> ' + n + ' min</small>') + '</span><input type="text" data-m="' + id + '" value="' + esc(own === undefined ? txt : own) + '"' + (own === undefined ? '' : ' class="mine"') + ' aria-label="' + clock(add(e.a, a)) + '"></li>'; }
  if (all) for (var m = 0; m < len; m += each) { var c = 0, p = P.filter(function (y) { var hit = m >= c && m < c + y[0]; c += y[0]; return hit; })[0] || P[P.length - 1]; rows += line('t' + m, m, each, p[1], p[2]); }
  else P.forEach(function (y, i) { rows += line('s' + i, t, y[0], y[1], y[2]); t += y[0]; });
  sheet(esc(e.name), '<p><b>' + near(e.a) + ', ' + clock(e.a) + ' to ' + clock(e.b) + '</b> · ' + esc(e.t ? what(e.t) + ' · ' + (e.half ? 'half a round: ' + HALF[S.set.len] + ' minutes in a short gap' : many(e.ks.length, 'round') + ' of ' + S.set.len + ' minutes') : CAT[e.cat][0]) + '</p>' + (e.t && e.t.why ? '<p>' + esc(e.t.why) + '</p>' : '') + (e.t && e.t.own ? guess(e.t.own) : e.t && e.t.kind === 'read' ? boxFor(e.t) : '') + '<div class="row">' + (e.t ? '<button type="button" class="b go" id="s1">Start ' + (e.half ? HALF[S.set.len] : S.set.len) + ' minutes</button>' + link(e.t) + (WEEKLY[e.t.kind] ? '' : '<button type="button" class="b" id="s3">I did this already</button>') : e.cat === 'brk' ? '' : (e.lab ? '<a class="b" href="' + esc(BASE + e.lab.folder) + '/index.html" target="_blank" rel="noopener">Open Lab ' + e.lab.n + '</a>' : '') + '<button type="button" class="b" id="ok" aria-pressed="' + !!x.done + '">' + (x.done ? '✓ Done' : 'Mark it done') + '</button>') + (e.cat === 'brk' ? '' : '<button type="button" class="b" id="s2">Move it</button>') + (e.item && !e.lab ? '<button type="button" class="b" id="sk">Skip it this day</button><button type="button" class="b" id="ew">Change every week</button>' : '') + (e.t && e.t.own ? '<button type="button" class="b" id="s4">Delete this task</button>' : '') + '</div><div class="top"><h2>Minute by minute</h2><button type="button" class="b" id="mm" aria-pressed="' + !!all + '">' + (each === 1 ? 'Every minute' : 'Every 5 minutes') + '</button></div><p>Tap a line to write your own.</p><ol class="mins">' + rows + '</ol><label class="f wide">Notes<textarea id="nt" rows="2">' + esc(x.notes) + '</textarea></label><div class="row"><button type="button" class="b" id="pv">← Block before</button><button type="button" class="b" id="nx">Next block →</button></div>');
  sheetEv = e; dlg.dataset.again = 1; if (e.t && e.t.own) wireGuess(e.t.own); else wireLearn();
  dlg.querySelectorAll('[data-m]').forEach(function (i) { i.onchange = function () { load(); var o = S.x[e.key] = obj(S.x[e.key]); o.m = obj(o.m); if (i.value.trim()) o.m[i.dataset.m] = i.value; else delete o.m[i.dataset.m]; if (!Object.keys(o.m).length) delete o.m; if (!Object.keys(o).length) delete S.x[e.key]; save(); i.className = i.value.trim() ? 'mine' : ''; }; });
  el('nt').onchange = function () { setX(e.key, 'notes', el('nt').value.trim()); };
  function on(id, f) { if (el(id)) el(id).onclick = f; }
  on('s1', function () { start(e.t, e.half ? HALF[S.set.len] : 0); }); on('s2', function () { move(e); }); on('s3', function () { finish(e.t.id, true); draw(); tell('Done.'); }); on('s4', function () { change(function () { S.own = S.own.filter(function (o) { return o.id !== e.t.own; }); }); });
  on('ok', function () { setX(e.key, 'done', !X(e.key).done); evSheet(e, all); }); on('sk', function () { change(function () { var o = S.x[e.key] = obj(S.x[e.key]); o.skip = 1; }); tell('Skipped this day.'); }); on('ew', function () { itemSheet(e.item, false); }); on('mm', function () { evSheet(e, !all); el('mm').focus(); });
  on('pv', function () { walk(-1); }); on('nx', function () { walk(1); });
}
function walk(n) {   // N and P, as in the first calendar
  var e = sheetEv, d = e ? midnight(e.a) : new Date(dayAt + 'T00:00'), l = plan.show(d).ev, i = e ? l.map(function (o) { return o.key; }).indexOf(e.key) + n : n > 0 ? 0 : l.length - 1;
  for (var g = 0; g < 7 && (i < 0 || i >= l.length); g++) { d = plus(d, n); l = plan.show(d).ev; i = n > 0 ? 0 : l.length - 1; } if (l[i]) evSheet(l[i]);
}
function undo(id) { delete S.done[id]; delete S.r[id]; delete S.again[id]; }
function move(e, why) {
  var n = e.ks ? e.ks.length : 1, l = [], a = e.t ? midnight(new Date(Math.max(new Date(), plus(e.a, -3)))) : null; if (e.t) for (var i = 0; i < 14 && l.length < 9; i++) plan.day(plus(a, i)).slots.forEach(function (s, j, all) { if (l.length < 9 && s.at > new Date() && +s.at !== +e.a) { for (var q = 0; q < n; q++) if (!all[j + q] || all[j + q].t || all[j + q].gap !== s.gap || +all[j + q].at !== +add(s.at, q * pom())) return; if (!l.some(function (z) { return iso(z) === iso(s.at) && Math.abs(z - s.at) < n * pom() * MIN; })) l.push(s.at); } });
  sheet('Move: ' + esc(e.name), (why ? '<p><b>' + why + '</b></p>' : '') + (l.length ? '<p>Good free times:</p><div class="row">' + l.map(function (s, j) { return '<button type="button" class="b" data-mv="' + j + '">' + near(s) + ', ' + clock(s) + '</button>'; }).join('') + '</div>' : '') + '<p>' + (e.t ? 'Or any other time:' : 'Only on this day:') + '</p><div class="row">' + (e.t ? '<label class="f">Day<input type="date" id="md" value="' + iso(e.a) + '"></label>' : '') + '<label class="f">Time<input type="time" id="mt" value="' + hm(e.a) + '"></label><button type="button" class="b go" id="mg">Move here</button></div>' + (e.pin || X(e.key).at ? '<div class="row"><button type="button" class="b" id="mu">Put it back</button></div>' : ''));
  dlg.querySelectorAll('[data-mv]').forEach(function (b) { b.onclick = function () { var bad = put(e, l[b.dataset.mv]); if (bad) errBox().innerHTML = bad; }; });
  el('mg').onclick = function () { var d = e.t ? el('md').value : iso(e.a), t = el('mt').value, bad = d && t ? put(e, at(d, t)) : 'Fill in the day and the time.'; if (bad) errBox().innerHTML = bad; };
  if (el('mu')) el('mu').onclick = function () { change(function () { if (e.t) e.ks.forEach(function (k) { delete S.pins[e.t.id + '#' + k]; }); else if (S.x[e.key]) delete S.x[e.key].at; }); };
}
function labSheet(n) {
  var l = labs.filter(function (x) { return x.n === String(n); })[0], T = labTime(l);
  sheet('Lab ' + l.n + ': ' + esc(l.title), '<p>Lab class: <b>' + date(T.start) + ', ' + clock(T.start) + '</b></p><p>Check what you did already.' + (labSteps(l).some(ticked) ? ' Done on the lab page? Take it back there.' : '') + '</p><ul class="list">' + plan.all.filter(function (t) { return t.lab === l.n && t.kind === 'read'; }).concat(labSteps(l)).map(function (t) { return '<li><label><input type="checkbox" data-t="' + esc(t.id) + '"' + (did(t) ? ' checked' : '') + (ticked(t) ? ' disabled' : '') + '>' + KIND[t.kind][0] + ': ' + esc(t.name) + (ticked(t) ? ' (done on the lab page)' : '') + '</label>' + (t.href ? '<a href="' + esc(BASE + t.href) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(t.name) + '">Open</a>' : '<span style="flex-basis:100%">' + esc(l.read) + '</span>') + '</li>'; }).join('') + '</ul><div class="row"><button type="button" class="b" id="lw">Show this week</button><a class="b" href="' + esc(BASE + l.folder) + '/index.html" target="_blank" rel="noopener">Open Lab ' + l.n + '</a></div>');
  dlg.querySelectorAll('[data-t]').forEach(function (c) { c.onchange = function () { load(); if (c.checked) S.done[c.dataset.t] = Date.now(); else undo(c.dataset.t); save(); dlg.dataset.again = 1; }; });
  el('lw').onclick = function () { dayAt = l.week; view = 'week'; draw(); };
}
dlg.addEventListener('close', function () { if (dlg.open) return; sheetEv = null; dlg.innerHTML = ''; if (dlg.dataset.again) { delete dlg.dataset.again; if (!draft && !run) { var y = window.scrollY; draw(); window.scrollTo(0, y); } } });
// ---- a bad week (step 2.6): what matters most, what can wait, what can go. The student decides ----
function easy() { var s = S.slow; return s && s.to >= iso(new Date()) && s.cap ? s : null; }   // three easier days: at most `cap` rounds a day, and `wait` comes after them
function goal1(t) {   // the thing a round is for: all rounds of one exam, one project, one Pre-Lab belong together
  var o = t.own && every().filter(function (x) { return x.id === t.own; })[0], n = t.id.split('.')[1];
  if (o) return { key: 'own' + o.id, name: SP.label(o), what: SP.kind(o).name }; if (t.kind === 'exam') return { key: t.id.split('.')[0], name: 'Lab Exam ' + t.id.charAt(4), what: 'Lab exam' };
  if (t.kind === 'quiz') return { key: t.id, name: 'Lab ' + n + ' quiz', what: 'Quiz' }; if (t.kind === 'pre' || t.kind === 'post') return { key: t.kind + t.lab, name: KIND[t.kind][0] + ' ' + t.lab, what: '' }; if (t.kind === 'read') return { key: t.id, name: 'Reading for Lab ' + t.lab, what: '' };
  if (WEEKLY[t.kind]) return { key: t.kind + t.course, name: title(t), what: '' }; return { key: t.id, name: title(t), what: '' };
}
function heap(l) { var by = {}, out = []; l.forEach(function (t) { var g = goal1(t); if (!by[g.key]) { by[g.key] = Object.assign(g, { l: [] }); out.push(by[g.key]); } by[g.key].l.push(t); }); return out; }
function triage() {   // the fixed rule: exams, quizzes, due dates and the next lab within a week come first. Other work with a date can wait. What is over, and the weekly review, can go
  var now = clockNow(), end = plus(midnight(now), 3), g = [[], [], []], open = plan.all.filter(function (t) { return !isDone(t) && !S.let[t.id] && (t.hard || t.due) > now && t.from < end; }).map(function (t, i) { return { t: t, w: weigh(t, now), i: i }; }).sort(function (a, b) { for (var j = 0; j < 5; j++) if (a.w[j] !== b.w[j]) return a.w[j] - b.w[j]; return a.i - b.i; }).map(function (x) { return x.t; });
  function real(t) { var o = t.own && every().filter(function (x) { return x.id === t.own; })[0]; return o ? at(o.due) : t.due; }
  open.forEach(function (t) { var soon = real(t) - now < 7 * DAY; g[WEEKLY[t.kind] ? t.kind === 'study' ? 1 : 2 : (soon && /^(exam|test|quiz|own|pre)$/.test(t.kind)) || (t.kind === 'read' && t.due < end) ? 0 : 1].push(t); });
  [0, 1].forEach(function (i) { g[i] = g[i].map(function (t, j) { return [i ? t.kind === 'again' ? 0 : hard(t) ? 1 : 2 : 0, j, t]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }); });   // after the dates: the reviews of what was shaky, then the hard classes
  g = g.map(heap); while (g[0].length > 5) g[1].unshift(g[0].pop()); g[2] = heap(plan.shelf).concat(g[2]); 
  [1, 2].forEach(function (i) { if (g[i].length < 6) return; var rest = g[i].splice(4); g[i].push({ key: 'more', name: 'And ' + rest.length + ' more', l: rest.reduce(function (a, x) { return a.concat(x.l); }, []) }); }); return g;   // short lists: the rest is one line
}
function behind() {
  var g = triage(), n = Math.min(4, Math.max(1, Math.ceil(perDay() / 2))), nothing = !plan.shelf.length && !plan.miss.length, H = ['Do these first', 'These can wait', 'These can go'], P = ['In the next 3 days.', 'They start again after 3 days.', 'Take the check off to keep one.'];
  sheet('The next 3 days', '<p>' + (nothing ? '<b>Nothing is left behind.</b> You can still take 3 easier days.' : 'It happens. Here is a plan for 3 days. You decide.') + '</p>' + g.map(function (l, i) { return l.length ? '<h2>' + H[i] + '</h2><p>' + P[i] + '</p><ul class="list">' + l.map(function (x, j) { return '<li><label><input type="checkbox" checked data-g="' + i + '" data-j="' + j + '" data-id="' + esc(x.l[0].id) + '"><span><b>' + esc(x.name) + '</b>' + (x.l.length > 1 && /^(pre|post)/.test(x.key) ? ', ' + many(x.l.length, 'step') : '') + (i === 0 ? '<br>' + esc(reason(x.l[0])) : '') + '</span></label></li>'; }).join('') + '</ul>' : ''; }).join('') + '<h2>How much can you do in a day?</h2><div class="row" role="group" aria-label="Rounds a day">' + [1, 2, 3, 4, 6].filter(function (x) { return x <= perDay(); }).map(function (x) { return '<button type="button" class="b" data-cap="' + x + '" aria-pressed="' + (x === n) + '">' + many(x, 'round') + '</button>'; }).join('') + '</div><div class="row"><button type="button" class="b go big" id="bGo">Make my 3 days</button></div>');
  dlg.querySelectorAll('[data-cap]').forEach(function (b) { b.onclick = function () { n = +b.dataset.cap; dlg.querySelectorAll('[data-cap]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
  el('bGo').onclick = function () {
    var wait = [], go = []; dlg.querySelectorAll('[data-g]').forEach(function (b) { var i = +b.dataset.g, ids = g[i][b.dataset.j].l.map(function (t) { return t.id; }); if (i === 0 ? !b.checked : i === 1 && b.checked) wait = wait.concat(ids); if (i === 2 && b.checked) go = go.concat(ids); });
    var t = clockNow(); if (demo) { dlg.close(); return; } change(function () { go.forEach(function (id) { S.let[id] = 1; }); S.slow = { from: iso(t), to: iso(plus(t, 2)), cap: n, wait: wait }; }); window.scrollTo(0, 0); tell('Your 3 days are ready.');
  };
}
function inEasy(t) { var s = easy(); return !!s && t.due <= plus(at(s.to), 1); }   // left out by the student's own choice of fewer rounds: said in the note of the 3 days, not as a week that is too full
function threeDays() {
  var s = easy(); if (!s) return ''; var h = '', out = heap(plan.miss.filter(inEasy)); for (var d = midnight(new Date()); iso(d) <= s.to; d = plus(d, 1)) { var l = plan.blocks.filter(function (b) { return iso(b.a) === iso(d); }).map(function (b) { return esc(b.name); }); h += '<li><b>' + near(d) + ':</b> ' + (l.join(', ') || 'rest') + '</li>'; }
  return '<div class="note" id="days3"><div class="grow"><p><b>Easier days.</b> At most ' + many(s.cap, 'round') + ' a day.</p><ul>' + h + '</ul>' + (out.length ? '<p><b>No room for:</b> ' + esc(out.slice(0, 3).map(function (x) { return x.name; }).join(', ')) + (out.length > 3 ? ' and more' : '') + '.</p>' : '') + '</div><button type="button" class="b" id="slowOff">Back to the full plan</button></div>';
}
// ---- a week that is too full: a longer day, fewer rounds, or let something go ----
function over(l) { return l.reduce(function (a, t) { return a + t.left.length; }, 0); }
function fullWeek(l) { var f = l.slice().sort(function (a, b) { return a.due - b.due; })[0], w = iso(monday(add(f.due, -1))); return { w: w, l: l.filter(function (t) { return iso(monday(add(t.due, -1))) === w; }) }; }
function fitSheet() {
  var all = plan.miss.filter(function (t) { return !inEasy(t); }); if (!all.length) { sheet('It fits now', '<p>Every round has a time.</p>'); return; }
  var F = fullWeek(all), max = S.set.max, more = Math.min(max + 60, 480), n = 0; if (more > max) { S.set.max = more; n = over(build().miss); S.set.max = max; }
  function few(t) { var o = t.own && S.own.filter(function (x) { return x.id === t.own; })[0], c = t.kind === 'study' && S.items.filter(function (x) { return x.id === t.course; })[0]; return o ? (o.n || guessOf(o)) > 1 : c && c.study > 1; }
  sheet('The week of ' + short(at(F.w)) + ' is too full', '<p><b>' + many(over(F.l), 'round') + '</b> did not fit. Pick what you want.</p>' + (more > max ? '<h2>A longer day</h2><div class="row"><button type="button" class="b" data-more="' + more + '" data-left="' + n + '">Up to ' + long(more) + ' of study a day</button><p>' + (n === 0 ? 'Then all of it fits.' : n < over(plan.miss) ? 'Then ' + many(n, 'round') + ' in the semester ' + (n === 1 ? 'does' : 'do') + ' not fit.' : 'That does not help here.') + '</p></div>' : '') + '<h2>Or make it smaller</h2><ul class="list">' + F.l.map(function (t, i) { return '<li><span class="grow"><b>' + esc(title(t)) + '</b><br>' + many(t.left.length, 'round') + ' without a time</span>' + (few(t) ? '<button type="button" class="b" data-few="' + i + '" aria-label="Fewer rounds: ' + esc(title(t)) + '">Fewer rounds</button>' : '') + '<button type="button" class="b" data-away="' + i + '" aria-label="Let it go: ' + esc(title(t)) + '">Let it go</button></li>'; }).join('') + '</ul>');
  function on(s, f) { dlg.querySelectorAll(s).forEach(function (b) { b.onclick = function () { change(function () { f(b.dataset); }); fitSheet(); }; }); }
  on('[data-more]', function (d) { S.set.max = +d.more; }); on('[data-away]', function (d) { S.let[F.l[d.away].id] = 1; });
  on('[data-few]', function (d) { var t = F.l[d.few]; S.own.forEach(function (o) { if (o.id === t.own) o.n = (o.n || guessOf(o)) - 1; }); S.items.forEach(function (c) { if (t.kind === 'study' && c.id === t.course) c.study--; }); });
}
function shelf() {
  sheet('From before', '<p>These did not get done in time. That is fine.</p><ul class="list">' + plan.shelf.map(function (t, i) { return '<li><span class="grow">' + esc(what(t)) + ': ' + esc(title(t)) + '</span><button type="button" class="b" data-st="' + i + '">Start</button><button type="button" class="b" data-let="' + i + '">Let it go</button></li>'; }).join('') + '</ul><div class="row"><button type="button" class="b" id="allgo">Let them all go</button></div>');
  var l = plan.shelf; function drop(a) { change(function () { a.forEach(function (t) { S.let[t.id] = 1; }); }); if (plan.shelf.length) shelf(); }
  dlg.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { start(l[b.dataset.st]); }; }); dlg.querySelectorAll('[data-let]').forEach(function (b) { b.onclick = function () { drop([l[b.dataset.let]]); }; }); el('allgo').onclick = function () { drop(l); };
}
function pad() {   // interruptions: written down during a round, handled later
  sheet('What you wrote down', '<p>Now you have time for it.</p><ul class="list">' + S.pad.map(function (p, i) { return '<li><span class="grow">' + esc(p) + '</span><button type="button" class="b" data-pt="' + i + '">Make it a task</button><button type="button" class="b" data-px="' + i + '">Done</button></li>'; }).join('') + '</ul>');
  function out(i) { load(); var p = S.pad.splice(i, 1)[0]; save(); draw(); return p; }
  dlg.querySelectorAll('[data-px]').forEach(function (b) { b.onclick = function () { out(+b.dataset.px); if (S.pad.length) pad(); }; }); dlg.querySelectorAll('[data-pt]').forEach(function (b) { b.onclick = function () { addOwn(out(+b.dataset.pt)); }; });
}
function exams() {   // two groups. A day that nobody has given stays empty
  var NOT = 'Not known yet. Look in your syllabus.', lec = every().filter(function (o) { return SP.kind(o).group === 'lec' && SP.same(o.course || '', 'BIOS 101'); }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }), fin = lec.filter(function (o) { return o.kind === 'final'; }), sh = shared(), other = S.own.filter(function (o) { return SP.kind(o).group === 'lab' && SP.courseOf(o) === 'BIOS 101' && !EXAM[SP.labExam(o)]; });
  function day(o) { return date(at(o.due)) + (o.time ? ', ' + clock(at(o.due, o.time)) : ''); }
  function differ(a, b) { return b && b !== a ? '<br>The date on this site is ' + date(at(b)) + '. Ask which one is right.' : ''; }
  function line(o) { var s = o.shared ? null : sh.filter(function (x) { return mineFor(x) === o; })[0]; return '<li><span class="grow"><b>' + esc(o.name) + '</b><br>' + day(o) + (s ? differ(o.due, s.due) : '') + '</span>' + (o.shared ? '' : '<button type="button" class="b" data-chg="' + esc(o.id) + '" aria-label="Change ' + esc(o.name) + '">Change</button>') + '</li>'; }
  function none(name, more, b) { return '<li><span class="grow"><b>' + name + '</b><br>' + NOT + (more || '') + '</span>' + b + '</li>'; }
  function add(k, t) { return '<button type="button" class="b" data-addex="' + k + '">' + t + '</button>'; }
  sheet('BIOS101 exams', '<h2><span class="mk lec">Lecture exams</span></h2><ul class="list">' + (lec.length > fin.length ? '' : none('Exams during the semester', '', add('lecture-exam', 'Add the day'))) + lec.map(line).join('') + (fin.length ? '' : none('Final exam', SEM.finals1 ? '<br>Finals week is ' + short(at(SEM.finals1)) + ' to ' + short(at(SEM.finals2)) + '.' : '', add('final', 'Add the day'))) + '</ul>' + (lec.length > fin.length ? '<div class="row">' + add('lecture-exam', '+ Lecture exam') + '</div>' : '') +
    '<h2><span class="mk lab">Lab exams and practicals</span></h2><ul class="list">' + Object.keys(EXAM).map(function (k) { var d = labExam(k), s = given(SEMX.labExams, k), n = 'Lab Exam ' + k; return '<li><span class="grow"><b>' + n + '</b><br>' + (d ? date(at(d)) + differ(d, s && s.date) : NOT) + (labsNote(k) ? '<br>' + labsNote(k).trim() : '<br>Labs ' + EXAM[k].join(' to ') + '.') + '</span><button type="button" class="b" data-lx="' + k + '">' + (d ? 'Change' : 'Add the day') + '</button><label class="f" id="lx' + k + '" hidden>Day of ' + n + '<input type="date" id="e' + k + '" value="' + esc(d) + '"></label></li>'; }).join('') + other.map(line).join('') + '</ul><div class="row" id="egb" hidden><button type="button" class="b go" id="eg">Save</button></div><p>With a day, the planner makes the study rounds before it.</p>');
  dlg.querySelectorAll('[data-lx]').forEach(function (b) { b.onclick = function () { b.hidden = true; el('lx' + b.dataset.lx).hidden = false; el('egb').hidden = false; el('e' + b.dataset.lx).focus(); }; });
  dlg.querySelectorAll('[data-chg]').forEach(function (b) { b.onclick = function () { dateSheet(b.dataset.chg); }; });
  dlg.querySelectorAll('[data-addex]').forEach(function (b) { b.onclick = function () { addOwn('', { test: true, course: 'BIOS 101', kind: b.dataset.addex }); }; });
  el('eg').onclick = function () { var v = {}; Object.keys(EXAM).forEach(function (k) { var x = el('e' + k); if (x.value !== labExam(k)) v[k] = x.value; }); change(function () { Object.keys(v).forEach(function (k) { var o = ownLab(k); if (o && v[k]) o.due = v[k]; else if (o) S.own = S.own.filter(function (y) { return y !== o; }); else if (v[k]) S.ex[k] = v[k]; else delete S.ex[k]; }); }); tell('Saved.'); };
}
function options(l, v) { return l.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
function myClasses() { return SP.classes(S); }
function kindList(test) { return Object.keys(SP.KINDS).filter(function (k) { return test ? SP.KINDS[k].test : !SP.KINDS[k].test && k !== 'no-class'; }).map(function (k) { return [k, SP.KINDS[k].name]; }).concat([['', test ? 'Another exam or test' : 'Something else']]); }
function addOwn(name, set) {   // set = {test, course, kind}: the window opens with these
  var o = set || {}, exam = !!o.test, own = ''; name = typeof name === 'string' ? name : '';
  sheet('Add to my plan', '<div class="row" role="group" aria-label="What is it?"><button type="button" class="b" data-x="0" aria-pressed="' + !exam + '">Something to do</button><button type="button" class="b" data-x="1" aria-pressed="' + exam + '">An exam or quiz</button></div><div class="row"><label class="f">Which class?<select id="ocl">' + options([['', 'No class']].concat((o.course && !myClasses().some(function (c) { return c.course === o.course; }) ? [{ course: o.course }] : []).concat(myClasses()).map(function (c) { return [c.course, c.course]; }), [['?', 'Another class']]), o.course || '') + '</select></label><label class="f" id="ocb" hidden>Its name<input type="text" id="ocn" maxlength="40" autocomplete="off" placeholder="CHEM 102"></label><label class="f">What kind?<select id="okd"></select></label><label class="f" id="acb">What do you do?<select id="oact">' + options([['', 'Not sure']].concat(Object.keys(SP.ACTS).map(function (k) { return [k, SP.ACTS[k][0]]; })), '') + '</select></label></div><label class="f"><span id="oq"></span><input type="text" id="on" maxlength="60" autocomplete="off" value="' + esc(name) + '"></label><p id="oh"></p><div class="row"><label class="f"><span id="ow"></span><input type="date" id="od" value="' + iso(plus(new Date(), 7)) + '"></label><label class="f">Time, if you know it<input type="time" id="ot"></label><label class="f"><span id="ol"></span><select id="oc"></select></label></div><div class="row"><button type="button" class="b go big" id="og">Add it</button></div><p id="or"></p>');
  function now() { return { kind: el('okd').value, exam: exam, act: el('oact').value, name: el('on').value, course: el('ocl').value === '?' ? '' : el('ocl').value }; }
  function rounds() { el('acb').hidden = exam || !/^(assignment|)$/.test(el('okd').value); var g = guessOf(now()), L = learned(group(now())); el('oc').innerHTML = options([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return [String(n), n + (n === g ? L ? ' (like the last ones)' : ' (a first guess)' : '')]; }), String(g)); }
  function words() {
    el('oq').textContent = exam ? 'What is it called?' : 'What will you do?'; el('on').placeholder = exam ? 'Exam 1' : ''; el('ow').textContent = exam ? 'Which day?' : 'Done by'; el('ol').textContent = exam ? 'Rounds each time' : 'Rounds of ' + S.set.len + ' minutes'; rounds();
    el('oh').textContent = exam ? 'You study on the days before, from memory.' : 'Make it small: “Chem, problems 1 to 5”, not “study chem”.'; el('or').textContent = exam ? '' : 'Big work is cut into parts on different days.';
  }
  function both(first) { el('okd').innerHTML = options(kindList(exam), first ? o.kind || '' : ''); words(); }
  both(true); el('okd').onchange = el('oact').onchange = el('on').onchange = rounds; el('ocl').onchange = function () { el('ocb').hidden = el('ocl').value !== '?'; rounds(); };
  dlg.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { exam = b.dataset.x === '1'; dlg.querySelectorAll('[data-x]').forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); both(); }; });
  el('og').onclick = function () {
    var n = el('on').value.trim(), k = el('okd').value, c = el('ocl').value === '?' ? el('ocn').value.trim() : el('ocl').value, d = el('od').value, t = el('ot').value, r = +el('oc').value, K = SP.kind({ kind: k, exam: exam }), G = guessOf(now());
    errBox().textContent = el('ocl').value === '?' && !c ? 'Write the name of the class.' : !n && !(c && k) ? 'Write a name.' : !d || d < iso(new Date()) || (exam && d === iso(new Date())) ? 'Pick a day that is not over.' : ''; if (errBox().textContent) return;
    change(function () { var o = { id: Date.now().toString(36), name: n || K.name, due: d, made: Date.now() }; if (r !== G || !k) o.n = r; if (!el('acb').hidden && el('oact').value) o.act = el('oact').value; if (k ? K.exam : exam) o.exam = 1; if (k) o.kind = k; if (c) o.course = SP.key(c) || c; if (t) o.time = t; S.own.push(o); }); tell('Added. It is in your plan.');
  };
}
function dateSheet(id) {   // one exam, quiz or due date: where it comes from, change it, take it out
  var o = S.own.filter(function (x) { return x.id === id; })[0]; if (!o) return; var K = SP.kind(o), d = at(o.due);
  sheet(esc(SP.label(o)), '<p>' + mark(o) + ' <b>' + LONG[d.getDay()] + ', ' + short(d) + '</b>' + (o.time ? ', ' + clock(at(o.due, o.time)) : '') + (o.pts ? ' · ' + many(o.pts, 'point') : '') + '</p>' + (o.src ? '<p>From your syllabus: <b>“' + esc(o.src) + '”</b></p>' : '') + (o.time && K.test ? '<p>The end time is not known. The plan keeps one hour free.</p>' : '') + guess(id) + '<div class="row"><label class="f">Name<input type="text" id="wn" maxlength="80" autocomplete="off" value="' + esc(o.name) + '"></label><label class="f">What kind?<select id="wk">' + options((o.kind ? [] : [['', K.name]]).concat(Object.keys(SP.KINDS).map(function (k) { return [k, SP.KINDS[k].name]; })), o.kind || '') + '</select></label></div><div class="row"><label class="f">Day<input type="date" id="wd" value="' + esc(o.due) + '"></label><label class="f">Time<input type="time" id="wt" value="' + esc(o.time || '') + '"></label></div><div class="row"><button type="button" class="b go" id="wg">Save</button><button type="button" class="b" id="wx">Take it out</button></div>');
  wireGuess(id); el('wg').onclick = function () { var n = el('wn').value.trim(), k = el('wk').value, y = el('wd').value, t = el('wt').value; if (!n || !y) { errBox().textContent = 'Fill in the name and the day.'; return; } change(function () { S.own.forEach(function (x) { if (x.id !== id) return; x.name = n; x.due = y; if (t) x.time = t; else delete x.time; if (k && k !== x.kind) { x.kind = k; delete x.n; if (SP.KINDS[k].exam) x.exam = 1; else delete x.exam; } }); }); tell('Saved.'); };
  el('wx').onclick = function () { if (!el('wx').dataset.sure) { el('wx').dataset.sure = 1; el('wx').textContent = 'Tap again to take it out'; return; } change(function () { S.own = S.own.filter(function (x) { return x.id !== id; }); }); tell('Taken out.'); };
}
// how many rounds for this one? Shown as a guess, changed by tapping
function guess(id) { var o = S.own.filter(function (x) { return x.id === id; })[0]; if (!o || !SP.kind(o).n) return ''; var K = SP.kind(o), n = o.n || guessOf(o), a = SP.act(o), L = o.n ? '' : learnBox(group(o), SP.guess(o)); return '<div class="row" id="gs"><button type="button" class="b" id="gm" aria-label="One round less"' + (n < 2 ? ' disabled' : '') + '>−</button><button type="button" class="b" id="gp" aria-label="One round more"' + (n > 11 ? ' disabled' : '') + '>+</button><p role="status"><b>' + many(n, 'round') + (K.exam ? ' each time.' : ' in all.') + '</b>' + (o.n || L ? '' : ' This is a first guess' + (a ? ' for ' + SP.ACTS[a][0].toLowerCase() : '') + '.') + '</p>' + L + '</div>'; }
function wireGuess(id) { wireLearn(function () { dlg.dataset.again = 1; el('gs').outerHTML = guess(id); wireGuess(id); el('gp').focus({ preventScroll: true }); }); [['gm', -1], ['gp', 1]].forEach(function (x) { if (el(x[0])) el(x[0]).onclick = function () { load(); S.own.forEach(function (o) { if (o.id === id) o.n = Math.min(12, Math.max(1, (o.n || guessOf(o)) + x[1])); }); save(); dlg.dataset.again = 1; el('gs').outerHTML = guess(id); wireGuess(id); if (!el(x[0]).disabled) el(x[0]).focus(); }; }); }
function nextOf(c) { var t = iso(new Date()); return S.own.filter(function (o) { return o.due >= t && o.kind !== 'no-class' && SP.same(SP.courseOf(o), c); }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0]; }
function said(c) { return c.sure || c.grade || c.topic; }
function classSheet() {
  sheet('My classes', '<p>Tap a class to see all of it.</p><ul class="list">' + myClasses().map(function (c) { var n = nextOf(c.course), s = []; if (c.sure) s.push('You feel: ' + c.sure); if (c.grade) s.push('You want: ' + (c.grade === 'pass' ? 'to pass' : c.grade)); if (c.topic) s.push('Hardest: ' + esc(c.topic)); return '<li><button type="button" class="b cn" data-page="' + esc(c.course) + '" aria-label="Open ' + esc(c.course) + '">' + esc(c.course) + '</button><span class="grow">' + (c.teacher ? esc(c.teacher) + '<br>' : '') + (n ? 'Next: ' + esc(n.name) + ', ' + date(at(n.due)) : 'No date yet.') + (s.length ? '<br>' + s.join(' · ') : '') + '</span><button type="button" class="b" data-cls="' + esc(c.course) + '" aria-label="' + (said(c) ? 'Change ' : '3 questions about ') + esc(c.course) + '">' + (said(c) ? 'Change' : '3 questions') + '</button></li>'; }).join('') + '</ul><div class="row"><button type="button" class="b" id="ab">About me</button>' + (arr(S.past).length ? '<button type="button" class="b" id="past">Earlier semesters</button>' : '') + '</div>'); if (el('past')) el('past').onclick = function () { pastSheet(); };
  el('ab').onclick = aboutSheet; dlg.querySelectorAll('[data-page]').forEach(function (b) { b.onclick = function () { classPage(b.dataset.page); }; }); dlg.querySelectorAll('[data-cls]').forEach(function (b) { b.onclick = function () { askClass(b.dataset.cls, false); }; });
}
// everything about one class (step 4.3): the next date, what is left, the time planned and done, the instructor, every date
function clsOf(l) { if (l.cls) return l.cls; var t = find(l.id); return t && t.cls || (/^(L\d|quiz|exam\d|weak|stay)/.test(l.id) ? 'BIOS 101' : 'No class'); }   // rounds from before step 3.3 do not say their class
function doneIn(c) { return S.log.filter(function (l) { var x = clsOf(l); return x === c || SP.same(x, c); }); }
function sum(l) { return l.reduce(function (n, x) { return n + (x.len || 25); }, 0); }
function datesOf(c) {
  var l = every().filter(function (o) { return SP.same(SP.courseOf(o), c) && !EXAM[SP.labExam(o)]; }).map(function (o) { return { k: o.due, n: { id: 'own' + o.id, own: o, cat: SP.kind(o).test ? 'practice' : 'other', name: SP.label(o), time: o.time || '', o: o } }; });
  if (SP.same(c, 'BIOS 101')) Object.keys(EXAM).forEach(function (x) { l.push({ k: labExam(x), n: { lab: x, cat: 'practice', name: 'Lab Exam ' + x + ' (Labs ' + EXAM[x].join(' to ') + ')', time: '', o: { kind: 'lab-exam', exam: 1 } } }); });
  return l.sort(function (a, b) { return (a.k || '9') < (b.k || '9') ? -1 : 1; });
}
function classPage(k) {
  var c = myClasses().filter(function (x) { return x.course === k; })[0] || { course: k }, l = datesOf(k), now = new Date(), t = iso(now), d = doneIn(k), nx = l.filter(function (x) { return x.k >= t && x.k && x.n.o.kind !== 'no-class'; })[0], heapOf = heap(plan.all.filter(function (x) { return x.cls && SP.same(x.cls, k) && !isDone(x) && !S.let[x.id] && x.from <= plus(now, 14) && (x.hard || x.due) > now; }).sort(function (a, b) { return a.due - b.due; }));
  var b = plan.blocks.filter(function (x) { return x.t.cls && SP.same(x.t.cls, k); }), min = b.reduce(function (n, x) { return n + (x.half ? HALF[S.set.len] : x.ks.length * S.set.len); }, 0), wk = plus(monday(now), 7), week = rounds(b.filter(function (x) { return x.a < wk; }));
  function li(x) { return '<li><b>' + (x.k ? short(at(x.k)) : '?') + '</b><div>' + dateLine(x.n) + (x.k ? '' : '<p>Not known yet. Look in your syllabus.</p>') + '</div></li>'; }
  var open = l.filter(function (x) { return !x.k || x.k >= t; }), over = l.filter(function (x) { return x.k && x.k < t; });
  sheet(esc(k), '<div id="cp">' + (c.teacher ? '<p>Instructor: <b>' + esc(c.teacher) + '</b></p>' : '') + '<p>Next: <b>' + (nx ? esc(nx.n.name) + ', ' + date(at(nx.k)) : 'no date yet') + '</b></p><ul class="cnt"><li><b>' + (long(sum(d))) + '</b>done, ' + many(d.length, 'round') + '</li><li><b>' + long(min) + '</b>planned until the end</li><li><b>' + many(week, 'round') + '</b>left this week</li></ul>' +
    '<h2>Next 14 days</h2>' + (heapOf.length ? '<ul class="list">' + heapOf.map(function (g) { return '<li><span class="grow"><b>' + esc(g.name) + '</b> ' + many(g.l.reduce(function (n, x) { return n + left(x); }, 0), 'round') + '</span></li>'; }).join('') + '</ul>' : '<p>Nothing right now.</p>') +
    '<h2>Every date</h2>' + (open.length ? '<ul class="dues">' + open.map(li).join('') + '</ul>' : '<p>' + (over.length ? 'No more dates.' : 'No dates yet. Look in your syllabus.') + '</p>') + (over.length ? '<details><summary>' + many(over.length, 'date') + ' already over</summary><ul class="dues">' + over.map(li).join('') + '</ul></details>' : '') +
    '<div class="row"><button type="button" class="b" id="cpAdd">+ Task or exam</button><button type="button" class="b" id="cpAsk">' + (said(c) ? 'Change my answers' : '3 questions') + '</button><button type="button" class="b" id="cpBack">All my classes</button></div></div>');
  dlg.querySelectorAll('[data-own]').forEach(function (x) { x.onclick = function () { dateSheet(x.dataset.own); }; }); dlg.querySelectorAll('[data-labexam]').forEach(function (x) { x.onclick = exams; });
  el('cpAdd').onclick = function () { addOwn('', { course: k }); }; el('cpAsk').onclick = function () { askClass(k, false); }; el('cpBack').onclick = classSheet; el('shut').focus();
}
function askClass(k, all) {   // three things, by tapping, one class on the screen. all = then the next class
  var l = myClasses(), i = l.map(function (c) { return c.course; }).indexOf(k), c = l[i], v = { sure: c.sure || '', grade: c.grade || '' }, next = all && l[i + 1];
  function taps(name, q, o) { return '<fieldset><legend>' + q + '</legend><div class="row">' + o.map(function (x) { return '<button type="button" class="b" data-' + name + '="' + x[0] + '" aria-pressed="' + (v[name] === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></fieldset>'; }
  sheet(esc(k), (all ? '<p>Class ' + (i + 1) + ' of ' + l.length + '. Skip what you want.</p>' : '<p>Skip what you want.</p>') + taps('sure', '1. How sure do you feel?', [['sure', 'Sure'], ['okay', 'Okay'], ['hard', 'It is hard']]) + taps('grade', '2. What grade do you want?', [['A', 'A'], ['B', 'B'], ['C', 'C'], ['pass', 'Just pass']]) + '<fieldset><legend><label for="ctop">3. Which topic is hardest?</label></legend><input type="text" id="ctop" maxlength="60" autocomplete="off" value="' + esc(c.topic) + '"></fieldset><div class="row"><button type="button" class="b go big" id="cnext">' + (next ? 'Next class' : 'Save') + '</button>' + (all ? '<button type="button" class="b big" id="ckip">' + (next ? 'Skip' : 'Skip and finish') + '</button>' : '') + '</div><p>Your instructor cannot see this on the site.</p>');
  ['sure', 'grade'].forEach(function (n) { var b = dlg.querySelectorAll('[data-' + n + ']'); b.forEach(function (x) { x.onclick = function () { v[n] = v[n] === x.dataset[n] ? '' : x.dataset[n]; b.forEach(function (y) { y.setAttribute('aria-pressed', y.dataset[n] === v[n]); }); }; }); });
  function on() { if (next) { askClass(next.course, true); el('shut').focus(); } else classSheet(); dlg.dataset.again = 1; }
  el('cnext').onclick = function () { var t = el('ctop').value.trim(); load(); setClass(k, 'sure', v.sure); setClass(k, 'grade', v.grade); setClass(k, 'topic', t); save(); on(); }; if (el('ckip')) el('ckip').onclick = on;
}
function aboutSheet() {   // one short card. Everything can stay empty
  var m = obj(S.me), c = myClasses();
  sheet('About me', '<p>You can skip all of this.</p><label class="f">One goal for this semester<input type="text" id="mGoal" maxlength="80" autocomplete="off" value="' + esc(m.goal) + '"></label><div class="row"><label class="f">School<input type="text" id="mSch" maxlength="60" autocomplete="off" value="' + esc(m.school) + '"></label><label class="f">Degree<input type="text" id="mDeg" maxlength="60" autocomplete="off" value="' + esc(m.degree) + '"></label></div>' + (c.length ? '<p><b>Who teaches your classes?</b></p><div class="row">' + c.map(function (x) { return '<label class="f">' + esc(x.course) + '<input type="text" data-tch="' + esc(x.course) + '" maxlength="60" autocomplete="off" value="' + esc(x.teacher) + '"></label>'; }).join('') + '</div>' : '') + '<div class="row"><button type="button" class="b go" id="mGo">Save</button></div>');
  el('mGo').onclick = function () { var v = { goal: el('mGoal').value.trim(), school: el('mSch').value.trim(), degree: el('mDeg').value.trim() }, t = [].map.call(dlg.querySelectorAll('[data-tch]'), function (i) { return [i.dataset.tch, i.value.trim()]; }); change(function () { Object.keys(v).forEach(function (k) { if (!v[k]) delete v[k]; }); if (Object.keys(v).length) S.me = v; else delete S.me; t.forEach(function (x) { setClass(x[0], 'teacher', x[1]); }); }); tell('Saved.'); };
}
function setClass(c, k, v) { S.cls = obj(S.cls); var o = S.cls[c] = obj(S.cls[c]); if (v) o[k] = v; else delete o[k]; if (!Object.keys(o).length) delete S.cls[c]; }

// ---- what a round is for (step 3.1) ----
var goals = {};   // the student's own words for the goal of a task, until the round starts
function goalOf(t) {
  if (goals[t.id]) return goals[t.id]; var tp = about(t).topic, k = t.kind, z = stuck(t); if (z === 'earlier') return 'go back to the idea before it: explain that first'; if (z === 'how') return 'draw it, and number the small steps'; if (k === 'idea') return DOES[t.step]; if (k === 'stay') return 'answer from memory first, then check'; if (k === 'weak') return 'say ' + t.topics[0].name + ' from memory, then check'; if (t.also && k !== 'again') return 'start with what was shaky';
  return k === 'pre' || k === 'post' ? 'work through ' + t.name : k === 'read' ? 'read, and write down 3 main ideas' : k === 'quiz' || k === 'exam' ? /^exam.*more$/.test(t.id) ? 'write what I know about it' : 'write what I know about Lab ' + t.lab : k === 'test' ? tp ? 'practice ' + tp : 'write what I know, then check it' : k === 'own' ? t.part === 0 ? 'make a plan with 3 small steps' : t.part === 1 ? 'write the first draft' : t.part === 2 ? 'finish it and check it' : 'do ' + t.name : k === 'review' ? 'write down the class from memory' : k === 'recall' ? 'write what I know from last week' : k === 'again' ? 'get ' + t.name + ' right' : tp ? 'work on ' + tp : 'start with the hardest part';
}
function purpose(t) {   // all rounds for the same thing: how many are done
  var week = WEEKLY[t.kind], g = goal1(t), m = +monday(t.from), l = plan.all.filter(function (x) { return week ? WEEKLY[x.kind] && x.course === t.course && +monday(x.from) === m : goal1(x).key === g.key; }), n = 0, all = 0;
  l.forEach(function (x) { all += x.need; n += isDone(x) ? x.need : Math.min(x.need, S.r[x.id] || 0); }); return { name: week ? t.name + ' this week' : t.kind === 'quiz' ? 'the ' + g.name.replace(' from memory', '') : g.name, n: n, half: l.some(function (x) { return !isDone(x) && halfDone(x.id); }), all: all };
}
function forLine(t) { if (!t) return ''; var p = purpose(t); return '<p class="why"><b>' + (p.n >= p.all ? (p.all === 1 ? 'The round for ' : 'All ' + p.all + ' rounds for ') + esc(p.name) + (p.all === 1 ? ' is done.' : ' are done.') : (p.half ? (p.n || '') + '½' : p.n) + ' of ' + many(p.all, 'round') + ' for ' + esc(p.name) + '.') + '</b></p>'; }
// ---- five kinds of rounds, and reading (step 3.5): what to do, what to have ready, how to end, and one small check from memory ----
var HOW = {
  rebuild: ['Rebuild it', 'Close the book. Draw it, or list the steps in order.', 'Paper and a pen.', 'Open the book. Add what was missing.', 'List it one more time.'],
  explain: ['Explain it', 'Close the book. Write how it works.', 'Paper and a pen.', 'Open the book. What was missing?', 'Say how it works.'],
  data: ['Read data', 'Look at one graph or table. Write what it shows, and why.', 'A graph or table from class.', 'Cover it. Say the main point.', 'Say what the graph or table shows.'],
  compare: ['Compare', 'Write two ideas side by side. How are they different?', 'Two ideas you mix up.', 'Open the book. Check both sides.', 'How are the two different?'],
  use: ['Use it', 'Solve one new problem, without notes.', 'A problem you have not done yet.', 'Check it. Say why each step works.', 'Say how you solved it.'],
  read: ['Read', 'Read to answer your question. Write 3 main ideas.', 'The book, paper and a pen.', 'Close the book. Say the 3 ideas.', 'What did you find out?']
}, TURNS = { test: ['explain', 'use', 'compare', 'data'], study: ['explain', 'use', 'rebuild'], quiz: ['rebuild', 'explain'], exam: ['rebuild', 'use'], recall: ['rebuild'], review: ['explain'], weak: ['explain'], stay: ['rebuild'], again: ['explain'] };
// two ideas that are easy to mix up, only after the lab with both. The words are the lab manual's, Spring 2025
var PAIRS = [
  { lab: 3, a: 'Starch', b: 'Cellulose', p: '3-3 and 3-5', A: '“Sugars and starches are generally used as energy sources.” Starch is “made from all alpha glucose molecules.”', B: '“The primary structural component of plant cell walls.” It is “made from all beta glucose molecules.”' },
  { lab: 5, a: 'Diffusion', b: 'Osmosis', p: '5-5', A: '“The tendency for molecules of any substance to spread out into the available space.”', B: '“The passive transport of water across a selectively permeable membrane.”' },
  { lab: 9, a: 'Mitosis', b: 'Meiosis', p: '7-14', A: '“Two daughter nuclei, which have the same number of chromosomes and the same genes as the parent cell.”', B: '“Four daughter nuclei with unique combinations of genes and half the number of chromosomes.”' }];
function pairs(t) { var now = clockNow(); return PAIRS.filter(function (x) { var l = labs.filter(function (y) { return +y.n === x.lab; })[0]; return l && labTime(l).end <= now && (!t.lab || +t.lab === x.lab || /^exam.*more$/.test(t.id)); }); }
function reads(t) { var o = t.own && every().filter(function (x) { return x.id === t.own; })[0]; return t.kind === 'read' || !!(o && t.kind === 'own' && (o.kind === 'reading' || SP.act(o) === 'read')); }
function ownClass(t) { return !SP.same(t.cls || '', 'BIOS 101'); }
function cards(t) {   // the kinds that fit this round, the best one first. A lab page or a paper to write has its own steps: no card
  if (reads(t)) return ['read']; var k = t.kind, z = stuck(t); if (k === 'idea') return [{ know: 'compare', rebuild: 'rebuild', use: 'use' }[t.step] || 'explain']; var l = TURNS[k]; if (!l) return [];
  l = l.slice(); if (z === 'how') l = ['rebuild']; if (k === 'exam' && pairs(t).length) l = ['rebuild', 'compare', 'use']; var can = function (x) { return x !== 'compare' || ownClass(t) || pairs(t).length; }; l = l.filter(can);
  var best = l[(S.r[t.id] || 0) % l.length]; return [best].concat(['rebuild', 'explain', 'data', 'compare', 'use'].filter(function (x) { return x !== best && can(x); }));
}
function pairOf(t) { if (!run || run.card !== 'compare' || !t || ownClass(t)) return null; var l = pairs(t); return l.length ? l[(S.r[t.id] || 0) % l.length] : null; }
function cardBox(t) {
  var c = HOW[run.card], p = pairOf(t), l = t ? cards(t) : []; if (!c) return ''; if (l.indexOf(run.card) < 0) l = [run.card].concat(l);
  return '<div class="how">' + (l.length > 1 ? '<label class="f in">This round<select id="how">' + options(l.map(function (k) { return [k, HOW[k][0]]; }), run.card) + '</select></label>' : '') + '<p><b>Do:</b> ' + (p ? 'Write how ' + p.a.toLowerCase() + ' and ' + p.b.toLowerCase() + ' are different, side by side.' : c[1]) + '</p><p><b>Have:</b> ' + (p ? 'Paper and a pen. Book closed.' : c[2]) + '</p><p><b>End:</b> ' + (p ? 'Open the lab manual, p. ' + p.p + '. Check both.' : c[3]) + '</p></div>';
}
function checkBox(t) {   // about 30 seconds, from memory, with something to compare with
  var c = HOW[run.card], p = pairOf(t), q = run.card === 'read' && run.goal && run.goal !== run.goal0 ? '<p>You asked: <b>' + esc(run.goal) + '</b></p>' : ''; if (!c) return '<p>Out loud is best. Then look back: is it right?</p>';
  return q + (p ? '<div id="pair"><button type="button" class="b" id="both">Show both, to compare</button></div>' : '<p>Out loud. Then open the ' + (t && t.lab && t.kind !== 'read' ? 'lab manual' : 'book') + ': what was missing?</p>');
}
var THINK = ['What am I not sure about?', 'What supports my answer?', 'What will I do differently?'];
function thinkOf() { var n = S.log.length; return n % 4 === 2 ? THINK[(n - 2) / 4 % 3] : ''; }   // once in four rounds, never needed
// ---- the timer ----
function keepRun() { if (!demo) RB.write(run); }   // a round in the example stays on this page
function loud() { return S.set && S.set.vol !== undefined ? S.set.vol : .25; }
function chime() { if (run && run.end) RB.ring(run.end, loud()); }   // only one page rings: see round-bar.js
function hush() { RB.quiet(); }
function awake() { try { if (navigator.wakeLock && run && run.end) navigator.wakeLock.request('screen').then(function (l) { if (lock) lock.release(); lock = l; if (!run || !run.end) { l.release(); lock = null; } }).catch(function () {}); } catch (e) { /* the screen may turn off */ } }
function sleepOk() { if (lock) { lock.release(); lock = null; } }
// the round as the other pages left it. A lab page can have seen the end: then it is written down here
function takeRun() {
  var x = RB.read(); if (demo && run) return; if (!x || !x.id || !KIND[x.kind] || !S.set) { if (run) { run = null; sleepOk(); } hush(); return; } run = x;
  if (run.phase === 'rang') { rang(run.end); keepRun(); }
}
window.addEventListener('storage', function (e) { if (e.key !== 'bios101.studyPlan.run' || !S || !labs.length || draft || demo) return; var was = JSON.stringify(run); takeRun(); if (JSON.stringify(run) !== was) { load(); draw(); } });
function begin(phase, minutes) { run.phase = phase; run.full = minutes * MIN; run.end = Date.now() + run.full; run.vol = loud(); RB.begin(run); keepRun(); chime(); awake(); }
function fits() {   // the time until the next class, work or trip is too short for a full round, and long enough for a short one
  var H = half(), now = clockNow(); if (!H) return S.set.len; var x = plan.day(now), n = x.ev.filter(function (e) { return firm(e) && e.b > now; }).concat(x.trips.filter(function (e) { return e.b > now; })).map(function (e) { return (e.a - (e.cat ? Math.min(10, trip(e)) * MIN : 0) - now) / MIN; }).sort(function (a, b) { return a - b; })[0];
  return n >= H && n < S.set.len ? H : S.set.len;
}
function start(t, len) { passed = []; var set = run && run.set && Date.now() - run.last < 60 * MIN ? run.set : 0; run = { id: t.id, kind: t.kind, name: title(t), href: t.href || '', plan: t.need, set: set, last: Date.now(), len: len || S.set.len, goal: goalOf(t).slice(0, 120), cls: t.cls || 'No class', for: purpose(t).name, why: t.kind === 'read' ? t.why : '' }; run.card = cards(t)[0] || ''; run.goal0 = run.goal; delete goals[t.id]; begin('focus', run.len); draw(); window.scrollTo(0, 0); el('fh').focus(); }
function rang(when) {   // a round that rang counts: one X
  load(); var len = run.len || S.set.len, id = run.id; if (S.log.some(function (l) { return l.id === id && l.at === when; })) { run.phase = 'check'; delete run.end; return; }   /* another tab wrote it down */ S.log.push({ id: id, name: run.name, c: KIND[run.kind][1], at: when, len: len, cls: run.cls, for: run.for, goal: run.goal });
  var part = len < S.set.len ? Math.round(S.set.len / len) : 1, few = S.log.filter(function (l) { return l.id === id && l.len === len; }).length;   // a short round of 12 is half of a round of 25: every second one counts
  if (part === 1 || few % part === 0) S.r[id] = (S.r[id] || 0) + 1; save(); run.set++; run.last = Date.now(); run.phase = 'check'; delete run.end;
}
function finish(id, sure) {
  var t = find(id), again = id.indexOf('again.') === 0, base = again ? id.slice(6) : id; load(); arr(t && t.also).forEach(function (x) { delete S.again[x]; });
  if (again) { delete S.again[base]; } else S.done[id] = Date.now(); if (t && t.swap && t.kind !== 'idea') S.r[t.swap] = (S.r[t.swap] || 0) + 1;   // it took the place of that round
  if (!sure && !(t && t.kind === 'idea') && base.indexOf('idea.') !== 0) S.again[base] = iso(plus(new Date(), 2));
  save();
}
function four() { return '<p class="four" aria-label="Round ' + (run.set % 4 + (run.phase === 'focus' ? 1 : 0)) + ' of 4">' + [0, 1, 2, 3].map(function (i) { var n = run.phase === 'focus' ? run.set % 4 : (run.set - 1) % 4 + 1; return '<i class="' + (i < n ? 'ripe' : i === n && run.phase === 'focus' ? 'cur' : '') + '"></i>'; }).join('') + '</p>'; }
var WHYS = [['Someone needed me', 'Talk to them first. Then try a short one.'], ['I am tired', 'Water, a walk, some air. Then try a short one.'], ['It is too hard', 'Pick one small piece of it.'], ['Something else came up', 'Do that first, or write it down for later.']];
// it went badly: one question, and no extra work. Each answer gives another next round
var STUCK = { earlier: ['An idea before it', 'Next time: first the idea before it.'], how: ['How it works', 'Next time: a picture and small steps, 12 minutes.'], time: ['Not enough time', 'When is a better time?'] };
function stuckBox() {
  var l = S.log[S.log.length - 1] || {}, d = S.again[run.ask], w = l.stuck; if (!w) return '<p><b>What got in the way?</b></p><div class="row">' + Object.keys(STUCK).map(function (k) { return '<button type="button" class="b" data-stuck="' + k + '">' + STUCK[k][0] + '</button>'; }).join('') + '</div>';
  return '<p role="status"><b>' + STUCK[w][1] + '</b></p>' + (w === 'time' && !run.when ? '<div class="row">' + [[1, 'Tomorrow'], [3, 'In 3 days'], [7, 'In a week']].map(function (x) { return '<button type="button" class="b" data-in="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : d ? '<p>It comes back ' + (w === 'time' ? 'on ' + date(at(d)) : 'in 2 days') + '.</p>' : '');
}
function wireStuck() {
  if (!el('stuck')) return; function again() { el('stuck').innerHTML = stuckBox(); wireStuck(); var b = el('stuck').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  el('stuck').querySelectorAll('[data-stuck]').forEach(function (b) { b.onclick = function () { load(); S.log[S.log.length - 1].stuck = b.dataset.stuck; save(); again(); }; });
  el('stuck').querySelectorAll('[data-in]').forEach(function (b) { b.onclick = function () { load(); S.again[run.ask] = iso(plus(new Date(), +b.dataset.in)); save(); run.when = 1; keepRun(); again(); }; });
}
function focus() {
  el('tools').hidden = true; el('today').hidden = true; el('sub').textContent = 'One thing at a time.'; clearInterval(ticker);
  var t = find(run.id), p = run.phase, h = '<section class="card focus' + (/^(void|short|late)$/.test(p) ? ' ask' : p === 'focus' && run.card ? ' led' : p === 'check' || (p === 'break' && (run.ask || run.took)) ? ' chk' : '') + '">', weekly = WEEKLY[run.kind], big = run.set > 0 && run.set % 4 === 0;
  var rd = run.card === 'read'; if (p === 'focus') h += '<div class="clock">' + four() + tomato(0, 'run') + '<p class="left" id="left"></p></div><h2 id="fh" tabindex="-1">' + esc(run.name) + '</h2><label class="aim">' + (rd ? 'What do I want to find out?' : 'In this round I will') + '<input type="text" id="aim" maxlength="120" autocomplete="off"' + (rd ? ' placeholder="One question"' : '') + ' value="' + esc(rd && run.goal === run.goal0 ? '' : run.goal) + '"></label>' + cardBox(t) + (run.why ? '<p>' + esc(run.why) + '</p>' : '') + (run.href ? '<div class="row"><a class="b go big" href="' + esc(BASE + run.href) + '" target="_blank" rel="noopener">Open the page</a></div>' : '') + '<form class="row" id="pf"><label class="sr" for="pi">Something else on your mind</label><input type="text" id="pi" maxlength="120" autocomplete="off" placeholder="Another thought?"><button class="b">Keep it for later</button></form><p>Finished early? Look over it again until it rings.</p><div class="row"><label class="f in">Sound<select id="vol">' + [[0, 'Off'], [.1, 'Soft'], [.25, 'Normal'], [.7, 'Loud']].map(function (v) { return '<option value="' + v[0] + '"' + (loud() === v[0] ? ' selected' : '') + '>' + v[1] + '</option>'; }).join('') + '</select></label><button type="button" class="b" id="void">I have to stop</button></div>';
  if (p === 'void') h += '<h2 id="fh" tabindex="-1">Stop this round?</h2><p>A round is not split. If you stop, it does not count.</p><div class="row"><button type="button" class="b go big" id="stay">Keep going</button></div><p><b>Or stop. What got in the way?</b></p><div class="row">' + WHYS.map(function (x, i) { return '<button type="button" class="b" data-why="' + i + '">' + x[0] + '</button>'; }).join('') + '<button type="button" class="b" id="quit">Just stop</button></div>';
  if (p === 'short') h += '<h2 id="fh" tabindex="-1">Stopped. That is fine.</h2><p>' + (WHYS[run.why2] || WHYS[0])[1] + '</p><div class="row"><button type="button" class="b go big" id="short">Start 12 minutes</button><button type="button" class="b big" id="quit">Stop here for now</button></div>';
  if (p === 'late') { var end = new Date(run.end); h += '<h2 id="fh" tabindex="-1">Time was up ' + (iso(end) === iso(new Date()) ? '' : date(end) + ' ') + 'at ' + clock(end) + '.</h2><p>' + esc(run.name) + '</p><p>This page was closed or asleep. Did you study until then?</p><div class="row"><button type="button" class="b go big" id="lateYes">Yes, count it</button><button type="button" class="b big" id="lateNo">No</button></div>'; }
  if (p === 'check') h += four() + tomato(1, 'run') + '<h2 id="fh" tabindex="-1">Look away. ' + (pairOf(t) ? 'How are ' + pairOf(t).a.toLowerCase() + ' and ' + pairOf(t).b.toLowerCase() + ' different?' : HOW[run.card] ? HOW[run.card][4] : 'Say one thing you just learned.') + '</h2>' + checkBox(t) + forLine(t) + '<div class="row">' + (weekly ? '<button type="button" class="b go big" id="more">I know it</button><button type="button" class="b big" id="again2">Shaky</button>' : '<button type="button" class="b go big" id="yes">Finished, and I know it</button><button type="button" class="b big" id="shaky">Finished, but shaky</button><button type="button" class="b big" id="more">Not finished yet</button>') + '</div><p>Shaky? It comes back in 2 days.</p>';
  if (p === 'break') h += four() + '<h2 id="fh" tabindex="-1">' + (run.long ? 'Four rounds. Long break!' : 'Break. Stand up.') + '</h2>' + tomato(1, 'run') + '<p class="left" id="left"></p><p>' + (run.long ? 'Walk, eat, go outside. Do not think about the work.' : 'Water, stretch, look out of a window. No scrolling.') + '</p>' + (run.took ? '<p>' + run.took + '</p>' : '') + (run.took && !run.ask ? boxFor(t) : '') + forLine(t) + (run.ask ? '<div id="stuck">' + stuckBox() + '</div>' : thinkOf() ? '<form class="row" id="tf"><label class="aim">' + thinkOf() + '<input type="text" id="think" maxlength="200" autocomplete="off"></label><button class="b" id="keepIt">Keep it</button><p>You can skip this.</p></form>' : '') + '<div class="row"><button type="button" class="b" id="skip">End the break</button><button type="button" class="b" id="quit">Stop here for now</button></div>';
  if (p === 'over') { var same = t && !isDone(t) && (t.kind !== 'again' || S.again[t.base] <= iso(new Date())) ? t : null, n = same || nextUp(); h += four() + tomato(1, 'run') + '<h2 id="fh" tabindex="-1">Another round?</h2>' + (n ? '<p>' + (same ? 'Keep going with ' : 'Next: ') + '<b>' + esc(title(n)) + '</b></p>' : '<p>Nothing is left.</p>') + '<div class="row">' + (n ? '<button type="button" class="b go big" id="again">Start ' + S.set.len + ' minutes</button>' : '') + '<button type="button" class="b big" id="quit">Stop here for now</button></div><p>Stopping is fine. Your place is saved.</p>'; }
  app.innerHTML = h + '</section>';
  function on(id, f) { if (el(id)) el(id).onclick = f; }
  function go(x) { draw(); el('fh').focus(); }
  app.querySelectorAll('[data-why]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.why; load(); S.stops = arr(S.stops).concat({ at: Date.now(), id: run.id, why: WHYS[i][0] }).slice(-50); save(); hush(); sleepOk(); run.phase = 'short'; run.why2 = i; delete run.end; keepRun(); go(); }; });
  on('short', function () { var m = t || nextUp(); if (m) start(m, 12); }); on('lateYes', function () { rang(run.end); keepRun(); go(); }); on('lateNo', function () { hush(); run = null; keepRun(); draw(); window.scrollTo(0, 0); });
  function rest(f) { var r0 = (S.r[run.id] || 0), pl = run.plan; run.took = ''; delete run.ask; delete run.when; if (f()) run.took = r0 === pl ? 'Planned ' + many(pl, 'round') + ', took ' + r0 + '. Good guess!' : 'Planned ' + many(pl, 'round') + ', took ' + r0 + '.'; run.long = big; run.last = Date.now(); begin('break', big ? LONGBREAK : LEN[run.len || S.set.len][0]); go(); }
  on('void', function () { run.phase = 'void'; keepRun(); go(); }); on('stay', function () { run.phase = 'focus'; keepRun(); go(); });
  on('skip', function () { run.phase = 'over'; delete run.end; keepRun(); hush(); sleepOk(); go(); }); on('quit', function () { hush(); sleepOk(); run = null; keepRun(); dayAt = iso(new Date()) < SEM.first ? dayAt : iso(new Date()); draw(); window.scrollTo(0, 0); });
  on('yes', function () { rest(function () { finish(run.id, true); return 1; }); }); on('shaky', function () { rest(function () { finish(run.id, false); if (run.kind !== 'idea') run.ask = run.id.replace(/^again\./, ''); return 1; }); }); wireStuck(); wireLearn(); on('more', function () { rest(function () {}); }); on('again2', function () { rest(function () { load(); S.again[run.id] = iso(plus(new Date(), 2)); save(); run.ask = run.id; }); });
  on('again', function () { start(n); });
  if (el('pf')) el('pf').onsubmit = function (e) { e.preventDefault(); var v = el('pi').value.trim(); if (!v) return; load(); S.pad.push(v); save(); el('pi').value = ''; el('pi').placeholder = 'Kept. Back to work.'; tell('Kept for later.'); };
  if (el('aim')) el('aim').oninput = function () { run.goal = el('aim').value.trim() || (run.card === 'read' ? run.goal0 : ''); keepRun(); };
  if (el('how')) el('how').onchange = function () { run.card = el('how').value; keepRun(); draw(); el('how').focus({ preventScroll: true }); };
  if (el('both')) el('both').onclick = function () { var x = pairOf(t); el('pair').innerHTML = '<p><b>' + x.a + ':</b> ' + x.A + '</p><p><b>' + x.b + ':</b> ' + x.B + '</p><p>Lab manual p. ' + x.p + '</p>'; };
  if (el('tf')) el('tf').onsubmit = function (e) { e.preventDefault(); var v = el('think').value.trim(); if (!v) return; load(); S.log[S.log.length - 1].think = v; save(); el('tf').innerHTML = '<p><b>Kept.</b></p>'; tell('Kept.'); };
  if (el('vol')) el('vol').onchange = function () { load(); S.set.vol = run.vol = +el('vol').value; save(); keepRun(); chime(); };
  function show() {
    if (!run || !run.end) return clearInterval(ticker);
    var left = run.end - Date.now();
    var state = RB.beat(run); if (left <= 0) { clearInterval(ticker); var was = run.phase; if (was !== 'break' && state === 'late') { run.phase = 'late'; keepRun(); sleepOk(); go(); document.title = 'Time was up | My Study Plan'; return; } if (was === 'break') { run.phase = 'over'; delete run.end; run.last = Date.now(); } else rang(run.end); keepRun(); sleepOk(); go(); document.title = was === 'break' ? 'Break is over | My Study Plan' : 'Time! | My Study Plan'; return; }
    document.title = Math.ceil(left / MIN) + ' min · ' + (run.phase === 'break' ? 'Break' : run.name); if (!el('left')) return;
    var s = left < MIN ? 'Less than a minute' : many(Math.ceil(left / MIN), 'minute') + ' left'; if (el('left').textContent !== s) el('left').textContent = s;
    var part = run.phase === 'break' ? left / run.full : 1 - left / run.full, y = 24 + 90 * (1 - part); el('juice').setAttribute('y', y); el('juice').setAttribute('height', 120 - y);
  }
  if (run.end && p !== 'late') { ticker = setInterval(show, 500); chime(); show(); }
}

// ---- look back, once a week (step 4.4): first the student decides, then the plan, then the numbers and one change ----
// From Sunday to Tuesday, for the week that ends or ended. No points, no comparing with others. Only S.look = {w: that week} is saved, by a tap
function lookWeek() { var now = new Date(); return now.getDay() === 0 ? monday(now) : plus(monday(now), -7); }
function lookCard() {
  var d = new Date().getDay(), w = lookWeek(); if (d > 2 || iso(w) < iso(monday(at(SEM.first))) || iso(w) > SEM.end || !S.made || S.made >= +plus(w, 5) || obj(S.look).w === iso(w)) return '';
  return '<div class="note" id="lookC"><p><b>Look back at your week.</b> Two minutes.</p><button type="button" class="b" id="look">Look back</button><button type="button" class="b" id="lookNo">Not this week</button></div>';
}
function size(l) { return (l.len || 25) < S.set.len && (l.len || 25) === HALF[S.set.len] ? .5 : 1; }
function weekSum(w) {   // by class: rounds planned for that week (what was due in it, and not done before it), and rounds done in it
  var z = plus(w, 7), by = {}, before = {}; function row(c) { return by[c] = by[c] || { c: c, plan: 0, done: 0, min: 0 }; }
  S.log.forEach(function (l) { if (l.at < +w) before[l.id] = (before[l.id] || 0) + size(l); else if (l.at < +z) { var r = row(clsOf(l)); r.done += size(l); r.min += l.len || 25; } });
  plan.all.forEach(function (t) { var d = t.hard || t.due; if (S.let[t.id] || t.from >= z || d <= w || d > z || (S.done[t.id] && S.done[t.id] < +w)) return; if (S.done[t.id] && !(S.r[t.id])) return; var n = Math.max(0, t.need - Math.floor(before[t.id] || 0)); if (n) row(t.cls || 'No class').plan += n; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.plan + b.done - a.plan - a.done; });
}
var PARTDAY = { am: 'morning', pm: 'afternoon', eve: 'evening' };
function bestTime() {   // from all finished rounds, ten or more: when most of them were
  if (S.log.length < 10) return null; var n = { am: 0, pm: 0, eve: 0 }; S.log.forEach(function (l) { var h = new Date(l.at - (l.len || 25) * MIN).getHours(); n[h < 12 ? 'am' : h < 17 ? 'pm' : 'eve']++; });
  var k = ['am', 'pm', 'eve'].sort(function (a, b) { return n[b] - n[a]; })[0]; return { k: k, n: n[k], all: S.log.length };
}
function half2(n) { return (n % 1 ? (Math.floor(n) || '') + '½' : n) + (n > 1 || n === 0 ? ' rounds' : ' round'); }
function oneChange(rows, w) {   // one thing to try: the first that fits. {say, go, do}
  var p = 0, d = 0, b = bestTime(), gap = rows.filter(function (r) { return r.c !== 'No class' && r.plan - r.done >= 2 && about({ cls: r.c }).sure !== 'hard'; }).sort(function (x, y) { return (y.plan - y.done) - (x.plan - x.done); })[0], hard2 = arr(S.stops).filter(function (s) { return s.at >= +w && s.at < +plus(w, 7) && s.why === WHYS[2][0]; }).length; rows.forEach(function (r) { p += r.plan; d += r.done; });
  if (!d) return { say: 'Start with one round of 12 minutes. Only one.' };
  if (b && b.k !== S.set.best && b.n / b.all >= .6) return { say: 'You study most in the ' + PARTDAY[b.k] + '. The plan uses the ' + (PARTDAY[S.set.best] || 'afternoon') + '.', go: 'Plan the ' + PARTDAY[b.k], f: function () { S.set.best = b.k; } };
  if (hard2 >= 2) return { say: 'It was too hard ' + hard2 + ' times. Start with one small piece, 12 minutes.' };
  if (gap && d < p * .8) return { say: gap.c + ' got less time than planned. A hard class gets your best time of the day.', go: 'Mark ' + gap.c + ' as hard', f: function () { setClass(gap.c, 'sure', 'hard'); } };
  return d < p * .8 ? { say: 'Do the first round of each day before anything else.' } : { say: 'Keep it as it is. It works.' };
}
function lookBack() {
  var next = plus(lookWeek(), 7), from = Math.max(+next, Date.now()), z = plus(next, 7), l = heap(plan.all.filter(function (t) { return !isDone(t) && !S.let[t.id] && t.from < z && (t.hard || t.due) > from && !WEEKLY[t.kind]; }).map(function (t) { return [weigh(t, new Date(from)), t]; }).sort(function (a, b) { for (var j = 0; j < 5; j++) if (a[0][j] !== b[0][j]) return a[0][j] - b[0][j]; return 0; }).map(function (x) { return x[1]; }));
  if (!l.length) return lookNumbers(); var top = l[0], show = l.slice(0, 6).sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  sheet('Your next week', '<p><b>What would you do first?</b></p><div class="row" id="lk">' + show.map(function (g, i) { return '<button type="button" class="b" data-pick="' + i + '">' + esc(g.name) + '</button>'; }).join('') + '<button type="button" class="b" data-pick="">I do not know</button></div>');
  dlg.querySelectorAll('[data-pick]').forEach(function (b) { b.onclick = function () {
    var g = b.dataset.pick === '' ? null : show[b.dataset.pick], why = function (x) { return esc(reason(x.l[0])); };
    el('lk').outerHTML = '<div id="lk" tabindex="-1">' + (g ? '<p>You: <b>' + esc(g.name) + '</b></p>' : '') + '<p>The plan: <b>' + esc(top.name) + '</b>. ' + why(top) + '</p>' + (g && g.key === top.key ? '<p><b>The same.</b></p>' : g ? '<p>Both can be right. On the day, tap “Not this one” to change the order.</p>' : '') + '<div class="row"><button type="button" class="b go big" id="lkN">Now the last week</button></div></div>'; el('lk').focus({ preventScroll: true }); el('lkN').onclick = lookNumbers;
  }; });
}
function lookNumbers() {
  var w = lookWeek(), rows = weekSum(w), p = 0, d = 0, m = 0, b = bestTime(), c = oneChange(rows, w); rows.forEach(function (r) { p += r.plan; d += r.done; m += r.min; });
  sheet('Your week, ' + short(w) + ' to ' + short(plus(w, 6)), '<div id="ln"><p>' + (d ? '<b>' + half2(d) + ' done</b>, ' + long(m) + '.' : '<b>No rounds this week.</b> That happens. The dates that are left are still in the plan.') + '</p>' + (rows.length ? '<ul class="list">' + rows.map(function (r) { return '<li><b class="grow">' + esc(r.c) + '</b><span>' + String(half2(r.done)).split(' ')[0] + ' done, ' + r.plan + ' planned</span></li>'; }).join('') + '</ul>' : '') + (b ? '<p>Your best time so far: <b>the ' + PARTDAY[b.k] + '</b>. ' + b.n + ' of your ' + b.all + ' rounds.</p>' : '') + '<h2>One change to try</h2><p>' + esc(c.say) + '</p><div class="row">' + (c.go ? '<button type="button" class="b go big" id="lnG">' + esc(c.go) + '</button><button type="button" class="b big" id="lnX">No change</button>' : '<button type="button" class="b go big" id="lnX">Done</button>') + '</div></div>');
  function over(f) { change(function () { S.look = { w: iso(w) }; if (f) f(); }); tell(f ? 'Changed.' : 'Done.'); }
  if (el('lnG')) el('lnG').onclick = function () { over(c.f); }; el('lnX').onclick = function () { over(); }; el('shut').focus();
}

// ---- to the calendar on the phone or computer ----
function calendar() {
  sheet('Send to my phone calendar', '<div class="row"><button type="button" class="b go" id="c1">Study and classes</button><button type="button" class="b" id="c2">Everything, also meals and rest</button></div><ol class="num"><li>Pick one. A file called <b>my-study-plan.ics</b> is saved.</li><li>Open it, and say yes to add the events.</li><li>You get a reminder 10 minutes before class and study.</li></ol><p>The file is a copy of today’s plan. It does not change when you move a block here.</p>');
  el('c1').onclick = function () { ics(false); }; el('c2').onclick = function () { ics(true); };
}
function ics(every) {
  function st(d) { return iso(d).replace(/-/g, '') + 'T' + hm(d).replace(':', '') + '00'; } function txt(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }
  function fold(s) { var out = '', n = 0; Array.from(s).forEach(function (c) { var w = unescape(encodeURIComponent(c)).length; if (n + w > 73) { out += '\r\n '; n = 1; } out += c; n += w; }); return out; }
  var now = new Date(), stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BIOS101 Labs//My Study Plan//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:My study plan', 'BEGIN:VTIMEZONE', 'TZID:America/Chicago', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0600', 'TZOFFSETTO:-0500', 'TZNAME:CDT', 'DTSTART:20070311T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0600', 'TZNAME:CST', 'DTSTART:20071104T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE'];
  for (var d = midnight(now); iso(d) <= SEM.end; d = plus(d, 1)) plan.show(d).ev.forEach(function (e) {
    if (e.log || e.b < now || (!every && !e.t && !FIRM[e.cat])) return; var o = X(e.key), url = e.t && e.t.href ? new URL(BASE + e.t.href, location.href).href : '', text = [o.notes || '', e.cat === 'meal' ? parts(e)[0][1] : '', url].filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', 'UID:' + e.key.replace(/[^A-Za-z0-9.#@-]/g, '_').replace('@', '-') + '@bios101-study-plan', 'DTSTAMP:' + stamp, 'DTSTART;TZID=America/Chicago:' + st(e.a), 'DTEND;TZID=America/Chicago:' + st(e.b), 'SUMMARY:' + txt((e.t ? what(e.t) + ': ' : '') + e.name)); if (text) L.push('DESCRIPTION:' + txt(text)); if (url) L.push('URL:' + url); if (e.t || FIRM[e.cat]) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(e.name), 'TRIGGER:-PT10M', 'END:VALARM'); L.push('END:VEVENT');
  });
  for (d = midnight(now); iso(d) <= SEM.end; d = plus(d, 1)) dated(iso(d)).forEach(function (n) {   // exams, quizzes and due dates: the whole day
    if (n.kind === 'no-class') return; var k = iso(d).replace(/-/g, ''); L.push('BEGIN:VEVENT', 'UID:date-' + n.id.replace(/[^A-Za-z0-9.-]/g, '_') + '-' + k + '@bios101-study-plan', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + k, 'SUMMARY:' + txt(SP.kind(n.o).name + ': ' + n.name + (n.time ? ', ' + clock(at('2027-01-01', n.time)) : '')), 'END:VEVENT');
  });
  L.push('END:VCALENDAR'); var u = URL.createObjectURL(new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'my-study-plan.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); tell('The calendar file is saved.');
}

// ---- start ----
el('bSay').onclick = speak; el('bAdd').onclick = addOwn; el('bExam').onclick = exams; el('bCls').onclick = classSheet; el('bBad').onclick = behind; el('bSyl').hidden = !SYLLABUS_OPEN; el('bMenu').onclick = function () { var o = el('tools').classList.toggle('open'); el('bMenu').setAttribute('aria-expanded', o); }; var wide = window.matchMedia('(min-width: 900px)'); if (wide.addEventListener) wide.addEventListener('change', function () { if (S && S.set && !draft && !run && !dlg.open) draw(); }); el('bSet').onclick = function () { if (demo) mine(); else times(1); };
document.addEventListener('keydown', function (e) {   // N next, P before, Space start
  if (e.ctrlKey || e.metaKey || e.altKey || !plan || run || draft || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; var k = e.key.toLowerCase();
  if ((k === 'n' || k === 'p') && (!dlg.open || sheetEv)) { e.preventDefault(); walk(k === 'n' ? 1 : -1); }
  if (k === ' ' && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName) && !dlg.open && nextUp()) { e.preventDefault(); start(nextUp(), first12(nextUp())); }
});
document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (run) { var was = JSON.stringify(run); if (!demo) takeRun(); if (run && JSON.stringify(run) === was) { awake(); return; } } askTicks(); if (S && S.set && labs.length && !draft && !dlg.open) { load(); draw(); } });   // a new day, or work from another tab
window.addEventListener('studyplan', function () { if (S && labs.length && !draft && !run && !dlg.open) { load(); draw(); } });   // plan-dates.js changed the plan
setInterval(function () { if (!document.hidden && !run && !draft && !dlg.open && S && S.set && plan) { var y = window.scrollY, f = document.activeElement; if (f && f !== document.body) return; load(); draw(); window.scrollTo(0, y); } }, 60000);
function file(n) { return fetch(BASE + 'shared/' + n).then(function (r) { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); }); }
Promise.all([file('labs.json'), file('semester.json'), IDEAS_OPEN ? file('ideas.json') : [], fetch(BASE + 'student/study-topics.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })]).then(function (j) {
  topics = obj(j[3]);
  ideas = arr(j[2].list || j[2].ideas || j[2]).filter(function (x) { return x.kind === 'idea' && x.ladder; });
  semester(j[1]); labs = j[0].filter(function (l) { return l.week; }); load(); takeRun(); draw(); askTicks();
}).catch(function (e) { console.error(e); app.innerHTML = '<p>The list of labs did not load. Check your connection, then open this page again.</p>'; });
window.__plan = { get: function () { return plan; }, S: function () { return S; }, run: function () { return run; }, demo: function () { return !!demo; }, skip: function (left) { run.end = Date.now() + (left || 300); RB.begin(run); keepRun(); chime(); }, sem: SEM, choices: choices, next: nextUp, goal: function (t) { var p = purpose(t); return { goal: goalOf(t), for: p.name, cls: t.cls || 'No class', total: p.all }; }, start: function (id) { start(find(id)); }, pom: function () { return pom(); }, limit: function () { return perDay(); }, half: function () { return half(); }, put: put, cards: cards, weekSum: weekSum, lookWeek: lookWeek, clsOf: clsOf, datesOf: datesOf, guess: guessOf, learned: learned, ideas: function (l) { ideas = l; load(); draw(); } };
})();

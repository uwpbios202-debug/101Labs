/* My Study Plan: dates in. Quizzes, exams and due dates of any class, with one function to add a checked list. No screen code, so node can test it (.claude-tools/test-dates.mjs).
 * Used by student/planner.html and by student/syllabus.html. It works without planner.js, and also before the student has a plan: the dates wait for it.
 * The exact input and output are written in docs/agent-1.md. Saved in bios101.studyPlan.v1, in `own` (dates) and `cls` (what is known about a class). Every field here is optional: old entries have only id, name, n, due, exam, made.
 * An own entry: id, name, due, made · n (rounds, only when the student chose it) · exam 1 (kept for older versions of the planner) · course · kind · time · pts · src (the line of the syllabus)
 */
(function (root) {
'use strict';
var KEY = 'bios101.studyPlan.v1';
// n = the first guess for the rounds. For an exam: each time you study. test = study before it. exam = 7, 3 and 1 days before
var KINDS = {
  quiz: { name: 'Quiz', short: 'Qz', n: 2, test: 1, group: 'quiz' },
  'lecture-exam': { name: 'Lecture exam', short: 'Lec', n: 2, test: 1, exam: 1, group: 'lec' },
  'lab-exam': { name: 'Lab exam', short: 'Lab', n: 2, test: 1, exam: 1, group: 'lab' },
  practical: { name: 'Lab practical', short: 'Lab', n: 2, test: 1, exam: 1, group: 'lab' },
  final: { name: 'Final exam', short: 'Fin', n: 2, test: 1, exam: 1, group: 'lec' },
  assignment: { name: 'Homework', short: 'Due', n: 2, group: 'due' },
  project: { name: 'Project or paper', short: 'Due', n: 6, group: 'due' },
  presentation: { name: 'Presentation', short: 'Due', n: 4, group: 'due' },
  reading: { name: 'Reading', short: 'Due', n: 2, group: 'due' },
  'no-class': { name: 'No class', short: 'Off', n: 0, group: 'off' }
}, EXAM = { name: 'Exam', short: 'Ex', n: 1, test: 1, exam: 1, group: 'exam' }, TASK = { name: 'To do', short: 'Due', n: 1, group: 'due' };   // entries without a kind
function kind(o) { return KINDS[o.kind] || (o.exam ? EXAM : TASK); }

// what the student does in it (step 2.7): solving and reading 2 rounds, explaining 3, writing 4. From the name, or as the student said (act). Only homework and other work: a project or an exam has its own guess
var ACTS = { read: ['Reading', 2, /\b(read|reading|chapters?|article)\b/i], solve: ['Solving', 2, /\b(problems?|worksheet|exercises?|questions)\b/i], write: ['Writing', 4, /\b(essay|paper|write|writing|report|draft|reflection|response)\b/i], explain: ['Explaining', 3, /\b(explain|teach|discussion|speech|debate)\b/i] };
function act(o) { if (kind(o) !== KINDS.assignment && kind(o) !== TASK) return ''; return ACTS[o.act] ? o.act : ['write', 'explain', 'solve', 'read'].filter(function (k) { return ACTS[k][2].test(o.name || ''); })[0] || ''; }
function guess(o) { return act(o) ? ACTS[act(o)][1] : kind(o).n; }   // the first guess for the rounds

// ---- names of classes: "BIOS101 lecture", "bios 101" and "BIOS 101" are one class ----
function key(name) { var m = String(name || '').match(/^\s*([a-z]{2,5})[ -]?(\d{3}[a-z]?x?)\b/i); return m ? m[1].toUpperCase() + ' ' + m[2].toUpperCase() : String(name || '').replace(/\b(lab|lecture|discussion|seminar)\b/gi, '').replace(/\s+/g, ' ').trim(); }
function part(name) { var m = String(name || '').toLowerCase().match(/\b(lab|lecture|discussion|seminar)\b/); return m ? m[1] : ''; }
function same(a, b) { return !!key(a) && key(a).toLowerCase() === key(b).toLowerCase(); }
function covers(course, name) { var p = part(course), q = part(name); return same(course, name) && (p ? p === q || (!q && p === 'lecture') : q !== 'lab'); }   // "no class" of BIOS 101 is not "no lab"
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function courseOf(o) { return o.course ? key(o.course) : /^\s*[a-z]{2,5}[ -]?\d{3}/i.test(o.name) ? key(o.name) : ''; }
function bare(o) { var c = courseOf(o), n = String(o.name || ''); return norm(c && norm(n).indexOf(norm(c)) === 0 ? n.replace(/^\s*[a-z]{2,5}[ -]?\d{3}[a-z]?x?/i, '') : n); }
function label(o) { var c = o.course || '', n = o.name || kind(o).name; if (o.kind && !bare(o)) return key(c || n) + ' ' + kind(o).name.toLowerCase(); return c && norm(n).indexOf(norm(key(c))) < 0 ? key(c) + ' ' + n : n; }   // "CHEM 102 Exam 1"
function labExam(o) { if (kind(o).group !== 'lab' || courseOf(o) !== 'BIOS 101') return 0; var m = String(o.name).match(/\b(1|2|one|two|i|ii)\b/i); return m ? /^(1|one|i)$/i.test(m[1]) ? 1 : 2 : 0; }

// ---- what is saved ----
function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
function read() { var x = null; try { x = JSON.parse(root.localStorage.getItem(KEY)); } catch (e) { /* start empty */ } x = obj(x); if (!Array.isArray(x.own)) x.own = []; x.cls = obj(x.cls); return x; }
function write(x) { if (x.own || x.items) inks(x); var s = JSON.stringify(x); try { root.localStorage.setItem(KEY, s); if (root.localStorage.getItem(KEY) !== s) return false; } catch (e) { return false; } if (root.dispatchEvent && root.Event) root.dispatchEvent(new root.Event('studyplan')); return true; }
function real(k) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(k || ''); if (!m) return false; var d = new Date(+m[1], m[2] - 1, +m[3]); return d.getMonth() === m[2] - 1 && d.getDate() === +m[3]; }
function copy(x) { return JSON.parse(JSON.stringify(x)); }
var count = 0; function newId() { return 'd' + Date.now().toString(36) + (++count).toString(36); }

// ---- a checked list goes in ----
function alike(o, r) { var a = kind(o), b = kind(r); return a.group === b.group || (a === EXAM && b.exam) || (b === EXAM && a.exam) || (a === TASK && b.group === 'due') || (b === TASK && a.group === 'due'); }
function twin(o, r) {   // the same thing on the same day?
  if (o.due !== r.due || !alike(o, r) || norm(courseOf(o)) !== norm(courseOf(r))) return false;
  if (kind(r).exam || kind(r).group === 'off') return true;   // one class has one exam of a kind in a day, whatever it is called
  return bare(o) === bare(r) || (kind(r).group === 'quiz' && (!/\d/.test(bare(o)) || !/\d/.test(bare(r))));
}
function row(r, course) {
  var why = '', k = KINDS[r && r.kind]; r = r || {}; if (!k) why = 'kind'; else if (!real(r.date)) why = 'date';
  var c = String(r.course || course || '').trim(), o = { name: String(r.name || (k ? k.name : '')).trim().slice(0, 80) || (k ? k.name : ''), due: r.date, course: c, kind: r.kind };
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time || '')) o.time = r.time; if (r.pts !== null && r.pts !== '' && isFinite(r.pts) && +r.pts > 0) o.pts = +r.pts; if (r.src) o.src = String(r.src).replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!c) delete o.course; if (k && k.exam) o.exam = 1; if (r.n >= 1) o.n = Math.round(+r.n); return { why: why, o: o };
}
function addDates(list, opt) {
  opt = opt || {}; var x = read(), out = { saved: true, added: [], same: [], changed: [], bad: [], gone: [], undo: { add: [], was: [] } }, now = Date.now(), left = [], twice = [], used = {};
  function keep(o) { if (!out.undo.was.some(function (w) { return w.id === o.id; }) && out.undo.add.indexOf(o.id) < 0) out.undo.was.push(copy(o)); }
  function add(q) { var o = Object.assign({ id: newId(), made: now }, q.o); x.own.push(o); q.id = o.id; used[o.id] = 1; out.undo.add.push(o.id); out.added.push({ row: q.row, id: o.id }); }
  (Array.isArray(list) ? list : []).forEach(function (r) {
    var q = row(r, opt.course); q.row = r; if (q.why) { out.bad.push({ row: r, why: q.why }); return; }
    if (r.id) { var t = x.own.filter(function (o) { return o.id === r.id; })[0]; if (t) { keep(t); Object.assign(t, q.o); used[t.id] = 1; out.same.push({ row: r, id: t.id }); return; } }   // the student said: this one moved
    var old = x.own.filter(function (o) { return !used[o.id] && twin(o, q.o); })[0] || x.own.filter(function (o) { return used[o.id] && twin(o, q.o) && bare(o) === bare(q.o); })[0];
    if (!old) { var again = left.filter(function (l) { return twin(l.o, q.o) && bare(l.o) === bare(q.o); })[0]; if (again) twice.push([r, again]); else left.push(q); return; } used[old.id] = 1;   // twice in one list: in the table and in the text
    if (old.time && q.o.time && old.time !== q.o.time && !r.both) { out.changed.push({ row: r, id: old.id, old: view(old) }); return; }
    var more = ['course', 'kind', 'time', 'pts', 'src', 'exam'].filter(function (k) { return old[k] === undefined && q.o[k] !== undefined; });   // it was there with less: fill in what is new
    if (more.length) { keep(old); if (!old.kind && norm(old.name) === norm(courseOf(old))) old.name = q.o.name; more.forEach(function (k) { old[k] = q.o[k]; }); }
    out.same.push({ row: r, id: old.id });
  });
  // the same name on another day: the student decides
  while (left.length) {
    var a = left[0], mine = function (o) { return norm(courseOf(o)) === norm(courseOf(a.o)) && alike(o, a.o) && bare(o) === bare(a.o); }, U = left.filter(function (q) { return mine(q.o); }), V = x.own.filter(function (o) { return !used[o.id] && mine(o); });
    left = left.filter(function (q) { return U.indexOf(q) < 0; }); function byDay(p, q) { return (p.o || p).due < (q.o || q).due ? -1 : 1; } U.sort(byDay); V.sort(byDay);
    U.forEach(function (q, i) { if (U.length === V.length && !q.row.both) { used[V[i].id] = 1; out.changed.push({ row: q.row, id: V[i].id, old: view(V[i]) }); } else add(q); });
  }
  twice.forEach(function (t) { out.same.push({ row: t[0], id: t[1].id || '' }); });
  if (opt.whole && opt.course) out.gone = x.own.filter(function (o) { return !used[o.id] && o.src && same(courseOf(o), opt.course); }).map(view);
  if (opt.dry) { out.undo = null; return out; }
  if (out.undo.add.length || out.undo.was.length) out.saved = write(x); return out;
}
function undo(u) {   // takes back what one addDates() or remove() did
  if (!u) return false; var x = read(); x.own = x.own.filter(function (o) { return (u.add || []).indexOf(o.id) < 0; });
  (u.was || []).forEach(function (w) { var i = x.own.map(function (o) { return o.id; }).indexOf(w.id); if (i > -1) x.own[i] = copy(w); else if (u.back) x.own.push(copy(w)); }); return write(x);
}
function remove(id) { var x = read(), was = x.own.filter(function (o) { return o.id === id; }); if (!was.length) return null; x.own = x.own.filter(function (o) { return o.id !== id; }); return write(x) ? { add: [], was: was, back: true } : null; }
function view(o) { return { id: o.id, course: courseOf(o), kind: o.kind || (o.exam ? 'exam' : ''), name: o.name, date: o.due, time: o.time || '', pts: o.pts || null, src: o.src || '' }; }
function dates(course) { return read().own.filter(function (o) { return !course || same(courseOf(o), course); }).map(view).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.time < b.time ? -1 : 1; }); }

// ---- a class of a syllabus goes in the week (step 7.2). meets = {days, start, end}; no days = online, or no set time. A class that already has its days is left alone
function addClass(course, meets) {
  var x = read(), k = key(course), m = meets || {}; if (!k) return { saved: false }; x.items = Array.isArray(x.items) ? x.items : [];
  var old = x.items.filter(function (it) { return it.cat === 'class' && same(it.name, k) && lecture(it.name); })[0], days = (m.days || []).filter(function (n) { return n >= 0 && n <= 6; }), timed = !!(days.length && /^\d\d:\d\d$/.test(m.start || '') && /^\d\d:\d\d$/.test(m.end || '') && m.end > m.start);
  if (old && (old.days.length || !timed)) return { saved: true, undo: null };
  var was = old ? copy(old) : null, it = old || { id: newId(), cat: 'class', name: k === 'BIOS 101' ? 'BIOS 101 lecture' : k, days: [], start: '', end: '', study: 3 };
  if (timed) { it.days = days.slice(); it.start = m.start; it.end = m.end; } if (!old) x.items.push(it);
  return { saved: write(x), undo: { id: it.id, was: was } };
}
function undoClass(u) { if (!u) return true; var x = read(); x.items = (x.items || []).map(function (it) { return it.id === u.id ? u.was : it; }).filter(Boolean); return write(x); }
function meets(course) { return (read().items || []).filter(function (it) { return it.cat === 'class' && same(it.name, course) && lecture(it.name); })[0] || null; }
function lecture(name) { var p = part(name); return p !== 'lab' && p !== 'discussion'; }
// a discussion or lab time of the same class: a second entry, same color, no study hours of its own. One the student already has is left alone
function addPart(course, kind, m) {
  var x = read(), k = key(course); if (!k || (kind !== 'lab' && kind !== 'discussion') || !m || !(m.days || []).length || !(m.end > m.start)) return { saved: false }; x.items = Array.isArray(x.items) ? x.items : [];
  var name = k + ' ' + kind; if (x.items.some(function (it) { return it.cat === 'class' && same(it.name, k) && part(it.name) === kind && String(it.days) === String(m.days) && it.start === m.start; })) return { saved: true, undo: null };
  var it = { id: newId() + x.items.length, cat: 'class', name: name, days: m.days.slice(), start: m.start, end: m.end, study: 0 }; x.items.push(it);
  return { saved: write(x), undo: { id: it.id, was: null } };
}

// ---- one color for each class (step 7.3). BIOS 101 is the green of the site. The others take the next free color and keep it (plan.col). Red and gray are not used: red marks exams, gray the rest of life
var INK = ['#1a4fbf', '#6b2fa0', '#9a4b00', '#006a75', '#a1185a', '#4d5b00', '#24306b', '#7a3b2e'], GREEN = '#016836', NONE = '#59636b';
function inks(x) {   // gives every class of the plan its color; true when one was new
  x.col = obj(x.col); var fresh = false; classes(x).forEach(function (c) { var k = c.course; if (k === 'BIOS 101' || k in x.col) return; x.col[k] = Object.keys(x.col).length; fresh = true; }); return fresh;
}
function ink(course, plan) { var k = key(course), x = plan || read(); if (!k) return NONE; if (k === 'BIOS 101') return GREEN; var col = obj(x.col), n = k in col ? col[k] : Object.keys(col).length; return INK[n % INK.length]; }

// ---- the classes ----
var FACTS = ['name', 'teacher', 'first', 'last', 'syllabus', 'sure', 'grade', 'topic'];   // syllabus: 'added' or 'none' · sure: 'sure', 'okay' or 'hard'
function setClass(course, facts) {
  var x = read(), k = key(course), c; if (!k) return false; c = obj(x.cls[k]); FACTS.forEach(function (f) { if (!(f in facts)) return; if (facts[f]) c[f] = String(facts[f]).slice(0, 80); else delete c[f]; });
  if (Object.keys(c).length) x.cls[k] = c; else delete x.cls[k]; return write(x);
}
function classes(plan) {   // every class of the student, once
  var x = plan || read(), out = [], by = {}; function put(name) { var k = key(name), id = k.toLowerCase(); if (!k || by[id]) return by[id]; return out[out.push(by[id] = Object.assign({ course: k }, obj(obj(x.cls)[k]))) - 1]; }
  if (obj(x.set).day) put('BIOS 101'); (x.items || []).forEach(function (it) { if (it.cat === 'class') put(it.name); }); (x.own || []).forEach(function (o) { if (courseOf(o)) put(courseOf(o)); }); Object.keys(obj(x.cls)).forEach(put);
  out.forEach(function (c) { c.dates = (x.own || []).filter(function (o) { return same(courseOf(o), c.course); }).length; }); return out;
}
var api = { ink: ink, inks: inks, addClass: addClass, undoClass: undoClass, addPart: addPart, meets: meets, ACTS: ACTS, act: act, guess: guess, KEY: KEY, KINDS: KINDS, addDates: addDates, undo: undo, remove: remove, dates: dates, classes: classes, setClass: setClass, kind: kind, key: key, same: same, covers: covers, courseOf: courseOf, label: label, labExam: labExam, real: real };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; api.use = function (r) { root = r; }; } else root.StudyPlan = api;
})(typeof window === 'undefined' ? this : window);

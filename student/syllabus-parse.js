/* The syllabus reader: the text of a syllabus in, a list of dates out. No screen code here, so node can test it
 * (.claude-tools/test-syllabus-parse.mjs, test-reader-score.mjs). It sends nothing and saves nothing.
 *
 * SyllabusParse.parse(text, {sem, courses, course, days, yearOk, order, lab, rules, spoken}) gives
 *   cls     {course, title, instructor, first, last, days}
 *   rows    [{course, kind, name, date, to, time, pts, src, sure, why, from, week, rep, key}]
 *           date '' = a day is missing: from/to is the week it is in, week is the number in the syllabus
 *           why  = the reasons a row is not sure: old year out day order range week tba repeat clash kind blank many break weekend classday
 *   unused  [{src, date, why}]   a line with a date, or a named exam or quiz, that gave no row: "I did not understand these"
 *           alt  = the other way to read 3/4, wd = the weekday the text gives, clash = the same letter for two dates of one thing
 *   topics  [{src, date}]        a day that has only a topic
 *   old     null or {year, season, how: 'term' | 'dates' | 'weekday' | 'classday'}
 *   askYear nothing in the text says which year it is
 *   order   'md' | 'dm' | '' how 3/4 is written, says = {quiz: 8} numbers the text promises, noFinal, empty
 *
 * Text: one line for each line, a tab between the cells of a table, \v for a new line inside a cell (syllabus-read.js makes this from PDF and Word).
 * Rule: a row is sure only when nothing speaks against it. When in doubt it is not sure. No date is ever made up.
 */
(function (root) {
'use strict';
var MONS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), WDS = 'sun mon tue wed thu fri sat'.split(' ');
var WD = '(?:mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|mon|tues?|weds?|thu(?:rs?)?|fri|sat|sun)\\b\\.?';
var WL = '(?:' + WD + '|(?:M|Tu|Th|T|W|R|F|Sa|Su)\\b\\.?)', LET = { m: 1, t: 2, tu: 2, w: 3, r: 4, th: 4, f: 5, sa: 6, su: 0 };
var MON = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\\b\\.?';
var DAYN = '(\\d{1,2})(?:st|nd|rd|th)?(?!\\d|[:/]\\d|\\.\\d)';
var NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
var ORDW = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' ');
var NAMES = { quiz: 'Quiz', 'lecture-exam': 'Exam', 'lab-exam': 'Lab exam', practical: 'Lab practical', final: 'Final exam', assignment: 'Assignment', project: 'Project', presentation: 'Presentation', reading: 'Reading', 'no-class': 'No class' };

function two(n) { return ('0' + n).slice(-2); }
function iso(y, m, d) { var x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? y + '-' + two(m) + '-' + two(d) : ''; }
function dt(k) { var a = k.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
function key(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function plus(k, n) { var d = dt(k); d.setDate(d.getDate() + n); return key(d); }
function wday(k) { return dt(k).getDay(); }
function wdOf(s) { s = String(s).toLowerCase().replace(/\W/g, ''); return s in LET ? LET[s] : WDS.indexOf(s.slice(0, 3)); }
function big(m) { return m && m.replace(/\W/g, '').length < 3 && !/^[A-Z]/.test(m) ? '' : m; }   // "m 2/1" in small letters is no weekday
function monOf(s) { return MONS.indexOf(String(s).toLowerCase().slice(0, 3)) + 1; }
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function numOf(s) { s = String(s || '').toLowerCase(); var r = { i: 1, ii: 2, iii: 3, iv: 4 }; return +s || NUMW[s] || ORDW.indexOf(s) + 1 || r[s] || parseInt(s, 10) || 0; }
function all(re, s) { var out = [], m, r = new RegExp(re.source, re.flags.replace('g', '') + 'g'); while ((m = r.exec(s))) { out.push(m); if (!m[0]) r.lastIndex++; } return out; }

// ---- the text, written one way ----
function tidy(t) {
  return String(t || '').replace(/\r\n?/g, '\n').replace(/\f/g, '\n').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u00a0\u2000-\u200a\u202f]/g, ' ').replace(/[\u200b\ufeff\u00ad]/g, '')
    .replace(/ ?(?:\. ?){4,}/g, ' : ').replace(/_{4,}/g, ' ').replace(/[\u2022\u25cf\u25aa\u25e6\uf0b7]/g, '\u2022');
}
function spoken(t) {   // "quiz one is february fifth"
  return t.replace(/\btwenty[ -](first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)\b/gi, function (m, w) { return 21 + ORDW.indexOf(w.toLowerCase()); }).replace(/\bthirty[ -]first\b/gi, '31').replace(/\bthirtieth\b/gi, '30')
    .replace(new RegExp('\\b' + MON + ' (?:the )?(' + ORDW.join('|') + ')\\b', 'gi'), function (m, a, w) { return a + ' ' + (ORDW.indexOf(w.toLowerCase()) + 1); })
    .replace(new RegExp('\\b(quiz|exam|midterm|test|homework|practical|project|essay|paper|assignment|lab|set|at|chapter|chapters) (' + Object.keys(NUMW).join('|') + ')\\b', 'gi'), function (m, a, w) { return a + ' ' + NUMW[w.toLowerCase()]; });
}

function months(t) {   // a list under the name of a month: "FEBRUARY", then "11  Quiz 1"
  var mon = '', last = 0; return t.split('\n').map(function (l) {
    var h = l.match(new RegExp('^\\W*' + MON + '(?:,?\\s*20\\d\\d)?\\W*$', 'i')); if (h) { mon = h[1]; last = 0; return l; } if (!mon || !l.trim()) return l;
    var d = l.match(/^\s*(\d{1,2})(?:st|nd|rd|th)?(?:\s*[:-]\s*|\s+)(?=[A-Za-z])/); if (d && +d[1] > last && +d[1] < 32) { last = +d[1]; return mon + ' ' + d[1] + ': ' + l.slice(d[0].length); } if (!/^\s/.test(l) && !d) mon = ''; return l;
  }).join('\n');
}

// ---- dates in a piece of text ----
var NOTBEFORE = /(?:\bpages?|\bpp?\.?|\bch(?:apters?|aps?|s)?\.?|\brooms?|\brm\.?|\boffice|\bsections?|\bsec\.?|\bproblems?|\bnumbers?|\bphone|\bfax|\bGRNQ|\bMOLN|\bWYLL|\bCART|\bRITA|\bTALL|\bversion|\bv\.?)\s*$|[$#\d.\/-]$/i;
var NOTAFTER = /^\s*(?:%|of\b|(?:\w+\s+)?points?\b|pts?\b|cups?\b|max\b|per\b|hours?\b|hrs?\b|credits?\b|a letter|letter|a point|a day|page|inch|in\.)/i;
var RANGE = '\\s*(?:-|to|through|thru|until)\\s*';
function dates(s) {
  var out = [], used = s;
  function take(m, x) { x.i = m.index; x.end = m.index + m[0].length; out.push(x); used = used.slice(0, x.i) + m[0].replace(/[^\n]/g, '\u0001') + used.slice(x.end); }
  function each(re, f) { all(re, used).forEach(function (m) { if (used.substr(m.index, m[0].length) === m[0]) f(m); }); }
  var pre = '(?:\\b(' + WL + ')\\s*[,.]?\\s*(?:the\\s+)?(?:-\\s*)?)?', yr = '(?:,?\\s*(20\\d\\d)(?!\\d))?';
  // 2027-02-17
  each(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/, function (m) { take(m, { y: +m[1], m: +m[2], d: +m[3] }); });
  // Feb 17 | Mon, Feb 17-21 | Feb 17 - Mar 3
  each(new RegExp(pre + '\\b' + MON + '\\s*' + DAYN + yr + '(?:' + RANGE + '(?:' + WL + ',?\\s*)?(?:' + MON + '\\s*)?' + DAYN + '(?!\\s*(?:%|am\\b|pm\\b|a\\.m|p\\.m|min|pts?\\b|points?\\b|questions?\\b|pages?\\b|\\())' + yr + ')?', 'i'), function (m) { m[1] = big(m[1]);
    var x = { wd: m[1] ? wdOf(m[1]) : -1, m: monOf(m[2]), d: +m[3], y: +m[4] || +m[7] || 0 }, m2 = m[5] ? monOf(m[5]) : x.m, d2 = +m[6];
    if (m[2] === 'may' && !m[1] && /[A-Z]/.test(s)) return;   // "you may 2 times" is not May 2
    if (d2) { if (m2 > x.m || (m2 === x.m && d2 > x.d)) { x.to = { m: m2, d: d2 }; } else { var cut = m[0].search(new RegExp(RANGE + '(?:' + WL + ',?\\s*)?(?:' + MON + '\\s*)?\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*20\\d\\d)?$', 'i')); m[0] = m[0].slice(0, cut); } }
    take(m, x);
    // Mar 22, 24 | Mar 22 and 24
    var rest, last = x; while ((rest = used.slice(last.end).match(/^\s*(?:,|&|and|\/)\s*(?:and\s+)?(\d{1,2})(?:st|nd|rd|th)?(?=\s*(?:$|[,;.)\t\v|&]|:(?!\d)|and\b|-))(?!\s*,?\s*20\d\d)/i)) && +rest[1] > last.d && +rest[1] < 32) { var n = { index: last.end, 0: rest[0] }; last = { wd: -1, m: x.m, d: +rest[1], y: x.y, list: true }; take(n, last); }
  });
  // 17 February
  each(new RegExp(pre + '\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + MON + '(?!\\s*\\d{1,2}\\b)' + yr, 'i'), function (m) { m[1] = big(m[1]); if (/^may/i.test(m[3]) && (!/^May/.test(m[3]) || /^\s+[a-z]/.test(s.slice(m.index + m[0].length)))) return; if (/(?:quiz|exam|test|midterm|homework|hw|lab|week|set|unit|chapter|#)\s*$/i.test(s.slice(0, m.index)) && !m[1]) return; take(m, { wd: m[1] ? wdOf(m[1]) : -1, m: monOf(m[3]), d: +m[2], y: +m[4] || 0 }); });
  // 2/17 | Mon 2/17-2/21 | 2/17-21 | 2/17/27
  each(new RegExp('(?:\\b(' + WL + ')\\s*[,.]?\\s*)?(\\d{1,2})\\/(\\d{1,2})(?:\\/(20\\d\\d|\\d\\d))?(?![\\d/])(?:' + RANGE + '(?:' + WL + ',?\\s*)?(\\d{1,2})(?:\\/(\\d{1,2})(?:\\/(?:20)?\\d\\d)?)?(?![\\d/:]|\\s*(?:%|am\\b|pm\\b|pts?\\b|points?\\b|a\\.m|p\\.m)))?', 'i'), function (m) { m[1] = big(m[1]);
    var a = +m[2], b = +m[3]; if (NOTBEFORE.test(s.slice(Math.max(0, m.index - 14), m.index)) || (!m[1] && NOTAFTER.test(s.slice(m.index + m[0].length))) || !a || !b || (a > 12 && b > 12) || a > 31 || b > 31 || (a === 24 && b === 7)) return;
    var x = { wd: m[1] ? wdOf(m[1]) : -1, a: a, b: b, y: m[4] ? +(m[4].length === 2 ? '20' + m[4] : m[4]) : 0 }; if (m[5]) x.t = m[6] ? [+m[5], +m[6]] : [+m[5]];
    take(m, x);
  });
  // 2-17-27
  each(/(?:^|[\s(])(\d{1,2})-(\d{1,2})-(20\d\d|\d\d)(?![\d-])/, function (m) { take(m, { wd: -1, a: +m[1], b: +m[2], y: +(m[3].length === 2 ? '20' + m[3] : m[3]) }); });
  return out.sort(function (x, y) { return x.i - y.i; });
}
// one date with its year and its order. Gives {date, to, why[]} or null
function settle(x, ctx) {
  var y = x.y || ctx.year, why = [], m = x.m, d = x.d, to = '';
  var alt = ''; if (x.a) {
    var md = x.a <= 12 && x.b <= 31, dm = x.b <= 12 && x.a <= 31, kmd = md && iso(y, x.a, x.b), kdm = dm && iso(y, x.b, x.a); if (!kmd && !kdm) return null;
    var pick = ctx.order === 'dm' && kdm ? 'dm' : kmd ? 'md' : 'dm';
    if (kmd && kdm && kmd !== kdm && !(ctx.order === 'md') && !(x.wd > -1 && (wday(kmd) === x.wd) !== (wday(kdm) === x.wd))) why.push('order');
    if (kmd && kdm && x.wd > -1 && ctx.order !== 'md' && wday(kdm) === x.wd && wday(kmd) !== x.wd) pick = 'dm'; else if (kmd && kdm && x.wd > -1 && ctx.order !== 'dm' && wday(kmd) === x.wd) pick = 'md';
    if (kmd && kdm && kmd !== kdm) alt = pick === 'md' ? kdm : kmd;
    m = pick === 'md' ? x.a : x.b; d = pick === 'md' ? x.b : x.a;
    if (x.t) { var t = x.t.length === 2 ? (pick === 'md' ? x.t : [x.t[1], x.t[0]]) : [m, x.t[0]]; to = iso(y, t[0], t[1]); }
  } else if (x.to) to = iso(y, x.to.m, x.to.d);
  var k = iso(y, m, d); if (!k) return null; if (to && to <= k) to = '';
  if (x.wd > -1 && wday(k) !== x.wd) why.push('day');
  return { date: k, to: to, why: why, alt: alt, wd: x.wd, i: x.i, end: x.end, list: x.list };
}

// ---- kinds in a piece of text ----
var N = '(?:\\s*(?:#|no\\.?|number)?\\s*(\\d{1,2}|i{1,3}|iv)\\b(?!\\s*(?:%|points?|pts?|questions?|minutes?|min\\b|pages?|[:/]\\d)))?', ORD = '(?:(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th)\\s+)?';
var KINDS = [
  ['no-class', new RegExp("\\bno (?:\\w+ )?(?:class(?:es)?|labs?|lectures?|school|meetings?)\\b|\\b(?:spring|mid-?term|winter|easter|thanksgiving|fall) (?:break|recess)\\b|\\bclass(?:es)? (?:is |are |will be )?(?:cancell?ed|not meeting)\\b|\\b(?:class|we) (?:does|do|will) not meet\\b|\\bholiday\\b|^\\W*(?:break|recess|holiday)\\W*$", 'i')],
  ['practical', new RegExp('\\b' + ORD + '(?:lab(?:oratory)?\\s+)?practicals?(?:\\s+exam(?:ination)?s?)?\\b(?!\\s+(?:question|skills|experience|part))' + N, 'i')],
  ['lab-exam', new RegExp('\\b' + ORD + 'lab(?:oratory)?\\s+(?:mid-?terms?|exams?|examinations?|tests?)\\b' + N, 'i')],
  ['final', /\b(?:(?:cumulative|comprehensive)\s+)?final\s+(?:exam(?:ination)?|test)s?\b(?!\s+week)|\bfinals?\b(?!\s*(?:grades?|projects?|papers?|drafts?|presentations?|weeks?|scores?|versions?|essays?|reports?|portfolios?|points|course|exam|submission|speech|critique|performance|reflection|copy|lab|\d+\s*%))/i],
  ['lecture-exam', new RegExp('\\b' + ORD + '(?:lecture\\s+)?(?:(?:unit|hour)\\s+)?(?:mid-?terms?(?:\\s+(?:exam(?:ination)?|test)s?)?|exam(?:ination)?s?|tests?)\\b(?!\\s+(?:review|corrections?|scores?|tubes?|anxiety|banks?|prep|policy|weeks?|dates?|grades?|break|format|questions?))' + N, 'i')],
  ['quiz', new RegExp('\\b' + ORD + '(?:quiz(?:zes)?)\\b(?!\\s+(?:review|corrections?|scores?|grades?|questions?|dates?))' + N, 'i')],
  ['presentation', new RegExp('\\b(?:presentations?|performances?|debates?|(?:is|are|be)\\s+presented|speech(?:es)?(?=\\s*#?\\d))\\b' + N, 'i')],
  ['project', new RegExp('\\bprojects?\\b' + N, 'i')],
  ['assignment', new RegExp('\\b(?:homeworks?|hw|assignments?|problem\\s+sets?|p-?sets?|essays?|papers?|(?:lab\\s+)?reports?|worksheets?|(?:discussion\\s+)?posts?|journals?|reflections?|portfolios?|outlines?|drafts?|write-?ups?|notebooks?|bibliograph(?:y|ies)|case\\s+stud(?:y|ies)|sets?(?=\\s*#?\\d)|critiques?)\\b' + N, 'i')],
  ['due', /\b(?:is\s+|are\s+)?due\b|\b(?:turn(?:ed)?|hand(?:ed)?)\s+in\b|\bsubmit(?:ted)?\b/i],
  ['reading', /\bread(?:ings?)?\b[^.;]{0,14}?\b(?:ch(?:apters?|s)?\.?|pages?|pp?\.)\s*\d|^\W*(?:ch(?:apters?|s)?\.?|pp?\.|pages?)\s*\d/i]
];
var RANK = {}; KINDS.forEach(function (k, i) { RANK[k[0]] = i; });
var AFTER = /^\W{0,3}(?:review|grades?|scores?|corrections?|returned|results?|prep\w*|study guide|retakes?|feedback|material|topics?|practice|questions?|answers?|key)\b/i;
var BEFORE = /\b(?:since|through|to|towards?|for|of|about|before|after|until|review(?: of)?|prepare|practice|make-?up|missed?|covers?|covered|in|on|than|from|and\/or|your lowest|lowest|by|with|per|each|any|as|or)\s+(?:the\s+|an?\s+|your\s+|our\s+|this\s+|that\s+|each\s+|any\s+)?(?:\w+\s+)?$/i;
function kinds(s) {
  var got = [], used = s;
  KINDS.forEach(function (k) {
    all(k[1], used).forEach(function (m) {
      if (used.substr(m.index, m[0].length) !== m[0] || !m[0]) return; var pre = s.slice(0, m.index), neg = /\b(?:no|not an?|without an?|never an?)\s+(?:\w+\s+)?$/i.test(pre) && k[0] !== 'no-class';
      var x = { kind: k[0], i: m.index, end: m.index + m[0].length, txt: m[0], neg: neg, side: k[0] !== 'due' && k[0] !== 'no-class' && (BEFORE.test(pre) || (/quiz|exam|practical|final/.test(k[0]) && AFTER.test(s.slice(m.index + m[0].length)))), n: numOf(m[2]) || numOf(m[1]) || 0 };
      if (/^(presentation|project|assignment)$/.test(k[0])) x.n = numOf(m[1]); if (/^(no-class|due|reading|final)$/.test(k[0])) x.n = 0;
      got.push(x); used = used.slice(0, x.i) + m[0].replace(/./g, '\u0001') + used.slice(x.end);
    });
  });
  return got.sort(function (a, b) { return a.i - b.i; });
}
function main(ks) { var l = ks.filter(function (k) { return !k.neg && !k.side; }); if (!l.length) return null; l = l.slice().sort(function (a, b) { return RANK[a.kind] - RANK[b.kind]; }); return l[0]; }
var KSTART = '(?:(?:the|an?|your|our)\\s+)?(?:\\w+\\s+)?(?:quiz|exam|midterm|test|final|practical|homework|hw|assignment|problem set|essay|paper|project|presentation|lab report|report|worksheet|read|speech|journal|draft|portfolio)';
function chunks(s) {   // one cell or one piece can hold more than one thing
  return s.replace(new RegExp('\\v(?=\\s*(?:\u2022|-\\s|' + KSTART + '\\b))', 'gi'), '\u0002').replace(/\v/g, ' ').replace(/\s*[;\u2022|]\s*/g, '\u0002').replace(new RegExp('\\s*(?:,|\\+|&|\\band\\b|\\bplus\\b)\\s*(?=' + KSTART + '\\b)', 'gi'), function (m, i, a) { return kinds(a.slice(0, i)).length ? '\u0002' : m; }).split('\u0002').map(function (x) { return x.trim(); }).filter(Boolean);
}

// ---- times and points ----
function time(s) {
  if (/\b(?:noon|midday)\b/i.test(s) && !/\d\s*(?:am|pm)/i.test(s)) return '12:00'; var m = s.match(/\b(\d{1,2})(?::(\d\d))?\s*([ap])\.?m\b\.?/i), r = s.match(/\b(\d{1,2})(?::(\d\d))?\s*([ap]\.?m\.?)?\s*(?:-|to|until)\s*(\d{1,2})(?::(\d\d))?\s*(?:([ap])\.?m\b)?/i);
  if (r && +r[1] < 13 && +r[4] < 13 && (r[2] || r[3] || r[6]) && !/\/$/.test(s.slice(0, r.index))) {
    var a = +r[1], b = +r[4], p = r[3] ? r[3][0].toLowerCase() : '', q = r[6] ? r[6].toLowerCase() : '', am = a * 60 % 720 + (+r[2] || 0), bm = b * 60 % 720 + (+r[5] || 0);
    if (!p) p = q ? (am < bm ? q : q === 'p' ? 'a' : 'p') : a < 7 || a === 12 ? 'p' : bm < am ? 'a' : ''; if (p) return two(Math.floor(am / 60) + (p === 'p' ? 12 : 0)) + ':' + two(am % 60);
  }
  if (m && +m[1] < 13 && +m[1]) return two(+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) + ':' + (m[2] || '00'); if (/\bmidnight\b/i.test(s)) return '23:59'; return '';
}
function points(s) { var m = s.match(/\b(\d{1,4})\s*(?:-\s*)?(?:pts?\b|points?\b)(?!\s+each)/i); return m && !/\/$/.test(s.slice(0, m.index)) ? +m[1] : null; }

// ---- a short name ----
function nameOf(c, k, ds) {
  var s = c; (ds || []).slice().reverse().forEach(function (d) { s = s.slice(0, d.i) + ' \u0003 ' + s.slice(d.end); });
  var kd = k.kind, ex = /^(quiz|lecture-exam|lab-exam|practical)$/.test(kd);
  if (kd === 'no-class') { var b = c.match(/\b(?:(?:spring|mid-?term|winter|easter|thanksgiving|fall) )?(?:break|recess)\b|\bgood friday\b/i); return b ? sentence(b[0]) : 'No class'; }
  if (kd === 'final') return 'Final exam';
  if (kd === 'reading') { s = s.replace(/\u0003/g, ' ').replace(/^\W*(?:read(?:ings?)?|text)\b\s*:?\s*/i, '').replace(/\s+/g, ' ').trim(); return ('Read ' + s).slice(0, 80); }
  s = s.replace(/\((?:[^()]*)\)/g, function (p) { return /\d+\s*(?:pts?|points?)|\d+\s*(?:am|pm)|\u0003|chapters?|ch\.|slides|pages|labs? \d/i.test(p) || p.length > 24 ? ' ' : p; })
    .replace(/\b\d{1,2}(?::\d\d)?\s*(?:[ap]\.?m\b\.?)?\s*(?:-|to)\s*\d{1,2}(?::\d\d)\s*(?:[ap]\.?m\b\.?)?|\b\d{1,2}(?::\d\d)?\s*[ap]\.?m\b\.?|\b\d{1,2}:\d\d\b/gi, ' ').replace(/[-,(]?\s*\b\d+\s*(?:pts?\b|points?\b)\)?/gi, ' ');
  if (ex && k.n) { var lead = c.slice(0, k.i).match(/(?:^|[\s:;,])([A-Z]?[a-z]+)\s*$/); var w = k.txt.replace(/\s+/g, ' ').replace(/#\s*/, '').replace(/\bno\.?\s*(?=\d)/i, '').trim(); if (kd === 'quiz' && lead && !/^(?:the|a|an|and|on|is|in|your|due|for|class|week|lab)$/i.test(lead[1])) w = lead[1] + ' ' + w; return sentence(w); }
  s = s.replace(/[:,(]?\s*\b\d+\s*%.*$/, ' ').replace(/^[\s\W]*(?:the|an?|your|our)\s+/i, ''); if (s.indexOf('(') > 3 && s.indexOf(')') < 0) s = s.slice(0, s.indexOf('('));
  var v = s.search(/\b(?:is|are|will|takes?|has|have|must|should|opens?|closes?|happens?|due|on|by)\b|\u0003/i); if (v > 2) { var h = s.slice(0, v); if (kinds(h).length || k.kind === 'due' || /\bdue\b|\u0003/i.test(s.slice(v, v + 5))) s = h; }
  s = s.replace(/\u0003/g, ' ').replace(/\b(?:is |are )?due\b(?:\s+(?:by|on|at)\b)?/gi, ' ').replace(/^\s*(?:turn|hand)(?:ed)? in\b/i, ' ').replace(/^\s*submit\b/i, ' ').replace(/\s+/g, ' ').replace(/^[\s,:;.\u2022*)-]+|[\s,:;(.*-]+$/g, '');
  if (ex && /,/.test(s) && kinds(s.split(',')[0]).length) s = s.split(',')[0];
  if (s.length > 60) s = s.slice(0, 58).replace(/\s+\S*$/, '') + '\u2026';
  return s ? sentence(s) : NAMES[kd] || 'Assignment';
}
function sentence(s) { if (/[A-Z]{3}/.test(s) && !/[a-z]{2}/.test(s)) s = s.toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }

// ---- what the whole text says: year, order, course, class days ----
function terms(t) { var out = []; all(/\b(spring|sping|fall|autumn|summer|winter)\s*(?:semester|term|session)?\s*,?\s*(?:of\s+)?(20\d\d|'\d\d)\b|\b(20\d\d)\s+(spring|fall|autumn|summer|winter)\b/i, t).forEach(function (m) { if (/\b(?:rev(?:ised)?\.?|updated|since|published)\s*:?\s*$/i.test(t.slice(0, m.index))) return; out.push({ s: (m[1] || m[4]).toLowerCase().replace('sping', 'spring').replace('autumn', 'fall'), y: +(m[2] || m[3]).replace("'", '20') }); }); return out; }
function daysIn(t) {
  var L = { MWF: [1, 3, 5], MW: [1, 3], WF: [3, 5], MF: [1, 5], TR: [2, 4], TTH: [2, 4], TUTH: [2, 4], MTWR: [1, 2, 3, 4], MTWRF: [1, 2, 3, 4, 5], MTWTHF: [1, 2, 3, 4, 5], MWRF: [1, 3, 4, 5] }, got = [], sets = [];
  t.split(/\n|;|\u00b7|\|| {3,}/).forEach(function (l) {
    if (/\b(?:office|student|help|tutor\w*|by appointment|due|quiz|exam|open)\b/i.test(l)) return;
    all(new RegExp('(?:\\b(M[ /]?W[ /]?F|M ?T ?W ?(?:R|Th) ?F|M ?T ?W ?R|M ?W ?R ?F|M ?W|W ?F|M ?F|T ?R|Tu? ?/?Th)|((?:' + WD + ')(?:\\s*(?:,|and|&|/|,\\s*and)?\\s*(?:' + WD + '))*))(?:\\s+(?:nights?|evenings?|mornings?|afternoons?))?\\s*[,:]?\\s*(?:from\\s+|at\\s+)?\\d{1,2}(?::\\d\\d)?\\s*(?:[ap]\\.?m\\.?)?\\s*(?:-|to)\\s*\\d{1,2}'), l).forEach(function (m) {
      var d = m[1] ? L[m[1].toUpperCase().replace(/[ /]/g, '')] : all(new RegExp(WD, 'i'), m[2]).map(function (x) { return wdOf(x[0]); }); if (d) sets.push(d);
    });
    var f = l.match(new RegExp('((?:' + WD + ')(?:\\s*(?:,|and|&|/|,\\s*and)?\\s*(?:' + WD + '))*)(?:\\s+(?:nights?|evenings?))?\\s*[,:]?\\s*(?:from\\s+|at\\s+)?\\d{1,2}(?::\\d\\d)?\\s*(?:[ap]\\.?m\\.?)?\\s*(?:-|to)\\s*\\d', 'i')); if (f) sets.push(all(new RegExp(WD, 'i'), f[1]).map(function (x) { return wdOf(x[0]); }));
  });
  sets.forEach(function (d) { d.forEach(function (x) { if (got.indexOf(x) < 0) got.push(x); }); }); return got.sort();
}
function courseIn(t, list) {
  var subj = {}, title = {}; if (list) { (list.subjects || []).forEach(function (s) { subj[s.code] = 1; }); Object.keys(list.list || {}).forEach(function (k) { subj[k] = 1; list.list[k].forEach(function (c) { title[k + ' ' + c[0]] = c[1]; }); }); }
  var m = all(/\b([A-Z]{2,4})\s?-?\s?(\d{3})(?!\d|-\d)\b/, t.slice(0, 2500)).filter(function (x) { return !/^(?:GRNQ|MOLN|WYLL|CART|RITA|TALL|ROOM|SEC|TEL|FAX|THE|FOR)$/.test(x[1]) && (!list || subj[x[1]]); })[0] || t.slice(0, 200).match(/^\W*([A-Z]{3,4})\s?-?\s?(\d{3})(?!\d|-\d)\b/); if (!m) return { course: '', title: '' }; var c = m[1] + ' ' + m[2]; return { course: c, title: title[c] || '' };
}
function teacherIn(t) {
  var NM = "((?:[A-Z][\\w'.-]+)(?:[ ]+[A-Z][\\w'.-]+){1,2})", re = [new RegExp('\\b(?:[Ii]nstructor(?: of record)?|INSTRUCTOR|[Pp]rofessor|PROFESSOR|[Pp]rof\\.|[Ll]ecturer|[Tt]eacher|[Tt]aught by)\\s*:?\\s*(?:(?:Dr|Prof|Professor|Mr|Ms|Mrs|Mx)\\.?\\s+)?' + NM), new RegExp('(?:^|\\n)\\s*(?:Dr|Prof)\\.\\s+' + NM)];
  if (/\binstructors\b\s*:/i.test(t.slice(0, 4000))) return ''; for (var i = 0; i < re.length; i++) { var m = t.slice(0, 4000).match(re[i]); if (m) return m[1].replace(/\s+(?:Ph\.?D\.?|Office|Email|Phone|Room).*$/i, '').replace(/[.,]+$/, '').trim(); } return '';
}

// ---- the lines, and wrapped lines put together ----
function units(t) {
  var L = t.split('\n'), out = [], gap = true;
  L.forEach(function (l) {
    if (!l.trim()) { gap = true; return; } l = l.replace(/[ ]+$/, ''); var tab = /\t/.test(l), p = out[out.length - 1];
    if (!tab && p && !p.tab && !gap && !/^\s*(?:[\u2022*]|-\s|\d+[.)]\s)/.test(l)) { var end = p.txt, dl = dates(l.slice(0, 16)).some(function (d) { return d.i < 3; }); if (!(dl && end.length < 30) && (/\b(?:on|by|the|of|and|is|are|at|due|in|from|until|for|an?|to|will|be)$|,$/i.test(end) || (end.length >= 60 && !/[.!?:;]$/.test(end) && !dl && !/^\s*(?:quiz|exam|test|midterm|final exam)\b/i.test(l)))) { p.txt = end + ' ' + l.trim(); return; } }
    out.push({ txt: tab ? l : l.trim(), tab: tab, gap: gap }); gap = false;
  });
  var r = []; out.forEach(function (u) {   // long sentences one by one
    if (u.tab || u.txt.length < 40) { r.push(u); return; } var parts = u.txt.replace(/([.!?])\s+(?=[A-Z"(])/g, function (m, p, i, a) { return /\b(?:Dr|Prof|Mr|Ms|Mrs|St|Ch|Chs|Fig|No|Sec|pp?|vs|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|Mon|Tues?|Wed|Thurs?|Fri|Sat|Sun|a\.m|p\.m|[A-Z])$/.test(a.slice(Math.max(0, i - 8), i)) ? m : p + '\u0002'; }).split('\u0002');
    parts.forEach(function (x, i) { r.push({ txt: x, tab: false, gap: i ? false : u.gap, prose: parts.length > 1 }); });
  }); return r;
}
var VERB = /\b(?:is|are|was|will|have|has|must|should|can|may|do|does|takes?|write|come|read|need|counts?|starts?|happens?|gives?|write)\b/i;
function shown(s) { return s.replace(/\s*\t\s*/g, ' | ').replace(/^(?: \| )+|(?: \| )+$/g, '').replace(/^\| | \|$/g, '').replace(/\v/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220); }

// ---- the head of a table ----
function role(h) {
  h = h.replace(/\v/g, ' ').trim(); if (!h || h.length > 45) return ''; if (new RegExp('^' + WD + '$', 'i').test(h)) return 'wd' + wdOf(h);
  if (/^(?:opens?|start(?:s|ing)?|available(?! until)|release[sd]?|begins?|unlocks?)\b/i.test(h)) return 'open'; if (/^(?:due (?:date|by|on)|closes?|closing(?: date)?|deadlines?|ends?|available until|until|submit by)$/i.test(h)) return 'by'; if (/^(?:points?|pts\.?|worth|value|max)\b/i.test(h)) return 'pts';
  if (/^week\s*(?:of|starting|beginning)\b|^weeks?\s*\(?dates?/i.test(h)) return 'weekof'; if (/^(?:weeks?|wk\.?|#|no\.?)$/i.test(h)) return 'week'; if (/^(?:class |due )?(?:dates?|days?|when)\b/i.test(h)) return 'date';
  if (/\b(?:assigned|handed out|posted|released)\b/i.test(h)) return 'out'; if (/\bdue\b|turn in|hand in|assignments?|homework|\bwork\b|deliverable|to do|submit/i.test(h)) return 'due'; if (/quiz|exam|tests?\b|assessment/i.test(h)) return 'exam'; if (/\bread|text|chapters?\b/i.test(h)) return 'read'; if (/topic|lecture|exercise|labs?\b|module|activit|subject|class|content|unit|theme/i.test(h)) return 'topic'; return '';
}

function parse(text, o) {
  o = o || {}; var sem = o.sem || { first: '2027-01-27', last: '2027-05-10', break1: '2027-03-22', break2: '2027-03-28', finals1: '2027-05-11', finals2: '2027-05-14' };
  var t = tidy(text); if (o.spoken) t = spoken(t); t = months(t); var U = units(t), semY = +sem.first.slice(0, 4), semS = +sem.first.slice(5, 7) < 5 ? 'spring' : +sem.first.slice(5, 7) < 8 ? 'summer' : 'fall', end = sem.finals2 || sem.last;
  var cls = courseIn(t, o.courses); cls.instructor = teacherIn(t); cls.first = cls.last = ''; cls.days = o.days && o.days.length ? o.days.slice() : daysIn(t); var course = o.course || cls.course, labCourse = o.lab || /\blab(?:oratory)?\s+syllabus\b/i.test(t.slice(0, 1500));
  var out = { cls: cls, rows: [], unused: [], topics: [], old: null, askYear: false, order: '', says: {}, noFinal: false, empty: false, named: [] };

  // the year and the order
  var T = terms(t), D = []; U.forEach(function (u) { dates(u.txt).forEach(function (d) { D.push(d); }); }); var ys = D.filter(function (d) { return d.y; }).map(function (d) { return d.y; });
  var md = D.filter(function (d) { return d.a && d.b > 12 && d.a <= 12; }).length, dm = D.filter(function (d) { return d.a && d.a > 12 && d.b <= 12; }).length, ctx = { year: semY, order: o.order ? o.order : md && !dm ? 'md' : dm && !md ? 'dm' : '' }; out.order = ctx.order; 
  function top(l) { var n = {}, b = null; l.forEach(function (x) { n[x] = (n[x] || 0) + 1; if (b === null || n[x] > n[b]) b = x; }); return b; }
  var term = T.length ? T.filter(function (x) { return x.y === semY && x.s === semS; })[0] && T[0].y === semY ? { y: semY, s: semS } : T[0] : null;
  if (term && (term.y !== semY || term.s !== semS)) { out.old = { year: term.y, season: term.s, how: 'term' }; ctx.year = term.y; }
  else if (!term && ys.length && +top(ys) !== semY) { out.old = { year: +top(ys), season: '', how: 'dates' }; ctx.year = +top(ys); }
  else {
    var W = D.filter(function (d) { return d.wd > -1 && !d.y; }); function fit(y) { var c2 = { year: y, order: ctx.order }; return W.filter(function (d) { var k = settle(d, c2); return k && k.why.indexOf('day') < 0; }).length; }
    if (W.length > 1 && fit(semY) * 2 < W.length && !o.yearOk) { var best = 0, bn = 0; for (var y = semY - 1; y > semY - 12; y--) { var n = fit(y); if (n > bn) { bn = n; best = y; } } out.old = { year: bn * 2 > W.length ? best : 0, season: '', how: 'weekday' }; if (out.old.year && !term) ctx.year = best; }
    else if (!term && !ys.length && W.length < 2 && !o.yearOk && !o.spoken) out.askYear = true;
  }
  if (term && ys.length && !out.old && +top(ys) !== semY && ys.length > 2) out.old = { year: +top(ys), season: '', how: 'dates' };

  var rules = o.rules || {}, seq = 0, reps = [];
  function add(k, nm, d, x) {   // d = {date, to, why} or null
    var kind = k.kind === 'due' ? 'assignment' : k.kind, why = (x.why || []).concat(d ? d.why : []); if (labCourse && kind === 'lecture-exam') kind = 'lab-exam'; if (rules[kind]) kind = rules[kind];
    var r = { course: course, kind: kind, name: nm, date: d ? d.date : '', to: d && d.to || '', time: x.time || '', pts: x.pts === undefined ? null : x.pts, src: shown(x.src), sure: false, why: why, n: k.n || 0, at: seq++, tab: !!x.tab };
    if (d && d.alt) r.alt = d.alt; if (x.week) r.week = x.week; if (x.rep) r.rep = x.rep; if (x.cont) r.cont = true; if (k.weak && kind !== 'reading') r.why.push('kind'); if (d && d.wd > -1) r.wd = d.wd; if (labCourse && kind === 'lab-exam') r.name = r.name.replace(/^Exam\b/, 'Lab exam'); out.rows.push(r); return r;
  }
  // everything one piece of text says about one day. rl = the column it stands in. Gives the number of rows
  function events(s, d, x) {
    var n = 0; chunks(s).forEach(function (c) {
      var ds = dates(c), ks = kinds(c), k = main(ks), rl = x.role || ''; if (ks.some(function (z) { return z.neg && z.kind === 'final'; })) out.noFinal = true;
      if (/^\W*(?:-+|none|n\/a|nothing(?: due)?|tba|tbd)?\W*$/i.test(c)) return; var side = ks.some(function (z) { return z.side; });
      if (!k && rl === 'due' && !ks.some(function (z) { return z.neg; })) k = { kind: 'assignment', i: 0, end: 0, txt: '', n: 0 };
      if (!k && rl === 'read' && /[a-z\d]/i.test(c)) k = { kind: 'reading', i: 0, end: 0, txt: '', n: 0 }; if (k && rl === 'read' && /^(assignment|due|project)$/.test(k.kind) && !/\bdue\b/i.test(c)) k = { kind: 'reading', i: 0, end: 0, txt: '', n: 0 };
      if (!k && rl === 'exam' && /^\W*\d{1,2}\W*$/.test(c) && x.head) { var hk = main(kinds(x.head)); if (hk) { k = { kind: hk.kind, i: 0, end: 0, n: +c.match(/\d+/)[0] }; c = NAMES[hk.kind] + ' ' + k.n; k.txt = c; } }
      if (!k || (rl === 'out' && /^(assignment|project|due)$/.test(k.kind))) return;
      if (rl === 'due' && k.kind === 'reading' && /\bdue\b/i.test(c)) k = { kind: 'assignment', i: 0, end: 0, txt: '', n: 0 };
      var weak = /^(assignment|project|presentation)$/.test(k.kind) && rl !== 'due' && !k.n && !/\bdue\b/i.test(c) && points(c) === null && x.pts == null && !x.by && !(k.kind === 'presentation' && c.length < 45); if (/\b(?:assigned|handed out|posted|available|introduc\w+|sign ?up|discuss|workshop|work on|start)\b/i.test(c) && !/\bdue\b/i.test(c) && rl !== 'due' && /^(assignment|project|presentation)$/.test(k.kind)) weak = true;
      var kk = { kind: k.kind, n: k.n, weak: weak }, cont = /\bcontinu|\bcont'?d?\b/i.test(c); if (k.kind !== 'no-class' && /\bnot\b|n't\b|\blate\b/i.test(c) && VERB.test(c)) { return; }
      add(kk, nameOf(c, k, ds), d, { src: x.src, why: x.why ? x.why.slice() : [], time: /^(no-class|reading)$/.test(k.kind) ? '' : time(c) || x.time || '', pts: k.kind === 'no-class' || k.kind === 'reading' ? null : points(c) === null && x.pts !== undefined ? x.pts : points(c), week: x.week, tab: x.tab, cont: cont }); n++;
    }); return n;
  }
  function hot(s) { return kinds(s).length > 0 || /\bdeadline|last day to\b/i.test(s); }
  function left(src, d, why) { out.unused.push({ src: shown(src), date: d ? d.date : '', why: why || '' }); }
  function topic(src, d) { var x = shown(src), p = out.topics[out.topics.length - 1], b = block && block.src && shown(block.src) + ' | '; if (b && p && d && p.date === d.date && p.src.indexOf(b) === 0 && x.indexOf(b) === 0) { if (p.src.length < 160) p.src += ', ' + x.slice(b.length); return; } out.topics.push({ src: x, date: d ? d.date : '' }); }
  function setts(s) { return dates(s).map(function (d) { return settle(d, ctx); }).filter(Boolean); }
  function weekOf(d) { var k = plus(d.date, -((wday(d.date) + 6) % 7)); return { date: d.wd > -1 ? d.date : k, to: plus(k, 4), why: d.why.filter(function (w) { return w !== 'day'; }), wd: -1 }; }

  // blocks: does the date stand over its names, or under them?
  function dayOnly(u) { if (u.tab) return null; var ds = setts(u.txt); if (ds.length !== 1) return null; var r = (u.txt.slice(0, ds[0].i) + u.txt.slice(ds[0].end)).replace(/\b(?:week|of|class|day|date)\b|\d+(?=\W*$)/gi, '').replace(/[^a-z]/gi, ''); return r.length < 2 ? ds[0] : null; }
  var over = 0, under = 0, grp = []; U.concat([{ gap: true, txt: '' }]).forEach(function (u) {
    if (u.gap && grp.length) {
      var q = grp.map(function (g) { if (g.tab) return 'x'; if (dayOnly(g)) return 'D'; var k = !dates(g.txt).length && g.txt.length < 70 && main(kinds(g.txt)); return k && !/^(reading|due)$/.test(k.kind) ? 'K' : 'x'; }).join('');
      if (/^D.*K/.test(q) || /^x+D.*[Kx]$/.test(q) && /K/.test(q)) over++; else if (/^(?:K[Kx]?D)+$/.test(q)) under++; grp = [];
    } if (u.txt) grp.push(u);
  });
  var dir = over && !under ? 'over' : under && !over ? 'under' : 'both';

  var month = 0, head = null, inTab = false, tabDate = null, tabWeek = 0, block = null, wait = [];
  U.forEach(function (u, ui) {
    var s = u.txt, mo = !u.tab && s.match(new RegExp('^\\W*' + MON + '(?:,?\\s*20\\d\\d)?\\W*$', 'i')); if (mo) month = monOf(mo[1]);
    if (u.tab) { block = null; wait = []; row(u, s); inTab = true; return; }
    if (inTab) { inTab = false; head = null; tabDate = null; tabWeek = 0; }
    // the first and the last day of class
    var fl = false; s = s.replace(new RegExp('\\b(first day of (?:class(?:es)?|the semester)|class(?:es)? (?:begins?|starts?)|last day of (?:class(?:es)?|the semester)|class(?:es)? ends?)\\b\\s*(?:is|on|:|-)?\\s*(?:on\\s+)?', 'gi'), function (m, w, i, a) { var d = setts(a.slice(i + m.length))[0]; if (d && d.i < 3) { cls[/first|begin|start/i.test(w) ? 'first' : 'last'] = d.date; fl = true; return m + '\u0004'; } return m; }); if (fl) { s = s.replace(/\u0004/g, ''); if (setts(s).length < 3 && !kinds(s).length) return; }
    if (repeats(s, u)) return;
    var ds = setts(s), ks = kinds(s), real = ks.filter(function (k) { return !k.neg && !k.side; }); if (ks.some(function (z) { return z.neg && z.kind === 'final'; })) out.noFinal = true;
    if (!ds.length) {
      if (/\b(?:tba|tbd|to be (?:announced|determined|arranged))\b/i.test(s) && real.length) { events(s.replace(/,?\s*(?:date\s+)?\b(?:tba|tbd|to be (?:announced|determined|arranged))\b/i, ''), null, { src: s, why: ['tba'] }); return; }
      var wk = s.match(/^\W*week\s*#?(\d{1,2})\b\W*/i);
      if (wk) { block = { week: +wk[1], n: 0, src: s }; if (s.slice(wk[0].length).trim() && !events(s.slice(wk[0].length), null, { src: s, why: ['week'], week: +wk[1] })) topic(s); return; }
      if (block && block.n < 14 && !(VERB.test(s) && s.length > 60)) {
        if (u.gap) block.far = true; block.n++; if (/^\(.*\)$/.test(s)) { var lr = out.rows[out.rows.length - 1]; if (lr && lr.pts === null) lr.pts = points(s); return; }
        var b2 = block.d ? s : s, src = block.src + ' | ' + s, w = block.week ? ['week'] : dir === 'both' || block.far ? ['blank'] : [];
        if (dir === 'under' && !block.week) { wait.push(u); return; }
        if (!events(b2, block.d || null, { src: src, why: w, week: block.week })) { var q = out.rows[out.rows.length - 1]; if (q && q.src.indexOf(shown(block.src)) === 0 && !q.time && time(s) && s.replace(/[^a-z]/gi, '').length < 12) q.time = time(s); else if (hot(s) || (block.d && !block.far && s.length < 50 && dir === 'over')) left(src, block.d); else topic(src, block.d); }
        else if (/\breview\b/i.test(s)) { /* stays */ } return;
      }
      if (real.length) wait.push(u); note(s, ks); return;
    }
    var only = dayOnly(u);
    if (only) {
      if (/\bweek of\b/i.test(s)) only = weekOf(only); if (dir === 'under') { wait.filter(function (x) { return x.txt.length < 90; }).slice(-3).forEach(function (x) { events(x.txt, only, { src: x.txt + ' | ' + s, why: [] }); }); wait = []; block = null; return; }
      block = { d: only, n: 0, src: s, far: false }; return;
    }
    wait = []; block = null; line(s, ds, ks, u);
  });

  function line(s, ds, ks, u) {   // a line or a sentence with one or more dates
    var real = ks.filter(function (k) { return !k.neg && !k.side; }), prose = VERB.test(s) && s.length > 45;
    if (/\bweek of\b/i.test(s) && ds.length === 1 && !ds[0].to) { var w0 = weekOf(ds[0]); w0.i = ds[0].i; w0.end = ds[0].end; ds = [w0]; }
    if (!real.length) { if (ks.length || /\b(?:deadline|last day to|drop|withdraw|bring|meet|visit|opens?|closes?)\b/i.test(s)) left(s, ds[0]); else { topic(s, ds[0]); if (ds.length === 1 && s.slice(0, ds[0].i).replace(/[^a-z]/gi, '').length < 2 && !prose) block = { d: ds[0], n: 0, src: s.slice(ds[0].i, ds[0].end), far: false }; } return; }
    var co = s.lastIndexOf(':', ds[0].i), t0 = ''; if (co > 20 && real.some(function (z) { return z.i > co && z.i < ds[0].i; })) { t0 = time(s.slice(0, co)); var full = s; s = s.slice(co + 1); ds.forEach(function (d) { d.i -= co + 1; d.end -= co + 1; }); real = kinds(s).filter(function (k) { return !k.neg && !k.side; }); if (!real.length) return left(full, ds[0]); }
    var first = real[0].i < ds[0].i, lastK = null, src = full || s;
    ds.forEach(function (d, i) {
      var a, b, seg; if (first) { a = i ? ds[i - 1].cut || ds[i - 1].end : 0; var nx = ds[i + 1]; b = nx ? 0 : s.length; if (nx) { var k = real.filter(function (z) { return z.i >= d.end && z.i < nx.i; })[0]; b = d.end; if (k) { var mid = s.slice(d.end, k.i), c = Math.max(mid.lastIndexOf(','), mid.lastIndexOf(';'), mid.lastIndexOf('.'), mid.search(/\band\b[^,;]*$/)); b = d.end + (c > -1 ? c : 0); } else b = Math.min(nx.i, d.end + (s.slice(d.end, nx.i).match(/^[^,;]*/) || [''])[0].length); } d.cut = b; }
      else { a = d.i; b = ds[i + 1] ? ds[i + 1].i : s.length; }
      seg = s.slice(a, b); var sk = kinds(seg).filter(function (z) { return !z.neg && !z.side; }), why = [];
      if (/\b(?:after|since|not)\s+(?:on\s+)?$/i.test(s.slice(0, d.i)) || /\blast day to\b/i.test(seg) || /\b(?:opens?|starts?|available|begins?)\s+(?:on\s+)?$/i.test(s.slice(a, d.i)) && ds.length > 1) { left(src, d); return; }
      if (!sk.length) { if (lastK) { var pl = lastK.k.kind === 'no-class' || /s$/i.test(lastK.k.txt.replace(/\W*\d*$/, '')) || /s\b/i.test((lastK.k.txt.match(/[a-z]+/ig) || ['']).pop()); add({ kind: lastK.k.kind, n: 0, weak: false }, lastK.k.kind === 'no-class' ? nameOf(lastK.seg, lastK.k, []) : lastK.name, d, { src: src, why: pl ? [] : ['many'], time: time(seg) || '', pts: null }); } else left(src, d); return; }
      if (prose && sk.filter(function (z) { return z.kind !== 'due'; }).length > 1 && chunks(seg).length > 1) why.push('many');
      var before = out.rows.length; if (!events(seg, d, { src: src, why: why, time: chunks(seg).length === 1 && time(seg) || t0 })) { left(src, d); return; }
      var r = out.rows[before], mk = main(kinds(seg)) || sk[0]; lastK = { k: mk, seg: seg, name: r.name.replace(/s$/i, function () { return /quizzes$/i.test(r.name) ? 's' : ''; }).replace(/quizzes$/i, 'Quiz') }; if (/^quizzes$/i.test(r.name)) r.name = 'Quiz'; if (prose) r.prose = true;
    });
  }

  // a month as a picture: seven weekdays on top, a number in every box
  function box(c, raw) {
    if (!head || head.r.filter(function (h) { return /^wd\d/.test(h); }).length < 5 || !month) return false; var any = false;
    c.forEach(function (x, i) {
      var m = x.match(/^(\d{1,2})(?!\d|[:/%])(?:st|nd|rd|th)?[\s\v]*([\s\S]*)$/); if (!m || !/^wd\d/.test(head.r[i] || '')) return; any = true; if (!m[2].trim()) return;
      var w = +head.r[i].slice(2), k = iso(ctx.year, month, +m[1]), why = []; if (!k || wday(k) !== w) { var o2 = [iso(ctx.year, month - 1 || 1, +m[1]), iso(ctx.year, Math.min(12, month + 1), +m[1])].filter(function (z) { return z && wday(z) === w; }); if (o2.length === 1) k = o2[0]; else why.push('day'); } if (!k) return left(m[2], null);
      var src = MONS[+k.slice(5, 7) - 1].replace(/^./, function (z) { return z.toUpperCase(); }) + ' ' + m[1] + ': ' + m[2]; if (!events(m[2], { date: k, to: '', why: why, wd: -1 }, { src: src, why: [], tab: true })) { if (hot(m[2])) left(src, { date: k }); else topic(src, { date: k }); }
    }); return any;
  }

  function row(u, raw) {   // one row of a table
    var c = raw.split('\t').map(function (x) { return x.trim(); }), rl = c.map(role), hd = c.filter(function (x, i) { return rl[i]; }).length;
    if (hd >= 2 && rl[c.findIndex(Boolean)] && !/\d|\btb[ad]\b/i.test(raw) && !c.some(function (x) { return dates(x).length; }) && c.every(function (x) { return x.length < 46; }) && hd * 2 >= c.filter(Boolean).length) { head = { r: rl, t: c }; tabDate = null; tabWeek = 0; return; }
    if (box(c, raw)) return;
    var H = head ? head.r : [], at = -1, d = null, why = [], week = 0;
    c.forEach(function (x, i) { if (at > -1 || !x) return; var ds = setts(x); if (!ds.length) return; var rest = (x.slice(0, ds[0].i) + x.slice(ds[ds.length - 1].end)).replace(/\d\s*[ap]\.?m\b/gi, '').replace(/\bto\b/gi, ''); if (/^(date|weekof|week)$/.test(H[i] || '') || rest.replace(new RegExp(WD, 'gi'), '').replace(/\bweek\b|\bof\b/gi, '').replace(/[^a-z]/gi, '').length < 2) { at = i; d = ds; } });
    // two columns with a date: the last day counts, not the day it opens
    var dc = c.map(function (x, i) { var z = setts(x); return z.length === 1 && x.replace(/[^a-z]/gi, '').length < 24 && !kinds(x).length ? { i: i, d: z[0], r: H[i] || '' } : null; }).filter(Boolean);
    if (dc.length > 1) { var by = dc.filter(function (x) { return x.r === 'by'; }), no = dc.filter(function (x) { return x.r !== 'open' && !/^due$/.test(x.r); }); if (!by.length) by = dc.filter(function (x) { return x.r === 'due'; }); var one = by.length === 1 ? by[0] : no.length === 1 ? no[0] : null; if (one) { at = one.i; d = setts(c[at]); } else { why.push('many'); at = dc[dc.length - 1].i; d = setts(c[at]); } }
    else if (dc.length && dc[0].r === 'open') why.push('many');
    var wc = -1; c.forEach(function (x, i) { var m = x.match(/^(?:week|wk\.?)\s*#?\s*(\d{1,2})\b/i) || (H[i] === 'week' && x.match(/^(\d{1,2})$/)); if (m && wc < 0) { wc = i; week = +m[1]; } });
    var used = {}, tm = at > -1 ? time(c[at]) : '', pt = null; if (at > -1) used[at] = 1; dc.forEach(function (x) { if (dc.length > 1) used[x.i] = 1; }); H.forEach(function (h, i) { if (h === 'pts' && c[i]) { used[i] = 1; pt = /^\D{0,3}(\d{1,4})\b(?!\s*%)/.test(c[i]) ? parseInt(c[i].replace(/^\D+/, ''), 10) : null; } }); if (wc > -1 && c[wc].replace(/^(?:week|wk\.?)?\s*#?\s*\d{1,2}\W*/i, '') === '') used[wc] = 1;
    var wdc = null; c.forEach(function (x, i) { if (i !== at && new RegExp('^' + WD + '$', 'i').test(x)) { wdc = wdOf(x); used[i] = 1; } });
    var days = null, cols = H.some(function (h) { return /^wd\d/.test(h); });
    if (d) { if (wdc !== null && d.length === 1 && !d[0].to && d[0].wd < 0 && wday(d[0].date) !== wdc) d[0].why.push('day'); if ((H[at] === 'weekof' || H[at] === 'week' || /\bweek of\b/i.test(c[at])) && d.length === 1 && !d[0].to) d = [weekOf(d[0])]; days = d; tabDate = d; }
    else if (H.indexOf('date') > -1 && !c[H.indexOf('date')] && tabDate) { days = tabDate; why.push('blank'); }
    else if (week) { tabWeek = week; } else if (!H.length && !c[0] && tabDate) { days = tabDate; why.push('blank'); }
    if (!days && !week && /finals? week/i.test(c.join(' '))) week = 0;
    var n = 0, src = raw, seen = false;
    c.forEach(function (x, i) {
      if (!x || used[i]) return; var own = dates(x), hr = H[i] || '', dd = days;
      if (at < 0 && !days && !week && !own.length) { var tb = /\b(?:tba|tbd|to be (?:announced|determined))\b/i.test(raw); if (tb && events(x.replace(/,?\s*(?:date\s+)?\b(?:tba|tbd|to be (?:announced|determined))\b/i, ''), null, { src: src, why: ['tba'], role: '', tab: true })) { n++; return; } if (H.some(function (h) { return /^(date|week|weekof|by|open)$/.test(h); }) && events(x, null, { src: src, why: ['week'], role: hr === 'topic' ? '' : hr, head: head && head.t[i], tab: true })) { n++; return; } note(x, kinds(x)); return; }
      if (own.length) { var os = setts(x); if (os.length && kinds(x).length) { var q = out.rows.length; line(x, os, kinds(x), u); for (; q < out.rows.length; q++) { out.rows[q].src = shown(src); out.rows[q].tab = true; n++; } return; } }
      if (/^wd\d/.test(hr) && days) { var mon = plus(days[0].date, -((wday(days[0].date) + 6) % 7)); dd = [{ date: plus(mon, (+hr.slice(2) + 6) % 7), to: '', why: days[0].why.filter(function (w) { return w !== 'day'; }), wd: -1 }]; }
      var w = why.slice(); if (!dd && week) w.push('week'); var k0 = main(kinds(x)), nc = k0 && k0.kind === 'no-class';
      if (dd && dd.length > 1 && !nc) { dd = [{ date: dd[0].date, to: dd[dd.length - 1].date, why: dd[0].why, wd: -1 }]; }
      (dd || [null]).forEach(function (z) { var m = events(x, z, { src: src, why: w, role: cols && hr !== 'due' ? '' : hr, head: head && head.t[i], week: z ? 0 : week, tab: true, time: tm, pts: pt, by: /^(by|due)$/.test(H[at] || '') }); n += m; if (!m && cols && hot(x)) left(src, z); });
      seen = true;
    });
    if (!n && days && (seen || c.length > 1)) { if (c.some(function (x, i) { return !used[i] && (kinds(x).some(function (k) { return !k.neg && !k.side; }) || /\bdue\b|deadline/i.test(x)); })) left(src, days[0]); else topic(src, days[0]); }
    else if (!n && week && hot(raw) && !/nothing due/i.test(raw)) left(src, null);
  }

  function repeats(s, u) {   // "a quiz every Friday"
    var m = s.match(new RegExp('\\b(?:every|each)\\s+(?:week\\s+(?:on\\s+)?)?(' + WD + ')(?:\\s*(?:,|and|&)\\s*(' + WD + '))?', 'i')) || s.match(/\b(?:on\s+|due\s+)?((?:mon|tues|wednes|thurs|fri|satur|sun)days)\b(?:\s*(?:and|&)\s*((?:mon|tues|wednes|thurs|fri|satur|sun)days))?/i); if (!m) return false;
    var ks = kinds(s), k = main(ks); if (!k || k.kind === 'reading' || k.kind === 'no-class' || /\boffice|\bhours\b|\bother\b/i.test(s) || ks.some(function (z) { return z.neg; })) return false;
    var ds = setts(s), from = cls.first || sem.first, to = cls.last || sem.last; ds.forEach(function (d) { var p = s.slice(Math.max(0, d.i - 24), d.i); if (/\b(?:start\w*|begin\w*|from|first)\b[^,;]*$/i.test(p)) from = d.date; else if (/\b(?:end\w*|until|through|to|last|and)\b[^,;]*$/i.test(p)) to = d.date; });
    if (out.old) { left(s, null); return true; } var wd = [wdOf(m[1])]; if (m[2]) wd.push(wdOf(m[2])); var nm = nameOf(s.replace(m[0], ' \u0003 ').replace(/^\W*there (?:is|are|will be)\s+/i, ''), k, []).replace(/\s*\bshort\b\s*/i, ' ').trim(), id = 'r' + seq;
    reps.push({ s: s, k: k, nm: sentence(nm || NAMES[k.kind] || 'Assignment'), wd: wd, from: from, to: to, id: id, time: time(s), pts: points(s) }); return true;
  }

  function note(s, ks) {   // a named exam or quiz without a date here. If no date turns up anywhere, the student hears about it
    ks.forEach(function (k) { if (!k.neg && !k.side && /^(quiz|lecture-exam|lab-exam|practical|final)$/.test(k.kind) && (k.n || k.kind === 'final' || /^\W*(?:first|second|third)?\s*mid-?term\b/i.test(k.txt))) out.named.push({ kind: labCourse && k.kind === 'lecture-exam' ? 'lab-exam' : k.kind, n: k.n, src: shown(s) }); });
    all(new RegExp('\\b(' + Object.keys(NUMW).join('|') + '|\\d{1,2})\\s*(?:\\(\\d+\\)\\s*)?(?:\\w+\\s+)?(exams|midterms|quizzes|tests)\\b', 'i'), s).forEach(function (m) { var n = numOf(m[1]), k = /quiz/i.test(m[2]) ? 'quiz' : 'exam'; if (n > 1 && n < 20 && !out.says[k] && !/\b(?:make-?up|chapters?|exam|quiz|test|week)\s*$/i.test(s.slice(0, m.index))) out.says[k] = n; });
  }

  // ---- after the reading: breaks, repeats, checks ----
  var R = out.rows, off = R.filter(function (r) { return r.kind === 'no-class' && r.date && !r.week; }).map(function (r) { return [r.date, r.to || r.date]; }); if (sem.break1 && !out.old) off.push([sem.break1, sem.break2]);
  function isOff(k) { return off.some(function (x) { return k >= x[0] && k <= x[1]; }); }
  reps.forEach(function (p) { for (var d = p.from; d <= p.to; d = plus(d, 1)) if (p.wd.indexOf(wday(d)) > -1 && !isOff(d)) add(p.k, p.nm, { date: d, to: '', why: [], wd: -1 }, { src: p.s, why: ['repeat'], time: p.time, pts: p.pts, rep: p.id }); });
  var onlyDay = cls.days.length === 1 ? cls.days[0] : -1, inClass = /^(quiz|lecture-exam|lab-exam|practical)$/, bad = 0, good = 0;
  R.forEach(function (r) {
    if (r.kind !== 'no-class' && r.to) {   // a week: which day?
      r.from = r.date; if (r.why.indexOf('range') < 0) r.why.push('range'); r.date = ''; if (onlyDay > -1) for (var d = r.from; d <= r.to; d = plus(d, 1)) if (wday(d) === onlyDay) r.date = d; }
    if (inClass.test(r.kind) && r.date && !r.why.length && cls.days.length) { if (cls.days.indexOf(wday(r.date)) < 0) bad++; else good++; }
  });
  if (!out.old && !o.yearOk && bad > 2 && bad > good * 2) out.old = { year: 0, season: '', how: 'classday' };
  R.forEach(function (r) {
    function no(w) { if (r.why.indexOf(w) < 0) r.why.push(w); } if (out.old) no('old'); if (out.askYear) no('year'); var k = r.date || r.from;
    if (k && (k < plus(sem.first, -7) || k > end)) no('out'); if (!r.date) return; var w = wday(r.date), said = r.wd > -1;
    if (r.kind !== 'no-class' && isOff(r.date)) no('break'); if (!said && /^(quiz|lecture-exam|lab-exam|practical|final|presentation)$/.test(r.kind) && (w === 0 || w === 6) && r.time < '21') no('weekend'); if (inClass.test(r.kind) && cls.days.length && cls.days.indexOf(w) < 0) no('classday');
  });

  // ---- the same thing twice, and two dates for one thing ----
  function gen(r) { return /^(?:exams?|tests?|quiz|mid-?terms?|mid-?term (?:exam|test)|exam mid-?term|final exam|lab exam|lab practical|practical|lab practical exam|no class|project|assignment|homework|presentations?)$/i.test(r.name.trim()); }
  function grp2(r) { return /^(lecture-exam|final)$/.test(r.kind) ? r.kind : r.kind; }
  function words(r) { return norm(r.name.replace(/\b(?:the|an?|your|our|short|due|exam)\b/gi, '')); }
  function same(a, b) { if (grp2(a) !== grp2(b)) return false; if (a.kind === 'no-class') return a.date <= (b.to || b.date) && b.date <= (a.to || a.date); if (a.kind === 'reading') return words(a) === words(b); if (a.n && b.n) return a.n === b.n && (!/^(assignment|project|presentation)$/.test(a.kind) && !(a.kind === 'quiz') || words(a) === words(b) || (a.kind === 'quiz' && (/^quiz ?\d/i.test(a.name) || /^quiz ?\d/i.test(b.name)))); if (a.kind === 'final') return true; if (/^(assignment|project|presentation)$/.test(a.kind) && (weakIn(a, b) || weakIn(b, a))) return true; return words(a) === words(b) || gen(a) || gen(b); }
  function weakIn(a, b) { var w = words(a).replace(/s$/, ''); return a.why.indexOf('kind') > -1 && w.length > 4 && words(b).indexOf(w) > -1; }
  function day(r) { return r.date || (r.from ? r.from + r.to : r.week ? 'w' + r.week : ''); }
  var keep = [];
  R.forEach(function (r) {
    if (r.kind === 'reading' && day(r)) { var o1 = keep.filter(function (x) { return x.kind === 'reading' && day(x) === day(r) && !x.rep; })[0]; if (o1) { if (words(o1).indexOf(norm(r.name.replace(/^Read /, ''))) < 0) o1.name = (o1.name + '; ' + r.name.replace(/^Read /, '')).slice(0, 120); return; } }
    var x = keep.filter(function (y) { return (day(y) === day(r) || (r.kind === 'no-class' && y.kind === 'no-class' && y.date && r.date)) && same(y, r); })[0];
    if (!x) { keep.push(r); return; } if (r.kind === 'no-class') { if (r.date < x.date) x.date = r.date; if ((r.to || r.date) > (x.to || x.date)) x.to = r.to || r.date; if (x.name === 'No class') x.name = r.name; return; }
    if (gen(x) && !gen(r) || (!x.n && r.n) || weakIn(x, r)) { x.name = r.name; x.n = r.n; } if (!x.time) x.time = r.time; if (x.pts === null) x.pts = r.pts; if (x.rep && !r.rep) { delete x.rep; x.src = r.src; x.why = r.why; } else if (r.why.length < x.why.length && !x.rep) x.why = r.why; x.tab = x.tab && r.tab;
  });
  keep.forEach(function (a, i) {
    keep.slice(i + 1).forEach(function (b) {
      if (a.kind !== b.kind || a.kind === 'no-class' || a.kind === 'reading' || day(a) === day(b) || a.rep || b.rep || a.cont || b.cont || !day(a) || !day(b)) return;
      var hit = a.n && b.n ? same(a, b) : a.kind === 'final' || (/^(lecture-exam|lab-exam|practical|project|assignment|presentation)$/.test(a.kind) && words(a) === words(b) && a.tab !== b.tab && norm(a.name).length > 5);
      if (hit) [a, b].forEach(function (x) { x.clash = a.clash || b.clash || 'c' + a.at; if (x.why.indexOf('clash') < 0) x.why.push('clash'); });
    });
  });
  keep.forEach(function (r) { r.sure = !r.why.length; r.key = keyOf(r); });
  keep.sort(function (a, b) { var x = r1(a), y = r1(b); return x < y ? -1 : x > y ? 1 : a.at - b.at; }); function r1(r) { return r.date || r.from || (r.week ? 'w' + two(r.week) : 'z'); }
  out.rows = keep;
  // named, but no date found
  var told = {}; out.named.forEach(function (n) { if (n.kind === 'final' && out.noFinal) return; if (keep.some(function (r) { return r.kind === n.kind && (!n.n || r.n === n.n || (n.n === 1 && !r.n)); })) return; if (n.kind !== 'final' && !n.n && keep.some(function (r) { return r.kind === n.kind; })) return; var k = n.kind + n.n; if (told[k]) return; told[k] = 1; out.unused.push({ src: n.src, date: '', why: 'nodate' }); }); delete out.named;
  // the net: a line with something like a date and a kind of work that gave nothing is always shown
  var all1 = keep.concat(out.unused, out.topics, R).map(function (x) { return x.src; }).join('\n'); U.forEach(function (u) { var z = shown(u.txt); if (all1.indexOf(z) < 0 && new RegExp('\\b' + MON + '\\s*\\d|\\b\\d{1,2} ' + MON + '|(?:^|\\s)\\d{1,2}\\/\\d{1,2}(?!\\d|\\/)', 'i').test(z) && kinds(z).some(function (k) { return !k.neg && !k.side && k.kind !== 'reading'; }) && !NOTBEFORE.test(z.slice(0, Math.max(0, z.search(/\d{1,2}\/\d/)))) && !/\d\/\d+\s*(?:points?|pts?|of|cups?|letters?)\b/i.test(z)) left(u.txt, null, 'missed'); });
  U.forEach(function (u) { note2(u.txt); }); function note2(s) { if (!dates(s).length && kinds(s).some(function (k) { return k.kind === 'due' && !k.neg; }) && new RegExp('\\b' + WD, 'i').test(s) && !reps.some(function (p) { return p.s === s; }) && !keep.some(function (r) { return r.src.indexOf(shown(s)) > -1; })) left(s, null, 'noday'); }
  var su = {}; out.unused = out.unused.filter(function (x) { var k = x.src; if (su[k]) return false; su[k] = 1; return true; });
  out.empty = !keep.length && !out.unused.length && !out.topics.length;
  return out;
}
// the same exam has the same key in two versions of a syllabus
function keyOf(r) { return r.kind + ':' + (r.n && /^(quiz|lecture-exam|lab-exam|practical)$/.test(r.kind) ? (r.kind === 'quiz' ? norm(r.name.replace(/\d+/g, '')) : '') + '#' + r.n : r.kind === 'final' ? '' : norm(r.name)); }
function numIn(s) { var m = String(s).match(new RegExp('\\b(\\d{1,2}|' + ORDW.slice(0, 6).join('|') + ')\\b', 'i')); return m ? numOf(m[1]) : 0; }

var api = { parse: parse, dates: dates, settle: settle, kinds: kinds, keyOf: keyOf, numIn: numIn, norm: norm, NAMES: NAMES, plus: plus, wday: wday, shown: shown, chunks: chunks, daysIn: daysIn };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SyllabusParse = api;
})(typeof window === 'undefined' ? this : window);

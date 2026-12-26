/* The syllabus reader: the text of a syllabus in, a list of dates out. No screen code here, so node can test it
 * (.claude-tools/test-syllabus-parse.mjs, test-reader-score.mjs). It sends nothing and saves nothing.
 *
 * SyllabusParse.parse(text, {sem, courses, course, days, yearOk, order, lab, rules, spoken}) gives
 *   cls     {course, title, instructor, first, last, days}
 *   rows    [{course, kind, name, date, to, time, pts, src, sure, why, from, week, rep, key}]
 *           date '' = a day is missing: from/to is the week it is in, week is the number in the syllabus
 *           why  = the reasons a row is not sure: old year out day order range week tba repeat clash kind blank many opens break weekend classday
 *           open = the day a quiz or exam opens (date is the day it closes), via = how the layout proves a date from another line: over under grid box month wrap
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
    .replace(/ ?(?:\. ?){3,}/g, ' : ').replace(/ ?\u2026 ?/g, ' : ').replace(/(\w\)?) ?[\u2022\u00b7] ?(?=due\b)/gi, '$1 : ').replace(/^( *(?:not )?(?:available|opens?|closes?)\b[^\n|:]*?\d[^\n|]*?[^\n|\s\-]) +(?=Due:? +\w)/gmi, '$1 | ').replace(/_{4,}/g, ' ').replace(/(\t[^\t\n]*\d),? (?:at|@|from) (?=\d{1,2}(?::\d\d)?(?:\s*[ap]\.?m\b|\s*(?:-|\u2013|to)))/gi, '$1, ').replace(/\b(quiz|exam|test|hw|homework|p-?sets?|ps|essay|paper|project|midterm|assignment|rr|practical)(\d{1,2})\b(?![\/:])/gi, '$1 $2').replace(/[\u2022\u25cf\u25aa\u25e6\uf0b7]/g, '\u2022');
}
function spoken(t) {   // "quiz one is february fifth"
  return t.replace(/\btwenty[ -](first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)\b/gi, function (m, w) { return 21 + ORDW.indexOf(w.toLowerCase()); }).replace(/\bthirty[ -]first\b/gi, '31').replace(/\bthirtieth\b/gi, '30')
    .replace(new RegExp('\\b' + MON + ' (?:the )?(' + ORDW.join('|') + ')\\b', 'gi'), function (m, a, w) { return a + ' ' + (ORDW.indexOf(w.toLowerCase()) + 1); })
    .replace(new RegExp('\\b(quiz|exam|midterm|test|homework|practical|project|essay|paper|assignment|lab|set|at|chapter|chapters) (' + Object.keys(NUMW).join('|') + ')\\b', 'gi'), function (m, a, w) { return a + ' ' + NUMW[w.toLowerCase()]; });
}

function aligned(t) {   // a table made with spaces: the head says where the columns are
  if (/\t/.test(t) && t.split('\t').length > 30) return t; var X = null, blank = 0;
  function cells(l) { return all(/\S+(?: \S+)*/, l).map(function (m) { return { s: m[0], x: m.index }; }); }
  return t.split('\n').map(function (l) {
    if (/\t/.test(l)) { X = null; return l; } if (!l.trim()) { if (++blank > 1) X = null; return l; } blank = 0; var c = cells(l), rl = c.map(function (z) { return role(z.s); });
    if (c.length > 1 && !/\d/.test(l) && rl[0] && rl.filter(Boolean).length * 2 >= c.length && rl.filter(Boolean).length > 1 && rl.some(function (z) { return /^(date|weekof|week|by|wd\d)$/.test(z); }) && l.length < 160) { X = c.map(function (z) { return z.x; }); if (X[0] > 3) X.unshift(0); return (X.length > c.length ? '\t' : '') + c.map(function (z) { return z.s; }).join('\t'); }
    if (!X) return l; if (c.length === 1 && (l.length > 60 || c[0].x < 3)) { if (dates(l).length || l.length > 60) { X = null; return l; } }
    var o = X.map(function () { return ''; }), bad = false; c.forEach(function (z) { var b = 0; X.forEach(function (x, i) { if (Math.abs(x - z.x) < Math.abs(X[b] - z.x)) b = i; }); if (Math.abs(X[b] - z.x) > 14 && z.x > X[X.length - 1] + 40) bad = true; o[b] += (o[b] ? ' ' : '') + z.s; }); if (bad) { X = null; return l; } return o.join('\t');
  }).join('\n');
}

function months(t) {   // a list under the name of a month: "FEBRUARY", then "11  Quiz 1"
  var mon = '', last = 0; return t.split('\n').map(function (l) {
    var h = l.match(new RegExp('^\\W*' + MON + '(?:,?\\s*20\\d\\d)?[^\\w.]*$', 'i')); if (h) { mon = h[1]; last = 0; return l; } if (!mon || !l.trim()) return l;
    var d = l.match(/^\s*(\d{1,2})(?:st|nd|rd|th)?(?:\s*[:-]\s*|\s+)(?=[A-Za-z])/); if (d && new RegExp('^\\s*\\d+\\w*\\s+' + MON, 'i').test(l)) { mon = ''; return l; } if (d && +d[1] > last && +d[1] < 32) { last = +d[1]; return '\u0005' + mon + ' ' + d[1] + ': ' + l.slice(d[0].length); } if (!/^\s/.test(l) && !d) mon = ''; return l;
  }).join('\n');
}

// ---- dates in a piece of text ----
var NOTBEFORE = /(?:\bpages?|\bpp?\.?|\bch(?:apters?|aps?|s)?\.?|\brooms?|\brm\.?|\boffice|\bsections?|\bsec\.?|\bproblems?|\bnumbers?|\bphone|\bfax|\bGRNQ|\bMOLN|\bWYLL|\bCART|\bRITA|\bTALL|\bversion|\bv\.?)\s*$|[$#\d.\/-]$/i;
var NOTAFTER = /^\s*(?:%|of\b|(?:\w+\s+)?points?\b|pts?\b|cups?\b|max\b|per\b|hours?\b|hrs?\b|credits?\b|a letter|letter|a point|a day|page|inch|in\.)/i;
var RANGE = '\\s*(?:-|to|through|thru|until)\\s*';
function dates(s) {
  if (s.indexOf('\t') > -1) { var at = 0, o = []; s.split('\t').forEach(function (c) { dates(c).forEach(function (d) { d.i += at; d.end += at; o.push(d); }); at += c.length + 1; }); return o; }   // a date never goes over the edge of a cell
  var out = [], used = s;
  function take(m, x) { x.i = m.index; x.end = m.index + m[0].length; out.push(x); used = used.slice(0, x.i) + m[0].replace(/[^\n]/g, '\u0001') + used.slice(x.end); }
  function each(re, f) { all(re, used).forEach(function (m) { if (used.substr(m.index, m[0].length) === m[0]) f(m); }); }
  var pre = '(?:\\b(' + WL + ')\\s*[,.]?\\s*(?:the\\s+)?(?:-\\s*)?)?', yr = '(?:,?\\s*(20\\d\\d)(?!\\d))?';
  // 2027-02-17
  each(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/, function (m) { take(m, { y: +m[1], m: +m[2], d: +m[3] }); });
  // Feb 17 | Mon, Feb 17-21 | Feb 17 - Mar 3
  each(new RegExp(pre + '\\b' + MON + '\\s*' + DAYN + yr + '(?:' + RANGE + '(?:' + WL + ',?\\s*)?(?:' + MON + '\\s*)?' + DAYN + '(?!\\s*(?:%|am\\b|pm\\b|a\\.m|p\\.m|min|pts?\\b|points?\\b|questions?\\b|pages?\\b|\\(\\s*\\d))' + yr + ')?', 'i'), function (m) { m[1] = big(m[1]);
    var x = { wd: m[1] ? wdOf(m[1]) : -1, m: monOf(m[2]), d: +m[3], y: +m[4] || +m[7] || 0 }, m2 = m[5] ? monOf(m[5]) : x.m, d2 = +m[6];
    if (m[2] === 'may' && !m[1] && /[A-Z]/.test(s)) return;   // "you may 2 times" is not May 2
    if (d2) { if (m2 > x.m || (m2 === x.m && d2 > x.d)) { x.to = { m: m2, d: d2 }; } else { var cut = m[0].search(new RegExp(RANGE + '(?:' + WL + ',?\\s*)?(?:' + MON + '\\s*)?\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*20\\d\\d)?$', 'i')); m[0] = m[0].slice(0, cut); } }
    take(m, x);
    // Mar 22, 24 | Mar 22 and 24
    var rest, last = x; while ((rest = used.slice(last.end).match(/^\s*(?:,|&|and|\/)\s*(?:and\s+)?(\d{1,2})(?:st|nd|rd|th)?(?=\s|$|[,;.)\v|&:-])(?!:\d|\s*,?\s*20\d\d)/i)) && /^\s*(?:$|[,;.)\v|&]|:(?!\d)|and\b|-)|^\s+[A-Z]|^\s{2,}[a-z]/.test(used.slice(last.end + rest[0].length)) && !NOTAFTER.test(used.slice(last.end + rest[0].length)) && +rest[1] > last.d && +rest[1] < 32) { var n = { index: last.end, 0: rest[0] }; last = { wd: -1, m: x.m, d: +rest[1], y: x.y, list: true }; take(n, last); }
  });
  // 22-26 March
  each(new RegExp(pre + '\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:-|to|through|until)\\s*(?:' + WL + ',?\\s*)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + MON + '(?!\\s*\\d{1,2}\\b)' + yr, 'i'), function (m) { m[1] = big(m[1]); if (+m[2] >= +m[3] || +m[3] > 31 || (/^may/i.test(m[4]) && !/^May/.test(m[4])) || /(?:quiz|exam|test|midterm|homework|hw|lab|week|set|unit|chapters?|chs?\.?|pages?|pp?\.|#)\s*$/i.test(s.slice(0, m.index))) return; take(m, { wd: m[1] ? wdOf(m[1]) : -1, m: monOf(m[4]), d: +m[2], y: +m[5] || 0, to: { m: monOf(m[4]), d: +m[3] } }); });
  // 17 February
  each(new RegExp(pre + '\\b(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+(?:of\\s+)?|-)' + MON + '(?!\\s*\\d{1,2}\\b)' + yr, 'i'), function (m) { m[1] = big(m[1]); if (/^may/i.test(m[3]) && (!/^May/.test(m[3]) || /^\s+(?!(?:at|by|from|to|in|on|and|or|noon|until|through|before|during|for|is|are)\b)[a-z]/.test(s.slice(m.index + m[0].length)))) return; if (/(?:quiz|exam|test|midterm|homework|hw|lab|week|set|unit|chapter|#)\s*$/i.test(s.slice(0, m.index)) && !/\bfinal\s+(?:exam|test)\s*$/i.test(s.slice(0, m.index)) && !m[1]) return; take(m, { wd: m[1] ? wdOf(m[1]) : -1, m: monOf(m[3]), d: +m[2], y: +m[4] || 0 }); });
  // 2/17 | Mon 2/17-2/21 | 2/17-21 | 2/17/27
  each(new RegExp('(?:\\b(' + WL + ')\\s*[,.]?\\s*)?(\\d{1,2})\\/(\\d{1,2})(?:\\/(20\\d\\d|\\d\\d))?(?![\\d/])(?:' + RANGE + '(?:' + WL + ',?\\s*)?(\\d{1,2})(?:\\/(\\d{1,2})(?:\\/(?:20)?\\d\\d)?)?(?![\\d/:]|\\s*(?:%|am\\b|pm\\b|pts?\\b|points?\\b|a\\.m|p\\.m)))?', 'i'), function (m) { m[1] = big(m[1]);
    var a = +m[2], b = +m[3]; if ((NOTBEFORE.test(s.slice(Math.max(0, m.index - 14), m.index)) && !/\b(?:revised|final|corrected|second|new|rewritten)\s+version\s*$/i.test(s.slice(0, m.index))) || (!m[1] && NOTAFTER.test(s.slice(m.index + m[0].length))) || !a || !b || (a > 12 && b > 12) || a > 31 || b > 31 || (a === 24 && b === 7)) return;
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
  ['no-class', new RegExp("\\bno (?:\\w+ )?(?:class(?:es)?|labs?|lectures?|school|meetings?)\\b|\\b(?:spring|mid-?term|winter|easter|thanksgiving|fall) (?:break|recess)\\b|\\bclass(?:es)? (?:is |are |will be )?(?:cancell?ed|not meeting)\\b|\\b(?:class|we) (?:does|do|will) not meet\\b|\\bholiday\\b|\\b(?:university|campus|school|college)\\s+(?:is\\s+|will be\\s+)?closed\\b|(?:^|\\d|[:\\t-])[^\\w.]*(?:break|recess|holiday)\\W*$", 'i')],
  ['practical', new RegExp('\\b' + ORD + '(?:lab(?:oratory)?\\s+)?practic(?:als?|ums?|a)(?:\\s+exam(?:ination)?s?)?\\b(?!\\s+(?:question|skills|experience|part))' + N, 'i')],
  ['lab-exam', new RegExp('\\b' + ORD + 'lab(?:oratory)?\\s+(?:mid-?terms?|exams?|examinations?|tests?)\\b' + N, 'i')],
  ['final', /\b(?:(?:cumulative|comprehensive)\s+)?final\s+(?:exam(?:ination)?|test)s?\b(?!\s+week)|\bfinals?\b(?=\s*(?:$|[^\sa-z]|(?:is|are|on|at|will|takes?|exam|in|from|and|opens?|closes?|window|due|by|begins?|starts?|noon|cumulative|comprehensive|mon|tues?|wed|thu|thurs?|fri|sat|sun|(?:mon|tues|wednes|thurs|fri|satur|sun)day|april|apr|may|june?)\b))(?!\s*(?:\d+\s*%|[\/&-]\s*(?:paper|project)))/i],
  ['lecture-exam', new RegExp('\\b' + ORD + '(?:lecture\\s+)?(?:(?:unit|hour)\\s+)?(?:mid-?terms?(?:\\s+(?:exam(?:ination)?|test)s?)?|exam(?:ination)?s?|tests?)\\b(?!\\s+(?:review|corrections?|scores?|tubes?|anxiety|banks?|prep|policy|weeks?|grades?|break|format|questions?))' + N, 'i')],
  ['quiz', new RegExp('\\b' + ORD + '(?:quiz(?:zes)?)\\b(?!\\s+(?:review|corrections?|scores?|grades?|questions?))' + N, 'i')],
  ['presentation', new RegExp('\\b(?:presentations?|poster\\s+(?:sessions?|fairs?|days?)|(?:is|are|be)\\s+(?:presented|performed)|speech(?:es)?|recitals?|performances?|debates?|demonstrations?|critiques?|(?:research|lightning|flash|short|group|class|student|final|chalk|elevator|individual|team|\\d+[- ]min(?:ute)?)\\s+talks?|talks?(?=\\s*(?:#?\\d|$|[(:,;-]|due\\b)))\\b(?!\\s+(?:of|by|about|with)\\b)' + N, 'i')],
  ['project', new RegExp('\\bprojects?\\b' + N, 'i')],
  ['assignment', new RegExp('\\b(?:homeworks?|hw|assignments?|problem\\s+sets?|p-?sets?|essays?|papers?|(?:lab\\s+)?reports?|worksheets?|(?:discussion\\s+)?posts?|journals?|reflections?|portfolios?|outlines?|drafts?|write-?ups?|notebooks?|bibliograph(?:y|ies)|case\\s+stud(?:y|ies)|proposals?|scripts?|compositions?(?=\\s*#?\\s*\\d)|(?:rrs?|ps)(?=\\s*#?\\s*\\d)|(?:reading|discussion|weekly|critical)\\s+responses?|sets?(?=\\s*#?\\d))\\b' + N, 'i')],
  ['due', /\b(?:is\s+|are\s+)?due\b|\b(?:turn(?:ed)?|hand(?:ed)?)\s+in\b|\bsubmit(?:ted)?\b|\bcollected\b/i],
  ['reading', /\bread(?:ings?)?\b[^.;]{0,14}?\b(?:ch(?:apters?|s)?\.?|pages?|pp?\.)\s*\d|^\W*(?:ch(?:apters?|s)?\.?|pp?\.|pages?)\s*\d/i]
];
var RANK = {}; KINDS.forEach(function (k, i) { RANK[k[0]] = i; });
var AFTER = /^\W{0,3}(?:review|grades?|scores?|corrections?|returned|results?|prep\w*|study guide|retakes?|feedback|material|topics?|practice|questions?|answers?|key)\b/i;
var BEFORE = /\b(?:since|through|to|towards?|for|of|about|before|after|until|review(?: of)?|prepare|practice|make-?up|missed?|covers?|covered|in|on|than|from|and\/or|your lowest|lowest|by|with|per|each|any|as|or)\s+(?:the\s+|an?\s+|your\s+|our\s+|this\s+|that\s+|each\s+|any\s+)?(?:\w+\s+)?$/i;
function kinds(s) {
  var got = [], used = s;
  KINDS.forEach(function (k) {
    all(k[1], used).forEach(function (m) {
      if (used.substr(m.index, m[0].length) !== m[0] || !m[0] || (/^final$/i.test(m[0]) && /\bdraft\b/i.test(s))) return; var pre = s.slice(0, m.index), neg = /\b(?:no|not an?|without an?|never an?)\s+(?:\w+\s+)?$/i.test(pre) && k[0] !== 'no-class';
      var x = { kind: k[0], i: m.index, end: m.index + m[0].length, txt: m[0], neg: neg, side: k[0] !== 'due' && k[0] !== 'no-class' && (BEFORE.test(pre) && !(/^\s*\(/.test(s.slice(m.index + m[0].length)) && !/\b(?:review|prep|before|after|since|until)\w*\b/i.test(pre.slice(-24)) && dates(s.slice(m.index + m[0].length, m.index + m[0].length + 24)).some(function (d) { return d.i < 4; })) || (/quiz|exam|practical|final/.test(k[0]) && AFTER.test(s.slice(m.index + m[0].length)))), n: numOf(m[2]) || numOf(m[1]) || 0 };
      if (/^(presentation|project|assignment)$/.test(k[0])) x.n = numOf(m[1]); if (/^(no-class|due|reading|final)$/.test(k[0])) x.n = 0;
      got.push(x); used = used.slice(0, x.i) + m[0].replace(/./g, '\u0001') + used.slice(x.end);
    });
  });
  return got.sort(function (a, b) { return a.i - b.i; });
}
var PAPER = /outline|draft|script|proposal|bibliograph|reflection/i;   // "Persuasive speech outline" is a paper, not the speech
function main(ks) { var l = ks.filter(function (k) { return !k.neg && !k.side; }); if (!l.length) return null; var pa = l.filter(function (k) { return k.kind === 'assignment' && PAPER.test(k.txt); })[0]; if (pa && l.every(function (k) { return /^(assignment|presentation|project|due)$/.test(k.kind); })) return pa; l = l.slice().sort(function (a, b) { return RANK[a.kind] - RANK[b.kind]; }); return l[0]; }
var KSTART = '(?:(?:the|an?|your|our)\\s+)?(?:\\w+\\s+)?(?:quiz|exam|midterm|test|final|practical|homework|hw|assignment|problem set|essay|paper|project|presentation|lab report|report|worksheet|read|speech|journal|draft|portfolio)';
function chunks(s) {   // one cell or one piece can hold more than one thing
  var pa = s.match(/^[^,;]*(?:outline|draft|script|proposal|reflection)[^,;\d]*,\s*[^,;\d]*$/i); if (pa && /presentation/.test(kinds(s.slice(s.indexOf(','))).map(function (k) { return k.kind; }).join())) return [s.trim()];   // "Outline, informative speech" is one thing
  return s.replace(new RegExp('\\v(?=\\s*(?:\u2022|-\\s|' + KSTART + '\\b))', 'gi'), '\u0002').replace(/\v/g, ' ').replace(/\s*(?:;(?!\s*(?:it|they|this|that|which)\b)|[\u2022|])\s*/gi, '\u0002').replace(new RegExp('\\s*(?:,|\\+|&|\\band\\b|\\bplus\\b)\\s*(?=' + KSTART + '\\b)', 'gi'), function (m, i, a) { return kinds(a.slice(0, i)).length ? '\u0002' : m; }).split('\u0002').map(function (x) { return x.trim(); }).filter(Boolean);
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
  var v = s.search(/\b(?:is|are|will|takes?|has|have|must|should|opens?|closes?|happens?|due|on|by)\b|\u0003/i); if (v > 2) { var h = s.slice(0, v); if (kinds(h).length || h.trim().split(/\s+/).length > 1 || k.kind === 'due' || /\bdue\b|\u0003/i.test(s.slice(v, v + 5))) s = h; }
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
// when the class meets: {days, start, end} of the lecture, or null. A discussion or lab time is kept apart in .also. The student sees all of it and can change it
function meetsIn(t) {
  var L = t.split(/\n|;|\u00b7|\|| {3,}/), main = null, also = [];
  for (var i = 0; i < L.length; i++) {
    var days = daysIn(L[i]); if (!days.length) continue;
    var m = L[i].match(/\b(\d{1,2})(?::(\d\d))?\s*([ap])?\.?(?:m\b\.?)?\s*(?:-|\u2013|to)\s*(\d{1,2})(?::(\d\d))?\s*(?:([ap])\.?m\b)?/i); if (!m || +m[1] > 23 || +m[4] > 23) continue;
    var ap = function (h, p) { h = +h; if (p) return h % 12 + (/p/i.test(p) ? 12 : 0); return h < 7 ? h + 12 : h; };   // no am or pm: 7 to 12 is the morning, 1 to 6 the afternoon
    var a = ap(m[1], m[3]) * 60 + (+m[2] || 0), b = ap(m[4], m[6]) * 60 + (+m[5] || 0); if (!m[3] && m[6] && /p/i.test(m[6]) && +m[1] % 12 <= +m[4] % 12) a = ap(m[1], 'p') * 60 + (+m[2] || 0);
    if (!(b > a && b - a <= 360 && a >= 360)) continue;
    var one = { days: days, start: two(Math.floor(a / 60)) + ':' + two(a % 60), end: two(Math.floor(b / 60)) + ':' + two(b % 60) };
    var k = /\blecture\b|\bclass (?:meets|time)/i.test(L[i]) ? null : L[i].match(/^\W*(?:[\w.&]+\s+){0,3}?(discussion|recitation|lab(?:oratory)?)\b(?!\s*(?:building|bldg|hall|room|manual))/i);
    if (!k) { main = main || one; continue; }
    one.kind = /^lab/i.test(k[1]) ? 'lab' : 'discussion';
    if (also.length < 6 && !also.some(function (x) { return x.kind === one.kind && x.start === one.start && String(x.days) === String(one.days); })) also.push(one);
  }
  if (!main && !also.length) return null;
  if (!main) { main = also.shift(); delete main.kind; }   // only a discussion or lab time: that is when the class meets
  if (also.length) main.also = also; return main;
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
function dated(s) { s = s.replace(/^[\s\u2022*-]+/, '').replace(/^(?:week|wk\.?|class|day|lecture|session|meeting)\s*#?\d{1,2}\W*/i, ''); return dates(s.slice(0, 40)).some(function (d) { return d.i < 2; }); }   // does the line start with its own date?
// "Exam 1", and under it "Available: Feb 25 - Feb 27", "Points: 100": the lines of a course site
var FIELD = /^\s*(?:[\u2022*-]\s*)?(not available until|available(?: from| until| on)?|opens?|closes?|until|due(?: date| on| by)?|deadline|date|when|day|time|points|worth|value|weight|length|duration|location|where|room|format|type|submit|attempts|assigned|covers)\b\s*(:?)\s*(.*)$/i;
function field(l) { var m = l.match(FIELD); if (!m) return null; if (!m[2] && !(/^(?:Not available until|Available|Opens?|Closes?|Due|Until|AVAILABLE|OPENS?|CLOSES?|DUE|UNTIL)/.test(m[1]) && dates(m[3].slice(0, 30)).some(function (d) { return d.i < 6; }))) return null; if (kinds(m[3]).some(function (k) { return k.kind !== 'due' && !k.side; })) return null; return { f: m[1].toLowerCase(), v: m[3] }; }
function forms(U) {
  var out = []; for (var i = 0; i < U.length; i++) {
    var h = U[i], got = [], j = i + 1; if (!h.tab && h.txt.length < 70 && !/[.;,:]$/.test(h.txt) && /[a-z]{2}/i.test(h.txt) && !dates(h.txt).length && !field(h.txt)) {
      for (; j < U.length && j < i + 9 && !U[j].tab && (!U[j].gap || (j === i + 1 && main(kinds(h.txt)))); j++) { var p = U[j].txt.split(/\s*[|\u00b7\u2022]\s*/), f = p.map(field), ok = f.some(Boolean) && (f[0] || /^(?:closed|no due date|locked|multiple dates)$/i.test(p[0].trim())) && f.every(function (x, q) { return x || q && !dates(p[q]).length && /\b\d+\s*(?:pts?|points?)\b|-\/\d+/i.test(p[q]) || /^(?:closed|no due date|locked|multiple dates)$/i.test(p[q].trim()) || p[q].length < 12; }); if (!ok) break; f.forEach(function (x, q) { got.push(x || { f: 'points', v: p[q] }); }); }
    }
    if (got.some(function (x) { return dates(x.v).length && /avail|open|close|until|due|dead|date|when|day/.test(x.f); })) { var u = { txt: U.slice(i, j).map(function (x) { return x.txt; }).join(' | '), head: h.txt, fields: got, gap: h.gap, ind: h.ind, last: 0 }; out.push(u); i = j - 1; } else out.push(h);
  } return out;
}
var CUT = new RegExp('(?:\\b(?:in|on|by|before|after|until|and|is|to)|[,(;:.]) ' + MON + '\\.?$', 'i');
function units(t) {
  var L = t.split('\n'), out = [], gap = true;
  L.forEach(function (l) {
    if (!l.trim()) { gap = true; return; } var mon = l.charAt(0) === '\u0005'; l = l.replace(/[ ]+$/, '').replace('\u0005', ''); var tab = /\t/.test(l), p = out[out.length - 1], ind = l.length - l.replace(/^\s+/, '').length, dl = !tab && dated(l), open = false, size = p ? p.last : 0, more = p && (p.cont === undefined ? ind > p.ind + 1 : ind >= p.cont && ind > p.ind);
    if (!tab && p && !p.tab && !gap && !field(l) && !(field(p.txt) && (p.txt.length < 60 || dates(p.txt).length)) && (!/^\s*(?:[\u2022*]|-\s|\d+[.)]\s)/.test(l) || (CUT.test(p.txt) || p.txt.length > 40 && /[ (](?:quiz|exam|test|midterm|homework|hw|essay|paper|lab|report|assignment|project)$/i.test(p.txt)) && /^\s*\d{1,2}\.\s/.test(l))) {
      var end = p.txt, hang = /\b(?:on|by|the|of|and|is|are|at|in|from|until|for|an?|to|will|be)$|,$/i.test(end) || size >= 40 && !p.first && /\b(?:before|after|between|is due|are due)$/i.test(end), own = !/^\s*[a-z]/.test(l) && dates(l).length && main(kinds(l)), own = own || /[.!?]$/.test(l) && !dates(l).length && VERB.test(l) && /^\s*[A-Z]/.test(l) && dates(end.slice(-24)).some(function (d, q, a) { return q === a.length - 1 && d.end >= Math.min(24, end.length) - 1; }), both = dates(l).length && dates(end).length && !/^\s*[a-z]/.test(l), long = !both && (size >= 60 || more && size >= 40) && !(ind < (p.cont || 0)) && !own && !(more ? /[.!?:]$/ : /[.!?:;]$/).test(end) && !/^\s*(?:quiz|exam|test|midterm|final exam)\b[^.]*$/i.test(l);
      // a new date starts a new line, unless the line before has no date yet and stops in the middle of a sentence
      var torn = new RegExp('(?:\\b' + WL + '\\s*,?|\\b' + MON + ')$', 'i').test(end) && !dates(end.slice(-14)).length && new RegExp('^\\s*(?:\\d{1,2}\\b|' + MON + '\\s*\\d)', 'i').test(l) && (/[ ,]/.test(end)) && !(p.first && ind <= p.ind);   // "is due on Wednesday," and then "April 14."
      if (more && /\b(?:quiz|exam|test|homework|hw|set|report|essay|assignment|#)$/i.test(end) && /^\s*#?\d{1,2}\b(?!\/)/.test(l) || /[ ,(](?:quiz|exam|test|homework|hw|set|report|essay|paper|assignment|lab)$/i.test(end) && size >= 40 && /^\s*#?\d{1,2}\s+(?:on|is|due|will|opens?|closes?)\b/.test(l) || more && /^\s*[a-z]/.test(l) && !/[.!?:]$/.test(end)) torn = true;
      var wide = Math.max(size, p.max || 0), D = dates(end), at = D.length ? D[D.length - 1].end : -9, own2 = main(kinds(l.replace(/[.;].*$/, '')));
      if (dl && wide >= (/ final$/i.test(end) ? 30 : 40) && (/\([^()]*$/.test(end) || !p.first && !own2 && (at >= end.length - 6 && /(?:,|,? and|,? &)$/i.test(end) || D.length > 1 && /,$/.test(end) || D.length && /[,;] (?:final|draft|first draft|rough draft|outline|proposal|revision)(?: version)?$/i.test(end)))) torn = true;   // "due Feb 9," and then "Mar 4, Apr 13": one list of days
      if (wide >= 40 && (/^\s*\(/.test(l) || /^\s*(?:on|by|at|in|and|or|to|is|are|will|the|due|of|for|from|it|after|before|with|until)\b/.test(l) && !/[.!?:]$/.test(end) || /[ (](?:quiz|exam|test|midterm|homework|hw|essay|paper|lab|report|assignment|project)$/i.test(end) && /^\s*#?\d{1,2}\b(?![\/\-])/.test(l) || new RegExp('(?:\\b(?:by|on|and|until|before|after|is|to)|,) \\d{1,2}$', 'i').test(end) && new RegExp('^\\s*' + MON, 'i').test(l) && at < end.length - 1)) torn = true;
      if (wide >= 40 && at < end.length - 1 && new RegExp('[ (]' + MON + '\\.?$', 'i').test(end) && /[A-Z][a-z]+\.?$/.test(end) && /^\s*\d{1,2}(?:st|nd|rd|th)?\b(?![\/\-]|\s*\t|  )/.test(l) && !/^\s*\d{1,2}\b(?![\/.\-])/.test(end)) torn = true;   // "February 18 and March" and then "16."
      if (wide >= 40 && at < end.length - 1 && new RegExp('[ (]' + WL + '\\.?,?$', 'i').test(end) && !p.first && new RegExp('^\\s*(?:' + MON + '\\.?\\s*\\d|\\d{1,2}\\s+' + MON + '|\\d{1,2}\\/\\d)', 'i').test(l)) torn = true;
      if (torn || (dl ? !p.first && !dates(end.replace(/^.*[a-z\d)](?:[.!?]\s+(?=[A-Z])|;\s+)/, '')).length && ind >= p.ind && hang && !/,$/.test(end) : hang || long)) { if (p.first && !dl && dates(l).length && !hang && !torn && !(ind > p.ind)) { /* its own line */ } else { p.txt = end + ' ' + l.trim(); p.wrap = true; p.max = Math.max(p.max || 0, size); p.last = l.length; p.cont = ind; if (p.first && dates(l).length) p.loose = false; return; } }
      if (dl && p.first && /\b(?:on|by|until|is|are)$/i.test(end)) p.open = open = true;
    }
    out.push({ txt: tab ? l : l.trim(), tab: tab, gap: gap, ind: ind, first: dl, last: l.length, mon: mon }); gap = false;
  });
  var r = []; out.forEach(function (u) {   // long sentences one by one
    if (u.tab || u.txt.length < 40) { r.push(u); return; } var parts = u.txt.replace(/([.!?])\s+(?=[A-Z"(])/g, function (m, p, i, a) { return /\b(?:Dr|Prof|Mr|Ms|Mrs|St|Ch|Chs|Fig|No|Sec|pp?|vs|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|Mon|Tues?|Wed|Thurs?|Fri|Sat|Sun|a\.m|p\.m|[A-Z])$/.test(a.slice(Math.max(0, i - 8), i)) && !/\bthe Sun$/i.test(a.slice(Math.max(0, i - 8), i)) ? m : p + '\u0002'; }).split('\u0002');
    if (u.first) parts = parts.reduce(function (a, x) { if (a.length && !dates(x).length) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []);   // "2/4 Labor. RR #1 due": all of it is about 2/4
    parts.forEach(function (x, i) { r.push({ txt: x, tab: false, gap: i ? false : u.gap, prose: parts.length > 1, ind: u.ind, first: i ? dated(x) : u.first, wrap: u.wrap, mon: u.mon, open: u.open, part: i }); });
  }); return r;
}
var SOFT = /speech|talk|debate|performance|recital|demonstration|critique/i;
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
  var t = tidy(text); if (o.spoken) t = spoken(t); t = months(aligned(t)); var U = forms(units(t)); t = t.replace(/\u0005/g, ''); var  semY = +sem.first.slice(0, 4), semS = +sem.first.slice(5, 7) < 5 ? 'spring' : +sem.first.slice(5, 7) < 8 ? 'summer' : 'fall', end = sem.finals2 || sem.last;
  var cls = courseIn(t, o.courses); cls.instructor = teacherIn(t); cls.first = cls.last = ''; cls.days = o.days && o.days.length ? o.days.slice() : daysIn(t); cls.meets = meetsIn(t); var course = o.course || cls.course, labCourse = o.lab || /\blab(?:oratory)?\s+syllabus\b/i.test(t.slice(0, 1500));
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
    var r = { course: course, kind: kind, name: nm, date: d ? d.date : '', to: d && d.to || '', time: x.time || '', pts: x.pts === undefined ? null : x.pts, src: shown(x.src), sure: false, why: why, n: k.n || 0, at: seq++, tab: !!x.tab }; if (x.via || via) r.via = x.via || via; if (d && d.open) r.open = d.open; if (d && d.day) r.day = d.day; r.lines = []; cover(d);
    if (d && d.alt) r.alt = d.alt; if (x.week) r.week = x.week; if (x.rep) r.rep = x.rep; if (x.cont) r.cont = true; if (k.weak && kind !== 'reading') r.why.push('kind'); if (d && d.wd > -1) r.wd = d.wd; if (labCourse && kind === 'lab-exam') r.name = r.name.replace(/^Exam\b/, 'Lab exam'); out.rows.push(r); return r;
  }
  // what was shown: every date of every line must be seen somewhere
  var cur = 0, cov = {}, via = '';
  function cover(d, at) { if (at === undefined) at = cur; if (!d) { cov[at] = 1; return; } [d.date, d.to, d.open, d.alt, d.day].forEach(function (k) { if (k) cov[at + '|' + k] = 1; }); }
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
      if (/\b(?:assigned|handed out)\b/i.test(c) && !/\bdue\b/i.test(c) && /^(assignment|project)$/.test(k.kind) && rl !== 'due') return;
      var weak = /^(assignment|project|presentation)$/.test(k.kind) && rl !== 'due' && !k.n && !/\bdue\b/i.test(c) && points(c) === null && x.pts == null && !x.by && !(k.kind === 'presentation' && c.length < 45); if (/\b(?:assigned|handed out|posted|available|introduc\w+|sign[- ]?up|discuss|workshop|work on|start)\b/i.test(c) && !/\bdue\b/i.test(c) && rl !== 'due' && /^(assignment|project|presentation)$/.test(k.kind)) weak = true; if (k.kind === 'presentation' && /\?\s*$/.test(c)) return; if (k.kind === 'presentation' && !k.n && !/\bdue\b/i.test(c) && points(c) === null && x.pts == null && !x.many && SOFT.test(k.txt) && !graded(k.txt)) weak = true; if (k.kind === 'no-class' && /\blabs?\b/i.test(k.txt) && !labCourse && !/\blab\b/i.test(t.split('\n').slice(0, 3).join(' '))) return;   // "No lab this week" does not cancel the class
      var kk = { kind: k.kind, n: k.n, weak: weak }, cont = /\bcontinu|\bcont'?d?\b/i.test(c); if (k.kind !== 'no-class' && /\bnot\b|n't\b|\blate\b/i.test(c.replace(/\b(?:is|are|will be|it is)?\s*not\s+(?:be\s+)?(?:cumulative|comprehensive|optional|open|graded|closed|timed|online)\b/gi, '')) && VERB.test(c)) { return; }
      var d2 = d, w2 = x.why ? x.why.slice() : []; if (d && k.kind !== 'no-class') {   // "Quiz 1 (Wednesday)" in the week of Feb 15
        var bare = c; ds.slice().reverse().forEach(function (z) { bare = bare.slice(0, z.i) + ' ' + bare.slice(z.end); }); var nw = all(new RegExp('\\b(?:mon|tues|wednes|thurs|fri|satur|sun)day\\b', 'i'), bare).map(function (m) { return wdOf(m[0]); }).filter(function (z, i, a) { return a.indexOf(z) === i; });
        if (nw.length === 1 && d.to && plus(d.date, 7) > d.to) { for (var q = d.date; q <= d.to; q = plus(q, 1)) if (wday(q) === nw[0]) { d2 = { date: q, to: '', why: d.why.concat(/\b(?:next|following|before|after|every|each)\b/i.test(bare) ? ['many'] : []), wd: nw[0], day: d.date, from: d.date }; } cover(d); } else if (nw.length && !d.to && nw.indexOf(wday(d.date)) < 0) w2.push('many'); }
      add(kk, nameOf(c, k, ds), d2, { src: x.src, via: x.via, why: w2, time: /^(no-class|reading)$/.test(k.kind) ? '' : time(c) || x.time || '', pts: k.kind === 'no-class' || k.kind === 'reading' ? null : points(c) === null && x.pts !== undefined ? x.pts : points(c), week: x.week, tab: x.tab, cont: cont }); n++;
    }); return n;
  }
  function graded(w) { var z = w.match(SOFT)[0].toLowerCase().slice(0, 5); return U.some(function (u) { return u.txt.toLowerCase().indexOf(z) > -1 && (/\d\s*%|percent|\bpts?\b|points?\b|\bdue\b|\bgraded?\b/i.test(u.txt)); }); }   // "Informative speech" can be a topic. Is a speech something with points here?
  function hotNext(i) { var n = U[i + 1]; return n && !n.gap && !n.tab && !dates(n.txt).length && main(kinds(n.txt)); }
  function hot(s) { return kinds(s).length > 0 || /\bdeadline|last day to\b/i.test(s); }
  function left(src, d, why) { cover(d); out.unused.push({ src: shown(src), date: d ? d.date : '', why: why || '' }); }
  function topic(src, d) {   // a line that names an exam is never only a topic
    var mk = main(kinds(src).filter(function (z) { return !z.neg && !z.side; })); if (mk && /^(?:quiz|lecture-exam|lab-exam|practical|final)$/.test(mk.kind) && !out.rows.some(function (r) { return d && r.date === d.date || shown(r.src) === shown(src); })) { left(src, d); return; }
    cover(d); var x = shown(src), p = out.topics[out.topics.length - 1], b = block && block.src && shown(block.src) + ' | '; if (b && p && d && p.date === d.date && p.src.indexOf(b) === 0 && x.indexOf(b) === 0) { if (p.src.length < 160) p.src += ', ' + x.slice(b.length); return; } out.topics.push({ src: x, date: d ? d.date : '' }); }
  function setts(s) { return dates(s).map(function (d) { return settle(d, ctx); }).filter(Boolean); }
  function weekOf(d) { var k = plus(d.date, -((wday(d.date) + 6) % 7)); return { day: d.date, i: d.i, end: d.end, date: d.wd > -1 ? d.date : k, to: plus(k, 4), why: d.why.filter(function (w) { return w !== 'day'; }), wd: -1 }; }

  // blocks: does the date stand over its names, or under them?
  function dayOnly(u) { if (u.tab) return null; var ds = setts(u.txt); if (ds.length !== 1) return null; var r = (u.txt.slice(0, ds[0].i) + u.txt.slice(ds[0].end)).replace(/\b(?:week|of|class|day|date)\b|\d+(?=\W*$)/gi, '').replace(/[^a-z]/gi, ''); return r.length < 2 ? ds[0] : null; }
  var over = 0, under = 0, grp = []; function layout(q) { return /^x*D[^D]*K/.test(q) && !/^K/.test(q) && !/D$/.test(q) ? 'over' : /^x*K[Kx]*D(?:K[Kx]*D)*$/.test(q) ? 'under' : ''; }
  U.concat([{ gap: true, txt: '' }]).forEach(function (u) {
    if (u.gap && grp.length) {
      var q = grp.map(function (g) { if (g.tab) return 'x'; if (dayOnly(g)) return 'D'; var k = !dates(g.txt).length && g.txt.length < 70 && main(kinds(g.txt)); return k && !/^(reading|due)$/.test(k.kind) ? 'K' : 'x'; }).join(''), w = layout(q);
      if (w === 'over') over++; else if (w === 'under') under++; var f = grp.filter(function (g) { return g.first && !g.tab; }).length, e = grp.filter(function (g) { return !g.tab && !g.first && dates(g.txt).length; }).length; grp.forEach(function (g) { g.lay = w; g.firsts = f > 1 && f > 2 * e; }); grp = [];
    } if (u.txt) grp.push(u);
  });
  var dir = over && over >= 3 * under ? 'over' : under && under >= 3 * over ? 'under' : 'both';   // most of the text decides, and the lines around the date must not say something else

  // "Bone lab    20    Feb 11" in a list where the other lines are quizzes and papers: something is due
  (function () { var run = []; function end() { var k = run.filter(function (x) { return x.k; }).length; if (run.length > 2 && k * 2 >= run.length) run.forEach(function (x) { if (!x.k && !x.u.under) x.u.under = { kind: 'assignment', sure: false }; }); run = []; }
    U.forEach(function (u) { var ds = u.tab || u.first || u.prose ? [] : dates(u.txt); if (u.gap || ds.length !== 1 || ds[0].i < 3 || VERB.test(u.txt) || dates(u.txt)[0] && (dates(u.txt)[0].to || dates(u.txt)[0].t || /^\W*(?:module|unit|week|chapter|part|topic|lecture|lab|session|day|start|first|last)\b/i.test(u.txt)) && !main(kinds(u.txt))) end(), ds = []; if (ds.length === 1 && ds[0].i > 2 && !VERB.test(u.txt)) run.push({ u: u, k: !!main(kinds(u.txt)) }); }); end(); })();

  // a heading such as "Research project" over lines such as "Topic choice: Mar 15"
  U.forEach(function (u, i) {
    if (u.tab || dates(u.txt).length || u.txt.length > 60 || VERB.test(u.txt) || /[.,;]$/.test(u.txt) || points(u.txt) !== null) return; var ht = u.txt.replace(/\([^)]*\)/g, ' '); if (/\d|\bdue\b/i.test(ht)) return; var k = main(kinds(u.txt)); if (!k || /^(no-class|reading|due|final)$/.test(k.kind)) return; var got = [];
    for (var j = i + 1; j < U.length && j < i + 12 && !U[j].tab && !(U[j].gap && j > i + 1); j++) { var ds = dates(U[j].txt); if (!ds.length || (U[j].first && !/s$/i.test(ht.trim()))) break; got.push(U[j]); }
    got.forEach(function (g) { g.under = { kind: /^(assignment|presentation)$/.test(k.kind) ? 'assignment' : k.kind, sure: (g.ind > u.ind || /^[\u2022*-]/.test(g.txt)) && /^(project|assignment|presentation)$/.test(k.kind) }; });
  });

  var month = 0, grid = null, head = null, inTab = false, tabDate = null, tabWeek = 0, block = null, wait = [];
  U.forEach(function (u, ui) {
    cur = ui; via = u.wrap ? 'wrap' : u.mon ? 'month' : ''; var s = u.txt, mo = !u.tab && s.match(new RegExp('^\\W*' + MON + '(?:,?\\s*20\\d\\d)?\\W*$', 'i')); if (mo) month = monOf(mo[1]);
    if (u.tab) { block = null; wait = []; row(u, s, ui); inTab = true; return; }
    if (inTab) { inTab = false; head = null; grid = null; tabDate = null; tabWeek = 0; }
    if (u.fields) { wait = []; block = null; form(u); return; }
    // the first and the last day of class
    var fl = false; s = s.replace(new RegExp('\\b(first day of (?:class(?:es)?|the semester)|class(?:es)? (?:begins?|starts?)|last day of (?:class(?:es)?|the semester)|class(?:es)? ends?)\\b\\s*(?:is|on|:|-)?\\s*(?:on\\s+)?', 'gi'), function (m, w, i, a) { var d = setts(a.slice(i + m.length))[0]; if (d && d.i < 3) { cls[/first|begin|start/i.test(w) ? 'first' : 'last'] = d.date; fl = true; topic(s, d); return m + '\u0004'; } return m; }); if (fl) { s = s.replace(/\u0004/g, ''); if (setts(s).length < 3 && !kinds(s).length) return; }
    if (repeats(s, u)) return;
    var ds = setts(s), ks = kinds(s), real = ks.filter(function (k) { return !k.neg && !k.side; }); if (ks.some(function (z) { return z.neg && z.kind === 'final'; })) out.noFinal = true;
    if (u.gap) { wait = []; if (block && !ds.length) { if (block.row || (block.far && block.d)) block = null; else block.far = true; } }   // an empty line: the next lines are not sure, and after a second one they are not about this day
    if (!ds.length) {
      if (/\b(?:tba|tbd|to be (?:announced|determined|arranged))\b/i.test(s) && real.length) { events(s.replace(/,?\s*(?:date\s+)?\b(?:tba|tbd|to be (?:announced|determined|arranged))\b/i, ''), null, { src: s, why: ['tba'] }); return; }
      var wk = s.match(/^\W*week\s*#?(\d{1,2})\b\W*/i);
      if (wk) { block = { week: +wk[1], n: 0, src: s }; if (s.slice(wk[0].length).trim() && !events(s.slice(wk[0].length), null, { src: s, why: ['week'], week: +wk[1] })) topic(s); return; }
      if (block && block.line && u.ind <= block.ind && VERB.test(s) && /[.!?]$/.test(s)) { note(s, ks); return; }   // a sentence of its own takes no date from the line above
      if (block && block.n < 14 && !(VERB.test(s) && s.length > 60)) {
        block.n++; if (block.d) cover(block.d, block.u); if (/^\(.*\)$/.test(s)) { var lr = out.rows[out.rows.length - 1]; if (lr && lr.pts === null) lr.pts = points(s); return; }
        var b2 = block.d ? s : s, src = block.src + ' | ' + s, proof = block.line ? !block.far && (u.ind > block.ind || (u.firsts && !block.wrapped)) : !block.far && dir === 'over' && u.lay !== 'under', w = block.week ? ['week'] : proof ? [] : ['blank'];
        if (dir === 'under' && !block.week) { wait.push(u); return; }
        if (!events(b2, block.d || null, { src: src, why: w, week: block.week, via: 'over' })) { var q = out.rows[out.rows.length - 1]; if (q && q.src.indexOf(shown(block.src)) === 0 && !q.time && time(s) && s.replace(/[^a-z]/gi, '').length < 12) q.time = time(s); else if (hot(s) || (block.d && !block.line && !block.far && s.length < 50 && dir === 'over' && (block.got || !hotNext(ui)))) left(src, block.d); else topic(src, block.d); } else block.got = true;
        return;
      }
      if (real.length) wait.push(u); note(s, ks); if (ui && U[ui - 1].tab && !u.gap && main(ks) && !/^(due|reading|no-class)$/.test(main(ks).kind) && s.length < 60) left(s, null, 'nodate'); return;
    }
    var only = dayOnly(u);
    if (only) {
      if (/\bweek of\b/i.test(s)) only = weekOf(only); if (dir === 'under') { var W2 = wait.filter(function (x) { return x.txt.length < 90; }).slice(-3); W2.forEach(function (x) { events(x.txt, only, { src: x.txt + ' | ' + s, why: x.lay === 'under' && u.lay === 'under' && !u.gap ? [] : ['blank'], via: 'under' }); }); wait = []; block = null; return; }
      block = { d: only, n: 0, src: s, far: false, u: ui, ind: u.ind }; return;
    }
    wait = []; block = null; var had = out.rows.length; line(s, ds, ks, u); if (u.open) out.rows.slice(had).forEach(function (x) { x.why.push('many'); });
    if (out.rows.length > had && u.first && ds.length === 1 && !u.prose) block = { d: ds[0], n: 0, src: s.slice(ds[0].i, ds[0].end), u: ui, ind: u.ind, line: true, row: true, got: true };   // "Feb 3 Quiz 1", then "   Homework 2" on the next line
  });

  function form(u) {
    var open1 = null, last = null, day = null, tm = '', pt = null; u.fields.forEach(function (x) {
      var ds = setts(x.v), d = ds[0], e = ds[1]; if (d && !d.to && e && ds.length === 2 && /^\W*(?:to|through|until|-)?\W*(?:\d{1,2}(?::\d\d)?\s*(?:[ap]\.?m)?\W*)?(?:to|through|until|-)?\W*$/i.test(x.v.slice(d.end, e.i).replace(/\bat\b/gi, ' ')) && e.date > d.date) d.to = e.date, d.why = d.why.concat(e.why);
      if (/^(?:time|when|date)/.test(x.f) && time(x.v)) tm = time(x.v); if (/^(?:points|worth|value)/.test(x.f)) { var n = x.v.match(/\b(\d{1,4})\b(?!\s*%)/); if (n && pt === null) pt = +n[1]; } if (!d) return;
      if (/^(?:not )?available(?! until)|^not/.test(x.f) || /^(?:opens?|assigned)/.test(x.f)) { open1 = open1 || d; if (d.to && !last) last = { date: d.to, to: '', why: d.why.filter(function (w) { return w !== 'day'; }).concat(d.wd > -1 && wday(d.date) !== d.wd ? ['day'] : []), wd: -1 }; }
      else if (/^(?:due|dead)/.test(x.f)) { day = day || d; if (!tm) tm = time(x.v.slice(d.end)); } else if (/^(?:close|until|available until)/.test(x.f)) { last = d; if (!tm) tm = time(x.v.slice(d.end)); } else if (/^(?:date|when|day)/.test(x.f)) day = day || d;
    });
    var d = day || last || open1, why = [], ks = kinds(u.head), k = main(ks), isDue = u.fields.some(function (x) { return /^(?:due|dead|close|until|available)/.test(x.f); }); if (!d) { left(u.txt, null); return; }
    if (d === open1) { why.push('opens'); if (d.to && !day) d = open1; } else if (open1 && open1.date < d.date) d.open = open1.date; if (d.to && d !== open1) { d.open = d.open || d.date; d.date = d.to; d.to = ''; }
    if (!k || k.kind === 'reading') k = { kind: 'assignment', i: 0, end: 0, txt: '', n: 0, weak: !isDue }; add({ kind: k.kind, n: k.n, weak: !!k.weak }, nameOf(u.head, k, []), d, { src: u.txt, why: why, time: k.kind === 'no-class' ? '' : tm, pts: pt === null ? points(u.head) : pt, via: 'field' }); if (day && last && last.date !== day.date) left(u.txt, last); cover();
  }

  // a quiz that opens and closes: the last day counts, the first one is told
  function windows(s, ds, real) {
    var W = real.filter(function (z) { return /^(quiz|lecture-exam|lab-exam|practical|final|assignment|project)$/.test(z.kind); }).length, word = /\b(?:opens?|available|window|closes?|unlocks?|between|open)\b/i.test(s); if (!W) return ds; var out2 = [];
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i], nx = ds[i + 1], p = s.slice(i ? ds[i - 1].end : 0, d.i), mid = nx ? s.slice(d.end, nx.i) : '';
      if (d.to && word) { d.open = d.date; d.date = d.to; d.to = ''; d.why = d.why.filter(function (w) { return w !== 'day'; }); if (d.wd > -1 && wday(d.open) !== d.wd) d.why.push('day'); d.wd = -1; out2.push(d); continue; }
      var op = /\b(?:opens?|open|available|unlocks?|starts?|begins?|released?|assigned|posted|handed out|given(?: out)?|out|from|between)\b\W*(?:(?:on|from|at)\b\W*)?$/i.test(p);
      if (nx && !kinds(mid).some(function (k) { return k.kind !== 'due' && !k.side; }) && (op || (word && /^\s*(?:-|to|through|until|and)\s*$/i.test(mid))) && nx.date > d.date) { nx.open = d.date; continue; }
      if (op && /\b(?:opens?|open|available|unlocks?|released?|posted|assigned|handed out|out)\b\W*(?:(?:on|from|at)\b\W*)?$/i.test(p)) d.why.push('opens'); out2.push(d);
    } return out2;
  }

  // a line or a sentence with one or more dates. Which date belongs to which thing?
  function line(s, ds, ks, u) {
    var real = ks.filter(function (k) { return !k.neg && !k.side; }), prose = VERB.test(s) && s.length > 45, full = s, t0 = '';
    if (/\bweek of\b/i.test(s) && ds.length === 1 && !ds[0].to) ds = [weekOf(ds[0])];
    if (!real.length && u.under && !/\b(?:last day to|drop|withdraw)\b/i.test(s) && ds.length > 0) { var at0 = 0, any = 0; ds.forEach(function (d0, q0) {
      var nm = (ds.length === 1 ? s.slice(0, d0.i) + ' ' + s.slice(d0.end) : s.slice(at0, d0.i)).replace(/\([^)]*\)/g, ' ').replace(/\bby\b.*$|\d+\s*(?:pts|points).*$/i, '').replace(/\s{2,}\d+\s*$/, '').replace(/\s+/g, ' ').replace(/^[\W_]+|[\W_]+$/g, ''), ex = !/^(project|assignment)$/.test(u.under.kind);
      if (nm.replace(/[^a-z\d]/gi, '').length > (ex ? 0 : 2)) { add({ kind: u.under.kind, n: ex ? numIn(nm) : 0, weak: !u.under.sure }, ex ? NAMES[u.under.kind] + ' ' + nm : sentence(nm.slice(0, 60)), d0, { src: s, time: ds.length === 1 ? time(s) : '', pts: ds.length === 1 ? points(s) : null }); any++; } else if (ds.length > 1) left(s, d0); at0 = d0.end; });
      if (any) return;
    }
    if (!real.length && cur && !U[cur].gap) { var pk = kinds(U[cur - 1].txt).filter(function (k) { return !k.neg && /^(?:exams|midterms|tests|quizzes|papers|essays|projects|presentations|speeches)$/i.test(k.txt.trim()); })[0], got = 0; if (pk) { ds.forEach(function (d, i) { var m = s.slice(i ? ds[i - 1].end : 0, d.i).match(/\b(first|second|third|fourth|fifth|last)\b(?!\s+(?:day|week|class))/i); if (!m) return; var no = numOf(m[1]); add({ kind: pk.kind, n: no, weak: true }, NAMES[pk.kind] + ' ' + (no || m[1].toLowerCase()), d, { src: U[cur - 1].txt + ' ' + s, time: '', pts: null }); got++; }); if (got) { ds.forEach(function (d) { if (!cov[cur + '|' + d.date]) left(s, d); }); return; } } }
    if (!real.length) {
      if (ks.length || /\b(?:deadline|last day to|drop|withdraw|bring|meet|visit|opens?|closes?|finals? week)\b/i.test(s)) left(s, ds[0]); else { topic(s, ds[0]); if (ds.length > 1 && out.topics.length) out.topics[out.topics.length - 1].dates = ds.map(function (d) { return d.date; }); if (ds.length === 1 && s.slice(0, ds[0].i).replace(/[^a-z]/gi, '').length < 2 && !prose) block = { d: ds[0], n: 0, src: s.slice(ds[0].i, ds[0].end), far: false, u: cur, ind: u.ind, line: true, wrapped: u.wrap }; }
      ds.forEach(function (d) { cover(d); }); return;
    }
    var co = s.lastIndexOf(':', ds[0].i); if (co > 20 && real.some(function (z) { return z.i > co && z.i < ds[0].i; })) { t0 = time(s.slice(0, co)); s = s.slice(co + 1); ds.forEach(function (d) { d.i -= co + 1; d.end -= co + 1; }); real = kinds(s).filter(function (k) { return !k.neg && !k.side; }); if (!real.length) { var hk = main(kinds(full.slice(0, co))) , p0 = 0; if (hk && ds.length > 1 && !/^(no-class|reading)$/.test(hk.kind)) ds.forEach(function (d) { var nm = s.slice(p0, d.i).replace(/^[\W_]+|[\W_]+$/g, ''); p0 = d.end; if (nm.length > 1 && nm.length < 60) add({ kind: hk.kind, n: numIn(nm), weak: false }, /^(quiz|lecture-exam|lab-exam|practical)$/.test(hk.kind) ? NAMES[hk.kind] + ' ' + nm : sentence(nm), d, { src: full, time: t0 }); else left(full, d); }); else ds.forEach(function (d) { left(full, d); }); return; } }
    if (field(s)) ds.forEach(function (d) { d.why.push('kind'); });   // "Due: Feb 3", but of what?
    ds = windows(s, ds, real); var doubt = /\b(?:moved|rescheduled|postponed|originally|instead of|tentative(?:ly)?|changed (?:to|from))\b/i.test(s); ds.forEach(function (d) { if (doubt || /^\s*\)?\s*\?/.test(s.slice(d.end))) d.why.push('many'); });   // "May 10?"
    var G = []; ds.forEach(function (d) { var g = G[G.length - 1]; if (g && /^\s*(?:,|;|&|\/|\+|and\b|or\b)?\s*(?:and\b|&|or\b)?\s*(?:on\s+)?$/i.test(s.slice(g.end, d.i)) && !d.open) { g.l.push(d); g.end = d.end; } else G.push({ l: [d], i: d.i, end: d.end, why: [] }); });   // "3/23, 3/25" is one group
    function inside(a, b) { return real.filter(function (z) { return z.i >= a && z.i < b; }); } function things(a, b) { var l = inside(a, b), m = l.filter(function (z) { return z.kind !== 'due'; }); return m.length ? m : l; }
    var nameFirst = things(0, G[0].i).length > 0, tail = s.length, more = null; G[0].a = nameFirst ? 0 : G[0].i;
    function split(a, k) { var mid = s.slice(a, k.i), c = Math.max(mid.lastIndexOf(','), mid.lastIndexOf(';'), mid.lastIndexOf('.'), mid.search(/\band\b[^,;]*$/)); return a + (c > -1 ? c : 0); }
    for (var j = 0; j < G.length; j++) {
      var L = G[j], N1 = G[j + 1], e = N1 ? N1.i : s.length, t = things(L.end, e), mid = s.slice(L.end, e);
      if (!N1) { L.b = s.length; if (nameFirst && t.length && t[0].kind !== 'due' && j === G.length - 1 && !(s.slice(0, t[0].i).split('(').length > s.slice(0, t[0].i).split(')').length)) { var c1 = split(L.end, t[0]); if (/^\s*(?:,|;|and\b)/i.test(s.slice(c1))) { L.b = c1; more = { a: c1, b: s.length, l: L.l, i: L.i, end: L.end, why: ['many'] }; } else if (things(L.a, L.i).length) L.why.push('many'); } break; }
      if (!t.length) { L.b = L.end + (mid.match(/^[^,;]*/) || [''])[0].length; N1.a = L.b; continue; }
      if (nameFirst) { L.b = split(L.end, t[0]); N1.a = L.b; continue; }
      var after = things(N1.end, G[j + 2] ? G[j + 2].i : s.length).filter(function (z) { return z.kind !== 'due'; }), bind = /(?:\bdue|\bby|\bon|\bis|\bare|\bcloses?|\buntil|\bdeadline|:|\()\s*(?:(?:on|by|is)\s*)?$/i.test(mid) && !/(?:,|;|\band|\.)\s*(?:(?:on|by)\s*)?$/i.test(mid);
      if (bind && !after.length) { L.b = split(L.end, t[0]); if (L.b < L.end) L.b = L.end; N1.a = L.b; if (!things(L.a, L.b).length) L.bare = true; } else { L.b = N1.i; N1.a = N1.i; if (bind || !after.length) { L.why.push('many'); N1.why.push('many'); } }
    }
    if (more) G.push(more);
    var lastK = null; G.forEach(function (g) {
      var seg = s.slice(g.a, g.b), sk = inside(g.a, g.b), n = g.l.length;
      var one = n > 1 && sk.length && !many(main(kinds(seg)) || sk[0]) ? g.l.filter(function (d) { return all(new RegExp('\\b' + WD, 'i'), seg.slice(g.end - g.a)).some(function (m) { return wdOf(m[0]) === wday(d.date); }); }) : [], cid = one.length === 1 || n < 2 || !sk.length || many(main(kinds(seg)) || sk[0]) ? '' : 'g' + seq;
      g.l.forEach(function (d) {
        if (one.length === 1 && d !== one[0]) { cover(d); return; }   // "Feb 2, 4: ... Quiz on Thursday"
        var why = g.why.slice(); if (g.bare) { topic(full, d); return; }
        if (n < 2 && /\b(?:assigned|handed out|posted|released|given out|out)\b\W*(?:on\b\W*)?$/i.test(s.slice(g.a, d.i)) && sk.every(function (z) { return /^(assignment|project|due)$/.test(z.kind); })) { left(full, d); return; }
        if (/\b(?:after|since|not)\s+(?:on\s+)?$/i.test(s.slice(0, g.i)) || /\blast day to\b/i.test(seg)) { left(full, d); return; }
        if (!sk.length) { var own2 = s.slice(g.a, g.b); g.l.forEach(function (z) { own2 = own2.replace(s.slice(z.i, z.end), ' '); }); var again = /\b(?:revis\w*|rewrit\w*|resubmi\w*|final|version|draft|second|corrected)\b/i.test(own2) ? own2.replace(/^[\W_]+|[\W_]+$/g, '').trim() : ''; own2 = own2.replace(/\([^)]*\)/g, ' ').replace(/\b(?:and|then|also|the|on|at|in|class|noon|[ap]\.?m)\b/gi, '').replace(/[^a-z]/gi, ''); if (lastK && (own2.length < 12 || again)) { var r0 = add({ kind: lastK.k.kind, n: 0, weak: false }, again ? lastK.name0 + ', ' + again.slice(0, 40) : lastK.name, d, { src: full, why: many(lastK.k) && !why.length && own2.length < 4 ? [] : ['many'], time: time(seg) || '', pts: null }); r0.cont = true; } else left(full, d); return; }
        if (prose && sk.filter(function (z) { return z.kind !== 'due'; }).length > 1 && chunks(seg).length > 1) why.push('many'); var mk = main(kinds(seg)) || sk[0]; if (n > 1 && !many(mk)) why.push('many');
        var at = out.rows.length; if (!events(seg, d, { many: n > 1, src: full, why: why, time: chunks(seg).length === 1 && time(seg) || t0 })) { left(full, d); return; }
        out.rows.slice(at).forEach(function (r) { if (/quizzes$/i.test(r.name)) r.name = r.name.replace(/quizzes$/i, function (q) { return q.charAt(0) === 'Q' ? 'Quiz' : 'quiz'; }); if (n > 1) r.cont = true; if (cid) r.clash = cid + r.kind + r.n; if (prose) r.prose = true; }); var r = out.rows[at]; if (d === g.l[g.l.length - 1]) lastK = { k: mk, seg: seg, name0: r.name, name: mk.kind === 'presentation' ? r.name : r.name.replace(/([^s])s$/i, '$1') };
      });
    });
  }
  function many(k) { return /^(no-class|presentation)$/.test(k.kind) || !k.n && /s$/i.test(k.txt.replace(/\W*\d*$/, '')); }

  // a month as a picture: seven weekdays on top, a number in every box
  function box(c, raw) {
    if (!head || head.r.filter(function (h) { return /^wd\d/.test(h); }).length < 2 || !month) return false; var any = false;
    c.forEach(function (x, i) {
      var m = x.match(/^(\d{1,2})(?!\d|[:/%])(?:st|nd|rd|th)?[\s\v]*([\s\S]*)$/); if (!m || !/^wd\d/.test(head.r[i] || '')) return; any = true; if (!m[2].trim()) return;
      var w = +head.r[i].slice(2), k = iso(ctx.year, month, +m[1]), why = []; if (!k || wday(k) !== w) { var o2 = [iso(ctx.year, month - 1 || 1, +m[1]), iso(ctx.year, Math.min(12, month + 1), +m[1])].filter(function (z) { return z && wday(z) === w; }); if (o2.length === 1) k = o2[0]; else why.push('day'); } if (!k) return left(m[2], null);
      var src = MONS[+k.slice(5, 7) - 1].replace(/^./, function (z) { return z.toUpperCase(); }) + ' ' + m[1] + ': ' + m[2]; if (!events(m[2], { date: k, to: '', why: why, wd: -1 }, { src: src, why: [], tab: true, via: 'box' })) { if (hot(m[2])) left(src, { date: k }); else topic(src, { date: k }); }
    }); return any;
  }

  // a week in columns: a row of days, and under it a row with what happens. Joined by column
  function calendar(c, u, ui) {
    var H = head ? head.r : [], wdn = H.filter(function (h) { return /^wd\d/.test(h); }).length, col = c.map(function (x) { var z = setts(x); return z.length === 1 && !z[0].to && z[0].i < 3 ? z[0] : null; }), n = col.filter(Boolean).length;
    if (!n && wdn > 2 && month && c.filter(function (x, i) { return x && /^wd/.test(H[i] || ''); }).length > 1 && c.every(function (x, i) { return !x || /^\d{1,2}$/.test(x); })) {   // only the numbers of a month
      col = c.map(function (x, i) { if (!x || !/^wd\d/.test(H[i] || '')) return null; var w = +H[i].slice(2), k = [0, -1, 1].map(function (q) { return iso(ctx.year, month + q, +x); }).filter(function (z) { return z && wday(z) === w; })[0]; return k ? { date: k, to: '', why: [], wd: -1 } : null; }); n = col.filter(Boolean).length; if (n < 2) return false; grid = { d: col, len: c.length, u: ui, name: c.map(function (x, i) { return col[i] ? MONS[+col[i].date.slice(5, 7) - 1].replace(/^./, function (z) { return z.toUpperCase(); }) + ' ' + x : ''; }) }; return true;
    }
    var rest = c.filter(function (x, i) { return x && !col[i]; }), plain = rest.every(function (x) { return /^(?:(?:week|wk\.?)?\s*#?\s*\d{0,2}|dates?|days?|when)$/i.test(x); }), roles = H.some(function (h) { return /^(open|by|date|due|exam)$/.test(h); });
    if (n > 1 && plain && !roles) {
      var bare = c.map(function (x, i) { return col[i] && !(x.slice(0, col[i].i) + x.slice(col[i].end)).replace(/\W/g, '') && x; }), some = bare.filter(Boolean).length, nx = U[ui + 1], under1 = nx && nx.tab && !nx.txt.split('\t').some(function (x) { return setts(x).length === 1 && dayOnly({ txt: x.trim() }); });
      if (n > 2 || wdn > 1 || some < n || under1) {
        var l = col.filter(Boolean), up = l.every(function (d, i) { return !i || d.date > l[i - 1].date; }); col.forEach(function (d, i) { if (!d) return; if (!up) d.why.push('many'); if (/^wd\d/.test(H[i] || '') && d.wd < 0 && wday(d.date) !== +H[i].slice(2)) d.why.push('day'); });
        c.forEach(function (x, i) { var d = col[i]; if (!d || bare[i]) return; var ks = kinds(x); var o1 = out.rows.length; if (d.why.length) { if (!events(x, d, { src: x, why: [], tab: true })) (hot(x) ? left : topic)(x, d); } else if (ks.length) line(x.replace(/\v/g, ' '), setts(x.replace(/\v/g, ' ')), kinds(x.replace(/\v/g, ' ')), { ind: 0 }); else topic(x, d); out.rows.slice(o1).forEach(function (r) { r.tab = true; }); });
        block = null; grid = { d: col, len: c.length, u: ui, name: c.map(function (x, i) { return col[i] ? x.slice(col[i].i, col[i].end) : ''; }) }; return true;
      }
    }
    if (!grid) return false; if (c.some(function (x, i) { var z = setts(x); return z.length && !kinds(x).length; }) || c.some(function (x) { return /^week\s*\d/i.test(x); })) { grid = null; return false; }
    var off = grid.len - c.length, lr = !grid.d[0] && !off ? role(c[0]) : ''; if (off < 0) { grid = null; return false; }
    c.forEach(function (x, i) {
      if (!x) return; var d = grid.d[i + off]; if (setts(x).length) { line(x, setts(x), kinds(x), { ind: 0 }); return; } if (!d) { if (!lr && main(kinds(x)) && !/^(due|reading)$/.test(main(kinds(x)).kind)) left(x, null); return; }
      var src = grid.name[i + off] + ': ' + x, g2 = { date: d.date, to: '', why: d.why, wd: d.wd }; cover(d, grid.u); if (!events(x, g2, { src: src, why: off ? ['blank'] : [], tab: true, via: 'grid', role: /^(due|exam|read|out)$/.test(lr) ? lr : '' })) { if (hot(x)) left(src, d); else topic(src, d); }
    }); return true;
  }

  function row(u, raw, ui) {   // one row of a table
    var c = raw.split('\t').map(function (x) { return x.trim(); }), rl = c.map(role), hd = c.filter(function (x, i) { return rl[i]; }).length;
    if (hd >= 2 && !(grid && !rl.some(function (z) { return /^(date|week|weekof|wd\d)$/.test(z); })) && rl[c.findIndex(Boolean)] && !/\d|\btb[ad]\b/i.test(raw) && !c.some(function (x) { return dates(x).length; }) && !kinds(raw).some(function (k) { return k.kind === 'no-class'; }) && c.every(function (x) { return x.length < 46; }) && hd * 2 >= c.filter(Boolean).length) { head = { r: rl, t: c }; grid = null; tabDate = null; tabWeek = 0; return; }
    c.forEach(function (x, i) { if (x && !/^wd/.test(head && head.r[i] || '') && new RegExp('^' + MON + '$', 'i').test(x)) month = monOf(x); });
    if (calendar(c, u, ui)) return; if (box(c, raw)) return;
    var H = head ? head.r : [], at = -1, d = null, why = [], week = 0;
    c.forEach(function (x, i) { if (at > -1 || !x) return; var ds = setts(x); if (!ds.length) return; var rest = (x.slice(0, ds[0].i) + x.slice(ds[ds.length - 1].end)).replace(/\d\s*[ap]\.?m\b/gi, '').replace(/\bto\b/gi, ''); if (/^(date|weekof|week)$/.test(H[i] || '') || rest.replace(new RegExp(WD, 'gi'), '').replace(/\bweek\b|\bof\b/gi, '').replace(/[^a-z]/gi, '').length < 2) { at = i; d = ds; } });
    // two columns with a date: the last day counts, not the day it opens
    var dc = c.map(function (x, i) { var z = setts(x); return z.length === 1 && x.replace(/[^a-z]/gi, '').length < 24 && !kinds(x).length ? { i: i, d: z[0], r: H[i] || '' } : null; }).filter(Boolean);
    if (dc.length > 1) { var by = dc.filter(function (x) { return x.r === 'by'; }), no = dc.filter(function (x) { return x.r !== 'open' && !/^due$/.test(x.r); }); if (!by.length) by = dc.filter(function (x) { return x.r === 'due'; }); var one = by.length === 1 ? by[0] : no.length === 1 ? no[0] : null; if (one) { at = one.i; d = setts(c[at]); var o3 = dc.filter(function (x) { return x !== one && (x.r === 'open' || by.length) && d[0] && x.d.date < d[0].date; })[0]; if (o3) d[0].open = o3.d.date; dc.forEach(function (x) { if (x !== one) cover(x.d); }); } else { why.push('many'); at = dc[dc.length - 1].i; d = setts(c[at]); } }
    else if (dc.length && dc[0].r === 'open') why.push('opens');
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
      var w = why.slice(); if (!dd && week) w.push('week'); via = /^wd\d/.test(hr) && days ? 'grid' : ''; var k0 = main(kinds(x)), nc = k0 && k0.kind === 'no-class';
      if (dd && dd.length > 1 && !nc) { dd = [{ date: dd[0].date, to: dd[dd.length - 1].date, why: dd[0].why, wd: -1 }]; }
      (dd || [null]).forEach(function (z) { var m = events(x, z, { src: src, why: w, role: cols && hr !== 'due' ? '' : hr, head: head && head.t[i], week: z ? 0 : week, tab: true, time: tm, pts: pt, by: /^(by|due)$/.test(H[at] || '') }); n += m; if (!m && cols && hot(x)) left(src, z); });
      seen = true;
    });
    if (!n && days && (seen || c.length > 1)) { if (c.some(function (x, i) { return !used[i] && (kinds(x).some(function (k) { return !k.neg && !k.side; }) || /\bdue\b|deadline/i.test(x)); })) left(src, days[0]); else if (!worth(c, used, src, days, why)) topic(src, days[0]); }
    else if (!n && week && hot(raw) && !/nothing due/i.test(raw)) left(src, null);
  }

  // "Source analysis | 15% | April 7": a row with a day and a share of the grade is a question, not only a topic
  function worth(c, used, src, days, why) {
    if (days.length !== 1 || days[0].to || !c.some(function (x) { var m = x.match(/^\W{0,2}(\d{1,3}(?:\.\d+)?)\s*(?:%|percent\b)(?:\s*of (?:the |your )?(?:final |course )?grade)?\W*$/i); return m && +m[1] > 0 && +m[1] <= 100; })) return false;
    var nm = c.filter(function (x, i) { return !used[i] && !/^\W{0,2}\d+(?:\.\d+)?\s*(?:%|percent)/i.test(x) && x.replace(/[^a-z]/gi, '').length > 2; })[0]; if (!nm || /^\W*(?:total|participation|attendance)\b/i.test(nm)) return false;
    add({ kind: 'assignment', n: 0, weak: true }, sentence(nm.replace(/\s+/g, ' ').slice(0, 60).trim()), days[0], { src: src, why: why.slice(), tab: true }); return true;
  }

  function repeats(s, u) {   // "a quiz every Friday"
    var m = s.match(new RegExp('\\b(?:every|each)\\s+(?:week\\s+(?:on\\s+)?)?(' + WD + ')(?:\\s*(?:,|and|&)\\s*(' + WD + '))?', 'i')) || s.match(/\b(?:on\s+|due\s+)?((?:mon|tues|wednes|thurs|fri|satur|sun)days)\b(?:\s*(?:and|&)\s*((?:mon|tues|wednes|thurs|fri|satur|sun)days))?/i); if (!m) return false;
    var ks = kinds(s), k = main(ks); if (!k || k.kind === 'reading' || k.kind === 'no-class' || /\boffice|\bhours\b|\bother\b/i.test(s) || ks.some(function (z) { return z.neg; })) return false;
    if (setts(s).length > 2) return false; var ds = setts(s), from = cls.first || sem.first, to = cls.last || sem.last; ds.forEach(function (d) { var p = s.slice(Math.max(0, d.i - 24), d.i); if (/\b(?:start\w*|begin\w*|from|first)\b[^,;]*$/i.test(p)) from = d.date; else if (/\b(?:end\w*|until|through|to|last|and)\b[^,;]*$/i.test(p)) to = d.date; });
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
    if (inClass.test(r.kind) && !r.open && r.date && !r.why.length && cls.days.length) { if (cls.days.indexOf(wday(r.date)) < 0) bad++; else good++; }
  });
  if (!out.old && !o.yearOk && !(term && term.y === semY && term.s === semS) && bad > 2 && bad > good * 2) out.old = { year: 0, season: '', how: 'classday' };
  R.forEach(function (r) {
    function no(w) { if (r.why.indexOf(w) < 0) r.why.push(w); } if (out.old) no('old'); if (out.askYear) no('year'); var k = r.date || r.from;
    if (k && (k < plus(sem.first, -7) || k > end)) no('out'); if (!r.date) return; var w = wday(r.date), said = r.wd > -1;
    if (r.kind !== 'no-class' && isOff(r.date)) no('break'); if (!said && /^(quiz|lecture-exam|lab-exam|practical|final|presentation)$/.test(r.kind) && (w === 0 || w === 6) && r.time < '21' && !r.open) no('weekend'); if (inClass.test(r.kind) && !r.open && cls.days.length && cls.days.indexOf(w) < 0) no('classday');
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
    if (r.kind === 'reading' && day(r)) { var o1 = keep.filter(function (x) { return x.kind === 'reading' && day(x) === day(r) && !x.rep; })[0]; if (o1) { o1.lines.push(r.src); if (words(o1).indexOf(norm(r.name.replace(/^Read /, ''))) < 0) o1.name = (o1.name + '; ' + r.name.replace(/^Read /, '')).slice(0, 120); return; } }
    var x = keep.filter(function (y) { return (day(y) === day(r) || (r.kind === 'no-class' && y.kind === 'no-class' && y.date && r.date)) && same(y, r); })[0];
    if (!x) { keep.push(r); return; } x.lines.push(r.src); if (r.open && !x.open) x.open = r.open; if (r.kind === 'no-class') { if (r.date < x.date) x.date = r.date; if ((r.to || r.date) > (x.to || x.date)) x.to = r.to || r.date; if (x.name === 'No class') x.name = r.name; return; }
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
  // the second net: every date of every line is seen, in one place
  U.forEach(function (u, i) { cur = i; if (cov[i]) return; setts(u.txt).forEach(function (d) { if (!cov[i + '|' + d.date]) { block = null; if (kinds(u.txt).some(function (k) { return !k.neg && !k.side && k.kind !== 'reading'; }) && !dayOnly(u)) left(u.txt, d, 'missed'); else topic(u.txt, d); } }); });
  function seen(x, l) { return l.some(function (r) { return (r.src === x.src || (r.lines && r.lines.indexOf(x.src) > -1)) && (!x.date || r.date === x.date || r.from === x.date || r.to === x.date || r.open === x.date); }); }
  out.unused = out.unused.filter(function (x) { return !seen(x, keep); }); out.topics = out.topics.filter(function (x) { return !seen(x, keep) && !seen(x, out.unused); });
  var su = {}; out.unused = out.unused.filter(function (x) { var k = x.src + '|' + x.date; if (su[k]) return false; su[k] = 1; return true; });
  out.empty = !keep.length && !out.unused.length && !out.topics.length;
  return out;
}
// the same exam has the same key in two versions of a syllabus
function keyOf(r) { return r.kind + ':' + (r.n && /^(quiz|lecture-exam|lab-exam|practical)$/.test(r.kind) ? (r.kind === 'quiz' ? norm(r.name.replace(/\d+/g, '')) : '') + '#' + r.n : r.kind === 'final' ? '' : norm(r.name)); }
function numIn(s) { var m = String(s).match(new RegExp('\\b(\\d{1,2}|' + ORDW.slice(0, 6).join('|') + ')\\b', 'i')); return m ? numOf(m[1]) : 0; }

var api = { parse: parse, dates: dates, settle: settle, kinds: kinds, keyOf: keyOf, numIn: numIn, norm: norm, NAMES: NAMES, plus: plus, wday: wday, shown: shown, chunks: chunks, daysIn: daysIn };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SyllabusParse = api;
})(typeof window === 'undefined' ? this : window);

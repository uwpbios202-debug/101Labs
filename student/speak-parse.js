/* Speak my week: plain words in, a schedule out. No screen code here, so node can test it (.claude-tools/test-speak-parse.mjs).
 * Speech comes without periods or commas, so the text is cut by what it says: names (N), days (D), times (T), dates (DATE).
 *   "chem 102 monday wednesday 10 to 10:50 and I work friday 4 to 9" = N D T N D T = two things.
 * SpeakParse.parse(text, {sem, today, courses, have}) gives {items, lab, set, meals, own, ex, drop, no, unused}. no = hours without study: {days, start, end}, '' = from waking up, or until bed
 * SpeakParse.apply(plan, result, id) puts it in a plan {set, items, own, ex}
 * Not every week: on(item, day) says if it comes that day; planner.js uses it too.
 * The course list is student/courses.json (UWP catalog, made by .claude-tools/make-courses.py).
 */
(function (root) {
'use strict';
var DAYNUM = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
var DAY = '(?:mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|mon|tues?|weds?|thu(?:rs?)?|fri|sat|sun)(?:\'s)?';
var MONTHS = 'january february march april may june july august september october november december'.split(' ');
var MONTH = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)';
var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
var MINW = { 'oh five': '05', 'fifteen': 15, 'twenty five': 25, 'twenty': 20, 'thirty': 30, 'forty five': 45, 'forty': 40, 'fifty five': 55, 'fifty': 50, 'ten': 10 };
var ORD = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' ');
var FILL = {}; ("i i'm im i've ive i'll have has had got gotta a an the my our is are was be been am at on from to and also then plus every each week weeks weekly with for go goes going get take takes taking in of it it's its that that's there there's um uh er hmm so ok okay well like just usually normally always until till by around about meets meet meeting_ starts start starting ends end ending begins runs which this these those semester spring fall do does play plays playing called named now only between but or because year new moved changed switched instead hello hi hey yeah yes please add put me need want will would can plan schedule calendar regular he she they we you your not any both same day days time times o'clock next").split(' ').forEach(function (w) { FILL[w] = 1; });
var NOTSUBJ = {}; 'at from to until till by around room between and through before after is on in for of the my a exam test quiz section lab than about about like or with class course are was maybe'.split(' ').forEach(function (w) { NOTSUBJ[w] = 1; });
var WORDSUBJ = /\b(math|mathematics|algebra|calculus|statistics|stats|english|composition|spanish|french|german|history|physics|geology|geography|philosophy|economics|accounting|marketing|business|nursing|anatomy|physiology|genetics|microbiology|organic chemistry|art|theatre|theater|music|communications?|political science|criminal justice|computer science|kinesiology|sociology|anthropology)\b/;
var CORR = /^(?:no wait|no sorry|oh wait|wait no|wait|sorry|i mean|i meant|actually|scratch that|correction|make that|no)\b/;

var NTH = '(first|1st|second|2nd|third|3rd|fourth|4th|last)';
function nthOf(w) { return { first: 1, '1st': 1, second: 2, '2nd': 2, third: 3, '3rd': 3, fourth: 4, '4th': 4, last: -1 }[w]; }
function two(n) { return ('0' + n).slice(-2); }
function hhmm(m) { m = ((m % 1440) + 1440) % 1440; return two(Math.floor(m / 60)) + ':' + two(m % 60); }
function mins(t) { var a = String(t).split(':'); return a[0] * 60 + +a[1]; }
function iso(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function norm(s) { return String(s).toLowerCase().replace(/\blecture\b/g, '').replace(/[^a-z0-9]+/g, ''); }
function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(function (x, y) { return (x + 6) % 7 - (y + 6) % 7; }); }
function sentence(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---- numbers and times, written one way ----
function clean(text) {
  var hours = Object.keys(NUM).join('|'), minw = Object.keys(MINW).join('|');
  return (' ' + String(text).toLowerCase() + ' ').replace(/[’‘]/g, "'").replace(/[–—]/g, '-').replace(/\n+/g, ' . ')
    .replace(/\b([ap])\.?\s?m\b\.?/g, function (m, a, i, all) { return a === 'a' && /\bi\s$/.test(all.slice(0, i)) ? m : a + 'm'; })
    .replace(/(\d)\.(\d\d)\b/g, '$1:$2').replace(/(\d)([ap]m)/g, '$1 $2').replace(/\bo'? ?clock\b/g, ' ').replace(/\b(?:in |at )?(?:room|section) [a-z]?\d+[a-z]?\b/g, ' ')
    .replace(/\b(?:12 )?(?:noon|midday)\b/g, '12:00 pm').replace(/\b(?:12 )?midnight\b/g, '12:00 am')
    .replace(/\btwenty[ -](first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)\b/g, function (m, w) { return 21 + ORD.indexOf(w) + 'th'; }).replace(/\bthirty[ -]first\b/g, '31st').replace(/\bthirtieth\b/g, '30th')
    .replace(new RegExp('\\b' + MONTH + ' (' + ORD.join('|') + ')\\b', 'g'), function (m, a, w) { return a + ' ' + (ORD.indexOf(w) + 1); })
    .replace(/\b(\w+) (one|two|three|four) (?:oh|o|zero|hundred(?: and)?) (one|two|three|four|five|six|seven|eight|nine)\b/g, function (m, w, a, b) { return /^(at|from|to|until|till|and|by)$/.test(w) ? m : w + ' ' + NUM[a] + '0' + NUM[b]; })
    .replace(/\b([1-4]) (\d) (\d)\b/g, '$1$2$3')
    .replace(new RegExp('\\b(' + hours + ')[ -](' + minw + ')\\b', 'g'), function (m, h, x) { return NUM[h] + ':' + MINW[x]; })
    .replace(new RegExp('\\b(at|from|to|until|till|by|around|between|and) (' + hours + ')(?= (?:to|until|till|and|am|pm|on|every|in the|at night)\\b| *[.,;]| $| ' + DAY + ')', 'g'), function (m, p, h) { return p + ' ' + NUM[h]; })
    .replace(new RegExp('\\b(' + hours + ')(?= (?:am|pm|to|until|till)\\b)', 'g'), function (m, h) { return NUM[h]; })
    .replace(new RegExp('\\b(\\d{1,2}(?::\\d\\d)?(?: [ap]m)? (?:to|until|till)) (' + hours + ')\\b', 'g'), function (m, p, h) { return p + ' ' + NUM[h]; })
    .replace(/\b(?:highest|bias|biased|buyers|buyer's|by us|bayou's?|biles|pious|bio's|bayous|violence|vios|bios's|bi os) (?=\d{3}\b|labs?\b)/g, 'bios ').replace(/\b(\d{3}) (?:lab's|labs|lives|laps?|lapse|love|loves|live) (?=in |on |is |at |from |mon|tue|wed|thu|fri|sat|sun)/g, '$1 lab ')   // what the speech service writes for "BIOS 101 lab"
    .replace(/\bhalf past (\d+)/g, '$1:30').replace(/\bquarter (?:past|after) (\d+)/g, '$1:15').replace(/\bquarter (?:to|till|of) (\d+)/g, function (m, h) { return (h - 1 || 12) + ':45'; })
    .replace(/\b([a-z]{2,5})-?(\d{3})\b/g, '$1 $2').replace(/\bwork-?out(s?)\b/g, 'workout$1').replace(/\s+/g, ' ');
}

// ---- things that do not come every week: every = 2, 3 or 4 weeks, counted from the date `from`; nth = [1, 3] = the first and third of the month, -1 = the last ----
function dt(k) { var a = k.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
function monday(k) { var d = dt(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
function on(it, k) {   // does it come on this day? (the day of the week is checked by the caller)
  if (it.nth && it.nth.length) { var d = dt(k), n = d.getDate(), len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return it.nth.indexOf(Math.ceil(n / 7)) > -1 || (it.nth.indexOf(-1) > -1 && n + 7 > len); }
  if (!(it.every > 1) || !it.from) return true; return k >= it.from && Math.round((monday(k) - monday(it.from)) / 6048e5) % it.every === 0;
}
function often(it) {
  if (it.nth && it.nth.length) return it.nth.map(function (n) { return { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', '-1': 'last' }[n]; }).join(' and ') + ' of the month';
  return it.every > 1 ? it.every === 2 ? 'every other week' : 'every ' + it.every + ' weeks' : '';
}
function meetBoth(a, b, sem) {   // two things on the same weekday: is there a day when both come?
  for (var d = dt(sem.first), end = dt(sem.last); d <= end; d.setDate(d.getDate() + 1)) { var w = d.getDay(); if (a.days.indexOf(w) > -1 && b.days.indexOf(w) > -1 && on(a, iso(d)) && on(b, iso(d))) return w; } return -1;
}

// ---- the course list: found by number, or by title ----
var NONE = {}, ready = null, readyOf = null;
function title(t) { return clean(t.replace(/\/.*$/, '').replace(/&/g, ' and ')).replace(/[^a-z0-9' ]+/g, ' ').replace(/\bintro\b/g, 'introduction').replace(/ iii $/, ' 3 ').replace(/ ii $/, ' 2 ').replace(/ iv $/, ' 4 ').replace(/ i $/, ' 1 ').replace(/\s+/g, ' ').trim(); }
function index(list) {
  if (ready && readyOf === list) return ready; var x = { subj: {}, known: {}, first: {}, says: [] }, by = {};
  (list.subjects || []).forEach(function (s) { x.subj[s.code.toLowerCase()] = s.code; (s.say || []).forEach(function (w) { x.subj[w] = s.code; x.says.push(w); }); });
  var all = (list.courses || []).slice(); Object.keys(list.list || {}).forEach(function (k) { list.list[k].forEach(function (c) { all.push({ code: k + ' ' + c[0], title: c[1], credits: c[2], cross: c[3] }); }); });
  all.forEach(function (c) { x.known[c.code] = c; var t = title(c.title || ''); if (t) (by[t] = by[t] || []).push(c); });
  Object.keys(by).forEach(function (t) {
    var l = by[t], main = l.filter(function (c) { return !/^(UWX|BA[A-Z]{2}) |X$/.test(c.code); }); if (main.length) l = main;   // the flex and online copies have the same titles
    var a = l[0], same = l.every(function (c) { return c === a || (a.cross || []).indexOf(c.code) > -1 || (c.cross || []).indexOf(a.code) > -1; });   // cross-listed = one course with two codes
    var w = t.split(' '); (x.first[w[0]] = x.first[w[0]] || []).push({ w: w, name: same ? a.code : a.title.replace(/: *$/, ''), many: !same, strict: w.length === 1 || /^(PE|MUSP|MUSA) /.test(a.code) });
  });
  Object.keys(x.first).forEach(function (k) { x.first[k].sort(function (a, b) { return b.w.length - a.w.length; }); });
  x.says.sort(function (a, b) { return b.length - a.length; }); x.num = x.says.length ? new RegExp('^(' + x.says.concat(Object.keys(x.subj)).sort(function (a, b) { return b.length - a.length; }).join('|') + ') (\\d{3})([a-c]?x)?(?![\\w:])') : /$^/;
  readyOf = list; return (ready = x);
}
function titleAt(x, s) {   // a title at the start of s. "drawing" and "basketball" are courses only with the word class
  var m = s.match(/^(intro\b|[a-z0-9']+)/); if (!m) return null; var l = x.first[m[1] === 'intro' ? 'introduction' : m[1]]; if (!l) return null;
  for (var i = 0; i < l.length; i++) {
    var pos = m[1].length, ok = true; for (var j = 1; j < l[i].w.length && ok; j++) { var g = s.slice(pos).match(/^[ ,:&-]+(?:and )?([a-z0-9']+)/), w = l[i].w[j]; if (w === 'and') { g = s.slice(pos).match(/^[ ,]+(and\b)|^ ?(&)/); if (!g) ok = false; else pos += g[0].length; continue; } g = s.slice(pos).match(/^[ ,:&-]+([a-z0-9']+)/); var v = g && ({ one: '1', two: '2', three: '3', four: '4', i: '1', ii: '2', iii: '3', intro: 'introduction' }[g[1]] || g[1]); if (v === w || (g && g[1] === w)) pos += g[0].length; else ok = false; }
    if (ok && (!l[i].strict || /^ (class|course|lecture)\b/.test(s.slice(pos)))) return { len: pos, name: l[i].name };
  } return null;
}

// ---- hours without study: "never study after 9", "no school work on Sunday" (step 2.4) ----
var WORKW = '(?:study(?:ing)?|(?:(?:do|doing) )?(?:any |my )?(?:home ?work|school ?work|school stuff))', NOSTUDY = new RegExp("(?:\\bi (?:am )?)?\\b(?:(?:never|don't|dont|do not|can't|cant|cannot|can not|won't|will not|not|no)(?: ever| want to| like to| wanna| have to)* " + WORKW + "|(?:stop|quit|done|finish)(?: with)? " + WORKW + "(?= (?:at|by|after) ))\\b", 'g');
function quiet(s, out) {   // takes these words out of the text and fills the list
  var DL = DAY + '(?:(?: ?, ?and | ?, ?| ?& ?| and | or | to | through | thru |-| )(?:on |every )?' + DAY + ')*', TM = '(\\d{1,2}|' + Object.keys(NUM).join('|') + ')(?::(\\d\\d))?(?: ([ap]m))?(?![\\w:/])', all = [1, 2, 3, 4, 5, 6, 0], m;
  function days(t) { if (/week ?end/.test(t)) return [6, 0]; if (/week ?days?/.test(t)) return [1, 2, 3, 4, 5]; if (!new RegExp(DAY).test(t)) return null; var d = [], x, re = new RegExp('(' + DAY + ')(?: ?(?:to|through|thru|-) ?(' + DAY + '))?', 'g'); while ((x = re.exec(t))) { var a = DAYNUM[x[1].slice(0, 3)]; d.push(a); if (x[2]) for (var b = DAYNUM[x[2].slice(0, 3)]; a !== b;) { a = (a + 1) % 7; d.push(a); } } return uniq(d); }
  function at(h, mi, ap, late) {   // no am or pm: "before 8" is in the morning, "after 9" is at night
    h = NUM[h] || +h; if (h > 23 || mi > 59) return null; if (ap) h = h % 12 + (ap === 'pm' ? 12 : 0); else if (late === 'after') h = h === 12 ? 0 : h < 12 ? h + 12 : h; else if (late === 'before') h = h < 5 ? h + 12 : h; else if (h < 8) h += 12; return two(h) + ':' + (mi || '00'); }
  var D = '(?:on |every |the |any |during the )*(?:(' + DL + ')|week ?ends?|week ?days?)\\b', re = { d: new RegExp('^ ' + D), r: new RegExp('^ (?:from|between) ' + TM + ' ?(?:to|and|until|till|-) ?' + TM), t: new RegExp('^ (?:or )?(after|past|later than|before|at|by) ' + TM), h: /^ (?:in the |at |during the )?(mornings?|afternoons?|evenings?|nights?)\b/ }, HRS = { m: ['', '12:00'], a: ['12:00', '17:00'], e: ['17:00', ''], n: ['20:00', ''] };
  NOSTUDY.lastIndex = 0;
  while ((m = NOSTUDY.exec(s))) {
    var from = m.index, p = from + m[0].length, stop = /\b(?:stop|quit|done|finish)\b/.test(m[0]), got = [], cur = null, before = s.slice(0, from).match(new RegExp('(?:^|[ .,;])((?:on |every )' + '(?:' + DL + '|week ?ends?|week ?days?)) ?,? ?$'));
    for (var go = true; go;) {
      var rest = s.slice(p), and = rest.match(/^ ?,? ?(?:and|or)(?= )|^ ?,(?= )/), j = and ? and[0].length : 0, now = and ? null : cur, x, q = rest.slice(j); go = false;
      if ((x = q.match(re.d))) { if (and && !/^ *(?:$|[.;!?,]|and\b|or\b|after\b|before\b|from\b|between\b)/.test(q.slice(x[0].length))) break; if (now && now.days) break; if (!now) got.push(cur = now = {}); now.days = days(x[0]); }
      else if ((x = q.match(re.r))) { var b = at(x[4], x[5], x[6]), a = at(x[1], x[2], x[3] || (x[6] && +x[1] <= +x[4] && +x[1] !== 12 ? x[6] : '')); if (!a || !b || (now && 'start' in now)) break; if (!now) got.push(cur = now = {}); now.start = a; now.end = b; }
      else if ((x = q.match(re.t)) && (stop || !/^(at|by)$/.test(x[1]))) { var w = x[1] === 'before' ? 'before' : 'after', y = at(x[2], x[3], x[4], w); if (!y || (now && 'start' in now)) break; if (!now) got.push(cur = now = {}); now.start = w === 'after' ? y : ''; now.end = w === 'after' ? '' : y; }
      else if ((x = q.match(re.h))) { if (now && 'start' in now) break; if (!now) got.push(cur = now = {}); now.start = HRS[x[1].charAt(0)][0]; now.end = HRS[x[1].charAt(0)][1]; }
      if (x) { p += j + x[0].length; go = true; }
    }
    if (before) { from -= before[1].length + before[0].length - before[0].indexOf(before[1]) - before[1].length; if (!got.length) got.push({}); got.forEach(function (g) { g.days = g.days || days(before[1]); }); }
    if (!got.length) continue; got.forEach(function (g) { out.push({ days: g.days || all.slice(), start: g.start || '', end: g.end || '' }); });
    s = s.slice(0, from) + ' . ' + s.slice(p); NOSTUDY.lastIndex = from + 3;
  }
  return s;
}

function parse(text, o) {
  o = o || {}; var sem = o.sem || { first: '2027-01-27', last: '2027-05-10' }, today = o.today || new Date(), have = o.have || {}, X = index(o.courses || NONE), subj = X.subj, known = X.known;
  var sayRe = X.says.length ? new RegExp('\\b(' + X.says.join('|') + ')\\b') : /$^/, week0 = iso(today) < sem.first ? sem.first : iso(today);
  var out = { items: [], lab: null, set: {}, meals: {}, own: [], ex: {}, drop: [], no: [], unused: [] }, s = clean(text);

  // what is about the student, not about one time
  function pull(re, f) { s = s.replace(re, function () { f.apply(null, arguments); return ' . '; }); }
  function best(w) { out.set.best = /morn|early/.test(w) ? 'am' : /after/.test(w) ? 'pm' : 'eve'; }
  pull(/\b(?:i )?(?:like to |can |prefer to |prefer )?(?:study|studying|think|focus|learn|work)(?: the)? (?:best|better|most)(?: is)?(?: in the| at| during the)? (mornings?|afternoons?|evenings?|nights?)\b/g, function (m, w) { best(w); });
  pull(/\b(?:i'm |i am )?a (morning|night|evening) (?:person|owl)\b/g, function (m, w) { best(w); }); pull(/\b(?:i'm |i am )?(?:a )?night owl\b/g, function () { best('night'); });
  pull(/\bstud(?:y|ying) (?:at most |up to |no more than |about |for )*(\d|one|two|three|four|five|six) hours? (?:a|per|each|every) day\b/g, function (m, n) { n = NUM[n] || +n; if (n >= 1 && n <= 6) out.set.max = n * 60; });
  pull(/\b(?:i'm |i am )?(?:a )?(vegan|vegetarian)\b/g, function (m, w) { out.set.diet = w; }); pull(/\b(?:i'm |i am |i eat |i have )?(?:no dairy|dairy free|dairy-free|lactose intolerant|lactose intolerance)\b/g, function () { out.set.diet = 'dairy-free'; });

  s = quiet(s, out.no);

  // ---- cut the text into tokens ----
  var tok = [], words = [], pos = 0, prev = '', m;
  function eat(re) { re = new RegExp('^(?:' + re.source + ')'); var x = s.slice(pos).match(re); return x; }
  function flush() { if (words.length) { tok.push({ k: 'N', w: words }); words = []; } }
  function days(str) {
    var d = [], x, re = new RegExp('(' + DAY + ')(?: ?(?:to|through|thru|-|until) ?(' + DAY + '))?', 'g');
    while ((x = re.exec(str))) { var a = DAYNUM[x[1].slice(0, 3)]; d.push(a); if (x[2]) for (var b = DAYNUM[x[2].slice(0, 3)], i = a; i !== b;) { i = (i + 1) % 7; d.push(i); } } return d;
  }
  var T1 = '(\\d{1,2})(?::(\\d\\d))?(?: ([ap]m))?(?![\\d:/])', PART = '(?: (?:in the|at) (morning|afternoon|evening|night))?', DLIST = DAY + '(?:(?: ?, ?and | ?, ?| ?& ?| ?\\/ ?| and | to | through | thru |-| )(?:on |every )?' + DAY + ')*';
  while (pos < s.length) {
    if (s[pos] === ' ') { pos++; continue; }
    if (/[.;!?,:()&\/"]/.test(s[pos])) { if (/[.;!?]/.test(s[pos])) { flush(); tok.push({ k: 'BR' }); } else words.push(','); pos++; prev = ''; continue; }
    if ((m = eat(CORR)) && !(m[0] === 'no' && !eat(/no,? (?:at|on|from|it's|its|it is|\d)/))) { flush(); tok.push({ k: 'FIX' }); pos += m[0].length; prev = ''; continue; }
    // a course: a title from the list, or a subject and three numbers
    var t = titleAt(X, s.slice(pos)); if (t) { words.push({ course: t.name }); pos += t.len; prev = 'course'; continue; }
    if ((m = s.slice(pos).match(X.num))) { words.push({ course: subj[m[1]] + ' ' + m[2] + (m[3] || '').toUpperCase() }); pos += m[0].length; prev = 'course'; continue; }
    m = eat(/([a-z]{2,20})\s(\d{3})(?![\d:])/); if (!m) { m = eat(/([a-z]{2,20}) (\d:\d\d)(?!\d)(?! ?(?:[ap]m|to|-))/); if (m && !subj[m[1]]) m = null; }
    if (m && !NOTSUBJ[m[1]] && !FILL[m[1]] && !new RegExp('^' + DAY + '$').test(m[1])) { words.push({ course: (subj[m[1]] || (m[1].length < 5 ? m[1].toUpperCase() : sentence(m[1]))) + ' ' + m[2].replace(':', '') }); pos += m[0].length; prev = 'course'; continue; }
    if ((m = eat(/\d{3}\b(?!:)/)) && (prev === 'and' || prev === ',')) { var pc = words.filter(function (x) { return x.course; }).pop(), pk = pc && pc.course.split(' ')[0] + ' ' + m[0]; if (pk && known[pk]) { words.push({ course: pk }); pos += 3; prev = 'course'; continue; } }   // "chem 101 and 104"
    // not every week
    if ((m = eat(/(?:every|each) (?:other|second|2nd) (?:week\b)?|(?:every )?(?:bi-?weekly|alternate weeks|alternating weeks|every two weeks)\b|every (two|three|four|[234]) weeks\b|alternate (?=[a-z]+day)|every (third|fourth|3rd|4th) (?:week\b)?/)) && !/^every (?:other|second) day/.test(s.slice(pos))) {
      flush(); tok.push({ k: 'EV', n: m[1] ? NUM[m[1]] || +m[1] : m[2] ? (/^(third|3)/.test(m[2]) ? 3 : 4) : 2 }); pos += m[0].length; prev = ''; continue; }
    if ((m = eat(new RegExp('(?:on |the |every )*' + NTH + '(?:(?: ?, ?| and | ?, and )(?:the )?' + NTH + ')? (' + DAY + ')(?: (?:of|in) (?:the|each|every|a) month| each month| every month| monthly)?\\b'))) && (/month/.test(m[0]) || m[2])) { flush(); tok.push({ k: 'D', d: [DAYNUM[m[3].slice(0, 3)]], nth: [m[1], m[2]].filter(Boolean).map(nthOf) }); pos += m[0].length; prev = ''; continue; }
    if ((m = eat(/(?:once a month|once every month|every month|monthly)\b/))) { flush(); tok.push({ k: 'EV', nth: true }); pos += m[0].length; prev = ''; continue; }
    if ((m = eat(/(?:starting |beginning |starts |from )?(this|next) week\b/))) { flush(); var wk = monday(week0); if (m[1] === 'next') wk.setDate(wk.getDate() + 7); tok.push({ k: 'DATE', d: iso(wk), week: true }); pos += m[0].length; prev = ''; continue; }
    // a date
    if ((m = eat(new RegExp('(?:the )?' + MONTH + '\\.? (?:the )?(\\d{1,2})(?:st|nd|rd|th)?(?:,? 20\\d\\d)?\\b(?!:)'))) || (m = eat(/(\d{1,2})\/(\d{1,2})(?:\/(?:20)?\d\d)?\b/))) {
      var mo = isNaN(m[1]) ? MONTHS.map(function (x) { return x.slice(0, 3); }).indexOf(m[1].slice(0, 3)) : m[1] - 1, y = +sem.first.slice(0, 4), dd = new Date(y, mo, +m[2]);
      if (dd.getMonth() === mo) { flush(); tok.push({ k: 'DATE', d: iso(dd) }); pos += m[0].length; prev = ''; continue; }
    }
    // days
    var ex = null, D = null;
    if ((m = eat(/(?:every ?day|daily|seven days a week|all week)\b/))) D = [0, 1, 2, 3, 4, 5, 6]; else if ((m = eat(/(?:every )?(?:weekdays?|week days?)\b/))) D = [1, 2, 3, 4, 5]; else if ((m = eat(/(?:every |the |on )*weekends?\b/))) D = [6, 0];
    else if ((m = eat(/(mwf|m w f|m\/w\/f|mw|m w|tth|tuth|t th|tu th|tr|t\/th|mtwthf|mtwrf|mtwth|mtwr|wf)(?![a-z])/))) D = { mwf: [1, 3, 5], mw: [1, 3], tth: [2, 4], tuth: [2, 4], tr: [2, 4], mtwthf: [1, 2, 3, 4, 5], mtwrf: [1, 2, 3, 4, 5], mtwth: [1, 2, 3, 4], mtwr: [1, 2, 3, 4], wf: [3, 5] }[m[1].replace(/[ \/]/g, '')];
    else if ((m = eat(new RegExp('(?:every |each |this |next |coming )*(' + DLIST + ')\\b')))) D = days(m[1]);
    if (!D && (m = eat(/[mtwrf](?= \d)/)) && prev !== 'section') D = [{ m: 1, t: 2, w: 3, r: 4, f: 5 }[m[0]]];
    if (D) {
      pos += m[0].length; if ((ex = eat(new RegExp(' (?:except|but not|not)(?: for)?(?: on)? (' + DLIST + ')\\b')))) { var no = days(ex[1]); D = D.filter(function (x) { return no.indexOf(x) < 0; }); pos += ex[0].length; }
      flush(); tok.push({ k: 'D', d: uniq(D), next: /next/.test(m[0]) }); prev = ''; if ((m = eat(/ ?(mornings?|afternoons?|evenings?|nights?)\b/))) { tok.push({ k: 'H', h: m[1] }); pos += m[0].length; } continue;
    }
    // times
    var unit = '(?! ?(?:hours?|hrs?|minutes?|mins?|credits?|classes|days?|times|jobs?|kids|weeks?|percent|%|st\\b|nd\\b|rd\\b|th\\b))', lead = /^(at|from|between|around|by|until|till|to|starts?|ends?|about|@|before|after)$/.test(prev), role = /^(until|till|to|ends?)$/.test(prev) || /\b(ends?|done|finish|finished|over|off|out|until|till)(?: at| around| by)?$/.test(words.filter(function (x) { return typeof x === 'string'; }).join(' ')) ? 'end' : '';
    function tm(h, mi, ap, part) { h = +h; mi = +mi || 0; if (h > 23 || mi > 59) return null; return { h: h, m: mi, ap: ap || (part === 'morning' ? 'am' : part === 'night' && (h === 12 || h < 5) ? 'am' : part ? 'pm' : h > 12 || h === 0 ? '24' : '') }; }
    if ((m = eat(new RegExp(T1 + ' ?(?:to|-|until|till|til|through|thru' + (prev === 'between' ? '|and' : '') + ') ?(?:about |around )?' + T1 + unit + PART)))) { var a = tm(m[1], m[2], m[3]), b = tm(m[4], m[5], m[6], m[7]); if (a && b) { flush(); tok.push({ k: 'T', a: a, b: b }); pos += m[0].length; prev = ''; continue; } }
    if ((m = eat(/(\d{1,2})(\d\d) ?(?:to|-|until|till) ?(\d{1,2})(\d\d)(?: ([ap]m))?\b/)) && tm(m[1], m[2]) && tm(m[3], m[4])) { flush(); tok.push({ k: 'T', a: tm(m[1], m[2]), b: tm(m[3], m[4], m[5]) }); pos += m[0].length; prev = ''; continue; }
    m = eat(new RegExp(T1 + unit + PART)); if (m && (lead || m[2] || m[3] || m[4]) && tm(m[1], m[2], m[3], m[4])) { flush(); tok.push({ k: 'T', a: tm(m[1], m[2], m[3], m[4]), role: role }); pos += m[0].length; prev = ''; continue; }
    if (lead && (m = eat(/(\d{1,2})(\d\d)(?: ([ap]m))?\b/)) && tm(m[1], m[2], m[3])) { flush(); tok.push({ k: 'T', a: tm(m[1], m[2], m[3]), role: role }); pos += m[0].length; prev = ''; continue; }
    if ((m = eat(/for (?:about |around )?(an?|half an|\d+(?:[.:]5)?|one|two|three|four|five|six|seven|eight)( and a half)? (hours?|hrs?|minutes?|mins?)\b/)) || (m = eat(/for (?:about )?(an) (hour)( and a half)\b/))) { if (m[2] === 'hour') m = [m[0], m[1], m[3], m[2]]; var q = /^an?$/.test(m[1]) ? 1 : m[1] === 'half an' ? .5 : NUM[m[1]] || parseFloat(m[1].replace(':', '.')); flush(); tok.push({ k: 'DUR', n: Math.round((q + (m[2] ? .5 : 0)) * (/^h/.test(m[3]) ? 60 : 1)) }); pos += m[0].length; prev = ''; continue; }
    if ((m = eat(/(?:in the |at |every )?(mornings?|afternoons?|evenings?|nights?)\b/)) && !/^(date|game|movie)$/.test(prev)) { flush(); tok.push({ k: 'H', h: m[1] }); pos += m[0].length; prev = ''; continue; }
    m = eat(/[^\s.;!?,:()&\/"]+/) || [s[pos]]; words.push(m[0]); prev = m[0]; pos += m[0].length;
  }
  flush();

  // ---- what a name is ----
  function kindOf(p) {
    var x = p.txt, c = p.course; if (/\b(drop|dropped|dropping|cancel|cancelled|canceled|remove|delete|quit|no longer|no more|not taking|stopped|(?:don't|dont|do not|doesn't) (?:have|work|go|take|need))\b/.test(x) || /^no (?!wait)/.test(x)) return 'drop';
    if (/\b(major|majoring|minor|freshman|sophomore|degree|graduate)\b/.test(x)) return '';
    if (/\b(exams?|midterms?|tests?|finals?|quiz|quizzes|practicals?)\b/.test(x)) return 'exam'; if (/\b(due|assignment|homework|essay|term paper|paper|presentation)\b/.test(x)) return 'task';
    if (c) return 'class'; if (/\b(wake|waking|get up|getting up)\b/.test(x)) return 'wake'; if (/\b(bed ?time|bed|sleep|asleep|sleeping)\b/.test(x)) return 'sleep';
    if (/^(?:\W|\b(?:i|eat|have|usually|my|and|at|is|then|a|for|always|take)\b)*(breakfast|lunch|dinner|supper)\b(?!\s+(?:with|meeting|shift|rush))/.test(x)) return 'meal';
    if (/\bworkouts?\b|\bwork out\b|\b(gym|run|running|jog|jogging|yoga|pilates|exercise|therapy|meditate|meditation|nap|swim|walk|walking)\b/.test(x)) return 'well';
    if (/\b(work|works|working|job|jobs|shifts?|internship|clinicals?)\b/.test(x)) return 'work';
    if (/\b(club|practice|church|mass|worship|choir|band|rehearsal|bible study|meetings?|basketball|soccer|volleyball|football|baseball|softball|track|wrestling|tennis|golf|hockey|esports|cheer\w*|dance|volunteer\w*|babysit\w*|childcare|daycare|kids?|children|son|daughter|pick up|drop off|drive|commute|bus|tutoring|tutor|tutors|office hours|fraternity|sorority|rotc|appointments?|student government|study group|coach\w*|games?|lessons?|mosque|temple|service)\b/.test(x) && !/\b(game night|gaming|video games?)\b/.test(x)) return 'other';
    if (/\b(hang out|hanging out|party|movies?|game night|gaming|video games?|date night|friends|family|family time|tv|netflix)\b/.test(x)) return 'fun';
    if (/\b(class|classes|lecture|lab|labs|seminar|discussion|course)\b/.test(x) || WORDSUBJ.test(x) || sayRe.test(x)) return 'class';
    return '';
  }
  function trim(a) { a = a.slice(); while (a.length && (FILL[a[0]] || a[0] === ',')) a.shift(); while (a.length && (FILL[a[a.length - 1]] || a[a.length - 1] === ',')) a.pop(); return a; }
  function piece(a) { var c = null, w = []; a.forEach(function (x) { if (x.course) c = x.course; else w.push(x); }); var txt = w.join(' ').replace(/ ?, ?/g, ' ').trim(), p = { course: c, txt: txt, online: /\bonline|asynchronous|virtual\b/.test(txt) }; p.kind = kindOf(p); p.bare = trim(txt.split(' ').filter(Boolean)); if (/^(?:first|second|third|other|last|final) one$/.test(p.bare.join(' ')) || (!p.kind && !c && /\b(nothing|free|off)\b/.test(txt))) { p.kind = ''; p.bare = []; } p.moved = /\b(moved|changed|switched|instead|now only)\b/.test(txt); return p; }
  function pieces(w) {   // one run of words can hold more than one name: "psych 101 online and soc 101 online"
    var g = [[]], join = [];
    w.forEach(function (x, i) {
      var last = g[g.length - 1], pv = w[i - 1];
      if (x.course && last.some(function (y) { return y.course; })) { g.push([x]); return; }
      if (x.course) { var b = piece(last); if (b.kind && !/^(exam|task|drop)$/.test(b.kind) && !/\b(lab|lecture|discussion|class)\b/.test(b.txt)) g.push([x]); else last.push(x); return; }
      if (x === 'and' || x === ',') { g.push([]); join[g.length - 1] = 1; return; }
      if (/^(i|i'm|i've|then|also|plus)$/.test(x) || (x === 'my' && (typeof pv === 'object' || /^(online|class|lab|lecture|work)$/.test(pv)))) { g.push([x]); return; }
      last.push(x);
    });
    var r = []; g.forEach(function (a, i) { if (!a.length) return; var p = piece(a), q = r[r.length - 1]; if (q && q.kind === 'drop' && !q.course && !q.bare.filter(function (x) { return !/^(drop|dropped|don't|dont|not|no|longer|cancel|remove)$/.test(x); }).length) { r[r.length - 1] = piece(q.raw.concat(a)); r[r.length - 1].raw = q.raw.concat(a); return; } if (join[i] && q && p.bare.length && !p.kind && !p.course && q.bare.length && !q.course) { p = piece(q.raw.concat(['and'], a)); p.raw = q.raw.concat(['and'], a); r[r.length - 1] = p; return; } p.raw = a; r.push(p); });
    return r.filter(function (p) { return p.course || p.bare.length || p.kind || p.moved || p.online; });
  }
  var lastCourse = '';
  function nameOf(p) {
    var x = p.txt, part = (x.match(/\b(lab|lecture|discussion|seminar)\b/) || [])[1] || '', c = p.course, k = p.kind, b;
    if (k === 'work') { b = x.match(/\b(?:work|working|job|shifts?|internship) (?:\w+ ){0,3}?(?:at|for) (?:the |a )?([a-z' ]+)$/); b = b && trim(b[1].split(' ')).join(' '); return /internship/.test(x) ? 'Internship' : /clinical/.test(x) ? 'Clinicals' : b && !/\bjobs?|shift/.test(b) ? 'Work: ' + b.replace(/\b[a-z]/g, function (z) { return z.toUpperCase(); }) : 'Work'; }
    if (!c && (k === 'class' || k === 'exam' || k === 'task' || k === 'drop')) { var a = x.match(sayRe); if (a && !(k === 'class' && p.bare.filter(function (w) { return !/^(class|classes|course|online|lecture|lab|labs|discussion|seminar|101)$/.test(w); }).join(' ') !== a[1])) c = subj[a[1]]; if (c === 'BIOS' && part === 'lab') c = 'BIOS 101'; }
    if (k === 'class' || ((k === 'exam' || k === 'task' || k === 'drop') && c)) {
      if (!c) { b = p.bare.filter(function (w) { return !/^(class|classes|course|online|lecture|lab|labs|discussion|seminar|asynchronous|virtual)$/.test(w) && w !== 'and'; }); c = b.length ? sentence(trim(b).join(' ')) : part ? lastCourse || (part === 'lab' ? 'BIOS 101' : '') : ''; }
      if (k === 'class') { if (c) lastCourse = c; if (!c) return 'Class'; return c + (part ? ' ' + part : ''); } if (k === 'drop' && part) return c + ' ' + part; return c;
    }
    b = p.bare.filter(function (w) { return k === 'exam' ? !/^(exams?|midterms?|tests?|finals?|quiz|quizzes|practicals?|big|\d)$/.test(w) : k === 'task' ? w !== 'due' : k === 'drop' ? !/^(drop|dropped|dropping|cancel|cancelled|canceled|remove|delete|quit|no|longer|more|not|taking|stopped|don't|dont|do|anymore|class|work_)$/.test(w) : true; });
    b = trim(b).join(' '); if (k === 'exam' && !b) return lastCourse || 'BIOS 101'; if (k === 'drop' && !b && /\bwork/.test(x)) return 'Work'; return b ? sentence(b) : '';
  }

  // ---- names, days and times that belong together ----
  var S = []; tok.forEach(function (t) { if (t.k === 'N') pieces(t.w).forEach(function (p) { S.push({ k: 'N', p: p }); }); else S.push(t); });
  function peek(i) { for (i++; i < S.length; i++) if (S[i].k !== 'BR' && S[i].k !== 'H') return S[i]; return null; }
  var all = [], cur = null, fix = false, pend = null, leadDays = null;
  function put(x) { cur = x; all.push(x); return x; }
  function full(x) { return x.kind === 'exam' || x.kind === 'task' ? x.date || x.days : /^(wake|sleep|meal)$/.test(x.kind) ? x.a : x.kind === 'drop' ? x.days : (x.days && x.a) || (x.online && !x.a); }
  function twin(x) { return put({ kind: x.kind, name: x.name, sib: x, txt: x.txt, moved: x.moved, every: x.every }); }
  function repeat(x, t) { if (t.nth) x.nthAsk = true; else x.every = t.n; }
  function uniqN(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(function (p, q) { return (p < 0 ? 9 : p) - (q < 0 ? 9 : q); }); }
  S.forEach(function (t, i) {
    var n = peek(i);
    if (t.k === 'BR') { if (cur) cur.closed = true; return; }
    if (t.k === 'FIX') { fix = true; return; }
    if (t.k === 'H') { if (cur && (!cur.closed || !cur.a)) cur.hint = t.h; return; }
    if (t.k === 'N') {
      var p = t.p; if (!p.course && !p.kind && !p.bare.length) { if (cur) { cur.moved = cur.moved || p.moved; cur.online = cur.online || p.online; } return; }
      if (cur && !p.course && (p.online && p.bare.join(' ').replace(/online|asynchronous|virtual|class|fully|all/g, '').trim() === '')) { cur.online = true; return; }
      var name = nameOf(p), x = cur && !cur.name ? cur : null;
      if (x) { x.last = !!(x.days && x.a); if (x.days) leadDays = x.days; } else { x = put({ from: leadDays }); }
      x.kind = p.kind; x.name = name; x.txt = (p.course ? p.course + ' ' : '') + p.txt; x.online = p.online; x.moved = p.moved; x.course = p.course; x.closed = false; fix = false; return;
    }
    if (t.k === 'EV') { if (n && (n.k === 'D')) pend = t; else if (cur) repeat(cur, t); else pend = t; return; }
    if (t.k === 'D') {
      addDays(t, n); if (cur) { if (pend) { repeat(cur, pend); pend = null; } if (t.nth) cur.nth = uniqN((cur.nth || []).concat(t.nth)); } return;
    }
    function addDays(t, n) {
      if (cur && fix && cur.days) { cur.days = t.d; fix = false; return; }
      if (!cur || !cur.name && cur.days && cur.a || cur.last || (cur.name && n && n.k === 'N' && (full(cur) || cur.closed)) || (cur.closed && cur.name && full(cur) && /^(wake|sleep|meal)$/.test(cur.kind))) { put({ days: t.d }); leadDays = null; return; }
      if (/^(wake|sleep|meal)$/.test(cur.kind)) { if (n && n.k === 'T' && cur.a) put({ days: t.d }); return; }
      leadDays = null; if (cur.days && (cur.a || cur.date)) { twin(cur).days = t.d; return; } if (t.next) cur.next = true; cur.days = cur.days ? uniq(cur.days.concat(t.d)) : t.d; return;
    }
    if (t.k === 'T') {
      if (cur && fix && cur.a) { if (t.role === 'end') cur.b = t.a; else { cur.a = t.a; cur.b = t.b || null; } fix = false; return; }
      if (cur && cur.a && !cur.b && t.role === 'end') { cur.b = t.a; return; }
      if (!cur || cur.last) { var ld = cur && cur.last ? cur.days : null; put({ days: ld }); cur.a = t.a; cur.b = t.b; return; }
      if (cur.a) { if (/^(wake|sleep|meal)$/.test(cur.kind)) { put({}); } else twin(cur); }
      cur.a = t.a; cur.b = t.b || null; cur.hint = cur.hint || ''; return;
    }
    if (t.k === 'DUR') { if (cur) cur.dur = t.n; return; }
    if (t.k === 'DATE') { if (cur && fix && cur.date) { cur.date = t.d; fix = false; return; } if (cur && (cur.kind === 'exam' || cur.kind === 'task')) { if (cur.date) twin(cur); cur.date = t.d; } else if (n && n.k === 'N' && /^(exam|task)$/.test(n.p.kind)) put({ date: t.d }); else if (cur) cur.from0 = t.d; return; }
  });

  // ---- morning or evening ----
  function when(x) {
    if (!x.a) return; var a = x.a, b = x.b, k = x.kind, h = x.hint || '', guess = false;
    function abs(t, ap) { return (ap === '24' ? t.h : t.h % 12 + (ap === 'pm' ? 12 : 0)) * 60 + t.m; }
    var ap = a.ap, be = b && b.ap;
    if (!ap && h) ap = /morn/.test(h) ? 'am' : 'pm';
    if (!ap && be && be !== '24') { var e = abs(b, be), p = abs(a, 'pm'), q = abs(a, 'am'); ap = be === 'pm' ? (p < e ? 'pm' : 'am') : (q < e ? 'am' : 'pm'); }
    if (!ap) {
      var H = a.h, up = b ? (b.h % 12) * 60 + b.m > (H % 12) * 60 + a.m : true;
      if (k === 'wake') ap = 'am'; else if (k === 'sleep') ap = H === 12 || H < 6 ? 'am' : 'pm'; else if (k === 'meal') ap = /breakfast/.test(x.txt) ? 'am' : H === 11 || (H === 10) ? 'am' : 'pm';
      else if (k === 'work') { ap = H === 12 || H < 5 ? 'pm' : H < 7 ? (up && b ? 'pm' : 'am') : 'am'; guess = H > 3 && H < 10; }
      else if (k === 'class') { ap = H === 12 || H < 8 ? 'pm' : 'am'; guess = H > 5 && H < 9; } else { ap = H === 12 || H < 8 ? 'pm' : 'am'; guess = H > 4 && H < 11 && !/church|mass|worship|service/.test(x.txt || ''); }
    }
    var s0 = abs(a, ap), e0 = null; if (b) { e0 = be ? abs(b, be) : abs(b, 'am'); if (!be) { if (e0 <= s0) e0 += 720; if (e0 <= s0) e0 += 720; } }
    else if (x.dur) e0 = s0 + x.dur;
    x.start = hhmm(s0); if (e0 !== null) x.end = hhmm(e0); x.ampm = guess && !(b && (b.h % 12) * 60 + b.m <= (a.h % 12) * 60 + a.m);
  }
  var byName = function (l, n) { return l.filter(function (y) { return norm(y.name) === norm(n); }); }, got = [];
  function sameSubject(name, l) {   // "chem exam" when CHEM 102 is the only chemistry class
    if (/\d{3}/.test(name)) return name; var w = name.split(' ')[0], part = (name.match(/ (lab|lecture|discussion)$/) || [''])[0], c = uniq2(l.map(function (y) { return y.name; }).filter(function (z) { return z.toLowerCase().indexOf(w.toLowerCase() + ' ') === 0 && /\d{3}/.test(z); }).map(function (z) { return z.match(/^\S+ \d{3}/)[0]; })); return c.length === 1 ? c[0] + part : name;
  }
  function uniq2(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  var had = (have.items || []), named = all.filter(function (x) { return x.kind === 'class' && x.name; }).concat(had.filter(function (x) { return x.cat === 'class'; }));
  all.forEach(function (x) {
    if (x.sib && !x.days && !x.date) x.days = x.sib.days; if (x.sib && !x.a) { x.a = x.sib.a; x.b = x.sib.b; }
    if (!x.name && !x.kind) { if (x.days || x.a || x.date) out.unused.push({ days: x.days, time: !!x.a }); return; }
    if (x.sib && !x.sib.days && x.days) x.sib.days = x.days;
  });
  all.forEach(function (x) {
    if (!x.name && !/^(wake|sleep|meal)$/.test(x.kind || '')) { if (x.txt) out.unused.push({ txt: x.txt }); return; }
    if (!x.days && x.from && !x.online && x.a) x.days = x.from; when(x);
    if (x.kind === 'class' || x.kind === 'exam' || x.kind === 'task' || x.kind === 'drop') x.name = sameSubject(x.name, named);
    if (x.kind === 'wake') { if (x.start) out.set.wake = x.start; return; }
    if (x.kind === 'sleep') { if (x.start) out.set.sleep = x.start; if (x.start && x.end) out.set.wake = x.end; return; }
    if (x.kind === 'meal') { var mk = /breakfast/.test(x.txt) ? 'b' : /lunch/.test(x.txt) ? 'l' : 'd'; if (x.start) out.meals[mk] = { start: x.start, end: x.end || '' }; return; }
    if (x.kind === 'drop') { out.drop.push({ name: x.name, days: x.days || null }); return; }
    if (x.kind === 'exam' || x.kind === 'task') {
      var d = x.date; if (!d && x.days) { var z = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1); while (z.getDay() !== x.days[0]) z.setDate(z.getDate() + 1); d = iso(z); }
      var le = /\blab exam\b/.test(x.txt) && /BIOS|^$|^Lab$/.test(x.name) && x.txt.match(/\blab exam (?:number )?(1|2|one|two)\b/); if (le) { if (d) out.ex[NUM[le[1]] || +le[1]] = d; else out.unused.push({ txt: x.txt }); return; }
      if (!d && x.kind === 'task') { out.unused.push({ txt: x.txt }); return; }
      var ow = { name: x.name, due: d || '', exam: x.kind === 'exam' ? 1 : 0, course: (x.name.match(/^[A-Z]{2,5} \d{3}[A-Z]?/) || [''])[0], kind: x.kind === 'exam' ? (/\bpractical\b/.test(x.txt) ? 'practical' : /\blab (?:exam|test)\b/.test(x.txt) ? 'lab-exam' : /\blecture (?:exam|test)\b/.test(x.txt) ? 'lecture-exam' : /\bquiz/.test(x.txt) ? 'quiz' : /\bfinals?\b/.test(x.txt) ? 'final' : '') : /\bpresentation\b/.test(x.txt) ? 'presentation' : /\b(?:essay|paper|project)\b/.test(x.txt) ? 'project' : /\b(?:homework|assignment)\b/.test(x.txt) ? 'assignment' : '' }; /* a kind only when it was said */ if (x.kind === 'task') { var tw = (x.txt.match(/\b(assignment|homework|essay|paper|presentation)\b/) || [''])[0]; if (tw && ow.name.toLowerCase().indexOf(tw) < 0) ow.name += ' ' + tw; }
      out.own = out.own.filter(function (y) { return !(norm(y.name) === norm(ow.name) && y.exam === ow.exam && (y.due === ow.due || !y.due)); }); if (!(ow.due === '' && out.own.some(function (y) { return norm(y.name) === norm(ow.name) && y.exam; }))) out.own.push(ow); return;
    }
    if (!x.days && !x.a && !x.online && (!x.kind || /\b(kids?|children|son|daughter|friends|family|bus|drive)\b/.test(x.txt))) { out.unused.push({ txt: x.txt }); return; }
    got.push(x);
  });
  // ---- the same name again: fill what is missing, or one more meeting ----
  got.forEach(function (x) {
    var it = { cat: x.kind || 'other', name: x.name, days: x.days || [], start: x.start || '', end: x.end || '' }; if (x.online && it.cat === 'class' && !x.a) it.online = true; if (x.ampm) it.ampm = true; if (x.moved) it.moved = true; if (x.nth) { it.nth = x.nth; } else if (x.every) { it.every = x.every; if (x.from0) it.from = x.from0; } if (x.nthAsk && !x.nth) { it.nth = []; it.askNth = true; }
    var old = byName(out.items, it.name).filter(function (y) { return y.cat === it.cat; }), gap = old.filter(function (y) { return !y.online && (!y.days.length || !y.start); })[0], bare = !it.days.length && !it.start;
    if (old.length && bare && (x.from0 || x.nth)) { var last = old.filter(function (y) { return y.every > 1; })[0] || old[0]; if (x.from0) last.from = x.from0; if (x.nth) { last.nth = x.nth; delete last.askNth; } return; }
    if (gap) { ['every', 'from', 'nth', 'askNth'].forEach(function (k) { if (it[k] !== undefined) gap[k] = it[k]; }); if (it.online) gap.online = true; if (!gap.days.length) gap.days = it.days; if (!gap.start) { gap.start = it.start; gap.end = it.end; gap.ampm = it.ampm; } return; }
    if (old.length && bare) { if (it.online) old[0].online = true; return; }
    if (old.length && it.start && !it.days.length) it.days = old[0].days;
    if (it.every > 1 && !it.from) { var ov = old.filter(function (y) { return y.every === it.every && y.from; })[0]; if (ov) it.from = ov.from; }
    var clash = !x.sib && old.filter(function (y) { return y.days.some(function (d) { return it.days.indexOf(d) > -1; }) && (!it.start || !it.end || !y.end || (mins(it.start) < mins(y.end) && mins(y.start) < mins(it.end))); })[0];
    if (clash) { ['every', 'from', 'nth', 'askNth'].forEach(function (k) { if (it[k] !== undefined) clash[k] = it[k]; }); clash.days = it.days; if (it.start) { clash.start = it.start; clash.end = it.end; clash.ampm = it.ampm; } return; }
    out.items.push(it);
  });
  out.items.forEach(function (it) {
    var old = had.filter(function (y) { return norm(y.name) === norm(it.name) && y.days.length; }); it.known = old.length > 0;   // a change: what was not said stays as it was
    if (old.length && !it.online) { if (!it.days.length && it.start) { it.days = uniq([].concat.apply([], old.map(function (y) { return y.days; }))); it.moved = true; } if (!it.start && it.days.length) { it.start = old[0].start; it.end = old[0].end; } }
    if (it.start && !it.end) { var len = old.length ? mins(old[0].end) - mins(old[0].start) : it.cat === 'class' ? (/ lab$/.test(it.name) ? 170 : 50) : it.cat === 'work' ? 0 : 60; if (len > 0) { it.end = hhmm(mins(it.start) + len); it.guess = true; } }
    if (it.cat === 'class' && /\d{3}/.test(it.name)) { var code = it.name.match(/^(\S+ \d{3}[A-C]?X?)\b/), kc = code && known[code[1].toUpperCase()]; if (kc) { it.title = kc.title || ''; it.credits = kc.credits; } else if (code && known['BIOS 101']) it.unknown = true; }
  });
  var L = out.items.filter(function (it) { return norm(it.name) === 'bios101lab'; });
  if (L.length) { out.lab = L[0]; out.items = out.items.filter(function (it) { return L.indexOf(it) < 0; }); }
  out.drop = out.drop.filter(function (d) { return d.name; }); if (out.drop.length) out.items = out.items.filter(function (it) { return !out.drop.some(function (d) { return norm(d.name) === norm(it.name) && !d.days; }); });
  if (out.set.wake && out.set.sleep && (mins(out.set.sleep) - mins(out.set.wake) + 1440) % 1440 < 480) { out.unused.push({ txt: 'awake for less than 8 hours' }); delete out.set.wake; delete out.set.sleep; }
  return out;
}

function pick(list, o) {   // the speech service gives several guesses: take the one with real courses and whole times. The first one wins a tie
  var top = -1e9, win = list[0]; list.forEach(function (t) { var r = parse(t, o), n = 0; r.items.concat(r.lab ? [r.lab] : []).forEach(function (it) { n += (it.title || it === r.lab ? 3 : 0) - (it.unknown ? 3 : 0) + (it.days.length ? 1 : 0) + (it.start ? 1 : 0); }); n += r.own.length + Object.keys(r.set).length - r.unused.length; if (n > top) { top = n; win = t; } }); return win;
}
function missing(it) { return it.online ? '' : !it.days.length && !it.start ? 'both' : !it.days.length ? 'days' : !it.start ? 'time' : !it.end ? 'end' : it.askNth && !(it.nth || []).length ? 'nth' : it.every > 1 && !it.from ? 'week' : ''; }

function apply(plan, r, id) {   // gives a new {set, items, own, ex}; what was not said stays as it was
  var p = JSON.parse(JSON.stringify({ set: plan.set, items: plan.items, own: plan.own || [], ex: plan.ex || {} })), S = p.set, w = r.set.wake || S.wake, z = r.set.sleep || S.sleep;
  if ((mins(z) - mins(w) + 1440) % 1440 < 480) { w = S.wake; z = S.sleep; }
  p.items.forEach(function (it) { var n = mins(it.end) - mins(it.start); if (it.edge === 'wake' && w !== S.wake) { it.start = w; it.end = hhmm(mins(w) + n); } if (it.edge === 'sleep' && z !== S.sleep) { it.end = z; it.start = hhmm(mins(z) - (n + 1440) % 1440); } });
  S.wake = w; S.sleep = z; ['diet', 'best', 'max'].forEach(function (k) { if (r.set[k]) S[k] = r.set[k]; });
  Object.keys(r.meals).forEach(function (k) { if (!p.items.some(function (it) { return it.menu === k; })) p.items.push({ id: id(), cat: 'meal', name: { b: 'Breakfast', l: 'Lunch', d: 'Dinner' }[k], days: [0, 1, 2, 3, 4, 5, 6], start: r.meals[k].start, end: hhmm(mins(r.meals[k].start) + 40), menu: k }); p.items.forEach(function (it) { if (it.menu === k) { var n = mins(it.end) - mins(it.start); it.start = r.meals[k].start; it.end = r.meals[k].end || hhmm(mins(it.start) + n); } }); });
  (r.no || []).forEach(function (n) { var x = { days: n.days, start: n.start || S.wake, end: n.end || S.sleep }; if (x.start === x.end) return; S.no = Array.isArray(S.no) ? S.no : []; if (!S.no.some(function (y) { return JSON.stringify([y.days, y.start, y.end]) === JSON.stringify([x.days, x.start, x.end]); })) S.no.push(x); });
  if (r.lab) { S.day = r.lab.days[0]; S.start = r.lab.start; S.end = r.lab.end; }
  r.drop.forEach(function (d) { p.items = p.items.filter(function (it) { if (norm(it.name) !== norm(d.name)) return true; if (!d.days) return false; it.days = it.days.filter(function (n) { return d.days.indexOf(n) < 0; }); return it.days.length > 0; }); });
  if (r.items.some(function (it) { return it.cat === 'well' && /gym|work ?out|walk|run|exercise/i.test(it.name); })) p.items = p.items.filter(function (it) { return it.name !== 'Move: walk or gym'; });
  var seen = {};
  r.items.forEach(function (n) {
    var key = norm(n.name), old = p.items.filter(function (it) { return norm(it.name) === key && !it.fresh; }), study = old.reduce(function (a, it) { return a + (it.study || 0); }, 0), keepId = null;
    if (!seen[key]) { seen[key] = { study: study, had: old.length }; }
    if (old.length) p.items = p.items.filter(function (it) { if (norm(it.name) !== key || it.fresh) return true; if (n.moved || n.online || !it.days.length) { keepId = keepId || it.id; return false; } var left = it.days.filter(function (d) { return n.days.indexOf(d) < 0; }); if (!left.length) { keepId = keepId || it.id; return false; } it.days = left; return true; });
    var x = { id: keepId || id(), cat: n.cat, name: n.name, days: n.online ? [] : n.days, start: n.online ? '' : n.start, end: n.online ? '' : n.end, fresh: 1 };
    if (!n.online) { if (n.nth && n.nth.length) x.nth = n.nth; else if (n.every > 1) { x.every = n.every; x.from = n.from; } }
    if (n.cat === 'class') { var some = p.items.some(function (it) { return norm(it.name) === key && it.study; }); x.study = some ? 0 : seen[key].had ? seen[key].study : / lab$/.test(n.name) ? 2 : 3; }   // the study time of a class counts once
    p.items.push(x);
  });
  p.items.forEach(function (it) { delete it.fresh; });
  r.own.forEach(function (o) { if (!o.due) return; if (p.own.some(function (y) { return norm(y.course && norm(y.name).indexOf(norm(y.course)) < 0 ? y.course + y.name : y.name) === norm(o.name) && y.due === o.due && (y.kind || '') === (o.kind || ''); })) return; var x = { id: id(), name: o.name, due: o.due, made: Date.now() }; if (o.exam && o.kind !== 'quiz') x.exam = 1; if (o.kind) x.kind = o.kind; else x.n = 1; if (o.course) x.course = o.course; p.own.push(x); });
  Object.keys(r.ex).forEach(function (k) { p.ex[k] = r.ex[k]; });
  return p;
}
var api = { parse: parse, apply: apply, pick: pick, missing: missing, norm: norm, on: on, often: often, both: meetBoth, dt: dt, monday: monday, iso: iso };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpeakParse = api;
})(typeof window === 'undefined' ? this : window);

/* The student's Lab 1 review plan (study-plan.html) turned into real dates, a calendar file, and "which lab goes with this score".
 * Used by study-plan.html, student/index.html and student/my-grades.html. */
(function (root) {
  'use strict';
  var DAY = 864e5, WEEKS = { w2: 2, w3: 3, w5: 5, w9: 9, w13: 13 };
  function day(s) { return Math.round(Date.parse(s + 'T00:00:00Z') / DAY); }
  function iso(n) { return new Date(n * DAY).toISOString().slice(0, 10); }
  // The Monday of each slot, counted from the Monday of Lab 1. Summer and next year are fixed points after the term.
  function slots(labs) {
    var one = day(labs[0].week), y = Number(labs[0].week.slice(0, 4)), out = {}, k;
    for (k in WEEKS) out[k] = one + 7 * (WEEKS[k] - 1);
    out.summer = day(y + '-06-14'); out.year = out.w2 + 357;
    return out;
  }
  // chosen: [{k, how, monday}] in date order
  function chosen(plan, labs) {
    var s = slots(labs);
    return Object.keys(s).filter(function (k) { return plan && (plan[k] === 'recall' || plan[k] === 'reread'); })
      .map(function (k) { return { k: k, how: plan[k], monday: iso(s[k]) }; }).sort(function (a, b) { return a.monday < b.monday ? -1 : 1; });
  }
  // now: the chosen review whose week today is in. next: the first one still to come.
  function where(plan, labs, today) {
    var t = day(today), list = chosen(plan, labs);
    return {
      now: list.filter(function (x) { return t >= day(x.monday) && t < day(x.monday) + 7; })[0] || null,
      next: list.filter(function (x) { return day(x.monday) > t; })[0] || null
    };
  }
  // All-day events on the Wednesday of each chosen week
  function ics(plan, labs, url) {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BIOS101 Labs//Review plan//EN'];
    chosen(plan, labs).forEach(function (x) {
      var d = day(x.monday) + 2, f = function (n) { return iso(n).replace(/-/g, ''); };
      out.push('BEGIN:VEVENT', 'UID:lab1-' + x.k + '-' + f(d) + '@bios101-review', 'DTSTAMP:' + f(d) + 'T000000Z', 'DTSTART;VALUE=DATE:' + f(d), 'DTEND;VALUE=DATE:' + f(d + 1),
        'SUMMARY:Review BIOS101 Lab 1 from memory', 'DESCRIPTION:About 20 minutes. ' + url, 'URL:' + url,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Review BIOS101 Lab 1', 'TRIGGER:PT17H', 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    return out.join('\r\n') + '\r\n';
  }
  // The lab (or range of labs) a gradebook item is about. quizzes: the list in semester.json. null = no practice for it.
  function labOf(key, quizzes) {
    var m = /^(?:ex|prelab)(\d+)$/.exec(key), q;
    if (m) return m[1];
    if (key === 'mitosis') return '8';
    if (key === 'meiosis') return '9';
    if (key === 'exam1') return '1-5';
    if (key === 'exam2') return '6-10';
    m = /^quiz(\d+)$/.exec(key);
    if (!m) return null;
    q = (quizzes || []).filter(function (x) { return String(x.n) === m[1]; })[0];
    return q && q.covers ? String(q.covers) : null;
  }
  root.ReviewPlan = { chosen: chosen, where: where, ics: ics, labOf: labOf };
})(typeof window === 'undefined' ? globalThis : window);

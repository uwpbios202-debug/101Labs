/* The ladder of an idea: know, rebuild, explain, use. The fixed rules for the next visit, and what a student can say about an idea. Steps 5.2 and 5.4 of the study plan; described in docs/records.md.
 * No screen code and nothing is saved here, so node can test it (.claude-tools/test-ladder.mjs). Dates are "2027-03-01" in local time. Times are a design choice, not a law. */
(function (root) {
'use strict';
var STEPS = ['know', 'rebuild', 'explain', 'use'], TEST = 21;   // the delayed test: not before 21 days after the first visit
function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function at(k) { var a = String(k).split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
function plus(k, n) { var d = at(k); d.setDate(d.getDate() + n); return iso(d); }
function days(a, b) { return Math.round((at(b) - at(a)) / 864e5); }
function dayOf(r) { return iso(new Date(r.made)); }
function of(l, about) { return (l || []).filter(function (r) { return r && r.about === about && !r.draft; }).sort(function (a, b) { return a.made < b.made ? -1 : a.made > b.made ? 1 : 0; }); }
// One proof is good when it was right, and for "use" also the reason. A right guess with a wrong reason does not count
function good(p) { return !!p && !!p.right && (p.step !== 'use' || p.reason === true); }
// r = {step, right, reason, hint, missing (explain: how many of the three points), mixup}; o = {wait, due (of the visit before), today, end (last day of the semester)}
function next(r, o) {
  var w = o.wait || 7, longer = o.due && o.today < o.due ? w : w * 2, low = Math.min(7, w), s = r.step, i = STEPS.indexOf(s), out;
  if (s === 'know') out = r.right && !r.mixup ? ['rebuild', 7] : ['know', 3];                                      // only recognized: back within a week
  else if (r.mixup) out = [STEPS[i - 1], low];                                                                    // a mix-up: one step lower, and it is taught first
  else if (s === 'rebuild') out = !r.right ? ['know', low] : r.hint ? ['rebuild', Math.max(1, Math.round(w / 2))] : ['explain', longer];
  else if (s === 'explain') out = r.right ? ['use', longer] : r.missing === 1 ? ['explain', w] : ['rebuild', low];
  else out = !good(r) ? ['explain', low] : r.hint ? ['use', w] : ['use', longer];
  var due = plus(o.today, Math.max(1, out[1]));
  if (o.end && due > o.end && days(o.today, o.end) >= 14) due = plus(o.end, -7);                                    // once more at the end of the semester
  return { step: out[0], wait: days(o.today, due), due: due };
}
// What the page does now. test = the delayed test. teach = show the pictures first
function visit(about, proofs, review, today, hasTest) {
  var l = of(proofs, about), last = l[l.length - 1], step = review && STEPS.indexOf(review.step) > -1 ? review.step : 'know';
  var test = !!hasTest && l.length > 0 && !l.some(function (p) { return p.test; }) && days(dayOf(l[0]), today) >= TEST;
  return { step: test ? 'use' : step, test: test, first: !l.length, today: !!last && dayOf(last) === today, early: !!review && !!review.due && today < review.due, due: review ? review.due : '', testDay: l.length ? plus(dayOf(l[0]), TEST) : '',
    teach: !test && (!l.length || (!!last && (!good(last) || !!last.mixup) && STEPS.indexOf(step) <= STEPS.indexOf(last.step))) };
}
// The list of mix-ups: twice = it stays until a new case is solved after it
function mixed(about, proofs) {
  var c = {}; of(proofs, about).forEach(function (p) { (p.mixups || (p.mixup ? [p.mixup] : [])).forEach(function (m) { c[m] = (c[m] || 0) + 1; }); if (p.step === 'use' && good(p) && !p.hint) c = {}; });
  return Object.keys(c).filter(function (k) { return c[k] > 1; });
}
// Four things, never one number. The last try at a step counts
function standing(about, proofs) {
  var l = of(proofs, about), end = {}; l.forEach(function (p) { end[p.step] = p; });
  return { told: good(end.know), understand: good(end.rebuild) && !end.rebuild.hint, mixed: mixed(about, l), explain: good(end.explain), use: good(end.use) && !end.use.hint };
}
// Each kind of proof apart: when it was shown first, or ''
function kinds(about, proofs) {
  var l = of(proofs, about), k = { recognized: '', remembered: '', rebuilt: '', explained: '', used: '', newCase: '' }, cases = {};
  l.forEach(function (p) {
    if (!good(p) || p.hint) return; var d = dayOf(p); function set(n) { if (!k[n]) k[n] = d; }
    if (p.step === 'know') set('recognized'); if (days(dayOf(l[0]), d) >= 7) set('remembered'); if (p.step === 'rebuild') set('rebuilt'); if (p.step === 'explain') set('explained');
    if (p.step === 'use') { set('used'); if (p.test || Object.keys(cases).some(function (c) { return c !== p.case; })) set('newCase'); cases[p.case] = 1; }
  }); return k;
}
// The one of the list that was not used yet; else the one used longest ago
function pick(list, used) { var best = null, n = Infinity; list.forEach(function (x) { var i = used.lastIndexOf(x.id); if (i < n) { n = i; best = x; } }); return best; }
var api = { STEPS: STEPS, TEST: TEST, next: next, visit: visit, mixed: mixed, standing: standing, kinds: kinds, good: good, pick: pick, plus: plus, days: days, iso: iso, at: at, dayOf: dayOf, of: of };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ladder = api;
})(typeof window === 'undefined' ? this : window);

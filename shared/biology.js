/* My biology: what a student has shown, put together for the map (student/map.html), the take-home file (student/keep.html) and then and now. Steps 5.5, 5.7 and 5.8 of the study plan.
 * No screen code and nothing is saved here, so node can test it (.claude-tools/test-biology.mjs). Needs shared/ladder.js. The records are described in docs/records.md. */
(function (root) {
'use strict';
var L = root.Ladder || (typeof require === 'function' ? require('./ladder.js') : null);
var LONG = 42;   // days without a visit: "Time to rebuild this one". A design choice, not a law
function lab(p) { return +String(p).split('-')[0]; }   // manual page 5-13 = Lab 5
function begin(x) { return +(x.start || (x.labs || [])[0] || 0); }
// The day after which each lab is over: {1: "2027-02-03"}. day = the student's lab day, 0 to 6; not known: Friday
function over(labs, day) { var o = {}; (labs || []).forEach(function (l) { if (l.week) o[l.n] = L.plus(l.week, ((day === undefined || day === null || day === '' ? 5 : +day) + 6) % 7); }); return o; }
// ---- a link: it lights up only after the student explained, from memory, why the two belong together. The last try counts ----
// Its next visit (review.<link>): after a miss or after reading the answer = the next day, so the next try is from memory; after a good one = LONG days
function link(x, proofs, reviews, today) {
  var l = L.of(proofs, x.id).filter(function (p) { return p.step === 'explain'; }), p = l[l.length - 1], r = (reviews || []).filter(function (y) { return y.about === x.id; })[0], lit = !!p && !!p.right && !p.hint, due = r && r.due || '';
  return { link: x, lit: lit, since: lit ? L.dayOf(p) : '', old: lit && !!due && due <= today, open: !x.later && (!due || due <= today), due: due };
}
function linkNext(right, today) { var n = right ? LONG : 1; return { step: 'explain', wait: n, due: L.plus(today, n) }; }
// ---- the whole map. d = {list (shared/ideas.json), words (its words), over, today, all: true = after the course: every idea} ----
function build(d, proofs, texts, reviews) {
  var ends = {}, ideas = d.list.filter(function (x) { return x.kind === 'idea'; }), links = d.list.filter(function (x) { return x.kind === 'link'; }), told = {}; ideas.concat(d.words || []).forEach(function (x) { ends[x.id] = x; });
  proofs.concat((texts || []).filter(function (t) { return !t.draft; })).forEach(function (r) { told[r.about] = 1; });
  function done(n) { return d.all || (!!d.over[n] && d.over[n] <= d.today); }
  function here(x) { return !!x && (done(begin(x)) || !!told[x.id] || links.some(function (k) { return told[k.id] && (k.a === x.id || k.b === x.id); })); }
  var on = ideas.filter(here).map(function (x) { return x.id; });
  function both(k) { return [k.a, k.b].every(function (e) { return ends[e] && (ends[e].kind !== 'idea' || on.indexOf(e) > -1); }) && (!!told[k.id] || k.pages.some(function (p) { return done(lab(p)); })); }
  var L_ = links.filter(both).map(function (k) { return link(k, proofs, reviews, d.today); });
  return { ends: ends, links: L_, chains: (d.chains || []).filter(function (c) { return c.links.every(function (id) { return L_.some(function (k) { return k.link.id === id && k.lit; }); }); }),
    ideas: ideas.filter(function (x) { return on.indexOf(x.id) > -1; }).map(function (x) {
      var mine = L_.filter(function (k) { return k.link.a === x.id || k.link.b === x.id; }), ps = proofs.filter(function (p) { return p.about === x.id || mine.some(function (k) { return k.link.id === p.about; }); }).map(L.dayOf).sort(), last = ps[ps.length - 1] || '', r = (reviews || []).filter(function (y) { return y.about === x.id; })[0];
      return { idea: x, links: mine, words: L.of(texts, x.id), proofs: L.of(proofs, x.id), standing: L.standing(x.id, proofs), last: last, review: r || null, old: !!last && L.days(last, d.today) >= LONG && !(r && r.due > d.today) };
    }) };
}
// ---- then and now: the first and the newest explanation of the same thing, on different days ----
function thenNow(about, texts) {
  var l = L.of(texts, about), a = l[0], b = null; if (!a) return null; l.forEach(function (x) { if (L.dayOf(x) > L.dayOf(a)) b = x; });
  var same = l.filter(function (x) { return x.prompt && x.prompt === a.prompt && L.dayOf(x) > L.dayOf(a); }).pop();   // the same question again compares best
  return { then: a, now: same || b, same: !!same };
}
var api = { LONG: LONG, over: over, link: link, linkNext: linkNext, build: build, thenNow: thenNow, begin: begin };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Biology = api;
})(typeof window === 'undefined' ? this : window);

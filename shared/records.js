/* Records that outlive the course: explanations, proofs and reviews of a student, and the ideas and links they point to. Described in docs/records.md; change both together.
 * No screen code, so node can test it (.claude-tools/test-records.mjs). Not for bios101.studyPlan.v1. */
(function (root) {
'use strict';
var NOW = { idea: 1, link: 1, explanation: 1, proof: 1, review: 1 };   // today's version of each kind
// STEPS[kind][n] turns a record of version n into version n + 1. A step only adds or gives a new name
var STEPS = {}, HOW = ['made-of', 'causes', 'controls', 'needs', 'turns-into', 'changed-by', 'evidence-for'], LADDER = ['know', 'rebuild', 'explain', 'use'], n = 0;
function is(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function now() { return new Date().toISOString(); }
function fill(r) {   // version 0: saved before the version was written down
  if (!r.made) r.made = r.changed || ''; if (!r.changed) r.changed = r.made; if (!is(r.from)) r.from = { by: 'student', at: typeof r.from === 'string' ? r.from : '' }; return r;
}
function open(x) {
  if (!is(x) || typeof x.id !== 'string' || !x.id || !Object.prototype.hasOwnProperty.call(NOW, x.kind)) return null; var r = copy(x), v = Number(r.v) > 0 ? Number(r.v) : 0;
  if (v > NOW[r.kind]) return r;   // made by a newer page: leave it alone
  while (v < NOW[r.kind]) { r = v ? ((STEPS[r.kind] || {})[v] || function (y) { return y; })(r) : fill(r); r.v = ++v; } return r;
}
function make(kind, facts, from) {
  if (!NOW[kind]) throw new Error('No such kind of record: ' + kind); var t = now(), r = Object.assign({}, facts);
  if (kind === 'link' && HOW.indexOf(r.how) < 0) throw new Error('A link says how'); if ((kind === 'proof' || kind === 'review') && r.step && LADDER.indexOf(r.step) < 0) throw new Error('No such step: ' + r.step);
  if (!r.id) r.id = kind === 'review' && r.about ? 'review.' + r.about.replace(/^(idea|link)\./, '') : kind + '.' + Date.now().toString(36) + (++n).toString(36) + Math.random().toString(36).slice(2, 6);
  r.kind = kind; r.v = NOW[kind]; r.made = r.made || t; r.changed = t; r.from = is(from) ? { by: from.by || 'student', at: from.at || '' } : { by: 'student', at: '' }; return r;
}
// a name on the device: {v, list}. What cannot be opened stays in the list
function raw(name) { var x = null; try { x = JSON.parse(root.localStorage.getItem(name)); } catch (e) { /* start empty */ } return is(x) && Array.isArray(x.list) ? x : { v: 1, list: [] }; }
function load(name) { return raw(name).list.map(open).filter(Boolean); }
function save(name, r) {
  var x = raw(name), i = x.list.map(function (y) { return y && y.id; }).indexOf(r && r.id); if (!open(r)) return false; r = copy(r);
  if (!(r.v > NOW[r.kind])) r.changed = now(); if (i < 0) x.list.push(r); else x.list[i] = r; var s = JSON.stringify(x); try { root.localStorage.setItem(name, s); return root.localStorage.getItem(name) === s; } catch (e) { return false; }
}
// records from a take-home file (shared/keepfile.js looked at each one): added exactly as they are, only ids that are not here yet
function add(name, l) {
  var x = raw(name), ids = Object.create(null); x.list.forEach(function (y) { if (y && y.id) ids[y.id] = 1; }); l.forEach(function (r) { if (open(r) && !ids[r.id]) { ids[r.id] = 1; x.list.push(copy(r)); } });
  var s = JSON.stringify(x); try { root.localStorage.setItem(name, s); return root.localStorage.getItem(name) === s; } catch (e) { return false; }
}
function byId(list, id) { return list.filter(function (r) { return r.id === id; })[0] || null; }
var api = { make: make, open: open, load: load, save: save, add: add, byId: byId, NOW: NOW, STEPS: STEPS, HOW: HOW, LADDER: LADDER };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; api.use = function (r) { root = r; }; } else root.Records = api;
})(typeof window === 'undefined' ? this : window);

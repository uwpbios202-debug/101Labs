/* Step pages of Labs 6 to 10. On top of ../../02_Eukaryotes/prelab/mastery.js (load that first). A general copy of 05_Lipids/bench5.js, which stays as it is.
 * How to use it: docs/labs6-10-kit.md. Raise ?v= in the pages when this changes. */
(function () {
'use strict';
var esc = Mastery.esc, S, A, C, flash = {}, wantFocus = false, pads = {}, models = {}, miss = {}, picked = {}, opened = {};
var FOLDER = { 6: '06_Photosynthetic_Pigments', 7: '07_Nucleic Acids', 8: '08_Mitosis', 9: '09_Meiosis', 10: '10_Genetics' };
var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !/[?&]live=1/.test(location.search);
function el(id) { return document.getElementById(id); }
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function att(t) { return esc(t).replace(/"/g, '&quot;'); }
// our own short texts may hold <i>, <b>, <sub>, <sup>, <em>, <mark>, <br>; everything else is shown as typed
function rich(t) { return esc(t === undefined || t === null ? '' : t).replace(/&lt;(\/?(?:i|b|em|sub|sup|mark|br))&gt;/g, '<$1>'); }
function plain(t) { return String(t).replace(/<\/?(?:i|b|em|sub|sup|mark|br)>/g, ''); }
function quote(q) { return '<div class="quote">“' + rich(q.t) + '”<small>Lab manual p. ' + esc(q.p) + '</small></div>'; }
function val(id) { var v = S.v[id]; return v === undefined || v === null || typeof v === 'object' ? '' : String(v); }
function toNum(t) { t = String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, ''); t = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN; }
function num(id) { return toNum(val(id)); }
function root(lab) { if (typeof lab === 'string' && lab.indexOf('/') > -1) return lab; return '/101Labs/' + encodeURIComponent(FOLDER[lab] || '') + '/'; }

// ---- answers that wait for Stephen ----
function approved(lab) { return !!(window.LabApproved || {})[lab]; }
function live(it, lab) { return !it.draft || approved(lab || C.lab) || LOCAL; }
function mark(it) { return it.draft && !approved(C.lab) && LOCAL ? '<p class="draft"><b>Draft answer</b>' + (it.src ? ' (' + esc(it.src) + ')' : '') + '. Students do not see it until Stephen approves it.</p>' : ''; }
var WAIT = '<p class="wait">The answer is still being checked by your instructor. Yours is saved.</p>';
function shown(lab) { return approved(lab) || LOCAL; }   // our own unapproved answers can be seen here
function hides(it) {   // is there an answer that the student does not see?
  if (it.guess || it.why === false || /^(act|explore|html|draw|grid|cmp)$/.test(it.type)) return false;
  if (/^(match|label|order|beads)$/.test(it.type)) return true;
  if (it.type === 'table') return it.rows.some(function (r) { return r.some(function (x) { return x && typeof x === 'object' && x.id && (x.a !== undefined || !!x.check); }); });
  return it.a !== undefined || !!(it.key || it.read || it.check || it.type === 'model' || (it.x && it.type !== 'text'));
}
function strip(it) {   // the same item without anything that tells the answer (`tell` stays: the page wants it said)
  var c = {}, k; for (k in it) c[k] = it[k]; c.hid = hides(it);
  ['a', 'x', 'key', 'read', 'check', 'hints', 'hint', 'quote2', 'most', 'after', 'sure', 'tol'].forEach(function (n) { delete c[n]; });
  if (c.type === 'pick') { c.type = 'ask'; delete c.quote; }
  if (c.type === 'num') c.any = true;
  if (c.type === 'table') c.rows = c.rows.map(function (r) { return r.map(function (x) { return x && typeof x === 'object' && x.id ? strip(x) : x; }); });
  c.off = true; return c;
}
function seed(id) { var s = 7, k; for (k = 0; k < id.length; k++) s = (s * 31 + id.charCodeAt(k)) >>> 0; return s; }
function shuffled(n, id) {   // the same order at every visit
  var a = [], s = seed(String(id)), k, j, t; for (k = 0; k < n; k++) a.push(k);
  for (k = n - 1; k > 0; k--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; j = (s >>> 8) % (k + 1); t = a[k]; a[k] = a[j]; a[j] = t; }
  if (n > 1 && a.every(function (x, i) { return x === i; })) a.push(a.shift());
  return a;
}
function prep(cfg) {   // once per list of steps: mixed choices, drafts
  if (cfg.prepped) return cfg; cfg.prepped = true;
  var all = [], ids = {}, twice = [], gone = {}, by = {}, dr = cfg.drafts = cfg.drafts || {};
  cfg.steps.concat(cfg.sheet || []).forEach(function (st) { (st.seq || []).forEach(function (it) { all.push(it); if (ids[it.id]) twice.push(it.id); ids[it.id] = 1; (it.spots || []).forEach(function (p) { if (p.ask) { p.ask.type = p.ask.type || 'spotask'; all.push(p.ask); } }); }); });
  all.forEach(function (it) {
    by[it.id] = it; if (it.type === 'order') groups(it);
    if (!live(it, cfg.lab) && hides(it)) gone[it.id] = 1;
    if (it.type === 'table') cells(it).forEach(function (c) { by[c.id] = c; if (!live(c, cfg.lab) || gone[it.id]) gone[c.id] = 1; });
    if (it.type === 'explore') it.spots.forEach(function (p) { by[p.id] = by[p.id] || p; if (!live(p, cfg.lab)) gone[p.id] = 1; });
  });
  cfg.steps.forEach(function (st) { (st.items || []).forEach(function (it) { by[it.id] = it; if (!live(it, cfg.lab)) gone[it.id] = 1; }); });
  all.forEach(function (it) { if (it.type === 'cmp' && it.opts === true) it.opts = (by[it.of] || {}).opts; });
  function skip(it) {   // looks back at an answer that is hidden here
    return [].concat(it.needs || [], it.type === 'cmp' ? it.of : []).some(function (id) { if (!by[id] && it.needs && window.console) console.warn(it.id + ' needs ' + id + ': no such item on this page'); return gone[id]; });
  }
  if (twice.length && window.console) console.warn('Two items with the same id: ' + twice.join(', '));
  var asked = all.filter(function (it) { return /^(ask|pick|spotask)$/.test(it.type) && typeof it.a === 'number'; });
  if (asked.length && asked.every(function (it) { return it.a === 0; })) asked.forEach(function (it) { if (!it.keep) it.ord = shuffled(it.opts.length, it.id); });
  function one(it) {
    if (it.spots) it.spots.forEach(function (p) { if (p.ask && !live(p.ask, cfg.lab)) p.ask = strip(p.ask); });
    if (it.type === 'table') it.rows = it.rows.map(function (r) { return r.map(function (x) { return x && typeof x === 'object' && x.id && !live(x, cfg.lab) ? strip(x) : x; }); });
    return live(it, cfg.lab) ? it : strip(it);
  }
  cfg.steps.concat(cfg.sheet || []).forEach(function (st) {
    if (st.items) {
      var on = st.items.filter(function (it) { return live(it, cfg.lab); });
      st.items.forEach(function (it) { if (!live(it, cfg.lab)) dr[it.id] = 1; });
      if (on.length < st.items.length && !on.length) { st.seq = (st.seq || []).concat(st.items.map(function (it) { return { id: it.id, type: 'ask', lead: it.lead || st.name, q: it.q, opts: it.opts, draft: true, a: 0, ord: shuffled(it.opts.length, it.id) }; })); delete st.items; }
      else st.items = on;
    }
    if (st.seq) {
      var n = st.seq.length; st.seq = st.seq.filter(function (it) { if (!skip(it)) return true; dr[it.id] = 1; if (it.type === 'table') cells(it).forEach(function (c) { dr[c.id] = 1; }); return false; }).map(one);
      if (n && !st.seq.length) st.doneMsg = 'This step opens when your instructor has checked the answers. Go on.';
    }
  });
  return cfg;
}
function groups(it) {   // list: ['a', ['b', 'c'], 'd'] = b and c may stand in either order; saved numbers count the flat list
  if (it.grp || !it.list.some(Array.isArray)) return; var l = [], g = [];
  it.list.forEach(function (x, i) { [].concat(x).forEach(function (t) { l.push(t); g.push(i); }); }); it.list = l; it.grp = g;
}
function inPlace(it, k, i) { return it.list[k] === it.list[i] || (!!it.grp && it.list.some(function (t, m) { return it.grp[m] === it.grp[i] && t === it.list[k]; })); }
function either(it) {   // the line that says which steps have no fixed order
  if (!it.grp) return ''; var by = {}; it.grp.forEach(function (g, i) { (by[g] = by[g] || []).push(it.list[i]); });
  return Object.keys(by).filter(function (g) { return by[g].length > 1; }).map(function (g) { return '<p>These may stand in either order: <b>' + by[g].map(rich).join('</b>, <b>') + '</b>.</p>'; }).join('');
}
function items(cfg) {   // every question of a page, also the small ones inside a picture
  var l = []; cfg.steps.concat(cfg.sheet || []).forEach(function (st) {
    (st.items || []).forEach(function (it) { l.push(it); if (it.follow) l.push(it.follow); });
    (st.seq || []).forEach(function (it) { l.push(it); (it.spots || []).forEach(function (p) { if (p.ask) l.push(p.ask); }); });
  }); return l;
}
function cells(it) { var l = []; it.rows.forEach(function (r) { r.forEach(function (x, i) { if (typeof x === 'string' && i) l.push({ id: x, row: r[0], col: it.cols[i] }); else if (x && x.id) { x.row = r[0].text || r[0]; x.col = it.cols[i]; l.push(x); } }); }); return l; }
function checked(it) {
  if (it.off) return false;
  if (/^(ask|pick|spotask)$/.test(it.type)) return typeof it.a === 'number' && !it.most;
  if (it.type === 'num') return !it.any && (it.a !== undefined || !!it.check);
  if (it.type === 'table') return cells(it).some(function (c) { return c.a !== undefined || c.check; });
  if (it.type === 'order') return !it.guess;
  if (it.type === 'spot') return it.a !== undefined;
  return it.type === 'match' || it.type === 'label' || it.type === 'beads';
}
// Finished, sure and right are three different things
function score(s, cfg) {
  var r = { done: 0, of: 0, right: 0, checked: 0, sure: { guess: 0, think: 0, sure: 0 }, sureMissed: [] };
  s = { v: o(s.v), done: o(s.done), first: o(s.first), sure: o(s.sure), ans: o(s.ans) };
  items(cfg).forEach(function (it) {
    var a = o(s.ans[it.id]), m = !it.type, end = m ? a.done : s.done[it.id] || (it.type === 'spotask' && s.v[it.id] !== undefined), first = m ? a.first : s.first[it.id], su = m ? a.sure : s.sure[it.id];
    if (it.type === 'spotask') { if (first !== undefined) { r.checked++; if (first) r.right++; } return; }
    r.of++; if (end) r.done++;
    if (su && r.sure[su] !== undefined) r.sure[su]++;
    if (first !== undefined && (m || checked(it))) { r.checked++; if (first) r.right++; else if (su === 'sure') r.sureMissed.push(it); }
  }); return r;
}

// ---- the student compares what they thought with what is true (Stephen, 12/27/2026: tried on Lab 9 first; add a lab number here when its guesses have a truth) ----
// cmp: truth = number of the right option of the guess, or now = the text to compare a written guess with. ask that is a guess: truth, after = the item that shows it. table: left(b) = how many are still wrong
var LEARN = { 9: 1 }, ret = null;
function learn() { return !!C && !!LEARN[C.lab]; }
function guessed(it) { return (it.type === 'ask' && it.a === undefined && it.why === false) || (it.type === 'order' && !!it.guess) || (it.type === 'text' && /guess/i.test(it.lead || '')); }
function truthOf(it) {   // null, or { ok, text } once the student has seen the answer
  var c = null; if (it.truth !== undefined && S.done[it.after]) return { ok: +S.v[it.id] === it.truth, text: it.opts[it.truth] };
  C.steps.forEach(function (st) { (st.seq || []).forEach(function (x) { if (x.type === 'cmp' && x.of === it.id && S.done[x.id]) c = x; }); });
  return c && c.truth !== undefined && it.opts ? { ok: +S.v[it.id] === c.truth, text: it.opts[c.truth] } : null;
}
function felt(it, ok) {   // what the student felt, beside what came out
  if (!learn() || !S.sure[it.id]) return ''; var su = S.sure[it.id], f = S.first[it.id];
  if (!ok) return su === 'sure' ? ' <b>You felt sure, so this is one to study.</b>' : '';
  return su === 'sure' && f === false ? ' <b>You felt sure, but missed it first. It comes back on the last step.</b>' : su === 'guess' && f ? ' <b>You were guessing. Read the reason once more.</b>' : '';
}
function open2(it) { return /^(ask|pick|num|match|label|order|spot)$/.test(it.type); }   // can be answered again from an empty question
function again(it, i) {   // from "Look back" to one question, and back
  var f = S.first[it.id], su = S.sure[it.id]; ret = { id: it.id, step: S.step };
  if (open2(it)) { wipe(S, it); S.rs = o(S.rs); S.rs[it.id] = Date.now(); if (f !== undefined) S.first[it.id] = f; if (su) S.sure[it.id] = su; delete flash[it.id]; delete miss[it.id]; }
  S.v[it.id + '_2'] = 'again'; S.at = it.id; wantFocus = true; A.save(); A.go(i);
}
function cur(st) { return st.seq.filter(function (x) { return x.id === S.at; })[0] || st.seq.filter(function (x) { return !S.done[x.id]; })[0] || null; }
function stepDone(st) {
  if (st.finished) return !!st.finished(S);
  if (st.seq) return st.seq.every(function (x) { return S.done[x.id]; });
  if (st.items) return st.items.length > 0 && st.items.every(function (x) { return S.ans[x.id] && S.ans[x.id].done; });
  return false;
}
function ticked(it) { return it.list.filter(function (k) { return S.ticks[k[0]]; }).length; }
function brief(it) {
  var v = S.v[it.id];
  if (it.type === 'text' || it.type === 'cmp') return val(it.id) || '(left blank)';
  if (it.type === 'num') return val(it.id) + ' ' + (it.unit || '');
  if (learn() && it.type === 'ask' && guessed(it) && v !== undefined) { var t = truthOf(it); return 'you guessed: ' + plain(it.opts[+v] || '') + (t ? t.ok ? '. You were right' : '. Now you know: ' + plain(t.text) : ''); }
  if (it.type === 'pick' || it.type === 'ask') return v === undefined ? '' : (it.pre || '') + plain(it.opts[+v] || '');
  if (it.type === 'draw') return ticked(it) ? ticked(it) + ' of ' + it.list.length + ' labels' : 'labels not checked yet';
  if (it.type === 'grid') return it.boxes.filter(function (b) { return val(b[0]).trim(); }).length + ' of ' + it.boxes.length + ' written';
  if (it.brief) return it.brief(b5);
  if (it.type === 'table') { var c = cells(it); return c.filter(function (x) { return val(x.id).trim(); }).length + ' of ' + c.length + ' boxes'; }
  if (S.v[it.id + '_r'] === 'Not yet') return 'left for now';
  if (it.type === 'match') return Object.keys(o(v)).length + ' of ' + it.pairs.length + ' pairs';
  if (it.type === 'label') return Object.keys(o(v)).length + ' of ' + it.spots.length + ' names';
  if (it.type === 'explore') return Object.keys(o(v)).length + ' of ' + it.spots.length + ' opened';
  if (it.type === 'order') return (Array.isArray(v) ? v : []).map(function (i) { return plain(it.list[i] || ''); }).join(' → ');
  if (it.type === 'spot') return ((it.spots.filter(function (p) { return p.id === v; })[0]) || {}).name || '';
  return '';
}
function hintsHtml(it) {
  var n = S.hint[it.id] | 0;
  return (it.hints || []).slice(0, n).map(function (x, i) { return '<p class="msg">Hint ' + (i + 1) + (typeof x === 'string' ? ': ' + rich(x) + '</p>' : ':</p>' + quote(x)); }).join('');
}
function hintBtn(it) { var n = S.hint[it.id] | 0; return it.hints && n < it.hints.length ? '<button type="button" data-bhint>' + (n ? 'Another hint' : 'Give me a hint') + '</button>' : ''; }
function leave(it) { return miss[it.id] > 2 ? '<button type="button" data-leave>Leave it for now</button>' : ''; }
function under(it, say) {   // after a miss: the message, the hints so far, more help
  var f = flash[it.id], h = '';
  if (f === 'no' || say) h += '<p class="msg bad" role="alert">Not yet. ' + (say ? rich(say) : it.hint ? 'Hint: ' + rich(it.hint) : it.hints ? 'Use the hint and try again.' : 'Try again.') + felt(it, false) + '</p>';
  h += hintsHtml(it); var b = hintBtn(it) + leave(it);
  return h + (b ? '<div class="row">' + b + '</div>' : '');
}
function good(it, more) { return '<p class="msg ok" role="status">Yes. ' + rich(it.x || '') + felt(it, true) + '</p>' + (more || '') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>'; }
function picHtml(p, over, cls) {
  if (!p) return '';
  if (typeof p === 'string') p = { svg: p };
  return '<figure class="pic' + (cls ? ' ' + cls : '') + '" style="max-width:' + (p.max || p.w || 560) + 'px"><div class="pw">' + (p.svg ? '<div class="ps"' + (p.alt ? ' role="img" aria-label="' + att(p.alt) + '"' : '') + '>' + p.svg + '</div>' : '<img src="' + att(p.src) + '" alt="' + att(p.alt || '') + '"' + (p.w ? ' width="' + p.w + '"' : '') + (p.h ? ' height="' + p.h + '"' : '') + '>') + (over || '') + '</div>' + (p.credit ? '<figcaption>' + rich(p.credit) + '</figcaption>' : '') + '</figure>';
}
function no(p, i) { return p.n || i + 1; }   // a spot may carry its own number: one structure, one number in every item
function spotBtn(p, i, cls, label, txt, attr) { return '<button type="button" class="dot ' + cls + '" style="left:' + p.x + '%;top:' + p.y + '%" ' + attr + ' aria-label="' + att(label) + '"><span aria-hidden="true">' + txt + '</span></button>'; }
function opts(it, attr, over, chosen, lock) {
  return '<div class="row">' + (it.ord || it.opts.map(function (x, i) { return i; })).map(function (i) { return '<button type="button" class="opt' + (over && i === it.a ? ' yes' : '') + '" data-' + attr + '="' + i + '"' + (chosen !== undefined ? ' aria-pressed="' + (String(chosen) === String(i)) + '"' : '') + (lock ? ' disabled' : '') + '>' + (over && i === it.a ? '✓ ' : '') + rich(it.opts[i]) + '</button>'; }).join('') + '</div>';
}
function askQ(it) { return it.q ? '<p class="ask">' + (it.mark ? rich(it.q).replace(it.mark, '<mark>' + it.mark + '</mark>') : rich(it.q)) + '</p>' : ''; }
function twoCols(a, b) { return a ? '<div class="pq"><div>' + a + '</div><div>' + b + '</div></div>' : b; }

// ---- the new kinds: match, order, spot, label, explore, table ----
function pairsOk(it) { var v = o(S.v[it.id]); return it.pairs.every(function (p, i) { return v[i] === p[1]; }); }
function names(list, extra, id) { var l = []; list.concat(extra || []).forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); }); return shuffled(l.length, id).map(function (i) { return l[i]; }); }
function nextFree(keys, v) { return keys.filter(function (k) { return v[k] === undefined; })[0]; }
function matchHtml(it) {
  var v = o(S.v[it.id]), keys = it.pairs.map(function (p, i) { return String(i); }), over = !it.off && pairsOk(it), at = over ? '' : v[picked[it.id]] === undefined || it.off ? picked[it.id] || nextFree(keys, v) : nextFree(keys, v), full = !nextFree(keys, v);
  var h = askQ(it) + '<ul class="mt">' + it.pairs.map(function (p, i) {
    var k = String(i), mine = v[k];
    return '<li' + (at === k ? ' class="on"' : '') + '><button type="button" data-left="' + k + '" aria-pressed="' + (at === k) + '"' + (over || (!it.off && mine !== undefined) ? ' disabled' : '') + '>' + rich(p[0]) + '</button><span class="to" aria-hidden="true">→</span><b>' + (mine !== undefined ? (it.off ? '' : '✓ ') + rich(mine) : at === k ? '<i>pick below</i>' : '…') + '</b></li>'; }).join('') + '</ul>';
  if (over) return h + good(it);
  var l = h; h = '';
  if (at !== undefined && at !== '') h += '<p class="q">Which one goes with “' + rich(it.pairs[at][0]) + '”?</p>';
  h += '<div class="row chips">' + names(it.pairs.map(function (p) { return p[1]; }), it.extra, it.id).map(function (n) {
    var need = it.pairs.filter(function (p) { return p[1] === n; }).length, got = keys.filter(function (k) { return v[k] === n; }).length;
    return '<button type="button" data-right="' + att(n) + '"' + (!it.off && need && got >= need ? ' disabled' : '') + '>' + rich(n) + '</button>'; }).join('') + '</div>';
  return twoCols(l, h + (it.off && full ? '<div class="row"><button type="button" class="go" data-ok5>Save and go on</button></div>' : under(it)));
}
function labelHtml(it) {
  var v = o(S.v[it.id]), keys = it.spots.map(function (p) { return p.id; }), over = !it.off && it.spots.every(function (p) { return v[p.id] === p.name; }), full = !nextFree(keys, v);
  var at = over ? '' : (it.off ? picked[it.id] : v[picked[it.id]] === undefined && picked[it.id]) || nextFree(keys, v);
  var dots = it.spots.map(function (p, i) { return spotBtn(p, i, (at === p.id ? 'on' : '') + (v[p.id] ? ' ok' : ''), 'Structure ' + no(p, i) + (v[p.id] ? ': ' + plain(v[p.id]) : at === p.id ? ', picked' : ', no name yet'), no(p, i), 'data-left="' + p.id + '"' + (over || (!it.off && v[p.id]) ? ' disabled' : '')); }).join('');
  var list = '<ol class="lbs">' + it.spots.map(function (p, i) { return '<li' + (at === p.id ? ' class="on"' : '') + '><b class="n">' + no(p, i) + '</b> ' + (v[p.id] ? (it.off ? '' : '✓ ') + rich(v[p.id]) : at === p.id ? '<b>' + (it.pickme || 'pick its name') + '</b>' : '…') + '</li>'; }).join('') + '</ol>';
  if (over) return askQ(it) + twoCols(it.after ? picHtml(it.after) : picHtml(it.pic, dots), list + good(it));
  var h = list + (at ? '<p class="q">' + (it.what || 'What is number #?').replace('#', no(it.spots[keys.indexOf(at)], keys.indexOf(at))) + '</p>' : '') + '<div class="row chips">' + names(it.spots.map(function (p) { return p.name; }), it.extra, it.id).map(function (n) {
    var need = it.spots.filter(function (p) { return p.name === n; }).length, got = keys.filter(function (k) { return v[k] === n; }).length;
    return '<button type="button" data-right="' + att(n) + '"' + (!it.off && need && got >= need ? ' disabled' : '') + '>' + rich(n) + '</button>'; }).join('') + '</div>' +
    (it.off && full ? '<div class="row"><button type="button" class="go" data-ok5>Save and go on</button></div>' : under(it));
  return askQ(it) + twoCols(picHtml(it.pic, dots), h);
}
function orderHtml(it) {
  var v = Array.isArray(S.v[it.id]) ? S.v[it.id] : [], free = it.off || it.guess, f = flash[it.id], over = !free && (f === 'yes' || (S.done[it.id] && S.v[it.id + '_r'] !== 'Not yet')) && rightOrder(it, v), n = it.list.length;
  var h = askQ(it) + '<div class="beside' + (v.length ? '' : ' none') + '"><ol class="ord">' + v.map(function (k, i) {
    var okHere = f === 'no' && inPlace(it, k, i);
    return '<li' + (okHere || over ? ' class="ok"' : '') + '><b class="n">' + (i + 1) + '</b><span>' + (okHere || over ? '✓ ' : '') + rich(it.list[k]) + '</span>' + (over ? '' : '<button type="button" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move up: ' + att(plain(it.list[k])) + '">↑</button><button type="button" data-down="' + i + '"' + (i < v.length - 1 ? '' : ' disabled') + ' aria-label="Move down: ' + att(plain(it.list[k])) + '">↓</button><button type="button" data-out="' + i + '" aria-label="Take out: ' + att(plain(it.list[k])) + '">✕</button>') + '</li>'; }).join('') + '</ol>';
  if (over) return h + '</div>' + either(it) + good(it);
  var pool = shuffled(n, it.id).filter(function (k) { return v.indexOf(k) < 0; });
  if (pool.length) h += '<div><p class="q">' + (v.length ? 'Tap what comes next (number ' + (v.length + 1) + '):' : 'Tap what comes first:') + '</p><div class="row chips">' + pool.map(function (k) { return '<button type="button" data-in="' + k + '">' + rich(it.list[k]) + '</button>'; }).join('') + '</div></div></div>';
  else h += '<button type="button" class="go" ' + (free ? 'data-ok5>Save my order' : 'data-order>Check my order') + '</button></div>';
  if (f === 'no') h += under(it, v.filter(function (k, i) { return inPlace(it, k, i); }).length + ' of ' + n + ' are in the right place (✓). ' + (it.hint || ''));
  else h += under(it);
  return h;
}
function rightOrder(it, v) {
  if (!Array.isArray(v) || v.length !== it.list.length) return false;
  if (!it.grp) return v.every(function (k, i) { return it.list[k] === it.list[i]; });
  function per(l) { var by = {}; l.forEach(function (t, i) { (by[it.grp[i]] = by[it.grp[i]] || []).push(t); }); return JSON.stringify(Object.keys(by).map(function (g) { return by[g].sort(); })); }
  return per(v.map(function (k) { return it.list[k]; })) === per(it.list);
}
function spotHtml(it) {
  var v = S.v[it.id], want = [].concat(it.a === undefined ? [] : it.a), over = !it.off && want.length && want.indexOf(v) > -1 && (flash[it.id] === 'yes' || S.done[it.id]), hide = it.dots === false;
  var p = picHtml(it.pic, it.spots.map(function (s, i) { var me = v === s.id; return '<button type="button" class="dot' + (hide ? ' ghost' : '') + (over && want.indexOf(s.id) > -1 ? ' ok' : me ? ' on' : '') + '" style="left:' + s.x + '%;top:' + s.y + '%' + (hide ? ';width:' + 2 * (s.r || 5) + '%' : '') + '" data-spot="' + s.id + '" aria-label="Place ' + (i + 1) + (me ? ', picked' : '') + '"' + (over ? ' disabled' : '') + '><span aria-hidden="true">' + (over && want.indexOf(s.id) > -1 ? '✓' : hide ? '' : i + 1) + '</span></button>'; }).join(''), 'tapme');
  return twoCols(p, askQ(it) + (over ? good(it) : '<p class="how">Tap the place on the picture.</p>' + under(it)));
}
function exploreHtml(it) {
  var v = o(S.v[it.id]), n = it.spots.filter(function (p) { return v[p.id]; }).length, need = typeof it.need === 'number' ? it.need : it.spots.length, at = opened[it.id], p = it.spots.filter(function (x) { return x.id === at; })[0];
  var dots = it.spots.map(function (s, i) { return s.x === undefined ? '' : spotBtn(s, i, (at === s.id ? 'on' : '') + (v[s.id] ? ' ok' : ''), plain(s.name) + (v[s.id] ? ', opened' : ''), no(s, i), 'data-see="' + s.id + '" aria-pressed="' + (at === s.id) + '"'); }).join('');
  var h = '<div class="row chips tabs">' + it.spots.map(function (s, i) { return '<button type="button" data-see="' + s.id + '" aria-pressed="' + (at === s.id) + '"><b class="n">' + no(s, i) + '</b> ' + rich(s.name) + (v[s.id] ? ' ✓' : '') + '</button>'; }).join('') + '</div>';
  if (p) {
    h += '<div class="see" id="seeBox" tabindex="-1"><h3>' + rich(p.name) + (p.fn && !v[p.id] ? ': what is the function?' : '') + '</h3>';
    var a = p.ask, mine = a && S.v[a.id], f = a && flash[a.id];
    if (a && !v[p.id]) {
      h += askQ(a) + opts(a, 'sq', false, mine) + (f === 'no' ? '<p class="msg bad" role="alert">Not yet. ' + (a.hint ? 'Hint: ' + rich(a.hint) : 'Try again.') + '</p>' : '') + mark(a);
    } else h += (a && a.a !== undefined ? '<p class="msg ok">✓ ' + (p.fn ? '<b>Function:</b> ' + rich(p.fn) : rich(a.opts[a.a])) + (a.x ? '. ' + rich(a.x) : '') + '</p>' : a && a.off && mine !== undefined ? '<p>You chose: <b>' + rich(a.opts[+mine] || '') + '</b></p>' + (a.tell ? '<p class="msg">' + rich(a.tell) + '</p>' : a.hid ? WAIT : '') : '') + (typeof p.html === 'function' ? p.html(b5) : p.html || '');
    h += '</div>';
  } else h += '<p class="how">' + (n >= need && it.howDone || it.how || 'Tap a number on the picture, or a name.') + '</p>';
  h += n >= need ? '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>' : '<p class="tiny">' + n + ' of ' + need + ' opened.</p>';
  return askQ(it) + twoCols(picHtml(it.pic, dots), h);
}
function cellHtml(c, bad) {
  if (c === undefined || c === null) return '';
  if (typeof c === 'string') c = { id: c };
  if (c.text !== undefined) return rich(c.text);
  if (c.calc) return '<span data-calc="' + (calcs.push(c.calc) - 1) + '">' + esc(c.calc(b5)) + '</span>';
  var name = 'aria-label="' + att(plain((c.row || '') + ', ' + (c.col || ''))) + '"' + (bad && bad[c.id] ? ' class="cellin bad" aria-invalid="true"' : ' class="cellin"'), v = val(c.id);
  if (c.opts) return '<select data-v="' + c.id + '" ' + name + '><option value=""></option>' + c.opts.map(function (x, i) { return '<option value="' + i + '"' + (v === String(i) ? ' selected' : '') + '>' + esc(plain(x)) + '</option>'; }).join('') + '</select>';
  return '<input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-v="' + c.id + '" ' + name + (typeof c.a === 'number' ? ' inputmode="decimal"' : '') + ' placeholder="' + att(c.ph || '') + '" value="' + att(v) + '">' + (c.unit ? ' ' + rich(c.unit) : '');
}
var calcs = [];
function cellBad(c, b) {   // '' or what to do
  var t = val(c.id).trim();
  if (c.a === undefined && !c.check) return '';
  if (!t) return 'Fill in this box.';
  if (c.check) return c.check(c.opts || isNaN(toNum(t)) ? t : toNum(t), b || b5) || '';
  var h = c.hint || 'Look again.';
  if (c.opts) return +t === c.a ? '' : h;
  if (typeof c.a === 'number') return isNaN(toNum(t)) ? 'Type a number.' : Math.abs(toNum(t) - c.a) <= (c.tol || 0) + 1e-9 ? '' : h;
  function n(x) { return String(x).toLowerCase().replace(/[.\s]+$/, '').replace(/^\s+/, '').replace(/\s+/g, ' '); }
  return [].concat(c.a).some(function (x) { return n(x) === n(t); }) ? '' : h;
}
function tableHtml(it, all) {
  cells(it); calcs = [];
  var f = flash[it.id], bad = f && typeof f === 'object' ? f : null, h = askQ(it) + (it.more ? '<p>' + it.more + '</p>' : '');
  h += '<div class="beside"><div class="tbl"><table class="fill">' + (it.caption ? '<caption>' + rich(it.caption) + '</caption>' : '') + '<thead><tr>' + it.cols.map(function (c) { return '<th scope="col">' + rich(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    it.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + cellHtml(typeof c === 'string' ? all.filter(function (x) { return x.id === c; })[0] : c, bad) + '</td>' : '<th scope="row">' + rich(c.text || c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><button type="button" class="go" data-table>' + (checked(it) ? 'Check' : 'Save and go on') + '</button></div>';
  if (bad && !bad['#']) h += '<div class="msg bad" role="alert"><p>Not yet. Look at the boxes with a red dashed line:</p><ul>' + all.filter(function (c) { return bad[c.id]; }).slice(0, 4).map(function (c) { return '<li><b>' + rich([c.row, c.col].filter(Boolean).join(', ')) + ':</b> ' + rich(bad[c.id]) + '</li>'; }).join('') + '</ul></div>';
  if (f === 'few') h += '<p class="msg bad" role="alert">Fill in at least ' + it.need + ' boxes first. Or tap again to go on.</p>';
  var b = hintBtn(it) + leave(it); return h + hintsHtml(it) + (b ? '<div class="row">' + b + '</div>' : '');
}

function open(it) {
  var h = '<p class="q" id="nowLead" tabindex="-1">' + rich(it.lead) + '</p>', f = flash[it.id] || '';
  if (o(S.re)[it.id] && !S.done[it.id]) h += '<p class="msg" role="status">You changed something that this question uses. Check your answer again.</p>';
  var fig = figFirst(it) ? it.html : '';   // it goes into the left column
  h += it.html && !fig ? '<div class="ih">' + (typeof it.html === 'function' ? it.html(b5) : it.html) + '</div>' : '';
  if (it.sure && !it.off && !S.sure[it.id] && !S.done[it.id]) return h + twoCols(fig || (learn() && it.pic && it.type !== 'spot' && it.type !== 'label' ? picHtml(it.pic, it.over) : ''), (learn() ? (it.quotes || []).map(quote).join('') : '') + askQ(it) + (learn() && it.label ? '<p class="ask">' + rich(it.label) + '</p>' : '') + '<p>First: how sure are you that you can answer this?</p><div class="row"><button type="button" data-surely="guess">Guessing</button><button type="button" data-surely="think">Think so</button><button type="button" data-surely="sure">Sure</button></div>');
  if (it.type !== 'act' && it.type !== 'num' && it.quotes) h += it.quotes.map(quote).join('');
  var p = it.pic && !/^(spot|label|explore)$/.test(it.type) ? picHtml(it.pic, it.over) : fig;
  return h + twoCols(p, (it.type === 'cmp' && it.list && learn() ? '' : it.text || '') + body(it, f) + (!it.tell && waits(it) ? WAIT : '')) + mark(it) + (it.below ? '<div class="ih">' + it.below(b5) + '</div>' : '');   // text = html beside the picture; below = a long table to look at, under the question so its box is on the screen
}
function waits(it) { return !!it.hid || (it.type === 'ask' && it.a === undefined && it.why !== false && !it.off); }   // no answer can be shown for it
function told(it) { return it.off && !!it.tell && S.v[it.id] !== undefined; }
function body(it, f) {
  var h = '';
  if (it.type === 'act') {
    h += (it.quotes || []).map(quote).join('') + (it.more ? '<p>' + it.more + '</p>' : '') + '<div class="row"><button type="button" class="go" data-ok5>' + rich(it.btn || 'Done') + '</button></div>';
  } else if (it.read && f && f.ok) {
    h += '<p>You wrote: <b>' + esc(val(it.id)) + '</b></p><p class="msg ok">' + f.say + '</p>' + (it.key || '') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
  } else if (it.type === 'text') {
    if (it.quote) h += quote(it.quote);
    h += '<label class="t" for="b_' + it.id + '">' + rich(it.label) + '</label>' + (it.line
      ? '<input class="line" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + att(it.ph || '') + '" value="' + att(val(it.id)) + '">'
      : '<textarea id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + att(it.ph || '') + '">' + esc(val(it.id)) + '</textarea>');
    if (f && f.say) h += '<p class="msg bad" role="alert">Not yet. ' + f.say + '</p>';
    h += hintsHtml(it);
    if (it.key && f === 'key') h += '<div class="key"><p><b>Compare it with yours:</b></p>' + it.key + '</div><p class="q">Does yours say the same thing?</p><div class="row"><button type="button" class="go" data-rate="Same idea">Same idea</button><button type="button" data-rate="Fixed it">I fixed mine</button><button type="button" data-rate="Not yet">Not yet, show me again later</button></div>';
    else {
      if (f === 'blank') h += '<p class="msg bad" role="alert">Write something first, even a rough idea. Or tap again to go on.</p>';
      h += '<div class="row"><button type="button" class="go" data-text>' + (it.key || it.read ? 'Check mine' : 'Save and go on') + '</button>' + hintBtn(it) + leave(it) + '</div>';
    }
  } else if (it.type === 'ask' && it.a !== undefined) {
    var mine = S.v[it.id], ok = +mine === it.a, over = mine !== undefined && f !== 'no' && (f === 'yes' || S.done[it.id]) && (ok || it.most);
    h += askQ(it) + opts(it, 'ask', over, over ? mine : undefined, over && !it.most);
    if (over) h += (ok && !it.most ? '<p class="msg ok" role="status">Yes. ' + rich(it.x || '') + felt(it, true) + '</p>'
      : '<p class="msg' + (ok ? ' ok' : '') + '" role="status">' + (ok ? 'Yes. ' : 'You saw something different, and that can happen. ') + 'Most groups find: <b>' + rich(it.opts[it.a]) + '</b>. ' + rich(it.x || '') + (ok ? '' : ' Show your instructor what you saw.') + '</p>') + (it.quote ? quote(it.quote) : '') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
    else h += under(it);
  } else if (it.type === 'ask') {
    h += askQ(it) + opts(it, 'ask', false, val(it.id), told(it)) + hintsHtml(it);
    if (told(it)) h += '<p class="msg" role="status">' + rich(it.tell) + '</p><div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
    if (it.hints) h += '<div class="row">' + hintBtn(it) + '</div>';
  } else if (it.type === 'pick') {
    var got = f === 'yes' || (S.done[it.id] && f !== 'no' && S.v[it.id + '_r'] !== 'Not yet');
    h += askQ(it) + opts(it, 'pick', got, undefined, got);
    if (got) h += '<p class="msg ok" role="status">Yes. ' + (it.x ? rich(it.x) + ' ' : '') + (it.quote ? 'Here is where the manual says it:' : '') + felt(it, true) + '</p>' + (it.quote ? quote(it.quote) : '') + (it.quote2 ? quote(it.quote2) : '') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
    else h += under(it);
  } else if (it.type === 'num') {
    h += (it.quotes || []).map(quote).join('') + askQ(it);
    h += '<label class="t" for="b_' + it.id + '">' + rich(it.label) + '</label><div class="row numrow"><input type="text" inputmode="' + (it.minus ? 'text' : 'decimal') + '" autocomplete="off" id="b_' + it.id + '" data-v="' + it.id + '" value="' + att(val(it.id)) + '"><span>' + rich(it.unit || '') + '</span><button type="button" class="go" data-num>' + (checked(it) ? 'Check' : 'Save') + '</button></div>';
    if (f === 'yes') h += good(it); else h += under(it, f && f !== 'no' ? f : '');
  } else if (it.type === 'draw') {
    h += '<div class="sk' + (it.padBeside ? ' beside2' : '') + '"><div>' + (it.quote ? quote(it.quote) : '') + (it.more ? '<p>' + it.more + '</p>' : '') + '</div><div class="sk-pad"></div><div><p class="q">Tick each label once it is on your sketch:</p>' +
      it.list.map(function (k) { return '<label class="tick"><input type="checkbox" data-bk="' + k[0] + '"' + (S.ticks[k[0]] ? ' checked' : '') + '><span>' + rich(k[1]) + '</span></label>'; }).join('') +
      '<p class="tiny">Draw here or on paper' + (it.photo ? ', or add a photo and label it' : '') + '. Leave a box empty if you cannot find it: it comes back on the last step.</p><div class="row"><button type="button" class="go" data-ok5>My sketch is done</button></div></div></div>';
  } else if (it.type === 'grid') {
    h += (it.more ? '<p>' + it.more + '</p>' : '') + '<div class="defs">' + it.boxes.map(function (b) {
      return '<div class="def"><label class="t" for="b_' + b[0] + '">' + rich(b[1]) + '</label><textarea id="b_' + b[0] + '" data-v="' + b[0] + '" placeholder="' + att(it.ph || '') + '">' + esc(val(b[0])) + '</textarea>' +
        (b[2] || it.look ? '<details class="more"><summary>' + (b[2] ? 'Check with the manual' : 'Where to look') + '</summary>' + (b[2] ? quote(b[2]) : '<p>' + it.look + '</p>') + '</details>' : '') + '</div>';
    }).join('') + '</div><div class="row"><button type="button" class="go" data-ok5>Save and go on</button></div>';
  } else if (it.type === 'cmp' && learn() && cmpTrue(it)) h += cmpTrue(it);
  else if (it.type === 'cmp') {
    var g = S.v[it.of], t = Array.isArray(g) && it.list ? g.map(function (i) { return it.list[i]; }).join(' → ') : it.opts && g !== undefined ? it.opts[+g] : val(it.of);
    h += '<p><b>Your guess was:</b> ' + (t ? rich(t) : '(no guess written)') + '</p><p>There is no wrong answer here.</p><div class="row">';
    ['It matched', 'Partly', 'It surprised me'].forEach(function (x) { h += '<button type="button" data-cmp="' + x + '">' + x + '</button>'; }); h += '</div>';
  } else if (it.type === 'table') h += tableHtml(it, cells(it));
  else if (it.type === 'match') h += matchHtml(it);
  else if (it.type === 'order') h += orderHtml(it);
  else if (it.type === 'spot') h += spotHtml(it);
  else if (it.type === 'label') h += labelHtml(it);
  else if (it.type === 'explore') h += exploreHtml(it);
  else if (it.type === 'beads' || it.type === 'model') {
    var fin = S.done[it.id] && S.v[it.id + '_r'] !== 'Not yet' && f !== 'redo', still = fin && it.type === 'beads' && S.bd[it.id] && window.LabBeads;
    h += askQ(it);
    if (still) h += '<div class="still">' + LabBeads.still(S.bd[it.id], it.opts, it.model) + '</div><div class="row"><button type="button" class="go" data-ok5>Go on</button><button type="button" data-redo>Do it again</button></div>';
    else h += '<div class="mdl"></div>' + (f === 'yes' ? good(it) : under(it, f && f.say) + '<div class="row"><button type="button" class="go" data-model>' + (it.btn ? it.btn : it.show ? 'Go on' : it.off ? 'Save and go on' : 'Check my ' + (it.type === 'beads' ? 'cell' : 'model')) + '</button></div>');
  } else if (it.type === 'html') h += '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
  return h;
}
// the guess beside the truth. '' = this comparison has no truth: the old three buttons
function cmpTrue(it) {
  var g = S.v[it.of], src = items(C).filter(function (x) { return x.id === it.of; })[0], h = '', ok;
  function end(okText, noText) { return '<p class="msg' + (ok ? ' ok' : '') + '" role="status">' + (ok ? okText : noText) + (it.x ? ' ' + rich(it.x) : '') + '</p><div class="row"><button type="button" class="go" data-cmp="' + (ok ? 'It matched' : 'It was different') + '">Go on</button></div>'; }
  if (it.truth !== undefined && src && src.opts) {
    var right = src.opts[it.truth]; ok = g !== undefined && +g === it.truth;
    return '<ul class="three"><li><b>Your guess</b><span>' + (g === undefined ? '(no guess)' : (ok ? '✓ ' : '✗ ') + rich(src.opts[+g] || '')) + '</span></li><li><b>What you found</b><span>' + rich(right) + '</span></li></ul>' + end('Your guess was right.', g === undefined ? 'Now you know.' : 'Your guess was different. Now you know why.');
  }
  if (src && src.type === 'order' && Array.isArray(g) && g.length) {
    var n = 0; h = '<div class="tbl"><table><thead><tr><th scope="col">The real order</th><th scope="col">Your guess here</th></tr></thead><tbody>' + src.list.map(function (t, i) { var y = g[i] !== undefined && inPlace(src, g[i], i); if (y) n++; return '<tr><td><b>' + (i + 1) + '</b> ' + rich(t) + '</td><td>' + (y ? '✓ the same' : '✗ ' + rich(src.list[g[i]] || '…')) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    ok = n === src.list.length; return '<p class="ask">' + n + ' of ' + src.list.length + ' were in the right place.</p>' + h + end('Your first order was right.', 'Look at the ✗ rows. Say the real order once, then go on.');
  }
  if (it.now) return '<ul class="three"><li><b>Your guess</b><span>' + (val(it.of).trim() ? esc(val(it.of)) : '(no guess written)') + '</span></li><li><b>What you know now</b><span>' + rich(it.now) + '</span></li></ul><p class="q">Did your guess say this?</p><div class="row"><button type="button" data-cmp="It matched">Yes, it did</button><button type="button" data-cmp="Partly">Partly</button><button type="button" data-cmp="It was different">No, now I know</button></div>';
  return '';
}
function figFirst(it) { return learn() && typeof it.html === 'string' && it.html.indexOf('<figure') === 0; }   // Lab 9: the question stands beside this picture, not under it
function wide(st) { var c = st.seq && cur(st); return !!c && (/^(draw|grid|beads)$/.test(c.type) || !!c.wide || (learn() && (!!c.pic && /^(label|spot|explore)$/.test(c.type) || (figFirst(c) && !c.sure)))); }
// Lab 9: a picture is never so high that the buttons under it, or its own lower end, fall off the screen (Stephen, 12/27/2026: no scrolling between a picture and its names)
function fitPics() {
  if (!learn()) return; var now = document.querySelector('#stage .now'), g = now && now.querySelector('.pq:not(.know) > div > figure'), v = now && !g && now.querySelector('.fm .fp svg'), p = v || g && (g.querySelector('.pw') || g.querySelector('img,svg'));
  if (!p) return; var pq = g && g.parentNode.parentNode; if (v) now.style.removeProperty('--fm'); else { p.style.maxWidth = ''; pq.style.gridTemplateColumns = ''; }
  var im = g && g.querySelector('img'); if (im && !im.complete) im.addEventListener('load', fitPics, { once: true });
  var r = p.getBoundingClientRect(), dots; if (r.height < 40) return;
  if (window.innerWidth < 900) {   // phone: the numbered picture stays on top (bench.css) while the names pass under it, so it may not be high
    dots = g ? g.querySelectorAll('.dot').length : 0; if (!dots) return;
    var high = Math.max(window.innerHeight * .38, dots > 4 ? 270 * r.height / r.width : 0); if (high < r.height) p.style.maxWidth = Math.floor(high * r.width / r.height) + 'px'; return;
  }
  var end = (g || p).getBoundingClientRect().bottom; [].forEach.call(now.querySelectorAll('button:not(.dot),input'), function (b) { var q = b.getBoundingClientRect(); if (q.height && q.top >= r.bottom - 4) end = Math.max(end, q.bottom); });
  var two = pq && getComputedStyle(pq).gridTemplateColumns.split(' ').length > 1, most = Math.max(v && now.querySelector('.fm [data-r]') ? 420 : 260, window.innerHeight - (r.top + window.scrollY) - (end - r.bottom) - 14), w = r.width;
  if (most < r.height) { w = Math.floor(most * r.width / r.height); if (v) now.style.setProperty('--fm', Math.floor(most) + 'px'); else p.style.maxWidth = w + 'px'; }
  if (two) pq.style.gridTemplateColumns = Math.ceil(Math.max(w, 230)) + 'px minmax(0, 1fr)';   // the names stand close to a narrow picture
}
var fitting = 0; window.addEventListener('resize', function () { clearTimeout(fitting); fitting = setTimeout(fitPics, 120); });
function todo() {
  var d = C.todo; return '<p class="q">What you will do</p><ul>' + d.do.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (d.go ? '<p><b>Go to:</b> ' + d.go + '</p>' : '') + (d.bring ? '<p><b>Bring to your bench:</b> ' + d.bring + '</p>' : '');
}
function first(st) { return !!C.todo && st === C.steps[0] && !!st.seq && !!st.seq[0] && !S.done[st.seq[0].id]; }
function sideOf(st) {
  var h = spoils(st) ? '' : typeof st.side === 'function' ? st.side(b5) : st.side || '';
  if (!first(st)) return h;
  return h.indexOf('<section class="card">') > -1 ? h.replace('<section class="card">', '<section class="card">' + todo()) : '<section class="card">' + todo() + '</section>' + h;
}
function spoils(st) { var c = learn() && st.seq && cur(st); return !!c && guessed(c) && !/focal/.test(C.key); }   // no answers beside a guess
function sideOn(st) { return ((!!st.side && !spoils(st)) || first(st)) && !(S && S.prac) && !wide(st); }
function seqCard(st) {
  var c = cur(st), left = 0, h = '<section class="card bench"><ol class="seq">';
  st.seq.forEach(function (it) {
    if (c && it.id === c.id) h += '<li class="now">' + open(it) + '</li>';
    else if (S.done[it.id]) { var b = brief(it), gs = learn() && guessed(it) && it.type !== 'text' && !(truthOf(it) || {}).ok; h += '<li class="done"><button type="button" data-re="' + it.id + '" aria-label="Open again: ' + att(plain(it.lead)) + '"><i class="ck" aria-hidden="true">' + (gs ? '?' : '✓') + '</i><span>' + rich(it.lead) + (b ? (learn() && /[?!.]$/.test(it.lead) ? ' <em>' : ': <em>') + esc(b.length > 110 ? b.slice(0, 110) + '…' : b) + '</em>' : '') + '</span></button></li>'; }
    else left++;
  });
  h += '</ol>';
  if (left) h += '<p class="tiny">' + left + ' more after this.</p>';
  if (!c) h += '<p class="msg ok">' + (st.doneMsg || 'This step is done.') + '</p>';   // Next step stands right under this: mastery.js, navUnder
  // with clears, "Clear this step" on top does the whole step (and has Undo)
  if (C.resets && !(C.clears && !c) && !st.seq.every(function (it) { return it.show; })) h += '<div class="row rst">' + (c ? '<button type="button" data-reset="one">↻ Reset this question</button>' : '') + (C.clears ? '' : '<button type="button" data-reset="step">↻ Reset this step</button>') + '</div>';
  return h + '</section>';
}
// reset (resets: true on the page): the answers of these items go away, everywhere. S.rs remembers when, so that another open tab does not bring them back
function wipe(t, it) {
  var ids = [it.id, it.id + '_r', it.id + '_2'].concat((it.spots || []).map(function (p) { return p.ask && p.ask.id; }).filter(Boolean), it.type === 'table' ? cells(it).map(function (c) { return c.id; }) : [], (it.boxes || []).map(function (g) { return g[0]; }), it.type === 'beads' && it.group || []);
  // the ticks belong to the names on a sketch: a question may have the same short name (karyotypes: k1)
  MAPS.forEach(function (m) { (m === 'ticks' ? it.type === 'draw' ? it.list.map(function (k) { return k[0]; }) : [] : ids).forEach(function (k) { if (o(t[m])[k] !== undefined) delete t[m][k]; }); });
}
function reset(list) {
  undo = { snap: JSON.stringify(S) };
  S.rs = o(S.rs); list.forEach(function (it) { wipe(S, it); S.rs[it.id] = Date.now(); [flash, miss, picked, opened, pads, models].forEach(function (m) { delete m[it.id]; }); (it.spots || []).forEach(function (p) { if (p.ask) delete flash[p.ask.id]; }); });
  S.at = list.length === 1 ? list[0].id : ''; place = ''; wantFocus = true; A.save(); A.render();
  cleared([C.steps[S.step]], list.length === 1 ? 'This question is empty.' : 'This step is empty.');
}
function resetsOf(theirs) {   // before two tabs join
  var a = S.rs = o(S.rs), b = o(theirs.rs);
  C.steps.forEach(function (st) { (st.seq || []).forEach(function (it) { var x = a[it.id] || 0, y = b[it.id] || 0; if (y > x) { wipe(S, it); a[it.id] = y; } else if (x > y) wipe(theirs, it); });
    var n = 'step ' + st.name, x = a[n] || 0, y = b[n] || 0; if (y > x) { wipeRest(S, st); a[n] = y; } else if (x > y) wipeRest(theirs, st); });
}
// "Undo", "Clear this step" and "Clear all N steps" stand in the title row of EVERY step page, as on the Lab 4 pages (Stephen, 12/25/2026). Two taps, then Undo works until the student leaves the page.
// A step that keeps answers outside its seq (custom, mount) must bring clear(S)
// what a step holds apart from its seq: questions of mastery.js, what was opened, and the step's own clear(S)
function wipeRest(t, st) {
  var i = C.steps.indexOf(st); ['seen', 'ord'].forEach(function (m) { if (o(t[m])[i] !== undefined) delete t[m][i]; });
  (st.items || []).forEach(function (x) { [x.id, x.id + '*', 'P:' + x.id].concat(x.follow ? [x.follow.id, 'P:' + x.follow.id] : []).forEach(function (k) { delete o(t.ans)[k]; delete o(t.last)[k]; }); });
  if (st.back && o(t.txt).look !== undefined) delete t.txt.look;
  if (st.clear) st.clear(t);
}
function stamp(list) { S.rs = o(S.rs); list.forEach(function (st) { S.rs['step ' + st.name] = Date.now(); (st.seq || []).forEach(function (it) { S.rs[it.id] = Date.now(); }); }); }
var undo = null;   // only in memory: the next student on this computer must not find it
function cleared(list, say) {
  undo.list = list; var b = el('undoClear'); b.disabled = false; el('clearedSay').textContent = say + ' Undo brings it back.';
  el('undoClear').onclick = function () {
    var x = JSON.parse(undo.snap), l = undo.list, rs = o(S.rs); undo = null; b.disabled = true; el('clearedSay').textContent = 'Your work is back.'; forget();
    Object.keys(x).forEach(function (k) { if (MAPS.indexOf(k) < 0) { S[k] = x[k]; return; } S[k] = o(S[k]); Object.keys(o(x[k])).forEach(function (n) { S[k][n] = x[k][n]; }); });   // work done after the clearing stays
    S.rs = Object.assign(o(x.rs), rs); stamp(l); wantFocus = true; A.save(); A.render(); window.scrollTo(0, 0);
  };
}
function clearStep(st) {
  undo = { snap: JSON.stringify(S) }; (st.seq || []).forEach(function (it) { wipe(S, it); }); wipeRest(S, st); stamp([st]);
  forget(); S.at = ''; S.sub = 0; S.retry = null; wantFocus = true; A.save(); A.render(); window.scrollTo(0, 0); cleared([st], 'This step is empty.');
}
function clearAll() {
  undo = { snap: JSON.stringify(S) }; forget(); C.steps.forEach(function (st) { if (st.clear) st.clear(S); }); A.reset(); A.save(); window.scrollTo(0, 0);
  cleared(C.steps, 'All ' + C.steps.length + ' steps are empty. You are back at step 1.');
}
// another tab cleared all: this tab empties itself and takes what is saved now. It never removes the saved work: this message can come late, after Undo in the other tab
function emptied() {
  forget(); MAPS.forEach(function (m) { S[m] = {}; }); C.steps.forEach(function (st) { if (st.clear) st.clear(S); });
  S.rs = {}; S.step = S.sub = 0; S.at = ''; S.retry = S.prac = null; undo = null; if (el('undoClear')) el('undoClear').disabled = true; A.render(); join();
}
function twice(b, name, sure, fn) {
  clearTimeout(b.wait); b.wait = 0; b.textContent = name;
  b.onclick = function () { if (!b.wait) { b.textContent = sure; b.wait = setTimeout(function () { b.wait = 0; b.textContent = name; }, 5000); return; } clearTimeout(b.wait); b.wait = 0; b.textContent = name; fn(); };
}
// has the student done anything on this step? Wipes a copy and compares. A step's own clear() is never run for this
function some(v) {
  if (v === '' || v === false || v === null || v === undefined) return false;
  return typeof v !== 'object' || Object.keys(v).some(function (k) { return some(v[k]); });
}
function stepHolds(st) {
  var t = JSON.parse(JSON.stringify(S)), seq = st.seq || [];
  seq.forEach(function (it) { wipe(t, it); }); wipeRest(t, { seq: seq, items: st.items, back: st.back });
  var changed = MAPS.some(function (m) { return m !== 'seen' && m !== 'ord' && Object.keys(o(S[m])).some(function (k) { return some(S[m][k]) && o(t[m])[k] === undefined; }); });
  return changed || (st.holds ? !!st.holds(S) : !!(st.clear && !seq.length && !(st.items || []).length));   // own answers: holds(S) says, or the button stays
}
var openStep = null;
function seeStep() { var one = el('clearStep'); if (one && openStep) one.hidden = !!S.prac || !stepHolds(openStep); }
function clearRow(st) {
  if (!el('clearStep')) {
    el('stepsMenu').insertAdjacentHTML('beforebegin', '<button type="button" id="undoClear" title="Bring the cleared work back" disabled>↶ Undo</button><button type="button" id="clearStep"></button><button type="button" id="clearAll"></button><span id="clearedSay" role="status"></span>');
  }
  var one = el('clearStep'), all = el('clearAll'), n = C.steps.length; all.hidden = !!S.prac || n < 2;
  if (!openStep) setInterval(seeStep, 400);
  openStep = st; seeStep();
  twice(one, 'Clear this step', 'Tap again to clear', function () { clearStep(st); }); twice(all, 'Clear all ' + n + ' steps', 'Tap again to clear all ' + n, clearAll);
}
// pages with resets: "n more", the resets, Back and Next step stand in the free space beside the picture. home() takes Back and Next out again before the stage is drawn anew
function beside(stage) {
  var nav = document.querySelector('main .nextrow'), col = stage.querySelector('.now > .pq > div:last-child'); if (!nav || !col) return;
  var box = document.createElement('div'); box.className = 'by'; stage.querySelectorAll('.bench > .tiny,.bench > .rst').forEach(function (e) { box.appendChild(e); });
  box.appendChild(nav); col.appendChild(box);
}
// near: true on the page: the answer opens under its question, not over the bottom of the screen where it hides the picture
var yWas = null, asked = false;
function near() {
  var sh = el('sheet'), inn = sh && !sh.hidden && sh.querySelector('.in'), q = el('qcard2') || el('qcard'), y = yWas; yWas = null; if (!inn || !q) { asked = true; return; }
  var box = document.createElement('div'); box.className = 'ans'; box.tabIndex = -1; box.appendChild(inn); (q.closest('.card') || q).appendChild(box); sh.hidden = true; document.body.style.paddingBottom = '';
  if (y !== null) window.scrollTo(0, y);
  var over = box.getBoundingClientRect().bottom + 12 - window.innerHeight; if (over > 0) window.scrollBy(0, over);
  if (asked) box.focus({ preventScroll: true }); asked = true;
}
function home() { var nav = document.querySelector('#stage .nextrow'); if (nav) el('stage').insertAdjacentElement('afterend', nav); }
function finish(id) {
  S.done[id] = 1; if (S.at === id) S.at = ''; delete flash[id]; delete picked[id]; delete miss[id]; wantFocus = true;
  if (S.v[id + '_2'] === 'again') S.v[id + '_2'] = S.v[id + '_r'] === 'Not yet' ? '' : 'ok';
  A.save(); if (ret && ret.id === id) { var k = ret.step; ret = null; A.go(k); } else A.render();
}
// after an answer: scroll only as far as needed, so the answer and its button are on the screen
function reveal() {
  var st = A.STEPS[S.step], it = st && st.seq && cur(st), n = el('stage').querySelector('.now'); if (!it || !n) return;
  var g = n.querySelector('[data-ok5]'), m = n.querySelector('.msg.ok') || n.querySelector('.msg'); if (!m || !(/^(ask|pick)$/.test(it.type) || (g && m.classList.contains('ok')))) return;
  var nav = document.querySelector('.bios-nav'), top = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 8, by = Math.min((g || m).getBoundingClientRect().bottom + 12 - window.innerHeight, m.getBoundingClientRect().top - top);
  if (by > 0) window.scrollBy(0, by);
}
// draws again and puts the keyboard back where it was
function redraw(to) {
  var y = window.scrollY, a = document.activeElement, s = '', st = el('stage');
  if (a && st.contains(a)) { if (a.id) s = '#' + a.id; else [].some.call(a.attributes, function (t) { if (/^data-/.test(t.name)) { s = '[' + t.name + '="' + t.value.replace(/(["\\])/g, '\\$1') + '"]'; return true; } }); }
  A.render(); window.scrollTo(0, y); reveal();
  var t = to && st.querySelector(to) || s && st.querySelector(s);
  if (!t || t.disabled) t = st.querySelector('.now [data-ok5]') || st.querySelector('.now .chips button:not([disabled])') || el('nowLead');
  if (t) t.focus({ preventScroll: true });
}
// the student changes something: an old "Not yet" is not true any more
function calm(id) {
  var st = A && A.STEPS[S.step], it = st && st.seq && !S.prac ? cur(st) : null; if (!it) return;
  var f = flash[it.id], now = el('stage').querySelector('.now'); if (!f || f === 'key') return;
  if (f === 'yes' && it.type !== 'num') { if (it.type === 'beads') delete flash[it.id]; return; }
  if (it.type === 'table' && typeof f === 'object') { delete f[id]; f['#'] = 1; }   // the message goes, the marks on the other boxes stay
  else { delete flash[it.id]; if (f === 'yes' && it.type === 'num') { redraw(); var b = el('b_' + it.id); if (b) b.setSelectionRange(b.value.length, b.value.length); return; } }
  if (!now) return;
  now.querySelectorAll('.msg.bad').forEach(function (m) { m.remove(); });
  now.querySelectorAll('.cellin.bad').forEach(function (c) { if (c.getAttribute('data-v') === id) { c.classList.remove('bad'); c.removeAttribute('aria-invalid'); } });
}
function tried(it, ok) { if (S.first[it.id] === undefined) S.first[it.id] = !!ok; if (ok) { delete S.v[it.id + '_r']; flash[it.id] = 'yes'; } else { flash[it.id] = 'no'; miss[it.id] = (miss[it.id] | 0) + 1; if (it.hints && !S.hint[it.id]) S.hint[it.id] = 1; } }
// ---- drawings: a stylus gives about 240 points a second. Of every finished line only the points that can be seen are kept ----
var NEAR = .53;   // how far the edge of a line may move, on the pad of 600 x 360
function off(p, a, b) { var x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); }
function thin(it) {   // sketch-pad.js draws a stylus line as straight pieces, each as wide as the pressure at its end; every other line as a curve through the middles
  var q = it.pts, pen = it.type === 'pencil' && q.length > 1 && q[0].length > 2, last = 0, n = q.length, keep = {}, todo = [[0, n - 1]], ids, more, k;
  q = q.map(function (p) { p = p.slice(0, pen ? 3 : 2).map(function (v, i) { return i < 2 ? Math.round(v) : Math.round(v * 100) / 100; }); if (pen) { if (p.length < 3) p.push(last); last = p[2]; } return p; });
  keep[0] = keep[n - 1] = 1;
  function miss(k, i, j) { return off(q[k], q[i], q[j]) + (pen ? 2 * Math.abs(q[k][2] - q[j][2]) : 0); }
  while (todo.length) {   // first the points that make the form: both ends, corners, turns, harder presses (Ramer-Douglas-Peucker)
    var a = todo.pop(), far = 3 * NEAR, at = -1, d;
    for (k = a[0] + 1; k < a[1]; k++) { d = miss(k, a[0], a[1]); if (d > far) { far = d; at = k; } }
    if (at > -1) { keep[at] = 1; todo.push([a[0], at], [at, a[1]]); }
  }
  ids = Object.keys(keep).map(Number).sort(function (x, y) { return x - y; });
  ids.slice(1).forEach(function (end, n) {   // then between two of them the longest pieces that nobody can tell from the line
    for (var i = ids[n], j, best, bad; i < end; keep[i = best] = 1) {
      for (best = j = i + 1, bad = 0; ++j <= end && bad < 9;) { for (k = i + 1; k < j && miss(k, i, j) <= NEAR; k++); if (k < j) bad++; else { best = j; bad = 0; } }
    }
  });
  ids = Object.keys(keep).map(Number).sort(function (x, y) { return x - y; });
  while (!pen && !more) {   // a curve would round a corner whose neighbors are far away: give it its own neighbors back
    more = ids.filter(function (id, i) {
      if (!i || i === ids.length - 1) return false;
      var p = q[ids[i - 1]], c = q[id], e = q[ids[i + 1]], m = i > 1 ? [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2] : p, w = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2];
      return off(c, m, w) / 2 > NEAR / 2 && (!keep[id - 1] || !keep[id + 1]);
    });
    more.forEach(function (id) { keep[id - 1] = keep[id + 1] = 1; });
    if (more.length) { ids = Object.keys(keep).map(Number).sort(function (x, y) { return x - y; }); more = null; }
  }
  it.pts = ids.map(function (i) { return q[i]; });
}
function thinAll() { var n = 0; Object.keys(S.sk).forEach(function (k) { ((S.sk[k] || {}).items || []).forEach(function (it) { if ((it.type === 'pencil' || it.type === 'crayon') && !it.t && it.pts && it.pts.length) { if (it.pts.length > 2) thin(it); it.t = 1; n++; } }); }); return n; }
// the account takes up to 600,000 bytes for one page
function room(slot, saved) {
  var now = JSON.stringify(S), had; try { had = localStorage.getItem(C.key); } catch (e) { /* no storage */ }
  var n = new Blob([now]).size, p = slot.querySelector('.sk-room'), t = saved && had !== now ? 'This browser has no room left, so your newest lines are not saved: print this page now.' :
    n > 600000 ? 'This page is too big for your account and is saved only in this browser: erase some lines, or print My Sheet now.' : n > 500000 ? 'This page is almost full: finish this sketch with few lines, or draw the rest on paper.' : '';
  if (!t) { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('p'); p.className = 'msg bad sk-room'; p.setAttribute('role', 'status'); slot.appendChild(p); }
  if (p.textContent !== t) p.textContent = t;
}
// padBeside: true on a draw item (trial on Hydra, Stephen 12/27/2026). Computer: the pad on the left as high as the screen allows, tools, labels and the button beside it.
// Phone: one big button opens the pad on the full screen; the small sheet only shows the drawing. The look is in bench.css (.beside2)
function padFit(slot, d) {
  var sk = slot.closest('.sk'), sheet = d.querySelector('.sp-sheet'), big = d.querySelector('[data-act="big"]');
  if (!slot.querySelector('.padbig')) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'go padbig'; b.textContent = '✏️ Draw on the full screen'; b.onclick = function () { big.click(); }; slot.insertBefore(b, slot.firstChild);
    if (!d.taps) { d.taps = 1; sheet.addEventListener('click', function () { if (window.innerWidth < 900 && !d.classList.contains('big')) big.click(); }); }
  }
  function size() {
    if (!sk.isConnected) { window.removeEventListener('resize', size); return; }
    if (window.innerWidth < 900 || d.classList.contains('big')) return;
    var top = sk.getBoundingClientRect().top + window.scrollY, high = window.innerHeight - top - 24, wide = sk.clientWidth;
    sk.style.setProperty('--pad', Math.floor(Math.max(480, Math.min(900, high * 600 / 360, wide - 446))) + 'px');
  }
  window.addEventListener('resize', size); setTimeout(size, 0); size();
}
function drawOn(k, slot, it) {
  if (!window.SketchPad || !slot) return;
  if (!pads[k]) {
    var d = document.createElement('div'); slot.appendChild(d);
    var pad = window.SketchPad(d, { colors: it && it.colors, onChange: function () { S.sk[k] = pad.data(); thinAll(); A.save(); if (d.parentNode) room(d.parentNode, true); if (d.photo) d.photo(); } });
    pad.load(S.sk[k]); pads[k] = d; if (it && it.photo && window.LabPhoto) d.photo = window.LabPhoto(d, pad, it.photo);   // photo.js
  } else slot.appendChild(pads[k]);
  if (it && it.padBeside) padFit(slot, pads[k]);
  if (thinAll()) A.save();   // drawings saved before 12/26 hold every point
  room(slot);
}
// ---- questions about the student's own data: which other answers does an item read? ----
function mark1(k) { return seed(String(JSON.stringify(S.v[k]))); }
function reader(it, deps) {   // the same helper b, but it notes every saved value that is read (not the item's own)
  var own = {}, b = Object.create(b5); own[it.id] = own[it.id + '_r'] = 1; if (it.type === 'table') cells(it).forEach(function (c) { own[c.id] = 1; });
  function see(k) { if (typeof k === 'string' && !own[k] && deps[k] === undefined) deps[k] = mark1(k); }
  b.val = function (k) { see(k); return val(k); }; b.num = function (k) { see(k); return num(k); };
  b.S = function () {
    var v = new Proxy(S.v, { get: function (t, k) { see(k); return t[k]; }, set: function (t, k, x) { own[k] = 1; delete deps[k]; t[k] = x; return true; } });
    return new Proxy(S, { get: function (t, k) { return k === 'v' ? v : t[k]; }, set: function (t, k, x) { if (x !== v) t[k] = x; return true; } });
  }; return b;
}
function moved(deps) { return Object.keys(o(deps)).some(function (k) { return mark1(k) !== deps[k]; }); }
function fits(it, deps) {   // is the saved answer still right?
  var b = reader(it, deps);
  if (it.type === 'num') return !it.check(num(it.id), b);
  if (it.type === 'table') return cells(it).every(function (c) { return !cellBad(c, b); });
  var m = it.make(document.createElement('div'), S.v[it.id], b); return !m.check || !!m.check().ok;
}
function based(it, deps) { if (Object.keys(deps).length) S.dep[it.id] = deps; else if (S.dep[it.id]) S.dep[it.id] = 0; if (S.re[it.id]) S.re[it.id] = 0; }   // the answer is right for these values
var place = '';
function settle(st) {   // before a step is drawn. Not while the student is still changing the same item
  S.dep = o(S.dep); S.re = o(S.re);
  Object.keys(models).forEach(function (k) { if (moved(models[k].deps)) { delete models[k]; delete flash[k]; } });
  var c = st.seq && cur(st), now = S.step + '|' + (c ? c.id : ''), any = false; if (now === place) return; place = now;
  C.steps.forEach(function (x) { (x.seq || []).forEach(function (it) {
    if (it.off || !S.dep[it.id] || S.v[it.id + '_r'] === 'Not yet' || !moved(S.dep[it.id])) return;
    var deps = {}, ok; try { ok = fits(it, deps); } catch (e) { return; }
    any = true; delete models[it.id];
    if (ok) { S.dep[it.id] = deps; return; }
    S.dep[it.id] = 0; S.re[it.id] = 1; if (S.done[it.id]) S.done[it.id] = 0; delete flash[it.id];   // 0, not deleted: a second tab must not bring it back
  }); });
  if (any && A.save) A.save();
}
function modelOn(it, slot) {
  if (!slot) return; var k = it.type === 'beads' ? 'g:' + (it.group || it.id) : it.id, m = models[k];
  if (!m) {
    var d = document.createElement('div'); slot.appendChild(d); m = models[k] = { d: d, deps: {} };
    if (it.type === 'beads') {
      var g = it.group || it.id, op = {}, x; for (x in o(it.opts)) op[x] = it.opts[x];
      op.model = it.model || op.model || 'mitosis'; op.onChange = function (s) { S.bd[g] = s; calm(); A.save(); };
      if (window.LabBeads) { m.m = LabBeads(d, op); if (S.bd[g]) m.m.load(S.bd[g]); } else d.textContent = 'The bead model did not load. Reload the page.';
    } else { m.m = it.make(d, S.v[it.id], reader(it, m.deps)); d.addEventListener('input', function () { calm(); }); d.addEventListener('change', function () { calm(); }); }
  } else slot.appendChild(m.d);
  return m.m;
}
function menu() {
  if (!el('stepsList')) return;
  el('stepsList').innerHTML = A.STEPS.map(function (st, i) { return '<button type="button" data-go="' + i + '"' + (i === S.step ? ' aria-current="step"' : '') + '><b>' + (stepDone(st) || (st.ticked && st.ticked()) ? '✓' : i + 1) + '</b> ' + rich(st.name) + '</button>'; }).join('');
  el('stepsList').querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { el('stepsMenu').open = false; var k = +b.getAttribute('data-go'), to = A.STEPS[k]; S.at = to.seq && to.seq[0] && stepDone(to) ? to.seq[0].id : ''; A.go(k); }; });
  if (C.menu) C.menu(el('stepsList'), A);
}
// Back and Next go one screen at a time: the item just before or after, opened. A finished step is never shown folded.
var wasBack = null, wasNext = null;
function walk() {
  var bk = el('back'), nx = el('next'), st = A.STEPS[S.step]; if (!bk || !nx) return;
  if (bk.onclick && !bk.onclick.walks) wasBack = bk.onclick; if (nx.onclick && !nx.onclick.walks) wasNext = nx.onclick;
  if (S.prac) { bk.onclick = wasBack; nx.onclick = wasNext; nx.hidden = false; return; }
  var seq = st.seq || [], c = st.seq && cur(st), i = c ? seq.indexOf(c) : seq.length, then = c && S.done[c.id] ? seq[i + 1] : null;
  function show(id) { S.at = id; delete flash[id]; wantFocus = true; A.save(); A.render(); window.scrollTo(0, 0); }
  function go(k, last) { var l = A.STEPS[k].seq || [], it = last ? l[l.length - 1] : stepDone(A.STEPS[k]) && l[0]; S.at = it ? it.id : ''; wantFocus = true; A.go(k); }
  bk.onclick = function (e) {
    if (i > 0 && seq.length) return show(seq[i - 1].id);
    var p = A.STEPS[S.step - 1]; if (p && p.seq && p.seq.length && !(st.items && S.sub > 0)) return go(S.step - 1, true);
    return wasBack.call(this, e);
  };
  nx.onclick = function (e) {
    if (then) return show(then.id);
    var n = A.STEPS[S.step + 1]; if (st.seq && n && n.seq) return go(S.step + 1);
    return wasNext.call(this, e);
  };
  bk.onclick.walks = nx.onclick.walks = true;
  if (i > 0 && seq.length) bk.disabled = false;
  if (then) { nx.textContent = 'Next'; nx.disabled = false; }
  var nn = el('stage').querySelector('[data-nextnow]'), nb = el('next'); nb.hidden = !!nn;   // beside a tall column the button stands under the finished work, not far below it
  if (nn) { nn.textContent = nb.textContent; nn.onclick = function () { nb.click(); }; }
}
function after(s, api) {
  S = s; A = api; var st = A.STEPS[S.step], stage = el('stage');
  document.body.classList.toggle('two', sideOn(st) || (!!st.items && !!st.side && !S.prac)); menu(); walk();
  // Mastery shows questions as plain text: genus names get their italics back
  document.querySelectorAll('#stage .q,#stage button.opt,#stage .back li,#stage .msg,#sheet .msg,#sheet .quote,#stepName').forEach(function (e) { if (!e.children.length && /<\/?(i|b|sub|sup|em)>/.test(e.textContent)) e.innerHTML = rich(e.textContent); });
  function on(sel, fn) { stage.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { fn(b); }; }); }
  on('[data-again]', function (b) { var i = +b.getAttribute('data-again'), id = b.getAttribute('data-item'); again(C.steps[i].seq.filter(function (x) { return x.id === id; })[0], i); });
  on('[data-go]', function (b) { ret = null; S.at = b.getAttribute('data-item') || ''; wantFocus = true; A.go(+b.getAttribute('data-go')); });
  stage.querySelectorAll('[data-bk]').forEach(function (c) { c.onchange = function () { S.ticks[c.getAttribute('data-bk')] = c.checked; A.save(); }; });
  stage.querySelectorAll('[data-v]').forEach(function (t) {
    t.oninput = function () { var id = t.getAttribute('data-v'); if (t.tagName === 'SELECT' && t.value === '') delete S.v[id]; else S.v[id] = t.value; stage.querySelectorAll('[data-calc]').forEach(function (c) { c.textContent = calcs[+c.getAttribute('data-calc')](b5); }); if (C.changed) C.changed(id, S); A.save(); calm(id); };
    if (t.tagName === 'INPUT') t.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var l = [].slice.call(stage.querySelectorAll('table.fill [data-v]')), i = l.indexOf(t); if (i > -1 && i < l.length - 1) { l[i + 1].focus(); return; } var g = stage.querySelector('[data-num],[data-text],[data-table]'); if (g) g.click(); } };
  });
  var card = !!st.back && !C.fixList && el('t_look') && el('t_look').closest('.card');   // no Mastery questions on this page: only the writing box is left of that card
  if (card && !A.STEPS.some(function (x) { return x.items; })) { var h2 = card.querySelector('h2'), p1 = h2.nextElementSibling; h2.textContent = 'One last thought'; if (p1 && p1.tagName === 'P') p1.remove(); }
  var prt = el('prt');
  if (prt && !C.noSheet) { prt.textContent = 'See or print My Sheet'; prt.onclick = function () { location.href = root(C.lab) + 'postlab/sheet.html'; }; }
  var over = el('startOver'), armed = 0;
  if (over) over.onclick = function () {
    if (!armed) { over.textContent = 'Tap again to erase this page'; armed = setTimeout(function () { armed = 0; over.textContent = 'Start this page over'; }, 5000); return; }
    clearTimeout(armed); if (C.clears) { clearAll(); return; } forget(); A.reset(); window.scrollTo(0, 0);
  };
  if (!st.seq || S.prac) return;
  function reopen(b) { S.at = b.getAttribute('data-re'); delete flash[S.at]; wantFocus = true; A.save(); A.render(); }
  on('[data-re]', reopen);
  on('[data-reset]', function (b) {
    var one = b.getAttribute('data-reset') === 'one', c = cur(st), list = one ? [c] : st.seq, typed = list.some(function (x) { return x.type === 'text' ? val(x.id).trim() : x.type === 'table' && cells(x).some(function (c) { return !c.opts && val(c.id).trim(); }); });
    if ((!one || typed) && !b.hasAttribute('data-armed')) { var was = b.textContent; b.setAttribute('data-armed', ''); b.textContent = one ? 'Tap again to erase it' : 'Tap again to erase this step'; setTimeout(function () { if (b.isConnected) { b.removeAttribute('data-armed'); b.textContent = was; } }, 5000); return; }
    reset(list);
  });
  var it = cur(st); if (!it) { focusNow(); return; }
  if (it.type === 'draw') drawOn(it.id, stage.querySelector('.sk-pad'), it);
  var M = it.type === 'beads' || it.type === 'model' ? modelOn(it, stage.querySelector('.mdl')) : null;
  on('[data-ok5]', function () { finish(it.id); });
  on('[data-surely]', function (b) { S.sure[it.id] = b.getAttribute('data-surely'); A.save(); redraw('.now .opt,.now .chips button'); });
  on('[data-leave]', function () { S.v[it.id + '_r'] = 'Not yet'; finish(it.id); });
  on('[data-bhint]', function () { S.hint[it.id] = (S.hint[it.id] | 0) + 1; A.save(); redraw(); });
  on('[data-text]', function () {
    if (it.read) { var r = it.read(val(it.id)); tried(it, r.ok); flash[it.id] = r; A.save(); redraw(r.ok ? '[data-ok5]' : '#b_' + it.id); return; }
    if (!val(it.id).trim() && flash[it.id] !== 'blank') { flash[it.id] = 'blank'; redraw('#b_' + it.id); return; }
    if (it.key) { flash[it.id] = 'key'; redraw('[data-rate]'); return; }
    finish(it.id);
  });
  on('[data-rate]', function (b) { S.v[it.id + '_r'] = b.getAttribute('data-rate'); finish(it.id); });
  on('[data-ask]', function (b) {
    var i = +b.getAttribute('data-ask');
    if (it.a === undefined) { S.v[it.id] = i; if (told(it)) { A.save(); redraw('[data-ok5]'); } else finish(it.id); return; }
    if (it.most) { S.v[it.id] = i; flash[it.id] = 'yes'; } else { if (i === it.a) S.v[it.id] = i; tried(it, i === it.a); }
    A.save(); redraw();
  });
  on('[data-pick]', function (b) { var i = +b.getAttribute('data-pick'); if (i === it.a) S.v[it.id] = i; tried(it, i === it.a); A.save(); redraw(); });
  on('[data-num]', function () {
    var n = num(it.id), m = '', deps = {};
    if (isNaN(n)) m = 'Type a number, for example ' + (it.eg || 2) + '.';
    else if (it.any) m = '';
    else if (it.check) m = it.check(n, reader(it, deps)) || '';
    else if (it.a !== undefined) m = Math.abs(n - it.a) <= (it.tol || 0) + 1e-9 ? '' : it.hint || 'Count again.';
    if (isNaN(n)) { flash[it.id] = m; redraw('#b_' + it.id); return; }
    if (checked(it)) { tried(it, !m); if (!m) based(it, deps); }
    if (m) { flash[it.id] = m; A.save(); redraw('#b_' + it.id); } else if (it.x && checked(it)) { A.save(); redraw('[data-ok5]'); } else finish(it.id);
  });
  on('[data-cmp]', function (b) { S.v[it.id] = b.getAttribute('data-cmp'); finish(it.id); });
  on('[data-table]', function () {
    var l = cells(it), bad = {}, n = 0, deps = {}, rb = reader(it, deps);
    if (it.need && l.filter(function (c) { return val(c.id).trim(); }).length < it.need && flash[it.id] !== 'few') { flash[it.id] = 'few'; redraw('table.fill [data-v]'); return; }
    l.forEach(function (c) { var m = cellBad(c, rb); if (m) { bad[c.id] = m; n++; } });
    if (checked(it)) { tried(it, !n); if (!n) based(it, deps); }
    if (n) { flash[it.id] = bad; A.save(); redraw('.cellin.bad'); } else finish(it.id);
  });
  // match and label
  on('[data-left]', function (b) { picked[it.id] = b.getAttribute('data-left'); delete flash[it.id]; redraw('.chips button:not([disabled])'); });
  on('[data-right]', function (b) {
    var v = o(S.v[it.id]), n = b.getAttribute('data-right'), keys = it.type === 'match' ? it.pairs.map(function (p, i) { return String(i); }) : it.spots.map(function (p) { return p.id; });
    var at = picked[it.id] !== undefined && (it.off || v[picked[it.id]] === undefined) ? picked[it.id] : nextFree(keys, v); if (at === undefined) return;
    var ok = it.off || (it.type === 'match' ? it.pairs[+at][1] : it.spots.filter(function (p) { return p.id === at; })[0].name) === n;
    if (ok) { v[at] = n; S.v[it.id] = v; delete picked[it.id]; delete flash[it.id]; delete S.v[it.id + '_r']; if (!it.off && !nextFree(keys, v) && S.first[it.id] === undefined) S.first[it.id] = true; } else tried(it, false);
    A.save(); redraw();
  });
  // order
  function ord(fn) { return function (b) { var v = Array.isArray(S.v[it.id]) ? S.v[it.id].slice() : []; fn(v, b); S.v[it.id] = v; delete flash[it.id]; A.save(); redraw(); }; }
  on('[data-in]', ord(function (v, b) { v.push(+b.getAttribute('data-in')); }));
  on('[data-up]', ord(function (v, b) { var i = +b.getAttribute('data-up'); v.splice(i - 1, 0, v.splice(i, 1)[0]); }));
  on('[data-down]', ord(function (v, b) { var i = +b.getAttribute('data-down'); v.splice(i + 1, 0, v.splice(i, 1)[0]); }));
  on('[data-out]', ord(function (v, b) { v.splice(+b.getAttribute('data-out'), 1); }));
  on('[data-order]', function () { tried(it, rightOrder(it, S.v[it.id])); A.save(); redraw(); });
  // spot
  function spot(id) { if (it.a === undefined) { if (!id) return; S.v[it.id] = id; finish(it.id); return; } var ok = [].concat(it.a).indexOf(id) > -1; if (ok) S.v[it.id] = id; tried(it, ok); A.save(); redraw(); }
  on('[data-spot]', function (b) { spot(b.getAttribute('data-spot')); });
  if (it.type === 'spot' && !stage.querySelector('.dot.ok')) { var pw = stage.querySelector('.tapme .pw'); if (pw) pw.addEventListener('click', function (e) { if (e.target.closest('.dot')) return; if (!it.grid) { spot(''); return; }   // grid: [columns, rows], one photo per place: a tap anywhere on a photo picks it
    var r = pw.getBoundingClientRect(), g = it.grid, s = it.spots[Math.min(g[1] - 1, Math.floor((e.clientY - r.top) / r.height * g[1])) * g[0] + Math.min(g[0] - 1, Math.floor((e.clientX - r.left) / r.width * g[0]))]; if (s) spot(s.id); }); }
  // explore
  on('[data-see]', function (b) { var id = b.getAttribute('data-see'), p = it.spots.filter(function (x) { return x.id === id; })[0]; opened[it.id] = id; if (!p.ask) seen(it, id); redraw(); });
  on('[data-sq]', function (b) {
    var p = it.spots.filter(function (x) { return x.id === opened[it.id]; })[0], a = p.ask, i = +b.getAttribute('data-sq');
    if (a.a === undefined || i === a.a) { S.v[a.id] = i; if (a.a !== undefined && S.first[a.id] === undefined) S.first[a.id] = true; delete flash[a.id]; seen(it, p.id); redraw('#seeBox'); }
    else { if (S.first[a.id] === undefined) S.first[a.id] = false; flash[a.id] = 'no'; A.save(); redraw(); }
  });
  // models
  on('[data-model]', function () {
    if (!M) return; var r = it.off ? { ok: true } : it.type === 'beads' ? M.check(it.stage) : M.check ? M.check() : { ok: true };
    var d = it.type === 'beads' ? M.state() : M.data(); if (it.type === 'beads') { S.bd[it.group || it.id] = d; }
    if (!it.off) { tried(it, r.ok); if (!r.ok) flash[it.id] = r; else if (it.type === 'model') based(it, JSON.parse(JSON.stringify((models[it.id] || {}).deps || {}))); }
    if (it.type === 'model') S.v[it.id] = d; else if (r.ok) { S.bd[it.id] = JSON.parse(JSON.stringify(d)); S.v[it.id] = 'done'; }
    A.save(); if (it.off || (r.ok && !it.x)) finish(it.id); else redraw(r.ok ? '[data-ok5]' : '[data-model]');
  });
  on('[data-redo]', function () { S.bd[it.group || it.id] = JSON.parse(JSON.stringify(S.bd[it.id])); delete models['g:' + (it.group || it.id)]; flash[it.id] = 'redo'; A.save(); redraw(); });
  fitPics(); focusNow();
}
function seen(it, id) { var v = o(S.v[it.id]); v[id] = 1; S.v[it.id] = v; A.save(); }
function forget() { pads = {}; models = {}; flash = {}; miss = {}; picked = {}; opened = {}; place = ''; }
function focusNow() {
  if (!wantFocus) return; wantFocus = false;
  var q = el('nowLead'), nx = el('next');
  if (q) {
    q.focus({ preventScroll: true });
    var nav = document.querySelector('.bios-nav'), top = (nav ? nav.getBoundingClientRect().bottom : 0) + 8, r = q.closest('li').getBoundingClientRect();
    if (r.top < top || r.bottom > innerHeight - 8) window.scrollTo(0, Math.max(0, window.scrollY + r.top - top));
  } else { nx = document.querySelector('[data-nextnow]') || nx; if (!nx.disabled) nx.focus({ preventScroll: false }); }
}
// ---- last step: what to go back to ----
function from(it, i) { var n = A.STEPS[i].name, l = it.lead || ''; return n + (l && l !== n ? ', ' + l : ''); }   // where a question is: "Water, Stop 2: Root"
function wrote(it) {
  var t = /^(text|num)$/.test(it.type) ? val(it.id).trim() + (it.type === 'num' && it.unit ? ' ' + plain(it.unit) : '') : it.type === 'beads' ? 'your cell' : it.type === 'model' ? 'your model' :
    it.type === 'match' ? it.pairs.map(function (p, i) { return plain(p[0]) + ' → ' + plain(o(S.v[it.id])[i] || '…'); }).join('; ') : it.type === 'label' ? it.spots.map(function (p, i) { return no(p, i) + ' ' + plain(o(S.v[it.id])[p.id] || '…'); }).join('; ') : brief(it); t = t || '(left blank)';
  return t.length > 300 ? t.slice(0, 300) + '…' : t;
}
function review() {
  var lost = [], notyet = [], sur = [], asks = [], redo = [], differ = [], left = [], h = '';
  A.STEPS.forEach(function (st, i) {
    if (!st.back && (st.seq || st.items || st.finished) && !stepDone(st)) left.push(i);
    (st.seq || []).forEach(function (it) {
      if (it.type === 'draw' && S.done[it.id]) it.list.forEach(function (k) { if (!S.ticks[k[0]]) lost.push([k, it]); });
      if (S.v[it.id + '_r'] === 'Not yet') notyet.push([it, i]);
      if (it.type === 'cmp' && (S.v[it.id] === 'Partly' || S.v[it.id] === 'It surprised me' || S.v[it.id] === 'It was different')) sur.push(it);
      if (it.type === 'ask' && it.a !== undefined && S.v[it.id] !== undefined) { if (+S.v[it.id] !== it.a) (it.most ? differ : redo).push([it, i]); }
      else if (waits(it) && !it.tell && S.done[it.id]) asks.push(row(from(it, i), it.q || it.label, wrote(it)));
      if (it.type === 'explore') it.spots.forEach(function (p) { var a = p.ask; if (a && a.hid && !a.tell && S.v[a.id] !== undefined) asks.push(row(from(it, i) + ', ' + p.name, a.q, plain(a.opts[+S.v[a.id]] || ''))); });
      if (it.type === 'table' && !it.off) cells(it).forEach(function (c) { var t = val(c.id).trim(); if (c.hid && t) asks.push(row(from(it, i), [c.row, c.col].filter(Boolean).join(', ') + ':', c.opts ? plain(c.opts[+t] || '') : t)); });
    });
  });
  function row(where, q, mine) { return '<li><b>' + rich(where) + (/[.?!:…]$/.test(where) ? '' : '.') + '</b> ' + rich(q || '') + ' <mark>' + esc(mine) + '</mark></li>'; }
  function go(m) { return '<button type="button" data-go="' + m[1] + '" data-item="' + m[0].id + '">' + rich(from(m[0], m[1])) + '</button>'; }
  if (left.length) h += '<p class="q">Not finished yet:</p><div class="row">' + left.map(function (i) { return '<button type="button" data-go="' + i + '">' + (i + 1) + '. ' + rich(A.STEPS[i].name) + '</button>'; }).join('') + '</div>';
  if (lost.length) h += '<p class="q">Not on your sketch yet. Find it, or ask the instructor:</p>' + lost.map(function (m) { return '<label class="tick"><input type="checkbox" data-bk="' + m[0][0] + '"><span>' + rich(m[0][1]) + (m[1].lens ? ' (' + rich(m[1].lens) + ')' : '') + '</span></label>'; }).join('');
  if (notyet.length) h += '<p class="q">You left these for later. Try them again:</p><div class="row">' + notyet.map(go).join('') + '</div>';
  sur.forEach(function (it) { h += '<p><b>' + (S.v[it.id] === 'Partly' ? 'Partly matched your guess' : S.v[it.id] === 'It was different' ? 'Different from your guess' : 'This surprised you') + ':</b> ' + rich(it.about || it.lead) + '</p>'; });
  if (redo.length) h += '<p class="q">Answered before this page could check it. Try again:</p><div class="row">' + redo.map(go).join('') + '</div>';
  if (differ.length) h += '<p class="q">Your result was different from most groups. Show your instructor:</p><ul class="back">' + differ.map(function (m) { return row(from(m[0], m[1]), m[0].q, wrote(m[0])); }).join('') + '</ul>';
  if (asks.length) h += '<p class="q">Still being checked by your instructor:</p><ul class="back">' + asks.join('') + '</ul>';
  return '<section class="card"><h2>Before you go on</h2>' + (learn() ? measure() + missed() : C.measure ? measure() : '') + (h || (learn() && toStudy().length ? '' : '<p class="msg ok">Nothing left open on this page.</p>'));
}
function toStudy() {   // [item, step, felt sure, what to call it]: missed on the first try and not yet fixed
  var l = []; C.steps.forEach(function (st, i) { (st.seq || []).forEach(function (it) {
    var n = it.left && S.done[it.id] ? it.left(b5) : 0; if (n) { l.push([it, i, false, st.name + ': ' + n + (n > 1 ? ' names' : ' name')]); return; }
    if (S.v[it.id + '_2'] === 'ok' || !S.done[it.id] || S.v[it.id + '_r'] === 'Not yet') return;
    if (S.first[it.id] === false && checked(it)) l.push([it, i, S.sure[it.id] === 'sure', from(it, i)]);
    else if (it.type === 'explore' && it.spots.some(function (p) { return p.ask && S.first[p.ask.id] === false; })) l.push([it, i, false, from(it, i)]);
  }); }); return l.sort(function (a, b) { return b[2] - a[2]; });
}
function missed() {
  var l = toStudy(), fixed = Object.keys(S.v).filter(function (k) { return /_2$/.test(k) && S.v[k] === 'ok'; }).length, h = '';
  if (l.length) h = '<p class="q">' + (l.length > 1 ? 'Try these again. Start with the first one:' : 'Try this one again:') + '</p><div class="row">' + l.slice(0, 3).map(function (m) { return '<button type="button" data-again="' + m[1] + '" data-item="' + m[0].id + '">' + rich(m[3]) + (m[2] ? ' <b>(you felt sure)</b>' : '') + '</button>'; }).join('') + '</div>' + (l.length > 3 ? '<p class="tiny">' + (l.length - 3) + ' more after these.</p>' : '');
  return h + (fixed ? '<p class="msg ok">✓ ' + fixed + ' tried again and done.</p>' : '');
}
function measure() {
  if (learn()) return measure2();
  var r = score(S, C), n = r.sure.guess + r.sure.think + r.sure.sure;
  return '<ul class="three"><li><b>Finished</b><span>' + r.done + ' of ' + r.of + ' tasks</span></li><li><b>How sure you felt</b><span>' + (n ? r.sure.sure + ' sure, ' + r.sure.think + ' think so, ' + r.sure.guess + ' guessing' : 'not asked yet') + '</span></li><li><b>Right on the first try</b><span>' + (r.checked ? r.right + ' of ' + r.checked + ' checked questions' : 'nothing checked yet') + '</span></li></ul>' +
    (r.sureMissed.length ? '<p class="q">You felt sure, but missed. Look at these again:</p><ul class="back">' + r.sureMissed.map(function (it) { var i = 0; A.STEPS.forEach(function (st, k) { if ((st.seq || []).concat(st.items || []).indexOf(it) > -1) i = k; }); return '<li><b>' + rich(from(it, i)) + (/[.?!:…]$/.test(from(it, i)) ? '' : '.') + '</b> ' + rich(it.q || it.label || '') + '</li>'; }).join('') + '</ul>' : '');
}
function measure2() {   // how sure, beside how often right: only what was really asked
  var r = score(S, C), by = { sure: [0, 0], think: [0, 0], guess: [0, 0] }, W = { sure: 'Sure', think: 'Think so', guess: 'Guessing' }, t;
  items(C).forEach(function (it) { var b = by[S.sure[it.id]]; if (b && S.first[it.id] !== undefined) { b[1]++; if (S.first[it.id]) b[0]++; } });
  t = ['sure', 'think', 'guess'].filter(function (k) { return by[k][1]; }).map(function (k) { return W[k] + ': ' + by[k][0] + ' of ' + by[k][1] + ' right'; }).join('<br>');
  return '<ul class="three"><li><b>Finished</b><span>' + r.done + ' of ' + r.of + ' tasks</span></li>' + (r.checked ? '<li><b>Right on the first try</b><span>' + r.right + ' of ' + r.checked + ' questions</span></li>' : '') + (t ? '<li><b>When you felt…</b><span>' + t + '</span></li>' : '') + '</ul>';
}
var b5 = { val: val, num: num, S: function () { return S; }, esc: esc, rich: rich, quote: quote, pic: picHtml, save: function () { var st = A.STEPS[S.step], it = st && st.seq && cur(st); if (it && it.type === 'model') calm(); A.save(); }, changed: function () { calm(); A.save(); }, shown: function () { return shown(C.lab); }, redraw: function () { redraw(); }, finish: function (id) { finish(id); }, go: function (i, id) { S.at = id || ''; wantFocus = true; A.go(i); }, live: function (it) { return live(it); } };

// ---- the same page in a second tab: the answers are joined, the place where you are stays ----
var MAPS = ['v', 'done', 'first', 'sure', 'ticks', 'hint', 'sk', 'bd', 'ans', 'txt', 'seen', 'ord', 'last', 'dep', 're', 'w'];
function join() {
  var t; try { t = JSON.parse(localStorage.getItem(C.key)); } catch (e) { return; }
  if (!t || typeof t !== 'object' || !S || !A) return;
  if (C.resets || C.clears) resetsOf(t);
  var got = false, more = false, bd = false, sk = [];
  MAPS.forEach(function (m) {
    var theirs = o(t[m]), mine = S[m] = o(S[m]), k;
    for (k in theirs) if (JSON.stringify(theirs[k]) !== JSON.stringify(mine[k])) { mine[k] = theirs[k]; got = true; if (m === 'bd' || m === 'v') bd = true; if (m === 'sk') sk.push(k); }
    for (k in mine) if (theirs[k] === undefined && !(m === 'ans' && !Object.keys(o(mine[k])).length)) more = true;
  });
  if (C.joined && C.joined(t, S)) got = true;
  if (more) A.save();
  if (!got) return;
  if (bd) models = {}; sk.forEach(function (k) { delete pads[k]; });
  var a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && el('stage').contains(a) && document.hasFocus()) a.addEventListener('blur', function () { setTimeout(function () { redraw(); }, 150); }, { once: true });
  else { var y = window.scrollY; A.render(); window.scrollTo(0, y); }
}
function shell(cfg) {
  if (el('stage')) return;
  var m = document.querySelector('main') || document.body.insertBefore(document.createElement('main'), document.body.firstChild);
  m.innerHTML = '<div class="top"><h1>' + rich(cfg.title || document.title) + '</h1>' + (cfg.pages ? '<p class="kick">Lab manual p. ' + rich(cfg.pages) + '</p>' : '') + '<details id="stepsMenu"><summary>All steps</summary><div id="stepsList"></div></details></div>' + (cfg.where ? '<p class="where"><b>In the whole process:</b> ' + rich(cfg.where) + '</p>' : '') +
    '<div class="prog"><div class="lab"><span id="stepName"></span><span id="stepNum"></span></div><div class="bar"><i id="barFill"></i></div></div><div id="stage"></div><div class="nextrow"><button id="back" type="button">Back</button><button id="next" type="button" class="go">Next</button></div>';
}
function init(cfg) {
  document.body.classList.toggle('drafts-off', !shown(cfg.lab)); document.body.classList.toggle('near', !!cfg.near); C = prep(cfg); document.body.classList.toggle('fit', learn()); shell(cfg); cfg.clears = true; cfg.look = cfg.look || { label: 'One thing I want to look at again', ph: '' };
  if (cfg.steps.length < 2 && cfg.lookback !== false) cfg.steps.push({ name: 'Look back', back: true });
  cfg.steps.forEach(function (st) {
    if (st.seq) st.ready = function () { return stepDone(st); };
    var own = st.custom;
    st.custom = function (s) {
      S = s; A = A || { STEPS: cfg.steps }; if (cfg.resets) home(); if (cfg.near) yWas = window.scrollY;
      if (S.prac) return '';
      settle(st);
      return (st.seq ? seqCard(st) : '') + (st.items ? '' : sideOn(st) ? '<div class="aside">' + sideOf(st) + '</div>' : '') +
        (st.back && !cfg.fixList ? review() + ((typeof st.end === 'function' ? st.end(b5) : st.end) || '') + '<div class="row"><button type="button" id="startOver">Start this page over</button></div></section>' : '') + (own ? own(s, b5) : '');
    };
  });
  var fix0 = cfg.fix;
  cfg.fix = function (s) { S = s; ['done', 'v', 'first', 'sure', 'sk', 'bd', 'dep', 're'].forEach(function (k) { s[k] = o(s[k]); }); s.at = typeof s.at === 'string' ? s.at : ''; if (fix0) fix0(s); };
  cfg.after = function (s, api) {
    S = s; A = api; var st = api.STEPS[s.step];
    if (st.items && sideOn(st)) el('stage').insertAdjacentHTML('beforeend', '<div class="aside">' + sideOf(st) + '</div>');
    if (cfg.clears) clearRow(st); after(s, api); if (cfg.resets && st.seq && !s.prac) beside(el('stage'));
    if (st.mount && !s.prac) st.mount(el('stage'), api, b5);
    if (cfg.near) near();
  };
  Mastery.init(cfg);
  window.addEventListener('storage', function (e) { if (e.key !== C.key) return; if (e.newValue === null) { if (C.clears) emptied(); else { forget(); A.reset(); } } else join(); });
  window.addEventListener('focus', join); document.addEventListener('visibilitychange', function () { if (!document.hidden) join(); }); window.addEventListener('pageshow', function (e) { if (e.persisted) join(); });
}
// a page's own list of steps, for My Sheet and Study: runs only its inline init script and hands the list back
// a page's own data files (words10.js, manual10.js ...) are loaded before its questions are read: each file once, in the order of the page
var files = {};
function load(url) {
  var k = url.pathname;
  if (!files[k]) files[k] = [].some.call(document.scripts, function (s) { return s.src && new URL(s.src).pathname === k; }) ? Promise.resolve() : new Promise(function (done, no) {
    var s = document.createElement('script'); s.src = url.href; s.onload = function () { done(); }; s.onerror = function () { delete files[k]; s.remove(); no(new Error(k + ' did not load')); }; document.head.appendChild(s);
  });
  return files[k];
}
function read(lab, path) {
  return fetch(root(lab) + path).then(function (r) { if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }).then(function (t) {
    var page = new URL(root(lab) + path, location.href), home = new URL(root(lab), location.href), all = [].slice.call(new DOMParser().parseFromString(t, 'text/html').scripts);
    var own = all.map(function (s) { return s.getAttribute('src'); }).filter(Boolean).map(function (u) { return new URL(u, page); }).filter(function (u) { return u.origin === home.origin && u.pathname.indexOf(home.pathname) === 0; });
    return own.reduce(function (p, u) { return p.then(function () { return load(u); }); }, Promise.resolve()).then(function () { return all; });
  }).then(function (all) {
    var code = all.map(function (s) { return s.getAttribute('src') ? '' : s.textContent; }).filter(function (s) { return /Lab(Bench\.init|Words\.init|Process\.\w+)\s*\(/.test(s); })[0], cfg = null;
    if (!code) throw new Error('No LabBench.init in ' + path);
    var LB = Object.create(window.LabBench), LP = Object.create(window.LabProcess || {});
    LB.init = function (c) { cfg = c; };
    var LW = { init: function (c) {   // Words to Know: only "In my words" and the page's own steps hold answers
      cfg = {}; for (var k in c) cfg[k] = c[k]; cfg.steps = (c.mine ? [{ name: 'In my words', seq: [{ id: 'mine', type: 'grid', lead: 'In my words', boxes: c.mine.terms.map(function (f) { return [f[0], f[2] || f[1], '']; }) }] }] : []).concat(c.steps || []);
    } };
    ['focal', 'journeys', 'rebuild', 'newCase'].forEach(function (k) { LP[k] = function (c) { cfg = window.LabProcess.steps[k](c); }; });
    new Function('LabBench', 'LabProcess', 'LabWords', code)(LB, LP, LW);
    if (!cfg) throw new Error('No steps in ' + path);
    cfg.lab = cfg.lab || lab; return prep(cfg);
  });
}
window.LabBench = { thin: thin, init: init, read: read, items: items, cells: cells, checked: checked, score: score, live: function (it, lab) { return live(it, lab); }, approved: approved, shown: shown, local: LOCAL, groups: groups, either: either, inPlace: inPlace, rich: rich, plain: plain, esc: esc, att: att, quote: quote, pic: picHtml, root: root, num: toNum, FOLDER: FOLDER };
})();

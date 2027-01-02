/* Five questions at a time, from memory, one on the screen (12/23/2026). Used by the Lab 1 Mastery Hub and Study pages. After read-number.js. Raise ?v= in the pages when this changes.
 * Right from memory = not asked again that day; right on two different days = finished. A finished one comes back after 3 weeks, and right again: after 6, 12 and at most 24 weeks (step 5.4 of the study plan; the planner counts the same way). Missed = the answer and the reason show, it comes back a few questions later, and the next round starts with it.
 * Recall({ key, title, note, by: 'five' or 'topic' (one whole topic at a time), topics: [{ name, link, story, qs }], start, more })
 * Question: { id, text, why, type }  mc: options, correct (number) · mc-multi: correct [..] · matching: pairs [{prompt, target}], options · tf-justify: boolCorrect, justifyOptions, justifyCorrect
 *   taps: parts [{q, o: choices, a: [right ones], many, yes: line kept on the screen}] (the Lab 3 questions)
 *   numeric: correct, tolerance, unit, paper (level of the train tracks on paper), formula (then it has three steps), divides (the steps have a fraction), conv: [number as text, from, to] (two boxes, decimal and exponential, and the train track shows with the answer; needs own-track.js) · text, cloze: correct, variations, preText, postText
 * Saved under _p {id: {n: 0 missed, 1 right on one day, 2 right on two days; d: day of the last right answer; m: misses; t: day a missed one came back (by topic); w: days until a finished one comes back, 21 when it is not there}} and _run (the round that is open).
 * Any other name in the record is an answer from the earlier page: read for credit and for "My earlier answers", never changed. */
window.Recall = function (cfg) {
'use strict';
var KEY = cfg.key, T = cfg.topics, app = document.getElementById('app'), ALL = [], S = {}, now = null, BY5 = cfg.by !== 'topic';
T.forEach(function (t, i) { t.qs.forEach(function (q) { q.t = i; ALL.push(q); }); });
function load() { var x; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start empty */ } S = x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
// writes the open round and the questions in l; everything else stays as it is on the device now, so a second tab of the page loses nothing
function save(l) {
  var x; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* private window */ }
  if (x && typeof x === 'object' && !Array.isArray(x)) { x._p = x._p && typeof x._p === 'object' ? x._p : {}; (l || []).forEach(function (q) { x._p[q.id] = S._p[q.id]; }); x._run = S._run; S = x; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ }
}
function day() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function by(id) { return ALL.filter(function (q) { return q.id === id; })[0]; }
function rec(q) { return S._p[q.id] || {}; }
function known(q) { return rec(q).n > 0; }
function missed(q) { return rec(q).n === 0; }
function fresh(q) { return rec(q).n === undefined; }
function older(q) { return rec(q).n === 1 && rec(q).d !== day(); }
function later(q) { var r = rec(q), m = r.n === 2 && /^(\d{4})-(\d\d)-(\d\d)$/.exec(r.d || ''); if (!m) return false; var t = new Date(); return Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(+m[1], m[2] - 1, +m[3])) / 864e5) >= (r.w > 0 ? r.w : 21); }      // finished weeks ago: did it stay?
function due(q) { return (missed(q) && (BY5 || rec(q).t !== day())) || fresh(q) || older(q); }      // by topic: a missed one that came back rests until another day
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function el(id) { return document.getElementById(id); }
function put(h, focus, asking) { app.innerHTML = h; document.body.classList.toggle('asking', !!asking); if (focus) { var f = app.querySelector(focus); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { f(b); }; }); }

// ---- typed words: the spelling check of the earlier page (Levenshtein, 75% alike) ----
function far(a, b) { var p = [], c, i, j; for (j = 0; j <= a.length; j++) p[j] = j; for (i = 1; i <= b.length; i++) { c = [i]; for (j = 1; j <= a.length; j++) c[j] = b[i - 1] === a[j - 1] ? p[j - 1] : 1 + Math.min(p[j - 1], p[j], c[j - 1]); p = c; } return p[a.length]; }
function norm(t) { return String(t).toLowerCase().trim().replace(/[.!]+$/, '').replace(/\s+/g, ' '); }
function alike(t, q) { t = norm(t); return !!t && [q.correct].concat(q.variations || []).some(function (x) { x = norm(x); return 1 - far(t, x) / Math.max(t.length, x.length) >= 0.75; }); }
function num(q, t) { var v = readNumber(t); return Math.abs(v - q.correct) <= (q.tolerance || Math.abs(q.correct) * 0.001); }
// ---- a question that is tapped, as steps: { q, o: choices, a: right ones } ----
function taps(q) {
  if (q.type === 'taps') return q.parts;
  if (q.type === 'mc') return [{ o: q.options, a: [q.correct] }];
  if (q.type === 'mc-multi') return [{ o: q.options, a: q.correct, many: 1 }];
  if (q.type === 'matching') return q.pairs.map(function (p) { return { q: p.prompt, o: q.options, a: [q.options.indexOf(p.target)] }; });
  if (q.type === 'tf-justify') return [{ o: ['Yes', 'No'], a: [q.boolCorrect ? 0 : 1] }, { q: 'Why?', o: q.justifyOptions, a: [q.justifyCorrect] }];
  return null;
}
function answer(q) {
  if (q.type === 'taps') return q.parts.map(function (p) { return p.yes; }).join('<br>');
  if (q.type === 'matching') return q.pairs.map(function (p) { return '<b>' + p.prompt + ':</b> ' + p.target; }).join('<br>');
  if (q.type === 'tf-justify') return '<b>' + (q.boolCorrect ? 'Yes' : 'No') + '.</b> ' + q.justifyOptions[q.justifyCorrect];
  if (q.type === 'mc' || q.type === 'mc-multi') return '<b>' + [].concat(q.correct).map(function (i) { return q.options[i]; }).join(', ') + '</b>';
  if (q.conv) return OwnTrack.picture.apply(null, q.conv);
  if (q.type === 'numeric') return '<b>' + (q.show || q.correct) + (q.unit ? ' ' + q.unit : '') + '</b>';
  return '<b>' + (q.type === 'cloze' ? q.preText + q.correct + (q.postText || '') : q.correct) + '</b>';
}
// ---- answers from the earlier page ----
function old(q) { return S[q.id]; }
function wasRight(q) {
  var v = old(q); if (v === undefined || v === '' || v === null) return false;
  if (q.type === 'mc') return +v === q.correct;
  if (q.type === 'mc-multi') return Array.isArray(v) && v.slice().sort().join() === q.correct.slice().sort().join();
  if (q.type === 'matching') return q.pairs.every(function (p, i) { return norm(v[i] || '') === norm(p.target); });
  if (q.type === 'tf-justify') return v.tf === String(q.boolCorrect) && +v.just === q.justifyCorrect;
  if (q.type === 'numeric') return num(q, v) && (!q.formula || !!(S[q.id + '_f'] && S[q.id + '_n']));
  return alike(v, q);
}
function said(q) {
  var v = old(q), o = q.options, a = '';
  if (q.type === 'mc-multi' && !Array.isArray(v)) v = undefined;   // damaged record: skip it, never stop the page
  if (v !== undefined && v !== null && v !== '') a = q.type === 'mc' ? o[v] : q.type === 'mc-multi' ? v.map(function (i) { return o[i]; }).join(', ') : q.type === 'matching' ? q.pairs.map(function (p, i) { return v[i] ? p.prompt + ': ' + v[i] : ''; }).filter(Boolean).join('; ')
    : q.type === 'tf-justify' ? [v.tf === 'true' ? 'Yes' : v.tf === 'false' ? 'No' : '', q.justifyOptions[v.just]].filter(Boolean).join('. ') : v;
  return [S[q.id + '_f'], S[q.id + '_n'], a].filter(Boolean).join(' → ');
}
load(); if (!S._p || typeof S._p !== 'object') { S._p = {}; ALL.forEach(function (q) { if (wasRight(q)) S._p[q.id] = { n: 1, d: '' }; }); if (Object.keys(S._p).length) save(ALL.filter(function (q) { return S._p[q.id]; })); }

// ---- the home screen: one big button ----
function finished(i) { return T[i].qs.every(known); }
function progress() {
  var n = T.filter(function (t, i) { return finished(i); }).length, two = ALL.filter(function (q) { return rec(q).n === 2; }).length;
  return '<p class="prog5"><b>Topics finished: ' + n + ' of ' + T.length + '</b> <span class="dots" aria-hidden="true">' + T.map(function (t, i) { return '<i class="' + (finished(i) ? 'd' : t.qs.some(function (q) { return !fresh(q); }) ? 'h' : '') + '"></i>'; }).join('') + '</span></p>' + (cfg.ready && two ? '<p>' + two + ' of ' + ALL.length + ' are exam ready: right on 2 different days.</p>' : '');
}
function round(topic) {
  var i = topic, pool; if (i === undefined && !BY5) { for (i = 0; i < T.length && !T[i].qs.some(due); i++); if (i === T.length) for (i = 0; i < T.length && !T[i].qs.some(later); i++); if (i === T.length) i = undefined; }
  pool = i === undefined ? ALL : T[i].qs;
  var l = pool.filter(function (q) { return missed(q) && due(q); }).concat(pool.filter(fresh), pool.filter(older)); if (!l.length) { l = pool.filter(later); l = topic === undefined ? l.slice(0, 5) : l.length ? l.concat(mix(pool.filter(function (q) { return !later(q); }))) : l; } if (!l.length) l = pool.filter(missed); if (!l.length) l = mix(pool.slice());
  if (BY5 || i === undefined) l = l.slice(0, 5);
  S._run = { l: l.map(function (q) { return { id: q.id }; }), at: 0, t: topic === undefined ? null : topic }; save(); ask();
}
function home(focus, open) {
  now = null; load(); S._p = S._p || {};
  var weak = ALL.filter(missed).length, run = S._run, left = run ? run.l.length - run.at : 0, d = ALL.filter(due).length, back = ALL.filter(later).length, any = Object.keys(S._p).length, all = ALL.every(function (q) { return rec(q).n === 2; });
  var label = left ? 'Keep going: ' + left + (left === 1 ? ' question' : ' questions') : d ? cfg.start(any, d) : weak ? 'Go again: ' + weak + ' you missed' : back ? 'Did it stay? ' + Math.min(back, 5) + (back === 1 ? ' question' : ' questions') : 'Practice 5 more', had = ALL.filter(function (q) { return said(q); });
  put('<div class="head"><h1 tabindex="-1">' + cfg.title + '</h1></div>' + (!left && !d ? '<p class="lead">' + (back && !weak ? 'You knew ' + (back === 1 ? 'this one' : 'these') + ' weeks ago. Try again from memory.' : all ? 'You know all of it: right on 2 different days.' : weak ? 'You went through all of it today.' : 'Done for today. You know every one. Come back another day: each one is asked one more time, so it stays.') + '</p>' : '') +
    '<button type="button" class="go big" id="go">' + label + '</button>' + progress() + (cfg.note || '') +
    '<div class="foot"><button type="button" class="soft" id="pick" aria-expanded="' + !!open + '">Choose a topic</button>' + (had.length ? '<button type="button" class="soft" id="old">My earlier answers</button>' : '') + '</div>' +
    '<div class="sets" id="topics"' + (open ? '' : ' hidden') + '>' + T.map(function (t, i) { var n = t.qs.filter(known).length; return '<button type="button" data-t="' + i + '" class="' + (finished(i) ? 'all' : '') + '"><span class="no">' + (finished(i) ? '✓' : i + 1) + '</span><span><b>' + t.name + '</b>You know ' + n + ' of ' + t.qs.length + '</span></button>'; }).join('') + '</div>');
  on('#go', function () { if (left) return ask(); if (!d && weak) { var l = ALL.filter(missed); l.forEach(function (q) { delete S._p[q.id].t; }); save(l); } round(); });
  on('#pick', function (b) { var t = el('topics'); t.hidden = !t.hidden; b.setAttribute('aria-expanded', !t.hidden); });
  on('[data-t]', function (b) { round(+b.dataset.t); });
  on('#old', function () { put('<div class="head"><h1 tabindex="-1">My earlier answers</h1><button type="button" class="end" id="home">Back</button></div><div class="q"><ul class="old">' + had.map(function (q) { return '<li><b>' + q.text + '</b><br>' + esc(said(q)) + '</li>'; }).join('') + '</ul><div class="foot"><button type="button" class="soft" id="print">Print</button></div></div>', 'h1'); on('#home', function () { home(true); }); on('#print', function () { window.print(); }); });
  if (focus) { app.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
// ---- one question ----
function ask() {
  var run = S._run, item = run && run.l[run.at], q = item && by(item.id); if (!q) return finish();
  var P = taps(q), t = T[q.t], done = run.l.filter(function (x, i) { return i < run.at && !x.back; }).length, firsts = run.l.filter(function (x) { return !x.back; }).length;
  now = { q: q, item: item, step: 0, tries: 0, over: false }; save();
  var h = '<div class="head"><h1>' + t.name + '</h1><p><b>' + (item.back ? 'This one is back' : (done + 1) + ' of ' + firsts) + '</b></p><button type="button" class="end" id="stop">Stop</button></div>' + (t.story ? '<div class="story">' + t.story + '</div>' : '') + '<section class="q"><h2 tabindex="-1" id="qh">' + q.text + '</h2><div id="body">';
  if (P) h += '<div id="taps"></div>';
  else if (q.formula) h += steps(q);
  else if (q.conv) h += '<form class="type two"><label>Decimal <span><input id="a" type="text" autocomplete="off" autocapitalize="off"><b>' + q.unit + '</b></span></label><label>Exponential <span><input id="ax" type="text" autocomplete="off" autocapitalize="off" placeholder="like 4.8 x 10^-3"><b>' + q.unit + '</b></span></label><button type="submit" class="go">Check</button></form>' + (q.paper ? '<div class="foot paper"><a class="btn" target="_blank" rel="noopener" href="/101Labs/01_Science_of_Biology/prelab/OnPaper.html?level=' + q.paper + '">Do it on paper: Level ' + q.paper + '</a><button type="button" class="soft" id="photo">Add a photo of my paper</button><input type="file" accept="image/*" id="file" hidden></div><div id="pic"></div>' : '');
  else if (q.type === 'numeric') h += '<form class="type"><input id="a" type="text" autocomplete="off" autocapitalize="off" aria-label="Your answer' + (q.unit ? ' in ' + q.unit : '') + '">' + (q.unit ? '<b>' + q.unit + '</b>' : '') + '<button type="submit" class="go">Check</button></form>' + (q.paper ? '<p class="tip">You can type 3.2 x 10^-3 or 0.0032.</p><div class="foot paper"><a class="btn" target="_blank" rel="noopener" href="/101Labs/01_Science_of_Biology/prelab/OnPaper.html?level=' + q.paper + '">Do it on paper: Level ' + q.paper + '</a><button type="button" class="soft" id="photo">Add a photo of my paper</button><input type="file" accept="image/*" id="file" hidden></div><div id="pic"></div>' : '');
  else if (q.type === 'cloze') h += '<form class="type"><span>' + q.preText + '</span><input id="a" type="text" autocomplete="off" aria-label="The missing word"><button type="submit" class="go">Check</button></form>';
  else h += '<form class="type words"><textarea id="a" rows="2" aria-label="Your answer" placeholder="Say it out loud, or type it"></textarea><button type="submit" class="go">Check</button></form>';
  h += '</div><div id="say" role="status"></div><div class="foot" id="under"><button type="button" class="soft" id="dont">I do not know yet</button></div></section>';
  put(h, P || q.type === 'text' ? '#qh' : 'form input', true);
  if (P) tap();
  on('#stop', function () { home(true); }); on('#dont', function () { result(false); });
  var f = app.querySelector('form'); if (f) f.onsubmit = function (e) { e.preventDefault(); if (!now.over) check(); };
  if (q.formula) marks();
  if (q.paper) paper(q);
}
function tap() {
  var p = taps(now.q)[now.step], box = el('taps'), got = [], d = document.createElement('div');
  if (now.step) { var was = taps(now.q)[now.step - 1]; box.lastChild.className = 'past'; box.lastChild.innerHTML = '✓ ' + (was.yes || (was.q ? was.q + ': ' : '') + '<b>' + was.o[was.a[0]] + '</b>'); }
  d.innerHTML = (p.q ? '<p class="count">' + p.q + '</p>' : '') + (p.many ? '<p class="count" id="cnt">0 of ' + p.a.length + '</p>' : '') + '<div class="opts">' + mix(p.o.map(function (o, i) { return i; })).map(function (i) { return '<button type="button" data-o="' + i + '"' + (/^<svg/.test(p.o[i]) ? ' class="pic"' : '') + '>' + p.o[i] + '</button>'; }).join('') + '</div>';
  box.appendChild(d);
  d.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () {
    var i = +b.dataset.o; if (now.over) return;
    if (p.a.indexOf(i) < 0) { b.classList.add('x'); d.querySelectorAll('[data-o]').forEach(function (x) { if (p.a.indexOf(+x.dataset.o) > -1) x.classList.add('y'); }); return result(false); }
    b.classList.add('y'); b.disabled = true; got.push(i); if (p.many) el('cnt').textContent = got.length + ' of ' + p.a.length;
    if (got.length < p.a.length) return;
    if (++now.step === taps(now.q).length) return result(true);
    tap();
  }; });
}
function hint(t) { el('say').innerHTML = '<p class="msg">' + t + '</p>'; }
function check() {
  var q = now.q, a = el('a'), t = a.value;
  if (q.formula) { if (!written('f') || !written('n')) return hint('Write the word formula and your numbers first (steps 1 and 2).'); }
  if (q.type === 'text') { if (t.trim() && alike(t, q)) return result(true); return compare(q); }
  if (!t.trim()) return a.focus();
  if (q.conv) { var x = el('ax'); if (!x.value.trim()) return x.focus(); var why = OwnTrack.check(t, x.value, q.correct); return why ? retry('Not yet. ' + why + ' ' + (q.tip || '') + ' Try one more time.') : result(true); }
  if (q.type === 'cloze') return alike(t, q) ? result(true) : retry('Not yet. ' + (q.tip || 'Look at the question again.'));
  if (isNaN(readNumber(t))) return hint('Type a number, such as 0.05 or 5 x 10^-2.');
  if (num(q, t)) return result(true);
  retry('Not yet. ' + (q.tip || 'Check your numbers.') + ' Try one more time.');
}
function retry(t) { if (now.tries++) return result(false); hint(t); el('a').focus(); el('a').select(); }
function compare(q) {      // said out loud or worded differently: the student compares
  el('dont').hidden = true; var b = app.querySelector('form .go'); if (b) b.hidden = true;
  el('say').innerHTML = '<div class="msg ok">Compare with this:<br>' + answer(q) + '</div><p class="count">Did you have the same idea?</p><div class="opts"><button type="button" id="same">Yes, I had it</button><button type="button" id="not">Not yet</button></div>';
  el('same').onclick = function () { result(true); }; el('not').onclick = function () { result(false); }; el('same').focus({ preventScroll: true }); see(el('same'));
}
function result(yes) {
  if (now.over) return; now.over = true;
  var q = now.q, run = S._run, item = now.item, r = S._p[q.id] || {}, spot = -1, s = el('say');
  if (!item.back) {
    if (yes) { if (later(q)) r.w = Math.min((r.w > 0 ? r.w : 21) * 2, 168); r.n = r.n === 1 && r.d !== day() ? 2 : Math.max(r.n || 0, 1); r.d = day(); }
    else { r.n = 0; delete r.w; r.m = (r.m || 0) + 1; spot = Math.min(run.at + 4, run.l.length); if (spot > run.at + 1 || !BY5) run.l.splice(spot, 0, { id: q.id, back: 1 }); else spot = -1; }
    S._p[q.id] = r;
  } else if (!BY5) r.t = day();
  run.at++; save([q]);
  app.querySelectorAll('#body button, #body input, #body textarea').forEach(function (b) { b.disabled = true; });
  s.innerHTML = '<div class="msg ' + (yes ? 'ok' : 'bad') + '">' + (yes ? '<b>Yes.</b> ' + (item.back ? 'You have it now. It comes back next time, to make sure it stays.' : 'You know it.') : 'The answer:<br>' + answer(q)) + (q.why && (yes || q.why !== answer(q)) ? '<p>' + q.why + '</p>' : '') + (q.conv && yes ? OwnTrack.picture.apply(null, q.conv) : '') + (q.formula ? '<p>' + (yes ? 'Compare your formula with: ' : '') + '<b>' + q.formula + '</b></p>' : '') + (yes ? '' : '<p>' + (spot > -1 ? 'It comes back in a few questions.' : 'It comes back next time.') + '</p>') + '</div>';
  el('under').innerHTML = (!yes && T[q.t].link ? '<a class="btn" target="_blank" rel="noopener" href="' + T[q.t].link + '">See it in the lab</a>' : '') + '<button type="button" class="go" id="nx">' + (run.at < run.l.length ? 'Next' : 'Finish') + '</button>';
  el('nx').onclick = ask; el('nx').focus({ preventScroll: true }); see(el('nx'));
}
function see(b) { var y = b.getBoundingClientRect().bottom; if (y > innerHeight - 8) window.scrollBy(0, y - innerHeight + 8); }
function finish() {
  var topic = S._run && S._run.t, done = S._run ? S._run.l.filter(function (x) { return !x.back; }) : [], back = done.map(function (x) { return by(x.id); }).filter(function (q) { return q && missed(q); }).length, d = ALL.filter(due).length, next; S._run = null; save(); now = null;
  for (next = 0; next < T.length && !T[next].qs.some(due); next++); var stay = d ? 0 : ALL.filter(later).length;
  put('<section class="q"><h1 tabindex="-1">Done.</h1><p class="lead">' + (BY5 ? 'Stop here or do 5 more.' : 'This is a good place to stop.') + '</p>' + (back ? '<p>' + (back === 1 ? 'The one you missed comes' : 'The ' + back + ' you missed come') + ' back first next time.</p>' : '<p>You knew all of them. They are not asked again today.</p>') + progress() +
    '<div class="foot"><button type="button" class="soft" id="stop">Stop here</button>' + (d ? '<button type="button" class="go" id="more">' + (BY5 ? 'Do 5 more' : 'Next: ' + T[next].name) + '</button>' : stay && !back ? '<button type="button" class="go" id="more">' + (stay === 1 ? '1 more' : Math.min(stay, 5) + ' more') + '</button>' : '') + '</div></section>', 'h1');
  on('#stop', function () { home(true); }); on('#more', function () { round(typeof topic === 'number' && BY5 && T[topic].qs.some(due) ? topic : undefined); });
}
// ---- a calculation in three outlined steps: word formula, numbers plugged in, answer ----
function steps(q) {
  function box(n, title, inner) { return '<div class="calc-step s' + n + '"><div class="calc-head"><span class="calc-num">' + n + '</span>' + title + '</div>' + inner + '</div>'; }
  function put2(k, words) {
    if (!q.divides) return '<input type="text" data-w="' + k + '" autocomplete="off" aria-label="' + (words ? 'Word formula' : 'Numbers plugged in') + '">';
    var n = words ? 'words' : 'number'; return '<div class="frac-line' + (words ? ' words' : '') + '"><input type="text" data-k="' + k + 'a" autocomplete="off" aria-label="' + n + ' in front (leave empty if there is none)"><b aria-hidden="true">×</b><div class="frac"><input type="text" data-k="' + k + 't" autocomplete="off" aria-label="' + n + ' on top of the fraction" placeholder="top"><span></span><input type="text" data-k="' + k + 'b" autocomplete="off" aria-label="' + n + ' at the bottom of the fraction" placeholder="bottom"></div></div>';
  }
  return '<form class="calc-row' + (q.divides ? ' has-frac' : '') + '">' + box(1, 'Word formula', put2('f', true)) + box(2, 'Numbers plugged in', put2('n', false)) +
    box(3, 'Answer', '<div class="calc-end"><span class="u"><input id="a" type="text" autocomplete="off" aria-label="Answer' + (q.unit ? ' in ' + q.unit : '') + '">' + (q.unit ? '<b>' + q.unit + '</b>' : '') + '</span>' + (q.conv ? '<span class="u"><input id="ax" type="text" autocomplete="off" autocapitalize="off" aria-label="The same answer in exponential form" placeholder="exponential: 5 x 10^1"><b>' + q.unit + '</b></span>' : '') + '<button type="submit" class="go">Check</button></div>') + '</form>';
}
function written(k) { var one = app.querySelector('[data-w="' + k + '"]'); if (one) return !!one.value.trim(); return ['t', 'b'].every(function (x) { return app.querySelector('[data-k="' + k + x + '"]').value.trim(); }); }
function marks() {      // the first step still empty is the one to do now
  var row = app.querySelector('.calc-row'); function mark() {
    var full = [written('f'), written('n'), !!el('a').value.trim()], n = full.indexOf(false);
    [].forEach.call(row.children, function (b, i) { b.classList.toggle('done', full[i]); b.classList.toggle('now', i === n); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  } row.oninput = mark; mark();
}
// ---- a photo of the paper work: stays in this tab, not saved to the account and not sent to anyone ----
function paper(q) {
  var key = 'recall_paper_' + q.id, file = el('file'), box = el('pic');
  function show(src, note) {
    box.textContent = note || ''; if (!src) return; var i = document.createElement('img'), t = document.createElement('p'), b = document.createElement('button');
    i.src = src; i.alt = 'Your paper work for ' + q.text; t.className = 'tip'; t.textContent = 'Your photo is only on this screen. It is not sent to your instructor, and it is gone when you close this tab.';
    b.type = 'button'; b.className = 'soft'; b.textContent = 'Remove photo'; b.onclick = function () { try { sessionStorage.removeItem(key); } catch (e) { /* nothing kept */ } file.value = ''; show(''); }; box.append(i, t, b);
  }
  el('photo').onclick = function () { file.click(); };
  file.onchange = function () {
    var f = file.files[0]; if (!f) return; var url = URL.createObjectURL(f), pic = new Image();
    pic.onload = function () { var k = Math.min(1, 1200 / Math.max(pic.width, pic.height)), c = document.createElement('canvas'), small; c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k); c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height); URL.revokeObjectURL(url); small = c.toDataURL('image/jpeg', 0.75); try { sessionStorage.setItem(key, small); } catch (e) { /* too large: this screen only */ } show(small); };
    pic.onerror = function () { URL.revokeObjectURL(url); show('', 'That file did not open as a picture. Choose a photo (JPG or PNG).'); }; pic.src = url;
  };
  try { show(sessionStorage.getItem(key)); } catch (e) { /* private window */ }
}
window.RecallNow = { all: ALL, topics: T, state: function () { return S; }, now: function () { return now; }, taps: taps };      // for the test
home();
};

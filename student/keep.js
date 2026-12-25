/* Take my biology with me, and bring it back (step 5.7 of the study plan). The file itself: shared/keepfile.js. What is in it: docs/records.md.
 * Made and read on the device. Nothing is sent. Bringing back only adds records that are not here yet: nothing on this device is changed or deleted. */
(function () {
'use strict';
var BASE = '/101Labs/', app = document.getElementById('app'), L = window.Ladder, R = window.Records, B = window.Biology, F = window.KeepFile, D = null, X = {}, MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), esc = F.esc;
function el(id) { return document.getElementById(id); }
function today() { return L.iso(new Date()); }
function date(k) { var d = L.at(k); return MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function mine() { var o = {}; Object.keys(F.KINDS).forEach(function (k) { o[k] = R.load(F.KINDS[k]).filter(function (r) { return r.kind === k; }); }); return o; }
function count(l) {   // what is inside, in words
  function n(f) { return l.filter(f).length; } var e = n(function (r) { return r.kind === 'explanation' && !r.draft; }), p = n(function (r) { return r.kind === 'proof'; }), d = n(function (r) { return r.kind === 'proof' && r.paper || r.sketch === 'paper'; }), v = n(function (r) { return r.kind === 'review'; }), dr = n(function (r) { return r.draft; });
  return [e && many(e, 'explanation') + ' in my own words', p && many(p, 'step') + ' I did', d && 'My paper is not in the file. Keep it: ' + many(d, 'time') + ' I used paper', v && many(v, 'next visit'), dr && many(dr, 'draft') + ', not finished'].filter(Boolean);
}
// ---- the dates of the next years: what to rebuild, and in which later course it comes back. After 4 months, then once a year: a design choice ----
var STEPS = [120, 365, 730, 1095];
function visits(m) {
  var t = today(), l = m.ideas.map(function (x) { return x.idea; }); return STEPS.map(function (n) { return { date: L.plus(t, n), ideas: l }; });
}
function courses(m) { var c = {}; m.ideas.forEach(function (x) { (x.idea.later || []).forEach(function (k) { (c[k] = c[k] || []).push(x.idea.name); }); }); return Object.keys(c).sort().map(function (k) { return [k, c[k]]; }); }

// ---- the page inside the file. Every text goes through esc() ----
function said(w) { return w.text ? esc(w.text) : w.sketch === 'paper' ? 'On my paper.' : 'I said it out loud.'; }
function box(w, t) { return '<div><h3>' + t + ', ' + date(L.dayOf(w)) + '</h3>' + (w.ask ? '<p>' + esc(w.ask) + '</p>' : '') + '<div class="me">' + said(w) + '</div></div>'; }
function pg(l) { return 'Lab manual p. ' + l.map(esc).join(', '); }
function view(m, r) {
  var how = D.how, h = '<section><p><b>This file is private. Keep it safe.</b></p><p>Made on ' + date(today()) + ', in BIOS 101 Labs. It opens without internet.</p><p>A good way to use it: look at a question, answer from memory, then compare.</p></section>';
  function name(id) { return esc((m.ends[id] || {}).name || id); }
  h += '<section><h2>My map</h2>' + m.ideas.map(function (x) {
    var i = x.idea, tn = B.thenNow(i.id, r.explanation), s = x.standing, can = [s.understand && 'I rebuilt it from memory', s.explain && 'I explained it', s.use && 'I used it in a new case'].filter(Boolean), d = x.proofs.filter(function (p) { return p.step === 'rebuild' && p.right; }).pop();
    return '<details><summary>' + esc(i.name) + '</summary><p>' + esc(i.say) + ' ' + pg(i.pages) + '</p>' + (can.length ? '<p><b>' + can.join('. ') + '.</b></p>' : '') + (d ? '<p>My drawing: ' + (d.paper ? 'on my paper' : 'rebuilt on the page') + ', ' + date(L.dayOf(d)) + '.</p>' : '') + (tn ? '<div class="two">' + box(tn.then, tn.now ? 'Then' : 'My words') + (tn.now ? box(tn.now, 'Now') : '') + '</div>' : '') +
      (x.links.length ? '<h3>How it connects</h3><ul>' + x.links.map(function (k) { var y = k.link, w = B.thenNow(y.id, r.explanation), z = w && (w.now || w.then); return '<li>' + (y.later ? 'Later, in ' + esc(y.course) + ': ' : k.lit ? '<b>✓ I explained this one.</b> ' : '') + esc(y.say) + ' ' + pg(y.pages) + (z ? '<div class="me">' + said(z) + '</div>' : '') + '</li>'; }).join('') + '</ul>' : '') + '</details>';
  }).join('') + '</section>';
  Object.keys(X).forEach(function (n) {
    var k = X[n], i = D.list.filter(function (y) { return y.ladder === n; })[0]; if (!i || !m.ideas.some(function (y) { return y.idea.id === i.id; })) return;
    h += '<section><h2>' + esc(i.name) + ': questions for later</h2><h3>Explain it</h3>' + k.explain.concat(k.test ? [k.test.explain] : []).map(function (q) { return '<details><summary>' + esc(q.q) + '</summary><ul><li><b>Cause:</b> ' + esc(q.cause) + '</li><li><b>How:</b> ' + esc(q.how) + '</li><li><b>Result:</b> ' + esc(q.result) + '</li></ul><p>' + pg(q.pages) + '</p></details>'; }).join('') + '<h3>Use it in a new case</h3><p>The cases are made up, for practice.</p>' +
      k.use.concat(k.test ? [k.test.use] : []).map(function (u) { var g = u.groups; return '<details><summary>' + esc(u.name) + '</summary><p>' + u.story.map(esc).join('<br>') + '</p><p><b>' + esc(u.predict.q) + '</b></p><details><summary>The answer</summary><p>' + (g ? g.map(function (y, j) { return esc(y) + ': ' + esc(u.predict.opts[u.predict.a[j]]); }).join('. ') : esc(u.predict.opts[u.predict.a])) + '.</p><p><b>' + esc(u.why.q) + '</b> ' + esc(u.why.opts[u.why.a]) + '. ' + esc(u.why.say) + '</p><p>' + pg(u.pages) + '</p></details></details>'; }).join('') + '</section>';
  });
  h += '<section><h2>My next visits</h2><p>Rebuild a few from memory. A blank page is enough.</p><ul>' + visits(m).map(function (v) { return '<li>Around ' + date(v.date) + '</li>'; }).join('') + '</ul>' + (courses(m).length ? '<h3>In later courses</h3><ul>' + courses(m).map(function (c) { return '<li><b>' + esc(c[0]) + ':</b> ' + c[1].map(esc).join(', ') + '</li>'; }).join('') + '</ul>' : '') + '</section>';
  return h;
}
function save(name, type, txt) { var a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: type })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
async function build(password) {
  var r = mine(), all = [].concat(r.explanation, r.proof, r.review), m = map(r), used = {};
  m.links.forEach(function (k) { [k.link.a, k.link.b].forEach(function (e) { used[e] = 1; }); });
  var list = all.concat(m.ideas.map(function (x) { return x.idea; }), m.links.map(function (k) { return k.link; }), D.words.filter(function (w) { return used[w.id]; }).map(function (w) { return Object.assign({ kind: 'word' }, w); }), Object.keys(X).map(function (n) { return Object.assign({ kind: 'exercise', id: 'exercise.' + n }, X[n]); }), visits(m).map(function (v) { return { kind: 'visit', date: v.date, ideas: v.ideas.map(function (i) { return i.id; }) }; }));
  return F.make(list, view(m, r), password);
}
function map(r) { return B.build({ list: D.list, words: D.words, chains: D.chains, over: D.over, today: today(), all: D.all }, r.proof, r.explanation, r.review); }
function calendar() {
  var m = map(mine()), s = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), what = m.ideas.map(function (x) { return x.idea.name; }).join(', ').replace(/([\\;,])/g, '\\$1'), l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BIOS101 Labs//My biology//EN'];
  visits(m).forEach(function (v) { l.push('BEGIN:VEVENT', 'UID:my-biology-' + v.date + '@bios101labs', 'DTSTAMP:' + s, 'DTSTART;VALUE=DATE:' + v.date.replace(/-/g, ''), 'SUMMARY:My biology: rebuild a few ideas from memory', 'DESCRIPTION:Open your file My biology. ' + what, 'END:VEVENT'); }); l.push('END:VCALENDAR');
  return l.map(function (x) { var o = ''; while (x.length > 70) { o += x.slice(0, 70) + '\r\n '; x = x.slice(70); } return o + x; }).join('\r\n') + '\r\n';
}

// ---- the screen ----
function home() {
  var r = mine(), all = [].concat(r.explanation, r.proof, r.review), some = all.length > 0;
  app.innerHTML = '<div class="la-two"><section class="la-c la-now"><h2>1. Save my file</h2>' + (some ? '<p><b>Inside:</b></p><ul class="la-l">' + count(all).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '<li>My map, the questions with answers, and dates for later</li></ul>' : '<p>You have not explained anything yet. Your file fills up from <a href="map.html">My Biology Map</a>.</p>') +
    '<p><b>This file is private.</b> Keep it safe. It is made on this device and not sent.</p><details id="pwb"><summary>Add a password (you do not need one)</summary><p>If you forget it, nobody can open the file, not even us.</p><label for="p1">Password</label><input class="kp-in" type="password" id="p1" autocomplete="new-password"><label for="p2">The same once more</label><input class="kp-in" type="password" id="p2" autocomplete="new-password"></details><div class="la-row"><button type="button" class="la-b la-go" id="make">Save my file</button><button type="button" class="la-b" id="cal">Dates for my calendar</button></div><p id="m1" role="status"></p></section>' +
    '<section class="la-c"><h2>2. Bring it back</h2><p>Open a file you saved before. First you see what is inside.</p><input type="file" id="file" accept=".html,.htm,.txt,text/html" hidden><div class="la-row"><button type="button" class="la-b" id="pick">Open my file</button></div><div id="in" class="la-side"></div></section></div><div class="la-row"><a class="la-b" href="map.html">Next: My Biology Map</a></div>';
  el('make').onclick = async function () {
    var a = el('p1').value, b = el('p2').value, m = el('m1'); if (a !== b) { m.textContent = 'The two passwords are not the same.'; el('p2').focus(); return; } if (a && a.length < 8) { m.textContent = 'Use 8 letters or more. A few words are good.'; el('p1').focus(); return; } if (el('make').disabled) return; el('make').disabled = true; m.textContent = 'One moment…';
    try { save('my-biology-' + today() + '.html', 'text/html;charset=utf-8', await build(a)); m.textContent = 'Saved. Look in your downloads. Open it once, to be sure.'; } catch (e) { console.error(e); m.textContent = e.message === 'no crypto' ? 'This browser cannot make a password. Save it without one.' : 'The file could not be made. Try again.'; } el('make').disabled = false;
  };
  el('cal').onclick = function () { save('my-biology-dates.ics', 'text/calendar;charset=utf-8', calendar()); el('m1').textContent = 'Saved. Open it to put 4 dates in your calendar.'; };
  el('pick').onclick = function () { el('file').click(); }; el('file').onchange = function () { var f = el('file').files[0]; if (f) take(f); };
}
async function take(f) { var o = el('in'); if (f.size > 20e6) { o.innerHTML = '<p>This file is too big. It is not a file of My biology.</p>'; return; } o.innerHTML = '<p>Reading…</p>'; var t; try { t = await f.text(); } catch (e) { o.innerHTML = '<p>This file could not be read.</p>'; return; } el('file').value = ''; show(t, ''); }
async function show(t, pw) {
  var o = el('in'), x = await F.read(t, pw);
  if (x.why === 'password') { o.innerHTML = '<p><b>' + (x.wrong ? 'That password does not open it.' : 'This file has a password.') + '</b></p><label for="p3">Password</label><input class="kp-in" type="password" id="p3" autocomplete="off"><div class="la-row"><button type="button" class="la-b la-go" id="un">Open</button></div>'; var go = function () { var v = el('p3').value; if (v) { el('un').disabled = true; el('un').textContent = 'One moment…'; show(t, v); } }; el('un').onclick = go; el('p3').onkeydown = function (e) { if (e.key === 'Enter') go(); }; el('p3').focus(); return; }
  if (!x.ok) { o.innerHTML = '<p role="status"><b>' + ({ empty: 'This file is good, but there is no work of yours in it.', big: 'This file is too big.', crypto: 'This browser cannot open a password. Try another one.' }[x.why] || 'This is not a file of My biology, or it is too damaged to read.') + '</b></p><p>Nothing was changed.</p>'; return; }
  var r = mine(), here = [].concat(r.explanation, r.proof, r.review), add = F.fresh(x.list, here), ab = {}; x.list.forEach(function (y) { if (y.kind === 'explanation' && y.text && !y.draft) ab[y.id] = y; }); var w = Object.keys(ab).map(function (k) { return ab[k]; }).sort(function (a, b) { return a.made < b.made ? 1 : -1; });
  o.innerHTML = '<h3>This is inside</h3>' + (x.made ? '<p>Made on ' + date(L.iso(new Date(x.made))) + '.</p>' : '') + (x.cut || x.lost ? '<p class="la-fb"><b>This file is damaged' + (x.cut ? ' or cut off' : '') + '.</b> ' + (x.lost ? many(x.lost, 'line') + ' could not be read. ' : '') + 'This is what could be rescued.</p>' : x.changed ? '<p class="la-fb"><b>Something in this file was changed after it was made.</b> Look at it before you add it.</p>' : '') + (x.newer ? '<p>It was made by a newer version of this page.</p>' : '') + '<ul class="la-l">' + count(x.list).map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ul>' +
    (w.length ? '<details><summary>Read my words first</summary>' + w.slice(0, 50).map(function (y) { return '<div class="la-box"><b>' + esc(nameOf(y.about)) + ', ' + date(L.dayOf(y)) + '</b><p class="la-say">' + esc(y.text) + '</p></div>'; }).join('') + '</details>' : '') +
    (add.length ? '<p><b>' + add.length + ' new here</b>' + (x.list.length - add.length ? ', ' + (x.list.length - add.length) + ' are here already' : '') + '. Is it your own file? Then add it. Nothing on this device is changed or deleted.</p><div class="la-row"><button type="button" class="la-b la-go" id="add">Add it</button><button type="button" class="la-b" id="no">No, close it</button></div>' : '<p><b>All of it is here already.</b></p><div class="la-row"><button type="button" class="la-b" id="no">Close it</button></div>');
  el('no').onclick = function () { o.innerHTML = ''; el('pick').focus(); }; if (el('add')) el('add').onclick = function () { var ok = store(add); home(); el('in').innerHTML = '<p role="status"><b>' + (ok ? 'Added. It is on your map now.' : 'This device is full. Nothing was changed.') + '</b></p>'; el('in').scrollIntoView({ block: 'nearest' }); };
}
function nameOf(id) { var x = D.list.filter(function (y) { return y.id === id; })[0]; if (!x) return id; if (x.kind === 'idea') return x.name; function n(e) { return (D.list.concat(D.words).filter(function (y) { return y.id === e; })[0] || {}).name || e; } return n(x.a) + ' and ' + n(x.b); }
function store(add) {   // all three names or none
  var before = {}, names = Object.keys(F.KINDS).filter(function (k) { return add.some(function (r) { return r.kind === k; }); }); names.forEach(function (k) { before[k] = localStorage.getItem(F.KINDS[k]); });
  var ok = names.every(function (k) { return R.add(F.KINDS[k], add.filter(function (r) { return r.kind === k; })); }); if (!ok) names.forEach(function (k) { try { if (before[k] === null) localStorage.removeItem(F.KINDS[k]); else localStorage.setItem(F.KINDS[k], before[k]); } catch (e) { /* it was there before */ } }); return ok;
}
function get(f) { return fetch(BASE + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }); }
Promise.all([get('shared/ideas.json'), get('shared/labs.json')]).then(function (j) {
  var s = {}; try { s = JSON.parse(localStorage.getItem('bios101.studyPlan.v1')) || {}; } catch (e) { /* no plan */ }
  D = Object.assign({}, j[0], { over: B.over(j[1], s.set ? s.set.day : undefined), all: Array.isArray(s.past) && s.past.length > 0 }); var p = R.load(F.KINDS.proof), ls = D.list.filter(function (x) { return x.ladder; });
  return Promise.all(ls.map(function (x) { return get('student/ladder/' + x.ladder + '.json').then(function (k) { if (!L.of(p, x.id).some(function (y) { return y.test; })) delete k.test; if (L.of(p, x.id).length || (D.over[x.start] && D.over[x.start] <= today()) || D.all) X[x.ladder] = k; }); }));   // the case of the delayed test stays unseen until the student has done it
}).then(home).catch(function (e) { console.error(e); app.innerHTML = '<p>The page did not load. Check your connection, then open it again.</p>'; });
window.__keep = { build: build, show: show, calendar: calendar };
})();

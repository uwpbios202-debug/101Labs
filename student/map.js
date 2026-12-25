/* My Biology Map (step 5.5 of the study plan). The rules: shared/biology.js. The ideas and links: shared/ideas.json. The formats: docs/records.md.
 * Phone: a list, one idea open. 900 px and wider: a picture, and the open idea beside it. Nobody drags or zooms. No points, no percent.
 * Saved: nu.explain.v1 (why two ideas belong together, about = the id of the link), nu.proof.v1 (each try), nu.review.v1 (when the next try is). The sentence of a dark link is not shown before the student tried or asked for it. */
(function () {
'use strict';
var BASE = '/101Labs/', app = document.getElementById('app'), L = window.Ladder, R = window.Records, B = window.Biology, D = null, map = null, at = '', example = false, busy = false, lost = false;
var PROOF = 'nu.proof.v1', WORDS = 'nu.explain.v1', VISIT = 'nu.review.v1', MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), NAME = { know: 'Know it', rebuild: 'Rebuild it', explain: 'Explain it', use: 'Use it' };
// the place of each idea in the picture, in percent. An idea that is not here gets a free place at the bottom
var SPOT = { 'cell-size': [15, 8], diffusion: [50, 8], osmosis: [85, 8], testing: [15, 27], membrane: [67, 27], polymers: [15, 46], protein: [50, 46], enzyme: [32, 64], 'dna-protein': [72, 64], energy: [15, 82], mitosis: [47, 82], inheritance: [85, 82], meiosis: [66, 95] };
function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function today() { return L.iso(new Date()); }
function small(k) { var d = L.at(k); return MON[d.getMonth()] + ' ' + d.getDate(); }
function pages(l) { return '<span class="la-pg">Lab manual p. ' + l.map(esc).join(', ') + '</span>'; }
function btn(k, t, c, x) { return '<button type="button" class="la-b ' + (c || '') + '" data-go="' + k + '"' + (x || '') + '>' + t + '</button>'; }
function put(h, f) { app.innerHTML = h; app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { f[b.dataset.go](b); }; }); }
function top() { window.scrollTo(0, 0); var h = app.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); el('live').textContent = h.textContent; } }
function keep(n, r) { if (!R.save(n, r)) lost = true; return r; }
function and(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
function name(id) { return (map.ends[id] || {}).name || id; }
function mineOf(id) { return (example ? sample().words : R.load(WORDS)).filter(function (w) { return w.about === id && !w.draft; }).sort(function (a, b) { return a.made < b.made ? -1 : 1; }).pop(); }

// ---- the example: before the first lab is over, so the page never opens empty. Nothing of it is saved ----
function sample() {
  var P = [], W = [], day = 0; [['membrane.controls.diffusion', 'Small molecules get through the membrane by diffusion. Sugars are too big, so it stops them.'], ['osmosis.needs.membrane', 'Without a membrane the salt would just spread out. The membrane holds the salt back, so the water moves.'], ['protein.controls.enzyme', 'The enzyme only works when it has the right shape.'], ['cubes.evidence-for.cell-size', 'Our big cube had the least surface for its volume.']].forEach(function (x) {
    var t = '2027-03-0' + (++day) + 'T15:00:00.000Z'; P.push({ id: 'x' + day, kind: 'proof', about: 'link.' + x[0], step: 'explain', right: true, made: t }); W.push({ id: 'w' + day, kind: 'explanation', about: 'link.' + x[0], text: x[1], made: t }); });
  return { proofs: P, words: W };
}
function read() {
  var p = R.load(PROOF), w = R.load(WORDS), v = R.load(VISIT), d = { list: D.list, words: D.words, chains: D.chains, over: D.over, today: today(), all: D.all }; map = B.build(d, p, w, v); example = !map.ideas.length;
  if (example) { var s = sample(); map = B.build(Object.assign({}, d, { over: { 1: '2027-01-01', 2: '2027-01-01', 3: '2027-01-01', 4: '2027-01-01', 5: '2027-01-01' }, today: '2027-03-06' }), s.proofs, s.words, []); }
  if (!map.ideas.some(function (x) { return x.idea.id === at; })) at = '';
}

// ---- the map ----
function home(focus) {
  busy = false; read(); var wide = window.innerWidth >= 900, first = (map.ideas.filter(function (x) { return x.old; })[0] || map.ideas.filter(function (x) { return x.idea.id === 'idea.osmosis'; })[0] || map.ideas[map.ideas.length - 1]).idea.id; if (!at && (wide || example)) at = first;
  var open = map.ideas.filter(function (x) { return x.idea.id === at; })[0];
  function under(x) { var l = x.links.filter(function (k) { return k.lit; }).map(function (k) { return k.link.a === x.idea.id ? k.link.b : k.link.a; }).filter(function (e, i, a) { return a.indexOf(e) === i; }).map(name); return x.old ? '<span class="old">Time to rebuild this one</span>' : l.length ? '<span class="mp-l">Linked to ' + esc(and(l.length > 3 ? l.slice(0, 2).concat('more') : l)) + '</span>' : ''; }
  var h = (example ? '<p class="mp-ex"><b>This is an example.</b> Your own map starts after Lab 1.</p>' : '') + (lost ? '<p class="la-fb"><b>This could not be saved on this device.</b> The storage is full or blocked.</p>' : '') + '<div class="mp-wide"><div>' + picture() + '<ul class="mp-list">' + map.ideas.map(function (x) { var on = x.idea.id === at; return '<li><button type="button" class="mp-i' + (x.old ? ' old' : '') + '" data-go="open" data-id="' + esc(x.idea.id) + '" aria-expanded="' + on + '"><b>' + esc(x.idea.name) + '</b>' + under(x) + '</button>' + (on ? panel(x) : '') + '</li>'; }).join('') + '</ul>' + (wide ? '<div class="mp-more">' + more() + '</div>' : '') + '</div><div class="mp-side">' + (open ? panel(open) : '') + '</div></div>';
  function more() { var h = ''; if (map.chains.length) h += '<section class="la-c"><h2>Whole chains</h2><ul class="la-l">' + map.chains.map(function (c) { return '<li><b>' + esc(c.name) + '</b><br>' + c.links.map(function (id) { return esc(map.links.filter(function (k) { return k.link.id === id; })[0].link.say); }).join('<br>') + '</li>'; }).join('') + '</ul></section>';
    return h + thenNow(); }
  h += (wide ? '' : more()) + '<div class="la-row"><a class="la-b la-go" href="planner.html">Next: My Study Plan</a><a class="la-b" href="keep.html">Take it with me</a></div>';
  put(h, { open: function (b) { var id = b.dataset.id; at = at === id && window.innerWidth < 900 ? '' : id; home(); var f = [].filter.call(app.querySelectorAll('[data-id="' + id + '"]'), function (y) { return y.offsetParent; })[0]; if (f) { f.focus({ preventScroll: true }); if (window.innerWidth < 900) f.scrollIntoView({ block: 'nearest' }); } }, why: function (b) { explain(b.dataset.k); }, read: function (b) { show(b.dataset.k); } });
  if (focus) top();
}
// ---- then and now (step 5.8): the first and the newest explanation of the same thing. Only for the student: nothing is sent, no grade ----
function late() { return !!D.last && today() >= L.plus(D.last, -14); }   // the last two weeks of the semester, and after it
function thenNow() {
  if (example) return ''; var w = R.load(WORDS).filter(function (x) { return !x.draft; }), ids = map.ideas.map(function (x) { return x.idea; }).concat(map.links.map(function (k) { return k.link; })), l = ids.map(function (x) { return [x, B.thenNow(x.id, w)]; }).filter(function (x) { return x[1]; }), two_ = l.filter(function (x) { return x[1].now; }), more = late() ? l.filter(function (x) { return x[0].ladder && (!x[1].now || L.days(L.dayOf(x[1].now), today()) > 21); }) : [];
  function box(y, t) { return '<div class="la-box"><b>' + t + ', ' + esc(small(L.dayOf(y))) + '</b>' + (y.ask ? '<span>' + esc(y.ask) + '</span>' : '') + '<p class="la-say">' + said(y) + '</p></div>'; }
  if (!two_.length && !more.length) return '';
  return '<section class="la-c" id="tn"><h2>Then and now</h2>' + two_.map(function (x) { return '<h3>' + esc(x[0].name || name(x[0].a) + ' and ' + name(x[0].b)) + '</h3><div class="la-two">' + box(x[1].then, 'Then') + box(x[1].now, 'Now') + '</div>' + (x[1].same ? '' : '<p>Two different questions about the same idea.</p>'); }).join('') + (two_.length ? '<p>What did you add? What would you say in another way?</p>' : '') +
    more.map(function (x) { return '<p>Explain it once more, from memory. Then you see your first words beside the new ones.</p><div class="la-row"><a class="la-b" href="idea.html?i=' + esc(x[0].ladder) + '&amp;again=1">Explain again: ' + esc(x[0].name) + '</a></div>'; }).join('') + '</section>';
}
function picture() {
  var free = 0; function spot(id) { return SPOT[id.replace('idea.', '')] || (SPOT[id.replace('idea.', '')] = [15 + 23 * (free++ % 4), 95]); }
  var l = map.links.filter(function (k) { return !k.link.later && /^idea\./.test(k.link.a) && /^idea\./.test(k.link.b); }), words = '';
  return '<div class="mp-pic"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + l.map(function (k) { var a = spot(k.link.a), b = spot(k.link.b); if (k.lit) words += '<span class="mp-how" style="left:' + (a[0] + b[0]) / 2 + '%;top:' + (a[1] + b[1]) / 2 + '%" aria-hidden="true">' + esc(D.how[k.link.how]) + ' <i style="transform:rotate(' + Math.round(Math.atan2((b[1] - a[1]) * .93, b[0] - a[0]) * 180 / Math.PI) + 'deg)">→</i></span>'; return '<path d="M' + a + 'L' + b + '" vector-effect="non-scaling-stroke" fill="none" stroke="' + (k.lit ? '#016836' : '#000') + '" stroke-width="' + (k.lit ? 6 : 1.5) + '"' + (k.lit ? '' : ' stroke-dasharray="5 6"') + '/>'; }).join('') + '</svg>' + words +
    map.ideas.map(function (x) { var p = spot(x.idea.id); return '<button type="button" class="mp-i' + (x.old ? ' old' : '') + '" style="left:' + p[0] + '%;top:' + p[1] + '%" data-go="open" data-id="' + esc(x.idea.id) + '" aria-pressed="' + (x.idea.id === at) + '"><b>' + esc(x.idea.name) + '</b>' + (x.old ? '<span class="old">Time to rebuild</span>' : '') + '</button>'; }).join('') + '</div>';
}
function said(w) { return w.text ? esc(w.text) : w.sketch === 'paper' ? 'On my paper.' : 'I said it out loud.'; }
function panel(x) {   // my explanation, my drawing, my lab results, what to do next
  var i = x.idea, w = x.words[x.words.length - 1], d = x.proofs.filter(function (p) { return p.step === 'rebuild' && p.right; }).pop(), labs = (i.labs || []).map(function (n) { return D.labs.filter(function (l) { return l.n === String(n) && (D.all || (D.over[n] && D.over[n] <= today())); })[0]; }).filter(Boolean);
  var next = i.ladder ? '<a class="la-b la-go" href="idea.html?i=' + esc(i.ladder) + '">' + (x.old ? 'Rebuild it' : x.proofs.length ? 'Go on: ' + (NAME[(x.review || {}).step] || 'next step') : 'Start: Know it') + '</a>' : '';
  var ks = x.links.filter(function (k) { return !k.link.later; }).sort(function (a, b) { return (a.lit ? 1 : 0) - (b.lit ? 1 : 0); }), later = x.links.filter(function (k) { return k.link.later; });
  return '<section class="la-c la-now"><h2>' + esc(i.name) + '</h2>' + (x.old ? '<p><b>Time to rebuild this one.</b> The last time was ' + esc(small(x.last)) + '.</p>' : '') + (example || !next ? '' : '<div class="la-row">' + next + '</div>') + '<p>' + esc(i.say) + '<br>' + pages(i.pages) + '</p>' +
    (w ? '<div class="la-box"><b>My explanation, ' + esc(small(L.dayOf(w))) + '</b><p class="la-say">' + said(w) + '</p></div>' : '') + (d ? '<p><b>My drawing:</b> ' + (d.paper ? 'on my paper' : 'rebuilt here') + ', ' + esc(small(L.dayOf(d))) + (d.hint ? ', with a hint' : ', from memory') + '.</p>' : '') +
    (ks.length ? '<h3>Why do they belong together?</h3><ul class="mp-k">' + ks.map(function (k) { return one(k, i.id); }).join('') + '</ul>' : '') +
    (labs.length && !example ? '<h3>My lab results</h3><div class="la-row">' + labs.map(function (l) { var s = ((l.stages || {}).post || []).filter(function (y) { return y.label === 'My Sheet'; })[0]; return '<a class="la-b" href="' + BASE + esc(s ? s.href : l.folder + '/index.html') + '">Lab ' + esc(l.n) + (s ? ': My Sheet' : '') + '</a>'; }).join('') + '</div>' : '') +
    (later.length || (i.later || []).length ? '<h3>Later</h3><ul class="la-l">' + later.map(function (k) { return '<li class="no"><b>' + esc(k.link.course) + ':</b> ' + esc(k.link.say) + '</li>'; }).join('') + ((i.later || []).length ? '<li class="no">You meet this idea again in ' + esc(and(i.later)) + '.</li>' : '') + '</ul>' : '') + '</section>';
}
function one(k, me) {
  var x = k.link, other = name(x.a === me ? x.b : x.a), w = k.lit && mineOf(x.id);
  if (k.lit && !k.old) return '<li class="lit"><b>✓ ' + esc(other) + '</b><span>' + esc(x.say) + ' ' + pages(x.pages) + '</span>' + (w ? '<span class="la-say"><b>Me, ' + esc(small(L.dayOf(w))) + ':</b> ' + said(w) + '</span>' : '') + '</li>';
  return '<li' + (k.lit ? ' class="lit"' : '') + '><b>' + esc(other) + '</b>' + (example ? '<span>Not explained yet.</span>' : k.open ? (k.old ? '<span>You explained it on ' + esc(small(k.since)) + '. Can you still?</span>' : '') + '<div class="la-row">' + btn('why', 'Explain why', '', ' data-k="' + esc(x.id) + '" aria-label="Explain why: ' + esc(name(x.a) + ' and ' + name(x.b)) + '"') + '</div>' : '<span>You saw the answer today. Explain it from memory from ' + esc(small(k.due)) + ' on.</span>') + '</li>';
}

// ---- one link: say why, from memory, then compare ----
function two(x) { return '<div class="mp-two"><b>' + esc(name(x.a)) + '</b><i>?</i><b>' + esc(name(x.b)) + '</b></div>'; }
function find(id) { return map.links.filter(function (k) { return k.link.id === id; })[0]; }
function plan(x, right) { var n = B.linkNext(right, today()), r = R.load(VISIT).filter(function (y) { return y.about === x.id; })[0]; keep(VISIT, Object.assign({}, r || R.make('review', { about: x.id }, { by: 'student', at: 'student/map' }), n)); }
function show(id) {   // read it first: today it cannot light up any more
  var x = find(id).link; busy = true; plan(x, false);
  put('<section class="la-c la-now"><h2>Read it, then come back</h2><div class="mp-two"><b>' + esc(name(x.a)) + '</b><i>' + esc(D.how[x.how]) + '</i><b>' + esc(name(x.b)) + '</b></div><p>' + esc(x.say) + '<br>' + pages(x.pages) + '</p><p>Tomorrow, or later: explain it without looking. Then the link lights up.</p><div class="la-row">' + btn('home', 'Back to my map', 'la-go') + '</div></section>', { home: function () { home(true); } }); top();
}
function explain(id) {
  var x = find(id).link, r = R.load(WORDS).filter(function (y) { return y.draft && y.about === id; })[0] || R.make('explanation', { about: id, ask: 'Why do they belong together: ' + name(x.a) + ' and ' + name(x.b) + '?', text: '', draft: true }, { by: 'student', at: 'student/map' }), how = '', timer = 0; busy = true;
  function store() { clearTimeout(timer); if (el('mine')) r.text = el('mine').value.trim(); if (r.text) keep(WORDS, r); }
  function ready() { app.querySelector('[data-go=on]').disabled = !(how || el('mine').value.trim().split(/\s+/).length > 3); }
  put('<section class="la-c la-now"><div class="la-bar"><b>From memory</b>' + btn('stop', 'Stop') + '</div><h2>Why do they belong together?</h2>' + two(x) + '<label for="mine"><b>In my own words:</b> how one belongs to the other, and why</label><textarea id="mine" maxlength="2000" placeholder="They belong together because…">' + esc(r.text) + '</textarea><p>Or without typing:</p><div class="la-row">' + btn('way', 'I said it out loud', '', ' data-w="said" aria-pressed="false"') + btn('way', 'I wrote or drew it on paper', '', ' data-w="paper" aria-pressed="false"') + '</div><div class="la-row">' + btn('on', 'Compare', 'la-go') + btn('read', 'I do not know yet. Show me') + '</div></section>',
    { stop: function () { store(); home(true); }, read: function () { store(); show(id); }, way: function (b) { how = how === b.dataset.w ? '' : b.dataset.w; app.querySelectorAll('[data-w]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.w === how); }); ready(); }, on: function () { store(); if (how === 'paper') r.sketch = 'paper'; if (how === 'said') r.said = true; keep(WORDS, r); plan(x, false); compare(x, r); } });
  el('mine').oninput = function () { ready(); clearTimeout(timer); timer = setTimeout(store, 700); }; ready(); top();
}
function compare(x, r) {
  var c = {}, q = [['how', 'Did you say “' + D.how[x.how] + '”, or the same in your words?'], ['cause', 'Did you say the rest of it too?']]; (function draw(first) {
    var all = q.every(function (y) { return c[y[0]] !== undefined; });
    put('<section class="la-c la-now"><h2>Compare the two</h2><div class="la-two"><div class="la-box on"><b>Mine</b><p class="la-say">' + (r.text ? esc(r.text) : r.sketch ? 'Look at your paper.' : 'What you said out loud.') + '</p></div><div class="la-box"><b>The answer</b><p>' + esc(x.say) + '</p>' + pages(x.pages) + '</div></div><ol class="la-side">' + q.map(function (y, i) { return '<li class="la-box' + (c[y[0]] === undefined && (!i || c.how !== undefined) ? ' on' : '') + '"><b>' + (i + 1) + '. ' + esc(y[1]) + '</b><div class="la-row">' + btn('set', 'Yes', '', ' data-q="' + y[0] + '" data-v="1" aria-pressed="' + (c[y[0]] === true) + '"') + btn('set', 'Not yet', '', ' data-q="' + y[0] + '" data-v="" aria-pressed="' + (c[y[0]] === false) + '"') + '</div></li>'; }).join('') + '</ol><p>Say it as it is. “Not yet” is fine.</p><div class="la-row">' + btn('on', 'Next', 'la-go', all ? '' : ' disabled') + '</div></section>',
      { set: function (b) { c[b.dataset.q] = !!b.dataset.v; draw(); var n = app.querySelector('[data-go=on]:not(:disabled)') || app.querySelector('.la-side .on [data-go=set]'); if (n) n.focus({ preventScroll: true }); }, on: function () { end(x, r, c); } }); if (first) top();
  })(true);
}
function end(x, r, c) {
  var right = c.how && c.cause; delete r.draft; r.checked = c; keep(WORDS, r); keep(PROOF, R.make('proof', { about: x.id, step: 'explain', right: right, hint: false, words: r.id }, { by: 'student', at: 'student/map' })); plan(x, right); if (!map.ideas.some(function (y) { return y.idea.id === at && (x.a === at || x.b === at); })) at = /^idea/.test(x.a) ? x.a : x.b;
  put('<section class="la-c la-now"><h2>' + (right ? 'This link is on your map now' : 'That is a start') + '</h2>' + (lost ? '<p class="la-fb"><b>This could not be saved on this device.</b> The storage is full or blocked.</p>' : '') + '<div class="mp-two"><b>' + esc(name(x.a)) + '</b><i>' + esc(D.how[x.how]) + '</i><b>' + esc(name(x.b)) + '</b></div><p>' + (right ? 'You explained why, from memory.' : 'Read the sentence once more: ' + esc(x.say) + '</p><p>Try again tomorrow, or later. Then it is from memory.') + '</p><div class="la-row">' + btn('home', 'Back to my map', 'la-go') + '</div></section>', { home: function () { home(true); } }); top();
}

function get(f) { return fetch(BASE + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }); }
Promise.all([get('shared/ideas.json'), get('shared/labs.json'), get('shared/semester.json').catch(function () { return {}; })]).then(function (j) {
  var s = {}; try { s = JSON.parse(localStorage.getItem('bios101.studyPlan.v1')) || {}; } catch (e) { /* no plan yet */ }   // only read: the lab day, and if a semester is over
  D = Object.assign({}, j[0], { labs: j[1], last: ((((j[2] || {}).dates || {}).last) || {}).date || '', over: B.over(j[1], s.set ? s.set.day : undefined), all: Array.isArray(s.past) && s.past.length > 0 }); home();
}).catch(function (e) { console.error(e); app.innerHTML = '<p>The page did not load. Check your connection, then open it again.</p>'; });
var was = window.innerWidth >= 900; window.addEventListener('resize', function () { var w = window.innerWidth >= 900; if (w !== was && D && !busy) { was = w; home(); } });
document.addEventListener('visibilitychange', function () { if (!document.hidden && D && !busy) home(); });
window.__map = { get: function () { return map; }, example: function () { return example; } };
})();

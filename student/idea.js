/* One big idea, step by step: know it, rebuild it, explain it, use it (steps 5.2 to 5.4 of the study plan). idea.html?i=osmosis
 * The exercises: student/ladder/<name>.json. The rules for the next visit: shared/ladder.js. The formats: docs/records.md. My Study Plan reads the next visit and puts it in the week.
 * Saved: nu.proof.v1 (each finished step), nu.explain.v1 (the student's own words; draft: true while typing), nu.review.v1 (the next visit). A step that is stopped halfway is not saved, except the words. */
(function () {
'use strict';
var BASE = '/101Labs/', app = document.getElementById('app'), L = window.Ladder, R = window.Records, K = null, idea = null, all = null, END = '', run = null, lost = false;
var PROOF = 'nu.proof.v1', WORDS = 'nu.explain.v1', VISIT = 'nu.review.v1', NAME = { know: 'Know it', rebuild: 'Rebuild it', explain: 'Explain it', use: 'Use it' };
var DOES = { know: 'Four short questions. A warm-up.', rebuild: 'Put it together from memory. Tapping, or on paper.', explain: 'Say how and why in your own words. Then compare.', use: 'A new case: predict, read the numbers, say why.' };
var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function today() { return L.iso(new Date()); }
function date(k) { var d = L.at(k); return DAY[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
function small(k) { var d = L.at(k); return MON[d.getMonth()] + ' ' + d.getDate(); }
function pages(l) { return '<span class="la-pg">Lab manual p. ' + l.join(', ') + '</span>'; }
function proofs() { return R.load(PROOF); }
function words() { return R.load(WORDS); }
function review() { return R.byId(R.load(VISIT), 'review.' + idea.id.replace('idea.', '')); }
function keep(name, r) { if (!R.save(name, r)) lost = true; return r; }
function prove(facts) { return keep(PROOF, R.make('proof', facts, { by: 'student', at: 'student/idea' })); }
function mixOf(id) { return K.mixups.filter(function (m) { return m.id === id; })[0]; }
function put(h, f) { app.innerHTML = h; app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { f[b.dataset.go](b); }; }); }
function top() { window.scrollTo(0, 0); var h = app.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); el('live').textContent = h.textContent; } }
function btn(k, t, c, x) { return '<button type="button" class="la-b ' + (c || '') + '" data-go="' + k + '"' + (x || '') + '>' + t + '</button>'; }
function mixed(l) { var a = l.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

// ---- the picture: a cell in a beaker. o = {in, out: percent of solute, or null = not placed; ring, arrow: in, out, both} ----
function dots(n, spots) { return spots.slice(0, n).map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#fff" stroke="#000" stroke-width="1.5"/>'; }).join(''); }
var IN = [[128, 62], [192, 66], [160, 52], [136, 118], [186, 118], [160, 126], [118, 90], [204, 88], [146, 50], [176, 50], [150, 118], [172, 128]].filter(function (p) { return Math.abs(p[1] - 89) > 12; }), OUT = [[24, 44], [296, 48], [30, 128], [290, 128], [60, 26], [262, 26], [56, 146], [266, 146], [100, 20], [222, 20], [96, 152], [226, 152]];
function pic(o, alt) {
  function many(p) { return p == null ? 0 : p === 0 ? 0 : Math.max(2, Math.min(12, Math.round(p * 1.2))); }
  function tag(p) { return p == null ? ['?', ''] : [p + '% solute', (o.water && o.water[p] || 100 - p) + '% water']; }
  function arrow(x, d) { return '<path d="M' + (x - 24 * d) + ' 90h' + 34 * d + 'v-9l' + 16 * d + ' 14l' + -16 * d + ' 14v-9h' + -34 * d + 'z" fill="#1a5fb4" stroke="#fff" stroke-width="1.5"/>'; }
  var i = tag(o['in']), u = tag(o.out), a = '';
  if (o.arrow === 'in') a = arrow(92, 1) + arrow(228, -1); if (o.arrow === 'out') a = arrow(82, -1) + arrow(238, 1); if (o.arrow === 'both') a = arrow(92, 1) + arrow(238, 1);
  return '<div class="la-fig"><svg class="la-pic" viewBox="0 0 320 170" role="img" aria-label="' + esc(alt || 'A cell in a beaker. Inside: ' + i.join(', ') + '. Outside: ' + u.join(', ') + '.' + (o.arrow ? ' Water moves ' + (o.arrow === 'both' ? 'equally in and out' : o.arrow) + '.' : '')) + '">' +
    '<rect x="4" y="4" width="312" height="162" rx="10" fill="' + (o.out == null ? '#fff' : '#d8ecfb') + '" stroke="#000" stroke-width="2"' + (o.out == null ? ' stroke-dasharray="6 5"' : '') + '/>' + dots(many(o.out), OUT) +
    '<ellipse cx="160" cy="88" rx="58" ry="52" fill="' + (o['in'] == null ? '#fff' : '#d8ecfb') + '" stroke="' + (o.ring ? '#014a27' : '#000') + '" stroke-width="' + (o.ring === 'wall' ? 9 : o.ring ? 5 : 1.5) + '" stroke-dasharray="' + (o.ring === 'wall' ? 'none' : o.ring ? '14 5' : '3 5') + '"/>' + dots(many(o['in']), IN) + a +
    '<text x="160" y="95" text-anchor="middle">' + (i[1] ? 'inside' : '?') + '</text></svg><p><b>Inside:</b> ' + (i[1] ? i[0] + ', ' + i[1] : '?') + '<br><b>Outside:</b> ' + (u[1] ? u[0] + ', ' + u[1] : '?') + '</p></div>';
}

// ---- the first screen of an idea ----
function home() {
  run = null; var p = proofs(), v = L.visit(idea.id, p, review(), today(), !!K.test), s = L.standing(idea.id, p), k = L.kinds(idea.id, p), i = L.STEPS.indexOf(v.step), h = '', open = v.first || v.today, mine = L.of(words(), idea.id);
  if (v.today) h += '<section class="la-c la-now"><h2>Done for today</h2><p>The next one is <b>' + esc(NAME[v.step]) + '</b>, ' + esc(date(v.due)) + '.</p><p>A few days between them helps you remember. My Study Plan puts it in your week.</p><div class="la-row"><a class="la-b la-go" href="planner.html">Next: My Study Plan</a>' + btn('look', 'Look at the pictures') + '</div></section>';
  else h += '<section class="la-c la-now"><h2>' + (v.test ? 'Three weeks later: a new case' : 'Now: ' + NAME[v.step]) + '</h2>' + '<p>' + (v.test ? 'No hints this time. It shows what stayed. It is not a grade.' : v.first ? 'First four pictures, then four short questions.' : v.teach ? 'First the pictures again, then: ' + DOES[v.step].toLowerCase().replace(/\.$/, '') + '.' : DOES[v.step]) + '</p>' + (v.early && !v.test ? '<p>Planned for ' + esc(date(v.due)) + '. You can do it now too.</p>' : '') + '<div class="la-row">' + btn('start', 'Start', 'la-go') + (v.first || v.test ? '' : btn('look', 'I need the pictures first')) + '</div><p>' + (v.test ? '8 to 12' : '5 to 10') + ' minutes. Stop anytime.</p></section>';
  hush(!open);   // before a step from memory nothing on the screen gives the answer away
  h += '<div class="la-two"><div class="la-side">' + (open ? '<section class="la-c">' + pic(K.teach[2].pic) + '<p>Water goes in, toward more solute.</p></section>' : '') +
    '<section class="la-c"><h2>The four steps</h2><ol class="la-st">' + L.STEPS.map(function (n, j) { var d = { know: k.recognized, rebuild: k.rebuilt, explain: k.explained, use: k.used }[n]; return '<li' + (j === i ? ' class="on"' : '') + '><b>' + NAME[n] + '</b><span>' + (d ? 'done ' + small(d) : j === i ? 'next' : 'later') + '</span></li>'; }).join('') + '</ol><p>Each step on another day.</p></section></div>';
  h += '<div class="la-side"><section class="la-c"><h2>Where I am</h2><ul class="la-l">' + lines(s) + '</ul></section>' + (!open ? '<section class="la-c"><p>The pictures' + (mine.length ? ', my explanations' : '') + ' and the links are here again after this step.</p></section>' : (mine.length ? '<section class="la-c"><h2>My explanations</h2>' + then(mine) + '</section>' : '') + connects()) + '</div></div>';
  put(h, { start: function () { begin(v); }, look: function () { teach(function () { if (!v.today && !v.first) begin(v, true); else home(); top(); }, v.today); } }); top();
}
function hush(on) { el('say').hidden = on; }
function lines(s) {   // four short lines, no percent. The first screen and the last one show them
  var m = s.mixed.map(mixOf).filter(Boolean);
  return '<li' + (s.understand ? '' : ' class="no"') + '><b>I understand.</b> ' + (s.understand ? 'I rebuilt it from memory.' : s.told ? 'Not yet. I can tell it apart. Next: rebuild it from memory.' : 'Not shown yet.') + '</li>' +
    '<li' + (m.length ? '' : ' class="no"') + '><b>I mixed up.</b> ' + (m.length ? m.map(function (x) { return '“' + esc(x.wrong) + '” Right: ' + esc(x.right); }).join('<br>') + '<br>It stays here until I solve a new case.' : 'Nothing right now.') + '</li>' +
    '<li' + (s.explain ? '' : ' class="no"') + '><b>I can explain.</b> ' + (s.explain ? 'Why, how and what comes of it.' : 'Not yet.') + '</li>' +
    '<li' + (s.use ? '' : ' class="no"') + '><b>' + (s.use ? 'I can use it.' : 'I cannot use it yet.') + '</b> ' + (s.use ? 'In a new case, with the right reason.' : 'That comes after explaining.') + '</li>';
}
function then(l) {   // the first and the newest, side by side
  function one(x, t) { return '<div class="la-box"><b>' + t + ', ' + small(L.dayOf(x)) + '</b><span>' + esc(x.ask || '') + '</span><p class="la-say">' + (x.text ? esc(x.text) : x.sketch === 'paper' ? 'On paper.' : 'Said out loud.') + '</p></div>'; }
  return l.length > 1 ? '<div class="la-two">' + one(l[0], 'Then') + one(l[l.length - 1], 'Now') + '</div>' : one(l[0], 'My words');
}
function connects() {
  var l = all.list.filter(function (x) { return x.kind === 'link' && !x.later && (x.a === idea.id || x.b === idea.id); }); if (!l.length) return '';
  return '<section class="la-c"><details><summary>How it connects</summary><ul class="la-l">' + l.map(function (x) { return '<li>' + esc(x.say) + ' ' + pages(x.pages) + '</li>'; }).join('') + '</ul></details></section>';
}

// ---- first the pictures: one small step at a time ----
function teach(after, only) {
  var i = 0; hush(false); (function show() {
    var t = K.teach[i], end = i === K.teach.length - 1;
    put('<section class="la-c la-now"><div class="la-bar"><b>' + (i + 1) + ' of ' + K.teach.length + '</b>' + btn('stop', 'Stop') + '</div><h2>' + esc(t.h) + '</h2><div class="la-two">' + pic(t.pic) + '<div class="la-side"><ul class="la-l">' + t.lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + pages(t.pages) + '<div class="la-row">' + (i ? btn('back', 'Back') : '') + btn('next', end ? (only ? 'Done' : 'Now you') : 'Next', 'la-go') + '</div></div></div></section>',
      { stop: home, back: function () { i--; show(); }, next: function () { if (end) after(); else { i++; show(); } } }); top();
  })();
}
function begin(v, hint) {
  if (!hint && v.teach) return teach(function () { begin({ step: v.step, test: v.test }); }); run = { step: v.step, hint: !!hint, mix: [] }; hush(true);
  if (v.test) return test(); ({ know: know, rebuild: rebuild, explain: function () { var l = L.of(words(), idea.id), x = L.pick(K.explain, l.map(function (y) { return y.prompt; })), firstTime = !L.of(proofs(), idea.id).some(function (p) { return p.step === 'explain'; }); (firstTime ? model : function (f) { f(); })(function () { explain(x, idea.id, { say: 'Explain it' }, function (r) { finish({ step: 'explain', right: !r.missing, missing: r.missing, words: r.id }); }); }); },
    use: function () { var l = L.of(proofs(), idea.id), x = L.pick(K.use, l.map(function (y) { return y['case']; })); use(x, {}, function (r) { finish(Object.assign({ step: 'use', 'case': x.id }, r)); }); } })[v.step]();
}
// idea.html?i=osmosis&again=1, from "Then and now" on the map (step 5.8): the first question again, without the pictures
function again() {
  var l = L.of(words(), idea.id), a = l[0]; if (!a || L.dayOf(l[l.length - 1]) === today()) return home(); var qs = K.explain.concat(L.of(proofs(), idea.id).some(function (p) { return p.test; }) ? [K.test.explain] : []), x = qs.filter(function (q) { return q.id === a.prompt; })[0] || L.pick(K.explain, l.map(function (y) { return y.prompt; }));
  run = { step: 'explain', hint: false, mix: [], again: a }; hush(true); explain(x, idea.id, { say: 'Once more, from memory' }, function (r) { finish({ step: 'explain', right: !r.missing, missing: r.missing, words: r.id }); });
}
function noteMix(m) { if (m && run.mix.indexOf(m) < 0) run.mix.push(m); }

// ---- one question. o = {head, first: what stands above it, quiet: no answer now (the delayed test)} ; done(right) ----
function ask(q, o, done) {
  var l = mixed(q.opts.map(function (t, i) { return i; }));
  put('<section class="la-c la-now"><div class="la-bar"><b>' + esc(o.head) + '</b>' + btn('stop', 'Stop') + '</div>' + (o.first || '') + '<h2>' + esc(q.q) + '</h2><div class="la-o">' + l.map(function (i) { return btn('pick', esc(q.opts[i]), '', ' data-i="' + i + '"'); }).join('') + '</div><div id="fb"></div>' + (o.hint && !run.hint ? '<div class="la-row">' + btn('hint', 'Give me a hint') + '</div>' : '') + '</section>',
    { stop: home, hint: function (b) { run.hint = true; b.outerHTML = '<p class="la-fb">' + esc(o.hint) + '</p>'; }, pick: function (b) {
      var i = +b.dataset.i, right = i === q.a; if (o.quiet) return done(right, i); if (!right && q.mix) noteMix(q.mix[i]);
      app.querySelectorAll('[data-i]').forEach(function (x) { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('ok'); }); if (!right) b.classList.add('no'); var hb = app.querySelector('[data-go=hint]'); if (hb) hb.remove();
      el('fb').innerHTML = '<div class="la-fb"><p><b>' + (right ? 'Right.' : 'Not this one. The right answer is marked.') + '</b> ' + esc(q.why || q.say || '') + '</p>' + (q.pages ? pages(q.pages) : '') + '<div class="la-row"><button type="button" class="la-b la-go" id="on">Next</button></div></div>';
      el('on').onclick = function () { done(right, i); }; el('on').focus({ preventScroll: true }); el('on').scrollIntoView({ block: 'nearest' }); el('live').textContent = right ? 'Right.' : 'Not this one.';
    } }); top();
}

// ---- 1. know it ----
function know() {
  var seen = L.of(proofs(), idea.id).filter(function (p) { return p.step === 'know'; }).length, n = K.know.length, l = [0, 1, 2, 3].map(function (i) { return K.know[(seen * 4 + i) % n]; }), miss = [], i = 0;
  (function go() {
    if (i < l.length) return ask(l[i], { head: 'Question ' + (i + 1) + ' of ' + l.length }, function (right) { if (!right) miss.push(l[i]); i++; go(); });
    var back = miss.filter(function (q) { return !q.done; })[0]; if (back) return ask(back, { head: 'Once more' }, function (right) { if (right) back.done = 1; go(); });
    miss.forEach(function (q) { delete q.done; }); finish({ step: 'know', right: !miss.length });
  })();
}

// ---- 2. rebuild it ----
function rebuild() {
  var P = K.rebuild, used = L.of(proofs(), idea.id).filter(function (p) { return p.step === 'rebuild'; }).map(function (p) { return p['case']; }), x = L.pick(P.setups, used), way = x['in'] > x.out ? 'in' : x['in'] < x.out ? 'out' : 'both';
  var want = { edge: 'membrane', inside: 's' + x['in'], outside: 's' + x.out, arrow: way, end: { 'in': 'more', out: 'less', both: 'same' }[way] }, got = {}, at_ = 'edge', told = null, tries = 0, paper = { on: false, ticks: [] };
  var sides = [x['in'], x.out].filter(function (a, i, l) { return l.indexOf(a) === i; }).concat(x['in'] === x.out ? [0] : []).sort(function (a, b) { return a - b; }), sol = sides.map(function (n) { return ['s' + n, n + '% solute, ' + (100 - n) + '% water']; }); var top_ = sides[sides.length - 1]; sol.push(['x' + top_, top_ + '% solute, 100% water']); sol = mixed(sol);
  var opts = { edge: mixed(P.edges), inside: sol, outside: sol, arrow: mixed(P.arrows), end: mixed(P.ends) };
  function name(s, v) { return (opts[s].filter(function (o) { return o[0] === v; })[0] || [])[1]; }
  function num(v) { return v ? +v.slice(1) : null; }
  function now() { var w = {}; ['inside', 'outside'].forEach(function (s) { if (got[s] && got[s][0] === 'x') w[num(got[s])] = 100; }); return pic({ 'in': num(got.inside), out: num(got.outside), ring: got.edge === 'wall' ? 'wall' : got.edge, arrow: got.arrow, water: w }, 'What you have placed so far'); }
  function right() { return pic({ 'in': x['in'], out: x.out, ring: 1, arrow: way }); }
  function say(s) { return name(s, want[s]) || (opts[s].filter(function (o) { return o[0] === want[s]; })[0] || [])[1]; }
  function done(r) { finish(Object.assign({ step: 'rebuild', 'case': x.id }, r)); }
  function answer(h, f) { put('<section class="la-c la-now"><h2>' + h + '</h2><p><b>' + esc(x.who) + '</b></p><div class="la-two">' + right() + '<div class="la-side"><ol class="la-st">' + P.spots.map(function (s) { return '<li><b>' + esc(s[1]) + '</b> ' + esc(say(s[0])) + '</li>'; }).join('') + '</ol>' + pages(x.pages) + '<div class="la-row">' + btn('on', 'Next', 'la-go') + '</div></div></div></section>', { on: f }); top(); }
  function draw(first) {
    var open = P.spots.filter(function (s) { return !got[s[0]]; });
    put('<section class="la-c la-now"><div class="la-bar"><b>Rebuild it, from memory</b>' + btn('stop', 'Stop') + '</div><h2>' + esc(x.who) + '</h2><div id="pad"><div class="la-two"><div id="picb">' + now() + '</div><ol class="la-spots">' + P.spots.map(function (s) {
      var k = s[0], t = told && (!got[k] ? 'Missing' : told[k] === got[k] && got[k] !== want[k] ? 'Look again' : got[k] === want[k] ? '✓' : '');
      return '<li class="' + (at_ === k ? 'on' : '') + '"><button type="button" class="hd" data-go="spot" data-k="' + k + '" aria-expanded="' + (at_ === k) + '"><b>' + esc(s[1]) + ':</b> ' + (got[k] ? esc(name(k, got[k])) : '?') + (t ? ' <b>' + t + '</b>' : '') + '</button>' + (at_ === k ? '<div class="la-o">' + opts[k].map(function (o) { return btn('set', esc(o[1]), '', ' data-v="' + o[0] + '" aria-pressed="' + (got[k] === o[0]) + '"'); }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ol></div><div class="la-row" style="margin-top:8px">' + btn('check', 'Check', 'la-go', open.length === P.spots.length ? ' disabled' : '') + (run.hint ? '' : btn('hint', 'Give me a hint')) + (tries ? btn('show', 'Show me') : '') + '</div><div id="fb"></div></div>' +
      '<div id="paper"' + (paper.on ? '' : ' hidden') + '><p>Draw the cell and what is around it. Write how much solute and water on each side. Show which way the water moves, and the end.</p><div class="la-row">' + btn('drawn', 'My drawing is finished', 'la-go') + '</div></div></section>',
      { stop: home, spot: function (b) { at_ = at_ === b.dataset.k ? '' : b.dataset.k; draw(); }, set: function (b) { got[at_] = b.dataset.v; if (told) delete told[at_]; at_ = (P.spots.filter(function (s) { return !got[s[0]]; })[0] || [''])[0]; draw(); },
        hint: function () { run.hint = true; draw(); el('fb').innerHTML = '<p class="la-fb">Solute + water = 100%. The more solute, the less water.</p>'; }, show: function () { answer('This is how it goes', function () { done({ right: false }); }); },
        check: function () { tries++; var ok = P.spots.every(function (s) { return got[s[0]] === want[s[0]]; }); if (ok) return answer(tries === 1 && !run.hint ? 'All of it, from memory' : 'Now it is right', function () { done({ right: true, hint: run.hint || tries > 1 }); }); told = Object.assign({}, got); at_ = ''; if (got.arrow === { 'in': 'out', out: 'in' }[way]) noteMix('less-solute'); if (tries > 2) return answer('This is how it goes', function () { done({ right: false }); }); draw();
          el('fb').innerHTML = '<p class="la-fb"><b>Not all of it yet.</b> Tap a line that says “Look again” or “Missing”.</p>'; el('live').textContent = 'Not all of it yet.'; }, drawn: onPaper });
    window.PaperSketch({ pad: [el('pad')], list: document.createElement('ul'), get: function () { return paper; }, set: function (s) { paper = s; el('paper').hidden = !s.on; } }); app.querySelector('.ps-pick [data-paper=""]').textContent = 'Tap it here'; app.querySelector('.ps-pick [data-paper="1"]').textContent = 'On paper'; if (first) top();
  }
  function onPaper() {
    put('<section class="la-c la-now"><h2>Compare your drawing</h2><p>Tap each one that <b>was</b> on your paper.</p><div class="la-two">' + right() + '<div class="la-side"><ul id="ticks">' + P.spots.map(function (s) { return '<li>' + esc(s[1]) + ': ' + esc(say(s[0])) + '</li>'; }).join('') + '</ul>' + pages(x.pages) + '<div class="la-row">' + btn('on', 'Done', 'la-go') + '</div></div></div></section>', { on: function () { var n = P.spots.filter(function (s, i) { return paper.ticks[i]; }).length; done({ right: n === P.spots.length, hint: run.hint, paper: true }); } });
    var hold = document.createElement('div'); hold.innerHTML = '<i></i>'; paper = { on: true, ticks: [] }; window.PaperSketch({ pad: [hold.firstChild], list: el('ticks'), get: function () { return paper; }, set: function (s) { paper = s; } }); top();
  }
  draw(true);
}

// ---- 3. explain it ----
function three(x) { return ['cause', 'how', 'result'].map(function (k) { return '<li class="la-box"><b>' + { cause: 'Cause: why?', how: 'How does it work?', result: 'Result: what comes of it?' }[k] + '</b><p>' + esc(x[k]) + '</p></li>'; }).join(''); }
function model(after) {   // first an example of what a good explanation has
  var m = K.model; put('<section class="la-c la-now"><div class="la-bar"><b>First an example</b>' + btn('stop', 'Stop') + '</div><h2>' + esc(m.h) + '</h2><p>' + esc(m.q) + '</p><ol class="la-l">' + three(m) + '</ol>' + pages(m.pages) + '<div class="la-row">' + btn('on', 'Now you', 'la-go') + '</div></section>', { stop: home, on: after }); top();
}
function explain(x, about, o, done) {   // o = {say, test}
  var r = words().filter(function (y) { return y.draft && y.about === about && y.prompt === x.id; })[0] || R.make('explanation', { about: about, prompt: x.id, ask: x.q, text: '', draft: true }, { by: 'student', at: 'student/idea' }), timer = 0, how = '';
  if (o.test) r.test = true; function store() { clearTimeout(timer); r.text = el('mine') ? el('mine').value.trim() : r.text; if (r.text) keep(WORDS, r); }
  put('<section class="la-c la-now"><div class="la-bar"><b>' + esc(o.say) + '</b>' + btn('stop', 'Stop') + '</div><h2>' + esc(x.q) + '</h2><ul class="la-l">' + x.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul><label for="mine"><b>In my own words:</b> why, how, and what comes of it</label><textarea id="mine" maxlength="2000" placeholder="It happens because…">' + esc(r.text) + '</textarea><p>Or without typing:</p><div class="la-row">' + btn('way', 'I said it out loud', '', ' data-w="said" aria-pressed="false"') + btn('way', 'I wrote or drew it on paper', '', ' data-w="paper" aria-pressed="false"') + '</div><div class="la-row">' + btn('on', o.test ? 'Next' : 'Compare', 'la-go', ' disabled') + '</div></section>',
    { stop: function () { store(); home(); }, way: function (b) { how = how === b.dataset.w ? '' : b.dataset.w; app.querySelectorAll('[data-w]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.w === how); }); ready(); }, on: function () { store(); if (how === 'paper') r.sketch = 'paper'; if (how === 'said') r.said = true; keep(WORDS, r); if (o.test) done(r); else compare(x, r, done); } });
  function ready() { app.querySelector('[data-go=on]').disabled = !(how || el('mine').value.trim().split(/\s+/).length > 3); }
  el('mine').oninput = function () { ready(); clearTimeout(timer); timer = setTimeout(store, 700); }; ready(); top();
}
function compare(x, r, done) {
  var c = {}, ks = ['cause', 'how', 'result']; (function draw(first) {
    put('<section class="la-c la-now"><h2>Compare the two</h2><div class="la-two"><div class="la-box on"><b>Mine</b><span>' + esc(x.q) + '</span><p class="la-say">' + (r.text ? esc(r.text) : r.sketch ? 'Look at your paper.' : 'What you said out loud.') + '</p></div><ul class="la-side">' + three(x) + '<li>' + pages(x.pages) + '</li></ul></div><ol class="la-side">' + ks.map(function (k, i) { return '<li class="la-box' + (c[k] === undefined && (i === 0 || c[ks[i - 1]] !== undefined) ? ' on' : '') + '"><b>' + (i + 1) + '. ' + esc(x.check[i]) + '</b><div class="la-row">' + btn('set', 'Yes', '', ' data-k="' + k + '" data-v="1" aria-pressed="' + (c[k] === true) + '"') + btn('set', 'Not yet', '', ' data-k="' + k + '" data-v="" aria-pressed="' + (c[k] === false) + '"') + '</div></li>'; }).join('') + '</ol><p>Say it as it is. “Not yet” only brings it back sooner.</p><div class="la-row">' + btn('on', 'Next', 'la-go', ks.some(function (k) { return c[k] === undefined; }) ? ' disabled' : '') + '</div></section>',
      { set: function (b) { c[b.dataset.k] = !!b.dataset.v; draw(); var n = app.querySelector('[data-go=on]:not(:disabled)'); if (n) n.focus({ preventScroll: true }); else { n = app.querySelector('.la-box.on [data-go=set]'); if (n) n.focus({ preventScroll: true }); } }, on: function () { delete r.draft; r.checked = c; keep(WORDS, r); done({ missing: ks.filter(function (k) { return !c[k]; }).length, id: r.id }); } }); if (first) top();
  })(true);
}

// ---- 4. use it: a new case ----
function chart(g) {
  var W = 320, H = 190, mx = Math.max.apply(null, g.v.concat(g.start || 0)) * 1.15, y = function (v) { return 148 - v / mx * 118; };
  return '<div class="la-box"><b>' + esc(g.title) + '</b>' + (g.note ? '<span>' + esc(g.note) + '</span>' : '') + '<svg class="la-pic" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(g.title + ': ' + g.x.map(function (n, i) { return n + ' ' + g.v[i]; }).join('; ')) + '"><text x="4" y="18">' + esc(g.y) + '</text><path d="M34 22V148H314" fill="none" stroke="#000" stroke-width="2"/>' + g.v.map(function (v, i) { var x = 58 + i * 90; return '<rect x="' + x + '" y="' + y(v) + '" width="52" height="' + (148 - y(v)) + '" fill="#016836"/><text x="' + (x + 26) + '" y="' + (y(v) - 6) + '" text-anchor="middle">' + v + '</text><text x="' + (x + 26) + '" y="168" text-anchor="middle">' + 'ABC'[i] + '</text>'; }).join('') + (g.start ? '<path d="M34 ' + y(g.start) + 'H314" stroke="#000" stroke-width="2" stroke-dasharray="6 4"/>' : '') + '</svg><span>' + g.x.map(esc).join('. ') + '.</span></div>';
}
function use(x, o, done) {   // o.test: no hints and no answers before the end
  var st = '<p>' + x.story.map(esc).join('<br>') + '</p>', fold = '<details><summary>The case again</summary>' + st + '</details>', got = {}, rule = 'Which side has more solute? That is where the water goes.', q = !!o.test, res = { log: [] };
  function note(t, right, say) { res.log.push([t, right, say]); }
  function group(h, qs, next, extra) {   // some small choices on one screen: the three groups, or the two variables
    var c = {}; (function draw(first, told) {
      put('<section class="la-c la-now"><div class="la-bar"><b>' + esc(h) + '</b>' + btn('stop', 'Stop') + '</div>' + extra + qs.map(function (z, i) { return '<div class="la-box"><b>' + esc(z.t) + '</b><div class="la-row">' + z.l.map(function (j) { var t = told && j === z.a ? ' ok' : ''; return btn('set', esc(z.o[j]) + (told ? j === z.a ? ' ✓' : c[i] === j ? ' (mine)' : '' : ''), t, ' data-n="' + i + '" data-v="' + j + '" aria-pressed="' + (c[i] === j) + '"' + (told ? ' disabled' : '')); }).join('') + '</div>' + (told && c[i] !== z.a ? '<p>Right: <b>' + esc(z.o[z.a]) + '</b></p>' : '') + '</div>'; }).join('') + '<div class="la-row">' + btn('on', told ? 'Next' : q ? 'Next' : 'Check', 'la-go', Object.keys(c).length < qs.length ? ' disabled' : '') + (!q && !told && !run.hint && h === 'Predict' ? btn('hint', 'Give me a hint') : '') + '</div><div id="fb"></div></section>',
        { stop: home, set: function (b) { c[b.dataset.n] = +b.dataset.v; draw(); var f = app.querySelector('[data-n="' + b.dataset.n + '"][data-v="' + b.dataset.v + '"]'); if (f) f.focus({ preventScroll: true }); }, hint: function (b) { run.hint = true; b.remove(); el('fb').innerHTML = '<p class="la-fb">' + esc(rule) + '</p>'; }, on: function () { var right = qs.every(function (z, i) { return c[i] === z.a; }); if (told || q) return next(right, c); draw(false, true); } }); if (first) top();
    })(true);
  }
  function s1() { put('<section class="la-c la-now"><div class="la-bar"><b>A made-up case</b>' + btn('stop', 'Stop') + '</div><h2>' + esc(x.name) + '</h2><ul class="la-l">' + x.story.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' + (x.graph ? '<p>The numbers are made up too, for practice.</p>' : '') + '<div class="la-row">' + btn('on', 'Next', 'la-go') + '</div></section>', { stop: home, on: x.groups ? s2 : one }); top(); }
  function s2() { group('Predict', x.groups.map(function (g, i) { return { t: g + '. ' + x.predict.q, o: x.predict.opts, l: [0, 1, 2], a: x.predict.a[i] }; }), function (right) { got.p = right; note('My prediction', right, x.groups.map(function (g, i) { return g + ': ' + x.predict.opts[x.predict.a[i]].toLowerCase(); }).join('. ') + '.'); s3(); }, '<h2>What do you expect?</h2>' + st); }
  function one() { ask(x.predict, { head: 'Predict', quiet: q, first: fold }, function (right) { got.p = got.c = right; note(x.predict.q, right, x.predict.opts[x.predict.a]); s3(); }); }
  function s3() { ask(x.why, { head: 'Why?', quiet: q, first: fold, hint: q ? '' : rule }, function (right, i) { got.r = right; if (q && !right && x.why.mix) noteMix(x.why.mix[i]); note(x.why.q, right, x.why.opts[x.why.a] + '. ' + x.why.say); if (x.vars) s4(); else end(); }); }
  function s4() { group('The variables', [['iv', 'Independent variable: what the scientist changes'], ['dv', 'Dependent variable: what the scientist measures']].map(function (v) { return { t: v[1], o: x.vars[v[0]], l: mixed([0, 1, 2]), a: 0 }; }), function (right) { got.v = right; note('The variables', right, 'Changed: ' + x.vars.iv[0].toLowerCase() + '. Measured: ' + x.vars.dv[0].toLowerCase() + '.'); s5(); }, '<h2>Name the two variables</h2>' + fold); }
  function s5() { ask(x.graph, { head: 'Read the graph', quiet: q, first: chart(x.graph) }, function (right) { got.g = right; note(x.graph.q, right, x.graph.opts[x.graph.a]); s6(); }); }
  function s6() { ask({ q: 'Do the numbers support this hypothesis?', opts: ['Yes, they support it', 'No, they reject it', 'Yes, they prove it'], a: x.claim.a, say: x.claim.say }, { head: 'Hypothesis: ' + x.claim.h, quiet: q, first: chart(x.graph) }, function (right) { got.h = right; note('The hypothesis', right, x.claim.say); s7(); }); }
  function s7() { ask(x.change, { head: 'Change one thing', quiet: q, first: fold, hint: q ? '' : rule }, function (right, i) { got.c = right; if (q && !right && x.change.mix) noteMix(x.change.mix[i]); note(x.change.q, right, x.change.opts[x.change.a] + '. ' + x.change.say); end(); }); }
  function end() { res.right = got.p && got.c; res.reason = got.r; res.hint = run.hint; if (x.vars) res.data = !!(got.v && got.g && got.h); res.pages = x.pages; done(res); }
  s1();
}

// ---- the delayed test: three weeks after the first visit. Osmosis (all four steps) beside an idea that was only on the Study page ----
function test() {
  var T = K.test, C = T.compare, out = {}; run.hint = false;
  function list(l) { return '<ol class="la-side">' + l.map(function (y) { return '<li class="la-box"><b>' + (y[1] ? '✓ ' : 'Look again: ') + esc(y[0]) + '</b><span>' + esc(y[2]) + '</span></li>'; }).join('') + '</ol>'; }
  function look(name, u, pg, next) { put('<section class="la-c la-now"><h2>' + esc(name) + ': the answers</h2>' + list(u.log) + pages(pg) + '<div class="la-row">' + btn('on', 'Next', 'la-go') + '</div></section>', { on: next }); top(); }
  explain(T.explain, idea.id, { say: '1 of 4. No hints', test: true }, function (r1) { use(T.use, { test: true }, function (u1) { var mix = run.mix.slice();
    explain(C.explain, C.about, { say: '3 of 4. ' + C.name, test: true }, function (r2) { use(C.use, { test: true }, function (u2) {
      compare(T.explain, r1, function (a) { look(T.use.name, u1, T.use.pages, function () { compare(C.explain, r2, function (b) { look(C.use.name, u2, C.use.pages, function () {
        prove({ about: C.about, step: 'explain', right: !b.missing, missing: b.missing, words: r2.id, test: true }); prove({ about: C.about, step: 'use', 'case': C.use.id, right: u2.right, reason: u2.reason, test: true });
        prove({ about: idea.id, step: 'explain', right: !a.missing, missing: a.missing, words: r1.id, test: true }); run.mix = mix;
        var u = { step: 'use', 'case': T.use.id, right: u1.right, reason: u1.reason, data: u1.data, test: true }; finish(u, L.good(u) && a.missing ? { step: 'explain', right: false, missing: a.missing } : null);
      }); }); }); }); }); }); }); });
}

// ---- the end of a step: one proof, and the next visit ----
function finish(f, rule) {
  hush(false);
  var facts = { about: idea.id, step: f.step, right: !!f.right, hint: !!(f.hint || run.hint) }; ['reason', 'case', 'missing', 'words', 'paper', 'data', 'test'].forEach(function (k) { if (f[k] !== undefined) facts[k] = f[k]; });
  if (run.mix.length) { facts.mixup = run.mix[0]; if (run.mix.length > 1) facts.mixups = run.mix; } var p = prove(facts), was = review(), n = L.next(Object.assign({}, rule || facts, { mixup: facts.mixup || '' }), { wait: was ? was.wait : 0, due: was ? was.due : '', today: today(), end: END });
  var r = R.make('review', { about: idea.id, due: n.due, wait: n.wait, step: n.step, last: p.id }, { by: 'student', at: 'student/idea' }); if (was) r = Object.assign({}, was, { due: n.due, wait: n.wait, step: n.step, last: p.id }); keep(VISIT, r);
  var good = L.good(facts), up = L.STEPS.indexOf(n.step) > L.STEPS.indexOf(f.step), s = L.standing(idea.id, proofs()), again = f.step === 'use' && f.right && f.reason === false;
  put('<section class="la-c la-now"><h2>' + (good && !facts.hint ? { know: 'You can tell it apart', rebuild: 'You rebuilt it from memory', explain: 'You explained it', use: 'You used it in a new case' }[f.step] : good ? 'You got there, with some help' : again ? 'Right, but the reason was another one' : 'That is a start') + '</h2>' + (lost ? '<p class="la-fb"><b>This could not be saved on this device.</b> The storage is full or blocked.</p>' : '') +
    run.mix.map(mixOf).filter(Boolean).map(function (m) { return '<div class="la-fb"><p><b>A mix-up:</b> ' + esc(m.wrong) + '</p><p><b>Right:</b> ' + esc(m.right) + '</p>' + pages(m.pages) + '</div>'; }).join('') +
    '<p><b>Next: ' + NAME[n.step] + '</b>, ' + esc(date(n.due)) + '. ' + (up ? 'One step up.' : L.STEPS.indexOf(n.step) < L.STEPS.indexOf(f.step) ? 'First one step back, with the pictures.' : n.step === 'use' ? 'Another new case.' : 'The same step in another way.') + '</p><p>' + (END && n.due > END ? 'The semester is over by then. <a href="keep.html">Take your biology with you</a>.' : 'My Study Plan puts it in your week.') + '</p><div class="la-row"><a class="la-b la-go" href="planner.html">Next: My Study Plan</a>' + btn('home', 'Back to ' + esc(idea.name)) + '</div></section>' + (run.again ? '<section class="la-c"><h2>Then and now</h2>' + then([run.again, words().filter(function (y) { return y.id === f.words; })[0]].filter(Boolean)) + '<p>What did you add?</p></section>' : '') + '<section class="la-c"><h2>Where I am</h2><ul class="la-l">' + lines(s) + '</ul></section>', { home: home }); top();
}

function get(f) { return fetch(BASE + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }); }
var want = (new URLSearchParams(location.search).get('i') || 'osmosis').replace(/[^a-z-]/g, '');
Promise.all([get('shared/ideas.json'), get('shared/semester.json').catch(function () { return {}; })]).then(function (j) {
  all = j[0]; END = ((((j[1] || {}).dates || {}).last) || {}).date || ''; idea = all.list.filter(function (x) { return x.ladder === want; })[0] || all.list.filter(function (x) { return x.ladder; })[0]; return get('student/ladder/' + idea.ladder + '.json');
}).then(function (k) { K = k; el('name').textContent = idea.name; el('say').textContent = idea.say; document.title = idea.name + ' | BIOS101 Labs'; if (new URLSearchParams(location.search).get('again')) { history.replaceState(null, '', location.pathname + '?i=' + idea.ladder); again(); } else home(); }).catch(function (e) { console.error(e); app.innerHTML = '<p>The page did not load. Check your connection, then open it again.</p>'; });
document.addEventListener('visibilitychange', function () { if (!document.hidden && K && !run && app.querySelector('[data-go=start], [data-go=look]')) home(); });
window.__idea = { run: function () { return run; }, K: function () { return K; }, home: home };
})();

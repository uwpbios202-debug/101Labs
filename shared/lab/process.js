/* One process per lab: focal point, journeys, rebuild, new case. After bench.js. Each page is turned into a normal LabBench page, so saving, My Sheet and Study work the same.
 * LabProcess.steps.<kind>(cfg) gives that LabBench cfg back (used by LabBench.read). How to use it: docs/labs6-10-kit.md. */
(function () {
'use strict';
var R = LabBench.rich;
function base(cfg, steps) { var c = {}, k; for (k in cfg) c[k] = cfg[k]; c.steps = steps; c.measure = cfg.measure !== false; return c; }
function draftOf(s, q) { var d = {}, k; for (k in q) d[k] = q[k]; if (q.draft === undefined && s.draft) d.draft = true; if (!d.src && s.src) d.src = s.src; return d; }
function facts(s, rows, cfg) {   // the rows of a stop; a text that waits for approval is not shown to students
  var show = LabBench.live(s, cfg.lab), h = '<div class="stop">' + (show ? '<dl>' + rows.map(function (r) { return s[r[0]] ? '<dt>' + r[1] + '</dt><dd>' + R(s[r[0]]) + '</dd>' : ''; }).join('') + '</dl>' : '<p>The text for this stop is still being checked by your instructor. Until then, read about “' + R(s.name) + '” in ' + (s.src ? LabBench.esc(s.src) : 'your textbook') + '.</p>');
  h += (show && s.html || '') + (s.quote ? LabBench.quote(s.quote) : '');
  if (s.draft && LabBench.local && !LabBench.approved(cfg.lab)) h += '<p class="draft"><b>Draft text</b>' + (s.src ? ' (' + LabBench.esc(s.src) + ')' : '') + '. Students do not see it until Stephen approves it.</p>';
  return h + '</div>';
}
// stops with either: true may stand in either order with the stop before them
function order(st) { var l = []; st.forEach(function (s, i) { if (s.either && i) l[l.length - 1] = [].concat(l[l.length - 1], s.name); else l.push(s.name); }); return l; }
function grps(st) { var g = -1; return st.map(function (s, i) { if (!s.either || !i) g++; return g; }); }
function place(st) { var it = { list: order(st) }; LabBench.groups(it); return function (k, i) { return LabBench.inPlace(it, k, i); }; }
function last(cfg) { return { name: 'Look back', back: true, end: cfg.end }; }
var steps = {
  focal: function (cfg) {
    var g = cfg.guess || {}, st = cfg.stops, ordered = cfg.inOrder !== false, first = [];
    if (g.items) first = g.items; else if (ordered) first.push({ id: 'order1', type: 'order', guess: true, lead: g.lead || 'Your first guess', q: g.q || 'What do you think happens first, next, last? Put it in your order.', list: order(st) });
    first = first.concat([{ id: 'why1', type: 'text', lead: ordered ? 'How does it work?' : 'Your first idea', label: g.why || 'Say in your own words what goes in, what happens and what comes out. A rough idea is fine.', ph: 'I think…' }]);
    var look = { id: 'look1', type: 'explore', lead: 'Look inside', q: cfg.lookQ || 'Tap each number. Read what comes in, what happens and what goes out.', pic: cfg.pic, need: cfg.need || 'all', spots: st.map(function (s) {
      var sp = { id: s.id, draft: s.draft, name: s.name, x: s.x, y: s.y, html: facts(s, [['in', 'What comes in'], ['what', 'What happens'], ['out', 'What goes out'], ['where', 'Where'], ['why', 'Why']], cfg) };
      if (s.ask) { sp.ask = draftOf({}, s.ask); sp.ask.id = s.ask.id || 's_' + s.id; } return sp; }) };
    var say = [{ id: 'say1', type: 'text', lead: 'Say the whole process', label: 'Now tell it again, from start to end, in your own words.', ph: 'First… Then… At the end…', key: cfg.whole ? '<p>' + R(cfg.whole) + '</p>' : '', draft: cfg.wholeDraft, src: cfg.wholeSrc }];
    if (ordered && !g.items) say.push({ id: 'cmp1', type: 'cmp', of: 'order1', list: st.map(function (s) { return s.name; }), lead: g.cmpLead || 'Your first guess and what you know now', text: '<p><b>The order on this page:</b> ' + st.map(function (s) { return R(s.name); }).join(' → ') + '</p>' + LabBench.either({ list: st.map(function (s) { return s.name; }), grp: grps(st) }), about: g.about || 'Your first guess about the order' });
    return base(cfg, [
      { name: g.name || 'Your first guess', doneMsg: g.doneMsg || 'Saved. You will look back at it later.', seq: first, side: cfg.pic && g.pic !== false ? '<section class="card">' + LabBench.pic(cfg.pic) + '<p>Nothing is right or wrong yet.</p></section>' : '' },
      { name: 'Look inside', seq: [look] },
      { name: 'Say it', seq: say }].concat(cfg.steps || [], last(cfg)));
  },
  journeys: function (cfg) {
    var js = cfg.journeys;
    return base(cfg, js.map(function (j, ji) {
      var seq = [];
      j.stops.forEach(function (s, i) {
        var id = j.id + '_' + s.id, nx = j.stops[i + 1], n = 'Stop ' + (i + 1) + ': ' + s.name, p = s.pic || j.pic, own = { draft: s.draft, src: s.src }, h = '', over = '', pic = p && (s.x !== undefined || s.pic) ? p : null;
        if (pic && s.x !== undefined) over = j.stops.slice(0, i).map(function (q) { return q.x === undefined ? '' : '<span class="here was" style="left:' + q.x + '%;top:' + q.y + '%"></span>'; }).join('') + '<span class="here" style="left:' + s.x + '%;top:' + s.y + '%" role="img" aria-label="I am here">' + (i + 1) + '</span>';
        if (!i && j.start) h = '<p><b>' + R(j.start) + '</b></p>' + h;
        if (s.change) { var c = draftOf(own, s.change); c.id = id + '_c'; c.type = 'ask'; c.lead = n; c.q = s.change.q || 'What happens to me here?'; c.pic = pic; c.over = over; c.text = h + (s.where ? '<p><b>Where am I?</b> ' + R(s.where) + '</p>' : ''); if (c.hint && !c.hints) c.hints = [c.hint]; delete c.hint; seq.push(c); }
        var t = h + facts(s, [['where', 'Where am I?'], ['what', 'What happens to me?'], ['become', 'What do I become?'], ['why', 'Why?']], cfg);
        [].concat(s.cross || []).forEach(function (x) { var k = js.map(function (q) { return q.id; }).indexOf(x.journey); if (k < 0) return; var q = js[k].stops.filter(function (z) { return z.id === x.stop; })[0]; t += '<div class="row"><button type="button" class="cross" data-go="' + k + '" data-item="' + js[k].id + '_' + x.stop + '">⤫ Crossing point: ' + R(x.say || 'Here I meet another journey.') + ' See “' + R(js[k].name + (q ? ', ' + q.name : '')) + '”</button></div>'; });
        if (!nx && !s.next) { seq.push({ id: id, type: 'act', lead: n + (s.change ? ', what happened' : ''), pic: pic, over: over, text: t, btn: 'End of this journey' }); return; }
        var a = draftOf({}, s.next || {});
        if (!a.opts) { a.opts = [nx.name].concat(j.stops.filter(function (q, z) { return z !== i + 1 && z !== i; }).map(function (q) { return q.name; }).filter(function (q, z, l) { return l.indexOf(q) === z && q !== nx.name && q !== s.name; }).slice(-3)); a.a = 0; if (s.draft && a.draft === undefined) a.draft = true; }
        if (a.opts.length < 2) { seq.push({ id: id, type: 'act', lead: n, pic: pic, over: over, text: t, btn: 'Go on' }); return; }
        a.id = id; a.type = 'ask'; a.lead = n; a.pic = pic; a.over = over; a.text = t; a.pre = 'next, '; a.q = a.q || 'Where do I go next?'; a.hints = a.hints || [a.hint || 'Think about what I am now, and who needs that.']; delete a.hint; if (a.x === undefined && a.a !== undefined) a.x = nx ? 'Next stop: ' + nx.name + '.' : ''; if (nx && a.tell === undefined) a.tell = 'Next stop: ' + nx.name + '.'; seq.push(a);
      });
      return { name: j.name, seq: seq, doneMsg: 'You followed ' + R(j.name) + ' to the end.' };
    }).concat(cfg.steps || [], last(cfg)));
  },
  rebuild: function (cfg) {
    var st = cfg.stops, name = {}; st.forEach(function (s) { name[s.id] = s.name; });
    function old() { try { return JSON.parse(localStorage.getItem(cfg.focal)) || {}; } catch (e) { return {}; } }
    function compare() {
      var f = old().v || {}, v = Array.isArray(f.order1) ? f.order1.filter(function (k) { return st[k]; }) : [], at = place(st), n = v.filter(at).length;
      function ol(l, m) { return '<ol>' + l.map(function (t, i) { return '<li>' + R(t) + (m ? (m[i] ? ' <b>✓ same place</b>' : ' <b>moved</b>') : '') + '</li>'; }).join('') + '</ol>'; }
      if (!v.length && !f.why1) return '<p>No first guess is saved on this device. It is on the page <a href="../prelab/focal.html">' + R(cfg.focalName || 'where the process starts') + '</a>. Compare with what you remember.</p>' + '<div class="cmpo"><div><h3>The whole process</h3>' + ol(st.map(function (s) { return s.name; })) + '</div></div>';
      return '<div class="cmpo">' + (v.length ? '<div><h3>Your first guess</h3>' + ol(v.map(function (k) { return st[k].name; }), v.map(at)) + '</div>' : '') + '<div><h3>The whole process</h3>' + ol(st.map(function (s) { return s.name; })) + '</div></div>' + (v.length ? '<p>' + n + ' of ' + st.length + ' were already in the right place in your first guess.</p>' : '') + (f.why1 ? '<p><b>Your first words:</b> ' + LabBench.esc(f.why1) + '</p>' : '');
    }
    var seq2 = (cfg.links || []).map(function (l, i) { var a = draftOf({}, l); a.id = l.id || 'l_' + l.from + '_' + l.to; a.type = 'ask'; a.lead = name[l.from] + ' → ' + name[l.to]; a.q = l.q || 'This comes first, and then that, because…'; if (a.hint && !a.hints) a.hints = [a.hint]; delete a.hint; a.sure = l.sure !== false; return a; });
    var out = [{ name: 'Put it in order', seq: [{ id: 'order2', type: 'order', lead: 'Rebuild it from memory', q: cfg.q || 'Do not look back. Tap the steps in the right order.', list: order(st), hints: cfg.hints, sure: true, x: 'That is the whole process.', draft: cfg.draft, src: cfg.src }] }];
    if (seq2.length) out.push({ name: 'Join the steps', seq: seq2, doneMsg: 'Every step is joined to the next one.' });
    out.push({ name: 'Compare', seq: [
      { id: 'say2', type: 'text', lead: 'Tell it again', label: 'The whole process, in your own words.', ph: 'First… because… Then…', key: cfg.whole ? '<p>' + R(cfg.whole) + '</p>' : '', draft: cfg.wholeDraft, src: cfg.wholeSrc },
      { id: 'cmp2', type: 'text', lead: 'Your first guess and now', html: compare, label: 'What did you change your mind about?', ph: 'At first I thought… Now I know…' }] });
    return base(cfg, out.concat(cfg.steps || [], last(cfg)));
  },
  newCase: function (cfg) {
    var side = '<section class="card"><h2>' + R(cfg.caseTitle || 'The case') + '</h2>' + cfg.story + LabBench.pic(cfg.pic) + '</section>';
    function part(n, l, m) { return l && l.length ? [{ name: n, seq: l, side: side, doneMsg: m }] : []; }
    // a prediction is never called right or wrong
    var guess = (cfg.predict || []).map(function (it) { var c = {}, k; for (k in it) c[k] = it[k]; if (c.type === 'ask' || c.type === 'pick') { c.type = 'ask'; c.why = false; ['a', 'x', 'quote', 'hint', 'hints'].forEach(function (n) { delete c[n]; }); } if (c.type === 'order') c.guess = true; return c; });
    return base(cfg, part('Predict', guess, 'Your prediction is saved.').concat(part('Explain', cfg.explain, 'Now check it.').map(function (s) { if (cfg.hand) s.side = function (b) { return side + cfg.hand(b); }; return s; }), part('Check', cfg.check, 'Checked.'), cfg.steps || [], last(cfg)));
  }
};
window.LabProcess = { steps: steps };
Object.keys(steps).forEach(function (k) { window.LabProcess[k] = function (cfg) { return LabBench.init(steps[k](cfg)); }; });
})();

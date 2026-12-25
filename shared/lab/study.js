/* Study page of Labs 6 to 10, on top of shared/recall.js. LabStudy.init({lab, key, topics: [[name, link, 'page:itemId ...', story]], extra, full, note}). See docs/labs6-10-kit.md.
 * The questions are read live from the lab pages. Answers that Stephen has not approved are left out. Progress is saved apart from the lab work. */
(function () {
'use strict';
var L = LabBench, rich = L.rich;
function why(it) { return it.x ? rich(it.x) : it.quote && it.quote.t ? '“' + rich(it.quote.t) + '” Lab manual p. ' + it.quote.p : it.note ? rich(it.note) : ''; }
function picture(it, base) {   // a picture with its numbers, for the study page (which has its own css)
  var p = typeof it.pic === 'string' ? { svg: it.pic } : it.pic;
  return '<span style="position:relative;display:block;max-width:' + Math.min(p.max || p.w || 480, 480) + 'px;margin:8px 0">' + (p.svg ? p.svg.replace('<svg', '<svg style="display:block;width:100%;height:auto"') : '<img alt="' + L.att(p.alt || '') + '" style="display:block;width:100%;height:auto" src="' + L.att(new URL(p.src, base).href) + '">') +
    it.spots.map(function (s, i) { return '<b style="position:absolute;left:' + s.x + '%;top:' + s.y + '%;width:28px;height:28px;transform:translate(-50%,-50%);display:grid;place-items:center;border:2px solid #000;border-radius:50%;background:#fff;color:#000;font-size:16px;line-height:1">' + (i + 1) + '</b>'; }).join('') + '</span>';
}
function question(id, it, full, base) {
  var q = { id: id, text: rich(full || it.q || it.label || it.lead || ''), why: why(it) }, n;
  if (it.pic && !it.spots && !full) q.text = picture({ pic: it.pic, spots: [] }, base) + q.text;
  if (it.cell) {   // one box of a table
    q.text = rich(full || (it.caption ? it.caption + ': ' : '') + [it.row, it.col].filter(Boolean).join(', '));
    if (it.opts) { q.type = 'mc'; q.options = it.opts.map(rich); q.correct = it.a; }
    else if (typeof it.a === 'number') { q.type = 'numeric'; q.correct = it.a; q.tolerance = it.tol; q.unit = it.unit || ''; q.tip = rich(it.hint || ''); }
    else { q.type = 'text'; q.correct = [].concat(it.a)[0]; q.variations = [].concat(it.a).slice(1); }
    return q;
  }
  if (it.type === 'num') {
    n = it.a; if (n === undefined) for (n = 0; n < 1000 && it.check(n); n++);
    if (n === 1000) throw new Error('No whole number is right for ' + id); q.type = 'numeric'; q.correct = n; q.tolerance = it.tol; q.unit = L.plain(it.unit || ''); q.tip = rich(it.hint || (it.check && it.check(n + 1)) || '');
  } else if (it.type === 'match') { q.type = 'matching'; q.pairs = it.pairs.map(function (p) { return { prompt: rich(p[0]), target: rich(p[1]) }; }); q.options = uniq(it.pairs.map(function (p) { return p[1]; }).concat(it.extra || [])).map(rich); }
  else if (it.type === 'label') { q.type = 'matching'; q.text += picture(it, base); q.pairs = it.spots.map(function (p, i) { return { prompt: 'Number ' + (i + 1), target: rich(p.name) }; }); q.options = uniq(it.spots.map(function (p) { return p.name; }).concat(it.extra || [])).map(rich); }
  else if (it.type === 'order') {   // steps that may stand in either order are never offered against each other
    var g = it.grp || it.list.map(function (t, i) { return i; }), parts = [];
    it.list.forEach(function (t, i) {
      var left = uniq(it.list.filter(function (x, k) { return k >= i && (k === i || g[k] !== g[i]); })), line = (i + 1) + '. ' + rich(t), twin = i && g[i - 1] === g[i], prev = it.list.filter(function (x, k) { return i && k < i && g[k] === g[i - 1]; }).map(rich).join('” and “');
      if (left.length < 2) { if (parts.length) parts[parts.length - 1].yes += '<br>' + line; return; }
      parts.push({ q: !i ? 'What comes first?' : twin ? 'What goes together with “' + prev + '”, in either order?' : 'What comes after “' + prev + '”?', o: left.map(rich), a: [left.indexOf(t)], yes: line });
    });
    if (!parts.length) throw new Error('No order to ask in ' + id); q.type = 'taps'; q.parts = parts;
  }
  else if (it.opts && typeof it.a === 'number' && !it.most) { q.type = 'mc'; q.options = it.opts.map(rich); q.correct = it.a; }
  else throw new Error('This kind cannot be studied: ' + id + ' (' + (it.type || 'question') + ')');
  return q;
}
function uniq(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
function init(c) {
  var extra = c.extra || {}, full = c.full || {}, need = [], root = L.root(c.lab), app = document.getElementById('app');
  if (!app.innerHTML.trim()) app.innerHTML = '<p class="lead">Loading your questions…</p>';
  c.topics.forEach(function (t) { t[2].split(/\s+/).forEach(function (id) { if (id && !extra[id]) { var k = id.split(':')[0]; if (need.indexOf(k) < 0) need.push(k); } }); });
  return fetch('/101Labs/shared/labs.json').then(function (r) { return r.json(); }).then(function (labs) {
    var at = {}, st = (labs.filter(function (l) { return String(l.n) === String(c.lab); })[0] || {}).stages || {};
    ['pre', 'in', 'post'].forEach(function (k) { (st[k] || []).forEach(function (s) { var f = s.href.split('#')[0].split('/').slice(1).join('/'); at[f.split('/').pop().replace('.html', '')] = f; }); });
    var x; for (x in c.files || {}) at[x] = c.files[x];
    return Promise.all(need.map(function (n) { if (!at[n]) throw new Error('No page ' + n); return L.read(c.lab, at[n]); })).then(function (l) {
      var by = {}; need.forEach(function (n, i) {
        by[n] = {}; L.items(l[i]).forEach(function (it) { by[n][it.id] = [it, location.origin + root + at[n]]; if (it.type === 'table') L.cells(it).forEach(function (k) { k.cell = true; k.caption = it.caption || it.lead; if (it.off) k.off = true; by[n][k.id] = [k, '']; }); });
        by[n].__drafts = l[i].drafts || {};
      });
      var topics = c.topics.map(function (t) {
        return { name: rich(t[0]), link: root + t[1], story: t[3], qs: t[2].split(/\s+/).filter(Boolean).map(function (id) {
          if (extra[id]) { var e = {}, k; if (!L.live(extra[id], c.lab)) return null; for (k in extra[id]) e[k] = extra[id][k]; e.id = id; return e; }
          var p = id.split(':'), f = by[p[0]][p[1]]; if (by[p[0]].__drafts[p[1]]) return null; if (!f) throw new Error('No question ' + id); return f[0].off ? null : question(id, f[0], full[id], f[1]);
        }).filter(Boolean) };
      }).filter(function (t) { return t.qs.length; });
      if (!topics.length) { app.innerHTML = '<h1>Study Lab ' + c.lab + '</h1><p class="lead">These questions open soon. Until then, go through <a href="sheet.html">My Sheet</a>: cover your answers and say them first.</p>'; window.__labStudy = 0; return; }
      window.__labStudy = topics.reduce(function (a, t) { return a + t.qs.length; }, 0);
      Recall({ key: c.key, title: c.title || 'Study Lab ' + c.lab + ' for the Exam', by: 'topic', ready: true, topics: topics, note: c.note || '<p><b>Lab Exam 2</b> covers Labs 6 to 10. It is on the last day of lab. What you know is skipped. What you miss comes back.</p><p>Your written answers are on <a href="sheet.html">My Sheet</a>: cover them and say them first.</p>',
        start: c.start || function (any, due) { return any ? 'Keep going: ' + due + ' to do' : 'Study Lab ' + c.lab + ' now'; } });
    });
  }).catch(function (e) { if (window.console) console.error('Study: ' + e.message); app.innerHTML = '<p class="lead">The questions did not load. Reload the page.</p>'; window.__labStudyError = e.message; });
}
window.LabStudy = { init: init };
})();

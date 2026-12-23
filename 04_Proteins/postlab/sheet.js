/* My Lab 4 Sheet: every Lab 4 answer, Table 4-1 and every sketch on one page, in the order of the lab manual, to print or save.
 * The questions are read from the lab pages themselves (their Bench4.init), so a change there shows here. Nothing is saved here. */
(function () {
'use strict';
var esc = Mastery.esc, ROOT = '/101Labs/04_Proteins/';
var PAGES = [
  ['Amino acid structure', 'p. 4-1', 'prelab/amino.html'],
  ['Protein folding', 'p. 4-3, 4-4', 'fold/index.html'],
  ['Enzyme activity', 'p. 4-4, 4-5', 'prelab/enzymes.html'],
  ['Dipeptide', 'p. 4-2', 'during_lab/peptidebonds.html'],
  ['Polypeptide', 'p. 4-3', 'during_lab/polypeptide.html'],
  ['Lipase', 'p. 4-5 to 4-8', 'during_lab/Lipase.html'],
  ['Cat tongue', 'p. 4-9 to 4-11', 'during_lab/CatTongue.html'],
  ['Hemoglobin', 'p. 4-12 to 4-14', 'during_lab/Hemoglobin.html'],
  ['Additional questions', 'p. 4-14, 4-15', 'postlab/postlab.html']
];
function read(k) { try { var x = JSON.parse(localStorage.getItem(k)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
function el(id) { return document.getElementById(id); }
// The page's own list of steps: run only its Bench4.init script, with a Bench4 that hands the list back
function config(path) {
  return fetch(ROOT + path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    var code = [].map.call(new DOMParser().parseFromString(t, 'text/html').scripts, function (s) { return s.textContent; }).filter(function (s) { return s.indexOf('Bench4.init(') > -1; })[0], cfg = null;
    new Function('Bench4', code)({ init: function (c) { cfg = c; } });
    return cfg;
  });
}
var total = 0, done = 0;
function answer(t) { total++; if (String(t || '').trim()) { done++; return '<p class="sh-a">' + esc(String(t)) + '</p>'; } return '<p class="sh-a sh-no">Not answered yet</p>'; }
function picture(d) {
  if (!d || !(d.items && d.items.length || d.base)) return '';
  try { var p = SketchPad(document.createElement('div')); p.load(d); return p.picture(); } catch (e) { return ''; }
}
function item(it, S) {
  var v = (S.v || {})[it.id], q;
  if (it.why === false || /^g\d$/.test(it.id)) return '';   // a guess made before looking
  if (it.type === 'text' || it.type === 'num') return '<div class="sh-q"><p><b>' + esc(it.lead) + (/[?.]$/.test(it.lead) ? '' : '.') + '</b> ' + esc(it.label) + '</p>' + answer(v) + '</div>';
  if (it.type === 'ask' || it.type === 'pick') return '<div class="sh-q"><p><b>' + esc(it.lead) + (/[?.]$/.test(it.lead) ? '' : '.') + '</b> ' + esc(it.q) + '</p>' + answer(v === undefined ? '' : it.opts[+v]) + '</div>';
  if (it.type === 'find') return it.lead === 'Question 2' ? '<div class="sh-q"><p><b>Question 2.</b> ' + esc(it.ask) + '</p>' + answer(v ? 'found on the model' : '') + '</div>' : '';
  if (it.type === 'row') return '<div class="sh-q"><p><b>' + esc(it.lead) + '</b></p>' + it.rows.map(function (w) { return '<p>' + esc(w[0]) + ':</p>' + answer(w[1].map(function (k) { return String((S.v || {})[k] || '').trim(); }).filter(Boolean).join(', ')); }).join('') + '</div>';
  if (it.type === 'grid') return it.boxes.map(function (b) { return '<div class="sh-q"><p><b>' + esc(b[1]) + '</b></p>' + answer((S.v || {})[b[0]]) + '</div>'; }).join('');
  if (it.type === 'draw') {
    q = picture((S.sk || {})[it.id]); total++; if (q) done++;
    return '<div class="sh-q sh-draw"><p><b>' + esc(it.lead) + '</b></p>' + (q ? '<img alt="My sketch: ' + esc(it.lens) + '" src="' + q + '">' : '<div class="sh-box">No drawing saved here.<span class="sh-ink"> Draw it in this box.</span></div>') +
      '<p>Labels: ' + it.list.map(function (k) { return ((S.ticks || {})[k[0]] ? '☑ ' : '☐ ') + esc(k[1]); }).join(' &nbsp; ') + '</p></div>';
  }
  return '';
}
function table(S) {
  var v = S.v || {}, old = read('lipaseExperimentData'), K = { b: 'temp100', z: 'temp0', r: 'temp21', i: 'temp21Inhibitor' };
  return '<h3>Table 4-1. Number of + signs (yellowness)</h3><div class="tbl"><table><tr><th>Time</th><th>100°C demo</th><th>0°C</th><th>21°C</th><th>21°C with inhibitor</th></tr>' + [0, 5, 10, 15, 20, 25, 30].map(function (t, n) {
    return '<tr><th>' + t + ' min</th>' + ['b', 'z', 'r', 'i'].map(function (k) { var x = v['c' + t + k]; if (x === undefined) x = (old[K[k]] || [])[n]; x = String(x === undefined || x === null ? '' : x).trim(); if (k !== 'b') { total++; if (x) done++; } return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>';
  }).join('') + '</table></div>';
}
function section(p, cfg) {
  var S = read(cfg.key), lip = p[2].indexOf('Lipase') > -1, h = lip ? table(S) : '', t0 = total, d0 = done;
  cfg.steps.forEach(function (st) {
    var x = (st.seq || []).map(function (it) { return item(it, S); }).join('');
    if (x) h += '<h3>' + esc(st.name) + '</h3><div class="sh-grid">' + x + '</div>';
  });
  var left = total - t0 - (done - d0);
  return '<section class="card sh-sec"><h2>' + p[0] + ' <small>Lab manual ' + p[1] + '</small></h2>' + h + (left ? '<p class="sh-go"><a class="btn" href="' + ROOT + (p[3] || p[2]) + '">Finish this part (' + left + ' left)</a></p>' : '') + '</section>';
}
function show(list) {
  total = done = 0;
  el('sheet4').innerHTML = PAGES.map(function (p, i) { return list[i] ? section(p, list[i]) : '<section class="card"><h2>' + p[0] + '</h2><p class="msg bad">This part did not load. Reload the page.</p></section>'; }).join('');
  el('count').textContent = done + ' of ' + total + ' answers saved';
}
var s = read('bios101_session');
el('who').textContent = s.name || ''; el('when').textContent = new Date().toLocaleDateString();
el('print').onclick = function () { window.print(); };
Promise.all(PAGES.map(function (p) { return config(p[2]).catch(function () { return null; }); })).then(function (list) {
  show(list); window.__sheet4 = true;
  window.addEventListener('pageshow', function (e) { if (e.persisted) show(list); });
});
})();

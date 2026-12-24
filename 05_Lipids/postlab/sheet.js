/* My Lab 5 Sheet: every Lab 5 answer, Table 5-1 and every sketch on one page, in the order of the lab manual, to print or save.
 * The questions are read from the lab pages themselves (their Bench5.init), so a change there shows here. Nothing is saved here. */
(function () {
'use strict';
var esc = Mastery.esc, ROOT = '/101Labs/05_Lipids/';
var PAGES = [
  ['Pre-Lab: my 11 terms', 'p. 4-15', 'prelab/prelab.html'],
  ['Fatty acids and fats', 'p. 5-1, 5-2', 'during_lab/fat.html', 'during_lab/glycerol.html'],
  ['Adipose tissue', 'p. 5-3', 'during_lab/Adipose.html'],
  ['Phospholipids and membranes', 'p. 5-4', 'during_lab/membrane.html'],
  ['The “cells”', 'p. 5-7, 5-8', 'during_lab/06_membrane_model_analysis.html'],
  ['Example A: the egg', 'p. 5-9', 'during_lab/05_macroscopic_osmosis_egg.html'],
  ['Example B: purple dye', 'p. 5-10', 'during_lab/02_simple_diffusion_demo.html'],
  ['Example C: starch bags', 'p. 5-10', 'during_lab/04_visualizing_selectivity.html'],
  ['Example D: potato cells', 'p. 5-11', 'during_lab/07_tissue_turgor_potato.html'],
  ['Example E: red onion cells', 'p. 5-12, 5-13', 'during_lab/08_cellular_plasmolysis_onion.html'],
  ['Water balance of cells', 'p. 5-13', 'postlab/water-balance.html']
];
function read(k) { try { var x = JSON.parse(localStorage.getItem(k)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
function el(id) { return document.getElementById(id); }
// The page's own list of steps: run only its Bench5.init script, with a Bench5 that hands the list back
function config(path) {
  return fetch(ROOT + path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    var code = [].map.call(new DOMParser().parseFromString(t, 'text/html').scripts, function (s) { return s.textContent; }).filter(function (s) { return s.indexOf('Bench5.init(') > -1; })[0], cfg = null;
    new Function('Bench5', code)({ init: function (c) { cfg = c; } });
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
  if (it.why === false && /^(g|p\d)/.test(it.id) || /^g(10)?$/.test(it.id)) return '';   // a guess made before looking
  if (it.type === 'text' || it.type === 'num') return '<div class="sh-q"><p><b>' + esc(it.lead) + (/[?.]$/.test(it.lead) ? '' : '.') + '</b> ' + esc(it.label) + '</p>' + answer(v) + '</div>';
  if (it.type === 'ask' || it.type === 'pick') return '<div class="sh-q"><p><b>' + esc(it.lead) + (/[?.]$/.test(it.lead) ? '' : '.') + '</b> ' + esc(it.q) + '</p>' + answer(v === undefined ? '' : it.opts[+v]) + '</div>';
  if (it.type === 'grid') return it.boxes.map(function (b) { return '<div class="sh-q"><p><b>' + esc(b[1]) + '</b></p>' + answer((S.v || {})[b[0]]) + '</div>'; }).join('');
  if (it.type === 'draw') {
    q = picture((S.sk || {})[it.id]); total++; if (q) done++;
    return '<div class="sh-q sh-draw"><p><b>' + esc(it.lead) + '</b></p>' + (q ? '<img alt="My sketch: ' + esc(it.lens) + '" src="' + q + '">' : '<div class="sh-box">No drawing saved here.<span class="sh-ink"> Draw it in this box.</span></div>') +
      '<p>Labels: ' + it.list.map(function (k) { return ((S.ticks || {})[k[0]] ? '☑ ' : '☐ ') + esc(k[1]); }).join(' &nbsp; ') + '</p></div>';
  }
  return '';
}
function table(S) {
  var c = read('lab5.cells.v1').v || {}, v = S.v || {};
  function g(x) { var t = String(x === undefined || x === null ? '' : x).trim(); total++; if (t) done++; return t ? esc(t) + (/g$/i.test(t) ? '' : ' g') : ''; }
  function w(x) { total++; if (String(x || '').trim()) done++; return esc(x || ''); }
  function row(n, i, e, d, x) { return '<tr><th>' + n + '</th><td>' + g(i) + '</td><td>' + g(e) + '</td><td>' + g(d) + '</td><td>' + x + '</td></tr>'; }
  return '<h3>Table 5-1. Weight changes in “cells”</h3><div class="tbl"><table><tr><th></th><th>Initial weight</th><th>Ending weight</th><th>Gain / Loss</th><th>Explanation of why weight changed</th></tr>' +
    row('Cell 1', v.i1 === undefined ? c.i1 : v.i1, v.e1, v.d1, w(v.x1)) + row('Cell 2', v.i2 === undefined ? c.i2 : v.i2, v.e2, v.d2, w(v.x2)) +
    row('Instructor’s Cell', v.i3, v.e3, v.d3, 'See question 2 below') + '</table></div>';
}
function section(p, cfg) {
  var S = read(cfg.key), cells = p[2].indexOf('06_') > -1, h = cells ? table(S) : '', t0 = total, d0 = done;
  cfg.steps.concat(cfg.sheet || []).forEach(function (st) {
    var x = (st.seq || []).filter(function (it) { return !(cells && (it.id === 'x1' || it.id === 'x2')); }).map(function (it) { return item(it, S); }).join('');
    if (x) h += '<h3>' + esc(st.name) + '</h3><div class="sh-grid">' + x + '</div>';
  });
  var left = total - t0 - (done - d0), go = p[3] || p[2];
  if (cfg.sheet && cfg.steps.every(function (st) { return (st.seq || []).every(function (it) { return it.type !== 'grid' || it.boxes.every(function (b) { return String((S.v || {})[b[0]] || '').trim(); }); }); })) go = cfg.sheet[0].page;
  return '<section class="card sh-sec"><h2>' + p[0] + ' <small>Lab manual ' + p[1] + '</small></h2>' + h + (left ? '<p class="sh-go"><a class="btn" href="' + ROOT + go + '">Finish this part (' + left + ' left)</a></p>' : '') + '</section>';
}
function show(list) {
  total = done = 0;
  el('sheet5').innerHTML = PAGES.map(function (p, i) { return list[i] ? section(p, list[i]) : '<section class="card"><h2>' + p[0] + '</h2><p class="msg bad">This part did not load. Reload the page.</p></section>'; }).join('');
  el('count').textContent = done + ' of ' + total + ' answers saved';
}
var s = read('bios101_session');
el('who').textContent = s.name || ''; el('when').textContent = new Date().toLocaleDateString();
el('print').onclick = function () { window.print(); };
Promise.all(PAGES.map(function (p) { return config(p[2]).catch(function () { return null; }); })).then(function (list) {
  show(list); window.__sheet5 = true;
  window.addEventListener('pageshow', function (e) { if (e.persisted) show(list); });
});
})();

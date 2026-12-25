/* My Sheet of Labs 6 to 10: every answer of the lab on one page, in the order of the manual, to print or save. LabSheet.init({lab, pages: [[title, manual pages, file], ...]}).
 * The questions are read from the lab pages themselves (LabBench.read), so a change there shows here. Nothing is saved here. */
(function () {
'use strict';
var L = LabBench, esc = L.esc, rich = L.rich, total = 0, done = 0;
function el(id) { return document.getElementById(id); }
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function read(k) { try { return o(JSON.parse(localStorage.getItem(k))); } catch (e) { return {}; } }
function answer(t, html) { total++; if (String(t === undefined || t === null ? '' : t).trim()) { done++; return '<p class="sh-a">' + (html ? t : esc(t)) + '</p>'; } return '<p class="sh-a sh-no">Not answered yet</p>'; }
function head(it, q) { return '<p><b>' + rich(it.lead || '') + (/[?.:!]$/.test(it.lead || '') || !it.lead ? '' : '.') + '</b> ' + rich(q || '') + '</p>'; }
function box(h, wide) { return '<div class="sh-q' + (wide ? ' sh-wide' : '') + '">' + h + '</div>'; }
var late = [], BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAAAAA==';   // a sketch on a photo: the photo needs a moment
function photos() { document.querySelectorAll('.sh-draw img[src*="#"]').forEach(function (g) { var p = late[+g.getAttribute('src').split('#')[1]]; if (p) p.ready().then(function () { g.src = p.picture(2); }); }); }
function sketch(d) { if (!d || !(d.items && d.items.length || d.base) || !window.SketchPad) return ''; try { var p = SketchPad(document.createElement('div')); p.load(d); if (!d.base) return p.picture(); late.push(p); return BLANK + '#' + (late.length - 1); } catch (e) { return ''; } }
function item(it, S, b) {
  var v = S.v[it.id], q;
  if (it.sheet === false || it.guess || (it.why === false && it.type === 'ask')) return '';   // a guess made before looking is not an answer
  switch (it.type) {
  case 'text': return box(head(it, it.label) + answer(v));
  case 'num': return box(head(it, it.label) + answer(v === undefined || v === '' ? '' : v + ' ' + L.plain(it.unit || '')));
  case 'ask': case 'pick': return box(head(it, it.q) + answer(v === undefined ? '' : rich(it.opts[+v] || ''), true));
  case 'grid': return it.boxes.map(function (g) { return box('<p><b>' + rich(g[1]) + '</b></p>' + answer(S.v[g[0]])); }).join('');
  case 'draw':
    q = sketch(S.sk[it.id]); total++; if (q) done++;
    return '<div class="sh-q sh-draw"><p><b>' + rich(it.lead) + '</b></p>' + (q ? '<img alt="My sketch: ' + L.att(L.plain(it.lens || it.lead)) + '" src="' + q + '">' : '<div class="sh-box">No drawing saved here.<span class="sh-ink"> Draw it in this box.</span></div>') + '<p>Labels: ' + it.list.map(function (k) { return (S.ticks[k[0]] ? '☑ ' : '☐ ') + rich(k[1]); }).join(' &nbsp; ') + '</p></div>';
  case 'table':
    return box('<p><b>' + rich(it.lead) + '</b>' + (it.caption ? ' ' + rich(it.caption) : '') + '</p><div class="tbl"><table><tr>' + it.cols.map(function (c) { return '<th>' + rich(c) + '</th>'; }).join('') + '</tr>' + it.rows.map(function (r) { return '<tr>' + r.map(function (c, i) {
      if (!i) return '<th>' + rich(c.text || c) + '</th>'; if (c === null || c === undefined) return '<td></td>'; if (typeof c === 'string') c = { id: c }; if (c.text !== undefined) return '<td>' + rich(c.text) + '</td>'; if (c.calc) { try { return '<td>' + esc(c.calc(b)) + '</td>'; } catch (e) { return '<td></td>'; } }
      var t = S.v[c.id]; total++; t = t === undefined || t === null ? '' : String(t); if (t.trim()) done++; return '<td>' + (c.opts ? (t === '' ? '' : rich(c.opts[+t] || '')) : esc(t)) + (t && c.unit ? ' ' + rich(c.unit) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>', it.cols.length > 3);
  case 'match': v = o(v); return box(head(it, it.q) + answer(it.pairs.some(function (p, i) { return v[i] !== undefined; }) ? it.pairs.map(function (p, i) { return rich(p[0]) + ' → ' + (v[i] === undefined ? '…' : rich(v[i])); }).join('<br>') : '', true));
  case 'label': v = o(v); return box(head(it, it.q) + answer(it.spots.some(function (p) { return v[p.id] !== undefined; }) ? it.spots.map(function (p, i) { return (p.n || i + 1) + ' ' + (v[p.id] === undefined ? '…' : rich(v[p.id])); }).join('<br>') : '', true));
  case 'order': return box(head(it, it.q) + answer(Array.isArray(v) && v.length ? v.map(function (k, i) { return (i + 1) + '. ' + rich(it.list[k] || ''); }).join('<br>') : '', true));
  case 'spot': q = it.spots.filter(function (p) { return p.id === v; })[0]; return box(head(it, it.q) + answer(q ? rich(q.name) : '', true));
  case 'explore': return it.spots.filter(function (p) { return p.ask && p.ask.why !== false; }).map(function (p) { var x = S.v[p.ask.id]; return box('<p><b>' + rich(p.name) + '.</b> ' + rich(p.ask.q) + '</p>' + answer(x === undefined ? '' : rich(p.ask.opts[+x] || ''), true)); }).join('');
  case 'beads': total++; if (S.bd[it.id] && window.LabBeads) { done++; return box(head(it, '') + LabBeads.still(S.bd[it.id], it.opts)); } return box(head(it, '') + '<div class="sh-box">Not set up yet.<span class="sh-ink"> Draw the cell in this box.</span></div>');
  case 'model': return it.print ? (total++, v === undefined ? box(head(it, it.q) + '<p class="sh-a sh-no">Not done yet</p>') : (done++, box(head(it, it.q) + it.print(v, b)))) : '';
  }
  return '';
}
function section(p, cfg, root) {
  var S = read(cfg.key); ['v', 'sk', 'ticks', 'bd', 'done'].forEach(function (k) { S[k] = o(S[k]); });
  function val(id) { var x = S.v[id]; return x === undefined || x === null || typeof x === 'object' ? '' : String(x); }
  var b = { val: val, num: function (id) { return L.num(val(id)); }, S: function () { return S; }, esc: esc, rich: rich, quote: L.quote, pic: L.pic, live: function (it) { return L.live(it, cfg.lab); } }, h = '', t0 = total, d0 = done;
  cfg.steps.concat(cfg.sheet || []).forEach(function (st) { var x = (st.seq || []).map(function (it) { return item(it, S, b); }).join('') + (st.print ? box(st.print(S, b), true) : ''); if (x) h += '<h3>' + rich(st.name) + '</h3><div class="sh-grid">' + x + '</div>'; });
  if (!h) return '';
  var left = total - t0 - (done - d0);
  return '<section class="card sh-sec"><h2>' + rich(p[0]) + (p[1] ? ' <small>Lab manual p. ' + rich(String(p[1]).replace(/^p\. ?/, '')) + '</small>' : '') + '</h2>' + h + (left ? '<p class="sh-go"><a class="btn" href="' + root + p[2] + '">Finish this part (' + left + ' left)</a></p>' : '') + '</section>';
}
function init(c) {
  var root = L.root(c.lab), main = document.querySelector('main'), s = read('bios101_session');
  main.innerHTML = '<div class="top"><h1>' + rich(c.title || 'My Lab ' + c.lab + ' Sheet') + '</h1><p class="kick" id="count" role="status">Loading your answers…</p><button type="button" class="go" id="print">Print or save as PDF</button></div><p class="sh-name">Name: <span id="who"></span> &nbsp; Date: <span id="when"></span></p><div id="labSheet"></div>';
  el('who').textContent = s.name || ''; el('when').textContent = new Date().toLocaleDateString(); el('print').onclick = function () { window.print(); };
  return Promise.all(c.pages.map(function (p) { return L.read(c.lab, p[2]).catch(function (e) { if (window.console) console.warn('My Sheet: ' + p[2] + ': ' + e.message); return null; }); })).then(function (list) {
    function show() {
      total = done = 0; late = [];
      el('labSheet').innerHTML = c.pages.map(function (p, i) { return list[i] ? section(p, list[i], root) : '<section class="card"><h2>' + rich(p[0]) + '</h2><p class="msg bad">This part did not load. Reload the page.</p></section>'; }).join('');
      el('count').textContent = done + ' of ' + total + ' answers saved'; photos();
    }
    show(); window.__labSheet = true;
    window.addEventListener('pageshow', function (e) { if (e.persisted) show(); }); window.addEventListener('storage', show);
  });
}
window.LabSheet = { init: init };
})();

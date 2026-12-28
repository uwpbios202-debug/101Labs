/* Teach first, then ask: "1 Study" (picture + table of names and functions) and "2 Name as many as you can" on one page.
 * The look and the way it works come from Lab 6, The Leaf, step 2. Used on the first Pre-Lab page of Labs 7 to 10.
 * LabKnow.step({ id, name, doneMsg, pic, vb: [x, y, w, h], groups: [['Top', ['a', 'b']]], items: { a: { name, job, at: [x, y], see: [shapes], flow: [[x1, y1, x2, y2]] = dashes that move from a small structure to its large picture, draw: 'svg on top, in place of the gold line', ok: /regex/ } },
 *   cols: ['Structure', 'Function'], study: 'Study structure and function', what: 'names', note })
 * Places are in the units of vb. Shapes: ['e', x, y, rx, ry, turn] ellipse, ['r', x, y, w, h] box, ['l', width, x1, y1, x2, y2, ...] thick line, ['o', x, y, rx, ry, width] ring, ['p', x1, y1, x2, y2, ...] filled area.
 * Saved: S.v['n_' + id + '_' + key] the name, S.v['f_' + id + '_' + key] the function in the student's words. Load after bench.js. */
(function () {
'use strict';
var esc = LabBench.esc, count = 0;
function shape(s, grow, col) {
  var g = grow || 0, fill = ' fill="' + col + '"', line = ' fill="none" stroke="' + col + '" stroke-linecap="round" stroke-linejoin="round" stroke-width="';
  if (s[0] === 'e') return '<ellipse cx="' + s[1] + '" cy="' + s[2] + '" rx="' + (s[3] + g) + '" ry="' + (s[4] + g) + '"' + (s[5] ? ' transform="rotate(' + s[5] + ' ' + s[1] + ' ' + s[2] + ')"' : '') + fill + '/>';
  if (s[0] === 'r') return '<rect x="' + (s[1] - g) + '" y="' + (s[2] - g) + '" width="' + (s[3] + 2 * g) + '" height="' + (s[4] + 2 * g) + '" rx="' + (g + 4) + '"' + fill + '/>';
  if (s[0] === 'o') return '<ellipse cx="' + s[1] + '" cy="' + s[2] + '" rx="' + s[3] + '" ry="' + s[4] + '"' + line + (s[5] + 2 * g) + '"/>';
  if (s[0] === 'p') return '<polygon points="' + s.slice(1).join(' ') + '"' + fill + (g ? ' stroke="' + col + '" stroke-linejoin="round" stroke-width="' + 2 * g + '"' : '') + '/>';
  return '<polyline points="' + s.slice(2).join(' ') + '"' + line + (s[1] + 2 * g) + '"/>';
}
function light(pw, c, k) {   // everything else gets dark, a gold line goes around the structure
  var old = pw.querySelector('.kl'); if (old) old.remove(); pw.setAttribute('data-hl', k || ''); if (!k) return;
  var v = c.vb, all = function (g, col) { return c.items[k].see.map(function (s) { return shape(s, g, col); }).join(''); }, id = 'kl' + (++count), box = ' x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '"', u = v[2] / 640;
  pw.querySelector('.ps,img').insertAdjacentHTML('afterend', '<svg class="kl" viewBox="' + v.join(' ') + '" aria-hidden="true"><mask id="' + id + '" maskUnits="userSpaceOnUse"' + box + '><rect' + box + ' fill="#fff"/>' + all(0, '#000') + '</mask><g mask="url(#' + id + ')"><rect' + box + ' fill="#000" opacity=".5"/><g class="gold">' + (c.items[k].draw ? '' : all(5 * u, '#FFD100')) + '</g></g>' + (c.items[k].draw || '') + (c.items[k].flow || []).map(function (l) { return '<path class="flow" d="M' + l[0] + ' ' + l[1] + 'L' + l[2] + ' ' + l[3] + '" fill="none" stroke="#FFD100" stroke-width="' + 5 * u + '" stroke-dasharray="' + 14 * u + ' ' + 10 * u + '">' + (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : '<animate attributeName="stroke-dashoffset" from="' + 24 * u + '" to="0" dur=".9s" repeatCount="indefinite"/>') + '</path>'; }).join('') + '</svg>');
}
// a part of a textbook picture: vb = the part, w and h = the whole picture
function crop(src, w, h, vb, alt, credit, more) {
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '" font-family="Open Sans, Segoe UI, sans-serif"><image href="' + src + '" width="' + w + '" height="' + h + '"/>' + (more || '') + '</svg>', alt: alt, credit: credit, max: 720 };
}
function step(c) {
  c.cols = c.cols || ['Structure', 'Function']; c.study = c.study || 'Study structure and function'; c.what = c.what || 'names';
  var keys = [].concat.apply([], c.groups.map(function (g) { return g[1]; })), N = keys.length, way = '', marks = null, lit = -1, named = c.groups.some(function (g) { return g[0]; });
  function n(k) { return 'n_' + c.id + '_' + k; } function f(k) { return 'f_' + c.id + '_' + k; }
  function wrote(b) { return keys.filter(function (k) { return b.val(n(k)).trim(); }).length; }
  function right(b, k) { return c.items[k].ok.test(b.val(n(k)).toLowerCase().replace(/[’']/g, '’').replace(/\s+/g, ' ').trim()); }
  var over = keys.map(function (k, i) { var a = c.items[k].at, v = c.vb; return '<button type="button" class="dot" style="left:' + ((a[0] - v[0]) / v[2] * 100).toFixed(2) + '%;top:' + ((a[1] - v[1]) / v[3] * 100).toFixed(2) + '%" data-row="' + k + '" aria-label="Number ' + (i + 1) + '"><span aria-hidden="true">' + (i + 1) + '</span></button>'; }).join('');
  function mount(stage, api, b) {
    var pq = stage.querySelector('.now > .pq'), tbl = pq && pq.querySelector('.beside'), ask = stage.querySelector('.now .ask'); if (!tbl) return;
    var left = pq.firstElementChild, rightCol = pq.children[1], pw = left.querySelector('.pw'), by = rightCol.querySelector('.by');
    if (!wrote(b)) marks = null; if (!way) way = wrote(b) ? 'name' : 'study'; pq.classList.add('know'); pq.style.setProperty('--ar', (c.vb[2] / c.vb[3]).toFixed(3));
    function make(cls) { var d = document.createElement('div'); d.className = cls; return d; }
    var bar = make('ways'), box = make('learn'), under = make('undr'), acts = make('row acts'), chk = make('chk'), go = tbl.querySelector('[data-table]');
    bar.innerHTML = [['study', c.study], ['name', 'Name as many as you can']].map(function (w, i) { return '<button type="button" data-way="' + w[0] + '"><b class="n">' + (i + 1) + '</b> ' + w[1] + '</button>'; }).join('');
    box.innerHTML = '<table><thead><tr>' + (named ? '<td></td>' : '') + '<th scope="col">' + c.cols[0] + '</th><th scope="col">' + c.cols[1] + '</th></tr></thead>' + c.groups.map(function (g) {
      return '<tbody>' + g[1].map(function (k, i) { return '<tr data-k="' + k + '">' + (i || !named ? '' : '<th scope="rowgroup" rowspan="' + g[1].length + '"><span>' + g[0] + '</span></th>') + '<td><button type="button"><b class="n">' + (keys.indexOf(k) + 1) + '</b><span>' + c.items[k].name + '</span></button></td><td>' + c.items[k].job + '</td></tr>'; }).join('') + '</tbody>'; }).join('') + '</table>' + (c.note ? '<p class="note">' + c.note + '</p>' : '');
    acts.innerHTML = '<button type="button" class="go" data-way="name">Now name as many as you can</button><button type="button" class="go" data-names>Check my ' + c.what + '</button><button type="button" class="nudge" data-more>Show the next one</button>'; go.className = ''; acts.appendChild(go);
    pq.before(bar); bar.appendChild(ask); tbl.before(box); [acts, chk, by].forEach(function (x) { if (x) under.appendChild(x); }); rightCol.appendChild(under);
    // on a computer the buttons stand under the picture, on a phone after the table
    function place() { if (!pq.isConnected) { window.removeEventListener('resize', place); return; } var to = getComputedStyle(pq).gridTemplateColumns.split(' ').length > 1 ? left : rightCol, had = document.activeElement; if (under.parentNode !== to) { to.appendChild(under); if (under.contains(had)) had.focus({ preventScroll: true }); } }
    window.addEventListener('resize', place); place();
    function show(k) {
      lit = keys.indexOf(k); light(pw, c, k);
      box.querySelectorAll('tr[data-k]').forEach(function (x) { var on = x.getAttribute('data-k') === k; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-pressed', on); });
      pw.querySelectorAll('.dot').forEach(function (d) { d.classList.toggle('on', d.getAttribute('data-row') === k); });
    }
    function mode(w) {
      way = w; var st = w === 'study'; pq.classList.toggle('studying', st); box.hidden = !st; tbl.hidden = chk.hidden = st;
      acts.querySelectorAll('button').forEach(function (x) { x.hidden = (x.hasAttribute('data-way') || x.hasAttribute('data-more')) !== st; });
      bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-way') === w); });
      ask.textContent = st ? 'Tap a row or a number. The picture shows you where it is.' : 'No looking back. Leave a box empty if you do not know it yet.'; show('');
    }
    function paint() {   // the marks beside the names; a right name opens the function to compare with
      keys.forEach(function (k) {
        var i = tbl.querySelector('[data-v="' + n(k) + '"]'), j = tbl.querySelector('[data-v="' + f(k) + '"]'), m = marks && marks[k]; tbl.querySelectorAll('[data-of="' + k + '"]').forEach(function (x) { x.remove(); });
        i.classList.toggle('yes', m === 1); i.classList.toggle('again', m === -1);
        if (m) i.insertAdjacentHTML('afterend', '<span class="mk" data-of="' + k + '">' + (m === 1 ? '✓ right' : 'look again') + '</span>');
        if (m === 1) j.insertAdjacentHTML('afterend', '<span class="cmpf" data-of="' + k + '">' + (j.value.trim() ? 'Compare: ' : '') + c.items[k].job + '</span>');
      });
    }
    function check() {
      var miss = [], ok = 0, empty = 0; marks = {};
      keys.forEach(function (k) { if (!b.val(n(k)).trim()) empty++; else if (right(b, k)) { ok++; marks[k] = 1; } else marks[k] = -1; if (marks[k] !== 1) miss.push(k); });
      paint(); var bad = N - ok - empty;
      chk.innerHTML = '<p class="msg' + (ok === N ? ' ok' : '') + '" role="status"><b>' + ok + ' of ' + N + ' ' + c.what + ' are right.</b> ' + (ok === N ? 'You know them all.' : [bad ? bad + ' to look at again' : '', empty ? empty + ' still empty' : ''].filter(Boolean).join(', ') + '.') + '</p>' + (miss.length ? '<div class="row"><button type="button" data-miss="' + miss[0] + '">Study number ' + (keys.indexOf(miss[0]) + 1) + ' next</button></div>' : '');
      chk.scrollIntoView({ block: 'nearest' });
    }
    [bar, acts].forEach(function (p) { p.addEventListener('click', function (e) { var x = e.target.closest('[data-way]'); if (!x) return; mode(x.getAttribute('data-way')); if (p === acts) { bar.scrollIntoView({ block: 'nearest' }); tbl.querySelector('.cellin').focus({ preventScroll: true }); } }); });
    box.onclick = function (e) { var t = e.target.closest('tr[data-k]'); if (t) show(t.getAttribute('data-k')); };
    acts.querySelector('[data-more]').onclick = function () { var k = (lit + 1) % N; show(keys[k]); if (k === N - 1) this.classList.remove('nudge'); };
    acts.querySelector('[data-names]').onclick = check;
    chk.onclick = function (e) { var m = e.target.closest('[data-miss]'); if (!m) return; mode('study'); show(m.getAttribute('data-miss')); bar.scrollIntoView({ block: 'nearest' }); };
    pw.addEventListener('click', function (e) { var d = e.target.closest('.dot'), k = d && d.getAttribute('data-row'); if (!k) return; show(k); if (way === 'name') tbl.querySelector('[data-v="' + n(k) + '"]').focus(); });
    tbl.addEventListener('focusin', function (e) { var k = keys.filter(function (x) { var v = e.target.getAttribute('data-v'); return v === n(x) || v === f(x); })[0]; if (k && keys[lit] !== k) show(k); });
    tbl.addEventListener('input', function (e) { var k = keys.filter(function (x) { return e.target.getAttribute('data-v') === n(x); })[0]; if (k && marks && marks[k]) { delete marks[k]; paint(); chk.innerHTML = ''; } });
    mode(way); if (marks) paint();
  }
  return { name: c.name, doneMsg: c.doneMsg, mount: mount, know: c, clear: function () { way = ''; marks = null; }, seq: [
    { id: 'know_' + c.id, type: 'table', lead: 'Name as many as you can', html: '<p class="ask">No looking back. Leave a box empty if you do not know it yet.</p>', pic: c.pic, over: over, cols: ['No.'].concat(c.cols), left: function (b) { return keys.filter(function (k) { return !right(b, k); }).length; },
      rows: keys.map(function (k, i) { return [String(i + 1), { id: n(k) }, { id: f(k) }]; }), brief: function (b) { var ok = keys.filter(function (k) { return right(b, k); }).length; return ok + ' of ' + N + ' ' + c.what + ' right' + (ok < N ? '. Tap here to study the others' : ''); } }] };
}
window.LabKnow = { step: step, crop: crop };
})();

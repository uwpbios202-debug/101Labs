/* Gradebook analysis and tools: sortable table, Insights, Statistics, Charts, Students (excuse calculator and
   projection), Activity, Final scores, items and calculated columns. grades.html calls GradesPlus(core) once.
   Everything here works on what bios101_grades_load already sends. Statuses, saved calculated columns, the final
   note, adding and removing items and Activity need supabase/bios101-grades-tools.sql; without it they say so. */
window.GradesPlus = function (C) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = C.esc, num = C.num, plural = C.plural;
  var D, T = null;   // T = what the tools file of the database sends; null = not switched on
  var U = { pct: false, pass: null, filters: [], off: {}, sort: '', dir: 1, edit: false, exam: 'lab', stat: null, x: 'lab', y: '', bins: 8, box: null, stu: '', rank: 'lab', ex: {}, proj: {}, act: '', draft: [], note: null };
  var STATUS = { dropped: 'Dropped the course', medical: 'Medical leave', other: 'Left out' };
  var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
  var cents = function (v) { return Math.round(v * 100); };
  var f = function (v, d) { return isNum(v) ? v.toFixed(d == null ? 1 : d) : '–'; };
  var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(t) + '</option>'; };
  var btn = function (g, text, v, cls) { return '<button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-g="' + g + '"' + (v == null ? '' : ' data-v="' + esc(v) + '"') + '>' + text + '</button>'; };
  var card = function (title, body, cls) { return '<div class="card' + (cls ? ' ' + cls : '') + '">' + (title ? '<h2>' + title + '</h2>' : '') + body + '</div>'; };
  var scroll = function (inner, max) { return '<div class="scroll"' + (max ? ' style="max-height:' + max + '"' : '') + '>' + inner + '</div>'; };
  var tr = function (cells, tag) { return '<tr>' + cells.map(function (c) { return '<' + (tag || 'td') + '>' + c + '</' + (tag || 'td') + '>'; }).join('') + '</tr>'; };

  /* ---- Statistics ---- */
  var mean = function (a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; };
  var sorted = function (a) { return a.slice().sort(function (x, y) { return x - y; }); };
  function quant(a, p) { var s = sorted(a), i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); }
  function sd(a) { if (a.length < 2) return NaN; var m = mean(a); return Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1)); }
  function corr(x, y) {
    var px = [], py = [], i;
    for (i = 0; i < x.length; i++) if (isNum(x[i]) && isNum(y[i])) { px.push(x[i]); py.push(y[i]); }
    if (px.length < 3) return { r: NaN, n: px.length, px: px, py: py };
    var mx = mean(px), my = mean(py), sxy = 0, sxx = 0, syy = 0;
    for (i = 0; i < px.length; i++) { sxy += (px[i] - mx) * (py[i] - my); sxx += (px[i] - mx) * (px[i] - mx); syy += (py[i] - my) * (py[i] - my); }
    var slope = sxy / sxx;
    return { r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN, n: px.length, px: px, py: py, slope: slope, icpt: my - slope * mx };
  }

  /* ---- Calculated columns: a small calculator, no eval ---- */
  var FN = { avg: 1, min: 1, max: 1, round: 1, abs: 1, sqrt: 1 };
  function parse(text) {
    var t = String(text).toLowerCase().match(/\d+(\.\d+)?|\.\d+|[a-z_][a-z0-9_]*|\S/g) || [], i = 0, keys = [];
    var need = function (c) { if (t[i++] !== c) throw new Error('Expected "' + c + '".'); };
    function expr() { var a = term(); while (t[i] === '+' || t[i] === '-') { a = op(t[i++], a, term()); } return a; }
    function term() { var a = factor(); while (t[i] === '*' || t[i] === '/') { a = op(t[i++], a, factor()); } return a; }
    function op(o, a, b) { return function (get) { var x = a(get), y = b(get); if (x == null || y == null) return null; var r = o === '+' ? x + y : o === '-' ? x - y : o === '*' ? x * y : x / y; return isFinite(r) ? r : null; }; }
    function factor() {
      var k = t[i++];
      if (k === '-') { var a = factor(); return function (g) { var v = a(g); return v == null ? null : -v; }; }
      if (k === '(') { var e = expr(); need(')'); return e; }
      if (/^[\d.]/.test(k || '')) { var n = Number(k); return function () { return n; }; }
      if (FN.hasOwnProperty(k)) {
        need('('); var args = [expr()]; while (t[i] === ',') { i++; args.push(expr()); } need(')');
        return function (g) {
          var v = args.map(function (x) { return x(g); });
          if (k === 'avg' || k === 'min' || k === 'max') {
            v = v.filter(function (x) { return x != null; });
            return !v.length ? null : k === 'avg' ? mean(v) : Math[k].apply(null, v);
          }
          return v[0] == null ? null : k === 'sqrt' && v[0] < 0 ? null : Math[k](v[0]);
        };
      }
      if (k && (k === 'lab' || D.items.some(function (x) { return x.key === k; }))) { keys.push(k); return function (g) { return g(k); }; }
      throw new Error(k ? '"' + k + '" is not a column key or a function.' : 'The formula is not finished.');
    }
    var root = expr();
    if (i < t.length) throw new Error('"' + t[i] + '" is not expected there.');
    return root;
  }
  function calcColumns() { return (T ? T.columns : []).concat(U.draft); }

  /* ---- Columns and the students in the analysis ---- */
  function raw(s, key) { if (key === 'lab') return s.totals.exact == null ? null : Number(s.totals.exact); var c = s.scores[key]; return c && c.score != null ? Number(c.score) : null; }
  function cols() {
    return [{ key: 'lab', label: 'Lab percent', max: 100, kind: 'total' }].concat(
      C.items().map(function (i) { return { key: i.key, label: i.label, max: Number(i.points), kind: i.kind }; }),
      calcColumns().map(function (c, n) {
        var run; try { run = parse(c.formula); } catch (e) { run = function () { return null; }; }
        return { key: 'calc' + n, label: c.label, max: c.max, kind: 'calc', run: run, formula: c.formula };
      }));
  }
  function col(key) { var all = cols(); return all.filter(function (c) { return c.key === key; })[0] || all[0]; }
  function val(s, c) { return c.run ? c.run(function (k) { return raw(s, k); }) : raw(s, c.key); }
  function pct(s, c) { var v = val(s, c); return v != null && c.max ? v / c.max * 100 : null; }
  function show(s, c) { return c.key === 'lab' || !U.pct ? val(s, c) : c.max ? pct(s, c) : val(s, c); }
  function excused(s, c) { return !!(s.scores[c.key] && s.scores[c.key].excused); }
  function statusOf(s) { return T && T.status[s.email] || ''; }
  function passes(s) {
    return U.filters.every(function (fl) {
      var v = show(s, col(fl.key));
      if (fl.op === 'blank') return v == null;
      if (fl.op === 'has') return v != null;
      if (v == null) return false;
      return fl.op === '<' ? v < fl.v : fl.op === '<=' ? v <= fl.v : fl.op === '>' ? v > fl.v : fl.op === '>=' ? v >= fl.v : Math.abs(v - fl.v) < 1e-9;
    });
  }
  function visible() { return C.students().filter(passes); }
  function inAnalysis() { return visible().filter(function (s) { return !U.off[s.email] && !statusOf(s); }); }
  function passLine() {
    if (U.pass != null) return U.pass;
    var d = D.letters.filter(function (l) { return l.letter === 'D'; })[0];
    return d ? Number(d.min) : 60;
  }

  /* ---- Controls shared by Scores, Insights, Statistics and Charts ---- */
  function controls() {
    var all = cols();
    var h = '<div class="card ctl"><div class="tools" style="margin:0">' +
      '<label>Show <select data-gc="unit">' + opt('pts', 'points', U.pct ? 'pct' : 'pts') + opt('pct', 'percent', U.pct ? 'pct' : 'pts') + '</select></label>' +
      '<label>Pass line <input class="in pts" data-gc="pass" inputmode="decimal" maxlength="5" value="' + num(passLine()) + '">%</label>' +
      '<label>Filter <select data-gf="col">' + all.map(function (c) { return opt(c.key, c.label); }).join('') + '</select></label>' +
      '<select data-gf="op" aria-label="Filter rule">' + [['<', 'below'], ['<=', 'at most'], ['>', 'above'], ['>=', 'at least'], ['=', 'equal to'], ['blank', 'is blank'], ['has', 'has a score']].map(function (o) { return opt(o[0], o[1]); }).join('') + '</select>' +
      '<input class="in pts" data-gf="v" inputmode="decimal" maxlength="8" aria-label="Filter value">' + btn('f-add', 'Add', null, 'plain') +
      '<span class="soft">' + inAnalysis().length + ' of ' + C.students().length + ' students in the analysis</span></div>';
    if (U.filters.length || Object.keys(U.off).length) h += '<div class="tools">' + U.filters.map(function (fl, i) {
      return btn('f-del', esc(col(fl.key).label + ' ' + (fl.op === 'blank' ? 'is blank' : fl.op === 'has' ? 'has a score' : fl.op + ' ' + fl.v)) + ' ✕', i, 'plain');
    }).join('') + btn('f-clear', 'Clear filters and ticks', null, 'plain') + '</div>';
    return h + '</div>';
  }

  /* ---- Scores ---- */
  function headButton(c) {
    var arrow = U.sort === c.key ? (U.dir > 0 ? '▲' : '▼') : '↕';
    return btn('sort', arrow, c.key, 'sort').replace('<button', '<button aria-label="Sort by ' + esc(c.label) + '"');
  }
  function ordered(list) {
    if (!U.sort) return list;
    var c = U.sort === '_n' ? null : col(U.sort);
    return list.slice().sort(function (a, b) {
      if (!c) return a.name.localeCompare(b.name) * U.dir;
      var x = show(a, c), y = show(b, c);
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
      return (x - y) * U.dir;
    });
  }
  function cellText(s, c) {
    var v = show(s, c), low = c.key !== 'lab' && c.kind !== 'extra' && c.max && pct(s, c) != null && pct(s, c) < passLine();
    if (v == null) return excused(s, c) ? 'EX' : '–';
    var t = c.run ? f(v, 2) : U.pct && c.max ? f(v, 1) + '%' : num(v);
    if (s.totals.dropped === c.key) return '<span class="out">' + t + '</span>';
    return low ? '<span class="low">' + t + '</span>' : t;
  }
  function editCell(s, i) {
    var p = C.pend(s.email, i.key);
    return '<span class="cell tight" data-k="' + esc(s.email + '|' + i.key) + '"><input class="in pts" inputmode="decimal" autocomplete="off" maxlength="7" aria-label="' + esc(i.label + ' for ' + C.who(s)) + '" value="' + esc(p.raw) + '"' + (p.ex ? ' disabled placeholder="EX"' : '') + '><em></em></span>';
  }
  function scores() {
    var list = C.students();
    if (!list.length) { $('view').innerHTML = card('No students', '<p>Add students on the <a href="/101Labs/instructor/class-list.html">class list</a> first.</p>'); return; }
    var rows = ordered(visible()), all = cols(), its = all.slice(1), an = inAnalysis();
    var tools = '<div class="tools" style="margin:0 0 6px">' + (D.can_edit ? btn('edit', U.edit ? 'Stop typing in the table' : 'Type scores in the table', null, 'plain') : '') + btn('viewcsv', 'Download this view', null, 'plain') + '</div>';
    var head = '<tr><th scope="col">Student<br>' + headButton({ key: '_n', label: 'name' }) + '</th><th scope="col">Percent<br>' + headButton(all[0]) + '</th><th scope="col">Letter</th><th scope="col">Points</th><th scope="col">Extra</th>' +
      its.map(function (c) { return '<th scope="col">' + (c.run ? '<span class="calc">' + esc(c.label) + '</span><br>calc ' : '<button type="button" data-open="i:' + c.key + '">' + esc(c.label) + '</button><br>' + num(c.max) + ' ') + headButton(c) + '</th>'; }).join('') + '<th scope="col">In stats</th></tr>';
    var body = rows.map(function (s) {
      var t = s.totals, st = statusOf(s), off = st || U.off[s.email];
      var name = '<button type="button" data-open="s:' + esc(s.email) + '">' + esc(C.who(s)) + '</button>' + (st ? '<span class="tag">' + esc(STATUS[st]) + '</span>' : '');
      if (U.edit && D.can_edit && T) name += '<br><select data-status="' + esc(s.email) + '" aria-label="Status for ' + esc(C.who(s)) + '">' + opt('', 'active', st) + Object.keys(STATUS).map(function (k) { return opt(k, STATUS[k], st); }).join('') + '</select>';
      return '<tr' + (off ? ' class="off"' : '') + '><td>' + name + '</td><td>' + (t.percent == null ? '–' : esc(t.percent) + '%') + '</td><td>' + esc(t.letter || '–') + '</td><td>' + num(t.earned) + ' / ' + num(t.graded) + '</td><td>' + (t.extra ? '+' + num(t.extra) : '–') + '</td>' +
        its.map(function (c) { return '<td>' + (U.edit && D.can_edit && !c.run ? editCell(s, c) : cellText(s, c)) + '</td>'; }).join('') +
        '<td><input type="checkbox" data-inc="' + esc(s.email) + '" aria-label="Count ' + esc(C.who(s)) + ' in the statistics"' + (off ? '' : ' checked') + (st ? ' disabled' : '') + '></td></tr>';
    }).join('');
    var avg = '<tr class="avg"><td>Class average</td>' + [all[0]].concat([null, null, null], its).map(function (c) {
      if (!c) return '<td></td>';
      var a = an.map(function (s) { return show(s, c); }).filter(isNum);
      return '<td>' + (a.length ? f(mean(a), 1) + (c.key === 'lab' || (U.pct && c.max && !c.run) ? '%' : '') : '–') + '</td>';
    }).join('') + '<td></td></tr>';
    $('view').innerHTML = controls() + card('', '<p class="soft">– not graded yet, not counted · EX excused, left out · 0 counts as zero · crossed out = dropped quiz · red = below the pass line.' + (U.edit ? ' Type, then Save. Excuse work under Enter scores.' : '') + '</p>' + tools +
      scroll('<table class="grade"><thead>' + head + '</thead><tbody>' + body + avg + '</tbody></table>') + (rows.length ? '' : '<p>No student matches the filters.</p>'));
  }

  /* ---- Insights ---- */
  var good = function () { var b = D.letters.filter(function (l) { return l.letter === 'B'; })[0]; return b ? Number(b.min) : 82; };
  var heat = function (p) { return p < passLine() ? '#b83227' : p < good() ? '#8a5a00' : '#1e7a42'; };
  // Work grouped, so a chart has a few wide columns instead of thirty narrow ones
  function group(key, label, items) {
    return { key: key, label: label, max: 100, kind: 'group', run: function (get) {
      var e = 0, p = 0;
      items.forEach(function (i) { var v = get(i.key); if (v != null) { e += v; p += Number(i.points); } });
      return p ? e / p * 100 : null;
    } };
  }
  function grouped() {
    var of = function (k) { return C.items().filter(function (i) { return i.kind === k; }); };
    return [cols()[0]].concat(cols().filter(function (c) { return c.kind === 'exam'; }), [group('g_quiz', 'Quizzes', of('quiz')), group('g_work', 'Other work', of('work'))]);
  }
  var txt = function (x, y, s, anchor, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '"' + (extra || '') + '>' + esc(s) + '</text>'; };
  var svg = function (w, h, inner, label, min) { return '<div class="svgbox"><svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + w + 'px;min-width:' + (min != null ? min : w > 760 ? w : w <= 400 ? 0 : Math.min(w, 520)) + 'px" role="img" aria-label="' + esc(label) + '">' + inner + '</svg></div>'; };
  var rect = function (x, y, w, h, fill, title, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '" rx="4" fill="' + fill + '"' + (extra || '') + '>' + (title ? '<title>' + esc(title) + '</title>' : '') + '</rect>'; };
  var line = function (x1, y1, x2, y2, c, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '"' + (extra || '') + '/>'; };
  var dot = function (x, y, r, fill, title) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="#fff" stroke-width="1"><title>' + esc(title) + '</title></circle>'; };
  var narrow = function () { return innerWidth < 600; };   // phones get charts drawn narrow, so nothing is cut off
  var short = function (s) { return s.length > 13 ? s.slice(0, 12) + '…' : s; };

  function bandChart(c, rows) {
    var bands = D.letters.map(function (l, i) { return { letter: l.letter, min: Number(l.min), top: i ? Number(D.letters[i - 1].min) : Infinity }; });
    var who = bands.map(function (b) {
      return rows.filter(function (s) {
        if (c.key === 'lab') return s.totals.letter === b.letter;
        var p = pct(s, c); return p != null && p >= b.min && p < b.top;
      }).map(function (s) { return C.who(s) + ' (' + f(pct(s, c), 1) + '%)'; });
    });
    var n = who.reduce(function (t, w) { return t + w.length; }, 0), top = Math.max.apply(null, [1].concat(who.map(function (w) { return w.length; })));
    var slim = narrow(), step = slim ? 27 : 90, bw = slim ? 22 : 74, W = step * bands.length + (slim ? 14 : 20), H = 250, s = '';
    bands.forEach(function (b, i) {
      var h = 170 * who[i].length / top, x = (slim ? 7 : 12) + i * step, c = x + bw / 2;
      s += rect(x, 205 - h, bw, Math.max(2, h), heat(b.min + .01), b.letter + ': ' + (who[i].join(', ') || 'no students')) +
        txt(c, 199 - h, who[i].length + (n && !slim ? ' · ' + Math.round(who[i].length / n * 100) + '%' : '')) + txt(c, 224, b.letter) + (slim ? '' : txt(c, 240, b.min ? b.min + '+' : 'under ' + bands[i - 1].min));
    });
    return svg(W, H, s, 'Letter chart for ' + c.label, slim ? 0 : 640);
  }
  function stripChart(list, rows) {
    var gap = narrow() ? 96 : Math.max(96, Math.floor(1040 / list.length)), W = gap * list.length + 50, H = 300, Y = function (v) { return 250 - 232 * Math.max(0, Math.min(108, v)) / 108; }, s = '';
    for (var g = 0; g <= 100; g += 20) s += line(36, Y(g), W - 6, Y(g), 'rgba(255,255,255,.18)') + txt(30, Y(g) + 4, g, 'end');
    s += line(36, Y(passLine()), W - 6, Y(passLine()), '#FFD100', ' stroke-dasharray="4 4"') + txt(W - 8, Y(passLine()) - 4, 'pass line', 'end');
    list.forEach(function (c, i) {
      var cx = 36 + gap / 2 + i * gap, pts = rows.map(function (r) { return { n: C.who(r), p: pct(r, c) }; }).filter(function (x) { return x.p != null; });
      var a = pts.map(function (x) { return x.p; }), seen = [];
      s += rect(cx - 24, Y(quant(a, .75)), 48, Math.max(2, Y(quant(a, .25)) - Y(quant(a, .75))), 'rgba(255,255,255,.16)');
      pts.forEach(function (x) {
        var y = Y(x.p), k = seen.filter(function (q) { return Math.abs(q - y) < 9; }).length;
        seen.push(y);
        s += dot(cx + (k ? (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9 : 0), y, 4.5, heat(x.p), x.n + ': ' + f(x.p, 0) + '%');
      });
      s += line(cx - 27, Y(quant(a, .5)), cx + 27, Y(quant(a, .5)), '#fff', ' stroke-width="2"') + txt(cx, 270, short(c.label)) + txt(cx, 287, 'middle ' + f(quant(a, .5), 0) + '%');
    });
    return svg(W, H, s, 'Every student against the class', narrow() ? null : 640);
  }
  function heatmap(list, rows, key) {
    var order = rows.slice().sort(function (a, b) { var x = pct(a, key), y = pct(b, key); return (y == null ? -1 : y) - (x == null ? -1 : x); });
    var cw = narrow() ? 90 : Math.max(90, Math.floor(940 / list.length)), rh = 26, L = 150, W = L + list.length * cw + 6, H = 30 + order.length * rh + 4, s = '';
    list.forEach(function (c, i) { s += txt(L + i * cw + cw / 2, 18, short(c.label)); });
    order.forEach(function (r, j) {
      var y = 30 + j * rh, n = C.who(r);
      s += txt(L - 8, y + 17, n.length > 22 ? n.slice(0, 21) + '…' : n, 'end');
      list.forEach(function (c, i) {
        var p = pct(r, c), x = L + i * cw, what = p == null ? (excused(r, c) ? 'excused' : 'not graded') : f(p, 0) + '%';
        s += rect(x + 2, y + 2, cw - 4, rh - 4, p == null ? 'rgba(255,255,255,.08)' : heat(p), n + ', ' + c.label + ': ' + what) + txt(x + cw / 2, y + 17, p == null ? (excused(r, c) ? 'EX' : '–') : f(p, 0));
      });
    });
    return scroll(svg(W, H, s, 'Heat map of students by item', narrow() || list.length > 10 ? null : 640), '60vh');
  }
  function corrBars(ex, work, rows) {
    var list = work.map(function (c) { var r = corr(rows.map(function (s) { return pct(s, ex); }), rows.map(function (s) { return pct(s, c); })); return { c: c, r: r.r, n: r.n }; })
      .filter(function (x) { return isNum(x.r); }).sort(function (a, b) { return Math.abs(b.r) - Math.abs(a.r); });
    if (!list.length) return { html: '<p>Not enough overlapping scores yet (3 students with both).</p>', best: null };
    var W = 520, H = list.length * 30 + 34, mid = 310, half = 170, s = line(mid, 4, mid, H - 28, 'rgba(255,255,255,.4)');
    list.forEach(function (x, i) {
      var y = 8 + i * 30, w = Math.abs(x.r) * half;
      s += txt(mid - half - 6, y + 15, short(x.c.label), 'end') + rect(x.r >= 0 ? mid : mid - w, y, Math.max(2, w), 21, x.r >= 0 ? '#2f9e5a' : '#b83227', x.c.label + ': r = ' + f(x.r, 2) + ', n = ' + x.n, Math.abs(x.r) < .4 ? ' opacity=".5"' : '') +
        txt(x.r >= 0 ? mid + w + 6 : mid - w - 6, y + 15, f(x.r, 2), x.r >= 0 ? 'start' : 'end');
    });
    s += txt(mid, H - 8, '0 = no link · 1 = rise together · faded = weak (under 0.4)');
    return { html: svg(W, H, s, 'Correlation with ' + ex.label), best: list.filter(function (x) { return x.n >= 8; })[0] };
  }
  function attention(ex, scored, rows) {
    var P = passLine(), out = [];
    rows.forEach(function (r) {
      var why = [], e = pct(r, ex);
      if (e != null && e < P) why.push(ex.label + ' ' + f(e, 0) + '%');
      scored.forEach(function (c) {
        if (c.key === ex.key || c.key === 'lab') return;
        var p = pct(r, c); if (p == null) return;
        if (p === 0) why.push('0 on ' + c.label); else if (p < P) why.push(c.label + ' ' + f(p, 0) + '%');
      });
      if (why.length) out.push({ r: r, why: why, k: why.length + (e != null && e < P ? 2 : 0) });
    });
    out.sort(function (a, b) { return b.k - a.k; });
    if (!out.length) return '<p>No one is below ' + num(P) + '% in anything.</p>';
    return '<ul class="tight">' + out.map(function (o) { return '<li><button type="button" class="name" data-g="student" data-v="' + esc(o.r.email) + '">' + esc(C.who(o.r)) + '</button> ' + esc(o.why.slice(0, 4).join(' · ')) + (o.why.length > 4 ? ' · and ' + (o.why.length - 4) + ' more' : '') + '</li>'; }).join('') + '</ul><p class="soft">Below the pass line, or a zero (often missing work, not low skill). Excused and ungraded work is never flagged.</p>';
  }
  function insights() {
    var rows = inAnalysis(), all = cols();
    var has = function (c) { return rows.some(function (s) { return pct(s, c) != null; }); };
    var measures = all.filter(function (c) { return (c.key === 'lab' || c.kind === 'exam') && has(c); });
    var h = controls();
    if (!measures.length) return h + card('What the numbers say', '<p>There are no scores in the analysis yet. The summary and charts appear with the first score.</p>');
    var ex = measures.filter(function (c) { return c.key === U.exam; })[0] || measures[0], P = passLine();
    var pairs = rows.map(function (s) { return { n: C.who(s), p: pct(s, ex) }; }).filter(function (x) { return x.p != null; }), a = pairs.map(function (x) { return x.p; });
    var n = a.length, m = mean(a), md = quant(a, .5), q1 = quant(a, .25), q3 = quant(a, .75);
    var below = pairs.filter(function (x) { return x.p < P; }).sort(function (x, y) { return x.p - y.p; });
    var exc = rows.filter(function (s) { return excused(s, ex); }).length, none = rows.length - n - exc;
    var tile = function (t, big, sub) { return '<div><small>' + esc(t) + '</small><b>' + big + '</b><small>' + esc(sub) + '</small></div>'; };
    var scored = all.filter(function (c) { return c.kind !== 'extra' && c.kind !== 'calc' && has(c); });
    var groups = grouped().filter(has), wide = U.every ? scored : groups;
    var work = groups.filter(function (c) { return c.kind === 'group'; });
    var cb = corrBars(ex, U.every ? scored.filter(function (c) { return c.kind === 'work' || c.kind === 'quiz'; }) : work, rows);
    var story = ['<b>' + plural(n, 'student') + '</b> with ' + (ex.key === 'lab' ? 'a lab grade' : esc(ex.label)) + (exc ? ' (' + exc + ' excused)' : '') + (none ? ' (' + none + ' not graded)' : '') + '. The class average is <b>' + f(m) + '%</b> and the middle score ' + f(md) + '%. Half the class is between ' + f(q1, 0) + '% and ' + f(q3, 0) + '%.'];
    if (Math.abs(m - md) >= 2) story.push(m < md ? 'The average is below the middle score: a few low scores pull it down.' : 'The average is above the middle score: a few high scores lift it.');
    story.push(below.length ? '<b>' + below.length + '</b> below ' + num(P) + '%: ' + below.map(function (x) { return esc(x.n) + ' (' + f(x.p, 0) + '%)'; }).join(', ') + '.' : 'Everyone is at or above ' + num(P) + '%.');
    scored.forEach(function (c) {
      var z = rows.filter(function (s) { return pct(s, c) === 0; });
      if (c.key !== 'lab' && z.length) story.push('<b>' + esc(c.label) + ':</b> a zero for ' + z.map(function (s) { return esc(C.who(s)); }).join(', ') + '. Check for missing work.');
    });
    if (cb.best) story.push('<b>' + esc(cb.best.c.label) + '</b> tracks ' + esc(ex.label) + ' most closely (r = ' + f(cb.best.r, 2) + ', ' + cb.best.n + ' students). With a small class this is a hint, not proof.' + (ex.key === 'lab' ? ' The lab percent includes that item, so part of the link is built in.' : ''));
    var left = C.students().filter(statusOf);
    if (left.length) story.push('Left out of every figure: ' + left.map(function (s) { return esc(C.who(s) + ' (' + STATUS[statusOf(s)].toLowerCase() + ')'); }).join(', ') + '.');
    var pick = '<div class="tools pickx" style="margin:0 0 6px">' + all.filter(function (c) { return c.key === 'lab' || c.kind === 'exam'; }).map(function (c) {
      var on = c.key === ex.key;
      return '<button type="button" data-g="exam" data-v="' + c.key + '" aria-pressed="' + on + '"' + (on ? '' : ' class="plain"') + (measures.some(function (m) { return m.key === c.key; }) ? '' : ' disabled title="No scores yet"') + '>' + esc(c.label) + '</button>';
    }).join('') + '</div>';
    h += '<div class="card">' + pick + '<div class="tiles">' + tile('Average', f(m) + '%', 'middle ' + f(md) + '%') + tile('Spread (std dev)', isNum(sd(a)) ? f(sd(a)) : '–', 'middle half ' + f(q1, 0) + '–' + f(q3, 0) + '%') +
      tile('Range', f(Math.min.apply(null, a), 0) + '–' + f(Math.max.apply(null, a), 0) + '%', plural(n, 'student')) + tile('At or above ' + num(P) + '%', f((n - below.length) / n * 100, 0) + '%', (n - below.length) + ' of ' + n) + '</div>' +
      '<h2>What the numbers say</h2>' + story.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>';
    var every = '<div class="tools" style="margin:0 0 6px">' + btn('every', U.every ? 'Show groups' : 'Show every item', null, 'plain') + '</div>';
    h += card('Grade distribution: ' + esc(ex.label), bandChart(ex, rows)) + card('Every student against the class', every + stripChart(wide, rows) + '<p class="soft">Each dot is a student (point at it for the name). White line = middle score, box = middle half, gold line = pass line. Slide sideways for more columns.</p>');
    h += card('Heat map', heatmap(wide, rows, ex) + '<p class="soft">Best ' + esc(ex.label) + ' on top. Green is ' + num(good()) + '% or more, amber is passing, red is below the pass line. Slide sideways for more columns.</p>');
    h += '<div class="side">' + card('What goes with ' + esc(ex.label) + '?', cb.html + (ex.key === 'lab' ? '<p class="soft">The lab percent includes these items, so part of each link is built in. Pick an exam above for a cleaner comparison.</p>' : '')) + card('Who may need a conversation', attention(ex, scored, rows)) + '</div>';
    return h;
  }

  /* ---- Statistics ---- */
  function picked(name) {
    if (U[name]) return cols().filter(function (c) { return U[name].indexOf(c.key) >= 0; });
    var some = cols().filter(function (c) { return C.students().some(function (s) { return val(s, c) != null; }); });
    return some.length ? some : cols().slice(0, 1);
  }
  function checks(name) {
    var on = picked(name).map(function (c) { return c.key; });
    return '<div class="checks">' + cols().map(function (c) { return '<label><input type="checkbox" data-pick="' + name + '" value="' + c.key + '"' + (on.indexOf(c.key) >= 0 ? ' checked' : '') + '> ' + esc(c.label) + '</label>'; }).join('') + '</div>';
  }
  function statistics() {
    var rows = inAnalysis(), list = picked('stat'), P = passLine();
    var head = ['Column', 'N', 'Excused', 'Blank', 'Average', 'Middle', 'Std dev', 'CV %', 'Min', 'Q1', 'Q3', 'Max', 'IQR', 'Range', 'Sum', 'At or above ' + num(P) + '%'];
    var body = list.map(function (c) {
      var a = rows.map(function (s) { return show(s, c); }).filter(isNum), ex = rows.filter(function (s) { return excused(s, c); }).length;
      if (!a.length) return tr([esc(c.label), 0, ex, rows.length - ex].concat(head.slice(4).map(function () { return '–'; })));
      var m = mean(a), s = sd(a), p = c.max ? rows.map(function (x) { return pct(x, c); }).filter(isNum) : a;
      return tr([esc(c.label), a.length, ex, rows.length - a.length - ex, f(m, 2), f(quant(a, .5), 2), f(s, 2), f(s / m * 100), f(Math.min.apply(null, a)), f(quant(a, .25)), f(quant(a, .75)), f(Math.max.apply(null, a)), f(quant(a, .75) - quant(a, .25)), f(Math.max.apply(null, a) - Math.min.apply(null, a)), f(a.reduce(function (x, y) { return x + y; }, 0)), f(p.filter(function (v) { return v >= P; }).length / p.length * 100, 0) + '%']);
    }).join('');
    var h = controls() + card('Columns', checks('stat')) + card('Statistics', scroll('<table class="grade"><thead>' + tr(head, 'th') + '</thead><tbody>' + body + '</tbody></table>') + '<p class="soft">Std dev is the sample version (n − 1). Quartiles use linear interpolation. Extra credit counts its own points.</p>');
    var w = list.filter(function (c) { return rows.filter(function (s) { return show(s, c) != null; }).length >= 3; });
    if (w.length < 2) return h + card('Correlations', '<p>Needs two columns with 3 or more scores.</p>');
    var t = '<table class="grade"><thead>' + tr([''].concat(w.map(function (c) { return esc(c.label); })), 'th') + '</thead><tbody>' + w.map(function (a) {
      return '<tr><td>' + esc(a.label) + '</td>' + w.map(function (b) {
        var r = corr(rows.map(function (x) { return show(x, a); }), rows.map(function (x) { return show(x, b); })).r;
        return '<td style="background:rgba(' + (r >= 0 ? '47,158,90,' : '184,50,39,') + (isNum(r) ? Math.min(1, Math.abs(r)) * .8 : 0) + ')">' + (a === b ? '1' : f(r, 2)) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
    return h + card('Correlations', scroll(t) + '<p class="soft">Only students with both scores are compared. With about 20 students, treat anything under 0.4 as weak.</p>');
  }

  /* ---- Charts ---- */
  function histogram(c, rows) {
    var a = rows.map(function (s) { return show(s, c); }).filter(isNum);
    if (a.length < 2) return '<p>Needs 2 or more scores.</p>';
    var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); if (lo === hi) { lo -= 1; hi += 1; }
    var w = (hi - lo) / U.bins, n = [], i, PW = narrow() ? 300 : 560, W = PW + 40, s = '';
    for (i = 0; i < U.bins; i++) n.push(0);
    a.forEach(function (x) { n[Math.min(U.bins - 1, Math.floor((x - lo) / w))]++; });
    var top = Math.max.apply(null, n), bw = PW / U.bins;
    n.forEach(function (k, i) { var h = 195 * k / top, x = 30 + i * bw; s += rect(x + 1, 240 - h, bw - 2, h, '#FFD100', f(lo + i * w) + ' to ' + f(lo + (i + 1) * w) + ': ' + k) + (k ? txt(x + bw / 2, 234 - h, k) : '') + txt(x + bw / 2, 256, f(lo + i * w, 0)); });
    var mx = 30 + (mean(a) - lo) / (hi - lo) * PW;
    s += line(mx, 20, mx, 240, '#fff', ' stroke-dasharray="4 3"') + txt(mx, 14, 'average') + txt(W / 2, 278, c.label + ' · ' + a.length + ' scores, average ' + f(mean(a)));
    return svg(W, 290, s, 'Histogram of ' + c.label);
  }
  function scatter(cx, cy, rows) {
    var r = corr(rows.map(function (s) { return show(s, cx); }), rows.map(function (s) { return show(s, cy); }));
    if (r.n < 3) return '<p>Needs 3 students with both scores.</p>';
    var xl = Math.min.apply(null, r.px), xh = Math.max.apply(null, r.px), yl = Math.min.apply(null, r.py), yh = Math.max.apply(null, r.py);
    if (xl === xh) { xl--; xh++; } if (yl === yh) { yl--; yh++; }
    var PW = narrow() ? 280 : 530, end = 48 + PW, W = end + 22;
    var sx = function (v) { return 48 + (v - xl) / (xh - xl) * PW; }, sy = function (v) { return 240 - (v - yl) / (yh - yl) * 210; };
    var s = line(48, 240, end, 240, 'rgba(255,255,255,.4)') + line(48, 20, 48, 240, 'rgba(255,255,255,.4)') + txt(48, 256, f(xl)) + txt(end, 256, f(xh)) + txt(42, 244, f(yl), 'end') + txt(42, 34, f(yh), 'end');
    if (isNum(r.slope)) s += line(sx(xl), sy(r.icpt + r.slope * xl), sx(xh), sy(r.icpt + r.slope * xh), '#FFD100', ' stroke-dasharray="5 3"');
    rows.forEach(function (st) { var x = show(st, cx), y = show(st, cy); if (isNum(x) && isNum(y)) s += dot(sx(x), sy(y), 5, '#2f9e5a', C.who(st) + ': ' + f(x) + ', ' + f(y)); });
    s += txt(W / 2, 276, cx.label + ' (across), ' + cy.label + ' (up)') + txt(56, 14, 'r = ' + f(r.r, 2) + ' · R² = ' + f(r.r * r.r, 2) + ' · ' + r.n + ' students · slope ' + f(r.slope, 2), 'start');
    return svg(W, 290, s, 'Scatter plot');
  }
  function boxplots(list, rows) {
    list = list.filter(function (c) { return c.max && rows.filter(function (s) { return pct(s, c) != null; }).length >= 3; });
    if (!list.length) return '<p>Needs a column with 3 or more scores.</p>';
    var W = 90 * list.length + 60, Y = function (v) { return 240 - 222 * Math.max(0, Math.min(110, v)) / 110; }, s = '';
    for (var g = 0; g <= 100; g += 20) s += line(38, Y(g), W - 6, Y(g), 'rgba(255,255,255,.18)') + txt(32, Y(g) + 4, g, 'end');
    list.forEach(function (c, i) {
      var a = rows.map(function (r) { return pct(r, c); }).filter(isNum), cx = 86 + i * 90, q1 = quant(a, .25), q3 = quant(a, .75), k = 1.5 * (q3 - q1);
      var lo = Math.min.apply(null, a.filter(function (v) { return v >= q1 - k; })), hi = Math.max.apply(null, a.filter(function (v) { return v <= q3 + k; }));
      s += line(cx, Y(lo), cx, Y(hi), '#fff') + rect(cx - 20, Y(q3), 40, Math.max(2, Y(q1) - Y(q3)), '#1e7a42', c.label + ': middle ' + f(quant(a, .5)) + '%') + line(cx - 20, Y(quant(a, .5)), cx + 20, Y(quant(a, .5)), '#FFD100', ' stroke-width="3"');
      a.forEach(function (v) { if (v < lo || v > hi) s += dot(cx, Y(v), 3.5, '#b83227', f(v, 0) + '%'); });
      s += txt(cx, 262, short(c.label));
    });
    return svg(W, 272, s, 'Box plots');
  }
  function charts() {
    var rows = inAnalysis(), all = cols(), x = col(U.x), y = col(U.y || (picked('box')[1] || all[1] || all[0]).key);
    var sel = function (k, cur) { return '<select data-gc="' + k + '">' + all.map(function (c) { return opt(c.key, c.label, cur); }).join('') + '</select>'; };
    return controls() + '<div class="side">' +
      card('Histogram', '<div class="tools" style="margin:0"><label>Column ' + sel('x', x.key) + '</label><label>Bars <input class="in pts" data-gc="bins" inputmode="numeric" maxlength="2" value="' + U.bins + '"></label></div>' + histogram(x, rows)) +
      card('Scatter plot', '<div class="tools" style="margin:0"><label>Across ' + sel('x', x.key) + '</label><label>Up ' + sel('y', y.key) + '</label></div>' + scatter(x, y, rows)) + '</div>' +
      card('Box plots (percent)', checks('box') + boxplots(picked('box'), rows) + '<p class="soft">Box = middle half, gold line = middle score, whiskers reach the furthest score within 1.5 × the box height, red dots are outliers. Slide sideways for more columns.</p>');
  }

  /* ---- The grade rules, for what-ifs. The same rules as bios101_grades_totals. Whole cents only. ---- */
  // vals: itemKey -> cents (null or absent = not graded); ex: itemKey -> true when excused
  function totals(vals, ex) {
    var e = 0, p = 0, course = 0, quiz = [], quizzes = 0, qp = 0;
    C.items().forEach(function (i) {
      var v = ex[i.key] ? null : vals[i.key], pts = cents(i.points);
      if (i.kind !== 'extra' && !ex[i.key]) course += pts;
      if (i.kind === 'quiz') { qp = Math.max(qp, pts); if (!ex[i.key]) quizzes++; }
      if (v == null) return;
      e += v;
      if (i.kind !== 'extra') p += pts;
      if (i.kind === 'quiz') quiz.push([v, pts]);
    });
    if (quizzes >= 2) course -= qp;
    if (quiz.length >= 2) { quiz.sort(function (a, b) { return a[0] - b[0]; }); e -= quiz[0][0]; p -= quiz[0][1]; }
    return { e: e, p: p, course: course };
  }
  var reaches = function (t, min) { return t.e * 10000 >= cents(min) * t.p; };
  function letter(t) { if (!t.p) return ''; for (var i = 0; i < D.letters.length; i++) if (reaches(t, D.letters[i].min)) return D.letters[i].letter; return ''; }
  function shown(t) {   // never a rounded percent that belongs to another letter
    if (!t.p) return '–';
    for (var k = 1; k <= 4; k++) {
      var m = Math.pow(10, k), a = 200 * t.e * m + t.p, r = (a - a % (2 * t.p)) / (2 * t.p);
      if (letter({ e: r, p: 100 * m }) === letter(t)) return (r / m).toFixed(k) + '%';
    }
    return (Math.floor(t.e * 1000000 / t.p) / 10000).toFixed(4) + '%';
  }
  function have(s) {
    var v = {}, x = {};
    C.items().forEach(function (i) { var c = s.scores[i.key]; if (c && c.excused) x[i.key] = true; else if (c && c.score != null) v[i.key] = cents(c.score); });
    return { v: v, x: x };
  }
  var usual = function (s) { return s.totals.graded > 0 ? Math.max(0, Math.min(100, Math.round(s.totals.earned / s.totals.graded * 100))) : 85; };
  function groups(s) {   // work still to be earned, as on My Grades
    var h = have(s), blank = C.items().filter(function (i) { return i.kind !== 'extra' && !h.x[i.key] && h.v[i.key] == null; }), out = [];
    [['quiz', 'Quizzes left'], ['work', 'Other work left']].forEach(function (g) { var l = blank.filter(function (i) { return i.kind === g[0]; }); if (l.length) out.push({ id: g[0], label: g[1] + ' (' + l.length + ')', items: l }); });
    blank.forEach(function (i) { if (i.kind === 'exam') out.push({ id: i.key, label: i.label, items: [i] }); });
    return out;
  }
  // The course at the end, with a percent on each group left. all = one percent for every group that is not excused.
  function finish(s, P, all) {
    var h = have(s), v = {}, x = {}, k;
    for (k in h.v) v[k] = h.v[k];
    for (k in h.x) x[k] = true;
    groups(s).forEach(function (g) {
      var st = P.g[g.id] || {};
      g.items.forEach(function (i) { if (st.ex) x[i.key] = true; else v[i.key] = Math.round(i.points * (all == null ? (st.pct == null ? usual(s) : st.pct) : all)); });
    });
    return totals(v, x);
  }
  function need(s, P, target) {   // lowest single percent on all the work left that reaches the target; null = not possible
    for (var p = 0; p <= 1000; p++) { var t = finish(s, P, p / 10); if (t.p && reaches(t, target)) return p / 10; }
    return null;
  }

  /* ---- Students ---- */
  function proj(s) { return U.proj[s.email] || (U.proj[s.email] = { g: {}, target: 90 }); }
  function excuseCard(s) {
    var h = have(s), picks = U.ex[s.email] || (U.ex[s.email] = {}), name = esc(C.who(s));
    var list = C.items().filter(function (i) { return i.kind !== 'extra' && !h.x[i.key]; });
    var on = list.filter(function (i) { return picks[i.key]; });
    var out = '<p>Tick work to compare <b>not excused</b> with <b>excused</b>. Excused work leaves the course completely: it is not a zero and not a score. Nothing here changes the gradebook.</p>' +
      '<div class="checks">' + list.map(function (i) { return '<label><input type="checkbox" data-exc="' + i.key + '"' + (picks[i.key] ? ' checked' : '') + '> ' + esc(i.label) + ' (' + (h.v[i.key] == null ? 'blank' : num(h.v[i.key] / 100)) + ' / ' + num(i.points) + ')</label>'; }).join('') + '</div>';
    if (!on.length) return card('Excuse calculator', out);
    var x = {}, v = {}, k; for (k in h.x) x[k] = true; for (k in h.v) v[k] = h.v[k];
    on.forEach(function (i) { x[i.key] = true; });
    var a = totals(h.v, h.x), b = totals(v, x), P = { g: {} };
    var endA = finish(s, P), saved = s.scores;
    var copy = {}; for (k in saved) copy[k] = saved[k];
    on.forEach(function (i) { copy[i.key] = { score: null, excused: true }; });
    var endB = finish({ scores: copy, totals: s.totals }, P);
    var row = function (t, x, y) { return tr([t, x, y]); };
    var t = '<table class="grade"><thead>' + tr(['', 'Not excused', 'Excused'], 'th') + '</thead><tbody>' +
      row('Lab grade on graded work', shown(a) + ' ' + letter(a), shown(b) + ' ' + letter(b)) +
      row('Points earned of points graded', a.p ? num(a.e / 100) + ' of ' + num(a.p / 100) : '–', b.p ? num(b.e / 100) + ' of ' + num(b.p / 100) : '–') +
      row('Points in the whole course', num(a.course / 100), num(b.course / 100)) +
      row('End of course, at the usual ' + usual(s) + '% on the rest', shown(endA) + ' ' + letter(endA), shown(endB) + ' ' + letter(endB)) +
      row('10 more points earned adds', a.course ? f(1000 / (a.course / 100), 2) + ' percentage points' : '–', b.course ? f(1000 / (b.course / 100), 2) + ' percentage points' : '–') + '</tbody></table>';
    return card('Excuse calculator', out + scroll(t) + '<p class="soft">Being excused is like scoring exactly the usual percentage on that work. A score above ' + name + '’s usual would have helped; one below it would have hurt.</p>');
  }
  function projOut(s) {
    var P = proj(s), left = groups(s), end = finish(s, P);
    var on = left.filter(function (g) { return !(P.g[g.id] || {}).ex; }), nd = on.length ? need(s, P, P.target) : null;
    var text = !on.length ? 'There is no remaining work to earn.' : nd === null ? '<b>' + num(P.target) + '%</b> cannot be reached, even with 100% on all the work left.' : nd === 0 ? '<b>' + num(P.target) + '%</b> is already secured, whatever the rest turns out to be.' : 'To finish with at least <b>' + num(P.target) + '%</b>: an average of <b>' + num(nd) + '%</b> on the work left.';
    return '<p class="big">At the end of the course: <b>' + shown(end) + ' ' + esc(letter(end)) + '</b></p><p>' + (end.p ? num(end.e / 100) + ' of ' + num(end.p / 100) + ' points, lab only, extra credit included.' : '') + '</p><p>' + text + '</p>';
  }
  function projCard(s) {
    var P = proj(s), left = groups(s);
    if (!left.length) return card('Projection', '<p>No work is left to earn.</p>');
    var rows = left.map(function (g) {
      var st = P.g[g.id] || {}, v = st.pct == null ? usual(s) : st.pct, off = st.ex ? ' disabled' : '';
      return '<div class="pj"><b>' + esc(g.label) + '</b><input type="range" min="0" max="100" step="1" value="' + v + '" data-pj="' + g.id + '" aria-label="Expected percent on ' + esc(g.label) + '"' + off + '>' +
        '<span><input class="in pts" inputmode="numeric" maxlength="3" value="' + v + '" data-pj="' + g.id + '" aria-label="Percent on ' + esc(g.label) + '"' + off + '>%</span>' +
        '<label><input type="checkbox" data-pjx="' + g.id + '"' + (st.ex ? ' checked' : '') + '> Excused</label></div>';
    }).join('');
    return card('Projection: what if ' + esc(C.who(s)) + ' scores this on the rest?', '<div class="tools" style="margin:0 0 6px">' + btn('pjset', 'Usual rate (' + usual(s) + '%)', 'usual', 'plain') + [100, 90, 80, 70].map(function (v) { return btn('pjset', v + '%', v, 'plain'); }).join('') +
      '<label>Target <input class="in pts" data-gc="target" inputmode="decimal" maxlength="5" value="' + num(P.target) + '">%</label></div>' + rows + '<div id="pj-out">' + projOut(s) + '</div><p class="soft">A what-if. Nothing here changes the gradebook.</p>');
  }
  function students() {
    var rows = inAnalysis(), c = col(U.rank), a = rows.map(function (s) { return show(s, c); }).filter(isNum), m = a.length ? mean(a) : NaN, s = sd(a);
    var ranked = rows.filter(function (r) { return show(r, c) != null; }).sort(function (x, y) { return show(y, c) - show(x, c); });
    var all = C.students(), stu = all.filter(function (x) { return x.email === U.stu; })[0];
    var h = '<div class="card"><div class="tools" style="margin:0"><label>Student <select data-gc="stu">' + opt('', 'choose…', U.stu) + all.map(function (x) { return opt(x.email, C.who(x) + (statusOf(x) ? ' (' + STATUS[statusOf(x)].toLowerCase() + ')' : ''), U.stu); }).join('') + '</select></label>' +
      '<label>Rank by <select data-gc="rank">' + cols().map(function (x) { return opt(x.key, x.label, c.key); }).join('') + '</select></label></div></div>';
    if (stu) {
      var st = statusOf(stu), t = stu.totals;
      var head = '<p><b>' + (t.percent == null ? 'No scores yet' : esc(t.percent) + '% ' + esc(t.letter)) + '</b>' + (t.percent == null ? '' : ' lab grade, ' + num(t.earned) + ' of ' + num(t.graded) + ' points' + (t.extra ? ', plus ' + num(t.extra) + ' extra' : '')) + '.</p>' +
        '<div class="tools" style="margin:0"><a class="goto" target="_blank" rel="noopener" href="/101Labs/student/my-grades.html#as=' + encodeURIComponent(stu.email) + '">View as student</a><button type="button" class="plain" data-open="s:' + esc(stu.email) + '">Enter scores</button>' +
        (D.can_edit && T ? '<label>Status <select data-status="' + esc(stu.email) + '">' + opt('', 'active', st) + Object.keys(STATUS).map(function (k) { return opt(k, STATUS[k], st); }).join('') + '</select></label>' : '') + '</div>';
      var cmp = cols().map(function (x) {
        var v = show(stu, x), vals = rows.map(function (r) { return show(r, x); }).filter(isNum), mm = vals.length ? mean(vals) : NaN, ss = sd(vals);
        return tr([esc(x.label), v == null ? (excused(stu, x) ? 'EX' : '–') : f(v), f(mm), v == null || !isNum(mm) ? '–' : (v - mm >= 0 ? '+' : '') + f(v - mm), v == null || !ss ? '–' : f((v - mm) / ss, 2)]);
      }).join('');
      h += '<div class="side">' + card(esc(C.who(stu)), head + scroll('<table class="grade"><thead>' + tr(['Column', 'Score', 'Class average', 'Difference', 'z'], 'th') + '</thead><tbody>' + cmp + '</tbody></table>', '50vh'), 'span') + '</div>' +
        '<div class="side">' + excuseCard(stu) + projCard(stu) + '</div>';
    }
    var body = ranked.map(function (r, i) {
      var v = show(r, c), z = (v - m) / s;
      return tr([i + 1, '<button type="button" data-g="student" data-v="' + esc(r.email) + '">' + esc(C.who(r)) + '</button>', f(v), isNum(z) ? (Math.abs(z) >= 1.5 ? '<b class="flag">' + f(z, 2) + '</b>' : f(z, 2)) : '–', f(a.filter(function (x) { return x < v; }).length / a.length * 100, 0), (v - m >= 0 ? '+' : '') + f(v - m)]);
    }).join('');
    var out = rows.length - ranked.length;
    return h + card('Ranking: ' + esc(c.label), (ranked.length ? scroll('<table class="grade rank"><thead>' + tr(['#', 'Student', 'Score', 'z', 'Percentile', 'vs average'], 'th') + '</thead><tbody>' + body + '</tbody></table>', '50vh') : '<p>No scores in this column yet.</p>') +
      '<p class="soft">z = standard deviations from the class average; bold when 1.5 or more.' + (out ? ' ' + plural(out, 'student') + ' with no score are not ranked.' : '') + '</p>');
  }

  /* ---- Activity: who has saved work ---- */
  var ACT = null, ACTNAMES = null;
  function names() {   // the readable names the site already uses for saved work
    return fetch('/101Labs/shared/bios101-sync.js').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var out = {}, re = /'([A-Za-z0-9_.-]+)':\s*'((?:[^'\\\n]|\\.)*)'/g, m;
      while ((m = re.exec(t))) if (!out[m[1]]) out[m[1]] = m[2].replace(/\\(.)/g, '$1');
      return out;
    }).catch(function () { return {}; });
  }
  function actLabel(k) {
    var t = ACTNAMES && ACTNAMES[k] || k, lab = /^lab(\d+)\./.exec(k) || /\.lab(\d+)$/.exec(k);
    return lab && !/\bLab \d/.test(t) ? 'Lab ' + lab[1] + ': ' + t : t;
  }
  function activity() {
    if (!T) return card('Activity results', OFF);
    if (!ACT) {
      $('view').innerHTML = card('', 'Loading…');
      Promise.all([C.api('bios101_grades_activity'), names()]).then(function (r) { ACT = r[0]; ACTNAMES = r[1]; C.redraw('activity'); })
        .catch(function (e) { C.say(C.why(e), true); });
      return null;
    }
    var by = {}; ACT.forEach(function (x) { (by[x.name] = by[x.name] || {})[x.email] = x.at; });
    var keys = Object.keys(by).sort(function (a, b) { return actLabel(a).localeCompare(actLabel(b), undefined, { numeric: true }); });
    var list = C.students(), cur = by[U.act] ? U.act : '';
    var h = '<div class="card"><div class="tools" style="margin:0"><label>Activity <select data-gc="act">' + opt('', 'All activities together', cur) + keys.map(function (k) { return opt(k, actLabel(k), cur); }).join('') + '</select></label>' + btn('act-reload', 'Reload', null, 'plain') + btn('act-csv', 'Download CSV', null, 'plain') + '<a class="goto" href="/101Labs/account/instructor.html">Where the class is stuck</a></div>' +
      '<p class="soft">“Saved work” means the student’s account holds work from that page. It does not mean the page was finished.</p></div>';
    if (cur) {
      var done = list.filter(function (s) { return by[cur][s.email]; });
      h += card(esc(actLabel(cur)), '<p><b>' + done.length + '</b> with saved work, <b>' + (list.length - done.length) + '</b> with none.</p>' + scroll('<table class="grade"><thead>' + tr(['Student', 'Saved work', 'Last saved'], 'th') + '</thead><tbody>' + list.map(function (s) {
        var at = by[cur][s.email]; return tr([esc(C.who(s)), at ? 'Yes' : 'None', at ? esc(C.day(at)) : '–']);
      }).join('') + '</tbody></table>'));
    } else {
      h += '<div class="side">' + card('Each student', scroll('<table class="grade"><thead>' + tr(['Student', 'Activities with saved work', 'Last saved'], 'th') + '</thead><tbody>' + list.map(function (s) {
        var mine = ACT.filter(function (x) { return x.email === s.email; }), last = mine.map(function (x) { return x.at; }).sort().pop();
        return tr([esc(C.who(s)), mine.length, last ? esc(C.day(last)) : '–']);
      }).join('') + '</tbody></table>'));
      h += card('Each activity', keys.length ? scroll('<table class="grade"><thead>' + tr(['Activity', 'Students'], 'th') + '</thead><tbody>' + keys.map(function (k) { return tr([esc(actLabel(k)), list.filter(function (s) { return by[k][s.email]; }).length]); }).join('') + '</tbody></table>', '50vh') : '<p>No student has saved work yet.</p>') + '</div>';
    }
    return h;
  }
  function actCsv() {
    var list = C.students(), rows = [['Student', 'Email', 'Activity', 'Last saved']];
    ACT.filter(function (x) { return !U.act || x.name === U.act; }).forEach(function (x) {
      var s = list.filter(function (s) { return s.email === x.email; })[0]; if (s) rows.push([s.name, s.email, actLabel(x.name), x.at]);
    });
    C.download(C.csv(rows), 'bios101-activity', 'text/csv;charset=utf-8', 'csv');
  }

  /* ---- Final lab scores ---- */
  function finalRows() {
    var its = C.items();
    var head = ['Student', 'Email', 'Section', 'Status', 'Lab score (%)', 'Lab letter', 'Lab share of the course grade (' + num(D.lab_share) + '%)'].concat(its.filter(function (i) { return i.kind === 'exam'; }).map(function (i) { return i.label; }), ['Points earned', 'Extra', 'Points graded', 'Still blank']);
    var rows = C.students().map(function (s) {
      var st = statusOf(s), t = s.totals;
      if (st) return [s.name, s.email, s.section || '', STATUS[st]];
      var blank = its.filter(function (i) { var c = s.scores[i.key]; return i.kind !== 'extra' && !(c && (c.excused || c.score != null)); }).map(function (i) { return i.label; });
      return [s.name, s.email, s.section || '', '', t.exact == null ? '' : Math.round(t.exact * 100) / 100, t.letter || '', t.exact == null ? '' : Math.round(t.exact * D.lab_share) / 100].concat(
        its.filter(function (i) { return i.kind === 'exam'; }).map(function (i) { var c = s.scores[i.key]; return !c ? '' : c.excused ? 'EX' : Number(c.score); }),
        [t.earned, t.extra, t.graded, blank.join(', ')]);
    });
    return { head: head, rows: rows };
  }
  function stamp() { return D.final_at ? 'FINAL (marked ' + C.day(D.final_at) + ')' : 'DRAFT (scores may still change)'; }
  function noteNow() { return U.note != null ? U.note : T ? T.note : ''; }
  function final() {
    var r = finalRows(), bi = r.head.length - 1, missing = r.rows.filter(function (x) { return x[bi]; });
    var h = '<div class="card"><h2>Final lab scores</h2><p><b>Status: ' + esc(stamp()) + '.</b> ' + (D.can_edit ? 'Mark them final under Items, letters.' : '') + '</p>' +
      (missing.length ? '<p><b>' + plural(missing.length, 'student') + ' still ' + (missing.length === 1 ? 'has' : 'have') + ' a blank score.</b> A blank is left out of the grade, so enter it or excuse it before the scores are final.</p><ul class="tight">' + missing.map(function (x) { return '<li><b>' + esc(x[0]) + ':</b> ' + esc(x[bi]) + '</li>'; }).join('') + '</ul>' : '<p>No score is missing.</p>') +
      '<p style="margin:6px 0 2px"><label for="note">Note for whoever sets the course grade</label></p><textarea id="note" class="in" maxlength="1000" rows="3" style="width:100%"' + (D.can_edit ? '' : ' readonly') + '>' + esc(noteNow()) + '</textarea>' +
      '<div class="tools">' + btn('xlsx', 'Download Excel (.xlsx)') + btn('fcsv', 'Download CSV', null, 'plain') + (D.can_edit && T ? btn('note-save', 'Save the note', null, 'plain') : '') + '</div>' +
      (D.can_edit && !T ? '<p class="soft">The note goes into the download now. Keeping it on the page needs the database step.</p>' : '') + '</div>';
    return h + card('', scroll('<table class="grade"><thead>' + tr(r.head.map(esc), 'th') + '</thead><tbody>' + r.rows.map(function (x) { return tr(r.head.map(function (_, i) { return esc(x[i] == null ? '' : x[i]); })); }).join('') + '</tbody></table>'));
  }
  // A small .xlsx writer: an Excel file is a zip of XML; the parts are stored uncompressed.
  var CRC = null;
  function crc32(b) {
    if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) x = CRC[(x ^ b[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    files.forEach(function (fl) {
      var nm = enc.encode(fl[0]), data = enc.encode(fl[1]), crc = crc32(data), size = data.length;
      var l = new DataView(new ArrayBuffer(30)); l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x800, true); l.setUint16(12, 0x21, true); l.setUint32(14, crc, true); l.setUint32(18, size, true); l.setUint32(22, size, true); l.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(l.buffer), nm, data);
      var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + size;
    });
    var cd = central.reduce(function (s, p) { return s + p.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cd, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  var colName = function (i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  var xml = function (s) { return String(s).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function sheet(rows, widths) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>' +
      widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' +
      rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = colName(ci) + (ri + 1);
          if (v === '' || v == null) return '';
          return typeof v === 'number' ? '<c r="' + ref + '"><v>' + v + '</v></c>' : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
  }
  function xlsx() {
    var r = finalRows(), T0 = 'http://schemas.openxmlformats.org/', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', rel = 'xmlns="' + T0 + 'package/2006/relationships"';
    var note = [['BIOS 101 lab: final lab scores'], ['Status', stamp()], ['Exported', new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' }) + ' (Chicago time)'], [noteNow()]];
    var wt = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    return zip([
      ['[Content_Types].xml', H + '<Types xmlns="' + T0 + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + wt + 'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + wt + 'worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="' + wt + 'worksheet+xml"/></Types>'],
      ['_rels/.rels', H + '<Relationships ' + rel + '><Relationship Id="rId1" Type="' + T0 + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', H + '<workbook xmlns="' + T0 + 'spreadsheetml/2006/main" xmlns:r="' + T0 + 'officeDocument/2006/relationships"><sheets><sheet name="Final lab scores" sheetId="1" r:id="rId1"/><sheet name="Note" sheetId="2" r:id="rId2"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', H + '<Relationships ' + rel + '><Relationship Id="rId1" Type="' + T0 + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + T0 + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', sheet([r.head].concat(r.rows), r.head.map(function (_, i) { return i < 2 ? 30 : 16; }))],
      ['xl/worksheets/sheet2.xml', sheet(note, [18, 90])]
    ]);
  }

  /* ---- Under Items, letters: add, remove, calculated columns ---- */
  var OFF = '<p>This part is not switched on yet: it needs one database step (supabase/bios101-grades-tools.sql).</p>';
  function setupExtra() {
    var h = '<div class="side">';
    if (D.can_edit) {
      h += card('Add or remove an item', T ? '<div class="tools" style="margin:0"><input class="in" data-add="label" maxlength="60" placeholder="Name, such as Quiz 9" aria-label="Name of the new item"><input class="in pts" data-add="points" inputmode="decimal" maxlength="7" placeholder="Points" aria-label="Points of the new item">' +
        '<select data-add="kind" aria-label="Kind of work">' + opt('work', 'Work') + opt('quiz', 'Quiz') + opt('exam', 'Exam') + opt('extra', 'Extra credit') + '</select><select data-add="half" aria-label="Half of the semester">' + opt(1, 'First half') + opt(2, 'Second half') + '</select>' + btn('item-add', 'Add') + '</div>' +
        '<div class="tools"><select data-rm aria-label="Item to remove">' + D.items.map(function (i) { return opt(i.key, i.label + ' (' + num(i.points) + ' pts)'); }).join('') + '</select>' + btn('item-rm', 'Remove', null, 'plain') + '</div><p class="soft">Removing an item removes its scores. Each removed score is written under Changes first.</p>' : OFF);
    }
    var keys = C.items().map(function (i) { return '<code>' + i.key + '</code>'; }).join(' ');
    var list = calcColumns();
    h += card('Calculated columns', (list.length ? '<ul class="tight">' + list.map(function (c, i) { var broken = ''; try { parse(c.formula); } catch (e) { broken = ' <b class="flag">Not working: ' + esc(e.message) + '</b>'; }
      return '<li><b>' + esc(c.label) + '</b> = ' + esc(c.formula) + broken + (i >= (T ? T.columns.length : 0) ? ' <span class="soft">not saved</span> ' : ' ') + (D.can_edit ? btn('cc-rm', 'Remove', i, 'plain') : '') + '</li>'; }).join('') + '</ul>' : '<p>None yet.</p>') +
      (D.can_edit ? '<div class="tools" style="margin:0"><input class="in" data-cc="label" maxlength="40" placeholder="Name, such as Exam average" aria-label="Name of the column"><input class="in" data-cc="formula" maxlength="300" placeholder="avg(exam1/125, exam2/125)*100" aria-label="Formula"><input class="in pts" data-cc="max" inputmode="decimal" maxlength="7" placeholder="Max" aria-label="Maximum, optional">' + btn('cc-add', 'Add column') + '</div>' +
      '<p class="soft">Functions: avg (skips blanks), min, max, round, abs, sqrt. Keys: <code>lab</code> ' + keys + '.' + (T ? '' : ' A column added here lasts until the page is closed.') + '</p>' : ''));
    return h + '</div>';
  }

  /* ---- Actions ---- */
  function act(name, v, t) {
    var q = function (s) { return document.querySelector('#view ' + s); };
    if (name === 'sort') { if (U.sort === v) U.dir = -U.dir; else { U.sort = v; U.dir = v === '_n' ? 1 : -1; } C.draw(); }
    else if (name === 'exam') { U.exam = v; C.draw(); }
    else if (name === 'every') { U.every = !U.every; C.draw(); }
    else if (name === 'edit') { U.edit = !U.edit; C.draw(); }
    else if (name === 'f-add') {
      var op = q('[data-gf=op]').value, value = parseFloat(q('[data-gf=v]').value);
      if (op !== 'blank' && op !== 'has' && !isNum(value)) return C.say('Type a number to filter by.', true);
      U.filters.push({ key: q('[data-gf=col]').value, op: op, v: value }); C.say(''); C.draw();
    }
    else if (name === 'f-del') { U.filters.splice(+v, 1); C.draw(); }
    else if (name === 'f-clear') { U.filters = []; U.off = {}; C.draw(); }
    else if (name === 'viewcsv') {
      var list = cols();
      C.download(C.csv([['Student', 'Email', 'Section', 'Status'].concat(list.map(function (c) { return c.label; }))].concat(ordered(visible()).map(function (s) {
        return [s.name, s.email, s.section, statusOf(s) ? STATUS[statusOf(s)] : ''].concat(list.map(function (c) { var x = show(s, c); return x == null ? (excused(s, c) ? 'EX' : '') : Math.round(x * 100) / 100; }));
      }))), 'bios101-view', 'text/csv;charset=utf-8', 'csv');
      C.say('The file has names and grades in it. Keep it private.');
    }
    else if (name === 'student') { U.stu = v; C.open('students'); }
    else if (name === 'pjset') { var s = byEmail(U.stu), P = proj(s); groups(s).forEach(function (g) { (P.g[g.id] = P.g[g.id] || {}).pct = v === 'usual' ? usual(s) : +v; }); C.draw(); }
    else if (name === 'act-reload') { ACT = null; C.draw(); }
    else if (name === 'act-csv') actCsv();
    else if (name === 'fcsv') C.download(C.csv([finalRows().head].concat(finalRows().rows)), 'bios101-lab-scores-' + (D.final_at ? 'FINAL' : 'DRAFT'), 'text/csv;charset=utf-8', 'csv');
    else if (name === 'xlsx') C.download(xlsx(), 'bios101-lab-scores-' + (D.final_at ? 'FINAL' : 'DRAFT'), '', 'xlsx');
    else if (name === 'note-save') C.write('bios101_grades_note_set', { p_note: $('note').value }, 'Note saved.', function (r) { C.setTools(r); U.note = null; });
    else if (name === 'item-add') {
      var pts = q('[data-add=points]').value.trim();
      if (!/^\d+(\.\d{1,2})?$/.test(pts)) return C.say('Type the points as a number.', true);
      C.write('bios101_grades_item_add', { p_label: q('[data-add=label]').value, p_points: Number(pts), p_kind: q('[data-add=kind]').value, p_half: Number(q('[data-add=half]').value) }, 'Item added.', function (r) { C.setData(r); });
    }
    else if (name === 'item-rm') {
      var key = q('[data-rm]').value, item = D.items.filter(function (i) { return i.key === key; })[0];
      var n = D.students.filter(function (s) { return s.scores[key]; }).length;
      if (C.unsaved()) return C.say('Save or undo the scores you typed first.', true);
      if (!confirm('Remove ' + item.label + ' and ' + plural(n, 'score') + ' on it? The scores are kept only in the change history.')) return;
      C.write('bios101_grades_item_remove', { p_key: key, p_scores: n }, item.label + ' removed.', function (r) { C.setData(r); });
    }
    else if (name === 'cc-add') {
      var label = q('[data-cc=label]').value.trim(), formula = q('[data-cc=formula]').value.trim().toLowerCase(), max = parseFloat(q('[data-cc=max]').value);
      if (!label || !formula) return C.say('Give the column a name and a formula.', true);
      try { parse(formula); } catch (e) { return C.say(e.message, true); }
      var c = { label: label, formula: formula, max: max > 0 ? max : null };
      if (T) C.write('bios101_grades_columns_set', { p_columns: T.columns.concat([c]) }, 'Column added.', function (r) { C.setTools(r); });
      else { U.draft.push(c); C.draw(); C.say('Column added. It lasts until the page is closed.'); }
    }
    else if (name === 'cc-rm') {
      var saved = T ? T.columns.length : 0;
      U.filters = []; U.sort = ''; U.stat = null; U.box = null; U.rank = 'lab'; U.x = 'lab'; U.y = '';
      if (+v >= saved) { U.draft.splice(+v - saved, 1); C.draw(); }
      else C.write('bios101_grades_columns_set', { p_columns: T.columns.filter(function (_, i) { return i !== +v; }) }, 'Column removed.', function (r) { C.setTools(r); });
    }
  }
  function byEmail(e) { return C.students().filter(function (s) { return s.email === e; })[0]; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button[data-g]');
    if (t && D) act(t.dataset.g, t.dataset.v, t);
  });
  document.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset;
    if (!D) return;
    if (d.gc) {
      if (d.gc === 'unit') { U.pct = t.value === 'pct'; if (U.filters.length) { U.filters = []; C.say('Units changed, so the filters were cleared.'); } }
      else if (d.gc === 'pass') { var p = parseFloat(t.value); U.pass = isNum(p) ? Math.max(0, Math.min(100, p)) : null; }
      else if (d.gc === 'bins') U.bins = Math.max(3, Math.min(20, parseInt(t.value, 10) || 8));
      else if (d.gc === 'target') return;
      else U[d.gc] = t.value;
      C.draw();
    }
    else if (d.pick) { var on = picked(d.pick).map(function (c) { return c.key; }).filter(function (k) { return k !== t.value; }); if (t.checked) on.push(t.value); U[d.pick] = on; C.draw(); }
    else if (d.inc) { if (t.checked) delete U.off[d.inc]; else U.off[d.inc] = 1; C.draw(); }
    else if (d.exc) { (U.ex[U.stu] = U.ex[U.stu] || {})[d.exc] = t.checked; C.draw(); }
    else if (d.pjx) { var P = proj(byEmail(U.stu)); (P.g[d.pjx] = P.g[d.pjx] || {}).ex = t.checked; C.draw(); }
    else if (d.status) C.write('bios101_grades_status_set', { p_student: d.status, p_status: t.value }, 'Status saved.', function (r) { C.setTools(r); });
  });
  document.addEventListener('input', function (e) {
    var t = e.target, d = t.dataset;
    if (t.id === 'note') { U.note = t.value; return; }
    if (!D || !(d.pj || d.gc === 'target')) return;
    var s = byEmail(U.stu); if (!s) return;
    var P = proj(s), v = Math.max(0, Math.min(100, parseFloat(t.value) || 0));
    if (d.pj) {
      (P.g[d.pj] = P.g[d.pj] || {}).pct = v;
      [].forEach.call(document.querySelectorAll('[data-pj="' + d.pj + '"]'), function (el) { if (el !== t) el.value = v; });
    } else P.target = v;
    $('pj-out').innerHTML = projOut(s);
  });

  var wasNarrow = narrow();   // turning a phone or resizing the window redraws the charts to fit
  addEventListener('resize', function () {
    if (narrow() === wasNarrow) return;
    wasNarrow = narrow();
    if (D && document.querySelector('#view svg.chart')) C.draw();
  });
  var VIEWS = { summary: insights, stats: statistics, charts: charts, students: students, activity: activity, final: final };
  return {
    data: function (d) { D = d; },
    tools: function (t) { T = t; },
    status: function (s) { var k = statusOf(s); return k ? STATUS[k] : ''; },
    scores: scores,
    view: function (tab) { var h = VIEWS[tab](); if (h != null) $('view').innerHTML = h; },
    setupExtra: setupExtra,
    totals: totals, shown: shown, letter: letter, finish: finish, need: need, parse: parse   // for the tests
  };
};

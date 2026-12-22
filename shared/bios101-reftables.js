/* BIOS101 reference tables: a floating "Tables" button that opens the
   Direct Conversion and Indirect Conversion tables in a sheet on top of the
   page, so students never scroll to find them. Same layout as lab manual
   page 1-12: direct = the 1 is on the left, next to a prefix unit;
   indirect = the 1 is on the right, next to the base unit. The Metric Prefixes table
   lives only in the Train Track page's "Conversion Tables" dropdown. */
(function () {
  if (window.__bios101RefTables) return;
  window.__bios101RefTables = true;

  var P = [['kilo', 'k', 3], ['Base', '(m, g, L)', 0], ['deci', 'd', -1], ['centi', 'c', -2],
           ['milli', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9]];

  function sup(n) { return '10<sup>' + n + '</sup>'; }
  var BU = '<span class="bu">(m, g, L)</span>';   // the base unit; a page can show just its own (setBase)
  // The lab manual stars these five prefixes: students commit them to memory.
  var MEMO = { kilo: 1, centi: 1, milli: 1, micro: 1, nano: 1 };
  var ONE = '<span class="one1">1</span>';   // the 1 that stands alone gets a red ring
  function star(p) { return MEMO[p] ? ' ⭐' : ''; }
  function memoCls(p) { return MEMO[p] ? ' memo' : ''; }
  // The actual units for a prefix, e.g. nano -> (nm, ng, nL)
  function ex(p) {
    var s = p === 'Base' ? '' : P.filter(function (q) { return q[0] === p; })[0][1];
    return '<span class="ex" data-sym="' + s + '">(' + s + 'm, ' + s + 'g, ' + s + 'L)</span>';
  }

  var NAME = {}; P.forEach(function (p) { NAME[p[2]] = p[0] === 'Base' ? 'the base unit' : p[0]; });
  // Rows a student can tap in pick mode: 1 (top) = 10^exp (bottom). The Base row is trivial, so it is not tappable.
  function pickAttrs(top, bottom, exp, label, name) {
    if (top === bottom) return '';
    return ' class="pk' + memoCls(name) + '" tabindex="0" role="button" data-top="' + top + '" data-bottom="' + bottom + '" data-exp="' + exp + '" data-label="' + label + '"';
  }
  var directRows = P.map(function (p) {
    var label = '1 ' + p[0] + ' = 10^' + p[2] + ' base unit';
    return '<tr' + pickAttrs(p[2], 0, p[2], label, p[0]) + '><td>' + ONE + ' ' + p[0] + star(p[0]) + ex(p[0]) + '</td><td class="eq">=</td><td>' + sup(p[2]) + ' ' + BU + '</td></tr>';
  }).join('');
  var indirectRows = P.map(function (p) {
    var label = '10^' + (-p[2]) + ' ' + p[0] + ' = 1 base unit';
    return '<tr' + pickAttrs(0, p[2], -p[2], label, p[0]) + '><td>' + sup(-p[2]) + ' ' + p[0] + star(p[0]) + ex(p[0]) + '</td><td class="eq">=</td><td>' + ONE + ' ' + BU + '</td></tr>';
  }).join('');

  function table(head, rows) {
    return '<table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
           '</tr></thead><tbody>' + rows + '</tbody></table>';
  }

  var css = '' +
    '#b101-rt-btn{position:fixed;right:14px;bottom:14px;z-index:9998;background:#016836;color:#fff;border:2px solid #FFD100;' +
    'border-radius:999px;padding:12px 18px;font:700 16px/1 system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;min-height:44px}' +
    '#b101-rt-btn:focus-visible{outline:3px solid #FFD100;outline-offset:2px}' +
    '#b101-rt-back{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:none}' +
    '#b101-rt-back.open{display:block}' +
    '#b101-rt{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow-y:auto;background:#fff;border-radius:16px 16px 0 0;' +
    'padding:14px 16px 24px;max-width:640px;margin:0 auto;font-family:system-ui,sans-serif;color:#2c3e50}' +
    '#b101-rt h2{margin:0;font-size:18px}' +
    '#b101-rt h3{margin:16px 0 4px;font-size:16px;color:#016836}' +
    '#b101-rt p{margin:0 0 6px;font-size:14px;color:#000}' +
    '#b101-rt .top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;position:sticky;top:-14px;background:#fff;padding:8px 0;z-index:2;border-bottom:1px solid #eee}' +
    '#b101-rt .x{background:#eee;border:0;border-radius:8px;padding:10px 16px;font:600 16px system-ui;min-height:44px;cursor:pointer}' +
    '#b101-rt table{border-collapse:collapse;width:auto;min-width:min(100%,300px);max-width:100%;font-size:16px}' +
    '#b101-rt th,#b101-rt td{border:1px solid #cfd8dc;padding:7px 8px;text-align:left;white-space:nowrap}' +
    '#b101-rt td.eq,#b101-rt th:nth-child(2){width:1px;padding-left:6px;padding-right:6px;text-align:center}' +
    '@media (max-width:400px){#b101-rt{padding-left:8px;padding-right:8px}#b101-rt table{font-size:15px}#b101-rt th,#b101-rt td{padding-left:5px;padding-right:5px}#b101-rt .ex,#b101-rt .bu{font-size:12px}}' +
    '#b101-rt th{background:#016836;color:#fff}' +
    '#b101-rt tr:nth-child(even) td{background:#f4f7f5}' +
    '#b101-rt tr.memo td{background:#fff8dc;font-weight:600}' +
    '#b101-rt sup{font-size:12px}' +
    '#b101-rt .one1{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border:2px solid #c62828;border-radius:50%;background:#fff;color:#c62828;font-weight:800;line-height:1}' +
    '#b101-rt .ex{margin-left:5px;font-size:13px;font-weight:400;color:#000}' +
    '#b101-rt-hint{display:none;flex-basis:100%;margin:6px 0 0;padding:8px 10px;background:#fbfcfd;border:1px solid #d5dbe0;border-radius:8px;font-size:15px;color:#2c3e50}' +
    // mini train track: the conversion the student is filling in (yellow = top track, purple = bottom track)
    '#b101-rt .mt{display:inline-grid;margin:6px 0 4px;font-size:18px;font-weight:600}' +
    '#b101-rt .mt span{padding:2px 14px;min-width:70px;text-align:center}' +
    '#b101-rt .mt .t{background:#fff6cc;border-bottom:3px solid #2c3e50}' +
    '#b101-rt .mt .b{background:#f3e8f8}' +
    '#b101-rt .mt .gap{color:#c0392b}' +
    '#b101-rt.pick #b101-rt-hint{display:block}' +
    '#b101-rt.pick tr.pk{cursor:pointer}' +
    '#b101-rt.pick tr.pk td{padding:12px 8px}' +
    '#b101-rt.pick tr.pk:hover td,#b101-rt.pick tr.pk:focus td{background:#fff3b0}' +
    '#b101-rt.pick tr.pk:focus{outline:3px solid #016836;outline-offset:-3px}' +
    '#b101-rt.pick tr.pk:active td{background:#ffe680}';

  function build() {
    var st = document.createElement('style');
    // purple on the Pre-Lab metric pages; the In-Lab pages that share these tables stay green
    st.textContent = /\/during_lab\//.test(location.pathname) ? css : css.replace(/#016836/g, '#4B2E83');
    document.head.appendChild(st);

    var btn = document.createElement('button');
    btn.id = 'b101-rt-btn';
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.textContent = '📋 Tables';

    var back = document.createElement('div');
    back.id = 'b101-rt-back';
    back.innerHTML =
      '<div id="b101-rt" role="dialog" aria-modal="true" aria-label="Metric reference tables">' +
      '<div class="top"><h2>Metric reference tables</h2><button type="button" class="x" id="b101-rt-x">Close</button>' +
      '<div id="b101-rt-hint" role="status"></div></div>' +
      '<h3>Direct Conversion Table</h3><p>The 1 is on the <b>left</b>, next to a prefix unit.<br>⭐ = memorize</p>' +
      table(['Prefix', '=', 'Equivalent'], directRows) +
      '<h3>Indirect Conversion Table</h3><p>The 1 is on the <b>right</b>, next to the base unit.</p>' +
      table(['Equivalent', '=', 'Base'], indirectRows) +
      '</div>';

    if (!window.BIOS101_NO_TABLES_BUTTON) document.body.appendChild(btn);   // pages can opt out of the floating button
    document.body.appendChild(back);

    var sheet = document.getElementById('b101-rt');
    var picking = null;   // callback while the sheet is in pick mode
    var returnTo = null;
    function open() { back.classList.add('open'); document.getElementById('b101-rt-x').focus(); }
    function close() {
      back.classList.remove('open'); sheet.classList.remove('pick'); picking = null;
      (returnTo || btn).focus(); returnTo = null;
    }
    // Pick mode: tapping a conversion row calls onPick(row) and closes the sheet.
    // opts: { hint: 'text' or hintHTML: 'markup', returnFocusTo: element, onPick: function (row) }
    window.BIOS101RefTables = {
      // A page with a current problem can show just its unit, e.g. setBase('L') -> (kL)
      setBase: function (b) {
        [].forEach.call(sheet.querySelectorAll('.ex[data-sym]'), function (e) { e.textContent = '(' + e.dataset.sym + b + ')'; });
        [].forEach.call(sheet.querySelectorAll('.bu'), function (e) { e.textContent = b; });
      },
      pick: function (opts) {
        picking = opts.onPick; returnTo = opts.returnFocusTo || null;
        var hintEl = document.getElementById('b101-rt-hint');
        if (opts.hintHTML) hintEl.innerHTML = opts.hintHTML;   // page-built markup; the page escapes anything a student typed
        else hintEl.textContent = opts.hint || 'Tap the row that matches this conversion.';
        sheet.classList.add('pick'); sheet.scrollTop = 0;
        back.classList.add('open'); document.getElementById('b101-rt-x').focus();
      }
    };
    function chosen(tr) {
      if (!picking || !tr || !tr.classList.contains('pk')) return;
      var cb = picking, top = +tr.dataset.top, bottom = +tr.dataset.bottom;
      var row = { top: top, bottom: bottom, exp: +tr.dataset.exp, label: tr.dataset.label, topName: NAME[top], bottomName: NAME[bottom] };
      close(); cb(row);
    }
    sheet.addEventListener('click', function (e) { chosen(e.target.closest && e.target.closest('tr.pk')); });
    sheet.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pk')) { e.preventDefault(); chosen(e.target); }
    });
    btn.addEventListener('click', open);
    document.getElementById('b101-rt-x').addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && back.classList.contains('open')) close();
    });
  }

  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();

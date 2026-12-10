/* BIOS101 reference tables: a floating "Tables" button that opens the
   Metric Prefixes, Direct Conversion and Inverse Conversion tables in a
   sheet on top of the page, so students never scroll to find them. */
(function () {
  if (window.__bios101RefTables) return;
  window.__bios101RefTables = true;

  var P = [['kilo', 'k', 3], ['Base', '(m, g, L)', 0], ['deci', 'd', -1], ['centi', 'c', -2],
           ['milli', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9]];

  function sup(n) { return '10<sup>' + n + '</sup>'; }

  var prefixRows = P.map(function (p) {
    return '<tr><td>' + p[0] + '</td><td>' + p[1] + '</td><td>' + sup(p[2]) + '</td></tr>';
  }).join('');
  var directRows = P.map(function (p) {
    return '<tr><td>1 ' + p[0] + '</td><td>=</td><td>' + sup(p[2]) + ' (m, g, L)</td></tr>';
  }).join('');
  var inverseRows = P.map(function (p) {
    return '<tr><td>1 (m, g, L)</td><td>=</td><td>' + sup(-p[2]) + ' ' + p[0] + '</td></tr>';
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
    '#b101-rt p{margin:0 0 6px;font-size:14px;color:#555}' +
    '#b101-rt .top{display:flex;justify-content:space-between;align-items:center;position:sticky;top:-14px;background:#fff;padding:8px 0}' +
    '#b101-rt .x{background:#eee;border:0;border-radius:8px;padding:10px 16px;font:600 16px system-ui;min-height:44px;cursor:pointer}' +
    '#b101-rt table{border-collapse:collapse;width:100%;font-size:16px}' +
    '#b101-rt th,#b101-rt td{border:1px solid #cfd8dc;padding:7px 8px;text-align:left}' +
    '#b101-rt th{background:#016836;color:#fff}' +
    '#b101-rt tr:nth-child(even) td{background:#f4f7f5}' +
    '#b101-rt sup{font-size:12px}';

  function build() {
    var st = document.createElement('style');
    st.textContent = css;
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
      '<div class="top"><h2>Metric reference tables</h2><button type="button" class="x" id="b101-rt-x">Close</button></div>' +
      '<h3>Metric Prefixes</h3>' + table(['Prefix', 'Symbol', '10<sup>x</sup>'], prefixRows) +
      '<h3>Direct Conversion Table</h3><p>Each prefix in terms of the base unit (m, g, L).</p>' +
      table(['Prefix', 'Operator', 'Equivalent'], directRows) +
      '<h3>Inverse Conversion Table</h3><p>The base unit in terms of each prefix.</p>' +
      table(['Base', 'Operator', 'Equivalent'], inverseRows) +
      '</div>';

    document.body.appendChild(btn);
    document.body.appendChild(back);

    function open() { back.classList.add('open'); document.getElementById('b101-rt-x').focus(); }
    function close() { back.classList.remove('open'); btn.focus(); }
    btn.addEventListener('click', open);
    document.getElementById('b101-rt-x').addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && back.classList.contains('open')) close();
    });
  }

  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();

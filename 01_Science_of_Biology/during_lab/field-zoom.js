// "Picture 5, 2 and 0.5 mm": an everyday object at true scale in the field of view. FieldZoom(box). Pictures: objects/*.webp (.claude-tools/cells/objects.html).
(function () {
  'use strict';
  var OBJ = [   // mm = measured left to right; h = height in mm of the picture
    { id: 'sesame', name: 'Sesame seed', it: 'sesame seed', mm: 3, h: 1.92 },
    { id: 'rice', name: 'Grain of rice', it: 'grain of rice', mm: 6, h: 1.933 },
    { id: 'eraser', name: 'Pencil eraser', it: 'pencil eraser', mm: 6.5, h: 6.5, top: 1 },
    { id: 'nickel', name: 'Edge of a nickel', it: 'edge of a nickel', mm: 2, h: 8 },
    { id: 'lead', name: 'Thin pencil lead', it: 'thin pencil lead', mm: 0.5, h: 3, tall: 2 }
  ];
  var LENS = [{ x: 4, fd: 5, c: '#d32f2f' }, { x: 10, fd: 2, c: '#f2c200' }, { x: 40, fd: 0.5, c: '#1565c0' }];
  var NS = 'http://www.w3.org/2000/svg', CX = 210, CY = 160, R = 148;
  window.FieldZoom = function (box) {
    var o = OBJ[0], l = LENS[0], fd = l.fd, slide = 0, seen = {}, raf = 0, calm = matchMedia('(prefers-reduced-motion: reduce)');
    box.classList.add('fz');
    box.innerHTML = '<div class="fz-do"><p><b>1.</b> Pick an object.</p><div class="fz-row">' + OBJ.map(function (b) { return '<button type="button" data-o="' + b.id + '">' + b.name + '</button>'; }).join('') +
      '</div><p><b>2.</b> Change the lens. Watch the object.</p><div class="fz-row">' + LENS.map(function (b) { return '<button type="button" class="l' + b.x + '" data-l="' + b.x + '">' + b.x + 'x</button>'; }).join('') +
      '</div><p class="fz-say" role="status"></p><p class="fz-end" hidden><b>Higher power, smaller field:</b> 5, 2, 0.5 mm.</p></div>' +
      '<svg viewBox="0 0 420 372" role="img" aria-label="Field of view with an everyday object at true scale"><defs><radialGradient id="fzLight"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#f1f4ee"/><stop offset="1" stop-color="#cfd8cc"/></radialGradient>' +
      '<clipPath id="fzPanel"><rect width="420" height="372" rx="10"/></clipPath><mask id="fzMask"><rect width="420" height="372" fill="#fff"/><circle cx="210" cy="160" r="148" fill="#000"/></mask></defs>' +
      '<g clip-path="url(#fzPanel)"><rect width="420" height="372" fill="#12332a"/><circle cx="210" cy="160" r="148" fill="url(#fzLight)"/><g data-k="obj"><image preserveAspectRatio="none"/></g><g data-k="rings"></g>' +
      '<rect width="420" height="372" fill="#12332a" opacity=".8" mask="url(#fzMask)"/><circle data-k="edge" cx="210" cy="160" r="149" fill="none" stroke-width="7"/>' +
      '<path d="M62 160V322M358 160V322" stroke="#fff" stroke-dasharray="4 4"/><g data-k="rule"></g><text data-k="fd" x="210" y="361" text-anchor="middle" font-size="18" font-weight="700" fill="#fff"></text></g></svg>';
    var q = function (k) { return box.querySelector('[data-k="' + k + '"]'); }, img = box.querySelector('image'), rings = q('rings'), rule = q('rule');
    function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
    function put() { var h = o.tall ? o.h * o.tall : o.h; img.setAttribute('href', 'objects/' + o.id + '.webp'); img.setAttribute('x', -o.mm / 2); img.setAttribute('y', o.top ? -2.3 : -h / 2); img.setAttribute('width', o.mm); img.setAttribute('height', h); }
    function draw() {
      var k = 2 * R / fd, i;                                    // pixels for 1 mm
      q('obj').setAttribute('transform', 'translate(' + (CX + slide) + ' ' + CY + ') scale(' + k + ')');
      rings.innerHTML = ''; rule.innerHTML = '';
      LENS.forEach(function (b) {                               // the fields of the stronger lenses, waiting inside this one
        var r = b.fd / 2 * k; if (r > R - 4) return;
        el('circle', { cx: CX, cy: CY, r: r, fill: 'none', stroke: '#000', 'stroke-width': 5 }, rings); el('circle', { cx: CX, cy: CY, r: r, fill: 'none', stroke: b.c, 'stroke-width': 3 }, rings);
        el('text', { x: CX, y: CY - r - 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, rings).textContent = b.x + 'x';
      });
      el('rect', { x: CX - R, y: 306, width: 2 * R, height: 34, fill: '#fff6d8' }, rule);
      var tenth = 0.1 * k >= 5; for (i = 0; i <= fd * 10 + .01; i++) if (i % 10 === 0 || tenth) el('line', { x1: CX - R + i / 10 * k, x2: CX - R + i / 10 * k, y1: 306, y2: i % 10 ? i % 5 ? 315 : 320 : 326, stroke: '#000', 'stroke-width': i % 10 ? 1.2 : 2.4 }, rule);
      for (i = 0; i <= fd + .01; i++) if (i * k < 2 * R - 40 || !i) el('text', { x: CX - R + i * k + (i ? 5 : 4), y: 337, 'font-size': 14, 'font-weight': 700 }, rule).textContent = i;
      if (fd === l.fd) el('text', { x: CX + R - 4, y: 337, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700 }, rule).textContent = fd;
    }
    function words() {
      var r = o.mm / l.fd, t = 'The ' + o.it + ' is about <b>' + o.mm + ' mm</b> wide. The ' + l.x + 'x field is <b>' + l.fd + ' mm</b>. ';
      t = t.replace(/(seed|rice) is about (<b>.*?<\/b>) wide/, '$1 is about $2 long');
      box.querySelector('.fz-say').innerHTML = t + (r === 1 ? '<b>It fills the field from edge to edge.</b>' : r < 1 ? 'All of it fits.' : r < 2 ? 'It is too big. It runs off both sides.' : 'You see only a small patch of it.');
      box.querySelectorAll('[data-o]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.o === o.id); });
      box.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.l === l.x); });
      q('edge').setAttribute('stroke', l.c); q('fd').textContent = l.x + 'x field: ' + l.fd + ' mm across';
      seen[l.x] = 1; if (seen[4] && seen[10] && seen[40]) box.querySelector('.fz-end').hidden = false;
    }
    function play(to, from) {                                   // zoom to the new field, or slide the new object in
      cancelAnimationFrame(raf); var a = Math.log(fd), b = Math.log(to), t0 = 0, ms = from ? 550 : 1000;
      if (calm.matches) { fd = to; slide = 0; return draw(); }
      raf = requestAnimationFrame(function f(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
        fd = u < 1 ? Math.exp(a + (b - a) * e) : to; slide = (from || 0) * (1 - e); draw(); if (u < 1) raf = requestAnimationFrame(f);
      });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.o && b.dataset.o !== o.id) { o = OBJ.find(function (x) { return x.id === b.dataset.o; }); put(); words(); play(l.fd, -420); }
      if (b.dataset.l && +b.dataset.l !== l.x) { l = LENS.find(function (x) { return x.x === +b.dataset.l; }); words(); play(l.fd); }
    });
    put(); words(); draw();
    return { state: function () { return { obj: o.id, lens: l.x, fd: fd, slide: slide, px: img.getBoundingClientRect().width }; } };
  };
})();

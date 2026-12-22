/* Lab 4 (Stephen 12/22: no white space). The step on screen grows its text until it fills the window, then the card stretches to the bottom. */
(function () {
  'use strict';
  var box = document.querySelector('[data-steps]'), STEP = box ? box.getAttribute('data-steps') : 'section.st-card, .cards > .card', timer;
  function current() {
    var all = document.querySelectorAll(STEP);
    for (var i = 0; i < all.length; i++) if (all[i].getClientRects().length) return all[i];
  }
  function bottom() {
    var b = 0;
    Array.prototype.forEach.call(document.body.querySelectorAll('.hs-nav, footer, .st-pager, ' + STEP), function (e) {
      if (e.getClientRects().length) b = Math.max(b, e.getBoundingClientRect().bottom + window.scrollY);
    });
    return b;
  }
  function clear(c) { c.style.zoom = ''; c.style.paddingTop = ''; c.style.paddingBottom = ''; }
  function fit() {
    Array.prototype.forEach.call(document.querySelectorAll(STEP), clear);
    var c = current();
    if (!c) return;
    var room = window.innerHeight - 10, lo = 1, hi = window.innerWidth < 600 ? 1.6 : 3.2;
    if (c.querySelector('canvas')) hi = 1;   // a zoomed chart reads the pointer in the wrong place
    for (var i = 0; i < 9 && hi > lo; i++) {
      var z = (lo + hi) / 2;
      c.style.zoom = z;
      if (bottom() <= room && document.documentElement.scrollWidth <= window.innerWidth + 1) lo = z; else hi = z;
    }
    c.style.zoom = lo;
    var slack = room - bottom();
    if (slack > 8) {
      var s = getComputedStyle(c);
      c.style.paddingTop = (parseFloat(s.paddingTop) + slack / 2 / lo) + 'px';
      c.style.paddingBottom = (parseFloat(s.paddingBottom) + slack / 2 / lo - 1) + 'px';
    }
  }
  function later() { clearTimeout(timer); timer = setTimeout(fit, 30); }
  function start() {
    later();
    // refit when another step comes on screen
    new MutationObserver(later).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    window.addEventListener('beforeprint', function () { Array.prototype.forEach.call(document.querySelectorAll(STEP), clear); });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();

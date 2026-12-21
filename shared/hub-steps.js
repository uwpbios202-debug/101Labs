/* One card on the screen at a time (Stephen 12/20: "only one thing on the screen, think ADHD student").
 * Two layouts: the Pre-Lab / In-Lab / Post-Lab pages that lab-hubs.mjs builds (main .cards > section.card, dark green) and the
 * station pages on shared/station.css (main.st-wrap > section.st-card, light). Every card becomes one step, with a progress bar, an "All steps" menu and Back / Next. All cards stay in the page (printing shows them all).
 * The step shown is remembered for this tab only (sessionStorage), so a reload stays put; it is not student work.
 * Raise ?v= on the pages (lab-hubs.mjs) when this file changes. */
(function () {
  'use strict';
  function start() {
    var box = document.querySelector('main .cards'), sel = 'section.card', theme = 'hs-dark';
    if (!box) { box = document.querySelector('main.st-wrap'); sel = 'section.st-card'; theme = 'hs-light'; }
    if (!box) return;
    var cards = Array.prototype.filter.call(box.children, function (c) { return c.matches(sel); });
    if (cards.length < 2) return;
    document.documentElement.classList.add('hs-on', theme);
    var KEY = 'hubstep:' + location.pathname, at = 0;
    try { at = Math.min(Math.max(parseInt(sessionStorage.getItem(KEY), 10) || 0, 0), cards.length - 1); } catch (e) {}
    if (/^#step-(\d+)$/.test(location.hash)) at = Math.min(+RegExp.$1 - 1, cards.length - 1);
    function name(c) {
      var h = c.querySelector('h2');
      if (!h) return 'Start here';
      var t = h.cloneNode(true), s = t.querySelector('small');
      if (s) s.remove();
      return t.textContent.trim();
    }
    var top = document.createElement('div');
    top.className = 'hs-top';
    top.innerHTML = '<div class="hs-lab"><span class="hs-name"></span><span class="hs-num"></span></div>' +
      '<div class="hs-bar"><i></i></div>' +
      '<details class="hs-menu"><summary>All steps</summary><div class="hs-list"></div></details>';
    if (theme === 'hs-dark') box.parentNode.insertBefore(top, box); else box.insertBefore(top, cards[0]);
    var nav = document.createElement('div');
    nav.className = 'hs-nav';
    nav.innerHTML = '<button type="button" class="hs-back">Back</button><button type="button" class="hs-next">Next</button>';
    if (theme === 'hs-dark') box.parentNode.insertBefore(nav, box.nextSibling); else box.insertBefore(nav, cards[cards.length - 1].nextSibling);
    var list = top.querySelector('.hs-list'), back = nav.querySelector('.hs-back'), next = nav.querySelector('.hs-next');
    list.innerHTML = cards.map(function (c, i) {
      return '<button type="button" data-go="' + i + '"><b>' + (i + 1) + '</b> ' + name(c).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }) + '</button>';
    }).join('');
    function show(i, focus) {
      at = i;
      try { sessionStorage.setItem(KEY, String(i)); } catch (e) {}
      cards.forEach(function (c, k) { c.hidden = k !== i; });
      top.querySelector('.hs-name').textContent = name(cards[i]);
      top.querySelector('.hs-num').textContent = 'Step ' + (i + 1) + ' of ' + cards.length;
      top.querySelector('.hs-bar i').style.width = Math.round((i + 1) / cards.length * 100) + '%';
      Array.prototype.forEach.call(list.children, function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      back.disabled = i === 0;
      next.hidden = i === cards.length - 1;
      document.documentElement.classList.toggle('hs-last', i === cards.length - 1);
      if (focus) {
        var h = cards[i].querySelector('h2');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        window.scrollTo(0, 0);
      }
    }
    back.addEventListener('click', function () { if (at > 0) show(at - 1, true); });
    next.addEventListener('click', function () { if (at < cards.length - 1) show(at + 1, true); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]');
      if (!b) return;
      top.querySelector('.hs-menu').open = false;
      show(+b.getAttribute('data-go'), true);
    });
    show(at, false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

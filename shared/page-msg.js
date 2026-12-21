/* pageMsg(text): a message on the page in place of alert() (Stephen 12/20: no pop-up boxes).
   A bar at the bottom of the screen; it does not stop the page, closes with × or by itself.
   Use: <script src="/101Labs/shared/page-msg.js"></script>, then pageMsg('…'). */
(function () {
  var bar, txt, timer;
  function build() {
    var css = document.createElement('style');
    css.textContent =
      '#page-msg{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;display:none;align-items:flex-start;gap:8px;' +
      'max-width:min(560px,calc(100vw - 24px));box-sizing:border-box;padding:10px 6px 10px 14px;border-radius:10px;background:#014d28;color:#fff;' +
      'font:600 16px/1.4 "Open Sans",system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)}' +
      '#page-msg.on{display:flex}#page-msg p{margin:0;flex:1;white-space:pre-line;padding-top:2px}' +
      '#page-msg button{flex:none;min-width:44px;min-height:44px;margin:-8px 0;border:0;background:none;color:#FABA31;font:700 24px/1 system-ui,sans-serif;cursor:pointer}' +
      '@media print{#page-msg{display:none!important}}';
    document.head.appendChild(css);
    bar = document.createElement('div');
    bar.id = 'page-msg';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    txt = document.createElement('p');
    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close message');
    x.textContent = '×';
    x.onclick = hide;
    bar.appendChild(txt);
    bar.appendChild(x);
    document.body.appendChild(bar);
  }
  // keep the bar on the part of the page the student can see (a page wider than the phone has a taller layout than the screen)
  function place() {
    var v = window.visualViewport;
    if (!v || !bar) return;
    bar.style.bottom = Math.max(16, innerHeight - (v.offsetTop + v.height) + 16) + 'px';
    bar.style.maxWidth = Math.min(560, v.width - 24) + 'px';
    bar.style.left = (v.offsetLeft + v.width / 2) + 'px';
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); }
  function hide() { if (bar) bar.classList.remove('on'); clearTimeout(timer); }
  window.pageMsg = function (text) {
    if (!bar) build();
    txt.textContent = String(text);
    bar.classList.add('on');
    place();
    clearTimeout(timer);
    timer = setTimeout(hide, 5000 + 40 * String(text).length);   // longer messages stay longer
  };
})();

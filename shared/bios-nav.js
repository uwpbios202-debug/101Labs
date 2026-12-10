/* BIOS101 navbar: one shared copy for every lab page.
   The page supplies the bar: <nav class="bios-nav"> with .bios-home, .bios-toggle and #biosMenus.
   This script fills #biosMenus from shared/labs.json (the same list the home page uses),
   so each lab shows only pages that exist. Paths start at /101Labs/, so folder depth cannot break them. */
(function () {
  var BASE = '/101Labs/';
  var SLOT = {
    prelab: ['Pre-Lab', 'prelab/prelab.html'],
    during_lab: ['In-Lab', 'during_lab/in-lab.html'],
    postlab: ['Post-Lab', 'postlab/postlab.html'],
    advanced: ['Optional', 'advanced/optional.html']
  };
  function enc(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function link(lab, k) {
    if (typeof k === 'string') return SLOT[k] ? '<a href="' + BASE + enc(lab.folder) + '/' + SLOT[k][1] + '">' + SLOT[k][0] + '</a>' : '';
    return '<a href="' + BASE + enc(k.href) + '">' + esc(k.label) + '</a>';
  }

  // 44 px tap targets for the menu links on every page.
  var st = document.createElement('style');
  st.textContent = '.bios-dropdown a{min-height:44px;box-sizing:border-box;display:flex;align-items:center}';
  document.head.appendChild(st);

  function build(labs) {
    var menus = document.getElementById('biosMenus');
    if (!menus) return;
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    var path = decodeURIComponent(location.pathname);
    menus.innerHTML = '';
    labs.forEach(function (lab) {
      var m = document.createElement('div'); m.className = 'bios-menu';
      var b = document.createElement('button'); b.className = 'bios-trigger'; b.textContent = lab.title;
      if (path.indexOf(BASE + lab.folder + '/') === 0) b.classList.add('active');
      var d = document.createElement('div'); d.className = 'bios-dropdown';
      var h = '<a href="' + BASE + enc(lab.folder) + '/index.html">Overview</a>';
      (lab.links || []).forEach(function (k) { h += link(lab, k); });
      d.innerHTML = h;
      m.appendChild(b); m.appendChild(d); menus.appendChild(m);
    });
    var t = document.querySelector('.bios-toggle');
    if (t) t.onclick = function () { t.setAttribute('aria-expanded', menus.classList.toggle('open')); };
  }

  function start() {
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    fetch(BASE + 'shared/labs.json').then(function (r) { return r.json(); }).then(build).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

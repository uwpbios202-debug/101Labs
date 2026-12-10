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

  // A page without the bar gets the standard one (markup and styles), at the top of <body>.
  var NAV_CSS = '.bios-nav{position:sticky;top:0;z-index:1000;background:#016836;border-bottom:2px solid #FFD100;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;line-height:1.3}' +
    '.bios-nav-inner{max-width:1400px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:4px 8px;flex-wrap:wrap}' +
    '.bios-home{color:#fff;font-weight:700;text-decoration:none;letter-spacing:.5px;min-height:44px;display:flex;align-items:center}' +
    '.bios-toggle{display:none;background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;min-width:44px;min-height:44px}' +
    '.bios-menus{display:flex;gap:10px;flex-wrap:wrap}.bios-menu{position:relative}' +
    '.bios-trigger{background:none;border:none;color:#fff;font-weight:600;cursor:pointer;padding:2px 4px;min-height:44px;font-size:inherit}' +
    '.bios-trigger.active{border-bottom:2px solid #FFD100}' +
    '.bios-dropdown{display:none;position:absolute;top:100%;left:0;background:#fff;border:1px solid #ccc;min-width:160px;z-index:1001;text-align:left}' +
    '.bios-dropdown a{padding:6px 10px;color:#212721;text-decoration:none}.bios-dropdown a:hover{background:#EFECE2}' +
    '.bios-menu:hover .bios-dropdown,.bios-menu:focus-within .bios-dropdown{display:block}' +
    '@media (max-width:768px){.bios-toggle{display:block}.bios-menus{display:none;flex-direction:column;background:#016836;width:100%}.bios-menus.open{display:flex}.bios-dropdown{position:static;border:none}}';
  function ensureBar() {
    if (document.querySelector('.bios-nav')) return;
    var css = document.createElement('style'); css.textContent = NAV_CSS; document.head.appendChild(css);
    var nav = document.createElement('nav'); nav.className = 'bios-nav';
    nav.innerHTML = '<div class="bios-nav-inner"><a href="' + BASE + 'index.html" class="bios-home">BIOS101</a>' +
      '<button class="bios-toggle" aria-label="Toggle menu">☰</button><div class="bios-menus" id="biosMenus"></div></div>';
    document.body.insertBefore(nav, document.body.firstChild);
  }

  function start() {
    ensureBar();
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    fetch(BASE + 'shared/labs.json').then(function (r) { return r.json(); }).then(build).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

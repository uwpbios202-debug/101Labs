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
  // [label, page, counts as a Metric Conversion page, short label for the Metric bar]
  var METRIC = [
    ['Start / continue', 'metric/index.html', 0, 'Start'],
    ['1 · Memorize the 5 prefixes', '01_Science_of_Biology/prelab/MetricGames.html', 1, '1 · Prefixes'],
    ['2 · Find the 1', '01_Science_of_Biology/prelab/FindThe1.html', 1, '2 · Find the 1'],
    ['3 · Level 1', '01_Science_of_Biology/prelab/traintrack.html?level=1', 1, '3 · Level 1'],
    ['📝 Level 1 on paper', '01_Science_of_Biology/prelab/OnPaper.html?level=1', 1, '📝 On paper'],
    ['4 · Level 2', '01_Science_of_Biology/prelab/traintrack.html?level=2', 1, '4 · Level 2'],
    ['📝 Level 2 on paper', '01_Science_of_Biology/prelab/OnPaper.html?level=2', 1, '📝 On paper'],
    ['5 · Advanced (optional)', '01_Science_of_Biology/advanced/TrainTrackAdv.html', 1, '5 · Advanced'],
    ['6 · MCAT chart (optional)', '01_Science_of_Biology/prelab/Metric.html', 1, '6 · MCAT chart']
  ];
  function enc(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function menu(label, active, html, cls) {
    var m = document.createElement('div'); m.className = 'bios-menu';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'bios-trigger' + (active ? ' active' : ''); b.textContent = label;
    var d = document.createElement('div'); d.className = 'bios-dropdown' + (cls ? ' ' + cls : ''); d.innerHTML = html;
    m.appendChild(b); m.appendChild(d); return m;
  }
  function link(lab, k) {
    if (typeof k === 'string') return SLOT[k] ? '<a href="' + BASE + enc(lab.folder) + '/' + SLOT[k][1] + '">' + SLOT[k][0] + '</a>' : '';
    return '<a href="' + BASE + enc(k.href) + '">' + esc(k.label) + '</a>';
  }

  // One slim row on every page: BIOS101 · Metric Conversion ▾ · Labs ▾ (Inter, 44 px taps).
  if (!document.querySelector('link[href*="family=Inter"]')) {
    var font = document.createElement('link'); font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; document.head.appendChild(font);
  }
  var N = 'nav.bios-nav';
  var st = document.createElement('style');
  st.textContent =
    N + '{position:sticky;top:0;z-index:1000;align-self:stretch;margin-left:0;margin-right:0;background:#016836;border-bottom:2px solid #FFD100;font:500 14px/1.2 Inter,"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;letter-spacing:-.005em;-webkit-font-smoothing:antialiased}' +
    N + ' .bios-nav-inner{max-width:1200px;margin:0 auto;display:flex;flex-wrap:nowrap;align-items:center;gap:2px;padding:0 10px;min-height:44px;box-sizing:border-box}' +
    N + ' .bios-home{display:flex;align-items:center;min-height:44px;margin-right:10px;color:#fff;font-weight:700;font-size:15px;letter-spacing:.02em;text-decoration:none}' +
    N + ' .bios-menus{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;gap:2px;margin:0;padding:0;width:auto}' +
    N + ' .bios-menu{position:relative}' +
    N + ' .bios-trigger,' + N + ' .bios-link{display:flex;align-items:center;gap:4px;min-height:44px;margin:0;padding:0 10px;border:0;border-radius:6px;background:none;color:#fff;font:inherit;font-weight:500;text-decoration:none;cursor:pointer;white-space:nowrap}' +
    N + ' .bios-trigger::after{content:"";width:6px;height:6px;margin-left:2px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg);opacity:.8}' +
    N + ' .bios-trigger:hover,' + N + ' .bios-link:hover,' + N + ' .bios-menu:focus-within .bios-trigger{background:rgba(255,255,255,.12)}' +
    N + ' .bios-trigger.active,' + N + ' .bios-link.active{box-shadow:inset 0 -2px 0 #FFD100}' +
    N + ' .bios-dropdown{display:none;position:absolute;top:100%;left:0;z-index:1001;min-width:230px;padding:6px;background:#fff;border:1px solid #e4e2da;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.15);text-align:left}' +
    N + ' .bios-menu:hover .bios-dropdown,' + N + ' .bios-menu:focus-within .bios-dropdown{display:block}' +
    N + ' .bios-dropdown a{display:flex;align-items:center;min-height:40px;padding:0 10px;border-radius:6px;color:#1c2420;font-size:14px;font-weight:500;text-decoration:none;box-sizing:border-box}' +
    N + ' .bios-dropdown a:hover{background:#eef5f0;color:#016836}' +
    N + ' .bios-labs{width:min(560px,94vw)}' +
    N + ' .bios-lab{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px;border-top:1px solid #eee}' +
    N + ' .bios-lab:first-child{border-top:0}' +
    N + ' .bios-lab .parts{display:flex;gap:2px}' +
    N + ' .bios-lab .parts a{min-height:40px;padding:0 8px;font-size:12.5px;color:#016836}' +
    N + ' .bios-lab.here>a{color:#016836;font-weight:700}' +
    N + ' .bios-toggle{display:none;min-width:44px;min-height:44px;margin-left:auto;border:0;background:none;color:#fff;font-size:20px;cursor:pointer}' +
    '@media (max-width:768px){' + N + ' .bios-nav-inner{flex-wrap:wrap}' + N + ' .bios-toggle{display:block}' +
      N + ' .bios-menus{display:none;flex-direction:column;align-items:stretch;width:100%;padding-bottom:6px}' + N + ' .bios-menus.open{display:flex}' +
      N + ' .bios-dropdown{position:static;width:auto;box-shadow:none;border:0;border-radius:8px;margin:0 0 4px}' +
      N + ' .bios-lab .parts a{padding:0 6px}}' +
    // Metric Conversion pages: the bar holds that section's own links (one row; swipe on a phone) and ← BIOS101 back to the landing page
    N + '.bios-metric .bios-nav-inner{flex-wrap:nowrap}' +
    N + '.bios-metric .bios-toggle{display:none!important}' +
    N + '.bios-metric .bios-home{flex:0 0 auto;margin-right:6px}' +
    N + '.bios-metric .bios-menus{display:flex!important;flex-direction:row;flex:1 1 auto;min-width:0;width:auto;overflow-x:auto;scrollbar-width:none;padding:0;gap:4px}' +
    N + '.bios-metric .bios-menus::-webkit-scrollbar{display:none}' +
    N + ' .bios-sec{flex:0 0 auto;color:#FFD100;font-weight:700;padding:0 6px 0 0;white-space:nowrap}' +
    N + ' .bios-chip{flex:0 0 auto;display:flex;align-items:center;min-height:34px;margin:5px 0;padding:0 10px;border:1px solid rgba(255,255,255,.45);border-radius:17px;color:#fff;text-decoration:none;white-space:nowrap;font-weight:500}' +
    N + ' .bios-chip:hover{background:rgba(255,255,255,.14)}' +
    N + ' .bios-chip.now{background:#FFD100;border-color:#FFD100;color:#1c2420;font-weight:700}' +
    '@media (max-width:900px){' + N + ' .bios-sec{display:none}}' +
    '@media print{' + N + '{display:none}}';
  document.head.appendChild(st);

  function build(labs) {
    var menus = document.getElementById('biosMenus');
    if (!menus) return;
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    var path = decodeURIComponent(location.pathname);
    menus.innerHTML = '';
    var here = null;
    labs.forEach(function (lab) { if (path.indexOf(BASE + lab.folder + '/') === 0) here = lab; });
    // "Start here" (student/index.html) is off the bar for now (Stephen, 12/17); the page itself stays
    // Metric Conversion: used in every lab
    var onMetric = path.indexOf(BASE + 'metric/') === 0 || METRIC.some(function (x) { return x[2] && path === BASE + x[1].split('?')[0]; });
    if (onMetric) {
      // the Metric bar: ← BIOS101 (landing page) · Metric Conversion · its links, the page you are on in gold
      var nav = document.querySelector('nav.bios-nav'); if (nav) nav.classList.add('bios-metric');
      if (home) { home.textContent = '← BIOS101'; home.setAttribute('aria-label', 'Back to the BIOS101 home page'); }
      var lv = new URLSearchParams(location.search).get('level') || '1';
      var isNow = function (x) {
        var pg = x[1].split('?'), want = (pg[1] || '').replace('level=', '');
        if (path !== BASE + pg[0] && !(pg[0] === 'metric/index.html' && path === BASE + 'metric/')) return false;
        return !want || want === lv;
      };
      if (!menus.parentNode.querySelector('.bios-sec')) {   // the section name stays put; only the links scroll
        var sec = document.createElement('span'); sec.className = 'bios-sec'; sec.textContent = 'Metric Conversion';
        menus.parentNode.insertBefore(sec, menus);
      }
      menus.innerHTML = METRIC.map(function (x) {
        var now = isNow(x);
        return '<a class="bios-chip' + (now ? ' now" aria-current="page' : '') + '" href="' + BASE + x[1] + '">' + esc(x[3]) + '</a>';
      }).join('');
      var cur = menus.querySelector('.now'); if (cur) menus.scrollLeft = Math.max(0, cur.offsetLeft - menus.clientWidth / 2 + cur.offsetWidth / 2);
      return;
    }
    // everywhere else: Metric Conversion is one link into that section
    var ml = document.createElement('a'); ml.className = 'bios-link'; ml.href = BASE + 'metric/index.html'; ml.textContent = 'Metric Conversion';
    menus.appendChild(ml);
    // Labs: one panel, each lab with its parts; on a lab page the button names that lab
    var rows = labs.map(function (lab) {
      var name = (lab.n === '0' ? '' : lab.n + ' · ') + lab.title;
      return '<div class="bios-lab' + (lab === here ? ' here' : '') + '"><a href="' + BASE + enc(lab.folder) + '/index.html">' + esc(name) + '</a>' +
        '<span class="parts">' + (lab.links || []).map(function (k) { return link(lab, k); }).join('') + '</span></div>';
    }).join('');
    menus.appendChild(menu(here && !onMetric ? (here.n === '0' ? here.title : 'Lab ' + here.n + ': ' + here.title) : 'Labs', !!here && !onMetric, rows, 'bios-labs'));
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

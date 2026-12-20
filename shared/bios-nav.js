/* BIOS101 navbar: one shared copy for every lab page.
   The page supplies the bar: <nav class="bios-nav"> with .bios-home, .bios-toggle and #biosMenus.
   This script fills #biosMenus from shared/labs.json (the same list the home page uses),
   so each lab shows only pages that exist. Paths start at /101Labs/, so folder depth cannot break them. */
(function () {
  var BASE = '/101Labs/';
  // [label, page, counts as a Metric Conversion page, short label for the Metric bar]
  var METRIC = [
    ['Start / continue', 'metric/index.html', 0, 'Start'],
    ['1 · Memorize the 5 prefixes', '01_Science_of_Biology/prelab/MetricGames.html', 1, '1 · Prefixes'],
    ['2 · Find the 1', '01_Science_of_Biology/prelab/FindThe1.html', 1, '2 · Find the 1'],
    ['3 · Level 1', '01_Science_of_Biology/prelab/traintrack.html?level=1', 1, '3 · Level 1'],
    ['4 · Level 2', '01_Science_of_Biology/prelab/traintrack.html?level=2', 1, '4 · Level 2'],
    ['5 · Advanced (optional)', '01_Science_of_Biology/advanced/TrainTrackAdv.html', 1, '5 · Advanced'],
    ['6 · MCAT chart (optional)', '01_Science_of_Biology/prelab/Metric.html', 1, '6 · MCAT chart']
  ];
  // Not on the bar (Stephen, 12/19): these open from the Train Track page and the Metric start page, next to their level.
  // While one is open, the bar lights up that level.
  var PAPER = '01_Science_of_Biology/prelab/OnPaper.html', TRACK = '01_Science_of_Biology/prelab/traintrack.html';
  function enc(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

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
    // Lab row (landing page and lab pages): BIOS101 · Metric Conversion · Lab 1 ... Lab 10 with dates; one row, swipe on a phone
    N + '.bios-weeks .bios-nav-inner{flex-wrap:nowrap!important;gap:2px;padding:0 10px}' +
    N + '.bios-weeks .bios-toggle{display:none!important}' +
    N + '.bios-weeks .bios-home{flex:0 0 auto;margin-right:6px}' +
    N + '.bios-weeks .bios-menus{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center;flex:1 1 auto;min-width:0;width:auto!important;overflow-x:auto;scrollbar-width:none;padding:0!important;gap:4px;background:none}' +
    N + '.bios-weeks .bios-menus::-webkit-scrollbar{display:none}' +
    N + '.bios-weeks .bios-link{flex:0 0 auto;margin-right:4px}' +
    N + ' .bios-wk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;min-width:58px;padding:0 8px;border-radius:6px;color:#fff;text-decoration:none;line-height:1.1;white-space:nowrap}' +
    N + ' .bios-wk b{font-weight:600;font-size:14px}' +
    N + ' .bios-wk small{font-size:11px;opacity:.85;font-weight:500}' +
    N + ' .bios-wk:hover{background:rgba(255,255,255,.14)}' +
    N + ' .bios-wk.here{box-shadow:inset 0 -3px 0 #FFD100}' +
    N + ' .bios-wk.now{background:#FFD100;color:#1c2420}' +
    N + ' .bios-wk.now small{opacity:1}' +
    '@media (max-width:768px){' + N + '.bios-weeks .bios-link{padding:0 8px}}' +
    N + ' .bios-labname{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;padding:0 10px;margin-right:4px;border-radius:6px;color:#FFD100;text-decoration:none;line-height:1.1;white-space:nowrap}' +
    N + ' .bios-labname b{font-weight:700;font-size:15px}' +
    N + ' .bios-labname small{font-size:11px;color:#fff;opacity:.85}' +
    N + ' .bios-labname:hover{background:rgba(255,255,255,.14)}' +
    N + ' .bios-labname.now{box-shadow:inset 0 -3px 0 #FFD100}' +
    N + ' .bios-stage{flex:0 0 auto;display:flex;align-items:center;min-height:34px;margin:5px 0;padding:0 12px;border:1px solid rgba(255,255,255,.5);border-radius:17px;font-size:14px;color:#fff;text-decoration:none;white-space:nowrap;font-weight:600}' +
    N + ' .bios-stage:hover{background:rgba(255,255,255,.14)}' +
    N + ' .bios-stage.now{background:#FFD100;border-color:#FFD100;color:#1c2420;font-weight:700}' +
    // one line: the lab and its stages stay put; the steps after the divider swipe sideways
    N + '.bios-inlab .bios-menus{overflow:hidden}' +
    N + ' .bios-stage .x{display:inline}' +
    N + ' .bios-steps{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:2px;margin-left:6px;padding-left:8px;border-left:1px solid rgba(255,255,255,.3);overflow-x:auto;scrollbar-width:none}' +
    N + ' .bios-steps::-webkit-scrollbar{display:none}' +
    N + ' .bios-step{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 8px;border-radius:6px;color:#fff;text-decoration:none;white-space:nowrap;font-size:13.5px}' +
    N + ' .bios-step span{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:1.5px solid rgba(255,255,255,.7);font-size:11.5px;font-weight:700}' +
    N + ' .bios-step em{font-style:normal}' +
    N + ' .bios-steps.nums .bios-step:not(.now) em{display:none}' +
    N + ' .bios-steps.nums .bios-step:not(.now){padding:0 6px;gap:0}' +
    N + ' .bios-step:hover{background:rgba(255,255,255,.12)}' +
    N + ' .bios-step.now{box-shadow:inset 0 -3px 0 #FFD100;color:#FFD100;font-weight:700}' +
    N + ' .bios-step.now span{background:#FFD100;border-color:#FFD100;color:#1c2420}' +
    '@media (max-width:640px){' + N + ' .bios-stage .x{display:none}' + N + ' .bios-stage{padding:0 10px}' + N + ' .bios-labname small{display:none}}' +
    '@media (max-width:420px){' + N + '.bios-inlab .bios-nav-inner{padding:0 6px}' + N + '.bios-inlab .bios-home{margin-right:2px;font-size:14px}' + N + '.bios-inlab .bios-menus{gap:3px}' +
      N + ' .bios-stage{padding:0 9px;font-size:13px}' + N + ' .bios-labname{padding:0 4px;margin-right:0}' + N + ' .bios-labname b{font-size:14px}' + N + ' .bios-steps{margin-left:3px;padding-left:4px}}' +
    '@media (max-width:360px){' + N + '.bios-inlab .bios-home{font-size:13px}' + N + ' .bios-stage{padding:0 7px;font-size:12.5px}}' +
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
    var onPaper = path === BASE + PAPER, onMetric = onPaper || path.indexOf(BASE + 'metric/') === 0 || METRIC.some(function (x) { return x[2] && path === BASE + x[1].split('?')[0]; });
    if (onMetric) {
      // the Metric bar: ← BIOS101 (landing page) · Metric Conversion · its links, the page you are on in gold
      var nav = document.querySelector('nav.bios-nav'); if (nav) nav.classList.add('bios-metric');
      if (home) { home.textContent = '← BIOS101'; home.setAttribute('aria-label', 'Back to the BIOS101 home page'); }
      var lv = new URLSearchParams(location.search).get('level') || '1';
      var isNow = function (x) {
        var pg = x[1].split('?'), want = (pg[1] || '').replace('level=', '');
        if (onPaper) return pg[0] === TRACK && want === lv;
        if (path !== BASE + pg[0] && !(pg[0] === 'metric/index.html' && path === BASE + 'metric/')) return false;
        return !want || want === lv;
      };
      if (!menus.parentNode.querySelector('.bios-sec')) {   // the section name stays put; only the links scroll
        var sec = document.createElement('span'); sec.className = 'bios-sec'; sec.textContent = 'Metric Conversion';
        menus.parentNode.insertBefore(sec, menus);
      }
      menus.innerHTML = METRIC.map(function (x) {
        var now = isNow(x);
        return '<a class="bios-chip' + (now ? ' now" aria-current="' + (onPaper ? 'true' : 'page') : '') + '" href="' + BASE + x[1] + '" aria-label="' + esc(x[3]) + '">' + esc(x[3]).replace(/^(\d) · /, '$1<i> ·</i> ') + '</a>';
      }).join('');
      fitRow();
      // changing the level on the page moves the gold button too (Train Track and On paper)
      if (onPaper || path === BASE + TRACK) document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[data-level]'); if (!b) return;
        var to = { easy: '1', medium: '2' }[b.dataset.level] || b.dataset.level;
        Array.prototype.forEach.call(menus.querySelectorAll('.bios-chip'), function (a) {
          var on = a.getAttribute('href').slice(-8) === '?level=' + to;
          a.classList.toggle('now', on);
          if (on) a.setAttribute('aria-current', onPaper ? 'true' : 'page'); else a.removeAttribute('aria-current');
        });
        fitRow();
      });
      return;
    }
    // Inside a lab, ONE line (Stephen, 12/17):
    //   ← BIOS101 · Lab N (its landing page, with its week) · Pre-Lab · In-Lab · Post-Lab (the stage you are in is gold)
    //   | that stage's steps, numbered in order (labs.json "stages"; the page you are on is gold); on a phone they swipe
    if (here && here.n !== '0') {
      var nav3 = document.querySelector('nav.bios-nav'); if (nav3) nav3.classList.add('bios-weeks', 'bios-inlab');
      if (home) { home.innerHTML = '<span>← <span class="long">BIOS</span>101</span>'; home.setAttribute('aria-label', 'Back to the BIOS101 home page (all labs)'); }
      var F = here.folder + '/', onLanding = path === BASE + F + 'index.html' || path === BASE + F;
      var STAGE = [['pre', 'Pre-Lab', 'prelab/prelab.html', ['prelab/', 'microscpy/']], ['in', 'In-Lab', 'during_lab/in-lab.html', ['during_lab/']], ['post', 'Post-Lab', 'postlab/postlab.html', ['postlab/']]];
      (here.links || []).forEach(function (k) {   // a lab whose hub is at its own address (Lab 2 In-Lab)
        if (typeof k !== 'string' && /^in-lab$/i.test(k.label) && k.href.indexOf(F) === 0) { STAGE[1][2] = k.href.slice(F.length); STAGE[1][3] = [k.href.slice(F.length).split('/')[0] + '/']; }
      });
      var stages = here.stages || {}, hit = function (t) { return (t.match || [t.href]).some(function (m) { return path.indexOf(BASE + m) === 0; }); };
      var stageNow = null, stepNow = null;
      STAGE.forEach(function (g) {   // a step listed under a stage wins; otherwise the folder decides
        (stages[g[0]] || []).forEach(function (t) { if (!stepNow && hit(t)) { stepNow = t; stageNow = g; } });
      });
      if (!stageNow) STAGE.forEach(function (g) { if (!stageNow && g[3].some(function (d) { return path.indexOf(BASE + F + d) === 0; })) stageNow = g; });
      var span1 = weekSpan(here.week);
      menus.innerHTML = '<a class="bios-labname' + (onLanding ? ' now" aria-current="page' : '') + '" href="' + BASE + enc(F) + 'index.html" title="Lab ' + esc(here.n) + ': ' + esc(here.title) + '">' +
        '<b>Lab ' + esc(here.n) + '</b>' + (span1 ? '<small>' + esc(span1[2]) + '</small>' : '') + '</a>' +
        STAGE.filter(function (g) { return stages[g[0]] || (here.links || []).some(function (k) { return k === { pre: 'prelab', 'in': 'during_lab', post: 'postlab' }[g[0]] || (typeof k !== 'string' && k.label === g[1]); }); }).map(function (g) {
          var on = g === stageNow, hub = path === BASE + F + g[2];
          var nm = g[1].split('-');   // "Pre" + "-Lab": a phone shows Pre / In / Post
          var first = (stages[g[0]] || [])[0];   // a lab with a step list: the button opens step 1 (no in-between hub page)
          return '<a class="bios-stage' + (on ? ' now' : '') + '"' + (hub ? ' aria-current="page"' : '') + ' href="' + BASE + enc(first ? first.href : F + g[2]) + '">' + nm[0] + '<span class="x">-' + nm[1] + '</span></a>';
        }).join('');
      var steps = stageNow && stages[stageNow[0]];
      if (steps && steps.length) {
        var sub = document.createElement('div'); sub.className = 'bios-steps'; sub.setAttribute('aria-label', stageNow[1] + ' steps');
        sub.innerHTML = steps.map(function (t, k) {
          var now = t === stepNow;
          return '<a class="bios-step' + (now ? ' now" aria-current="page' : '') + '" href="' + BASE + enc(t.href) + '" title="' + esc(t.label) + '" aria-label="Step ' + (k + 1) + ': ' + esc(t.label) + '"><span>' + (k + 1) + '</span><em>' + esc(t.label) + '</em></a>';
        }).join('');
        menus.appendChild(sub);
      }
      // The page's own "← Back to Dashboard · Week N" (or "· topic | topic") strip repeats this bar: hide it.
      // Only a strip of a back button and a short label; a header with a title or controls stays.
      Array.prototype.forEach.call(document.querySelectorAll('header'), function (h) {
        var b = h.querySelector('.back-button');
        if (b && !h.closest('nav') && !h.querySelector('h1,h2,button,input,select') && h.textContent.replace(b.textContent, '').trim().length <= 60) h.style.display = 'none';
      });
      fitRow();
      return;
    }
    // everywhere else: Metric Conversion is one link into that section
    var ml = document.createElement('a'); ml.className = 'bios-link'; ml.href = BASE + 'metric/index.html'; ml.textContent = 'Metric Conversion';
    menus.appendChild(ml);
    // Labs, left to right: Lab 1 ... Lab 10, each with its week (labs.json "week" = that Monday).
    // The lab you are on is underlined in gold; this week's lab is filled gold. One row; swipe on a phone.
    var nav2 = document.querySelector('nav.bios-nav'); if (nav2) nav2.classList.add('bios-weeks');
    var today = new Date(); today.setHours(0, 0, 0, 0);
    labs.forEach(function (lab) {
      if (lab.n === '0') return;
      var span = weekSpan(lab.week), isNow = span && today >= span[0] && today <= span[1];
      var a = document.createElement('a');
      a.className = 'bios-wk' + (lab === here ? ' here' : '') + (isNow ? ' now' : '');
      a.href = BASE + enc(lab.folder) + '/index.html';
      a.title = 'Lab ' + lab.n + ': ' + lab.title + (span ? ' (' + span[2] + ')' : '');
      if (lab === here) a.setAttribute('aria-current', 'page');
      a.innerHTML = '<b>Lab ' + esc(lab.n) + '</b>' + (span ? '<small>' + esc(span[2]) + '</small>' : '');
      menus.appendChild(a);
    });
    fitRow();
  }
  // "2027-02-08" -> [Monday, Sunday, "Feb 8–12"] (Monday to Friday)
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function weekSpan(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return null;
    var a = new Date(+m[1], +m[2] - 1, +m[3]), f = new Date(+m[1], +m[2] - 1, +m[3] + 4), e = new Date(+m[1], +m[2] - 1, +m[3] + 6, 23, 59, 59);
    var txt = MON[a.getMonth()] + ' ' + a.getDate() + '–' + (f.getMonth() === a.getMonth() ? '' : MON[f.getMonth()] + ' ') + f.getDate();
    return [a, e, txt];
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

  // A page with padding on <body> would inset the bar; stretch it edge to edge again.
  function fullBleed() {
    var nav = document.querySelector('nav.bios-nav');
    if (!nav || nav.parentNode !== document.body) return;
    nav.style.marginLeft = nav.style.marginRight = '';
    if (window.scrollY < 1) {   // no empty strip above the bar either (Stephen, 12/19)
      nav.style.marginTop = '';
      var T = nav.getBoundingClientRect().top, k = nav.previousElementSibling;
      while (k && !k.offsetHeight) k = k.previousElementSibling;
      if (!k && T > 0.5 && T <= 40) nav.style.marginTop = (parseFloat(getComputedStyle(nav).marginTop) - T) + 'px';
    }
    var r = nav.getBoundingClientRect(), L = r.left, R = document.documentElement.clientWidth - r.right;
    if (L > 0.5) nav.style.marginLeft = (parseFloat(getComputedStyle(nav).marginLeft) - L) + 'px';
    if (R > 0.5) nav.style.marginRight = (parseFloat(getComputedStyle(nav).marginRight) - R) + 'px';
  }
  // Fit the row to the window, one step at a time and only as far as needed: the whole window, tighter links, the section name off,
  // an instructor's two links in one list, short names. If it still does not fit it swipes: the page you are on is
  // in the middle, and a faded edge shows there is more on that side.
  var FIT = ['bios-fit0', 'bios-fit1', 'bios-fit2', 'bios-fit3', 'bios-fit4'], fitted = null;
  function fitRow() {
    var nav = document.querySelector('nav.bios-nav'), row = nav && (nav.querySelector('.bios-steps') || nav.querySelector('.bios-menus'));
    if (!row || !row.children.length) return;
    FIT.forEach(function (f) { nav.classList.remove(f); });
    for (var i = 0; i < FIT.length && row.scrollWidth > row.clientWidth + 1; i++) nav.classList.add(FIT[i]);
    row.classList.remove('nums');
    if (row.classList.contains('bios-steps') && row.scrollWidth > row.clientWidth + 1) row.classList.add('nums');   // numbers only, the current step keeps its name
    if (row.scrollWidth > row.clientWidth + 1) nav.classList.remove(FIT[4]);   // it swipes anyway: full names
    var cur = row.querySelector('[aria-current], .here') || row.querySelector('.now');
    if (cur) { var a = cur.getBoundingClientRect(), b = row.getBoundingClientRect(); row.scrollLeft += a.left - b.left - (b.width - a.width) / 2; }
    if (fitted !== row) { fitted = row; row.addEventListener('scroll', edges, { passive: true }); }
    edges();
  }
  function edges() {
    if (!fitted) return;
    fitted.classList.toggle('more-l', fitted.scrollLeft > 2);
    fitted.classList.toggle('more-r', fitted.scrollLeft + fitted.clientWidth < fitted.scrollWidth - 2);
  }
  window.addEventListener('resize', function () { fullBleed(); fitRow(); });
  window.addEventListener('load', function () { fullBleed(); fitRow(); });   // the page's own font can change the widths

  // ---- Sign-in: "Sign in", or the first name (opens My Dashboard). Instructors also get "Instructor". ----
  // The name comes from this device at once; the server confirms it afterwards. If the server or
  // shared/access.json cannot be reached, the page stays open.
  // shared/access.json: "labsNeedSignIn": true makes every page under "labPages" ask for sign-in.
  // The home page and account/ are never blocked.
  var DASH = BASE + 'student/index.html', TEACH = BASE + 'instructor/index.html', BOUNCE = 'bios101.bounce';
  var HERE = location.pathname; try { HERE = decodeURIComponent(HERE); } catch (e) { /* keep it as it is */ }
  var NEVER = HERE === BASE || HERE === BASE + 'index.html' || HERE.indexOf(BASE + 'account/') === 0;
  // an instructor's name opens a short list, so the row keeps its steps
  function oneList(P) {
    return P + ' .bios-me{display:flex}' + P + ' .bios-acct .wd{display:none}' + P + ' .bios-acct .ph{display:block}' +
      P + ' .bios-acct-list{display:none;position:absolute;top:100%;right:4px;z-index:1001;flex-direction:column;min-width:170px;padding:6px;background:#fff;border:1px solid #e4e2da;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.15)}' +
      P + ' .bios-acct.open .bios-acct-list{display:flex}' + P + ' .bios-acct-list a{justify-content:flex-start;color:#016836}';
  }
  var ast = document.createElement('style');
  ast.textContent =
    N + ' .bios-acct{flex:0 0 auto;display:flex;align-items:center;margin-left:auto;padding-left:4px}' +
    N + ' .bios-acct:empty{display:none}' +
    N + ' .bios-acct a,' + N + ' .bios-me{display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:44px;min-height:44px;margin:0;padding:0 10px;border:0;border-radius:6px;background:none;color:#FFD100;font:inherit;font-weight:700;text-decoration:none;white-space:nowrap;cursor:pointer}' +
    N + ' .bios-acct a:hover,' + N + ' .bios-me:hover{background:rgba(255,255,255,.14)}' +
    N + ' .bios-acct a[aria-current]{box-shadow:inset 0 -3px 0 #FFD100}' +
    N + ' .bios-acct .nm{display:block;max-width:120px;overflow:hidden;text-overflow:ellipsis}' +
    N + ' .bios-acct .ph,' + N + ' .bios-me{display:none}' +
    N + ' .bios-acct-list{display:flex}' +
    '.bios-bounce{margin:0;padding:8px 12px;background:#FFF6CC;color:#212721;font:600 15px/1.4 Inter,"Segoe UI",system-ui,sans-serif;text-align:center}' +
    '@media (max-width:640px){' + N + ' .bios-acct{padding-left:2px}' + N + ' .bios-acct>a,' + N + ' .bios-me{padding:0 2px;font-size:12.5px}' + N + ' .bios-acct .nm{max-width:52px}' + oneList(N) + '}' +
    oneList(N + '.bios-fit3') +
    // tight rows
    N + '.bios-fit0 .bios-nav-inner{max-width:none}' + N + '.bios-fit1 .bios-chip{padding:0 8px;font-size:14px}' + N + '.bios-fit1.bios-metric .bios-menus{gap:3px}' + N + '.bios-fit1 .bios-wk{min-width:0;padding:0 6px}' +
    N + '.bios-fit2 .bios-sec{display:none}' +
    N + '.bios-fit4 .bios-chip i{display:none}' + N + ' .bios-chip{white-space:pre}' + N + ' .bios-chip i{font-style:normal}' +
    N + ' .more-l.more-l{-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px);mask-image:linear-gradient(90deg,transparent,#000 24px)}' +
    N + ' .more-r.more-r{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent)}' +
    N + ' .more-l.more-r{-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}' +
    '@media (max-width:420px){' + N + '.bios-inlab .bios-home .long{display:none}}';
  document.head.appendChild(ast);

  function session() {
    try { var s = JSON.parse(localStorage.getItem('bios101_session') || 'null'); return s && s.token ? s : null; } catch (e) { return null; }
  }
  function firstName(s) {
    var n = String(s.name || '').trim();
    if (n.indexOf(',') > 0) n = n.split(',')[1].trim() || n.split(',')[0];   // "Lovelace, Ada"
    return n.split(/\s+/)[0] || String(s.email || '').split('@')[0] || 'Me';
  }
  function drawAccount() {
    var inner = document.querySelector('nav.bios-nav .bios-nav-inner');
    if (!inner || inner.querySelector('.bios-signin')) return;   // the home page has its own button
    var box = inner.querySelector('.bios-acct');
    if (!box) { box = document.createElement('div'); box.className = 'bios-acct'; inner.appendChild(box); }
    var s = session(), html;
    if (!s) html = HERE === BASE + 'account/' || HERE === BASE + 'account/index.html' ? '' : '<a href="' + BASE + 'account/index.html?next=' + encodeURIComponent(location.href) + '">Sign in</a>';
    else {
      var nm = esc(firstName(s)), limited = s.allowedPages && s.allowedPages.length;
      // a limited student may not have the dashboard: the account page always opens
      var to = limited && !(window.BIOS101 && BIOS101.canOpen && BIOS101.canOpen(DASH)) ? BASE + 'account/index.html' : DASH;
      var what = to === DASH ? 'My Dashboard' : 'My account', cur = function (p) { return HERE === p || HERE + 'index.html' === p ? ' aria-current="page"' : ''; };
      if (s.instructor) html = '<button type="button" class="bios-me" aria-expanded="false" aria-label="' + nm + ': my pages"><span class="nm">' + nm + '</span>▾</button>' +
        '<div class="bios-acct-list"><a href="' + to + '" title="' + what + '"' + cur(to) + '><span class="nm wd">' + nm + '</span><span class="ph">' + what + '</span></a><a href="' + TEACH + '"' + cur(TEACH) + '>Instructor</a></div>';
      else html = '<a href="' + to + '" title="' + what + '" aria-label="' + nm + ': ' + what + '"' + cur(to) + '><span class="nm">' + nm + '</span></a>';
    }
    if (box.getAttribute('data-html') === html) return;
    box.setAttribute('data-html', html); box.innerHTML = html; box.classList.remove('open');
    fitRow();
  }
  document.addEventListener('click', function (e) {
    var box = document.querySelector('nav.bios-nav .bios-acct'), me = box && box.querySelector('.bios-me');
    if (!me) return;
    var open = me.contains(e.target) && !box.classList.contains('open');
    box.classList.toggle('open', open); me.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', function (e) {
    var box = e.key === 'Escape' && document.querySelector('nav.bios-nav .bios-acct.open');
    if (box) { box.classList.remove('open'); box.querySelector('.bios-me').setAttribute('aria-expanded', 'false'); box.querySelector('.bios-me').focus(); }
  });
  window.addEventListener('storage', drawAccount);    // signed in or out in another tab
  window.addEventListener('pageshow', drawAccount);   // came back with the Back button

  // The sign-in helper: use the page's copy, or load it once.
  function helper() {
    if (window.BIOS101) return Promise.resolve();
    return new Promise(function (ok, no) {
      var sc = document.querySelector('script[src*="shared/bios101-account.js"]'), mine = !sc;
      if (mine) { sc = document.createElement('script'); sc.src = BASE + 'shared/bios101-account.js?v=2'; }
      sc.addEventListener('load', ok); sc.addEventListener('error', no);
      if (mine) document.head.appendChild(sc);
    });
  }
  function toSignIn() { location.replace(BASE + 'account/index.html?next=' + encodeURIComponent(location.href)); }
  // A limited student on a page that is not theirs goes to their first page. If that page only
  // leads back here, they go to the home page instead, so it can never go round in circles.
  function checkLimit() {
    var was = 0, s = session();
    try { was = +sessionStorage.getItem(BOUNCE) || 0; } catch (e) { /* private window */ }
    if (!NEVER && s && window.BIOS101 && BIOS101.canOpen && !BIOS101.canOpen(location.href)) {
      var first = new URL(BIOS101.homePage(), location.origin + '/'), saved = false;
      try { sessionStorage.setItem(BOUNCE, Date.now()); saved = true; } catch (e) { /* cannot count: use the home page */ }
      location.replace(saved && Date.now() - was > 30000 && first.origin === location.origin && first.pathname.indexOf(BASE) === 0 ? first.href : BASE + 'index.html');
      return;
    }
    if (!was) return;
    try { sessionStorage.removeItem(BOUNCE); } catch (e) { /* nothing to clear */ }
    var nav = document.querySelector('nav.bios-nav'); if (!nav || Date.now() - was > 30000) return;
    var p = document.createElement('p'); p.className = 'bios-bounce'; p.setAttribute('role', 'status');
    p.textContent = NEVER ? 'That page is not open for you yet. Ask your instructor.' : 'That page is not open for you yet. This one is.';
    nav.parentNode.insertBefore(p, nav.nextSibling);
  }
  // A few pages use one element for the whole row and for its menu. Building the menu would wipe the
  // sign-in link, so give them the normal row: BIOS101, menu, sign-in.
  function splitRow() {
    var m = document.getElementById('biosMenus'); if (!m || !m.classList.contains('bios-nav-inner')) return;
    var row = document.createElement('div'), h = m.querySelector('.bios-home') || document.createElement('a');
    row.className = 'bios-nav-inner'; m.className = 'bios-menus';
    if (!h.className) { h.className = 'bios-home'; h.href = BASE + 'index.html'; h.textContent = 'BIOS101'; }
    m.parentNode.insertBefore(row, m); row.appendChild(h); row.appendChild(m);
  }
  function account() {
    splitRow();
    drawAccount();
    var asked = session() ? helper().then(function () {
      var out = window.BIOS101.signOut;   // signed out on this page: take the name off the bar
      window.BIOS101.signOut = function (o) { return out(o).then(drawAccount); };
      return window.BIOS101.me();
    }).catch(function () { /* server down, or the sign-in ended */ }).then(function () {
      drawAccount(); checkLimit();
    }) : Promise.resolve();
    if (NEVER) return;
    fetch(BASE + 'shared/access.json').then(function (r) { return r.json(); }).then(function (a) {
      if (a.labsNeedSignIn !== true || !(a.labPages || []).some(function (d) { return HERE.indexOf(BASE + d) === 0; })) return;
      if (!session()) return toSignIn();
      return asked.then(function () { if (!session()) toSignIn(); });
    }).catch(function () { /* no list: the page stays open */ });
  }

  function start() {
    ensureBar();
    fullBleed();
    account();
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    fetch(BASE + 'shared/labs.json').then(function (r) { return r.json(); }).then(build).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

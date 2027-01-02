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
  // The three lab sections and their bar colors. White text and the gold marks read clearly on each one.
  var STAGE_COLOR = { pre: '#4B2E83', 'in': '#016836', post: '#00626E' }, GREEN = '#016836';
  function STAGE_CSS() {
    var n = 'nav.bios-nav', css = '';
    Object.keys(STAGE_COLOR).forEach(function (k) {
      var c = STAGE_COLOR[k], s = n + '.bios-' + k;
      css += s + '{background:' + c + '!important}' + s + ' .bios-menus,' + s + ' .bios-nav-inner{background:transparent!important}' +
        // the list under the bar on a phone: its title, step numbers and Pre/In/Post tabs take the section color too
        s + ' .bios-ptitle{color:' + c + '}' + s + ' .bios-prow:not(.now) span{border-color:' + c + ';color:' + c + '}' +
        n + ' .bios-ptabs a.st-' + k + '{border-color:' + c + ';color:' + c + '}' + n + ' .bios-ptabs a.st-' + k + '.now{background:' + c + ';color:#fff}';
    });
    return css;
  }
  // Which section a page is in, from its folder alone: used at once, so the bar has its color before
  // shared/labs.json arrives. build() then sets the final answer from the lab's step lists.
  function guessStage(path) {
    if (isMetric(path)) return 'pre';   // Metric Conversion is a Lab 1 Pre-Lab step
    if (/^\/101Labs\/(\d\d_[^/]+\/\w+Lingo\.html|04_Proteins\/fold\/|03_Carbohydrates\/valence\.html|07_Nucleic Acids\/DNA_names\.html)/.test(path)) return 'pre';   // Pre-Lab pages outside the prelab/ folder
    var m = /^\/101Labs\/(\d\d_[^/]+)\/([^/]+)\//.exec(path);
    if (!m) return null;
    return { prelab: 'pre', microscpy: 'pre', during_lab: 'in', 'during-lab': 'in', postlab: 'post', advanced: 'post' }[m[2]] || null;
  }
  function paintStage(k) {
    var nav = document.querySelector('nav.bios-nav'); if (!nav) return;
    Object.keys(STAGE_COLOR).forEach(function (x) { nav.classList.toggle('bios-' + x, x === k); });
    nav.setAttribute('data-stage', k || '');
    // the phone's own browser bar follows, where the browser supports it
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && !k) return;
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; meta.setAttribute('data-bios', ''); document.head.appendChild(meta); }
    if (!meta.hasAttribute('data-was')) meta.setAttribute('data-was', meta.hasAttribute('data-bios') ? GREEN : meta.content);
    meta.content = k ? STAGE_COLOR[k] : meta.getAttribute('data-was');
  }
  function isMetric(path) {
    return path === BASE + PAPER || path.indexOf(BASE + 'metric/') === 0 || METRIC.some(function (x) { return x[2] && path === BASE + x[1].split('?')[0]; });
  }
  function enc(p) { var q = p.split('#'); return q[0].split('/').map(encodeURIComponent).join('/') + (q[1] ? '#' + q[1] : ''); }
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
    // the next lab, after Post-Lab on a lab's own page; a phone drops its date and the unused ‹ so the row still fits
    N + ' .bios-nextlab{margin-left:4px}' +
    '@media (max-width:480px){' + N + ' .bios-nextlab{min-width:44px;margin-left:0;padding:0 4px}' + N + ' .bios-nextlab small,' + N + '.bios-hasnext .bios-pager .off{display:none}' + N + ' .bios-nextlab b{font-size:13.5px}' + N + '.bios-hasnext .bios-cur:not(.burger){padding:0 6px}}' + '@media (max-width:359px){' + N + '.bios-hasnext .bios-cur:not(.burger){padding:0 3px;font-size:12.5px}}' +
    // 44 px tap area around the slim stage pills (all variants)
    N + ' .bios-chip{position:relative}' + N + ' .bios-chip::before{content:"";position:absolute;left:-2px;right:-2px;top:-5px;bottom:-5px}' +
    N + ' .bios-stage{position:relative}' + N + ' .bios-stage::before{content:"";position:absolute;left:-2px;right:-2px;top:-5px;bottom:-5px}' +
    // ---- variants for comparing on the preview: ?navv=lean | ?navv=panel (kept for the tab) ----
    N + ' .bios-pager,' + N + ' .bios-panel{display:none}' +
    // lean: phones drop the lab name, tighter stages, the current step is brought fully into view
    '@media (max-width:480px){' + N + '.bios-v-lean .bios-labname{display:none}' + N + '.bios-v-lean .bios-stage{padding:0 8px}' + N + '.bios-v-lean .bios-menus{gap:1px}}' +
    // panel: up to 760 px the pills and the step row give way to  ‹  9 Name ▾  ›  and a list under the bar
    '@media (max-width:360px){' + N + '.bios-v-panel .bios-labname{display:none}}' +
    '@media (max-width:1023px){' + N + '.bios-v-panel.bios-weeks:not(.bios-inlab) .bios-wk,' + N + '.bios-v-panel.bios-weeks:not(.bios-inlab) .bios-link,' + N + '.bios-v-panel.bios-metric .bios-chip,' + N + '.bios-v-panel.bios-metric .bios-sec,' + N + '.bios-v-panel .bios-stage,' + N + '.bios-v-panel .bios-steps{display:none}' +
      N + '.bios-v-panel .bios-pager{display:flex;align-items:center;flex:1 1 auto;min-width:0;gap:0}' +
      N + ' .bios-pager a,' + N + ' .bios-pager .off{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:40px;min-height:44px;color:#fff;font-size:22px;text-decoration:none}' +
      N + ' .bios-pager .off{opacity:.35}' +
      N + ' .bios-cur{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:0 8px;border:1px solid rgba(255,255,255,.5);border-radius:22px;background:none;color:#fff;font:inherit;font-weight:600;white-space:nowrap;cursor:pointer}' +
      N + ' .bios-cur b{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 4px;border-radius:11px;background:#FFD100;color:#1c2420;font-size:12.5px}' +
      N + ' .bios-cur em{font-style:normal;overflow:hidden;text-overflow:ellipsis}' +
      N + ' .bios-cur::after{content:"";flex:0 0 auto;width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg)}' +
      N + ' .bios-cur[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}' +
      N + '.bios-v-panel .bios-panel.open{display:block;position:absolute;left:0;right:0;top:100%;max-height:calc(100vh - 56px);overflow:auto;background:#fff;color:#1c2420;border-bottom:3px solid #FFD100;box-shadow:0 8px 20px rgba(0,0,0,.25);z-index:1002}' +
      N + ' .bios-ptabs{display:flex;gap:6px;padding:8px 10px;background:#EFECE2}' +
      N + ' .bios-ptabs a{flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #016836;border-radius:22px;color:#016836;font-weight:600;text-decoration:none}' +
      N + ' .bios-ptabs a.now{background:#016836;color:#fff}' +
      N + ' .bios-prow{display:flex;align-items:center;gap:12px;min-height:48px;padding:0 14px;border-bottom:1px solid #e2e8f0;color:#1c2420;text-decoration:none;font-size:15px}' +
      N + ' .bios-prow span{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;border:1.5px solid #016836;color:#016836;font-size:13px;font-weight:700}' +
      N + ' .bios-cur.burger{flex:0 0 auto;width:44px;padding:0;border:0;font-size:22px;justify-content:center}' + N + ' .bios-cur.burger::after{display:none}' +
      N + '.bios-v-panel .bios-pager:has(.burger){flex:0 0 44px;min-width:44px}' +
      '}@media (max-width:420px){' + N + '.bios-v-panel:has(.burger) .bios-home{display:none}}@media (max-width:1023px){' +
      N + '.bios-v-panel .bios-pager{flex:0 1 auto}' + N + '.bios-v-panel .bios-pager:first-of-type{flex:1 1 auto}' +
      N + ' .bios-ptitle{padding:10px 14px 4px;font-weight:700;color:#016836}' +
      N + ' .bios-prow i{flex:1 1 auto;font-style:normal}' + N + ' .bios-prow small{flex:0 0 auto;color:#000;font-size:12.5px}' + N + ' .bios-prow.top{background:#EFECE2;font-weight:600}' +
      N + '.bios-v-panel .bios-pager:not(:has(a,.off)) .bios-cur{flex:0 1 auto;padding:0 16px}' +
      N + ' .bios-prow.now{background:#fff8d6;font-weight:700}' + N + ' .bios-prow.now span{background:#FFD100;border-color:#FFD100;color:#1c2420}}' +
    '@media print{' + N + '{display:none}}' +
    // Each section of a lab has its own bar color (Stephen, 12/21): Pre-Lab purple, In-Lab green, Post-Lab teal.
    // Gold stays on all three. The lab's own page, the home page and Metric Conversion stay green.
    // !important: some pages paint .bios-nav / .bios-menus green themselves.
    STAGE_CSS();
  document.head.appendChild(st);
  // phones: ‹ n/N Name ▾ › and a ☰ list. ?navv=off | lean | panel only to compare
  var BURGER = false, NAVV = 'menu'; try { NAVV = new URLSearchParams(location.search).get('navv') || sessionStorage.getItem('bios101.navv') || 'menu'; if (new URLSearchParams(location.search).get('navv')) sessionStorage.setItem('bios101.navv', NAVV); if (NAVV === 'off') NAVV = ''; } catch (e) { /* no storage: the default */ }
  if (NAVV === 'menu') { NAVV = 'panel'; BURGER = true; }

  // Phones and narrow windows (panel variant): a row that cannot fit becomes  ‹ [n/N Name ▾] ›  and a list under the bar.
  // cfg: kind 'steps' (arrows + n/N) or 'menu' (just a button), items [{href,label,sub,now}], idx, count, tabs [{href,label,now}], title, button
  function pagerPanel(nav, host, cfg) {
    var items = cfg.items, kind = cfg.kind;
    var pg = document.createElement('div'); pg.className = 'bios-pager';
    var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'bios-cur'; cb.setAttribute('aria-expanded', 'false'); var pid = 'biosPanel' + (cfg.burger ? 'Menu' : ''); cb.setAttribute('aria-controls', pid);
    var pv = document.createElement('a'), nx = document.createElement('a');
    pv.textContent = '‹'; nx.textContent = '›';
    var panel = document.createElement('div'); panel.className = 'bios-panel'; panel.id = pid;
    var rows = '';
    if (cfg.title) rows += '<div class="bios-ptitle">' + esc(cfg.title) + '</div>';
    if (cfg.tabs) rows += '<div class="bios-ptabs">' + cfg.tabs.map(function (g) { return '<a class="' + (g.st ? 'st-' + g.st + ' ' : '') + (g.now ? 'now' : '') + '" href="' + g.href + '">' + esc(g.label) + '</a>'; }).join('') + '</div>';
    rows += items.map(function (t, k) {
      return '<a class="bios-prow' + (t.now ? ' now' : '') + (t.top ? ' top' : '') + '" href="' + t.href + '"' + (t.now ? ' aria-current="page"' : '') + '>' + (kind === 'steps' ? '<span>' + (cfg.zero ? (k || '•') : k + 1) + '</span>' : '') + '<i>' + esc(t.label) + '</i>' + (t.sub ? '<small>' + esc(t.sub) + '</small>' : '') + '</a>';
    }).join('');
    panel.innerHTML = rows;
    function set(idx) {
      var cur = items[idx], p = items[idx - 1], n = items[idx + 1];
      if (kind === 'steps') {
        if (cfg.zero && idx === 0) cb.innerHTML = '<em>' + esc(cfg.none || cur.label) + '</em>'; else
        cb.innerHTML = '<b>' + (idx > 0 || (idx === 0 && !cfg.zero) ? (cfg.zero ? idx : idx + 1) + '/' + cfg.count : esc(cfg.fallback || '')) + '</b><em>' + (idx >= 0 ? esc(cur.label) : esc(cfg.none || 'Steps')) + '</em>';
        cb.setAttribute('aria-label', (idx > 0 || (idx === 0 && !cfg.zero) ? 'Step ' + (cfg.zero ? idx : idx + 1) + ' of ' + cfg.count + ': ' + cur.label : (idx === 0 ? cur.label : (cfg.fallback || '') + ' steps')) + '. Open the list of steps');
        [[pv, p, '‹', 'Previous step'], [nx, n, '›', 'Next step']].forEach(function (x) {
          if (x[1]) { x[0].className = ''; x[0].setAttribute('href', x[1].href); x[0].setAttribute('aria-label', x[3] + ': ' + x[1].label); x[0].removeAttribute('aria-hidden'); }
          else { x[0].className = 'off'; x[0].removeAttribute('href'); x[0].setAttribute('aria-hidden', 'true'); x[0].removeAttribute('aria-label'); }
        });
        Array.prototype.forEach.call(panel.querySelectorAll('.bios-prow'), function (r, k) { r.classList.toggle('now', k === idx); if (k === idx) r.setAttribute('aria-current', 'page'); else r.removeAttribute('aria-current'); });
      } else {
        if (cfg.burger) { cb.classList.add('burger'); cb.innerHTML = '<span aria-hidden="true">☰</span>'; cb.setAttribute('aria-label', 'Menu: labs, Metric Conversion, home'); } else { cb.innerHTML = '<em>' + esc(cfg.button) + '</em>'; cb.setAttribute('aria-label', cfg.button + '. Open the list'); }
      }
    }
    set(cfg.idx);
    if (kind === 'steps') { pg.appendChild(pv); pg.appendChild(cb); pg.appendChild(nx); } else pg.appendChild(cb);
    host.appendChild(pg); nav.appendChild(panel);
    var shut = function () { panel.classList.remove('open'); cb.setAttribute('aria-expanded', 'false'); };
    cb.addEventListener('click', function (e) {
      Array.prototype.forEach.call(nav.querySelectorAll('.bios-panel.open'), function (x) { if (x !== panel) { x.classList.remove('open'); var bb = nav.querySelector('[aria-controls="' + x.id + '"]'); if (bb) bb.setAttribute('aria-expanded', 'false'); } });
      var o = panel.classList.toggle('open'); cb.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (o) { var c = panel.querySelector('.bios-prow.now'); if (c) panel.scrollTop = Math.max(0, c.offsetTop - 120); }
    });
    document.addEventListener('click', function (e) { if (!panel.contains(e.target) && !cb.contains(e.target)) shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { shut(); cb.focus(); } });
    nav._pp = { set: set };
  }

  function burgerPanel(nav, host, labs, here) {
    var li = [{ href: BASE + 'index.html', label: 'BIOS101 home', top: true }, { href: BASE + 'metric/index.html', label: 'Metric Conversion', top: true }];
    labs.forEach(function (lab) {
      if (lab.n === '0') return;
      var sp = weekSpan(lab.week);
      li.push({ href: BASE + enc(lab.folder) + '/index.html', label: 'Lab ' + lab.n + ' · ' + lab.title, sub: sp ? sp[2] : '', now: lab === here });
    });
    pagerPanel(nav, host, { kind: 'menu', burger: true, idx: -1, items: li, title: 'Go to' });
  }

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
    var onPaper = path === BASE + PAPER, onMetric = isMetric(path);
    // Metric Conversion is a step of Lab 1, so its pages carry that lab's bar however they are opened
    // (from the lab, the home page, a bookmark), and the next step is one tap away.
    var viaLab = null;
    if (onMetric) labs.forEach(function (lab) {
      ((lab.stages || {}).pre || []).forEach(function (t) { if (!viaLab && t.href === 'metric/index.html') { viaLab = t; here = lab; onMetric = false; } });
    });
    if (!here || here.n === '0' || onMetric) paintStage(null);   // only a lab's Pre/In/Post pages get a section color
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
      if (NAVV === 'panel' || NAVV === 'lean') nav.classList.add('bios-v-' + NAVV);
      if (NAVV === 'panel') {
        var mi = METRIC.map(isNow).indexOf(true);
        pagerPanel(nav, menus, { kind: 'steps', zero: true, idx: mi, count: METRIC.length - 1, fallback: 'Metric', title: 'Metric Conversion',
          items: METRIC.map(function (x) { return { href: BASE + x[1], label: x[3].replace(/^\d+ · /, '') }; }) });
        if (BURGER) burgerPanel(nav, menus, labs, here);
      }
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
        if (nav._pp) nav._pp.set(METRIC.map(isNow).indexOf(true));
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
      var STAGE = [['pre', 'Pre-Lab', 'prelab/prelab.html', ['prelab/', 'microscpy/']], ['in', 'In-Lab', 'during_lab/in-lab.html', ['during_lab/']], ['post', 'Post-Lab', 'postlab/postlab.html', ['postlab/', 'advanced/']]];
      (here.links || []).forEach(function (k) {   // a lab whose hub is at its own address (Lab 2 In-Lab)
        if (typeof k !== 'string' && /^in-lab$/i.test(k.label) && k.href.indexOf(F) === 0) { STAGE[1][2] = k.href.slice(F.length); STAGE[1][3] = [k.href.slice(F.length).split('/')[0] + '/']; }
      });
      var stages = here.stages || {}, hit = function (t) { return (t.match || [t.href]).some(function (m) { return path.indexOf(BASE + m) === 0; }); };
      var stageNow = viaLab ? STAGE[0] : null, stepNow = viaLab;
      STAGE.forEach(function (g) {   // a step listed under a stage wins; otherwise the folder decides
        (stages[g[0]] || []).forEach(function (t) { if (!stepNow && hit(t)) { stepNow = t; stageNow = g; } });
      });
      if (/\/steps\.html$/.test(path)) { stepNow = null; stageNow = null; }   // a stage's list page is no step; its folder says the stage
      if (!stageNow) STAGE.forEach(function (g) { if (!stageNow && g[3].some(function (d) { return path.indexOf(BASE + F + d) === 0; })) stageNow = g; });
      paintStage(stageNow ? stageNow[0] : null);   // the bar takes the color of the section the gold Pre/In/Post button shows
      var span1 = weekSpan(here.week);
      menus.innerHTML = '<a class="bios-labname' + (onLanding ? ' now" aria-current="page' : '') + '" href="' + BASE + enc(F) + 'index.html" title="Lab ' + esc(here.n) + ': ' + esc(here.title) + '">' +
        '<b>Lab ' + esc(here.n) + '</b>' + (span1 ? '<small>' + esc(span1[2]) + '</small>' : '') + '</a>' +
        STAGE.filter(function (g) { return stages[g[0]] || (here.links || []).some(function (k) { return k === { pre: 'prelab', 'in': 'during_lab', post: 'postlab' }[g[0]] || (typeof k !== 'string' && k.label === g[1]); }); }).map(function (g) {
          var on = g === stageNow, hub = path === BASE + F + g[2];
          var nm = g[1].split('-');   // "Pre" + "-Lab": a phone shows Pre / In / Post
          var first = (stages[g[0]] || [])[0];   // a lab with a step list: the button opens that stage's list (steps.html)
          return '<a class="bios-stage' + (on ? ' now' : '') + '"' + (hub ? ' aria-current="page"' : '') + ' href="' + BASE + enc(first ? F + g[3][0] + 'steps.html' : F + g[2]) + '">' + nm[0] + '<span class="x">-' + nm[1] + '</span></a>';
        }).join('');
      // On the lab's own page, after Post-Lab: the next lab (Stephen, 12/26). Lab 10 is the last one: no link.
      var nextLab = onLanding && labs.filter(function (l) { return +l.n === +here.n + 1; })[0], goNext = null;
      if (nextLab) {
        var span2 = weekSpan(nextLab.week);
        goNext = document.createElement('a'); goNext.className = 'bios-wk bios-nextlab';
        goNext.href = BASE + enc(nextLab.folder) + '/index.html'; goNext.title = 'Lab ' + nextLab.n + ': ' + nextLab.title;
        goNext.innerHTML = '<b>Lab ' + esc(nextLab.n) + ' →</b>' + (span2 ? '<small>' + esc(span2[2]) + '</small>' : '');
        goNext.setAttribute('aria-label', 'Next lab: Lab ' + nextLab.n + ', ' + nextLab.title);
        menus.appendChild(goNext); if (nav3) nav3.classList.add('bios-hasnext');
      }
      var steps = stageNow && stages[stageNow[0]];
      if (steps && steps.length) {
        var sub = document.createElement('div'); sub.className = 'bios-steps'; sub.setAttribute('aria-label', stageNow[1] + ' steps');
        sub.innerHTML = steps.map(function (t, k) {
          var now = t === stepNow;
          return '<a class="bios-step' + (now ? ' now" aria-current="page' : '') + '" href="' + BASE + enc(t.href) + '" title="' + esc(t.label) + '" aria-label="Step ' + (k + 1) + ': ' + esc(t.label) + '"><span>' + (k + 1) + '</span><em>' + esc(t.label) + '</em></a>';
        }).join('');
        menus.appendChild(sub);
        var stepsPanel = null;
        // steps that live on one page (address ending #name): the gold mark follows the one on the screen
        var here1 = [].filter.call(sub.children, function (a) { return a.hash && a.pathname === location.pathname; });
        if (here1.length) {
          var mark = function () {
            var on = here1.filter(function (a) { return a.hash === location.hash; })[0] || here1[0];
            here1.forEach(function (a) { a.classList.toggle('now', a === on); if (a === on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
            if (stepsPanel) { stepsPanel.set([].indexOf.call(sub.children, on)); var open = nav3.querySelector('#biosPanel'); if (open) open.classList.remove('open'); }   // the phone's step button
            if (sub.scrollWidth > sub.clientWidth) sub.scrollLeft += on.getBoundingClientRect().left - sub.getBoundingClientRect().left - sub.clientWidth / 3;
          };
          window.addEventListener('hashchange', mark); setTimeout(mark, 0);
        }
        if (nav3 && (NAVV === 'panel' || NAVV === 'lean')) nav3.classList.add('bios-v-' + NAVV);
        if (nav3 && NAVV === 'panel') {
          var idx = steps.indexOf(stepNow);
          pagerPanel(nav3, menus, {
            kind: 'steps', idx: idx, count: steps.length,
            items: steps.map(function (t) { return { href: BASE + enc(t.href), label: t.label }; }),
            tabs: STAGE.map(function (g) { var first = (stages[g[0]] || [])[0]; return { href: BASE + enc(first ? F + g[3][0] + 'steps.html' : F + g[2]), label: g[1], now: g === stageNow, st: g[0] }; }),
            fallback: stageNow[1]
          });
          stepsPanel = nav3._pp;
          if (BURGER) burgerPanel(nav3, menus, labs, here);
        }
      } else if (nav3 && NAVV === 'panel') {
        // no step list here (Labs 4-10, a lab's front page): the arrows go Pre-Lab > In-Lab > Post-Lab
        nav3.classList.add('bios-v-panel');
        var shown = STAGE.filter(function (g) { return stages[g[0]] || (here.links || []).some(function (k) { return k === { pre: 'prelab', 'in': 'during_lab', post: 'postlab' }[g[0]] || (typeof k !== 'string' && k.label === g[1]); }); });
        if (shown.length) pagerPanel(nav3, menus, {
          kind: 'steps', zero: true, idx: shown.indexOf(stageNow) + 1, count: shown.length, none: 'Pre · In · Post', title: 'Lab ' + here.n + ' · ' + here.title,
          items: [{ href: BASE + enc(F) + 'index.html', label: 'Lab ' + here.n + ' page' }].concat(shown.map(function (g) { var first = (stages[g[0]] || [])[0]; return { href: BASE + enc(first ? F + g[3][0] + 'steps.html' : F + g[2]), label: g[1] }; }))
        });
        if (goNext) menus.appendChild(goNext);   // a phone: after the Pre · In · Post button, before ☰
        if (BURGER) burgerPanel(nav3, menus, labs, here);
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
    if (nav2 && (NAVV === 'panel' || NAVV === 'lean')) nav2.classList.add('bios-v-' + NAVV);
    if (nav2 && NAVV === 'panel') {
      var li = [{ href: BASE + 'metric/index.html', label: 'Metric Conversion', top: true }];
      labs.forEach(function (lab) {
        if (lab.n === '0') return;
        var sp = weekSpan(lab.week);
        li.push({ href: BASE + enc(lab.folder) + '/index.html', label: 'Lab ' + lab.n + ' · ' + lab.title, sub: sp ? sp[2] : '', now: lab === here });
      });
      if (BURGER) burgerPanel(nav2, menus, labs, here); else pagerPanel(nav2, menus, { kind: 'menu', idx: -1, items: li, button: here ? 'Lab ' + here.n : 'Labs' });
    }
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
    // A lab's step list needs about 1024px. Pages without one keep their buttons until a phone's width.
    if (!nav.querySelector('.bios-steps')) Array.prototype.forEach.call(document.querySelectorAll('style'), function (x) {
      if (x.textContent.indexOf('1023px') > -1) x.textContent = x.textContent.split('max-width:1023px').join('max-width:760px').split('min-width:1024px').join('min-width:761px');
    });
    FIT.forEach(function (f) { nav.classList.remove(f); });
    for (var i = 0; i < FIT.length && row.scrollWidth > row.clientWidth + 1; i++) nav.classList.add(FIT[i]);
    row.classList.remove('nums');
    if (row.classList.contains('bios-steps') && row.scrollWidth > row.clientWidth + 1) row.classList.add('nums');   // numbers only, the current step keeps its name
    if (row.scrollWidth > row.clientWidth + 1) nav.classList.remove(FIT[4]);   // it swipes anyway: full names
    var cur = row.querySelector('[aria-current], .here') || row.querySelector('.now');
    if (cur) { var a = cur.getBoundingClientRect(), b = row.getBoundingClientRect(); row.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
      a = cur.getBoundingClientRect(); if (a.right > b.right - 12 || a.left < b.left) row.scrollLeft += a.left - b.left - 12; }   // never half cut off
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
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitRow);   // it can also come after load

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
    // the bar's items sit in the middle, over the page's centered column
    N + ' .bios-nav-inner{justify-content:center}' +
    '@media (min-width:1024px){' + N + ' .bios-nav-inner>.bios-menus{flex:0 1 auto;min-width:0}' + N + ' .bios-nav-inner>a.bios-review,' + N + ' .bios-nav-inner>a.bios-search,' + N + ' .bios-nav-inner>.bios-acct{margin-left:0}}' +
    '@media (max-width:1023px){' + N + '.bios-v-panel .bios-nav-inner>.bios-menus:has(.burger){flex:0 1 auto}' + N + '.bios-v-panel .bios-nav-inner>a,' + N + '.bios-v-panel .bios-nav-inner>.bios-acct{margin-left:0}}' +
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
  // ---- Open access: students do not sign in (shared/access.json "labsNeedSignIn": false) ----
  // Signed out and open, <html> gets the class "bios-open": .bios-closed-only is then hidden and .bios-open-only shown.
  var OPEN = false;
  var ost = document.createElement('style');
  ost.textContent = 'html.bios-open .bios-closed-only,html:not(.bios-open) .bios-open-only,html.bios-open .bios-nav .bios-signin{display:none!important}' +
    N + ' .bios-acct.bios-out{position:static}' + N + ' .bios-acct.bios-out .bios-me{display:flex}' +
    N + ' .bios-acct.bios-out .bios-acct-list{display:none;position:absolute;top:100%;right:4px;z-index:1003;flex-direction:column;gap:2px;width:min(290px,calc(100vw - 16px));box-sizing:border-box;padding:8px;background:#fff;color:#000;border:1px solid #e4e2da;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:500 15px/1.35 Inter,"Segoe UI",system-ui,sans-serif;text-align:left;white-space:normal}' +
    N + ' .bios-acct.bios-out.open .bios-acct-list{display:flex}' + N + ' .bios-acct-list p{margin:0;padding:4px 10px}' +
    N + ' .bios-acct.bios-out .bios-acct-list a,' + N + ' .bios-acct.bios-out .bios-acct-list button{display:flex;align-items:center;justify-content:flex-start;box-sizing:border-box;min-height:44px;width:100%;margin:0;padding:4px 10px;border:0;border-radius:6px;background:none;color:#016836;font:inherit;font-weight:700;font-size:15px;text-align:left;text-decoration:none;white-space:normal;cursor:pointer}' +
    N + ' .bios-acct.bios-out .bios-acct-list a:hover,' + N + ' .bios-acct.bios-out .bios-acct-list button:hover{background:#eef5f0}';
  document.head.appendChild(ost);

  // Only BIOS101's own names: this address is shared with other pages. Work put away for a signed-in person stays.
  var OURS = /^(bios101(?!_signout_due|_work_kept\.(?!unowned\.))[._:-]|lab([1-9]|10)[._]|nu\.(explain|proof|review|slide)\.|completed_|recall_paper_|review\.from$|party\.sound$|hubstep:|demo\.|(anabaenaSizingLab|cheekCellSizingLab|bio101_assessment_v1|uwp_lab1_metacognition|uwp_lab1_full_state|uwp_metric_train_tracks|metacognitionDiscoveryLab|cellRowChallenge|cellCompareChallenge|euk_postlab_v2(\.q)?|lipaseExperimentData|postlabGame|scenarioBestTimes)$|(carbs_lab|proteins_ch4_goals|lipids_ch5_goals|photosynthesis_ch6_goals|mitosis_ch8_goals|mitosis_ch8|meiosis_ch9|genetics_ch10)_tracker(_v2)?$)/;
  function clearWork() {
    function wipe() {
      ['localStorage', 'sessionStorage'].forEach(function (name) {
        try { var store = window[name]; Object.keys(store).forEach(function (k) { if (OURS.test(k)) store.removeItem(k); }); } catch (e) { /* storage is off */ }
      });
    }
    wipe();
    window.addEventListener('pagehide', wipe);   // some pages save again as they close
    document.addEventListener('visibilitychange', wipe);
    try { indexedDB.deleteDatabase('bios101photos'); } catch (e) { /* no photo store */ }
    location.href = BASE + 'index.html';
  }
  // The question is part of the menu, not a browser dialog
  function wireOut(box) {
    var list = box.querySelector('.bios-acct-list'), ask = list.querySelector('[data-clear]');
    list.onclick = function (e) { e.stopPropagation(); };
    ask.onclick = function () {
      list.innerHTML = '<p><b>Clear your work from this device?</b></p><p>This removes your BIOS101 answers, notes, plans and photos from this browser. It cannot be undone.</p>' +
        '<button type="button" data-yes>Yes, clear it</button><button type="button" data-no>Keep my work</button>';
      list.querySelector('[data-yes]').onclick = clearWork;
      list.querySelector('[data-no]').onclick = function () { box.removeAttribute('data-html'); box.classList.remove('open'); drawAccount(); var b = box.querySelector('.bios-me'); if (b) b.focus(); };
      list.querySelector('[data-no]').focus();
    };
  }
  function drawAccount() {
    var inner = document.querySelector('nav.bios-nav .bios-nav-inner'), s = session(), out = OPEN && !s;
    document.documentElement.classList.toggle('bios-open', out);
    if (!inner) return;
    var box = inner.querySelector('.bios-acct');
    if (!out && inner.querySelector('.bios-signin')) { if (box) box.remove(); return; }   // the home page has its own button
    if (!box) { box = document.createElement('div'); box.className = 'bios-acct'; inner.appendChild(box); }
    var html;
    box.classList.toggle('bios-out', out);
    if (out) {
      var acc = HERE === BASE + 'account/' || HERE === BASE + 'account/index.html';
      html = '<button type="button" class="bios-me" aria-expanded="false" aria-label="My work on this device">My work ▾</button>' +
        '<div class="bios-acct-list"><p>Your work is saved on this device.</p><button type="button" data-clear>Clear my work from this device</button>' +
        (acc ? '' : '<a href="' + BASE + 'account/index.html?next=' + encodeURIComponent(location.href) + '">Instructor sign in</a>') + '</div>';
    }
    else if (!s) html = HERE === BASE + 'account/' || HERE === BASE + 'account/index.html' ? '' : '<a href="' + BASE + 'account/index.html?next=' + encodeURIComponent(location.href) + '">Sign in</a>';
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
    if (out) wireOut(box);
    fitRow();
  }
  // The "All steps" list of a lab page closes when you tap anywhere else, or press Esc (Stephen 12/22)
  var STEPS_OPEN = '#stepsMenu[open], details.hs-menu[open]';
  document.addEventListener('pointerdown', function (e) {
    document.querySelectorAll(STEPS_OPEN).forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll(STEPS_OPEN).forEach(function (d) { d.open = false; d.querySelector('summary').focus(); });
  });
  // On a phone the button can sit on the left: move the open list so it stays on the screen
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.open || !d.matches || !d.matches(STEPS_OPEN)) return;
    var list = d.querySelector('div'); if (!list) return;
    list.style.right = '';
    var r = list.getBoundingClientRect(), max = document.documentElement.clientWidth - 8;
    if (r.left < 8) list.style.right = (r.left - 8) + 'px';
    else if (r.right > max) list.style.right = (r.right - max) + 'px';
  }, true);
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
    fetch(BASE + 'shared/access.json').then(function (r) { return r.json(); }).then(function (a) {
      OPEN = a.labsNeedSignIn === false; drawAccount();
      if (NEVER || a.labsNeedSignIn !== true || !(a.labPages || []).some(function (d) { return HERE.indexOf(BASE + d) === 0; })) return;
      if (!session()) return toSignIn();
      return asked.then(function () { if (!session()) toSignIn(); });
    }).catch(function () { /* no list: the page stays open */ });
  }

  // A study round of My Study Plan is running: its minutes stay under the menu (shared/round-bar.js)
  function roundBar() {
    try {
      if (window.BIOS101Round || document.getElementById('round-js') || !localStorage.getItem('bios101.studyPlan.run')) return;
      var s = document.createElement('script'); s.id = 'round-js'; s.src = BASE + 'shared/round-bar.js?v=1'; document.body.appendChild(s);
    } catch (e) { /* storage is off: no round */ }
  }

  // Search, on every page's bar (Stephen, 12/27/2026)
  function searchLink() {
    var inner = document.querySelector('nav.bios-nav .bios-nav-inner');
    if (!inner || inner.querySelector('.bios-search')) return;
    var st = document.createElement('style'), N = 'nav.bios-nav';
    // a solid gold button, so it can be seen on every color of bar
    st.textContent = N + ' a.bios-search{flex:0 0 auto;align-self:center;display:flex;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;min-width:44px;height:36px;margin:0 4px 0 auto;padding:0 12px;border-radius:18px;background:#FFD100;color:#111;font:800 15px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap}' +
      N + ' a.bios-search svg{width:17px;height:17px;flex:none}' + N + ' a.bios-search:hover{background:#fff}' + N + ' a.bios-search:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      N + ' a.bios-search ~ .bios-acct{margin-left:0}@media (max-width:640px){' + N + ' a.bios-search{margin-right:2px;padding:0 7px;gap:3px;font-size:12.5px}' + N + ' a.bios-search svg{width:13px;height:13px}}@media (max-width:480px){' + N + ' a.bios-search{width:44px;padding:0;gap:0;font-size:0}' + N + ' a.bios-search svg{width:19px;height:19px}}' +
      '@media print{' + N + ' a.bios-search{display:none}}';
    document.head.appendChild(st);
    var a = document.createElement('a');
    a.className = 'bios-search'; a.title = 'Search all the labs'; a.setAttribute('aria-label', 'Search'); a.href = BASE + 'search.html'; a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>Search';
    if (HERE === BASE + 'search.html') a.setAttribute('aria-current', 'page');
    var at = inner.querySelector('.bios-acct, .bios-signin');
    inner.insertBefore(a, at);
    // Review: today's spaced repetition (review.html), beside Search
    var rs = document.createElement('style');
    rs.textContent = N + ' a.bios-review{flex:0 0 auto;align-self:center;display:flex;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;min-width:44px;height:36px;margin:0 6px 0 auto;padding:0 12px;border:2px solid #FFD100;border-radius:18px;color:#FFD100;font:800 15px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap}' +
      N + ' a.bios-review svg{width:16px;height:16px;flex:none}' + N + ' a.bios-review:hover,' + N + ' a.bios-review[aria-current]{background:#FFD100;color:#111}' + N + ' a.bios-review:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      N + ' a.bios-review ~ a.bios-search{margin-left:0}@media (max-width:640px){' + N + ' a.bios-review{margin-right:3px;padding:0;min-width:36px;width:36px;font-size:0;gap:0}' + N + ' a.bios-review svg{width:19px;height:19px}}@media print{' + N + ' a.bios-review{display:none}}';
    document.head.appendChild(rs);
    var r = document.createElement('a');
    r.className = 'bios-review'; r.href = BASE + 'review.html'; r.title = 'Today’s review'; r.setAttribute('aria-label', 'Review');
    r.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></svg>Review';
    if (HERE === BASE + 'review.html') r.setAttribute('aria-current', 'page');
    inner.insertBefore(r, a);
    fitRow();
  }
  // A search result can name a step (?step=3) on the pages that do not read it themselves
  function openStep() {
    var m = /[?&]step=(\d+)/.exec(location.search), tries = 0;
    if (m && !window.LabBench && typeof window.nextStep === 'function' && document.getElementById('step' + m[1])) {
      window.nextStep(+m[1]); history.replaceState(history.state, '', location.pathname + location.hash); return;
    }
    if (!m || !window.LabBench || /[?&]at=/.test(location.search)) return;   // ?step=2&at=s1 names one item too: mastery.js opens it, and a click on the step here would lose it
    (function go() {
      var b = document.querySelector('#stepsList [data-go="' + (m[1] - 1) + '"]');
      if (b) { b.click(); history.replaceState(history.state, '', location.pathname + location.hash); } else if (++tries < 40) setTimeout(go, 150);
    })();
  }

  // "Continue where I left off" (index.html): remember the lab page and step last open, on this device
  function lastPlace() {
    var path = location.pathname, plain = path; try { plain = decodeURIComponent(path); } catch (e) { /* keep it */ }
    plain = plain.slice(BASE.length);
    if (!/^(0\d|10)_|^metric\//.test(plain) || /^[^/]+\/(index\.html)?$/.test(plain)) return;   // lab pages only, not a lab's front page
    var was = '';
    function keep() {
      var n = 0, name = '', b;
      if (window.__mastery) { n = window.__mastery.S().step + 1; name = (window.__mastery.STEPS[n - 1] || {}).name || ''; }
      else if ((b = document.querySelector('#stepsList [aria-current][data-go]'))) { n = +b.getAttribute('data-go') + 1; name = (document.getElementById('stepName') || {}).textContent || ''; }
      else if ((b = document.querySelector('.section.active[id^=step], .step-section.active[id^=step]'))) { n = +b.id.slice(4); }
      var h = document.querySelector('h1'), title = ((h && h.textContent) || document.title).replace(/\s+/g, ' ').trim().slice(0, 60);
      var lab = /^(\d\d)_/.exec(plain);
      var x = { href: path + (n > 1 ? (window.Bench4 ? '#step-' + n : '?step=' + n) : ''), lab: lab ? +lab[1] : 1, title: title, step: n > 1 ? n : 0, name: n > 1 ? name.slice(0, 60) : '' };
      var j = JSON.stringify(x);
      if (j !== was) { was = j; try { localStorage.setItem('bios101.last', j); } catch (e) { /* private window */ } }
    }
    setTimeout(keep, 1200);
    document.addEventListener('click', function () { setTimeout(keep, 300); }, true);
    window.addEventListener('pagehide', keep);
  }

  function start() {
    ensureBar();
    var gp = location.pathname; try { gp = decodeURIComponent(gp); } catch (e) { /* keep it */ }
    paintStage(guessStage(gp));   // the section color at once, from the folder
    fullBleed();
    account();
    searchLink();
    openStep();
    lastPlace();
    roundBar(); window.addEventListener('storage', function (e) { if (e.key === 'bios101.studyPlan.run') roundBar(); });
    var home = document.querySelector('.bios-home');
    if (home) home.href = BASE + 'index.html';
    fetch(BASE + 'shared/labs.json').then(function (r) { return r.json(); }).then(build).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

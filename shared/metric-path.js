/* BIOS101 Metric Path: one front door for metric conversion, used in every lab.
   - metric/index.html has <main id="metric-path">: the 6 steps, check marks and one "Your next step" button.
   - Each of the 6 metric pages loads this file too: a slim strip at the top ("Metric Path · Step 3 of 6")
     and one at the bottom ("✓ Done. Next: ... →" or "I finished this").
   - Check marks come from what the pages already save on this device (and, when signed in, from the account).
     A step with nothing saved (the MCAT chart) is checked by the student's own tap, saved as bios101.metricPath. */
(function () {
  var BASE = '/101Labs/', P = BASE + '01_Science_of_Biology/', KEY = 'bios101.metricPath', GOAL = 5;

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  // right answers on one level of a tool: this device's history, or the account's (loaded on the path page and the tool page)
  function right(tool, level) {
    var h = read('bios101.mastery.' + tool + '.' + level), here = Array.isArray(h) ? h.filter(function (x) { return x && x.ok; }).length : 0;
    var acct = 0;
    try { if (window.BIOS101Mastery) acct = BIOS101Mastery.status(tool, level).correct; } catch (e) { /* signed out */ }
    return Math.max(here, acct);
  }

  var STEPS = [
    { id: 'prefixes', name: 'Learn the 5 prefixes', page: P + 'prelab/MetricGames.html#words', match: /prelab\/MetricGames\.html$/,
      what: 'Metric Games: Word Challenge.', why: 'The lab manual says to memorize these (★).', size: 'about 10 min', goal: GOAL + ' right in Word Challenge',
      count: function () { return right('metric-games', 'words'); } },
    { id: 'find1', name: 'Find the 1', page: P + 'prelab/FindThe1.html', match: /prelab\/FindThe1\.html$/,
      what: 'Find the 1 in the conversion tables.', why: 'The train track starts from these tables.', size: 'about 5 min', goal: 'Finish one game (10 finds)',
      count: function () { return read('bios101-find1-best') ? GOAL : 0; } },
    { id: 'level1', name: 'Train Track Level 1', page: P + 'prelab/traintrack.html?level=1', match: /prelab\/traintrack\.html$/, level: 'easy',
      what: 'Watch the Level 1 video. Then practice.', why: '1 step: a prefix to the base unit, or back.', size: 'video 7 min + practice', goal: GOAL + ' right on Level 1',
      count: function () { return right('traintrack', 'easy'); } },
    { id: 'level2', name: 'Train Track Level 2', page: P + 'prelab/traintrack.html?level=2', match: /prelab\/traintrack\.html$/, level: 'medium',
      what: 'Watch the Level 2 video. Then practice.', why: '2 steps: back to the base, then out to the new prefix.', size: 'video 7 min + practice', goal: GOAL + ' right on Level 2',
      count: function () { return right('traintrack', 'medium'); } },
    { id: 'advanced', name: 'Advanced Train Track', page: P + 'advanced/TrainTrackAdv.html', match: /advanced\/TrainTrackAdv\.html$/, optional: true,
      what: 'Parts 1, 2 and 3.', why: 'Units with a top and a bottom, such as mg/mL.', size: 'video + practice', goal: GOAL + ' right in each Part',
      count: function () { return Math.min(right('traintrack-adv', 'easy'), right('traintrack-adv', 'medium'), right('traintrack-adv', 'hard')); } },
    { id: 'mcat', name: 'MCAT Prefix Chart', page: P + 'prelab/Metric.html', match: /prelab\/Metric\.html$/, optional: true,
      what: 'Giga to Pico, with MCAT examples.', why: 'For students getting ready for the MCAT.', size: 'you choose', goal: 'Tap the circle when you are done' }
  ];
  var REQUIRED = STEPS.filter(function (s) { return !s.optional; });

  function marks() { var m = read(KEY); return (m && m.marks) || {}; }
  function setMark(id, on) { var m = marks(); if (on) m[id] = 1; else delete m[id]; try { localStorage.setItem(KEY, JSON.stringify({ marks: m })); } catch (e) { /* private window */ } }
  function auto(s) { return !!s.count; }
  function isDone(s) { return auto(s) ? s.count() >= GOAL : !!marks()[s.id]; }
  function nextStep() { return REQUIRED.filter(function (s) { return !isDone(s); })[0] || STEPS.filter(function (s) { return !isDone(s); })[0] || null; }
  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function progressText(s) {
    if (!auto(s)) return isDone(s) ? '✓ done' : '';
    if (s.id === 'find1') return isDone(s) ? '✓ done' : 'not yet';
    return isDone(s) ? '✓ done' : Math.min(s.count(), GOAL) + ' of ' + GOAL + ' right';
  }

  /* ---------- the Metric Path page ---------- */
  function pathPage(root) {
    function draw() {
      var nx = nextStep(), doneReq = REQUIRED.filter(isDone).length, i = nx ? STEPS.indexOf(nx) : -1;
      var head = nx
        ? '<p class="mp-label">Your next step' + (nx.optional ? ' (optional)' : '') + '</p><h2>Step ' + (i + 1) + ': ' + esc(nx.name) + '</h2>' +
          '<p>' + esc(nx.what) + '<span class="mp-size">' + esc(nx.size) + ' · Done when: ' + esc(nx.goal) + '</span></p>' +
          '<a class="mp-go" href="' + nx.page + '">' + (doneReq || i ? 'Continue' : 'Start') + ' →</a>'
        : '<p class="mp-label">✓ All 6 steps</p><h2>You finished the Metric Path.</h2><p>Come back any time to practice.</p>';
      function row(s) {
        var n = STEPS.indexOf(s) + 1, d = isDone(s), a = auto(s);
        return '<li' + (s === nx ? ' class="now"' : '') + '>' +
          (a ? '<span class="mp-check" aria-hidden="true" data-done="' + d + '">' + (d ? '✓' : n) + '</span>'
             : '<button type="button" class="mp-check" data-mark="' + s.id + '" aria-pressed="' + d + '" aria-label="' + esc(s.name) + (d ? ': done' : ': mark done') + '">' + (d ? '✓' : n) + '</button>') +
          '<a href="' + s.page + '"><span><b>' + esc(s.name) + '</b><small>' + esc(s.why) + '</small></span><small class="mp-state">' + esc(progressText(s) || s.size) + '</small></a></li>';
      }
      root.innerHTML = '<p class="mp-kicker">Used in every lab</p><h1>Metric Path</h1>' +
        '<p class="mp-count">' + doneReq + ' of ' + REQUIRED.length + ' required steps done</p>' +
        '<div class="mp-bar" aria-hidden="true"><i style="width:' + Math.round(100 * doneReq / REQUIRED.length) + '%"></i></div>' +
        '<section class="mp-next" aria-live="polite">' + head + '</section>' +
        '<h2 class="mp-h">Required: steps 1 to 4</h2><ol class="mp-list">' + REQUIRED.map(row).join('') + '</ol>' +
        '<h2 class="mp-h">Go further (optional)</h2><p class="mp-note">Finish steps 1 to 4 first.</p><ol class="mp-list" start="5">' + STEPS.filter(function (s) { return s.optional; }).map(row).join('') + '</ol>' +
        '<p class="mp-note">Check marks fill in by themselves from your practice. They are saved on this device' +
        (window.BIOS101 && BIOS101.getSession && BIOS101.getSession() ? ' and in your account.' : '. <a href="' + BASE + 'account/index.html">Sign in</a> to keep them on any device.') + '</p>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mark]'); if (!b) return;
      setMark(b.dataset.mark, !marks()[b.dataset.mark]); draw();
      var again = root.querySelector('[data-mark="' + b.dataset.mark + '"]'); if (again) again.focus({ preventScroll: true });
    });
    addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
    draw();
    // signed in: pull the account's history so the marks follow the student to any device
    if (window.BIOS101Mastery && window.BIOS101 && BIOS101.getSession && BIOS101.getSession()) {
      var jobs = [['metric-games', 'words'], ['traintrack', 'easy'], ['traintrack', 'medium'], ['traintrack-adv', 'easy'], ['traintrack-adv', 'medium'], ['traintrack-adv', 'hard']];
      Promise.all(jobs.map(function (j) { return BIOS101Mastery.loadRemote(j[0], j[1]); })).then(draw, function () {});
    }
  }

  /* ---------- the strips on a metric page ---------- */
  var CSS = ':host{all:initial;display:block;width:100%}*{box-sizing:border-box}' +
    '.in{font:17px/1.4 "Open Sans","Segoe UI",system-ui,sans-serif;color:#2b2b27;max-width:720px;margin:0 auto;padding:2px 14px}' +
    '.top{background:#fff8e1;border-bottom:1px solid #f0d98a}.top .in{display:flex;justify-content:space-between;align-items:center;gap:12px}' +
    '.end{background:#fff8e1;border-top:3px solid #FFB71B}.end .in{padding:16px 14px 24px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between}' +
    'p{margin:0}a,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;font:inherit;font-weight:700;color:#00502f;text-decoration:none}' +
    '.go{padding:8px 18px;border:2px solid #016836;border-radius:8px;background:#016836;color:#fff;cursor:pointer}' +
    'a:focus-visible,button:focus-visible{outline:3px solid #C65C2D;outline-offset:2px}small{font-size:.88rem;text-align:right}@media print{:host{display:none}}';
  function strip(cls) {
    var host = document.createElement('div'), r = host.attachShadow({ mode: 'open' });
    host.className = 'metric-path-strip';
    r.innerHTML = '<style>' + CSS + '</style><div class="' + cls + '"><div class="in"></div></div>';
    return { host: host, box: r.querySelector('.in') };
  }
  function here() {   // which step this page is; Train Track is steps 3 and 4, told apart by its level box
    var path = decodeURIComponent(location.pathname), all = STEPS.filter(function (s) { return s.match.test(path); });
    if (all.length < 2) return all[0];
    var sel = document.getElementById('difficulty-selector'), lv = sel ? sel.value : 'easy';
    return all.filter(function (s) { return s.level === lv; })[0] || all[0];
  }
  function stripsOn() {
    if (/[?&]from=/.test(location.search)) return;          // Train Track opened for a lab measurement goes back by itself
    if (document.querySelector('.lab-path-strip')) return;   // opened from a lab's own path: that path leads
    var home = BASE + 'metric/index.html', top = strip('top'), end = strip('end'), was = '';
    // Metric Games: the strips step aside while another game is played; Word Challenge (this step's own game) keeps them
    var st = document.createElement('style'); st.textContent = 'body.in-game:not(:has(#wordsGame.open)) .metric-path-strip{display:none}'; document.head.appendChild(st);
    var nav = document.querySelector('.bios-nav');
    if (nav) nav.insertAdjacentElement('afterend', top.host); else document.body.insertBefore(top.host, document.body.firstChild);
    document.body.appendChild(end.host);
    function draw() {
      var s = here(); if (!s) return;
      var n = STEPS.indexOf(s) + 1, d = isDone(s), state = s.id + d + (auto(s) ? s.count() : '');
      if (state === was) return;
      was = state;
      top.box.innerHTML = '<a href="' + home + '">← Metric Path</a><small>Step ' + n + ' of 6' + (s.optional ? ' (optional)' : '') + ': ' + esc(s.name) + '</small>';
      if (!d) {
        end.box.innerHTML = auto(s)
          ? '<p><b>Step ' + n + ':</b> ' + esc(s.goal) + '<br><small style="text-align:left">' + esc(progressText(s)) + '</small></p><a href="' + home + '">Metric Path</a>'
          : '<p><b>Step ' + n + ':</b> ' + esc(s.name) + '</p><button type="button" class="go">I finished this</button>';
        return;
      }
      var after = STEPS[n];   // the next step in order
      end.box.innerHTML = '<p role="status"><b>✓ Step ' + n + ' done.</b></p>' +
        (after ? '<a class="go" href="' + after.page + '">Next: ' + esc(after.name) + (after.optional ? ' (optional)' : '') + ' →</a>'
               : '<a class="go" href="' + home + '">Back to the Metric Path →</a>');
    }
    end.box.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      var s = here(); setMark(s.id, true); draw();
      var a = end.box.querySelector('a'); if (a) a.focus({ preventScroll: true });
    });
    draw(); setInterval(draw, 1000);
  }

  window.BIOS101MetricPath = { steps: STEPS, isDone: isDone, next: nextStep, required: REQUIRED };
  var root = document.getElementById('metric-path');
  if (root) pathPage(root);
  else if (here()) {
    // a lab path (Lab 1 sample) may add its own strips a moment after the page loads: let it go first
    var lab = false; try { lab = !!sessionStorage.getItem('bios101.path'); } catch (e) { /* no lab path */ }
    // no lab path: add the strips at once, before a game or video lays itself out
    if (!lab) stripsOn();
    else { var go = function () { setTimeout(stripsOn, 900); }; if (document.readyState === 'complete') go(); else addEventListener('load', go); }
  }
})();

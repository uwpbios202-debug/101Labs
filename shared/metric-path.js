/* BIOS101 Metric Conversion (metric/ page, "Metric Path" in code): one front door for metric conversion, used in every lab.
   - metric/index.html has <main id="metric-path">: the 6 steps, check marks and the next step highlighted.
   - Each of the 6 metric pages loads this file too: a slim strip at the top ("← Metric Conversion · Level 1 · step 3 of 6")
     and one at the bottom ("✓ Done. Next: ... →" or "I finished this").
   - Check marks come from what the pages already save on this device (and, when signed in, from the account).
     The MCAT step is checked when one of its question sets is finished, or by the student's own tap, saved as bios101.metricPath. */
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
    { id: 'prefixes', group: 'Foundations', name: 'Memorize the 5 prefixes', page: P + 'prelab/MetricGames.html', match: /prelab\/MetricGames\.html$/, noTop: true,   // the navbar already says where you are (Stephen, 12/18)
      what: 'Metric Games: pick any game. Word Challenge (⭐) counts for this step.', why: 'The lab manual says to memorize these (★).', size: 'about 10 min', goal: GOAL + ' right in Word Challenge',
      count: function () { return right('metric-games', 'words'); } },
    { id: 'find1', group: 'Foundations', name: 'Find the 1', page: P + 'prelab/FindThe1.html', match: /prelab\/FindThe1\.html$/, hideTitle: 'h1',
      what: 'Find the 1 in the conversion tables.', why: 'The train track starts from these tables.', size: 'about 5 min', goal: 'Finish one game (10 finds)',
      count: function () { return read('bios101-find1-best') ? GOAL : 0; } },
    { id: 'level1', group: 'Level 1', name: 'Train Track Level 1', page: P + 'prelab/traintrack.html?level=1', match: /prelab\/traintrack\.html$/, level: 'easy',
      what: 'Watch the Level 1 video. Then practice.', why: '1 step: a prefix to the base unit, or back.', size: 'video 7 min + practice', goal: GOAL + ' right on Level 1',
      count: function () { return right('traintrack', 'easy'); } },
    { id: 'level2', group: 'Level 2', name: 'Train Track Level 2', page: P + 'prelab/traintrack.html?level=2', match: /prelab\/traintrack\.html$/, level: 'medium',
      what: 'Watch the Level 2 video. Then practice.', why: '2 steps: back to the base, then out to the new prefix.', size: 'video 7 min + practice', goal: GOAL + ' right on Level 2',
      count: function () { return right('traintrack', 'medium'); } },
    { id: 'advanced', group: 'Advanced', name: 'Advanced Train Track', page: P + 'advanced/TrainTrackAdv.html', match: /advanced\/TrainTrackAdv\.html$/, optional: true,
      what: 'Parts 1, 2 and 3.', why: 'Units with a top and a bottom, such as mg/mL.', size: 'video + practice', goal: GOAL + ' right in each Part',
      count: function () { return Math.min(right('traintrack-adv', 'easy'), right('traintrack-adv', 'medium'), right('traintrack-adv', 'hard')); } },
    { id: 'mcat', group: 'MCAT', name: 'MCAT-style practice', page: P + 'prelab/Metric.html', match: /prelab\/Metric\.html$/, optional: true,
      what: '20 MCAT-style questions, no calculator. Giga to Pico chart.', why: 'For students getting ready for the MCAT.', size: 'about 30 min', goal: 'Finish one question set',
      // done when one set is finished on this page (it saves the best score of each set), or by the student's own tap
      finished: function () { var b = read('bios101.mcatStyle.v1'); return !!b && Object.keys(b).length > 0; } }
  ];
  var REQUIRED = STEPS.filter(function (s) { return !s.optional; });

  function marks() { var m = read(KEY); return (m && m.marks) || {}; }
  function setMark(id, on) { var m = marks(); if (on) m[id] = 1; else delete m[id]; try { localStorage.setItem(KEY, JSON.stringify({ marks: m })); } catch (e) { /* private window */ } }
  function auto(s) { return !!s.count; }
  function isDone(s) { return auto(s) ? s.count() >= GOAL : !!marks()[s.id] || !!(s.finished && s.finished()); }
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
      var nx = nextStep(), doneReq = REQUIRED.filter(isDone).length;
      // no card for the next step: its row is highlighted and says Start (Stephen, 12/18)
      var finished = nx ? '' : '<section class="next"><p class="label">✓ All 6 steps</p><h2>You finished Metric Conversion.</h2><p>Come back any time to practice.</p></section>';
      function row(s) {
        var n = STEPS.indexOf(s) + 1, d = isDone(s), a = auto(s), st = progressText(s);
        return '<li' + (s === nx ? ' class="now"' : '') + '>' +
          (a ? '<span class="check" aria-hidden="true" data-n="' + n + '" data-done="' + d + '"></span>'
             : '<button type="button" class="check" data-n="' + n + '" data-mark="' + s.id + '" aria-pressed="' + d + '" aria-label="' + esc(s.name) + (d ? ': done' : ': mark done') + '"></button>') +
          '<a href="' + s.page + '"><span><b>' + esc(s.name) + '</b><small>' + esc(s.why) + '</small></span><span class="state' + (d ? ' done' : '') + '">' + esc(st ? st.replace(' right', '') : s.size) + (s === nx ? ' <em>' + (s.count && s.count() ? 'Continue' : 'Start') + ' →</em>' : '') + '</span></a></li>';
      }
      var groups = [], seen = {};
      STEPS.forEach(function (s) { if (!seen[s.group]) { seen[s.group] = []; groups.push(s.group); } seen[s.group].push(s); });
      var PAPER = { 'Level 1': 1, 'Level 2': 2 };   // the notebook version of each level (prelab/OnPaper.html)
      var NOTE = { Foundations: 'steps 1–2', 'Level 1': 'step 3 · 1 step conversions', 'Level 2': 'step 4 · 2 step conversions', Advanced: 'optional · step 5', MCAT: 'optional · step 6' };
      root.innerHTML = '<p class="kicker">Used in every lab</p><h1>Metric Conversion</h1>' +
        '<div class="bar" aria-hidden="true"><i style="width:' + Math.round(100 * doneReq / REQUIRED.length) + '%"></i></div>' +
        '<p class="muted">' + doneReq + ' of ' + REQUIRED.length + ' required steps done</p>' +
        finished +
        groups.map(function (g) {
          return (g === 'Advanced' ? '<p class="sub go-further">Go further <span>· optional, after Level 2</span></p>' : '') +
            '<p class="sub">' + esc(g) + ' <span>· ' + NOTE[g] + '</span></p><ol class="steps" start="' + (STEPS.indexOf(seen[g][0]) + 1) + '">' + seen[g].map(row).join('') + '</ol>' +
            (PAPER[g] ? '<p class="paper-link"><a href="' + P + 'prelab/OnPaper.html?level=' + PAPER[g] + '">📝 ' + esc(g) + ' on paper</a> <span>· in your notebook</span></p>' : '');
        }).join('') +
        '<p class="note">Check marks fill in from your practice, saved on this device' +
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
    '.in{font:400 14px/1.35 Inter,"Segoe UI Variable Text","Segoe UI",-apple-system,Roboto,Arial,sans-serif;color:#1c2420;max-width:720px;margin:0 auto;padding:0 12px;-webkit-font-smoothing:antialiased}' +
    '.top{background:#fbf7ea;border-bottom:1px solid #eee3c2}.top .in{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}' +
    '.top a{justify-self:start}.top small{justify-self:end}.top b{font-size:16px;font-weight:700;color:#016836;white-space:nowrap}' +
    '.one{display:inline-grid;place-items:center;width:1.35em;height:1.35em;margin-left:3px;border:2px solid #c0392b;border-radius:50%;color:#c0392b;line-height:1}' +
    '.n{display:none}@media (max-width:560px){.w{display:none}.n{display:inline}}' +
    '.end{background:none;border-top:1px solid #e4e2da}.end .in{padding:4px 12px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:flex-end}.end p{margin-right:auto;font-size:13px}' +
    'p{margin:0}a,button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:44px;font:inherit;font-weight:600;color:#016836;text-decoration:none}' +
    '.go{padding:0 14px;border:0;border-radius:8px;background:#016836;color:#fff;cursor:pointer;font-size:14px}' +
    'a:focus-visible,button:focus-visible{outline:2px solid #C65C2D;outline-offset:2px}small{font-size:.8rem;color:#5f6b64;text-align:right}.who{display:inline;min-height:0;font-size:12px;font-weight:600;line-height:1.2}.top small{line-height:1.25}@media print{:host{display:none}}';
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
    if (!document.querySelector('link[href*="family=Inter"]')) { var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap'; document.head.appendChild(f); }
    var home = BASE + 'metric/index.html', top = strip('top'), end = strip('end'), was = '';
    // Metric Games: the strips step aside while another game is played; Word Challenge (this step's own game) keeps them
    var st = document.createElement('style'); st.textContent = 'body.in-game:not(:has(#wordsGame.open)) .metric-path-strip{display:none}'; document.head.appendChild(st);
    var first = here();
    if (first && first.hideTitle) { var ht = document.querySelector(first.hideTitle); if (ht) ht.style.display = 'none'; }
    var nav = document.querySelector('.bios-nav');
    if (first && first.noTop) { /* no top strip on this page */ }
    else if (nav) nav.insertAdjacentElement('afterend', top.host); else document.body.insertBefore(top.host, document.body.firstChild);
    document.body.appendChild(end.host);
    function draw() {
      var s = here(); if (!s) return;
      // who is signed in lives on this strip, so the separate account bar steps aside (Stephen, 12/19)
      var ab = document.querySelector('.bios101-account-bar'); if (ab && !first.noTop) ab.style.display = 'none';
      var ss = null; try { ss = window.BIOS101 && BIOS101.getSession && BIOS101.getSession(); } catch (e) { /* signed out */ }
      var who = ss && ss.token ? '<a class="who" href="' + BASE + 'account/index.html">' + esc(ss.name || ss.email) + ' · saved</a>'
        : '<a class="who" href="' + esc(window.BIOS101 && BIOS101.accountUrl ? BIOS101.accountUrl() : BASE + 'account/index.html') + '">Sign in to save</a>';
      var n = STEPS.indexOf(s) + 1, d = isDone(s), state = s.id + d + (auto(s) ? s.count() : '') + who;
      if (state === was) return;
      was = state;
      var title = s.id === 'find1' ? 'Find the <span class="one">1</span>' : esc(s.name);
      top.box.innerHTML = '<a href="' + home + '" aria-label="Back to Metric Conversion">← <span class="w">Metric Conversion</span><span class="n">Steps</span></a>' +
        '<b>' + title + '</b><small><span class="w">' + esc(s.group) + ' · </span>' + n + ' of 6' + (s.optional ? ' · optional' : '') + (first.noTop ? '' : '<br>' + who) + '</small>';
      if (!d) {
        end.box.innerHTML = auto(s)
          ? '<p><b>Step ' + n + ':</b> ' + esc(s.goal) + '<br><small style="text-align:left">' + esc(progressText(s)) + '</small></p><a href="' + home + '">All steps</a>'
          : '<p><b>Step ' + n + ':</b> ' + esc(s.name) + '</p><button type="button" class="go">I finished this</button>';
        return;
      }
      var after = STEPS[n];   // the next step in order
      end.box.innerHTML = '<p role="status"><b>✓ Step ' + n + ' done.</b></p>' +
        (after ? '<a class="go" href="' + after.page + '">Next: ' + esc(after.name) + (after.optional ? ' (optional)' : '') + ' →</a>'
               : '<a class="go" href="' + home + '">Back to Metric Conversion →</a>');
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

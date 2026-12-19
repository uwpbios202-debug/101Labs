/* BIOS101 insights: plain-language labels and the two views built on the saved attempts.
 *   BIOS101Insights.renderStudent(el, data)  data = BIOS101.myErrors()
 *   BIOS101Insights.renderClass(el, data)    data = BIOS101.classErrors()   (instructors)
 * Pure display code; all numbers come from the database functions in supabase/bios101-insights.sql.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BIOS101Insights = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var ACT = { traintrack: 'Metric train track', 'traintrack-adv': 'Train track (advanced)', 'metric-games': 'Metric games' };
  var LVL = { easy: 'Level 1', medium: 'Level 2', hard: 'Level 3' };
  var ERR = {
    direction: 'Moved the decimal the wrong way',
    no_conversion: 'Gave back the starting number',
    off_by_one: 'Off by one power of ten',
    power_slip: 'Power of ten off by two or more',
    digits: 'Right power of ten, digits changed',
    format_mismatch: 'Scientific and decimal answers disagree',
    unreadable: 'Answer could not be read',
    other: 'Other',
    unclassified: 'Not classified (older check)'
  };
  // What a student should do about it.
  var STUDENT_TIP = {
    direction: 'Before you answer, ask: does the unit get smaller or bigger? A smaller unit means more of them, so the number gets bigger.',
    no_conversion: 'When the unit changes, the number must change too. Write the full line: 5.2 nm = ___ cm.',
    off_by_one: 'Count the steps between the two prefixes one at a time, pointing at each rung of the prefix table.',
    power_slip: 'Count the powers of ten between the two units carefully. Counting steps on the prefix table is safer than subtracting exponents.',
    digits: 'Moving the decimal never changes the digits. Re-copy the number you started with.',
    format_mismatch: 'Check which of your two answers is right, then fix the other one.',
    unreadable: 'Type answers like 1.5e5, 1.5 x 10^5, or 150000.'
  };
  // What an instructor can do in a couple of minutes of lab time. Wording is advice, not a diagnosis.
  var TEACH_TIP = {
    direction: 'Ask the room: "does the unit get smaller or bigger?" Smaller unit, more of them, bigger number. Show 1 m of string next to 100 cm.',
    no_conversion: 'Students are changing the unit but not the number. Have them write the whole equation: 5.2 nm = ___ cm.',
    off_by_one: 'Usually a counting slip. Have them count rungs on the prefix table with a finger instead of in their head.',
    power_slip: 'Often a sign problem when subtracting negative exponents. Teach counting steps on the prefix table first.',
    digits: 'Arithmetic or copying slip: moving a decimal never changes the digits.',
    format_mismatch: 'Practise scientific to decimal and back as a separate skill.',
    unreadable: 'Show the accepted answer formats on the board (1.5e5, 1.5 x 10^5, 150000).'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function act(a) { return ACT[a] || a; }
  function lvl(l, a) { var n = LVL[l] || l; return a === 'traintrack-adv' ? String(n).replace('Level', 'Part') : n; }   // the Advanced page has Parts
  function err(e) { return ERR[e] || e; }
  function when(t) { return t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function bar(p, color) { return '<div class="ins-bar"><span style="width:' + Math.max(2, p) + '%;background:' + (color || '#016836') + '"></span></div>'; }

  var CSS = '.ins-bar{background:#e8e8e8;border-radius:6px;height:10px;overflow:hidden;min-width:80px}.ins-bar span{display:block;height:100%}' +
    '.ins-row{display:grid;grid-template-columns:minmax(160px,1.3fr) 2fr 50px;gap:10px;align-items:center;margin:7px 0}' +
    '.ins-note{background:#fff8e1;border-left:5px solid #f39c12;border-radius:6px;padding:10px 14px;margin:12px 0;font-size:.95em}' +
    '.ins-good{background:#e9f7ee;border-left-color:#27ae60}' +
    '.ins-pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:.8em;font-weight:700}' +
    '.ins-ok{background:#dff5e6;color:#0b5a2a}.ins-wait{background:#fff0c2;color:#7a5b00}' +
    '.ins-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:10px 0}' +
    '.ins-stat{background:#f4f8f5;border:1px solid #cfe3d5;border-radius:10px;padding:10px 14px}.ins-stat b{display:block;font-size:1.7em;color:#016836;line-height:1.1}' +
    '.ins-h{margin:18px 0 6px;font-size:1.05em;color:#2c3e50}';
  function style() {
    if (typeof document === 'undefined' || document.getElementById('ins-css')) return;
    var s = document.createElement('style'); s.id = 'ins-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- one student ---------- */
  function renderStudent(el, d) {
    style();
    if (!d) { el.textContent = 'Sign in to see your history.'; return; }
    var h = '';
    // mastery
    if (d.mastery && d.mastery.length) {
      h += '<h3 class="ins-h">Mastery</h3>';
      d.mastery.forEach(function (m) {
        h += '<div class="ins-row"><div>' + esc(act(m.activity)) + ' · ' + esc(lvl(m.level, m.activity)) + '</div><div>' + bar(pct(m.ok, 10), m.mastered ? '#27ae60' : '#016836') +
          '<span style="font-size:.85em;color:#555">' + m.ok + ' of your last ' + m.n + ' correct · ' + m.days + ' day' + (m.days === 1 ? '' : 's') + '</span></div>' +
          '<div>' + (m.mastered ? '<span class="ins-pill ins-ok">Mastered</span>' : '<span class="ins-pill ins-wait">Not yet</span>') + '</div></div>';
      });
      h += '<p class="muted">Mastery = 8 of your last 10 correct, on at least 2 different days.</p>';
    }
    // what trips me up
    var by = {};
    (d.errors || []).forEach(function (e) { by[e.error] = (by[e.error] || 0) + e.n; });
    var list = Object.keys(by).map(function (k) { return { k: k, n: by[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var total = list.reduce(function (s, x) { return s + x.n; }, 0);
    h += '<h3 class="ins-h">What trips me up</h3>';
    if (!total) {
      h += '<div class="ins-note ins-good">No misses on record yet. Keep checking problems and anything that trips you up shows here.</div>';
    } else {
      list.forEach(function (x) {
        h += '<div class="ins-row"><div>' + esc(err(x.k)) + '</div><div>' + bar(pct(x.n, total)) + '</div><div>' + x.n + '</div></div>';
      });
      var top = list.find(function (x) { return STUDENT_TIP[x.k]; });
      if (top) h += '<div class="ins-note"><strong>Your most common slip: ' + esc(err(top.k)) + '.</strong> ' + esc(STUDENT_TIP[top.k]) + '</div>';
    }
    // recent misses
    if (d.recent_misses && d.recent_misses.length) {
      h += '<h3 class="ins-h">My last misses</h3><table><thead><tr><th>When</th><th>Where</th><th>Problem</th><th>What happened</th><th>How sure I was</th></tr></thead><tbody>' +
        d.recent_misses.map(function (r) {
          var p = r.problem || {};
          return '<tr><td>' + esc(when(r.t)) + '</td><td>' + esc(lvl(r.level, r.activity)) + '</td><td>' + esc(p.start ? p.start + ' → ' + (p.target || '') : '') + '</td><td>' + esc(err(r.error)) + '</td><td>' + esc(r.conf === 'sure' ? 'Sure' : r.conf === 'unsure' ? 'Not sure' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    // calibration
    var c = d.calibration || {};
    if ((c.sure_n || 0) >= 3 && (c.unsure_n || 0) >= 3) {
      var a = pct(c.sure_ok, c.sure_n), b = pct(c.unsure_ok, c.unsure_n);
      h += '<div class="ins-note' + (a >= 70 ? ' ins-good' : '') + '"><strong>How well I know what I know.</strong> When I said “sure” I was right ' + a + '% of the time (' + c.sure_n + ' checks); when “not sure”, ' + b + '% (' + c.unsure_n + ' checks).' +
        (a < 70 ? ' My “sure” answers are wrong too often: slow down and re-check the direction before answering.' : ' My confidence matches my results well.') + '</div>';
    }
    el.className = ''; el.innerHTML = h || 'Nothing yet.';
  }

  /* ---------- whole class ---------- */
  function renderClass(el, d, opts) {
    style(); opts = opts || {};
    if (!d) { el.textContent = 'No data.'; return; }
    var sel = opts.filter || 'all';
    var keep = function (r) { return sel === 'all' || (r.activity + '|' + r.level) === sel; };
    var levels = (d.levels || []).filter(keep), errors = (d.errors || []).filter(keep), students = (d.students || []).filter(keep);
    var h = '';
    h += '<div class="ins-grid"><div class="ins-stat"><b>' + d.students_total + '</b>students on the class list</div>' +
      '<div class="ins-stat"><b>' + d.students_started + '</b>have started practising</div>' +
      '<div class="ins-stat"><b>' + (d.not_started || []).length + '</b>have not started</div></div>';

    // mastery by level
    h += '<h3 class="ins-h">Mastery by level</h3>';
    if (!levels.length) h += '<p class="muted">No checks yet.</p>';
    levels.forEach(function (l) {
      h += '<div class="ins-row"><div>' + esc(act(l.activity)) + ' · ' + esc(lvl(l.level, l.activity)) + '</div><div>' + bar(pct(l.students_mastered, Math.max(1, l.students_started)), '#27ae60') +
        '<span style="font-size:.85em;color:#555">' + l.students_mastered + ' of ' + l.students_started + ' started have mastered it · ' + pct(l.correct, l.attempts) + '% of ' + l.attempts + ' checks correct</span></div><div></div></div>';
    });

    // where the class is stuck
    var agg = {};
    errors.forEach(function (e) { var a = agg[e.error] || (agg[e.error] = { n: 0, students: 0 }); a.n += e.n; a.students = Math.max(a.students, e.students); });
    var list = Object.keys(agg).map(function (k) { return { k: k, n: agg[k].n, s: agg[k].students }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = list.reduce(function (s, x) { return s + x.n; }, 0);
    h += '<h3 class="ins-h">Where the class is stuck</h3>';
    if (!tot) h += '<p class="muted">No misses on record yet.</p>';
    else {
      list.forEach(function (x) { h += '<div class="ins-row"><div>' + esc(err(x.k)) + '</div><div>' + bar(pct(x.n, tot)) + '<span style="font-size:.85em;color:#555">' + pct(x.n, tot) + '% of misses · up to ' + x.s + ' student' + (x.s === 1 ? '' : 's') + '</span></div><div>' + x.n + '</div></div>'; });
      var top = list.find(function (x) { return TEACH_TIP[x.k]; });
      if (top) h += '<div class="ins-note"><strong>Spend two minutes of lab time on: ' + esc(err(top.k)) + '.</strong> ' + esc(TEACH_TIP[top.k]) + '</div>';
    }

    // students to check in with
    var DAY = 86400000, now = Date.now();
    var flag = students.filter(function (s) {
      if (s.mastered) return false;
      var idle = s.last_at && (now - new Date(s.last_at).getTime()) > 7 * DAY;
      return (s.last10_n >= 5 && s.last10_ok / s.last10_n < 0.8) || (idle && s.last10_n >= 1);
    }).sort(function (a, b) { return (a.last10_ok / Math.max(1, a.last10_n)) - (b.last10_ok / Math.max(1, b.last10_n)); });
    h += '<h3 class="ins-h">Students to check in with</h3>';
    if (!flag.length) h += '<p class="muted">Nobody is flagged. (Flagged = not yet mastered and either under 80% on their last checks, or no practice for a week.)</p>';
    else {
      h += '<table><thead><tr><th>Student</th><th>Section</th><th>Where</th><th>Last checks</th><th>Days</th><th>Most common slip</th><th>Last practised</th></tr></thead><tbody>' +
        flag.map(function (s) {
          return '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.section) + '</td><td>' + esc(act(s.activity)) + ' · ' + esc(lvl(s.level, s.activity)) + '</td><td>' + s.last10_ok + ' of ' + s.last10_n + '</td><td>' + s.days + '</td><td>' + esc(s.top_error ? err(s.top_error) : '') + '</td><td>' + esc(when(s.last_at)) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    if ((d.not_started || []).length) {
      h += '<h3 class="ins-h">Not started yet (' + d.not_started.length + ')</h3><p class="muted">' + d.not_started.map(function (s) { return esc(s.name) + (s.section ? ' (' + esc(s.section) + ')' : ''); }).join(', ') + '</p>';
    }
    el.className = ''; el.innerHTML = h;
  }

  function csv(d) {
    var rows = [['Student', 'Section', 'Email', 'Activity', 'Level', 'Checked', 'Correct', 'Last 10 correct', 'Last 10 checks', 'Days', 'Mastered', 'Most common slip', 'Last practised']];
    (d.students || []).forEach(function (s) {
      rows.push([s.name, s.section, s.email, act(s.activity), lvl(s.level, s.activity), s.attempts, s.correct, s.last10_ok, s.last10_n, s.days, s.mastered ? 'yes' : 'no', s.top_error ? err(s.top_error) : '', s.last_at || '']);
    });
    return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@\t\r]/.test(c)) c = "'" + c; return /[",\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
  }

  return { renderStudent: renderStudent, renderClass: renderClass, csv: csv, labels: ERR, tips: TEACH_TIP, studentTips: STUDENT_TIP, activityName: act, levelName: lvl };
});

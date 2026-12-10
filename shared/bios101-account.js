/* BIOS101 Labs accounts: sign-in by emailed link and saved practice progress.
 * Backend: Supabase project "bios101" (uwpbios202) -- see supabase/bios101-schema.sql.
 * Practice always works without signing in; signing in saves progress to the student's account.
 * Usage on a page:  <script src="/101Labs/shared/bios101-account.js"></script>
 *   BIOS101.mountBar();                                   // small "signed in / sign in to save" strip
 *   BIOS101.recordAttempt('traintrack', 'easy', {...}, {...}, true);
 */
(function () {
  'use strict';
  // Public values (safe in a public repo): the project URL and its publishable key.
  var SUPABASE_URL = 'https://klgdfftdoistoqilxejs.supabase.co';
  var PUBLISHABLE_KEY = 'sb_publishable_vfMxIPy1raqDpYI4T2FWuQ_hCs9WK3I';
  var SESSION_KEY = 'bios101_session';
  var SITE_ROOT = '/101Labs';

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
  function clearSession() { localStorage.removeItem(SESSION_KEY); }

  function rpc(fn, args) {
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var body = t ? JSON.parse(t) : null;
        if (!r.ok) {
          var msg = (body && (body.message || body.error)) || ('Request failed (' + r.status + ')');
          var err = new Error(msg); err.status = r.status; throw err;
        }
        return body;
      });
    });
  }

  function requestLink(email, returnTo) {
    return fetch(SUPABASE_URL + '/functions/v1/bios101-login-link', {
      method: 'POST',
      headers: { 'apikey': PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, returnTo: returnTo || '' })
    }).then(function (r) { return r.json(); });
  }

  function verify(token) {
    return rpc('bios101_verify_login_link', { p_token: token }).then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      if (!row) return null;
      var s = { token: row.session_token, email: row.email, name: row.display_name, expiresAt: row.expires_at };
      setSession(s);
      return s;
    });
  }

  function withSession(fn) {
    var s = getSession();
    if (!s || !s.token) return Promise.resolve(null);
    return fn(s).catch(function (e) {
      if (/sign-in has ended/i.test(e.message)) clearSession();
      throw e;
    });
  }

  function me() {
    return withSession(function (s) {
      return rpc('bios101_me', { p_session: s.token }).then(function (m) {
        if (!m) { clearSession(); return null; }
        s.name = m.display_name; s.instructor = !!m.instructor; s.expiresAt = m.expires_at; setSession(s);
        return m;
      });
    });
  }

  function progress() {
    return withSession(function (s) { return rpc('bios101_progress', { p_session: s.token }); });
  }

  // Saves one checked problem when signed in; resolves to the updated progress (or null when not signed in).
  function recordAttempt(activity, level, problem, result, correct) {
    return withSession(function (s) {
      return rpc('bios101_record_attempt', {
        p_session: s.token, p_activity: activity, p_level: String(level),
        p_problem: problem || {}, p_result: result || {}, p_correct: !!correct
      });
    }).then(function (p) {
      document.dispatchEvent(new CustomEvent('bios101:progress', { detail: p }));
      return p;
    }).catch(function (e) {
      console.warn('BIOS101: progress not saved:', e.message);
      setBarNote('Not saved: ' + e.message);
      return null;
    });
  }

  // The student's last checks for one tool + level (oldest first), so mastery follows them across devices.
  function recent(activity, level, limit) {
    return withSession(function (s) {
      return rpc('bios101_recent', { p_session: s.token, p_activity: activity, p_level: String(level), p_limit: limit || 30 });
    });
  }

  // "What trips me up": mastery, error types, recent misses and calibration for the signed-in student.
  function myErrors() {
    return withSession(function (s) { return rpc('bios101_my_errors', { p_session: s.token }); });
  }

  // Instructors only: where the whole class is stuck.
  function classErrors() {
    return withSession(function (s) { return rpc('bios101_class_errors', { p_session: s.token }); });
  }

  function classReport() {
    return withSession(function (s) { return rpc('bios101_class_report', { p_session: s.token }); });
  }

  function signOut() {
    var s = getSession();
    clearSession();
    if (!s || !s.token) return Promise.resolve();
    return rpc('bios101_sign_out', { p_session: s.token }).catch(function () {});
  }

  function accountUrl() {
    return SITE_ROOT + '/account/index.html?next=' + encodeURIComponent(location.href);
  }

  var barNote = null;
  function setBarNote(t) { if (barNote) barNote.textContent = t; }

  // A thin strip under the green nav: who is signed in, or a link to sign in.
  function mountBar(target) {
    var bar = document.createElement('div');
    bar.className = 'bios101-account-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'font:14px Segoe UI,Arial,sans-serif;background:#EFECE2;color:#212721;padding:6px 12px;display:flex;gap:12px;align-items:center;justify-content:flex-end;flex-wrap:wrap;width:100%;box-sizing:border-box';
    var label = document.createElement('span');
    barNote = document.createElement('span');
    barNote.style.color = '#7a5b00';
    var link = document.createElement('a');
    link.style.cssText = 'color:#016836;font-weight:600;display:inline-block;padding:10px 4px;min-height:24px';
    bar.appendChild(barNote); bar.appendChild(label); bar.appendChild(link);
    var nav = document.querySelector('.bios-nav');
    if (target) target.appendChild(bar);
    else if (nav && nav.parentNode) nav.parentNode.insertBefore(bar, nav.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);

    function render() {
      var s = getSession();
      if (s && s.token) {
        label.textContent = 'Signed in as ' + (s.name || s.email) + ' – your practice is saved.';
        link.textContent = 'My progress';
        link.href = SITE_ROOT + '/account/index.html';
      } else {
        label.textContent = 'Practice works without signing in, but nothing is saved.';
        link.textContent = 'Sign in to save your progress';
        link.href = accountUrl();
      }
    }
    render();
    if (getSession()) me().then(render).catch(function (e) { setBarNote(e.message); render(); });
    return bar;
  }

  window.BIOS101 = {
    getSession: getSession, clearSession: clearSession, requestLink: requestLink, verify: verify, me: me,
    progress: progress, recent: recent, myErrors: myErrors, classErrors: classErrors, recordAttempt: recordAttempt, classReport: classReport, signOut: signOut,
    mountBar: mountBar, accountUrl: accountUrl, configured: function () { return PUBLISHABLE_KEY.indexOf('REPLACE') === -1; }
  };
})();

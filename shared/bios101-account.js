/* BIOS101 Labs accounts: sign-in by emailed link and saved practice progress.
 * Backend: Supabase project "bios101" (uwpbios202) -- see supabase/bios101-schema.sql.
 * Practice always works without signing in; signing in saves progress to the student's account.
 * Usage on a page:  <script src="/101Labs/shared/bios101-account.js"></script>
 *   BIOS101.mountBar();                                   // small "signed in / sign in to save" strip
 *   BIOS101.recordAttempt('traintrack', 'easy', {...}, {...}, true);
 * A page that needs sign-in:
 *   BIOS101.requireSignIn().then(function (me) { ... }).catch(showMessage);      // or requireInstructor()
 *     then  = allowed in. Signed out or not allowed: the visitor is sent on or told why, and nothing more runs.
 *     catch = the server could not be reached; the visitor stays signed in.
 *   BIOS101.call('bios101_some_function', { p_x: 1 });   // adds p_session; null when signed out
 *   BIOS101.isOpen().then(function (open) { ... });   // true = students do not sign in (shared/access.json "labsNeedSignIn": false)
 *   BIOS101.beforeSignOut(function () { return savePromise; });   // if it fails, sign-out stops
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
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    try { sessionStorage.removeItem('bios101.try'); } catch (e) { /* nothing kept */ }   // the what-if numbers of My Grades
  }
  function emailOf(s) { return s && s.email ? String(s.email).trim().toLowerCase() : ''; }
  // A short mark in place of an email, for names stored on this device
  function mark(email) {
    var t = String(email || '').trim().toLowerCase(), a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  function rpc(fn, args) {
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).catch(function () {
      var err = new Error('Could not reach the server. Check your connection and try again.'); err.offline = true; throw err;
    }).then(function (r) {
      return r.text().then(function (t) {
        var body = null;
        try { body = t ? JSON.parse(t) : null; } catch (e) { if (r.ok) throw new Error('The server sent an answer this page could not read. Try again.'); }
        if (!r.ok) {
          var msg = (body && (body.message || body.error)) || ('Request failed (' + r.status + ')');
          if (/could not find the function|schema cache/i.test(msg)) msg = 'This is not switched on yet. Try again later.';
          var err = new Error(msg); err.status = r.status; throw err;
        }
        return body;
      });
    });
  }

  // A student who does not sign in: a random number kept on this device, for study times and mock exams.
  function device() {
    var k = 'bios101.device', d = localStorage.getItem(k);
    if (!d) {
      d = '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4)).toString(16); });
      localStorage.setItem(k, d);
    }
    return d;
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

  // The person may sign out, or someone else sign in, while an answer is on its way: then leave the session alone.
  function isCurrent(s) { var now = getSession(); return !!(now && now.token === s.token); }
  function clearIf(s) { if (isCurrent(s)) clearSession(); }

  var pageWho = null;   // set by requireSignIn
  function withSession(fn) {
    var s = getSession();
    if (!s || !s.token) return Promise.resolve(null);
    // This page belongs to the person it was opened for: never act for someone who signed in later in another tab.
    if (pageWho !== null && emailOf(s) !== pageWho) return Promise.reject(new Error('Someone else is signed in now, so nothing was sent. Open this page again.'));
    return fn(s).catch(function (e) {
      if (/invalid input syntax for type uuid/i.test(e.message)) e = new Error('Your sign-in has ended. Please sign in again.');   // a damaged copy
      if (/sign-in has ended/i.test(e.message)) clearIf(s);
      throw e;
    });
  }

  function me() {
    return withSession(function (s) {
      return rpc('bios101_me', { p_session: s.token }).then(function (m) {
        if (!isCurrent(s)) return null;
        if (!m) { clearSession(); return null; }
        m.owner = !!m.owner;
        m.allowed_pages = m.allowed_pages && m.allowed_pages.length ? m.allowed_pages : null;
        var before = s.allowedPages || [], opened = before.length ? (m.allowed_pages || []).filter(function (p) { return /\/\*$/.test(p) && before.indexOf(p) < 0; }) : [];
        s.name = m.display_name; s.instructor = !!m.instructor; s.owner = m.owner; s.allowedPages = m.allowed_pages; s.expiresAt = m.expires_at; setSession(s);
        if (opened.length) tellOpened(opened[opened.length - 1]);
        return m;
      });
    });
  }

  // A lab that just opened for a student whose labs open one after the other
  function tellOpened(p) {
    var two = p.indexOf('/02_Eukaryotes/') > 0, old = document.getElementById('bios-opened'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'bios-opened'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2000;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:#FFF6CC;border-top:3px solid #016836;color:#000;font:600 16px/1.4 Inter,"Segoe UI",system-ui,sans-serif';
    var t = document.createElement('span'), a = document.createElement('a'), b = document.createElement('button');
    t.textContent = two ? 'The Lab 2 Pre-Lab is now open for you.' : 'Good start! Lab 1 is now open for you.';
    a.href = SITE_ROOT + (two ? '/02_Eukaryotes/index.html' : '/01_Science_of_Biology/index.html'); a.textContent = two ? 'Go to Lab 2' : 'Go to Lab 1';
    b.type = 'button'; b.textContent = 'Later'; b.onclick = function () { d.remove(); };
    [a, b].forEach(function (x, i) { x.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid #016836;border-radius:8px;font:inherit;text-decoration:none;cursor:pointer;' + (i ? 'background:#fff;color:#000' : 'background:#016836;color:#fff'); });
    d.appendChild(t); d.appendChild(a); d.appendChild(b); document.body.appendChild(d);
  }

  function call(fn, args) {
    return withSession(function (s) {
      var a = { p_session: s.token };
      Object.keys(args || {}).forEach(function (k) { if (k !== 'p_session') a[k] = args[k]; });
      return rpc(fn, a);
    });
  }

  // ---- Who may open what ----
  function cleanPath(p) {
    var path = new URL(p || location.href, location.origin).pathname;
    try { path = decodeURIComponent(path); } catch (e) { /* keep it as it is */ }
    return path.replace(/\/index\.html$/, '/');
  }
  // True unless the signed-in student is limited to other pages. Uses what the last me() said.
  function canOpen(path) {
    var s = getSession(), list = s && s.allowedPages;
    if (!list || !list.length) return true;
    var want = cleanPath(path);
    // an entry that ends in /* is a whole folder
    return list.some(function (p) { return /\/\*$/.test(p) ? want.indexOf(cleanPath(p).slice(0, -1)) === 0 : cleanPath(p) === want; });
  }
  // The first page after sign-in
  function homePage() {
    var s = getSession() || {};
    if (s.allowedPages && s.allowedPages.length) return s.allowedPages[0];
    return SITE_ROOT + (s.instructor ? '/instructor/index.html' : '/student/index.html');
  }
  function never() { return new Promise(function () {}); }

  // Open access: students do not sign in. One value decides, "labsNeedSignIn" in shared/access.json.
  // A list that cannot be read counts as not open, so nothing changes by accident.
  var openAsk = null;
  function isOpen() {
    if (!openAsk) openAsk = fetch(SITE_ROOT + '/shared/access.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
      .then(function (a) { return a.labsNeedSignIn === false; }).catch(function () { openAsk = null; return false; });
    return openAsk;
  }

  // Shared computers: after a sign-out or a change of person, nothing of the last person stays on this page,
  // also not behind the Back button or in another tab. Signing in again as the same person keeps the page.
  function guardPage() {
    function leave() {
      document.documentElement.style.visibility = 'hidden';
      var main = document.querySelector('main'); if (main) main.textContent = '';
      location.reload();
    }
    var opened = emailOf(getSession());
    addEventListener('pageshow', function (e) { if (e.persisted) leave(); });
    addEventListener('storage', function () { if (emailOf(getSession()) !== opened) leave(); });
  }

  function requireSignIn() {
    pageWho = null;
    return me().catch(function (e) {
      if (getSession()) throw e;   // server trouble: still signed in
      return null;                 // the sign-in has ended
    }).then(function (m) {
      if (!m) { location.replace(accountUrl()); return never(); }
      pageWho = emailOf(getSession());
      if (!canOpen(location.href)) { location.replace(homePage()); return never(); }
      return m;
    });
  }
  function requireInstructor() {
    return requireSignIn().then(function (m) {
      if (m.instructor) return m;
      var main = document.querySelector('main') || document.body;
      main.innerHTML = '<div class="card" role="alert" style="padding:16px"><h1>This page is for instructors.</h1><p><a href="' + SITE_ROOT + '/student/index.html" style="display:inline-block;padding:10px 0">Go to my page</a></p></div>';
      return never();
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
      // the first try can open Lab 1: ask again, until a lab is open
      var s = getSession(), l = s && s.allowedPages;
      if (l && l.length && !l.some(function (x) { return /\/\*$/.test(x); })) me().catch(function () { /* the next page asks again */ });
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

  // A sign-out made while offline has not reached the server yet. The code waits here and is ended at the next chance.
  var DUE = 'bios101_signout_due', dueTimer = 0;
  function due() { try { var l = JSON.parse(localStorage.getItem(DUE) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function setDue(l) { try { if (l.length) localStorage.setItem(DUE, JSON.stringify(l)); else localStorage.removeItem(DUE); } catch (e) { /* storage is off */ } }
  function endOnServer(token) {
    return rpc('bios101_sign_out', { p_session: token }).then(function () { return true; }, function (e) { return !(e.offline || e.status >= 500); })
      .then(function (ended) {
        setDue(due().filter(function (t) { return t !== token; }).concat(ended ? [] : [token]));
        if (!ended) { clearTimeout(dueTimer); dueTimer = setTimeout(endDue, 20000); }
        return ended;
      });
  }
  function endDue() {
    var l = due(); if (!l.length) return Promise.resolve(true);
    return Promise.all(l.map(endOnServer)).then(function (r) {
      var all = r.every(Boolean); if (all) document.dispatchEvent(new CustomEvent('bios101:signed-out'));
      return all;
    });
  }
  endDue();
  addEventListener('online', endDue);

  // Mock exam answers of this person that the server does not have yet
  function unsentExam(s) {
    var end = '.' + mark(emailOf(s));
    try {
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('bios101.exam.') === 0 && k.slice(-end.length) === end) return true; }
    } catch (e) { /* storage is off */ }
    return false;
  }

  var signOutJobs = [];
  function beforeSignOut(fn) { signOutJobs.push(fn); }
  // Runs the beforeSignOut jobs first (saving work). If one fails the student stays signed in and the promise
  // fails with the reason; signOut({ force: true }) signs out anyway.
  function signOut(opts) {
    var s = getSession(), force = !!(opts && opts.force);
    if (!s || !s.token) { clearSession(); return Promise.resolve(); }
    return signOutJobs.reduce(function (p, job) {
      return p.then(job).catch(function (e) { if (!force) throw e; });
    }, Promise.resolve()).then(function () {
      if (!force && unsentExam(s)) throw new Error('Some mock exam answers have not been sent yet. Open Mock exams and tap Keep going.');
      clearIf(s);
      return endOnServer(s.token);   // false = offline: it is ended at the next chance
    });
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
    bar.style.cssText = 'font:14px Segoe UI,Arial,sans-serif;background:#EFECE2;color:#000;padding:6px 12px;display:flex;gap:12px;align-items:center;justify-content:flex-end;flex-wrap:wrap;width:100%;box-sizing:border-box';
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

    var open = false;
    function render() {
      var s = getSession();
      link.hidden = !s && open;
      if (s && s.token) {
        label.textContent = 'Signed in as ' + (s.name || s.email) + ' – your practice is saved.';
        link.textContent = 'My progress';
        link.href = SITE_ROOT + '/account/index.html';
      } else if (open) {
        label.textContent = 'Your practice is saved on this device.';
      } else {
        label.textContent = 'Practice works without signing in, but nothing is saved.';
        link.textContent = 'Sign in to save your progress';
        link.href = accountUrl();
      }
    }
    render();
    isOpen().then(function (o) { open = o; render(); });
    if (getSession()) me().then(render).catch(function (e) { setBarNote(e.message); render(); });
    return bar;
  }

  window.BIOS101 = {
    getSession: getSession, clearSession: clearSession, requestLink: requestLink, verify: verify, me: me,
    progress: progress, recent: recent, myErrors: myErrors, classErrors: classErrors, recordAttempt: recordAttempt, classReport: classReport, signOut: signOut,
    call: call, canOpen: canOpen, homePage: homePage, requireSignIn: requireSignIn, requireInstructor: requireInstructor, guardPage: guardPage, mark: mark, signOutDue: function () { return due().length > 0; }, beforeSignOut: beforeSignOut,
    mountBar: mountBar, accountUrl: accountUrl, isOpen: isOpen, device: device, guest: rpc, configured: function () { return PUBLISHABLE_KEY.indexOf('REPLACE') === -1; }
  };
})();

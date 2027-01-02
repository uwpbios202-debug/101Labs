/* Written model answers are not in the site's files. A page holds only a marker ("~id"); the answer comes from
   the database after the student has written their own. Nobody needs to sign in. */
(function () {
  'use strict';
  // Public values (safe in a public repo), the same as in bios101-account.js
  var URL = 'https://klgdfftdoistoqilxejs.supabase.co/rest/v1/rpc/bios101_open_key';
  var PUBLISHABLE_KEY = 'sb_publishable_vfMxIPy1raqDpYI4T2FWuQ_hCs9WK3I';
  var got = {}, waiting = {};
  var MARK = /~[0-9a-f]{10}/g;
  function ids(m) { return typeof m === 'string' ? m.match(MARK) || [] : []; }
  function filled(m) { return m.replace(MARK, function (x) { return got[x]; }); }
  // the answer if all of it is here (or it never had a marker), else ''
  function html(m) { return ids(m).every(function (x) { return got[x]; }) ? filled(m || '') : ''; }
  function said(m) {
    if (/real answer/.test(m)) return 'Write a real answer first, a few words of your own. Then check again.';
    if (/too many/.test(m)) return 'Too many answers opened just now. Your answer is kept: try again later.';
    return 'Could not open the answer. Yours is kept: try again.';
  }
  function one(m, answer) {
    if (got[m]) return Promise.resolve(got[m]);
    if (waiting[m]) return waiting[m];
    var done = function () { delete waiting[m]; };
    waiting[m] = fetch(URL, {
      method: 'POST',
      headers: { 'apikey': PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_id: m.slice(1), p_answer: String(answer || '') })
    }).then(function (r) {
      return r.json().then(function (body) {
        if (!r.ok || typeof body !== 'string') throw new Error((body && body.message) || 'no answer');
        return body;
      });
    }).then(function (body) { done(); got[m] = body; return body; },
            function (e) { done(); throw new Error(said((e && e.message) || '')); });
    return waiting[m];
  }
  // a key may hold several written parts, each with its own marker
  function open(m, answer) {
    return Promise.all(ids(m).map(function (x) { return one(x, answer); })).then(function () { return html(m); });
  }
  window.BKey = { html: html, open: open };
})();

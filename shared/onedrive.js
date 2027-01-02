/* BIOS101: the student's ORIGINAL photos go to their own uwp.edu OneDrive, folder Apps/BIOS101 only (Stephen, 12/29/2026; the way BIOS102 does it).
 * Microsoft sign-in with PKCE: no secret, no library. The two IDs are public names of the BIOS101 app registration.
 * The key to the folder stays in this tab (sessionStorage), goes only to Microsoft, and counts only for the student who connected.
 * An original waits on this device (IndexedDB) until OneDrive has it. Slides.js keeps the small review copy as before.
 * Photos.keep(id, spec, file) · Photos.shelve(id, gone) when the photo is removed or brought back · Photos.bar({download:true}) */
(function () {
  'use strict';
  var CLIENT = '02ff8cd1-ef0f-4303-8de0-2a3e880ce9e6', TENANT = '4b68a908-d5e8-4422-9859-84b2ae5d4066';
  var REDIRECT = 'https://uwpbios202-debug.github.io/101Labs/student/my-slides.html';   // must match the app registration, letter for letter
  var SCOPE = 'Files.ReadWrite.AppFolder', AUTH = 'https://login.microsoftonline.com/' + TENANT + '/oauth2/v2.0/', ROOT = 'https://graph.microsoft.com/v1.0/me/drive/special/approot';
  var TOK = 'od.token', PKCE = 'od.pkce', back = new URLSearchParams(location.hash.slice(1)), returning = /^od-/.test(back.get('state') || '');
  var said = '', busy = false, bars = [], db = null, made = false;

  function me() { try { return String(JSON.parse(localStorage.getItem('bios101_session')).email || '').toLowerCase(); } catch (e) { return ''; } }
  // a key made by one student is no key for the next one in the same tab
  function token() { try { var t = JSON.parse(sessionStorage.getItem(TOK)); return t && t.until > Date.now() && t.owner && t.owner === me() ? t.key : ''; } catch (e) { return ''; } }
  function b64(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function random() { return b64(crypto.getRandomValues(new Uint8Array(32))); }

  function connect() {
    if (!me()) return;
    var verifier = random(), state = 'od-' + random();
    sessionStorage.setItem(PKCE, JSON.stringify({ v: verifier, s: state, o: me(), from: location.pathname + location.search }));
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(function (h) {
      location.assign(AUTH + 'authorize?' + new URLSearchParams({ client_id: CLIENT, response_type: 'code', redirect_uri: REDIRECT, response_mode: 'fragment', scope: SCOPE, state: state, code_challenge: b64(h), code_challenge_method: 'S256', prompt: 'select_account' }));
    });
  }
  // back from Microsoft: trade the code for the key, then return to the page the button was on
  var ready = !returning ? Promise.resolve('') : (function () {
    var p; try { p = JSON.parse(sessionStorage.getItem(PKCE)); } catch (e) { p = null; }
    sessionStorage.removeItem(PKCE); history.replaceState(history.state, '', location.pathname);
    if (back.get('error')) return Promise.resolve('Microsoft said no: ' + (back.get('error_description') || back.get('error')));
    if (!p || p.s !== back.get('state') || !back.get('code') || p.o !== me()) return Promise.resolve('The sign-in did not come back whole. Press Connect again.');
    return fetch(AUTH + 'token', { method: 'POST', body: new URLSearchParams({ client_id: CLIENT, grant_type: 'authorization_code', code: back.get('code'), redirect_uri: REDIRECT, code_verifier: p.v, scope: SCOPE }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.access_token) return 'Sign-in failed: ' + (j.error_description || j.error || 'no key');
        sessionStorage.setItem(TOK, JSON.stringify({ key: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000, owner: p.o }));
        if (p.from && p.from.charAt(0) === '/' && p.from.charAt(1) !== '/' && p.from.split('?')[0] !== location.pathname) location.replace(p.from);
        return '';
      }).catch(function () { return 'Sign-in failed. Check the connection and try again.'; });
  })();

  function answer(r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      if (r.status === 401) sessionStorage.removeItem(TOK);
      if (!r.ok) throw new Error(r.status + ' ' + ((j.error && j.error.message) || r.statusText));
      return j;
    });
  }
  function auth() { return { Authorization: 'Bearer ' + token() }; }
  // OneDrive makes the folders in the path. A second file with the same name is renamed, never replaced.
  function upload(path, blob) {
    var at = ROOT + ':/' + path.split('/').map(encodeURIComponent).join('/') + ':/';
    if (blob.size < 4e6) return fetch(at + 'content?@microsoft.graph.conflictBehavior=rename', { method: 'PUT', headers: { Authorization: auth().Authorization, 'Content-Type': blob.type || 'image/jpeg' }, body: blob }).then(answer);
    return fetch(at + 'createUploadSession', { method: 'POST', headers: { Authorization: auth().Authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }) })
      .then(answer)
      .then(function (j) {   // the upload address carries its own key
        return fetch(j.uploadUrl, { method: 'PUT', headers: { 'Content-Range': 'bytes 0-' + (blob.size - 1) + '/' + blob.size }, body: blob }).then(answer);
      });
  }

  // ---- originals waiting on this device ----
  function store(mode) { return db.transaction('photos', mode).objectStore('photos'); }
  function wait(req) { return new Promise(function (ok, no) { req.onsuccess = function () { ok(req.result); }; req.onerror = function () { no(req.error); }; }); }
  var opened = new Promise(function (ok, no) {
    var r = indexedDB.open('bios101photos', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); };
    r.onsuccess = function () { db = r.result; ok(); }; r.onerror = function () { no(r.error); };
  });
  function all() { return opened.then(function () { return wait(store('readonly').getAll()); }); }
  function mine(list) { var m = me(); return list.filter(function (p) { return m && p.owner === m; }); }
  function waiting(list) { return mine(list).filter(function (p) { return p.orig && !p.gone; }); }
  function two(n) { return ('0' + n).slice(-2); }
  // Lab 01 - Scientific Process/Anabaena 2027-02-04 094205.jpg : from the specimen picked, never typed
  function path(p) {
    var d = new Date(p.taken), clean = function (t) { return String(t).replace(/["*:<>?\/\\|#%]/g, ' ').trim(); };
    var ext = { 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[p.orig.type] || 'jpg';
    return 'Lab ' + two(p.lab) + ' - ' + clean(p.labName) + '/' + clean(p.name) + ' ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + '.' + ext;
  }
  // every waiting photo of this student goes up, one at a time, only into this student's OneDrive
  function send() {
    if (busy || !token()) return;
    busy = true;
    all().then(function (list) {
      var next = waiting(list)[0];
      if (!next || !token()) { busy = false; return; }
      return upload(path(next), next.orig).then(function (item) {
        return wait(store('readonly').get(next.id)).then(function (now) {
          if (!now) return;
          now.cloud = item.webUrl || 'saved'; delete now.orig;
          return wait(store('readwrite').put(now));
        }).then(function () { busy = false; said = ''; draw(); send(); });
      });
    }).catch(function (e) { busy = false; said = 'Not in OneDrive yet (' + e.message + '). Your photo is safe on this device.'; draw(); });
  }
  function keep(id, spec, file) {
    if (!me()) return Promise.resolve();   // signed out: nothing would ever send it, so no full photo is kept here
    var p = { slide: id, lab: spec.lab, labName: spec.labTitle, name: spec.name, taken: Date.now(), owner: me(), orig: file };
    return opened.then(function () { return wait(store('readwrite').add(p)); })
      .then(function () { made = true; said = ''; draw(); send(); })
      .catch(function () { said = 'This device could not keep the original. Keep the photo in your camera roll.'; draw(); });
  }
  // "Remove photo": a waiting original is not sent. "Bring my photo back": it is again.
  function shelve(id, gone) {
    return all().then(function (list) {
      return Promise.all(waitingOrShelved(list, id).map(function (p) { p.gone = gone ? 1 : 0; return wait(store('readwrite').put(p)); }));
    }).then(function () { draw(); if (!gone) send(); }).catch(function () {});
  }
  function waitingOrShelved(list, id) { return mine(list).filter(function (p) { return p.orig && p.slide === id; }); }

  // ---- Download all my photos: one .zip with the same folders ----
  var CRC = (function () { var t = [], n, c, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(a) { var c = 0xFFFFFFFF, i; for (i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function rec(list) { var out = [], i; for (i = 0; i < list.length; i += 2) { var v = list[i + 1], n; for (n = 0; n < list[i]; n++) out.push((v >>> (8 * n)) & 255); } return new Uint8Array(out); }
  function zip(files) {   // [{ name, bytes }]: stored, not squeezed (photos are already small as they can be)
    var parts = [], dir = [], at = 0, size = 0;
    files.forEach(function (f) {
      var name = new TextEncoder().encode(f.name), c = crc(f.bytes), n = f.bytes.length;
      var head = rec([4, 0x04034b50, 2, 20, 2, 0x800, 2, 0, 4, 0x00210000, 4, c, 4, n, 4, n, 2, name.length, 2, 0]);
      dir.push(rec([4, 0x02014b50, 2, 20, 2, 20, 2, 0x800, 2, 0, 4, 0x00210000, 4, c, 4, n, 4, n, 2, name.length, 2, 0, 2, 0, 2, 0, 2, 0, 4, 0, 4, at]), name);
      parts.push(head, name, f.bytes); at += head.length + name.length + n;
    });
    dir.forEach(function (d) { size += d.length; });
    return new Blob(parts.concat(dir, [rec([4, 0x06054b50, 2, 0, 2, 0, 2, files.length, 2, files.length, 4, size, 4, at, 2, 0])]), { type: 'application/zip' });
  }
  function children(url) {
    return fetch(url, { headers: auth() }).then(answer).then(function (j) {
      var list = j.value || [];
      return j['@odata.nextLink'] ? children(j['@odata.nextLink']).then(function (more) { return list.concat(more); }) : list;
    });
  }
  function cloudFiles() {   // [{ name: 'Lab 01 - x/y.jpg', url }]
    function walk(url, folder) {
      return children(url).then(function (items) {
        return items.reduce(function (p, it) {
          return p.then(function (out) {
            if (it.folder) return walk('https://graph.microsoft.com/v1.0/me/drive/items/' + encodeURIComponent(it.id) + '/children', folder + it.name + '/').then(function (more) { return out.concat(more); });
            var u = it['@microsoft.graph.downloadUrl'];
            if (u && /\.(jpe?g|png|heic|heif|webp)$/i.test(it.name) && it.name !== 'bios101-test.jpg') out.push({ name: folder + it.name, url: u });
            return out;
          });
        }, Promise.resolve([]));
      });
    }
    return walk(ROOT + '/children', '');
  }
  function download(say) {
    var files = [];
    say('Collecting your photos…');
    return all().then(function (list) {
      var here = waiting(list);
      return (token() ? cloudFiles() : Promise.resolve([])).then(function (there) {
        return there.reduce(function (p, f, i) {
          return p.then(function () {
            say('Collecting photo ' + (i + 1) + ' of ' + there.length + '…');
            return fetch(f.url).then(function (r) { if (!r.ok) throw new Error(r.status + ' while reading ' + f.name); return r.arrayBuffer(); }).then(function (b) { files.push({ name: f.name, bytes: new Uint8Array(b) }); });
          });
        }, Promise.resolve());
      }).then(function () {
        return here.reduce(function (p, w) { return p.then(function () { return w.orig.arrayBuffer().then(function (b) { files.push({ name: path(w), bytes: new Uint8Array(b) }); }); }); }, Promise.resolve());
      });
    }).then(function () {
      if (!files.length) return say('There are no original photos yet.');
      var a = document.createElement('a'); a.href = URL.createObjectURL(zip(files)); a.download = 'BIOS101-my-photos.zip'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      say(files.length + (files.length === 1 ? ' photo' : ' photos') + ' in BIOS101-my-photos.zip' + (token() ? '.' : ' (only the ones on this device: connect OneDrive for the rest).'));
    }).catch(function (e) { say('The download did not work (' + e.message + '). Try again.'); });
  }

  // ---- what the student sees ----
  function el(t, text, cls) { var e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function btn(text, fn, cls) { var b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; }
  function fill(box) {
    all().catch(function () { return []; }).then(function (list) {
      var n = waiting(list).length, on = !!token(), note = box.note || '';
      var sent = mine(list).filter(function (p) { return p.cloud; }).pop();
      box.textContent = '';
      var say = el('p', said || (!me() ? 'Sign in to keep your photos in OneDrive.' : on ? '✓ OneDrive connected.' : 'Keep your original photos: connect your uwp.edu OneDrive before you use the camera.'), 'od-say');
      say.setAttribute('role', 'status');
      if (n) say.textContent += ' ' + (n === 1 ? '1 photo is' : n + ' photos are') + ' not in OneDrive yet.';
      else if (sent && !said) say.textContent += ' Your last photo is in OneDrive.';
      box.appendChild(say);
      var row = el('div', '', 'sl-row');
      if (me() && !on) row.appendChild(btn('Connect my OneDrive', connect, 'go'));
      if (on && n) row.appendChild(btn('Try again', function () { said = ''; send(); }, 'go'));
      if (sent && /^https:/.test(sent.cloud)) { var a = el('a', 'See it in OneDrive'); a.href = sent.cloud; a.target = '_blank'; a.rel = 'noopener'; row.appendChild(a); }
      if (box.withDownload && me() && (on || n)) row.appendChild(btn('⬇ Download all my photos', function (e) {
        var b = e.target; b.disabled = true;
        download(function (t) { box.note = t; var x = box.querySelector('.od-note'); if (x) x.textContent = t; }).then(function () { b.disabled = false; });
      }));
      if (on) row.appendChild(btn('Disconnect', function () { sessionStorage.removeItem(TOK); said = ''; draw(); }, 'soft'));
      box.appendChild(row);
      var p = el('p', note, 'od-note'); p.setAttribute('role', 'status'); box.appendChild(p);
    });
  }
  function draw() { bars = bars.filter(function (b) { return b.isConnected; }); bars.forEach(fill); }
  function bar(opt) {
    var box = el('div', '', 'od bios-closed-only'); box.withDownload = !!(opt && opt.download); bars.push(box); fill(box); return box;   // open and signed out: hidden
  }
  if (!document.getElementById('odStyle')) {
    var st = el('style'); st.id = 'odStyle'; st.textContent = '.od{margin:0 0 8px}.od p{margin:0 0 6px;font-weight:700}.od .od-note:empty{display:none}';
    document.head.appendChild(st);
  }

  ready.then(function (problem) { if (problem) said = problem; draw(); send(); });
  window.addEventListener('online', function () { said = ''; send(); });
  setInterval(send, 60000);

  window.Cloud = { connected: function () { return !!token(); }, connect: connect, upload: upload, ready: ready, disconnect: function () { sessionStorage.removeItem(TOK); draw(); } };
  window.Photos = { keep: keep, shelve: shelve, bar: bar, send: send, download: download, zip: zip, path: path };
})();

/* My Slides: the student's own photo of a specimen, kept in the account, and used again in Today's Review (Stephen, 12/27/2026; trial on Anabaena).
 * One record for each specimen: nu.slide.<id>.v1 = { v:1, id, date, src (JPEG, 200,000 characters at most), w, h, pins:{k:[x,y] or k:[x,y,x2,y2]}, none:{k:1}, ok:{k:1} }. x and y are 0 to 1.
 * The name must stand in NAMES of bios101-sync.js and in data-work of the pages (the lab page, student/my-slides.html, review.html). It is NOT on the list bios101_work_shared, so only the student can see the photo.
 * One page of the account takes 600,000 characters, all pages together 6,000,000: about 100 photos of 55,000 characters (the small review copy, 12/28/2026).
 * MySlides.capture(box, id, {change}): photo, rings, check. MySlides.ask(box, item, level, done): one question. MySlides.items(): the review questions of the photos that are checked.
 * Needs shared/lab/photo.js for the photo itself (only capture). */
(function () {
'use strict';
var BASE = '/101Labs/', CH = 'Campbell Biology, Figure 27.14';
var SPEC = {
  anabaena: {
    lab: 1, labName: 'Lab 1', labTitle: 'Scientific Process', name: 'Anabaena', html: '<i>Anabaena</i>', lens: '40X', href: BASE + '01_Science_of_Biology/during_lab/02_Anabaena_Size.html', file: 'one or two filaments',
    parts: [
      { k: 'pho', name: 'photosynthetic cell', tap: 'Tap one <b>photosynthetic cell</b>.', like: 'the same kind of cell as this one: green, like most cells of the chain', why: '“Most cells in a filament carry out only photosynthesis (light green from chlorophyll).” Lab manual p. 1-23' },
      { k: 'het', name: 'heterocyst cell', tap: 'Tap one <b>heterocyst cell</b>.', like: 'the same kind of cell as this one: it looks different from the cells beside it', why: '“…a fewer number of specialized cells called heterocysts carry out only nitrogen fixation.” Lab manual p. 1-23' },
      { k: 'fil', name: 'filament of cells', two: true, tap: 'Mark the length of one <b>filament of cells</b>: tap one end, then the other end.', like: 'one chain of cells, from one end to the other', why: '“Instead of living as isolated cells, Anabaena forms filamentous chains.” Lab manual p. 1-23' }],
    ref: { src: BASE + '01_Science_of_Biology/during_lab/Anabaena.jpg', w: 1082, h: 561, alt: 'Anabaena from the textbook', pins: { pho: [.173, .196], het: [.566, .488], fil: [.02, .92, .99, .99] } },
    // a picture the student has not marked: heterocysts as circles, chains of green cells as lines
    other: { src: BASE + 'shared/slides/anabaena-new.jpg', w: 1072, h: 504, alt: 'Another photo of Anabaena', credit: CH, zones: {
      het: { dots: [[308, 271, 50], [824, 226, 58]] },
      pho: { wide: 30, lines: [[[0, 38], [32, 66], [97, 111], [162, 161], [232, 211]], [[62, 6], [142, 61], [252, 139], [372, 216], [472, 274], [537, 316], [602, 359], [650, 420], [690, 490]], [[0, 190], [42, 241], [112, 296], [197, 344], [277, 369], [422, 384], [562, 426], [642, 440], [742, 432], [852, 466], [1000, 496]], [[347, 326], [362, 416], [412, 501]], [[362, 0], [447, 46], [512, 81], [597, 113], [692, 121], [847, 91], [977, 59], [1070, 58]], [[757, 0], [767, 71], [792, 146]], [[872, 6], [927, 66], [1002, 161], [1070, 220]], [[882, 291], [937, 341], [1012, 396], [1070, 445]]] } },
      show: { het: [.287, .538], pho: [.44, .543] } },
    extra: [
      { k: 'what', all: true, q: 'You took this photo. What is it?', o: ['<i>Anabaena</i>, 40X lens', 'cheek cells, 40X lens', '<i>Hydra</i>, 4X lens'], a: 0, why: '“Instead of living as isolated cells, Anabaena forms filamentous chains.” Lab manual p. 1-23' },
      { k: 'job', pin: 'het', q: 'What does the cell in the ring carry out?', o: ['only nitrogen fixation', 'only photosynthesis', 'both of them'], a: 0, why: '“…a fewer number of specialized cells called heterocysts carry out only nitrogen fixation.” Lab manual p. 1-23' }]
  },
  cheek: {
    lab: 1, labName: 'Lab 1', labTitle: 'Scientific Process', name: 'cheek cells', html: 'cheek cells', lens: '40X', href: BASE + '01_Science_of_Biology/during_lab/03_Cheek.html', file: 'several cells',
    parts: [
      { k: 'nuc', name: 'nucleus', tap: 'Tap one <b>nucleus</b>.', like: 'the same part as this one: the dark spot inside the cell', why: 'The nucleus is the dark spot. The blue stain lets you see it.' },
      { k: 'mem', name: 'plasma membrane', tap: 'Tap the <b>plasma membrane</b> (cell membrane) of one cell.', like: 'the same part as this one: the outer edge of the cell', why: 'The plasma membrane (cell membrane) is the outer edge of the cell.' },
      { k: 'cyt', name: 'cytoplasm', tap: 'Tap the <b>cytoplasm</b> of one cell.', like: 'the same part as this one: inside the edge, not the dark spot', why: 'The cytoplasm is inside the plasma membrane, outside the nucleus.' },
      { k: 'dia', name: 'diameter of one cell', two: true, tap: 'Mark the <b>diameter of one cell</b>: tap one edge, then the edge across from it.', like: 'the way across one cell, from edge to edge', why: 'The diameter is the distance across one cell.' }],
    ref: { src: BASE + '01_Science_of_Biology/during_lab/cheek.png', w: 904, h: 906, alt: 'Cheek cells, stained blue', word: 'Example', pins: { nuc: [.144, .568], mem: [.078, .558], cyt: [.17, .497], dia: [.075, .557, .21, .546] } },
    // another picture: nuclei as circles, each cell as its outline
    other: { src: BASE + '01_Science_of_Biology/microscpy/cheek-cells.jpg', w: 330, h: 330, alt: 'Another photo of cheek cells', credit: 'from this course', zones: {
      nuc: { dots: [[88, 212, 20], [224, 122, 21], [225, 191, 20]] },
      mem: { wide: 14, lines: [[[93, 118], [150, 150], [165, 175], [160, 235], [95, 295], [42, 268], [23, 222], [30, 165], [93, 118]], [[120, 85], [185, 55], [262, 40], [292, 68], [306, 155], [283, 200], [278, 278], [188, 292], [165, 240], [165, 175], [118, 110], [120, 85]]] },
      cyt: { not: 'nuc', edge: 10, inside: [[[93, 118], [150, 150], [165, 175], [160, 235], [95, 295], [42, 268], [23, 222], [30, 165]], [[120, 85], [185, 55], [262, 40], [292, 68], [306, 155], [283, 200], [278, 278], [188, 292], [165, 240], [165, 175], [118, 110]]] } },
      show: { nuc: [.267, .642], mem: [.07, .673], cyt: [.17, .53] } },
    extra: [
      { k: 'what', all: true, q: 'You took this photo. What is it?', o: ['cheek cells, 40X lens', '<i>Anabaena</i>, 40X lens', '<i>Hydra</i>, 4X lens'], a: 0, why: 'Cheek cells are flat, with one dark nucleus each.' },
      { k: 'job', pin: 'nuc', q: 'This cell has the part in the ring. What kind of cell is it?', o: ['eukaryotic', 'prokaryotic'], a: 0, why: 'A eukaryote has a nucleus. A prokaryote has no nucleus.' }]
  }
};
function key(id) { return 'nu.slide.' + id + '.v1'; }
function load(id) { var r; try { r = JSON.parse(localStorage.getItem(key(id))); } catch (e) { /* damaged */ } r = r && typeof r === 'object' && r.src ? r : { v: 1, id: id }; ['pins', 'none', 'ok'].forEach(function (k) { if (!r[k] || typeof r[k] !== 'object') r[k] = {}; }); return r; }
function save(id, r) { try { if (r && r.src) localStorage.setItem(key(id), JSON.stringify(r)); else localStorage.removeItem(key(id)); return true; } catch (e) { return false; } }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function part(id, k) { return SPEC[id].parts.filter(function (p) { return p.k === k; })[0]; }
function settled(id, k, r) { r = r || load(id); return !!r.src && !!(r.ok[k] || r.none[k]); }
function done(id, r) { r = r || load(id); return !!r.src && SPEC[id].parts.every(function (p) { return settled(id, p.k, r); }); }
function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
function btn(text, fn, cls) { var b = mk('button', cls || '', text); b.type = 'button'; b.onclick = fn; return b; }
function row(list) { var r = mk('div', 'sl-row'); list.forEach(function (b) { if (b) r.appendChild(b); }); return r; }
function pct(v) { return (v * 100).toFixed(2) + '%'; }
// a picture with rings. pins: [{ at:[x,y] or [x,y,x2,y2], tag:'words', other:true }]
function figure(p, pins, high) {
  var f = mk('div', 'sl-fig'), i = mk('img'); i.src = p.src; i.alt = p.alt || 'Your photo'; i.width = p.w; i.height = p.h; f.appendChild(i);
  f.style.width = 'min(100%, calc((100vh - ' + (high || 210) + 'px) * ' + (p.w / p.h).toFixed(4) + '))'; f.style.minWidth = 'min(100%, 280px)';
  f.marks = function (list) {
    f.querySelectorAll('.sl-ring,.sl-tag,svg').forEach(function (e) { e.remove(); });
    (list || []).forEach(function (n) {
      var a = n.at, x = a[0], y = a[1];
      if (a.length > 2) {
        var W = p.w, H = p.h, dx = (a[2] - a[0]) * W, dy = (a[3] - a[1]) * H, L = Math.hypot(dx, dy) || 1, t = W / 45, nx = -dy / L * t, ny = dx / L * t, d = 'M' + (a[0] * W + nx) + ' ' + (a[1] * H + ny) + 'L' + a[0] * W + ' ' + a[1] * H + 'L' + a[2] * W + ' ' + a[3] * H + 'L' + (a[2] * W + nx) + ' ' + (a[3] * H + ny);
        f.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#000" stroke-width="7" vector-effect="non-scaling-stroke"/><path d="' + d + '" fill="none" stroke="#FFD100" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>');
        x = (a[0] + a[2]) / 2; y = (a[1] + a[3]) / 2;
      } else { var r = mk('span', 'sl-ring' + (n.other ? ' other' : '')); r.style.left = pct(x); r.style.top = pct(y); f.appendChild(r); }
      if (n.tag) { var g = mk('span', 'sl-tag', n.tag); g.at = [x, y, a.length > 2]; f.appendChild(g); }
    });
    place();
  };
  // each name goes to the first free side of its ring: no name over another name or ring
  function place() {
    var W = f.clientWidth, H = f.clientHeight, used = []; if (!W || !H) return;
    f.querySelectorAll('.sl-ring').forEach(function (e) { var x = parseFloat(e.style.left) / 100 * W, y = parseFloat(e.style.top) / 100 * H; used.push([x - 20, y - 20, x + 20, y + 20]); });
    f.querySelectorAll('.sl-tag').forEach(function (g) {
      var w = g.offsetWidth, h = g.offsetHeight, x = g.at[0] * W, y = g.at[1] * H, d = g.at[2] ? 10 : 25, best = null, low = 1e9;
      [[x + d, y - h / 2], [x - d - w, y - h / 2], [x - w / 2, y - d - h], [x - w / 2, y + d], [x + 6, y - d - h], [x + 6, y + d], [x - w - 6, y - d - h], [x - w - 6, y + d], [x - w / 2, y - d - 2 * h - 4], [x - w / 2, y + d + h + 4]].forEach(function (c) {
        var l = Math.max(2, Math.min(W - w - 2, c[0])), t = Math.max(2, Math.min(H - h - 2, c[1])), bad = Math.abs(l - c[0]) + Math.abs(t - c[1]);
        used.forEach(function (u) { bad += Math.max(0, Math.min(l + w, u[2]) - Math.max(l, u[0])) * Math.max(0, Math.min(t + h, u[3]) - Math.max(t, u[1])); });
        if (bad < low) { low = bad; best = [l, t]; }
      });
      g.style.left = best[0] + 'px'; g.style.top = best[1] + 'px'; used.push([best[0], best[1], best[0] + w, best[1] + h]);
    });
  }
  if (window.ResizeObserver) new ResizeObserver(place).observe(f);
  f.marks(pins);
  f.onTap = function (fn) {   // also with the keyboard: arrows move the ring, Enter sets it
    var at = [.5, .5]; f.classList.add('tap'); f.tabIndex = 0; f.setAttribute('role', 'application'); f.setAttribute('aria-label', 'Your photo. Tap a place, or use the arrow keys and Enter.');
    f.onclick = function (e) { var b = f.getBoundingClientRect(); at = [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))]; fn(at); };
    f.onkeydown = function (e) { var m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (m) { e.preventDefault(); at = [Math.max(0, Math.min(1, at[0] + m[0])), Math.max(0, Math.min(1, at[1] + m[1]))]; f.marks([{ at: at }]); } else if (e.key === 'Enter') { e.preventDefault(); fn(at); } };
  };
  f.rest = function () { f.classList.remove('tap'); f.onclick = f.onkeydown = null; f.removeAttribute('tabindex'); f.removeAttribute('role'); };
  return f;
}
// a close look at one place
function crop(p, at, zoom) {
  var c = mk('div', 'sl-crop'), i = mk('img'), z = zoom || 3; i.src = p.src; i.alt = 'A close look'; i.style.width = z * 100 + '%';
  // near the edge the ring moves, so no empty strip is seen
  function side(v, big) { var s = Math.min(0, Math.max(100 - big, 50 - v * big)); return [s, s + v * big]; }
  var X = side(at[0], z * 100), Y = side(at[1], Math.max(100, z * p.h / p.w * 4 / 3 * 100)), g = mk('span', 'sl-ring');
  i.style.left = X[0] + '%'; i.style.top = Y[0] + '%'; g.style.left = X[1] + '%'; g.style.top = Y[1] + '%'; c.appendChild(i); c.appendChild(g); return c;
}

// ---- the photo, the rings, the check ----
function capture(box, id, opt) {
  opt = opt || {}; var P = SPEC[id], r = load(id), img = null, turn = 0, draft = null, file = null, names = true, sure = 0, gone = null, msg = '', full = null, sent = false, phone = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  box.classList.add('sl');
  function keep() { if (!save(id, r)) msg = 'This device has no room for the photo. Free some room, then try again.'; if (opt.change) opt.change(); }
  function take(cam) {
    var n = mk('input'); n.type = 'file'; n.hidden = true; if (cam) n.setAttribute('capture', 'environment'); n.setAttribute('data-in', cam ? 'take' : 'pick'); n.setAttribute('aria-label', 'Choose a photo'); LabPhoto.accept(n); document.body.appendChild(n);
    n.onchange = function () { var f = n.files[0]; n.remove(); got(f); }; box.input = n; n.click();
  }
  function got(f) { LabPhoto.open(f, function (t) { msg = t; draw(); }, function (i) { img = i; file = f; turn = 0; msg = ''; draw(); }); }
  box.got = got;
  // the full-size photo is never kept by the site: on a phone the student sends it to their own app (Stephen, 1/2/2027)
  function named(f) {
    var ext = { 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[f.type] || 'jpg';
    try { return new File([f], 'BIOS101 ' + P.labName + ' ' + P.name + ' ' + today() + '.' + ext, { type: f.type || 'image/jpeg' }); } catch (e) { return f; }
  }
  function saveStep(L, R, say) {
    var share = !!(navigator.canShare && navigator.canShare({ files: [full] }));
    function next() { full = null; sent = false; msg = ''; draw(); }
    L.appendChild(figure(r, [], 330));
    if (sent) { R.appendChild(mk('p', 'sl-q', 'Sent to the app you picked.')); R.appendChild(mk('p', '', 'Open that app later to check that your photo is there.')); R.appendChild(say); R.appendChild(row([btn('Continue', next, 'go big')])); return; }
    R.appendChild(mk('p', 'sl-q', 'Save your full photo'));
    R.appendChild(mk('p', '', '<b>Save it now, or only the small copy is kept.</b>'));
    R.appendChild(mk('p', 'sl-caution', share
      ? 'Caution: your photo goes to the account signed in to the app you pick (OneDrive, Google Drive, Flickr or Mail). Use your own phone, never a shared one. Keep it private.'
      : 'Caution: this browser cannot send the photo to an app. Save it to this phone, then move it to your own OneDrive or Google Drive. Keep it private.'));
    R.appendChild(say);
    var main;
    if (share) main = btn('📤 Save to OneDrive, Google Drive…', function () {
      navigator.share({ files: [full] }).then(function () { sent = true; msg = ''; draw(); }, function (e) { if (e && e.name !== 'AbortError') { msg = 'The photo was not sent. Tap the button again.'; draw(); } });
    }, 'go big');
    else { main = mk('a', 'sl-save', '⬇ Save to this phone'); main.href = URL.createObjectURL(full); main.download = full.name; main.onclick = function () { setTimeout(function () { sent = true; draw(); }, 500); }; }
    R.appendChild(row([main, btn('Skip', next, 'soft')]));
  }
  box.start = function () { if (img || r.src) return false; take(phone); return true; };   // no photo yet: the camera on a phone, the file window on a computer
  function pinned() { return P.parts.filter(function (p) { return r.pins[p.k]; }); }
  function marks() { return pinned().map(function (p) { return { at: r.pins[p.k], tag: names ? p.name : '' }; }); }
  function back() {   // one step back: the last answer opens again
    var l = P.parts.slice().reverse(), a = l.filter(function (p) { return r.ok[p.k]; })[0], b = l.filter(function (p) { return r.pins[p.k] || r.none[p.k]; })[0];
    if (draft) draft = null; else if (a) delete r.ok[a.k]; else if (b) { delete r.pins[b.k]; delete r.none[b.k]; } msg = ''; keep(); draw();
  }
  function backBtn() { return draft || pinned().length || Object.keys(r.none).length ? btn('← One step back', back, 'soft') : null; }
  function draw() {
    box.textContent = ''; var two = mk('div', 'sl-two'), L = mk('div'), R = mk('div'), say = mk('p', 'sl-say'); say.setAttribute('role', 'status'); say.textContent = msg; two.appendChild(L); two.appendChild(R); box.appendChild(two);
    var left = P.parts.filter(function (p) { return !r.pins[p.k] && !r.none[p.k]; })[0], check = P.parts.filter(function (p) { return r.pins[p.k] && !r.ok[p.k]; })[0], total = P.parts.length;
    if (img) {   // 2. is it the right way up?
      var w = LabPhoto.whole(img, turn); L.appendChild(figure(w)); R.appendChild(mk('p', 'sl-q', 'Is the photo clear?')); R.appendChild(mk('p', '', 'You must be able to see single cells. If not, take it again.')); R.appendChild(say);
      R.appendChild(row([btn('Use this photo', function () { r = { v: 1, id: id, date: today(), src: w.src, w: w.w, h: w.h, pins: {}, none: {}, ok: {} }; img = null; draft = null; keep(); if (window.Photos && file) Photos.keep(id, P, file); full = phone && file ? named(file) : null; sent = false; file = null; draw(); }, 'go'), btn('↻ Turn', function () { turn = (turn + 1) % 4; draw(); }), btn('Take another', function () { img = null; draw(); }, 'soft')])); return;
    }
    if (full && r.src) { saveStep(L, R, say); return; }   // 2b. send the full photo to their own app
    if (!r.src) {   // 1. the photo
      var ex = figure(P.ref, [], 330); L.appendChild(ex); L.appendChild(mk('p', '', 'This is what you look for. (' + (P.ref.word || 'Textbook') + ' photo)'));
      R.appendChild(mk('p', 'sl-q', 'Take a photo of your ' + P.html + ', ' + P.lens + ' lens.'));
      R.appendChild(mk('ul', '', '<li>Focus with your eye first.</li><li>Hold the camera close to the ocular.</li><li>Move slowly until you see the round, bright field.</li><li>Hold still. Take the photo.</li>'));
      // OneDrive first, then the camera. My Slides has this once, at the top of the page
      if (window.Photos && !opt.here) R.appendChild(Photos.bar());
      R.appendChild(row([phone ? btn('📷 Take the photo', function () { take(true); }, 'go big') : null, phone ? null : btn('📷 Take a photo', function () { msg = 'Take it with your phone: open this page on your phone and tap Take the photo. Then you can save it to your own OneDrive or Google Drive.'; draw(); }, 'go'), btn('🖼 Choose a photo', function () { take(false); }), gone ? btn('↶ Bring my photo back', function () { r = gone; gone = null; keep(); if (window.Photos) Photos.shelve(id, false); draw(); }) : null]));
      if (phone) R.appendChild(mk('p', '', 'After the photo, you can save it to your own OneDrive, Google Drive or another app, so it does not fill your phone. You sign in inside that app.'));
      if (!phone) R.appendChild(mk('p', '', '<b>Photo on your phone?</b> <span class="bios-closed-only">On your phone, sign in and open <b>Review</b>, then <b>My Slides</b>. Take the photo there. Then reload this page: the photo is here too.</span><span class="bios-open-only">Open this page on your phone and take the photo there. There you can save it to your own OneDrive or Google Drive.</span>'));
      R.appendChild(say); return;
    }
    if (left) {   // 3. one ring at a time
      var f = figure(r, marks()); L.appendChild(f); var p = left, no = P.parts.indexOf(p) + 1, zoom = mk('div');
      R.appendChild(mk('p', 'sl-n', 'Find ' + no + ' of ' + total)); R.appendChild(mk('p', 'sl-q', p.tap)); R.appendChild(say); R.appendChild(zoom);
      var keepB = btn('Keep it', function () { r.pins[p.k] = draft.map(function (v) { return Math.round(v * 1e4) / 1e4; }); draft = null; keep(); draw(); }, 'go'); keepB.hidden = true;
      R.appendChild(row([keepB, btn('I can’t find it', function () { r.none[p.k] = 1; draft = null; keep(); draw(); }, 'soft'), backBtn()]));
      var again = function () {
        var ok = draft && (!p.two || draft.length > 2); f.marks(marks().concat(draft ? [{ at: draft }] : [])); keepB.hidden = !ok; zoom.textContent = '';
        if (draft && !p.two) { var z = crop(r, draft); z.classList.add('small'); zoom.appendChild(z); zoom.appendChild(mk('p', '', 'You tapped here. Not the right place? Tap the photo again.')); }
        if (p.two && draft) zoom.appendChild(mk('p', '', ok ? 'Not right? Tap the first end again.' : 'Now tap the other end.'));
      };
      f.onTap(function (at) { draft = p.two && draft && draft.length === 2 ? draft.concat(at) : at.slice(); if (f.contains(document.activeElement)) f.focus(); again(); }); again(); return;
    }
    if (check) {   // 4. the check: a wrong ring would come back in every review
      var q = check, n = P.parts.indexOf(q) + 1; L.appendChild(mk('p', 'sl-n', 'Check ' + n + ' of ' + total + ': ' + q.name));
      if (q.two) L.appendChild(figure(r, [{ at: r.pins[q.k] }], 280));
      else {
        var pair = mk('div', 'sl-pair'), a = mk('figure'), b = mk('figure'); a.appendChild(crop(r, r.pins[q.k])); a.appendChild(mk('figcaption', '', 'Your photo')); b.appendChild(crop(P.ref, P.ref.pins[q.k], 4)); b.appendChild(mk('figcaption', '', (P.ref.word || 'Textbook') + ': ' + q.name)); pair.appendChild(a); pair.appendChild(b); L.appendChild(pair);
      }
      R.appendChild(mk('p', 'sl-q', q.two ? 'Does your line follow ' + q.like + '?' : 'Look at both. Is your ring on ' + q.like + '?')); R.appendChild(say);
      R.appendChild(row([btn('Yes', function () { r.ok[q.k] = 1; keep(); draw(); }, 'go'), btn('No, I want to move it', function () { delete r.pins[q.k]; keep(); draw(); }), backBtn()]));
      R.appendChild(mk('p', '', 'Not sure? Ask your instructor to look at it with you.')); return;
    }
    var g = figure(r, marks()); L.appendChild(g);   // 5. finished
    var none = P.parts.filter(function (x) { return r.none[x.k]; });
    R.appendChild(mk('p', 'sl-q', '✓ Your photo is ready.')); R.appendChild(mk('p', '', 'It comes back in <b>Review</b>, so you see your own slide again before the quiz.'));
    if (none.length) R.appendChild(mk('p', '', '<b>Not on your photo:</b> ' + none.map(function (x) { return x.name; }).join(', ') + '. In Review you find it on ' + (P.ref.word ? 'another' : 'the textbook') + ' photo.'));
    R.appendChild(say); if (window.Photos && !opt.here) R.appendChild(Photos.bar()); var link = opt.here ? null : mk('a', '', 'Open My Slides'); if (link) link.href = BASE + 'student/my-slides.html';
    R.appendChild(row([btn(names ? 'Hide the names' : 'Show the names', function () { names = !names; draw(); }), link, none.length ? btn('Look again for: ' + none[0].name, function () { delete r.none[none[0].k]; keep(); draw(); }) : null, backBtn(),
      btn(sure ? 'Tap again to remove the photo' : 'Remove photo', function () { if (!sure) { sure = 1; draw(); return; } sure = 0; gone = r; r = { v: 1, id: id, pins: {}, none: {}, ok: {} }; keep(); if (window.Photos) Photos.shelve(id, true); draw(); }, 'soft')]));
  }
  draw(); return { draw: function () { r = load(id); draw(); } };
}

// ---- the questions ----
function items(list) {   // only photos with every ring checked
  var out = []; (list || Object.keys(SPEC)).forEach(function (id) { var P = SPEC[id]; if (!P || !done(id)) return;
    P.parts.concat(P.extra).forEach(function (p) { out.push({ id: 'slide-' + id + '-' + p.k, lab: P.lab, slide: id, k: p.k, href: P.href }); }); }); return out;
}
function near(p, l) { var i, m = 1e9, a, b, dx, dy, t; for (i = 1; i < l.length; i++) { a = l[i - 1]; b = l[i]; dx = b[0] - a[0]; dy = b[1] - a[1]; t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m; }
function within(p, l) { var i, j, on = false; for (i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) on = !on; return on; }
// on the other photo: is the tap on this structure? dots = round things, lines = chains or edges, inside = areas (away from their edge)
function inZone(o, k, at) {
  var p = [at[0] * o.w, at[1] * o.h], z = o.zones[k];
  function dot(zz) { return zz.dots.some(function (d) { return Math.hypot(p[0] - d[0], p[1] - d[1]) <= d[2]; }); }
  if (z.dots) return dot(z);
  if (z.inside) return !dot(o.zones[z.not]) && z.inside.some(function (l) { return within(p, l) && near(p, l.concat([l[0]])) > z.edge; });
  return !(o.zones.het && dot(o.zones.het)) && z.lines.some(function (l) { return near(p, l) <= z.wide; });
}
// level 0: a ring, which structure is it? 1: no ring, find it on your own photo. 2 and more: find it on a photo you did not take. done(right) is called once, after the answer is shown.
function ask(box, it, level, fin, rec) {
  var P = SPEC[it.slide], r = rec || load(it.slide), p = part(it.slide, it.k), x = P.extra.filter(function (e) { return e.k === it.k; })[0], w = mk('div', 'sl'), two = mk('div', 'sl-two'), L = mk('div'), R = mk('div');
  w.appendChild(two); two.appendChild(L); two.appendChild(R); box.appendChild(w);
  function end(right, why) { R.appendChild(mk('p', 'sl-q', right ? '✓ Yes.' : 'Not this time.')); if (why) R.appendChild(mk('p', '', why)); fin(right, R); }
  function choose(q, o, a, why, after) {
    R.appendChild(mk('p', 'sl-q', q)); var c = mk('div', 'sl-opts'), ord = o.map(function (t, i) { return i; }).sort(function () { return Math.random() - .5; }); R.appendChild(c);
    ord.forEach(function (i) { c.appendChild(btn(o[i], function () { [].forEach.call(c.children, function (b, n) { b.disabled = true; if (ord[n] === a) { b.className = 'right'; b.innerHTML = '✓ ' + o[a]; } else if (ord[n] === i) { b.className = 'wrong'; b.innerHTML = '✗ ' + o[i]; } }); if (after) after(); end(i === a, why); })); });
  }
  if (x) {
    var own = x.all || r.pins[x.pin], pic = own ? r : P.other; L.appendChild(figure(pic, x.all ? [] : [{ at: own || P.other.show[x.pin] }], 260));
    if (!own) L.appendChild(mk('p', '', (P.ref.word ? 'Another photo: you did not find this on yours.' : 'Textbook photo: you did not find this cell on yours.'))); return choose(x.q, x.o, x.a, x.why);
  }
  if (p.two || level < 1 && r.pins[p.k]) {
    var src = r.pins[p.k] ? r : P.ref, at = r.pins[p.k] || P.ref.pins[p.k], f0 = figure(src, [{ at: at }], 260), all = P.parts.map(function (e) { return e.name; }); L.appendChild(f0);
    return choose(p.two ? 'What does the line mark?' : 'What is in the ring?', all, P.parts.indexOf(p), p.why, function () { f0.marks([{ at: at, tag: p.name }]); });
  }
  var mine = level < 2 && !!r.pins[p.k], pic2 = mine ? r : P.other, f = figure(pic2, [], 260); L.appendChild(f); L.appendChild(mk('p', '', mine ? 'Your own photo, ' + P.lens + ' lens.' : 'A photo you did not take. (' + P.other.credit + ')'));
  R.appendChild(mk('p', 'sl-q', p.tap)); R.appendChild(mk('p', '', mine ? 'Your ring is hidden. Find it again.' : 'Look for the same structure in a new picture.'));
  f.onTap(function (at) {
    f.rest(); f.marks([{ at: at }]);
    if (!mine) { var ok = inZone(P.other, p.k, at); f.marks(ok ? [{ at: at, tag: p.name }] : [{ at: at, other: true, tag: 'your tap' }, { at: P.other.show[p.k], tag: p.name }]); return end(ok, p.why); }
    var pin = r.pins[p.k], d = Math.hypot(at[0] - pin[0], (at[1] - pin[1]) * r.h / r.w); if (d < .05) { f.marks([{ at: pin, tag: p.name }]); return end(true, p.why); }
    // another cell of the same kind is right too: the student looks and decides
    f.marks([{ at: at, other: true, tag: 'now' }, { at: pin, tag: 'your ring' }]); var pair = mk('div', 'sl-pair'), a = mk('figure'), b = mk('figure'), q = mk('p', 'sl-q', 'Is it the same kind of cell as your ring?'), go;
    a.appendChild(crop(r, at)); a.appendChild(mk('figcaption', '', 'Your tap now')); b.appendChild(crop(r, pin)); b.appendChild(mk('figcaption', '', 'Your ring: ' + p.name)); pair.appendChild(a); pair.appendChild(b); R.appendChild(pair); R.appendChild(q);
    function say(v) { go.remove(); q.remove(); end(v, p.why); } go = row([btn('Yes, the same kind', function () { say(true); }, 'go'), btn('No', function () { say(false); })]); R.appendChild(go);
  });
}
window.MySlides = { SPEC: SPEC, key: key, load: load, save: save, settled: settled, done: done, items: items, capture: capture, ask: ask, figure: figure, inZone: inZone };
})();

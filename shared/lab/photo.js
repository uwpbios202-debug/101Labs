/* A photo under the sketch pad: { type: 'draw', photo: 'my strip' } in bench.js. The photo is made small here, on the device, and becomes the background of the drawing: 1200 x 720 at most, a JPEG of at most 55,000 characters, about 40 KB: the small review copy (12/28/2026), so about four times as many fit
 * (the account takes 600,000 for one page). Place and date inside the original file are not kept. LabPhoto(slot, pad, name) returns a function that shows the right buttons again.
 * iPhone: Safari hands over a JPEG when a page asks for JPEG, so HEIC is no problem there. A computer often cannot open HEIC: then the student is told what to do. */
(function () {
'use strict';
var W = 1200, H = 720, MOST = 55000, BIG = 40e6;
var apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
var phone = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
document.head.insertAdjacentHTML('beforeend', '<style>body .ph-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px}body .ph-bar button{width:auto;min-height:44px;margin:0;padding:4px 10px;border:2px solid var(--g,#00502f);border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:600;text-transform:none;box-shadow:none;cursor:pointer}body .ph-bar button.main{background:#FFD100;border-color:#000}body .ph-bar p{flex:1 1 100%;margin:0;color:#000;text-align:left}body .ph-bar p.ph-caution{padding:6px 10px;border:2px solid #b45309;border-radius:8px;background:#fff7e6;font-weight:700}.ph-bar [hidden]{display:none!important}@media print{.ph-bar{display:none!important}}</style>');
function fit(img, turn, zoom) {   // the whole photo stands in the middle, with white room for the labels
  var w = img.naturalWidth, h = img.naturalHeight, side = turn % 2, c = document.createElement('canvas'), x, q = .85, k, s;
  for (k = 1; k > .3; k *= .8) {
    c.width = Math.round(W * k); c.height = Math.round(H * k); x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    var z = Math.min(c.width / (side ? h : w), c.height / (side ? w : h)) * zoom;
    x.translate(c.width / 2, c.height / 2); x.rotate(turn * Math.PI / 2); x.drawImage(img, -w * z / 2, -h * z / 2, w * z, h * z);
    for (q = .85; q > .5; q -= .1) { s = c.toDataURL('image/jpeg', q); if (s.length <= MOST) return s; }
  }
  return s;
}
function whole(img, turn) {   // the photo in its own form, 1200 on its long side at most: { src, w, h }
  var w = img.naturalWidth, h = img.naturalHeight, side = turn % 2, c = document.createElement('canvas'), k, z, q, s;
  for (k = 1200; k > 400; k *= .8) {
    z = Math.min(1, k / Math.max(w, h)); c.width = Math.round((side ? h : w) * z); c.height = Math.round((side ? w : h) * z); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    x.translate(c.width / 2, c.height / 2); x.rotate(turn * Math.PI / 2); x.drawImage(img, -w * z / 2, -h * z / 2, w * z, h * z);
    for (q = .85; q > .5; q -= .1) { s = c.toDataURL('image/jpeg', q); if (s.length <= MOST) return { src: s, w: c.width, h: c.height }; }
  }
  return { src: s, w: c.width, h: c.height };
}
function accept(n) { n.accept = apple ? 'image/jpeg,image/png' : n.getAttribute('data-in') === 'take' ? 'image/*' : 'image/*,.heic,.heif'; }
function open(f, say, done) {   // done gets the picture; everything that goes wrong is said in plain words
  if (!f) return;
  var heic = /hei[cf]/i.test(f.type + ' ' + f.name);
  if (!heic && f.type && !/^image\//.test(f.type)) return say('That file is not a photo. Choose a photo.');
  if (f.size > BIG) return say('This photo is too big. Take a screenshot of it, and choose the screenshot.');
  say('Opening the photo…');
  var u = URL.createObjectURL(f), i = new Image();
  i.onload = function () { if (Math.min(i.naturalWidth, i.naturalHeight) < 200) { URL.revokeObjectURL(u); return say('This photo is too small to see anything. Choose a larger one.'); } done(i); URL.revokeObjectURL(u); };
  i.onerror = function () { URL.revokeObjectURL(u); say(heic ? 'This computer cannot open an iPhone HEIC photo. Open this page on your iPhone and add it there. Or take a screenshot of the photo, and send yourself the screenshot.' : 'This photo did not open. Try another one, or a screenshot of it.'); };
  i.src = u;
}
window.LabPhoto = function (slot, pad, name) {
  var img = null, turn = 0, zoom = 1, full = null, bar = document.createElement('div'); bar.className = 'ph-bar';
  var lens = /slide/i.test(name);   // a photo through the microscope, not of a paper strip or a sheet
  bar.innerHTML = '<button type="button" class="main" data-ph="take">📷 Take a photo</button><button type="button" data-ph="pick">🖼 Choose a photo of ' + name + '</button>' +
    '<button type="button" data-ph="turn">↻ Turn</button><button type="button" data-ph="in">＋ Bigger</button><button type="button" data-ph="out">－ Smaller</button><button type="button" data-ph="off">Remove photo</button>' +
    '<input type="file" hidden data-in="take" capture="environment" aria-label="Take a photo"><input type="file" hidden data-in="pick" aria-label="Choose a photo"><p role="status"></p><p class="ph-caution" hidden></p><button type="button" class="main" data-ph="send" hidden></button>';
  slot.insertBefore(bar, slot.firstChild);
  function b(k) { return bar.querySelector('[data-ph="' + k + '"]'); }
  function say(t) { bar.querySelector('p').textContent = t; }
  // the site keeps only the small copy: on a phone the full photo goes to the student's own app (Stephen, 1/2/2027)
  function canShare() { return !!(navigator.canShare && full && navigator.canShare({ files: [full] })); }
  function saving(f) {
    full = null;
    if (f && phone) { var ext = { 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[f.type] || 'jpg', d = new Date(); try { full = new File([f], 'BIOS101 ' + document.title.replace(/[^A-Za-z0-9 -]+/g, ' ').trim() + ' ' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.' + ext, { type: f.type || 'image/jpeg' }); } catch (e) { full = f; } }
    var c = bar.querySelector('.ph-caution'); c.hidden = b('send').hidden = !full; if (!full) return;
    b('send').textContent = canShare() ? '📤 Save to OneDrive, Google Drive…' : '⬇ Save to this phone';
    c.textContent = canShare() ? 'Save your full photo now, or only the small copy is kept. Caution: it goes to the account signed in to the app you pick (OneDrive, Google Drive, Flickr or Mail). Use your own phone, never a shared one. Keep it private.'
      : 'Save your full photo now, or only the small copy is kept. Save it to this phone, then move it to your own OneDrive or Google Drive. Keep it private.';
  }
  function send() {
    function done(t) { saving(null); say(t); }
    if (canShare()) return navigator.share({ files: [full] }).then(function () { done('Sent to the app you picked. Open that app later to check that your photo is there.'); }, function (e) { if (e && e.name !== 'AbortError') say('The photo was not sent. Tap the button again.'); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(full); a.download = full.name; document.body.appendChild(a); a.click(); a.remove(); done('Saved to this phone. Move it to your own OneDrive or Google Drive.');
  }
  function show() {
    var on = !!pad.data().base; if (!on) img = null;
    ['turn', 'in', 'out'].forEach(function (k) { b(k).hidden = !(on && img); }); b('off').hidden = !on; b('in').disabled = zoom > 3; b('out').disabled = zoom <= 1;
  }
  function put(first) { pad.photo(fit(img, turn, zoom), !first); show(); }
  function take(f) { open(f, say, function (i) { img = i; turn = 0; zoom = 1; put(true); saving(f); say(/strip/i.test(name) ? 'Your photo is in. Now drag an arrow from each band and type its name.' : 'Your photo is in. Now use Arrow and Label to name what you see.'); }); }
  bar.querySelectorAll('input').forEach(function (n) { accept(n); n.onchange = function (e) { e.stopPropagation(); var f = n.files[0]; take(f); n.value = ''; }; });
  bar.onclick = function (e) {
    var k = e.target.closest('[data-ph]'); if (!k) return; k = k.getAttribute('data-ph');
    if (k === 'take' && !phone) return say('Take it with your phone: open this page on your phone and tap Take a photo. Then you can save it to your own OneDrive or Google Drive.');
    if (k === 'take' || k === 'pick') return bar.querySelector('[data-in="' + k + '"]').click();
    if (k === 'send') return send();
    if (k === 'off') { pad.photo(null); saving(null); show(); return say('The photo is gone. ↶ Undo brings it back.'); }
    if (k === 'turn') turn = (turn + 1) % 4; if (k === 'in') zoom *= 1.25; if (k === 'out') zoom = Math.max(1, zoom / 1.25);
    put(false);
  };
  say(lens ? 'Focus with your eye first. Hold the camera close to the eyepiece and fill the picture with the bright field.' : 'Lay it flat in good light. Fill the picture with ' + name + '.'); show();
  return show;
};
window.LabPhoto.open = open; window.LabPhoto.whole = whole; window.LabPhoto.accept = accept;
})();

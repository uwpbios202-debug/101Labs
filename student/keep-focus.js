/* For the keyboard and the screen reader. The pages draw themselves again after a tap, so the button that had the focus is gone and the reader is
 * back at the top of the page. This puts the focus on the same button of the new screen. If it is not there any more: on the nearest thing before it that still is,
 * or on the title of the new screen. A page that sets the focus itself is left alone. */
(function () {
'use strict';
var CAN = 'button,a[href],input,select,textarea,summary,[tabindex]', last = null, opener = null;
function seen(e) { return e.getClientRects().length && !e.disabled; }
// who it is, without its place: the id, or the data-names and the words. Numbers may change ("Add these dates (3)")
function face(e) {
  if (e.id) return '#' + e.id;
  var d = [].filter.call(e.attributes, function (a) { return /^data-/.test(a.name); }).map(function (a) { return a.name + '=' + a.value; }).join(';');
  return e.tagName + '|' + d + '|' + (d ? '' : (e.getAttribute('aria-label') || e.textContent || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 60));
}
function all(root) { return [].filter.call(root.querySelectorAll(CAN), seen); }
function note(e) {
  var w = face(e), l = all(document).filter(function (x) { return face(x) === w; }), home = e.closest('dialog');
  return { e: e, face: w, n: l.indexOf(e), dialog: home, box: home || e.closest('main') || document.body };
}
function put(e, title) { if (title && !e.hasAttribute('tabindex')) e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true }); var r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) e.scrollIntoView({ block: 'nearest' }); }
function find(m) { var l = all(document).filter(function (x) { return face(x) === m.face; }); return l[m.n] || l[l.length - 1] || null; }
function free() { var a = document.activeElement; return !a || a === document.body || a === document.documentElement || !a.isConnected; }
function back(m) {
  if (!m || !free()) return;
  var open = document.querySelector('dialog[open]'), e = find(m); if (e && open && !open.contains(e)) e = null;
  if (e) return put(e);
  var box = open || document.querySelector('main') || document.body, h = [].filter.call(box.querySelectorAll('h2,h1,h3'), seen)[0];
  if (h) put(h, true);
}
// the next thing after a button that was switched off
function next(m) {
  var l = all(m.box).filter(function (x) { return m.e.compareDocumentPosition(x) & 4; }); if (l[0]) put(l[0]); else back(m);
}
// with the Tab key: a thing that lies behind the navbar or behind the bar at the bottom is moved to where the student can see it
var tab = 0; document.addEventListener('keydown', function (x) { if (x.key === 'Tab') tab = Date.now(); }, true);
function clear(e) {
  if (!e.isConnected || e.closest('dialog,nav,.end')) return; var r = e.getBoundingClientRect(), top = 0, low = innerHeight;
  [].forEach.call(document.querySelectorAll('nav.bios-nav,.end'), function (b) { if (!seen(b) || getComputedStyle(b).position !== 'sticky') return; var q = b.getBoundingClientRect(); if (b.tagName === 'NAV') { if (q.top <= 1) top = q.bottom; } else if (q.bottom >= innerHeight - 1) low = q.top; });
  if (r.bottom > low - 4) window.scrollBy(0, Math.min(r.bottom - low + 8, r.top - top - 8)); else if (r.top < top + 4) window.scrollBy(0, r.top - top - 8);
}
document.addEventListener('focusin', function (x) { last = note(x.target); if (Date.now() - tab < 400) clear(x.target); });
// the button that opened a window gets the focus again when the window closes
new MutationObserver(function (l) {
  if (l.some(function (m) { return m.type === 'attributes' && m.target.tagName === 'DIALOG' && m.target.open && m.oldValue === null; }) && last && !last.dialog) opener = last;
  l.some(function (m) { if (m.type !== 'attributes' || m.target.tagName !== 'DIALOG' || m.target.open) return false; var o = opener; opener = null; setTimeout(function () { back(o); }, 0); return true; });
  // the button was switched off or hidden by the tap
  if (last && l.some(function (m) { return m.attributeName === 'disabled' || m.attributeName === 'hidden'; })) { var k = last; setTimeout(function () { if (last === k && k.e.isConnected && !seen(k.e) && (free() || document.activeElement === k.e)) { k.e.blur(); next(k); } }, 40); }
  // the button is gone: after the page has finished drawing
  if (last && !last.e.isConnected && free()) { var m = last; last = null; setTimeout(function () { back(m); }, 0); }
}).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'disabled', 'hidden'], attributeOldValue: true });
})();

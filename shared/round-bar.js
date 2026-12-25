/* The study round of My Study Plan, on every page. planner.js uses the clock and the sound; on the other pages this file also shows a slim bar with the minutes left.
 * The bar is part of the navbar (last row), so it never lies on top of a button or the menu.
 * bios101.studyPlan.run  = the running round. On this device only, never sent. planner.js writes it. This file changes one thing in it: phase "rang" or "late" when the time is up.
 * bios101.studyPlan.seen = {end, at, gone}: when a page was last open during this round, and how long no page was. A round is only counted by itself when a page was there at the end
 *   and never away for more than 5 minutes. Else (tab closed, phone asleep) the planner asks. So there is never a false finished round.
 * The sound: one page at a time holds the lock "bios101.round". Only that page rings. When it is closed, the next open page takes over.
 */
(function () {
'use strict';
if (window.BIOS101Round) return;
var RUN = 'bios101.studyPlan.run', SEEN = 'bios101.studyPlan.seen', MIN = 60000, AWAY = 90000, LONG = 5 * MIN, bar = null, tick = 0, moved = [];
function read(k) { var x = null; try { x = JSON.parse(localStorage.getItem(k || RUN)); } catch (e) { /* storage is off */ } return x && typeof x === 'object' && !Array.isArray(x) ? x : null; }
function write(k, x) { try { if (x) localStorage.setItem(k, JSON.stringify(x)); else localStorage.removeItem(k); } catch (e) { /* the timer still works on this page */ } }
function begin(r) { write(SEEN, { end: r.end, at: Date.now(), gone: 0 }); }
// called about once a second: 'on', 'rang' (the end was seen) or 'late' (nobody was there: ask)
function beat(r) {
  var now = Date.now(), s = read(SEEN), gap; if (!s || s.end !== r.end) s = { end: r.end, at: now, gone: 0, fresh: 1 }; gap = now - s.at; if (gap > AWAY) s.gone += gap;
  if (now < r.end) { if (s.fresh || gap > 10000) { delete s.fresh; s.at = now; write(SEEN, s); } return 'on'; }
  return now - r.end > AWAY || s.gone > LONG || gap > AWAY ? 'late' : 'rang';
}
// ---- the sound ----
var ctx = null, free = null, want = null, holds = false;
function hush() { if (ctx) { try { ctx.close().catch(function () {}); } catch (e) { /* closed */ } ctx = null; } }
function play() {   // set now, so it rings on time while the student is in another tab
  hush(); if (!want || !holds) return; var ms = want.end - Date.now(), v = want.vol; if (ms <= 0 || !v) return;
  try {
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var c = ctx = new A(); if (c.resume) c.resume().catch(function () {});
    [523, 659, 784].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + ms / 1000 + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1); });
  } catch (e) { /* no sound: the page still shows it */ }
}
function ring(end, vol) {   // this page wants to ring at that time. It does when it holds the lock
  want = { end: end, vol: vol }; if (holds) return play(); if (free) return;
  if (!navigator.locks) { holds = true; return play(); }
  free = function () {}; navigator.locks.request('bios101.round', function () { return new Promise(function (ok) { if (!want) { free = null; ok(); return; } holds = true; free = ok; play(); }); }).catch(function () { free = null; });
}
function quiet() { want = null; hush(); if (holds) { holds = false; if (free) free(); free = null; } }
// a browser lets a page make sound only after a tap: then set the sound again, at the right time
['pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (ctx && ctx.state === 'suspended') play(); }, true); });
window.BIOS101Round = { read: read, write: function (r) { write(RUN, r); if (!r) write(SEEN, null); }, begin: begin, beat: beat, ring: ring, quiet: quiet };
if (/\/student\/planner\.html$/.test(location.pathname)) return;

// ---- the bar ----
function line(r) {
  var n = Math.ceil((r.end - Date.now()) / MIN), left = n > 1 ? n + ' minutes left' : 'Less than a minute';
  if (r.phase === 'focus' || r.phase === 'void') return [left, r.name]; if (r.phase === 'break') return r.end > Date.now() ? ['Break', left] : ['Break is over', '']; if (r.phase === 'rang' || r.phase === 'check') return ['Time!', 'Say one thing you learned.']; if (r.phase === 'late') return ['Time was up.', r.name]; return null;
}
// a few pages keep something under the navbar at a fixed height: it moves down by the height of the bar
function room(h) {
  moved.forEach(function (m) { if (m.e.style.top === m.now) m.e.style.top = m.was; }); moved = []; if (!h) return; var nav = bar.parentNode, base = nav.getBoundingClientRect().height - h;
  [].forEach.call(document.querySelectorAll('body *'), function (e) { if (nav.contains(e)) return; var s = getComputedStyle(e), t = parseFloat(s.top); if (s.position !== 'sticky' || !(t >= base - 6 && t < base + 24)) return; var m = { e: e, was: e.style.top }; e.style.top = t + h + 'px'; m.now = e.style.top; moved.push(m); });
}
function off() { if (!bar) return; room(0); bar.parentNode.classList.remove('has-round'); bar.remove(); bar = null; window.dispatchEvent(new Event('resize')); }
function on() {
  var nav = document.querySelector('nav.bios-nav'); if (!nav) return false; var css = document.getElementById('round-css');
  if (!css) { css = document.createElement('style'); css.id = 'round-css'; css.textContent = '.round-bar{display:flex;align-items:center;gap:10px;box-sizing:border-box;height:44px;padding:0 10px;background:#01311a;border-top:1px solid rgba(255,255,255,.35);color:#fff;font:500 16px/1.2 Inter,"Segoe UI",system-ui,sans-serif;text-decoration:none;white-space:nowrap}.round-bar b{color:#FFD100;font-weight:700;flex:none}.round-bar span{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis}.round-bar i{flex:none;font-style:normal;font-weight:700;text-decoration:underline}.round-bar.up{background:#FFD100;color:#000}.round-bar.up b{color:#000}nav.has-round .bios-panel{max-height:calc(100vh - 100px)!important}@media print{.round-bar{display:none}}'; document.head.appendChild(css); }
  bar = document.createElement('a'); bar.className = 'round-bar'; bar.href = '/101Labs/student/planner.html'; bar.innerHTML = '<b></b><span></span><i>My plan</i>'; nav.appendChild(bar); nav.classList.add('has-round'); room(44); window.dispatchEvent(new Event('resize')); return true;
}
function show() {
  var r = read(), l; if (r && r.end && r.phase !== 'break' && r.phase !== 'check') { var b = beat(r); if (b !== 'on' && r.phase !== 'rang' && r.phase !== 'late') { r = read(); if (r && r.end) { r.phase = b; write(RUN, r); } } }
  l = r && line(r); if (!l || (r.end || r.last || 0) < Date.now() - 180 * MIN) { quiet(); off(); if (!r) { clearInterval(tick); tick = 0; } return; }
  if (r.end > Date.now()) { if (!want || want.end !== r.end || want.vol !== r.vol) ring(r.end, r.vol); } else if (want && r.end < Date.now() - 3000) quiet();
  if (!bar && !on()) return; if (!bar.isConnected) { bar = null; return; }
  var up = !/minute/.test(l.join()); bar.classList.toggle('up', up); if (bar.children[0].textContent !== l[0]) bar.children[0].textContent = l[0]; if (bar.children[1].textContent !== l[1]) bar.children[1].textContent = l[1];
  bar.setAttribute('aria-label', l.join('. ') + '. Open My Study Plan');
}
function go() { if (!tick) tick = setInterval(show, 1000); show(); }
window.addEventListener('storage', function (e) { if (e.key === RUN) go(); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
window.addEventListener('load', function () { if (bar) room(44); }); window.addEventListener('click', function () { if (bar) setTimeout(function () { if (bar) { room(0); room(44); } }, 400); }, true);
go();
})();

/* BIOS101: Undo, Clear this step, Clear all N steps. The same row on every page that keeps a student's work (Stephen, 12/26/2026).
 * Labs 6 to 10 have it in shared/lab/bench.js and Lab 4 in 04_Proteins/bench4.js. Everything else uses this file. Two taps to clear, then Undo works until the student leaves the page.
 *
 * 1. Pages on 02_Eukaryotes/prelab/mastery.js: load this after mastery.js (and after the lab's bench file), before the page's own script. Nothing else to do.
 *    A step that keeps answers of its own (custom, mount) brings clear(S), or keys: [names in S.v]. cfg.also = other names in localStorage that a clear(S) of this page changes.
 * 2. Other pages, as the last script before the navbar:
 *    <script src="/101Labs/shared/clear-work.js?v=1" data-clear="names in localStorage" data-at=".top" data-old="#start-over"></script>
 *    data-wrap: the h1 and the row share one line. data-app: a page that draws itself anew in this element, the row stays in its .head.
 *    data-at: the row goes in at the end of it (data-before: in front of it). data-old: the page's own old button, which goes away. data-name: the words on the button that clears the page.
 *    The page opens again after clearing, so its own script reads the emptied work.
 *    window.CLEAR (optional, set before this file): { step: function (saved) empties the open step in saved[name]; stepName, ok: function () is there a step to clear now; steps: how many;
 *    all: function (saved) when the page may not empty the whole record; where, go: the place on the page, when the page does not save it }
 * Undo is never kept in localStorage: the next student on this computer must not find it. */
(function () {
'use strict';
var undo = null, PASS = 'bios101.clearWork', EMPTYHIDES = /\/(0[2-9]|10)_/;   // Labs 2 to 10: no "Clear this step" on a step with nothing to clear
function el(id) { return document.getElementById(id); }
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
var st = document.createElement('style');
st.textContent = '.cw{box-sizing:border-box;min-height:34px;margin:0;padding:2px 10px;border:2px solid #5d6b62;border-radius:8px;background:#fff;color:#000;font:inherit;font-size:1rem;font-weight:700;line-height:1.2;cursor:pointer;width:auto;box-shadow:none;text-transform:none;letter-spacing:0}' +
 '.cw:hover{background:#eef1f0;color:#000}.cw:focus-visible{outline:3px solid #b88a00;outline-offset:2px}.cw[hidden]{display:none!important}.cw.sure{background:#fdeceb;border-color:#a3261b}#undoClear.cw{border-color:#b88a00;background:#fff6d6}#undoClear.cw:disabled{opacity:.55;cursor:default}' +
 '#clearedSay{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.cwrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;margin:4px 0 4px auto}.cwline{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:space-between}.cwline h1{margin:0}.head .cwrow{margin:0 0 0 auto}.head .end~.cwrow{margin-left:0}.head:has(.cwrow){flex-wrap:wrap!important}.top:has(>.cwrow) .kick{margin-right:auto}' +
 '@media (max-width:700px){.cw{min-height:44px;padding:2px 6px}.cwrow{justify-content:flex-start;margin-left:0}.head .cwrow,.top>.cwrow,.cwline .cwrow{flex-basis:100%;margin-left:0}}' +
 '.cwg{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.top.has-clear{align-items:center;justify-content:flex-start;gap:4px 8px}.top.has-clear .kick{margin-right:auto}@media (min-width:1000px){body:not(.lb) .top.has-clear:has(.laugh) .kick{flex:1 1 0;min-width:120px}}.top.has-clear:not(:has(.kick)) h1{margin-right:auto}' +
 '#stepsMenu.cwm{position:relative}#stepsMenu.cwm summary{list-style:none;cursor:pointer;min-height:44px;box-sizing:border-box;display:flex;align-items:center;padding:0 12px;border:2px solid var(--g);border-radius:10px;font-weight:700;color:var(--g);background:#fff}#stepsMenu.cwm summary::-webkit-details-marker{display:none}#stepsMenu.cwm #stepsList{position:absolute;left:0;top:48px;z-index:60;width:min(88vw,300px);max-height:65vh;overflow:auto;display:grid;gap:4px;padding:8px;background:#fff;border:2px solid var(--g);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25)}#stepsMenu.cwm #stepsList button{text-align:left;min-height:44px}#stepsMenu.cwm #stepsList button[aria-current]{border-width:3px}' +
 '@media (max-width:700px){.top.has-clear h1{order:0;flex:1 1 50%!important;margin:0!important}.top.has-clear #stepsMenu{order:1;margin-left:auto}.top.has-clear .cwg{order:2}.top.has-clear .laugh{order:3}.top.has-clear .kick{order:4;flex-basis:100%}#stepsMenu.cwm #stepsList{left:auto;right:0}}@media print{.cw,.cwrow,#stepsMenu.cwm{display:none!important}}';
document.head.appendChild(st);
function make(id, text) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'cw'; b.textContent = text; return b; }
function buttons() {
  var u = make('undoClear', '↶ Undo'); u.title = 'Bring the cleared work back'; u.disabled = true;
  var s = document.createElement('span'); s.id = 'clearedSay'; s.setAttribute('role', 'status');
  return [u, make('clearStep', ''), make('clearAll', ''), s];
}
function twice(b, name, sure, fn) {
  function calm() { clearTimeout(b.wait); b.wait = 0; b.textContent = name; b.classList.remove('sure'); }
  calm();
  b.onclick = function () { if (!b.wait) { b.textContent = sure; b.classList.add('sure'); b.wait = setTimeout(calm, 5000); return; } calm(); fn(); };
}
function say(t) { el('clearedSay').textContent = t; }

// ---- pages on mastery.js ----
// every answer a step can hold, read from the step itself. A tick and a question may have the same short name, so ticks (t) stay apart
function idsOf(st) {
  var a = [], t = [];
  (st.seq || []).forEach(function (x) { a.push(x.id); (x.list || []).forEach(function (k) { t.push(k[0]); }); (x.boxes || []).forEach(function (k) { a.push(k[0]); }); (x.spots || []).forEach(function (p) { if (p.ask) a.push(p.ask.id); }); });
  (st.items || []).forEach(function (x) { [x.id, x.id + '*'].concat(x.follow ? [x.follow.id] : []).forEach(function (k) { a.push(k, 'P:' + k); }); });
  (st.predict || []).forEach(function (c) { (c.boxes || []).forEach(function (b) { a.push(b.k); }); (c.ticks || []).forEach(function (k) { t.push(k[0]); }); });
  (st.ladder || []).forEach(function (L) { a.push(L.k); });
  if (st.extra) st.extra.boxes.forEach(function (b) { a.push(b[0]); });
  if (st.back) a.push('look');
  return { a: a.concat(st.keys || []), t: t };
}
// has the student done anything on the open step? Looks only: a step's own clear(S) is never run for this
var openStep = null;
function stepHolds(S, st) {
  var own = idsOf(st), some = ['v', 'done', 'ticks', 'hint', 'sk', 'ans', 'txt', 'last'].some(function (m) {
    var t = o(S[m]), ids = m === 'ticks' ? own.t : own.a;
    return Object.keys(t).some(function (k) { return (ids.indexOf(k) > -1 || ids.indexOf(k.replace(/_[a-z]$/, '')) > -1) && bare(t[k]) !== undefined; });
  });
  if (st.build && o(S.ord)[S.step] > 0) return true;   // the order puzzle: pieces already placed
  return some || (st.holds ? !!st.holds(S) : !!(st.clear && !(st.seq || []).length && !(st.items || []).length));   // own answers: holds(S) says, or the button stays
}
function seeStep() { var one = el('clearStep'); if (!one || !openStep) return; var S = openStep.A.S(); one.hidden = !!S.prac || (EMPTYHIDES.test(location.pathname) && !stepHolds(S, openStep.A.STEPS[S.step])); }
function masteryRow(cfg, S, A) {
  var n = A.STEPS.length, menu = el('stepsMenu'), top = document.querySelector('.top');
  if (!el('clearStep')) { var g = document.createElement('div'); g.className = 'cwg'; buttons().forEach(function (x) { g.appendChild(x); });
    if (!menu) { menu = document.createElement('details'); menu.id = 'stepsMenu'; menu.className = 'cwm'; menu.innerHTML = '<summary>All steps</summary><div id="stepsList"></div>'; top.appendChild(menu); }   // Lab 2 Pre-Lab had none
    menu.parentNode.insertBefore(g, menu); top.classList.add('has-clear'); if (undo) el('undoClear').disabled = false; }
  if (menu.classList.contains('cwm')) {
    el('stepsList').innerHTML = A.STEPS.map(function (x, i) { return '<button type="button" data-go="' + i + '"' + (i === S.step ? ' aria-current="step"' : '') + '><b>' + (i + 1) + '</b> ' + Mastery.esc(x.name) + '</button>'; }).join('');
    el('stepsList').querySelectorAll('button').forEach(function (b) { b.onclick = function () { menu.open = false; A.go(+b.getAttribute('data-go')); }; });
  }
  var one = el('clearStep'), all = el('clearAll'); all.hidden = !!S.prac || n < 2;
  if (!openStep) setInterval(seeStep, 400);
  openStep = { A: A }; seeStep();
  function forget() { (Mastery.forgets || []).forEach(function (f) { f(); }); }
  function put(x) { Object.keys(S).forEach(function (k) { delete S[k]; }); Object.keys(x).forEach(function (k) { S[k] = x[k]; }); }
  function show(t) { A.save(); A.render(); window.scrollTo(0, 0); say(t); }
  function keep() {
    undo = JSON.stringify(S); var also = read(cfg.also || []); el('undoClear').disabled = false;
    el('undoClear').onclick = function () { S = A.S(); var x = JSON.parse(undo); undo = null; el('undoClear').disabled = true; forget(); put(x); write(also); show('Your work is back.'); };
  }
  var now = A.STEPS[S.step];
  twice(one, now.clearName && now.clearName(S) || 'Clear this step', 'Tap again to clear', function () {
    S = A.S(); keep(); var i = S.step, st = A.STEPS[i], own = idsOf(st);
    ['v', 'done', 'ticks', 'hint', 'sk', 'ans', 'txt', 'last'].forEach(function (m) { var t = o(S[m]), ids = m === 'ticks' ? own.t : own.a; Object.keys(t).forEach(function (k) { if (ids.indexOf(k) > -1 || ids.indexOf(k.replace(/_[a-z]$/, '')) > -1) delete t[k]; }); });
    ['seen', 'ord'].forEach(function (m) { if (S[m]) delete S[m][i]; });
    if ((st.seq || []).some(function (x) { return x.type === 'hour' || x.type === 'timer'; })) S.tm = 0;
    if (st.clear) st.clear(S);
    S.at = ''; S.sub = 0; S.retry = null; forget(); show('This step is empty. Undo brings it back.');
  });
  function everything() { S = A.S(); keep(); A.STEPS.forEach(function (st) { if (st.clear) st.clear(S); }); forget(); A.reset(); S = A.S(); show('All ' + n + ' steps are empty. You are back at step 1. Undo brings them back.'); }
  twice(all, 'Clear all ' + n + ' steps', 'Tap again to clear all ' + n, everything);
  var over = el('startOver'); if (over) twice(over, 'Start this page over', 'Tap again to erase this page', everything);
}
if (window.Mastery && Mastery.init) {
  var start = Mastery.init;
  Mastery.init = function (cfg) {
    var after = cfg.after;
    cfg.after = function (S, A) { if (after) after(S, A); masteryRow(cfg, S, A); };
    return start.call(Mastery, cfg);
  };
}

// ---- other pages ----
// The snapshot crosses one reload in sessionStorage and is taken out at once
var back = null;
try { back = JSON.parse(sessionStorage.getItem(PASS)); sessionStorage.removeItem(PASS); } catch (e) { back = null; }
if (!back || back.at !== location.pathname || Date.now() - back.t > 20000) back = null;
function read(keys) { var x = {}; keys.forEach(function (k) { x[k] = localStorage.getItem(k); }); return x; }
function write(x) { Object.keys(x).forEach(function (k) { if (x[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, x[k]); }); }
var where = null;
function reopen(snap, text) {
  try { sessionStorage.setItem(PASS, JSON.stringify({ at: location.pathname, t: Date.now(), snap: snap, say: text, where: where ? where() : null })); } catch (e) {}
  document.querySelectorAll('input,textarea,select').forEach(function (x) { x.setAttribute('autocomplete', 'off'); });   // the browser may not put the old text back
  location.reload();
}
// from here until the page opens again nothing on it may save its old copy
function lock() { var raw = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.sessionStorage) raw.call(this, k, v); }; }
// a saved record without its empty lists, boxes and answers
function bare(v) {
  if (v === '' || v === false || v === null) return undefined;
  if (!v || typeof v !== 'object') return v;
  var out = {}, any = false;
  Object.keys(v).forEach(function (k) { var x = bare(v[k]); if (x !== undefined) { out[k] = x; any = true; } });
  return any ? out : undefined;
}
function page(c) {
  var b = buttons(), row = document.createElement('div'); row.className = 'cwrow'; b.forEach(function (x) { row.appendChild(x); });
  if (c.before) c.before.parentNode.insertBefore(row, c.before); else c.into.appendChild(row);
  var one = b[1], all = b[2], n = c.steps || 0;
  function change(fn) {
    return function () {
      var x = {}; c.keys.forEach(function (k) { try { x[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { x[k] = null; } }); fn(x);
      c.keys.forEach(function (k) { if (x[k] === null || x[k] === undefined) localStorage.removeItem(k); else localStorage.setItem(k, typeof x[k] === 'string' ? x[k] : JSON.stringify(x[k])); });
    };
  }
  function go(empty, text) { var snap = read(c.keys); empty(); lock(); reopen(snap, text); }
  where = c.where;
  if (c.step) {
    twice(one, c.stepName || 'Clear this step', 'Tap again to clear', function () { go(change(c.step), 'This step is empty. Undo brings it back.'); });
    // Labs 2 to 10: the button shows only when clearing would take something away (a step with nothing to answer, or nothing answered yet, does not offer it)
    var holds = function () {
      if (!EMPTYHIDES.test(location.pathname)) return true;
      var x = {}; c.keys.forEach(function (k) { try { x[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { x[k] = null; } });
      var before = JSON.stringify(bare(x)); c.step(x); return JSON.stringify(bare(x)) !== before;
    };
    var see = function () { one.hidden = !((!c.ok || c.ok()) && holds()); }; see(); setInterval(see, 300);
  } else one.hidden = true;
  function empty() {
    n = c.count ? c.count() : n;
    twice(all, c.all1 || (n > 1 ? 'Clear all ' + n + ' steps' : 'Clear this page'), 'Tap again to clear' + (n > 1 ? ' all ' + n : ''), function () {
    go(c.all ? change(c.all) : function () { c.keys.forEach(function (k) { localStorage.removeItem(k); }); }, 'Everything on this page is empty. Undo brings it back.');
    });
  }
  empty(); if (c.count) window.addEventListener('hashchange', function () { setTimeout(empty, 0); });
  if (back) {
    var snap = back.snap, w = back.where; say2(back.say); back = null; if (c.go && w !== null && w !== undefined) c.go(w);
    if (snap) { b[0].disabled = false; b[0].onclick = function () { b[0].disabled = true; write(snap); lock(); reopen(null, 'Your work is back.'); }; }
  }
  function say2(t) { setTimeout(function () { b[3].textContent = t; }, 300); }
  return { row: row, step: one, all: all, undo: b[0] };
}
window.ClearWork = { page: page, twice: twice };
var me = document.currentScript;
if (me && me.dataset.clear) {
  var c = window.CLEAR || {}, h1 = document.querySelector('h1');
  if (me.dataset.old) document.querySelectorAll(me.dataset.old).forEach(function (x) { x.hidden = true; x.style.display = 'none'; });
  c.keys = me.dataset.clear.split(' '); c.all1 = me.dataset.name; c.into = me.dataset.at && document.querySelector(me.dataset.at) || (h1 && h1.parentNode); c.before = me.dataset.before && document.querySelector(me.dataset.before);
  if (me.dataset.wrap && h1) { var line = document.createElement('div'); line.className = 'cwline'; h1.parentNode.insertBefore(line, h1); line.appendChild(h1); c.into = line; }   // the title and the buttons on one line
  var r = page(c).row, app = me.dataset.app && document.querySelector(me.dataset.app);
  if (app) {   // pages that draw everything anew: the row goes back into the title line each time
    var home = function () { var h = app.querySelector('.head'); if (h && r.parentNode !== h) h.appendChild(r); };
    home(); new MutationObserver(home).observe(app, { childList: true });
  }
}
})();

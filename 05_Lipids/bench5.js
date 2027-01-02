/* Lab 5 step pages. Works on top of ../02_Eukaryotes/prelab/mastery.js (load that first, then manual5.js, then this). Same idea as Lab 2's
 * bench.js, which stays as it is. Raise ?v= in the pages when this changes. Answers the manual does not print come from the key Stephen approved on 12/22/2026 (a + x).
 * cfg.todo {do:[...], bring:html, go:html} = "What you will do", on top of the first step's side card until its first action is done.
 * cfg.sheet [{name, seq, page}] = blanks of this page's record that are written on another page (My Lab 5 Sheet reads them). st.mount(stage, api) runs after the step is drawn; st.finished(S) = its tick.
 * Bench5.init({key, steps, next, look, fix}) ; step fields besides mastery.js's: seq:[...], side (html or function), doneMsg, end.
 * seq items {id,type,lead,...}:
 *   act   quotes[], btn                    one thing to do with your hands
 *   hour  quotes[]                         starts the one-hour clock (it shows on every Lab 5 In-Lab page)
 *   text  label, ph, hints[], key(html), line   write; key = compare with it; line = one-line box
 *   ask   q, opts, hints[], why            any choice is saved: the manual does not print the answer (why:false = a guess or what you saw)
 *         with a, x: checked against Stephen's key; x = the reason shown. most:true = a lab result: "Most groups find…", any answer is kept
 *         mark: a word of q to highlight
 *   text  with read(typed) -> { ok, say }: the page checks it, instead of the student comparing with the key
 *   pick  q, opts, a, quote, hint          the manual states the answer: checked, then its sentence shows
 *   num   label, unit, check(v)            a number that is checked
 *   wt    label                            a weight in grams
 *   gain  of:[start,end], label            signed weight change, checked against the two weights
 *   draw  lens, quote, list[[id,label]]    drawing pad (Lab 1 sketch-pad.js) and the labels to tick
 *   grid  boxes[[id,label,quote or ''],..] several short boxes on one screen
 *   cmp   of                               did your guess match?
 */
(function () {
'use strict';
var esc = Mastery.esc, quote = Mastery.quote, S, A, C, flash = {}, wantFocus = false, pads = {};
var CLOCK = 'lab5.cells.v1', END = 'lab5.cellsEnd.v1', HERE = '/101Labs/05_Lipids/during_lab/';
function el(id) { return document.getElementById(id); }
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function val(id) { var v = S.v[id]; return v === undefined || v === null ? '' : String(v); }
function num(id) { var t = val(id).trim().replace(',', '.').replace(/[−–]/g, '-').replace(/\s/g, ''); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN; }
function read(k) { try { return o(JSON.parse(localStorage.getItem(k))); } catch (e) { return {}; } }
function cur(st) { return st.seq.filter(function (x) { return x.id === S.at; })[0] || st.seq.filter(function (x) { return !S.done[x.id]; })[0] || null; }
function stepDone(st) {
  if (st.finished) return st.finished(S);
  if (st.seq) return st.seq.every(function (x) { return S.done[x.id]; });
  if (st.items) return st.items.every(function (x) { return S.ans[x.id] && S.ans[x.id].done; });
  return false;
}
function ticked(it) { return it.list.filter(function (k) { return S.ticks[k[0]]; }).length; }
function brief(it) {
  if (it.type === 'text' || it.type === 'cmp') return val(it.id) || '(left blank)';
  if (it.type === 'num') return val(it.id) + ' ' + it.unit;
  if (it.type === 'wt' || it.type === 'gain') return val(it.id) + ' g';
  if (it.type === 'pick' || it.type === 'ask') return it.opts[+S.v[it.id]] || '';
  if (it.type === 'draw') return ticked(it) ? ticked(it) + ' of ' + it.list.length + ' labels' : 'labels not checked yet';
  if (it.type === 'grid') return it.boxes.filter(function (b) { return val(b[0]).trim(); }).length + ' of ' + it.boxes.length + ' written';
  return '';
}
function hintsHtml(it) {
  var n = S.hint[it.id] | 0;
  return (it.hints || []).slice(0, n).map(function (x, i) { return '<p class="msg">Hint ' + (i + 1) + (typeof x === 'string' ? ': ' + x + '</p>' : ':</p>' + quote(x)); }).join('');
}
function hintBtn(it) { var n = S.hint[it.id] | 0; return it.hints && n < it.hints.length ? '<button type="button" data-bhint>' + (n ? 'Another hint' : 'Give me a hint') + '</button>' : ''; }
function open(it) {
  var h = '<p class="q" id="nowLead" tabindex="-1">' + esc(it.lead) + '</p>', f = flash[it.id] || '';
  if (it.type === 'act' || it.type === 'hour') {
    h += (it.quotes || []).map(quote).join('') + (it.more ? '<p>' + it.more + '</p>' : '');
    h += '<div class="row"><button type="button" class="go" data-ok5>' + esc(it.btn || 'Done') + '</button></div>';
  } else if (it.read && f && f.ok) {
    h += '<p>You wrote: <b>' + esc(val(it.id)) + '</b></p><p class="msg ok">' + f.say + '</p>' + BKey.html(it.key) + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
  } else if (it.type === 'text') {
    if (it.quote) h += quote(it.quote);
    h += '<label class="t" for="b_' + it.id + '">' + esc(it.label) + '</label>' + (it.line
      ? '<input class="line" type="text" autocomplete="off" id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + esc(it.ph || '') + '" value="' + esc(val(it.id)).replace(/"/g, '&quot;') + '">'
      : '<textarea id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + esc(it.ph || '') + '">' + esc(val(it.id)) + '</textarea>');
    if (f && f.say) h += '<p class="msg bad" role="alert">Not yet. ' + f.say + '</p>';
    h += hintsHtml(it);
    if (it.key && f === 'key') h += '<div class="key"><p><b>Compare it with yours:</b></p>' + BKey.html(it.key) + '</div><p class="q">Does yours say the same thing?</p><div class="row"><button type="button" class="go" data-rate="Same idea">Same idea</button><button type="button" data-rate="Fixed it">I fixed mine</button><button type="button" data-rate="Not yet">Not yet, show me again later</button></div>';
    else {
      if (f === 'blank') h += '<p class="msg bad" role="alert">Write something first, even a rough idea. Or tap again to go on.</p>';
      h += (f && f.no ? '<p class="msg bad" role="alert">' + f.no + '</p><div class="row"><button type="button" data-nokey>Go on without the answer</button></div>' : '');
      h += '<div class="row"><button type="button" class="go" data-text>' + (it.key ? 'Check mine' : 'Save and go on') + '</button>' + hintBtn(it) + '</div>';
    }
  } else if (it.type === 'ask' && it.a !== undefined) {
    var mine = S.v[it.id], good = +mine === it.a, over = mine !== undefined && f !== 'no' && (f === 'yes' || S.done[it.id]) && (good || it.most);
    h += '<p>' + (it.mark ? esc(it.q).replace(it.mark, '<mark>' + it.mark + '</mark>') : esc(it.q)) + '</p><div class="row">' + it.opts.map(function (x, i) { return '<button type="button" class="opt' + (over && i === it.a ? ' yes' : '') + '" data-ask="' + i + '" aria-pressed="' + (over && String(mine) === String(i)) + '"' + (over && !it.most ? ' disabled' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>';
    if (over) h += (good && !it.most ? '<p class="msg ok">Yes. ' + esc(it.x) + '</p>'
      : '<p class="msg' + (good ? ' ok' : '') + '">' + (good ? 'Yes. ' : 'You saw something different, and that can happen. ') + 'Most groups find: <b>' + esc(it.opts[it.a]) + '</b>. ' + esc(it.x) + (good ? '' : ' Check for a leak, then show your instructor.') + '</p>') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
    else {
      if (f === 'no') h += '<p class="msg bad" role="alert">Not yet. ' + (it.hints ? 'Use the hint and try again.' : 'Try again.') + '</p>';
      h += hintsHtml(it) + (it.hints ? '<div class="row">' + hintBtn(it) + '</div>' : '');
    }
  } else if (it.type === 'ask') {
    h += '<p>' + esc(it.q) + '</p><div class="row">' + it.opts.map(function (x, i) { return '<button type="button" class="opt" data-ask="' + i + '" aria-pressed="' + (val(it.id) === String(i)) + '">' + esc(x) + '</button>'; }).join('') + '</div>' + hintsHtml(it);
    if (it.hints) h += '<div class="row">' + hintBtn(it) + '</div>';
    if (it.why !== false) h += '<p class="tiny">Your manual asks this but does not print the answer. Your choice is saved so you can check it with your instructor.</p>';
  } else if (it.type === 'pick') {
    var got = f === 'yes' || (S.done[it.id] && f !== 'no');
    h += '<p>' + esc(it.q) + '</p><div class="row">' + it.opts.map(function (x, i) { return '<button type="button" class="opt' + (got && i === it.a ? ' yes' : '') + '" data-pick="' + i + '"' + (got ? ' disabled' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>';
    if (got) h += '<p class="msg ok">Yes. Here is where the manual says it:</p>' + quote(it.quote) + (it.quote2 ? quote(it.quote2) : '') + '<div class="row"><button type="button" class="go" data-ok5>Go on</button></div>';
    else if (f === 'no') h += '<p class="msg bad" role="alert">Not yet. Hint: ' + esc(it.hint) + '</p>';
  } else if (it.type === 'num' || it.type === 'wt' || it.type === 'gain') {
    h += (it.quotes || []).map(quote).join('');
    if (it.type === 'gain') h += '<p>Ending weight − initial weight: <mark>' + esc(val(it.of[1]) || '?') + ' − ' + esc(val(it.of[0]) || '?') + '</mark></p>';
    h += '<label class="t" for="b_' + it.id + '">' + esc(it.label) + '</label><div class="row numrow"><input type="text" ' + (it.type === 'gain' ? '' : 'inputmode="decimal" ') + 'autocomplete="off" id="b_' + it.id + '" data-v="' + it.id + '" value="' + esc(val(it.id)) + '"><span>' + esc(it.unit || 'g') + '</span><button type="button" class="go" data-num>' + (it.type === 'wt' ? 'Save' : 'Check') + '</button></div>';
    if (f) h += '<p class="msg bad" role="alert">' + esc(f) + '</p>';
  } else if (it.type === 'draw') {
    h += '<div class="sk"><div>' + quote(it.quote) + (it.more ? '<p class="tiny">' + it.more + '</p>' : '') + '</div><div class="sk-pad"></div><div><p class="q">Tick each label once it is on your sketch:</p>' +
      it.list.map(function (k) { return '<label class="tick"><input type="checkbox" data-bk="' + k[0] + '"' + (S.ticks[k[0]] ? ' checked' : '') + '><span>' + esc(k[1]) + '</span></label>'; }).join('') +
      '<p class="tiny">Draw here or on paper' + (it.photo ? ', or add a photo and label it' : '') + '. Leave a box empty if you cannot find it: it comes back on the last step.</p><div class="row"><button type="button" class="go" data-ok5>My sketch is done</button></div></div></div>';
  } else if (it.type === 'grid') {
    h += (it.more ? '<p>' + it.more + '</p>' : '') + '<div class="defs">' + it.boxes.map(function (b) {
      return '<div class="def"><label class="t" for="b_' + b[0] + '">' + esc(b[1]) + '</label><textarea id="b_' + b[0] + '" data-v="' + b[0] + '" placeholder="' + esc(it.ph || '') + '">' + esc(val(b[0])) + '</textarea>' +
        '<details class="more"><summary>' + (b[2] ? 'Check with the manual' : 'Where to look') + '</summary>' + (b[2] ? quote(b[2]) : '<p>' + it.look + '</p>') + '</details></div>';
    }).join('') + '</div><div class="row"><button type="button" class="go" data-ok5>Save and go on</button></div>';
  } else if (it.type === 'cmp') {
    h += '<p><b>Your guess was:</b> ' + (val(it.of) ? esc(it.opts ? it.opts[+val(it.of)] : val(it.of)) : '(no guess written)') + '</p><p>There is no wrong answer here.</p><div class="row">';
    ['It matched', 'Partly', 'It surprised me'].forEach(function (x) { h += '<button type="button" data-cmp="' + x + '">' + x + '</button>'; }); h += '</div>';
  }
  return h;
}
function drawing(st) { var c = st.seq && cur(st); return !!c && (c.type === 'draw' || c.type === 'grid'); }
function todo() {
  var d = C.todo; return '<p class="q">What you will do</p><ul>' + d.do.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (d.go ? '<p><b>Go to:</b> ' + d.go + '</p>' : '') + (d.bring ? '<p><b>Bring to your bench:</b> ' + d.bring + '</p>' : '');
}
function sideOf(st) {
  var h = typeof st.side === 'function' ? st.side(api5) : st.side || '';
  return C.todo && st === C.steps[0] && st.seq && !S.done[st.seq[0].id] ? h.replace('<section class="card">', '<section class="card">' + todo()) : h;
}
function sideOn(st) { return !!st.side && !(S && S.prac) && !drawing(st); }
function seqCard(st) {
  var c = cur(st), left = 0, h = '<section class="card bench"><ol class="seq">';
  st.seq.forEach(function (it) {
    if (c && it.id === c.id) h += '<li class="now">' + open(it) + '</li>';
    else if (S.done[it.id]) { var b = brief(it); h += '<li class="done"><button type="button" data-re="' + it.id + '" aria-label="Open again: ' + esc(it.lead) + '"><i aria-hidden="true">✓</i><span>' + esc(it.lead) + (b ? ': <em>' + esc(b.length > 110 ? b.slice(0, 110) + '…' : b) + '</em>' : '') + '</span></button></li>'; }
    else left++;
  });
  h += '</ol>';
  if (left) h += '<p class="tiny">' + left + ' more after this.</p>';
  if (!c) h += '<p class="msg ok">' + (st.doneMsg || 'This step is done.') + '</p>';   // Next step stands right under this: mastery.js, navUnder
  return h + '</section>';
}
function finish(id) { S.done[id] = 1; if (S.at === id) S.at = ''; delete flash[id]; wantFocus = true; A.save(); A.render(); }
// after an answer: scroll only as far as needed, so the answer and its button are on the screen
function reveal() {
  var st = A.STEPS[S.step], it = st && st.seq && cur(st), n = el('stage').querySelector('.now'); if (!it || !n) return;
  var g = n.querySelector('[data-ok5]'), m = n.querySelector('.msg.ok') || n.querySelector('.msg'); if (!m || !(/^(ask|pick)$/.test(it.type) || (g && m.classList.contains('ok')))) return;
  var nav = document.querySelector('.bios-nav'), top = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 8, by = Math.min((g || m).getBoundingClientRect().bottom + 12 - window.innerHeight, m.getBoundingClientRect().top - top);
  if (by > 0) window.scrollBy(0, by);
}
function redraw() { var y = window.scrollY; A.render(); window.scrollTo(0, y); reveal(); }
function drawOn(k, slot, colors, photo) {
  S.sk = o(S.sk);
  if (!window.SketchPad) return;
  if (!pads[k]) {
    var d = document.createElement('div'); slot.appendChild(d);
    var pad = window.SketchPad(d, { colors: colors, onChange: function () { S.sk = o(S.sk); S.sk[k] = pad.data(); A.save(); if (d.photo) d.photo(); } });
    pad.load(S.sk[k]); pads[k] = d; if (photo && window.LabPhoto) d.photo = window.LabPhoto(d, pad, photo);   // photo.js
  } else slot.appendChild(pads[k]);
  if (SketchPad.beside) SketchPad.beside(slot.closest('.sk'), pads[k]);
}
// ---- the one-hour clock, on every Lab 5 In-Lab page ----
function clock() {
  var b = el('hour'); if (!b) return;
  var t = +read(CLOCK).tm || 0, ms = t - Date.now(), done = o(read(END).done).e2;
  if (!t || done || ms < -6 * 36e5 || C.noClock) { b.hidden = true; return; }
  b.hidden = false; b.className = ms > 0 ? '' : 'up';
  var m = ms > 0 ? 'Your cells: ' + Math.ceil(ms / 6e4) + ' min left. Do the other steps while you wait.' : 'The hour is up. Weigh your cells.';
  if (el('hourMsg').textContent !== m) el('hourMsg').textContent = m;
  el('hourGo').hidden = ms > 0 || location.pathname.indexOf('06_membrane') > 0;
}
function menu() {
  el('stepsList').innerHTML = A.STEPS.map(function (st, i) { return '<button type="button" data-go="' + i + '"' + (i === S.step ? ' aria-current="step"' : '') + '><b>' + (stepDone(st) ? '✓' : i + 1) + '</b> ' + esc(st.name) + '</button>'; }).join('');
  el('stepsList').querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { el('stepsMenu').open = false; S.at = ''; A.go(+b.getAttribute('data-go')); }; });
}
function after(s, api) {
  S = s; A = api; var st = A.STEPS[S.step], stage = el('stage');
  document.body.classList.toggle('two', sideOn(st));
  menu(); clock();
  function on(sel, fn) { stage.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { fn(b); }; }); }
  stage.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { S.at = b.getAttribute('data-item') || ''; wantFocus = true; A.go(+b.getAttribute('data-go')); }; });
  stage.querySelectorAll('[data-bk]').forEach(function (c) { c.onchange = function () { S.ticks[c.getAttribute('data-bk')] = c.checked; A.save(); }; });
  // boxes in a side card or a custom step (Table 5-1, the instructor's row)
  stage.querySelectorAll('[data-v]').forEach(function (t) {
    t.oninput = function () { var id = t.getAttribute('data-v'); S.v[id] = t.value; if (C.changed) C.changed(id, S); A.save(); };
    if (t.tagName === 'INPUT') t.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var g = stage.querySelector('[data-num],[data-text]'); if (g) g.click(); } };
  });
  // printing one step is no record of the lab: the button opens the sheet with every answer
  var prt = el('prt');
  if (prt && C.key !== 'lab5.dialysis.v1' && C.key !== 'lab5.comparison.v1') { prt.textContent = 'See or print My Lab 5 Sheet'; prt.onclick = function () { location.href = '/101Labs/05_Lipids/postlab/sheet.html'; }; }
  var over = el('startOver'), armed = 0;
  if (over) over.onclick = function () {
    if (!armed) { over.textContent = 'Tap again to erase this page'; armed = setTimeout(function () { armed = 0; over.textContent = 'Start this page over'; }, 5000); return; }
    clearTimeout(armed); pads = {}; flash = {}; A.reset(); window.scrollTo(0, 0);
  };
  var nn = el('stage').querySelector('[data-nextnow]'), nb = el('next'); nb.hidden = !!nn;   // beside a tall column the button stands under the finished work, not far below it
  if (nn) { nn.textContent = nb.textContent; nn.onclick = function () { nb.click(); }; }
  if (!st.seq || S.prac) return;
  var it = cur(st); if (!it) { on('[data-re]', reopen); focusNow(); return; }
  if (it.type === 'draw') drawOn(it.id, stage.querySelector('.sk-pad'), it.colors, it.photo);
  function reopen(b) { S.at = b.getAttribute('data-re'); delete flash[S.at]; wantFocus = true; A.save(); A.render(); }
  on('[data-ok5]', function () { if (it.type === 'hour') S.tm = Date.now() + 36e5; finish(it.id); });
  on('[data-re]', reopen);
  on('[data-text]', function () {
    if (it.read) { flash[it.id] = it.read(val(it.id)); A.save(); redraw(); if (flash[it.id].ok && it.key) BKey.open(it.key, val(it.id)).then(redraw, function () {}); var g = stage.querySelector('[data-ok5]') || el('b_' + it.id); if (g) g.focus({ preventScroll: true }); return; }
    if (!val(it.id).trim() && flash[it.id] !== 'blank') { flash[it.id] = 'blank'; redraw(); return; }
    if (it.key) {
      if (!val(it.id).trim()) { S.v[it.id + '_r'] = 'Not yet'; finish(it.id); return; }
      BKey.open(it.key, val(it.id)).then(function () { flash[it.id] = 'key'; redraw(); }, function (e) { flash[it.id] = { no: e.message }; redraw(); }); return; }
    finish(it.id);
  });
  on('[data-nokey]', function () { S.v[it.id + '_r'] = 'Not yet'; finish(it.id); });
  on('[data-rate]', function (b) { S.v[it.id + '_r'] = b.getAttribute('data-rate'); finish(it.id); });
  on('[data-bhint]', function () { S.hint[it.id] = (S.hint[it.id] | 0) + 1; A.save(); redraw(); });
  on('[data-ask]', function (b) {
    if (it.a === undefined) return;
    var i = +b.getAttribute('data-ask');
    if (i === it.a || it.most) { S.v[it.id] = i; flash[it.id] = 'yes'; }
    else { flash[it.id] = 'no'; if (it.hints && !S.hint[it.id]) S.hint[it.id] = 1; }
    A.save(); redraw(); var g = stage.querySelector('[data-ok5]'); if (g) g.focus({ preventScroll: true });
  });
  if (it.a === undefined) on('[data-ask]', function (b) { S.v[it.id] = +b.getAttribute('data-ask'); finish(it.id); });
  on('[data-pick]', function (b) { var i = +b.getAttribute('data-pick'); if (i === it.a) { S.v[it.id] = i; flash[it.id] = 'yes'; } else flash[it.id] = 'no'; A.save(); redraw(); });
  on('[data-num]', function () {
    var n = num(it.id), m = '';
    if (isNaN(n)) m = 'Type a number, for example ' + (it.type === 'gain' ? '+0.8 or -0.8' : it.type === 'num' ? '2' : '11.4');
    else if (it.type === 'wt') m = n <= 0 ? 'A weight is more than 0 grams.' : n > 100 ? 'That is heavy for 10 ml in a bag. Check the number on the balance.' : '';
    else if (it.type === 'gain') {
      var r = Math.round((num(it.of[1]) - num(it.of[0])) * 10) / 10, raw = val(it.id).trim();
      if (isNaN(r)) m = 'Fill in both weights first.';
      else if (Math.abs(n - r) > .051) m = Math.abs(n + r) < .051 ? 'The number is right. Look at the sign: + is a gain, - is a loss.' : 'Subtract again: ending weight minus initial weight.';
      else if (r > 0 && raw.charAt(0) !== '+') m = 'The number is right. Put a plus (+) in front to show a gain.';
    } else m = it.check(n);
    if (m) { flash[it.id] = m; A.save(); redraw(); var t = el('b_' + it.id); if (t) t.focus(); } else finish(it.id);
  });
  on('[data-cmp]', function (b) { S.v[it.id] = b.getAttribute('data-cmp'); finish(it.id); });
  focusNow();
}
function focusNow() {
  if (!wantFocus) return; wantFocus = false;
  var q = el('nowLead'), nx = el('next');
  if (q) {
    q.focus({ preventScroll: true });
    var nav = document.querySelector('.bios-nav'), top = (nav ? nav.getBoundingClientRect().bottom : 0) + 8, r = q.closest('li').getBoundingClientRect();
    if (r.top < top || r.bottom > innerHeight - 8) window.scrollTo(0, Math.max(0, window.scrollY + r.top - top));
  } else { nx = document.querySelector('[data-nextnow]') || nx; if (!nx.disabled) nx.focus({ preventScroll: false }); }
}
// ---- last step: what to go back to ----
function review() {
  var miss = [], notyet = [], sur = [], asks = [], redo = [], differ = [], h = '';
  A.STEPS.forEach(function (st, i) { (st.seq || []).forEach(function (it) {
    if (it.type === 'draw') it.list.forEach(function (k) { if (!S.ticks[k[0]]) miss.push([k, it]); });
    if (it.type === 'text' && S.v[it.id + '_r'] === 'Not yet') notyet.push([it, i]);
    if (it.type === 'cmp' && (S.v[it.id] === 'Partly' || S.v[it.id] === 'It surprised me')) sur.push(it);
    if (it.type === 'ask' && it.a !== undefined && S.v[it.id] !== undefined) { if (+S.v[it.id] !== it.a) (it.most ? differ : redo).push([it, i]); }
    else if (it.type === 'ask' && it.why !== false && S.v[it.id] !== undefined) asks.push([it, i]);
  }); });
  if (miss.length) h += '<p class="q">Not on your sketch yet. Find it, or ask the instructor:</p>' + miss.map(function (m) { return '<label class="tick"><input type="checkbox" data-bk="' + m[0][0] + '"><span>' + esc(m[0][1]) + ' (' + esc(m[1].lens) + ')</span></label>'; }).join('');
  if (notyet.length) h += '<p class="q">You said “not yet”. Try these again:</p><div class="row">' + notyet.map(function (m) { return '<button type="button" data-go="' + m[1] + '" data-item="' + m[0].id + '">' + esc(m[0].lead) + '</button>'; }).join('') + '</div>';
  sur.forEach(function (it) { h += '<p><b>' + (S.v[it.id] === 'Partly' ? 'Partly matched your guess' : 'This surprised you') + ':</b> ' + esc(it.about || it.lead) + '</p>'; });
  if (redo.length) h += '<p class="q">Answered before this page could check it. Try again:</p><div class="row">' + redo.map(function (m) { return '<button type="button" data-go="' + m[1] + '" data-item="' + m[0].id + '">' + esc(A.STEPS[m[1]].name + ': ' + m[0].lead) + '</button>'; }).join('') + '</div>';
  if (differ.length) h += '<p class="q">Your result was different from most groups. Show your instructor:</p><ul class="back">' + differ.map(function (m) { return '<li>' + esc(m[0].q) + ' <mark>' + esc(m[0].opts[+S.v[m[0].id]]) + '</mark></li>'; }).join('') + '</ul>';
  if (asks.length) h += '<p class="q">Check these with your instructor. The manual does not print the answers:</p><ul class="back">' + asks.map(function (m) { return '<li>' + esc(m[0].q) + ' <mark>' + esc(m[0].opts[+S.v[m[0].id]]) + '</mark></li>'; }).join('') + '</ul>';
  return '<section class="card"><h2>Before you go on</h2>' + (h || '<p class="msg ok">Nothing left open on this page.</p>');
}
// st.extra = {h, after, boxes: [[id, label, ph]]} (study plan 5.9): an optional card. Its text is saved with the page and never counts toward a finished step
function extra(x) {
  if (!x || (x.after && !S.done[x.after])) return '';
  return '<section class="card xtra"><h2>' + esc(x.h) + '</h2><p>Optional. Nothing is graded.</p>' + x.boxes.map(function (b) { return '<label for="x_' + b[0] + '" style="display:block;font-weight:700;margin-top:8px">' + esc(b[1]) + '</label><textarea id="x_' + b[0] + '" data-v="' + b[0] + '" rows="2" placeholder="' + esc(b[2]) + '" style="box-sizing:border-box;width:100%">' + esc(val(b[0])) + '</textarea>'; }).join('') + '</section>';
}
var api5 = { val: function (id) { return val(id); }, num: num, S: function () { return S; }, esc: esc, quote: quote };
function init(cfg) {
  C = cfg;
  document.querySelector('.prog').insertAdjacentHTML('afterend', '<div id="hour" role="status" hidden><span id="hourMsg"></span> <a id="hourGo" class="btn" href="' + HERE + '06_membrane_model_analysis.html" hidden>Weigh them now</a></div>');
  cfg.steps.forEach(function (st) {
    if (st.seq) st.ready = function () { return stepDone(st); };
    var own = st.custom;
    st.custom = function (s) {
      S = s; A = A || { STEPS: cfg.steps };
      if (S.prac) return '';
      return (st.seq ? seqCard(st) : '') + (st.items ? '' : sideOn(st) ? sideOf(st) : '') +
        (st.back && !cfg.fixList ? review() + ((typeof st.end === 'function' ? st.end(api5) : st.end) || '') + '<div class="row"><button type="button" id="startOver">Start this page over</button></div></section>' : '') + (own ? own(s) : '') + extra(st.extra);
    };
    // a side card next to questions: mastery.js draws the question after custom, so it is placed by after()
  });
  var fix0 = cfg.fix;
  cfg.fix = function (s) { S = s; s.done = o(s.done); s.v = o(s.v); s.at = typeof s.at === 'string' ? s.at : ''; if (fix0) fix0(s); };
  cfg.after = function (s, api) {
    S = s; A = api; var st = api.STEPS[s.step];
    if (st.items && sideOn(st)) el('stage').insertAdjacentHTML('beforeend', '<div class="aside">' + sideOf(st) + '</div>');
    after(s, api);
    if (st.mount && !s.prac) st.mount(el('stage'), api);
  };
  Mastery.init(cfg);
  setInterval(clock, 5000); document.addEventListener('visibilitychange', clock);
}
window.Bench5 = { init: init };
(Mastery.forgets = Mastery.forgets || []).push(function () { pads = {}; flash = {}; wantFocus = false; });   // shared/clear-work.js empties a step
})();

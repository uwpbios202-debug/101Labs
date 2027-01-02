/* Train track in a popup, filled with the student's own measurement (Table and Coverslip, Cheek Cells).
   OwnTrack.open({ v:'2.2', from:'cm', to:'nm', thing:'coverslip', done: fn, next: fn, closed: fn })   one conversion, one step at a time
   OwnTrack.picture(v, from, to)   the finished track with the answer as a power of ten and as a decimal
   OwnTrack.check(decimal, exponential, value)   '' when both forms are right, or what to fix
   OwnTrack.steps()                                                                                    the steps, with an example for each level
   Level 1 = to or from the base unit (1 conversion). Level 2 = back to base first (2 conversions).
   Same method and words as Train Track on paper (prelab/OnPaper.html). Needs shared/bios101-reftables.js for the chart. */
(function () {
  'use strict';
  var EXP = { k: 3, '': 0, c: -2, m: -3, u: -6, n: -9 }, NAME = { k: 'kilo', c: 'centi', m: 'milli', u: 'micro', n: 'nano' };
  var UNITS = ['km', 'm', 'cm', 'mm', 'um', 'nm'];
  var ONE = '<span class="ot-one">1</span>';
  function show(u) { return u.replace(/^u/, 'µ'); }
  function pre(u) { return u.slice(0, -1); }
  function ex(u) { return EXP[pre(u)]; }
  function pw(n) { return '<span class="ot-pw">10<sup>' + String(n).replace('-', '−') + '</sup></span>'; }

  // Each conversion: 1 n (top track) = 10^x d (bottom track)
  function build(v, from, to) {
    var base = from.slice(-1), lv = from === base || to === base ? 1 : 2, steps = [];
    var conv = (lv === 1 ? [[to, from]] : [[base, from], [to, base]]).map(function (c) { return { n: c[0], d: c[1], x: ex(c[0]) - ex(c[1]) }; });
    conv.forEach(function (c, k) { steps.push({ t: 'top', k: k }, { t: 'bottom', k: k }, { t: 'chart', k: k }); });
    conv.forEach(function (c, k) { steps.push({ t: 'cancel', k: k }); });
    conv.forEach(function (c, k) { steps.push({ t: 'flip', k: k }); });
    steps.push({ t: 'answer' });
    if (!ready(v)) steps.push({ t: 'point' });   // first the number as it is, then move the decimal point
    steps.push({ t: 'decimal' });   // every conversion is answered in both forms
    return { v: v, from: from, to: to, base: base, lv: lv, conv: conv, steps: steps, N: ex(from) - ex(to), at: 0, move: 0, msg: '', good: false };
  }
  function ready(v) { return parseFloat(v) >= 1 && parseFloat(v) < 10; }
  // the number with its decimal point moved m places (right = +). The digits never change.
  function shift(v, m) {
    var a = String(v).split('.'), d = a[0] + (a[1] || ''), i = a[0].length + m;
    while (i < 1) { d = '0' + d; i++; }
    while (d.length < i) d += '0';
    return [d.slice(0, i).replace(/^0+(?=\d)/, ''), d.slice(i).replace(/0+$/, '')];
  }
  function places(m) { m = Math.abs(m); return m + (m === 1 ? ' place' : ' places'); }
  function moved(p) { return p.move ? 'The point moved ' + places(p.move) + ' to the ' + (p.move > 0 ? 'right' : 'left') + '.' : 'The point has not moved yet.'; }
  function pointed(p) { var n = shift(p.v, p.move); return n[0] + '<i>.</i>' + n[1]; }
  // the answer in exponential form: first number 1 or more and less than 10
  function answer(p) {
    var a = parseFloat(p.v).toExponential().split('e');
    return a[0] + ' × ' + pw(+a[1] + p.N) + ' ' + show(p.to);
  }
  // the same answer as a decimal
  function plain(p) { var n = shift(p.v, p.N); return n[1] ? n[0] + '.' + n[1] : n[0]; }
  // what a student types, as a plain string: superscripts, minus signs, commas, spaces and a unit after it
  function clean(t) {
    var UP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    return String(t).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return UP.indexOf(c); }).replace(/[⁻−–]/g, '-').replace(/[\s,]/g, '').replace(/[a-zA-Zµμ]+$/, '');
  }
  function same(a, b) { return Math.abs(a - b) <= Math.abs(b) * 1e-9; }
  function checkDecimal(t, want) {
    var c = clean(t);
    if (!c) return 'Type the decimal.';
    if (!/^(\d+\.?\d*|\.\d+)$/.test(c)) return 'The decimal has no × 10. Write all the zeros.';
    return same(+c, want) ? '' : 'Check the decimal. Count the places the point moves.';
  }
  function checkExp(t, want) {
    var m = clean(t).match(/^(\d+\.?\d*|\.\d+)(?:(?:[x×X*·]10\^?)|[eE])([+-]?\d+)$/);
    if (!m) return 'Write the exponential form like 4.8 x 10^-3.';
    if (!same(+m[1] * Math.pow(10, +m[2]), want)) return 'Check the exponential form: the number and the sign of the power.';
    return +m[1] >= 1 && +m[1] < 10 ? '' : 'In exponential form the first number is 1 or more, and less than 10.';
  }
  function past(p, t, k) { return p.steps.some(function (s, i) { return i < p.at && s.t === t && s.k === k; }); }

  /* ---------- the track on screen: only what the student has done so far ---------- */
  function cell(top, bottom) { return '<div class="ot-cell"><div class="ot-top">' + (top || '&nbsp;') + '</div><div class="ot-bottom">' + (bottom || '&nbsp;') + '</div></div>'; }
  function track(p) {
    var now = p.steps[p.at] || {}, n = p.conv.length, blank = '<span class="ot-blank">?</span>', h;
    function unit(u, k, where) {   // k = the pair it cancels in (-1 = it never cancels)
      var s = show(u);
      if (k >= 0 && past(p, 'cancel', k)) return '<s>' + s + '</s>';
      if (k >= 0 && now.t === 'cancel' && now.k === k) return '<button type="button" class="ot-tap" data-cancel aria-label="' + s + ', ' + where + '">' + s + '</button>';
      return '<span>' + s + '</span>';
    }
    h = '<div class="ot-track">' + cell('<span>' + p.v + '</span> ' + unit(p.from, 0, 'top track'));
    p.conv.forEach(function (c, k) {
      var top = '', bottom = '';
      if (past(p, 'top', k)) top = ONE + ' ' + unit(c.n, k < n - 1 ? k + 1 : -1, 'top track');
      else if (now.t === 'top' && now.k === k) top = ONE + ' ' + blank;
      if (past(p, 'chart', k)) bottom = pw(c.x) + ' ' + unit(c.d, k, 'bottom track');
      else if (past(p, 'bottom', k)) bottom = '<span class="ot-pw">10<sup>?</sup></span> ' + unit(c.d, k, 'bottom track');
      else if (now.t === 'bottom' && now.k === k) bottom = blank;
      h += cell(top, bottom);
    });
    h += '</div>';
    if (past(p, 'cancel', n - 1)) {
      h += '<p class="ot-cap">Move the powers above the line</p><div class="ot-track">' + cell('<span>' + p.v + '</span>');
      p.conv.forEach(function (c, k) {
        var got = past(p, 'flip', k), top = got ? '<span>×</span> ' + pw(-c.x) : now.t === 'flip' && now.k === k ? '<span>×</span> <span class="ot-pw">10<sup>?</sup></span>' : '';
        h += cell(top + (got && k === n - 1 ? ' <span>' + show(p.to) + '</span>' : ''));
      });
      h += '</div>';
      if (!ready(p.v) && past(p, 'answer')) h += '<p class="ot-raw">= ' + p.v + ' × ' + pw(p.N) + ' ' + show(p.to) + '</p>';
      if (p.at >= p.steps.length) h += '<p class="ot-ans">= <b>' + answer(p) + '</b> = <b>' + plain(p) + ' ' + show(p.to) + '</b></p>';
      else if (now.t === 'decimal') h += '<p class="ot-ans">= <b>' + answer(p) + '</b></p>';
    }
    return h;
  }

  /* ---------- what to do now: [heading, line, controls] ---------- */
  function chips(list, kind) {
    return '<div class="ot-chips">' + list.map(function (x) { return '<button type="button" data-' + kind + '="' + x + '">' + (kind === 'flip' ? pw(x) : show(x)) + '</button>'; }).join('') + '</div>';
  }
  function task(p) {
    var s = p.steps[p.at], c = p.conv[s.k], of = p.lv === 2 ? ': conversion ' + (s.k + 1) : '';
    if (s.t === 'top') return ['Top track' + of, p.lv === 2 && s.k === 0 ? '<b>Back to base first.</b> Tap the base unit.' : 'Tap the unit you want.', chips(UNITS, 'unit')];
    if (s.t === 'bottom') return ['Bottom track' + of, 'Tap the unit to cancel. Look above the line in space ' + (s.k + 1) + '.', chips(UNITS, 'unit')];
    if (s.t === 'chart') return ['Find the 1' + of, 'On the conversion chart, find the ' + ONE + ' next to <b>' + show(c.n) + '</b>. Tap that row.', '<button type="button" class="ot-main" data-chart>📋 Open the conversion chart</button>'];
    if (s.t === 'cancel') return ['Cancel' + of, 'On the track, tap the unit to cross out.', ''];
    if (s.t === 'flip') return ['Move up' + of, pw(c.x) + ' moves from the bottom track to the top track. What is it now?', chips([c.x, -c.x].sort(function (a, b) { return a - b; }), 'flip')];
    var sign = '<span class="ot-pow"><button type="button" data-sign aria-label="Change the sign of the power">+/−</button><input id="ot-pow" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="The power of ten"></span>';
    if (s.t === 'point') return ['Move the decimal point', 'Stop when the first number is 1 or more, and less than 10. Then type the new power.',
      '<form class="ot-form ot-point" novalidate><span class="ot-mover"><button type="button" data-move="-1" aria-label="Move the point 1 place left">◀</button><output id="ot-moved" aria-live="polite">' + pointed(p) + '</output><button type="button" data-move="1" aria-label="Move the point 1 place right">▶</button></span>' +
      '<span class="ot-rest"><span>× 10</span>' + sign + '<span>' + show(p.to) + '</span></span><button type="submit" class="ot-main">Check</button></form><p class="ot-far">' + moved(p) + '</p>'];
    if (s.t === 'decimal') return ['Now as a decimal', 'The same answer without × 10. A negative power moves the point left, a positive power moves it right.',
      '<form class="ot-form" novalidate><input id="ot-dec" type="text" inputmode="decimal" autocomplete="off" maxlength="24" aria-label="The answer as a decimal"><span>' + show(p.to) + '</span><button type="submit" class="ot-main">Check</button></form>'];
    return [ready(p.v) ? 'Write the answer' : p.lv === 2 ? 'Add the two powers' : 'Write the number and its power',
      ready(p.v) ? (p.lv === 2 ? 'Add the two powers. Then write' : 'Write') + ' it in exponential form, with its unit.' : 'Copy the number exactly as it is on the track: <b>' + p.v + '</b>. ' + (p.lv === 2 ? 'Add the two powers.' : 'Write its power.') + ' Choose the unit.',
      '<form class="ot-form" novalidate><input id="ot-num" type="text" inputmode="decimal" autocomplete="off" maxlength="8" aria-label="The number"><span>× 10</span>' +
      sign +
      '<select id="ot-unit" aria-label="The unit"><option value="">unit</option>' + UNITS.map(function (u) { return '<option value="' + u + '">' + show(u) + '</option>'; }).join('') + '</select>' +
      '<button type="submit" class="ot-main">Check</button></form>'];
  }

  /* ---------- the popup ---------- */
  var back = null, box = null, P = null, O = null, opener = null, sessions = {}, behind = [];
  function chartOpen() { var r = document.getElementById('b101-rt-back'); return !!r && r.classList.contains('open'); }
  function make() {
    back = document.createElement('div'); back.id = 'ot-back'; back.hidden = true;
    back.innerHTML = '<div id="ot" role="dialog" aria-modal="true" aria-labelledby="ot-title"></div>';
    document.body.appendChild(back); box = back.firstChild;
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !back.hidden && !chartOpen()) close(); }, true);   // Escape closes the chart first
    box.addEventListener('click', clicked);
    box.addEventListener('submit', function (e) { e.preventDefault(); check(); });
  }
  function up() {
    if (!back) make();
    if (back.hidden) {
      opener = document.activeElement;
      // the page behind cannot be reached while the popup is open
      behind = [].filter.call(document.body.children, function (e) { return e !== back && e.id !== 'b101-rt-back' && !e.inert && !/SCRIPT|STYLE/.test(e.tagName); });
      behind.forEach(function (e) { e.inert = true; });
      document.documentElement.style.overflow = 'hidden'; back.hidden = false;
    }
    box.scrollTop = 0;
  }
  function close() {
    if (!back || back.hidden) return;
    var o = opener, after = O && O.closed;
    back.hidden = true; document.documentElement.style.overflow = '';
    behind.forEach(function (e) { e.inert = false; });
    opener = P = O = null;
    if (after) after(); else if (o && o.isConnected) o.focus();
  }
  function head(small, title) {
    return '<div class="ot-head"><div><p>' + small + '</p><h2 id="ot-title" tabindex="-1">' + title + '</h2></div><button type="button" data-close>✕ Close</button></div>';
  }
  function draw(focus) {
    var done = P.at >= P.steps.length, h;
    h = head('Level ' + P.lv + ' · ' + (P.lv === 1 ? '1 step' : '2 steps') + ' · Your ' + O.thing, P.v + ' ' + show(P.from) + ' → ' + show(P.to)) +
      '<div class="ot-paper' + (!done && /answer|point|decimal/.test(P.steps[P.at].t) ? ' ot-last' : '') + '">' + track(P) + '</div><p class="ot-msg ' + (P.good ? 'good' : 'miss') + '" role="status">' + P.msg + '</p>';
    if (done) {
      var nx = O.next();
      h += '<div class="ot-nav"><button type="button"' + (nx ? '' : ' class="ot-main"') + ' data-close>Back to the page</button>' + (nx ? '<button type="button" class="ot-main" data-next>Next: ' + show(P.from) + ' → ' + show(nx) + '</button>' : '') + '</div>';
    } else {
      var t = task(P);
      h += '<div class="ot-task"><p class="ot-count">' + (P.at + 1) + ' of ' + P.steps.length + '</p><h3 id="ot-do" tabindex="-1">' + t[0] + '</h3><p>' + t[1] + '</p>' + t[2] + '</div>';
    }
    box.innerHTML = h;
    if (focus) {
      box.querySelector(done ? '.ot-nav .ot-main' : '#ot-do').focus({ preventScroll: true });
      box.querySelector(done ? '.ot-nav' : '.ot-task').scrollIntoView({ block: 'nearest' });
    }
  }
  function right(msg) {
    P.at++; P.msg = '✓ ' + msg; P.good = true;
    if (P.at >= P.steps.length) O.done(P.from, P.to, P.v);
    draw(true);
  }
  function miss(msg) {
    var m = box.querySelector('.ot-msg');
    m.className = 'ot-msg miss'; m.innerHTML = P.msg = '✗ ' + msg; P.good = false;
    m.scrollIntoView({ block: 'nearest' });
  }

  function clicked(e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset;
    if ('close' in d) return close();
    if ('level' in d) return example(+d.level, true);
    if (!P) return;
    if ('next' in d) return open(Object.assign({}, O, { v: P.v, from: P.from, to: O.next() }));
    var s = P.steps[P.at], c = s && P.conv[s.k];
    if (d.unit) {
      var u = d.unit, name = show(u);
      if (u === (s.t === 'top' ? c.n : c.d)) return right(s.t === 'top' ? 'Top track: ' + ONE + ' ' + name + '.' : 'Bottom track: ' + name + '. It will cancel the ' + name + ' above the line.');
      if (s.t === 'bottom') return miss('Not ' + name + '. It must match the unit above the line in space ' + (s.k + 1) + ', so it cancels.');
      return miss('Not ' + name + '. ' + (P.lv === 2 && s.k === 0 ? 'The base unit has no prefix.' : 'Look at the problem at the top. The unit you want comes after the arrow.'));
    }
    if ('chart' in d) return chart(c, b);
    if ('cancel' in d) return right(show(c.d) + ' cancels ' + show(c.d) + '.');
    if (d.flip) return +d.flip === -c.x ? right(pw(c.x) + ' crossed the line. It is now ' + pw(-c.x) + '.') : miss('It crossed the line, so its sign changes.');
    if (d.move) {
      if (Math.abs(P.move + +d.move) > 6) return;
      P.move += +d.move;
      box.querySelector('#ot-moved').innerHTML = pointed(P); box.querySelector('.ot-far').textContent = moved(P);
      return;
    }
    if ('sign' in d) {   // phone number pads have no minus key
      var i = box.querySelector('#ot-pow'), t = i.value.trim();
      i.value = /^[-−]/.test(t) ? t.slice(1) : '−' + t.replace(/^\+/, ''); i.focus();
    }
  }
  function chart(c, b) {
    BIOS101RefTables.setBase(P.base);
    BIOS101RefTables.pick({
      hintHTML: '<div class="mt"><span class="t">1 ' + show(c.n) + '</span><span class="b">10<sup>?</sup> ' + show(c.d) + '</span></div><div>Find the number <span class="one1">1</span> and <strong>' + show(c.n) + '</strong> next to it. Tap that row.</div>',
      returnFocusTo: b,
      onPick: function (row) {
        var n = ex(c.n), d = ex(c.d);
        if (row.top === n && row.bottom === d) return right((n ? '<b>Direct</b> table: the 1 is on the left.' : '<b>Indirect</b> table: the 1 is on the right.') + ' ' + ONE + ' ' + show(c.n) + ' = ' + pw(c.x) + ' ' + show(c.d) + '.');
        if (row.top !== n) return miss('Not that row. That 1 is not next to ' + show(c.n) + '. ' + (n ? show(c.n) + ' has a prefix. Use the <b>Direct</b> table: the 1 is on the left.' : show(c.n) + ' is the base unit. Use the <b>Indirect</b> table: the 1 is on the right.'));
        miss('Not that row. The 1 is next to ' + show(c.n) + ', but the other unit is not ' + show(c.d) + '. Find the row with ' + NAME[pre(c.d)] + ' in it.');
      }
    });
  }
  function checkPoint() {
    var n = parseFloat(shift(P.v, P.move).join('.')), e = box.querySelector('#ot-pow').value.trim().replace('−', '-'), m = P.move, want = P.N - m;
    if (n < 1) return miss('The first number is less than 1. Move the point to the right.');
    if (n >= 10) return miss('The first number is 10 or more. Move the point to the left.');
    if (!e) return miss('The first number is right. Now type the new power.');
    if (!/^[+-]?\d+$/.test(e)) return miss('The power is a whole number. Tap +/− for a minus sign.');
    if (+e !== want) return miss(+e === -want ? 'Check the sign of the power.' : 'You moved the point ' + places(m) + ' to the ' + (m > 0 ? 'right. The number got bigger, so the power goes down by ' : 'left. The number got smaller, so the power goes up by ') + Math.abs(m) + '.');
    right('Right. Now the decimal.');
  }
  function check() {
    if (P.steps[P.at].t === 'point') return checkPoint();
    if (P.steps[P.at].t === 'decimal') { var why = checkDecimal(box.querySelector('#ot-dec').value, parseFloat(P.v) * Math.pow(10, P.N)); return why ? miss(why) : right('Right. Your answer is on your page.'); }
    var q = function (i) { return box.querySelector(i).value.trim().replace('−', '-'); }, a = q('#ot-num'), e = q('#ot-pow'), u = q('#ot-unit');
    if (!a || !e || !u) return miss('Fill in the number, the power and the unit.');
    if (!/^(\d+\.?\d*|\.\d+)$/.test(a) || !(+a > 0)) return miss('Type the number only, such as 6.3.');
    if (!/^[+-]?\d+$/.test(e)) return miss('The power is a whole number. Tap +/− for a minus sign.');
    if (u !== P.to) return miss('Check the unit. Which unit did not cancel?');
    var same = function (x, y) { return Math.abs(x - y) <= Math.abs(y) * 1e-9; }, v = parseFloat(P.v), off = Math.round(Math.log10(a / v));
    if (!same(+a, v * Math.pow(10, off))) return miss('Check the number. Its digits are the same as in your measurement, ' + P.v + '.');
    if (+e + off !== P.N) return miss(+e === off - P.N ? 'Check the sign of the power.' : 'Check the power. ' + (P.lv === 2 ? 'Add the two powers on your new track.' : 'Look at your new track.'));
    if (!ready(P.v)) {
      if (same(+a, v)) return right('Right. Now put it in exponential form.');
      if (!ready(a)) return miss('Do not move the decimal point yet. Copy the number as it is: ' + P.v + '.');
      P.at++;   // already in exponential form: both steps are done
    } else if (!ready(a)) return miss('Do not move the decimal point. ' + P.v + ' is already 1 or more, and less than 10.');
    right('Right. Now the decimal.');
  }
  function open(o) {
    up(); O = o;
    var key = o.from + '-' + o.to, p = sessions[key];
    if (!p || p.v !== o.v || p.at >= p.steps.length) p = sessions[key] = build(o.v, o.from, o.to);   // closed half way: carry on from there
    P = p; P.msg = ''; draw();
    box.querySelector('#ot-title').focus({ preventScroll: true });
  }

  /* ---------- the steps, for the memory challenge ---------- */
  // the examples are not on the page's own lists, so they give no answers away
  var EXAMPLE = { 1: ['5.1', 'kg', 'g'], 2: ['3.4', 'mg', 'ug'] };
  function example(lv, again) {
    var e = EXAMPLE[lv], p = build(e[0], e[1], e[2]), two = lv === 2;
    p.at = p.steps.length;
    var list = ['<b>Top track:</b> your number and unit. Then ' + ONE + ' and ' + (two ? 'the base unit. <b>Back to base first.</b>' : 'the unit you want.'),
      '<b>Bottom track:</b> the unit to cancel.',
      '<b>Find the 1</b> on the conversion chart. Write its power of ten on the bottom track.'];
    if (two) list.push('<b>Do steps 1 to 3 again:</b> from the base unit to the unit you want.');
    list.push('<b>Cancel</b> the matching units.', '<b>Move up:</b> each power goes to the top track. Its sign changes.',
      (two ? '<b>Add the two powers.</b> ' : '') + 'Write the answer with its unit.',
      '<b>Move the decimal point</b> if the first number is not 1 or more, and less than 10. Then change the power.',
      '<b>Write it both ways:</b> exponential and decimal.');
    box.innerHTML = head('Check your answers', 'Train track steps') +
      '<div class="ot-chips ot-levels" role="group" aria-label="Choose a level"><button type="button" data-level="1" aria-pressed="' + !two + '">Level 1 · 1 step</button><button type="button" data-level="2" aria-pressed="' + two + '">Level 2 · 2 steps</button></div>' +
      '<ol class="ot-steps">' + list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '<p class="ot-ex">Example: ' + e[0] + ' ' + show(e[1]) + ' → ' + show(e[2]) + '</p><div class="ot-paper">' + track(p) + '</div>';
    if (again) box.querySelector('[data-level="' + lv + '"]').focus({ preventScroll: true });
  }
  window.OwnTrack = {
    open: open,
    // the finished track and answer, to show on the page as the student's work
    picture: function (v, from, to) { var p = build(v, from, to); p.at = p.steps.length; return '<div class="ot-paper">' + track(p) + '</div>'; },
    check: function (dec, exp, want) { return checkDecimal(dec, want) || checkExp(exp, want); },
    decimal: function (v, from, to) { return plain(build(v, from, to)); },
    steps: function () { up(); P = O = null; example(1); box.querySelector('#ot-title').focus({ preventScroll: true }); }
  };
})();

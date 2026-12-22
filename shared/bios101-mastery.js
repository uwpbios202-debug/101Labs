/* BIOS101 mastery, calibration and error diagnosis for the metric-conversion tools.
 *
 * Pure logic (no page needed) plus a small progress panel.
 *   BIOS101Mastery.classify({...})            -> why an answer was wrong
 *   BIOS101Mastery.record(tool, level, entry) -> remember a result on this device
 *   BIOS101Mastery.status(tool, level)        -> mastery + calibration numbers
 *   BIOS101Mastery.renderPanel(el, tool, level, label)
 *
 * Mastery rule (Stephen's design goal: mastery in less time, by performance not hours):
 *   8 of the last 10 checks correct AND those 10 checks span 2 or more different days.
 * Signed in: the history comes from the student's saved attempts on the server (BIOS101.recent), so
 * the meter follows them to any device. Signed out: it is kept in this browser only (localStorage).
 * Each check is saved to the account by the tool itself (BIOS101.recordAttempt).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BIOS101Mastery = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var WINDOW = 10, NEED = 8, DAYS = 2, KEEP = 60;

  /* ---------- error diagnosis ---------- */
  // p: { value (student's number, or NaN; when only one box is wrong, the wrong one), sciOk, decOk, startVal, startExp, endExp, truth }
  function classify(p) {
    var truth = p.truth, v = p.value;
    if (p.sciOk && p.decOk) return { type: 'correct' };
    var size = function (x) { return Math.floor(Math.log10(Math.abs(x)) + 1e-9); };
    // the power of ten is right, the digits are not (7.85 for 7.80)
    var digitsOff = v > 0 && truth > 0 && size(v) === size(truth) && Math.abs(v - truth) / truth > 1e-6;
    if (p.sciOk !== p.decOk) return { type: digitsOff ? 'digits' : 'format_mismatch' };
    if (typeof v !== 'number' || !isFinite(v) || v === 0) return { type: 'unreadable' };
    var rel = function (a, b) { return Math.abs(a - b) / (Math.abs(b) || 1); };
    var start = parseFloat(p.startVal);
    var wrongWay = start * Math.pow(10, p.endExp - p.startExp);   // moved the decimal the other way
    if (p.startExp !== p.endExp && rel(v, wrongWay) < 0.01) return { type: 'direction' };
    if (p.startExp !== p.endExp && rel(v, start) < 0.01) return { type: 'no_conversion' };
    var k = Math.log10(Math.abs(v) / Math.abs(truth));
    if (v * truth > 0 && Math.abs(k - Math.round(k)) < 0.02 && Math.round(k) !== 0) {
      return { type: Math.abs(Math.round(k)) === 1 ? 'off_by_one' : 'power_slip', k: Math.round(k) };
    }
    if (digitsOff) return { type: 'digits' };
    return { type: 'other' };
  }

  // Plain-language feedback for each kind of miss. p: { startUnit, targetUnit, startExp, endExp }
  function explain(err, p) {
    var steps = Math.abs(p.startExp - p.endExp);
    var smaller = p.startExp > p.endExp; // starting unit is the bigger one, so the target unit is smaller
    var rule = smaller
      ? 'Going from ' + p.startUnit + ' to ' + p.targetUnit + ' the unit gets smaller, so the number must get bigger.'
      : 'Going from ' + p.startUnit + ' to ' + p.targetUnit + ' the unit gets bigger, so the number must get smaller.';
    switch (err.type) {
      case 'correct': return '';
      case 'direction': return 'Right number of places, wrong direction. ' + rule;
      case 'no_conversion': return 'That is the number you started with. The unit changed, so the number has to change too. ' + rule;
      case 'off_by_one': return 'Very close: you moved the decimal one place too ' + (err.k > 0 ? 'far' : 'short') + '. Between ' + p.startUnit + ' and ' + p.targetUnit + ' there are ' + steps + ' powers of ten.';
      case 'power_slip': return 'Your power of ten is off by ' + Math.abs(err.k) + '. Between ' + p.startUnit + ' and ' + p.targetUnit + ' there are ' + steps + ' powers of ten. ' + rule;
      case 'digits': return 'Your power of ten is right, but the digits are off. Moving the decimal never changes the digits, so re-copy the number you started with.';
      case 'format_mismatch': return 'Your scientific and decimal answers do not match each other. One of them is right: check which, then fix the other.';
      case 'unreadable': return 'I could not read that answer. Type it like 1.5e5, 1.5 x 10^5, or 150000.';
      default: return 'Not quite. ' + rule + ' Use the worked solution below to check each step.';
    }
  }

  var NAMES = { k: 'kilo', '': 'base unit', d: 'deci', c: 'centi', m: 'milli', 'µ': 'micro', n: 'nano' };
  function prefixName(sym, base) { return sym === '' ? 'the base unit (' + base + ')' : NAMES[sym] + base + ' (' + sym + base + ')'; }

  // Worked solution as an array of short steps. p adds: startVal, startSym, endSym, base, truthText
  function worked(p) {
    var D = p.startExp - p.endExp, n = Math.abs(D);
    return [
      'Write what each unit is worth in the base unit: ' + prefixName(p.startSym, p.base) + ' = 10^' + p.startExp + ' ' + p.base + ', and ' + prefixName(p.endSym, p.base) + ' = 10^' + p.endExp + ' ' + p.base + '.',
      'Count the powers of ten between them: ' + p.startExp + ' − (' + p.endExp + ') = ' + D + ', so the gap is ' + n + ' power' + (n === 1 ? '' : 's') + ' of ten.',
      D > 0 ? 'The unit gets smaller, so the number gets bigger: multiply by 10^' + n + '.'
            : 'The unit gets bigger, so the number gets smaller: divide by 10^' + n + ' (the same as multiplying by 10^−' + n + ').',
      p.startVal + ' × 10^' + D + ' = ' + p.truthText + ' ' + p.targetUnit
    ];
  }

  /* ---------- history on this device ---------- */
  function key(tool, level) { return 'bios101.mastery.' + tool + '.' + level; }
  var remote = {};   // server history for the signed-in student, keyed like the local one
  function load(tool, level) {
    try { return JSON.parse(localStorage.getItem(key(tool, level)) || '[]'); } catch (e) { return []; }
  }
  function dayOf(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function history(tool, level) { return remote[key(tool, level)] || load(tool, level); }
  function record(tool, level, entry) {
    var e = { t: entry.t || Date.now(), ok: !!entry.ok, conf: entry.conf || null, err: entry.err || null };
    var k = key(tool, level), h;
    if (remote[k]) {                       // signed in: show the new check at once; the server copy replaces this on refresh
      h = remote[k]; h.push(e);
    } else {
      h = load(tool, level); h.push(e);
      if (h.length > KEEP) h = h.slice(h.length - KEEP);
      try { localStorage.setItem(k, JSON.stringify(h)); } catch (x) {}
    }
    return statusFrom(h, tool, level);
  }
  // Pull the signed-in student's saved history. Resolves true when the meter now follows the account.
  function loadRemote(tool, level) {
    if (typeof window === 'undefined' || !window.BIOS101 || !BIOS101.getSession || !BIOS101.getSession() || !BIOS101.recent) return Promise.resolve(false);
    return BIOS101.recent(tool, level, 30).then(function (rows) {
      if (!Array.isArray(rows)) return false;
      remote[key(tool, level)] = rows; return true;
    }).catch(function () { return false; });
  }
  function statusFrom(h, tool, level) {
    var last = h.slice(-WINDOW);
    var correct = last.filter(function (x) { return x.ok; }).length;
    var days = {}; last.forEach(function (x) { days[dayOf(x.t)] = 1; });
    var dayCount = Object.keys(days).length;
    var mastered = last.length >= WINDOW && correct >= NEED && dayCount >= DAYS;
    var cal = { sure: { n: 0, ok: 0 }, unsure: { n: 0, ok: 0 } };
    h.slice(-30).forEach(function (x) { if (x.conf === 'sure' || x.conf === 'unsure') { cal[x.conf].n++; if (x.ok) cal[x.conf].ok++; } });
    var flagKey = key(tool, level) + '.masteredAt', at = null;
    try {
      at = localStorage.getItem(flagKey);
      if (mastered && !at) { at = String(Date.now()); localStorage.setItem(flagKey, at); }
    } catch (e) {}
    return { last: last, correct: correct, days: dayCount, mastered: mastered, masteredAt: at ? +at : null, calibration: cal, total: h.length };
  }
  function status(tool, level) { return statusFrom(history(tool, level), tool, level); }

  /* ---------- panel ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderPanel(el, tool, level, label) {
    if (!el) return;
    var s = status(tool, level), dots = '';
    for (var i = 0; i < WINDOW; i++) {
      var x = s.last[i], c = !x ? '#d9d9d9' : x.ok ? '#27ae60' : '#e74c3c';
      dots += '<span title="' + (!x ? 'not yet' : x.ok ? 'correct' : 'missed') + '" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:' + c + ';margin-right:4px"></span>';
    }
    var line;
    if (s.mastered) line = '✅ <strong>' + esc(label) + ' mastered.</strong> ' + s.correct + ' of your last ' + WINDOW + ' correct, across ' + s.days + ' days. Keep it sharp with a few problems each week.';
    else if (s.last.length < WINDOW) line = '<strong>' + esc(label) + ':</strong> ' + s.last.length + ' of ' + WINDOW + ' checks so far. Mastery = ' + NEED + ' of your last ' + WINDOW + ' correct, on at least ' + DAYS + ' different days.';
    else line = '<strong>' + esc(label) + ':</strong> ' + s.correct + ' of your last ' + WINDOW + ' correct (need ' + NEED + '), on ' + s.days + ' of ' + DAYS + ' days.';
    var c2 = s.calibration, cal = '';
    if (c2.sure.n >= 3 && c2.unsure.n >= 3) {
      var a = Math.round(100 * c2.sure.ok / c2.sure.n), b = Math.round(100 * c2.unsure.ok / c2.unsure.n);
      cal = '<div style="margin-top:6px;color:#000">When you said “sure” you were right ' + a + '% of the time (' + c2.sure.n + ' checks); when “not sure”, ' + b + '% (' + c2.unsure.n + ' checks).' +
        (a < 70 ? ' <strong>Slow down on the ones you feel sure about:</strong> re-check the direction before you answer.' : '') + '</div>';
    } else if (c2.sure.n + c2.unsure.n >= 1) {
      cal = '<div style="margin-top:6px;color:#000">Keep rating how sure you are: after a few more checks I will show how well your confidence matches your results.</div>';
    }
    el.innerHTML = '<div style="margin-bottom:6px">' + dots + '</div><div>' + line + '</div>' + cal;
  }

  return { classify: classify, explain: explain, worked: worked, record: record, loadRemote: loadRemote, status: status, renderPanel: renderPanel, WINDOW: WINDOW, NEED: NEED, DAYS: DAYS };
});

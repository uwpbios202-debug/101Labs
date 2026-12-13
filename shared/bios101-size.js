/* Size check for the Train Track pages: "Will the number get bigger or smaller?" before the answer is checked.
 * It compares the UNITS, never the exponent: if a student flips a sign wrong, the exponent is wrong too.
 *   var s = BIOS101Size.mount(element, parts, { same: true, show: '2.5 g/L → mg/µL' });
 *     parts: what changes, [{ from: 'm', to: 'nm', fromExp: 0, toExp: -9, where: 'top' | 'bottom' | undefined }]
 *     show:  the problem, such as '6.8 m → nm' (it has scrolled away by Step 3)
 *     same:  also show a "Stays the same" button
 *   s.done    -> the right button was tapped
 *   s.need()  -> red outline, when the student skips it
 *   s.right   -> 'bigger' | 'smaller' | 'same'
 * Nothing here is saved or counted.
 */
(function (root) {
  'use strict';
  var css = '.szc{margin:0 0 12px;padding:8px 12px 10px;border:1px solid #d5dbe0;border-radius:10px;background:#fff;min-width:0}' +
    '.szc.need{border:3px solid #c0392b}.szc legend{font-weight:700;padding:0 4px}' +
    '.szc-q{margin:0 0 8px;line-height:1.45}.szc-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.szc button{flex:1 1 96px;min-height:48px;padding:6px 8px;border:2px solid #016836;border-radius:10px;background:#fff;color:#016836;font:inherit;font-weight:700;line-height:1.2;cursor:pointer}' +
    '.szc button:focus-visible{outline:3px solid #f0a500;outline-offset:2px}' +
    '.szc button.ok{background:#016836;color:#fff}.szc button:disabled{cursor:default}.szc button:disabled:not(.ok){border-color:#b8c4cc;color:#5d6b76}' +
    '.szc-note{margin:8px 0 0;font-size:.97em;line-height:1.45}.szc-note:empty{display:none}.szc-note.ok{color:#1a6e3c}.szc-note.no{color:#6b5600}';
  function effect(p) { var d = p.fromExp - p.toExp; return p.where === 'bottom' ? -d : d; }   // above 0: the number gets bigger
  function word(n) { return n > 0 ? 'bigger' : n < 0 ? 'smaller' : 'same'; }
  function ends(n) { return n ? 'the number gets <strong>' + word(n) + '</strong>' : 'the number <strong>stays the same</strong>'; }
  function compare(p) {
    var d = p.fromExp - p.toExp;
    return '1 ' + p.to + ' is ' + (d > 0 ? 'smaller than' : d < 0 ? 'bigger than' : 'the same size as') + ' 1 ' + p.from + '.';
  }
  function why(p, two) {   // two: one of two changes, so it does not decide the answer alone
    var d = p.fromExp - p.toExp, e = effect(p), end = two ? 'this change makes the number <strong>' + word(e) + '</strong>' : ends(e);
    if (!d) return two ? 'This change does nothing to the number.' : 'So ' + ends(0) + '.';
    return (p.where === 'bottom' ? (d > 0 ? 'Less fits in it' : 'More fits in it') : (d > 0 ? 'You need more of them' : 'You need fewer of them')) + ', so ' + end + '.';
  }
  function name(p) { return p.where === 'bottom' ? '<strong>Bottom:</strong> ' : p.where === 'top' ? '<strong>Top:</strong> ' : ''; }
  function lines(parts) { return parts.map(function (p) { return name(p) + compare(p) + ' ' + why(p, parts.length > 1); }); }
  function rightText(parts, total) {
    var out = lines(parts), e = parts.map(effect);
    if (parts.length === 2) {
      if (e[0] && e[1] && !total) out.push('The two changes are equal. They undo each other, so ' + ends(0) + '.');
      else if (e[0] * e[1] > 0) out.push('Both changes go the same way: ' + ends(total) + '.');
      else if (e[0] * e[1] < 0) out.push('The ' + (Math.abs(e[0]) > Math.abs(e[1]) ? 'top' : 'bottom') + ' change is larger, so ' + ends(total) + '.');
      else out.push('Together: ' + ends(total) + '.');
    }
    return out;
  }
  function wrongText(parts) {
    if (parts.length === 2) return ['Not yet. Look at each unit:'].concat(lines(parts), ['Now put the two together. Which change is larger?']);
    var p = parts[0], ask = p.fromExp === p.toExp ? 'So what happens to the number?' : p.where === 'bottom' ? 'Does more fit in it, or less?' : 'Do you need more of them, or fewer?';
    return ['Not yet. ' + name(p) + compare(p), ask];
  }
  function mount(el, parts, opt) {
    if (!document.getElementById('szc-css')) { var st = document.createElement('style'); st.id = 'szc-css'; st.textContent = css; document.head.appendChild(st); }
    var total = parts.reduce(function (s, p) { return s + effect(p); }, 0);
    var me = { done: false, right: word(total), need: function () { box.classList.add('need'); } };
    el.innerHTML = '<fieldset class="szc"><legend>Size check</legend><p class="szc-q">' + (opt && opt.show ? '<strong>' + opt.show + '</strong><br>' : '') + 'What happens to the number?</p><div class="szc-row">' +
      '<button type="button" data-size="bigger">Gets bigger</button><button type="button" data-size="smaller">Gets smaller</button>' +
      (opt && opt.same ? '<button type="button" data-size="same">Stays the same</button>' : '') + '</div><p class="szc-note" role="status"></p></fieldset>';
    var box = el.firstChild, note = box.querySelector('.szc-note'), all = [].slice.call(box.querySelectorAll('button'));
    all.forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var ok = b.getAttribute('data-size') === me.right;
        box.classList.remove('need');
        note.className = 'szc-note ' + (ok ? 'ok' : 'no');
        note.innerHTML = (ok ? ['✓ Right.'].concat(rightText(parts, total)) : wrongText(parts)).join('<br>');
        if (!ok) return;
        me.done = true; b.classList.add('ok'); b.setAttribute('aria-pressed', 'true');
        all.forEach(function (x) { if (x !== b) x.disabled = true; });
      });
    });
    root.BIOS101Size.current = me;
    return me;
  }
  root.BIOS101Size = { mount: mount, current: null };
})(window);

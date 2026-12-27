/* More Practice: the Gamete Builder. A parent with 4 or 5 loci, 2 to 4 of them heterozygous:
 * 1 tap the heterozygous pairs, 2 predict 2^n and say how sure, 3 build a branching diagram gene by gene, 4 write every gamete. New parent each time. */
(function () {
'use strict';
var LETTERS = ['A', 'B', 'D', 'E', 'R', 'T', 'H', 'G'], SURE = { guess: 'Guessing', think: 'Think so', sure: 'Sure' };
function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function parent(done) {   // the first parents are smaller
  var n = done < 1 ? 4 : 4 + Math.floor(Math.random() * 2), h = done < 1 ? 2 : done < 2 ? 3 : 2 + Math.floor(Math.random() * 3);
  var L = mix(LETTERS).slice(0, n).sort(), het = mix(L.map(function (x, i) { return i; })).slice(0, h);
  return L.map(function (x, i) { return het.indexOf(i) > -1 ? x + x.toLowerCase() : Math.random() < .5 ? x + x : x.toLowerCase() + x.toLowerCase(); });
}
function isHet(p) { return p[0] !== p[1]; }
function kinds(g) { return g.reduce(function (l, p) { var al = isHet(p) ? [p[0], p[1]] : [p[0]], o = []; l.forEach(function (x) { al.forEach(function (a) { o.push(x + a); }); }); return o; }, ['']); }
function good(g) { return Array.isArray(g) && g.length > 3 && g.length < 6 && g.every(function (p) { return /^[A-Za-z]{2}$/.test(p); }); }
function fresh(done) { return { g: parent(done), st: 0, pick: [], guess: 0, sure: '', at: 0, add: [], txt: '', tries: 0, done: done }; }
// the branching diagram: the genes already added, one column each
function tree(g, upto) {
  var lv = [['']], i; for (i = 0; i < upto; i++) { var al = isHet(g[i]) ? [g[i][0], g[i][1]] : [g[i][0]], next = []; lv[i].forEach(function (x) { al.forEach(function (a) { next.push(x + a); }); }); lv.push(next); }
  if (!upto) return '';
  var N = lv[upto].length, H = Math.max(N * 30, 60), W = 40 + upto * 62, out = '';
  function y(c, k) { return 26 + (k + .5) * H / lv[c].length; }
  for (var c = 1; c <= upto; c++) lv[c].forEach(function (x, k) {
    var par = Math.floor(k / (lv[c].length / lv[c - 1].length)), px = c === 1 ? 14 : 40 + (c - 2) * 62 + 13, py = c === 1 ? 26 + H / 2 : y(c - 1, par), cx = 40 + (c - 1) * 62;
    out += '<path d="M' + px + ' ' + py + 'L' + (cx - 13) + ' ' + y(c, k) + '" stroke="#555" stroke-width="2" fill="none"/><text x="' + cx + '" y="' + (y(c, k) + 6) + '" font-size="18" font-weight="700" text-anchor="middle" fill="#000">' + x.slice(-1) + '</text>';
  });
  for (var h = 0; h < upto; h++) out += '<text x="' + (40 + h * 62) + '" y="16" font-size="14" text-anchor="middle" fill="#000">' + g[h] + '</text>';
  return '<svg viewBox="0 0 ' + W + ' ' + (H + 32) + '" role="img" aria-label="Branching diagram with ' + N + ' paths" style="display:block;width:' + W + 'px;max-width:100%;height:auto">' + out + '</svg>';
}
function read(txt, n) { var t = txt.split(/[\s,;]+/).filter(Boolean); if (t.every(function (x) { return x.length === n; })) return t; var s = txt.replace(/[^A-Za-z]/g, ''), o = []; for (var i = 0; i < s.length; i += n) o.push(s.slice(i, i + n)); return o; }
function make(id) { return function (el, saved, b) {
  var s = saved && good(saved.g) ? JSON.parse(JSON.stringify(saved)) : fresh(0), say = '', ok = false;
  function keep() { b.S().v[id] = s; b.save(); }
  function btn(a, words, on, more) { return '<button type="button" data-a="' + a + '"' + (on ? ' aria-pressed="true" style="background:#FFD100;border-color:#000;color:#000"' : ' aria-pressed="false"') + (more || '') + '>' + words + '</button>'; }
  function draw() {
    var g = s.g, n = g.length, h = g.filter(isHet).length, K = kinds(g), o = '<div class="gb"><p>This parent is <b style="font-size:1.3em;letter-spacing:1px">' + g.join(' ') + '</b></p>';
    if (s.st === 0) o += '<p class="q">1. Tap every <b>heterozygous</b> pair.</p><div class="row">' + g.map(function (p, i) { return btn('p' + i, p, s.pick.indexOf(i) > -1); }).join('') + '</div><div class="row"><button type="button" class="go" data-a="c0">Check</button></div>';
    else o += '<p>✓ Heterozygous: <b>' + g.filter(isHet).join(', ') + '</b>, so n = ' + h + '.</p>';
    if (s.st === 1) o += '<p class="q">2. How many <b>different</b> gametes can it make? First say how sure you are.</p><div class="row">' + Object.keys(SURE).map(function (k) { return btn('s' + k, SURE[k], s.sure === k); }).join('') + '</div><div class="row">' + [2, 4, 8, 16, 32].map(function (v) { return btn('n' + v, v, false, s.sure ? '' : ' disabled'); }).join('') + '</div>';
    if (s.st > 1) o += '<p class="msg' + (s.guess === K.length ? ' ok' : ' bad') + '">You said <b>' + s.guess + '</b> (' + SURE[s.sure] + '). It is 2<sup>' + h + '</sup> = <b>' + K.length + '</b>.' + (s.guess !== K.length && s.sure === 'sure' ? ' <b>Sure and wrong:</b> watch this.' : '') + '</p>';
    if (s.st === 2) { var p = g[s.at], L = p[0].toUpperCase(); o += '<p class="q">3. Branch it, gene ' + (s.at + 1) + ' of ' + n + ': <b>' + p + '</b>. What does ' + (s.at ? 'each branch get' : 'the tree start with') + '?</p><div class="row">' + [L, L.toLowerCase()].map(function (a) { return btn('a' + a, a, s.add.indexOf(a) > -1); }).join('') + '<button type="button" class="go" data-a="c2">Add to the tree</button></div>'; }
    if (s.st >= 2) o += tree(g, s.st === 2 ? s.at : n);
    if (s.st === 3) o += '<p class="q">4. Follow each path from left to right. Write all ' + K.length + ' gametes.</p><input type="text" data-in value="' + b.esc(s.txt) + '" placeholder="Like ' + K[0].replace(/./g, '•') + ', …" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:100%;max-width:640px;min-height:48px;padding:6px 10px;font-size:1.15em;box-sizing:border-box"><div class="row"><button type="button" class="go" data-a="c3">Check my list</button>' + (s.tries > 1 ? '<button type="button" data-a="show">Show them</button>' : '') + '</div>';
    if (s.st === 4) o += '<p class="msg ok"><b>' + K.length + ' gametes:</b> ' + K.join(', ') + '</p><p><b>Look back:</b> which part do you want to do again: finding the pairs, the number, or the branching?</p><div class="row"><button type="button" class="go" data-a="new">Another parent</button></div><p class="tiny">Parents finished: ' + s.done + '</p>';
    el.innerHTML = o + (say ? '<p class="msg' + (ok ? ' ok' : ' bad') + '" role="status">' + say + '</p>' : '') + (s.st < 4 ? '<div class="row"><button type="button" data-a="new">A different parent</button></div>' : '') + '</div>';
  }
  function act(a) {
    var g = s.g, K = kinds(g), v = a.slice(1); say = ''; ok = false;
    if (a === 'new') s = fresh(s.done);
    else if (a === 'show') { s.st = 4; s.done++; }
    else if (a === 'c0') { var want = g.map(function (p, i) { return isHet(p) ? i : -1; }).filter(function (i) { return i > -1; }); if (s.pick.slice().sort().join() === want.join()) s.st = 1; else say = s.pick.some(function (i) { return !isHet(g[i]); }) ? 'One you chose has two of the same letter. That is homozygous.' : 'You missed one. Heterozygous = one capital and one small letter.'; }
    else if (a === 'c2') { var p = g[s.at], need = isHet(p) ? [p[0], p[1]] : [p[0]]; if (s.add.slice().sort().join() === need.slice().sort().join()) { s.at++; s.add = []; ok = true; if (s.at === g.length) s.st = 3; else say = need.length > 1 ? 'Every branch split in two.' : 'No split: every branch got the same letter.'; } else say = isHet(p) ? p + ' gives two different letters, one to each gamete. The branch splits.' : p + ' can give only ' + p[0] + '.'; }
    else if (a === 'c3') { var l = read(s.txt, g.length), wrong = l.filter(function (x) { return K.indexOf(x) < 0; }), twice = l.filter(function (x, i) { return l.indexOf(x) !== i; }), miss = K.filter(function (x) { return l.indexOf(x) < 0; });
      if (!wrong.length && !twice.length && !miss.length) { s.st = 4; s.done++; }
      else { s.tries++; say = (wrong.length ? '<b>Not possible:</b> ' + b.esc(wrong.join(', ')) + '. One letter from each gene, big and small as on the path. ' : '') + (twice.length ? '<b>Written twice:</b> ' + b.esc(twice.join(', ')) + '. ' : '') + (miss.length ? '<b>Still missing:</b> ' + miss.length + ' of ' + K.length + '.' : ''); } }
    else if (a[0] === 'p') { var i = +v, at = s.pick.indexOf(i); if (at > -1) s.pick.splice(at, 1); else s.pick.push(i); }
    else if (a[0] === 's') s.sure = v;
    else if (a[0] === 'n' && s.sure) { s.guess = +v; s.st = 2; }
    else if (a[0] === 'a') { var k = s.add.indexOf(v); if (k > -1) s.add.splice(k, 1); else s.add.push(v); }
    draw(); keep(); var f = el.querySelector('[data-a="' + a + '"]:not([disabled])') || el.querySelector('[data-in]') || el.querySelector('[data-a]:not([disabled])'); if (f) f.focus({ preventScroll: true });
  }
  el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (t && !t.disabled) act(t.getAttribute('data-a')); });
  el.addEventListener('input', function (e) { if (e.target.matches('[data-in]')) { s.txt = e.target.value; keep(); } });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-in]')) { e.preventDefault(); e.stopPropagation(); act('c3'); } });
  draw();
  return { data: function () { return s; }, check: function () { return s.done ? { ok: true } : { ok: false, say: 'Finish one parent first.' }; } };
}; }
window.BUILDER10 = { name: 'Gamete Builder', doneMsg: 'You can list the gametes of any parent now.', seq: [
  { id: 'gb', type: 'model', sheet: false, lead: 'Four or five genes', make: make('gb'), btn: 'I am done building', play: function (d) {}, x: 'Only the heterozygous pairs split a branch. So the number of kinds is 2ⁿ.', draft: true, src: (window.Gen && Gen.SRC14) },
  { id: 'gb_five', type: 'num', lead: 'Too many to write', label: 'A parent is Aa Bb Dd Ee Rr. How many different gametes can it make?', a: 32, hint: 'Count the heterozygous pairs, then double that many times.', x: 'n = 5: 2 x 2 x 2 x 2 x 2 = 32.', draft: true, src: (window.Gen && Gen.SRC14) }
] };
})();

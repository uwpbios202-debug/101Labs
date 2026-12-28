/* Number the carbons: the Glucose page (Carbohydrates In-Lab), Stephen 12/21.
   Three short rounds. Each starts with "How sure are you?" and ends by comparing that with the score.
     1. Tap the carbons of a glucose ring in order, 1 to 6.
     2. Which carbon decides alpha or beta; then alpha or beta for five rings.
     3. Maltose: tap the two carbons of the 1–4 link, watch the water leave.
   Rings are drawn the abbreviated way (lab manual Figure 3-2 b): each unlabeled corner is a carbon.
   Markup: <section class="st-card cc" id="cc"></section>. No saving. */
(function () {
  var root = document.getElementById('cc'); if (!root) return;

  // Ring corners around (cx, cy): ring oxygen back right, carbon 1 right, 2 and 3 in front (thick edge), 4 left, 5 back left.
  var AT = { C1: [80, 0], C2: [40, 32], C3: [-40, 32], C4: [-80, 0], C5: [-40, -32], O5: [40, -32] };
  var BADGE = { C1: [21, 0], C2: [0, -19], C3: [0, 20], C4: [-17, -14], C5: [-17, -12], C6: [17, -4] };   // on the side with no group
  var WHERE = { C1: 'right corner', C2: 'front right corner', C3: 'front left corner', C4: 'left corner', C5: 'back left corner', C6: 'carbon above the back left corner' };
  var pos = {};   // id -> [x, y] of every tappable carbon now drawn

  function ring(p, cx, cy, o) {
    o = o || {}; if (p !== 'R') pos = {};   // a new drawing starts with its left (or only) ring
    var P = function (id) { return [cx + AT[id][0], cy + AT[id][1]]; }, s = '';
    var c6 = [cx + AT.C5[0], cy + AT.C5[1] - 46];
    var line = function (a, b, cls) { return '<line class="' + (cls || 'cc-b') + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; };
    var txt = function (x, y, t, cls, anchor) { return '<text class="' + (cls || 'cc-oh') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + t + '</text>'; };
    // the OH groups: carbon 1 below (alpha) or above (beta); 2 below; 3 above; 4 below; carbon 6 sits above carbon 5
    var oh = { C1: o.beta ? -1 : 1, C2: 1, C3: -1, C4: 1 };
    Object.keys(oh).forEach(function (id) {
      if (o.drop && o.drop[id]) return;
      var a = P(id), len = id === 'C3' ? 22 : 28, e = [a[0], a[1] + oh[id] * len];
      s += line(a, e) + txt(e[0], e[1] + (oh[id] > 0 ? 15 : -6), 'OH');
    });
    s += line(P('C5'), c6) + line(c6, [c6[0] - 20, c6[1] - 16]) + txt(c6[0] - 22, c6[1] - 20, 'HO', 'cc-oh', 'end');
    // ring: back edges thin, front edges thick (the ring is seen edge-on)
    s += line(P('C4'), P('C5')) + line(P('C5'), P('O5')) + line(P('O5'), P('C1'));
    s += line(P('C1'), P('C2'), 'cc-b cc-thick') + line(P('C2'), P('C3'), 'cc-b cc-thick') + line(P('C3'), P('C4'), 'cc-b cc-thick');
    var o5 = P('O5'); s += '<circle class="cc-o" cx="' + o5[0] + '" cy="' + o5[1] + '" r="11"/>' + txt(o5[0], o5[1] + 5, 'O', 'cc-ol');
    ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].forEach(function (id) {
      var a = id === 'C6' ? c6 : P(id), k = p + id, n = o.nums && o.nums[id];
      pos[k] = a;
      s += '<g class="cc-c" data-id="' + k + '" tabindex="0" role="button" aria-label="' + (p === 'L' ? 'left glucose, ' : p === 'R' ? 'right glucose, ' : '') + WHERE[id] + '">' +
        '<circle class="cc-halo" cx="' + a[0] + '" cy="' + a[1] + '" r="17"/><circle class="cc-dot" cx="' + a[0] + '" cy="' + a[1] + '" r="8"/></g>';
      if (n) s += badge(a, id, n);
    });
    return s;
  }
  function badge(a, id, n) {
    var b = BADGE[id], x = a[0] + b[0], y = a[1] + b[1];
    return '<g class="cc-num"><circle cx="' + x + '" cy="' + y + '" r="10"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle">' + n + '</text></g>';
  }

  // ---- page parts ----
  root.innerHTML = '<h2>Number the carbons</h2>' +
    '<p class="cc-round"></p><p class="cc-ask" aria-live="polite"></p>' +
    '<svg class="cc-svg" xmlns="http://www.w3.org/2000/svg"></svg>' +
    '<div class="cc-pick"></div>' +
    '<p class="cc-say" aria-live="polite"></p>' +
    '<div class="cc-row"><button type="button" class="cc-hint">Hint</button><button type="button" class="cc-go">Start</button></div>' +
    '<div class="cc-quote" hidden></div>';
  var $ = function (s) { return root.querySelector(s); };
  var svg = $('.cc-svg'), ask = $('.cc-ask'), say = $('.cc-say'), pick = $('.cc-pick'), go = $('.cc-go'), hintB = $('.cc-hint'), quote = $('.cc-quote'), roundP = $('.cc-round');

  var Q = {   // lab manual, Exercise 3 (word for word)
    corner: 'Each unlabeled corner represents a carbon.',
    fig: 'Refer to Figure 5.4 to learn how to number the carbons (1-6) of the glucose ring correctly.',
    ring: 'Ring form of Glucose (six-sided ring with carbons of the sugar numbered 1 to 6)',
    edge: 'The ring’s thicker edge indicates that you are Looking at the ring edge-on; the components attached to the ring lie above or below the plane of the ring.',
    ab: 'The two forms are called alpha (α) or beta (β).',
    oh1: 'The hydroxyl group attached to the number 1 carbon is positioned either below or above the plane of the ring (p. 71, Figure 5.7).',
    malt: 'Since you will be making maltose, the two glucose molecules that your group builds should be in the alpha form.',
    link: 'The proper linkage between the two glucose molecules is a 1–4 glycosidic linkage as shown in the textbook.',
    dehyd: 'Two monosaccharide molecules can become covalently bonded to each other through the loss of a water molecule to form a larger molecule called a disaccharide.'
  };
  function showQuote(keys) {
    quote.innerHTML = '<p class="cc-src">Lab manual, Exercise 3:</p>' + keys.map(function (k) { return '<p>“' + Q[k] + '”</p>'; }).join('');
    quote.hidden = false;
  }
  var SURE = ['Guessing', 'Think so', 'Sure'];
  var results = [], conf = 0, first = 0, total = 0, task = null, misses = 0, hintKeys = [];

  function view(w, h) { svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.classList.toggle('cc-wide', w > 300); }
  function draw(html) { svg.innerHTML = html; }   // ring() fills pos while the html is built
  function el(id) { return svg.querySelector('.cc-c[data-id="' + id + '"]'); }
  function mark(id, cls) { var e = el(id); if (e) { e.classList.remove(cls); void e.getBBox(); e.classList.add(cls); } }
  function buttons(list, fn) {
    pick.innerHTML = ''; list.forEach(function (t, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = function () { fn(i, b); }; pick.appendChild(b);
    });
  }
  function next(label, fn) { go.hidden = false; go.textContent = label; go.onclick = fn; }

  // ---- one round: confidence first, then the tasks, then the comparison ----
  var ROUNDS = [
    { name: 'Round 1 of 3: Count off the carbons', sure: 'How sure are you that you can number all 6 carbons of glucose?', hint: ['corner', 'fig'], run: round1 },
    { name: 'Round 2 of 3: Alpha or beta?', sure: 'How sure are you that you can tell alpha (α) from beta (β) glucose?', hint: ['ab', 'oh1', 'edge'], run: round2 },
    { name: 'Round 3 of 3: The 1–4 link in maltose', sure: 'How sure are you that you can find the two carbons that link in maltose?', hint: ['link', 'malt'], run: round3 }
  ];
  function startRound(r) {
    var R = ROUNDS[r]; roundP.textContent = R.name; quote.hidden = true; say.textContent = ''; hintKeys = R.hint;
    first = 0; total = 0; go.hidden = true; hintB.hidden = true; svg.classList.toggle("cc-off", true);
    ask.textContent = R.sure;
    buttons(SURE, function (i) { conf = i; pick.innerHTML = ''; svg.classList.toggle("cc-off", false); hintB.hidden = false; R.run(function () { endRound(r); }); });
  }
  function endRound(r) {
    var pct = first / total; results[r] = { conf: conf, first: first, total: total };
    pick.innerHTML = ''; task = null;
    var m = 'First try: ' + first + ' of ' + total + '. You said “' + SURE[conf] + '.” ';
    if (conf === 2 && pct < 0.8) m += 'You felt sure, but missed some. That gap is what to study.';
    else if (conf === 0 && pct >= 0.8) m += 'You know more than you thought.';
    else if (conf === 0) m += 'Your guess was right: this part needs study.';
    else m += 'Your guess about yourself matched your score.';
    say.textContent = m;
    next(r < 2 ? 'Next round →' : 'See all 3 rounds', function () { r < 2 ? startRound(r + 1) : summary(); });
  }
  function summary() {
    roundP.textContent = 'All 3 rounds'; svg.classList.toggle("cc-off", true); hintB.hidden = true; quote.hidden = true; say.textContent = '';
    ask.innerHTML = '<table class="cc-table"><tr><th>Round</th><th>You said</th><th>First try</th></tr>' + results.map(function (x, i) {
      return '<tr><td>' + ['1. Count off', '2. Alpha or beta', '3. The 1–4 link'][i] + '</td><td>' + SURE[x.conf] + '</td><td>' + x.first + ' of ' + x.total + '</td></tr>';
    }).join('') + '</table>';
    next('Do it again', function () { results = []; ask.textContent = ''; startRound(0); });
  }

  // tap handling: the nearest carbon to the tap, if close enough
  function tapAt(e) {
    if (!task || !task.tap) return;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var q = pt.matrixTransform(svg.getScreenCTM().inverse()), best = null, bd = 34;
    Object.keys(pos).forEach(function (k) { var d = Math.hypot(pos[k][0] - q.x, pos[k][1] - q.y); if (d < bd) { bd = d; best = k; } });
    if (best) task.tap(best);
  }
  svg.addEventListener('click', tapAt);
  svg.addEventListener('keydown', function (e) {
    var g = e.target.closest && e.target.closest('.cc-c');
    if (g && (e.key === 'Enter' || e.key === ' ') && task && task.tap) { e.preventDefault(); task.tap(g.getAttribute('data-id')); }
  });
  hintB.onclick = function () { showQuote(hintKeys); };

  // a "tap the right carbon" step; two misses show the answer
  function tapStep(want, prompt, done, wrongMsg) {
    misses = 0; ask.textContent = prompt; total++;
    task = {
      tap: function (id) {
        if (id === want) { if (!misses) first++; task = null; mark(id, 'cc-ok'); done(); return; }
        misses++; mark(id, 'cc-no');
        if (misses >= 2) { mark(want, 'cc-show'); say.textContent = 'Here it is: the gold one. Tap it.'; }
        else say.textContent = wrongMsg || 'Not that one. Try again.';
      }
    };
  }

  function round1(end) {
    view(280, 230); var nums = {}, ids = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], i = 0;
    function step() {
      draw(ring('', 140, 125, { nums: nums }));
      if (i === 6) { say.textContent = 'All 6 carbons numbered.'; showQuote(['ring']); end(); return; }
      tapStep(ids[i], 'Tap carbon ' + (i + 1) + '.', function () { nums[ids[i]] = i + 1; say.textContent = 'Yes: carbon ' + (i + 1) + '.'; i++; step(); });
    }
    say.textContent = ''; step();
  }

  function round2(end) {
    view(280, 230); draw(ring('', 140, 125, {}));
    tapStep('C1', 'Tap the carbon whose –OH group makes glucose alpha or beta.', function () {
      draw(ring('', 140, 125, { nums: { C1: 1 } })); say.textContent = 'Yes: carbon 1.';
      next('Now: alpha or beta? →', function () { go.hidden = true; say.textContent = ''; judge(0); });
    });
    var order = [true, false, false, true, false].sort(function () { return Math.random() - .5; });
    function judge(k) {
      if (k === order.length) { showQuote(['oh1']); end(); return; }
      var beta = order[k], nums = k < 2 ? { C1: 1, C2: 2, C3: 3, C4: 4, C5: 5, C6: 6 } : {};
      draw(ring('', 140, 125, { beta: beta, nums: nums })); total++;
      ask.textContent = 'Ring ' + (k + 1) + ' of 5' + (k >= 2 ? ' (no numbers now)' : '') + ': alpha (α) or beta (β)?';
      var tries = 0;
      buttons(['alpha (α)', 'beta (β)'], function (i, b) {
        var right = (i === 1) === beta;
        if (right) {
          if (!tries) first++; pick.innerHTML = '';
          say.textContent = 'Yes: the –OH on carbon 1 is ' + (beta ? 'above' : 'below') + ' the ring: ' + (beta ? 'beta (β).' : 'alpha (α).');
          mark('C1', 'cc-show');
          next(k < 4 ? 'Next ring →' : 'Finish round', function () { go.hidden = true; say.textContent = ''; judge(k + 1); });
        } else {
          tries++; b.disabled = true; mark('C1', 'cc-show');
          say.textContent = 'Not quite. Look at carbon 1 (gold). Is its –OH above or below the ring?';
        }
      });
    }
  }

  function round3(end) {
    view(480, 230);
    function both(o) { return ring('L', 120, 125, o.L || {}) + ring('R', 360, 125, o.R || {}); }
    draw(both({}));
    tapStep('LC1', 'Maltose has a 1–4 link. Tap carbon 1 on the LEFT glucose.', function () {
      draw(both({ L: { nums: { C1: 1 } } })); say.textContent = 'Yes: carbon 1 of the left glucose.';
      tapStep('RC4', 'Now tap carbon 4 on the RIGHT glucose.', function () {
        draw(both({ L: { nums: { C1: 1 } }, R: { nums: { C4: 4 } } })); say.textContent = 'Yes: carbon 4 of the right glucose. Watch.';
        setTimeout(join, 700);
      }, 'Not that one. The link is 1–4: find carbon 4 on the RIGHT glucose.');
    }, 'Not that one. The link is 1–4: find carbon 1 on the LEFT glucose.');
    function join() {
      var a = pos.LC1, b = pos.RC4, o = [(a[0] + b[0]) / 2, a[1] + 40];
      draw(both({ L: { nums: { C1: 1 }, drop: { C1: 1 } }, R: { nums: { C4: 4 }, drop: { C4: 1 } } }) +
        '<line class="cc-b cc-new" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + o[0] + '" y2="' + o[1] + '"/><line class="cc-b cc-new" x1="' + o[0] + '" y1="' + o[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>' +
        '<circle class="cc-o cc-new" cx="' + o[0] + '" cy="' + o[1] + '" r="11"/><text class="cc-ol cc-new" x="' + o[0] + '" y="' + (o[1] + 5) + '" text-anchor="middle">O</text>' +
        '<text class="cc-water" x="' + o[0] + '" y="' + (o[1] + 38) + '" text-anchor="middle">H₂O leaves</text>');
      say.textContent = ''; showQuote(['dehyd', 'link']); total++;
      ask.textContent = 'Both glucose rings in maltose are which form?';
      var tries = 0;
      buttons(['alpha (α)', 'beta (β)'], function (i, btn) {
        if (i === 0) { if (!tries) first++; pick.innerHTML = ''; say.textContent = 'Yes: alpha (α), the –OH on carbon 1 was below the ring.'; showQuote(['malt', 'link']); end(); }
        else { tries++; btn.disabled = true; say.textContent = 'Not quite. Check the hint.'; }
      });
    }
  }

  go.hidden = false; go.textContent = 'Start'; hintB.hidden = true; svg.classList.toggle("cc-off", true);
  roundP.textContent = '3 short rounds. Guess how sure you are first, then check yourself.';
  go.onclick = function () { startRound(0); };
})();

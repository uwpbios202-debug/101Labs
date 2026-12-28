// Undo for the metric games' Reset button (Metric Games and Memory Games).
// The board, score, lives and clock are kept in memory until the student does something else in the game.
(function () {
  'use strict';
  var GAMES = ['match', 'words', 'speed', 'memory', 'ladder', 'conversion'];
  var states = { match: matchState, words: wordsState, speed: speedState, memory: memoryState, ladder: ladderState, conversion: conversionState };
  var kept = null;

  function keep(game) {
    var S = states[game], root = document.getElementById(game + 'Game');
    if (!(S.isPlaying || S.score || S.level > 1 || S.moves || S.lives < 3)) return null;
    var copy = {};
    Object.keys(S).forEach(function (k) { copy[k] = Array.isArray(S[k]) ? S[k].slice() : S[k]; });
    return { game: game, state: copy, els: [].map.call(root.querySelectorAll('*'), function (el) {
      return { el: el, cls: el.getAttribute('class'), style: el.getAttribute('style'), disabled: el.disabled, checked: el.checked, value: el.value, kids: [].slice.call(el.childNodes) };
    }) };
  }

  // Start again what was moving or waiting when Reset was tapped
  function resume(game) {
    var S = states[game];
    if (!S.isPlaying) return;
    if (game === 'match') startMatchTimer();
    if (game === 'ladder') startLadderTimer();
    if (game === 'speed') {
      if ('lastFrame' in S) S.lastFrame = null;
      S.timer = setInterval(function () { if (!document.hidden) spawnFallingItem(); }, S.spawnRate);
      requestAnimationFrame(updateSpeedGame);
    }
    // An answered question was waiting for the next one
    if (game === 'words' || game === 'conversion') {
      var now = function () { return game === 'words' ? S.currentQuestion : S.currentProblem; }, q = now();
      var mark = document.getElementById(game + 'Feedback').classList;
      if (mark.contains('correct') || (game === 'words' && mark.contains('incorrect'))) setTimeout(function () {
        if (S.isPlaying && now() === q) (game === 'words' ? generateWordQuestion : generateConversionProblem)();
      }, 2500);
    }
    // Two cards were face up, waiting to be matched or turned back
    if (game === 'memory' && S.flippedCards.length === 2) {
      var pair = S.flippedCards;
      setTimeout(function () {
        if (!S.isPlaying || S.flippedCards !== pair) return;
        var a = S.cards[pair[0]], b = S.cards[pair[1]], match = a.power === b.power && a.type !== b.type;
        pair.forEach(function (i) {
          var card = document.querySelector('#memoryGrid .memory-card[data-index="' + i + '"]');
          if (match) { card.classList.add('matched'); S.cards[i].matched = true; }
          else { card.classList.remove('flipped'); card.textContent = '?'; card.setAttribute('aria-label', 'Card ' + (i + 1) + ', face down'); }
        });
        S.flippedCards = [];
        if (match) { S.matchedPairs++; if (S.matchedPairs === S.cards.length / 2) memoryGameCompleted(); }
      }, 1200);
    }
  }

  function drop() { var b = document.getElementById('gameUndo'); if (b) b.remove(); kept = null; }

  function undo() {
    var k = kept; drop(); if (!k) return;
    Object.assign(states[k.game], k.state);
    k.els.forEach(function (s) {
      s.el.replaceChildren.apply(s.el, s.kids);
      ['class', 'style'].forEach(function (a) {
        var v = a === 'class' ? s.cls : s.style;
        if (v === null) s.el.removeAttribute(a); else s.el.setAttribute(a, v);
      });
      if (s.disabled !== undefined) s.el.disabled = s.disabled;
      if (s.checked !== undefined) s.el.checked = s.checked;
      if (s.el.tagName === 'INPUT' || s.el.tagName === 'SELECT') s.el.value = s.value;
    });
    resume(k.game);
  }

  // Capture phase: this runs before the page's own Reset, so the game is still there to keep
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) { if (e.target.closest && e.target.closest('.game-screen')) drop(); return; }
    if (b.id === 'gameUndo') return undo();
    var game = GAMES.filter(function (g) { return b.id === g + 'ResetBtn'; })[0];
    if (!game) { if (b.closest('.game-screen')) drop(); return; }
    var now = keep(game);
    if (!now) return;   // a second tap on Reset keeps the Undo that is already there
    drop(); kept = now;
    var u = document.createElement('button');
    u.type = 'button'; u.id = 'gameUndo'; u.className = b.className; u.textContent = '↶ Undo reset';
    b.after(u);
  }, true);
})();

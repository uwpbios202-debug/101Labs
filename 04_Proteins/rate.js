/* Lab 4 text pages work like Labs 1-3: something to do beside every line. Pre/Post: "how sure" buttons (as on the Lab 3 sugar pages); In-Lab Steps: tick boxes (as on the Lab 1 Run Sheet). Saved on this device. */
(function () {
  'use strict';
  var KEY = 'lab4.checks.v1', saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var tick = document.body.classList.contains('l4-in');
  Array.prototype.forEach.call(document.querySelectorAll('.cards .card'), function (card) {
    var h = card.querySelector('h2');
    if (!h || /How to use|More for this lab|Textbook pages|Model pieces/.test(h.textContent)) return;
    Array.prototype.forEach.call(card.querySelectorAll('li, p'), function (line) {
      if (line.querySelector('a') || line.closest('li') !== line && line.closest('li')) return;
      var id = location.pathname.split('/').pop() + '|' + line.textContent.trim().slice(0, 60), box = document.createElement('span');
      box.className = 'rate';
      (tick ? ['Done'] : ['Not yet', 'Almost', 'Yes']).forEach(function (label) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', saved[id] === label);
        b.addEventListener('click', function () {
          saved[id] = saved[id] === label ? '' : label;
          try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
          Array.prototype.forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', saved[id] === x.textContent); });
        });
        box.appendChild(b);
      });
      var row = document.createElement('span'), text = document.createElement('span');
      row.className = 'rated';
      while (line.firstChild) text.appendChild(line.firstChild);
      row.appendChild(text);
      row.appendChild(box);
      line.appendChild(row);
    });
  });
})();

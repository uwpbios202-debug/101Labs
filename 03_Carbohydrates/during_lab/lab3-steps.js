/* Lab 3 activity pages (Sunflower stem, Pear): one step on the screen, saved. Raise ?v= in the pages when this changes. */
window.lab3Steps = function (cfg) {
  'use strict';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(cfg.key)) || {}; } catch (e) { saved = {}; }
  saved.n = saved.n || {}; saved.t = saved.t || {};
  function persist() { try { localStorage.setItem(cfg.key, JSON.stringify(saved)); } catch (e) {} }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var api = {
    saved: saved, persist: persist, esc: esc,
    card: function (title, body) { return '<section class="card"><h2 id="nowLead" tabindex="-1">' + title + '</h2>' + body + '</section>'; },
    quote: function (text, page) { return '<p class="quote">' + text + '<small>Lab manual p. ' + page + '</small></p>'; },
    // a sketch step: the manual's words, the drawing pad (step property draw: 'name'), then the labels
    sketch: function (top, rest) { return '<div class="sk"><div>' + top + '</div><div class="sk-pad"></div><div>' + rest + '</div></div>'; },
    box: function (k, label, ph) {
      return '<label class="t" for="n_' + k + '">' + label + '</label><textarea id="n_' + k + '" data-save="' + k + '" placeholder="' + esc(ph) + '">' + esc(saved.n[k] || '') + '</textarea>';
    },
    ticks: function (items) {
      return items.map(function (i) {
        return '<label class="tick"><input type="checkbox" data-tick="' + i[0] + '"' + (saved.t[i[0]] ? ' checked' : '') + '><span>' + i[1] + '</span></label>';
      }).join('');
    }
  };
  var steps = cfg.steps(api);
  var stage = document.getElementById('stage'), back = document.getElementById('back'), next = document.getElementById('next');
  var list = document.getElementById('stepsList');
  var at = Math.max(0, steps.map(function (s) { return s.id; }).indexOf(saved.at));
  var pads = {};   // made once, moved back in when its step is shown again
  function drawOn(k, slot, colors) {
    saved.sk = saved.sk || {};
    if (!pads[k]) {
      var el = document.createElement('div'); slot.appendChild(el);
      var pad = window.SketchPad(el, { colors: colors, onChange: function () { saved.sk[k] = pad.data(); persist(); } });
      pad.load(saved.sk[k]); pads[k] = el; if (window.LabPhoto) window.LabPhoto(el, pad, 'your slide');
    } else slot.appendChild(pads[k]);
    if (SketchPad.beside) SketchPad.beside(slot.closest('.sk'), pads[k]);
  }
  function menu() {
    list.innerHTML = steps.map(function (s, i) {
      return '<button type="button" data-go="' + i + '"' + (i === at ? ' aria-current="step"' : '') + '><b>' + (i + 1) + '</b> ' + esc(s.name) + (s.done && s.done() ? '<i>✓</i>' : '') + '</button>';
    }).join('');
  }
  function show(i, focus) {
    at = Math.min(Math.max(i, 0), steps.length - 1);
    saved.at = steps[at].id; persist();
    var s = steps[at];
    stage.innerHTML = s.html();
    document.body.classList.toggle('wide', !!s.wide);
    document.getElementById('stepName').textContent = s.name;
    document.getElementById('stepNum').textContent = 'Step ' + (at + 1) + ' of ' + steps.length;
    document.getElementById('barFill').style.width = Math.round((at + 1) / steps.length * 100) + '%';
    back.disabled = at === 0;
    next.hidden = at === steps.length - 1;
    menu();
    if (s.draw && window.SketchPad) drawOn(s.draw, stage.querySelector('.sk-pad'), s.colors);
    if (s.after) s.after(stage);
    if (focus) { var h = document.getElementById('nowLead'); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  back.addEventListener('click', function () { show(at - 1, true); });
  next.addEventListener('click', function () { show(at + 1, true); });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]'); if (!b) return;
    document.getElementById('stepsMenu').open = false;
    show(+b.getAttribute('data-go'), true);
  });
  stage.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-save');
    if (k) { saved.n[k] = e.target.value; persist(); menu(); }
  });
  stage.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-tick');
    if (k) { saved.t[k] = e.target.checked; persist(); menu(); }
  });
  stage.addEventListener('click', function (e) {
    var s = steps[at];
    if (s.click) s.click(e, function () { show(at, false); }, menu);
  });
  // a link can open one step: ?step=2
  if (/[?&]step=(\d+)/.test(location.search)) { at = +RegExp.$1 - 1; history.replaceState(null, '', location.pathname); }
  show(at, false);
  // for shared/clear-work.js: what the open step holds
  window.CLEAR = { steps: steps.length, step: function (all) {
    var x = all[cfg.key], s = steps[at]; if (!x) return; x.n = x.n || {}; x.t = x.t || {};
    stage.querySelectorAll('[data-save]').forEach(function (e) { delete x.n[e.getAttribute('data-save')]; });
    stage.querySelectorAll('[data-tick]').forEach(function (e) { delete x.t[e.getAttribute('data-tick')]; });
    if (s.draw && x.sk) delete x.sk[s.draw];
    var own = { explore: 'seen', quiz: 'best', identify: 'pick' }[s.id]; if (own) delete x[own];
  }, all: function (all) { all[cfg.key] = null; } };
};

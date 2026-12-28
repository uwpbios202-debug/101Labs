/* Lab 10 only. One rule on every page (Stephen, 12/27/2026): a color word wears its own color.
 * Purple is white on purple, white is black on white, and so on. "no purple color" is about white, so it is white.
 * HTML text is wrapped in <span class="c10">; a label inside a picture gets a box of the color behind it.
 * Words that are part of a textbook picture file cannot be changed here. */
(function () {
'use strict';
var C = { purple: ['#4b2a86', '#fff'], white: ['#fff', '#000'], yellow: ['#FFD100', '#000'], green: ['#1b6e2a', '#fff'], red: ['#b3141b', '#fff'], pink: ['#f7b6cf', '#000'], blue: ['#0b5c80', '#fff'], brown: ['#6b4423', '#fff'], black: ['#000', '#fff'], orange: ['#f7941d', '#000'], gray: ['#bbb', '#000'], grey: ['#bbb', '#000'] };
// "red blood cells" and "white blood cells" name cells, not a color of this lab
var RE = /\bno purple(?: color)?\b|\b(?:red|white)(?=[ -](?:blood|cells?)\b)|\b(?:purple|white|yellow|green|red|pink|blue|brown|black|orange|gr[ae]y)(?: (?:allele|color)\b)?\b/gi;
function colorOf(m) { var w = m.toLowerCase(); return w.indexOf('no purple') === 0 ? 'white' : w.split(' ')[0]; }
function cell(t, i, m) { return /^(red|white)$/i.test(m) && /^[ -](blood|cells?)\b/i.test(t.slice(i + m.length)); }
function hits(t) { var out = [], x; RE.lastIndex = 0; while ((x = RE.exec(t))) if (!cell(t, x.index, x[0])) out.push({ i: x.index, m: x[0], c: colorOf(x[0]) }); return out; }
var SKIP = 'script,style,textarea,select,option,input,title,.c10,.bios-nav,[contenteditable="true"]';
var css = document.createElement('style');
css.textContent = '.c10{border-radius:5px;padding:0 3px;margin:0 1px;box-shadow:0 0 0 2px #000;-webkit-box-decoration-break:clone;box-decoration-break:clone;white-space:nowrap;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  Object.keys(C).map(function (k) { return '.c10.c-' + k + ',.c10.c-' + k + ' *{background-color:' + C[k][0] + ';color:' + C[k][1] + '!important}'; }).join('');
document.head.appendChild(css);
function words(node) {
  var t = node.nodeValue, h = hits(t); if (!h.length) return;
  var f = document.createDocumentFragment(), at = 0;
  h.forEach(function (x) { f.appendChild(document.createTextNode(t.slice(at, x.i))); var s = document.createElement('span'); s.className = 'c10 c-' + x.c; s.textContent = x.m; f.appendChild(s); at = x.i + x.m.length; });
  f.appendChild(document.createTextNode(t.slice(at)));
  // a button or a flex row lays each piece out apart: keep the sentence in one piece
  var p = node.parentNode, d = getComputedStyle(p).display;
  if (/flex|grid/.test(d)) { var one = document.createElement('span'); one.appendChild(f); p.replaceChild(one, node); } else p.replaceChild(f, node);
}
// a label in a picture
function label(t) {
  var h = hits(t.textContent); if (!h.length) return;
  var names = h.map(function (x) { return x.c; }).filter(function (c, i, a) { return a.indexOf(c) === i; }); if (names.length !== 1) return;   // two colors in one label stay plain
  var b; try { b = t.getBBox(); } catch (e) { return; } if (!b.width) return;   // hidden: tried again at the next look
  var c = C[names[0]], r = t.previousElementSibling, fits = false;
  if (r && r.tagName === 'rect') { var q = r.getBBox(); fits = q.width < b.width * 1.8 + 60 && q.height < b.height * 3 && q.x <= b.x + b.width / 2 && q.x + q.width >= b.x + b.width / 2 && q.y <= b.y + b.height / 2 && q.y + q.height >= b.y + b.height / 2; }
  if (!fits) {
    r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); var px = b.height * .25;
    r.setAttribute('x', b.x - px); r.setAttribute('y', b.y); r.setAttribute('width', b.width + 2 * px); r.setAttribute('height', b.height); r.setAttribute('rx', b.height * .2);
    ['transform', 'class'].forEach(function (a) { if (t.hasAttribute(a)) r.setAttribute(a, t.getAttribute(a)); }); if (t.style.animationDelay) r.style.animationDelay = t.style.animationDelay;
    r.setAttribute('stroke-width', b.height / 14); t.parentNode.insertBefore(r, t);
  }
  r.style.fill = c[0]; r.style.stroke = '#000'; t.style.fill = c[1]; t.style.stroke = 'none'; t.querySelectorAll('tspan').forEach(function (s) { s.style.fill = c[1]; });
  t.setAttribute('data-c10', names[0]);
}
function run() {
  var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), list = [], n;
  while ((n = w.nextNode())) { var p = n.parentElement; if (p && !p.closest(SKIP) && !p.closest('svg') && RE.test((RE.lastIndex = 0, n.nodeValue))) list.push(n); }
  list.forEach(words);
  document.querySelectorAll('svg text:not([data-c10])').forEach(label);
}
var waiting = false;
function soon() { if (waiting) return; waiting = true; requestAnimationFrame(function () { waiting = false; run(); }); }
new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open', 'class'] });
window.addEventListener('load', soon); document.addEventListener('click', function () { setTimeout(soon, 60); });
soon();
window.COLORS10 = { hits: hits };
})();

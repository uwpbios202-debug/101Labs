/* Two kinds of cells, in the words of the lab manual (p. 1-22), and one tap question. Used at the top of the Anabaena and Cheek Cells pages.
 * <section id="cellKind" data-q="question" data-a="Prokaryotic or Eukaryotic" data-yes="..." data-no="..."></section>  Nothing is saved and nothing waits for it. Raise ?v= in both pages when this changes. */
(function () {
'use strict';
var box = document.getElementById('cellKind'), d = box.dataset, css = document.createElement('style');
css.textContent = '#cellKind{padding:0 14px;margin:0 0 8px}#cellKind h2{margin:0 0 6px}#cellKind .kinds{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}#cellKind .kinds>div{border:2px solid #016836;border-radius:8px;padding:6px 12px;background:#fff;color:#000}' +
  '#cellKind h3{margin:0;padding:0;border:0;font-size:1.1rem;color:#016836;background:none}#cellKind ul{margin:2px 0 0;padding-left:20px;line-height:1.4}#cellKind small{display:block;margin:4px 0 0;font-size:.9rem;color:#000}#cellKind .ask{margin:8px 0 6px;font-weight:700;color:#000}' +
  '#cellKind .taps{display:flex;flex-wrap:wrap;gap:8px}#cellKind .taps button{flex:0 1 200px;min-height:48px;margin:0;border:2px solid #016836;border-radius:8px;background:#fff;color:#016836;font:inherit;font-weight:700;cursor:pointer}#cellKind .taps .y{background:#1f7a3d;color:#fff}#cellKind .taps .x{border-style:dashed;border-color:#777;background:#eee;color:#000;text-decoration:line-through}#cellKind [role=status]{margin:0;color:#000}#cellKind [role=status]:not(:empty){margin-top:6px}@media(max-width:600px){#cellKind .taps button{flex:1 1 0}}';
document.head.appendChild(css);
box.innerHTML = '<h2>Two kinds of cells</h2><div class="kinds"><div><h3>Prokaryotic cell</h3><ul><li>“does <b>not have a nucleus</b>”</li><li>“a <b>nucleoid</b> region without a membrane where the DNA is located”</li><li>“lacks other membrane-enclosed organelles”</li><li>Prokaryotes: Bacteria and Archaea</li></ul></div>' +
  '<div><h3>Eukaryotic cell</h3><ul><li>“a <b>true nucleus</b> enclosed by a membranous nuclear envelope”</li><li>“components called <b>organelles</b>, many of which are bounded by membranes”</li></ul></div></div><small>Lab manual p. 1-22</small>' +
  '<p class="ask">' + d.q + '</p><div class="taps"><button type="button">Prokaryotic</button><button type="button">Eukaryotic</button></div><p role="status"></p>';
var b = box.querySelectorAll('.taps button'), say = box.querySelector('[role=status]');
b.forEach(function (x) { x.onclick = function () {
  var yes = x.textContent === d.a; b.forEach(function (y) { y.className = ''; }); x.className = yes ? 'y' : 'x'; say.innerHTML = yes ? '<b>Yes.</b> ' + d.yes : '<b>Not that one.</b> ' + d.no;
}; });
})();

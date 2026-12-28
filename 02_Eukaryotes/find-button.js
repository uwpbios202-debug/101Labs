/* The magnifying glass in the top bar of every Lab 2 page: opens find.html, where a word leads back to the page and step that has it.
 * Load it on a Lab 2 page: <script src="/101Labs/02_Eukaryotes/find-button.js?v=1"></script> */
(function(){
'use strict';
var tries=0;
function add(){
  var nav=document.querySelector('.bios-nav-inner'),acct=nav&&nav.querySelector('.bios-acct');
  if(!nav){if(++tries<100)setTimeout(add,100);return;}
  if(document.getElementById('lab2Find'))return;
  var st=document.createElement('style');
  st.textContent='#lab2Find{flex:none;display:flex;align-items:center;justify-content:center;gap:4px;min-width:44px;min-height:44px;box-sizing:border-box;padding:0 4px;color:#ffd100;font:700 14px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap}'+
    '#lab2Find svg{width:20px;height:20px;flex:none}#lab2Find:hover span{text-decoration:underline}#lab2Find:focus-visible{outline:3px solid #ffd100;outline-offset:-3px}@media (max-width:1400px){#lab2Find span{display:none}}@media print{#lab2Find{display:none}}';
  document.head.appendChild(st);
  var a=document.createElement('a');a.id='lab2Find';a.href='/101Labs/02_Eukaryotes/find.html';a.title='Find something in Lab 2';a.setAttribute('aria-label','Find something in Lab 2');
  a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg><span>Find</span>';
  nav.insertBefore(a,acct);
}
add();
})();

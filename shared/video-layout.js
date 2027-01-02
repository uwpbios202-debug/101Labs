/* Video + question pages. Wide screen: video left, question right. Phone: video stays at the top while the question scrolls. */
(function(){
  var v=document.querySelector('.video-section'), wrap=v&&v.parentElement;
  var q=wrap&&(wrap.querySelector(':scope > .quiz-column')||wrap.querySelector(':scope > .quiz-section, :scope > .question-section'));
  if(!q)return;
  if(q.classList.contains('quiz-section')){
    var col=document.createElement('div');col.className='quiz-column';wrap.insertBefore(col,q);col.appendChild(q);
    var fb=wrap.querySelector(':scope > #feedback-container');if(fb)col.appendChild(fb);
    q=col;
  }
  /* only the video and its buttons stay in the video column; everything else goes below both */
  var after=q.nextSibling;
  [].slice.call(v.children).forEach(function(k){
    if(!k.matches('video, .video-container, #youtube-player, .video-controls, .controls, script'))wrap.insertBefore(k,after);
  });
  wrap.insertBefore(q,v.nextSibling);
  wrap.classList.add('vl');v.classList.add('vl-video');q.classList.add('vl-quiz');
  for(var e=wrap;e&&e!==document.body;e=e.parentElement)if(getComputedStyle(e).overflow==='hidden')e.style.overflow='clip';
  var bg=getComputedStyle(document.body).backgroundColor;
  if(bg&&bg!=='rgba(0, 0, 0, 0)')wrap.style.setProperty('--vbg',bg);
  function top(){var n=document.querySelector('.bios-nav');wrap.style.setProperty('--vtop',(n&&/sticky|fixed/.test(getComputedStyle(n).position)?Math.round(n.getBoundingClientRect().height):0)+'px');}
  top();addEventListener('resize',top);addEventListener('load',top);setTimeout(top,800);
})();

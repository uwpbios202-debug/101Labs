/* The cube formulas, written the way Lab 1 Field Diameter writes the HPD formula. Load cube-show.js first.
 * Used by prelab/cellsize.html (through bench.js, item.mount), during-lab Cell Detective and review.html.
 *   learn(box, {kind:'sa'|'v'|'r', id, v, save, go, done})   watch the three cubes, write after each
 *   meta(box, {... as mount, done({right,sure,note})})        how sure, then from memory
 *   point(box, {done, go})                                    same volume, much more surface
 *   mount(box, {kind, side, boxes, four, given, plain, v, id, save, go, miss, wordMiss, done})
 *     Word formula, typed, Check formula. Only then Transfer numbers, Calculate, Check answer (as fdCheckWord, fdWordLock)
 * Kept in v, all strings: [id] the answer, _p _q _r the words, _b words right (or formula built), _x _y _z the numbers, _n times right from memory.
 * One letter after _ so that Clear this step finds them. go = class of the main buttons. */
(function(){
'use strict';
var L='length',W='width',H='height',N='number of sides',SA='surface area',V='volume',B='number of boxes';
// the three cubes of Figure 6.7, as the student writes them after watching
var CUBES=[{name:'Small cube',side:1,boxes:1},{name:'Big cube',side:5,boxes:1},{name:'Big cube, cut up',side:1,boxes:125}];
var F={
 sa:{name:'Surface area',want:[L,W,N],opts:[H,L,N,W],unit:'cm²',
  words:'Surface area = length × width × number of sides',
  try1:'Length × width gives the area of one side. What do you multiply by to get all the sides?'},
 v:{name:'Volume',want:[L,W,H],opts:[N,H,L,W],unit:'cm³',
  words:'Volume = length × width × height',
  try1:'Volume is the space inside. You need three directions: how long, how wide, and…'},
 r:{name:'Ratio',want:[SA,V],opts:[V,SA],unit:': 1',frac:1,
  words:'Ratio = surface area ÷ volume, to 1',
  try1:'The manual says to divide by the volume number. So where does the volume go?'}
};
function num(t){t=String(t==null?'':t).trim().replace(',','.');return /^(\d+\.?\d*|\.\d+)$/.test(t)?parseFloat(t):NaN;}
// which quantity did the student write? Short forms count too, as in HPD: L, W, H, SA, V, #
function word(t){t=String(t||'').toLowerCase().replace(/\./g,'').trim();
 return !t?'':/\d/.test(t)?'digit':/surface|area|^sa$/.test(t)?SA:/^vol|^v$/.test(t)?V:/^l$|len|long/.test(t)?L:/^w$|wid/.test(t)?W:/^h$|hei|high|tall/.test(t)?H:/side|face/.test(t)?N:/box|cube/.test(t)?B:/number|how many|#|^no$|^n$/.test(t)?N:'other';}
// a × b = b × a. Any two directions give one side: the textbook writes height × width
function fits(kind,g){
 var d=g.filter(function(x,i){return (x===L||x===W||x===H)&&g.indexOf(x)===i;}).length;
 var boxes=g.length<4||g.indexOf(B)>-1;   // the cut-up cube has a fourth box: number of boxes
 return kind==='r'?g[0]===SA&&g[1]===V:kind==='v'?d===3&&boxes:d===2&&g.indexOf(N)>-1&&boxes;}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
// the button to tap next pulses (shared/nudge.css, loaded by cube-show.js)
function pulse(x,yes){if(x)x.classList.toggle('nudge',!!yes);}
function style(){
 if(document.getElementById('cfStyle'))return;
 var s=document.createElement('style');s.id='cfStyle';
 s.textContent='.cf p{margin:0 0 6px}.cf-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 0 6px;font-weight:700}'+
 '.cf-line select,.cf-line input{box-sizing:border-box;min-height:44px;margin:0;padding:4px 8px;border:2px solid #5d7f66;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:700}'+
 '.cf-line input{width:6.2em;text-align:center}.cf-line input.wd{width:8.5em;font-size:.9em;padding:4px 2px}.cf-line input:disabled{border-style:dashed;background:#f4f7f9;color:#000;-webkit-text-fill-color:#000;opacity:1}.cf-line button:disabled{opacity:.65}.cf-hd{flex:0 0 100%}.cf-line input::placeholder{color:#3c4a40;font-weight:400;font-size:.85em}'+
 '.cf .cf-line button[data-cf=hint],.cs .cs-write .cf-line button[data-cf=hint]:not(.go){width:auto;min-height:44px;margin:0;padding:6px 14px;border:2px solid #000;border-radius:9px;background:#fff;color:#000;font:inherit;font-weight:700;cursor:pointer}'+
 '.cf-fr{display:inline-flex;flex-direction:column;align-items:center;gap:4px}.cf-fr>span:first-child{padding-bottom:4px;border-bottom:3px solid currentColor}'+
 '.cf-g{display:inline-flex;align-items:center;gap:8px}.cf-say{padding:6px 10px;border-radius:8px;background:#fff3d6;color:#000;border-left:4px solid #b36b00}.cf-say:empty{display:none}.cf-f{font-weight:700}.cf .cf-head{font-size:1.3em;font-weight:800}.cf-two{border-collapse:collapse;margin:0 0 10px}.cf-two th,.cf-two td{padding:4px 10px;border:1px solid #9aa89d;text-align:left}.cf-two mark{background:#FFD100;color:#000;padding:0 4px;font-weight:800}';
 document.head.appendChild(s);}
// the moving cube under the question, so what is typed or chosen stays
function showMe(box,o){
 var b=box.querySelector('[data-cf=show]'),d=box.querySelector('.cf-show');if(!b)return;
 function shut(){d.innerHTML='';b.focus({preventScroll:true});}
 b.onclick=function(){if(d.firstChild)return shut();CubeShow.mount(d,{only:o.kind,words:o.words,focus:true,doneText:'Close',done:shut});d.scrollIntoView({block:'nearest'});};}
var SHOW=function(t){return window.CubeShow?'<button type="button" class="plain" data-cf="show">'+t+'</button>':'';};
function line(f,parts){return f.frac?'<span class="cf-fr"><span>'+parts[0]+'</span><span>'+parts[1]+'</span></span>':parts.map(function(p,i){return '<span class="cf-g">'+(i?'× ':'')+p+'</span>';}).join('');}
// one formula. Watch the three cubes and write after each (Stephen, 12/28: write twice, then Review brings it back):
//   cube 1 words and numbers, cube 2 the formula stays and only numbers, cube 3 from memory with "how sure are you?"
// Any cube, any part, in any order (Stephen, 12/31). All three cubes written = done.
// Kept in v: _w cubes done in a row from the first, _c cubes done out of order ("2" = the third), _m the boxes being filled, for each cube and task, _s how the from-memory writing went, _d the day it was learned
function learn(box,o){
 style();
 var f=F[o.kind],v=o.v||{},id=o.id,main=o.go||'';
 function save(){if(o.save)o.save();}
 function did(){return [0,1,2].filter(function(i){return i<(+v[id+'_w']||0)||String(v[id+'_c']||'').indexOf(i)>-1;});}
 function write(cube,host,passed,task){
  var c=CUBES[cube],all={},slot=cube+task,w,given=task==='numbers',area=6*c.side*c.side*c.boxes,vol=c.side*c.side*c.side*c.boxes;
  try{all=JSON.parse(v[id+'_m'])||{};}catch(e){all={};}
  // saved before 12/31: one set of boxes, for the first cube not done
  if(Object.keys(all).some(function(k){return !/^[012](words|numbers)$/.test(k);})){var old=all,n=Math.min(+v[id+'_w']||0,2);all={};all[n+(n===1?'numbers':'words')]=old;}
  w=all[slot]=all[slot]||{};
  var line=f.name+' = '+(o.kind==='r'?area+' \u00f7 '+vol+' = '+Math.round(area/vol*100)/100+' : 1':(o.kind==='sa'?[c.side,c.side,6]:[c.side,c.side,c.side]).concat(c.boxes).join(' \u00d7 ')+' = '+(o.kind==='sa'?area:vol));
  var opt={kind:o.kind,side:c.side,boxes:c.boxes,four:true,plain:true,noShow:true,v:w,id:'cw'+id,go:main,focus:true,
   intro:'<b>'+(given?'Plug in':cube===2?'From memory':'Your turn')+'. '+c.name+':</b> '+(o.kind==='r'?'surface area '+area+', volume '+vol+'.':c.boxes>1?c.boxes+' boxes, each side is '+c.side+'.':'1 box, each side is '+c.side+'.'),
   save:function(){v[id+'_m']=JSON.stringify(all);save();}};
  function next(extra){
   var counts=!given||cube===1,d,n=0;delete all[slot];
   if(Object.keys(all).length)v[id+'_m']=JSON.stringify(all);else delete v[id+'_m'];
   if(counts){d=did().concat(cube);while(d.indexOf(n)>-1)n++;v[id+'_w']=String(n);
    d=[0,1,2].filter(function(i){return i>n&&d.indexOf(i)>-1;}).join('');if(d)v[id+'_c']=d;else delete v[id+'_c'];}
   save();passed((extra?extra+' ':'')+line,counts);}
  if(cube===2&&!given){opt.done=function(r){if(!v[id+'_s'])v[id+'_s']=(r.sure||'')+(r.right?' right':' miss');next(r.note);};meta(host,opt);}
  else{opt.given=given;opt.done=function(){next('');};mount(host,opt);}}
 function finish(){var d=new Date();if(!v[id+'_d'])v[id+'_d']=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);save();o.done();}
 box.innerHTML='<div class="cf"><p><b>Watch, then write.</b></p><div class="cf-show"></div></div>';
 CubeShow.mount(box.querySelector('.cf-show'),{only:o.kind,words:true,doneText:'Done',written:did(),write:write,done:finish});}
// from memory: how sure, write, check, then the rating beside the result and, after a miss, what was missed
function meta(host,o){
 style();
 var v=o.v,done=o.done,SURE=['Sure','Think so','Not yet'];
 if(v.sure){v.peek='1';return go();}   // came back after watching again: that was a look
 host.innerHTML='<div class="cf"><p>'+(o.intro||'')+'</p><p><b>How sure are you that you can write the formula from memory?</b></p><div class="cf-line">'+SURE.map(function(t){return '<button type="button" class="'+(o.go||'')+' nudge" data-sure="'+t+'">'+t+'</button>';}).join('')+'</div></div>';
 [].forEach.call(host.querySelectorAll('[data-sure]'),function(b){b.onclick=function(){v.sure=b.getAttribute('data-sure');if(o.save)o.save();go();};});
 function go(){
  var opt={},k;for(k in o)opt[k]=o[k];
  opt.hint=function(){v.peek='1';if(o.save)o.save();};
  opt.miss=opt.wordMiss=function(){v.miss='1';if(o.save)o.save();};
  opt.done=function(){
   var right=!v.miss&&!v.peek,sure=v.sure,note='You said \u201c'+sure+'\u201d. '+(right?'Right the first time.':v.miss?'It took another try.':'You looked once more.');
   function end(){done({right:right,sure:sure,note:note});}
   if(right)return end();
   var miss=o.kind==='r'?['Which one goes on top','The divide sign','A number']:['A side (length, width, height)','Number of sides','Number of boxes','A number'].filter(function(x){return o.kind==='sa'||x!=='Number of sides';});
   host.innerHTML='<div class="cf"><p>'+note+'</p><p><b>What did you miss?</b> Tap it and say it out loud.</p><div class="cf-line">'+miss.map(function(x){return '<button type="button" class="'+(o.go||'')+' nudge" data-missed>'+x+'</button>';}).join('')+'</div></div>';
   [].forEach.call(host.querySelectorAll('[data-missed]'),function(b){b.onclick=end;});};
  mount(host,opt);}}
// the point of the three cubes, after the third formula
function point(box,o){
 style();
 var v=o.v||{},id=o.id,main=o.go||'',A=['The cell holds more inside','More membrane to take in food and get rid of waste','The cell needs less food'];
 function row(n,a,b){return '<tr><th>'+n+'</th><td>'+a+'</td><td>'+b+'</td></tr>';}
 box.innerHTML='<div class="cf"><p class="cf-head">Same volume, much more surface.</p><table class="cf-two"><tr><th></th><th>1 big cube</th><th>Cut into 125</th></tr>'+row('Surface area','150','<mark>750</mark>')+row('Volume','125','125')+row('Ratio','1.2 : 1','<mark>6 : 1</mark>')+'</table>'+
  '<p><b>Why does that help a cell?</b></p><div class="cf-line">'+A.map(function(t,i){return '<button type="button" class="'+main+' nudge" data-why="'+i+'">'+t+'</button>';}).join('')+'</div><p class="cf-say" role="status"></p></div>';
 [].forEach.call(box.querySelectorAll('[data-why]'),function(b){b.onclick=function(){
  if(b.getAttribute('data-why')!=='1'){box.querySelector('.cf-say').textContent='Not yet. Look at which number grew. Where is that surface on a cell?';return;}
  o.done();};});}
// one calculation: the word formula first. The number boxes open when it is right
function mount(box,o){
 style();
 var f=F[o.kind],v=o.v,s=o.side,id=o.id,main=o.go||'',many=o.boxes||1,area=6*s*s*many,vol=s*s*s*many,extra=(many>1||o.four)&&!f.frac;
 var K=(extra?f.want.concat(B):f.want).map(function(w,i){return i;}),formula=f.words+(extra?' \u00d7 '+B:''),unit=o.plain?(f.frac?f.unit:''):f.unit;
 var answer=o.kind==='sa'?area:o.kind==='v'?vol:area/vol,misses=0,tries=0;
 // given: the words are already there, only the numbers are asked for
 if(o.given){(extra?f.want.concat(B):f.want).forEach(function(w,i){v[id+'_'+'pqrs'[i]]=w;});v[id+'_b']='1';}
 function save(){if(o.save)o.save();}
 function q(x){return box.querySelector(x);}
 function all(x){return [].slice.call(box.querySelectorAll(x));}
 function wk(i){return id+'_'+'pqrs'[i];}
 function nk(i){return id+'_'+'xyzt'[i];}
 box.innerHTML='<div class="cf">'+(o.intro?'<p>'+o.intro+'</p>':'')+'<p>'+(o.given?'The words are there. Transfer your numbers.':'Write the word formula first. Then transfer your numbers.')+'</p>'+
  '<div class="cf-line"><span class="cf-hd">Word formula: '+f.name.toLowerCase()+' =</span>'+
  line(f,K.map(function(i){return '<input type="text" class="wd" autocomplete="off" autocapitalize="off" data-w="'+i+'"'+(o.given?' readonly':'')+' aria-label="Word formula, '+(f.frac?(i?'bottom':'top'):'part '+(i+1))+'" placeholder="write in words" value="'+esc(v[wk(i)])+'">';}))+
  '<button type="button" class="'+main+'" data-cf="formula"'+(o.given?' style="display:none"':'')+'>Check formula</button>'+(o.given?'':'<button type="button" data-cf="hint">Hint</button>')+'</div><p class="cf-say" data-say="w" role="status"></p>'+
  '<div class="cf-line"><span class="cf-hd">Transfer numbers:</span>'+
  line(f,K.map(function(i){return '<input type="text" inputmode="decimal" autocomplete="off" class="wd" data-n="'+i+'" value="'+esc(v[nk(i)])+'">';}))+
  '<button type="button" class="'+main+'" data-cf="calc">= Calculate</button><span class="cf-g"><input type="text" inputmode="decimal" autocomplete="off" id="b_'+id+'" aria-label="'+f.name+': your answer" placeholder="?" value="'+esc(v[id])+'"> <span>'+unit+'</span></span>'+
  '<button type="button" class="'+main+'" data-cf="check">Check answer</button>'+(o.plain||o.noShow?'':SHOW('See an example'))+'</div><p class="cf-say" data-say="n" role="status"></p><div class="cf-show"></div></div>';
 showMe(box,{kind:o.kind});
 var ws=all('[data-w]'),ins=all('[data-n]'),ans=q('#b_'+id);
 function got(){return ws.map(function(x){return word(x.value);});}
 function say(k,t){q('[data-say='+k+']').textContent=t;}
 // pulse the one button that is needed now
 function next(){
  var open=!q('[data-cf=calc]').disabled,full=function(a){return a.every(function(x){return x.value.trim();});};
  pulse(q('[data-cf=formula]'),!open&&full(ws));
  pulse(q('[data-cf=calc]'),open&&full(ins)&&!ans.value.trim());
  pulse(q('[data-cf=check]'),open&&full(ins)&&!!ans.value.trim());}
 function lock(){
  var open=v[id+'_b']==='1'&&fits(o.kind,got());
  ins.forEach(function(x,i){x.disabled=!open;x.setAttribute('aria-label','Number for '+(open?ws[i].value.trim():'part '+(i+1)));});
  ans.disabled=!open;q('[data-cf=calc]').disabled=!open;q('[data-cf=check]').disabled=!open;next();return open;}
 function words(){
  var g=got();
  if(g.some(function(x){return !x;}))return say('w','Write a word in every box.');
  if(g.indexOf('digit')>-1)return say('w','Words first, not numbers. The numbers go in the next row.');
  if(!fits(o.kind,g)){if(o.wordMiss)o.wordMiss();delete v[id+'_b'];save();lock();return say('w',tries++?'Not yet. Write this: '+formula+'.':extra&&g.indexOf(B)<0?'Not yet. There is more than one box. What else do you multiply by?':'Not yet. '+f.try1);}
  v[id+'_b']='1';save();lock();say('w','✓ Yes. Now transfer your numbers into the same places.');ins[0].focus({preventScroll:true});}
 // the number that belongs under each word
 function want(){return got().map(function(x){return x===N?6:x===B?many:x===SA?area:x===V?vol:s;});}
 function typed(){return ins.map(function(x){return num(x.value);});}
 // works like a calculator on what is typed, right or wrong. Check answer finds the mistakes
 function calc(){
  var a=typed();if(a.some(isNaN)||(f.frac&&!a[1]))return say('n','Put a number in every box first.');
  ans.value=v[id]=String(Math.round((f.frac?a[0]/a[1]:a.reduce(function(x,y){return x*y;}))*1000)/1000);save();say('n','');next();q('[data-cf=check]').focus({preventScroll:true});}
 function check(){
  var a=typed(),w=want(),g=got(),n=num(ans.value),i;
  if(a.some(isNaN))return say('n','Put a number in every box first.');
  for(i=0;i<a.length;i++)if(a[i]!==w[i]){misses++;if(o.miss)o.miss();
   return say('n',g[i]===N?'Check the number of sides. A cube has 4 around, 1 on top and 1 on the bottom.':f.frac?'Check the '+g[i]+'. Use the number you found for this cube.':g[i]===B?'Check the number of boxes. The big cube was cut into '+many+'.':'Check the '+g[i]+'. Each side of this cube is '+s+(o.plain?'.':' cm.'));}
  if(isNaN(n))return say('n','Your numbers are in the right places. Now tap Calculate.');
  if(Math.abs(n-answer)>.006){misses++;if(o.miss)o.miss();return say('n','Not yet. '+(f.frac?area+' ÷ '+vol+' = ?':w.length>3?w.join(' × ')+' = ?':w[0]+' × '+w[1]+' = '+w[0]*w[1]+'. Now multiply by '+w[2]+'.'));}
  o.done(misses);}
  // Hint, for the student who did not write it down (Stephen, 12/29): first a clue, then the formula to type in. It counts as a look
 var hints=0,hb=q('[data-cf=hint]');
 if(hb)hb.onclick=function(){
  if(o.hint)o.hint();
  say('w',hints++?'Here it is: '+formula+'. Say it out loud, then write it.':f.try1+(extra?' Last: how many boxes are there?':''));
  if(hints>1)hb.disabled=true;ws[0].focus({preventScroll:true});};
 ws.forEach(function(x,i){x.oninput=function(){v[wk(i)]=x.value;delete v[id+'_b'];save();lock();say('w','');};});
 ins.forEach(function(x,i){x.oninput=function(){v[nk(i)]=x.value;save();next();};});
 ans.oninput=function(){v[id]=ans.value;save();next();};
 q('[data-cf=formula]').onclick=words;q('[data-cf=calc]').onclick=calc;q('[data-cf=check]').onclick=check;
 function enter(x,fn){x.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();fn();}};}
 ws.forEach(function(x){enter(x,words);});ins.forEach(function(x){enter(x,calc);});enter(ans,check);
 lock();if(o.focus)(ins[0].disabled?ws:ins)[0].focus({preventScroll:true});}
window.CubeFormula={learn:learn,mount:mount,meta:meta,point:point};
})();

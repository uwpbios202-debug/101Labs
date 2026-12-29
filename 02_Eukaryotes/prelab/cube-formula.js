/* The cube formulas, taught the way Lab 1 Field Diameter teaches the HPD formula. Load cube-show.js first.
 * Used by prelab/cellsize.html (through bench.js, item.mount) and during-lab Cell Detective.
 *   CubeFormula.learn(box, {kind:'sa'|'v'|'r', id, v, save, go, done})
 *     1 watch each of three cubes and, after each, write the formula and its numbers (mount), 2 build it, 3 write it from memory on paper, right 2 times in a row (as fdWm)
 *   CubeFormula.mount(box, {kind, side, v, id, save, go, miss, done})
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
 '.cf-fr{display:inline-flex;flex-direction:column;align-items:center;gap:4px}.cf-fr>span:first-child{padding-bottom:4px;border-bottom:3px solid currentColor}'+
 '.cf-g{display:inline-flex;align-items:center;gap:8px}.cf-say{padding:6px 10px;border-radius:8px;background:#fff3d6;color:#000;border-left:4px solid #b36b00}.cf-say:empty{display:none}.cf-f{font-weight:700}';
 document.head.appendChild(s);}
// the moving cube under the question, so what is typed or chosen stays
function showMe(box,o){
 var b=box.querySelector('[data-cf=show]'),d=box.querySelector('.cf-show');if(!b)return;
 function shut(){d.innerHTML='';b.focus({preventScroll:true});}
 b.onclick=function(){if(d.firstChild)return shut();CubeShow.mount(d,{only:o.kind,words:o.words,focus:true,doneText:'Close',done:shut});d.scrollIntoView({block:'nearest'});};}
var SHOW=function(t){return window.CubeShow?'<button type="button" class="plain" data-cf="show">'+t+'</button>':'';};
function line(f,parts){return f.frac?'<span class="cf-fr"><span>'+parts[0]+'</span><span>'+parts[1]+'</span></span>':parts.map(function(p,i){return '<span class="cf-g">'+(i?'× ':'')+p+'</span>';}).join('');}
// one formula, in words only: watch it, build it, write it from memory
function learn(box,o){
 style();
 var f=F[o.kind],v=o.v||{},id=o.id,main=o.go||'',tries=0;
 function q(x){return box.querySelector(x);}
 // after watching each cube: words, numbers, Calculate, Check answer. Kept in v: _w cubes written, _m the boxes being filled
 function write(cube,host,passed){
  var c=CUBES[cube],w={},area=6*c.side*c.side*c.boxes,vol=c.side*c.side*c.side*c.boxes;
  try{w=JSON.parse(v[id+'_m'])||{};}catch(e){w={};}
  mount(host,{kind:o.kind,side:c.side,boxes:c.boxes,plain:true,v:w,id:'cw'+id,go:main,focus:true,
   intro:'<b>Your turn. '+c.name+':</b> '+(o.kind==='r'?'surface area '+area+', volume '+vol+'.':c.boxes>1?c.boxes+' boxes, each side is '+c.side+'.':'each side is '+c.side+'.'),
   save:function(){v[id+'_m']=JSON.stringify(w);if(o.save)o.save();},
   done:function(){delete v[id+'_m'];v[id+'_w']=String(cube+1);if(o.save)o.save();
    passed(f.name+' = '+(o.kind==='r'?area+' \u00f7 '+vol+' = '+Math.round(area/vol*100)/100+' : 1':(o.kind==='sa'?[c.side,c.side,6]:[c.side,c.side,c.side]).concat(c.boxes>1?[c.boxes]:[]).join(' \u00d7 ')+' = '+(o.kind==='sa'?area:vol)));}});}
 function watch(){
  box.innerHTML='<div class="cf"><p><b>1. Watch.</b> See where the formula comes from.</p><div class="cf-show"></div></div>';
  CubeShow.mount(q('.cf-show'),{only:o.kind,words:true,doneText:'Next: build it',written:+v[id+'_w']||0,write:write,done:function(){build(true);}});}
 function build(focus){
  box.innerHTML='<div class="cf"><p><b>2. Build the formula.</b></p><div class="cf-line"><span>'+f.name+' =</span>'+
   line(f,f.want.map(function(w,i){return '<select data-p="'+i+'" aria-label="'+f.name+' formula, '+(f.frac?(i?'bottom':'top'):'part '+(i+1))+'"><option value="">?</option>'+f.opts.map(function(x){return '<option>'+x+'</option>';}).join('')+'</select>';}))+
   '<button type="button" class="'+main+'" data-cf="formula">Check formula</button>'+SHOW('Watch again')+'</div><p class="cf-say" role="status"></p><div class="cf-show"></div></div>';
  showMe(box,{kind:o.kind,words:true});
  var sel=[].slice.call(box.querySelectorAll('select'));
  sel.forEach(function(x){x.onchange=function(){pulse(q('[data-cf=formula]'),sel.every(function(y){return y.value;}));};});
  function say(t){q('.cf-say').textContent=t;}
  q('[data-cf=formula]').onclick=function(){
   var got=[].map.call(box.querySelectorAll('select'),function(x){return x.value;});
   if(got.some(function(x){return !x;}))return say('Choose a word for every “?”.');
   var right=fits(o.kind,got);pulse(q('[data-cf=formula]'),false);
   if(right){v[id+'_b']='1';if(o.save)o.save();recall();return;}
   say(tries++?'Try again: '+f.words+'.':'Not yet. '+f.try1);};
  if(focus)q('select').focus({preventScroll:true});}
 function recall(){
  box.innerHTML='<div class="cf"><div data-m></div></div>';
  memory(q('[data-m]'),{kind:o.kind,go:main,done:o.done,v:v,id:id,save:o.save});}
 if(v[id+'_b'])recall();else if(window.CubeShow)watch();else build();}
// one calculation: the word formula first. The number boxes open when it is right
function mount(box,o){
 style();
 var f=F[o.kind],v=o.v,s=o.side,id=o.id,main=o.go||'',many=o.boxes||1,area=6*s*s*many,vol=s*s*s*many,extra=many>1&&!f.frac;
 var K=(extra?f.want.concat(B):f.want).map(function(w,i){return i;}),formula=f.words+(extra?' \u00d7 '+B:''),unit=o.plain?(f.frac?f.unit:''):f.unit;
 var answer=o.kind==='sa'?area:o.kind==='v'?vol:area/vol,misses=0,tries=0;
 function save(){if(o.save)o.save();}
 function q(x){return box.querySelector(x);}
 function all(x){return [].slice.call(box.querySelectorAll(x));}
 function wk(i){return id+'_'+'pqrs'[i];}
 function nk(i){return id+'_'+'xyzt'[i];}
 box.innerHTML='<div class="cf">'+(o.intro?'<p>'+o.intro+'</p>':'')+'<p>Write the word formula first. Then transfer your numbers.</p>'+
  '<div class="cf-line"><span class="cf-hd">Word formula: '+f.name.toLowerCase()+' =</span>'+
  line(f,K.map(function(i){return '<input type="text" class="wd" autocomplete="off" autocapitalize="off" data-w="'+i+'" aria-label="Word formula, '+(f.frac?(i?'bottom':'top'):'part '+(i+1))+'" placeholder="write in words" value="'+esc(v[wk(i)])+'">';}))+
  '<button type="button" class="'+main+'" data-cf="formula">Check formula</button></div><p class="cf-say" data-say="w" role="status"></p>'+
  '<div class="cf-line"><span class="cf-hd">Transfer numbers:</span>'+
  line(f,K.map(function(i){return '<input type="text" inputmode="decimal" autocomplete="off" class="wd" data-n="'+i+'" value="'+esc(v[nk(i)])+'">';}))+
  '<button type="button" class="'+main+'" data-cf="calc">= Calculate</button><span class="cf-g"><input type="text" inputmode="decimal" autocomplete="off" id="b_'+id+'" aria-label="'+f.name+': your answer" placeholder="?" value="'+esc(v[id])+'"> <span>'+unit+'</span></span>'+
  '<button type="button" class="'+main+'" data-cf="check">Check answer</button>'+(o.plain?'':SHOW('See an example'))+'</div><p class="cf-say" data-say="n" role="status"></p><div class="cf-show"></div></div>';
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
  ins.forEach(function(x,i){x.disabled=!open;x.placeholder=open?ws[i].value.trim():'';x.setAttribute('aria-label','Number for '+(open?ws[i].value.trim():'part '+(i+1)));});
  ans.disabled=!open;q('[data-cf=calc]').disabled=!open;q('[data-cf=check]').disabled=!open;next();return open;}
 function words(){
  var g=got();
  if(g.some(function(x){return !x;}))return say('w','Write a word in every box.');
  if(g.indexOf('digit')>-1)return say('w','Words first, not numbers. The numbers go in the next row.');
  if(!fits(o.kind,g)){delete v[id+'_b'];save();lock();return say('w',tries++?'Not yet. Write this: '+formula+'.':extra&&g.indexOf(B)<0?'Not yet. There is more than one box. What else do you multiply by?':'Not yet. '+f.try1);}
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
 ws.forEach(function(x,i){x.oninput=function(){v[wk(i)]=x.value;delete v[id+'_b'];save();lock();say('w','');};});
 ins.forEach(function(x,i){x.oninput=function(){v[nk(i)]=x.value;save();next();};});
 ans.oninput=function(){v[id]=ans.value;save();next();};
 q('[data-cf=formula]').onclick=words;q('[data-cf=calc]').onclick=calc;q('[data-cf=check]').onclick=check;
 function enter(x,fn){x.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();fn();}};}
 ws.forEach(function(x){enter(x,words);});ins.forEach(function(x){enter(x,calc);});enter(ans,check);
 lock();if(o.focus)(ins[0].disabled?ws:ins)[0].focus({preventScroll:true});}
// on paper, not looking, then compare: right 2 times in a row, as in Field Diameter
function memory(box,o){
 var f=F[o.kind],v=o.v||{},key=o.id+'_n',main=o.go||'',n=+v[key]||0,all='<p class="cf-f">'+f.words+'</p>';
 function set(x){n=x;v[key]=String(x);if(o.save)o.save();}
 function show(phase,note){
  var P={look:[note||(n?'Right! Now one more time. That is what makes it stick.':'Look at the formula. Say it out loud.'),all,[['Hide it. I will write it','write']]],
   write:['Write the '+f.name.toLowerCase()+' formula on paper. Do not look back.','',[['Show it. I will compare','check']]],
   check:['Compare every word. Did you write it right?',all,[['✓ Yes','yes'],['Not yet','no']]]}[phase];
  box.innerHTML='<div class="cf"><p><b>3. Write it from memory.</b> <b style="white-space:nowrap">'+n+' of 2 right</b></p><p>'+P[0]+'</p>'+P[1]+'<div class="cf-line">'+P[2].map(function(b,i){return '<button type="button" class="'+(i?'plain':main)+'" data-cf="'+b[1]+'">'+b[0]+'</button>';}).join('')+(phase==='check'?'':'<button type="button" class="plain" data-cf="skip">Skip for now</button>')+'</div></div>';
  box.querySelectorAll('[data-cf]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-cf');
   if(k==='skip')o.done();else if(k==='yes'){set(n+1);if(n>=2)o.done();else show('look');}
   else if(k==='no'){set(0);show('look','Good, you found it. Fix it on your paper. Look at the formula and say it out loud.');}else show(k);};});
  box.querySelectorAll('[data-cf]:not([data-cf=skip])').forEach(function(b){pulse(b,true);});
  box.querySelector('button').focus({preventScroll:true});}
 if(n>=2)n=0;   // opened again: practice from the start
 show('look');}
window.CubeFormula={learn:learn,mount:mount};
})();

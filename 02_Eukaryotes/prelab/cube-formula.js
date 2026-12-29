/* The cube formulas, taught the way Lab 1 Field Diameter teaches the HPD formula:
 * first the formula in words, with no numbers. Then plug in the values, Calculate, Check answer.
 * Used by prelab/cellsize.html (through bench.js, item.mount) and during-lab Cell Detective. Load cube-show.js first.
 *   CubeFormula.learn(box, {kind:'sa'|'v'|'r', id, v, save, go, done})   1 watch, 2 build it, 3 write it from memory
 *   CubeFormula.memory(box, {go, done, kind})   write the three formulas (or one) on paper, then compare
 *   CubeFormula.mount(box, {kind, side, v, id, save, go, miss, done})   plug in the values
 *     v[id] = the answer, _x _y _z = the numbers typed in, v[learn id+'_b'] = formula built. All strings; one letter after _ so that Clear this step finds them. go = class of the main buttons. */
(function(){
'use strict';
var L='length',W='width',H='height',N='number of sides',SA='surface area',V='volume';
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
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function style(){
 if(document.getElementById('cfStyle'))return;
 var s=document.createElement('style');s.id='cfStyle';
 s.textContent='.cf p{margin:0 0 6px}.cf-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 0 6px;font-weight:700}'+
 '.cf-line select,.cf-line input{box-sizing:border-box;min-height:44px;margin:0;padding:4px 8px;border:2px solid #5d7f66;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:700}'+
 '.cf-line input{width:6.2em;text-align:center}.cf-line input.sm{width:5em}.cf-line input::placeholder{color:#3c4a40;font-weight:400;font-size:.85em}'+
 '.cf-fr{display:inline-flex;flex-direction:column;align-items:center;gap:4px}.cf-fr>span:first-child{padding-bottom:4px;border-bottom:3px solid currentColor}.cf-fr input.sm{width:8em}'+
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
 function watch(){
  box.innerHTML='<div class="cf"><p><b>1. Watch.</b> See where the formula comes from.</p><div class="cf-show"></div></div>';
  CubeShow.mount(q('.cf-show'),{only:o.kind,words:true,doneText:'Next: build it',done:function(){build(true);}});}
 function build(focus){
  box.innerHTML='<div class="cf"><p><b>2. Build the formula.</b></p><div class="cf-line"><span>'+f.name+' =</span>'+
   line(f,f.want.map(function(w,i){return '<select data-p="'+i+'" aria-label="'+f.name+' formula, '+(f.frac?(i?'bottom':'top'):'part '+(i+1))+'"><option value="">?</option>'+f.opts.map(function(x){return '<option>'+x+'</option>';}).join('')+'</select>';}))+
   '<button type="button" class="'+main+'" data-cf="formula">Check formula</button>'+SHOW('Watch again')+'</div><p class="cf-say" role="status"></p><div class="cf-show"></div></div>';
  showMe(box,{kind:o.kind,words:true});
  function say(t){q('.cf-say').textContent=t;}
  q('[data-cf=formula]').onclick=function(){
   var got=[].map.call(box.querySelectorAll('select'),function(x){return x.value;});
   if(got.some(function(x){return !x;}))return say('Choose a word for every “?”.');
   var right=f.frac?got.join()===f.want.join():got.slice().sort().join()===f.want.slice().sort().join();   // a × b = b × a
   if(right){v[id+'_b']='1';if(o.save)o.save();write();return;}
   say(tries++?'Try again: '+f.words+'.':'Not yet. '+f.try1);};
  if(focus)q('select').focus({preventScroll:true});}
 function write(){
  box.innerHTML='<div class="cf"><p>✓ <b>Right. 3. Write it from memory.</b></p><div data-m></div></div>';
  memory(q('[data-m]'),{kind:o.kind,go:main,done:o.done});q('button').focus({preventScroll:true});}
 if(v[id+'_b'])write();else if(window.CubeShow)watch();else build();}
function mount(box,o){
 style();
 var f=F[o.kind],v=o.v,s=o.side,id=o.id,main=o.go||'',area=6*s*s,vol=s*s*s;
 var want=o.kind==='sa'?[s,s,6]:o.kind==='v'?[s,s,s]:[area,vol],answer=o.kind==='sa'?area:o.kind==='v'?vol:6/s,misses=0;
 function save(){if(o.save)o.save();}
 function q(x){return box.querySelector(x);}
 function say(t){q('.cf-say').textContent=t;}
 function values(focus){
  box.innerHTML='<div class="cf"><p class="cf-f">'+f.words+'</p><p><b>Plug in your values.</b> Then tap Calculate.</p><div class="cf-line"><span>'+f.name+' =</span>'+
   line(f,f.want.map(function(w,i){return '<input type="text" inputmode="decimal" autocomplete="off" class="sm" data-n="'+i+'" aria-label="'+w+'" placeholder="'+(w===N?'sides':w)+'" value="'+esc(v[id+'_'+'xyz'[i]])+'">';}))+
   '<button type="button" class="'+main+'" data-cf="calc">= Calculate</button><span class="cf-g"><input type="text" inputmode="decimal" autocomplete="off" id="b_'+id+'" aria-label="'+f.name+': your answer" placeholder="?" value="'+esc(v[id])+'"> <span>'+f.unit+'</span></span>'+
   '<button type="button" class="'+main+'" data-cf="check">Check answer</button>'+SHOW('See an example')+'</div><p class="cf-say" role="status"></p><div class="cf-show"></div></div>';
  showMe(box,{kind:o.kind});
  var ins=[].slice.call(box.querySelectorAll('[data-n]')),ans=q('#b_'+id);
  function typed(){return ins.map(function(x){return num(x.value);});}
  ins.forEach(function(x,i){x.oninput=function(){v[id+'_'+'xyz'[i]]=x.value;save();};});
  ans.oninput=function(){v[id]=ans.value;save();};
  // works like a calculator on what is typed, right or wrong. Check answer finds the mistakes
  function calc(){
   var a=typed();if(a.some(isNaN)||(f.frac&&!a[1]))return say('Fill in '+f.want.join(', ').replace(/, ([^,]*)$/,' and $1')+' first.');
   ans.value=v[id]=String(Math.round((f.frac?a[0]/a[1]:a[0]*a[1]*a[2])*1000)/1000);save();say('');q('[data-cf=check]').focus({preventScroll:true});}
  function check(){
   var a=typed(),n=num(ans.value),i;
   if(a.some(isNaN))return say('Fill in '+f.want.join(', ').replace(/, ([^,]*)$/,' and $1')+' first.');
   for(i=0;i<a.length;i++)if(a[i]!==want[i]){misses++;if(o.miss)o.miss();
    return say(f.want[i]===N?'Check the number of sides. Count them on the unfolded cube: 4 around, 1 on top, 1 below.':f.frac?'Check the '+f.want[i]+'. Use the number you found for this cube.':'Check the '+f.want[i]+'. Each side of this cube is '+s+' cm.');}
   if(isNaN(n))return say('Your numbers are in the right places. Now tap Calculate.');
   if(Math.abs(n-answer)>.006){misses++;if(o.miss)o.miss();return say('Not yet. '+(f.frac?area+' ÷ '+vol+' = ?':want[0]+' × '+want[1]+' = '+want[0]*want[1]+'. Now multiply by '+want[2]+'.'));}
   o.done(misses);}
  q('[data-cf=calc]').onclick=calc;q('[data-cf=check]').onclick=check;
  ins.concat(ans).forEach(function(x){x.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();(x===ans?check:calc)();}};});
  if(focus)ins[0].focus({preventScroll:true});}
 values(o.focus);}
// on paper, not looking, then compare: the same step as in Field Diameter
function memory(box,o){
 style();var main=o.go||'',one=o.kind,all=one?'<p class="cf-f">'+F[one].words+'</p>':'<ul>'+['sa','v','r'].map(function(k){return '<li class="cf-f">'+F[k].words+'</li>';}).join('')+'</ul>';
 function show(phase,note){
  var P={look:one?['Look at the formula. Say it out loud.',all,[['Hide it. I will write it','write']]]:['Look at the three formulas. Say them out loud.',all,[['Hide them. I will write them','write']]],
   write:one?['Write the '+F[one].name.toLowerCase()+' formula on paper. Do not look back.','',[['Show it. I will compare','check']]]:['Write the three formulas on paper. Do not look back.','',[['Show them. I will compare','check']]],
   check:['Compare every word. Did you write '+(one?'it':'all three')+' right?',all,[['✓ Yes','done'],['Not yet','again']]]}[phase];
  box.innerHTML='<div class="cf"><p>'+(note||'')+P[0]+'</p>'+P[1]+'<div class="cf-line">'+P[2].map(function(b,i){return '<button type="button" class="'+(i?'plain':main)+'" data-cf="'+b[1]+'">'+b[0]+'</button>';}).join('')+(phase==='check'?'':'<button type="button" class="plain" data-cf="done">Skip for now</button>')+'</div></div>';
  box.querySelectorAll('[data-cf]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-cf');if(k==='done')o.done();else if(k==='again')show('look','Good, you found it. Fix it on your paper. ');else show(k);};});
  if(phase!=='look'||note)box.querySelector('button').focus({preventScroll:true});}
 show('look');}
window.CubeFormula={learn:learn,mount:mount,memory:memory};
})();

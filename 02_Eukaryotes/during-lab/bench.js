/* Lab 2 In-Lab bench pages: one action at a time, on top of ../prelab/mastery.js (load that first).
 * Bench.init(cfg) = Mastery.init(cfg) + these step fields:
 *   seq:[...]  a list done in order. Finished lines fold up, the current one is open, the rest are only counted.
 *   help:[...] "Something looks wrong?" [what I see, what to do, manual quote or null]
 *   side       html card beside the step
 * seq items: {id,type,lead,...}
 *   act   quote, why(quote), btn          one thing to do with your hands
 *   timer quote, secs                     starts the stain clock (stays on top of every step)
 *   text  label, ph, hints[], key(html)   write first, then compare with the key
 *   ticks title, list[[id,label]]         what is on the paper sketch; what is missing comes back at the end
 *   num   label, unit, check(v,val) -> '' or a hint, resets[ids]
 *   pick  q, opts, a (index or function), quote, hint
 *   any of these with mount(box,{v,save,done}): the page draws the inside itself (cube-formula.js)
 *   cmp   of(id of the guess)             did the guess match? no wrong answer
 */
(function(){
'use strict';
var esc=Mastery.esc,quote=Mastery.quote,S,A,tick=null,flash={},wantFocus=false;
function el(id){return document.getElementById(id);}
function o(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function val(id){var v=S.v[id];return v===undefined||v===null?'':String(v);}
function num(id){var t=val(id).trim().replace(',','.');return /^\d*\.?\d+$|^\d+\.$/.test(t)?parseFloat(t):NaN;}
function fix(s){s.sk=o(s.sk);s.done=o(s.done);s.v=o(s.v);s.tm=+s.tm||0;s.at=typeof s.at==='string'?s.at:'';}
function cur(st){var open=st.seq.filter(function(x){return x.id===S.at;})[0];return open||st.seq.filter(function(x){return !S.done[x.id];})[0]||null;}
function stepDone(st){
 if(st.seq)return st.seq.every(function(x){return S.done[x.id];});
 if(st.items)return st.items.every(function(x){return S.ans[x.id]&&S.ans[x.id].done;});
 return false;}
function brief(it){
 if(it.type==='text')return val(it.id)||'(left blank)';
 if(it.type==='num')return val(it.id)+' '+it.unit+(it.conv?' = '+val(it.id+'x')+' '+it.unit:'');
 if(it.type==='cmp')return val(it.id);
 if(it.type==='pick'){var p=+S.v[it.id];return it.opts[p]||'';}
 if(it.type==='ticks'){var n=it.list.filter(function(k){return S.ticks[k[0]];}).length;return n?n+' of '+it.list.length+' found':'not checked yet';}
 return '';}
function sketched(it){return /^Sketch/.test(it.lead);}
function open(it){
 var h='<p class="q" id="nowLead" tabindex="-1">'+esc(it.lead)+'</p>',f=flash[it.id]||'';
 if(it.mount){if(it.quote)h+=quote(it.quote);if(it.more)h+='<div>'+it.more+'</div>';return h+'<div data-mount></div>';}
 if(it.type==='act'||it.type==='timer'){
  h+=quote(it.quote);
  if(it.why)h+='<p><b>'+esc(it.whyLabel||'Why')+':</b></p>'+quote(it.why);
  if(it.more)h+='<p>'+it.more+'</p>';
  h+='<div class="row"><button type="button" class="go" data-act="'+it.id+'">'+esc(it.btn||'Done')+'</button></div>';
 }else if(it.type==='text'){
  h+='<label class="t" for="b_'+it.id+'">'+esc(it.label)+'</label><textarea id="b_'+it.id+'" data-v="'+it.id+'" placeholder="'+esc(it.ph||'')+'">'+esc(val(it.id))+'</textarea>';
  var n=S.hint[it.id]|0;
  (it.hints||[]).slice(0,n).forEach(function(x,i){h+='<p class="msg">Hint '+(i+1)+(typeof x==='string'?': '+esc(x)+'</p>':':</p>'+quote(x));});
  if(it.key&&f==='key')h+='<div class="key"><p><b>Station answer key. Compare it with yours:</b></p>'+BKey.html(it.key)+'</div><p class="q">Does yours say the same thing?</p><div class="row"><button type="button" class="go" data-rate="Same idea">Same idea</button><button type="button" data-rate="Fixed it">I fixed mine</button><button type="button" data-rate="Not yet">Not yet, show me again later</button></div>';
  else{
   if(f==='blank')h+='<p class="msg bad" role="alert">Write something first, even a rough idea. A wrong guess still helps you remember. Or tap again to go on.</p>';
   h+=(f && f.no ? '<p class="msg bad" role="alert">' + f.no + '</p><div class="row"><button type="button" data-nokey>Go on without the answer</button></div>' : '');
   h+='<div class="row"><button type="button" class="go" data-text="'+it.id+'">'+(it.key?'Check mine':'Save and go on')+'</button>'+(it.hints&&n<it.hints.length?'<button type="button" data-bhint="'+it.id+'">'+(n?'Another hint':'Give me a hint')+'</button>':'')+'</div>';}
 }else if(it.type==='ticks'){
  if(it.more)h+='<p>'+it.more+'</p>';
  if(sketched(it))h+='<p><b>Draw here, draw on paper, or add a photo.</b></p><div data-draw></div>';
  it.list.forEach(function(k){h+='<label class="tick"><input type="checkbox" data-bk="'+k[0]+'"'+(S.ticks[k[0]]?' checked':'')+'><span>'+esc(k[1])+'</span></label>';});
  if(it.quote)h+=quote(it.quote);
  h+='<p class="tiny">Leave a box empty if you cannot find it. It comes back on the last step, so you can ask.</p><div class="row"><button type="button" class="go" data-act="'+it.id+'">My sketch is done</button></div>';
 }else if(it.type==='num'){
  if(it.quote)h+=quote(it.quote);
  if(it.more)h+='<p>'+(typeof it.more==='function'?it.more(num):it.more)+'</p>';
  h+='<label class="t" for="b_'+it.id+'">'+esc(it.label)+(it.conv?': decimal':'')+'</label><div class="row numrow"><input type="text" inputmode="decimal" autocomplete="off" id="b_'+it.id+'" data-v="'+it.id+'" value="'+esc(val(it.id))+'"><span>'+esc(it.unit)+'</span><button type="button" class="go" data-num="'+it.id+'">Check</button></div>';
  if(it.conv)h+='<label class="t" for="b_'+it.id+'x">'+esc(it.label)+': exponential</label><div class="row numrow"><input type="text" autocomplete="off" autocapitalize="off" placeholder="like 1.3 x 10^1" id="b_'+it.id+'x" data-v="'+it.id+'x" value="'+esc(val(it.id+'x'))+'"><span>'+esc(it.unit)+'</span></div>';
  if(f)h+='<p class="msg bad" role="alert">'+f+'</p>';
 }else if(it.type==='pick'){
  h+='<p>'+esc(typeof it.q==='function'?it.q(num):it.q)+'</p>'+(it.show?quote(it.quote):'')+'<div class="row">';
  it.opts.forEach(function(x,i){h+='<button type="button" class="opt" data-pick="'+i+'">'+esc(x)+'</button>';});h+='</div>';
  if(f)h+='<p class="msg bad" role="alert">Not yet. '+esc(f)+'</p>';
 }else if(it.type==='cmp'){
  h+='<p><b>Your guess was:</b> '+(val(it.of)?esc(val(it.of)):'(no guess written)')+'</p><p>Now look at your sketch. There is no wrong answer here.</p><div class="row">';
  ['It matched','Partly','It surprised me'].forEach(function(x){h+='<button type="button" data-cmp="'+x+'">'+x+'</button>';});h+='</div>';
 }
 return h;}
// the plan shows with the first question only; help goes away when the step is done, so Next is right there
function sideOn(st){return !!st.side&&(!st.items||S.sub===0);}
function helpOn(st){return !!st.help&&!!cur(st);}
function seqCard(st){
 var c=cur(st),left=0,h='<section class="card bench">';
 if(st.intro)h+='<p class="msg">'+esc(st.intro)+'</p>';
 h+='<ol class="seq">';
 st.seq.forEach(function(it){
  if(c&&it.id===c.id)h+='<li class="now">'+open(it)+'</li>';
  else if(S.done[it.id]){var b=brief(it);h+='<li class="done"><button type="button" data-re="'+it.id+'" aria-label="Open again: '+esc(it.lead)+'"><i aria-hidden="true">✓</i><span>'+esc(it.lead)+(b?': <em>'+esc(b.length>90?b.slice(0,90)+'…':b)+'</em>':'')+'</span></button>'+(it.conv&&num(it.conv)>0?OwnTrack.picture(String(num(it.conv)),'mm','um'):'')+'</li>';}
  else left++;});
 h+='</ol>';
 if(left)h+='<p class="tiny">'+left+' more after this.</p>';
 if(!c)h+='<p class="msg ok">'+esc(st.doneMsg||'This step is done.')+'</p>';
 return h+'</section>';}
function helpCard(st){
 var h='<section class="card helpc"><h2>Something looks wrong?</h2><p>Tap what you see.</p>';
 st.help.forEach(function(x){h+='<details><summary>'+esc(x[0])+'</summary>'+(x[1]?'<p>'+esc(x[1])+'</p>':'')+(x[2]?quote(x[2]):'<p class="tiny">Station tip. Not in your lab manual.</p>')+'</details>';});
 return h+'<p class="tiny">Still stuck? Ask the instructor to look at your slide.</p></section>';}
function finish(id){S.done[id]=1;if(S.at===id)S.at='';delete flash[id];wantFocus=true;A.save();A.render();}
function redraw(){var y=window.scrollY;A.render();window.scrollTo(0,y);}
// ---- the stain clock ----
function place(){var n=document.querySelector('.bios-nav'),h=(n?Math.round(n.getBoundingClientRect().height):0)+'px',b=el('stain');if(b.style.top!==h)b.style.top=h;}
function clock(){
 var b=el('stain');if(!b||!S)return;
 var ms=S.tm-Date.now(),i=A.STEPS.map(function(x){return x.id;}).indexOf('x10');
 if(!S.tm||(ms<=0&&S.step>=i)){if(!b.hidden)b.hidden=true;if(document.title!==b.dataset.title)document.title=b.dataset.title;return;}
 b.hidden=false;place();
 if(ms>0){var s=Math.ceil(ms/1000),t=Math.floor(s/60)+':'+('0'+s%60).slice(-2);b.className='';el('stainMsg').textContent='Stain is working: '+t+' left';el('stainGo').hidden=true;}
 else if(b.className!=='up'){b.className='up';el('stainMsg').textContent='The three minutes are up. Go to your microscope.';el('stainGo').hidden=false;document.title='Stain is ready';}}
// ---- all steps ----
function menu(){
 var h='';A.STEPS.forEach(function(st,i){h+='<button type="button" data-go="'+i+'"'+(i===S.step?' aria-current="step"':'')+'><b>'+(stepDone(st)?'✓':i+1)+'</b> '+esc(st.name)+'</button>';});
 el('stepsList').innerHTML=h;
 el('stepsList').querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){el('stepsMenu').open=false;S.at='';A.go(+b.getAttribute('data-go'));};});}
function after(s,api){
 S=s;A=api;var st=A.STEPS[S.step],stage=el('stage');
 document.body.classList.toggle('two',helpOn(st)||sideOn(st));
 menu();clock();
 function on(sel,fn){stage.querySelectorAll(sel).forEach(function(b){b.onclick=function(){fn(b);};});}
 stage.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){S.at=b.getAttribute('data-item')||'';wantFocus=true;A.go(+b.getAttribute('data-go'));};});
 if(st.back)stage.querySelectorAll('[data-bk]').forEach(function(c){c.onchange=function(){S.ticks[c.getAttribute('data-bk')]=c.checked;A.save();};});
 if(!st.seq)return;
 var it=cur(st),mb=stage.querySelector('[data-mount]');
 var db=stage.querySelector('[data-draw]');
 if(db&&it&&window.DrawBox)DrawBox(db,{id:it.id,data:S.sk[it.id],name:'your slide',save:function(x){S.sk[it.id]=x;A.save();}});
 if(mb&&it&&it.mount)it.mount(mb,{v:S.v,save:A.save,miss:function(){S.v[it.id+'_n']=(+S.v[it.id+'_n']|0)+1;A.save();},done:function(){finish(it.id);}});
 stage.querySelectorAll('[data-v]').forEach(function(t){t.oninput=function(){var id=t.getAttribute('data-v');if(S.v[id]!==t.value&&it.resets)it.resets.forEach(function(r){delete S.done[r];});S.v[id]=t.value;A.save();};
  if(t.tagName==='INPUT')t.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();stage.querySelector('[data-num]').click();}};});
 stage.querySelectorAll('[data-bk]').forEach(function(c){c.onchange=function(){S.ticks[c.getAttribute('data-bk')]=c.checked;A.save();};});
 on('[data-act]',function(){if(it.type==='timer')S.tm=Date.now()+it.secs*1000;finish(it.id);});
 on('[data-re]',function(b){S.at=b.getAttribute('data-re');wantFocus=true;A.save();A.render();});
 on('[data-text]',function(){
  if(!val(it.id).trim()&&flash[it.id]!=='blank'){flash[it.id]='blank';redraw();return;}
  if(it.key){
   if(!val(it.id).trim()){S.v[it.id+'_r']='Not yet';finish(it.id);return;}
   BKey.open(it.key, val(it.id)).then(function () { flash[it.id] = 'key'; redraw(); }, function (e) { flash[it.id] = { no: e.message }; redraw(); });return;}
  finish(it.id);});
 on('[data-nokey]', function () { S.v[it.id + '_r'] = 'Not yet'; finish(it.id); });
 on('[data-rate]',function(b){S.v[it.id+'_r']=b.getAttribute('data-rate');finish(it.id);});
 on('[data-bhint]',function(){S.hint[it.id]=(S.hint[it.id]|0)+1;A.save();redraw();});
 on('[data-num]',function(){var n=num(it.id),m=isNaN(n)||n<=0?'Type a number, for example 1.75':it.check(n,num)||(it.conv?OwnTrack.check(val(it.id),val(it.id+'x'),n):'');if(m){flash[it.id]=m;S.v[it.id+'_n']=(+S.v[it.id+'_n']|0)+1;A.save();redraw();var t=el('b_'+it.id);if(t)t.focus();}else finish(it.id);});
 on('[data-pick]',function(b){var i=+b.getAttribute('data-pick'),a=typeof it.a==='function'?it.a(num):it.a;if(i===a){S.v[it.id]=i;finish(it.id);}else{flash[it.id]=it.hint;redraw();}});
 on('[data-cmp]',function(b){S.v[it.id]=b.getAttribute('data-cmp');finish(it.id);});
 if(wantFocus){wantFocus=false;var q=el('nowLead'),nx=el('next');
  if(q){q.focus({preventScroll:true});var bar=el('stain'),nav=document.querySelector('.bios-nav'),top=(nav?nav.getBoundingClientRect().bottom:0)+(bar&&!bar.hidden?bar.offsetHeight:0)+8,r=q.closest('li').getBoundingClientRect();
   if(r.top<top||r.bottom>innerHeight-8)window.scrollTo(0,Math.max(0,window.scrollY+r.top-top));}
  else if(!nx.disabled)nx.focus({preventScroll:false});}
}
// ---- last step: what to go back to ----
function review(){
 var h='',miss=[],notyet=[],sur=[];
 A.STEPS.forEach(function(st,i){(st.seq||[]).forEach(function(it){
  if(it.type==='ticks')it.list.forEach(function(k){if(!S.ticks[k[0]])miss.push([k,i,it]);});
  if(it.type==='text'&&S.v[it.id+'_r']==='Not yet')notyet.push([it,i]);
  if(it.type==='cmp'&&(S.v[it.id]==='Partly'||S.v[it.id]==='It surprised me'))sur.push([it,i]);});});
 h+='<section class="card"><h2>'+(A.STEPS.filter(function(x){return x.back;})[0].title||'Before you leave the bench')+'</h2>';
 if(miss.length){h+='<p class="q">Not on your sketch yet. Find it, or ask the instructor:</p>';miss.forEach(function(m){h+='<label class="tick"><input type="checkbox" data-bk="'+m[0][0]+'"><span>'+esc(m[0][1])+' ('+esc(m[2].lens)+')</span></label>';});}
 else if(A.STEPS.some(function(st){return (st.seq||[]).some(function(it){return it.type==='ticks';});}))h+='<p class="msg ok">Every structure is ticked on your sketches.</p>';
 if(notyet.length){h+='<p class="q">You said “not yet”. Try these again:</p><div class="row">';notyet.forEach(function(m){h+='<button type="button" data-go="'+m[1]+'" data-item="'+m[0].id+'">'+esc(m[0].lead)+'</button>';});h+='</div>';}
 sur.forEach(function(m){h+='<p><b>'+esc(m[0].lens)+' '+(S.v[m[0].id]==='Partly'?'partly matched your guess':'surprised you')+'.</b> You guessed: '+(val(m[0].of)?esc(val(m[0].of)):'(nothing written)')+'. What will you expect next time?</p>';});
 return h;}
// the 30-second laugh in the title area: outside #stage, so a redraw never stops it
function laugh(){
 var b=document.querySelector('.laugh button[data-audio]');if(!b)return;
 var au=null,idle=b.textContent;
 function show(on){b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'\u275A\u275A Pause':idle;}
 b.onclick=function(){
  if(!au){au=new Audio(b.getAttribute('data-audio'));au.onended=au.onpause=function(){show(false);};au.onplay=function(){show(true);};
   au.onerror=function(){show(false);b.textContent='Sound did not load. Read it instead.';};}
  if(au.paused)au.play().catch(function(){show(false);});else au.pause();};
 show(false);
}
function init(cfg){
 document.querySelector('.prog').insertAdjacentHTML('afterend','<div id="stain" role="status" hidden><span id="stainMsg"></span><button type="button" id="stainGo" hidden>Take me to 10X</button></div>');
 el('stain').dataset.title=document.title;
 cfg.steps.forEach(function(st){
  if(st.seq){st.ready=function(){return stepDone(st);};}
  var own=st.custom;
  st.custom=function(s){S=s;A=A||{STEPS:cfg.steps};return (st.seq?seqCard(st):'')+(helpOn(st)?helpCard(st):'')+(sideOn(st)?st.side:'')+(st.back?review()+(st.end||'')+'</section>':'')+(own?own(s):'');};});
 cfg.fix=function(s){S=s;fix(s);};cfg.after=after;
 Mastery.init(cfg);
 el('stainGo').onclick=function(){S.at='';A.go(cfg.steps.map(function(x){return x.id;}).indexOf('x10'));};
 window.addEventListener('resize',place);
 laugh();
 if(tick)clearInterval(tick);tick=setInterval(clock,500);
 document.addEventListener('visibilitychange',clock);
}
window.Bench={init:init,num:num};
(Mastery.forgets=Mastery.forgets||[]).push(function(){flash={};wantFocus=false;});
})();

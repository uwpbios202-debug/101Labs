/* Lab 2 mastery pages: one card at a time, how-sure first, manual quote after every answer, result pops up in view.
 * A page loads this file, then calls Mastery.init({key, steps, next, photos, look}). Needs the shell in plastids.html
 * (#stepName #stepNum #barFill #stage #back #next). Step fields: name, intro, learn (html), build, items, kind:'retrieve',
 * predict, ladder, back, custom(S) = extra html, ready(S) = may Next open. cfg.fix(S) after load, cfg.after(S,api) after every render
 * (used by during-lab/bench.js). Quotes are Mastery.Q(text, manual page): tests check every one against the manual text. */
(function(){
'use strict';
function Q(t,p){return {t:t,p:p};}
function I(id,q,opts,a,quote,hint,note,cols){return {id:id,q:q,opts:opts,a:a,quote:quote,hint:hint,note:note||'',cols:cols||0};}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function quote(m){return '<div class="quote">“'+esc(m.t)+'”<small>Lab manual p. '+m.p+'</small></div>';}
function el(id){return document.getElementById(id);}
function init(cfg){
var KEY=cfg.key,STEPS=cfg.steps,PH=cfg.photos||{},S,hid='',nudged={},stage=el('stage');
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){S=null;}
 if(!S||typeof S!=='object')S={};
 function o(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
 S.step=+S.step|0;S.sub=Math.max(0,+S.sub|0);S.ans=o(S.ans);S.txt=o(S.txt);S.ticks=o(S.ticks);S.hint=o(S.hint);S.seen=o(S.seen);S.ord=o(S.ord);S.retry=Array.isArray(S.retry)?S.retry:null;
 for(var k in S.ans)if(!S.ans[k]||typeof S.ans[k]!=='object')delete S.ans[k];
 for(var j in S.ord)S.ord[j]=Math.max(0,+S.ord[j]|0);
 if(S.step<0||S.step>=STEPS.length)S.step=0;
 if(cfg.fix)cfg.fix(S);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function list(si){var st=STEPS[si];if(!st.items)return [];var a=st.items.slice();
 if(st.kind==='retrieve'&&S.retry){S.retry.forEach(function(id){var o=st.items.filter(function(x){return x.id===id;})[0];if(o)a.push(retryOf(o));});}
 return a;}
function retryOf(o){var c={};for(var k in o)c[k]=o[k];c.id=o.id+'*';c.q='Again: '+o.q;return c;}
function renderQ(it,cid,intro,extra){
 var a=S.ans[it.id]||(S.ans[it.id]={}),h='';
 h+='<section class="card qc '+(extra||'')+'" id="'+cid+'">'+(intro?'<p class="msg">'+esc(intro)+'</p>':'')+'<p class="q">'+esc(it.q)+'</p>';
 if(!a.sure){
  h+='<p>How sure are you?</p><div class="row"><button type="button" class="sure" data-qid="'+it.id+'" data-sure="guess">Guessing</button><button type="button" class="sure" data-qid="'+it.id+'" data-sure="think">Think so</button><button type="button" class="sure" data-qid="'+it.id+'" data-sure="sure">Sure</button></div>';
 }else{
  h+='<div class="row'+(it.cols?' two':'')+'">';
  it.opts.forEach(function(o,i){var cls='opt';if(a.done&&i===it.a)cls+=' yes';else if(a.no&&a.no.indexOf(i)>-1)cls+=' no';
   var sw=it.sw&&it.sw[i]?'<span class="sw" aria-hidden="true">'+it.sw[i].map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</span>':'';
   h+='<button type="button" class="'+cls+'" data-qid="'+it.id+'" data-opt="'+i+'"'+(a.done?' disabled':'')+'>'+sw+esc(o)+'</button>';});
  h+='</div>';
 }
 h+='</section>';return h;}
function renderItem(items,at,intro){
 var it=items[at],a=S.ans[it.id]||(S.ans[it.id]={});
 if(it.follow&&a.done){S.ans[it.follow.id]||(S.ans[it.follow.id]={});
  return '<div class="pair">'+renderQ(it,'qcard',intro,'q1')+renderQ(it.follow,'qcard2','','q2')+'</div>';}
 return renderQ(it,'qcard',intro,'');}
function bindItem(items,at){
 var it=items[at];
 function qOf(id){return id===it.id?it:it.follow;}
 stage.querySelectorAll('[data-sure]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-qid');S.ans[id].sure=b.getAttribute('data-sure');save();render();};});
 stage.querySelectorAll('[data-opt]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-qid'),q=qOf(id),a=S.ans[id],i=+b.getAttribute('data-opt');hid='';
  if(i===q.a){a.done=true;if(a.first===undefined)a.first=true;}else{a.no=a.no||[];if(a.no.indexOf(i)<0)a.no.push(i);if(a.first===undefined)a.first=false;}
  save();render();};});}
function ta(key,label,ph){return '<label class="t" for="t_'+key+'">'+esc(label)+'</label><textarea id="t_'+key+'" data-t="'+key+'" placeholder="'+esc(ph||'')+'" aria-label="'+esc(label)+'">'+esc(S.txt[key]||'')+'</textarea>';}
function bindText(){stage.querySelectorAll('[data-t]').forEach(function(t){t.oninput=function(){S.txt[t.getAttribute('data-t')]=t.value;save();};});}
function learnOnly(st){return !!(st.learn||st.build)&&!S.seen[S.step];}
function buildCard(st){var b=st.build,n=S.ord[S.step]|0,h='<section class="card"><h2>'+esc(b.title)+'</h2><p>'+b.prompt+'</p>';
 if(n>=b.tiles.length)h+=b.done;
 else{h+='<div class="nest">';(b.show||b.tiles.map(function(t,i){return i;})).forEach(function(i){var t=b.tiles[i];h+='<button type="button" data-nest="'+t.id+'"'+(i<n?' disabled':'')+'>'+esc(t.label)+'</button>';});h+='</div>';}
 return h+'</section>';}
function videoHint(i,v){return '<div class="msg"><p>Hint '+(i+1)+': Not in your lab manual. A short video of living plant cells.</p><div class="row"><button type="button" data-video="'+esc(v.id)+'">Watch: '+esc(v.title)+'</button></div><p><a href="https://www.youtube.com/watch?v='+esc(v.id)+'" target="_blank" rel="noopener">Open it on YouTube instead</a></p></div>';}
function photoBtn(k){return '<div class="row"><button type="button" data-photos="'+k+'">'+esc(PH[k].btn)+'</button></div>'+(nudged[k]&&!(S.txt[PH[k].guess]||'').trim()?'<p class="msg" role="alert">Write your guess first, even a rough one. Then tap again to look.</p>':'');}
function predictCard(st){var h='';
 st.predict.forEach(function(c){h+='<section class="card"><h2>'+esc(c.title)+'</h2>'+(c.intro?'<p>'+c.intro+'</p>':'');
  c.boxes.forEach(function(b){h+=ta(b.k,b.label,b.ph);if(b.photos)h+=photoBtn(b.photos);});
  if(c.ticks){h+='<p class="q">'+esc(c.ticksTitle)+'</p>';c.ticks.forEach(function(k){h+='<label class="tick"><input type="checkbox" data-k="'+k[0]+'"'+(S.ticks[k[0]]?' checked':'')+'><span>'+esc(k[1])+'</span></label>';});}
  h+='</section>';});
 return h;}
function ladderCard(st){var h='';
 st.ladder.forEach(function(L){var n=S.hint[L.k]|0;h+='<section class="card"><h2>'+esc(L.title)+'</h2>';
  for(var i=0;i<n&&i<L.hints.length;i++){var x=L.hints[i];h+=(x&&x.video)?videoHint(i,x.video):(typeof x==='string')?'<p class="msg">Hint '+(i+1)+': '+esc(x)+'</p>':'<p class="msg">Hint '+(i+1)+':</p>'+quote(x);}
  if(n<L.hints.length)h+='<div class="row"><button type="button" data-hint="'+L.k+'">'+(n?'Another hint':'Give me a hint')+'</button></div>';
  h+=ta(L.k,L.box,'');h+='</section>';});
 return h;}
function backCard(){
 var all=[];STEPS.forEach(function(s){(s.items||[]).forEach(function(x){all.push(x);if(x.follow)all.push(x.follow);});});
 var right=0,tot=0,sure=[],guess=[],lk=cfg.look||{label:'At the scope I will check…',ph:'One thing to look at again'};
 all.forEach(function(x){var a=S.ans[x.id];if(!a||a.first===undefined)return;tot++;if(a.first)right++;else if(a.sure==='sure')sure.push(x);else guess.push(x);});
 var h='<section class="card"><h2>What your answers show</h2><p>First try: <mark>'+right+' of '+tot+'</mark>.</p>';
 if(sure.length){h+='<p class="q">You felt sure, but missed. Look at these again:</p><ul class="back">';sure.forEach(function(x){h+='<li>'+esc(x.q)+' (p. '+x.quote.p+')</li>';});h+='</ul>';}
 if(guess.length){h+='<p class="q">You were not sure, and missed:</p><ul class="back">';guess.forEach(function(x){h+='<li>'+esc(x.q)+' (p. '+x.quote.p+')</li>';});h+='</ul>';}
 if(!sure.length&&!guess.length&&tot)h+='<p class="msg ok">No misses on the first try.</p>';
 h+=ta('look',lk.label,lk.ph);
 h+='<div class="row"><button type="button" id="prt">Print this page</button></div></section>';return h;}
function render(){
 var st=STEPS[S.step],items=list(S.step),h='',lo=learnOnly(st),shown=lo?[]:items;
 el('stepName').textContent=st.name;el('stepNum').textContent='Step '+(S.step+1)+' of '+STEPS.length+(!lo&&items.length>1?' · question '+(Math.min(S.sub,items.length-1)+1)+' of '+items.length:'');
 el('barFill').style.width=Math.round((S.step)/(STEPS.length-1)*100)+'%';
 if(st.intro&&!items.length)h+='<section class="card"><p>'+esc(st.intro)+'</p></section>';
 if(st.learn&&lo)h+=st.learn;
 if(st.build&&lo)h+=buildCard(st);
 if(st.predict)h+=predictCard(st);
 if(st.ladder)h+=ladderCard(st);
 if(st.back)h+=backCard();
 if(st.custom)h+=st.custom(S);
 var at=Math.min(S.sub,Math.max(items.length-1,0)),sh='';
 var it0=shown.length?shown[at]:null,a1=it0?(S.ans[it0.id]||(S.ans[it0.id]={})):null,a2=(it0&&it0.follow)?(S.ans[it0.follow.id]||(S.ans[it0.follow.id]={})):null,complete=!!(a1&&a1.done&&(!it0.follow||a2.done)),act=(it0&&it0.follow&&a1.done)?it0.follow:it0,actA=act?S.ans[act.id]:null,actCard=(act&&it0&&act!==it0)?'qcard2':'qcard';
 if(shown.length)h+=renderItem(shown,at,at===0?st.intro:'');
 stage.innerHTML=h;
 if(shown.length)bindItem(shown,at);
 bindText();bindKinds();
 var nx=el('next'),bk=el('back'),ok=true;
 bk.disabled=(S.step===0&&S.sub===0&&!S.seen[0]);
 if(shown.length)ok=complete;
 if(st.build&&lo&&(S.ord[S.step]|0)<st.build.tiles.length)ok=false;
 if(st.ready&&!st.ready(S))ok=false;
 var last=(S.step===STEPS.length-1)&&(!items.length||S.sub>=items.length-1);
 nx.disabled=!ok;nx.textContent=last?'Done':(lo?'Next':(items.length&&S.sub<items.length-1?'Next question':'Next step'));
 if(last)nx.disabled=false;
 var sheet=el('sheet');
 if(complete){var it=it0,both=it.follow?[it,it.follow]:[it],allFirst=both.every(function(x){return S.ans[x.id].first;});sh='<div class="in"><p class="msg ok">'+(allFirst?'Yes.':'Got it.')+' Here is where the manual says it:</p>'+both.map(function(x){return quote(x.quote)+(x.note?'<p class="msg">'+esc(x.note)+'</p>':'');}).join('')+'<div class="row"><button type="button" class="go" id="sheetNext">'+esc(nx.textContent)+'</button></div></div>';}
 else if(act&&actA&&actA.no&&actA.no.length&&!actA.done&&hid!==act.id){sh='<div class="in"><p class="msg bad">Not yet. Hint: '+esc(act.hint)+'</p><div class="row"><button type="button" id="sheetHide">Try again</button></div></div>';}
 sheet.innerHTML=sh;sheet.hidden=!sh;document.body.classList.toggle('sheeted',!!sh);
 document.body.style.paddingBottom=sh?(sheet.offsetHeight+8)+'px':'';
 if(sh){var sn=el('sheetNext'),shh=el('sheetHide');if(sn)sn.onclick=function(){el('next').click();};if(shh)shh.onclick=function(){hid=act.id;render();};
  var nav=document.querySelector('.bios-nav'),top=(nav?nav.getBoundingClientRect().bottom:60)+8,lim=sheet.getBoundingClientRect().top-8,q1=el('qcard'),q=el(actCard),r1=q1.getBoundingClientRect(),r=q.getBoundingClientRect();
  if(r1.top<top||r.bottom>lim||r.top<top){var tgt=(r.bottom-r1.top<=lim-top)?r1:r;window.scrollTo(0,Math.max(0,window.scrollY+tgt.top-top));}}
 if(cfg.after)cfg.after(S,api);
}
function bindKinds(){
 var st=STEPS[S.step];
 stage.querySelectorAll('[data-nest]').forEach(function(b){b.onclick=function(){var n=S.ord[S.step]|0,want=st.build.tiles[st.build.order?st.build.order[n]:n].id;
  if(b.getAttribute('data-nest')===want){S.ord[S.step]=n+1;save();render();}else{b.classList.add('no');if(!b.parentNode.querySelector('.msg')){var m=document.createElement('p');m.className='msg bad';m.textContent=st.build.wrong;b.parentNode.appendChild(m);}}};});
 stage.querySelectorAll('[data-k]').forEach(function(c){c.onchange=function(){S.ticks[c.getAttribute('data-k')]=c.checked;save();};});
 stage.querySelectorAll('[data-hint]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-hint');S.hint[k]=(S.hint[k]|0)+1;save();var y=window.scrollY;render();window.scrollTo(0,y);};});
 var p=el('prt');if(p)p.onclick=function(){window.print();};
 stage.querySelectorAll('[data-photos]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-photos');if(!(S.txt[PH[k].guess]||'').trim()&&!nudged[k]){nudged[k]=true;var y=window.scrollY;render();window.scrollTo(0,y);return;}openPhotos(k);};});}
// video pop-up: the player is only created when a student taps Watch
if(!el('vid')){document.body.insertAdjacentHTML('beforeend','<dialog id="vid" aria-label="Video"><p class="cap">Not in your lab manual</p><div id="vidBox"></div><div class="row"><button type="button" id="vidClose">Close video</button></div></dialog>');
 el('vidClose').onclick=closeVid;el('vid').addEventListener('close',function(){el('vidBox').innerHTML='';});el('vid').addEventListener('click',function(e){if(e.target===el('vid'))closeVid();});}
function closeVid(){var d=el('vid');el('vidBox').innerHTML='';if(d.close)d.close();else d.removeAttribute('open');}
stage.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-video]');if(!b)return;var id=b.getAttribute('data-video');el('vidBox').innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'" title="Video" allow="fullscreen" allowfullscreen></iframe>';var d=el('vid');if(d.showModal)d.showModal();else d.setAttribute('open','');});
// photo pop-up (only when the page has photos)
var phK='',phI=0,dlg=null;
if(cfg.photos){
 document.body.insertAdjacentHTML('beforeend','<dialog id="photo" aria-label="Microscope photos"><p class="cap" id="phCap"></p><img id="phImg" alt=""><p class="look" id="phLook"></p><div class="row"><button type="button" id="phPrev">Previous photo</button><button type="button" id="phNext">Next photo</button></div><div class="row"><button type="button" class="go" id="phDone">Close and write what I saw</button><button type="button" id="phClose">Close</button></div></dialog>');
 el('phPrev').onclick=function(){if(phI>0){phI--;showPhoto();}};
 el('phNext').onclick=function(){if(phI<PH[phK].photos.length-1){phI++;showPhoto();}};
 el('phClose').onclick=function(){closePhotos(false);};
 el('phDone').onclick=function(){closePhotos(true);};
 el('photo').addEventListener('click',function(e){if(e.target===el('photo'))closePhotos(false);});
}
function showPhoto(){var P=PH[phK],n=P.photos.length;el('phImg').src=P.photos[phI][0];el('phImg').alt=P.photos[phI][1];el('phCap').textContent=P.name+' · photo '+(phI+1)+' of '+n;el('phLook').textContent=P.look;el('phPrev').disabled=phI===0;el('phNext').disabled=phI===n-1;}
function openPhotos(k){dlg=el('photo');phK=k;phI=0;showPhoto();if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');}
function closePhotos(focusBox){dlg.close();if(focusBox){var t=document.getElementById('t_'+PH[phK].box);if(t)t.focus();}}
document.body.insertAdjacentHTML('beforeend','<div id="sheet" role="status" aria-live="polite" hidden></div>');
el('next').onclick=function(){
 var st=STEPS[S.step],items=list(S.step);
 if(learnOnly(st)){S.seen[S.step]=true;S.sub=0;save();render();window.scrollTo(0,0);return;}
 if(items.length&&S.sub<items.length-1){S.sub++;save();render();window.scrollTo(0,0);return;}
 if(st.kind==='retrieve'&&!S.retry){var miss=st.items.filter(function(x){var a=S.ans[x.id];return a&&a.first===false;}).map(function(x){return x.id;});if(miss.length){S.retry=miss;S.sub=items.length;save();render();window.scrollTo(0,0);return;}S.retry=[];}
 if(S.step<STEPS.length-1){S.step++;S.sub=0;save();render();window.scrollTo(0,0);}
 else{location.href=cfg.next;}
};
el('back').onclick=function(){
 var st=STEPS[S.step];
 if(S.sub>0){S.sub--;}
 else if(S.seen[S.step]&&(st.learn||st.build)){S.seen[S.step]=false;}
 else if(S.step>0){S.step--;var n=list(S.step).length;S.sub=n?n-1:0;}
 save();render();window.scrollTo(0,0);};
var api={S:function(){return S;},STEPS:STEPS,save:save,render:render,go:function(i){S.step=i;S.sub=0;save();render();window.scrollTo(0,0);},reset:function(){localStorage.removeItem(KEY);load();render();}};
window.__mastery=api;if(cfg.expose)window[cfg.expose]=api;
load();render();
// swimmers: a small creature swims over the page. Tapping it sends it away and shows the manual fact. Not shown for reduced motion.
if(cfg.swimmers&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
 var live=[],last=0,raf=0,toastT=0;
 document.body.insertAdjacentHTML('beforeend','<div id="swimToast" role="status" aria-live="polite" hidden></div>');
 var tb=el('swimToast');tb.onclick=function(){tb.hidden=true;};
 cfg.swimmers.forEach(function(c,i){setTimeout(function(){spawn(c);},1500+i*2500);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&live.length){live.slice().forEach(function(w){away(w,true);});}});
}
function spawn(c){
 var b=document.createElement('button');b.type='button';b.className='swimmer';b.tabIndex=-1;b.setAttribute('aria-label',c.name+' swimming. Tap to send it away.');
 b.style.width=c.w+'px';b.style.height=c.h+'px';b.innerHTML='<img src="'+esc(c.img)+'" alt="" draggable="false">';
 document.body.appendChild(b);
 var W=innerWidth,H=innerHeight,edge=Math.floor(Math.random()*2),w={c:c,b:b,x:edge?-c.w:W+c.w,y:80+Math.random()*(H-200),h:edge?0:Math.PI,t:Math.random()*10,turn:0};
 b.onclick=function(){away(w,false);};
 live.push(w);if(!raf){last=0;raf=requestAnimationFrame(tick);}
}
function tick(now){
 var dt=last?Math.min(.05,(now-last)/1000):0;last=now;var W=innerWidth,H=innerHeight;
 live.forEach(function(w){
  w.t+=dt;w.turn+=(Math.random()-.5)*2.2*dt;w.turn*=.97;w.h+=w.turn*dt*3;
  var cx=w.x+w.c.w/2,cy=w.y+w.c.h/2,m=70;
  if(cx<m||cx>W-m||cy<m+50||cy>H-m){var to=Math.atan2(H/2-cy,W/2-cx),d=Math.atan2(Math.sin(to-w.h),Math.cos(to-w.h));w.h+=d*Math.min(1,dt*2.5);}
  var sp=w.c.speed||58;w.x+=Math.cos(w.h)*sp*dt;w.y+=Math.sin(w.h)*sp*dt;
  var rot=w.h*180/Math.PI-(w.c.fwd||0)+Math.sin(w.t*7)*5;
  w.b.style.transform='translate('+w.x.toFixed(1)+'px,'+w.y.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg)';
 });
 raf=live.length?requestAnimationFrame(tick):0;
}
function away(w,quiet){
 var i=live.indexOf(w);if(i<0)return;live.splice(i,1);w.b.classList.add('gone');setTimeout(function(){if(w.b.parentNode)w.b.parentNode.removeChild(w.b);},350);
 if(quiet)return;
 var tb=el('swimToast');tb.innerHTML='<b>'+esc(w.c.name)+'</b> <span>(illustration)</span>'+w.c.fact;tb.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){tb.hidden=true;},9000);
}
}
window.Mastery={init:init,Q:Q,I:I,quote:quote,esc:esc};
})();

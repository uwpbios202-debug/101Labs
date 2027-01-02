/* Lab 2 mastery pages: one card at a time, how-sure first, manual quote after every answer, result pops up in view.
 * A page loads this file, then calls Mastery.init({key, steps, next, photos, look}). Needs the shell in plastids.html
 * (#stepName #stepNum #barFill #stage #back #next). Step fields: name, intro, learn (html), build, items, kind:'retrieve',
 * predict, ladder, back, custom(S) = extra html, ready(S) = may Next open. cfg.fix(S) after load, cfg.after(S,api) after every render
 * (used by during-lab/bench.js). Practice again (Look back step): S.prac = one round {q:[[id,mixed choices,follow's]],at}, its answers sit in
 * S.ans under 'P:'+id, S.last[id] = {m:1 missed last time, w:1 comes back once on another day, d:day}. The first answers, writing and measurements are never changed by it. Quotes are Mastery.Q(text, manual page): tests check every one against the manual text. */
(function(){
'use strict';
function Q(t,p){return {t:t,p:p};}
function I(id,q,opts,a,quote,hint,note,cols){return {id:id,q:q,opts:opts,a:a,quote:quote,hint:hint,note:note||'',cols:cols||0};}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function quote(m){return '<div class="quote">“'+esc(m.t)+'”<small>Lab manual p. '+m.p+'</small></div>';}
function el(id){return document.getElementById(id);}
function init(cfg){
var KEY=cfg.key,STEPS=cfg.steps,PH=cfg.photos||{},S,hid='',tapped=false,returning=false,nudged={},stage=el('stage');
/* Pages list the right answer first. Mix each question's choices once, by a fixed seed from its id, so the order is the same on every visit and saved answers still match. */
function mix(it){if(!it||!it.opts||it.mixed||typeof it.a!=='number'||it.opts.length<2)return;it.mixed=true;
 var n=it.opts.length,s=0,k,j,t,idx=[];for(k=0;k<it.id.length;k++)s=(s*31+it.id.charCodeAt(k))>>>0;s=s||7;
 for(k=0;k<n;k++)idx.push(k);
 for(k=n-1;k>0;k--){s=(Math.imul(s,1664525)+1013904223)>>>0;j=(s>>>8)%(k+1);t=idx[k];idx[k]=idx[j];idx[j]=t;}
 var o=it.opts,w=it.sw;it.opts=idx.map(function(i){return o[i];});if(w)it.sw=idx.map(function(i){return w[i];});it.a=idx.indexOf(it.a);}
var allFirst=STEPS.every(function(st){return (st.items||[]).every(function(it){return !it.opts||it.a===0;});});
if(allFirst)STEPS.forEach(function(st){(st.items||[]).forEach(function(it){mix(it);mix(it.follow);});});
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){S=null;}
 if(!S||typeof S!=='object')S={};
 function o(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
 S.step=+S.step|0;S.sub=Math.max(0,+S.sub|0);S.ans=o(S.ans);S.txt=o(S.txt);S.ticks=o(S.ticks);S.hint=o(S.hint);S.seen=o(S.seen);S.ord=o(S.ord);S.retry=Array.isArray(S.retry)?S.retry:null;S.last=o(S.last);
 for(var k in S.ans)if(!S.ans[k]||typeof S.ans[k]!=='object')delete S.ans[k];
 for(var j in S.ord)S.ord[j]=Math.max(0,+S.ord[j]|0);
 if(S.step<0||S.step>=STEPS.length)S.step=0;
 if(S.prac&&!pracOk(S.prac))S.prac=null;
 if(cfg.fix)cfg.fix(S);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function list(si){var st=STEPS[si];if(!st.items)return [];var a=st.items.slice();
 if(st.kind==='retrieve'&&S.retry){S.retry.forEach(function(id){var o=st.items.filter(function(x){return x.id===id;})[0];if(o)a.push(retryOf(o));});}
 return a;}
function retryOf(o){var c={};for(var k in o)c[k]=o[k];c.id=o.id+'*';c.q='Again: '+o.q;return c;}
// ---- practice again ----
function every(){var a=[];STEPS.forEach(function(st){(st.items||[]).forEach(function(x){a.push(x);});});return a;}
function byId(id){return every().filter(function(x){return x.id===id;})[0];}
function pair(x){return x.follow?[x,x.follow]:[x];}
function firsts(x,pre){return pair(x).every(function(y){var a=S.ans[pre+y.id];return !a||a.first!==false;});}
function answered(){return every().filter(function(x){return S.ans[x.id]&&S.ans[x.id].done;});}
function today(){return new Date().toLocaleDateString('en-CA');}
function lastOf(x){var e=S.last[x.id];if(typeof e==='boolean')return {m:e?0:1,w:e?0:1,d:''};if(e&&typeof e==='object')return {m:e.m?1:0,w:e.w?1:0,d:String(e.d||'')};var f=firsts(x,'');return {m:f?0:1,w:f?0:1,d:''};}
function remember(x){var e=lastOf(x),right=firsts(x,'P:');S.last[x.id]={m:right?0:1,w:!right||(e.w&&(e.m||e.d===today()))?1:0,d:today()};}
function groups(){var g={missed:[],recheck:[],rest:[]};answered().forEach(function(x){var e=lastOf(x);(e.m?g.missed:e.w&&e.d<today()?g.recheck:g.rest).push(x);});return g;}
// 5 quick questions: missed first, then the ones to check on another day, then the longest ago
function quick(){var g=groups(),old=shuffle(g.rest).sort(function(a,b){var x=lastOf(a).d,y=lastOf(b).d;return x<y?-1:x>y?1:0;});return shuffle(g.missed).concat(shuffle(g.recheck),old).slice(0,5);}
function status(){var g=groups(),n=g.missed.length;return n?n+' question'+(n>1?'s':'')+' left to fix':g.recheck.length?g.recheck.length+' to check once more':'Nothing left to fix';}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function order(x){return shuffle(x.opts.map(function(o,i){return i;}));}
function pracOk(p){
 function fits(m,x){return Array.isArray(m)&&m.length===x.opts.length&&x.opts.every(function(o,i){return m.indexOf(i)>-1;});}
 if(typeof p!=='object'||!Array.isArray(p.q)||!p.q.length)return false;
 p.at=Math.min(p.q.length,Math.max(0,+p.at|0));
 return p.q.every(function(q){var x=Array.isArray(q)&&byId(q[0]);return !!x&&fits(q[1],x)&&(!x.follow||fits(q[2],x.follow));});}
function pracClear(){S.prac=null;for(var k in S.ans)if(k.indexOf('P:')===0)delete S.ans[k];}
function pracStart(xs,fix){pracClear();S.prac={at:0,q:shuffle(xs).map(function(x){return [x.id,order(x),x.follow?order(x.follow):0];})};if(fix)S.prac.fix=1;save();render();window.scrollTo(0,0);}
function pracItem(q){
 function mixed(x,m){var c={};for(var k in x)c[k]=x[k];c.id='P:'+x.id;c.opts=m.map(function(i){return x.opts[i];});if(x.sw)c.sw=m.map(function(i){return x.sw[i];});c.a=m.indexOf(x.a);return c;}
 var x=byId(q[0]),c=mixed(x,q[1]);if(x.follow)c.follow=mixed(x.follow,q[2]);return c;}
function pracButtons(more){
 var all=answered().length;
 return '<div class="row"><button type="button" class="go" data-prac="quick">'+Math.min(5,all)+(more?' more':' quick')+' question'+(all>1?'s':'')+'</button>'+(all>5?'<button type="button" data-prac="all">All '+all+'</button>':'')+'</div>';}
function pracCard(){
 if(!answered().length)return '';
 return '<section class="card" id="prac"><h2>'+(returning?'Welcome back. ':'')+status()+'.</h2><p>Practice from memory. The choices are mixed each time.</p>'+pracButtons()+'<p class="tiny">Your writing and first answers stay saved.</p></section>';}
function pracEnd(){
 var xs=S.prac.q.map(function(q){return byId(q[0]);}),miss=xs.filter(function(x){return !firsts(x,'P:');}),h='';
 function wasSure(x){return pair(x).some(function(y){var a=S.ans['P:'+y.id];return a&&a.first===false&&a.sure==='sure';});}
 function part(t,l){return l.length?'<p class="q">'+t+'</p><ul class="back">'+l.map(function(x){return '<li>'+esc(x.q)+' (p. '+x.quote.p+')</li>';}).join('')+'</ul>':'';}
 h+='<section class="card" id="pracEnd"><h2>How you did</h2><p>First try: <mark>'+(xs.length-miss.length)+' of '+xs.length+'</mark>. '+status()+'.</p>';
 h+=part('You felt sure, but missed. Study these first:',miss.filter(wasSure))+part('You were not sure, and missed:',miss.filter(function(x){return !wasSure(x);}));
 return h+pracButtons(true)+'</section>';}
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
 stage.querySelectorAll('[data-opt]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-qid'),q=qOf(id),a=S.ans[id],i=+b.getAttribute('data-opt');hid='';tapped=true;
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
  if(c.ticks&&window.DrawBox&&/sketch/i.test(c.ticksTitle))h+='<p class="q">Sketch: draw here, draw on paper, or add a photo.</p><div data-draw="'+c.boxes[c.boxes.length-1].k+'"></div>';
  if(c.ticks){h+='<p class="q">'+esc(c.ticksTitle)+'</p>';c.ticks.forEach(function(k){h+='<label class="tick"><input type="checkbox" data-k="'+k[0]+'"'+(S.ticks[k[0]]?' checked':'')+'><span>'+esc(k[1])+'</span></label>';});}
  h+='</section>';});
 return h;}
function ladderCard(st){var h='';
 st.ladder.forEach(function(L){var n=S.hint[L.k]|0;h+='<section class="card"><h2>'+esc(L.title)+'</h2>';
  for(var i=0;i<n&&i<L.hints.length;i++){var x=L.hints[i];h+=(x&&x.video)?videoHint(i,x.video):(typeof x==='string')?'<p class="msg">Hint '+(i+1)+': '+esc(x)+'</p>':'<p class="msg">Hint '+(i+1)+':</p>'+quote(x);}
  if(n<L.hints.length)h+='<div class="row"><button type="button" data-hint="'+L.k+'">'+(n?'Another hint':'Give me a hint')+'</button></div>';
  h+=ta(L.k,L.box,'');h+='</section>';});
 return h;}
// cfg.fixList (Lab 5 Dialysis, Stephen 12/22): one card. Each missed question is a row with its topic and its own button; it turns green when fixed. Then the writing box opens.
function topicOf(x){var t='';STEPS.forEach(function(s){if((s.items||[]).indexOf(x)>-1)t=s.topic||s.name;});return x.topic||t;}
function fixCard(){
 var xs=answered(),lk=cfg.look,rows=xs.filter(function(x){return !firsts(x,'')||lastOf(x).m;}),left=rows.filter(function(x){return lastOf(x).m;}).length,right=xs.filter(function(x){return firsts(x,'');}).length,h='<section class="card" id="fix">';
 if(!xs.length)return h+'<h2>Nothing to look back at yet</h2><p>Answer the questions first. Then this page shows what to fix.</p></section>';
 h+='<h2>'+right+' of '+xs.length+' right on the first try. '+(left?left+' to fix.':rows.length?'All fixed.':'Nothing to fix.')+'</h2>';
 if(rows.length)h+='<ul class="fixes">'+rows.map(function(x){var m=lastOf(x).m;
  return '<li class="'+(m?'':'ok')+'"><span><b>'+esc(topicOf(x))+':</b> '+esc(x.q)+'</span>'+(m?'<button type="button" class="go" data-fix="'+x.id+'" aria-label="Fix it: '+esc(topicOf(x))+', '+esc(x.q).replace(/"/g,'&quot;')+'">'+(S.last[x.id]?'Try again':'Fix it')+'</button>':'<strong>✓ Fixed</strong>')+'</li>';}).join('')+'</ul>';
 if(!left||(S.txt.look||'').trim())h+=ta('look',lk.label,lk.ph);
 else h+='<p>Fix '+(left>2?'all '+left:left>1?'both':'it')+', and one last question opens here.</p>';
 return h+'<div class="row"><button type="button" data-prac="all">'+(xs.length>1?'Practice all '+xs.length:'Practice it again')+'</button><button type="button" id="prt">Print this page</button><button type="button" id="startOver">Start this page over</button></div></section>';}
function backCard(){
 var all=[];STEPS.forEach(function(s){(s.items||[]).forEach(function(x){all.push(x);if(x.follow)all.push(x.follow);});});
 var right=0,tot=0,sure=[],guess=[],lk=cfg.look||{label:'At the scope I will check…',ph:'One thing to look at again'};
 all.forEach(function(x){var a=S.ans[x.id];if(!a||a.first===undefined)return;tot++;if(a.first)right++;else if(a.sure==='sure')sure.push(x);else guess.push(x);});
 var h=pracCard()+'<section class="card"><h2>What your answers show</h2><p>First try: <mark>'+right+' of '+tot+'</mark>.</p>';
 if(sure.length){h+='<p class="q">You felt sure, but missed. Look at these again:</p><ul class="back">';sure.forEach(function(x){h+='<li>'+esc(x.q)+' (p. '+x.quote.p+')</li>';});h+='</ul>';}
 if(guess.length){h+='<p class="q">You were not sure, and missed:</p><ul class="back">';guess.forEach(function(x){h+='<li>'+esc(x.q)+' (p. '+x.quote.p+')</li>';});h+='</ul>';}
 if(!sure.length&&!guess.length&&tot)h+='<p class="msg ok">No misses on the first try.</p>';
 h+=ta('look',lk.label,lk.ph);
 h+='<div class="row"><button type="button" id="prt">Print this page</button></div></section>';return h;}
function render(){
 var y0=window.scrollY;
 var P=S.prac,pend=P&&P.at>=P.q.length,st=P?{name:P.fix?'Fix it':'Practice again',items:P.q.map(pracItem)}:STEPS[S.step],items=P?st.items:list(S.step),sub=P?P.at:S.sub,h='',lo=!P&&learnOnly(st),shown=(lo||pend)?[]:items;
 el('stepName').textContent=st.name;if(P)el('stepNum').textContent=pend?'Round done':'question '+(sub+1)+' of '+items.length;
 else el('stepNum').textContent='Step '+(S.step+1)+' of '+STEPS.length+(!lo&&items.length>1?' · question '+(Math.min(S.sub,items.length-1)+1)+' of '+items.length:'');
 el('barFill').style.width=Math.round(P?sub/items.length*100:S.step/(STEPS.length-1)*100)+'%';
 if(pend)h+=pracEnd();
 if(st.intro&&!items.length)h+='<section class="card"><p>'+esc(st.intro)+'</p></section>';
 if(st.learn&&lo)h+=st.learn;
 if(st.build&&lo)h+=buildCard(st);
 if(st.predict)h+=predictCard(st);
 if(st.ladder)h+=ladderCard(st);
 if(st.back)h+=cfg.fixList?fixCard():backCard();
 if(st.custom)h+=st.custom(S);
 var at=Math.min(sub,Math.max(items.length-1,0)),sh='';
 var it0=shown.length?shown[at]:null,a1=it0?(S.ans[it0.id]||(S.ans[it0.id]={})):null,a2=(it0&&it0.follow)?(S.ans[it0.follow.id]||(S.ans[it0.follow.id]={})):null,complete=!!(a1&&a1.done&&(!it0.follow||a2.done)),act=(it0&&it0.follow&&a1.done)?it0.follow:it0,actA=act?S.ans[act.id]:null,actCard=(act&&it0&&act!==it0)?'qcard2':'qcard';
 if(shown.length)h+=renderItem(shown,at,at===0?st.intro:'');
 navHome();stage.innerHTML=h;navUnder();
 if(shown.length)bindItem(shown,at);
 bindText();bindKinds();
 var nx=el('next'),bk=el('back'),ok=true;
 bk.disabled=!P&&(S.step===0&&S.sub===0&&!S.seen[0]);
 if(shown.length)ok=complete;
 if(st.build&&lo&&(S.ord[S.step]|0)<st.build.tiles.length)ok=false;
 if(st.ready&&!st.ready(S))ok=false;
 var last=!P&&(S.step===STEPS.length-1)&&(!items.length||S.sub>=items.length-1);
 nx.disabled=!ok;nx.textContent=last?'Done':(lo?'Next':(items.length&&S.sub<items.length-1?'Next question':'Next step'));
 if(P)nx.textContent=pend?'Finish practice':(sub<items.length-1?'Next question':P.fix?'Back to my list':'See how you did');
 if(last)nx.disabled=false;
 var sheet=el('sheet');
 if(complete){var it=it0,both=it.follow?[it,it.follow]:[it],allFirst=both.every(function(x){return S.ans[x.id].first;});sh='<div class="in"><p class="msg ok">'+(allFirst?'Yes.':'Got it.')+' Here is where the manual says it:</p>'+both.map(function(x){return quote(x.quote)+(x.note?'<p class="msg">'+esc(x.note)+'</p>':'');}).join('')+'<div class="row"><button type="button" class="go" id="sheetNext">'+esc(nx.textContent)+'</button></div></div>';}
 else if(act&&actA&&actA.no&&actA.no.length&&!actA.done&&hid!==act.id){sh='<div class="in"><p class="msg bad">Not yet. Hint: '+esc(act.hint)+'</p><div class="row"><button type="button" id="sheetHide">Try again</button></div></div>';}
 sheet.innerHTML=sh;sheet.hidden=!sh;document.body.classList.toggle('sheeted',!!sh);
 if(sh){var sn=el('sheetNext'),shh=el('sheetHide');if(sn)sn.onclick=function(){el('next').click();};if(shh)shh.onclick=function(){hid=act.id;render();};}
 // the answer opens right under the choices, never at the bottom of the window (Stephen, 12/27/2026). cfg.near: shared/lab/bench.js does it itself
 var said=null;if(sh&&!cfg.near){said=document.createElement('div');said.className='said';said.tabIndex=-1;said.style.cssText='margin-top:8px;outline:none';said.appendChild(sheet.firstChild);el(actCard).appendChild(said);sheet.hidden=true;}
 if(cfg.after)cfg.after(S,api);
 navUnder();navFocus();
 if(tapped&&!cfg.near)window.scrollTo(0,y0);tapped=false;
 if(said){var nav=document.querySelector('.bios-nav'),top=(nav?nav.getBoundingClientRect().bottom:60)+8,r=said.getBoundingClientRect(),over=Math.min(r.bottom+12-window.innerHeight,r.top-top);if(over>0)window.scrollBy(0,over);if(document.activeElement===document.body)said.focus({preventScroll:true});}
}
// Back and Next step stand right under the work when something else (a side column) comes after it, never far below that (Stephen, 12/27/2026)
var navRow=document.querySelector('main .nextrow'),navOn='';
function navHome(){if(!navRow||!stage.contains(navRow))return;var a=document.activeElement;navOn=navRow.contains(a)?a.id:'';stage.insertAdjacentElement('afterend',navRow);}
function navUnder(){
 if(!navRow||stage.contains(navRow))return;
 var q=el('qcard'),w=stage.querySelector('.card.bench')||(q&&(q.closest('.card')||q)),a=document.activeElement;if(!w)return;
 while(w.parentNode!==stage)w=w.parentNode;
 if(!w.nextElementSibling&&navRow.getBoundingClientRect().top-w.getBoundingClientRect().bottom<40)return;
 w.appendChild(navRow);if(navRow.contains(a))a.focus({preventScroll:true});}
function navFocus(){var f=navOn&&document.activeElement===document.body&&el(navOn);navOn='';if(f&&!f.disabled)f.focus({preventScroll:true});}
function bindKinds(){
 var st=STEPS[S.step];
 stage.querySelectorAll('[data-nest]').forEach(function(b){b.onclick=function(){var n=S.ord[S.step]|0,want=st.build.tiles[st.build.order?st.build.order[n]:n].id;
  if(b.getAttribute('data-nest')===want){S.ord[S.step]=n+1;save();render();}else{b.classList.add('no');if(!b.parentNode.querySelector('.msg')){var m=document.createElement('p');m.className='msg bad';m.textContent=st.build.wrong;b.parentNode.appendChild(m);}}};});
 stage.querySelectorAll('[data-k]').forEach(function(c){c.onchange=function(){S.ticks[c.getAttribute('data-k')]=c.checked;save();};});
 if(window.DrawBox)stage.querySelectorAll('[data-draw]').forEach(function(d){var k=d.getAttribute('data-draw');if(!k)return;S.sk=S.sk&&typeof S.sk==='object'?S.sk:{};DrawBox(d,{id:k,data:S.sk[k],name:'your slide',save:function(x){S.sk=S.sk||{};S.sk[k]=x;save();}});});
 stage.querySelectorAll('[data-hint]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-hint');S.hint[k]=(S.hint[k]|0)+1;save();var y=window.scrollY;render();window.scrollTo(0,y);};});
 stage.querySelectorAll('[data-prac]').forEach(function(b){b.onclick=function(){returning=false;pracStart(b.getAttribute('data-prac')==='all'?answered():quick());};});
 stage.querySelectorAll('[data-fix]').forEach(function(b){b.onclick=function(){returning=false;pracStart([byId(b.getAttribute('data-fix'))],1);};});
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
 if(S.prac){var P=S.prac;if(P.at>=P.q.length)pracClear();else{var x=byId(P.q[P.at][0]);remember(x);P.at++;if(P.fix&&P.at>=P.q.length)pracClear();}
  save();render();window.scrollTo(0,0);return;}
 var st=STEPS[S.step],items=list(S.step);
 if(learnOnly(st)){S.seen[S.step]=true;S.sub=0;save();render();window.scrollTo(0,0);return;}
 if(items.length&&S.sub<items.length-1){S.sub++;save();render();window.scrollTo(0,0);return;}
 if(st.kind==='retrieve'&&!S.retry){var miss=st.items.filter(function(x){var a=S.ans[x.id];return a&&a.first===false;}).map(function(x){return x.id;});if(miss.length){S.retry=miss;S.sub=items.length;save();render();window.scrollTo(0,0);return;}S.retry=[];}
 if(S.step<STEPS.length-1){S.step++;S.sub=0;save();render();window.scrollTo(0,0);}
 else{location.href=cfg.next;}
};
el('back').onclick=function(){
 if(S.prac){if(S.prac.at>0)S.prac.at--;else pracClear();save();render();window.scrollTo(0,0);return;}
 var st=STEPS[S.step];
 if(S.sub>0){S.sub--;}
 else if(S.seen[S.step]&&(st.learn||st.build)){S.seen[S.step]=false;}
 else if(S.step>0){S.step--;var n=list(S.step).length;S.sub=n?n-1:0;}
 save();render();window.scrollTo(0,0);};
var api={S:function(){return S;},STEPS:STEPS,save:save,render:render,go:function(i){pracClear();S.step=i;S.sub=0;save();render();window.scrollTo(0,0);},reset:function(){localStorage.removeItem(KEY);load();render();}};
window.__mastery=api;(Mastery.forgets=Mastery.forgets||[]).push(function(){hid='';nudged={};returning=false;});if(cfg.expose)window[cfg.expose]=api;
load();
// a link can open one step, and one thing in it: ?step=2&at=s2 (step 2, the item s2). Nothing is erased. The link is used up at the first tap
(function(){var m=/[?&]step=(\d+)/.exec(location.search),w=/[?&]at=([\w-]+)/.exec(location.search);if(!m||+m[1]<1||+m[1]>STEPS.length)return;
 pracClear();S.step=+m[1]-1;S.sub=0;if(w)S.at=w[1];else if(S.at!==undefined)S.at='';
 function used(){removeEventListener('pointerdown',used,true);removeEventListener('keydown',used,true);history.replaceState(history.state,'',location.pathname+location.hash);}
 addEventListener('pointerdown',used,true);addEventListener('keydown',used,true);})();
returning=answered().length>0;render();
// swimmers: a small creature swims inside the question card. Its flagellum beats (a wave runs down it). Tap it to send it away and see the manual fact.
// c = {name,img,w,rot0,axis,dir,cut,amp,waves,speed,fwd,fact}. w = display width of the cut-out. rot0 turns the picture so its tail lies along the axis.
// axis 'x' or 'y': the tail runs along it. dir -1 = the tail is at the low end, +1 = the high end. cut = where the rigid body ends (0 to 1).
if(cfg.swimmers){
 var still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),live=[],last=0,raf=0,toastT=0,dpr=Math.min(2,window.devicePixelRatio||1);
 document.body.insertAdjacentHTML('beforeend','<div id="swimBox" aria-hidden="false"></div><div id="swimToast" role="status" aria-live="polite" hidden></div>');
 var box=el('swimBox'),tb=el('swimToast');tb.onclick=function(){tb.hidden=true;};
 var sk=Math.min(1,Math.max(.62,innerWidth/460));
 cfg.swimmers.forEach(function(c,i){c.w=Math.round(c.w*sk);if(c.amp)c.amp=Math.max(1.2,c.amp*Math.sqrt(sk));prep(c,function(){spawn(c,i);});});
 el('back').insertAdjacentHTML('afterend','<button type="button" id="swimReset" aria-label="Reset the cells: bring them back">↻ Cells</button>');
 el('swimReset').onclick=function(){live.slice().forEach(function(w){away(w,true);});tb.hidden=true;curKey=spot();cfg.swimmers.forEach(function(c,i){if(c._h)spawn(c,i);});};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&live.length){live.slice().forEach(function(w){away(w,true);});}});
}
function prep(c,done){
 if(c.live){c._h=Math.round(c.w*.7);done();return;}
 var im=new Image();
 if(c.sheet){im.onload=function(){c._sheet=im;c._h=Math.round(c.w*c.fh/c.fw);done();};im.src=c.sheet;return;}
 im.onload=function(){
  var r=(c.rot0||0)*Math.PI/180,W0=im.width,H0=im.height,D=Math.ceil(Math.hypot(W0,H0)),t=document.createElement('canvas');t.width=D;t.height=D;
  var g=t.getContext('2d');g.translate(D/2,D/2);g.rotate(r);g.drawImage(im,-W0/2,-H0/2);
  var d=g.getImageData(0,0,D,D).data,x0=D,y0=D,x1=0,y1=0,x,y;
  for(y=0;y<D;y++)for(x=0;x<D;x++){if(d[(y*D+x)*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
  var cw=x1-x0+1,ch=y1-y0+1,sw=Math.round(c.w*dpr),sh=Math.round(sw*ch/cw),s=document.createElement('canvas');s.width=sw;s.height=sh;
  var q=s.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(t,x0,y0,cw,ch,0,0,sw,sh);
  c._src=s;c._h=Math.round(c.w*ch/cw);done();};
 im.src=c.img;
}
function spawn(c,i){
 var A=c.sheet||c.live?0:(c.amp||6),padX=c.axis==='y'?A:0,padY=c.axis==='x'?A:0,bw=c.w+2*padX,bh=c._h+2*padY,b=document.createElement('button');
 b.type='button';b.className='swimmer';b.tabIndex=-1;b.setAttribute('aria-label',c.name+' swimming. Tap to send it away.');b.style.width=bw+'px';b.style.height=bh+'px';
 var cv=document.createElement('canvas');cv.width=Math.round(bw*dpr);cv.height=Math.round(bh*dpr);cv.style.width='100%';cv.style.height='100%';b.appendChild(cv);box.appendChild(b);
 var w={c:c,b:b,cv:cv,g:cv.getContext('2d'),bw:bw,bh:bh,padX:padX*dpr,padY:padY*dpr,i:i,cx:-1,cy:-1,h:Math.random()*6.28,t:Math.random()*10,turn:0,init:false};
 if(c.live){
  // a crawling amoeba: the button is the tap target over the cell body, the canvas around it is big enough for the pseudopodia
  w.am=c.live.create({seed:11+i});w.s=c.w/150;w.side=Math.round(280*w.s);
  b.style.overflow='visible';cv.width=cv.height=Math.round(w.side*dpr);
  cv.style.cssText='position:absolute;pointer-events:none;width:'+w.side+'px;height:'+w.side+'px;left:'+(bw-w.side)/2+'px;top:'+(bh-w.side)/2+'px';
 }
 b.onclick=function(){away(w,false);};live.push(w);draw(w);
 if(!raf){last=0;raf=requestAnimationFrame(tick);}
}
function draw(w){
 var c=w.c,g=w.g;
 if(w.am){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w.cv.width,w.cv.height);g.setTransform(w.s*dpr,0,0,w.s*dpr,w.cv.width/2-w.am.x*w.s*dpr,w.cv.height/2-w.am.y*w.s*dpr);w.am.draw(g);return;}
 if(c.sheet){var nn=c.count,kk=still?0:Math.floor(w.t*(c.fps||10))%(2*nn-2),ix=kk<nn?kk:2*nn-2-kk,cl=c.cols;g.clearRect(0,0,w.cv.width,w.cv.height);g.drawImage(c._sheet,(ix%cl)*c.fw,Math.floor(ix/cl)*c.fh,c.fw,c.fh,0,0,w.cv.width,w.cv.height);return;}
 var src=c._src,sw=src.width,sh=src.height,cut=c.cut||.3,dir=c.dir||1,A=(still?0:(c.amp||6))*dpr,wv=c.waves||1.5,om=14,ph=w.t*om;
 g.clearRect(0,0,w.cv.width,w.cv.height);
 if(!A){g.drawImage(src,w.padX,w.padY);return;}
 var n=c.axis==='y'?sh:sw,k,u,f,off;
 for(k=0;k<n;k+=2){
  f=k/n;u=dir>0?(f-cut)/(1-cut):(cut-f)/cut;u=u>0?Math.pow(u,1.25):0;off=A*u*Math.sin(6.2832*wv*u-ph);
  if(c.axis==='y')g.drawImage(src,0,k,sw,2,w.padX+off,w.padY+k,sw,2);
  else g.drawImage(src,k,0,2,sh,w.padX+k,w.padY+off,2,sh);
 }
}
function area(){
 var card=document.querySelector('#stage .card')||el('stage'),r=card.getBoundingClientRect(),nav=document.querySelector('nav.bios-nav'),nb=nav?nav.getBoundingClientRect().bottom:0;
 var t=Math.max(r.top,nb,0),sd=card.querySelector('.said'),bt=Math.min(sd?sd.getBoundingClientRect().top:r.bottom,innerHeight),l=Math.max(r.left,0),rt=Math.min(r.right,innerWidth);
 return {x:l,y:t,w:Math.max(0,rt-l),h:Math.max(0,bt-t),visible:bt>t+20&&rt>l+20};
}
var curKey=null;
function spot(){return S.step+':'+S.sub+(S.prac?':P'+S.prac.at:'');}
function tick(now){
 var key=spot();if(curKey===null)curKey=key;else if(key!==curKey){curKey=key;live.slice().forEach(function(w){away(w,true);});}
 var dt=last?Math.min(.05,(now-last)/1000):0;last=now;var a=area();
 box.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.w+'px;height:'+a.h+'px;display:'+(a.visible?'block':'none');
 live.forEach(function(w){
  var c=w.c,rad=.5*Math.max(w.bw,w.bh)*.95,minx=rad,maxx=Math.max(rad,a.w-rad),miny=rad,maxy=Math.max(rad,a.h-rad);
  if(!w.init){w.cx=minx+Math.random()*(maxx-minx);w.cy=miny+Math.random()*(maxy-miny);w.init=true;if(w.am)w.am.shift(w.cx/w.s-w.am.x,w.cy/w.s-w.am.y);}
  if(w.am){
   // it is never slid around: it is where its own crawling has taken it
   if(!a.visible)return;
   var in_=50;if(!still)w.am.step(dt,{x0:in_,y0:in_,x1:Math.max(in_+1,a.w/w.s-in_),y1:Math.max(in_+1,a.h/w.s-in_)});
   var nx=Math.min(a.w,Math.max(0,w.am.x*w.s)),ny=Math.min(a.h,Math.max(0,w.am.y*w.s));
   if(Math.abs(nx-w.am.x*w.s)>1||Math.abs(ny-w.am.y*w.s)>1)w.am.shift(nx/w.s-w.am.x,ny/w.s-w.am.y);   // the card changed size
   w.cx=nx;w.cy=ny;draw(w);w.b.style.transform='translate('+(nx-w.bw/2).toFixed(1)+'px,'+(ny-w.bh/2).toFixed(1)+'px)';return;
  }
  if(!still){
   w.t+=dt;w.turn+=(-w.turn*1.2+(Math.random()-.5)*8)*dt;w.h+=w.turn*dt;
   if((maxx-minx)>1.6*(maxy-miny))w.h-=0.8*Math.sin(2*w.h)*dt;else if((maxy-miny)>1.6*(maxx-minx))w.h+=0.8*Math.sin(2*w.h)*dt;
   var sp=(c.speed||58)*(.75+.25*Math.sin(w.t*.9+w.i*2));w.cx+=Math.cos(w.h)*sp*dt;w.cy+=Math.sin(w.h)*sp*dt;
   if(w.cx<minx||w.cx>maxx||w.cy<miny||w.cy>maxy){w.cx=Math.min(maxx,Math.max(minx,w.cx));w.cy=Math.min(maxy,Math.max(miny,w.cy));w.h=Math.atan2((miny+maxy)/2-w.cy,(minx+maxx)/2-w.cx)+(Math.random()-.5)*1.4;w.turn=0;}
   draw(w);
  }else{w.cx=Math.min(maxx,Math.max(minx,w.cx));w.cy=Math.min(maxy,Math.max(miny,w.cy));}
  var rot=c.norot?0:w.h*180/Math.PI-(c.fwd||0)+(still?0:Math.sin(w.t*5)*4);
  w.b.style.transform='translate('+(w.cx-w.bw/2).toFixed(1)+'px,'+(w.cy-w.bh/2).toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg)';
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

/* The cube, moving: where the surface area, volume and ratio formulas come from.
 * Drawn like textbook Figure 6.7 (media/cube/surface-volume-l.jpg), with a 3 cm cube, because students work out 2, 4 and 8 cm themselves.
 *   CubeShow.mount(box, {go, done, doneText, only:'sa'|'v'|'r', words:true})
 * words = teach the formula in words, no numbers. Without it: the same formula with the values plugged in.
 * Used by cube-formula.js: words while learning, values behind "See an example" beside the numbers. Saves nothing.
 * With reduced motion nothing plays by itself: each tap shows the next picture. */
(function(){
'use strict';
var N=3,C={l:'#b3261e',w:'#1a56b0',h:'#7a2fa0',n:'#000'},TOP='#fddfb5',LEFT='#fdce8a',RIGHT='#d89a5f',SKIN='#fff0a8';
var IMG=(document.currentScript?document.currentScript.src:'').replace(/[^\/]*$/,'')+'media/cube/surface-volume-l.jpg';
// each part: the formula pieces, then the beats [caption, pieces shown, ms]
var P={
 sa:{tab:'Surface area',bg:'#fff0cf',name:'Surface area',bits:[['length','3','l'],['width','3','w'],['number of sides','6','n']],op:'×',ans:'54 cm²',beats:[
  ['Surface area is all the outside. Start with one side.',0,2200],
  ['This side is 3 cm long.',1,1700],
  ['It is 3 cm wide. One side = 3 × 3 = 9 cm².',2,2800],
  ['How many sides are there? Turn the cube and count.',2,8500],
  ['There are 6 sides, all the same.',3,2200],
  ['9 cm² × 6 sides = 54 cm².',4,1200]]},
 v:{tab:'Volume',bg:'#cfe8f5',name:'Volume',bits:[['length','3','l'],['width','3','w'],['height','3','h']],op:'×',ans:'27 cm³',beats:[
  ['Volume is all the space inside. Fill it with 1 cm blocks.',0,2200],
  ['Length: 3 blocks in a row.',1,2000],
  ['Width: 3 rows. One layer = 3 × 3 = 9 blocks.',2,2800],
  ['Height: 3 layers.',3,3000],
  ['9 blocks × 3 layers = 27 blocks = 27 cm³.',4,1200]]},
 r:{tab:'Ratio',bg:'#e8e7d8',name:'Ratio',bits:[['surface area','54','n'],['volume','27','n']],op:'÷',ans:'2 : 1',beats:[
  ['The inside: 27 blocks.',0,1800],
  ['The outside: 54 squares. Share them among the blocks.',2,4600],
  ['Each block gets 2 squares. The ratio is 2 : 1.',3,1200]]}
};
// the same pictures while the formula is taught: words only
var T={
 beats:{
  sa:[['Surface area is all the outside. Start with one side.',0,2400],['The side has a length…',1,1700],['…and a width. Length × width = the area of one side.',2,3000],
   ['How many sides are there? Turn the cube and count.',2,8500],['There are 6 sides, all the same.',3,2200],['One side × the number of sides = all the outside.',3,1200]],
  v:[['Volume is all the space inside. Fill it with blocks.',0,2400],['Length: one row of blocks.',1,2000],['Width: more rows make one layer.',2,2800],
   ['Height: more layers fill the cube.',3,3000],['Length × width × height = all the space inside.',3,1200]],
  r:[['The blocks are the volume, the inside.',0,2200],['The squares are the surface area. Share them among the blocks.',2,4600],['How much outside does each block get? Divide to find out.',3,1200]]}};
var KEYS=['sa','v','r'],words=false;
function cm(){return words?'':' 3 cm';}
function css(){
 if(document.getElementById('csStyle'))return;
 var s=document.createElement('style');s.id='csStyle';
 s.textContent='.cs{background:#fff;color:#000;border:1px solid #9aa89d;border-radius:10px;padding:10px;max-width:560px;margin:0 auto;text-align:left}.cs p{margin:0;color:#000}'+
 '.cs-in{display:grid;gap:8px}.cs-pic svg{display:block;width:100%;max-width:300px;height:auto;margin:0 auto}.cs-cap{min-height:3em;font-weight:700;line-height:1.5}'+
 '@media(min-width:600px){.cs-in{grid-template-columns:minmax(0,300px) minmax(150px,1fr);gap:14px;align-items:center}}'+
 '.cs-f{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;border-radius:8px;padding:6px 10px;margin:8px 0;font-weight:700}'+
 '.cs-f>b{flex:0 0 100%;color:#000}.cs-g{display:inline-flex;gap:8px}.cs-b{display:inline-flex;flex-direction:column;align-items:center;line-height:1.25}.cs-b b{font-size:1.25em;color:inherit}'+
 '.cs .cs-off{visibility:hidden}.cs .cs-row [data-cs=play]{min-width:6.4em}.cs .cs-row.cs-tabs button{padding:6px 10px}@media(max-width:599px){.cs .cs-tabs{gap:5px}.cs .cs-row.cs-tabs button{padding:6px 7px}.cs-gap{display:none}}'+
 '.cs-row{display:flex;flex-wrap:wrap;gap:8px}.cs .cs-row button{width:auto;min-height:44px;margin:0;padding:6px 14px;border:2px solid #2f5a3c;border-radius:9px;background:#fff;color:#000;font:inherit;font-weight:700;cursor:pointer}'+
 '.cs .cs-row button[aria-pressed=true]{background:#dcebdf}.cs .cs-row button.cs-go{background:#0b4d2c;border-color:#0b4d2c;color:#fff}.cs .cs-row button:focus-visible{outline:3px solid #b36b00;outline-offset:2px}'+
 '.cs-tabs{margin-bottom:8px}.cs details{margin-top:8px}.cs summary{cursor:pointer;font-weight:700;color:#000;min-height:32px}.cs details img{display:block;width:100%;max-width:480px;height:auto;margin:6px auto 0}';
 document.head.appendChild(s);}
function mix(a,b,t){return a+(b-a)*t;}
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function part(t,from,to){return Math.max(0,Math.min(1,(t-from)/(to-from)));}
function text(x,y,t,fill,size,anchor){return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" fill="'+fill+'" font-size="'+(size||15)+'" font-weight="700" text-anchor="'+(anchor||'middle')+'">'+t+'</text>';}
// a camera: yaw 45 and tilt 35 is the textbook's corner view, yaw 0 and tilt 90 looks straight down
function camera(yaw,tilt,k,cx,cy){
 var a=yaw*Math.PI/180,e=tilt*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
 return function(p){var X=p[0]*ca-p[1]*sa,d=p[0]*sa+p[1]*ca;return [cx+k*X,cy-k*(d*se+p[2]*ce),p[2]*se-d*ce];};}
function poly(pts,fill,extra){return '<polygon points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ')+'" fill="'+fill+'" stroke="#000" stroke-width="1.6" stroke-linejoin="round" '+(extra||'')+'/>';}
function seg(a,b,color,w){return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';}
// surface area: the cube never opens (Stephen 12/28). It turns to show its 4 sides around, then tips to show the bottom
// each side: a corner, two edge directions, the way it faces, its color
var h5=.5,FACES=[[[-h5,-h5,h5],[1,0,0],[0,1,0],[0,0,1],TOP],[[-h5,-h5,-h5],[0,1,0],[0,0,1],[-1,0,0],LEFT],[[-h5,-h5,-h5],[1,0,0],[0,0,1],[0,-1,0],RIGHT],
 [[h5,-h5,-h5],[0,1,0],[0,0,1],[1,0,0],LEFT],[[-h5,h5,-h5],[1,0,0],[0,0,1],[0,1,0],RIGHT],[[-h5,-h5,-h5],[1,0,0],[0,1,0],[0,0,-1],TOP]];
function pose(t){return [45-180*ease(part(t,.2,.64)),35.26-70.52*ease(part(t,.7,.96))];}
function facing(f,a){var y=a[0]*Math.PI/180,e=a[1]*Math.PI/180,n=f[3];return n[2]*Math.sin(e)-(n[0]*Math.sin(y)+n[1]*Math.cos(y))*Math.cos(e);}
// when each side is counted: the 3 you see first, one by one, then each new one as it comes round
var COUNT=FACES.map(function(f,i){for(var t=[.03,.09,.15][i]||.2;t<1;t+=.01)if(facing(f,pose(t))>.4)return t;return 1;});
var NTH=COUNT.map(function(x){return 1+COUNT.filter(function(y){return y<x;}).length;});
function add(p,a,x,b,y){return [p[0]+a[0]*x+b[0]*y,p[1]+a[1]*x+b[1]*y,p[2]+a[2]*x+b[2]*y];}
function drawSA(b,t){
 var at=b<3?0:b>3?1:t,a=pose(at),cam=camera(a[0],a[1],b<3?104:mix(104,98,ease(part(at,0,.15))),150,b<3?112:mix(112,100,ease(part(at,0,.15)))),out='',i;
 FACES.forEach(function(f,k){
  var see=facing(f,a),q=function(x,y){return cam(add(f[0],f[1],x,f[2],y));},lit=b>=3&&COUNT[k]<=at,mid=q(.5,.5);
  if(see<.01)return;
  out+=poly([q(0,0),q(1,0),q(1,1),q(0,1)],lit||(k===0&&b<3)?(f[4]===LEFT?'#ffe48a':f[4]===RIGHT?'#f2cb5e':SKIN):f[4]);   // yellow = surface: the side being measured, then every side as it is counted
  if((k===0&&b>=2)||b>=3)for(i=1;i<N;i++)out+=seg(q(i/N,0),q(i/N,1),'#00000066',1)+seg(q(0,i/N),q(1,i/N),'#00000066',1);
  if(lit&&see>.3)out+='<circle cx="'+mid[0].toFixed(1)+'" cy="'+mid[1].toFixed(1)+'" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/>'+text(mid[0],mid[1]+6,NTH[k],'#000',18);});
 if(b>=3)for(i=1;i<=6;i++){var on=COUNT[NTH.indexOf(i)]<=at,x=63+(i-1)*30;   // the tally, so the sides that turned away still count
  out+='<rect x="'+x+'" y="200" width="24" height="24" rx="3" fill="'+(on?SKIN:'#fff')+'" stroke="#000" stroke-width="1.5"'+(on?'':' stroke-dasharray="4 3"')+'/>'+(on?text(x+12,218,i,'#000',16):'');}
 if(b<3){
  var L=cam([-.5,.5,.5]),T=cam([.5,.5,.5]),R=cam([.5,-.5,.5]);
  if(b>=1)out+=seg(L,T,C.l,5)+text((L[0]+T[0])/2-8,(L[1]+T[1])/2-26,words?'':'length',C.l,15,'end')+text((L[0]+T[0])/2-8,(L[1]+T[1])/2-9,words?'length':'3 cm',C.l,15,'end');
  if(b>=2)out+=seg(T,R,C.w,5)+text((R[0]+T[0])/2+8,(R[1]+T[1])/2-26,words?'':'width',C.w,15,'start')+text((R[0]+T[0])/2+8,(R[1]+T[1])/2-9,words?'width':'3 cm',C.w,15,'start');}
 return out;}
// volume: 1 cm blocks go in, a row, then a layer, then the layers above
function drawV(b,t){
 var cam=camera(45,35.26,104,150,112),h=.5,out='',list=[],n=b<1?0:b===1?Math.ceil(part(t,0,.7)*3):b===2?3+Math.ceil(part(t,.05,.75)*6):b===3?9+Math.ceil(part(t,.05,.85)*18):27;
 var ghost=function(a,z){var p=cam(a),q=cam(z);return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="#000" stroke-width="1.5" stroke-dasharray="5 4"/>';};
 var c=[[-h,-h],[h,-h],[h,h],[-h,h]];
 if(n<27)c.forEach(function(p,i){var q=c[(i+1)%4];out+=ghost([p[0],p[1],-h],[q[0],q[1],-h])+ghost([p[0],p[1],-h],[p[0],p[1],h]);});
 for(var i=0;i<n;i++)list.push([i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
 list.sort(function(a,z){return (a[2]-z[2])||((z[0]+z[1])-(a[0]+a[1]));});
 list.forEach(function(k){
  var g=.012,x=-h+k[0]/N+g,y=-h+k[1]/N+g,z=-h+k[2]/N+g,s=1/N-2*g,q=function(i,j,m){return cam([x+i*s,y+j*s,z+m*s]);};
  out+=poly([q(0,0,0),q(0,1,0),q(0,1,1),q(0,0,1)],LEFT)+poly([q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1)],RIGHT)+poly([q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1)],TOP);});
 c.forEach(function(p,i){var q=c[(i+1)%4];out+=n===27?'':ghost([p[0],p[1],h],[q[0],q[1],h]);});
 var B=cam([-h,-h,-h]),R=cam([h,-h,-h]),L=cam([-h,h,-h]),U=cam([-h,h,h]);
 if(b>=1)out+=seg(B,R,C.l,5)+text((B[0]+R[0])/2+10,(B[1]+R[1])/2+19,'length'+cm(),C.l,15,'start');
 if(b>=2)out+=seg(B,L,C.w,5)+text((B[0]+L[0])/2-10,(B[1]+L[1])/2+19,'width'+cm(),C.w,15,'end');
 if(b>=3)out+=seg(L,U,C.h,5)+text(L[0]-8,(L[1]+U[1])/2-3,'height',C.h,15,'end')+text(L[0]-8,(L[1]+U[1])/2+14,cm().trim(),C.h,15,'end');
 return out;}
// ratio: 54 squares shared among 27 blocks
function drawR(b,t){
 var out='',i,k,x,y,n=b<1?0:b>1?54:part(t,.08,.92)*54;
 for(i=0;i<27;i++){
  x=11+(i%9)*32;y=22+Math.floor(i/9)*72;
  out+=poly([[x,y],[x+16,y],[x+16,y+16],[x,y+16]],LEFT)+poly([[x,y],[x+7,y-7],[x+23,y-7],[x+16,y]],TOP)+poly([[x+16,y],[x+23,y-7],[x+23,y+9],[x+16,y+16]],RIGHT);
  for(k=0;k<2;k++){var p=ease(Math.min(1,(n-(k*27+i))/5));if(b>1)p=1;
   if(p>0)out+='<rect x="'+(x+k*13-1).toFixed(1)+'" y="'+(y+21-(1-p)*24).toFixed(1)+'" width="11" height="11" fill="'+SKIN+'" stroke="#000" stroke-width="1.4" opacity="'+p.toFixed(2)+'"/>';}}
 return out;}
var DRAW={sa:drawSA,v:drawV,r:drawR},SAY={sa:'A cube that turns to show its 6 equal sides',v:'A 3 cm cube filled with 27 blocks of 1 cubic centimeter',r:'27 blocks, each with 2 squares of surface'};
function mount(box,o){
 css();
 var keys=o.only?[o.only]:KEYS,at=0,beat=0,t=0,on=false,last=0,still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 function q(x){return box.querySelector(x);}
 function now(){var k=keys[at],p=P[k];return o.words?{tab:p.tab,bg:p.bg,name:p.name,bits:p.bits,op:p.op,ans:'',beats:T.beats[k]}:p;}
 function end(){return beat===now().beats.length-1&&t>=1;}
 function paint(){
  var p=now(),shown=p.beats[beat][1];
  words=!!o.words;   // two shows can be on one page
  q('.cs-pic svg').innerHTML=DRAW[keys[at]](beat,t);
  if(q('.cs-cap').textContent!==p.beats[beat][0])q('.cs-cap').textContent=p.beats[beat][0];
  box.querySelectorAll('[data-bit]').forEach(function(x){x.classList.toggle('cs-off',+x.getAttribute('data-bit')>=shown);});
  var b=q('[data-cs=play]'),label=end()?'↺ Again':still?'Next picture':on?'⏸ Pause':'▶ Play';
  if(b.textContent!==label)b.textContent=label;}
 function tick(ts){
  if(!box.isConnected||!q('.cs-pic'))return;
  if(!on)return;
  t+=Math.min(60,last?ts-last:16)/now().beats[beat][2];last=ts;
  if(t>=1){if(beat<now().beats.length-1){beat++;t=0;}else{t=1;on=false;}}
  paint();if(on)requestAnimationFrame(tick);}
 function play(){if(still){t=1;paint();return;}on=true;last=0;paint();requestAnimationFrame(tick);}
 function open(focus){
  var p=now(),more=at<keys.length-1;beat=0;t=0;on=false;
  box.innerHTML='<div class="cs">'+(keys.length>1?'<div class="cs-row cs-tabs" role="group" aria-label="Choose what to watch">'+keys.map(function(k,i){return '<button type="button" data-tab="'+i+'" aria-pressed="'+(i===at)+'">'+P[k].tab+'</button>';}).join('')+'</div>':'')+
   '<div class="cs-in"><div class="cs-pic"><svg viewBox="0 0 300 226" role="img" aria-label="'+SAY[keys[at]]+'"></svg></div><div><p class="cs-cap" aria-live="polite"></p></div></div>'+
   '<div class="cs-f" style="background:'+p.bg+'"><b>'+p.name+' =</b>'+p.bits.map(function(b,i){return '<span class="cs-g" data-bit="'+i+'">'+(i?'<span class="cs-b"><span>'+p.op+'</span>'+(o.words?'':'<b>'+p.op+'</b>')+'</span>':'')+'<span class="cs-b" style="color:'+C[b[2]]+'"><span>'+b[0]+'</span>'+(o.words?'':'<b>'+b[1]+'</b>')+'</span></span>';}).join('')+
   (o.words?(keys[at]==='r'?'<span class="cs-g" data-bit="'+p.bits.length+'"><span class="cs-b"><span>to 1</span></span></span>':''):'<span class="cs-g" data-bit="'+p.bits.length+'"><span class="cs-b"><span class="cs-gap">&nbsp;</span><b>= '+p.ans+'</b></span></span>')+'</div>'+
   '<div class="cs-row"><button type="button" data-cs="play"></button><button type="button" class="cs-go" data-cs="next">'+(more?'Next: '+P[keys[at+1]].tab:o.doneText||'Now I will try')+'</button></div>'+
   (keys[at]==='r'&&o.words?'<details><summary>The same formulas in your textbook (Figure 6.7)</summary><img src="'+IMG+'" loading="lazy" width="960" height="823" alt="Textbook Figure 6.7. Total surface area is height times width of all box sides times number of boxes. Total volume is height times width times length times number of boxes. Surface-to-volume ratio is surface area divided by volume. One small cube: 6, 1 and 6. One large cube with sides of 5: 150, 125 and 1.2. The large cube cut into 125 small cubes: 750, 125 and 6."></details>':'')+'</div>';
  box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){at=+b.getAttribute('data-tab');open('[data-tab="'+at+'"]');};});
  q('[data-cs=play]').onclick=function(){
   if(end()){beat=0;t=0;return play();}
   if(still){beat++;t=1;return paint();}
   if(on){on=false;paint();}else play();};
  q('[data-cs=next]').onclick=function(){on=false;if(more){at++;open('[data-cs=play]');}else o.done();};
  if(focus)q(focus).focus({preventScroll:true});
  play();}
 open(o.focus?'[data-cs=play]':'');}
window.CubeShow={mount:mount};
})();

/* The cubes, moving: where the surface area, volume and ratio formulas come from.
 * The three cubes of textbook Figure 6.7 (media/cube/surface-volume-l.jpg): one small cube (side 1), one big cube (side 5),
 * and the big cube cut into 125 small cubes. Students work out 2, 4 and 8 cm themselves, so no answer is given away.
 *   CubeShow.mount(box, {go, done, doneText, only:'sa'|'v'|'r', words:true})
 * write(cube, host, passed, task) + written = cubes already written: after each cube the formula pops in, then the student writes it
 * in words, plugs in that cube's numbers, calculates and checks, before the next cube (Stephen, 12/28).
 * Jump anywhere (Stephen, 12/31): the three cubes are always open, and "Jump to" opens any part of a cube, also typing the words
 * or only the numbers. written = list of the cubes already written, in any order. A cube counts as written after its own task;
 * the numbers alone, with the words given, count on cube 2 only.
 * words = teach the formula in words, no numbers. Without it: the same formula with the textbook's numbers plugged in.
 * Used by cube-formula.js: words while learning, values behind "See an example" beside the numbers. Saves nothing.
 * The button to tap next pulses (../../shared/nudge.css).
 * One sentence at a time: the picture moves, then waits for "Got it" (Stephen, 12/29: a slow reader sets the pace).
 * With reduced motion nothing moves: each "Got it" shows the next picture. */
(function(){
'use strict';
var C={l:'#b3261e',w:'#1a56b0',h:'#7a2fa0',n:'#000'},TOP='#fddfb5',LEFT='#fdce8a',RIGHT='#d89a5f',SKIN='#fff0a8';
var HERE=(document.currentScript?document.currentScript.src:'').replace(/[^\/]*$/,''),IMG=HERE+'media/cube/surface-volume-l.jpg';
if(!document.querySelector('link[href*="nudge.css"]')){var ln=document.createElement('link');ln.rel='stylesheet';ln.href=HERE+'../../shared/nudge.css';document.head.appendChild(ln);}
// the three situations of Figure 6.7
var BOXES=['Small','Big','Big, cut up'];
var P={
 sa:{tab:'Surface area',bg:'#fff0cf',name:'Surface area',op:['×','×','×'],
  bits:[['length','l'],['width','w'],['number of sides','n'],['number of boxes','n']],
  val:[['1','1','6','1'],['5','5','6','1'],['1','1','6','125']],ans:['6','150','750']},
 v:{tab:'Volume',bg:'#cfe8f5',name:'Volume',op:['×','×','×'],
  bits:[['length','l'],['width','w'],['height','h'],['number of boxes','n']],
  val:[['1','1','1','1'],['5','5','5','1'],['1','1','1','125']],ans:['1','125','125']},
 r:{tab:'Ratio',bg:'#e8e7d8',name:'Ratio',op:['÷'],
  bits:[['surface area','n'],['volume','n']],
  val:[['6','1'],['150','125'],['750','125']],ans:['6 : 1','1.2 : 1','6 : 1']}
};
// each beat: [caption in words, caption with numbers, formula pieces shown, ms]
var B={
 sa:[[['Small cube. Surface area is all the outside. Start with one side.','Small cube. Each side is 1 long.',0,2400],['The side has a length…','This side is 1 long.',1,1700],
   ['…and a width. Length × width = the area of one side.','It is 1 wide. One side = 1 × 1 = 1.',2,3000],['How many sides are there? Turn the cube and count.','Turn the cube and count the sides.',2,8500],
   ['There are 6 sides, all the same.','There are 6 sides, all the same.',3,2200],['One side × the number of sides × 1 box = all the outside.','1 × 6 sides × 1 box = 6.',5,1800]],
  [['Now a big cube. Start with one side again.','Big cube. Each side is 5 long.',0,2200],['Its length is longer.','This side is 5 long.',1,1500],
   ['Its width too. One side is much bigger.','It is 5 wide. One side = 5 × 5 = 25.',2,2600],['Count the sides again.','Count the sides again.',2,5000],
   ['Still 6 sides.','Still 6 sides.',3,1800],['Still 1 box. Bigger sides, so more outside.','25 × 6 sides × 1 box = 150.',5,1800]],
  [['Now cut the big cube into small cubes.','Cut the big cube into 125 small cubes.',0,3600],['Look at ONE small box: length × width × number of sides.','One small box: 1 × 1 × 6 = 6.',3,3200],
   ['Every box has its own outside. So multiply by the number of boxes.','There are 125 boxes, each with 6.',4,4200],['Much more surface than the 1 big cube.','6 × 125 boxes = 750. The 1 big cube had 150.',5,1200]]],
 v:[[['Small cube. Volume is all the space inside. It holds one block.','Small cube. It holds one block.',0,2400],['Length: one block.','Length: 1.',1,1700],
   ['Width: one block.','Width: 1.',2,1700],['Height: one block.','Height: 1.',3,1700],['Length × width × height × 1 box = all the space inside.','1 × 1 × 1 × 1 box = 1.',5,1800]],
  [['Now the big cube. It is one solid cube.','Big cube. One solid cube.',0,2400],['Its length is longer.','Length: 5.',1,1700],
   ['Its width is longer.','Width: 5.',2,1700],['Its height too.','Height: 5.',3,1700],
   ['Length × width × height × 1 box = all the space inside.','5 × 5 × 5 × 1 box = 125.',5,1800]],
  [['Cut the big cube into small cubes.','Cut the big cube into 125 small cubes.',0,3600],['One small box: length × width × height.','One small box: 1 × 1 × 1 = 1.',3,3000],
   ['Then multiply by the number of boxes.','There are 125 boxes.',4,3000],['The blocks only moved apart. Same volume as the 1 big cube.','1 × 125 boxes = 125. Same as the 1 big cube.',5,1200]]],
 r:[[['Small cube. The inside: one block.','Small cube. The inside: 1.',0,2000],['The outside: all its squares belong to that one block.','The outside: 6. All for one block.',2,4200],
   ['Ratio: how much outside each block gets. Divide to find out.','6 ÷ 1 = 6. The ratio is 6 : 1.',3,1200]],
  [['Big cube. Solid, with a lot inside.','Big cube. The inside: 125.',0,2200],['Share the outside over all the inside. Each part inside gets only a little.','The outside: 150. Each 1 inside gets just over 1 square.',2,4600],
   ['A big cube has little surface for its volume.','150 ÷ 125 = 1.2. The ratio is 1.2 : 1.',3,1200]],
  [['Cut up. Every block stands alone.','Cut up into 125 boxes. The inside is still 125.',0,2600],['Each block has all its squares again.','The outside: 750. Each block gets 6.',2,4200],
   ['Small cells have more surface for their volume.','750 ÷ 125 = 6. The ratio is 6 : 1.',3,1200]]]};
// the beats where something moves, for each cube. The others are only a sentence, so "Got it" comes at once
var MOVES={sa:[[1,2,3],[1,2,3],[0,2]],v:[[1,2,3],[1,2,3],[0]],r:[[1],[1],[0,1]]},DRAWS={1:1600,2:1600};
// the parts of each cube: [button, the beat it starts at]. The writing parts come after these
var CUTUP=[['Cut it',0],['One box',1],['All boxes',2],['Formula',3]];
var PARTS={sa:[[['Start',0],['Length',1],['Width',2],['Sides',3],['Formula',5]],[['Start',0],['Length',1],['Width',2],['Sides',3],['Formula',5]],CUTUP],
 v:[[['Start',0],['Length',1],['Width',2],['Height',3],['Formula',4]],[['Start',0],['Length',1],['Width',2],['Height',3],['Formula',4]],CUTUP],
 r:[[['Inside',0],['Outside',1],['Ratio',2]],[['Inside',0],['Outside',1],['Ratio',2]],[['Cut it',0],['Outside',1],['Ratio',2]]]};
var TASKS=[['words','Type words'],['numbers','Type numbers']];
var KEYS=['sa','v','r'],words=false;
function css(){
 if(document.getElementById('csStyle'))return;
 var s=document.createElement('style');s.id='csStyle';
 s.textContent='.cs{background:#fff;color:#000;border:1px solid #9aa89d;border-radius:10px;padding:10px;max-width:560px;margin:0 auto;text-align:left}.cs p{margin:0;color:#000}'+
 '.cs-in{display:grid;gap:8px}.cs-pic svg{display:block;width:100%;max-width:300px;height:auto;margin:0 auto}.cs-cap{min-height:3em;font-weight:700;line-height:1.5}'+
 '@media(min-width:600px){.cs-in{grid-template-columns:minmax(0,300px) minmax(150px,1fr);gap:14px;align-items:center}}'+
 '.cs-f{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;border-radius:8px;padding:6px 10px;margin:8px 0;font-weight:700}'+
 '.cs-f>b{flex:0 0 100%;color:#000}.cs-g{display:inline-flex;gap:8px}.cs-b{display:inline-flex;flex-direction:column;align-items:center;line-height:1.25}.cs-b b{font-size:1.25em;color:inherit}'+
 '.cs .cs-off{visibility:hidden}.cs .cs-row [data-cs=play]{min-width:6.4em}.cs .cs-row.cs-tabs button{padding:6px 10px}@media(max-width:599px){.cs .cs-tabs{gap:5px}.cs .cs-row.cs-tabs button{padding:6px 7px}.cs-gap,.cs-parts>b{display:none}.cs .cs-row.cs-parts{gap:4px}.cs .cs-row.cs-parts button{padding:6px 5px!important;font-size:.82em!important}}'+
 '.cs-row.cs-parts{align-items:center;gap:5px;margin-bottom:8px}.cs .cs-row.cs-parts button{padding:6px 8px;font-size:.85em;border-color:#5d7f66}.cs-boxes .cs-did::after{content:" \\2713"}'+
 '.cs-row.cs-boxes{margin-bottom:8px;gap:5px}.cs .cs-row.cs-boxes button{padding:6px 7px;font-size:.9em}.cs .cs-row button:disabled{opacity:.55;cursor:default}'+
 '.cs-row{display:flex;flex-wrap:wrap;gap:8px}.cs .cs-row button{width:auto;min-height:44px;margin:0;padding:6px 14px;border:2px solid #2f5a3c;border-radius:9px;background:#fff;color:#000;font:inherit;font-weight:700;cursor:pointer}'+
 '.cs .cs-row button[aria-pressed=true]{background:#dcebdf}.cs .cs-row button.cs-go{background:#0b4d2c;border-color:#0b4d2c;color:#fff}.cs .cs-row button:focus-visible{outline:3px solid #b36b00;outline-offset:2px}'+
 '.cs .cs-got{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0;border:0;background:none;color:#000;font:inherit;cursor:pointer}.cs .cs-got span{display:inline-block;padding:3px 12px;border:2px solid #000;border-radius:14px;background:#FFD100;font-size:.85em;font-weight:700}.cs .cs-got:focus-visible{outline:3px solid #b36b00}'+
 '.cs.cs-writing .cs-got{display:none}.cs-pop .cs-g{animation:csPop .5s ease both}@keyframes csPop{0%{opacity:0;transform:translateY(-14px) scale(1.5)}100%{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.cs-pop .cs-g{animation:none}}'+
 '.cs.cs-writing .cs-cap,.cs.cs-writing .cs-f,.cs.cs-writing .cs-main{display:none}.cs.cs-writing.cs-keep .cs-f{display:flex}.cs-hot{background:#FFD100;border-radius:6px;padding:0 5px}.cs-write:empty{display:none}.cs-write{margin-top:8px}.cs .cs-write .cf-line button:not(.go){min-height:44px;margin:0;padding:6px 14px;border:2px solid #0b4d2c;border-radius:9px;background:#0b4d2c;color:#fff;font:inherit;font-weight:700;cursor:pointer}'+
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
function poly(pts,fill,line){return '<polygon points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ')+'" fill="'+fill+'" stroke="#000" stroke-width="'+(line||1.6)+'" stroke-linejoin="round"/>';}
function seg(a,b,color,w){return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';}
var PLAIN=[LEFT,RIGHT,TOP],LIT=['#ffe48a','#f2cb5e',SKIN];
// the first n blocks of a cube cut M x M x M, pushed apart by gap. Back ones drawn first
function blocks(cam,M,n,gap,color){
 var list=[],i,out='',line=M>1?.9:1.6;
 for(i=0;i<n;i++)list.push([i%M,Math.floor(i/M)%M,Math.floor(i/(M*M)),i]);
 list.sort(function(a,z){return (a[2]-z[2])||((z[0]+z[1])-(a[0]+a[1]));});
 list.forEach(function(k){
  var g=M>1?.004:0,s=1/M-2*g,x=(k[0]-(M-1)/2)/M*(1+gap)-s/2,y=(k[1]-(M-1)/2)/M*(1+gap)-s/2,z=(k[2]-(M-1)/2)/M*(1+gap)-s/2,
   q=function(i,j,m){return cam([x+i*s,y+j*s,z+m*s]);},c=color?color(k[3]):PLAIN;
  out+=poly([q(0,0,0),q(0,1,0),q(0,1,1),q(0,0,1)],c[0],line)+poly([q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1)],c[1],line)+poly([q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1)],c[2],line);});
 return out;}
// an edge draws itself from one corner to the other, with a dot at the tip, so the eye follows which edge is meant
function grow(a,b,color,g){var p=[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g];return seg(a,p,color,g<1?7:5)+(g<1?'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="8" fill="'+color+'" stroke="#fff" stroke-width="2"/>':'');}
function drawn(b,n,t){return b===n?ease(part(t,.1,.9)):1;}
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
// the big cube coming apart into 125
function drawCut(b,t,lit){
 var gap=b>0?.5:.5*ease(part(t,.15,.8));
 var cam=camera(45,35.26,72,150,112);
 return gap||lit?blocks(cam,5,125,gap,lit):blocks(cam,1,1,0);}
function drawSA(c,b,t){
 if(c===2){
  var front=4*25;   // the front corner box on top, where the eye looks first
  return drawCut(b,t,b<1?null:function(i){return b===1?(i===front?['#fff','#fff','#fff']:PLAIN):b===2?(i<Math.ceil(part(t,0,.85)*125)?LIT:PLAIN):LIT;});}
 var N=1,s=c?1:.56,   // both whole cubes are solid: no grid (Stephen, 12/28)
 
  at=b<3?0:b>3?1:t,a=pose(at),cam=camera(a[0],a[1],s*(b<3?104:mix(104,98,ease(part(at,0,.15)))),150,b<3?112:mix(112,100,ease(part(at,0,.15)))),out='',i;
 FACES.forEach(function(f,k){
  var see=facing(f,a),q=function(x,y){return cam(add(f[0],f[1],x,f[2],y));},lit=b>=3&&COUNT[k]<=at,mid=q(.5,.5);
  if(see<.01)return;
  out+=poly([q(0,0),q(1,0),q(1,1),q(0,1)],lit||(k===0&&b<3)?(f[4]===LEFT?LIT[0]:f[4]===RIGHT?LIT[1]:SKIN):f[4]);   // yellow = surface: the side being measured, then every side as it is counted
  if((k===0&&b>=2)||b>=3)for(i=1;i<N;i++)out+=seg(q(i/N,0),q(i/N,1),'#00000066',1)+seg(q(0,i/N),q(1,i/N),'#00000066',1);
  if(lit&&see>.3)out+='<circle cx="'+mid[0].toFixed(1)+'" cy="'+mid[1].toFixed(1)+'" r="'+(c?14:11)+'" fill="#fff" stroke="#000" stroke-width="1.5"/>'+text(mid[0],mid[1]+(c?6:5),NTH[k],'#000',c?18:15);});
 if(b>=3)for(i=1;i<=6;i++){var on=COUNT[NTH.indexOf(i)]<=at,x=63+(i-1)*30;   // the tally, so the sides that turned away still count
  out+='<rect x="'+x+'" y="200" width="24" height="24" rx="3" fill="'+(on?SKIN:'#fff')+'" stroke="#000" stroke-width="1.5"'+(on?'':' stroke-dasharray="4 3"')+'/>'+(on?text(x+12,218,i,'#000',16):'');}
 if(b<3){
  var L=cam([-.5,.5,.5]),T=cam([.5,.5,.5]),R=cam([.5,-.5,.5]),up=c?0:4,v=c?'5':'1';
  if(b>=1)out+=grow(L,T,C.l,drawn(b,1,t))+text((L[0]+T[0])/2-8-up,(L[1]+T[1])/2-26,words?'':'length',C.l,15,'end')+text((L[0]+T[0])/2-8-up,(L[1]+T[1])/2-9,words?'length':v,C.l,15,'end');
  if(b>=2)out+=grow(T,R,C.w,drawn(b,2,t))+text((R[0]+T[0])/2+8+up,(R[1]+T[1])/2-26,words?'':'width',C.w,15,'start')+text((R[0]+T[0])/2+8+up,(R[1]+T[1])/2-9,words?'width':v,C.w,15,'start');}
 return out;}
// volume: one block, then the big cube filled row by row and layer by layer, then the same blocks apart
function drawV(c,b,t){
 if(c===2)return drawCut(b,t,b===1?function(i){return i===100?['#fff','#fff','#fff']:PLAIN;}:null);
 var cam=camera(45,35.26,c?104:58,150,112),h=.5,out='',v=c?' 5':' 1',
  there=c||b>0;   // the small block is put in; the big cube is solid from the start
 var ghost=function(a,z){var p=cam(a),q=cam(z);return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="#000" stroke-width="1.5" stroke-dasharray="5 4"/>';};
 var k=[[-h,-h],[h,-h],[h,h],[-h,h]];
 if(!there)k.forEach(function(p,i){var q=k[(i+1)%4];out+=ghost([p[0],p[1],-h],[q[0],q[1],-h])+ghost([p[0],p[1],-h],[p[0],p[1],h]);});
 if(there)out+=blocks(cam,1,1,0);
 if(!there)k.forEach(function(p,i){var q=k[(i+1)%4];out+=ghost([p[0],p[1],h],[q[0],q[1],h]);});
 var O=cam([-h,-h,-h]),R=cam([h,-h,-h]),L=cam([-h,h,-h]),U=cam([-h,h,h]),num=words?'':v;
 if(b>=1)out+=grow(O,R,C.l,drawn(b,1,t))+text((O[0]+R[0])/2+10,(O[1]+R[1])/2+19,'length'+num,C.l,15,'start');
 if(b>=2)out+=grow(O,L,C.w,drawn(b,2,t))+text((O[0]+L[0])/2-10,(O[1]+L[1])/2+19,'width'+num,C.w,15,'end');
 if(b>=3)out+=grow(L,U,C.h,drawn(b,3,t))+text(L[0]-8,(L[1]+U[1])/2-3,'height',C.h,15,'end')+text(L[0]-8,(L[1]+U[1])/2+14,num.trim(),C.h,15,'end');
 return out;}
// ratio: on the left the cube, on the right the squares that ONE block gets
function drawR(c,b,t){
 var cam=camera(45,35.26,[46,80,54][c],70,112),gap=c===2?(b>0?.5:.5*ease(part(t,.1,.8))):0,out=blocks(cam,gap?5:1,gap?125:1,gap),share=c===1?1.2:6,i,w,x,y,
  n=b<1?0:b>1?share:part(t,.08,.85)*share;
 out+=text(218,36,c===1?'each 1 inside gets':'one block gets','#000',15);
 out+=poly([[196,56],[226,56],[226,86],[196,86]],LEFT)+poly([[196,56],[208,46],[238,46],[226,56]],TOP)+poly([[226,56],[238,46],[238,76],[226,86]],RIGHT);
 for(i=0;i<Math.ceil(share);i++){
  w=Math.min(1,share-i);x=(c===1?184:163)+(i%3)*38;y=108+Math.floor(i/3)*38;
  var p=ease(Math.max(0,Math.min(1,(n-i)/w)));
  if(p>0)out+='<rect x="'+x+'" y="'+(y-(1-p)*24).toFixed(1)+'" width="'+(32*(w<1?.2:1)).toFixed(1)+'" height="32" fill="'+SKIN+'" stroke="#000" stroke-width="1.5" opacity="'+p.toFixed(2)+'"/>';}
 if(!words&&b>0&&n>=share)out+=text(218,200,share+(share>1?' squares':' square'),'#000',16);
 return out;}
var DRAW={sa:drawSA,v:drawV,r:drawR};
var SAY={sa:['A small cube that turns to show its 6 sides','A big cube that turns to show its 6 sides','The big cube coming apart into small cubes'],
 v:['A small cube holding one block','A solid big cube with its length, width and height','The big cube coming apart into small cubes'],
 r:['One block and all its squares of surface','A big cube, and the small share of surface one block gets','The cube cut up, and all the surface one block gets']};
function mount(box,o){
 css();
 var did=(o.written||[]).slice(),keys=o.only?[o.only]:KEYS,at=0,cube=0,beat=0,t=0,on=false,last=0,hold=false,still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 function q(x){return box.querySelector(x);}
 function beats(){return B[keys[at]][cube];}
 function end(){return beat===beats().length-1&&t>=1;}
 function due(){return !!o.write&&did.indexOf(cube)<0;}
 // the next cube to do: just the next one while watching; when writing, the next one not written yet. -1 = none left
 function after(){
  if(!o.write)return cube<BOXES.length-1?cube+1:-1;
  for(var i=1;i<BOXES.length;i++){var n=(cube+i)%BOXES.length;if(did.indexOf(n)<0)return n;}
  return -1;}
 function goText(){var n=after();return n>-1?'Next: cube '+(n+1):at<keys.length-1?'Next: '+P[keys[at+1]].tab:o.doneText||'Now I will try';}
 // which button is the one the student is on now
 function mark(task){
  var on=0;PARTS[keys[at]][cube].forEach(function(p,i){if(beat>=p[1])on=i;});
  box.querySelectorAll('[data-part]').forEach(function(b){b.setAttribute('aria-pressed',String(!task&&+b.getAttribute('data-part')===on));});
  box.querySelectorAll('[data-task]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-task')===task));});
  box.querySelectorAll('[data-box]').forEach(function(b){b.classList.toggle('cs-did',!!o.write&&did.indexOf(+b.getAttribute('data-box'))>-1);});}
 function clear(){q('.cs-write').innerHTML='';q('.cs').classList.remove('cs-writing','cs-keep');}
 if(o.write)while(cube<BOXES.length-1&&did.indexOf(cube)>-1)cube++;   // open on the first cube not written yet
 // the student's turn: the formula goes away, the picture stays
 function turn(task){
  var cs=q('.cs'),host=q('.cs-write'),mine=cube;
  task=task||(mine===1?'numbers':'words');
  on=false;beat=beats().length-1;t=1;paint();mark(task);
  cs.classList.add('cs-writing');cs.classList.toggle('cs-keep',task==='numbers');
  host.innerHTML='<div data-yours></div><div class="cs-row"><button type="button" data-cs="again">Watch again</button></div>';
  q('[data-cs=again]').onclick=function(){clear();beat=0;t=0;play();};
  o.write(mine,q('[data-yours]'),function(line,counts){
   if(counts&&did.indexOf(mine)<0)did.push(mine);
   cs.classList.remove('cs-writing','cs-keep');
   host.innerHTML='<p class="cs-ok" role="status"><b>\u2713 '+line+'</b></p>';
   q('.cs-f').classList.remove('cs-pop');paint();q('[data-cs=next]').focus({preventScroll:true});},task);}
 // the page's Back button: one screen back inside the show (Stephen, 12/29). false = nothing before this one
 box.csBack=function(){
  var cs=q('.cs');if(!cs)return false;
  function show(n){on=false;beat=n;t=1;paint();}
  if(cs.classList.contains('cs-writing')){clear();show(beats().length-1);return true;}
  if(beat>0){show(beat-1);return true;}
  if(cube>0){cube--;open('');show(beats().length-1);return true;}
  return false;};
 function paint(){
  var list=beats(),shown=list[beat][2],say=list[beat][o.words?0:1];
  words=!!o.words;   // two shows can be on one page
  q('.cs-pic svg').innerHTML=DRAW[keys[at]](cube,beat,t);
  if(q('.cs-cap').textContent!==say)q('.cs-cap').textContent=say;
  box.querySelectorAll('[data-bit]').forEach(function(x){x.classList.toggle('cs-off',+x.getAttribute('data-bit')>=shown);});
  var got=q('[data-cs=got]'),wait=t>=1&&beat<list.length-1;
  got.style.visibility=wait?'':'hidden';got.style.display=beat<list.length-1?'':'none';
  if(wait&&hold){hold=false;got.focus({preventScroll:true});}
  q('[data-cs=play]').style.display=end()?'':'none';
  var nx=q('[data-cs=next]'),yours=due()&&end();
  nx.textContent=yours?'Now you write it':goText();mark('');
  got.firstChild.classList.toggle('nudge',wait);nx.classList.toggle('nudge',end());
  nx.style.display=due()&&!end()?'none':'';   // no skipping past a cube that is still to be written
  q('.cs-f').classList.toggle('cs-pop',end());}
 function tick(ts){
  if(!box.isConnected||!q('.cs-pic'))return;
  if(!on)return;
  var ms=MOVES[keys[at]][cube].indexOf(beat)<0?350:keys[at]!=='r'&&cube<2&&DRAWS[beat]||beats()[beat][3];
  t+=Math.min(60,last?ts-last:16)/ms;last=ts;
  if(t>=1){t=1;on=false;}
  paint();if(on)requestAnimationFrame(tick);}
 function play(){if(still){t=1;paint();return;}on=true;last=0;paint();requestAnimationFrame(tick);}
 function open(focus){
  var p=P[keys[at]],val=p.val[cube],r=keys[at]==='r';
  beat=0;t=0;on=false;
  var bit=function(v,i){var b=p.bits[i];return '<span class="cs-g'+(cube===2&&i===3?' cs-hot':'')+'" data-bit="'+i+'" style="animation-delay:'+i*.25+'s">'+(i?'<span class="cs-b"><span>'+p.op[0]+'</span>'+(o.words?'':'<b>'+p.op[0]+'</b>')+'</span>':'')+'<span class="cs-b" style="color:'+C[b[1]]+'"><span>'+b[0]+'</span>'+(o.words?'':'<b>'+v+'</b>')+'</span></span>';};
  box.innerHTML='<div class="cs">'+(keys.length>1?'<div class="cs-row cs-tabs" role="group" aria-label="Choose what to watch">'+keys.map(function(k,i){return '<button type="button" data-tab="'+i+'" aria-pressed="'+(i===at)+'">'+P[k].tab+'</button>';}).join('')+'</div>':'')+
   '<div class="cs-row cs-boxes" role="group" aria-label="The three cubes">'+BOXES.map(function(n,i){return '<button type="button" data-box="'+i+'" aria-pressed="'+(i===cube)+'">'+(i+1)+'. '+n+'</button>';}).join('')+'</div>'+
   '<div class="cs-row cs-parts" role="group" aria-label="Jump to a part of this cube"><b>Jump to:</b>'+PARTS[keys[at]][cube].map(function(x,i){return '<button type="button" data-part="'+i+'">'+x[0]+'</button>';}).join('')+
   (o.write?TASKS.map(function(x){return '<button type="button" data-task="'+x[0]+'">'+x[1]+'</button>';}).join(''):'')+'</div>'+
   '<div class="cs-in"><div class="cs-pic"><svg viewBox="0 0 300 226" role="img" aria-label="'+SAY[keys[at]][cube]+'"></svg></div><div><p class="cs-cap" aria-live="polite"></p><button type="button" class="cs-got" data-cs="got"><span>Got it</span></button></div></div>'+
   '<div class="cs-f" style="background:'+p.bg+'"><b>'+p.name+' =</b>'+val.map(bit).join('')+
   (o.words?(r?'<span class="cs-g" data-bit="'+val.length+'"><span class="cs-b"><span>to 1</span></span></span>':''):'<span class="cs-g" data-bit="'+val.length+'"><span class="cs-b"><span class="cs-gap">&nbsp;</span><b>= '+p.ans[cube]+'</b></span></span>')+'</div>'+
   '<div class="cs-write"></div><div class="cs-row cs-main"><button type="button" data-cs="play">↺ Again</button><button type="button" class="cs-go" data-cs="next"></button></div>'+
   (r&&o.words&&cube===BOXES.length-1?'<details><summary>The same formulas in your textbook (Figure 6.7)</summary><img src="'+IMG+'" loading="lazy" width="960" height="823" alt="Textbook Figure 6.7. Total surface area is height times width of all box sides times number of boxes. Total volume is height times width times length times number of boxes. Surface-to-volume ratio is surface area divided by volume. One small cube: 6, 1 and 6. One large cube with sides of 5: 150, 125 and 1.2. The large cube cut into 125 small cubes: 750, 125 and 6."></details>':'')+'</div>';
  box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){at=+b.getAttribute('data-tab');cube=0;open('[data-tab="'+at+'"]');};});
  box.querySelectorAll('[data-box]').forEach(function(b){b.onclick=function(){cube=+b.getAttribute('data-box');open('[data-box="'+cube+'"]');};});
  box.querySelectorAll('[data-part]').forEach(function(b){b.onclick=function(){clear();beat=PARTS[keys[at]][cube][+b.getAttribute('data-part')][1];t=0;play();};});
  box.querySelectorAll('[data-task]').forEach(function(b){b.onclick=function(){turn(b.getAttribute('data-task'));};});
  q('[data-cs=play]').onclick=function(){beat=0;t=0;hold=true;play();};
  q('[data-cs=got]').onclick=function(){if(beat<beats().length-1){beat++;t=0;hold=true;play();}};
  q('[data-cs=next]').onclick=function(){var n=after();on=false;if(due()&&end())turn();else if(n>-1){cube=n;open('[data-cs=play]');}else if(at<keys.length-1){at++;cube=0;open('[data-cs=play]');}else o.done();};
  if(focus==='[data-cs=play]')hold=true;else if(focus)q(focus).focus({preventScroll:true});
  play();}
 open(o.focus?'[data-cs=play]':'');}
window.CubeShow={mount:mount};
})();

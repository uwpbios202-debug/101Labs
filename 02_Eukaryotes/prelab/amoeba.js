/* A crawling amoeba, drawn fresh every frame. Nothing here slides a picture: the body only gets
 * somewhere because a pseudopodium reaches out, its tip sticks, the cytoplasm streams into it,
 * and the rear lets go and is pulled in. Side pseudopodia that lose out are drawn back in.
 *   var a = Amoeba.create({x, y, heading, seed, R});  a.step(seconds, bounds);  a.draw(ctx);
 * bounds = {x0,y0,x1,y1} keeps the body inside a box. a.x, a.y = middle of the cell body.
 * a.outline() / a.outline(true) give the membrane and the grainy inner cytoplasm as [x,y] points. */
(function(){
'use strict';
function create(o){
 o=o||{};
 var R=o.R||34,seed=o.seed||7,t=0,left=0;
 function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
 var a={x:o.x||0,y:o.y||0,heading:o.heading||0,R:R,pods:[],grains:[]};
 var tail={x:a.x-Math.cos(a.heading)*R*1.2,y:a.y-Math.sin(a.heading)*R*1.2,letGo:false},nuc={x:a.x,y:a.y},rb=R,side=1,nextSide=1.2,turn=1;
 function len(p){return Math.hypot(p.tx-a.x,p.ty-a.y);}
 function leader(){for(var i=0;i<a.pods.length;i++)if(a.pods[i].lead&&a.pods[i].state!=='back')return a.pods[i];return null;}
 function grow(angle,reach,lead){
  var u=Math.cos(angle),v=Math.sin(angle);
  a.pods.push({tx:a.x+u*R*.75,ty:a.y+v*R*.75,u:u,v:v,reach:reach,lead:lead,state:'grow',bend:(rnd()-.5)*.22});
 }
 function inside(b,x,y,m){return !b||(x>b.x0+m&&x<b.x1-m&&y>b.y0+m&&y<b.y1-m);}
 function aim(b){
  // wander, and turn back from the edges of the box
  var h=a.heading+(rnd()-.5)*.9,i;
  turn=-turn;h+=turn*.25;
  for(i=0;i<12&&!inside(b,a.x+Math.cos(h)*R*2.6,a.y+Math.sin(h)*R*2.6,R*.5);i++)
   h=Math.atan2((b.y0+b.y1)/2-a.y,(b.x0+b.x1)/2-a.x)+(rnd()-.5)*1.6;
  if(o.goal!==undefined){var d=Math.atan2(Math.sin(o.goal-h),Math.cos(o.goal-h));h+=d*.65;}
  a.heading=h;return h;
 }
 // ---- the shape: a soft union of the body, the rear and every pseudopodium ----
 function segs(inner){
  var s=[[a.x,a.y,rb*(inner?.76:1),tail.x,tail.y,R*(inner?.14:.27)]];
  a.pods.forEach(function(p){
   var L=len(p);if(L<1)return;
   var cap=inner?Math.min(L,p.state==='grow'?R*.62:R*.3):0,k=(L-cap)/L,
    ex=a.x+(p.tx-a.x)*k,ey=a.y+(p.ty-a.y)*k,
    mx=(a.x+ex)/2-(ey-a.y)*p.bend,my=(a.y+ey)/2+(ex-a.x)*p.bend,
    r0=R*(inner?.42:.58),r1=R*(inner?.31:.45),r2=R*(inner?.17:(p.state==='grow'?.41:p.state==='back'?.24:.34));
   s.push([a.x,a.y,r0,mx,my,r1]);s.push([mx,my,r1,ex,ey,r2]);
  });
  return s;
 }
 function dist(s,x,y){
  var d=1e9,k=R*.3,i,g,dx,dy,h,e,q;
  for(i=0;i<s.length;i++){
   g=s[i];dx=g[3]-g[0];dy=g[4]-g[1];h=((x-g[0])*dx+(y-g[1])*dy)/(dx*dx+dy*dy||1);h=h<0?0:h>1?1:h;
   e=Math.hypot(x-g[0]-dx*h,y-g[1]-dy*h)-(g[2]+(g[5]-g[2])*h);
   if(d===1e9){d=e;continue;}
   q=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-q*q*k*.25;
  }
  return d;
 }
 function outline(inner){
  var s=segs(inner),N=240,out=[],i,n,an,u,v,r,lo,hi,back=Math.atan2(tail.y-a.y,tail.x-a.x),w;
  for(i=0;i<N;i++){
   an=i/N*6.2832;u=Math.cos(an);v=Math.sin(an);r=0;
   for(n=0;n<80;n++){var d=dist(s,a.x+u*r,a.y+v*r);if(d>0)break;r+=Math.max(-d,1.2);}
   lo=Math.max(0,r-Math.max(1.2,4));hi=r;
   for(n=0;n<9;n++){r=(lo+hi)/2;if(dist(s,a.x+u*r,a.y+v*r)>0)hi=r;else lo=r;}
   r=(lo+hi)/2;
   // the membrane ripples a little everywhere and wrinkles at the rear, where it is being pulled in
   w=Math.max(0,Math.cos(an-back));
   r+=(Math.sin(an*9+t*1.7)*.35+Math.sin(an*31+t*.6)*1.5*Math.pow(w,6))*R/34;
   out.push([a.x+u*r,a.y+v*r]);
  }
  return out;
 }
 // ---- one step of time ----
 function move(dt,b){
  t+=dt;
  var ox=a.x,oy=a.y,ld=leader(),i,p,L,sp;
  if(!ld||(ld.state==='hold'&&len(ld)<ld.reach*.45)){
   if(ld){ld.lead=false;ld.state='back';}
   grow(aim(b),R*(2.7+rnd()*.7),true);
  }
  nextSide-=dt;
  if(nextSide<=0){
   side=-side;nextSide=1.5+rnd()*1.2;
   var an=a.heading+side*(.95+rnd()*.8),reach=R*(1.5+rnd()*.7);
   if(a.pods.length<5&&inside(b,a.x+Math.cos(an)*reach,a.y+Math.sin(an)*reach,R*.3))grow(an,reach,false);
  }
  var pull=null;
  for(i=a.pods.length-1;i>=0;i--){
   p=a.pods[i];L=len(p);
   if(p.state==='grow'){
    sp=R*(p.lead?.95:.7)*(1+.25*Math.sin(t*3+i))*dt;p.tx+=p.u*sp;p.ty+=p.v*sp;
    if(len(p)>=p.reach){p.state=p.lead?'hold':'back';p.stuck=p.lead;}
   }else if(p.state==='hold'){
    pull=p;   // the tip is stuck to the surface: it does not move, the cell comes to it
   }else{
    sp=Math.min(1,R*.85*dt/(L||1));p.tx+=(a.x-p.tx)*sp;p.ty+=(a.y-p.ty)*sp;
    if(len(p)<rb*.8)a.pods.splice(i,1);
   }
  }
  if(!pull)pull=leader();
  if(pull){
   L=len(pull);sp=R*(pull.state==='hold'?.9:.22)*dt;
   if(L>1){a.x+=(pull.tx-a.x)/L*sp;a.y+=(pull.ty-a.y)/L*sp;}
  }
  // the rear stays stuck until it is stretched, then lets go and is pulled in
  var tx=tail.x-a.x,ty=tail.y-a.y,T=Math.hypot(tx,ty);
  if(T>R*1.75)tail.letGo=true;
  if(tail.letGo){sp=Math.min(1,R*1.5*dt/(T||1));tail.x-=tx*sp;tail.y-=ty*sp;if(Math.hypot(tail.x-a.x,tail.y-a.y)<R*.95)tail.letGo=false;}
  // the same amount of cell: what flows out into pseudopodia leaves the body
  var out=0;a.pods.forEach(function(q){out+=Math.max(0,len(q)-rb);});
  var want=Math.sqrt(Math.max(R*R*.5,R*R*1.12-out*R*.14));rb+=(want-rb)*Math.min(1,dt*3);
  nuc.x+=(a.x-Math.cos(a.heading)*R*.18-nuc.x)*Math.min(1,dt*1.6);nuc.y+=(a.y-Math.sin(a.heading)*R*.18-nuc.y)*Math.min(1,dt*1.6);
  stream(dt,a.x-ox,a.y-oy);
 }
 // ---- cytoplasm: grains run down the middle of a growing pseudopodium and back out of a shrinking one ----
 function newGrain(){var an=rnd()*6.28,r=Math.sqrt(rnd())*R*.75;return {x:a.x+Math.cos(an)*r,y:a.y+Math.sin(an)*r,r:(.55+rnd()*rnd()*1.7)*R/34,c:rnd()<.28?1:0,j:rnd()*6.28};}
 for(var i=0;i<260;i++)a.grains.push(newGrain());
 function stream(dt,dx,dy){
  var s=segs(true);
  a.grains.forEach(function(g){
   var vx=0,vy=0;
   a.pods.forEach(function(p){
    var ux=p.tx-a.x,uy=p.ty-a.y,L=Math.hypot(ux,uy);if(L<R*.6)return;ux/=L;uy/=L;
    var along=(g.x-a.x)*ux+(g.y-a.y)*uy,off=Math.abs((g.x-a.x)*uy-(g.y-a.y)*ux),wid=R*.4;
    if(along<-R*.5||along>L||off>wid)return;
    var f=(1-(off/wid)*(off/wid))*R*(p.state==='grow'?1.7:p.state==='hold'?1.2:-1.3);
    // near the growing end the stream turns outwards and settles against the sides, like a fountain
    if(f>0&&along>L-R*.8){var w=(g.x-a.x)*uy-(g.y-a.y)*ux>0?1:-1;vx+=uy*w*f*.5;vy-=ux*w*f*.5;f*=Math.max(0,(L-along)/(R*.8));}
    vx+=ux*f;vy+=uy*f;
   });
   var shake=R*1.6*Math.sqrt(dt)*.22;g.x+=vx*dt+dx*.55+(rnd()-.5)*shake*2;g.y+=vy*dt+dy*.55+(rnd()-.5)*shake*2;
   if(dist(s,g.x,g.y)>0){g.x+=(a.x-g.x)*Math.min(1,dt*5);g.y+=(a.y-g.y)*Math.min(1,dt*5);}
  });
  // a few grains a second set off again from the back, so the stream never runs dry
  left+=dt*55;
  while(left>=1){left--;var k=Math.floor(rnd()*a.grains.length),f=rnd();a.grains[k].x=tail.x+(a.x-tail.x)*f*1.3+(rnd()-.5)*R*.9;a.grains[k].y=tail.y+(a.y-tail.y)*f*1.3+(rnd()-.5)*R*.9;}
 }
 a.step=function(seconds,b){while(seconds>0){var d=Math.min(.04,seconds);move(d,b);seconds-=d;}};
 a.outline=outline;
 a.shift=function(dx,dy){a.x+=dx;a.y+=dy;tail.x+=dx;tail.y+=dy;nuc.x+=dx;nuc.y+=dy;a.pods.forEach(function(p){p.tx+=dx;p.ty+=dy;});a.grains.forEach(function(q){q.x+=dx;q.y+=dy;});};
 // the same picture as draw(), as SVG markup
 a.svg=function(){
  var P=a.parts(),k=R/34;
  function path(q){return 'M'+q.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('L')+'Z';}
  function dot(x,y,r,fill,line){return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+fill+'"'+(line?' stroke="'+line+'" stroke-width="'+1.3*k+'"':'')+'/>';}
  return '<path d="'+path(outline(false))+'" fill="#cddad4" fill-opacity=".93" stroke="#3d5862" stroke-width="'+2*k+'" stroke-linejoin="round"/><path d="'+path(outline(true))+'" fill="#98a088" fill-opacity=".55"/>'+
   a.grains.map(function(q){return dot(q.x,q.y,q.r,q.c?'#c8952c':'#5d6b63');}).join('')+
   P.food.map(function(f){return dot(f.x,f.y,f.r,'#96ac6e','#56703f');}).join('')+dot(P.vacuole.x,P.vacuole.y,P.vacuole.r,'#eef6f4','#4d6d78')+dot(P.nucleus.x,P.nucleus.y,P.nucleus.r,'#a9a7bc','#4c4a6b')+dot(P.nucleus.x+2*k,P.nucleus.y-k,P.nucleus.r*.38,'#6e6a92');
 };
 a.parts=function(){
  var u=Math.cos(a.heading),v=Math.sin(a.heading),cv=(t%7)/7;
  return {nucleus:{x:nuc.x,y:nuc.y,r:R*.24},
   vacuole:{x:(a.x*.55+tail.x*.45),y:(a.y*.55+tail.y*.45),r:R*(.06+.17*(cv<.9?cv/.9:(1-cv)*10))},
   food:[{x:nuc.x+v*R*.42+u*R*.15,y:nuc.y-u*R*.42+v*R*.15,r:R*.14},{x:nuc.x-v*R*.36-u*R*.22,y:nuc.y+u*R*.36-v*R*.22,r:R*.1}],
   stuck:a.pods.filter(function(p){return p.state==='hold';}).map(function(p){return [p.tx,p.ty];})};
 };
 a.draw=function(g){
  var out=outline(false),inn=outline(true),P=a.parts(),k=R/34;
  function path(q){g.beginPath();q.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.closePath();}
  function dot(x,y,r,fill,line){g.beginPath();g.arc(x,y,r,0,6.2832);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=1.3*k;g.stroke();}}
  g.save();g.lineJoin='round';
  // where the tip has stuck
  P.stuck.forEach(function(p){dot(p[0],p[1],R*.34,'rgba(70,96,92,.22)');});
  path(out);g.fillStyle='rgba(205,218,212,.92)';g.fill();g.strokeStyle='#3d5862';g.lineWidth=2*k;g.stroke();
  path(inn);g.fillStyle='rgba(152,160,136,.55)';g.fill();
  a.grains.forEach(function(q){dot(q.x,q.y,q.r,q.c?'#c8952c':'#5d6b63');});
  P.food.forEach(function(f){dot(f.x,f.y,f.r,'rgba(150,172,110,.9)','#56703f');});
  dot(P.vacuole.x,P.vacuole.y,P.vacuole.r,'#eef6f4','#4d6d78');
  dot(P.nucleus.x,P.nucleus.y,P.nucleus.r,'#a9a7bc','#4c4a6b');dot(P.nucleus.x+2*k,P.nucleus.y-1*k,P.nucleus.r*.38,'#6e6a92');
  g.restore();
 };
 a.step(o.warm===undefined?6:o.warm);
 return a;
}
window.Amoeba={create:create};
})();

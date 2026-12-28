/* A Paramecium whose movement comes from its beating cilia, drawn fresh every frame. The body never wiggles.
 * Each cilium: POWER stroke = straight and upright, sweeping toward the rear; RECOVERY stroke = a bend runs
 * from base to tip while the cilium stays low and swings out to the cell's right (tip path: a counterclockwise
 * loop seen from above). Neighbours are slightly out of step, so waves travel along the body. Water is flung
 * rearward, so the cell goes forward. At a wall the stroke reverses: it backs off, turns, goes on.
 * Slowed far down and the cilia drawn longer than life, so the eye can follow them.
 *   var p = Paramecium.create({x, y, heading, seed}); p.step(seconds, bounds); p.draw(ctx);
 *   <canvas data-cilia-demo></canvas> anywhere on a page shows one cilium close up. */
(function(){
'use strict';
var D=Math.PI/180,POWER=.34;
function sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
function frac(x){return x-Math.floor(x);}
/* Points of one cilium of length 1. u = place in the beat, 0 to 1. x = toward the front of the cell,
   y = toward the cell's left, z = out from the surface. */
function cilium(u,n){
 var pts=[[0,0,0]],x=0,y=0,z=0,i,s,az,el,w,r;
 for(i=1;i<=n;i++){
  s=(i-.5)/n;
  if(u<POWER){
   r=sm(u/POWER);var th=(25+130*r)*D-(34*D*Math.sin(3.14159*r)+(.5-r)*.2)*s;   // sweeps front to back, stiff at the base, tip trailing
   var dx=Math.cos(th),dz=Math.sin(th);x+=dx/n;z+=dz/n;y+=-(r-.5)*.3*Math.sin(th)/n;
  }else{
   r=(u-POWER)/(1-POWER);w=sm((r*1.5-s)/.5);                  // the bend travels from base to tip
   az=(180+180*w)*D;el=(w<.5?25-36*w:7+36*(w-.5))*D;
   x+=Math.cos(el)*Math.cos(az)/n;y+=Math.cos(el)*Math.sin(az)/n;z+=Math.sin(el)/n;
  }
  pts.push([x,y,z]);
 }
 return pts;
}
// ---- the cell ----
var A=75,B=24;   // half length and half width, in the cell's own units (front = +x)
function half(x){ // outline: blunt rounded front, tapered rear, waisted like a slipper
 var k=x/A;if(k<-1||k>1)return 0;
 var h=k>0?Math.sqrt(Math.max(0,1-k*k*k*k*.55-k*k*.45))*B*(1-.1*k):Math.pow(1-k*k,.72)*B*(1+.16*k);
 return h*(1+.04*Math.sin(k*3.1+1));
}
function outline(){
 var o=[],i,t,x;
 for(i=0;i<120;i++){t=i/120*6.2832;x=A*Math.cos(t);o.push([x,(Math.sin(t)>=0?1:-1)*half(x)]);}
 return o;
}
var OUT=outline();
function rim(spacing){ // evenly spaced cilium roots around the edge, with the frame of the surface there
 var out=[],left=0,i,a,b,dx,dy,L,f,tx,ty;
 for(i=0;i<OUT.length;i++){
  a=OUT[i];b=OUT[(i+1)%OUT.length];dx=b[0]-a[0];dy=b[1]-a[1];L=Math.hypot(dx,dy);
  while(left<L){
   f=left/L;tx=dx/L;ty=dy/L;if(tx<0){tx=-tx;ty=-ty;}            // tangent toward the front
   var nx=-ty,ny=tx;if(nx*(a[0]+dx*f)*.3+ny*(a[1]+dy*f)<0){nx=-nx;ny=-ny;}
   out.push({x:a[0]+dx*f,y:a[1]+dy*f,tx:tx,ty:ty,nx:nx,ny:ny});left+=spacing;
  }
  left-=L;
 }
 return out;
}
var RIM=rim(2.1),FACE=[];
var TUFT=(function(){var t=[],i;for(i=-4;i<=4;i++){var a=i*.2;t.push({x:-A+Math.abs(i)*1.2,y:i*1.1,tx:Math.cos(a),ty:-Math.sin(a),nx:-Math.cos(a-1.25),ny:Math.sin(a*1.6)});}return t;})();
(function(){var i,j,x,h;for(i=-15;i<=15;i++){x=i*4.6;h=half(x)-2.5;for(j=-4;j<=4;j++){var y=j*5.2+(i&1?2.6:0);if(Math.abs(y)<h)FACE.push({x:x,y:y});}}})();

function create(o){
 o=o||{};
 var seed=o.seed||5;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
 var p={x:o.x||0,y:o.y||0,heading:o.heading||0,clock:0,spin:0,dir:1,beating:true,state:'go',left:0,turn:1,specks:[]};
 var F=1.3,WAVE=36,LEN=19,V=o.speed||46;
 p.shift=function(dx,dy){p.x+=dx;p.y+=dy;p.specks.forEach(function(q){q.x+=dx;q.y+=dy;});};
 function move(dt,b){
  if(!p.beating)return;
  p.clock+=dt*F*(p.state==='back'?1.15:1);p.spin+=dt*1.5;
  var u=Math.cos(p.heading),v=Math.sin(p.heading);
  if(p.state==='go'&&b){   // nose against a wall: the avoiding reaction
   var nx=p.x+u*A,ny=p.y+v*A;
   if((nx<b.x0&&u<0)||(nx>b.x1&&u>0)||(ny<b.y0&&v<0)||(ny>b.y1&&v>0)){
    p.state='back';p.left=1;p.dir=-1;
    var cx=(b.x0+b.x1)/2-p.x,cy=(b.y0+b.y1)/2-p.y;p.turn=u*cy-v*cx>=0?1:-1;
   }
  }else if(p.state!=='go'){
   p.left-=dt;
   if(p.left<=0){if(p.state==='back'){p.state='turn';p.left=1;p.dir=1;}else p.state='go';}
  }
  var sp=V*(p.state==='back'?-.75:p.state==='turn'?.12:1)*dt;
  if(p.state==='turn'){   // the front swings round while the rear stays put
   var rx=p.x-u*A*.7,ry=p.y-v*A*.7;p.heading+=p.turn*dt*(1.6+(o.turnBy||0));
   p.x=rx+Math.cos(p.heading)*A*.7;p.y=ry+Math.sin(p.heading)*A*.7;u=Math.cos(p.heading);v=Math.sin(p.heading);
  }
  p.x+=u*sp;p.y+=v*sp;
  if(b){p.x=Math.min(b.x1+A*.4,Math.max(b.x0-A*.4,p.x));p.y=Math.min(b.y1+A*.4,Math.max(b.y0-A*.4,p.y));}
  water(dt,u,v);
 }
 // specks in the water: the cilia fling the ones beside the cell toward the rear
 function water(dt,u,v){
  while(p.specks.length<46){var lx=(rnd()-.35)*A*2.6,ly=(rnd()<.5?-1:1)*(B*.7+rnd()*LEN*1.5);p.specks.push({x:p.x+u*lx-v*ly,y:p.y+v*lx+u*ly,vx:0,vy:0,age:0,life:1+rnd()*2.4});}
  for(var i=p.specks.length-1;i>=0;i--){
   var q=p.specks[i],dx=q.x-p.x,dy=q.y-p.y,along=dx*u+dy*v,off=-dx*v+dy*u,edge=Math.abs(off)-half(Math.max(-A*.96,Math.min(A*.96,along)));
   if(Math.abs(along)<A&&edge<LEN*1.3){var f=V*1.5*p.dir*(p.state==='turn'?.4:1);q.vx=-u*f;q.vy=-v*f;if(edge<3){q.x+=-v*(off>0?1:-1)*(3-edge);q.y+=u*(off>0?1:-1)*(3-edge);}}
   q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.pow(.25,dt);q.vy*=Math.pow(.25,dt);q.age+=dt;
   if(q.age>q.life||Math.abs(q.x-p.x)>A*2||Math.abs(q.y-p.y)>A*2)p.specks.splice(i,1);
  }
 }
 p.step=function(seconds,b){while(seconds>0){var d=Math.min(.03,seconds);move(d,b);seconds-=d;}};
 function beat(x){return frac(p.clock-x/WAVE*p.dir);}   // the wave runs toward the front
 p.draw=function(g){
  var dir=p.dir,u=Math.cos(p.heading),v=Math.sin(p.heading);
  g.save();g.lineCap='round';g.lineJoin='round';
  if(p.beating)p.specks.forEach(function(q){
   var a=Math.min(1,q.age*3,(q.life-q.age)*2);if(a<=0)return;
   g.strokeStyle=(o.light?'rgba(190,232,250,':'rgba(64,150,190,')+a.toFixed(2)+')';g.lineWidth=2.4;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.09,q.y-q.vy*.09+.01);g.stroke();
  });
  g.translate(p.x,p.y);g.rotate(p.heading);
  // the coat of cilia round the edge, seen from the side: a far row behind (shorter, fainter) and a near row
  function hairs(list,scale,shift,colPow,colRec,wPow,wRec){
   var P=new Path2D(),R=new Path2D();
   list.forEach(function(r){
    var bu=frac(beat(r.x)+shift),c=cilium(bu,7),path=bu<POWER+.06?P:R,len=LEN*scale*(Math.abs(r.x)>A*.86?.72:1);
    c.forEach(function(q,i){var fx=q[0]*dir,out=q[2]+.12*Math.abs(q[1]),X=r.x+(r.tx*fx+r.nx*out)*len,Y=r.y+(r.ty*fx+r.ny*out)*len;i?path.lineTo(X,Y):path.moveTo(X,Y);});
   });
   g.strokeStyle=colRec;g.lineWidth=wRec;g.stroke(R);g.strokeStyle=colPow;g.lineWidth=wPow;g.stroke(P);
  }
  var far=o.light?['rgba(190,232,250,.55)','rgba(140,200,225,.35)']:['rgba(52,130,162,.55)','rgba(90,160,190,.35)'];
  var near=o.light?['#e6f8ff','rgba(170,220,240,.7)']:['#135c7c','rgba(52,132,165,.72)'];
  hairs(RIM,.8,.055,far[0],far[1],.7,.55);
  hairs(RIM,1,0,near[0],near[1],1.05,.65);
  hairs(TUFT,1.45,.12,near[0],near[1],.9,.65);   // the longer tuft at the rear
  g.beginPath();OUT.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();
  g.fillStyle='#bfe3df';g.fill();g.strokeStyle='#2f7d8d';g.lineWidth=2.2;g.stroke();
  g.save();g.clip();
  // inside and on the face: it all turns about the long axis as the cell spins
  function on(x,az,depth,fn){var h=half(x)*depth,y=h*Math.sin(p.spin+az),front=Math.cos(p.spin+az);fn(y,front);}
  function oval(x,y,rx,ry,fill,line,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,6.2832);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=1.2;g.stroke();}}
  on(8,0,.75,function(y,f){g.globalAlpha=f>0?.95:.3;g.strokeStyle='#4f9a96';g.lineWidth=7;g.beginPath();g.moveTo(40,y*.55);g.quadraticCurveTo(14,y*1.15,-6,y*.7);g.stroke();oval(-8,y*.66,5,3.6,'#3c827f');g.globalAlpha=1;});
  [[30,1.2,3.4],[44,3.7,3],[-28,.6,4.4],[-44,2.9,3.6],[-12,4.6,4],[18,5.3,3],[-56,5,2.6],[55,2,2.4]].forEach(function(f){on(f[0],f[1],.62,function(y,fr){oval(f[0],y,f[2]*(.85+.15*fr),f[2],'#7faa55','#55813a');});});
  oval(-2,-2,13,8.5,'#8f86ad','#5b5480',.25);oval(12,3,3.2,3.2,'#5b5480');
  [38,-37].forEach(function(x,i){   // two contractile vacuoles, filling and emptying by turns
   var c=frac(p.clock*.16+i*.5),R=2+5*(c<.85?c/.85:(1-c)/.15);
   g.strokeStyle='#e8fbfb';g.lineWidth=1.2;for(var k=0;k<6;k++){g.beginPath();g.moveTo(x+Math.cos(k)*R,Math.sin(k)*R);g.lineTo(x+Math.cos(k)*(R+4),Math.sin(k)*(R+4));g.stroke();}
   oval(x,0,R,R,'#eefcfc','#4f8f9a');
  });
  g.restore();
  // the wave itself: soft bands sweeping forward over the face
  g.save();g.beginPath();OUT.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.clip();
  for(var bx=-A;bx<A;bx+=2){var w=Math.cos(6.2832*(beat(bx+1)-POWER/2));g.fillStyle=w>0?'rgba(12,82,110,'+(.3*w*w).toFixed(3)+')':'rgba(255,255,255,'+(.3*w*w).toFixed(3)+')';g.fillRect(bx,-B*1.4,2.4,B*2.8);}
  g.restore();
  // cilia standing on the face, seen from a little above
  var FP=new Path2D(),FR=new Path2D();
  FACE.forEach(function(r){
   var bu=beat(r.x),c=cilium(bu,4),path=bu<POWER+.06?FP:FR;
   c.forEach(function(q,i){var X=r.x+q[0]*dir*LEN*.4,Y=r.y-q[1]*LEN*.22-q[2]*LEN*.24;i?path.lineTo(X,Y):path.moveTo(X,Y);});
  });
  g.strokeStyle='rgba(30,108,135,.16)';g.lineWidth=.5;g.stroke(FR);g.strokeStyle='rgba(12,74,98,.8)';g.lineWidth=.85;g.stroke(FP);
  // the oral groove has its own cilia, beating faster, sweeping food toward the mouth
  g.strokeStyle='rgba(20,90,110,.85)';g.lineWidth=.9;g.beginPath();
  for(var m=0;m<22;m++){
   var t=m/21,a0=1-t,gx=a0*a0*40+2*a0*t*14-t*t*6,gy=(a0*a0*.55+2*a0*t*1.15+t*t*.7)*B*.55*Math.cos(p.spin);
   var sw=Math.sin(p.clock*14+m*.8);g.moveTo(gx,gy);g.quadraticCurveTo(gx+sw*2,gy+3,gx+sw*4.5,gy+5.5);
  }
  if(Math.cos(p.spin)>.45)g.stroke();
  g.restore();
 };
 p.step(o.warm===undefined?1.2:o.warm);
 return p;
}

// ---- close up: one cilium, and why it pushes the cell ----
function demo(cv,now){
 var st=cv._st||(cv._st={t:0,last:now,on:!matchMedia('(prefers-reduced-motion: reduce)').matches,water:[],cell:0});
 var W=cv.clientWidth,dpr=Math.min(2,devicePixelRatio||1);if(!W)return;
 var ROW=132,H0=Math.round(W<520?W*1.28:W*.54),H=H0+ROW;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
 var dt=Math.min(.05,Math.max(0,(now-st.last)/1000));st.last=now;if(st.on)st.t+=dt*.42;
 var g=cv.getContext('2d'),u=frac(st.t),pow=u<POWER,narrow=W<520,
  side=narrow?{x:0,y:0,w:W,h:H0*.6}:{x:0,y:0,w:W*.62,h:H0},top=narrow?{x:0,y:H0*.6,w:W,h:H0*.4}:{x:W*.62,y:0,w:W*.38,h:H0};
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.fillStyle='#f4fafa';g.fillRect(0,0,W,H);
 g.lineCap='round';g.lineJoin='round';g.textAlign='center';
 function text(s,x,y,c,px,b){g.fillStyle=c;g.font=(b?'700 ':'')+(px||13)+'px system-ui,sans-serif';g.fillText(s,x,y);}
 function arrow(x0,y0,x1,y1,c){var a=Math.atan2(y1-y0,x1-x0);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(a)*8,y1-Math.sin(a)*8);g.stroke();
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(a-.45)*13,y1-Math.sin(a-.45)*13);g.lineTo(x1-Math.cos(a+.45)*13,y1-Math.sin(a+.45)*13);g.closePath();g.fill();}
 // side view: the cell's surface, front to the right
 var base=side.h-84,L=Math.min(side.w*.34,base-64),mid=side.w*.5;
 text(pow?'POWER STROKE: straight, pushes the water back':'RECOVERY STROKE: bent, slides back low',side.w/2,22,pow?'#0f5f7d':'#6b7c85',narrow?13:15,true);
 g.fillStyle='#bfe3df';g.fillRect(0,base,side.w,26);g.strokeStyle='#2f7d8d';g.lineWidth=2;g.beginPath();g.moveTo(0,base);g.lineTo(side.w,base);g.stroke();
 text('cell surface   (front of cell →)',side.w/2,base+18,'#1d5560',12);
 function draw(ph,x,len,color,width){var c=cilium(ph,22);g.strokeStyle=color;g.lineWidth=width;g.beginPath();c.forEach(function(q,i){var X=x+q[0]*len,Y=base-(q[2]+.04*Math.abs(q[1]))*len;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.stroke();return c[c.length-1];}
 [0,.11,.22,.33,.5,.65,.8,.92].forEach(function(k){draw(k,mid,L,'rgba(47,125,141,.13)',3);});
 [-2,-1,1,2].forEach(function(i){var x=mid+i*side.w*.19;draw(frac(st.t-i*.17),x,L*.55,'rgba(47,125,141,.55)',2.4);});
 draw(u,mid,L,pow?'#0f5f7d':'#3f8ba0',6);
 // water near the tips is flung back by the power stroke and barely touched by the recovery
 if(!st.water.length)for(var i=0;i<34;i++)st.water.push({x:(i*.7548777)%1,y:(i*.5698403)%1,v:0});
 st.water.forEach(function(q){
  var X=q.x*side.w,Y=base-L*(.45+.62*q.y);
  if(st.on){if(pow&&Math.abs(X-mid)<L*.9&&Y>base-L*1.1)q.v=Math.max(q.v,.34);q.x-=q.v*dt;q.v*=Math.pow(.2,dt);if(q.x<0)q.x+=1;}
  g.strokeStyle='#4aa0c4';g.lineWidth=3;g.beginPath();g.moveTo(X,Y);g.lineTo(X+q.v*side.w*.12+.1,Y);g.stroke();
 });
 if(st.on&&pow){arrow(mid+L*.55,40,mid-L*.55,40,'#4aa0c4');text('water',mid+L*.55+28,44,'#2c7ea3',13,true);}
 // the whole cell moves only while the cilia beat
 var ty=side.h-18;st.cell=(st.cell+(st.on?dt*.07:0))%1;
 var cx=30+st.cell*(side.w-60);
 g.strokeStyle='#cfe0e2';g.lineWidth=2;g.beginPath();g.moveTo(12,ty+2);g.lineTo(side.w-12,ty+2);g.stroke();
 g.fillStyle='#2f7d8d';g.beginPath();g.ellipse(cx,ty,20,8,0,0,6.2832);g.fill();
 text(st.on?'the cell goes forward →':'cilia still: the cell stops',side.w/2,side.h-32,st.on?'#1d5560':'#a4492f',12,true);
 // from above: the tip's path
 var ox=top.x+top.w/2,oy=top.y+top.h*.5,R=Math.min(top.w*.4,top.h*.62),RY=R*1.6;
 g.strokeStyle='#dbe8ea';g.lineWidth=1;g.strokeRect(top.x+4,top.y+4,top.w-8,top.h-8);
 text('Looking down on it: the tip goes round',ox,top.y+22,'#1d5560',12,true);
 g.lineWidth=2;g.setLineDash([4,4]);g.strokeStyle='#8fb6bd';g.beginPath();
 for(var k=0;k<=60;k++){var t=cilium(k/60%1,22)[22];var X=ox+t[0]*R,Y=oy-t[1]*RY-RY*.15;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();g.setLineDash([]);
 var c=cilium(u,22);g.strokeStyle=pow?'#0f5f7d':'#3f8ba0';g.lineWidth=5;g.beginPath();c.forEach(function(q,i){var X=ox+q[0]*R,Y=oy-q[1]*RY-RY*.15;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.stroke();
 g.fillStyle='#2f7d8d';g.beginPath();g.arc(ox,oy-RY*.15,5,0,6.2832);g.fill();
 text('counterclockwise · front →',ox,top.y+top.h-14,'#54707a',12);
 // many cilia in a row, each a little behind its neighbour: the metachronal wave
 var yb=H-20,n=Math.round(W/13),len=56;
 g.strokeStyle='#dbe8ea';g.lineWidth=1;g.beginPath();g.moveTo(8,H0+4);g.lineTo(W-8,H0+4);g.stroke();
 if(narrow){text('A row of cilia: each beats just after its neighbor,',W/2,H0+20,'#1d5560',12,true);text('so a wave travels forward →',W/2,H0+36,'#1d5560',12,true);}else text('A row of cilia: each beats just after its neighbor, so a wave travels forward →',W/2,H0+22,'#1d5560',13,true);
 g.fillStyle='#bfe3df';g.fillRect(0,yb,W,10);
 for(var j=0;j<n;j++){
  var x=8+j*(W-16)/(n-1),ph=frac(st.t-x/150),pts=cilium(ph,12),p1=ph<POWER+.06;
  g.strokeStyle=p1?'#0f5f7d':'rgba(63,139,160,.6)';g.lineWidth=p1?3:1.8;g.beginPath();
  pts.forEach(function(q,i){var X=x+q[0]*len*.62,Y=yb-(q[2]+.05*Math.abs(q[1]))*len;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.stroke();
 }
}
// ---- the whole cell, large, with the water going by ----
function cell(cv,now){
 var st=cv._st;
 if(!st)st=cv._st={last:now,on:!matchMedia('(prefers-reduced-motion: reduce)').matches,p:create({seed:9,speed:34,warm:2.3})};
 var W=cv.clientWidth,dpr=Math.min(2,devicePixelRatio||1);if(!W)return;
 var H=Math.round(Math.min(360,Math.max(190,W*.52)));
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
 var dt=Math.min(.05,Math.max(0,(now-st.last)/1000));st.last=now;
 var p=st.p;p.beating=st.on;if(st.on)p.step(dt*.6);
 var g=cv.getContext('2d'),k=Math.min(W/218,H/112);
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#f4fafa';g.fillRect(0,0,W,H);
 g.save();g.translate(W/2,H/2+6);g.scale(k,k);
 // marks fixed in the water: they pass by as the cell swims
 g.fillStyle='#b9d3d8';for(var i=-6;i<=6;i++)for(var j=-2;j<=2;j++){var x=i*34+(j&1?17:0)-(((p.x%34)+34)%34),y=j*30;g.beginPath();g.arc(x,y,1.3,0,6.2832);g.fill();}
 g.translate(-p.x,-p.y);p.draw(g);g.restore();
 g.fillStyle=st.on?'#1d5560':'#a4492f';g.font='700 13px system-ui,sans-serif';g.textAlign='center';
 g.fillText(st.on?'water flung back ←   cell swims forward →':'cilia still: the cell stops',W/2,18);
}
function loop(now){
 var list=document.querySelectorAll('canvas[data-cilia-demo]');
 for(var i=0;i<list.length;i++)demo(list[i],now);
 list=document.querySelectorAll('canvas[data-cilia-cell]');
 for(i=0;i<list.length;i++)cell(list[i],now);
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-cilia-stop]');if(!b)return;
 var all=[].slice.call(b.parentNode.querySelectorAll('canvas')).filter(function(c){return c._st;});if(!all.length)return;
 var on=!all[0]._st.on;all.forEach(function(c){c._st.on=on;});b.textContent=on?'Stop the cilia':'Start the cilia';
});
window.Paramecium={create:create,cilium:cilium,LENGTH:A*2};
})();

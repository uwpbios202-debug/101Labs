/* A Stentor feeding, drawn fresh every frame. The ring of cilia round the wide end beats in a travelling wave.
 * The current it makes pulls water and food in from above, sweeps the food round the disc to the mouth, down the
 * gullet and into food vacuoles; the water leaves past the edges. Stop the cilia and no food arrives.
 * Needs paramecium.js (for the shape of one cilium stroke). Use: <canvas data-stentor></canvas> and,
 * in the same box, a button with data-stentor-stop. */
(function(){
'use strict';
var TAU=6.2832,CX=210,CY=118,RX=88,RY=27,MOUTH=.95;   // the disc at the wide end; MOUTH = its place on the rim
function frac(x){return x-Math.floor(x);}
function rim(a,k){return [CX+Math.cos(a)*RX*(k||1),CY+Math.sin(a)*RY*(k||1)];}
function bez(p,t){var u=1-t;return [u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]];}
var M0=rim(MOUTH,.82),GULLET=[M0,[M0[0]+6,M0[1]+34],[M0[0]-44,M0[1]+30],[M0[0]-38,M0[1]+62]];
var LEFT=[rim(Math.PI),[138,180],[196,220],[200,318]],RIGHT=[rim(0),[282,180],[224,220],[220,318]];

function newState(now){
 var st={last:now,t:0,on:!matchMedia('(prefers-reduced-motion: reduce)').matches,food:[],vac:[],eaten:0,seed:7,cv:0};
 st.rnd=function(){st.seed=(st.seed*16807)%2147483647;return (st.seed-1)/2147483646;};
 st.vac=[{t:0,p:0,x:222,y:196},{t:2.4,p:2.4,x:216,y:232}];
 for(var i=0;i<80;i++)step(st,.06);
 return st;
}
function spawn(st){
 var side=st.rnd()<.5?-1:1;
 st.food.push({s:'water',x:CX+side*(20+st.rnd()*150),y:8+st.rnd()*62,r:1.8+st.rnd()*1.8,reject:st.rnd()<.2,k:0});
}
function step(st,dt){
 st.t+=dt;
 while(st.food.length<34)spawn(st);
 for(var i=st.food.length-1;i>=0;i--){
  var f=st.food[i],dx,dy,d;
  if(f.s==='water'){           // drawn toward the middle of the disc, swirling as it comes
   dx=CX-f.x;dy=CY-30-f.y;d=Math.hypot(dx,dy)||1;
   var v=34+2600/(d+40),sw=(f.x<CX?1:-1)*.35;
   f.x+=(dx/d-dy/d*sw)*v*dt;f.y+=(dy/d+dx/d*sw)*v*dt;
   if(d<22){f.s=f.reject?'out':'disc';f.k=0;f.a=st.rnd()*TAU;f.side=st.rnd()<.5?-1:1;}
  }else if(f.s==='disc'){      // round the disc, closing in on the mouth
   f.k+=dt*.75;
   var a=f.a+f.k*(TAU+(MOUTH-f.a+TAU)%TAU),q=rim(a,.25+.6*Math.min(1,f.k)),m=Math.max(0,f.k-.7)/.3;
   f.x=q[0]*(1-m)+M0[0]*m;f.y=q[1]*(1-m)+M0[1]*m-18*Math.max(0,1-f.k*3);
   if(f.k>=1){f.s='gullet';f.k=0;}
  }else if(f.s==='gullet'){
   f.k+=dt*1.1;var g=bez(GULLET,Math.min(1,f.k));f.x=g[0];f.y=g[1];
   if(f.k>=1){st.food.splice(i,1);if(++st.eaten%4===0)st.vac.push({t:0,p:(st.eaten/4)*2.4,x:GULLET[3][0],y:GULLET[3][1]});}
  }else{                       // too big or not food: carried out past the edge
   f.k+=dt;f.x+=f.side*(70+40*f.k)*dt;f.y+=(f.k<.5?-10:40)*dt;
   if(f.k>2||f.x<0||f.x>420)st.food.splice(i,1);
  }
 }
 st.vac.forEach(function(v){v.t+=dt;var a=v.t*.35+v.p,p=Math.min(1,v.t/2);v.x=v.x+(CX+16+Math.cos(a)*30-v.x)*dt*p;v.y=v.y+(205+Math.sin(a)*42-v.y)*dt*p;});
 while(st.vac.length>6)st.vac.shift();
}

function draw(cv,now){
 var st=cv._st,W=cv.clientWidth,dpr=Math.min(2,devicePixelRatio||1);if(!W)return;
 if(!st)st=cv._st=newState(now);
 var H=Math.round(Math.min(460,W*.86));
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
 var dt=Math.min(.05,Math.max(0,(now-st.last)/1000));st.last=now;if(st.on)step(st,dt);
 var g=cv.getContext('2d'),k=Math.min(W/420,(H-22)/340),ox=(W-420*k)/2,cil=window.Paramecium.cilium;
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#f4fafa';g.fillRect(0,0,W,H);
 g.save();g.translate(ox,22);g.scale(k,k);g.lineCap='round';g.lineJoin='round';
 function line(pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.stroke();}
 function oval(x,y,rx,ry,fill,stroke,w){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w||1.5;g.stroke();}}
 // the current, as faint arrows that move with it
 if(st.on){
  g.setLineDash([9,9]);g.lineDashOffset=-st.t*46;
  [-1,1].forEach(function(s){
   g.strokeStyle='rgba(74,160,196,.55)';g.lineWidth=2.5;g.beginPath();g.moveTo(CX+s*170,14);g.bezierCurveTo(CX+s*60,10,CX+s*14,50,CX+s*14,96);g.stroke();
   g.beginPath();g.moveTo(CX+s*40,92);g.bezierCurveTo(CX+s*120,70,CX+s*150,140,CX+s*168,190);g.stroke();
  });
  g.setLineDash([]);
 }
 // the ring of cilia: the far half first, so the cell covers its roots
 function ring(front){
  var P=new Path2D(),R=new Path2D(),i,j,a,q,u,c,N=96;
  for(i=0;i<N;i++){
   a=i/N*TAU;if((Math.sin(a)>=0)!==front)continue;
   q=rim(a);u=frac(st.t*1.5-i/N*11);c=cil(u,7);
   var tx=-Math.sin(a),ty=Math.cos(a)*RY/RX,tl=Math.hypot(tx,ty),nx=Math.cos(a)*.55,ny=-1+Math.sin(a)*.5,nl=Math.hypot(nx,ny),L=30,path=u<.4?P:R;
   tx/=tl;ty/=tl;nx/=nl;ny/=nl;
   for(j=0;j<c.length;j++){var X=q[0]+(tx*c[j][0]*.8+nx*(c[j][2]+.15*Math.abs(c[j][1])))*L,Y=q[1]+(ty*c[j][0]*.8+ny*(c[j][2]+.15*Math.abs(c[j][1])))*L;j?path.lineTo(X,Y):path.moveTo(X,Y);}
  }
  g.strokeStyle='rgba(52,132,165,.7)';g.lineWidth=1.3;g.stroke(R);g.strokeStyle='#135c7c';g.lineWidth=2.1;g.stroke(P);
 }
 ring(false);
 // the surface it is stuck to
 line([[140,321],[280,321]],'#5b6b66',5);
 // body
 g.beginPath();g.moveTo(LEFT[0][0],LEFT[0][1]);g.bezierCurveTo(LEFT[1][0],LEFT[1][1],LEFT[2][0],LEFT[2][1],LEFT[3][0],LEFT[3][1]);
 g.lineTo(RIGHT[3][0],RIGHT[3][1]);g.bezierCurveTo(RIGHT[2][0],RIGHT[2][1],RIGHT[1][0],RIGHT[1][1],RIGHT[0][0],RIGHT[0][1]);
 g.ellipse(CX,CY,RX,RY,0,0,Math.PI);g.closePath();g.fillStyle='#bfe3df';g.fill();g.strokeStyle='#2f7d8d';g.lineWidth=2.5;g.stroke();
 g.save();g.clip();
 [.2,.35,.5,.65,.8].forEach(function(f){var x=CX-RX+2*RX*f;g.strokeStyle='rgba(47,125,141,.3)';g.lineWidth=2;g.beginPath();g.moveTo(x,CY+24);g.quadraticCurveTo(x+(CX-x)*.5,200,CX+(x-CX)*.1,318);g.stroke();});
 g.restore();
 // short cilia all over the sides
 [LEFT,RIGHT].forEach(function(side,s){
  g.strokeStyle='rgba(19,92,124,.8)';g.lineWidth=1.1;g.beginPath();
  for(var i=1;i<30;i++){var p=bez(side,i/31),w=Math.sin(st.t*11-i*.8),dir=s?1:-1;g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]+dir*6,p[1]-w*3,p[0]+dir*10,p[1]+w*5);}
  g.stroke();
 });
 // the disc and the mouth
 oval(CX,CY,RX,RY,'#d7efec','#2f7d8d',2);
 g.strokeStyle='rgba(47,125,141,.45)';g.lineWidth=1.5;g.beginPath();
 for(var i=0;i<=80;i++){var t=i/80,q=rim(MOUTH-(1-t)*TAU*1.4,.2+.66*t);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);}g.stroke();
 g.strokeStyle='#6fb0ac';g.lineWidth=13;g.beginPath();g.moveTo(GULLET[0][0],GULLET[0][1]);g.bezierCurveTo(GULLET[1][0],GULLET[1][1],GULLET[2][0],GULLET[2][1],GULLET[3][0],GULLET[3][1]);g.stroke();
 oval(M0[0],M0[1],9,6,'#3c827f','#1d5560',1.5);
 // long beaded macronucleus
 var NUC=[[176,160],[175,176],[178,192],[185,205],[194,217],[203,229],[208,244],[209,260]];
 line(NUC,'#8f86ad',4);NUC.forEach(function(p){oval(p[0],p[1],8,9,'#8f86ad','#5b5480');});
 // food vacuoles
 st.vac.forEach(function(v){oval(v.x,v.y,10,10,'#cfe3a8','#55813a',1.5);[[-3,-2],[3,1],[-1,4],[2,-4]].forEach(function(d){oval(v.x+d[0],v.y+d[1],1.9,1.9,'#5a4a22');});});
 // contractile vacuole: fills with water, then squeezes it out of the cell
 var c=frac(st.t/6),R=c<.88?5+12*(c/.88):17-12*((c-.88)/.12);
 oval(160,150,R,R,'#ffffff','#2f6fa0',2);
 if(c>.88||c<.05){g.strokeStyle='#4aa0c4';g.lineWidth=2.5;[-.35,0,.35].forEach(function(o){var a=Math.PI+.25+o,r0=R+10,r1=R+24;g.beginPath();g.moveTo(160+Math.cos(a)*r0,150+Math.sin(a)*r0);g.lineTo(160+Math.cos(a)*r1,150+Math.sin(a)*r1);g.stroke();});}
 ring(true);
 st.food.forEach(function(f){oval(f.x,f.y,f.r,f.r,f.reject?'#8a9aa0':'#7a5a16');});
 g.restore();
 // names, at a size that can always be read
 g.font='12px system-ui,sans-serif';
 function name(words,x,y,px,py,right){
  var sx=ox+x*k,sy=22+y*k;g.strokeStyle='#54707a';g.lineWidth=1;g.beginPath();g.moveTo(ox+px*k,22+py*k);g.lineTo(sx+(right?-3:3),sy-4);g.stroke();
  g.fillStyle='#10363f';g.textAlign=right?'left':'right';words.split('|').forEach(function(w,i){g.fillText(w,sx,sy+i*13);});
 }
 name('beating|cilia',96,92,124,108,false);
 name('contractile|vacuole',96,164,152,152,false);
 name('macro-|nucleus',96,228,178,212,false);
 name('mouth',324,138,M0[0]+8,M0[1],true);
 name('food|vacuole',324,212,220,232,true);
 name('stuck to a|surface',324,296,224,316,true);
 g.textAlign='center';g.font='700 13px system-ui,sans-serif';g.fillStyle=st.on?'#1d5560':'#a4492f';
 g.fillText(st.on?'the cilia pull water and food toward the mouth':'cilia still: no current, no food arrives',W/2,16);
}
function loop(now){
 var list=document.querySelectorAll('canvas[data-stentor]');
 for(var i=0;i<list.length;i++)draw(list[i],now);
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-stentor-stop]');if(!b)return;
 var cv=b.parentNode.querySelector('canvas[data-stentor]');if(!cv||!cv._st)return;
 cv._st.on=!cv._st.on;b.textContent=cv._st.on?'Stop the cilia':'Start the cilia';
});
})();

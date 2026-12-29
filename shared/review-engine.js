/* Spaced review for BIOS101: which questions come back today. Pure logic (review.html draws it, test-review.mjs runs it in Node).
 * The calendar is semester.json + the lab weeks in labs.json:
 *   a quiz at the start of lab N asks about lab N-1 (none at lab 6); Exam I = labs 1-5; Exam II = labs 6-10; after Exam II nothing.
 * The rules (Stephen, 12/27/2026):
 *   a lab's questions start the day after that lab; right -> back after 3, 7, 14 days, but never later than the day before its next quiz or exam;
 *   a lab with no quiz gets half of each set in its exam week (12/28/2026);
 *   wrong -> back tomorrow, and first in line; the week before an exam mixes its labs; labs whose exam has passed stop. */
(function(root){
'use strict';
var SIZE=12,GAPS=[3,7,14,21];
function day(s){return Math.round(Date.parse(s+'T00:00:00Z')/864e5);}
function iso(n){return new Date(n*864e5).toISOString().slice(0,10);}
function calendar(sem,labs,section){
  var sec=(sem.sections||[]).filter(function(s){return s.id===section;})[0]||(sem.sections||[])[0]||{day:3};
  var lab={},tests=[];
  labs.forEach(function(l){if(l.week)lab[+l.n]=day(l.week)+sec.day-1;});       // week = the Monday
  (sem.quizzes||[]).forEach(function(q){if(lab[q.lab]!==undefined)tests.push({type:'quiz',n:q.n,date:lab[q.lab],labs:[q.covers]});});
  (sem.labExams||[]).forEach(function(x){
    if(!x.date)return;var l=[],i;for(i=x.labs[0];i<=x.labs[1];i++)l.push(i);
    tests.push({type:'exam',n:x.n,date:day(x.date)+(sec.day-((new Date(x.date+'T00:00:00Z')).getUTCDay()||7)),labs:l});
  });
  tests.sort(function(a,b){return a.date-b.date;});
  return {lab:lab,tests:tests,section:sec.id};
}
function next(cal,l,t){return cal.tests.filter(function(x){return x.date>=t&&x.labs.indexOf(l)>=0;})[0]||null;}
// open: the lab has been met, and a quiz or exam on it is still to come
function openLabs(cal,t){return Object.keys(cal.lab).map(Number).filter(function(l){return t>cal.lab[l]&&next(cal,l,t);});}
function plan(cal,bank,state,today,size){
  var t=day(today),open=openLabs(cal,t),q=state.q||{};size=size||SIZE;
  var coming=cal.tests.filter(function(x){return x.date>=t;})[0]||null;
  var exam=coming&&coming.type==='exam'&&coming.date-t<=7?coming:null;
  var quizLab=coming&&coming.type==='quiz'?coming.labs[0]:null;
  var eve=coming&&coming.date-t<=1;                                             // the day before, or the morning itself
  var rows=[];
  bank.forEach(function(x){
    if(open.indexOf(x.lab)<0&&!(x.from&&today>x.from&&next(cal,x.lab,t)))return;   // from: learned before its lab met
    var r=q[x.id];if(r&&r.last===today)return;                                  // once a day
    var due=!r||r.due<=today,weak=r&&(r.miss>0||r.n<2);
    var last=exam&&exam.labs.indexOf(x.lab)>=0&&(weak||!r)||eve&&coming.labs.indexOf(x.lab)>=0;
    if(!due&&!last)return;
    var rank=r&&r.miss&&!r.n?0:r&&due?1:!r?2:3;
    rows.push({x:x,rank:rank,key:hash(x.id+today)});
  });
  rows.sort(function(a,b){return a.rank-b.rank||a.key-b.key;});
  // turns are taken between the labs, so no set is all one lab
  function deal(list){var by={},order=[],out=[];list.forEach(function(r){if(!by[r.x.lab]){by[r.x.lab]=[];order.push(r.x.lab);}by[r.x.lab].push(r);});
    for(var i=0;out.length<list.length;i++)order.forEach(function(l){if(by[l][i])out.push(by[l][i]);});return out;}
  var set;
  // a lab with no quiz (Lab 5, Lab 10) is met only in its exam week: it gets half of each set, or most of it is never shown
  var lone=coming&&coming.type==='exam'?open.filter(function(l){return coming.labs.indexOf(l)>=0&&!cal.tests.some(function(x){return x.type==='quiz'&&x.labs.indexOf(l)>=0;});})[0]:undefined;
  if(lone!==undefined){
    var first=function(r){return r.rank===0?0:r.rank===2?1:2;};          // missed, then never seen, then the rest
    var own=rows.filter(function(r){return r.x.lab===lone;}).sort(function(a,b){return first(a)-first(b)||a.key-b.key;}),rest=deal(rows.filter(function(r){return r.x.lab!==lone;}));
    set=own.slice(0,Math.max(Math.floor(size/2),size-rest.length));
    set=set.concat(rest.slice(0,size-set.length));
  }else if(quizLab&&!exam){
    var mine=rows.filter(function(r){return r.x.lab===quizLab;}),older=deal(rows.filter(function(r){return r.x.lab!==quizLab&&r.rank<2;}));
    var keep=Math.min(older.length,Math.floor(size/4));
    set=mine.slice(0,size-keep).concat(older.slice(0,keep));
    if(set.length<size)set=set.concat(rows.filter(function(r){return set.indexOf(r)<0;}).slice(0,size-set.length));
  }else set=deal(rows).slice(0,size);
  set.sort(function(a,b){return (a.rank===0?0:1)-(b.rank===0?0:1);});
  return {set:set.map(function(r){return r.x;}),waiting:rows.length,open:open,next:coming&&{type:coming.type,n:coming.n,date:iso(coming.date),labs:coming.labs,days:coming.date-t},
    starts:open.length?null:firstStart(cal,t),over:!coming};
}
function firstStart(cal,t){var d=Object.keys(cal.lab).map(function(l){return cal.lab[l]+1;}).filter(function(d){return d>=t;}).sort(function(a,b){return a-b;})[0];return d?iso(d):null;}
// one answer
function answer(cal,state,item,right,today){
  var t=day(today),q=state.q||(state.q={}),r=q[item.id]||{n:0,miss:0};
  if(right){r.n+=1;var G=item.gaps||GAPS,due=t+G[Math.min(r.n,G.length)-1],nx=next(cal,item.lab,t+2);
    if(nx&&due>nx.date-1)due=nx.date-1;r.due=iso(due);}
  else{r.n=0;r.miss+=1;r.due=iso(t+1);}
  r.last=today;q[item.id]=r;return r;
}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
var api={calendar:calendar,plan:plan,answer:answer,day:day,iso:iso,hash:hash,SIZE:SIZE};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReviewEngine=api;
})(this);

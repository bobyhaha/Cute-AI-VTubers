;(()=>{
'use strict';
const {PI,sin,cos,max,min,abs,floor,ceil,round}=Math;
const {star,heart,oval,ramp,wash,mix,sat}=Rig,{ease,span}=Motion;
const ink='#272044',milk='#fff8df',honey='#ffce5d',peach='#ff7463',mint='#90f4e0';
const stops=['Seaside Café','Lantern Lane','Starry Summit'];
const pot='pocket-stage.rice-rush.v1';
function create(imgs,{standalone=false}={}){
 let doll,m,g=null,record=0;
 try{record=Math.max(0,Number(localStorage.getItem(pot))||0)}catch{}
 // Three courses. Spacing is specified in seconds to keep the timing
 // equally generous on a phone or a 16:9 output feed.
 function chart(){
  const a=[];let t=2.24;
  for(let zone=0;zone<3;zone++){
   if(zone)t+=1.5;
   const count=[10,13,17][zone];
   const spice=[6+floor(Math.random()*2),3+floor(Math.random()*2),10+floor(Math.random()*2),12+floor(Math.random()*2)];
   for(let i=0;i<count;i++){
    const hot=spice.slice(0,[1,2,4][zone]).includes(i);
    const type=hot?'chili':i===count-1||i===2||i===9?'gold':'rice';
    const gap=[1.05,.87,.73][zone]+[.07,-.05,.07,-.03][i%4];
    a.push({at:t,type,zone,gap,resolved:false,hit:false});t+=gap
   }
  }
  return a
 }
 function begin(){
  if(!doll)doll=Festival.make(imgs,0);
  m=Motion.create(0);const notes=chart();
  g={mode:'intro',paused:false,clock:0,t:0,score:0,streak:0,best:0,bites:0,perfect:0,dodged:0,spicy:0,
     zone:0,change:-9,notes,end:notes[notes.length-1].at+1.3,since:5,flash:'',good:false,bonus:false,blink:0,
     boost:0,charge:0,chew:2,biteTime:.79,queued:[],lastTap:-2,stateTime:0,record:false};
  m.update(.01,0,0,opts(),[])
 }
 function opts(){
  const grin=g.mode==='results'&&g.bites>=20;
  return {cast:'mio',slots:[0,1],lead:'mio',mood:grin?'love':g.spicy>.54?'shock':g.since<.39&&!g.good?'pout':'smile',
   look:{x:g.mode==='play'?.3*sin(g.clock*3):-.23,y:g.mode==='play'?.52:.08,tilt:.19*sin(g.clock*2.6)}}
 }
 function pause(){if(g&&g.mode==='play')g.paused=!g.paused}
 function start(){
  if(g.mode==='results')begin();
  g.mode='play';g.stateTime=0;g.t=0;g.chew=2
 }
 function flash(text,ok,special=false){g.flash=text;g.good=ok;g.bonus=special;g.since=0}
 function miss(text){g.streak=0;g.charge=0;flash(text,false)}
 function tap(){
  if(!g)return;
  if(g.paused){g.paused=false;return}
  if(g.mode!=='play'){if(g.mode==='intro'||g.stateTime>.44)start();return}
  if(g.t-g.lastTap<.215||g.t<.56)return;
  g.lastTap=g.t;
  let best=null,delta=100;
  for(const n of g.notes)if(!n.resolved&&abs(n.at-g.t)<delta){delta=abs(n.at-g.t);best=n}
  if(!best||delta>.235){
   if(best&&delta<.39&&best.type!=='chili'){best.resolved=true;miss('Too early')}
   else if(g.since>.5&&g.t>1.58&&g.t<g.end-1.3)miss('Wait for the ring');
   return
  }
  best.resolved=true;best.hit=true;
  if(best.type==='chili'){g.spicy=1.1;miss('Too spicy!');return}
  const perfect=delta<=.095,gold=best.type==='gold';
  if(perfect)g.perfect++;
  g.bites++;g.streak++;g.best=max(g.best,g.streak);
  if(g.boost<=0&&++g.charge>=5){g.boost=4.9;g.charge=0}
  const pts=((perfect?150:80)+min(10,g.streak-1)*12)*(gold?3:1)*(g.boost>0?2:1);
  g.score+=pts;
  const dur=min(.88,best.gap*.93);
  // Queue a second bite if an early tap follows a late one.
  if(g.chew<g.biteTime)g.queued.push(dur);else{g.chew=0;g.biteTime=dur}
  flash((gold?'Golden!':perfect?'Perfect!':'Yum!')+'  +'+pts,true,gold||perfect);
 }
 function update(dt){
  if(!g||g.paused)return;
  g.clock+=dt;g.stateTime+=dt;
  if(g.mode==='play'){
   g.t+=dt;g.since+=dt;g.boost=max(0,g.boost-dt);g.spicy=max(0,g.spicy-dt);g.chew+=dt;
   if(g.chew>=g.biteTime&&g.queued.length){g.chew-=g.biteTime;g.biteTime=g.queued.shift()}
   for(const n of g.notes){
    if(g.t>=n.at-1.67&&n.zone>g.zone){g.zone=n.zone;g.change=g.t}
    if(!n.resolved&&g.t>n.at+.235){
     n.resolved=true;
     if(n.type==='chili'){g.dodged++;g.score+=40;flash('Dodged!  +40',true)}
     else miss('Miss')
    }
   }
   if(g.t>=g.end){
    g.mode='results';g.stateTime=0;g.record=g.score>record;
    record=max(record,g.score);try{localStorage.setItem(pot,String(record))}catch{}
   }
  }
  let d=dt;
  while(d>0.00001){let q=min(d,1/90);m.update(q,g.clock-d+q,0,opts(),[]);d-=q}
 }
 function draw(c,w,h,bg='port'){
  if(!g)return;
  const play=g.mode==='play',intro=g.mode==='intro',t=g.clock;
  const scale=min(w/526,h/700),W=w/scale,H=h/scale,mid=W/2,small=W<865;
  const k=small?min(W/565,H/870):min(1.16,W/1150,H/700);
  const paper=(x,y,a,b,r,f,edge,lw=2)=>{
   c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=f;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
  };
  const txt=(str,x,y,size,color=milk,weight=760,stroke=0,align='center')=>{
   c.textAlign=align;c.textBaseline='middle';c.font=min(900,round(weight/100)*100)+' '+size+'px Inter, sans-serif';
   if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeText(str,x,y)}
   c.fillStyle=color;c.fillText(str,x,y)
  };
  function line(p,f,s,l=2.4){const d=new Path2D(p);if(f){c.fillStyle=f;c.fill(d)}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke(d)}}
  function morsel(x,y,size,type,phase=0){
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(.07*sin(t*5+phase));
   if(type==='chili'){
    line('M15 -21 Q36 -9 17 10 Q3 28 -27 20 Q-33 18 -23 15 Q-3 6 0 -9 Q2 -22 15 -21Z',ramp(c,-17,20,'#ffab56','#fd4a3d','#bf243f'),ink,3);
    line('M3 -13 Q11 -26 21 -25 Q23 -35 32 -32 L34 -27 Q25 -28 25 -19 L29 -8 L17 -13 L14 -8Z','#70bc62',ink,2.7);
    line('M-8 11 Q2 5 5 -5',null,'#ffcca2',3);
   }else{
    const gold=type==='gold';
    if(gold)wash(c,0,0,57,57,'255,196,60',.9);
    line('M-31 9 Q-31 4 -25 -5 L-13 -24 Q-9 -32 0 -32 Q9 -32 14 -23 L28 -3 Q39 16 24 22 Q0 29 -23 22 Q-33 20 -31 9Z',gold?ramp(c,-29,25,'#fff9b6','#ffdc59','#ee912c'):ramp(c,-29,25,'#fff','#fff8e7','#d7c5c8'),ink,3);
    line('M-11 23 L-11 14 Q-11 10 -7 10 H8 Q11 10 11 14 V23 Q0 26 -11 23Z','#285057',ink,2);
    for(let j of [-1,1]){oval(c,12*j,-3,2.6,4.2,ink);oval(c,j*18,3,4.6,2.2,'#fb9e90')}
    line('M-4 1 Q0 7 4 1',null,ink,2.1);
    line('M-9 -18 l-2 3 M0 -25 l3 3 M15 -12 l2 3',null,gold?'#e7a333':'#ddccbe',1.8);
    if(gold){star(c,-24,-19,13,'#fff9ce');star(c,24,-27,8,'#fff9ce')}
   }
   c.restore()
  }
  c.save();c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
  function scene(i){
   const a=imgs[i?33:32]||imgs[22],sheet=a!==imgs[22];
   const x=sheet&&i===0?a.width*.5:0,y=sheet&&i!==1?a.height*.5:0;
   const sw=(sheet?a.width*.5:a.width)-8,sh=(sheet?a.height*.5:a.height)-8;
   const z=max(W/sw,H/sh)*1.037;
   c.drawImage(a,x+4,y+4,sw,sh,(W-sw*z)*(.5+.07*sin(.52*t)),(H-sh*z)*.55,sw*z,sh*z)
  }
  if(bg==='green'){c.fillStyle='#00ff00';c.fillRect(0,0,W,H)}
  else if(bg!=='clear'){
   const z=play?g.zone:intro?1:2;
   scene(z);
   if(play&&g.t-g.change<.6){c.save();c.globalAlpha=1-ease((g.t-g.change)/.6);scene(max(0,z-1));c.restore()}
   c.fillStyle=ramp(c,0,H,'#160e3990','#2e1b3f38','#1f1747a9');c.fillRect(0,0,W,H);
   for(let i=0;i<29;i++){
    let a=(i*.751+t*.064)%1;
    oval(c,W*((.611*i+.016*t)%1),H*(1-a),1.2+i%3,1.2+i%3,'#ffe5a49b')
   }
  }
  const lane=H-110;
  const dsize=play?min(W*1.36,(lane-92)*1.51):small?min(H*.49,W*.97):min(H*.94,W*.488);
  const x=play||small?mid:mid+min(W*.213,268*k),y=play?78+max(0,lane-178-dsize)*.6:small?(H-414*k-dsize)*.5:((H-dsize)*.55);
  const p={...m.p,rice:1,meal:0};
  if(play&&g.chew<g.biteTime){
   p.meal=1.705*g.chew/g.biteTime+(g.bites%2===0?1.72:0);
   p.bob+=5*sin(g.chew/g.biteTime*PI*2);
   p.love=g.boost>0?.86:.08;
  }else if(!play){
   p.meal=g.mode==='intro'?(g.clock+.41)%4.52:3.84;
   p.love=intro?0:g.bites>15?.93:.2;
  }
  c.save();
  if(play){c.beginPath();c.rect(0,0,W,lane+6);c.clip()}
  c.translate(x,y+sin(t*2.8)*3);c.scale(dsize/1200,dsize/1200);c.translate(-522,0);
  Festival.draw(c,doll,p);c.restore();
  const confetti=(cx,cy,age,radius)=>{
   for(let i=0;i<20;i++){
    const angle=i*2.4,b=age*(.6+.4*(i%3)/2);
    const sx=cx+cos(angle)*radius*b,sy=cy+sin(angle)*radius*b+92*b*b;
    star(c,sx,sy,(1-age)*(i%2?15:9),[milk,honey,peach,mint][i%4])
   }
  };
  if(!play){
   const X=small?mid:mid-min(W*.226,292*k),Y=small?H-242*k:H*.5;
   if(!intro&&g.stateTime<1.3)confetti(x,y+.33*dsize,g.stateTime/1.3,440);
   c.save();c.translate(X,Y);c.scale(k,k);
   paper(-228,-181,456,395,48,'#21163370');
   paper(-228,-189,456,394,48,'#fff9e9','#43304f',4);
   paper(-217,-178,434,372,40,'#fff9e9','#eec9ae',2);
   paper(-151,-211,302,46,23,ink,'#ffc177',2);
   txt(intro?'DEEPSEEK’S DINER':g.record?'NEW HIGH SCORE':'KITCHEN CLOSED',0,-187,18,honey,865);
   if(intro){
    c.save();c.rotate(-.041);
    txt('Rice Rush',0,-99,75,ink,945,12);txt('Rice Rush',0,-104,75,'#ff885f',945,8);txt('Rice Rush',0,-108,75,'#fff2bd',945);
    c.restore();
    txt('Tap as the rice reaches the ring.',0,-37,21,ink,720);
    for(let j=0;j<3;j++){
     const dx=(j-1)*123;morsel(dx,18,.92,['rice','gold','chili'][j],j);
     txt(['Tap','Triple','Skip'][j],dx,63,17,ink,810)
    }
   }else{
    txt(g.score.toLocaleString(),0,-107,67,ink,920);
    txt(g.bites===33?'Every last grain!':g.bites>=25?'Rice champion!':g.bites>=12?'Happy whale!':'Room for more!',0,-47,24,'#b54b36',810);
    for(let j=0;j<3;j++){
     const dx=(j-1)*127;txt([g.bites,g.perfect,g.best][j]+'',dx,14,34,ink,910);
     txt(['Bites','Perfect','Best chain'][j],dx,48,16,'#70556c',780)
    }
   }
   const bounce=sin(t*4)*1.6;
   paper(-160,101,320,57,28,'#a74743');
   paper(-160,94+bounce,320,57,28,'#ff795b','#6a3349',2.8);
   txt(intro?'Tap to start':'Tap to replay',-8,123+bounce,24,'#2f1e42',840);
   line('M112 114l10 9 -10 9',null,ink,4);
   txt('Best score   '+record.toLocaleString(),0,176,16,'#805b63');
   c.restore()
  }else{
   // The target occupies the same 470 ms interval at every scroll speed.
   const tempo=255+47*g.zone,radius=tempo*.235;
   const scoreY=45,wide=W>740;
   const spread=min(mid-66,355);
   paper(mid-spread,16,2*spread,57,28,'#211e43ee','#ffdea3',2);
   txt(g.score.toLocaleString()+' pts',mid-spread*.61,scoreY,wide?25:19,honey,850);
   txt(g.bites+(g.bites===1?' bite':' bites'),mid,scoreY,wide?22:18,milk);
   txt(ceil(max(0,g.end-g.t))+'s',mid+spread*.64,scoreY,21,mint,870);
   const meter=min(W*.47,300);
   for(let i=0;i<5;i++)paper(mid-meter*.5+i*meter/5,65,meter/5-3,10,5,i<g.charge||g.boost>0?honey:'#74688c',ink,1.6);
   if(g.boost>0){
    paper(mid-100,83,200,33,17,ink);txt('FEVER ×2   '+ceil(g.boost)+'s',mid,100,17,honey);
    for(let i of [-1,1])wash(c,mid+i*W*.45,H*.4,143,200,'255,163,42',.4)
   }
   if(wide){
    paper(15,105,196,44,22,'#271e40e8');txt(stops[g.zone],113,127,18,'#ffdf9e');
    if(g.streak>1){txt('×'+g.streak,109,202,61,milk,950,9);txt('COMBO',109,249,19,honey,850,5)}
   }
   const fade=H-173;
   c.fillStyle=ramp(c,fade,H,'#3b224d00','#302246ed',ink);c.fillRect(0,fade,W,173);
   paper(-20,lane-44,W+40,95,12,'#252040f5','#efb677',3);
   for(let i=-80+((g.t*tempo)%74);i<W+18;i+=74){
    line('M'+i+' '+(lane-29)+'l-9 27 9 27',null,'#65557559',6)
   }
   const near=g.notes.find(n=>!n.resolved&&abs(g.t-n.at)<.235);
   const rim=near?near.type==='chili'?peach:mint:honey;
   wash(c,mid,lane,144,93,near?'121,239,212':'255,180,87',.33);
   oval(c,mid,lane,radius,61,'#443956');c.strokeStyle=ink;c.lineWidth=10;c.stroke();c.strokeStyle=rim;c.lineWidth=6;c.stroke();
   for(const n of g.notes){
    const a=n.at-g.t,sx=mid+a*tempo;
    if(sx< -55||sx>W+55||n.hit)continue;
    c.save();if(n.resolved)c.globalAlpha=.42;
    morsel(sx,lane+3*sin(a*6),near===n?1.27:1.09,n.type,n.at);c.restore()
   }
   if(g.good&&g.since<.55)confetti(mid,lane-15,g.since/.55,146);
   if(g.since<.61){
    const v=g.since/.61,dx=mid+(wide?min(W*.265,300):0),dy=wide?H*.38:lane-110;
    c.save();c.globalAlpha=1-ease((v-.72)/.28);
    if(g.good)for(let i of [-1,1])heart(c,dx+91*i,dy-47*v-21,11+sin(v*PI)*4,'#ff93a9');
    txt(g.flash,dx,dy-40*v,wide?27:21,g.good?g.bonus?honey:mint:'#ffaf99',880,7);c.restore()
   }
   const instruction=g.t<2.11?'Tap when the rice is inside the ring':g.t-g.change<1.55?'Next stop  ·  '+stops[g.zone]:near?.type==='chili'?'Skip the chili!':g.streak>1?'×'+g.streak+' combo   ·   '+(g.boost?'Double points!':'Five in a row for Fever'):'Tap rice   ·   Skip chili   ·   Gold ×3';
   txt(instruction,mid,H-24,wide?20:17,near?.type==='chili'?'#ffadab':milk)
  }
  if(g.paused){
   c.fillStyle='#171432c2';c.fillRect(0,0,W,H);
   txt('Paused',mid,H*.5-20,48,honey,870);txt('Tap to resume',mid,H*.5+35,23)
  }
  c.restore();
  if(!standalone||play){
   c.save();c.translate(w-24,24);oval(c,0,0,17,'#211c40df');c.lineCap='round';
   line(standalone?g.paused?'M-4 -6L5 0L-4 6Z':'M-4 -5V5M4 -5V5':'M-5 -5L5 5M5 -5L-5 5',null,milk,2.7);c.restore()
  }
 }
 return {begin,update,tap,draw,pause,active:()=>!!g,end(){g=null},read:()=>g&&{...g}}
}
window.RiceRush={create};
})();

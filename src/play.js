// An optional 16-target reaction challenge. A miss consumes its target.
;(()=>{
 const {min,max,abs,sin,cos,PI}=Math;
 const {sat,star,oval}=Rig;
 function create(){
  let key=null,play=null,record=0;
  const limit=16;
  function begin(){
   key=0;
   play={score:0,chain:0,best:0,hit:0,perfect:0,round:1,result:'',time:0,ended:false,tx:.5,ty:.46};
   target();
  }
  function target(){
   const g=play;
   g.length=1.46-.035*g.round+[.06,-.07,.16,.04][g.round%4]+(g.round===1?.38:0);
   g.length+=Math.random()*.18;
   g.safe=.235-.005*g.round;
   g.time=0;g.result='';
   g.tx=.5+(Math.random()-.5)*.12;g.ty=.38+Math.random()*.18;
  }
  function resolve(){
   const g=play,delta=g.time-g.length;
   g.elapsed=0;
   if(abs(delta)<=g.safe){
    let perfect=abs(delta)<.076;
    g.result=perfect?'Perfect!':'Catch!';
    g.chain++;g.best=max(g.best,g.chain);g.hit++;
    if(perfect)g.perfect++;
    g.score+=(perfect?150:90)+15*min(8,g.chain-1);key=perfect?(g.chain%3?'wink':'hop'):'clap'
   }else{
    g.result=delta<0?'Early':'Late';g.chain=0;key='shake'
   }
  }
  function tap(){
   if(!play)return;
   if(play.ended){begin();return}
   if(play.result||play.time<.12)return;
   resolve()
  }
  function update(dt,o,engine){
   if(!play)return o;
   const g=play;
   if(key){engine.cue(key);key=null}
   if(g.ended)return o;
   g.time+=dt;
   if(g.result){
    g.elapsed+=dt;
    if(g.elapsed>.65){
     if(g.round===limit){g.ended=true;record=max(record,g.score);engine.cue(g.hit>=10?'laugh':'bow')}
     else{g.round++;target()}
    }
   }else if(g.time-g.length>g.safe)resolve();
   if(!play||g.ended)return o;
   let lead=o.cast==='duo'?(g.round%2?'mio':'alpha'):o.cast,dir=lead==='mio'?1:-1;
   return {...o,lead,look:o.look?.confidence?o.look:{x:o.cast==='duo'?dir*.77:(g.tx-.5)*3,y:(g.ty-.48)*4,tilt:.23*dir},
      mood:g.result&&!g.chain?'pout':g.chain>=4&&g.result?'love':'smile'}
  }
  function draw(c,w,h){
   if(!play)return;
   const g=play,scale=min(w/790,h/515),u=g.time-g.length,x=w*g.tx,y=h*g.ty;
   c.save();c.translate(w*.5,h*.5);c.scale(scale,scale);
   const ink='#252954',gold='#ffd66b',mint='#88efdd';
   function label(str,x,y,pt,col='white'){
    c.font='700 '+pt+'px Inter, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y)
   }
   function pill(x,y,w,h,color){
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.5);c.fillStyle=color;c.fill()
   }
   const top=-h/scale*.5+35;
   if(g.ended){
    c.fillStyle='#25294ac9';c.beginPath();c.roundRect(-229,-121,458,242,43);c.fill();
    star(c,-167,-74,24,gold);star(c,167,-74,24,gold);label('Star Pop',0,-73,29);
    label(g.score+' points',0,-13,48,gold);
    label(g.hit+' of '+limit+' caught    ·    '+g.perfect+' perfect    ·    Best '+record,0,36,17);
    label('Tap for another round    ·    G to exit',0,83,17,mint);c.restore();return
   }
   pill(0,top,326,44,ink);label(g.round+' / '+limit,-106,top,18);label(g.score+' pts',0,top,21,gold);label(g.chain+' in a row',103,top,16,mint);
   pill(0,-top,412,42,ink);label('Tap or press Enter when the ring turns gold',0,-top,17);
   c.translate((x-w*.5)/scale,(y-h*.5)/scale);
   if(g.result){
    const v=g.elapsed/.65;
    if(g.chain>0)for(let j=0;j<16;j++){
      const q=j*2.4,r=(40+112*v)*(1+.16*sin(j*4));
      star(c,r*cos(q),r*sin(q)+58*v*v,14*(1-v*v),j%2?gold:mint)
    }
    c.globalAlpha=sat(2-2*v);pill(0,-40*v,140,54,ink);label(g.result,0,-40*v,24,g.chain?gold:'#ffafc3')
   }else{
    c.globalAlpha=sat(g.time*9);
    const R=46,d=max(R*.72,R+(g.length-g.time)*84),hit=abs(u)<=g.safe;
    const grad=c.createRadialGradient(-17,-25,1,0,0,50);
    grad.addColorStop(0,'#f2ffff');grad.addColorStop(.58,hit?'#ffbb38':'#87d9ed');grad.addColorStop(1,hit?'#feac3d':'#7987d6');
    oval(c,0,0,R,R,grad);c.strokeStyle='white';c.lineWidth=3;c.stroke();
    star(c,0,0,hit?34:26,'white');oval(c,-23,-25,7,5,'#fff');
    c.beginPath();c.arc(0,0,d,0,PI*2);c.lineWidth=hit?12:7;c.strokeStyle=ink;c.stroke();c.lineWidth=hit?8:4;c.strokeStyle=hit?gold:'#d5e8ff';c.stroke()
   }
   c.restore()
  }
  return {begin,draw,update,tap,end(){key=null;play=null},active:()=>!!play,read:()=>play&&{...play}}
 }
 window.StarPop={create};
})();

// Play together. Both solo rigs move on the same stage. Their feet share a
// baseline. World distances below use the rig's native 1200-unit body height.
;(()=>{
 'use strict';
 const {PI,abs,min,max,cos,sin,sign}=Math,{oval,star,heart,wash,sat,mix}=Rig,{ease,span}=Motion;
 const period=16, R=120;
 // Height of a supporting point on each hat or crown at the apex of a hop.
 // Measured with a radius-120 circle, so the ball also fits between ears.
 const crown=[1232,1202,1237,1206,1253,1241,1245,1231,1243,1187,1202,1220,
              1260,1199,1213,1210,1202,1246,1197,1257,1195,1285,1292,1282,1255,1253,1202];
 const crownHeight=id=>crown[id]??1200;
 const hits=[1.0,2.29,3.56,4.75,5.83,6.88];
 // time, left x, right x. Holds either side of contact let both feet plant.
 const paths=[
  [0,-665,665],[1.29,-665,665],[2.12,-575,783],[2.49,-575,783],
  [3.28,-828,580],[3.84,-828,580],[4.48,-670,646],[4.92,-670,646],
  [5.61,-545,785],[6.05,-545,785],[6.64,-595,720],[7.22,-595,720],
  [7.72,-492,954],[8.69,340,1380],[9.08,610,1340],[9.29,610,1340],
  [9.88,-154,1020],[10.68,-1080,-65],[11.14,-1380,-355],
  [11.49,-1335,-605],[11.68,-1335,-605],[12.62,-545,545],
  [13.2,-545,545],[14.1,-595,595],[15.3,-665,665],[period,-665,665]
 ];
 function position(t,i){
  let k=1;
  while(k<paths.length-1&&paths[k][0]<t)k++;
  const a=paths[k-1],b=paths[k];
  return mix(a[1+i],b[1+i],ease((t-a[0])/(b[0]-a[0])))
 }
 const cues=[
  [.05,1,'wave'],[.16,0,'wink'],[1.35,0,'laugh'],[2.56,1,'wink'],
  [3.87,0,'wink'],[5.04,1,'wink'],[7.12,0,'peek'],[7.42,1,'laugh'],
  [8.90,1,'hop'],[9.13,0,'laugh'],[11.20,0,'hop'],[11.47,1,'laugh'],
  [12.64,0,'clap'],[12.8,1,'clap'],[13.75,0,'hop'],[13.79,1,'hop'],
  [14.30,0,'laugh'],[14.47,1,'laugh'],
  ...hits.map((t,k)=>[t-.45,k%2,'hop'])
 ].sort((a,b)=>a[0]-b[0]);
 // Ballistic arcs share their endpoints with the jump timeline.
 function flight(t,ids){
  if(t>8.2)return null;
  const height=i=>crownHeight(ids[i])+R-20;
  const first=hits[0],last=hits[hits.length-1];
  if(t<first){
   const u=t/first;
   return {x:position(first,0)-505*(1-u),y:height(0)+690*(1-u*u),spin:2*t,opacity:ease(t/.36)}
  }
  if(t>=last){
   const u=t-last;
   return {x:position(last,1)+1270*u,y:height(1)+1240*u-955*u*u,spin:2*(first+hits.length-1)+5*u,opacity:1-ease((u-.78)/.47)}
  }
  let k=0;while(t>hits[k+1])k++;
  const a=hits[k],b=hits[k+1],u=(t-a)/(b-a),i=k%2;
  return {x:mix(position(a,i),position(b,1-i),u),
          y:mix(height(i),height(1-i),u)+960*(t-a)*(b-t),
          spin:2*first+2*(k+u),opacity:1}
 }
 function ball(c,x,y,spin,contact,alpha){
  c.save();c.translate(x,y);c.globalAlpha*=alpha;c.scale(R*(1+.13*contact),R*(1-.12*contact));
  c.rotate(spin);
  const colors=['#fb5d66','#fffbeb','#3d98ef','#fffcf3','#f7995d','#fffcee'];
  for(let i=0;i<6;i++){
   const a=i*PI/3,b=(i+1)*PI/3;
   c.beginPath();c.moveTo(-.34,-.42);
   c.quadraticCurveTo(.48*cos(a)-.19,.48*sin(a)-.23,cos(a),sin(a));
   c.arc(0,0,1,a,b+.008);
   c.quadraticCurveTo(.48*cos(b)-.19,.48*sin(b)-.23,-.34,-.42);
   c.fillStyle=colors[i];c.fill()
  }
  oval(c,-.34,-.42,.23,.22,'#fff9e4');
  oval(c,-.34,-.42,.156,.15,'#ffa943');
  c.rotate(-spin);
  const g=c.createRadialGradient(-.2,-.3,.27,0,0,1.03);
  g.addColorStop(0,'#fffad62d');g.addColorStop(.67,'#976fb500');g.addColorStop(1,'#66356361');
  oval(c,0,0,1,1,g);c.strokeStyle='#563857';c.lineWidth=.037;c.stroke();
  c.beginPath();c.arc(0,0,.81,3.73,4.11);c.strokeStyle='#fff7e6ed';c.lineWidth=.075;c.stroke();
  oval(c,-.31,-.73,.045,.045,'#fff7e6');
  c.restore()
 }
 function burst(c,x,y,t,n,kind){
  if(t<0||t>=1)return;
  c.save();c.translate(x,y);c.globalAlpha*=1-t*t;
  for(let j=0;j<n;j++){
   const a=2*PI*j/n+.44,r=(62+221*(1-(1-t)**3))*(1+.2*sin(5*j));
   const dx=cos(a)*r,dy=sin(a)*r*.53-t*160;
   const s=(1-t)*(26+15*(j%3));
   if(kind&&j%2)heart(c,dx,dy,s,'#ff84a5');
   else star(c,dx,dy,s,j%3?'#ffdd78':'#fffdf6')
  }
  c.restore()
 }
 function create(imgs){
  let playing=false,t=0,ids,world;
  const buffers=new WeakMap();
  function options(i,at){
   const side=i?-1:1,x=position(at,i),p=flight(at,ids);
   const stride=sat((position(at+.065,i)-position(at-.065,i))/124,-1,1);
   const chasing=at>7.5&&at<12.55;
   const aim=chasing&&abs(stride)>.08?sign(stride)*.91:side*.82;
   const look=p?{x:sat((p.x-x)/525,-1,1),y:-.89,tilt:.22*(p.x-x)/1500}:
               {x:aim,y:-.11+.17*sin(7*at+i),tilt:side*(.27+.19*cos(4*at))};
   return {slots:[ids[i],ids[1-i]],lead:'mio',cast:'mio',bg:'clear',demo:false,
           portrait:false,mood:at>12.87&&at<13.84?'love':'smile',look,stride}
  }
  function begin(slots){
   ids=slots.slice();t=0;playing=true;
   world=[Pocket.create(imgs),Pocket.create(imgs)];
   for(let i=0;i<2;i++)for(let k=0;k<3;k++)world[i].tick(.1,options(i,0))
  }
  function end(){playing=false;world=null}
  function tick(step){
   const next=t+step;
   for(const [at,i,kind] of cues)if(t<=at&&next>at)world[i].cue(kind);
   t=next;
   for(let i=0;i<2;i++)world[i].tick(step,options(i,t))
  }
  function update(dt){
   if(!playing)return;
   while(dt>1e-8){
    let step=min(dt,1/30,period-t);
    // Split a low-frame-rate update on the cue itself.
    for(const [at] of cues)if(t<at&&at<t+step){step=at-t;break}
    tick(step);dt-=step;
    if(t>=period-1e-8)t=0
   }
  }
  function draw(c,w,h,bg='port'){
   if(!playing||w<1||h<1)return;
   const chase=span(t,7.13,12.99,1.01,.93),finale=span(t,12.1,15.98,1.15,.77);
   const width=2970+1105*chase-560*finale,height=2070-430*chase-553*finale;
   const z=min(w/width,h/height),base=min(h*.935,h*.59+.347*height*z);
   c.save();c.lineCap='round';c.lineJoin='round';
   // The first viewport also draws the chosen stage. Reuse the second
   // transparent backing at stable resolution even while the camera moves.
   const fullScale=Pocket.isDiva(ids[0])?min(w/1070,h/1390):min(w/1430,h/1460);
   world[0].draw(c,w,h,{...options(0,t),bg,film:{x:-position(t,0),y:1200+(h*.5-base)/z,zoom:z/fullScale}});
   const target=min(1500,max(280,Math.ceil(min(w/2350,h/1500)*1550*(c.getTransform?.().a||1))));
   let buffer=buffers.get(c.canvas);
   if(!buffer||buffer.width!==target){
    buffer=document.createElement('canvas');buffer.width=buffer.height=target;buffers.set(c.canvas,buffer)
   }
   const b=buffer.getContext('2d');
   world[1].draw(b,target,target,{...options(1,t),film:{x:0,y:560,zoom:(Pocket.isDiva(ids[1])?1390:1460)/1550}});
   c.translate(w*.5,base);c.scale(z,z);
   if(bg!=='clear'&&bg!=='green'){
    const p=world[1].actors()[0].p;
    wash(c,position(t,1)+p.step,8,504-75*p.air,47,'38,49,92',(1-.47*p.air)*(bg==='city'?.67:bg==='port'?.45:.22))
   }
   c.drawImage(buffer,position(t,1)-775,-1415,1550,1550);
   const p=flight(t,ids);
   if(p){
    const d=min(...hits.map(a=>abs(a-t)));
    const contact=1-ease(d/.088);
    if(bg!=='clear'&&bg!=='green')wash(c,p.x,26,120,18,'53,31,76',.2*p.opacity);
    c.save();c.globalAlpha*=p.opacity;
    for(let j=1;j<=7;j++){
     const tail=flight(t-.024*j,ids);
     star(c,tail.x,(-tail.y)+16*sin(j*2.3),16-j,'#fff1ba')
    }c.restore();
    ball(c,p.x,-p.y,p.spin,contact,p.opacity);
    for(const [k,a] of hits.entries()){
     const i=k%2;
     burst(c,position(a,i),-crownHeight(ids[i]),(t-a)/.48,8,false)
    }
   }
   if(chase>0){
    for(let i=0;i<2;i++){
     const velocity=world[i].actors()[0].p.speed;
     if(abs(velocity)<.2)continue;
     for(let j=0;j<7;j++){
      const a=(t*2.42+j*.143)%1;
      const x=position(t,i)-sign(velocity)*(95+285*a),y=-20-104*a*(1.07-a)*3;
      if(j%2)star(c,x,y,39*(1-a),'#ffe491');
      else oval(c,x,y,29*(1-a),15*(1-a),'#fff8ecd4')
     }
    }
    for(const a of [9.08,11.49])burst(c,(position(a,0)+position(a,1))/2,-665,(t-a)/.74,12,true)
   }
   for(let i=0;i<33;i++){
    const a=(t-14.12-i%5*.037)/1.23;
    if(a<=0||a>=1)continue;
    const side=i%2?1:-1,x=side*(560+sin(19*i)*a*663),y=-605-a*(1690+621*sin(i*7))+a*a*2510;
    c.save();c.translate(x,y);c.rotate(a*9+i);c.globalAlpha*=1-ease((a-.75)/.25);
    if(i%5) {c.fillStyle=['#ffd84a','#ff798f','#66d7e6','#fff3c7'][i%4];c.fillRect(-10,-24,20,48)}
    else heart(c,0,0,52,'#ff92ab');
    c.restore()
   }
   c.restore()
  }
  return {begin,end,update,draw,active:()=>playing,time:()=>t}
 }
 window.PlayTogether={create};
})();

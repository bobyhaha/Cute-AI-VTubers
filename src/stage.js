;(()=>{
'use strict';
const {abs,min,max,sin,cos,PI}=Math,{sat,star,heart,oval,wash,ramp,mix}=Rig,{ease}=Motion;
function bg(c,w,h,b,t,city,port){
 if(b==='clear')return;
 if(b==='green'){c.fillStyle='#00ff00';c.fillRect(0,0,w,h);return}
 if(b==='port'&&port){
   const z=max(w/port.width,h/port.height)*1.06;
   c.drawImage(port,(w-port.width*z)*(.50+.11*sin(t*.19)),(h-port.height*z)*.5,port.width*z,port.height*z);
   c.fillStyle='#23153217';c.fillRect(0,0,w,h);
   for(let j=0;j<25;j++){
    const u=(t*.064*(.7+.55*(j%3)/2)+j*.6183)%1;
    const x=((.3+j*.3178+.32*u+.048*cos(t*1.44+j))%1)*w,y=u*h;
    c.save();c.translate(x,y);c.rotate(sin(t*1.5+j)*1.3);
    const r=h*(.0035+.0036*((j*.72)%1));
    oval(c,0,0,r,abs(.55*cos(j+2.33*t))*r+.05,'#ffdfdfaf');c.restore()
   }
   return
 }else if(b==='city'){
   let z=max(w/city.width,h/city.height)*1.06;
   c.drawImage(city,(w-city.width*z)*(.53+.15*sin(t*.25)),(h-city.height*z)*.52,city.width*z,city.height*z);
   c.fillStyle='#191a4b4c';c.fillRect(0,0,w,h);
 }else{
  c.fillStyle=ramp(c,0,h,'#ecf0fa','#f7f8fb','#f8f6f5','#eaeef9');c.fillRect(0,0,w,h);
  const light=c.createRadialGradient(w*.51,h*.36,0,w*.5,h*.36,w*.45);light.addColorStop(0,'#fffefa');light.addColorStop(1,'#ffffff00');c.fillStyle=light;c.fillRect(0,0,w,h);
  c.save();c.lineWidth=h*.0026;
  for(let i=0;i<9;i++){
   const x=(i*.593+.08)%1*w,y=(i*.325+.16)%1*h+h*.021*sin(i+t*.65),radius=(.028+.034*(1+sin(i*24)))*h;
   oval(c,x,y,radius,radius,'#ffffff33');c.strokeStyle='#ffffff9c';c.stroke();
   c.beginPath();c.arc(x,y,.83*radius,3.68,4.42);c.lineWidth=.055*radius;c.stroke()
  }
  c.restore()
 }
 for(let i=0;i<26;i++){
  const x=(i*.618+.032)%1*w,y=(1.9+(i*.329)%1-(t*.017)%1)%1*h,q=sin(i*35+t*1.9),r=(.008+.0036*q)*h;
  c.save();c.globalAlpha=.47+.25*q;
  const ink=b==='city'?'#befcff':['#bcc9ec','#a8dfdc','#f2d2af'][i%3];
  if(i%2)star(c,x,y,r,ink);else oval(c,x,y,r*.44,r*.44,ink);
  c.restore()
 }
}
function fx(c,i,p,b){
 const s=i?1:-1;
 c.save();c.translate(522+p.step+49*p.body,500-p.jump+p.bob);
 if(p.shock>.13){
  c.save();c.globalAlpha*=sat(p.shock);c.translate(s*354,-261);c.rotate(.07+.14*s);c.lineWidth=17;c.lineCap='round';
  for(let j=-1;j<=1;j++){
    let x=s*64*j; c.beginPath();c.moveTo(x,-6);c.lineTo(x*1.56,-73+22*abs(j));
    c.strokeStyle='#fffdf3';c.stroke();c.strokeStyle='#fbb45c';c.lineWidth=11;c.stroke();c.lineWidth=17
  }c.restore()
 }
 let n=p.love>.12?p.love:p.shy*.78;
 if(n>.02){
  c.save();c.globalAlpha*=sat(n);
  for(let k=0;k<4;k++){
    let a=(p.t*.83+k*.261)%1,x=(k%2?1:-1)*(330+46*sin(a*4+k)+49*a);
    c.save();c.globalAlpha*=sin(PI*a);c.translate(x,68-a*286);c.rotate(.19*cos(k*5+p.t*4));heart(c,0,0,37,'#fff7fc');heart(c,0,0,32,'#f789a3');oval(c,-10,-12,5,6,'#ffcdda');c.restore()
  }c.restore()
 }
 const joy=max(p.stars,p.wink);
 if(joy>.02)for(let k=0;k<5;k++){
  c.save();c.globalAlpha*=sat(joy);star(c,(k%2?1:-1)*(381+43*cos(k)),(-291+148*k)+16*sin(3*p.t+k),23+12*sin(p.t*9+k),'#ffca59');c.restore()
 }
 if(p.sleepy>.02){
  const k=(p.t*.47)%1;
  c.globalAlpha*=sat(p.sleepy);
  for(let n=0;n<3;n++){
   c.save();c.translate(s*(320+38*n),-213-52*n+11*sin(2*p.t+n));c.rotate(.24*sin(3*k+n));c.scale(1+.22*n,1+.22*n);
   c.beginPath();c.moveTo(-14,-13);c.lineTo(14,-13);c.lineTo(-14,13);c.lineTo(14,13);
   c.strokeStyle='#fff';c.lineWidth=12;c.stroke();c.strokeStyle='#7888cc';c.lineWidth=7;c.stroke();c.restore()
  }
 }
 c.restore()
}
function bubble(c,w,h,t,solo){
 const b=Motion.orb(t);
 if(!b.size&&(!b.burst||b.burst>=1))return;
 const x=w*.5+w*(solo?.37:.19)*b.x,y=b.y*h;
 c.save();c.translate(x,y);const diameter=min(w,h)*.19;
 if(b.size){
  let r=diameter*.5*b.size;
  c.save();c.scale(r,r);
  let g=c.createRadialGradient(-.22,-.33,.02,.04,.06,1.1);g.addColorStop(0,'#fafcffe6');g.addColorStop(.46,'#e4ffffc4');g.addColorStop(.79,'#6ddae5df');g.addColorStop(.89,'#f5ecfc');g.addColorStop(1,'#aba3ed');
  oval(c,0,0,1,1,g);c.strokeStyle='#77bcdf';c.lineWidth=.034;c.stroke();oval(c,-.44,-.51,.19,.1,'#fff');oval(c,-.69,-.31,.07,.068,'white');
  c.rotate(sin(t*5)*.23);star(c,.03,.06,.55,'#fff');star(c,.03,.06,.41,'#ffd067');c.restore()
 }
 if(b.burst){
  let a=b.burst;
  c.globalAlpha*=1-ease(a**1.73);
  for(let j=0;j<27;j++){
   let q=j*2.4,r=diameter*((1-(1-a)**2)*(1.09+1.32*(j*.627%1)));
   c.save();c.translate(r*cos(q),r*sin(q)*.78+a*a*h*.44);c.rotate(a*4+q);
   if(j%4===0)heart(c,0,0,diameter*.107,'#f598a1');
   else if(j%3)star(c,0,0,diameter*(.069+.071*sin(j)**2),j%2?'#ffcf6d':'#8eabea');
   else oval(c,0,0,diameter*.043,diameter*.043,'#95e2de');c.restore()
  }
 }
 c.restore()
}
// The three Diva slots use the tall figure rig. Later slots are chibis again.
const isDiva=id=>id>=21&&id<=23;
function create(imgs){
 const rigs=[],city=imgs[2];
 function select(id){
  if(!rigs[id])rigs[id]=isDiva(id)?Divas.make(imgs[8+id-21],id,imgs[11],imgs[12],imgs[13]):Festival.make(imgs,id);
  return rigs[id];
 }
 let yieldToLead=0,track=[0,0],focus=0,resetAt=0,mode='',stopped=[0,0],last=0;
 const clear=()=>{if(mode)actors.forEach(a=>a.brake());yieldToLead=0;track=[0,0];focus=0;stopped=[0,0]};
 let t=0,clock=0,events=[[],[]],actors=[Motion.create(0),Motion.create(1)],queue=[];
 const api={
  reset(){clear();t=0;clock=0;actors=[Motion.create(0),Motion.create(1)];events=[[],[]];queue=[]},
  cue(name){if(Motion.answer[name])queue.push(name)},
  tick(dt,o){
   const lead=(o.cast==='duo'?o.lead:o.cast)==='alpha'?1:0;
   const direction=Math.sign(o.drive||0);
   if(mode!==o.cast||resetAt!==(o.recenter||0)||o.demo&&focus>0)clear();
   mode=o.cast;resetAt=o.recenter||0;
   if(last!==direction){stopped=[0,0];last=direction}
   for(let k of queue){
    events[lead]=events[lead].filter(([a,e])=>a<t&&t-a<1.6&&(k==='wink'||e==='wink'));
    events[lead].push([t,k]);events[1-lead]=[[t+.35,Motion.answer[k]]]
   }queue=[];
   let d=sat(dt,0,.12);
   while(d>1e-7){
    const step=min(1/120,d);t+=step;if(o.demo)clock=(clock+step)%Motion.period;
    focus+=((direction||abs(track[0])+abs(track[1])>5?1:0)-focus)*(1-Math.exp(-step*7));
    const duo=o.cast==='duo';
    for(let i of [lead,1-lead]){
     const yielding=i!==lead&&duo&&o.stride==null&&yieldToLead;
     let pos=actors[i].p;
     actors[i].update(step,t,clock,{...o,stopped,stride:yielding||o.stride},events[i]);
     if(i===lead)yieldToLead=0;
     if(!o.demo&&o.stride==null&&i===lead){
      const start=duo?(i-.5)*1190:0,other=duo?(0.5-i)*1190+track[1-i]:0;
      const reach=duo?1510:1230;
      let x=track[i]+start+pos.speed*step*(580+475*abs(pos.speed));
      // Travel under the foot. The other partner steps aside to keep a readable silhouette.
      if(duo&&abs(x-other)<1030){
       const sign=i?1:-1;
       let aside=sat(x-sign*1030,-reach,reach);
       if(abs(x-aside)<1030){x=aside+sign*1030;stopped[i]=true}
       yieldToLead=abs(aside-other)>.00005?pos.speed:0;
       track[1-i]=aside-(.5-i)*1190
      }
      if(abs(x)>reach)stopped[i]=true;
      track[i]=sat(x,-reach,reach)-start;
     }
    }
    d-=step
   }
  },
  draw(c,w,h,o){
   c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.clearRect(0,0,w,h);
   c.imageSmoothingEnabled=true;c.lineCap='round';c.lineJoin='round';
   bg(c,w,h,o.bg,t,city,imgs[22]);
   const duo=o.cast==='duo',port=o.portrait,space=port?1060:1190;
   const tall=duo?(isDiva(o.slots?.[0])&&isDiva(o.slots?.[1])):isDiva(o.slots?.[o.cast==='mio'?0:1]);
   let z=min(w/(duo?port?2070:2535:port?1120:1430),h/(port?760:1460));
   const geminiSolo=tall&&port&&!duo&&!o.film&&o.slots[o.cast==='mio'?0:1]===23;
   if(tall&&port)z=min(w/(duo?1340:738),h/(o.film?555:730));
   if(tall&&!port&&!o.pet)z=min(w/(duo?2050:1070),h/1390);
   const wide=min(w/(duo?4450:3900),h/1590);
   z=mix(z,wide,ease(focus));
   let base=port?h*.515-z*513:h*.538-z*624;
   let cx=w*.5;
   if(o.film){z*=o.film.zoom??1;base=h*.5-z*o.film.y;cx=w*.5-z*(o.film.x||0)}
   if(tall&&!o.film){cx=w*.5;if(port)base=h*.50-z*(geminiSolo?max(305,682-h*.5/z):max(251,710-h*.5/z))}
   if(o.pet){z=min(w,h)/1440;cx=w*.5;base=h-z*1230}
   if(focus>.01&&!o.film)base+=focus*(h*.89-z*1200-base);
   let list=duo?[0,1]:[o.cast==='mio'?0:1];
   for(let i of list){
    const p=actors[i].p,x=cx+((i-.5)*(tall?mix(port?643:896,1190,focus):mix(space,1190,focus))*duo-522+track[i])*z;
    c.save();c.translate(x,base);c.scale(z,z);
    if(o.bg==='paper'||o.bg==='city'||o.bg==='port'){
     c.save();c.globalAlpha=1-.47*p.air;
     wash(c,522+p.step,1208,504-75*p.air,47,'38,49,92',o.bg==='city'?.67:o.bg==='port'?.45:.22);c.restore()
    }
    const id=o.slots?.[i]??i,r=select(id);
    if(abs(p.speed)>.18&&!o.pet&&o.bg!=='clear'&&o.bg!=='green'){
     for(let j=0;j<5;j++){
      let a=(p.t*2.34+j*.2)%1;
      c.save();c.globalAlpha*=sat((1-a)*abs(p.speed)*.78);
      const trail=522-Math.sign(p.speed)*(65+290*a),ty=1196-110*a*a-15*sin(j*7);
      if(j%2)star(c,trail,ty,12+10*a,'#ffc876');else oval(c,trail,ty,12+18*a,9+10*a,'#ffffffba');c.restore()
     }
    }
    if(isDiva(id))Divas.draw(c,r,p);else Festival.draw(c,r,p);
    if(isDiva(id)){c.save();c.translate(522+p.step,173);c.scale(.449,.449);c.translate(-522-p.step,-500);fx(c,i,p,o.bg);c.restore()}
    else fx(c,i,p,o.bg);c.restore()
   }
   if(o.demo)bubble(c,w,h,clock,!duo);c.restore()
  },
  track:()=>track.slice(),actors:()=>actors, time:()=>clock
 };
 return api
}
window.Pocket={create,isDiva};
})();

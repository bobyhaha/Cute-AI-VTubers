;(()=>{
'use strict';
const canvas=document.getElementById('pet'),c=canvas.getContext('2d');
const o={cast:'mio',lead:'mio',pet:true,slots:[0,1],bg:'clear',demo:false,stride:0,mood:'smile',voice:0,look:null};
const {sat,oval,star,heart}=Rig;
let now=0,last=0,roamAt=7,book=null,lookTo=0,gift=-5,joy=-5,pat=-5,light=0;
function choose(id){
 if(!Number.isInteger(id)||id<0||id>=window.NAMES.length)return;
 o.slots=[id,1];book.reset();gift=joy=pat=-5;light=now;roamAt=now+6;
 if(!o.asleep)book.cue('wave')
}
function action(name){
 if(name==='sleep'){o.asleep=true;o.stride=0;o.look=null;book.reset();return}
 const was=o.asleep;o.asleep=false;roamAt=now+6;
 if(name==='wake'||was){book.cue('wave');return}
 if(name==='pat'){pat=now;book.cue('shy')}
 else if(name==='treat'){gift=now;pat=light=-5;if(o.slots[0]===0)book.cue('rice');else book.cue('hop')}
 else if(Motion.answer[name])book.cue(name)
}
function walk(speed){o.stride=o.asleep?0:sat(Number(speed)||0,-1,1)}
function look(x,y){if(!o.asleep&&Number.isFinite(x)&&Number.isFinite(y)){o.look={x,y};lookTo=now+1.3}}
function treats(){
 c.save();c.scale(canvas.width/1440,canvas.height/1440);
 const p=book.actors()[0].p;
 const a=o.slots[0]===0?-1:now-gift;
 if(a>=0&&a<.91){
   let q=Motion.ease(a/.86);
   c.save();c.translate(199+476*q+p.step,239+514*q-204*Math.sin(q*Math.PI)-p.jump);c.rotate(q*3.8);c.scale(1.25-.98*q**3,1.25-.98*q**3);
   oval(c,0,0,91,91,'#7f4f43');oval(c,0,0,84,84,'#efa760');oval(c,0,-5,80,76,'#ffda90');
   for(let i=0;i<8;i++)oval(c,Math.cos(i*2.4)*20*Math.sqrt(i),Math.sin(i*2.4)*20*Math.sqrt(i),10,10,'#8e4c44');
   c.restore()
 }
 if(a>.86&&a<1.54){
   const q=(a-.86)/.68;
   c.globalAlpha*=1-q*q;
   for(let i=0;i<12;i++){
    const ang=i*2.4,r=(1-(1-q)**3)*(111+39*Math.sin(i));
    oval(c,665+p.step+Math.cos(ang)*r,775+Math.sin(ang)*r+175*q*q,7+5*Math.cos(i),9,'#df9451')
   }
 }
 const b=now-Math.max(light,pat);
 if(b<1.2)for(let j=0;j<5;j++){
   let u=sat((b-.065*j)/.8);
   c.save();c.globalAlpha*=Math.sin(u*Math.PI);
   (pat>=light?heart:star)(c,193+240*j,421+131*Math.cos(j*3)-170*u,47,j%2?'#ffd370':'#ffa7c9');c.restore()
 }
 c.restore()
}
function frame(ts){
 const eating=o.slots[0]===0&&now-gift<4.7;
 const hz=o.asleep?15:Math.abs(o.stride)>.01||now<roamAt-3||eating?60:30;
 if(ts-last<1000/hz-1.1){requestAnimationFrame(frame);return}
 let dt=last?sat((ts-last)/1000,0,.10):1/60;last=ts;now+=dt;
 let d=Math.min(1100,Math.max(160,Math.round(Math.min(innerWidth,innerHeight)*Math.min(3,devicePixelRatio||1))));
 if(d!==canvas.width||d!==canvas.height)canvas.width=canvas.height=d;
 if(now>lookTo)o.look=null;
 if(!o.asleep&&now>=roamAt&&Math.abs(o.stride)<.05){
  const cues=['wink','wave','bow','hop','laugh','shy','peek','clap'];
  book.cue(cues[Math.floor(Math.random()*cues.length)]);roamAt=now+7+Math.random()*10
 }
 o.mood=now-pat<1.55?'love':o.slots[0]!==0&&now-gift<2.15?'joy':'smile';
 const a=now-gift;
 o.voice=o.slots[0]!==0&&a>=.75&&a<1.76?.27+.24*Math.cos((a-.75)*19):null;
 if(o.slots[0]!==0&&a<.77&&!o.asleep){o.look={x:-.45*(1-a),y:-.35+.68*a}}
 book.tick(dt,o);book.draw(c,d,d,o);treats();requestAnimationFrame(frame)
}
Promise.all(SOURCES.map(s=>s?new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img);img.onerror=reject;img.src=s}):null)).then(imgs=>{
 book=Pocket.create(imgs);window.pet={choose,action,walk,look};requestAnimationFrame(frame)
});
})();

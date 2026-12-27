;(()=>{
'use strict';
const {PI,cos,sin,abs,max,min,pow}=Math;
const sat=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
function oval(c,x,y,w,h,color){c.beginPath();c.ellipse(x,y,max(.01,w),max(.01,h),0,0,2*PI);c.fillStyle=color;c.fill()}
function wash(c,x,y,w,h,rgb,alpha){c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,.05,0,0,1);g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');oval(c,0,0,1,1,g);c.restore()}
function ramp(c,a,b,...co){const g=c.createLinearGradient(0,a,0,b);co.forEach((k,i)=>g.addColorStop(i/(co.length-1),k));return g}
function paint(c,f,s,w=3){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function path(c,p,f,s,w){const q=new Path2D(p);if(f){c.fillStyle=f;c.fill(q)}if(s){c.strokeStyle=s;c.lineWidth=w||3;c.stroke(q)}}
function pivot(c,x,y,r=0,sx=1,sy=1,dx=0,dy=0){c.translate(x+dx,y+dy);c.rotate(r);c.scale(sx,sy);c.translate(-x,-y)}
function paper(w,h){const z=document.createElement('canvas');z.width=w;z.height=h;return z.getContext('2d')}
function cut(img,x,y,w,h,p,edit){
 const a=paper(w,h);a.save();a.translate(-x,-y);if(p)a.clip(new Path2D(p));a.drawImage(img,0,0);if(edit)edit(a);a.restore();
 return c=>c.drawImage(a.canvas,x,y);
}
function star(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);path(c,'M0 -1 Q.15 -.15 .83 0 Q.15 .15 0 1 Q-.15 .15 -.83 0 Q-.15 -.15 0 -1',color);c.restore()
}
function heart(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);path(c,'M0 -.45 C.39 -1.29 1.48 -.68 .8 .17 L0 .93 L-.8 .17 C-1.48 -.68 -.39 -1.29 0 -.45',color);c.restore()
}
function pose(){
 let p={i:0,speed:0,phase:0,wave:0,clap:0,laugh:0,t:0,step:0,jump:0,air:0,tail:0,body:0,bob:0,skirt:0,hair:0,bow:0,ear:0,flick:0,tuft:0,arms:[{x:0,y:0,r:0,z:0},{x:0,y:0,r:0,z:0}],
 left:1,right:1,yaw:0,pitch:0,roll:0,gx:0,gy:0,brow:0,shock:0,love:0,sleepy:0,tears:0,pout:0,joy:0,wink:0,shy:0,stars:0,accent:0,jaw:.88,round:0,sizzle:0};
 return p
}
window.Rig={pose,sat,mix,star,heart,oval,ramp,wash};
})();

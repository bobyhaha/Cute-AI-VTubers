'use strict'
const {createCanvas,loadImage,full,fs,save,opts}=require('./bench.cjs'),cp=require('child_process'),{once}=require('events')
const {PI,sin,cos,abs,max,min,exp,round,floor,sign,sqrt}=Math,{sat,oval,star,heart,wash,mix,ramp}=Rig,{ease,span}=Motion
const detailFilm=process.argv.includes('--gestures'),closeFilm=detailFilm||process.argv.includes('--close'),W=1920,H=1080,F=closeFilm?60:30,dry=process.argv.includes('--inspect'),names=require('./src/names.json')
const wh='Whale girl by 上善无形 https://www.bilibili.com/opus/1231977657712771073 and ZipZipPipe https://www.bilibili.com/opus/1238267551429951496 • Redrawn and animated for Pocket Stage, CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/'
const ff=process.env.FFMPEG || 'ffmpeg'
const enc=dry?null:cp.spawn(ff,['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(F),'-i','pipe:0','-c:v','libx264','-an','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-metadata',detailFilm?'title=Hands and Tails • Pocket Stage':closeFilm?'title=Festival Motion • Pocket Stage':'title=Lantern Bay • Pocket Stage','-metadata','comment='+wh,'-movflags','+faststart',detailFilm?'dist/Hands-and-Tails.mp4':closeFilm?'dist/Festival-Motion.mp4':'dist/Lantern-Bay.mp4'],{stdio:['pipe','inherit','inherit']})
const canvas=(w,h)=>createCanvas(w,h).getContext('2d'),c=canvas(W,H)
const bell=(x,u,w)=>exp(-(((x-u)/w)**2)),tau=2*PI,ink=['#fbd87e','#d7fbff','#ffadbc','#c5baff','#fff5d2','#abeddf']
const between=(x,u,v)=>ease((x-u)/(v-u))
function label(text,x,y,size,color,font='600 ?px Inter'){
 c.textBaseline='middle';c.textAlign='center';c.font=font.replace('?',size)
 c.fillStyle='#24153773';c.fillText(text,x+1,y+3)
 c.fillStyle=color;c.fillText(text,x,y)
}
function title(y,opacity,scale,words='Lantern Bay'){
 c.save();c.translate(960,y);c.scale(scale,scale);c.globalAlpha=sat(opacity)
 wash(c,0,0,660,200,'38,24,63',.38)
 label('P O C K E T    S T A G E',0,-60,25,'#ffedbb')
 label(words,0,28,116,'#fff8eb','italic ?px Georgia')
 for(let s of [-1,1]){star(c,373*s,25,19,'#ffe994');star(c,s*409,5,8,'white')}
 c.restore()
}
function paper(t,front){
 for(let i=0;i<(front?6:33);i++){
  const u=(t*(.073+.042*(i*.61%1))+.38198*i+(front?.2:0))%1
  const x=((i*.271+.39*u+.04*cos(1.25*t+i))%1)*2290-165,y=1370*u-200
  c.save();c.translate(x,y);c.rotate(sin(t+i)*.6+t*.48+i);let r=front?12+8*(i%3):4+10*(i*.585%1);c.scale(r,r*(.07+.49*abs(sin(t*1.6+i))))
  c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.4,-1.11,1.12,-1.19,.91,-.21);c.lineTo(.7,0);c.lineTo(.92,.3);c.bezierCurveTo(1.14,1,-.36,1.18,-1,0)
  c.fillStyle=ramp(c,-1,1,'#ffefdfda','#ffc3d3ce','#ff9eb4ae');c.fill();c.restore()
 }
}
function set(bg,t,push,travel,night){
 const z=max(W/bg.width,H/bg.height)*(1.082+push*.13)
 c.drawImage(bg,(W-bg.width*z)*(.50+.28*travel),(H-bg.height*z)*.48,bg.width*z,bg.height*z)
 c.fillStyle=ramp(c,0,H,night?'#14093239':'#220f382e','#44284705','#23143918','#2f12364a');c.fillRect(0,0,W,H)
 for(let i=0;i<53;i++){
  let x=i*.417256%1*W+30*sin(.45*t+i),y=i*.749524%1*H+17*cos(.83*t+i)
  let r=1+5*(.5+.49*sin(t*2.04+i))**2
  if(i%4===0)star(c,x,y,r*1.9,'#ffeadcd2')
  else oval(c,x,y,r*.59,r*.59,'#fff4c6cc')
 }
 paper(t,false)
}
function pop(x,y,a,r=90,hearts=false){
 if(a<0||a>.68)return
 c.save();let f=a/.68;c.globalAlpha*=sin(PI*f**.72)
 for(let i=0;i<12;i++){
  let theta=i*2.4-PI/2,rho=(1-(1-f)**2)*r*(.60+.4*(i*.372%1)),u=x+rho*cos(theta),v=y+rho*sin(theta)+33*f*f
  if(hearts&&i%3===1)heart(c,u,v,13+8*(i%2),'#ff798c')
  else if(i%2===0)star(c,u,v,13+4*(i%4),ink[i%ink.length])
  else oval(c,u,v,4,4,'#fff')
 }c.restore()
}
function fireworks(t,start,x,y,d,hue){
 const v=t-start
 if(v<0||v>1.88)return
 if(v<.31){
  let q=v/.31,U=x+21*sin(PI*q),V=y+(720-y)*(1-q)**1.6
  wash(c,U,V,31,31,'255,187,103',.9);star(c,U,V,14,'white');return
 }
 const u=(v-.31)/1.57,r=d*(1-(1-u)**2.84)
 c.save();c.globalAlpha*=1-u*u
 wash(c,x,y,d,d,'252,154,124',.31*(1-u))
 for(let j=0;j<68;j++){
  const th=tau*j/68,rr=r*(.61+.34*(.47*j%1)),a=rr*cos(th),b=rr*sin(th)
  const i=j%3===0?'#fff2be':hue
  c.beginPath();c.moveTo(x+a*.89,y+b*.89+67*u*u);c.lineTo(x+a,y+b+73*u*u)
  c.lineWidth=1.4+sin(j)**2*2.3;c.strokeStyle=i;c.stroke()
  if(j%6===0)star(c,x+a,y+b+73*u*u,6+5*sin(17*u+j),i)
 }
 c.restore()
}
function ball(x,y,r,phase,impact){
 c.save();c.translate(x,y);c.rotate(.045*impact);c.scale(r*(1+.08*impact),r*(1-.15*impact));c.rotate(phase)
 oval(c,0,0,1,1,'#fffcde');c.save();c.clip()
 const panels=['#f46764','#fff6ce','#60c6d9','#fffde7','#f7be45','#fffde7']
 for(let i=0;i<6;i++){
  let q=-.16+i*PI/3,v=q+PI/3
  c.beginPath();c.moveTo(-.27,-.34)
  c.quadraticCurveTo(.71*cos(q+.36)-.16,.71*sin(q+.36)-.12,cos(q),sin(q))
  c.arc(0,0,1.01,q,v)
  c.quadraticCurveTo(.71*cos(v+.36)-.16,.71*sin(v+.36)-.12,-.27,-.34)
  c.fillStyle=c.strokeStyle=panels[i];c.lineWidth=.012;c.fill();c.stroke()
 }
 oval(c,-.27,-.34,.17,.16,'#fff8e5');oval(c,-.27,-.34,.071,.075,'#ebbb7f')
 c.rotate(-phase);const light=c.createRadialGradient(-.32,-.48,.03,0,0,1.01)
 for(let [f,h] of [[0,'#ffffef5e'],[.55,'#ffffff00'],[.86,'#652d6c31'],[1,'#7122475c']])light.addColorStop(f,h)
 c.fillStyle=light;c.fillRect(-1,-1,2,2);c.restore()
 c.beginPath();c.arc(0,0,.996,0,tau);c.strokeStyle='#623647ad';c.lineWidth=.026;c.stroke();c.restore()
}
function spark(x,y,r,q){
 wash(c,x,y,2.7*r,2.7*r,'255,202,72',.58)
 c.save();c.translate(x,y);c.rotate(.46*sin(q*3))
 for(let [rad,col] of [[r,'#fff6d7'],[r*.88,'#ffa64e'],[r*.68,'#ffdf70']]){
  c.beginPath()
  for(let i=0;i<10;i++){
   let theta=-PI/2+i*PI/5,u=(i%2?.57:1)*rad
   c.lineTo(u*cos(theta),u*sin(theta))
  }
  c.closePath();c.fillStyle=col;c.fill()
 }
 for(let s of [-1,1])oval(c,s*r*.2,0,r*.04,r*.09,'#88473c')
 c.restore()
}
const rigs=new Map()
const {isDiva}=Pocket,substeps=120/F
let imgs
class Friend{
 constructor(id,j){
  this.id=id;this.j=j;this.actor=Motion.create(0);this.t=.14+j*.296+(id*.615%1)
  if(!rigs.has(id))rigs.set(id,isDiva(id)?Divas.make(imgs[8+id-21],id,imgs[11],imgs[12],imgs[13]):Festival.make(imgs,id))
  this.r=rigs.get(id);this.frame=0
 }
 update(x,y,h,aim,mood,events,stride=0,extras={}){
  let {actor,j,id,t}=this;let o=opts(id,{look:{x:aim[0],y:aim[1],tilt:aim[2]},mood,stride,voice:extras.voice??null,shape:{round:0}})
  this.x=x;this.y=y;this.h=h;this.flip=!!extras.flip;this.turn=extras.turn||0
  const live=events.map(([u,name])=>[u+t,name])
  if(!this.frame)for(let k=0;k<55;k++)actor.update(1/120,t-(54-k)/120,0,o,[])
  for(let k=1-substeps;k<=0;k++)actor.update(1/120,t+this.frame/F+k/120,0,o,live)
  this.frame++;this.p={...actor.p}
  if(extras.jump){this.p.jump+=extras.jump;this.p.air=max(this.p.air,extras.jump/160)}
  this.p.left=sat(this.p.left);this.p.right=sat(this.p.right)
 }
 draw(){
  let {x,y,h,r,p,flip,id,turn}=this
  const z=h/1183
  if(x<-.67*h||x>W+.67*h)return
  wash(c,x+p.step*z,y+5,.34*h,.031*h,'56,24,62',.51-.26*p.air)
  wash(c,x+p.step*z,y,.17*h,.015*h,'49,17,41',.36-.23*p.air)
  c.save();c.translate(x,y);c.rotate(turn);c.scale(flip?-z:z,z);c.translate(-522,-1201)
  if(isDiva(id))Divas.draw(c,r,p);else Festival.draw(c,r,p)
  c.restore()
 }
}
function smallName(i,x,y,a){
 if(a<.01||x<35||x>1885)return
 c.save();c.globalAlpha=sat(a);c.font='600 31px Inter'
 const text=names[i].replace(' · Diva',''),w=c.measureText(text).width+62
 c.beginPath();c.roundRect(x-w/2,y-23,w,49,26);c.fillStyle='#2b193d94';c.fill()
 c.lineWidth=1.2;c.strokeStyle='#ffd5a96f';c.stroke()
 label(text,x,y+1,30,'#fff7eb');c.restore()
}
// Each contact is timed to the top of a jumping character's hair.
function parabola(u,path){
 let i=0;while(i<path.length-2&&u>path[i+1][0])i++
 const [at,x,y,ht]=path[i],[end,X,Y]=path[i+1],k=sat((u-at)/(end-at))
 return [mix(x,X,k),mix(y,Y,k)-4*ht*k*(1-k),max(bell(u,at,.068),bell(u,end,.068))]
}
const cast=[[0,1],[14,15,16],[2,3,4,5],[6,7,8,9],[10,11,12,13],[17,18,19,20],[21,22,23],[1,0,14],[2,3,4,5,6,7,8,9,10,11,12,13,16,1,0,14,15],[24,25,26]]
const sequence=[0,1,2,3,4,5,6,7,9,8]
const used=new Set(sequence.flatMap(s=>cast[s]))
if(used.size!==names.length||names.some((_,id)=>!used.has(id)))throw Error('Missing look in Lantern Bay')
let friends=[],scene=-1
const go=(t,id,ds)=>ds.map(s=>[s-.451,id])
// Two grip cels. All points are in the turner's own drawing coordinates.
// Clear the resting forearm only, retaining the underlying skirt and ribbons.
// The opposite arm, head, eyes, feet and torso still use the live rig.
const skipping={
 6:{elbow:[1190,431],wrist:[1220,485],dir:1,
   cut:'M1160 436L1170 419L1205 412L1237 421L1277 485L1274 535L1208 536L1180 484Z',
   arm:'M1164 421L1163 417Q1175 421 1184 414L1196 410L1201 405Q1208 409 1229 436Q1236 448 1230 460L1235 461L1236 468Q1246 471 1236 481Q1234 476 1226 481Q1222 487 1217 486Q1213 496 1207 492L1205 489L1199 488Q1194 485 1199 478L1200 476Q1182 472 1178 464Z'},
 9:{elbow:[991,415],wrist:[968,469],dir:-1,
   cut:'M908 429L954 399L991 399L1032 432L1008 499L979 519L926 523Z',
   arm:'M999 387L1026 391L1029 431L1018 450L1001 467L991 455L989 461L983 471L980 477Q972 471 963 466L951 461Q945 462 952 455L960 447L964 439Q958 424 966 412Z'}
}
function clasp(ctx,angle){
 // Facing outwards. The back of the hand is under the shaft. The four
 // folded fingers, then the thumb, wrap around it on the camera side.
 const line='#6a363f',shade='#a75c59'
 const shape=(d,col,ink=line,w=1.8)=>{
  let edge=new Path2D(d)
  if(col){ctx.fillStyle=col;ctx.fill(edge)}
  if(ink){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke(edge)}
 }
 const peach=ramp(ctx,-14,22,'#ffd8bd','#ffede0','#ffdbcd','#f5b5ac')
 ctx.lineJoin=ctx.lineCap='round'
 shape('M-8 -12L9 -13Q18 -19 31 -18Q46 -17 48 -5L47 6Q40 18 27 16L-7 11Z',peach)
 ctx.save();ctx.translate(32,0);ctx.rotate(angle)
 const brass=ramp(ctx,-8,8,'#e78a38','#ffe281','#fff1b3','#d87b3b')
 shape('M-19 -4Q-18 -7 -14 -7L40 -7Q46 -4 41 7H-15Q-21 5 -19 -4Z',ramp(ctx,-7,7,'#a23045','#e8685c','#c33e4e','#912a45'),'#783448',1.6)
 shape('M22 -6H39V-3H22Z','#ffae78',null)
 shape('M32 -8Q37 -9 41 -7V7Q36 10 32 8Z',brass,line,1.25)
 shape('M23 -7L26 -7L26 7L23 7Z',brass,null)
 const tr=ctx.getTransform(),tip=[tr.a*43+tr.e,tr.b*43+tr.f]
 // Palm bulge, curved fingers and thumb. Slightly different finger lengths
 // and warm creases preserve the grasp even when displayed at phone size.
 shape('M-20 7Q-20 -2 -17 -5Q-11 -9 -6 -4Q0 -9 5 -4Q10 -8 15 -2Q21 -3 21 3Q23 11 18 14Q17 16 14 16Q9 20 4 18Q-2 21 -6 18Q-12 20 -16 16Q-19 14 -20 7Z',ramp(ctx,-13,19,'#ffd8c8','#fff0df','#ffe2d0','#e6a199'))
 shape('M-6 -4Q-8 -1 -6 8M5 -4Q3 -2 5 8M15 -2Q13 1 15 9',null,shade,1.45)
 shape('M-17 9Q-4 16 19 9Q19 14 13 14Q9 17 5 16Q0 19 -6 16Q-14 18 -17 9Z','#e8a69c9e',null)
 shape('M-23 5Q-28 -10 -16 -15Q-9 -20 2 -14Q9 -9 5 -6Q4 -4 -1 -5L-9 -8Q-13 1 -19 1',peach,line,1.6)
 shape('M-20 -7Q-15 -15 -8 -13',null,'#fff5e4',1.6)
 ctx.restore()
 return tip
}
function turnRope(friend,sweep,depth,run){
 const orig=rigs.get(friend.id),{elbow:[ex,ey],wrist:[wx,wy],dir,arm,cut}=skipping[friend.id]
 const movement=run*(.275*sweep+.085*depth)
 const elbowAngle=dir*(-.55+movement)
 const local=.13+.17*sweep*run
 const camera=c.getTransform().inverse()
 let tip
 friend.r={...orig,idle(ctx){
  ctx.save();const gap=new Path2D(cut);gap.rect(0,0,2172,724);ctx.clip(gap,'evenodd');orig.idle(ctx);ctx.restore()
  ctx.save()
  ctx.translate(ex,ey);ctx.rotate(elbowAngle);ctx.translate(-ex,-ey)
  // The cuff masks the wrist base, leaving skin between fabric and handle.
  ctx.save();ctx.translate(wx,wy);ctx.scale(dir,1);ctx.rotate(.78+local)
  tip=clasp(ctx,-.22+.12*depth*run);ctx.restore()
  ctx.clip(new Path2D(arm));ctx.drawImage(orig.src,0,0)
  ctx.restore()
 }}
 try{friend.draw()}finally{friend.r=orig}
 const [x,y]=tip
 return [camera.a*x+camera.c*y+camera.e,camera.b*x+camera.d*y+camera.f]
}
function jumpRope(a,b,run,sweep,phase){
 const [x,y]=a,[u,v]=b
 const middle=mix(976,526+417*sweep,run),control=2*middle-.5*(y+v)
 c.save()
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2,control,u,v)
 c.lineCap='round'
 c.strokeStyle='#944243';c.lineWidth=10;c.stroke()
 c.strokeStyle='#ea685e';c.lineWidth=7.5;c.stroke()
 c.lineCap='butt';c.setLineDash([16,21]);c.lineDashOffset=-phase*8
 c.strokeStyle='#ffe6ac';c.lineWidth=7;c.stroke();c.setLineDash([])
 for(const [m,n] of [a,b]){
  oval(c,m,n,5.9,5.9,'#874443');oval(c,m,n,4.4,4.4,'#ffcb76')
  oval(c,m-1.1,n-1.7,1.95,1.6,'#fff3c2')
 }
 c.restore()
}

function runScene(s,t,clock,paint,bgs){
 if(s!==scene){scene=s;friends=cast[s].map((id,j)=>new Friend(id,j))}
 let N=friends.length,front=[],rear=[],labels=[],zoom=1,cx=960,cy=540,pan=.3*sin(t*.58+s),par=0,night=s>=4
 const fns=[],before=[]
 const queue=f=>{if(paint)fns.push(f)}
 const G=(j,x,y,h,aim,mood='smile',ev=[],v=0,o={})=>{
  let a=friends[j];a.update(x,y,h,aim,mood,ev,v,o);(o.rear?rear:front).push(a)
 }
 const bg=bgs[[0,1,1,1,2,2,2,0,2,2][s]]
 const l=(j,x,y,start=0,end=2)=>labels.push([friends[j].id,x,y,span(t,start,end,.32,.37)])
 const shift=(z,x=960,y=540)=>{zoom=z;cx=x;cy=y}
 const hi=(a,x,y,q)=>queue(()=>pop(x,y,t-a,q,true))
 if(s===0){
  let p=[[2.00,-190,55,60],[2.77,490,246,136],[3.91,1440,246,143],[5.14,502,246,199],[6.15,2320,30,0]]
  const [bx,by,d]=parabola(t,p)
  for(let j=0;j<2;j++){
   let a=j===0?1:-1,v=j===0?[2.77,5.14]:[3.91],x=j===0?490:1440
   let h=791-181*between(t,1.8,2.6)
   let y=983-10*between(t,1.8,2.6)
   let u=t-(j?.27:0),angle=a*.039*sin(u*3.72)
   G(j,x+a*29*span(t,.96,2.44),y,h,[(t>1.98?sat((bx-x)/310,-1,1):.35*a),t>2?-.86:.05,.24*a],t<.75?'smile':t<1.36&&j?'joy':'smile',[[.05+j*.22,'wave'],[1.37+j*.19,'wink'],...go(t,'hop',v),[4.17+j*.47,'laugh']],0,{turn:angle,voice:t>1.23?.38+.34*sin(t*9.6+j):null})
  }
  queue(()=>{if(t>1.94)ball(bx,by,73,4*t,d);for(let p0 of p.slice(1,-1))pop(p0[1],p0[2]+23,t-p0[0],124)})
  par=1-between(t,1.7,2.74)
 }else if(s===1){
  const loc=N===3?[362,960,1558]:[253,729,1198,1667]
  const h=N===3?545:474,y=924,r=s===1?70:62,hh=y-.946*h-h*92/1183-r+9
  const order=s===1?[0,2,1,0,2,1]:s===3?[0,1,2,3,1,2,3]:[3,2,1,0,2,1,3]
  const contacts=order.map((j,k)=>[.39+(5.02/(order.length-1))*k,loc[j],y-h*([1213,1210,1202][j]/1183)-r+6,107+54*(1+sin(k*3.74))])
  const path=[[-.44,s===5?2260:-440,170,112],...contacts,[6.1,s===3?2377:2203,142,0]]
  const [bx,by,d]=parabola(t,path)
  for(let j=0;j<N;j++){
   const ds=contacts.filter((_,k)=>order[k]===j).map(k=>k[0])
   let x=loc[j],u=ds.reduce((a,b)=>abs(t-b)<abs(t-a)?b:a,ds[0]),hit=bell(t,u,.38)
   let move=24*sin(3*t+j)*(1-hit),tilt=.033*sin(4*t+j)*(1-hit)
   const look=sat((bx-x)/415,-1,1)
   G(j,x+move,y,h,[look,-.8,look*.51],t>u+.17&&t<u+.62?'joy':'smile',[...go(t,'hop',ds),[ds[0]+.14,'laugh'],[ds[0]+1.20,'wave']],0,{turn:tilt})
   l(j,x,993,.12+j*.105,2.6+j*.12)
  }
  queue(()=>{
   wash(c,bx,y+4,90,15,'50,29,50',.21)
   if(s!==5)ball(bx,by,r,5*t,d);else spark(bx,by,71,t)
   for(let [a,x,y0] of contacts)pop(x,y0+37,t-a,128,s===5)
  })
  let z=span(t,2.5,5.78,.80,.59);shift(1+.128*z,960+54*sin(2.42*t)*z,540-14*z)
 }else if(s===2){
  // Alternating leaders loop around each other in depth, then switch directions.
  for(let j=0;j<4;j++){
   let a=t*tau/4.58+j*PI/2,xx=956+735*sin(a),yy=852+106*cos(a)
   let h=480+85*cos(a),v=cos(a),b=t-(1.18+j*.62)
   const tag=4.68+.17*j
   let q=between(t,4.15,4.91),x=mix(xx,[1212,1660,766,281][j],q)
   const k=(1-q)*v
   G(j,x,mix(yy,914,q),mix(h,493,q),[sign(v)*.79,-.14,.26*sin(a)],t>=4.75?'joy':'smile',[[tag-.4,'hop'],[tag,'laugh'],[j*.82+.03,'wink']],k,{turn:.072*k,rear:cos(a)<0,flip:k<0,jump:184*bell(b,0,.147)})
   if(b>-1&&b<.65)hi(1.18+j*.62,x,yy-h,95)
   if(t>=4.92)l(j,x,990,4.84,6.07)
   for(let k=0;k<3;k++){
    const f=(4*t+j*.3+k/3)%1
    if(t<4.25)washTrail(x-105*sign(v)-v*135*f,yy-f*50,f,queue)
   }
  }
  pan=sin(t*1.34)
 }else if(s===3){
  // Two friends turn the jump rope. Pass it behind the jumpers during
  // the upswing and bring it forward exactly as their shoes clear the sand.
  const at=[.72,1.93,3.14,4.35],settle=max(0,t-at[3]),run=1-between(settle,.03,.67)
  const ph=tau*(min(t,at[3])-at[0]+settle*exp(-9*settle))/1.21
  const sweep=cos(ph),tilt=sin(ph),xs=[248,736,1196,1668]
  for(let j=0;j<4;j++){
   const turn=j===0||j===3,dir=j<2?1:-1,x=xs[j]
   const ev=turn?[[4.88,'laugh']]:[...go(t,'hop',at),[4.70+j*.12,'laugh']]
   const bounce=turn?0:at.reduce((m,a)=>max(m,101*bell(t,a+.018*(j-1),.148)),0)
   G(j,x+(turn?-dir*13*tilt:16*sin(t*3+j)),turn?946:913,turn?508:568,[.8*dir,turn?.04:.14+.64*tilt,.21*sin(ph+j)],t>4.64?'joy':t>1.4&&t<1.64?'shock':'smile',ev,0,{turn:turn?-.055*dir*sweep*run:.013*sin(ph+j),jump:bounce})
   l(j,x,1010,.12+j*.088,2.49)
  }
  const rope=()=>{
   const a=turnRope(friends[0],sweep,tilt,run),b=turnRope(friends[3],sweep,tilt,run)
   const paintLine=()=>jumpRope(a,b,run,sweep,ph)
   if(tilt<0&&run>.02)paintLine();else fns.push(paintLine)
  }
  front=front.filter(a=>a.j!==0&&a.j!==3)
  before.push(rope)
  for(let a of at)for(let j of [1,2])queue(()=>pop(xs[j],903,t-a,83))
  if(t>4.43)for(let k=0;k<3;k++)hi(4.58+k*.15,592+k*377,265-sin(k*1.5)*77,118)
 }else if(s===5){
  // Light-up tag. The bird of light passes from one friend to the next.
  const pts=[[0,241,718,1193,1670],[.7,241,718,1193,1670],[1.40,533,861,1261,1680],[2.18,261,994,1328,1745],[2.97,236,659,1220,1538],[3.75,245,715,1049,1692],[4.45,360,688,1230,1640],[5.1,264,729,1191,1667],[6,264,729,1191,1667]]
  const links=[[1.4,0,1],[2.18,1,2],[2.97,2,3],[3.75,2,1],[4.45,1,0]]
  function place(u,j){
   let k=1;while(k<pts.length-1&&pts[k][0]<u)k++
   let p=pts[k-1],n=pts[k];return mix(p[1+j],n[1+j],between(u,p[0],n[0]))
  }
  const tx=[0,1,2,3].map(j=>place(t,j))
  for(let j=0;j<4;j++){
   const dir=t>3?-1:1,dx=sat((place(t+.03,j)-place(t-.03,j))/23,-1,1)
   const a=[1.4,2.18,2.97,3.75,4.45],joy=links.find(v=>v[2]===j)?.[0]||0
   let ev=links.filter(v=>v[2]===j).map(v=>[v[0]-.41,'hop'])
   G(j,tx[j],893+36*(j%2),501,[j===3?-1:j===0?1:dir,-.24,dx*.35],t>joy&&t<joy+.39?'love':'smile',[...ev,[4.74+j*.068,'laugh']],dx,{turn:.06*dx})
   l(j,tx[j],992,0,1.32)
  }
  let path=[[0,241,263,40],[.82,328,295,129],[1.40,836,284,137],[2.18,1329,299,132],[2.97,1534,310,165],[3.75,705,310,139],[4.45,351,278,172],[5.43,963,100,2],[6,1260,-150,0]]
  const [sx,sy]=parabola(t,path)
  queue(()=>{spark(sx,sy,57,t)
   for(let [m,a,b] of links){pop((place(m,a)+place(m,b))*.5,545,t-m,129,true)}
  })
  if(t>4.18)for(let i=0;i<3;i++)queue(()=>fireworks(t,4.24+i*.33,390+i*581,185,211,ink[i]))
 }else if(s===4){
  let xs=[258,730,1190,1655],steps=[[0,-95,440,198],[.75,259,355,185],[1.68,730,354,227],[2.62,1190,355,167],[3.42,1655,355,190],[4.41,955,185,17],[5.5,960,-160,0]]
  let [x,y]=parabola(t,steps)
  for(let j=0;j<4;j++){
   const at=steps[j+1][0],xx=xs[j]+33*sin(2.42*t+j)*(1-bell(t,at,.42))
   G(j,xx,928,510,[sat((x-xx)/298,-1,1),-.74,sin(t*2.37+j)*.38],t>at+.32&&t<at+1.43?'love':'smile',[[at-.45,'hop'],[at+.26,'laugh'],[4.27+j*.18,'wave']],0)
   l(j,xs[j],992,.12+j*.09,2.6)
  }
  queue(()=>{
   for(let j=1;j<=9;j++){let [u,v]=parabola(t-j*.047,steps);star(c,u,v,17-j,ink[j%6])}
   spark(x,y,57,t)
   for(let j=1;j<6;j++)pop(steps[j][1],steps[j][2],t-steps[j][0],111,true)
  })
 }else if(s===6){
  let z=1-between(t,0,1.64)+span(t,3.43,6.29,.88,.49)*.34
  shift(1+.396*z,960,540-154*z)
  for(let j=0;j<3;j++){
   const x=441+520*j,dir=1-j,tc=t-j*.26
   G(j,x+39*sin(3.14*tc),974,884,[dir*.65+.23*sin(2*t),-.05,-dir*.19+.41*sin(t*3.14+j*.51)],t>4.22?'joy':'smile',[[.41+j*.29,'wave'],[1.61+j*.24,'wink'],[2.42+j*.18,'clap'],[3.39+j*.18,'hop'],[4.26+j*.18,'laugh']],0,{turn:.029*cos(3.14*tc)})
   l(j,x,1020,1.38,3.69)
  }
 }else if(s===7){
  let z=span(t,.35,5.94,.94,.78)
  shift(1+.285*z,960,539-68*z)
  for(let j=0;j<3;j++){
   const d=j-1,x=960+596*d
   if(j===1)G(j,x,990,924,[0,.36,-.2],'smile',[[.61,'rice'],[5.12,'wink']],0)
   else G(j,x,930,609,[-d,.13,d*.37],t>4.66?'joy':'smile',[[.25+j*.14,'wave'],[1.43+.15*j,'clap'],[3.04+j*.21,'hop'],[4.17+j*.1,'laugh']],0,{turn:-.082*d})
  }
  for(let k of [-1,1])hi(4.53+0.09*k,960+k*345,349,122)
 }else if(s===9){
  // A relay of three little jumps. Each bounce sends a smiling star to
  // the next friend, then all three leap together to set off fireworks.
  const xs=[365,960,1555],hits=[2.32,3.01,3.70],finale=4.82
  const path=[[1.47,-115,182,76],[hits[0],xs[0],231,99],[hits[1],xs[1],191,99],
              [hits[2],xs[2],231,81],[4.42,960,158,0],[finale,960,160,0]]
  const [sx,sy]=parabola(t,path)
  for(let j=0;j<N;j++){
   const dir=1-j,x=xs[j],at=hits[j],watch=span(t,1.40,4.66,.39,.29)
   const gaze=mix(.13*dir,sat((sx-x)/421,-1,1),watch),tilt=.22*sin(2.58*t+j)-.13*dir
   const gestures=[[.04+j*.22,'wave'],[.71+j*.25,'wink'],...go(t,'hop',[at,finale]),[finale+.13+j*.08,'laugh']]
   const joy=(t>at+.09&&t<at+.59)||t>finale+.14
   G(j,x,918,j===1?651:628,[gaze,-.1-.65*watch,tilt],joy?'joy':'smile',gestures,0,{turn:.022*sin(3.8*t+j)})
   l(j,x,997,.06+j*.105,2.34+.12*j)
   hi(at,x,path[j+1][2],117)
   queue(()=>pop(x,889,t-at+.07,92))
   queue(()=>pop(x,882,t-finale+.08,127,true))
  }
  if(t>=1.47&&t<finale)queue(()=>{
   const fade=1-between(t,4.36,finale)
   c.save();c.globalAlpha*=fade
   for(let k=1;k<9;k++){
    const [u,v]=parabola(t-k*.026,path)
    star(c,u,v,12-k,ink[k%ink.length])
   }
   spark(sx,sy,47,t);c.restore()
  })
  const push=span(t,.2,2.22,.75,.58)+span(t,4.98,6.86,.89,.38)
  if(closeFilm)shift(1.039+.032*push,960,519+30*push)
  else shift(1+.043*push)
 }else{
  for(let j=0;j<N;j++){
   const frontrow=j>=12,mid=j>=7&&!frontrow
   let size=frontrow?373:mid?307:246,u=j-(frontrow?12:mid?7:0),n=frontrow?5:mid?5:7
   let x=960+(u-(n-1)/2)*(frontrow?396:mid?337:265),y=frontrow?1052:mid?711:435
   let s=(1-between(t,-.1+(j%7)*.077,.76+(j%7)*.077))
   const b=1.04+j*.097,run=t<b+.28
   G(j,x+s*(j%2?1:-1)*600,y+72*s,size,[.13*sin(t+j),-.1,.27*cos(t*1.3+j)],t>2.71&&t<3.77?'joy':'smile',[[b-.42,'hop'],[b+.20,'laugh'],[3.65+.12*(j%6),'wave'],[5.10+.05*(j%4),'wink']],s*(j%2?-1:1),{turn:.026*sin(3*t+j)})
  }
  for(let k=0;k<5;k++)queue(()=>fireworks(t,1.0+k*.68,170+(k*382)%1620,158+(k%2)*70,210,ink[k]))
 }
 if(!paint)return
 if(closeFilm&&s===3){
  const a=1-between(t,.74,1.94),b=between(t,3.13,4.29)
  // Follow the palms out to the two jumpers, then the opposite wrist.
  zoom=1+(a+b)*1.88;cx=960/zoom+(1920-1920/zoom)*b;cy=540+135*(a+b)
 }
 set(bg,clock,par,pan,night)
 if(s===6||s===8)for(let i=0;i<5;i++)fireworks(t,.23+i*.95,[318,1651,942,535,1390][i],240+(i%3)*34,284,ink[i])
 if(s===9)for(let j=0;j<3;j++)fireworks(t,4.43+.16*Math.abs(j-1),310+j*650,j===1?145:216,215,ink[j])
 c.save();c.translate(960,540);c.scale(zoom,zoom);c.translate(-cx,-cy)
 for(let fn of before)fn()
 for(let a of [...rear,...front].sort((u,v)=>u.y-v.y))a.draw()
 for(let fn of fns)fn()
 if(!closeFilm)for(let p of labels)smallName(...p)
 c.restore()
 // Wind carries the petals behind the performers.
 if(!s){title(124,span(t,-.07,2.14,.36,.43),.87+.067*ease(t/2));for(let j=0;j<2;j++)smallName(friends[j].id,j?1440:490,1027,span(t,.12,2.86,.39,.44))}
 if(s===8)title(96,ease((t-.9)/.55),.77)
 if(s===7&&t>4.35&&t<5.81){c.save();c.globalAlpha*=span(t,4.35,5.81,.28,.32);for(let a of [-1,1]){
  let y=385-136*(t-4.32)+19*sin(a+7*t);const x=960+388*a;heart(c,x,y,39,'#fff9df');heart(c,x,y,34,'#ff889a');oval(c,x-13,y-12,6,3,'#ffe7e7')
 }c.restore()}
 if(s===8&&t>5.6){c.fillStyle='rgba(32,18,49,'+(.84*ease((t-5.6)/.41))+')';c.fillRect(0,0,W,H)}
}
function washTrail(x,y,f,queue){
 queue(()=>{c.save();c.globalAlpha=sat(1-f);wash(c,x,y,33,25,'255,238,199',.38);star(c,x,y,8,'#ffdfc7');c.restore()})
}
;(async()=>{
 imgs=await full()
 const bgs=[imgs[22],...await Promise.all(['sand','bridge'].map(n=>fs.existsSync('refs/'+n+'.png')?loadImage('refs/'+n+'.png'):imgs[22]))]
 console.log('art',bgs.map(k=>[k.width,k.height]))
 if(detailFilm)return gestureReel(bgs)
 if(closeFilm)return motionReel(bgs)
 const samples=[.78,2.75,3.9,5.26],check=canvas(samples.length*384,sequence.length*216)
 const special={6:[.78,2.75,3.1667,5.26],9:[.78,2.32,3.7,4.82]}
 for(let i=0;i<F*6*sequence.length;i++){
  let row=floor(i/(6*F)),s=sequence[row],u=i%(6*F),t=u/F
  const col=(special[s]||samples).findIndex(z=>round(F*z)===u),paint=!dry||col!==-1
  runScene(s,t,i/F,paint,bgs)
  if(paint&&col!==-1){check.drawImage(c.canvas,col*384,row*216,384,216);if(dry)fs.writeFileSync('qa/film-'+s+'-'+col+'.jpg',c.canvas.toBuffer('image/jpeg',91))}
  if(!dry&&!enc.stdin.write(c.canvas.data()))await once(enc.stdin,'drain')
  if(!u)console.log('scene',s)
 }
 if(!dry){enc.stdin.end();let [code]=await once(enc,'exit');if(code!==0)throw Error('ffmpeg '+code)}
 fs.writeFileSync('qa/'+(dry?'inspect':'reel')+'.jpg',check.canvas.toBuffer('image/jpeg',92))
 console.log(sequence.length*6,'seconds at',F,'fps,',used.size,'looks')
})().catch(err=>{console.error(err);if(enc)enc.stdin.end();process.exitCode=1})

// A second cut at 60 Hz, using exactly the same poses as the interactive stage.
async function motionReel(bgs){
 const shots=[[3.25,[0]],[5.75,[21,22]],[5.25,[23,16]],[4.75,cast[3]],[5.25,[0]],[3.25,[14,15,16]],[6,cast[9]]];
 const grid=canvas(5*340,shots.length*192)
 let at=0
 for(let [s,[seconds,ids]] of shots.entries()){
  const shared=s===3?3:s===6?9:null
  let dolls=shared!==null?[]:ids.map((id,j)=>new Friend(id,j));
  console.log('cut',s)
  const inspectAt={1:[.88,1.86,3.14,4.52,4.74],2:[.83,1.97,2.91,4.22,4.44],6:[.85,2.32,3.01,3.7,4.82]}
  const where=(inspectAt[s]||[.09,.24,.38,.66,.88].map(q=>q*seconds)).map(q=>round(F*q))
  for(let k=0;k<round(seconds*F);k++){
   const t=k/F,sec=at+t,slot=where.indexOf(k),paint=!dry||slot!==-1
   const background=bgs[[0,2,2,1,0,2][s]],night=s===1||s===2||s===5
   if(paint&&shared===null)set(background,sec,.52,.32*sin(.64*sec),night)
   function pose(j,x,y,h,look,emote,actions,opts={}){
    const a=dolls[j];a.update(x,y,h,look,emote,actions,0,opts);if(paint)a.draw()
   }
   if(s===0){
    let z=between(t,1.62,3.16),h=1354-401*z
    pose(0,964,1364-360*z,h,[.16*sin(t*2),-.08,.11*cos(t*2.35)],'smile',[[.16,'wave'],[1.57,'wink'],[2.26,'hop']])
    if(paint)pop(1370,278,t-2.52,132,true)
   }else if(s===1){
    for(let j=0;j<2;j++){
     const d=1-2*j,u=t-.44*j,z=between(t,2.21,3.7)
     const h=1725-190*z,x=960-d*(439+35*z)
     pose(j,x,74+h,h,[.77*span(u,1.78,3.84,.56,.63),-.11,.25*sin(2*u)],'smile',[[.20+j*.55,'wave'],[1.36+j*.46,'wink'],[2.61+j*.18,'laugh'],[3.78+.04*j,'clap']],{flip:!!j})
    }
    if(paint)pop(962,388,t-2.81,123,true)
   }else if(s===2){
    const a=between(t,1.6,2.89)
    pose(0,540,1764-197*a,1676-192*a,[.55*span(t,1.1,3.91,.72,.52),-.09,.15*cos(2*t)],'smile',[[.18,'wave'],[1.76,'wink'],[2.27,'bow'],[3.48,'clap']])
    pose(1,1435,937,799,[.83,-.62,.21*sin(2*t)],'smile',[[.57,'wave'],[2.2,'hop'],[2.71,'laugh'],[3.6,'clap']],{flip:true})
    if(paint)pop(1234,360,t-2.54,105,true)
   }else if(shared!==null){
    runScene(shared,t,sec,paint,bgs)
   }else if(s===4){
    const z=span(t,-.7,5.06,1.82,1.42)
    pose(0,990,1004+498*z,944+829*z,[.04,.14,.13*sin(2*t)],'smile',[[.13,'rice'],[4.64,'wink']])
    if(paint)for(let d of [-1,1])pop(939+396*d,363,t-4.03,119,true)
   }else{
    if(paint)for(let k=0;k<3;k++)fireworks(t,.1+.72*k,[288,1661,1020][k],199,170,ink[k])
    for(let j=0;j<3;j++){
     let d=j-1,x=960+d*619
     pose(j,x,962,738,[.17*sin(t*1.8+j),-.14,.17*cos(2*t+j)],'smile',[[.032+j*.21,'wave'],[1.48+.15*j,'wink'],[2.36+.09*j,'laugh']],{flip:j===2})
    }
   }

   if(s===shots.length-1&&t>seconds-.29&&paint){c.fillStyle='rgba(21,17,44,'+ease((t-seconds+.29)/.29)+')';c.fillRect(0,0,W,H)}
   if(slot>=0){
    grid.drawImage(c.canvas,slot*340,s*192,340,192)
    if(dry)fs.writeFileSync('qa/motion-'+s+'-'+slot+'.jpg',c.canvas.toBuffer('image/jpeg',92))
   }
   if(!dry&&!enc.stdin.write(c.canvas.data()))await once(enc.stdin,'drain')
  }
  at+=seconds
 }
 if(!dry){enc.stdin.end();let [code]=await once(enc,'exit');if(code!==0)throw Error('motion encode '+code)}
 fs.writeFileSync('qa/motion.jpg',grid.canvas.toBuffer('image/jpeg',92))
 console.log(at,'seconds at',F,'fps')
}

// One uninterrupted view per solo, then a wider shot of the whole cast.
// The action is evaluated at the same 120 Hz as the interactive game.
async function gestureReel(bgs){
 const shots=[[22],[21],[23],[0,26],[21,22,23]]
 const grid=canvas(6*340,shots.length*192)
 for(const [scene,cast] of shots.entries()){
  const group=cast.map((id,j)=>new Friend(id,j))
  const checks=[.15,.54,1.09,1.98,3.04,3.26]
  for(let n=0;n<F*5;n++){
   const t=n/F,sec=scene*5+t
   const col=checks.findIndex(x=>round(x*F)===n)
   const paint=!dry||col>=0
   const cat=cast.length===1&&cast[0]===23
   if(paint)set(bgs[cat?0:2],sec,.31,.2*sin(t*.9),!cat)
   for(const [j,doll] of group.entries()){
    const pair=cast.length===2,trio=cast.length===3,offset=trio?j*.16:0
    const size=pair?901:trio?935:!cat?1760:1640-692*between(t,1.42,2.55)
    const x=pair?(j?1440:477):trio?[345,978,1545][j]:!cat?896:865
    const y=trio||pair?1008:size+62
    const look=[.11*sin(2*t)+.27*(trio?1-j:0),-.084+.12*cos(2.5*t),.15*sin(t*2+j)]
    if(pair){
     const cues=j?[[.78,'wave'],[1.9,'wink'],[3.49,'hop'],[4.05,'laugh']]:[[.13,'rice'],[4.62,'wink']]
     doll.update(x,y,size,[j?-.74:.35,j?.17:.38,look[2]],'smile',cues,0,{flip:!!j})
    }else doll.update(x,y,size,look,t>2.65&&t<4?'joy':'smile',[
     [.27+offset,'wave'],[1.29+offset,'wink'],[2.63+offset,'clap'],[4.21+offset,'laugh']
    ],0,{flip:trio&&j===1})
    if(paint)doll.draw()
   }
   if(col>=0)grid.drawImage(c.canvas,col*340,scene*192,340,192)
   if(!dry&&!enc.stdin.write(c.canvas.data()))await once(enc.stdin,'drain')
  }
 }
 if(!dry){enc.stdin.end();const [code]=await once(enc,'exit');if(code!==0)throw Error('ffmpeg '+code)}
 fs.writeFileSync('qa/gesture-film.jpg',grid.canvas.toBuffer('image/jpeg',93))
}

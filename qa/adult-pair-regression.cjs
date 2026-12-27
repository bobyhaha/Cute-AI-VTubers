// Run from the project root with node qa/adult-pair-regression.cjs.
// Compare the rendered hand contours, not only the wrist positions. A rotated
// pair of palms may have overlapping bounding boxes despite touching correctly.
'use strict'
const {full,createCanvas,opts,save,fs}=require('../bench.cjs')
const assert=require('node:assert/strict')
const ctx=(w,h)=>createCanvas(w,h).getContext('2d')
const names=['GPT','Claude','Gemini']
const strikes=[[.408,.75,1.105],[.422,.762,1.122],[.393,.712,1.068]]
const labels={shy:[.17,.23,.34,.75,1.29,1.43]}
const f=120, tileW=338,tileH=356, sheet=ctx(tileW*6,tileH*6)
const beats=[.10,.17,.22,.29,.42,.56,.75,.94,1.125,1.29,1.38,1.49]
const transitions=ctx(248*beats.length,356*6),detail=ctx(3*490,4*510)
const T=(m,x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
const round=n=>Math.round(n*100)/100
const summary=[],errors=[]
// Probe just the moving layers. A background lock of hair can hide a gap
// between an armband and a detached forearm in the complete character.
const jointsCanvas=ctx(512,395)
function joined(arms,p,joints){
 const c=jointsCanvas
 c.resetTransform();c.clearRect(0,0,512,395);c.scale(.5,.5);c.translate(0,-346)
 AdultArms.draw(c,arms,p)
 const buf=c.getImageData(0,0,512,395).data
 for(let j=0;j<2;j++){
  const {ex,ey,xW,yW}=joints[j]
  const [sx,sy]=[[395,369],[362,469],[373,469]][arms.i]
  for(const [x,y] of [[sx,sy],[xW,yW]]){
   for(let n=0;n<=20;n++){
    const xi=ex+(x-ex)*n/20,yi=ey+(y-ey)*n/20
    const a=Math.floor((j?1024-xi:xi)/2),b=Math.floor((yi-346)/2)
    const pixel=4*(b*512+a)
    if(buf[pixel+3]<230)return false
    // Opaque cape pixels also pass an alpha test. On GPT, the exposed
    // area just above the elbow must remain skin on the way up.
    if(arms.i===0&&x===sx&&joints[j].u<.21&&n>0&&n<=2&&
       buf[pixel]-buf[pixel+2]<6)return false
   }
  }
 }
 return true
}
function contours(r,p){
 const c=ctx(1,1),paths=[],fill=c.fill
 if(Math.max(p.clap,p.shy)>.003){
  // The old fade painted a second resting hand behind the moving wrist.
  // The only legitimate use of the original arm is a clipped garment seam.
  const stack=[],save=c.save,restore=c.restore,clip=c.clip,image=c.drawImage
  let clipped=false
  c.save=function(){stack.push(clipped);save.call(c)}
  c.restore=function(){clipped=stack.pop();restore.call(c)}
  c.clip=function(...a){clipped=true;clip.apply(c,a)}
  c.drawImage=function(img,...a){
   if(img===r.arms.still||img===r.arms.right)assert(clipped,'Exposed the resting arm during paired gesture')
   image.call(c,img,...a)
  }
 }
 c.fill=function(q,...a){
  if(!(q instanceof Path2D))return fill.call(c,q,...a)
  // Both hand paths extend from just below the wrist to the fingertips.
  const [left,top,right,bottom]=q.computeTightBounds()
  if(left<0&&left>-35&&right>12&&right<47&&top<-59&&top>-102&&(top<-88||q.toSVGString().startsWith("M-14 9"))&&bottom>0&&bottom<28){
   const m=c.getTransform(),d=new Path2D()
   d.addPath(q,m);paths.push({m,d,b:d.computeTightBounds(),local:q})
  }
  return fill.call(c,q,...a)
 }
 AdultArms.draw(c,r.arms,p)
 assert.equal(paths.length,2,'Two hand contours required for paired gestures')
 return paths
}
// A clapping hand is viewed from its little-finger edge. Four separate
// peaks would test for a wave. Measure the actual finger stack and the inner
// edge of the pads, which must stay flat enough to make contact.
const fingers=ctx(256,320)
function profile(path){
 fingers.resetTransform();fingers.clearRect(0,0,256,320)
 fingers.scale(4,4);fingers.translate(24,98);fingers.fill(path)
 const data=fingers.getImageData(0,0,256,320).data
 function row(y){
  let first=256,last=-1,runs=0,inside=false
  for(let x=0;x<256;x++){
   const opaque=data[4*(256*4*(98+y)+x)+3]>=128
   if(opaque){
    if(!inside)runs++
    first=Math.min(x,first);last=x
   }
   inside=opaque
  }
  return {runs,width:(last-first+1)/4,inner:(last+1)/4-24}
 }
 const tip=row(-78),stack=row(-71),base=row(-55),pad=row(-32)
 return {tip,stack,base,pad,thumb:row(-44)}
}
// Sample signed horizontal separation of the two profile shapes along each
// shared row at twice the atlas resolution. 0 means the two shapes touch.
const mask=ctx(524,334)
function distance(paths){
 const [[x1,y1,x2,y2],[x3,y3,x4,y4]]=paths.map(g=>g.b)
 if(x3-x2>12||Math.min(y2,y4)<=Math.max(y1,y3))return {gap:x3-x2,seam:0}
 let seam=0,gap=Infinity
 const [a,b]=paths.map(({d})=>{
  mask.setTransform(1,0,0,1,0,0);mask.clearRect(0,0,524,334)
  mask.scale(2,2);mask.translate(-381,-Math.min(y1,y3)+1);mask.fill(d)
  return mask.getImageData(0,0,524,334).data
 })
 for(let y=0;y<334;y++){
  let l=-1,r=524
  for(let x=0;x<524;x++){
   const i=(524*y+x)*4+3
   if(a[i]>127)l=x
   if(b[i]>127&&r===524)r=x
  }
  if(l<0||r===524)continue
  const delta=(r-l-1)/2
  gap=Math.min(delta,gap)
  // One hand obscures part of the other. Count overlap along the finger
  // pads and palm, never empty rows or an intersection deeper than a finger.
  if(delta<=0&&delta>=-13)seam+=.5
 }
 return {gap,seam}
}
function drawTile(r,p,row,col,note){
 const x=col*tileW,y=row*tileH
 sheet.save();sheet.translate(x,y);sheet.beginPath();sheet.rect(0,0,tileW-1,tileH-1);sheet.clip()
 sheet.fillStyle='#212040';sheet.fillRect(0,0,tileW,tileH)
 sheet.translate(tileW/2,78);sheet.scale(.627,.627);sheet.translate(-522,-208)
 Divas.draw(sheet,r,p)
 sheet.restore();sheet.fillStyle='#bfe4ff';sheet.font='12px sans-serif';sheet.fillText(note,x+5,y+16)
}
function inspect(c,r,p,row,col,w,h,scale,center,note){
 const x=col*w,y=row*h
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w-1,h-1);c.clip()
 c.fillStyle='#222441';c.fillRect(0,0,w,h)
 c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-522,-center)
 Divas.draw(c,r,p);c.restore()
 c.fillStyle='#11142dcc';c.fillRect(0,0,150,21);c.fillStyle='#f6e6bb'
 c.font='12px sans-serif';c.fillText(note,5,15);c.restore()
}
;(async()=>{
 const imgs=await full()
 for(const [i,name] of names.entries()){
  const [first,second,third]=strikes[i]
  labels.clap=[.228,first+.01,.56,second+.01,.94,third+.01]
  const shots=beats.map((v,n)=>({4:first+.01,6:second+.01,8:third+.01}[n]??v))
  const id=21+i,r=Divas.make(imgs[8+i],id,imgs[11],imgs[12],imgs[13])
  for(const side of [0,1])for(const kind of ['clap','shy']){
   const m=Motion.create(side),role=side?'alpha':'mio',shy=kind==='shy'
   const o=opts(id,{cast:role,lead:role,slots:[id,id],look:{x:side?.92:-.92,y:.16,tilt:side?.42:-.37}})
   let last=null,peak=0,held=0,contacts=0,releases=0,together=false,count=0,mid=[],dy=[],length=[],widest=0,closest=Infinity,depth=0
   let maxAngle=0,maxLevel=0,maxStack=0
   let checkedHands=0,openHands=0,pressedHands=0
   const hits=[],projected=[],chinClearance=[],openClearance=[],wristHeight=[]
   const check=(test,why)=>{if(!test)errors.push([name,side,kind,round(k/f),why])}
   let k
   for(k=-60;k<=f*1.85;k++){
    const t=k/f
    m.update(1/f,t,0,o,[[0,kind]])
    const p=m.p
    if(p[kind]<=.003)continue
    count++
    const joints=[0,1].map(j=>AdultArms.pairPose(r.arms,p,j))
    const palms=contours(r,p),{gap,seam}=distance(palms)
    const lift=joints[0].u
    check(joined(r.arms,p,joints),"broken arm between cuff and shoulder")
    const chin=r.q.neck-1+5*p.pitch+6*p.bow-3*p.accent
    if(!shy){
     const upper=Math.min(...palms.map(({b})=>b[1]))-chin
     check(upper>-19,'fingers too near mouth')
     check(Math.abs(joints[0].ey-joints[1].ey)<=7.01,'elbow stagger exceeded seven units')
     if(lift>=.999){
      const [left,right]=palms
      const inclination=({m})=>Math.atan2(-m.c,m.d)*180/Math.PI
      const angle=Math.abs(inclination(left)-inclination(right))
      const level=Math.abs(left.m.f-right.m.f)
      const stagger=right.b[1]-left.b[1],wristGap=right.m.e-left.m.e
      maxAngle=Math.max(maxAngle,angle)
      maxLevel=Math.max(maxLevel,level)
      check(angle<.5&&level<4,'palm axes diverged or wrists uneven')
      check(stagger>3&&stagger<11,'expected a shallow depth offset')
      for(const {local} of palms){
       const {tip,stack,base,pad,thumb}=profile(local)
       checkedHands++
       maxStack=Math.max(maxStack,stack.width)
       check(tip.runs===1&&stack.runs===1&&base.runs===1,'fingers splayed toward viewer')
       check(stack.width>8&&stack.width<23&&stack.width<pad.width*.9,'expected a tapered profile')
       check(base.width>15&&base.width<30&&pad.width>=20&&pad.width<42,'palm thickness')
       check(Math.abs(stack.inner-base.inner)<4,'fingertips curled away from impact plane')
       if(joints[0].press<.1){
        openHands++
        if(name==='Gemini')check(thumb.inner-base.inner>4,'thumb collapsed on release')
       }
       if(seam>=32){
        pressedHands++
        check(Math.abs(base.inner-pad.inner)<2,'pad tilted away at impact')
       }
      }
      if(joints[0].press>.99){
       check(gap<=-6&&gap>=-13&&seam>=40,'missed palm contact')
       check(wristGap>33&&wristGap<42,'wrists collided or detached at impact')
      }
      if(seam>=32){
       chinClearance.push(upper)
       check(upper>=0&&upper<=12,'contact must be just under chin')
      }else if(gap>=78){
       openClearance.push(upper)
       check(upper>=-19&&upper<17,'open hands must frame the jaw')
      }
     }
    }
    const curr=palms.map(({m,b},j)=>{
     const z=joints[j],{xW,yW,ex,ey}=z
     check(Math.hypot((j?1024-xW:xW)-m.e,yW-m.f)<.002,'painted hand slipped off wrist')
     if(!shy){
      const l=Math.hypot(xW-ex,yW-ey)
      projected.push(l)
      check(l>=70&&l<215,'forearm collapsed or stretched')
     }
     if(lift>=.999){
      const y=(b[1]+b[3])/2
      mid.push(y);dy.push(ey-yW);length.push(Math.hypot(xW-ex,yW-ey))
      if(shy)check(b[1]>312&&y>348&&y<433&&b[3]<485,'held hand outside chest band')
      else{
       wristHeight.push(yW-chin)
       check(y>chin+34&&y<chin+85,'hand left collar band')
       check(yW-chin>74&&yW-chin<130,'wrist left collarbone')
       check(ey>495&&ey<545&&ex>343&&ex<374,'elbow outside sleeve')
      }
      check(ey-yW>79&&ey-yW<202,'forearm slope')
     }
     return T(m,shy?5:14,shy?-32:-42)
    })
    if(last)for(let j=0;j<2;j++)peak=Math.max(peak,Math.hypot(curr[j][0]-last[j][0],curr[j][1]-last[j][1]))
    last=curr
    closest=Math.min(closest,gap)
    check(gap>=(shy?-.5:-13),'crossed hands: '+gap)
    if(!shy&&gap<0)check(lift>=.999&&joints[0].press>.84,'overlap outside strike')
    if(lift>=.999){
     held++;widest=Math.max(widest,gap);depth=Math.max(depth,seam)
     if(shy)check(gap>6&&gap<52,'incorrect bashful gap')
     else if(seam>=32&&!together){contacts++;together=true;hits.push([])}
     else if(gap>42&&together){releases++;together=false}
     if(!shy&&seam>=32)hits.at(-1).push(k)
    }
    if(!shy){
     const at=shots.findIndex(b=>Math.round(b*f)===k)
     const note=name+' '+(side?'right':'left')+' '+round(t)+' s'
     if(at>=0)inspect(transitions,r,p,i*2+side,at,248,356,.55,379,note)
     if(at===4||at===5)inspect(detail,r,p,side*2+at-4,i,490,510,1.16,276,note)
    }
    const col=labels[kind].map(x=>Math.round(x*f)).indexOf(k)
    if(!side&&col>=0)drawTile(r,p,(shy?3:0)+i,col,name+' '+kind+' '+round(t)+'s')
   }
   if(!shy)check(checkedHands===2*held&&openHands>=10&&pressedHands>=16,'insufficient hand samples')
   check(held>79,'hold too short')
   if(!shy)check(contacts===3&&releases>=2&&widest>75,'expected three contacts, two releases')
   if(!shy)for(const hit of hits){
    check(hit.at(-1)-hit[0]+1===hit.length,'split contact')
    check(hit.length>=4&&hit.length<=8,'impact must read at 30 fps without a long hold')
   }
   if(!shy)check(chinClearance.length>=10&&openClearance.length>=10,'insufficient contact or release')
   check(peak<(shy?58:35),'motion discontinuity')
   check(m.p[kind]<.003,'did not return to idle')
   const bounds=v=>[Math.min(...v),Math.max(...v)].map(round).join('–')
   summary.push({name,side,kind,count,held,checkedHands,openHands,pressedHands,maxAngle:round(maxAngle),maxLevel:round(maxLevel),maxStack:round(maxStack),contacts,releases,impactFrames:hits.map(h=>h.length).join('/'),closest:round(closest),widest:round(widest),deepest:depth,handY:bounds(mid),rise:bounds(dy),forearm:bounds(length),...shy?{}:{allLengths:bounds(projected),contactGap:bounds(chinClearance),openGap:bounds(openClearance),wristBelowChin:bounds(wristHeight)},maxStep:round(peak)})
  }
 }
 save('pair-study',sheet)
 save('clap-transitions',transitions)
 save('clap-contact',detail)
 fs.writeFileSync('qa/pair-study.json',JSON.stringify({summary,errors},null,2))
 console.table(summary)
 console.log({frames:summary.reduce((a,v)=>a+v.count,0),errors:errors.length},errors.slice(0,6))
 assert.equal(errors.length,0)
})().catch(e=>{console.error(e);process.exitCode=1})

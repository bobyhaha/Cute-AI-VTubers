// Run from the project root with node qa/adult-pair-regression.cjs.
// Compare the rendered hand contours, not only the wrist positions. A rotated
// pair of palms may have overlapping bounding boxes despite touching correctly.
'use strict'
const {full,createCanvas,opts,save,fs}=require('../bench.cjs')
const assert=require('node:assert/strict')
const ctx=(w,h)=>createCanvas(w,h).getContext('2d')
const names=['GPT','Claude','Gemini']
const labels={clap:[.228,.416,.56,.75,.94,1.125],shy:[.17,.23,.34,.75,1.29,1.43]}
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
// In wrist coordinates, follow the top of the rendered silhouette. Count
// separate peaks only if the valley between them is at least 2 atlas units
// deep. This catches a fused middle/index even when hand spacing is right.
const fingers=ctx(240,240)
function peaks(path){
 fingers.resetTransform();fingers.clearRect(0,0,240,240)
 fingers.scale(4,4);fingers.translate(20,98);fingers.fill(path)
 const pixels=fingers.getImageData(0,0,240,240).data
 const tips=[]
 let summit=240,first,last
 let peak=240,valley=240,fall=false
 for(let x=0;x<240;x++){
  let y=0
  while(y<240&&pixels[(y*240+x)*4+3]<128)y++
  if(y<summit){summit=y;first=x}
  if(y===summit)last=x
  if(!fall){
   peak=Math.min(y,peak)
   if(y-peak>=8){
    tips.push(peak/4-98)
    valley=y;fall=true
   }
  }else{
   valley=Math.max(valley,y)
   if(valley-y>=8){peak=y;fall=false}
  }
 }
 return {tips,tipX:(first+last+1)/8-20}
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
  if(Math.abs(delta)<=1)seam+=.5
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
  const id=21+i,r=Divas.make(imgs[8+i],id,imgs[11],imgs[12],imgs[13])
  for(const side of [0,1])for(const kind of ['clap','shy']){
   const m=Motion.create(side),role=side?'alpha':'mio',shy=kind==='shy'
   const o=opts(id,{cast:role,lead:role,slots:[id,id],look:{x:side?.92:-.92,y:.16,tilt:side?.42:-.37}})
   let last=null,peak=0,held=0,contacts=0,releases=0,together=false,count=0,mid=[],dy=[],length=[],widest=0,closest=Infinity,depth=0
   let maxAngle=0,maxLevel=0,maxOffset=0
   let checkedHands=0,openHands=0,pressedHands=0
   const projected=[],chinClearance=[],openClearance=[],wristHeight=[]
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
      // A seam can still pass if the wrists are staggered or the fingers
      // fan out on the rebound. Measure both axes and the actual drawing.
      const [left,right]=palms
      const inclination=({m})=>Math.atan2(-m.c,m.d)*180/Math.PI
      const angle=Math.abs(inclination(left)-inclination(right))
      const level=Math.max(Math.abs(left.m.f-right.m.f),Math.abs(left.b[1]-right.b[1]))
      maxAngle=Math.max(maxAngle,angle)
      maxLevel=Math.max(maxLevel,level)
      check(angle<.5&&level<.5,'clap hands tilted or uneven')
      for(const {local} of palms){
       const {tips,tipX}=peaks(local)
       maxOffset=Math.max(maxOffset,Math.abs(tipX))
       check(Math.abs(tipX)<1,'longest finger off wrist axis')
       checkedHands++
       check(tips.length>=4&&tips.length<=5,'four distinct fingertips required: '+tips)
       check(tips[2]<tips[1]&&tips[2]<tips[3]&&tips[0]>tips[1],'finger lengths out of order')
       if(joints[0].press<.1){
        openHands++
        check(tips.length===5&&tips[4]>tips[0],'missing open thumb: '+tips)
       }else if(seam>=13){
        pressedHands++
        check(tips.length===4,'thumb must tuck at contact')
       }
      }
      if(seam>=13){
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
    check(gap>=-.5,'crossed hands: '+gap)
    if(lift>=.999){
     held++;widest=Math.max(widest,gap);depth=Math.max(depth,seam)
     if(shy)check(gap>6&&gap<52,'incorrect bashful gap')
     else if(seam>=13&&!together){contacts++;together=true}
     else if(gap>42&&together){releases++;together=false}
    }
    if(!shy){
     const at=beats.findIndex(b=>Math.round(b*f)===k)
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
   if(!shy)check(chinClearance.length>=10&&openClearance.length>=10,'insufficient contact or release')
   check(peak<(shy?58:35),'motion discontinuity')
   check(m.p[kind]<.003,'did not return to idle')
   const bounds=v=>[Math.min(...v),Math.max(...v)].map(round).join('–')
   summary.push({name,side,kind,count,held,checkedHands,openHands,pressedHands,maxAngle:round(maxAngle),maxLevel:round(maxLevel),maxOffset:round(maxOffset),contacts,releases,closest:round(closest),widest:round(widest),deepest:depth,handY:bounds(mid),rise:bounds(dy),forearm:bounds(length),...shy?{}:{allLengths:bounds(projected),contactGap:bounds(chinClearance),openGap:bounds(openClearance),wristBelowChin:bounds(wristHeight)},maxStep:round(peak)})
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

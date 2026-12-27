// Run from the project root with node qa/adult-pair-regression.cjs.
// Compare the rendered hand contours, not only the wrist positions. A rotated
// pair of palms may have overlapping bounding boxes despite touching correctly.
'use strict'
const {full,createCanvas,opts,save,fs}=require('../bench.cjs')
const assert=require('node:assert/strict')
const ctx=(w,h)=>createCanvas(w,h).getContext('2d')
const names=['GPT','Claude','Gemini']
const labels={clap:[.228,.37,.56,.75,.94,1.125],shy:[.17,.23,.34,.75,1.29,1.43]}
const f=120, tileW=338,tileH=356, sheet=ctx(tileW*6,tileH*6)
const T=(m,x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
const round=n=>Math.round(n*100)/100
const summary=[],errors=[]
function contours(r,p){
 const c=ctx(1,1),paths=[],fill=c.fill
 c.fill=function(q,...a){
  if(q instanceof Path2D&&q.toSVGString().startsWith('M-14 9')&&q.computeTightBounds()[1]<-59){
   const m=c.getTransform(),d=new Path2D()
   d.addPath(q,m);paths.push({m,d,b:d.computeTightBounds()})
  }
  return fill.call(c,q,...a)
 }
 AdultArms.draw(c,r.arms,p)
 assert.equal(paths.length,2,'Two hand contours required for paired gestures')
 return paths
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
;(async()=>{
 const imgs=await full()
 for(const [i,name] of names.entries()){
  const id=21+i,r=Divas.make(imgs[8+i],id,imgs[11],imgs[12],imgs[13])
  for(const side of [0,1])for(const kind of ['clap','shy']){
   const m=Motion.create(side),role=side?'alpha':'mio',shy=kind==='shy'
   const o=opts(id,{cast:role,lead:role,slots:[id,id],look:{x:side?.92:-.92,y:.16,tilt:side?.42:-.37}})
   let last=null,peak=0,held=0,contacts=0,releases=0,together=false,count=0,mid=[],dy=[],length=[],widest=0,closest=Infinity,depth=0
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
    const curr=palms.map(({m,b},j)=>{
     const z=joints[j],{xW,yW,ex,ey}=z
     check(Math.hypot((j?1024-xW:xW)-m.e,yW-m.f)<.002,'painted hand slipped off wrist')
     if(lift>=.999){
      const y=(b[1]+b[3])/2
      mid.push(y);dy.push(ey-yW);length.push(Math.hypot(xW-ex,yW-ey))
      check(b[1]>312&&y>348&&y<433&&b[3]<485,'held hand outside chest band')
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
    const col=labels[kind].map(x=>Math.round(x*f)).indexOf(k)
    if(!side&&col>=0)drawTile(r,p,(shy?3:0)+i,col,name+' '+kind+' '+round(t)+'s')
   }
   check(held>79,'hold too short')
   if(!shy)check(contacts===3&&releases>=2&&widest>75,'expected three contacts, two releases')
   check(peak<58,'motion discontinuity')
   check(m.p[kind]<.003,'did not return to idle')
   const bounds=v=>[Math.min(...v),Math.max(...v)].map(round).join('–')
   summary.push({name,side,kind,count,held,contacts,releases,closest:round(closest),widest:round(widest),deepest:depth,handY:bounds(mid),rise:bounds(dy),forearm:bounds(length),maxStep:round(peak)})
  }
 }
 save('pair-study',sheet)
 fs.writeFileSync('qa/pair-study.json',JSON.stringify({summary,errors},null,2))
 console.table(summary)
 console.log({frames:summary.reduce((a,v)=>a+v.count,0),errors:errors.length},errors.slice(0,6))
 assert.equal(errors.length,0)
})().catch(e=>{console.error(e);process.exitCode=1})

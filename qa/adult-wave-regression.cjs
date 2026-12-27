// Run from the project root with: node qa/adult-wave-regression.cjs
// --dense measures every frame in every layout instead of 15 key poses.
// --quick checks the full-body studio only, --cheek requires a cheek-height hold.
// This exercises the stage's real cue, slot, spring, framing, arm and face code.
'use strict'
const {full,opts,fs,createCanvas,save}=require('../bench.cjs')
const quick=process.argv.includes('--quick'),cheek=process.argv.includes('--cheek')
const context=(w,h)=>createCanvas(w,h).getContext('2d')
const dense=process.argv.includes('--dense')
const frames=[0,4,7,10,13,17,22,28,36,45,49,52,55,58,66]
const names=['GPT','Claude','Gemini']
const layouts=[
 ['solo',1920,1080,false,false],
 ['duo',1280,720,true,false],
 ['phone',390,844,false,false],
 ['phone-duo',390,844,true,false],
 ['portrait',1280,720,false,true],
 ['portrait-duo',1280,720,true,true],
 ['portrait-phone',390,844,false,true],
 ['portrait-phone-duo',390,844,true,true],
 ['gallery',660,660,false,false,{y:610,x:0,zoom:1390/1310}]
]
const ix=(m,x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
const round=n=>Math.round(n*100)/100
const errors=[],warn=[],rows=[],push=(a,b)=>{if(!a.includes(b))a.push(b)}
let measure
// Measure actual rendered paths before the stage clips them at the canvas.
// The palm path contains 12 finger beziers plus the thumb and the wrist.
// Fail explicitly if that geometry changes instead of silently skipping it.
const drawArm=AdultArms.draw,drawFace=DivaFace.draw
AdultArms.draw=function(c,arms,p){
 if(!measure||p.i!==measure.slot)return drawArm(c,arms,p)
 const previous=c.fill,image=c.drawImage,body=c.getTransform()
 // The shoulder seam and elbow opening in the unrotated sleeve art.
 const [sx,sy,ex,ey]=[[395,369,344,566],[396,373,343,578],[397,374,350,548]][arms.i]
 c.drawImage=function(img,...args){
  if(img===arms.coat.z){
   const m=c.getTransform()
   measure.opening=ix(m,ex,ey);measure.shoulder=ix(m,sx,sy)
  }
  return image.call(c,img,...args)
 }
 measure.scale=Math.hypot(body.a,body.b)
 measure.rootX=ix(body,512,600)[0]
 c.fill=function(path,...other){
  // The continuous forearm is painted about its own elbow before the palm.
  if(path==null&&measure.opening&&!measure.elbow){
   const m=c.getTransform()
   measure.elbow=ix(m,0,0)
   // Sample the painted contour under the gauntlet in arm coordinates.
   // A uniform-width bar would pass the length and elbow checks.
   if(arms.i===0){
    const width=y=>{
     let pixels=0
     for(let x=-28;x<=28;x++)if(c.isPointInPath(...ix(m,x,y)))pixels++
     return pixels
    }
    measure.widths=[width(0),width(44),width(151)]
   }
  }
  // Verify the exposed arm spans the original upper band, mid-arm and
  // sleeve opening in one contour above the drape, before the forearm.
  if(measure.opening&&!measure.elbow&&arms.i!==1&&path instanceof Path2D&&!measure.bridge){
   const m=c.getTransform()
   const points=arms.i===0?[[381,463],[365,500],[349,543],[ex,ey]]:[[373,467],[366,500],[357,523],[ex,ey]]
   if(points.every(([x,y])=>c.isPointInPath(path,...ix(m,x,y))))measure.bridge=ix(m,ex,ey)
  }
  if(path instanceof Path2D&&(path.toSVGString().match(/C/g)||[]).length>=14){
   const q=new Path2D(),t=c.getTransform()
   q.addPath(path,t)
   const bounds=q.computeTightBounds()
   if(bounds[2]-bounds[0]>15*measure.scale&&bounds[2]-bounds[0]<150*measure.scale){
    measure.palms.push(bounds)
    measure.wrist=ix(t,0,0)
    const frame=path.computeTightBounds()
    measure.contour=frame[2]-frame[0]
    measure.span=measure.contour*Math.hypot(t.a,t.b)/measure.scale
   }
  }
  return previous.call(c,path,...other)
 }
 try{return drawArm(c,arms,p)}finally{c.fill=previous;c.drawImage=image}
}
DivaFace.draw=function(c,r,p){
 if(measure&&p.i===measure.slot){
  const {q}=r,t=c.getTransform()
  measure.cheekY=ix(t,0,(q.cy+52-q.chin[1])*q.size)[1]
 }
 return drawFace(c,r,p)
}
function tile(sheet,stage,sx,sy,sw,sh,dx,dy,dw,dh,txt){
 sheet.save();sheet.fillStyle='#f8eee8';sheet.fillRect(dx,dy,dw-1,dh-1)
 sheet.beginPath();sheet.rect(dx,dy,dw-1,dh-1);sheet.clip()
 sheet.drawImage(stage.canvas,sx,sy,sw,sh,dx,dy,dw,dh)
 sheet.fillStyle='#332346a0';sheet.fillRect(dx,dy,98,17)
 sheet.fillStyle='#fff';sheet.font='11px sans-serif';sheet.fillText(txt,dx+5,dy+12)
 sheet.restore()
}
;(async()=>{
 const imgs=await full(),engine=Pocket.create(imgs)
 const detail=Array.from({length:3},()=>context(1800,6*500))
 const sheets=[context(5*315,6*376),context(5*315,6*376),context(5*315,6*376)]
 for(const [layout,w,h,duo,portrait,film] of quick?layouts.slice(0,1):layouts){
  const stage=context(w,h),tw=w<h?145:300,th=Math.round(tw*h/w)
  const preview=context(5*tw,6*th)
  const pad=[],heights=[],sides=[]
  for(let i=0;i<3;i++)for(let slot=0;slot<2;slot++){
   const id=21+i,other=21+(i+1)%3,lead=slot?'alpha':'mio'
   const o=opts(id,{cast:duo?'duo':lead,lead,slots:slot?[other,id]:[id,other],portrait,film})
   const tag=names[i]+' '+(slot?'R':'L')
   engine.reset()
   for(let k=0;k<60;k++)engine.tick(1/120,o)
   engine.cue('wave')
   let last=null,peak=0
   const arcs={elbow:[],wrist:[],fingers:[]}
   for(let n=0;n<=frames.at(-1);n++){
    if(n)engine.tick(1/30,o)
    const col=frames.indexOf(n)
    if(!dense&&col<0&&layout!=='solo')continue
    const p=engine.actors()[slot].p
    measure={slot,palms:[]}
    engine.draw(stage,w,h,o)
    const active=p.wave>.015,hold=n>=15&&n<=44
    const {scale,rootX,cheekY,palms,wrist}=measure
    if(n===0&&p.wave>.015||n===66&&p.wave>.015||hold&&p.wave<.96)push(errors,tag+' wave envelope')
    if(active&&palms.length!==1)push(errors,tag+' missing/extra palm '+n+' ('+palms.length+')')
    const r={layout,actor:names[i],slot,frame:n,wave:round(p.wave)}
    if(active&&palms.length===1){
     const [x1,y1,x2,y2]=palms[0],side=Math.min(x1,w-x2),cx=(x1+x2)/2,cy=(y1+y2)/2
     Object.assign(r,{bounds:[x1,y1,x2,y2].map(round),wrist:wrist.map(round),cheekDistance:round((cy-cheekY)/scale)})
     if(!Number.isFinite(cx+cy+rootX+cheekY))push(errors,tag+' non-finite landmark')
     if((cx-rootX)*(slot?1:-1)<20*scale)push(errors,tag+' wrong arm')
     sides.push(side)
     pad.push(Math.min(side,y1,portrait&&!hold?h:h-y2))
     if(side<1||y1<1||h-y2<1){
      // Portrait framing deliberately crops the lower body. Record how
      // much of the gesture can be seen even when the body is cropped.
      if(portrait&&!hold&&side>=1&&y1>=1)push(warn,layout+' transition enters from outside frame')
      else push(errors,layout+' '+tag+' clipped '+(side<1?'side':y1<1?'top':'bottom'))
     }
     if(last&&last.n===n-1){
      const step=Math.hypot(last.x-wrist[0],last.y-wrist[1])/scale
      r.travel=round(step)
      peak=Math.max(peak,step)
      if(step>(hold?40:149))push(errors,layout+' '+tag+' wrist jump '+round(step)+' px')
     }
     last={n,x:wrist[0],y:wrist[1]}
     if(p.wave>.32&&i!==1){
      const bridge=measure.bridge,landmark=measure.elbow
      if(!bridge||!landmark||Math.hypot(landmark[0]-bridge[0],landmark[1]-bridge[1])>.05*scale)
       push(errors,tag+' missing or misplaced upper arm bridge')
     }
     // While crossing the horizontal the hand should still be partially
     // folded. It opens next to the face and relaxes again on the way down.
     if(p.wave>.39&&p.wave<.69&&measure.span>43)push(errors,tag+' palm opens below the shoulder')
     if(hold&&measure.span<48)push(errors,tag+' palm did not open')
     const {shoulder,opening,elbow}=measure
     if(!opening||!elbow)push(errors,tag+' missing elbow reference')
     else{
      const separation=Math.hypot(elbow[0]-opening[0],elbow[1]-opening[1])/scale
      if(!Number.isFinite(separation)||separation>.05)push(errors,tag+' elbow detached from sleeve')
      r.seamGap=round(separation)
     }
     if(hold&&elbow){
      const reach=(elbow[0]-shoulder[0])*(slot?1:-1)/scale
      if(reach<23||reach>77)push(errors,tag+' elbow outside relaxed range')
      const length=Math.hypot(wrist[0]-elbow[0],wrist[1]-elbow[1])/scale
      if(length<182||length>218)push(errors,tag+' forearm length')
      if(i===0){
       const [joint,full,wrist]=measure.widths
       if(!(full>joint+2&&full>=43&&wrist>=22&&wrist<=full*.72))push(errors,tag+' forearm lost its taper')
       r.widths=measure.widths
      }
      arcs.elbow.push(reach);arcs.wrist.push((wrist[0]-elbow[0])/scale)
      arcs.fingers.push(measure.contour)
      Object.assign(r,{elbow:elbow.map(round),reach:round(reach),length:round(length)})
     }
     if(hold){
      heights.push(r.cheekDistance)
      if(cheek&&Math.abs(r.cheekDistance)>95)push(errors,tag+' hold outside cheek band')
     }
    }
    rows.push(r)
    if(col>=0&&layout==='solo'){
     const sx=slot?rootX-80*scale:rootX-665*scale
     tile(sheets[i],stage,sx,cheekY-179*scale,745*scale,890*scale,315*(col%5),376*(Math.floor(col/5)+3*slot),315,376,tag+' '+(n/30).toFixed(2)+' s')
    }
    const dc=[4,6,8,10,13,17,22,28,48,51,54,57].indexOf(n)
    if(layout==='solo'&&dc>=0){
     const sx=slot?rootX-5*scale:rootX-500*scale,sy=cheekY-110*scale+(1-p.wave)*280*scale
     tile(detail[i],stage,sx,sy,505*scale,561*scale,450*(dc%4),500*(Math.floor(dc/4)+3*slot),450,500,tag+' '+(n/30).toFixed(2)+' s')
    }
    const index=[7,13,22,49,55].indexOf(n)
    if(index>=0)tile(preview,stage,0,0,w,h,index*tw,(2*i+slot)*th,tw,th,tag+' '+(n/30).toFixed(2)+' s')
   }
   if(layout==='solo')for(const [part,delta] of Object.entries({elbow:6,wrist:30,fingers:1})){
    const values=arcs[part]
    if(!(Math.max(...values)-Math.min(...values)>delta))push(errors,tag+' stiff '+part)
   }
  }
  save('wave-check-'+layout,preview)
  if(layout==='solo')sheets.forEach((s,i)=>save('wave-check-'+names[i],s))
  if(layout==='solo')detail.forEach((s,i)=>save('wave-joins-'+names[i],s))
  console.log(layout,'min side',round(Math.min(...sides)),'minimum margin',round(Math.min(...pad)),'px, hold vs cheek',Math.min(...heights),Math.max(...heights))
 }
 fs.writeFileSync('qa/wave-check.json',JSON.stringify({errors,warn,rows},null,2))
 console.log({samples:rows.length,errors:errors.slice(0,10),warnings:warn})
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})

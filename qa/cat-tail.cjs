'use strict'
// Check both spring response and the actual transparency of the atlas cut.
const assert=require('node:assert/strict')
const {full,opts,createCanvas,save}=require('../bench.cjs')
;(async()=>{
 const a=await full(),g=Divas.make(a[10],23,a[11],a[12],a[13])
 const c=createCanvas(224,264).getContext('2d'),m=Motion.create(0)
 const preview=createCanvas(1320,520).getContext('2d')
 const root=[844,887],range=[],times=[31,71,135,202]
 let minArea=Infinity,maxArea=0,prev=0,maxStep=0
 const oldTip=g.body.getContext('2d').getImageData(900,945,93,125).data
 assert(!oldTip.some((v,i)=>i%4===3&&v>5),'stationary tip residue')
 for(let n=0;n<480;n++){
  const t=n/60,o=opts(23,{stride:n<210?0:n<330?1:-1})
  for(let j=0;j<2;j++)m.update(1/120,t+j/120,t,o,[[3.6,'hop'],[5.1,'wave'],[6.38,'clap']])
  c.clearRect(0,0,224,264)
  c.save();c.translate(-820,-828);g.catTail(c,m.p,Math.min(1,Math.abs(m.p.speed)*2.27));c.restore()
  const pixels=c.getImageData(0,0,224,264).data
  const alpha=(x,y)=>pixels[((y-828)*224+x-820)*4+3]
  assert(alpha(...root)>248,'detached root')
  let area=0,xsum=0,weight=0
  for(let y=828;y<1092;y++)for(let x=820;x<1044;x++){
   const op=alpha(x,y)
   if(!op)continue
   assert(x<1024&&y<1091,'tail clipped')
   area+=op
   if(y>=994){xsum+=op*x;weight+=op}
  }
  minArea=Math.min(area,minArea);maxArea=Math.max(area,maxArea)
  const x=xsum/weight
  assert(Number.isFinite(x))
  if(n<210)range.push(x)
  if(n)maxStep=Math.max(maxStep,Math.abs(x-prev))
  prev=x
  if(times.includes(n)){
   const col=times.indexOf(n)
   preview.save();preview.translate(330*col,0);preview.fillStyle=col%2?'#ebddf5':'#262239'
   preview.fillRect(0,0,330,520);preview.translate(165,10);preview.scale(.41,.41);preview.translate(-522,0)
   Divas.draw(preview,g,m.p);preview.restore()
  }
 }
 const travel=Math.max(...range)-Math.min(...range)
 assert(travel>32,'tuft should swing during idle')
 assert(maxArea/minArea<1.03,'fur area changed')
 assert(maxStep<9,'unbounded frame change')
 if(process.argv.includes('--preview'))save('cat-poses',preview)
 console.log('PASS Gemini tail · 480 samples · idle travel',travel.toFixed(2),'max step',maxStep.toFixed(2),'area ratio',(maxArea/minArea).toFixed(3))
})().catch(err=>{console.error(err);process.exitCode=1})

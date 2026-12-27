'use strict'
// Exercise the real costume layers, including the cached wave and the meal.
const assert=require('node:assert/strict')
const {full,opts,createCanvas,save}=require('../bench.cjs')
// local attachment, free tip probes (including the quiet sleeve) and bend axis
const cases=[
 [0,526,369,[[500,303],[503,325],[572,336]]],
 [17,531,378,[[504,306],[507,332],[575,345]]],
 [1,502,305,[[487,296],[515,291]]],
 [26,539,333,[[540,321],[566,313]]],
 [4,478,452,[[484,436],[501,441]]],
 [10,505,321,[[500,312],[540,286],[567,316]]],
 [16,554,424,[[563,436]],true],
 [20,531,339,[[557,335],[579,347]],true]
]
;(async()=>{
 const imgs=await full()
 const c=createCanvas(235,275).getContext('2d')
 const strip=createCanvas(5*235,cases.length*162).getContext('2d')
 const alpha=(pix,x,y)=>pix[4*((y-215)*235+x-420)+3]
 let frames=0,checks=0
 for(const [index,[id,x,y,probes,side]] of cases.entries()){
  const r=Festival.make(imgs,id),left=r.x-322,m=Motion.create(0)
  const cues=[[.25,'wave'],[2.48,'hop'],[3.15,'clap'],[4.68,id===0?'rice':'shy']]
  const points=[]
  let min=Infinity,max=0
  for(let i=0;i<192;i++){
   const t=i/30,o=opts(id,{stride:i<62?0:i<97?1:i<120?-1:0})
   for(let j=0;j<4;j++)m.update(1/120,t+j/120,t,o,cues)
   const p=m.p
   c.clearRect(0,0,235,275);c.save();c.translate(-left-420,-215)
   // Without the free end there must be no second tip on the head,
   // still body, moving sleeve, guest costume, or shirt behind the bowl.
   if(r.guest||p.wave>.026)r.lifted(c,p)
   else{
    r.body(c)
    if(r.food&&p.rice>.025)Supper.shirt(c,r,p)
    else if(p.clap<.12)r.idle(c)
   }
   r.head(c)
   const still=c.getImageData(0,0,235,275).data
   for(const [u,v] of probes){
    assert(alpha(still,u,v)<10,'static tail '+[id,u,v,i,alpha(still,u,v)])
    checks++
   }
   r.tail(c,p)
   const all=c.getImageData(0,0,235,275).data
   for(let d=-3;d<=3;d++){
    assert(alpha(all,x+(side?d:0),y+(side?0:d))>244,'open joint '+[id,i,d])
   }
   const col=[15,44,88,104,177].indexOf(i)
   if(col>=0&&process.argv.includes('--preview')){
    const u=col*235,v=index*162
    strip.fillStyle=col%2?'#f3dbe6':'#272447'
    strip.fillRect(u,v,234,161)
    const shot=createCanvas(235,161).getContext('2d')
    shot.putImageData(c.getImageData(0,Math.max(0,y-343),235,161),0,0)
    strip.drawImage(shot.canvas,u,v)
   }
   c.clearRect(left+420,215,235,275)
   r.tail(c,p);c.restore()
   const a=c.getImageData(0,0,235,275).data
   let area=0,centroid=0
   for(let k=3;k<a.length;k+=4){
    const op=a[k]
    if(!op)continue
    const j=(k-3)/4
    assert(j%235<234&&j%235>0&&j>=235&&j<235*274,'clipped tip '+id)
    area+=op;centroid+=op*(side?Math.floor(j/235):j%235)
   }
   assert(area>250*255)
   min=Math.min(min,area);max=Math.max(max,area)
   points.push(centroid/area)
   if(i)assert(Math.abs(points[i]-points[i-1])<2.1,'jumping tip '+[id,i])
   frames++
  }
  const delta=Math.max(...points)-Math.min(...points)
  assert(delta>1.25,'static '+[id,delta])
  assert(max/min<1.012,'tail area '+[id,max/min])
 }
 if(process.argv.includes('--preview'))save('mini-tails',strip)
 console.log('PASS miniature tails',{looks:cases.length,frames,checks})
})().catch(e=>{console.error(e);process.exitCode=1})

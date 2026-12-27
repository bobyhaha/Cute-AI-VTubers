// Check the statue behind the animated joints, where a second sleeve
// would be visible even when the foreground has a perfect trajectory.
const {full,opts,createCanvas}=require('../bench.cjs');
const assert=require('node:assert/strict');
(async()=>{
 let imgs=await full(), count=0,opaque=0,seen=0;
 for(const i of [0,2]){
  let r=Divas.make(imgs[i+8],i+21,imgs[11],imgs[12],imgs[13]);
  for(let j of [0,1]){
   const a=Motion.create(j),ctx=createCanvas(77,224).getContext('2d'),bounds=j?605:342;
   const pix=(x,y)=>4*((y-362)*77+(j?1023-x:x)-bounds);
   const sample=(c,o)=>Array.from(c.slice(o,o+4));
   ctx.translate(-bounds,-362);ctx.drawImage(r.body,0,0);
   const start=ctx.getImageData(0,0,77,224).data;let hold=0,missing=0,skin=0,unchanged=0,bare=0;
   for(let k=-50;k<252;k++){
    a.update(1/120,k/120,0,opts(i+21,{slots:[21+i,21+i]}),[[0,'wave']]);a.p.i=j;
    ctx.clearRect(bounds,362,77,224);
    AdultArms.base(ctx,r.body,r.arms,a.p);
    const q=ctx.getImageData(0,0,77,224).data;
    if(a.p.wave<.002){assert.deepEqual(q,start);continue}
    if(a.p.wave<.17)continue;
    hold++;
    for(let [region,lo,hi,x0,x1] of [['arm',383,395,383,394],['cuff',427,459,379,394],['silk',470,524,365,393]]){
     for(let y=lo;y<=hi;y+=3)for(let x=x0;x<=x1;x+=2){
      let o=pix(x,y),s=sample(q,o),b=sample(start,o);
      let warm=rgb=>rgb[0]>175&&rgb[0]>rgb[2]+5&&rgb[0]>rgb[1]+10;
      count++;if(s[3]<248)missing++;
      if(region==='arm'&&warm(b))bare++;
      if(warm(s))skin++;
      if(s[0]===b[0]&&s[1]===b[1]&&s[2]===b[2])unchanged++;
      opaque+=s[3]===255;
     }
    }
   }
   console.log(i?'Gemini':'GPT',j?'right':'left',{hold,skin,missing,unchanged,bare})
   assert(hold>130&&bare>0&&!skin&&!unchanged&&!missing);
   seen+=hold
  }
 }
 console.log({frames:seen,samples:count,opaque});
})()

// Claude's resting sleeves are painted into the body. Check the composite
// under each raised elbow so a second ruffle cannot hide behind a passing
// foreground-arm test. The shy pose leaves the elbow a little lower.
;(async()=>{
 const imgs=await full(),r=Divas.make(imgs[9],22,...imgs.slice(11,14))
 const c=createCanvas(1024,156).getContext('2d')
 c.translate(0,-560)
 function countFabric(x,y){
  const rgba=c.getImageData(x,y-560,106,715-y).data
  let n=0
  for(let i=0;i<rgba.length;i+=4)
   if(rgba[i+3]>200&&rgba[i+1]>160&&rgba[i+2]>140)n++
  return n
 }
 for(const kind of ['clap','shy']){
  const y=kind==='clap'?560:657
  const m=Motion.create(0),o=opts(22)
  c.clearRect(0,560,1024,156);c.drawImage(r.body,0,0)
  const regions=[264,654]
  for(const x of regions)assert(countFabric(x,y)>100,'test region missed the resting sleeve')
  let frames=0
  for(let k=-30;k<200;k++){
   m.update(1/120,k/120,0,o,[[0,kind]])
   const p=m.p
   if(AdultArms.pairPose(r.arms,p,0).u<.99)continue
   c.clearRect(0,560,1024,156)
   AdultArms.base(c,r.body,r.arms,p)
   AdultArms.draw(c,r.arms,p)
   for(const x of regions)assert.equal(countFabric(x,y),0,kind+' left a resting sleeve at '+x+' in frame '+k)
   frames++
  }
  assert(frames>=95)
  console.log('Claude',kind,{frames,restingSleeves:0})
 }
})()

// Test the rendered wave too. A correct elbow transform can still drag a
// second flounce below the joint or leave a wedge in the exposed shoulder.
;(async()=>{
 const imgs=await full()
 for(const id of [22,23])for(const side of [0,1]){
  const r=Divas.make(imgs[id-13],id,...imgs.slice(11,14))
  const actor=side?'alpha':'mio',o=opts(id,{cast:actor,lead:actor,slots:[id,id]})
  const m=Motion.create(side),c=createCanvas(208,280).getContext('2d')
  c.translate(-230,-320)
  if(side){c.translate(1024,0);c.scale(-1,1)}
  c.drawImage(r.body,0,0)
  const pixels=(x,y,w,h)=>c.getImageData(x-230,y-320,w,h).data
  const shoulder=()=>pixels(390,350,21,44)
  const original=shoulder()
  let frames=0
  for(let k=-30;k<230;k++){
   m.update(1/120,k/120,0,o,[[0,'wave']])
   if(m.p.wave<.95)continue
   c.clearRect(side?586:230,320,208,280)
   AdultArms.base(c,r.body,r.arms,m.p)
   AdultArms.draw(c,r.arms,m.p)
   if(id===23){
    const now=shoulder()
    let holes=0
    for(let n=0;n<now.length;n+=4){
     if(original[n]>210&&original[n]>original[n+2]+5&&now[n]<190)holes++
    }
    assert.equal(holes,0,'gap in waving shoulder at '+k)
   }else{
    const now=pixels(250,526,120,62)
    let cloth=0
    for(let n=0;n<now.length;n+=4)if(now[n+1]>160&&now[n+2]>140)cloth++
    assert.equal(cloth,0,'loose fabric below waving elbow at '+k)
   }
   frames++
  }
  assert(frames>100)
  console.log('wave composite',id,side,{frames})
 }
})()

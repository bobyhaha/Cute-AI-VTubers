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

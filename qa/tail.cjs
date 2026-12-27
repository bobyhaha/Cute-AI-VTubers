// Real adult atlas and Motion spring, including pose changes and landings.
'use strict'
const assert=require('node:assert/strict')
const {createCanvas,loadImage,save,opts}=require('../bench.cjs')
;(async()=>{
 const [img,...face]=await Promise.all(['adult0','soft','laugh','blink'].map(n=>loadImage('assets/'+n+'.webp')))
 const rig=Divas.make(img,21,...face),m=Motion.create(0)
 const layer=createCanvas(1024,768).getContext('2d')
 rig.tail(layer)
 const a=layer.getImageData(0,0,1024,768).data
 // A whole scaly ribbon, including the portion formerly cut off under the wing.
 for(let y=380;y<690;y++){
  const xs=[]
  for(let x=800;x<1024;x++)if(a[(1024*y+x)*4+3]>100)xs.push(x)
  assert(xs.length>12,'Narrow or absent tail at '+y)
  assert(xs.at(-1)-xs[0]-xs.length<2,'Gap along tail at '+y)
 }
 const c=createCanvas(440,576).getContext('2d')
 const sheet=createCanvas(1760,1152).getContext('2d')
 const shots=[40,110,168,252,326,403,475,561]
 const spring=m.p,angles=[]
 let matrix,frames=0,samples=0
 const original=rig.tail
 rig.tail=out=>{matrix=out.getTransform();original(out)}
 const route=[[894,281],[941,343],[978,416],[986,470],[971,527],[954,558],[938,588],[919,610],[901,641],[881,673]]
 for(let k=0;k<600;k++){
  const time=k/120,stride=k<260?0:k<402?1:k<552?-1:0
  m.update(1/120,time,0,opts(21,{stride}),[[1.1,'wave'],[2.43,'hop'],[3.8,'clap']])
  if(k%4&&!shots.includes(k))continue
  c.clearRect(0,0,440,576)
  c.save();c.translate(512-624-(522+spring.step)/.778,1529-197-(1202-spring.jump)/.778)
  c.scale(1/.778,1/.778);Divas.draw(c,rig,spring);c.restore()
  const pixels=c.getImageData(0,0,440,576).data
  const {a,b,c:h,d,e,f}=matrix
  angles.push(Math.atan2(b,a))
  for(const [x,y] of route){
   const tx=Math.floor(x*a+y*h+e),ty=Math.floor(x*b+y*d+f)
   assert(tx>=0&&tx<440&&ty>=0&&ty<576,'Tail went off the crop at '+k)
   assert(pixels[4*(ty*440+tx)+3]>242,'Hole at '+[k,x,y])
   samples++
  }
  const i=shots.indexOf(k)
  if(i>=0){
   const x=i%4*440,y=(i>>2)*576
   sheet.fillStyle='#192642';sheet.fillRect(x,y,440,576);sheet.drawImage(c.canvas,x,y)
  }
  frames++
 }
 const arc=Math.max(...angles)-Math.min(...angles)
 assert(arc>.08,'Insufficient motion')
 save('tail-motion',sheet)
 console.log('PASS GPT single unbroken tail',{frames,samples,arcRadians:arc.toFixed(3)})
})().catch(e=>{console.error(e);process.exitCode=1})

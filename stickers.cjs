'use strict'
// Run from the project root with the same renderer and local dependencies as bench.cjs.
const {fs,createCanvas,full,opts}=require('./bench.cjs')
const assert=require('node:assert/strict')
const {crc32}=require('node:zlib')
const canvasModule=Object.keys(require.cache).find(file=>file.includes('/@napi-rs/canvas/'))
const Zip=require(require.resolve('jszip',{paths:[__dirname,canvasModule].filter(Boolean)}))
const names=require('./src/names.json')
// Keep the published numbering intact. Only the three Diva models are
// excluded. A sticker's sequence number can now differ from its stage ID.
const cast=names.map((name,id)=>({id,name})).filter(({id})=>id<21||id>23)
const size=1200,output='dist/Festival-Chibis.zip'
const reference='https://www.bilibili.com/opus/1233069202138464289'
const original='https://www.bilibili.com/opus/1231977657712771073'
const adaptation='https://www.bilibili.com/opus/1238267551429951496'
const license='https://creativecommons.org/licenses/by-nc-sa/4.0/'
const whaleCredit=`Whale girl by 上善无形 ${original} and ZipZipPipe ${adaptation} • Redrawn and animated for Pocket Stage, CC BY-NC-SA 4.0 ${license}`
const packCredit=`Pocket Stage • Fan illustrations adapted for the festival cast. Character references by ZipZipPipe and 上善无形. ${reference}`
const credit=id=>id===0||id===17?whaleCredit:id>=24?'Pocket Stage • Original '+names[id]+' festival design.':packCredit
const readme=`Pocket Stage  ✦  Festival Chibis

Enjoy all ${cast.length} chibi looks from the lantern festival. Each PNG is a still
portrait of a full figure with a smile and open eyes.

Unzip the folder and drag a PNG into your scene or design. In OBS, open
Sources, click +, choose Image and select a PNG. The background is already
transparent. All the figures share a 1200 × 1200 canvas, so you can swap
outfits without resizing.

The last three portraits feature Qwen (通义千问), Kimi (月之暗面)
and GLM (智谱清言) in original festival outfits.

Credits

The festival cast features fan illustrations adapted for Pocket Stage.
Character references by ZipZipPipe and 上善无形
${reference}

DeepSeek and DeepSeek · Sailor
Whale girl by 上善无形 and ZipZipPipe
${original}
${adaptation}

The whale girl was redrawn and animated for Pocket Stage. These two PNGs
are stills from that adaptation, shared under Creative Commons Attribution-
NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0).
${license}

When sharing the whale girl, include the artists' names, source links,
license and a note about your changes. Keep use noncommercial and share
adaptations under the same license.
`

function chunk(tag,data){
 const result=Buffer.alloc(data.length+12)
 result.writeUInt32BE(data.length)
 result.write(tag,4,4,'ascii')
 data.copy(result,8)
 result.writeUInt32BE(crc32(result.subarray(4,-4)),result.length-4)
 return result
}
function textField(key,value){
 return chunk('iTXt',Buffer.from(key+'\0\0\0\0\0'+value,'utf8'))
}
function annotate(bytes,id){
 const density=Buffer.alloc(9)
 density.writeUInt32BE(11811,0);density.writeUInt32BE(11811,4);density[8]=1
 const pieces=[bytes.subarray(0,8)]
 for(let index=8;index<bytes.length;){
  const tag=bytes.toString('ascii',index+4,index+8),end=index+12+bytes.readUInt32BE(index)
  if(tag!=='pHYs')pieces.push(bytes.subarray(index,end))
  if(tag==='IHDR'){
   pieces.push(chunk('pHYs',density),textField('Title',names[id]+' • Pocket Stage'))
   pieces.push(textField('Description',credit(id)))
  }
  index=end
 }
 return Buffer.concat(pieces)
}
function inspect(ctx,id){
 const data=ctx.getImageData(0,0,size,size).data
 let left=size,right=0,top=size,bottom=0,solid=0
 for(let i=3;i<data.length;i+=4){
  if(!data[i])continue
  const x=(i>>2)%size,y=Math.floor((i>>2)/size)
  left=Math.min(x,left);top=Math.min(y,top);right=Math.max(x,right);bottom=Math.max(y,bottom)
  if(data[i]===255)solid++
 }
 const border=Math.min(left,size-1-right,top,size-1-bottom)
 assert(border>35&&bottom-top>size*.82&&solid>size*size*.16,'Check alpha bounds for '+names[id])
 return {name:names[id],border,feet:bottom}
}
async function render(){
 const zip=new Zip(),stage=Pocket.create(await full()),c=createCanvas(size,size).getContext('2d')
 const stats=[]
 assert.equal(cast.length,24)
 zip.file('README.txt',readme)
 for(const [rank,{id,name}] of cast.entries()){
  const look={x:0,y:-.025,tilt:.05*Math.sin(id*2.3)}
  const opt=opts(id,{look,slots:[id,id===1?0:1],film:{x:0,y:610,zoom:1430/1310}})
  stage.reset()
  for(let n=0;n<10;n++)stage.tick(.1,opt)
  const p=stage.actors()[0].p
  assert(p.left>.99&&p.right>.99&&p.jaw>.2&&p.speed===0,'Check rest expression for '+name)
  stage.draw(c,size,size,opt)
  stats.push(inspect(c,id))
  const file=String(rank+1).padStart(2,'0')+'-'+name.replace(' · ','-')+'.png'
  zip.file(file,annotate(c.canvas.toBuffer('image/png'),id))
 }
 const bytes=await zip.generateAsync({type:'nodebuffer',compression:'STORE'})
 const test=await Zip.loadAsync(bytes,{checkCRC32:true})
 const files=Object.keys(test.files).filter(file=>file.endsWith('.png')).sort()
 assert.equal(files.length,cast.length)
 assert.equal(await test.file('README.txt').async('text'),readme)
 for(const [rank,file] of files.entries()){
  const {id,name}=cast[rank]
  assert.equal(file,String(rank+1).padStart(2,'0')+'-'+name.replace(' · ','-')+'.png')
  const png=await test.file(file).async('nodebuffer')
  assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size)
  assert.equal(png[25],6,'Expect RGBA')
  assert(png.includes(Buffer.from(name+' • Pocket Stage')))
  assert(png.includes(Buffer.from(credit(id))))
 }
 fs.mkdirSync('dist',{recursive:true})
 fs.writeFileSync(output,bytes)
 console.table(stats)
 console.log(files.length,'transparent PNGs and README.txt •',output,bytes.length,'bytes')
}
render().catch(err=>{console.error(err);process.exitCode=1})

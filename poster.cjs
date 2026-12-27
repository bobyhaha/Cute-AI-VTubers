'use strict'
// Run from the project root. All character art comes from the same live stage
// renderer as the browser. The 3508 x 2480 canvas is landscape A4 at 300 ppi.
const assert=require('node:assert/strict'),{crc32}=require('node:zlib')
const layoutOnly=process.argv.includes('--layout')
const {fs,createCanvas,full,opts}=require('./bench.cjs')
const {star,oval,wash,ramp}=Rig,names=require('./src/names.json')
const W=3508,H=2480,pi=Math.PI
// The four Chinese AI characters sit together. All seven alternate
// costumes share the final row. Keep the 485 px art scale in every row.
const rows=[
 [24,25,26,0,14,15,16],
 [1,2,3,4,5,6,7],
 [8,9,10,11,12,13],
 [17,18,19,20,21,22,23]
]
const order=rows.flat()
const cues={0:'wave',2:'wink',4:'laugh',7:'wave',10:'wink',12:'laugh',17:'wave',19:'wink'}
const colors=['#8ecbff','#c1efea','#f9b5d1','#ffd5a0','#93d9ea','#ddbbff','#ffdfbf','#a9d3ff','#f2bbab','#ffdf84','#ffaca8','#94e4d3','#fbbcfb','#c4e5ab','#c9c7ff','#ffc48a','#d6b6ff','#85beff','#86eedc','#f6bf93','#c3adff','#e8d8ff','#ffcb8c','#b99aff','#88d8ff','#b6caff','#89d8bf']
assert.deepEqual([...order].sort((a,b)=>a-b),names.map((_,id)=>id))
assert.equal(colors.length,names.length)
assert.equal(new Set(names.map(n=>n.split(' · ')[0])).size,20)
const attribution='Whale girl by 上善无形 https://www.bilibili.com/opus/1231977657712771073 and ZipZipPipe https://www.bilibili.com/opus/1238267551429951496 • Redrawn and animated for Pocket Stage, CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/'
const layer=(w,h)=>createCanvas(w,h).getContext('2d'),c=layer(W,H)
c.textAlign='center';c.textBaseline='middle';c.imageSmoothingQuality='high'
c.lineCap='round';c.lineJoin='round'
let seed=370533
const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
function glow(x,y,w,h,color,alpha){
 const hex=parseInt(color.slice(1),16),str=[hex>>16,hex>>8&255,hex&255].join(',')
 wash(c,x,y,w,h,str,alpha)
}
function stroke(x1,y1,x2,y2,color,size=1.5){
 c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
 c.strokeStyle=color;c.lineWidth=size;c.stroke()
}
function lineText(str,x,y,font,color,align='center'){
 c.font=font;c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)
}
function background(){
 c.fillStyle=ramp(c,0,H,'#0c172e','#1a2742','#1c2a44','#17243c','#10192e')
 c.fillRect(0,0,W,H)
 glow(W*.51,H*.39,W*.69,H*.48,'#587ca3',.2)
 glow(W*.47,H*.75,W*.59,H*.47,'#765489',.16)
 for(const x of [0,W])glow(x,90,980,740,'#e4864d',.22)
 for(let k=0;k<3400;k++){
  const x=random()*W,y=random()*H,r=.65+random()**4*2.4
  c.globalAlpha=.15+.5*random()
  oval(c,x,y,r,r,random()>.5?'#ffe7af':'#e0f2ff')
 }
 c.globalAlpha=1
 for(let k=0;k<94;k++){
  const x=random()*W,y=random()*H
  if(y<250&&Math.abs(x-W/2)<480)continue
  const r=3+random()**2*7
  glow(x,y,r*4,r*4,'#f5b875',.14)
  star(c,x,y,r,'#ffdb9b9c')
 }
 // Thin gilded frame with bracketed corners. Leave enough space on every
 // side to tolerate a small non-printable margin on home printers.
 const inset=58,border='#edc59675'
 for(let i of [-1,1]){
  const y=i<0?inset:H-inset
  stroke(inset+50,y,W-inset-50,y,border,1.75)
  for(let s of [-1,1]){
   const x=s<0?inset:W-inset
   c.save();c.translate(x,y);c.scale(-s,-i)
   c.beginPath();c.moveTo(50,0);c.quadraticCurveTo(47,47,0,50);c.strokeStyle=border;c.lineWidth=1.75;c.stroke()
   star(c,9,9,14,'#ffcc86')
   c.restore()
  }
 }
 for(const x of [inset,W-inset])stroke(x,inset+50,x,H-inset-50,border,1.75)
}
function lantern(x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
 glow(0,0,3.35,3.35,'#ef7436',.35)
 glow(0,0,1.6,1.6,'#ffbd5f',.56)
 const paper=c.createRadialGradient(-.07,.17,.04,0,.06,1.15)
 paper.addColorStop(0,'#fff9c5');paper.addColorStop(.4,'#ffd471')
 paper.addColorStop(.78,'#f78a3f');paper.addColorStop(1,'#bd4936')
 oval(c,0,0,1,1.15,paper);c.save();c.clip()
 for(let j=-3;j<=3;j++){
  const a=j*.275
  c.beginPath();c.moveTo(-1.1,a-.09);c.quadraticCurveTo(0,a+.075,1.1,a-.09)
  c.strokeStyle='#a944324d';c.lineWidth=.044;c.stroke()
 }
 c.restore()
 for(const s of [-1,1]){
  c.fillStyle='#692b3a';c.fillRect(-.43,s*1.08-.092,.86,.184)
  c.fillStyle='#ffb864';c.fillRect(-.43,s*1.08-.03,.86,.06)
 }
 stroke(0,1.16,0,1.46,'#ffb765',.063)
 oval(c,0,1.48,.11,.11,'#ffe593')
 c.beginPath();c.moveTo(0,1.54);c.lineTo(.13,2.06);c.lineTo(-.15,2.06);c.fillStyle='#f5804b';c.fill()
 c.restore()
}
function header(){
 // A pair of receding strings brackets the title. The cast keeps the full
 // middle and lower areas of the sheet without columns of UI controls.
 for(const side of [1,-1]){
  c.save();c.translate(side>0?0:W,0);c.scale(side,1)
  const cord=c.createLinearGradient(58,0,1190,0)
  cord.addColorStop(0,'#ffc587a5');cord.addColorStop(.72,'#ffc58789');cord.addColorStop(1,'#ffc58700')
  c.beginPath();c.moveTo(58,126);c.quadraticCurveTo(610,126,1210,68)
  c.lineWidth=2.1;c.strokeStyle=cord;c.stroke()
  for(const t of [.075,.24,.39,.535,.671,.79,.9]){
   const x=58+1104*t+48*t*t,y=126-58*t*t,r=34-19*t
   const string=r*(.45+random()*.43)
   stroke(x,y,x,y+string,cord,1.85)
   lantern(x,y+string+1.12*r,r,(random()-.5)*.14)
  }
  c.restore()
 }
 const a='Pocket',b='Stage',upright='134px Georgia',italic='italic 134px Georgia',mid=W/2,cy=143
 c.font=upright;const first=c.measureText(a).width
 c.font=italic;const last=c.measureText(b).width
 const start=mid-(first+last+35)*.5
 lineText(a,start,cy,upright,'#fff4df','left')
 lineText(b,start+first+35,cy,italic,'#ffcf8f','left')
 for(const s of [-1,1]){
  const x=mid+s*((first+last+35)*.5+82)
  glow(x,cy,64,64,'#ffc36a',.18)
  star(c,x,cy,31,'#ffe4ab');star(c,x+s*41,cy-17,10,'#ffb373')
  stroke(x+s*63,cy,x+s*160,cy,'#f2c28a91')
 }
}
const left=95,top=250,rh=(H-top-76)/rows.length,bodySize=485
function layout(row,k){
 const cw=(W-2*left)/row.length
 return row.map((id,j)=>({x:left+cw*(j+.5),y:top+rh*k+225,cw,j,k,id,color:colors[id]}))
}
function stageSetting({x,y,cw,j,k,id,color}){
 const floor=y+bodySize*.452
 glow(x,y+2,300,248,color,id===0?.28:.205)
 glow(x,floor+1,193,19,color,.18)
 glow(x,floor+1,151,14,'#01071d',.64)
 glow(x,floor-1,125,8,'#01071d',.42)
 if(id===0){
  c.beginPath();c.ellipse(x,floor,151,13,0,0,2*pi)
  c.strokeStyle='#ffd49786';c.lineWidth=1.6;c.stroke()
  c.beginPath();c.ellipse(x,floor,169,17,0,0,2*pi)
  c.strokeStyle='#ffdd932c';c.lineWidth=1.4;c.stroke()
 }
 if(k<rows.length-1){
  const sy=top+(k+1)*rh-15
  stroke(x-cw/2+25,sy,x+cw/2-25,sy,'#ffefcc27',1.5)
  if(j<rows[k].length-1)star(c,x+cw/2,sy,8,'#f1bf7f98')
 }
}
function caption({x,y,cw,id}){
 const label=names[id],font='600 43px Inter'
 c.font=font
 const w=c.measureText(label).width
 assert(w<cw-42,'Caption does not fit: '+label)
 lineText(label,x,y+261,font,id===0?'#ffdc9f':'#fff6e4')
 if(id===0)for(const s of [-1,1])star(c,x+s*(w/2+29),y+261,11,'#ffcd87')
}
function pngChunk(tag,bytes){
 const kind=Buffer.from(tag,'ascii'),buf=Buffer.alloc(bytes.length+12)
 buf.writeUInt32BE(bytes.length);kind.copy(buf,4);bytes.copy(buf,8)
 buf.writeUInt32BE(crc32(buf.subarray(4,buf.length-4)),buf.length-4)
 return buf
}
function printable(png){
 // iTXt fields are keyword, compression flag and method, language tag,
 // translated keyword, then UTF-8 text. The original creators are credited
 // in the export itself, including both source links and the adaptation license.
 const credit=pngChunk('iTXt',Buffer.from('Description\0\0\0\0\0'+attribution,'utf8'))
 const dpi=Buffer.alloc(9)
 dpi.writeUInt32BE(11811,0);dpi.writeUInt32BE(11811,4);dpi[8]=1
 const chunks=[png.subarray(0,8)]
 for(let i=8;i<png.length;){
  const n=png.readUInt32BE(i)+12,t=png.toString('ascii',i+4,i+8)
  if(t!=='pHYs')chunks.push(png.subarray(i,i+n))
  if(t==='IHDR')chunks.push(pngChunk('pHYs',dpi),credit)
  i+=n
 }
 return Buffer.concat(chunks)
}
function inspect(ctx,id){
 const {width:w,height:h}=ctx.canvas,p=ctx.getImageData(0,0,w,h).data
 let l=w,t=h,r=0,b=0
 for(let i=3;i<p.length;i+=4)if(p[i]>65){
  const x=(i>>2)%w,y=Math.floor((i>>2)/w)
  l=Math.min(l,x);t=Math.min(t,y);b=Math.max(b,y);r=Math.max(r,x)
 }
 assert(r>l&&b>t,'Missing figure '+names[id])
 return {id,name:names[id],left:l,top:t,right:w-1-r,bottom:h-1-b}
}
async function render(){
 background();header()
 const poses=rows.flatMap(layout)
 poses.forEach(stageSetting)
 if(!layoutOnly){
  const art=await full(),engine=Pocket.create(art),size=990,pic=layer(size,size),margins=[]
  for(const pose of poses){
   const {x,y,id,j,k,cw}=pose
   const look={x:((rows[k].length-1)/2-j)*.045,y:-.025,tilt:.10*Math.sin(id*2.3)}
   const o=opts(id,{look,slots:[id,id===1?0:1],film:{x:0,y:610,zoom:(id>=21&&id<=23?1390:1430)/1310}})
   engine.reset()
   for(let n=0;n<5;n++)engine.tick(.1,o)
   if(cues[id])engine.cue(cues[id])
   for(let n=0;n<5;n++)engine.tick(.1,o)
   engine.draw(pic,size,size,o)
   const bounds=inspect(pic,id)
   assert(Math.min(bounds.left,bounds.right)*bodySize/size+(cw-bodySize)/2>4,'Check separation of '+names[id])
   margins.push(bounds)
   c.drawImage(pic.canvas,x-bodySize/2,y-bodySize/2,bodySize,bodySize)
  }
  console.table(margins)
  assert(margins.every(m=>m.left>0&&m.right>0&&m.top>0&&m.bottom>0),'A figure reaches its cell edge')
 }
 poses.forEach(caption)
 const preview=layer(W/2,H/2)
 preview.imageSmoothingQuality='high';preview.drawImage(c.canvas,0,0,W/2,H/2)
 fs.writeFileSync('qa/poster-'+(layoutOnly?'layout':'check')+'.jpg',preview.canvas.toBuffer('image/jpeg',94))
 if(layoutOnly)return
 const bytes=printable(c.canvas.toBuffer('image/png'))
 assert(bytes.includes(Buffer.from(attribution,'utf8')))
 fs.writeFileSync('dist/Festival-Cast.png',bytes)
 console.log('Festival cast',names.length,W,H,bytes.length,'bytes')
}
render().catch(err=>{console.error(err);process.exitCode=1})

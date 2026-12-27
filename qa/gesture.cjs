const {crc32}=require('node:zlib');
const attribution='Whale girl by 上善无形 https://www.bilibili.com/opus/1231977657712771073 and ZipZipPipe https://www.bilibili.com/opus/1238267551429951496 • Redrawn and animated for Pocket Stage, CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/'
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
const {full,createCanvas,save,fs,opts}=require('../bench.cjs');
(async()=>{
const imgs=await full(),W=2700,H=2430,c=createCanvas(W,H).getContext('2d'),bg=imgs[22];
c.fillStyle='#fff3e1';c.fillRect(0,0,W,H);
function panel(i,sweet=false){
 const x=(i%3)*900,y=Math.floor(i/3)*810;
 c.save();c.translate(x,y);
 c.beginPath();c.rect(i%3?4:0,i<3?0:4,i%3===1?892:896,806);c.clip();
 const ref=sweet?bg:imgs[2];
 const z=Math.max(1330/ref.width,970/ref.height);
 c.drawImage(ref,-(i%3)*192,-40,z*ref.width,z*ref.height);
 const g=c.createLinearGradient(0,0,0,810);
 g.addColorStop(0,sweet?'#c86a7e17':'#332c6675');g.addColorStop(1,sweet?'#864b5426':'#17193e88');
 c.fillStyle=g;c.fillRect(0,0,900,810);
}
function render(id,a,time,x,y,scale,cx,cy,flip=false,mood='smile'){
 const adult=id>=21&&id<=23,op=opts(id,{mood,look:{x:.1,y:0,tilt:0}}),m=Motion.create(0);
 for(let i=-60;i<=time*120;i++)m.update(1/120,i/120,0,op,[[0,a]]);
 const r=adult?Divas.make(imgs[8+id-21],id,imgs[11],imgs[12],imgs[13]):Festival.make(imgs,id);
 c.save();c.translate(x,y);c.scale((flip?-1:1)*scale,scale);c.translate(-cx,-cy);
 if(adult){
 c.translate(512-522/.778,[1529,1526,1524][id-21]-1202/.778);c.scale(1/.778,1/.778);Divas.draw(c,r,m.p)
 }else Festival.draw(c,r,m.p);
 c.restore()
}
panel(0,true);render(0,'wave',.69,471,450,.99,519,423);c.restore();
panel(1,true);render(0,'rice',1.08,450,299,1.25,525,414);c.restore();
panel(2,true);render(14,'laugh',.58,209,451,.85,518,479);render(15,'wink',.52,695,451,.85,518,479,true);c.restore();
for(let i=0;i<3;i++){
 panel(i+3,false);render(i+21,['clap','clap','smile'][i],[.37,.56,.8][i],450,404,i===2?1.135:1.19,512,i===2?331:310);c.restore()
}
for(let i=0;i<3;i++){
 panel(6+i,true);
 render(24+i,['wave','wink','shy'][i],[.69,.48,.66][i],450,405,.64,522,605);
 c.restore()
}
fs.writeFileSync('dist/Gesture-Study.png',printable(c.canvas.toBuffer('image/png')))
})()

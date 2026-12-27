// Arrange frames rendered by the Photo booth regression test.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const fs=require('node:fs')
GlobalFonts.registerFromPath('assets/inter.woff2','Inter')
const W=1664,H=933
const c=createCanvas(W,H).getContext('2d')
const paper='#fff1d9',gold='#ffd693',ink='#211a32'
const font=(h,weight=600)=>c.font=weight+' '+h+'px Inter, sans-serif'
function type(str,x,y,size,col,weight=600){
 font(size,weight);c.fillStyle=col;c.fillText(str,x,y)
}
async function print(){
 const shots=await Promise.all([0,1,2].map(i=>loadImage('qa/faces-'+i+'.jpg')))
 const gradient=c.createLinearGradient(0,0,W,H);gradient.addColorStop(0,'#211735');gradient.addColorStop(.66,'#332040');gradient.addColorStop(1,'#272242');c.fillStyle=gradient;c.fillRect(0,0,W,H)
 c.fillStyle=paper;c.font='italic 78px Georgia, serif';c.fillText('Afterglow',42,89)
 type('P O C K E T   S T A G E',451,53,16,gold)
 type('Expressions from the photo booth',451,84,23,paper,500)
 c.textAlign='right';type('GPT    /    Claude    /    Gemini',W-46,75,25,paper,500)
 c.strokeStyle='#ecbe9e75';c.beginPath();c.moveTo(44,123);c.lineTo(W-44,123);c.stroke()
 const picks=[0,2,6,5,9,4],labels=['Soft smile','Wink','Surprise','Shy','Pout','Laugh']
 for(let i=0;i<6;i++){
  const x=32+i*268,j=picks[i]
  c.textAlign='center';type(labels[i],x+130,167,23,gold)
  for(let row=0;row<3;row++){
   const y=190+row*213;c.save();c.beginPath();c.roundRect(x,y,260,204,12);c.clip()
   c.drawImage(shots[row],(j%5)*260,Math.floor(j/5)*204,260,204,x,y,260,204)
   c.restore()
  }
 }
 c.textAlign='left';type('PHOTO BOOTH     •     06 OF 26',42,882,19,gold)
 const names=['The missing address','Operation marigold','The impossible photograph']
 c.textAlign='right';type(names.join('        ·        '),W-43,882,22,paper,500)
 fs.writeFileSync('dist/Afterglow-Expressions.jpg',c.canvas.toBuffer('image/jpeg',95))
}
print().catch(e=>{console.error(e);process.exitCode=1})

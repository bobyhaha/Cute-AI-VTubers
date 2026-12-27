// Render the existing Pocket Stage models once with the original rig.
// No edits to the release files. Run with Node and @napi-rs/canvas installed.
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const {full,createCanvas,fs,opts}=require('../bench.cjs');

(async()=>{
  const imgs=await full();
  function draw(c,id,action,time,faceX,faceY,scale,tilt,look,mood='smile') {
    const adult=id>=21&&id<=23;
    const m=Motion.create(0),o=opts(id,{mood,voice:id===22?.32:null,look:{x:look,y:0,tilt}});
    for(let i=-60;i<=120*time;i++)m.update(1/120,i/120,0,o,action?[[0,action]]:[]);
    const r=adult?Divas.make(imgs[8+id-21],id,imgs[11],imgs[12],imgs[13]):Festival.make(imgs,id);
    c.save();c.translate(faceX,faceY);
    c.scale(scale,scale);
    if(adult){
      c.translate(-512,-201);
      c.translate(512-522/.778,[1529,1526,1524][id-21]-1202/.778);
      c.scale(1/.778,1/.778);
      Divas.draw(c,r,m.p);
    } else {
      c.translate(-522,-422);
      Festival.draw(c,r,m.p);
    }
    c.restore();
  }
  function cover(name,w,h,paint){
    const output=createCanvas(w,h);
    paint(output.getContext('2d'));
    const buf=output.toBuffer('image/webp',84);
    fs.writeFileSync(path.join(__dirname,name+'.webp'),buf);
    console.log(name,w,h,buf.length);
  }
  cover('afterglow',1370,902,c=>{
    draw(c,22,null,1.22,314,311,1.34,.40,.13);
    draw(c,23,'wink',.51,1095,303,1.33,-.45,-.15);
    draw(c,21,null,.59,698,411,1.66,-.21,-.09,'smile');
  });
  cover('rice',574,552,c=>draw(c,0,'rice',1.08,295,234,.56,.13,.1));
  cover('studio',690,556,c=>{
    draw(c,24,'wave',.63,239,220,.45,.17,.13);
    draw(c,25,'laugh',.54,481,269,.41,-.06,-.2);
  });
})().catch(err=>{console.error(err);process.exitCode=1});

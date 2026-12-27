'use strict';
const fs=require('node:fs'),{assets,scripts}=require('./manifest.cjs');
const path=require('node:path');
const outDir=path.resolve(process.argv[2]);
const shared=name=>path.resolve(__dirname,'..','src',name);
fs.mkdirSync(outDir,{recursive:true});
const names=JSON.parse(fs.readFileSync(shared('names.json'),'utf8'));
const images=assets.map(name=>{
 if(!name)return null;
 const bytes=fs.readFileSync(path.join(__dirname,'..','assets',name+'.webp'));
 if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP file for '+name);
 return 'data:image/webp;base64,'+bytes.toString('base64');
});
const code=scripts.map(name=>fs.readFileSync(name==='pet'?path.join(__dirname,'pet.js'):shared(name+'.js'),'utf8')).join('\n');
if(/<\/script/i.test(code))throw Error('The renderer contains an unescaped closing script tag');
const cast=JSON.stringify(names).replaceAll('<','\\u003c');
const html=`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>Pocket Pet</title>
<style>
 body,html{background:transparent;margin:0;overflow:hidden}
 canvas{display:block;position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:100vmin;height:100vmin}
</style>
<canvas id="pet"></canvas>
<script>
window.NAMES=${cast};window.SOURCES=${JSON.stringify(images)};
${code}
</script>
</html>
`;
fs.writeFileSync(path.join(outDir,'Pet.html'),html);
console.log('Built Pet.html',Buffer.byteLength(html),'bytes');


// Render each portrait at a stable idle frame. The Mac window loads these
// previews once for its Character menu without changing the live performer.
const vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Image,Path2D}=require('@napi-rs/canvas');
const iconPath=path.join(outDir,'DeepSeek.png'),portraitDir=path.join(outDir,'Portraits');
const canvas=createCanvas(1024,1024);


let t=0,callback=null,engine;
const view={document:{
 getElementById(){return canvas},
 createElement(tag){assert.equal(tag,'canvas');return createCanvas(16,16)}
},Image,Path2D,innerHeight:1024,innerWidth:1024,devicePixelRatio:1,console,
 performance:{now:()=>t},requestAnimationFrame(f){assert(!callback);callback=f;return 1},cancelAnimationFrame(){callback=null}};
let api;
Object.defineProperty(view,'Pocket',{set(value){
 api=value;
 const create=api.create;
 api.create=(...args)=>{engine=create(...args);return engine};
},get(){return api}});
view.window=view;
vm.createContext(view);
new vm.Script(html.split('<script>')[1].split('</script>')[0]).runInContext(view);
(async()=>{
 for(let i=0;i<1500&&!view.pet;i++)await new Promise(r=>setTimeout(r,10));
 assert(view.pet&&engine);
 // Settle the smile before taking the icon. Avoid startup jaw and gesture frames.
 for(let j=0;j<23;j++) {const fn=callback;callback=null;t+=1000/60;fn(t)}
 assert.equal(canvas.width,1024);assert.equal(canvas.height,1024);
 // The Finder icon is a live close-up with a clean edge for every icon size.
 function icon(path,crop){
 const hero=createCanvas(1024,1024),hc=hero.getContext('2d')
 engine.draw(canvas.getContext('2d'),1024,1024,{cast:'mio',lead:'mio',pet:false,slots:[0,1],bg:'clear',demo:false,portrait:true,film:crop})
 hc.lineJoin='round'
 const frame=new Path2D('M514 92H681 Q821 92 878 150 Q933 211 933 346 V678 Q933 818 876 874 Q818 932 678 932H346 Q207 932 147 872 Q91 815 91 678V346Q91 208 149 149 Q208 92 346 92Z')
 hc.save();hc.clip(frame)
 const light=hc.createLinearGradient(0,92,0,935)
 light.addColorStop(0,'#dceffd');light.addColorStop(.62,'#a0d5fa');light.addColorStop(1,'#85bcf4')
 hc.fillStyle=light;hc.fillRect(0,0,1024,1024)
 hc.drawImage(canvas,0,0)
 hc.lineWidth=15;hc.strokeStyle='#34416335';hc.stroke(frame);hc.restore()
 fs.writeFileSync(path,hero.toBuffer('image/png'));
 }
 // Keep the ribbon in view on the desktop and the eyes legible at 16 pt.
 icon(iconPath,{x:0,y:361,zoom:1.42});
 icon(iconPath.replace(/\.png$/,'-small.png'),{x:0,y:402,zoom:2.22});
 fs.mkdirSync(portraitDir,{recursive:true});
 const tile=createCanvas(396,396),ctx=tile.getContext('2d'),thumb=createCanvas(72,72),tc=thumb.getContext('2d');
 assert.deepEqual(Array.from(view.NAMES),names);
 for(let id=0;id<names.length;id++){
   const tall=view.Pocket.isDiva(id);
   const options={cast:'mio',lead:'mio',pet:true,slots:[id,1],bg:'clear',demo:false,stride:0,mood:'smile',voice:null,look:null};
   engine.reset();
   for(let i=0;i<23;i++)engine.tick(1/60,options);
   const pose=engine.actors()[0].p;
   assert(pose.left>.96&&pose.right>.96,'closed-eye menu portrait '+id);
   if(!tall)assert(pose.jaw>.15&&pose.wave<.02&&pose.clap<.02,'Check rest pose for '+id);
   const film=tall?{x:0,y:157,zoom:2.8}:{x:0,y:367,zoom:1.95};
   engine.draw(ctx,396,396,{...options,pet:false,portrait:true,film});
   tc.clearRect(0,0,72,72);
   tc.save();tc.beginPath();tc.arc(36,36,36,0,2*Math.PI);tc.clip();
   tc.imageSmoothingEnabled=true;tc.imageSmoothingQuality='high';tc.drawImage(tile,0,0,72,72);tc.restore();
   fs.writeFileSync(portraitDir+'/look-'+id+'.png',thumb.toBuffer('image/png'));
 }
 assert.equal(fs.readdirSync(portraitDir).length,names.length);
})().catch(error=>{console.error(error);process.exitCode=1});

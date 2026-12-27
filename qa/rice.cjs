const {full,createCanvas,loadImage,save}=require('../bench.cjs');
const assert=require('node:assert/strict');
require('../src/rice.js');
(async()=>{
 const imgs=await full();for(let j=0;j<=1;j++)imgs[j+32]=await loadImage('assets/locations-'+['day','dusk'][j]+'.webp');
 const game=RiceRush.create(imgs,{standalone:true});
 const shot=(n)=>{
   let c=createCanvas(1460,710).getContext('2d');
   for(let [i,w] of [1080,360].entries()){
    const h=i?700:608;
    c.save();c.translate(i?1100:0,0);c.beginPath();c.rect(0,0,w,h);c.clip();game.draw(c,w,h);c.restore()
   }
   save('rush-'+n,c)
 };
 game.begin();game.update(.01);shot('intro');game.tap();game.update(.01);game.pause();const peak=game.read().t;game.update(.24);assert.equal(game.read().t,peak);game.tap();
 const times=[2.19,2.83,10.2,17.2,33.6];
 let step=0;
 while(game.read().mode==='play'&&step++<5000){
  game.update(1/60);let g=game.read();
  if(times.length&&g.t>=times[0])shot(times.shift());
  if(g.notes.some(n=>!n.resolved&&n.type!=='chili'&&n.at<=g.t))game.tap();
 }
 const r=game.read();assert.equal(r.mode,'results');assert.equal(r.bites,33);assert.equal(r.perfect,33);assert.equal(r.dodged,7);assert.equal(r.streak,33);assert.equal(r.queued.length,0);
 shot('results');console.log({score:r.score,at:r.t,bites:r.bites,perfect:r.perfect,dodges:r.dodged});
 for(let i=0;i<44;i++)game.update(1/60);
 game.tap();assert.equal(game.read().mode,'play');assert.equal(game.read().bites,0);
 for(let i=0;i<3000;i++)game.update(1/60);
 assert.equal(game.read().mode,'results');assert.equal(game.read().bites,0);
 game.end();assert(!game.active());console.log('PASS intro, pause, all three courses, 33 hits, empty round, results, replay, exit')
})().catch(e=>{console.error(e);process.exitCode=1})

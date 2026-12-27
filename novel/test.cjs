// Run after build. Pass an optional output filename to inspect the art layer.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas')
const html=fs.readFileSync('dist/Afterglow.html','utf8')
const js=html.match(/<script>([\s\S]+?)<\/script>/)[1]
const imgs=JSON.parse(js.match(/^const photos=(.+?);\n/)[1])
const els={};let key,raf,store={},tick=0
const node=()=>({children:[],hidden:false,open:false,classList:{toggle(){}},focus(){},set textContent(v){this.value=v;this.children=[]},get textContent(){return this.value},append(...v){this.children.push(...v)},showModal(){this.open=true},close(){this.open=false},click(){this.onclick({target:this})}})
for(const [,id] of html.matchAll(/ id="(\w+)"/g))els[id]=node()
const cv=els.stage=createCanvas(900,560),sheet=createCanvas(1350,1120).getContext('2d')
const frame=()=>raf(tick+=80),click=id=>els[id].click()
const press=k=>key({key:k,target:{},preventDefault(){}})
const context={document:{getElementById:id=>els[id],createElement:q=>q==='canvas'?createCanvas(8,8):node(),addEventListener:(t,fn)=>{key=fn}},matchMedia:()=>({matches:false}),localStorage:{setItem:(k,x)=>store[k]=x,getItem:k=>store[k]},requestAnimationFrame:fn=>raf=fn,setTimeout(){},clearTimeout(){},devicePixelRatio:1,innerWidth:900,innerHeight:560,Path2D}
context.window=context
let liveCalls=[],respond
Object.assign(context,{location:{protocol:'https:'},AbortController,fetch:async(url,init)=>{
 assert.equal(url,'/vtubers/api/talk')
 if(!init.body)return Response.json({access:'ready'})
 liveCalls.push(JSON.parse(init.body))
 return new Promise(ok=>{respond=()=>ok(Response.json({cue:'wink',line:'你来啦！',tokens:235}))})
}})
;(async()=>{
 context.ready=await Promise.all(imgs.map((d,i)=>{
  if(!d)return null
  const bytes=Buffer.from(d.split(',')[1],'base64')
  if(i<9)return loadImage(bytes)
  const file=i===9?'refs/sand.png':'refs/bridge.png'
  assert(bytes.equals(fs.readFileSync(file)))
  return loadImage(file)
 }))
 vm.runInNewContext(js.replace(/Promise.all\(photos.map.+?\.then\(a=>/,'Promise.resolve(ready).then(a=>'),context)
 await new Promise(resolve=>setImmediate(resolve));assert(els.loader.hidden)
 function shot(i){
  for(let k=0;k<8;k++)frame()
  sheet.drawImage(cv,(i%3)*450,Math.floor(i/3)*280,450,280)
 }
 shot(0);click('begin');press(' ');assert(els.text.value.includes('train'));click('speed')
 const places=new Set(),ends=new Set();let count=0
 for(let r=0;r<3;r++)for(let j=0;j<16;j++){
  click('begin');let p=[r,j&1,(j>>1)&1,(j>>2)&1,(j>>3)&1]
  for(let i=0;i<100;i++){
   if(i===7){
    const text=els.text.value;click('save');press('arrowright');click('load');assert.equal(text,els.text.value)
    click('log');assert(els.modal.open);els.modal.close()
    click('home');click('resume');assert.equal(text,els.text.value)
   }
   if(!places.has(els.place.value)){places.add(els.place.value);shot(places.size)}
   if(els.options.children.length){
    const opt=p.shift();assert(els.options.children[opt]);if(j&1)press(String(opt+1));else els.options.children[opt].click()
   }else if(els.next.value.includes('Memories')){
    assert(!p.length);ends.add(els.text.value);count++;click('next');assert(els.modal.open);els.modal.close();break
   }else press('arrowright')
  }
 }
 assert.equal(count,48);assert.equal(places.size,11);assert.equal(ends.size,6)
 click('begin');for(let i=0;i<3;i++)click('next')
 press('1');click('back');press('2');assert.equal(els.name.value,'Claude')
 const storySave=JSON.stringify(store)
 assert(!els.talk.hidden)
 click('talk');assert(!els.aside.hidden&&els.story.hidden);assert.equal(els.companion.value,'Claude')
 press('1');press('s');press(' ');assert.equal(JSON.stringify(store),storySave)
 for(let i=0;i<5;i++){
  els.message.value='你好！'+i
  const done=els.compose.onsubmit({preventDefault(){}})
  assert(els.send.disabled)
  await els.compose.onsubmit({preventDefault(){}})
  assert.equal(liveCalls.length,i+1)
  assert.deepEqual(liveCalls.at(-1).p,[1])
  assert.equal(liveCalls.at(-1).history.length,Math.min(i,3))
  respond();await done;frame()
  assert.equal(els.reply.value,'你来啦！');assert(!els.send.disabled)
 }
 els.message.value='bye'
 const old=els.compose.onsubmit({preventDefault(){}})
 press('Escape');respond();await old
 assert(!els.story.hidden&&els.aside.hidden)
 assert.equal(els.reply.value,'')
 assert.equal(JSON.stringify(store),storySave)
 assert.equal(els.name.value,'Claude')
 console.log('PASS live chat UI · route switch, 5 turns, bounded context, inputs, interrupted reply, no save contamination')
 click('auto');for(let i=0;i<70;i++)frame();assert.notEqual(els.name.value,'Claude')
 click('home');click('shelf');els.actions.children[0].click()
 assert.equal(els.heading.value,'Scene replay');assert.equal(els.actions.children.length,69)
 els.actions.children[30].click();assert(!els.story.hidden)
 click('home');click('camera');assert(!els.booth.hidden)
 assert.equal(els.pose.children.length,26);assert.equal(els.actor.children.length,3);assert.equal(els.scene.children.length,11)
 click('zoom')
 context.innerWidth=512;context.innerHeight=404
 for(let i=0;i<3;i++){
  const photos=createCanvas(1300,1224).getContext('2d')
  els.actor.value=i;els.actor.onchange()
  for(let j=0;j<26;j++){
   els.pose.value=j;els.pose.onchange();els.scene.value=j%11;els.scene.onchange()
   click('replay')
   for(let n=0;n<7;n++)frame()
   photos.drawImage(cv,126,53,260,204,(j%5)*260,Math.floor(j/5)*204,260,204)
  }
  if(process.argv[2])fs.writeFileSync('qa/faces-'+i+'.jpg',photos.canvas.toBuffer('image/jpeg',92))
 }
 click('leave');assert(!els.cover.hidden);assert(els.booth.hidden)
 if(process.argv[2])fs.writeFileSync(process.argv[2],sheet.canvas.toBuffer('image/jpeg',91))
 console.log('PASS 48 paths, six endings, 11 settings, keyboard and buttons, skip, save, load, log, resume, rewind, autoplay')
})().catch(err=>{console.error(err);process.exitCode=1})

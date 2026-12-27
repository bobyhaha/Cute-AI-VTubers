'use strict'
// Run the shipped game script unchanged. All transport is simulated, including
// access discovery. Never pass real credentials to this test.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const {setTimeout:wait} = require('node:timers/promises')
const {createCanvas,Image,Path2D} = require('@napi-rs/canvas')

const html = fs.readFileSync(path.resolve(__dirname,'../dist/Afterglow.html'),'utf8')
const source = html.match(/<script>([\s\S]+?)<\/script>/)[1]
const art = JSON.parse(source.match(/^const photos=(.+?);\n/)[1])
assert(art.every(src=>!src||src.startsWith('data:image/')))
const game = new vm.Script(source,{filename:'Afterglow.html'})
const base = 'https://api.example.org/v1'
const model = 'fixture/model-1', token = 'player-fixture-123456789'
const submit = form => form.onsubmit({target:form,preventDefault(){}})

function element(tag,attrs=''){
 return {
  tagName:tag.toUpperCase(),children:[],value:attrs.match(/\bvalue="([^"]*)"/)?.[1]||'',
  disabled:/\bdisabled\b/.test(attrs),hidden:/\bhidden\b/.test(attrs),open:false,
  classList:{toggle(){}},focus(){},matches(){return false},
  append(...nodes){this.children.push(...nodes)},
  set textContent(v){this.text=String(v);this.children=[]},get textContent(){return this.text||''},
  showModal(){this.open=true},close(){this.open=false;this.onclose?.()},
  click(){assert(!this.disabled);return this.onclick({target:this,preventDefault(){}})}
 }
}

async function check(hosted){
 const location = new URL(hosted?'https://cookharder.com/vtubers/afterglow':'file:///Afterglow.html')
 const nodes = {}, storage = {}, calls = [], events = {}
 for(const [,tag,attrs,id] of html.matchAll(/<(\w+)([^>]*?\bid="([\w-]+)"[^>]*)>/g))nodes[id]=element(tag,attrs)
 const ui = nodes
 ui.stage=createCanvas(800,600)
 let frame,mode='good',discovered
 const access = new Promise(resolve=>{discovered=resolve})
 const store={setItem(k,v){storage[k]=v},getItem(k){return storage[k]}}
 const ctx = {
  document:{getElementById:id=>nodes[id],createElement:tag=>tag==='canvas'?createCanvas(8,8):element(tag),
    addEventListener(type,fn){events[type]=fn}},
  location,URL,Image,Path2D,AbortController,Headers,Response,
  localStorage:store,sessionStorage:store,matchMedia:()=>({matches:true}),
  innerWidth:800,innerHeight:600,devicePixelRatio:1,requestAnimationFrame(fn){frame=fn},
  addEventListener(type,fn){events[type]=fn},setTimeout(){},clearTimeout(){},
  async fetch(url,opts={}){
   calls.push({url:String(url),...opts})
   if(!opts.body)return access
   if(mode==='network')throw new TypeError('unreachable')
   if(mode==='denied')return new Response('invalid credential',{status:401})
   const content=mode==='bad'?'invalid|Oops':'wink|Hello'
   return Response.json({choices:[{message:{content}}],usage:{total_tokens:144}})
  }
 }
 ctx.window=ctx
 game.runInNewContext(ctx)
 for(let i=0;!frame && i<500;i++)await wait(10)
 assert(frame&&ui.loader.hidden,'art failed to load')
 frame(100)
 assert.equal(calls.length,hosted?1:0)
 if(hosted){
  assert.equal(calls[0].url,'/vtubers/api/talk')
  assert.equal(calls[0].method||'GET','GET')
 }
 ui.connections.click()
 assert(ui.connection.open)
 assert.equal(ui.provider.value,'ppapi')
 ui.token.value=token
 ui.provider.value='openrouter';ui.provider.onchange()
 assert.equal(ui.token.value,'')
 assert.equal(ui.base.value,'https://openrouter.ai/api/v1')
 ui.provider.value='custom';ui.provider.onchange()
 for(const bad of ['http://api.example.org/v1',base+'?debug=1',base+'#frag','https://user@example.org/v1','https://cookharder.com/v1']){
  ui.base.value=bad;ui.base.oninput()
  assert(ui.token.disabled)
  ui.model.value=model;ui.token.value=token
  await submit(ui.settings)
  assert(ui.connection.open)
 }
 ui.base.value=base;ui.base.oninput()
 assert(!ui.token.disabled&&ui.token.value==='')
 ui.model.value=model;ui.token.value=token
 await submit(ui.settings)
 assert(!ui.connection.open)
 assert.equal(ui.token.value,'')
 // An owner can be signed in while explicitly using a personal connection.
 // A late discovery response must not silently change the selected payer.
 discovered(Response.json({access:'ready'}))
 await wait(0)
 assert.equal(calls.length,hosted?1:0,'setup must not call the provider')
 ui.begin.click()
 for(let i=0;i<3;i++)ui.next.click()
 ui.options.children[0].click()
 assert.equal(ui.name.textContent,'GPT')
 const before=JSON.stringify(storage)
 assert(!before.includes(token))
 assert(!ui.talk.hidden)
 ui.talk.click()
 assert(!ui.aside.hidden&&ui.story.hidden&&ui.pass.hidden)
 assert.equal(ui.companion.textContent,'GPT')
 async function send(text){
  const count=calls.length
  ui.message.value=text
  await submit(ui.compose)
  assert(!ui.send.disabled)
  assert.equal(calls.length,count+1,'one direct request per send')
  const req=calls.at(-1)
  assert.equal(req.method,'POST')
  assert.equal(req.url,base+'/chat/completions')
  assert.equal(req.mode,'cors')
  assert.equal(req.cache,'no-store')
  assert.equal(req.credentials,'omit')
  assert.equal(req.redirect,'error')
  assert.equal(req.referrerPolicy,'no-referrer')
  const headers=new Headers(req.headers)
  assert.equal(headers.get('authorization'),'Bearer '+token)
  assert(!headers.has('x-afterglow-code'))
  assert(!req.body.includes(token))
  const payload=JSON.parse(req.body)
  assert.equal(payload.model,model)
  assert.equal(payload.messages.at(-1).content,text)
  assert.match(payload.messages[0].content,/GPT娘/)
  assert.equal(JSON.stringify(storage),before)
  return payload.messages
 }
 assert.equal((await send('你好')).length,2)
 frame(210)
 assert.equal(ui.reply.textContent,'Hello')
 const history=await send('Stay a minute?')
 assert.equal(history[2].content,'wink|Hello')
 for(mode of ['bad','network','denied']){
  await send('Testing '+mode)
  assert(!ui.reply.textContent.includes('Oops'))
  assert(!ui.status.textContent.includes(token))
 }
 ui.change.click()
 assert(ui.connection.open)
 ui.disconnect.click()
 assert(!ui.connection.open&&!ui.story.hidden&&ui.aside.hidden)
 assert.equal(ui.token.value,'')
 assert.equal(ui.reply.textContent,'')
 ui.talk.click()
 assert(ui.connection.open&&ui.disconnect.hidden,'disconnect must require explicit reconnection')
 ui.token.value=token
 await submit(ui.settings)
 assert(!ui.connection.open&&!ui.aside.hidden)
 events.pagehide()
 assert(ui.aside.hidden&&!ui.story.hidden)
 ui.talk.click()
 assert(ui.connection.open&&ui.disconnect.hidden)
 ui.cancelAPI.click()
 assert(!ui.connection.open)
 assert.equal(JSON.stringify(storage),before)
 assert.equal(calls.length,hosted?6:5)
 console.log('PASS personal API ·',hosted?'hosted with delayed owner discovery':'standalone', '· model, auth, context, errors, no fallback, disconnect')
}

check(false).then(()=>check(true)).catch(err=>{console.error(err);process.exitCode=1})

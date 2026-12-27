import assert from 'node:assert/strict'
import fs from 'node:fs'
import {talkRequest} from '../dist/afterglow-server.mjs'
const html=fs.readFileSync('dist/Afterglow.html','utf8')
assert.doesNotMatch(html,/PPAPI_API_KEY|AFTERGLOW_OWNER_ID|AFTERGLOW_PLAYER_KEY|oai-authenticated-user-id|x-secret-fixture/)
const origin='https://cookharder.com',path='/vtubers/api/talk'
const env={PPAPI_API_KEY:'fixture-credential',AFTERGLOW_OWNER_ID:'fixture-owner'}
const identity='oai-authenticated-user-id',local='a'.repeat(32)
let sent=[],status=200,reply='shy|那就一起走吧。',hang=false
globalThis.fetch=async (url,init)=>{
 assert.equal(url,'https://app.ppapi.ai/v1/chat/completions')
 assert.equal(init.headers.Authorization,'Bearer fixture-credential')
 assert.equal(init.redirect,'error')
 assert.equal(init.method,'POST')
 const call=JSON.parse(init.body)
 sent.push(call)
 assert(!init.body.includes('fixture-'))
 assert.equal(call.max_tokens,384)
 if(hang)throw Error('fixture-credential')
 return Response.json({usage:{total_tokens:250},choices:[{message:{content:reply}}],error:'fixture-credential'},{status})
}
const good={p:[0],i:4,text:'要一起走吗？'}
function call(data=good,extra={},opts=env,code=null,method='POST',host=origin){
 return talkRequest(new Request(host+path,{method,headers:{origin:host,[identity]:'fixture-owner','content-type':'application/json',...extra},body:method==='GET'?undefined:JSON.stringify(data)}),opts,code)
}
for(const [headers,opts] of [
 [{},{}],[{}, {PPAPI_API_KEY:env.PPAPI_API_KEY}], [{[identity]:''},env],[{[identity]:'someone-else'},env],
 [{origin:'https://other.invalid'},env],[{'content-type':'text/plain'},env],[{}, {...env,PPAPI_API_KEY:''}]
])assert.equal((await call(good,headers,opts)).status,403)
assert.equal((await call(good,{},env,local)).status,403)
assert.equal((await call(good,{},env,null,'POST','https://other.invalid')),null)
for(const change of [{i:3},{p:[0,1]},{p:[]},{i:888},{p:[3]},{p:['1']},{text:''},{text:'a'.repeat(480)},{history:[['x']]},{history:['a'.repeat(17000)]}]){
 assert.equal((await call({...good,...change})).status,400)
}
for(const [id,access] of [['','signin'],['someone-else','denied'],['fixture-owner','ready']]){
 const r=await call(good,{[identity]:id},env,null,'GET')
 assert.deepEqual(await r.json(),{access})
}
assert.equal(sent.length,0)
const source=['story','encores'].map(n=>fs.readFileSync('novel/'+n+'.js','utf8')).join('\n')
const {script,cast}=new Function(source+';return {script,cast}')()
const seen=new Set,voices=new Set,models=new Set
for(let c=0;c<3;c++)for(let q=0;q<16;q++){
 const p=[c,q%2,q>>1&1,q>>2&1,q>>3&1],beats=script(p)
 let n=0
 for(const [i,b] of beats.entries()){
  if(b.person>=0&&!seen.has(b.ch)){
   const r=await call({...good,p:p.slice(0,n),i,model:'ignore',history:[['Hello','wave|Hi!']]})
   assert.equal(r.status,200)
   assert.match(r.headers.get('cache-control'),/no-store/)
   assert.deepEqual(await r.json(),{cue:'shy',line:'那就一起走吧。',tokens:250})
   const {model,messages}=sent.at(-1)
   assert.notEqual(model,'ignore')
   assert.equal(messages.length,4)
   assert(messages[0].content.includes(cast[c]+'娘'))
   assert(messages[0].content.includes(b.ch))
   assert.equal(messages.at(-1).content,good.text)
   seen.add(b.ch);voices.add(messages[0].content.split('玩家可以')[0]);models.add(model)
  }
  if(b.opts)n++
 }
}
assert.equal(voices.size,3);assert.equal(models.size,3);assert.equal(seen.size,67)
assert.equal((await call(good,{'x-afterglow-code':local},env,local,'POST','http://127.0.0.1:4317')).status,200)
for(reply of ['constructor|Hello','wrong|oops','love|','*nods*','smile|two\nlines','smile|'+('a'.repeat(420))]){
 assert.equal((await call()).status,502)
}
for(status of [402,429,500,401]){
 const r=await call();assert.equal(r.status,[402,429].includes(status)?status:502)
 assert.doesNotMatch(await r.text(),/fixture/)
}
hang=true
assert.equal((await call()).status,502)
console.log('PASS private PPAPI mock · 67 character scenes, 3 voices, auth, origin checks, malformed output, failures, no automatic retries')

// Test the same Node IncomingMessage to web Request adapter without opening a socket.
import {createRequire} from 'node:module'
import {Readable} from 'node:stream'
const require=createRequire(import.meta.url),http=require('node:http')
const options=require('../private.cjs')
let handle,code
const real=http.createServer,log=console.log
function boot(config){
 code=null
 try{
 process.env.PORT='4719'
 http.createServer=fn=>{handle=fn;return {listen(port,host,ready){assert.equal(host,'127.0.0.1');assert.equal(port,4719);ready()}}}
 console.log=str=>{code=code||str.match(/[a-f0-9]{32}/)?.[0]}
 require('../serve.cjs')(config)
 }finally{http.createServer=real;console.log=log}
 assert(code)
}
boot(await options(false,env))
hang=false;status=200;reply='joy|好呀。'
async function localRequest(method,token,body=good){
 let response
 const host='127.0.0.1:4719'
 const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method,url:path,
  headers:{host,origin:'http://'+host,'content-type':'application/json','x-afterglow-code':token,[identity]:env.AFTERGLOW_OWNER_ID}})
 await handle(req,{writeHead(s){response={status:s}},end(body){response.body=JSON.parse(body)}})
 return response
}
assert.equal((await localRequest('GET','')).body.access,'local')
assert.equal((await localRequest('POST','')).status,403)
assert.equal((await localRequest('POST',code)).body.line,'好呀。')
console.log('PASS loopback private access · session code required even with a forged identity, provider exchange mocked')

// A player-configured Node process never substitutes PPAPI credentials, never
// gets the provider destination from a web request, and ignores forged identity.
const remote={...env,AFTERGLOW_PLAYER_BASE:'https://llm.example/route/v1/',AFTERGLOW_PLAYER_MODEL:'alpha/test',AFTERGLOW_PLAYER_KEY:'player-only'}
for(const base of ['http://remote.example/v1','file:///local','http://127.0.0.1.example/v1',
 'https://user:pw@llm.example/v1','https://llm.example/v1?k=1','https://llm.example/v1#fragment','https://llm.example/v1?']){
 await assert.rejects(options(true,{...remote,AFTERGLOW_PLAYER_BASE:base}))
}
await assert.rejects(options(true,{...remote,AFTERGLOW_PLAYER_KEY:''}))
const promptCalls=[]
const sample=[remote.AFTERGLOW_PLAYER_BASE,remote.AFTERGLOW_PLAYER_MODEL,remote.AFTERGLOW_PLAYER_KEY]
const interactive=await options(true,env,async (label,hidden=false)=>{
 promptCalls.push(hidden)
 return sample.shift()
})
assert.deepEqual(promptCalls,[false,false,true])
assert.deepEqual(interactive,await options(true,remote))
for(const [base,key,out] of [
 [remote.AFTERGLOW_PLAYER_BASE,'player-only','https://llm.example/route/v1/chat/completions'],
 ['http://localhost:1234/v1/chat/completions/','','http://localhost:1234/v1/chat/completions'],
 ['http://[::1]:11434/v1','','http://[::1]:11434/v1/chat/completions'],
 ['https://api.example','another-key','https://api.example/chat/completions']]){
 const old=code
 boot(await options(true,{...remote,AFTERGLOW_PLAYER_BASE:base,AFTERGLOW_PLAYER_KEY:key}))
 const expected={access:'local',provider:new URL(base).hostname,model:remote.AFTERGLOW_PLAYER_MODEL}
 assert.deepEqual((await localRequest('GET','')).body,expected)
 assert.equal((await localRequest('POST',old)).status,403)
 let count=0
 globalThis.fetch=async (url,init)=>{
  ++count
  assert.equal(url,out)
  assert.equal(init.headers.Authorization,key?'Bearer '+key:undefined)
  assert.equal(init.redirect,'error')
  assert.equal(JSON.parse(init.body).model,expected.model)
  assert(!init.body.includes(env.PPAPI_API_KEY))
  return Response.json({choices:[{message:{content:'wink|Hello!'}}]})
 }
 const data={...good,model:'hijack',endpoint:'https://elsewhere.invalid',key:'ignored'}
 assert.equal((await localRequest('POST',code,data)).body.line,'Hello!')
 assert.equal(count,1)
 globalThis.fetch=async()=>{count++;throw Error('mock failure')}
 assert.equal((await localRequest('POST',code)).status,502)
 assert.equal(count,2)
}
console.log('PASS player CLI · hidden key, provider lockdown, loopback models, no owner fallback')

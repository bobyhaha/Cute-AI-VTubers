// Built into the server module only, with the same script and cue registry as the game.
const endpoint='https://app.ppapi.ai/v1/chat/completions'
const models=['gpt-5.4-mini','claude-sonnet-4.6','gemini-3.8-flash']
async function readSmall(req){
 if(Number(req.headers.get('content-length'))>16384||!req.body)throw Error()
 const stream=req.body.getReader(),buf=new Uint8Array(16384)
 let pos=0
 try{while(true){
  const {done,value}=await stream.read()
  if(done)break
  if(pos+value.length>buf.length){await stream.cancel();throw Error()}
  buf.set(value,pos);pos+=value.length
 }}finally{stream.releaseLock()}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,pos)))
}
let busy=false
async function talkRequest(request,env,localCode=null,player=null){
 const url=new URL(request.url)
 if(url.pathname!=='/vtubers/api/talk'||(localCode===null&&url.origin!=='https://cookharder.com'))return null
 const reply=(status,obj={})=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"}})
 const headers=request.headers
 const uid=headers.get('oai-authenticated-user-id')
 // Only the managed Sites ingress is trusted to supply identity. Local mode
 // instead requires a random capability, generated when the owner starts Node.
 const local=typeof localCode==='string'&&localCode.length>=32
 const configured=player ? local&&!!player.model&&!!player.endpoint :
  !!env?.PPAPI_API_KEY?.trim() && (localCode===null ? !!env.AFTERGLOW_OWNER_ID?.trim() : local)
 const access=!configured?'off':localCode!==null?'local':!uid?'signin':uid===env.AFTERGLOW_OWNER_ID?'ready':'denied'
 if(request.method==='GET')return reply(200,player&&access==='local'?{access,provider:player.provider,model:player.model}:{access})
 if(request.method!=='POST')return reply(405)
 if(headers.get('origin')!==url.origin || !/^application\/json(?:\s*;|$)/i.test(headers.get('content-type')||'')||
    (access!=='ready' && !(access==='local' && headers.get('x-afterglow-code')===localCode)))return reply(403)
 let body
 try{
  const data=await readSmall(request),actor=data.p?.[0]
  if(!Number.isInteger(actor)||!cast[actor])return reply(400)
  const model=player?player.model:env['AFTERGLOW_'+cast[actor].toUpperCase()+'_MODEL']||models[actor]
  body=compose(data,model)
 }catch{}
 if(!body)return reply(400)
 if(busy)return reply(429)
 busy=true
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),25000)
 try{
  const token=player?player.key:env.PPAPI_API_KEY.trim()
  const r=await fetch(player?player.endpoint:endpoint,{method:'POST',redirect:'error',signal:ctl.signal,
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})
  if(!r.ok){await r.body?.cancel();return reply(r.status===429?429:r.status===402?402:502)}
  const packet=await r.json(),result=unpack(packet.choices?.[0]?.message?.content)
  if(!result)return reply(502)
  const tokens=packet.usage?.total_tokens
  return reply(200,{...result,...(Number.isSafeInteger(tokens)&&tokens>=0?{tokens}:{})})
 }catch{return reply(502)}finally{clearTimeout(timer);busy=false}
}

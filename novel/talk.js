// Built into the server module only, with the same script and cue registry as the game.
const endpoint='https://app.ppapi.ai/v1/chat/completions'
const models=['gpt-5.4-mini','claude-sonnet-4.6','gemini-3.8-flash']
const clean=(x,n)=>typeof x==='string' && x.length<=n && x.trim() && !/[\u0000-\u0008\u000b-\u001f]/.test(x)
function compose(data,env){
 const {p,i,text,history=[]}=data
 if(!Array.isArray(p)||!p.length||p.length>5||p.some((v,j)=>!Number.isInteger(v)||v<0||v>(j?1:2))||
    !Number.isInteger(i)||i<0||!clean(text,400)||!Array.isArray(history)||history.length>3)return
 const beats=script(p), beat=beats[i]
 if(!beat||beat.person!==p[0])return
 const past=beats.slice(0,i+1)
 let index=0
 const seen=past.map(b=>({speaker:b.who||'Narration',line:b.txt,
  ...(b.opts&&b!==beat?{chosen:b.opts[p[index++]]}:{})}))
 if(p.length!==index)return // no information from an unplayed decision
 const actor=beat.person
 const setting={chapter:beat.ch,location:places[beat.loc],route:index<4?'undecided':p[3]?'romance':'friendship',recent:seen.slice(-6)}
 const messages=[{role:'system',content:rolePrompt(actor)+'\n本幕进度 '+JSON.stringify(setting)}]
 for(const h of history){
  if(!Array.isArray(h)||h.length!==2||!clean(h[0],400)||!clean(h[1],420))return
  messages.push({role:'user',content:h[0]},{role:'assistant',content:h[1]})
 }
 messages.push({role:'user',content:text.trim()})
 return {model:env['AFTERGLOW_'+cast[actor].toUpperCase()+'_MODEL']||models[actor],messages,max_tokens:384,stream:false}
}
function unpack(s){
 if(typeof s!=='string'||s.length>500)return
 const match=s.trim().match(/^([a-z]+)\s*[|｜]\s*([^\r\n|｜]+)$/)
 if(!match || !Object.hasOwn(direction,match[1]) || !clean(match[2],380))return
 return {cue:match[1],line:match[2].trim()}
}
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
async function talkRequest(request,env,localCode=null){
 const url=new URL(request.url)
 if(url.pathname!=='/vtubers/api/talk'||(localCode===null&&url.origin!=='https://cookharder.com'))return null
 const reply=(status,obj={})=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"}})
 const headers=request.headers
 const uid=headers.get('oai-authenticated-user-id')
 // Only the managed Sites ingress is trusted to supply identity. Local mode
 // instead requires a random capability, generated when the owner starts Node.
 const configured=!!env?.PPAPI_API_KEY?.trim() && (localCode===null ? !!env.AFTERGLOW_OWNER_ID?.trim() : typeof localCode==='string'&&localCode.length>=32)
 const access=!configured?'off':localCode!==null?'local':!uid?'signin':uid===env.AFTERGLOW_OWNER_ID?'ready':'denied'
 if(request.method==='GET')return reply(200,{access})
 if(request.method!=='POST')return reply(405)
 if(headers.get('origin')!==url.origin || !/^application\/json(?:\s*;|$)/i.test(headers.get('content-type')||'')||
    (access!=='ready' && !(access==='local' && headers.get('x-afterglow-code')===localCode)))return reply(403)
 let body
 try{body=compose(await readSmall(request),env)}catch{}
 if(!body)return reply(400)
 if(busy)return reply(429)
 busy=true
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),25000)
 try{
  const r=await fetch(endpoint,{method:'POST',redirect:'error',signal:ctl.signal,
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.PPAPI_API_KEY.trim()},body:JSON.stringify(body)})
  if(!r.ok){await r.body?.cancel();return reply(r.status===429?429:r.status===402?402:502)}
  const packet=await r.json(),result=unpack(packet.choices?.[0]?.message?.content)
  if(!result)return reply(502)
  const tokens=packet.usage?.total_tokens
  return reply(200,{...result,...(Number.isSafeInteger(tokens)&&tokens>=0?{tokens}:{})})
 }catch{return reply(502)}finally{clearTimeout(timer);busy=false}
}

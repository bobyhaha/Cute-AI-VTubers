'use strict'
// The provider, model and credentials are set once by the person running Node.
// The browser can send story data and a session code, never change this route.
const {stdin,stdout}=process
async function prompt(label,hidden=false){
 if(!stdin.isTTY||!stdout.isTTY)throw Error('Set the connection variables or run this command in an interactive terminal.')
 const sink=new (require('node:stream').Writable)({write(chunk,encoding,done){done()}})
 const rl=require('node:readline').createInterface({input:stdin,output:hidden?sink:stdout,terminal:true,historySize:0})
 rl.once('SIGINT',()=>rl.close())
 if(hidden)stdout.write(label)
 try{
  const answer=await new Promise(resolve=>{
   rl.once('close',()=>resolve(null))
   rl.question(hidden?'':label,resolve)
  })
  if(answer===null)throw Error('Cancelled.')
  return answer
 }finally{rl.close();if(hidden)stdout.write('\n')}
}
function route(base){
 let url
 try{url=new URL(base)}catch{}
 if(!url||!/^https?:\/\/[^/]/i.test(base)||/[?#\\\s]/.test(base)||base.split('/')[2].includes('@')||url.username||url.password){
  throw Error('Use an API base URL without embedded credentials, query or fragment.')
 }
 const loopback=['127.0.0.1','localhost','[::1]'].includes(url.hostname)
 if(url.protocol!=='https:'&&!loopback)throw Error('Use HTTPS for remote providers. HTTP is available only on loopback.')
 url.pathname=url.pathname.replace(/\/+$/,'')
 if(!url.pathname.endsWith('/chat/completions'))url.pathname=url.pathname.replace(/\/+$/,'')+'/chat/completions'
 return {endpoint:url.href,provider:url.hostname,loopback}
}
async function options(connect,env,ask=prompt){
 if(!connect){
  const key=(env.PPAPI_API_KEY||await ask('PPAPI key for this session (hidden)  ',true)).trim()
  if(!key)throw Error('No PPAPI key supplied. Run npm start for free story mode.')
  return {owner:{PPAPI_API_KEY:key,AFTERGLOW_GPT_MODEL:env.AFTERGLOW_GPT_MODEL,
   AFTERGLOW_GEMINI_MODEL:env.AFTERGLOW_GEMINI_MODEL,AFTERGLOW_CLAUDE_MODEL:env.AFTERGLOW_CLAUDE_MODEL}}
 }
 const base=(env.AFTERGLOW_PLAYER_BASE||await ask('OpenAI-compatible API base (e.g. https://app.ppapi.ai/v1)  ')).trim()
 const {endpoint,provider,loopback}=route(base)
 const model=(env.AFTERGLOW_PLAYER_MODEL||await ask('Model ID  ')).trim()
 if(!model||model.length>160||/[\s\x00-\x1f\x7f]/.test(model))throw Error('Enter a valid model ID.')
 const key=(env.AFTERGLOW_PLAYER_KEY??(loopback&&!stdin.isTTY?'':await ask(
  'API key for '+provider+' (hidden'+(loopback?', leave blank for no authentication':'')+')  ',true))).trim()
 if((!loopback&&!key)||/[^!-~]/.test(key))throw Error('Supply a valid player API key. Only a loopback model can omit it.')
 return {player:{endpoint,provider,model,key}}
}
module.exports=options
if(require.main===module){
 options(process.argv.includes('--connect'),process.env).then(config=>require('./serve.cjs')(config))
  .catch(err=>{console.error(err.message);process.exitCode=1})
}

// Player credentials stay in this closure, separate from the save and owner session.
const chatURL='/vtubers/api/talk',config=el('connection')
const presets={
 ppapi:{base:'https://app.ppapi.ai/v1',model:'gpt-5.4-mini'},
 openrouter:{base:'https://openrouter.ai/api/v1',model:'openai/gpt-4o-mini'},
 custom:{base:'',model:''}
}
let service=null,connection=null,explicitChoice=false,startAfterSetup=false
let chatting=false,exchange=[],spokenCue='',privateCode='',pending=null
const isBrowser=()=>connection?.kind==='player'
function safeTarget(raw){
 if(!/^https:\/\//i.test(raw)||/[\s?#\\@]/.test(raw))return
 let u
 try{u=new URL(raw)}catch{return}
 const host=u.hostname.toLowerCase().replace(/\.$/,'')
 if(u.username||u.password||u.port==='0'||!host||u.origin===location.origin||
    host===location.hostname||host==='cookharder.com'||host.endsWith('.cookharder.com')||
    host==='localhost'||!host.includes('.')||/^[\d.]+$/.test(host)||host.endsWith('.local'))return
 const path=u.pathname.replace(/\/+$/,'')
 u.pathname=path.endsWith('/chat/completions')?path:path+'/chat/completions'
 return u
}
function refreshTarget(){
 el('token').value=''
 const target=safeTarget(el('base').value.trim())
 el('token').disabled=!target
 set('recipient',target?'Key and dialogue go directly to '+target.host+'.':'Enter the HTTPS base URL of a provider you trust.')
}
function setProvider(){
 const name=el('provider').value
 const preset=presets[name]||presets.custom
 el('base').value=preset.base;el('base').readOnly=name!=='custom'
 el('model').value=preset.model
 set('connectionError','');refreshTarget()
}
function showService(){
 el('useServer').hidden=!service
 if(service)set('useServer',service.signin?'Owner sign-in':'Use '+service.label)
}
function updateLabel(){
 set('connections',connection?'AI settings':'Connect AI')
 set('activeAPI',connection?'Selected · '+connection.label:'Optional · story mode needs no connection')
 el('disconnect').hidden=!connection
 showService()
}
function setup(start){
 if(pending)return
 startAfterSetup=start
 if(auto){auto=false;sync()}
 const cfg=isBrowser()?connection:null
 el('provider').value=cfg?.preset||'ppapi';setProvider()
 if(cfg){el('base').value=cfg.base;el('model').value=cfg.model;refreshTarget()}
 updateLabel();config.showModal();config.scrollTop=0
}
function clearForm(){el('token').value='';el('base').value='';el('model').value='';set('connectionError','')}
function dismiss(){clearForm();config.close()}
function selectConnection(next){
 const resume=next&&(startAfterSetup||chatting)
 if(chatting)restoreStory()
 privateCode='';connection=next;explicitChoice=true
 dismiss();updateLabel();showTalk()
 if(resume)enterChat()
 else toast(next?'Connection selected. Charges can start on Send.':'Disconnected')
}
on('connections',()=>setup(false));on('change',()=>setup(true))
on('disconnect',()=>selectConnection(null))
on('cancelAPI',dismiss)
config.oncancel=clearForm
el('provider').onchange=setProvider
el('base').oninput=refreshTarget
el('settings').onsubmit=e=>{
 e.preventDefault()
 const preset=el('provider').value,model=el('model').value.trim()
 const base=el('base').value.trim(),target=safeTarget(base),secret=el('token').value.trim()
 if(!target||el('token').disabled||!Object.hasOwn(presets,preset)||(preset!=='custom'&&base!==presets[preset].base))return set('connectionError','Use a trusted HTTPS base URL without credentials, query or fragment.')
 if(!model||model.length>160||/\s/.test(model))return set('connectionError','Enter the model ID shown by your provider.')
 if(!/^[!-~]{1,1024}$/.test(secret))return set('connectionError','Enter a temporary key for '+target.host+'.')
 selectConnection({kind:'player',preset,base,model,secret,url:target.href,label:target.host+' · '+model})
}
on('useServer',()=>{
 if(!service)return
 if(service.signin){dismiss();location.assign('/signin-with-chatgpt?return_to=%2Fvtubers%2Fafterglow');return}
 selectConnection(service)
})
window.addEventListener?.('pagehide',()=>{
 if(chatting)restoreStory()
 if(config.open)dismiss()
 clearForm();connection=null;privateCode='';explicitChoice=true;updateLabel()
})
if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
 fetch(chatURL,{credentials:'same-origin',cache:'no-store',redirect:'error'}).then(r=>r.ok?r.json():null).then(info=>{
  if(!['local','ready','signin'].includes(info?.access))return
  service={kind:info.access,signin:info.access==='signin',
   label:info.access==='local'&&info.provider?'Terminal · '+info.provider+' · '+info.model:'Owner PPAPI'}
  if(!explicitChoice&&!config.open&&!service.signin)connection=service
  updateLabel();showTalk()
 }).catch(()=>{})
}
async function sendToPlayer(cfg,data,signal){
 const payload=compose(data,cfg.model)
 if(!payload)throw Error()
 const res=await fetch(cfg.url,{method:'POST',mode:'cors',signal,credentials:'omit',redirect:'error',
  referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.secret},
  body:JSON.stringify(payload)})
 if(!res.ok)throw Object.assign(new Error(),{status:res.status})
 const packet=await res.json()
 const answer=unpack(packet?.choices?.[0]?.message?.content)
 if(!answer)throw Object.assign(new Error(),{status:422})
 const tokens=packet?.usage?.total_tokens
 return {...answer,tokens:Number.isSafeInteger(tokens)&&tokens>0?tokens:0}
}

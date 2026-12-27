// Inside the story controller. A private aside is temporary and cannot advance a saved route.
const chatURL='/vtubers/api/talk'
let access='off',chatting=false,exchange=[],spokenCue='',privateCode='',pending=null
if(typeof location!=='undefined' && /^https?:$/.test(location.protocol)){
 fetch(chatURL,{credentials:'same-origin',cache:'no-store',redirect:'error'}).then(r=>r.ok?r.json():null).then(info=>{
  if(['local','ready','signin'].includes(info?.access))access=info.access
  showTalk()
 }).catch(()=>{})
}
function showTalk(){
 el('talk').hidden=access==='off'||!s||!(s.person>=0)
 if(!el('talk').hidden)set('talk',access==='signin'?'Owner sign-in':'Talk to '+cast[s.person])
}
function restoreStory(){
 chatting=false;exchange=[];spokenCue=''
 pending?.abort();pending=null
 el('aside').hidden=true;el('story').hidden=false
 el('message').value='';el('pass').value=''
 set('reply','');set('echo','');set('status','');start=time
 el('talk').focus?.()
}
function note(t=''){
 set('status',t||'Private · Send uses PPAPI credits. This scene and up to 3 recent exchanges go to the model. Closing clears this chat.')
}
on('talk',()=>{
 if(!s||s.person<0||access==='off')return
 if(access==='signin'){
  location.assign('/signin-with-chatgpt?return_to=%2Fvtubers%2Fafterglow');return
 }
 auto=false;sync();chatting=true;spokenCue='curious';start=time
 el('story').hidden=true;el('aside').hidden=false
 set('companion',cast[s.person]);set('echo',places[s.loc]+' · '+s.ch)
 set('reply',s.who===cast[s.person]?s.txt:'What would you like to say to '+cast[s.person]+'?')
 el('pass').hidden=access!=='local'||!!privateCode
 el('send').disabled=false;note()
 el(el('pass').hidden?'message':'pass').focus()
})
on('return',restoreStory)
el('compose').onsubmit=async ev=>{
 ev.preventDefault()
 if(!chatting||pending)return
 const text=el('message').value.trim()
 if(!text)return
 if(access==='local'&&!privateCode){
  privateCode=el('pass').value.trim()
  if(!/^[0-9a-f]{32}$/.test(privateCode)){privateCode='';note('Paste the 32-character session code printed in your terminal. Never enter a PPAPI key here.');return}
  el('pass').value='';el('pass').hidden=true
 }
 const ctl=pending=new AbortController()
 const deadline=setTimeout(()=>ctl.abort(),30000)
 el('send').disabled=true;spokenCue='curious';start=time
 set('echo','You · '+text);set('reply','…');note(cast[s.person]+' is thinking…')
 try{
  const decisions=page.slice(0,pos).filter(b=>b.opts).length
  const res=await fetch(chatURL,{method:'POST',signal:ctl.signal,credentials:'same-origin',redirect:'error',
   headers:{'Content-Type':'application/json',...(privateCode?{'X-Afterglow-Code':privateCode}:{})},
   body:JSON.stringify({text,p:path.slice(0,decisions),i:pos,history:exchange})})
  if(pending!==ctl)return
  if(!res.ok){
   if(res.status===403&&access==='local'){privateCode='';el('pass').hidden=false}
   throw Object.assign(new Error(),{status:res.status})
  }
  const reply=await res.json()
  if(pending!==ctl)return
  if(!Object.hasOwn(direction,reply.cue)||typeof reply.line!=='string')throw Error()
  spokenCue=reply.cue;start=time
  set('reply',reply.line);exchange.push([text,reply.cue+'|'+reply.line]);exchange=exchange.slice(-3)
  if(el('message').value.trim()===text)el('message').value=''
  note('Private · '+(reply.tokens?reply.tokens+' tokens this turn · ':'')+'Send uses PPAPI credits. Back to story clears chat.')
  el('message').focus()
 }catch(error){
  if(pending!==ctl)return
  spokenCue='';set('reply','')
  note(({403:access==='local'?'Check the session code in your terminal.':'Only the signed-in owner can use chat.',402:'Check your PPAPI balance.',429:'Please wait a moment before sending again.'})[error.status]||'No reply arrived. Nothing was resent. You can go back to the story at any time.')
 }finally{
  clearTimeout(deadline)
  if(pending===ctl){pending=null;el('send').disabled=false}
 }
}

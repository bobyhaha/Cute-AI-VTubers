function showTalk(){
 el('talk').hidden=!s||!(s.person>=0)
 if(!el('talk').hidden)set('talk','Talk to '+cast[s.person])
}
function restoreStory(){
 chatting=false;exchange=[];spokenCue=''
 pending?.abort();pending=null
 el('change').disabled=false;el('aside').hidden=true;el('story').hidden=false
 el('message').value='';el('pass').value=''
 set('reply','');set('echo','');set('status','');start=time
 el('talk').focus?.()
}
function note(t=''){
 set('status',t||'Send shares this scene and up to 3 recent exchanges with the selected provider. Charges may apply. Closing clears chat.')
}
on('talk',()=>{
 if(!s||s.person<0)return
 if(!connection)return setup(true)
 enterChat()
})
function enterChat(){
 set('payer',connection.label)
 auto=false;sync();chatting=true;spokenCue='curious';start=time
 el('story').hidden=true;el('aside').hidden=false
 set('companion',cast[s.person]);set('echo',places[s.loc]+' · '+s.ch)
 set('reply',s.who===cast[s.person]?s.txt:'What would you like to say to '+cast[s.person]+'?')
 el('pass').hidden=connection.kind!=='local'||!!privateCode
 el('send').disabled=false;note()
 el(el('pass').hidden?'message':'pass').focus()
}
on('return',restoreStory)
el('compose').onsubmit=async ev=>{
 ev.preventDefault()
 if(!chatting||!connection||pending)return
 const text=el('message').value.trim()
 if(!text)return
 if(connection.kind==='local'&&!privateCode){
  privateCode=el('pass').value.trim()
  if(!/^[0-9a-f]{32}$/.test(privateCode)){privateCode='';note('Paste the 32-character session code printed in your terminal. Never enter a PPAPI key here.');return}
  el('pass').value='';el('pass').hidden=true
 }
 const ctl=pending=new AbortController()
 const deadline=setTimeout(()=>ctl.abort(),30000)
 el('change').disabled=true;el('send').disabled=true;spokenCue='curious';start=time
 set('echo','You · '+text);set('reply','…');note(cast[s.person]+' is thinking…')
 try{
  const decisions=page.slice(0,pos).filter(b=>b.opts).length
  const data={text,p:path.slice(0,decisions),i:pos,history:exchange}
  let reply
  if(isBrowser()){
   reply=await sendToPlayer(connection,data,ctl.signal)
  }else{
   const res=await fetch(chatURL,{method:'POST',signal:ctl.signal,credentials:'same-origin',redirect:'error',
    headers:{'Content-Type':'application/json',...(privateCode?{'X-Afterglow-Code':privateCode}:{})},
    body:JSON.stringify(data)})
   if(pending!==ctl)return
   if(!res.ok){
    if(res.status===403&&connection.kind==='local'){privateCode='';el('pass').hidden=false}
    throw Object.assign(new Error(),{status:res.status})
   }
   reply=await res.json()
  }
  if(pending!==ctl)return
  if(!Object.hasOwn(direction,reply.cue)||typeof reply.line!=='string')throw Error()
  spokenCue=reply.cue;start=time
  set('reply',reply.line);exchange.push([text,reply.cue+'|'+reply.line]);exchange=exchange.slice(-3)
  if(el('message').value.trim()===text)el('message').value=''
  note((reply.tokens?reply.tokens+' tokens this turn · ':'')+'Back to story clears chat. Your provider may charge for each Send.')
  el('message').focus()
 }catch(error){
  if(pending!==ctl)return
  spokenCue='';set('reply','')
  if(isBrowser()){
   note(({400:'Check your model and request settings.',401:'Your provider rejected this key.',403:'Your provider denied access.',404:'Check the API base URL and model ID.',402:'Check your provider balance.',422:'The model did not return a usable expression and line.',429:'Please wait before sending again.'})[error.status]||'No reply. Check the connection or try the terminal launcher if your provider blocks browser requests. Nothing was resent.')
  }else note(({403:connection.kind==='local'?'Check the session code in your terminal.':'Only the signed-in owner can use chat.',402:'Check your provider balance.',429:'Please wait a moment before sending again.'})[error.status]||'No reply arrived. Nothing was resent. You can go back to the story at any time.')
 }finally{
  clearTimeout(deadline)
  if(pending===ctl){pending=null;el('send').disabled=false;el('change').disabled=false}
 }
}

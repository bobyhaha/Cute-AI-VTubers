// Shared story context and expression parser. The server independently reconstructs the current beat.
const clean=(x,n)=>typeof x==='string' && x.length<=n && x.trim() && !/[\u0000-\u0008\u000b-\u001f]/.test(x)
function compose(data,model){
 if(typeof model!=='string'||!model.trim()||model.length>160||/\s/.test(model))return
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
 return {model,messages,max_tokens:384,stream:false}
}
function unpack(s){
 if(typeof s!=='string'||s.length>500)return
 const match=s.trim().match(/^([a-z]+)\s*[|｜]\s*([^\r\n|｜]+)$/)
 if(!match || !Object.hasOwn(direction,match[1]) || !clean(match[2],380))return
 return {cue:match[1],line:match[2].trim()}
}

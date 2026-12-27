;(()=>{
'use strict'
const el=id=>document.getElementById(id),on=(id,fn)=>el(id).onclick=fn,set=(id,s)=>el(id).textContent=s
const cv=el('stage'),ctx=cv.getContext('2d'),dialog=el('modal'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let mem={},imgs=[],rigs=[],actors=[],page=[],s=null,path=[],pos=0,auto=false,inst=reduce,show=0,time=0,start=0,origin=0,fade=0,last=0,tray=false,msg
const key='afterglow-summer-2'
try{mem=JSON.parse(localStorage.getItem(key))||{}}catch{}
const write=()=>{try{localStorage.setItem(key,JSON.stringify(mem));return true}catch{return false}}
const snap=()=>({p:[...path],i:pos})
function toast(t){set('flash',t);el('flash').hidden=false;clearTimeout(msg);msg=setTimeout(()=>el('flash').hidden=true,2000)}
function pop(title,lines,buttons=[]){
 set('heading',title);set('pages','');set('actions','')
 for(const [h,t] of lines){const p=document.createElement('p'),b=document.createElement('b');b.textContent=h;p.append(b,' '+t);el('pages').append(p)}
 for(const [name,action] of [...buttons,['Close',()=>{}]]){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{dialog.close();action()};el('actions').append(b)}
 dialog.showModal();dialog.scrollTop=0
}
function chapterList(){
 const jumps=Object.entries(mem.chapters||{}).map(([label,bookmark])=>{
  const who=bookmark.p.length?cast[bookmark.p[0]]+'   ·   ':''
  return [who+label,()=>restore(bookmark)]
 })
 pop('Scene replay',[['Visited scenes',jumps.length+' / 68. Revisit the beginning of a scene to try a different answer.']],jumps)
}
function shelf(){
 const lines=endings.map((title,n)=>[cast[Math.floor(n/2)],(n%2?'♡  ':'✦  ')+(mem['end'+n]?title:'· · ·')])
 lines.push(['Controls','Tap to finish a line or advance. Enter or Space reads on. Use 1–3 to choose, ← to rewind, H to hide, and S to save. Continue opens your last autosave.'],['Cast','GPT, Claude and Gemini · adult fan designs. Character references by ZipZipPipe and 上善无形.'])
 pop('Memories',lines,[['Scene replay',chapterList],...(mem.book?[['Load bookmark',()=>restore(mem.book)]]:[])])
}

/* @CHAT@ */
let booth=false,closeup=false
for(const [id,labels] of [['actor',cast],['pose',Object.values(direction).map(x=>x[0])],['scene',places]]){
 labels.forEach((txt,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=txt;el(id).append(opt)})
 el(id).value='0'
 el(id).onchange=()=>{start=time;if(id!=='pose'){origin=time;fade=reduce?0:1}}
}
on('camera',()=>{
 booth=true;start=origin=time;fade=0
 el('booth').hidden=false;el('cover').hidden=true
})
on('zoom',()=>{closeup=!closeup;set('zoom',closeup?'Medium shot':'Close-up')})
on('replay',()=>{start=time})
on('photo',()=>{
 const a=document.createElement('a')
 a.download=cast[+el('actor').value]+'-'+Object.keys(direction)[+el('pose').value]+'-'+places[+el('scene').value]+'.png'
 a.href=cv.toDataURL('image/png');a.click()
})
on('leave',title)
function title(){
 booth=false;el('booth').hidden=true
 origin=time;s=null;auto=false;tray=false;el('story').className='';el('story').hidden=true;el('cover').hidden=false
 el('resume').hidden=!mem.last;set('shelf','✧   Memories   '+endings.filter((_,n)=>mem['end'+n]).length+' / 6')
}
function restore(book){
 path=[...book.p];page=script(path);pos=book.i;auto=false;paint()
}
function finish(){show=s.txt.length;set('text',s.txt)}
function paint(){
 const prev=s;s=page[pos];start=time;show=0
 showTalk()
 if(prev?.loc!==s.loc||prev?.person!==s.person){origin=time;fade=reduce?0:1}
 el('cover').hidden=true;el('story').hidden=false;set('tag',s.ch);set('place',places[s.loc]);set('name',s.who||'✧')
 set('text','');set('options','');el('next').hidden=!!s.opts;el('back').disabled=!pos
 el('load').disabled=!mem.book
 if(s.opts||s.ending!=null){auto=false;finish()}
 if(inst)finish()
 if(s.opts)s.opts.forEach((txt,i)=>{
  const b=document.createElement('button'),n=document.createElement('b');n.textContent='0'+(i+1);b.append(n,txt);b.onclick=()=>choose(i);el('options').append(b)
 })
 if(s.ending!=null){
  mem['end'+s.ending]=true;set('name',(s.ending%2?'♡  Romance':'✦  Friendship')+'  ·  '+cast[s.person])
  set('next','Memories  ✧')
 }else set('next','Next  ✦')
 if(pos===0||page[pos-1].ch!==s.ch){
  mem.chapters??={}
  const decisions=page.slice(0,pos).filter(x=>x.opts).length
  mem.chapters[s.ch]={p:path.slice(0,decisions),i:pos}
 }
 sync();mem.last=snap();write()
}
function sync(){set('speed',inst?'Typewriter':'Instant');set('auto',auto?'Stop':'Auto')}
function choose(n){
 if(!s?.opts?.[n])return
 path=path.slice(0,page.slice(0,pos).filter(x=>x.opts).length);path.push(n)
 page=script(path);pos++;paint()
}
function advance(){
 if(!s)return
 if(tray)return hide()
 if(show<s.txt.length){finish();return}
 if(s.opts)return
 if(s.ending!=null){title();shelf();return}
 pos++;paint()
}
function back(){if(!pos)return;auto=false;pos--;paint()}
function hide(){tray=!tray;auto=false;sync();el('story').classList.toggle('clean',tray)}
function bookmark(){mem.book=snap();el('load').disabled=false;toast(write()?'Bookmark saved':'Saved for this session')}
on('begin',()=>restore({p:[],i:0}));on('resume',()=>restore(mem.last));on('shelf',shelf)
on('save',bookmark);on('load',()=>{if(mem.book)restore(mem.book)});on('home',title)
on('back',back);on('words',advance);on('next',advance);on('hide',hide)
on('story',e=>{if(e.target===el('story'))advance()})
on('speed',()=>{inst=!inst;if(inst)finish();sync()})
on('auto',()=>{auto=!auto;sync()})
on('log',()=>{
 const rows=page.slice(0,pos+1).map((x,i)=>[x.who||'✧',x.txt+(x.opts&&i<pos?' — '+x.opts[path[page.slice(0,i).filter(z=>z.opts).length]]:'')])
 pop('Story so far',rows);dialog.scrollTop=dialog.scrollHeight
})
document.addEventListener('keydown',e=>{
 if(config.open)return
 if(chatting){if(e.key==='Escape'&&!e.isComposing)restoreStory();return}
 if(dialog.open||e.metaKey||e.altKey||e.ctrlKey||e.repeat||!rigs.length)return
 const k=e.key.toLowerCase()
 if(['enter',' '].includes(k)&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 if(booth){if(k==='escape')title();return}
 if(!s){if(k==='enter')el('begin').click();return}
 if(['enter',' ','arrowright','arrowleft','h','s','1','2','3','escape'].includes(k))e.preventDefault()
 if(tray){hide();return}
 if(k==='arrowleft')back()
 else if(k==='s')bookmark()
 else if(k==='h')hide()
 else if(k==='escape')title()
 else if(['enter',' ','arrowright'].includes(k))advance()
 else if(/^[123]$/.test(k))choose(+k-1)
})
function background(loc,w,h){
 const sheet=loc<8&&imgs[7+(loc>>2)]
 const bg=sheet||imgs[loc===9?10:loc===10||loc===7?9:6]
 const x=sheet?(loc%2)*bg.width/2+2:0,y=sheet?((loc>>1)%2)*bg.height/2+2:0
 const sw=sheet?bg.width/2-4:bg.width,sh=sheet?bg.height/2-4:bg.height
 const zoom=Math.max(w/sw,h/sh)*(1+(reduce?0:.026*Math.min((time-origin)/6,1)))
 ctx.drawImage(bg,x,y,sw,sh,(w-sw*zoom)/2,(h-sh*zoom)/2,sw*zoom,sh*zoom)
 ctx.fillStyle=s?'#21173623':'#21123433';ctx.fillRect(0,0,w,h)
 for(let j=0;j<38;j++){
  const t=reduce?0:time
  const u=(j*.381+.004*t)%1,v=(j*.269+12-.013*t%1)%1
  Rig.star(ctx,u*w,v*h,1+h*.007*Math.abs(Math.sin(j+t)),'#fff5c49e')
 }
}
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<(reduce?66:30))return
 const dt=Math.min(.1,(now-last)*.001);last=now;time+=dt
 let age=time-start
 if(s&&!chatting&&!dialog.open){
  if(show<s.txt.length){show=Math.max(show,Math.min(s.txt.length,Math.floor(age*42)));set('text',s.txt.slice(0,show))}
  if(auto&&!s.opts&&s.ending==null&&age>1.3+s.txt.length/19)advance()
 }
 const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2100000/(innerWidth*innerHeight))),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const loc=booth?+el('scene').value:s?s.loc:8,portrait=w<h,group=!booth&&(!s||s.person===-1)
 background(loc,w,h)
 const ids=group?[0,2,1]:[booth?+el('actor').value:s.person]
 for(const i of ids){
  const hero=actors[i],act=chatting?spokenCue:booth?Object.keys(direction)[+el('pose').value]:s&&s.person===i?s.cue:''
  const t=time+i*1.315,beat=booth?age%3.2:age
  const {look,voice,mood,events}=direct(act,beat,t,!reduce&&!booth&&act&&beat<Math.min(5,chatting?(pending?0:el('reply').textContent.length/16):s.txt.length/19))
  const opt={cast:'mio',lead:'mio',slots:[21+i,1],mood,voice,look}
  const steps=Math.ceil(dt*120)
  for(let k=0;k<steps;k++)hero.update(dt/steps,t-dt+(k+1)*dt/steps,0,opt,events)
  const edge=innerHeight<550&&s
  let x=group?(s||portrait?.5:.697)*w+(i-1)*w*(s||portrait?.305:.185):(edge?.19:.5)*w
  let z=group?Math.min(w/(s||portrait?1510:2240),h/(portrait?1280:922))*(i===1?1:.915):Math.min(w/(edge?1320:560),h/(portrait?876:700))
  let y=group?h*((i===1?.07:.137)+(s?.07:portrait?.055:0)):h*(portrait?.16:.085)
  if(booth){
   x=innerHeight<550&&innerWidth>520?.277*w:.5*w
   const cramped=innerHeight<550&&innerWidth>520
   z=Math.min(w/(cramped?1330:closeup?393:674),h/(closeup?486:805))
   y=h*(portrait?.12:.045)
  }
  if(!reduce&&!group&&!booth)z*=1+.024*Math.min(1,(time-origin)/2)
  ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.translate(-522,0);Divas.draw(ctx,rigs[i],finishPose(hero.p,act,beat));ctx.restore()
 }
 if((s||booth)&&fade>0){ctx.fillStyle='rgba(255,228,203,'+fade*.47+')';ctx.fillRect(0,0,w,h);fade=Math.max(0,fade-dt*3.5)}
}
Promise.all(photos.map(src=>src?new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=src}):null)).then(a=>{
 imgs=a;rigs=cast.map((_,i)=>Divas.make(a[i],21+i,a[3],a[4],a[5]));actors=cast.map(()=>Motion.create(0))
 title();el('loader').hidden=true;requestAnimationFrame(frame)
}).catch(()=>set('loader','Art could not be opened. Please reload.'))
})()

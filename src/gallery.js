;(() => {
'use strict'
const $=id=>document.getElementById(id), {min,max,round,PI}=Math
const gallery=$('lineup'), arc=$('lgArc'), live=$('lgLive'), canvas=$('lgCanvas'), grid=$('lgGrid'), guide=$('lgGuide')
// Keep the featured cast together, then include any looks added to the roster.
const featured=[14,0,16,15,24,25,26,17,18,19,20,21,22,23]
const roster=window.NAMES
const rest=[...roster.keys()].filter(id=>id!==1&&!featured.includes(id))
const order=[...featured.filter(id=>roster[id]),...rest,1]
const tints=['90caff','89d3e5','ee8fb7','fbb468','91d5a6','b58bff','efb5aa','9dd8ff','ec986f','ffe0a1','dc6f93','9cdbac','e1a9fc','8ece9f','d1bbff','fdbea2','bf9cff','77bdf9','64c5b3','f19b7e','c1abff','dac6ff','fdb889','c2a2ff','bebcff','99bdf5','e2c588']
const tint=id=>tints[id]||'b4b6f7'
const padded=n=>String(n).padStart(2,'0')
const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)')
const reduce=()=>motionPreference?.matches
const count=order.length
function stars(){
 const sky=$('lgStars'), h=max(450,window.innerHeight), w=gallery.clientWidth||window.innerWidth
 const d=min(1.8,window.devicePixelRatio||1), c=sky.getContext('2d')
 if(sky.width===round(w*d)&&sky.height===round(h*d))return
 sky.width=round(w*d);sky.height=round(h*d);sky.style.height=h+'px';c.scale(d,d)
 let seed=4903791
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 // Fixed star coordinates keep the sky still while you switch performers.
 for(let k=0;k<min(1450,w*h/1950);k++){
   const x=rand()*w,y=rand()*h,a=rand(),r=.28+rand()**4*1.2
   c.fillStyle=a<.52?'#ffdaac':'#c5e4ff';c.globalAlpha=.10+.59*rand()
   c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 const sparkle=(x,y,r)=>{
   c.save();c.translate(x,y);c.fillStyle='#fff2d4';c.shadowColor='#ffdebf';c.shadowBlur=r*1.7
   c.beginPath();c.moveTo(0,-r)
   for(let k=0;k<4;k++){c.quadraticCurveTo(.09*r,-.09*r,r,0);c.rotate(PI/2)}
   c.closePath();c.fill();c.restore()
 }
 c.globalAlpha=.72
 for(let i=0;i<min(18,w/90);i++)sparkle(rand()*w,(.10+.81*rand())*h,2+4*rand())

 // The strings and ribbed paper lanterns are painted only at resize. Keep
 // the center open for names and the lower half free for the cast.
 const halo=(x,y,r,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(.47,'#f48a321e');g.addColorStop(1,'#f48a3200')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const lantern=(x,y,r,lean)=>{
   c.save();c.translate(x,y);c.rotate(lean);c.scale(r,r)
   halo(0,0,3.5,'#ffa74288')
   const paper=c.createRadialGradient(-.1,.18,.04,0,0,1.19)
   paper.addColorStop(0,'#fff6c4');paper.addColorStop(.40,'#ffcd78')
   paper.addColorStop(.76,'#eb7742');paper.addColorStop(1,'#a83826')
   c.beginPath();c.ellipse(0,0,1,1.16,0,0,2*PI)
   c.fillStyle=paper;c.fill()
   c.save();c.clip();c.lineWidth=.045;c.strokeStyle='#9e362750'
   for(let j=-3;j<=3;j++){
     const f=j*.29
     c.beginPath();c.moveTo(-1.1,f-.09);c.quadraticCurveTo(0,f+.12,1.1,f-.09);c.stroke()
   }
   c.restore()
   for(const sign of [-1,1]){
     c.fillStyle='#55273a';c.fillRect(-.47,sign*1.045-.08,.94,.16)
     c.fillStyle='#ffb259';c.fillRect(-.44,sign*1.055-.024,.88,.048)
   }
   c.fillStyle='#da7540';c.fillRect(-.035,1.12,.07,.34)
   c.beginPath();c.arc(0,1.44,.12,0,PI*2);c.fillStyle='#ffd077';c.fill()
   c.beginPath();c.moveTo(0,1.5);c.lineTo(.12,2.02);c.lineTo(-.13,2.02);c.closePath()
   c.fillStyle='#dc683c';c.fill();c.restore()
 }
 const short=h<570,phone=w<680
 const width=phone?w*.196:min(w*.304,510)
 const top=short?61:phone?84:min(114,max(94,.13*h))
 const fall=min(115,h*(short?.09:.14))
 const radius=phone?min(13,w*.024):min(24,max(13,w*.015),h*.028)
 for(const sign of [1,-1]){
   c.save();c.translate(sign===1?0:w,0);c.scale(sign,1)
   c.globalAlpha=.69
   const cord=c.createLinearGradient(0,0,width,0)
   cord.addColorStop(0,'#ffcc88ab');cord.addColorStop(.74,'#ffcc8870');cord.addColorStop(1,'#ffcc8800')
   c.beginPath();c.moveTo(0,top+fall)
   c.quadraticCurveTo(width*.56,top+fall*.68,width,top-8)
   c.strokeStyle=cord;c.lineWidth=1;c.stroke()
   const positions=phone?[.24,.66]:[.12,.34,.55,.73,.87]
   for(const f of positions){
     const x=width*(1.12*f-.12*f*f)
     const y=top+fall*(1-.64*f-.36*f*f)-8*f*f
     const r=radius*(1.10-.7*f),thread=r*(.50+rand()*.66)
     c.globalAlpha=.92-.45*f
     c.beginPath();c.moveTo(x,y);c.lineTo(x,y+thread);c.stroke()
     lantern(x,y+thread+r*1.04,r,(rand()-.5)*.18)
   }
   c.restore()
 }
 c.globalAlpha=.48
 for(let j=0;j<min(69,w/23);j++){
   const x=rand()*w,y=h*(.38+rand()*.41),r=.8+2*rand()
   halo(x,y,6*r,'#ff9b3680')
   c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle='#ffce8a';c.fill()
 }
}
function startGallery(engine, enterStudio, leaveStudio, useStudio, launchRice) {
 const names=roster, sides=[], cards=[], preview={cast:'mio',lead:'mio',slots:[0,1],bg:'clear',mood:'smile',look:null}
 $('lgCount').textContent=String(count)
 $('lgCharacters').textContent=new Set(names.map(n=>n.split(' · ')[0])).size+' characters'
 $('lgLooks').textContent=count+' looks'
 let index=1,face=false,all=false,start=null,moved=false,dirty=true,until=0,time=0,job=0
 const selected=()=>order[index], ordered=n=>order[(n+count)%count]
 const listen=(id,f)=>$(id).addEventListener('click',f)
 const ring=arc.querySelector('.lg-ring')
 const studio=$('app')
 const back=document.createElement('button')
 back.type='button';back.id='groupBack';back.title='Return to gallery';back.setAttribute('aria-label',back.title)
 back.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18M10 5l-7 7 7 7"/></svg><span>Gallery</span>'
 studio.querySelector('.brand').prepend(back)
 function visible(){return !gallery.hidden}
 function updateSize(){
   if(!visible())return
   stars()
   if(all)return
   const {width:w,height:h}=arc.getBoundingClientRect()
   const mobile=w<690,three=w<970
   const size=min(h,w*(mobile?.79:three?.505:.382))
   const near=min(size*(mobile?.63:three?.61:.71),h*.74)
   const far=min(size*.52,h*.55)
   const dx=mobile?min(w*.431,size*.635):three?min(w*.345,size*.77):min(w*.235,size*.713)
   const fx=mobile||three?0:min(w*.414,dx+.59*near)
   const bottom=(h-size)*.5
   const place=(el,x,y,s)=>{
     el.style.left=(w*.5+x-s/2)+'px';el.style.bottom=y+'px'
     el.style.width=el.style.height=s+'px'
   }
   place(live,0,bottom,size)
   const px=max(1,round(min(1420,size*min(2,window.devicePixelRatio||1))))
   if(canvas.width!==px||canvas.height!==px)canvas.width=canvas.height=px
   const r=size*(Pocket.isDiva(selected()) ? .56 : .7)
   place(ring,0,bottom+size*.009,r);ring.style.height=(size*.08)+'px'
   for(const {button,offset} of sides){
     const outer=Math.abs(offset)===2
     button.hidden=three&&outer
     place(button,Math.sign(offset)*(outer?fx:dx),bottom+size*(outer?.205:mobile?.172:.139),outer?far:near)
   }
   dirty=true
 }
 function draw(ctx,sz,id,portrait){
   const tall=Pocket.isDiva(id)
   // Center on the eyes for a close-up and the hem-to-horns midpoint for full body.
   const units=portrait?tall?302:610:1310
   const headCenter=tall?170:480
   const film={y:portrait?headCenter:610,x:0,zoom:(tall?1390:1430)/units}
   engine.draw(ctx,sz,sz,{...preview,slots:[id,id===0?1:0],film})
 }
 function reset(){
   engine.reset();preview.look=null
   for(let i=0;i<3;i++)engine.tick(.1,preview)
   dirty=true
 }
 const thumb=(node,id)=>{
   const ctx=node.getContext('2d')
   if(node.dataset.model===String(id))return
   draw(ctx,node.width,id,false);node.dataset.model=String(id)
 }
 function populate(){
   // One illustration per animation frame keeps the first click responsive.
   cancelAnimationFrame(job)
   if(!cards.length){
     for(const id of order){
       const card=document.createElement('button'), pic=document.createElement('canvas'), name=document.createElement('span')
       card.style.setProperty('--wash','#'+tint(id)+'45')
       card.setAttribute('aria-label','Preview '+names[id]);name.textContent=names[id]
       pic.width=pic.height=464;pic.setAttribute('aria-hidden','true')
       card.append(pic,name);grid.appendChild(card);cards.push({card,pic,id})
       card.addEventListener('click',()=>{choose(id);showGrid(false);live.focus({preventScroll:true})})
     }
   }
   for(const {card,id} of cards)card.setAttribute('aria-current',String(id===selected()))
   let i=0
   function next(){
     if(!visible()||!all)return
     while(i<cards.length&&cards[i].pic.dataset.model)i++
     if(i>=cards.length)return
     const {id,pic}=cards[i++];thumb(pic,id);job=requestAnimationFrame(next)
   }
   next()
 }
 function showGrid(value){
   all=value;window.scrollTo(0,0)
   $('lgSpotTab').setAttribute('aria-pressed',String(!all));$('lgAllTab').setAttribute('aria-pressed',String(all))
   $('lgSpot').hidden=all;$('lgAll').hidden=!all
   if(all){reset();populate()}else{cancelAnimationFrame(job);updateSize()}
 }
 function choose(id){
   index=order.indexOf(id)
   if(index<0){index=0;id=selected()}
   preview.slots=[id,id===0?1:0];reset()
   const [name,edition]=names[id].split(' · ')
   $('lgStyle').textContent=edition||(id===0?'Whale maid':'Chibi')
   $('lgTreat').hidden=id!==0
   $('lgPos').textContent=padded(index+1)+' / '+count
   $('lgTitle').textContent=name
   live.setAttribute('aria-label',names[id]+'. Tap to wink.')
   arc.style.setProperty('--lamp','#'+tint(id)+'4a')
   for(const {button,pic,label,offset} of sides){
     const n=ordered(index+offset)
     button.setAttribute('aria-label','Choose '+names[n])
     label.textContent=names[n]
     thumb(pic,n)
   }
   updateSize()
   if(!reduce())canvas.animate?.([{opacity:.44,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
 }
 function setFace(value){
   face=value;arc.classList.toggle('portrait',face)
   $('lgFull').setAttribute('aria-pressed',String(!face));$('lgFace').setAttribute('aria-pressed',String(face))
   dirty=true
 }
 function express(name){
   if(name==='rice'&&selected()!==0)return
   engine.cue(name)
   until=time+(name==='rice'?4.75:2.15)
 }
 function showStudio(value){
   gallery.hidden=value;studio.hidden=!value
   const theme=document.querySelector('meta[name="theme-color"]')
   if(theme)theme.content=value?'#f6f5fc':'#0d1629'
   window.scrollTo(0,0)
 }
 function move(d){choose(ordered(index+d))}
 for(const offset of [-2,-1,1,2]){
   const button=document.createElement('button'),pic=document.createElement('canvas'),label=document.createElement('span')
   button.className='lg-side'+(Math.abs(offset)===2?' far':'')
   pic.width=pic.height=660;pic.setAttribute('aria-hidden','true')
   button.append(pic,label);arc.appendChild(button);sides.push({button,pic,label,offset})
   button.addEventListener('click',()=>{if(!moved)move(offset)})
 }
 back.addEventListener('click',()=>{
   const id=leaveStudio()
   if(id==null)return
   showStudio(false);choose(id);showGrid(false);$('lgGo').focus({preventScroll:true})
 })
 function openStudio(play=false){
   showStudio(true);enterStudio(selected(),face)
   if(play)launchRice()
 }
 listen('lgGo',()=>openStudio())
 $('lgRice').hidden=!launchRice
 if(launchRice)listen('lgRice',()=>openStudio(true))
 listen('lgNext',()=>move(1));listen('lgPrev',()=>move(-1))
 listen('lgAllTab',()=>showGrid(true));listen('lgSpotTab',()=>showGrid(false))
 listen('lgFull',()=>setFace(false));listen('lgFace',()=>setFace(true))
 listen('lgLive',()=>{if(!moved)express('wink')})
 listen('lgWink',()=>express('wink'));listen('lgLaugh',()=>express('laugh'));listen('lgTreat',()=>express('rice'))
 listen('lgHelp',()=>guide.showModal());listen('lgClose',()=>guide.close())
 window.addEventListener('keydown',e=>{
   if(!visible()||e.altKey||e.metaKey||e.ctrlKey||guide.open)return
   moved=false
   if(launchRice&&e.code==='KeyI'){e.preventDefault();if(!e.repeat)openStudio(true);return}
   if(all){if(e.key==='Escape'){showGrid(false);$('lgAllTab').focus()}return}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)move(e.key==='ArrowLeft'?-1:1)}
   if(selected()===0&&e.code==='KeyT'&&!e.repeat)express('rice')
   if(e.key==='Escape'&&face)setFace(false)
 })
 arc.addEventListener('pointerdown',e=>{moved=false;start=[e.clientX,e.clientY]})
 arc.addEventListener('pointercancel',()=>{start=null})
 arc.addEventListener('pointerup',e=>{
   if(!start)return
   const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null
   if(Math.abs(dx)>54&&Math.abs(dx)>1.6*Math.abs(dy)){moved=true;move(dx>0?-1:1)}
 })
 gallery.addEventListener('pointermove',e=>{
   if(all||guide.open||reduce()||e.pointerType==='touch')return
   const rect=live.getBoundingClientRect()
   const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.43
   preview.look={x:.65*Math.tanh(x*1.9),y:.45*Math.tanh(y*2.3),tilt:.15*Math.tanh(x)}
 })
 gallery.addEventListener('pointerleave',()=>{preview.look=null})
 window.addEventListener('resize',updateSize)
 if(window.ResizeObserver)new ResizeObserver(()=>{if(!all&&visible())updateSize()}).observe(arc)
 showStudio(useStudio)
 if(!useStudio)choose(selected())
 $('lgLoading').hidden=true;gallery.setAttribute('aria-busy','false')
 return {visible,frame(dt){
   if(all||guide.open||document.hidden)return
   if(reduce()&&!dirty&&until<=time)return
   time+=dt;engine.tick(dt,preview)
   draw(canvas.getContext('2d'),canvas.width,selected(),face);dirty=false
 }}
}
window.startGallery=startGallery
})()

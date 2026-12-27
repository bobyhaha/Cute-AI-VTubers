;(()=>{
 'use strict';
 const $=k=>document.getElementById(k), stage=$('stage'), c=stage.getContext('2d'), panel=$('guide').getContext('2d');
 const game=StarPop.create();
 const buttons=Array.from(document.querySelectorAll('[data-a]'));
 const moods=['smile','joy','pout','love','tears','sleepy','shock'];
 const cues=['wave','wink','bow','hop','shy','shake','clap','laugh'];
 const names=window.NAMES||['DeepSeek','Alpha'],roles=['mio','alpha'];
 const duets={divas:[21,22],stars:[23,21],classic:[0,1],rose:[22,23],gpt:[14,15],gemini:[16,0],qwen:[24,25],glm:[26,0]};
 const partners={0:1,1:0,14:15,15:14,16:14,22:21,23:21,24:25,25:24,26:0};
 const direction={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
 const travelKeys=new Set(),travelPointers=new Map();
 let runningMode=false,gallery=null,together=null;
 const backgrounds=['port','paper','city','green','clear'], sceneNames=['Lantern bay','Paper','Neon city','Green screen','Transparent'];
 const flags=new URLSearchParams(location.hash.slice(1));
 const deepseek=flags.has('rice')||flags.has('deepseek')||flags.has('mio');
 const o={cast:flags.has('alpha')?'alpha':deepseek?'mio':'duo',
   lead:flags.has('alpha')?'alpha':'mio',portrait:flags.has('portrait')||!['full','deepseek','mio','alpha','classic'].some(k=>flags.has(k)),
   slots:flags.has('alpha')||deepseek||flags.has('classic')?[0,1]:[21,22],drive:0,recenter:0,
   bg:backgrounds.find(k=>flags.has(k))||'port',demo:!flags.has('manual'),mood:'smile',look:null,voice:null,shape:null};
 let tab='perform', clean=flags.has('clean'), held=false, keyboardHold=false, pointerHold=false, engine=null;
 let w=1,h=1, last=0, pointer=null, tapped=-1000, warmup=0, gesture='', litTimer=0;
 let bannerTimer=0, confirmUntil=0, shape='wide', captureMic=false, remembered='', low=0, uiTime=0;
 const show=(id,ok)=>{$(id).hidden=!ok};
 const say=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 const clamp=n=>Math.min(1,Math.max(-1,n));
 const timer=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 function note(msg){
  clearTimeout(bannerTimer);say('toast',msg);show('toast',true);
  bannerTimer=setTimeout(()=>show('toast',false),2650)
 }
 // Capture the performance in a dedicated canvas. There is no camera
 // element, microphone stream, tracking preview or control panel here.
 let output=null;
 const preset=flags.has('obs');
 if(preset){
  const a=Number(flags.get('a')??0),b=Number(flags.get('b')??1);
  const valid=n=>Number.isInteger(n)&&n>=0&&n<names.length;
  o.slots=[valid(a)?a:0,valid(b)?b:1];
  o.cast=flags.has('duo')?'duo':'mio';o.lead='mio';
  o.bg=flags.has('green')?'green':'clear';
  o.portrait=flags.has('portrait');o.demo=false;clean=true
 }
 function overlayAddress(){
  const both=o.cast==='duo'||together?.active(),i=both||o.cast==='mio'?0:1;
  const params=['obs','a='+o.slots[i]];
  if(both)params.push('duo','b='+o.slots[1]);
  if(o.portrait&&!together?.active())params.push('portrait');
  return (location.href||'').split('#')[0]+'#'+params.join('&')
 }
 function streamPanel(){
  const live=!!output;
  say('openFeed',live?'Close output':'Open live output');
  $('openFeed').setAttribute('aria-pressed',String(live));
  say('onAir',live?'Window open':'Offline');
  $('onAir').classList.toggle('open',live);
  const url=overlayAddress();
  if($('obsLink').value!==url){$('obsLink').value=url;say('copyObs','Copy link')}
 }
 function endFeed(){
  const current=output;output=null;
  if(current)try{current.win.close()}catch{}
  streamPanel()
 }
 function pushFeed(ts){
  if(!output)return;
  if(output.win.closed){endFeed();return}
  if(ts-output.last<31)return;
  output.last=ts;
  try{
   const d=output.ctx;
   if(!d.canvas.isConnected){endFeed();return}
   renderClean(d,d.canvas.width,d.canvas.height,false,'green')
  }catch{endFeed();note('Output closed. Reopen it in Track.')}
 }
 function openFeed(){
  if(!engine||gallery?.visible())return;
  if(output){endFeed();return}
  const win=window.open('','_blank','popup,width=960,height=540,resizable=yes');
  if(!win){note('Allow pop-ups or choose green and press H.');return}
  try{
   const d=win.document,screen=d.createElement('canvas');
   d.title='Pocket Stage Output';d.body.style.cssText='margin:0;background:#00ff00;overflow:hidden;cursor:none;display:grid;place-items:center;height:100vh';
   screen.width=1920;screen.height=1080;
   screen.style.cssText='display:block;width:min(100vw,177.77778vh);height:auto';
   d.body.appendChild(screen);
   output={win,ctx:screen.getContext('2d'),last:-Infinity};
   pushFeed(performance.now());streamPanel();window.focus?.()
  }catch{win.close();output=null;streamPanel();note('Unable to open output. Choose green and press H.')}
 }
 $('openFeed').addEventListener('click',openFeed);
 $('copyObs').addEventListener('click',async()=>{
  const el=$('obsLink'),url=overlayAddress();el.value=url;
  try{
   await navigator.clipboard.writeText(url);say('copyObs','Copied');
   setTimeout(()=>say('copyObs','Copy link'),1700)
  }catch{el.focus();el.select();note('Press ⌘C or Ctrl+C to copy the selected link.')}
 });
 window.addEventListener('pagehide',endFeed);
 function statusText(k,kind){
  const label=kind==='mic'?'microphone':'camera';
  return ({denied:'Allow '+label+' access in your browser, then try again.',
    missing:'No '+label+' connected.',starting:'Waiting for '+label+' access…',
    unavailable:'This browser cannot open the '+label+'. Try a current desktop browser.',
    error:'Could not start the '+label+'. Check other apps and try again.'})[k]||''
 }
 function size(){
  const rect=stage.getBoundingClientRect();
  w=Math.max(1,Math.round(rect.width));h=Math.max(1,Math.round(rect.height));
  const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3240000/(w*h)));
  stage.width=Math.round(w*d);stage.height=Math.round(h*d);
  c.setTransform(stage.width/w,0,0,stage.height/h,0,0)
 }
 let rice=null;
 const playingRice=()=>!!rice?.active();
 function endRice(){
  if(!playingRice())return;
  rice.end();clean=false;tapped=-1000;pointer=null;
  if(flags.has('rice')){
   // Do not reopen the game on reload after deliberately leaving it.
   flags.delete('rice');
   try{window.history?.replaceState(null,'','#studio')}catch{}
  }
  update();size()
 }
 function toggleRice(fullscreen=false){
  if(!rice)return;
  if(playingRice())endRice();
  else{
   release();game.end();setManual();
   clean=fullscreen||clean;tapped=-1000;
   rice.begin();update();size()
  }
  stage.focus({preventScroll:true})
 }
 $('riceLaunch').addEventListener('click',()=>toggleRice());
 $('ricePause').addEventListener('click',()=>{if(playingRice())rice.pause();stage.focus({preventScroll:true})});
 function renderClean(ctx,width,height,record=false,background=null){
  ctx.save();
  try{
   ctx.clearRect(0,0,width,height);
   const bg=background??(record&&o.bg==='clear'?'green':o.bg);
   if(playingRice())rice.draw(ctx,width,height,bg);
   else if(together.active())together.draw(ctx,width,height,bg);
   else{engine.draw(ctx,width,height,{...o,bg});game.draw(ctx,width,height)}
  }finally{ctx.restore()}
 }
 function snap(){
  const cvs=document.createElement('canvas');
  const scale=Math.min(2560/Math.max(w,h),Math.max(1,1600/Math.max(w,h)));
  cvs.width=Math.round(w*scale);cvs.height=Math.round(h*scale);
  const x=cvs.getContext('2d');
  renderClean(x,cvs.width,cvs.height);
  try{
   const a=document.createElement('a');
   const cast=playingRice()?'Rice-Rush':together.active()||o.cast==='duo'?o.slots.map(i=>names[i]).join('-'):names[o.slots[roles.indexOf(o.cast)]];
   a.href=cvs.toDataURL('image/png');a.download='Pocket-Stage-'+cast+'.png';
   document.body.appendChild(a);a.click();a.remove();note('PNG ready')
  }catch{note('This browser blocked the PNG download.')}
 }
 function setManual(){together?.end();o.demo=false;Take.pause()}
 function select(who){
  o.lead=who;
  if(o.cast!=='duo')o.cast=who;
  setManual()
 }
 const sprint=()=>runningMode||travelKeys.has('ShiftLeft')||travelKeys.has('ShiftRight');
 function travel(){
  const sides=new Set(travelPointers.values());
  for(const k of travelKeys)if(direction[k])sides.add(direction[k]);
  const dir=Number(sides.has(1))-Number(sides.has(-1));
  const speed=dir*(sprint()?1:.44);
  if(speed!==o.drive&&speed){endRice();setManual();o.portrait=false}
  o.drive=speed;
  update()
 }
 function stopMoving(){
  travelKeys.clear();travelPointers.clear();o.drive=0
 }
 function center(){
  stopMoving();o.recenter++;Take.pause()
 }
 function choose(i,value){
  if(!engine||!Number.isInteger(value)||!names[value])return;
  endRice();
  // Choosing the other performer switches sides, keeping both controls distinct.
  const next=o.slots.slice();
  if(next[1-i]===value)next[1-i]=next[i];
  next[i]=value;o.slots=next;
  if(together.active())together.begin(next);
  else if(o.cast!=='duo')o.cast=o.lead=roles[i];
  center();update()
 }
 function original(id){
  const guest=Pocket.isDiva(id)?id-7:id>=18&&id<=20?id-4:id;
  return {guest,src:window.PORTRAITS?.[id]||window.PORTRAITS?.[guest]}
 }
 let portraitOwner=null;
 function portrait(i){
  const {guest,src}=original(o.slots[i]);
  if(!src)return;
  portraitOwner=$('portrait'+i);release();
  say('portraitName',names[guest]+' · Portrait');
  $('originalArt').setAttribute('data-art',String(guest));
  const link=window.UPLOADS?.[guest];show('openSource',!!link);
  if(link)$('openSource').href=link;
  $('originalArt').src=src;
  $('originalArt').alt='Illustrated portrait of '+names[guest];
  document.body.classList.add('showing-illustration');
  show('illustration',true);$('closePortrait').focus()
 }
 function closePortrait(){
  show('illustration',false);document.body.classList.remove('showing-illustration');
  $('originalArt').removeAttribute('src');
  portraitOwner?.focus({preventScroll:true});portraitOwner=null
 }
 function castUI(){
  for(const i of [0,1]){
   const id=o.slots[i],who=roles[i],picker=$('slot'+i);
   if(picker.value!==String(id))picker.value=String(id);
   say('solo'+i,names[id]);
   say('lead'+i,o.lead===who?'Lead':'Set lead');
   const thumb=$('portrait'+i);
   if(thumb.dataset.slot!==String(id)){
    thumb.dataset.slot=String(id);
    const {guest,src}=original(id);
    thumb.hidden=!src;
    if(src){
     thumb.setAttribute('data-art',String(guest));
     thumb.title='View '+names[guest]+'’s portrait';
     thumb.setAttribute('aria-label',thumb.title);
     $('thumb'+i).alt='Illustrated portrait of '+names[guest];$('thumb'+i).src=src
    }
   }
  }
 }
 function initCast(){
  const count=new Set(names.map(name=>name.split(' · ')[0])).size;
  say('castCount',count+' characters · '+names.length+' looks');
  show('quickPairs',names.length>=18);
  for(const b of buttons){
   const [key,value]=b.dataset.a.split(':');
   if(key==='pair')b.hidden=!duets[value]?.every(id=>names[id]);
  }
  $('closePortrait').addEventListener('click',closePortrait);
  $('illustration').addEventListener('click',e=>{if(e.target===$('illustration'))closePortrait()});
  for(const i of [0,1]){
   const picker=$('slot'+i);
   for(const [id,name] of names.entries()){
    const option=document.createElement('option');
    option.value=String(id);option.textContent=name;picker.appendChild(option)
   }
   picker.addEventListener('change',()=>choose(i,Number(picker.value)));
   $('portrait'+i).addEventListener('click',()=>portrait(i))
  }
 }
 function update(){
  const m=Voice.status(),cam=Head.status(),on=m==='on',eyes=cam==='on';
  const s=Take.status(),rec=s==='recording',ready=s==='ready',busy=rec||s==='finishing';
  const running=Take.playing(),deviceOn=on||m==='starting',cameraOn=eyes||cam==='starting';
  castUI();streamPanel();
  const rush=playingRice();
  show('riceLaunch',!!rice);show('ricePause',rush);show('together',!rush);
  $('riceLaunch').setAttribute('aria-pressed',String(rush));
  say('riceLabel',rush?'End Rice Rush':'Rice Rush');
  stage.setAttribute('aria-label',rush?'Rice Rush. Tap or press Space or Enter to play. P pauses or resumes. Escape returns to the studio.':'Pocket Stage. Move your pointer to guide the lead. Walk with A or D, hold Shift to run and Space to speak.');
  document.body.classList.toggle('rice-playing',rush);
  const whaleLead=o.slots[roles.indexOf(o.lead)]===0;
  show('riceCue',whaleLead);show('usualCues',!whaleLead);
  const shared=together?.active()||false;
  const pair=(shared||o.cast==='duo')&&Object.keys(duets).find(k=>duets[k].every((id,i)=>o.slots[i]===id));
  const drive=o.drive<0?'left':o.drive>0?'right':'';
  for(const b of buttons){
   const [key,val]=b.dataset.a.split(':');
   const check={tab,cast:shared?'duo':o.cast,lead:o.lead,bg:o.bg,shape,mood:shared?null:o.mood,pair,drive};
   let active=val?check[key]===val:{together:shared,game:game.active(),demo:o.demo&&!shared,talk:held,frame:o.portrait&&!shared,mic:deviceOn,head:cameraOn,run:sprint()}[key];
   if((key==='cast'||key==='lead')&&val!=='duo'){
    const name=names[o.slots[roles.indexOf(val)]];
    const label=key==='cast'?'Show '+name+' solo':active?name+' is the lead':'Set '+name+' as lead';
    b.setAttribute('aria-label',label);b.title=label
   }
   if(active!==undefined&&key!=='cue')b.setAttribute('aria-pressed',String(active));
   if(key==='cue')b.classList.toggle('flash',gesture===val);
   if(key==='shape'||key==='record')b.disabled=busy||ready||s==='unsupported';
   if(key==='demo')b.disabled=busy&&captureMic;
  }
  for(const key of ['perform','track','record'])show(key,key===tab);
  document.body.classList.toggle('clean',clean);
  $('viewport').classList.toggle('alpha',o.bg==='clear'&&!clean);
  say('togetherText',shared?'Stop playing':'Play together');
  $('together').title=shared?'Return to the previous performance (J)':'Play beach ball and tag with both characters (J)';
  say('gameText',game.active()?'End game':'Star Pop');say('demoText',shared?'Playing':o.demo?'Demo on':'Manual');say('frameName',o.portrait&&!shared?'Full body':'Close-up');
  say('sceneLabel',sceneNames[backgrounds.indexOf(o.bg)]);
  say('micText',deviceOn?(on?'Mic on':'Cancel'):'Mic off');
  say('camText',cameraOn?(eyes?'Camera on':'Cancel'):'Camera off');
  say('micAction',deviceOn?(on?'Mute mic':'Cancel'):'Enable mic');
  say('headAction',cameraOn?(eyes?'Stop camera':'Cancel'):'Enable camera');
  say('voiceState',statusText(m,'mic')||(on?'Listening locally. Speak to animate the lead.':'Speak to move the lead character’s mouth.'));
  say('headState',statusText(cam,'head')||(eyes?(low>.8?'Face the center, then recenter to resume tracking.':'Align open eyes with the dots, then press Recenter.'):'Follow your head position and tilt. In manual mode, move the pointer over the stage to guide the lead.'));
  show('preview',eyes);show('align',eyes);
  if(!eyes||tab!=='track'||clean)panel.clearRect(0,0,384,288);
  if(!on)$('recordVoice').checked=false;
  $('recordVoice').disabled=!on||busy;
  say('recordInfo',on?'Only the stage and optional mic audio are recorded.':'To include speech, enable the microphone first.');
  show('recStatus',busy);show('replayLabel',running);
  show('takeSettings',!busy&&!ready);show('stopRec',rec);show('deliver',ready);
  say('recHeading',ready?'Your take':rec?'Recording':s==='finishing'?'Finishing…':'New take');
  say('replay',running?'Stop replay':'Replay');say('discard',confirmUntil>performance.now()?'Discard now':'Discard');
  say('duration',busy||ready?(shape==='wide'?'16:9':'1:1')+' · '+(captureMic?'Voice':'Silent'):'90 sec max');
  const unavailable='Recording unavailable. Try another browser. You can still save a PNG.';
  const hint=o.bg==='clear'?'Transparent scenes use a green background for video.':'Record the stage without the controls.';
  say('statusTake',Take.error()||(s==='unsupported'?unavailable:ready?'Preview and save before leaving the page.':busy?'Use Perform to trigger reactions while recording.':hint));
  say('clipNote',ready?'A take stays in memory until you discard it or close the tab.':'Clips stay on this device. Switching away stops recording. The limit is 90 seconds.');
  $('statusTake').classList.toggle('warning',s==='unsupported'||!!Take.error());
  times()
 }
 function times(){
  const t=timer(Take.seconds());say('counter',t);
  say('recStatus',Take.status()==='finishing'?'Finishing…':'REC  '+t+'  /  1:30')
 }
 function sensors(obj,kind){
  if(['on','starting'].includes(obj.status())){
   if(kind==='mic'&&captureMic&&Take.status()==='recording')Take.stop();
   obj.stop()
  }else{
   setManual();tab='track';
   obj.start().then(ok=>{
    if(!ok&&obj.status()!=='off')note(statusText(obj.status(),kind));
    if(ok&&kind==='head')low=0;
    update();
   })
  }
 }
 function act(id){
  if(!engine)return;
  const [key,v]=id.split(':');
  if(playingRice()&&['cast','pair','lead','together','game','restart','demo','cue','mood','center','frame','run','replay'].includes(key))endRice();
  if(['help','demo','game','tab','clean','replay','cast','lead','together'].includes(key))stopMoving();
  if(together.active()&&['cast','lead','run','center','game','restart','demo','frame','mic','head','replay'].includes(key)){
   together.end();
   if(key==='frame')o.portrait=false;
   if(key==='demo'&&o.demo){update();return}
  }
  switch(key){
   case 'together':
    if(together.active())together.end();
    else{Take.pause();game.end();together.begin(o.slots)}
    break;
   case 'tab':tab=v;if(tab!=='record')Take.pause();break;
   case 'cast':o.cast=v;if(v!=='duo')o.lead=v;Take.pause();break;
   case 'lead':select(v);break;
   case 'pair':
    if(!duets[v]||!names[duets[v][1]])return;
    o.slots=duets[v].slice();
    if(together.active()){together.begin(o.slots);center();break}
    o.portrait=o.slots.every(Pocket.isDiva);engine.reset();o.lead='mio';o.cast='duo';center();break;
   case 'run':runningMode=!runningMode;travel();return;
   case 'center':center();break;
   case 'mood':setManual();o.mood=v;break;
   case 'cue':
    setManual();engine.cue(v);gesture=v;
    clearTimeout(litTimer);litTimer=setTimeout(()=>{gesture='';update()},v==='rice'?4600:530);break;
   case 'game':if(game.active())game.end();else{setManual();engine.reset();game.begin()}break;
   case 'restart':game.end();o.mood='smile';runningMode=false;center();engine.reset();break;
   case 'demo':
    if(captureMic&&['recording','finishing'].includes(Take.status())){note('Stop voice recording before switching to demo.');break}
    Take.pause();o.demo=!o.demo;
    if(o.demo){game.end();Head.stop();Voice.stop();o.mood='smile';engine.reset()}
    break;
   case 'frame':center();o.portrait=!o.portrait;Take.pause();break;
   case 'bg':o.bg=v;Take.pause();break;
   case 'clean':
    clean=!clean;tapped=-1000;Take.pause();show('shortcuts',false);
    update();size();stage.focus({preventScroll:true});return;
   case 'snap':snap();break;
   case 'help':
    show('shortcuts',$('shortcuts').hidden);
    ($('shortcuts').hidden?$('help'):$('close')).focus();break;
   case 'mic':sensors(Voice,'mic');break;
   case 'head':sensors(Head,'head');break;
   case 'align':Head.calibrate();low=0;note('Tracking centered');break;
   case 'shape':shape=v;break;
   case 'record':{
    if(['recording','finishing','ready'].includes(Take.status()))break;
    captureMic=$('recordVoice').checked;
    const audio=captureMic?Voice.stream():null;
    if(captureMic&&!audio){note('Enable the microphone before recording voice.');break}
    const started=Take.start({draw:(ctx,a,b)=>renderClean(ctx,a,b,true),audio,
      width:shape==='wide'?1280:1080,height:shape==='wide'?720:1080});
    if(!started)note(Take.error()||'Could not start recording.');
    break
   }
   case 'stop':Take.stop();break;
   case 'replay':if(Take.playing())Take.pause();else Take.replay();break;
   case 'save':if(Take.download())note('Video ready');break;
   case 'discard':{
    const now=performance.now();
    if(now<confirmUntil){Take.discard();confirmUntil=0;captureMic=false}
    else{confirmUntil=now+3700;setTimeout(update,3800)}
    break
   }
  }
  if(key!=='discard')confirmUntil=0;
  update()
 }
 function hold(){
  const v=keyboardHold||pointerHold;
  if(v===held)return;held=v;
  if(held){endRice();setManual();warmup=0}
  update()
 }
 function point(e){
  const b=stage.getBoundingClientRect();
  const x=clamp((e.clientX-b.left)/b.width*2-1),y=clamp((e.clientY-b.top)/b.height*2-1);
  pointer={x,y,tilt:x*.29}
 }
 function frame(ts){
  const dt=last?Math.max(0,Math.min(.1,(ts-last)/1000)):1/60;last=ts;
  if(gallery?.visible()){gallery.frame(dt);requestAnimationFrame(frame);return}
  const f=Head.tick(dt),m=Voice.level(dt,Number($('gain').value)/100);
  const camera=Head.status()==='on',sound=Voice.status()==='on';
  low=camera&&f.confidence<.15?low+dt:0;
  o.look=o.demo?null:camera&&f.confidence>.14?f:pointer;
  warmup+=dt;
  o.voice=o.demo?null:held?.64+.23*Math.sin(warmup*19)+.13*Math.cos(warmup*11):sound?m:null;
  o.shape=!o.demo&&sound&&!held?Voice.shape(dt,m):null;
  if(playingRice())rice.update(dt);
  else if(together.active())together.update(dt);
  else engine.tick(dt,game.update(dt,o,engine));
  const v=Take.video();
  if(v){
   const z=Math.min(w/v.videoWidth,h/v.videoHeight);
   c.fillStyle='#141b32';c.fillRect(0,0,w,h);
   c.drawImage(v,(w-v.videoWidth*z)/2,(h-v.videoHeight*z)/2,v.videoWidth*z,v.videoHeight*z)
  }else renderClean(c,w,h);
  pushFeed(ts);
  if(camera&&!clean&&tab==='track'){
   panel.clearRect(0,0,384,288);Head.preview(panel,0,0,384,288)
  }
  if(tab==='track')$('level').style.transform='scaleX('+m+')';
  const state=[Voice.status(),Head.status(),Take.status(),Take.playing(),!!Take.error(),low>.8].join('|');
  if(remembered!==state){remembered=state;update()}
  if(ts-uiTime>200){uiTime=ts;times()}
  requestAnimationFrame(frame)
 }
 for(const b of buttons){
  const id=b.dataset.a;
  if(id.startsWith('drive:')){
   const sign=id==='drive:left'?-1:1;
   b.addEventListener('pointerdown',e=>{
    if(e.button>0||!engine)return;
    e.preventDefault();b.setPointerCapture?.(e.pointerId);
    travelPointers.set(e.pointerId,sign);travel()
   });
   for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{
    if(travelPointers.delete(e.pointerId))travel()
   });
   b.addEventListener('contextmenu',e=>e.preventDefault());
   continue
  }
  if(id!=='talk'){b.addEventListener('click',()=>act(id));continue}
  b.addEventListener('pointerdown',e=>{
   if(e.button>0||!engine)return;e.preventDefault();
   b.setPointerCapture?.(e.pointerId);pointerHold=true;hold()
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>{pointerHold=false;hold()});
  b.addEventListener('contextmenu',e=>e.preventDefault())
 }
 stage.addEventListener('pointermove',point);
 stage.addEventListener('pointerleave',()=>{pointer=null});
 stage.addEventListener('pointerdown',e=>{
  if(!engine)return;
  stage.focus({preventScroll:true});
  if(playingRice()){
   if(e.button>0)return;
   e.preventDefault();
   const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   if(x>=b.width-48&&x<=b.width&&y>=0&&y<=48)endRice();
   else rice.tap();
   return
  }
  point(e);if(game.active()&&!Take.playing()){game.tap();return}
  if(clean){
   const now=performance.now();if(now-tapped<460)act('clean');else tapped=now;
  }else if(!Take.playing()&&!together.active())act('lead:'+(o.cast==='duo'?(pointer.x<0?'mio':'alpha'):o.cast))
 });
 $('shortcuts').addEventListener('click',e=>{if(e.target===$('shortcuts'))act('help')});
 window.addEventListener('keydown',e=>{
  if(!engine||gallery?.visible()||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(!$('illustration').hidden){
   if(k==='Escape')closePortrait();
   if(k==='Tab'&&$('openSource').hidden){e.preventDefault();$('closePortrait').focus()}
   return
  }
  if(!$('shortcuts').hidden){
   if(k==='Escape')act('help');
   if(k==='Tab'){e.preventDefault();$('close').focus()}
   return
  }
  if(e.target?.tagName==='SELECT')return;
  if(playingRice()&&k==='Tab')return;
  if(playingRice()&&k==='Escape'){e.preventDefault();if(!e.repeat)toggleRice();return}
  if(e.target?.tagName!=='INPUT'){
   if(k==='KeyI'&&rice){e.preventDefault();if(!e.repeat)toggleRice();return}
   if(playingRice()){
    if(k==='KeyP'){e.preventDefault();if(!e.repeat)rice.pause();return}
    if(k==='Space'||k==='Enter'||k==='NumpadEnter'){
     if(e.target?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)rice.tap()}
     return
    }
   }
   if((k==='Space'||k==='Enter')&&e.target?.id==='riceLaunch')return
  }
  if((k==='Space'||k==='Enter')&&(e.target?.id?.startsWith('portrait')||e.target?.id==='groupBack'))return;
  if(k==='Enter'&&game.active()&&!Take.playing()&&e.target?.tagName!=='INPUT'){e.preventDefault();if(!e.repeat)game.tap();return}
  if(k==='Escape'){
   if(together.active())act('together');else if(game.active())act('game');else if(clean)act('clean');else if(Take.playing())act('replay');
   return
  }
  if(e.target?.tagName==='INPUT'&&k!=='KeyH')return;
  if(direction[k]||k==='ShiftLeft'||k==='ShiftRight'){
   if(direction[k])e.preventDefault();
   if(!e.repeat&&!travelKeys.has(k)){travelKeys.add(k);travel()}
   return
  }
  if((k==='Space'||k==='Enter')&&e.target?.dataset?.a?.startsWith('drive:')){
   e.preventDefault();
   if(!e.repeat){travelPointers.set(k,e.target.dataset.a==='drive:left'?-1:1);travel()}
   return
  }
  if(k==='Space'){
   e.preventDefault();keyboardHold=true;hold();return
  }
  if(k==='Tab'&&e.target!==stage&&e.target!==document.body&&!clean)return;
  if(k==='KeyO'){e.preventDefault();if(!e.repeat)openFeed();return}
  const code=k.replace(/^Key/,'');
  const cue='QWERZSCF'.indexOf(code);
  let id=k==='KeyT'&&o.slots[roles.indexOf(o.lead)]===0?'cue:rice':cue>=0&&code.length===1?'cue:'+cues[cue]:
    /^Digit[1-7]$/.test(k)?'mood:'+moods[Number(k.slice(-1))-1]:
    ({KeyJ:'together',KeyG:'game',KeyH:'clean',KeyB:'bg:'+backgrounds[(backgrounds.indexOf(o.bg)+1)%backgrounds.length],KeyV:'frame',KeyP:'demo',
      KeyL:'cast:'+(o.cast==='duo'?o.lead:'duo'),Home:'center',Tab:'lead:'+(o.lead==='mio'?'alpha':'mio')})[k];
  if(id){e.preventDefault();if(!e.repeat)act(id)}
 });
 window.addEventListener('keyup',e=>{
  if(travelKeys.delete(e.code)||travelPointers.delete(e.code))travel();
  if(e.code==='Space'){keyboardHold=false;hold()}
 });
 function release(){
  stopMoving();pointerHold=keyboardHold=false;hold();pointer=null;if(engine)update()
 }
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
 window.addEventListener('resize',size);
 if(window.ResizeObserver)new ResizeObserver(size).observe($('viewport'));
 function enterStudio(id,portrait){
  const partner=partners[id]??22;
  clean=false;tab='perform';runningMode=false;
  o.slots=[id,partner];o.cast=o.lead='mio';o.mood='smile';o.portrait=portrait;
  o.look=null;o.voice=null;o.shape=null;
  setManual();center();engine.reset();update();size();stage.focus({preventScroll:true})
 }
 function leaveStudio(){
  if(['recording','finishing'].includes(Take.status())){
   tab='record';update();note('Finish your recording before opening the gallery.');return null
  }
  endRice();endFeed();release();Take.pause();Head.stop();Voice.stop();game.end();together.end();
  return o.slots[roles.indexOf(o.lead)]
 }
 // TESTBRIDGE
 async function init(){
  const imgs=await Promise.all(window.SOURCES.map(src=>new Promise((yes,no)=>{
    const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=src
  })));
  engine=Pocket.create(imgs);together=PlayTogether.create(imgs);initCast();
  rice=window.RiceRush?.create(imgs);
  const launch=!!rice&&flags.has('rice');
  const direct=launch||preset||['studio','alpha','deepseek','mio','classic','portrait','full','manual','clean',...backgrounds].some(k=>flags.has(k));
  if(window.startGallery)gallery=window.startGallery(engine,enterStudio,leaveStudio,direct,rice?()=>toggleRice(true):null);
  if(launch)toggleRice(!flags.has('studio'));
  update();size();show('loading',false);
  requestAnimationFrame(frame)
 }
 init().catch(e=>{console.error(e);if($('lgStatus'))say('lgStatus','Unable to load the figures. Open the complete HTML in a browser.');say('loading','Unable to load the stage. Open the full HTML in a browser.')})
})();

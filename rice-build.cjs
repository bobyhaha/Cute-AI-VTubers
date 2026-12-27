'use strict';
// Run node rice-build.cjs to create an offline edition of Rice Rush.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
function inline(file,type,magic,offset=0){
  const bytes=fs.readFileSync(path.join(__dirname,'assets',file));
  assert.equal(bytes.toString('ascii',offset,offset+magic.length),magic,'Invalid '+file);
  return 'data:'+type+';base64,'+bytes.toString('base64');
}

// Keep the shared renderer’s sheet indices without embedding unrelated costumes.
const sheets={0:'fest0',14:'joy0',21:'bento',22:'port',23:'kind0',32:'locations-day',33:'locations-dusk'};
const sources=Array(34).fill(null);
for(const [index,name] of Object.entries(sheets))sources[index]=inline(name+'.webp','image/webp','WEBP',8);
const font=inline('inter.woff2','font/woff2','wOF2');
const license=read('src/Inter-license.txt');
const credits=read('build.cjs').match(/<p class="reference">[\s\S]*?<\/p>/)?.[0];
assert(credits && credits.includes('CC BY-NC-SA 4.0'),'Missing character art credits in build.cjs');
const modules=['rig','cel','festival','motion','rice'].map(name=>read('src/'+name+'.js'));

function play(sources){
  'use strict';
  const get=id=>document.getElementById(id);
  const stage=get('stage'),ctx=stage.getContext('2d');
  const loading=get('loading'),credit=get('credit'),about=get('about'),pause=get('pause');
  let width=1,height=1,last=null,frameId=null,game,previous='';
  const load=url=>url&&new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error('Could not load a game illustration.'));
    image.src=url;
  });
  function resize(){
    const rect=stage.getBoundingClientRect();
    width=Math.max(1,Math.round(rect.width));
    height=Math.max(1,Math.round(rect.height));
    const scale=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3240000/(width*height)));
    stage.width=Math.max(1,Math.round(width*scale));
    stage.height=Math.max(1,Math.round(height*scale));
    ctx.setTransform(stage.width/width,0,0,stage.height/height,0,0);
  }
  function paint(){
    ctx.save();
    try{
      ctx.clearRect(0,0,width,height);
      game.draw(ctx,width,height,'port');
    }finally{ctx.restore()}
    const {mode,paused}=game.read();
    const state=paused?'paused':mode;
    if(state===previous)return;
    previous=state;
    credit.hidden=state==='play';
    pause.hidden=mode!=='play';
    pause.setAttribute('aria-label',paused?'Resume game':'Pause game');
    get('status').textContent=({
      intro:'Rice Rush. Tap or press Space to start.',
      play:'Playing. Press P to pause.',
      paused:'Paused. Press P to resume.',
      results:'Round complete. Tap or press Space to play again.'
    })[state]||'';
  }
  function fail(error){
    console.error(error);
    get('message').textContent='Rice Rush could not start. Try reopening the complete HTML file.';
    loading.hidden=false;
    get('retry').hidden=false;
  }
  function queue(){
    if(frameId===null&&!document.hidden&&!about.open)frameId=requestAnimationFrame(frame);
  }
  function frame(now){
    frameId=null;
    if(document.hidden||about.open)return;
    const dt=last===null?1/60:Math.max(0,Math.min(.1,(now-last)/1000));
    last=now;
    try{game.update(dt);paint();queue()}catch(error){fail(error)}
  }
  function suspend(){
    if(frameId!==null)cancelAnimationFrame(frameId);
    frameId=null;
    last=null;
    const {mode,paused}=game.read();
    if(mode==='play'&&!paused)game.pause();
  }
  const focus=()=>stage.focus({preventScroll:true});
  function toggle(){game.pause();focus()}
  function openCredits(){
    if(about.open)return;
    suspend();about.showModal();
  }
  function listen(){
    window.addEventListener('resize',resize);
    if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
    document.addEventListener('visibilitychange',()=>document.hidden?suspend():queue());
    window.addEventListener('pagehide',suspend);
    window.addEventListener('pageshow',queue);
    credit.addEventListener('click',openCredits);
    about.addEventListener('close',()=>{focus();queue()});
    pause.addEventListener('click',toggle);
    stage.addEventListener('pointerdown',event=>{
      if(event.button>0||event.isPrimary===false||about.open)return;
      event.preventDefault();
      focus();
      const rect=stage.getBoundingClientRect();
      const x=event.clientX-rect.left,y=event.clientY-rect.top;
      if(!pause.hidden&&x>=rect.width-48&&x<=rect.width&&y>=0&&y<=48)game.pause();
      else game.tap();
    });
    stage.addEventListener('contextmenu',event=>event.preventDefault());
    window.addEventListener('keydown',event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||about.open||document.hidden)return;
      const key=event.code;
      const tap=key==='Space'||key==='Enter'||key==='NumpadEnter';
      if(tap&&event.target?.tagName==='BUTTON')return;
      if(!tap&&!['KeyP','Escape','KeyC'].includes(key))return;
      event.preventDefault();
      if(event.repeat)return;
      if(tap)game.tap();
      else if(key==='KeyC')openCredits();
      else toggle();
    });
  }
  async function init(){
    const [images]=await Promise.all([Promise.all(sources.map(load)),document.fonts?.load?.('700 20px Inter')]);
    game=RiceRush.create(images,{standalone:true});
    game.begin();
    resize();
    paint();
    listen();
    loading.hidden=true;
    focus();
    if(document.hidden)suspend();
    else queue();
  }
  get('retry').addEventListener('click',()=>location.reload());
  init().catch(fail);
}

const code=modules.join('\n;\n')+'\n;('+play.toString()+')('+JSON.stringify(sources)+');';
assert(!/<\/script/i.test(code+license),'Unescaped closing script tag');
new Function(code);
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#171936">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Rice Rush · Pocket Stage</title>
<style>
@font-face{font-family:Inter;src:url("${font}") format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none;background:#171936;color:#fff4df;font:500 15px/1.5 Inter,system-ui,sans-serif}
#stage{width:100%;height:100%;display:block;outline:none;user-select:none;touch-action:none;cursor:pointer;-webkit-touch-callout:none}
#loading{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;background:radial-gradient(ellipse at 50% 110%,#a45058 0,#453359 39%,#171936 83%);padding:1.5rem}
#loading svg{width:min(119px,24vh);height:auto;overflow:visible}
#loading h1{margin:12px 0 0;font-size:clamp(30px,7vw,48px);letter-spacing:-.055em;line-height:1.1}
#loading p{margin:.65rem auto;color:#ffdab2;max-width:28em;font-size:.93rem}
#steam{animation:drift 1.7s ease-in-out infinite}
@keyframes drift{0%,100%{opacity:.5}50%{opacity:1;transform:translateY(-5px)}}
@media(prefers-reduced-motion:reduce){#steam{animation:none}}
button{font:inherit;font-weight:650;cursor:pointer;border:none;color:#301d30;border-radius:99px;background:#ffdb9a;min-height:42px;padding:0 16px;touch-action:manipulation}
button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:3px}
#pause,#credit{position:fixed;display:grid;place-items:center;width:48px;height:48px;padding:0;color:#fff1d9;background:transparent;outline-offset:-5px}
#pause{top:0;right:0;pointer-events:none}
#credit{bottom:0;left:0}
#credit svg{background:#111834ab;border-radius:99px;box-shadow:0 2px 7px #1d13233b}
#credit:hover svg{background:#111834}
dialog{max-width:min(420px,92vw);max-height:88vh;color:#fef3e1;background:#222442;border:1px solid #ffdead4d;border-radius:22px;padding:24px;box-shadow:0 18px 60px #0006}
dialog::backdrop{background:#0e1022cc;backdrop-filter:blur(5px)}
dialog h2{margin:0;letter-spacing:-.04em}
dialog p{color:#dcd7ee}
dialog a{color:#ffda9b}
dialog .reference{border-top:1px solid #fff2;padding:14px 0 2px;font-size:13px;line-height:1.7}
.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
</style>
</head>
<body>
<canvas id="stage" tabindex="0" role="application" aria-label="Rice Rush. Tap or press Space or Enter to play. Press P or Escape to pause. Press C for credits."></canvas>
<div class="sr" id="status" role="status"></div>
<button id="pause" hidden aria-label="Pause game" aria-keyshortcuts="P Escape"></button>
<button id="credit" aria-label="Credits and controls" aria-keyshortcuts="C" title="Credits and controls (C)" hidden>
  <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="12" cy="12" r="10"/><path stroke-linecap="round" d="M12 11v5m0-9v.4"/>
  </svg>
</button>
<div id="loading" role="status">
  <svg aria-hidden="true" viewBox="0 0 120 106" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path id="steam" d="M42 28c-8-9 8-9 0-18m16 12c-8-9 8-9 0-18m16 24c-8-9 8-9 0-18" stroke="#ffe6c9" stroke-width="3"/>
    <path d="M72 50 111 8M81 54l36-27" stroke="#f5ac78" stroke-width="5"/>
    <path d="M15 61Q11 50 23 46Q23 36 38 38Q44 29 54 34Q65 26 75 35Q88 33 92 44Q105 43 104 61Z" fill="#fff7e8"/>
    <path d="M45 94h30v8H45z" fill="#9aafe3"/>
    <path d="M9 56h102c-6 56-96 56-102 0Z" fill="#6082bf" stroke="#fff0de" stroke-width="3"/>
    <path d="M13 64h94M60 67q1 11 12 12-11 0-12 12-1-12-12-12 11-1 12-12" fill="#ffe09e" stroke="#ffe09e" stroke-width="2"/>
  </svg>
  <h1>Rice Rush</h1>
  <p id="message">Steaming the rice…</p>
  <button id="retry" hidden>Try again</button>
  <noscript>Enable JavaScript to play Rice Rush.</noscript>
</div>
<dialog id="about" aria-labelledby="aboutHeading">
  <h2 id="aboutHeading">Rice Rush</h2>
  <p>Tap the stage or press Space or Enter to play. Use the top-right button, P or Escape to pause and resume.</p>
  ${credits}
  <form method="dialog"><button autofocus>Back to game</button></form>
</dialog>
<script type="text/plain" id="font-notice">${license}</script>
<script>
${code}
</script>
</body>
</html>
`;
assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,Object.keys(sheets).length);
assert(!/<script src=|file:\/\/|\/Users\/|\/private\/|libfile_|127\.0\.0\.1/i.test(html));
const target=path.join(__dirname,'dist','Rice-Rush.html');
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,html);
console.log('Built Rice-Rush.html',Buffer.byteLength(html),'bytes');

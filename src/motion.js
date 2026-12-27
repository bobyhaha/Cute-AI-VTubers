;(()=>{
'use strict';
const {abs,min,max,sin,cos,PI,exp}=Math,{sat,mix}=Rig;
function ease(q){q=sat(q);return q*q*(3-2*q)}
function span(t,a,b,x=.18,y=.23){return ease((t-a)/x)*ease((b-t)/y)}
const bell=(t,a,k=.16)=>exp(-(((t-a)/k)**2));
function bl(t,offset){let u=t-offset;return u<0?0:u<.088?ease(u/.088):1-ease((u-.113)/.17)}
const leadCues=[
 [[.23,'wave'],[1.56,'wink'],[2.67,'bow'],[5.49,'shy'],[6.87,'laugh'],[8.68,'shock'],[10.24,'shake'],[11.8,'peek'],[13.9,'hop'],[16.07,'shock'],[16.97,'laugh'],[18.59,'clap'],[20.04,'shy'],[22.06,'bow'],[23.8,'wave'],[25.09,'wink']],
 [[.62,'wink'],[1.33,'hop'],[2.12,'wave'],[4.76,'peek'],[6.5,'laugh'],[8.08,'shake'],[9.55,'shy'],[10.87,'wink'],[12.89,'peek'],[14.8,'hop'],[16.13,'shock'],[17.35,'laugh'],[18.89,'clap'],[20.34,'shy'],[22.28,'bow'],[24.04,'wave'],[24.7,'hop']]
];
const answer={rice:'hop',peek:'shy',wave:'wink',wink:'shy',bow:'bow',hop:'clap',shy:'peek',shake:'shock',clap:'hop',laugh:'laugh'};
const glances=[
 [[0,.31,-.1,-.17],[.49,-.15,-.15,-.34],[1.37,.1,.08,.42],[1.95,.93,-.08,.24],[2.6,.25,-.2,-.28],[3.45,-.16,-.17,.23],[4.27,-.8,.23,-.35],[4.95,.1,-.23,.06],[5.48,.67,-.07,.3],[6.38,-.31,-.24,-.36],[7.7,.87,-.09,.22],[8.73,.35,.28,-.26],[9.37,.94,-.13,.52],[10.17,.29,.18,.04],[11.11,.77,.09,.18],[16.08,.77,-.75,-.12],[17.12,.96,.13,.19],[18.56,.3,-.21,-.18],[19.93,-.06,.25,.11],[20.32,.87,.06,.47],[21.65,.1,-.23,-.12],[23.79,.19,-.13,-.44],[25.34,.15,-.1,-.11]],
 [[0,-.85,-.01,-.27],[.63,-.25,-.2,.24],[1.6,-.11,-.28,.24],[2.68,.28,.1,.43],[3.44,-.81,.17,-.2],[5.23,-.23,.18,.29],[6.01,-.97,-.09,-.34],[7.36,-.57,.06,-.06],[7.96,.25,.1,.25],[8.8,.84,-.12,.55],[9.29,.14,-.3,-.14],[10.12,-.64,.1,-.37],[10.83,.03,-.01,-.24],[11.46,-.85,.27,-.23],[16.14,-.75,-.65,.05],[17.38,-.82,.11,-.33],[18.44,-.43,.03,.14],[19.99,-.07,.16,-.12],[20.53,-.79,.08,-.48],[21.84,-.2,-.13,.18],[23.37,-.09,-.22,.13],[24.07,.3,.14,.36],[25.42,-.79,.07,-.24]]
];
const phrases=[[[.3,1.39],[2.26,2.78],[3.73,4.64],[4.8,5.43],[5.63,6.65],[6.81,7.55],[11.73,12.56],[12.88,13.47],[18.57,19.47],[21.13,21.91],[23.42,24.85]],[[1.4,2.16],[2.4,3.31],[6.53,7.07],[7.69,8.62],[8.83,9.49],[9.76,10.65],[10.78,11.45],[13.51,14.39],[14.68,15.38],[17.18,18.37],[19.53,20.34],[21.35,21.98],[23.67,24.61]]];
function words(time,i){
 let a=0,r=0,s=0,k=0;
 for(let [b,e] of phrases[i])if(time>=b&&time<e){
  const t=time-b,u=t*(i?5.15:4.71)+.097*sin(t*17.1)+i*.11,j=Math.floor(u),v=u-j;
  let end=span(time,b,e,.07,.078);
  a=end*(.12+.75*(1-.22*sin(j*4+b))*sin(PI*v)**1.36);
  r=.72*sin(j*4+2*b);s=bell(v,.14,.15)*.55;k=bell(t,.17,.12)+.7*bell(t,.66,.12);
 }
 return [a,r,s,k]
}
function orb(t){
 let v=sat((t-11.46)/4.6),x=sin(v*PI*3.56)*.57*(1-.6*v),y=.78-v*.46-.157*abs(sin(PI*v*2.5));
 return {x,y,size:span(t,11.46,16.15,.37,.099),burst:sat((t-16.05)/1.32)}
}
function create(i){
 const p=Rig.pose(),speeds={},levels={},br=[2.09,2.4,4.84,7.66,10.8,12.32,15.94,19.88,21.65,24.64];
 p.i=i;let phase=i*Math.PI,unheard=0,lastLook=0,turn=-1;
 function update(dt,t,clock,o,events){
  const s=i?1:-1,hero=(o.cast==='duo'?o.lead:o.cast)===(i?'alpha':'mio'),sample=o.demo;
  const id=o.slots?.[i]??i;
  const tempo=[1,.963,1.08,1.05,.88,.92,1,.96,.94,1.12,1.1,1.1,.9,.94,.87,.95,1.08,1.06,.92,.94,1.08][id]||1;
  let u=t*tempo+i*2.25+id*.38;
  // Stiff gaze springs, then eye and head rotation, a softer shoulder joint and a long tail.
  function spring(key,target,w=15,z=.82,src=levels){
   if(!(key in src))src[key]=0;
   const v=(speeds[key]||0)+(w*w*(target-src[key])-2*z*w*(speeds[key]||0))*dt;
   speeds[key]=v;return src[key]+=v*dt
  }
  function move(key,target,w,z){return spring(key,target,w,z,p)}
  let target=o.stride??(hero&&!sample?o.drive||0:0);
  if(o.stopped?.[i])target=0;
  let speed=move('speed',target,23,.93),pace=abs(speed),run=sat((pace-.39)/.58),walk=sat(pace*2.28);
  phase+=(1.19+1.29*run+.14*tempo)*2*PI*dt*sat(pace*4);
  p.phase=phase; const swing=sin(phase)*walk,thump=cos(phase*2)*walk;
  let gx=.14*sin(u*1.42),gy=.07*sin(u*2.31)-.08,lean=.08*sin(u*1.5);
  let talk=0,round=0,accent=0,sizzle=0,volume=o.voice,blink=0;
  if(sample){
   for(let [a,x,y,r] of glances[i])if(clock>=a){gx=x;gy=y;lean=r}
   if(clock>11.46&&clock<16.12){
    const ball=orb(clock);
    gx=sat(ball.x-s*.83,-1,1);gy=sat((ball.y-.47)*3.4,-1,1);lean=gx*.3
   }
   [talk,round,sizzle,accent]=words(clock,i);
  }else if(hero){
   if(o.look){gx=sat(o.look.x,-1,1);gy=sat(o.look.y,-1,1);lean=sat(o.look.tilt||0,-1,1)*.96+.1*gx}
   if(volume!=null){talk=sat(volume);round=o.shape?.round??.54*sin(t*13.9);sizzle=o.shape?.sizzle||0;accent=o.shape?.accent??talk*.73}
  }else{
   const listen=spring('listen',volume!=null&&volume>.12?1:0,7);
   let focus=span(u%7,.65,5.8,.55,.59);
   gx=-s*(.28+.53*max(listen,focus));lean=gx*.3;
   gy+=listen*.25*bell(t%1.9,1.32);
   unheard+=dt;if(!volume)unheard=0;
  }
  for(let a of br)blink=max(blink,bl((t*(i?1.043:1)+i*1.23)%26,a));
  let expr=!sample&&hero?o.mood:'smile',intents=sample?leadCues[i]:events;
  const level=(name)=>expr===name?1:0;
  let meal=id===0&&sample?clock-10.76:-1,wink=0,bow=0,shy=0,shake=0,wave=0,flutter=0,hop=0,land=0,laugh=0,ripple=0,clap=0,beat=0,peek=0,shock=level('shock'),joy=level('joy'),love=level('love'),pout=level('pout'),sleep=level('sleepy'),tears=level('tears');
  if(sample){
   love=span(clock,19.88+.23*i,21.89,.32,.35);
   if(i)pout=span(clock,8.12,9.41,.22,.28);
   if(!i)tears=.8*span(clock,9.56,10.54,.23,.32);
   sleep=span(clock,3.07+i*.09,3.64,.2,.26);
  }
  p.waveAge=-1;p.clapAge=-1;p.clapPressure=0;p.clapKick=0;
  for(let [at,action] of intents){
   let a=(sample?clock:t)-at;
   if(a<0||a>4.8)continue;
   switch(action){
    case 'rice':if(id===0)meal=a;break;
    case 'wink':wink=max(wink,span(a,.033,.745,.125,.22));break;
    case 'wave':{
     const amount=span(a,0,1.82,.38,.42);
     if(amount>=wave){p.waveAge=a;wave=amount}
     flutter=sin((a-.34)*12.3+.31*sin(6*a))*wave*span(a,.22,1.62,.24,.31);break
    }
    case 'bow':bow=max(bow,span(a,0,1.28,.43,.45));break;
    case 'hop':{const h=sat((a-.18)/.54);hop=max(hop,4*h*(1-h));land=max(land,bell(a,.12,.089)*.59+bell(a,.78,.087));break}
    case 'shy':shy=max(shy,span(a,0,1.45,.29,.36));break;
    case 'shake':shake=sin(a*15)*span(a,0,1.07,.15,.19);break;
    case 'clap':{
     if(id<21||id>23){
      clap=span(a,0,1.3,.2,.23);beat=clap*(.5+.5*cos((a-.23)*16.4));break
     }
     const lift=span(a,0,1.51,.329,.332);
     if(lift<=clap)break;
     clap=lift;
     // Quick strikes, a short compression, then a trailing recoil. The
     // quieter last beat leads into a different path back down to rest.
     const phrase=[[.408,.75,1.105],[.422,.762,1.122],[.393,.712,1.068]][id-21];
     let pulse=0,bounce=0;
     for(let n=0;n<3;n++){
      // Let the hands accelerate into the beat. Give the fabric a few
      // more frames to settle as the wrists ease back out to the next arc.
      const elapsed=a-phrase[n],close=sat(1+elapsed/.100);
      const strike=close*close*(1.26-.26*close);
      const rebound=n<2?phrase[n+1]-phrase[n]-.128:.162;
      const release=sat((elapsed-.028)/rebound);
      pulse=max(pulse,strike*(1-release)**2);
      bounce+=bell(elapsed,.032,.048)*(n===2?.7:1)
     }
     p.clapAge=a;p.clapPressure=pulse;p.clapKick=bounce;
     beat=lift*bounce;
     break
    }
    case 'laugh':laugh=span(a,0,1.66,.23,.62);ripple=bell(a,.26,.106)+.83*bell(a,.55,.105)+.56*bell(a,.86,.119)+.18*bell(a,1.19,.095);break;
    case 'peek':peek=span(a,0,.93,.21,.29);break;
    case 'shock':shock=max(shock,span(a,0,.87,.082,.34));break;
   }
  }
  if(hero&&!sample&&o.look?.blink>.1)blink=max(blink,sat(o.look.blink));
  if(o.cast==='duo'&&!sample){
   let connect=span(t%8,2.3+i*.32,5.8,.35,.54);
   for(let [at] of events)connect=max(connect,span(t-at,-.21,2.24,.24,.51));
   if(!hero||!o.look){gx=mix(gx,-s*.82,connect);lean=mix(lean,-s*.25,connect)}
   if(!hero&&o.mood==='love'){shy=max(shy,.81*connect);joy=max(joy,.28*connect)}
  }
  if(abs(lastLook-gx)>.92&&t-turn>1.65)turn=t;
  lastLook=gx;blink=max(blink,bl(t,turn));
  if(o.asleep){sleep=1;gx=0;gy=.6;lean=s*.4}
  const rice=span(meal,0,4.58,.29,.39);
  p.meal=meal;
  if(rice>.02){
   const scoop=span(meal,.12,1.29,.29,.43)+span(meal,1.95,2.99,.34,.39);
   const bite=span(meal,1.06,1.67,.11,.19)+span(meal,2.79,3.37,.11,.19);
   const chew=span(meal,1.26,1.96,.10,.12)+span(meal,2.98,3.91,.12,.18);
   const delight=span(meal,3.7,4.43,.24,.21);
   gx=mix(gx,-.16*scoop,rice);gy=mix(gy,.66*scoop-.1*delight,rice);lean=mix(lean,-.16*scoop+.25*delight,rice);
   blink=max(blink,bite,delight);shy*=1-rice;wave*=1-rice;clap*=1-rice;
   ripple+=.41*chew*sin(meal*18)+delight*.4;love=max(love,delight*.76);
  }
  let close=max(blink*(1-ease(wink*4)),.98*bow,ease((laugh-.29)*1.72),.58*land,o.asleep?1:sleep*.14);
  gx=mix(gx,.87*Math.sign(speed),walk*.88);lean+=speed*.32;
  move('rice',rice,23);move('wave',wave,24);move('clap',clap,28);move('contact',beat,48,.82);move('laugh',laugh,23);
  blink=max(blink,close);
  p.t=t;
  move('wink',wink,44);move('bow',bow,21);move('joy',max(.43*laugh,joy,hop*.36),17);
  move('shy',shy,18);move('sleepy',sleep,17);move('shock',shock,25,.64);
  move('love',love,22);move('pout',pout,22);move('tears',tears,18);
  move('stars',max(hop,clap*.77,peek),24);move('accent',accent,21);
  move('left',1-max(close,!i?wink:0),54);move('right',1-max(close,i?wink:0),54);
  let micro=sin(u*27)*.009+.027*sin(u*5.32);
  let X=sat(gx+.74*shake-.36*s*peek+.07*micro,-1,1),Y=sat(gy+.21*shy+.76*bow+.22*sleep-.32*shock+.29*land,-1,1);
  move('gx',X*1.16+micro,39,.86);move('gy',Y+.032*sin(u*6),41,.84);
  move('yaw',.85*X+micro+.08*sin(u*1.39),14.7,.7);
  move('pitch',.78*Y+.115*sin(3.1*u)-.19*accent+.17*ripple-.1*laugh+.13*beat+.036*thump,16.8,.74);
  move('roll',sat(lean+s*(.46*wave-.47*wink-.34*shy+.31*sleep-.53*peek+.23*laugh)+.21*shake-.18*p.yaw+.073*sin(u*2.04),-1,1),13.9,.69);
  move('body',p.yaw*.73+p.roll*.25+s*(wave*.29-.19*shy)+.11*sin(u*2.64),9.4,.79);
  move('brow',.33*p.yaw+s*(wink+.91*peek)+.21*sin(3.1*u),14);
  const flight=run*max(0,-cos(phase*2)-.28)*1.34;
  p.air=hop;p.jump=hop*(i?98:92)+flight*23;
  move('bob',4.6*sin(2.8*u)-7*accent-13*ripple+thump*(13+12*run)+25*p.bow+41*land+15*shy-9*beat-17*shock,33,.71);
  move('step',p.body*16+s*15*hop+9*swing+12*speed,9.1,.75);
  move('skirt',p.body+.18*speeds.body+.65*swing+.28*sin(2*u)-s*hop*.48,10,.5);
  move('hair',-.27*speed+.18*swing-.38*p.body+.095*speeds.roll+.066*speeds.yaw+.12*sin(u*2.71),9,.52);
  move('tail',-.19-.11*run+.09*swing+.17*sin(u*(i?3.86:2.39))+.064*cos(u*4.8)+.063*speeds.body-.19*wave-.25*shock-.15*hop+sleep*.13+.13*land,8.1,.49);
  p.hair=sat(p.hair,-.72,.72);p.tail=sat(p.tail,-.65,i?.015:.042);
  move('ear',-.16*shock+.12*shy+.15*sleep+.093*p.bow+.04*sin(u*3.2)+.015*speeds.pitch-.066*accent,17.5,.55);
  move('flick',-.19*bell(u%4.65,1.33,.077)+.08*bell(u%4.65,1.42,.088)-.13*wink+.084*flutter,26,.43);
  move('tuft',-.039*sin(3.5*u)+.038*speeds.pitch-.21*sleep+.093*shock+.075*ripple-.045*speeds.roll,12,.49);
  p.tuft=sat(p.tuft,-.24,.19);
  let open=sample?((id>=21&&id<=23?0:.06)+.21*wave):hero&&volume==null?(id>=21&&id<=23?0:.345+.075*sin(2.1*u)+.046*sin(id*2.54+1.6*t)):0;
  if(sample&&clock<.8&&(id<21||id>23))open=.86-.69*ease(clock/.8);
  open=max(open*(1-.96*wink),talk*(1-.7*sizzle),.72*shock,.78*hop,.68*joy+.045*sin(3*u)*joy,.39*laugh+.54*ripple,.45*love,.22*peek,.34*clap,.21*walk);
  if(talk<.06&&wink>0)open*=1-.98*wink;
  move('jaw',sat(open*(1-.96*pout)*(1-.7*tears)*(1-.9*sleep)*(1-.81*shy)*(1-.72*bow)),44,.92);
  move('round',round*sat(talk*3)+.13*peek+.36*sleep+.33*tears,32);
  move('sizzle',sizzle,42);
  for(let k=0;k<2;k++){
   const dir=k?1:-1,active=dir===s?1:0,arm=p.arms[k];
   function limb(key,val){arm[key]=spring(key+k,key==='y'?sat(val,-99,45):val,24,.72)}
   const pump=dir*swing*(1-max(wave*active,shy,clap,bow)),train=walk*(1-max(wave*active,shy,clap,bow));
   limb('x',dir*(active*(60*wave+16*flutter)+16*hop-55*shy-(51*clap+43*beat)+25*shock-25*laugh-13*love+2*sin(3*u+k)-9*train)+pump*(20+18*run)*Math.sign(speed));
   limb('y',-active*(91*wave-8*flutter)-82*shy-45*shock-78*hop-23*laugh-10*ripple-29*clap-9*beat+13*bow-18*love-5*accent+3*sin(3*u+k)+pump*(20+15*run)+12*train);
   limb('r',dir*(active*(.56*wave+.54*flutter)+.31*hop-.34*shy-.44*clap-.16*beat-.18*laugh+.24*pump));
   limb('z',max(active*wave,shock,hop,shy))
  }
 }
 return {p,update,brake(){p.speed=0;speeds.speed=0}};
}
window.Motion={create,answer,orb,span,ease,period:26};
})();

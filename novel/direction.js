// Acting notes for a beat. Glance, turn, vocal energy and follow-through
// are independent of the gesture. The pose springs carry over between lines.
const direction={
 smile:['Soft smile','smile','',.04,0,.06,.85],
 wave:['Hello','joy','wave',-.09,-.07,-.07,1],
 wink:['Wink','smile','wink',0,0,.18,.85],
 joy:['Joy','joy','',.04,-.12,.16,1],
 laugh:['Laugh','joy','laugh',-.08,.09,-.13,1],
 shy:['Shy','smile','shy',-.25,.22,-.12,.45],
 shock:['Astonished','shock','',0,.16,0,.55],
 sleepy:['Sleepy','sleepy','',.12,.09,.05,.45],
 love:['In love','love','',.03,-.08,.26,.71],
 pout:['Pout','pout','',-.27,-.03,-.2,.66],
 tears:['Tears','tears','',.04,.24,.06,.36],
 bow:['Bow','smile','bow',0,0,0,.7],
 shake:['Disbelief','pout','shake',.15,0,.13,.7],
 clap:['Applause','joy','clap',.04,-.11,-.07,1],
 relief:['Relieved','smile','bow',.11,.04,-.24,.56],
 grin:['Mischief','joy','wink',-.26,.07,-.3,.98],
 wistful:['Wistful','smile','',.55,.09,.25,.47],
 bashful:['Blushing','love','shy',.34,.08,-.06,.46],
 curious:['Curious','smile','peek',.18,.04,.46,.72],
 tease:['Teasing','smile','wink',.24,.12,-.45,.88],
 proud:['Proud','smile','',-.17,-.38,.06,.95],
 surprise:['Double take','smile','shock',.35,.13,.18,.95],
 adoring:['Adoring','love','',-.1,.13,-.32,.66],
 fluster:['Flustered','love','shake',-.44,.18,.22,.88],
 sigh:['Sigh','sleepy','bow',.24,.08,.04,.32],
 beam:['Beaming','joy','laugh',.16,-.2,.12,1]
}
function direct(act,age,t,spoken){
 const [label,mood,action,x,y,tilt,energy]=direction[act]||direction.smile
 const settle=Math.max(0,1-Math.max(0,age-.36)*1.1)
 const keep=act==='wistful'||act==='shy'||act==='tease'||act==='proud'
 const follow=keep?1:.48+.52*settle
 const look={x:x*follow+.062*Math.sin(t*.9),y:y*follow+.031*Math.cos(t*1.9),tilt:tilt+.062*Math.sin(t*1.8)}
 const voice=spoken?energy*(.13+.32*Math.sin(t*13)**2)*(.76+.24*Math.cos(t*7)):0
 const events=action?[[t-age,action]]:[]
 // A beat of eye contact before the second reaction.
 if(act==='fluster')events.push([t-age+.93,'shy'])
 if(act==='surprise')events.push([t-age+.77,'peek'])
 if(act==='beam')events.push([t-age+.91,'clap'])
 if(act==='adoring')events.push([t-age+.47,'shy'])
 if(act==='proud')events.push([t-age+.51,'wink'])
 if(act==='tease')events.push([t-age+.77,'peek'])
 const blink=act==='relief'?Math.max(0,1-Math.abs(age-.9)*3):0
 look.blink=blink
 return {look,voice,mood,events}
}
// These changes use the existing iris, eyelid, blush and mouth layers.
// Never shift the positions of the eyes, lip centre or jaw contour.
function finishPose(p,act,age){
 const q={...p}
 const u=Math.min(1,age*5)
 function soften(amount){q.left*=1-amount*u;q.right*=1-amount*u}
 if(act==='wistful'){soften(.22);q.sleepy=Math.max(q.sleepy,.45*u);q.brow-=.38*u}
 if(act==='sigh'){soften(.33);q.round=Math.max(q.round,.82*u)}
 if(act==='proud'){soften(.12);q.brow+=.32*u;q.jaw=Math.max(q.jaw,.24*u)}
 if(act==='tease'){soften(.21);q.brow+=.42*u}
 if(act==='relief'){soften(.11);q.jaw=Math.max(q.jaw,.31*u)}
 if(act==='bashful'||act==='adoring')soften(act==='bashful'?.19:.12)
 if(act==='grin'){soften(.16);q.jaw*=.8}
 if(act==='beam'){q.stars=Math.max(q.stars,.83*u);q.jaw=Math.max(q.jaw,.84*u)}
 if(act==='curious'){q.brow+=.4*u;q.round=Math.max(q.round,.9*u);q.jaw=Math.max(q.jaw,.26*u)}
 return q
}

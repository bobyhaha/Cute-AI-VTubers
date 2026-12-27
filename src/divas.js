;(()=>{
 'use strict';
 const {abs,cos,min,max,sin,PI,sign}=Math,{sat,mix,ramp,oval,wash,star}=Rig;
 const sheets=[
 {cx:512,cy:221,scale:.995,neck:283,knee:1256,shoe:1529,shade:'#d7cbea',inner:'#9e8eb4',skin:['#bf8293','#dea9b4','#f3cdd1','#fce2e4'],
 legs:['M389 1275 L420 1305 L420 1384 L426 1407 L428 1444 L439 1496 L427 1536 L353 1536 L366 1464 L368 1435 L376 1316Z','M616 1275 L638 1305 L633 1371 L641 1427 L655 1474 L660 1535 L569 1535 L584 1431 L592 1367 L592 1303Z']},
 {cx:514,cy:201,scale:.983,neck:267,knee:1073,shoe:1526,shade:'#c75227',inner:'#792b20',skin:['#bc807a','#e7b1a3','#f8d1bd','#fde3d4'],
 legs:['M400 1082 Q435 1087 471 1089 L481 1122 L465 1528 L344 1535 L351 1175Z','M550 1088 Q582 1084 624 1081 L673 1130 L699 1535 L568 1535 L542 1160Z']},
 {cx:512,cy:221,scale:1.023,neck:286,knee:1006,shoe:1524,shade:'#7355b1',inner:'#322468',skin:['#be7d89','#e6a9af','#f8c8c7','#fddfdb'],
 legs:['M374 806 L393 812 L403 811 L419 813 L424 799 L437 799 L444 813 Q466 817 472 813 L486 815 L494 819 Q507 829 507 891 L488 1535 L301 1535 L276 1033 L357 924 Q401 881 374 806Z','M524 818 L538 816 L543 807 L556 807 L567 791 L580 795 L595 777 L601 764 L613 774 L635 767 L648 757 L649 815 L639 849 L655 910 L665 965 L685 996 L713 1533 L540 1533 L516 1003Z']}
 ];
 function ctx(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
 function pivot(c,x,y,angle=0,dx=0,dy=0,z=1,h=1){c.translate(x+dx,y+dy);c.rotate(angle);c.scale(z,h);c.translate(-x,-y)}
 function layer(img,path,x,y,w,h){
  const a=ctx(w,h);a.translate(-x,-y);a.clip(new Path2D(path));a.drawImage(img,0,0);return c=>c.drawImage(a.canvas,x,y)
 }
 function paint(c,path,col){c.fillStyle=col;c.fill(new Path2D(path))}
 // The face already carries the color of the light. Match only exposed skin
 // in the body art before cutting the moving pieces. No per-frame readback.
 function matchLight(c,i){
  // x, y, width, height, RGB correction. Reflect each region for the other side.
  const regions=[
   [[373,324,95,111,0,0,3],[390,576,56,73,0,0,3],[274,597,73,98,0,1,4],
    [204,720,80,122,0,0,3],[367,1270,64,216,1,1,4]],
   [[206,755,79,125,1,4,2]],
   [[369,324,89,74,0,1,4],[424,485,88,128,0,1,4],[209,697,92,125,0,1,4],
    [353,757,147,506,0,1,4]]
  ][i];
  for(const [x,y,w,h,dr,dg,db] of regions)for(const side of [-1,1]){
    const left=side<0?x:1024-x-w;
    const pixels=c.getImageData(left,y,w,h),d=pixels.data;
    let mask;
    if(i===2&&y===757){
      // Scalloped hem, garter, and star brooch share the skin's pink highlights.
      const stencil=ctx(w,h);stencil.translate(-left,-y);
      paint(stencil,sheets[i].legs[side<0?0:1],'#fff');
      if(side>0){
        stencil.globalCompositeOperation='destination-out';
        paint(stencil,'M523 865 Q568 834 597 842 L608 820 L620 842 H650 V1000 H610 V951 L577 932 L585 897 L566 881 Q548 884 531 899Z','#fff')
      }
      mask=stencil.getImageData(0,0,w,h).data
    }
    for(let n=0;n<d.length;n+=4){
     const r=d[n],g=d[n+1],b=d[n+2];
     if(!d[n+3]||r<200||r-g<8||r-b<8||abs(g-b)>18)continue;
     if(mask&&mask[n+3]<200)continue;
     if(y===697||y===755){
      const v=left+n/4%w,u=side<0?v:1024-v;
      if(y+Math.floor(n/(4*w))<(i===1?759+.49*abs(u-263):696+.84*abs(u-281)))continue
     }
     // Let ink, metallic trims, lace and the specular glints pass through.
     const a=sat((r-200)/40)*sat((min(r-g,r-b)-8)/9)*sat((18-abs(g-b))/7)
              *sat((88-r+g)/24);
     d[n]+=a*dr;d[n+1]+=a*dg;d[n+2]+=a*db
    }
    c.putImageData(pixels,left,y)
  }
 }
 // At the crossing the wing is in front of the tail; the long hair
 // covers both roots. Trace those three boundaries in atlas coordinates.
 const wingRight='M677 198 H780 L828 302 L847 323 L882 353 L919 410 L951 495 L950 511 C963 537 972.4 566 978.1 585 L990 620 L983 637 L972.5 631 L971.5 594 C964 571 951 548 938.7 533.4 L922 530 L888 570 L861 611 L858 576 L837 543 L799 519 Q828 497 820 468 C811 428 752 423 733 416 Q746 382 721 363 L717 314 L711 276 L673 246 L661 225Z';
 const tailMask='M799 237 H1024 V583 L980 583 L967.5 607 L970 619 L1006 674 L878 715 C875 688 855 675 839 669 Q861 651 854 618 L882 589 L939 534 L952 512 L931 425 L882 368 L834 312 L804 274Z';
 function dragonTail(body,img){
  const tail=ctx(240,510);
  tail.translate(-786,-222);
  tail.save();tail.clip(new Path2D(tailMask));tail.drawImage(img,0,0);
  tail.globalCompositeOperation='destination-out';paint(tail,wingRight,'black');tail.restore();
  // Continue the scales concealed by the wing's leading edge so either
  // appendage can swing independently without revealing a hole.
  const bridge='M954 509 Q947 525 936 540 C953 555 963 581 971 599 Q976 590 979 581 C971 552 960 522 954 509Z';
  const g=tail.createLinearGradient(938,523,977,584);
  ['#dacbe9','#fef8ff','#fdfbff','#dac5e4','#b69acb'].forEach((v,j)=>g.addColorStop(j/4,v));
  paint(tail,bridge,g);
  function line(d,col,width){
   tail.strokeStyle=col;tail.lineWidth=width;tail.stroke(new Path2D(d))
  }
  line('M955 509 Q948 525 936 541 M979 580 Q976 589 970 600','#715d91',1.75);
  tail.save();tail.clip(new Path2D(bridge));
  line('M964 514 Q953 536 938 557 M933 553 Q938 536 960 529 Q971 538 974 557 M934 561 Q949 544 975 544 M944 562 Q964 560 982 573 M958 548 Q950 537 945 536 M953 555 Q965 563 967 587 M954 602 Q974 590 978 565','#a48bb776',1.52);
  line('M955 515 Q947 531 938 541 M961 548 Q952 549 949 551','#fffaffb5',1.8);
  tail.restore();
  // The cut ends just inside the swept lock. Extend the hidden root
  // underneath the lock to cover its full arc on landings and turns.
  tail.save();tail.globalCompositeOperation='destination-over';
  tail.clip(new Path2D('M849 622 L867 620 L898 705 L875 720 L832 673Z'));
  tail.drawImage(tail.canvas,776,222);tail.restore();
  body.save();body.globalCompositeOperation='destination-out';paint(body,tailMask,'black');body.restore();
  // Both masks cross outside the silhouette in this region. Remove the
  // antialiased one-pixel remnants left by their intersection.
  body.clearRect(884,227,140,477);
  return c=>c.drawImage(tail.canvas,786,222)
 }

 // Gemini's tail crosses the hair, then turns down beside the overskirt.
 // Keep its root painted in the original layer. Only separate the free curve.
 function catTail(body,img){
  const cut='M840 857 L852 856 L859 858 L878 856 L895 857 L910 864 L928 868 L950 863 L996 911 L996 1066 H886 L879 961 L872 927 L872 912 L862 909 L858 911 L851 908 L840 909Z';
  const fur=layer(img,cut,840,850,155,220);
  body.save();body.globalCompositeOperation='destination-out';
  body.beginPath();body.rect(844,850,154,220);body.clip();
  paint(body,cut,'black');body.restore();
  // Continue a few pixels of the occluded lock under the moving fur edge.
  body.save();body.clip(new Path2D('M844 855 H879 Q870 869 871 891 L871 914 L844 911Z'));
  body.drawImage(img,844,853,36,2,844,855,36,30);
  body.drawImage(img,844,915,31,4,844,882,31,31);
  body.restore();
  // The bend keeps its entire root column fixed. The tuft lags the bend,
  // sharing the same coordinates at the joint. Motion supplies the spring
  // displacement from jumps, changes in direction and other gestures.
  const upper=ctx(155,80),lower=ctx(155,145);
  upper.translate(-840,-850);fur(upper);
  lower.translate(-844,-928);fur(lower);
  return (c,p,walk)=>{
   const t=p.t*2.28,drift=p.tail+.19;
   const bend=sat(.16*sin(t)+.042*sin(2*t-.4)+.26*drift+.06*walk*sin(p.phase-.53),-.28,.24);
   const sway=sat(-.28*sin(t-.63)-.085*sin(2*t-1.67)-.34*drift+.12*walk*cos(p.phase-.72),-.28,.40);
   c.save();
   c.translate(844,928);
   c.transform(1,bend,0,1,0,0);
   c.drawImage(upper.canvas,-4,-78);
   c.transform(1,0,sway,1,0,0);
   c.drawImage(lower.canvas,0,0);
   c.restore()
  }
 }
 function make(img,id,painted,laugh,blink){
  let i=id-21,q=sheets[i],body=ctx(1024,1536);body.drawImage(img,0,0);
  matchLight(body,i);
  // The idle sleeve caches a rectangle including the hair. Take out
  // both rear pieces first or the original wing reappears at y=534.
  const tail=i===0?dragonTail(body,img):null;
  if(tail){
   body.save();body.globalCompositeOperation='destination-out';paint(body,wingRight,'black');body.restore()
  }
  const arms=window.AdultArms?.make(body,body.canvas,i);
  const head=DivaFace.make(i,painted,laugh,blink);
  // Keep the full neck and the long hair under the separately painted head.
  const neck=q.neck,origin=q.cx;
  // Borrow only hair behind the pendants. Keep the whole neckline, shoulders
  // and both original locks on the dress. Fade from the tip down each lock.
  const rear=ctx(220,332);
  rear.save();rear.translate(-512,0);
  const mask=[
   'M564 72 H714 V332 H573 L584 264Z',
   'M546 72 H708 V331 H555 L544 219Z',
   'M566 75 H695 L637 221 L607 267 L580 282 L557 244Z'
  ][i];
  rear.save();rear.clip(new Path2D(mask));rear.translate(i===1?1011:1024,0);rear.scale(i===1?-.96:-1,1);
  rear.drawImage(img,0,0);rear.restore();rear.restore();
  const end=[301,286,245][i];
  const alpha=rear.getImageData(0,end,220,332-end);
  const under=i===1?body.getImageData(512,end,220,332-end):null;
  for(let n=3;n<alpha.data.length;n+=4){
    const x=n%880/4;
    const u=sat(Math.floor(n/880)/(i===1?mix(35,26,sat((x-112)/35)):i===0?27:33));
    const a=u*u*(3-2*u);
    if(i===1&&x>134&&x<192&&alpha.data[n]<128)under.data[n]*=a;
    alpha.data[n]*=1-a
  }
  rear.putImageData(alpha,0,end);
  if(i===1)body.putImageData(under,512,end);
  body.save();body.clip(new Path2D(mask));body.clearRect(512,0,220,end);body.restore();
  body.drawImage(rear.canvas,512,0);
  for(const k of [-1,1]){
    body.save();body.translate(512,0);body.scale(k,1);
    if(!i){
     const fill=ctx(74,92);
     fill.drawImage(img,403,250,62,39,0,0,74,92);
     fill.globalCompositeOperation='destination-out';
     fill.fillStyle=ramp(fill,47,88,'#0000','#000');fill.fillRect(0,47,74,45);
     body.clip(new Path2D("M50 182 L123 193 Q102 236 116 261 Q86 283 49 277Z"));
     body.drawImage(fill.canvas,50,195)
    }else if(i===1){
     if(k>0)body.translate(5,0);
     // An uninterrupted strand under the articulated earrings.
     body.clip(new Path2D("M49 216 Q66 222 62 246 L59 292 Q53 281 52 271 L48 258Z"));
     body.drawImage(img,462,244,9,50,47,213,17,80)
    }
    body.restore()
  }
  body.save();body.globalCompositeOperation='destination-out';
  paint(body,[
   'M318 0 H715 V264 Q664 271 641 278 Q628 269 620 227 Q604 179 581 171 Q521 122 416 174 Q398 262 383 278 Q355 272 317 264Z',
   'M318 0 H725 V231 L651 225 Q632 189 610 171 Q523 131 417 166 Q388 198 372 224 L316 231Z',
   'M318 0 H715 V237 L647 234 Q622 214 603 164 Q512 119 413 159 Q397 208 378 234 L316 239Z'
  ][i],'#000');
  paint(body,[
   'M440 122 H592 L562 261 Q514 327 456 262Z',
   'M429 117 H590 L560 244 Q512 304 467 247Z',
   'M419 124 H601 L559 265 Q513 333 464 266Z'
  ][i],'#000');
  // Keep the collar's painterly edge intact beneath the changing chin angle.
  paint(body,[
   'M489 255 H535 V289 Q528 289 524 293 Q518 291 512 302 Q506 291 500 293 Q496 289 489 289Z',
   'M490 242 H539 V279 Q530 277 529 279 L529 285 Q518 283 518 286 L517 296 H514 L511 286 Q511 283 502 285 L501 279 Q501 277 490 279Z',
   'M490 264 H534 V294 Q528 293 526 296 Q518 296 513 305 Q505 296 500 296 Q495 293 490 294Z'
  ][i],'#000');body.restore();
  const collar=i===0?305:i===1?299:308;
  body.save();body.globalCompositeOperation='destination-over';
  const neckLayer=ctx(1024,340);
  const shade=ramp(neckLayer,neck-14,neck+16,...q.skin),half=[24.5,26,23.5][i];
  neckLayer.fillStyle=['#764d68','#75423b','#774052'][i];
  neckLayer.fillRect(origin-half,neck-56,half*2,collar-neck+56);
  neckLayer.fillStyle=shade;neckLayer.fillRect(origin-half+1.45,neck-55,half*2-2.9,collar-neck+55);
  body.drawImage(neckLayer.canvas,0,0);
  for(let j=0;j<2;j++){
    body.save();body.translate(512,0);body.scale(j?1:-1,1);
    body.drawImage(img,i===0?444:i===1?462:442,i===1?250:267,i===1?9:17,31,23,183,49,116);
    body.restore()
  }
  paint(body,'M439 183 L576 180 L573 293 L440 293Z',ramp(body,195,297,q.shade,q.inner));body.restore();
  const legs=q.legs.map((path,k)=>{
   const y=i===2?752:q.knee;
   let foot=layer(body.canvas,path,k?508:277,y,235,1536-y);
   body.save();body.globalCompositeOperation='destination-out';paint(body,path,'black');body.restore();
   return foot
  });
  // Lining beneath the gown, independent of heel travel.

  const wing=i===0?['M0 185 H341 L363 235 Q311 247 302 322 L290 352 Q245 435 276 458 L268 551 L0 661Z',wingRight]:[];
  // Sway only the wing tips, anchored near the roots.
  let tips=wing.map((p,k)=>{
    let art=layer(img,p,k?653:0,188,375,541);
    if(k){
     const skin=ctx(375,541);
     skin.translate(-653,-188);art(skin);
     skin.globalCompositeOperation='destination-over';
     paint(skin,'M717 369 L744 355 L772 412 L824 464 L827 508 L812 516 L783 514 L720 440Z',ramp(skin,360,519,'#b299cf','#dac7ed','#f4e9fd'));
     art=c=>c.drawImage(skin.canvas,653,188)
    }
    if(!k){body.save();body.globalCompositeOperation='destination-out';paint(body,p,'black');body.restore()}
    return art
  });
  return {i,q,img,arms,head,legs,tips,tail,catTail:i===2?catTail(body,img):null,body:body.canvas}
 }
 function draw(c,r,p){
  const {q,i}=r,spd=abs(p.speed),walk=sat(spd*2.27),run=sat((spd-.44)/.56),ph=p.phase;
  const flight=run*max(0,-cos(2*ph)-.28)*1.34;
  let direction=sign(p.speed),knee=i===2?1004:q.knee;
  const bounce=p.bob*.27+cos(2*ph)*walk*4,tilt=.012*p.body+.026*p.speed;
  c.save();c.translate(522+p.step,1202-p.jump);c.scale(.778,.778);c.translate(-q.cx,-q.shoe);
  const hip=i===2?803:knee,torsoY=bounce-2.6*p.accent;
  c.translate(0,torsoY);
  if(!i)for(let x of [396,613])oval(c,x,1381,64,111,ramp(c,1260,1492,'#756487','#b8a5ce','#dbd1e9'));
  for(let j=0;j<2;j++){
   const s=j?1:-1,x=q.cx+s*(i===0?109:i===1?75:79);
   const step=walk*sin(ph)*s,up=max(0,cos(ph)*s)*walk;
   const lift=up*(i===0?32+35*run:62+111*run);
   let turn=direction*step*(i===0?.057:i===1?.126:.084)*(1+run);
   const pivotY=i===2?803:knee;
   const dx=-turn*(knee-pivotY);
   c.save();c.translate(0,-torsoY*.25);pivot(c,x,pivotY,-turn,0,0,1,1-lift*.24/(q.shoe-pivotY));
   const col=i===0?'#f2cdd4':i===1?'#472c31':'#f9d4d4';
   if(i===2){
    oval(c,x-s*4,1002,28,26,col);
    c.save();c.beginPath();c.rect(0,705,1024,311);c.clip();r.legs[j](c);c.restore()
   }
   const shin=direction*up*(i===0?.06:.12+.16*run);
   c.save();pivot(c,x,knee,shin,0,0,1,sat(1-(lift*.76+torsoY*.75)/(q.shoe-knee),.66,1.035));
   if(i===2){c.beginPath();c.rect(0,993,1024,550);c.clip()}
   else oval(c,x,knee+5,i===0?17:33,29,col);
   r.legs[j](c);c.restore();c.restore()
  }
  c.save();pivot(c,q.cx,hip,tilt,0,0,1,1+.0028*sin(p.t*2.7));
  if(r.tail){
   const angle=.044*sin(p.t*1.84-.8)+.015*sin(p.t*3.68-1.19)+.016*walk*sin(ph-.92)+.102*(p.tail+.19);
   c.save();pivot(c,858,665,sat(angle,-.104,.104));r.tail(c);c.restore()
  }
  for(let [j,tip] of r.tips.entries()){
   const s=j?1:-1;c.save();pivot(c,512+s*213,420,s*(.027*sin(p.t*2.3)+.07*p.air+.05*walk*cos(ph)),0,0,1.014,1.009);tip(c);c.restore()
  }
  if(r.arms)AdultArms.base(c,r.body,r.arms,p);else c.drawImage(r.body,0,0);
  if(r.catTail)r.catTail(c,p,walk);
  const roll=p.roll*.14-.022*p.body+.021*cos(ph)*walk;
  c.save();pivot(c,q.cx,q.neck,roll,p.yaw*8,p.pitch*5+6*p.bow-3*p.accent,1-.031*p.yaw**2,1-.026*p.pitch**2-.05*p.bow);
  c.translate(q.cx,q.neck-1);
  DivaFace.draw(c,r.head,p);
  c.restore();
  if(r.arms)AdultArms.draw(c,r.arms,p);
  c.restore();c.restore()
 }
 window.Divas={draw,make}
})();

;(()=>{
 'use strict';
 const {min,max,sin,cos,PI,atan2}=Math,limit=(x,a=0,b=1)=>max(a,min(b,x));
 const poses=[
  {el:[325,623],w:[263,731],ink:'#713d54',light:'#fde7e8',dark:'#dfaab6',glint:'#fff4f4',edge:'#f6d5db',hair:['#9879b2','#d5c2ec','#a793c9','#8a77aa'],
   cover:'M300 636 Q331 625 349 602 Q339 652 309 699 L304 707 L298 740 L300 773 L287 771 L276 754 L266 780 L254 795 L267 816 L259 819 L262 832 L249 833 L243 841 L233 842 L225 820 L218 839 L207 840 L207 794 L220 757 L243 736 L261 706 L280 664 L286 666Z',
   cuff:'M280 668 Q295 672 311 692 L298 712 Q303 720 294 731 Q299 754 295 762 L288 763 Q282 755 289 741 L288 726 L292 721 L282 735 Q268 720 241 740Z',
   hand:'M247 734 Q268 723 281 732 Q281 752 267 771 L254 798 Q264 803 263 815 L252 810 L258 825 L255 831 L247 826 L244 837 L237 838 L224 812 Q217 838 210 836 L212 794 L224 761Z'},
  {el:[322,657],w:[268,762],ink:'#683935',light:'#fde7dc',dark:'#dda99c',glint:'#fff6eb',edge:'#f7d8c9',hair:['#792b22','#d05b3a','#af3929','#8a2d20'],
   cover:'M291 650 Q310 658 329 653 L347 671 L350 691 L359 700 L316 720 L307 740 L314 784 L282 782 L265 809 L251 833 L251 858 L247 877 L210 879 L202 833 L213 790 L244 760 L231 735 L265 722 L278 699 L261 692 L261 673Z',
   cuff:'M295 648 Q308 654 327 653 L346 671 L333 701 L303 742 L307 776 L299 779 L283 777 L254 760 L246 764 L236 740 L267 726 L283 692Z',
   hand:'M258 757 L281 765 Q279 788 258 807 L245 834 L251 849 L244 866 L238 867 L238 873 L224 875 L210 873 L206 827 L219 790Z'},
  {el:[330,612],w:[282,702],ink:'#744053',light:'#fde1de',dark:'#e7a7af',glint:'#fff1ef',edge:'#f9cece',hair:['#57418d','#b67cec','#704eac','#3e337e'],
   cover:'M302 615 Q331 602 342 578 L358 634 L346 658 L317 690 L315 740 L293 741 L274 787 L271 800 L263 805 L258 816 L244 823 L238 820 L232 802 L225 812 L216 816 L223 775 L230 740 L254 718 L241 691 L271 673 L282 649Z',
   cuff:'M310 613 Q327 605 342 582 Q345 603 354 624 L317 673 L310 686 L312 715 L305 733 L291 733 L270 707 L258 716 L244 695 L276 674 L291 645Z',
   hand:'M280 691 L296 705 L289 738 L266 784 L266 799 L260 797 L256 813 L249 804 L248 817 L242 817 L234 789 L228 806 L220 811 L226 774 L234 743Z'}
 ];
 function path(c,d,f,s,w=1.3){
  const q=new Path2D(d);
  if(f){c.fillStyle=f;c.fill(q)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(q)}
 }
 function grad(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function back(c,p,i){
  c.save();c.clip(new Path2D(p.cover));c.clearRect(180,540,210,370);
  c.fillStyle=grad(c,199,690,331,723,p.hair);
  if(i===1){
   path(c,'M168 579 H365 V840 L267 866 Q250 865 236 850 Q219 862 205 823 L177 803Z',c.fillStyle,'#6d2923');
   path(c,'M210 681 Q206 858 277 854 Q247 832 245 770 C243 816 253 837 278 857 L322 742 L271 700Z','#9d3326','#82271a');
   path(c,'M230 703 Q203 789 244 832 Q216 784 230 703','#ef754d');
   path(c,'M270 733 Q247 801 278 834 Q245 810 270 733','#6e241c');
   path(c,'M266 874 L355 692 L407 704 L413 926Z','#45313b','#211725',2);
  }else{
   c.fillRect(175,551,211,353);
   const l=i?'#423182':'#84719f';
   path(c,'M297 633 C182 698 256 837 204 865 C281 811 196 728 297 633Z',i?'#9161d1':'#cebbe4',l);
   path(c,'M312 674 Q244 739 264 833 Q247 778 278 712Z',i?'#7751b7':'#b4a0d3');
   path(c,'M226 721 Q207 793 222 824 Q216 750 226 721',i?'#d791ef':'#f0dafa');
   if(!i){
    path(c,'M222 655 Q215 713 302 752 Q264 817 190 951 L394 917 L399 543 L330 537Z',grad(c,260,685,342,762,['#d1c1e5','#977faa','#e5daf6']),'#7a6689');
    path(c,'M306 681 Q300 717 373 778 L407 516 L242 570 L245 661 Q301 647 353 598 Q343 661 306 681Z',grad(c,287,636,357,682,['#fbf4ff','#dfd1ee','#fff9ff']),'#635275')
   }else path(c,'M239 855 L362 623 L375 799Z','#36255b','#261a3a')
  }
  c.restore()
 }
 function ribbons(c,i){
  c.save();c.lineCap='round';
  if(!i){
   path(c,'M289 634 C252 693 214 701 181 742 C153 774 185 836 184 874 C204 856 222 851 236 845 Q289 776 287 715Z',
    grad(c,188,741,268,785,['#ad94c6','#d6c8ea','#a491c2','#8c7ca9','#a194bb']),'#84729a');
   path(c,'M272 669 C179 735 174 750 207 831 Q177 751 272 669Z','#e5d9f6');
   path(c,'M261 702 C206 753 254 776 219 854 Q255 814 261 702Z','#ded6f344');
   path(c,'M269 709 C234 760 272 793 228 853 M254 699 Q195 743 216 808',null,'#7f6caa86');
   path(c,'M303 635 Q261 718 300 752 Q291 799 227 872 Q263 829 294 850 L329 755 Q304 710 352 612Z',
    grad(c,266,674,327,719,['#bbabd1','#e7d9ef','#bbacd6','#e0d7ef']),'#857799');
   path(c,'M261 636 Q313 622 349 601 Q336 660 318 677 Q301 701 325 719 Q349 748 341 775 Q328 805 289 829 Q249 849 262 877 C273 830 323 822 325 780 Q322 761 286 715 Q267 689 261 636Z',
    grad(c,269,665,325,700,['#e1d3eb','#fffcff','#ede4f6','#fffaff']),'#866d9b');
  }else if(i===1){
   path(c,'M194 658 C167 750 226 814 225 815 Q235 833 254 845 Q277 858 294 811 L344 716 L330 681Z',
    grad(c,195,746,304,722,['#a43b27','#cb5334','#b8422a','#8f2d20','#6e2118']),'#803020');
   path(c,'M198 689 C171 780 218 802 217 831 C223 795 194 793 198 689Z','#ed7045');
   path(c,'M250 663 C204 742 231 812 276 847 C249 817 222 790 250 663Z','#ef7846');
   path(c,'M266 693 Q228 795 279 837 Q251 791 266 693Z','#75231a');
   path(c,'M286 676 Q242 769 291 818 Q262 750 304 695Z','#c9452b');
   path(c,'M218 744 Q204 796 229 818 M263 693 Q253 780 287 816 M312 700 Q289 753 295 784',null,'#721f19b8');
   path(c,'M183 729 C165 778 222 794 246 847 Q221 811 219 796 C218 779 171 750 183 729Z','#d05d3b','#973624');
   path(c,'M236 688 Q239 747 273 835 Q252 756 236 688Z','#d66a3d');
  }
  c.restore()
 }
 function make(c,img,i){
  const p=poses[i],parts={coat:wardrobe(img,i)};
  for(const n of ['hand','cuff','still','right']){
   const z=document.createElement('canvas');z.width=265;z.height=400;
   const a=z.getContext('2d');a.translate(-146,-534);
   if(n==='right'){a.translate(1024,0);a.scale(-1,1)}else if(n!=='still')a.clip(new Path2D(p[n]));a.drawImage(img,0,0);parts[n]=z
  }
  for(const dir of [1,-1]){
   const slot=dir<0?1024-411:146;
   const raw=c.getImageData(slot,534,265,400);
   c.save()
   if(dir<0){c.translate(1024,0);c.scale(-1,1)}
   // The idle sprite starts at row 534. Never repaint above its boundary.
   if(i===2)c.drawImage(parts.coat.locks,0,89,261,346,150,534,261,346)
   else{back(c,p,i);ribbons(c,i)}
   c.restore();
   const repaint=c.getImageData(slot,534,265,400);
   const tone=document.createElement('canvas');tone.width=265;tone.height=400;
   const brush=tone.getContext('2d');brush.translate(-146,-534);
   brush.lineJoin='round';brush.fillStyle='#fff';brush.strokeStyle='#fff';
   const shape=new Path2D(p.cover);
   for(let k=23;k>0;k--){brush.globalAlpha=1-k/24;brush.lineWidth=2*k;brush.stroke(shape)}
   brush.globalAlpha=1;brush.fill(shape);
   const w=brush.getImageData(0,0,265,400).data;
   for(let y=0;y<400;y++)for(let x=0;x<265;x++){
    const b=4*(y*265+x),m=4*(y*265+(dir<0?264-x:x));
    const amt=(w[m+3]/255)**6;
    for(let j=0;j<4;j++)raw.data[b+j]+=amt*(repaint.data[b+j]-raw.data[b+j])
   }
   c.putImageData(raw,slot,534)
  }
  return {p,i,...parts}
 }
 // Palm coordinates are local to the wrist. The little and ring fingers
 // curl in earlier than the index, including on the way back down.
 function palm(c,q,f,lean,i,soft,flex,spread=1){
  c.lineCap=c.lineJoin='round';
  const g=grad(c,-26,-32,23,-39,[q.dark,q.light,q.glint,q.light,q.edge]);
  const d=new Path2D(),a=atan2(sockets[i].el[0]-q.w[0],q.w[1]-sockets[i].el[1])-.12;
  // Interpolate the curled fingertip paths directly into the flat palm.
  // Registration points are in the rest painting, facing down the wrist.
  const tips=[[[262,813],[255,827],[240,836],[211,835]],[[248,852],[240,865],[228,873],[213,871]],[[265,795],[255,808],[245,815],[222,808]]][i];
  const point=(x,y,u,v)=>{
   const dx=u-q.w[0],dy=v-q.w[1]+3;
   return [x*(1-soft)-soft*(cos(a)*dx+sin(a)*dy)/.79,y*(1-soft)+soft*(sin(a)*dx-cos(a)*dy)/1.28]
  };
  const off=(x,y)=>[q.w[0]+x,q.w[1]+y];
  const blend=(xy,uv)=>point(...xy,...uv);
  const edge=(p0,p1,p2,x0,x1,x2)=>d.bezierCurveTo(...blend(p0,x0),...blend(p1,x1),...blend(p2,x2));
  d.moveTo(...blend([-13,8],off(13,-6)));
  edge([-10,-10],[-22,-14],[-21,-42],off(16,17),off(-9,28),off(-12,48));
  // Knuckles are staggered. Each finger trails the palm by a different
  // amount and closes at the outer part of the arc, pinkie first.
  const web=[-40,-44,-46,-44,-36],shading=[];
  for(const [j,[base,h,dx,tip,w]] of [[-21,30,-6,3.6,3.6],[-11,39,-2.7,3.3,4.24],[0,46,-.4,3.3,4.32],[11,40,3.6,3.5,4.3]].entries()){
   const bend=flex?flex[j]:lean;
   const fan=ease((spread-.062*(3-j))/(1-.062*(3-j)));
   const x=base+5+dx*(.62+.38*f)*fan+bend*[2.8,2.6,2.1,1.6][j]-(1-fan)*[2.5,2.4,1.7,.8][j];
   const y=-42-h*(.68+.32*f)-j+(.5-.5*bend)*[5.7,3.8,1.55,.6][j];
   const e=base+(j===0?10:11),b=web[j+1],curlX=[-2.6,-2,-1.55,-.54][j]*(.27+.73*fan)-.61*bend;
   shading.push([x,y]);
   const [u,v]=tips[j],curl=(3-j)*(i===1?1.6:3.4),knuckle=off([-14,-25,-36,-42][j],[62,66,72,49][j]);
   edge([base-.3,web[j]-6],[x-w+curlX-1,y+tip+10],[x-w,y+tip],off([-17,-25,-33,-37][j],61),[u+4-curl,v-17],[u+2,v-5]);
   edge([x-w+.7,y-1.8],[x+w+.3,y-1.4],[x+w,y+tip+.3],[u+3,v+2],[u-3,v+2],[u-5,v-5]);
   edge([x+w+curlX+.4,y+12],[e+.25,b-6],[e,b],[u-6-curl,v-12],off([-24,-34,-40,-44][j],66),knuckle);
  }
  const thumb=26+1.3*(1-spread)+8*f+2*lean;
  edge([23,-29],[thumb-7,-46],[thumb,-46],off(-41,47),off(-40,44),off(-39,43));
  edge([thumb+7,-45],[thumb+1,-35],[thumb-3,-29],off(-38,40),off(-38,39),off(-37,37));
  edge([24,-16],[16,-14],[14,-6],off(-29,25),off(-22,18),off(-18,10));
  d.lineTo(...blend([13,8],off(-13,-5)));d.closePath();
  c.fillStyle=g;c.fill(d);c.strokeStyle=q.ink;c.lineWidth=1.32;c.stroke(d);
  c.save();c.clip(d);c.globalAlpha*=1-soft*.8;
  for(const [x,y] of shading){
   c.save();c.translate(x,y);
   path(c,'M-4 1 Q-1 -1 3 0 Q0 5 -2 6 Q-5 9 -4 16Z','#d25b5d31');
   path(c,'M-1 1.5 Q1 1 2 4',null,'#fff5ef8a',1);
   c.restore()
  }
  path(c,'M-20 -41 Q-21 -24 -11 -16 L-16 -40 Q-14 -44 -12 -44Z M10 -14 Q11 -29 23 -34 Q13 -26 10 -14','#da85815c');
  path(c,'M-16 -37 Q-12 -35 -7 -36 M4 -37 Q11 -37 17 -32 M23 -34 Q13 -31 11 -20 M-8 -57 l4 -1 M3 -61 l4 0 M15 -56 l4 1',null,'#b8585871',.83);c.restore();
  // The resting thumb lies over the folded fingers. It travels across
  // the palm and clears the index as the wrist rolls outwards.
  if(soft>.35){
   const curl=limit((soft-.35)/.65),z=curl*curl*(3-2*curl);
   const thumbEdge=new Path2D();
   const place=(x,y)=>[(-cos(a)*x-sin(a)*(y+3))/.79,(sin(a)*x-cos(a)*(y+3))/1.28];
   const u=-33+12*z,v=41+31*z;
   thumbEdge.moveTo(...place(-6,29));
   thumbEdge.bezierCurveTo(...place(-8,36),...place(u+12,v-14),...place(u+6,v));
   thumbEdge.bezierCurveTo(...place(u+4,v+5),...place(u-4,v+5),...place(u-3,v-2));
   thumbEdge.bezierCurveTo(...place(u-1,v-13),...place(-20,43),...place(-20,36));
   c.save();c.globalAlpha*=z;c.fillStyle=grad(c,0,-49,10,-28,[q.edge,q.light,q.glint]);c.fill(thumbEdge);
   c.lineWidth=1.12;c.strokeStyle=grad(c,0,-28,0,-50,[q.ink+"11",q.ink]);c.stroke(thumbEdge);c.restore();
  }
 }
 // Costume-specific shoulder openings and fixed lengths. The forearm
 // and the painted wrist rotate as one unit. Only the palm twists.
 const sockets=[
  {root:[325,610],el:[336,601],rad:16,
   seam:'M287 545 H362 L349 600 Q329 620 287 636 Q269 641 246 659Z',line:'M289 630 Q336 615 349 599',
   tones:['#d899a4','#fbdcdc','#fff4f3','#fde3e4','#e6b0bb'],edge:'#895665'},
  {root:[322,638],el:[337,624],rad:23,
   seam:'M250 582 H380 V682 H357 L350 675 Q347 670 327 671 Q318 669 319 664 Q337 663 333 655 C324 648 312 657 296 649 Q261 615 260 631 Q250 620 250 616Z',
   tones:['#996456','#dbb5a1','#fff0e5','#f4dfd3','#b98775'],edge:'#805349'},
  {root:[323,606],el:[344,576],rad:20,
   seam:'M279 539 H361 L343 578 Q328 599 272 624 Q253 632 214 643 Z',line:'M276 623 Q331 603 342 579',
   tones:['#9674a8','#d7bede','#f8e7ed','#eddbf0','#987baa'],edge:'#725486'}
 ];
 function sleeve(c,i,rig,ex,ey,still){
  const {root:[sx,sy],rad:r,tones,edge,seam,line}=rig;
  const mid=(sx+ex)/2;
  // This section stays inside the flounce. Its rounded hem is shared
  // with the rotating forearm so there is never a second joint.
  const cloth=grad(c,ex+2,ey+4,sx,sy,i===0?['#f4bcbd','#fcd8d6','#d793a1']:i===1?['#936150','#f8d6be','#ba816a']:['#9675ac','#e0bcdc','#9773a2']);
  if(i===1){
   path(c,'M212 779 Q236 709 260 694 Q281 686 279 650 C294 621 332 686 350 664 Q342 682 352 701 Q326 686 320 764 C330 715 306 701 301 681 Q298 751 268 813 Q280 746 264 696 Q235 717 212 779Z',grad(c,257,670,338,695,['#c04729','#70251c','#451c19','#903021']));
   path(c,'M252 684 C248 748 294 760 269 815 Q284 797 291 773 Q282 710 268 702 Q255 700 252 684Z',grad(c,252,713,286,726,['#a93521','#db633d','#be4528','#862316']),'#783426',1.1);
   path(c,'M275 676 C267 713 318 704 287 813 C320 756 282 721 312 664 Q287 715 275 676Z','#982915');
   path(c,'M283 674 Q281 725 300 759 M308 681 Q301 730 315 732 M250 716 Q252 769 274 786',null,'#641c1a87');
   path(c,'M252 705 C254 746 274 758 271 783 Q263 743 252 705Z','#eb76448a');
   path(c,'M266 648 C288 679 273 690 320 666 C347 691 357 662 358 650 L313 629Z',grad(c,274,638,309,683,['#986050','#815244','#efc1aa']),'#784241');
  }else if(i===2){
   path(c,'M264 630 Q309 637 341 574 Q354 630 333 663 Q307 710 305 750 C302 695 296 662 262 645Z',grad(c,276,667,336,689,['#523577','#967ab2','#d2bcde','#796297']),'#644873');
   path(c,'M315 629 Q326 674 302 727 Q338 663 339 623Z','#dac7f183');
   path(c,'M290 634 C321 681 274 724 248 817 Q292 772 308 657Z',grad(c,268,708,303,718,['#594583','#825d9b','#574178']),'#553778',1);
   path(c,'M293 645 Q323 654 280 737 Q309 677 303 668Z','#c0a7de70');
  }
  const d=new Path2D();
  d.moveTo(sx-r*.89,sy-11);
  d.quadraticCurveTo(mid-r,sy+6,ex-r,ey);
  d.bezierCurveTo(ex-r,ey+r*1.15,ex+r*.27,ey+r*1.24,ex+r*.83,ey+r*.62);
  d.quadraticCurveTo(mid+r*1.35,sy+20,sx+r+.8,sy-10);
  c.fillStyle=cloth;c.fill(d);c.lineWidth=1.28;c.strokeStyle=edge;c.stroke(d);
  c.save();c.clip(new Path2D(seam));c.drawImage(still,146,534);c.restore();
  if(line)path(c,line,null,i===0?'#917288':'#806196',1.2);
 }
 // The shoulder is the pivot for the illustrated sleeve. Its opening and
 // the forearm share a moving elbow. Cloth extends past the joint at rest.
 const coats=[
  {s:[395,369], rest:[344,566],up:[343,509],wrist:[304,322]},
  {s:[396,373],rest:[343,578],up:[346,489],wrist:[310,282]},
  {s:[397,374],rest:[350,548],up:[346,491],wrist:[315,296]}
 ];
 // The originals are full illustrations. During a greeting the old shoulder,
 // cuff and drape are removed together, up to the seam of the bodice.
 const openings=[
  'M381 368 Q385 352 413 347 L425 378 Q399 425 423 464 Q431 508 422 552 L412 568 Q399 584 395 609 L399 620 L376 645 C346 753 380 814 315 913 Q276 957 176 958 Q233 905 207 857 C146 754 271 711 212 657 Q185 610 253 563 Q300 531 352 481 Q372 451 374 408 Q375 386 381 368Z',
  null,
  'M366 369 Q386 356 413 358 L411 378 Q397 415 410 441 L416 463 Q427 486 431 499 Q419 520 411 563 Q405 590 372 624 Q397 674 341 683 Q296 778 230 840 Q201 875 184 905 Q165 844 199 750 Q218 688 240 631 C271 575 312 540 329 503 Q317 481 345 455 L350 428 L366 397Z'
 ];
 function hair(c,i){
  const cat=i===2,ink=cat?'#392465':'#72618e',line=cat?'#432d7999':'#75648e99';
  const deep=cat?['#251d55','#513593','#6445a6','#452882','#251748']:['#756591','#ab9aca','#baacd4','#9684b6','#66517f'];
  const lit=cat?['#3e2776','#8b5cd3','#af82ee','#8356cc','#4d308a']:['#9f8ebe','#dacee9','#fffaff','#e5d9f4','#b1a0c3'];
  const glint=cat?'#eaaaff88':'#fffaffc2';
  c.save();c.clip(new Path2D(openings[i]));
  c.fillStyle=grad(c,224,540,406,591,deep);c.fillRect(180,316,278,600);
  // Long behind-the-back locks running past the waist. None of these
  // contours terminate at the old elbow or follow the old cuff.
  function lock(d,x,y,w,h,v){path(c,d,grad(c,x,y,x+w,y+h,v),ink,1.2)}
  lock('M405 308 C350 442 425 467 366 621 Q353 670 350 799 C316 731 349 640 321 570 L378 288Z',349,477,69,10,deep);
  lock('M361 377 C406 514 244 547 294 724 Q258 716 214 670 C237 546 318 550 361 377Z',262,542,85,50,deep);
  lock('M395 318 C394 596 237 610 248 817 Q215 793 218 749 Q255 597 321 521 Q363 466 395 318Z',266,560,82,45,deep);
  lock('M441 369 C409 450 446 519 359 634 Q330 680 330 769 C311 710 328 639 349 589 Q416 474 401 383Z',350,555,56,26,deep);
  lock('M398 315 C363 479 347 482 271 545 Q231 579 231 652 Q244 603 306 566 C366 524 379 486 398 315Z',290,485,59,63,lit);
  lock('M374 403 C379 523 301 561 281 618 C253 697 297 758 229 873 Q304 814 314 734 C321 625 316 611 347 545 Q387 467 374 403Z',272,604,58,12,lit);
  lock('M286 586 C253 633 303 704 242 765 Q177 838 232 888 C205 814 305 819 309 688 Q299 714 292 723 Q307 681 286 586Z',220,754,67,41,lit);
  path(c,'M399 430 Q386 550 342 624 Q374 547 375 513 Q389 478 399 430 M412 490 Q396 574 351 626 Q393 564 412 490 M338 536 C282 579 265 625 239 625 Q301 569 338 536 M295 610 Q284 642 297 691 Q283 657 295 610 M292 741 Q271 775 231 807 Q275 768 292 741',glint);
  path(c,'M371 446 Q359 512 278 569 M391 506 Q376 587 339 642 M354 597 Q330 655 341 749 M366 527 C313 601 316 611 310 683 M302 638 Q287 713 304 700 M297 744 Q282 778 226 824 M265 670 Q251 694 221 714',null,line,1);
  c.restore();
  path(c,cat?'M411 378 Q397 415 410 441 L416 463 Q427 486 431 499 Q419 520 411 563 Q405 590 372 624 Q397 674 341 683':'M418 399 C396 434 409 457 424 468 Q431 510 422 552 L413 566',null,ink,1.3)
 }
 function base(c,body,data,p){
  const pairedGemini=data?.i===2&&max(p.clap||0,p.shy||0)>.003
  if(pairedGemini&&!(p.wave>.002)){
   c.drawImage(body,0,0)
   for(let j=0;j<2;j++){
    c.save()
    if(j){c.translate(1024,0);c.scale(-1,1)}
    c.drawImage(data.coat.locks,150,445)
    c.restore()
   }
   return
  }
  if(data?.i===0){
   c.drawImage(body,0,0)
   const pair=max(p.clap||0,p.shy||0)
   for(let j=0;j<2;j++){
    const amount=(p.i||0)===j&&p.wave>.002?p.wave:pair
    if(amount<=.002)continue
    c.save();if(j){c.translate(1024,0);c.scale(-1,1)}
    c.drawImage(data.coat.back,180,310);c.restore()
   }
   return
  }
  if(!data||data.i===1||!(p.wave>.002)){c.drawImage(body,0,0);return}
  const right=p.i===1,i=data.i,shift=ease((p.wave-.018)/.122);
  c.save();
  if(right){c.translate(1024,0);c.scale(-1,1)}
  c.save();
  // Only cut the side bearing the raised arm. Leave the far shoulder alone.
  const cut=new Path2D(i?'M370 376 L394 380 L395 434 L420 491 L382 551 L318 627 L253 620 L342 514 L342 470 L369 427Z':'M374 372 L406 369 L400 435 L418 486 L398 548 L320 613 L267 581 L357 493 L373 456Z');
  cut.rect(-2,-2,1028,1540);if(shift>=1)c.clip(cut,'evenodd');
  if(right){c.translate(1024,0);c.scale(-1,1)}
  c.drawImage(body,0,0);c.restore();
  // A wave can start while the opposite hand is finishing a clap.
  if(pairedGemini){
   c.save();c.translate(1024,0);c.scale(-1,1);c.drawImage(data.coat.locks,150,445);c.restore()
  }
  c.globalAlpha*=shift;c.drawImage(data.coat.back,180,310);
  c.restore()
 }
 // Soften the outside tips where the newly exposed locks meet existing hair.
 function fadeLocks(b,i){
  const im=b.getImageData(0,0,270,605),d=im.data;
  for(let y=0;y<605;y++)for(let x=0;x<270;x++){
   const edge=x-(y<170?158-.05*y:y<270?149-(y-170)*.98:y<370?51-(y-270)*.34:17);
   const a=limit(edge/24),v=limit(((i===0?601:548)-y)/113);
   d[(y*270+x)*4+3]*=a*a*(3-2*a)*v*v*(3-2*v)
  }
  b.putImageData(im,0,0)
 }
 function wardrobe(img,i){
  const z=document.createElement('canvas');z.width=248;z.height=423;
  const c=z.getContext('2d');c.translate(-193,-292);
  // Trace the original seams and jewelry, never the neighboring hair.
  const layer=[
   'M372 409 Q396 416 407 437 Q407 448 420 466 L408 512 Q406 556 385 600 Q372 587 365 586 Q345 574 355 541 Q324 562 309 597 Q282 607 268 629 Q301 601 285 568 Q267 550 303 543 L328 525 Q313 504 360 490 Q364 471 373 462 L373 410Z',
   'M355 416 L380 428 Q368 465 377 500 L366 569 Q368 609 374 641 L378 663 Q363 673 348 666 Q317 663 334 652 Q320 648 305 652 Q284 648 279 644 Q267 641 260 624 Q262 610 299 595 L323 558 L341 515 L329 493 L348 475Z',
   'M365 410 L366 401 L376 400 L382 395 L395 399 L406 405 L401 424 Q400 454 417 476 L429 504 L414 507 L404 516 L410 585 Q418 600 367 622 Q386 667 328 681 L310 636 L273 622 Q255 674 255 641 Q246 627 289 594 L321 544 L340 525 L332 504 L354 489 L332 469 L370 436 L363 425 L374 418Z'
  ][i];
  c.save();c.clip(new Path2D(layer));c.drawImage(img,0,0);c.restore();
  const art=document.createElement('canvas');art.width=i?1024:466;art.height=i?546:472;
  if(i)art.getContext('2d').drawImage(img,0,0);
  const back=document.createElement('canvas');
  back.width=270;back.height=605;const b=back.getContext('2d');
  if(i===1)teaLocks(b);
  else{b.translate(-180,-310);hair(b,i);b.setTransform(1,0,0,1,0,0);fadeLocks(b,i)}
  return {z,art,back,...(i===0?dragonArt(img,c):i===2?geminiArt(img,b):{})}
 }
 // The silver pauldron, cloth and forearm are three different pieces.
 // Anchor the clavicle in the original atlas. The armband travels along
 // the humerus, while the hanging fold can fall behind the elbow.
 function dragonArt(img,z){
  function layer(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
  const collar=layer(120,190);
  collar.drawImage(img,-346,-290);
  const fade=collar.createLinearGradient(0,50,0,72)
  fade.addColorStop(0,'#000');fade.addColorStop(.35,'#000');fade.addColorStop(1,'#0000');
  collar.globalCompositeOperation='destination-in';collar.fillStyle=fade;collar.fillRect(0,0,120,148)
  // Keep the foreground curl and the neckline on top of the inside edge.
  collar.globalCompositeOperation='source-over';
  collar.translate(-346,-290);
  collar.clip(new Path2D('M421 366 L440 322 L466 310 V473 L425 472 C402 455 401 424 416 400 C403 394 408 377 421 366Z'));
  collar.drawImage(img,0,0);
  // Soften only the colour boundary above the inner fold. The overlying
  // strand and the edge of the bodice stay crisp.
  const skin=layer(45,60)
  skin.drawImage(img,-393,-344)
  const blend=skin.createRadialGradient(22,16,2,22,16,21)
  blend.addColorStop(0,'#000');blend.addColorStop(1,'#0000')
  skin.globalCompositeOperation='destination-in';skin.fillStyle=blend;skin.fillRect(0,0,45,60)
  const band=layer(80,102);
  band.translate(-356,-403);
  band.clip(new Path2D('M371 410 Q375 407 380 413 L390 417 L392 421 Q396 421 400 429 L405 434 Q408 450 419 464 L413 493 L409 492 L409 487 L401 489 L397 484 L385 485 L382 480 L374 479 L366 480 Q374 454 371 410Z'));
  band.drawImage(img,0,0);
  // Cut out the single silk fold below the armlet. Its upper edge stays
  // hidden underneath the arm and its lower outline is the original hem.
  const cloth=layer(170,213);cloth.translate(-250,-449);
  cloth.clip(new Path2D('M365 470 L413 478 C406 510 406 559 388 598 Q371 584 359 583 Q351 576 354 553 Q329 530 305 525 Q349 499 365 470Z'));
  cloth.drawImage(img,0,0);
  z.clearRect(193,292,248,423);z.save();z.clip(new Path2D('M368 463 Q368 523 341 558 Q363 565 384 586 Q399 542 393 465Z'));z.drawImage(cloth.canvas,238,446);z.restore()
  return {collar:collar.canvas,band:band.canvas,skin:skin.canvas,fold:cloth.canvas}
 }
 function dragonUpper(c,data,ex,ey,stance){
  const {coat}=data
  const dz=(ey-369)/197,dx=(ex-344)/197;
  c.save();
  c.translate(395,369);c.transform(1,0,dx,dz,0,0);c.translate(-395,-369);
  // A single trailing fold stays behind the elbow as it swings in.
  c.drawImage(coat.z,193,292);
  // Inverse-map the clavicle so its contour meets the original line
  // even when the projected upper arm becomes shorter during a wave.
  const anchor=(x,y)=>[x-dx*(y-369)/dz,369+(y-369)/dz]
  const arm=new Path2D()
  arm.moveTo(...anchor(395,344))
  arm.bezierCurveTo(...anchor(385,357),...anchor(382,378),371,406)
  arm.bezierCurveTo(361,435,357,459,346,486)
  arm.bezierCurveTo(335,518,321,541,324,567)
  arm.bezierCurveTo(325,593,361,594,365,567)
  arm.bezierCurveTo(370,542,379,518,387,487)
  arm.bezierCurveTo(396,458,399,431,...anchor(415,393))
  arm.lineTo(...anchor(429,370));arm.lineTo(...anchor(428,336));arm.closePath()
  c.save()
  const light=grad(c,351,432,402,446,['#eebec9','#fbe0e0','#ffebe9','#ffedec','#f6cbd1','#cb8e9e']);
  c.fillStyle=light;c.fill(arm);
  c.lineWidth=1.56;c.strokeStyle='#875664';c.stroke(arm);
  c.clip(arm);
  const glow=c.createRadialGradient(...anchor(402,361),1,...anchor(402,361),61)
  glow.addColorStop(0,'#ffe8e7e8');glow.addColorStop(1,'#ffe9e900')
  c.fillStyle=glow;c.fillRect(347,307,91,143)
  path(c,'M331 456 L407 465 L392 495 Q369 479 337 482Z','#a25d7c47');
  path(c,'M343 477 Q362 478 384 486 Q360 487 342 517Z','#ce7a872f');
  path(c,'M355 506 Q345 526 339 554 Q343 520 355 506Z','#fffbf970');
  path(c,'M359 563 Q362 533 378 500 Q362 544 365 569 Q350 584 335 578Z','#c771803b');
  c.restore();
  // A bias-cut silk panel gathers toward the upper arm on the lift.
  // The fold and the silver trim share the same moving coordinate system.
  const pull=ease((stance-.075)/.58)
  const edgeY=526-43*pull,edgeX=293+51*pull;
  const fabric=new Path2D()
  fabric.moveTo(349,460)
  fabric.bezierCurveTo(339,487,edgeX+10,edgeY-24,edgeX,edgeY)
  fabric.bezierCurveTo(edgeX+15,edgeY-7,354,edgeY+20-17*pull,382,edgeY+34-19*pull)
  fabric.quadraticCurveTo(406,500,392,457);fabric.closePath()
  c.save();c.clip(fabric)
  const shade=grad(c,edgeX,edgeY,389,edgeY+22,['#b3a2ca','#e6dcf2','#fff9ff','#daccdf','#fdf7ff','#e1d6ef','#a793bf'])
  c.fillStyle=shade;c.fill(fabric)
  c.save();c.globalAlpha=.74;c.translate(351,467);c.transform(1-.42*pull,0,-.035+.21*pull,.83-.41*pull,0,0)
  c.drawImage(coat.fold,250-365,449-471);c.restore()
  path(c,'M337 468 Q361 476 398 489 L401 454 L345 451Z','#8b729771')
  path(c,'M349 473 Q361 500 369 556 Q351 507 349 473 M379 472 Q379 496 395 546 Q386 504 384 473Z','#9075af44')
  path(c,'M346 476 Q348 499 334 555 Q342 501 346 476 M375 478 Q380 493 380 553 L368 486Z','#fffaffbd')
  c.restore();c.lineWidth=1.3;c.strokeStyle='#786289';c.stroke(fabric)
  c.translate(374,451);c.transform(1.1,0,-.065,1,0,0);c.drawImage(coat.band,-36,-55);
  c.restore()
  c.drawImage(coat.skin,393,344);c.drawImage(coat.collar,346,290)
 }
 // The radius and ulna make unequal curves. The flexor side is full
 // just below the elbow and the tendons converge under the wrist guard.
 function dragonForearm(c,L){
  const side=limit((L-75)/95),w=21+1.7*side;
  c.beginPath();c.moveTo(-12,L+1)
  c.bezierCurveTo(-12,L*.77,-w-1,L*.47,-w,L*.23)
  c.bezierCurveTo(-w,L*.09,-20,4,-19,-3)
  c.bezierCurveTo(-18,-14,-11,-19,-2,-19)
  c.bezierCurveTo(11,-20,18,-14,20,-3)
  c.bezierCurveTo(21,7,w+2,L*.12,w+1,L*.24)
  c.bezierCurveTo(w,L*.51,12,L*.76,12,L+1)
  c.closePath();
  c.fillStyle=grad(c,-w,0,w,0,['#eab0b9','#f9d3d4','#ffe7e5','#ffefed','#ffebea','#f8d3d7','#e2a4ad']);c.fill();
  c.lineWidth=1.56;c.strokeStyle=grad(c,0,-19,0,28,['#91586746','#975c6789','#865461']);c.stroke();
  c.save();c.clip();
  const blush=c.createRadialGradient(-8,0,0,-8,0,51);
  blush.addColorStop(0,'#e9909463');blush.addColorStop(1,'#ffc0bb00')
  c.fillStyle=blush;c.fillRect(-29,-20,59,76);
  c.scale(1,L/187);
  path(c,'M-26 0 Q-10 22 -16 78 L-24 118Z','#af5d752c');
  path(c,'M13 18 Q24 50 13 98 Q20 51 13 18','#fff9f69d');
  path(c,'M-13 9 Q-4 14 5 11 Q-5 17 -13 9 M7 10 L11 8 L8 10','#b665755c');
  path(c,'M-20 126 Q0 124 19 120 L13 181 L-16 180Z','#bd71851e');
  c.restore()
 }
 const ease=t=>limit(t)**2*(3-2*limit(t));
 function greeting(c,data,u,fl,right,age){
  const {i,p:q,cuff}=data,{rest:[rx,ry],up:[ux,uy],wrist:[hx,hy]}=coats[i];
  const {tones,edge,rad}=sockets[i],[wx,wy]=q.w;
  const k=ease(u),mid=4*k*(1-k),ready=ease((u-.68)/.32);
  // Drive the whole chain from the cue clock. The elbow leads the wrist
  // through two small, diminishing arcs. Delays are in seconds, not frames.
  const swing=(lag)=>{
   if(!(age>=0))return fl*ready
   const t=age-lag,phase=(t-.38)*(11.62+.12*i)+.16*sin(t*6);
   return ready*ease((t-.25)/.24)*ease((1.66-t)/.32)*sin(phase)*(1.09-.25*t)
  };
  const arm=swing(0),wind=swing(.044),turn=swing(.09);
  const flex=[.157,.146,.134,.123].map(swing);
  // Lift the elbow through depth as the hand approaches the cheek.
  const drift=[15,17,12][i],lead=ease(u+.11*mid);
  const ex=rx+(ux-rx-drift)*lead+mid*4+arm*5.8,ey=ry+(uy-ry+3)*lead-mid*14-arm*4.3+1.2*wind;
  const b0=atan2(rx-wx,wy-ry),b1=PI+atan2(hx-ux,uy-hy);
  const ang=b0+(b1-b0)*(u+.036*mid)+.127*wind,base=Math.hypot(wx-rx,wy-ry),high=Math.hypot(hx-ux,hy-uy);
  const length=(base+(high-base)*k)*(1-(i===1?.34:.43)*mid);
  const r=rad+([17.3,20.8,20][i]-rad)*k;
  c.save();c.lineJoin=c.lineCap='round';
  let nearHem;
  if(i===0)dragonUpper(c,data,ex,ey,u);
  else if(i===1)nearHem=teaSleeve(c,data,ex,ey,k,right,true);
  else{
   // The exposed shoulder and top of the armband stay anchored. Compress
   // the sleeve below the band, carrying its lower edge with the elbow.
   c.save();c.globalAlpha*=ease((u-.018)/.122)
   c.translate(0,418);c.transform(1,0,(ex-rx)/(ry-418),(ey-418)/(ry-418),0,0);c.translate(0,-418)
   c.beginPath();c.rect(170,417,294,322);c.clip()
   const silk=['#9273b5','#e3cdee','#fff7f4','#d7c3ed','#af98cb'];
   path(c,'M372 418 C360 461 325 499 323 547 Q334 582 375 554 L405 451 L398 418Z',grad(c,334,502,391,521,silk),'#745893');
   path(c,'M374 468 Q352 514 337 527 Q342 506 374 468 M375 495 Q353 527 347 558 Q364 516 375 495','#fff9ffe0')
   // Fold the hanging fabric under the raised elbow. Retain the complete
   // illustrated train at rest, shrinking its free edge as the arm bends.
   const gather=ease((k-.05)/.77)
   c.save()
   if(gather>0){
    const w=154-130*gather,h=177-147*gather
    c.translate(rx,ry);c.beginPath();c.moveTo(-176,-170)
    c.bezierCurveTo(-104,-89,-w,-66,-w,-12)
    c.bezierCurveTo(-w,h*.54,-w*.74,h,0,h)
    c.bezierCurveTo(w*.75,h,w,h*.21,w,-12)
    c.lineTo(137,-170);c.closePath();c.clip();c.translate(-rx,-ry)
   }
   c.drawImage(data.coat.z,193,292);
   c.restore()
   // Restore the cloth from the jeweled seam to the moving elbow.
   c.save();c.globalAlpha*=ease((u-.04)/.28);
   const shape='M352 441 C349 475 341 506 331 540 C318 578 369 581 371 550 Q383 497 402 453 Z';
   const shade=['#ab87c2','#d3bada','#fff7ff','#e6d8ea','#a88ab4'];
   path(c,shape,grad(c,341,511,382,526,shade),'#755786',1.12);
   c.save();c.clip(new Path2D(shape));
   path(c,'M356 489 Q386 509 384 496 Q387 526 377 558 Q373 505 356 489 M330 548 Q345 514 375 511 Q350 524 330 548','#8b72b967')
   c.restore();
   // Repaint only the upper armband. The heavy folds fall behind the arm.
   c.clip(new Path2D('M341 396 H418 V480 L426 515 L412 510 L386 495 L371 492 L359 481 L332 475Z'));
   c.drawImage(data.coat.z,193,292);
   c.restore();
   c.restore();
   // Bring back the matching shoulder, binding and front strand together.
   // The fixed skin meets the mobile fabric under the purple ribbon.
   c.save()
   c.clip(new Path2D('M321 320 H450 V407 Q405 419 423 465 L439 486 C413 472 400 457 402 425 Q381 421 363 427 Q348 432 330 457 L316 462Z'))
   if(right){c.translate(1024,0);c.scale(-1,1)}
   c.drawImage(data.coat.art,0,0);c.restore()
  }
  c.save();c.translate(ex,ey);c.rotate(ang);
  if(!i)dragonForearm(c,length);
  else{
   const g=grad(c,-r,0,r,0,tones);
   c.beginPath();c.moveTo(-12,length);
   c.bezierCurveTo(-12,length*.67,-r-5,length*.34,-r,0);
   c.bezierCurveTo(-r,-r*1.29,r,-r*1.29,r,0);
   c.bezierCurveTo(r+7,length*.29,13,length*.68,12,length);
   c.closePath();c.fillStyle=g;c.fill();c.lineWidth=1.3;c.strokeStyle=grad(c,0,-r,0,36,[edge+'9c',edge+'8a',edge,edge]);c.stroke();
   path(c,'M-22 2 Q-11 9 -5 36 L-14 20 Q-16 48 -12 79 L-7 53 Q-12 27 11 10 Q-6 27 -9 5Z',i===1?'#95593840':'#7757a343');
   path(c,'M-19 8 Q-11 21 -10 46 M6 8 Q-6 17 -7 31 M15 9 Q23 39 13 68',null,edge+'87',1.05);
   path(c,'M-3 8 Q16 19 11 53 Q24 22 -3 8Z','#fffafbaa')
  }
  c.translate(0,length);
  // Two flared cuffs include the wrist from the painted resting hand.
  // Tuck the turning palm between the back and front edges of each cuff.
  if(i){c.save();c.rotate(-b0);c.translate(-wx,-wy);c.drawImage(cuff,146,534);c.restore()}
  c.save();c.translate(0,i===2?-6:-2);
  // Rotate the wrist after the forearm. Keep the back of the fingers
  // visible while the elbow folds, then unfold the palm near the cheek.
  const falling=age>1.42,unroll=ease((u-.065)/.535),open=ease((u-(falling?.62:.68))/.29);
  const drag=mid*(falling?.075:-.26);
  c.rotate(PI-.083*(1-unroll)+.076*k+.217*turn+drag);
  c.scale(.79+(.24-.095*turn)*unroll-.32*mid,1.28-.205*unroll-.2*mid);
  palm(c,q,(.81+.115*turn)*open,turn,i,1-unroll,flex,open);c.restore();
  c.rotate(-b0);c.translate(-wx,-wy);
  c.save();
  if(i){
   const inside=new Path2D(i===1?
    'M254 757 Q258 763 264 757 Q271 767 280 768 L289 790 L236 780Z':
    'M266 705 L275 704 L282 695 L293 702 L288 717 L289 731 L258 722Z');
   inside.rect(146,534,265,400);c.clip(inside,'evenodd')
  }
  c.drawImage(cuff,146,534);c.restore();
  if(i===1){
   path(c,'M290 648 Q320 651 343 662 L341 674 L284 663Z',grad(c,284,650,340,670,['#c99781','#f7e0cf','#ebceb7','#bd8d76']),'#9c684c',1);
   path(c,'M290 655 Q311 665 342 664 L337 677 Q314 681 284 666Z',grad(c,284,658,338,676,['#ab725c','#f5ddca','#fff4e6','#c79783']),'#875440');
   path(c,'M289 663 Q311 673 336 673',null,'#d4a56d',2)
  }
  c.restore();
  // The forearm disappears into the open end of the sleeve. Keep the
  // near fold on the elbow itself, rather than on the trailing fabric.
  if(i){
   c.save();c.translate(ex,ey);c.globalAlpha*=ease((u-.08)/.24);
   c.rotate((ang-PI)*.26);
   const rimColor=i===1?['#bc927c','#fcedde','#e0c2af','#be9683','#ffdfc9']:['#a28bc2','#eee4ff','#deceec','#baa2d3','#fff0fa'];
   const rim=grad(c,-28,10,33,15,rimColor),stitch=i===1?'#915f50':'#704e95';
   c.scale(r/20,r/20);
   if(i===1){
    path(c,'M-25 -8 Q-20 12 -6 15 Q17 22 26 -6 Q21 22 2 22 Q-19 23 -25 -8Z',rim,stitch,.96);
    path(c,'M-16 10 Q-2 24 17 13',null,'#fff2df',1.3)
   }else{
    // The gathered hem wraps around the tube of silk.
    path(c,'M-26 -15 Q-23 10 -8 14 Q12 21 25 -7 Q23 26 -4 24 Q-27 23 -26 -15Z',rim,stitch,1.15)
    path(c,'M-23 2 Q-17 21 -2 20 Q16 21 23 6',null,'#ffdf99',1.6)
    path(c,'M-18 9 Q-13 17 -7 17 Q-12 18 -18 9','#fff8ff')
   }
   c.restore();
  }
  nearHem?.();
  if(i===2&&u<.12){c.save();c.globalAlpha*=1-ease(u/.12);c.clip(new Path2D(sockets[i].seam));c.drawImage(right?data.right:data.still,146,534);c.restore()}
  c.restore()
 }
 // The ulnar edge faces the camera. The fingers obscure one another in
 // profile. Look slightly across the back of the nearer hand and into the
 // farther one. In these local coordinates +x always points into the clap.
 function profile(c,q,open,bend,near){
  const base=(x,y)=>[x*cos(bend)-y*sin(bend),x*sin(bend)+y*cos(bend)]
  const d=new Path2D()
  // The palm opens last on the rebound. The pads stay relaxed on approach.
  const curl=open*2,knuckle=near?-5:-.5
  d.moveTo(...base(-12.6,17))
  d.bezierCurveTo(...base(-12.6,1),knuckle-3,-11,knuckle-2,-22)
  d.bezierCurveTo(knuckle-1,-31,knuckle-1,-39,knuckle,-44)
  // Short little finger on the outside, followed by the ring finger.
  d.bezierCurveTo(knuckle+1.4,-49,knuckle+2,-60,knuckle+5,-66)
  d.quadraticCurveTo(knuckle+6,-68,knuckle+8,-68)
  d.bezierCurveTo(knuckle+9.4,-75,knuckle+10,-83,knuckle+13+curl,-85)
  d.quadraticCurveTo(knuckle+14+curl,-86,knuckle+16+curl,-85)
  // The middle fingertip leads the curve. Only a sliver of the index
  // appears behind it. The two pads line up on the impact plane.
  d.bezierCurveTo(16+curl,-89,16+curl,-92,19+curl,-92)
  d.bezierCurveTo(22+curl,-92,22+curl,-89,21.5+curl,-84)
  d.bezierCurveTo(25+curl,-83,24+curl,-78,24+curl,-76)
  d.bezierCurveTo(23+curl,-64,23,-55,23,-48)
  const thumb=ease(open/.89)*(near?.36:.94)
  d.bezierCurveTo(23,-45,23,-42,23,-38)
  d.bezierCurveTo(23+4*thumb,-38-6*thumb,23+4*thumb,-37-17*thumb,23+10*thumb,-36-17*thumb)
  d.bezierCurveTo(23+15*thumb,-35-16*thumb,23+11*thumb,-33-8*thumb,23+10*thumb,-31-3*thumb)
  d.bezierCurveTo(23+8*thumb,-22,18+2*thumb,-15,15,-10)
  d.bezierCurveTo(11,-5,...base(12.6,2),...base(12.6,17))
  c.fillStyle=grad(c,knuckle,-57,25,-52,[q.edge,q.light,q.glint,q.light,q.edge]);c.fill(d)
  c.save();c.clip(d)
  // Contact shadow belongs on the rear hand only.
  if(!near){
   c.save();c.globalAlpha*=ease(1-4*open)
   c.fillStyle=grad(c,5,-42,22,-42,[q.dark+'00',q.dark+'50',q.ink+'98'])
   c.fillRect(5,-96,22,100);c.restore()
  }
  c.fillStyle=grad(c,-7,-15,3,5,[q.light+'00',q.edge+'73',q.dark+'95'])
  c.fillRect(-31,-15,54,42)
  path(c,'M-25 3 Q-6 -9 7 -7 Q11 -7 16 -18 L20 20 H-27Z',q.dark+'44')
  path(c,'M-9 -13 Q-4 -16 1 -17 Q-7 -13 -9 -9 M3 -9 Q9 -11 11 -15 Q9 -10 3 -9',q.ink+'44')
  path(c,'M-9 -48 Q-1 -29 5 -28 Q0 -28 -6 -34 M-9 -32 Q0 -19 5 -21 Q-2 -20 -8 -26',q.dark+'55')
  // The dividers taper toward the knuckles. No finger splay or gaps.
  function fold(x,y,u,v,a,b){
   const crease=new Path2D()
   crease.moveTo(x,y);crease.quadraticCurveTo(u,v,a,b)
   crease.quadraticCurveTo(u-1.6,v,x-.9,y-.3)
   c.fillStyle=q.ink+'bd';c.fill(crease)
  }
  fold(knuckle+8.3,-68,knuckle+7,-55,knuckle+5,-43)
  fold(knuckle+16.4+curl,-85,knuckle+12,-63,knuckle+12,-47)
  fold(21.9+curl,-84,18,-65,18,-53)
  c.save();c.translate(knuckle,0)
  path(c,'M4 -59 Q4 -66 7 -66 L6 -60 Q5 -58 4 -59', '#fffaf3b8',q.dark+'91',.62)
  path(c,'M0 -43 Q2 -45 5 -43 Q1 -44 0 -42 M7 -53 Q8 -55 11 -54 Q8 -54 7 -53',q.ink+'69')
  path(c,'M3 -38 Q8 -41 9 -38 Q6 -39 3 -36 M2 -52 L4 -56 L3 -51Z','#fffaf4ba')
  c.restore()
  if(near){
   path(c,'M7 -39 Q2 -27 2 -20 Q1 -26 7 -39 M14 -42 Q11 -34 10 -26 Q9 -35 14 -42 M0 -41 Q5 -44 7 -41 Q3 -42 0 -39 M8 -44 Q13 -47 15 -44 Q12 -45 8 -42',q.dark+'8a')
  }else{
   path(c,'M11 -37 Q17 -36 21 -30 Q16 -35 11 -35 M5 -23 Q11 -26 15 -23 Q11 -25 5 -23',q.dark+'9b')
  }
  c.save();c.globalAlpha*=thumb
  fold(23.6,-38,19,-32,18,-24)
  path(c,'M23 -37 Q20 -26 15 -19 Q24 -28 23 -37',q.dark+'88')
  path(c,'M28 -45 Q30 -50 33 -51 Q31 -48 28 -45','#fff9f3bd')
  c.restore();c.restore()
  c.strokeStyle=q.ink;c.lineWidth=1.18;c.stroke(d)
 }
 // A separate relaxed curl for the bashful pose. The fingertips turn into
 // the palm in order, with the thumb across the first two joints.
 function tucked(c,q){
  const skin=grad(c,-20,-42,28,-27,[q.edge,q.glint,q.light,q.light,q.edge]);
  const d='M-14 9 L-13 -3 Q-23 -21 -22 -34 Q-21 -41 -17 -44 L-10 -53 Q-8 -58 -2 -57 L6 -64 Q11 -69 17 -64 L28 -56 Q34 -52 31 -46 Q30 -43 25 -44 L18 -47 L24 -39 Q31 -41 33 -35 Q38 -29 29 -19 Q27 -15 21 -12 L14 -2 L13 8Z';
  path(c,d,skin,q.ink,1.4);
  c.save();c.clip(new Path2D(d));
  path(c,'M-18 -23 Q-12 -11 -2 -14 Q8 -9 27 -20 L11 12 L-17 9Z M-10 -53 L4 -58 Q11 -61 16 -56 L22 -51 Q12 -57 7 -55 L-3 -46Z M-18 -43 Q-7 -48 -1 -43 L10 -32 Q-1 -41 -5 -41Z',q.dark+'89');
  path(c,'M-11 -52 Q-3 -52 0 -55 Q7 -60 12 -56 L24 -45 M-17 -44 Q-8 -49 -2 -46 L11 -36 Q16 -32 21 -36 M-20 -34 Q-15 -39 -9 -36 L0 -29 Q5 -25 9 -27 M24 -39 L17 -31 Q14 -26 17 -23 Q22 -20 28 -28',null,q.ink+'c4',1.19);
  path(c,'M23 -33 Q26 -39 30 -35 Q32 -32 27 -28 Q21 -26 23 -33 M-17 -32 Q-10 -32 -8 -25 Q-15 -26 -17 -32','#fff9f0ad',q.dark+'a0',.72);
  c.restore()
 }
 const highElbow=[[347,565],[341,578],[352,550]];
 const level=[443,448,437];
 function pairPose(data,p,j){
  const {i,p:q}=data,[wx,wy]=q.w,[x,y]=sockets[i].el;
  const blush=limit(p.shy||0),clap=limit(p.clap||0);
  const shy=blush>clap,raw=shy?blush:clap;
  const u=limit((raw-.003)/.945),k=ease(u),mid=4*k*(1-k);
  const side=j?1:-1,t=p.t||0,bend0=atan2(x-wx,wy-y);
  if(shy){
   const [hx,hy]=highElbow[i];
   const ex=x+(hx-x)*k-15*mid,ey=y+(hy-y)*k-5*mid;
   const tx=458+side*3+2*sin(t*3.8),ty=level[i]+(-23+side*6+2*sin(t*3.8));
   const yW=wy+(ty-wy)*(u*u*(1.8-.8*u));
   const turn=(PI+bend0-.1)*(1-ease(u/.91))+(.19+side*.06)*ease(u/.91);
   const reach=69*max(0,sin(turn))+max(0,cos(turn))*32;
   const xW=min(wx+(tx-wx)*(1-(1-u)**1.66),512-reach-24*(1-ease((u-.54)/.43)));
   return {ex,ey,xW,yW,turn,k,u,shy,press:0,bend0}
  }
  // The nearer wrist follows a slightly lower arc. Drive both palms along
  // the same screen-space axis, with a small overlap in projection only.
  const age=p.clapAge??-1,closing=age>1.16;
  const press=age<0?ease(((p.contact||0)-.12)/.75):limit(p.clapPressure||0);
  const kick=p.clapKick||0,spread=1-press;
  const chin=[283,267,286][i]+5*(p.pitch||0)+6*(p.bow||0)-3*(p.accent||0);
  const lull=ease((age-.58)/.16),settle=ease((age-.97)/.18);
  // Allow clearance for the rounder thumb when Gemini reopens.
  const travel=58+(i===2?4:0)-4*lull-6*settle;
  const tx=493.5-(travel+side*6)*spread,ty=chin+100+side*(.5+1.2*spread)+spread*(3+3*settle)+2*kick;
  const ex1=[364,361,366][i]-8*spread+2*kick;
  const ey1=[523,516,520][i]+spread*7+4*kick+side*1.7;
  const ex=x+(ex1-x)*k-(closing?53:52)*mid,ey=y+(ey1-y)*k+mid*(closing?19:9);
  const rise=PI+bend0,lift=u*.84+k*.16+mid*(closing?-.047:.012);
  const startLength=Math.hypot(x-wx,wy-y),finalLength=Math.hypot(tx-ex1,ty-ey1);
  const length=(startLength+(finalLength-startLength)*k)*(1-.254*mid);
  const angle=rise+(atan2(tx-ex1,ey1-ty)-rise)*lift;
  // Finish turning both palms before the first strike. Keep them
  // parallel on every rebound, until the elbows drop back to rest.
  const tilt=ease((u-.77)/.2);
  const turn=((rise-.1)*(1-lift)+mid*(closing?-.13:.18))*(1-tilt)
    +side*tilt*(.168-.088*spread+.022*kick);
  // Sweep the wrists around the outside of the fingertips' turning arc.
  // Otherwise the new profile brushes its partner as the hands roll through
  // horizontal on the way up and again on the way down.
  const free=ex+sin(angle)*length-5*mid;
  const track=394+(tx-394)*ease((u-.64)/.35);
  const x0=free+(track-free)*ease((u-.34)/.27);
  const y0=ey-cos(angle)*length;
  const drift=(3*(p.yaw||0)+5-4*kick+2*press)*k;
  return {ex,ey,xW:x0-side*drift,yW:y0,turn,k,u,shy,press,bend0}
 }
 // Claude's bell is part of the upper sleeve. The lining replaces the
 // resting embroidery and ruffle before the moving piece is painted.
 // Cache the narrow area of hair revealed by the moving sleeve. Feather
 // below the old hem so the longer curls stay in the original artwork.
 function teaLocks(c){
  c.save();c.translate(-180,-310);c.lineJoin=c.lineCap='round'
  // Cover just the hanging sleeve, keeping the original dress and side curls.
  // Taper the replacement locks below the shoulder to match the skirt seam.
  const root=grad(c,238,601,381,644,['#b6452c','#d05431','#89251e','#65231c','#96301d']);
  path(c,'M352 404 L397 421 L395 477 Q415 538 384 598 Q390 640 370 696 Q321 759 264 856 Q228 843 213 809 C174 754 235 682 246 629 Q311 593 334 516 Q315 508 328 484 Q338 481 352 404Z',root);
  path(c,'M375 409 Q297 487 330 567 Q350 618 226 677 C331 624 280 594 315 556 Q327 516 351 423Z',grad(c,309,486,365,505,['#78291c','#f47d4f','#c34827','#862217']),'#7b2b20');
  path(c,'M373 429 C336 495 383 491 336 575 Q380 517 370 472 Q395 535 344 604 Q381 584 353 642 Q383 608 393 561 L401 516Z','#80221c');
  path(c,'M383 476 C454 626 260 617 278 821 Q257 748 320 658 Q286 679 263 740 C266 627 365 641 383 476Z',grad(c,280,629,349,680,['#7e291e','#ec7442','#fa8d57','#b34426','#72231c']),'#732723',1.4);
  path(c,'M381 518 Q390 570 345 610 Q373 577 381 518 M320 658 Q365 602 380 582 Q355 624 320 658','#7e20198a');
  path(c,'M377 563 Q364 596 333 624 Q361 602 377 563','#ffd393ba');
  path(c,'M237 675 C199 724 169 816 248 857 Q212 827 231 770 Q221 830 277 845 Q223 822 273 721 Q222 754 237 675Z',grad(c,189,766,264,793,['#8a2e23','#ea7544','#b24829','#a73723','#70221c']),'#70261f',1.25);
  path(c,'M214 760 Q202 799 228 835 Q211 802 214 760','#8e311eab');
  path(c,'M351 483 C346 603 234 577 209 741 Q219 718 246 700 C206 766 216 836 294 865 Q218 787 310 686 Q377 611 351 483Z',grad(c,238,624,340,678,['#7d2d20','#b24629','#f57644','#fc9862','#b63e27','#672416']),'#74241e',1.45);
  path(c,'M347 555 Q328 639 243 704 Q332 658 347 555 M266 688 Q214 776 265 826 Q225 766 266 688 M338 609 Q335 637 300 665 Q330 633 338 609','#79211289');
  path(c,'M269 668 Q319 604 319 600 Q305 629 269 668 M236 747 Q221 774 243 815 Q230 772 236 747 M340 563 Q341 617 286 671 Q337 611 340 563','#ffcc92a3');
  path(c,'M353 525 Q344 601 274 658 M313 619 Q250 655 226 711 M367 613 Q321 670 296 729 M271 689 C220 744 226 808 270 849',null,'#7f322460',1.3);

  // Fine strands crossing the shaded mass preserve the printed hair contour.
  path(c,'M354 531 C359 685 179 701 256 818 C221 798 195 726 302 639 Q344 601 354 531Z',grad(c,226,695,262,715,['#6e231f','#ab3b25','#e66339','#9b3220']),'#70261b',1.18);
  path(c,'M375 569 C379 682 210 735 259 833 Q227 755 326 664 Q353 635 375 569Z',grad(c,307,648,330,667,['#b6432f','#ff9a66','#df5835','#8b2c1a']),'#65201a',1.16);
  path(c,'M351 592 Q343 630 283 680 Q347 631 351 592 M237 728 Q213 781 252 810 Q216 763 237 728','#ffa77393');
  path(c,'M394 462 C482 630 257 645 273 795 C212 722 414 621 394 462Z',grad(c,314,608,384,650,['#7c261f','#9d311b','#dc602f','#f58148','#82291d']),'#76271a',1.4);
  path(c,'M343 654 Q422 568 398 490 Q418 549 382 616 M268 778 Q269 719 321 683 Q280 717 268 778','#7e251c');
  path(c,'M400 573 Q405 614 321 700 Q385 629 400 573','#fe975b98');
  path(c,'M404 553 Q406 606 322 689 M401 568 Q392 608 345 649 M276 722 Q308 675 340 629 M261 678 Q313 636 325 617',null,'#631f195e',1.14);
  path(c,'M271 779 Q257 748 302 698 Q257 737 271 779 M378 610 Q407 569 398 515 Q403 565 378 610','#ffad65ac');

  path(c,'M389 558 Q407 621 314 680 Q253 722 280 813 C214 730 331 662 355 637 Q382 610 389 558Z',grad(c,285,676,332,716,['#682320','#b94527','#ec7348','#af3d21','#692020']),'#73221c',1.2);
  path(c,'M306 677 C386 613 381 568 388 568 Q388 616 306 677 M276 715 Q259 754 277 794 Q250 748 276 715','#f89868ac');
  path(c,'M394 554 Q427 603 341 665 C291 700 262 754 309 815 Q258 792 282 724 Q298 690 333 660 Q401 601 394 554Z',grad(c,305,682,330,709,['#60211e','#e9663c','#d45736','#68231e']),'#702119',1.3);
  path(c,'M355 644 C295 677 227 746 302 837 Q229 794 257 728 Q272 692 355 644Z',grad(c,262,709,295,729,['#7a2318','#f67c4b','#c04729','#72201d']),'#76241c',1.2);
  path(c,'M373 447 Q345 492 313 571 Q335 557 361 510 Q346 552 317 578 Q368 550 373 447Z',grad(c,317,538,359,551,['#a3341b','#d85e39','#9a321c','#71211a']),'#76241c',1)
  path(c,'M352 502 Q344 535 324 557 Q351 532 352 502','#fc996798')
  path(c,'M340 655 Q215 731 281 802 M393 598 Q391 618 347 655 M380 630 Q376 647 323 690',null,'#ffb083a8',1.45);
  c.restore()
  c.save();c.globalCompositeOperation='destination-in';
  c.fillStyle=grad(c,0,370,0,506,['#000','#000b','#0000']);c.fillRect(0,0,270,605);c.restore()
 }
 function teaSleeve(c,data,ex,ey,k,right,wave=false){
  const {art,z}=data.coat;
  const [sx,sy]=wave?coats[1].s:[383,410];
  const [rx,ry]=wave?coats[1].rest:[330,624];
  const d=Math.hypot(ex-sx,ey-sy);
  // Measure the projected length after the width change, keeping both
  // endpoints fixed when the sleeve compresses.
  const width=1-(wave?.04:.13)*k,dx=(sx-rx)*width,dy=ry-sy;
  const height=Math.sqrt(max(1,d*d-dx*dx))/dy;
  const a=atan2(sx-ex,ey-sy)-atan2(dx,dy*height);
  c.drawImage(data.coat.back,180,310)
  function toCloth(){
   c.translate(ex,ey);c.rotate(a);c.scale(width,height);c.translate(-rx,-ry);
  }
  // Gather the flounce at the elbow as the sleeve turns upwards.
  // Clip the embroidered panel, lining and inner folds together.
  const fold=ease((k-.06)/.68)
  c.save()
  if(fold>0){
   const w=138-113*fold,h=156-134*fold
   c.translate(ex,ey)
   c.beginPath();c.moveTo(-190,-305);c.lineTo(-w-14,-68)
   c.bezierCurveTo(-w-16,-35,-w,-25,-w,-7)
   c.bezierCurveTo(-w,h*1.28,w,h*1.28,w,-7)
   c.bezierCurveTo(w,-35,w+9,-38,w+19,-68)
   c.lineTo(190,-305);c.closePath();c.clip()
   c.translate(-ex,-ey)
  }
  toCloth();
  const silk=grad(c,316,501,392,523,['#986558','#d6b0a0','#fff2e8','#f4ddd1','#d1ab9c','#9d675a']);
  path(c,'M356 402 Q352 438 342 484 Q347 497 338 525 L306 594 L294 625 Q335 656 371 632 C371 582 401 543 401 512 Q397 489 411 466 L422 411Z',silk,'#733f3c',1.25);
  path(c,'M403 455 C387 476 398 487 383 509 Q384 496 377 469 Q400 442 398 431 M381 513 Q376 560 346 591 Q353 587 351 572 M356 623 Q382 583 392 544 Q374 570 370 580','#9e635344');
  path(c,'M372 518 Q369 558 344 583 Q365 552 372 518 M403 478 Q400 502 391 513 Q399 509 395 490','#fff9ef');
  path(c,'M353 583 Q381 546 384 509 M369 546 Q361 578 338 594 M391 503 Q391 520 374 551',null,'#ac78733f',1.2);
  // Keep the embroidered fabric in the same frame as the elbow joint.
  c.drawImage(z,193,292)
  c.restore();
  c.save();
  // Preserve each side's own shoulder cape and face-framing lock.
  const lock=right?
   'M388 418 L417 416 Q391 464 421 539 L412 535 C376 499 375 449 388 418Z':
   'M392 417 L415 414 Q395 468 423 542 L417 537 Q375 487 392 417Z';
  c.clip(new Path2D('M373 359 L438 360 L425 398 L416 420 L389 432 L342 410 L373 359Z '+lock));
  if(right){c.translate(1024,0);c.scale(-1,1)}
  c.drawImage(art,0,0);c.restore();
  // The lowered forearm is inside the same bell. Bring its near lip
  // forward until the forearm turns up and covers the lip itself.
  if(k>=.29)return
  return ()=>{
   // Roll the front edge off the rising forearm without making either
   // layer transparent or showing the embroidery through the sleeve.
   const lip=ease((k-.018)/.272)
   c.save();toCloth()
   c.beginPath();c.moveTo(245,505+194*lip)
   c.quadraticCurveTo(306,550+157*lip,385,505+194*lip)
   c.lineTo(385,702);c.lineTo(245,702);c.closePath();c.clip()
   c.clip(new Path2D('M248 627 Q287 597 326 551 L369 538 L379 682 H248Z'))
   c.drawImage(z,193,292);c.restore()
  }
 }

 // Prepare the occluded hair and the hanging silk as independent layers.
 // Both are built before the relaxed wrist is removed from the illustration.
 function geminiArt(img,wave){
  const locks=document.createElement('canvas'),silk=document.createElement('canvas')
  locks.width=295;locks.height=435
  const b=locks.getContext('2d');b.translate(-150,-445)
  // Follow the edge of the cape. The clasp, waist chain, outer curls and
  // tail stay in the untouched body layer.
  const edge='M351 464 Q314 487 315 511 C305 551 270 570 240 617 Q223 638 230 672 Q209 699 205 726 C199 765 209 810 222 833 Q238 848 252 828 L347 684 Q382 676 375 624 Q410 604 408 584 L419 510 L426 491 Q393 473 351 464Z'
  b.save();b.clip(new Path2D(edge))
  const under=grad(b,289,674,351,705,['#674094','#594094','#413275','#35255d','#3e3069'])
  b.fillStyle=under;b.fillRect(150,445,295,435)
  // Carry the painted strand texture behind the sleeve, in the direction
  // of each curl. Sample only the lock outside the relaxed hand.
  function lock(d,start,end,axis,w,shade){
   b.save();b.clip(new Path2D(d))
   for(let y=start;y<end;y++){
    const t=(y-start)/(end-start),v=682+99*t
    const sx=204-17*sin(t*2.15)+14*(1-t)**5
    b.drawImage(img,sx-5,v,30,1,axis(t)-w/2,y,w,1)
   }
   b.fillStyle=shade;b.fillRect(150,start,295,end-start)
   b.restore()
   path(b,d,null,'#33215d99',1.25)
  }
  lock('M408 442 C339 561 304 612 295 754 C326 664 399 649 407 573 Q412 511 408 442Z',
   458,765,t=>404-94*t-10*sin(PI*t),129,'#17155678')
  lock('M349 437 C350 576 208 557 194 757 Q260 690 294 601 Q328 547 349 437Z',
   458,761,t=>350-146*t+12*sin(2*PI*t),102,'#32207653')
  lock('M369 508 C316 568 275 654 256 729 Q231 784 236 839 C280 737 337 730 342 650 Q343 588 369 508Z',
   505,842,t=>351-103*t-11*sin(PI*2*t),91,'#2e1b6979')
  lock('M388 475 C312 594 240 588 228 708 Q199 765 250 844 C281 791 275 759 297 707 C325 632 315 603 388 475Z',
   475,846,t=>394-157*t-47*sin(PI*t),109,'#431e891d')
  path(b,'M391 473 C335 579 248 615 233 716 C218 799 249 797 237 844 C266 774 232 761 260 683 C290 600 356 561 391 473Z',
   grad(b,221,671,287,713,['#7544b885','#f297ff68','#7444b74f']),'#4f2f8869',1.25)
  path(b,'M324 567 C273 624 225 631 231 749 C244 675 254 646 324 567 M258 802 C285 705 275 667 326 597 Q291 665 291 692 Q276 764 258 802','#361f725f')
  path(b,'M349 543 Q326 576 289 615 Q327 580 349 543 M259 669 C237 697 243 756 239 764 Q235 686 259 669 M285 728 Q315 676 321 609 Q312 687 285 728 M361 554 Q336 611 330 646 Q344 593 361 554','#eaa6ff61')
  path(b,'M317 577 Q268 626 260 665 M245 716 Q241 777 249 811 M280 683 Q294 620 323 581',null,'#ecbcff59',1.6)
  path(b,'M351 569 Q356 607 328 663 Q360 613 351 569 M373 543 Q371 607 332 653 Q381 605 373 543 M274 772 Q313 706 316 656 Q312 717 274 772 M341 678 Q378 640 395 583 Q397 633 341 678','#a393f558')
  path(b,'M405 520 Q403 590 360 628 Q392 599 392 545 M331 626 Q350 664 269 761 Q326 693 331 626','#3023676d')
  b.restore()
  // Blend the cut into the original curl without fading over the old wrist.
  const pixels=b.getImageData(0,0,295,435),rgba=pixels.data
  for(let y=0;y<435;y++)for(let x=0;x<295;x++){
   const u=x+150,v=y+445
   const left=v<630?342-(v-475)*.64:v<690?242-(v-630)*.21:v<755?229-(v-690)*.33:207
   rgba[(y*295+x)*4+3]*=ease((u-left+14)/24)*ease((829-v)/18)
  }
  b.resetTransform();b.clearRect(0,0,295,435);b.putImageData(pixels,0,0)
  // Join the lower locks to the higher shoulder cut used by a wave.
  // Fade within the hair, keeping the original shoulder intact at rest.
  for(let y=0;y<435;y++)for(let x=0;x<295;x++)rgba[4*(y*295+x)+3]*=ease((y-31)/67)
  const mix=document.createElement('canvas');mix.width=295;mix.height=435
  mix.getContext('2d').putImageData(pixels,0,0)
  wave.drawImage(mix,-30,135)
  // Follow the scalloped hem, replacing the part concealed by the cuff
  // with the inside of the bell. The outer folds keep the atlas texture.
  silk.width=204;silk.height=250
  const h=silk.getContext('2d');h.translate(-230,-450)
  const hem='M355 463 L345 483 Q330 495 333 508 L341 521 Q321 554 256 626 C244 637 255 661 271 671 Q282 657 303 665 Q316 674 325 683 C337 673 369 680 370 659 L370 620 Q409 602 404 578 Q414 538 411 494 L391 468Z'
  h.lineJoin='round'
  h.save();h.clip(new Path2D(hem));h.drawImage(img,0,0)
  path(h,'M257 636 Q293 624 339 566 L348 599 Q315 638 347 684 L250 694Z',
   grad(h,268,621,343,645,['#82629c','#baa3cc','#a181b6','#c1add3','#856b9f']),'#82679a',1)
  path(h,'M277 664 Q294 648 315 669 L330 683 Q341 663 359 665 Q341 645 336 601 Q311 630 277 664Z',
   grad(h,290,638,351,658,['#9376ac','#ddd0eb','#8568a6','#c7a9d4']),'#7b5c98',1)
  h.save()
  // The underside of the original frill supplies the small
  // folds where the wrist had obscured the lining.
  h.clip(new Path2D('M255 635 Q308 620 332 588 Q332 631 366 671 L301 695 L253 674Z'))
  h.globalAlpha=.68;h.drawImage(img,334,446,76,52,247,588,132,113);h.restore()
  path(h,'M264 659 Q274 638 309 620 Q291 637 280 662 M308 666 Q324 663 334 616 Q328 654 342 680',grad(h,270,624,316,682,['#fae8fa06','#8366a85a','#5b4b909f']))
  path(h,'M296 656 Q313 640 316 628 Q317 639 296 656 M345 664 Q342 657 342 647 L355 663Z','#ffffffe0')
  h.restore()
  path(h,'M255 642 C257 657 271 661 271 671 Q282 657 303 665 Q316 674 325 683 C337 673 369 680 370 659 L370 620 Q409 602 404 578',null,'#6a517f',2)
  path(h,'M257 642 C260 654 270 659 272 667 Q285 655 303 663 Q313 669 325 680 C335 671 366 678 368 658',null,'#fff1c7',1.7)
  return {locks,silk}
 }
 function geminiElbow(c,data,ex,ey,k,kick){
  const rig=sockets[2],sx=373,sy=469,r=rig.rad+2.6*k;
  const length=Math.hypot(ex-sx,ey-sy)
  // Hang the fabric from the armband. The folds gather behind the elbow
  // while the forearm moves independently in front of the opening.
  c.save();c.translate(sx,sy);c.rotate(atan2(sx-ex,ey-sy));
  c.scale(1,length/100);
  const d=new Path2D()
  d.moveTo(-21,-3);d.bezierCurveTo(-27,26,-r,77,-r,100);
  d.bezierCurveTo(-r,116,r,116,r,100);d.bezierCurveTo(r+1,79,25,39,22,-3);d.closePath()
  c.fillStyle=grad(c,-25,20,24,20,rig.tones)
  c.fill(d);c.lineWidth=1.3;c.strokeStyle=rig.edge;c.stroke(d);c.clip(d)
  path(c,'M-24 7 Q0 35 22 8 L21 15 Q11 29 9 58 L11 24 Q0 34 -10 22 Q-18 46 -10 74 Q-21 61 -20 22Z M19 63 Q-5 84 -22 80 Q5 87 19 63','#653e8559')
  path(c,'M-11 76 Q3 88 24 50 Q8 89 -11 76 M2 25 L6 32 L-3 62Z','#fffffba2')
  c.restore()
  c.save()
  c.translate(sx,sy)
  c.transform(1-.36*k,0,(ex-344-4*kick)/155,1+(ey-576-2*kick)/134,0,0)
  c.translate(-sx,-sy)
  c.drawImage(data.coat.silk,230,450)
  c.restore()
  // The original armband hides the shoulder end of this segment.
  c.save()
  c.clip(new Path2D('M334 416 H426 V509 L393 493 L372 494 L357 483 L327 476Z'))
  c.drawImage(data.coat.z,193,292)
  c.restore()
 }

 // Gemini's palms turn from a three-quarter view to the little-finger
 // edge. Keep the contact plane in the same place as the other two rigs.
 function geminiPalm(c,q,open,bend,near){
  const wrist=(x,y)=>[x*cos(bend)-y*sin(bend),x*sin(bend)+y*cos(bend)]
  const turn=ease(open),curl=1.26*turn
  const little=(near?-4:-1)-1.4*turn,ring=7-(near?2.5:0)-.38*turn
  const thumb=ease((open-.12)/.82)*(near?.78:.93)
  const hand=new Path2D()
  hand.moveTo(...wrist(-12,16))
  hand.bezierCurveTo(...wrist(-12,3),little-5,-10,little-4,-22)
  hand.bezierCurveTo(little-3,-31,little-1,-35,little,-44)
  // Round each pad separately. The middle finger leads by half a nail.
  hand.bezierCurveTo(little+1.6,-54,ring-6.3,-69,ring,-67)
  hand.bezierCurveTo(ring+.3,-76,ring+.5,-87,13+curl*.8,-85)
  hand.bezierCurveTo(14+curl,-93.5,19+curl,-94,20+curl,-85)
  hand.bezierCurveTo(24.4+curl,-84,24+curl,-77,24+curl,-71)
  hand.bezierCurveTo(24+curl,-59,23,-52,23,-42)
  // Keep a rounded thumb as it turns behind the palm, rather than
  // shortening it in both dimensions until it becomes a spike.
  hand.bezierCurveTo(23+4*thumb,-42-6*thumb,23+5*thumb,-41-11*thumb,23+9*thumb,-41-11*thumb)
  hand.bezierCurveTo(23+15*thumb,-40-11*thumb,23+12*thumb,-32-4*thumb,23+10*thumb,-29)
  hand.bezierCurveTo(22+8*thumb,-21,18+thumb,-15,15,-10)
  hand.bezierCurveTo(11,-4,...wrist(12,3),...wrist(12,16))
  c.fillStyle=grad(c,little-4,-42,26,-39,['#f4c7d0','#ffe9e6','#fff4ef','#ffe9e2','#f5c2c3'])
  c.fill(hand)
  c.save();c.clip(hand)
  if(!near){
   c.save();c.globalAlpha*=ease(1-4*open)
   c.fillStyle=grad(c,6,-42,24,-42,[q.dark+'00',q.dark+'54',q.ink+'99'])
   c.fillRect(6,-95,24,100);c.restore()
  }
  c.save();c.rotate(bend)
  c.fillStyle=grad(c,0,-13,0,6,[q.dark+'00','#e6a8b268','#ad6c929c'])
  c.fillRect(-36,-13,71,40)
  c.restore()
  // Show the knuckles on the near hand, the base of the thumb on the far one.
  if(near){
   path(c,'M-9 -40 Q-3 -45 2 -41 Q-3 -43 -9 -36 M2 -43 Q8 -47 12 -43 Q8 -45 2 -41 M6 -38 Q2 -22 0 -18 Q1 -31 6 -38 M16 -37 Q11 -25 10 -21 Q10 -30 16 -37',q.dark+'82')
   path(c,'M-3 -44 Q1 -50 4 -45 Q0 -47 -3 -44 M6 -46 Q10 -50 13 -46 Q9 -48 6 -46','#fff9f5dc')
  }else{
   path(c,'M0 -40 Q6 -36 14 -36 Q8 -35 0 -38 M1 -28 Q6 -30 12 -26 Q6 -28 1 -27 M-8 -21 Q-6 -17 4 -15 Q-4 -15 -8 -21',q.dark+'98')
  }
  function crease(x,y,a,b,u,v){
   const d=new Path2D()
   d.moveTo(x,y);d.quadraticCurveTo(a,b,u,v)
   d.quadraticCurveTo(a-1.8,b,x-1,y-.2)
   c.fillStyle=grad(c,x,y,u,v,[q.ink+'dc',q.ink+'92',q.ink+'32']);c.fill(d)
  }
  crease(ring+.4,-67,ring-1.4,-54,little+7,-44)
  crease(13.4+curl*.8,-85,12,-63,ring+5,-46)
  crease(20.5+curl,-85,18,-66,17,-48)
  c.save();c.translate(little,0)
  path(c,'M1.7 -59 Q2.5 -65 5.6 -65 L4.7 -59 Q3 -57 1.7 -59','#fffaf3bf',q.dark+'87',.58)
  path(c,'M1 -50 Q3 -52 6 -50 Q3 -51 1 -49 M9 -57 Q12 -59 15 -57 Q11 -58 9 -56 M18 -59 Q21 -60 23 -58 Q20 -60 18 -58',q.ink+'63')
  c.restore()
  c.save();c.globalAlpha*=thumb
  path(c,'M23 -42 Q20 -37 18 -23 Q21 -31 25 -36 Q22 -34 23 -42',q.dark+'98')
  crease(23.4,-42,19,-34,18,-24)
  path(c,'M26 -45 Q29 -51 32 -50 L30 -45 Q28 -44 26 -45','#fff7eebb')
  c.restore();c.restore()
  c.strokeStyle='#81495d';c.lineWidth=1.12;c.stroke(hand)
 }

 // The old ruffle included a piece of the resting wrist. Replace just its
 // opening, in forearm coordinates, so the hand can pivot inside the lining.
 function geminiCuff(c,data,dir,length,bend0,press){
  const fold=ease((press-.4)/.54)
  function local(){
   c.save();c.rotate(dir+PI);c.scale(1,min(1,length/132))
  }
  local()
  // Retain the original piping, silk and gold bands below the frill.
  c.save();c.clip(new Path2D('M-16 17 H16 L17 30 L39 87 V148 H-39 V87 L-17 30Z'))
  c.rotate(-PI-bend0);c.translate(-data.p.w[0],-data.p.w[1])
  c.drawImage(data.cuff,146,534);c.restore()
  // The inside pleat closes as the wrists approach one another.
  const lip=30-12*fold,h=-13+8*fold
  const lining=grad(c,-30,-6,26,4,['#9571ac','#c9b6e3','#715584','#604470','#bfa7d9','#987bb1'])
  path(c,`M-17 27 L-32 -7 Q-33 -13 -26 -14 Q-23 -19 -15 -17 Q-4 -14 4 -15 Q${lip-5} ${h-4} ${lip-3} ${h} Q${lip+1} ${h+1} ${lip+1} -1 L16 26 Q0 29 -16 26Z`,lining,'#785985',1.14)
  path(c,'M-27 -13 Q-20 -11 -19 4 L-16 -15 L-23 -12 M-31 -8 Q-28 -10 -26 4 L-27 -9','#ede0ff9b')
  path(c,`M10 -13 Q${lip-7} -4 ${lip-9} 0 Q${lip-8} -7 10 -13 M${lip-5} ${h-.5} L${lip-4} -3 L${lip} -4Z`,'#f3dfff6f')
  c.restore()
  // This front edge is painted last. It masks the base of the palm with
  // a single shallow curve, even when the wrist bends across the frill.
  return ()=>{
   local()
   const silk=grad(c,-29,4,26,14,['#b7a0ce','#e6d6f3','#fff5f1','#f3ddec','#fff9f0','#c4aed8'])
   path(c,`M-32 -8 Q-29 -3 -20 -6 Q-14 -5 -13 -3 C-5 3 5 3 13 -3 Q${lip-3} -6 ${lip+1} -2 Q${lip+4} 5 17 26 Q-1 32 -17 26 Q-26 12 -32 -8Z`,silk,'#876991',1.02)
   path(c,'M-29 -4 Q-18 12 -12 23 L-18 -5 Q-12 7 -5 24 L-9 -1 Q-4 5 2 23 L-2 1 Q-2 13 8 27 Q-4 29 -15 26Z','#987bb648')
   path(c,'M-25 -4 Q-14 11 -11 22 L-16 -4 Q-12 15 -5 24 M-9 0 Q0 22 5 26 L0 1 Q2 14 11 24','#fffff6b8')
   path(c,`M${lip} -1 Q${lip-7} 5 13 0 Q14 9 9 22 Q18 12 ${lip} -1Z`,'#82649e57')
   path(c,'M-26 -4 Q-14 -6 -18 5 Q-17 -3 -26 -4 M-16 -2 Q-11 5 -9 16 Q-16 5 -16 -2 M2 4 Q7 6 8 19 L8 1 Q5 4 2 4','#966da33a')
   path(c,'M-14 -3 Q-3 6 13 -3 M-17 24 Q0 30 17 24',null,'#c89669',.98)
   path(c,'M-14 -2 Q-1 7 12 -2 M-14 24 Q-2 28 12 25',null,'#ffedc5',1.03)
   c.restore()
  }
 }

 function paired(c,data,p,j,still){
  const {i,p:q,cuff}=data,rig=sockets[i],[wx,wy]=q.w;
  const {ex,ey,xW,yW,turn,k,u,shy,bend0,press}=pairPose(data,p,j);
  const dir=atan2(ex-xW,yW-ey),length=Math.hypot(xW-ex,yW-ey);
  const {tones,edge}=rig,r=rig.rad+2.6*k;
  c.lineJoin=c.lineCap='round';
  let nearHem;
  if(i===0)dragonUpper(c,data,ex,ey,u);
  else if(i===1)nearHem=teaSleeve(c,data,ex,ey,k,j);
  else{
   // Keep the original cape seam behind the arm on lift and return.
   if(u<.25){
    c.save();c.globalAlpha*=1-ease((u-.08)/.17);c.clip(new Path2D(rig.seam));
    c.drawImage(still,146,534);c.restore()
   }
   geminiElbow(c,data,ex,ey,k,shy?0:p.clapKick||0);
  }
  c.save();c.translate(ex,ey);c.rotate(dir);
  if(i===0)dragonForearm(c,length);
  else{
   const shape=new Path2D();
   shape.moveTo(-12,length+2);
   shape.bezierCurveTo(-13,length*.64,-r-4,length*.38,-r,0);
   shape.bezierCurveTo(-r,-1.19*r,r,-1.19*r,r,0);
   shape.bezierCurveTo(r+4,length*.32,13,length*.78,12,length+2);
   shape.closePath();
   c.fillStyle=grad(c,-r,0,r,0,tones);c.fill(shape);
   c.strokeStyle=grad(c,0,-r,0,29,[edge+'6a',edge+'a8',edge]);c.lineWidth=1.31;c.stroke(shape);
   c.save();c.clip(shape);
   path(c,'M-24 1 Q-9 10 -4 42 L-6 21 Q-15 31 -15 59 Q-17 31 -24 1 M-9 5 Q-4 22 15 6 Q5 20 8 32 Q-2 24 -9 5',i===1?'#95593845':'#69539e52');
   path(c,'M-16 5 Q-12 8 -5 29 M-13 43 Q-9 31 5 18 M19 9 Q16 31 18 46',null,edge+'88',1.03);
   path(c,'M3 5 Q11 18 11 51 Q20 13 3 5','#fffdfaaa')
   c.restore()
  }
  c.restore();
  // Fold the hanging fabric over the near edge of the moving elbow.
  // Preserve a single connected opening as the arm turns up.
  if(i){
   c.save();c.translate(ex,ey);c.globalAlpha*=ease((u-.18)/.52);
   const silk=i===1?['#956e60','#ead2c3','#fff4e9','#efdbca']:['#a28ac4','#d9c5ef','#f8eeff','#d0bbe2'];
   if(i===1){
    path(c,'M-27 -11 Q-26 14 -6 17 Q12 22 24 5 Q18 26 -6 23 Q-27 19 -27 -11Z',grad(c,-26,8,17,28,silk),'#9c7568',1.1);
    path(c,'M-21 7 Q-6 29 19 14',null,'#fff8e8',1.35)
   }else{
    path(c,'M-19 -27 Q-29 -1 -15 12 Q1 30 23 6 Q14 27 2 29 Q-13 29 -25 15 Q-33 1 -19 -27Z',grad(c,-26,8,17,28,silk),'#816a98',1.11);
    path(c,'M-21 -17 Q-24 15 -4 17 Q9 22 20 11',null,'#fada97',1.75);
    path(c,'M-21 -12 Q-19 -3 -11 -5 Q-7 -2 -1 -1 Q-10 -1 -14 6 Q-16 -3 -21 -12 M-8 16 Q-6 10 4 4 Q-3 12 4 17Z','#8260a35f')
    path(c,'M-17 -6 Q-13 -2 -9 -3 Q-14 1 -17 -6 M-1 14 L6 6 Q0 14 8 14Z','#fffaf3d6')
   }
   c.restore();
  }
  c.save();c.translate(xW,yW);
  if(i===2&&!shy){
   const front=geminiCuff(c,data,dir,length,bend0,press)
   c.save();c.rotate(turn)
   geminiPalm(c,q,(1-press)*k,dir+PI-turn,j)
   c.restore();front();c.restore()
   return
  }
  const roll=dir-bend0;
  c.save();c.rotate(turn);
  if(shy)tucked(c,q);else profile(c,q,(1-press)*k,dir+PI-turn,j);
  c.restore();
  if(!shy){
   // The inner ruffles fold toward the forearm before the palms meet.
   // Keep the outer trim and the attachment at the wrist full size.
   const fold=ease((press-.48)/.48)*k;
   if(fold>0){
    const edge=15+28*(1-fold)
    const rim=new Path2D()
    rim.moveTo(-165,-100);rim.lineTo(edge+5,-100);rim.lineTo(edge,-9)
    rim.quadraticCurveTo(edge+1,7,edge-4,16)
    rim.quadraticCurveTo(edge-8,30,edge-20,54)
    rim.lineTo(edge-31,300);rim.lineTo(-300,300);rim.closePath()
    c.clip(rim)
   }
   // Foreshorten the sleeve along the same axis as the moving arm.
   c.rotate(dir);c.scale(1,min(1,length/[86,146,132][i]))
   c.rotate(-dir)
  }
  c.rotate(roll);c.translate(-wx,-wy);
  // Exclude the piece of the resting wrist baked into the two ruffles.
  // The turning wrist continues underneath the illustrated edge.
  if(i===1&&!shy){
   const mask=new Path2D('M253 762 L259 760 L264 756 Q271 766 279 767 L277 786 L244 776Z')
   mask.rect(146,534,265,400)
   c.save();c.clip(mask,'evenodd');c.drawImage(cuff,146,534);c.restore()
  }else c.drawImage(cuff,146,534);
  if(i===1){
   // Gold piping closes the foreshortened top of the buttoned cuff.
   path(c,'M292 642 Q320 643 346 668 L340 683 Q311 656 285 661Z',grad(c,287,650,341,671,['#ac7461','#f8dcc6','#fff3e3','#d9b09c','#b07964']),'#925d4b',1.15);
   path(c,'M292 646 Q319 646 344 671 M289 656 Q311 652 341 678',null,'#ca9355',1.12);
   path(c,'M298 650 Q307 648 317 654',null,'#fffbed',2);
  }
  c.restore();
  nearHem?.();
 }
 function draw(c,data,p){
  const {p:q,i,hand,cuff}=data,rig=sockets[i];
  for(let j=0;j<2;j++){
   const s=j?1:-1,[x,y]=rig.el,[wx,wy]=q.w,a=p.arms[j];
   const wave=limit((p.i||0)===j?p.wave||0:0),clap=limit(p.clap||0),shy=limit(p.shy||0);
   const amp=limit(Math.abs(p.speed||0)*1.9),phase=p.phase||0;
   const flutter=limit((a.r*s-.56*wave)*1.85,-1,1),beat=limit((-a.x*s-51*clap)/43)*clap;
   const busy=max(clap,shy),air=p.air||0;
   const swing=(-.36*amp+.45*s*sin(phase)*amp)*(1-busy);
   const theta=-clap*2.17+.07*beat-1.79*shy+.67*air*(1-busy)+swing;
   const still=j?data.right:data.still;
   c.save();if(j){c.translate(1024,0);c.scale(-1,1)}
   if(wave>.002){greeting(c,data,wave,flutter,j,p.waveAge);c.restore();continue}
   if(busy>.003){paired(c,data,p,j,still);c.restore();continue}
   const idle=limit((.017-Math.abs(theta))/.014);
   if(idle>=1){c.drawImage(still,146,534);c.restore();continue}
   const L=Math.hypot(wx-x,wy-y),bend0=atan2(x-wx,wy-y),ang=bend0+theta;

   const ex=x-(i===2?4:8)*(clap+shy);
   const ey=y+14*(clap+shy);
   const {tones,edge,rad:r}=rig;
   c.lineJoin=c.lineCap='round';
   sleeve(c,i,rig,ex,ey,still);
   c.save();c.translate(ex,ey);c.rotate(ang);
   const axis=grad(c,-r*1.2,0,r*1.2,0,tones);
   c.beginPath();c.moveTo(-13,L-3);
   c.bezierCurveTo(-12,L-37,-r-6,42,-r,0);
   c.bezierCurveTo(-r,-r*1.26,r,-r*1.26,r,0);
   c.bezierCurveTo(r+6,39,10,L-43,13,L-3);
   c.closePath();c.fillStyle=axis;c.fill();
   const rim=grad(c,0,-r,0,22,[edge+'0d',edge+'83',edge,edge]);
   c.lineWidth=1.3;c.strokeStyle=rim;c.stroke();
   if(i===0){
    path(c,'M-14 -1 Q-16 22 -13 47 Q-14 12 -8 -4Z','#ecabb063');
    path(c,'M10 13 Q15 25 14 52 Q18 31 10 13Z','#ffffffae');
    path(c,'M-9 16 Q-4 11 2 14',null,'#bd677339',.9)
   }
   if(i===2){
    path(c,'M-20 19 Q-19 15 -4 18 L8 10 Q18 21 18 33 L10 24 Q-6 26 -20 19',grad(c,-19,20,17,30,['#61458155','#efccda70','#8d68a366']),null);
    path(c,'M-15 20 L6 18 L4 26 Q-8 35 -11 48 M15 14 Q9 32 12 48',null,'#65478f77',.95);
   }
   if(i!==0){
    path(c,'M-17 0 Q-13 9 -3 41 Q-9 15 -1 5 Q-9 9 -17 0 M-1 9 Q2 5 16 36 Q11 5 -1 9',i===2?'#9978ad4a':'#96655045');
    path(c,'M6 15 Q20 31 16 48 L12 23Z','#fff8f2a8');
    path(c,'M-14 -1 Q-10 6 -2 8 Q-8 15 -6 26 M2 9 Q15 12 17 25',null,i===2?'#8c6b9a87':'#a7786987',.94);
    path(c,'M-19 8 Q-19 29 -14 64 L-11 31 Q-17 29 -19 8Z',i===2?'#bea5d44a':'#a9735962')

   }
   // Relaxed, side-on fingers open as the wrist rolls to face camera.
   const f=limit(busy/.79),k=f*f*(3-2*f);
   const turn=busy>.0001;
   if(!turn){
    c.save();c.rotate(-bend0);c.translate(-x,-y);c.drawImage(hand,146,534);c.restore()
   }
   else{
    c.save();c.translate(0,L-3);
    const bend=-clap*(.94-.23*beat)-.11*shy;
    c.rotate(PI+bend-.12*(1-k));
    c.scale(.79+.21*k-.38*clap-.19*shy,1.28-.29*k);
    palm(c,q,0,flutter,i,1-limit(busy/.42));c.restore()
   }
   c.rotate(-bend0);c.translate(-x,-y);c.drawImage(cuff,146,534);
   if(i===1){
    path(c,'M292 652 Q310 661 342 661 L341 669 Q318 672 288 660Z',grad(c,297,655,344,672,['#f5ddca','#fff4e6','#c79783']),'#915d4b');
    path(c,'M298 657 L304 659 M316 661 L331 664',null,'#d79d63',1.8)
   }
   c.restore();
   if(Math.abs(theta)<.54){
    c.save();c.globalAlpha*=1-limit((Math.abs(theta)-.23)/.31);
    c.clip(new Path2D(rig.seam));c.drawImage(still,146,534);c.restore()
   }
   if(idle>0){c.save();c.clip(new Path2D('M146 535 H411 V692 H146Z'));c.globalAlpha*=idle;c.drawImage(still,146,534);c.restore()}
   c.restore()
  }
 }
 window.AdultArms={make,draw,base,pairPose};
})();

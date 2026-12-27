;(()=>{
'use strict';
// DeepSeek, the tea break. All coordinates use the cast's painted atlas.
// The two grips stay on their respective props throughout the animation.
const {sat,mix,oval,ramp}=Rig,{sin,cos}=Math;
const ease=t=>(t=sat(t),t*t*(3-2*t));
const span=(t,a,b,x,y)=>ease((t-a)/x)*ease((b-t)/y);
function make(meal,rest,layer){
 // The base contains the supporting arm, hand and china as a single unit.
 // The free arm comes from the unoccupied blouse, with its wrist removed.
 const base=layer(meal,930,295,330,182,null,10);
 const collar=layer(rest,923,289,244,87,'M929 288 H1161 V330 Q1153 343 1158 360 Q1121 368 1067 363 L1061 344 L1047 333 Q1034 313 1029 329 L1022 340 Q1002 333 985 309 L966 332 L957 347 L931 343Z',10);
 const cloth=layer(meal,968,370,41,20,null,3);
 const rice=layer(meal,1057,331,106,42,'M1067 366 Q1075 349 1095 340 Q1119 327 1140 344 Q1152 349 1157 366 Q1113 374 1067 366Z');
 const rim=layer(meal,1055,358,126,65,'M1061 363 Q1115 375 1166 363 L1162 395 L1150 408 L1095 415 Q1060 400 1061 363Z');
 const grip=layer(meal,952,269,141,116,'M986 322 Q984 309 985 301 L973 301 Q965 299 972 293 L989 293 Q1001 276 1011 284 L1021 288 L1028 292 L1045 293 Q1064 296 1086 287 Q1088 298 1061 303 Q1052 303 1041 299 L1023 298 Q1029 304 1025 309 Q1032 318 1019 323 L1020 329 Q1028 337 1017 347 Q1021 355 1009 365 Q996 374 982 362 Q974 354 970 345 L974 333 L980 332 L978 319Z');
 const bite=layer(meal,1041,271,49,28,'M1045 294 Q1047 284 1054 282 Q1060 272 1069 275 Q1080 273 1086 289 Q1070 298 1045 294Z');
 return {base,cloth,collar,rice,rim,grip,bite}
}
function expression(p){
 const t=p.meal,u=t-(t>1.71?1.72:0);
 const jaw=span(u,.81,1.34,.22,.13),yum=span(u,1.11,1.69,.095,.2);
 return {...p,jaw,round:jaw,shock:0,pout:0,joy:Math.max(yum,p.joy,.94*span(t,3.71,4.36,.19,.19)),laugh:0}
}
function shirt(c,r,p){
 const f=r.food;
 f.base(c);f.collar(c);
 // Behind the food the inside rim stays visible as the rice level falls.
 const level=11*ease((p.meal-.44)/.26)+13*ease((p.meal-2.16)/.26);
 oval(c,1113,365.7,51.1,5.45,'#c4a695');
 c.strokeStyle='#65504c';c.lineWidth=1.2;c.stroke();
 c.save();c.beginPath();c.rect(1059,330,109,39);c.clip();c.translate(0,level);f.rice(c);c.restore();
 f.rim(c)
}
function eat(c,r,p,mx,my){
 const f=r.food,t=p.meal,u=t-(t>1.71?1.72:0);
 const up=span(u,.46,1.66,.63,.37),take=ease((u-1.12)/.14),serve=ease((u-.32)/.19)*(1-take);
 const scoop=span(u,.07,.95,.28,.4);
 const rot=mix(.12+.31*scoop,-.08,up);
 // The spoon's leading edge (20,-4 in its own frame) ends at the lips.
 const tx=mix(1073+scoop*25,mx-15,up);
 const ty=mix(315+scoop*(39+(t>2?10:0)),my+6,up);
 const wx=tx-62*cos(rot)-42*sin(rot),wy=ty-62*sin(rot)+42*cos(rot);
 // Keep the painted elbow and outline. The wrist moves over the
 // gathered sleeve. Its cuff and silver handle use one rigid transform.
 const puff=new Path2D('M962 350 Q963 341 970 335 L975 327 Q979 313 991 315 Q1004 313 1016 319 Q1031 328 1028 351 Q1025 362 1017 372 Q996 388 971 375 Q960 362 962 350Z');
 const cloth=c.createRadialGradient(988,348,2,993,349,37);
 ['#414b6c','#41496a','#394061','#353d5d'].forEach((a,j)=>cloth.addColorStop(j/3,a));
 c.fillStyle=cloth;c.fill(puff);
 c.save();c.clip(puff);c.globalAlpha*=.49;
 c.drawImage(f.cloth.im,953,319,79,70);c.restore();
 c.strokeStyle='#35243d';c.lineWidth=1.17;
 c.stroke(new Path2D('M961 356 Q962 342 970 335 L975 327 Q979 313 991 315 Q1004 313 1016 319 Q1031 328 1028 351 Q1026 365 1017 372'));
 c.strokeStyle='#dda886ab';c.lineWidth=1.11;c.stroke(new Path2D('M963 351 Q963 343 971 335 M977 327 Q981 317 989 318'));
 c.save();c.clip(puff);
 oval(c,wx,wy+17,26,13,'#1d1c3f59');
 c.strokeStyle='#8b8ead6b';c.lineWidth=1.24;c.stroke(new Path2D('M970 351 Q974 334 988 327 M973 352 L973 354 M1010 377 Q1018 374 1020 367'));c.restore();
 c.save();c.translate(tx,ty);c.rotate(rot);c.translate(-1066,-294);
 f.grip(c);
 if(serve>.001){c.save();c.translate(1066+take*13,295);c.scale(.22+.78*serve,serve);c.translate(-1066,-295);f.bite(c);c.restore()}
 c.restore()
}
window.Supper={make,expression,shirt,eat};
})();

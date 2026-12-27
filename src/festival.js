;(()=>{
'use strict';
// Moonlit festival cast, 24 chibi costumes. Source art in 2172 x 724 strips.
// Whale girl by 上善无形 and ZipZipPipe • CC BY-NC-SA 4.0.
// Each pose keeps the artist's contours. Joints share a neck and wrist register.
const {min,max,sin,cos,abs,PI,floor,round}=Math,{sat,mix,oval,wash,ramp,star,heart}=Rig;
const ease=x=>(x=sat(x),x*x*(3-2*x));
function blank(w,h){const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;return cvs.getContext('2d')}
const path=(c,d,f,s,w=1)=>{let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}};
function layer(src,x,y,w,h,d,fade=0,clean=false){
 const b=blank(w,h);b.save();b.translate(-x,-y);
 if(d)b.clip(new Path2D(d));
 b.drawImage(src,0,0);b.restore();
 if(clean||fade){
  const buf=b.getImageData(0,0,w,h),a=buf.data;
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
   const k=4*(i*w+j)+3;
   if(clean)a[k]=255*ease((a[k]-80)/151);
   if(fade)a[k]*=ease(min(j,w-j-1,i,h-i-1)/fade);
  }
  b.putImageData(buf,0,0)
 }
 const show=c=>c.drawImage(b.canvas,x,y);show.im=b.canvas;return show
}
function pivot(c,x,y,r,dx=0,dy=0){c.translate(x+dx,y+dy);c.rotate(r);c.translate(-x,-y)}
function piece(c,part,x,y,r,dx=0,dy=0){c.save();pivot(c,x,y,r,dx,dy);part(c);c.restore()}
// id, eye midpoint, left and right iris, lip centre x/y, chin, smiling lip x/y,
// waving wrist x/y, centre of legs, start of each leg, toe line.
const keys=[
 [14,406,365,445,411,271,296,410,272,312,324,419,606,716],
 [0,1084,1044,1124,1090,273,297,1091,275,995,324,1085,607,716],
 [15,1758,1716,1798,1763,267,291,1764,270,1673,324,1767,607,716],
 [16,402,361,445,409,271,295,407,273,307,327,414,605,716],
 [1,1091,1049,1132,1096,273,297,1097,273,999,325,1092,608,716],
 [17,1766,1726,1809,1773,273,297,1776,274,1684,328,1770,595,716],
 [2,399,356,441,402,269,294,403,273,300,327,402,600,715],
 [3,1090,1048,1133,1094,268,293,1097,273,999,323,1085,600,714],
 [4,1791,1750,1838,1798,268,294,1804,273,1713,333,1796,601,716],
 [5,393,353,434,400,272,296,399,278,306,338,406,603,719],
 [6,1093,1052,1134,1097,273,297,1099,277,1003,333,1091,607,717],
 [7,1783,1740,1827,1788,272,297,1791,277,1695,338,1787,590,720],
 [8,391,349,432,395,266,290,391,267,297,321,393,602,719],
 [9,1088,1047,1129,1093,272,295,1090,272,994,322,1087,607,718],
 [10,1774,1733,1817,1779,267,292,1778,267,1681,324,1772,608,718],
 [11,405,360,448,410,271,296,411,272,310,326,407,542,719],
 [12,1091,1048,1134,1094,273,297,1101,275,1005,326,1090,574,716],
 [13,1776,1736,1818,1783,271,294,1792,272,1698,327,1785,577,719],
 [18,412,372,453,417,271,295,416,271,319,332,413,610,719],
 [19,1085,1042,1127,1090,266,292,1092,269,1000,332,1087,611,718],
 [20,1775,1734,1816,1780,269,294,1784,270,1692,332,1778,612,718],
 [24,388,345,430,388,249,274,388,249,323,307,388,665,719],
 [25,1090,1046,1131,1090,249,274,1090,249,1021,309,1089,628,718],
 [26,1784,1741,1824,1786,262,290,1794,265,1701,308,1787,615,721]
];
// Left iris x/y, right iris x/y and lips x/y on the resting art.
// All expressions share these landmarks and the same head transform.
const anchors=[
 [364,228,444,220,409,266],[1045,231,1128,225,1090,269],[1723,225,1807,219,1770,265],
 [360,229,445,222,408,269],[1050,232,1133,226,1097,272],[1730,232,1813,226,1778,271],
 [353,228,438,223,399,267],[1048,229,1137,224,1095,267],[1754,229,1844,223,1802,267],
 [355,238,434,235,398,273],[1054,240,1136,236,1099,275],[1747,237,1828,233,1793,274],
 [348,225,429,218,393,263],[1048,227,1129,225,1092,267],[1732,224,1819,219,1779,264],
 [360,234,448,227,408,271],[1049,236,1138,231,1095,272],[1740,231,1825,225,1783,269],
 [369,233,451,226,415,270],[1044,228,1128,222,1090,266],[1737,233,1818,225,1782,268],
 [345,210,430,209,388,249],[1046,210,1131,209,1090,249],[1741,224,1824,219,1786,262]
];
const sheets=[0,1,3,4,5,6,7];
// The splayed hand on the old illustration was baked into a rectangular
// cutout. Only sample the fabric below the cuff and leave all of the
// wrist, thumb and four fingers to the articulated hand. Coordinates are
// relative to each character's own cuff; origins and elbows vary by garment.
const sleeves={
 0:[1,61,6,'M-22 -4Q-19 -7 -16 2L-12 1L-9 7L-4 6L3 8L7 2L13 3L16 -3L21 -7Q29 -4 24 6Q36 16 27 24Q45 44 41 60Q23 77 1 81Q-24 79 -30 50Q-34 32 -25 25Q-28 20 -22 9Q-28 4 -22 -4Z'],
 17:[14,57,6,'M-14 0L-10 -1L-7 7Q6 13 20 3L23 -4L27 -6Q33 3 32 10Q47 16 48 40Q44 69 20 76Q1 74 -12 51Q-23 33 -13 21Q-20 7 -14 0Z'],
 1:[11,63,6,'M-16 1Q-14 -2 -11 -1L-8 6Q2 13 11 3L15 -3Q21 -3 18 9L25 13L29 26Q36 42 29 58Q17 78 6 79Q-8 78 -15 61L-24 39L-22 30Q-29 28 -24 20L-21 14Q-28 8 -16 1Z'],
 2:[7,65,4,'M-20 -9Q-19 -10 -17 -6L-16 0L-11 -1Q-2 8 8 4L11 -3L18 -6L20 -11Q29 -8 25 1L27 7Q39 16 39 33Q44 46 30 62Q19 80 -1 84L-13 78Q-27 47 -25 22L-22 4Q-27 -1 -20 -9Z'],
 3:[10,62,4,'M-21 3Q-19 -2 -16 1L-12 6Q-8 11 0 11L6 12L9 6L16 5L18 -4Q25 -9 27 4L39 14Q51 33 45 57Q34 88 11 89Q-16 85 -25 52Q-31 33 -22 13Q-26 9 -21 3Z'],
 4:[13,56,3,'M-19 -3L-14 -4L-12 1Q-2 9 10 6L18 -3Q28 -9 29 2L40 4Q57 24 50 47Q39 77 15 80Q-16 81 -22 53Q-26 35 -20 13Q-22 3 -19 -3Z'],
 5:[11,59,3,'M-22 5Q-22 -1 -17 -1L-11 1Q0 7 10 2L17 1L23 -9Q28 -13 28 -4Q38 4 31 11Q46 24 41 51Q32 80 12 81Q-12 82 -23 56Q-30 42 -20 23L-22 12Q-29 9 -22 5Z'],
 6:[8,60,4,'M-24 -3L-19 -5L-12 1Q-5 7 11 4L21 1L26 -8Q34 -7 32 -1Q41 4 34 14Q46 27 43 54Q36 80 13 84Q-9 87 -22 64Q-34 48 -23 20Q-37 16 -28 8L-28 -1Z'],
 7:[3,65,3,'M-27 2L-20 -5L-14 -1Q-4 6 9 4L19 -1L26 -7Q40 -3 35 12L35 22Q47 45 34 68Q26 87 6 87Q-16 88 -30 66Q-43 48 -31 27Q-37 22 -31 14Q-37 7 -27 2Z'],
 8:[1,64,4,'M-25 -6Q-18 -9 -15 -6L-12 3L-5 4L-1 7L7 2L12 0L16 -8Q25 -12 26 0Q43 20 31 54Q22 82 3 85Q-17 86 -30 62Q-41 25 -24 12Q-33 4 -25 -6Z'],
 9:[2,63,5,'M-24 -9Q-17 -11 -14 -5L-11 4L-2 10L5 4L10 4L15 -6Q22 -9 27 -4L29 10Q41 20 38 48Q29 85 4 86Q-21 87 -29 54Q-36 29 -23 13Q-33 1 -24 -9Z'],
 10:[-8,63,8,'M-30 -9Q-24 -15 -18 -10L-11 2L-6 8L4 9L11 6L14 -6Q17 -14 24 -10Q29 -4 27 6Q36 25 26 43L8 73Q-6 96 -30 79Q-47 71 -45 34Q-47 22 -31 8Q-35 -2 -30 -9Z'],
 11:[2,62,0,'M-20 -9Q-14 -5 -10 -2Q4 4 17 -4L21 -8Q28 -4 25 5L32 11Q38 21 33 26Q41 46 27 70Q13 85 -3 85Q-22 82 -26 56Q-37 37 -28 18Q-27 10 -22 5Z'],
 12:[12,66,5,'M-19 -3L-14 1L-10 4L-4 2L1 6L9 1L17 2L22 -8Q31 -12 28 4Q43 17 39 41Q45 72 16 86Q-5 89 -16 65L-26 42Q-32 24 -21 10Q-25 2 -19 -3Z'],
 13:[3,62,4,'M-22 -1L-17 -5L-12 0L-8 2L-1 7L2 2L10 2L15 -5L22 -6Q26 -2 23 8Q36 24 32 39Q42 61 14 81Q2 90 -13 79Q-22 71 -26 47Q-37 26 -21 9Z'],
 14:[3,58,5,'M-20 -2Q-17 -6 -13 2L-11 1L-4 7L2 7L8 3L15 1L19 -4L22 -4Q30 0 24 9L24 14Q44 34 34 59Q24 76 0 79Q-19 78 -28 55Q-37 34 -17 13Q-23 6 -20 -2Z'],
 15:[4,60,6,'M-21 -3L-18 -4L-14 1L-6 7L-3 7L2 5L7 5L12 1L17 1L19 -5Q28 -6 24 10Q40 16 41 35Q44 66 17 76Q-5 87 -23 64Q-34 55 -34 30L-24 12Q-28 -1 -21 -3Z'],
 16:[11,50,6,'M-15 0Q-10 8 -4 6L7 11L11 5L14 6L18 0L20 -8Q27 -13 27 1Q39 5 41 24Q49 48 25 63Q6 66 -8 39Q-9 19 -15 10Z'],
 18:[1,50,4,'M-19 -8L-13 -2L-10 5L-5 6L3 9L7 5L13 6L15 -6Q24 -14 26 1L31 5Q40 22 26 51Q18 62 2 66Q-25 64 -31 35Q-39 7 -22 0Z'],
 19:[0,65,5,'M-19 -6L-10 0L-9 6L0 4L6 8L11 6L13 -3L21 -6Q29 -9 27 2Q46 8 39 46Q38 81 3 87Q-25 88 -34 66Q-48 22 -18 5Z'],
 20:[-1,63,5,'M-19 -3L-14 2L-7 3L0 7L4 2L9 3L15 -8Q22 -10 22 2Q39 9 37 35Q40 70 9 84Q-16 87 -32 60Q-49 14 -19 0Z']
};
// Offsets align the moving forearm with the elbow of the torso layer.
const elbowOffsets = [[14,19],[8,21],[1,8],[-2,14],[-2,21],[8,14],[15,15],[15,19],[13,19],[15,18],[24,27],[16,22],[-5,12],[12,11],[18,24],[1,25],[15,33],[1,22],[3,8],[8,19],[11,16]];
// Meet the wrist of the relaxed drawing at the beginning and end.
const relaxed=[[-11,18],[-7,19],[-6,14],[-11,18],[-12,16],[-8,20],[1,20],[-3,7],[-3,10],[-6,4],[2,15],[-19,5],[-26,-18],[-15,-6],[-11,25],[-9,15],[-12,26],[-18,23],[8,34],[1,6],[7,13]];
// Per-outfit rise from the old chest-high pose to the cheek and the
// lower edge of the old puffy sleeve, measured below the jaw.
const cheekRise=[56,57,52,53,66,62,58,66,57,54,67,52,50,52,58,65,70,61,55,67,62];
const sleeveHem=[150,130,179,150,153,152,150,154,152,149,189,155,143,151,140,149,141,150,182,164,161];
// Paint the palm at the same density as the sleeves. Rounded knuckles,
// softly shaded fingertips and a separate thumb pad keep the gesture
// legible even in the small, paired view.
function palm(glove){
 const b=blank(104,117);b.translate(52,90);b.scale(1.5,1.5);
 const ink=glove?'#685467':'#854c4a',shade=glove?'#cbc2ce':'#ebb3a6';
 const open='M-10 11Q-9 4 -14 -3Q-18 -7 -20 -12L-29 -23Q-33 -27 -30 -30Q-28 -32 -24 -29L-17 -23Q-15 -22 -16 -25L-23 -38Q-25 -43 -22 -45Q-18 -47 -16 -43L-9 -30Q-7 -28 -8 -32L-11 -48Q-12 -53 -8 -54Q-4 -55 -3 -50L1 -33Q2 -31 2 -35L4 -47Q5 -52 9 -51Q13 -50 12 -45L11 -27Q10 -19 16 -23Q23 -29 27 -26Q30 -23 25 -19L18 -10Q16 -6 12 -3Q8 1 10 11Q0 16 -10 11Z';
 b.lineJoin='round';b.lineCap='round';
 path(b,open,ramp(b,-54,10,glove?'#f1e8ee':'#ffdece',glove?'#fffefa':'#fff4ea',glove?'#f7f1f4':'#ffebdd',shade),ink,1.27);
 b.save();b.clip(new Path2D(open));
 path(b,'M-15 -18Q-10 -4 2 -4Q6 -6 8 -13Q13 -7 20 -15L14 9Q-4 3 -17 6Z',shade+'66');
 path(b,'M-19 -24L-23 -39Q-19 -27 -16 -26L-13 -20ZM-7 -27L-10 -46Q-6 -32 -4 -28ZM2 -29L5 -45L5 -31Z',shade+'8c');
 path(b,'M3 -6Q5 -14 12 -17M-13 -18Q-8 -20 -4 -19',null,shade,1.08);
 wash(b,-6,-11,11,7,glove?'255,255,250':'255,175,160',.32);
 wash(b,12,-12,6,5,glove?'255,255,250':'255,175,160',.32);
 for(const [x,y,dx,dy] of [[-21,-41,2,4],[-9,-50,1,5],[7,-47,-.45,5],[-28,-27,2,2],[24,-25,-2,1]]){
  wash(b,x,y,5,5,glove?'255,255,250':'255,176,166',.28);
  path(b,'M'+x+' '+y+'l'+dx+' '+dy,null,'#fffaf09a',1.47)
 }
 b.restore();return b.canvas
}

function armOrigin(id,x,y,a){
 const [dx,dy]=elbowOffsets[id],[rx,ry]=relaxed[id],low=1-ease(a/.57);
 return [x+dx*.75+rx*low-9*a,y+dy*.68+ry*low-cheekRise[id]*a]
}
function forearm(art,id,x,y){
 const dy=elbowOffsets[id][1];
 const [elbowX,elbowY,join,d]=sleeves[id],b=blank(122,117);
 b.save();b.translate(57,20);b.clip(new Path2D(d));b.drawImage(art,-x,-y);b.restore();
 const fabric=b.canvas,hand=palm(id===4);
 return (c,p)=>{
  const a=sat(p.wave),i=p.i,swing=p.arms[i].r*(i?1:-1)-.56*a;
  // A short lift around the elbow. Once upright the wrist provides
  // most of the follow-through; the cuff remains fixed to the sleeve.
  const fore=-2.73*(1-a)-.037*a+.25*swing;
  const wrist=-.03-.024*a+.67*swing;
  c.save();c.translate(...armOrigin(id,x,y,a));
  pivot(c,elbowX,elbowY,fore);
  c.save();
  c.translate(id===10?-4:id===17?5:0,join-2);
  c.rotate(wrist);c.scale(.83*(.70+.255*ease(a/.52)-.085*abs(swing)),.79);
  c.drawImage(hand,-52/1.5,-60,104/1.5,78);c.restore();
  c.scale(1.045,1+.32*dy/(elbowY+20));c.drawImage(fabric,-57,-20);c.restore()
 }
}
// A few blouses have narrow shoulders. Extend the fabric beneath the
// moving forearm, using exactly the same moving elbow as the wrist rig.
function shoulder(ctx,p,r){
 const {id,wx,wy,lx,chin,src}=r;
 if(![0,3,6,9,12,14,15,16,17,19].includes(id)||p.wave<.23)return;
 const a=sat(p.wave),[ex,ey]=sleeves[id],[x,y]=armOrigin(id,wx,wy,a);
 const sx=lx-52,sy=chin+45,dx=x+ex-sx,dy=y+ey-sy,dist=Math.hypot(dx,dy);
 const d=new Path2D();
 d.moveTo(-4,-19);d.quadraticCurveTo(dist*.54,-25,dist+3,-14);
 d.bezierCurveTo(dist+17,-10,dist+17,15,dist+2,14);
 d.quadraticCurveTo(dist*.25,24,-6,16);d.quadraticCurveTo(-15,3,-4,-19);
 ctx.save();ctx.globalAlpha*=ease((a-.23)/.31);
 ctx.translate(sx,sy);ctx.rotate(Math.atan2(dy,dx));
 ctx.strokeStyle='#46334194';ctx.lineWidth=1.95;ctx.stroke(d);ctx.clip(d);
 ctx.translate(dist+23,-26);ctx.rotate(PI/2);
 if(id===6||id===16)ctx.drawImage(src,lx-90,chin+46,43,51,0,0,54,dist+38);
 else ctx.drawImage(r.alt,wx+ex-18,wy+ey-30,36,36,0,0,54,dist+38);
 ctx.fillStyle=ramp(ctx,0,dist+38,'#2819326a','#29162333','#4a284003');
 ctx.fillRect(0,0,55,dist+38);
 path(ctx,'M18 18Q30 30 46 18Q33 33 18 18Z','#5a37472d');ctx.restore()
}
function waveTorso(r,left){
 const {id,lx:mid,chin,wx,wy,alt}=r;
 // Use only the quiet pose on the unraised side. Under the elbow, the
 // raised pose supplies the clean area of skirt behind the lowered hand.
 const torso=layer(r.idle.im,0,0,362,276);
 const c=torso.im.getContext('2d'),buf=c.getImageData(0,0,362,276),d=buf.data;
 for(let y=0;y<276;y++)for(let x=0;x<362;x++){
  const u=x-181,v=y+chin-3;
  const shoulder=wy+64-8*ease((wx-mid-u)/24);
  const horizontal=ease((u+37)/32);
  d[(y*362+x)*4+3]*=max(horizontal,1-ease((v-shoulder+6)/16))
 }
 c.putImageData(buf,0,0);
 // Moving the original sleeve reveals the painted elbow underneath it.
 // Register the raised shoulder and the background from the alternate
 // drawing, tapering the displacement back to zero at the skirt.
 const sheet=blank(644,724),x0=mid-left-166,w=128,h=208;
 sheet.save();sheet.translate(-left,0);r.body(sheet);sheet.drawImage(torso.im,mid-181,chin-3);sheet.restore();
 const low=blank(w,h),high=blank(w,h),cloth=blank(w,h);
 low.drawImage(sheet.canvas,-x0,-chin);cloth.drawImage(alt,166-mid,-chin);
 const patch=low.getImageData(0,0,w,h),a=patch.data,b=cloth.getImageData(0,0,w,h).data;
 const extent=id===6?134:id===11?132:151;
 const limit=[4,6,9,11].includes(id)?125:169;
 for(let x=0;x<w;x++){
  const u=166-x,edge=sleeveHem[id]-.005*(u-82)**2;
  const side=ease((extent-u)/15)*ease((u-37)/18);
  const depth=max(edge,limit)-75;
  for(let y=18;y<h-1;y++){
   const k=4*(y*w+x);
   const strength=side*ease((y-18)/19)*ease((edge+3-y)/15);
   const v=y+(cheekRise[id]-12)*(1-sat((y-76)/depth)),j=4*(floor(v)*w+x);
   // Leave the round tail visible below Mochi's sleeve.
   const amount=id===6?strength*(1-ease((y-56)/18)):strength;
   for(let n=0;n<4;n++)a[k+n]=mix(a[k+n],mix(b[j+n],b[j+4*w+n],v-floor(v)),amount);
   // Cut around Mochi’s pompom and sash instead of keeping the old cuff.
   if(id===6){
    const blend=ease((y-50)/12)*ease((u-39)/8)*ease((143-u)/12)*ease((178-y)/20);
    for(let n=0;n<4;n++)a[k+n]=mix(a[k+n],b[k+n],blend);
    a[k+3]*=1-ease((y-52)/13)*ease((u-49)/3)*ease((132-u)/4)*ease(((u>110?122-(u-110)*.5:122)-y)/2)
   }
   // Sora’s fur trim stays on the original hem below her coat.
   if(id===7){
    const hem=141-.22*(u-60);
    const outer=90+.34*(y-76),gap=ease((u-outer)/2)*ease((141-u)/5);
    const blend=ease((y-48)/14)*ease((u-36)/16)*ease((156-u)/12)*ease((178-y)/10);
    const coat=ease((hem-y)/3)*ease((130-u)/6)*ease((u-46)/19);
    for(let n=0;n<4;n++){
     const tint=n===3?255:[62,70,107][n]+10*sin(u*.11+y*.03)-7*cos(u*.042-y*.046);
     a[k+n]=mix(a[k+n],mix(b[k+n],tint,coat),blend);
    }
    a[k+3]*=1-gap*ease((y-56)/8)*ease((hem+8-y)/8)
   }
   // Preserve Pip’s bow and Kiki’s jacket at waist height.
   if(id===0||id===9||id===11){
    const blend=ease((y-60)/12)*ease((u-38)/12)*ease((162-u)/7)*ease((180-y)/18);
    const target=id===0?max(y,110+11*sat((y-80)/41)):id===9?max(y,114+9*sat((y-80)/43)):max(y,117+30*sat((y-80)/67));
    const sx=round(x-(id===9?7:9)*ease((u-34)/54)*ease((139-u)/24)*ease((117-y)/35));
    const m=4*(floor(target)*w+sx);
    for(let n=0;n<4;n++)a[k+n]=mix(a[k+n],mix(b[m+n],b[m+n+4*w],target-floor(target)),blend)
   }
  }
 }
 high.putImageData(patch,0,0);
 let previous=-1;
 return (ctx,p)=>{
  // Blend only behind the moving sleeve. Both hands stay fully opaque.
  const amount=ease((p.wave-.18)/.49);
  if(amount!==previous){
   sheet.save();sheet.clearRect(x0,chin,w,h);
   sheet.globalAlpha=1-amount;sheet.drawImage(low.canvas,x0,chin);
   sheet.globalCompositeOperation='lighter';sheet.globalAlpha=amount;
   sheet.drawImage(high.canvas,x0,chin);sheet.restore();previous=amount
  }
  ctx.drawImage(sheet.canvas,left,0);shoulder(ctx,p,r)
 }
}

// Jawline offsets at ten-pixel intervals, from left cheek to right.
const jawlines={
 24:[-18,-13,-9,-6,-3,-2,-1,-2,-4,-6,-9,-14,-19],
 25:[-19,-14,-10,-7,-4,-2,-1,-2,-4,-6,-9,-14,-20],
 26:[-28,-19,-13,-7,-4,-1,-1,-3,-6,-10,-16,-23,-32],
 0:[-22,-15,-10,-6,-4,-2,-1,-2,-6,-9,-14,-21,-23],
 17:[-20,-14,-9,-6,-4,-2,-1,-3,-7,-11,-16,-17,-25],
 1:[-24,-14,-9,-6,-4,-2,0,-3,-6,-10,-15,-21,-29],
 2:[-19,-14,-10,-7,-5,-4,-2,-4,-6,-10,-13,-18,-28],
 3:[-20,-13,-9,-6,-4,-2,-1,-3,-5,-8,-12,-17,-25],
 4:[-21,-14,-10,-8,-5,-4,-2,-4,-3,-10,-13,-18,-26],
 5:[-23,-12,-7,-4,-2,0,1,0,-4,-8,-12,-19,-28],
 6:[-19,-11,-7,-4,-1,0,1,-1,-3,-7,-12,-18,-28],
 7:[-20,-12,-7,-4,-2,0,1,-1,-3,-8,-12,-18,-29],
 8:[-20,-9,-9,-6,-3,-2,0,-2,-6,-9,-13,-19,-25],
 9:[-20,-14,-9,-6,-3,-2,0,-2,-5,-9,-13,-18,-24],
 10:[-21,-15,-10,-7,-3,-3,-1,-3,-6,-9,-14,-20,-21],
 11:[-21,-14,-10,-7,-4,-2,-1,-3,-7,-10,-14,-20,-28],
 12:[-19,-12,-8,-6,-3,-2,0,-3,-6,-9,-13,-19,-28],
 13:[-22,-17,-13,-9,-7,-5,-3,-4,-7,-10,-14,-18,-25],
 14:[-26,-15,-11,-7,-5,-4,-2,-4,-8,-12,-17,-24,-21],
 15:[-20,-12,-8,-5,-3,-1,0,-2,-5,-9,-14,-20,-20],
 16:[-21,-13,-8,-5,-3,-2,-1,-3,-6,-10,-15,-21,-27],
 18:[-20,-13,-9,-6,-3,-2,-1,-3,-6,-9,-14,-16,-25],
 19:[-19,-12,-8,-5,-3,-2,-1,-3,-6,-9,-14,-20,-29],
 20:[-19,-13,-8,-5,-3,-2,-1,-2,-6,-9,-14,-20,-29]
};
// A small cel-shading pass for the painted costumes. Work on the source
// layers once, so hue and shadow boundaries stay locked to the moving pieces.
const illustrated=new WeakMap();
function material(img){
 if(illustrated.has(img))return illustrated.get(img);
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,z=document.createElement('canvas');z.width=w;z.height=h;
 const c=z.getContext('2d');c.drawImage(img,0,0);
 const pixels=c.getImageData(0,0,w,h),data=pixels.data;
 // Separate the broad color fields from lines. Ignore translucent pixels
 // and keep edges crisp instead of dragging neighboring colors into them.
 const map=new Uint8Array(w*h),flat=new Float32Array(256);
 for(let k=0;k<256;k++){
  const step=28,v=k/step,t=v-Math.floor(v);
  flat[k]=(Math.floor(v)+.32*t+.68*ease((t-.22)/.56))*step-k
 }
 for(let a=0,i=0;i<map.length;i++,a+=4)map[i]=(54*data[a]+182*data[a+1]+20*data[a+2])>>8;
 const toned=data.slice(),fall=new Float32Array(256);
 for(let i=0;i<fall.length;i++)fall[i]=.84*Math.exp(-.5*i*i/310);
 for(const stride of [1,-1,w,-w]){
  const d=stride>0?1:-1;
  for(let i=d>0?w:map.length-1-w; i>=w&&i<map.length-w;i+=d){
   const u=i*4,v=u-4*stride;
   if(data[u+3]<205||data[v+3]<202)continue;
   const f=fall[Math.abs(map[i]-map[i-stride])];
   for(let j=0;j<3;j++)toned[u+j]+=(toned[v+j]-toned[u+j])*f
  }
 }
 for(let i=w*2+2,a=i*4;i<map.length-w*2-2;i++,a+=4){
  if(data[a+3]<212)continue;
  const l=map[i],p=map[i-1]+map[i+1]+map[i-w]+map[i+w],q=map[i-2]+map[i+2]+map[i-w-w]+map[i+w+w],
   edge=l-(p+q)*.125,focus=Math.min(1,Math.abs(edge)/25),r=data[a],g=data[a+1],b=data[a+2],
   skinTone=l>180&&r>b&&r>g&&(r-b)<70;
  const t=(54*toned[a]+182*toned[a+1]+20*toned[a+2])>>8,base=Math.round(t+(l-t)*focus),grade=(base-154)*.073+flat[base]*(skinTone?.095:.95);
  const dark=edge<-15&&l<155?Math.max(-23,(edge+15)*.4):0;
  const v=grade+dark+(skinTone?1:0),chroma=skinTone?1:1.118;
  for(let n=a;n<a+3;n++){
   const value=toned[n]+(data[n]-toned[n])*focus;
   data[n]=value+(value-base)*(chroma-1)+v
  }
 }
 c.putImageData(pixels,0,0);illustrated.set(img,z);return z
}
// The robe below each moving arm comes from the same costume with both
// hands behind the back. Cache the two half poses to prevent a centre seam.
function festivalGuests(r,lower,left){
 const {id,lx,alt,jx}=r,idx=id-24;
 const x=lx-left-220,top=281,w=440,h=356;
 const posed=blank(644,724);
 posed.drawImage(alt,lx-jx-left,idx<2?top-724:0);
 const f=posed.getImageData(x,top,w,h).data;
 const states=[lower.canvas];
 function pose(bits){
  if(states[bits])return states[bits];
  const under=blank(644,724);
  under.drawImage(lower.canvas,0,0);
  const back=under.getImageData(x,top,w,h),d=back.data;
  for(let y=0;y<h;y++)for(let k=0;k<w;k++){
   if(!(bits&(k<220?1:2)))continue;
   const a=abs(k-220),v=y+top,o=4*(y*w+k);
   let m;
   if(idx===2){
    const inside=35+max(0,v-413)*.4;
    const cut=max(380,405-max(0,a-87)*1.77);
    m=ease((v-cut+5)/7)*ease((a-inside)/10)*ease((176-a)/15)*ease((544-v)/13)
   }else m=ease((v-top-9)/18)*ease((a-26)/16)*ease((216-a)/14)*ease((633-v)/24);
   for(let t=0;t<4;t++)d[o+t]=mix(d[o+t],f[o+t],m)
  }
  under.putImageData(back,x,top);
  return states[bits]=under.canvas
 }
 const palmArt=palm(idx===0);
 // Each sleeve and fist has a registration point inside the cuff. The
 // matching glove and hand open around that point with no extra wrist.
 const silk=[
 'M-13 3 L-17 0 L-11 -1 L10 -1 L15 0 L19 -2 Q26 -2 27 15 Q32 36 24 78 Q20 116 -9 114 Q-42 111 -45 56 Q-45 37 -36 22 Q-34 7 -22 -10Z',
 'M-16 -15 L-12 0 L9 0 L11 -13 L22 -16 L27 -8 L27 -1 L33 3 L36 12 L30 21 L31 28 L34 35 L28 49 Q27 103 -3 106 Q-30 105 -32 50 L-40 41 L-42 25 L-35 17 L-38 9 L-30 4 L-32 -5 L-24 -13 Z',
 'M-22 -1 Q-18 -3 -12 -1 Q-1 3 11 -1 Q17 -4 22 -2 L20 10 L22 15 Q39 29 31 56 Q30 87 7 92 Q-21 96 -30 65 Q-38 34 -23 16 L-19 11Z'
 ][idx];
 const fist=['M-10 3 L-12 -7 L-23 -20 Q-29 -28 -18 -42 Q-12 -55 -5 -47 L3 -45 L10 -39 L14 -32 L13 -17 L9 5Z',
 'M-11 3 L-15 -13 L-22 -30 Q-24 -38 -16 -46 Q-9 -56 -4 -49 L3 -47 L11 -41 L15 -34 L14 -19 L9 4Z',
 'M-17 2 L-21 -18 Q-24 -30 -16 -35 Q-11 -42 -5 -40 Q-2 -46 6 -41 Q11 -41 14 -37 Q20 -36 21 -24 L20 -16 L16 2Z'][idx];
 const layers=[-1,1].map((dir,k)=>{
  const wx=jx+dir*[64,68,68][idx],wy=[307,308,311][idx];
  const extract=shape=>{
   const piece=blank(110,182);piece.translate(55,58);piece.scale(-dir,1);
   piece.clip(new Path2D(shape));piece.scale(-dir,1);
   piece.drawImage(alt,-wx,-wy);return piece.canvas
  };
  const sleeve=extract(silk),closed=extract(fist);
  const open=blank(90,122);
  open.translate(45,56);open.scale(-dir*.78,.8);open.drawImage(palmArt,-52/1.5,-60,104/1.5,78);
  return {sleeve,closed,open:open.canvas,dir}
 });
 function active(p,k){
  const clap=sat(p.clap),shy=sat(p.shy),wave=k===p.i?sat(p.wave):0;
  const run=ease((abs(p.speed)-.32)*2.24);
  const strength=max(wave,clap,shy,run);
  return {clap,shy,wave,run,strength}
 }
 r.lifted=(c,p)=>c.drawImage(pose((active(p,0).strength>.026?1:0)|(active(p,1).strength>.026?2:0)),left,0);
 r.sleeves=layers.map(({sleeve,closed,open,dir},k)=>(c,p)=>{
  const {wave,clap,shy,run,strength}=active(p,k);
  if(strength<=.026)return;
  const u=ease((strength-.026)/.96),a=p.arms[k],travel=dir*sin(p.phase);
  const waving=wave>.026&&wave>=max(shy,clap),cheer=clap>.026&&clap>=shy,hit=ease((p.contact-.13)/.77);
  const ex=lx+dir*(91-(waving?-3:20)*u),ey=384-(waving?31:6)*u+(idx===2?10:0);
  const swing=a.r*dir-.56*wave;
  const aim=waving?dir*(.056-.28*swing):cheer?-dir*(.22+(.58+(idx<2?.043:0))*hit):shy>.026?-dir*.43:-dir*(.16+.31*travel);
  const fore=mix(dir*2.52,aim,u);
  const wrist=mix(fore,waving?-dir*(.06+.75*swing):cheer?-dir*.125:-dir*.18,u);
  const len=mix(79,waving?83:cheer?74:76,u);
  const wx=ex+sin(fore)*len,wy=ey-cos(fore)*len;
  // Shoulder seam stays on the bodice, even while the elbow travels up.
  const dx=ex-lx-dir*56,dy=ey-r.chin-47,length=Math.hypot(dx,dy);
  c.save();c.translate(ex,ey);c.rotate(-Math.atan2(dx,dy));
  c.beginPath();c.roundRect(-21,-length-13,42,length+30,17);c.clip();
  c.drawImage(sleeve,39,idx===0?133:idx===1?108:103,32,idx===0?26:idx===1?32:23,-23,-length-15,46,length+36);
  c.restore();
  c.save();c.translate(wx,wy);c.rotate(wrist);
  if(waving)c.drawImage(open,-45,-55);
  else c.drawImage(closed,-55,-58);
  c.restore();
  c.save();c.translate(wx,wy);c.rotate(fore);c.scale(1,len/[85,79,69][idx]);
  c.drawImage(sleeve,-55,-58);c.restore()
 });
 r.wave=(c,p)=>{for(const a of r.sleeves)a(c,p)};
 r.idle=()=>{};r.guest=true;
 return r
}
// Gemini's rose and honey irises are lit on the eye surface. The three
// source cels share a palette so the locks keep their colour during a wave.
const prismCache=new WeakMap();
function starlight(src,r){
 if(prismCache.has(src))return prismCache.get(src);
 const c=blank(src.width,src.height);c.drawImage(src,0,0);
 const ox=r.x-322,pixels=c.getImageData(ox,0,644,724),v=pixels.data;
 for(let y=0;y<610;y++)for(let x=0;x<644;x++){
  const j=(y*644+x)*4,red=v[j],green=v[j+1],blue=v[j+2];
  if(v[j+3]<20)continue;
  const h=abs(x-322),side=x>322?1:0;
  const dx=x+ox-(side?r.ir:r.il),dy=y-r.ey[side],iris=(dx/15.3)**2+(dy/18.6)**2;
  if(iris<1.35){
   const f=ease((1.35-iris)/.42)*ease((red+blue-2*green)/29)*ease((red-24)/52);
   v[j]=mix(red,red*1.22+5,f);
   v[j+1]=mix(green,side?green*.41+blue*.59:green*.69,f);
   v[j+2]=mix(blue,side?green*.65:blue*1.045,f)
  }else{
   const hair=ease((blue-green-1)/18)*ease((blue-red+26)/32)*ease((255-green)/40);
   const f=hair*max(ease((h-81)/56),ease((336-y)/100)),tip=ease((y-190)/318);
   v[j]=red+f*(tip*32-22);v[j+1]=green-f*12;v[j+2]=blue+f*(34-tip*3)
  }
 }
 c.putImageData(pixels,ox,0);prismCache.set(src,c.canvas);return c.canvas
}
// Trim only free ends in the right margin of the 644px local atlas.
// A horizontal hinge leaves the complete row at the fur/fin root still.
// For the curling cats the free edge starts at a column instead.
const tailTips={
 // mask, resting-pose x offset, fixed row (or negative column), outward bias, swing
 0: ['M482 253H634V369H505L498 360L487 337L484 310Z',5,369,.052,.082],
 17:['M485 269H634V378H509L501 368L488 342L486 311Z',6,378,.052,.082],
 1: ['M461 272H575V305H461Z',4,305,.01,.17],
 26:['M515 301H621V333H484L490 326L509 309Z',0,333,.012,.18],
 4: ['M459 414H552V452H445L453 439Z',5,452,.025,.135],
 10:['M503 273H610V332H543V321H485L490 300Z',4,321,.025,.155],
 16:['M554 370H612V464H554Z',1,-554,0,.146],
 20:['M531 303H621V370H553V358H531Z',5,-531,0,.127]
};
function freeTip(r,raw,back,left){
 const spec=tailTips[r.id];
 if(!spec)return;
 const [outline,offset,axis,bias,amp]=spec,side=axis<0,root=abs(axis);
 const mask=new Path2D(outline);
 const a=side?root:435,b=side?298:242;
 const tip=blank(644-a,(side?470:root+14)-b);
 tip.translate(-a,-b);tip.clip(mask);tip.drawImage(raw.canvas,0,0);
 // The quiet pose and the action pose have different hairlines. Trim the
 // tip before splitting off the moving head or caching any sleeve poses.
 function trim(c,x=0,y=0){
  c.save();c.translate(x,y);c.clip(mask);c.clearRect(0,0,644,724);c.restore()
 }
 // Leave two shared pixels inside the fixed edge for minification in OBS.
 raw.save();raw.beginPath();
 if(side)raw.rect(root+2,0,644-root,724);
 else {raw.rect(0,0,644,root-2);if(r.id===10)raw.rect(543,root-2,70,18)}
 raw.clip();trim(raw);raw.restore();
 trim(back,offset);
 if(r.idle.im)trim(r.idle.im.getContext('2d'),left-r.lx+181+offset,3-r.chin);
 if(r.food)trim(r.food.base.im.getContext('2d'),left-930,-295);
 r.tail=(c,p)=>{
  const t=p.t*(2.18+.08*(r.id%5))+r.id*.74;
  const drift=.64*sin(t-.3)+.21*sin(t*2.12-1)+.83*(p.tail+.19);
  const step=sat(abs(p.speed)*2.1)*sin(p.phase-.84);
  const follow=drift-.23*step-.87*p.flick+.2*p.joy-.15*p.air;
  const bend=bias+amp*sat(follow,-1,1)*(1-.8*p.sleepy);
  c.save();c.translate(left,0);
  if(side)c.transform(1,bend,0,1,0,-root*bend);
  else c.transform(1,0,-bend,1,root*bend,0);
  c.drawImage(tip.canvas,a,b);c.restore()
 }
}
function make(imgs,id){
 const k=keys.findIndex(q=>q[0]===id),n=floor(k/3),j=k%3;
 const [,x,,,lx,ly,chin,jx,jy,wx,wy,fx,fy,bottom]=keys[k];
 let src=material(imgs[n===7?30:sheets[n]]),alt=material(imgs[n===7?31:n+14]);
 let calm=material(imgs[23+n]), [ax,ay,bx,by,mx,my]=anchors[k];
 const r={id,n,j,x,il:ax,ir:bx,ey:[ay,by],lx:mx,ly:my,chin,jx,jy,wx,wy,fx,fy,bottom,src:calm,alt};
 if(id===16||id===20){
  src=starlight(src,r);r.src=calm=starlight(calm,r);r.alt=alt=starlight(alt,r)
 }
 const left=x-322;
 const raw=blank(644,724);raw.drawImage(src,left,0,644,724,0,0,644,724);
 const pixels=raw.getImageData(0,0,644,724),rgba=pixels.data;
 for(let i=3;i<rgba.length;i+=4)rgba[i]=255*ease((rgba[i]-76)/153);
 raw.putImageData(pixels,0,0);
 const base=raw.canvas;
 // Retain the dark edge beneath the original resting smile. The moving
 // head overlaps the back hair, feathering into the same locks at the nape.
 const back=blank(644,chin+29);back.drawImage(calm,-left,0);
 r.idle=layer(calm,mx-181,chin-3,362,276,null,13,true);
 if(id===0)r.food=Supper.make(imgs[21],calm,layer);
 freeTip(r,raw,back,left);
 const under=back.getImageData(0,0,644,chin+29),d=under.data;
 const edgeX=mx-left,high=chin-95;
 const contour=jawlines[id];
 const top=blank(644,chin+29),buf=top.createImageData(644,chin+29),fore=buf.data;
 const lower=blank(644,724);lower.drawImage(base,0,0);
 const seam=lower.getImageData(0,0,644,chin+29),fixed=seam.data;
 for(let j=0;j<644;j++){
  const u=abs(j-edgeX),side=ease((u-52)/42);
  const v=6+max(-60,min(60,j-edgeX))*.1;
  const jaw=chin+2.6+mix(contour[floor(v)],contour[min(12,floor(v)+1)],v-floor(v));
  const fringe=mix(jaw,chin+14,side),feather=1.55+side*57;
  // Twin tails leave open space on either side of the collar.
  const gap=(id===2||id===3)?ease((u-18)/4)*(1-ease((u-49)/10)):0;
  const low=mix(mix(jaw-15,high,side),jaw-1,gap);
  for(let i=0;i<chin+29;i++){
   const a=4*(i*644+j),alpha=255*ease((d[a+3]-80)/151);
   fore[a]=d[a];fore[a+1]=d[a+1];fore[a+2]=d[a+2];
   fore[a+3]=alpha*ease((fringe-i)/feather);
   // The neck has enough overlap for the chin to move vertically without
   // exposing another copy of the jawline.
   if(i<low){fixed[a+3]=0;continue}
   const row=round(max(i,mix(jaw+2+gap*6,i,side))),b=4*(row*644+j);
   const coverage=ease((chin+23-i)/17);
   for(let n=0;n<3;n++)fixed[a+n]=mix(fixed[a+n],d[b+n],coverage);
   fixed[a+3]=mix(fixed[a+3],255*ease((d[b+3]-80)/151),coverage)*ease((i-low)/5)
  }
 }
 top.putImageData(buf,0,0);lower.putImageData(seam,0,0);
 r.head=c=>c.drawImage(top.canvas,left,0);

 // Each shoe gets its own pivot, with a hidden stocking extension under the hem.
 r.legs=[];
 for(let a=0;a<2;a++){
  const mid=fx-left,l=mid+(a?0:-74),w=74;
  let top=fy+(id===11?3:0);
  const patch=blank(w,724-top+24);
  patch.drawImage(base,l,top,w,724-top,0,24,w,724-top);
  let b=patch.getImageData(0,0,w,patch.canvas.height),d=b.data;
  for(let v=0;v<patch.canvas.height;v++)for(let u=0;u<w;u++){
   let o=4*(v*w+u)+3,dist=abs(l+u-mid);
   if(v<24||dist>(v<54?55:72))d[o]=0;
  }
  patch.putImageData(b,0,0);
  lower.clearRect(l,top,w,724-top);
  r.legs.push(c=>{
   const center=fx+(a?30:-30);
   path(c,'M'+(center-20)+' '+(top-26)+'h40v36h-40Z','#f4d7c7','#8c6361',.95);
   c.drawImage(patch.canvas,left+l,top-24)
  })
 }
 r.body=c=>c.drawImage(lower.canvas,left,0);
 r.gaze=[paintGaze(r,0),paintGaze(r,1)];
 r.lids=[lids(r,0),lids(r,1)];
 // Keep the mouth corners intact while excluding the line of the chin
 // just below them on the original laughing drawing.
 const lip='M'+(jx-27)+' '+(jy-21)+'h54v22q-1 16 -26 17q-25 -1 -28 -17Z';
 r.open=layer(alt,jx-27,jy-21,54,40,lip,3);trimSmile(r.open.im);
 if(n===7)return festivalGuests(r,lower,left);
 r.wave=forearm(alt,id,wx,wy);
 r.lifted=(c,p)=>{r.lifted=waveTorso(r,left);r.lifted(c,p)};
 // Isolate the two painted sleeves up to the cuff and hinge each forearm
 // about its own elbow. The small reserve of fabric sits below the knuckles.
 r.sleeves=[-1,1].map((dir,j)=>{
  const [aa,b,v]=[
    [56,59,26],[54,55,29],[52,53,30],[55,56,30],[55,62,31],
    [49,57,32],[56,58,32],[51,52,33],[54,59,34],[54,56,30],
    [57,55,32],[51,52,34],[54,55,29],[48,48,35],[49,53,34],
    [56,59,34],[52,58,32],[52,58,28],[54,60,29],[56,60,32],[54,56,31]
   ][id],cx=lx+dir*(j?b:aa),cy=ly+5+v;
   const arm=blank(94,136);
   // Draw both in the same local frame, outer edge on the right.
   arm.translate(41,9);arm.scale(dir,1);
   arm.save();arm.translate(-cx,-cy);arm.drawImage(src,0,0);arm.restore();
   const outline='M-21 37Q-22 12 -9 5Q-2 -5 6 0Q20 10 20 25L18 43Q32 43 30 58Q26 84 43 104H-34Q-26 87 -22 80Q-32 66 -24 52L-17 46Z';
   const hand=blank(94,136);hand.translate(41,9);
   hand.save();hand.clip(new Path2D(outline));hand.translate(-41,-9);hand.drawImage(arm.canvas,0,0);hand.restore();
   const buf=hand.getImageData(0,0,94,136),a8=buf.data;
   for(let y=0;y<136;y++)for(let x=0;x<94;x++)a8[4*(y*94+x)+3]*=ease((113-y)/24);
   hand.resetTransform();hand.putImageData(buf,0,0);
   const reserve=blank(72,99);
   const [pale,hue,shade]=[['#545881','#353e61','#222444'],['#757d91','#474968','#2a2643'],['#fbd6c1','#edaba2','#a55f6b'],['#fff0e2','#ffce9a','#ad6543'],['#736669','#4b4053','#393045'],['#ba9dcb','#745b92','#493261'],['#fff0de','#f3d2c7','#b88584'],['#fff1da','#ddc9bb','#987970'],['#984a3e','#6b3433','#45282e'],['#fdf3e8','#ffdec3','#b5845e'],['#b8524a','#83383c','#47212a'],['#645a6b','#433c4f','#2a2438'],['#ffe0da','#f4c7d5','#b97998'],['#8f785e','#60523b','#503637'],['#fffdfb','#e1d8ed','#a89bbe'],['#fff3e1','#efd6c6','#aa8278'],['#b19dce','#77639f','#473564'],['#62749a','#37466c','#212644'],['#67796a','#364f47','#172a2e'],['#ffedce','#f5ceb0','#a16954'],['#fff4f4','#e7deee','#a285b8']][id];
   reserve.translate(34,7);reserve.save();
   const cloth='M-19 3Q1 -10 14 3Q26 13 23 34Q31 49 25 56Q39 70 26 83Q16 90 -6 88L-28 80Q-33 60 -21 34Z';
   reserve.clip(new Path2D(cloth));
   reserve.fillStyle=ramp(reserve,-7,86,pale,hue,hue,shade);reserve.fillRect(-35,-10,76,109);
   path(reserve,'M-32 15Q-2 25 19 9Q-2 32 -29 25Q6 40 21 33Q10 43 0 43Q5 49 28 52Q5 54 -5 52Q-11 73 14 89H-31Z',shade+'78');
   path(reserve,'M-26 10Q-9 10 3 3Q-6 16 -26 14ZM-18 30Q-4 39 7 37Q-4 43 -18 30ZM7 61Q15 64 22 59Q20 67 7 61Z',pale+'a0');
   path(reserve,'M-4 79Q4 65 21 67Q9 63 1 67Q-5 66 -9 60Z',shade+'ba');
   path(reserve,cloth,null,shade,2);reserve.restore();
   return (c,p)=>{
    const q=p.arms[j],a=sat((-dir*q.x-47)/43),join=p.clap;
    const inwards=join*(.20+.214*a+((j?b:aa)-53)/80);
    const angle=-inwards+(.065*q.r*dir)-.063*p.shy;
    const dx=dir*q.x*.073-join*4,dy=q.y*.17-join*2;
    if(abs(angle)<.004&&abs(dx)+abs(dy)<.7)return;
    c.save();c.translate(cx,cy);c.scale(dir,1);
    c.save();c.globalAlpha*=ease((abs(angle)*88+abs(dx)+abs(dy))/3.2);c.drawImage(reserve.canvas,-34,-7);c.restore();
    pivot(c,6,91,angle,dx,dy);
    c.drawImage(hand.canvas,-41,-9);c.restore()
   }
 });
 return r
}
// Coordinates follow the line between the two painted irises. Width,
// arch, outer corner and lash colour belong to the character, not the pose.
const lashes={
 24:[24,6,0,5,'#4e3039',2],
 25:[24,6.8,-.4,5.3,'#423144',2],
 26:[24,6,.3,5,'#52313a',2],
 0:[24,6.6,0,5.5,'#442a36',2],
 1:[25,6, .3,4.8,'#503a39',2],
 2:[24,7,  1,5.1,'#683944',2],
 3:[26,5, -1,4.7,'#613633',1],
 4:[25,6, -2,5.4,'#4c3337',2],
 5:[24,5, -1,4.3,'#50354d',1],
 6:[24,7, .5,4.7,'#683844',2],
 7:[24,5, -2,4.7,'#463751',1],
 8:[25,7,-.5,5.6,'#593033',2],
 9:[25,6,  0,5.1,'#573231',2],
 10:[24,6,-1,5.2,'#58303b',2],
 11:[26,4,-2,4.8,'#473b40',1],
 12:[24,6, 0,4.4,'#603a4c',2],
 13:[24,5, 0,4.9,'#553338',1],
 14:[23,4.8,.4,5.2,'#583a54',2],
 15:[25,7.7,-2.5,6,'#653433',1],
 16:[26,6,-2,6.1,'#493754',2],
 17:[24,6,-1,5.1,'#422c3c',2],
 18:[24,5, 0,4.7,'#493a3a',1],
 19:[25,6,-1,5.1,'#623438',2],
 20:[24,5,-2,4.6,'#50384e',2]
};
// Move the iris inside its original paint. Displacement rolls off to zero
// before it reaches the upper lash, inner corner or lower cheek.
function paintGaze(r,k){
 const w=48,h=44,ox=(k?r.ir:r.il)-24,oy=r.ey[k]-22;
 const c=blank(w,h);c.drawImage(r.src,-ox,-oy);
 const original=c.getImageData(0,0,w,h).data,buf=c.createImageData(w,h),out=buf.data;
 const slope=(r.ey[1]-r.ey[0])/(r.ir-r.il),weights=[];
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
  const x=i-24,y=j-22-x*slope;
  const d=x*x/420+y*y/380;
  const v=ease((1-d)/.43)*ease((y+14)/5);
  if(v>.001){const n=(j*w+i)*4;out[n+3]=255*ease(6*v);weights.push(n,v)}
 }
 let lastX,lastY;
 return (ctx,p)=>{
  const dx=sat(p.gx,-1,1)*2.5,dy=sat(p.gy,-1,1)*1.18;
  if(abs(dx)+abs(dy)<.015)return;
  if(dx!==lastX||dy!==lastY){
   for(let b=0;b<weights.length;b+=2){
    const n=weights[b],v=weights[b+1],x=-v*dx,y=-v*dy,i=floor(x),j=floor(y);
    const m=n+4*(i+j*w),u=m+4*w;
    for(let z=0;z<3;z++)out[n+z]=mix(
     mix(original[m+z],original[m+z+4],x-i),
     mix(original[u+z],original[u+z+4],x-i),y-j)
   }
   c.putImageData(buf,0,0);lastX=dx;lastY=dy
  }
  ctx.drawImage(c.canvas,ox,oy)
 }
}
function lids(r,k){
 const ix=k?r.ir:r.il,iy=r.ey[k],side=k?1:-1;
 const tilt=Math.atan2(r.ey[1]-r.ey[0],r.ir-r.il);
 const [width,arch,corner,weight,ink,tips]=lashes[r.id];
 const surface=blank(86,72);
 surface.translate(30,34);surface.scale(side,1);surface.rotate(-tilt);surface.drawImage(r.src,-ix,-iy);
 const clean=blank(86,72),patch=clean.createImageData(86,72),a=patch.data;
 const pic=surface.getImageData(0,0,86,72).data;
 const sample=(x,y)=>{const rgb=[0,0,0];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  for(let z=0;z<3;z++)rgb[z]+=pic[4*((34+y+i)*86+30+x+j)+z]/9
 }return rgb};
 const tone=sample(-21,6),cheek=sample(6,21);
 const top=[max(248,tone[0]),sat(tone[1]-2,211,223),sat(tone[2]-2,199,217)];
 const bottom=[max(247,cheek[0]),sat(cheek[1],176,217),sat(cheek[2],164,206)];
 // Replace only the painted aperture. Fade through the original cheek
 // colour, stopping at the hairline and preserving the resting brow.
 const edge=r.id>=24?34:[33,33,34,34,32,32,33,32,34,30,29,34,34,32,33,33,34,33,34,34,33][r.id];
 const tip=[];
 for(let x=-26;x<48;x++){
  let y=-31;
  const dark=(x,y)=>{const t=4*((y+34)*86+30+x);return pic[t]*.37+pic[t+1]*.5+pic[t+2]*.13<144};
  if(!dark(x,y)&&x>-20&&x<27){
   while(!dark(x,y)&&y<-6)y++;
   tip[x+26]=y;
  }else tip[x+26]=0
 }
 const low=[5,6,7].includes(r.id)?3:r.id===9||r.id===8?-1:0;
 for(let y=-31;y<28;y++)for(let x=-26;x<48;x++){
  const n=4*((y+34)*86+30+x),left=ease((-x-6)/19),outer=ease((x-12)/28)
  const baseline=-23+low+left*15+outer*12;
  const apex=max(baseline-4,min(baseline,tip[x+26]-1.4,tip[max(0,x+25)]-.1,tip[min(73,x+27)]-.1))-ease((x-24)/7)*4;
  const floor=21-11*left-23*ease((x-12)/32);
  const stamp=ease((x+26)/5)*ease((47-x)/5)*ease((y-apex+5)/5)*ease((floor-y+6)/6);
  if(!stamp&&r.id!==0&&r.id!==17)continue;
  const blend=ease((y+5)/29)*(.36+.64*ease((x+23)/25));
  const pore=.73*sin(.92*x*y+2.4*y)+.67*sin(.08*x*x+.43*x+.37*y);
  for(let z=0;z<3;z++)a[n+z]=mix(top[z],bottom[z],blend)-max(0,z*3)*ease((-y-5)/16)+pore;
  const border=edge-.014*(y+6)**2;
  if(x>border-3){
   const lock=sample(min(50,max(44,x+7)),y),hair=ease((x-border+1.9)/3.2),trim=1-ease(abs(x-border)/1.6);
   for(let z=0;z<3;z++)a[n+z]=mix(mix(a[n+z],lock[z],hair),lock[z]*.57,trim*.89);
  }
  // The two blue fringes cross the brow. Keep their cool ink while
  // clearing the painted lash tips above the eyes as the lids close.
  const whale=r.id===0||r.id===17;
  const upper=whale&&y<-15&&pic[n+2]<pic[n]+15
   ?ease((y+31)/2)*ease((x+16)/9)*ease(((y<-22?24:33)-x)/4):0;
  a[n+3]=255*max(stamp,upper*ease((226-pic[n+1])/40));
 }
 clean.putImageData(patch,0,0);
 const c=blank(86,72);
 return (dest,p,gap,happy)=>{
  const closed=1-gap,joy=ease(happy*1.7),wink=!(p.laugh>.1||p.joy>.1)&&happy>.22;
  c.clearRect(0,0,86,72);c.save();c.translate(30,34);
  c.lineCap=c.lineJoin='round';
  c.drawImage(clean.canvas,-30,-34);
  const cx=mix(6,5,closed),w=mix(23,width,closed),x=cx-w,z=cx+w;
  const mid=mix(-15+low,mix(8.6,-arch+1.75+(wink?1.3:0),joy),closed);
  const inner=mix(-5,3+joy*.45,closed),outer=mix(-4,2.1+corner,closed);
  const t=mix(7.6,weight-.48*(1-joy),closed),u=mid*4/3-(inner+outer)/6;
  if(gap>.013){
   c.save();c.beginPath();c.moveTo(x,inner);c.bezierCurveTo(x+8,u-1,z-10,u+1,z,outer);
   const rim=gap*(24-low);
   c.bezierCurveTo(z-7,u+rim*1.79,x+8,u+rim*1.79,x,inner);c.clip();
   c.drawImage(surface.canvas,-30,-34);
   c.scale(side,1);c.rotate(-tilt);c.translate(-ix,-iy);r.gaze[k](c,p);
   c.restore()
  }
  // The folded lid is skin coloured. Only the tapered lash line has ink.
  c.beginPath();c.moveTo(x,inner-2.9);
  c.bezierCurveTo(x+6,u-t-4,z-11,u-t-4,z-4,outer-4.9);
  c.lineWidth=1.42;c.strokeStyle='#b3625e73';c.stroke();
  c.beginPath();c.moveTo(x-1,inner+.75);
  c.bezierCurveTo(x+8,u-t-1,z-10,u-t,z,outer-t*.58);
  c.quadraticCurveTo(z+3,outer-t*.56,z+5+(weight-5),outer-t*.96);
  c.quadraticCurveTo(z+3,outer-.58,z,outer+1.14);
  c.bezierCurveTo(z-10,u+1,x+10,u+.3,x-1,inner+.75);
  const color=c.createLinearGradient(x,0,z,2);
  for(const [i,v] of ['#ac695d',ink,ink,ink,'#693730'].entries())color.addColorStop(i/4,v);
  c.fillStyle=color;c.fill();
  // Lash roots are positions on the animated upper contour. They
  // stay embedded when a blink curves down or a smile arches up.
  const edgeAt=a=>{
   const b=1-a,d=b*b*b,h=3*b*b*a,j=3*b*a*a,l=a*a*a;
   return [(x-1)*d+(x+8)*h+(z-10)*j+z*l,(inner+.75)*d+(u-t-1)*h+(u-t)*j+(outer-.58*t)*l+.85]
  };
  for(let a=0;a<tips;a++){
   const pos=.887-.133*a,[sx,sy]=edgeAt(pos-.07),[ex,ey]=edgeAt(pos+.03);
   const len=(5.8-a*.8)*(1-closed*(1-joy)*.69);
   c.beginPath();c.moveTo(sx,sy);
   c.quadraticCurveTo(ex-1.4,ey-.9,ex+2.14,ey-len);
   c.quadraticCurveTo(ex+1.35,ey-1.77,ex,ey+.26);c.fill()
  }
  c.beginPath();c.moveTo(cx-2,mid-t*.37);
  c.quadraticCurveTo(cx+3,mid-t*.5,cx+6,mid-t*.35);
  c.lineWidth=1.12;c.strokeStyle='#e8c3c753';c.stroke();
  c.restore();
  dest.save();dest.translate(ix,iy);dest.rotate(tilt);dest.scale(side,1);
  dest.globalAlpha*=ease(closed/.21);dest.drawImage(c.canvas,-30,-34);dest.restore()
 }
}
// Keep the teeth, lip contour and tongue, feathering out the unrelated
// cheeks and nose on the source smile before the jaw is animated.
function trimSmile(im){
 const c=im.getContext('2d'),w=im.width,h=im.height,buf=c.getImageData(0,0,w,h),d=buf.data;
 const ink=new Uint8Array(w*h),keep=new Uint8Array(w*h);
 for(let y=4;y<h-1;y++)for(let x=2;x<w-2;x++){
  const n=4*(y*w+x),red=d[n],g=d[n+1];
  if(g<197&&red-g>34||g>226&&red-g<21&&y<17)ink[y*w+x]=1;
 }
 const stack=[floor(h/2)*w+floor(w/2)];
 while(stack.length){
  const i=stack.pop();if(!ink[i]||keep[i])continue;
  keep[i]=1;stack.push(i+1,i-1,i+w,i-w,i+1+w,i+1-w,i-1+w,i-1-w);
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let a=0;
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
   const k=u*u+v*v;
   if(x+u>=0&&x+u<w&&keep[(y+v)*w+x+u])a=max(a,k===0?1:k===1?.94:k===2?.74:k<=5?.29:0);
  }
  d[4*(y*w+x)+3]*=a
 }
 c.putImageData(buf,0,0)
}
function face(c,r,p){
 const {lx,ly,jx,jy}=r;
 const joy=max(p.laugh,p.joy);
 for(let k=0;k<2;k++){
  const s=k?1:-1,ix=k?r.ir:r.il,iy=r.ey[k];
  const gap=sat((k?p.right:p.left)*(1-.91*p.sleepy)*(1-ease((joy-.35)*2.15)));
  if(gap>.79){
   c.save();r.gaze[k](c,p);
   if(p.love>.1){
    c.globalAlpha*=p.love;heart(c,ix,iy,6,'#fff3f5');heart(c,ix,iy,4.25,'#fd88ac')
   }
   c.restore()
  }
  if(gap<.997)r.lids[k](c,p,gap,max(joy,(p.i===k?p.wink:0)));
  const pink=sat(.27*p.shy+.18*p.love+.12*p.laugh+.13*p.wink);
  if(pink>.012)wash(c,ix,ly-12,30,15,'255,122,114',pink);
  if(p.tears>.025){
   const v=(p.t*.94+k*.42)%1,u=ix+10*s;
   c.save();c.globalAlpha*=sat(p.tears);
   oval(c,u,iy+11,6.7,2.8,'#c3eafbdf');oval(c,u-2,iy+10,2.2,1,'#fff');
   c.globalAlpha*=sin(PI*v);oval(c,u+v*5*s,iy+12+v*v*27,2.66,4.3,'#9fd4f7e8');oval(c,u+v*5*s-1,iy+10+v*v*27,1.33,1.48,'white');c.restore()
  }
 }
 const jaw=p.jaw,pout=max(p.pout,p.tears)>.4;
 if(jaw>.10||pout){
  // Cover just the ink on closed lips with the clear band of skin above.
  c.save();c.translate(lx,ly);
  c.beginPath();c.ellipse(0,-.35,18,6.15,0,0,2*PI);c.clip();
  c.drawImage(r.src,lx-20,ly-13,40,5,-20,-7,40,14);c.restore()
 }
 if(pout)path(c,'M'+(lx-9)+' '+(ly+1)+'q8 -7 17 -1',null,'#9d4c54',1.27);
 else if(p.shock>.31||p.round>.42&&jaw>.15){
  const q=jaw;
  oval(c,lx,ly,5.8+q*4,2+q*7,ramp(c,ly-6,ly+6,'#562c30','#ee9091','#fbbab1'));c.strokeStyle='#89454b';c.lineWidth=.87;c.stroke()
 }else if(jaw>.10){
  c.save();c.translate(lx,ly+.61*jaw);c.scale(.76+.24*jaw,.16+.84*jaw);c.translate(-jx,-jy);
  r.open(c);c.restore()
 }
}
function draw(c,r,p){
 const {x,chin,fx,fy,bottom,id}=r;
 const v=sat(abs(p.speed)*2.1),run=sat((abs(p.speed)-.36)*1.75);
 const t=p.t,ph=p.phase;
 const eating=r.food&&p.rice>.025&&p.meal>=0;
 const wave=!eating&&p.wave>.026;
 const raise=p.air*(1+.14*sin(t*9)),tilt=.048*p.body+.056*p.speed;
 const legCenter=(x+fx)/2,sz=1183/bottom;
 c.save();c.translate(522+p.step,1201-p.jump);c.scale(sz,sz);c.translate(-legCenter,-bottom);
 // Short steps with independent heel lift and planting, anchored behind the skirt.
 const liftBody=.38*p.bob-1.5*sin(t*2.18);
 for(let k=0;k<2;k++){
  const s=k?1:-1,step=v*sin(ph)*s,up=v*max(0,s*cos(ph));
  const kick=step*(.27+.20*run);
  piece(c,r.legs[k],fx+s*30,fy+5,-kick-.13*raise*s+s*up*.12,4*v*s+3*step+4*s*raise,-(9+21*run)*up-(k?3:9)*raise+min(0,liftBody)*.31)
 }
 c.save();pivot(c,legCenter,fy,tilt,.12*p.step,liftBody);
 const raised=p.clap>.12||p.shy>.54||run>.42;
 if(r.tail)r.tail(c,p);
 if(r.guest)r.lifted(c,p);
 else if(eating){r.body(c);Supper.shirt(c,r,p)}
 else if(wave)r.lifted(c,p);
 else if(!raised){r.body(c);r.idle(c)}
 else {
  r.body(c);
  r.sleeves[0](c,p);r.sleeves[1](c,p);
  const hit=p.clap*ease((p.arms[0].x-71)/21);
  if(hit>.03){star(c,r.lx,r.ly+32,hit*14,"#fff5d0");star(c,r.lx,r.ly+32,hit*10,"#ffbd54")}
 }
 const listen=(.028*sin(id*2.13+1.3)+.017*sin(1.38*t+id*.8))*(1-.9*run);
 const angle=p.roll*.106+p.yaw*.024-tilt*.59+listen;
 const hx=6*p.yaw+1.6*sin(t*1.3),hy=2+2.45*p.pitch+3*p.bow+.088*p.bob-1.05*sin(3*t);
 c.save();pivot(c,x,chin-35,angle,hx,hy);
 r.head(c);
 face(c,r,eating?Supper.expression(p):p);
 c.restore();
 if(wave||r.guest)r.wave(c,p);
 if(eating){
  const dx=r.lx-x,dy=r.ly-(chin-35);
  Supper.eat(c,r,p,x+hx+cos(angle)*dx-sin(angle)*dy,chin-35+hy+sin(angle)*dx+cos(angle)*dy)
 }
 c.restore();c.restore()
}
window.Festival={make,draw};
})();

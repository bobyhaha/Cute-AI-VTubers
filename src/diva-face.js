;(()=>{
'use strict';
const {sat,mix,ramp,oval,star,heart,wash}=Rig;
const {sin,abs,max,min,round,floor}=Math;
const smooth=v=>(v=sat(v),v*v*(3-2*v));
// Each pair of lids is fitted to the lash lines on its own painted key drawing.
// x-coordinates along the lid increase from the nose out toward the temple.
const designs=[
 {crop:[0,732],chin:[406,654],size:.425,eyes:[319,490],cy:470,rx:27,ry:32,
  upper:[474,474,468,458,453,450,448,448,450,453,460,469,472,469,464,461,461],
  lower:[474,475,483,491,493,494,495,495,494,490,484,471,466,465,460,460,460],
  lips:[406,584],color:[4,11,14]},
 {crop:[732,1442],chin:[1090,660],size:.409,eyes:[997,1180],cy:461,rx:32,ry:34,
  upper:[471,467,460,451,445,441,438,437,437,438,441,446,454,456,450,445,438],
  lower:[469,476,482,486,490,492,493,493,493,491,489,481,463,454,450,445,437],
  lips:[1091,587],color:[11,31,38]},
 {crop:[1442,2172],chin:[1815,660],size:.424,eyes:[1730,1900],cy:476,rx:33,ry:40,
  upper:[482,480,464,452,445,441,439,439,441,446,452,465,470,468,462,459,459],
  lower:[482,484,498,509,515,517,517,517,515,510,497,476,469,469,462,459,459],
  lips:[1817,584],color:[4,25,32]}
];
function surface(w,h){
 const b=document.createElement('canvas');b.width=w;b.height=h;return b.getContext('2d')
}
function fragment(src,x,y,w,h,fade=0){
 const a=surface(w,h);a.drawImage(src,x,y,w,h,0,0,w,h);
 if(fade){
  const q=a.getImageData(0,0,w,h),d=q.data;
  for(let j=0;j<h;j++)for(let k=0;k<w;k++)d[(w*j+k)*4+3]*=smooth(min(j,k,h-1-j,w-1-k)/fade);
  a.putImageData(q,0,0)
 }
 return a.canvas
}
const cache=new WeakMap();
function exposure(src,open=false){
 if(cache.has(src))return cache.get(src);
 const c=surface(2172,724);c.drawImage(src,0,0);
 const pix=c.getImageData(0,0,2172,724),d=pix.data;
 for(let i=0;i<3;i++){
  const q=designs[i],base=q.chin[0],rgb=q.color;
  for(let y=0;y<724;y++)for(let x=q.crop[0];x<q.crop[1];x++){
   const j=(y*2172+x)*4,r=d[j],g=d[j+1],b=d[j+2];
   if(d[j+3]<20){d[j+3]=0;continue}
   // Cool white hair and sheer lavender irises in the dragon's light.
   if(!i){
    // Keep the violet ink of the iris separate from the cool hair lighting.
    const iris=open?smooth((y-429)/14)*smooth((503-y)/8)*smooth((39-abs(abs(x-base)-86))/8):0;
    const h=smooth((b-r+8)/24)*smooth((r-53)/93)*(1-.96*iris);
    d[j]+=h*(255-r)*.55;d[j+1]+=h*(255-g)*.57;d[j+2]+=h*(255-b)*.44;
    if(open&&y>=447&&y<498&&abs(abs(x-base)-86)<30){
     const f=smooth((y-449)/25)*smooth((496-y)/6)*smooth((b-g)/24)*.18;
     d[j]=mix(d[j],211,f);d[j+1]=mix(d[j+1],193,f);d[j+2]=mix(d[j+2],247,f)
    }
   }
   
   if(i===2&&open&&abs(abs(x-base)-85)<34&&y>=441&&y<=516){
     const f=smooth((y-439)/11)*smooth((504-y)/39)*smooth((b-g+1)/21);
     // Two iris colours from the model sheet. Light reflections stay white.
     const ratio=(x-1900)**2/(33*33)+(y-477)**2/(40*40);
     if(x>base){
      const gold=smooth((1.1-ratio)/.28)*smooth((b-g+6)/25)*smooth((r-30)/53);
      d[j]=mix(r,min(255,r*1.12+11),gold);
      d[j+1]=mix(g,g+(b-g)*.64,gold);
      d[j+2]=mix(b,g*.79,gold)
     }else{d[j]+=13*f;d[j+1]+=8*f;d[j+2]+=19*f}
   }
   if(y<286||abs(x-base)>301)continue;
   const skin=(i===1&&open?1-smooth((31-abs(abs(x-base)-92))/4)*smooth((494-y)/5)*smooth((y-432)/4):1)*smooth((r-150)/69)*smooth((r-g-1)/12)*smooth((b-94)/54)*smooth((97-(r-g))/25);
   for(let z=0;z<3;z++){
    const lift=rgb[z]*skin;
    d[j+z]+=min(lift,(255-d[j+z])*.82)
   }
  }
 }
 c.putImageData(pix,0,0);cache.set(src,c.canvas);return c.canvas
}
function spline(a,d){
 const u=sat((d-30)/10,0,a.length-1),i=floor(u),t=u-i;
 const p=a[max(i-1,0)],q=a[i],r=a[min(i+1,a.length-1)],s=a[min(i+2,a.length-1)];
 return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))
}
function eyeCels(art,smiling,sleep,q,side,id){
 const x=q.eyes[side>0?1:0],y=q.cy,axis=q.chin[0];
 const top=404,w=184,h=131,left=axis+(side>0?18:-202);
 const source=fragment(art,left,top,w,h);
 const sc=source.getContext('2d'),op=sc.getImageData(0,0,w,h).data;
 const closed=[sleep,smiling].map(z=>fragment(z,left,top,w,h));
 const frames=[[],[]];
 const browY=[387,386,381][id],browX=axis+(side<0?-158:36);
 const brow=fragment(art,browX,browY-25,122,51,13);
 function expression(c,p){
   const lift=-5.3*p.shock-3.1*p.laugh-1.8*p.joy+2*p.pout+1.1*p.sleepy
      +1.4*(side*p.brow)+.9*sin(p.t*2.14+id*.6)-min(2,p.jaw*2.3);
   const angle=side*(p.tears*.093+p.pout*.078-.026*p.shock+.018*p.brow);
   if(abs(lift)+abs(angle)<.06)return;
   const origin=axis+side*96;
   c.save();c.translate(origin,browY+lift);c.rotate(angle);c.drawImage(brow,browX-origin,-25);c.restore()
 }
 const down=[487,487,488,491,494,497,499,500,500,499,496,492,489,484,481,479,477];
 const up=[489,488,482,477,473,471,470,471,474,477,482,489,493,492,490,490,490];
 const geo=Array.from({length:w},(_,k)=>{
  const d=(left+k-axis)*side;
  return {d,u:spline(q.upper,d),b:spline(q.lower,d),s:spline(down,d),j:spline(up,d),
   edge:smooth((d-23)/13)*smooth(((id===1?202:190)-d)/15)}
 });
 // Eyelid cels mask a stationary sclera. Move the painted upper lash as a
 // separate strip, letting it meet the painted closure without scaling the iris.
 const above=closed[1].getContext('2d').getImageData(0,0,w,h).data;
 const lids=closed.map((img,kind)=>{
   const c=img.getContext('2d'),pixels=c.getImageData(0,0,w,h),v=pixels.data;
   const skin=new Uint8ClampedArray(v);
   for(let k=0;k<w;k++){
    const {d,s,j,edge}=geo[k],lid=kind?j:s;
    const p=round(lid-16)-top,r=round(lid+16)-top;
    for(let a=0;a<h;a++){
     const at=4*(a*w+k),yy=a+top;
     // Preserve the original eyebrow even if an alternate key contains a second one.
     let amount=smooth((yy-414)/10)*smooth((max(517,geo[k].b+13)-yy)/11)*edge;
     if(!kind&&id===1&&yy>=405&&yy<445&&d>=59&&d<=135){
      const h=smooth((yy-405)/8)*smooth((445-yy)/9)*smooth((d-59)/10)*smooth((135-d)/10);
      for(let z=0;z<3;z++)v[at+z]=skin[at+z]=mix(v[at+z],skin[4*(w*(444-top)+k)+z],h)
     }
     if(!kind&&yy<449){
      const f=smooth((446-yy)/17);
      const from=above;
      for(let channel=0;channel<3;channel++){
        v[at+channel]=skin[at+channel]=mix(v[at+channel],from[at+channel],f)
      }
     }
     v[at+3]*=amount;
     if(a>p&&a<r)for(let t=0;t<3;t++)skin[at+t]=mix(v[4*(p*w+k)+t],v[4*(r*w+k)+t],(a-p)/(r-p))
    }
   }
   c.putImageData(pixels,0,0);
   return {skin,c:img}
 });
 function partial(kind,index){
  const bank=frames[kind];if(bank[index])return bank[index];
  const u=index/32,shut=1-u,ctx=surface(w,h);
  const buf=ctx.createImageData(w,h),out=buf.data,skin=lids[kind].skin;
  for(let k=0;k<w;k++){
   const {d,u:high,b:low,s,j,edge}=geo[k];
   const margin=smooth((d-32)/21)*smooth((168-d)/21);
   const lid=mix(high,kind?j:s,shut), shift=lid-high;
   const bottom=mix(low,kind?j:s,shut*(kind?.91:.33));
   for(let t=0;t<h;t++){
    const at=4*(t*w+k),yy=t+top;
    const floorY=max(low+7,lid+6*shut);
    const opacity=edge*smooth((yy-408)/12)*smooth((floorY+5-yy)/9);
    if(opacity<.002)continue;
    const mov=yy-shift-top,n=floor(mov),lerp=mov-n;
    const base=(n*w+k)*4;
    const window=smooth((yy-lid+1)/2)*smooth((bottom-yy+2)/3)*margin;
    const lash=smooth((yy-lid+30)/12)*smooth((lid-yy+4)/4);
    const wing=smooth((d-130)/22)*smooth((198-d)/25);
    for(let channel=0;channel<3;channel++){
     let sample=skin[at+channel];
     if(n>=0&&n<h-1){
      let a=mix(op[base+channel],op[base+w*4+channel],lerp);
      let f=max(lash,wing*smooth((yy-lid+35)/18)*smooth((lid-yy+21)/16));
      sample=mix(sample,a,f)
     }
     out[at+channel]=mix(sample,op[at+channel],window);
    }
    out[at+3]=255*opacity*(1-window)
   }
  }
  ctx.putImageData(buf,0,0);
  return bank[index]=ctx.canvas
 }
 // Clip the gaze layer to the bilateral lash contours, including the outer corners.
 const border=new Path2D();
 for(let i=0;i<w;i++){let a=geo[i];if(i===0)border.moveTo(left+i,a.u+1);else border.lineTo(left+i,a.u+1)}
 for(let i=w-1;i>=0;i--)border.lineTo(left+i,max(geo[i].u+1,geo[i].b-1));border.closePath();
 function gaze(c,p,u){
  const dx=sat(p.gx*7,-8,8)+(id===1?-4.6:0),dy=sat(p.gy*2,-2,2)+(id===1?min(9,(1-u)*33):0);
  const shrink=[.99,.9,.905][id],rx=q.rx,ry=q.ry;
  c.save();c.clip(border);
  c.translate(x,y);
  oval(c,0,0,rx+4,ry+5,ramp(c,-ry,ry,'#bd9eae','#f4ebef','#fffdfd','#fff9f8'));
  c.translate(dx,dy);c.scale(shrink,1);
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.clip();
  c.drawImage(source,left-x,top-y);
  if(id===1){
   const shade=ramp(c,-20,26,'#261723ae','#43242294','#b15d3b75');
   c.fillStyle=shade;c.fillRect(-34,-36,68,72)
  }
  if(id===1){
   oval(c,-7,-7,3.1,2.3,'#fff9e7');oval(c,26,10,3.4,1.5,'#fffcec');
   oval(c,-25,10,3.3,1.5,'#fffcec')
  }
  if(p.joy>.01||p.stars>.01||p.love>.01){
   c.globalAlpha*=sat(max(p.joy,p.stars,p.love));
   if(p.love>.1)heart(c,1,4,6,'#fff6f7');else star(c,10,5,4+3*p.stars,'#ffffe6')
  }
  c.restore()
 }
 return (c,p)=>{
  const kind=max(p.laugh,p.wink)>.1?1:0;
  const base=[.92,.66,.815][id];
  const alert=sat(p.shock+.7*p.stars+.45*p.love+.33*p.wink);
  let open=mix(base,1,alert)-p.joy*[.03,.025,.04][id]-.42*p.sleepy-.105*p.pout;
  const u=sat((side<0?p.left:p.right)*open);
  if(u>.095)gaze(c,p,u);
  if(u<.999){
   const on=smooth((1-u)/.058),off=smooth((.22-u)/.111);
   if(off<.999){c.save();c.globalAlpha*=on;c.drawImage(partial(kind,round(u*32)),left,top);c.restore()}
   if(off>.001){c.save();c.globalAlpha*=off;c.drawImage(lids[kind].c,left,top);c.restore()}
  }
  expression(c,p);
  if(p.tears>.02){
   c.save();c.globalAlpha*=sat(p.tears);
   let v=(p.t*.93+2+side*.29)%1;
   oval(c,x+25*side,y+q.ry,11,4,'#98cae4ad');c.globalAlpha*=1-v*v;
   oval(c,x+27*side,y+q.ry+v*46,5,6,'#8ed7f2bf');oval(c,x+26*side,y+q.ry-2+v*46,2,3,'white');c.restore()
  }
 }
}
function mouthCels(src,laugh,blink,q,i){
 const [x,y]=q.lips;
 const calm=fragment(src,1774,573,86,22,5);
 const cc=calm.getContext('2d'),img=cc.getImageData(0,0,86,22),pix=img.data;
 for(let z=0;z<pix.length;z+=4)pix[z+3]*=smooth((211-pix[z+1])/42);
 cc.putImageData(img,0,0);
 const talk=fragment(blink,x-19,587-18,38,36,7);
 const happy=fragment(laugh,x-46,585-33,92,66,7);
 for(const raw of [talk,happy]){
   const l=raw.getContext('2d'),w=raw.width,h=raw.height,data=l.getImageData(0,0,w,h),v=data.data;
   for(let j=0;j<h;j++)for(let k=0;k<w;k++){
     const at=4*(w*j+k),f=smooth((214-v[at+1])/34);
     const interior=raw===talk?abs(k-w/2)<7&&abs(j-h/2)<9:abs(k-w/2)<30&&abs(j-h/2)<16;
     v[at+3]*=interior?1:f
   }
   l.putImageData(data,0,0)
 }
 const plate=surface(108,76);
 plate.drawImage(src,x-54,y-38,108,76,0,0,108,76);
 const clean=plate.getImageData(0,0,108,76),px=clean.data;
 for(let j=0;j<76;j++)for(let k=0;k<108;k++){
   const off=4*(j*108+k);
   for(let v=0;v<3;v++)px[off+v]=mix(px[4*(108*5+k)+v],px[4*(108*70+k)+v],j/75);
   px[off+3]*=smooth(min(k,j,75-j,107-k)/12)
 }
 plate.putImageData(clean,0,0);
 return (c,p)=>{
   const joy=max(p.joy,p.laugh),a=sat(max(p.jaw,(i===1?.42:0)*p.wave*(1-p.wink))),roundness=sat(p.round+p.shock),sad=sat(max(p.pout,p.tears));
   const rest=sat(max(p.sleepy,p.bow*1.23,p.shy*1.35,i===1?p.wink*1.7:0)),vis=smooth(a/.18);
   const singing=vis>.01&&vis>=rest&&i===0&&roundness<.59&&joy<.17;
   if(singing&&a>.14){
     c.save();c.translate(x,y);c.drawImage(plate.canvas,-54,-38);
     const sx=1-.42*roundness,sy=.37+1.08*a;
     c.drawImage(src,x-39,y-20,78,42,-39*sx,-20*sy,78*sx,42*sy);c.restore();return
   }
   if(vis<=.005&&!sad&&rest<=.01)return;
   c.save();c.translate(x,y);
   c.globalAlpha*=max(vis,sad,rest);c.drawImage(plate.canvas,-54,-38);
   if(sad>.025){
     c.save();c.scale(.65,-.8);c.drawImage(calm,-43,-11);c.restore()
   }else if(rest>vis){
     c.save();c.scale(.7,.73);c.drawImage(calm,-43,-11);c.restore()
   }else if(roundness>.6&&a>.18){
     const zx=1+.44*a,zy=.44+1.45*a;c.drawImage(talk,-19*zx,-18*zy,38*zx,36*zy);
   }else{
     const sx=(.76+.2*joy+.06*a)*(1-.46*roundness)*[.88,.86,1.03][i];
     const sy=(.13+.87*a)*(1+.08*roundness);
     c.drawImage(happy,-46*sx,-33*sy+2*a,92*sx,66*sy)
   }
   c.restore()
 }
}
function make(i,src,laugh,blink){
 if(!src||!laugh||!blink)throw new Error('Missing head artwork');
 const q=designs[i],left=q.crop[0],width=q.crop[1]-left;
 src=exposure(src,true);laugh=exposure(laugh);blink=exposure(blink);
 const layer=fragment(src,left,0,width,724);
 return {i,q,left,layer,eyes:[-1,1].map(side=>eyeCels(src,laugh,blink,q,side,i)),mouth:mouthCels(src,laugh,blink,q,i)}
}
function draw(c,r,p){
 const {q,i}=r;
 c.save();c.scale(q.size,q.size);
 c.rotate((i===0?-.145:i===1?-.019:.03)*(1-p.bow*.63)+p.yaw*.012);
 c.translate(-q.chin[0],-q.chin[1]);
 c.drawImage(r.layer,r.left,0);
 for(const paint of r.eyes)paint(c,p);
 const a=sat(p.laugh*.17+p.joy*.13+p.shy*.37+p.love*.34+p.wink*.08);
 if(a>.01)for(const [j,x] of q.eyes.entries())wash(c,x+(j?12:-12),q.cy+52,54,26,'255,112,120',a);
 r.mouth(c,p);
 if(i===2)star(c,2023,338,9+4*sin(p.t*3),'#fffde6');
 c.restore()
}
window.DivaFace={make,draw}
})();

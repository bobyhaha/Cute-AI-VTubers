// Run node qa/all-faces.cjs from the project root.
// Check the same stage matrix used by Festival.draw at four camera angles,
// three scales, both yaw extremes and a mirror. Capture the real lid, mouth
// and gaze bitmaps so a detached layer or a nontransparent edge fails here.
const {full,createCanvas,opts,save,fs}=require('../bench.cjs')
const ids=[14,15,16,1,2,3,4,5,6,7,8,9,10,11,12,13,18,19,20,0,17,24,25,26]
const cv=(w,h)=>createCanvas(w,h).getContext('2d')
const poses=[
 ['right',{gx:1,gy:-1}],['left',{gx:-1,gy:1}],['part',{left:.48,right:.48}],['blink',{left:0,right:0}],
 ['winkL',{left:0,wink:1}],['winkR',{right:0,wink:1,i:1}],['joy',{joy:1,jaw:.58}],['laugh',{laugh:1,jaw:1}],
 ['sleep',{sleepy:1}],['shy',{shy:.6}],['love',{love:.95}],['shock',{shock:.8,jaw:.75}],
]
const cameras=[[2.0,0,0,0,false],[1.3,-.08,1,.52,false],[1.3,.08,-1,-.52,true],[.68,.16,-.6,.91,false]]
const pair=cv(2*510,5*264),cast=cv(5*214,5*153),wink=cv(5*214,5*153),sweep=cv(6*212,6*139)
const errors=[]
const stats={actors:0,frames:0,lids:0,mouths:0,gaze:0,drift:0,rotationScaleError:0,maxGazeEdgeAlpha:0,maxLidEdgeAlpha:0,maxMouthSpecks:0}
const pt=(m,x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
function alphaEdge(im){
 const {width:w,height:h}=im,data=im.getContext('2d').getImageData(0,0,w,h).data
 let max=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!x||!y||x===w-1||y===h-1)max=Math.max(max,data[4*(x+y*w)+3])
 return max
}
function isolated(im){
 const {width:w,height:h}=im,buf=im.getContext('2d').getImageData(0,0,w,h).data
 const a=Uint8Array.from({length:w*h},(_,i)=>buf[4*i+3]>24?1:0),stack=[Math.floor(h/2)*w+Math.floor(w/2)]
 while(stack.length){
  let n=stack.pop();if(!a[n])continue;a[n]=0
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)stack.push(n+i+j*w)
 }
 return a.reduce((u,v)=>u+v,0)
}
function crop(out,c,cx,cy,w,h,dx,dy,a,b){
 out.save();out.fillStyle='#ecdde7';out.fillRect(dx,dy,a-1,b-1);out.beginPath();out.rect(dx,dy,a-1,b-1);out.clip()
 out.drawImage(c.canvas,cx-w/2,cy-h/2,w,h,dx,dy,a,b);out.restore()
}
;(async()=>{
 const imgs=await full()
 const c=cv(640,432),original=c.drawImage
 for(const [index,id]of ids.entries()){
  const r=Festival.make(imgs,id),head=r.head,origopen=r.open
  let mat,current,p,side=null,opening=false,gaze=null
  r.head=ctx=>{mat=ctx.getTransform();head(ctx)}
  r.open=ctx=>{opening=true;origopen(ctx);opening=false};r.open.im=origopen.im
  stats.maxMouthSpecks=Math.max(stats.maxMouthSpecks,isolated(origopen.im))
  for(let k=0;k<2;k++){
   const lid=r.lids[k],iris=r.gaze[k]
   r.lids[k]=(...args)=>{side=k;lid(...args);side=null}
   r.gaze[k]=(...args)=>{gaze=k;iris(...args);gaze=null}
  }
  c.drawImage=function(im,x,y,...rest){
   const m=c.getTransform()
   if(side!==null||opening||gaze!==null){
    const eye=side??gaze,ix=eye?r.ir:r.il,iy=r.ey[eye],tilt=Math.atan2(r.ey[1]-r.ey[0],r.ir-r.il)
    const [u,v]=opening?pt(mat,r.lx,r.ly+.61*p.jaw):pt(mat,ix,iy)
    let a,b,z=0
    if(opening){
     [a,b]=pt(m,x+27,y+21);stats.mouths++
     const xs=.76+.24*p.jaw,ys=.16+.84*p.jaw
     z=Math.max(Math.abs(m.a-mat.a*xs),Math.abs(m.b-mat.b*xs),Math.abs(m.c-mat.c*ys),Math.abs(m.d-mat.d*ys))
    }else if(side!==null){
     [a,b]=pt(m,x+30,y+34);stats.lids++
     const co=Math.cos(tilt),si=Math.sin(tilt),d=side?1:-1
     z=Math.max(Math.abs(m.a-d*(mat.a*co+mat.c*si)),Math.abs(m.b-d*(mat.b*co+mat.d*si)),Math.abs(m.c-(mat.c*co-mat.a*si)),Math.abs(m.d-(mat.d*co-mat.b*si)))
     stats.maxLidEdgeAlpha=Math.max(stats.maxLidEdgeAlpha,alphaEdge(im))
    }else{
     [a,b]=pt(m,x+24,y+22);stats.gaze++
     z=Math.max(...['a','b','c','d'].map(n=>Math.abs(m[n]-mat[n])))
     stats.maxGazeEdgeAlpha=Math.max(stats.maxGazeEdgeAlpha,alphaEdge(im))
    }
    const drift=Math.hypot(u-a,v-b);stats.drift=Math.max(stats.drift,drift);stats.rotationScaleError=Math.max(stats.rotationScaleError,z)
    if(!(drift<.01&&z<.0001))errors.push({id,current,drift,z})
   }
   return original.call(c,im,x,y,...rest)
  }
  const m=Motion.create(0),op=opts(id)
  for(let n=0;n<60;n++)m.update(1/120,n/120,0,op,[])
  const scale=1183/r.bottom,anchorX=522+(r.lx-(r.fx+r.x)/2)*scale,anchorY=1201+(r.ly-34-r.bottom)*scale
  for(const [i,[s,angle,yaw,roll,flip]]of cameras.entries())for(const [j,[label,extra]]of poses.entries()){
   current=label
   p={...m.p,gx:yaw,gy:roll,yaw,roll,jaw:0,left:1,right:1,...extra}
   c.clearRect(0,0,640,432);c.save();c.translate(320,216);c.rotate(angle);c.scale((flip?-s:s)/scale,s/scale);c.translate(-anchorX,-anchorY)
   Festival.draw(c,r,p);c.restore();stats.frames++
   const [u,v]=pt(mat,r.lx,r.ly-34)
   if(!i&&index<2&&[0,6,7,4,3].includes(j))crop(pair,c,u,v,441,228,510*index,264*[0,6,7,4,3].indexOf(j),510,264)
   if(!i&&[7].includes(j))crop(cast,c,u,v,441,315,index%5*214,Math.floor(index/5)*153,214,153)
   if(i===1&&j===4||i===2&&j===5&&index%2)crop(wink,c,u,v,286,204,index%5*214,Math.floor(index/5)*153,214,153)
   if((i===1||i===2)&&index<3&&[0,1,2,3,4,7].includes(j))crop(sweep,c,u,v,270,177,[0,1,2,3,4,7].indexOf(j)*212,(index*2+i-1)*139,212,139)
  }
  stats.actors++
 }
 if(stats.maxGazeEdgeAlpha>0||stats.maxLidEdgeAlpha>0||stats.maxMouthSpecks||!stats.lids||!stats.mouths||!stats.gaze)errors.push('Unexpected edge coverage or missing layer')
 save('eye-check-pair',pair);save('eye-check-laugh',cast);save('eye-check-wink',wink);save('eye-check-motion',sweep)
 console.log(stats,errors.slice(0,6));fs.writeFileSync('qa/eye-check.json',JSON.stringify({stats,errors},null,2))
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})

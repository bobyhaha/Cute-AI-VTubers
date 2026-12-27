;(() => {
  'use strict';
  // All coordinates below are mirrored. The guide is also the calibration region.
  const W=144, H=108, X=W/2, Y=H/2;
  const {min,max,abs,round,sqrt,hypot,sin,cos,exp,atan2}=Math;
  const clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v));
  const neutral=()=>({x:0,y:0,tilt:0,confidence:0,blink:0});
  const identity=()=>({x:0,y:0,a:1,b:0});
  let active=null, state='off';

  // Reuse each template's relative sampling pattern across all candidate locations.
  function patch(frame,x,y,rx,ry,step,oval=false) {
    const rel=[],values=[];
    let sum=0;
    for(let j=-ry;j<=ry;j+=step)for(let i=-rx;i<=rx;i+=step){
      if(oval && (i/rx)**2+(j/ry)**2>1)continue;
      const v=frame[(Y+y+j)*W+X+x+i];rel.push(i,j);values.push(v);sum+=v;
    }
    const mean=sum/values.length;
    let power=0;
    for(let i=0;i<values.length;i++){
      const q=values[i]-mean;values[i]=q;power+=q*q;
    }
    const sd=sqrt(power/values.length);
    if(sd<3)return null;
    const gain=1/sqrt(power);
    return {x,y,rel,sd,weights:Float32Array.from(values,v=>v*gain),offsets:new Int32Array(values.length)};
  }
  function samplePose(p,a,b) {
    let left=0,right=0,top=0,bottom=0;
    const {rel:r,offsets}=p;
    for(let i=0;i<offsets.length;i++){
      const x=r[2*i],y=r[2*i+1],dx=round(a*x-b*y),dy=round(b*x+a*y);
      left=min(left,dx);top=min(top,dy);right=max(right,dx);bottom=max(bottom,dy);
      offsets[i]=dy*W+dx;
    }
    p.x0=-left;p.x1=W-1-right;p.y0=-top;p.y1=H-1-bottom;
  }
  // Normalized cross-correlation ignores global brightness and gain.
  function correlation(p,frame,x,y) {
    const {weights:w,offsets}=p,base=y*W+x;
    let sum=0,power=0,dot=0;
    for(let i=0;i<offsets.length;i++){
      const v=frame[base+offsets[i]];dot+=w[i]*v;sum+=v;power+=v*v;
    }
    const energy=power-sum*sum/w.length;
    return energy<6*w.length ? 0 : dot/sqrt(energy);
  }
  function seek(p,frame,x,y,rx,ry,stride,penalty) {
    let best=-1,px=x,py=y,r=0;
    const left=max(p.x0+1,x-rx),right=min(p.x1-1,x+rx);
    const top=max(p.y0+1,y-ry),bottom=min(p.y1-1,y+ry);
    for(let j=top;j<=bottom;j+=stride)for(let i=left;i<=right;i+=stride){
      const v=correlation(p,frame,i,j);
      const score=v-penalty*((i-x)**2+(j-y)**2);
      if(score>best){best=score;px=i;py=j;r=v}
    }
    return {x:px,y:py,r};
  }
  function captureTemplate(frame) {
    const face=patch(frame,0,0,18,21,3,true);
    if(!face||face.sd<5)return null;
    const points=[[-12,-9],[12,-9],[0,-12],[-8,3],[8,3],[-9,14],[9,14],[0,20],[0,0],
      [-11,-19],[11,-19]].map(([x,y])=>patch(frame,x,y,6,6,2)).filter(Boolean);
    if(points.length<5)return null;
    return {face,points,eyes:eyeBaseline(frame)};
  }
  // Compare a pair of eye zones and a stable brow + nose region in the
  // original pose. Use each patch's own contrast and align to subpixels.
  function eyeRegion(frame,p,side,ref){
    const row=side?new Float32Array(12):null,values=ref?null:[],x0=side?side*11-6:-18;
    let n=0,sum=0,ss=0,cross=0,gx=0,gy=0;
    for(let j=side?-11:-16;j<(side?-5:6);j++){
      let prev=0;
      for(let i=x0;i<x0+(side?12:36);i++){
        if(!side&&j>=-12&&Math.abs(i+.5)>4)continue;
        const x=X-.5+p.x+p.a*(i+.5)-p.b*(j+.5), y=Y-.5+p.y+p.b*(i+.5)+p.a*(j+.5);
        if(x<0||x>=W-1||y<0||y>=H-1)return null;
        const ix=x|0,iy=y|0,dx=x-ix,dy=y-iy,k=iy*W+ix;
        const v=(frame[k]*(1-dx)+frame[k+1]*dx)*(1-dy)+(frame[k+W]*(1-dx)+frame[k+W+1]*dx)*dy;
        if(side){
          if(i!==x0)gx+=abs(v-prev);
          if(j!==-11)gy+=abs(v-row[i-x0]);
          row[i-x0]=prev=v;
        }
        if(ref)cross+=ref.values[n]*v;
        else values.push(v);
        sum+=v;ss+=v*v;n++;
      }
    }
    const avg=sum/n,sd=sqrt(max(0,ss/n-avg*avg));
    if(sd<4)return null;
    const corr=ref?(cross/n-avg*ref.avg)/(ref.sd*sd):1;
    return {values,avg,sd,corr,edges:gx/max(gy,1)};
  }
  function eyeBaseline(frame){
    const z=[0,-1,1].map(side=>eyeRegion(frame,identity(),side));
    return z.some((a,i)=>!a||a.sd<8||(i&&a.edges<.27))?null:z;
  }
  function resetEyes(s) {
    s.eyes={open:0,closed:0,lastOpen:0,strong:false};
  }
  function blinkSample(s,p) {
    const z=s.template.eyes,e=s.eyes;
    if(!z||p.confidence<.5)return resetEyes(s);
    const base=eyeRegion(s.frame,p,0,z[0]),l=eyeRegion(s.frame,p,-1,z[1]),r=eyeRegion(s.frame,p,1,z[2]);
    if(!base||!l||!r||base.corr<.77)return resetEyes(s);
    const corr=max(l.corr,r.corr);
    // Closing both eyes suppresses vertical contours (pupils) compared with
    // horizontal lid edges. Gaze shifts usually preserve these contours.
    const edge=max(l.edges/z[1].edges,r.edges/z[2].edges);
    if(min(l.corr,r.corr)>.74&&edge>.56) {
      // Require the eyes to reopen in time. A long obstruction cannot keep
      // the avatar's eyes shut or repeatedly trigger synthetic blinks.
      if(e.open>=2&&(e.strong||e.closed>=2)&&s.clock-e.lastOpen<=.32&&s.age>.32){
        s.age=0;e.open=0;
      }
      e.lastOpen=s.clock;e.closed=0;e.strong=false;e.open++;return;
    }
    if(e.open<2||s.clock-e.lastOpen>.32)return resetEyes(s);
    if(corr<.67&&base.corr-corr>.20&&edge<.72){
      e.closed++;
      if(corr<.48&&edge<.55&&base.corr>.85)e.strong=true;
    }
  }
  function coarse(t,frame,last,lost) {
    const p=t.face;
    samplePose(p,last.a,last.b);
    let first=seek(p,frame,X+round(last.x),Y+round(last.y),12,12,3,.00038);
    let best={x:first.x-X,y:first.y-Y,a:last.a,b:last.b,r:first.r};
    if(lost>2||best.r<.43){
      // Reacquire without accumulating integration drift or changing the held reference.
      // On prolonged loss, alternate near and far scales at a bounded per-frame cost.
      const scale=lost>2?[1,.76,1.26][lost%3]:1;
      for(const angle of [0,-.34,.34]){
        const a=scale*cos(angle),b=scale*sin(angle);
        samplePose(p,a,b);
        const trial=seek(p,frame,X,Y,39,27,3,0);
        if(trial.r>best.r+.02)best={x:trial.x-X,y:trial.y-Y,a,b,r:trial.r};
      }
    }
    return best;
  }
  function parabola(l,c,r) {
    const curvature=2*c-l-r;
    return curvature>.002 ? clamp((r-l)*.5/curvature,-.5,.5) : 0;
  }
  function landmarks(t,frame,predicted) {
    const {x,y,a,b}=predicted,out=[];
    for(const p of t.points){
      samplePose(p,a,b);
      const cx=X+round(x+a*p.x-b*p.y),cy=Y+round(y+b*p.x+a*p.y);
      const q=seek(p,frame,cx,cy,6,6,1,.0034);
      if(q.r<.47)continue;
      const shiftX=parabola(correlation(p,frame,q.x-1,q.y),q.r,correlation(p,frame,q.x+1,q.y));
      const shiftY=parabola(correlation(p,frame,q.x,q.y-1),q.r,correlation(p,frame,q.x,q.y+1));
      const w=clamp((q.r-.4)/.54)**2 * clamp(p.sd/14,.35,1);
      out.push({u:p.x,v:p.y,x:q.x-X+shiftX,y:q.y-Y+shiftY,w});
    }
    return out;
  }
  function agreement(p,q){
    const dx=p.x+p.a*q.u-p.b*q.v-q.x,dy=p.y+p.b*q.u+p.a*q.v-q.y;
    return q.w*clamp(1-(dx*dx+dy*dy)/12)**2;
  }
  function plausible(p) {
    const z=hypot(p.a,p.b);
    return z>.65&&z<1.42&&p.a>.57&&abs(atan2(p.b,p.a))<.68&&abs(p.x)<42&&abs(p.y)<31;
  }
  function fit(points,predicted) {
    // Find a consensus before fitting translation, roll and relative scale.
    // This limits how much a blink or an opening mouth can move the puppet.
    if(points.length<5)return null;
    let best=predicted,sum=-1;
    for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
      const p=points[i],q=points[j],u=q.u-p.u,v=q.v-p.v,x=q.x-p.x,y=q.y-p.y,d=u*u+v*v;
      if(d<144)continue;
      const a=(x*u+y*v)/d,b=(y*u-x*v)/d;
      const m={a,b,x:p.x-a*p.u+b*p.v,y:p.y-b*p.u-a*p.v};
      if(!plausible(m))continue;
      let score=0;for(const k of points)score+=agreement(m,k);
      if(score>sum){sum=score;best=m}
    }
    if(sum<1.23)return null;
    for(let pass=0;pass<2;pass++){
      let sw=0,su=0,sv=0,sx=0,sy=0,sq=0,sa=0,sb=0,n=0;
      for(const p of points){
        const w=agreement(best,p);if(w<.025)continue;
        n++;sw+=w;su+=w*p.u;sv+=w*p.v;sx+=w*p.x;sy+=w*p.y;
        sq+=w*(p.u*p.u+p.v*p.v);sa+=w*(p.x*p.u+p.y*p.v);sb+=w*(p.y*p.u-p.x*p.v);
      }
      if(n<5||sw<1.23)return null;
      const d=sq-(su*su+sv*sv)/sw;
      if(d<sw*68)return null;
      const a=(sa-(sx*su+sy*sv)/sw)/d,b=(sb-(sy*su-sx*sv)/sw)/d;
      best={a,b,x:(sx-a*su+b*sv)/sw,y:(sy-b*su-a*sv)/sw,weight:sw};
      if(!plausible(best))return null;
    }
    return best;
  }
  function estimate(s) {
    const f=s.frame,t=s.template;
    const rough=coarse(t,f,s.pose,s.lost);
    if(rough.r<.16)return null;
    const p=fit(landmarks(t,f,rough),rough);
    if(!p)return null;
    samplePose(t.face,p.a,p.b);
    const x=X+round(p.x),y=Y+round(p.y);
    if(x<t.face.x0||x>t.face.x1||y<t.face.y0||y>t.face.y1)return null;
    const r=correlation(t.face,f,x,y);
    if(r<.29)return null;
    p.confidence=clamp((p.weight-.75)/(t.points.length*.46)) * clamp((r-.24)/.48);
    return p.confidence>.14 ? p : null;
  }

  function stopTracks(stream) {
    for(const t of stream?.getTracks()||[])try{t.stop()}catch{}
  }
  function release(s,result) {
    if(active!==s)return;
    state=result;active=null;
    s.track?.removeEventListener('ended',s.ended);
    s.stream?.removeEventListener('inactive',s.ended);
    stopTracks(s.stream);
    if(s.video){s.video.pause();s.video.srcObject=null}
    s.frame?.fill(0);
    if(s.canvas)s.canvas.width=1;
    s.template=s.video=s.stream=s.track=s.ctx=s.canvas=null;
  }
  function stop(){if(active)release(active,'off');state='off'}
  function failure(e){
    if(['NotAllowedError','PermissionDeniedError','SecurityError'].includes(e?.name))return 'denied';
    if(['NotFoundError','DevicesNotFoundError','OverconstrainedError'].includes(e?.name))return 'missing';
    return e?.name==='NotSupportedError'?'unavailable':'error';
  }
  async function open(s,devices) {
    try{
      const stream=await devices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},
        width:{ideal:384},height:{ideal:288},frameRate:{ideal:24}}});
      if(active!==s){stopTracks(stream);return false}
      s.stream=stream;s.track=stream.getVideoTracks()[0];s.ended=()=>release(s,'missing');
      if(!s.track||s.track.readyState==='ended'||stream.active===false){s.ended();return false}
      s.track.addEventListener('ended',s.ended);
      stream.addEventListener('inactive',s.ended);
      const video=s.video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.autoplay=true;video.srcObject=stream;
      await video.play();
      if(active!==s)return false;
      const canvas=s.canvas=document.createElement('canvas');
      canvas.width=W;canvas.height=H;
      s.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
      s.ctx.imageSmoothingQuality='medium';
      s.frame=new Float32Array(W*H);
      state='on';calibrate();s.wait=.43;
      return true;
    }catch(e){release(s,failure(e));return false}
  }
  async function start(){
    if(active)return active.pending;
    const devices=window.navigator?.mediaDevices;
    if(!devices?.getUserMedia||window.isSecureContext===false){state='unavailable';return false}
    state='starting';
    const s=active={};
    s.pending=open(s,devices);return s.pending;
  }
  function calibrate(){
    if(state!=='on')return;
    Object.assign(active,{template:null,pose:identity(),value:neutral(),target:neutral(),lost:0,
      elapsed:1,wait:0,last:-1,stale:0,clock:0,age:1});
    resetEyes(active);
  }
  function mirror(ctx,video,x,y,w,h){
    const sw=video.videoWidth,sh=video.videoHeight,z=min(sw/W,sh/H);
    ctx.save();ctx.translate(x+w,y);ctx.scale(-1,1);
    try{ctx.drawImage(video,(sw-W*z)/2,(sh-H*z)/2,W*z,H*z,0,0,w,h)}
    finally{ctx.restore()}
  }
  function process(s) {
    const c=s.ctx;
    mirror(c,s.video,0,0,W,H);
    const buf=c.getImageData(0,0,W,H).data;
    for(let i=0,j=0;i<s.frame.length;i++,j+=4)
      s.frame[i]=(buf[j]*.25+buf[j+1]*.625+buf[j+2]*.125);
    if(!s.template){s.template=captureTemplate(s.frame);if(!s.template)return}
    const p=estimate(s);
    if(!p){s.lost++;s.target=neutral();resetEyes(s);return}
    blinkSample(s,p);s.pose=p;s.lost=0;
    const axis=(v,width)=>clamp(Math.sign(v)*max(0,abs(v)-.006)/width,-1,1);
    s.target={x:axis(p.x/W,.17),y:axis(p.y/H,.16),tilt:axis(atan2(p.b,p.a),.38397),confidence:p.confidence};
  }
  function tick(dt) {
    if(state!=='on')return neutral();
    const s=active,v=s.video;
    dt=Number.isFinite(dt)?clamp(dt,0,.15):1/60;
    if(s.track.readyState==='ended'||s.stream.active===false){s.ended();return neutral()}
    s.wait-=dt;s.elapsed+=dt;s.stale+=dt;s.clock+=dt;s.age+=dt;
    if(s.wait<=0&&s.elapsed>=.049&&v.readyState>=2&&v.videoWidth>0&&v.videoHeight>0&&!s.track.muted&&
       (v.currentTime!==s.last||!Number.isFinite(v.currentTime))){
      s.last=v.currentTime;s.elapsed=0;s.stale=0;
      try{process(s)}catch{release(s,'error');return neutral()}
    }
    if(s.stale>.38||s.track.muted){s.target=neutral();resetEyes(s)}
    const alpha=1-exp(-dt/(s.target.confidence?.069:.12));
    for(const k of ['x','y','tilt'])s.value[k]+=(s.target[k]-s.value[k])*alpha;
    s.value.confidence=s.target.confidence;
    if(s.target.confidence<.5)s.age=1;
    s.value.blink=clamp(min(.5+s.age/.045,(.145-s.age)/.081));
    return {...s.value};
  }
  function preview(c,x,y,w,h) {
    if(state!=='on'||active.track.muted)return;
    const v=active.video;
    if(v.readyState<2||!v.videoWidth||!v.videoHeight)return;
    const z=min(w/W,h/H),u=x+(w-z*W)/2,b=y+(h-z*H)/2;
    c.save();
    try{
      mirror(c,v,u,b,z*W,z*H);
      c.translate(u+X*z,b+Y*z);c.scale(z,z);
      c.beginPath();c.ellipse(0,0,24,32,0,0,Math.PI*2);
      c.strokeStyle='#111936a0';c.lineWidth=2.1;c.stroke();
      c.strokeStyle='#ffffff';c.lineWidth=.85;c.stroke();
      for(const side of [-1,1]){
        c.beginPath();c.arc(side*11,-8,1.8,0,Math.PI*2);
        c.fillStyle='#62ffe2';c.fill();c.strokeStyle='#123548';c.lineWidth=.6;c.stroke();
      }
    }finally{c.restore()}
  }
  window.addEventListener('pagehide',stop);
  window.Head={start,stop,status:()=>state,calibrate,tick,preview};
})();

// The ring drives closed meridional orbits of psi = u(1-u-w²).
// Each vertex has a permanent address. The clock can be sampled directly
// at any refresh rate, including between two consecutive display frames.
// Project the seven independent harmonics once, then share the result
// across the twelve sectors. This is the charge/flux subset of the
// optical engine. Keep its binary64 summation order and binary32 port.
export class RingModesSolver {
  basis=new Float64Array(12*7);
  modes=new Float64Array(7);
  constructor(){
    for(let cell=0;cell<12;cell++)for(let k=0;k<7;k++)
      this.basis[cell*7+k]=Math.cos(2*Math.PI*(cell-10)*k/12);
  }
  flux(t,q,f){
    for(let k=0;k<7;k++){
      const h=2*k+1, r=(h*(t-3300))%22500;
      this.modes[k]=(1/(h*h))*Math.sin(2*Math.PI*(r<0?r+22500:r)/22500);
    }
    for(let cell=0;cell<12;cell++){
      let sum=0;
      for(let k=0;k<7;k++)sum+=this.basis[cell*7+k]*this.modes[k];
      q[cell]=sum/1.198046575961994;
    }
    for(let cell=0;cell<12;cell++)f[cell]=2.488033871712585*(q[cell]-q[(cell+1)%12]);
  }
}

// Independent camera and pulse overlays. Every time query is a direct
// evaluation from the same origin, including after a closed aperture.
// The address is a gesture, never a display frame. The inverse is XOR.
export class OpticalVisit {
  state=new Float64Array([0,.43,0,0,-99000]);
  words=new Uint32Array(this.state.buffer);
  changes=[];
  commit(values){
    const next=new Uint32Array(new Float64Array(values).buffer);
    const patch=[];
    for(let i=0;i<next.length;i++)if(next[i]!==this.words[i])patch.push(i,next[i]^this.words[i]);
    if(patch.length){this.apply(patch);this.changes.push(patch);}
  }
  apply(patch){
    for(let i=0;i<patch.length;i+=2)this.words[patch[i]]^=patch[i+1];
  }
  rewind(){if(this.changes.length)this.apply(this.changes.pop());}
  pulse(x,y,ms){this.commit([this.state[0],this.state[1],x,y,ms]);}
  turn(x,y){this.commit([x,Math.max(-1.6,Math.min(1.6,y))]);}
  observe(ms,out){
    out[0]=this.state[2];out[1]=this.state[3];out[2]=Math.max(0,(ms-this.state[4])*.001);
  }
}

const positions = `#version 300 es
precision highp float;
uniform vec2 screen;
uniform vec4 view;
uniform vec3 pulse;
uniform float q[12], flux[12];
out vec3 light;
const float TAU=6.28318530718;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float idNoise(uint v){
 v ^= v>>16;v*=0x7feb352du;v^=v>>15;v*=0x846ca68bu;v^=v>>16;
 return float(v>>8)/16777216.;
}
void main(){
 uint id=uint(gl_VertexID),line=id>>10;
 int cell=int(line%12u),sub=int(line/12u);
 float longitude=(float(cell)+.5)/12.;
 float hair=idNoise(line*401u);
 float r=idNoise(line+107u);
 float arc=TAU*(float(id&1023u)+.55*idNoise(id))/1024.;
 float gate=q[cell],stream=flux[cell];
 float time=view.z;
 float phase=arc+time*(.34+.12*r)+gate*.75;
 // Parametrize a true constant-psi section as an ellipse in (u,sqrt(u)w).
 float ecc=.08+.905*pow(r,1.32);
 float u=.5+.5*ecc*cos(phase);
 float radius=sqrt(u);
 float z=.5*ecc*sin(phase)/max(.0001,radius);
 float az=TAU*(longitude+(hair-.5)*.046)+.74*sin(phase+ecc*.82)
          +.92*ecc+.32*gate+.16*stream+time*.052;
 float bundle=sin(phase*2.+longitude*TAU+ecc);
 az+=.14*bundle+.025*float(sub%4);
 vec3 xyz=vec3(radius*cos(az),radius*sin(az),z*.64);
 xyz.xy=turn(view.x)*xyz.xy;
 xyz.yz=turn(view.y)*xyz.yz;
 xyz.xy=turn(-.23)*xyz.xy;
 // A touch is in projected radii. Measure the undeformed point in
 // that same camera, including perspective, before displacing it.
 float impulse=0.;
 if(pulse.z>=0.){
   float dist=length(xyz.xy*(3.77/(3.85-xyz.z))-pulse.xy);
   float delta=dist-1.6*pulse.z;
   impulse=exp(-3.5*pulse.z-25.*delta*delta);
   xyz.z+=.145*impulse*cos(19.*dist-15.*pulse.z);
 }
 float depth=3.85-xyz.z;
 vec2 sz=vec2(min(.91*screen.x,.60*screen.y));
 vec2 uv=xyz.xy*sz/screen*3.77/depth;
 gl_Position=vec4(uv+vec2(0,.172),0,1);
 float near=clamp(.49+xyz.z*.59,0.,1.);
 float fleck=idNoise(id+71u);
 float marker=pow(max(0.,cos(arc*3.+r*TAU-.32*time)),26.);
 gl_PointSize=max(1.,view.w*(1.08+.86*near+1.75*pow(fleck,31.)));
 float copper=smoothstep(.48,.89,.31+.36*sqrt(1.-ecc)+.325*sin(phase+gate+.62)+stream*.4);
 vec3 blue=mix(vec3(.016,.079,.32),vec3(.089,.74,1.),.55+.43*bundle);
 vec3 gold=mix(vec3(.86,.175,.035),vec3(1.,.73,.32),.6+stream);
 float hot=.062+.89*pow(hair,6.)+.38*marker+.92*impulse;
 float density=clamp(sz.x*sz.x/(485000.*view.w*view.w),.25,3.5);
 light=mix(blue,gold,copper)*hot*(.084+.916*near*near)*(.3+.7*fleck)*density;
 light+=vec3(.39,.69,.95)*pow(fleck,72.)*(.084+.16*marker)*near;
}`;
const radiance=`#version 300 es
precision highp float;
in vec3 light;
out vec4 pixel;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float k=max(0.,1.-dot(d,d));
 pixel=vec4(light*k*2.02,0.);
}`;
function launch(){
 const index=document.getElementById('aq-index');
 index?.addEventListener('click',e=>{
   if(e.target.closest('a') && index.matches(':popover-open'))index.hidePopover();
 });
 const canvas=document.getElementById('aq-hero-canvas'),label=document.getElementById('aq-reading');
 const solver=new RingModesSolver(),charges=new Float32Array(12),fluxes=new Float32Array(12);
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,antialias:false});
 const count=12*64*1024;
 const visit=new OpticalVisit(),pulse=new Float32Array(3);
 let pointer=null,visible=true,frame=0,program,loc,parallel;
 let dirty=true, wave=false, suspended=false;
 const covered=()=>suspended||!visible||document.hidden||!!index?.matches(':popover-open');
 label.textContent=gl?'12 modes   ·   '+count.toLocaleString('en-US')+' points':'12 modes';
 function sizePage(){
   const page=canvas.parentElement,w=document.documentElement.clientWidth;
   const panel=Math.abs(w-screen.width)<=1?screen.height:Math.abs(w-screen.height)<=1?screen.width:0;
   const full=matchMedia('(pointer: coarse)').matches && panel && innerHeight>=panel*.6 &&
     innerHeight<=panel+1 && (window.visualViewport?.scale??1)===1;
   page.style.setProperty('--panel', full?panel+'px':'0px');
 }
 sizePage();
 addEventListener('resize',sizePage,{passive:true});
 window.visualViewport?.addEventListener('resize',sizePage,{passive:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function init(){
   if(!gl)return;
   loc=null;
   parallel=gl.getExtension('KHR_parallel_shader_compile');
   program=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,positions],[gl.FRAGMENT_SHADER,radiance]]){
     const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
     gl.attachShader(program,sh);gl.deleteShader(sh);
   }
   gl.linkProgram(program);
   gl.flush();
 }
 function linked(){
   if(loc)return true;
   // Keep links and native scrolling responsive while the GPU prepares
   // the first projection. The completion check never waits for a link.
   if(parallel&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR))return false;
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   loc=Object.fromEntries(['screen','view','q','flux','pulse'].map(key=>[key,gl.getUniformLocation(program,key)]));
   return true;
 }
 const cpu=gl?null:canvas.getContext('2d');
 function draw(stamp){
   frame=0;
   if(covered()||(!dirty&&!wave&&!pointer?.turning))return;
   if(gl){
     if(gl.isContextLost())return;
     if(!linked()){schedule();return;}
   }
   dirty=false;
   const dpr=devicePixelRatio||1,w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const time=reduced.matches?0:stamp*.001;
   const [yaw,pitch]=visit.state;
   visit.observe(stamp,pulse);
   // The undeformed ring fits in the unit sphere. Once the crest has
   // passed its farthest projected edge by a radius, its Gaussian tail
   // is below exp(-25), even before temporal attenuation.
   if(wave && 1.6*pulse[2] > Math.hypot(pulse[0],pulse[1])+3.77/(3.85-1)+1)wave=false;
   if(!wave)pulse[2]=-1;
   solver.flux(time*750,charges,fluxes);
   if(gl){
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform2f(loc.screen,w,h);
     gl.uniform4f(loc.view,yaw+time*.025,pitch+.12*Math.sin(.19*time),time,dpr);
     gl.uniform3fv(loc.pulse,pulse);gl.uniform1fv(loc.q,charges);gl.uniform1fv(loc.flux,fluxes);
     gl.drawArrays(gl.POINTS,0,count);
   }else if(cpu){
     cpu.clearRect(0,0,w,h);cpu.save();cpu.translate(w/2,h*.414);
     cpu.scale(Math.min(w*.42,h*.26),Math.min(w*.42,h*.26));
     cpu.lineWidth=.0015;
     for(let i=0;i<144;i++){
       const j=i%12,rad=.22+.78*(i+1)/144;
       cpu.strokeStyle=i%4?'rgba(92,204,244,.32)':'rgba(255,175,100,.62)';
       cpu.beginPath();cpu.ellipse(0,0,rad,rad*(.73+.2*charges[j]),i*.036+yaw+time*.1+pitch,0,Math.PI*2);cpu.stroke();
     }
     cpu.restore();
   }
   if(!reduced.matches && (wave||pointer?.turning))schedule();
 }
 // Keep the last full-resolution projection in the canvas at rest.
 // Read the orbit at the requested time on wake. No missed frames accrue.
 function schedule(){if(!frame&&!covered())frame=requestAnimationFrame(draw);}
 function wake(){dirty=true;schedule();}
 function settle(){
   if(frame)cancelAnimationFrame(frame);
   frame=0;pointer=null;wave=false;
 }
 function exposure(){
   if(covered())settle();
   else wake();
 }
 function send(x,y){
   const rect=canvas.getBoundingClientRect(),r=Math.min(.455*rect.width,.30*rect.height);
   if(!r)return;
   visit.pulse((x-rect.left-.5*rect.width)/r,(.414*rect.height-y+rect.top)/r,performance.now());
   wave=true;
   wake();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(pointer || e.button!==0 || !e.isPrimary)return;
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:visit.state[0],pitch:visit.state[1],
     touch:e.pointerType==='touch',turning:false,drag:false};
   if(!pointer.touch)canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer?.id)return;
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
   if(!pointer.turning){
     if(Math.hypot(dx,dy)<(pointer.touch?7:2))return;
     // Leave vertical travel and pinch zoom to the page. Neither is a pulse.
     if(pointer.touch && Math.abs(dy)>=Math.abs(dx)){pointer=null;return;}
     pointer.turning=true;
     if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId);
   }
   // Compose from the initial grip, independent of event coalescing.
   if(pointer.drag)visit.rewind();
   const depth=visit.changes.length;
   visit.turn(pointer.yaw+dx*.009,pointer.pitch+dy*.009);
   pointer.drag=visit.changes.length>depth;
   wake();
 });
 canvas.addEventListener('pointerup',e=>{
   if(e.pointerId!==pointer?.id)return;
   const tap=!pointer.turning;
   pointer=null;
   if(tap)send(e.clientX,e.clientY);
 });
 function cancel(e){if(e.pointerId===pointer?.id)pointer=null;}
 canvas.addEventListener('pointercancel',cancel);
 canvas.addEventListener('lostpointercapture',cancel);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();settle();});
 canvas.addEventListener('webglcontextrestored',()=>{init();wake();});
 index?.addEventListener('beforetoggle',e=>{if(e.newState==='open')settle();});
 index?.addEventListener('toggle',exposure);
 document.addEventListener('visibilitychange',exposure);
 addEventListener('pagehide',()=>{suspended=true;settle();});
 addEventListener('pageshow',e=>{if(e.persisted){suspended=false;exposure();}});
 addEventListener('scroll',()=>{if(wave||pointer)settle();},{passive:true});
 reduced.addEventListener('change',()=>{settle();wake();});
 new IntersectionObserver(([entry])=>{
   const next=entry.isIntersecting&&entry.intersectionRatio>0;
   if(next!==visible){visible=next;exposure();}
 }).observe(canvas);
 new ResizeObserver(()=>{
   const dpr=devicePixelRatio||1;
   if(canvas.width!==Math.round(canvas.clientWidth*dpr)||canvas.height!==Math.round(canvas.clientHeight*dpr))wake();
 }).observe(canvas);
 init();draw(performance.now());
}
if(typeof document!=="undefined")launch();

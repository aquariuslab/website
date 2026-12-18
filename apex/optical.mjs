import {radiance as paint} from './radiance.mjs';
import {Site,OpticalVisit} from './space.mjs';
import {enterSite} from './stage.mjs';
import {openPaper} from './reading.js';
export {Site,OpticalVisit};
// The ring drives closed meridional orbits of psi = u(1-u-w²).
// Each vertex has a permanent address. The clock can be sampled directly
// at any refresh rate, including between two consecutive display frames.
// Project the seven independent harmonics once, then share the result
// across the twelve sectors. This is the charge/flux subset of the
// optical engine. Keep its binary64 summation order and binary32 port.
export class RingModesSolver {
  constructor(site){
    this.basis=site?site.take(Float64Array,12*7):new Float64Array(12*7);
    this.modes=site?site.take(Float64Array,7):new Float64Array(7);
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
// One projection is the complete optical output of the page state.
// Its 33 binary32 words are reused for all points, times and input paths.
export class Projection {
  constructor(site=new Site()){
    const p=this.port=site.take(Float32Array,33);
    this.screen=p.subarray(0,2);
    this.view=p.subarray(2,6);
    this.pulse=p.subarray(6,9);
    this.charges=p.subarray(9,21);
    this.fluxes=p.subarray(21,33);
    this.solver=new RingModesSolver(site);
    this.visit=new OpticalVisit(site);
  }
  at(stamp,w,h,dpr,wave,reduced){
    const {visit,screen,view,pulse}=this;
    visit.observe(stamp,pulse);
    const t=reduced?0:stamp*.001;
    if(wave && 1.6*pulse[2] > Math.hypot(pulse[0],pulse[1])+3.77/(3.85-1)+1)wave=false;
    if(!wave)pulse[2]=-1;
    this.solver.flux(t*750,this.charges,this.fluxes);
    screen[0]=w;screen[1]=h;
    view[0]=visit.state[0]+t*.025;
    view[1]=visit.state[1]+.12*Math.sin(.19*t);
    view[2]=t;view[3]=dpr;
    return wave;
  }
}
// The clock belongs to this history entry. A fresh document has its own
// performance time origin. Take their difference before adding the local
// high-resolution timestamp. The visit itself keeps its original numbers.
function keepVisit(visit){
  const epoch=performance.timeOrigin, history=window.history;
  if(!history||!Number.isFinite(epoch))return {offset:0,save(){}};
  const key='aqOpticalVisit1';
  let origin=epoch,tail,saved=false;
  const entry=history.state?.[key];
  if(entry && Number.isFinite(entry.origin) && entry.origin>0 && entry.origin<=epoch &&
     visit.reopen(entry.words)){
    origin=entry.origin;
    tail=visit.revision;saved=true;
  }
  function save(){
    const last=visit.revision;
    // With no input, the entry still owns its original clock.
    try{
      const state=history.state;
      // WebKit can have switched to the arriving entry by pagehide.
      if(saved && (state?.[key]?.origin!==origin || last===tail))return;
      if(state!==null && Object.getPrototypeOf(state)!==Object.prototype)return;
      history.replaceState({...state,[key]:{origin,words:visit.pack()}},'');
      tail=last;saved=true;
    }catch(e){console.warn('Visit entry unavailable',e.name);}
  }
  if(!saved)save();
  // Capture before a native link can deactivate the leaving document.
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href]');
    if(link && link.origin===location.origin && link.pathname!==location.pathname)save();
  },true);
  return {offset:epoch-origin,save};
}

function launch(){
 const integrated=globalThis.crossOriginIsolated && typeof SharedArrayBuffer!=='undefined' &&
   document.querySelector?.('.aq-launch a[data-stage]');
 const site=integrated?Site.resident():new Site();
 const exposePaper=openPaper(site);
 const index=document.getElementById('aq-index');
 index?.addEventListener('click',e=>{
   if(e.target.closest('a') && index.matches(':popover-open'))index.hidePopover();
 });
 const canvas=document.getElementById('aq-hero-canvas'),label=document.getElementById('aq-reading');
 const projection=new Projection(site);
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,antialias:false});
 const count=12*64*1024;
 const {visit,pulse,charges,fluxes,view}=projection;
 let pointer=null,visible=true,frame=0,program,loc,parallel;
 const home=keepVisit(visit);
 let dirty=true, wave=visit.state[4]>=0, suspended=false, away=false;
 const covered=()=>away||suspended||!visible||document.hidden||!!index?.matches(':popover-open');
 label.textContent='12 modes   ·   '+count.toLocaleString('en-US')+' points';
 function sizePage(){
   const page=canvas.parentElement,w=document.documentElement.clientWidth;
   const panel=Math.abs(w-screen.width)<=1?screen.height:Math.abs(w-screen.height)<=1?screen.width:0;
   const full=matchMedia('(pointer: coarse)').matches && panel && innerHeight>=panel*.6 &&
     innerHeight<=panel+1 && (window.visualViewport?.scale??1)===1;
   page.style.setProperty('--panel', full?panel+'px':'0px');
   if(!page.isConnected)return;
   let top=0;
   if(full && panel>w && panel>innerHeight && CSS.supports('-webkit-touch-callout','none') &&
      !matchMedia('(display-mode: standalone)').matches){
     const large=parseFloat(getComputedStyle(page).minHeight);
     if(large>0)top=Math.max(0,Math.min(64,panel-large-58));
   }
   page.style.setProperty('--origin', top+'px');
   if(top && !scrollY && !location.hash)scrollTo(0,top);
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
 let image;
 if(cpu)canvas.style.mixBlendMode='plus-lighter';
 function draw(stamp){
   frame=0;
   if(covered()||(!dirty&&!wave))return;
   if(gl){
     if(gl.isContextLost())return;
     if(!linked()){schedule();return;}
   }
   dirty=false;
   const dpr=devicePixelRatio||1,w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   wave=projection.at(stamp+home.offset,w,h,dpr,wave,reduced.matches);
   if(gl){
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform2f(loc.screen,projection.screen[0],projection.screen[1]);
     gl.uniform4f(loc.view,view[0],view[1],view[2],view[3]);
     gl.uniform3fv(loc.pulse,pulse);gl.uniform1fv(loc.q,charges);gl.uniform1fv(loc.flux,fluxes);
     gl.drawArrays(gl.POINTS,0,count);
   }else if(cpu){
     if(!w||!h)return;
     if(!image||image.width!==w||image.height!==h)image=cpu.createImageData(w,h);
     paint(image,projection.port);
     cpu.putImageData(image,0,0);
   }
   // The grip holds the last requested projection. A travelling wave
   // owns its own clock and continues even when the grip is stationary.
   if(!reduced.matches && wave)schedule();
 }
 // Keep the last full-resolution projection in the canvas at rest.
 // Read the orbit at the requested time on wake. No missed frames accrue.
 function schedule(){if(!frame&&!covered())frame=requestAnimationFrame(draw);}
 function wake(){dirty=true;schedule();}
 function settle(){
   if(frame)cancelAnimationFrame(frame);
   // Covering the aperture or losing its context ends the grip.
   // Keep the wave's birth. Its next observation uses absolute age.
   frame=0;pointer=null;
 }
 function exposure(){
   if(covered())settle();
   else wake();
 }
 function send(x,y){
   const rect=canvas.getBoundingClientRect(),r=Math.min(.455*rect.width,.30*rect.height);
   if(!r)return;
   visit.pulse((x-rect.left-.5*rect.width)/r,(.414*rect.height-y+rect.top)/r,performance.now()+home.offset);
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
   const yaw=pointer.yaw+dx*.009,pitch=Math.max(-1.6,Math.min(1.6,pointer.pitch+dy*.009));
   if(Object.is(yaw,visit.state[0])&&Object.is(pitch,visit.state[1]))return;
   if(pointer.drag)visit.rewind();
   const depth=visit.count;
   visit.turn(yaw,pitch);
   pointer.drag=visit.count>depth;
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!away)home.save();exposure();});
 addEventListener('pagehide',()=>{if(!away)home.save();suspended=true;settle();});
 addEventListener('pageshow',e=>{if(e.persisted){suspended=false;exposure();}});
 // Native scrolling owns the gesture. While the canvas remains visible,
 // it must still reach the final clean projection of a prior pulse.
 addEventListener('scroll',()=>{pointer=null;},{passive:true});
 reduced.addEventListener('change',()=>{settle();wake();});
 new IntersectionObserver(([entry])=>{
   const next=entry.isIntersecting&&entry.intersectionRatio>0;
   if(next!==visible){visible=next;exposure();}
 }).observe(canvas);
 new ResizeObserver(()=>{
   const dpr=devicePixelRatio||1;
   if(canvas.width!==Math.round(canvas.clientWidth*dpr)||canvas.height!==Math.round(canvas.clientHeight*dpr))wake();
 }).observe(canvas);
 enterSite(site,active=>{
   away=active;
   if(!active)exposePaper?.();
   if(active)settle();
   else {sizePage();visible=true;wake();}
 });
 init();draw(performance.now());
}
if(typeof document!=="undefined")launch();

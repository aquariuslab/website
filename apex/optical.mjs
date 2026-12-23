import {aperture} from './liquidlight.mjs';
import {loadReading} from './load.mjs';
import {display} from './display.mjs';
import {bindSurface} from './surface.mjs';
import {Site,OpticalVisit,mount} from './space.mjs';
export {Site,OpticalVisit};
const BOOT_URL=__APEX_BOOT_URL__;
const RADIANCE_URL=__APEX_RADIANCE_URL__;
// The ring drives closed meridional orbits of psi = u(1-u-w²).
// Each pixel has a permanent address. The clock can be sampled directly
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
  flux(t,q,f,pulse,angle){
    for(let k=0;k<7;k++){
      const h=2*k+1, r=(h*(t-3300))%22500;
      this.modes[k]=(1/(h*h))*Math.sin(2*Math.PI*(r<0?r+22500:r)/22500);
    }
    for(let cell=0;cell<12;cell++){
      let sum=0;
      for(let k=0;k<7;k++)sum+=this.basis[cell*7+k]*this.modes[k];
      q[cell]=sum/1.198046575961994;
    }
    // Project the contact into the six nonconstant frequencies of the
    // cyclic Laplacian. The two travelling components share a birth time.
    // Omitting the constant mode keeps total charge unchanged. Sampling
    // at an earlier time needs only the existing optical input.
    if(pulse && pulse[2]>=0){
      const age=pulse[2],phase=Math.atan2(pulse[1],pulse[0])+.23-angle;
      const r=Math.min(1,Math.hypot(pulse[0],pulse[1]));
      const gain=(.12+.065*r)*Math.exp(-2.35*age);
      for(let k=1;k<=6;k++)
        this.modes[k]=gain*(k===6?.5:1)*Math.cos(2*Math.sin(Math.PI*k/12)*age*9);
      for(let cell=0;cell<12;cell++){
        const theta=(cell+.5)*Math.PI/6-phase;
        let sum=0;
        for(let k=1;k<=6;k++)sum+=this.modes[k]*Math.cos(k*theta);
        q[cell]+=sum;
      }
    }
    for(let cell=0;cell<12;cell++)f[cell]=2.488033871712585*(q[cell]-q[(cell+1)%12]);
  }
}

// A single triangle owns the aperture. The carrier is packParticle56U32
// with (x,y,trit=1) under the current aperture child. Its fourth word
// supplies a fixed detector response at that address, independent of time.
// In the camera ray basis, psi is quartic. Its stationary points split a
// ray into at most four monotone intervals. Resolve all crossings of each
// of the sixteen shells, with four strands per sector on each shell.
// No prior raster, point list, sort or blend enters the projection.
export const radiance=`
uniform vec2 screen;
uniform vec4 view;
uniform vec3 pulse;
uniform float q[12], flux[12];
uniform uint key;
uniform vec2 origin;
uniform uint stride;
// Dominant vessel in the level-four Hilbert field. Every contribution
// is still integrated, including the weaker lobe and the scattered tail.
const uint cells[12]=uint[12](2630u,2978u,3040u,2489u,2141u,2079u,
                              2016u,1954u,1606u,1055u,1117u,1465u);
float peak=0.;
uint dependency=0u;
const float tau=6.28318530718;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
uint ro(uint x,uint n){return (x>>n)|(x<<(32u-n));}
uint tag(uvec3 m,uint i){
 uint a=m.x^(key+0x9e3779b9u),b=m.y^(i*2654435761u+0x85ebca6bu);
 uint c=m.z^((key^i)*2246822519u+0xc2b2ae35u);
 a+=b;c=ro(c^a,13u);b+=c;a=ro(a^b,7u);
 c+=a;b=ro(b^c,17u);a+=b;c=ro(c^a,11u);
 return (a^b^c)*0x27d4eb2fu;
}
uvec2 maskAt(uint i){return i*uvec2(2654435761u,2246822519u)+uvec2(0x9e3779b9u,0x85ebca6bu);}
uvec4 particle(uvec2 xy,uint i){
 uvec2 v=xy^maskAt(i);
 uint p=(v.x^v.y^0x5a5u)&2047u;
 uvec3 m=uvec3(v.x&8388607u,(v.x>>23u)|((v.y&16383u)<<9u),((v.y>>14u)&1023u)|1024u|(p<<12u));
 return uvec4(m|0x3f000000u,tag(m,i));
}
uvec2 readXY(uvec4 s,uint i){
 uvec3 m=s.xyz&8388607u;
 uvec2 v=uvec2(m.x|(m.y<<23u),(m.y>>9u)|((m.z&1023u)<<14u))^maskAt(i);
 return uvec2(v.x,v.y&16777215u);
}
float noise(uint v){
 v ^= v>>16;v*=0x7feb352du;v^=v>>15;v*=0x846ca68bu;v^=v>>16;
 return float(v>>8)/16777216.;
}
vec3 sampleFlow(vec3 p,float depth,float shock,float grain,float e,int layer){
 float u=dot(p.xy,p.xy);
 float phase=atan(2.*sqrt(u)*p.z,2.*u-1.);
 float r=pow(max(0.,(e-.08)/.905),1./1.32);
 float heading=atan(p.y,p.x)-.74*sin(phase+.82*e)-.92*e-view.z*.052;
 float longitude=heading-.14*sin(phase*2.+heading+e);
 float sector=longitude*(12./tau);

 int left=int(mod(floor(sector-.5),12.)),right=(left+1)%12;
 float m=fract(sector-.5);
 float bend=mix(.32*q[left]+.16*flux[left],.32*q[right]+.16*flux[right],m);
 sector-=bend*(12./tau);
 float lane=floor(sector);
 int cell=int(mod(lane,12.));
 float gate=q[cell],stream=flux[cell];
 uint line=uint(cell+layer*48);
 vec4 hair=vec4(noise(line*401u),noise((line+12u)*401u),noise((line+24u)*401u),noise((line+36u)*401u));
 float bundle=sin(phase*2.+(lane+.5)*(tau/12.)+e);
 vec4 d=heading-(lane+.5)*(tau/12.)-.14*bundle-.32*gate-.16*stream-.046*tau*(hair-.5)-vec4(0.,.025,.05,.075);
 float arc=phase-view.z*(.34+.12*r)-.75*gate;
 float marker=pow(max(0.,cos(arc*3.+r*tau-.32*view.z)),26.);
 float near=clamp(.49+depth*.59,0.,1.);
 float copper=smoothstep(.48,.89,.31+.36*sqrt(1.-e)+.325*sin(phase+gate+.62)+stream*.4);
 vec3 blue=mix(vec3(.016,.079,.32),vec3(.089,.74,1.),.55+.43*bundle);
 vec3 gold=mix(vec3(.86,.175,.035),vec3(1.,.73,.32),clamp(.6+stream,0.,1.));
 // A filament occupies the solid angle of one detector. A second,
 // wider lobe carries light scattered along the same trajectory.
 float width=clamp(4.35/min(.91*screen.x,.60*screen.y),.0014,.011);
 vec4 delta=d/width;
 vec4 radius2=delta*delta;
 vec4 light=1.12*exp(-radius2)+.074*exp(-.066*radius2)+.006/(1.+.003*radius2);
 float glint=.77+.54*pow(.5+.5*cos(arc*196.+tau*hair.x),6.);
 // Follow packets in material coordinates. Moving the lens cannot
 // make a stationary source flicker or send it to a different strand.
 vec4 path=fract((arc-.028*stream)*(4./tau)+hair+.5)-.5;
 vec4 packet=1./(1.+path*path*31000.+radius2*.24);
 float spark=dot(packet,vec4(.82+.56*abs(stream)));
 vec4 source=.079+1.27*pow(hair,vec4(6.))+.66*marker+.56*shock;
 float hot=(.62+.82*grain)*(.087+.913*near*near)*dot(light,source)*glint;
 vec3 tint=mix(blue,gold,copper);
 float axial=pow(clamp(1.-abs(2.*u-1.),0.,1.),5.);
 float glow=.00029*(.12+axial)*(1.+.8*abs(stream)+2.*shock);
 vec3 sourceLight=tint*(hot+glow)+mix(tint,vec3(1.,.958,.91),.55)*spark*(.08+near*near);
 float importance=dot(sourceLight,vec3(.2126,.7152,.0722));
 if(importance>peak){peak=importance;dependency=cells[cell];}
 return sourceLight;
}
float psi(vec3 coeff,float x){return ((coeff.z*x+coeff.y)*x+coeff.x)*(1.-x*x);}
float slope(vec3 u,float x){
 return u.y+x*(2.*(u.z-u.x)-x*(3.*u.y+4.*u.z*x));
}
float extremum(vec3 u,float l,float h){
 float s=l== -1.?1.:slope(u,l);
 for(int n=0;n<10;n++){
  float m=(l+h)*.5;
  if(s*slope(u,m)>0.)l=m;else h=m;
 }
 return (l+h)*.5;
}
vec3 knots(vec3 u){
 float b=3.*u.y,c=12.*u.z,d=b*b+2.*c*(u.z-u.x);
 if(d>0.&&c>1.e-8){
  vec2 ends=(-b+vec2(-1.,1.)*sqrt(d))/c;
  float l=ends.x,h=ends.y;
  if(l> -1.&&h<1.&&slope(u,l)<0.&&slope(u,h)>0.)
    return vec3(extremum(u,-1.,l),extremum(u,l,h),extremum(u,h,1.));
 }
 return vec3(extremum(u,-1.,1.));
}
void observe(){
 uvec2 xy=uvec2(gl_FragCoord.xy);
 uint i=xy.y*stride+xy.x;
 uvec4 s=particle(xy,i);
 float grain=float(s.w>>8u)/16777216.;
 vec2 point=vec2(readXY(s,i))+.5+origin;
 float span=min(.91*screen.x,.6*screen.y);
 vec2 uv=(2.*point-screen*vec2(1.,1.172))/span;
 float wave=0.,shift=0.;
 if(pulse.z>=0.){
   float d=length(uv-pulse.xy),x=d-1.6*pulse.z;
   wave=exp(-3.5*pulse.z-25.*x*x);
   shift=.145*wave*cos(19.*d-15.*pulse.z);
 }
 vec3 o=vec3(0.,0.,3.85-shift),a=vec3(turn(.23)*uv/3.77,-1.);
 mat2 pitch=turn(-view.y);
 o.yz=pitch*o.yz;a.yz=pitch*a.yz;
 mat2 yaw=turn(-view.x);
 o.xy=yaw*o.xy;a.xy=yaw*a.xy;
 o.z/=.64;a.z/=.64;
 float k=1./dot(a,a),mid=-k*dot(o,a);
 vec3 center=o+mid*a;
 float cut=1.-dot(center,center);
 vec3 light=vec3(0.);
 if(cut>0.){
   float halfDepth=sqrt(k*cut);
   vec3 delta=a*halfDepth;
   vec3 coeff=4.*cut*vec3(dot(center.xy,center.xy),2.*dot(center.xy,delta.xy),dot(delta.xy,delta.xy));
   vec3 nodes=knots(coeff);
   float low=psi(coeff,nodes.y),highL=psi(coeff,nodes.x),highR=psi(coeff,nodes.z);
   for(int n=0;n<16;n++){
     float r=(float(n)+.3+.57*noise(uint(n)*881u+107u))/16.;
     float e=.08+.905*pow(r,1.32);
     float target=1.-e*e;
     if(max(highL,highR)<target)continue;
     for(int side=0;side<4;side++){
       if(side>=2&&(nodes.x==nodes.z||low>=target))break;
       bool left=(side&1)==0;
       if(target>(left?highL:highR))continue;
       float x=side<2?(left?-1.:1.):nodes.y,end=left?nodes.x:nodes.z;
       for(int j=0;j<9;j++){
         float m=(x+end)*.5;
         if(psi(coeff,m)<target)x=m;else end=m;
       }
       x=mix(x,end,(target-psi(coeff,x))/max(psi(coeff,end)-psi(coeff,x),1e-9));
       light+=sampleFlow(center+x*delta,3.85-mid-halfDepth*x,wave,grain,e,n);
     }
   }
   light*=2.85;
   light=light/sqrt(1.+light*light*.62);
 }
 if(peak==0.){word=uvec4(shell);return;}
 // Emission is additive against the page. Its coverage is the
 // brightest channel. No refracted floor lies behind this aperture.
 vec3 v=min(light,vec3(1.));
 // Keep the code inside the same display bin. Near a bin boundary
 // the independently rounded ten-bit sample can lose a faint strand.
 vec3 code=roundEven(v*1023.);
 code+=roundEven(v*255.)-roundEven(code*(255./1023.));
 record(code/1023.,1.,dependency,peak/(peak+.03));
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
    // Reach is an observation at this date. Looking past the end
    // of a wave cannot erase its earlier effect on the twelve modes.
    const live=wave && visit.state[4]>=0 && stamp>=visit.state[4] &&
      1.6*pulse[2]<=Math.hypot(pulse[0],pulse[1])+3.77/(3.85-1)+1;
    if(!live)pulse[2]=-1;
    this.solver.flux(t*750,this.charges,this.fluxes,pulse,visit.state[0]+t*.025);
    screen[0]=w;screen[1]=h;
    view[0]=(visit.state[0]+t*.025)%(2*Math.PI);
    view[1]=(visit.state[1]+.12*Math.sin(.19*t))%(2*Math.PI);
    view[2]=t;view[3]=dpr;
    return live;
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
    visit.release();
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
    if(link && (link.origin!==location.origin || link.pathname!==location.pathname))save();
  },true);
  return {offset:epoch-origin,save};
}

function launch(){
 const integrated=globalThis.crossOriginIsolated && typeof SharedArrayBuffer!=='undefined' &&
   document.querySelector?.('.aq-launch a[data-stage]');
 const site=integrated?Site.resident():new Site();
 let exposePaper;
 const index=document.getElementById('aq-index');
 index?.addEventListener('click',e=>{
   if(e.target.closest('a') && index.matches(':popover-open'))index.hidePopover();
 });
 const canvas=document.getElementById('aq-hero-canvas'),label=document.getElementById('aq-reading');
 const projection=new Projection(site);
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,antialias:false});
 let field;
 const {visit}=projection;
 let visible=true,frame=0;
 const home=keepVisit(visit);
 let dirty=true, suspended=false;
 const covered=()=>site.activeStage()!==0||suspended||!visible||document.hidden||!!index?.matches(':popover-open');
 const reading=loadReading(site,label,gl);
 const transfer=bindSurface(canvas.parentElement);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function init(){
   reading.context();
   if(!gl)return;
   field=aperture(gl,radiance,site,mount);
 }
 const cpu=gl?null:canvas.getContext('2d');
 let image,paint,paintLoading=false;
 if(cpu)canvas.style.mixBlendMode='plus-lighter';
 function draw(stamp,screen=display.read(canvas)){
   frame=0;
   // Without a GPU the cover is a still that redraws only when touched.
   const still=reduced.matches||!gl;
   if(covered() || (still&&!dirty))return;
   if(gl){
     if(gl.isContextLost())return;
     if(!field.ready()){schedule();return;}
   }
   dirty=false;
   const {width,height,dpr}=screen;
   const port=gl?display.project(canvas,screen):screen;
   const w=port.width,h=port.height;
   if(!w||!h)return;
   if(canvas.width!==w)canvas.width=w;
   if(canvas.height!==h)canvas.height=h;
   reading.before(stamp,w,h,still);
   const start=performance.now();
   projection.at(stamp+home.offset,width,height,dpr,true,reduced.matches);
   if(gl){
     if(port.width!==width||port.height!==height){
       const clip='circle(min(52vw,35lvh) at '+100*(width*.5-port.x)/w+'% '+100*(height*.414-port.y)/h+'%)';
       if(canvas.style.clipPath!==clip)canvas.style.clipPath=clip;
     }else if(canvas.style?.clipPath)canvas.style.clipPath='';
     if(!field.present(projection,port)){
       reading.after(stamp,performance.now()-start,true);
       return;
     }
   }else if(cpu){
     if(!w||!h)return;
     if(!paint){
       if(!paintLoading){
         paintLoading=true;
         import(RADIANCE_URL).then(m=>{paint=m.radiance;wake();}).catch(()=>{paintLoading=false;});
       }
       return;
     }
     if(!image||image.width!==w||image.height!==h)image=cpu.createImageData(w,h);
     paint(image,projection.port);
     cpu.putImageData(image,0,0);
   }
   reading.after(stamp,performance.now()-start,still);
   // Sample the same closed orbit on arrival, while held and after release.
   // The display asks for one present instant. No elapsed frames are queued.
   if(!still)schedule();
 }
 function schedule(){if(!frame&&!covered())frame=display.request(canvas,draw);}
 function wake(){dirty=true;schedule();}
 function settle(){
   reading.reset();
   if(frame)display.cancel(frame);
   // Covering the aperture or losing its context ends the grip.
   // Keep the wave's birth. Its next observation uses absolute age.
   frame=0;visit.release();
 }
 function exposure(){
   if(covered())settle();
   else wake();
 }
 let gain
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0 || !e.isPrimary)return;
   const box=display.rect(canvas)
   if(!visit.press(e.pointerId,e.clientX,e.clientY,e.pointerType==='touch',
      box,performance.now()+home.offset))return;
   gain=2*Math.PI/Math.max(1,Math.min(.91*box.width,.60*box.height));
   if(e.cancelable)e.preventDefault();
   canvas.setPointerCapture(e.pointerId);
   wake();
 });
 canvas.addEventListener('pointermove',e=>{
   if(!visit.move(e.pointerId,e.clientX,e.clientY,gain))return;
   if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId);
   wake();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])
   canvas.addEventListener(type,e=>{if(visit.release(e.pointerId,type==='pointerup'))wake();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();settle();});
 canvas.addEventListener('webglcontextrestored',()=>{init();wake();});
 index?.addEventListener('beforetoggle',e=>{if(e.newState==='open')settle();});
 index?.addEventListener('toggle',exposure);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!site.activeStage())home.save();exposure();});
 addEventListener('pagehide',()=>{if(!site.activeStage())home.save();suspended=true;settle();});
 addEventListener('pageshow',e=>{if(e.persisted){suspended=false;exposure();}});
 // The surrounding page still scrolls and the article remains selectable.
 for(const type of ['contextmenu','selectstart'])canvas.addEventListener(type,e=>e.preventDefault());
 reduced.addEventListener('change',()=>{settle();wake();});
 new IntersectionObserver(entries=>{
   const entry=entries.at(-1);
   const next=entry.isIntersecting&&entry.intersectionRatio>0;
   if(next!==visible){visible=next;exposure();}
 }).observe(canvas);
 window.visualViewport?.addEventListener('resize',wake,{passive:true});
 window.visualViewport?.addEventListener('scroll',wake,{passive:true});
 new ResizeObserver(()=>{
   const dpr=devicePixelRatio||1;
   if(canvas.width!==Math.round(canvas.clientWidth*dpr)||canvas.height!==Math.round(canvas.clientHeight*dpr))wake();
 }).observe(canvas);
 init();schedule();
 if(typeof location!=='undefined' || document.getElementById?.('paper')){
   const editionTag=integrated?document.querySelector?.('meta[name=aq-edition]'):null;
   const boot=import(BOOT_URL).then(({openPaper,enterSite})=>{
     enterSite(site,active=>{
       if(!active)exposePaper?.();
       transfer(active);
       if(active)settle();
       else {
         const rect=display.rect(canvas);
         visible=rect.bottom>0&&rect.top<innerHeight;
         exposure();
       }
     });
     // The initial fragment can request paper assets immediately. Bind the edition first.
     exposePaper=openPaper(site);
     return site.ready;
   });
   if(editionTag){
     globalThis.__aquariusAdmission=boot.then(r=>r?Number(editionTag.dataset.bytes):undefined);
   }
   boot.catch(()=>{});
 }
}
if(typeof document!=="undefined")launch();

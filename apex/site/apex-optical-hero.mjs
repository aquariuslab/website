// The ring drives closed meridional orbits of psi = u(1-u-w²).
// Each vertex has a permanent address. The clock can be sampled directly
// at any refresh rate, including between two consecutive display frames.
import {RingModesSolver} from './colony-optical-engine.mjs';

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
 float dist=length(xyz.xy-pulse.xy);
 float impulse=exp(-3.5*pulse.z-25.*pow(abs(dist-1.6*pulse.z),2.));
 xyz.z+=.145*impulse*cos(19.*dist-15.*pulse.z);
 xyz.xy=turn(view.x)*xyz.xy;
 xyz.yz=turn(view.y)*xyz.yz;
 xyz.xy=turn(-.23)*xyz.xy;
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
 let yaw=0,pitch=.43,pointer=null,pulse=[0,0,99],last=0,visible=true,frame=0,program,loc;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function init(){
   if(!gl)return;
   program=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,positions],[gl.FRAGMENT_SHADER,radiance]]){
     const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
     gl.attachShader(program,sh);gl.deleteShader(sh);
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   loc=Object.fromEntries(['screen','view','q','flux','pulse'].map(key=>[key,gl.getUniformLocation(program,key)]));
 }
 const cpu=gl?null:canvas.getContext('2d');
 function draw(stamp){
   frame=0;
   if(!visible||document.hidden)return;
   const dpr=devicePixelRatio||1,w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const time=reduced.matches?0:stamp*.001;
   solver.flux(time*750,charges,fluxes);
   if(gl){
     if(gl.isContextLost())return;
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
   if(!last||stamp-last>400){
     label.textContent=gl?'12 modes   ·   '+count.toLocaleString('en-US')+' points':'12 modes';
     last=stamp;
   }
   pulse[2]=Math.max(0,pulse[2]+.001*(stamp-(draw.last||stamp)));
   draw.last=stamp;
   if(!reduced.matches)wake();
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
 canvas.addEventListener('pointerdown',e=>{
   const rect=canvas.getBoundingClientRect(),r=Math.min(.455*rect.width,.30*rect.height);
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
   pulse=[(e.clientX-rect.left-.5*rect.width)/r,(.414*rect.height-e.clientY+rect.top)/r,0];
   wake();
 });
 canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer?.id)return;
   yaw+=(e.clientX-pointer.x)*.009;pitch=Math.max(-1.6,Math.min(1.6,pitch+(e.clientY-pointer.y)*.009));
   pointer.x=e.clientX;pointer.y=e.clientY;wake();
 });
 canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{init();wake();});
 document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
 new IntersectionObserver(([v])=>{visible=v.isIntersecting;wake();}).observe(canvas);
 new ResizeObserver(wake).observe(canvas);
 init();draw(performance.now());
}
launch();

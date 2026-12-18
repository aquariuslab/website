import './type.mjs'
import {liquidlight} from './liquidlight.mjs'

// The twelve addresses are the order-four Skilling keys of the vessel
// centres (7.5 + 6 sin(a), 8, 7.5 + 6 cos(a)), rounded to their cells.
// The section reads the world's measured charge, flux, excitation and gate.
// Projecting a lead onto the glass has a fixed cost, even in a dense spray.
const observe=`
uniform vec4 cell[12],panel,eye;
const uint key[12]=uint[12](2630u,2978u,3040u,2489u,2141u,2079u,
                            2016u,1954u,1606u,1055u,1117u,1465u);
const float tau=6.283185307;
const vec3 silver=vec3(.63,.83,1.),ice=vec3(.055,.52,1.),fire=vec3(1.,.37,.074);
float line(float d,float w){return 1./(1.+d*d/(w*w));}
float ring(vec2 p,float r,float at,float c,float s,float w){
 vec2 q=vec2(p.x,(p.y-at*c)/s);
 float l=length(q);
 float d=(l-r)*l/max(.01,length(q/vec2(1.,s)));
 return line(d,w)*smoothstep(.1,.34,l);
}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*panel.xy)/panel.z;
 float dx=1./panel.z,w=.76*dx+.0006;
 float c=cos(eye.y),s=sin(eye.y),sc=abs(c),ss=max(.018,abs(s));
 float x=abs(p.x),y=abs(p.y),t=eye.z;
 float edge=sqrt(max(0.,.94*.94-x*x));
 float height=1.29*sc+ss*edge;
 if(x>.999||y>height+.105){word=uvec4(shell);return;}
 float body=smoothstep(-dx,dx,min(height-y,.94-x));
 float g=pow(min(1.,x/.94),8.);
 float slab=step(y,1.24*sc);
 float a=body*(.66+.153*g+.043*slab);
 vec3 light=vec3(.003,.008,.017)*a*(1.+g);
 float wall=(.06*line(x-.938,w)+.017*line(x-.921,w)+.035*line(x-.896,.011))*slab;
 float glint=.27+.51*pow(abs(cos(5.1*p.x+.4)),14.);
 float rail=0.;
 for(int side=-1;side<=1;side+=2){
   float h=float(side);
   rail+=ring(p,.937,h*.731,c,ss,w)*.31+ring(p,.932,h*.765,c,ss,w)*.073;
   rail+=ring(p,.919,h*1.265,c,ss,w)*.46+ring(p,.896,h*1.31,c,ss,w)*.21;
   rail+=ring(p,.89,h*1.207,c,ss,w)*.06+ring(p,.582,h*1.267,c,ss,w)*.07;
   rail+=ring(p,.313,h*.963,c,ss,w)*.16+ring(p,.169,h*.47,c,ss,w)*.32;
 }
 light+=silver*(wall+glint*rail);
 float core=line(x,.022)*step(y,1.25*sc);
 light+=mix(ice,silver,.6)*core*(.016+.022*min(1.,abs(eye.w)));
 float strong=0.,motion=0.;uint dep=0u;
 for(int j=0;j<12;j++){
   vec4 v=cell[j];
   float angle=(float(j)+.5)*tau/12.+eye.x;
   float sx=sin(angle),sz=cos(angle);
   float gate=clamp(v.x,-2.,2.),flux=clamp(4.509*v.y,-1.5,1.5),heat=min(2.,abs(v.z));
   float level=(.8+.4*v.w)*(.7+.8*heat+.26*abs(gate))*(.63+.37*sz);
   float drift=gate+.31*flux+heat;
   vec3 hue=mix(ice,fire,smoothstep(-.08,.42,flux));
   vec2 r=p-vec2(.704*sx,-.704*sz*s);
   vec2 d=r/vec2(.139+.011*gate+.016*heat,.145+(.193+.049*heat+.024*gate)*sc);
   float l=dot(d,d);
   float influence=0.;
   if(l<2.75){
     // Cross section of the same toroidal flux function as the cover.
     float u=d.x*d.x,psi=4.*u*(1.-l);
     float grad=length(vec2(8.*d.x*(1.-l-u),8.*u*d.y));
     float phase=t*(.43+.23*flux)+drift;
     float seam=abs(fract(psi*4.+.23*sin(phase+d.y*3.))-.5);
     float stream=line(seam,.039+.42*grad*dx/.139)*smoothstep(.0,.07,psi);
     float edgeLight=line(l-.94,.056+.54*dx/.139);
     float pulse=line(d.y-.78*sin(phase*2.+d.x),.1);
     float focus=exp(-3.7*l);
     float shellLight=.34*stream+.23*edgeLight+.15*pulse*focus;
     influence=level*(1.35*shellLight+.39*focus+.038*exp(-l));
     light+=hue*influence+silver*level*(.08*stream+.34*pulse*edgeLight+.044*focus);
   }
   // A pair of contact seats and the actual signed current in the lead.
   float z=.704*sz*s;
   float dy=abs(p.y+z);
   float lead=line(r.x,w*.77);
   float current=fract(t*flux*.58+gate*.12+.5);
   float through=line(dy-(.32+.88*current)*sc,.019+.02*heat);
   float contact=length(vec2(r.x,dy-.73*sc));
   float dotLight=line(contact,.01+dx)*.74+.17*line(contact,.038);
   float track=lead*step(dy,1.26*sc)*(.038+1.04*abs(flux)*through);
   float shoulder=line(length(vec2(p.x-.9*sx,abs(p.y+.9*sz*s)-1.274*sc)),.009+dx);
   influence+=level*(dotLight+track+shoulder);
   light+=level*(mix(hue,silver,.67)*dotLight+hue*track+silver*.52*shoulder);
   if(influence>strong){strong=influence;dep=key[j];motion=abs(flux);}
 }
 light=light/(1.+.66*light);
 a=clamp(max(a,max(light.r,max(light.g,light.b))*1.36),0.,1.);
 if(a<.034){word=uvec4(shell);return;}
 record(light,a,dep,motion);
}`

export function machine(canvas,words,clock){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,antialias:false,stencil:false})
 if(!gl)throw Error('webgl2 unavailable')
 const field=liquidlight(gl,observe),prog=field.query
 const loc=name=>gl.getUniformLocation(prog,name)
 const panel=loc('panel'),eye=loc('eye'),cells=loc('cell[0]')
 let yaw=.16,pitch=.244,zoom=1,large=false,changed=true,date,active=false,ready=false
 let width=0,height=0,dpr=0,ratio=1
 const ports=words.subarray(0,48)
 // Orbit the last committed section without waking a parked writer.
 let section
 function present(){
   if(!active||!section||document.hidden)return
   const lens=section
     // One 192-byte band on the parent page. No image or particle
     // state comes back from the display. The clock belongs to the child.
     let fresh=changed||date!==lens[0]
     for(let j=0;j<12;j++)for(let i=0;i<4;i++){
       const sample=Math.fround(i===3?(lens[2]>>>j)&1:lens[5+j+i*12])
       if(ports[j*4+i]!==sample){ports[j*4+i]=sample;fresh=true}
     }
     if(!fresh)return
     const reset=changed||!ready
     date=lens[0];changed=false
     gl.uniform4fv(cells,ports)
     gl.uniform4f(panel,width,height,ratio*zoom,dpr)
     gl.uniform4f(eye,yaw,pitch,lens[1],lens[3])
     field.present(date,reset)
     if(!ready){ready=true;canvas.dataset.ready='true'}

 }
 function invalidate(){
   changed=true
   if(active&&section)clock.observe(canvas,present)
 }
 function cancel(){
   clock.forget(canvas);section=undefined
 }
 const pointers=new Map()
 const span=()=>{const [a,b]=pointers.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 let moved=false
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 canvas.onpointerdown=e=>{
   if(pointers.size===2)return
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,e)
   moved=pointers.size>1
 }
 canvas.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return
   const d=pointers.size>1?span():0
   const x=e.clientX-p.clientX,y=e.clientY-p.clientY
   if(!moved && Math.hypot(x,y)<4)return
   moved=true;pointers.set(e.pointerId,e)
   if(d)zoom=clamp(zoom*span()/d,.5,4)
   else {yaw+=x*.009;pitch+=y*.009}
   invalidate()
 }
 canvas.onpointercancel=()=>{moved=true;pointers.clear()}
 canvas.onpointerup=e=>{
   if(pointers.delete(e.pointerId)&&!moved){
     large=!large
     canvas.toggleAttribute('data-large',large)
     invalidate()
   }
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-.001*e.deltaY),.5,4);invalidate()}
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','live aquarius computer. drag to turn, pinch to zoom or tap to resize.')
 canvas.id='machine-viewport'

 function resize(){
   const r=canvas.getBoundingClientRect()
   if(!r.width||!r.height)return
   const scale=devicePixelRatio,w=Math.round(r.width*scale),h=Math.round(r.height*scale)
   if(w===width&&h===height&&dpr===scale)return
   dpr=scale;width=w;height=h
   canvas.width=width;canvas.height=height;field.resize(width,height)
   ratio=Math.min(.438*width,.302*height)
   invalidate()
 }
 const size=new ResizeObserver(resize)
 const view={
   get open(){return active},
   show(on){
     active=on
     if(on){canvas.hidden=false;resize();size.observe(canvas);changed=true}
     else{cancel();canvas.hidden=true;size.disconnect();pointers.clear()}
   },
   read(lens){
     if(!active||!canvas.isConnected||document.hidden)return
     if(!width||dpr!==devicePixelRatio)resize()
     if(!width)return
     section=lens
     clock.observe(canvas,present)
   },
   close(){cancel();active=false;size.disconnect();field.close();canvas.remove()}
 }
 return view
}

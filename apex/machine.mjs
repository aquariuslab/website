import './type.mjs'
// The observer reads the same twelve cell tuples as the small lens.
// Charge expands the circulating volume. The sign of the measured flux
// selects the path between neighbours. The sector reading excites its lead.
// Vertex addresses are samples of these paths, with no evolving geometry.
const points = '#version 300 es\n' + String.raw`
precision highp float;
precision highp int;
uniform vec4 cell[12];       // q, flux, sensor reading, active bit
uniform vec4 panel;          // width, height, pixels per unit, pixel ratio
uniform vec4 eye;            // yaw, elevation, phase in seconds, energy
uniform int part;
out vec3 energy;
out float halo;
const float tau=6.28318531;
float random(uint x){
  x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;
  return float(x^(x>>16u))*(1./4294967296.);
}
vec3 place(float a,float r,float h){ return vec3(sin(a)*r,h,cos(a)*r); }
void main(){
  int id=gl_VertexID;
  int j=id%12;
  int i=id/12;
  vec4 c=cell[j];
  float f=clamp(c.y*4.50874,-1.5,1.5);
  float gate=clamp(c.x,-2.,2.);
  float boost=min(2.,abs(c.z));
  float t=eye.z;
  float a=(float(j)+.5)*tau/12.;
  float h=random(uint(id)+113u);
  float b=random(uint(id)+33u);
  float g=random(uint(id)+9973u);
  float k=fract(float(i)*.618034);
  float w=1.;
  vec3 p;
  vec3 tint=mix(vec3(.10,.53,1.),vec3(1.,.43,.10),smoothstep(.05,.85,f));
  vec3 ice=vec3(.48,.74,1.);
  vec3 silver=vec3(.72,.85,1.);
  float lit=(.68+.32*c.w)*(.88+.68*boost);
  halo=0.;
  if(part==0){
    // Closed streamlines of psi = u(1-u-z²), resolved in the
    // toroidal coordinates of each of twelve vertical vessels.
    float arc=tau*(float(i%192)+.36*h)/192.;
    float line=float(i/192);
    float law=random(uint(line)+471u);
    float ecc=.22+.774*pow(law,.65);
    float phase=arc+t*(1.2+.72*law)+gate;
    float u=sqrt(.5+.5*ecc*cos(phase));
    float v=.23*ecc*sin(phase)/u;
    float angle=line*2.39996+phase*.66+.58*gate+.52*sin(phase)+.3*f;
    float tube=.129*u*(1.+.09*gate+.21*boost);
    float y=v*(1.18+.22*boost+.08*gate);
    p=place(a,.687,0.)+vec3(cos(angle)*tube,y,sin(angle)*tube);
    float trace=pow(max(0.,cos(arc*2.+line*1.34-t*1.3)),30.);
    float rim=pow(u,8.);
    w=(.68+.72*g+.88*trace+.44*rim);
    float total=lit*(.036+.38*pow(b,9.)+.19*trace+.064*rim);
    energy=mix(tint,silver,.15+.54*trace)*total;
    if(h>.979){w*=7.4;halo=1.;energy*=.44;}
  }else if(part==1){
    // Stack of return rails, upper and lower collector and their seats.
    int rail=i/384;
    float v=(float(i%384)+.22*b)/384.;
    float angle=(float(j)+v)*tau/12.;
    float side=rail<8?-1.:1.;
    int band=rail%8;
    float height=band<2?.73:band<4?1.31:band<6?1.37:.48;
    float radius=band<2?.94:band<4?.86:band<6?.85:.174;
    if((rail&1)==1){height+=.021;radius-=.006;}
    p=place(angle,radius,side*height);
    float glint=pow(max(0.,cos(5.*angle+.31*float(rail)-eye.x)),18.);
    float node=exp(-1700.*(v-.5)*(v-.5));
    energy=mix(silver,tint,.17)*(.026+.028*h+.14*glint+.23*node*lit);
    w=.72+.36*b;
    if(node>.52 && (i%3)==0){w=11.+6.*b;halo=1.;energy*=.25;}
  }else if(part==2){
    // Current reaches the two collectors along the physical sector lead.
    float v=fract(k+t*(.18+abs(f)*.17)*sign(f));
    float side=(i&1)==0?1.:-1.;
    float angle=a+.027*(h-.5)+.041*f*sin(tau*v);
    float r=.687+.171*smoothstep(.12,.96,v);
    p=place(angle,r,side*(.31+v));
    float packet=pow(.5+.5*cos(tau*3.*k+gate),14.);
    w=.62+b*.84+packet*.99;
    energy=mix(ice,tint,.55)*lit*(.031+.135*packet+.080*boost)*(.25+.75*g);
  }else if(part==3){
    // Directed exchange j -> j+1 shares its endpoints with the vessels.
    float v=fract(k+t*f*.47);
    float angle=a+v*tau/12.;
    float rise=(i%2==0?.44:-.44)*sin(v*3.14159);
    p=place(angle,.687+.045*cos(k*tau),rise*(.28+.47*b+.17*boost));
    float packet=pow(g,9.);
    w=.56+.95*packet;
    energy=mix(tint,silver,packet)*(.065+.24*packet)*(.56+abs(f));
  }else{
    // Concentric reference coils. Their pitch is the measured flux.
    float v=k-.5;
    float angle=a+v*(9.+3.*f)+t*.7;
    p=place(angle,.155+.009*g+.013*sin(v*11.+gate),v*2.58);
    w=.56+.48*b;
    energy=mix(ice,tint,.36)*(.053+.122*pow(g,6.));
  }
  float cy=cos(eye.x),sy=sin(eye.x),cp=cos(eye.y),sp=sin(eye.y);
  float x=cy*p.x+sy*p.z,z=-sy*p.x+cy*p.z;
  float y=cp*p.y-sp*z;
  z=sp*p.y+cp*z;
  float m=4.65/(4.65-z);
  vec2 xy=vec2(x,y)*m*panel.z*2./panel.xy;
  gl_Position=vec4(xy,0.,1.);
  float px=w*panel.w*m;
  gl_PointSize=max(1.25,px);
  energy*=clamp(.94+.5*z,.26,1.4)*min(1.,px/1.25)*clamp(eye.w,.65,1.4);
}
`
const color='#version 300 es\n'+String.raw`
precision highp float;
in vec3 energy;
in float halo;
out vec4 pixel;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=dot(p,p);
 float power=halo>.5?exp2(-5.*r):max(0.,1.-r);
 pixel=vec4(energy*power,1.);
}
`

export function machine(canvas,words,shrink) {
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,stencil:false})
 if(!gl)throw Error('Machine aperture unavailable')
 const prog=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,points],[gl.FRAGMENT_SHADER,color]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(prog,s);gl.deleteShader(s)
 }
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.clearColor(.012,.022,.037,1)
 const loc=name=>gl.getUniformLocation(prog,name)
 const panel=loc('panel'),eye=loc('eye'),cells=loc('cell[0]'),part=loc('part')
 let yaw=.16,pitch=.175,zoom=1,changed=true,date,active=false,ready=false
 let width=0,height=0,dpr=0,ratio=1
 const ports=words.subarray(0,48)
 // Orbit the last committed section without waking a parked writer.
 let pending=0,section
 function invalidate(){
   changed=true
   if(active&&section&&!pending)pending=requestAnimationFrame(()=>{
     pending=0
     if(changed&&section)view.read(section)
   })
 }
 function cancel(){
   if(pending)cancelAnimationFrame(pending)
   pending=0;section=undefined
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
   else {yaw+=x*.009;pitch=clamp(pitch+y*.007,-1.55,1.55)}
   invalidate()
 }
 canvas.onpointercancel=()=>{moved=true;pointers.clear()}
 canvas.onpointerup=e=>{
   if(pointers.delete(e.pointerId)&&!moved)shrink()
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-.001*e.deltaY),.5,4);invalidate()}
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','live aquarius computer. drag to orbit, pinch to zoom or tap to see it beside the scene.')
 canvas.id='machine-viewport'
 Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%',touchAction:'none',zIndex:3,cursor:'grab'})
 function resize(){
   const r=canvas.getBoundingClientRect()
   if(!r.width||!r.height)return
   const scale=devicePixelRatio,w=Math.round(r.width*scale),h=Math.round(r.height*scale)
   if(w===width&&h===height&&dpr===scale)return
   dpr=scale;width=w;height=h
   canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)
   ratio=Math.min(.465*width,.282*height)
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
     // One 192-byte band on the parent page. No image or particle
     // state comes back from the display. The clock belongs to the child.
     let fresh=changed||date!==lens[0]
     for(let j=0;j<12;j++)for(let i=0;i<4;i++){
       const sample=Math.fround(i===3?(lens[2]>>>j)&1:lens[5+j+i*12])
       if(ports[j*4+i]!==sample){ports[j*4+i]=sample;fresh=true}
     }
     if(!fresh)return
     date=lens[0];changed=false
     gl.uniform4fv(cells,ports)
     gl.uniform4f(panel,width,height,ratio*zoom,dpr)
     gl.uniform4f(eye,yaw,pitch,lens[1],lens[3])
     gl.clear(gl.COLOR_BUFFER_BIT)
     for(const [index,n] of [8192,6144,1024,1024,1024].entries()){
       gl.uniform1i(part,index);gl.drawArrays(gl.POINTS,0,n*12)
     }
     if(!ready){ready=true;canvas.dataset.ready='true'}
   },
   close(){cancel();active=false;size.disconnect();gl.deleteProgram(prog);canvas.remove()}
 }
 return view
}

// liquidlight observer16. Each texel names one physical detector. Read or
// replace a whole normal-shell carrier, never a partial channel update.
const triangle=`#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`
const codec=`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform uvec4 check[64];
uint consume(uint a,uint b){
 uint q=((a>>9u)^b)&255u;
 return ((a<<8u)&131071u)^check[q>>2u][q&3u];
}
uint crc(uint x,uint y,uint z){
 uint a=consume(consume(0u,z>>8u),z);
 for(int k=24;k>=0;k-=8)a=consume(a,y>>k);
 for(int k=24;k>=0;k-=8)a=consume(a,x>>k);
 return a;
}
const uint shell=0x3f800000u, mask=0x7fffffu;
`
const pack=`
uniform uint epoch,mode;
// A directly transmitting pane. The floor sensitivity is its linear
// transmittance through each colour channel. There is no caustic plate.
void record(vec3 power,float opacity,uint dependency,float variation){
 uint k=uint(round(clamp(1.-opacity,0.,1.)*15.));
 uvec3 light=uvec3(round(clamp(power,0.,1.)*1023.));
 uint key=dependency&4095u;
 uint entropy=uint(round(clamp(variation,0.,1.)*15.));
 uint x=light.r|(light.g<<10u)|(light.b<<20u)|(key<<30u);
 uint y=(key>>2u)|(1u<<10u)|((k*273u)<<19u)|(entropy<<31u);
 uint z=(entropy>>1u)|(((epoch%7u)+1u)<<6u)|(mode<<9u);
 word=uvec4(shell)|uvec4(x&mask,((x>>23u)|(y<<9u))&mask,
       ((y>>14u)|(z<<18u))&mask,(z>>5u)|(crc(x,y,z)<<6u));
}
`
const sensor=codec+'out uvec4 word;\n'+pack
const unpack=`
bool readObservation(uvec4 s,out vec3 power,out uint y){
 if(any(notEqual(s&~mask,uvec4(shell))))return false;
 uvec4 v=s&mask;
 uint x=v.r|(v.g<<23u),z=(v.b>>18u)|((v.a&63u)<<5u);
 y=(v.g>>9u)|(v.b<<14u);
 if((y&1024u)==0u||(v.a>>6u)!=crc(x,y,z))return false;
 power=vec3(uvec3(x,x>>10u,x>>20u)&1023u)/1023.;
 return true;
}
`
const glass=codec+unpack+`
uniform usampler2D field;
out vec4 pixel;
void main(){
 uvec4 s=texelFetch(field,ivec2(gl_FragCoord.xy),0);
 vec3 power;uint y;
 if(!readObservation(s,power,y)){pixel=vec4(0.);return;}
 float a=1.-float((y>>19u)&15u)/15.;
 vec3 c=power/max(a,1./15.);
 vec3 transfer=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,greaterThan(c,vec3(.0031308)));
 pixel=vec4(a*min(transfer,vec3(1.)),a);
}`
// The small table is shared by every texel. The recurrence processes
// the 75 payload and regime bits from most to least significant.
export function crcTable(){
 const t=new Uint32Array(256)
 for(let i=0;i<t.length;i++){
   let a=i<<9
   for(let k=0;k<8;k++)a=((a<<1)&131071)^((a&65536)?0x1685b:0)
   t[i]=a
 }
 return t
}
export function liquidlight(gl,observe){
 const table=crcTable()
 function compile(src){
   const p=gl.createProgram()
   for(const [kind,text] of [[gl.VERTEX_SHADER,triangle],[gl.FRAGMENT_SHADER,src]]){
     const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(p,s);gl.deleteShader(s)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   gl.useProgram(p)
   gl.uniform4uiv(gl.getUniformLocation(p,'check[0]'),table)
   return p
 }
 const show=compile(glass),query=compile(sensor+observe)
 const epoch=gl.getUniformLocation(query,'epoch'),mode=gl.getUniformLocation(query,'mode')
 const target=gl.createFramebuffer(),field=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,field)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
 gl.disable(gl.BLEND);gl.disable(gl.DITHER)
 return {
   query,
   resize(w,h){
     gl.bindTexture(gl.TEXTURE_2D,field)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32UI,w,h,0,gl.RGBA_INTEGER,gl.UNSIGNED_INT,null)
     gl.bindFramebuffer(gl.FRAMEBUFFER,target)
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,field,0)
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('observer field unavailable')
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
   },
   present(date,reset){
     gl.bindTexture(gl.TEXTURE_2D,null)
     gl.bindFramebuffer(gl.FRAMEBUFFER,target)
     gl.uniform1ui(epoch,date>>>0);gl.uniform1ui(mode,reset?3:2)
     gl.drawArrays(gl.TRIANGLES,0,3)
     gl.bindFramebuffer(gl.FRAMEBUFFER,null)
     gl.bindTexture(gl.TEXTURE_2D,field);gl.useProgram(show)
     gl.drawArrays(gl.TRIANGLES,0,3)
     gl.useProgram(query)
   },
   close(){
     gl.deleteTexture(field);gl.deleteFramebuffer(target)
     gl.deleteProgram(show);gl.deleteProgram(query)
   }
 }
}

// An address on the cover is a function of the 33-word projection,
// including its material and optical date. Retain that field once and
// pull the addressed observer into registers at the display boundary.
// The three optical bands emit light directly against the page.
const sample=codec+'uvec4 word; out vec4 pixel;\n'+pack+unpack
const emission=`
void main(){
 observe();
 vec3 power;uint y;
 if(!readObservation(word,power,y)){pixel=vec4(0.);return;}
 pixel=vec4(power,max(max(power.r,power.g),power.b));
}`

// The complete ring fits inside the unit sphere, including at either
// pole. Its closest camera is 3.85 - .145. Project the two tangents at
// that distance. Outside their envelope the vacuum carrier is implicit.
export function observerShader(source){return sample+source+emission}

export function aperture(gl,source,site,mount){
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 const build=src=>{
   const p=gl.createProgram()
   for(const [kind,text] of [[gl.VERTEX_SHADER,triangle],[gl.FRAGMENT_SHADER,src]]){
     const sh=gl.createShader(kind)
     gl.shaderSource(sh,text);gl.compileShader(sh);gl.attachShader(p,sh);gl.deleteShader(sh)
   }
   gl.linkProgram(p)
   return p
 }
 const query=build(observerShader(source))
 gl.flush()
 let u,W,H
 function ready(){
   if(u)return true
   if(parallel&&!gl.getProgramParameter(query,parallel.COMPLETION_STATUS_KHR))return false
   if(!gl.getProgramParameter(query,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(query))
   gl.useProgram(query);gl.disable(gl.BLEND);gl.disable(gl.DITHER)
   gl.uniform4uiv(gl.getUniformLocation(query,'check[0]'),crcTable())
   u=Object.fromEntries(['epoch','mode','screen','view','q','flux','pulse','key','origin','stride'].map(k=>[k,gl.getUniformLocation(query,k)]))
   return true
 }
 function present({screen,view,pulse,charges,fluxes},port){
   const [width,height]=screen
   const {width:w,height:h,x:ox}=port,oy=height-port.y-h
   const radius=.5*Math.min(.91*width,.60*height)*3.77/Math.sqrt((3.85-.145)**2-1)
   const cx=width*.5-ox,cy=height*.586-oy
   const x=Math.max(0,Math.floor(cx-radius)),y=Math.max(0,Math.floor(cy-radius))
   const a=Math.min(w,Math.ceil(cx+radius))-x,b=Math.min(h,Math.ceil(cy+radius))-y
   if(a<=0||b<=0){
     // The camera has moved completely past the light. Clear the
     // preceding view once and wait for a viewport or input change.
     gl.clear(gl.COLOR_BUFFER_BIT)
     return false
   }
   if(W!==w||H!==h){
     gl.uniform1ui(u.key,mount(site.aperture,3,w,h).key)
     gl.uniform1ui(u.stride,w)
     W=w;H=h
   }
   gl.viewport(x,y,a,b)
   gl.uniform2f(u.screen,width,height)
   gl.uniform2f(u.origin,ox,oy)
   gl.uniform4f(u.view,view[0],view[1],view[2],view[3])
   gl.uniform3fv(u.pulse,pulse);gl.uniform1fv(u.q,charges);gl.uniform1fv(u.flux,fluxes)
   // Name the observation by optical time. Extra display requests and
   // returning to a pose cannot perturb the contents of its carrier.
   gl.uniform1ui(u.epoch,Math.floor(view[2]*65536)>>>0)
   gl.uniform1ui(u.mode,pulse[2]>=0?3:2)
   gl.drawArrays(gl.TRIANGLES,0,3)
   return true
 }
 return {ready,present}
}

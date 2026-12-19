var Le=`#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`,ue=`#version 300 es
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
`,ge=`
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
`,Ve=ue+`out uvec4 word;
`+ge,we=`
bool readObservation(uvec4 s,out vec3 power,out uint y){
 if(any(notEqual(s&~mask,uvec4(shell))))return false;
 uvec4 v=s&mask;
 uint x=v.r|(v.g<<23u),z=(v.b>>18u)|((v.a&63u)<<5u);
 y=(v.g>>9u)|(v.b<<14u);
 if((y&1024u)==0u||(v.a>>6u)!=crc(x,y,z))return false;
 power=vec3(uvec3(x,x>>10u,x>>20u)&1023u)/1023.;
 return true;
}
`,Xe=ue+we+`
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
}`;function Ne(){let i=new Uint32Array(256);for(let e=0;e<i.length;e++){let n=e<<9;for(let t=0;t<8;t++)n=n<<1&131071^(n&65536?92251:0);i[e]=n}return i}var Ce=ue+`uvec4 word; out vec4 pixel;
`+ge+we,_e=`
void main(){
 observe();
 vec3 power;uint y;
 if(!readObservation(word,power,y)){pixel=vec4(0.);return;}
 pixel=vec4(power,max(max(power.r,power.g),power.b));
}`;function ze(i){return Ce+i+_e}function Ae(i,e,n,t){let r=i.getExtension("KHR_parallel_shader_compile"),s=(y=>{let g=i.createProgram();for(let[A,P]of[[i.VERTEX_SHADER,Le],[i.FRAGMENT_SHADER,y]]){let w=i.createShader(A);i.shaderSource(w,P),i.compileShader(w),i.attachShader(g,w),i.deleteShader(w)}return i.linkProgram(g),g})(ze(e));i.flush();let a,c,u;function f(){if(a)return!0;if(r&&!i.getProgramParameter(s,r.COMPLETION_STATUS_KHR))return!1;if(!i.getProgramParameter(s,i.LINK_STATUS))throw Error(i.getProgramInfoLog(s));return i.useProgram(s),i.disable(i.BLEND),i.disable(i.DITHER),i.uniform4uiv(i.getUniformLocation(s,"check[0]"),Ne()),a=Object.fromEntries(["epoch","mode","screen","view","q","flux","pulse","key","origin","stride"].map(y=>[y,i.getUniformLocation(s,y)])),!0}function v({screen:y,view:g,pulse:A,charges:P,fluxes:w},L){let[U,R]=y,{width:N,height:C,x:D}=L,S=R-L.y-C,_=.5*Math.min(.91*U,.6*R)*3.77/Math.sqrt((3.85-.145)**2-1),O=U*.5-D,M=R*.586-S,z=Math.max(0,Math.floor(O-_)),F=Math.max(0,Math.floor(M-_)),j=Math.min(N,Math.ceil(O+_))-z,d=Math.min(C,Math.ceil(M+_))-F;return j<=0||d<=0?(i.clear(i.COLOR_BUFFER_BIT),!1):((c!==N||u!==C)&&(i.uniform1ui(a.key,t(n.aperture,3,N,C).key),i.uniform1ui(a.stride,N),c=N,u=C),i.viewport(z,F,j,d),i.uniform2f(a.screen,U,R),i.uniform2f(a.origin,D,S),i.uniform4f(a.view,g[0],g[1],g[2],g[3]),i.uniform3fv(a.pulse,A),i.uniform1fv(a.q,P),i.uniform1fv(a.flux,w),i.uniform1ui(a.epoch,Math.floor(g[2]*65536)>>>0),i.uniform1ui(a.mode,A[2]>=0?3:2),i.drawArrays(i.TRIANGLES,0,3),!0)}return{ready:f,present:v}}function ke(i,e,n){let t=i.take(Float64Array,10),r=0,o=1,s=2,a=3,c=4,u=5,f=6,v=7,y=8,g=9,A,P,w=!1,L=!1,U=!1;function R(){t.fill(0),w&&(L=!0)}function N(){R(),w=L=U=!1,A=n?.getExtension("EXT_disjoint_timer_query_webgl2"),P=A&&n.createQuery()}function C(S,_,O,M){if((!t[g]||t[a]!==_||t[c]!==O||M)&&(R(),t[r]=S,t[a]=_,t[c]=O,t[g]=1,t[y]=1),!(!P||M)){if(w&&n.getQueryParameter(P,n.QUERY_RESULT_AVAILABLE)){if(!n.getParameter(A.GPU_DISJOINT_EXT)&&!L){let z=n.getQueryParameter(P,n.QUERY_RESULT)/1e6;z>0&&(t[u]+=z,t[f]++)}w=L=!1}!w&&S>=t[v]&&(n.beginQuery(A.TIME_ELAPSED_EXT,P),U=!0,t[v]=S+100)}}function D(S,_,O){U&&(n.endQuery(A.TIME_ELAPSED_EXT),U=!1,w=!0);let M=S-t[r];if(!t[y]&&(t[o]++,t[s]+=_,M<500))return;let z=t[a],F=t[c],j=t[f]>0,d=j?t[u]/t[f]:t[o]?t[s]/t[o]:_,k=d>0?(d<.05?"<0.1":d.toFixed(1))+" ms "+(j?"gpu":"cpu"):"",I=[z+" \xD7 "+F];O?I.push("at rest"):(t[o]&&I.push(Math.round(1e3*t[o]/M)+" fps"),k&&I.push(k));let X=I.join("  \xB7  ");e.textContent!==X&&(e.textContent=X),t[r]=S,t[y]=t[o]=t[s]=t[u]=t[f]=0}return{context:N,before:C,after:D,reset:R}}var ne=class{constructor({env:e,exclusive:n=!1,measure:t}={}){let r={opportunities:0,callbacks:0,requests:0},o=()=>e?.window??globalThis.window,s=()=>e?.devicePixelRatio?.()||globalThis.devicePixelRatio||1,a=()=>e?.ResizeObserver??globalThis.ResizeObserver,c=new WeakMap,u=new Map,f;function v(m,l,h){f=l?{plane:m,origin:l,extent:h}:void 0}let y=null,g=0,A=0,P,w,L;function U(m){let l=c.get(m);return l||(l={canvas:m,view:{serial:0,interval:0},handle:0},c.set(m,l)),l}function R(m){if(!(t||m===w||!a())){L??=new(a())(l=>{for(let h of l){let p=h.devicePixelContentBoxSize?.[0];if(!p||h.target!==w)continue;let b=c.get(h.target);b&&(b.box=p,b.css=h.contentRect,b.scale=s())}}),w&&(L.unobserve?L.unobserve(w):L.disconnect()),w=m;try{L.observe(m,{box:"device-pixel-content-box"})}catch{L.observe(m)}}}function N(m){return(c.get(m)?.plane||m).getBoundingClientRect()}function C(m,l){let h=U(m);h.plane??=m.parentElement;let p=h.area??={x:0,y:0,width:0,height:0},b=h.zoom>1&&l.visibleWidth>0&&l.visibleHeight>0&&(l.visibleWidth<l.width||l.visibleHeight<l.height),E=b?l.x:0,B=b?l.y:0,H=b?l.visibleWidth:l.width,Y=b?l.visibleHeight:l.height;if(E===p.x&&B===p.y&&H===p.width&&Y===p.height&&h.fullW===l.width&&h.fullH===l.height&&b===!!h.before)return p;if(b){let T=m.style;h.before??=[T.left,T.top,T.width,T.height],T.left=100*E/l.width+"%",T.top=100*B/l.height+"%",T.width=100*H/l.width+"%",T.height=100*Y/l.height+"%"}else if(h.before){let T=m.style;[T.left,T.top,T.width,T.height]=h.before,h.before=void 0}return p.x=E,p.y=B,p.width=H,p.height=Y,h.fullW=l.width,h.fullH=l.height,p}function D(m){let l=U(m),h=l.view,p=N(m),b=e?.visualViewport??o()?.visualViewport,E=s(),B=b?.scale||1,H=E*B,Y=(ee,te)=>ee>=Math.floor(te*E)&&ee<=Math.ceil(te*E),T=l.scale===E&&l.css?.width===p.width&&l.css.height===p.height&&Y(l.box.inlineSize,p.width)&&Y(l.box.blockSize,p.height)&&l.box,ae=Math.max(1,Math.round(T?T.inlineSize*B:p.width*H)),ce=Math.max(1,Math.round(T?T.blockSize*B:p.height*H));l.zoom=B;let xe=B===1&&f?.plane.contains(m),ye=(b?.offsetLeft||0)-p.left,ve=(b?.offsetTop||0)-p.top-(xe?f.origin:0),$=(ee,te)=>Math.max(0,Math.min(te,Math.round(ee*H)));return h.width=ae,h.height=ce,h.dpr=H,h.x=$(ye,ae),h.y=$(ve,ce),h.visibleWidth=$(ye+(b?.width??o()?.innerWidth??p.width),ae)-h.x,h.visibleHeight=$(ve+(xe?f.extent:b?.height??o()?.innerHeight??p.height),ce)-h.y,h}let S=new Map,_=!1;function O(m,l){S.set(m,l),F()}function M(){!u.size&&!S.size&&y!==null&&(e?.requestAnimationFrame?e.cancelAnimationFrame?.(y):cancelAnimationFrame(y),y=null)}function z(m){S.delete(m),M()}function F(){_||y!==null||!u.size&&!S.size||(r.requests++,y=e?.requestAnimationFrame?e.requestAnimationFrame(j):requestAnimationFrame(j))}function j(m){if(y=null,m===P){F();return}let l=g,h=P===void 0?0:m-P;P=m,A++,_=!0,r.opportunities++;try{for(let[p,b]of u){if(p>l)break;u.delete(p);let E=b.owner||b,B=b.fn;b===E&&(E.handle=0,E.fn=void 0);try{let H=E.view;H.serial!==A&&(t?t(E.canvas,H):D(E.canvas),H.interval=E.last===A-1?h:0,E.last=A,H.serial=A),r.callbacks++,B(m,H)}catch(H){queueMicrotask(()=>{throw H})}}if(S.size){for(let[p,b]of Array.from(S))if(S.get(p)===b){S.delete(p);try{b(m)}catch(E){queueMicrotask(()=>{throw E})}}}}finally{_=!1,F()}}function d(m){let l=c.get(m);l&&(l.last=void 0)}function k(m,l){let h=U(m);return h.handle||(R(m),h.fn=l,h.handle=++g,u.set(h.handle,h),F()),h.handle}function I(m,l){let h=++g;return u.set(h,{owner:U(m),fn:l}),F(),h}function X(m){let l=u.get(m);l&&(u.delete(m),l.owner||(l.handle=0,l.fn=void 0,l.last=void 0),M())}Object.assign(this,{read:D,request:n?k:I,write:k,cancel:X,rest:d,rect:N,project:C,observe:O,forget:z,glassSurface:v,stats:r})}};var Q=new ne({exclusive:!0}),Se=Q.glassSurface;function Me(i){let e=0,n=0,t=matchMedia("(any-pointer:coarse)"),r=matchMedia("(display-mode:standalone)"),o=()=>!location.hash&&scrollY<=e;function s(){!e||!i.isConnected||window.visualViewport?.scale>1||(o()||i.hasAttribute("data-world"))&&Math.round(scrollY)!==e&&scrollTo(0,e)}function a(){if(!i.isConnected)return;let f=document.documentElement.clientWidth,v=parseFloat(getComputedStyle(i).minHeight),y=navigator.maxTouchPoints>0||t.matches,g=Math.min(screen.width,screen.height),A=Math.max(screen.width,screen.height),P=v>f,w=CSS.supports("-webkit-touch-callout","none")&&!r.matches,U=y&&g>0&&(w||f===screen.width||f===screen.height)?Math.ceil(P?f*A/g:f*g/A):0,R=U>v?U:0,N=o()||i.hasAttribute("data-world");i.style.setProperty("--panel",R+"px"),e=R&&P&&w?Math.round((R-v)/2):0,i.style.setProperty("--origin",e+"px"),Se(i,e,R),N&&Math.round(scrollY)!==e&&scrollTo(0,e)}a(),addEventListener("resize",a,{passive:!0}),addEventListener("pageshow",a);let c=0;function u(){c&&clearTimeout(c),c=0,e&&Math.round(scrollY)!==e&&(o()||i.hasAttribute("data-world"))&&(c=setTimeout(()=>{c=0,s()},480))}return addEventListener("scroll",u,{passive:!0}),addEventListener("scrollend",u,{passive:!0}),window.visualViewport?.addEventListener("resize",a,{passive:!0}),f=>{f?n=o()?0:scrollY:(scrollTo(0,n),a())}}function re(i,e){return(i>>>e|i<<32-e)>>>0}var et=new Uint32Array(2);function oe(i,e,n,t,r){let o=(i^r+2654435769>>>0)>>>0,s=(e^Math.imul(t,2654435761)+2246822507>>>0)>>>0,a=(n^Math.imul((r^t)>>>0,2246822519)+3266489909>>>0)>>>0;return o=o+s>>>0,a=re((a^o)>>>0,13),s=s+a>>>0,o=re((o^s)>>>0,7),a=a+o>>>0,s=re((s^a)>>>0,17),o=o+s>>>0,a=re((a^o)>>>0,11),Math.imul((o^s^a)>>>0,668265263)>>>0}function Ee(i,e,n,t,r){let o=(i>>>0^Math.imul(t,2654435761)+2654435769>>>0)>>>0,s=(e&16777215^Math.imul(t,2246822519)+2246822507>>>0)&16777215,a=n&3,c=(o^s^Math.imul(a,1445))&2047,u=o&8388607,f=(o>>>23|(s&16383)<<9)>>>0,v=(s>>>14|a<<10|c<<12)>>>0;return[(1056964608|u)>>>0,(1056964608|f)>>>0,(1056964608|v)>>>0,oe(u,f,v,t,r)]}function Pe(i,e,n,t=0){let r=i[0]&8388607,o=i[1]&8388607,s=i[2]&8388607;n[t]=((r|o<<23)^Math.imul(e,2654435761)+2654435769>>>0)>>>0,n[t+1]=((o>>>9|(s&1023)<<14)^Math.imul(e,2246822519)+2246822507>>>0)&16777215}var tt=new Uint32Array(2);function Fe(i,e,n,t){let r=i[0]&8388607,o=i[1]&8388607,s=i[2]&8388607,a=(r|o<<23)>>>0,c=(o>>>9|(s&1023)<<14)>>>0;return i[0]&-8388608^1056964608|i[1]&-8388608^1056964608|i[2]&-8388608^1056964608|s>>>10&3^e&3|s>>>12^(a^c^Math.imul(e&3,1445))&2047|i[3]^oe(r,o,s,n,t)|0}function Be(i){return((i|-i)>>>31^1)>>>0}function Ue(i,e,n,t){return Be(Fe(i,e,n,t))===1}function q(i,e){return[(i[0]^e[0])>>>0,(i[1]^e[1])>>>0,(i[2]^e[2])>>>0,(i[3]^e[3])>>>0]}var nt=new Uint32Array(2);var rt=new Uint8Array(new Uint32Array([16909060]).buffer)[0]===4,it=new Uint32Array(2);var ot=64*1024*1024;var V=new Uint32Array(2),le=new Uint32Array(2),ie=new Uint32Array(2);function J(i,e,n){let t=n>>>0,r=i>>>0,o=e>>>0;return{key:t,p:[Ee(r,o&16777215,2,0,t),Ee(o>>>24,0,2,1,t)]}}function Z(i,e,n=0){return!Ue(i.p[0],2,0,i.key)||!Ue(i.p[1],2,1,i.key)||(Pe(i.p[1],1,ie,0),ie[1]!==0||ie[0]>255)?!1:(Pe(i.p[0],0,le,0),e[n]=le[0],e[n+1]=(le[1]|(ie[0]&255)<<24)>>>0,!0)}function Re(i,e,n,t){return oe(n>>>0,t>>>0,(i.p[0][3]^i.p[1][3])>>>0,e>>>0,i.key)}function fe(i,e,n,t){if(!Z(i,V,0))return null;let r=(V[0]^e>>>0)>>>0,o=(V[1]^n>>>0)>>>0,s=J(r,o,i.key);return{overlay:[q(s.p[0],i.p[0]),q(s.p[1],i.p[1])],id:t>>>0,tag:Re(i,t,r,o),live:!0}}function he(i,e,n,t=0){if(!e.live||!Z(i,V,0))return!1;let r={key:i.key,p:[q(i.p[0],e.overlay[0]),q(i.p[1],e.overlay[1])]};return Z(r,n,t)?e.tag===Re(i,e.id,n[t],n[t+1]):!1}function Ie(i,e){if(!he(i,e,V,0))return null;let n=oe(i.key,e.id,e.tag,1312116809,1414087749);return J(V[0],V[1],n)}function de(i,e){if(!he(i,e,V,0))return!1;let n=q(q(i.p[0],e.overlay[0]),e.overlay[0]),t=q(q(i.p[1],e.overlay[1]),e.overlay[1]);for(let r=0;r<4;r++)if(n[r]!==i.p[0][r]||t[r]!==i.p[1][r])return!1;return e.live=!1,!0}function Te(i,e){if(!he(i,e,V,0))return!1;let n=V[0],t=V[1];if(!de(i,e))return!1;let r=J(n,t,i.key),o=q(i.p[0],r.p[0]),s=q(i.p[1],r.p[1]);return i.p[0]=q(i.p[0],o),i.p[1]=q(i.p[1],s),!0}var st=2**31-1;function G(i){if(!i)throw Error("invalid Softspace coordinate");return i}var He=new Uint32Array(2);function x(i,e=He,n=0){return G(Z(i,e,n)),e}function me(i,e,n=0,t=0){let[r,o]=x(i),s=G(fe(i,r^n,o^t,e)),a=G(Ie(i,s));return G(de(i,s)),a}function W(i,e,n,t){let r=G(fe(i,e,n,t));G(Te(i,r))}var K=class i{static resident(){return new i(new WebAssembly.Memory({initial:768,maximum:768,shared:!0}))}constructor(e=null){this.memory=e,this.top=64,this.origin=this.bind(J(0,0,9810)),this.aperture=this.child(this.origin,1),this.paper=this.child(this.origin,2),this.navigation=this.child(this.paper,1),this.cursor=this.child(this.paper,2),this.stage=this.child(this.origin,3),this.programs=[1,2,3].map(t=>this.child(this.stage,t)),this.sources=this.programs.map(t=>this.child(t,1)),this.sources.push(this.child(this.programs[1],2),this.child(this.stage,4));let n=this.child(this.stage,5);this.programs.push(n),this.fluidSeal=this.child(n,1),this.intent=this.child(this.stage,6),this.contacts=this.take(Float32Array,224),this.section=this.take(Float64Array,41),this.edition=this.child(this.origin,4),this.shell=this.child(this.origin,5)}bindShell(e,n){let[t,r]=x(this.shell),o=e>>>0,s=n>>>0;t^o|r^s&&W(this.shell,t^o,r^s,5)}sealEdition(e,n){if(x(this.edition)[1]||!n)throw Error("Duplicate edition");W(this.edition,e,n,4)}take(e,n){if(!this.memory)return new e(n);let t=this.top+7&-8,r=t+n*e.BYTES_PER_ELEMENT;if(r>65536)throw Error("Site page overflow");return this.top=r,new e(this.memory.buffer,t,n)}bind(e){if(this.memory)for(let n=0;n<2;n++){let t=this.take(Uint32Array,4);t.set(e.p[n]),Object.defineProperty(e.p,n,{get:()=>t,set:r=>t.set(r)})}return e}child(e,n,t=0,r=0){return this.bind(me(e,n,t,r))}imageRoot(e){if(e===1)return this.sources[0];if(e===6)return this.fluidSeal;throw Error("Unknown compiled member")}admitImage(e,n,t){let r=this.imageRoot(e),[o,s]=x(r);if(o||s||!t)throw Error("Image already admitted");W(r,n,t,e)}checkImage(e,n,t){let[r,o]=x(this.imageRoot(e));if(!o||o!==t||r!==n)throw Error("Wrong compiled edition");return this.contacts}publishSource(e,n,t){let r=this.sources[e-1],[o,s]=x(r);if(e===1||o||s||!t||n<65536||n+t>28*65536)throw Error("Invalid site member");for(let a of this.sources){if(a===this.sources[0])continue;let[c,u]=x(a);if(u&&n<c+u&&c<n+t)throw Error("Overlapping site members")}W(r,n,t,e)}source(e,n,t){let[r,o]=x(this.sources[e-1]);if(e===1||!o||n!==r||t!==o)throw Error("Wrong site member");return new Uint8Array(this.memory.buffer,r,o)}requestStage(e){let[n,t]=x(this.intent),r=n+1>>>0;return W(this.intent,n^r,t^e,6),r}requested(e,n){let[t,r]=x(this.intent);return e===t&&r===n}activeStage(){return x(this.stage)[1]}enterStage(e){let[n,t]=x(this.stage);if(t||!this.programs[e-1])throw Error("Stage already open");let r=n+1>>>0;W(this.stage,n^r,e,3);let o=this.programs[e-1],[s]=x(o);return W(o,s^r,0,e),r}leaveStage(){let e=x(this.stage)[1];e&&W(this.stage,0,e,3)}resumeStage(e,n){let[t,r]=x(this.stage),o=this.programs[e-1];return!o||r||t!==n||x(o)[0]!==n?!1:(W(this.stage,0,e,3),!0)}navigate(e){let[n,t]=x(this.navigation),r=n+1>>>0;return W(this.navigation,n^r,t^e,1),r}owns(e,n){let[t,r]=x(this.navigation);return t===e&&r===n}position(){return x(this.cursor)[0]}seek(e,n){let[t,r]=x(this.cursor);(e!==t||n!==r)&&W(this.cursor,t^e,r^n,2)}},se=class{constructor(e=new K){let n=e.child(e.aperture,1),t=e.child(e.aperture,2);this.state=e.take(Float64Array,5),this.state.set([0,.43,0,0,-99e3]),this.words=new Uint32Array(this.state.buffer,this.state.byteOffset,10),this.roots=Array.from(this.state,(r,o)=>e.child(o<2?n:t,o+1,this.words[2*o],this.words[2*o+1])),this.grip=e.child(n,3),this.anchor=[1,2].map(r=>e.child(this.grip,r)),this.delta=this.roots.slice(0,2).map(r=>e.child(r,1)),this.next=e.take(Float64Array,5),this.bits=new Uint32Array(this.next.buffer,this.next.byteOffset,10),this.journal=e.memory?e.take(Uint8Array,61440):null,this.patch=e.take(Uint32Array,9),this.payload=e.take(Uint8Array,29),this.used=this.count=this.revision=this.wordCount=0,this.extra=[]}append(e){let n=this.payload,t=1;n[0]=0;for(let r=0;r<e.length;r+=3){n[0]|=1<<e[r];let o=t++;n[o]=0;for(let s=0;s<8;s++){let a=e[r+1+(s>>2)]>>>8*(s&3)&255;a&&(n[o]|=1<<s,n[t++]=a)}}n[t]=t+1,t++,this.journal&&!this.extra.length&&this.used+t<=this.journal.length?(this.journal.set(n.subarray(0,t),this.used),this.used+=t):this.extra.push(n.slice(0,t)),this.count++,this.revision++,this.wordCount+=1+2*(e.length/3)}unpack(e,n){let t=n,r=0,o=e[t++];for(let s=0;s<5;s++)if(o&1<<s){let a=e[t++];this.patch[r++]=s,this.patch[r]=this.patch[r+1]=0;for(let c=0;c<8;c++)a&1<<c&&(this.patch[r+(c>>2)]|=e[t++]<<8*(c&3));r+=2}if(e[t]!==t-n+1)throw Error("Damaged optical input");return this.patch.subarray(0,r)}*records(){for(let e=0;e<this.used;){let n=e,t=this.journal[e++];for(let r=0;r<5;r++)if(t&1<<r){let o=this.journal[e++];for(;o;)o&=o-1,e++}if(this.journal[e++]!==e-n)throw Error("Damaged gesture");yield this.journal.subarray(n,e)}yield*this.extra}get changes(){return Array.from(this.records())}set(e,n,t,r){let[o,s]=x(e);o^n|s^t&&W(e,o^n,s^t,r)}press(e,n,t,r,o,s){if(x(this.grip)[1])return!1;this.next[0]=n,this.next[1]=t;for(let c=0;c<2;c++)this.set(this.anchor[c],this.bits[2*c],this.bits[2*c+1],c+1);this.set(this.grip,e,r?1:2,3);let a=Math.min(.455*o.width,.3*o.height);return a&&this.pulse((n-o.left-.5*o.width)/a,(.414*o.height-t+o.top)/a,s),!0}move(e,n,t,r=.009){let[o,s]=x(this.grip);if(!s||o!==e>>>0)return!1;for(let u=0;u<2;u++)x(this.anchor[u],this.bits,2*u);let a=n-this.next[0],c=t-this.next[1];if(s!==3){if(Math.hypot(a,c)<(s===1?7:2))return!1;this.set(this.grip,e,3,3)}for(let u=0;u<2;u++)x(this.roots[u],this.bits,2*u);this.next[0]+=a*r,this.next[1]+=c*r;for(let u=0;u<2;u++){let[f,v]=x(this.roots[u]);this.set(this.delta[u],f^this.bits[2*u],v^this.bits[2*u+1],1)}return!0}release(e,n=!0){let[t,r]=x(this.grip);if(!r||e!==void 0&&t!==e>>>0)return!1;r===3&&n&&(this.decode(),this.next[0]=this.state[0],this.next[1]=this.state[1],this.commit(0,2));for(let o=0;o<2;o++)this.set(this.delta[o],0,0,1),this.set(this.anchor[o],0,0,o+1);return this.set(this.grip,0,0,3),!0}decode(){for(let e=0;e<5;e++)x(this.roots[e],this.words,e*2);if(x(this.grip)[1]===3)for(let e=0;e<2;e++){let[n,t]=x(this.delta[e]);this.words[2*e]^=n,this.words[2*e+1]^=t}return this.state}commit(e,n){let t=0;for(let o=e;o<n;o++){let[s,a]=x(this.roots[o]),c=s^this.bits[2*o],u=a^this.bits[2*o+1];(c||u)&&(this.patch[t++]=o,this.patch[t++]=c,this.patch[t++]=u)}if(!t)return;let r=this.patch.subarray(0,t);this.apply(r),this.append(r)}apply(e){for(let n=0;n<e.length;n+=3){let t=e[n];W(this.roots[t],e[n+1],e[n+2],t+1),x(this.roots[t],this.words,2*t)}}pack(){let e=new Uint32Array(this.wordCount),n=0;for(let t of this.records()){let r=this.unpack(t,0),o=n++;for(let s=0;s<r.length;s+=3)e[o]|=1<<r[s],e[n++]=r[s+1],e[n++]=r[s+2]}return e}reopen(e){if(this.count)return!1;let n=this.words.slice(),t=new Float64Array(n.buffer);if(!(e instanceof Uint32Array))return!1;let r=[];for(let o=0;o<e.length;){let s=e[o++],a=[];if(!s||s>31||s&3&&s&28)return!1;for(let c=0;c<5;c++)if(s&1<<c){if(o+2>e.length||!(e[o]|e[o+1])||(n[c*2]^=e[o],n[c*2+1]^=e[o+1],!Number.isFinite(t[c])))return!1;a.push(c,e[o++],e[o++])}r.push(Uint32Array.from(a))}for(let o of r)this.apply(o),this.append(o);return!0}rewind(){if(!this.count)return;let e;if(this.extra.length)e=this.unpack(this.extra.pop(),0);else{let n=this.used-this.journal[this.used-1];e=this.unpack(this.journal,n),this.used=n}this.apply(e),this.count--,this.revision++,this.wordCount-=1+2*(e.length/3)}pulse(e,n,t){this.next[2]=e,this.next[3]=n,this.next[4]=t,this.commit(2,5)}turn(e,n){this.next[0]=e,this.next[1]=n,this.commit(0,2)}observe(e,n){let t=this.decode();n[0]=t[2],n[1]=t[3],n[2]=Math.max(0,(e-t[4])*.001)}};var Oe="./apex-boot-f659f50576d1.mjs",We="./apex-radiance-c3975066f88b.mjs",pe=class{constructor(e){this.basis=e?e.take(Float64Array,84):new Float64Array(84),this.modes=e?e.take(Float64Array,7):new Float64Array(7);for(let n=0;n<12;n++)for(let t=0;t<7;t++)this.basis[n*7+t]=Math.cos(2*Math.PI*(n-10)*t/12)}flux(e,n,t,r,o){for(let s=0;s<7;s++){let a=2*s+1,c=a*(e-3300)%22500;this.modes[s]=1/(a*a)*Math.sin(2*Math.PI*(c<0?c+22500:c)/22500)}for(let s=0;s<12;s++){let a=0;for(let c=0;c<7;c++)a+=this.basis[s*7+c]*this.modes[c];n[s]=a/1.198046575961994}if(r&&r[2]>=0){let s=r[2],a=Math.atan2(r[1],r[0])+.23-o,u=(.12+.065*Math.min(1,Math.hypot(r[0],r[1])))*Math.exp(-2.35*s);for(let f=1;f<=6;f++)this.modes[f]=u*(f===6?.5:1)*Math.cos(2*Math.sin(Math.PI*f/12)*s*9);for(let f=0;f<12;f++){let v=(f+.5)*Math.PI/6-a,y=0;for(let g=1;g<=6;g++)y+=this.modes[g]*Math.cos(g*v);n[f]+=y}}for(let s=0;s<12;s++)t[s]=2.488033871712585*(n[s]-n[(s+1)%12])}},qe=`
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
}`,be=class{constructor(e=new K){let n=this.port=e.take(Float32Array,33);this.screen=n.subarray(0,2),this.view=n.subarray(2,6),this.pulse=n.subarray(6,9),this.charges=n.subarray(9,21),this.fluxes=n.subarray(21,33),this.solver=new pe(e),this.visit=new se(e)}at(e,n,t,r,o,s){let{visit:a,screen:c,view:u,pulse:f}=this;a.observe(e,f);let v=s?0:e*.001,y=o&&a.state[4]>=0&&e>=a.state[4]&&1.6*f[2]<=Math.hypot(f[0],f[1])+3.77/(3.85-1)+1;return y||(f[2]=-1),this.solver.flux(v*750,this.charges,this.fluxes,f,a.state[0]+v*.025),c[0]=n,c[1]=t,u[0]=(a.state[0]+v*.025)%(2*Math.PI),u[1]=(a.state[1]+.12*Math.sin(.19*v))%(2*Math.PI),u[2]=v,u[3]=r,y}};function De(i){let e=performance.timeOrigin,n=window.history;if(!n||!Number.isFinite(e))return{offset:0,save(){}};let t="aqOpticalVisit1",r=e,o,s=!1,a=n.state?.[t];a&&Number.isFinite(a.origin)&&a.origin>0&&a.origin<=e&&i.reopen(a.words)&&(r=a.origin,o=i.revision,s=!0);function c(){i.release();let u=i.revision;try{let f=n.state;if(s&&(f?.[t]?.origin!==r||u===o)||f!==null&&Object.getPrototypeOf(f)!==Object.prototype)return;n.replaceState({...f,[t]:{origin:r,words:i.pack()}},""),o=u,s=!0}catch(f){console.warn("Visit entry unavailable",f.name)}}return s||c(),document.addEventListener("click",u=>{let f=u.target.closest?.("a[href]");f&&(f.origin!==location.origin||f.pathname!==location.pathname)&&c()},!0),{offset:e-r,save:c}}function je(){let i=globalThis.crossOriginIsolated&&typeof SharedArrayBuffer<"u"&&document.querySelector?.(".aq-launch a[data-stage]"),e=i?K.resident():new K,n,t=document.getElementById("aq-index");t?.addEventListener("click",d=>{d.target.closest("a")&&t.matches(":popover-open")&&t.hidePopover()});let r=document.getElementById("aq-hero-canvas"),o=document.getElementById("aq-reading"),s=new be(e),a=r.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,depth:!1,antialias:!1}),c,{visit:u}=s,f=!0,v=0,y=De(u),g=!0,A=!1,P=()=>e.activeStage()!==0||A||!f||document.hidden||!!t?.matches(":popover-open"),w=ke(e,o,a),L=Me(r.parentElement),U=matchMedia("(prefers-reduced-motion: reduce)");function R(){w.context(),a&&(c=Ae(a,qe,e,me))}let N=a?null:r.getContext("2d"),C,D,S=!1;N&&(r.style.mixBlendMode="plus-lighter");function _(d,k=Q.read(r)){v=0;let I=U.matches||!a;if(P()||I&&!g)return;if(a){if(a.isContextLost())return;if(!c.ready()){O();return}}g=!1;let{width:X,height:m,dpr:l}=k,h=a?Q.project(r,k):k,p=h.width,b=h.height;if(!p||!b)return;r.width!==p&&(r.width=p),r.height!==b&&(r.height=b),w.before(d,p,b,I);let E=performance.now();if(s.at(d+y.offset,X,m,l,!0,U.matches),a){if(h.width!==X||h.height!==m){let B="circle(min(52vw,35lvh) at "+100*(X*.5-h.x)/p+"% "+100*(m*.414-h.y)/b+"%)";r.style.clipPath!==B&&(r.style.clipPath=B)}else r.style?.clipPath&&(r.style.clipPath="");if(!c.present(s,h)){w.after(d,performance.now()-E,!0);return}}else if(N){if(!p||!b)return;if(!D){S||(S=!0,import(We).then(B=>{D=B.radiance,M()}).catch(()=>{S=!1}));return}(!C||C.width!==p||C.height!==b)&&(C=N.createImageData(p,b)),D(C,s.port),N.putImageData(C,0,0)}w.after(d,performance.now()-E,I),I||O()}function O(){!v&&!P()&&(v=Q.request(r,_))}function M(){g=!0,O()}function z(){w.reset(),v&&Q.cancel(v),v=0,u.release()}function F(){P()?z():M()}let j;r.addEventListener("pointerdown",d=>{if(d.button!==0||!d.isPrimary)return;let k=Q.rect(r);u.press(d.pointerId,d.clientX,d.clientY,d.pointerType==="touch",k,performance.now()+y.offset)&&(j=2*Math.PI/Math.max(1,Math.min(.91*k.width,.6*k.height)),d.cancelable&&d.preventDefault(),r.setPointerCapture(d.pointerId),M())}),r.addEventListener("pointermove",d=>{u.move(d.pointerId,d.clientX,d.clientY,j)&&(r.hasPointerCapture(d.pointerId)||r.setPointerCapture(d.pointerId),M())});for(let d of["pointerup","pointercancel","lostpointercapture"])r.addEventListener(d,k=>{u.release(k.pointerId,d==="pointerup")&&M()});r.addEventListener("webglcontextlost",d=>{d.preventDefault(),z()}),r.addEventListener("webglcontextrestored",()=>{R(),M()}),t?.addEventListener("beforetoggle",d=>{d.newState==="open"&&z()}),t?.addEventListener("toggle",F),document.addEventListener("visibilitychange",()=>{document.hidden&&!e.activeStage()&&y.save(),F()}),addEventListener("pagehide",()=>{e.activeStage()||y.save(),A=!0,z()}),addEventListener("pageshow",d=>{d.persisted&&(A=!1,F())});for(let d of["contextmenu","selectstart"])r.addEventListener(d,k=>k.preventDefault());if(U.addEventListener("change",()=>{z(),M()}),new IntersectionObserver(d=>{let k=d.at(-1),I=k.isIntersecting&&k.intersectionRatio>0;I!==f&&(f=I,F())}).observe(r),window.visualViewport?.addEventListener("resize",M,{passive:!0}),window.visualViewport?.addEventListener("scroll",M,{passive:!0}),new ResizeObserver(()=>{let d=devicePixelRatio||1;(r.width!==Math.round(r.clientWidth*d)||r.height!==Math.round(r.clientHeight*d))&&M()}).observe(r),R(),O(),typeof location<"u"||document.getElementById?.("paper")){let d=i?document.querySelector?.("meta[name=aq-edition]"):null,k=import(Oe).then(({openPaper:I,enterSite:X})=>(n=I(e),X(e,m=>{if(m||n?.(),L(m),m)z();else{let l=Q.rect(r);f=l.bottom>0&&l.top<innerHeight,F()}}),e.ready));d&&(globalThis.__aquariusAdmission=k.then(I=>I?Number(d.dataset.bytes):void 0)),k.catch(()=>{})}}typeof document<"u"&&je();export{se as OpticalVisit,be as Projection,pe as RingModesSolver,K as Site,qe as radiance};

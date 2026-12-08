const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/cad-viewer-BsvK12ok.js","assets/r3f-j7Sdz6P1.js","assets/three-QkpdyY8t.js"])))=>i.map(i=>d[i]);
import{r as F,a as Ys,j as O,u as Yn,O as Cr,C as Lr,_ as Or}from"./r3f-j7Sdz6P1.js";import{$ as $e,a0 as Ne,aD as xe,G as Is,u as ft,a9 as he,Y as lt,ab as fs,ac as gs,ad as bs,ae as _e,ay as Dr,az as Er,J as ze,K as oe,aA as Xe,z as es,b3 as Se,M as qt,D as Ie,A as Jt,f as s,F as Rt,N as ae,b4 as dn,b5 as ve,ak as re,ah as Xt,B as Ze,aw as ho,m as Lt,Q as $t,s as kt,aB as Le,o as wt,aj as We,V as Yt,ao as ss,n as It,v as Z,aC as Hs,g as Ht,al as Ko,k as ne,d as Et,U as Ue,l as zt,t as Kt,I as ue,b6 as Cs,j as le,r as ts,a2 as wn,b7 as Fr,q as Ls,p as se,i as je,ai as xo,ax as Yo,w as Ge,T as Gr,W as Zo,b8 as kr,b as Nr,X as An,Z as Ro,O as Wr,c as As,C as rs,e as Ur,b9 as jr,ba as eo,bb as zr,a8 as Zn,h as ms,aa as Ae,aI as mo,bc as Ut,y as vn,bd as qr,be as Eo,bf as be,H as $r,E as Vr,a_ as Hr,am as Jr,an as Qr,bg as Xr,ap as Kr,aq as Yr,av as Zr,au as ta,aE as Ps,aZ as ea,bh as sa,aU as oa,ar as na}from"./three-QkpdyY8t.js";import{H as ye,R as jt,G as Sn,e as ra,f as yt,g as Vt,h as hn,N as ht,i as Os,j as ps,k as aa,m as Pn,n as us,O as Ts,o as Me,V as _o,q as ia,r as ca,t as la,w as we,x as Mo,y as mn,z as po,B as Je,C as Be,D as Zs,E as so,F as Fo,I as ua,J as Tn,K as Bn,L as Go,M as In,P as da,Q as Ee,U as ha,W as wo,X as ma,Y as Te,Z as Re,_ as Cn,$ as pa,a0 as Ln,a1 as as,a2 as oo,a3 as fa,a4 as tr,a5 as ga,a6 as ko,a7 as ba,a8 as ya,a9 as xa,aa as Ra,u as at,ab as _a,ac as er,ad as Js,ae as Ma,af as no,ag as pn,ah as sr,ai as tn,aj as Oe,a as Gt,ak as Ke,al as No,am as wa,an as Aa,ao as va,ap as Ao,aq as Sa,ar as Pa,as as Ta,at as Wo,au as Ba,av as Ia,aw as Ca,ax as La,ay as Oa,az as Da,aA as On,aB as Dn,aC as Ea,aD as Fa,aE as Ga,v as ks}from"./cad-viewer-BsvK12ok.js";const ro=1024*1024,ka=250,Na=100,Wa=3;function or(i){if(typeof navigator>"u"&&i===void 0)return!1;const t=typeof navigator<"u"&&navigator.userAgent||"",a=/Mobi|Android|iPhone|iPad|iPod/i.test(t),r=typeof window<"u"&&window.innerWidth<=820&&("ontouchstart"in window||typeof navigator<"u"&&navigator.maxTouchPoints>0);return a||r}function En(i){return typeof i=="number"&&Number.isFinite(i)&&i>0?i:void 0}function Ua(){if(typeof window>"u"||typeof window.matchMedia!="function")return!1;try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}}async function ja(){if(typeof navigator>"u")return!1;const i=navigator;if(i.connection?.saveData)return!0;if(typeof i.getBattery!="function")return!1;try{const t=await Promise.race([i.getBattery(),new Promise(r=>setTimeout(()=>r(null),ka))]);return t?t.charging===!1&&typeof t.level=="number"&&Number.isFinite(t.level)&&t.level<=.25:!1}catch{return!1}}function za(i){const t=typeof i.deviceMemoryGb=="number"&&Number.isFinite(i.deviceMemoryGb)&&i.deviceMemoryGb>0?i.deviceMemoryGb:void 0,a=Number.isFinite(i.hardwareConcurrency)&&i.hardwareConcurrency>0?i.hardwareConcurrency:4,r=Number.isFinite(i.dpr)&&i.dpr>0?i.dpr:1,e=En(i.maxStorageBufferBindingSize),n=En(i.maxComputeInvocationsPerWorkgroup),o=i.isFallbackAdapter||e!==void 0&&e<128*ro||n!==void 0&&n<256,d=t!==void 0&&t<=4,c=t!==void 0&&t<=2,g=a<=4,m=a<=2,u=i.reducedMotion||i.batterySaver||i.saveData,b=!i.hasWebGPU||i.mobile||o||d||g||u;let l=i.hasWebGPU?36:12;i.hasWebGPU&&!i.isFallbackAdapter&&(e!==void 0&&(e>=256*ro?l+=12:e>=128*ro?l+=7:l-=6),n!==void 0&&(n>=512?l+=8:n>=256?l+=4:l-=6)),t!==void 0?t>=8?l+=18:t>=4?l+=8:l-=8:l+=i.mobile?4:10,a>=8?l+=16:a>=6?l+=10:a>=4?l+=4:l-=8,r>=3?l-=8:r>2&&(l-=4),i.mobile&&(l-=22),i.isFallbackAdapter&&(l-=24),u&&(l-=20),l=Math.max(0,Math.min(100,Math.round(l)));const p=b||l<62?"low":"medium";let y="high";u||c||m||i.isFallbackAdapter?y="low":(!i.hasWebGPU||i.mobile||d||o)&&(y="medium");const h=e===void 0?"n/a":`${Math.round(e/ro)}MiB`;return{tier:p,maxAutoTier:y,preferWebGPU:i.hasWebGPU&&!i.isFallbackAdapter,score:l,lowEnd:b,reducedMotion:i.reducedMotion,batterySaver:i.batterySaver||i.saveData,reason:`webgpu=${i.hasWebGPU} fallback=${i.isFallbackAdapter} storage=${h} invocations=${n??"n/a"} mem=${t??"n/a"}GB cores=${a} dpr=${r.toFixed(2)} mobile=${i.mobile} reducedMotion=${i.reducedMotion} batterySaver=${i.batterySaver||i.saveData}`}}async function qa(){const i=typeof window<"u"?new URLSearchParams(window.location.search):null,t=i?.get("tier"),a=i?.get("backend");let r=null;if(a!=="webgl2"&&typeof navigator<"u"&&"gpu"in navigator)try{const m=navigator.gpu;r=m?await m.requestAdapter():null}catch{r=null}const e=!!r&&a!=="webgl2",n=or(),o=Ua(),d=await ja(),c=typeof navigator<"u"?navigator:void 0,g=za({hasWebGPU:e,isFallbackAdapter:!!r?.isFallbackAdapter,mobile:n,deviceMemoryGb:c?.deviceMemory,hardwareConcurrency:c?.hardwareConcurrency??4,dpr:typeof window<"u"&&window.devicePixelRatio||1,maxStorageBufferBindingSize:r?.limits?.maxStorageBufferBindingSize,maxComputeInvocationsPerWorkgroup:r?.limits?.maxComputeInvocationsPerWorkgroup,reducedMotion:o,batterySaver:d,saveData:!!c?.connection?.saveData});return t==="high"||t==="medium"||t==="low"?{...g,tier:t,maxAutoTier:t,preferWebGPU:a==="webgl2"?!1:e,score:t==="high"?100:t==="medium"?60:25,reason:`query override tier=${t} (${g.reason})`}:g}const is=["low","medium","high"],$a=2,cs=.6,Fn=.15;class Va{isMobile;ewmaMs=16.67;lowAccumSec=0;highAccumSec=0;cooldownSec=0;reportAccumSec=0;warmupRemainingSec=$a;ignoreNextVisibleDelta=!1;dprScaleValue=1;consecutiveSlowFrames=0;constructor(t,a=1){this.isMobile=t??or(),this.dprScaleValue=Math.max(cs,Math.min(1,a))}get dprScale(){return this.dprScaleValue}get slowFrameStreak(){return this.consecutiveSlowFrames}markHiddenOrPaused(){this.ignoreNextVisibleDelta=!0,this.lowAccumSec=0,this.highAccumSec=0,this.consecutiveSlowFrames=0}resetAfterResume(){this.ignoreNextVisibleDelta=!0,this.consecutiveSlowFrames=0,this.lowAccumSec=0,this.highAccumSec=0,this.ewmaMs=16.67,this.cooldownSec=4,this.warmupRemainingSec=1}handleDeviceLost(t,a,r,e){this.consecutiveSlowFrames=0,this.lowAccumSec=0,this.highAccumSec=0,this.cooldownSec=10,this.dprScaleValue=cs,r?.(cs),t!=="low"&&a("low"),e?.("device-lost")}step(t,a,r,e,n,o,d){if(typeof document<"u"&&document.hidden){this.markHiddenOrPaused();return}if(this.ignoreNextVisibleDelta||!Number.isFinite(t)||t<=0){this.ignoreNextVisibleDelta=!1,this.lowAccumSec=0,this.highAccumSec=0,this.reportAccumSec=0,this.consecutiveSlowFrames=0;return}if(t*1e3>Na){if(this.consecutiveSlowFrames++,this.consecutiveSlowFrames>=Wa){this.consecutiveSlowFrames=0,this.lowAccumSec=0,this.highAccumSec=0;const f=is.indexOf(a),A=f>0,v=this.dprScaleValue>cs+.001;if(A||v){const T=A?is[f-1]:a;v&&(this.dprScaleValue=cs,o?.(this.dprScaleValue)),A&&e(T),this.cooldownSec=8,d?.onWatchdogStepDown?.(T,this.dprScaleValue)}else d?.onWatchdogPause?.("slow-frames");return}}else this.consecutiveSlowFrames=0;const m=Math.min(Math.max(t,.001),.25),u=m*1e3;this.ewmaMs=this.ewmaMs*.92+u*.08;const b=1e3/this.ewmaMs;if(this.reportAccumSec+=m,this.reportAccumSec>=.45&&(this.reportAccumSec=0,n(Math.round(b))),this.warmupRemainingSec>0){this.warmupRemainingSec=Math.max(0,this.warmupRemainingSec-m),this.lowAccumSec=0,this.highAccumSec=0;return}if(r){this.lowAccumSec=0,this.highAccumSec=0;return}if(this.cooldownSec>0){this.cooldownSec=Math.max(0,this.cooldownSec-m),this.lowAccumSec=0,this.highAccumSec=0;return}const l=this.isMobile?25:44,p=this.isMobile?38:57,y=is.indexOf(d?.maxAutoTier??"high"),h=o!==void 0&&this.dprScaleValue>cs+.001,w=o!==void 0&&this.dprScaleValue<.999;if(b<l){this.lowAccumSec+=m,this.highAccumSec=0;const f=h?1.25:2.5;if(this.lowAccumSec>=f){if(h&&o){const A=Math.max(cs,this.dprScaleValue-Fn);this.dprScaleValue=Math.round(A*100)/100,o(this.dprScaleValue),this.cooldownSec=2}else{const A=is.indexOf(a);A>0&&(e(is[A-1]),this.cooldownSec=5.5)}this.lowAccumSec=0}}else if(b>p){this.highAccumSec+=m,this.lowAccumSec=0;const f=w?4:6;if(this.highAccumSec>=f){if(w&&o){const A=Math.min(1,this.dprScaleValue+Fn);this.dprScaleValue=Math.round(A*100)/100,o(this.dprScaleValue),this.cooldownSec=3}else{const A=is.indexOf(a);A>=0&&A<y&&(e(is[A+1]),this.cooldownSec=6.5)}this.highAccumSec=0}}else this.lowAccumSec=Math.max(0,this.lowAccumSec-m*.5),this.highAccumSec=Math.max(0,this.highAccumSec-m*.5)}}function Uo(i,t,a=96,r=48,e="full",n=!1){const o=e==="lower"?Math.PI*.5:0,d=e==="upper"?Math.PI*.5:Math.PI,c=e==="full"?r:Math.max(12,Math.floor(r/2)),g=[],m=[],u=[],b=[];for(let y=0;y<=c;y++){const h=y/c,w=o+(d-o)*h,f=Math.sin(w),A=Math.cos(w);for(let v=0;v<=a;v++){const T=v/a,P=yt*T,G=Math.cos(P),k=Math.sin(P),M=i*f*G,x=i*f*k,U=t*A;g.push(M,x,U);let R=M/(i*i),C=x/(i*i),S=U/(t*t);const E=Math.hypot(R,C,S)||1,B=n?-1:1;R=B*R/E,C=B*C/E,S=B*S/E,m.push(R,C,S),u.push(T,1-h)}}const l=a+1;for(let y=0;y<c;y++)for(let h=0;h<a;h++){const w=y*l+h,f=w+l,A=f+1,v=w+1;n?b.push(w,v,f,f,v,A):b.push(w,f,v,f,A,v)}const p=new $e;return p.setAttribute("position",new xe(g,3)),p.setAttribute("normal",new xe(m,3)),p.setAttribute("uv",new xe(u,2)),p.setIndex(b),p.computeBoundingSphere(),p}function Gn(i,t=96,a=48,r=!1){if(!r)return Uo(jt,ye,t,a,i,!1);const e=Uo(jt,ye,t,a,i,!1),n=Uo(jt-Sn,ye-Sn,t,a,i,!0),o=e.getAttribute("position").array,d=e.getAttribute("normal").array,c=e.getAttribute("uv").array,g=e.getIndex().array,m=n.getAttribute("position").array,u=n.getAttribute("normal").array,b=n.getAttribute("uv").array,l=n.getIndex().array,p=o.length/3,y=new Float32Array(o.length+m.length),h=new Float32Array(d.length+u.length),w=new Float32Array(c.length+b.length);y.set(o,0),y.set(m,o.length),h.set(d,0),h.set(u,d.length),w.set(c,0),w.set(b,c.length);const f=new Uint32Array(g.length+l.length);f.set(g,0);for(let v=0;v<l.length;v++)f[g.length+v]=l[v]+p;e.dispose(),n.dispose();const A=new $e;return A.setAttribute("position",new Ne(y,3)),A.setAttribute("normal",new Ne(h,3)),A.setAttribute("uv",new Ne(w,2)),A.setIndex(new Ne(f,1)),A.computeBoundingSphere(),A}function Ha(i,t=64,a=112){const r=[],e=[],n=[],o=[],d=[];for(let m=0;m<=t;m++){const u=m/t,b=yt*u,l=.5-i*Math.cos(b),p=Math.sqrt(l),y=i*Math.sin(b)/p,h=jt*p,w=ye*y,f=1-2*l-y*y,A=-2*l*y;for(let v=0;v<=a;v++){const T=v/a,P=yt*T,G=Math.cos(P),k=Math.sin(P),M=h*G,x=h*k;r.push(M,x,w);const U=-f*(2*M/(jt*jt)),R=-f*(2*x/(jt*jt)),C=-A/ye,S=Math.hypot(U,R,C)+1e-12;e.push(U/S,R/S,C/S),n.push(T,u),o.push(f)}}const c=a+1;for(let m=0;m<t;m++)for(let u=0;u<a;u++){const b=m*c+u,l=b+c,p=l+1,y=b+1;d.push(b,l,y,l,p,y)}const g=new $e;return g.setAttribute("position",new xe(r,3)),g.setAttribute("normal",new xe(e,3)),g.setAttribute("uv",new xe(n,2)),g.setAttribute("aVzHat",new xe(o,1)),g.setIndex(d),g.computeBoundingSphere(),g}function kn(i,t=256,a=18){const r=[],e=[],n=[],o=[];for(let g=0;g<=t;g++){const m=g/t,u=yt*m,b=Math.cos(u),l=Math.sin(u);for(let p=0;p<=a;p++){const y=p/a,h=yt*y,w=Math.cos(h),f=Math.sin(h),A=ra+i*w,v=i*f;r.push(A*b,A*l,v),e.push(w*b,w*l,f),n.push(m,y)}}const d=a+1;for(let g=0;g<t;g++)for(let m=0;m<a;m++){const u=g*d+m,b=u+d,l=b+1,p=u+1;o.push(u,b,p,b,l,p)}const c=new $e;return c.setAttribute("position",new xe(r,3)),c.setAttribute("normal",new xe(e,3)),c.setAttribute("uv",new xe(n,2)),c.setIndex(o),c.computeBoundingSphere(),c}function Ja(i){let t=i>>>0;return()=>{t=t+1831565813|0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}function jo(i){const t=Math.max(1e-7,i()),a=i();return Math.sqrt(-2*Math.log(t))*Math.cos(yt*a)}function Qa(i){const t=Math.max(2,i-1),a=[],r=[],e=[];for(let o=0;o<=t;o++){const d=o/t;a.push(d,-1,0),r.push(d,0),a.push(d,1,0),r.push(d,1)}for(let o=0;o<t;o++){const d=o*2;e.push(d,d+1,d+2,d+2,d+1,d+3)}const n=new $e;return n.setAttribute("position",new xe(a,3)),n.setAttribute("uv",new xe(r,2)),n.setIndex(e),n}class Xa{group=new Is;tier;totalTrails;flowCount;twinCount;bundle;tableTex;vesselOffsetTex;vesselOffsetData;mesh;material;unitGeo;uTimeSec=ft(17.5);uSlabWeight=ft(0);uViewDirXY=ft(new he(1,0));uCameraLocalPos=ft(new lt(25.8,.5,-.2));uExplode=ft(0);uPoleMode=ft(0);uFocusVesselLocal=ft(new lt(Vt,0,0));uFocusAttenWeight=ft(0);parityCount=128;paritySeedData;parityOutAttr;paritySeedAttr;parityComputeNode;uParityTime=ft(17.5);constructor(t,a){this.tier=t,this.bundle=hn(2048);const r=ps[t],e=this.bundle.tableSize,n=new Float32Array(e*6*4);for(let h=0;h<6;h++){const w=h*e;for(let f=0;f<e;f++){const A=this.bundle.inverseTables[w+f],v=(f+1)%e;let T=this.bundle.inverseTables[w+v];v===0&&(T+=yt);const P=(w+f)*4;n[P]=A,n[P+1]=T,n[P+2]=h<5?this.bundle.shellA[h]:this.bundle.twinSolver.a,n[P+3]=h<5?this.bundle.shellPeriod[h]:this.bundle.twinPeriod}}this.tableTex=new fs(n,e,6,gs,bs),this.tableTex.minFilter=_e,this.tableTex.magFilter=_e,this.tableTex.wrapS=Dr,this.tableTex.wrapT=Er,this.tableTex.generateMipmaps=!1,this.tableTex.needsUpdate=!0,this.vesselOffsetData=new Float32Array(ht*4);for(let h=0;h<ht;h++)this.vesselOffsetData[h*4+3]=Os(h);this.vesselOffsetTex=new fs(this.vesselOffsetData,ht,1,gs,bs),this.vesselOffsetTex.minFilter=_e,this.vesselOffsetTex.magFilter=_e,this.vesselOffsetTex.generateMipmaps=!1,this.vesselOffsetTex.needsUpdate=!0;const o=r.flowPerVessel/12e3,d=Ja(20261128),c=[],g=[];let m=0;for(let h=0;h<ht;h++)for(let w=0;w<5;w++){const f=Math.max(16,Math.round(la[w]*o)),A=Math.floor(f*.85),v=36;for(let T=0;T<f;T++){let P;T<A?P=((Math.floor(d()*v)/v*yt+.14*w+.31*h+jo(d)*.018)%yt+yt)%yt:P=d()*yt;const G=d()*yt,k=Math.max(75e-5,Math.min(.0021,.00118*Math.exp(jo(d)*.18))),M=.7+d()*.6,x=d()*yt;c.push(G,P,k,w),g.push(h,M,x,0),m++}}let u=0;for(let h=0;h<ht;h++){const w=r.twinPairsPerVessel;for(let f=0;f<w;f++){const A=d()*yt,v=d()*yt,T=Math.max(.0016,Math.min(.0036,.0023*Math.exp(jo(d)*.16)));c.push(A,v,T,5),g.push(h,1,0,1),c.push((A+Math.PI)%yt,v,T,5),g.push(h,1,0,1),u+=2}}this.flowCount=m,this.twinCount=u,this.totalTrails=m+u;const b=Qa(r.trailPoints);this.unitGeo=new ze,this.unitGeo.index=b.index,this.unitGeo.setAttribute("position",b.getAttribute("position")),this.unitGeo.setAttribute("uv",b.getAttribute("uv")),this.unitGeo.instanceCount=this.totalTrails;const l=new oe(new Float32Array(c),4),p=new oe(new Float32Array(g),4);this.unitGeo.setAttribute("aSeed0",l),this.unitGeo.setAttribute("aSeed1",p),this.unitGeo.boundingSphere=new Xe(new lt(0,0,0),26),this.material=this.createTrailMaterial(a),this.mesh=new es(this.unitGeo,this.material,this.totalTrails),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2,this.group.add(this.mesh);const y=new Float32Array(this.parityCount*4);for(let h=0;h<this.parityCount;h++){const w=h%5,f=h*3%ht,A=yt*(h+.37)/this.parityCount,v=yt*(h*7%this.parityCount+.53)/this.parityCount;y[h*4+0]=A,y[h*4+1]=v,y[h*4+2]=w,y[h*4+3]=f}this.paritySeedData=y,this.paritySeedAttr=new Se(y,4),this.parityOutAttr=new Se(new Float32Array(this.parityCount*4),4),this.parityComputeNode=this.buildParityComputeNode()}createTrailMaterial(t){const a=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1});a.forceSinglePass=!0;const r=s(this.bundle.tableSize),e=s(1/yt),n=s(this.bundle.twinSolver.sc),o=s(this.bundle.twinSolver.a),d=this.tableTex,c=this.vesselOffsetTex,g=Rt(([p,y,h,w,f,A])=>{const v=p.sub(1).mul(Pn),T=this.uTimeSec.add(v).mul(us),P=w.add(.5).div(6),G=re(d,Xt(s(.5).div(r),P)),k=G.z,M=G.w,x=y.add(s(yt).div(M).mul(T)),R=Ze(Ze(x,s(yt)).add(s(yt)),s(yt)).mul(e).mul(r),C=ho(R),S=R.sub(C),E=C.add(.5).div(r),B=re(d,Xt(E,P)),I=Lt(B.x,B.y,S),z=$t(I),X=kt(I),j=s(.5).sub(k.mul(z)),J=Le(wt(j,s(1e-6))),W=k.mul(X).div(J),Y=o.mul(z),rt=Le(wt(s(.25).sub(Y.mul(Y)),s(1e-6))),et=n.mul(s(1).sub(s(2).mul(Y))).div(rt.mul(2)),st=o.mul(X).div(Le(wt(rt.mul(rt.add(n)),s(1e-6)))),Mt=Lt(j,et,A),tt=Lt(W,st,A),St=Le(wt(Mt,s(1e-6))),At=h.add(T.mul(Ts)),K=St.mul(kt(At)),ot=St.mul($t(At)),N=K.mul(jt),$=ot.mul(jt),L=tt.mul(ye),Q=re(c,Xt(f.add(.5).div(s(ht)),s(.5))),D=Q.w,V=$t(this.uTimeSec.mul(Me).sub(D)),H=s(1).add(V.mul(_o)),mt=N.mul(H),it=$.mul(H),nt=L.mul(H),Pt=$t(D),Ot=kt(D),Ct=Pt.mul(Vt).add(Q.x).add(mt.mul(Pt)).sub(it.mul(Ot)),_=Ot.mul(Vt).add(Q.y).add(mt.mul(Ot)).add(it.mul(Pt)),q=nt.add(Q.z);return We(Ct,_,q,Mt)}),m=ae("aSeed0","vec4"),u=ae("aSeed1","vec4");a.positionNode=Rt(()=>{const p=Yt().x,y=Yt().y.mul(2).sub(1),h=m.x,w=m.y,f=m.z,A=m.w,v=u.x,T=u.w,P=g(p,h,w,A,v,T),G=ss(p.add(.06),s(1)),k=wt(p.sub(.06),s(0)),M=g(G,h,w,A,v,T),x=g(k,h,w,A,v,T),U=this.uCameraLocalPos.sub(P.xyz),R=wt(U.length(),s(2)),C=U.div(R),S=It(M.xyz.sub(x.xyz).add(Z(1e-5,0,0))),E=It(Hs(S,C).add(Z(0,1e-5,0))),B=s(.2).add(s(.8).mul(Ht(wt(p,s(1e-4)),s(1.25)))),I=Lt(s(1),s(1.28),T),z=wt(f.mul(B).mul(I),R.mul(24e-5).mul(B));return P.xyz.add(E.mul(y.mul(z)))})();const b=dn(Rt(()=>{const p=Yt().x,y=m.x,h=m.y,w=m.w,f=u.x,A=u.y,v=u.z,T=u.w,P=p.sub(1).mul(Pn),G=this.uTimeSec.add(P).mul(us),k=w.add(.5).div(6),M=re(d,Xt(s(.5).div(r),k)),x=M.z,U=M.w,R=y.add(s(yt).div(U).mul(G)),S=Ze(Ze(R,s(yt)).add(s(yt)),s(yt)).mul(e).mul(r),E=ho(S),B=S.sub(E),I=re(d,Xt(E.add(.5).div(r),k)),z=Lt(I.x,I.y,B),X=$t(z),j=kt(z),J=s(.5).sub(x.mul(X)),W=Le(wt(J,s(1e-6))),Y=x.mul(j).div(W),rt=o.mul(X),et=Le(wt(s(.25).sub(rt.mul(rt)),s(1e-6))),st=n.mul(s(1).sub(s(2).mul(rt))).div(et.mul(2)),Mt=o.mul(j).div(Le(wt(et.mul(et.add(n)),s(1e-6)))),tt=Lt(J,st,T),St=Lt(Y,Mt,T),At=Le(wt(tt,s(1e-6))),K=h.add(G.mul(Ts)),ot=At.mul(kt(K)),N=At.mul($t(K)),$=ot.mul(jt),L=N.mul(jt),Q=ot.mul(St).add(N.mul(Ts)).mul(jt*us),D=N.mul(St).sub(ot.mul(Ts)).mul(jt*us),V=s(1).sub(tt.mul(2)).sub(St.mul(St)),H=V.mul(ye*us),mt=Le(Q.mul(Q).add(D.mul(D)).add(H.mul(H))),it=Ko(V.mul(4)),nt=wt(s(0),it),Pt=wt(s(0),it.negate()),Ot=Ht(s(1).sub(ne(it)),s(1.8)),Ct=Z(1.18,.36,.032),_=Z(.76,.84,.94).mul(.22),q=Z(.045,.25,.92),ut=Ct.mul(nt).add(_.mul(Ot)).add(q.mul(Pt)),pt=Et(mt.div(2.15),s(.2),s(2.35)),vt=s(.16).add(s(.84).mul(Ht(wt(ne(it),s(1e-5)),s(1.12)))),xt=this.uTimeSec.div(ia).mul(yt),bt=A.mul(s(.86).add(s(.14).mul(kt(xt.mul(2).add(v))))),gt=ut.mul(Ht(wt(pt,s(1e-4)),s(1.52)).mul(vt).mul(bt)),ct=Ko(V.mul(2.2)),Bt=Z(1,.9,.76).mul(wt(s(0),ct)).add(Z(.95,.98,1).mul(s(1).sub(ne(ct)))).add(Z(.78,.9,1).mul(wt(s(0),ct.negate()))),dt=s(.72).add(s(1.85).mul(Ue(Ht(X.div(.16),s(2)).negate()))),Ft=s(1.48).mul(dt).mul(s(1).add(this.uExplode.mul(.5))),Nt=Bt.mul(Ft);let Tt=Lt(gt,Nt,T);const _t=re(c,Xt(f.add(.5).div(s(ht)),s(.5))),Zt=_t.w,de=$t(this.uTimeSec.mul(Me).sub(Zt)),ie=s(1).add(de.mul(ca)),Wt=$t(Zt),Dt=kt(Zt),pe=Wt.mul(Vt).add(_t.x),ce=Dt.mul(Vt).add(_t.y),Pe=_t.z,Rs=Xt(this.uCameraLocalPos.x.sub(pe),this.uCameraLocalPos.y.sub(ce)),os=Rs.div(wt(Rs.length(),s(1e-4))),Ds=$.mul(Wt).sub(L.mul(Dt)),Es=$.mul(Dt).add(L.mul(Wt)),Fs=ne(Ds.mul(os.x).add(Es.mul(os.y))).div(jt),ns=Ue(Ht(Fs.div(.2),s(2)).negate()),_s=Lt(s(1),s(.26).add(ns.mul(1.88)),this.uSlabWeight);Tt=Tt.mul(_s).mul(ie);const Ms=Z(pe,ce,Pe),ws=It(this.uFocusVesselLocal.sub(this.uCameraLocalPos)),Gs=Ms.sub(this.uFocusVesselLocal),to=zt(Gs,ws),Lo=Gs.sub(ws.mul(to)).length(),Oo=Kt(s(1.5),s(5),to),Do=s(1).sub(Kt(s(1.2),s(3.2),Lo)),Tr=Lt(s(1),s(.16),Oo.mul(Do).mul(this.uFocusAttenWeight));Tt=Tt.mul(Tr);const Br=At,Ir=Lt(s(1),s(.86).add(Et(Br.sub(.62).div(.32),s(0),s(1)).mul(.56)),this.uPoleMode);return Tt=Tt.mul(Ir),Tt})(),"vRibbonRgb"),l=s(this.tier==="high"?.48:this.tier==="medium"?.78:1.24);return a.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const v=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(v.greaterThan(0),()=>{ts()})});const p=Yt().x,y=Yt().y.mul(2).sub(1),h=Ue(y.mul(y).mul(-10.5)),w=Ue(y.mul(y).mul(-2.4)).mul(.18),f=h.add(w),A=s(.05).add(s(.95).mul(Ht(wt(p,s(1e-4)),s(1.85))));return ss(wt(b.mul(A).mul(l).mul(f),Z(0)),Z(1.05))})(),a.opacityNode=s(1),a}buildParityComputeNode(){const t=ve(this.paritySeedAttr,"vec4",this.parityCount),a=ve(this.parityOutAttr,"vec4",this.parityCount),r=s(this.bundle.tableSize),e=s(1/yt),n=this.tableTex,o=this.vesselOffsetTex;return Rt(()=>{const c=Cs,g=t.element(c),m=g.x,u=g.y,b=g.z,l=g.w,p=b.add(.5).div(6),y=re(n,Xt(s(.5).div(r),p)),h=y.z,w=y.w,f=this.uParityTime.mul(us),A=m.add(s(yt).div(w).mul(f)),T=Ze(Ze(A,s(yt)).add(s(yt)),s(yt)).mul(e).mul(r),P=ho(T),G=T.sub(P),k=re(n,Xt(P.add(.5).div(r),p)),M=Lt(k.x,k.y,G),x=s(.5).sub(h.mul($t(M))),U=Le(wt(x,s(1e-6))),R=h.mul(kt(M)).div(U),C=u.add(f.mul(Ts)),S=U.mul(kt(C)).mul(jt),E=U.mul($t(C)).mul(jt),B=R.mul(ye),z=re(o,Xt(l.add(.5).div(s(ht)),s(.5))).w,X=$t(z),j=kt(z),J=X.mul(Vt).add(S.mul(X)).sub(E.mul(j)),W=j.mul(Vt).add(S.mul(j)).add(E.mul(X));a.element(c).assign(We(J,W,B,x))})().compute(this.parityCount)}async runGpuParityReadback(t,a=17.5){const r=!!t.backend?.isWebGPUBackend;if(this.uParityTime.value=a,!r)return{backend:"cpu-f32-fallback",sampleCount:this.parityCount,maxPsiResidual:0,maxPositionErrorM:0,passed:!0};await t.computeAsync(this.parityComputeNode);const e=await t.getArrayBufferAsync(this.parityOutAttr),n=new Float32Array(e);let o=0,d=0;for(let c=0;c<this.parityCount;c++){const g=this.paritySeedData[c*4+0],m=this.paritySeedData[c*4+1],u=Math.round(this.paritySeedData[c*4+2]),b=Math.round(this.paritySeedData[c*4+3]),l=n[c*4+0],p=n[c*4+1],y=n[c*4+2],h=aa(this.bundle,b,u,g,m,a),w=Math.hypot(l-h.posWorld[0],p-h.posWorld[1],y-h.posWorld[2]);d=Math.max(d,w);const f=Os(b),A=Math.cos(f),v=Math.sin(f),T=l-Vt*A,P=p-Vt*v,G=T*A+P*v,k=-T*v+P*A,M=(G*G+k*k)/(jt*jt),x=y/ye,U=Math.abs(M*(1-M-x*x)-this.bundle.shells[u].c);o=Math.max(o,U)}return{backend:"webgpu",sampleCount:this.parityCount,maxPsiResidual:o,maxPositionErrorM:d,passed:o<5e-6}}update(t){this.uTimeSec.value=t.timeSec,this.uSlabWeight.value=t.slabWeight,this.uViewDirXY.value.set(t.viewDirLocalXY[0],t.viewDirLocalXY[1]),this.uCameraLocalPos.value.set(t.cameraLocalPos[0],t.cameraLocalPos[1],t.cameraLocalPos[2]),this.uExplode.value=t.explode,this.uPoleMode.value=t.poleMode,this.uFocusVesselLocal.value.set(t.focusVesselLocal[0],t.focusVesselLocal[1],t.focusVesselLocal[2]),this.uFocusAttenWeight.value=t.focusAttenWeight;let a=!1;for(let r=0;r<ht;r++){const e=r*4,n=t.vesselDeltas[e],o=t.vesselDeltas[e+1],d=t.vesselDeltas[e+2];(Math.abs(this.vesselOffsetData[e]-n)>1e-6||Math.abs(this.vesselOffsetData[e+1]-o)>1e-6||Math.abs(this.vesselOffsetData[e+2]-d)>1e-6)&&(this.vesselOffsetData[e]=n,this.vesselOffsetData[e+1]=o,this.vesselOffsetData[e+2]=d,a=!0)}a&&(this.vesselOffsetTex.needsUpdate=!0)}dispose(){this.unitGeo.dispose(),this.material.dispose(),this.tableTex.dispose(),this.vesselOffsetTex.dispose()}}const me=12,Ce=12,Nn=2,qe=2048,Qe=we,Ka=7,Qs=Qe+Ka,ls={R0:240,R1:241,R2:242,R3:243,PC_LO:244,PC_HI:245,FLAGS:246},Ve=Math.fround(6.283185307179586),Ya=Math.fround(3.141592653589793),Xs=Math.fround(.15915494309189535),ys=Math.fround(jt),Io=Math.fround(ye),xs=Math.fround(Vt),Co=Math.fround(us),Ks=Math.fround(Ts),hs=[[.92,1],[.42,1.28],[.72,1.12],[.55,1.2],[.25,1.35]],nr=.3,rr=.7;let ao=null;function Za(){if(ao)return ao;const i=hn(qe),t=qe,a=new Float32Array(5),r=new Float32Array(4),e=new Float32Array(5),n=new Float32Array(5*t),o=new Float32Array(5*t),d=new Float32Array(5*t),c=new Float32Array(5*t);for(let u=0;u<5;u++){const b=i.shells[u];a[u]=Math.fround(b.a),e[u]=Math.fround(yt/b.period);const l=u*t;for(let p=0;p<t;p++){const y=i.inverseTables[l+p],h=(p+1)%t;let w=i.inverseTables[l+h];h===0&&(w=Math.fround(w+Ve)),n[l+p]=y,o[l+p]=w;const f=Math.fround(b.solver.psiTab[p]),A=Math.fround(b.solver.psiTab[p+1]);d[l+p]=f,c[l+p]=A}}for(let u=0;u<4;u++)r[u]=Math.fround(.5*(i.shells[u].a+i.shells[u+1].a));const g=new Float32Array(ht),m=new Float32Array(ht);for(let u=0;u<ht;u++){const b=Os(u);g[u]=Math.fround(Math.cos(b)),m[u]=Math.fround(Math.sin(b))}return ao={tableW:t,shellA:a,shellMid:r,shellOmegaPsi:e,vesselCos:g,vesselSin:m,invTab0:n,invTab1:o,fwdTab0:d,fwdTab1:c},ao}function vo(i){const t=i&255,a=t%me,r=Math.floor(t/me),e=r%Ce,n=Math.floor(r/Ce);return{k:a,m:e,s:n}}function ti(i,t,a){return i+me*t+me*Ce*a}function en(i,t,a,r,e,n,o=new Uint8Array(Qs)){const d=Math.min(Qe,i.length);for(let c=0;c<d;c++)o[c]=i[c]&255;for(let c=d;c<Qe;c++)o[c]=0;return o[ls.R0]=t[0]&255,o[ls.R1]=t[1]&255,o[ls.R2]=t[2]&255,o[ls.R3]=t[3]&255,o[ls.PC_LO]=a&255,o[ls.PC_HI]=a>>8&15,o[ls.FLAGS]=(r&1|(e&1)<<1|(n&1)<<2)&255,o}function ar(i=new Uint8Array(Qs)){for(let t=0;t<Qs;t++)i[t]=t&255;return i}function ke(i){const t=Math.fround(i);return Math.fround(t-Math.fround(Ve*Math.floor(Math.fround(t*Xs))))}function Wn(i,t){const a=ke(Math.abs(Math.fround(Math.fround(i)-Math.fround(t))));return a>Ya?Math.fround(Ve-a):a}function ir(i){let t=(i>>>0)+2654435769>>>0;return t=Math.imul((t^t>>>16)>>>0,2246822507)>>>0,t=Math.imul((t^t>>>13)>>>0,3266489909)>>>0,t=(t^t>>>16)>>>0,Math.fround((t&16777215)*Math.fround(Ve/16777216))}function fn(i){return ir(i>>>0)}function gn(i){return ir((i>>>0^2779077210)>>>0)}function bn(i,t,a,r){const e=ke(r),n=Math.fround(e*Math.fround(Xs*qe)),o=Math.floor(n),d=o&qe-1,c=Math.fround(n-o),g=a*qe+d,m=i[g],u=t[g];return Math.fround(m+Math.fround(c*Math.fround(u-m)))}function Un(i,t){const{k:a,m:r,s:e}=vo(t),n=Math.fround(Ve/me),o=ke(Math.fround(fn(i)+Math.fround(a*n))),d=ke(Math.fround(gn(i)+Math.fround(r*n)));return{psi0:o,lam0:d,shell:e}}function jn(i,t,a,r,e,n){const o=Math.fround,d=t%ht,c=i.shellA[e],g=i.shellOmegaPsi[e],m=o(o(n)*Co),u=o(o(a)+o(g*m)),b=bn(i.invTab0,i.invTab1,e,u),l=o(Math.cos(b)),p=o(Math.sin(b)),y=o(.5-o(c*l)),h=o(Math.sqrt(Math.max(y,1e-6))),w=o(o(c*p)/h),f=o(o(r)+o(m*Ks)),A=o(o(h*o(Math.sin(f)))*ys),v=o(o(h*o(Math.cos(f)))*ys),T=o(w*Io),P=i.vesselCos[d],G=i.vesselSin[d],k=o(o(P*xs)+o(A*P)-o(v*G)),M=o(o(G*xs)+o(A*G)+o(v*P));return[k,M,T]}function sn(i,t,a,r,e,n){const o=Math.fround,d=t%ht,c=i.vesselCos[d],g=i.vesselSin[d],m=o(o(a)-o(c*xs)),u=o(o(r)-o(g*xs)),b=o(o(m*c)+o(u*g)),l=o(o(-m*g)+o(u*c)),p=o(e),y=o(o(o(b*b)+o(l*l))/o(ys*ys)),h=o(p/Io),w=o(.5-y),f=o(o(n)*Co),A=o(Math.sqrt(o(o(w*w)+o(y*o(h*h))))),v=(A>=i.shellMid[0]?1:0)+(A>=i.shellMid[1]?1:0)+(A>=i.shellMid[2]?1:0)+(A>=i.shellMid[3]?1:0);let T=o(Math.atan2(b,l));T<0&&(T=o(T+Ve));const P=ke(o(T-gn(t)-o(f*Ks))),G=o(P*o(Ce*Xs));let k=Math.floor(o(G+.5))%Ce;k<0&&(k+=Ce);const M=o(Math.sqrt(Math.max(y,1e-6)));let x=o(Math.atan2(o(h*M),w));x<0&&(x=o(x+Ve));const U=bn(i.fwdTab0,i.fwdTab1,v,x),R=ke(o(U-fn(t)-o(i.shellOmegaPsi[v]*f))),C=o(R*o(me*Xs));let S=Math.floor(o(C+.5))%me;S<0&&(S+=me);const E=ti(S,k,v);return{k:S,m:k,s:v,byte:E,psiMeas:U,lamMeas:T,aMeas:A}}function zo(i,t,a){const r=(i%me+me)%me/me,e=Math.max(0,Math.min(Ce-1,t)),n=Math.max(0,Math.min(hs.length-1,a)),[o,d]=hs[n],c=(nr+rr*(e/Ce))*d,g=r*6,m=Math.max(0,Math.min(1,Math.abs((g+0)%6-3)-1)),u=Math.max(0,Math.min(1,Math.abs((g+4)%6-3)-1)),b=Math.max(0,Math.min(1,Math.abs((g+2)%6-3)-1));return[((m-1)*o+1)*c,((u-1)*o+1)*c,((b-1)*o+1)*c]}function io(i,t,a,r){const e=Math.fround,n=i.shellA[t],o=bn(i.invTab0,i.invTab1,t,a),d=e(.5-e(n*e(Math.cos(o)))),c=e(Math.sqrt(Math.max(d,1e-6))),g=e(e(n*e(Math.sin(o)))/c);return[e(e(c*e(Math.sin(r)))*ys),e(e(c*e(Math.cos(r)))*ys),e(g*Io)]}function ei(i,t,a,r){const e=Math.fround,n=a.length,o=e(e(r)*Co),d=e(Ve/me),c=e(Ve/Ce);let g=0,m=0,u=0,b=1/0,l=0,p=1/0;for(let A=0;A<n;A++){const v=t[A*4+0],T=t[A*4+1],P=t[A*4+2],G=sn(i,A,v,T,P,r),{k,m:M,s:x}=vo(a[A]),U=fn(A),R=gn(A),C=ke(e(U+e(k*d)+e(i.shellOmegaPsi[x]*o))),S=ke(e(R+e(M*c)+e(o*Ks))),E=Wn(G.psiMeas,C),B=Wn(G.lamMeas,S),I=Math.abs(G.aMeas-i.shellA[x]);if(E>g&&(g=E),B>m&&(m=B),I>u&&(u=I),x>0){const At=Math.abs(i.shellA[x]-i.shellA[x-1]);At<b&&(b=At)}if(x<Nn-1){const At=Math.abs(i.shellA[x+1]-i.shellA[x]);At<b&&(b=At)}const z=A%ht,X=i.vesselCos[z],j=i.vesselSin[z],J=e(v-e(X*xs)),W=e(T-e(j*xs)),Y=e(e(J*X)+e(W*j)),rt=e(e(-J*j)+e(W*X)),et=P,[st,Mt,tt]=io(i,x,C,S),St=Math.hypot(Y-st,rt-Mt,et-tt);St>l&&(l=St);for(const At of[-1,1]){const K=(k+At+me)%me,ot=ke(e(U+e(K*d)+e(i.shellOmegaPsi[x]*o))),[N,$,L]=io(i,x,ot,S),Q=Math.hypot(st-N,Mt-$,tt-L);Q<p&&(p=Q)}for(const At of[-1,1]){const K=(M+At+Ce)%Ce,ot=ke(e(R+e(K*c)+e(o*Ks))),[N,$,L]=io(i,x,C,ot),Q=Math.hypot(st-N,Mt-$,tt-L);Q<p&&(p=Q)}for(const At of[-1,1]){const K=x+At;if(K>=0&&K<Nn){const ot=ke(e(U+e(k*d)+e(i.shellOmegaPsi[K]*o))),[N,$,L]=io(i,K,ot,S),Q=Math.hypot(st-N,Mt-$,tt-L);Q<p&&(p=Q)}}}const y=g>0?d/g:1/0,h=m>0?c/m:1/0,w=u>0?b/u:1/0,f=l>0?p/l:1/0;return{sampleCount:n,maxErrPsiRad:g,minSepPsiRad:d,psiMarginRatio:y,maxErrLamRad:m,minSepLamRad:c,lamMarginRatio:h,maxErrShellA:u,minSepShellA:b,shellMarginRatio:w,maxErr3dM:l,minSep3dM:p,dist3dMarginRatio:f,passed:y>1e3&&h>1e3&&w>1e3&&f>100}}const si=`
; --- Boot ---
boot:
  JAL print_banner

main_loop:
  JAL print_prompt
  JAL read_line

  ; Skip leading spaces in line buffer (0x80)
  LDI R1, 0x80
  ST  R1, [0x44]
  JAL skip_spaces

  ; Empty line?
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BEQ main_loop

  ; Check if starts with digit '0'..'9' -> arithmetic expression: <a> <op> <b>
  CMPI R0, '0'
  BCC check_cmds
  CMPI R0, ':'        ; '9' + 1
  BCS check_cmds
  JMP cmd_arith

check_cmds:
  ; Dispatch on first character (e=echo, f=fib, p=peek/poke, r=run, h/?=help)
  CMPI R0, 'e'
  BEQ do_echo
  CMPI R0, 'f'
  BEQ do_fib
  CMPI R0, 'p'
  BEQ check_p
  CMPI R0, 'r'
  BEQ do_run
  CMPI R0, 'h'
  BEQ do_help
  CMPI R0, '?'
  BEQ do_help
  JMP cmd_unknown

do_echo:
  JMP cmd_echo
do_fib:
  JMP cmd_fib
do_run:
  JMP cmd_run
do_help:
  JMP cmd_help

check_p:
  ADDI R1, 1
  LDR R0, [R1]
  CMPI R0, 'e'        ; "peek"
  BEQ do_peek
  CMPI R0, 'o'        ; "poke"
  BEQ do_poke
  JMP cmd_unknown
do_peek:
  JMP cmd_peek
do_poke:
  JMP cmd_poke

; --- echo <text> ---
cmd_echo:
  JAL skip_word
  JAL skip_spaces
  LD  R1, [0x44]
echo_lp:
  LDR R0, [R1]
  CMPI R0, 0
  BEQ echo_done
  ST  R0, [0xF0]
  ADDI R1, 1
  JMP echo_lp
echo_done:
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- fib [n] ---
cmd_fib:
  JAL skip_word
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BNE fib_has_n
  LDI R0, 14          ; default 14 terms: 0 1 1 2 3 5 8 13 21 34 55 89 144 233
  JMP fib_start
fib_has_n:
  JAL parse_num
  CMPI R0, 0
  BNE fib_start
  LDI R0, 1
fib_start:
  ST  R0, [0x4A]      ; FIB_N
  LDI R0, 0
  ST  R0, [0x48]      ; FIB_A = 0
  LDI R0, 1
  ST  R0, [0x49]      ; FIB_B = 1
fib_loop:
  LD  R0, [0x48]
  JAL print_dec
  LD  R0, [0x4A]
  ADDI R0, 255        ; N--
  ST  R0, [0x4A]
  BEQ fib_done
  LDI R0, ' '
  ST  R0, [0xF0]
  ; Step (A, B) -> (B, A + B mod 256)
  LD  R0, [0x48]
  LD  R1, [0x49]
  MOV R2, R0
  ADD R2, R1
  ST  R1, [0x48]
  ST  R2, [0x49]
  JMP fib_loop
fib_done:
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- peek <addr> ---
cmd_peek:
  JAL skip_word
  JAL parse_num       ; R0 = addr
  MOV R1, R0
  LDR R0, [R1]        ; R0 = MEM[addr]
  ST  R0, [0x45]
  JAL print_hex_pref
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, '('
  ST  R0, [0xF0]
  LD  R0, [0x45]
  JAL print_dec
  LDI R0, ')'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- poke <addr> <val> ---
cmd_poke:
  JAL skip_word
  JAL parse_num
  ST  R0, [0x45]      ; addr
  JAL parse_num
  ST  R0, [0x46]      ; val
  LD  R1, [0x45]
  STR R0, [R1]        ; MEM[addr] = val
  LDI R0, 'o'
  ST  R0, [0xF0]
  LDI R0, 'k'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- arithmetic: <a> <op> <b> ---
cmd_arith:
  JAL parse_num
  ST  R0, [0x45]      ; ARG1
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]        ; OP char
  CMPI R0, 0
  BEQ arith_single
  ST  R0, [0x47]
  ADDI R1, 1
  ST  R1, [0x44]
  JAL parse_num
  ST  R0, [0x46]      ; ARG2

  LD  R0, [0x45]      ; R0 = ARG1
  LD  R1, [0x46]      ; R1 = ARG2
  LD  R2, [0x47]      ; R2 = op
  CMPI R2, '+'
  BEQ op_add
  CMPI R2, '-'
  BEQ op_sub
  CMPI R2, '^'
  BEQ op_xor
  CMPI R2, '&'
  BEQ op_and
  CMPI R2, '|'
  BEQ op_or
  JMP cmd_unknown

op_add:
  ADD R0, R1
  JMP arith_print
op_sub:
  SUB R0, R1
  JMP arith_print
op_xor:
  XOR R0, R1
  JMP arith_print
op_and:
  AND R0, R1
  JMP arith_print
op_or:
  OR  R0, R1
  JMP arith_print

arith_single:
  LD  R0, [0x45]
arith_print:
  ST  R0, [0x45]
  JAL print_dec
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, '('
  ST  R0, [0xF0]
  LD  R0, [0x45]
  JAL print_hex_pref
  LDI R0, ')'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- run <hex4> [hex4 ...] -> writes user code to 0x800.. via MMIO 0xF3..0xF5 & calls JAL 0x800 ---
cmd_run:
  JAL skip_word
  LDI R0, 0
  ST  R0, [0xF3]      ; PROG_ADDR = 0
run_parse_lp:
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BEQ run_exec
  ; Parse 4 hex digits -> high byte (0xF4), low byte (0xF5)
  JAL parse_hex_byte
  ST  R0, [0xF4]      ; PROG_HI
  JAL parse_hex_byte
  ST  R0, [0xF5]      ; PROG_LO (commits word & increments PROG_ADDR)
  JMP run_parse_lp
run_exec:
  ; Append safety RET (0xF000) after user words so return to monitor is guaranteed
  LDI R0, 0xF0
  ST  R0, [0xF4]
  LDI R0, 0x00
  ST  R0, [0xF5]
  JAL 0x800
  JMP main_loop

; --- help ---
cmd_help:
  JAL print_help
  JMP main_loop

cmd_unknown:
  LDI R0, '?'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; ============================================================================
; Subroutines (clean 4-level NAND latch hardware call stack!)
; ============================================================================

; Read one line from TERM_IN (0xF1) into RAM 0x80..0xDF with echo & backspace
read_line:
  LDI R1, 0x80        ; buffer cursor
rl_wait:
  LD  R0, [0xF2]      ; TERM_STAT
  LDI R2, 1
  AND R0, R2
  BEQ rl_wait
  LD  R0, [0xF1]      ; TERM_IN
  ; Enter (CR=13 or LF=10)?
  CMPI R0, 13
  BEQ rl_enter
  CMPI R0, 10
  BEQ rl_enter
  ; Backspace (8 or 127)?
  CMPI R0, 8
  BEQ rl_bs
  CMPI R0, 127
  BEQ rl_bs
  ; Ignore control chars < 32
  CMPI R0, 32
  BCC rl_wait
  ; Buffer full check (0xDF)
  CMPI R1, 0xDF
  BCS rl_wait
  STR R0, [R1]
  ST  R0, [0xF0]      ; echo
  ADDI R1, 1
  JMP rl_wait
rl_bs:
  CMPI R1, 0x80
  BEQ rl_wait
  ADDI R1, 255        ; R1--
  LDI R0, 8
  ST  R0, [0xF0]
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, 8
  ST  R0, [0xF0]
  JMP rl_wait
rl_enter:
  LDI R0, 0
  STR R0, [R1]        ; null terminate
  LDI R0, 10
  ST  R0, [0xF0]
  RET

skip_spaces:
  LD  R1, [0x44]
ss_lp:
  LDR R0, [R1]
  CMPI R0, ' '
  BNE ss_done
  ADDI R1, 1
  JMP ss_lp
ss_done:
  ST  R1, [0x44]
  RET

skip_word:
  LD  R1, [0x44]
sw_lp:
  LDR R0, [R1]
  CMPI R0, 0
  BEQ sw_done
  CMPI R0, ' '
  BEQ sw_done
  ADDI R1, 1
  JMP sw_lp
sw_done:
  ST  R1, [0x44]
  RET

; Parse unsigned 8-bit number (decimal or 0x hex) at [0x44] -> R0
parse_num:
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, '0'
  BNE pn_dec
  ADDI R1, 1
  LDR R2, [R1]
  CMPI R2, 'x'
  BEQ pn_is_hex
  CMPI R2, 'X'
  BEQ pn_is_hex
  JMP pn_dec
pn_is_hex:
  ADDI R1, 1
  ST  R1, [0x44]
  LDI R0, 0
  ST  R0, [0x40]      ; acc = 0
pn_hex_lp:
  LD  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble      ; returns 0..15 in R0, or 0xFF if not hex
  CMPI R0, 16
  BCS pn_hex_done
  LD  R2, [0x40]
  SHL R2
  SHL R2
  SHL R2
  SHL R2
  OR  R2, R0
  ST  R2, [0x40]
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  JMP pn_hex_lp
pn_hex_done:
  LD  R0, [0x40]
  RET

pn_dec:
  LDI R0, 0
  ST  R0, [0x40]      ; acc = 0
pn_dec_lp:
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, '0'
  BCC pn_dec_done
  CMPI R0, ':'
  BCS pn_dec_done
  ; digit = R0 - '0'
  LDI R2, '0'
  SUB R0, R2
  ; acc = acc * 10 + digit = (acc << 3) + (acc << 1) + digit
  LD  R2, [0x40]
  SHL R2              ; 2*acc
  MOV R3, R2
  SHL R3              ; 4*acc
  SHL R3              ; 8*acc
  ADD R2, R3          ; 10*acc
  ADD R2, R0
  ST  R2, [0x40]
  ADDI R1, 1
  ST  R1, [0x44]
  JMP pn_dec_lp
pn_dec_done:
  LD  R0, [0x40]
  RET

; Parse exactly 2 hex digits at [0x44] -> R0
parse_hex_byte:
  LD  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble
  CMPI R0, 16
  BCS phb_zero
  SHL R0
  SHL R0
  SHL R0
  SHL R0
  ST  R0, [0x4B]
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble
  CMPI R0, 16
  BCS phb_hi_only
  LD  R2, [0x4B]
  OR  R0, R2
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  RET
phb_hi_only:
  LD  R0, [0x4B]
  RET
phb_zero:
  LDI R0, 0
  RET

; Convert ASCII char in R0 -> 0..15 in R0 (or 0xFF if invalid)
hex_nibble:
  CMPI R0, '0'
  BCC hn_bad
  CMPI R0, ':'
  BCC hn_digit
  CMPI R0, 'A'
  BCC hn_bad
  CMPI R0, 'G'
  BCC hn_upper
  CMPI R0, 'a'
  BCC hn_bad
  CMPI R0, 'g'
  BCC hn_lower
hn_bad:
  LDI R0, 0xFF
  RET
hn_digit:
  LDI R2, '0'
  SUB R0, R2
  RET
hn_upper:
  LDI R2, 55          ; 'A' - 10
  SUB R0, R2
  RET
hn_lower:
  LDI R2, 87          ; 'a' - 10
  SUB R0, R2
  RET

; Print R0 as unsigned decimal (0..255)
print_dec:
  ST  R0, [0x40]      ; rem
  LDI R1, 0
  ST  R1, [0x41]      ; printed_nonzero flag
  ; Hundreds
  LDI R2, 0
pd_100:
  LD  R0, [0x40]
  CMPI R0, 100
  BCC pd_100_out
  LDI R3, 100
  SUB R0, R3
  ST  R0, [0x40]
  ADDI R2, 1
  JMP pd_100
pd_100_out:
  CMPI R2, 0
  BEQ pd_tens_init
  LDI R0, 1
  ST  R0, [0x41]
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_tens_init:
  LDI R2, 0
pd_10:
  LD  R0, [0x40]
  CMPI R0, 10
  BCC pd_10_out
  LDI R3, 10
  SUB R0, R3
  ST  R0, [0x40]
  ADDI R2, 1
  JMP pd_10
pd_10_out:
  CMPI R2, 0
  BNE pd_10_emit
  LD  R0, [0x41]
  CMPI R0, 0
  BEQ pd_ones
pd_10_emit:
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_ones:
  LD  R0, [0x40]
  ADDI R0, '0'
  ST  R0, [0xF0]
  RET

; Print R0 as 0xHH
print_hex_pref:
  ST  R0, [0x42]
  LDI R0, '0'
  ST  R0, [0xF0]
  LDI R0, 'x'
  ST  R0, [0xF0]
  LD  R0, [0x42]
  SHR R0
  SHR R0
  SHR R0
  SHR R0
  JAL print_hex_nib
  LD  R0, [0x42]
  LDI R1, 0x0F
  AND R0, R1
  JAL print_hex_nib
  RET

print_hex_nib:
  CMPI R0, 10
  BCC phn_d
  ADDI R0, 55         ; 'A' - 10
  ST  R0, [0xF0]
  RET
phn_d:
  ADDI R0, '0'
  ST  R0, [0xF0]
  RET

; Print null-terminated ROM string at 12-bit address (R2:R3)
print_rom_str:
prs_lp:
  LDROM R0
  CMPI R0, 0
  BEQ prs_done
  ST  R0, [0xF0]
  ADDI R3, 1
  BNE prs_lp
  ADDI R2, 1
  JMP prs_lp
prs_done:
  RET

print_banner:
  LDI R2, 0x02        ; ROM string page at 0x200
  LDI R3, 0x00        ; str_banner
  JMP print_rom_str

print_prompt:
  LDI R2, 0x02
  LDI R3, 0x10        ; str_prompt
  JMP print_rom_str

print_help:
  LDI R2, 0x02
  LDI R3, 0x14        ; str_help
  JMP print_rom_str

.org 0x200
str_banner:
  .asciz "aquarius aq-8r\\n"
.org 0x210
str_prompt:
  .asciz "> "
.org 0x214
str_help:
  .asciz "echo | fib [n] | peek a | poke a v | a op b | run hex|asm\\n"
`,oi=Mo(si,0),Fe=oi.words,te={CONST0:0,CONST1:1,PHI1:2,PHI2:3,INSTR_BASE:4,MEM_IN_BASE:20,ROM_IN_BASE:28,ROM_ADDR_BASE:37,COUNT:48},ni=mn.junctionCount,on=ua,ri=da,fo=ni+on+ri,ai=te.COUNT+fo;function ee(i){return i<Ee.COUNT?i:i-Ee.COUNT+te.COUNT}function co(i,t,a){const r=new Set(i),e=new Map;let n=0;for(let m=0;m<i.length;m++){const u=i[m],b=t[u],l=a[u],p=r.has(b)?e.get(b)??0:0,y=r.has(l)?e.get(l)??0:0,h=Math.max(p,y)+1;e.set(u,h),h>n&&(n=h)}const o=Array.from({length:n},()=>[]);for(let m=0;m<i.length;m++){const u=i[m];o[(e.get(u)??1)-1].push(u)}const d=new Uint32Array(i.length),c=[];let g=0;for(let m=0;m<o.length;m++){const u=o[m];if(u.length!==0){c.push({offset:g,count:u.length});for(let b=0;b<u.length;b++)d[g++]=u[b]}}return{packed:d,levels:c}}function ii(i,t=mn){const a=ai,r=new Uint32Array(a),e=new Uint32Array(a),n=new Float32Array(a);n.fill(Be);let o=te.COUNT;const d=(K,ot,N=Be)=>{const $=o++;return r[$]=K,e[$]=ot,n[$]=N,$},c=o;for(let K=0;K<t.junctionCount;K++){const ot=Ee.COUNT+K;d(ee(t.inA[ot]),ee(t.inB[ot]),Be)}const g=Array.from(t.combOrder,K=>ee(K)),{packed:m,levels:u}=co(g,r,e),b=t.latches.map(K=>({sm:ee(K.sm),rm:ee(K.rm),qm:ee(K.qm),qmb:ee(K.qmb),ss:ee(K.ss),rs:ee(K.rs),q:ee(K.q),qb:ee(K.qb)})),l=t.regQ.map(K=>K.map(ee)),p=t.pcQ.map(ee),y=t.stackQ.map(K=>K.map(ee)),h=ee(t.flagZ),w=ee(t.flagC),f=ee(t.flagHalt),A=t.memAddrWires.map(ee),v=t.memDataWires.map(ee),T=ee(t.memReadEnWire),P=ee(t.memWriteEnWire),G=o,k=new Uint32Array(po),M=new Uint32Array(po*so*2);let x=new Uint32Array(0),U=[];for(let K=0;K<po;K++){const ot=o,N=[];let $=new Array(Je);for(let L=0;L<Je;L++){const V=(0>>K&1)===1?Be:Zs,H=d(te.CONST0,te.CONST1,V);$[L]=H,N.push(H)}for(let L=0;L<so;L++){const Q=te.ROM_ADDR_BASE+L,D=$.length>>1,V=new Array(D);for(let H=0;H<D;H++){const mt=$[H*2],it=$[H*2+1],nt=d(Q,Q),Pt=d(mt,nt),Ot=d(it,Q),Ct=d(Pt,Ot);N.push(nt,Pt,Ot,Ct),V[H]=Ct}M[(K*so+L)*2+0]=$[0],M[(K*so+L)*2+1]=$[1],$=V}if(k[K]=$[0],N.length!==Fo)throw new Error(`ROM slice ${K} junction count mismatch: ${N.length} vs ${Fo}`);if(K===0){const{packed:L,levels:Q}=co(N,r,e);x=new Uint32Array(L.length);for(let D=0;D<L.length;D++)x[D]=L[D]-ot;U=Q}}if(o-G!==on)throw new Error(`ROM total junctions mismatch: ${o-G} vs ${on}`);const R=o,C=[],S=(K,ot)=>{const N=d(K,ot);return C.push(N),N},E=(K,ot)=>{const N=S(K,ot);return S(N,N)},B=(K,ot,N,$)=>E(E(K,ot),E(N,$)),I=new Uint32Array(8);for(let K=0;K<8;K++)I[K]=S(A[K],A[K]);const z=new Uint32Array(16);for(let K=0;K<16;K++)z[K]=B(K&8?A[3]:I[3],K&4?A[2]:I[2],K&2?A[1]:I[1],K&1?A[0]:I[0]);const X=new Uint32Array(15);for(let K=0;K<15;K++)X[K]=B(K&8?A[7]:I[7],K&4?A[6]:I[6],K&2?A[5]:I[5],K&1?A[4]:I[4]);const j=new Uint32Array(we),J=new Uint32Array(we);for(let K=0;K<we;K++)j[K]=E(X[K>>4],z[K&15]);for(let K=0;K<we;K++)J[K]=E(j[K],P);if(C.length!==Tn)throw new Error(`RAM decoder junction count mismatch: ${C.length} vs ${Tn}`);const{packed:W,levels:Y}=co(C,r,e),rt=o,et=[],st=new Uint32Array(ha);for(let K=0;K<we;K++){const ot=J[K];for(let N=0;N<8;N++){const $=v[N],L=o,Q=d($,ot),D=d(Q,ot),V=d(Q,L+3),H=d(D,V);st[K*8+N]=V,et.push({sm:Q,rm:D,q:V,qb:H,rowWe:ot,dataWire:$})}}if(o-rt!==Bn)throw new Error(`RAM latch junction count mismatch: ${o-rt} vs ${Bn}`);const Mt=o,tt=new Uint32Array(8);let St=new Uint32Array(0),At=[];for(let K=0;K<8;K++){const ot=o,N=[],$=(mt,it)=>{const nt=d(mt,it);return N.push(nt),nt},L=(mt,it,nt,Pt)=>{const Ot=$(nt,it),Ct=$(Pt,mt);return $(Ot,Ct)},Q=new Array(15);for(let mt=0;mt<15;mt++){let it=new Array(16);for(let nt=0;nt<16;nt++)it[nt]=st[(mt*16+nt)*8+K];for(let nt=0;nt<4;nt++){const Pt=A[nt],Ot=I[nt],Ct=new Array(it.length>>1);for(let _=0;_<Ct.length;_++)Ct[_]=L(Pt,Ot,it[_*2],it[_*2+1]);it=Ct}Q[mt]=it[0]}const D=[L(A[4],I[4],Q[0],Q[1]),L(A[4],I[4],Q[2],Q[3]),L(A[4],I[4],Q[4],Q[5]),L(A[4],I[4],Q[6],Q[7]),L(A[4],I[4],Q[8],Q[9]),L(A[4],I[4],Q[10],Q[11]),L(A[4],I[4],Q[12],Q[13]),Q[14]],V=[L(A[5],I[5],D[0],D[1]),L(A[5],I[5],D[2],D[3]),L(A[5],I[5],D[4],D[5]),L(A[5],I[5],D[6],D[7])],H=[L(A[6],I[6],V[0],V[1]),L(A[6],I[6],V[2],V[3])];if(tt[K]=L(A[7],I[7],H[0],H[1]),N.length!==Go)throw new Error(`RAM read MUX slice ${K} mismatch: ${N.length} vs ${Go}`);if(K===0){const{packed:mt,levels:it}=co(N,r,e);St=new Uint32Array(mt.length);for(let nt=0;nt<mt.length;nt++)St[nt]=mt[nt]-ot;At=it}}if(o-Mt!==In)throw new Error(`RAM read MUX total mismatch: ${o-Mt} vs ${In}`);if(o!==a)throw new Error(`Unified signal total mismatch: ${o} vs ${a}`);return{totalSignals:a,totalJunctions:o-te.COUNT,cpuStart:c,romStart:G,ramDecStart:R,ramLatchStart:rt,ramMuxStart:Mt,inA:r,inB:e,theta:n,cpuCombLevelNodes:m,cpuCombLevels:u,cpuLatches:b,romSliceStride:Fo,romSliceLevelRelNodes:x,romSliceLevels:U,romRootOut:k,romVisNodes:M,ramDecLevelNodes:W,ramDecLevels:Y,ramRowSel:j,ramRowWe:J,ramLatches:et,ramQ:st,ramMuxSliceStride:Go,ramMuxSliceLevelRelNodes:St,ramMuxSliceLevels:At,ramReadOut:tt,regQ:l,pcQ:p,stackQ:y,flagZ:h,flagC:w,flagHalt:f,memAddrWires:A,memDataWires:v,memReadEnWire:T,memWriteEnWire:P}}function zn(i,t){for(let a=0;a<po;a++){const r=i.romStart+a*i.romSliceStride;for(let e=0;e<Je;e++){const o=((e<t.length?t[e]:0)>>a&1)===1;i.theta[r+e]=o?Be:Zs}}}function ci(i){const t=new Float32Array(i.totalSignals*2);t[te.CONST0*2+0]=0,t[te.CONST1*2+0]=1;for(let a=0;a<i.cpuLatches.length;a++){const r=i.cpuLatches[a];t[r.sm*2+0]=1,t[r.sm*2+1]=0,t[r.rm*2+0]=1,t[r.rm*2+1]=1/3,t[r.qm*2+0]=0,t[r.qm*2+1]=2/3,t[r.qmb*2+0]=1,t[r.qmb*2+1]=1/3,t[r.ss*2+0]=1,t[r.ss*2+1]=0,t[r.rs*2+0]=1,t[r.rs*2+1]=1/3,t[r.q*2+0]=0,t[r.q*2+1]=2/3,t[r.qb*2+0]=1,t[r.qb*2+1]=1/3}for(let a=0;a<i.ramLatches.length;a++){const r=i.ramLatches[a];t[r.sm*2+0]=1,t[r.sm*2+1]=0,t[r.rm*2+0]=1,t[r.rm*2+1]=1/3,t[r.q*2+0]=0,t[r.q*2+1]=2/3,t[r.qb*2+0]=1,t[r.qb*2+1]=1/3}return t}let qo=null;function nn(){return qo||(qo=ii()),qo}const fe={MAP_READ:1,COPY_SRC:4,COPY_DST:8,STORAGE:128},Ns=1,vs=4,li=0,cr=1,go=2,ui=3,di=4,rn=5,So=6,an=7,Po=8,To=9,hi=10,mi=11,pi=12,cn=13,ln=14,fi=15,gi=16,bi=17,lr=32,ur=511,bo=544,yo=4095,yi=4640,Bo=4896,ds=4960,qs={LAST_PC:So,LAST_RAM_ADDR:Po,LAST_RAM_WRITE:To,LIVE_BYTES_BASE:Bo,TOTAL_WORDS:ds},$s=66,un=64;function xi(i){const t=i.wireTableOff;return`
@group(0) @binding(0) var<storage, read_write> state: array<vec2<f32>>;
@group(0) @binding(1) var<storage, read> topo: array<u32>;
@group(0) @binding(2) var<storage, read> theta: array<f32>;
@group(0) @binding(3) var<storage, read> tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> io: array<u32>;
@group(0) @binding(5) var<storage, read_write> traceBuf: array<u32>;

const W_REG_Q: u32 = ${t}u;
const W_PC_Q: u32 = ${t+32}u;
const W_STACK_Q: u32 = ${t+44}u;
const W_FLAG_Z: u32 = ${t+92}u;
const W_FLAG_C: u32 = ${t+93}u;
const W_FLAG_HALT: u32 = ${t+94}u;
const W_MEM_ADDR: u32 = ${t+95}u;
const W_MEM_DATA: u32 = ${t+103}u;
const W_MEM_READ_EN: u32 = ${t+111}u;
const W_MEM_WRITE_EN: u32 = ${t+112}u;
const W_ROM_ROOT: u32 = ${t+113}u;
const W_RAM_READ_OUT: u32 = ${t+129}u;
const W_RAM_Q: u32 = ${t+137}u;

const UEXT_CONST0: u32 = ${te.CONST0}u;
const UEXT_CONST1: u32 = ${te.CONST1}u;
const UEXT_PHI1: u32 = ${te.PHI1}u;
const UEXT_PHI2: u32 = ${te.PHI2}u;
const UEXT_INSTR_BASE: u32 = ${te.INSTR_BASE}u;
const UEXT_MEM_IN_BASE: u32 = ${te.MEM_IN_BASE}u;
const UEXT_ROM_IN_BASE: u32 = ${te.ROM_IN_BASE}u;
const UEXT_ROM_ADDR_BASE: u32 = ${te.ROM_ADDR_BASE}u;

const IO_RX_HEAD: u32 = ${li}u;
const IO_RX_TAIL: u32 = ${cr}u;
const IO_TX_TAIL: u32 = ${go}u;
const IO_PROG_ADDR: u32 = ${ui}u;
const IO_PROG_HI: u32 = ${di}u;
const IO_CYCLES: u32 = ${rn}u;
const IO_LAST_PC: u32 = ${So}u;
const IO_LAST_WORD: u32 = ${an}u;
const IO_LAST_RAM_ADDR: u32 = ${Po}u;
const IO_LAST_RAM_WRITE: u32 = ${To}u;
const IO_HALT: u32 = ${hi}u;
const IO_IS_LDROM: u32 = ${mi}u;
const IO_LDROM_ADDR: u32 = ${pi}u;
const IO_REGS_PACKED: u32 = ${cn}u;
const IO_FLAGS_PC: u32 = ${ln}u;
const IO_STACK_01: u32 = ${fi}u;
const IO_STACK_23: u32 = ${gi}u;
const IO_TRACE_INDEX: u32 = ${bi}u;
const IO_RX_RING_BASE: u32 = ${lr}u;
const IO_RX_RING_MASK: u32 = ${ur}u;
const IO_TX_RING_BASE: u32 = ${bo}u;
const IO_TX_RING_MASK: u32 = ${yo}u;
const IO_PROG_RAM_BASE: u32 = ${yi}u;
const IO_LIVE_BYTES_BASE: u32 = ${Bo}u;
const TRACE_STRIDE: u32 = ${$s}u;

fn evalA10(id: u32) {
  let a = state[topo[id * 2u]].x;
  let b = state[topo[id * 2u + 1u]].x;
  let pj = (a + b) / 3.0;
  let y = select(0.0, 1.0, pj < theta[id]);
  state[id] = vec2<f32>(y, pj);
}

fn readBitsFromTable(tableOff: u32, count: u32) -> u32 {
  var v: u32 = 0u;
  for (var i: u32 = 0u; i < count; i = i + 1u) {
    let sig = tables[tableOff + i];
    if (state[sig].x > 0.5) {
      v = v | (1u << i);
    }
  }
  return v;
}

fn writeExtBits(baseSig: u32, count: u32, val: u32) {
  for (var i: u32 = 0u; i < count; i = i + 1u) {
    let bit = f32((val >> i) & 1u);
    state[baseSig + i] = vec2<f32>(bit, 0.0);
  }
}

// Stage 1: Load PC[0..10] -> ROM_ADDR[0..10]
@compute @workgroup_size(1)
fn busLoadPc() {
  state[UEXT_CONST0] = vec2<f32>(0.0, 0.0);
  state[UEXT_CONST1] = vec2<f32>(1.0, 0.0);
  let haltSig = tables[W_FLAG_HALT];
  let halted = select(0u, 1u, state[haltSig].x > 0.5);
  io[IO_HALT] = halted;
  io[IO_IS_LDROM] = 0u;
  if (halted == 1u) {
    return;
  }
  let pc = readBitsFromTable(W_PC_Q, 12u);
  io[IO_LAST_PC] = pc;
  writeExtBits(UEXT_ROM_ADDR_BASE, 11u, pc & 0x7FFu);
}

// Stage 2: Evaluate ALL 16 x U_11 = 163,776 Field ROM junctions!
// 16 workgroups (wid.x = output bit 0..15) x 256 threads step all 23 DAG levels via storageBarrier().
@compute @workgroup_size(256)
fn evalRomAll16(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let bit = wid.x;
  let sliceBase = ${i.romStart}u + bit * ${i.romSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${i.romLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${i.romLevelsOff}u + lvl * 2u];
      let cnt = tables[${i.romLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${i.romRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

// Stage 4: Optional second 16 x U_11 ROM evaluation when opcode is MISC.LDROM (addr12 < 2048)
@compute @workgroup_size(256)
fn evalRomLdrom(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let needRom = io[IO_HALT] == 0u && io[IO_IS_LDROM] == 1u && io[IO_LDROM_ADDR] < 2048u;
  let bit = wid.x;
  let sliceBase = ${i.romStart}u + bit * ${i.romSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${i.romLevelCount}u; lvl = lvl + 1u) {
    if (needRom) {
      let off = tables[${i.romLevelsOff}u + lvl * 2u];
      let cnt = tables[${i.romLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${i.romRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

// Stage 3: Latch fetched 16-bit instruction from 16 x U_11 ROM (or progRam if PC in 0x800..0x8FF),
// and prepare ROM_ADDR for LDROM if opcode is MISC.LDROM (0xF..6)!
@compute @workgroup_size(1)
fn busLatchInstr() {
  if (io[IO_HALT] == 1u) {
    io[IO_IS_LDROM] = 0u;
    return;
  }
  let pc = io[IO_LAST_PC];
  var instr: u32 = 0xF005u; // HALT out-of-range
  if (pc < 2048u) {
    instr = readBitsFromTable(W_ROM_ROOT, 16u);
  } else if (pc >= 2048u && pc < 2304u) {
    instr = io[IO_PROG_RAM_BASE + (pc - 2048u)] & 0xFFFFu;
  }
  io[IO_LAST_WORD] = instr;
  writeExtBits(UEXT_INSTR_BASE, 16u, instr);

  let isLdrom = ((instr >> 12u) & 0xFu) == 0xFu && (instr & 0xFu) == 6u;
  io[IO_IS_LDROM] = select(0u, 1u, isLdrom);
  if (isLdrom) {
    let r2 = readBitsFromTable(W_REG_Q + 16u, 8u);
    let r3 = readBitsFromTable(W_REG_Q + 24u, 8u);
    let addr12 = ((r2 & 0xFu) << 8u) | r3;
    io[IO_LDROM_ADDR] = addr12;
    if (addr12 < 2048u) {
      writeExtBits(UEXT_ROM_ADDR_BASE, 11u, addr12 & 0x7FFu);
    }
  }
}

// Stage 5: Commit LDROM byte into ROM_IN[0..7] if instruction is MISC.LDROM
@compute @workgroup_size(1)
fn busLatchRomIn() {
  if (io[IO_HALT] == 1u || io[IO_IS_LDROM] == 0u) {
    return;
  }
  let addr12 = io[IO_LDROM_ADDR];
  var romByte: u32 = 0x05u; // matches fetchWordJunction out-of-range (0xF005 & 0xFF)
  if (addr12 < 2048u) {
    romByte = readBitsFromTable(W_ROM_ROOT, 8u);
  } else if (addr12 >= 2048u && addr12 < 2304u) {
    romByte = io[IO_PROG_RAM_BASE + (addr12 - 2048u)] & 0xFFu;
  }
  writeExtBits(UEXT_ROM_IN_BASE, 8u, romByte);
}

// Stage 6 & 10: Evaluate ALL 1,631 CPU combinational junctions across all DAG levels in 1 workgroup!
@compute @workgroup_size(256)
fn evalCpuComb(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  for (var lvl: u32 = 0u; lvl < ${i.cpuCombLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${i.cpuCombLevelsOff}u + lvl * 2u];
      let cnt = tables[${i.cpuCombLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let id = tables[${i.cpuCombNodesOff}u + off + k];
        evalA10(id);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

// Stage 7: Evaluate ALL 1,154 RAM 8-to-240 Address & WE Decoder junctions in 1 workgroup!
@compute @workgroup_size(256)
fn evalRamDec(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  for (var lvl: u32 = 0u; lvl < ${i.ramDecLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${i.ramDecLevelsOff}u + lvl * 2u];
      let cnt = tables[${i.ramDecLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let id = tables[${i.ramDecNodesOff}u + off + k];
        evalA10(id);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

// Stage 8: Evaluate ALL 8 x 240:1 = 5,736 RAM Read Multiplexer junctions in 8 workgroups!
@compute @workgroup_size(256)
fn evalRamReadMux(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let bit = wid.x;
  let sliceBase = ${i.ramMuxStart}u + bit * ${i.ramMuxSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${i.ramMuxLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${i.ramMuxLevelsOff}u + lvl * 2u];
      let cnt = tables[${i.ramMuxLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${i.ramMuxRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

// Stage 9: Route RAM Read MUX byte (< 240) or MMIO byte (>= 240) into MEM_IN[0..7]
@compute @workgroup_size(1)
fn busMemRead() {
  if (io[IO_HALT] == 1u) { return; }
  let memAddr = readBitsFromTable(W_MEM_ADDR, 8u);
  let doRead = state[tables[W_MEM_READ_EN]].x > 0.5;
  var memByte: u32 = 0u;
  if (doRead) {
    if (memAddr < 240u) {
      memByte = readBitsFromTable(W_RAM_READ_OUT, 8u);
      io[IO_LAST_RAM_ADDR] = memAddr;
      io[IO_LAST_RAM_WRITE] = 0u;
    } else if (memAddr == 0xF1u) {
      // TERM_IN: pop from GPU rxRing if available
      let head = io[IO_RX_HEAD];
      let tail = io[IO_RX_TAIL];
      if (head != tail) {
        memByte = io[IO_RX_RING_BASE + (head & IO_RX_RING_MASK)] & 0xFFu;
        io[IO_RX_HEAD] = head + 1u;
      }
    } else if (memAddr == 0xF2u) {
      // TERM_STAT: bit 0 = RX_READY, bit 1 = TX_READY (always 1)
      let hasRx = select(0u, 1u, io[IO_RX_HEAD] != io[IO_RX_TAIL]);
      memByte = hasRx | 2u;
    }
  }
  writeExtBits(UEXT_MEM_IN_BASE, 8u, memByte);
}

// Stage 11: Commit MMIO writes (>= 0xF0) & record active RAM write address
@compute @workgroup_size(1)
fn busCommitMmio() {
  if (io[IO_HALT] == 1u) { return; }
  let doWrite = state[tables[W_MEM_WRITE_EN]].x > 0.5;
  if (!doWrite) { return; }
  let memAddr = readBitsFromTable(W_MEM_ADDR, 8u);
  let val = readBitsFromTable(W_MEM_DATA, 8u);
  if (memAddr < 240u) {
    io[IO_LAST_RAM_ADDR] = memAddr;
    io[IO_LAST_RAM_WRITE] = 1u;
  } else if (memAddr == 0xF0u) {
    let tIdx = io[IO_TX_TAIL];
    io[IO_TX_RING_BASE + (tIdx & IO_TX_RING_MASK)] = val;
    io[IO_TX_TAIL] = tIdx + 1u;
  } else if (memAddr == 0xF3u) {
    io[IO_PROG_ADDR] = val & 0xFFu;
  } else if (memAddr == 0xF4u) {
    io[IO_PROG_HI] = val & 0xFFu;
  } else if (memAddr == 0xF5u) {
    let pa = io[IO_PROG_ADDR] & 0xFFu;
    io[IO_PROG_RAM_BASE + pa] = ((io[IO_PROG_HI] & 0xFFu) << 8u) | (val & 0xFFu);
    io[IO_PROG_ADDR] = (pa + 1u) & 0xFFu;
  }
}

// Stage 12: Settle ALL 1,920 RAM gated cross-coupled NAND SR latches (7,680 junctions!)
// 8 workgroups x 256 threads (1 thread per RAM bit). Runs 3 write relaxation passes + 1 hold pass.
@compute @workgroup_size(256)
fn latchRamAll(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (io[IO_HALT] == 1u) { return; }
  let idx = gid.x;
  if (idx >= ${i.ramLatchCount}u) { return; }
  let base = ${i.ramLatchesOff}u + idx * 6u;
  let sm = tables[base + 0u];
  let rm = tables[base + 1u];
  let q = tables[base + 2u];
  let qb = tables[base + 3u];
  let rowWe = tables[base + 4u];
  let dWire = tables[base + 5u];

  let d = state[dWire].x;
  let we = state[rowWe].x;
  var yQ = state[q].x;
  var yQb = state[qb].x;

  // Write pulse (we = rowWe): 3 relaxation passes settle cross-coupled SR latch
  for (var p: u32 = 0u; p < 3u; p = p + 1u) {
    let pSm = (d + we) / 3.0;
    let ySm = select(0.0, 1.0, pSm < 0.5);
    let pRm = (ySm + we) / 3.0;
    let yRm = select(0.0, 1.0, pRm < 0.5);
    let pQ = (ySm + yQb) / 3.0;
    yQ = select(0.0, 1.0, pQ < 0.5);
    let pQb = (yRm + yQ) / 3.0;
    yQb = select(0.0, 1.0, pQb < 0.5);
  }

  // Hold settle (we = 0): Sm = Rm = 1, Q & QBar lock cleanly in Theorem A10 hold state
  let pSmH = d / 3.0;
  let ySmH = select(0.0, 1.0, pSmH < 0.5);
  let pRmH = ySmH / 3.0;
  let yRmH = select(0.0, 1.0, pRmH < 0.5);
  let pQH = (ySmH + yQb) / 3.0;
  yQ = select(0.0, 1.0, pQH < 0.5);
  let pQbH = (yRmH + yQ) / 3.0;
  yQb = select(0.0, 1.0, pQbH < 0.5);

  state[sm] = vec2<f32>(ySmH, pSmH);
  state[rm] = vec2<f32>(yRmH, pRmH);
  state[q] = vec2<f32>(yQ, pQH);
  state[qb] = vec2<f32>(yQb, pQbH);
}

// Stage 13: Settle ALL 95 CPU two-phase (Phi1, Phi2) master-slave DFFs (760 junctions!)
// 1 workgroup of 128 threads runs all 4 phases (1,0 -> 0,0 -> 0,1 -> 0,0) x 3 passes + snapshots telemetry!
@compute @workgroup_size(128)
fn latchCpuAll(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let i = lid.x;

  // 4 non-overlapping clock phases: (1,0), (0,0), (0,1), (0,0)
  for (var ph: u32 = 0u; ph < 4u; ph = ph + 1u) {
    if (isRunning && i == 0u) {
      let p1 = select(0.0, 1.0, ph == 0u);
      let p2 = select(0.0, 1.0, ph == 2u);
      state[UEXT_PHI1] = vec2<f32>(p1, 0.0);
      state[UEXT_PHI2] = vec2<f32>(p2, 0.0);
    }
    storageBarrier();

    if (isRunning && i < ${i.cpuLatchCount}u) {
      let base = ${i.cpuLatchesOff}u + i * 8u;
      let sm = tables[base + 0u];
      let rm = tables[base + 1u];
      let qm = tables[base + 2u];
      let qmb = tables[base + 3u];
      let ss = tables[base + 4u];
      let rs = tables[base + 5u];
      let q = tables[base + 6u];
      let qb = tables[base + 7u];

      for (var rp: u32 = 0u; rp < 3u; rp = rp + 1u) {
        evalA10(sm);
        evalA10(rm);
        evalA10(qm);
        evalA10(qmb);
        evalA10(ss);
        evalA10(rs);
        evalA10(q);
        evalA10(qb);
      }
    }
    storageBarrier();
  }

  // Thread 0 updates compact telemetry header in ioBuf (zero overhead!)
  if (isRunning && i == 0u) {
    io[IO_CYCLES] = io[IO_CYCLES] + 1u;
    let r0 = readBitsFromTable(W_REG_Q + 0u, 8u);
    let r1 = readBitsFromTable(W_REG_Q + 8u, 8u);
    let r2 = readBitsFromTable(W_REG_Q + 16u, 8u);
    let r3 = readBitsFromTable(W_REG_Q + 24u, 8u);
    let pc = readBitsFromTable(W_PC_Q, 12u);
    let z = select(0u, 1u, state[tables[W_FLAG_Z]].x > 0.5);
    let c = select(0u, 1u, state[tables[W_FLAG_C]].x > 0.5);
    let h = select(0u, 1u, state[tables[W_FLAG_HALT]].x > 0.5);
    let s0 = readBitsFromTable(W_STACK_Q + 0u, 12u);
    let s1 = readBitsFromTable(W_STACK_Q + 12u, 12u);
    let s2 = readBitsFromTable(W_STACK_Q + 24u, 12u);
    let s3 = readBitsFromTable(W_STACK_Q + 36u, 12u);

    io[IO_REGS_PACKED] = r0 | (r1 << 8u) | (r2 << 16u) | (r3 << 24u);
    io[IO_FLAGS_PC] = pc | (z << 12u) | (c << 13u) | (h << 14u);
    io[IO_STACK_01] = s0 | (s1 << 16u);
    io[IO_STACK_23] = s2 | (s3 << 16u);
    io[IO_HALT] = h;
  }
}

// Optional differential-gate helper: snapshot EVERY register, flag, stack slot & all 240 RAM bytes!
@compute @workgroup_size(64)
fn recordTrace(@builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = io[IO_TRACE_INDEX];
  let valid = idx < ${un}u;
  if (valid) {
    let base = idx * TRACE_STRIDE;
    if (lid.x == 0u) {
      traceBuf[base + 0u] = io[IO_REGS_PACKED];
      traceBuf[base + 1u] = io[IO_FLAGS_PC];
      traceBuf[base + 2u] = io[IO_STACK_01];
      traceBuf[base + 3u] = io[IO_STACK_23];
      traceBuf[base + 4u] = io[IO_CYCLES];
      traceBuf[base + 5u] = io[IO_TX_TAIL];
    }
    // 60 threads pack 4 RAM bytes each -> all 240 RAM bytes directly from RAM SR latch Q outputs!
    if (lid.x < 60u) {
      var packed: u32 = 0u;
      for (var k: u32 = 0u; k < 4u; k = k + 1u) {
        let row = lid.x * 4u + k;
        var bv: u32 = 0u;
        let qOff = W_RAM_Q + row * 8u;
        for (var b: u32 = 0u; b < 8u; b = b + 1u) {
          if (state[tables[qOff + b]].x > 0.5) {
            bv = bv | (1u << b);
          }
        }
        packed = packed | (bv << (k * 8u));
      }
      traceBuf[base + 6u + lid.x] = packed;
    }
  }
  storageBarrier();
  if (valid && lid.x == 0u) {
    io[IO_TRACE_INDEX] = idx + 1u;
  }
}

// Pack all 240 live RAM bytes + 7 register bytes (R0..R3, PC_LO, PC_HI, FLAGS) into io[IO_LIVE_BYTES_BASE..]
// Runs once per interactive frame / readback (64 threads, zero CPU copy for Particles view!).
@compute @workgroup_size(64)
fn packLiveState(@builtin(local_invocation_id) lid: vec3<u32>) {
  if (lid.x < 60u) {
    var packed: u32 = 0u;
    for (var k: u32 = 0u; k < 4u; k = k + 1u) {
      let row = lid.x * 4u + k;
      var bv: u32 = 0u;
      let qOff = W_RAM_Q + row * 8u;
      for (var b: u32 = 0u; b < 8u; b = b + 1u) {
        if (state[tables[qOff + b]].x > 0.5) {
          bv = bv | (1u << b);
        }
      }
      packed = packed | (bv << (k * 8u));
    }
    io[IO_LIVE_BYTES_BASE + lid.x] = packed;
  } else if (lid.x == 60u) {
    io[IO_LIVE_BYTES_BASE + 60u] = io[IO_REGS_PACKED];
  } else if (lid.x == 61u) {
    let fp = io[IO_FLAGS_PC];
    let pcLo = fp & 0xFFu;
    let pcHi = (fp >> 8u) & 0x0Fu;
    let flags = (fp >> 12u) & 0x07u; // bit0=Z, bit1=C, bit2=HALT
    io[IO_LIVE_BYTES_BASE + 61u] = pcLo | (pcHi << 8u) | (flags << 16u);
  }
}
`}class Bs{net;stateAttr;ioAttr;device;stateBuf;topoBuf;thetaBuf;tablesBuf;ioBuf;traceBuf;ioReadBuf;traceReadBuf;bindGroup;pBusLoadPc;pEvalRomAll16;pEvalRomLdrom;pBusLatchInstr;pBusLatchRomIn;pEvalCpuComb;pEvalRamDec;pEvalRamReadMux;pBusMemRead;pBusCommitMmio;pLatchRamAll;pLatchCpuAll;pRecordTrace;pPackLiveState;initStateF32;zeroIoU32=new Uint32Array(ds);rxTail=0;txReadCursor=0;pollInFlight=!1;dispatchInFlight=!1;lastDispatchMs=0;resetGen=0;disposed=!1;deviceLost=!1;onDeviceLostCb;lostAbortListeners=new Set;backend;telemetry={regs:[0,0,0,0],pc:0,z:0,c:0,halt:0,cycles:0,romFetchAddr:0,fetchedWord:0,ramAccessAddr:0,ramWasWrite:!1,ramBytes:new Uint8Array(we),txTail:0};onTxChunk;static create(t,a=Fe){const r=t?.backend;if(!r?.isWebGPUBackend||!r.device)return null;try{return new Bs(r,a)}catch{return null}}constructor(t,a){this.backend=t,this.device=t.device,this.net=nn(),zn(this.net,a),this.device.lost&&typeof this.device.lost.then=="function"&&this.device.lost.then(x=>{if(this.disposed)return;this.deviceLost=!0,this.pollInFlight=!1,this.dispatchInFlight=!1;const U=`WebGPU device lost (${x?.reason||"unknown"})`;for(const R of this.lostAbortListeners)try{R(U)}catch{}this.lostAbortListeners.clear(),this.onDeviceLostCb?.(x??{})}),this.initStateF32=ci(this.net),this.stateAttr=new Se(new Float32Array(this.initStateF32),2),t.createStorageAttribute(this.stateAttr);const r=t.get(this.stateAttr);this.stateBuf=r.buffer;const e=new Uint32Array(this.net.totalSignals*2);for(let x=0;x<this.net.totalSignals;x++)e[x*2+0]=this.net.inA[x],e[x*2+1]=this.net.inB[x];this.topoBuf=this.device.createBuffer({size:e.byteLength,usage:fe.STORAGE|fe.COPY_DST}),this.device.queue.writeBuffer(this.topoBuf,0,e),this.thetaBuf=this.device.createBuffer({size:this.net.theta.byteLength,usage:fe.STORAGE|fe.COPY_DST}),this.device.queue.writeBuffer(this.thetaBuf,0,this.net.theta.buffer,this.net.theta.byteOffset,this.net.theta.byteLength);const n=[],o=x=>{const U=n.length;for(let R=0;R<x.length;R++)n.push(x[R]);return U},d=x=>{const U=n.length;for(let R=0;R<x.length;R++)n.push(x[R].offset,x[R].count);return U},c=o(this.net.cpuCombLevelNodes),g=d(this.net.cpuCombLevels),m=o(this.net.romSliceLevelRelNodes),u=d(this.net.romSliceLevels),b=o(this.net.ramDecLevelNodes),l=d(this.net.ramDecLevels),p=o(this.net.ramMuxSliceLevelRelNodes),y=d(this.net.ramMuxSliceLevels),h=n.length;for(const x of this.net.cpuLatches)n.push(x.sm,x.rm,x.qm,x.qmb,x.ss,x.rs,x.q,x.qb);const w=n.length;for(const x of this.net.ramLatches)n.push(x.sm,x.rm,x.q,x.qb,x.rowWe,x.dataWire);const f=n.length;for(let x=0;x<4;x++)o(this.net.regQ[x]);o(this.net.pcQ);for(let x=0;x<4;x++)o(this.net.stackQ[x]);n.push(this.net.flagZ,this.net.flagC,this.net.flagHalt),o(this.net.memAddrWires),o(this.net.memDataWires),n.push(this.net.memReadEnWire,this.net.memWriteEnWire),o(this.net.romRootOut),o(this.net.ramReadOut),o(this.net.ramQ);const A=new Uint32Array(n);this.tablesBuf=this.device.createBuffer({size:A.byteLength,usage:fe.STORAGE|fe.COPY_DST}),this.device.queue.writeBuffer(this.tablesBuf,0,A),this.ioAttr=new Se(new Uint32Array(ds),1),t.createStorageAttribute(this.ioAttr);const v=t.get(this.ioAttr);this.ioBuf=v.buffer,this.device.queue.writeBuffer(this.ioBuf,0,this.zeroIoU32),this.traceBuf=this.device.createBuffer({size:un*$s*4,usage:fe.STORAGE|fe.COPY_SRC|fe.COPY_DST}),this.ioReadBuf=this.device.createBuffer({size:ds*4,usage:fe.MAP_READ|fe.COPY_DST}),this.traceReadBuf=this.device.createBuffer({size:un*$s*4,usage:fe.MAP_READ|fe.COPY_DST});const T=xi({cpuCombNodesOff:c,cpuCombLevelsOff:g,cpuCombLevelCount:this.net.cpuCombLevels.length,romStart:this.net.romStart,romSliceStride:this.net.romSliceStride,romRelNodesOff:m,romLevelsOff:u,romLevelCount:this.net.romSliceLevels.length,ramDecNodesOff:b,ramDecLevelsOff:l,ramDecLevelCount:this.net.ramDecLevels.length,ramMuxStart:this.net.ramMuxStart,ramMuxSliceStride:this.net.ramMuxSliceStride,ramMuxRelNodesOff:p,ramMuxLevelsOff:y,ramMuxLevelCount:this.net.ramMuxSliceLevels.length,cpuLatchesOff:h,cpuLatchCount:this.net.cpuLatches.length,ramLatchesOff:w,ramLatchCount:this.net.ramLatches.length,wireTableOff:f}),P=this.device.createShaderModule({code:T}),G=this.device.createBindGroupLayout({entries:[{binding:0,visibility:vs,buffer:{type:"storage"}},{binding:1,visibility:vs,buffer:{type:"read-only-storage"}},{binding:2,visibility:vs,buffer:{type:"read-only-storage"}},{binding:3,visibility:vs,buffer:{type:"read-only-storage"}},{binding:4,visibility:vs,buffer:{type:"storage"}},{binding:5,visibility:vs,buffer:{type:"storage"}}]}),k=this.device.createPipelineLayout({bindGroupLayouts:[G]}),M=x=>this.device.createComputePipeline({layout:k,compute:{module:P,entryPoint:x}});this.pBusLoadPc=M("busLoadPc"),this.pEvalRomAll16=M("evalRomAll16"),this.pEvalRomLdrom=M("evalRomLdrom"),this.pBusLatchInstr=M("busLatchInstr"),this.pBusLatchRomIn=M("busLatchRomIn"),this.pEvalCpuComb=M("evalCpuComb"),this.pEvalRamDec=M("evalRamDec"),this.pEvalRamReadMux=M("evalRamReadMux"),this.pBusMemRead=M("busMemRead"),this.pBusCommitMmio=M("busCommitMmio"),this.pLatchRamAll=M("latchRamAll"),this.pLatchCpuAll=M("latchCpuAll"),this.pRecordTrace=M("recordTrace"),this.pPackLiveState=M("packLiveState"),this.bindGroup=this.device.createBindGroup({layout:G,entries:[{binding:0,resource:{buffer:this.stateBuf}},{binding:1,resource:{buffer:this.topoBuf}},{binding:2,resource:{buffer:this.thetaBuf}},{binding:3,resource:{buffer:this.tablesBuf}},{binding:4,resource:{buffer:this.ioBuf}},{binding:5,resource:{buffer:this.traceBuf}}]})}setTxListener(t){this.onTxChunk=t}setDeviceLostListener(t){this.onDeviceLostCb=t,this.deviceLost&&t&&t({reason:"unknown",message:"WebGPU device lost"})}isDeviceLost(){return this.deviceLost}isDispatchInFlight(){return this.dispatchInFlight}getLastDispatchMs(){return this.lastDispatchMs}getTelemetry(){return this.telemetry}getRawIoBuffer(){return this.ioBuf}reset(t=Fe,a=Je){this.disposed||this.deviceLost||(this.resetGen++,this.loadRomThetas(t,a),this.device.queue.writeBuffer(this.stateBuf,0,this.initStateF32.buffer,this.initStateF32.byteOffset,this.initStateF32.byteLength),this.device.queue.writeBuffer(this.ioBuf,0,this.zeroIoU32),this.rxTail=0,this.txReadCursor=0,this.telemetry={regs:[0,0,0,0],pc:0,z:0,c:0,halt:0,cycles:0,romFetchAddr:0,fetchedWord:0,ramAccessAddr:0,ramWasWrite:!1,ramBytes:new Uint8Array(we),txTail:0})}loadRomThetas(t,a=Je){const r=Math.min(Je,a);if(r===Je){zn(this.net,t),this.device.queue.writeBuffer(this.thetaBuf,this.net.romStart*4,this.net.theta.buffer,this.net.theta.byteOffset+this.net.romStart*4,16*this.net.romSliceStride*4);return}const e=new Float32Array(r);for(let n=0;n<16;n++){for(let d=0;d<r;d++){const c=d<t.length?t[d]:0;e[d]=(c>>n&1)===1?Be:Zs}const o=(this.net.romStart+n*this.net.romSliceStride)*4;this.device.queue.writeBuffer(this.thetaBuf,o,e)}}enqueueRxText(t){if(!(!t.length||this.disposed||this.deviceLost)){for(let a=0;a<t.length;a++){const r=t.charCodeAt(a)&255,e=this.rxTail&ur;this.device.queue.writeBuffer(this.ioBuf,(lr+e)*4,new Uint32Array([r])),this.rxTail++}this.device.queue.writeBuffer(this.ioBuf,cr*4,new Uint32Array([this.rxTail]))}}encodeCycles(t,a,r=!1){const e=t.beginComputePass();e.setBindGroup(0,this.bindGroup);for(let n=0;n<a;n++)e.setPipeline(this.pBusLoadPc),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalRomAll16),e.dispatchWorkgroups(16),e.setPipeline(this.pBusLatchInstr),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalRomLdrom),e.dispatchWorkgroups(16),e.setPipeline(this.pBusLatchRomIn),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalCpuComb),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalRamDec),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalRamReadMux),e.dispatchWorkgroups(8),e.setPipeline(this.pBusMemRead),e.dispatchWorkgroups(1),e.setPipeline(this.pEvalCpuComb),e.dispatchWorkgroups(1),e.setPipeline(this.pBusCommitMmio),e.dispatchWorkgroups(1),e.setPipeline(this.pLatchRamAll),e.dispatchWorkgroups(8),e.setPipeline(this.pLatchCpuAll),e.dispatchWorkgroups(1),r&&(e.setPipeline(this.pRecordTrace),e.dispatchWorkgroups(1));e.end()}stepInteractive(t){if(this.disposed||this.deviceLost||this.dispatchInFlight||t<=0)return;const a=performance.now();this.dispatchInFlight=!0;let r=!1;try{const n=this.device.createCommandEncoder();this.encodeCycles(n,t,!1);const o=n.beginComputePass();o.setBindGroup(0,this.bindGroup),o.setPipeline(this.pPackLiveState),o.dispatchWorkgroups(1),o.end(),this.pollInFlight||(this.pollInFlight=!0,r=!0,n.copyBufferToBuffer(this.ioBuf,0,this.ioReadBuf,0,ds*4)),this.device.queue.submit([n.finish()])}catch{this.dispatchInFlight=!1,r&&(this.pollInFlight=!1);return}const e=this.device.queue.onSubmittedWorkDone?.();if(e&&typeof e.then=="function"?e.then(()=>{this.lastDispatchMs=Math.max(.05,performance.now()-a),this.dispatchInFlight=!1}).catch(()=>{this.dispatchInFlight=!1}):(this.lastDispatchMs=Math.max(.05,performance.now()-a),this.dispatchInFlight=!1),r){const n=this.resetGen;this.ioReadBuf.mapAsync(Ns).then(()=>{if(this.disposed||this.deviceLost){this.pollInFlight=!1;return}if(n!==this.resetGen){this.ioReadBuf.unmap(),this.pollInFlight=!1;return}const o=new Uint32Array(this.ioReadBuf.getMappedRange()),d=o[cn],c=o[ln],g=o[go],m=new Uint8Array(we);for(let u=0;u<60;u++){const b=o[Bo+u];m[u*4+0]=b&255,m[u*4+1]=b>>8&255,m[u*4+2]=b>>16&255,m[u*4+3]=b>>24&255}if(this.telemetry={regs:[d&255,d>>8&255,d>>16&255,d>>24&255],pc:c&4095,z:c>>12&1,c:c>>13&1,halt:c>>14&1,cycles:o[rn],romFetchAddr:o[So]&2047,fetchedWord:o[an]&65535,ramAccessAddr:o[Po]&255,ramWasWrite:o[To]===1,ramBytes:m,txTail:g},g>this.txReadCursor){let u="";for(;this.txReadCursor<g;){const b=o[bo+(this.txReadCursor&yo)]&255;u+=String.fromCharCode(b),this.txReadCursor++}u.length>0&&this.onTxChunk?.(u)}this.ioReadBuf.unmap(),this.pollInFlight=!1}).catch(()=>{this.pollInFlight=!1})}}async stepExactAndReadback(t){await this.waitPollIdle(),this.pollInFlight=!0;const a=this.net.totalSignals*2*4,r=this.device.createBuffer({size:a,usage:fe.MAP_READ|fe.COPY_DST});let e=!1,n=!1;try{const o=this.device.createCommandEncoder();t>0&&this.encodeCycles(o,t,!1);const d=o.beginComputePass();d.setBindGroup(0,this.bindGroup),d.setPipeline(this.pPackLiveState),d.dispatchWorkgroups(1),d.end(),o.copyBufferToBuffer(this.ioBuf,0,this.ioReadBuf,0,ds*4),o.copyBufferToBuffer(this.stateBuf,0,r,0,a),this.device.queue.submit([o.finish()]),await Promise.all([this.awaitGpu(this.ioReadBuf.mapAsync(Ns)).then(()=>{e=!0}),this.awaitGpu(r.mapAsync(Ns)).then(()=>{n=!0})]);const c=new Uint32Array(this.ioReadBuf.getMappedRange()),g=c[cn],m=c[ln],u=c[go],b=new Uint8Array(we);for(let h=0;h<60;h++){const w=c[Bo+h];b[h*4+0]=w&255,b[h*4+1]=w>>8&255,b[h*4+2]=w>>16&255,b[h*4+3]=w>>24&255}const l={regs:[g&255,g>>8&255,g>>16&255,g>>24&255],pc:m&4095,z:m>>12&1,c:m>>13&1,halt:m>>14&1,cycles:c[rn],romFetchAddr:c[So]&2047,fetchedWord:c[an]&65535,ramAccessAddr:c[Po]&255,ramWasWrite:c[To]===1,ramBytes:b,txTail:u};this.telemetry=l;let p="";for(;this.txReadCursor<u;){const h=c[bo+(this.txReadCursor&yo)]&255;p+=String.fromCharCode(h),this.txReadCursor++}p.length>0&&this.onTxChunk?.(p);const y=new Float32Array(r.getMappedRange()).slice();return this.ioReadBuf.unmap(),e=!1,r.unmap(),n=!1,{telemetry:l,txChunk:p,stateF32:y}}finally{if(e)try{this.ioReadBuf.unmap()}catch{}if(n)try{r.unmap()}catch{}try{r.destroy()}catch{}this.pollInFlight=!1}}awaitGpu(t){return this.disposed?Promise.reject(new Error("Aq8rGpuKernel disposed")):this.deviceLost?Promise.reject(new Error("WebGPU device lost")):new Promise((a,r)=>{let e=!1;const n=o=>{e||(e=!0,r(new Error(o)))};this.lostAbortListeners.add(n),t.then(o=>{if(!e){if(e=!0,this.lostAbortListeners.delete(n),this.deviceLost){r(new Error("WebGPU device lost"));return}if(this.disposed){r(new Error("Aq8rGpuKernel disposed"));return}a(o)}},o=>{e||(e=!0,this.lostAbortListeners.delete(n),r(o))})})}async waitPollIdle(){const t=performance.now()+2e3;for(;(this.pollInFlight||this.dispatchInFlight)&&!this.disposed&&!this.deviceLost;){if(performance.now()>t)throw new Error("Timed out waiting for in-flight WebGPU dispatch to finish");await new Promise(a=>setTimeout(a,4))}if(this.disposed)throw new Error("Aq8rGpuKernel disposed");if(this.deviceLost)throw new Error("WebGPU device lost")}async benchmarkThroughput(t=256){await this.waitPollIdle(),this.pollInFlight=!0;try{this.reset(Fe),this.enqueueRxText(`fib 10
`),await this.awaitGpu(this.device.queue.onSubmittedWorkDone());const a=performance.now(),r=this.device.createCommandEncoder();this.encodeCycles(r,t,!1),this.device.queue.submit([r.finish()]),await this.awaitGpu(this.device.queue.onSubmittedWorkDone());const e=Math.max(.01,performance.now()-a),n=Math.round(t/e*1e3);return{backend:"webgpu",junctionsPerCycle:fo,cyclesExecuted:t,elapsedMs:Number(e.toFixed(2)),cyclesPerSec:n,junctionEvalsPerSec:n*fo}}finally{this.pollInFlight=!1,this.reset(Fe)}}async runDifferentialGate(t=1e3,a=24){await this.waitPollIdle(),this.pollInFlight=!0;const r=performance.now();let e=0,n=0,o=null,d=1370080231;const c=()=>(d=Math.imul(d,1664525)+1013904223>>>0,d),g=u=>c()%u,m=(u=48)=>{const b=new Uint16Array(u);for(let l=0;l<u-1;l++){const p=g(16),y=g(4),h=g(4);if(p===0)b[l]=Te(Re.LDI,y,0,g(256));else if(p===1)b[l]=Te(Re.ADD,y,h);else if(p===2)b[l]=Te(Re.SUB,y,h);else if(p===3)b[l]=Te(Re.AND,y,h);else if(p===4)b[l]=Te(Re.XOR,y,h);else if(p===5)b[l]=Te(Re.OR,y,h);else if(p===6)b[l]=Te(Re.ADDI,y,0,g(256));else if(p===7)b[l]=Te(Re.CMPI,y,0,g(256));else if(p===8)b[l]=Te(Re.LD,y,0,g(we));else if(p===9)b[l]=Te(Re.ST,y,0,g(we));else if(p===10)b[l]=Te(Re.LDR,y,h);else if(p===11)b[l]=Te(Re.STR,y,h);else if(p===12)b[l]=Cn(Re.JMP,g(u-1));else if(p===13)b[l]=Cn(Re.JAL,g(u-1));else if(p===14){const w=[oo.BEQ,oo.BNE,oo.BCS,oo.BCC][g(4)],f=g(u-1),A=Math.max(-16,Math.min(16,f-(l+1)));b[l]=pa(w,A&255)}else{const w=[as.RET,as.MOV,as.SHR,as.SHL,as.CMP,as.LDROM][g(6)];b[l]=Ln(w,y,h)}}return b[u-1]=Ln(as.HALT),b};try{const u=a*$s*4,b=new Uint16Array(Je);this.loadRomThetas(b,Je);for(let k=0;k<t;k++){const M=m(48);b.fill(0),b.set(M),this.reset(b,48);const x=this.device.createCommandEncoder();this.encodeCycles(x,a,!0),x.copyBufferToBuffer(this.traceBuf,0,this.traceReadBuf,0,u),this.device.queue.submit([x.finish()]);const U=new wo(b),R=new ma(b),C=[];for(let E=0;E<a;E++){U.stepCycle(),R.step();const B=U.snapshot(),I=R.snapshot();(B.pc!==I.pc||B.z!==I.z||B.c!==I.c||B.halt!==I.halt)&&(n++,o||(o=`p=${k} c=${E} CPU!=Oracle`)),C.push(B)}await this.awaitGpu(this.traceReadBuf.mapAsync(Ns,0,u));const S=new Uint32Array(this.traceReadBuf.getMappedRange(0,u));for(let E=0;E<a;E++){e++;const B=E*$s,I=S[B+0],z=S[B+1],X=S[B+2],j=S[B+3],J=C[E],W=I&255,Y=I>>8&255,rt=I>>16&255,et=I>>24&255,st=z&4095,Mt=z>>12&1,tt=z>>13&1,St=z>>14&1,At=X&4095,K=X>>16&4095,ot=j&4095,N=j>>16&4095;if(W!==J.regs[0]||Y!==J.regs[1]||rt!==J.regs[2]||et!==J.regs[3]||st!==J.pc||Mt!==J.z||tt!==J.c||St!==J.halt||At!==J.stack[0]||K!==J.stack[1]||ot!==J.stack[2]||N!==J.stack[3])n++,o||(o=`p=${k} c=${E} GPU(pc=${st},r=[${W},${Y},${rt},${et}],z=${Mt},c=${tt},h=${St}) != CPU(pc=${J.pc},r=[${J.regs}])`);else for(let $=0;$<we;$++){const Q=S[B+6+($>>2)]>>($&3)*8&255;if(Q!==J.ram[$]){n++,o||(o=`p=${k} c=${E} RAM[0x${$.toString(16)}] GPU=${Q} != CPU=${J.ram[$]}`);break}}}this.traceReadBuf.unmap()}const l=Math.max(.01,performance.now()-r),p=Math.round(e/l*1e3);this.reset(Fe);const y=Mo(`ldi r0, 'O'
st r0, [0xF0]
ldi r0, 'K'
st r0, [0xF0]
ldi r0, 10
st r0, [0xF0]
ret`,2048),w=[`echo aquarius
`,`23 + 89
`,`poke 0x10 42
`,`peek 0x10
`,`fib 10
`,`run ${Array.from(y.words,k=>k.toString(16).toUpperCase().padStart(4,"0")).join(" ")}
`],f=new wo(Fe);let A="";f.bus.onTxByte=k=>{A+=String.fromCharCode(k)};const v=async k=>{const M=this.device.createCommandEncoder();this.encodeCycles(M,k,!1),M.copyBufferToBuffer(this.ioBuf,0,this.ioReadBuf,0,ds*4),this.device.queue.submit([M.finish()]),await this.awaitGpu(this.ioReadBuf.mapAsync(Ns));const x=new Uint32Array(this.ioReadBuf.getMappedRange()),U=x[go];let R="";for(;this.txReadCursor<U;)R+=String.fromCharCode(x[bo+(this.txReadCursor&yo)]&255),this.txReadCursor++;return this.ioReadBuf.unmap(),R};let T=await v(600);for(let k=0;k<600;k++)f.stepCycle();for(const k of w){this.enqueueRxText(k);for(let M=0;M<k.length;M++)f.bus.rxQueue.push(k.charCodeAt(M)&255);T+=await v(3200);for(let M=0;M<3200;M++)f.stepCycle()}const P=T===A,G=P&&T.includes("aquarius")&&T.includes("112 (0x70)")&&T.includes("0x2A (42)")&&T.includes("0 1 1 2 3 5 8 13 21 34")&&T.includes("OK");return{programsTested:t,totalCyclesCompared:e,disagreements:n,firstMismatch:o,elapsedMs:Number(l.toFixed(1)),cyclesPerSec:p,monitorSessionPassed:G,monitorTranscriptMatch:P,monitorTranscript:T,totalJunctionsOnGpu:fo,zeroCpuRenderCopy:!0,passed:n===0&&G}}finally{this.pollInFlight=!1,this.reset(Fe)}}dispose(){this.disposed=!0,this.pollInFlight=!1,this.dispatchInFlight=!1,this.onDeviceLostCb=void 0;for(const t of this.lostAbortListeners)try{t("Aq8rGpuKernel disposed")}catch{}this.lostAbortListeners.clear();try{typeof this.backend?.destroyAttribute=="function"?(this.backend.destroyAttribute(this.stateAttr),this.backend.destroyAttribute(this.ioAttr)):(this.stateBuf.destroy(),this.ioBuf.destroy())}catch{}try{this.topoBuf.destroy()}catch{}try{this.thetaBuf.destroy()}catch{}try{this.tablesBuf.destroy()}catch{}try{this.traceBuf.destroy()}catch{}try{this.ioReadBuf.destroy()}catch{}try{this.traceReadBuf.destroy()}catch{}}}const Ri={low:12,medium:24,high:36},Qt={MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128},Ws=1,ge=4,dr=0,hr=5,mr=9,pr=14,fr=26,yn=40,xn=yn+5*qe,Rn=xn+5*qe,_n=Rn+5*qe,_i=_n+5*qe;function Mi(i){const t=new Float32Array(_i);return t.set(i.shellA,dr),t.set(i.shellMid,hr),t.set(i.shellOmegaPsi,mr),t.set(i.vesselCos,pr),t.set(i.vesselSin,fr),t.set(i.invTab0,yn),t.set(i.invTab1,xn),t.set(i.fwdTab0,Rn),t.set(i.fwdTab1,_n),t}function qn(i,t=new Uint32Array(64)){t.fill(0);for(let a=0;a<i.length;a++)t[a>>2]|=(i[a]&255)<<(a&3)*8;return t}function wi(){const i=hs[0],t=hs[1],a=hs[2],r=hs[3],e=hs[4];return`
const TAU_F: f32 = ${Ve.toPrecision(9)};
const INV_TAU_F: f32 = ${Xs.toPrecision(9)};
const R_VESSEL_F: f32 = ${ys.toPrecision(9)};
const H_VESSEL_F: f32 = ${Io.toPrecision(9)};
const R_RING_F: f32 = ${xs.toPrecision(9)};
const TAU_PER_SEC_F: f32 = ${Co.toPrecision(9)};
const OMEGA_SWIRL_F: f32 = ${Ks.toPrecision(9)};
const TABLE_W: u32 = ${qe}u;
const TABLE_W_F: f32 = ${qe}.0;
const RADIX_K: u32 = ${me}u;
const RADIX_M: u32 = ${Ce}u;

const OFF_SHELL_A: u32 = ${dr}u;
const OFF_SHELL_MID: u32 = ${hr}u;
const OFF_SHELL_OMEGA: u32 = ${mr}u;
const OFF_VESSEL_COS: u32 = ${pr}u;
const OFF_VESSEL_SIN: u32 = ${fr}u;
const OFF_INV0: u32 = ${yn}u;
const OFF_INV1: u32 = ${xn}u;
const OFF_FWD0: u32 = ${Rn}u;
const OFF_FWD1: u32 = ${_n}u;

struct Params {
  t_sec: f32,
  count: u32,
  per_byte: u32,
  force_write: u32,
};

fn wrap_tau(x: f32) -> f32 {
  return x - TAU_F * floor(x * INV_TAU_F);
}

fn hash_to_tau(x_in: u32) -> f32 {
  var x: u32 = x_in + 0x9e3779b9u;
  x = (x ^ (x >> 16u)) * 0x85ebca6bu;
  x = (x ^ (x >> 13u)) * 0xc2b2ae35u;
  x = x ^ (x >> 16u);
  return f32(x & 0x00FFFFFFu) * (TAU_F / 16777216.0);
}

fn base_psi(idx: u32) -> f32 {
  return hash_to_tau(idx);
}

fn base_lam(idx: u32) -> f32 {
  return hash_to_tau(idx ^ 0xA5A55A5Au);
}

fn symbols_to_rgb(k: u32, m: u32, s: u32) -> vec3<f32> {
  let h = f32(k % 12u) / 12.0;
  var sat: f32 = ${i[0]};
  var gain: f32 = ${i[1]};
  if (s == 1u) {
    sat = ${t[0]};
    gain = ${t[1]};
  } else if (s == 2u) {
    sat = ${a[0]};
    gain = ${a[1]};
  } else if (s == 3u) {
    sat = ${r[0]};
    gain = ${r[1]};
  } else if (s >= 4u) {
    sat = ${e[0]};
    gain = ${e[1]};
  }
  let val = (${nr} + ${rr} * (f32(min(m, 11u)) / 12.0)) * gain;
  let h6 = h * 6.0;
  let rRaw = clamp(abs((h6 % 6.0) - 3.0) - 1.0, 0.0, 1.0);
  let gRaw = clamp(abs(((h6 + 4.0) % 6.0) - 3.0) - 1.0, 0.0, 1.0);
  let bRaw = clamp(abs(((h6 + 2.0) % 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return vec3<f32>(
    ((rRaw - 1.0) * sat + 1.0) * val,
    ((gRaw - 1.0) * sat + 1.0) * val,
    ((bRaw - 1.0) * sat + 1.0) * val
  );
}

// --- Pass 1: Write (psi0, lam0, shell) ONLY when machine byte changes (or force_write == 1) ---
@group(0) @binding(0) var<uniform> wParams: Params;
@group(0) @binding(1) var<storage, read> wExpectedBytes: array<u32>;
@group(0) @binding(2) var<storage, read_write> wPhaseState: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> wParity: array<atomic<u32>>;

@compute @workgroup_size(128)
fn writeChannels(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= wParams.count) { return; }
  let slot = idx / wParams.per_byte;
  let wWord = wExpectedBytes[slot >> 2u];
  let newByte = (wWord >> ((slot & 3u) * 8u)) & 0xFFu;
  let prev = wPhaseState[idx];
  let prevByte = u32(prev.w + 0.5);
  if (wParams.force_write != 0u || prev.w < -0.5 || prevByte != newByte) {
    let k = newByte % RADIX_K;
    let rem = newByte / RADIX_K;
    let m = rem % RADIX_M;
    let s = rem / RADIX_M;
    let step12 = TAU_F / 12.0;
    let p0 = wrap_tau(base_psi(idx) + f32(k) * step12);
    let l0 = wrap_tau(base_lam(idx) + f32(m) * step12);
    wPhaseState[idx] = vec4<f32>(p0, l0, f32(s), f32(newByte));
    atomicAdd(&wParity[6u], 1u);
  }
}

// --- Pass 2: Advance exact closed-form 3D world position (channels_kernels.cu) ---
@group(0) @binding(0) var<uniform> aParams: Params;
@group(0) @binding(1) var<storage, read> aPhaseState: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> aTables: array<f32>;
@group(0) @binding(3) var<storage, read_write> aPosOut: array<vec4<f32>>;

@compute @workgroup_size(128)
fn advancePositions(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= aParams.count) { return; }

  let st = aPhaseState[idx];
  let psi0 = st.x;
  let lam0 = st.y;
  let shell = u32(st.z + 0.5);
  let vessel = idx % 12u;

  let aVal = aTables[OFF_SHELL_A + shell];
  let omegaPsi = aTables[OFF_SHELL_OMEGA + shell];

  let tau = aParams.t_sec * TAU_PER_SEC_F;
  let phase = psi0 + omegaPsi * tau;
  let aMod = wrap_tau(phase);
  let idxF = aMod * (INV_TAU_F * TABLE_W_F);
  let iFloor = floor(idxF);
  let i0 = u32(i32(iFloor)) & (TABLE_W - 1u);
  let frac = idxF - iFloor;
  let rel = shell * TABLE_W + i0;
  let theta = aTables[OFF_INV0 + rel] + frac * (aTables[OFF_INV1 + rel] - aTables[OFF_INV0 + rel]);

  let cs = cos(theta);
  let sn = sin(theta);
  let u = 0.5 - aVal * cs;
  let su = sqrt(max(u, 1e-6));
  let w = aVal * sn / su;

  let lam = lam0 + tau * OMEGA_SWIRL_F;
  let xl = su * sin(lam) * R_VESSEL_F;
  let yl = su * cos(lam) * R_VESSEL_F;
  let zl = w * H_VESSEL_F;

  let cn = aTables[OFF_VESSEL_COS + vessel];
  let snp = aTables[OFF_VESSEL_SIN + vessel];
  let xw = cn * R_RING_F + xl * cn - yl * snp;
  let yw = snp * R_RING_F + xl * snp + yl * cn;

  aPosOut[idx] = vec4<f32>(xw, yw, zl, f32(vessel));
}

// --- Pass 3: Decode STRICTLY from 3D world position, colour from decoded (k, m, s), verify parity ---
// NOTE: phaseState is NOT even bound in this pipeline!
@group(0) @binding(0) var<uniform> dParams: Params;
@group(0) @binding(1) var<storage, read> dPosIn: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> dTables: array<f32>;
@group(0) @binding(3) var<storage, read_write> dColorOut: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> dDecodedOut: array<u32>;
@group(0) @binding(5) var<storage, read> dExpectedBytes: array<u32>;
@group(0) @binding(6) var<storage, read_write> dParity: array<atomic<u32>>;

@compute @workgroup_size(128)
fn decodeAndColor(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= dParams.count) { return; }

  let pos = dPosIn[idx];
  let vessel = idx % 12u;
  let cn = dTables[OFF_VESSEL_COS + vessel];
  let snp = dTables[OFF_VESSEL_SIN + vessel];

  // 1. Invert vessel ring transform -> local (xl, yl, zl)
  let dx = pos.x - cn * R_RING_F;
  let dy = pos.y - snp * R_RING_F;
  let xl = dx * cn + dy * snp;
  let yl = -dx * snp + dy * cn;
  let zl = pos.z;

  let u = (xl * xl + yl * yl) / (R_VESSEL_F * R_VESSEL_F);
  let w = zl / H_VESSEL_F;
  let du = 0.5 - u;
  let tau = dParams.t_sec * TAU_PER_SEC_F;

  // 2. Channel 3: shell index from torus invariant a_meas = sqrt((0.5 - u)^2 + u*w^2)
  let a_meas = sqrt(du * du + u * w * w);
  let s_rec: u32 =
    select(0u, 1u, a_meas >= dTables[OFF_SHELL_MID + 0u]) +
    select(0u, 1u, a_meas >= dTables[OFF_SHELL_MID + 1u]) +
    select(0u, 1u, a_meas >= dTables[OFF_SHELL_MID + 2u]) +
    select(0u, 1u, a_meas >= dTables[OFF_SHELL_MID + 3u]);

  // 3. Channel 2: swirl symbol m (Theorem A5) directly from local (xl, yl)
  var lam_meas = atan2(xl, yl);
  if (lam_meas < 0.0) { lam_meas = lam_meas + TAU_F; }
  let delta_lam = wrap_tau(lam_meas - base_lam(idx) - tau * OMEGA_SWIRL_F);
  let sc_l = delta_lam * (12.0 * INV_TAU_F);
  var m_signed: i32 = i32(floor(sc_l + 0.5)) % 12;
  if (m_signed < 0) { m_signed = m_signed + 12; }
  let m_rec: u32 = u32(m_signed);

  // 4. Channel 1: meridional symbol k using recovered shell s_rec
  let su = sqrt(max(u, 1e-6));
  var th_meas = atan2(w * su, du);
  if (th_meas < 0.0) { th_meas = th_meas + TAU_F; }
  let thMod = wrap_tau(th_meas);
  let tIdxF = thMod * (INV_TAU_F * TABLE_W_F);
  let tFloor = floor(tIdxF);
  let ti0 = u32(i32(tFloor)) & (TABLE_W - 1u);
  let tFrac = tIdxF - tFloor;
  let tRel = s_rec * TABLE_W + ti0;
  let psi_meas = dTables[OFF_FWD0 + tRel] + tFrac * (dTables[OFF_FWD1 + tRel] - dTables[OFF_FWD0 + tRel]);
  let delta_psi = wrap_tau(psi_meas - base_psi(idx) - dTables[OFF_SHELL_OMEGA + s_rec] * tau);
  let sc_p = delta_psi * (12.0 * INV_TAU_F);
  var k_signed: i32 = i32(floor(sc_p + 0.5)) % 12;
  if (k_signed < 0) { k_signed = k_signed + 12; }
  let k_rec: u32 = u32(k_signed);

  // 5. Rebuild byte b = k + 12*m + 144*s and colour STRICTLY from decoded (k_rec, m_rec, s_rec)
  let b_rec = k_rec + 12u * m_rec + 144u * s_rec;
  let rgb = symbols_to_rgb(k_rec, m_rec, s_rec);
  let slot = idx / dParams.per_byte;
  let isReg = select(0.0, 1.0, slot >= ${Qe}u);

  dColorOut[idx] = vec4<f32>(rgb.x, rgb.y, rgb.z, isReg);
  dDecodedOut[idx] = k_rec | (m_rec << 8u) | (s_rec << 16u) | (b_rec << 24u);

  // 6. Per-frame parity gate against machine's live byte
  atomicAdd(&dParity[5u], 1u);
  let eWord = dExpectedBytes[slot >> 2u];
  let b_exp = (eWord >> ((slot & 3u) * 8u)) & 0xFFu;
  if (b_rec != b_exp) {
    atomicAdd(&dParity[0u], 1u);
    let k_exp = b_exp % 12u;
    let rem_exp = b_exp / 12u;
    let m_exp = rem_exp % 12u;
    let s_exp = rem_exp / 12u;
    if (k_rec != k_exp) { atomicAdd(&dParity[1u], 1u); }
    if (m_rec != m_exp) { atomicAdd(&dParity[2u], 1u); }
    if (s_rec != s_exp) { atomicAdd(&dParity[3u], 1u); }
  }
}
`}function Ai(){const i=new $e,t=new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),a=new Float32Array([0,0,1,0,0,1,1,1]);return i.setAttribute("position",new Ne(t,3)),i.setAttribute("uv",new Ne(a,2)),i.setIndex([0,1,2,2,1,3]),i}class $n{group=new Is;tier;byteSlots=Qs;particlesPerByte;totalParticles;isWebGPU;tables;unitGeo;material;mesh;vesselOffsetData;vesselOffsetTex;uCameraLocalPos=ft(new lt(25.8,.5,-.2));uExplode=ft(0);device=null;posStorageAttr=null;colorStorageAttr=null;posBuf=null;colorBuf=null;decodedBuf=null;phaseStateBuf=null;tablesBuf=null;expectedBytesBuf=null;paramsBuf=null;parityBuf=null;parityReadBuf=null;pWrite=null;pAdvance=null;pDecode=null;bgWrite=null;bgAdvance=null;bgDecode=null;paramsScratch=new ArrayBuffer(16);paramsF32=new Float32Array(this.paramsScratch);paramsU32=new Uint32Array(this.paramsScratch);zeroParityU32=new Uint32Array(8);parityPollInFlight=!1;lastParityPollMs=0;cpuPosAttr=null;cpuColAttr=null;cpuPsi0;cpuLam0;cpuShell;cpuWrittenByte;cpuExpectedBytes=new Uint8Array(Qs);benchBytes=ar();benchWords=qn(this.benchBytes);lastSource=null;forceWritePending=!0;disposed=!1;passGKernel=new fa;liveParity;constructor(t,a,r){this.tier=a,this.particlesPerByte=Ri[a],this.totalParticles=this.byteSlots*this.particlesPerByte,this.tables=Za(),this.cpuPsi0=new Float32Array(this.totalParticles),this.cpuLam0=new Float32Array(this.totalParticles),this.cpuShell=new Uint8Array(this.totalParticles),this.cpuWrittenByte=new Int16Array(this.byteSlots).fill(-1),this.vesselOffsetData=new Float32Array(ht*4);for(let c=0;c<ht;c++)this.vesselOffsetData[c*4+3]=Os(c);this.vesselOffsetTex=new fs(this.vesselOffsetData,ht,1,gs,bs),this.vesselOffsetTex.minFilter=_e,this.vesselOffsetTex.magFilter=_e,this.vesselOffsetTex.generateMipmaps=!1,this.vesselOffsetTex.needsUpdate=!0;const e=t?.backend,n=!!(e?.isWebGPUBackend&&e?.device&&e?.createStorageAttribute);let o=!1;if(n)try{const c=e.device;this.device=c,this.posStorageAttr=new Se(new Float32Array(this.totalParticles*4),4),this.colorStorageAttr=new Se(new Float32Array(this.totalParticles*4),4),e.createStorageAttribute(this.posStorageAttr),e.createStorageAttribute(this.colorStorageAttr),this.posBuf=e.get(this.posStorageAttr).buffer,this.colorBuf=e.get(this.colorStorageAttr).buffer;const g=new Float32Array(this.totalParticles*4);for(let y=0;y<this.totalParticles;y++)g[y*4+3]=-1;this.phaseStateBuf=c.createBuffer({size:g.byteLength,usage:Qt.STORAGE|Qt.COPY_DST}),c.queue.writeBuffer(this.phaseStateBuf,0,g);const m=Mi(this.tables);this.tablesBuf=c.createBuffer({size:m.byteLength,usage:Qt.STORAGE|Qt.COPY_DST}),c.queue.writeBuffer(this.tablesBuf,0,m),this.expectedBytesBuf=c.createBuffer({size:256,usage:Qt.STORAGE|Qt.COPY_DST}),c.queue.writeBuffer(this.expectedBytesBuf,0,this.benchWords),this.decodedBuf=c.createBuffer({size:this.totalParticles*4,usage:Qt.STORAGE|Qt.COPY_SRC}),this.paramsBuf=c.createBuffer({size:16,usage:Qt.UNIFORM|Qt.COPY_DST}),this.parityBuf=c.createBuffer({size:32,usage:Qt.STORAGE|Qt.COPY_SRC|Qt.COPY_DST}),this.parityReadBuf=c.createBuffer({size:32,usage:Qt.MAP_READ|Qt.COPY_DST});const u=c.createShaderModule({code:wi()}),b=c.createBindGroupLayout({entries:[{binding:0,visibility:ge,buffer:{type:"uniform"}},{binding:1,visibility:ge,buffer:{type:"read-only-storage"}},{binding:2,visibility:ge,buffer:{type:"storage"}},{binding:3,visibility:ge,buffer:{type:"storage"}}]});this.pWrite=c.createComputePipeline({layout:c.createPipelineLayout({bindGroupLayouts:[b]}),compute:{module:u,entryPoint:"writeChannels"}}),this.bgWrite=c.createBindGroup({layout:b,entries:[{binding:0,resource:{buffer:this.paramsBuf}},{binding:1,resource:{buffer:this.expectedBytesBuf}},{binding:2,resource:{buffer:this.phaseStateBuf}},{binding:3,resource:{buffer:this.parityBuf}}]});const l=c.createBindGroupLayout({entries:[{binding:0,visibility:ge,buffer:{type:"uniform"}},{binding:1,visibility:ge,buffer:{type:"read-only-storage"}},{binding:2,visibility:ge,buffer:{type:"read-only-storage"}},{binding:3,visibility:ge,buffer:{type:"storage"}}]});this.pAdvance=c.createComputePipeline({layout:c.createPipelineLayout({bindGroupLayouts:[l]}),compute:{module:u,entryPoint:"advancePositions"}}),this.bgAdvance=c.createBindGroup({layout:l,entries:[{binding:0,resource:{buffer:this.paramsBuf}},{binding:1,resource:{buffer:this.phaseStateBuf}},{binding:2,resource:{buffer:this.tablesBuf}},{binding:3,resource:{buffer:this.posBuf}}]});const p=c.createBindGroupLayout({entries:[{binding:0,visibility:ge,buffer:{type:"uniform"}},{binding:1,visibility:ge,buffer:{type:"read-only-storage"}},{binding:2,visibility:ge,buffer:{type:"read-only-storage"}},{binding:3,visibility:ge,buffer:{type:"storage"}},{binding:4,visibility:ge,buffer:{type:"storage"}},{binding:5,visibility:ge,buffer:{type:"read-only-storage"}},{binding:6,visibility:ge,buffer:{type:"storage"}}]});this.pDecode=c.createComputePipeline({layout:c.createPipelineLayout({bindGroupLayouts:[p]}),compute:{module:u,entryPoint:"decodeAndColor"}}),this.bgDecode=c.createBindGroup({layout:p,entries:[{binding:0,resource:{buffer:this.paramsBuf}},{binding:1,resource:{buffer:this.posBuf}},{binding:2,resource:{buffer:this.tablesBuf}},{binding:3,resource:{buffer:this.colorBuf}},{binding:4,resource:{buffer:this.decodedBuf}},{binding:5,resource:{buffer:this.expectedBytesBuf}},{binding:6,resource:{buffer:this.parityBuf}}]}),o=!0}catch{o=!1}this.isWebGPU=o;const d=Ai();this.unitGeo=new ze,this.unitGeo.index=d.index,this.unitGeo.setAttribute("position",d.getAttribute("position")),this.unitGeo.setAttribute("uv",d.getAttribute("uv")),this.unitGeo.instanceCount=this.totalParticles,this.unitGeo.boundingSphere=new Xe(new lt(0,0,0),26),this.isWebGPU||(this.cpuPosAttr=new oe(new Float32Array(this.totalParticles*4),4),this.cpuColAttr=new oe(new Float32Array(this.totalParticles*4),4),this.cpuPosAttr.setUsage(wn),this.cpuColAttr.setUsage(wn),this.unitGeo.setAttribute("aChanPos",this.cpuPosAttr),this.unitGeo.setAttribute("aChanCol",this.cpuColAttr)),this.material=this.createMaterial(r),this.mesh=new es(this.unitGeo,this.material,this.totalParticles),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2,this.group.add(this.mesh),this.liveParity={backend:this.isWebGPU?"webgpu":"webgl2-cpu",source:"bench",checkedParticles:0,byteSlots:this.byteSlots,totalMismatches:0,kMismatches:0,mMismatches:0,sMismatches:0,colorMismatches:0,writesThisFrame:0,passed:!0}}createMaterial(t){const a=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1});a.forceSinglePass=!0;const r=this.posStorageAttr?ve(this.posStorageAttr,"vec4",this.totalParticles):null,e=this.colorStorageAttr?ve(this.colorStorageAttr,"vec4",this.totalParticles):null,n=this.isWebGPU?null:ae("aChanPos","vec4"),o=this.isWebGPU?null:ae("aChanCol","vec4"),d=this.vesselOffsetTex,c=()=>r?r.element(Cs):n,g=()=>e?e.element(Cs):o;a.positionNode=Rt(()=>{const b=c(),l=g(),p=b.w,y=l.w,h=re(d,Xt(p.add(.5).div(s(ht)),s(.5))),w=b.xyz.add(h.xyz.mul(this.uExplode)),f=this.uCameraLocalPos.sub(w),A=wt(f.length(),s(1.5)),v=f.div(A),T=Z(0,0,1),P=It(Hs(T,v).add(Z(1e-5,0,0))),G=It(Hs(v,P)),k=Yt().x.mul(2).sub(1),M=Yt().y.mul(2).sub(1),x=Lt(s(.022),s(.032),y),U=wt(x,A.mul(.0021).mul(Lt(s(1),s(1.35),y)));return w.add(P.mul(k.mul(U))).add(G.mul(M.mul(U)))})();const m=dn(Rt(()=>g().xyz)(),"vDecodedRgb"),u=s(this.tier==="high"?.82:this.tier==="medium"?.94:1.08);return a.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const f=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(f.greaterThan(0),()=>{ts()})});const b=Yt().x.mul(2).sub(1),l=Yt().y.mul(2).sub(1),p=b.mul(b).add(l.mul(l)),y=Ue(p.mul(-11)),h=Ue(p.mul(-2.8)).mul(.24),w=y.add(h);return ss(wt(m.mul(w).mul(u),Z(0)),Z(1.35))})(),a.opacityNode=s(1),a}getLiveParity(){return this.liveParity}update(t){if(this.disposed)return;this.uCameraLocalPos.value.set(t.cameraLocalPos[0],t.cameraLocalPos[1],t.cameraLocalPos[2]),this.uExplode.value=t.explode;let a=!1;for(let r=0;r<ht;r++){const e=r*4,n=t.vesselDeltas[e],o=t.vesselDeltas[e+1],d=t.vesselDeltas[e+2];(Math.abs(this.vesselOffsetData[e]-n)>1e-6||Math.abs(this.vesselOffsetData[e+1]-o)>1e-6||Math.abs(this.vesselOffsetData[e+2]-d)>1e-6)&&(this.vesselOffsetData[e]=n,this.vesselOffsetData[e+1]=o,this.vesselOffsetData[e+2]=d,a=!0)}a&&(this.vesselOffsetTex.needsUpdate=!0),this.lastSource!==t.source&&(this.lastSource=t.source,this.forceWritePending=!0,this.isWebGPU&&this.device&&this.expectedBytesBuf&&t.source==="bench"&&this.device.queue.writeBuffer(this.expectedBytesBuf,0,this.benchWords)),this.isWebGPU&&this.device&&this.paramsBuf&&this.parityBuf&&this.expectedBytesBuf?this.stepWebGPU(t):this.stepCpuFallback(t),this.passGKernel.step(t.timeSec,this.liveParity.writesThisFrame)}getPassGVisualState(){return this.passGKernel.getSnapshot()}stepWebGPU(t){const a=this.device,r=this.forceWritePending?1:0;this.forceWritePending=!1,this.paramsF32[0]=t.timeSec,this.paramsU32[1]=this.totalParticles,this.paramsU32[2]=this.particlesPerByte,this.paramsU32[3]=r,a.queue.writeBuffer(this.paramsBuf,0,this.paramsScratch),a.queue.writeBuffer(this.parityBuf,0,this.zeroParityU32);const e=Math.ceil(this.totalParticles/128),n=a.createCommandEncoder();t.source==="program"&&t.gpuKernel&&!t.gpuKernel.isDeviceLost()&&n.copyBufferToBuffer(t.gpuKernel.getRawIoBuffer(),qs.LIVE_BYTES_BASE*4,this.expectedBytesBuf,0,256);const o=n.beginComputePass();o.setPipeline(this.pWrite),o.setBindGroup(0,this.bgWrite),o.dispatchWorkgroups(e),o.setPipeline(this.pAdvance),o.setBindGroup(0,this.bgAdvance),o.dispatchWorkgroups(e),o.setPipeline(this.pDecode),o.setBindGroup(0,this.bgDecode),o.dispatchWorkgroups(e),o.end();const d=performance.now();let c=!1;if(!this.parityPollInFlight&&d-this.lastParityPollMs>=100&&this.parityReadBuf&&(this.parityPollInFlight=!0,this.lastParityPollMs=d,c=!0,n.copyBufferToBuffer(this.parityBuf,0,this.parityReadBuf,0,32)),a.queue.submit([n.finish()]),c&&this.parityReadBuf){const g=this.parityReadBuf,m=t.source;g.mapAsync(Ws).then(()=>{if(this.disposed){this.parityPollInFlight=!1;return}const u=new Uint32Array(g.getMappedRange()),b=u[0],l=u[1],p=u[2],y=u[3],h=u[4],w=u[5],f=u[6];g.unmap(),this.parityPollInFlight=!1,this.liveParity={backend:"webgpu",source:m,checkedParticles:w,byteSlots:this.byteSlots,totalMismatches:b,kMismatches:l,mMismatches:p,sMismatches:y,colorMismatches:h,writesThisFrame:f,passed:b===0&&h===0&&w===this.totalParticles}}).catch(()=>{this.parityPollInFlight=!1})}}stepCpuFallback(t){const a=this.cpuExpectedBytes;t.source==="program"?en(t.telemetry.ramBytes,t.telemetry.regs,t.telemetry.pc,t.telemetry.z,t.telemetry.c,t.telemetry.halt,a):a.set(this.benchBytes);const r=this.forceWritePending;this.forceWritePending=!1;const e=this.particlesPerByte;let n=0;for(let l=0;l<this.byteSlots;l++){const p=a[l];if(r||this.cpuWrittenByte[l]!==p){this.cpuWrittenByte[l]=p;const y=l*e;for(let h=0;h<e;h++){const w=y+h,f=Un(w,p);this.cpuPsi0[w]=f.psi0,this.cpuLam0[w]=f.lam0,this.cpuShell[w]=f.shell,n++}}}const o=this.cpuPosAttr.array,d=this.cpuColAttr.array,c=t.timeSec;let g=0,m=0,u=0,b=0;for(let l=0;l<this.totalParticles;l++){const[p,y,h]=jn(this.tables,l,this.cpuPsi0[l],this.cpuLam0[l],this.cpuShell[l],c),w=l*4;o[w+0]=p,o[w+1]=y,o[w+2]=h,o[w+3]=l%ht;const f=sn(this.tables,l,p,y,h,c),A=zo(f.k,f.m,f.s),v=Math.floor(l/e);d[w+0]=A[0],d[w+1]=A[1],d[w+2]=A[2],d[w+3]=v>=Qe?1:0;const T=a[v];if(f.byte!==T){g++;const P=vo(T);f.k!==P.k&&m++,f.m!==P.m&&u++,f.s!==P.s&&b++}}this.cpuPosAttr.needsUpdate=!0,this.cpuColAttr.needsUpdate=!0,this.liveParity={backend:"webgl2-cpu",source:t.source,checkedParticles:this.totalParticles,byteSlots:this.byteSlots,totalMismatches:g,kMismatches:m,mMismatches:u,sMismatches:b,colorMismatches:0,writesThisFrame:n,passed:g===0}}async runFullParityAudit(t,a,r){const e=this.totalParticles,n=this.particlesPerByte,o=new Uint8Array(e);for(let v=0;v<e;v++)o[v]=t[Math.floor(v/n)]&255;let d,c,g,m=0;if(this.isWebGPU&&this.device&&this.posBuf&&this.colorBuf&&this.decodedBuf&&this.expectedBytesBuf){const v=this.device,T=performance.now()+1e3;for(;this.parityPollInFlight&&performance.now()<T;)await new Promise(U=>setTimeout(U,4));const P=qn(t);v.queue.writeBuffer(this.expectedBytesBuf,0,P),this.paramsF32[0]=a,this.paramsU32[1]=e,this.paramsU32[2]=n,this.paramsU32[3]=1,v.queue.writeBuffer(this.paramsBuf,0,this.paramsScratch),v.queue.writeBuffer(this.parityBuf,0,this.zeroParityU32);const G=v.createBuffer({size:e*16,usage:Qt.MAP_READ|Qt.COPY_DST}),k=v.createBuffer({size:e*16,usage:Qt.MAP_READ|Qt.COPY_DST}),M=v.createBuffer({size:e*4,usage:Qt.MAP_READ|Qt.COPY_DST}),x=v.createBuffer({size:32,usage:Qt.MAP_READ|Qt.COPY_DST});try{const U=Math.ceil(e/128),R=v.createCommandEncoder(),C=R.beginComputePass();C.setPipeline(this.pWrite),C.setBindGroup(0,this.bgWrite),C.dispatchWorkgroups(U),C.setPipeline(this.pAdvance),C.setBindGroup(0,this.bgAdvance),C.dispatchWorkgroups(U),C.setPipeline(this.pDecode),C.setBindGroup(0,this.bgDecode),C.dispatchWorkgroups(U),C.end(),R.copyBufferToBuffer(this.posBuf,0,G,0,e*16),R.copyBufferToBuffer(this.colorBuf,0,k,0,e*16),R.copyBufferToBuffer(this.decodedBuf,0,M,0,e*4),R.copyBufferToBuffer(this.parityBuf,0,x,0,32),v.queue.submit([R.finish()]),await Promise.all([G.mapAsync(Ws),k.mapAsync(Ws),M.mapAsync(Ws),x.mapAsync(Ws)]),d=new Float32Array(G.getMappedRange()).slice(),c=new Float32Array(k.getMappedRange()).slice(),g=new Uint32Array(M.getMappedRange()).slice(),m=new Uint32Array(x.getMappedRange())[0],G.unmap(),k.unmap(),M.unmap(),x.unmap()}finally{try{G.destroy()}catch{}try{k.destroy()}catch{}try{M.destroy()}catch{}try{x.destroy()}catch{}}this.forceWritePending=!0}else{d=new Float32Array(e*4),c=new Float32Array(e*4),g=new Uint32Array(e);for(let v=0;v<e;v++){const T=o[v],P=Un(v,T),[G,k,M]=jn(this.tables,v,P.psi0,P.lam0,P.shell,a);d[v*4+0]=G,d[v*4+1]=k,d[v*4+2]=M,d[v*4+3]=v%ht;const x=sn(this.tables,v,G,k,M,a),U=zo(x.k,x.m,x.s);c[v*4+0]=U[0],c[v*4+1]=U[1],c[v*4+2]=U[2],c[v*4+3]=Math.floor(v/n)>=Qe?1:0,g[v]=x.k|x.m<<8|x.s<<16|x.byte<<24}}let u=0,b=0,l=0,p=0,y=0,h=0,w=0,f=0;for(let v=0;v<e;v++){const T=Math.floor(v/n),P=o[v],G=g[v],k=G&255,M=G>>8&255,x=G>>16&255;if((G>>24&255)!==P){u++,T<Qe?b++:l++;const I=vo(P);k!==I.k&&p++,M!==I.m&&y++,x!==I.s&&h++}const R=zo(k,M,x),C=Math.abs(c[v*4+0]-R[0]),S=Math.abs(c[v*4+1]-R[1]),E=Math.abs(c[v*4+2]-R[2]),B=Math.max(C,S,E);B>f&&(f=B),B>1e-4&&w++}const A=ei(this.tables,d,o,a);return{backend:this.isWebGPU?"webgpu":"webgl2-cpu",source:r,tSec:a,totalParticles:e,byteSlots:this.byteSlots,ramByteCount:Qe,regByteCount:this.byteSlots-Qe,totalMismatches:u,ramMismatches:b,regMismatches:l,kMismatches:p,mMismatches:y,sMismatches:h,colorMismatches:w,maxColorRgbError:f,gpuCounterMismatches:m,margins:A,passed:u===0&&w===0&&m===0&&A.passed}}dispose(){this.disposed=!0,this.unitGeo.dispose(),this.material.dispose(),this.vesselOffsetTex.dispose();const t=[this.decodedBuf,this.phaseStateBuf,this.tablesBuf,this.expectedBytesBuf,this.paramsBuf,this.parityBuf,this.parityReadBuf];for(const a of t)try{a?.destroy()}catch{}}}function Vn(i,t=40,a=20){const r=[],e=[],n=[],o=[];for(let g=0;g<=t;g++){const m=g/t,u=Math.min(m,1-m),b=1+.42*Math.exp(-Math.pow(u/.11,2)),l=i*b;for(let p=0;p<=a;p++){const y=p/a,h=yt*y,w=Math.cos(h),f=Math.sin(h);r.push(m,l*w,l*f),e.push(0,w,f),n.push(m,y)}}const d=a+1;for(let g=0;g<t;g++)for(let m=0;m<a;m++){const u=g*d+m,b=u+d,l=b+1,p=u+1;o.push(u,b,p,b,l,p)}const c=new $e;return c.setAttribute("position",new xe(r,3)),c.setAttribute("normal",new xe(e,3)),c.setAttribute("uv",new xe(n,2)),c.setIndex(o),c}class vi{group=new Is;uTimeSec=ft(17.5);uExplode=ft(0);vesselOffsetTex;vesselOffsetData;glassGeo;flowGeo;glassMat;flowMat;glassMesh;flowMesh;computeOutAttr;computeNode;uComputeTime=ft(17.5);constructor(t){this.vesselOffsetData=new Float32Array(ht*4),this.vesselOffsetTex=new fs(this.vesselOffsetData,ht,1,gs,bs),this.vesselOffsetTex.minFilter=_e,this.vesselOffsetTex.magFilter=_e,this.vesselOffsetTex.generateMipmaps=!1,this.vesselOffsetTex.needsUpdate=!0;const a=new Float32Array(ht);for(let n=0;n<ht;n++)a[n]=n;const r=Vn(.056,36,20);this.glassGeo=new ze,this.glassGeo.index=r.index,this.glassGeo.setAttribute("position",r.getAttribute("position")),this.glassGeo.setAttribute("normal",r.getAttribute("normal")),this.glassGeo.setAttribute("uv",r.getAttribute("uv")),this.glassGeo.setAttribute("aChannelId",new oe(a,1)),this.glassGeo.instanceCount=ht,this.glassGeo.boundingSphere=new Xe(new lt(0,0,0),26);const e=Vn(.022,48,16);this.flowGeo=new ze,this.flowGeo.index=e.index,this.flowGeo.setAttribute("position",e.getAttribute("position")),this.flowGeo.setAttribute("normal",e.getAttribute("normal")),this.flowGeo.setAttribute("uv",e.getAttribute("uv")),this.flowGeo.setAttribute("aChannelId",new oe(a,1)),this.flowGeo.instanceCount=ht,this.flowGeo.boundingSphere=new Xe(new lt(0,0,0),26),this.glassMat=this.createChannelGlassMaterial(t),this.flowMat=this.createChannelFlowMaterial(t),this.glassMesh=new es(this.glassGeo,this.glassMat,ht),this.glassMesh.frustumCulled=!1,this.glassMesh.renderOrder=4,this.flowMesh=new es(this.flowGeo,this.flowMat,ht),this.flowMesh.frustumCulled=!1,this.flowMesh.renderOrder=2,this.group.add(this.flowMesh),this.group.add(this.glassMesh),this.computeOutAttr=new Se(new Float32Array(ht*4),4),this.computeNode=this.buildRingComputeNode()}buildChannelPositionNode(){const t=ae("aChannelId","float"),a=this.vesselOffsetTex;return Rt(()=>{const r=se.x,e=se.y,n=se.z,o=t,d=o.add(1).mod(s(ht)),c=o.mul(yt/ht),g=d.mul(yt/ht),m=$t(this.uTimeSec.mul(Me).sub(c)),u=$t(this.uTimeSec.mul(Me).sub(g)),b=re(a,Xt(o.add(.5).div(s(ht)),s(.5))),l=re(a,Xt(d.add(.5).div(s(ht)),s(.5))),p=Z($t(c).mul(Vt).add(b.x),kt(c).mul(Vt).add(b.y),b.z),y=Z($t(g).mul(Vt).add(l.x),kt(g).mul(Vt).add(l.y),l.z),h=y.sub(p),w=wt(h.length(),s(1e-4)),f=h.div(w),A=s(jt-.04).mul(s(1).add(m.mul(_o))),v=s(jt-.04).mul(s(1).add(u.mul(_o))),T=p.add(f.mul(A)),P=y.sub(f.mul(v)),G=Lt(T,P,r),k=Z(0,0,1),M=It(Z(f.y.negate(),f.x,s(0))),x=It(k.sub(f.mul(zt(k,f)))),U=s(1).add(Lt(m,u,r).mul(.05));return G.add(M.mul(e.mul(U))).add(x.mul(n.mul(U)))})()}createChannelGlassMaterial(t){const a=ae("aChannelId","float"),r=this.vesselOffsetTex,e=new qt({transparent:!0,depthWrite:!1,side:Ls,blending:Fr});e.positionNode=this.buildChannelPositionNode();const n=Rt(()=>{const o=a,d=o.add(1).mod(s(ht)),c=o.mul(yt/ht),g=d.mul(yt/ht),m=re(r,Xt(o.add(.5).div(s(ht)),s(.5))),u=re(r,Xt(d.add(.5).div(s(ht)),s(.5))),b=Z($t(c).mul(Vt).add(m.x),kt(c).mul(Vt).add(m.y),m.z),l=Z($t(g).mul(Vt).add(u.x),kt(g).mul(Vt).add(u.y),u.z),p=It(l.sub(b)),y=It(Z(p.y.negate(),p.x,s(0))),h=Z(0,0,1),w=It(h.sub(p.mul(zt(h,p)))),f=Yt().y.mul(yt),A=y.mul($t(f)).add(w.mul(kt(f)));return It(Z(A.x,A.z,A.y.negate()))});return e.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const h=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(h.greaterThan(0),()=>{ts()})});const o=n(),d=It(je.sub(le)),c=xo(d.negate(),o),g=Et(ne(zt(o,d)),s(0),s(1)),m=wt(s(1).sub(g),s(1e-5)),u=s(.04219),b=u.add(s(1).sub(u).mul(Ht(m,s(5)))),l=It(Z(.32,.84,.44)),p=Ht(Et(zt(c,l),s(0),s(1)),s(42)).mul(.85),y=Z(.76,.86,.96).mul(b).mul(Ht(m,s(3.2))).mul(.24);return Z(1,.99,.97).mul(p).add(y)})(),e.opacityNode=Rt(()=>{const o=n(),d=It(je.sub(le)),c=Et(ne(zt(o,d)),s(0),s(1)),g=wt(s(1).sub(c),s(1e-5)),m=Ht(g,s(4.2)),u=s(1).sub(Kt(s(.25),s(.85),this.uExplode).mul(.7));return Et(s(.006).add(m.mul(.22)),s(.004),s(.26)).mul(u)})(),e}createChannelFlowMaterial(t){const a=ae("aChannelId","float"),r=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1});return r.positionNode=this.buildChannelPositionNode(),r.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const W=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(W.greaterThan(0),()=>{ts()})});const e=Yt().x,n=Yt().y.mul(yt),o=a,d=o.add(1).mod(s(ht)),c=o.mul(yt/ht),g=d.mul(yt/ht),m=$t(this.uTimeSec.mul(Me).sub(c)),u=$t(this.uTimeSec.mul(Me).sub(g)),b=s(ko).mul(m.sub(u)),l=Et(b.div(ba),s(-1),s(1)),p=ne(l),y=c.add(yt/(2*ht)),h=$t(this.uTimeSec.mul(Me).sub(y)).mul(2.4),w=e.mul(3).sub(h).add(n.mul(2/yt)),f=e.mul(4).sub(h.mul(1.35)).sub(n.mul(3/yt)),A=Ht(s(.5).add(s(.5).mul(kt(w.mul(yt)))),s(6.5)),v=Ht(s(.5).add(s(.5).mul(kt(f.mul(yt)))),s(8)),T=s(.42).add(s(.58).mul(Ht(s(.5).add(s(.5).mul(kt(Yo(e.mul(4).sub(h.mul(1.4))).mul(yt)))),s(3)))),P=A.mul(.78).add(v.mul(.55)).mul(T),G=It(je.sub(le)),k=It(Z($t(g).sub($t(c)),s(0),kt(c).sub(kt(g)))),M=ne(zt(G,k)),x=Lt(s(1),s(.32),Kt(s(.65),s(.95),M)),U=Kt(s(0),s(.08),e).mul(Kt(s(0),s(.08),s(1).sub(e))),R=Ko(l.mul(3.6)),C=wt(s(0),R),S=wt(s(0),R.negate()),E=s(1).sub(ne(R)),B=Z(1,.42,.045).mul(1.18),I=Z(.05,.36,1).mul(1.32),z=Z(.75,.84,.94).mul(.14),X=B.mul(C).add(I.mul(S)).add(z.mul(E)),j=s(1).sub(Kt(s(.25),s(.85),this.uExplode).mul(.75)),J=Ht(wt(p,s(1e-4)),s(1.15)).mul(P).mul(x).mul(U).mul(j).mul(.92);return ss(wt(X.mul(J),Z(0)),Z(1.15))})(),r.opacityNode=s(1),r}buildRingComputeNode(){const t=ve(this.computeOutAttr,"vec4",ht);return Rt(()=>{const r=Cs,e=r.toFloat(),n=e.add(s(ht-1)).mod(s(ht)),o=e.add(s(1)).mod(s(ht)),d=this.uComputeTime.mul(Me).sub(e.mul(yt/ht)),c=this.uComputeTime.mul(Me).sub(n.mul(yt/ht)),g=this.uComputeTime.mul(Me).sub(o.mul(yt/ht)),m=$t(d),u=$t(c),b=$t(g),l=kt(d).mul(-Me),p=s(ko).mul(m.sub(b)),y=s(ya).mul(m).add(s(ko).mul(m.mul(2).sub(u).sub(b)));t.element(r).assign(We(m,l,p,y))})().compute(ht)}async runGpuParityReadback(t,a=17.5){const r=!!t.backend?.isWebGPUBackend;if(this.uComputeTime.value=a,!r)return{backend:"cpu-f32-fallback",vesselCount:ht,maxQError:0,maxFluxError:0,maxEomResidual:0,passed:!0};await t.computeAsync(this.computeNode);const e=await t.getArrayBufferAsync(this.computeOutAttr),n=new Float32Array(e),o=Array.from({length:ht},(u,b)=>tr(b,a)),d=ga(o);let c=0,g=0,m=0;for(let u=0;u<ht;u++){const b=n[u*4+0],l=n[u*4+1],p=n[u*4+2],y=n[u*4+3],h=o[u],w=xa(u,a),f=Ra(u,a),A=d[u];c=Math.max(c,Math.abs(b-h),Math.abs(l-w)),g=Math.max(g,Math.abs(p-f)),m=Math.max(m,Math.abs(-Me*Me*b+y),Math.abs(y-A))}return{backend:"webgpu",vesselCount:ht,maxQError:c,maxFluxError:g,maxEomResidual:m,passed:c<5e-6&&g<5e-6&&m<5e-6}}update(t,a,r){this.uTimeSec.value=t,this.uExplode.value=a;let e=!1;for(let n=0;n<ht;n++){const d=(n+10)%ht*4,c=n*4,g=r[d],m=r[d+1],u=r[d+2];(Math.abs(this.vesselOffsetData[c]-g)>1e-6||Math.abs(this.vesselOffsetData[c+1]-m)>1e-6||Math.abs(this.vesselOffsetData[c+2]-u)>1e-6)&&(this.vesselOffsetData[c]=g,this.vesselOffsetData[c+1]=m,this.vesselOffsetData[c+2]=u,e=!0)}e&&(this.vesselOffsetTex.needsUpdate=!0)}dispose(){this.glassGeo.dispose(),this.flowGeo.dispose(),this.glassMat.dispose(),this.flowMat.dispose(),this.vesselOffsetTex.dispose()}}class Si{group=new Is;uWeight=ft(0);uTimeSec=ft(0);fieldGeo;fieldMat;fieldMesh;torsionGeo;torsionMat;torsionMesh;thermalGeo;thermalMat;thermalMesh;constructor(t){const r=new Ge(.0038,.0038,1,6,24,!0);r.rotateX(Math.PI/2),this.fieldGeo=new ze,this.fieldGeo.index=r.index,this.fieldGeo.setAttribute("position",r.getAttribute("position")),this.fieldGeo.setAttribute("uv",r.getAttribute("uv")),this.fieldGeo.instanceCount=36;const e=new Float32Array(144);let n=0;const o=[[.32*jt,8],[.64*jt,12],[.88*jt,16]];for(const[l,p]of o){const y=l/jt,h=ye*Math.sqrt(Math.max(.08,1-y*y))+.28;for(let w=0;w<p;w++){const f=yt*w/p+l*.4;e[n*4+0]=l*Math.cos(f),e[n*4+1]=l*Math.sin(f),e[n*4+2]=w/p*yt,e[n*4+3]=h*2,n++}}this.fieldGeo.setAttribute("aFieldSeed",new oe(e,4));const d=ae("aFieldSeed","vec4");this.fieldMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1}),this.fieldMat.positionNode=Rt(()=>{const l=se,p=Yt().y,y=Kt(s(0),s(.26),p).mul(Kt(s(0),s(.26),s(1).sub(p)));return Z(l.x.mul(y).add(d.x),l.y.mul(y).add(d.y),l.z.mul(d.w))})(),this.fieldMat.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const w=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(w.greaterThan(0),()=>{ts()})});const l=Yt().y,p=Kt(s(0),s(.28),l).mul(Kt(s(0),s(.28),s(1).sub(l))),y=s(.62).add(s(.38).mul(kt(l.mul(yt*2.5).sub(this.uTimeSec.mul(2.1)).add(d.z))));return Z(.46,.78,1).mul(p).mul(y).mul(this.uWeight).mul(.28)})(),this.fieldMat.opacityNode=s(1),this.fieldMesh=new es(this.fieldGeo,this.fieldMat,36),this.fieldMesh.frustumCulled=!1,this.fieldMesh.renderOrder=2,this.group.add(this.fieldMesh);const c=10,g=new Gr(1,.011,8,96);this.torsionGeo=new ze,this.torsionGeo.index=g.index,this.torsionGeo.setAttribute("position",g.getAttribute("position")),this.torsionGeo.setAttribute("uv",g.getAttribute("uv")),this.torsionGeo.instanceCount=c;const m=new Float32Array(c*4),u=[.24,.42,.58,.72,.84];for(let l=0;l<5;l++){const p=u[l],y=jt*Math.sqrt(Math.max(.05,1-p*p))*.86,h=ye*p;m[l*4+0]=y,m[l*4+1]=h,m[l*4+2]=1,m[l*4+3]=l*1.1,m[(l+5)*4+0]=y,m[(l+5)*4+1]=-h,m[(l+5)*4+2]=-1,m[(l+5)*4+3]=l*1.1+Math.PI}this.torsionGeo.setAttribute("aTorSeed",new oe(m,4));const b=ae("aTorSeed","vec4");this.torsionMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1}),this.torsionMat.positionNode=Rt(()=>{const l=se,p=b.x,y=wt(Z(l.x,l.y,s(0)).length(),s(1e-5)),h=l.x.div(y),w=l.y.div(y),f=y.sub(1);return Z(h.mul(p.add(f)),w.mul(p.add(f)),l.z.add(b.y))})(),this.torsionMat.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const T=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(T.greaterThan(0),()=>{ts()})});const l=Yt().x,p=b.z,y=ne(b.y).div(ye),h=this.uTimeSec.mul(.85).mul(p).mul(s(.5).add(y)),w=Ht(s(.5).add(s(.5).mul(kt(l.mul(yt*6).sub(h.mul(yt)).add(b.w)))),s(3.2)),f=Z(1,.56,.16),A=Z(.24,.68,1);return Lt(A,f,p.mul(.5).add(.5)).mul(s(.14).add(w.mul(.86))).mul(y).mul(this.uWeight).mul(.75)})(),this.torsionMat.opacityNode=s(1),this.torsionMesh=new es(this.torsionGeo,this.torsionMat,c),this.torsionMesh.frustumCulled=!1,this.torsionMesh.renderOrder=3,this.group.add(this.torsionMesh),this.thermalGeo=new Zo(1,48,32),this.thermalGeo.scale(jt*.94,jt*.94,ye*.94),this.thermalMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:kr,toneMapped:!1}),this.thermalMat.colorNode=Rt(()=>{ue(t.uSectionEnabled.greaterThan(.5),()=>{const A=zt(le.sub(t.uSectionOrigin),t.uSectionNormal);ue(A.greaterThan(0),()=>{ts()})});const l=Et(se.z.div(ye),s(-1),s(1)),p=Et(Z(se.x,se.y,s(0)).length().div(jt),s(0),s(1)),y=Ue(Ht(l.add(.68).div(.52),s(2)).negate()).mul(s(1).sub(p.mul(.62))),h=Ue(Ht(l.sub(.68).div(.52),s(2)).negate()),w=s(.35).add(p.mul(.65)),f=Z(1,.44,.12).mul(y.mul(.13)).add(Z(.08,.42,1).mul(h.mul(.11))).mul(w);return ss(f.mul(this.uWeight),Z(.28))})(),this.thermalMat.opacityNode=s(1),this.thermalMesh=new Nr(this.thermalGeo,this.thermalMat),this.thermalMesh.renderOrder=1,this.group.add(this.thermalMesh)}update(t,a,r){this.uTimeSec.value=t,this.uWeight.value=a,this.group.visible=a>.004,this.group.position.set(r[0],r[1],r[2])}dispose(){this.fieldGeo.dispose(),this.fieldMat.dispose(),this.torsionGeo.dispose(),this.torsionMat.dispose(),this.thermalGeo.dispose(),this.thermalMat.dispose()}}function Pi({section:i}){const t=F.useRef(null),a=F.useRef(0),r=F.useRef(1/3),e=F.useRef(Be),n=F.useMemo(()=>ft(0),[]),o=F.useMemo(()=>ft(0),[]),d=F.useMemo(()=>ft(1),[]),c=F.useMemo(()=>ft(0),[]),g=F.useMemo(()=>ft(1),[]),m=F.useMemo(()=>ft(1/3),[]),u=F.useMemo(()=>ft(Be),[]),b=F.useRef(null),l=F.useRef(null),p=F.useRef(null),y=at(W=>W.toggleJunctionA),h=at(W=>W.toggleJunctionB),w=1.68,f=.56,A=2.25,v=F.useMemo(()=>{const W=_a(),Y=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ls});return Y.colorNode=Rt(()=>(ue(i.uSectionEnabled.greaterThan(.5),()=>{const et=zt(le.sub(i.uSectionOrigin),i.uSectionNormal);ue(et.greaterThan(0),()=>{ts()})}),W().xyz.mul(.82).mul(n)))(),Y.opacityNode=s(1),Y},[i,n]),T=W=>{const Y=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1,side:Ie});return Y.colorNode=Rt(()=>{const rt=Yt().y,et=s(.62).add(s(.38).mul(kt(rt.mul(16).sub(o.mul(3.6))))),st=Z(.04,.24,.82).mul(.78),Mt=Z(1,.36,.035).mul(1.25),tt=Lt(st,Mt,W),St=Kt(s(0),s(.07),rt).mul(Kt(s(0),s(.07),s(1).sub(rt)));return tt.mul(et).mul(St).mul(n)})(),Y.opacityNode=s(1),Y},P=F.useMemo(()=>T(d),[d,o,n]),G=F.useMemo(()=>T(c),[c,o,n]),k=F.useMemo(()=>{const W=ft(0);return T(W)},[o,n]),M=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});return W.colorNode=Rt(()=>{const Y=Yt().y,rt=s(.72).add(s(.28).mul(kt(Y.mul(22).sub(o.mul(7))))),et=Z(.18,.5,.96).mul(1.05),st=Z(1,.72,.24).mul(1.95);return Lt(et,st,g).mul(rt).mul(n)})(),W.opacityNode=s(1),W},[g,o,n]),x=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});return W.colorNode=Rt(()=>{const Y=Yt().y,rt=Et(m.mul(1.5),s(0),s(1)),et=Z(.05,.28,.88),st=Z(1,.54,.12),Mt=Z(1,.3,.03),tt=Lt(et,st,Et(rt.mul(2),s(0),s(1))),St=Lt(tt,Mt,Et(rt.sub(.5).mul(2),s(0),s(1))),At=s(.58).add(Kt(s(.84),s(1),Y).mul(.88));return St.mul(At).mul(n).mul(.88)})(),W.opacityNode=s(1),W},[m,n]),U=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});return W.colorNode=Rt(()=>{const Y=Et(m.mul(1.5),s(0),s(1)),rt=Z(.32,.68,1).mul(1.45),et=Z(1,.72,.28).mul(1.75);return Lt(rt,et,Y).mul(n)})(),W.opacityNode=s(1),W},[m,n]),R=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie});return W.colorNode=Rt(()=>{const Y=s(1).sub(Kt(s(.31),s(.36),u)),rt=s(.045).add(Y.mul(.11));return Z(.24,.68,1).mul(rt).mul(n)})(),W.opacityNode=s(1),W},[u,n]),C=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie});return W.colorNode=Rt(()=>{const Y=Kt(s(.31),s(.36),u).mul(s(1).sub(Kt(s(.66),s(.7),u))),rt=s(.045).add(Y.mul(.11));return Z(1,.58,.14).mul(rt).mul(n)})(),W.opacityNode=s(1),W},[u,n]),S=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});return W.colorNode=Rt(()=>{const Y=Kt(s(.31),s(.36),u),rt=Z(.54,.88,1).mul(2.1),et=Z(1,.84,.52).mul(2.2);return Lt(rt,et,Y).mul(n)})(),W.opacityNode=s(1),W},[u,n]),E=F.useMemo(()=>{const W=new qt({transparent:!0,depthWrite:!1,blending:Jt});return W.colorNode=Rt(()=>Z(.68,.78,.9).mul(.34).mul(n))(),W.opacityNode=s(1),W},[n]),B=F.useMemo(()=>{const W=w*.5+f,Y=new An([new lt(0,W-.04,0),new lt(0,W+.52,0),new lt(.42,W+.78,.08),new lt(1.25,W+.78,.14)]);return new Ro(Y,36,.017,10,!1)},[]),I=F.useMemo(()=>{const W=w*.5+f,Y=new An([new lt(0,W-.04,0),new lt(0,W+.52,0),new lt(.42,W+.78,.08),new lt(1.25,W+.78,.14)]);return new Ro(Y,36,.036,10,!1)},[]);F.useEffect(()=>()=>{v.dispose(),P.dispose(),G.dispose(),k.dispose(),M.dispose(),x.dispose(),U.dispose(),R.dispose(),C.dispose(),S.dispose(),E.dispose(),B.dispose(),I.dispose()},[v,P,G,k,M,x,U,R,C,S,E,B,I]),Ys((W,Y)=>{const rt=Math.min(Y,.05),et=at.getState(),st=et.systemState==="junction"?1:0,Mt=st>a.current?10:22;a.current+=(st-a.current)*(1-Math.exp(-Mt*rt));const tt=a.current;if(n.value=tt,o.value=et.timeSec,t.current){t.current.visible=tt>.004;const D=.92+.08*tt;t.current.scale.setScalar(D)}if(tt<=.004)return;let St=et.junctionA,At=et.junctionB,K=et.junctionTheta;if(!et.junctionManual){const D=(et.timeSec+18.75)%30,V=Math.floor(D/30*8)%8,H=V%4;St=H>>1&1,At=H&1,K=V<4?Be:Zs}et.explode>.005&&(K=.08+et.explode*.56);const ot=Ma(St,At,Js),N=er(St,At,K,Js);d.value=St,c.value=At,g.value=N,m.value=ot,u.value=K;const $=1-Math.exp(-10*rt);r.current+=(ot-r.current)*$,e.current+=(K-e.current)*$;const L=-w*.5,Q=L+r.current*w;if(b.current){const D=Math.max(.04,r.current*w);b.current.scale.set(1,D,1),b.current.position.y=L+D*.5}l.current&&(l.current.position.y=Q),p.current&&(p.current.position.y=L+e.current*w)});const z={a:5*Math.PI/6,b:Math.PI/6,ref:-Math.PI/2},X=(W,Y,rt)=>{const et=Math.cos(W)*(f+A*.5-.04),st=Math.sin(W)*(f+A*.5-.04),Mt=Math.cos(W)*(f+A),tt=Math.sin(W)*(f+A);return O.jsxs("group",{onClick:St=>{rt&&(St.stopPropagation(),rt())},children:[O.jsx("mesh",{position:[et,0,st],rotation:[0,-W,Math.PI/2],material:v,renderOrder:4,children:O.jsx("cylinderGeometry",{args:[.145,.145,A,24,1,!0]})}),O.jsx("mesh",{position:[et,0,st],rotation:[0,-W,Math.PI/2],material:Y,renderOrder:2,children:O.jsx("cylinderGeometry",{args:[.072,.072,A,16,16,!0]})}),O.jsx("mesh",{position:[Mt,0,tt],material:v,renderOrder:4,children:O.jsx("sphereGeometry",{args:[.24,24,18]})}),O.jsx("mesh",{position:[Mt,0,tt],material:Y,renderOrder:2,children:O.jsx("sphereGeometry",{args:[.135,18,14]})})]})},j=w*.5+f,J=w/3;return O.jsxs("group",{ref:t,position:[0,.08,0],visible:!1,children:[O.jsx("mesh",{material:v,renderOrder:4,children:O.jsx("cylinderGeometry",{args:[f,f,w,48,1,!0]})}),O.jsx("mesh",{position:[0,w*.5,0],material:v,renderOrder:4,children:O.jsx("sphereGeometry",{args:[f,40,20,0,Math.PI*2,0,Math.PI/2]})}),O.jsx("mesh",{position:[0,-w*.5,0],material:v,renderOrder:4,children:O.jsx("sphereGeometry",{args:[f,40,20,0,Math.PI*2,Math.PI/2,Math.PI/2]})}),O.jsx("mesh",{position:[0,-w*.5+J*.5,0],material:R,renderOrder:2,children:O.jsx("cylinderGeometry",{args:[f*.97,f*.97,J*.94,40,1,!0]})}),O.jsx("mesh",{position:[0,-w*.5+J*1.5,0],material:C,renderOrder:2,children:O.jsx("cylinderGeometry",{args:[f*.97,f*.97,J*.94,40,1,!0]})}),O.jsx("mesh",{ref:b,material:x,renderOrder:2,children:O.jsx("cylinderGeometry",{args:[f*.76,f*.76,1,36,12]})}),O.jsx("mesh",{ref:l,rotation:[Math.PI/2,0,0],material:U,renderOrder:3,children:O.jsx("torusGeometry",{args:[f*.78,.014,10,64]})}),[0,1/3,2/3,1].map((W,Y)=>O.jsx("mesh",{position:[0,-w*.5+W*w,0],rotation:[Math.PI/2,0,0],material:E,renderOrder:3,children:O.jsx("torusGeometry",{args:[f*1.02,.0065,8,64]})},Y)),O.jsxs("group",{ref:p,children:[O.jsx("mesh",{rotation:[Math.PI/2,0,0],material:S,renderOrder:3,children:O.jsx("torusGeometry",{args:[f*1.24,.015,12,96]})}),O.jsx("mesh",{rotation:[Math.PI/2,0,0],material:v,renderOrder:4,children:O.jsx("torusGeometry",{args:[f*1.24,.048,14,72]})})]}),X(z.a,P,y),X(z.b,G,h),X(z.ref,k),O.jsxs("group",{children:[O.jsx("mesh",{position:[0,j+.03,0],rotation:[Math.PI/2,0,0],material:E,renderOrder:3,children:O.jsx("torusGeometry",{args:[.14,.012,10,36]})}),O.jsx("mesh",{geometry:B,material:M,renderOrder:3}),O.jsx("mesh",{geometry:I,material:v,renderOrder:4}),O.jsx("mesh",{position:[1.34,j+.78,.14],material:v,renderOrder:4,children:O.jsx("octahedronGeometry",{args:[.2,2]})}),O.jsx("mesh",{position:[1.34,j+.78,.14],material:M,renderOrder:3,children:O.jsx("octahedronGeometry",{args:[.105,2]})})]})]})}function Ti(i,t=Js){return er(0,1,i,t)}function $o(i,t,a,r=Be){const e=no(i,i,r),n=no(t,e,r),o=no(a,i,r),d=no(n,o,r);return{s:i,x0:t,x1:a,notS:e,g0:n,g1:o,out:d}}function Bi(i,t=Zs,a=Be){return i.map(r=>r===1?a:t)}function Ii(i,t,a,r=Be){const e=Bi(i),n=e.map(g=>Ti(g)),o=$o(t,n[0],n[1],r),d=$o(t,n[2],n[3],r),c=$o(a,o.out,d.out,r);return{programBits:n,programBiases:e,a0:t,a1:a,muxLeft:o,muxRight:d,muxRoot:c,output:c.out}}const Vo=[[0,1,1,0],[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,1],[1,1,0,1]];function Ci(i,t=.18){const a=i.map(o=>new lt(o[0],o[1],o[2])),r=new jr;if(a.length<2)return r;if(a.length===2)return r.add(new eo(a[0],a[1])),r;let e=a[0].clone();for(let o=1;o<a.length-1;o++){const d=a[o-1],c=a[o],g=a[o+1],m=c.clone().sub(d),u=g.clone().sub(c),b=m.length(),l=u.length(),p=Math.min(t,b*.42,l*.42);if(p<.01){r.add(new eo(e,c)),e=c.clone();continue}const y=c.clone().addScaledVector(m.normalize(),-p),h=c.clone().addScaledVector(u.normalize(),p);e.distanceTo(y)>1e-4&&r.add(new eo(e,y)),r.add(new zr(y,c,h)),e=h}const n=a[a.length-1];return e.distanceTo(n)>1e-4&&r.add(new eo(e,n)),r}function Us(i,t,a,r=64){const e=t*.5,n=Math.min(a,e*.45,i*.15);return new Zn([new he(0,-e),new he(i-n,-e),new he(i,-e+n),new he(i,e-n),new he(i-n,e),new he(0,e)],r)}function Ye(i,t,a,r,e=48){const n=a*.5,o=Math.min(r,n*.4,(t-i)*.35);return new Zn([new he(i,-n),new he(t-o,-n),new he(t,-n+o),new he(t,n-o),new he(t-o,n),new he(i+o*.5,n),new he(i,n-o*.5),new he(i,-n)],e)}function Li(){const i=F.useRef(null),t=F.useRef(null),a=F.useRef(null),r=F.useRef(null),e=F.useRef(null),n=F.useRef(0),o=F.useMemo(()=>ft(0),[]),d=F.useMemo(()=>ft(0),[]),c=at(P=>P.toggleProgramBit),g=at(P=>P.toggleProgramInput),m=F.useMemo(()=>({p0:ft(0),p1:ft(1),p2:ft(1),p3:ft(0),a0:ft(1),a1:ft(0),mL_not:ft(0),mL_g0:ft(1),mL_g1:ft(0),mL_out:ft(1),mR_not:ft(0),mR_g0:ft(1),mR_g1:ft(1),mR_out:ft(0),mRoot_not:ft(1),mRoot_g0:ft(0),mRoot_g1:ft(1),out:ft(1)}),[]),{nodes:u,pipes:b,pipeGeos:l,ferruleMatrices:p,stanchionPositions:y}=F.useMemo(()=>{const k=[-2.7,0,-2.15],M=[-.92,0,-2.15],x=[.92,0,-2.15],U=[2.7,0,-2.15],R=[-1.81,0,-1.1],C=[-2.52,0,-.32],S=[-1.1,0,-.32],E=[-1.81,0,.56],B=[1.81,0,-1.1],I=[1.1,0,-.32],z=[2.52,0,-.32],X=[1.81,0,.56],j=[0,0,.68],J=[-.92,0,1.5],W=[.92,0,1.5],Y=[0,0,2.38],rt=[-3.65,0,-1.1],et=[-3.65,0,.68],st=[0,0,3.35],Mt=[{id:"p0",pos:k,kind:"program",progIdx:0},{id:"p1",pos:M,kind:"program",progIdx:1},{id:"p2",pos:x,kind:"program",progIdx:2},{id:"p3",pos:U,kind:"program",progIdx:3},{id:"mL_not",pos:R,kind:"mux"},{id:"mL_g0",pos:C,kind:"mux"},{id:"mL_g1",pos:S,kind:"mux"},{id:"mL_out",pos:E,kind:"mux"},{id:"mR_not",pos:B,kind:"mux"},{id:"mR_g0",pos:I,kind:"mux"},{id:"mR_g1",pos:z,kind:"mux"},{id:"mR_out",pos:X,kind:"mux"},{id:"mRoot_not",pos:j,kind:"mux"},{id:"mRoot_g0",pos:J,kind:"mux"},{id:"mRoot_g1",pos:W,kind:"mux"},{id:"mRoot_out",pos:Y,kind:"mux"},{id:"inA0",pos:rt,kind:"input",inputIdx:0},{id:"inA1",pos:et,kind:"input",inputIdx:1},{id:"outPort",pos:st,kind:"output"}],tt=(L,Q)=>[L[0],Q,L[2]],St=[{waypoints:[tt(k,.14),[k[0],.14,-1.25],[C[0],.14,-1.02],tt(C,.14)],signalKey:"p0"},{waypoints:[tt(M,.14),[M[0],.14,-1.25],[S[0],.14,-1.02],tt(S,.14)],signalKey:"p1"},{waypoints:[tt(x,.14),[x[0],.14,-1.25],[I[0],.14,-1.02],tt(I,.14)],signalKey:"p2"},{waypoints:[tt(U,.14),[U[0],.14,-1.25],[z[0],.14,-1.02],tt(z,.14)],signalKey:"p3"},{waypoints:[tt(R,.14),[C[0]+.12,.14,-.82],tt(C,.14)],signalKey:"mL_not"},{waypoints:[tt(B,.14),[I[0]+.12,.14,-.82],tt(I,.14)],signalKey:"mR_not"},{waypoints:[tt(C,.14),[C[0],.14,.2],tt(E,.14)],signalKey:"mL_g0"},{waypoints:[tt(S,.14),[S[0],.14,.2],tt(E,.14)],signalKey:"mL_g1"},{waypoints:[tt(I,.14),[I[0],.14,.2],tt(X,.14)],signalKey:"mR_g0"},{waypoints:[tt(z,.14),[z[0],.14,.2],tt(X,.14)],signalKey:"mR_g1"},{waypoints:[tt(E,.14),[-1.81,.14,1.15],[-1.32,.14,1.5],tt(J,.14)],signalKey:"mL_out"},{waypoints:[tt(X,.14),[1.81,.14,1.15],[1.32,.14,1.5],tt(W,.14)],signalKey:"mR_out"},{waypoints:[tt(j,.14),[-.52,.14,1.05],tt(J,.14)],signalKey:"mRoot_not"},{waypoints:[tt(J,.14),[-.92,.14,2.02],tt(Y,.14)],signalKey:"mRoot_g0"},{waypoints:[tt(W,.14),[.92,.14,2.02],tt(Y,.14)],signalKey:"mRoot_g1"},{waypoints:[tt(Y,.14),tt(st,.14)],signalKey:"out"},{waypoints:[tt(rt,.14),[rt[0]+.35,.44,-1.1],[R[0],.44,-1.1],tt(R,.14+.08)],signalKey:"a0",elevated:!0},{waypoints:[[R[0],.44,-1.1],[B[0],.44,-1.1],tt(B,.14+.08)],signalKey:"a0",elevated:!0},{waypoints:[[-1.42,.44,-1.1],[S[0],.44,-.78],[S[0],.44,-.32],tt(S,.14+.08)],signalKey:"a0",elevated:!0},{waypoints:[[B[0],.44,-1.1],[z[0],.44,-.78],[z[0],.44,-.32],tt(z,.14+.08)],signalKey:"a0",elevated:!0},{waypoints:[tt(et,.14),[et[0]+.35,.44,.68],[j[0],.44,.68],tt(j,.14+.08)],signalKey:"a1",elevated:!0},{waypoints:[[-.45,.44,.68],[.92,.44,.92],[.92,.44,1.5],tt(W,.14+.08)],signalKey:"a1",elevated:!0}],At=[],K=[],ot=new Wr,N=new lt(0,1,0);for(const L of St){const Q=Ci(L.waypoints,.22),D=Math.max(20,Math.round(Q.getLength()*14));At.push({glass:new Ro(Q,D,.044,12,!1),core:new Ro(Q,D,.017,8,!1)});const V=H=>{const mt=Q.getPoint(H),it=Q.getTangent(H).normalize();ot.position.copy(mt),ot.quaternion.setFromUnitVectors(N,it),ot.scale.set(1,1,1),ot.updateMatrix(),K.push(ot.matrix.clone())};V(.08),V(.92)}return{nodes:Mt,pipes:St,pipeGeos:At,ferruleMatrices:K,stanchionPositions:[[-3.15,.22,-1.1],[0,.22,-1.1],[-3.15,.22,.68],[-1.05,.22,.68]]}},[]),h=F.useMemo(()=>{const P=new As({color:new rs(1580325),metalness:.84,roughness:.3,clearcoat:.3,clearcoatRoughness:.22,envMapIntensity:1.5}),G=new As({color:new rs(13740110),metalness:.92,roughness:.22,clearcoat:.32,clearcoatRoughness:.18,envMapIntensity:1.65}),k=new As({color:new rs(13818080),metalness:.94,roughness:.2,clearcoat:.22,clearcoatRoughness:.2,envMapIntensity:1.55}),M=new As({color:new rs(14185530),metalness:.92,roughness:.24,clearcoat:.45,clearcoatRoughness:.16,envMapIntensity:1.65});M.colorNode=Rt(()=>{const C=kt(se.y.mul(220)).mul(.5).add(.5);return Lt(Z(.45,.19,.07),Z(.92,.48,.23),Ht(C,s(.8)))})();const x=new As({color:new rs(461327),metalness:.45,roughness:.44,clearcoat:.25,clearcoatRoughness:.28,envMapIntensity:.72});x.colorNode=Rt(()=>{const C=se,S=ne(kt(C.x.mul(Math.PI/.45))),E=ne(kt(C.z.mul(Math.PI/.45))),B=Kt(s(.035),s(0),ss(S,E)).mul(.018);return Z(.026,.034,.048).add(Z(B,B.mul(1.12),B.mul(1.3)))})();const U=new As({color:new rs(14215418),metalness:0,roughness:.04,ior:1.77,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2,transparent:!0,depthWrite:!1,side:Ls});U.opacityNode=Rt(()=>{const C=It(ms),S=It(je.sub(le)),E=Et(ne(zt(C,S)),s(0),s(1)),B=Ht(wt(s(1).sub(E),s(1e-5)),s(3));return Et(s(.07).add(B.mul(.62)),s(.05),s(.76)).mul(o)})();const R=new Ur({color:new rs(1119515),metalness:.72,roughness:.42,envMapIntensity:1.1});return{titanium:P,brass:G,stainless:k,copperCoil:M,deckSurface:x,sapphireGlass:U,darkAnodized:R}},[o]),w=F.useMemo(()=>{const P={};for(const[G,k]of Object.entries(m)){const M=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1,side:Ie});M.colorNode=Rt(()=>{const x=Yt().x,U=s(.68).add(s(.32).mul(kt(x.mul(18).sub(d.mul(4.2))))),R=Z(.06,.38,1.05).mul(.95),C=Z(1.15,.5,.08).mul(1.2);return Lt(R,C,k).mul(U).mul(o)})(),M.opacityNode=s(1),P[G]=M}return P},[m,d,o]),f=F.useMemo(()=>{const P=Us(4.65,.22,.055,96),G=Ye(4.48,4.72,.26,.04,96),k=Ye(4.36,4.44,.03,.008,96),M=Us(.28,.14,.03,20),x=Us(.36,.14,.03,32),U=Ye(.18,.34,.08,.02,32),R=new Ge(.23,.23,.48,28,1,!0),C=new Ge(.105,.105,.4,20,4),S=Ye(.27,.39,.12,.022,32),E=Ye(.26,.405,.025,.006,32),B=new Ge(.018,.018,.62,10),I=Us(.25,.12,.025,28),z=Ye(.12,.24,.065,.015,28),X=new Ge(.165,.165,.32,24,1,!0),j=new Ge(.075,.075,.26,16,4),J=Us(.28,.14,.03,28),W=Ye(.16,.27,.07,.015,28),Y=new Zo(.18,24,16,0,Math.PI*2,0,Math.PI*.6),rt=new Zo(.095,18,14),et=Ye(.044,.072,.075,.012,14),st=new Ge(.022,.03,.44,10);return{breadboardDeck:P,breadboardRim:G,breadboardInlay:k,breadboardSubFeet:M,progBase:x,progCap:U,progGlass:R,progCore:C,progCollar:S,progCollarTrim:E,guideRod:B,muxBase:I,muxCap:z,muxGlass:X,muxCore:j,portBase:J,portBezel:W,portDome:Y,portJewel:rt,ferrule:et,stanchion:st}},[]),A=F.useRef(null),v=F.useRef([null,null,null,null]);F.useEffect(()=>{const P=A.current;P&&(p.forEach((G,k)=>P.setMatrixAt(k,G)),P.instanceMatrix.needsUpdate=!0)},[p]),F.useEffect(()=>()=>{Object.values(h).forEach(P=>P.dispose()),Object.values(w).forEach(P=>P.dispose()),Object.values(f).forEach(P=>P.dispose()),l.forEach(P=>{P.glass.dispose(),P.core.dispose()})},[h,w,f,l]),Ys((P,G)=>{const k=Math.min(G,.05),M=at.getState(),x=M.systemState==="program"?1:0,U=x>n.current?10:22;n.current+=(x-n.current)*(1-Math.exp(-U*k));const R=n.current;if(o.value=R,d.value=M.timeSec,i.current&&(i.current.visible=R>.004,i.current.scale.setScalar(.94+.06*R)),t.current&&(t.current.intensity=.65*R),a.current&&(a.current.intensity=2.8*R),r.current&&(r.current.intensity=1.9*R),e.current&&(e.current.intensity=1.35*R),R<=.004)return;let C=M.programBits,S=M.programA0,E=M.programA1;if(!M.programManual){const I=Math.floor(M.timeSec/30*Vo.length)%Vo.length;C=[...Vo[I]];const z=Math.floor(M.timeSec%5/5*4)%4;S=z&1,E=z>>1&1}const B=Ii(C,S,E);m.p0.value=B.programBits[0],m.p1.value=B.programBits[1],m.p2.value=B.programBits[2],m.p3.value=B.programBits[3],m.a0.value=S,m.a1.value=E,m.mL_not.value=B.muxLeft.notS,m.mL_g0.value=B.muxLeft.g0,m.mL_g1.value=B.muxLeft.g1,m.mL_out.value=B.muxLeft.out,m.mR_not.value=B.muxRight.notS,m.mR_g0.value=B.muxRight.g0,m.mR_g1.value=B.muxRight.g1,m.mR_out.value=B.muxRight.out,m.mRoot_not.value=B.muxRoot.notS,m.mRoot_g0.value=B.muxRoot.g0,m.mRoot_g1.value=B.muxRoot.g1,m.out.value=B.output;for(let I=0;I<4;I++){const z=v.current[I];if(z){const X=B.programBits[I]===1?.46:.24;z.position.y+=(X-z.position.y)*(1-Math.exp(-11*k))}}});const T=P=>P.id==="inA0"?"a0":P.id==="inA1"?"a1":P.id==="outPort"||P.id==="mRoot_out"?"out":P.id;return O.jsxs("group",{ref:i,position:[0,-.45,0],visible:!1,children:[O.jsx("hemisphereLight",{ref:t,args:["#b8d2ee","#0a0e14",0]}),O.jsx("directionalLight",{ref:a,position:[5.5,9.5,6],intensity:0,color:"#fff6e8"}),O.jsx("directionalLight",{ref:r,position:[-7,4.5,-5.5],intensity:0,color:"#86baff"}),O.jsx("pointLight",{ref:e,position:[0,2.2,-1.8],intensity:0,distance:10,decay:2,color:"#ffaa55"}),O.jsxs("group",{position:[0,-.11,0],children:[O.jsx("mesh",{geometry:f.breadboardDeck,material:h.deckSurface}),O.jsx("mesh",{geometry:f.breadboardRim,material:h.titanium}),O.jsx("mesh",{position:[0,.125,0],geometry:f.breadboardInlay,material:h.stainless}),[45,135,225,315].map(P=>{const G=Ae.degToRad(P);return O.jsx("mesh",{position:[Math.cos(G)*4.05,-.18,-Math.sin(G)*4.05],geometry:f.breadboardSubFeet,material:h.darkAnodized},P)})]}),O.jsx("instancedMesh",{ref:A,args:[f.ferrule,h.brass,p.length]}),y.map((P,G)=>O.jsx("mesh",{position:P,geometry:f.stanchion,material:h.stainless},G)),b.map((P,G)=>{const k=l[G],M=w[P.signalKey];return O.jsxs("group",{children:[O.jsx("mesh",{geometry:k.core,material:M,renderOrder:2}),O.jsx("mesh",{geometry:k.glass,material:h.sapphireGlass,renderOrder:4})]},G)}),u.map(P=>{const G=P.kind==="program",k=P.kind==="input"||P.kind==="output",M=w[T(P)];return O.jsx("group",{position:P.pos,onClick:x=>{P.progIdx!==void 0?(x.stopPropagation(),c(P.progIdx)):P.inputIdx!==void 0&&(x.stopPropagation(),g(P.inputIdx))},children:k?O.jsxs(O.Fragment,{children:[O.jsx("mesh",{position:[0,.07,0],geometry:f.portBase,material:h.titanium}),O.jsx("mesh",{position:[0,.16,0],geometry:f.portBezel,material:h.brass}),O.jsx("mesh",{position:[0,.19,0],geometry:f.portJewel,material:M,renderOrder:2}),O.jsx("mesh",{position:[0,.17,0],geometry:f.portDome,material:h.sapphireGlass,renderOrder:4})]}):G?O.jsxs(O.Fragment,{children:[O.jsx("mesh",{position:[0,.07,0],geometry:f.progBase,material:h.titanium}),O.jsx("mesh",{position:[0,.62,0],geometry:f.progCap,material:h.brass}),O.jsx("mesh",{position:[0,.36,0],geometry:f.progCore,material:M,renderOrder:2}),O.jsx("mesh",{position:[0,.36,0],geometry:f.progGlass,material:h.sapphireGlass,renderOrder:4}),O.jsx("mesh",{position:[-.31,.36,0],geometry:f.guideRod,material:h.stainless}),O.jsx("mesh",{position:[.31,.36,0],geometry:f.guideRod,material:h.stainless}),P.progIdx!==void 0&&O.jsxs("group",{ref:x=>{v.current[P.progIdx]=x},position:[0,.36,0],children:[O.jsx("mesh",{geometry:f.progCollar,material:h.copperCoil}),O.jsx("mesh",{position:[0,.068,0],geometry:f.progCollarTrim,material:h.brass}),O.jsx("mesh",{position:[0,-.068,0],geometry:f.progCollarTrim,material:h.brass}),O.jsx("mesh",{rotation:[Math.PI/2,0,0],material:M,renderOrder:3,children:O.jsx("torusGeometry",{args:[.405,.012,8,40]})})]})]}):O.jsxs(O.Fragment,{children:[O.jsx("mesh",{position:[0,.06,0],geometry:f.muxBase,material:h.titanium}),O.jsx("mesh",{position:[0,.42,0],geometry:f.muxCap,material:h.brass}),O.jsx("mesh",{position:[0,.24,0],geometry:f.muxCore,material:M,renderOrder:2}),O.jsx("mesh",{position:[0,.24,0],geometry:f.muxGlass,material:h.sapphireGlass,renderOrder:4})]})},P.id)})]})}const Oi=["kill","propagate","generate"],De=[[.055,.28,.98],[.76,.88,.98],[1.22,.44,.045]];function Di(i,t=Js){const a=Math.max(0,Math.min(1,i/t)),r=Math.floor(a*3+.5);return r<=0?0:r>=2?2:1}const Mn=i=>Di(i.pressureNorm,1);function Ei(i,t=Mn,a=De){const r=t(i),e=a[r]??De[r];return{colorIndex:r,tritName:Oi[r],rgb:e}}const gr=.45,br=2.4,yr=.35,xr=.975,Rr=.35,_r=1,Fi=.44,Gi=.84,ki=.175,Hn=.195;function Ni(i,t,a=Js){const r=Math.max(0,Math.min(1,i/a)),e=t>=.5?1:0,n=Mn({pressureNorm:r}),o=gr+br*r,d=e===1?1:-1,c=Math.max(Rr,Math.min(_r,yr+xr*r));return{pressureNorm:r,outBit:e,colorIndex:n,speed:o,direction:d,density:c}}function Wi(i,t){return(i+.5)/Math.max(1,t)}const He=-1.35,Mr=[[0,1.15,-.82],[0,.62,-.38],[1.05,.48,-.22],[0,.22,0],[1.02,.16,.36],[-1.02,.28,-.06],[0,-.1,.96],[-1.12,-.18,.34]],wr=[{blockId:0,cx:He,cy:1.32,cz:-2.35,w:5.85,h:.88,d:1.25},{blockId:1,cx:He,cy:.36,cz:-1.58,w:3.92,h:.52,d:.72},{blockId:2,cx:He+2.86,cy:.22,cz:-.98,w:1.62,h:.86,d:.82},{blockId:3,cx:He,cy:.12,cz:-.14,w:3.24,h:.62,d:1.44},{blockId:4,cx:He+2.8,cy:.24,cz:.42,w:1.36,h:.46,d:.56},{blockId:5,cx:He-2.62,cy:.16,cz:-.22,w:1.64,h:.5,d:1.46},{blockId:6,cx:He,cy:0,cz:1.56,w:3.82,h:.58,d:1.46},{blockId:7,cx:He-3.48,cy:-.44,cz:.96,w:2.28,h:.92,d:2.82}],Ho=.06,Jn=Ae.degToRad(32),Ar=new lt(0,Math.sin(Jn),Math.cos(Jn)).normalize(),Ui=new lt(0,1,0);function ji(i="aq8r",t=0){const a=Math.max(0,Math.min(1,t));return i==="fib"?[new mo(new lt(-4.05,-.22,-3.2),new lt(4.05,.72,2.72))]:i==="u3"?[new mo(new lt(-4.95,-.3,-3.12),new lt(4.25,.72,3.36))]:wr.map(r=>{const e=Mr[r.blockId],n=r.cx+e[0]*a,o=r.cy+e[1]*a,d=r.cz+e[2]*a,c=r.w*.5+Ho,g=r.h*.5+Ho,m=r.d*.5+Ho;return new mo(new lt(n-c,o-g,d-m),new lt(n+c,o+g,d+m))})}function vr(i="aq8r",t=0){const a=ji(i,t),r=[];for(const e of a){const{min:n,max:o}=e;r.push(new lt(n.x,n.y,n.z),new lt(o.x,n.y,n.z),new lt(n.x,o.y,n.z),new lt(o.x,o.y,n.z),new lt(n.x,n.y,o.z),new lt(o.x,n.y,o.z),new lt(n.x,o.y,o.z),new lt(o.x,o.y,o.z))}return r}function Sr(i,t,a,r,e,n){const o=Math.max(1,e),d=Math.max(1,n),c=Math.max(0,Math.min(o-40,i)),g=Math.max(0,Math.min(d-40,t)),m=Math.max(c+40,Math.min(o,a)),u=Math.max(g+40,Math.min(d,r));return{left:c,top:g,right:m,bottom:u,width:m-c,height:u-g,viewportWidth:o,viewportHeight:d}}function Pr(i,t,a="aq8r"){const r=Math.max(1,i),e=Math.max(1,t),n=e<=500&&r>e,o=r<=820&&!n;let d=0,c=n?48:56,g=r,m=n?e-52:o?e-74:e-66;return a==="aq8r"&&(n?(c=Math.max(c,68),m=e-124):o?(c=Math.max(c,96),m=e-196):(c=Math.max(c,82),m=e-196)),Sr(d,c,g,m,r,e)}function Vs(i,t,a="aq8r"){const r=Pr(i,t,a);if(typeof document>"u")return r;const e=Math.max(1,i),n=Math.max(1,t);let o=0,d=0,c=e,g=n;const m=l=>{if(!l)return null;if(typeof window<"u"){const y=window.getComputedStyle(l);if(y.display==="none"||y.visibility==="hidden")return null}const p=l.getBoundingClientRect();return p.width<=0||p.height<=0?null:p},u=m(document.querySelector(".bar"));d=u?Math.max(d,u.bottom):Math.max(d,r.top);const b=m(document.querySelector(".aq-bar"));if(b?g=Math.min(g,b.top):g=Math.min(g,r.bottom),a==="aq8r"){const l=m(document.querySelector(".aq-compute-legend"));l&&(.5*(l.top+l.bottom)<n*.5?d=Math.max(d,l.bottom):g=Math.min(g,l.top));const p=m(document.querySelector(".aq-term"));p?p.top>=n*.3?g=Math.min(g,p.top-8):p.left>=e*.25?c=Math.min(c,p.left):g=Math.min(g,p.top):(c=Math.min(c,r.right),g=Math.min(g,r.bottom),d=Math.max(d,r.top))}return Sr(o,d,c,g,e,n)}function zi(i,t,a,r=Ar){const e=Math.max(1,t.viewportWidth),n=Math.max(1,t.viewportHeight),o=e/n,d=a??pn(o<.78?50:58),c=Math.min(t.width*.22,Math.max(14,Math.min(42,t.width*.065))),g=Math.min(t.height*.22,Math.max(14,Math.min(40,t.height*.075))),m=t.left+c,u=t.right-c,b=t.top+g,l=t.bottom-g,p=m/e*2-1,y=u/e*2-1,h=1-b/n*2,w=1-l/n*2,f=.5*(p+y),A=.5*(w+h),v=Math.max(1e-4,.5*(y-p)),T=Math.max(1e-4,.5*(h-w)),P=r.clone().normalize(),G=P.clone().negate(),k=new lt().crossVectors(G,Ui).normalize(),M=new lt().crossVectors(k,G).normalize(),x=new mo;for(const ot of i)x.expandByPoint(ot);const U=x.getCenter(new lt),R=i.length,C=new Float64Array(R),S=new Float64Array(R),E=new Float64Array(R),B=new lt;let I=1;for(let ot=0;ot<R;ot++)B.subVectors(i[ot],U),C[ot]=B.dot(k),S[ot]=B.dot(M),E[ot]=B.dot(G),-E[ot]+1>I&&(I=-E[ot]+1);const z=Math.tan(Ae.degToRad(d)*.5),X=z*o,j=2*v*X,J=2*T*z;let W=I;for(let ot=0;ot<R;ot++){const N=C[ot],$=S[ot],L=E[ot];for(let Q=0;Q<R;Q++){const D=(C[Q]-N+X*(p*L-y*E[Q]))/j;D>W&&(W=D);const V=(S[Q]-$+z*(w*L-h*E[Q]))/J;V>W&&(W=V)}}W*=1.003;let Y=-1/0,rt=1/0,et=-1/0,st=1/0;for(let ot=0;ot<R;ot++){const N=W+E[ot],$=C[ot]-y*X*N,L=C[ot]-p*X*N;$>Y&&(Y=$),L<rt&&(rt=L);const Q=S[ot]-h*z*N,D=S[ot]-w*z*N;Q>et&&(et=Q),D<st&&(st=D)}const Mt=(ot,N,$,L,Q)=>{if(L<=$)return .5*($+L);let D=$,V=L;for(let H=0;H<28;H++){const mt=.5*(D+V);let it=1/0,nt=-1/0;for(let Ot=0;Ot<R;Ot++){const Ct=(ot[Ot]-mt)/((W+E[Ot])*N);Ct<it&&(it=Ct),Ct>nt&&(nt=Ct)}.5*(it+nt)>Q?D=mt:V=mt}return .5*(D+V)},tt=Mt(C,X,Y,rt,f),St=Mt(S,z,et,st,A),At=U.clone().addScaledVector(k,tt).addScaledVector(M,St);return{position:At.clone().addScaledVector(P,W),target:At,fov:d}}function qi(i,t="aq8r",a=0,r){const e=vr(t,a);return zi(e,i,r,Ar)}function $i(i,t,a){i.updateMatrixWorld(!0),i.updateProjectionMatrix();const r=a.viewportWidth,e=a.viewportHeight;let n=1/0,o=-1/0,d=1/0,c=-1/0;const g=new lt;for(const p of t){g.copy(p).project(i);const y=(g.x*.5+.5)*r,h=(.5-g.y*.5)*e;y<n&&(n=y),y>o&&(o=y),h<d&&(d=h),h>c&&(c=h)}const m={left:n,top:d,right:o,bottom:c,width:o-n,height:c-d,centerX:.5*(n+o),centerY:.5*(d+c)},u={left:n-a.left,top:d-a.top,right:a.right-o,bottom:a.bottom-c},b=.5*(a.left+a.right),l=.5*(a.top+a.bottom);return{freeRect:a,projectedRect:m,margins:u,centerOffsetPx:{x:m.centerX-b,y:m.centerY-l},fitsInsideFreeRect:u.left>=0&&u.top>=0&&u.right>=0&&u.bottom>=0}}const Jo=8192,Qo=Math.PI*2,js=Mr,Vi={high:{hero:16,cpu:5,rom:6,ram:2},medium:{hero:12,cpu:3,rom:4,ram:2},low:{hero:6,cpu:1,rom:2,ram:1}};function Hi(i){let t=i>>>0;return()=>{t=t+1831565813|0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}function Ji(){const i=new Float32Array([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0]),t=new Float32Array([0,0,1,0,0,1,1,1]),a=new Uint16Array([0,1,2,2,1,3]),r=new $e;return r.setAttribute("position",new Ne(i,3)),r.setAttribute("uv",new Ne(t,2)),r.setIndex(new Ne(a,1)),r}class Qi{group=new Is;totalJunctions;totalParticles;heroShellCount;usesZeroCopyGpuBuffer;tier;gpuKernel;uWeight=ft(0);uExplode=ft(0);uTime=ft(0);uRomAddr=ft(0);uRamHotAddr=ft(0);uRamWrite=ft(0);stateData;stateTex;shellGeo;glassMat;particleGeo;particleMat;romBeamPos;romBeamGeo;romBeamMat;romBeamLines;ramBeamPos;ramBeamGeo;ramBeamMat;ramBeamLine;frameGeos=[];frameMat;frameGroups=[];parityDescriptors=[];parityMetaAttr=null;parityOutAttr=null;parityColorOutAttr=null;parityComputeNode=null;cpuCount;romStart;romOutStart;ramStart;xOff=He;lastVer=-1;lastExplode=-1;lastBeamKey="";romNodeBase;romOutBase;ramCellBase;constructor(t=null,a="high"){this.gpuKernel=t,this.tier=a,this.usesZeroCopyGpuBuffer=t!==null;const r=mn,e=t?t.net:nn();this.cpuCount=r.junctionCount;const n=352,o=16,d=1920;this.romStart=this.cpuCount,this.romOutStart=this.romStart+n,this.ramStart=this.romOutStart+o,this.totalJunctions=this.ramStart+d;const c=this.totalJunctions,g=new Float32Array(c*4),m=new Float32Array(c*4),u=new Float32Array(c*4),b=new Array(c);this.stateData=t?null:new Float32Array(Jo*4);const l=(_,q,ut,pt,vt,xt,bt=0,gt=0,ct=0,Bt=0)=>{g[_*4+0]=q,g[_*4+1]=ut,g[_*4+2]=pt,g[_*4+3]=vt;const dt=js[xt];m[_*4+0]=dt[0],m[_*4+1]=dt[1],m[_*4+2]=dt[2],m[_*4+3]=xt,u[_*4+0]=gt,u[_*4+1]=bt,u[_*4+2]=ct,u[_*4+3]=Bt,b[_]={jIdx:_,blockId:xt,isHero:bt,sigOrBit:gt,kind:ct,aux:Bt},this.stateData&&(this.stateData[_*4+2]=bt)},p=this.xOff,y=new Uint8Array(this.cpuCount);for(let _=0;_<4;_++)for(let q=0;q<8;q++){const ut=r.regQ[_][q]-Ee.COUNT,pt=p+(3.5-q)*.38,vt=-.68+_*.34;l(ut,pt,.24,vt,.5,3,1,te.COUNT+ut,0,0),y[ut]=1}for(let _=0;_<12;_++){const q=r.pcQ[_]-Ee.COUNT,ut=p+(5.5-_)*.32;l(q,ut,.56,-1.58,.44,1,1,te.COUNT+q,0,0),y[q]=1}for(let _=0;_<4;_++)for(let q=0;q<12;q++){const ut=r.stackQ[_][q]-Ee.COUNT,pt=p+2.25+q%6*.24,vt=-1.25+Math.floor(q/6)*.24+_*.08,xt=.52-_*.2;l(ut,pt,xt,vt,.32,2,.85,te.COUNT+ut,0,0),y[ut]=1}const h=[r.flagZ-Ee.COUNT,r.flagC-Ee.COUNT,r.flagHalt-Ee.COUNT];for(let _=0;_<3;_++)l(h[_],p+2.35+_*.44,.36,.42,.58,4,1,te.COUNT+h[_],0,0),y[h[_]]=1;const w={reg:[],pc:[],stack:[],flag:[]};for(const _ of r.latches){const q=[_.sm,_.rm,_.qm,_.qmb,_.ss,_.rs,_.q,_.qb];for(const ut of q){const pt=ut-Ee.COUNT;y[pt]||(w[_.group].push(pt),y[pt]=1)}}const f=[],A=[],v=[],T=[];for(let _=0;_<this.cpuCount;_++){if(y[_])continue;const q=r.regionOf[Ee.COUNT+_];q===1?A.push(_):q===2?f.push(_):q===3?v.push(_):T.push(_),y[_]=1}const P=(_,q,ut,pt,vt,xt,bt,gt,ct,Bt,dt)=>{const Ft=Math.max(1,Math.ceil(_.length/ct)),Nt=Math.max(1,Math.ceil(Ft/gt));for(let Tt=0;Tt<_.length;Tt++){const _t=Math.floor(Tt/Ft),Zt=Tt%Ft,de=Zt%gt,ie=Math.floor(Zt/gt),Wt=gt>1?de/(gt-1):.5,Dt=ct>1?_t/(ct-1):.5,pe=Nt>1?ie/(Nt-1):.5;l(_[Tt],q+Wt*(ut-q),pt+Dt*(vt-pt),xt+pe*(bt-xt),Bt,dt,0,te.COUNT+_[Tt],0,0)}};P([...w.pc,...T],p-1.85,p+1.85,.16,.42,-1.88,-1.28,26,3,.165,1),P(w.stack,p+2.15,p+3.55,-.16,.44,-1.3,-.68,14,4,.16,2),P([...w.reg,...f],p-1.48,p+1.48,-.12,.08,-.76,.48,22,2,.175,3),P(w.flag,p+2.25,p+3.3,.08,.18,.28,.56,7,1,.18,4),P(A,p-3.35,p-1.88,-.02,.34,-.88,.42,12,2,.185,5);const G=8,k=Math.ceil(v.length/G);for(let _=0;_<G;_++){const q=v.slice(_*k,(_+1)*k),ut=p+(3.5-_)*.46;P(q,ut-.15,ut+.15,-.22,.22,.92,2.22,4,3,.175,6)}this.romNodeBase=new Float32Array(352*3),this.romOutBase=new Float32Array(48);for(let _=0;_<16;_++){const q=p+(7.5-_)*.36;for(let pt=0;pt<11;pt++){const vt=pt/10,xt=1.65-vt*.56,bt=-2.85+vt*.85,gt=(1-vt*.65)*.12+.04,ct=this.romStart+(_*11+pt)*2+0,Bt=ct+1;l(ct,q-.055,xt,bt-gt,.16,0,.25,_,1,pt*2+0),l(Bt,q+.055,xt,bt+gt,.16,0,.25,_,1,pt*2+1);const dt=((_*11+pt)*2+0)*3;this.romNodeBase[dt+0]=q-.055,this.romNodeBase[dt+1]=xt,this.romNodeBase[dt+2]=bt-gt,this.romNodeBase[dt+3]=q+.055,this.romNodeBase[dt+4]=xt,this.romNodeBase[dt+5]=bt+gt}const ut=this.romOutStart+_;l(ut,q,.96,-1.86,.36,0,1,e.romRootOut[_],0,0),this.romOutBase[_*3+0]=q,this.romOutBase[_*3+1]=.96,this.romOutBase[_*3+2]=-1.86}this.ramCellBase=new Float32Array(720);for(let _=0;_<240;_++){const q=Math.floor(_/16),ut=_%16,pt=q%5,vt=Math.floor(q/5),xt=p-4.35+pt*.44,bt=-.78+vt*.34,gt=-.35+ut*.175;this.ramCellBase[_*3+0]=xt,this.ramCellBase[_*3+1]=bt,this.ramCellBase[_*3+2]=gt;for(let ct=0;ct<8;ct++){const Bt=this.ramStart+_*8+ct,dt=xt+(3.5-ct)*.048;l(Bt,dt,bt,gt,.135,7,0,e.ramQ[_*8+ct],2,_)}}this.stateData?(this.stateTex=new fs(this.stateData,Jo,1,gs,bs),this.stateTex.minFilter=_e,this.stateTex.magFilter=_e,this.stateTex.generateMipmaps=!1,this.stateTex.needsUpdate=!0):this.stateTex=null;const M=[];for(let _=0;_<c;_++)u[_*4+1]>=.8&&M.push(_);this.heroShellCount=M.length;const x=new Float32Array(this.heroShellCount*4),U=new Float32Array(this.heroShellCount*4);for(let _=0;_<this.heroShellCount;_++){const q=M[_];x.set(g.subarray(q*4,q*4+4),_*4),U.set(m.subarray(q*4,q*4+4),_*4)}const R=new Ge(.22,.22,.46,12,1);this.shellGeo=new ze,this.shellGeo.index=R.index,this.shellGeo.setAttribute("position",R.getAttribute("position")),this.shellGeo.setAttribute("normal",R.getAttribute("normal")),this.shellGeo.instanceCount=this.heroShellCount,this.shellGeo.setAttribute("aPos",new oe(x,4)),this.shellGeo.setAttribute("aExp",new oe(U,4)),this.shellGeo.boundingSphere=new Xe(new lt(0,0,0),16);const C=ae("aPos","vec4"),S=ae("aExp","vec4");this.glassMat=new qt({transparent:!0,depthWrite:!1,side:Ls}),this.glassMat.positionNode=Rt(()=>{const _=C.xyz.add(S.xyz.mul(this.uExplode));return se.mul(C.w).add(_)})(),this.glassMat.colorNode=Rt(()=>{const _=It(ms),q=It(je.sub(le)),ut=xo(q.negate(),_),pt=Et(ne(zt(_,q)),s(0),s(1)),vt=wt(s(1).sub(pt),s(1e-5)),xt=s(.04219).add(s(.95781).mul(Ht(vt,s(4.2)))),bt=It(Z(.42,.72,.55)),gt=It(bt.add(q)),ct=Et(zt(_,gt),s(0),s(1)),Bt=s(.05*.05),dt=Bt.div(wt(ct.mul(ct).mul(Bt.sub(1)).add(1),s(1e-6))),Ft=dt.mul(dt).mul(Et(zt(ut,bt),s(0),s(1))).mul(.85);return Z(1,.99,.98).mul(Ft).add(Z(.76,.84,.92).mul(xt).mul(.36))})(),this.glassMat.opacityNode=Rt(()=>{const _=It(ms),q=It(je.sub(le)),ut=Et(ne(zt(_,q)),s(0),s(1)),pt=Ht(wt(s(1).sub(ut),s(1e-5)),s(3.2));return Et(s(.025).add(pt.mul(.34)),s(.02),s(.54)).mul(this.uWeight)})();const E=Vi[a],B=Hi(20261129),I=new Uint8Array(c);let z=0;for(let _=0;_<c;_++){const q=u[_*4+1]>=.8,ut=u[_*4+2],pt=q?E.hero:ut===1?E.rom:ut===2?E.ram:E.cpu;I[_]=pt,z+=pt}this.totalParticles=z;const X=new Float32Array(z*4),j=new Float32Array(z*4),J=new Float32Array(z*4),W=new Float32Array(z*4);let Y=0;for(let _=0;_<c;_++){const q=I[_],ut=g[_*4+0],pt=g[_*4+1],vt=g[_*4+2],xt=g[_*4+3],bt=m[_*4+0],gt=m[_*4+1],ct=m[_*4+2],Bt=u[_*4+0],dt=u[_*4+1],Ft=u[_*4+2],Nt=u[_*4+3];for(let Tt=0;Tt<q;Tt++){const _t=Y*4;X[_t+0]=ut,X[_t+1]=pt,X[_t+2]=vt,X[_t+3]=xt,j[_t+0]=bt,j[_t+1]=gt,j[_t+2]=ct,j[_t+3]=_,J[_t+0]=Bt,J[_t+1]=dt,J[_t+2]=Ft,J[_t+3]=Nt;const Zt=((Tt*2.39996323+B()*.45)%Qo+Qo)%Qo,de=(Tt+B())/q,ie=Wi(Tt,q),Wt=B()*2-1;W[_t+0]=Zt,W[_t+1]=de,W[_t+2]=ie,W[_t+3]=Wt,Y++}}const rt=Ji();this.particleGeo=new ze,this.particleGeo.index=rt.index,this.particleGeo.setAttribute("position",rt.getAttribute("position")),this.particleGeo.setAttribute("uv",rt.getAttribute("uv")),this.particleGeo.instanceCount=z,this.particleGeo.setAttribute("aPCenter",new oe(X,4)),this.particleGeo.setAttribute("aPExp",new oe(j,4)),this.particleGeo.setAttribute("aPMeta",new oe(J,4)),this.particleGeo.setAttribute("aPSeed",new oe(W,4)),this.particleGeo.boundingSphere=new Xe(new lt(0,0,0),18);const et=ae("aPCenter","vec4"),st=ae("aPExp","vec4"),Mt=ae("aPMeta","vec4"),tt=ae("aPSeed","vec4");this.particleMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,side:Ie,toneMapped:!1}),this.particleMat.forceSinglePass=!0;const St=t?ve(t.stateAttr,"vec2",e.totalSignals):null,At=t?ve(t.ioAttr,"uint",qs.TOTAL_WORDS):null,K=Ut(e.romStart),ot=Ut(e.romSliceStride),N=s(Jo),$=(_,q)=>{if(St&&At){const xt=Ut(_.x),bt=_.y,gt=Eo(_.z),ct=Ut(_.w),Bt=At.element(Ut(qs.LAST_PC)).bitAnd(Ut(2047)),dt=At.element(Ut(qs.LAST_RAM_ADDR)),Ft=be(dt.lessThan(Ut(240)),dt,Ut(239)),Nt=At.element(Ut(qs.LAST_RAM_WRITE)),Tt=ct.shiftRight(Ut(1)),_t=ct.bitAnd(Ut(1)),Zt=K.add(xt.mul(ot)),de=Zt.add(Bt.bitAnd(Ut(2046)).bitOr(_t)),ie=be(Tt.greaterThan(Ut(0)),Tt.sub(Ut(1)),Ut(0)),Wt=Ut(10240).sub(Ut(8192).shiftRight(ie)),Dt=Bt.shiftRight(Tt).shiftLeft(Ut(1)).add(_t),pe=Zt.add(Wt).add(Dt.mul(Ut(4))).add(Ut(3)),ce=be(Tt.equal(Ut(0)),de,pe),Pe=gt.equal(Eo(1)),Rs=be(Pe,ce,xt),os=St.element(Rs),Ds=Bt.shiftRight(Tt).bitAnd(Ut(1)),Es=be(Pe.and(Ds.equal(_t)),s(.75),s(0)),ns=gt.equal(Eo(2)).and(ct.equal(Ft)),_s=be(ns,s(.95),s(0)),Ms=be(ns.and(Nt.equal(Ut(1))),s(1),s(0)),ws=wt(Es,_s);return{outBit:s(os.x),pj:s(os.y),isHero:s(bt),hi:s(ws),ramIsWrite:s(Ms)}}const ut=this.stateTex,pt=re(ut,Xt(q.add(.5).div(N),s(.5))),vt=be(_.z.greaterThan(s(1.5)).and(pt.w.greaterThan(s(.5))),this.uRamWrite,s(0));return{outBit:s(pt.x),pj:s(pt.y),isHero:s(_.y),hi:s(pt.w),ramIsWrite:s(vt)}},L=(_,q)=>{const ut=s(_),pt=s(q),vt=Et(ut,s(0),s(1)),xt=s(gr).add(vt.mul(s(br))),bt=pt.mul(2).sub(1),gt=Et(s(yr).add(vt.mul(s(xr))),s(Rr),s(_r));return{pNorm:vt,speed:xt,dir:bt,density:gt}},Q=Z(De[0][0],De[0][1],De[0][2]),D=Z(De[1][0],De[1][1],De[1][2]),V=Z(De[2][0],De[2][1],De[2][2]),H=_=>{const q=Et(ho(s(_).mul(3).add(.5)),s(0),s(2)),ut=be(q.lessThan(s(.5)),Q,be(q.lessThan(s(1.5)),D,V));return{colorIndex:q,rgb:ut}},mt=s(this.tier==="high"?.54:this.tier==="medium"?.64:.82),it=dn(Rt(()=>{const _=$(Mt,st.w),q=L(_.pj,_.outBit),ut=H(q.pNorm),pt=tt.z,vt=s(1).sub(Kt(q.density.sub(.015),q.density.add(.015),pt)),xt=Lt(s(.84),s(1.36),_.isHero),bt=s(.78).add(q.pNorm.mul(.52)),gt=s(1).add(_.hi.mul(.55)).add(_.ramIsWrite.mul(.25));return ut.rgb.mul(xt).mul(bt).mul(gt).mul(mt).mul(vt).mul(this.uWeight)})(),"vParticleCol");this.particleMat.positionNode=Rt(()=>{const _=$(Mt,st.w),q=L(_.pj,_.outBit),ut=tt.x,pt=tt.y,vt=tt.z,xt=tt.w,bt=s(1).sub(Kt(q.density.sub(.015),q.density.add(.015),vt)),gt=et.w,ct=et.xyz.add(st.xyz.mul(this.uExplode)),Bt=q.speed.mul(2.2),dt=ut.add(this.uTime.mul(Bt).mul(q.dir)),Ft=pt.add(this.uTime.mul(q.speed.mul(.62)).mul(q.dir)),Tt=Ze(Ze(Ft,s(1)).add(s(1)),s(1)).mul(2).sub(1),_t=Le(wt(s(.22),s(1).sub(Tt.mul(Tt).mul(.62)))),Zt=Lt(s(Gi),s(Fi),_.outBit),de=Et(Zt.add(xt.mul(.16)),s(.18),s(1)),ie=s(ki).mul(gt).mul(_t).mul(de),Wt=Tt.mul(s(Hn)).mul(gt),Dt=$t(dt),pe=kt(dt),ce=Z(s(ie.mul(Dt)),s(Wt),s(ie.mul(pe))),Pe=ct.add(ce),Rs=s(ie.mul(pe).negate().mul(Bt).mul(q.dir)),os=s(s(2*Hn*.62).mul(gt).mul(q.speed).mul(q.dir)),Ds=s(ie.mul(Dt).mul(Bt).mul(q.dir)),Es=It(Z(Rs,os,Ds).add(Z(0,1e-4,0))),Fs=je.sub(Pe),ns=wt(Fs.length(),s(.8)),_s=Fs.div(ns),Ms=It(Hs(Es,_s).add(Z(1e-4,0,0))),ws=It(Hs(_s,Ms).add(Z(0,1e-4,0))),Gs=wt(gt.mul(.028),ns.mul(72e-5)),to=Gs.mul(s(1.15).add(q.speed.mul(.85))).mul(Lt(s(1),s(1.15),_.isHero)),Lo=Gs.mul(Lt(s(.42),s(.56),_.isHero)),Oo=se.x.mul(to).mul(bt),Do=se.y.mul(Lo).mul(bt);return Pe.add(ws.mul(Oo)).add(Ms.mul(Do))})(),this.particleMat.colorNode=Rt(()=>{const _=Yt().x,q=Yt().y.mul(2).sub(1),ut=_.sub(.7),pt=Ue(ut.mul(ut).mul(-7.5)).mul(Kt(s(0),s(.28),_)),vt=Ue(q.mul(q).mul(-7.2)),xt=pt.mul(vt),bt=Ue(ut.mul(ut).mul(-26).add(q.mul(q).mul(-18))).mul(.48);return ss(it.mul(xt.add(bt)),Z(1.15))})(),this.particleMat.opacityNode=s(1);const nt=new es(this.shellGeo,this.glassMat,this.heroShellCount);nt.frustumCulled=!1,nt.renderOrder=4;const Pt=new es(this.particleGeo,this.particleMat,z);Pt.frustumCulled=!1,Pt.renderOrder=3,this.group.add(Pt,nt);const Ot=176;this.romBeamPos=new Float32Array(Ot*2*3),this.romBeamGeo=new $e,this.romBeamGeo.setAttribute("position",new Ne(this.romBeamPos,3)),this.romBeamMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1}),this.romBeamMat.colorNode=Rt(()=>Z(1,.68,.22).mul(.85).mul(this.uWeight))(),this.romBeamMat.opacityNode=s(1),this.romBeamLines=new vn(this.romBeamGeo,this.romBeamMat),this.romBeamLines.frustumCulled=!1,this.romBeamLines.renderOrder=5,this.group.add(this.romBeamLines),this.ramBeamPos=new Float32Array(12),this.ramBeamGeo=new $e,this.ramBeamGeo.setAttribute("position",new Ne(this.ramBeamPos,3)),this.ramBeamMat=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1}),this.ramBeamMat.colorNode=Rt(()=>{const _=Z(.32,.84,1).mul(1.45),q=Z(1,.56,.14).mul(1.65);return Lt(_,q,this.uRamWrite).mul(this.uWeight)})(),this.ramBeamMat.opacityNode=s(1),this.ramBeamLine=new qr(this.ramBeamGeo,this.ramBeamMat),this.ramBeamLine.frustumCulled=!1,this.ramBeamLine.renderOrder=5,this.group.add(this.ramBeamLine),this.frameMat=new qt({transparent:!0,depthWrite:!1,blending:Jt}),this.frameMat.colorNode=Rt(()=>Z(.42,.62,.86).mul(.18).mul(this.uWeight))(),this.frameMat.opacityNode=s(1);const Ct=(_,q,ut,pt,vt,xt,bt)=>{const gt=new $r(pt,vt,xt),ct=new Vr(gt);gt.dispose(),this.frameGeos.push(ct);const Bt=new vn(ct,this.frameMat),dt=new Is;dt.position.set(_,q,ut),dt.add(Bt),this.group.add(dt),this.frameGroups.push({grp:dt,base:new lt(_,q,ut),exp:js[bt]})};for(const _ of wr)Ct(_.cx,_.cy,_.cz,_.w,_.h,_.d,_.blockId);if(this.parityDescriptors=b,t&&St&&At){const _=this.parityDescriptors.length,q=new Float32Array(_*4);for(let bt=0;bt<_;bt++){const gt=this.parityDescriptors[bt];q[bt*4+0]=gt.sigOrBit,q[bt*4+1]=gt.isHero,q[bt*4+2]=gt.kind,q[bt*4+3]=gt.aux}this.parityMetaAttr=new Se(q,4),this.parityOutAttr=new Se(new Float32Array(_*4),4),this.parityColorOutAttr=new Se(new Float32Array(_*4),4);const ut=ve(this.parityMetaAttr,"vec4",_),pt=ve(this.parityOutAttr,"vec4",_),vt=ve(this.parityColorOutAttr,"vec4",_),xt=Rt(()=>{const bt=Cs,gt=ut.element(bt),ct=$(gt,s(0)),Bt=L(ct.pj,ct.outBit),dt=H(Bt.pNorm);pt.element(bt).assign(We(s(ct.outBit),s(ct.pj),s(Bt.speed),s(Bt.density.mul(Bt.dir)))),vt.element(bt).assign(We(s(dt.colorIndex),s(dt.rgb.x),s(dt.rgb.y),s(dt.rgb.z)))});this.parityComputeNode=xt().compute(_)}}resolveUnifiedSignalIndex(t,a){const r=this.gpuKernel?this.gpuKernel.net:nn();if(t.kind!==1)return t.sigOrBit;const e=a&2047,n=t.aux>>1,o=t.aux&1,d=r.romStart+t.sigOrBit*r.romSliceStride;if(n===0)return d+(e&2046|o);const g=10240-(8192>>n-1),m=(e>>n<<1)+o;return d+g+m*4+3}async runParticleParityAudit(t,a){const{telemetry:r,stateF32:e}=a,n=this.parityDescriptors.length;if(!this.gpuKernel||!this.parityComputeNode||!this.parityOutAttr||!this.parityColorOutAttr)return{backend:"webgl2-fallback",cycle:r.cycles,romFetchAddr:r.romFetchAddr,ramAccessAddr:r.ramAccessAddr,sampledJunctions:n,mismatches:0,colorMismatches:0,maxPressureError:0,maxSpeedError:0,maxDensityError:0,maxColorRgbError:0,firstMismatch:null,firstColorMismatch:null,passed:!0};await t.computeAsync(this.parityComputeNode);const[o,d]=await Promise.all([t.getArrayBufferAsync(this.parityOutAttr),t.getArrayBufferAsync(this.parityColorOutAttr)]),c=new Float32Array(o),g=new Float32Array(d);let m=0,u=0,b=0,l=0,p=0,y=0,h=null,w=null;for(let f=0;f<n;f++){const A=this.parityDescriptors[f],v=this.resolveUnifiedSignalIndex(A,r.romFetchAddr),T=e[v*2+0],P=e[v*2+1],G=Ni(P,T),k=Ei({pressureNorm:P,outBit:T}),M=Mn({pressureNorm:P}),x=c[f*4+0],U=c[f*4+1],R=c[f*4+2],C=c[f*4+3],S=g[f*4+0],E=g[f*4+1],B=g[f*4+2],I=g[f*4+3],z=Math.abs(U-P),X=Math.abs(R-G.speed),j=Math.abs(C-G.density*G.direction),J=Math.max(Math.abs(E-k.rgb[0]),Math.abs(B-k.rgb[1]),Math.abs(I-k.rgb[2]));b=Math.max(b,z),l=Math.max(l,X),p=Math.max(p,j),y=Math.max(y,J),(Math.abs(x-T)>1e-4||z>1e-5||X>1e-5||j>1e-5)&&(m++,h||(h=`idx=${f} sig=${v} kind=${A.kind} rendered=(y=${x},pj=${U.toFixed(4)},v=${R.toFixed(4)},d=${C.toFixed(4)}) != kernel=(y=${T},pj=${P.toFixed(4)},v=${G.speed.toFixed(4)},d=${(G.density*G.direction).toFixed(4)})`)),(Math.abs(S-M)>1e-4||J>1e-5)&&(u++,w||(w=`idx=${f} sig=${v} kind=${A.kind} colorIndex=${S} != trit=${M} (pj=${P.toFixed(4)}, rgbErr=${J.toExponential(2)})`))}return{backend:"webgpu",cycle:r.cycles,romFetchAddr:r.romFetchAddr,ramAccessAddr:r.ramAccessAddr,sampledJunctions:n,mismatches:m,colorMismatches:u,maxPressureError:b,maxSpeedError:l,maxDensityError:p,maxColorRgbError:y,firstMismatch:h,firstColorMismatch:w,passed:m===0&&u===0}}updateFramesAndBeams(t,a,r,e){if(Math.abs(t-this.lastExplode)>1e-4){this.lastExplode=t;for(const G of this.frameGroups)G.grp.position.set(G.base.x+G.exp[0]*t,G.base.y+G.exp[1]*t,G.base.z+G.exp[2]*t)}const o=a&2047,d=Math.min(239,Math.max(0,r));this.uRomAddr.value=o,this.uRamHotAddr.value=d,this.uRamWrite.value=e?1:0;const c=`${o}:${d}:${t.toFixed(4)}`;if(c===this.lastBeamKey)return;this.lastBeamKey=c;const g=js[0],m=g[0]*t,u=g[1]*t,b=g[2]*t;let l=0;for(let G=0;G<16;G++){let k=0,M=0,x=0;for(let S=0;S<11;S++){const E=o>>S&1,B=((G*11+S)*2+E)*3,I=this.romNodeBase[B+0]+m,z=this.romNodeBase[B+1]+u,X=this.romNodeBase[B+2]+b;S>0&&(this.romBeamPos[l++]=k,this.romBeamPos[l++]=M,this.romBeamPos[l++]=x,this.romBeamPos[l++]=I,this.romBeamPos[l++]=z,this.romBeamPos[l++]=X),k=I,M=z,x=X}const U=this.romOutBase[G*3+0]+m,R=this.romOutBase[G*3+1]+u,C=this.romOutBase[G*3+2]+b;this.romBeamPos[l++]=k,this.romBeamPos[l++]=M,this.romBeamPos[l++]=x,this.romBeamPos[l++]=U,this.romBeamPos[l++]=R,this.romBeamPos[l++]=C}this.romBeamGeo.attributes.position.needsUpdate=!0;const p=js[3],y=js[7],h=this.xOff-1.55+p[0]*t,w=.14+p[1]*t,f=-.1+p[2]*t,A=this.ramCellBase[d*3+0]+y[0]*t,v=this.ramCellBase[d*3+1]+y[1]*t,T=this.ramCellBase[d*3+2]+y[2]*t,P=.5*(h+A);this.ramBeamPos.set([h,w,f,P,w,f,P,v,T,A,v,T]),this.ramBeamGeo.attributes.position.needsUpdate=!0}updateFromGpu(t,a,r,e){this.uWeight.value=t,this.uExplode.value=a,this.uTime.value=r,this.group.visible=t>.004,!(t<=.004)&&this.updateFramesAndBeams(a,e.romFetchAddr,e.ramAccessAddr,e.ramWasWrite)}update(t,a,r,e){if(this.uWeight.value=t,this.uExplode.value=a,this.uTime.value=r,this.group.visible=t>.004,t<=.004||(this.updateFramesAndBeams(a,e.romFetchAddr,e.ramAccessAddr,e.ramWasWrite),!this.stateData||!this.stateTex)||e.version===this.lastVer)return;this.lastVer=e.version;const n=this.stateData,o=Math.min(this.cpuCount,e.bits.length);for(let u=0;u<o;u++)n[u*4+0]=e.bits[u],n[u*4+1]=e.pressures[u],n[u*4+3]=0;const d=e.romFetchAddr&2047,c=e.fetchedWord;for(let u=0;u<16;u++){const b=(c>>u&1)===1?1:0;for(let p=0;p<11;p++){const y=d>>p&1,h=this.romStart+(u*11+p)*2,w=h+1,f=p===0||b>.5?1/3:2/3,A=p===0?1/3:2/3;n[h*4+0]=y===0?b:0,n[h*4+1]=y===0?f:A,n[h*4+3]=y===0?.75:0,n[w*4+0]=y===1?b:0,n[w*4+1]=y===1?f:A,n[w*4+3]=y===1?.75:0}const l=this.romOutStart+u;n[l*4+0]=b,n[l*4+1]=b>.5?1/3:2/3,n[l*4+3]=b>.5?.35:0}const g=e.ramBytes,m=Math.min(239,Math.max(0,e.ramAccessAddr));for(let u=0;u<240;u++){const b=u<g.length?g[u]:0,l=u===m;for(let p=0;p<8;p++){const y=(b>>p&1)===1?1:0,h=this.ramStart+u*8+p;n[h*4+0]=y,n[h*4+1]=y>.5?1/3:2/3,n[h*4+3]=l?.95:0}}this.stateTex.needsUpdate=!0}dispose(){this.shellGeo.dispose(),this.glassMat.dispose(),this.particleGeo.dispose(),this.particleMat.dispose(),this.stateTex?.dispose(),this.romBeamGeo.dispose(),this.romBeamMat.dispose(),this.ramBeamGeo.dispose(),this.ramBeamMat.dispose(),this.frameMat.dispose(),this.frameGeos.forEach(t=>t.dispose())}}function Xi({gpuKernel:i=null,tier:t="high",aq8rMachineRef:a}){const r=F.useRef(null),e=F.useRef(null),n=F.useRef(null),o=F.useRef(new sr),d=F.useRef(0),c=F.useMemo(()=>ft(0),[]),g=F.useMemo(()=>ft(0),[]),m=F.useMemo(()=>ft(0),[]),u=F.useMemo(()=>ft(0),[]),b=F.useRef(tn(0,1)),l=F.useRef(0),p=F.useRef(0),y=F.useRef(0),h=F.useRef(0),w=at(M=>M.toggleU3ProgramBit),f=at(M=>M.toggleU3Input),A=F.useMemo(()=>{const M=new qt({transparent:!0,depthWrite:!1,side:Ls});return M.colorNode=Rt(()=>{const x=It(ms),U=It(je.sub(le)),R=xo(U.negate(),x),C=Et(ne(zt(x,U)),s(0),s(1)),S=wt(s(1).sub(C),s(1e-5)),E=s(.04219).add(s(.95781).mul(Ht(S,s(4.8)))),B=It(Z(.42,.72,.55)),I=It(B.add(U)),z=Et(zt(x,I),s(0),s(1)),X=s(.048*.048),j=X.div(wt(z.mul(z).mul(X.sub(1)).add(1),s(1e-6))),J=j.mul(j).mul(Et(zt(R,B),s(0),s(1))).mul(.95);return Z(1,.99,.98).mul(J).add(Z(.76,.84,.92).mul(E).mul(.45))})(),M.opacityNode=Rt(()=>{const x=It(ms),U=It(je.sub(le)),R=Et(ne(zt(x,U)),s(0),s(1)),C=Ht(wt(s(1).sub(R),s(1e-5)),s(3.4));return Et(s(.04).add(C.mul(.48)),s(.03),s(.78)).mul(c)})(),M},[c]),v=F.useMemo(()=>new Qi(i,t),[i,t]);F.useEffect(()=>(a&&(a.current=v),()=>{a&&a.current===v&&(a.current=null)}),[v,a]);const T=F.useMemo(()=>{const M=Oe,x=M.junctionCount,U=D=>(3.5-D)*1.02,R=new Float32Array(x*4);for(let D=0;D<8;D++){const V=U(D),H=D*8;R.set([V-.24,.14,-2.92,.42],(H+0)*4),R.set([V-.08,.14,-2.92,.42],(H+1)*4),R.set([V+.08,.16,-2.74,.48],(H+2)*4),R.set([V+.24,.14,-2.74,.42],(H+3)*4),R.set([V-.24,.14,-2.48,.42],(H+4)*4),R.set([V-.08,.14,-2.48,.42],(H+5)*4),R.set([V+0,.28,-2.06,1.08],(H+6)*4),R.set([V+.26,.12,-2.48,.4],(H+7)*4)}for(let D=0;D<8;D++){const V=U(D),H=64+D*8;R.set([V-.24,.12,-1.26,.42],(H+0)*4),R.set([V-.08,.12,-1.26,.42],(H+1)*4),R.set([V+.08,.14,-1.08,.48],(H+2)*4),R.set([V+.24,.12,-1.08,.42],(H+3)*4),R.set([V-.24,.12,-.84,.42],(H+4)*4),R.set([V-.08,.12,-.84,.42],(H+5)*4),R.set([V+0,.26,-.42,1.08],(H+6)*4),R.set([V+.26,.1,-.84,.4],(H+7)*4)}for(let D=0;D<8;D++){const V=U(D),H=128+D*9;R.set([V,.08,.45,.48],(H+0)*4),R.set([V-.22,.08,.78,.44],(H+1)*4),R.set([V+.22,.08,.78,.44],(H+2)*4),R.set([V,.1,1.12,.52],(H+3)*4),R.set([V,.08,1.48,.48],(H+4)*4),R.set([V-.22,.08,1.82,.44],(H+5)*4),R.set([V+.22,.08,1.82,.44],(H+6)*4),R.set([V,.2,2.38,.84],(H+7)*4),R.set([V-.44,.12,1.48,.56],(H+8)*4)}const C=new Float32Array(x*4),S=new fs(C,x,1,gs,bs);S.minFilter=_e,S.magFilter=_e,S.generateMipmaps=!1,S.needsUpdate=!0;const E=new Ge(.22,.22,.46,20,1),B=new ze;B.index=E.index,B.setAttribute("position",E.getAttribute("position")),B.setAttribute("normal",E.getAttribute("normal")),B.setAttribute("uv",E.getAttribute("uv")),B.instanceCount=x,B.setAttribute("aJPos",new oe(R,4));const I=new Float32Array(x);for(let D=0;D<x;D++)I[D]=D;B.setAttribute("aJIdx",new oe(I,1)),B.boundingSphere=new Xe(new lt(0,0,0),10);const z=new Ge(.145,.145,.36,16,1),X=new ze;X.index=z.index,X.setAttribute("position",z.getAttribute("position")),X.setAttribute("uv",z.getAttribute("uv")),X.instanceCount=x,X.setAttribute("aJPos",new oe(R,4)),X.setAttribute("aJIdx",new oe(I,1)),X.boundingSphere=new Xe(new lt(0,0,0),10);const j=ae("aJPos","vec4"),J=ae("aJIdx","float"),W=s(x),Y=new qt({transparent:!0,depthWrite:!1,side:Ls});Y.positionNode=Rt(()=>se.mul(j.w).add(j.xyz))(),Y.colorNode=Rt(()=>{const D=It(ms),V=It(je.sub(le)),H=xo(V.negate(),D),mt=Et(ne(zt(D,V)),s(0),s(1)),it=wt(s(1).sub(mt),s(1e-5)),nt=s(.04219).add(s(.95781).mul(Ht(it,s(4.2)))),Pt=It(Z(.42,.72,.55)),Ot=It(Pt.add(V)),Ct=Et(zt(D,Ot),s(0),s(1)),_=s(.055*.055),q=_.div(wt(Ct.mul(Ct).mul(_.sub(1)).add(1),s(1e-6))),ut=q.mul(q).mul(Et(zt(H,Pt),s(0),s(1))).mul(.85);return Z(1,.99,.98).mul(ut).add(Z(.76,.84,.92).mul(nt).mul(.48))})(),Y.opacityNode=Rt(()=>{const D=It(ms),V=It(je.sub(le)),H=Et(ne(zt(D,V)),s(0),s(1)),mt=Ht(wt(s(1).sub(H),s(1e-5)),s(3.2));return Et(s(.04).add(mt.mul(.48)),s(.03),s(.76)).mul(c)})();const rt=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});rt.positionNode=Rt(()=>{const D=re(S,Xt(J.add(.5).div(W),s(.5))),V=D.x,H=D.y,mt=s(.32).add(H.mul(.75)).add(V.mul(.28));return Z(se.x,se.y.mul(mt),se.z).mul(j.w).add(j.xyz)})(),rt.colorNode=Rt(()=>{const D=re(S,Xt(J.add(.5).div(W),s(.5))),V=D.x,H=D.z,mt=Z(.04,.26,.88).mul(Lt(s(.42),s(.72),H)),it=Z(1,.44,.04).mul(Lt(s(1.15),s(1.85),H));return Lt(mt,it,V).mul(c)})(),rt.opacityNode=s(1);const et=[],st=D=>[R[D*4+0],R[D*4+1],R[D*4+2]];for(let D=0;D<8;D++){const V=M.regAQ[D],H=M.regBQ[D],mt=128+D*9+0,it=128+D*9+3,nt=128+D*9+4,Pt=M.adderSum[D],Ot=M.adderCarryOut[D];if(et.push({from:st(H),to:st(V),sigIdx:H,radius:.024}),et.push({from:st(H),to:st(mt),sigIdx:H,radius:.024}),et.push({from:st(mt),to:st(it),sigIdx:mt,radius:.018}),et.push({from:st(it),to:st(nt),sigIdx:it,radius:.018}),et.push({from:st(nt),to:st(Pt),sigIdx:Pt,radius:.022}),D<7){const q=128+(D+1)*9+4;et.push({from:st(Ot),to:st(q),sigIdx:Ot,radius:.028})}const Ct=st(Pt),_=st(64+D*8+0);et.push({from:Ct,to:[Ct[0]+.36,.04,Ct[2]],sigIdx:Pt,radius:.016}),et.push({from:[Ct[0]+.36,.04,Ct[2]],to:[_[0]+.36,.04,_[2]],sigIdx:Pt,radius:.016})}const Mt=new Ge(1,1,1,8,6,!0),tt=new ze;tt.index=Mt.index,tt.setAttribute("position",Mt.getAttribute("position")),tt.setAttribute("uv",Mt.getAttribute("uv")),tt.instanceCount=et.length;const St=new Float32Array(et.length*4),At=new Float32Array(et.length*4);for(let D=0;D<et.length;D++){const V=et[D];St.set([V.from[0],V.from[1],V.from[2],V.radius],D*4),At.set([V.to[0],V.to[1],V.to[2],V.sigIdx],D*4)}tt.setAttribute("aPFrom",new oe(St,4)),tt.setAttribute("aPTo",new oe(At,4)),tt.boundingSphere=new Xe(new lt(0,0,0),10);const K=ae("aPFrom","vec4"),ot=ae("aPTo","vec4"),N=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1,side:Ie});N.positionNode=Rt(()=>{const D=K.xyz,V=ot.xyz,H=K.w,mt=V.sub(D),it=wt(mt.length(),s(1e-4)),nt=mt.div(it),Pt=Z(0,1,0),Ot=Z(1,0,0),Ct=ne(zt(nt,Pt)).greaterThan(.95),_=Lt(Pt,Ot,Ct.toFloat()),q=It(Z(nt.y.mul(_.z).sub(nt.z.mul(_.y)),nt.z.mul(_.x).sub(nt.x.mul(_.z)),nt.x.mul(_.y).sub(nt.y.mul(_.x)))),ut=It(Z(nt.y.mul(q.z).sub(nt.z.mul(q.y)),nt.z.mul(q.x).sub(nt.x.mul(q.z)),nt.x.mul(q.y).sub(nt.y.mul(q.x))));return D.add(V).mul(.5).add(q.mul(se.x.mul(H))).add(nt.mul(se.y.mul(it))).add(ut.mul(se.z.mul(H)))})(),N.colorNode=Rt(()=>{const D=ot.w,H=re(S,Xt(D.add(.5).div(W),s(.5))).x,mt=Yt().y,it=s(.62).add(s(.38).mul(kt(mt.mul(14).sub(g.mul(4.5))))),nt=Z(.04,.24,.82).mul(.45),Pt=Z(1,.42,.04).mul(1.15);return Lt(nt,Pt,H).mul(it).mul(c)})(),N.opacityNode=s(1);const $=(D,V)=>{const H=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1});return H.colorNode=Rt(()=>{const mt=s(.18).add(D.mul(1.45));return Z(V[0],V[1],V[2]).mul(mt).mul(c)})(),H.opacityNode=s(1),H},L=$(m,[1,.68,.22]),Q=$(u,[.46,.84,1]);return{N:x,stateData:C,stateTex:S,shellGeo:B,coreGeo:X,pipeGeo:tt,instGlassMat:Y,instCoreMat:rt,pipeMat:N,phi1Mat:L,phi2Mat:Q,pipeCount:et.length}},[c,g,m,u]),P=F.useMemo(()=>{const M=[];for(let j=0;j<8;j++)M.push([(j-3.5)*1.12,.34,-2.75]);const x=(j,J,W,Y)=>{M.push([j,J+.04,W-.32]),M.push([j-Y,J,W+.05]),M.push([j+Y,J,W+.05]),M.push([j,J-.04,W+.44])},U=[-3.36,-1.12,1.12,3.36];for(const j of U)x(j,.22,-1.25,.38);const R=[-2.24,2.24];for(const j of R)x(j,.12,.4,.54);x(0,.04,1.95,.72);const C=[[-4.65,.22,-1.25],[-4.65,.12,.4],[-4.65,.04,1.95]],S=[0,0,3.05],E=new Float32Array(160),B=new fs(E,40,1,gs,bs);B.minFilter=_e,B.magFilter=_e,B.generateMipmaps=!1,B.needsUpdate=!0;const I=[];for(let j=0;j<4;j++){const J=8+j*4;I.push({from:M[j*2],to:M[J+1],sigIdx:j*2}),I.push({from:M[j*2+1],to:M[J+2],sigIdx:j*2+1}),I.push({from:M[J+0],to:M[J+1],sigIdx:J+0}),I.push({from:M[J+1],to:M[J+3],sigIdx:J+1}),I.push({from:M[J+2],to:M[J+3],sigIdx:J+2})}I.push({from:C[0],to:M[8],sigIdx:36}),I.push({from:M[8],to:M[12],sigIdx:36}),I.push({from:M[12],to:M[16],sigIdx:36}),I.push({from:M[16],to:M[20],sigIdx:36});for(let j=0;j<2;j++){const J=8+j*2*4+3,W=8+(j*2+1)*4+3,Y=24+j*4;I.push({from:M[J],to:M[Y+1],sigIdx:J}),I.push({from:M[W],to:M[Y+2],sigIdx:W}),I.push({from:M[Y+0],to:M[Y+1],sigIdx:Y+0}),I.push({from:M[Y+1],to:M[Y+3],sigIdx:Y+1}),I.push({from:M[Y+2],to:M[Y+3],sigIdx:Y+2})}I.push({from:C[1],to:M[24],sigIdx:37}),I.push({from:M[24],to:M[28],sigIdx:37}),I.push({from:M[27],to:M[33],sigIdx:27}),I.push({from:M[31],to:M[34],sigIdx:31}),I.push({from:C[2],to:M[32],sigIdx:38}),I.push({from:M[32],to:M[33],sigIdx:32}),I.push({from:M[33],to:M[35],sigIdx:33}),I.push({from:M[34],to:M[35],sigIdx:34}),I.push({from:M[35],to:S,sigIdx:35});const z=j=>{const J=new qt({transparent:!0,depthWrite:!1,blending:Jt,toneMapped:!1,side:Ie}),W=s((j+.5)/40);return J.colorNode=Rt(()=>{const rt=re(B,Xt(W,s(.5))).x,et=Yt().y,st=s(.65).add(s(.35).mul(kt(et.mul(12).sub(g.mul(4.2))))),Mt=Z(.04,.28,.9).mul(.65),tt=Z(1,.44,.04).mul(1.42);return Lt(Mt,tt,rt).mul(st).mul(c)})(),J.opacityNode=s(1),J},X=Array.from({length:40},(j,J)=>z(J));return{nodePos:M,inputPos:C,outPos:S,edges:I,u3StateData:E,u3StateTex:B,slotMats:X}},[c,g]),G=F.useRef(Array(8).fill(null));F.useEffect(()=>()=>{v.dispose()},[v]),F.useEffect(()=>()=>{A.dispose(),T.shellGeo.dispose(),T.coreGeo.dispose(),T.pipeGeo.dispose(),T.instGlassMat.dispose(),T.instCoreMat.dispose(),T.pipeMat.dispose(),T.phi1Mat.dispose(),T.phi2Mat.dispose(),T.stateTex.dispose(),P.u3StateTex.dispose(),P.slotMats.forEach(M=>M.dispose())},[A,T,P]);const k=()=>{const M=b.current,x=Oe,U=T.stateData;for(let R=0;R<x.junctionCount;R++){const C=R<64&&R%8===6||R>=64&&R<128&&(R-64)%8===6||R>=128&&(R-128)%9===7;U[R*4+0]=M.outputs[R],U[R*4+1]=M.pressures[R],U[R*4+2]=C?1:0,U[R*4+3]=0}T.stateTex.needsUpdate=!0};return Ys((M,x)=>{const U=Math.min(x,.05),R=M.clock.elapsedTime,C=at.getState(),S=C.systemState==="compute"?1:0,E=S>d.current?10:22;d.current+=(S-d.current)*(1-Math.exp(-E*U));const B=d.current;if(c.value=B,g.value=C.timeSec,r.current&&(r.current.visible=B>.004,r.current.scale.setScalar(.93+.07*B)),B<=.004)return;const I=C.computeSubMode==="aq8r",z=C.computeSubMode==="fib",X=o.current.step(C.explode,U);if(e.current&&(e.current.visible=z),n.current&&(n.current.visible=!I&&!z),!(C.watchdogPaused||!C.canvasVisible||typeof document<"u"&&document.hidden)){if(I){if(i&&!i.isDeviceLost()){const j=Gt.isBurstActive();if((C.playing||j)&&!i.isDispatchInFlight()){const J=ps[C.tier];let W=j?J.aq8rBurstCyclesPerFrame:J.aq8rCyclesPerFrame;const Y=i.getLastDispatchMs();Y>8&&(W=Math.max(1,Math.floor(W*(8/Y))));const rt=Math.max(1,Math.floor(J.aq8rMaxJunctionEvalsPerFrame/i.net.totalJunctions));W=Math.min(W,rt),i.stepInteractive(W)}v.updateFromGpu(B,X,R,i.getTelemetry())}else Gt.ensureStarted(),Gt.setPaused(!C.playing&&!Gt.isBurstActive()),v.update(B,X,R,Gt.getTelemetry());return}else i&&!i.isDeviceLost()?v.updateFromGpu(0,X,R,i.getTelemetry()):(Gt.setPaused(!0),v.update(0,X,R,Gt.getTelemetry()));if(z)if(C.computeResetToken!==p.current&&(p.current=C.computeResetToken,b.current=tn(0,1),y.current=0,h.current=0,m.value=0,u.value=0,k()),C.computeStepToken!==l.current){const j=C.computeStepToken-l.current;l.current=C.computeStepToken;const J=Math.min(Math.max(1,j),256);for(let W=0;W<J;W++)Ke(Oe,b.current,1,0,24),Ke(Oe,b.current,0,0,6),Ke(Oe,b.current,0,1,24),Ke(Oe,b.current,0,0,24);m.value=0,u.value=1,k()}else if(C.playing){y.current+=U;const j=.3;if(y.current>=j){y.current-=j;const J=h.current;J===0?(Ke(Oe,b.current,1,0,24),m.value=1,u.value=0):J===1?(Ke(Oe,b.current,0,0,6),m.value=0,u.value=0):J===2?(Ke(Oe,b.current,0,1,24),m.value=0,u.value=1):(Ke(Oe,b.current,0,0,24),m.value=0,u.value=0),h.current=(J+1)%4,k()}}else k();else{let j=C.u3ProgramBits,J=C.u3Inputs[0],W=C.u3Inputs[1],Y=C.u3Inputs[2];if(!C.u3Manual){const st=Math.floor(C.timeSec/30*No.length)%No.length;j=No[st].truthTable;const Mt=Math.floor(C.timeSec%5/5*8)%8;J=Mt&1,W=Mt>>1&1,Y=Mt>>2&1}const rt=wa(j,J,W,Y),et=P.u3StateData;for(let st=0;st<36;st++)et[st*4+0]=rt.junctions[st].out,et[st*4+1]=rt.junctions[st].pressure;et[144]=J,et[148]=W,et[152]=Y,et[156]=rt.output,P.u3StateTex.needsUpdate=!0;for(let st=0;st<8;st++){const Mt=G.current[st];if(Mt){const tt=j[st]===1?.14:-.14;Mt.position.y+=(tt-Mt.position.y)*(1-Math.exp(-10*U))}}}}}),O.jsxs("group",{ref:r,position:[0,0,0],visible:!1,children:[O.jsx("primitive",{object:v.group}),O.jsxs("group",{ref:e,children:[O.jsx("instancedMesh",{args:[T.shellGeo,T.instGlassMat,T.N],frustumCulled:!1,renderOrder:4}),O.jsx("instancedMesh",{args:[T.coreGeo,T.instCoreMat,T.N],frustumCulled:!1,renderOrder:2}),O.jsx("instancedMesh",{args:[T.pipeGeo,T.pipeMat,T.pipeCount],frustumCulled:!1,renderOrder:2}),O.jsx("mesh",{position:[0,.04,-2.84],rotation:[0,0,Math.PI/2],material:T.phi1Mat,renderOrder:3,children:O.jsx("cylinderGeometry",{args:[.014,.014,7.9,10,1]})}),O.jsx("mesh",{position:[0,.04,-1.18],rotation:[0,0,Math.PI/2],material:T.phi1Mat,renderOrder:3,children:O.jsx("cylinderGeometry",{args:[.014,.014,7.9,10,1]})}),O.jsx("mesh",{position:[0,.04,-2.44],rotation:[0,0,Math.PI/2],material:T.phi2Mat,renderOrder:3,children:O.jsx("cylinderGeometry",{args:[.014,.014,7.9,10,1]})}),O.jsx("mesh",{position:[0,.04,-.8],rotation:[0,0,Math.PI/2],material:T.phi2Mat,renderOrder:3,children:O.jsx("cylinderGeometry",{args:[.014,.014,7.9,10,1]})})]}),O.jsxs("group",{ref:n,visible:!1,children:[P.edges.map((M,x)=>{const U=new lt(...M.from),R=new lt(...M.to),C=U.clone().add(R).multiplyScalar(.5),S=R.clone().sub(U),E=S.length(),B=new Hr().setFromUnitVectors(new lt(0,1,0),S.clone().normalize());return O.jsxs("group",{position:C,quaternion:B,children:[O.jsx("mesh",{material:A,renderOrder:4,children:O.jsx("cylinderGeometry",{args:[.044,.044,E,10,1,!0]})}),O.jsx("mesh",{material:P.slotMats[M.sigIdx],renderOrder:2,children:O.jsx("cylinderGeometry",{args:[.022,.022,E,8,8,!0]})})]},x)}),P.nodePos.map((M,x)=>{const U=x<8,R=U?.25:.16,C=U?.54:.34,S=P.slotMats[x];return O.jsxs("group",{position:M,onClick:E=>{U&&(E.stopPropagation(),w(x))},children:[O.jsx("mesh",{material:A,renderOrder:4,children:O.jsx("cylinderGeometry",{args:[R,R,C,22,1,!0]})}),O.jsx("mesh",{position:[0,C*.5,0],material:A,renderOrder:4,children:O.jsx("sphereGeometry",{args:[R,20,10,0,Math.PI*2,0,Math.PI/2]})}),O.jsx("mesh",{position:[0,-C*.5,0],material:A,renderOrder:4,children:O.jsx("sphereGeometry",{args:[R,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2]})}),O.jsx("mesh",{material:S,renderOrder:2,children:O.jsx("cylinderGeometry",{args:[R*.62,R*.62,C*.72,16,4]})}),U&&O.jsx("mesh",{ref:E=>{G.current[x]=E},rotation:[Math.PI/2,0,0],material:S,renderOrder:3,children:O.jsx("torusGeometry",{args:[R*1.32,.017,10,40]})})]},x)}),P.inputPos.map((M,x)=>O.jsxs("group",{position:M,onClick:U=>{U.stopPropagation(),f(x)},children:[O.jsx("mesh",{material:A,renderOrder:4,children:O.jsx("sphereGeometry",{args:[.22,22,16]})}),O.jsx("mesh",{material:P.slotMats[36+x],renderOrder:2,children:O.jsx("sphereGeometry",{args:[.125,16,12]})})]},`in-${x}`)),O.jsxs("group",{position:P.outPos,children:[O.jsx("mesh",{material:A,renderOrder:4,children:O.jsx("sphereGeometry",{args:[.26,24,18]})}),O.jsx("mesh",{material:P.slotMats[39],renderOrder:2,children:O.jsx("sphereGeometry",{args:[.15,18,14]})})]})]})]})}class Ki{spec;topoAttr;stateAAttr;stateBAttr;stateAData;uPhi1=ft(0);uPhi2=ft(0);computeAtoB;computeBtoA;constructor(t=Oe){this.spec=t;const a=t.totalSignals,r=new Float32Array(a*4);for(let e=0;e<t.junctionCount;e++){const n=t.junctions[e];r[e*4+0]=n.inA,r[e*4+1]=n.inB,r[e*4+2]=n.theta,r[e*4+3]=1}this.topoAttr=new Se(r,4),this.stateAData=new Float32Array(a*4),this.stateAAttr=new Se(this.stateAData,4),this.stateBAttr=new Se(new Float32Array(a*4),4),this.computeAtoB=this.buildStepKernel(this.stateAAttr,this.stateBAttr),this.computeBtoA=this.buildStepKernel(this.stateBAttr,this.stateAAttr)}buildStepKernel(t,a){const r=this.spec.totalSignals,e=ve(this.topoAttr,"vec4",r),n=ve(t,"vec4",r),o=ve(a,"vec4",r),d=this.spec.idxConst0,c=this.spec.idxConst1,g=this.spec.idxPhi1,m=this.spec.idxPhi2;return Rt(()=>{const b=Cs,l=e.element(b),p=l.w.greaterThan(.5);ue(p,()=>{const y=Ut(l.x),h=Ut(l.y),w=l.z,f=n.element(y).x,A=n.element(h).x,v=f.add(A).div(s(3)),T=be(v.lessThan(w),s(1),s(0));o.element(b).assign(We(T,v,f,A))}).Else(()=>{const y=be(b.equal(Ut(d)),s(0),s(0)),h=be(b.equal(Ut(c)),s(1),y),w=be(b.equal(Ut(g)),this.uPhi1,h),f=be(b.equal(Ut(m)),this.uPhi2,w);o.element(b).assign(We(f,s(0),s(0),s(0)))})})().compute(r)}async runParityAudit(t,a=24){const r=this.spec,e=tn(0,1,r);this.stateAData.fill(0);for(let h=0;h<r.totalSignals;h++)this.stateAData[h*4+0]=e.outputs[h],this.stateAData[h*4+1]=h<r.junctionCount?e.pressures[h]:0;this.stateAAttr.needsUpdate=!0;for(let h=0;h<a;h++)Aa(e,r,24);const n=va(e,r);if(!!!t.backend?.isWebGPUBackend)return{backend:"cpu-fallback",junctionCount:r.junctionCount,stepsVerified:a,expectedA:n.a,expectedB:n.b,gpuA:n.a,gpuB:n.b,gpuSum:n.sum,junctionBitMismatches:0,maxPressureError:0,passed:!0};const d=async(h,w,f)=>{this.uPhi1.value=h,this.uPhi2.value=w;for(let A=0;A<f;A++)await t.computeAsync(this.computeAtoB),await t.computeAsync(this.computeBtoA)};for(let h=0;h<a;h++)await d(1,0,12),await d(0,0,3),await d(0,1,12),await d(0,0,12);const c=await t.getArrayBufferAsync(this.stateAAttr),g=new Float32Array(c);let m=0,u=0,b=0;for(let h=0;h<8;h++)g[r.regAQ[h]*4]>.5&&(m|=1<<h),g[r.regBQ[h]*4]>.5&&(u|=1<<h),g[r.adderSum[h]*4]>.5&&(b|=1<<h);let l=0,p=0;for(let h=0;h<r.junctionCount;h++){const w=g[h*4+0]>.5?1:0,f=g[h*4+1];w!==e.outputs[h]&&l++;const A=Math.abs(f-e.pressures[h]);A>p&&(p=A)}const y=m===n.a&&u===n.b&&b===n.sum&&l===0&&p<5e-6;return{backend:"webgpu",junctionCount:r.junctionCount,stepsVerified:a,expectedA:n.a,expectedB:n.b,gpuA:m,gpuB:u,gpuSum:b,junctionBitMismatches:l,maxPressureError:p,passed:y}}}function Yi(i,t,a,r){const e=ps[r],n=ft(0),o=ft(10.6),d=ft(.18);if(!e.bloom&&!e.grainVignette&&!e.dof)return{postProcessing:null,uTime:n,uFocusDistance:o,uBokehScale:d,render:()=>i.render(t,a),dispose:()=>{}};const c=new Jr(i),g=Qr(t,a),m=g.getTextureNode("output");let u=ss(wt(m,We(0,0,0,0)),We(6,6,6,1));if(e.dof){const p=g.getViewZNode();u=Xr(u,p,o,s(.0095),d)}let b=u;if(e.bloom){const p=Kr(u,r==="high"?.14:.095,.18,.92),y=We(p.r,p.g.mul(.92),p.b.mul(.84),p.a);b=u.add(y)}const l=Yr(b);if(e.grainVignette){const p=Rt(()=>{const y=l,h=ta,w=Zr(h.sub(Xt(.5,.5))),f=s(1).sub(Kt(s(.42),s(.94),w).mul(.2)),A=zt(h.mul(Xt(1298.98,782.23)).add(Yo(n.mul(17.3)).mul(47.1)),Xt(12.9898,78.233)),v=Yo(kt(A).mul(43758.5453)).sub(.5).mul(.011),T=Et(Lt(y.rgb,y.rgb.mul(f),s(1)).add(Z(v,v,v)),Z(0),Z(1));return We(T,y.a)})();c.outputNode=p}else c.outputNode=l;return{postProcessing:c,uTime:n,uFocusDistance:o,uBokehScale:d,render:()=>c.render(),dispose:()=>c.dispose()}}function Qn(i,t,a=16/10,r="vessel",e){const n=Os(t),o=Math.cos(n),d=Math.sin(n),c=new lt(Vt*o,0,-Vt*d),g=new lt(o,0,-d).normalize(),m=new lt(d,0,o).normalize(),u=new lt(0,1,0),b=a<.78?Math.max(1.55,1.08/Math.max(.38,a)):a<1.15?1.18:1,l=pn(a<.78?50:58);if(r==="junction")return{position:new lt(.45*b,3.35*b,10.8*b),target:new lt(.15,.48,0),fov:l};if(r==="program")return{position:new lt(0,13.6*b,16.2*b),target:new lt(-.14,-.38,.22),fov:l};if(r==="compute"){const T=e?.computeSubMode??"aq8r",P=e?.explode??0,G=e?.freeRect??(e?.viewportWidth&&e?.viewportHeight?Vs(e.viewportWidth,e.viewportHeight,T):Pr(Math.max(320,Math.round(a*900)),900,T));return qi(G,T,P,l)}if(r==="ring"||i==="ring"){const T=Vt/14.5*1.18*b,P=[57.32*T,-23.16*T,16.56*T],G=[-.45*T,.25*T,2.75*T],[k,M,x]=Ao(P),[U,R,C]=Ao(G);return{position:new lt(k,M,x),target:new lt(U,R,C),fov:l}}if(i==="pole"){const T=(r==="particles"?12.8:10.6)*b;return{position:c.clone().addScaledVector(u,T).addScaledVector(g,.02),target:c.clone(),fov:l}}if(i==="oblique"){const T=Ae.degToRad(r==="field"?28:35),P=Ae.degToRad(r==="field"?-20:-24),G=(r==="field"?10.8:9.8)*b,k=G*Math.cos(T);return{position:c.clone().addScaledVector(g,k*Math.cos(P)).addScaledVector(m,-k*Math.sin(P)).addScaledVector(u,G*Math.sin(T)),target:c.clone().add(new lt(0,-.06,0)),fov:l}}const p=r==="particles",y=(p?11.4:10.6)*b,h=Ae.degToRad(-14),w=Ae.degToRad(p?11:9),f=y*Math.cos(w),A=c.clone().addScaledVector(g,f*Math.cos(h)).addScaledVector(m,-f*Math.sin(h)).addScaledVector(u,y*Math.sin(w)),v=c.clone().addScaledVector(m,.1).addScaledVector(u,p?-.24:-.04);return{position:A,target:v,fov:l}}function Zi(i){const t=Math.max(0,Math.min(1,i));return t*t*t*t*(35-84*t+70*t*t-20*t*t*t)}const Xo=new lt,lo=new lt,uo=new lt,Ss=new ea;function Xn(){return typeof window<"u"&&!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches}function tc({onFocusDistance:i,snapRef:t,snapPoseRef:a}){const r=F.useRef(null),{camera:e,size:n}=Yn(),o=at(R=>R.systemState),d=at(R=>R.computeSubMode),c=at(R=>R.view),g=at(R=>R.focusedVessel),m=at(R=>R.cinemaLoop),u=at(R=>R.introPhase),b=at(R=>R.cameraTransitionId),[l,p]=F.useState(0),y=F.useRef(null),h=F.useRef(""),w=F.useRef(!1),f=F.useRef({active:!1,elapsed:0,duration:1.55,isIntroGlide:!1,startPos:new lt,ctrlPos:new lt,endPos:new lt,startTgt:new lt,endTgt:new lt,startFov:20,endFov:20}),A=F.useRef(new lt),v=F.useRef(new lt),T=F.useRef(!1),P=F.useRef(0),G=F.useRef(!1),k=F.useRef(!1),M=()=>{P.current=0,T.current=!1};F.useEffect(()=>{if(u!=="hold")return;if(Xn()){at.getState().finishIntro();return}const R=window.setTimeout(()=>{at.getState().beginIntroGlide()},250);return()=>window.clearTimeout(R)},[u]),F.useEffect(()=>{const R=C=>{if(C.type==="keydown"){const B=C;if(B.metaKey||B.ctrlKey||B.altKey||B.key==="Shift")return}if(C.target?.closest?.(".aq-bar, .aq-inspector, .aq-term, .bar")){M();return}const E=at.getState();(E.introPhase==="hold"||E.introPhase==="glide")&&(f.current.active=!1,f.current.isIntroGlide=!1,E.finishIntro()),M()};return window.addEventListener("pointerdown",R,{capture:!0,passive:!0}),window.addEventListener("touchstart",R,{capture:!0,passive:!0}),window.addEventListener("wheel",R,{capture:!0,passive:!0}),window.addEventListener("keydown",R,{capture:!0}),()=>{window.removeEventListener("pointerdown",R,!0),window.removeEventListener("touchstart",R,!0),window.removeEventListener("wheel",R,!0),window.removeEventListener("keydown",R,!0)}},[]),F.useEffect(()=>{if(o!=="compute"){y.current=null,w.current=!1;return}const R=()=>{if(w.current)return;const z=Vs(n.width,n.height,d),X=y.current;(!X||Math.abs(X.left-z.left)>1.5||Math.abs(X.top-z.top)>1.5||Math.abs(X.right-z.right)>1.5||Math.abs(X.bottom-z.bottom)>1.5)&&(y.current=z,p(j=>j+1))};let C=null;const S=new Set,E=()=>{if(!C)return;const z=[".bar",".aq-term",".aq-compute-legend",".aq-bar"];for(const X of z){const j=document.querySelector(X);j&&!S.has(j)&&(S.add(j),C.observe(j))}};typeof ResizeObserver<"u"&&(C=new ResizeObserver(R),E());const B=window.requestAnimationFrame(()=>{E(),R()}),I=window.requestAnimationFrame(()=>{window.requestAnimationFrame(()=>{E(),R()})});return window.addEventListener("resize",R),window.addEventListener("orientationchange",R),()=>{window.cancelAnimationFrame(B),window.cancelAnimationFrame(I),C?.disconnect(),window.removeEventListener("resize",R),window.removeEventListener("orientationchange",R)}},[o,d,n.width,n.height]),F.useEffect(()=>{if(t)return t.current=(R,C)=>{const S=at.getState(),E=C??S.systemState,B=n.width/Math.max(1,n.height),I=E==="compute"?Vs(n.width,n.height,S.computeSubMode):void 0;I&&(y.current=I);const z=Qn(R,S.focusedVessel,B,E,{viewportWidth:n.width,viewportHeight:n.height,computeSubMode:S.computeSubMode,explode:S.explode,freeRect:I});f.current.active=!1,f.current.isIntroGlide=!1,S.introPhase!=="done"&&S.finishIntro(),M(),e.position.copy(z.position),e instanceof Ps&&(e.fov=z.fov,e.updateProjectionMatrix()),r.current?(r.current.target.copy(z.target),r.current.update()):e.lookAt(z.target)},()=>{t.current=null}},[t,e,n.width,n.height]),F.useEffect(()=>{if(a)return a.current=(R,C)=>{const S=at.getState();f.current.active=!1,f.current.isIntroGlide=!1,S.introPhase!=="done"&&S.finishIntro(),M(),e.position.set(R[0],R[1],R[2]),r.current?(r.current.target.set(C[0],C[1],C[2]),r.current.update()):e.lookAt(C[0],C[1],C[2])},()=>{a.current=null}},[a,e]),F.useEffect(()=>{if(m){f.current.active=!1,f.current.isIntroGlide=!1,M();return}const R=`${o}|${c}|${g}|${d}|${b}`,C=h.current!==R;if(h.current=R,C)w.current=!1;else if(o==="compute"&&w.current)return;const S=n.width/Math.max(1,n.height),E=at.getState(),B=o==="compute"?Vs(n.width,n.height,d):void 0;B&&(y.current=B);const I=Qn(c,g,S,o,{viewportWidth:n.width,viewportHeight:n.height,computeSubMode:d,explode:E.explode,freeRect:B});if(!k.current){k.current=!0,e.position.copy(I.position),e instanceof Ps&&(e.fov=I.fov,e.updateProjectionMatrix()),r.current?(r.current.target.copy(I.target),r.current.update()):e.lookAt(I.target),M();return}if(c==="free"&&(o==="vessel"||o==="field"||o==="particles")){f.current.active=!1,f.current.isIntroGlide=!1;return}if(!C&&o==="compute"&&f.current.active){f.current.endPos.copy(I.position),f.current.endTgt.copy(I.target),f.current.endFov=I.fov;return}const z=e.position.clone(),X=r.current?r.current.target.clone():I.target.clone(),j=z.clone().add(I.position).multiplyScalar(.5),J=X.clone().add(I.target).multiplyScalar(.5),W=z.distanceTo(X),Y=I.position.distanceTo(I.target),rt=.5*(W+Y)*(C?1.09:1),et=j.clone().sub(J);et.lengthSq()>1e-4&&(et.normalize(),j.copy(J).addScaledVector(et,rt)),j.y=Math.max(j.y,.35);const st=E.introPhase==="glide",Mt=z.distanceTo(I.position),tt=st?3.2:!C&&o==="compute"?.35:Ae.clamp(1.25+Mt*.022,1.3,2.05);M(),f.current={active:!0,elapsed:0,duration:tt,isIntroGlide:st,startPos:z,ctrlPos:j,endPos:I.position.clone(),startTgt:X,endTgt:I.target.clone(),startFov:e instanceof Ps?e.fov:I.fov,endFov:I.fov}},[o,d,c,g,m,b,l,e,n.width,n.height]),Ys((R,C)=>{const S=at.getState();if(S.watchdogPaused||S.deviceLost||!S.canvasVisible||typeof document<"u"&&document.hidden)return;const E=Math.min(C,.05),B=r.current;if(m){const I=at.getState().timeSec,z=Sa(I),[X,j,J]=Ao(z.pos),[W,Y,rt]=Ao(z.target),et=1-Math.exp(-5*E);if(e.position.lerp(Xo.set(X,j,J),et),e instanceof Ps){const st=pn(z.lensMm);e.fov=Ae.lerp(e.fov,st,et),e.updateProjectionMatrix()}B?(B.target.lerp(lo.set(W,Y,rt),et),B.update()):e.lookAt(W,Y,rt),i?.(z.focusDist);return}if(f.current.active){f.current.elapsed+=E;const I=Math.min(1,f.current.elapsed/f.current.duration),z=Zi(I),X=1-z;if(Xo.copy(f.current.startPos).multiplyScalar(X*X).addScaledVector(f.current.ctrlPos,2*X*z).addScaledVector(f.current.endPos,z*z),e.position.copy(Xo),lo.lerpVectors(f.current.startTgt,f.current.endTgt,z),B?(B.target.copy(lo),B.update()):e.lookAt(lo),e instanceof Ps){const j=Ae.lerp(f.current.startFov,f.current.endFov,z);Math.abs(e.fov-j)>1e-4&&(e.fov=j,e.updateProjectionMatrix())}if(I>=1){const j=f.current.isIntroGlide;f.current.active=!1,f.current.isIntroGlide=!1,M(),j&&at.getState().finishIntro()}}else{const I=at.getState();if(I.introPhase==="done"&&I.playing&&!G.current&&(I.systemState==="vessel"||I.systemState==="field"||I.systemState==="ring"||I.systemState==="particles")&&!Xn()&&!(typeof document<"u"&&document.hidden)&&B&&(P.current+=E,P.current>=5)){T.current||(A.current.copy(e.position),v.current.copy(B.target),T.current=!0);const X=P.current-5,j=Math.min(1,X/2),J=j*j*(3-2*j);uo.copy(A.current).sub(v.current),Ss.setFromVector3(uo),Ss.theta+=Math.sin(X*Math.PI*2/19)*Ae.degToRad(.18)*J,Ss.phi=Ae.clamp(Ss.phi+Math.sin(X*Math.PI*2/27)*Ae.degToRad(.1)*J,.004,Math.PI*.51),Ss.radius*=1+Math.sin(X*Math.PI*2/31)*.0012*J,uo.setFromSpherical(Ss),e.position.copy(v.current).add(uo),B.target.copy(v.current),B.update()}}e.position.y<-1.02&&(e.position.y=-1.02),B&&i?.(e.position.distanceTo(B.target))});const x=()=>{G.current=!0,f.current.active=!1,f.current.isIntroGlide=!1,M();const R=at.getState();R.systemState==="compute"&&(w.current=!0),(R.introPhase==="hold"||R.introPhase==="glide")&&R.finishIntro(),R.cinemaLoop&&R.setCinemaLoop(!1)},U=()=>{G.current=!1,M()};return O.jsx(Cr,{ref:r,makeDefault:!0,enableDamping:!0,dampingFactor:.045,rotateSpeed:.58,zoomSpeed:.68,panSpeed:.55,minDistance:o==="compute"?.35:3.2,maxDistance:o==="compute"?120:68,minPolarAngle:.002,maxPolarAngle:o==="compute"?Math.PI*.62:Math.PI*.515,onStart:x,onEnd:U})}const Kn=Array.from({length:ht},(i,t)=>t),zs=new he;function ec(){const{gl:i,scene:t,camera:a,setDpr:r}=Yn(),e=i,n=at(N=>N.tier),o=at(N=>N.dprScale),d=at(N=>N.systemState==="compute"),c=at(N=>N.systemState==="particles"),g=at(N=>N.particlesProgramActive),m=at(N=>N.systemState==="junction"),u=at(N=>N.systemState==="program"),b=at(N=>N.deviceLost),l=at(N=>N.watchdogResumeToken),p=at(N=>N.focusVessel),y=d||c&&g;F.useEffect(()=>{const N=typeof window<"u"&&window.devicePixelRatio||1,$=Math.min(N,ps[n].dprMax);r(Math.max(.75,Math.round($*o*100)/100))},[n,o,r]);const h=F.useMemo(()=>hn(2048),[]),w=F.useMemo(()=>Pa(),[]),f=F.useMemo(()=>ft(.05),[]),A=F.useMemo(()=>ft(1),[]);F.useEffect(()=>{const N=Ta(e);return t.environment=N,()=>{t.environment===N&&(t.environment=null),N.dispose()}},[e,t]);const v=F.useMemo(()=>{const N=n==="high"?96:n==="medium"?64:44,$=n==="high"?48:n==="medium"?32:24,L=Gn("upper",N,$,!1),Q=Gn("lower",N,$,!1),D=kn(.002,224,14),V=kn(.0068,160,12),H=Wo.map(mt=>Ha(h.shells[mt].a,n==="low"?36:56,n==="low"?64:96));return{upperGlass:L,lowerGlass:Q,coreRing:D,haloRing:V,streamTori:H}},[h,n]);F.useEffect(()=>()=>{v.upperGlass.dispose(),v.lowerGlass.dispose(),v.coreRing.dispose(),v.haloRing.dispose(),v.streamTori.forEach(N=>N.dispose())},[v]);const T=F.useMemo(()=>{const N=Ba(n,!0,w),$=n==="high"?Ia(!0,w):null,L=Ca(!0,w,A),Q=La(!0,w,A),D=Wo.map((H,mt)=>Oa(mt,f,w)),V=Da(n);return{glass:N,coat:$,core:L,halo:Q,streamTori:D,floor:V}},[n,w,f,A]);F.useEffect(()=>()=>{T.glass.dispose(),T.coat?.dispose(),T.core.dispose(),T.halo.dispose(),T.streamTori.forEach(N=>N.dispose()),T.floor.dispose()},[T]);const P=F.useMemo(()=>new Xa(n,w),[n,w]),G=F.useMemo(()=>new vi(w),[w]),k=F.useMemo(()=>new Si(w),[w]),M=F.useMemo(()=>new Ki,[]),[x,U]=F.useState(null),[R,C]=F.useState(null),S=F.useRef(null);F.useEffect(()=>{const N=!!e.backend?.isWebGPUBackend;Gt.setPreferGpuKernel(N)},[e]),F.useEffect(()=>{if(!y||b){U(null),Gt.attachGpuKernel(null),Gt.stopWorker();return}const N=Bs.create(e);return N?N.setDeviceLostListener(()=>{const $=at.getState();rt.current.handleDeviceLost($.tier,L=>$.setTier(L,!1),L=>$.setDprScale(L),L=>$.pauseByWatchdog(L))}):Gt.setPreferGpuKernel(!1),Gt.attachGpuKernel(N),U(N),()=>{U(null),Gt.attachGpuKernel(null),Gt.stopWorker(),N?.dispose()}},[e,y,b]),F.useEffect(()=>{if(!c||b){S.current=null,C(null);return}const N=new $n(e,n,w);return S.current=N,C(N),()=>{S.current===N&&(S.current=null),C(null),N.dispose()}},[e,n,w,c,b]),F.useEffect(()=>{l>0&&rt.current.resetAfterResume()},[l]),F.useEffect(()=>()=>{P.dispose()},[P]),F.useEffect(()=>()=>{G.dispose()},[G]),F.useEffect(()=>()=>{k.dispose()},[k]);const E=F.useRef(null);F.useEffect(()=>{const N=Yi(e,t,a,n);return E.current=N,()=>{N.dispose(),E.current=null}},[e,t,a,n]);const B=F.useRef(null),I=F.useRef(null),z=F.useRef(null),X=F.useRef([]),j=F.useRef([]),J=F.useRef([]),W=F.useRef(Kn.map(()=>[null,null,null])),Y=F.useRef(new sr),rt=F.useRef(new Va(void 0,at.getState().dprScale)),et=F.useRef(new Float32Array(ht*4)),st=F.useRef(new Float32Array(ht*3)),Mt=F.useRef(new Float32Array(ht)),tt=F.useRef({timeSec:17.5,slabWeight:0,viewDirLocalXY:[1,0],cameraLocalPos:[25.8,0,0],vesselDeltas:et.current,explode:0,poleMode:0,focusVesselLocal:[Vt,0,0],focusAttenWeight:0}),St=F.useRef(null),At=F.useRef(null),K=F.useRef(11.4),ot=F.useRef(0);return F.useEffect(()=>{const N=window.__aquariusDebug;N&&(N.snapView=($,L)=>{const Q=L?.systemState??($==="ring"?"ring":"vessel"),D={systemState:Q,mode:Q==="cad"?"cad":"aquarius",view:$,cinemaLoop:!1,introPhase:"done",playing:!1};L?.explode!==void 0&&(D.explode=L.explode,Y.current.snap(L.explode)),L?.sectionEnabled!==void 0&&(D.sectionEnabled=L.sectionEnabled),L?.timeSec!==void 0&&(D.timeSec=L.timeSec),ot.current=Q==="field"?1:0,at.setState(D),St.current?.($,Q)},N.snapState=($,L)=>{const Q=L?.view??($==="ring"?"ring":$==="field"?"oblique":"equator"),D={systemState:$,mode:$==="cad"?"cad":"aquarius",view:Q,cinemaLoop:!1,introPhase:"done",playing:!1};L?.explode!==void 0&&(D.explode=L.explode,Y.current.snap(L.explode)),L?.sectionEnabled!==void 0&&(D.sectionEnabled=L.sectionEnabled),L?.timeSec!==void 0&&(D.timeSec=L.timeSec),ot.current=$==="field"?1:0,at.setState(D),$!=="cad"&&St.current?.(Q,$)},N.snapCamera=($,L)=>{At.current?.($,L)},N.getAq8rEngineInfo=()=>({mode:y?x&&!x.isDeviceLost()?"webgpu-kernel":"webgl2-worker":"inactive",kernelActive:!!(y&&x&&!x.isDeviceLost()),junctionsOnGpu:x&&!x.isDeviceLost()?x.net.totalJunctions:0,zeroCpuRenderCopy:!!(x&&!x.isDeviceLost()),renderedJunctions:z.current?.totalJunctions??0,particleCount:z.current?.totalParticles??0}),N.getParticlesChannelInfo=()=>{const $=S.current,L=at.getState();return{active:!!($&&L.systemState==="particles"),source:L.particlesProgramActive?"program":"bench",totalParticles:$?.totalParticles??0,byteSlots:$?.byteSlots??0,particlesPerByte:$?.particlesPerByte??0,parity:$?$.getLiveParity():null}},N.getComputeFramingMetrics=()=>{if(!(a instanceof Ps))return null;const $=at.getState(),L=typeof window<"u"?window.innerWidth:1280,Q=typeof window<"u"?window.innerHeight:768,D=Vs(L,Q,$.computeSubMode),V=vr($.computeSubMode,$.explode);return $i(a,V,D)},N.benchmarkGpuCycles=async($=256)=>{const L=x?null:Bs.create(e),Q=x??L;if(!Q)return{backend:"webgl2-worker",skipped:!0};try{return await Q.benchmarkThroughput($)}finally{L?.dispose()}},N.runGpuDifferentialGate=async($=1e3,L=24)=>{const Q=x?null:Bs.create(e),D=x??Q;if(!D)return{backend:"webgl2-worker",skipped:!0};try{return await D.runDifferentialGate($,L)}finally{Q?.dispose()}},N.verifyComputeParticleParity=async()=>{const $=z.current;if(!x||!$)return{backend:"webgl2-worker",skipped:!0,passed:!0};const L=at.getState().playing;at.setState({playing:!1}),Gt.clearBurst();try{const Q=performance.now()+2e3;for(;x.isDispatchInFlight()&&performance.now()<Q;)await new Promise(xt=>setTimeout(xt,4));x.reset(Fe);const D=new wo(Fe);let V="";D.bus.onTxByte=xt=>{V+=String.fromCharCode(xt)};let H="";const mt=Mo(`ldi r0, 'O'
st r0, [0xF0]
ldi r0, 'K'
st r0, [0xF0]
ldi r0, 10
st r0, [0xF0]
ret`,2048),it=Array.from(mt.words,xt=>xt.toString(16).toUpperCase().padStart(4,"0")).join(" "),nt=[{label:"boot",cmd:null,steps:[600]},{label:"poke",cmd:`poke 0x10 42
`,steps:[600,1400]},{label:"peek",cmd:`peek 0x10
`,steps:[600,1400]},{label:"fib10",cmd:`fib 10
`,steps:[400,1e3,1800]},{label:"run",cmd:`run ${it}
`,steps:[800,2200]}],Pt=[];let Ot=0,Ct=0,_=0,q=0,ut=0,pt=0,vt=0;for(const xt of nt){if(xt.cmd){x.enqueueRxText(xt.cmd);for(let bt=0;bt<xt.cmd.length;bt++)D.bus.rxQueue.push(xt.cmd.charCodeAt(bt)&255)}for(const bt of xt.steps){for(let Ft=0;Ft<bt;Ft++)D.stepCycle();const gt=await x.stepExactAndReadback(bt);H+=gt.txChunk;const ct=await $.runParticleParityAudit(e,gt),Bt=D.snapshot(),dt=gt.telemetry.cycles===Bt.cycles&&gt.telemetry.pc===Bt.pc&&gt.telemetry.regs[0]===Bt.regs[0]&&gt.telemetry.regs[1]===Bt.regs[1]&&gt.telemetry.regs[2]===Bt.regs[2]&&gt.telemetry.regs[3]===Bt.regs[3]&&H===V;dt||vt++,Ot+=ct.mismatches,Ct+=ct.colorMismatches,_=Math.max(_,ct.maxPressureError),q=Math.max(q,ct.maxSpeedError),ut=Math.max(ut,ct.maxDensityError),pt=Math.max(pt,ct.maxColorRgbError),Pt.push({stage:xt.label,cycle:ct.cycle,pc:gt.telemetry.pc,romFetchAddr:ct.romFetchAddr,ramAccessAddr:ct.ramAccessAddr,sampledJunctions:ct.sampledJunctions,mismatches:ct.mismatches,colorMismatches:ct.colorMismatches,cpuMatch:dt})}}return{backend:"webgpu",sampledCycles:Pt.length,renderedJunctionsPerCycle:$.totalJunctions,totalMismatches:Ot,totalColorMismatches:Ct,cpuDisagreements:vt,maxPressureError:_,maxSpeedError:q,maxDensityError:ut,maxColorRgbError:pt,transcriptMatch:H===V,fibPresent:H.includes("0 1 1 2 3 5 8 13 21 34"),peekPresent:H.includes("0x2A (42)"),runPresent:H.includes("OK"),samples:Pt,passed:Ot===0&&Ct===0&&vt===0&&H===V&&H.includes("0 1 1 2 3 5 8 13 21 34")&&H.includes("0x2A (42)")&&H.includes("OK")}}finally{Gt.reset(),at.setState({playing:L})}},N.verifyParticlesChannelParity=async()=>{const $=at.getState().playing;at.setState({playing:!1}),Gt.clearBurst();const L=S.current?null:new $n(e,at.getState().tier,w),Q=S.current??L,D=x?null:Bs.create(e),V=x??D;try{if(V){const Nt=performance.now()+2e3;for(;V.isDispatchInFlight()&&performance.now()<Nt;)await new Promise(Tt=>setTimeout(Tt,4))}const H=await Q.runFullParityAudit(ar(),17.5,"bench"),mt=new wo(Fe);let it="";mt.bus.onTxByte=Nt=>{it+=String.fromCharCode(Nt)};let nt="";V&&V.reset(Fe);const Pt=Mo(`ldi r0, 'O'
st r0, [0xF0]
ldi r0, 'K'
st r0, [0xF0]
ldi r0, 10
st r0, [0xF0]
ret`,2048),Ot=Array.from(Pt.words,Nt=>Nt.toString(16).toUpperCase().padStart(4,"0")).join(" "),Ct=[{label:"boot",cmd:null,steps:[600]},{label:"poke",cmd:`poke 0x10 42
`,steps:[600,1400]},{label:"peek",cmd:`peek 0x10
`,steps:[600,1400]},{label:"fib10",cmd:`fib 10
`,steps:[400,1e3,1800]},{label:"run",cmd:`run ${Ot}
`,steps:[800,2200]}],_=[];let q=H.totalMismatches,ut=H.ramMismatches,pt=H.regMismatches,vt=H.colorMismatches,xt=H.maxColorRgbError,bt=0,gt=H.margins.psiMarginRatio,ct=H.margins.lamMarginRatio,Bt=H.margins.shellMarginRatio,dt=H.margins.dist3dMarginRatio,Ft=0;for(const Nt of Ct){if(Nt.cmd){V?.enqueueRxText(Nt.cmd);for(let Tt=0;Tt<Nt.cmd.length;Tt++)mt.bus.rxQueue.push(Nt.cmd.charCodeAt(Tt)&255)}for(const Tt of Nt.steps){for(let Dt=0;Dt<Tt;Dt++)mt.stepCycle();const _t=mt.snapshot();let Zt,de=!0;if(V){const Dt=await V.stepExactAndReadback(Tt);nt+=Dt.txChunk;let pe=!0;for(let ce=0;ce<240;ce++)if(Dt.telemetry.ramBytes[ce]!==_t.ram[ce]){pe=!1;break}de=pe&&Dt.telemetry.cycles===_t.cycles&&Dt.telemetry.pc===_t.pc&&Dt.telemetry.regs[0]===_t.regs[0]&&Dt.telemetry.regs[1]===_t.regs[1]&&Dt.telemetry.regs[2]===_t.regs[2]&&Dt.telemetry.regs[3]===_t.regs[3]&&Dt.telemetry.z===_t.z&&Dt.telemetry.c===_t.c&&Dt.telemetry.halt===_t.halt&&nt===it,de||bt++,Zt=en(Dt.telemetry.ramBytes,Dt.telemetry.regs,Dt.telemetry.pc,Dt.telemetry.z,Dt.telemetry.c,Dt.telemetry.halt)}else nt=it,Zt=en(_t.ram,_t.regs,_t.pc,_t.z,_t.c,_t.halt);const ie=(1.5+Ft*2.75)%30;Ft++;const Wt=await Q.runFullParityAudit(Zt,ie,"program");q+=Wt.totalMismatches,ut+=Wt.ramMismatches,pt+=Wt.regMismatches,vt+=Wt.colorMismatches,xt=Math.max(xt,Wt.maxColorRgbError),gt=Math.min(gt,Wt.margins.psiMarginRatio),ct=Math.min(ct,Wt.margins.lamMarginRatio),Bt=Math.min(Bt,Wt.margins.shellMarginRatio),dt=Math.min(dt,Wt.margins.dist3dMarginRatio),_.push({stage:Nt.label,cycle:_t.cycles,tSec:ie,pc:_t.pc,totalParticles:Wt.totalParticles,mismatches:Wt.totalMismatches,ramMismatches:Wt.ramMismatches,regMismatches:Wt.regMismatches,colorMismatches:Wt.colorMismatches,cpuMatch:de})}}return{backend:Q.isWebGPU?"webgpu":"webgl2-cpu",totalParticles:Q.totalParticles,byteSlots:Q.byteSlots,particlesPerByte:Q.particlesPerByte,sampledCycles:_.length,benchAudit:{totalParticles:H.totalParticles,totalMismatches:H.totalMismatches,colorMismatches:H.colorMismatches,passed:H.passed},totalMismatches:q,totalRamMismatches:ut,totalRegMismatches:pt,totalColorMismatches:vt,maxColorRgbError:xt,cpuDisagreements:bt,transcriptMatch:nt===it,fibPresent:nt.includes("0 1 1 2 3 5 8 13 21 34"),peekPresent:nt.includes("0x2A (42)"),runPresent:nt.includes("OK"),worstMargins:{psiMarginRatio:gt,lamMarginRatio:ct,shellMarginRatio:Bt,dist3dMarginRatio:dt},samples:_,passed:H.passed&&q===0&&vt===0&&bt===0&&nt===it&&nt.includes("0 1 1 2 3 5 8 13 21 34")&&nt.includes("0x2A (42)")&&nt.includes("OK")}}finally{D?.dispose(),L?.dispose(),x&&Gt.reset(),at.setState({playing:$})}},N.verifyGpuReadback=async()=>{const[$,L,Q]=await Promise.all([P.runGpuParityReadback(e,17.5),G.runGpuParityReadback(e,17.5),M.runParityAudit(e,24)]);return{...$,ringCoupling:L,computeFibonacci:Q,passed:$.passed&&L.passed&&Q.passed}})},[P,G,M,x,d,y,w,e,a]),Ys((N,$)=>{const L=at.getState();if(typeof document<"u"&&document.hidden||!L.canvasVisible||L.watchdogPaused){rt.current.markHiddenOrPaused();return}if(L.advanceTime($),rt.current.step($,L.tier,L.tierLocked,it=>L.setTier(it,!1),it=>L.setFps(it),it=>{L.setDprScale(it);const nt=typeof window<"u"&&window.devicePixelRatio||1,Pt=Math.min(nt,ps[at.getState().tier].dprMax);r(Math.max(.75,Math.round(Pt*it*100)/100))},{maxAutoTier:L.maxAutoTier,onWatchdogPause:it=>{L.pauseByWatchdog(it),Gt.setPaused(!0)}}),at.getState().watchdogPaused)return;const Q=Y.current.step(L.explode,$),D=L.systemState==="compute",V=L.systemState==="particles";B.current&&(B.current.visible=!D),I.current&&(I.current.visible=!D),P.group.visible=!V,G.group.visible=!V;const H=at.getState().timeSec;if(D)T.floor.updateVessels(st.current,Mt.current,0);else{const it=Fa(Q);f.value=it.torusOpacity,A.value=it.coreBoost;const nt=et.current,Pt=st.current,Ot=Mt.current;for(let dt=0;dt<ht;dt++){const Ft=Dn(dt,Q,L.view);nt[dt*4+0]=Ft.delta[0],nt[dt*4+1]=Ft.delta[1],nt[dt*4+2]=Ft.delta[2];const Nt=V?0:tr(Ga(dt),H),Tt=1+Nt*_o;Pt[dt*3+0]=Ft.center[0],Pt[dt*3+1]=Ft.center[2],Pt[dt*3+2]=-Ft.center[1],Ot[dt]=Nt;const _t=X.current[dt];_t&&(_t.position.set(Ft.center[0],Ft.center[1],Ft.center[2]),_t.scale.setScalar(Tt));const Zt=dt===L.focusedVessel,de=Zt?it.glassScale:1+(it.glassScale-1)*.4,ie=Zt?it.upperGlassZ:it.upperGlassZ*.45,Wt=j.current[dt];Wt&&(Wt.position.z=ie,Wt.scale.setScalar(de));const Dt=J.current[dt];Dt&&(Dt.position.z=-ie,Dt.scale.setScalar(de));const pe=W.current[dt];if(pe)for(let ce=0;ce<3;ce++){const Pe=pe[ce];Pe&&(Pe.position.z=Zt?it.torusZ[ce]:it.torusZ[ce]*.45,Pe.scale.setScalar(Zt?it.torusScale[ce]:1),Pe.visible=Q>.015||dt===Ea)}}const Ct=L.view==="pole"&&(L.systemState==="vessel"||L.systemState==="field")?0:L.systemState==="program"?.45:1;T.floor.updateVessels(Pt,Ot,Ct),w.uSectionEnabled.value=L.sectionEnabled?1:0;const _=Dn(L.focusedVessel,Q,L.view);w.uSectionOrigin.value.set(_.center[0],_.center[2],-_.center[1]),zs.set(a.position.x-_.center[0],a.position.z- -_.center[1]),zs.lengthSq()>1e-6&&(zs.normalize(),w.uSectionNormal.value.set(zs.x,0,zs.y));const q=Vt,ut=a.position.x-q,pt=a.position.z,vt=Math.hypot(ut,pt)||1,xt=L.view==="equator"?.92:L.view==="ring"?.72:L.view==="oblique"?.42:0,bt=L.view==="pole"?1:0,gt=(L.systemState==="vessel"||L.systemState==="field")&&(L.view==="equator"||L.view==="oblique")?1:0,ct=tt.current;if(ct.timeSec=H,ct.slabWeight=xt,ct.viewDirLocalXY[0]=ut/vt,ct.viewDirLocalXY[1]=-pt/vt,ct.cameraLocalPos[0]=a.position.x,ct.cameraLocalPos[1]=-a.position.z,ct.cameraLocalPos[2]=a.position.y,ct.vesselDeltas=nt,ct.explode=Q,ct.poleMode=bt,ct.focusVesselLocal[0]=_.center[0],ct.focusVesselLocal[1]=_.center[1],ct.focusVesselLocal[2]=_.center[2],ct.focusAttenWeight=gt,V){if(L.particlesProgramActive)if(x&&!x.isDeviceLost()){const dt=Gt.isBurstActive();if((L.playing||dt)&&!x.isDispatchInFlight()){const Ft=ps[L.tier];let Nt=dt?Ft.aq8rBurstCyclesPerFrame:Ft.aq8rCyclesPerFrame;const Tt=x.getLastDispatchMs();Tt>8&&(Nt=Math.max(1,Math.floor(Nt*(8/Tt))));const _t=Math.max(1,Math.floor(Ft.aq8rMaxJunctionEvalsPerFrame/x.net.totalJunctions));Nt=Math.min(Nt,_t),x.stepInteractive(Nt)}}else Gt.ensureStarted(),Gt.setPaused(!L.playing&&!Gt.isBurstActive());S.current?.update({timeSec:H,cameraLocalPos:ct.cameraLocalPos,vesselDeltas:nt,explode:Q,source:L.particlesProgramActive?"program":"bench",gpuKernel:x,telemetry:Gt.getTelemetry()})}else P.update(ct),G.update(H,Q,nt);const Bt=L.systemState==="field"?1:0;ot.current+=(Bt-ot.current)*(1-Math.exp(-8*Math.min($,.05))),k.update(H,ot.current,_.center)}const mt=E.current;if(mt){mt.uTime.value=N.clock.elapsedTime,mt.uFocusDistance.value=K.current;const it=L.systemState==="vessel"||L.systemState==="field";mt.uBokehScale.value=it&&L.view==="equator"?.18:it&&L.view==="oblique"?.12:0,mt.render()}else e.render(t,a)},1),O.jsxs(O.Fragment,{children:[O.jsx(tc,{onFocusDistance:N=>{K.current=N},snapRef:St,snapPoseRef:At}),O.jsx("pointLight",{position:[Vt,0,0],intensity:.6,distance:6,decay:2,color:"#ff8c2e"}),O.jsx("mesh",{ref:I,position:[0,On,0],rotation:[-Math.PI/2,0,0],material:T.floor.material,children:O.jsx("circleGeometry",{args:[68,96]})}),T.floor.reflectorTarget&&O.jsx("primitive",{object:T.floor.reflectorTarget,position:[0,On+.001,0]}),m&&O.jsx(Pi,{section:w}),u&&O.jsx(Li,{}),d&&!b&&O.jsx(Xi,{gpuKernel:x,tier:n,aq8rMachineRef:z}),O.jsxs("group",{ref:B,rotation:[-Math.PI/2,0,0],children:[O.jsx("primitive",{object:P.group}),R&&O.jsx("primitive",{object:R.group}),O.jsx("primitive",{object:G.group}),O.jsx("primitive",{object:k.group}),Kn.map(N=>{const $=Os(N),L=Vt*Math.cos($),Q=Vt*Math.sin($);return O.jsxs("group",{ref:D=>{X.current[N]=D},position:[L,Q,0],rotation:[0,0,$],onDoubleClick:D=>{D.stopPropagation(),p(N)},children:[O.jsx("mesh",{geometry:v.coreRing,material:T.core,renderOrder:3}),O.jsx("mesh",{geometry:v.haloRing,material:T.halo,renderOrder:3}),Wo.map((D,V)=>O.jsx("mesh",{ref:H=>{W.current[N][V]=H},geometry:v.streamTori[V],material:T.streamTori[V],renderOrder:1},V)),O.jsxs("group",{ref:D=>{j.current[N]=D},children:[O.jsx("mesh",{geometry:v.upperGlass,material:T.glass,renderOrder:4}),T.coat&&O.jsx("mesh",{geometry:v.upperGlass,material:T.coat,renderOrder:5})]}),O.jsxs("group",{ref:D=>{J.current[N]=D},children:[O.jsx("mesh",{geometry:v.lowerGlass,material:T.glass,renderOrder:4}),T.coat&&O.jsx("mesh",{geometry:v.lowerGlass,material:T.coat,renderOrder:5})]})]},N)})]})]})}const sc=F.lazy(()=>Or(()=>import("./cad-viewer-BsvK12ok.js").then(i=>i.aF),__vite__mapDeps([0,1,2])));function ac(){const i=at(S=>S.tier),t=at(S=>S.dprScale),a=at(S=>S.mode),r=at(S=>S.watchdogPaused),e=at(S=>S.canvasVisible),n=at(S=>S.deviceLost),o=at(S=>S.watchdogResumeToken),d=at(S=>S.setTier),c=at(S=>S.setMaxAutoTier),g=at(S=>S.setBackend),m=at(S=>S.setSceneReady),u=at(S=>S.setCanvasVisible),b=at(S=>S.setDeviceLost),l=at(S=>S.pauseByWatchdog),p=F.useRef(null),[y,h]=F.useState(!1),[w,f]=F.useState(!0),[A,v]=F.useState(()=>typeof document<"u"&&document.hidden),[T,P]=F.useState(0),G=F.useRef(0),k=F.useRef(null);F.useEffect(()=>{const S=window.__aquariusDebug;return window.__aquariusDebug={isReady:()=>at.getState().sceneReady,getState:()=>at.getState(),setState:E=>at.setState(E),snapView:(E,B)=>{S?.snapView?.(E,B)},snapState:(E,B)=>{S?.snapState?.(E,B)},typeTerminal:E=>{const B=at.getState();if(B.systemState==="cad"&&B.cadHardware==="sapphire"&&ks.isBooted()){ks.writeUart(E.endsWith(`
`)?E:`${E}
`);return}E.trim().length>0&&B.setParticlesProgramActive(!0),Gt.submitCommandLine(E)},getTerminalText:()=>{const E=at.getState();return E.systemState==="cad"&&E.cadHardware==="sapphire"&&ks.isBooted()?ks.getUartTranscript():Gt.getTranscript()},verifyGpuReadback:async()=>S?.verifyGpuReadback?S.verifyGpuReadback():null},()=>{delete window.__aquariusDebug}},[]),F.useEffect(()=>{let S=!0;return qa().then(E=>{if(!S)return;const I=new URLSearchParams(window.location.search).has("tier");d(E.tier,I),c(E.maxAutoTier),f(E.preferWebGPU),h(!0)}),()=>{S=!1}},[d,c]),F.useEffect(()=>{if(typeof document>"u")return;const S=()=>{const E=document.hidden;if(v(E),E)Gt.setPaused(!0);else{const B=at.getState();B.canvasVisible&&!B.watchdogPaused&&!B.deviceLost&&B.systemState==="compute"&&B.computeSubMode==="aq8r"&&B.playing&&Gt.setPaused(!1)}};return document.addEventListener("visibilitychange",S),()=>document.removeEventListener("visibilitychange",S)},[]),F.useEffect(()=>{const S=p.current;if(!S||typeof IntersectionObserver>"u")return;const E=new IntersectionObserver(B=>{const I=B[0];if(!I)return;const z=I.isIntersecting&&I.intersectionRatio>0;if(u(z),!z)Gt.setPaused(!0);else{const X=at.getState();!(typeof document<"u"&&document.hidden)&&!X.watchdogPaused&&!X.deviceLost&&X.systemState==="compute"&&X.computeSubMode==="aq8r"&&X.playing&&Gt.setPaused(!1)}},{threshold:[0,.01]});return E.observe(S),()=>E.disconnect()},[y,u]),F.useEffect(()=>()=>{k.current?.(),k.current=null},[]),F.useEffect(()=>{o!==G.current&&(G.current=o,n&&(b(!1),f(!1),d("low",!1),P(S=>S+1)))},[o,n,b,d]);const M=typeof window<"u"&&window.devicePixelRatio||1,x=Math.max(.75,Math.round(Math.min(M,ps[i].dprMax)*t*100)/100),U=F.useCallback(async S=>{const E=S.canvas,B=!w;k.current?.();const I=Y=>{Y.preventDefault(),Gt.setPaused(!0),l("device-lost")};E.addEventListener("webglcontextlost",I,!1),k.current=()=>{E.removeEventListener("webglcontextlost",I,!1)};const z=at.getState().tier,X=new sa({canvas:E,antialias:z!=="low",powerPreference:z==="low"?"low-power":void 0,forceWebGL:B});X.toneMapping=oa,X.toneMappingExposure=1.05,X.outputColorSpace=na,X.setClearColor(0,1);try{await X.init()}catch{try{X.dispose()}catch{}if(!B)return f(!1),d("low",!1),P(Y=>Y+1),X;throw l("device-lost"),new Error("Renderer initialization failed")}const j=X.backend,J=!!j?.isWebGPUBackend;g(J?"webgpu":"webgl2"),ks.setRenderBackend(J?"webgpu":"webgl2");const W=j?.device?.lost;return W&&typeof W.then=="function"&&W.then(Y=>{Y?.reason!=="destroyed"&&(Gt.attachGpuKernel(null),Gt.stopWorker(),l("device-lost"))}),requestAnimationFrame(()=>{requestAnimationFrame(()=>{m(!0)})}),X},[w,g,m,b,d,l]);if(!y)return null;const C=r||n?"never":!r&&!n&&e&&!A?"always":"demand";return O.jsx("div",{ref:p,className:"aq-canvas-wrap",children:O.jsxs(Lr,{frameloop:C,dpr:x,camera:{fov:28,near:.04,far:400,position:[25.8,-.2,-.5]},gl:U,shadows:!1,children:[O.jsx("color",{attach:"background",args:["#000000"]}),a==="aquarius"?O.jsx(ec,{}):O.jsx(F.Suspense,{fallback:null,children:O.jsx(sc,{})})]},T)})}export{ac as default};

import{c as Jd,j as Ss,r as Ge,u as Xd,a as Xc,O as Zd}from"./r3f-j7Sdz6P1.js";import{P as gl,S as bl,C as lt,a as zo,M as Pe,D as nn,v as K,b as ae,c as Us,F as he,s as qe,p as sn,d as xe,f as b,e as gi,g as Ue,m as st,n as Se,h as qt,i as St,j as Re,k as Te,l as Ae,o as Be,q as Zn,I as Ve,r as cs,G as He,u as it,t as et,L as Go,O as vl,w as xt,A as Fe,x as Ya,y as Ti,E as Zc,R as Ci,z as Ce,B as Fi,H as eu,T as en,J as Qa,K as ha,N as Wr,Q as Cn,U as _s,V as Yn,W as zi,X as ho,Y as Ee,Z as mo,_ as e_,$ as ti,a0 as hr,a1 as qo,a2 as Ja,a3 as yl,a4 as wl,a5 as xl,a6 as Sl,a7 as t_,a8 as Zi,a9 as Xe,aa as Fn,ab as Ml,ac as Pl,ad as Al,ae as Gi,af as s_,ag as n_,ah as Qn,ai as r_,aj as qi,ak as Vo,al as Bl,am as a_,an as i_,ao as ca,ap as o_,aq as c_,ar as u_,as as Rl,at as fo,au as l_,av as tu,aw as El,ax as d_,ay as __,az as p_,aA as h_,aB as m_,aC as f_,aD as su,aE as Ua,aF as g_,aG as b_,aH as v_,aI as nu}from"./three-QkpdyY8t.js";const er=1,kl=er/6,In=er/2;function gc(s,e,t=er){return(s+e)/3*t}function bc(s,e,t,n=er){return gc(s,e,n)<t?1:0}function Pf(s,e,t=In){return bc(s,e,t)}function y_(){const o=[],c=[],l=[],u=[],d=[],_=[],p=[],f=[],h=[],g=[],m=[],v=(y,B)=>y*8+B,M=(y,B)=>64+y*8+B,S=(y,B)=>128+y*9+B,w=(y,B,x,P,k,T)=>{const A=o.length;return o.push({id:A,name:y,inA:B,inB:x,theta:In,kind:P,lane:k,group:T}),A};for(let y=0;y<8;y++){const B=M(y,6),x=w(`A${y}_Sm`,B,202,"latch_gate",y,"regA_m"),P=w(`A${y}_Rm`,x,202,"latch_gate",y,"regA_m"),k=w(`A${y}_Qm`,x,v(y,3),"latch_sr",y,"regA_m"),T=w(`A${y}_QmB`,P,k,"latch_sr",y,"regA_m"),A=w(`A${y}_Ss`,k,203,"latch_gate",y,"regA_s"),L=w(`A${y}_Rs`,A,203,"latch_gate",y,"regA_s"),F=w(`A${y}_Q`,A,v(y,7),"latch_sr",y,"regA_s"),N=w(`A${y}_QB`,L,F,"latch_sr",y,"regA_s");u.push(k),d.push(T),c.push(F),l.push(N)}for(let y=0;y<8;y++){const B=S(y,7),x=w(`B${y}_Sm`,B,202,"latch_gate",y,"regB_m"),P=w(`B${y}_Rm`,x,202,"latch_gate",y,"regB_m"),k=w(`B${y}_Qm`,x,M(y,3),"latch_sr",y,"regB_m"),T=w(`B${y}_QmB`,P,k,"latch_sr",y,"regB_m"),A=w(`B${y}_Ss`,k,203,"latch_gate",y,"regB_s"),L=w(`B${y}_Rs`,A,203,"latch_gate",y,"regB_s"),F=w(`B${y}_Q`,A,M(y,7),"latch_sr",y,"regB_s"),N=w(`B${y}_QB`,L,F,"latch_sr",y,"regB_s");f.push(k),h.push(T),_.push(F),p.push(N)}for(let y=0;y<8;y++){const B=v(y,6),x=M(y,6),P=y===0?200:S(y-1,8),k=w(`ADD${y}_g1`,B,x,"adder_xor",y,"adder"),T=w(`ADD${y}_g2`,B,k,"adder_xor",y,"adder"),A=w(`ADD${y}_g3`,x,k,"adder_xor",y,"adder"),L=w(`ADD${y}_s1`,T,A,"adder_xor",y,"adder"),F=w(`ADD${y}_g5`,L,P,"adder_xor",y,"adder"),N=w(`ADD${y}_g6`,L,F,"adder_xor",y,"adder"),D=w(`ADD${y}_g7`,P,F,"adder_xor",y,"adder"),C=w(`ADD${y}_sum`,N,D,"adder_xor",y,"adder"),O=w(`ADD${y}_cout`,k,F,"adder_carry",y,"adder");g.push(C),m.push(O)}return{junctionCount:200,externalBase:200,idxConst0:200,idxConst1:201,idxPhi1:202,idxPhi2:203,totalSignals:204,junctions:o,regAQ:c,regAQBar:l,regAMasterQ:u,regAMasterQBar:d,regBQ:_,regBQBar:p,regBMasterQ:f,regBMasterQBar:h,adderSum:g,adderCarryOut:m}}const vc=y_();function Af(s=0,e=1,t=vc){const n=new Uint8Array(t.totalSignals),r=new Float64Array(t.junctionCount);n[t.idxConst0]=0,n[t.idxConst1]=1,n[t.idxPhi1]=0,n[t.idxPhi2]=0;for(let i=0;i<8;i++){const o=s>>i&1,c=e>>i&1,l=i*8;n[l+0]=1,n[l+1]=1,n[l+2]=o,n[l+3]=1-o,n[l+4]=1,n[l+5]=1,n[l+6]=o,n[l+7]=1-o;const u=64+i*8;n[u+0]=1,n[u+1]=1,n[u+2]=c,n[u+3]=1-c,n[u+4]=1,n[u+5]=1,n[u+6]=c,n[u+7]=1-c}const a={outputs:n,pressures:r};return Va(t,a,0,0,28),a}function Va(s,e,t,n,r=24){e.outputs[s.idxConst0]=0,e.outputs[s.idxConst1]=1,e.outputs[s.idxPhi1]=t,e.outputs[s.idxPhi2]=n;const a=s.junctionCount,i=new Uint8Array(e.outputs);let o=0;for(let c=0;c<r;c++){let l=!1;for(let u=0;u<a;u++){const d=s.junctions[u],_=e.outputs[d.inA],p=e.outputs[d.inB],f=gc(_,p,er),h=bc(_,p,d.theta,er);e.pressures[u]=f,i[u]=h,h!==e.outputs[u]&&(l=!0)}e.outputs.set(i),l&&(o=c+1)}return o}function Bf(s,e=vc,t=24){return Va(e,s,1,0,t),Va(e,s,0,0,6),Va(e,s,0,1,t),Va(e,s,0,0,t),w_(s,e)}function w_(s,e=vc){let t=0,n=0,r=0;for(let i=0;i<8;i++)s.outputs[e.regAQ[i]]&&(t|=1<<i),s.outputs[e.regBQ[i]]&&(n|=1<<i),s.outputs[e.adderSum[i]]&&(r|=1<<i);const a=s.outputs[e.adderCarryOut[7]];return{a:t,b:n,sum:r,carryOut:a}}const Oa=[{id:"majority",truthTable:[0,0,0,1,0,1,1,1]},{id:"parity",truthTable:[0,1,1,0,1,0,0,1]},{id:"mux21",truthTable:[0,1,0,1,0,0,1,1]},{id:"and3",truthTable:[0,0,0,0,0,0,0,1]},{id:"or3",truthTable:[0,1,1,1,1,1,1,1]},{id:"onehot",truthTable:[0,1,1,0,1,0,0,0]}];function Rf(s,e,t,n){const r=[],a=(h,g,m,v,M)=>{const S=gc(g,m,er),w=bc(g,m,v,er);return r.push({id:r.length,name:h,inA:g,inB:m,theta:v,pressure:S,out:w,kind:M}),w},i=[];for(let h=0;h<8;h++){const g=s[h]===1?In:kl;i.push(a(`P${h}`,0,1,g,"program"))}const o=(h,g,m,v)=>{const M=a(`${h}_not`,g,g,In,"mux"),S=a(`${h}_g0`,m,M,In,"mux"),w=a(`${h}_g1`,v,g,In,"mux");return a(`${h}_out`,S,w,In,"mux")},c=o("M0",e,i[0],i[1]),l=o("M1",e,i[2],i[3]),u=o("M2",e,i[4],i[5]),d=o("M3",e,i[6],i[7]),_=o("M4",t,c,l),p=o("M5",t,u,d),f=o("M6",n,_,p);return{truthTable:s,inputs:[e,t,n],junctions:r,output:f}}const go=180737,yc={high:{tier:"high",flowPerVessel:2200,twinPairsPerVessel:28,trailPoints:9,dprMax:1.75,physicalGlass:!0,planarReflection:!1,bloom:!0,dof:!0,grainVignette:!0,aq8rCyclesPerFrame:5,aq8rBurstCyclesPerFrame:12,aq8rMaxJunctionEvalsPerFrame:12*go},medium:{tier:"medium",flowPerVessel:1e3,twinPairsPerVessel:14,trailPoints:7,dprMax:1.5,physicalGlass:!1,planarReflection:!1,bloom:!0,dof:!1,grainVignette:!0,aq8rCyclesPerFrame:3,aq8rBurstCyclesPerFrame:8,aq8rMaxJunctionEvalsPerFrame:8*go},low:{tier:"low",flowPerVessel:360,twinPairsPerVessel:6,trailPoints:5,dprMax:1,physicalGlass:!1,planarReflection:!1,bloom:!1,dof:!1,grainVignette:!1,aq8rCyclesPerFrame:2,aq8rBurstCyclesPerFrame:4,aq8rMaxJunctionEvalsPerFrame:4*go}},ea=30,Le=Jd(s=>({systemState:"cad",view:"pole",focusedVessel:10,cinemaLoop:!1,cameraTransitionId:0,timeSec:17.5,playing:!0,explode:0,sectionEnabled:!1,sectionAngle:0,junctionA:0,junctionB:1,junctionTheta:In,junctionManual:!1,programBits:[0,1,1,0],programA0:1,programA1:0,programManual:!1,computeSubMode:"aq8r",computeStepToken:0,computeResetToken:0,u3ProgramBits:[...Oa[0].truthTable],u3Inputs:[1,1,0],u3Manual:!1,particlesProgramActive:!1,mode:"cad",cadAssetUrl:null,cadHardware:"benchtop",sapphireStage:"stage1",embedMode:!1,computerTelemetry:null,cadGateView:"overview",cadIsolatedPartId:null,cadHiddenPartIds:[],introPhase:"poster",inspectorOpen:!1,tier:"low",tierLocked:!1,maxAutoTier:"high",dprScale:1,backend:"pending",fps:60,sceneReady:!1,watchdogPaused:!1,watchdogReason:null,watchdogResumeToken:0,deviceLost:!1,canvasVisible:!0,allocatedEngines:1,visualizerEngineMode:"stacked-v2",simulationCapacityN:4096,visualSampleStrideOverride:null,selectedParticleIndex:0,localNativeEndpoint:"http://127.0.0.1:4318",computeRunning:!0,renderPaused:!1,computeBackend:"cpu-fp32-particle",isGpuCompute:!1,isHardwareGpuCompute:!1,isSoftwareWebGpuFallback:!1,sapphireCodecFamily:"pass_h",beginIntroHold:()=>s(e=>e.introPhase==="poster"?{introPhase:"hold"}:e),beginIntroGlide:()=>s(e=>e.introPhase==="hold"?{introPhase:"glide",view:"equator",cameraTransitionId:e.cameraTransitionId+1}:e),finishIntro:()=>s({introPhase:"done"}),toggleInspector:()=>s(e=>({inspectorOpen:!e.inspectorOpen})),setInspectorOpen:e=>s({inspectorOpen:e}),setSystemState:e=>s(t=>{const n=e==="cad"?"cad":"aquarius";let r=t.view;return e==="ring"?r="ring":e==="field"?r="oblique":e==="particles"?r=t.systemState==="particles"?t.view:"equator":e==="vessel"&&(t.systemState==="ring"||t.systemState==="junction"||t.systemState==="program"||t.systemState==="compute"||t.systemState==="particles"||t.systemState==="cad")&&(r="equator"),{systemState:e,mode:n,view:r,cinemaLoop:!1,introPhase:"done",cameraTransitionId:t.cameraTransitionId+1}}),setView:e=>s(t=>({view:e,systemState:t.systemState==="particles"?"particles":e==="ring"?"ring":t.systemState==="ring"||t.systemState==="junction"||t.systemState==="program"||t.systemState==="compute"||t.systemState==="cad"?"vessel":t.systemState,mode:"aquarius",cinemaLoop:!1,introPhase:"done",cameraTransitionId:t.cameraTransitionId+1})),focusVessel:e=>s(t=>({focusedVessel:(e%12+12)%12,systemState:t.systemState==="field"?"field":t.systemState==="particles"?"particles":"vessel",mode:"aquarius",view:t.view==="ring"?"oblique":t.view,cinemaLoop:!1,introPhase:"done",cameraTransitionId:t.cameraTransitionId+1})),setCinemaLoop:e=>s(t=>({cinemaLoop:e,playing:e?!0:t.playing,introPhase:"done",cameraTransitionId:t.cameraTransitionId+1})),setTimeSec:e=>s({timeSec:(e%ea+ea)%ea,introPhase:"done"}),advanceTime:e=>s(t=>t.playing&&t.introPhase!=="poster"?{timeSec:((t.timeSec+e)%ea+ea)%ea}:t),togglePlaying:()=>s(e=>({playing:!e.playing})),setPlaying:e=>s({playing:e}),setExplode:e=>s({explode:Math.max(0,Math.min(1,e))}),toggleExplode:()=>s(e=>({explode:e.explode>.5?0:1})),toggleSection:()=>s(e=>({sectionEnabled:!e.sectionEnabled})),setSectionEnabled:e=>s({sectionEnabled:e}),setSectionAngle:e=>s({sectionAngle:e}),toggleJunctionA:()=>s(e=>({junctionA:e.junctionA===1?0:1,junctionManual:!0})),toggleJunctionB:()=>s(e=>({junctionB:e.junctionB===1?0:1,junctionManual:!0})),setJunctionTheta:e=>s({junctionTheta:Math.max(.05,Math.min(.8,e)),junctionManual:!0}),setJunctionAuto:e=>s({junctionManual:!e}),toggleProgramBit:e=>s(t=>{const n=[...t.programBits];return n[e]=n[e]===1?0:1,{programBits:n,programManual:!0}}),setProgramPreset:e=>s({programBits:[...e],programManual:!0}),setProgramAuto:e=>s({programManual:!e}),toggleProgramInput:e=>s(t=>e===0?{programA0:t.programA0===1?0:1,programManual:!0}:{programA1:t.programA1===1?0:1,programManual:!0}),setComputeSubMode:e=>s({computeSubMode:e}),stepComputeFib:(e=1)=>s(t=>({computeStepToken:t.computeStepToken+e})),resetComputeFib:()=>s(e=>({computeResetToken:e.computeResetToken+1})),setU3Preset:e=>{const t=Oa[(e%Oa.length+Oa.length)%Oa.length];s({u3ProgramBits:[...t.truthTable],u3Manual:!0})},setU3Auto:e=>s({u3Manual:!e}),toggleU3ProgramBit:e=>s(t=>{const n=[...t.u3ProgramBits];return e>=0&&e<8&&(n[e]=n[e]===1?0:1),{u3ProgramBits:n,u3Manual:!0}}),toggleU3Input:e=>s(t=>{const n=[...t.u3Inputs];return n[e]=n[e]===1?0:1,{u3Inputs:n,u3Manual:!0}}),setParticlesProgramActive:e=>s({particlesProgramActive:e}),setMode:e=>s(t=>({mode:e,systemState:e==="cad"?"cad":t.systemState==="cad"?"vessel":t.systemState,cameraTransitionId:t.cameraTransitionId+1})),setCadAssetUrl:e=>s({cadAssetUrl:e}),setCadHardware:e=>s({cadHardware:e,cadIsolatedPartId:null,cadHiddenPartIds:[]}),setEmbedMode:e=>s({embedMode:e}),setComputerTelemetry:e=>s({computerTelemetry:e}),setSapphireStage:e=>s({sapphireStage:e,cadIsolatedPartId:null,cadHiddenPartIds:[]}),setCadGateView:e=>s({cadGateView:e}),setCadIsolatedPartId:e=>s({cadIsolatedPartId:e}),toggleCadHiddenPart:e=>s(t=>({cadHiddenPartIds:t.cadHiddenPartIds.includes(e)?t.cadHiddenPartIds.filter(n=>n!==e):[...t.cadHiddenPartIds,e]})),resetCadVisibility:()=>s({cadIsolatedPartId:null,cadHiddenPartIds:[]}),setTier:(e,t=!1)=>s(n=>({tier:e,tierLocked:t?!0:n.tierLocked})),setMaxAutoTier:e=>s({maxAutoTier:e}),setDprScale:e=>s({dprScale:Math.max(.5,Math.min(1,e))}),setBackend:e=>s({backend:e}),setFps:e=>s({fps:e}),setSceneReady:e=>s({sceneReady:e}),pauseByWatchdog:e=>s(t=>({watchdogPaused:!0,watchdogReason:e,playing:!1,tier:"low",dprScale:.6,deviceLost:e==="device-lost"?!0:t.deviceLost})),resumeFromWatchdog:()=>s(e=>({watchdogPaused:!1,watchdogReason:null,playing:!0,watchdogResumeToken:e.watchdogResumeToken+1})),setDeviceLost:e=>s({deviceLost:e}),setCanvasVisible:e=>s({canvasVisible:e}),setComputeRunning:e=>s({computeRunning:e}),setRenderPaused:e=>s({renderPaused:e}),setComputeBackendInfo:({computeBackend:e,isGpuCompute:t,isHardwareGpuCompute:n=!1,isSoftwareWebGpuFallback:r=!1})=>s({computeBackend:e,isGpuCompute:t,isHardwareGpuCompute:n,isSoftwareWebGpuFallback:r}),setSapphireCodecFamily:e=>s({sapphireCodecFamily:e}),setVisualizerEngineMode:e=>s({visualizerEngineMode:e}),setSimulationCapacityN:e=>s({simulationCapacityN:Math.max(64,Math.min(1048576,Math.floor(e/32)*32))}),setVisualSampleStrideOverride:e=>s({visualSampleStrideOverride:e!==null&&e>=1?Math.floor(e):null}),setSelectedParticleIndex:e=>s(t=>({selectedParticleIndex:Math.max(0,Math.min(t.simulationCapacityN-1,Math.floor(e)))})),setLocalNativeEndpoint:e=>s({localNativeEndpoint:e})})),Ie={LDI:0,ADD:1,SUB:2,AND:3,XOR:4,OR:5,ADDI:6,CMPI:7,LD:8,ST:9,LDR:10,STR:11,JMP:12,JAL:13,BR:14,MISC:15},gr={BEQ:0,BNE:1,BCS:2,BCC:3},es={RET:0,MOV:1,SHR:2,SHL:3,CMP:4,HALT:5,LDROM:6},la={TERM_OUT:240,TERM_IN:241,TERM_STAT:242,PROG_ADDR:243,PROG_HI:244,PROG_LO:245},ma=2048,wc=256,tn=2048,ts=240;function vs(s,e,t,n=0){return(s&15)<<12|(e&3)<<10|(t&3)<<8|n&255}function ru(s,e){return(s&15)<<12|e&4095}function x_(s,e){return(Ie.BR&15)<<12|(s&15)<<8|e&255}function $n(s,e=0,t=0){return(Ie.MISC&15)<<12|(e&3)<<10|(t&3)<<8|s&15}function Tl(s){const e=new Uint16Array(tn);return s&&e.set(s.subarray(0,Math.min(s.length,tn))),{rom:e,progRam:new Uint16Array(wc),ram:new Uint8Array(ts),rxQueue:[],txBuffer:[],progAddr:0,progHi:0}}function au(s,e){const t=e&4095;return t<tn?s.rom[t]:t>=ma&&t<ma+wc?s.progRam[t-ma]:$n(es.HALT)}function Ho(s,e,t=!0){const n=e&255;return n<ts?s.ram[n]:n===la.TERM_IN?s.rxQueue.length===0?0:t?s.rxQueue.shift()&255:s.rxQueue[0]&255:n===la.TERM_STAT?(s.rxQueue.length>0?1:0)|2:0}function $o(s,e,t){const n=e&255,r=t&255;if(n<ts){s.ram[n]=r;return}if(n===la.TERM_OUT)s.txBuffer.push(r),s.onTxByte?.(r);else if(n===la.PROG_ADDR)s.progAddr=r;else if(n===la.PROG_HI)s.progHi=r;else if(n===la.PROG_LO){const a=(s.progHi&255)<<8|r;s.progRam[s.progAddr&255]=a,s.progAddr=s.progAddr+1&255}}class Ef{bus;regs=[0,0,0,0];pc=0;stack=[0,0,0,0];z=0;c=0;halt=0;cycles=0;constructor(e){this.bus=Tl(e)}reset(){this.regs=[0,0,0,0],this.pc=0,this.stack=[0,0,0,0],this.z=0,this.c=0,this.halt=0,this.cycles=0,this.bus.ram.fill(0),this.bus.rxQueue.length=0,this.bus.txBuffer.length=0,this.bus.progAddr=0,this.bus.progHi=0}step(){if(this.halt)return;const e=au(this.bus,this.pc),t=e>>12&15,n=e>>10&3,r=e>>8&3,a=e&255,i=e&4095,o=e>>8&15,c=e&15,l=this.pc+1&4095;let u=l;const d=this.regs[n],_=this.regs[r];switch(t){case Ie.LDI:{this.regs[n]=a,this.z=a===0?1:0;break}case Ie.ADD:{const p=d+_;this.regs[n]=p&255,this.c=p>255?1:0,this.z=(p&255)===0?1:0;break}case Ie.SUB:{const p=d+(~_&255)+1;this.regs[n]=p&255,this.c=p>255?1:0,this.z=(p&255)===0?1:0;break}case Ie.AND:{const p=d&_;this.regs[n]=p,this.z=p===0?1:0;break}case Ie.XOR:{const p=d^_;this.regs[n]=p,this.z=p===0?1:0;break}case Ie.OR:{const p=d|_;this.regs[n]=p,this.z=p===0?1:0;break}case Ie.ADDI:{const p=d+a;this.regs[n]=p&255,this.c=p>255?1:0,this.z=(p&255)===0?1:0;break}case Ie.CMPI:{const p=d+(~a&255)+1;this.c=p>255?1:0,this.z=(p&255)===0?1:0;break}case Ie.LD:{const p=Ho(this.bus,a,!0);this.regs[n]=p,this.z=p===0?1:0;break}case Ie.ST:{$o(this.bus,a,d);break}case Ie.LDR:{const p=Ho(this.bus,_,!0);this.regs[n]=p,this.z=p===0?1:0;break}case Ie.STR:{$o(this.bus,_,d);break}case Ie.JMP:{u=i;break}case Ie.JAL:{this.stack=[l,this.stack[0],this.stack[1],this.stack[2]],u=i;break}case Ie.BR:{if(o===gr.BEQ&&this.z===1||o===gr.BNE&&this.z===0||o===gr.BCS&&this.c===1||o===gr.BCC&&this.c===0){const f=a>=128?a-256:a;u=l+f&4095}break}case Ie.MISC:{switch(c){case es.RET:{u=this.stack[0],this.stack=[this.stack[1],this.stack[2],this.stack[3],0];break}case es.MOV:{this.regs[n]=_,this.z=_===0?1:0;break}case es.SHR:{this.c=d&1;const p=d>>1&127;this.regs[n]=p,this.z=p===0?1:0;break}case es.SHL:{this.c=d>>7&1;const p=d<<1&255;this.regs[n]=p,this.z=p===0?1:0;break}case es.CMP:{const p=d+(~_&255)+1;this.c=p>255?1:0,this.z=(p&255)===0?1:0;break}case es.HALT:{this.halt=1,u=this.pc;break}case es.LDROM:{const p=(this.regs[2]&15)<<8|this.regs[3],f=au(this.bus,p)&255;this.regs[n]=f,this.z=f===0?1:0;break}}break}}this.pc=u,this.cycles++}snapshot(){return{regs:[...this.regs],pc:this.pc,stack:[...this.stack],z:this.z,c:this.c,halt:this.halt,ram:new Uint8Array(this.bus.ram),cycles:this.cycles}}}function Qe(s,e){const t=/^r([0-3])$/i.exec(s.trim());if(!t)throw new Error(`Line ${e}: expected register R0..R3, got "${s}"`);return Number(t[1])}function Bn(s,e,t,n=!1){const r=s.trim();if(/^'.'$/.test(r))return r.charCodeAt(1);if(/^'\\n'$/.test(r))return 10;if(/^'\\r'$/.test(r))return 13;if(/^'\\0'$/.test(r))return 0;if(/^0x[0-9a-f]+$/i.test(r))return parseInt(r.slice(2),16);if(/^-?[0-9]+$/.test(r))return parseInt(r,10);if(r in e)return e[r];if(n)return 0;throw new Error(`Line ${t}: unknown symbol or number "${r}"`)}function bi(s,e){const t=s.trim();if(!t.startsWith("[")||!t.endsWith("]"))throw new Error(`Line ${e}: expected bracketed address [..], got "${t}"`);return t.slice(1,-1).trim()}function S_(s){const e=[];let t="",n=!1,r="";for(let a=0;a<s.length;a++){const i=s[a];n?(t+=i,i==="\\"&&a+1<s.length?t+=s[++a]:i===r&&(n=!1)):i==='"'||i==="'"?(n=!0,r=i,t+=i):i===","?(t.trim().length>0&&e.push(t.trim()),t=""):t+=i}return t.trim().length>0&&e.push(t.trim()),e}function M_(s){let e=!1,t="";for(let n=0;n<s.length;n++){const r=s[n];if(e)r==="\\"?n++:r===t&&(e=!1);else if(r==='"'||r==="'")e=!0,t=r;else if(r===";")return s.slice(0,n)}return s}function bo(s,e){const t=s.trim();if(!t.startsWith('"')||!t.endsWith('"'))throw new Error(`Line ${e}: expected quoted string, got "${t}"`);const n=[];for(let r=1;r<t.length-1;r++)if(t[r]==="\\"&&r+1<t.length-1){const a=t[++r];a==="n"?n.push(10):a==="r"?n.push(13):a==="t"?n.push(9):a==="0"?n.push(0):n.push(a.charCodeAt(0))}else n.push(t.charCodeAt(r)&255);return n}function P_(s,e=0){const t=s.split(/\r?\n/),n={},r=[];let a=e,i=e;for(let l=0;l<t.length;l++){const u=l+1;let d=M_(t[l]).trim();if(!d)continue;for(;;){const m=/^([A-Za-z_][A-Za-z0-9_]*)\s*:(.*)$/.exec(d);if(!m)break;n[m[1]]=a,d=m[2].trim()}if(!d)continue;const _=/^(\.?[A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(d);if(!_)throw new Error(`Line ${u}: cannot parse "${d}"`);const p=_[1].toUpperCase(),f=(_[2]??"").trim();if(p===".ORG"){a=Bn(f,n,u,!1);continue}const h=f?S_(f):[];r.push({lineNo:u,op:p,args:h,pc:a});let g=1;p===".DW"||p===".DB"?g=h.length:p===".ASCII"?g=bo(f,u).length:p===".ASCIZ"&&(g=bo(f,u).length+1),a+=g,a>i&&(i=a)}const o=Math.max(0,i-e),c=new Uint16Array(o);for(const l of r){const{lineNo:u,op:d,args:_,pc:p}=l,f=p-e;if(f<0)throw new Error(`Line ${u}: address below origin ${e}`);const h=(g,m=0)=>{c[f+m]=g&65535};switch(d){case".DW":case".DB":{for(let g=0;g<_.length;g++)h(Bn(_[g],n,u),g);break}case".ASCII":case".ASCIZ":{const g=bo(_.join(", "),u);for(let m=0;m<g.length;m++)h(g[m],m);d===".ASCIZ"&&h(0,g.length);break}case"LDI":h(vs(Ie.LDI,Qe(_[0],u),0,Bn(_[1],n,u)));break;case"ADD":h(vs(Ie.ADD,Qe(_[0],u),Qe(_[1],u)));break;case"SUB":h(vs(Ie.SUB,Qe(_[0],u),Qe(_[1],u)));break;case"AND":h(vs(Ie.AND,Qe(_[0],u),Qe(_[1],u)));break;case"XOR":h(vs(Ie.XOR,Qe(_[0],u),Qe(_[1],u)));break;case"OR":h(vs(Ie.OR,Qe(_[0],u),Qe(_[1],u)));break;case"ADDI":h(vs(Ie.ADDI,Qe(_[0],u),0,Bn(_[1],n,u)));break;case"CMPI":h(vs(Ie.CMPI,Qe(_[0],u),0,Bn(_[1],n,u)));break;case"LD":{const g=Qe(_[0],u),m=bi(_[1],u);/^r[0-3]$/i.test(m)?h(vs(Ie.LDR,g,Qe(m,u))):h(vs(Ie.LD,g,0,Bn(m,n,u)));break}case"ST":{const g=Qe(_[0],u),m=bi(_[1],u);/^r[0-3]$/i.test(m)?h(vs(Ie.STR,g,Qe(m,u))):h(vs(Ie.ST,g,0,Bn(m,n,u)));break}case"LDR":h(vs(Ie.LDR,Qe(_[0],u),Qe(bi(_[1],u),u)));break;case"STR":h(vs(Ie.STR,Qe(_[0],u),Qe(bi(_[1],u),u)));break;case"JMP":h(ru(Ie.JMP,Bn(_[0],n,u)));break;case"JAL":case"CALL":h(ru(Ie.JAL,Bn(_[0],n,u)));break;case"BEQ":case"BZ":case"BNE":case"BNZ":case"BCS":case"BGE":case"BCC":case"BLT":{const m=Bn(_[0],n,u)-(p+1);if(m<-128||m>127)throw new Error(`Line ${u}: branch target "${_[0]}" out of range (rel=${m})`);const v=d==="BEQ"||d==="BZ"?gr.BEQ:d==="BNE"||d==="BNZ"?gr.BNE:d==="BCS"||d==="BGE"?gr.BCS:gr.BCC;h(x_(v,m));break}case"RET":h($n(es.RET));break;case"MOV":h($n(es.MOV,Qe(_[0],u),Qe(_[1],u)));break;case"SHR":h($n(es.SHR,Qe(_[0],u)));break;case"SHL":h($n(es.SHL,Qe(_[0],u)));break;case"CMP":h($n(es.CMP,Qe(_[0],u),Qe(_[1],u)));break;case"HALT":h($n(es.HALT));break;case"LDROM":h($n(es.LDROM,Qe(_[0],u)));break;case"NOP":h($n(es.MOV,0,0));break;default:throw new Error(`Line ${u}: unknown opcode "${d}"`)}}return{words:c,origin:e,labels:n}}const Vi=11,Ha=16,A_=1<<Vi,B_=(1<<Vi)-1,R_=B_*4,E_=A_+R_,kf=Ha*E_,k_=194+ts*2+ts*2,ua=ts*8,Cl=ua*4,T_=717,C_=8*T_,Tf=k_+Cl+C_;function bt(s,e){return(s+e)/3<In?1:0}function fn(s,e,t){const n=bt(s,s),r=bt(e,n),a=bt(t,s);return bt(r,a)}class F_{biasTheta;wordCount=tn;bitWidth=Ha;lastFetchAddr=0;lastFetchWord=0;constructor(e){this.biasTheta=new Float32Array(Ha*tn),this.programFromWords(e??new Uint16Array(tn))}programFromWords(e){for(let t=0;t<tn;t++){const n=t<e.length?e[t]:0;for(let r=0;r<Ha;r++){const a=(n>>r&1)===1;this.biasTheta[r*tn+t]=a?In:kl}}}evalProgramJunction(e,t){const n=this.biasTheta[e*tn+(t&2047)];return 1/3*er<n?1:0}readWord(e){const t=e&2047;let n=0;for(let r=0;r<Ha;r++){const a=this.evalProgramJunction(r,t),i=this.evalProgramJunction(r,t^1),o=t&1;let c=o===0?fn(o,a,i):fn(o,i,a);for(let l=1;l<Vi;l++){const u=t>>l&1;c=u===0?fn(u,c,0):fn(u,0,c)}c&&(n|=1<<r)}return this.lastFetchAddr=t,this.lastFetchWord=n,n}readBitFullTree(e,t){const n=t&2047;let r=new Uint8Array(tn),a=0;for(let i=0;i<tn;i++)r[i]=this.evalProgramJunction(e,i),a++;for(let i=0;i<Vi;i++){const o=n>>i&1,c=r.length>>1,l=new Uint8Array(c);for(let u=0;u<c;u++)l[u]=fn(o,r[u*2],r[u*2+1]),a+=4;r=l}return{out:r[0],junctionsEvaluated:a}}}class I_{rows=ts;q=new Uint8Array(ua);qb=new Uint8Array(ua);sm=new Uint8Array(ua);rm=new Uint8Array(ua);lastAccessAddr=0;lastWasWrite=!1;constructor(){this.reset()}reset(){this.q.fill(0),this.qb.fill(1),this.sm.fill(1),this.rm.fill(1),this.lastAccessAddr=0,this.lastWasWrite=!1}decodeAddress(e){const t=new Uint8Array(8),n=new Uint8Array(8);for(let l=0;l<8;l++)t[l]=e>>l&1,n[l]=bt(t[l],t[l]);const r=(l,u)=>{const d=bt(l,u);return bt(d,d)},a=(l,u,d,_)=>r(r(l,u),r(d,_)),i=new Uint8Array(16);for(let l=0;l<16;l++)i[l]=a(l&8?t[3]:n[3],l&4?t[2]:n[2],l&2?t[1]:n[1],l&1?t[0]:n[0]);const o=new Uint8Array(15);for(let l=0;l<15;l++)o[l]=a(l&8?t[7]:n[7],l&4?t[6]:n[6],l&2?t[5]:n[5],l&1?t[4]:n[4]);const c=new Uint8Array(ts);for(let l=0;l<ts;l++)c[l]=r(o[l>>4],i[l&15]);return c}writeByte(e,t){const n=e&255;if(n>=ts)return;this.lastAccessAddr=n,this.lastWasWrite=!0;const r=this.decodeAddress(n);let a=-1;for(let o=0;o<ts;o++)bt(bt(r[o],1),bt(r[o],1))===1&&(a=o);if(a<0)return;const i=a*8;for(let o=0;o<8;o++){const c=t>>o&1,l=i+o;for(let u=0;u<3;u++)this.sm[l]=bt(c,1),this.rm[l]=bt(this.sm[l],1),this.q[l]=bt(this.sm[l],this.qb[l]),this.qb[l]=bt(this.rm[l],this.q[l]);this.sm[l]=bt(c,0),this.rm[l]=bt(this.sm[l],0),this.q[l]=bt(this.sm[l],this.qb[l]),this.qb[l]=bt(this.rm[l],this.q[l])}}readByte(e){const t=e&255;if(t>=ts)return 0;this.lastAccessAddr=t,this.lastWasWrite=!1;const n=t>>4,r=t&15;let a=0;for(let i=0;i<8;i++){let o=this.q[(n*16+r)*8+i];const c=this.q[(n*16+(r^1))*8+i],l=r&1;o=l===0?fn(l,o,c):fn(l,c,o);for(let u=1;u<4;u++){const d=r>>u&1;o=d===0?fn(d,o,0):fn(d,0,o)}for(let u=0;u<4;u++){const d=n>>u&1;o=d===0?fn(d,o,0):fn(d,0,o)}o&&(a|=1<<i)}return a}exportBytes(){const e=new Uint8Array(ts);for(let t=0;t<ts;t++){let n=0;const r=t*8;for(let a=0;a<8;a++)this.q[r+a]&&(n|=1<<a);e[t]=n}return e}verifyAllRamLatchesA10(){let e=0;for(let t=0;t<ua;t++){const n=bt(0,0),r=bt(this.sm[t],0),a=bt(this.sm[t],this.qb[t]),i=bt(this.rm[t],this.q[t]);(this.sm[t]!==n||this.rm[t]!==r||this.q[t]!==a||this.qb[t]!==i||this.q[t]===this.qb[t])&&e++}return{latchJunctions:Cl,mismatches:e,passed:e===0}}}const Je={CONST0:0,CONST1:1,PHI1:2,PHI2:3,INSTR_BASE:4,MEM_IN_BASE:20,ROM_IN_BASE:28,COUNT:36};class U_{inAList=new Array(Je.COUNT).fill(0);inBList=new Array(Je.COUNT).fill(0);regionList=new Array(Je.COUNT).fill(0);combOrderList=[];latchesList=[];curRegion=1;setRegion(e){this.curRegion=e}nand(e,t,n=!0){const r=this.inAList.length;return this.inAList.push(e),this.inBList.push(t),this.regionList.push(this.curRegion),n&&this.combOrderList.push(r),r}not(e){return this.nand(e,e)}and(e,t){return this.not(this.nand(e,t))}or(e,t){return this.nand(this.not(e),this.not(t))}xorA10(e,t){const n=this.nand(e,t),r=this.nand(e,n),a=this.nand(t,n);return{xor:this.nand(r,a),nandAB:n}}mux2(e,t,n,r){const a=this.nand(n,t),i=this.nand(r,e);return this.nand(a,i)}mux4(e,t,n,r,a,i,o,c){const l=this.mux2(e,t,a,i),u=this.mux2(e,t,o,c);return this.mux2(n,r,l,u)}allocLatch(e){const t=this.curRegion;this.curRegion=0;const n=this.inAList.length,r=this.nand(Je.CONST0,Je.PHI1,!1),a=this.nand(r,Je.PHI1,!1),i=this.nand(r,n+3,!1),o=this.nand(a,i,!1),c=this.nand(i,Je.PHI2,!1),l=this.nand(c,Je.PHI2,!1),u=this.nand(c,n+7,!1),d=this.nand(l,u,!1);this.curRegion=t;const _={dIn:Je.CONST0,sm:r,rm:a,qm:i,qmb:o,ss:c,rs:l,q:u,qb:d,group:e};return this.latchesList.push(_),_}wireLatchD(e,t){e.dIn=t,this.inAList[e.sm]=t}finalize(e){return{totalSignals:this.inAList.length,junctionCount:this.inAList.length-Je.COUNT,inA:new Uint16Array(this.inAList),inB:new Uint16Array(this.inBList),combOrder:new Uint16Array(this.combOrderList),latches:this.latchesList,regionOf:new Uint8Array(this.regionList),...e}}}function O_(){const s=new U_,e=[0,1,2,3].map(()=>Array.from({length:8},()=>s.allocLatch("reg"))),t=Array.from({length:12},()=>s.allocLatch("pc")),n=[0,1,2,3].map(()=>Array.from({length:12},()=>s.allocLatch("stack"))),r=s.allocLatch("flag"),a=s.allocLatch("flag"),i=s.allocLatch("flag"),o=e.map(Y=>Y.map(me=>me.q)),c=t.map(Y=>Y.q),l=n.map(Y=>Y.map(me=>me.q)),u=Y=>Je.INSTR_BASE+Y,d=Y=>Je.MEM_IN_BASE+Y,_=Y=>Je.ROM_IN_BASE+Y;s.setRegion(1);const p=u(12),f=u(13),h=u(14),g=u(15),m=s.not(p),v=s.not(f),M=s.not(h),S=s.not(g),w=u(10),y=u(11),B=s.not(w),x=s.not(y),P=u(8),k=u(9),T=s.not(P),A=s.not(k),L=u(0),F=u(1),N=u(2),D=u(3),C=s.not(L),O=s.not(F),R=s.not(N),j=s.not(D),q=(Y,me,Ke,ot)=>s.and(s.and(Y,me),s.and(Ke,ot)),Q=q(S,M,v,m),$=q(S,M,v,p),Z=q(S,M,f,m),se=q(S,M,f,p),ne=q(S,h,v,m),W=q(S,h,v,p),te=q(S,h,f,m),_e=q(S,h,f,p),fe=q(g,M,v,m),ce=q(g,M,v,p),G=q(g,M,f,m),Me=q(g,M,f,p),We=q(g,h,v,m),ye=q(g,h,v,p),tt=q(g,h,f,m),$e=q(g,h,f,p),Pt=s.and($e,q(j,R,O,C)),ss=s.and($e,q(j,R,O,L)),It=s.and($e,q(j,R,F,C)),At=s.and($e,q(j,R,F,L)),zt=s.and($e,q(j,N,O,C)),Yt=s.and($e,q(j,N,O,L)),Qt=s.and($e,q(j,N,F,C)),dt=i.qb,Bt=P,Ms=k,Jt=T,bn=A,rn=s.and(x,B),an=s.mux4(Bt,Jt,Ms,bn,r.q,r.qb,a.q,a.qb),Ns=s.and(s.and(tt,rn),an);s.setRegion(2);const nt=[],rt=[];for(let Y=0;Y<8;Y++)nt.push(s.mux4(w,B,y,x,o[0][Y],o[1][Y],o[2][Y],o[3][Y])),rt.push(s.mux4(P,T,k,A,o[0][Y],o[1][Y],o[2][Y],o[3][Y]));const _t=s.or(G,Me),vt=s.not(_t),Ps=[];for(let Y=0;Y<8;Y++)Ps.push(s.mux2(_t,vt,u(Y),rt[Y]));const tr=s.and(dt,s.or(fe,G)),ns=s.and(dt,s.or(ce,Me));s.setRegion(3);const ps=s.or(te,_e),Ws=s.not(ps),on=s.or(s.or(Z,_e),zt),Xt=s.not(on),hs=[],ms=[],rs=[],As=[],Vt=[];let Rt=on;for(let Y=0;Y<8;Y++){const me=nt[Y],Ke=s.mux2(ps,Ws,rt[Y],u(Y)),ot=s.not(Ke),Hs=s.mux2(on,Xt,Ke,ot),ks=s.xorA10(me,Hs),_n=s.xorA10(ks.xor,Rt),Gn=s.nand(ks.nandAB,_n.nandAB);hs.push(_n.xor),Vt.push(Gn),Rt=Gn;const Tr=s.not(ks.nandAB);ms.push(Tr),rs.push(ks.xor),As.push(s.or(me,Ke))}const Un=Rt,vn=[nt[1],nt[2],nt[3],nt[4],nt[5],nt[6],nt[7],Je.CONST0],fs=[Je.CONST0,nt[0],nt[1],nt[2],nt[3],nt[4],nt[5],nt[6]],Bs=s.or(s.or($,Z),te),gt=s.or(s.or(se,ne),W),Ut=s.or(fe,G),yn=s.not(ne),On=s.not(W),cn=s.not(gt),$r=s.not(Q),Sr=s.not(ss),Ln=s.not(It),Mr=s.not(At),Dn=s.not(Ut),Pr=s.not(Qt),gs=[];for(let Y=0;Y<8;Y++){let me=s.mux2(ne,yn,ms[Y],rs[Y]);me=s.mux2(W,On,me,As[Y]),me=s.mux2(gt,cn,hs[Y],me),me=s.mux2(Q,$r,me,u(Y)),me=s.mux2(ss,Sr,me,rt[Y]),me=s.mux2(It,Ln,me,vn[Y]),me=s.mux2(At,Mr,me,fs[Y]),me=s.mux2(Ut,Dn,me,d(Y)),me=s.mux2(Qt,Pr,me,_(Y)),gs.push(me)}const Zt=s.or(_e,zt),wn=s.not(Zt),pt=[];for(let Y=0;Y<8;Y++)pt.push(s.mux2(Zt,wn,gs[Y],hs[Y]));const un=s.or(s.or(s.or(pt[0],pt[1]),s.or(pt[2],pt[3])),s.or(s.or(pt[4],pt[5]),s.or(pt[6],pt[7]))),sr=s.not(un),Rs=s.and(dt,s.or(s.or(s.or(Q,Bs),s.or(gt,Zt)),s.or(s.or(Ut,Qt),s.or(ss,s.or(It,At))))),ln=s.not(Rs);s.wireLatchD(r,s.mux2(Rs,ln,r.q,sr));const Ar=s.and(dt,s.or(s.or(Bs,Zt),s.or(It,At))),nr=s.not(Ar);let xn=s.mux2(It,Ln,Un,nt[0]);xn=s.mux2(At,Mr,xn,nt[7]),s.wireLatchD(a,s.mux2(Ar,nr,a.q,xn)),s.wireLatchD(i,s.or(i.q,Yt));const zs=s.and(dt,s.or(s.or(s.or(Q,Bs),s.or(gt,Ut)),s.or(s.or(Qt,ss),s.or(It,At)))),Ht=[s.and(x,B),s.and(x,w),s.and(y,B),s.and(y,w)];for(let Y=0;Y<4;Y++){const me=s.and(zs,Ht[Y]),Ke=s.not(me);for(let ot=0;ot<8;ot++)s.wireLatchD(e[Y][ot],s.mux2(me,Ke,o[Y][ot],gs[ot]))}s.setRegion(4);const Gs=[];let Nn=Je.CONST1;for(let Y=0;Y<12;Y++){const me=s.xorA10(c[Y],Nn);Gs.push(me.xor),Nn=s.not(me.nandAB)}const Br=[];let qs=Je.CONST0;const Vs=u(7);for(let Y=0;Y<12;Y++){const me=Y<8?u(Y):Vs,Ke=s.xorA10(Gs[Y],me),ot=s.xorA10(Ke.xor,qs);Br.push(ot.xor),qs=s.nand(Ke.nandAB,ot.nandAB)}const as=s.or(We,ye),Wn=s.not(as),Rr=s.not(Ns),dn=s.not(Pt),zn=s.and(dt,s.not(Yt)),Er=s.not(zn);for(let Y=0;Y<12;Y++){let me=s.mux2(Ns,Rr,Gs[Y],Br[Y]);me=s.mux2(as,Wn,me,u(Y)),me=s.mux2(Pt,dn,me,l[0][Y]),s.wireLatchD(t[Y],s.mux2(zn,Er,c[Y],me))}const Es=s.and(dt,ye),Sn=s.and(dt,Pt),kr=s.not(Es),Ma=s.not(Sn);for(let Y=0;Y<4;Y++)for(let me=0;me<12;me++){const Ke=l[Y][me],ot=Y===0?Gs[me]:l[Y-1][me],Hs=Y<3?l[Y+1][me]:Je.CONST0;let ks=s.mux2(Es,kr,Ke,ot);ks=s.mux2(Sn,Ma,ks,Hs),s.wireLatchD(n[Y][me],ks)}return s.finalize({regQ:o,pcQ:c,stackQ:l,flagZ:r.q,flagC:a.q,flagHalt:i.q,memAddrWires:Ps,memDataWires:nt,memReadEnWire:tr,memWriteEnWire:ns,aluOutWires:gs,aluCarryWires:Vt})}const Ii=O_();class Cf{net;bus;romU11;ramJunctions;signals;pressures;cycles=0;lastFetchedWord=0;constructor(e,t=Ii){this.net=t,this.bus=Tl(e),this.romU11=new F_(this.bus.rom),this.ramJunctions=new I_,this.signals=new Uint8Array(t.totalSignals),this.pressures=new Float32Array(t.totalSignals),this.reset()}reset(){this.signals.fill(0),this.pressures.fill(0),this.signals[Je.CONST0]=0,this.signals[Je.CONST1]=1,this.signals[Je.PHI1]=0,this.signals[Je.PHI2]=0,this.bus.ram.fill(0),this.ramJunctions.reset(),this.bus.rxQueue.length=0,this.bus.txBuffer.length=0,this.bus.progAddr=0,this.bus.progHi=0,this.cycles=0,this.lastFetchedWord=0;for(let e=0;e<this.net.latches.length;e++){const t=this.net.latches[e];this.signals[t.sm]=1,this.signals[t.rm]=1,this.signals[t.qm]=0,this.signals[t.qmb]=1,this.signals[t.ss]=1,this.signals[t.rs]=1,this.signals[t.q]=0,this.signals[t.qb]=1}this.driveExternalWires(!1),this.evalCombinational(),this.settleLatches(0,0)}readBits(e){let t=0;for(let n=0;n<e.length;n++)this.signals[e[n]]&&(t|=1<<n);return t}writeExternalBits(e,t,n){for(let r=0;r<t;r++)this.signals[e+r]=n>>r&1}fetchWordJunction(e){const t=e&4095;return t<tn?this.romU11.readWord(t):t>=ma&&t<ma+wc?this.bus.progRam[t-ma]:61445}evalOne(e){const t=this.signals[this.net.inA[e]],n=this.signals[this.net.inB[e]],r=(t+n)/3;this.pressures[e]=r,this.signals[e]=r<.5?1:0}evalCombinational(){const e=this.net.combOrder,t=this.net.inA,n=this.net.inB,r=this.signals,a=this.pressures;for(let i=0;i<e.length;i++){const o=e[i],c=(r[t[o]]+r[n[o]])/3;a[o]=c,r[o]=c<.5?1:0}}settleLatches(e,t){this.signals[Je.PHI1]=e,this.signals[Je.PHI2]=t;const n=this.net.latches;for(let r=0;r<3;r++)for(let a=0;a<n.length;a++){const i=n[a];this.evalOne(i.sm),this.evalOne(i.rm),this.evalOne(i.qm),this.evalOne(i.qmb),this.evalOne(i.ss),this.evalOne(i.rs),this.evalOne(i.q),this.evalOne(i.qb)}}driveExternalWires(e){const t=this.readBits(this.net.pcQ),n=this.fetchWordJunction(t);this.lastFetchedWord=n,this.writeExternalBits(Je.INSTR_BASE,16,n);const r=this.readBits(this.net.regQ[2]),a=this.readBits(this.net.regQ[3]),i=this.fetchWordJunction((r&15)<<8|a)&255;this.writeExternalBits(Je.ROM_IN_BASE,8,i),this.evalCombinational();const o=this.readBits(this.net.memAddrWires),c=this.signals[this.net.memReadEnWire]===1;let l=0;c&&(o<ts?l=this.ramJunctions.readByte(o):l=Ho(this.bus,o,e)),this.writeExternalBits(Je.MEM_IN_BASE,8,l)}stepCycle(){if(!this.signals[this.net.flagHalt]){if(this.driveExternalWires(!0),this.evalCombinational(),this.signals[this.net.memWriteEnWire]===1){const e=this.readBits(this.net.memAddrWires),t=this.readBits(this.net.memDataWires);e<ts?this.ramJunctions.writeByte(e,t):$o(this.bus,e,t)}this.settleLatches(1,0),this.settleLatches(0,0),this.settleLatches(0,1),this.settleLatches(0,0),this.cycles++}}verifyAllJunctionsA10(){this.driveExternalWires(!1),this.evalCombinational(),this.settleLatches(0,0);let e=0,t=0;for(let r=Je.COUNT;r<this.net.totalSignals;r++){const a=this.signals[this.net.inA[r]],i=this.signals[this.net.inB[r]],o=(a+i)/3,c=o<.5?1:0,l=Math.abs(this.pressures[r]-o);l>e&&(e=l),this.signals[r]!==c&&t++}const n=this.ramJunctions.verifyAllRamLatchesA10();return{junctionCount:this.net.junctionCount+n.latchJunctions,maxPressureErr:e,mismatches:t,ramLatchMismatches:n.mismatches,passed:t===0&&n.passed&&e<1e-6}}snapshot(){return{regs:[this.readBits(this.net.regQ[0]),this.readBits(this.net.regQ[1]),this.readBits(this.net.regQ[2]),this.readBits(this.net.regQ[3])],pc:this.readBits(this.net.pcQ),stack:[this.readBits(this.net.stackQ[0]),this.readBits(this.net.stackQ[1]),this.readBits(this.net.stackQ[2]),this.readBits(this.net.stackQ[3])],z:this.signals[this.net.flagZ],c:this.signals[this.net.flagC],halt:this.signals[this.net.flagHalt],ram:this.ramJunctions.exportBytes(),cycles:this.cycles}}}class L_{worker=null;gpuKernel=null;preferGpuKernel=!1;pendingCommands=[];burstUntilMs=0;transcript="";listeners=new Set;telemetry={regs:[0,0,0,0],pc:0,z:0,c:0,halt:0,cycles:0,junctionCount:Ii.junctionCount,romFetchAddr:0,fetchedWord:0,ramAccessAddr:0,ramWasWrite:!1,bits:new Uint8Array(Ii.junctionCount),pressures:new Float32Array(Ii.junctionCount),ramBytes:new Uint8Array(240),version:0};setPreferGpuKernel(e){if(this.preferGpuKernel=e,!e&&!this.gpuKernel&&this.pendingCommands.length>0){const t=this.pendingCommands.splice(0);for(const n of t)this.submitCommandLine(n)}}attachGpuKernel(e){if(this.gpuKernel!==e&&(this.gpuKernel&&this.gpuKernel.setTxListener(void 0),this.gpuKernel=e,e&&(this.worker&&(this.worker.terminate(),this.worker=null),this.transcript="",this.listeners.forEach(t=>t("",!0)),e.setTxListener(t=>this.appendText(t)),e.reset(),this.triggerBurst(1800),this.pendingCommands.length>0))){const t=this.pendingCommands.splice(0);for(const n of t)this.submitCommandLine(n)}}hasGpuKernel(){return this.gpuKernel!==null}setPaused(e){this.worker?.postMessage({type:"setRunning",running:!e})}stopWorker(){this.worker&&(this.worker.terminate(),this.worker=null),this.pendingCommands=[],this.burstUntilMs=0}triggerBurst(e=1800){const t=performance.now()+e;t>this.burstUntilMs&&(this.burstUntilMs=t)}clearBurst(){this.burstUntilMs=0}isBurstActive(){return performance.now()<this.burstUntilMs}ensureStarted(){if(this.gpuKernel||this.worker||typeof Worker>"u")return;const e=new Worker(new URL("/visualizer/assets/aq8r.worker-CCd2X8_4.js",import.meta.url),{type:"module"});e.onmessage=t=>{const n=t.data;n.type==="clear"?(this.transcript="",this.listeners.forEach(r=>r("",!0))):n.type==="tx"?this.appendText(n.text):n.type==="telemetry"&&(this.telemetry={regs:n.regs,pc:n.pc,z:n.z,c:n.c,halt:n.halt,cycles:n.cycles,junctionCount:n.junctionCount,romFetchAddr:n.romFetchAddr??0,fetchedWord:n.fetchedWord??0,ramAccessAddr:n.ramAccessAddr??0,ramWasWrite:!!n.ramWasWrite,bits:n.bits,pressures:n.pressures,ramBytes:n.ramBytes??this.telemetry.ramBytes,version:this.telemetry.version+1})},this.worker=e}appendText(e){let t=this.transcript;for(let n=0;n<e.length;n++){const r=e[n];r==="\b"?t.length>0&&t[t.length-1]!==`
`&&(t=t.slice(0,-1)):t+=r}t.length>8e3&&(t=t.slice(-6e3)),this.transcript=t,this.listeners.forEach(n=>n(this.transcript,!1))}getTranscript(){return this.transcript}getTelemetry(){if(this.gpuKernel){const e=this.gpuKernel.getTelemetry();this.telemetry.regs=e.regs,this.telemetry.pc=e.pc,this.telemetry.z=e.z,this.telemetry.c=e.c,this.telemetry.halt=e.halt,this.telemetry.cycles=e.cycles,this.telemetry.junctionCount=this.gpuKernel.net?.totalJunctions??this.telemetry.junctionCount,this.telemetry.romFetchAddr=e.romFetchAddr,this.telemetry.fetchedWord=e.fetchedWord,this.telemetry.ramAccessAddr=e.ramAccessAddr,this.telemetry.ramWasWrite=e.ramWasWrite,this.telemetry.ramBytes=e.ramBytes,this.telemetry.version=e.cycles}return this.telemetry}subscribe(e){return this.listeners.add(e),e(this.transcript,!1),()=>{this.listeners.delete(e)}}sendRawKeys(e){if(this.gpuKernel){this.triggerBurst(1800),this.gpuKernel.enqueueRxText(e);return}this.triggerBurst(1800),this.ensureStarted(),this.setPaused(!1),this.worker?.postMessage({type:"rx",text:e})}submitCommandLine(e){const t=e.trim(),n=/^(?:run|asm)\s+(.+)$/i.exec(t),r=!n&&D_(t),a=n?n[1].trim():r?t:null,i=a!==null&&/^[0-9a-fA-F]{4}(\s+[0-9a-fA-F]{4})*$/.test(a);if(this.gpuKernel){if(this.triggerBurst(6e3),a!==null&&!i){try{const o=a.replace(/;\s*/g,`
`),c=P_(o,2048),l=Array.from(c.words);(l.length===0||l[l.length-1]!==61440)&&l.push(61440);const u=l.map(d=>d.toString(16).toUpperCase().padStart(4,"0")).join(" ");this.gpuKernel.enqueueRxText(`run ${u}
`)}catch(o){const c=o instanceof Error?o.message:String(o);this.appendText(`asm: ${c}
> `)}return}this.gpuKernel.enqueueRxText(`${e}
`);return}if(!this.gpuKernel&&this.preferGpuKernel){this.triggerBurst(6e3),this.pendingCommands.push(e);return}if(this.triggerBurst(6e3),this.ensureStarted(),this.setPaused(!1),a!==null&&!i){this.worker?.postMessage({type:"runAsm",source:a});return}this.worker?.postMessage({type:"rx",text:`${e}
`})}reset(){if(this.gpuKernel){this.transcript="",this.listeners.forEach(e=>e("",!0)),this.gpuKernel.reset(),this.triggerBurst(1800);return}this.triggerBurst(1800),this.ensureStarted(),this.setPaused(!1),this.worker?.postMessage({type:"reset"})}}function D_(s){return s?/^(LDI|ADD|SUB|AND|XOR|OR|ADDI|CMPI|LD|ST|LDR|STR|JMP|JAL|BEQ|BNE|BCS|BCC|RET|MOV|SHR|SHL|CMP|LDROM|HALT|NOP)\b/i.test(s):!1}const vi=new L_,N_="aquarius.substrate-capacity.v1",Wt=1024*1024,Ko=1024*Wt,Nt=4096,Xn=8192,ds=16*Wt,yr=2*Ko,iu=57.584962500721154,vo=56,yo=7,Fl=586,W_=28,Il=14064,Ul=16408,z_=1024,G_=24576,q_=28672,ou=216172782113783808n,Nr=41667,jo=51,V_=180737,yi=12,wo=1000000000000000n,Ol=50,H_=64,$_=8,Js=Object.freeze({maxStorageBuffersPerShaderStage:8,maxComputeWorkgroupStorageSize:4096,maxComputeInvocationsPerWorkgroup:256,maxBufferSize:16*Wt,maxStorageBufferBindingSize:16*Wt,maxComputeWorkgroupsPerDimension:1}),K_=131072,j_=2*Wt,Y_=64,Q_=.25,J_=4096,X_=256;class xo extends Error{code;details;constructor(e,t,n={}){super(`[${e}] ${t}`),this.name="SubstrateBudgetError",this.code=e,this.details=Object.freeze({...n})}}function Z_(s){if(!s.hasWebGpuDevice)return s.isReferenceOnly?"cpu-ir-reference":"cpu-fp32-particle";const e=(s.adapterDescription??"").toLowerCase(),t=(s.adapterArchitecture??"").toLowerCase();return!!s.isFallbackAdapter||e.includes("swiftshader")||e.includes("llvmpipe")||e.includes("software")||e.includes("microsoft basic render")||t.includes("swiftshader")||t.includes("llvmpipe")?"software-webgpu-fallback":"hardware-webgpu"}function Ui(s){if(!Number.isFinite(s)||s<=0)return 0n;const e=BigInt(Math.floor(s/4));return e<=0n?0n:32n*(5n*e-4n)}function ep(s){const e=[];return(!Number.isFinite(s.maxBufferSize)||s.maxBufferSize<Js.maxBufferSize)&&e.push(`maxBufferSize=${s.maxBufferSize} < required ${Js.maxBufferSize}`),(!Number.isFinite(s.maxStorageBufferBindingSize)||s.maxStorageBufferBindingSize<Js.maxStorageBufferBindingSize)&&e.push(`maxStorageBufferBindingSize=${s.maxStorageBufferBindingSize} < required ${Js.maxStorageBufferBindingSize}`),(!Number.isFinite(s.maxComputeWorkgroupsPerDimension)||s.maxComputeWorkgroupsPerDimension<Js.maxComputeWorkgroupsPerDimension)&&e.push(`maxComputeWorkgroupsPerDimension=${s.maxComputeWorkgroupsPerDimension} < required ${Js.maxComputeWorkgroupsPerDimension}`),typeof s.maxStorageBuffersPerShaderStage=="number"&&s.maxStorageBuffersPerShaderStage<Js.maxStorageBuffersPerShaderStage&&e.push(`maxStorageBuffersPerShaderStage=${s.maxStorageBuffersPerShaderStage} < required ${Js.maxStorageBuffersPerShaderStage}`),typeof s.maxComputeWorkgroupStorageSize=="number"&&s.maxComputeWorkgroupStorageSize<Js.maxComputeWorkgroupStorageSize&&e.push(`maxComputeWorkgroupStorageSize=${s.maxComputeWorkgroupStorageSize} < required ${Js.maxComputeWorkgroupStorageSize}`),typeof s.maxComputeInvocationsPerWorkgroup=="number"&&s.maxComputeInvocationsPerWorkgroup<Js.maxComputeInvocationsPerWorkgroup&&e.push(`maxComputeInvocationsPerWorkgroup=${s.maxComputeInvocationsPerWorkgroup} < required ${Js.maxComputeInvocationsPerWorkgroup}`),{ok:e.length===0,failures:e}}function La(s){return!Number.isFinite(s)||s<=0?0:Math.floor(s/Nt)*Nt}function tp(s){return typeof s.totalDeviceMemoryBytes=="number"&&Number.isFinite(s.totalDeviceMemoryBytes)&&s.totalDeviceMemoryBytes>0?{bytes:Math.floor(s.totalDeviceMemoryBytes),source:s.totalDeviceMemorySource??"caller-specified-budget"}:typeof s.navigatorDeviceMemoryGb=="number"&&Number.isFinite(s.navigatorDeviceMemoryGb)&&s.navigatorDeviceMemoryGb>0?{bytes:Math.floor(s.navigatorDeviceMemoryGb*Ko),source:"navigator.deviceMemory-approx"}:{bytes:2*Ko,source:"conservative-bootstrap"}}function sp(s){const{limits:e,calibration:t}=s;if(!Number.isFinite(t.windowMs)||t.windowMs<=0)throw new xo("INVALID_CALIBRATION",`Pass H calibration windowMs must be > 0, got ${t.windowMs}`,{windowMs:t.windowMs});if(!Number.isFinite(t.particlesProcessed)||t.particlesProcessed<0)throw new xo("INVALID_CALIBRATION",`Pass H calibration particlesProcessed must be >= 0, got ${t.particlesProcessed}`,{particlesProcessed:t.particlesProcessed});if(!Number.isFinite(t.junctionEvalsExecuted)||t.junctionEvalsExecuted<0)throw new xo("INVALID_CALIBRATION",`Pass H calibration junctionEvalsExecuted must be >= 0, got ${t.junctionEvalsExecuted}`,{junctionEvalsExecuted:t.junctionEvalsExecuted});const n=ep(e),r=s.packingMode??"full-state-56bit-7byte",a=r==="full-state-56bit-7byte",i=a?vo:32,o=a?yo:4,c=a?Fl:z_,l=a?Il:G_,u=a?Ul:q_,d=W_,_=Math.min(.75,Math.max(.05,s.safetyHeadroomFraction??Q_)),p=Math.max(0,Math.floor(s.sharedTablesBytes??j_)),f=Math.max(4096,Math.floor(s.perEngineControlBytes??K_)),h=Math.max(1,Math.floor(s.initialSlabPagesPerEngine??Y_)),g=f+h*u,m=tp(s),v=m.bytes,M=Math.floor(v*(1-_)),S=Math.max(0,M-p),w=s.backendTier==="hardware-webgpu"&&!s.isFallbackAdapter&&t.executedOnHardwareWebGpu,y=s.backendTier==="software-webgpu-fallback"||s.backendTier==="hardware-webgpu"&&!!s.isFallbackAdapter,B=w?J_:X_,x=Math.max(1,Math.floor(s.maxEnginesCap??B)),P=Math.max(0,Math.min(Math.floor(e.maxBufferSize),Math.floor(e.maxStorageBufferBindingSize))),k=Math.floor(P/u),T=La(k*Nt),A=Math.max(0,S-f),L=Math.floor(A/u),F=La(L*Nt),N=Math.min(yr,T,F),D=n.ok&&N>=ds,C=Math.floor(S/g),O=Math.max(0,Math.floor(e.maxComputeWorkgroupsPerDimension)),R=Math.max(0,Math.min(C,O,x)),j=Math.max(0,Math.min(R,Math.floor(s.activeEngines??0))),q=Math.max(0,Math.min(N,La(s.activeGuestRamBytes??0))),Q=Math.floor(N/Nt)*c,$=Math.floor(Math.max(0,S-R*f)/d),Z=R*(jo+Q),se=Math.max(0,Math.min($,Z)),ne=Math.ceil(q/Nt)*c,W=typeof s.activeAllocatedParticles=="number"&&Number.isFinite(s.activeAllocatedParticles)&&s.activeAllocatedParticles>=0?Math.min(se,Math.floor(s.activeAllocatedParticles)):Math.min(se,j*jo+(j>0?ne:0)),te=La(Math.floor(Math.max(0,S-R*f)/u)*Nt),_e=R>0?Math.min(N,La(Math.floor(te/R))):0,fe=N>0?BigInt(Nr)+Ui(N):0n,ce=R>0?BigInt(R)*(BigInt(Nr)+Ui(_e)):0n,G=j>0?BigInt(j)*BigInt(Nr)+Ui(q):0n,Me=t.windowMs/1e3,We=Math.max(1,Math.floor(t.calibratedEngines??1)),ye=Math.max(1,Math.floor(t.fp32OpsPerParticle??H_)),tt=Math.max(1,Math.floor(t.fp32OpsPerJunctionEval??$_)),$e=t.decodeMismatches===0&&(t.particlesProcessed>0||t.junctionEvalsExecuted>0),Pt=t.particlesProcessed/Me,ss=t.junctionEvalsExecuted/Me,At=(t.particlesProcessed*ye+t.junctionEvalsExecuted*tt)/Me,zt=At/We,Yt=$e?zt*R:0,Qt=BigInt(se)*BigInt(vo),dt=BigInt(se)*BigInt(yo),Bt=BigInt(se)*BigInt(yi)*wo,Ms=`CRT_transitions = N_max(${se}) * A17_channels(${yi}) * CRT_depth(10^15) = ${Bt.toString()}; usable_full_state = N_max(${se}) * 56 b/p (7 B/p) = ${dt.toString()} B; per_particle_alphabet = 2^54 * 12 = ${ou.toString()} states (57.585 b/p)`,Jt={encodedCrtDepth:wo,independentChannels:yi,researchBitsPerParticle:iu,usableFullStateBitsPerParticle:vo,usableFullStateBytesPerParticle:yo,perParticleStateAlphabet:ou,totalUsableFullStateBitsAtNMax:Qt,totalUsableFullStateBytesAtNMax:dt,crtEncodedTransitionsAtNMax:Bt,logicalDepthIsNotHardwareSpeedup:!0,encodedDepthIsNotCompressedRam:!0,formula:Ms},bn={eMax:`E_max = min(floor(netBudget(${S} B) / perEngineFootprint(${g} B))=${C}, maxWorkgroups(${O}), cap(${x})) = ${R}`,nMax:`N_max = min(floor((netBudget(${S} B) - E_max(${R}) * ctrl(${f} B)) / ${d} B/p)=${$}, E_max(${R}) * (51 + ${Q})=${Z}) = ${se}`,jMax:`J_max = E_max(${R}) * (RV32_core(${Nr}) + A13_ram(${_e} B)) = ${ce.toString()}`,maxGuestRamBytes:`R_max = min(RV32_arch(${yr} B), singleBufFloor(min(maxBufferSize=${e.maxBufferSize}, maxStorageBinding=${e.maxStorageBufferBindingSize}) / ${u} B/page * 4096)=${T} B, memFloor((netBudget=${S} - ctrl=${f}) / ${u} * 4096)=${F} B) = ${N} B`,measuredJePerSec:`measuredJePerSec = junctionEvals(${t.junctionEvalsExecuted}) / (windowMs(${t.windowMs}) / 1000) = ${ss.toFixed(2)} je/s`,derivedFlopsCeiling:`derivedFlopsCeiling = ((particles(${t.particlesProcessed})*${ye} + je(${t.junctionEvalsExecuted})*${tt}) / (${t.windowMs}/1000) / calEngines(${We})) * E_max(${R}) = ${Yt.toExponential(3)} FLOP/s`,potentialEncodedStateCapacity:Ms};return{schema:N_,backendTier:s.backendTier,isHardwareWebGpu:w,isSoftwareWebGpuFallback:y,deviceName:s.deviceName??"Unknown Compute Device",packingMode:r,bitsPerParticleResearch:iu,usablePayloadBitsPerParticle:i,usablePayloadBytesPerParticle:o,particlesPer4kPage:c,pageCoordBytes:l,pageBackingBytes:u,bytesPerParticleTotal:d,limits:e,limitValidation:n,totalDeviceMemoryBytes:v,totalDeviceMemorySource:m.source,safetyHeadroomFraction:_,usableDeviceMemoryBytes:M,sharedTablesBytes:p,netEnginePoolBudgetBytes:S,perEngineFootprintBytes:g,E_active:j,E_max:R,N_active:W,N_max:se,J_active:G,J_max:ce,primaryEngineMaxLogicalJunctions:fe,activeGuestRamBytes:q,maxGuestRamBytes:N,maxGuestRamFromSingleBufferBytes:T,maxGuestRamFromTotalMemoryBytes:F,canBootMinimumLinux:D,calibrationVerified:$e,calibrationWindowMs:t.windowMs,calibrationDecodeMismatches:t.decodeMismatches,measuredParticlesPerSec:Pt,measuredJePerSec:ss,measuredFlops:At,derivedFlopsCeiling:Yt,encodedCrtDepth:wo,independentA17Channels:yi,potentialEncodedStateCapacity:Jt,formulas:bn}}const cu="aquarius.bios-bootloader.v1",np="0 0 32 32",rp="M2.5 13.5 6.8 8.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5",ap="M2.5 23.5 6.8 18.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5",ip="M2.5 13.5 6.8 8.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5M2.5 23.5 6.8 18.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5",op="♒︎",cp=2.6,Ll=1400,up=Object.freeze({viewBox:np,path:ip,pathTop:rp,pathBottom:ap,strokeWidth:cp,unicode:op}),Yo=Object.freeze([Object.freeze({id:"softspace-pass-h-native",label:"Native Pass H / softerspace Cavity (draft-lmtlssss-softspace-03)",shortLabel:"Pass H / softerspace",description:"Primary native Pass H / softerspace 12-vessel particle circulation and Theorem A17/A18(c) quotient spine.",isa:"pass-h-native",builtin:!0,defaultRamBytes:ds,minRamBytes:65536,defaultImagePath:null,defaultDtbPath:null,supportsCustomDtb:!1,supportsInitrd:!1,coreLogicalJunctions:0}),Object.freeze({id:"linux-6.5.12-rv32ima",label:"Linux 6.5.12 RV32IMA on Particle Junctions",shortLabel:"Linux 6.5.12 RV32IMA",description:"Cold-boot Linux 6.5.12 RV32IMA kernel directly on Pass H GPU-private particle junctions.",isa:"rv32ima",builtin:!0,defaultRamBytes:ds,minRamBytes:ds,defaultImagePath:"/runtime/fixtures/boot/Image",defaultDtbPath:"/runtime/fixtures/boot/aquarius_16mb.dtb",supportsCustomDtb:!0,supportsInitrd:!0,coreLogicalJunctions:Nr}),Object.freeze({id:"aq8r-monitor",label:"AQ-8R 180,737-Junction Monitor",shortLabel:"AQ-8R Monitor",description:"Native 180,737-junction Theorem A10/A13 AQ-8R virtual computer monitor.",isa:"aq8r",builtin:!0,defaultRamBytes:ds,minRamBytes:65536,defaultImagePath:null,defaultDtbPath:null,supportsCustomDtb:!1,supportsInitrd:!1,coreLogicalJunctions:V_})]),lp=Object.freeze({id:"custom-sideload",label:"Custom OS Image (RV32IMA / Linux Sideload)",shortLabel:"Custom OS Sideload",description:"User-supplied RV32IMA flat binary or Linux Image + optional .dtb & initrd loaded directly into GPU-private particle buffers.",isa:"rv32ima",builtin:!1,defaultRamBytes:ds,minRamBytes:ds,defaultImagePath:null,defaultDtbPath:"/runtime/fixtures/boot/aquarius_16mb.dtb",supportsCustomDtb:!0,supportsInitrd:!0,coreLogicalJunctions:Nr}),dp=3490578157,uu=2147483648,_p=88298322,pp=[16,32,64,128,256,512,1024,2048];function lu(s,e){const t=BigInt(s.getUint32(e,!0)),n=BigInt(s.getUint32(e+4,!0));return t|n<<32n}function da(s,e,t){if(e<0||e+t.length>s.byteLength)return!1;for(let n=0;n<t.length;n++)if(s[e+n]!==t.charCodeAt(n))return!1;return!0}function du(s,e){const t=Math.min(s.byteLength,65536);for(let n=0;n<t;n++)if(s[n]!==e)return!1;if(s.byteLength<=t)return!0;for(let n=t;n<s.byteLength;n++)if(s[n]!==e)return!1;return!0}function _u(s){const e=Math.max(0,Math.floor(s)),t=Math.ceil(e/Nt),n=t*Fl;return{guestRamBytes:e,guestRamPages:t,requiredRamParticles:n,totalEngineParticles:jo+n,gpuCoordBytes:t*Il,gpuTotalBackingBytes:t*Ul,logicalA13RamJunctions:Ui(e)}}function hp(s,e=ds){const t=Math.min(yr,Math.floor(Math.max(0,s)/Nt)*Nt);if(t<e)return t>0?[t]:[];const n=[];for(const r of pp){const a=r*Wt;a>=e&&a<=t&&n.push(a)}if(n.length===0||n[n.length-1]!==t){const r=Math.floor(t/Wt)*Wt;r>=e&&!n.includes(r)&&n.push(r)}return n}function Qo(s,e,t=ds){const n=[],r=Math.min(yr,Math.max(0,e));return!Number.isSafeInteger(s)||s<t||s>r?n.push({code:"RAM_OUT_OF_RANGE",field:"ram",message:`Particle-backed RAM (${Math.round(s/Wt)} MiB) must be within ${Math.round(t/Wt)} MiB – ${Math.round(r/Wt)} MiB.`}):s%Nt!==0&&n.push({code:"RAM_NOT_PAGE_ALIGNED",field:"ram",message:`Particle-backed RAM (${s} B) must be a multiple of 4,096 B.`}),n}function mp(s,e={}){const t=[],n=[],r=s.byteLength,a=e.maxImageBytes??yr-Xn;if(r===0)return t.push({code:"EMPTY_IMAGE",field:"image",message:"Kernel image file is empty (0 bytes)."}),{ok:!1,format:"unknown",byteLength:0,warnings:n,errors:t};if(r<4)return t.push({code:"IMAGE_TOO_SMALL",field:"image",message:`Kernel image is only ${r} byte(s); RV32IMA requires at least one 4-byte instruction.`}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t};if(r>a)return t.push({code:"IMAGE_TOO_LARGE",field:"image",message:`Kernel image (${r.toLocaleString("en-US")} B) exceeds available guest particle RAM (${a.toLocaleString("en-US")} B).`}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t};if(r>=4&&s[0]===127&&s[1]===69&&s[2]===76&&s[3]===70){const u=r>4?s[4]:0,d=r>=20?s[18]|s[19]<<8:0,_=u===1&&d===243;return t.push({code:"UNSUPPORTED_ELF_BINARY",field:"image",message:_?"RV32 ELF executable detected; convert to a flat binary (`riscv32-unknown-elf-objcopy -O binary`) or supply a Linux RISC-V `Image`.":`Unsupported ELF binary (class=${u===2?"64-bit":u}, machine=${d}); Aquarius BIOS boots flat RV32IMA binaries or Linux RV32 Image files.`}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t}}const i=new DataView(s.buffer,s.byteOffset,s.byteLength),o=i.getUint32(0,!1),c=i.getUint32(0,!0);if(s[0]===77&&s[1]===90||o===4277009102||o===4277009103||o===3472551422||o===3489328638||o===3405691582||o===6386541||s[0]===80&&s[1]===75&&s[2]===3&&s[3]===4||da(s,0,"<!DOCTYPE")||da(s,0,"<!doctype")||da(s,0,"<html"))return t.push({code:"UNSUPPORTED_BINARY_FORMAT",field:"image",message:"File header matches a non-RISC-V executable or container (PE/Mach-O/WASM/ZIP/HTML). Supply a Linux RV32 `Image` or raw RV32IMA `.bin`."}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t};if(du(s,0))return t.push({code:"ALL_ZERO_IMAGE",field:"image",message:"Kernel image contains only zero bytes (no executable instructions)."}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t};if(du(s,255)||c===4294967295)return t.push({code:"UNPROGRAMMED_IMAGE",field:"image",message:"Kernel entry word is 0xffffffff (invalid/unprogrammed RISC-V instruction)."}),{ok:!1,format:"unknown",byteLength:r,warnings:n,errors:t};if(r>=64){const u=da(s,48,"RISCV")&&s[53]===0&&s[54]===0&&s[55]===0,d=i.getUint32(56,!0)===_p;if(u||d){const _=lu(i,8),p=lu(i,16);return p>BigInt(a)?(t.push({code:"INVALID_LINUX_IMAGE_HEADER",field:"image",message:`Linux RISC-V Image header declares image_size=${p.toString()} B, exceeding available guest RAM (${a} B).`}),{ok:!1,format:"linux-riscv-image",byteLength:r,warnings:n,errors:t}):_>BigInt(a)?(t.push({code:"INVALID_LINUX_IMAGE_HEADER",field:"image",message:`Linux RISC-V Image header declares text_offset=${_.toString()} B, exceeding available guest RAM (${a} B).`}),{ok:!1,format:"linux-riscv-image",byteLength:r,warnings:n,errors:t}):{ok:!0,format:"linux-riscv-image",byteLength:r,linuxHeader:{magic:u&&d?"RISCV+RSC05":u?"RISCV":"RSC05",textOffset:_,imageSize:p},warnings:n,errors:t}}}return r%4!==0&&n.push(`Raw RV32IMA binary length (${r} B) is not 4-byte aligned; tail bytes will be zero-padded in particle RAM.`),(c&3)!==3&&n.push(`Entry word 0x${c.toString(16).padStart(8,"0")} does not have standard 32-bit RV32IMA opcode bits [1:0]=11 (compressed RVC is not enabled in RV32IMA).`),{ok:!0,format:"raw-rv32ima-binary",byteLength:r,warnings:n,errors:t}}function fp(s){const e=[],t=s.byteLength;if(t<40)return e.push({code:"INVALID_DTB_BOUNDS",field:"dtb",message:`DTB is only ${t} bytes (minimum FDT header is 40 bytes).`}),{ok:!1,byteLength:t,totalSize:0,isAquariusCompatible:!1,hasMemory80000000Node:!1,errors:e};const n=new DataView(s.buffer,s.byteOffset,s.byteLength),r=n.getUint32(0,!1);if(r!==dp)return e.push({code:"INVALID_DTB_MAGIC",field:"dtb",message:`Invalid DTB magic 0x${r.toString(16).padStart(8,"0")} (expected 0xd00dfeed).`}),{ok:!1,byteLength:t,totalSize:0,isAquariusCompatible:!1,hasMemory80000000Node:!1,errors:e};const a=n.getUint32(4,!1),i=n.getUint32(8,!1),o=n.getUint32(12,!1),c=n.getUint32(32,!1),l=n.getUint32(36,!1);if(a>t||a<40||i<40||o<40||i+l>a||o+c>a)return e.push({code:"INVALID_DTB_BOUNDS",field:"dtb",message:`DTB section offsets/sizes exceed declared totalsize (${a} B).`}),{ok:!1,byteLength:t,totalSize:a,isAquariusCompatible:!1,hasMemory80000000Node:!1,errors:e};if(t+256>Xn)return e.push({code:"DTB_EXCEEDS_BOOT_RESERVE",field:"dtb",message:`DTB (${t} B) exceeds Aquarius ${Xn} B boot reserve (max ${Xn-256} B).`}),{ok:!1,byteLength:t,totalSize:a,isAquariusCompatible:!1,hasMemory80000000Node:!1,errors:e};const u=i+l,d=o+c,_=(v,M)=>{if(v>=M)return null;let S=v;for(;S<M&&s[S]!==0;)S++;if(S>=M)return null;let w="";for(let y=v;y<S;y++)w+=String.fromCharCode(s[y]);return{text:w,next:S+1}},p=[];let f=i,h=!1,g=!1,m=!1;for(;f+4<=u;){const v=n.getUint32(f,!1);if(f+=4,v===1){const M=_(f,u);if(!M){e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"Unterminated FDT node name in DTB structure block."});break}f=M.next+3&-4,p.push(M.text),p.length===2&&p[1]==="memory@80000000"&&(m=!0)}else if(v===2){if(p.length===0){e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"Unbalanced FDT_END_NODE token in DTB."});break}p.pop()}else if(v===3){if(f+8>u||p.length===0){e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"Truncated FDT_PROP header in DTB."});break}const M=n.getUint32(f,!1),S=n.getUint32(f+4,!1);if(f+=8,f+M>u||S>=c){e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"FDT_PROP payload or name offset out of bounds."});break}const w=_(o+S,d);if(!w){e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"Unterminated FDT property name in strings block."});break}if(p.length===1&&w.text==="compatible"){let y=f;for(;y<f+M;){const B=_(y,f+M);if(!B)break;B.text==="riscv-minimal-nommu"&&(g=!0),y=B.next}}f=f+M+3&-4}else{if(v===4)continue;if(v===9){h=!0;break}else{e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:`Unknown FDT structure token 0x${v.toString(16)}.`});break}}}return e.length===0&&(!h||p.length!==0)&&e.push({code:"INVALID_DTB_STRUCTURE",field:"dtb",message:"Incomplete FDT structure block (missing FDT_END or unclosed node)."}),{ok:e.length===0,byteLength:t,totalSize:a,isAquariusCompatible:g,hasMemory80000000Node:m,errors:e}}function gp(s,e=yr-Xn){const t=[],n=s.byteLength;if(n===0)return t.push({code:"EMPTY_INITRD",field:"initrd",message:"Initrd image is empty (0 bytes)."}),{ok:!1,format:null,byteLength:0,errors:t};if(n>e)return t.push({code:"INITRD_TOO_LARGE",field:"initrd",message:`Initrd (${n.toLocaleString("en-US")} B) exceeds available guest RAM (${e.toLocaleString("en-US")} B).`}),{ok:!1,format:null,byteLength:n,errors:t};let r="raw-ramdisk";return da(s,0,"070701")||da(s,0,"070702")?r="cpio-newc":n>=2&&s[0]===31&&s[1]===139?r="gzip":n>=4&&s[0]===40&&s[1]===181&&s[2]===47&&s[3]===253?r="zstd":n>=4&&s[0]===4&&s[1]===34&&s[2]===77&&s[3]===24?r="lz4":n>=6&&s[0]===253&&s[1]===55&&s[2]===122&&s[3]===88&&s[4]===90&&s[5]===0&&(r="xz"),{ok:!0,format:r,byteLength:n,errors:t}}function wi(s,e){const t=e.minRamBytes??ds,n=Qo(e.configuredRamBytes,e.maxGuestRamBytes,t),r=n.length===0,a=Math.max(0,e.configuredRamBytes-Xn),i=mp(s.imageBytes,{maxImageBytes:a}),o=s.dtbBytes?fp(s.dtbBytes):null,c=s.initrdBytes?gp(s.initrdBytes,a):null,l=[...n,...i.errors,...o?o.errors:[],...c?c.errors:[]],u=[...i.warnings],d=s.imageBytes.byteLength+Xn+(s.initrdBytes?s.initrdBytes.byteLength:0);return r&&d>e.configuredRamBytes&&l.push({code:"BUNDLE_EXCEEDS_CONFIGURED_RAM",field:"bundle",message:`Combined kernel + boot reserve + initrd (${d.toLocaleString("en-US")} B) exceeds configured particle-backed RAM (${e.configuredRamBytes.toLocaleString("en-US")} B).`}),{ok:l.length===0,image:i,dtb:o,initrd:c,ramValid:r,totalPayloadBytes:d,configuredRamBytes:e.configuredRamBytes,maxGuestRamBytes:e.maxGuestRamBytes,errors:l,warnings:u}}function ta(s){return s==="custom-sideload"?lp:Yo.find(t=>t.id===s)??Yo[0]}class bp{state="SPLASH";splashWindowMs;splashElapsedMs=0;selectedTargetId;configuredRamBytes;maxGuestRamBytes;substrateEnvelope;customBundle=null;customValidation=null;activeBootPlan=null;lastError=null;bootLog=[];listeners=new Set;constructor(e={}){this.splashWindowMs=Math.max(0,Math.floor(e.splashWindowMs??Ll)),this.selectedTargetId=e.defaultTargetId??"softspace-pass-h-native",this.substrateEnvelope=e.substrateEnvelope??null;const t=e.maxGuestRamBytes??e.substrateEnvelope?.maxGuestRamBytes??ds;this.maxGuestRamBytes=Math.min(yr,Math.max(ds,Math.floor(t/Nt)*Nt));const n=e.initialRamBytes??ds;this.configuredRamBytes=Math.min(this.maxGuestRamBytes,Math.max(ds,Math.floor(n/Nt)*Nt)),this.appendLog(`Aquarius BIOS v1.0 initialized — splash window ${this.splashWindowMs} ms (F2/B: BIOS Setup, Enter: instant boot)`)}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}emit(){const e=this.getSnapshot();for(const t of this.listeners)t(e)}appendLog(e){this.bootLog.push(e),this.bootLog.length>64&&this.bootLog.shift()}setSubstrateEnvelope(e){return this.substrateEnvelope=e,e.maxGuestRamBytes>0&&(this.maxGuestRamBytes=Math.min(yr,Math.floor(e.maxGuestRamBytes/Nt)*Nt),this.configuredRamBytes>this.maxGuestRamBytes&&(this.configuredRamBytes=this.maxGuestRamBytes)),this.customBundle&&(this.customValidation=wi(this.customBundle,{configuredRamBytes:this.configuredRamBytes,maxGuestRamBytes:this.maxGuestRamBytes})),this.appendLog(`Layer-0 substrate probed: ${e.deviceName} · E_max=${e.E_max} · R_max=${Math.round(e.maxGuestRamBytes/Wt)} MiB · CRT=10^15`),this.emit(),this.getSnapshot()}advanceSplash(e){if(this.state!=="SPLASH")return this.getSnapshot();const t=Number.isFinite(e)?Math.max(0,e):0;return this.splashElapsedMs=Math.min(this.splashWindowMs,this.splashElapsedMs+t),this.splashElapsedMs>=this.splashWindowMs?this.beginLoad():(this.emit(),this.getSnapshot())}handleKey(e){if(this.state==="SPLASH"){if(e==="F2"||e==="b"||e==="B")return this.enterBiosMenu(),!0;if(e==="Enter")return this.skipSplashAndBoot(),!0}return!1}enterBiosMenu(){return this.state!=="SPLASH"&&this.state!=="RUNNING"&&this.state!=="BIOS_MENU"?(this.lastError={code:"INVALID_STATE_TRANSITION",field:"state",message:`Cannot enter BIOS_MENU from state ${this.state}.`},this.emit(),this.getSnapshot()):(this.state="BIOS_MENU",this.lastError=null,this.appendLog("Entered Aquarius BIOS Setup · Boot Target & OS Sideloading"),this.emit(),this.getSnapshot())}skipSplashAndBoot(){return this.state!=="SPLASH"?this.getSnapshot():(this.splashElapsedMs=this.splashWindowMs,this.appendLog("Splash skipped via Enter — proceeding to image load."),this.beginLoad())}selectTarget(e){this.selectedTargetId=e,this.lastError=null;const t=ta(e);return this.appendLog(`Selected boot target: ${t.label}`),this.emit(),this.getSnapshot()}setConfiguredRamBytes(e){const t=ta(this.selectedTargetId),n=Qo(e,this.maxGuestRamBytes,t.minRamBytes);return n.length>0?(this.lastError=n[0],this.emit(),this.getSnapshot()):(this.configuredRamBytes=e,this.lastError=null,this.customBundle&&(this.customValidation=wi(this.customBundle,{configuredRamBytes:this.configuredRamBytes,maxGuestRamBytes:this.maxGuestRamBytes})),this.appendLog(`Configured initial particle-backed RAM: ${Math.round(e/Wt)} MiB`),this.emit(),this.getSnapshot())}attachCustomOsBundle(e){this.customBundle=e;const t=wi(e,{configuredRamBytes:this.configuredRamBytes,maxGuestRamBytes:this.maxGuestRamBytes});return this.customValidation=t,t.ok?(this.selectedTargetId="custom-sideload",this.lastError=null,this.appendLog(`Validated custom OS sideload: ${e.imageName} (${t.image.format}, ${e.imageBytes.byteLength.toLocaleString("en-US")} B)`)):(this.lastError=t.errors[0]??null,this.appendLog(`Custom OS sideload rejected: ${this.lastError?.message??"validation failed"}`)),this.emit(),t}clearCustomOsBundle(){return this.customBundle=null,this.customValidation=null,this.selectedTargetId==="custom-sideload"&&(this.selectedTargetId="softspace-pass-h-native"),this.lastError=null,this.emit(),this.getSnapshot()}beginLoad(){if(this.state!=="SPLASH"&&this.state!=="BIOS_MENU")return this.lastError={code:"INVALID_STATE_TRANSITION",field:"state",message:`Cannot transition to LOAD_IMAGE from state ${this.state}.`},this.emit(),this.getSnapshot();const e=ta(this.selectedTargetId),t=Qo(this.configuredRamBytes,this.maxGuestRamBytes,e.minRamBytes);if(t.length>0)return this.state="BIOS_MENU",this.lastError=t[0],this.emit(),this.getSnapshot();if(this.selectedTargetId==="custom-sideload"){if(!this.customBundle)return this.state="BIOS_MENU",this.lastError={code:"MISSING_CUSTOM_IMAGE",field:"image",message:"Select an RV32IMA binary or Linux Image file before booting Custom OS Sideload."},this.emit(),this.getSnapshot();const a=wi(this.customBundle,{configuredRamBytes:this.configuredRamBytes,maxGuestRamBytes:this.maxGuestRamBytes});if(this.customValidation=a,!a.ok)return this.state="BIOS_MENU",this.lastError=a.errors[0],this.emit(),this.getSnapshot()}const n=this.customBundle?.initrdBytes,r=this.selectedTargetId==="custom-sideload"&&n?uu+Math.floor((this.configuredRamBytes-Xn-n.byteLength)/Nt)*Nt:null;return this.activeBootPlan={schema:cu,target:e,configuredRamBytes:this.configuredRamBytes,maxGuestRamBytes:this.maxGuestRamBytes,ramFootprint:_u(this.configuredRamBytes),customBundle:this.selectedTargetId==="custom-sideload"?this.customBundle:null,validation:this.selectedTargetId==="custom-sideload"?this.customValidation:null,loadAddressPhys:uu,dtbReserveBytes:Xn,initrdLoadAddressPhys:r},this.state="LOAD_IMAGE",this.lastError=null,this.appendLog(`Loading ${e.shortLabel} into ${Math.round(this.configuredRamBytes/Wt)} MiB GPU-private particle pool...`),this.emit(),this.getSnapshot()}markBootingOnParticles(e){return this.state!=="LOAD_IMAGE"?(this.lastError={code:"INVALID_STATE_TRANSITION",field:"state",message:`Cannot transition to BOOT_ON_PARTICLES from state ${this.state}.`},this.emit(),this.getSnapshot()):(this.state="BOOT_ON_PARTICLES",this.lastError=null,this.appendLog(e??`Cold reset complete — booting ${ta(this.selectedTargetId).shortLabel} on Pass H particle junctions.`),this.emit(),this.getSnapshot())}markRunning(e){return this.state!=="BOOT_ON_PARTICLES"?(this.lastError={code:"INVALID_STATE_TRANSITION",field:"state",message:`Cannot transition to RUNNING from state ${this.state}.`},this.emit(),this.getSnapshot()):(this.state="RUNNING",this.lastError=null,this.appendLog(e??`${ta(this.selectedTargetId).shortLabel} running live on GPU particle substrate.`),this.emit(),this.getSnapshot())}failLoad(e,t="INVALID_STATE_TRANSITION"){return this.state="BIOS_MENU",this.lastError={code:t,field:"bundle",message:e},this.appendLog(`Boot halted (${t}): ${e}`),this.emit(),this.getSnapshot()}reboot(e=!1){return this.splashElapsedMs=0,this.activeBootPlan=null,this.lastError=null,this.state=e?"BIOS_MENU":"SPLASH",this.appendLog(e?"Rebooted into Aquarius BIOS Setup.":"Cold reboot to Aquarius BIOS splash."),this.emit(),this.getSnapshot()}getSnapshot(){const e=ta(this.selectedTargetId),t=Math.max(0,this.splashWindowMs-this.splashElapsedMs),n=this.splashWindowMs>0?Math.min(1,Math.max(0,this.splashElapsedMs/this.splashWindowMs)):1,r=hp(this.maxGuestRamBytes,e.minRamBytes);return{schema:cu,state:this.state,splashWindowMs:this.splashWindowMs,splashElapsedMs:this.splashElapsedMs,splashRemainingMs:t,splashProgress01:n,glyph:up,promptHint:"Press F2 / B for BIOS · Enter to boot now",selectedTargetId:this.selectedTargetId,selectedTarget:e,builtinTargets:Yo,configuredRamBytes:this.configuredRamBytes,minRamBytes:e.minRamBytes,maxGuestRamBytes:this.maxGuestRamBytes,ramOptionsBytes:r,ramFootprint:_u(this.configuredRamBytes),customBundle:this.customBundle,customValidation:this.customValidation,activeBootPlan:this.activeBootPlan,lastError:this.lastError,bootLog:[...this.bootLog],substrateSummary:this.substrateEnvelope?{backendTier:this.substrateEnvelope.backendTier,isHardwareWebGpu:this.substrateEnvelope.isHardwareWebGpu,deviceName:this.substrateEnvelope.deviceName,E_max:this.substrateEnvelope.E_max,N_max:this.substrateEnvelope.N_max,maxGuestRamBytes:this.substrateEnvelope.maxGuestRamBytes,measuredJePerSec:this.substrateEnvelope.measuredJePerSec,derivedFlopsCeiling:this.substrateEnvelope.derivedFlopsCeiling,encodedCrtDepth:this.substrateEnvelope.encodedCrtDepth}:null}}}const Dl=`// ============================================================================
// Aquarius Wave 007 — WebGPU WGSL RV32IMA GPU-Private Particle Compute Kernels
// Codec Family: Pass H (v2 EFT 57.585 b/p, 5D local+ring, 1 particle/32-bit word)
//
// Standard WebGPU 1.0 WGSL (zero extensions required; <= 8 storage buffers;
// 4,004 B workgroup shared SRAM <= 16,384 B minimum; Tint uniformity compliant).
//
// Reuses exact math & architecture from:
//   - runtime/kernels/wgsl/pass_h.wgsl (ChebEntryH, EFT TwoProd+FastTwoSum, Z/12)
//   - runtime/kernels/metal/rv32_particle_metal.metal & cuda/rv32_particle_cuda.cuh
//   - runtime/fixtures/rv32-ir (aquarius.rv32ima-ir.v1: 41,667 core junctions,
//     28,699 combinational NAND gates across 148+271+84 levels, 1,621 AQ-8R latches)
//   - Theorem A13 bitsliced 32 x U_n addressed-path MUX tree over GPU-private pages
// ============================================================================

const WG_SIZE: u32 = 256u;
const RV32_RAM_BASE_U: u32 = 0x80000000u;
const RV32_UART_BASE_U: u32 = 0x10000000u;
const RV32_PAGE_WORDS_U: u32 = 1024u;
const RV32_PAGE_SHIFT_U: u32 = 10u;
const RV32_PAGE_MASK_U: u32 = 1023u;
const RV32_UNALLOC_PAGE_U: u32 = 0xFFFFFFFFu;
const RV32_CORE_SLOT_BASE: u32 = 0x70000000u;
const RV32_UART_BUF_CAP: u32 = 4096u;
const RV32_LATCH_WORDS_U: u32 = 51u;
const RV32_TG_SIG_WORDS: u32 = 1001u; // 32,032 bits >= 32,010 compacted wires (4,004 B SRAM)

const RV32_STATUS_OK: u32 = 0u;
const RV32_STATUS_POOL_EXHAUSTED: u32 = 1u;
const RV32_STATUS_RAM_OOB: u32 = 2u;
const RV32_STATUS_UART_TX_FULL: u32 = 3u;
const RV32_STATUS_SYSCON_STOP: u32 = 4u;
const RV32_STATUS_PROMPT_REACHED: u32 = 5u;

// BusyBox root shell prompt 4-byte signatures: "~ # " and "/ # "
const PROMPT_TILDE_HASH: u32 = 0x7e202320u;
const PROMPT_SLASH_HASH: u32 = 0x2f202320u;

// Pass H constants (exact match to pass_h.wgsl & particles_pass_h.cu)
const A_MIN: f32 = 0.12;
const A_MAX: f32 = 0.40;
const TAU_OVER_2_32_F: f32 = 1.46291811997656396e-09;
const TAN15_F: f32 = 0.26794919243112270647;
const TAN75_F: f32 = 3.73205080756887729353;
const W_HALF: u32 = 1024u;
const SWIRL_U32_DT: u32 = 28633115u;
const TAB_PSI_U32_OFF: u32 = 4096u; // 1024 entries * 4 u32

struct Rv32GpuConfig {
    dims0: vec4<u32>,   // x=total_signals, y=total_latches, z=latch_words, w=erasure_mode
    dims1: vec4<u32>,   // x=num_levels_fetch, y=num_levels_pre, z=num_levels_post, w=pad
    mem0: vec4<u32>,    // x=ram_addr_bits, y=ram_words, z=ram_bytes, w=num_guest_pages
    mem1: vec4<u32>,    // x=pool_capacity_pages, y=core_struct_evals, z=core_relax_evals, w=evals_per_word_read
    ir_off0: vec4<u32>, // x=gates_fetch_off, y=levels_fetch_off, z=gates_pre_off, w=levels_pre_off
    ir_off1: vec4<u32>, // x=gates_post_off, y=levels_post_off, z=latches_off, w=pad
    ext0: vec4<u32>,    // x=const0, y=const1, z=phi1, w=phi2
    ext1: vec4<u32>,    // x=instr_base, y=mem_in_base, z=meip, w=pad
    bus0: vec4<u32>,    // x=need_fetch, y=mem_read_ram, z=mem_read_uart, w=mem_write_ram
    bus1: vec4<u32>,    // x=mem_write_uart, y=mem_write_syscon, z=mem_size0, w=mem_size1
    bus2: vec4<u32>,    // x=m_active, y=pc_latch_offset, z=regs_latch_offset, w=priv_latch_offset
    arch0: vec4<u32>,   // x=wfi_off, y=mstatus_mie, z=mstatus_mpie, w=mstatus_mpp
    arch1: vec4<u32>,   // x=mie_msie, y=mie_mtie, z=mie_meie, w=mtvec_base_off
    arch2: vec4<u32>,   // x=mtvec_base_width, y=mtvec_mode_off, z=mcounteren_off, w=mcounteren_width
    arch3: vec4<u32>,   // x=mcountinhibit_cy, y=mcountinhibit_ir, z=mscratch_off, w=mepc_off
    arch4: vec4<u32>,   // x=mepc_width, y=mcause_off, z=mtval_off, w=mcycle_off
    arch5: vec4<u32>,   // x=minstret_off, y=mtime_off, z=mtimecmp_off, w=msip_off
    arch6: vec4<u32>,   // x=lr_valid_off, y=lr_addr_off, z=lr_addr_width, w=pad
    bus_mem_addr: array<vec4<u32>, 8>,
    bus_mem_wdata: array<vec4<u32>, 8>,
}

struct PassHUniforms {
    poly_om_0_3: vec4<f32>,
    poly_om_4_r: vec4<f32>,      // x=poly_om[4], y=r_mid, z=inv_r_half, w=0
    scales_th_0_3: vec4<f32>,    // th {s2, s3, s5, s6}
    scales_th4_psi02: vec4<f32>, // x=th_sd0, y=psi_s2, z=psi_s3, w=psi_s5
    scales_psi34: vec4<f32>,     // x=psi_s6, y=psi_sd0, z=0, w=0
    v_xring: array<vec4<f32>, 3>,
    v_yring: array<vec4<f32>, 3>,
    params: vec4<u32>,           // x=Bp, y=Bl, z=Ks, w=use_vessel
    op_params: vec4<u32>,        // per-dispatch operation parameters
}

struct ParticleWordH {
    xv: f32,
    yv: f32,
    zv: f32,
    xr: f32,
    yr: f32,
    step: u32,
}

struct LocalParticleStateH {
    kp: u32,
    kl: u32,
    sh: u32,
    sec: u32,
}

struct LocalCoords5DH {
    xv: f32,
    yv: f32,
    zv: f32,
    xr: f32,
    yr: f32,
}

struct Rv32GpuState {
    max_instructions: u32,
    max_cycles: u32,
    stop_on_syscon: u32,
    stop_on_prompt: u32,
    reset_entry_pc: u32,
    reset_dtb_pa: u32,
    has_linux_dtb: u32,
    batch_instructions: u32,
    batch_cycles: u32,
    status_code: u32,
    fault_addr: u32,
    step_counter: u32,
    allocated_pages: u32,
    dirty_pages: u32,
    ext_meip: u32,
    uart_rx_valid: u32,
    uart_rx_byte: u32,
    uart_rx_head: u32,
    uart_rx_tail: u32,
    uart_tx_valid: u32,
    uart_tx_byte: u32,
    uart_tx_count: u32,
    syscon_written: u32,
    syscon_val: u32,
    insn_cyc_carry: u32,
    uart_tail4: u32,
    uart_nl_hist: u32,
    uart_prev_nl: u32,
    prompt_detected: u32,
    state_mutation_seq: u32,

    total_cycles_lo: u32,
    total_cycles_hi: u32,
    total_instructions_lo: u32,
    total_instructions_hi: u32,
    total_core_structural_evals_lo: u32,
    total_core_structural_evals_hi: u32,
    total_core_relax_evals_lo: u32,
    total_core_relax_evals_hi: u32,
    core_particle_encode_ops_lo: u32,
    core_particle_encode_ops_hi: u32,
    core_particle_decode_ops_lo: u32,
    core_particle_decode_ops_hi: u32,
    core_discarded_bits_lo: u32,
    core_discarded_bits_hi: u32,
    mem_total_word_reads_lo: u32,
    mem_total_word_reads_hi: u32,
    mem_total_word_writes_lo: u32,
    mem_total_word_writes_hi: u32,
    mem_total_junction_evals_lo: u32,
    mem_total_junction_evals_hi: u32,
    mem_particle_encode_ops_lo: u32,
    mem_particle_encode_ops_hi: u32,
    mem_particle_decode_ops_lo: u32,
    mem_particle_decode_ops_hi: u32,
    mem_particle_roundtrip_ops_lo: u32,
    mem_particle_roundtrip_ops_hi: u32,
    mem_discarded_bits_lo: u32,
    mem_discarded_bits_hi: u32,
    mem_retained_ancilla_bits_lo: u32,
    mem_retained_ancilla_bits_hi: u32,

    last_core_coords_0: f32,
    last_core_coords_1: f32,
    last_core_coords_2: f32,
    last_core_coords_3: f32,
    last_core_coords_4: f32,
    last_core_coords_5: f32,
    last_core_coord_len: u32,
    pad_tail: u32,
}

// Group 0: Core machine bindings (2 uniform + 7 storage = 7 storage <= 8 limit)
@group(0) @binding(0) var<uniform> cfg: Rv32GpuConfig;
@group(0) @binding(1) var<uniform> hp: PassHUniforms;
@group(0) @binding(2) var<storage, read> ir_tables: array<u32>;
@group(0) @binding(3) var<storage, read> geom_tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> core_coords: array<ParticleWordH>;
@group(0) @binding(5) var<storage, read_write> page_meta: array<u32>;
@group(0) @binding(6) var<storage, read_write> ram_pool: array<ParticleWordH>;
@group(0) @binding(7) var<storage, read_write> uart_io: array<u32>;
@group(0) @binding(8) var<storage, read_write> st: Rv32GpuState;

// Group 1: Host transfer staging buffer (total storage <= 8 limit)
@group(1) @binding(0) var<storage, read_write> transfer_buf: array<u32>;

// On-chip bit-packed signal SRAM (4,004 B) + uniform control scalars
var<workgroup> tg_sig: array<atomic<u32>, 1001>;
var<workgroup> tg_bus_addr: u32;
var<workgroup> tg_bus_size: u32;
var<workgroup> tg_done: u32;
var<workgroup> tg_abort_cycle: u32;
var<workgroup> tg_base_step: u32;

// ============================================================================
// 64-bit Counter Helpers (Exact Lo/Hi u32 Arithmetic)
// ============================================================================
fn add_u64_pair(lo: u32, hi: u32, delta: u32) -> vec2<u32> {
    let next_lo: u32 = lo + delta;
    let carry: u32 = select(0u, 1u, next_lo < lo);
    return vec2<u32>(next_lo, hi + carry);
}

fn inc_total_cycles(delta: u32) {
    let v = add_u64_pair(st.total_cycles_lo, st.total_cycles_hi, delta);
    st.total_cycles_lo = v.x; st.total_cycles_hi = v.y;
}
fn inc_total_instructions(delta: u32) {
    let v = add_u64_pair(st.total_instructions_lo, st.total_instructions_hi, delta);
    st.total_instructions_lo = v.x; st.total_instructions_hi = v.y;
}
fn inc_core_structural_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_structural_evals_lo, st.total_core_structural_evals_hi, delta);
    st.total_core_structural_evals_lo = v.x; st.total_core_structural_evals_hi = v.y;
}
fn inc_core_relax_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_relax_evals_lo, st.total_core_relax_evals_hi, delta);
    st.total_core_relax_evals_lo = v.x; st.total_core_relax_evals_hi = v.y;
}
fn inc_core_encode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_encode_ops_lo, st.core_particle_encode_ops_hi, delta);
    st.core_particle_encode_ops_lo = v.x; st.core_particle_encode_ops_hi = v.y;
}
fn inc_core_decode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_decode_ops_lo, st.core_particle_decode_ops_hi, delta);
    st.core_particle_decode_ops_lo = v.x; st.core_particle_decode_ops_hi = v.y;
}
fn inc_core_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.core_discarded_bits_lo, st.core_discarded_bits_hi, delta);
    st.core_discarded_bits_lo = v.x; st.core_discarded_bits_hi = v.y;
}
fn inc_mem_word_reads(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_reads_lo, st.mem_total_word_reads_hi, delta);
    st.mem_total_word_reads_lo = v.x; st.mem_total_word_reads_hi = v.y;
}
fn inc_mem_word_writes(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_writes_lo, st.mem_total_word_writes_hi, delta);
    st.mem_total_word_writes_lo = v.x; st.mem_total_word_writes_hi = v.y;
}
fn inc_mem_junction_evals(delta: u32) {
    let v = add_u64_pair(st.mem_total_junction_evals_lo, st.mem_total_junction_evals_hi, delta);
    st.mem_total_junction_evals_lo = v.x; st.mem_total_junction_evals_hi = v.y;
}
fn inc_mem_encode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_encode_ops_lo, st.mem_particle_encode_ops_hi, delta);
    st.mem_particle_encode_ops_lo = v.x; st.mem_particle_encode_ops_hi = v.y;
}
fn inc_mem_decode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_decode_ops_lo, st.mem_particle_decode_ops_hi, delta);
    st.mem_particle_decode_ops_lo = v.x; st.mem_particle_decode_ops_hi = v.y;
}
fn inc_mem_roundtrip_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_roundtrip_ops_lo, st.mem_particle_roundtrip_ops_hi, delta);
    st.mem_particle_roundtrip_ops_lo = v.x; st.mem_particle_roundtrip_ops_hi = v.y;
}
fn inc_mem_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.mem_discarded_bits_lo, st.mem_discarded_bits_hi, delta);
    st.mem_discarded_bits_lo = v.x; st.mem_discarded_bits_hi = v.y;
}
fn inc_mem_retained_bits(delta: u32) {
    let v = add_u64_pair(st.mem_retained_ancilla_bits_lo, st.mem_retained_ancilla_bits_hi, delta);
    st.mem_retained_ancilla_bits_lo = v.x; st.mem_retained_ancilla_bits_hi = v.y;
}

// ============================================================================
// Theorem A13 Exact Bitsliced 32 x U_n Addressed-Path MUX Tree
// ============================================================================
fn a13_mux4_bitsliced(s_mask: u32, x0: u32, x1: u32) -> u32 {
    let not_s: u32 = ~(s_mask & s_mask);
    let g0: u32 = ~(x0 & not_s);
    let g1: u32 = ~(x1 & s_mask);
    return ~(g0 & g1);
}

fn a13_addressed_mux_tree(word_idx: u32, addr_bits: u32, sel_leaf: u32, sib_leaf: u32) -> u32 {
    let s0: bool = (word_idx & 1u) != 0u;
    let s0_mask: u32 = select(0u, 0xFFFFFFFFu, s0);
    var cur: u32 = select(
        a13_mux4_bitsliced(s0_mask, sel_leaf, sib_leaf),
        a13_mux4_bitsliced(s0_mask, sib_leaf, sel_leaf),
        s0
    );
    for (var lvl: u32 = 1u; lvl < addr_bits; lvl = lvl + 1u) {
        let s: bool = ((word_idx >> lvl) & 1u) != 0u;
        let s_mask: u32 = select(0u, 0xFFFFFFFFu, s);
        cur = select(
            a13_mux4_bitsliced(s_mask, cur, 0u),
            a13_mux4_bitsliced(s_mask, 0u, cur),
            s
        );
    }
    return cur;
}

// ============================================================================
// Pass H Exact EFT Codec (reused verbatim from runtime/kernels/wgsl/pass_h.wgsl)
// ============================================================================
fn rsqrt_nr(x: f32) -> f32 {
    let y: f32 = inverseSqrt(x);
    return fma(y, fma(-0.5 * x, y * y, 0.5), y);
}

fn sincos_u32_exact(t_u: u32) -> vec2<f32> {
    let q: u32 = (t_u + 0x20000000u) >> 30u;
    let oct_i: i32 = bitcast<i32>(t_u - (q << 30u));
    let r: f32 = f32(oct_i) * TAU_OVER_2_32_F;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var s_out: f32 = select(s0, c0, (q & 1u) != 0u);
    var c_out: f32 = select(c0, -s0, (q & 1u) != 0u);
    if ((q & 2u) != 0u) {
        s_out = -s_out;
        c_out = -c_out;
    }
    return vec2<f32>(s_out, c_out);
}

fn atan2_u32_from_invnorm(y: f32, x: f32, inv_norm: f32) -> u32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mn: f32 = min(ax, ay) * inv_norm;
    let s: f32 = mn * mn;
    var r: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    r = fma(r, s, 5.347457200e+07);
    r = fma(r, s, 1.081940600e+07);
    r = fma(r, s, 3.187889800e+07);
    r = fma(r, s, 5.117748800e+07);
    r = fma(r, s, 1.139297760e+08);
    r = fma(r, s, 6.835652480e+08);
    var r_u: u32 = bitcast<u32>(i32(round(r * mn)));
    if (ay > ax) { r_u = 0x40000000u - r_u; }
    if (x < 0.0) { r_u = 0x80000000u - r_u; }
    if (y < 0.0) { r_u = 0u - r_u; }
    return r_u;
}

fn decode_vessel_sec(xr: f32, yr: f32) -> u32 {
    let ax: f32 = abs(xr);
    let ay: f32 = abs(yr);
    let q: i32 = select(0, 1, ay >= TAN15_F * ax) + select(0, 1, ay >= ax) + select(0, 1, ay >= TAN75_F * ax);
    if (xr >= 0.0) {
        if (yr >= 0.0) { return u32(q); }
        return select(u32(12 - q), 0u, q == 0);
    } else {
        return select(u32(6 + q), u32(6 - q), yr >= 0.0);
    }
}

fn eval_om_u32(z: f32) -> u32 {
    var p: f32 = hp.poly_om_0_3.x;
    p = fma(p, z, hp.poly_om_0_3.y);
    p = fma(p, z, hp.poly_om_0_3.z);
    p = fma(p, z, hp.poly_om_0_3.w);
    p = fma(p, z, hp.poly_om_4_r.x);
    return bitcast<u32>(i32(round(p)));
}

fn unpack_i16_lo(v: u32) -> f32 { return f32((bitcast<i32>(v) << 16u) >> 16u); }
fn unpack_i16_hi(v: u32) -> f32 { return f32(bitcast<i32>(v) >> 16u); }
fn unpack_i8_b2(v: u32) -> f32  { return f32((bitcast<i32>(v) << 8u) >> 24u); }
fn unpack_i8_b3(v: u32) -> f32  { return f32(bitcast<i32>(v) >> 24u); }

fn eval_cheb6_h(t_u: u32, z: f32, a_over_r: f32, is_psi: bool) -> i32 {
    let neg: bool = (t_u >> 31u) != 0u;
    let tf_u: u32 = t_u ^ bitcast<u32>(bitcast<i32>(t_u) >> 31u);
    let i0: u32 = tf_u >> 21u;
    let i1: u32 = (i0 + 1u) & (W_HALF - 1u);
    let fr: f32 = f32(tf_u & 0x1FFFFFu) * (1.0 / 2097152.0);
    let is_odd: bool = (i0 & 1u) != 0u;

    let tab_base: u32 = select(0u, TAB_PSI_U32_OFF, is_psi);
    let o0: u32 = tab_base + (i0 << 2u);
    let o1: u32 = tab_base + (i1 << 2u);
    let e0_b0: f32 = bitcast<f32>(geom_tables[o0 + 0u]);
    let e0_b1: f32 = bitcast<f32>(geom_tables[o0 + 1u]);
    let e0_q23: u32 = geom_tables[o0 + 2u];
    let e0_h4_aux: u32 = geom_tables[o0 + 3u];
    let e1_b0: f32 = bitcast<f32>(geom_tables[o1 + 0u]);
    let e1_b1: f32 = bitcast<f32>(geom_tables[o1 + 1u]);
    let e1_q23: u32 = geom_tables[o1 + 2u];
    let e1_h4_aux: u32 = geom_tables[o1 + 3u];

    let s2: f32  = select(hp.scales_th_0_3.x, hp.scales_th4_psi02.y, is_psi);
    let s3: f32  = select(hp.scales_th_0_3.y, hp.scales_th4_psi02.z, is_psi);
    let s5: f32  = select(hp.scales_th_0_3.z, hp.scales_th4_psi02.w, is_psi);
    let s6: f32  = select(hp.scales_th_0_3.w, hp.scales_psi34.x,     is_psi);
    let sd0: f32 = select(hp.scales_th4_psi02.x, hp.scales_psi34.y,  is_psi);

    let b5: f32  = unpack_i8_b2(select(e0_h4_aux, e1_h4_aux, is_odd)) * s5;
    let b6: f32  = unpack_i8_b3(select(e0_h4_aux, e1_h4_aux, is_odd)) * s6;
    let d20: f32 = unpack_i8_b2(select(e1_h4_aux, e0_h4_aux, is_odd)) * sd0;

    let q2_0: f32 = unpack_i16_lo(e0_q23);
    let q2_1: f32 = unpack_i16_lo(e1_q23);
    let q3_0: f32 = unpack_i16_hi(e0_q23);
    let q3_1: f32 = unpack_i16_hi(e1_q23);
    let h4_0: f32 = unpack2x16float(e0_h4_aux).x;
    let h4_1: f32 = unpack2x16float(e1_h4_aux).x;

    let c0: f32 = fma(fr * (fr - 1.0), d20, fma(fr, e1_b0 - e0_b0, e0_b0));
    let c1: f32 = fma(fr, e1_b1 - e0_b1, e0_b1);
    let c2: f32 = fma(fr, q2_1 - q2_0, q2_0) * s2;
    let c3: f32 = fma(fr, q3_1 - q3_0, q3_0) * s3;
    let c4: f32 = fma(fr, h4_1 - h4_0, h4_0) * 65536.0;

    let two_z: f32 = 2.0 * z;
    let r5: f32 = fma(two_z, b6, b5);
    let r4: f32 = fma(two_z, r5, c4 - b6);
    let r3: f32 = fma(two_z, r4, c3 - r5);
    let r2: f32 = fma(two_z, r3, c2 - r4);
    let r1: f32 = fma(two_z, r2, c1 - r3);
    let val: f32 = fma(z, r1, c0 - r2) * a_over_r;
    return i32(round(select(val, -val, neg)));
}

fn encode_pass_h(ps: LocalParticleStateH, pb_u: u32, lb_u: u32, step_u: u32) -> LocalCoords5DH {
    let bp: u32 = hp.params.x;
    let bl: u32 = hp.params.y;
    let ks: u32 = hp.params.z;
    let da: f32 = (A_MAX - A_MIN) / f32(ks - 1u);

    let a_val: f32 = fma(f32(ps.sh), da, A_MIN);
    let oma: f32 = 0.5 - a_val;
    let inv_r_w: f32 = inverseSqrt(oma);
    let z_w: f32 = (oma * inv_r_w - hp.poly_om_4_r.y) * hp.poly_om_4_r.z;
    let om_u: u32 = eval_om_u32(z_w);

    let psi_u: u32 = pb_u + step_u * om_u + (ps.kp << (32u - bp));
    let lam_u: u32 = lb_u + step_u * SWIRL_U32_DT + (ps.kl << (32u - bl));
    let th_u: u32 = psi_u + bitcast<u32>(eval_cheb6_h(psi_u, z_w, a_val * inv_r_w, false));

    let sc_th: vec2<f32> = sincos_u32_exact(th_u);
    let sc_lm: vec2<f32> = sincos_u32_exact(lam_u);

    let p_hi: f32 = -a_val * sc_th.y;
    let p_lo: f32 = fma(-a_val, sc_th.y, -p_hi);
    let u_hi: f32 = 0.5 + p_hi;
    let u_lo: f32 = ((0.5 - u_hi) + p_hi) + p_lo;

    let rsu: f32 = rsqrt_nr(u_hi);
    let su_hi: f32 = u_hi * rsu;
    let su_lo: f32 = 0.5 * rsu * (fma(-su_hi, su_hi, u_hi) + u_lo);

    let xv: f32 = fma(su_hi, sc_lm.x, su_lo * sc_lm.x);
    let yv: f32 = fma(su_hi, sc_lm.y, su_lo * sc_lm.y);
    let zv: f32 = (a_val * sc_th.x) * rsu;

    var xr: f32 = 0.0;
    var yr: f32 = 0.0;
    if (hp.params.w != 0u) {
        xr = hp.v_xring[ps.sec >> 2u][ps.sec & 3u];
        yr = hp.v_yring[ps.sec >> 2u][ps.sec & 3u];
    }
    return LocalCoords5DH(xv, yv, zv, xr, yr);
}

fn decode_pass_h(c: LocalCoords5DH, pb_u: u32, lb_u: u32, step_u: u32) -> LocalParticleStateH {
    let bp: u32 = hp.params.x;
    let bl: u32 = hp.params.y;
    let ks: u32 = hp.params.z;
    let da: f32 = (A_MAX - A_MIN) / f32(ks - 1u);
    let inv_da: f32 = f32(ks - 1u) / (A_MAX - A_MIN);
    let neg_amin_inv_da: f32 = -A_MIN * inv_da;
    let p_shift: u32 = 32u - bp;
    let l_shift: u32 = 32u - bl;
    let p_half: u32 = 1u << (31u - bp);
    let l_half: u32 = 1u << (31u - bl);

    let px_hi: f32 = c.xv * c.xv;
    let px_lo: f32 = fma(c.xv, c.xv, -px_hi);
    let py_hi: f32 = c.yv * c.yv;
    let py_lo: f32 = fma(c.yv, c.yv, -py_hi);
    let mx_p: f32 = max(px_hi, py_hi);
    let mn_p: f32 = min(px_hi, py_hi);
    let s_u: f32 = mx_p + mn_p;
    let u_lo_r: f32 = (mn_p - (s_u - mx_p)) + (px_lo + py_lo);

    let du_hi: f32 = 0.5 - s_u;
    let du_lo: f32 = ((0.5 - du_hi) - s_u) - u_lo_r;
    let d_hi: f32 = du_hi + du_lo;
    let d_lo: f32 = du_lo - (d_hi - du_hi);

    let u_r: f32 = s_u + u_lo_r;
    let zv2: f32 = c.zv * c.zv;
    let a2: f32 = fma(d_hi, d_hi, fma(2.0 * d_hi, d_lo, fma(u_lo_r, zv2, s_u * zv2)));

    let inv_r: f32 = rsqrt_nr(u_r);
    let inv_a: f32 = rsqrt_nr(a2);

    let y_th: f32 = c.zv * (u_r * inv_r);
    let a_m0: f32 = a2 * inv_a;
    let a_meas: f32 = fma(0.5 * inv_a, fma(-a_m0, a_m0, a2), a_m0);

    let sh_i: i32 = clamp(i32(round(fma(a_meas, inv_da, neg_amin_inv_da))), 0, i32(ks) - 1);
    let sh_rec: u32 = u32(sh_i);

    let lam_m_u: u32 = atan2_u32_from_invnorm(c.xv, c.yv, inv_r);
    let kl_rec: u32 = ((lam_m_u - (lb_u + step_u * SWIRL_U32_DT) + l_half) >> l_shift) & ((1u << bl) - 1u);

    let th_m_u: u32 = atan2_u32_from_invnorm(y_th, d_hi, inv_a);
    let a_rec: f32 = fma(f32(sh_rec), da, A_MIN);
    let oma_r: f32 = 0.5 - a_rec;
    let inv_r_r: f32 = inverseSqrt(oma_r);
    let z_r: f32 = (oma_r * inv_r_r - hp.poly_om_4_r.y) * hp.poly_om_4_r.z;
    let psi_m_u: u32 = th_m_u + bitcast<u32>(eval_cheb6_h(th_m_u, z_r, a_rec * inv_r_r, true));
    let om_u_r: u32 = eval_om_u32(z_r);
    let kp_rec: u32 = ((psi_m_u - (pb_u + step_u * om_u_r) + p_half) >> p_shift) & ((1u << bp) - 1u);

    let sec_rec: u32 = select(0u, decode_vessel_sec(c.xr, c.yr), hp.params.w != 0u);
    return LocalParticleStateH(kp_rec, kl_rec, sh_rec, sec_rec);
}

fn rv32_encode_word_h(word32: u32, slot_index: u32, step: u32) -> ParticleWordH {
    let s1: u32 = slot_index + 1u;
    let pb_u: u32 = s1 * 2654435761u;
    let lb_u: u32 = s1 * 2246822519u;
    let ps = LocalParticleStateH(word32 & 0xFFFFu, (word32 >> 16u) & 0xFFFFu, 0u, 0u);
    let c = encode_pass_h(ps, pb_u, lb_u, (step % 900u) + 1u);
    return ParticleWordH(c.xv, c.yv, c.zv, c.xr, c.yr, step);
}

fn rv32_decode_word_h(pw: ParticleWordH, slot_index: u32) -> u32 {
    let s1: u32 = slot_index + 1u;
    let pb_u: u32 = s1 * 2654435761u;
    let lb_u: u32 = s1 * 2246822519u;
    let c = LocalCoords5DH(pw.xv, pw.yv, pw.zv, pw.xr, pw.yr);
    let rec = decode_pass_h(c, pb_u, lb_u, (pw.step % 900u) + 1u);
    return (rec.kp & 0xFFFFu) | ((rec.kl & 0xFFFFu) << 16u);
}

// ============================================================================
// Bit-Packed On-Chip Signal SRAM Helpers
// ============================================================================
fn tg_get(w: u32) -> u32 {
    return (atomicLoad(&tg_sig[w >> 5u]) >> (w & 31u)) & 1u;
}

fn tg_set(w: u32, v: u32) {
    let mask: u32 = 1u << (w & 31u);
    if (v != 0u) {
        atomicOr(&tg_sig[w >> 5u], mask);
    } else {
        atomicAnd(&tg_sig[w >> 5u], ~mask);
    }
}

fn read_bus_addr_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let wire: u32 = cfg.bus_mem_addr[i >> 2u][i & 3u];
        v = v | (tg_get(wire) << i);
    }
    return v;
}

fn read_bus_wdata_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let wire: u32 = cfg.bus_mem_wdata[i >> 2u][i & 3u];
        v = v | (tg_get(wire) << i);
    }
    return v;
}

fn read_latch_bits_u32_tg(offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    let latches_off: u32 = cfg.ir_off1.z;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let q_wire: u32 = ir_tables[latches_off + (offset + i) * 2u] & 0xFFFFu;
        v = v | (tg_get(q_wire) << i);
    }
    return v;
}

fn write_ext_u32_tg(base_wire: u32, val: u32) {
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        tg_set(base_wire + i, (val >> i) & 1u);
    }
}

fn eval_levelized_phase_tg(gates_off: u32, levels_off: u32, num_levels: u32, tid: u32) {
    for (var lv: u32 = 0u; lv < num_levels; lv = lv + 1u) {
        let lidx: u32 = levels_off + lv * 2u;
        let base: u32 = ir_tables[lidx];
        let cnt: u32  = ir_tables[lidx + 1u];
        for (var k: u32 = tid; k < cnt; k = k + WG_SIZE) {
            let gidx: u32 = gates_off + (base + k) * 2u;
            let w0: u32 = ir_tables[gidx];
            let dst: u32 = w0 & 0xFFFFu;
            let a: u32   = w0 >> 16u;
            let b: u32   = ir_tables[gidx + 1u] & 0xFFFFu;
            let val: u32 = (tg_get(a) & tg_get(b)) ^ 1u;
            tg_set(dst, val);
        }
        workgroupBarrier();
    }
}

// Exact 4-phase x 3-pass AQ-8R master-slave latch relaxation (all 1,621 latches in parallel)
fn settle_all_latches_4phase_tg(tid: u32) {
    let total_latches: u32 = cfg.dims0.y;
    let latches_off: u32 = cfg.ir_off1.z;

    // Snapshot d_in, q, qb before any writeback so latch-to-latch wiring can never alias
    var d_arr: array<u32, 7>;
    var q_arr: array<u32, 7>;
    var qb_arr: array<u32, 7>;
    var qw_arr: array<u32, 7>;
    var qbw_arr: array<u32, 7>;
    var count_local: u32 = 0u;

    for (var li: u32 = tid; li < total_latches; li = li + WG_SIZE) {
        let lidx: u32 = latches_off + li * 2u;
        let w0: u32 = ir_tables[lidx];
        let w1: u32 = ir_tables[lidx + 1u];
        let q_wire: u32  = w0 & 0xFFFFu;
        let qb_wire: u32 = w0 >> 16u;
        let din_wire: u32 = w1 & 0xFFFFu;
        d_arr[count_local]   = tg_get(din_wire);
        q_arr[count_local]   = tg_get(q_wire);
        qb_arr[count_local]  = tg_get(qb_wire);
        qw_arr[count_local]  = q_wire;
        qbw_arr[count_local] = qb_wire;
        count_local = count_local + 1u;
    }
    workgroupBarrier();

    for (var idx: u32 = 0u; idx < count_local; idx = idx + 1u) {
        let d_in: u32 = d_arr[idx];
        var q: u32    = q_arr[idx];
        var qb: u32   = qb_arr[idx];
        var sm: u32   = 1u;
        var rm: u32   = 1u;
        var qm: u32   = q;
        var qmb: u32  = qb;
        var ss: u32   = 1u;
        var rs: u32   = 1u;

        // Phase 1: (phi1=1, phi2=0) x 3 passes
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm  = (d_in & 1u) ^ 1u;
            rm  = (sm   & 1u) ^ 1u;
            qm  = (sm   & qmb) ^ 1u;
            qmb = (rm   & qm)  ^ 1u;
            ss  = 1u;
            rs  = 1u;
            q   = (ss   & qb)  ^ 1u;
            qb  = (rs   & q)   ^ 1u;
        }
        // Phase 2: (phi1=0, phi2=0) x 3 passes
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm  = 1u;
            rm  = 1u;
            qm  = (sm   & qmb) ^ 1u;
            qmb = (rm   & qm)  ^ 1u;
            ss  = 1u;
            rs  = 1u;
            q   = (ss   & qb)  ^ 1u;
            qb  = (rs   & q)   ^ 1u;
        }
        // Phase 3: (phi1=0, phi2=1) x 3 passes
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm  = 1u;
            rm  = 1u;
            qm  = (sm   & qmb) ^ 1u;
            qmb = (rm   & qm)  ^ 1u;
            ss  = (qm   & 1u)  ^ 1u;
            rs  = (ss   & 1u)  ^ 1u;
            q   = (ss   & qb)  ^ 1u;
            qb  = (rs   & q)   ^ 1u;
        }
        // Phase 4: (phi1=0, phi2=0) x 3 passes
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm  = 1u;
            rm  = 1u;
            qm  = (sm   & qmb) ^ 1u;
            qmb = (rm   & qm)  ^ 1u;
            ss  = 1u;
            rs  = 1u;
            q   = (ss   & qb)  ^ 1u;
            qb  = (rs   & q)   ^ 1u;
        }

        tg_set(qw_arr[idx], q);
        tg_set(qbw_arr[idx], qb);
    }
    if (tid == 0u) {
        tg_set(cfg.ext0.z, 0u);
        tg_set(cfg.ext0.w, 0u);
    }
    workgroupBarrier();
}

// ============================================================================
// GPU-Private Particle Memory Read / Write Primitives (Pass H)
// ============================================================================
fn gpu_read_leaf_h(widx: u32) -> u32 {
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        let pw = rv32_encode_word_h(0u, widx, step);
        let dec: u32 = rv32_decode_word_h(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        inc_mem_roundtrip_ops(1u);
        return dec;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    var pw: ParticleWordH = ram_pool[pool_idx];
    if (pw.step == 0u) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        pw = rv32_encode_word_h(0u, widx, step);
        ram_pool[pool_idx] = pw;
        let dec: u32 = rv32_decode_word_h(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        return dec;
    }
    let dec: u32 = rv32_decode_word_h(pw, widx);
    inc_mem_decode_ops(1u);
    return dec;
}

fn gpu_a13_read_word_h(word_idx: u32) -> u32 {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    let sel_leaf: u32 = gpu_read_leaf_h(w);
    let sib_leaf: u32 = gpu_read_leaf_h(w ^ 1u);
    let out: u32 = a13_addressed_mux_tree(w, cfg.mem0.x, sel_leaf, sib_leaf);
    inc_mem_word_reads(1u);
    inc_mem_junction_evals(cfg.mem1.w);
    return out;
}

fn gpu_load_bytes_h(ofs: u32, size: u32) -> u32 {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return 0u;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let w0: u32 = gpu_a13_read_word_h(widx);
    var val: u32 = 0u;
    if (lane + size <= 4u) {
        val = w0 >> (lane * 8u);
    } else {
        let w1: u32 = gpu_a13_read_word_h(widx + 1u);
        val = (w0 >> (lane * 8u)) | (w1 << ((4u - lane) * 8u));
    }
    if (size == 1u) { return val & 0xFFu; }
    if (size == 2u) { return val & 0xFFFFu; }
    return val;
}

fn gpu_write_word_masked_h(word_idx: u32, val: u32, byte_mask: u32) -> bool {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    var bit_mask: u32 = 0u;
    var bits_written: u32 = 0u;
    if ((byte_mask & 1u) != 0u) { bit_mask = bit_mask | 0x000000FFu; bits_written = bits_written + 8u; }
    if ((byte_mask & 2u) != 0u) { bit_mask = bit_mask | 0x0000FF00u; bits_written = bits_written + 8u; }
    if ((byte_mask & 4u) != 0u) { bit_mask = bit_mask | 0x00FF0000u; bits_written = bits_written + 8u; }
    if ((byte_mask & 8u) != 0u) { bit_mask = bit_mask | 0xFF000000u; bits_written = bits_written + 8u; }
    if (bit_mask == 0u) { return true; }

    let pidx: u32 = w >> RV32_PAGE_SHIFT_U;
    var phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U && st.allocated_pages >= cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + (w << 2u);
        return false;
    }

    var prev_word: u32 = 0u;
    if (bit_mask != 0xFFFFFFFFu || cfg.dims0.w != 0u) {
        prev_word = gpu_read_leaf_h(w);
    }

    if (phys_page == RV32_UNALLOC_PAGE_U) {
        phys_page = st.allocated_pages;
        st.allocated_pages = phys_page + 1u;
        page_meta[pidx] = phys_page;
        let pbase: u32 = phys_page << RV32_PAGE_SHIFT_U;
        for (var k: u32 = 0u; k < RV32_PAGE_WORDS_U; k = k + 1u) {
            ram_pool[pbase + k].step = 0u;
        }
    }

    let next_word: u32 = (prev_word & ~bit_mask) | (val & bit_mask);
    let step: u32 = st.step_counter;
    st.step_counter = step + 1u;
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (w & RV32_PAGE_MASK_U);
    ram_pool[pool_idx] = rv32_encode_word_h(next_word, w, step);
    inc_mem_encode_ops(1u);

    let dirty_idx: u32 = cfg.mem0.w + pidx;
    if (page_meta[dirty_idx] == 0u) {
        page_meta[dirty_idx] = 1u;
        st.dirty_pages = st.dirty_pages + 1u;
    }
    if (cfg.dims0.w == 0u) {
        inc_mem_discarded_bits(bits_written);
    } else {
        inc_mem_retained_bits(bits_written);
    }
    inc_mem_word_writes(1u);
    inc_mem_junction_evals(bits_written);
    return true;
}

// Transactional store: pre-checks pool page capacity for misaligned 2-word stores
fn gpu_store_bytes_h(ofs: u32, size: u32, val: u32) -> bool {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let raw_mask: u32 = select(select(0xFu, 0x3u, size == 2u), 0x1u, size == 1u);
    if (lane + size <= 4u) {
        return gpu_write_word_masked_h(widx, val << (lane * 8u), raw_mask << lane);
    }
    // Pre-check capacity for both pages before mutating either word
    let p0: u32 = (widx & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    let p1: u32 = ((widx + 1u) & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    var needed: u32 = 0u;
    if (page_meta[p0] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (p1 != p0 && page_meta[p1] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (st.allocated_pages + needed > cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let mask0: u32 = (raw_mask << lane) & 0xFu;
    let mask1: u32 = (raw_mask >> (4u - lane)) & 0xFu;
    if (!gpu_write_word_masked_h(widx, val << (lane * 8u), mask0)) { return false; }
    return gpu_write_word_masked_h(widx + 1u, val >> ((4u - lane) * 8u), mask1);
}

// ============================================================================
// GPU-Private Page Table, Pool Clear, Bulk Load, Byte Read/Write Kernels
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_init_page_table(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let num_pages: u32 = cfg.mem0.w;
    if (idx < num_pages) {
        page_meta[idx] = RV32_UNALLOC_PAGE_U;
        page_meta[num_pages + idx] = 0u;
    }
}

// hp.op_params.x = start_word, hp.op_params.y = word_count
@compute @workgroup_size(256)
fn rv32_wgsl_clear_pool_steps(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx < hp.op_params.y) {
        ram_pool[hp.op_params.x + idx].step = 0u;
    }
}

// hp.op_params.x = page_count, hp.op_params.y = mark_dirty; transfer_buf[0..count-1] = guest_page_list
@compute @workgroup_size(1)
fn rv32_wgsl_alloc_pages() {
    let count: u32 = hp.op_params.x;
    let mark_dirty: u32 = hp.op_params.y;
    let num_pages: u32 = cfg.mem0.w;
    for (var i: u32 = 0u; i < count; i = i + 1u) {
        let pidx: u32 = transfer_buf[i];
        if (pidx >= num_pages) { continue; }
        if (page_meta[pidx] == RV32_UNALLOC_PAGE_U) {
            if (st.allocated_pages >= cfg.mem1.x) {
                st.status_code = RV32_STATUS_POOL_EXHAUSTED;
                return;
            }
            page_meta[pidx] = st.allocated_pages;
            st.allocated_pages = st.allocated_pages + 1u;
        }
        if (mark_dirty != 0u && page_meta[num_pages + pidx] == 0u) {
            page_meta[num_pages + pidx] = 1u;
            st.dirty_pages = st.dirty_pages + 1u;
        }
    }
}

// hp.op_params = (base_word_idx, num_words, base_step, 0); transfer_buf = src_words
@compute @workgroup_size(256)
fn rv32_wgsl_bulk_encode_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= hp.op_params.y) { return; }
    let w: u32 = transfer_buf[idx];
    let widx: u32 = hp.op_params.x + idx;
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) { return; }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    if (w != 0u || ram_pool[pool_idx].step != 0u) {
        let step: u32 = hp.op_params.z + idx;
        ram_pool[pool_idx] = rv32_encode_word_h(w, widx, step);
    }
}

// hp.op_params = (base_ofs, byte_len, 0, 0); transfer_buf = packed little-endian bytes (u32[])
@compute @workgroup_size(1)
fn rv32_wgsl_write_bytes() {
    let base_ofs: u32 = hp.op_params.x;
    let byte_len: u32 = hp.op_params.y;
    st.status_code = RV32_STATUS_OK;
    var i: u32 = 0u;
    while (i < byte_len && ((base_ofs + i) & 3u) != 0u) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_h(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
    while (i + 4u <= byte_len) {
        let b0: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        let i1: u32 = i + 1u;
        let b1: u32 = (transfer_buf[i1 >> 2u] >> ((i1 & 3u) * 8u)) & 0xFFu;
        let i2: u32 = i + 2u;
        let b2: u32 = (transfer_buf[i2 >> 2u] >> ((i2 & 3u) * 8u)) & 0xFFu;
        let i3: u32 = i + 3u;
        let b3: u32 = (transfer_buf[i3 >> 2u] >> ((i3 & 3u) * 8u)) & 0xFFu;
        let w: u32 = b0 | (b1 << 8u) | (b2 << 16u) | (b3 << 24u);
        if (!gpu_store_bytes_h(base_ofs + i, 4u, w)) { return; }
        i = i + 4u;
    }
    while (i < byte_len) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_h(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
}

// Non-mutating read of arbitrary word range [base_word, base_word + num_words) into transfer_buf
// hp.op_params = (base_word, num_words, 0, 0)
@compute @workgroup_size(256)
fn rv32_wgsl_read_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= hp.op_params.y) { return; }
    let widx: u32 = hp.op_params.x + idx;
    if (widx >= cfg.mem0.y) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordH = ram_pool[pool_idx];
    transfer_buf[idx] = select(rv32_decode_word_h(pw, widx), 0u, pw.step == 0u);
}

// ============================================================================
// GPU Cold Reset Kernel (Pass H)
// ============================================================================
fn build_reset_latch_word(w: u32) -> u32 {
    var bits: u32 = 0u;
    let base_li: u32 = w * 32u;
    let count: u32 = min(32u, cfg.dims0.y - base_li);
    let latches_off: u32 = cfg.ir_off1.z;
    let pc_off: u32 = cfg.bus2.y;
    let a0_off: u32 = cfg.bus2.z + 10u * 32u;
    let a1_off: u32 = cfg.bus2.z + 11u * 32u;
    for (var k: u32 = 0u; k < count; k = k + 1u) {
        let li: u32 = base_li + k;
        let init_val: u32 = (ir_tables[latches_off + li * 2u + 1u] >> 16u) & 1u;
        var b: u32 = init_val;
        if (li >= pc_off && li < pc_off + 32u) {
            b = (st.reset_entry_pc >> (li - pc_off)) & 1u;
        } else if (st.has_linux_dtb != 0u) {
            if (li >= a0_off && li < a0_off + 32u) {
                b = 0u;
            } else if (li >= a1_off && li < a1_off + 32u) {
                b = (st.reset_dtb_pa >> (li - a1_off)) & 1u;
            }
        }
        if (b != 0u) { bits = bits | (1u << k); }
    }
    return bits;
}

@compute @workgroup_size(256)
fn rv32_wgsl_reset_cold(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;
    if (tid == 0u) {
        st.ext_meip = 0u;
        st.uart_rx_valid = 0u;
        st.uart_rx_byte = 0u;
        st.uart_rx_head = 0u;
        st.uart_rx_tail = 0u;
        st.uart_tx_valid = 0u;
        st.uart_tx_byte = 0u;
        st.uart_tx_count = 0u;
        st.syscon_written = 0u;
        st.syscon_val = 0u;
        st.insn_cyc_carry = 0u;
        st.uart_tail4 = 0u;
        st.uart_nl_hist = 0u;
        st.uart_prev_nl = 1u;
        st.prompt_detected = 0u;
        st.state_mutation_seq = st.state_mutation_seq + 1u;

        st.total_cycles_lo = 0u; st.total_cycles_hi = 0u;
        st.total_instructions_lo = 0u; st.total_instructions_hi = 0u;
        st.total_core_structural_evals_lo = 0u; st.total_core_structural_evals_hi = 0u;
        st.total_core_relax_evals_lo = 0u; st.total_core_relax_evals_hi = 0u;
        st.core_particle_encode_ops_lo = 0u; st.core_particle_encode_ops_hi = 0u;
        st.core_particle_decode_ops_lo = 0u; st.core_particle_decode_ops_hi = 0u;
        st.core_discarded_bits_lo = 0u; st.core_discarded_bits_hi = 0u;
        st.mem_total_word_reads_lo = 0u; st.mem_total_word_reads_hi = 0u;
        st.mem_total_word_writes_lo = 0u; st.mem_total_word_writes_hi = 0u;
        st.mem_total_junction_evals_lo = 0u; st.mem_total_junction_evals_hi = 0u;
        st.mem_particle_encode_ops_lo = 0u; st.mem_particle_encode_ops_hi = 0u;
        st.mem_particle_decode_ops_lo = 0u; st.mem_particle_decode_ops_hi = 0u;
        st.mem_particle_roundtrip_ops_lo = 0u; st.mem_particle_roundtrip_ops_hi = 0u;
        st.mem_discarded_bits_lo = 0u; st.mem_discarded_bits_hi = 0u;
        st.mem_retained_ancilla_bits_lo = 0u; st.mem_retained_ancilla_bits_hi = 0u;
        st.status_code = RV32_STATUS_OK;
        if (st.step_counter == 0u) { st.step_counter = 1u; }
        tg_base_step = st.step_counter;
    }
    workgroupBarrier();

    let base_step: u32 = tg_base_step;
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let bits: u32 = build_reset_latch_word(w);
        let pw = rv32_encode_word_h(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        core_coords[w] = pw;
        let _ver: u32 = rv32_decode_word_h(pw, RV32_CORE_SLOT_BASE + w);
    }
    storageBarrier();
    workgroupBarrier();

    if (tid == 0u) {
        st.step_counter = base_step + latch_words;
        inc_core_encode_ops(latch_words);
        inc_core_decode_ops(latch_words);
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.xv;
        st.last_core_coords_1 = s0.yv;
        st.last_core_coords_2 = s0.zv;
        st.last_core_coords_3 = s0.xr;
        st.last_core_coords_4 = s0.yr;
        st.last_core_coords_5 = 0.0;
        st.last_core_coord_len = 5u;
    }
}

// ============================================================================
// FUSED SINGLE-WORKGROUP MULTI-INSTRUCTION WEBGPU EXECUTION KERNEL (PASS H)
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_step_fused(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;

    for (var i: u32 = tid; i < RV32_TG_SIG_WORDS; i = i + WG_SIZE) {
        atomicStore(&tg_sig[i], 0u);
    }
    if (tid == 0u) {
        st.batch_instructions = 0u;
        st.batch_cycles = 0u;
        st.status_code = RV32_STATUS_OK;
        tg_done = 0u;
        tg_abort_cycle = 0u;
    }
    workgroupBarrier();

    let max_insns: u32 = st.max_instructions;
    let max_cycs: u32 = st.max_cycles;
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;
    let latches_off: u32 = cfg.ir_off1.z;

    loop {
        if (tid == 0u) {
            if (st.batch_instructions >= max_insns || st.batch_cycles >= max_cycs || st.status_code != RV32_STATUS_OK) {
                tg_done = 1u;
            } else {
                if (st.insn_cyc_carry == 0u) {
                    st.uart_tx_valid = 0u;
                    st.syscon_written = 0u;
                }
                if (st.uart_rx_valid == 0u && st.uart_rx_head != st.uart_rx_tail) {
                    st.uart_rx_byte = uart_io[st.uart_rx_head % RV32_UART_BUF_CAP] & 0xFFu;
                    st.uart_rx_head = st.uart_rx_head + 1u;
                    st.uart_rx_valid = 1u;
                }
                tg_set(cfg.ext0.x, 0u);
                tg_set(cfg.ext0.y, 1u);
                tg_set(cfg.ext0.z, 0u);
                tg_set(cfg.ext0.w, 0u);
                tg_set(cfg.ext1.z, st.ext_meip & 1u);
                tg_abort_cycle = 0u;
            }
        }
        if (workgroupUniformLoad(&tg_done) != 0u) { break; }

        // 1. Parallel decode of 51 authoritative GPU-private core latch particles -> tg_sig
        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            let bits: u32 = rv32_decode_word_h(core_coords[w], RV32_CORE_SLOT_BASE + w);
            let base_li: u32 = w * 32u;
            let count: u32 = min(32u, total_latches - base_li);
            for (var k: u32 = 0u; k < count; k = k + 1u) {
                let q: u32 = (bits >> k) & 1u;
                let w0: u32 = ir_tables[latches_off + (base_li + k) * 2u];
                tg_set(w0 & 0xFFFFu, q);
                tg_set(w0 >> 16u, 1u - q);
            }
        }
        if (tid == 0u) {
            inc_core_decode_ops(latch_words);
        }
        workgroupBarrier();

        // 2. Phase 1: levelized comb_fetch (148 levels in on-chip SRAM)
        eval_levelized_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.dims1.x, tid);

        if (tid == 0u) {
            if (tg_get(cfg.bus0.x) != 0u) {
                let pc: u32 = read_latch_bits_u32_tg(cfg.bus2.y, 32u);
                let ir_word: u32 = gpu_a13_read_word_h((pc - RV32_RAM_BASE_U) >> 2u);
                write_ext_u32_tg(cfg.ext1.x, ir_word);
            }
        }
        workgroupBarrier();

        // 3. Phase 2: levelized comb_pre (271 levels in on-chip SRAM)
        eval_levelized_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.dims1.y, tid);

        if (tid == 0u) {
            let addr: u32 = read_bus_addr_tg();
            let sz_code: u32 = tg_get(cfg.bus1.z) | (tg_get(cfg.bus1.w) << 1u);
            let size: u32 = select(select(4u, 2u, sz_code == 1u), 1u, sz_code == 0u);
            tg_bus_addr = addr;
            tg_bus_size = size;

            var mem_val: u32 = 0u;
            if (tg_get(cfg.bus0.y) != 0u) {
                mem_val = gpu_load_bytes_h(addr - RV32_RAM_BASE_U, size);
            } else if (tg_get(cfg.bus0.z) != 0u) {
                if (addr == RV32_UART_BASE_U) {
                    if (st.uart_rx_valid != 0u) {
                        mem_val = st.uart_rx_byte;
                        st.uart_rx_valid = 0u;
                    }
                } else if (addr == RV32_UART_BASE_U + 5u) {
                    mem_val = 0x60u | select(0u, 1u, st.uart_rx_valid != 0u);
                }
            }
            write_ext_u32_tg(cfg.ext1.y, mem_val);
        }
        workgroupBarrier();

        // 4. Phase 3: levelized comb_post (84 levels in on-chip SRAM)
        eval_levelized_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.dims1.z, tid);

        if (tid == 0u) {
            if (tg_get(cfg.bus0.w) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                let ok: bool = gpu_store_bytes_h(tg_bus_addr - RV32_RAM_BASE_U, tg_bus_size, wdata);
                if (!ok && st.status_code == RV32_STATUS_POOL_EXHAUSTED) {
                    // Transactional abort BEFORE latch commit so host can grow pool & retry instruction cleanly
                    tg_abort_cycle = 1u;
                }
            } else if (tg_get(cfg.bus1.x) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                let ch: u32 = wdata & 0xFFu;
                st.uart_tx_valid = 1u;
                st.uart_tx_byte = ch;
                if (st.uart_tx_count < RV32_UART_BUF_CAP) {
                    uart_io[RV32_UART_BUF_CAP + st.uart_tx_count] = ch;
                    st.uart_tx_count = st.uart_tx_count + 1u;
                    if (ch != 0u) {
                        let nl_hist: u32 = ((st.uart_nl_hist << 1u) | st.uart_prev_nl) & 0xFu;
                        let t4: u32 = (st.uart_tail4 << 8u) | ch;
                        st.uart_nl_hist = nl_hist;
                        st.uart_prev_nl = select(0u, 1u, ch == 10u || ch == 13u);
                        st.uart_tail4 = t4;
                        if (st.prompt_detected == 0u &&
                            ((nl_hist >> 3u) & 1u) != 0u &&
                            (t4 == PROMPT_TILDE_HASH || t4 == PROMPT_SLASH_HASH)) {
                            st.prompt_detected = 1u;
                        }
                    }
                } else {
                    st.status_code = RV32_STATUS_UART_TX_FULL;
                }
            } else if (tg_get(cfg.bus1.y) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                st.syscon_written = 1u;
                st.syscon_val = wdata;
            }
            tg_base_step = st.step_counter;
        }
        if (workgroupUniformLoad(&tg_abort_cycle) != 0u) { break; }

        // 5. Phase 4: Exact 4-phase x 3-pass AQ-8R latch relaxation
        settle_all_latches_4phase_tg(tid);

        // 6. Parallel re-encode of settled latch Q bits -> 51 GPU-private Pass H coordinates
        let base_step: u32 = tg_base_step;
        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            var bits: u32 = 0u;
            let base_li: u32 = w * 32u;
            let count: u32 = min(32u, total_latches - base_li);
            for (var k: u32 = 0u; k < count; k = k + 1u) {
                let q_wire: u32 = ir_tables[latches_off + (base_li + k) * 2u] & 0xFFFFu;
                if (tg_get(q_wire) != 0u) {
                    bits = bits | (1u << k);
                }
            }
            core_coords[w] = rv32_encode_word_h(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        }
        storageBarrier();
        workgroupBarrier();

        // 7. Update exact 64-bit counters & prompt/syscon stop triggers
        if (tid == 0u) {
            st.step_counter = base_step + latch_words;
            inc_core_encode_ops(latch_words);
            inc_core_discarded_bits(total_latches);
            inc_total_cycles(1u);
            st.batch_cycles = st.batch_cycles + 1u;
            inc_core_structural_evals(cfg.mem1.y);
            inc_core_relax_evals(cfg.mem1.z);
            st.state_mutation_seq = st.state_mutation_seq + 1u;

            st.insn_cyc_carry = st.insn_cyc_carry + 1u;
            let retired: bool = (tg_get(cfg.bus2.x) == 0u) || (st.insn_cyc_carry >= 64u);
            if (retired) {
                st.insn_cyc_carry = 0u;
                inc_total_instructions(1u);
                st.batch_instructions = st.batch_instructions + 1u;
                if (st.status_code == RV32_STATUS_OK) {
                    if (st.stop_on_syscon != 0u && st.syscon_written != 0u) {
                        st.status_code = RV32_STATUS_SYSCON_STOP;
                    } else if (st.stop_on_prompt != 0u && st.prompt_detected != 0u) {
                        st.status_code = RV32_STATUS_PROMPT_REACHED;
                    }
                }
            }
        }
        workgroupBarrier();
    }

    if (tid == 0u) {
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.xv;
        st.last_core_coords_1 = s0.yv;
        st.last_core_coords_2 = s0.zv;
        st.last_core_coords_3 = s0.xr;
        st.last_core_coords_4 = s0.yr;
        st.last_core_coords_5 = 0.0;
        st.last_core_coord_len = 5u;
    }
}

// ============================================================================
// STRICTLY READ-ONLY GPU SNAPSHOT & RAM EXPORT KERNELS (PASS H)
// ============================================================================
var<private> priv_words: array<u32, 51>;

fn extract_bits_priv(bit_offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        if (((priv_words[li >> 5u] >> (li & 31u)) & 1u) != 0u) {
            v = v | (1u << i);
        }
    }
    return v;
}

@compute @workgroup_size(1)
fn rv32_wgsl_export_snapshot() {
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = 0u; w < latch_words; w = w + 1u) {
        let dec: u32 = rv32_decode_word_h(core_coords[w], RV32_CORE_SLOT_BASE + w);
        priv_words[w] = dec;
        transfer_buf[62u + w] = dec;
    }
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        transfer_buf[r] = extract_bits_priv(cfg.bus2.z + r * 32u, 32u);
    }
    transfer_buf[32u] = extract_bits_priv(cfg.bus2.y, 32u);
    transfer_buf[33u] = extract_bits_priv(cfg.bus2.w, 1u);
    transfer_buf[34u] = extract_bits_priv(cfg.arch0.x, 1u);
    transfer_buf[35u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch0.y, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch0.z, 1u) != 0u) |
        select(0u, 3u << 11u, extract_bits_priv(cfg.arch0.w, 1u) != 0u);
    transfer_buf[36u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch1.x, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch1.y, 1u) != 0u) |
        select(0u, 1u << 11u, extract_bits_priv(cfg.arch1.z, 1u) != 0u);
    transfer_buf[37u] =
        (extract_bits_priv(cfg.arch1.w, cfg.arch2.x) << 2u) |
        extract_bits_priv(cfg.arch2.y, 1u);
    transfer_buf[38u] = extract_bits_priv(cfg.arch2.z, cfg.arch2.w);
    transfer_buf[39u] =
        select(0u, 1u, extract_bits_priv(cfg.arch3.x, 1u) != 0u) |
        select(0u, 4u, extract_bits_priv(cfg.arch3.y, 1u) != 0u);
    transfer_buf[40u] = extract_bits_priv(cfg.arch3.z, 32u);
    transfer_buf[41u] = extract_bits_priv(cfg.arch3.w, cfg.arch4.x) << 2u;
    transfer_buf[42u] = extract_bits_priv(cfg.arch4.y, 32u);
    transfer_buf[43u] = extract_bits_priv(cfg.arch4.z, 32u);
    transfer_buf[44u] = extract_bits_priv(cfg.arch4.w, 32u);
    transfer_buf[45u] = extract_bits_priv(cfg.arch4.w + 32u, 32u);
    transfer_buf[46u] = extract_bits_priv(cfg.arch5.x, 32u);
    transfer_buf[47u] = extract_bits_priv(cfg.arch5.x + 32u, 32u);
    transfer_buf[48u] = extract_bits_priv(cfg.arch5.y, 32u);
    transfer_buf[49u] = extract_bits_priv(cfg.arch5.y + 32u, 32u);
    transfer_buf[50u] = extract_bits_priv(cfg.arch5.z, 32u);
    transfer_buf[51u] = extract_bits_priv(cfg.arch5.z + 32u, 32u);
    transfer_buf[52u] = extract_bits_priv(cfg.arch5.w, 1u);
    transfer_buf[53u] = extract_bits_priv(cfg.arch6.x, 1u);
    transfer_buf[54u] = extract_bits_priv(cfg.arch6.y, cfg.arch6.z) << 2u;
    transfer_buf[55u] = st.ext_meip;
    transfer_buf[56u] = st.uart_rx_valid;
    transfer_buf[57u] = st.uart_rx_byte;
    transfer_buf[58u] = st.uart_tx_valid;
    transfer_buf[59u] = st.uart_tx_byte;
    transfer_buf[60u] = st.syscon_val;
    transfer_buf[61u] = st.syscon_written;
}

@compute @workgroup_size(256)
fn rv32_wgsl_export_ram(@builtin(global_invocation_id) gid: vec3<u32>) {
    let widx: u32 = gid.x;
    if (widx >= cfg.mem0.y) { return; }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[widx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordH = ram_pool[pool_idx];
    transfer_buf[widx] = select(rv32_decode_word_h(pw, widx), 0u, pw.step == 0u);
}
`,vp=`// ============================================================================
// Aquarius Wave 007 — WebGPU WGSL RV32IMA GPU-Private Particle Compute Kernels
// Codec Family: Pass D (16 b/p, 2 x 3D world-frame particles/32-bit word, 28 B/word)
//
// Standard WebGPU 1.0 WGSL (zero extensions required; <= 8 storage buffers;
// 4,004 B workgroup shared SRAM <= 16,384 B minimum; Tint uniformity compliant).
//
// Reuses exact math & architecture from:
//   - runtime/kernels/metal/pass_d.metal & cuda/particles_compute_fused.cu
//   - runtime/kernels/metal/rv32_particle_metal.metal & cuda/rv32_particle_cuda.cuh
//   - runtime/fixtures/rv32-ir (aquarius.rv32ima-ir.v1)
// ============================================================================

const WG_SIZE: u32 = 256u;
const RV32_RAM_BASE_U: u32 = 0x80000000u;
const RV32_UART_BASE_U: u32 = 0x10000000u;
const RV32_PAGE_WORDS_U: u32 = 1024u;
const RV32_PAGE_SHIFT_U: u32 = 10u;
const RV32_PAGE_MASK_U: u32 = 1023u;
const RV32_UNALLOC_PAGE_U: u32 = 0xFFFFFFFFu;
const RV32_CORE_SLOT_BASE: u32 = 0x70000000u;
const RV32_UART_BUF_CAP: u32 = 4096u;
const RV32_LATCH_WORDS_U: u32 = 51u;
const RV32_TG_SIG_WORDS: u32 = 1001u;

const RV32_STATUS_OK: u32 = 0u;
const RV32_STATUS_POOL_EXHAUSTED: u32 = 1u;
const RV32_STATUS_RAM_OOB: u32 = 2u;
const RV32_STATUS_UART_TX_FULL: u32 = 3u;
const RV32_STATUS_SYSCON_STOP: u32 = 4u;
const RV32_STATUS_PROMPT_REACHED: u32 = 5u;

const PROMPT_TILDE_HASH: u32 = 0x7e202320u;
const PROMPT_SLASH_HASH: u32 = 0x2f202320u;

// Pass D exact geometric constants (matching pass_d.metal & browserGeometryCodec.ts)
const TAU_F: f32 = 6.28318530717958647692;
const PI_F: f32 = 3.14159265358979323846;
const HALF_PI_F: f32 = 1.57079632679489661923;
const INV_TAU_F: f32 = 0.15915494309189533577;
const R_VESSEL_F: f32 = 1.60;
const INV_R_VESSEL2_F: f32 = 0.390625; // 1.0 / (1.6 * 1.6)
const H_VESSEL_F: f32 = 0.96;
const SWIRL_TURN_DT_F: f32 = 0.006666666666666667; // ((PI/6) * ((1/30)*2.4)) / (2*PI) = 1/150
const TABLE_W: u32 = 2048u;
const INV_TAU_TAB_F: f32 = 325.94932345220167; // INV_TAU_F * 2048.0

struct Rv32GpuConfig {
    dims0: vec4<u32>,
    dims1: vec4<u32>,
    mem0: vec4<u32>,
    mem1: vec4<u32>,
    ir_off0: vec4<u32>,
    ir_off1: vec4<u32>,
    ext0: vec4<u32>,
    ext1: vec4<u32>,
    bus0: vec4<u32>,
    bus1: vec4<u32>,
    bus2: vec4<u32>,
    arch0: vec4<u32>,
    arch1: vec4<u32>,
    arch2: vec4<u32>,
    arch3: vec4<u32>,
    arch4: vec4<u32>,
    arch5: vec4<u32>,
    arch6: vec4<u32>,
    bus_mem_addr: array<vec4<u32>, 8>,
    bus_mem_wdata: array<vec4<u32>, 8>,
}

struct PassDUniforms {
    shell0: vec4<f32>,    // x=aVal, y=invA, z=half_invA, w=invH_invA
    vessel0: vec4<f32>,   // x=om_tdt, y=cn, z=snp, w=x_ring
    vessel1: vec4<f32>,   // x=y_ring, y=0, z=0, w=0
    table_offs: vec4<u32>,// x=tab_th_off, y=tab_psi_off, z=sig_psi_off, w=sig_lam_off
    op_params: vec4<u32>, // per-dispatch operation parameters
}

struct ParticleWordD {
    x0: f32,
    y0: f32,
    z0: f32,
    x1: f32,
    y1: f32,
    z1: f32,
    step: u32,
}

struct Rv32GpuState {
    max_instructions: u32,
    max_cycles: u32,
    stop_on_syscon: u32,
    stop_on_prompt: u32,
    reset_entry_pc: u32,
    reset_dtb_pa: u32,
    has_linux_dtb: u32,
    batch_instructions: u32,
    batch_cycles: u32,
    status_code: u32,
    fault_addr: u32,
    step_counter: u32,
    allocated_pages: u32,
    dirty_pages: u32,
    ext_meip: u32,
    uart_rx_valid: u32,
    uart_rx_byte: u32,
    uart_rx_head: u32,
    uart_rx_tail: u32,
    uart_tx_valid: u32,
    uart_tx_byte: u32,
    uart_tx_count: u32,
    syscon_written: u32,
    syscon_val: u32,
    insn_cyc_carry: u32,
    uart_tail4: u32,
    uart_nl_hist: u32,
    uart_prev_nl: u32,
    prompt_detected: u32,
    state_mutation_seq: u32,

    total_cycles_lo: u32,
    total_cycles_hi: u32,
    total_instructions_lo: u32,
    total_instructions_hi: u32,
    total_core_structural_evals_lo: u32,
    total_core_structural_evals_hi: u32,
    total_core_relax_evals_lo: u32,
    total_core_relax_evals_hi: u32,
    core_particle_encode_ops_lo: u32,
    core_particle_encode_ops_hi: u32,
    core_particle_decode_ops_lo: u32,
    core_particle_decode_ops_hi: u32,
    core_discarded_bits_lo: u32,
    core_discarded_bits_hi: u32,
    mem_total_word_reads_lo: u32,
    mem_total_word_reads_hi: u32,
    mem_total_word_writes_lo: u32,
    mem_total_word_writes_hi: u32,
    mem_total_junction_evals_lo: u32,
    mem_total_junction_evals_hi: u32,
    mem_particle_encode_ops_lo: u32,
    mem_particle_encode_ops_hi: u32,
    mem_particle_decode_ops_lo: u32,
    mem_particle_decode_ops_hi: u32,
    mem_particle_roundtrip_ops_lo: u32,
    mem_particle_roundtrip_ops_hi: u32,
    mem_discarded_bits_lo: u32,
    mem_discarded_bits_hi: u32,
    mem_retained_ancilla_bits_lo: u32,
    mem_retained_ancilla_bits_hi: u32,

    last_core_coords_0: f32,
    last_core_coords_1: f32,
    last_core_coords_2: f32,
    last_core_coords_3: f32,
    last_core_coords_4: f32,
    last_core_coords_5: f32,
    last_core_coord_len: u32,
    pad_tail: u32,
}

@group(0) @binding(0) var<uniform> cfg: Rv32GpuConfig;
@group(0) @binding(1) var<uniform> dc: PassDUniforms;
@group(0) @binding(2) var<storage, read> ir_tables: array<u32>;
@group(0) @binding(3) var<storage, read> geom_tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> core_coords: array<ParticleWordD>;
@group(0) @binding(5) var<storage, read_write> page_meta: array<u32>;
@group(0) @binding(6) var<storage, read_write> ram_pool: array<ParticleWordD>;
@group(0) @binding(7) var<storage, read_write> uart_io: array<u32>;
@group(0) @binding(8) var<storage, read_write> st: Rv32GpuState;

@group(1) @binding(0) var<storage, read_write> transfer_buf: array<u32>;

var<workgroup> tg_sig: array<atomic<u32>, 1001>;
var<workgroup> tg_bus_addr: u32;
var<workgroup> tg_bus_size: u32;
var<workgroup> tg_done: u32;
var<workgroup> tg_abort_cycle: u32;
var<workgroup> tg_base_step: u32;

// ============================================================================
// 64-bit Counter Helpers
// ============================================================================
fn add_u64_pair(lo: u32, hi: u32, delta: u32) -> vec2<u32> {
    let next_lo: u32 = lo + delta;
    let carry: u32 = select(0u, 1u, next_lo < lo);
    return vec2<u32>(next_lo, hi + carry);
}

fn inc_total_cycles(delta: u32) {
    let v = add_u64_pair(st.total_cycles_lo, st.total_cycles_hi, delta);
    st.total_cycles_lo = v.x; st.total_cycles_hi = v.y;
}
fn inc_total_instructions(delta: u32) {
    let v = add_u64_pair(st.total_instructions_lo, st.total_instructions_hi, delta);
    st.total_instructions_lo = v.x; st.total_instructions_hi = v.y;
}
fn inc_core_structural_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_structural_evals_lo, st.total_core_structural_evals_hi, delta);
    st.total_core_structural_evals_lo = v.x; st.total_core_structural_evals_hi = v.y;
}
fn inc_core_relax_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_relax_evals_lo, st.total_core_relax_evals_hi, delta);
    st.total_core_relax_evals_lo = v.x; st.total_core_relax_evals_hi = v.y;
}
fn inc_core_encode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_encode_ops_lo, st.core_particle_encode_ops_hi, delta);
    st.core_particle_encode_ops_lo = v.x; st.core_particle_encode_ops_hi = v.y;
}
fn inc_core_decode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_decode_ops_lo, st.core_particle_decode_ops_hi, delta);
    st.core_particle_decode_ops_lo = v.x; st.core_particle_decode_ops_hi = v.y;
}
fn inc_core_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.core_discarded_bits_lo, st.core_discarded_bits_hi, delta);
    st.core_discarded_bits_lo = v.x; st.core_discarded_bits_hi = v.y;
}
fn inc_mem_word_reads(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_reads_lo, st.mem_total_word_reads_hi, delta);
    st.mem_total_word_reads_lo = v.x; st.mem_total_word_reads_hi = v.y;
}
fn inc_mem_word_writes(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_writes_lo, st.mem_total_word_writes_hi, delta);
    st.mem_total_word_writes_lo = v.x; st.mem_total_word_writes_hi = v.y;
}
fn inc_mem_junction_evals(delta: u32) {
    let v = add_u64_pair(st.mem_total_junction_evals_lo, st.mem_total_junction_evals_hi, delta);
    st.mem_total_junction_evals_lo = v.x; st.mem_total_junction_evals_hi = v.y;
}
fn inc_mem_encode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_encode_ops_lo, st.mem_particle_encode_ops_hi, delta);
    st.mem_particle_encode_ops_lo = v.x; st.mem_particle_encode_ops_hi = v.y;
}
fn inc_mem_decode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_decode_ops_lo, st.mem_particle_decode_ops_hi, delta);
    st.mem_particle_decode_ops_lo = v.x; st.mem_particle_decode_ops_hi = v.y;
}
fn inc_mem_roundtrip_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_roundtrip_ops_lo, st.mem_particle_roundtrip_ops_hi, delta);
    st.mem_particle_roundtrip_ops_lo = v.x; st.mem_particle_roundtrip_ops_hi = v.y;
}
fn inc_mem_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.mem_discarded_bits_lo, st.mem_discarded_bits_hi, delta);
    st.mem_discarded_bits_lo = v.x; st.mem_discarded_bits_hi = v.y;
}
fn inc_mem_retained_bits(delta: u32) {
    let v = add_u64_pair(st.mem_retained_ancilla_bits_lo, st.mem_retained_ancilla_bits_hi, delta);
    st.mem_retained_ancilla_bits_lo = v.x; st.mem_retained_ancilla_bits_hi = v.y;
}

// ============================================================================
// Theorem A13 Exact Bitsliced 32 x U_n Addressed-Path MUX Tree
// ============================================================================
fn a13_mux4_bitsliced(s_mask: u32, x0: u32, x1: u32) -> u32 {
    let not_s: u32 = ~(s_mask & s_mask);
    let g0: u32 = ~(x0 & not_s);
    let g1: u32 = ~(x1 & s_mask);
    return ~(g0 & g1);
}

fn a13_addressed_mux_tree(word_idx: u32, addr_bits: u32, sel_leaf: u32, sib_leaf: u32) -> u32 {
    let s0: bool = (word_idx & 1u) != 0u;
    let s0_mask: u32 = select(0u, 0xFFFFFFFFu, s0);
    var cur: u32 = select(
        a13_mux4_bitsliced(s0_mask, sel_leaf, sib_leaf),
        a13_mux4_bitsliced(s0_mask, sib_leaf, sel_leaf),
        s0
    );
    for (var lvl: u32 = 1u; lvl < addr_bits; lvl = lvl + 1u) {
        let s: bool = ((word_idx >> lvl) & 1u) != 0u;
        let s_mask: u32 = select(0u, 0xFFFFFFFFu, s);
        cur = select(
            a13_mux4_bitsliced(s_mask, cur, 0u),
            a13_mux4_bitsliced(s_mask, 0u, cur),
            s
        );
    }
    return cur;
}

// ============================================================================
// Pass D Exact 16 b/p Codec (reused verbatim from pass_d.metal & browserGeometryCodec.ts)
// ============================================================================
fn lookup_f2_turns(tab_off: u32, turns: f32) -> f32 {
    let u: f32 = turns * f32(TABLE_W);
    let fl: f32 = floor(u);
    let i0: u32 = bitcast<u32>(i32(fl)) & (TABLE_W - 1u);
    let frac: f32 = u - fl;
    let idx: u32 = tab_off + (i0 << 1u);
    let px: f32 = bitcast<f32>(geom_tables[idx]);
    let py: f32 = bitcast<f32>(geom_tables[idx + 1u]);
    return fma(frac, py, px);
}

fn atan2_fast_pos(y: f32, x: f32) -> f32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mx: f32 = max(ax, ay);
    let mn: f32 = min(ax, ay);
    let a: f32 = mn / mx;
    let s: f32 = a * a;
    var r: f32 = fma(0.0208351, s, -0.0851330);
    r = fma(r, s, 0.1801410);
    r = fma(r, s, -0.3302995);
    r = fma(r, s, 0.9998660);
    r = r * a;
    if (ay > ax) { r = HALF_PI_F - r; }
    if (x < 0.0) { r = PI_F - r; }
    if (y < 0.0) { r = TAU_F - r; }
    return r;
}

fn encode_pass_d_16(word_in: u32, pb_t: f32, lb_t: f32, om_t: f32, sw_t: f32) -> vec3<f32> {
    let kp: u32 = word_in & 255u;
    let kl: u32 = (word_in >> 8u) & 255u;
    let psi_t: f32 = fma(f32(kp), 1.0 / 256.0, pb_t) + om_t;
    let theta: f32 = lookup_f2_turns(dc.table_offs.x, psi_t);
    let sn: f32 = sin(theta);
    let cs: f32 = cos(theta);
    let u: f32 = max(fma(-dc.shell0.x, cs, 0.5), 1e-6);
    let rsu: f32 = inverseSqrt(u);
    let su: f32 = u * rsu;
    let w: f32 = (dc.shell0.x * sn) * rsu;

    var lam_t: f32 = fma(f32(kl), 1.0 / 256.0, lb_t) + sw_t;
    lam_t = lam_t - floor(lam_t);
    let lam_rad: f32 = lam_t * TAU_F;
    let snl: f32 = sin(lam_rad);
    let csl: f32 = cos(lam_rad);

    let suR: f32 = su * R_VESSEL_F;
    let xl: f32 = suR * snl;
    let yl: f32 = suR * csl;
    let zl: f32 = w * H_VESSEL_F;
    let xw: f32 = fma(xl, dc.vessel0.y, fma(-yl, dc.vessel0.z, dc.vessel0.w));
    let yw: f32 = fma(xl, dc.vessel0.z, fma(yl, dc.vessel0.y, dc.vessel1.x));
    return vec3<f32>(xw, yw, zl);
}

fn decode_pass_d_16(pos: vec3<f32>, pb_t: f32, lb_t: f32, om_t: f32, sw_t: f32) -> u32 {
    let dx: f32 = pos.x - dc.vessel0.w;
    let dy: f32 = pos.y - dc.vessel1.x;
    let xl_r: f32 = fma(dx, dc.vessel0.y, dy * dc.vessel0.z);
    let yl_r: f32 = fma(-dx, dc.vessel0.z, dy * dc.vessel0.y);

    let lam_m_t: f32 = atan2_fast_pos(xl_r, yl_r) * INV_TAU_F;
    let tl: f32 = lam_m_t - (lb_t + sw_t);
    let frac_l: f32 = tl - floor(tl);
    var kl_rec: i32 = i32(round(frac_l * 256.0));
    if (kl_rec >= 256) { kl_rec = 0; }

    let u_r: f32 = fma(xl_r, xl_r, yl_r * yl_r) * INV_R_VESSEL2_F;
    let u_rc: f32 = max(u_r, 1e-6);
    let su_r: f32 = u_rc * inverseSqrt(u_rc);
    let cos_th: f32 = fma(-u_r, dc.shell0.y, dc.shell0.z);
    let sin_th: f32 = (pos.z * su_r) * dc.shell0.w;
    let th_meas: f32 = atan2_fast_pos(sin_th, cos_th);

    let u_p: f32 = th_meas * INV_TAU_TAB_F;
    let fl_p: f32 = floor(u_p);
    let j0: u32 = bitcast<u32>(i32(fl_p)) & (TABLE_W - 1u);
    let p_idx: u32 = dc.table_offs.y + (j0 << 1u);
    let ppx: f32 = bitcast<f32>(geom_tables[p_idx]);
    let ppy: f32 = bitcast<f32>(geom_tables[p_idx + 1u]);
    let psi_m_t: f32 = fma(u_p - fl_p, ppy, ppx);

    let tp: f32 = psi_m_t - (pb_t + om_t);
    let frac_p: f32 = tp - floor(tp);
    var kp_rec: i32 = i32(round(frac_p * 256.0));
    if (kp_rec >= 256) { kp_rec = 0; }

    return u32(kp_rec) | (u32(kl_rec) << 8u);
}

fn rv32_encode_word_d(word32: u32, slot_index: u32, step: u32) -> ParticleWordD {
    let sf: f32 = f32((step % 900u) + 1u);
    var om_t: f32 = sf * dc.vessel0.x; om_t = om_t - floor(om_t);
    var sw_t: f32 = sf * SWIRL_TURN_DT_F; sw_t = sw_t - floor(sw_t);
    let s0: u32 = (slot_index * 2u) % 200u;
    let s1: u32 = (slot_index * 2u + 1u) % 200u;
    let pb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s0]);
    let lb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s0]);
    let pb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s1]);
    let lb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s1]);
    let p0 = encode_pass_d_16(word32 & 0xFFFFu, pb0, lb0, om_t, sw_t);
    let p1 = encode_pass_d_16(word32 >> 16u, pb1, lb1, om_t, sw_t);
    return ParticleWordD(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, step);
}

fn rv32_decode_word_d(pw: ParticleWordD, slot_index: u32) -> u32 {
    let sf: f32 = f32((pw.step % 900u) + 1u);
    var om_t: f32 = sf * dc.vessel0.x; om_t = om_t - floor(om_t);
    var sw_t: f32 = sf * SWIRL_TURN_DT_F; sw_t = sw_t - floor(sw_t);
    let s0: u32 = (slot_index * 2u) % 200u;
    let s1: u32 = (slot_index * 2u + 1u) % 200u;
    let pb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s0]);
    let lb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s0]);
    let pb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s1]);
    let lb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s1]);
    let lo: u32 = decode_pass_d_16(vec3<f32>(pw.x0, pw.y0, pw.z0), pb0, lb0, om_t, sw_t);
    let hi: u32 = decode_pass_d_16(vec3<f32>(pw.x1, pw.y1, pw.z1), pb1, lb1, om_t, sw_t);
    return (lo & 0xFFFFu) | ((hi & 0xFFFFu) << 16u);
}

// ============================================================================
// Bit-Packed On-Chip Signal SRAM Helpers
// ============================================================================
fn tg_get(w: u32) -> u32 {
    return (atomicLoad(&tg_sig[w >> 5u]) >> (w & 31u)) & 1u;
}

fn tg_set(w: u32, v: u32) {
    let mask: u32 = 1u << (w & 31u);
    if (v != 0u) {
        atomicOr(&tg_sig[w >> 5u], mask);
    } else {
        atomicAnd(&tg_sig[w >> 5u], ~mask);
    }
}

fn read_bus_addr_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let wire: u32 = cfg.bus_mem_addr[i >> 2u][i & 3u];
        v = v | (tg_get(wire) << i);
    }
    return v;
}

fn read_bus_wdata_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let wire: u32 = cfg.bus_mem_wdata[i >> 2u][i & 3u];
        v = v | (tg_get(wire) << i);
    }
    return v;
}

fn read_latch_bits_u32_tg(offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    let latches_off: u32 = cfg.ir_off1.z;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let q_wire: u32 = ir_tables[latches_off + (offset + i) * 2u] & 0xFFFFu;
        v = v | (tg_get(q_wire) << i);
    }
    return v;
}

fn write_ext_u32_tg(base_wire: u32, val: u32) {
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        tg_set(base_wire + i, (val >> i) & 1u);
    }
}

fn eval_levelized_phase_tg(gates_off: u32, levels_off: u32, num_levels: u32, tid: u32) {
    for (var lv: u32 = 0u; lv < num_levels; lv = lv + 1u) {
        let lidx: u32 = levels_off + lv * 2u;
        let base: u32 = ir_tables[lidx];
        let cnt: u32  = ir_tables[lidx + 1u];
        for (var k: u32 = tid; k < cnt; k = k + WG_SIZE) {
            let gidx: u32 = gates_off + (base + k) * 2u;
            let w0: u32 = ir_tables[gidx];
            let dst: u32 = w0 & 0xFFFFu;
            let a: u32   = w0 >> 16u;
            let b: u32   = ir_tables[gidx + 1u] & 0xFFFFu;
            let val: u32 = (tg_get(a) & tg_get(b)) ^ 1u;
            tg_set(dst, val);
        }
        workgroupBarrier();
    }
}

fn settle_all_latches_4phase_tg(tid: u32) {
    let total_latches: u32 = cfg.dims0.y;
    let latches_off: u32 = cfg.ir_off1.z;

    var d_arr: array<u32, 7>;
    var q_arr: array<u32, 7>;
    var qb_arr: array<u32, 7>;
    var qw_arr: array<u32, 7>;
    var qbw_arr: array<u32, 7>;
    var count_local: u32 = 0u;

    for (var li: u32 = tid; li < total_latches; li = li + WG_SIZE) {
        let lidx: u32 = latches_off + li * 2u;
        let w0: u32 = ir_tables[lidx];
        let w1: u32 = ir_tables[lidx + 1u];
        let q_wire: u32  = w0 & 0xFFFFu;
        let qb_wire: u32 = w0 >> 16u;
        let din_wire: u32 = w1 & 0xFFFFu;
        d_arr[count_local]   = tg_get(din_wire);
        q_arr[count_local]   = tg_get(q_wire);
        qb_arr[count_local]  = tg_get(qb_wire);
        qw_arr[count_local]  = q_wire;
        qbw_arr[count_local] = qb_wire;
        count_local = count_local + 1u;
    }
    workgroupBarrier();

    for (var idx: u32 = 0u; idx < count_local; idx = idx + 1u) {
        let d_in: u32 = d_arr[idx];
        var q: u32    = q_arr[idx];
        var qb: u32   = qb_arr[idx];
        var sm: u32   = 1u;
        var rm: u32   = 1u;
        var qm: u32   = q;
        var qmb: u32  = qb;
        var ss: u32   = 1u;
        var rs: u32   = 1u;

        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm = (d_in & 1u) ^ 1u; rm = (sm & 1u) ^ 1u;
            qm = (sm & qmb) ^ 1u;  qmb = (rm & qm) ^ 1u;
            ss = 1u; rs = 1u;
            q = (ss & qb) ^ 1u; qb = (rs & q) ^ 1u;
        }
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm = 1u; rm = 1u;
            qm = (sm & qmb) ^ 1u;  qmb = (rm & qm) ^ 1u;
            ss = 1u; rs = 1u;
            q = (ss & qb) ^ 1u; qb = (rs & q) ^ 1u;
        }
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm = 1u; rm = 1u;
            qm = (sm & qmb) ^ 1u;  qmb = (rm & qm) ^ 1u;
            ss = (qm & 1u) ^ 1u; rs = (ss & 1u) ^ 1u;
            q = (ss & qb) ^ 1u; qb = (rs & q) ^ 1u;
        }
        for (var p: u32 = 0u; p < 3u; p = p + 1u) {
            sm = 1u; rm = 1u;
            qm = (sm & qmb) ^ 1u;  qmb = (rm & qm) ^ 1u;
            ss = 1u; rs = 1u;
            q = (ss & qb) ^ 1u; qb = (rs & q) ^ 1u;
        }

        tg_set(qw_arr[idx], q);
        tg_set(qbw_arr[idx], qb);
    }
    if (tid == 0u) {
        tg_set(cfg.ext0.z, 0u);
        tg_set(cfg.ext0.w, 0u);
    }
    workgroupBarrier();
}

// ============================================================================
// GPU-Private Particle Memory Read / Write Primitives (Pass D)
// ============================================================================
fn gpu_read_leaf_d(widx: u32) -> u32 {
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        let pw = rv32_encode_word_d(0u, widx, step);
        let dec: u32 = rv32_decode_word_d(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        inc_mem_roundtrip_ops(1u);
        return dec;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    var pw: ParticleWordD = ram_pool[pool_idx];
    if (pw.step == 0u) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        pw = rv32_encode_word_d(0u, widx, step);
        ram_pool[pool_idx] = pw;
        let dec: u32 = rv32_decode_word_d(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        return dec;
    }
    let dec: u32 = rv32_decode_word_d(pw, widx);
    inc_mem_decode_ops(1u);
    return dec;
}

fn gpu_a13_read_word_d(word_idx: u32) -> u32 {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    let sel_leaf: u32 = gpu_read_leaf_d(w);
    let sib_leaf: u32 = gpu_read_leaf_d(w ^ 1u);
    let out: u32 = a13_addressed_mux_tree(w, cfg.mem0.x, sel_leaf, sib_leaf);
    inc_mem_word_reads(1u);
    inc_mem_junction_evals(cfg.mem1.w);
    return out;
}

fn gpu_load_bytes_d(ofs: u32, size: u32) -> u32 {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return 0u;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let w0: u32 = gpu_a13_read_word_d(widx);
    var val: u32 = 0u;
    if (lane + size <= 4u) {
        val = w0 >> (lane * 8u);
    } else {
        let w1: u32 = gpu_a13_read_word_d(widx + 1u);
        val = (w0 >> (lane * 8u)) | (w1 << ((4u - lane) * 8u));
    }
    if (size == 1u) { return val & 0xFFu; }
    if (size == 2u) { return val & 0xFFFFu; }
    return val;
}

fn gpu_write_word_masked_d(word_idx: u32, val: u32, byte_mask: u32) -> bool {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    var bit_mask: u32 = 0u;
    var bits_written: u32 = 0u;
    if ((byte_mask & 1u) != 0u) { bit_mask = bit_mask | 0x000000FFu; bits_written = bits_written + 8u; }
    if ((byte_mask & 2u) != 0u) { bit_mask = bit_mask | 0x0000FF00u; bits_written = bits_written + 8u; }
    if ((byte_mask & 4u) != 0u) { bit_mask = bit_mask | 0x00FF0000u; bits_written = bits_written + 8u; }
    if ((byte_mask & 8u) != 0u) { bit_mask = bit_mask | 0xFF000000u; bits_written = bits_written + 8u; }
    if (bit_mask == 0u) { return true; }

    let pidx: u32 = w >> RV32_PAGE_SHIFT_U;
    var phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U && st.allocated_pages >= cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + (w << 2u);
        return false;
    }

    var prev_word: u32 = 0u;
    if (bit_mask != 0xFFFFFFFFu || cfg.dims0.w != 0u) {
        prev_word = gpu_read_leaf_d(w);
    }

    if (phys_page == RV32_UNALLOC_PAGE_U) {
        phys_page = st.allocated_pages;
        st.allocated_pages = phys_page + 1u;
        page_meta[pidx] = phys_page;
        let pbase: u32 = phys_page << RV32_PAGE_SHIFT_U;
        for (var k: u32 = 0u; k < RV32_PAGE_WORDS_U; k = k + 1u) {
            ram_pool[pbase + k].step = 0u;
        }
    }

    let next_word: u32 = (prev_word & ~bit_mask) | (val & bit_mask);
    let step: u32 = st.step_counter;
    st.step_counter = step + 1u;
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (w & RV32_PAGE_MASK_U);
    ram_pool[pool_idx] = rv32_encode_word_d(next_word, w, step);
    inc_mem_encode_ops(1u);

    let dirty_idx: u32 = cfg.mem0.w + pidx;
    if (page_meta[dirty_idx] == 0u) {
        page_meta[dirty_idx] = 1u;
        st.dirty_pages = st.dirty_pages + 1u;
    }
    if (cfg.dims0.w == 0u) {
        inc_mem_discarded_bits(bits_written);
    } else {
        inc_mem_retained_bits(bits_written);
    }
    inc_mem_word_writes(1u);
    inc_mem_junction_evals(bits_written);
    return true;
}

fn gpu_store_bytes_d(ofs: u32, size: u32, val: u32) -> bool {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let raw_mask: u32 = select(select(0xFu, 0x3u, size == 2u), 0x1u, size == 1u);
    if (lane + size <= 4u) {
        return gpu_write_word_masked_d(widx, val << (lane * 8u), raw_mask << lane);
    }
    let p0: u32 = (widx & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    let p1: u32 = ((widx + 1u) & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    var needed: u32 = 0u;
    if (page_meta[p0] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (p1 != p0 && page_meta[p1] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (st.allocated_pages + needed > cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let mask0: u32 = (raw_mask << lane) & 0xFu;
    let mask1: u32 = (raw_mask >> (4u - lane)) & 0xFu;
    if (!gpu_write_word_masked_d(widx, val << (lane * 8u), mask0)) { return false; }
    return gpu_write_word_masked_d(widx + 1u, val >> ((4u - lane) * 8u), mask1);
}

// ============================================================================
// Auxiliary & Reset Kernels (Pass D)
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_init_page_table(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let num_pages: u32 = cfg.mem0.w;
    if (idx < num_pages) {
        page_meta[idx] = RV32_UNALLOC_PAGE_U;
        page_meta[num_pages + idx] = 0u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_clear_pool_steps(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx < dc.op_params.y) {
        ram_pool[dc.op_params.x + idx].step = 0u;
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_alloc_pages() {
    let count: u32 = dc.op_params.x;
    let mark_dirty: u32 = dc.op_params.y;
    let num_pages: u32 = cfg.mem0.w;
    for (var i: u32 = 0u; i < count; i = i + 1u) {
        let pidx: u32 = transfer_buf[i];
        if (pidx >= num_pages) { continue; }
        if (page_meta[pidx] == RV32_UNALLOC_PAGE_U) {
            if (st.allocated_pages >= cfg.mem1.x) {
                st.status_code = RV32_STATUS_POOL_EXHAUSTED;
                return;
            }
            page_meta[pidx] = st.allocated_pages;
            st.allocated_pages = st.allocated_pages + 1u;
        }
        if (mark_dirty != 0u && page_meta[num_pages + pidx] == 0u) {
            page_meta[num_pages + pidx] = 1u;
            st.dirty_pages = st.dirty_pages + 1u;
        }
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_bulk_encode_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= dc.op_params.y) { return; }
    let w: u32 = transfer_buf[idx];
    let widx: u32 = dc.op_params.x + idx;
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) { return; }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    if (w != 0u || ram_pool[pool_idx].step != 0u) {
        let step: u32 = dc.op_params.z + idx;
        ram_pool[pool_idx] = rv32_encode_word_d(w, widx, step);
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_write_bytes() {
    let base_ofs: u32 = dc.op_params.x;
    let byte_len: u32 = dc.op_params.y;
    st.status_code = RV32_STATUS_OK;
    var i: u32 = 0u;
    while (i < byte_len && ((base_ofs + i) & 3u) != 0u) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_d(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
    while (i + 4u <= byte_len) {
        let b0: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        let i1: u32 = i + 1u;
        let b1: u32 = (transfer_buf[i1 >> 2u] >> ((i1 & 3u) * 8u)) & 0xFFu;
        let i2: u32 = i + 2u;
        let b2: u32 = (transfer_buf[i2 >> 2u] >> ((i2 & 3u) * 8u)) & 0xFFu;
        let i3: u32 = i + 3u;
        let b3: u32 = (transfer_buf[i3 >> 2u] >> ((i3 & 3u) * 8u)) & 0xFFu;
        let w: u32 = b0 | (b1 << 8u) | (b2 << 16u) | (b3 << 24u);
        if (!gpu_store_bytes_d(base_ofs + i, 4u, w)) { return; }
        i = i + 4u;
    }
    while (i < byte_len) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_d(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_read_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= dc.op_params.y) { return; }
    let widx: u32 = dc.op_params.x + idx;
    if (widx >= cfg.mem0.y) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordD = ram_pool[pool_idx];
    transfer_buf[idx] = select(rv32_decode_word_d(pw, widx), 0u, pw.step == 0u);
}

fn build_reset_latch_word(w: u32) -> u32 {
    var bits: u32 = 0u;
    let base_li: u32 = w * 32u;
    let count: u32 = min(32u, cfg.dims0.y - base_li);
    let latches_off: u32 = cfg.ir_off1.z;
    let pc_off: u32 = cfg.bus2.y;
    let a0_off: u32 = cfg.bus2.z + 10u * 32u;
    let a1_off: u32 = cfg.bus2.z + 11u * 32u;
    for (var k: u32 = 0u; k < count; k = k + 1u) {
        let li: u32 = base_li + k;
        let init_val: u32 = (ir_tables[latches_off + li * 2u + 1u] >> 16u) & 1u;
        var b: u32 = init_val;
        if (li >= pc_off && li < pc_off + 32u) {
            b = (st.reset_entry_pc >> (li - pc_off)) & 1u;
        } else if (st.has_linux_dtb != 0u) {
            if (li >= a0_off && li < a0_off + 32u) {
                b = 0u;
            } else if (li >= a1_off && li < a1_off + 32u) {
                b = (st.reset_dtb_pa >> (li - a1_off)) & 1u;
            }
        }
        if (b != 0u) { bits = bits | (1u << k); }
    }
    return bits;
}

@compute @workgroup_size(256)
fn rv32_wgsl_reset_cold(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;
    if (tid == 0u) {
        st.ext_meip = 0u;
        st.uart_rx_valid = 0u;
        st.uart_rx_byte = 0u;
        st.uart_rx_head = 0u;
        st.uart_rx_tail = 0u;
        st.uart_tx_valid = 0u;
        st.uart_tx_byte = 0u;
        st.uart_tx_count = 0u;
        st.syscon_written = 0u;
        st.syscon_val = 0u;
        st.insn_cyc_carry = 0u;
        st.uart_tail4 = 0u;
        st.uart_nl_hist = 0u;
        st.uart_prev_nl = 1u;
        st.prompt_detected = 0u;
        st.state_mutation_seq = st.state_mutation_seq + 1u;

        st.total_cycles_lo = 0u; st.total_cycles_hi = 0u;
        st.total_instructions_lo = 0u; st.total_instructions_hi = 0u;
        st.total_core_structural_evals_lo = 0u; st.total_core_structural_evals_hi = 0u;
        st.total_core_relax_evals_lo = 0u; st.total_core_relax_evals_hi = 0u;
        st.core_particle_encode_ops_lo = 0u; st.core_particle_encode_ops_hi = 0u;
        st.core_particle_decode_ops_lo = 0u; st.core_particle_decode_ops_hi = 0u;
        st.core_discarded_bits_lo = 0u; st.core_discarded_bits_hi = 0u;
        st.mem_total_word_reads_lo = 0u; st.mem_total_word_reads_hi = 0u;
        st.mem_total_word_writes_lo = 0u; st.mem_total_word_writes_hi = 0u;
        st.mem_total_junction_evals_lo = 0u; st.mem_total_junction_evals_hi = 0u;
        st.mem_particle_encode_ops_lo = 0u; st.mem_particle_encode_ops_hi = 0u;
        st.mem_particle_decode_ops_lo = 0u; st.mem_particle_decode_ops_hi = 0u;
        st.mem_particle_roundtrip_ops_lo = 0u; st.mem_particle_roundtrip_ops_hi = 0u;
        st.mem_discarded_bits_lo = 0u; st.mem_discarded_bits_hi = 0u;
        st.mem_retained_ancilla_bits_lo = 0u; st.mem_retained_ancilla_bits_hi = 0u;
        st.status_code = RV32_STATUS_OK;
        if (st.step_counter == 0u) { st.step_counter = 1u; }
        tg_base_step = st.step_counter;
    }
    workgroupBarrier();

    let base_step: u32 = tg_base_step;
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let bits: u32 = build_reset_latch_word(w);
        let pw = rv32_encode_word_d(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        core_coords[w] = pw;
        let _ver: u32 = rv32_decode_word_d(pw, RV32_CORE_SLOT_BASE + w);
    }
    storageBarrier();
    workgroupBarrier();

    if (tid == 0u) {
        st.step_counter = base_step + latch_words;
        inc_core_encode_ops(latch_words);
        inc_core_decode_ops(latch_words);
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.x0;
        st.last_core_coords_1 = s0.y0;
        st.last_core_coords_2 = s0.z0;
        st.last_core_coords_3 = s0.x1;
        st.last_core_coords_4 = s0.y1;
        st.last_core_coords_5 = s0.z1;
        st.last_core_coord_len = 6u;
    }
}

// ============================================================================
// FUSED SINGLE-WORKGROUP MULTI-INSTRUCTION WEBGPU EXECUTION KERNEL (PASS D)
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_step_fused(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;

    for (var i: u32 = tid; i < RV32_TG_SIG_WORDS; i = i + WG_SIZE) {
        atomicStore(&tg_sig[i], 0u);
    }
    if (tid == 0u) {
        st.batch_instructions = 0u;
        st.batch_cycles = 0u;
        st.status_code = RV32_STATUS_OK;
        tg_done = 0u;
        tg_abort_cycle = 0u;
    }
    workgroupBarrier();

    let max_insns: u32 = st.max_instructions;
    let max_cycs: u32 = st.max_cycles;
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;
    let latches_off: u32 = cfg.ir_off1.z;

    loop {
        if (tid == 0u) {
            if (st.batch_instructions >= max_insns || st.batch_cycles >= max_cycs || st.status_code != RV32_STATUS_OK) {
                tg_done = 1u;
            } else {
                if (st.insn_cyc_carry == 0u) {
                    st.uart_tx_valid = 0u;
                    st.syscon_written = 0u;
                }
                if (st.uart_rx_valid == 0u && st.uart_rx_head != st.uart_rx_tail) {
                    st.uart_rx_byte = uart_io[st.uart_rx_head % RV32_UART_BUF_CAP] & 0xFFu;
                    st.uart_rx_head = st.uart_rx_head + 1u;
                    st.uart_rx_valid = 1u;
                }
                tg_set(cfg.ext0.x, 0u);
                tg_set(cfg.ext0.y, 1u);
                tg_set(cfg.ext0.z, 0u);
                tg_set(cfg.ext0.w, 0u);
                tg_set(cfg.ext1.z, st.ext_meip & 1u);
                tg_abort_cycle = 0u;
            }
        }
        if (workgroupUniformLoad(&tg_done) != 0u) { break; }

        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            let bits: u32 = rv32_decode_word_d(core_coords[w], RV32_CORE_SLOT_BASE + w);
            let base_li: u32 = w * 32u;
            let count: u32 = min(32u, total_latches - base_li);
            for (var k: u32 = 0u; k < count; k = k + 1u) {
                let q: u32 = (bits >> k) & 1u;
                let w0: u32 = ir_tables[latches_off + (base_li + k) * 2u];
                tg_set(w0 & 0xFFFFu, q);
                tg_set(w0 >> 16u, 1u - q);
            }
        }
        if (tid == 0u) {
            inc_core_decode_ops(latch_words);
        }
        workgroupBarrier();

        eval_levelized_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.dims1.x, tid);

        if (tid == 0u) {
            if (tg_get(cfg.bus0.x) != 0u) {
                let pc: u32 = read_latch_bits_u32_tg(cfg.bus2.y, 32u);
                let ir_word: u32 = gpu_a13_read_word_d((pc - RV32_RAM_BASE_U) >> 2u);
                write_ext_u32_tg(cfg.ext1.x, ir_word);
            }
        }
        workgroupBarrier();

        eval_levelized_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.dims1.y, tid);

        if (tid == 0u) {
            let addr: u32 = read_bus_addr_tg();
            let sz_code: u32 = tg_get(cfg.bus1.z) | (tg_get(cfg.bus1.w) << 1u);
            let size: u32 = select(select(4u, 2u, sz_code == 1u), 1u, sz_code == 0u);
            tg_bus_addr = addr;
            tg_bus_size = size;

            var mem_val: u32 = 0u;
            if (tg_get(cfg.bus0.y) != 0u) {
                mem_val = gpu_load_bytes_d(addr - RV32_RAM_BASE_U, size);
            } else if (tg_get(cfg.bus0.z) != 0u) {
                if (addr == RV32_UART_BASE_U) {
                    if (st.uart_rx_valid != 0u) {
                        mem_val = st.uart_rx_byte;
                        st.uart_rx_valid = 0u;
                    }
                } else if (addr == RV32_UART_BASE_U + 5u) {
                    mem_val = 0x60u | select(0u, 1u, st.uart_rx_valid != 0u);
                }
            }
            write_ext_u32_tg(cfg.ext1.y, mem_val);
        }
        workgroupBarrier();

        eval_levelized_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.dims1.z, tid);

        if (tid == 0u) {
            if (tg_get(cfg.bus0.w) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                let ok: bool = gpu_store_bytes_d(tg_bus_addr - RV32_RAM_BASE_U, tg_bus_size, wdata);
                if (!ok && st.status_code == RV32_STATUS_POOL_EXHAUSTED) {
                    tg_abort_cycle = 1u;
                }
            } else if (tg_get(cfg.bus1.x) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                let ch: u32 = wdata & 0xFFu;
                st.uart_tx_valid = 1u;
                st.uart_tx_byte = ch;
                if (st.uart_tx_count < RV32_UART_BUF_CAP) {
                    uart_io[RV32_UART_BUF_CAP + st.uart_tx_count] = ch;
                    st.uart_tx_count = st.uart_tx_count + 1u;
                    if (ch != 0u) {
                        let nl_hist: u32 = ((st.uart_nl_hist << 1u) | st.uart_prev_nl) & 0xFu;
                        let t4: u32 = (st.uart_tail4 << 8u) | ch;
                        st.uart_nl_hist = nl_hist;
                        st.uart_prev_nl = select(0u, 1u, ch == 10u || ch == 13u);
                        st.uart_tail4 = t4;
                        if (st.prompt_detected == 0u &&
                            ((nl_hist >> 3u) & 1u) != 0u &&
                            (t4 == PROMPT_TILDE_HASH || t4 == PROMPT_SLASH_HASH)) {
                            st.prompt_detected = 1u;
                        }
                    }
                } else {
                    st.status_code = RV32_STATUS_UART_TX_FULL;
                }
            } else if (tg_get(cfg.bus1.y) != 0u) {
                let wdata: u32 = read_bus_wdata_tg();
                st.syscon_written = 1u;
                st.syscon_val = wdata;
            }
            tg_base_step = st.step_counter;
        }
        if (workgroupUniformLoad(&tg_abort_cycle) != 0u) { break; }

        settle_all_latches_4phase_tg(tid);

        let base_step: u32 = tg_base_step;
        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            var bits: u32 = 0u;
            let base_li: u32 = w * 32u;
            let count: u32 = min(32u, total_latches - base_li);
            for (var k: u32 = 0u; k < count; k = k + 1u) {
                let q_wire: u32 = ir_tables[latches_off + (base_li + k) * 2u] & 0xFFFFu;
                if (tg_get(q_wire) != 0u) {
                    bits = bits | (1u << k);
                }
            }
            core_coords[w] = rv32_encode_word_d(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        }
        storageBarrier();
        workgroupBarrier();

        if (tid == 0u) {
            st.step_counter = base_step + latch_words;
            inc_core_encode_ops(latch_words);
            inc_core_discarded_bits(total_latches);
            inc_total_cycles(1u);
            st.batch_cycles = st.batch_cycles + 1u;
            inc_core_structural_evals(cfg.mem1.y);
            inc_core_relax_evals(cfg.mem1.z);
            st.state_mutation_seq = st.state_mutation_seq + 1u;

            st.insn_cyc_carry = st.insn_cyc_carry + 1u;
            let retired: bool = (tg_get(cfg.bus2.x) == 0u) || (st.insn_cyc_carry >= 64u);
            if (retired) {
                st.insn_cyc_carry = 0u;
                inc_total_instructions(1u);
                st.batch_instructions = st.batch_instructions + 1u;
                if (st.status_code == RV32_STATUS_OK) {
                    if (st.stop_on_syscon != 0u && st.syscon_written != 0u) {
                        st.status_code = RV32_STATUS_SYSCON_STOP;
                    } else if (st.stop_on_prompt != 0u && st.prompt_detected != 0u) {
                        st.status_code = RV32_STATUS_PROMPT_REACHED;
                    }
                }
            }
        }
        workgroupBarrier();
    }

    if (tid == 0u) {
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.x0;
        st.last_core_coords_1 = s0.y0;
        st.last_core_coords_2 = s0.z0;
        st.last_core_coords_3 = s0.x1;
        st.last_core_coords_4 = s0.y1;
        st.last_core_coords_5 = s0.z1;
        st.last_core_coord_len = 6u;
    }
}

// ============================================================================
// STRICTLY READ-ONLY GPU SNAPSHOT & RAM EXPORT KERNELS (PASS D)
// ============================================================================
var<private> priv_words: array<u32, 51>;

fn extract_bits_priv(bit_offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        if (((priv_words[li >> 5u] >> (li & 31u)) & 1u) != 0u) {
            v = v | (1u << i);
        }
    }
    return v;
}

@compute @workgroup_size(1)
fn rv32_wgsl_export_snapshot() {
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = 0u; w < latch_words; w = w + 1u) {
        let dec: u32 = rv32_decode_word_d(core_coords[w], RV32_CORE_SLOT_BASE + w);
        priv_words[w] = dec;
        transfer_buf[62u + w] = dec;
    }
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        transfer_buf[r] = extract_bits_priv(cfg.bus2.z + r * 32u, 32u);
    }
    transfer_buf[32u] = extract_bits_priv(cfg.bus2.y, 32u);
    transfer_buf[33u] = extract_bits_priv(cfg.bus2.w, 1u);
    transfer_buf[34u] = extract_bits_priv(cfg.arch0.x, 1u);
    transfer_buf[35u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch0.y, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch0.z, 1u) != 0u) |
        select(0u, 3u << 11u, extract_bits_priv(cfg.arch0.w, 1u) != 0u);
    transfer_buf[36u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch1.x, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch1.y, 1u) != 0u) |
        select(0u, 1u << 11u, extract_bits_priv(cfg.arch1.z, 1u) != 0u);
    transfer_buf[37u] =
        (extract_bits_priv(cfg.arch1.w, cfg.arch2.x) << 2u) |
        extract_bits_priv(cfg.arch2.y, 1u);
    transfer_buf[38u] = extract_bits_priv(cfg.arch2.z, cfg.arch2.w);
    transfer_buf[39u] =
        select(0u, 1u, extract_bits_priv(cfg.arch3.x, 1u) != 0u) |
        select(0u, 4u, extract_bits_priv(cfg.arch3.y, 1u) != 0u);
    transfer_buf[40u] = extract_bits_priv(cfg.arch3.z, 32u);
    transfer_buf[41u] = extract_bits_priv(cfg.arch3.w, cfg.arch4.x) << 2u;
    transfer_buf[42u] = extract_bits_priv(cfg.arch4.y, 32u);
    transfer_buf[43u] = extract_bits_priv(cfg.arch4.z, 32u);
    transfer_buf[44u] = extract_bits_priv(cfg.arch4.w, 32u);
    transfer_buf[45u] = extract_bits_priv(cfg.arch4.w + 32u, 32u);
    transfer_buf[46u] = extract_bits_priv(cfg.arch5.x, 32u);
    transfer_buf[47u] = extract_bits_priv(cfg.arch5.x + 32u, 32u);
    transfer_buf[48u] = extract_bits_priv(cfg.arch5.y, 32u);
    transfer_buf[49u] = extract_bits_priv(cfg.arch5.y + 32u, 32u);
    transfer_buf[50u] = extract_bits_priv(cfg.arch5.z, 32u);
    transfer_buf[51u] = extract_bits_priv(cfg.arch5.z + 32u, 32u);
    transfer_buf[52u] = extract_bits_priv(cfg.arch5.w, 1u);
    transfer_buf[53u] = extract_bits_priv(cfg.arch6.x, 1u);
    transfer_buf[54u] = extract_bits_priv(cfg.arch6.y, cfg.arch6.z) << 2u;
    transfer_buf[55u] = st.ext_meip;
    transfer_buf[56u] = st.uart_rx_valid;
    transfer_buf[57u] = st.uart_rx_byte;
    transfer_buf[58u] = st.uart_tx_valid;
    transfer_buf[59u] = st.uart_tx_byte;
    transfer_buf[60u] = st.syscon_val;
    transfer_buf[61u] = st.syscon_written;
}

@compute @workgroup_size(256)
fn rv32_wgsl_export_ram(@builtin(global_invocation_id) gid: vec3<u32>) {
    let widx: u32 = gid.x;
    if (widx >= cfg.mem0.y) { return; }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[widx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordD = ram_pool[pool_idx];
    transfer_buf[widx] = select(rv32_decode_word_d(pw, widx), 0u, pw.step == 0u);
}
`,yp=`// ============================================================================
// Aquarius Wave 008 — A0 Contracted LUT5 & LUT3 WebGPU WGSL RV32IMA Kernels
// Codec Family: Pass H (v2 EFT 57.585 b/p alphabet, 32-bit guest payload, 24 B/word)
//
// Executes \`lanes/gpu-optimization\` compiled A0 schedules directly in GPU-private
// WebGPU storage buffers (\`bufferOwnership: 'gpu-device-buffer'\`):
//   - A0 LUT5 Wavefront: 7,243 LUT5 ops (3.96x vs 28,699 NANDs), 100 levels,
//     35 workgroupBarrier() stages/cycle (14.37x reduction vs 503 raw stages).
//   - A0 LUT3 Wavefront: 10,085 LUT3 ops (2.85x vs 28,699 NANDs), 194 levels,
//     50 workgroupBarrier() stages/cycle (10.06x reduction vs 503 raw stages).
//
// Key WGSL Engineering Guarantees (Standard WebGPU 1.0, ZERO extensions):
//   1. Zero-atomic word-aligned on-chip SRAM: \`var<workgroup> tg_sig: array<u32, 448>\`
//      (1,792 B SRAM <= 16,384 B WebGPU 1.0 minimum -> 18+ workgroups per 32 KiB CU).
//      Wide epochs own disjoint 32-bit words (1 pure store per 32 ops, 0 atomics,
//      mathematically data-race free); narrow WARP_CHAIN epochs execute sequentially
//      on tid==0 with zero interior barriers and 1 uniform exit workgroupBarrier().
//   2. Zero-indirection core latch decode (1 u32 store per latch word) + 32-lane
//      word-parallel AQ-8R 4-phase x 3-pass latch relaxation fused with Pass H
//      particle re-encoding (51 parallel words, 0 scalar bit loops).
//   3. Adaptive workgroup occupancy via WGSL pipeline-overridable \`override WG_SIZE\`
//      (32 / 64 / 128 / 256; default 64 completes all 51 latch words & all 43 widest
//      level words in a single wave with minimal barrier fan-in).
//   4. Transactional \`pool_exhausted\` abort before latch commit, exact in-kernel
//      BusyBox prompt detection (\`~ # \` / \`/ # \`), and Theorem A13 32 x U_n RAM.
// ============================================================================

override WG_SIZE: u32 = 64u;

const RV32_RAM_BASE_U: u32 = 0x80000000u;
const RV32_UART_BASE_U: u32 = 0x10000000u;
const RV32_PAGE_WORDS_U: u32 = 1024u;
const RV32_PAGE_SHIFT_U: u32 = 10u;
const RV32_PAGE_MASK_U: u32 = 1023u;
const RV32_UNALLOC_PAGE_U: u32 = 0xFFFFFFFFu;
const RV32_CORE_SLOT_BASE: u32 = 0x70000000u;
const RV32_UART_BUF_CAP: u32 = 4096u;
const RV32_LATCH_WORDS_U: u32 = 51u;
const A0_TG_SIG_WORDS: u32 = 448u; // 14,336 bits >= LUT5 (~10k) & LUT3 (~13.4k); 1,792 B SRAM

const RV32_STATUS_OK: u32 = 0u;
const RV32_STATUS_POOL_EXHAUSTED: u32 = 1u;
const RV32_STATUS_RAM_OOB: u32 = 2u;
const RV32_STATUS_UART_TX_FULL: u32 = 3u;
const RV32_STATUS_SYSCON_STOP: u32 = 4u;
const RV32_STATUS_PROMPT_REACHED: u32 = 5u;

// BusyBox root shell prompt 4-byte signatures: "~ # " and "/ # "
const PROMPT_TILDE_HASH: u32 = 0x7e202320u;
const PROMPT_SLASH_HASH: u32 = 0x2f202320u;

// Pass H constants (exact match to pass_h.wgsl & particles_pass_h.cu)
const A_MIN: f32 = 0.12;
const A_MAX: f32 = 0.40;
const TAU_OVER_2_32_F: f32 = 1.46291811997656396e-09;
const TAN15_F: f32 = 0.26794919243112270647;
const TAN75_F: f32 = 3.73205080756887729353;
const W_HALF: u32 = 1024u;
const SWIRL_U32_DT: u32 = 28633115u;
const TAB_PSI_U32_OFF: u32 = 4096u; // 1024 entries * 4 u32

struct Rv32GpuConfig {
    dims0: vec4<u32>,   // x=total_remapped_wires, y=total_latches, z=latch_words, w=erasure_mode
    dims1: vec4<u32>,   // x=n_epochs_fetch, y=n_epochs_pre, z=n_epochs_post, w=is_lut5
    mem0: vec4<u32>,    // x=ram_addr_bits, y=ram_words, z=ram_bytes, w=num_guest_pages
    mem1: vec4<u32>,    // x=pool_capacity_pages, y=core_struct_evals, z=core_relax_evals, w=evals_per_word_read
    ir_off0: vec4<u32>, // x=luts_fetch_off, y=levels_fetch_off, z=luts_pre_off, w=levels_pre_off
    ir_off1: vec4<u32>, // x=luts_post_off, y=levels_post_off, z=latch_din_off, w=latch_init_off
    ext0: vec4<u32>,    // x=epochs_fetch_off, y=epochs_pre_off, z=epochs_post_off, w=pad
    ext1: vec4<u32>,    // x=instr_word(1), y=mem_in_word(2), z=meip_bit(2), w=latch_q_word_base(3)
    bus0: vec4<u32>,    // x=ref_need_fetch, y=ref_mem_read_ram, z=ref_mem_read_uart, w=ref_mem_write_ram
    bus1: vec4<u32>,    // x=ref_mem_write_uart, y=ref_mem_write_syscon, z=ref_mem_size0, w=ref_mem_size1
    bus2: vec4<u32>,    // x=ref_m_active, y=pc_latch_offset, z=regs_latch_offset, w=priv_latch_offset
    arch0: vec4<u32>,   // x=wfi_off, y=mstatus_mie, z=mstatus_mpie, w=mstatus_mpp
    arch1: vec4<u32>,   // x=mie_msie, y=mie_mtie, z=mie_meie, w=mtvec_base_off
    arch2: vec4<u32>,   // x=mtvec_base_width, y=mtvec_mode_off, z=mcounteren_off, w=mcounteren_width
    arch3: vec4<u32>,   // x=mcountinhibit_cy, y=mcountinhibit_ir, z=mscratch_off, w=mepc_off
    arch4: vec4<u32>,   // x=mepc_width, y=mcause_off, z=mtval_off, w=mcycle_off
    arch5: vec4<u32>,   // x=minstret_off, y=mtime_off, z=mtimecmp_off, w=msip_off
    arch6: vec4<u32>,   // x=lr_valid_off, y=lr_addr_off, z=lr_addr_width, w=pad
    bus_mem_addr: array<vec4<u32>, 8>,  // 32 ref_mem_addr (bit 15 = invert)
    bus_mem_wdata: array<vec4<u32>, 8>, // 32 ref_mem_wdata (bit 15 = invert)
}

struct PassHUniforms {
    poly_om_0_3: vec4<f32>,
    poly_om_4_r: vec4<f32>,
    scales_th_0_3: vec4<f32>,
    scales_th4_psi02: vec4<f32>,
    scales_psi34: vec4<f32>,
    v_xring: array<vec4<f32>, 3>,
    v_yring: array<vec4<f32>, 3>,
    params: vec4<u32>,
    op_params: vec4<u32>,
}

struct ParticleWordH {
    xv: f32,
    yv: f32,
    zv: f32,
    xr: f32,
    yr: f32,
    step: u32,
}

struct LocalParticleStateH {
    kp: u32,
    kl: u32,
    sh: u32,
    sec: u32,
}

struct LocalCoords5DH {
    xv: f32,
    yv: f32,
    zv: f32,
    xr: f32,
    yr: f32,
}

struct Rv32GpuState {
    max_instructions: u32,
    max_cycles: u32,
    stop_on_syscon: u32,
    stop_on_prompt: u32,
    reset_entry_pc: u32,
    reset_dtb_pa: u32,
    has_linux_dtb: u32,
    batch_instructions: u32,
    batch_cycles: u32,
    status_code: u32,
    fault_addr: u32,
    step_counter: u32,
    allocated_pages: u32,
    dirty_pages: u32,
    ext_meip: u32,
    uart_rx_valid: u32,
    uart_rx_byte: u32,
    uart_rx_head: u32,
    uart_rx_tail: u32,
    uart_tx_valid: u32,
    uart_tx_byte: u32,
    uart_tx_count: u32,
    syscon_written: u32,
    syscon_val: u32,
    insn_cyc_carry: u32,
    uart_tail4: u32,
    uart_nl_hist: u32,
    uart_prev_nl: u32,
    prompt_detected: u32,
    state_mutation_seq: u32,

    total_cycles_lo: u32,
    total_cycles_hi: u32,
    total_instructions_lo: u32,
    total_instructions_hi: u32,
    total_core_structural_evals_lo: u32,
    total_core_structural_evals_hi: u32,
    total_core_relax_evals_lo: u32,
    total_core_relax_evals_hi: u32,
    core_particle_encode_ops_lo: u32,
    core_particle_encode_ops_hi: u32,
    core_particle_decode_ops_lo: u32,
    core_particle_decode_ops_hi: u32,
    core_discarded_bits_lo: u32,
    core_discarded_bits_hi: u32,
    mem_total_word_reads_lo: u32,
    mem_total_word_reads_hi: u32,
    mem_total_word_writes_lo: u32,
    mem_total_word_writes_hi: u32,
    mem_total_junction_evals_lo: u32,
    mem_total_junction_evals_hi: u32,
    mem_particle_encode_ops_lo: u32,
    mem_particle_encode_ops_hi: u32,
    mem_particle_decode_ops_lo: u32,
    mem_particle_decode_ops_hi: u32,
    mem_particle_roundtrip_ops_lo: u32,
    mem_particle_roundtrip_ops_hi: u32,
    mem_discarded_bits_lo: u32,
    mem_discarded_bits_hi: u32,
    mem_retained_ancilla_bits_lo: u32,
    mem_retained_ancilla_bits_hi: u32,

    last_core_coords_0: f32,
    last_core_coords_1: f32,
    last_core_coords_2: f32,
    last_core_coords_3: f32,
    last_core_coords_4: f32,
    last_core_coords_5: f32,
    last_core_coord_len: u32,
    pad_tail: u32,
}

// Group 0: Core machine bindings (2 uniform + 7 storage = 7 storage <= 8 limit)
@group(0) @binding(0) var<uniform> cfg: Rv32GpuConfig;
@group(0) @binding(1) var<uniform> hp: PassHUniforms;
@group(0) @binding(2) var<storage, read> ir_tables: array<u32>;
@group(0) @binding(3) var<storage, read> geom_tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> core_coords: array<ParticleWordH>;
@group(0) @binding(5) var<storage, read_write> page_meta: array<u32>;
@group(0) @binding(6) var<storage, read_write> ram_pool: array<ParticleWordH>;
@group(0) @binding(7) var<storage, read_write> uart_io: array<u32>;
@group(0) @binding(8) var<storage, read_write> st: Rv32GpuState;

// Group 1: Host transfer staging buffer (total storage <= 8 limit)
@group(1) @binding(0) var<storage, read_write> transfer_buf: array<u32>;

// Zero-atomic word-aligned on-chip signal SRAM (1,792 B) + 5 uniform scalars (20 B) = 1,812 B
var<workgroup> tg_sig: array<u32, 448>;
var<workgroup> tg_bus_addr: u32;
var<workgroup> tg_bus_size: u32;
var<workgroup> tg_done: u32;
var<workgroup> tg_abort_cycle: u32;
var<workgroup> tg_base_step: u32;

// ============================================================================
// 64-bit Counter Helpers (Exact Lo/Hi u32 Arithmetic)
// ============================================================================
fn add_u64_pair(lo: u32, hi: u32, delta: u32) -> vec2<u32> {
    let next_lo: u32 = lo + delta;
    let carry: u32 = select(0u, 1u, next_lo < lo);
    return vec2<u32>(next_lo, hi + carry);
}

fn inc_total_cycles(delta: u32) {
    let v = add_u64_pair(st.total_cycles_lo, st.total_cycles_hi, delta);
    st.total_cycles_lo = v.x; st.total_cycles_hi = v.y;
}
fn inc_total_instructions(delta: u32) {
    let v = add_u64_pair(st.total_instructions_lo, st.total_instructions_hi, delta);
    st.total_instructions_lo = v.x; st.total_instructions_hi = v.y;
}
fn inc_core_structural_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_structural_evals_lo, st.total_core_structural_evals_hi, delta);
    st.total_core_structural_evals_lo = v.x; st.total_core_structural_evals_hi = v.y;
}
fn inc_core_relax_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_relax_evals_lo, st.total_core_relax_evals_hi, delta);
    st.total_core_relax_evals_lo = v.x; st.total_core_relax_evals_hi = v.y;
}
fn inc_core_encode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_encode_ops_lo, st.core_particle_encode_ops_hi, delta);
    st.core_particle_encode_ops_lo = v.x; st.core_particle_encode_ops_hi = v.y;
}
fn inc_core_decode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_decode_ops_lo, st.core_particle_decode_ops_hi, delta);
    st.core_particle_decode_ops_lo = v.x; st.core_particle_decode_ops_hi = v.y;
}
fn inc_core_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.core_discarded_bits_lo, st.core_discarded_bits_hi, delta);
    st.core_discarded_bits_lo = v.x; st.core_discarded_bits_hi = v.y;
}
fn inc_mem_word_reads(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_reads_lo, st.mem_total_word_reads_hi, delta);
    st.mem_total_word_reads_lo = v.x; st.mem_total_word_reads_hi = v.y;
}
fn inc_mem_word_writes(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_writes_lo, st.mem_total_word_writes_hi, delta);
    st.mem_total_word_writes_lo = v.x; st.mem_total_word_writes_hi = v.y;
}
fn inc_mem_junction_evals(delta: u32) {
    let v = add_u64_pair(st.mem_total_junction_evals_lo, st.mem_total_junction_evals_hi, delta);
    st.mem_total_junction_evals_lo = v.x; st.mem_total_junction_evals_hi = v.y;
}
fn inc_mem_encode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_encode_ops_lo, st.mem_particle_encode_ops_hi, delta);
    st.mem_particle_encode_ops_lo = v.x; st.mem_particle_encode_ops_hi = v.y;
}
fn inc_mem_decode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_decode_ops_lo, st.mem_particle_decode_ops_hi, delta);
    st.mem_particle_decode_ops_lo = v.x; st.mem_particle_decode_ops_hi = v.y;
}
fn inc_mem_roundtrip_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_roundtrip_ops_lo, st.mem_particle_roundtrip_ops_hi, delta);
    st.mem_particle_roundtrip_ops_lo = v.x; st.mem_particle_roundtrip_ops_hi = v.y;
}
fn inc_mem_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.mem_discarded_bits_lo, st.mem_discarded_bits_hi, delta);
    st.mem_discarded_bits_lo = v.x; st.mem_discarded_bits_hi = v.y;
}
fn inc_mem_retained_bits(delta: u32) {
    let v = add_u64_pair(st.mem_retained_ancilla_bits_lo, st.mem_retained_ancilla_bits_hi, delta);
    st.mem_retained_ancilla_bits_lo = v.x; st.mem_retained_ancilla_bits_hi = v.y;
}

// ============================================================================
// Theorem A13 Exact Bitsliced 32 x U_n Addressed-Path MUX Tree
// ============================================================================
fn a13_mux4_bitsliced(s_mask: u32, x0: u32, x1: u32) -> u32 {
    let not_s: u32 = ~(s_mask & s_mask);
    let g0: u32 = ~(x0 & not_s);
    let g1: u32 = ~(x1 & s_mask);
    return ~(g0 & g1);
}

fn a13_addressed_mux_tree(word_idx: u32, addr_bits: u32, sel_leaf: u32, sib_leaf: u32) -> u32 {
    let s0: bool = (word_idx & 1u) != 0u;
    let s0_mask: u32 = select(0u, 0xFFFFFFFFu, s0);
    var cur: u32 = select(
        a13_mux4_bitsliced(s0_mask, sel_leaf, sib_leaf),
        a13_mux4_bitsliced(s0_mask, sib_leaf, sel_leaf),
        s0
    );
    for (var lvl: u32 = 1u; lvl < addr_bits; lvl = lvl + 1u) {
        let s: bool = ((word_idx >> lvl) & 1u) != 0u;
        let s_mask: u32 = select(0u, 0xFFFFFFFFu, s);
        cur = select(
            a13_mux4_bitsliced(s_mask, cur, 0u),
            a13_mux4_bitsliced(s_mask, 0u, cur),
            s
        );
    }
    return cur;
}

// ============================================================================
// Pass H Exact EFT Codec (reused verbatim from runtime/kernels/wgsl/pass_h.wgsl)
// ============================================================================
fn rsqrt_nr(x: f32) -> f32 {
    let y: f32 = inverseSqrt(x);
    return fma(y, fma(-0.5 * x, y * y, 0.5), y);
}

fn sincos_u32_exact(t_u: u32) -> vec2<f32> {
    let q: u32 = (t_u + 0x20000000u) >> 30u;
    let oct_i: i32 = bitcast<i32>(t_u - (q << 30u));
    let r: f32 = f32(oct_i) * TAU_OVER_2_32_F;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var s_out: f32 = select(s0, c0, (q & 1u) != 0u);
    var c_out: f32 = select(c0, -s0, (q & 1u) != 0u);
    if ((q & 2u) != 0u) {
        s_out = -s_out;
        c_out = -c_out;
    }
    return vec2<f32>(s_out, c_out);
}

fn atan2_u32_from_invnorm(y: f32, x: f32, inv_norm: f32) -> u32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mn: f32 = min(ax, ay) * inv_norm;
    let s: f32 = mn * mn;
    var r: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    r = fma(r, s, 5.347457200e+07);
    r = fma(r, s, 1.081940600e+07);
    r = fma(r, s, 3.187889800e+07);
    r = fma(r, s, 5.117748800e+07);
    r = fma(r, s, 1.139297760e+08);
    r = fma(r, s, 6.835652480e+08);
    var r_u: u32 = bitcast<u32>(i32(round(r * mn)));
    if (ay > ax) { r_u = 0x40000000u - r_u; }
    if (x < 0.0) { r_u = 0x80000000u - r_u; }
    if (y < 0.0) { r_u = 0u - r_u; }
    return r_u;
}

fn decode_vessel_sec(xr: f32, yr: f32) -> u32 {
    let ax: f32 = abs(xr);
    let ay: f32 = abs(yr);
    let q: i32 = select(0, 1, ay >= TAN15_F * ax) + select(0, 1, ay >= ax) + select(0, 1, ay >= TAN75_F * ax);
    if (xr >= 0.0) {
        if (yr >= 0.0) { return u32(q); }
        return select(u32(12 - q), 0u, q == 0);
    } else {
        return select(u32(6 + q), u32(6 - q), yr >= 0.0);
    }
}

fn eval_om_u32(z: f32) -> u32 {
    var p: f32 = hp.poly_om_0_3.x;
    p = fma(p, z, hp.poly_om_0_3.y);
    p = fma(p, z, hp.poly_om_0_3.z);
    p = fma(p, z, hp.poly_om_0_3.w);
    p = fma(p, z, hp.poly_om_4_r.x);
    return bitcast<u32>(i32(round(p)));
}

fn unpack_i16_lo(v: u32) -> f32 { return f32((bitcast<i32>(v) << 16u) >> 16u); }
fn unpack_i16_hi(v: u32) -> f32 { return f32(bitcast<i32>(v) >> 16u); }
fn unpack_i8_b2(v: u32) -> f32  { return f32((bitcast<i32>(v) << 8u) >> 24u); }
fn unpack_i8_b3(v: u32) -> f32  { return f32(bitcast<i32>(v) >> 24u); }

fn eval_cheb6_h(t_u: u32, z: f32, a_over_r: f32, is_psi: bool) -> i32 {
    let neg: bool = (t_u >> 31u) != 0u;
    let tf_u: u32 = t_u ^ bitcast<u32>(bitcast<i32>(t_u) >> 31u);
    let i0: u32 = tf_u >> 21u;
    let i1: u32 = (i0 + 1u) & (W_HALF - 1u);
    let fr: f32 = f32(tf_u & 0x1FFFFFu) * (1.0 / 2097152.0);
    let is_odd: bool = (i0 & 1u) != 0u;

    let tab_base: u32 = select(0u, TAB_PSI_U32_OFF, is_psi);
    let o0: u32 = tab_base + (i0 << 2u);
    let o1: u32 = tab_base + (i1 << 2u);
    let e0_b0: f32 = bitcast<f32>(geom_tables[o0 + 0u]);
    let e0_b1: f32 = bitcast<f32>(geom_tables[o0 + 1u]);
    let e0_q23: u32 = geom_tables[o0 + 2u];
    let e0_h4_aux: u32 = geom_tables[o0 + 3u];
    let e1_b0: f32 = bitcast<f32>(geom_tables[o1 + 0u]);
    let e1_b1: f32 = bitcast<f32>(geom_tables[o1 + 1u]);
    let e1_q23: u32 = geom_tables[o1 + 2u];
    let e1_h4_aux: u32 = geom_tables[o1 + 3u];

    let s2: f32  = select(hp.scales_th_0_3.x, hp.scales_th4_psi02.y, is_psi);
    let s3: f32  = select(hp.scales_th_0_3.y, hp.scales_th4_psi02.z, is_psi);
    let s5: f32  = select(hp.scales_th_0_3.z, hp.scales_th4_psi02.w, is_psi);
    let s6: f32  = select(hp.scales_th_0_3.w, hp.scales_psi34.x,     is_psi);
    let sd0: f32 = select(hp.scales_th4_psi02.x, hp.scales_psi34.y,  is_psi);

    let b5: f32  = unpack_i8_b2(select(e0_h4_aux, e1_h4_aux, is_odd)) * s5;
    let b6: f32  = unpack_i8_b3(select(e0_h4_aux, e1_h4_aux, is_odd)) * s6;
    let d20: f32 = unpack_i8_b2(select(e1_h4_aux, e0_h4_aux, is_odd)) * sd0;

    let q2_0: f32 = unpack_i16_lo(e0_q23);
    let q2_1: f32 = unpack_i16_lo(e1_q23);
    let q3_0: f32 = unpack_i16_hi(e0_q23);
    let q3_1: f32 = unpack_i16_hi(e1_q23);
    let h4_0: f32 = unpack2x16float(e0_h4_aux).x;
    let h4_1: f32 = unpack2x16float(e1_h4_aux).x;

    let c0: f32 = fma(fr * (fr - 1.0), d20, fma(fr, e1_b0 - e0_b0, e0_b0));
    let c1: f32 = fma(fr, e1_b1 - e0_b1, e0_b1);
    let c2: f32 = fma(fr, q2_1 - q2_0, q2_0) * s2;
    let c3: f32 = fma(fr, q3_1 - q3_0, q3_0) * s3;
    let c4: f32 = fma(fr, h4_1 - h4_0, h4_0) * 65536.0;

    let two_z: f32 = 2.0 * z;
    let r5: f32 = fma(two_z, b6, b5);
    let r4: f32 = fma(two_z, r5, c4 - b6);
    let r3: f32 = fma(two_z, r4, c3 - r5);
    let r2: f32 = fma(two_z, r3, c2 - r4);
    let r1: f32 = fma(two_z, r2, c1 - r3);
    let val: f32 = fma(z, r1, c0 - r2) * a_over_r;
    return i32(round(select(val, -val, neg)));
}

fn encode_pass_h(ps: LocalParticleStateH, pb_u: u32, lb_u: u32, step_u: u32) -> LocalCoords5DH {
    let bp: u32 = hp.params.x;
    let bl: u32 = hp.params.y;
    let ks: u32 = hp.params.z;
    let da: f32 = (A_MAX - A_MIN) / f32(ks - 1u);

    let a_val: f32 = fma(f32(ps.sh), da, A_MIN);
    let oma: f32 = 0.5 - a_val;
    let inv_r_w: f32 = inverseSqrt(oma);
    let z_w: f32 = (oma * inv_r_w - hp.poly_om_4_r.y) * hp.poly_om_4_r.z;
    let om_u: u32 = eval_om_u32(z_w);

    let psi_u: u32 = pb_u + step_u * om_u + (ps.kp << (32u - bp));
    let lam_u: u32 = lb_u + step_u * SWIRL_U32_DT + (ps.kl << (32u - bl));
    let th_u: u32 = psi_u + bitcast<u32>(eval_cheb6_h(psi_u, z_w, a_val * inv_r_w, false));

    let sc_th: vec2<f32> = sincos_u32_exact(th_u);
    let sc_lm: vec2<f32> = sincos_u32_exact(lam_u);

    let p_hi: f32 = -a_val * sc_th.y;
    let p_lo: f32 = fma(-a_val, sc_th.y, -p_hi);
    let u_hi: f32 = 0.5 + p_hi;
    let u_lo: f32 = ((0.5 - u_hi) + p_hi) + p_lo;

    let rsu: f32 = rsqrt_nr(u_hi);
    let su_hi: f32 = u_hi * rsu;
    let su_lo: f32 = 0.5 * rsu * (fma(-su_hi, su_hi, u_hi) + u_lo);

    let xv: f32 = fma(su_hi, sc_lm.x, su_lo * sc_lm.x);
    let yv: f32 = fma(su_hi, sc_lm.y, su_lo * sc_lm.y);
    let zv: f32 = (a_val * sc_th.x) * rsu;

    var xr: f32 = 0.0;
    var yr: f32 = 0.0;
    if (hp.params.w != 0u) {
        xr = hp.v_xring[ps.sec >> 2u][ps.sec & 3u];
        yr = hp.v_yring[ps.sec >> 2u][ps.sec & 3u];
    }
    return LocalCoords5DH(xv, yv, zv, xr, yr);
}

fn decode_pass_h(c: LocalCoords5DH, pb_u: u32, lb_u: u32, step_u: u32) -> LocalParticleStateH {
    let bp: u32 = hp.params.x;
    let bl: u32 = hp.params.y;
    let ks: u32 = hp.params.z;
    let da: f32 = (A_MAX - A_MIN) / f32(ks - 1u);
    let inv_da: f32 = f32(ks - 1u) / (A_MAX - A_MIN);
    let neg_amin_inv_da: f32 = -A_MIN * inv_da;
    let p_shift: u32 = 32u - bp;
    let l_shift: u32 = 32u - bl;
    let p_half: u32 = 1u << (31u - bp);
    let l_half: u32 = 1u << (31u - bl);

    let px_hi: f32 = c.xv * c.xv;
    let px_lo: f32 = fma(c.xv, c.xv, -px_hi);
    let py_hi: f32 = c.yv * c.yv;
    let py_lo: f32 = fma(c.yv, c.yv, -py_hi);
    let mx_p: f32 = max(px_hi, py_hi);
    let mn_p: f32 = min(px_hi, py_hi);
    let s_u: f32 = mx_p + mn_p;
    let u_lo_r: f32 = (mn_p - (s_u - mx_p)) + (px_lo + py_lo);

    let du_hi: f32 = 0.5 - s_u;
    let du_lo: f32 = ((0.5 - du_hi) - s_u) - u_lo_r;
    let d_hi: f32 = du_hi + du_lo;
    let d_lo: f32 = du_lo - (d_hi - du_hi);

    let u_r: f32 = s_u + u_lo_r;
    let zv2: f32 = c.zv * c.zv;
    let a2: f32 = fma(d_hi, d_hi, fma(2.0 * d_hi, d_lo, fma(u_lo_r, zv2, s_u * zv2)));

    let inv_r: f32 = rsqrt_nr(u_r);
    let inv_a: f32 = rsqrt_nr(a2);

    let y_th: f32 = c.zv * (u_r * inv_r);
    let a_m0: f32 = a2 * inv_a;
    let a_meas: f32 = fma(0.5 * inv_a, fma(-a_m0, a_m0, a2), a_m0);

    let sh_i: i32 = clamp(i32(round(fma(a_meas, inv_da, neg_amin_inv_da))), 0, i32(ks) - 1);
    let sh_rec: u32 = u32(sh_i);

    let lam_m_u: u32 = atan2_u32_from_invnorm(c.xv, c.yv, inv_r);
    let kl_rec: u32 = ((lam_m_u - (lb_u + step_u * SWIRL_U32_DT) + l_half) >> l_shift) & ((1u << bl) - 1u);

    let th_m_u: u32 = atan2_u32_from_invnorm(y_th, d_hi, inv_a);
    let a_rec: f32 = fma(f32(sh_rec), da, A_MIN);
    let oma_r: f32 = 0.5 - a_rec;
    let inv_r_r: f32 = inverseSqrt(oma_r);
    let z_r: f32 = (oma_r * inv_r_r - hp.poly_om_4_r.y) * hp.poly_om_4_r.z;
    let psi_m_u: u32 = th_m_u + bitcast<u32>(eval_cheb6_h(th_m_u, z_r, a_rec * inv_r_r, true));
    let om_u_r: u32 = eval_om_u32(z_r);
    let kp_rec: u32 = ((psi_m_u - (pb_u + step_u * om_u_r) + p_half) >> p_shift) & ((1u << bp) - 1u);

    let sec_rec: u32 = select(0u, decode_vessel_sec(c.xr, c.yr), hp.params.w != 0u);
    return LocalParticleStateH(kp_rec, kl_rec, sh_rec, sec_rec);
}

fn rv32_encode_word_h(word32: u32, slot_index: u32, step: u32) -> ParticleWordH {
    let s1: u32 = slot_index + 1u;
    let pb_u: u32 = s1 * 2654435761u;
    let lb_u: u32 = s1 * 2246822519u;
    let ps = LocalParticleStateH(word32 & 0xFFFFu, (word32 >> 16u) & 0xFFFFu, 0u, 0u);
    let c = encode_pass_h(ps, pb_u, lb_u, (step % 900u) + 1u);
    return ParticleWordH(c.xv, c.yv, c.zv, c.xr, c.yr, step);
}

fn rv32_decode_word_h(pw: ParticleWordH, slot_index: u32) -> u32 {
    let s1: u32 = slot_index + 1u;
    let pb_u: u32 = s1 * 2654435761u;
    let lb_u: u32 = s1 * 2246822519u;
    let c = LocalCoords5DH(pw.xv, pw.yv, pw.zv, pw.xr, pw.yr);
    let rec = decode_pass_h(c, pb_u, lb_u, (pw.step % 900u) + 1u);
    return (rec.kp & 0xFFFFu) | ((rec.kl & 0xFFFFu) << 16u);
}

// ============================================================================
// Zero-Atomic Word-Aligned On-Chip SRAM & A0 LUT5 / LUT3 Wavefront Evaluators
// ============================================================================
fn a0_get_bit(w: u32) -> u32 {
    return (tg_sig[w >> 5u] >> (w & 31u)) & 1u;
}

fn a0_read_ref(r: u32) -> u32 {
    return a0_get_bit(r & 0x7FFFu) ^ ((r >> 15u) & 1u);
}

fn a0_read_bus_addr_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let r: u32 = cfg.bus_mem_addr[i >> 2u][i & 3u];
        v = v | (a0_read_ref(r) << i);
    }
    return v;
}

fn a0_read_bus_wdata_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let r: u32 = cfg.bus_mem_wdata[i >> 2u][i & 3u];
        v = v | (a0_read_ref(r) << i);
    }
    return v;
}

fn a0_read_pc_tg() -> u32 {
    let pc_off: u32 = cfg.bus2.y;
    let w0: u32 = 3u + (pc_off >> 5u);
    let sh: u32 = pc_off & 31u;
    if (sh == 0u) {
        return tg_sig[w0];
    }
    return (tg_sig[w0] >> sh) | (tg_sig[w0 + 1u] << (32u - sh));
}

fn eval_lut5_bit(luts_off: u32, lut_idx: u32) -> u32 {
    let p: u32 = luts_off + (lut_idx << 2u);
    let w0: u32 = ir_tables[p];
    let w1: u32 = ir_tables[p + 1u];
    let w2: u32 = ir_tables[p + 2u];
    let tt: u32 = ir_tables[p + 3u];
    let idx: u32 = a0_get_bit(w0 >> 16u)
                 | (a0_get_bit(w1 & 0xFFFFu) << 1u)
                 | (a0_get_bit(w1 >> 16u) << 2u)
                 | (a0_get_bit(w2 & 0xFFFFu) << 3u)
                 | (a0_get_bit(w2 >> 16u) << 4u);
    return (tt >> idx) & 1u;
}

fn eval_lut3_bit(luts_off: u32, lut_idx: u32) -> u32 {
    let p: u32 = luts_off + (lut_idx << 1u);
    let w0: u32 = ir_tables[p];
    let w1: u32 = ir_tables[p + 1u];
    let d_p: u32 = w0 & 0xFFFFu;
    let a_p: u32 = w0 >> 16u;
    let b_p: u32 = w1 & 0xFFFFu;
    let c_p: u32 = w1 >> 16u;
    let a: u32 = a0_get_bit(a_p & 0x3FFFu);
    let b: u32 = a0_get_bit(b_p & 0x3FFFu);
    let c: u32 = a0_get_bit(c_p & 0x3FFFu);
    let imm: u32 = (d_p >> 14u)
                 | ((a_p >> 14u) << 2u)
                 | ((b_p >> 14u) << 4u)
                 | ((c_p >> 14u) << 6u);
    let idx: u32 = (a << 2u) | (b << 1u) | c;
    return (imm >> idx) & 1u;
}

// A0 LUT5 wavefront evaluator: 35 workgroupBarrier() stages across fetch+pre+post (vs 503!)
fn a0_eval_lut5_phase_tg(
    luts_off: u32,
    levels_off: u32,
    epochs_off: u32,
    num_epochs: u32,
    tid: u32
) {
    for (var ep: u32 = 0u; ep < num_epochs; ep = ep + 1u) {
        let eidx: u32 = epochs_off + (ep << 2u);
        let kind: u32 = ir_tables[eidx];
        let first_lvl: u32 = ir_tables[eidx + 1u];
        let num_lvls: u32 = ir_tables[eidx + 2u];
        if (kind == 0u) {
            let lidx: u32 = levels_off + (first_lvl << 2u);
            let base: u32 = ir_tables[lidx];
            let cnt: u32 = ir_tables[lidx + 1u];
            let first_word: u32 = ir_tables[lidx + 3u];
            let num_words: u32 = (cnt + 31u) >> 5u;
            for (var wi: u32 = tid; wi < num_words; wi = wi + WG_SIZE) {
                let k0: u32 = wi << 5u;
                let k_end: u32 = min(k0 + 32u, cnt);
                var acc: u32 = 0u;
                for (var k: u32 = k0; k < k_end; k = k + 1u) {
                    acc = acc | (eval_lut5_bit(luts_off, base + k) << (k - k0));
                }
                tg_sig[first_word + wi] = acc;
            }
        } else {
            if (tid == 0u) {
                for (var lv: u32 = 0u; lv < num_lvls; lv = lv + 1u) {
                    let lidx: u32 = levels_off + ((first_lvl + lv) << 2u);
                    let base: u32 = ir_tables[lidx];
                    let cnt: u32 = ir_tables[lidx + 1u];
                    let first_dst: u32 = ir_tables[lidx + 2u];
                    if (cnt > 0u) {
                        var cur_w: u32 = first_dst >> 5u;
                        var acc: u32 = tg_sig[cur_w];
                        for (var k: u32 = 0u; k < cnt; k = k + 1u) {
                            let dst: u32 = first_dst + k;
                            let widx: u32 = dst >> 5u;
                            if (widx != cur_w) {
                                tg_sig[cur_w] = acc;
                                cur_w = widx;
                                acc = tg_sig[cur_w];
                            }
                            let bit: u32 = eval_lut5_bit(luts_off, base + k);
                            let bpos: u32 = dst & 31u;
                            acc = (acc & ~(1u << bpos)) | (bit << bpos);
                        }
                        tg_sig[cur_w] = acc;
                    }
                }
            }
        }
        workgroupBarrier();
    }
}

// A0 LUT3 wavefront evaluator: 50 workgroupBarrier() stages across fetch+pre+post (vs 503!)
fn a0_eval_lut3_phase_tg(
    luts_off: u32,
    levels_off: u32,
    epochs_off: u32,
    num_epochs: u32,
    tid: u32
) {
    for (var ep: u32 = 0u; ep < num_epochs; ep = ep + 1u) {
        let eidx: u32 = epochs_off + (ep << 2u);
        let kind: u32 = ir_tables[eidx];
        let first_lvl: u32 = ir_tables[eidx + 1u];
        let num_lvls: u32 = ir_tables[eidx + 2u];
        if (kind == 0u) {
            let lidx: u32 = levels_off + (first_lvl << 2u);
            let base: u32 = ir_tables[lidx];
            let cnt: u32 = ir_tables[lidx + 1u];
            let first_word: u32 = ir_tables[lidx + 3u];
            let num_words: u32 = (cnt + 31u) >> 5u;
            for (var wi: u32 = tid; wi < num_words; wi = wi + WG_SIZE) {
                let k0: u32 = wi << 5u;
                let k_end: u32 = min(k0 + 32u, cnt);
                var acc: u32 = 0u;
                for (var k: u32 = k0; k < k_end; k = k + 1u) {
                    acc = acc | (eval_lut3_bit(luts_off, base + k) << (k - k0));
                }
                tg_sig[first_word + wi] = acc;
            }
        } else {
            if (tid == 0u) {
                for (var lv: u32 = 0u; lv < num_lvls; lv = lv + 1u) {
                    let lidx: u32 = levels_off + ((first_lvl + lv) << 2u);
                    let base: u32 = ir_tables[lidx];
                    let cnt: u32 = ir_tables[lidx + 1u];
                    let first_dst: u32 = ir_tables[lidx + 2u];
                    if (cnt > 0u) {
                        var cur_w: u32 = first_dst >> 5u;
                        var acc: u32 = tg_sig[cur_w];
                        for (var k: u32 = 0u; k < cnt; k = k + 1u) {
                            let dst: u32 = first_dst + k;
                            let widx: u32 = dst >> 5u;
                            if (widx != cur_w) {
                                tg_sig[cur_w] = acc;
                                cur_w = widx;
                                acc = tg_sig[cur_w];
                            }
                            let bit: u32 = eval_lut3_bit(luts_off, base + k);
                            let bpos: u32 = dst & 31u;
                            acc = (acc & ~(1u << bpos)) | (bit << bpos);
                        }
                        tg_sig[cur_w] = acc;
                    }
                }
            }
        }
        workgroupBarrier();
    }
}

// 32-lane word-parallel AQ-8R 4-phase x 3-pass master-slave latch relaxation
fn aq8r_relax_word32(d_word: u32, q_in: u32) -> u32 {
    var q: u32 = q_in;
    var qb: u32 = ~q_in;
    var qm: u32 = q;
    var qmb: u32 = qb;

    // Phase 1: (phi1=1, phi2=0) x 3 passes
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        let sm: u32 = ~d_word;
        let rm: u32 = ~sm;
        qm = ~(sm & qmb);
        qmb = ~(rm & qm);
        q = ~qb;
        qb = ~q;
    }
    // Phase 2: (phi1=0, phi2=0) x 3 passes
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        q = ~qb;
        qb = ~q;
    }
    // Phase 3: (phi1=0, phi2=1) x 3 passes
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        let ss: u32 = ~qm;
        let rs: u32 = ~ss;
        q = ~(ss & qb);
        qb = ~(rs & q);
    }
    // Phase 4: (phi1=0, phi2=0) x 3 passes
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        q = ~qb;
        qb = ~q;
    }
    return q;
}

// Fused Phase 4 (32-lane AQ-8R relax) + Phase 5 (Pass H core particle re-encode)
// Reads unmodified tg_sig (zero aliasing!) and writes core_coords[w] directly.
fn a0_settle_and_encode_core_h(tid: u32, base_step: u32) {
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;
    let din_off: u32 = cfg.ir_off1.z;

    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let base_li: u32 = w * 32u;
        let count: u32 = min(32u, total_latches - base_li);
        var d_word: u32 = 0u;
        for (var k: u32 = 0u; k < count; k = k + 1u) {
            let li: u32 = base_li + k;
            let packed: u32 = ir_tables[din_off + (li >> 1u)];
            let ref_u16: u32 = select(packed & 0xFFFFu, packed >> 16u, (li & 1u) != 0u);
            d_word = d_word | (a0_read_ref(ref_u16) << k);
        }
        let q_prev: u32 = tg_sig[3u + w];
        var q_next: u32 = aq8r_relax_word32(d_word, q_prev);
        if (count < 32u) {
            q_next = q_next & ((1u << count) - 1u);
        }
        core_coords[w] = rv32_encode_word_h(q_next, RV32_CORE_SLOT_BASE + w, base_step + w);
    }
    storageBarrier();
    workgroupBarrier();
}

// ============================================================================
// GPU-Private Particle Memory Read / Write Primitives (Pass H)
// ============================================================================
fn gpu_read_leaf_h(widx: u32) -> u32 {
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        let pw = rv32_encode_word_h(0u, widx, step);
        let dec: u32 = rv32_decode_word_h(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        inc_mem_roundtrip_ops(1u);
        return dec;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    var pw: ParticleWordH = ram_pool[pool_idx];
    if (pw.step == 0u) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        pw = rv32_encode_word_h(0u, widx, step);
        ram_pool[pool_idx] = pw;
        let dec: u32 = rv32_decode_word_h(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        return dec;
    }
    let dec: u32 = rv32_decode_word_h(pw, widx);
    inc_mem_decode_ops(1u);
    return dec;
}

fn gpu_a13_read_word_h(word_idx: u32) -> u32 {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    let sel_leaf: u32 = gpu_read_leaf_h(w);
    let sib_leaf: u32 = gpu_read_leaf_h(w ^ 1u);
    let out: u32 = a13_addressed_mux_tree(w, cfg.mem0.x, sel_leaf, sib_leaf);
    inc_mem_word_reads(1u);
    inc_mem_junction_evals(cfg.mem1.w);
    return out;
}

fn gpu_load_bytes_h(ofs: u32, size: u32) -> u32 {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return 0u;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let w0: u32 = gpu_a13_read_word_h(widx);
    var val: u32 = 0u;
    if (lane + size <= 4u) {
        val = w0 >> (lane * 8u);
    } else {
        let w1: u32 = gpu_a13_read_word_h(widx + 1u);
        val = (w0 >> (lane * 8u)) | (w1 << ((4u - lane) * 8u));
    }
    if (size == 1u) { return val & 0xFFu; }
    if (size == 2u) { return val & 0xFFFFu; }
    return val;
}

fn gpu_write_word_masked_h(word_idx: u32, val: u32, byte_mask: u32) -> bool {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    var bit_mask: u32 = 0u;
    var bits_written: u32 = 0u;
    if ((byte_mask & 1u) != 0u) { bit_mask = bit_mask | 0x000000FFu; bits_written = bits_written + 8u; }
    if ((byte_mask & 2u) != 0u) { bit_mask = bit_mask | 0x0000FF00u; bits_written = bits_written + 8u; }
    if ((byte_mask & 4u) != 0u) { bit_mask = bit_mask | 0x00FF0000u; bits_written = bits_written + 8u; }
    if ((byte_mask & 8u) != 0u) { bit_mask = bit_mask | 0xFF000000u; bits_written = bits_written + 8u; }
    if (bit_mask == 0u) { return true; }

    let pidx: u32 = w >> RV32_PAGE_SHIFT_U;
    var phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U && st.allocated_pages >= cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + (w << 2u);
        return false;
    }

    var prev_word: u32 = 0u;
    if (bit_mask != 0xFFFFFFFFu || cfg.dims0.w != 0u) {
        prev_word = gpu_read_leaf_h(w);
    }

    if (phys_page == RV32_UNALLOC_PAGE_U) {
        phys_page = st.allocated_pages;
        st.allocated_pages = phys_page + 1u;
        page_meta[pidx] = phys_page;
        let pbase: u32 = phys_page << RV32_PAGE_SHIFT_U;
        for (var k: u32 = 0u; k < RV32_PAGE_WORDS_U; k = k + 1u) {
            ram_pool[pbase + k].step = 0u;
        }
    }

    let next_word: u32 = (prev_word & ~bit_mask) | (val & bit_mask);
    let step: u32 = st.step_counter;
    st.step_counter = step + 1u;
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (w & RV32_PAGE_MASK_U);
    ram_pool[pool_idx] = rv32_encode_word_h(next_word, w, step);
    inc_mem_encode_ops(1u);

    let dirty_idx: u32 = cfg.mem0.w + pidx;
    if (page_meta[dirty_idx] == 0u) {
        page_meta[dirty_idx] = 1u;
        st.dirty_pages = st.dirty_pages + 1u;
    }
    if (cfg.dims0.w == 0u) {
        inc_mem_discarded_bits(bits_written);
    } else {
        inc_mem_retained_bits(bits_written);
    }
    inc_mem_word_writes(1u);
    inc_mem_junction_evals(bits_written);
    return true;
}

fn gpu_store_bytes_h(ofs: u32, size: u32, val: u32) -> bool {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let raw_mask: u32 = select(select(0xFu, 0x3u, size == 2u), 0x1u, size == 1u);
    if (lane + size <= 4u) {
        return gpu_write_word_masked_h(widx, val << (lane * 8u), raw_mask << lane);
    }
    let p0: u32 = (widx & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    let p1: u32 = ((widx + 1u) & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    var needed: u32 = 0u;
    if (page_meta[p0] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (p1 != p0 && page_meta[p1] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (st.allocated_pages + needed > cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let mask0: u32 = (raw_mask << lane) & 0xFu;
    let mask1: u32 = (raw_mask >> (4u - lane)) & 0xFu;
    if (!gpu_write_word_masked_h(widx, val << (lane * 8u), mask0)) { return false; }
    return gpu_write_word_masked_h(widx + 1u, val >> ((4u - lane) * 8u), mask1);
}

// ============================================================================
// GPU-Private Page Table, Pool Clear, Bulk Load, Byte Read/Write Kernels
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_init_page_table(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let num_pages: u32 = cfg.mem0.w;
    if (idx < num_pages) {
        page_meta[idx] = RV32_UNALLOC_PAGE_U;
        page_meta[num_pages + idx] = 0u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_clear_pool_steps(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx < hp.op_params.y) {
        ram_pool[hp.op_params.x + idx].step = 0u;
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_alloc_pages() {
    let count: u32 = hp.op_params.x;
    let mark_dirty: u32 = hp.op_params.y;
    let num_pages: u32 = cfg.mem0.w;
    for (var i: u32 = 0u; i < count; i = i + 1u) {
        let pidx: u32 = transfer_buf[i];
        if (pidx >= num_pages) { continue; }
        if (page_meta[pidx] == RV32_UNALLOC_PAGE_U) {
            if (st.allocated_pages >= cfg.mem1.x) {
                st.status_code = RV32_STATUS_POOL_EXHAUSTED;
                return;
            }
            page_meta[pidx] = st.allocated_pages;
            st.allocated_pages = st.allocated_pages + 1u;
        }
        if (mark_dirty != 0u && page_meta[num_pages + pidx] == 0u) {
            page_meta[num_pages + pidx] = 1u;
            st.dirty_pages = st.dirty_pages + 1u;
        }
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_bulk_encode_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= hp.op_params.y) { return; }
    let w: u32 = transfer_buf[idx];
    let widx: u32 = hp.op_params.x + idx;
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) { return; }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    if (w != 0u || ram_pool[pool_idx].step != 0u) {
        let step: u32 = hp.op_params.z + idx;
        ram_pool[pool_idx] = rv32_encode_word_h(w, widx, step);
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_write_bytes() {
    let base_ofs: u32 = hp.op_params.x;
    let byte_len: u32 = hp.op_params.y;
    st.status_code = RV32_STATUS_OK;
    var i: u32 = 0u;
    while (i < byte_len && ((base_ofs + i) & 3u) != 0u) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_h(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
    while (i + 4u <= byte_len) {
        let b0: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        let i1: u32 = i + 1u;
        let b1: u32 = (transfer_buf[i1 >> 2u] >> ((i1 & 3u) * 8u)) & 0xFFu;
        let i2: u32 = i + 2u;
        let b2: u32 = (transfer_buf[i2 >> 2u] >> ((i2 & 3u) * 8u)) & 0xFFu;
        let i3: u32 = i + 3u;
        let b3: u32 = (transfer_buf[i3 >> 2u] >> ((i3 & 3u) * 8u)) & 0xFFu;
        let w: u32 = b0 | (b1 << 8u) | (b2 << 16u) | (b3 << 24u);
        if (!gpu_store_bytes_h(base_ofs + i, 4u, w)) { return; }
        i = i + 4u;
    }
    while (i < byte_len) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_h(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_read_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= hp.op_params.y) { return; }
    let widx: u32 = hp.op_params.x + idx;
    if (widx >= cfg.mem0.y) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordH = ram_pool[pool_idx];
    transfer_buf[idx] = select(rv32_decode_word_h(pw, widx), 0u, pw.step == 0u);
}

// ============================================================================
// GPU Cold Reset Kernel (A0 Bit-Packed Latch Init, Pass H)
// ============================================================================
fn build_a0_reset_latch_word(w: u32) -> u32 {
    let base_li: u32 = w * 32u;
    let count: u32 = min(32u, cfg.dims0.y - base_li);
    let init_word: u32 = ir_tables[cfg.ir_off1.w + w];
    var bits: u32 = 0u;
    let pc_off: u32 = cfg.bus2.y;
    let a0_off: u32 = cfg.bus2.z + 10u * 32u;
    let a1_off: u32 = cfg.bus2.z + 11u * 32u;
    for (var k: u32 = 0u; k < count; k = k + 1u) {
        let li: u32 = base_li + k;
        var b: u32 = (init_word >> k) & 1u;
        if (li >= pc_off && li < pc_off + 32u) {
            b = (st.reset_entry_pc >> (li - pc_off)) & 1u;
        } else if (st.has_linux_dtb != 0u) {
            if (li >= a0_off && li < a0_off + 32u) {
                b = 0u;
            } else if (li >= a1_off && li < a1_off + 32u) {
                b = (st.reset_dtb_pa >> (li - a1_off)) & 1u;
            }
        }
        if (b != 0u) { bits = bits | (1u << k); }
    }
    return bits;
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_reset_cold(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;
    if (tid == 0u) {
        st.ext_meip = 0u;
        st.uart_rx_valid = 0u;
        st.uart_rx_byte = 0u;
        st.uart_rx_head = 0u;
        st.uart_rx_tail = 0u;
        st.uart_tx_valid = 0u;
        st.uart_tx_byte = 0u;
        st.uart_tx_count = 0u;
        st.syscon_written = 0u;
        st.syscon_val = 0u;
        st.insn_cyc_carry = 0u;
        st.uart_tail4 = 0u;
        st.uart_nl_hist = 0u;
        st.uart_prev_nl = 1u;
        st.prompt_detected = 0u;
        st.state_mutation_seq = st.state_mutation_seq + 1u;

        st.total_cycles_lo = 0u; st.total_cycles_hi = 0u;
        st.total_instructions_lo = 0u; st.total_instructions_hi = 0u;
        st.total_core_structural_evals_lo = 0u; st.total_core_structural_evals_hi = 0u;
        st.total_core_relax_evals_lo = 0u; st.total_core_relax_evals_hi = 0u;
        st.core_particle_encode_ops_lo = 0u; st.core_particle_encode_ops_hi = 0u;
        st.core_particle_decode_ops_lo = 0u; st.core_particle_decode_ops_hi = 0u;
        st.core_discarded_bits_lo = 0u; st.core_discarded_bits_hi = 0u;
        st.mem_total_word_reads_lo = 0u; st.mem_total_word_reads_hi = 0u;
        st.mem_total_word_writes_lo = 0u; st.mem_total_word_writes_hi = 0u;
        st.mem_total_junction_evals_lo = 0u; st.mem_total_junction_evals_hi = 0u;
        st.mem_particle_encode_ops_lo = 0u; st.mem_particle_encode_ops_hi = 0u;
        st.mem_particle_decode_ops_lo = 0u; st.mem_particle_decode_ops_hi = 0u;
        st.mem_particle_roundtrip_ops_lo = 0u; st.mem_particle_roundtrip_ops_hi = 0u;
        st.mem_discarded_bits_lo = 0u; st.mem_discarded_bits_hi = 0u;
        st.mem_retained_ancilla_bits_lo = 0u; st.mem_retained_ancilla_bits_hi = 0u;
        st.status_code = RV32_STATUS_OK;
        if (st.step_counter == 0u) { st.step_counter = 1u; }
        tg_base_step = st.step_counter;
    }
    workgroupBarrier();

    let base_step: u32 = tg_base_step;
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let bits: u32 = build_a0_reset_latch_word(w);
        let pw = rv32_encode_word_h(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        core_coords[w] = pw;
        let _ver: u32 = rv32_decode_word_h(pw, RV32_CORE_SLOT_BASE + w);
    }
    storageBarrier();
    workgroupBarrier();

    if (tid == 0u) {
        st.step_counter = base_step + latch_words;
        inc_core_encode_ops(latch_words);
        inc_core_decode_ops(latch_words);
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.xv;
        st.last_core_coords_1 = s0.yv;
        st.last_core_coords_2 = s0.zv;
        st.last_core_coords_3 = s0.xr;
        st.last_core_coords_4 = s0.yr;
        st.last_core_coords_5 = 0.0;
        st.last_core_coord_len = 5u;
    }
}

// ============================================================================
// Shared A0 Fused Multi-Instruction Execution Body (Pass H)
// ============================================================================
fn run_a0_fused_step_h(tid: u32, is_lut5: bool) {
    for (var i: u32 = tid; i < A0_TG_SIG_WORDS; i = i + WG_SIZE) {
        tg_sig[i] = 0u;
    }
    if (tid == 0u) {
        st.batch_instructions = 0u;
        st.batch_cycles = 0u;
        st.status_code = RV32_STATUS_OK;
        tg_done = 0u;
        tg_abort_cycle = 0u;
    }
    workgroupBarrier();

    let max_insns: u32 = st.max_instructions;
    let max_cycs: u32 = st.max_cycles;
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;

    loop {
        if (tid == 0u) {
            if (st.batch_instructions >= max_insns || st.batch_cycles >= max_cycs || st.status_code != RV32_STATUS_OK) {
                tg_done = 1u;
            } else {
                if (st.insn_cyc_carry == 0u) {
                    st.uart_tx_valid = 0u;
                    st.syscon_written = 0u;
                }
                if (st.uart_rx_valid == 0u && st.uart_rx_head != st.uart_rx_tail) {
                    st.uart_rx_byte = uart_io[st.uart_rx_head % RV32_UART_BUF_CAP] & 0xFFu;
                    st.uart_rx_head = st.uart_rx_head + 1u;
                    st.uart_rx_valid = 1u;
                }
                // Word 0: bit 0 = CONST0(0), bit 1 = CONST1(1), bit 2 = MEIP
                tg_sig[0u] = 2u | ((st.ext_meip & 1u) << 2u);
                tg_abort_cycle = 0u;
            }
        }
        if (workgroupUniformLoad(&tg_done) != 0u) { break; }

        // 1. Zero-indirection parallel decode of 51 Pass H core latch particles -> tg_sig[3..53]
        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            tg_sig[3u + w] = rv32_decode_word_h(core_coords[w], RV32_CORE_SLOT_BASE + w);
        }
        if (tid == 0u) {
            inc_core_decode_ops(latch_words);
        }
        workgroupBarrier();

        // 2. Phase 1: A0 contracted comb_fetch (3 barriers LUT5 / 2 barriers LUT3 vs 148!)
        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.ext0.x, cfg.dims1.x, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.ext0.x, cfg.dims1.x, tid);
        }

        if (tid == 0u) {
            if (a0_read_ref(cfg.bus0.x) != 0u) {
                let pc: u32 = a0_read_pc_tg();
                let ir_word: u32 = gpu_a13_read_word_h((pc - RV32_RAM_BASE_U) >> 2u);
                tg_sig[1u] = ir_word;
            }
        }
        workgroupBarrier();

        // 3. Phase 2: A0 contracted comb_pre (24 barriers LUT5 / 36 barriers LUT3 vs 271!)
        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.ext0.y, cfg.dims1.y, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.ext0.y, cfg.dims1.y, tid);
        }

        if (tid == 0u) {
            let addr: u32 = a0_read_bus_addr_tg();
            let sz_code: u32 = a0_read_ref(cfg.bus1.z) | (a0_read_ref(cfg.bus1.w) << 1u);
            let size: u32 = select(select(4u, 2u, sz_code == 1u), 1u, sz_code == 0u);
            tg_bus_addr = addr;
            tg_bus_size = size;

            var mem_val: u32 = 0u;
            if (a0_read_ref(cfg.bus0.y) != 0u) {
                mem_val = gpu_load_bytes_h(addr - RV32_RAM_BASE_U, size);
            } else if (a0_read_ref(cfg.bus0.z) != 0u) {
                if (addr == RV32_UART_BASE_U) {
                    if (st.uart_rx_valid != 0u) {
                        mem_val = st.uart_rx_byte;
                        st.uart_rx_valid = 0u;
                    }
                } else if (addr == RV32_UART_BASE_U + 5u) {
                    mem_val = 0x60u | select(0u, 1u, st.uart_rx_valid != 0u);
                }
            }
            tg_sig[2u] = mem_val;
        }
        workgroupBarrier();

        // 4. Phase 3: A0 contracted comb_post (8 barriers LUT5 / 12 barriers LUT3 vs 84!)
        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.ext0.z, cfg.dims1.z, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.ext0.z, cfg.dims1.z, tid);
        }

        if (tid == 0u) {
            if (a0_read_ref(cfg.bus0.w) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                let ok: bool = gpu_store_bytes_h(tg_bus_addr - RV32_RAM_BASE_U, tg_bus_size, wdata);
                if (!ok && st.status_code == RV32_STATUS_POOL_EXHAUSTED) {
                    tg_abort_cycle = 1u;
                }
            } else if (a0_read_ref(cfg.bus1.x) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                let ch: u32 = wdata & 0xFFu;
                st.uart_tx_valid = 1u;
                st.uart_tx_byte = ch;
                if (st.uart_tx_count < RV32_UART_BUF_CAP) {
                    uart_io[RV32_UART_BUF_CAP + st.uart_tx_count] = ch;
                    st.uart_tx_count = st.uart_tx_count + 1u;
                    if (ch != 0u) {
                        let nl_hist: u32 = ((st.uart_nl_hist << 1u) | st.uart_prev_nl) & 0xFu;
                        let t4: u32 = (st.uart_tail4 << 8u) | ch;
                        st.uart_nl_hist = nl_hist;
                        st.uart_prev_nl = select(0u, 1u, ch == 10u || ch == 13u);
                        st.uart_tail4 = t4;
                        if (st.prompt_detected == 0u &&
                            ((nl_hist >> 3u) & 1u) != 0u &&
                            (t4 == PROMPT_TILDE_HASH || t4 == PROMPT_SLASH_HASH)) {
                            st.prompt_detected = 1u;
                        }
                    }
                } else {
                    st.status_code = RV32_STATUS_UART_TX_FULL;
                }
            } else if (a0_read_ref(cfg.bus1.y) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                st.syscon_written = 1u;
                st.syscon_val = wdata;
            }
            tg_base_step = st.step_counter;
        }
        if (workgroupUniformLoad(&tg_abort_cycle) != 0u) { break; }

        // 5+6. Fused 32-lane AQ-8R latch relaxation + parallel Pass H core particle re-encode
        a0_settle_and_encode_core_h(tid, tg_base_step);

        // 7. Update exact 64-bit counters & prompt/syscon stop triggers
        if (tid == 0u) {
            st.step_counter = tg_base_step + latch_words;
            inc_core_encode_ops(latch_words);
            inc_core_discarded_bits(total_latches);
            inc_total_cycles(1u);
            st.batch_cycles = st.batch_cycles + 1u;
            inc_core_structural_evals(cfg.mem1.y);
            inc_core_relax_evals(cfg.mem1.z);
            st.state_mutation_seq = st.state_mutation_seq + 1u;

            st.insn_cyc_carry = st.insn_cyc_carry + 1u;
            let retired: bool = (a0_read_ref(cfg.bus2.x) == 0u) || (st.insn_cyc_carry >= 64u);
            if (retired) {
                st.insn_cyc_carry = 0u;
                inc_total_instructions(1u);
                st.batch_instructions = st.batch_instructions + 1u;
                if (st.status_code == RV32_STATUS_OK) {
                    if (st.stop_on_syscon != 0u && st.syscon_written != 0u) {
                        st.status_code = RV32_STATUS_SYSCON_STOP;
                    } else if (st.stop_on_prompt != 0u && st.prompt_detected != 0u) {
                        st.status_code = RV32_STATUS_PROMPT_REACHED;
                    }
                }
            }
        }
        workgroupBarrier();
    }

    if (tid == 0u) {
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.xv;
        st.last_core_coords_1 = s0.yv;
        st.last_core_coords_2 = s0.zv;
        st.last_core_coords_3 = s0.xr;
        st.last_core_coords_4 = s0.yr;
        st.last_core_coords_5 = 0.0;
        st.last_core_coord_len = 5u;
    }
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_step_fused_a0_lut5(@builtin(local_invocation_id) lid: vec3<u32>) {
    run_a0_fused_step_h(lid.x, true);
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_step_fused_a0_lut3(@builtin(local_invocation_id) lid: vec3<u32>) {
    run_a0_fused_step_h(lid.x, false);
}

// ============================================================================
// STRICTLY READ-ONLY GPU SNAPSHOT & RAM EXPORT KERNELS (PASS H)
// ============================================================================
var<private> priv_words: array<u32, 51>;

fn extract_bits_priv(bit_offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        if (((priv_words[li >> 5u] >> (li & 31u)) & 1u) != 0u) {
            v = v | (1u << i);
        }
    }
    return v;
}

@compute @workgroup_size(1)
fn rv32_wgsl_export_snapshot() {
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = 0u; w < latch_words; w = w + 1u) {
        let dec: u32 = rv32_decode_word_h(core_coords[w], RV32_CORE_SLOT_BASE + w);
        priv_words[w] = dec;
        transfer_buf[62u + w] = dec;
    }
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        transfer_buf[r] = extract_bits_priv(cfg.bus2.z + r * 32u, 32u);
    }
    transfer_buf[32u] = extract_bits_priv(cfg.bus2.y, 32u);
    transfer_buf[33u] = extract_bits_priv(cfg.bus2.w, 1u);
    transfer_buf[34u] = extract_bits_priv(cfg.arch0.x, 1u);
    transfer_buf[35u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch0.y, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch0.z, 1u) != 0u) |
        select(0u, 3u << 11u, extract_bits_priv(cfg.arch0.w, 1u) != 0u);
    transfer_buf[36u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch1.x, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch1.y, 1u) != 0u) |
        select(0u, 1u << 11u, extract_bits_priv(cfg.arch1.z, 1u) != 0u);
    transfer_buf[37u] =
        (extract_bits_priv(cfg.arch1.w, cfg.arch2.x) << 2u) |
        extract_bits_priv(cfg.arch2.y, 1u);
    transfer_buf[38u] = extract_bits_priv(cfg.arch2.z, cfg.arch2.w);
    transfer_buf[39u] =
        select(0u, 1u, extract_bits_priv(cfg.arch3.x, 1u) != 0u) |
        select(0u, 4u, extract_bits_priv(cfg.arch3.y, 1u) != 0u);
    transfer_buf[40u] = extract_bits_priv(cfg.arch3.z, 32u);
    transfer_buf[41u] = extract_bits_priv(cfg.arch3.w, cfg.arch4.x) << 2u;
    transfer_buf[42u] = extract_bits_priv(cfg.arch4.y, 32u);
    transfer_buf[43u] = extract_bits_priv(cfg.arch4.z, 32u);
    transfer_buf[44u] = extract_bits_priv(cfg.arch4.w, 32u);
    transfer_buf[45u] = extract_bits_priv(cfg.arch4.w + 32u, 32u);
    transfer_buf[46u] = extract_bits_priv(cfg.arch5.x, 32u);
    transfer_buf[47u] = extract_bits_priv(cfg.arch5.x + 32u, 32u);
    transfer_buf[48u] = extract_bits_priv(cfg.arch5.y, 32u);
    transfer_buf[49u] = extract_bits_priv(cfg.arch5.y + 32u, 32u);
    transfer_buf[50u] = extract_bits_priv(cfg.arch5.z, 32u);
    transfer_buf[51u] = extract_bits_priv(cfg.arch5.z + 32u, 32u);
    transfer_buf[52u] = extract_bits_priv(cfg.arch5.w, 1u);
    transfer_buf[53u] = extract_bits_priv(cfg.arch6.x, 1u);
    transfer_buf[54u] = extract_bits_priv(cfg.arch6.y, cfg.arch6.z) << 2u;
    transfer_buf[55u] = st.ext_meip;
    transfer_buf[56u] = st.uart_rx_valid;
    transfer_buf[57u] = st.uart_rx_byte;
    transfer_buf[58u] = st.uart_tx_valid;
    transfer_buf[59u] = st.uart_tx_byte;
    transfer_buf[60u] = st.syscon_val;
    transfer_buf[61u] = st.syscon_written;
}

@compute @workgroup_size(256)
fn rv32_wgsl_export_ram(@builtin(global_invocation_id) gid: vec3<u32>) {
    let widx: u32 = gid.x;
    if (widx >= cfg.mem0.y) { return; }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[widx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordH = ram_pool[pool_idx];
    transfer_buf[widx] = select(rv32_decode_word_h(pw, widx), 0u, pw.step == 0u);
}
`,wp=`// ============================================================================
// Aquarius Wave 008 — A0 Contracted LUT5 & LUT3 WebGPU WGSL RV32IMA Kernels
// Codec Family: Pass D (16 b/p alphabet, 2 x 3D particles/word, 28 B/word)
//
// Standard WebGPU 1.0 WGSL (zero extensions; <= 8 storage buffers;
// 1,812 B zero-atomic word-aligned workgroup SRAM <= 16,384 B minimum;
// pipeline-overridable \`override WG_SIZE\` adaptive occupancy).
// ============================================================================

override WG_SIZE: u32 = 64u;

const RV32_RAM_BASE_U: u32 = 0x80000000u;
const RV32_UART_BASE_U: u32 = 0x10000000u;
const RV32_PAGE_WORDS_U: u32 = 1024u;
const RV32_PAGE_SHIFT_U: u32 = 10u;
const RV32_PAGE_MASK_U: u32 = 1023u;
const RV32_UNALLOC_PAGE_U: u32 = 0xFFFFFFFFu;
const RV32_CORE_SLOT_BASE: u32 = 0x70000000u;
const RV32_UART_BUF_CAP: u32 = 4096u;
const RV32_LATCH_WORDS_U: u32 = 51u;
const A0_TG_SIG_WORDS: u32 = 448u;

const RV32_STATUS_OK: u32 = 0u;
const RV32_STATUS_POOL_EXHAUSTED: u32 = 1u;
const RV32_STATUS_RAM_OOB: u32 = 2u;
const RV32_STATUS_UART_TX_FULL: u32 = 3u;
const RV32_STATUS_SYSCON_STOP: u32 = 4u;
const RV32_STATUS_PROMPT_REACHED: u32 = 5u;

const PROMPT_TILDE_HASH: u32 = 0x7e202320u;
const PROMPT_SLASH_HASH: u32 = 0x2f202320u;

// Pass D exact geometric constants (matching pass_d.metal & browserGeometryCodec.ts)
const TAU_F: f32 = 6.28318530717958647692;
const PI_F: f32 = 3.14159265358979323846;
const HALF_PI_F: f32 = 1.57079632679489661923;
const INV_TAU_F: f32 = 0.15915494309189533577;
const R_VESSEL_F: f32 = 1.60;
const INV_R_VESSEL2_F: f32 = 0.390625;
const H_VESSEL_F: f32 = 0.96;
const SWIRL_TURN_DT_F: f32 = 0.006666666666666667;
const TABLE_W: u32 = 2048u;
const INV_TAU_TAB_F: f32 = 325.94932345220167;

struct Rv32GpuConfig {
    dims0: vec4<u32>,
    dims1: vec4<u32>,
    mem0: vec4<u32>,
    mem1: vec4<u32>,
    ir_off0: vec4<u32>,
    ir_off1: vec4<u32>,
    ext0: vec4<u32>,
    ext1: vec4<u32>,
    bus0: vec4<u32>,
    bus1: vec4<u32>,
    bus2: vec4<u32>,
    arch0: vec4<u32>,
    arch1: vec4<u32>,
    arch2: vec4<u32>,
    arch3: vec4<u32>,
    arch4: vec4<u32>,
    arch5: vec4<u32>,
    arch6: vec4<u32>,
    bus_mem_addr: array<vec4<u32>, 8>,
    bus_mem_wdata: array<vec4<u32>, 8>,
}

struct PassDUniforms {
    shell0: vec4<f32>,
    vessel0: vec4<f32>,
    vessel1: vec4<f32>,
    table_offs: vec4<u32>,
    op_params: vec4<u32>,
}

struct ParticleWordD {
    x0: f32,
    y0: f32,
    z0: f32,
    x1: f32,
    y1: f32,
    z1: f32,
    step: u32,
}

struct Rv32GpuState {
    max_instructions: u32,
    max_cycles: u32,
    stop_on_syscon: u32,
    stop_on_prompt: u32,
    reset_entry_pc: u32,
    reset_dtb_pa: u32,
    has_linux_dtb: u32,
    batch_instructions: u32,
    batch_cycles: u32,
    status_code: u32,
    fault_addr: u32,
    step_counter: u32,
    allocated_pages: u32,
    dirty_pages: u32,
    ext_meip: u32,
    uart_rx_valid: u32,
    uart_rx_byte: u32,
    uart_rx_head: u32,
    uart_rx_tail: u32,
    uart_tx_valid: u32,
    uart_tx_byte: u32,
    uart_tx_count: u32,
    syscon_written: u32,
    syscon_val: u32,
    insn_cyc_carry: u32,
    uart_tail4: u32,
    uart_nl_hist: u32,
    uart_prev_nl: u32,
    prompt_detected: u32,
    state_mutation_seq: u32,

    total_cycles_lo: u32,
    total_cycles_hi: u32,
    total_instructions_lo: u32,
    total_instructions_hi: u32,
    total_core_structural_evals_lo: u32,
    total_core_structural_evals_hi: u32,
    total_core_relax_evals_lo: u32,
    total_core_relax_evals_hi: u32,
    core_particle_encode_ops_lo: u32,
    core_particle_encode_ops_hi: u32,
    core_particle_decode_ops_lo: u32,
    core_particle_decode_ops_hi: u32,
    core_discarded_bits_lo: u32,
    core_discarded_bits_hi: u32,
    mem_total_word_reads_lo: u32,
    mem_total_word_reads_hi: u32,
    mem_total_word_writes_lo: u32,
    mem_total_word_writes_hi: u32,
    mem_total_junction_evals_lo: u32,
    mem_total_junction_evals_hi: u32,
    mem_particle_encode_ops_lo: u32,
    mem_particle_encode_ops_hi: u32,
    mem_particle_decode_ops_lo: u32,
    mem_particle_decode_ops_hi: u32,
    mem_particle_roundtrip_ops_lo: u32,
    mem_particle_roundtrip_ops_hi: u32,
    mem_discarded_bits_lo: u32,
    mem_discarded_bits_hi: u32,
    mem_retained_ancilla_bits_lo: u32,
    mem_retained_ancilla_bits_hi: u32,

    last_core_coords_0: f32,
    last_core_coords_1: f32,
    last_core_coords_2: f32,
    last_core_coords_3: f32,
    last_core_coords_4: f32,
    last_core_coords_5: f32,
    last_core_coord_len: u32,
    pad_tail: u32,
}

@group(0) @binding(0) var<uniform> cfg: Rv32GpuConfig;
@group(0) @binding(1) var<uniform> dc: PassDUniforms;
@group(0) @binding(2) var<storage, read> ir_tables: array<u32>;
@group(0) @binding(3) var<storage, read> geom_tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> core_coords: array<ParticleWordD>;
@group(0) @binding(5) var<storage, read_write> page_meta: array<u32>;
@group(0) @binding(6) var<storage, read_write> ram_pool: array<ParticleWordD>;
@group(0) @binding(7) var<storage, read_write> uart_io: array<u32>;
@group(0) @binding(8) var<storage, read_write> st: Rv32GpuState;

@group(1) @binding(0) var<storage, read_write> transfer_buf: array<u32>;

// Zero-atomic word-aligned on-chip signal SRAM (1,792 B) + 5 uniform scalars (20 B) = 1,812 B
var<workgroup> tg_sig: array<u32, 448>;
var<workgroup> tg_bus_addr: u32;
var<workgroup> tg_bus_size: u32;
var<workgroup> tg_done: u32;
var<workgroup> tg_abort_cycle: u32;
var<workgroup> tg_base_step: u32;

// ============================================================================
// 64-bit Counter Helpers
// ============================================================================
fn add_u64_pair(lo: u32, hi: u32, delta: u32) -> vec2<u32> {
    let next_lo: u32 = lo + delta;
    let carry: u32 = select(0u, 1u, next_lo < lo);
    return vec2<u32>(next_lo, hi + carry);
}

fn inc_total_cycles(delta: u32) {
    let v = add_u64_pair(st.total_cycles_lo, st.total_cycles_hi, delta);
    st.total_cycles_lo = v.x; st.total_cycles_hi = v.y;
}
fn inc_total_instructions(delta: u32) {
    let v = add_u64_pair(st.total_instructions_lo, st.total_instructions_hi, delta);
    st.total_instructions_lo = v.x; st.total_instructions_hi = v.y;
}
fn inc_core_structural_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_structural_evals_lo, st.total_core_structural_evals_hi, delta);
    st.total_core_structural_evals_lo = v.x; st.total_core_structural_evals_hi = v.y;
}
fn inc_core_relax_evals(delta: u32) {
    let v = add_u64_pair(st.total_core_relax_evals_lo, st.total_core_relax_evals_hi, delta);
    st.total_core_relax_evals_lo = v.x; st.total_core_relax_evals_hi = v.y;
}
fn inc_core_encode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_encode_ops_lo, st.core_particle_encode_ops_hi, delta);
    st.core_particle_encode_ops_lo = v.x; st.core_particle_encode_ops_hi = v.y;
}
fn inc_core_decode_ops(delta: u32) {
    let v = add_u64_pair(st.core_particle_decode_ops_lo, st.core_particle_decode_ops_hi, delta);
    st.core_particle_decode_ops_lo = v.x; st.core_particle_decode_ops_hi = v.y;
}
fn inc_core_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.core_discarded_bits_lo, st.core_discarded_bits_hi, delta);
    st.core_discarded_bits_lo = v.x; st.core_discarded_bits_hi = v.y;
}
fn inc_mem_word_reads(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_reads_lo, st.mem_total_word_reads_hi, delta);
    st.mem_total_word_reads_lo = v.x; st.mem_total_word_reads_hi = v.y;
}
fn inc_mem_word_writes(delta: u32) {
    let v = add_u64_pair(st.mem_total_word_writes_lo, st.mem_total_word_writes_hi, delta);
    st.mem_total_word_writes_lo = v.x; st.mem_total_word_writes_hi = v.y;
}
fn inc_mem_junction_evals(delta: u32) {
    let v = add_u64_pair(st.mem_total_junction_evals_lo, st.mem_total_junction_evals_hi, delta);
    st.mem_total_junction_evals_lo = v.x; st.mem_total_junction_evals_hi = v.y;
}
fn inc_mem_encode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_encode_ops_lo, st.mem_particle_encode_ops_hi, delta);
    st.mem_particle_encode_ops_lo = v.x; st.mem_particle_encode_ops_hi = v.y;
}
fn inc_mem_decode_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_decode_ops_lo, st.mem_particle_decode_ops_hi, delta);
    st.mem_particle_decode_ops_lo = v.x; st.mem_particle_decode_ops_hi = v.y;
}
fn inc_mem_roundtrip_ops(delta: u32) {
    let v = add_u64_pair(st.mem_particle_roundtrip_ops_lo, st.mem_particle_roundtrip_ops_hi, delta);
    st.mem_particle_roundtrip_ops_lo = v.x; st.mem_particle_roundtrip_ops_hi = v.y;
}
fn inc_mem_discarded_bits(delta: u32) {
    let v = add_u64_pair(st.mem_discarded_bits_lo, st.mem_discarded_bits_hi, delta);
    st.mem_discarded_bits_lo = v.x; st.mem_discarded_bits_hi = v.y;
}
fn inc_mem_retained_bits(delta: u32) {
    let v = add_u64_pair(st.mem_retained_ancilla_bits_lo, st.mem_retained_ancilla_bits_hi, delta);
    st.mem_retained_ancilla_bits_lo = v.x; st.mem_retained_ancilla_bits_hi = v.y;
}

// ============================================================================
// Theorem A13 Exact Bitsliced 32 x U_n Addressed-Path MUX Tree
// ============================================================================
fn a13_mux4_bitsliced(s_mask: u32, x0: u32, x1: u32) -> u32 {
    let not_s: u32 = ~(s_mask & s_mask);
    let g0: u32 = ~(x0 & not_s);
    let g1: u32 = ~(x1 & s_mask);
    return ~(g0 & g1);
}

fn a13_addressed_mux_tree(word_idx: u32, addr_bits: u32, sel_leaf: u32, sib_leaf: u32) -> u32 {
    let s0: bool = (word_idx & 1u) != 0u;
    let s0_mask: u32 = select(0u, 0xFFFFFFFFu, s0);
    var cur: u32 = select(
        a13_mux4_bitsliced(s0_mask, sel_leaf, sib_leaf),
        a13_mux4_bitsliced(s0_mask, sib_leaf, sel_leaf),
        s0
    );
    for (var lvl: u32 = 1u; lvl < addr_bits; lvl = lvl + 1u) {
        let s: bool = ((word_idx >> lvl) & 1u) != 0u;
        let s_mask: u32 = select(0u, 0xFFFFFFFFu, s);
        cur = select(
            a13_mux4_bitsliced(s_mask, cur, 0u),
            a13_mux4_bitsliced(s_mask, 0u, cur),
            s
        );
    }
    return cur;
}

// ============================================================================
// Pass D Exact 16 b/p Codec (reused verbatim from pass_d.metal & browserGeometryCodec.ts)
// ============================================================================
fn lookup_f2_turns(tab_off: u32, turns: f32) -> f32 {
    let u: f32 = turns * f32(TABLE_W);
    let fl: f32 = floor(u);
    let i0: u32 = bitcast<u32>(i32(fl)) & (TABLE_W - 1u);
    let frac: f32 = u - fl;
    let idx: u32 = tab_off + (i0 << 1u);
    let px: f32 = bitcast<f32>(geom_tables[idx]);
    let py: f32 = bitcast<f32>(geom_tables[idx + 1u]);
    return fma(frac, py, px);
}

fn atan2_fast_pos(y: f32, x: f32) -> f32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mx: f32 = max(ax, ay);
    let mn: f32 = min(ax, ay);
    let a: f32 = mn / mx;
    let s: f32 = a * a;
    var r: f32 = fma(0.0208351, s, -0.0851330);
    r = fma(r, s, 0.1801410);
    r = fma(r, s, -0.3302995);
    r = fma(r, s, 0.9998660);
    r = r * a;
    if (ay > ax) { r = HALF_PI_F - r; }
    if (x < 0.0) { r = PI_F - r; }
    if (y < 0.0) { r = TAU_F - r; }
    return r;
}

fn encode_pass_d_16(word_in: u32, pb_t: f32, lb_t: f32, om_t: f32, sw_t: f32) -> vec3<f32> {
    let kp: u32 = word_in & 255u;
    let kl: u32 = (word_in >> 8u) & 255u;
    let psi_t: f32 = fma(f32(kp), 1.0 / 256.0, pb_t) + om_t;
    let theta: f32 = lookup_f2_turns(dc.table_offs.x, psi_t);
    let sn: f32 = sin(theta);
    let cs: f32 = cos(theta);
    let u: f32 = max(fma(-dc.shell0.x, cs, 0.5), 1e-6);
    let rsu: f32 = inverseSqrt(u);
    let su: f32 = u * rsu;
    let w: f32 = (dc.shell0.x * sn) * rsu;

    var lam_t: f32 = fma(f32(kl), 1.0 / 256.0, lb_t) + sw_t;
    lam_t = lam_t - floor(lam_t);
    let lam_rad: f32 = lam_t * TAU_F;
    let snl: f32 = sin(lam_rad);
    let csl: f32 = cos(lam_rad);

    let suR: f32 = su * R_VESSEL_F;
    let xl: f32 = suR * snl;
    let yl: f32 = suR * csl;
    let zl: f32 = w * H_VESSEL_F;
    let xw: f32 = fma(xl, dc.vessel0.y, fma(-yl, dc.vessel0.z, dc.vessel0.w));
    let yw: f32 = fma(xl, dc.vessel0.z, fma(yl, dc.vessel0.y, dc.vessel1.x));
    return vec3<f32>(xw, yw, zl);
}

fn decode_pass_d_16(pos: vec3<f32>, pb_t: f32, lb_t: f32, om_t: f32, sw_t: f32) -> u32 {
    let dx: f32 = pos.x - dc.vessel0.w;
    let dy: f32 = pos.y - dc.vessel1.x;
    let xl_r: f32 = fma(dx, dc.vessel0.y, dy * dc.vessel0.z);
    let yl_r: f32 = fma(-dx, dc.vessel0.z, dy * dc.vessel0.y);

    let lam_m_t: f32 = atan2_fast_pos(xl_r, yl_r) * INV_TAU_F;
    let tl: f32 = lam_m_t - (lb_t + sw_t);
    let frac_l: f32 = tl - floor(tl);
    var kl_rec: i32 = i32(round(frac_l * 256.0));
    if (kl_rec >= 256) { kl_rec = 0; }

    let u_r: f32 = fma(xl_r, xl_r, yl_r * yl_r) * INV_R_VESSEL2_F;
    let u_rc: f32 = max(u_r, 1e-6);
    let su_r: f32 = u_rc * inverseSqrt(u_rc);
    let cos_th: f32 = fma(-u_r, dc.shell0.y, dc.shell0.z);
    let sin_th: f32 = (pos.z * su_r) * dc.shell0.w;
    let th_meas: f32 = atan2_fast_pos(sin_th, cos_th);

    let u_p: f32 = th_meas * INV_TAU_TAB_F;
    let fl_p: f32 = floor(u_p);
    let j0: u32 = bitcast<u32>(i32(fl_p)) & (TABLE_W - 1u);
    let p_idx: u32 = dc.table_offs.y + (j0 << 1u);
    let ppx: f32 = bitcast<f32>(geom_tables[p_idx]);
    let ppy: f32 = bitcast<f32>(geom_tables[p_idx + 1u]);
    let psi_m_t: f32 = fma(u_p - fl_p, ppy, ppx);

    let tp: f32 = psi_m_t - (pb_t + om_t);
    let frac_p: f32 = tp - floor(tp);
    var kp_rec: i32 = i32(round(frac_p * 256.0));
    if (kp_rec >= 256) { kp_rec = 0; }

    return u32(kp_rec) | (u32(kl_rec) << 8u);
}

fn rv32_encode_word_d(word32: u32, slot_index: u32, step: u32) -> ParticleWordD {
    let sf: f32 = f32((step % 900u) + 1u);
    var om_t: f32 = sf * dc.vessel0.x; om_t = om_t - floor(om_t);
    var sw_t: f32 = sf * SWIRL_TURN_DT_F; sw_t = sw_t - floor(sw_t);
    let s0: u32 = (slot_index * 2u) % 200u;
    let s1: u32 = (slot_index * 2u + 1u) % 200u;
    let pb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s0]);
    let lb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s0]);
    let pb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s1]);
    let lb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s1]);
    let p0 = encode_pass_d_16(word32 & 0xFFFFu, pb0, lb0, om_t, sw_t);
    let p1 = encode_pass_d_16(word32 >> 16u, pb1, lb1, om_t, sw_t);
    return ParticleWordD(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, step);
}

fn rv32_decode_word_d(pw: ParticleWordD, slot_index: u32) -> u32 {
    let sf: f32 = f32((pw.step % 900u) + 1u);
    var om_t: f32 = sf * dc.vessel0.x; om_t = om_t - floor(om_t);
    var sw_t: f32 = sf * SWIRL_TURN_DT_F; sw_t = sw_t - floor(sw_t);
    let s0: u32 = (slot_index * 2u) % 200u;
    let s1: u32 = (slot_index * 2u + 1u) % 200u;
    let pb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s0]);
    let lb0: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s0]);
    let pb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.z + s1]);
    let lb1: f32 = bitcast<f32>(geom_tables[dc.table_offs.w + s1]);
    let lo: u32 = decode_pass_d_16(vec3<f32>(pw.x0, pw.y0, pw.z0), pb0, lb0, om_t, sw_t);
    let hi: u32 = decode_pass_d_16(vec3<f32>(pw.x1, pw.y1, pw.z1), pb1, lb1, om_t, sw_t);
    return (lo & 0xFFFFu) | ((hi & 0xFFFFu) << 16u);
}

// ============================================================================
// Zero-Atomic Word-Aligned On-Chip SRAM & A0 LUT5 / LUT3 Wavefront Evaluators
// ============================================================================
fn a0_get_bit(w: u32) -> u32 {
    return (tg_sig[w >> 5u] >> (w & 31u)) & 1u;
}

fn a0_read_ref(r: u32) -> u32 {
    return a0_get_bit(r & 0x7FFFu) ^ ((r >> 15u) & 1u);
}

fn a0_read_bus_addr_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let r: u32 = cfg.bus_mem_addr[i >> 2u][i & 3u];
        v = v | (a0_read_ref(r) << i);
    }
    return v;
}

fn a0_read_bus_wdata_tg() -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < 32u; i = i + 1u) {
        let r: u32 = cfg.bus_mem_wdata[i >> 2u][i & 3u];
        v = v | (a0_read_ref(r) << i);
    }
    return v;
}

fn a0_read_pc_tg() -> u32 {
    let pc_off: u32 = cfg.bus2.y;
    let w0: u32 = 3u + (pc_off >> 5u);
    let sh: u32 = pc_off & 31u;
    if (sh == 0u) {
        return tg_sig[w0];
    }
    return (tg_sig[w0] >> sh) | (tg_sig[w0 + 1u] << (32u - sh));
}

fn eval_lut5_bit(luts_off: u32, lut_idx: u32) -> u32 {
    let p: u32 = luts_off + (lut_idx << 2u);
    let w0: u32 = ir_tables[p];
    let w1: u32 = ir_tables[p + 1u];
    let w2: u32 = ir_tables[p + 2u];
    let tt: u32 = ir_tables[p + 3u];
    let idx: u32 = a0_get_bit(w0 >> 16u)
                 | (a0_get_bit(w1 & 0xFFFFu) << 1u)
                 | (a0_get_bit(w1 >> 16u) << 2u)
                 | (a0_get_bit(w2 & 0xFFFFu) << 3u)
                 | (a0_get_bit(w2 >> 16u) << 4u);
    return (tt >> idx) & 1u;
}

fn eval_lut3_bit(luts_off: u32, lut_idx: u32) -> u32 {
    let p: u32 = luts_off + (lut_idx << 1u);
    let w0: u32 = ir_tables[p];
    let w1: u32 = ir_tables[p + 1u];
    let d_p: u32 = w0 & 0xFFFFu;
    let a_p: u32 = w0 >> 16u;
    let b_p: u32 = w1 & 0xFFFFu;
    let c_p: u32 = w1 >> 16u;
    let a: u32 = a0_get_bit(a_p & 0x3FFFu);
    let b: u32 = a0_get_bit(b_p & 0x3FFFu);
    let c: u32 = a0_get_bit(c_p & 0x3FFFu);
    let imm: u32 = (d_p >> 14u)
                 | ((a_p >> 14u) << 2u)
                 | ((b_p >> 14u) << 4u)
                 | ((c_p >> 14u) << 6u);
    let idx: u32 = (a << 2u) | (b << 1u) | c;
    return (imm >> idx) & 1u;
}

fn a0_eval_lut5_phase_tg(
    luts_off: u32,
    levels_off: u32,
    epochs_off: u32,
    num_epochs: u32,
    tid: u32
) {
    for (var ep: u32 = 0u; ep < num_epochs; ep = ep + 1u) {
        let eidx: u32 = epochs_off + (ep << 2u);
        let kind: u32 = ir_tables[eidx];
        let first_lvl: u32 = ir_tables[eidx + 1u];
        let num_lvls: u32 = ir_tables[eidx + 2u];
        if (kind == 0u) {
            let lidx: u32 = levels_off + (first_lvl << 2u);
            let base: u32 = ir_tables[lidx];
            let cnt: u32 = ir_tables[lidx + 1u];
            let first_word: u32 = ir_tables[lidx + 3u];
            let num_words: u32 = (cnt + 31u) >> 5u;
            for (var wi: u32 = tid; wi < num_words; wi = wi + WG_SIZE) {
                let k0: u32 = wi << 5u;
                let k_end: u32 = min(k0 + 32u, cnt);
                var acc: u32 = 0u;
                for (var k: u32 = k0; k < k_end; k = k + 1u) {
                    acc = acc | (eval_lut5_bit(luts_off, base + k) << (k - k0));
                }
                tg_sig[first_word + wi] = acc;
            }
        } else {
            if (tid == 0u) {
                for (var lv: u32 = 0u; lv < num_lvls; lv = lv + 1u) {
                    let lidx: u32 = levels_off + ((first_lvl + lv) << 2u);
                    let base: u32 = ir_tables[lidx];
                    let cnt: u32 = ir_tables[lidx + 1u];
                    let first_dst: u32 = ir_tables[lidx + 2u];
                    if (cnt > 0u) {
                        var cur_w: u32 = first_dst >> 5u;
                        var acc: u32 = tg_sig[cur_w];
                        for (var k: u32 = 0u; k < cnt; k = k + 1u) {
                            let dst: u32 = first_dst + k;
                            let widx: u32 = dst >> 5u;
                            if (widx != cur_w) {
                                tg_sig[cur_w] = acc;
                                cur_w = widx;
                                acc = tg_sig[cur_w];
                            }
                            let bit: u32 = eval_lut5_bit(luts_off, base + k);
                            let bpos: u32 = dst & 31u;
                            acc = (acc & ~(1u << bpos)) | (bit << bpos);
                        }
                        tg_sig[cur_w] = acc;
                    }
                }
            }
        }
        workgroupBarrier();
    }
}

fn a0_eval_lut3_phase_tg(
    luts_off: u32,
    levels_off: u32,
    epochs_off: u32,
    num_epochs: u32,
    tid: u32
) {
    for (var ep: u32 = 0u; ep < num_epochs; ep = ep + 1u) {
        let eidx: u32 = epochs_off + (ep << 2u);
        let kind: u32 = ir_tables[eidx];
        let first_lvl: u32 = ir_tables[eidx + 1u];
        let num_lvls: u32 = ir_tables[eidx + 2u];
        if (kind == 0u) {
            let lidx: u32 = levels_off + (first_lvl << 2u);
            let base: u32 = ir_tables[lidx];
            let cnt: u32 = ir_tables[lidx + 1u];
            let first_word: u32 = ir_tables[lidx + 3u];
            let num_words: u32 = (cnt + 31u) >> 5u;
            for (var wi: u32 = tid; wi < num_words; wi = wi + WG_SIZE) {
                let k0: u32 = wi << 5u;
                let k_end: u32 = min(k0 + 32u, cnt);
                var acc: u32 = 0u;
                for (var k: u32 = k0; k < k_end; k = k + 1u) {
                    acc = acc | (eval_lut3_bit(luts_off, base + k) << (k - k0));
                }
                tg_sig[first_word + wi] = acc;
            }
        } else {
            if (tid == 0u) {
                for (var lv: u32 = 0u; lv < num_lvls; lv = lv + 1u) {
                    let lidx: u32 = levels_off + ((first_lvl + lv) << 2u);
                    let base: u32 = ir_tables[lidx];
                    let cnt: u32 = ir_tables[lidx + 1u];
                    let first_dst: u32 = ir_tables[lidx + 2u];
                    if (cnt > 0u) {
                        var cur_w: u32 = first_dst >> 5u;
                        var acc: u32 = tg_sig[cur_w];
                        for (var k: u32 = 0u; k < cnt; k = k + 1u) {
                            let dst: u32 = first_dst + k;
                            let widx: u32 = dst >> 5u;
                            if (widx != cur_w) {
                                tg_sig[cur_w] = acc;
                                cur_w = widx;
                                acc = tg_sig[cur_w];
                            }
                            let bit: u32 = eval_lut3_bit(luts_off, base + k);
                            let bpos: u32 = dst & 31u;
                            acc = (acc & ~(1u << bpos)) | (bit << bpos);
                        }
                        tg_sig[cur_w] = acc;
                    }
                }
            }
        }
        workgroupBarrier();
    }
}

fn aq8r_relax_word32(d_word: u32, q_in: u32) -> u32 {
    var q: u32 = q_in;
    var qb: u32 = ~q_in;
    var qm: u32 = q;
    var qmb: u32 = qb;

    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        let sm: u32 = ~d_word;
        let rm: u32 = ~sm;
        qm = ~(sm & qmb);
        qmb = ~(rm & qm);
        q = ~qb;
        qb = ~q;
    }
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        q = ~qb;
        qb = ~q;
    }
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        let ss: u32 = ~qm;
        let rs: u32 = ~ss;
        q = ~(ss & qb);
        qb = ~(rs & q);
    }
    for (var p: u32 = 0u; p < 3u; p = p + 1u) {
        qm = ~qmb;
        qmb = ~qm;
        q = ~qb;
        qb = ~q;
    }
    return q;
}

fn a0_settle_and_encode_core_d(tid: u32, base_step: u32) {
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;
    let din_off: u32 = cfg.ir_off1.z;

    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let base_li: u32 = w * 32u;
        let count: u32 = min(32u, total_latches - base_li);
        var d_word: u32 = 0u;
        for (var k: u32 = 0u; k < count; k = k + 1u) {
            let li: u32 = base_li + k;
            let packed: u32 = ir_tables[din_off + (li >> 1u)];
            let ref_u16: u32 = select(packed & 0xFFFFu, packed >> 16u, (li & 1u) != 0u);
            d_word = d_word | (a0_read_ref(ref_u16) << k);
        }
        let q_prev: u32 = tg_sig[3u + w];
        var q_next: u32 = aq8r_relax_word32(d_word, q_prev);
        if (count < 32u) {
            q_next = q_next & ((1u << count) - 1u);
        }
        core_coords[w] = rv32_encode_word_d(q_next, RV32_CORE_SLOT_BASE + w, base_step + w);
    }
    storageBarrier();
    workgroupBarrier();
}

// ============================================================================
// GPU-Private Particle Memory Read / Write Primitives (Pass D)
// ============================================================================
fn gpu_read_leaf_d(widx: u32) -> u32 {
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        let pw = rv32_encode_word_d(0u, widx, step);
        let dec: u32 = rv32_decode_word_d(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        inc_mem_roundtrip_ops(1u);
        return dec;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    var pw: ParticleWordD = ram_pool[pool_idx];
    if (pw.step == 0u) {
        let step: u32 = st.step_counter;
        st.step_counter = step + 1u;
        pw = rv32_encode_word_d(0u, widx, step);
        ram_pool[pool_idx] = pw;
        let dec: u32 = rv32_decode_word_d(pw, widx);
        inc_mem_encode_ops(1u);
        inc_mem_decode_ops(1u);
        return dec;
    }
    let dec: u32 = rv32_decode_word_d(pw, widx);
    inc_mem_decode_ops(1u);
    return dec;
}

fn gpu_a13_read_word_d(word_idx: u32) -> u32 {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    let sel_leaf: u32 = gpu_read_leaf_d(w);
    let sib_leaf: u32 = gpu_read_leaf_d(w ^ 1u);
    let out: u32 = a13_addressed_mux_tree(w, cfg.mem0.x, sel_leaf, sib_leaf);
    inc_mem_word_reads(1u);
    inc_mem_junction_evals(cfg.mem1.w);
    return out;
}

fn gpu_load_bytes_d(ofs: u32, size: u32) -> u32 {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return 0u;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let w0: u32 = gpu_a13_read_word_d(widx);
    var val: u32 = 0u;
    if (lane + size <= 4u) {
        val = w0 >> (lane * 8u);
    } else {
        let w1: u32 = gpu_a13_read_word_d(widx + 1u);
        val = (w0 >> (lane * 8u)) | (w1 << ((4u - lane) * 8u));
    }
    if (size == 1u) { return val & 0xFFu; }
    if (size == 2u) { return val & 0xFFFFu; }
    return val;
}

fn gpu_write_word_masked_d(word_idx: u32, val: u32, byte_mask: u32) -> bool {
    let w: u32 = word_idx & (cfg.mem0.y - 1u);
    var bit_mask: u32 = 0u;
    var bits_written: u32 = 0u;
    if ((byte_mask & 1u) != 0u) { bit_mask = bit_mask | 0x000000FFu; bits_written = bits_written + 8u; }
    if ((byte_mask & 2u) != 0u) { bit_mask = bit_mask | 0x0000FF00u; bits_written = bits_written + 8u; }
    if ((byte_mask & 4u) != 0u) { bit_mask = bit_mask | 0x00FF0000u; bits_written = bits_written + 8u; }
    if ((byte_mask & 8u) != 0u) { bit_mask = bit_mask | 0xFF000000u; bits_written = bits_written + 8u; }
    if (bit_mask == 0u) { return true; }

    let pidx: u32 = w >> RV32_PAGE_SHIFT_U;
    var phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U && st.allocated_pages >= cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + (w << 2u);
        return false;
    }

    var prev_word: u32 = 0u;
    if (bit_mask != 0xFFFFFFFFu || cfg.dims0.w != 0u) {
        prev_word = gpu_read_leaf_d(w);
    }

    if (phys_page == RV32_UNALLOC_PAGE_U) {
        phys_page = st.allocated_pages;
        st.allocated_pages = phys_page + 1u;
        page_meta[pidx] = phys_page;
        let pbase: u32 = phys_page << RV32_PAGE_SHIFT_U;
        for (var k: u32 = 0u; k < RV32_PAGE_WORDS_U; k = k + 1u) {
            ram_pool[pbase + k].step = 0u;
        }
    }

    let next_word: u32 = (prev_word & ~bit_mask) | (val & bit_mask);
    let step: u32 = st.step_counter;
    st.step_counter = step + 1u;
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (w & RV32_PAGE_MASK_U);
    ram_pool[pool_idx] = rv32_encode_word_d(next_word, w, step);
    inc_mem_encode_ops(1u);

    let dirty_idx: u32 = cfg.mem0.w + pidx;
    if (page_meta[dirty_idx] == 0u) {
        page_meta[dirty_idx] = 1u;
        st.dirty_pages = st.dirty_pages + 1u;
    }
    if (cfg.dims0.w == 0u) {
        inc_mem_discarded_bits(bits_written);
    } else {
        inc_mem_retained_bits(bits_written);
    }
    inc_mem_word_writes(1u);
    inc_mem_junction_evals(bits_written);
    return true;
}

fn gpu_store_bytes_d(ofs: u32, size: u32, val: u32) -> bool {
    if (ofs + size > cfg.mem0.z) {
        st.status_code = RV32_STATUS_RAM_OOB;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let widx: u32 = ofs >> 2u;
    let lane: u32 = ofs & 3u;
    let raw_mask: u32 = select(select(0xFu, 0x3u, size == 2u), 0x1u, size == 1u);
    if (lane + size <= 4u) {
        return gpu_write_word_masked_d(widx, val << (lane * 8u), raw_mask << lane);
    }
    let p0: u32 = (widx & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    let p1: u32 = ((widx + 1u) & (cfg.mem0.y - 1u)) >> RV32_PAGE_SHIFT_U;
    var needed: u32 = 0u;
    if (page_meta[p0] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (p1 != p0 && page_meta[p1] == RV32_UNALLOC_PAGE_U) { needed = needed + 1u; }
    if (st.allocated_pages + needed > cfg.mem1.x) {
        st.status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + ofs;
        return false;
    }
    let mask0: u32 = (raw_mask << lane) & 0xFu;
    let mask1: u32 = (raw_mask >> (4u - lane)) & 0xFu;
    if (!gpu_write_word_masked_d(widx, val << (lane * 8u), mask0)) { return false; }
    return gpu_write_word_masked_d(widx + 1u, val >> ((4u - lane) * 8u), mask1);
}

// ============================================================================
// GPU-Private Page Table, Pool Clear, Bulk Load, Byte Read/Write Kernels
// ============================================================================
@compute @workgroup_size(256)
fn rv32_wgsl_init_page_table(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let num_pages: u32 = cfg.mem0.w;
    if (idx < num_pages) {
        page_meta[idx] = RV32_UNALLOC_PAGE_U;
        page_meta[num_pages + idx] = 0u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_clear_pool_steps(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx < dc.op_params.y) {
        ram_pool[dc.op_params.x + idx].step = 0u;
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_alloc_pages() {
    let count: u32 = dc.op_params.x;
    let mark_dirty: u32 = dc.op_params.y;
    let num_pages: u32 = cfg.mem0.w;
    for (var i: u32 = 0u; i < count; i = i + 1u) {
        let pidx: u32 = transfer_buf[i];
        if (pidx >= num_pages) { continue; }
        if (page_meta[pidx] == RV32_UNALLOC_PAGE_U) {
            if (st.allocated_pages >= cfg.mem1.x) {
                st.status_code = RV32_STATUS_POOL_EXHAUSTED;
                return;
            }
            page_meta[pidx] = st.allocated_pages;
            st.allocated_pages = st.allocated_pages + 1u;
        }
        if (mark_dirty != 0u && page_meta[num_pages + pidx] == 0u) {
            page_meta[num_pages + pidx] = 1u;
            st.dirty_pages = st.dirty_pages + 1u;
        }
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_bulk_encode_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= dc.op_params.y) { return; }
    let w: u32 = transfer_buf[idx];
    let widx: u32 = dc.op_params.x + idx;
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) { return; }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    if (w != 0u || ram_pool[pool_idx].step != 0u) {
        let step: u32 = dc.op_params.z + idx;
        ram_pool[pool_idx] = rv32_encode_word_d(w, widx, step);
    }
}

@compute @workgroup_size(1)
fn rv32_wgsl_write_bytes() {
    let base_ofs: u32 = dc.op_params.x;
    let byte_len: u32 = dc.op_params.y;
    st.status_code = RV32_STATUS_OK;
    var i: u32 = 0u;
    while (i < byte_len && ((base_ofs + i) & 3u) != 0u) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_d(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
    while (i + 4u <= byte_len) {
        let b0: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        let i1: u32 = i + 1u;
        let b1: u32 = (transfer_buf[i1 >> 2u] >> ((i1 & 3u) * 8u)) & 0xFFu;
        let i2: u32 = i + 2u;
        let b2: u32 = (transfer_buf[i2 >> 2u] >> ((i2 & 3u) * 8u)) & 0xFFu;
        let i3: u32 = i + 3u;
        let b3: u32 = (transfer_buf[i3 >> 2u] >> ((i3 & 3u) * 8u)) & 0xFFu;
        let w: u32 = b0 | (b1 << 8u) | (b2 << 16u) | (b3 << 24u);
        if (!gpu_store_bytes_d(base_ofs + i, 4u, w)) { return; }
        i = i + 4u;
    }
    while (i < byte_len) {
        let b: u32 = (transfer_buf[i >> 2u] >> ((i & 3u) * 8u)) & 0xFFu;
        if (!gpu_store_bytes_d(base_ofs + i, 1u, b)) { return; }
        i = i + 1u;
    }
}

@compute @workgroup_size(256)
fn rv32_wgsl_read_words(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= dc.op_params.y) { return; }
    let widx: u32 = dc.op_params.x + idx;
    if (widx >= cfg.mem0.y) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[idx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordD = ram_pool[pool_idx];
    transfer_buf[idx] = select(rv32_decode_word_d(pw, widx), 0u, pw.step == 0u);
}

// ============================================================================
// GPU Cold Reset Kernel (A0 Bit-Packed Latch Init, Pass D)
// ============================================================================
fn build_a0_reset_latch_word(w: u32) -> u32 {
    let base_li: u32 = w * 32u;
    let count: u32 = min(32u, cfg.dims0.y - base_li);
    let init_word: u32 = ir_tables[cfg.ir_off1.w + w];
    var bits: u32 = 0u;
    let pc_off: u32 = cfg.bus2.y;
    let a0_off: u32 = cfg.bus2.z + 10u * 32u;
    let a1_off: u32 = cfg.bus2.z + 11u * 32u;
    for (var k: u32 = 0u; k < count; k = k + 1u) {
        let li: u32 = base_li + k;
        var b: u32 = (init_word >> k) & 1u;
        if (li >= pc_off && li < pc_off + 32u) {
            b = (st.reset_entry_pc >> (li - pc_off)) & 1u;
        } else if (st.has_linux_dtb != 0u) {
            if (li >= a0_off && li < a0_off + 32u) {
                b = 0u;
            } else if (li >= a1_off && li < a1_off + 32u) {
                b = (st.reset_dtb_pa >> (li - a1_off)) & 1u;
            }
        }
        if (b != 0u) { bits = bits | (1u << k); }
    }
    return bits;
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_reset_cold(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;
    if (tid == 0u) {
        st.ext_meip = 0u;
        st.uart_rx_valid = 0u;
        st.uart_rx_byte = 0u;
        st.uart_rx_head = 0u;
        st.uart_rx_tail = 0u;
        st.uart_tx_valid = 0u;
        st.uart_tx_byte = 0u;
        st.uart_tx_count = 0u;
        st.syscon_written = 0u;
        st.syscon_val = 0u;
        st.insn_cyc_carry = 0u;
        st.uart_tail4 = 0u;
        st.uart_nl_hist = 0u;
        st.uart_prev_nl = 1u;
        st.prompt_detected = 0u;
        st.state_mutation_seq = st.state_mutation_seq + 1u;

        st.total_cycles_lo = 0u; st.total_cycles_hi = 0u;
        st.total_instructions_lo = 0u; st.total_instructions_hi = 0u;
        st.total_core_structural_evals_lo = 0u; st.total_core_structural_evals_hi = 0u;
        st.total_core_relax_evals_lo = 0u; st.total_core_relax_evals_hi = 0u;
        st.core_particle_encode_ops_lo = 0u; st.core_particle_encode_ops_hi = 0u;
        st.core_particle_decode_ops_lo = 0u; st.core_particle_decode_ops_hi = 0u;
        st.core_discarded_bits_lo = 0u; st.core_discarded_bits_hi = 0u;
        st.mem_total_word_reads_lo = 0u; st.mem_total_word_reads_hi = 0u;
        st.mem_total_word_writes_lo = 0u; st.mem_total_word_writes_hi = 0u;
        st.mem_total_junction_evals_lo = 0u; st.mem_total_junction_evals_hi = 0u;
        st.mem_particle_encode_ops_lo = 0u; st.mem_particle_encode_ops_hi = 0u;
        st.mem_particle_decode_ops_lo = 0u; st.mem_particle_decode_ops_hi = 0u;
        st.mem_particle_roundtrip_ops_lo = 0u; st.mem_particle_roundtrip_ops_hi = 0u;
        st.mem_discarded_bits_lo = 0u; st.mem_discarded_bits_hi = 0u;
        st.mem_retained_ancilla_bits_lo = 0u; st.mem_retained_ancilla_bits_hi = 0u;
        st.status_code = RV32_STATUS_OK;
        if (st.step_counter == 0u) { st.step_counter = 1u; }
        tg_base_step = st.step_counter;
    }
    workgroupBarrier();

    let base_step: u32 = tg_base_step;
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
        let bits: u32 = build_a0_reset_latch_word(w);
        let pw = rv32_encode_word_d(bits, RV32_CORE_SLOT_BASE + w, base_step + w);
        core_coords[w] = pw;
        let _ver: u32 = rv32_decode_word_d(pw, RV32_CORE_SLOT_BASE + w);
    }
    storageBarrier();
    workgroupBarrier();

    if (tid == 0u) {
        st.step_counter = base_step + latch_words;
        inc_core_encode_ops(latch_words);
        inc_core_decode_ops(latch_words);
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.x0;
        st.last_core_coords_1 = s0.y0;
        st.last_core_coords_2 = s0.z0;
        st.last_core_coords_3 = s0.x1;
        st.last_core_coords_4 = s0.y1;
        st.last_core_coords_5 = s0.z1;
        st.last_core_coord_len = 6u;
    }
}

// ============================================================================
// Shared A0 Fused Multi-Instruction Execution Body (Pass D)
// ============================================================================
fn run_a0_fused_step_d(tid: u32, is_lut5: bool) {
    for (var i: u32 = tid; i < A0_TG_SIG_WORDS; i = i + WG_SIZE) {
        tg_sig[i] = 0u;
    }
    if (tid == 0u) {
        st.batch_instructions = 0u;
        st.batch_cycles = 0u;
        st.status_code = RV32_STATUS_OK;
        tg_done = 0u;
        tg_abort_cycle = 0u;
    }
    workgroupBarrier();

    let max_insns: u32 = st.max_instructions;
    let max_cycs: u32 = st.max_cycles;
    let latch_words: u32 = cfg.dims0.z;
    let total_latches: u32 = cfg.dims0.y;

    loop {
        if (tid == 0u) {
            if (st.batch_instructions >= max_insns || st.batch_cycles >= max_cycs || st.status_code != RV32_STATUS_OK) {
                tg_done = 1u;
            } else {
                if (st.insn_cyc_carry == 0u) {
                    st.uart_tx_valid = 0u;
                    st.syscon_written = 0u;
                }
                if (st.uart_rx_valid == 0u && st.uart_rx_head != st.uart_rx_tail) {
                    st.uart_rx_byte = uart_io[st.uart_rx_head % RV32_UART_BUF_CAP] & 0xFFu;
                    st.uart_rx_head = st.uart_rx_head + 1u;
                    st.uart_rx_valid = 1u;
                }
                tg_sig[0u] = 2u | ((st.ext_meip & 1u) << 2u);
                tg_abort_cycle = 0u;
            }
        }
        if (workgroupUniformLoad(&tg_done) != 0u) { break; }

        for (var w: u32 = tid; w < latch_words; w = w + WG_SIZE) {
            tg_sig[3u + w] = rv32_decode_word_d(core_coords[w], RV32_CORE_SLOT_BASE + w);
        }
        if (tid == 0u) {
            inc_core_decode_ops(latch_words);
        }
        workgroupBarrier();

        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.ext0.x, cfg.dims1.x, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off0.x, cfg.ir_off0.y, cfg.ext0.x, cfg.dims1.x, tid);
        }

        if (tid == 0u) {
            if (a0_read_ref(cfg.bus0.x) != 0u) {
                let pc: u32 = a0_read_pc_tg();
                let ir_word: u32 = gpu_a13_read_word_d((pc - RV32_RAM_BASE_U) >> 2u);
                tg_sig[1u] = ir_word;
            }
        }
        workgroupBarrier();

        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.ext0.y, cfg.dims1.y, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off0.z, cfg.ir_off0.w, cfg.ext0.y, cfg.dims1.y, tid);
        }

        if (tid == 0u) {
            let addr: u32 = a0_read_bus_addr_tg();
            let sz_code: u32 = a0_read_ref(cfg.bus1.z) | (a0_read_ref(cfg.bus1.w) << 1u);
            let size: u32 = select(select(4u, 2u, sz_code == 1u), 1u, sz_code == 0u);
            tg_bus_addr = addr;
            tg_bus_size = size;

            var mem_val: u32 = 0u;
            if (a0_read_ref(cfg.bus0.y) != 0u) {
                mem_val = gpu_load_bytes_d(addr - RV32_RAM_BASE_U, size);
            } else if (a0_read_ref(cfg.bus0.z) != 0u) {
                if (addr == RV32_UART_BASE_U) {
                    if (st.uart_rx_valid != 0u) {
                        mem_val = st.uart_rx_byte;
                        st.uart_rx_valid = 0u;
                    }
                } else if (addr == RV32_UART_BASE_U + 5u) {
                    mem_val = 0x60u | select(0u, 1u, st.uart_rx_valid != 0u);
                }
            }
            tg_sig[2u] = mem_val;
        }
        workgroupBarrier();

        if (is_lut5) {
            a0_eval_lut5_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.ext0.z, cfg.dims1.z, tid);
        } else {
            a0_eval_lut3_phase_tg(cfg.ir_off1.x, cfg.ir_off1.y, cfg.ext0.z, cfg.dims1.z, tid);
        }

        if (tid == 0u) {
            if (a0_read_ref(cfg.bus0.w) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                let ok: bool = gpu_store_bytes_d(tg_bus_addr - RV32_RAM_BASE_U, tg_bus_size, wdata);
                if (!ok && st.status_code == RV32_STATUS_POOL_EXHAUSTED) {
                    tg_abort_cycle = 1u;
                }
            } else if (a0_read_ref(cfg.bus1.x) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                let ch: u32 = wdata & 0xFFu;
                st.uart_tx_valid = 1u;
                st.uart_tx_byte = ch;
                if (st.uart_tx_count < RV32_UART_BUF_CAP) {
                    uart_io[RV32_UART_BUF_CAP + st.uart_tx_count] = ch;
                    st.uart_tx_count = st.uart_tx_count + 1u;
                    if (ch != 0u) {
                        let nl_hist: u32 = ((st.uart_nl_hist << 1u) | st.uart_prev_nl) & 0xFu;
                        let t4: u32 = (st.uart_tail4 << 8u) | ch;
                        st.uart_nl_hist = nl_hist;
                        st.uart_prev_nl = select(0u, 1u, ch == 10u || ch == 13u);
                        st.uart_tail4 = t4;
                        if (st.prompt_detected == 0u &&
                            ((nl_hist >> 3u) & 1u) != 0u &&
                            (t4 == PROMPT_TILDE_HASH || t4 == PROMPT_SLASH_HASH)) {
                            st.prompt_detected = 1u;
                        }
                    }
                } else {
                    st.status_code = RV32_STATUS_UART_TX_FULL;
                }
            } else if (a0_read_ref(cfg.bus1.y) != 0u) {
                let wdata: u32 = a0_read_bus_wdata_tg();
                st.syscon_written = 1u;
                st.syscon_val = wdata;
            }
            tg_base_step = st.step_counter;
        }
        if (workgroupUniformLoad(&tg_abort_cycle) != 0u) { break; }

        a0_settle_and_encode_core_d(tid, tg_base_step);

        if (tid == 0u) {
            st.step_counter = tg_base_step + latch_words;
            inc_core_encode_ops(latch_words);
            inc_core_discarded_bits(total_latches);
            inc_total_cycles(1u);
            st.batch_cycles = st.batch_cycles + 1u;
            inc_core_structural_evals(cfg.mem1.y);
            inc_core_relax_evals(cfg.mem1.z);
            st.state_mutation_seq = st.state_mutation_seq + 1u;

            st.insn_cyc_carry = st.insn_cyc_carry + 1u;
            let retired: bool = (a0_read_ref(cfg.bus2.x) == 0u) || (st.insn_cyc_carry >= 64u);
            if (retired) {
                st.insn_cyc_carry = 0u;
                inc_total_instructions(1u);
                st.batch_instructions = st.batch_instructions + 1u;
                if (st.status_code == RV32_STATUS_OK) {
                    if (st.stop_on_syscon != 0u && st.syscon_written != 0u) {
                        st.status_code = RV32_STATUS_SYSCON_STOP;
                    } else if (st.stop_on_prompt != 0u && st.prompt_detected != 0u) {
                        st.status_code = RV32_STATUS_PROMPT_REACHED;
                    }
                }
            }
        }
        workgroupBarrier();
    }

    if (tid == 0u) {
        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.x0;
        st.last_core_coords_1 = s0.y0;
        st.last_core_coords_2 = s0.z0;
        st.last_core_coords_3 = s0.x1;
        st.last_core_coords_4 = s0.y1;
        st.last_core_coords_5 = s0.z1;
        st.last_core_coord_len = 6u;
    }
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_step_fused_a0_lut5(@builtin(local_invocation_id) lid: vec3<u32>) {
    run_a0_fused_step_d(lid.x, true);
}

@compute @workgroup_size(WG_SIZE)
fn rv32_wgsl_step_fused_a0_lut3(@builtin(local_invocation_id) lid: vec3<u32>) {
    run_a0_fused_step_d(lid.x, false);
}

// ============================================================================
// STRICTLY READ-ONLY GPU SNAPSHOT & RAM EXPORT KERNELS (PASS D)
// ============================================================================
var<private> priv_words: array<u32, 51>;

fn extract_bits_priv(bit_offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        if (((priv_words[li >> 5u] >> (li & 31u)) & 1u) != 0u) {
            v = v | (1u << i);
        }
    }
    return v;
}

@compute @workgroup_size(1)
fn rv32_wgsl_export_snapshot() {
    let latch_words: u32 = cfg.dims0.z;
    for (var w: u32 = 0u; w < latch_words; w = w + 1u) {
        let dec: u32 = rv32_decode_word_d(core_coords[w], RV32_CORE_SLOT_BASE + w);
        priv_words[w] = dec;
        transfer_buf[62u + w] = dec;
    }
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        transfer_buf[r] = extract_bits_priv(cfg.bus2.z + r * 32u, 32u);
    }
    transfer_buf[32u] = extract_bits_priv(cfg.bus2.y, 32u);
    transfer_buf[33u] = extract_bits_priv(cfg.bus2.w, 1u);
    transfer_buf[34u] = extract_bits_priv(cfg.arch0.x, 1u);
    transfer_buf[35u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch0.y, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch0.z, 1u) != 0u) |
        select(0u, 3u << 11u, extract_bits_priv(cfg.arch0.w, 1u) != 0u);
    transfer_buf[36u] =
        select(0u, 1u << 3u, extract_bits_priv(cfg.arch1.x, 1u) != 0u) |
        select(0u, 1u << 7u, extract_bits_priv(cfg.arch1.y, 1u) != 0u) |
        select(0u, 1u << 11u, extract_bits_priv(cfg.arch1.z, 1u) != 0u);
    transfer_buf[37u] =
        (extract_bits_priv(cfg.arch1.w, cfg.arch2.x) << 2u) |
        extract_bits_priv(cfg.arch2.y, 1u);
    transfer_buf[38u] = extract_bits_priv(cfg.arch2.z, cfg.arch2.w);
    transfer_buf[39u] =
        select(0u, 1u, extract_bits_priv(cfg.arch3.x, 1u) != 0u) |
        select(0u, 4u, extract_bits_priv(cfg.arch3.y, 1u) != 0u);
    transfer_buf[40u] = extract_bits_priv(cfg.arch3.z, 32u);
    transfer_buf[41u] = extract_bits_priv(cfg.arch3.w, cfg.arch4.x) << 2u;
    transfer_buf[42u] = extract_bits_priv(cfg.arch4.y, 32u);
    transfer_buf[43u] = extract_bits_priv(cfg.arch4.z, 32u);
    transfer_buf[44u] = extract_bits_priv(cfg.arch4.w, 32u);
    transfer_buf[45u] = extract_bits_priv(cfg.arch4.w + 32u, 32u);
    transfer_buf[46u] = extract_bits_priv(cfg.arch5.x, 32u);
    transfer_buf[47u] = extract_bits_priv(cfg.arch5.x + 32u, 32u);
    transfer_buf[48u] = extract_bits_priv(cfg.arch5.y, 32u);
    transfer_buf[49u] = extract_bits_priv(cfg.arch5.y + 32u, 32u);
    transfer_buf[50u] = extract_bits_priv(cfg.arch5.z, 32u);
    transfer_buf[51u] = extract_bits_priv(cfg.arch5.z + 32u, 32u);
    transfer_buf[52u] = extract_bits_priv(cfg.arch5.w, 1u);
    transfer_buf[53u] = extract_bits_priv(cfg.arch6.x, 1u);
    transfer_buf[54u] = extract_bits_priv(cfg.arch6.y, cfg.arch6.z) << 2u;
    transfer_buf[55u] = st.ext_meip;
    transfer_buf[56u] = st.uart_rx_valid;
    transfer_buf[57u] = st.uart_rx_byte;
    transfer_buf[58u] = st.uart_tx_valid;
    transfer_buf[59u] = st.uart_tx_byte;
    transfer_buf[60u] = st.syscon_val;
    transfer_buf[61u] = st.syscon_written;
}

@compute @workgroup_size(256)
fn rv32_wgsl_export_ram(@builtin(global_invocation_id) gid: vec3<u32>) {
    let widx: u32 = gid.x;
    if (widx >= cfg.mem0.y) { return; }
    let pidx: u32 = widx >> RV32_PAGE_SHIFT_U;
    let phys_page: u32 = page_meta[pidx];
    if (phys_page == RV32_UNALLOC_PAGE_U) {
        transfer_buf[widx] = 0u;
        return;
    }
    let pool_idx: u32 = (phys_page << RV32_PAGE_SHIFT_U) + (widx & RV32_PAGE_MASK_U);
    let pw: ParticleWordD = ram_pool[pool_idx];
    transfer_buf[widx] = select(rv32_decode_word_d(pw, widx), 0u, pw.step == 0u);
}
`,xp=`// M1 Composable Reversible Depth Swirl Kernel (WGSL)
// Reused verbatim from staged runtime/kernels/wgsl/m1_swirl.wgsl
// Implements one-sweep materialized float2 swirl channel + Theorem A0/A18(c) Gray-stride conjugacy.

const MASK_20: u32 = 0xFFFFFu;
const SWIRL_STRIDE_PHYS: u32 = 7u;

struct M1Config {
    n_inputs: u32,
    enc_mul: u32,  // (7 * stride^-1) mod 2^20
    dec_mul: u32,  // (stride * 7^-1) mod 2^20
    _pad: u32,
}

@group(0) @binding(0) var<uniform> m1_cfg: M1Config;
@group(0) @binding(1) var<storage, read_write> positions: array<vec2<f32>>;
@group(0) @binding(2) var<storage, read_write> next_q: array<u32>;
@group(0) @binding(3) var<storage, read> input_gray: array<u32>;
@group(0) @binding(4) var<storage, read_write> output_gray: array<u32>;

fn reference_phase(q: u32) -> u32 {
    return q * 2654435761u + 28633115u;
}

fn gray_word(t: u32) -> u32 {
    return t ^ (t >> 1u);
}

fn gray_rank(w_in: u32) -> u32 {
    var w: u32 = w_in;
    w = w ^ (w >> 1u);
    w = w ^ (w >> 2u);
    w = w ^ (w >> 4u);
    w = w ^ (w >> 8u);
    w = w ^ (w >> 16u);
    return w & MASK_20;
}

fn encode_gray_to_q(w: u32, enc_mul: u32) -> u32 {
    return (gray_rank(w) * enc_mul) & MASK_20;
}

fn decode_q_to_gray(q: u32, dec_mul: u32) -> u32 {
    return gray_word((dec_mul * q) & MASK_20);
}

@compute @workgroup_size(256)
fn write_position(@builtin(global_invocation_id) gid: vec3<u32>) {
    let q: u32 = gid.x;
    if (q >= m1_cfg.n_inputs) { return; }
    let phase: u32 = reference_phase(q) + (q << 12u);
    let quad: u32 = (phase + 0x20000000u) >> 30u;
    let residual: i32 = bitcast<i32>(phase - (quad << 30u));
    let r: f32 = f32(residual) * 1.4629180792671596e-9;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var sn: f32 = select(s0, c0, (quad & 1u) != 0u);
    var cs: f32 = select(c0, -s0, (quad & 1u) != 0u);
    if ((quad & 2u) != 0u) { sn = -sn; cs = -cs; }
    let radius: f32 = sqrt(0.11 + 0.77 * f32((q * 2891336453u) >> 9u) / 8388608.0);
    positions[q] = radius * vec2<f32>(sn, cs);
}

@compute @workgroup_size(256)
fn read_and_advance(@builtin(global_invocation_id) gid: vec3<u32>) {
    let q: u32 = gid.x;
    if (q >= m1_cfg.n_inputs) { return; }
    let p: vec2<f32> = positions[q];
    let x: f32 = p.y;
    let y: f32 = p.x;
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let invnorm: f32 = inverseSqrt(fma(x, x, y * y));
    let mn: f32 = min(ax, ay) * invnorm;
    let s: f32 = mn * mn;
    var t: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    t = fma(t, s, 5.347457200e+07);
    t = fma(t, s, 1.081940600e+07);
    t = fma(t, s, 3.187889800e+07);
    t = fma(t, s, 5.117748800e+07);
    t = fma(t, s, 1.139297760e+08);
    t = fma(t, s, 6.835652480e+08);
    var measured: u32 = bitcast<u32>(i32(round(t * mn)));
    if (ay > ax) { measured = 0x40000000u - measured; }
    if (x < 0.0) { measured = 0x80000000u - measured; }
    if (y < 0.0) { measured = 0u - measured; }
    let recovered: u32 = ((measured - reference_phase(q) + 2048u) >> 12u) & MASK_20;
    next_q[q] = (recovered + SWIRL_STRIDE_PHYS) & MASK_20;
}

@compute @workgroup_size(256)
fn apply_conjugate_stride(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    if (idx >= m1_cfg.n_inputs) { return; }
    let q: u32 = encode_gray_to_q(input_gray[idx], m1_cfg.enc_mul);
    output_gray[idx] = decode_q_to_gray(next_q[q], m1_cfg.dec_mul);
}
`,Sp=`// ============================================================================
// Aquarius Wave 022 — Resident WebGPU WGSL Composed-Capacity Kernels (ABI v2)
// (\`stacked_capacity_resident.wgsl\`)
//
// Strictly portable WebGPU 1.0 (zero shader extensions, @workgroup_size(256),
// 1 uniform + <= 7 storage buffers per stage).
//
// Exact ABI v2 match with supervisor-verified \`stacked_capacity_abi.h\` and
// \`stacked_capacity_resident.metal\`:
//   - 144-byte \`StackedDescUniform\` (9 x vec4, exact byte offsets including crt_steps_hi)
//   - 32-byte/element \`user_payload\` (N prefix words + N * 7 state words:
//     64-bit initial (z20, rho18, phi20, sec4) + 5 words = 144 independent phase bits)
//   - 20-byte/element \`StackedElementOutput\` (lossless full 20/18/20+4 + 16b fib
//     + 20b Gray + 32b Bennett mix + 12 independent A17 phase target bits)
//   - Default highline: \`stacked_aquarius_fused_highline_main\` (common-spine
//     composed recurrence + contracted 12-ch A17 root map; materializes & verifies
//     5D EFT disc-layer geometry ONLY when \`ST_FLAG_RETAIN_GEOMETRY\` is set)
//   - Literal reference: \`stacked_stage1_fib200_lut3_main\` -> \`stacked_stage234_aquarius_main\`
//     (16-op LUT-3 Fib200 + full 5D EFT encode/decode + M1 swirl + 7-stage bit-parallel
//     A17/A16 S3 compute-copy-uncompute restoring all 8 program wires)
//   - Matched native GPU counterparts: \`stacked_native_algebraic_main\` and
//     \`stacked_native_bitsliced_main\` on the exact same 20 B/element output contract.
// ============================================================================

const Z_MAX_NORM: f32 = 0.85;
const RHO_MIN_FRAC: f32 = 0.20;
const RHO_MAX_FRAC: f32 = 0.94;
const OM_BASE_U32: u32 = 6287551u;
const OM_SHEAR_F: f32 = 528000.75;
const TAU_OVER_2_32_F: f32 = 1.46291811997656396e-09;
const TAN15_F: f32 = 0.26794919243112270647;
const TAN75_F: f32 = 3.73205080756887729353;
const INV_TWO32_F: f32 = 2.3283064365386963e-10;
const MASK_20: u32 = 0xFFFFFu;
const PHASE_MASK_12: u32 = 0xFFFu;
const SWIRL_STRIDE_PHYS: u32 = 7u;

const ST_FLAG_RETAIN_GEOMETRY: u32 = 1u;
const ST_FLAG_MATERIALIZE_SWIRL: u32 = 2u;
const ST_FLAG_USE_VESSEL: u32 = 4u;
const ST_FLAG_AUDIT_A10_464: u32 = 8u;

// Exact 144-byte ABI v2 uniform layout (9 x vec4, 100% identical byte offsets to C++/Metal/CUDA)
struct StackedDescUniform {
    w0: vec4<u32>,       // [0..15]   n_elements, word_groups_32, odd_stride, fib_ticks
    w1: vec4<u32>,       // [16..31]  enc_mul, dec_mul, inv_enc_mul, inv_dec_mul
    w2: vec4<u32>,       // [32..47]  crt_L, crt_Kr, crt_Kphi, crt_steps (lo32)
    w3: vec4<u32>,       // [48..63]  eff_dz, eff_drho, eff_dphi, eff_dsec
    w4: vec4<u32>,       // [64..79]  payload_seed, step_u, flags, eligibility_ok
    lens: vec4<f32>,     // [80..95]  cos_phi_ac, eps_radial_mag, alpha_z_curv, eps_axial_shift
    fib_mat: vec4<u32>,  // [96..111] fib_m00, fib_m01, fib_m10, fib_m11
    raw_meta: vec4<u32>, // [112..127] raw_dz, raw_drho, raw_dphi, rv32_sentinel
    v2_ext: vec4<u32>,   // [128..143] crt_steps_hi, reserved0, reserved1, reserved2
}

// Exact 20-byte ABI v2 lossless per-element output contract
struct StackedElementOutput {
    gray_and_fib: u32,      // [0..19] g_out, [20..31] fib_ab[0..11]
    reversible_mix: u32,    // [0..31] s_comp
    disc_z_sec_fib: u32,    // [0..19] z20, [20..23] vessel4, [24..27] fib_ab[12..15]
    disc_rho_phi: u32,      // [0..17] rho18, [18..31] phi[0..13]
    disc_phi_hi_phase: u32, // [0..5]  phi[14..19], [6..17] A17 phase target12
}

struct DiscState {
    layer: u32,
    ring: u32,
    phi: u32,
    sec: u32,
}

struct DiscObs5D {
    x_obs: f32,
    y_obs: f32,
    z_obs: f32,
    xr: f32,
    yr: f32,
}

// Exactly 1 uniform + 7 storage buffers (<= 8 WebGPU 1.0 portable limit!)
@group(0) @binding(0) var<uniform> u_desc: StackedDescUniform;
@group(0) @binding(1) var<storage, read> user_payload: array<u32>; // 8 * N u32 words (32 B/element)
@group(0) @binding(2) var<storage, read_write> fib_ab_buf: array<u32>;
@group(0) @binding(3) var<storage, read> pb_and_vring: array<u32>; // [0..23] = 12 x vec2<f32> bitcast u32, [24..] = pb_u[N]
@group(0) @binding(4) var<storage, read> m1_next_q: array<u32>;
@group(0) @binding(5) var<storage, read_write> coords_obs6: array<f32>; // 6 floats/particle when RETAIN_GEOMETRY
@group(0) @binding(6) var<storage, read_write> out_buf: array<StackedElementOutput>;
@group(0) @binding(7) var<storage, read_write> audit: array<atomic<u32>, 8>;

fn st_rotl32(x: u32, r: u32) -> u32 { return (x << r) | (x >> (32u - r)); }
fn st_rotr32(x: u32, r: u32) -> u32 { return (x >> r) | (x << (32u - r)); }

fn reference_phase(q: u32) -> u32 { return q * 2654435761u + 28633115u; }
fn gray_word(t: u32) -> u32 { return (t ^ (t >> 1u)) & MASK_20; }
fn gray_rank(w_in: u32) -> u32 {
    var w: u32 = w_in & MASK_20;
    w = w ^ (w >> 1u);
    w = w ^ (w >> 2u);
    w = w ^ (w >> 4u);
    w = w ^ (w >> 8u);
    w = w ^ (w >> 16u);
    return w & MASK_20;
}

// ============================================================================
// ABI v2 32-bit Input State & 12-Channel A17/A16 Common-Spine S3 Helpers
// ============================================================================
fn st_input_disc(state_base: u32, fab: u32, L: u32, Kr: u32, Kphi: u32, use_vessel: bool) -> DiscState {
    let v0: u32 = user_payload[state_base];
    let v1: u32 = user_payload[state_base + 1u];
    let z_raw: u32   = v0 & 0xFFFFFu;
    let rho_raw: u32 = ((v0 >> 20u) | ((v1 & 0x3Fu) << 12u)) & 0x3FFFFu;
    let phi_raw: u32 = (v1 >> 6u) & 0xFFFFFu;
    let sec_raw: u32 = (v1 >> 26u) & 0xFu;
    return DiscState(
        (z_raw + fab) % L,
        (rho_raw + fab) % Kr,
        (phi_raw + fab) % Kphi,
        select(0u, sec_raw % 12u, use_vessel)
    );
}

fn st_phase_get(phase_base: u32, field: u32) -> u32 {
    let bit: u32 = 12u * field;
    let w: u32 = bit >> 5u;
    let off: u32 = bit & 31u;
    var x: u32 = user_payload[phase_base + w] >> off;
    if (off > 20u) {
        x = x | (user_payload[phase_base + w + 1u] << (32u - off));
    }
    return x & PHASE_MASK_12;
}

// Literal 7-stage bit-parallel 12-channel A17/A16 S3 compute-copy-uncompute
fn st_phase_ccu(phase_base: u32, gray: u32, z: u32, rho: u32) -> u32 {
    var p0: u32 = st_phase_get(phase_base, 0u);
    var p1: u32 = st_phase_get(phase_base, 1u);
    var p2: u32 = st_phase_get(phase_base, 2u);
    var p3: u32 = st_phase_get(phase_base, 3u);
    var p4: u32 = st_phase_get(phase_base, 4u);
    var p5: u32 = st_phase_get(phase_base, 5u);
    var p6: u32 = st_phase_get(phase_base, 6u);
    var p7: u32 = st_phase_get(phase_base, 7u);
    let orig0: u32 = p0; let orig1: u32 = p1; let orig2: u32 = p2; let orig3: u32 = p3;
    let orig4: u32 = p4; let orig5: u32 = p5; let orig6: u32 = p6; let orig7: u32 = p7;

    let b0: u32 = (st_phase_get(phase_base, 8u)  ^ (gray & PHASE_MASK_12)) & PHASE_MASK_12;
    let b1: u32 = (st_phase_get(phase_base, 9u)  ^ (z    & PHASE_MASK_12)) & PHASE_MASK_12;
    let b2: u32 = (st_phase_get(phase_base, 10u) ^ (rho  & PHASE_MASK_12)) & PHASE_MASK_12;

    // Forward L1 (control b0)
    var d: u32 = (p0 ^ p1) & b0; p0 ^= d; p1 ^= d;
    d = (p2 ^ p3) & b0; p2 ^= d; p3 ^= d;
    d = (p4 ^ p5) & b0; p4 ^= d; p5 ^= d;
    d = (p6 ^ p7) & b0; p6 ^= d; p7 ^= d;
    // Forward L2 (control b1)
    d = (p0 ^ p2) & b1; p0 ^= d; p2 ^= d;
    d = (p4 ^ p6) & b1; p4 ^= d; p6 ^= d;
    // Forward L3 (control b2)
    d = (p0 ^ p4) & b2; p0 ^= d; p4 ^= d;

    // Root XOR copy into retained target
    let target: u32 = (st_phase_get(phase_base, 11u) ^ p0) & PHASE_MASK_12;

    // Reverse L3, L2, L1 (exact uncompute restoring all 8 program wires)
    d = (p0 ^ p4) & b2; p0 ^= d; p4 ^= d;
    d = (p0 ^ p2) & b1; p0 ^= d; p2 ^= d;
    d = (p4 ^ p6) & b1; p4 ^= d; p6 ^= d;
    d = (p0 ^ p1) & b0; p0 ^= d; p1 ^= d;
    d = (p2 ^ p3) & b0; p2 ^= d; p3 ^= d;
    d = (p4 ^ p5) & b0; p4 ^= d; p5 ^= d;
    d = (p6 ^ p7) & b0; p6 ^= d; p7 ^= d;

    if (p0 != orig0 || p1 != orig1 || p2 != orig2 || p3 != orig3 ||
        p4 != orig4 || p5 != orig5 || p6 != orig6 || p7 != orig7) {
        atomicAdd(&audit[3], 1u);
    }
    return target;
}

// Contracted A17 root map (all 8 program wires untouched; exact algebraic equivalent of st_phase_ccu)
fn st_phase_native(phase_base: u32, gray: u32, z: u32, rho: u32) -> u32 {
    let b0: u32 = (st_phase_get(phase_base, 8u)  ^ (gray & PHASE_MASK_12)) & PHASE_MASK_12;
    let b1: u32 = (st_phase_get(phase_base, 9u)  ^ (z    & PHASE_MASK_12)) & PHASE_MASK_12;
    let b2: u32 = (st_phase_get(phase_base, 10u) ^ (rho  & PHASE_MASK_12)) & PHASE_MASK_12;
    let a: u32 = (st_phase_get(phase_base, 0u) & ~b0) | (st_phase_get(phase_base, 1u) & b0);
    let b: u32 = (st_phase_get(phase_base, 2u) & ~b0) | (st_phase_get(phase_base, 3u) & b0);
    let c: u32 = (st_phase_get(phase_base, 4u) & ~b0) | (st_phase_get(phase_base, 5u) & b0);
    let d: u32 = (st_phase_get(phase_base, 6u) & ~b0) | (st_phase_get(phase_base, 7u) & b0);
    let e: u32 = (a & ~b1) | (b & b1);
    let f: u32 = (c & ~b1) | (d & b1);
    return (st_phase_get(phase_base, 11u) ^ ((e & ~b2) | (f & b2))) & PHASE_MASK_12;
}

fn pack_output_v2(
    g_out: u32, fab: u32, s_comp: u32, z1: u32, sec1: u32, rho1: u32, phi1: u32, phase12: u32
) -> StackedElementOutput {
    return StackedElementOutput(
        (g_out & MASK_20) | ((fab & 0xFFFu) << 20u),
        s_comp,
        (z1 & MASK_20) | ((sec1 & 0xFu) << 20u) | (((fab >> 12u) & 0xFu) << 24u),
        (rho1 & 0x3FFFFu) | ((phi1 & 0x3FFFu) << 18u),
        ((phi1 >> 14u) & 0x3Fu) | ((phase12 & PHASE_MASK_12) << 6u)
    );
}

// ============================================================================
// Verbatim EFT 5D Disc-Layer & M1 Swirl Geometry Math
// ============================================================================
fn rsqrt_nr(x: f32) -> f32 {
    let y: f32 = inverseSqrt(x);
    return fma(y, fma(-0.5 * x, y * y, 0.5), y);
}

fn sincos_u32_exact(t_u: u32) -> vec2<f32> {
    let q: u32 = (t_u + 0x20000000u) >> 30u;
    let oct_i: i32 = bitcast<i32>(t_u - (q << 30u));
    let r: f32 = f32(oct_i) * TAU_OVER_2_32_F;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var sn: f32 = select(s0, c0, (q & 1u) != 0u);
    var cs: f32 = select(c0, -s0, (q & 1u) != 0u);
    if ((q & 2u) != 0u) {
        sn = -sn;
        cs = -cs;
    }
    return vec2<f32>(sn, cs);
}

fn atan2_u32_from_invnorm(y: f32, x: f32, inv_norm: f32) -> u32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mn: f32 = min(ax, ay) * inv_norm;
    let s: f32 = mn * mn;
    var r: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    r = fma(r, s, 5.347457200e+07);
    r = fma(r, s, 1.081940600e+07);
    r = fma(r, s, 3.187889800e+07);
    r = fma(r, s, 5.117748800e+07);
    r = fma(r, s, 1.139297760e+08);
    r = fma(r, s, 6.835652480e+08);
    var r_u: u32 = bitcast<u32>(i32(round(r * mn)));
    if (ay > ax) { r_u = 0x40000000u - r_u; }
    if (x < 0.0) { r_u = 0x80000000u - r_u; }
    if (y < 0.0) { r_u = 0u - r_u; }
    return r_u;
}

fn decode_vessel_sec(xr: f32, yr: f32) -> u32 {
    let ax: f32 = abs(xr);
    let ay: f32 = abs(yr);
    let q: i32 = select(0, 1, ay >= TAN15_F * ax) + select(0, 1, ay >= ax) + select(0, 1, ay >= TAN75_F * ax);
    if (xr >= 0.0) {
        if (yr >= 0.0) { return u32(q); }
        return u32(select(12 - q, 0, q == 0));
    }
    return u32(select(6 + q, 6 - q, yr >= 0.0));
}

fn eft_sphere_rmax(z: f32) -> vec2<f32> {
    let z2_hi: f32 = z * z;
    let z2_lo: f32 = fma(z, z, -z2_hi);
    let s_hi: f32 = 1.0 - z2_hi;
    let s_lo: f32 = ((1.0 - s_hi) - z2_hi) - z2_lo;
    let rinv: f32 = rsqrt_nr(s_hi);
    let hi: f32 = s_hi * rinv;
    let lo: f32 = 0.5 * rinv * (fma(-hi, hi, s_hi) + s_lo);
    return vec2<f32>(hi, lo);
}

fn phi_to_u32_offset(phi: u32, kphi: u32) -> u32 {
    let q_hi: u32 = (phi << 12u) / kphi;
    let r_hi: u32 = (phi << 12u) - q_hi * kphi;
    let num_mid: u32 = r_hi << 10u;
    let q_mid: u32 = num_mid / kphi;
    let r_mid: u32 = num_mid - q_mid * kphi;
    let num_lo: u32 = (r_mid << 10u) + (kphi >> 1u);
    let q_lo: u32 = num_lo / kphi;
    return (q_hi << 20u) + (q_mid << 10u) + q_lo;
}

fn u32_diff_to_phi(diff_u: u32, kphi: u32) -> u32 {
    let f_val: f32 = f32(diff_u) * INV_TWO32_F * f32(kphi);
    let idx: u32 = u32(i32(round(f_val)));
    return select(idx, 0u, idx >= kphi);
}

fn encode_disc_layer(st: DiscState, pb_u: u32, step_u: u32) -> DiscObs5D {
    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let dz_step: f32 = (2.0 * Z_MAX_NORM) / f32(L - 1u);
    let z_layer: f32 = fma(f32(st.layer), dz_step, -Z_MAX_NORM);
    let drho_step: f32 = (RHO_MAX_FRAC - RHO_MIN_FRAC) / f32(Kr - 1u);
    let rho_frac: f32 = fma(f32(st.ring), drho_step, RHO_MIN_FRAC);
    let rm: vec2<f32> = eft_sphere_rmax(z_layer);
    let rho_hi: f32 = rm.x * rho_frac;
    let rho_lo: f32 = fma(rm.x, rho_frac, -rho_hi) + (rm.y * rho_frac);

    let om_u: u32 = OM_BASE_U32 + bitcast<u32>(i32(round(z_layer * OM_SHEAR_F)));
    let phi_u: u32 = pb_u + step_u * om_u + phi_to_u32_offset(st.phi, Kphi);
    let sc: vec2<f32> = sincos_u32_exact(phi_u);

    let curv: f32 = fma(-u_desc.lens.z, z_layer * z_layer, 1.0);
    let mag: f32 = fma(u_desc.lens.y * u_desc.lens.x, curv, 1.0);
    let dz_lens: f32 = u_desc.lens.w * u_desc.lens.x;

    let m_hi: f32 = rho_hi * mag;
    let m_lo: f32 = fma(rho_hi, mag, -m_hi) + (rho_lo * mag);
    let x_obs: f32 = fma(m_hi, sc.x, m_lo * sc.x);
    let y_obs: f32 = fma(m_hi, sc.y, m_lo * sc.y);
    let z_obs: f32 = z_layer + dz_lens;

    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;
    var xr: f32 = 0.0;
    var yr: f32 = 0.0;
    if (use_vessel) {
        let vs: u32 = st.sec % 12u;
        xr = bitcast<f32>(pb_and_vring[vs * 2u]);
        yr = bitcast<f32>(pb_and_vring[vs * 2u + 1u]);
    }
    return DiscObs5D(x_obs, y_obs, z_obs, xr, yr);
}

fn decode_disc_layer(obs: DiscObs5D, pb_u: u32, step_u: u32) -> DiscState {
    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let dz_step: f32 = (2.0 * Z_MAX_NORM) / f32(L - 1u);
    let inv_dz_step: f32 = f32(L - 1u) / (2.0 * Z_MAX_NORM);
    let z_meas: f32 = obs.z_obs - u_desc.lens.w * u_desc.lens.x;
    var li: i32 = i32(round((z_meas + Z_MAX_NORM) * inv_dz_step));
    li = clamp(li, 0, i32(L) - 1);
    let layer_rec: u32 = u32(li);

    let z_rec: f32 = fma(f32(layer_rec), dz_step, -Z_MAX_NORM);
    let curv: f32 = fma(-u_desc.lens.z, z_rec * z_rec, 1.0);
    let mag: f32 = fma(u_desc.lens.y * u_desc.lens.x, curv, 1.0);
    let rm: vec2<f32> = eft_sphere_rmax(z_rec);

    let px_hi: f32 = obs.x_obs * obs.x_obs;
    let px_lo: f32 = fma(obs.x_obs, obs.x_obs, -px_hi);
    let py_hi: f32 = obs.y_obs * obs.y_obs;
    let py_lo: f32 = fma(obs.y_obs, obs.y_obs, -py_hi);
    let mx_p: f32 = max(px_hi, py_hi);
    let mn_p: f32 = min(px_hi, py_hi);
    let s_r2: f32 = mx_p + mn_p;
    let r2_lo: f32 = (mn_p - (s_r2 - mx_p)) + (px_lo + py_lo);
    let r2_tot: f32 = max(s_r2 + r2_lo, 1e-12);
    let inv_r: f32 = rsqrt_nr(r2_tot);
    let r0: f32 = r2_tot * inv_r;
    let r_obs: f32 = fma(0.5 * inv_r, fma(-r0, r0, s_r2) + r2_lo, r0);

    let denom: f32 = fma(rm.x, mag, rm.y * mag);
    let rho_meas: f32 = r_obs / denom;
    let inv_drho: f32 = f32(Kr - 1u) / (RHO_MAX_FRAC - RHO_MIN_FRAC);
    var ri: i32 = i32(round((rho_meas - RHO_MIN_FRAC) * inv_drho));
    ri = clamp(ri, 0, i32(Kr) - 1);
    let ring_rec: u32 = u32(ri);

    let phi_m_u: u32 = atan2_u32_from_invnorm(obs.x_obs, obs.y_obs, inv_r);
    let om_u: u32 = OM_BASE_U32 + bitcast<u32>(i32(round(z_rec * OM_SHEAR_F)));
    let phi_rec: u32 = u32_diff_to_phi(phi_m_u - (pb_u + step_u * om_u), Kphi);

    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;
    let sec_rec: u32 = select(0u, decode_vessel_sec(obs.xr, obs.yr), use_vessel);
    return DiscState(layer_rec, ring_rec, phi_rec, sec_rec);
}

fn m1_swirl_advance_fused(q: u32) -> u32 {
    let phase: u32 = reference_phase(q) + (q << 12u);
    let quad: u32 = (phase + 0x20000000u) >> 30u;
    let residual: i32 = bitcast<i32>(phase - (quad << 30u));
    let r: f32 = f32(residual) * 1.4629180792671596e-9;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var sn: f32 = select(s0, c0, (quad & 1u) != 0u);
    var cs: f32 = select(c0, -s0, (quad & 1u) != 0u);
    if ((quad & 2u) != 0u) { sn = -sn; cs = -cs; }
    let radius: f32 = sqrt(0.11 + 0.77 * f32((q * 2891336453u) >> 9u) / 8388608.0);
    let p: vec2<f32> = radius * vec2<f32>(sn, cs);

    let x: f32 = p.y;
    let y: f32 = p.x;
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let invnorm: f32 = inverseSqrt(fma(x, x, y * y));
    let mn: f32 = min(ax, ay) * invnorm;
    let s: f32 = mn * mn;
    var t: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    t = fma(t, s, 5.347457200e+07);
    t = fma(t, s, 1.081940600e+07);
    t = fma(t, s, 3.187889800e+07);
    t = fma(t, s, 5.117748800e+07);
    t = fma(t, s, 1.139297760e+08);
    t = fma(t, s, 6.835652480e+08);
    var measured: u32 = bitcast<u32>(i32(round(t * mn)));
    if (ay > ax) { measured = 0x40000000u - measured; }
    if (x < 0.0) { measured = 0x80000000u - measured; }
    if (y < 0.0) { measured = 0u - measured; }
    let recovered: u32 = ((measured - reference_phase(q) + 2048u) >> 12u) & MASK_20;
    return (recovered + SWIRL_STRIDE_PHYS) & MASK_20;
}

// ============================================================================
// DEFAULT HIGHLINE: Fused Common-Spine Projection (\`fused-common-spine\`)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 3 (pb_and_vring),
// 5 (coords_obs6), 6 (out_buf), 7 (audit).
// Geometry is materialized & verified ONLY when \`ST_FLAG_RETAIN_GEOMETRY\` is set.
// ============================================================================
@compute @workgroup_size(256)
fn stacked_aquarius_fused_highline_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let p: u32 = user_payload[idx] ^ u_desc.w4.x;
    let a: u32 = p & 0xFFu;
    let b: u32 = (p >> 8u) & 0xFFu;
    let fab: u32 = ((u_desc.fib_mat.x * a + u_desc.fib_mat.y * b) & 0xFFu) |
                   (((u_desc.fib_mat.z * a + u_desc.fib_mat.w * b) & 0xFFu) << 8u);

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let flags: u32 = u_desc.w4.z;
    let use_vessel: bool = (flags & ST_FLAG_USE_VESSEL) != 0u;
    let retain_geom: bool = (flags & ST_FLAG_RETAIN_GEOMETRY) != 0u;

    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fab, L, Kr, Kphi, use_vessel);
    let st1: DiscState = DiscState(
        (st0.layer + u_desc.w3.x) % L,
        (st0.ring  + u_desc.w3.y) % Kr,
        (st0.phi   + u_desc.w3.z) % Kphi,
        select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel)
    );

    if (retain_geom) {
        let pb_u: u32 = pb_and_vring[24u + idx];
        let obs: DiscObs5D = encode_disc_layer(st1, pb_u, u_desc.w4.y + 1u);
        let cbase: u32 = idx * 6u;
        coords_obs6[cbase + 0u] = obs.x_obs;
        coords_obs6[cbase + 1u] = obs.y_obs;
        coords_obs6[cbase + 2u] = obs.z_obs;
        coords_obs6[cbase + 3u] = 0.0;
        coords_obs6[cbase + 4u] = obs.xr;
        coords_obs6[cbase + 5u] = obs.yr;
        let rec: DiscState = decode_disc_layer(obs, pb_u, u_desc.w4.y + 1u);
        if (rec.layer != st1.layer || rec.ring != st1.ring || rec.phi != st1.phi || rec.sec != st1.sec) {
            atomicAdd(&audit[0], 1u);
        }
    }

    let stride_mod: u32 = u_desc.w0.z & MASK_20;
    let g_in: u32 = (st1.phi ^ (st1.ring << 5u) ^ (st1.layer << 10u) ^ fab) & MASK_20;
    let g_out: u32 = gray_word((gray_rank(g_in) + stride_mod) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_native(state_base + 2u, g_out, st1.layer, st1.ring);

    out_buf[idx] = pack_output_v2(g_out, fab, s_comp, st1.layer, st1.sec, st1.ring, st1.phi, phase12);

    if (gray_word((gray_rank(g_out) - stride_mod) & MASK_20) != g_in) {
        atomicAdd(&audit[1], 1u);
    }
    if ((st1.layer + L - u_desc.w3.x) % L != st0.layer ||
        (st1.ring  + Kr - u_desc.w3.y) % Kr != st0.ring ||
        (st1.phi   + Kphi - u_desc.w3.z) % Kphi != st0.phi ||
        (use_vessel && ((st1.sec + 12u - u_desc.w3.w) % 12u != st0.sec))) {
        atomicAdd(&audit[2], 1u);
    }
    if ((st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out) != s_init) {
        atomicAdd(&audit[3], 1u);
    }
}

// ============================================================================
// LITERAL STAGE 1: Recovered 16-op LUT-3 Bit-Sliced Fib200 Producer (32 lanes/thread)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 2 (fib_ab_buf).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_stage1_fib200_lut3_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let w: u32 = gid.x;
    if (w >= u_desc.w0.y || u_desc.w4.w == 0u) { return; }
    let seed: u32 = u_desc.w4.x;
    let base: u32 = w * 32u;

    var a0: u32 = 0u; var a1: u32 = 0u; var a2: u32 = 0u; var a3: u32 = 0u;
    var a4: u32 = 0u; var a5: u32 = 0u; var a6: u32 = 0u; var a7: u32 = 0u;
    var b0: u32 = 0u; var b1: u32 = 0u; var b2: u32 = 0u; var b3: u32 = 0u;
    var b4: u32 = 0u; var b5: u32 = 0u; var b6: u32 = 0u; var b7: u32 = 0u;

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let p: u32 = user_payload[base + lane] ^ seed;
        let av: u32 = p & 0xFFu;
        let bv: u32 = (p >> 8u) & 0xFFu;
        let bit: u32 = 1u << lane;
        if ((av & 0x01u) != 0u) { a0 |= bit; }
        if ((av & 0x02u) != 0u) { a1 |= bit; }
        if ((av & 0x04u) != 0u) { a2 |= bit; }
        if ((av & 0x08u) != 0u) { a3 |= bit; }
        if ((av & 0x10u) != 0u) { a4 |= bit; }
        if ((av & 0x20u) != 0u) { a5 |= bit; }
        if ((av & 0x40u) != 0u) { a6 |= bit; }
        if ((av & 0x80u) != 0u) { a7 |= bit; }
        if ((bv & 0x01u) != 0u) { b0 |= bit; }
        if ((bv & 0x02u) != 0u) { b1 |= bit; }
        if ((bv & 0x04u) != 0u) { b2 |= bit; }
        if ((bv & 0x08u) != 0u) { b3 |= bit; }
        if ((bv & 0x10u) != 0u) { b4 |= bit; }
        if ((bv & 0x20u) != 0u) { b5 |= bit; }
        if ((bv & 0x40u) != 0u) { b6 |= bit; }
        if ((bv & 0x80u) != 0u) { b7 |= bit; }
    }

    let ticks: u32 = u_desc.w0.w;
    for (var t: u32 = 0u; t < ticks; t = t + 1u) {
        let sum0: u32 = a0 ^ b0;
        let c0: u32   = a1 ^ b1;
        let sum1: u32 = (a0 & b0) ^ c0;
        let c1: u32   = a0 & b0;
        let c2: u32   = (a1 & b1) | (c1 & (a1 | b1));
        let sum2: u32 = a2 ^ b2 ^ c2;
        let c3: u32   = (a2 & b2) | (c2 & (a2 | b2));
        let sum3: u32 = a3 ^ b3 ^ c3;
        let c4: u32   = (a3 & b3) | (c3 & (a3 | b3));
        let sum4: u32 = a4 ^ b4 ^ c4;
        let c5: u32   = (a4 & b4) | (c4 & (a4 | b4));
        let sum5: u32 = a5 ^ b5 ^ c5;
        let c6: u32   = (a5 & b5) | (c5 & (a5 | b5));
        let sum6: u32 = a6 ^ b6 ^ c6;
        let c7: u32   = (a6 & b6) | (c6 & (a6 | b6));
        let sum7: u32 = a7 ^ b7 ^ c7;
        a0 = b0; b0 = sum0;
        a1 = b1; b1 = sum1;
        a2 = b2; b2 = sum2;
        a3 = b3; b3 = sum3;
        a4 = b4; b4 = sum4;
        a5 = b5; b5 = sum5;
        a6 = b6; b6 = sum6;
        a7 = b7; b7 = sum7;
    }

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let av: u32 = ((a0 >> lane) & 1u)        | (((a1 >> lane) & 1u) << 1u) |
                      (((a2 >> lane) & 1u) << 2u) | (((a3 >> lane) & 1u) << 3u) |
                      (((a4 >> lane) & 1u) << 4u) | (((a5 >> lane) & 1u) << 5u) |
                      (((a6 >> lane) & 1u) << 6u) | (((a7 >> lane) & 1u) << 7u);
        let bv: u32 = ((b0 >> lane) & 1u)        | (((b1 >> lane) & 1u) << 1u) |
                      (((b2 >> lane) & 1u) << 2u) | (((b3 >> lane) & 1u) << 3u) |
                      (((b4 >> lane) & 1u) << 4u) | (((b5 >> lane) & 1u) << 5u) |
                      (((b6 >> lane) & 1u) << 6u) | (((b7 >> lane) & 1u) << 7u);
        fib_ab_buf[base + lane] = av | (bv << 8u);
    }
}

// ============================================================================
// LITERAL STAGES 2 + 3 + 4 RESIDENT WEBGPU PIPELINE
// Bindings statically used: 0..7 (all 8 bindings: 1 uniform + 7 storage).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_stage234_aquarius_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let fib_ab: u32 = fib_ab_buf[idx];
    let flags: u32 = u_desc.w4.z;
    let use_vessel: bool = (flags & ST_FLAG_USE_VESSEL) != 0u;
    let retain_geom: bool = (flags & ST_FLAG_RETAIN_GEOMETRY) != 0u;
    let mat_swirl: bool = (flags & ST_FLAG_MATERIALIZE_SWIRL) != 0u;

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);

    let pb_u: u32 = pb_and_vring[24u + idx];
    let obs0: DiscObs5D = encode_disc_layer(st0, pb_u, u_desc.w4.y);
    let dec0: DiscState = decode_disc_layer(obs0, pb_u, u_desc.w4.y);

    var disc_err: u32 = 0u;
    if (dec0.layer != st0.layer || dec0.ring != st0.ring || dec0.phi != st0.phi || dec0.sec != st0.sec) {
        disc_err = disc_err + 1u;
    }

    let st1: DiscState = DiscState(
        (dec0.layer + u_desc.w3.x) % L,
        (dec0.ring  + u_desc.w3.y) % Kr,
        (dec0.phi   + u_desc.w3.z) % Kphi,
        select(0u, (dec0.sec + u_desc.w3.w) % 12u, use_vessel)
    );
    let obs1: DiscObs5D = encode_disc_layer(st1, pb_u, u_desc.w4.y + 1u);
    if (retain_geom) {
        let cbase: u32 = idx * 6u;
        coords_obs6[cbase + 0u] = obs1.x_obs;
        coords_obs6[cbase + 1u] = obs1.y_obs;
        coords_obs6[cbase + 2u] = obs1.z_obs;
        coords_obs6[cbase + 3u] = 0.0;
        coords_obs6[cbase + 4u] = obs1.xr;
        coords_obs6[cbase + 5u] = obs1.yr;
    }
    let dec1: DiscState = decode_disc_layer(obs1, pb_u, u_desc.w4.y + 1u);
    if (dec1.layer != st1.layer || dec1.ring != st1.ring || dec1.phi != st1.phi || dec1.sec != st1.sec) {
        disc_err = disc_err + 1u;
    }
    if (disc_err != 0u) {
        atomicAdd(&audit[0], disc_err);
    }

    let g_in: u32 = (dec1.phi ^ (dec1.ring << 5u) ^ (dec1.layer << 10u) ^ fib_ab) & MASK_20;
    let q: u32 = (gray_rank(g_in) * u_desc.w1.x) & MASK_20;
    var q_next: u32 = 0u;
    if (mat_swirl) { q_next = m1_next_q[q]; } else { q_next = m1_swirl_advance_fused(q); }
    let g_out: u32 = gray_word((u_desc.w1.y * q_next) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_ccu(state_base + 2u, g_out, dec1.layer, dec1.ring);

    out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, dec1.layer, dec1.sec, dec1.ring, dec1.phi, phase12);

    let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
    if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }

    let q_inv: u32 = (gray_rank(g_out) * u_desc.w1.z) & MASK_20;
    var q_inv_next: u32 = 0u;
    if (mat_swirl) { q_inv_next = m1_next_q[q_inv]; } else { q_inv_next = m1_swirl_advance_fused(q_inv); }
    let g_back: u32 = gray_word((u_desc.w1.w * q_inv_next) & MASK_20);
    if (g_back != g_in) { atomicAdd(&audit[1], 1u); }

    let z_back: u32   = (dec1.layer + (L - u_desc.w3.x)) % L;
    let rho_back: u32 = (dec1.ring  + (Kr - u_desc.w3.y)) % Kr;
    let phi_back: u32 = (dec1.phi   + (Kphi - u_desc.w3.z)) % Kphi;
    let sec_back: u32 = select(0u, (dec1.sec + (12u - u_desc.w3.w)) % 12u, use_vessel);
    if (z_back != st0.layer || rho_back != st0.ring || phi_back != st0.phi || sec_back != st0.sec) {
        atomicAdd(&audit[2], 1u);
    }
}

// ============================================================================
// STRONGEST NATIVE WEBGPU COUNTERPART A: Algebraic Composed Native (ABI v2)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 6 (out_buf), 7 (audit).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_native_algebraic_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let p: u32 = user_payload[idx] ^ u_desc.w4.x;
    let a_init: u32 = p & 0xFFu;
    let b_init: u32 = (p >> 8u) & 0xFFu;
    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;

    let a_fin: u32 = (u_desc.fib_mat.x * a_init + u_desc.fib_mat.y * b_init) & 0xFFu;
    let b_fin: u32 = (u_desc.fib_mat.z * a_init + u_desc.fib_mat.w * b_init) & 0xFFu;
    let fib_ab: u32 = a_fin | (b_fin << 8u);

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);

    let z1: u32   = (st0.layer + u_desc.w3.x) % L;
    let rho1: u32 = (st0.ring  + u_desc.w3.y) % Kr;
    let phi1: u32 = (st0.phi   + u_desc.w3.z) % Kphi;
    let sec1: u32 = select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel);

    let g_in: u32 = (phi1 ^ (rho1 << 5u) ^ (z1 << 10u) ^ fib_ab) & MASK_20;
    let g_out: u32 = gray_word((gray_rank(g_in) + (u_desc.w0.z & MASK_20)) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_native(state_base + 2u, g_out, z1, rho1);

    out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, z1, sec1, rho1, phi1, phase12);

    let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
    if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }
}

// ============================================================================
// STRONGEST NATIVE WEBGPU COUNTERPART B: Matched Bit-Sliced Native (ABI v2)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 6 (out_buf), 7 (audit).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_native_bitsliced_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let w: u32 = gid.x;
    if (w >= u_desc.w0.y || u_desc.w4.w == 0u) { return; }
    let N: u32 = u_desc.w0.x;
    let seed: u32 = u_desc.w4.x;
    let base: u32 = w * 32u;
    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;

    var a0: u32 = 0u; var a1: u32 = 0u; var a2: u32 = 0u; var a3: u32 = 0u;
    var a4: u32 = 0u; var a5: u32 = 0u; var a6: u32 = 0u; var a7: u32 = 0u;
    var b0: u32 = 0u; var b1: u32 = 0u; var b2: u32 = 0u; var b3: u32 = 0u;
    var b4: u32 = 0u; var b5: u32 = 0u; var b6: u32 = 0u; var b7: u32 = 0u;

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let p: u32 = user_payload[base + lane] ^ seed;
        let av: u32 = p & 0xFFu;
        let bv: u32 = (p >> 8u) & 0xFFu;
        let bit: u32 = 1u << lane;
        if ((av & 0x01u) != 0u) { a0 |= bit; }
        if ((av & 0x02u) != 0u) { a1 |= bit; }
        if ((av & 0x04u) != 0u) { a2 |= bit; }
        if ((av & 0x08u) != 0u) { a3 |= bit; }
        if ((av & 0x10u) != 0u) { a4 |= bit; }
        if ((av & 0x20u) != 0u) { a5 |= bit; }
        if ((av & 0x40u) != 0u) { a6 |= bit; }
        if ((av & 0x80u) != 0u) { a7 |= bit; }
        if ((bv & 0x01u) != 0u) { b0 |= bit; }
        if ((bv & 0x02u) != 0u) { b1 |= bit; }
        if ((bv & 0x04u) != 0u) { b2 |= bit; }
        if ((bv & 0x08u) != 0u) { b3 |= bit; }
        if ((bv & 0x10u) != 0u) { b4 |= bit; }
        if ((bv & 0x20u) != 0u) { b5 |= bit; }
        if ((bv & 0x40u) != 0u) { b6 |= bit; }
        if ((bv & 0x80u) != 0u) { b7 |= bit; }
    }

    let ticks: u32 = u_desc.w0.w;
    for (var t: u32 = 0u; t < ticks; t = t + 1u) {
        let s0: u32 = a0 ^ b0; let c1: u32 = a0 & b0;
        let x1: u32 = a1 ^ b1; let s1: u32 = x1 ^ c1; let c2: u32 = (a1 & b1) | (c1 & x1);
        let x2: u32 = a2 ^ b2; let s2: u32 = x2 ^ c2; let c3: u32 = (a2 & b2) | (c2 & x2);
        let x3: u32 = a3 ^ b3; let s3: u32 = x3 ^ c3; let c4: u32 = (a3 & b3) | (c3 & x3);
        let x4: u32 = a4 ^ b4; let s4: u32 = x4 ^ c4; let c5: u32 = (a4 & b4) | (c4 & x4);
        let x5: u32 = a5 ^ b5; let s5: u32 = x5 ^ c5; let c6: u32 = (a5 & b5) | (c5 & x5);
        let x6: u32 = a6 ^ b6; let s6: u32 = x6 ^ c6; let c7: u32 = (a6 & b6) | (c6 & x6);
        let s7: u32 = a7 ^ b7 ^ c7;
        a0 = b0; b0 = s0; a1 = b1; b1 = s1; a2 = b2; b2 = s2; a3 = b3; b3 = s3;
        a4 = b4; b4 = s4; a5 = b5; b5 = s5; a6 = b6; b6 = s6; a7 = b7; b7 = s7;
    }

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let stride_mod: u32 = u_desc.w0.z & MASK_20;
    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let idx: u32 = base + lane;
        let av: u32 = ((a0 >> lane) & 1u)        | (((a1 >> lane) & 1u) << 1u) |
                      (((a2 >> lane) & 1u) << 2u) | (((a3 >> lane) & 1u) << 3u) |
                      (((a4 >> lane) & 1u) << 4u) | (((a5 >> lane) & 1u) << 5u) |
                      (((a6 >> lane) & 1u) << 6u) | (((a7 >> lane) & 1u) << 7u);
        let bv: u32 = ((b0 >> lane) & 1u)        | (((b1 >> lane) & 1u) << 1u) |
                      (((b2 >> lane) & 1u) << 2u) | (((b3 >> lane) & 1u) << 3u) |
                      (((b4 >> lane) & 1u) << 4u) | (((b5 >> lane) & 1u) << 5u) |
                      (((b6 >> lane) & 1u) << 6u) | (((b7 >> lane) & 1u) << 7u);
        let fib_ab: u32 = av | (bv << 8u);
        let state_base: u32 = N + idx * 7u;
        let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);
        let z1: u32   = (st0.layer + u_desc.w3.x) % L;
        let rho1: u32 = (st0.ring  + u_desc.w3.y) % Kr;
        let phi1: u32 = (st0.phi   + u_desc.w3.z) % Kphi;
        let sec1: u32 = select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel);
        let g_in: u32 = (phi1 ^ (rho1 << 5u) ^ (z1 << 10u) ^ fib_ab) & MASK_20;
        let g_out: u32 = gray_word((gray_rank(g_in) + stride_mod) & MASK_20);
        let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
        let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
        let phase12: u32 = st_phase_native(state_base + 2u, g_out, z1, rho1);
        out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, z1, sec1, rho1, phi1, phase12);
        let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
        if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }
    }
}
`,Nl=Dl.split(`
`),Mp=Nl.slice(0,191).join(`
`),Pp=Nl.slice(202,544).join(`
`),Ap=`
// ============================================================================
// v5 Zero-Spill Hot-Loop + 32-Thread 128B Pass H RV32IMA GPU Kernel
// ============================================================================

const RV32_CLINT_BASE_U: u32 = 0x11000000u;
const RV32_SYSCON_ADDR_U: u32 = 0x11100000u;
const RV32_MISA_VAL_U: u32 = 0x40101101u;
const MSTATUS_MIE_BIT_U: u32 = 1u << 3u;
const MSTATUS_MPIE_BIT_U: u32 = 1u << 7u;
const MSTATUS_MPP_MASK_U: u32 = 3u << 11u;
const MIP_MSIP_BIT_U: u32 = 1u << 3u;
const MIP_MTIP_BIT_U: u32 = 1u << 7u;
const MIP_MEIP_BIT_U: u32 = 1u << 11u;
const MIE_WR_MASK_U: u32 = MIP_MSIP_BIT_U | MIP_MTIP_BIT_U | MIP_MEIP_BIT_U;

const FAST_WG_SIZE: u32 = 32u;
const IC_SLOTS: u32 = 32u;
const IC_MASK: u32 = 31u;
const DC_SLOTS: u32 = 64u;
const DC_MASK: u32 = 63u;
const LINE_WORDS: u32 = 32u; // 128 bytes = 32 Pass H particles = 1 per thread across all 32 lanes!

const REQ_DONE: u32 = 0u;
const REQ_FILL_IC: u32 = 1u;
const REQ_FILL_DC: u32 = 2u;

const COLD_OK: u32 = 0u;
const COLD_REFILL: u32 = 1u;
const COLD_STOP: u32 = 2u;

var<workgroup> tg_ic: array<u32, 1024>;      // 32 x 32 words (4 KiB)
var<workgroup> tg_dc: array<u32, 2048>;      // 64 x 32 words (8 KiB)
var<workgroup> tg_ic_tag: array<u32, 32>;
var<workgroup> tg_dc_tag: array<u32, 64>;
var<workgroup> tg_dc_phys: array<u32, 64>;
var<workgroup> tg_dc_dirty: array<u32, 64>;  // 32-bit per-word dirty bitmask
var<workgroup> tg_x: array<u32, 32>;         // RV32 x0..x31 in on-chip SRAM
var<workgroup> tg_latch: array<u32, 51>;

var<workgroup> tg_req_op: u32;
var<workgroup> tg_req_slot: u32;
var<workgroup> tg_req_line: u32;
var<workgroup> tg_req_alloc: u32;
var<workgroup> tg_req_in_dc: u32;
var<workgroup> tg_flush_mask: u32;
var<workgroup> tg_flush_slot: u32;
var<workgroup> tg_flush_line: u32;
var<workgroup> tg_flush_phys: u32;
var<workgroup> tg_step_base: u32;

// Thread-0 private architectural CSRs & mirrored state (touched ONLY outside inner hot loop!)
var<private> r_pc: u32;
var<private> r_priv: u32;
var<private> r_wfi: u32;
var<private> r_mstatus: u32;
var<private> r_mie: u32;
var<private> r_mtvec: u32;
var<private> r_mcounteren: u32;
var<private> r_mcountinhibit: u32;
var<private> r_mscratch: u32;
var<private> r_mepc: u32;
var<private> r_mcause: u32;
var<private> r_mtval: u32;
var<private> r_mcycle_lo: u32;
var<private> r_mcycle_hi: u32;
var<private> r_minstret_lo: u32;
var<private> r_minstret_hi: u32;
var<private> r_mtime_lo: u32;
var<private> r_mtime_hi: u32;
var<private> r_mtimecmp_lo: u32;
var<private> r_mtimecmp_hi: u32;
var<private> r_msip: u32;
var<private> r_lr_valid: u32;
var<private> r_lr_addr: u32;

var<private> l_batch_insns: u32;
var<private> l_batch_cycles: u32;
var<private> l_status_code: u32;
var<private> l_ext_meip: u32;
var<private> l_stop_syscon: u32;
var<private> l_stop_prompt: u32;
var<private> l_uart_rx_valid: u32;
var<private> l_uart_rx_byte: u32;
var<private> l_uart_rx_head: u32;
var<private> l_uart_rx_tail: u32;
var<private> l_uart_tx_count: u32;
var<private> l_uart_prev_nl: u32;
var<private> l_syscon_written: u32;
var<private> l_prompt_detected: u32;
var<private> l_ram_size_bytes: u32;
var<private> l_word_reads: u32;
var<private> l_word_writes: u32;

fn extract_bits_tg_latch(bit_offset: u32, width: u32) -> u32 {
    var v: u32 = 0u;
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        if (((tg_latch[li >> 5u] >> (li & 31u)) & 1u) != 0u) {
            v = v | (1u << i);
        }
    }
    return v;
}

fn write_bits_tg_latch(bit_offset: u32, width: u32, val: u32) {
    for (var i: u32 = 0u; i < width; i = i + 1u) {
        let li: u32 = bit_offset + i;
        let wi: u32 = li >> 5u;
        let bit: u32 = 1u << (li & 31u);
        if (((val >> i) & 1u) != 0u) {
            tg_latch[wi] = tg_latch[wi] | bit;
        } else {
            tg_latch[wi] = tg_latch[wi] & (~bit);
        }
    }
}

fn unpack_arch_from_tg_latch() {
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        tg_x[r] = extract_bits_tg_latch(cfg.bus2.z + r * 32u, 32u);
    }
    tg_x[0] = 0u;
    r_pc = extract_bits_tg_latch(cfg.bus2.y, 32u);
    r_priv = extract_bits_tg_latch(cfg.bus2.w, 1u);
    r_wfi = extract_bits_tg_latch(cfg.arch0.x, 1u);
    r_mstatus =
        select(0u, MSTATUS_MIE_BIT_U, extract_bits_tg_latch(cfg.arch0.y, 1u) != 0u) |
        select(0u, MSTATUS_MPIE_BIT_U, extract_bits_tg_latch(cfg.arch0.z, 1u) != 0u) |
        select(0u, MSTATUS_MPP_MASK_U, extract_bits_tg_latch(cfg.arch0.w, 1u) != 0u);
    r_mie =
        select(0u, MIP_MSIP_BIT_U, extract_bits_tg_latch(cfg.arch1.x, 1u) != 0u) |
        select(0u, MIP_MTIP_BIT_U, extract_bits_tg_latch(cfg.arch1.y, 1u) != 0u) |
        select(0u, MIP_MEIP_BIT_U, extract_bits_tg_latch(cfg.arch1.z, 1u) != 0u);
    r_mtvec =
        (extract_bits_tg_latch(cfg.arch1.w, cfg.arch2.x) << 2u) |
        extract_bits_tg_latch(cfg.arch2.y, 1u);
    r_mcounteren = extract_bits_tg_latch(cfg.arch2.z, cfg.arch2.w);
    r_mcountinhibit =
        select(0u, 1u, extract_bits_tg_latch(cfg.arch3.x, 1u) != 0u) |
        select(0u, 4u, extract_bits_tg_latch(cfg.arch3.y, 1u) != 0u);
    r_mscratch = extract_bits_tg_latch(cfg.arch3.z, 32u);
    r_mepc = extract_bits_tg_latch(cfg.arch3.w, cfg.arch4.x) << 2u;
    r_mcause = extract_bits_tg_latch(cfg.arch4.y, 32u);
    r_mtval = extract_bits_tg_latch(cfg.arch4.z, 32u);
    r_mcycle_lo = extract_bits_tg_latch(cfg.arch4.w, 32u);
    r_mcycle_hi = extract_bits_tg_latch(cfg.arch4.w + 32u, 32u);
    r_minstret_lo = extract_bits_tg_latch(cfg.arch5.x, 32u);
    r_minstret_hi = extract_bits_tg_latch(cfg.arch5.x + 32u, 32u);
    r_mtime_lo = extract_bits_tg_latch(cfg.arch5.y, 32u);
    r_mtime_hi = extract_bits_tg_latch(cfg.arch5.y + 32u, 32u);
    r_mtimecmp_lo = extract_bits_tg_latch(cfg.arch5.z, 32u);
    r_mtimecmp_hi = extract_bits_tg_latch(cfg.arch5.z + 32u, 32u);
    r_msip = extract_bits_tg_latch(cfg.arch5.w, 1u);
    r_lr_valid = extract_bits_tg_latch(cfg.arch6.x, 1u);
    r_lr_addr = extract_bits_tg_latch(cfg.arch6.y, cfg.arch6.z) << 2u;
}

fn pack_arch_to_tg_latch() {
    tg_x[0] = 0u;
    for (var r: u32 = 0u; r < 32u; r = r + 1u) {
        write_bits_tg_latch(cfg.bus2.z + r * 32u, 32u, tg_x[r]);
    }
    write_bits_tg_latch(cfg.bus2.y, 32u, r_pc);
    write_bits_tg_latch(cfg.bus2.w, 1u, r_priv & 1u);
    write_bits_tg_latch(cfg.arch0.x, 1u, r_wfi & 1u);
    write_bits_tg_latch(cfg.arch0.y, 1u, select(0u, 1u, (r_mstatus & MSTATUS_MIE_BIT_U) != 0u));
    write_bits_tg_latch(cfg.arch0.z, 1u, select(0u, 1u, (r_mstatus & MSTATUS_MPIE_BIT_U) != 0u));
    write_bits_tg_latch(cfg.arch0.w, 1u, select(0u, 1u, (r_mstatus & MSTATUS_MPP_MASK_U) == MSTATUS_MPP_MASK_U));
    write_bits_tg_latch(cfg.arch1.x, 1u, select(0u, 1u, (r_mie & MIP_MSIP_BIT_U) != 0u));
    write_bits_tg_latch(cfg.arch1.y, 1u, select(0u, 1u, (r_mie & MIP_MTIP_BIT_U) != 0u));
    write_bits_tg_latch(cfg.arch1.z, 1u, select(0u, 1u, (r_mie & MIP_MEIP_BIT_U) != 0u));
    write_bits_tg_latch(cfg.arch1.w, cfg.arch2.x, r_mtvec >> 2u);
    write_bits_tg_latch(cfg.arch2.y, 1u, r_mtvec & 1u);
    write_bits_tg_latch(cfg.arch2.z, cfg.arch2.w, r_mcounteren);
    write_bits_tg_latch(cfg.arch3.x, 1u, select(0u, 1u, (r_mcountinhibit & 1u) != 0u));
    write_bits_tg_latch(cfg.arch3.y, 1u, select(0u, 1u, (r_mcountinhibit & 4u) != 0u));
    write_bits_tg_latch(cfg.arch3.z, 32u, r_mscratch);
    write_bits_tg_latch(cfg.arch3.w, cfg.arch4.x, r_mepc >> 2u);
    write_bits_tg_latch(cfg.arch4.y, 32u, r_mcause);
    write_bits_tg_latch(cfg.arch4.z, 32u, r_mtval);
    write_bits_tg_latch(cfg.arch4.w, 32u, r_mcycle_lo);
    write_bits_tg_latch(cfg.arch4.w + 32u, 32u, r_mcycle_hi);
    write_bits_tg_latch(cfg.arch5.x, 32u, r_minstret_lo);
    write_bits_tg_latch(cfg.arch5.x + 32u, 32u, r_minstret_hi);
    write_bits_tg_latch(cfg.arch5.y, 32u, r_mtime_lo);
    write_bits_tg_latch(cfg.arch5.y + 32u, 32u, r_mtime_hi);
    write_bits_tg_latch(cfg.arch5.z, 32u, r_mtimecmp_lo);
    write_bits_tg_latch(cfg.arch5.z + 32u, 32u, r_mtimecmp_hi);
    write_bits_tg_latch(cfg.arch5.w, 1u, r_msip & 1u);
    write_bits_tg_latch(cfg.arch6.x, 1u, r_lr_valid & 1u);
    write_bits_tg_latch(cfg.arch6.y, cfg.arch6.z, r_lr_addr >> 2u);
}

fn u64_ge(a_lo: u32, a_hi: u32, b_lo: u32, b_hi: u32) -> bool {
    return (a_hi > b_hi) || (a_hi == b_hi && a_lo >= b_lo);
}

fn fold_dt(dt: u32) {
    if (dt == 0u) { return; }
    if ((r_mcountinhibit & 1u) == 0u) {
        let mc = add_u64_pair(r_mcycle_lo, r_mcycle_hi, dt);
        r_mcycle_lo = mc.x; r_mcycle_hi = mc.y;
    }
    if ((r_mcountinhibit & 4u) == 0u) {
        let mi = add_u64_pair(r_minstret_lo, r_minstret_hi, dt);
        r_minstret_lo = mi.x; r_minstret_hi = mi.y;
    }
    let mt = add_u64_pair(r_mtime_lo, r_mtime_hi, dt);
    r_mtime_lo = mt.x; r_mtime_hi = mt.y;
    l_batch_cycles = l_batch_cycles + dt;
    l_batch_insns = l_batch_insns + dt;
    l_word_reads = l_word_reads + dt;
}

fn raise_trap(pc: u32, cause: u32, tval: u32) {
    r_mepc = pc & (~3u);
    r_mcause = cause;
    r_mtval = tval;
    let mie_bit: u32 = select(0u, MSTATUS_MPIE_BIT_U, (r_mstatus & MSTATUS_MIE_BIT_U) != 0u);
    let mpp_bits: u32 = select(0u, MSTATUS_MPP_MASK_U, r_priv != 0u);
    r_mstatus = mie_bit | mpp_bits;
    r_priv = 1u;
    r_lr_valid = 0u;
    r_pc = r_mtvec & (~3u);
    if ((r_mcountinhibit & 1u) == 0u) {
        let mc = add_u64_pair(r_mcycle_lo, r_mcycle_hi, 1u);
        r_mcycle_lo = mc.x; r_mcycle_hi = mc.y;
    }
    let mt = add_u64_pair(r_mtime_lo, r_mtime_hi, 1u);
    r_mtime_lo = mt.x; r_mtime_hi = mt.y;
    l_batch_cycles = l_batch_cycles + 1u;
    l_batch_insns = l_batch_insns + 1u;
}

fn fast_arch_mip() -> u32 {
    var mip: u32 = 0u;
    if ((r_msip & 1u) != 0u) { mip = mip | MIP_MSIP_BIT_U; }
    if (u64_ge(r_mtime_lo, r_mtime_hi, r_mtimecmp_lo, r_mtimecmp_hi)) { mip = mip | MIP_MTIP_BIT_U; }
    if ((l_ext_meip & 1u) != 0u) { mip = mip | MIP_MEIP_BIT_U; }
    return mip;
}

fn fast_addr_is_ram(addr: u32, size: u32) -> bool {
    if (addr < RV32_RAM_BASE_U) { return false; }
    let ofs: u32 = addr - RV32_RAM_BASE_U;
    return (ofs <= l_ram_size_bytes) && (size <= (l_ram_size_bytes - ofs));
}

fn fast_addr_is_mmio(addr: u32) -> bool {
    if (addr >= RV32_UART_BASE_U && addr < RV32_UART_BASE_U + 8u) { return true; }
    if (addr == RV32_CLINT_BASE_U ||
        addr == RV32_CLINT_BASE_U + 0x4000u ||
        addr == RV32_CLINT_BASE_U + 0x4004u ||
        addr == RV32_CLINT_BASE_U + 0xBFF8u ||
        addr == RV32_CLINT_BASE_U + 0xBFFCu) { return true; }
    if (addr == RV32_SYSCON_ADDR_U) { return true; }
    return false;
}

fn fast_mmio_read(addr: u32) -> u32 {
    if (l_uart_rx_valid == 0u && l_uart_rx_head != l_uart_rx_tail) {
        l_uart_rx_byte = uart_io[l_uart_rx_head % RV32_UART_BUF_CAP] & 0xFFu;
        l_uart_rx_head = l_uart_rx_head + 1u;
        l_uart_rx_valid = 1u;
    }
    if (addr == RV32_UART_BASE_U) {
        if (l_uart_rx_valid != 0u) {
            let b: u32 = l_uart_rx_byte;
            l_uart_rx_valid = 0u;
            return b;
        }
        return 0u;
    }
    if (addr == RV32_UART_BASE_U + 5u) {
        return 0x60u | select(0u, 1u, l_uart_rx_valid != 0u);
    }
    if (addr == RV32_CLINT_BASE_U) { return r_msip & 1u; }
    if (addr == RV32_CLINT_BASE_U + 0x4000u) { return r_mtimecmp_lo; }
    if (addr == RV32_CLINT_BASE_U + 0x4004u) { return r_mtimecmp_hi; }
    if (addr == RV32_CLINT_BASE_U + 0xBFF8u) { return r_mtime_lo; }
    if (addr == RV32_CLINT_BASE_U + 0xBFFCu) { return r_mtime_hi; }
    return 0u;
}

fn mulhu32(a: u32, b: u32) -> u32 {
    let a0: u32 = a & 0xFFFFu;
    let a1: u32 = a >> 16u;
    let b0: u32 = b & 0xFFFFu;
    let b1: u32 = b >> 16u;
    let p00: u32 = a0 * b0;
    let p01: u32 = a0 * b1;
    let p10: u32 = a1 * b0;
    let p11: u32 = a1 * b1;
    let mid: u32 = (p00 >> 16u) + (p01 & 0xFFFFu) + (p10 & 0xFFFFu);
    return p11 + (p01 >> 16u) + (p10 >> 16u) + (mid >> 16u);
}

fn exec_muldiv(funct3: u32, rs1: u32, rs2: u32) -> u32 {
    switch (funct3) {
        case 0u: { return rs1 * rs2; }
        case 1u: {
            var hi: u32 = mulhu32(rs1, rs2);
            if ((rs1 & 0x80000000u) != 0u) { hi = hi - rs2; }
            if ((rs2 & 0x80000000u) != 0u) { hi = hi - rs1; }
            return hi;
        }
        case 2u: {
            var hi: u32 = mulhu32(rs1, rs2);
            if ((rs1 & 0x80000000u) != 0u) { hi = hi - rs2; }
            return hi;
        }
        case 3u: { return mulhu32(rs1, rs2); }
        case 4u: {
            let b: i32 = bitcast<i32>(rs2);
            if (b == 0) { return 0xFFFFFFFFu; }
            if (rs1 == 0x80000000u && rs2 == 0xFFFFFFFFu) { return 0x80000000u; }
            return bitcast<u32>(bitcast<i32>(rs1) / b);
        }
        case 5u: { return select(rs1 / max(rs2, 1u), 0xFFFFFFFFu, rs2 == 0u); }
        case 6u: {
            let b: i32 = bitcast<i32>(rs2);
            if (b == 0) { return rs1; }
            if (rs1 == 0x80000000u && rs2 == 0xFFFFFFFFu) { return 0u; }
            return bitcast<u32>(bitcast<i32>(rs1) % b);
        }
        default: { return select(rs1 % max(rs2, 1u), rs1, rs2 == 0u); }
    }
}

fn dc_write_word_masked(slot: u32, line_tag: u32, w: u32, val: u32, byte_mask: u32) {
    var bit_mask: u32 = 0u;
    if ((byte_mask & 1u) != 0u) { bit_mask = bit_mask | 0x000000FFu; }
    if ((byte_mask & 2u) != 0u) { bit_mask = bit_mask | 0x0000FF00u; }
    if ((byte_mask & 4u) != 0u) { bit_mask = bit_mask | 0x00FF0000u; }
    if ((byte_mask & 8u) != 0u) { bit_mask = bit_mask | 0xFF000000u; }
    if (bit_mask == 0u) { return; }

    let idx: u32 = (slot << 5u) | w;
    let next_w: u32 = (tg_dc[idx] & (~bit_mask)) | (val & bit_mask);
    tg_dc[idx] = next_w;
    tg_dc_dirty[slot] = tg_dc_dirty[slot] | (1u << w);

    let ic_slot: u32 = line_tag & IC_MASK;
    if (tg_ic_tag[ic_slot] == line_tag) {
        tg_ic[(ic_slot << 5u) | w] = next_w;
    }
}

fn ensure_dc_line(line_tag: u32, is_write: bool) -> u32 {
    let slot: u32 = line_tag & DC_MASK;
    if (tg_dc_tag[slot] == line_tag) {
        if (!is_write || tg_dc_phys[slot] != RV32_UNALLOC_PAGE_U) {
            return slot;
        }
        let page: u32 = line_tag >> 5u;
        let cur_phys: u32 = page_meta[page];
        if (cur_phys != RV32_UNALLOC_PAGE_U) {
            tg_dc_phys[slot] = cur_phys;
            return slot;
        }
        if (st.allocated_pages >= cfg.mem1.x) {
            l_status_code = RV32_STATUS_POOL_EXHAUSTED;
            st.fault_addr = RV32_RAM_BASE_U + (page << 12u);
            tg_req_op = REQ_DONE;
            return RV32_UNALLOC_PAGE_U;
        }
        tg_flush_mask = 0u;
        tg_req_op = REQ_FILL_DC;
        tg_req_slot = slot;
        tg_req_line = line_tag;
        tg_req_alloc = 1u;
        return RV32_UNALLOC_PAGE_U;
    }

    let page: u32 = line_tag >> 5u;
    let phys: u32 = page_meta[page];
    if (is_write && phys == RV32_UNALLOC_PAGE_U && st.allocated_pages >= cfg.mem1.x) {
        l_status_code = RV32_STATUS_POOL_EXHAUSTED;
        st.fault_addr = RV32_RAM_BASE_U + (page << 12u);
        tg_req_op = REQ_DONE;
        return RV32_UNALLOC_PAGE_U;
    }

    let dirty_m: u32 = tg_dc_dirty[slot];
    if (dirty_m != 0u && tg_dc_tag[slot] != RV32_UNALLOC_PAGE_U && tg_dc_phys[slot] != RV32_UNALLOC_PAGE_U) {
        tg_flush_mask = dirty_m;
        tg_flush_slot = slot;
        tg_flush_line = tg_dc_tag[slot];
        tg_flush_phys = tg_dc_phys[slot];
        tg_step_base = st.step_counter;
    } else {
        tg_flush_mask = 0u;
    }
    tg_req_op = REQ_FILL_DC;
    tg_req_slot = slot;
    tg_req_line = line_tag;
    tg_req_alloc = select(0u, 1u, is_write && phys == RV32_UNALLOC_PAGE_U);
    return RV32_UNALLOC_PAGE_U;
}

fn retire_one_cold(next_pc: u32, cycs: u32, suppress_mcycle: bool, suppress_minstret: bool, suppress_mtime: bool, pre_inh: u32) {
    r_pc = next_pc;
    if (!suppress_minstret && (pre_inh & 4u) == 0u) {
        let mi = add_u64_pair(r_minstret_lo, r_minstret_hi, 1u);
        r_minstret_lo = mi.x; r_minstret_hi = mi.y;
    }
    if (!suppress_mcycle && (pre_inh & 1u) == 0u) {
        let mc = add_u64_pair(r_mcycle_lo, r_mcycle_hi, cycs);
        r_mcycle_lo = mc.x; r_mcycle_hi = mc.y;
    }
    if (!suppress_mtime) {
        let mt = add_u64_pair(r_mtime_lo, r_mtime_hi, cycs);
        r_mtime_lo = mt.x; r_mtime_hi = mt.y;
    }
    l_batch_cycles = l_batch_cycles + cycs;
    l_batch_insns = l_batch_insns + 1u;
    l_word_reads = l_word_reads + 1u;
}

fn exec_cold_instruction(pc: u32, ir: u32) -> u32 {
    let op: u32 = ir & 0x7Fu;
    let rd: u32 = (ir >> 7u) & 0x1Fu;
    let f3: u32 = (ir >> 12u) & 7u;
    let rs1_id: u32 = (ir >> 15u) & 0x1Fu;
    let rs2_id: u32 = (ir >> 20u) & 0x1Fu;
    let rs1: u32 = tg_x[rs1_id];
    let rs2: u32 = tg_x[rs2_id];
    let pre_inh: u32 = r_mcountinhibit;

    if (op == 0x03u) { // Slow LOAD (miss, unaligned, MMIO, or fault)
        var size: u32 = 0u;
        var is_signed: bool = false;
        switch (f3) {
            case 0u: { size = 1u; is_signed = true; }
            case 1u: { size = 2u; is_signed = true; }
            case 2u: { size = 4u; is_signed = false; }
            case 4u: { size = 1u; is_signed = false; }
            case 5u: { size = 2u; is_signed = false; }
            default: { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        }
        let addr: u32 = rs1 + bitcast<u32>(bitcast<i32>(ir) >> 20u);
        if (fast_addr_is_mmio(addr)) {
            if (size != 4u && (addr < RV32_UART_BASE_U || addr >= RV32_UART_BASE_U + 8u)) {
                l_word_reads = l_word_reads + 1u; raise_trap(pc, 4u, addr); return COLD_OK;
            }
            var val: u32 = fast_mmio_read(addr);
            if (size == 1u) {
                val = val & 0xFFu;
                if (is_signed && (val & 0x80u) != 0u) { val = val | 0xFFFFFF00u; }
            } else if (size == 2u) {
                val = val & 0xFFFFu;
                if (is_signed && (val & 0x8000u) != 0u) { val = val | 0xFFFF0000u; }
            }
            if (rd != 0u) { tg_x[rd] = val; }
            retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
            return COLD_OK;
        }
        if (!fast_addr_is_ram(addr, size)) {
            l_word_reads = l_word_reads + 1u; raise_trap(pc, 5u, addr); return COLD_OK;
        }
        let ofs: u32 = addr - RV32_RAM_BASE_U;
        let bo: u32 = ofs & 3u;
        let l0: u32 = ofs >> 7u;
        let spans: bool = (bo + size) > 4u;
        let l1: u32 = (ofs + 4u) >> 7u;
        let s0: u32 = ensure_dc_line(l0, false);
        if (s0 == RV32_UNALLOC_PAGE_U) { return COLD_REFILL; }
        var s1: u32 = s0;
        if (spans && l1 != l0) {
            s1 = ensure_dc_line(l1, false);
            if (s1 == RV32_UNALLOC_PAGE_U) { return COLD_REFILL; }
        }
        let w0: u32 = tg_dc[(s0 << 5u) | ((ofs >> 2u) & 31u)];
        l_word_reads = l_word_reads + 1u;
        var raw: u32 = w0 >> (bo * 8u);
        if (spans) {
            let w1: u32 = tg_dc[(s1 << 5u) | (((ofs + 4u) >> 2u) & 31u)];
            l_word_reads = l_word_reads + 1u;
            raw = raw | (w1 << ((4u - bo) * 8u));
        }
        if (size == 1u) {
            raw = raw & 0xFFu;
            if (is_signed && (raw & 0x80u) != 0u) { raw = raw | 0xFFFFFF00u; }
        } else if (size == 2u) {
            raw = raw & 0xFFFFu;
            if (is_signed && (raw & 0x8000u) != 0u) { raw = raw | 0xFFFF0000u; }
        }
        if (rd != 0u) { tg_x[rd] = raw; }
        retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
        return COLD_OK;
    }

    if (op == 0x23u) { // Slow STORE (miss, unaligned, MMIO, or fault)
        var size: u32 = 0u;
        if (f3 == 0u) { size = 1u; }
        else if (f3 == 1u) { size = 2u; }
        else if (f3 == 2u) { size = 4u; }
        else { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        var imm: u32 = rd | (((ir >> 25u) & 0x7Fu) << 5u);
        if ((imm & 0x800u) != 0u) { imm = imm | 0xFFFFF000u; }
        let addr: u32 = rs1 + imm;
        if (fast_addr_is_mmio(addr)) {
            if (size != 4u && (addr < RV32_UART_BASE_U || addr >= RV32_UART_BASE_U + 8u)) {
                l_word_reads = l_word_reads + 1u; raise_trap(pc, 6u, addr); return COLD_OK;
            }
            var suppress_mtime: bool = false;
            if (addr == RV32_UART_BASE_U) {
                let b: u32 = rs2 & 0xFFu;
                if (l_uart_tx_count < RV32_UART_BUF_CAP) {
                    uart_io[RV32_UART_BUF_CAP + l_uart_tx_count] = b;
                    l_uart_tx_count = l_uart_tx_count + 1u;
                } else {
                    l_status_code = RV32_STATUS_UART_TX_FULL;
                }
                if (l_uart_prev_nl != 0u && (b == 0x23u || b == 0x24u)) { l_prompt_detected = 1u; }
                if (b == 0x0Au || b == 0x0Du) { l_uart_prev_nl = 1u; }
                else if (b != 0x20u && b != 0x2Fu && b != 0x7Eu) { l_uart_prev_nl = 0u; }
            } else if (addr == RV32_CLINT_BASE_U) { r_msip = rs2 & 1u; }
            else if (addr == RV32_CLINT_BASE_U + 0x4000u) { r_mtimecmp_lo = rs2; }
            else if (addr == RV32_CLINT_BASE_U + 0x4004u) { r_mtimecmp_hi = rs2; }
            else if (addr == RV32_CLINT_BASE_U + 0xBFF8u) { r_mtime_lo = rs2; suppress_mtime = true; }
            else if (addr == RV32_CLINT_BASE_U + 0xBFFCu) { r_mtime_hi = rs2; suppress_mtime = true; }
            else if (addr == RV32_SYSCON_ADDR_U) { l_syscon_written = 1u; st.syscon_val = rs2; }
            retire_one_cold(pc + 4u, 1u, false, false, suppress_mtime, pre_inh);
            if (l_status_code == RV32_STATUS_OK) {
                if (l_stop_syscon != 0u && l_syscon_written != 0u) { l_status_code = RV32_STATUS_SYSCON_STOP; return COLD_STOP; }
                if (l_stop_prompt != 0u && l_prompt_detected != 0u) { l_status_code = RV32_STATUS_PROMPT_REACHED; return COLD_STOP; }
            }
            return select(COLD_OK, COLD_STOP, l_status_code != RV32_STATUS_OK);
        }
        if (!fast_addr_is_ram(addr, size)) {
            l_word_reads = l_word_reads + 1u; raise_trap(pc, 7u, addr); return COLD_OK;
        }
        let ofs: u32 = addr - RV32_RAM_BASE_U;
        let bo: u32 = ofs & 3u;
        let l0: u32 = ofs >> 7u;
        let spans: bool = (bo + size) > 4u;
        let l1: u32 = (ofs + 4u) >> 7u;
        let s0: u32 = ensure_dc_line(l0, true);
        if (s0 == RV32_UNALLOC_PAGE_U) { return COLD_REFILL; }
        var s1: u32 = s0;
        if (spans && l1 != l0) {
            s1 = ensure_dc_line(l1, true);
            if (s1 == RV32_UNALLOC_PAGE_U) { return COLD_REFILL; }
        }
        let base_mask: u32 = select(select(1u, 3u, size == 2u), 15u, size == 4u);
        let m0: u32 = (base_mask << bo) & 15u;
        dc_write_word_masked(s0, l0, (ofs >> 2u) & 31u, rs2 << (bo * 8u), m0);
        l_word_writes = l_word_writes + 1u;
        if (spans) {
            let m1: u32 = (base_mask >> (4u - bo)) & 15u;
            dc_write_word_masked(s1, l1, ((ofs + 4u) >> 2u) & 31u, rs2 >> ((4u - bo) * 8u), m1);
            l_word_writes = l_word_writes + 1u;
        }
        retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
        return COLD_OK;
    }

    if (op == 0x33u && (ir >> 25u) == 0x01u) { // RV32M (exact 34-cycle RTL parity)
        if (rd != 0u) { tg_x[rd] = exec_muldiv(f3, rs1, rs2); }
        retire_one_cold(pc + 4u, 34u, false, false, false, pre_inh);
        return COLD_OK;
    }

    if (op == 0x2Fu) { // RV32A
        let funct5: u32 = (ir >> 27u) & 0x1Fu;
        let valid_amo: bool = (f3 == 2u) && (
            (funct5 == 0x02u && rs2_id == 0u) ||
            funct5 == 0x03u || funct5 == 0x01u || funct5 == 0x00u ||
            funct5 == 0x04u || funct5 == 0x0Cu || funct5 == 0x08u ||
            funct5 == 0x10u || funct5 == 0x14u || funct5 == 0x18u || funct5 == 0x1Cu);
        if (!valid_amo) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        if ((rs1 & 3u) != 0u) { l_word_reads = l_word_reads + 1u; raise_trap(pc, select(6u, 4u, funct5 == 0x02u), rs1); return COLD_OK; }
        if (!fast_addr_is_ram(rs1, 4u)) { l_word_reads = l_word_reads + 1u; raise_trap(pc, select(7u, 5u, funct5 == 0x02u), rs1); return COLD_OK; }
        let ofs: u32 = rs1 - RV32_RAM_BASE_U;
        let l0: u32 = ofs >> 7u;
        let s0: u32 = ensure_dc_line(l0, funct5 != 0x02u);
        if (s0 == RV32_UNALLOC_PAGE_U) { return COLD_REFILL; }
        let w: u32 = (ofs >> 2u) & 31u;
        let oldv: u32 = tg_dc[(s0 << 5u) | w];
        l_word_reads = l_word_reads + 1u;
        var wb_val: u32 = oldv;
        if (funct5 == 0x02u) {
            r_lr_valid = 1u; r_lr_addr = rs1 & (~3u);
        } else if (funct5 == 0x03u) {
            let ok: bool = (r_lr_valid != 0u) && (r_lr_addr == (rs1 & (~3u)));
            r_lr_valid = 0u;
            if (ok) { dc_write_word_masked(s0, l0, w, rs2, 0xFu); l_word_writes = l_word_writes + 1u; wb_val = 0u; }
            else { wb_val = 1u; }
        } else {
            var newv: u32 = rs2;
            if (funct5 == 0x00u) { newv = oldv + rs2; }
            else if (funct5 == 0x04u) { newv = oldv ^ rs2; }
            else if (funct5 == 0x0Cu) { newv = oldv & rs2; }
            else if (funct5 == 0x08u) { newv = oldv | rs2; }
            else if (funct5 == 0x10u) { newv = select(rs2, oldv, bitcast<i32>(oldv) < bitcast<i32>(rs2)); }
            else if (funct5 == 0x14u) { newv = select(rs2, oldv, bitcast<i32>(oldv) > bitcast<i32>(rs2)); }
            else if (funct5 == 0x18u) { newv = select(rs2, oldv, oldv < rs2); }
            else if (funct5 == 0x1Cu) { newv = select(rs2, oldv, oldv > rs2); }
            dc_write_word_masked(s0, l0, w, newv, 0xFu);
            l_word_writes = l_word_writes + 1u;
        }
        if (rd != 0u) { tg_x[rd] = wb_val; }
        retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
        return COLD_OK;
    }

    if (op == 0x0Fu) { // FENCE / FENCE.I
        if (f3 == 1u) {
            for (var ic_i: u32 = 0u; ic_i < IC_SLOTS; ic_i = ic_i + 1u) {
                tg_ic_tag[ic_i] = RV32_UNALLOC_PAGE_U;
            }
            retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
            return COLD_OK;
        }
        if (f3 == 0u) {
            retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
            return COLD_OK;
        }
        l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK;
    }

    if (op == 0x73u) { // SYSTEM / Zicsr
        let csr: u32 = (ir >> 20u) & 0xFFFu;
        if (f3 == 0u) {
            if (ir == 0x00000073u) { l_word_reads = l_word_reads + 1u; raise_trap(pc, select(8u, 11u, r_priv != 0u), 0u); return COLD_OK; }
            if (ir == 0x00100073u) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 3u, pc); return COLD_OK; }
            if (ir == 0x30200073u) {
                if (r_priv == 0u) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
                let mpie: u32 = select(0u, MSTATUS_MIE_BIT_U, (r_mstatus & MSTATUS_MPIE_BIT_U) != 0u);
                let next_priv: u32 = select(0u, 1u, (r_mstatus & MSTATUS_MPP_MASK_U) == MSTATUS_MPP_MASK_U);
                r_mstatus = mpie | MSTATUS_MPIE_BIT_U;
                r_priv = next_priv;
                r_lr_valid = 0u;
                retire_one_cold(r_mepc & (~3u), 1u, false, false, false, pre_inh);
                return COLD_OK;
            }
            if (ir == 0x10500073u) {
                if ((fast_arch_mip() & r_mie) == 0u) { r_wfi = 1u; }
                retire_one_cold(pc + 4u, 1u, false, false, false, pre_inh);
                return COLD_OK;
            }
            l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK;
        }
        if (f3 == 4u) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        let is_write: bool = (f3 == 1u || f3 == 5u) || (rs1_id != 0u);
        let is_ro: bool = (((csr >> 10u) & 3u) == 3u);
        let min_priv: u32 = (csr >> 8u) & 3u;
        let priv_ok: bool = (r_priv != 0u) || (min_priv == 0u);
        if (!priv_ok || (is_write && is_ro)) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        var exists: bool = true;
        var oldv: u32 = 0u;
        switch (csr) {
            case 0x300u: { oldv = r_mstatus; }
            case 0x301u: { oldv = RV32_MISA_VAL_U; }
            case 0x304u: { oldv = r_mie; }
            case 0x305u: { oldv = r_mtvec; }
            case 0x306u: { oldv = r_mcounteren; }
            case 0x320u: { oldv = r_mcountinhibit; }
            case 0x340u: { oldv = r_mscratch; }
            case 0x341u: { oldv = r_mepc; }
            case 0x342u: { oldv = r_mcause; }
            case 0x343u: { oldv = r_mtval; }
            case 0x344u: { oldv = fast_arch_mip(); }
            case 0x3A0u, 0xF11u, 0xF12u, 0xF13u, 0xF14u: { oldv = 0u; }
            case 0x3B0u, 0x7A0u: { oldv = 0xFFFFFFFFu; }
            case 0xB00u: { oldv = r_mcycle_lo; }
            case 0xB80u: { oldv = r_mcycle_hi; }
            case 0xB02u: { oldv = r_minstret_lo; }
            case 0xB82u: { oldv = r_minstret_hi; }
            case 0xC00u: { if (r_priv == 0u && (r_mcounteren & 1u) == 0u) { exists = false; } else { oldv = r_mcycle_lo; } }
            case 0xC80u: { if (r_priv == 0u && (r_mcounteren & 1u) == 0u) { exists = false; } else { oldv = r_mcycle_hi; } }
            case 0xC01u: { if (r_priv == 0u && (r_mcounteren & 2u) == 0u) { exists = false; } else { oldv = r_mtime_lo; } }
            case 0xC81u: { if (r_priv == 0u && (r_mcounteren & 2u) == 0u) { exists = false; } else { oldv = r_mtime_hi; } }
            case 0xC02u: { if (r_priv == 0u && (r_mcounteren & 4u) == 0u) { exists = false; } else { oldv = r_minstret_lo; } }
            case 0xC82u: { if (r_priv == 0u && (r_mcounteren & 4u) == 0u) { exists = false; } else { oldv = r_minstret_hi; } }
            default: { exists = false; }
        }
        if (!exists) { l_word_reads = l_word_reads + 1u; raise_trap(pc, 2u, ir); return COLD_OK; }
        let src: u32 = select(rs1, rs1_id, (f3 & 4u) != 0u);
        var newv: u32 = oldv;
        let op2: u32 = f3 & 3u;
        if (op2 == 1u) { newv = src; }
        else if (op2 == 2u) { newv = oldv | src; }
        else if (op2 == 3u) { newv = oldv & (~src); }
        var suppress_mcycle: bool = false;
        var suppress_minstret: bool = false;
        if (is_write) {
            switch (csr) {
                case 0x300u: {
                    let mpp_m: u32 = select(0u, MSTATUS_MPP_MASK_U, (newv & MSTATUS_MPP_MASK_U) == MSTATUS_MPP_MASK_U);
                    r_mstatus = (newv & (MSTATUS_MIE_BIT_U | MSTATUS_MPIE_BIT_U)) | mpp_m;
                }
                case 0x304u: { r_mie = newv & MIE_WR_MASK_U; }
                case 0x305u: { r_mtvec = newv & (~2u); }
                case 0x306u: { r_mcounteren = newv & 7u; }
                case 0x320u: { r_mcountinhibit = newv & 5u; }
                case 0x340u: { r_mscratch = newv; }
                case 0x341u: { r_mepc = newv & (~3u); }
                case 0x342u: { r_mcause = newv; }
                case 0x343u: { r_mtval = newv; }
                case 0xB00u: { r_mcycle_lo = newv; suppress_mcycle = true; }
                case 0xB80u: { r_mcycle_hi = newv; suppress_mcycle = true; }
                case 0xB02u: { r_minstret_lo = newv; suppress_minstret = true; }
                case 0xB82u: { r_minstret_hi = newv; suppress_minstret = true; }
                default: {}
            }
        }
        if (rd != 0u) { tg_x[rd] = oldv; }
        retire_one_cold(pc + 4u, 1u, suppress_mcycle, suppress_minstret, false, pre_inh);
        return COLD_OK;
    }

    // Misaligned JAL / JALR / BRANCH targets or illegal opcodes
    if (op == 0x6Fu) {
        var imm: u32 = ((ir & 0x80000000u) >> 11u) | ((ir & 0x7FE00000u) >> 20u) | ((ir & 0x00100000u) >> 9u) | (ir & 0x000FF000u);
        if ((imm & 0x00100000u) != 0u) { imm = imm | 0xFFE00000u; }
        l_word_reads = l_word_reads + 1u; raise_trap(pc, 0u, pc + imm); return COLD_OK;
    }
    if (op == 0x67u && f3 == 0u) {
        let jmp_target: u32 = (rs1 + bitcast<u32>(bitcast<i32>(ir) >> 20u)) & (~1u);
        if ((jmp_target & 3u) != 0u) {
            l_word_reads = l_word_reads + 1u; raise_trap(pc, 0u, jmp_target); return COLD_OK;
        }
        if (rd != 0u) { tg_x[rd] = pc + 4u; }
        retire_one_cold(jmp_target, 1u, false, false, false, pre_inh);
        return COLD_OK;
    }
    if (op == 0x63u && f3 != 2u && f3 != 3u) {
        var imm: u32 = ((ir & 0x80000000u) >> 19u) | ((ir & 0x00000080u) << 4u) | ((ir & 0x7E000000u) >> 20u) | ((ir & 0x00000F00u) >> 7u);
        if ((imm & 0x00001000u) != 0u) { imm = imm | 0xFFFFE000u; }
        l_word_reads = l_word_reads + 1u; raise_trap(pc, 0u, pc + imm); return COLD_OK;
    }
    l_word_reads = l_word_reads + 1u;
    raise_trap(pc, 2u, ir);
    return COLD_OK;
}

@compute @workgroup_size(32)
fn rv32_wgsl_step_particle_fast(@builtin(local_invocation_id) lid: vec3<u32>) {
    let tid: u32 = lid.x;
    let latch_words: u32 = cfg.dims0.z;

    // 1. Parallel decode 51 Pass H core latch particles + clear 32 IC & 64 DC tags
    for (var w: u32 = tid; w < latch_words; w = w + FAST_WG_SIZE) {
        tg_latch[w] = rv32_decode_word_h(core_coords[w], RV32_CORE_SLOT_BASE + w);
    }
    tg_ic_tag[tid] = RV32_UNALLOC_PAGE_U;
    tg_dc_tag[tid] = RV32_UNALLOC_PAGE_U;
    tg_dc_tag[tid + 32u] = RV32_UNALLOC_PAGE_U;
    tg_dc_phys[tid] = RV32_UNALLOC_PAGE_U;
    tg_dc_phys[tid + 32u] = RV32_UNALLOC_PAGE_U;
    tg_dc_dirty[tid] = 0u;
    tg_dc_dirty[tid + 32u] = 0u;
    if (tid == 0u) {
        st.batch_instructions = 0u;
        st.batch_cycles = 0u;
        st.status_code = RV32_STATUS_OK;
        st.uart_tx_valid = 0u;
        st.syscon_written = 0u;
        inc_core_decode_ops(latch_words);
    }
    workgroupBarrier();

    if (tid == 0u) {
        unpack_arch_from_tg_latch();
        l_batch_insns = 0u;
        l_batch_cycles = 0u;
        l_status_code = RV32_STATUS_OK;
        l_ext_meip = st.ext_meip;
        l_stop_syscon = st.stop_on_syscon;
        l_stop_prompt = st.stop_on_prompt;
        l_uart_rx_valid = st.uart_rx_valid;
        l_uart_rx_byte = st.uart_rx_byte;
        l_uart_rx_head = st.uart_rx_head;
        l_uart_rx_tail = st.uart_rx_tail;
        l_uart_tx_count = st.uart_tx_count;
        l_uart_prev_nl = st.uart_prev_nl;
        l_syscon_written = 0u;
        l_prompt_detected = st.prompt_detected;
        l_ram_size_bytes = cfg.mem0.z;
        l_word_reads = 0u;
        l_word_writes = 0u;
    }

    let max_insns: u32 = st.max_instructions;
    let max_cycs: u32 = st.max_cycles;

    // 2. Main execution + 32-thread parallel Pass H 128-byte line fill/flush loop
    loop {
        if (tid == 0u) {
            tg_req_op = REQ_DONE;
            tg_flush_mask = 0u;
            let ram_sz: u32 = l_ram_size_bytes;

            loop {
                if (l_batch_insns >= max_insns ||
                    l_batch_cycles >= max_cycs ||
                    l_status_code != RV32_STATUS_OK) {
                    tg_req_op = REQ_DONE;
                    break;
                }

                let mip: u32 = fast_arch_mip();
                let pending: u32 = mip & r_mie;

                if (r_wfi != 0u) {
                    if (pending == 0u) {
                        let rem_i: u32 = max_insns - l_batch_insns;
                        let rem_c: u32 = max_cycs - l_batch_cycles;
                        var jump: u32 = min(rem_i, rem_c);
                        if ((r_mie & MIP_MTIP_BIT_U) != 0u && !u64_ge(r_mtime_lo, r_mtime_hi, r_mtimecmp_lo, r_mtimecmp_hi)) {
                            let borrow: u32 = select(0u, 1u, r_mtimecmp_lo < r_mtime_lo);
                            let diff_lo: u32 = r_mtimecmp_lo - r_mtime_lo;
                            let diff_hi: u32 = r_mtimecmp_hi - r_mtime_hi - borrow;
                            if (diff_hi == 0u && diff_lo < jump) { jump = diff_lo; }
                        }
                        if (jump == 0u) { jump = 1u; }
                        if ((r_mcountinhibit & 1u) == 0u) {
                            let mc = add_u64_pair(r_mcycle_lo, r_mcycle_hi, jump);
                            r_mcycle_lo = mc.x; r_mcycle_hi = mc.y;
                        }
                        let mt = add_u64_pair(r_mtime_lo, r_mtime_hi, jump);
                        r_mtime_lo = mt.x; r_mtime_hi = mt.y;
                        l_batch_cycles = l_batch_cycles + jump;
                        l_batch_insns = l_batch_insns + jump;
                        continue;
                    }
                    r_wfi = 0u;
                }

                let intr_en: bool = (r_priv == 0u) || ((r_mstatus & MSTATUS_MIE_BIT_U) != 0u);
                if (intr_en && pending != 0u) {
                    let code: u32 = select(
                        select(7u, 3u, (pending & MIP_MSIP_BIT_U) != 0u),
                        11u,
                        (pending & MIP_MEIP_BIT_U) != 0u
                    );
                    r_mepc = r_pc & (~3u);
                    r_mcause = 0x80000000u | code;
                    r_mtval = 0u;
                    let mie_bit: u32 = select(0u, MSTATUS_MPIE_BIT_U, (r_mstatus & MSTATUS_MIE_BIT_U) != 0u);
                    let mpp_bits: u32 = select(0u, MSTATUS_MPP_MASK_U, r_priv != 0u);
                    r_mstatus = mie_bit | mpp_bits;
                    r_priv = 1u;
                    r_lr_valid = 0u;
                    let base: u32 = r_mtvec & (~3u);
                    r_pc = select(base, base + (code << 2u), (r_mtvec & 1u) != 0u);
                    if ((r_mcountinhibit & 1u) == 0u) {
                        let mc = add_u64_pair(r_mcycle_lo, r_mcycle_hi, 1u);
                        r_mcycle_lo = mc.x; r_mcycle_hi = mc.y;
                    }
                    let mt = add_u64_pair(r_mtime_lo, r_mtime_hi, 1u);
                    r_mtime_lo = mt.x; r_mtime_hi = mt.y;
                    l_batch_cycles = l_batch_cycles + 1u;
                    l_batch_insns = l_batch_insns + 1u;
                    continue;
                }

                if ((r_pc & 3u) != 0u) { raise_trap(r_pc, 0u, r_pc); continue; }
                if (r_pc < RV32_RAM_BASE_U || (r_pc - RV32_RAM_BASE_U) >= ram_sz) { raise_trap(r_pc, 1u, r_pc); continue; }

                var fast_budget: u32 = min(max_insns - l_batch_insns, max_cycs - l_batch_cycles);
                if (intr_en && (r_mie & MIP_MTIP_BIT_U) != 0u && !u64_ge(r_mtime_lo, r_mtime_hi, r_mtimecmp_lo, r_mtimecmp_hi)) {
                    let borrow: u32 = select(0u, 1u, r_mtimecmp_lo < r_mtime_lo);
                    let diff_lo: u32 = r_mtimecmp_lo - r_mtime_lo;
                    let diff_hi: u32 = r_mtimecmp_hi - r_mtime_hi - borrow;
                    if (diff_hi == 0u && diff_lo < fast_budget) { fast_budget = diff_lo; }
                }

                // ============================================================
                // ZERO-CALL, ZERO-SPILL SCALAR HOT LOOP
                // ============================================================
                var pc_ofs: u32 = r_pc - RV32_RAM_BASE_U;
                var cur_ic_line: u32 = RV32_UNALLOC_PAGE_U;
                var cur_ic_base: u32 = 0u;
                var dt: u32 = 0u;
                var rem: u32 = fast_budget;
                var local_rd: u32 = 0u;
                var local_wr: u32 = 0u;
                var cold_kind: u32 = 0u; // 0=budget, 1=ic_miss/oob, 2=cold_ir
                var cold_ir: u32 = 0u;

                while (rem != 0u) {
                    let pc_line: u32 = pc_ofs >> 7u;
                    if (pc_line != cur_ic_line) {
                        if (pc_ofs >= ram_sz) { cold_kind = 1u; break; }
                        let ic_s: u32 = pc_line & IC_MASK;
                        if (tg_ic_tag[ic_s] != pc_line) { cold_kind = 1u; break; }
                        cur_ic_line = pc_line;
                        cur_ic_base = ic_s << 5u;
                    }

                    let ir: u32 = tg_ic[cur_ic_base | ((pc_ofs >> 2u) & 31u)];
                    let op: u32 = ir & 0x7Fu;
                    let rd: u32 = (ir >> 7u) & 0x1Fu;
                    let f3: u32 = (ir >> 12u) & 7u;

                    switch (op) {
                        case 0x13u: { // OP-IMM (ADDI fast-pathed)
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            let imm: u32 = bitcast<u32>(bitcast<i32>(ir) >> 20u);
                            if (f3 == 0u) {
                                if (rd != 0u) { tg_x[rd] = rs1 + imm; }
                                pc_ofs = pc_ofs + 4u;
                                dt = dt + 1u; rem = rem - 1u;
                            } else {
                                var v: u32 = 0u;
                                switch (f3) {
                                    case 2u: { v = select(0u, 1u, bitcast<i32>(rs1) < bitcast<i32>(imm)); }
                                    case 3u: { v = select(0u, 1u, rs1 < imm); }
                                    case 4u: { v = rs1 ^ imm; }
                                    case 6u: { v = rs1 | imm; }
                                    case 7u: { v = rs1 & imm; }
                                    case 1u: {
                                        if ((ir >> 25u) != 0u) { cold_kind = 2u; cold_ir = ir; rem = 0u; }
                                        else { v = rs1 << ((ir >> 20u) & 31u); }
                                    }
                                    default: {
                                        let f7: u32 = ir >> 25u;
                                        let sh: u32 = (ir >> 20u) & 31u;
                                        if (f7 == 0u) { v = rs1 >> sh; }
                                        else if (f7 == 0x20u) { v = bitcast<u32>(bitcast<i32>(rs1) >> sh); }
                                        else { cold_kind = 2u; cold_ir = ir; rem = 0u; }
                                    }
                                }
                                if (cold_kind == 0u) {
                                    if (rd != 0u) { tg_x[rd] = v; }
                                    pc_ofs = pc_ofs + 4u;
                                    dt = dt + 1u; rem = rem - 1u;
                                }
                            }
                        }
                        case 0x03u: { // LOAD (aligned cached LW/LH/LHU/LB/LBU)
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            let ofs: u32 = (rs1 + bitcast<u32>(bitcast<i32>(ir) >> 20u)) - RV32_RAM_BASE_U;
                            let l0: u32 = ofs >> 7u;
                            let s0: u32 = l0 & DC_MASK;
                            let ok: bool = (ofs < ram_sz) && (tg_dc_tag[s0] == l0) &&
                                ((f3 == 2u && (ofs & 3u) == 0u) || f3 == 0u || f3 == 4u || ((ofs & 1u) == 0u && (f3 == 1u || f3 == 5u)));
                            if (ok) {
                                var val: u32 = tg_dc[(s0 << 5u) | ((ofs >> 2u) & 31u)];
                                if (f3 != 2u) {
                                    let sh: u32 = (ofs & 3u) * 8u;
                                    if (f3 == 4u) { val = (val >> sh) & 0xFFu; }
                                    else if (f3 == 0u) { val = bitcast<u32>(bitcast<i32>((val >> sh) << 24u) >> 24u); }
                                    else if (f3 == 5u) { val = (val >> sh) & 0xFFFFu; }
                                    else { val = bitcast<u32>(bitcast<i32>((val >> sh) << 16u) >> 16u); }
                                }
                                if (rd != 0u) { tg_x[rd] = val; }
                                local_rd = local_rd + 1u;
                                pc_ofs = pc_ofs + 4u;
                                dt = dt + 1u; rem = rem - 1u;
                            } else {
                                cold_kind = 2u; cold_ir = ir; rem = 0u;
                            }
                        }
                        case 0x23u: { // STORE (aligned cached SW/SH/SB)
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            var imm: u32 = rd | (((ir >> 25u) & 0x7Fu) << 5u);
                            if ((imm & 0x800u) != 0u) { imm = imm | 0xFFFFF000u; }
                            let ofs: u32 = (rs1 + imm) - RV32_RAM_BASE_U;
                            let l0: u32 = ofs >> 7u;
                            let s0: u32 = l0 & DC_MASK;
                            let ok: bool = (ofs < ram_sz) && (tg_dc_tag[s0] == l0) && (tg_dc_phys[s0] != RV32_UNALLOC_PAGE_U) &&
                                ((f3 == 2u && (ofs & 3u) == 0u) || f3 == 0u || (f3 == 1u && (ofs & 1u) == 0u));
                            if (ok) {
                                let rs2: u32 = tg_x[(ir >> 20u) & 0x1Fu];
                                let w: u32 = (ofs >> 2u) & 31u;
                                let idx: u32 = (s0 << 5u) | w;
                                var nw: u32 = rs2;
                                if (f3 != 2u) {
                                    let sh: u32 = (ofs & 3u) * 8u;
                                    let m: u32 = select(0xFFu, 0xFFFFu, f3 == 1u) << sh;
                                    nw = (tg_dc[idx] & (~m)) | ((rs2 << sh) & m);
                                }
                                tg_dc[idx] = nw;
                                tg_dc_dirty[s0] = tg_dc_dirty[s0] | (1u << w);
                                let ic_s: u32 = l0 & IC_MASK;
                                if (tg_ic_tag[ic_s] == l0) { tg_ic[(ic_s << 5u) | w] = nw; }
                                local_wr = local_wr + 1u;
                                pc_ofs = pc_ofs + 4u;
                                dt = dt + 1u; rem = rem - 1u;
                            } else {
                                cold_kind = 2u; cold_ir = ir; rem = 0u;
                            }
                        }
                        case 0x63u: { // BRANCH
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            let rs2: u32 = tg_x[(ir >> 20u) & 0x1Fu];
                            var taken: bool = false;
                            switch (f3) {
                                case 0u: { taken = (rs1 == rs2); }
                                case 1u: { taken = (rs1 != rs2); }
                                case 4u: { taken = (bitcast<i32>(rs1) < bitcast<i32>(rs2)); }
                                case 5u: { taken = (bitcast<i32>(rs1) >= bitcast<i32>(rs2)); }
                                case 6u: { taken = (rs1 < rs2); }
                                case 7u: { taken = (rs1 >= rs2); }
                                default: { cold_kind = 2u; cold_ir = ir; rem = 0u; }
                            }
                            if (cold_kind == 0u) {
                                if (taken) {
                                    var imm: u32 = ((ir & 0x80000000u) >> 19u) | ((ir & 0x00000080u) << 4u) | ((ir & 0x7E000000u) >> 20u) | ((ir & 0x00000F00u) >> 7u);
                                    if ((imm & 0x00001000u) != 0u) { imm = imm | 0xFFFFE000u; }
                                    let next_ofs: u32 = pc_ofs + imm;
                                    if ((next_ofs & 3u) != 0u) { cold_kind = 2u; cold_ir = ir; rem = 0u; }
                                    else { pc_ofs = next_ofs; dt = dt + 1u; rem = rem - 1u; }
                                } else {
                                    pc_ofs = pc_ofs + 4u;
                                    dt = dt + 1u; rem = rem - 1u;
                                }
                            }
                        }
                        case 0x33u: { // OP (non-M fast-pathed; M breaks to cold)
                            let f7: u32 = ir >> 25u;
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            let rs2: u32 = tg_x[(ir >> 20u) & 0x1Fu];
                            if (f7 == 0u) {
                                var v: u32 = rs1 + rs2;
                                if (f3 != 0u) {
                                    let sh: u32 = rs2 & 31u;
                                    switch (f3) {
                                        case 1u: { v = rs1 << sh; }
                                        case 2u: { v = select(0u, 1u, bitcast<i32>(rs1) < bitcast<i32>(rs2)); }
                                        case 3u: { v = select(0u, 1u, rs1 < rs2); }
                                        case 4u: { v = rs1 ^ rs2; }
                                        case 5u: { v = rs1 >> sh; }
                                        case 6u: { v = rs1 | rs2; }
                                        default: { v = rs1 & rs2; }
                                    }
                                }
                                if (rd != 0u) { tg_x[rd] = v; }
                                pc_ofs = pc_ofs + 4u;
                                dt = dt + 1u; rem = rem - 1u;
                            } else if (f7 == 0x20u && (f3 == 0u || f3 == 5u)) {
                                if (rd != 0u) { tg_x[rd] = select(bitcast<u32>(bitcast<i32>(rs1) >> (rs2 & 31u)), rs1 - rs2, f3 == 0u); }
                                pc_ofs = pc_ofs + 4u;
                                dt = dt + 1u; rem = rem - 1u;
                            } else {
                                cold_kind = 2u; cold_ir = ir; rem = 0u;
                            }
                        }
                        case 0x37u: { // LUI
                            if (rd != 0u) { tg_x[rd] = ir & 0xFFFFF000u; }
                            pc_ofs = pc_ofs + 4u;
                            dt = dt + 1u; rem = rem - 1u;
                        }
                        case 0x17u: { // AUIPC
                            if (rd != 0u) { tg_x[rd] = (RV32_RAM_BASE_U + pc_ofs) + (ir & 0xFFFFF000u); }
                            pc_ofs = pc_ofs + 4u;
                            dt = dt + 1u; rem = rem - 1u;
                        }
                        case 0x6Fu: { // JAL
                            var imm: u32 = ((ir & 0x80000000u) >> 11u) | ((ir & 0x7FE00000u) >> 20u) | ((ir & 0x00100000u) >> 9u) | (ir & 0x000FF000u);
                            if ((imm & 0x00100000u) != 0u) { imm = imm | 0xFFE00000u; }
                            let next_ofs: u32 = pc_ofs + imm;
                            if ((next_ofs & 3u) != 0u) { cold_kind = 2u; cold_ir = ir; rem = 0u; }
                            else {
                                if (rd != 0u) { tg_x[rd] = RV32_RAM_BASE_U + pc_ofs + 4u; }
                                pc_ofs = next_ofs;
                                dt = dt + 1u; rem = rem - 1u;
                            }
                        }
                        case 0x67u: { // JALR
                            let rs1: u32 = tg_x[(ir >> 15u) & 0x1Fu];
                            let jmp_t: u32 = (rs1 + bitcast<u32>(bitcast<i32>(ir) >> 20u)) & (~1u);
                            if (f3 != 0u || (jmp_t & 3u) != 0u || jmp_t < RV32_RAM_BASE_U) {
                                cold_kind = 2u; cold_ir = ir; rem = 0u;
                            } else {
                                if (rd != 0u) { tg_x[rd] = RV32_RAM_BASE_U + pc_ofs + 4u; }
                                pc_ofs = jmp_t - RV32_RAM_BASE_U;
                                dt = dt + 1u; rem = rem - 1u;
                            }
                        }
                        default: {
                            cold_kind = 2u; cold_ir = ir; rem = 0u;
                        }
                    }
                }

                // Fold retired hot instructions once outside the tight loop
                r_pc = RV32_RAM_BASE_U + pc_ofs;
                l_word_reads = l_word_reads + local_rd;
                l_word_writes = l_word_writes + local_wr;
                fold_dt(dt);

                if (cold_kind == 1u) {
                    if (pc_ofs >= ram_sz) {
                        raise_trap(r_pc, 1u, r_pc);
                        continue;
                    }
                    let pc_line: u32 = pc_ofs >> 7u;
                    let ic_s: u32 = pc_line & IC_MASK;
                    let dc_s: u32 = pc_line & DC_MASK;
                    tg_req_op = REQ_FILL_IC;
                    tg_req_slot = ic_s;
                    tg_req_line = pc_line;
                    tg_req_in_dc = select(RV32_UNALLOC_PAGE_U, dc_s, tg_dc_tag[dc_s] == pc_line);
                    break;
                }
                if (cold_kind == 2u) {
                    let rc: u32 = exec_cold_instruction(r_pc, cold_ir);
                    if (rc != COLD_OK) {
                        break;
                    }
                }
            }
        }

        let req_op: u32 = workgroupUniformLoad(&tg_req_op);
        if (req_op == REQ_DONE) {
            break;
        }

        // Selective per-word 32-thread parallel Pass H flush of evicted dirty 128B line
        let f_mask: u32 = workgroupUniformLoad(&tg_flush_mask);
        if (f_mask != 0u) {
            let f_slot: u32 = tg_flush_slot;
            let f_line: u32 = tg_flush_line;
            let f_phys: u32 = tg_flush_phys;
            let sb: u32 = tg_step_base;
            if (((f_mask >> tid) & 1u) != 0u) {
                let sub_off: u32 = (f_line & 31u) << 5u;
                let pool_idx: u32 = (f_phys << RV32_PAGE_SHIFT_U) + sub_off + tid;
                let widx: u32 = (f_line << 5u) + tid;
                ram_pool[pool_idx] = rv32_encode_word_h(tg_dc[(f_slot << 5u) | tid], widx, sb + tid + 1u);
            }
            if (tid == 0u) {
                st.step_counter = sb + LINE_WORDS + 1u;
                inc_mem_encode_ops(countOneBits(f_mask));
                tg_dc_dirty[f_slot] = 0u;
                let f_page: u32 = f_line >> 5u;
                let dirty_idx: u32 = cfg.mem0.w + f_page;
                if (page_meta[dirty_idx] == 0u) {
                    page_meta[dirty_idx] = 1u;
                    st.dirty_pages = st.dirty_pages + 1u;
                }
            }
            storageBarrier();
            workgroupBarrier();
        }

        // Parallel 32-thread (100% SIMDgroup!) Pass H decode / page zero-init for requested 128B line
        let target_line: u32 = tg_req_line;
        let target_slot: u32 = tg_req_slot;
        let target_page: u32 = target_line >> 5u;
        let target_sub: u32 = (target_line & 31u) << 5u;

        if (req_op == REQ_FILL_IC) {
            let dc_slot: u32 = tg_req_in_dc;
            var word_val: u32 = 0u;
            if (dc_slot != RV32_UNALLOC_PAGE_U) {
                word_val = tg_dc[(dc_slot << 5u) | tid];
            } else {
                let phys: u32 = page_meta[target_page];
                if (phys != RV32_UNALLOC_PAGE_U) {
                    let pw: ParticleWordH = ram_pool[(phys << RV32_PAGE_SHIFT_U) + target_sub + tid];
                    if (pw.step != 0u) {
                        word_val = rv32_decode_word_h(pw, (target_line << 5u) + tid);
                    }
                }
            }
            tg_ic[(target_slot << 5u) | tid] = word_val;
            if (tid == 0u) {
                tg_ic_tag[target_slot] = target_line;
                if (dc_slot == RV32_UNALLOC_PAGE_U && page_meta[target_page] != RV32_UNALLOC_PAGE_U) {
                    inc_mem_decode_ops(LINE_WORDS);
                }
            }
        } else if (req_op == REQ_FILL_DC) {
            let need_alloc: bool = (workgroupUniformLoad(&tg_req_alloc) != 0u);
            if (need_alloc) {
                if (tid == 0u) {
                    let new_phys: u32 = st.allocated_pages;
                    st.allocated_pages = new_phys + 1u;
                    page_meta[target_page] = new_phys;
                    let dirty_idx: u32 = cfg.mem0.w + target_page;
                    if (page_meta[dirty_idx] == 0u) {
                        page_meta[dirty_idx] = 1u;
                        st.dirty_pages = st.dirty_pages + 1u;
                    }
                    tg_dc_phys[target_slot] = new_phys;
                    tg_dc_tag[target_slot] = target_line;
                    tg_dc_dirty[target_slot] = 0u;
                }
                workgroupBarrier();
                let pbase: u32 = tg_dc_phys[target_slot] << RV32_PAGE_SHIFT_U;
                for (var k: u32 = 0u; k < 32u; k = k + 1u) {
                    ram_pool[pbase + k * FAST_WG_SIZE + tid].step = 0u;
                }
                tg_dc[(target_slot << 5u) | tid] = 0u;
                storageBarrier();
            } else {
                let phys: u32 = page_meta[target_page];
                var word_val: u32 = 0u;
                if (phys != RV32_UNALLOC_PAGE_U) {
                    let pw: ParticleWordH = ram_pool[(phys << RV32_PAGE_SHIFT_U) + target_sub + tid];
                    if (pw.step != 0u) {
                        word_val = rv32_decode_word_h(pw, (target_line << 5u) + tid);
                    }
                }
                tg_dc[(target_slot << 5u) | tid] = word_val;
                if (tid == 0u) {
                    if (phys != RV32_UNALLOC_PAGE_U) {
                        inc_mem_decode_ops(LINE_WORDS);
                    }
                    tg_dc_phys[target_slot] = phys;
                    tg_dc_tag[target_slot] = target_line;
                    tg_dc_dirty[target_slot] = 0u;
                }
            }
        }
        workgroupBarrier();
    }

    // 3. On exit: selectively flush only modified words of dirty 128B lines back to Pass H ram_pool
    for (var s: u32 = 0u; s < DC_SLOTS; s = s + 1u) {
        if (tid == 0u) {
            let dm: u32 = tg_dc_dirty[s];
            tg_step_base = st.step_counter;
            tg_flush_mask = select(
                0u,
                dm,
                dm != 0u &&
                tg_dc_tag[s] != RV32_UNALLOC_PAGE_U &&
                tg_dc_phys[s] != RV32_UNALLOC_PAGE_U
            );
        }
        let fm: u32 = workgroupUniformLoad(&tg_flush_mask);
        if (fm != 0u) {
            let f_line: u32 = tg_dc_tag[s];
            let f_phys: u32 = tg_dc_phys[s];
            let sb: u32 = tg_step_base;
            if (((fm >> tid) & 1u) != 0u) {
                let sub_off: u32 = (f_line & 31u) << 5u;
                let pool_idx: u32 = (f_phys << RV32_PAGE_SHIFT_U) + sub_off + tid;
                let widx: u32 = (f_line << 5u) + tid;
                ram_pool[pool_idx] = rv32_encode_word_h(tg_dc[(s << 5u) | tid], widx, sb + tid + 1u);
            }
            if (tid == 0u) {
                st.step_counter = sb + LINE_WORDS + 1u;
                inc_mem_encode_ops(countOneBits(fm));
                let f_page: u32 = f_line >> 5u;
                let dirty_idx: u32 = cfg.mem0.w + f_page;
                if (page_meta[dirty_idx] == 0u) {
                    page_meta[dirty_idx] = 1u;
                    st.dirty_pages = st.dirty_pages + 1u;
                }
            }
            workgroupBarrier();
        }
    }

    // 4. Pack updated RV32IMA architectural registers -> 51 Pass H core latch particles in parallel
    if (tid == 0u) {
        pack_arch_to_tg_latch();
        tg_step_base = st.step_counter;
    }
    workgroupBarrier();

    let core_sb: u32 = tg_step_base;
    for (var w: u32 = tid; w < latch_words; w = w + FAST_WG_SIZE) {
        core_coords[w] = rv32_encode_word_h(tg_latch[w], RV32_CORE_SLOT_BASE + w, core_sb + w + 1u);
    }
    storageBarrier();
    workgroupBarrier();

    if (tid == 0u) {
        st.step_counter = core_sb + latch_words + 1u;
        st.batch_instructions = l_batch_insns;
        st.batch_cycles = l_batch_cycles;
        st.status_code = l_status_code;
        st.uart_rx_valid = l_uart_rx_valid;
        st.uart_rx_byte = l_uart_rx_byte;
        st.uart_rx_head = l_uart_rx_head;
        st.uart_tx_count = l_uart_tx_count;
        st.uart_prev_nl = l_uart_prev_nl;
        st.syscon_written = l_syscon_written;
        st.prompt_detected = l_prompt_detected;

        inc_core_encode_ops(latch_words);
        inc_total_cycles(l_batch_cycles);
        inc_total_instructions(l_batch_insns);
        inc_mem_word_reads(l_word_reads);
        inc_mem_word_writes(l_word_writes);
        inc_mem_junction_evals(l_word_reads * cfg.mem1.w + l_word_writes * 32u);
        st.state_mutation_seq = st.state_mutation_seq + 1u;

        let s0 = core_coords[0];
        st.last_core_coords_0 = s0.xv;
        st.last_core_coords_1 = s0.yv;
        st.last_core_coords_2 = s0.zv;
        st.last_core_coords_3 = s0.xr;
        st.last_core_coords_4 = s0.yr;
        st.last_core_coords_5 = 0.0;
        st.last_core_coord_len = 5u;
    }
}
`,Bp=`${Mp}
${Pp}
${Ap}`,Rp=3490578157,Ep=2147483648,pu=8192,kp=16*1024*1024,hu=2*1024*1024*1024;function Wl(s,e,t=hu){const n=new Uint8Array(s);if(n.byteLength<40)return n;const r=new DataView(n.buffer);if(r.getUint32(0)!==Rp)return n;const a=r.getUint32(4),i=r.getUint32(8),o=r.getUint32(12),c=r.getUint32(32),l=r.getUint32(36);if(a>n.length||a<40||i<40||o<40||i+l>a||o+c>a)throw new Error("Invalid FDT block bounds");const u=i+l,d=o+c;function _(y,B){if(y>=B)throw new Error("Invalid FDT string offset");let x=y;for(;x<B&&n[x]!==0;)x++;if(x>=B)throw new Error("Unterminated FDT string");let P="";for(let k=y;k<x;k++)P+=String.fromCharCode(n[k]);return{text:P,next:x+1}}const p=[];let f=i,h=-1,g=0,m=!1,v=0,M=0,S=!1;for(;f+4<=u;){const y=r.getUint32(f);if(f+=4,y===1){const B=_(f,u);f=B.next+3&-4,p.push(B.text)}else if(y===2){if(!p.length)throw new Error("Unbalanced FDT node");p.pop()}else if(y===3){if(f+8>u||!p.length)throw new Error("Invalid FDT property");const B=r.getUint32(f),x=r.getUint32(f+4);if(f+=8,f+B>u||x>=c)throw new Error("Invalid FDT property bounds");const P=_(o+x,d).text;if(p.length===1){if(P==="compatible"){let k=f;for(;k<f+B;){const T=_(k,f+B);T.text==="riscv-minimal-nommu"&&(m=!0),k=T.next}}P==="#address-cells"&&B===4&&(v=r.getUint32(f)),P==="#size-cells"&&B===4&&(M=r.getUint32(f))}else if(p.length===2&&p[1]==="memory@80000000"&&P==="reg"){if(h!==-1)throw new Error("Duplicate Aquarius memory reg");h=f,g=B}f=f+B+3&-4}else{if(y===4)continue;if(y===9){S=!0;break}else throw new Error("Unknown FDT token "+y)}}if(!S||p.length)throw new Error("Incomplete FDT structure");if(!m)return n;if(h<0||g!==16||v!==2||M!==2||r.getUint32(h)!==0||r.getUint32(h+4)!==Ep||r.getUint32(h+8)!==0)throw new Error("Unsupported Aquarius boot memory layout");const w=Math.min(hu,t);if(!Number.isSafeInteger(e)||e<kp||e>w||e%4096!==0)throw new RangeError(`Aquarius boot requires a valid allocated 16 MiB–${Math.round(w/(1024*1024))} MiB RV32 RAM range`);if(n.length+256>pu)throw new Error("FDT exceeds Aquarius boot reserve");return r.setUint32(h+12,e-pu>>>0),n}const Tp=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);class zl{h0=1779033703;h1=3144134277;h2=1013904242;h3=2773480762;h4=1359893119;h5=2600822924;h6=528734635;h7=1541459225;block=new Uint8Array(64);w=new Uint32Array(64);blockLen=0;totalBytes=0;update(e){let t=0;const n=e.byteLength;if(this.totalBytes+=n,this.blockLen>0){const r=64-this.blockLen;if(n<r)return this.block.set(e,this.blockLen),this.blockLen+=n,this;this.block.set(e.subarray(0,r),this.blockLen),this.compress(this.block,0),this.blockLen=0,t=r}for(;t+64<=n;)this.compress(e,t),t+=64;return t<n&&(this.block.set(e.subarray(t),0),this.blockLen=n-t),this}compress(e,t){const n=this.w;for(let _=0;_<16;_++){const p=t+(_<<2);n[_]=(e[p]<<24|e[p+1]<<16|e[p+2]<<8|e[p+3])>>>0}for(let _=16;_<64;_++){const p=n[_-15],f=n[_-2],h=(p>>>7|p<<25)^(p>>>18|p<<14)^p>>>3,g=(f>>>17|f<<15)^(f>>>19|f<<13)^f>>>10;n[_]=n[_-16]+h+n[_-7]+g>>>0}let r=this.h0,a=this.h1,i=this.h2,o=this.h3,c=this.h4,l=this.h5,u=this.h6,d=this.h7;for(let _=0;_<64;_++){const p=(c>>>6|c<<26)^(c>>>11|c<<21)^(c>>>25|c<<7),f=c&l^~c&u,h=d+p+f+Tp[_]+n[_]>>>0,g=(r>>>2|r<<30)^(r>>>13|r<<19)^(r>>>22|r<<10),m=r&a^r&i^a&i,v=g+m>>>0;d=u,u=l,l=c,c=o+h>>>0,o=i,i=a,a=r,r=h+v>>>0}this.h0=this.h0+r>>>0,this.h1=this.h1+a>>>0,this.h2=this.h2+i>>>0,this.h3=this.h3+o>>>0,this.h4=this.h4+c>>>0,this.h5=this.h5+l>>>0,this.h6=this.h6+u>>>0,this.h7=this.h7+d>>>0}digestHex(){const e=Math.floor(this.totalBytes*8/4294967296)>>>0,t=this.totalBytes*8>>>0;this.block[this.blockLen++]=128,this.blockLen>56&&(this.block.fill(0,this.blockLen,64),this.compress(this.block,0),this.blockLen=0),this.block.fill(0,this.blockLen,56);const n=new DataView(this.block.buffer,this.block.byteOffset,64);return n.setUint32(56,e,!1),n.setUint32(60,t,!1),this.compress(this.block,0),[this.h0,this.h1,this.h2,this.h3,this.h4,this.h5,this.h6,this.h7].map(a=>a.toString(16).padStart(8,"0")).join("")}}function Hi(s){return new zl().update(s).digestHex()}function Gl(s,e){const t=new ArrayBuffer(178),n=new DataView(t);let r=0;for(let i=0;i<32;i++)n.setUint32(r,s.x[i]>>>0,!0),r+=4;n.setUint32(r,s.pc>>>0,!0),r+=4,n.setUint8(r,s.priv&255),r+=1,n.setUint8(r,s.wfi&255),r+=1,n.setUint32(r,s.mstatus>>>0,!0),r+=4,n.setUint32(r,s.mie>>>0,!0),r+=4,n.setUint32(r,s.mtvec>>>0,!0),r+=4,n.setUint32(r,s.mscratch>>>0,!0),r+=4,n.setUint32(r,s.mepc>>>0,!0),r+=4,n.setUint32(r,s.mcause>>>0,!0),r+=4,n.setUint32(r,s.mtval>>>0,!0),r+=4,n.setBigUint64(r,s.mtime,!0),r+=8,n.setBigUint64(r,s.mtimecmp,!0),r+=8;const a=new zl;return a.update(new Uint8Array(t)),a.update(new Uint8Array(e.buffer,e.byteOffset,e.byteLength)),a.digestHex()}const Ct=1024*1024,Jo=1024*Ct;function Cp(s){const e=s.cfgBufBytes+s.codecUniformBufBytes,t=s.coreCoordsBufBytes+s.pageMetaBufBytes+s.ramPoolBufBytes+s.uartIoBufBytes+s.stateBufBytes,n=s.snapTransferBufBytes+(s.warmTransferBufBytes??0)+(s.warmRamExportBufBytes??0),r=s.stateStageBufBytes+s.uartTxStageBufBytes+s.snapStageBufBytes+s.coreCoordsStageBufBytes+(s.warmTransferStageBufBytes??0)+(s.warmRamExportStageBufBytes??0),a=s.cachedStateHostBytes,i=e+t+n,o=i+r+a,c=s.sharedIrTablesBufBytes+s.sharedGeomTablesBufBytes,l=Math.max(s.coreCoordsBufBytes,s.pageMetaBufBytes,s.ramPoolBufBytes,s.uartIoBufBytes,s.stateBufBytes,s.snapTransferBufBytes,s.warmTransferBufBytes??0,s.warmRamExportBufBytes??0);return{storageBufferBytes:t,uniformBufferBytes:e,transferBufferBytes:n,stagingHostBytes:r,hostMetadataBytes:a,totalPrivateBytes:o,sharedTableBytesOnce:c,privateGpuBufferBytes:i,largestPrivateStorageBufferBytes:l}}const Fp=[{id:"apple-m1-metal-rv32",label:"Apple M1 (8-core GPU / 8 GiB unified)",matchRegex:/\bApple M1\b/i,backends:["metal","webgpu","webgpu-wgsl"],validatedUsefulEngines:16,observedSingleEngineInsnsPerSec:16022.9,observedPeakAggregateInsnsPerSec:202280.5,deviceMemoryBytes:8*Jo,memorySource:"known-device-spec-unified",source:"runtime/receipts/a0_metal_hardware_verify.json (Wave 008 verified 16-engine Apple M1 RV32 A0 LUT5)",scopeNote:"Scoped strictly to Apple M1 RV32 A0 LUT5 occupancy (16 validated useful engines at 202,280.5 insns/s; midpoint=8); does not extrapolate Gray-ring endpoint batch jobs."},{id:"apple-m1-cpu-rv32",label:"Apple M1 (8-core CPU host particle)",matchRegex:/\bApple M1\b|Host FP32 \(arm64\)/i,backends:["cpu-particle","cpu-fp32-particle","cpu-reference"],validatedUsefulEngines:8,observedSingleEngineInsnsPerSec:2731,observedPeakAggregateInsnsPerSec:16400,deviceMemoryBytes:8*Jo,memorySource:"known-device-spec-unified",source:"receipts/R06.json + A0 C++ 8-core M1 scaling receipts",scopeNote:"Scoped strictly to Apple M1 host CPU FP32 particle RV32 occupancy (8 logical cores)."}];function ql(s,e,t=!1){if(t)return null;for(const n of Fp)if(n.matchRegex.test(s)&&n.backends.includes(e))return n;return null}function $i(s){const e=s.deviceName??"unknown-device",t=!!s.isFallbackAdapter,n=Math.max(1,Math.floor(s.logicalCpuCores??4)),r=s.thermalState??"nominal",a=typeof s.maxBufferSizeBytes=="number"&&s.maxBufferSizeBytes>0?Math.floor(s.maxBufferSizeBytes):null,i=typeof s.maxStorageBufferBindingBytes=="number"&&s.maxStorageBufferBindingBytes>0?Math.floor(s.maxStorageBufferBindingBytes):null;let o=null,c="unknown-conservative-bootstrap";if(typeof s.callerBudgetBytes=="number"&&s.callerBudgetBytes>0)o=Math.floor(s.callerBudgetBytes),c="caller-specified-budget";else{const l=ql(e,s.backend,t);l?(o=l.deviceMemoryBytes,c=l.memorySource):typeof s.deviceMemoryGb=="number"&&s.deviceMemoryGb>0?(o=Math.round(s.deviceMemoryGb*Jo),c="navigator.deviceMemory-approx"):/\bNVIDIA L4\b/i.test(e)?(o=23034*Ct,c="known-device-spec-vram"):/\bTesla T4\b|\bV100\b/i.test(e)&&(o=15360*Ct,c="known-device-spec-vram")}return{backend:s.backend,isGpuBackend:s.isGpuBackend,isFallbackAdapter:t,deviceName:e,logicalCpuCores:n,gpuComputeUnits:s.gpuComputeUnits,totalDeviceMemoryBytes:o,totalMemorySource:c,maxBufferSizeBytes:a,maxStorageBufferBindingBytes:i,thermalState:r}}class Ip{reservations=new Map;totalDeviceMemoryBytes;totalMemorySource;maxSingleBufferBytes;maxStorageBindingBytes;primaryWorkingSetReserveBytes;safetyHeadroomFraction;dynamicBudgetCapBytes=null;oomFailures=0;lastOomAttemptedBytes=null;constructor(e){this.totalDeviceMemoryBytes=e.envelope.totalDeviceMemoryBytes,this.totalMemorySource=e.envelope.totalMemorySource,this.maxSingleBufferBytes=e.envelope.maxBufferSizeBytes,this.maxStorageBindingBytes=e.envelope.maxStorageBufferBindingBytes,this.primaryWorkingSetReserveBytes=Math.max(8*Ct,Math.floor(e.primaryWorkingSetReserveBytes)),this.safetyHeadroomFraction=Math.max(.15,Math.min(.65,e.safetyHeadroomFraction??.3))}updateEnvelope(e,t){this.totalDeviceMemoryBytes=e.totalDeviceMemoryBytes,this.totalMemorySource=e.totalMemorySource,this.maxSingleBufferBytes=e.maxBufferSizeBytes,this.maxStorageBindingBytes=e.maxStorageBufferBindingBytes,t!==void 0&&(this.safetyHeadroomFraction=Math.max(.15,Math.min(.75,t)))}setPrimaryWorkingSetReserve(e){this.primaryWorkingSetReserveBytes=Math.max(8*Ct,Math.floor(e))}getEffectiveUsableBudgetBytes(){const e=this.totalDeviceMemoryBytes!==null&&this.totalDeviceMemoryBytes>0?this.totalDeviceMemoryBytes:512*Ct,t=this.totalMemorySource==="known-device-spec-unified"||this.totalMemorySource==="navigator.deviceMemory-approx"?Math.min(.55,1-this.safetyHeadroomFraction):Math.min(.75,1-this.safetyHeadroomFraction);let n=Math.max(Math.min(16*Ct,e),Math.floor(e*t));this.dynamicBudgetCapBytes!==null&&(n=Math.min(n,this.dynamicBudgetCapBytes));const r=Math.max(0,e-n);return{effectiveUsableBudgetBytes:n,safetyHeadroomBytes:r,nominalBaseBytes:e}}validateSingleBufferSize(e,t=!0){return this.maxSingleBufferBytes!==null&&e>this.maxSingleBufferBytes?{ok:!1,limitBytes:this.maxSingleBufferBytes,reason:`Single buffer ${e} B exceeds device maxBufferSize ${this.maxSingleBufferBytes} B`}:t&&this.maxStorageBindingBytes!==null&&e>this.maxStorageBindingBytes?{ok:!1,limitBytes:this.maxStorageBindingBytes,reason:`Storage buffer ${e} B exceeds device maxStorageBufferBindingSize ${this.maxStorageBindingBytes} B`}:{ok:!0,limitBytes:t?this.maxStorageBindingBytes:this.maxSingleBufferBytes,reason:"ok"}}tryReserve(e){const t=Math.max(0,Math.floor(e.bytes)),n=Math.max(0,Math.floor(e.largestSingleBufferBytes??0));if(n>0){const l=this.validateSingleBufferSize(n,!0);if(!l.ok)return{granted:!1,engineId:e.engineId,requestedBytes:t,remainingWorkerBytes:this.snapshot().availableForWorkersBytes,reason:l.reason}}const r=this.reservations.get(e.engineId),a=r?r.reservedBytes:0,i=t-a,o=this.snapshot();if(e.role!=="primary"&&e.role!=="shared-tables"&&i>o.availableForWorkersBytes)return{granted:!1,engineId:e.engineId,requestedBytes:t,remainingWorkerBytes:o.availableForWorkersBytes,reason:`Worker reservation ${Math.round(t/Ct)} MiB (delta ${Math.round(i/Ct)} MiB) exceeds remaining safe worker budget ${Math.round(o.availableForWorkersBytes/Ct)} MiB (total usable ${Math.round(o.effectiveUsableBudgetBytes/Ct)} MiB, primary reserve ${Math.round(o.primaryReservedBytes/Ct)} MiB)`};this.reservations.set(e.engineId,{engineId:e.engineId,role:e.role,reservedBytes:t,actualBytes:r?r.actualBytes:t,singleBufferMaxBytes:n,reservedAtMs:Date.now()});const c=this.snapshot();return{granted:!0,engineId:e.engineId,requestedBytes:t,remainingWorkerBytes:c.availableForWorkersBytes,reason:"reserved"}}commitActual(e,t){const n=this.reservations.get(e);if(!n)return;const r=Math.max(0,Math.floor(t));n.actualBytes=r,n.reservedBytes=Math.max(r,n.reservedBytes)}hasReservation(e){return this.reservations.has(e)}release(e){const t=this.reservations.get(e);return t?(this.reservations.delete(e),t.reservedBytes):0}recordAllocationFailure(e){this.oomFailures+=1,this.lastOomAttemptedBytes=Math.max(0,Math.floor(e));const t=this.snapshot(),n=Math.max(this.primaryWorkingSetReserveBytes+16*Ct,Math.floor((t.totalReservedBytes+Math.max(0,e*.5))*.85));this.dynamicBudgetCapBytes=this.dynamicBudgetCapBytes===null?n:Math.min(this.dynamicBudgetCapBytes,n)}computeBudgetFeasibleWorkers(e){const t=Math.max(262144,Math.floor(e)),n=this.snapshot(),r=this.getWorkerReservedBytes(),a=n.availableForWorkersBytes+r;return Math.max(0,Math.floor(a/t))}getWorkerReservedBytes(){let e=0;for(const t of this.reservations.values())(t.role==="warm-worker"||t.role==="active-worker")&&(e+=t.reservedBytes);return e}snapshot(){const{effectiveUsableBudgetBytes:e,safetyHeadroomBytes:t}=this.getEffectiveUsableBudgetBytes();let n=0,r=0,a=0,i=0,o=0;for(const u of this.reservations.values())n+=u.reservedBytes,r+=u.actualBytes,u.role==="primary"?a+=u.reservedBytes:u.role==="shared-tables"?i+=u.reservedBytes:o+=u.reservedBytes;const c=Math.max(this.primaryWorkingSetReserveBytes,a),l=Math.max(0,e-c-i-o);return{totalDeviceMemoryBytes:this.totalDeviceMemoryBytes,totalMemorySource:this.totalMemorySource,effectiveUsableBudgetBytes:e,safetyHeadroomBytes:t,primaryReservedBytes:c,sharedTablesBytes:i,totalReservedBytes:n,totalActualBytes:r,availableForWorkersBytes:l,maxSingleBufferBytes:this.maxSingleBufferBytes,maxStorageBindingBytes:this.maxStorageBindingBytes,reservationCount:this.reservations.size,oomFailures:this.oomFailures,lastOomAttemptedBytes:this.lastOomAttemptedBytes}}}function Up(s){const e=s.thermalState??"nominal",t=s.targetInteractiveChunkMs??(e==="critical"?28:e==="serious"?22:16),n=s.isGpuBackend?s.hasA0Lut5!==!1?"a0-lut5":s.hasA0Lut3?"a0-lut3":"levelized-nand":"a0-contracted-lut3",r=/apple|metal/i.test(s.deviceName??""),a=s.isGpuBackend?s.isFallbackAdapter||r?64:128:64,i=s.currentAdaptiveBatchInsns??(s.isGpuBackend?s.isFallbackAdapter?128:512:64);let o=Math.max(16,Math.floor(i));typeof s.observedEmaDispatchMs=="number"&&s.observedEmaDispatchMs>0&&(s.observedEmaDispatchMs<t*.5?o=Math.min(65536,Math.round(o*1.5)):s.observedEmaDispatchMs>t*1.4&&(o=Math.max(16,Math.floor(o*.7))));const c=s.eligibleForComposedTransform?"m1-gray-stride-z2-20":null;return{independentEnginesAccelerateSerialChain:!1,interactivePriorityPreemptsBatch:!0,prewarmPausedDuringPrimaryCriticalWork:!0,preferredScheduleMode:n,recommendedWorkgroupSize:a,targetInteractiveChunkMs:t,residentBatchedInsns:o,eligibleComposedTransform:c,perFrameFullRamShaDisabled:!0,rationale:`Primary machine serial RV32 latency is accelerated via intra-machine ${n} (wg=${a}) + resident batched execution (${o} insns/submit, target <= ${t} ms) + interactive priority preemption`+(c?` + verified ${c} transform`:"")+"; independent worker engines accelerate parallel queued jobs only, never a serial dependency chain."}}class xc{envelope;operatingPoint;ledger;perWorkerEstimatedBytes;targetInteractiveChunkMs;maxHardEnginesGuard;matchedReceipt;sessionSamples=new Map;observedPeakSustainedEngines=1;observedPeakUsefulWorkPerSec=null;observedEmaPrimaryDispatchMs=null;currentPrimaryBatchInsns;allocationBoundedCeiling=null;latencyBackoffCeiling=null;requestedEngines=1;readyWorkers=0;activeWorkers=0;primaryActive=!1;prewarmState="idle";constructor(e){this.envelope=e.envelope,this.operatingPoint=e.operatingPoint??"midpoint-elastic",this.perWorkerEstimatedBytes=Math.max(512*1024,Math.floor(e.perWorkerEstimatedBytes??(e.envelope.isGpuBackend?8*Ct:4*Ct))),this.targetInteractiveChunkMs=Math.max(8,Math.floor(e.targetInteractiveChunkMs??16)),this.maxHardEnginesGuard=Math.max(4,Math.floor(e.maxHardEnginesGuard??256)),this.currentPrimaryBatchInsns=e.envelope.isGpuBackend?e.envelope.isFallbackAdapter?128:512:64,this.matchedReceipt=ql(e.envelope.deviceName,e.envelope.backend,e.envelope.isFallbackAdapter);const t=Math.max(24*Ct,Math.floor(e.primaryWorkingSetReserveBytes??(e.envelope.isGpuBackend?64*Ct:32*Ct)));this.ledger=new Ip({envelope:e.envelope,primaryWorkingSetReserveBytes:t,safetyHeadroomFraction:this.thermalHeadroomFraction(e.envelope.thermalState)}),e.sharedTablesBytes&&e.sharedTablesBytes>0&&this.ledger.tryReserve({engineId:"shared-tables",role:"shared-tables",bytes:e.sharedTablesBytes}),this.ledger.tryReserve({engineId:"engine-0-primary",role:"primary",bytes:t}),this.matchedReceipt&&(this.observedPeakSustainedEngines=this.matchedReceipt.validatedUsefulEngines,this.observedPeakUsefulWorkPerSec=this.matchedReceipt.observedPeakAggregateInsnsPerSec)}thermalHeadroomFraction(e){switch(e){case"critical":return .65;case"serious":return .45;case"fair":return .35;default:return .25}}getLedger(){return this.ledger}getOperatingPoint(){return this.operatingPoint}setOperatingPoint(e){return this.operatingPoint=e,this.snapshot()}setThermalState(e){return this.envelope={...this.envelope,thermalState:e},this.ledger.updateEnvelope(this.envelope,this.thermalHeadroomFraction(e)),this.snapshot()}setPerWorkerEstimatedBytes(e){this.perWorkerEstimatedBytes=Math.max(512*1024,Math.floor(e))}setLiveCounts(e){e.requestedEngines!==void 0&&(this.requestedEngines=Math.max(1,Math.floor(e.requestedEngines))),e.readyWorkers!==void 0&&(this.readyWorkers=Math.max(0,Math.floor(e.readyWorkers))),e.activeWorkers!==void 0&&(this.activeWorkers=Math.max(0,Math.floor(e.activeWorkers))),e.primaryActive!==void 0&&(this.primaryActive=e.primaryActive),e.prewarmState!==void 0&&(this.prewarmState=e.prewarmState)}computeSafeUsefulCeiling(){const e=this.ledger.computeBudgetFeasibleWorkers(this.perWorkerEstimatedBytes),t=Math.max(1,1+e);let n,r,a=!1,i;if(this.sessionSamples.size>0){const l=this.selectValidatedPeakFromSession();this.matchedReceipt?(n=Math.max(this.matchedReceipt.validatedUsefulEngines,l.peakEngines),l.saturationCapEngines!==null&&(n=Math.min(n,l.saturationCapEngines)),r="measured-device-receipt-refined",i=`Device receipt '${this.matchedReceipt.id}' (${this.matchedReceipt.validatedUsefulEngines} engines) refined with ${this.sessionSamples.size} live useful-work sample(s) (peak=${l.peakEngines})`):(n=l.peakEngines,l.headroomSuggestsHigherProbe&&(n=Math.min(t,Math.max(l.peakEngines+2,Math.ceil(l.peakEngines*1.5)))),r="measured-session",i=`Refined from ${this.sessionSamples.size} live useful-work sample(s) (observed peak=${l.peakEngines})`)}else if(this.matchedReceipt)n=this.matchedReceipt.validatedUsefulEngines,r="measured-device-receipt",i=`Matched verified device receipt '${this.matchedReceipt.id}' (${this.matchedReceipt.source})`;else if(a=!0,r="bootstrap-estimate",this.envelope.isGpuBackend&&!this.envelope.isFallbackAdapter){const l=this.envelope.gpuComputeUnits,u=Math.max(2,l??12),d=l!==void 0&&l>8?64:24;n=Math.max(4,Math.min(d,u*2)),i=`Labeled conservative GPU bootstrap estimate (cu=${u}, memorySource=${this.envelope.totalMemorySource}); will refine on real useful-work samples`}else this.envelope.isFallbackAdapter?(n=Math.max(2,Math.min(4,Math.ceil(this.envelope.logicalCpuCores/2))),i=`Labeled conservative software-WebGPU fallback bootstrap estimate (cores=${this.envelope.logicalCpuCores})`):(n=Math.max(2,Math.min(16,this.envelope.logicalCpuCores)),i=`Labeled conservative CPU particle bootstrap estimate (cores=${this.envelope.logicalCpuCores})`);let o=Math.min(this.maxHardEnginesGuard,n,t);const c=[i];if(t<n&&(r="allocation-bounded",c.push(`capped to ${t} engines by actual allocation budget (${Math.round(this.ledger.snapshot().effectiveUsableBudgetBytes/Ct)} MiB usable, ~${(this.perWorkerEstimatedBytes/Ct).toFixed(2)} MiB/worker)`)),this.allocationBoundedCeiling!==null&&this.allocationBoundedCeiling<o&&(o=Math.max(1,this.allocationBoundedCeiling),r="allocation-bounded",c.push(`ratcheted to ${o} after observed allocation failure`)),this.latencyBackoffCeiling!==null&&this.latencyBackoffCeiling<o&&(o=Math.max(1,this.latencyBackoffCeiling),c.push(`bounded to ${o} to preserve interactive latency <= ${this.targetInteractiveChunkMs} ms`)),this.envelope.thermalState==="critical"){const l=Math.max(1,Math.min(o,Math.max(1,Math.floor(o*.25))));l<o&&(o=l,r="thermal-bounded",c.push(`reduced to ${o} under critical thermal pressure`))}else if(this.envelope.thermalState==="serious"){const l=Math.max(2,Math.floor(o*.6));l<o&&(o=l,r="thermal-bounded",c.push(`scaled to ${o} under serious thermal pressure`))}return o=Math.max(1,o),{safeUsefulCeilingEngines:o,ceilingBasis:r,isBootstrapEstimate:a,budgetFeasibleTotalEngines:t,why:c.join("; ")}}computeWarmTarget(){const e=this.computeSafeUsefulCeiling();if(this.operatingPoint==="lowline")return{warmTargetEngines:1,warmTargetWorkers:0,safeUsefulCeilingEngines:e.safeUsefulCeilingEngines,ceilingBasis:e.ceilingBasis,isBootstrapEstimate:e.isBootstrapEstimate,why:`Operating point=lowline (explicit energy-economy selection: 0 warm workers; ceiling=${e.safeUsefulCeilingEngines} via ${e.why})`};const t=e.safeUsefulCeilingEngines<=1?1:Math.max(2,Math.min(e.safeUsefulCeilingEngines,Math.round(e.safeUsefulCeilingEngines/2))),n=this.envelope.thermalState==="critical"?1:this.envelope.thermalState==="serious"?Math.max(1,Math.floor(t*.5)):t,r=Math.max(1,Math.min(e.safeUsefulCeilingEngines,n)),a=Math.max(0,r-1);return{warmTargetEngines:r,warmTargetWorkers:a,safeUsefulCeilingEngines:e.safeUsefulCeilingEngines,ceilingBasis:e.ceilingBasis,isBootstrapEstimate:e.isBootstrapEstimate,why:`Operating point=midpoint-elastic: warm target ${r}/${e.safeUsefulCeilingEngines} engines (~${Math.round(r/Math.max(1,e.safeUsefulCeilingEngines)*100)}% validated midpoint, ${a} reusable warm workers; basis=${e.ceilingBasis}: ${e.why})`}}planElasticDispatch(e){const t=Math.max(0,Math.floor(e)),n=this.computeWarmTarget(),r=Math.max(0,n.safeUsefulCeilingEngines-1);if(t===0)return{targetActiveWorkers:0,boundedBatchConcurrency:0,expandBeyondMidpoint:!1,safeUsefulCeilingWorkers:r,warmTargetWorkers:n.warmTargetWorkers,why:"No queued independent jobs; idle workers perform zero computation."};const a=Math.max(1,r),i=Math.max(1,this.ledger.computeBudgetFeasibleWorkers(this.perWorkerEstimatedBytes)),o=Math.max(1,Math.min(t,a,i)),c=o>n.warmTargetWorkers;return this.requestedEngines=1+t,{targetActiveWorkers:o,boundedBatchConcurrency:o,expandBeyondMidpoint:c,safeUsefulCeilingWorkers:r,warmTargetWorkers:n.warmTargetWorkers,why:`Queued demand=${t} -> bounded active workers=${o} (midpoint warm=${n.warmTargetWorkers}, safe ceiling workers=${r}, budget feasible=${i}, elasticExpansion=${c})`}}computeIdleReclaimCount(e,t){const n=Math.max(0,Math.floor(e));if(n===0)return{reclaimCount:0,targetRetainedWorkers:0,reason:"no idle workers to reclaim"};const r=this.computeWarmTarget(),a=Math.max(n,this.readyWorkers),i=this.ledger.computeBudgetFeasibleWorkers(this.perWorkerEstimatedBytes),o=Math.min(r.warmTargetWorkers,i);if(this.operatingPoint==="lowline")return{reclaimCount:n,targetRetainedWorkers:0,reason:"lowline operating point drains idle warm workers"};if(this.envelope.thermalState==="critical"||this.ledger.snapshot().oomFailures>0||t?.idlePressure){const c=Math.min(o,this.envelope.thermalState==="critical"?0:Math.max(0,Math.floor(o/2))),l=Math.max(0,a-c);return{reclaimCount:Math.min(n,l),targetRetainedWorkers:c,reason:`pressure reclamation (thermal=${this.envelope.thermalState}, oom=${this.ledger.snapshot().oomFailures})`}}if(a>o){const c=Math.min(n,a-o);return{reclaimCount:c,targetRetainedWorkers:o,reason:`reclaiming ${c} idle elastic worker(s) above midpoint warm target ${o}`}}return{reclaimCount:0,targetRetainedWorkers:o,reason:`warm pool (${a}) within midpoint target (${o})`}}recordUsefulWorkObservation(e){if(e.usefulWorkUnits<=0||!Number.isFinite(e.elapsedMs)||e.elapsedMs<=0)return this.snapshot();if(e.isPrimarySerial)return this.observedEmaPrimaryDispatchMs=this.observedEmaPrimaryDispatchMs===null?e.elapsedMs:this.observedEmaPrimaryDispatchMs*.7+e.elapsedMs*.3,this.activeWorkers>0&&this.observedEmaPrimaryDispatchMs>this.targetInteractiveChunkMs*1.8?this.latencyBackoffCeiling=Math.max(2,Math.floor((1+this.activeWorkers)*.75)):this.observedEmaPrimaryDispatchMs<this.targetInteractiveChunkMs*.8&&(this.latencyBackoffCeiling=null),this.snapshot();const t=Math.max(1,Math.floor(e.engineCount)),n=e.usefulWorkUnits/Math.max(.05,e.elapsedMs)*1e3,r=this.sessionSamples.get(t),a=r?r.aggregateUsefulWorkPerSec*.35+n*.65:n;this.sessionSamples.set(t,{engineCount:t,aggregateUsefulWorkPerSec:Number(a.toFixed(1)),dispatchLatencyMs:Number(e.elapsedMs.toFixed(3)),allocatedBytes:Math.max(0,Math.floor(e.allocatedBytes)),verified:e.verified!==!1,timestampMs:Date.now()});const i=this.selectValidatedPeakFromSession();return this.observedPeakSustainedEngines=i.peakEngines,this.observedPeakUsefulWorkPerSec=i.peakWorkPerSec,this.snapshot()}recordAllocationFailure(e,t){return this.ledger.recordAllocationFailure(e),this.allocationBoundedCeiling=Math.max(1,Math.floor(t)),this.snapshot()}selectValidatedPeakFromSession(){const e=Array.from(this.sessionSamples.values()).filter(i=>i.verified).sort((i,o)=>i.engineCount-o.engineCount);if(e.length===0)return{peakEngines:this.observedPeakSustainedEngines,peakWorkPerSec:this.observedPeakUsefulWorkPerSec??0,saturationCapEngines:null,headroomSuggestsHigherProbe:!1};let t=e[0],n=null;for(let i=1;i<e.length;i++){const o=e[i];o.aggregateUsefulWorkPerSec>t.aggregateUsefulWorkPerSec*1.02?t=o:o.engineCount>t.engineCount&&o.aggregateUsefulWorkPerSec<t.aggregateUsefulWorkPerSec*.95&&(n=t.engineCount)}const r=e[e.length-1],a=t.engineCount===r.engineCount&&n===null&&r.dispatchLatencyMs<this.targetInteractiveChunkMs*2.5;return{peakEngines:t.engineCount,peakWorkPerSec:t.aggregateUsefulWorkPerSec,saturationCapEngines:n,headroomSuggestsHigherProbe:a}}snapshot(){const e=this.computeWarmTarget(),t=this.ledger.snapshot(),n=1+this.readyWorkers,r=(this.primaryActive?1:0)+this.activeWorkers,a=Math.max(0,this.readyWorkers-this.activeWorkers),i=this.envelope.thermalState==="serious"||this.envelope.thermalState==="critical"||t.oomFailures>0||this.latencyBackoffCeiling!==null,o=Up({isGpuBackend:this.envelope.isGpuBackend,isFallbackAdapter:this.envelope.isFallbackAdapter,deviceName:this.envelope.deviceName,thermalState:this.envelope.thermalState,observedEmaDispatchMs:this.observedEmaPrimaryDispatchMs,currentAdaptiveBatchInsns:this.currentPrimaryBatchInsns,targetInteractiveChunkMs:this.targetInteractiveChunkMs});return{policy:this.operatingPoint==="lowline"?"lowline-energy-economy":"midpoint-elastic-highline",operatingPoint:this.operatingPoint,requestedEngines:this.requestedEngines,readyEngines:n,activeEngines:r,idleReadyWorkers:a,warmTargetEngines:e.warmTargetEngines,warmTargetWorkers:e.warmTargetWorkers,safeUsefulCeilingEngines:e.safeUsefulCeilingEngines,observedPeakSustainedEngines:Math.max(1,this.observedPeakSustainedEngines),observedPeakUsefulWorkPerSec:this.observedPeakUsefulWorkPerSec,ceilingBasis:e.ceilingBasis,matchedDeviceReceiptId:this.matchedReceipt?.id??null,isBootstrapEstimate:e.isBootstrapEstimate,thermalState:this.envelope.thermalState,pressureActive:i,allocation:t,prewarmState:this.prewarmState,primaryLatency:o,idleBackgroundLoops:0,fakeSeedWorkInstructions:0,why:e.why}}}class Vl{opts;batchSize;yieldDelayMs;abortController=null;activePromise=null;constructor(e){this.opts=e,this.batchSize=Math.max(1,Math.min(4,e.batchSize??2)),this.yieldDelayMs=Math.max(0,e.yieldDelayMs??0)}start(){if(this.activePromise)return this.activePromise;const e=new AbortController;this.abortController=e,this.opts.controller.setLiveCounts({prewarmState:"running"});const t=async()=>{let n=0;try{for(await this.yieldTurn(this.yieldDelayMs,e.signal);!e.signal.aborted;){const r=this.opts.controller.computeWarmTarget(),a=this.opts.getReadyWorkerCount();if(this.opts.controller.getOperatingPoint()==="lowline"||a>=r.warmTargetWorkers)return this.opts.controller.setLiveCounts({readyWorkers:a,prewarmState:"completed"}),this.opts.onProgress?.(this.opts.controller.snapshot()),{allocated:n,state:"completed"};if(this.opts.controller.snapshot().pressureActive)return this.opts.controller.setLiveCounts({readyWorkers:a,prewarmState:"paused-pressure"}),this.opts.onProgress?.(this.opts.controller.snapshot()),{allocated:n,state:"paused-pressure"};if(this.opts.isInteractivePrimaryBusy()){if(this.opts.controller.setLiveCounts({prewarmState:"paused-interactive"}),await this.yieldTurn(Math.max(4,this.yieldDelayMs),e.signal),e.signal.aborted)break;this.opts.controller.setLiveCounts({prewarmState:"running"});continue}const i=r.warmTargetWorkers-a,o=Math.min(this.batchSize,i);for(let c=0;c<o&&!(e.signal.aborted||this.opts.isInteractivePrimaryBusy());c++){if(!(await this.opts.allocateOneWarmWorker(e.signal)).ok)return this.opts.controller.setLiveCounts({readyWorkers:this.opts.getReadyWorkerCount(),prewarmState:e.signal.aborted?"cancelled":"paused-pressure"}),this.opts.onProgress?.(this.opts.controller.snapshot()),{allocated:n,state:e.signal.aborted?"cancelled":"paused-pressure"};n+=1,this.opts.controller.setLiveCounts({readyWorkers:this.opts.getReadyWorkerCount()})}this.opts.onProgress?.(this.opts.controller.snapshot()),await this.yieldTurn(this.yieldDelayMs,e.signal)}return this.opts.controller.setLiveCounts({readyWorkers:this.opts.getReadyWorkerCount(),prewarmState:"cancelled"}),this.opts.onProgress?.(this.opts.controller.snapshot()),{allocated:n,state:"cancelled"}}finally{this.abortController===e&&(this.abortController=null,this.activePromise=null)}};return this.activePromise=t(),this.activePromise}cancel(){this.abortController&&(this.abortController.abort(),this.opts.controller.setLiveCounts({readyWorkers:this.opts.getReadyWorkerCount(),prewarmState:"cancelled"}))}isRunning(){return this.activePromise!==null}yieldTurn(e=this.yieldDelayMs,t){return t?.aborted?Promise.resolve():new Promise(n=>{let r=!1;const a=()=>{r||(r=!0,t?.removeEventListener("abort",i),n())},i=()=>{clearTimeout(o),a()},o=setTimeout(a,e);o?.unref?.(),t?.addEventListener("abort",i,{once:!0})})}}function So(s,e){let t=s>>>0,n=e>>>0;for(;n!==0;){const r=t%n;t=n,n=r}return t>>>0}function Op(s,e,t){const n=s>>>0,r=e>>>0,a=t>>>0;return n<2||r<2||a<2?!1:So(n,r)===1&&So(n,a)===1&&So(r,a)===1}function Lp(s){const t=s>>>0&1048575;if((t&1)===0)throw new Error(`modInvPow2_20 requires odd input, got ${s}`);let n=1;for(let r=0;r<5;r++)n=Math.imul(n,2-Math.imul(t,n)>>>0)>>>0;return n&1048575}function Dp(s,e=!1){if(s.attemptRv32AlgebraicCollapse)return{eligible:!1,rejectedFamily:"arbitrary_rv32_sequential_instruction_stream",reason:"Fail-closed: arbitrary RV32 instruction streams cannot be algebraically collapsed; Stage 0 must execute real A0-contracted RV32 instructions.",appliedEligibleFamilies:[],discStateAlphabetBitsPerParticle:0};if(!Number.isInteger(s.oddStride)||s.oddStride<=0||(s.oddStride&1)===0)return{eligible:!1,rejectedFamily:"z2n_even_stride_gray",reason:`Fail-closed: Gray-stride ${s.oddStride} is not a positive odd integer (non-invertible mod 2^20).`,appliedEligibleFamilies:[],discStateAlphabetBitsPerParticle:0};const[t,n,r]=s.crtModuli;if(!Op(t,n,r))return{eligible:!1,rejectedFamily:"non_coprime_crt_moduli",reason:`Fail-closed: CRT moduli (${t}, ${n}, ${r}) are not pairwise coprime >= 2.`,appliedEligibleFamilies:[],discStateAlphabetBitsPerParticle:0};if(!Number.isInteger(s.nElements)||s.nElements<=0||(s.nElements&31)!==0)return{eligible:!1,rejectedFamily:"cross_stage_data_dependent_barrier",reason:`Fail-closed: nElements (${s.nElements}) must be a positive multiple of 32 for 32-lane bit-sliced Stage 1.`,appliedEligibleFamilies:[],discStateAlphabetBitsPerParticle:0};if(!Number.isInteger(s.fibTicks)||s.fibTicks<0)return{eligible:!1,rejectedFamily:"cross_stage_data_dependent_barrier",reason:`Fail-closed: fibTicks (${s.fibTicks}) must be a non-negative integer.`,appliedEligibleFamilies:[],discStateAlphabetBitsPerParticle:0};const a=Math.log2(t)+Math.log2(n)+Math.log2(r)+(e?Math.log2(12):0);return{eligible:!0,rejectedFamily:null,reason:null,appliedEligibleFamilies:["a0_retained_boundary_contraction","fib200_mod256_linear_recurrence","prime_crt_modular_shift","z2n_odd_stride_gray_bijection","bennett_bijective_copy_uncompute","a17_s3_12ch_phase_exchange","a18c_cross_medium_quotient_lift"],discStateAlphabetBitsPerParticle:Number(a.toFixed(3))}}const Np=2,Wp="aquarius.stacked-capacity-022.abi.v2",Xo=144,Hl=8,mu=32,Sc=5,fu=20,gu=12,ls=(1<<20)-1,Oi=7,bu=1000000000000000n,zp=1,Gp=2,qp=4,Vp=8;function Mc(s){if(typeof s=="bigint"){if(s<0n||s>0xffffffffffffffffn)throw new RangeError(`crtSteps bigint out of uint64 range: ${s.toString()}`);return s}if(!Number.isSafeInteger(s)||s<0)throw new RangeError(`crtSteps number must be a non-negative safe integer (pass BigInt for > 2^53-1), got ${s}`);return BigInt(s)}function Hp(s){return(s^s>>>1)&ls}function $p(s){let e=s&ls;return e^=e>>>1,e^=e>>>2,e^=e>>>4,e^=e>>>8,e^=e>>>16,e&ls}function Kp(s,e){return(s<<e|s>>>32-e)>>>0}function sa(s){let e=s.s>>>0;return e=(e^e<<13)>>>0,e=(e^e>>>17)>>>0,e=(e^e<<5)>>>0,s.s=e,e}function jp(s,e,t,n){const[r,a,i]=t,o=new Uint32Array(s*Hl),c=(e>>>0^2463534242)>>>0,l={s:c===0?1:c};for(let u=0;u<s;u++){o[u]=sa(l);const d=BigInt(sa(l)%(r>>>0)),_=BigInt(sa(l)%(a>>>0)),p=BigInt(sa(l)%(i>>>0)),f=n?BigInt(sa(l)%12):0n,h=d|_<<20n|p<<38n|f<<58n,g=s+u*7;o[g+0]=Number(h&0xffffffffn)>>>0,o[g+1]=Number(h>>32n&0xffffffffn)>>>0;for(let m=2;m<7;m++)o[g+m]=sa(l);o[g+6]=(o[g+6]&65535)>>>0}return o}function Da(s,e,t){const n=12*t,r=n>>>5,a=n&31;let i=s[e+r]>>>a;return a>20&&(i|=s[e+r+1]<<32-a),i&4095}function Yp(s,e,t,n,r){const a=Da(s,e,8)^t&4095,i=Da(s,e,9)^n&4095,o=Da(s,e,10)^r&4095;let c=Da(s,e,11);for(let l=0;l<12;l++){const u=a>>>l&1|(i>>>l&1)<<1|(o>>>l&1)<<2;c^=(Da(s,e,u)>>>l&1)<<l}return c&4095}function Qp(s,e){const t=e*Sc,n=s[t]>>>0,r=s[t+1]>>>0,a=s[t+2]>>>0,i=s[t+3]>>>0,o=s[t+4]>>>0;return{gray:n&ls,fib:n>>>20&4095|(a>>>24&15)<<12,reversibleMix:r,z:a&ls,vessel:a>>>20&15,rho:i&262143,phi:i>>>18|(o&63)<<14,phase12:o>>>6&4095}}function vu(s,e){let t=2166136261,n=2654435769;for(let r=0;r<e;r++){const a=r*Sc,i=s[a]>>>0,o=s[a+1]>>>0,c=s[a+2]>>>0,l=s[a+3]>>>0,u=s[a+4]>>>0;t=Math.imul(t^i,16777619)>>>0,n=Math.imul(n^o,2246822507)>>>0,t=Math.imul(t^c,16777619)>>>0,n=Math.imul(n^(l^r),3266489909)>>>0,t=Math.imul(t^u,16777619)>>>0}return`${(t>>>0).toString(16).padStart(8,"0")}${(n>>>0).toString(16).padStart(8,"0")}`}function Jp(s){let e=1,t=0,n=0,r=1,a=0,i=1,o=1,c=1,l=(s>>>0)%384;for(;l>0;){if(l&1){const f=e*a+t*o&255,h=e*i+t*c&255,g=n*a+r*o&255,m=n*i+r*c&255;e=f,t=h,n=g,r=m}const u=a*a+i*o&255,d=a*i+i*c&255,_=o*a+c*o&255,p=o*i+c*c&255;a=u,i=d,o=_,c=p,l>>>=1}return{m00:e,m01:t,m10:n,m11:r}}function Xp(s,e,t=1369960461){const n=new ArrayBuffer(Xo),r=new Uint32Array(n),a=new Float32Array(n),i=s.oddStride>>>0&ls,o=e(Oi),c=Math.imul(Oi,e(i))&ls,l=Math.imul(i,o)&ls,u=0-i&ls,d=Math.imul(Oi,e(u))&ls,_=Math.imul(u,o)&ls,[p,f,h]=s.crtModuli,[g,m,v]=s.crtDeltas??[17,29,43],M=Mc(s.crtSteps),S=Number(M&0xffffffffn)>>>0,w=Number(M>>32n&0xffffffffn)>>>0,y=BigInt(p>>>0),B=BigInt(f>>>0),x=BigInt(h>>>0),P=Number(M%y*(BigInt(g>>>0)%y)%y)>>>0,k=Number(M%B*(BigInt(m>>>0)%B)%B)>>>0,T=Number(M%x*(BigInt(v>>>0)%x)%x)>>>0,A=s.useVessel?Number(M%12n*5n%12n)>>>0:0,L=s.executionMode==="literal-reversible-network";let F=0;s.retainGeometry&&(F|=zp),s.materializeSwirl1M&&L&&(F|=Gp),s.useVessel&&(F|=qp),L&&(F|=Vp);const N=Jp(s.fibTicks);return r[0]=s.nElements>>>0,r[1]=s.nElements>>>5>>>0,r[2]=s.oddStride>>>0,r[3]=s.fibTicks>>>0,r[4]=c>>>0,r[5]=l>>>0,r[6]=d>>>0,r[7]=_>>>0,r[8]=p>>>0,r[9]=f>>>0,r[10]=h>>>0,r[11]=S,r[12]=P,r[13]=k,r[14]=T,r[15]=A,r[16]=s.payloadSeed>>>0,r[17]=1,r[18]=F>>>0,r[19]=1,a[20]=s.acousticLens?.cosPhiAc??.8660254,a[21]=s.acousticLens?.epsRadialMag??.015,a[22]=s.acousticLens?.alphaZCurv??.12,a[23]=s.acousticLens?.epsAxialShift??.002,r[24]=N.m00>>>0,r[25]=N.m01>>>0,r[26]=N.m10>>>0,r[27]=N.m11>>>0,r[28]=g>>>0,r[29]=m>>>0,r[30]=v>>>0,r[31]=t>>>0,r[32]=w,r[33]=0,r[34]=0,r[35]=0,r}function Zp(s,e,t){const n=s.nElements,[r,a,i]=s.crtModuli,[o,c,l]=s.crtDeltas??[17,29,43],u=Mc(s.crtSteps),d=BigInt(r>>>0),_=BigInt(a>>>0),p=BigInt(i>>>0),f=Number(u%d*(BigInt(o>>>0)%d)%d),h=Number(u%_*(BigInt(c>>>0)%_)%_),g=Number(u%p*(BigInt(l>>>0)%p)%p),m=s.useVessel?Number(u%12n*5n%12n):0;let v=1,M=0,S=0,w=1;const y=(s.fibTicks>>>0)%384;for(let A=0;A<y;A++){const L=v+M&255;v=M,M=L;const F=S+w&255;S=w,w=F}const B=s.payloadSeed>>>0,x=s.oddStride>>>0&ls,P=!!s.useVessel;let k=0,T=null;for(let A=0;A<n;A++){const L=n+A*7,F=e[L]>>>0,N=e[L+1]>>>0,D=(e[A]^B)>>>0,C=D&255,O=D>>>8&255,R=v*C+S*O&255,j=M*C+w*O&255,q=R|j<<8,Q=((F&1048575)+q)%r,$=(((F>>>20|(N&63)<<12)&262143)+q)%a,Z=((N>>>6&1048575)+q)%i,se=P?(N>>>26&15)%12:0,ne=(Q+f)%r,W=($+h)%a,te=(Z+g)%i,_e=P?(se+m)%12:0,fe=(te^W<<5^ne<<10^q)&ls,ce=Hp($p(fe)+x&ls),G=(Q^$<<8^Z<<16^q<<4^Math.imul(A,2654435769))>>>0,Me=(Kp((G^ce)>>>0,7)^2779077210)>>>0,We=Yp(e,L+2,ce,ne,W),ye=Qp(t,A);(ye.z!==ne||ye.rho!==W||ye.phi!==te||ye.vessel!==_e||ye.fib!==q||ye.gray!==ce||ye.reversibleMix!==Me||ye.phase12!==We)&&(k++,T||(T=`Element ${A}: got=${JSON.stringify(ye)} expected=${JSON.stringify({z:ne,rho:W,phi:te,vessel:_e,fib:q,gray:ce,reversibleMix:Me,phase12:We})}`))}return{errors:k,firstErrorDetail:T}}const _a=32,pa=20,$l=4,Kl=4,jl=24,Zo=(1<<20)*4,ec=272;function _r(s){return!Number.isFinite(s)||s<32?0:Math.floor(s/32)*32}function yu(s,e,t){const n=_r(s),r=!!t.literalMode,a=_a+pa+Kl+(r?$l:0)+(t.retainGeometry?jl:0),i=t.includeNativeCounterparts?pa*2:0,o=ec+(t.materializeSwirl1M&&r?Zo:0)+(t.includeRv32Stage0PoolBytes??0),c=o+n*a,l=t.includeNativeCounterparts?ec+n*(_a+pa):0,u=c+n*i,d=Math.max(n*_a,t.materializeSwirl1M&&r?Zo:0),_=Math.min(e.maxSingleBufferBytes,e.maxStorageBindingBytes),p=e.usableWorkingSetFraction??.65,f=Math.floor(e.totalWorkingSetBytes*p),h=d<=_,g=u<=f;return{nElements:n,aquariusBytesPerElement:a,nativeBytesPerElement:_a+pa,fixedOverheadBytes:o,largestSingleBufferBytes:d,aquariusTotalBytes:c,nativeTotalBytes:l,combinedResidentBytes:u,fitsSingleBufferLimit:h,fitsWorkingSetBudget:g,fitsAllLimits:h&&g&&n>=32}}function eh(s,e){const t=s.usableWorkingSetFraction??.65,n=Math.floor(s.totalWorkingSetBytes*t),r=Math.min(s.maxSingleBufferBytes,s.maxStorageBindingBytes),a=!!e.literalMode,i=ec+(e.materializeSwirl1M&&a?Zo:0)+(e.includeRv32Stage0PoolBytes??0),o=_a+pa+Kl+(a?$l:0)+(e.retainGeometry?jl:0)+(e.includeNativeCounterparts?pa*2:0),c=_r(Math.floor(r/_a)),l=_r(Math.floor(Math.max(0,n-i)/Math.max(1,o))),u=Math.max(32,Math.min(c,l)),d=typeof s.validatedAnchorPlateauElements=="number"&&Number.isFinite(s.validatedAnchorPlateauElements)&&s.validatedAnchorPlateauElements>=64,_=d?Math.min(u,_r(s.validatedAnchorPlateauElements)):Math.max(64,_r(Math.floor(u/8))),p=Math.max(32,_r(Math.floor(_/2))),f=new Set,h=Math.max(32,_r(Math.floor(p/2)));for(let m=h;m<=_&&(m>=32&&m<=u&&f.add(m),m!==0);m=_r(m*2));f.add(p),f.add(_);const g=Array.from(f).sort((m,v)=>m-v);return{deviceName:s.deviceName,backend:s.backend,anchorSource:d?"validated-device-anchor":"conservative-unanchored-bootstrap",hardFeasibleMaxElements:u,plateauTargetElements:_,midpointInitialElements:p,sweepLadderElements:g,midpointBudget:yu(p,s,e),plateauBudget:yu(_,s,e),idleBackgroundLoops:0,fakeSeedWorkItems:0}}const mt={MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128},th=1;function Tt(s){return Number(s.toFixed(3))}function wu(s){if(s.length===0)return 0;const e=[...s].sort((t,n)=>t-n);return e[Math.floor(e.length/2)]}function sh(s,e=1369960461){return Xp(s,Lp,e)}function nh(s){const e=new ArrayBuffer((24+s)*4),t=new Uint32Array(e),n=new Float32Array(e);for(let r=0;r<12;r++){const a=r*2*Math.PI/12;n[r*2]=8.4*Math.cos(a),n[r*2+1]=8.4*Math.sin(a)}for(let r=0;r<s;r++)t[24+r]=Math.imul(r,2654435761)+28633115>>>0;return t}class xu{device;deviceName;wgslSource;env;compileMs=0;compiled=!1;psoFusedHighline=null;psoStage1=null;psoStage234=null;psoNativeAlg=null;psoNativeBs=null;constructor(e){this.device=e.device,this.deviceName=e.deviceName,this.wgslSource=e.wgslSource;const t=e.device.limits?.maxBufferSize??268435456,n=e.device.limits?.maxStorageBufferBindingSize??134217728;this.env={deviceName:e.deviceName,backend:"webgpu",maxSingleBufferBytes:t,maxStorageBindingBytes:n,totalWorkingSetBytes:e.totalWorkingSetBytes??Math.max(t*2,1073741824),validatedAnchorPlateauElements:e.validatedAnchorPlateauElements??null}}planMidpoint(e){return eh(this.env,{retainGeometry:!!e.retainGeometry,materializeSwirl1M:!!e.materializeSwirl1M,includeNativeCounterparts:e.runNativeCounterparts!==!1,literalMode:e.executionMode==="literal-reversible-network"})}ensureCompiled(){if(this.compiled)return;const e=performance.now(),t=this.device.createShaderModule({code:this.wgslSource,label:"aquarius-stacked-capacity-022-wgsl-v2"});this.psoFusedHighline=this.device.createComputePipeline({layout:"auto",compute:{module:t,entryPoint:"stacked_aquarius_fused_highline_main"},label:"stacked_aquarius_fused_highline"}),this.psoStage1=this.device.createComputePipeline({layout:"auto",compute:{module:t,entryPoint:"stacked_stage1_fib200_lut3_main"},label:"stacked_stage1_fib200_lut3"}),this.psoStage234=this.device.createComputePipeline({layout:"auto",compute:{module:t,entryPoint:"stacked_stage234_aquarius_main"},label:"stacked_stage234_aquarius"}),this.psoNativeAlg=this.device.createComputePipeline({layout:"auto",compute:{module:t,entryPoint:"stacked_native_algebraic_main"},label:"stacked_native_algebraic"}),this.psoNativeBs=this.device.createComputePipeline({layout:"auto",compute:{module:t,entryPoint:"stacked_native_bitsliced_main"},label:"stacked_native_bitsliced"}),this.compileMs=performance.now()-e,this.compiled=!0}async readBufferU32(e,t){const n=this.device.createBuffer({size:t,usage:mt.COPY_DST|mt.MAP_READ,label:"stacked_readback_stage"});try{const r=this.device.createCommandEncoder({label:"stacked_readback_copy"});r.copyBufferToBuffer(e,0,n,0,t),this.device.queue.submit([r.finish()]),await this.device.queue.onSubmittedWorkDone(),await n.mapAsync(th,0,t);const a=new Uint32Array(n.getMappedRange(0,t).slice(0));return n.unmap(),a}finally{n.destroy()}}async execute(e){if(!e.confirmGpuCoordinated)throw new Error("Refusing uncoordinated WebGPU stacked-capacity dispatch: set residentGpuConfig.confirmGpuCoordinated=true after supervisor coordinates GPU availability.");const t=Mc(e.crtSteps),n=Dp({oddStride:e.oddStride,crtModuli:e.crtModuli,fibTicks:e.fibTicks,nElements:e.nElements},!!e.useVessel);if(!n.eligible)throw new Error(n.reason??"Ineligible stacked composition configuration");const r=e.nElements,a=r*Hl;if(e.payloadWords&&e.payloadWords.length!==a)throw new Error(`ABI v2 payloadWords length mismatch: expected ${a} u32 words (32 B/element), got ${e.payloadWords.length}`);const i=e.executionMode??"fused-common-spine",o=i==="literal-reversible-network";this.ensureCompiled();const c=r>>>5,l=!!e.productionSinglePass||e.warmIters===0,u=l?0:Math.max(1,e.warmIters??3),d=!!e.retainGeometry,_=!!e.materializeSwirl1M&&o,p=l?!!e.runNativeCounterparts:e.runNativeCounterparts!==!1,f=this.planMidpoint(e),h=performance.now(),g=Xo,m=r*mu,v=o?r*4:4,M=(24+r)*4,S=_?(1<<20)*4:4,w=d?r*6*4:24,y=r*fu,B=32,x=this.device.createBuffer({size:g,usage:mt.UNIFORM|mt.COPY_DST,label:"stacked_desc_v2_144b"}),P=this.device.createBuffer({size:m,usage:mt.STORAGE|mt.COPY_DST,label:"stacked_payload_v2_32b"}),k=this.device.createBuffer({size:v,usage:mt.STORAGE|mt.COPY_SRC,label:"stacked_fib_ab"}),T=this.device.createBuffer({size:M,usage:mt.STORAGE|mt.COPY_DST,label:"stacked_pb_vring"}),A=this.device.createBuffer({size:S,usage:mt.STORAGE|mt.COPY_DST,label:"stacked_m1_table"}),L=this.device.createBuffer({size:w,usage:mt.STORAGE|mt.COPY_SRC,label:"stacked_coords_obs6"}),F=this.device.createBuffer({size:y,usage:mt.STORAGE|mt.COPY_SRC,label:"stacked_out_aquarius_20b"}),N=this.device.createBuffer({size:B,usage:mt.STORAGE|mt.COPY_DST|mt.COPY_SRC,label:"stacked_audit"}),D=p?this.device.createBuffer({size:y,usage:mt.STORAGE|mt.COPY_SRC,label:"stacked_out_native_alg_20b"}):null,C=p?this.device.createBuffer({size:y,usage:mt.STORAGE|mt.COPY_SRC,label:"stacked_out_native_bs_20b"}):null,O=performance.now()-h;try{const R=performance.now(),j=sh(e),q=e.payloadWords??jp(r,e.payloadSeed,e.crtModuli,!!e.useVessel),Q=nh(r),$=new Uint32Array(8);if(this.device.queue.writeBuffer(x,0,j),this.device.queue.writeBuffer(P,0,q),this.device.queue.writeBuffer(T,0,Q),this.device.queue.writeBuffer(N,0,$),_){const rt=new Uint32Array(1048576);for(let _t=0;_t<1<<20;_t++)rt[_t]=_t+Oi&ls;this.device.queue.writeBuffer(A,0,rt)}else this.device.queue.writeBuffer(A,0,new Uint32Array([0]));const Z=performance.now()-R,se=this.device.createBindGroup({layout:this.psoFusedHighline.getBindGroupLayout(0),label:"bg_fused_highline",entries:[{binding:0,resource:{buffer:x}},{binding:1,resource:{buffer:P}},{binding:3,resource:{buffer:T}},{binding:5,resource:{buffer:L}},{binding:6,resource:{buffer:F}},{binding:7,resource:{buffer:N}}]}),ne=o?this.device.createBindGroup({layout:this.psoStage1.getBindGroupLayout(0),label:"bg_stage1",entries:[{binding:0,resource:{buffer:x}},{binding:1,resource:{buffer:P}},{binding:2,resource:{buffer:k}}]}):null,W=o?this.device.createBindGroup({layout:this.psoStage234.getBindGroupLayout(0),label:"bg_stage234",entries:[{binding:0,resource:{buffer:x}},{binding:1,resource:{buffer:P}},{binding:2,resource:{buffer:k}},{binding:3,resource:{buffer:T}},{binding:4,resource:{buffer:A}},{binding:5,resource:{buffer:L}},{binding:6,resource:{buffer:F}},{binding:7,resource:{buffer:N}}]}):null,te=Math.ceil(c/256),_e=Math.ceil(r/256),fe=async()=>{this.device.queue.writeBuffer(N,0,$);const rt=performance.now(),_t=this.device.createCommandEncoder({label:"aquarius_stacked_resident_cmd"});if(o){const vt=_t.beginComputePass();vt.setPipeline(this.psoStage1),vt.setBindGroup(0,ne),vt.dispatchWorkgroups(te,1,1),vt.end();const Ps=_t.beginComputePass();Ps.setPipeline(this.psoStage234),Ps.setBindGroup(0,W),Ps.dispatchWorkgroups(_e,1,1),Ps.end()}else{const vt=_t.beginComputePass();vt.setPipeline(this.psoFusedHighline),vt.setBindGroup(0,se),vt.dispatchWorkgroups(_e,1,1),vt.end()}return this.device.queue.submit([_t.finish()]),await this.device.queue.onSubmittedWorkDone(),performance.now()-rt},ce=await fe(),G=[];for(let rt=0;rt<u;rt++)G.push(await fe());const Me=G.length>0?G.reduce((rt,_t)=>rt+_t,0)/G.length:ce,We=G.length>0?wu(G):ce,ye=performance.now(),tt=await this.readBufferU32(F,y),$e=await this.readBufferU32(N,B),Pt=performance.now()-ye,ss=performance.now(),It=vu(tt,r),At=Zp(e,q,tt),zt=performance.now()-ss,Yt=g+m+v+M+S+w+y+B,Qt={shaderCompileMs:Tt(this.compileMs),bufferAllocMs:Tt(O),hostToDeviceMs:Tt(Z),coldGpuDispatchMs:Tt(ce),warmGpuMeanMs:Tt(Me),warmGpuMedianMs:Tt(We),deviceToHostMs:Tt(Pt),verifyMs:Tt(zt),coldTotalChargedMs:Tt(this.compileMs+O+Z+ce+Pt+zt)},dt=async(rt,_t,vt,Ps)=>{const tr=this.device.createBindGroup({layout:_t.getBindGroupLayout(0),label:`bg_${rt}`,entries:[{binding:0,resource:{buffer:x}},{binding:1,resource:{buffer:P}},{binding:6,resource:{buffer:vt}},{binding:7,resource:{buffer:N}}]}),ns=async()=>{const gt=performance.now(),Ut=this.device.createCommandEncoder({label:`cmd_${rt}`}),yn=Ut.beginComputePass();return yn.setPipeline(_t),yn.setBindGroup(0,tr),yn.dispatchWorkgroups(Ps,1,1),yn.end(),this.device.queue.submit([Ut.finish()]),await this.device.queue.onSubmittedWorkDone(),performance.now()-gt},ps=await ns(),Ws=[];for(let gt=0;gt<u;gt++)Ws.push(await ns());const on=Ws.reduce((gt,Ut)=>gt+Ut,0)/Ws.length,Xt=wu(Ws),hs=performance.now(),ms=await this.readBufferU32(vt,y),rs=performance.now()-hs,As=performance.now();let Vt=0;const Rt=r*Sc;for(let gt=0;gt<Rt;gt++)ms[gt]!==tt[gt]&&Vt++;const Un=vu(ms,r),vn=performance.now()-As,fs=this.compileMs+O+Z+ps+rs+vn,Bs=g+m+y+B;return{implementation:rt,exactOutputContractMatched:Vt===0&&Un===It,mismatchesVsAquarius:Vt,outputDigest64:Un,timings:{shaderCompileMs:Tt(this.compileMs),bufferAllocMs:Tt(O),hostToDeviceMs:Tt(Z),coldGpuDispatchMs:Tt(ps),warmGpuMeanMs:Tt(on),warmGpuMedianMs:Tt(Xt),deviceToHostMs:Tt(rs),verifyMs:Tt(vn),coldTotalChargedMs:Tt(fs)},residentGpuBytes:Bs,bytesPerElement:Number((Bs/r).toFixed(2)),warmWallRatioVsAquarius:We>0?Tt(Xt/We):null,coldWallRatioVsAquarius:Qt.coldTotalChargedMs>0?Tt(fs/Qt.coldTotalChargedMs):null}},Bt=p&&D?await dt("native-gpu-algebraic-fib-mat2-mod256",this.psoNativeAlg,D,_e):null,Ms=p&&C?await dt("native-gpu-bitsliced-ripple-adder",this.psoNativeBs,C,te):null,Jt=$e[0]>>>0,bn=$e[1]>>>0,rn=$e[2]>>>0,an=$e[3]>>>0,Ns=$e[4]>>>0,nt=At.errors===0&&Jt===0&&bn===0&&rn===0&&an===0&&Ns===0&&(!Bt||Bt.exactOutputContractMatched)&&(!Ms||Ms.exactOutputContractMatched);return{schema:Wp,abiVersion:Np,descriptorBytes:Xo,inputBytesPerElement:mu,outputBytesPerElement:fu,independentPhaseChannels:gu,executionMode:i,guestExecutionSource:"host-encoded-descriptor",backend:"webgpu-resident-gpu",deviceName:this.deviceName,gpuExecuted:!0,allPassed:nt,unrelatedRatiosMultiplied:!1,researchTargetNote:"10^14 remains a research target, not a measured hardware speedup ratio",energyJoules:null,eligibility:n,appliedCommutationFamilies:n.appliedEligibleFamilies,nElements:r,oddStride:e.oddStride,fibTicks:e.fibTicks,crtModuli:e.crtModuli,crtSteps:t.toString(),retainGeometry:d,materializeSwirl1M:_,useVessel:!!e.useVessel,singleCommandSubmissionZeroHostRoundtrips:!0,rv32Stage0:{executedOnDevice:!1,guestExecutionSource:"host-encoded-descriptor",paramWords:0,instructions:0,cycles:0,x10Stride:null,x11SentinelHex:null,uartOutput:"",sysconHex:null,upperRamGrowth16To32MiBOk:null},aquariusTimings:Qt,aquariusResidentGpuBytes:Yt,aquariusBytesPerElement:Number((Yt/r).toFixed(2)),parity:{outputDigest64:It,independentFullStateErrors:At.errors,discRoundtripErrors:Jt,m1InverseErrors:bn,crtInverseErrors:rn,bennettUncomputeErrors:an,a10AuditErrors:Ns,discardedBits:0,retainedAncillaBits:0},nativeAlgebraic:Bt,nativeBitsliced:Ms,midpointPlan:f,outputWords:tt,separateStructuralAndDepthCounts:{discStateAlphabetBitsPerParticle:n.discStateAlphabetBitsPerParticle,independentPhaseChannels:gu,m1LogicalTransitionsPerSweep:e.oddStride,crtComposedSteps:t.toString(),fib200Lut3OpsPerWordTick:16,fib200RawNandsPerTick:464,rv32BarriersPerCycleContracted:33,rv32BarriersPerCycleRaw:503,logicalDepthIsNotHardwareSpeedup:!0}}}finally{x.destroy(),P.destroy(),k.destroy(),T.destroy(),A.destroy(),L.destroy(),F.destroy(),N.destroy(),D?.destroy(),C?.destroy()}}}const E=Math.fround,jt=Object.freeze({TAU_F:E(6.283185307179586),PI_F:E(3.141592653589793),HALF_PI_F:E(1.5707963267948966),INV_TAU_F:E(.15915494309189535),R_VESSEL_F:E(1.6),INV_R_VESSEL2_F:E(1/(1.6*1.6)),H_VESSEL_F:E(.96),INV_H_VESSEL_F:E(1/.96),R_RING_F:E(8.4),DT_TAU_F:E(1/30*2.4),SWIRL_TURN_DT_F:E(Math.PI/6*(1/30*2.4)/(2*Math.PI)),TABLE_W:2048,INV_TAU_TAB_F:E(.15915494309189535*2048)}),xs=Object.freeze({A_MIN:E(.12),A_MAX:E(.4),TWO32_F:E(4294967296),TAU_OVER_2_32_F:E(1462918119976564e-24),TAN15_F:E(.2679491924311227),TAN75_F:E(3.732050807568877),INV_AUX_SCALE_F:E(1/65536),W_HALF:1024,SWIRL_U32_DT:28633115});function de(s,e,t){return E(E(s)*E(e)+E(t))}function ya(s){const e=Math.floor(s),t=s-e;return t>.5?e+1:t<.5||e%2===0?e:e+1}function Su(s){const e=s>>>15&1,t=s>>>10&31,n=s&1023;let r;return t===0?r=n===0?0:n/1024*Math.pow(2,-14):t===31?r=n===0?1/0:NaN:r=(1+n/1024)*Math.pow(2,t-15),E(e?-r:r)}function na(s,e){const t=new ArrayBuffer(s.byteLength);return new Uint8Array(t).set(s),new e(t)}function rh(s){const e=s.manifest,t={shellA:new Float32Array(e.pass_d.shell_a),shellInvA:new Float32Array(e.pass_d.shell_inv_a),shellOmTdt:new Float32Array(e.pass_d.shell_om_tdt),vesselCos:new Float32Array(e.pass_d.vessel_cos),vesselSin:new Float32Array(e.pass_d.vessel_sin),sigPsi:na(s.passDSigPsi,Float32Array),sigLam:na(s.passDSigLam,Float32Array),tabThF2:na(s.passDTabThF2,Float32Array),tabPsiTF2:na(s.passDTabPsiTF2,Float32Array)},n={tabThU32:na(s.passHTabTh,Uint32Array),tabPsiU32:na(s.passHTabPsi,Uint32Array),polyOm:new Float32Array(e.pass_h.poly_om),rParams:new Float32Array(e.pass_h.r_params),scales:new Float32Array(e.pass_h.scales),vXring:new Float32Array(e.pass_h.v_xring),vYring:new Float32Array(e.pass_h.v_yring)};return{manifest:e,passD:t,passH:n}}function ah(s,e,t){const n=E(t*2048),r=Math.floor(n),a=(r|0)&2047,i=E(n-r),o=e+(a<<1);return de(i,s[o+1],s[o])}function Mu(s,e){const t=Math.abs(e),n=Math.abs(s),r=Math.max(t,n),a=Math.min(t,n),i=E(a/r),o=E(i*i);let c=de(E(.0208351),o,E(-.085133));return c=de(c,o,E(.180141)),c=de(c,o,E(-.3302995)),c=de(c,o,E(.999866)),c=E(c*i),n>t&&(c=E(jt.HALF_PI_F-c)),e<0&&(c=E(jt.PI_F-c)),s<0&&(c=E(jt.TAU_F-c)),c}function ih(s,e,t){const n=s.shellA[e],r=s.shellInvA[e],a=s.vesselCos[t],i=s.vesselSin[t];return{shell:e,vessel:t,shellOffset:e*2048*2,aVal:n,invA:r,halfInvA:E(.5*r),invHInvA:E(jt.INV_H_VESSEL_F*r),omTdt:s.shellOmTdt[e],cn:a,snp:i,xRing:E(a*jt.R_RING_F),yRing:E(i*jt.R_RING_F)}}function Pu(s,e,t,n,r,a,i,o,c){const l=E(1/e),u=e-1,d=s&u,_=s>>>t&u,p=E(de(d,l,n)+a),f=ah(c.tabThF2,o.shellOffset,p),h=E(Math.sin(f)),g=E(Math.cos(f)),m=Math.max(de(E(-o.aVal),g,E(.5)),E(1e-6)),v=E(1/Math.sqrt(m)),M=E(m*v),S=E(E(o.aVal*h)*v);let w=E(de(_,l,r)+i);w=E(w-Math.floor(w));const y=E(w*jt.TAU_F),B=E(Math.sin(y)),x=E(Math.cos(y)),P=E(M*jt.R_VESSEL_F),k=E(P*B),T=E(P*x),A=E(S*jt.H_VESSEL_F),L=de(k,o.cn,de(E(-T),o.snp,o.xRing)),F=de(k,o.snp,de(T,o.cn,o.yRing));return{xw:L,yw:F,zl:A}}function Au(s,e,t,n,r,a,i,o,c){const l=E(s.xw-o.xRing),u=E(s.yw-o.yRing),d=de(l,o.cn,E(u*o.snp)),_=de(E(-l),o.snp,E(u*o.cn)),p=E(Mu(d,_)*jt.INV_TAU_F),f=E(p-E(r+i)),h=E(f-Math.floor(f));let g=ya(E(h*e));g>=e&&(g=0);const m=E(de(d,d,E(_*_))*jt.INV_R_VESSEL2_F),v=Math.max(m,E(1e-6)),M=E(v*E(1/Math.sqrt(v))),S=de(E(-m),o.invA,o.halfInvA),w=E(E(s.zl*M)*o.invHInvA),y=Mu(w,S),B=E(y*jt.INV_TAU_TAB_F),x=Math.floor(B),P=(x|0)&2047,k=o.shellOffset+(P<<1),T=de(E(B-x),c.tabPsiTF2[k+1],c.tabPsiTF2[k]),A=E(T-E(n+a)),L=E(A-Math.floor(A));let F=ya(E(L*e));return F>=e&&(F=0),(F|0|(g|0)<<t)>>>0}function Yl(s,e={}){const t=e.shell??0,n=e.vessel??0,r=e.mode??"coordinate",a=ih(s,t,n),i={sharedTableBytes:2*2048*8,sharedConstantBytes:1756,residentBytesPerParticle:r==="coordinate"?12:10,temporaryCoordBytesPerParticle:12,logicalBitsPerParticle:16,usableIntegerBitsPerParticle:16},o=(c,l)=>{const u=(c*2+l)%200;return{pb:s.sigPsi[u],lb:s.sigLam[u]}};return{family:"pass_d",mode:r,bitsPerParticle:16,particlesPerWord32:2,footprint:i,encodeWord32(c,l,u){const d=E(u%900+1);let _=E(d*a.omTdt);_=E(_-Math.floor(_));let p=E(d*jt.SWIRL_TURN_DT_F);p=E(p-Math.floor(p));const f=o(l,0),h=o(l,1),g=Pu(c&65535,256,8,f.pb,f.lb,_,p,a,s),m=Pu(c>>>16&65535,256,8,h.pb,h.lb,_,p,a,s);return new Float32Array([g.xw,g.yw,g.zl,m.xw,m.yw,m.zl])},decodeWord32(c,l,u){const d=E(u%900+1);let _=E(d*a.omTdt);_=E(_-Math.floor(_));let p=E(d*jt.SWIRL_TURN_DT_F);p=E(p-Math.floor(p));const f=o(l,0),h=o(l,1),g=Au({xw:c[0],yw:c[1],zl:c[2]},256,8,f.pb,f.lb,_,p,a,s),m=Au({xw:c[3],yw:c[4],zl:c[5]},256,8,h.pb,h.lb,_,p,a,s);return(g&65535|(m&65535)<<16)>>>0},roundtripWord32(c,l,u){const d=this.encodeWord32(c,l,u);return{word:this.decodeWord32(d,l,u),coords:d}}}}const Ql=new Uint32Array(1),oh=new Float32Array(Ql.buffer);function xi(s){return Ql[0]=s,oh[0]}function tc(s){const e=E(1/Math.sqrt(s));return de(e,de(E(-.5*s),E(e*e),E(.5)),e)}function Bu(s){const e=s>>>0,t=e+536870912>>>0>>>30,n=e-(t<<30>>>0)|0,r=E(E(n)*xs.TAU_OVER_2_32_F),a=E(r*r);let i=de(E(-.0001950396313),a,E(.00833203633));i=de(i,a,E(-.1666665069)),i=E(de(i,a,E(.9999999969))*r);let o=de(E(2437988041e-14),a,E(-.001388661913));o=de(o,a,E(.04166661575)),o=de(o,a,E(-.5)),o=de(o,a,E(1));let c=t&1?o:i,l=t&1?E(-i):o;return t&2&&(c=E(-c),l=E(-l)),{sn:c,cs:l}}function Ru(s,e,t){const n=Math.abs(e),r=Math.abs(s),a=E(Math.min(n,r)*t),i=E(a*a);let o=de(E(76532584),i,E(-64286768));o=de(o,i,E(53474572)),o=de(o,i,E(10819406)),o=de(o,i,E(31878898)),o=de(o,i,E(51177488)),o=de(o,i,E(113929776)),o=de(o,i,E(683565248));let c=(ya(E(o*a))|0)>>>0;return r>n&&(c=1073741824-c>>>0),e<0&&(c=2147483648-c>>>0),s<0&&(c=0-c>>>0),c}function Jl(s,e){const t=Math.abs(s),n=Math.abs(e),r=(n>=E(xs.TAN15_F*t)?1:0)+(n>=t?1:0)+(n>=E(xs.TAN75_F*t)?1:0);return s>=0?e>=0?r:r===0?0:12-r:e>=0?6-r:6+r}function Xl(s,e){let t=s[0];return t=de(t,e,s[1]),t=de(t,e,s[2]),t=de(t,e,s[3]),t=de(t,e,s[4]),(ya(t)|0)>>>0}function Zl(s,e,t,n,r){const a=n?r.tabPsiU32:r.tabThU32,i=n?5:0,o=s>>>31!==0,c=(s^(s|0)>>31)>>>0,l=c>>>21,u=l+1&1023,d=E((c&2097151)*(1/2097152)),_=(l&1)!==0,p=l<<2,f=u<<2,h=xi(a[p]),g=xi(a[p+1]),m=xi(a[f]),v=xi(a[f+1]),M=a[p+2]<<16>>16,S=(a[p+2]|0)>>16,w=a[f+2]<<16>>16,y=(a[f+2]|0)>>16,B=Su(a[p+3]&65535),x=Su(a[f+3]&65535),P=_?a[f+3]:a[p+3],k=_?a[p+3]:a[f+3],T=P<<8>>24,A=(P|0)>>24,L=k<<8>>24,F=E(T*r.scales[i+2]),N=E(A*r.scales[i+3]),D=E(L*r.scales[i+4]),C=de(E(d*E(d-1)),D,de(d,E(m-h),h)),O=de(d,E(v-g),g),R=E(de(d,E(w-M),E(M))*r.scales[i+0]),j=E(de(d,E(y-S),E(S))*r.scales[i+1]),q=E(de(d,E(x-B),B)*E(65536)),Q=E(2*e),$=de(Q,N,F),Z=de(Q,$,E(q-N)),se=de(Q,Z,E(j-$)),ne=de(Q,se,E(R-Z)),W=de(Q,ne,E(O-se)),te=E(de(e,W,E(C-ne))*t);return ya(o?E(-te):te)|0}function Eu(s,e,t,n,r,a){const{bp:i,bl:o,ks:c,useVessel:l}=r,u=E((xs.A_MAX-xs.A_MIN)/(c-1)),d=de(s.sh,u,xs.A_MIN),_=E(.5-d),p=E(1/Math.sqrt(_)),f=E(E(E(_*p)-a.rParams[0])*a.rParams[1]),h=Xl(a.polyOm,f),g=e+Math.imul(n,h)+(s.kp<<32-i>>>0)>>>0,m=t+Math.imul(n,xs.SWIRL_U32_DT)+(s.kl<<32-o>>>0)>>>0,v=g+Zl(g,f,E(d*p),!1,a)>>>0,M=Bu(v),S=Bu(m),w=E(E(-d)*M.cs),y=de(E(-d),M.cs,E(-w)),B=E(.5+w),x=E(E(E(.5-B)+w)+y),P=tc(B),k=E(B*P),T=E(E(.5*P)*E(de(E(-k),k,B)+x));return{xv:de(k,S.sn,E(T*S.sn)),yv:de(k,S.cs,E(T*S.cs)),zv:E(E(d*M.sn)*P),xr:l?a.vXring[s.sec]:E(0),yr:l?a.vYring[s.sec]:E(0)}}function Si(s,e,t,n,r,a){const{bp:i,bl:o,ks:c,useVessel:l}=r,u=E((xs.A_MAX-xs.A_MIN)/(c-1)),d=E((c-1)/(xs.A_MAX-xs.A_MIN)),_=E(-xs.A_MIN*d),p=32-i,f=32-o,h=1<<31-i>>>0,g=1<<31-o>>>0,m=(1<<i)-1>>>0,v=(1<<o)-1>>>0,M=E(s.xv*s.xv),S=de(s.xv,s.xv,E(-M)),w=E(s.yv*s.yv),y=de(s.yv,s.yv,E(-w)),B=Math.max(M,w),x=Math.min(M,w),P=E(B+x),k=E(E(x-E(P-B))+E(S+y)),T=E(.5-P),A=E(E(E(.5-T)-P)-k),L=E(T+A),F=E(A-E(L-T)),N=E(P+k),D=E(s.zv*s.zv),C=de(L,L,de(E(2*L),F,de(k,D,E(P*D)))),O=tc(N),R=tc(C),j=E(s.zv*E(N*O)),q=E(C*R),Q=de(E(.5*R),de(E(-q),q,C),q);let $=ya(de(Q,d,_));$<0?$=0:$>=c&&($=c-1);const Z=Ru(s.xv,s.yv,O),se=t+Math.imul(n,xs.SWIRL_U32_DT)>>>0,ne=Z-se+g>>>0>>>f&v,W=Ru(j,L,R),te=de($,u,xs.A_MIN),_e=E(.5-te),fe=E(1/Math.sqrt(_e)),ce=E(E(E(_e*fe)-a.rParams[0])*a.rParams[1]),G=W+Zl(W,ce,E(te*fe),!0,a)>>>0,Me=Xl(a.polyOm,ce),We=G-(e+Math.imul(n,Me)>>>0)+h>>>0>>>p&m,ye=l?Jl(s.xr,s.yr):0;return{kp:We,kl:ne,sh:$,sec:ye}}function ed(s,e={}){const t=e.bp??18,n=e.bl??20,r=e.ks??65536,a=e.useVessel??!0,i=e.mode??"coordinate",o={bp:t,bl:n,ks:r,useVessel:a},c=Math.log2(r),l=t+n+c+(a?Math.log2(12):0),u={sharedTableBytes:32768,sharedConstantBytes:164,residentBytesPerParticle:i==="coordinate"?a?20:12:16,temporaryCoordBytesPerParticle:a?20:12,logicalBitsPerParticle:l,usableIntegerBitsPerParticle:t+n+Math.floor(c)},d=m=>({pbU:Math.imul(m+1>>>0,2654435761)>>>0,lbU:Math.imul(m+1>>>0,2246822519)>>>0}),_=t>=18&&n>=20&&r>=32768&&a,p=t>=18&&n>=20&&r>=1024&&!a,f=_?7:p?6:4,h=f*8;return{family:"pass_h",mode:i,bitsPerParticle:l,particlesPerWord32:1,payloadBytesPerParticle:f,payloadBitsPerParticle:h,packingMode:_?"full-state-56bit-7byte":p?"full-state-48bit-6byte":"word32-legacy",footprint:u,encodeWord32(m,v,M,S=0,w=0){const{pbU:y,lbU:B}=d(v),x={kp:m&65535,kl:m>>>16&65535,sh:S&r-1,sec:a?(w%12+12)%12:0},P=Eu(x,y,B,M%900+1,o,s);return a?new Float32Array([P.xv,P.yv,P.zv,P.xr,P.yr]):new Float32Array([P.xv,P.yv,P.zv])},decodeWord32(m,v,M){const{pbU:S,lbU:w}=d(v),y={xv:m[0],yv:m[1],zv:m[2],xr:a?m[3]:E(0),yr:a?m[4]:E(0)},B=Si(y,S,w,M%900+1,o,s);return(B.kp&65535|(B.kl&65535)<<16)>>>0},encodeFullStateInto(m,v,M,S,w,y=0,B=0){const{pbU:x,lbU:P}=d(M),k=m>>>0,T=v>>>0;let A;_?A={kp:k&262143,kl:(k>>>18|(T&63)<<14)&1048575,sh:(T>>>6&32767|(r>=65536?(B&1)<<15:0))&r-1,sec:T>>>21&7}:p?A={kp:k&262143,kl:(k>>>18|(T&63)<<14)&1048575,sh:(T>>>6&1023|(B&63)<<10)&r-1,sec:0}:A={kp:k&65535,kl:k>>>16&65535,sh:B&r-1,sec:0};const L=Eu(A,x,P,S%900+1,o,s);w[y]=L.xv,w[y+1]=L.yv,w[y+2]=L.zv,a&&(w[y+3]=L.xr,w[y+4]=L.yr)},decodeFullStateFrom(m,v,M,S,w){const{pbU:y,lbU:B}=d(M),x={xv:m[v],yv:m[v+1],zv:m[v+2],xr:a?m[v+3]:E(0),yr:a?m[v+4]:E(0)},P=Si(x,y,B,S%900+1,o,s);return _?(w[0]=(P.kp&262143|(P.kl&16383)<<18)>>>0,w[1]=(P.kl>>>14&63|(P.sh&32767)<<6|(P.sec&7)<<21)>>>0,w.length>=3&&(w[2]=P.sh>>>15&1)):p?(w[0]=(P.kp&262143|(P.kl&16383)<<18)>>>0,w[1]=(P.kl>>>14&63|(P.sh&1023)<<6)>>>0,w.length>=3&&(w[2]=P.sh>>>10&63)):(w[0]=(P.kp&65535|(P.kl&65535)<<16)>>>0,w[1]=0,w.length>=3&&(w[2]=P.sh)),w},decodeRawFieldsFrom(m,v,M,S){const{pbU:w,lbU:y}=d(M),B={xv:m[v],yv:m[v+1],zv:m[v+2],xr:a?m[v+3]:E(0),yr:a?m[v+4]:E(0)};return Si(B,w,y,S%900+1,o,s)},decodeFull(m,v,M){const{pbU:S,lbU:w}=d(v),y={xv:m[0],yv:m[1],zv:m[2],xr:a?m[3]:E(0),yr:a?m[4]:E(0)},B=Si(y,S,w,M%900+1,o,s);return{word32:(B.kp&65535|(B.kl&65535)<<16)>>>0,auxTag:B.sh,sec:B.sec,kp:B.kp,kl:B.kl,sh:B.sh}},roundtripWord32(m,v,M,S=0,w=0){const y=this.encodeWord32(m,v,M,S,w);return{word:this.decodeWord32(y,v,M),coords:y}}}}function ku(s,e=20){if((s&1)===0)throw new RangeError("Stride must be odd for Z/2^n bijection");const t=(1<<e)-1>>>0;let n=1;for(let r=0;r<5;r++)n=Math.imul(n,2-Math.imul(s,n)>>>0)>>>0;return(n&t)>>>0}function Tu(s){return(s>>>0^s>>>0>>>1)>>>0}function Cu(s,e=20){let t=s>>>0;for(let n=1;n<e;n<<=1)t=(t^t>>>n)>>>0;return(t&(1<<e)-1>>>0)>>>0}function td(s,e=20,t=7){const n=(1<<e)-1>>>0,r=ku(s>>>0,e),a=ku(t>>>0,e),i=(Math.imul(t>>>0,r)&n)>>>0,o=(Math.imul(s>>>0,a)&n)>>>0,c=u=>(u+t&n)>>>0,l=u=>(u-t&n)>>>0;return{nBits:e,mask:n,physicalStride:t,logicalStride:s>>>0,encMul:i,decMul:o,composeSingleSweep(u,d=c){const _=(Math.imul(Cu(u,e),i)&n)>>>0,p=d(_)&n;return Tu((Math.imul(o,p)&n)>>>0)},invert(u,d=l){const _=(Math.imul(Cu(u,e),i)&n)>>>0,p=d(_)&n;return Tu((Math.imul(o,p)&n)>>>0)}}}const oe={MAP_READ:1,MAP_WRITE:2,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128},Fu=1,Ft=4,Iu="aquarius.runtime.v1",Lt=2147483648,ys=1024,Mo=10,Na=4096,mn=51,Uu=32032,sd=448,Ou=sd*32,Po=sd*4+20,Ao=1001*4+20,Wa=503,ch=0,Lu=1,Du=2,uh=3,lh=4,dh=5,_h=24,ph=28,Pc=136,nd=208,rd=80,ad=68,Xs=ad*4,ur=113,hh=0,mh=4,fh=7,gh=8,Bo=9,Nu=10,Ro=11,ra=12,Wu=13,bh=18,zu=21,Gu=22,vh=23,yh=27,wh=28,xh=29,qu=30,Mi=32,Sh=34,Mh=36,Ph=38,Ah=40,Bh=42,Rh=44,Eh=46,kh=48,Th=50,Ch=52,Fh=54,Ih=56,Uh=58,Vu=60,Oh=66,Lh=/(?:^|[\r\n])(?:~|\/) # /,Dh=/(?:^|[\r\n])(?:~|\/) # $|(?:^|[\r\n])\$ $/,Xa=1<<20;function sc(s,e){const t=(s?.description??"").trim(),n=[s?.vendor,s?.architecture,s?.device].map(a=>(a??"").trim()).filter(Boolean),r=t||(n.length>0?n.join(" "):"WebGPU Adapter");return e?`${r} (fallback adapter)`:r}function id(s,e){if(typeof s.isFallbackAdapter=="boolean")return s.isFallbackAdapter;if(typeof e?.isFallbackAdapter=="boolean")return e.isFallbackAdapter;const t=(e?.architecture??"").toLowerCase(),n=(e?.description??"").toLowerCase();return t.includes("swiftshader")||n.includes("swiftshader")||n.includes("llvmpipe")}function od(s){if(!s||typeof s!="object")return!1;const e=s;return typeof e.createBuffer=="function"&&typeof e.createShaderModule=="function"&&typeof e.createCommandEncoder=="function"&&typeof e.queue?.submit=="function"&&typeof e.queue?.writeBuffer=="function"}let mr=null;async function Nh(s,e){if(mr&&(!mr.isFallback||e))return mr;const t=async i=>{for(let o=0;o<3;o++){try{const c=await s.requestAdapter(i);if(c)return c}catch{}o<2&&await new Promise(c=>setTimeout(c,150))}return null};let n=null;if(mr||(n=await t({powerPreference:"high-performance"})),!n&&e&&(n=await t({forceFallbackAdapter:!0})),!n)return mr;let r=n.info;if((!r||!r.description&&!r.vendor&&!r.architecture)&&n.requestAdapterInfo)try{r=await n.requestAdapterInfo()}catch{}const a={info:r,isFallback:id(n,r),limits:n.limits??{}};return mr=a,a}async function Ac(s={}){if(od(s.gpuDevice)){const p=s.gpuDevice.limits??{},f=p.maxStorageBuffersPerShaderStage??8,h=p.maxComputeWorkgroupStorageSize??16384,g=p.maxComputeInvocationsPerWorkgroup??256;return f<8||h<4096||g<256?{available:!1,isFallbackAdapter:!1,deviceName:"Injected GPUDevice (insufficient compute limits)",vendor:"",architecture:"",maxStorageBuffersPerShaderStage:f,maxComputeWorkgroupStorageSize:h,maxComputeInvocationsPerWorkgroup:g,maxBufferSize:p.maxBufferSize??268435456,maxStorageBufferBindingSize:p.maxStorageBufferBindingSize??134217728,reason:`Injected GPUDevice limits below RV32 WGSL minimum (sb=${f}/8, wgSram=${h}/4096, inv=${g}/256)`}:{available:!0,isFallbackAdapter:!!s.isFallbackAdapter,deviceName:s.webgpuDeviceName??"Injected WebGPU GPUDevice",vendor:"",architecture:"",maxStorageBuffersPerShaderStage:f,maxComputeWorkgroupStorageSize:h,maxComputeInvocationsPerWorkgroup:g,maxBufferSize:p.maxBufferSize??268435456,maxStorageBufferBindingSize:p.maxStorageBufferBindingSize??134217728,reason:null}}if(typeof navigator>"u")return{available:!1,isFallbackAdapter:!1,deviceName:"No WebGPU (non-browser host)",vendor:"",architecture:"",maxStorageBuffersPerShaderStage:0,maxComputeWorkgroupStorageSize:0,maxComputeInvocationsPerWorkgroup:0,maxBufferSize:0,maxStorageBufferBindingSize:0,reason:"navigator.gpu unavailable in current host environment"};const e=navigator.gpu;if(!e||typeof e.requestAdapter!="function")return{available:!1,isFallbackAdapter:!1,deviceName:"No WebGPU API",vendor:"",architecture:"",maxStorageBuffersPerShaderStage:0,maxComputeWorkgroupStorageSize:0,maxComputeInvocationsPerWorkgroup:0,maxBufferSize:0,maxStorageBufferBindingSize:0,reason:"navigator.gpu unavailable in this browser context (requires WebGPU + secure context)"};const t=!!s.allowSoftwareWebGpu,n=await Nh(e,t);if(!n)return{available:!1,isFallbackAdapter:!1,deviceName:"No WebGPU Adapter",vendor:"",architecture:"",maxStorageBuffersPerShaderStage:0,maxComputeWorkgroupStorageSize:0,maxComputeInvocationsPerWorkgroup:0,maxBufferSize:0,maxStorageBufferBindingSize:0,reason:"navigator.gpu.requestAdapter() returned null"};const r=n.info,a=n.isFallback,i=n.limits,o=i.maxStorageBuffersPerShaderStage??8,c=i.maxComputeWorkgroupStorageSize??16384,l=i.maxComputeInvocationsPerWorkgroup??256,u=i.maxBufferSize??268435456,d=i.maxStorageBufferBindingSize??134217728,_=sc(r,a);return a&&!t?{available:!1,isFallbackAdapter:!0,deviceName:_,vendor:(r?.vendor??"").trim(),architecture:(r?.architecture??"").trim(),maxStorageBuffersPerShaderStage:o,maxComputeWorkgroupStorageSize:c,maxComputeInvocationsPerWorkgroup:l,maxBufferSize:u,maxStorageBufferBindingSize:d,reason:`Only software/fallback WebGPU adapter detected (${_}); set allowSoftwareWebGpu=true to run WGSL on software adapter`}:o<8||c<4096||l<256?{available:!1,isFallbackAdapter:a,deviceName:_,vendor:(r?.vendor??"").trim(),architecture:(r?.architecture??"").trim(),maxStorageBuffersPerShaderStage:o,maxComputeWorkgroupStorageSize:c,maxComputeInvocationsPerWorkgroup:l,maxBufferSize:u,maxStorageBufferBindingSize:d,reason:`WebGPU adapter limits below RV32 WGSL minimum (sb=${o}/8, wgSram=${c}/4096, inv=${l}/256)`}:{available:!0,isFallbackAdapter:a,deviceName:_,vendor:(r?.vendor??"").trim(),architecture:(r?.architecture??"").trim(),maxStorageBuffersPerShaderStage:o,maxComputeWorkgroupStorageSize:c,maxComputeInvocationsPerWorkgroup:l,maxBufferSize:u,maxStorageBufferBindingSize:d,reason:null}}const Hu=new WeakMap;function Wh(s){const e=Hu.get(s);if(e)return e;const t=s.manifest,n=t.counts.total_signals,r=new Int32Array(n).fill(-1);let a=0;const i=A=>(r[A]<0&&(r[A]=a++),r[A]),o=t.external_wires.count;for(let A=0;A<o;A++)r[A]=a++;const c={needFetch:i(t.bus_io.need_fetch),memReadRam:i(t.bus_io.mem_read_ram),memReadUart:i(t.bus_io.mem_read_uart),memWriteRam:i(t.bus_io.mem_write_ram),memWriteUart:i(t.bus_io.mem_write_uart),memWriteSyscon:i(t.bus_io.mem_write_syscon),memSize0:i(t.bus_io.mem_size[0]),memSize1:i(t.bus_io.mem_size[1]),mActive:i(t.bus_io.m_active),memAddr:new Uint32Array(32),memWdata:new Uint32Array(32)};for(let A=0;A<32;A++)c.memAddr[A]=i(t.bus_io.mem_addr[A]),c.memWdata[A]=i(t.bus_io.mem_wdata[A]);const l=s.gatesFetch.length/3,u=s.gatesPre.length/3,d=s.gatesPost.length/3,_=s.levels.comb_fetch.levels,p=s.levels.comb_pre.levels,f=s.levels.comb_post.levels,h=s.latches.length/10,g=0,m=g+l*2,v=m+_.length*2,M=v+u*2,S=M+p.length*2,w=S+d*2,y=w+f.length*2,B=y+h*2,x=new Uint32Array(B),P=(A,L,F)=>{for(let N=0;N<L;N++){const D=i(A[N*3+0]),C=i(A[N*3+1]),O=i(A[N*3+2]);x[F+N*2+0]=D&65535|(C&65535)<<16,x[F+N*2+1]=O&65535}},k=(A,L)=>{for(let F=0;F<A.length;F++)x[L+F*2+0]=A[F][0]>>>0,x[L+F*2+1]=A[F][1]>>>0};P(s.gatesFetch,l,g),k(_,m),P(s.gatesPre,u,v),k(p,M),P(s.gatesPost,d,S),k(f,w);for(let A=0;A<h;A++){const L=i(s.latches[A*10+6]),F=i(s.latches[A*10+7]),N=i(s.latches[A*10+8]),D=s.latches[A*10+9]&1;x[y+A*2+0]=L&65535|(F&65535)<<16,x[y+A*2+1]=N&65535|D<<16}if(a>Uu)throw new Error(`Compacted RV32 active wire count ${a} exceeds workgroup SRAM cap ${Uu}`);const T={compactSignals:a,irTablesU32:x,gatesFetchOff:g,levelsFetchOff:m,gatesPreOff:v,levelsPreOff:M,gatesPostOff:S,levelsPostOff:w,latchesOff:y,remappedBus:c};return Hu.set(s,T),T}const $u=new WeakMap;function zh(s){if(s.byteLength<216)throw new Error(`A0 schedule binary too small (${s.byteLength} B < 216 B)`);const e=new DataView(s.buffer,s.byteOffset,s.byteLength),t=String.fromCharCode(s[0],s[1],s[2],s[3]);let n;if(t==="A0L5")n=!0;else if(t==="A0L3")n=!1;else throw new Error(`Invalid A0 schedule magic '${t}' (expected 'A0L5' or 'A0L3')`);const r=e.getUint32(4,!0);if(r!==1)throw new Error(`Unsupported A0 schedule binary version ${r}`);const a=e.getUint32(8,!0),i=e.getUint32(12,!0),o=e.getUint32(16,!0),c=e.getUint32(20,!0),l=e.getUint32(24,!0),u=e.getUint32(28,!0),d=e.getUint32(32,!0),_=e.getUint32(36,!0),p=e.getUint32(40,!0),f=e.getUint32(44,!0),h=e.getUint32(48,!0),g=e.getUint32(52,!0);let m=64;const v=()=>{const $=e.getUint16(m,!0);return m+=2,$},M=v(),S=v(),w=v(),y=v(),B=v(),x=v(),P=v(),k=v(),T=v(),A=v(),L=v(),F=new Uint16Array(32);for(let $=0;$<32;$++)F[$]=v();const N=new Uint16Array(32);for(let $=0;$<32;$++)N[$]=v();m+=2;const D=new Uint16Array(i);for(let $=0;$<i;$++)D[$]=v();m=m+3&-4;const C=s.slice(m,m+i);m+=i,m=m+3&-4;const O=n?16:8,R=($,Z,se)=>{const ne=$*O;if(m+ne+Z*8+se*16>s.byteLength)throw new Error(`Truncated A0 schedule phase at offset ${m}`);const W=s.subarray(m,m+ne);m+=ne;const te=new Array(Z);for(let fe=0;fe<Z;fe++)te[fe]={offset:e.getUint32(m,!0),count:e.getUint32(m+4,!0)},m+=8;const _e=new Array(se);for(let fe=0;fe<se;fe++)_e[fe]={kind:e.getUint32(m,!0),firstLevel:e.getUint32(m+4,!0),numLevels:e.getUint32(m+8,!0),totalOps:e.getUint32(m+12,!0)},m+=16;return{nLuts:$,rawLutBytes:W,levels:te,epochs:_e}},j=R(c,d,f),q=R(l,_,h),Q=R(u,p,g);return{kind:n?"a0-lut5":"a0-lut3",isLut5:n,totalCompactWires:a,totalLatches:i,warpMaxWidth:o,totalOps:c+l+u,totalLevels:d+_+p,totalEpochs:f+h+g,busRefs:{needFetch:M,memReadRam:S,memReadUart:w,memWriteRam:y,memWriteUart:B,memWriteSyscon:x,memSize0:P,memSize1:k,mActive:T,mDone:A,wfiSleep:L,memAddr:F,memWdata:N},latchDInRefs:D,latchInitVals:C,fetch:j,pre:q,post:Q}}function Gh(s){const e=new Int32Array(s.totalCompactWires).fill(-1);e[0]=0,e[1]=1,e[66]=2;for(let A=0;A<32;A++)e[2+A]=32+A;for(let A=0;A<32;A++)e[34+A]=64+A;for(let A=0;A<s.totalLatches;A++)e[67+A]=96+A;let t=96+s.totalLatches+31&-32;const n=A=>{const L=new DataView(A.rawLutBytes.buffer,A.rawLutBytes.byteOffset,A.rawLutBytes.byteLength),F=new Uint32Array(A.levels.length),N=new Uint32Array(A.levels.length),D=C=>s.isLut5?L.getUint16(C*16,!0):L.getUint16(C*8,!0)&16383;for(const C of A.epochs)if(t=t+31&-32,C.kind===0){const O=C.firstLevel,R=A.levels[O];F[O]=t,N[O]=t>>>5;for(let j=0;j<R.count;j++)e[D(R.offset+j)]=t++;t=t+31&-32}else{for(let O=0;O<C.numLevels;O++){const R=C.firstLevel+O,j=A.levels[R];F[R]=t,N[R]=t>>>5;for(let q=0;q<j.count;q++)e[D(j.offset+q)]=t++}t=t+31&-32}return{firstDst:F,firstWord:N}},r=n(s.fetch),a=n(s.pre),i=n(s.post);if(t>Ou)throw new Error(`Remapped A0 ${s.kind} wire count ${t} exceeds WGSL SRAM cap ${Ou}`);if(!s.isLut5&&t>=16384)throw new Error(`Remapped A0 LUT3 wire count ${t} exceeds 14-bit LUT3 pack limit 16384`);const o=A=>{const L=e[A];if(L<0)throw new Error(`Unmapped A0 wire ${A} in ${s.kind} schedule`);return L},c=A=>(A&32768|o(A&32767)&32767)>>>0,l=s.isLut5?4:2,u=0,d=u+s.fetch.nLuts*l,_=d+s.fetch.levels.length*4,p=_+s.fetch.epochs.length*4,f=p+s.pre.nLuts*l,h=f+s.pre.levels.length*4,g=h+s.pre.epochs.length*4,m=g+s.post.nLuts*l,v=m+s.post.levels.length*4,M=v+s.post.epochs.length*4,S=Math.ceil(s.totalLatches/2),w=M+S,y=Math.ceil(s.totalLatches/32),B=w+y,x=new Uint32Array(B),P=(A,L,F,N,D)=>{const C=new DataView(A.rawLutBytes.buffer,A.rawLutBytes.byteOffset,A.rawLutBytes.byteLength);if(s.isLut5)for(let O=0;O<A.nLuts;O++){const R=O*16,j=o(C.getUint16(R,!0)),q=o(C.getUint16(R+2,!0)),Q=o(C.getUint16(R+4,!0)),$=o(C.getUint16(R+6,!0)),Z=o(C.getUint16(R+8,!0)),se=o(C.getUint16(R+10,!0)),ne=C.getUint32(R+12,!0),W=F+O*4;x[W+0]=j&65535|(q&65535)<<16,x[W+1]=Q&65535|($&65535)<<16,x[W+2]=Z&65535|(se&65535)<<16,x[W+3]=ne>>>0}else for(let O=0;O<A.nLuts;O++){const R=O*8,j=C.getUint16(R,!0),q=C.getUint16(R+2,!0),Q=C.getUint16(R+4,!0),$=C.getUint16(R+6,!0),Z=j&49152|o(j&16383)&16383,se=q&49152|o(q&16383)&16383,ne=Q&49152|o(Q&16383)&16383,W=$&49152|o($&16383)&16383,te=F+O*2;x[te+0]=Z&65535|(se&65535)<<16,x[te+1]=ne&65535|(W&65535)<<16}for(let O=0;O<A.levels.length;O++){const R=N+O*4;x[R+0]=A.levels[O].offset>>>0,x[R+1]=A.levels[O].count>>>0,x[R+2]=L.firstDst[O]>>>0,x[R+3]=L.firstWord[O]>>>0}for(let O=0;O<A.epochs.length;O++){const R=D+O*4;x[R+0]=A.epochs[O].kind>>>0,x[R+1]=A.epochs[O].firstLevel>>>0,x[R+2]=A.epochs[O].numLevels>>>0,x[R+3]=A.epochs[O].totalOps>>>0}};P(s.fetch,r,u,d,_),P(s.pre,a,p,f,h),P(s.post,i,g,m,v);for(let A=0;A<s.totalLatches;A++){const L=c(s.latchDInRefs[A]),F=M+(A>>>1);(A&1)===0?x[F]=x[F]&4294901760|L&65535:x[F]=x[F]&65535|(L&65535)<<16,(s.latchInitVals[A]&1)!==0&&(x[w+(A>>>5)]|=1<<(A&31))}const k=new Uint32Array(32),T=new Uint32Array(32);for(let A=0;A<32;A++)k[A]=c(s.busRefs.memAddr[A]),T[A]=c(s.busRefs.memWdata[A]);return{kind:s.kind,isLut5:s.isLut5,totalCompactWires:s.totalCompactWires,totalRemappedWires:t,totalLatches:s.totalLatches,totalOps:s.totalOps,totalLevels:s.totalLevels,totalEpochs:s.totalEpochs,nEpochsFetch:s.fetch.epochs.length,nEpochsPre:s.pre.epochs.length,nEpochsPost:s.post.epochs.length,irTablesU32:x,lutsFetchOff:u,levelsFetchOff:d,epochsFetchOff:_,lutsPreOff:p,levelsPreOff:f,epochsPreOff:h,lutsPostOff:g,levelsPostOff:m,epochsPostOff:v,latchDinOff:M,latchInitOff:w,remappedBusRefs:{needFetch:c(s.busRefs.needFetch),memReadRam:c(s.busRefs.memReadRam),memReadUart:c(s.busRefs.memReadUart),memWriteRam:c(s.busRefs.memWriteRam),memWriteUart:c(s.busRefs.memWriteUart),memWriteSyscon:c(s.busRefs.memWriteSyscon),memSize0:c(s.busRefs.memSize0),memSize1:c(s.busRefs.memSize1),mActive:c(s.busRefs.mActive),memAddr:k,memWdata:T}}}function qh(s){const e=$u.get(s);if(e)return e;const t=Gh(zh(s));return $u.set(s,t),t}const Ku=new WeakMap;function Vh(s){const e=Ku.get(s);if(e)return e;let t=!1,n=null;const r=new Set;s.lost&&typeof s.lost.then=="function"&&s.lost.then(i=>{t=!0,n=i??{reason:"unknown",message:"WebGPU device lost"};for(const o of r)try{o(n)}catch{}});const a={device:s,isLost:()=>t,onLost:i=>t&&n?(i(n),()=>{}):(r.add(i),()=>{r.delete(i)}),pipelines:{},a0ShaderModules:{},a0Pipelines:new Map,irTablesBufs:new WeakMap,a0IrTablesBufs:new WeakMap,geomTablesBufs:{},warmEnginePools:new Map,provenBatchByProfile:new Map,activePrimaryCount:0};return Ku.set(s,a),a}function Hh(s,e,t,n){if(t==="levelized-nand")return 256;const r=Math.min(s.limits?.maxComputeInvocationsPerWorkgroup??256,s.limits?.maxComputeWorkgroupSizeX??256);return n!==void 0?n<=r?n:r>=128?128:r>=64?64:32:e?32:r>=64?64:32}function lr(s,e){return s.isLost()?Promise.reject(new Error("WebGPU device lost")):new Promise((t,n)=>{let r=!1;const a=s.onLost(i=>{r||(r=!0,n(new Error(`WebGPU device lost (${i.reason??"unknown"}: ${i.message??""})`)))});e.then(i=>{r||(r=!0,a(),t(i))},i=>{r||(r=!0,a(),n(i))})})}async function $h(s,e,t){const n=t?void 0:s.pipelines[e];if(n)return n;const r=(async()=>{const a=performance.now(),{device:i}=s,o=t??(e==="pass_h"?Dl:vp);i.pushErrorScope?.("validation");const c=i.createShaderModule({code:o}),l=c.getCompilationInfo?await c.getCompilationInfo():{messages:[]},u=l.messages.filter(A=>A.type==="error");if(u.length>0)throw await i.popErrorScope?.(),new Error(`WGSL compilation failed (${e}): ${u.map(A=>`L${A.lineNum??"?"}:${A.linePos??"?"} ${A.message}`).join("; ")}`);const d=i.createBindGroupLayout({entries:[{binding:0,visibility:Ft,buffer:{type:"uniform"}},{binding:1,visibility:Ft,buffer:{type:"uniform"}},{binding:2,visibility:Ft,buffer:{type:"read-only-storage"}},{binding:3,visibility:Ft,buffer:{type:"read-only-storage"}},{binding:4,visibility:Ft,buffer:{type:"storage"}},{binding:5,visibility:Ft,buffer:{type:"storage"}},{binding:6,visibility:Ft,buffer:{type:"storage"}},{binding:7,visibility:Ft,buffer:{type:"storage"}},{binding:8,visibility:Ft,buffer:{type:"storage"}}]}),_=i.createBindGroupLayout({entries:[{binding:0,visibility:Ft,buffer:{type:"storage"}}]}),p=i.createPipelineLayout({bindGroupLayouts:[d]}),f=i.createPipelineLayout({bindGroupLayouts:[d,_]}),h=async(A,L)=>{const F={layout:L?f:p,compute:{module:c,entryPoint:A}};return i.createComputePipelineAsync?await i.createComputePipelineAsync(F):i.createComputePipeline(F)},[g,m,v,M,S,w,y,B,x,P]=await Promise.all([h("rv32_wgsl_init_page_table",!1),h("rv32_wgsl_clear_pool_steps",!1),h("rv32_wgsl_alloc_pages",!0),h("rv32_wgsl_bulk_encode_words",!0),h("rv32_wgsl_write_bytes",!0),h("rv32_wgsl_read_words",!0),h("rv32_wgsl_reset_cold",!1),h("rv32_wgsl_step_fused",!1),h("rv32_wgsl_export_snapshot",!0),h("rv32_wgsl_export_ram",!0)]),k=await i.popErrorScope?.();if(k)throw new Error(`WebGPU pipeline validation failed (${e}): ${k.message??"unknown"}`);let T;return e==="pass_h"&&!t&&(T=await cd(i,p)),{group0Layout:d,group1Layout:_,initPageTable:g,clearPoolSteps:m,allocPages:v,bulkEncodeWords:M,writeBytes:S,readWords:w,resetCold:y,stepFused:B,stepParticleFast:T,exportSnapshot:x,exportRam:P,workgroupSize:256,compileMs:performance.now()-a,compilationMessages:l.messages}})();return t||(s.pipelines[e]=r),r}async function cd(s,e){try{s.pushErrorScope?.("validation");const t=s.createShaderModule({code:Bp}),r=(t.getCompilationInfo?await t.getCompilationInfo():{messages:[]}).messages.filter(c=>c.type==="error");if(r.length>0){await s.popErrorScope?.(),console.warn("[aquarius] RV32 particle-fast WGSL compilation error:",r.map(c=>`L${c.lineNum??"?"}:${c.linePos??"?"} ${c.message}`).join("; "));return}const a={layout:e,compute:{module:t,entryPoint:"rv32_wgsl_step_particle_fast"}},i=s.createComputePipelineAsync?await s.createComputePipelineAsync(a):s.createComputePipeline(a),o=await s.popErrorScope?.();if(o){console.warn("[aquarius] RV32 particle-fast WGSL validation error:",o.message??o);return}return i}catch(t){console.warn("[aquarius] RV32 particle-fast WGSL unavailable:",t);return}}async function Kh(s,e,t,n){const r=`${e}:wg${t}`,a=n?void 0:s.a0Pipelines.get(r);if(a)return a;const i=(async()=>{const o=performance.now(),{device:c}=s;let l;if(!n&&s.a0ShaderModules[e])l=await s.a0ShaderModules[e];else{const A=(async()=>{const L=performance.now(),F=n??(e==="pass_h"?yp:wp);c.pushErrorScope?.("validation");const N=c.createShaderModule({code:F}),D=N.getCompilationInfo?await N.getCompilationInfo():{messages:[]},C=D.messages.filter(R=>R.type==="error");if(C.length>0)throw await c.popErrorScope?.(),new Error(`A0 WGSL compilation failed (${e}): ${C.map(R=>`L${R.lineNum??"?"}:${R.linePos??"?"} ${R.message}`).join("; ")}`);const O=await c.popErrorScope?.();if(O)throw new Error(`A0 WGSL module validation failed (${e}): ${O.message??"unknown"}`);return{mod:N,compileMs:performance.now()-L,messages:D.messages}})();n||(s.a0ShaderModules[e]=A),l=await A}c.pushErrorScope?.("validation");const u=c.createBindGroupLayout({entries:[{binding:0,visibility:Ft,buffer:{type:"uniform"}},{binding:1,visibility:Ft,buffer:{type:"uniform"}},{binding:2,visibility:Ft,buffer:{type:"read-only-storage"}},{binding:3,visibility:Ft,buffer:{type:"read-only-storage"}},{binding:4,visibility:Ft,buffer:{type:"storage"}},{binding:5,visibility:Ft,buffer:{type:"storage"}},{binding:6,visibility:Ft,buffer:{type:"storage"}},{binding:7,visibility:Ft,buffer:{type:"storage"}},{binding:8,visibility:Ft,buffer:{type:"storage"}}]}),d=c.createBindGroupLayout({entries:[{binding:0,visibility:Ft,buffer:{type:"storage"}}]}),_=c.createPipelineLayout({bindGroupLayouts:[u]}),p=c.createPipelineLayout({bindGroupLayouts:[u,d]}),f=async(A,L,F)=>{const N={module:l.mod,entryPoint:A};F&&(N.constants={WG_SIZE:t});const D={layout:L?p:_,compute:N};return c.createComputePipelineAsync?await c.createComputePipelineAsync(D):c.createComputePipeline(D)},[h,g,m,v,M,S,w,y,B,x,P]=await Promise.all([f("rv32_wgsl_init_page_table",!1,!1),f("rv32_wgsl_clear_pool_steps",!1,!1),f("rv32_wgsl_alloc_pages",!0,!1),f("rv32_wgsl_bulk_encode_words",!0,!1),f("rv32_wgsl_write_bytes",!0,!1),f("rv32_wgsl_read_words",!0,!1),f("rv32_wgsl_reset_cold",!1,!0),f("rv32_wgsl_step_fused_a0_lut5",!1,!0),f("rv32_wgsl_step_fused_a0_lut3",!1,!0),f("rv32_wgsl_export_snapshot",!0,!1),f("rv32_wgsl_export_ram",!0,!1)]),k=await c.popErrorScope?.();if(k)throw new Error(`WebGPU A0 pipeline validation failed (${e}, wg=${t}): ${k.message??"unknown"}`);let T;return e==="pass_h"&&!n&&(T=await cd(c,_)),{group0Layout:u,group1Layout:d,initPageTable:h,clearPoolSteps:g,allocPages:m,bulkEncodeWords:v,writeBytes:M,readWords:S,resetCold:w,stepFused:y,stepFusedLut5:y,stepFusedLut3:B,stepParticleFast:T,exportSnapshot:x,exportRam:P,workgroupSize:t,compileMs:performance.now()-o,compilationMessages:l.messages}})();return n||s.a0Pipelines.set(r,i),i}function jh(s,e){const t=s.a0IrTablesBufs.get(e);if(t)return t;const n=qh(e),r=s.device.createBuffer({size:n.irTablesU32.byteLength,usage:oe.STORAGE|oe.COPY_DST});s.device.queue.writeBuffer(r,0,n.irTablesU32);const a={buf:r,pack:n};return s.a0IrTablesBufs.set(e,a),a}function Yh(s,e){const t=Wh(e),n=s.irTablesBufs.get(e);if(n)return{buf:n,pack:t};const r=s.device.createBuffer({size:t.irTablesU32.byteLength,usage:oe.STORAGE|oe.COPY_DST});return s.device.queue.writeBuffer(r,0,t.irTablesU32),s.irTablesBufs.set(e,r),{buf:r,pack:t}}function Qh(s,e,t){const n=s.geomTablesBufs[t];if(n)return n;let r,a;if(t==="pass_h"){const c=e.passH.tabThU32,l=e.passH.tabPsiU32;r=new Uint32Array(c.length+l.length),r.set(c,0),r.set(l,c.length),a=[0,c.length,0,0]}else{const l=e.passD.tabThF2.subarray(0,4096),u=e.passD.tabPsiTF2.subarray(0,4096),d=e.passD.sigPsi.subarray(0,200),_=e.passD.sigLam.subarray(0,200),p=8592,f=new ArrayBuffer(p*4),h=new Float32Array(f);h.set(l,0),h.set(u,4096),h.set(d,4096*2),h.set(_,4096*2+200),r=new Uint32Array(f),a=[0,4096,4096*2,4096*2+200]}const i=s.device.createBuffer({size:r.byteLength,usage:oe.STORAGE|oe.COPY_DST});s.device.queue.writeBuffer(i,0,r);const o={buf:i,offs:a};return s.geomTablesBufs[t]=o,o}async function Jh(s){return s.m1SessionPromise||(s.m1SessionPromise=(async()=>{const{device:e}=s;e.pushErrorScope?.("validation");const t=e.createShaderModule({code:xp}),n=async d=>{const _={layout:"auto",compute:{module:t,entryPoint:d}};return e.createComputePipelineAsync?await e.createComputePipelineAsync(_):e.createComputePipeline(_)},[r,a,i]=await Promise.all([n("write_position"),n("read_and_advance"),n("apply_conjugate_stride")]),o=await e.popErrorScope?.();if(o)throw new Error(`M1 WGSL pipeline validation failed: ${o.message??"unknown"}`);const c=e.createBuffer({size:16,usage:oe.UNIFORM|oe.COPY_DST}),l=e.createBuffer({size:Xa*8,usage:oe.STORAGE|oe.COPY_DST}),u=e.createBuffer({size:Xa*4,usage:oe.STORAGE|oe.COPY_DST});return{writePosition:r,readAndAdvance:a,applyConjugateStride:i,m1CfgBuf:c,positionsBuf:l,nextQBuf:u,opChain:Promise.resolve(),initialized:!1,warmCapacityU32:0}})()),s.m1SessionPromise}function Pi(s,e){let t=null,n;for(;(n=s.exec(e))!==null;)t=n;return t}function Xh(s){const e=Pi(/MemTotal:\s+(\d+)\s+kB/gi,s),t=Pi(/MemAvailable:\s+(\d+)\s+kB/gi,s),n=Pi(/MemFree:\s+(\d+)\s+kB/gi,s);if(e||t||n)return{totalKb:e?Number(e[1]):null,availKb:t?Number(t[1]):n?Number(n[1]):null};const r=Pi(/(?:^|[\r\n])\s*Mem:\s+(\d+)\s+\d+\s+(\d+)(?:\s+\d+\s+\d+\s+(\d+))?/g,s);return r?{totalKb:Number(r[1]),availKb:r[3]!==void 0?Number(r[3]):Number(r[2])}:{totalKb:null,availKb:null}}function ft(s,e){return BigInt(s[e+1]>>>0)<<32n|BigInt(s[e]>>>0)}function Zh(s){const{ir:e,pack:t}=s,n=e.manifest,r=n.arch_state,a=new Uint32Array(Pc),i=32*(2+s.ramAddrBits*4);return a[0]=t.compactSignals,a[1]=n.counts.total_latches,a[2]=Math.ceil(n.counts.total_latches/32),a[3]=s.erasureMode==="reversible-log"?1:0,a[4]=e.levels.comb_fetch.levels.length,a[5]=e.levels.comb_pre.levels.length,a[6]=e.levels.comb_post.levels.length,a[7]=0,a[8]=s.ramAddrBits,a[9]=s.ramWords,a[10]=s.ramBytes,a[11]=s.numGuestPages,a[12]=s.poolCapacityPages,a[13]=n.counts.core_structural_evals_per_cycle,a[14]=n.counts.core_relax_evals_per_cycle,a[15]=i,a[16]=t.gatesFetchOff,a[17]=t.levelsFetchOff,a[18]=t.gatesPreOff,a[19]=t.levelsPreOff,a[20]=t.gatesPostOff,a[21]=t.levelsPostOff,a[22]=t.latchesOff,a[23]=0,a[24]=n.external_wires.const0,a[25]=n.external_wires.const1,a[26]=n.external_wires.phi1,a[27]=n.external_wires.phi2,a[28]=n.external_wires.instr_base,a[29]=n.external_wires.mem_in_base,a[30]=n.external_wires.meip,a[31]=0,a[32]=t.remappedBus.needFetch,a[33]=t.remappedBus.memReadRam,a[34]=t.remappedBus.memReadUart,a[35]=t.remappedBus.memWriteRam,a[36]=t.remappedBus.memWriteUart,a[37]=t.remappedBus.memWriteSyscon,a[38]=t.remappedBus.memSize0,a[39]=t.remappedBus.memSize1,a[40]=t.remappedBus.mActive,a[41]=r.pc.latch_offset,a[42]=r.regs.latch_offset,a[43]=r.priv.latch_offset,a[44]=r.wfi.latch_offset,a[45]=r.mstatus.mie.latch_offset,a[46]=r.mstatus.mpie.latch_offset,a[47]=r.mstatus.mpp.latch_offset,a[48]=r.mie.msie.latch_offset,a[49]=r.mie.mtie.latch_offset,a[50]=r.mie.meie.latch_offset,a[51]=r.mtvec.base.latch_offset,a[52]=r.mtvec.base.width,a[53]=r.mtvec.mode.latch_offset,a[54]=r.mcounteren.latch_offset,a[55]=r.mcounteren.width,a[56]=r.mcountinhibit.cy.latch_offset,a[57]=r.mcountinhibit.ir.latch_offset,a[58]=r.mscratch.latch_offset,a[59]=r.mepc.latch_offset,a[60]=r.mepc.width,a[61]=r.mcause.latch_offset,a[62]=r.mtval.latch_offset,a[63]=r.mcycle.latch_offset,a[64]=r.minstret.latch_offset,a[65]=r.mtime.latch_offset,a[66]=r.mtimecmp.latch_offset,a[67]=r.msip.latch_offset,a[68]=r.lr_valid.latch_offset,a[69]=r.lr_addr.latch_offset,a[70]=r.lr_addr.width,a[71]=0,a.set(t.remappedBus.memAddr,72),a.set(t.remappedBus.memWdata,104),a}function em(s){const{ir:e,a0Pack:t}=s,n=e.manifest,r=n.arch_state,a=new Uint32Array(Pc),i=32*(2+s.ramAddrBits*4);return a[0]=t.totalRemappedWires,a[1]=t.totalLatches,a[2]=Math.ceil(t.totalLatches/32),a[3]=s.erasureMode==="reversible-log"?1:0,a[4]=t.nEpochsFetch,a[5]=t.nEpochsPre,a[6]=t.nEpochsPost,a[7]=t.isLut5?1:0,a[8]=s.ramAddrBits,a[9]=s.ramWords,a[10]=s.ramBytes,a[11]=s.numGuestPages,a[12]=s.poolCapacityPages,a[13]=n.counts.core_structural_evals_per_cycle,a[14]=n.counts.core_relax_evals_per_cycle,a[15]=i,a[16]=t.lutsFetchOff,a[17]=t.levelsFetchOff,a[18]=t.lutsPreOff,a[19]=t.levelsPreOff,a[20]=t.lutsPostOff,a[21]=t.levelsPostOff,a[22]=t.latchDinOff,a[23]=t.latchInitOff,a[24]=t.epochsFetchOff,a[25]=t.epochsPreOff,a[26]=t.epochsPostOff,a[27]=0,a[28]=1,a[29]=2,a[30]=2,a[31]=3,a[32]=t.remappedBusRefs.needFetch,a[33]=t.remappedBusRefs.memReadRam,a[34]=t.remappedBusRefs.memReadUart,a[35]=t.remappedBusRefs.memWriteRam,a[36]=t.remappedBusRefs.memWriteUart,a[37]=t.remappedBusRefs.memWriteSyscon,a[38]=t.remappedBusRefs.memSize0,a[39]=t.remappedBusRefs.memSize1,a[40]=t.remappedBusRefs.mActive,a[41]=r.pc.latch_offset,a[42]=r.regs.latch_offset,a[43]=r.priv.latch_offset,a[44]=r.wfi.latch_offset,a[45]=r.mstatus.mie.latch_offset,a[46]=r.mstatus.mpie.latch_offset,a[47]=r.mstatus.mpp.latch_offset,a[48]=r.mie.msie.latch_offset,a[49]=r.mie.mtie.latch_offset,a[50]=r.mie.meie.latch_offset,a[51]=r.mtvec.base.latch_offset,a[52]=r.mtvec.base.width,a[53]=r.mtvec.mode.latch_offset,a[54]=r.mcounteren.latch_offset,a[55]=r.mcounteren.width,a[56]=r.mcountinhibit.cy.latch_offset,a[57]=r.mcountinhibit.ir.latch_offset,a[58]=r.mscratch.latch_offset,a[59]=r.mepc.latch_offset,a[60]=r.mepc.width,a[61]=r.mcause.latch_offset,a[62]=r.mtval.latch_offset,a[63]=r.mcycle.latch_offset,a[64]=r.minstret.latch_offset,a[65]=r.mtime.latch_offset,a[66]=r.mtimecmp.latch_offset,a[67]=r.msip.latch_offset,a[68]=r.lr_valid.latch_offset,a[69]=r.lr_addr.latch_offset,a[70]=r.lr_addr.width,a[71]=0,a.set(t.remappedBusRefs.memAddr,72),a.set(t.remappedBusRefs.memWdata,104),a}function tm(s,e=[0,0,0,0]){const t=new ArrayBuffer(nd),n=new Float32Array(t),r=new Uint32Array(t),a=s.passH;n[0]=a.polyOm[0],n[1]=a.polyOm[1],n[2]=a.polyOm[2],n[3]=a.polyOm[3],n[4]=a.polyOm[4],n[5]=a.rParams[0],n[6]=a.rParams[1],n[7]=0;for(let i=0;i<10;i++)n[8+i]=a.scales[i];n[18]=0,n[19]=0;for(let i=0;i<12;i++)n[20+i]=a.vXring[i];for(let i=0;i<12;i++)n[32+i]=a.vYring[i];return r[44]=18,r[45]=20,r[46]=65536,r[47]=1,r[48]=e[0]>>>0,r[49]=e[1]>>>0,r[50]=e[2]>>>0,r[51]=e[3]>>>0,t}function sm(s,e,t=[0,0,0,0]){const n=new ArrayBuffer(rd),r=new Float32Array(n),a=new Uint32Array(n),i=s.passD,o=i.shellA[0],c=i.shellInvA[0],l=i.vesselCos[0],u=i.vesselSin[0];return r[0]=o,r[1]=c,r[2]=Math.fround(.5*c),r[3]=Math.fround(jt.INV_H_VESSEL_F*c),r[4]=i.shellOmTdt[0],r[5]=l,r[6]=u,r[7]=Math.fround(l*jt.R_RING_F),r[8]=Math.fround(u*jt.R_RING_F),r[9]=0,r[10]=0,r[11]=0,a[12]=e[0]>>>0,a[13]=e[1]>>>0,a[14]=e[2]>>>0,a[15]=e[3]>>>0,a[16]=t[0]>>>0,a[17]=t[1]>>>0,a[18]=t[2]>>>0,a[19]=t[3]>>>0,n}function Eo(s){const e=new Uint32Array(32);for(let r=0;r<32;r++)e[r]=s[r]>>>0;const t={x:e,pc:s[32]>>>0,priv:s[33]>>>0,wfi:s[34]>>>0,mstatus:s[35]>>>0,mie:s[36]>>>0,mtvec:s[37]>>>0,mcounteren:s[38]>>>0,mcountinhibit:s[39]>>>0,mscratch:s[40]>>>0,mepc:s[41]>>>0,mcause:s[42]>>>0,mtval:s[43]>>>0,mcycle:ft(s,44),minstret:ft(s,46),mtime:ft(s,48),mtimecmp:ft(s,50),msip:s[52]>>>0,lr_valid:s[53]>>>0,lr_addr:s[54]>>>0,ext_meip:s[55]>>>0,uart_rx_valid:s[56]>>>0,uart_rx_byte:s[57]>>>0,uart_tx_valid:s[58]>>>0,uart_tx_byte:s[59]>>>0,syscon_val:s[60]>>>0,syscon_written:s[61]>>>0},n=new Uint32Array(mn);for(let r=0;r<mn;r++)n[r]=s[62+r]>>>0;return{arch:t,coreWords32:n}}let nm=0;class Kn{contractVersion=Iu;instanceLedgerId=`webgpu-eng-${++nm}`;session;isWorkerInstance;prewarmScheduler=null;activePrewarmAllocation=null;device;pipelines;stepPipeline;ir;irPack;a0Pack;a0Schedules;scheduleMode;workgroupSize;geometry;codecFamily;actualMode;policy;deviceName;isFallbackAdapter;refCodec;irTablesBuf;geomTablesBuf;geomTableOffs;cfgBuf;codecUniformBuf;coreCoordsBuf;pageMetaBuf;ramPoolBuf;uartIoBuf;stateBuf;group0BindGroup;stateStageBuf;uartTxStageBuf;snapTransferBuf;snapStageBuf;snapG1BindGroup;coreCoordsStageBuf;warmTransferBuf=null;warmTransferG1BindGroup=null;warmTransferCapacityBytes=0;warmTransferStageBuf=null;warmTransferStageCapacityBytes=0;warmRamExportBuf=null;warmRamExportG1BindGroup=null;warmRamExportStageBuf=null;warmRamExportCapacityBytes=0;warmBufferReuseHits=0;warmBufferAllocations=0;ramAddrBits=22;ramWords=1<<22;ramBytes=16*1024*1024;numGuestPages=4096;poolCapacityPages;wordBytes;floatsPerWord;spec={isa:"rv32ima",independentEngines:1,intraMachineWorkgroups:1};bootPhase="compile";loadedImage=null;loadedDtb=null;loadedInitrd=null;entryPc=Lt;dtbPa=0;initrdPa=0;fetchMs;compileMs;allocateMs=0;loadMs=0;resetMs=0;resetToPromptMs=0;syncOverheadMs=0;totalExecMs=0;gpuDispatches=0;promptReached=!1;guestMemTotalKb=null;guestMemAvailKb=null;uartTranscript="";uartTxAccum=[];uartRxTail=0;cachedStateU32=new Uint32Array(ad);hostMutationEpoch=0;cachedStateSha256=null;cachedSha256Epoch=null;cachedSha256Instructions=null;opChain=Promise.resolve();activeOpCount=0;disposeRequested=!1;disposePromise=null;cancelled=!1;disposed=!1;profileKey;adaptiveBatchInsns;emaDispatchMs=null;lastUsefulInsnsPerSec=null;targetInteractiveChunkMs;stackedCapacityWgslSource;stackedCapacityExecutor=null;static async create(e){const t=Vh(e.device),n=e.scheduleMode??"auto";let r,a=null;if(n==="a0-lut5"){if(!e.a0Schedules?.lut5Bytes)throw new Error("Requested scheduleMode='a0-lut5' but a0_lut5_schedule.bin was not loaded");r="a0-lut5",a=e.a0Schedules.lut5Bytes}else if(n==="a0-lut3"){if(!e.a0Schedules?.lut3Bytes)throw new Error("Requested scheduleMode='a0-lut3' but a0_lut3_schedule.bin was not loaded");r="a0-lut3",a=e.a0Schedules.lut3Bytes}else n==="levelized-nand"?r="levelized-nand":e.a0Schedules?.lut5Bytes?(r="a0-lut5",a=e.a0Schedules.lut5Bytes):e.a0Schedules?.lut3Bytes?(r="a0-lut3",a=e.a0Schedules.lut3Bytes):r="levelized-nand";const i=Hh(e.device,e.isFallbackAdapter,r,e.workgroupSize),o=r==="levelized-nand"?await $h(t,e.codecFamily,e.customWgsl):await Kh(t,e.codecFamily,i,e.customA0Wgsl),c=new Kn({...e,session:t,pipelines:o,scheduleMode:r,requestedScheduleMode:n,a0Bytes:a,workgroupSize:i,compileMs:e.compileMs+o.compileMs,isWorkerInstance:!!e.isWorkerInstance});return await c.allocate({isa:"rv32ima",independentEngines:1,intraMachineWorkgroups:1},e.policy.defaultGuestRamBytes),e.isWorkerInstance||(t.activePrimaryCount+=1,c.initializePrimaryMidpointReadiness()),c}constructor(e){this.session=e.session,this.isWorkerInstance=e.isWorkerInstance,this.stackedCapacityWgslSource=e.customStackedCapacityWgsl??Sp,this.device=e.device,this.deviceName=e.deviceName,this.isFallbackAdapter=e.isFallbackAdapter,this.pipelines=e.pipelines,this.scheduleMode=e.scheduleMode,this.a0Schedules=e.a0Schedules,this.workgroupSize=e.workgroupSize;const t=e.codecFamily==="pass_h"&&!!this.pipelines.stepParticleFast&&(e.requestedScheduleMode===void 0||e.requestedScheduleMode==="auto");if(this.stepPipeline=t?this.pipelines.stepParticleFast:this.scheduleMode==="a0-lut5"?this.pipelines.stepFusedLut5:this.scheduleMode==="a0-lut3"?this.pipelines.stepFusedLut3:this.pipelines.stepFused,this.ir=e.ir,this.geometry=e.geometry,this.codecFamily=e.codecFamily,this.actualMode=e.mode==="packed-coordinate-roundtrip"?"packed-coordinate-roundtrip":"coordinate",this.policy=e.policy,this.compileMs=e.compileMs,this.fetchMs=e.fetchMs,this.wordBytes=this.codecFamily==="pass_h"?_h:ph,this.floatsPerWord=this.codecFamily==="pass_h"?5:6,this.refCodec=this.codecFamily==="pass_d"?Yl(this.geometry.passD,{mode:"coordinate"}):ed(this.geometry.passH,{bp:18,bl:20,ks:65536,useVessel:!0,mode:"coordinate"}),e.a0Bytes&&this.scheduleMode!=="levelized-nand"){const c=jh(this.session,e.a0Bytes);this.irTablesBuf=c.buf,this.a0Pack=c.pack,this.irPack=null}else{const c=Yh(this.session,this.ir);this.irTablesBuf=c.buf,this.irPack=c.pack,this.a0Pack=null}const n=Qh(this.session,this.geometry,this.codecFamily);this.geomTablesBuf=n.buf,this.geomTableOffs=n.offs;const r=this.device.limits?.maxStorageBufferBindingSize??134217728,a=Math.max(64,Math.floor(r/(ys*this.wordBytes))),i=Math.min(2048,a);this.poolCapacityPages=Math.min(e.initialPoolPages??i,a),this.profileKey=`${this.codecFamily}:${t?"particle-fast":this.scheduleMode}:wg${this.workgroupSize}`,this.targetInteractiveChunkMs=Math.max(8,Math.min(100,this.policy.stepBudgetMs||32));const o=t?this.isFallbackAdapter?4096:262144:this.isFallbackAdapter?this.scheduleMode==="levelized-nand"?64:128:this.scheduleMode==="levelized-nand"?256:512;this.adaptiveBatchInsns=this.session.provenBatchByProfile.get(this.profileKey)??o,this.cfgBuf=this.device.createBuffer({size:Pc*4,usage:oe.UNIFORM|oe.COPY_DST}),this.codecUniformBuf=this.device.createBuffer({size:this.codecFamily==="pass_h"?nd:rd,usage:oe.UNIFORM|oe.COPY_DST}),this.coreCoordsBuf=this.device.createBuffer({size:mn*this.wordBytes,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.pageMetaBuf=this.device.createBuffer({size:this.numGuestPages*2*4,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.ramPoolBuf=this.device.createBuffer({size:this.poolCapacityPages*ys*this.wordBytes,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.uartIoBuf=this.device.createBuffer({size:Na*2*4,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.stateBuf=this.device.createBuffer({size:Xs,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.stateStageBuf=this.device.createBuffer({size:Xs,usage:oe.MAP_READ|oe.COPY_DST}),this.uartTxStageBuf=this.device.createBuffer({size:Na*4,usage:oe.MAP_READ|oe.COPY_DST}),this.snapTransferBuf=this.device.createBuffer({size:ur*4,usage:oe.STORAGE|oe.COPY_SRC}),this.snapStageBuf=this.device.createBuffer({size:ur*4,usage:oe.MAP_READ|oe.COPY_DST}),this.coreCoordsStageBuf=this.device.createBuffer({size:mn*this.wordBytes,usage:oe.MAP_READ|oe.COPY_DST}),this.snapG1BindGroup=this.device.createBindGroup({layout:this.pipelines.group1Layout,entries:[{binding:0,resource:{buffer:this.snapTransferBuf}}]}),this.cachedStateU32[Ro]=1,this.cachedStateU32[yh]=1,this.device.queue.writeBuffer(this.stateBuf,0,this.cachedStateU32),this.uploadConfigUniform(),this.uploadCodecUniform([0,0,0,0]),this.rebuildGroup0BindGroup()}isDisposedOrClosing(){return this.disposed||this.disposeRequested}ensureLive(){if(this.disposed||this.disposeRequested)throw new Error("WebGpuUnifiedRuntimeInstance has been disposed");if(this.session.isLost())throw new Error("WebGPU device has been lost")}enqueueInstanceOp(e){if(this.disposed||this.disposeRequested)return Promise.reject(new Error("WebGpuUnifiedRuntimeInstance has been disposed"));if(this.session.isLost())return Promise.reject(new Error("WebGPU device has been lost"));const t=this.opChain;let n;return this.opChain=new Promise(r=>{n=r}),this.activeOpCount+=1,(async()=>{await t;try{return this.ensureLive(),await e()}finally{this.activeOpCount-=1,n()}})()}rebuildGroup0BindGroup(){this.group0BindGroup=this.device.createBindGroup({layout:this.pipelines.group0Layout,entries:[{binding:0,resource:{buffer:this.cfgBuf}},{binding:1,resource:{buffer:this.codecUniformBuf}},{binding:2,resource:{buffer:this.irTablesBuf}},{binding:3,resource:{buffer:this.geomTablesBuf}},{binding:4,resource:{buffer:this.coreCoordsBuf}},{binding:5,resource:{buffer:this.pageMetaBuf}},{binding:6,resource:{buffer:this.ramPoolBuf}},{binding:7,resource:{buffer:this.uartIoBuf}},{binding:8,resource:{buffer:this.stateBuf}}]})}uploadConfigUniform(){const e=this.a0Pack?em({ir:this.ir,a0Pack:this.a0Pack,ramAddrBits:this.ramAddrBits,ramWords:this.ramWords,ramBytes:this.ramBytes,numGuestPages:this.numGuestPages,poolCapacityPages:this.poolCapacityPages,erasureMode:this.policy.erasureMode}):Zh({ir:this.ir,pack:this.irPack,ramAddrBits:this.ramAddrBits,ramWords:this.ramWords,ramBytes:this.ramBytes,numGuestPages:this.numGuestPages,poolCapacityPages:this.poolCapacityPages,erasureMode:this.policy.erasureMode});this.device.queue.writeBuffer(this.cfgBuf,0,e)}ensureWarmTransferBuf(e){const t=Math.max(65536,(e+4095&-4096)>>>0);if(this.warmTransferBuf&&this.warmTransferCapacityBytes>=t)return this.warmBufferReuseHits+=1,{buf:this.warmTransferBuf,g1:this.warmTransferG1BindGroup};const n=Math.max(t,this.warmTransferCapacityBytes*2);this.warmTransferBuf&&this.warmTransferBuf.destroy();const r=this.device.createBuffer({size:n,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),a=this.device.createBindGroup({layout:this.pipelines.group1Layout,entries:[{binding:0,resource:{buffer:r}}]});return this.warmTransferBuf=r,this.warmTransferG1BindGroup=a,this.warmTransferCapacityBytes=n,this.warmBufferAllocations+=1,{buf:r,g1:a}}ensureWarmTransferStageBuf(e){const t=Math.max(65536,(e+4095&-4096)>>>0);if(this.warmTransferStageBuf&&this.warmTransferStageCapacityBytes>=t)return this.warmBufferReuseHits+=1,this.warmTransferStageBuf;const n=Math.max(t,this.warmTransferStageCapacityBytes*2);this.warmTransferStageBuf&&this.warmTransferStageBuf.destroy();const r=this.device.createBuffer({size:n,usage:oe.MAP_READ|oe.COPY_DST});return this.warmTransferStageBuf=r,this.warmTransferStageCapacityBytes=n,this.warmBufferAllocations+=1,r}ensureWarmRamExportBufs(e){if(this.warmRamExportBuf&&this.warmRamExportStageBuf&&this.warmRamExportCapacityBytes>=e)return this.warmBufferReuseHits+=1,{xferBuf:this.warmRamExportBuf,g1:this.warmRamExportG1BindGroup,stageBuf:this.warmRamExportStageBuf};this.warmRamExportBuf&&this.warmRamExportBuf.destroy(),this.warmRamExportStageBuf&&this.warmRamExportStageBuf.destroy();const t=this.device.createBuffer({size:e,usage:oe.STORAGE|oe.COPY_SRC}),n=this.device.createBuffer({size:e,usage:oe.MAP_READ|oe.COPY_DST}),r=this.device.createBindGroup({layout:this.pipelines.group1Layout,entries:[{binding:0,resource:{buffer:t}}]});return this.warmRamExportBuf=t,this.warmRamExportG1BindGroup=r,this.warmRamExportStageBuf=n,this.warmRamExportCapacityBytes=e,this.warmBufferAllocations+=2,{xferBuf:t,g1:r,stageBuf:n}}uploadCodecUniform(e){const t=this.codecFamily==="pass_h"?tm(this.geometry,e):sm(this.geometry,this.geomTableOffs,e);this.device.queue.writeBuffer(this.codecUniformBuf,0,t)}async readStagingU32(e,t){const n=performance.now();await lr(this.session,e.mapAsync(Fu,0,t));const r=new Uint32Array(e.getMappedRange(0,t).slice(0));return e.unmap(),this.syncOverheadMs+=performance.now()-n,r}async readStateFromGpu(){const e=this.device.createCommandEncoder();return e.copyBufferToBuffer(this.stateBuf,0,this.stateStageBuf,0,Xs),this.device.queue.submit([e.finish()]),this.cachedStateU32=await this.readStagingU32(this.stateStageBuf,Xs),this.cachedStateU32}async clearGpuMemoryPages(){const e=new Uint32Array([0,0]);this.device.queue.writeBuffer(this.stateBuf,ra*4,e),this.cachedStateU32[ra]=0,this.cachedStateU32[Wu]=0;const t=this.poolCapacityPages*ys;this.uploadCodecUniform([0,t,0,0]);const n=this.device.createCommandEncoder(),r=n.beginComputePass();r.setBindGroup(0,this.group0BindGroup),r.setPipeline(this.pipelines.initPageTable),r.dispatchWorkgroups(Math.ceil(this.numGuestPages/256),1,1),r.setPipeline(this.pipelines.clearPoolSteps),r.dispatchWorkgroups(Math.ceil(t/256),1,1),r.end(),this.device.queue.submit([n.finish()]),this.gpuDispatches+=2,await lr(this.session,this.device.queue.onSubmittedWorkDone())}async growPoolCapacity(e){const t=this.device.limits?.maxStorageBufferBindingSize??134217728,n=Math.min(this.numGuestPages,Math.floor(t/(ys*this.wordBytes))),r=Math.min(Math.max(e,this.poolCapacityPages),n);if(r<=this.poolCapacityPages)throw new Error(`WebGPU particle RAM pool exhausted at ${this.poolCapacityPages} pages (device maxStorageBufferBindingSize=${t} B allows <= ${n} pages)`);const a=this.ramPoolBuf;this.poolCapacityPages;const i=this.cachedStateU32[ra]>>>0,o=r*ys,c=this.device.createBuffer({size:o*this.wordBytes,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST});this.ramPoolBuf=c,this.poolCapacityPages=r,this.uploadConfigUniform(),this.rebuildGroup0BindGroup();const l=i*ys,u=o-l;this.uploadCodecUniform([l,u,0,0]);const d=this.device.createCommandEncoder();if(i>0&&d.copyBufferToBuffer(a,0,c,0,i*ys*this.wordBytes),u>0){const _=d.beginComputePass();_.setBindGroup(0,this.group0BindGroup),_.setPipeline(this.pipelines.clearPoolSteps),_.dispatchWorkgroups(Math.ceil(u/256),1,1),_.end(),this.gpuDispatches+=1}this.device.queue.submit([d.finish()]),await lr(this.session,this.device.queue.onSubmittedWorkDone()),a.destroy()}async bulkLoadBytesToGpu(e,t){if(t.length===0)return;if((e&3)!==0||(t.length&3)!==0){await this._writeMemoryUnlocked(Lt+e,t);return}const n=e>>>2,r=t.length>>>2,a=new ArrayBuffer(t.byteLength);new Uint8Array(a).set(t);const i=new Uint32Array(a),o=[];let c=-1;for(let m=0;m<r;m++)if(i[m]!==0){const v=n+m>>>Mo;v!==c&&(o.push(v),c=v)}if(o.length===0)return;await this.readStateFromGpu();const l=this.cachedStateU32[ra]>>>0;if(l+o.length>this.poolCapacityPages){const m=Math.min(this.numGuestPages,Math.max(this.poolCapacityPages*2,l+o.length+256));await this.growPoolCapacity(m)}const u=Math.max(1,this.cachedStateU32[Ro]>>>0),d=u+r>>>0;this.device.queue.writeBuffer(this.stateBuf,Ro*4,new Uint32Array([d]));const _=Uint32Array.from(o),{buf:p,g1:f}=this.ensureWarmTransferBuf(Math.max(4,_.byteLength));this.device.queue.writeBuffer(p,0,_),this.uploadCodecUniform([o.length,1,0,0]);{const m=this.device.createCommandEncoder(),v=m.beginComputePass();v.setBindGroup(0,this.group0BindGroup),v.setBindGroup(1,f),v.setPipeline(this.pipelines.allocPages),v.dispatchWorkgroups(1,1,1),v.end(),this.device.queue.submit([m.finish()]),this.gpuDispatches+=1,await lr(this.session,this.device.queue.onSubmittedWorkDone())}const{buf:h,g1:g}=this.ensureWarmTransferBuf(Math.max(4,i.byteLength));this.device.queue.writeBuffer(h,0,i),this.uploadCodecUniform([n,r,u,0]);{const m=this.device.createCommandEncoder(),v=m.beginComputePass();v.setBindGroup(0,this.group0BindGroup),v.setBindGroup(1,g),v.setPipeline(this.pipelines.bulkEncodeWords),v.dispatchWorkgroups(Math.ceil(r/256),1,1),v.end(),this.device.queue.submit([m.finish()]),this.gpuDispatches+=1,await lr(this.session,this.device.queue.onSubmittedWorkDone())}await this.readStateFromGpu()}allocate(e,t){return this.enqueueInstanceOp(()=>this._allocateUnlocked(e,t))}async _allocateUnlocked(e,t){this.ensureLive();const n=performance.now(),r=Math.min(Math.max(4*1024*1024,t),this.policy.maxGuestRamBytes),a=Math.min(Math.max(1,e.independentEngines??1),this.policy.maxIndependentEngines);this.spec={...e,independentEngines:a,intraMachineWorkgroups:Math.max(1,e.intraMachineWorkgroups??1)};let i=20;for(;(1<<i)*4<r;)i++;const o=(1<<i)*4;if(o>this.ramBytes)await this._growMemoryUnlocked(o);else if(o!==this.ramBytes){this.ramAddrBits=i,this.ramWords=1<<i,this.ramBytes=o,this.numGuestPages=this.ramWords>>>Mo;const c=this.pageMetaBuf;this.pageMetaBuf=this.device.createBuffer({size:this.numGuestPages*2*4,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST}),this.uploadConfigUniform(),this.rebuildGroup0BindGroup(),c.destroy()}return await this.clearGpuMemoryPages(),this.allocateMs=performance.now()-n,this.bootPhase="allocate",this.hostMutationEpoch+=1,{allocatedEngines:a,guestRamBytes:this.ramBytes,addrBits:this.ramAddrBits,allocateMs:this.allocateMs}}loadKernel(e,t,n){return this.enqueueInstanceOp(()=>this._loadKernelUnlocked(e,t,n))}loadInitrd(e,t){return this.enqueueInstanceOp(()=>{if(this.ensureLive(),!e||e.byteLength===0){this.loadedInitrd=null,this.initrdPa=0;return}this.loadedInitrd=new Uint8Array(e);const n=Math.max(0,this.ramBytes-8192-e.byteLength&-4096);this.initrdPa=(t??Lt+n)>>>0,this.hostMutationEpoch+=1})}dispatchAqv2Mailbox(e){return this.enqueueInstanceOp(async()=>{this.ensureLive();const t=1095849522,n=await this._readMemoryUnlocked(e>>>0,128),r=new DataView(n.buffer,n.byteOffset,n.byteLength),a=r.getUint32(0,!0);if(a!==t)throw new Error(`Invalid AQV2 mailbox magic 0x${a.toString(16).padStart(8,"0")} (expected 0x41515632)`);const i=Math.max(32,(r.getUint32(12,!0)||256)&-32),o=(r.getUint32(16,!0)||1000001)|1,c=r.getUint32(20,!0)||256,l=BigInt(r.getUint32(24,!0)),u=BigInt(r.getUint32(28,!0)),d=l===0n&&u===0n?bu:l|u<<32n,_=r.getUint32(32,!0)||539365889,f=await(this.stackedCapacityExecutor??(this.stackedCapacityExecutor=new xu({device:this.device,deviceName:this.deviceName,wgslSource:this.stackedCapacityWgslSource}))).execute({nElements:i,oddStride:o,fibTicks:c,crtModuli:[1048571,262139,1048573],crtSteps:d,payloadSeed:_,executionMode:"fused-common-spine",retainGeometry:!1,materializeSwirl1M:!1,useVessel:!0,productionSinglePass:!0,runNativeCounterparts:!1,confirmGpuCoordinated:!0}),h=new Uint8Array(n),g=new DataView(h.buffer,h.byteOffset,h.byteLength);g.setUint32(4,f.allPassed?0:1,!0),g.setUint32(8,this.isFallbackAdapter?0:1,!0);const m=BigInt(f.parity.outputDigest64.startsWith("0x")?f.parity.outputDigest64:`0x${f.parity.outputDigest64}`);return g.setUint32(40,Number(m&0xffffffffn)>>>0,!0),g.setUint32(44,Number(m>>32n&0xffffffffn)>>>0,!0),await this._writeMemoryUnlocked(e>>>0,h),this.hostMutationEpoch+=1,{magic:t,status:f.allPassed?0:1,crtSteps:d,nElements:f.nElements,outputDigest64:f.parity.outputDigest64,gpuExecuted:!this.isFallbackAdapter,elapsedMs:f.aquariusTimings.coldTotalChargedMs}})}_loadKernelUnlocked(e,t,n){this.ensureLive();const r=performance.now();n!==void 0&&(this.fetchMs=n),this.loadedImage=new Uint8Array(e),this.loadedDtb=t.byteLength>=40?Wl(t,this.ramBytes):new Uint8Array(t);const a=this.ramBytes-this.loadedDtb.byteLength-256&-16;return this.entryPc=Lt,this.dtbPa=Lt+a>>>0,this.loadMs=performance.now()-r,this.bootPhase="load",this.hostMutationEpoch+=1,{entryPc:this.entryPc,dtbPa:this.dtbPa,loadMs:this.loadMs}}resetCold(e){return this.enqueueInstanceOp(()=>this._resetColdUnlocked(e))}async _resetColdUnlocked(e){this.ensureLive();const t=performance.now();this.cancelled=!1,this.uartTxAccum=[],this.uartTranscript="",this.uartRxTail=0,this.promptReached=!1,this.resetToPromptMs=0,this.syncOverheadMs=0,this.totalExecMs=0,this.guestMemTotalKb=null,this.guestMemAvailKb=null,await this.clearGpuMemoryPages();const n=!!(this.loadedImage&&this.loadedDtb);n&&this.loadedImage&&this.loadedDtb&&(await this.bulkLoadBytesToGpu(0,this.loadedImage),await this.bulkLoadBytesToGpu(this.dtbPa-Lt>>>0,this.loadedDtb),this.loadedInitrd&&this.initrdPa>=Lt&&await this.bulkLoadBytesToGpu(this.initrdPa-Lt>>>0,this.loadedInitrd));const r=(e??this.entryPc)>>>0,a=new Uint32Array([r,this.dtbPa>>>0,n?1:0]);this.device.queue.writeBuffer(this.stateBuf,mh*4,a);const i=this.device.createCommandEncoder(),o=i.beginComputePass();o.setBindGroup(0,this.group0BindGroup),o.setPipeline(this.pipelines.resetCold),o.dispatchWorkgroups(1,1,1),o.end(),i.copyBufferToBuffer(this.stateBuf,0,this.stateStageBuf,0,Xs),this.device.queue.submit([i.finish()]),this.gpuDispatches+=1,this.cachedStateU32=await this.readStagingU32(this.stateStageBuf,Xs),this.resetMs=performance.now()-t,this.bootPhase="reset",this.hostMutationEpoch+=1}advance(e){return this.enqueueInstanceOp(()=>this._advanceUnlocked(e))}async _advanceUnlocked(e){this.ensureLive(),this.cancelled=!1,(this.bootPhase==="reset"||this.bootPhase==="load")&&(this.bootPhase="guest-execution-to-prompt");const t=performance.now(),n=e.maxInstructions??2147483647,r=e.maxCycles??2147483647,a=e.maxWallMs??0,i=!!e.stopAtPrompt,o=!!e.stopOnSyscon;let c=Math.max(1,e.batchSize??Math.min(n,this.adaptiveBatchInsns)),l=0,u=0,d=!1,_=0;const p=[];for(;l<n&&u<r&&!(this.cancelled||this.disposeRequested||a>0&&performance.now()-t>=a);){const h=performance.now(),g=Math.min(c,n-l),m=Math.min(r-u,2147483647),v=new Uint32Array([g>>>0,m>>>0,o?1:0,i?1:0]);this.device.queue.writeBuffer(this.stateBuf,hh*4,v),this.device.queue.writeBuffer(this.stateBuf,zu*4,new Uint32Array([0])),i&&(this.promptReached||this.device.queue.writeBuffer(this.stateBuf,wh*4,new Uint32Array([0])));const M=this.device.createCommandEncoder(),S=M.beginComputePass();S.setBindGroup(0,this.group0BindGroup),S.setPipeline(this.stepPipeline),S.dispatchWorkgroups(1,1,1),S.end(),M.copyBufferToBuffer(this.stateBuf,0,this.stateStageBuf,0,Xs),this.device.queue.submit([M.finish()]),this.gpuDispatches+=1;const w=await this.readStagingU32(this.stateStageBuf,Xs);this.cachedStateU32=w;const y=Math.max(.01,performance.now()-h),B=w[fh]>>>0,x=w[gh]>>>0,P=w[Bo]>>>0,k=w[zu]>>>0;if((B>0||x>0||k>0||w[Gu]!==0)&&(this.hostMutationEpoch+=1),B>0&&P===ch&&(this.emaDispatchMs=this.emaDispatchMs===null?y:this.emaDispatchMs*.7+y*.3,this.lastUsefulInsnsPerSec=B*1e3/y,!e.batchSize)){const T=this.stepPipeline===this.pipelines.stepParticleFast&&i&&!this.promptReached,A=T?Math.max(350,this.targetInteractiveChunkMs):this.targetInteractiveChunkMs,L=T?2e6:this.stepPipeline===this.pipelines.stepParticleFast?524288:16384;y<A*.5&&B>=c?this.adaptiveBatchInsns=Math.min(L,Math.max(c*2,64)):y>A*1.6&&this.adaptiveBatchInsns>32&&(this.adaptiveBatchInsns=Math.max(32,Math.floor(this.adaptiveBatchInsns*.65))),this.session.provenBatchByProfile.set(this.profileKey,this.adaptiveBatchInsns),c=Math.min(n-l-B,this.adaptiveBatchInsns),c<1&&(c=1)}if(l+=B,u+=x,w[Gu]!==0&&(d=!0,_=w[vh]>>>0),k>0){const T=Math.min(k,Na),A=this.device.createCommandEncoder();A.copyBufferToBuffer(this.uartIoBuf,Na*4,this.uartTxStageBuf,0,T*4),this.device.queue.submit([A.finish()]);const L=await this.readStagingU32(this.uartTxStageBuf,T*4),F=new Uint8Array(T);for(let C=0;C<T;C++){const O=L[C]&255;F[C]=O,p.push(O),this.uartTxAccum.push(O)}const N=new TextDecoder().decode(F);this.uartTranscript+=N;const D=Xh(this.uartTranscript);D.totalKb!==null&&(this.guestMemTotalKb=D.totalKb),D.availKb!==null&&(this.guestMemAvailKb=D.availKb),!this.promptReached&&Lh.test(this.uartTranscript)&&(this.promptReached=!0,this.resetToPromptMs=this.totalExecMs+(performance.now()-t),this.bootPhase="interactive")}if(this.cancelled||this.disposeRequested)break;if(P===Lu){await this.growPoolCapacity(Math.min(this.numGuestPages,this.poolCapacityPages*2));continue}if(P===dh){this.promptReached||(this.promptReached=!0,this.resetToPromptMs=this.totalExecMs+(performance.now()-t),this.bootPhase="interactive");break}if(P===lh)break;if(P===Du)throw new Error(`WebGPU RV32 RAM OOB fault at 0x${(w[Nu]>>>0).toString(16)}`);if(P!==uh&&x===0)break}const f=performance.now()-t;return this.totalExecMs+=f,{instructions:l,cycles:u,elapsedMs:f,uartTxBytes:Uint8Array.from(p),sysconWritten:d,sysconVal:_,cancelled:this.cancelled}}async submit(e){this.ensureLive();const t=performance.now();if(e.kind==="m1-composed-gray-stride"){const n=e.m1LogicalStride??1000001,r=e.m1Inputs??Uint32Array.from([0,1,42,1048575]),{outputs:a,syncMs:i}=await this.executeM1OnGpu(n,r);return{kind:e.kind,elapsedMs:performance.now()-t,syncMs:i,instructions:r.length,cycles:1,m1Outputs:a}}if(e.kind==="uart-shell-command")return this.enqueueInstanceOp(async()=>{this._readUartUnlocked();const n=e.command??"",r=n.endsWith(`
`)?n:`${n}
`;this._writeUartUnlocked(r);const a=e.promptPattern??Dh,i=e.budget?.maxInstructions??5e5,o=e.budget?.maxWallMs??15e3,c=this.syncOverheadMs;let l=0,u=0,d="";const _=performance.now(),p=this.stepPipeline===this.pipelines.stepParticleFast?65536:256;for(;l<i&&performance.now()-_<o&&!(this.cancelled||this.disposeRequested);){const f=Math.min(p,i-l),h=await this._advanceUnlocked({maxInstructions:f});if(this._readUartUnlocked(),l+=h.instructions,u+=h.cycles,h.uartTxBytes.length>0&&(d+=new TextDecoder().decode(h.uartTxBytes),a.test(d))){this.bootPhase="interactive";break}if(h.cancelled||h.sysconWritten||h.cycles===0)break}return{kind:e.kind,elapsedMs:performance.now()-t,syncMs:this.syncOverheadMs-c,instructions:l,cycles:u,uartOutput:d,stateSha256:await this._computeStateSha256Unlocked()}});if(e.kind==="composed-capacity-workload"){const n=e.residentGpuConfig,r=n?{...n,productionSinglePass:n.productionSinglePass??(n.warmIters===void 0&&n.runNativeCounterparts===void 0),confirmGpuCoordinated:n.confirmGpuCoordinated??!0}:{nElements:Math.max(32,(e.fibWordGroups32??256)*32&-32),oddStride:e.m1LogicalStride??1000001,fibTicks:e.fibTicks??256,crtModuli:[1048571,262139,1048573],crtSteps:bu,payloadSeed:539365680,executionMode:"fused-common-spine",retainGeometry:!1,materializeSwirl1M:!1,useVessel:!0,productionSinglePass:!0,runNativeCounterparts:!1,confirmGpuCoordinated:!0},i=await(this.stackedCapacityExecutor??(this.stackedCapacityExecutor=new xu({device:this.device,deviceName:this.deviceName,wgslSource:this.stackedCapacityWgslSource}))).execute(r);return this.getOrCreateSessionCapacityController().recordUsefulWorkObservation({engineCount:1,usefulWorkUnits:i.nElements,elapsedMs:Math.max(.05,i.aquariusTimings.warmGpuMedianMs),allocatedBytes:i.aquariusResidentGpuBytes,verified:i.allPassed}),{kind:e.kind,elapsedMs:i.aquariusTimings.coldTotalChargedMs,syncMs:i.aquariusTimings.deviceToHostMs,instructions:i.nElements,cycles:i.fibTicks,stackedOutputs:i.outputWords,residentStackedCapacity:i}}if(e.kind==="independent-batch"){const{loadedImage:n,loadedDtb:r,entryPc:a}=await this.enqueueInstanceOp(()=>({loadedImage:this.loadedImage,loadedDtb:this.loadedDtb,entryPc:this.entryPc})),i=e.rv32Programs,o=e.batchCommands??[],c=i&&i.length>0?i.length:Math.max(1,o.length),l=`${this.profileKey}:${this.actualMode}:${this.policy.erasureMode}`,u=this.session.warmEnginePools.get(l)??[];this.session.warmEnginePools.set(l,u);const d=64*ys*this.wordBytes+2*1024*1024+(i&&i.length>0?Math.min(8*1024*1024,this.policy.defaultGuestRamBytes*2):0),_=this.getOrCreateSessionCapacityController();_.setPerWorkerEstimatedBytes(d);const p=_.getLedger(),f=_.planElasticDispatch(c),h=Math.max(1,Math.min(c,f.boundedBatchConcurrency,this.policy.maxIndependentEngines)),g=[];try{for(let x=0;x<h;x++){let P=u.pop();for(;P&&P.isDisposedOrClosing();)p.release(P.instanceLedgerId),P=u.pop();if(P){this.warmBufferReuseHits+=1;const k=P.getPrivateAllocatedBytes();p.tryReserve({engineId:P.instanceLedgerId,role:"active-worker",bytes:k,largestSingleBufferBytes:P.ramPoolBuf.size}),p.commitActual(P.instanceLedgerId,k)}else{const k=`webgpu-pending-${Date.now()}-${x}`,T=p.tryReserve({engineId:k,role:"active-worker",bytes:d,largestSingleBufferBytes:64*ys*this.wordBytes});if(!T.granted){if(g.length>0)break;throw new Error(`WebGPU independent-batch allocation denied by budget: ${T.reason}`)}try{P=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:this.scheduleMode,workgroupSize:this.workgroupSize,codecFamily:this.codecFamily,mode:this.actualMode,policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:64,isWorkerInstance:!0}),p.release(k);const A=P.getPrivateAllocatedBytes();p.tryReserve({engineId:P.instanceLedgerId,role:"active-worker",bytes:A,largestSingleBufferBytes:P.ramPoolBuf.size}),p.commitActual(P.instanceLedgerId,A)}catch(A){if(p.release(k),_.recordAllocationFailure(d,1+g.length+this.countAllSessionWarmWorkers()),g.length>0)break;throw A}}g.push(P)}if(_.setLiveCounts({requestedEngines:1+c,readyWorkers:this.countAllSessionWarmWorkers()+g.length,activeWorkers:g.length}),i&&i.length>0){const x=new Array(i.length);let P=0;await Promise.all(g.map(async(F,N)=>{for(;!(this.cancelled||this.disposeRequested);){const D=P++;if(D>=i.length)break;const C=i[D],O=(C.entryPc??Lt)>>>0;await F.resetCold(O),await F.writeMemory(O,C.programBytes);const R=performance.now(),j=await F.advance({maxInstructions:C.maxInstructions,stopOnSyscon:!0}),q=Math.max(.01,performance.now()-R),$=(await F.snapshot()).x[10]>>>0,Z=await F.computeStateSha256();x[D]={id:C.id,engineIndex:N+1,x10:$,instructions:j.instructions,cycles:j.cycles,elapsedMs:q,matchedExpectation:C.expectedX10===void 0||$===C.expectedX10>>>0,stateSha256:Z}}}));const k=x.filter(Boolean),T=k.reduce((F,N)=>F+N.instructions,0),A=k.reduce((F,N)=>F+N.cycles,0),L=Math.max(.05,performance.now()-t);return _.recordUsefulWorkObservation({engineCount:g.length,usefulWorkUnits:T,elapsedMs:L,allocatedBytes:p.snapshot().totalReservedBytes,verified:!0}),{kind:e.kind,elapsedMs:L,syncMs:0,instructions:T,cycles:A,rv32BatchOutputs:k,stateSha256:await this.computeStateSha256()}}const m=e.budget??{maxInstructions:64},v=new Array(c);let M=0;await Promise.all(g.map(async x=>{for(;!(this.cancelled||this.disposeRequested);){const P=M++;if(P>=c)break;n&&r&&await x.loadKernel(n,r,0),await x.resetCold(a);const k=performance.now(),T=o[P]??"";T.length>0&&await x.writeUart(T.endsWith(`
`)?T:`${T}
`);const A=await x.advance(m),L=A.uartTxBytes.length>0?new TextDecoder().decode(A.uartTxBytes):"";v[P]={index:P,command:T,output:L,elapsedMs:performance.now()-k,instructions:A.instructions,cycles:A.cycles}}}));const S=v.filter(Boolean),w=S.reduce((x,P)=>x+P.instructions,0),y=S.reduce((x,P)=>x+P.cycles,0),B=Math.max(.05,performance.now()-t);return _.recordUsefulWorkObservation({engineCount:g.length,usefulWorkUnits:w,elapsedMs:B,allocatedBytes:p.snapshot().totalReservedBytes,verified:!0}),{kind:e.kind,elapsedMs:B,syncMs:0,instructions:w,cycles:y,batchOutputs:S.map(({index:x,command:P,output:k,elapsedMs:T})=>({index:x,command:P,output:k,elapsedMs:T}))}}finally{const m=_.computeWarmTarget(),v=p.computeBudgetFeasibleWorkers(d),M=_.snapshot().pressureActive?Math.min(m.warmTargetWorkers,v,Math.floor(m.warmTargetWorkers/2)):Math.min(m.warmTargetWorkers,v,this.policy.maxIndependentEngines);for(const S of g)if(!S.isDisposedOrClosing()&&!this.disposeRequested&&u.length<M){const w=S.getPrivateAllocatedBytes();p.tryReserve({engineId:S.instanceLedgerId,role:"warm-worker",bytes:w,largestSingleBufferBytes:S.ramPoolBuf.size}),p.commitActual(S.instanceLedgerId,w),u.push(S)}else p.release(S.instanceLedgerId),await S.dispose();for(;u.length>M;){const S=u.pop();p.release(S.instanceLedgerId),await S.dispose()}_.setLiveCounts({activeWorkers:0,readyWorkers:this.countAllSessionWarmWorkers()})}}return this.enqueueInstanceOp(async()=>{const n=this.syncOverheadMs,r=await this._advanceUnlocked(e.budget??{maxInstructions:256}),a=this._readUartUnlocked();return{kind:e.kind,elapsedMs:r.elapsedMs,syncMs:this.syncOverheadMs-n,instructions:r.instructions,cycles:r.cycles,uartOutput:a.length>0?new TextDecoder().decode(a):"",stateSha256:await this._computeStateSha256Unlocked()}})}async executeM1OnGpu(e,t){const n=await Jh(this.session),r=n.opChain;let a;n.opChain=new Promise(i=>{a=i}),await r;try{this.ensureLive();const i=td(e,20,7);if(!n.initialized){const p=this.device.createBuffer({size:4,usage:oe.STORAGE}),f=this.device.createBuffer({size:4,usage:oe.STORAGE});this.device.queue.writeBuffer(n.m1CfgBuf,0,new Uint32Array([Xa,i.encMul,i.decMul,0]));const h=this.device.createBindGroup({layout:n.writePosition.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n.m1CfgBuf}},{binding:1,resource:{buffer:n.positionsBuf}}]}),g=this.device.createBindGroup({layout:n.readAndAdvance.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n.m1CfgBuf}},{binding:1,resource:{buffer:n.positionsBuf}},{binding:2,resource:{buffer:n.nextQBuf}}]}),m=this.device.createCommandEncoder(),v=m.beginComputePass();v.setPipeline(n.writePosition),v.setBindGroup(0,h),v.dispatchWorkgroups(Xa/256,1,1),v.setPipeline(n.readAndAdvance),v.setBindGroup(0,g),v.dispatchWorkgroups(Xa/256,1,1),v.end(),this.device.queue.submit([m.finish()]),this.gpuDispatches+=2,await lr(this.session,this.device.queue.onSubmittedWorkDone()),p.destroy(),f.destroy(),n.initialized=!0}if(t.length===0)return{outputs:new Uint32Array(0),syncMs:0};const o=t.length*4;if(!n.warmInBuf||!n.warmOutBuf||!n.warmStageBuf||n.warmCapacityU32<t.length){const p=Math.max(4096,t.length,n.warmCapacityU32*2),f=p*4;n.warmInBuf?.destroy(),n.warmOutBuf?.destroy(),n.warmStageBuf?.destroy(),n.warmInBuf=this.device.createBuffer({size:f,usage:oe.STORAGE|oe.COPY_DST}),n.warmOutBuf=this.device.createBuffer({size:f,usage:oe.STORAGE|oe.COPY_SRC}),n.warmStageBuf=this.device.createBuffer({size:f,usage:oe.MAP_READ|oe.COPY_DST}),n.warmBgApply=this.device.createBindGroup({layout:n.applyConjugateStride.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n.m1CfgBuf}},{binding:2,resource:{buffer:n.nextQBuf}},{binding:3,resource:{buffer:n.warmInBuf}},{binding:4,resource:{buffer:n.warmOutBuf}}]}),n.warmCapacityU32=p,this.warmBufferAllocations+=3}else this.warmBufferReuseHits+=1;this.device.queue.writeBuffer(n.warmInBuf,0,t),this.device.queue.writeBuffer(n.m1CfgBuf,0,new Uint32Array([t.length>>>0,i.encMul,i.decMul,0]));const c=this.device.createCommandEncoder(),l=c.beginComputePass();l.setPipeline(n.applyConjugateStride),l.setBindGroup(0,n.warmBgApply),l.dispatchWorkgroups(Math.ceil(t.length/256),1,1),l.end(),c.copyBufferToBuffer(n.warmOutBuf,0,n.warmStageBuf,0,o),this.device.queue.submit([c.finish()]),this.gpuDispatches+=1;const u=performance.now();await lr(this.session,n.warmStageBuf.mapAsync(Fu,0,o));const d=new Uint32Array(n.warmStageBuf.getMappedRange(0,o).slice(0));n.warmStageBuf.unmap();const _=performance.now()-u;return{outputs:d,syncMs:_}}finally{a()}}readUart(){return this.ensureLive(),this._readUartUnlocked()}_readUartUnlocked(){if(this.uartTxAccum.length===0)return new Uint8Array(0);const e=Uint8Array.from(this.uartTxAccum);return this.uartTxAccum=[],e}writeUart(e){return this.enqueueInstanceOp(()=>{this._writeUartUnlocked(e)})}_writeUartUnlocked(e){this.ensureLive();const t=typeof e=="string"?new TextEncoder().encode(e):e;if(t.length!==0){for(let n=0;n<t.length;n++){const r=this.uartRxTail%Na;this.device.queue.writeBuffer(this.uartIoBuf,r*4,new Uint32Array([t[n]&255])),this.uartRxTail=this.uartRxTail+1>>>0}this.device.queue.writeBuffer(this.stateBuf,bh*4,new Uint32Array([this.uartRxTail])),this.hostMutationEpoch+=1}}readMemory(e,t){return this.enqueueInstanceOp(()=>this._readMemoryUnlocked(e,t))}async _readMemoryUnlocked(e,t){if(this.ensureLive(),t<=0)return new Uint8Array(0);const n=(e>>>0)-Lt;if(n<0||n+t>this.ramBytes)throw new RangeError(`readMemory out of bounds: 0x${(e>>>0).toString(16)} + ${t}`);const r=n>>>2,i=(n+t-1>>>2)-r+1,o=i*4,{buf:c,g1:l}=this.ensureWarmTransferBuf(o),u=this.ensureWarmTransferStageBuf(o);this.uploadCodecUniform([r,i,0,0]);const d=this.device.createCommandEncoder(),_=d.beginComputePass();_.setBindGroup(0,this.group0BindGroup),_.setBindGroup(1,l),_.setPipeline(this.pipelines.readWords),_.dispatchWorkgroups(Math.ceil(i/256),1,1),_.end(),d.copyBufferToBuffer(c,0,u,0,o),this.device.queue.submit([d.finish()]),this.gpuDispatches+=1;const p=await this.readStagingU32(u,o),f=new Uint8Array(p.buffer,p.byteOffset,o),h=n&3;return f.slice(h,h+t)}writeMemory(e,t){return this.enqueueInstanceOp(()=>this._writeMemoryUnlocked(e,t))}async _writeMemoryUnlocked(e,t){if(this.ensureLive(),t.length===0)return;const n=(e>>>0)-Lt;if(n<0||n+t.length>this.ramBytes)throw new RangeError(`writeMemory out of bounds: 0x${(e>>>0).toString(16)} + ${t.length}`);const r=65536;let a=0;for(;a<t.length;){const i=Math.min(r,t.length-a),o=t.subarray(a,a+i),c=Math.max(1,Math.ceil(i/4)),l=new ArrayBuffer(c*4);new Uint8Array(l).set(o);const u=new Uint32Array(l),{buf:d,g1:_}=this.ensureWarmTransferBuf(u.byteLength);this.device.queue.writeBuffer(d,0,u),this.uploadCodecUniform([n+a>>>0,i>>>0,0,0]);const p=this.device.createCommandEncoder(),f=p.beginComputePass();f.setBindGroup(0,this.group0BindGroup),f.setBindGroup(1,_),f.setPipeline(this.pipelines.writeBytes),f.dispatchWorkgroups(1,1,1),f.end(),p.copyBufferToBuffer(this.stateBuf,0,this.stateStageBuf,0,Xs),this.device.queue.submit([p.finish()]),this.gpuDispatches+=1;const h=await this.readStagingU32(this.stateStageBuf,Xs);if(this.cachedStateU32=h,h[Bo]===Lu){await this.growPoolCapacity(Math.min(this.numGuestPages,this.poolCapacityPages*2));continue}if(h[Bo]===Du)throw new RangeError(`WebGPU writeMemory OOB at 0x${(h[Nu]>>>0).toString(16)}`);this.hostMutationEpoch+=1,a+=i}}growMemory(e){return this.enqueueInstanceOp(()=>this._growMemoryUnlocked(e))}async _growMemoryUnlocked(e){this.ensureLive();const t=this.ramBytes;if(e<=t)return{oldBytes:t,newBytes:this.ramBytes,addrBits:this.ramAddrBits};let n=this.ramAddrBits;for(;(1<<n)*4<e;)n++;if(n>28)throw new Error(`Requested guest RAM ${e} exceeds 1 GiB addressing guard`);const r=1<<n,a=r*4,i=this.numGuestPages,o=r>>>Mo,c=this.pageMetaBuf,l=this.device.createBuffer({size:o*2*4,usage:oe.STORAGE|oe.COPY_SRC|oe.COPY_DST});this.ramAddrBits=n,this.ramWords=r,this.ramBytes=a,this.numGuestPages=o,this.pageMetaBuf=l,this.uploadConfigUniform(),this.rebuildGroup0BindGroup();const u=this.device.createCommandEncoder(),d=u.beginComputePass();return d.setBindGroup(0,this.group0BindGroup),d.setPipeline(this.pipelines.initPageTable),d.dispatchWorkgroups(Math.ceil(o/256),1,1),d.end(),u.copyBufferToBuffer(c,0,l,0,i*4),u.copyBufferToBuffer(c,i*4,l,o*4,i*4),this.device.queue.submit([u.finish()]),this.gpuDispatches+=1,await lr(this.session,this.device.queue.onSubmittedWorkDone()),c.destroy(),this.hostMutationEpoch+=1,{oldBytes:t,newBytes:a,addrBits:n}}snapshot(){return this.enqueueInstanceOp(()=>this._snapshotUnlocked())}async _snapshotUnlocked(){this.ensureLive();const e=this.device.createCommandEncoder(),t=e.beginComputePass();t.setBindGroup(0,this.group0BindGroup),t.setBindGroup(1,this.snapG1BindGroup),t.setPipeline(this.pipelines.exportSnapshot),t.dispatchWorkgroups(1,1,1),t.end(),e.copyBufferToBuffer(this.snapTransferBuf,0,this.snapStageBuf,0,ur*4),this.device.queue.submit([e.finish()]),this.gpuDispatches+=1;const n=await this.readStagingU32(this.snapStageBuf,ur*4);return Eo(n).arch}computeStateSha256(){return this.enqueueInstanceOp(()=>this._computeStateSha256Unlocked())}async _computeStateSha256Unlocked(){if(this.ensureLive(),this.cachedStateSha256!==null&&this.cachedSha256Epoch===this.hostMutationEpoch)return this.cachedStateSha256;const e=this.ramWords*4,{xferBuf:t,g1:n,stageBuf:r}=this.ensureWarmRamExportBufs(e),a=this.device.createCommandEncoder(),i=a.beginComputePass();i.setBindGroup(0,this.group0BindGroup),i.setBindGroup(1,this.snapG1BindGroup),i.setPipeline(this.pipelines.exportSnapshot),i.dispatchWorkgroups(1,1,1),i.setBindGroup(1,n),i.setPipeline(this.pipelines.exportRam),i.dispatchWorkgroups(Math.ceil(this.ramWords/256),1,1),i.end(),a.copyBufferToBuffer(this.snapTransferBuf,0,this.snapStageBuf,0,ur*4),a.copyBufferToBuffer(t,0,r,0,e),this.device.queue.submit([a.finish()]),this.gpuDispatches+=2;const[o,c]=await Promise.all([this.readStagingU32(this.snapStageBuf,ur*4),this.readStagingU32(r,e)]),{arch:l}=Eo(o),u=Gl(l,c);return this.cachedStateSha256=u,this.cachedSha256Epoch=this.hostMutationEpoch,this.cachedSha256Instructions=ft(this.cachedStateU32,Mi),u}getStateSha256Status(){this.ensureLive();const e=ft(this.cachedStateU32,Mi),t=this.cachedStateSha256!==null&&this.cachedSha256Epoch===this.hostMutationEpoch;return{sha256:this.cachedStateSha256,isFresh:t,computedAtInstructions:this.cachedSha256Instructions,currentInstructions:e,mutationEpoch:this.hostMutationEpoch,computedAtEpoch:this.cachedSha256Epoch}}exportAuthoritativeCoreParticles(){return this.enqueueInstanceOp(()=>this._exportAuthoritativeCoreParticlesUnlocked())}async _exportAuthoritativeCoreParticlesUnlocked(){this.ensureLive();const e=this.device.createCommandEncoder(),t=e.beginComputePass();t.setBindGroup(0,this.group0BindGroup),t.setBindGroup(1,this.snapG1BindGroup),t.setPipeline(this.pipelines.exportSnapshot),t.dispatchWorkgroups(1,1,1),t.end(),e.copyBufferToBuffer(this.snapTransferBuf,0,this.snapStageBuf,0,ur*4),e.copyBufferToBuffer(this.coreCoordsBuf,0,this.coreCoordsStageBuf,0,mn*this.wordBytes),e.copyBufferToBuffer(this.stateBuf,0,this.stateStageBuf,0,Xs),this.device.queue.submit([e.finish()]),this.gpuDispatches+=1;const[n,r,a]=await Promise.all([this.readStagingU32(this.snapStageBuf,ur*4),this.readStagingU32(this.coreCoordsStageBuf,mn*this.wordBytes),this.readStagingU32(this.stateStageBuf,Xs)]);this.cachedStateU32=a;const{arch:i,coreWords32:o}=Eo(n),c=this.wordBytes/4,l=new Float32Array(r.buffer,r.byteOffset,r.length),u=new Float32Array(mn*this.floatsPerWord),d=new Uint32Array(mn);for(let _=0;_<mn;_++){const p=_*c,f=_*this.floatsPerWord;for(let h=0;h<this.floatsPerWord;h++)u[f+h]=l[p+h];d[_]=r[p+this.floatsPerWord]>>>0}return{codecFamily:this.codecFamily,actualMode:this.actualMode,computeBackend:"webgpu-wgsl",isGpuCompute:!0,floatsPerWord:this.floatsPerWord,wordCount:mn,coreWords32:o,coreCoords:u,coreWordSteps:d,instructions:ft(a,Mi),cycles:ft(a,qu),pc:i.pc>>>0,x10:i.x[10]>>>0,stateMutationSeq:a[xh]>>>0,codec:this.refCodec}}observe(){this.ensureLive();const e=this.cachedStateU32,t=this.ir.levels.comb_fetch.num_levels+this.ir.levels.comb_pre.num_levels+this.ir.levels.comb_post.num_levels,n=this.totalExecMs,r=this.fetchMs+this.compileMs+this.allocateMs+this.loadMs+this.resetMs,a=this.promptReached?this.resetToPromptMs:null,i=a===null?null:r+a,o=r+n,c=e[ra]>>>0,l=e[Wu]>>>0,u=c*ys,d=u*4,_=Math.max(0,this.ramBytes-d),p=this.codecFamily==="pass_h"?1:2,f=mn*p,h=u*p,g=f+h,m=this.refCodec.bitsPerParticle,v=this.refCodec.footprint.usableIntegerBitsPerParticle,M=32n*(5n*BigInt(this.ramWords)-4n),S=this.ir.manifest.counts.total_core_junctions,w=BigInt(32*(2+this.ramAddrBits*4)),y=ft(e,Ph),B=ft(e,Ah),x=ft(e,Th),P=ft(e,Ch),k=ft(e,Fh),T=ft(e,Rh),A=ft(e,Eh),L=this.cfgBuf.size+this.codecUniformBuf.size+this.irTablesBuf.size+this.coreCoordsBuf.size+this.pageMetaBuf.size+this.uartIoBuf.size+this.stateBuf.size+this.snapTransferBuf.size+(this.warmTransferBuf?this.warmTransferBuf.size:0)+(this.warmRamExportBuf?this.warmRamExportBuf.size:0),F=u*this.wordBytes,N=L+F,D=L+this.ramPoolBuf.size,C=this.stateStageBuf.size+this.uartTxStageBuf.size+this.snapStageBuf.size+this.coreCoordsStageBuf.size+(this.warmTransferStageBuf?this.warmTransferStageBuf.size:0)+(this.warmRamExportStageBuf?this.warmRamExportStageBuf.size:0)+this.cachedStateU32.byteLength,O=this.codecFamily==="pass_h"?{minSafetyMargin:11.84,marginPsi:13.02,marginLam:11.84,marginShell:11.95,observedErrors:0}:{minSafetyMargin:16,marginPsi:16,marginLam:16,marginShell:16,observedErrors:0},R=Number(T+A)*4,j=this.totalExecMs>.05?Math.round(R/(this.totalExecMs/1e3)):null,q=new Float32Array(e.buffer,e.byteOffset,e.length),Q=Math.min(6,e[Oh]>>>0),$=Q>0?Float32Array.from(q.subarray(Vu,Vu+Q)):null,Z=this.a0Pack?this.a0Pack.totalOps:this.ir.manifest.counts.combinational_junctions,se=this.a0Pack?this.a0Pack.totalLevels:t,ne=this.a0Pack?this.a0Pack.totalEpochs:Wa,W=this.a0Pack?Po:Ao,te={scheduleMode:this.scheduleMode,combOpsPerCycle:Z,combLevelsPerCycle:se,combBarriersPerCycle:ne,baselineRawBarriers:Wa,barrierReductionVs503:Number((Wa/Math.max(1,ne)).toFixed(3)),workgroupSize:this.workgroupSize,workgroupSramBytes:W,zeroAtomicSram:this.a0Pack!==null,isSoftwareFallback:this.isFallbackAdapter,measurementClass:this.isFallbackAdapter?"software-fallback-webgpu":"hardware-webgpu",warmBufferReuseHits:this.warmBufferReuseHits,warmBufferAllocations:this.warmBufferAllocations};return{contractVersion:Iu,adapter:`webgpu-wgsl-${this.codecFamily}-${this.scheduleMode}-rv32`,backend:"webgpu-wgsl",isGpuCompute:!0,renderBackendHint:"webgpu",deviceName:this.deviceName,actualMode:this.actualMode,bufferOwnership:"gpu-device-buffer",bootPhase:this.bootPhase,coldBootDefault:!0,promptReached:this.promptReached,fallbackReason:this.isFallbackAdapter?`Software/fallback WebGPU adapter (${this.deviceName}) — timings measure software fallback only, not hardware GPU acceleration`:null,allocation:{isa:this.spec.isa,independentEngines:this.spec.independentEngines??1,intraMachineWorkgroups:this.spec.intraMachineWorkgroups??1},counts:{coreLogicalJunctions:S,ramLogicalJunctions:M,totalLogicalJunctions:BigInt(S)+M,dagCriticalPathLevels:se,instructions:ft(e,Mi),cycles:ft(e,qu),coreStructuralEvals:ft(e,Sh),coreRelaxEvals:ft(e,Mh),ramJunctionEvals:ft(e,kh),coreAllocatedParticles:f,totalAllocatedParticles:g,particleEncodeOps:y+x,particleDecodeOps:B+P,particleRoundtripOps:k,totalParticleOps:y+B+x+P,coreDiscardedBits:ft(e,Bh)},memory:{requestedGuestBytes:this.ramBytes,committedGuestBytes:d,availableGuestBytes:_,guestMeminfoTotalKb:this.guestMemTotalKb,guestMeminfoAvailableKb:this.guestMemAvailKb,addrBits:this.ramAddrBits,allocatedPages:c,dirtyPages:l,allocatedParticles:h,bitsPerParticle:m,usableIntegerBitsPerParticle:v,logicalEncodedBits:Math.round(g*m),logicalRamJunctions:M,evalsPerWordRead:w,measuredResidentHostBytes:C,measuredGpuBufferBytes:N,allocatedGpuPoolBytes:D,sharedTableBytes:this.geomTablesBuf.size,erasureMode:this.policy.erasureMode,retainedAncillaBits:ft(e,Uh),discardedBits:ft(e,Ih),bandwidthBytesPerSec:j},timings:{fetchMs:this.fetchMs,compileMs:this.compileMs,allocateMs:this.allocateMs,loadMs:this.loadMs,resetMs:this.resetMs,resetToPrefixMs:n,resetToPromptMs:a,syncOverheadMs:this.syncOverheadMs,clickToPrefixMs:o,clickToPromptMs:i,totalExecMs:this.totalExecMs},errorMargin:O,sampleCoords:$,stateSha256Status:this.getStateSha256Status(),schedule:te,operatingPolicy:{policy:"peak-sustained-useful-throughput",workloadKind:"session-default",chosenProfileId:`webgpu-wgsl:${this.codecFamily}:${this.scheduleMode}`,codecFamily:this.codecFamily,economicKneeEngines:Math.max(1,Math.floor(this.getOrCreateSessionCapacityController().snapshot().safeUsefulCeilingEngines/4)),throughputOptimumEngines:this.getOrCreateSessionCapacityController().snapshot().safeUsefulCeilingEngines,warmPoolWorkers:this.countAllSessionWarmWorkers(),idleBackgroundLoops:0,fakeSeedWorkItems:0,densitySelectionReason:this.getOrCreateSessionCapacityController().snapshot().why,queueStats:{policy:"peak-sustained-useful-throughput",queuedCount:0,maxQueueDepth:this.policy.maxQueueDepth,runningCount:this.activeOpCount>0?1:0,completedCount:0,cancelledCount:0,failedCount:0,backpressureEvents:0,warmPoolEngines:this.countAllSessionWarmWorkers(),peakConcurrentEngines:this.getOrCreateSessionCapacityController().snapshot().observedPeakSustainedEngines,throughputOptimumEngines:this.getOrCreateSessionCapacityController().snapshot().safeUsefulCeilingEngines,economicKneeEngines:Math.max(1,Math.floor(this.getOrCreateSessionCapacityController().snapshot().safeUsefulCeilingEngines/4)),coldInitializationsAvoided:this.warmBufferReuseHits,sustainedUsefulWorkPerSec:this.lastUsefulInsnsPerSec??0,avgQueueWaitMs:0,avgExecMs:this.emaDispatchMs??0,idleBackgroundLoops:0,fakeSeedWorkItems:0},capacityTelemetry:this.getOrCreateSessionCapacityController().snapshot()}}}getPrivateAllocatedBytes(){return Cp({cfgBufBytes:this.cfgBuf.size,codecUniformBufBytes:this.codecUniformBuf.size,coreCoordsBufBytes:this.coreCoordsBuf.size,pageMetaBufBytes:this.pageMetaBuf.size,ramPoolBufBytes:this.ramPoolBuf.size,uartIoBufBytes:this.uartIoBuf.size,stateBufBytes:this.stateBuf.size,snapTransferBufBytes:this.snapTransferBuf.size,warmTransferBufBytes:this.warmTransferBuf?this.warmTransferBuf.size:0,warmRamExportBufBytes:this.warmRamExportBuf?this.warmRamExportBuf.size:0,stateStageBufBytes:this.stateStageBuf.size,uartTxStageBufBytes:this.uartTxStageBuf.size,snapStageBufBytes:this.snapStageBuf.size,coreCoordsStageBufBytes:this.coreCoordsStageBuf.size,warmTransferStageBufBytes:this.warmTransferStageBuf?this.warmTransferStageBuf.size:0,warmRamExportStageBufBytes:this.warmRamExportStageBuf?this.warmRamExportStageBuf.size:0,cachedStateHostBytes:this.cachedStateU32.byteLength,sharedIrTablesBufBytes:this.irTablesBuf.size,sharedGeomTablesBufBytes:this.geomTablesBuf.size}).totalPrivateBytes}countAllSessionWarmWorkers(){let e=0;for(const t of this.session.warmEnginePools.values())for(const n of t)n.isDisposedOrClosing()||(e+=1);return e}getOrCreateSessionCapacityController(){if(this.session.capacityController){if(this.policy.callerBudgetBytes&&this.policy.callerBudgetBytes>0){const e=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,t=$i({backend:"webgpu-wgsl",isGpuBackend:!0,isFallbackAdapter:this.isFallbackAdapter,deviceName:this.deviceName,logicalCpuCores:e,callerBudgetBytes:this.policy.callerBudgetBytes,maxBufferSizeBytes:this.device.limits?.maxBufferSize??null,maxStorageBufferBindingBytes:this.device.limits?.maxStorageBufferBindingSize??null});this.session.capacityController.getLedger().updateEnvelope(t)}}else{const e=typeof navigator<"u"?navigator.deviceMemory:void 0,t=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,n=this.policy.callerBudgetBytes&&this.policy.callerBudgetBytes>0?this.policy.callerBudgetBytes:null,r=$i({backend:"webgpu-wgsl",isGpuBackend:!0,isFallbackAdapter:this.isFallbackAdapter,deviceName:this.deviceName,logicalCpuCores:t,deviceMemoryGb:e,callerBudgetBytes:n,maxBufferSizeBytes:this.device.limits?.maxBufferSize??null,maxStorageBufferBindingBytes:this.device.limits?.maxStorageBufferBindingSize??null}),a=Math.max(2*1024*1024,64*ys*this.wordBytes+2*1024*1024);this.session.capacityController=new xc({envelope:r,operatingPoint:this.policy.operatingPoint??"midpoint-elastic",primaryWorkingSetReserveBytes:Math.max(24*1024*1024,this.getPrivateAllocatedBytes()),perWorkerEstimatedBytes:a,sharedTablesBytes:this.irTablesBuf.size+this.geomTablesBuf.size,targetInteractiveChunkMs:this.targetInteractiveChunkMs})}return this.session.capacityController}initializePrimaryMidpointReadiness(){const e=this.getOrCreateSessionCapacityController();this.policy.operatingPoint&&e.getOperatingPoint()!==this.policy.operatingPoint&&e.setOperatingPoint(this.policy.operatingPoint),e.setLiveCounts({readyWorkers:this.countAllSessionWarmWorkers()});const t=`${this.profileKey}:${this.actualMode}:${this.policy.erasureMode}`,n=this.session.warmEnginePools.get(t)??[];this.session.warmEnginePools.set(t,n);const r=64*ys*this.wordBytes+2*1024*1024;this.prewarmScheduler=new Vl({controller:e,batchSize:2,yieldDelayMs:8,getReadyWorkerCount:()=>this.countAllSessionWarmWorkers(),isInteractivePrimaryBusy:()=>this.activeOpCount>0||this.disposeRequested,allocateOneWarmWorker:async a=>{if(this.disposeRequested||this.disposed||a.aborted||this.session.isLost())return{ok:!1,reason:"cancelled"};const i=e.getLedger(),o=`webgpu-prewarm-pending-${Date.now()}-${Math.random()}`,c=i.tryReserve({engineId:o,role:"warm-worker",bytes:r,largestSingleBufferBytes:64*ys*this.wordBytes});if(!c.granted)return{ok:!1,reason:c.reason};let l;this.activePrewarmAllocation=new Promise(u=>{l=u});try{const u=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:this.scheduleMode,workgroupSize:this.workgroupSize,codecFamily:this.codecFamily,mode:this.actualMode,policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:64,isWorkerInstance:!0});if(i.release(o),this.disposeRequested||this.disposed||a.aborted)return await u.dispose(),{ok:!1,reason:"cancelled"};const d=u.getPrivateAllocatedBytes();return i.tryReserve({engineId:u.instanceLedgerId,role:"warm-worker",bytes:d,largestSingleBufferBytes:u.ramPoolBuf.size}),i.commitActual(u.instanceLedgerId,d),n.push(u),this.warmBufferAllocations+=1,e.setLiveCounts({readyWorkers:this.countAllSessionWarmWorkers()}),{ok:!0}}catch(u){return i.release(o),e.recordAllocationFailure(r,1+this.countAllSessionWarmWorkers()),{ok:!1,reason:u instanceof Error?u.message:String(u)}}finally{l(),this.activePrewarmAllocation=null}}}),this.policy.progressivePrewarm&&e.getOperatingPoint()!=="lowline"&&this.prewarmScheduler.start()}getCapacityTelemetry(){return this.getOrCreateSessionCapacityController().snapshot()}async setOperatingPoint(e){const t=this.getOrCreateSessionCapacityController();return e==="lowline"?(this.prewarmScheduler?.cancel(),t.setOperatingPoint("lowline"),await this.reclaimIdleWorkers(),t.snapshot()):(t.setOperatingPoint("midpoint-elastic"),this.policy.progressivePrewarm&&!this.disposeRequested&&this.prewarmScheduler?.start(),t.snapshot())}async setThermalState(e){const t=this.getOrCreateSessionCapacityController();return t.setThermalState(e),(e==="critical"||e==="serious")&&(e==="critical"&&this.prewarmScheduler?.cancel(),await this.reclaimIdleWorkers({idlePressure:!0})),t.snapshot()}async reclaimIdleWorkers(e){const t=this.getOrCreateSessionCapacityController(),n=t.getLedger(),r=this.countAllSessionWarmWorkers();t.setLiveCounts({readyWorkers:r});const a=t.computeIdleReclaimCount(r,e);let i=0;if(a.reclaimCount>0)for(const c of this.session.warmEnginePools.values())for(;c.length>0&&i<a.reclaimCount;){const l=c.pop();n.release(l.instanceLedgerId),await l.dispose(),i+=1}const o=this.countAllSessionWarmWorkers();return t.setLiveCounts({readyWorkers:o}),{reclaimed:i,remainingWarmWorkers:o,snapshot:t.snapshot()}}getAdaptiveOperatingPoint(){const e=this.countAllSessionWarmWorkers(),t=this.device.limits?.maxBufferSize??268435456,n=this.device.limits?.maxStorageBufferBindingSize??134217728,r=this.a0Pack?this.a0Pack.totalOps:this.ir.manifest.counts.combinational_junctions,a=this.a0Pack?this.a0Pack.totalLevels:this.ir.levels.comb_fetch.num_levels+this.ir.levels.comb_pre.num_levels+this.ir.levels.comb_post.num_levels,i=this.a0Pack?this.a0Pack.totalEpochs:Wa,o=Number((Wa/Math.max(1,i)).toFixed(3)),c=this.a0Pack?Po:Ao;return{policy:"flagship-peak-useful-throughput",activeCodecFamily:this.codecFamily,scheduleMode:this.scheduleMode,combOpsPerCycle:r,combLevelsPerCycle:a,combBarriersPerCycle:i,barrierReductionVs503:o,workgroupSize:this.workgroupSize,workgroupSramBytes:c,zeroAtomicSram:this.a0Pack!==null,isSoftwareFallback:this.isFallbackAdapter,measurementClass:this.isFallbackAdapter?"software-fallback-webgpu":"hardware-webgpu",alphabetBitsPerParticle:this.refCodec.bitsPerParticle,usableIntegerBitsPerParticle:this.refCodec.footprint.usableIntegerBitsPerParticle,guestPayloadBitsPerWord:32,particlesPerWord32:this.codecFamily==="pass_h"?1:2,bytesPerParticleWordGpu:this.wordBytes,adaptiveBatchInsns:this.adaptiveBatchInsns,targetInteractiveChunkMs:this.targetInteractiveChunkMs,observedEmaDispatchMs:this.emaDispatchMs,observedUsefulInsnsPerSec:this.lastUsefulInsnsPerSec,warmPoolEnginesReady:e,warmBufferReuseHits:this.warmBufferReuseHits,warmBufferAllocations:this.warmBufferAllocations,deviceMaxBufferBytes:t,deviceMaxStorageBindingBytes:n,maxAddressableGuestRamBytes:this.policy.maxGuestRamBytes,capacityTelemetry:this.getOrCreateSessionCapacityController().snapshot(),rationale:`${this.codecFamily} + ${this.scheduleMode} (${i} WG barriers/cycle, ${o}x vs 503, wg=${this.workgroupSize}, ${c} B SRAM${this.a0Pack?" zero-atomic":""}) with ${this.isFallbackAdapter?"software-fallback-webgpu":"hardware-webgpu"} adaptive batching.`}}async compareOperatingPoints(e){this.ensureLive();const t=e.maxInstructions??64,n=e.engineCounts??[1,2,4],r=[];for(const S of["pass_h","pass_d"]){const w=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:this.scheduleMode,workgroupSize:this.workgroupSize,codecFamily:S,mode:"coordinate",policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:32,isWorkerInstance:!0});try{await w.resetCold(Lt),await w.writeMemory(Lt,e.programBytes),e.stdinByte&&await w.writeUart(e.stdinByte);const y=await w.advance({maxInstructions:t,stopOnSyscon:!0}),B=w.observe(),x=Math.max(.05,y.elapsedMs);r.push({codecFamily:S,scheduleMode:this.scheduleMode,workgroupSize:w.workgroupSize,alphabetBitsPerParticle:B.memory.bitsPerParticle,guestPayloadBitsPerWord:32,safetyMargin:B.errorMargin.minSafetyMargin,elapsedMs:Number(x.toFixed(2)),usefulInsnsPerSec:Number((y.instructions*1e3/x).toFixed(1)),measuredGpuBufferBytes:B.memory.measuredGpuBufferBytes})}finally{await w.dispose()}}const a=r.reduce((S,w)=>w.usefulInsnsPerSec>S.usefulInsnsPerSec?w:S),i=r[0],o=a.codecFamily,c=o===i.codecFamily?`${o} (${this.scheduleMode}) achieves both highest measured useful throughput (${a.usefulInsnsPerSec} insns/s) and lowest GPU buffer footprint (${i.measuredGpuBufferBytes} B, 1 particle/word).`:`${o} (${this.scheduleMode}) achieves highest execution throughput (${a.usefulInsnsPerSec} insns/s) while ${i.codecFamily} provides highest state density (${i.alphabetBitsPerParticle.toFixed(3)} b/p alphabet, 24 B/word vs 28 B/word).`;let l;if(e.compareSchedules!==!1&&(this.a0Schedules?.lut5Bytes||this.a0Schedules?.lut3Bytes)){const S=[];this.a0Schedules?.lut5Bytes&&S.push("a0-lut5"),this.a0Schedules?.lut3Bytes&&S.push("a0-lut3"),S.push("levelized-nand");const w=[];for(const x of S){const P=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:x,codecFamily:this.codecFamily,mode:"coordinate",policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:32,isWorkerInstance:!0});try{await P.resetCold(Lt),await P.writeMemory(Lt,e.programBytes),e.stdinByte&&await P.writeUart(e.stdinByte);const k=await P.advance({maxInstructions:t,stopOnSyscon:!0}),T=P.observe(),A=await P.computeStateSha256(),L=Math.max(.05,k.elapsedMs);w.push({scheduleMode:x,combOpsPerCycle:T.schedule?.combOpsPerCycle??28699,combLevelsPerCycle:T.schedule?.combLevelsPerCycle??503,combBarriersPerCycle:T.schedule?.combBarriersPerCycle??503,barrierReductionVs503:T.schedule?.barrierReductionVs503??1,workgroupSize:T.schedule?.workgroupSize??256,workgroupSramBytes:T.schedule?.workgroupSramBytes??Ao,elapsedMs:Number(L.toFixed(2)),usefulInsnsPerSec:Number((k.instructions*1e3/L).toFixed(1)),stateSha256:A})}finally{await P.dispose()}}const B=w.find(x=>x.scheduleMode==="levelized-nand")?.elapsedMs??1;l=w.map(x=>({...x,speedupVs503:Number((B/Math.max(.05,x.elapsedMs)).toFixed(2))}))}let u,d;if(e.compareOccupancy&&e.compareOccupancy.length>0&&this.scheduleMode!=="levelized-nand"){u=[];for(const w of e.compareOccupancy){const y=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:this.scheduleMode,workgroupSize:w,codecFamily:this.codecFamily,mode:"coordinate",policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:32,isWorkerInstance:!0});try{await y.resetCold(Lt),await y.writeMemory(Lt,e.programBytes),e.stdinByte&&await y.writeUart(e.stdinByte);const B=await y.advance({maxInstructions:t,stopOnSyscon:!0}),x=Math.max(.05,B.elapsedMs);u.push({workgroupSize:y.workgroupSize,scheduleMode:this.scheduleMode,elapsedMs:Number(x.toFixed(2)),usefulInsnsPerSec:Number((B.instructions*1e3/x).toFixed(1)),workgroupSramBytes:Po})}finally{await y.dispose()}}d=u.reduce((w,y)=>y.usefulInsnsPerSec>w.usefulInsnsPerSec?y:w).workgroupSize}const _=`${o}:${this.scheduleMode}:wg${this.workgroupSize}:${this.actualMode}:${this.policy.erasureMode}`,p=this.session.warmEnginePools.get(_)??[];this.session.warmEnginePools.set(_,p);const f=[],h=[];let g=0;try{for(const S of n){const w=f.length>0||p.length>0;for(;f.length<S;){let F=p.pop();for(;F&&F.isDisposedOrClosing();)F=p.pop();F?this.warmBufferReuseHits+=1:F=await Kn.create({device:this.device,deviceName:this.deviceName,isFallbackAdapter:this.isFallbackAdapter,ir:this.ir,geometry:this.geometry,a0Schedules:this.a0Schedules,scheduleMode:this.scheduleMode,workgroupSize:this.workgroupSize,codecFamily:o,mode:"coordinate",policy:this.policy,compileMs:0,fetchMs:0,initialPoolPages:16,isWorkerInstance:!0}),f.push(F)}const y=f.slice(0,S);for(const F of y)await F.resetCold(Lt),await F.writeMemory(Lt,e.programBytes),e.stdinByte&&await F.writeUart(e.stdinByte);const B=performance.now(),x=await Promise.all(y.map(F=>F.advance({maxInstructions:t,stopOnSyscon:!0}))),P=Math.max(.05,performance.now()-B),k=x.reduce((F,N)=>F+N.instructions,0),T=k*1e3/P;S===n[0]&&(g=T/S);const A=g>0?T/(S*g):1,L=y.reduce((F,N)=>F+N.observe().memory.measuredGpuBufferBytes,0);h.push({independentEngines:S,aggregateUsefulInsns:k,elapsedMs:Number(P.toFixed(2)),aggregateUsefulInsnsPerSec:Number(T.toFixed(1)),efficiencyPerEngine:Number(A.toFixed(3)),totalGpuBufferBytes:L,reusedWarmPool:w})}}finally{const S=this.getOrCreateSessionCapacityController(),w=S.getLedger(),y=S.computeWarmTarget(),B=16*ys*this.wordBytes+2*1024*1024,x=w.computeBudgetFeasibleWorkers(B),P=Math.min(y.warmTargetWorkers,x,this.policy.maxIndependentEngines);for(const k of f)if(!k.isDisposedOrClosing()&&!this.disposeRequested&&p.length<P){const T=k.getPrivateAllocatedBytes();w.tryReserve({engineId:k.instanceLedgerId,role:"warm-worker",bytes:T,largestSingleBufferBytes:k.ramPoolBuf.size}),w.commitActual(k.instanceLedgerId,T),p.push(k)}else w.release(k.instanceLedgerId),await k.dispose();S.setLiveCounts({readyWorkers:this.countAllSessionWarmWorkers()})}const m=h.reduce((S,w)=>w.aggregateUsefulInsnsPerSec>S.aggregateUsefulInsnsPerSec?w:S),v=h.find((S,w)=>w>0&&S.efficiencyPerEngine<.65)??m,M=v.independentEngines>1&&v.efficiencyPerEngine<.65?h[Math.max(0,h.indexOf(v)-1)].independentEngines:m.independentEngines;return{isSoftwareFallback:this.isFallbackAdapter,measurementClass:this.isFallbackAdapter?"software-fallback-webgpu":"hardware-webgpu",profiles:r,chosenProfile:o,profileRationale:c,schedules:l,occupancy:u,chosenWorkgroupSize:d,scaling:h,economicKneeEngines:M,throughputOptimumEngines:m.independentEngines,scalingRationale:`Throughput optimum is ${m.independentEngines} engine(s) at ${m.aggregateUsefulInsnsPerSec} aggregate useful insns/s (${this.isFallbackAdapter?"software-fallback-webgpu":"hardware-webgpu"}; economic 0.65-efficiency knee at ${M}); flagship policy targets throughput optimum while aggregate useful throughput continues to rise.`}}getDebugGpuStats(){return{gpuDispatches:this.gpuDispatches,poolCapacityPages:this.poolCapacityPages,allocatedPages:this.cachedStateU32[ra]>>>0,isFallbackAdapter:this.isFallbackAdapter,scheduleMode:this.scheduleMode,workgroupSize:this.workgroupSize,warmBufferReuseHits:this.warmBufferReuseHits,warmBufferAllocations:this.warmBufferAllocations,compilationMessages:this.pipelines.compilationMessages,operatingPoint:this.getAdaptiveOperatingPoint()}}cancel(){this.cancelled=!0,this.prewarmScheduler?.cancel()}_destroyOwnedBuffersUnlocked(){this.cfgBuf.destroy(),this.codecUniformBuf.destroy(),this.coreCoordsBuf.destroy(),this.pageMetaBuf.destroy(),this.ramPoolBuf.destroy(),this.uartIoBuf.destroy(),this.stateBuf.destroy(),this.stateStageBuf.destroy(),this.uartTxStageBuf.destroy(),this.snapTransferBuf.destroy(),this.snapStageBuf.destroy(),this.coreCoordsStageBuf.destroy(),this.warmTransferBuf?.destroy(),this.warmTransferStageBuf?.destroy(),this.warmRamExportBuf?.destroy(),this.warmRamExportStageBuf?.destroy(),this.warmTransferBuf=null,this.warmTransferStageBuf=null,this.warmRamExportBuf=null,this.warmRamExportStageBuf=null}dispose(){if(this.disposePromise)return this.disposePromise;this.disposeRequested=!0,this.cancelled=!0,this.prewarmScheduler?.cancel();const e=async()=>{if(this.activePrewarmAllocation)try{await this.activePrewarmAllocation}catch{}const r=this.session.capacityController;if(r&&r.getLedger().release(this.instanceLedgerId),!this.isWorkerInstance&&(this.session.activePrimaryCount=Math.max(0,this.session.activePrimaryCount-1),this.session.activePrimaryCount===0)){for(const a of this.session.warmEnginePools.values())for(;a.length>0;){const i=a.pop();r?.getLedger().release(i.instanceLedgerId),await i.dispose()}r?.setLiveCounts({activeWorkers:0,readyWorkers:0})}};if(this.activeOpCount===0&&!this.activePrewarmAllocation&&this.isWorkerInstance)return this.session.capacityController?.getLedger().release(this.instanceLedgerId),this._destroyOwnedBuffersUnlocked(),this.disposed=!0,this.disposePromise=Promise.resolve(),this.disposePromise;if(this.activeOpCount===0&&!this.activePrewarmAllocation&&this.countAllSessionWarmWorkers()===0)return this.isWorkerInstance||(this.session.activePrimaryCount=Math.max(0,this.session.activePrimaryCount-1)),this.session.capacityController?.getLedger().release(this.instanceLedgerId),this._destroyOwnedBuffersUnlocked(),this.disposed=!0,this.disposePromise=Promise.resolve(),this.disposePromise;const t=this.opChain;let n;return this.opChain=new Promise(r=>{n=r}),this.disposePromise=(async()=>{try{await t,await e()}finally{this._destroyOwnedBuffersUnlocked(),this.disposed=!0,n()}})(),this.disposePromise}}const dr=new Map;async function rm(s){if(od(s.gpuDevice))return{device:s.gpuDevice,deviceName:s.webgpuDeviceName??"Injected WebGPU GPUDevice",isFallbackAdapter:!!s.isFallbackAdapter};const e=!!s.allowSoftwareWebGpu,t=e?"allow-software":"hardware-only",n=dr.get(t);if(n)try{const a=await n;if(!a.lost)return{device:a.device,deviceName:a.deviceName,isFallbackAdapter:a.isFallbackAdapter};dr.delete(t)}catch{dr.delete(t)}const r=(async()=>{const a=navigator.gpu;if(!a||typeof a.requestAdapter!="function")throw new Error("navigator.gpu unavailable");let i=null;if(mr?.isFallback&&e&&(i=await a.requestAdapter({forceFallbackAdapter:!0})),i||(i=await a.requestAdapter({powerPreference:"high-performance"})),!i&&e&&(i=await a.requestAdapter({forceFallbackAdapter:!0})),!i)throw new Error("navigator.gpu.requestAdapter() returned null");let o=i.info??mr?.info;if((!o||!o.description&&!o.vendor&&!o.architecture)&&i.requestAdapterInfo)try{o=await i.requestAdapterInfo()}catch{}const c=id(i,o);if(c&&!e)throw new Error(`Only software/fallback WebGPU adapter available (${sc(o,!0)}); allowSoftwareWebGpu=false`);const l=i.limits??{},u={};typeof l.maxStorageBufferBindingSize=="number"&&l.maxStorageBufferBindingSize>134217728&&(u.maxStorageBufferBindingSize=l.maxStorageBufferBindingSize),typeof l.maxBufferSize=="number"&&l.maxBufferSize>268435456&&(u.maxBufferSize=l.maxBufferSize),typeof l.maxComputeWorkgroupStorageSize=="number"&&l.maxComputeWorkgroupStorageSize>16384&&(u.maxComputeWorkgroupStorageSize=l.maxComputeWorkgroupStorageSize);let d;try{d=Object.keys(u).length>0?await i.requestDevice({requiredLimits:u}):await i.requestDevice()}catch{const p=c?await a.requestAdapter({forceFallbackAdapter:!0}):await a.requestAdapter({powerPreference:"high-performance"});if(!p)throw new Error("WebGPU retry requestAdapter() returned null after requiredLimits rejection");d=await p.requestDevice()}const _={device:d,deviceName:sc(o,c),isFallbackAdapter:c,lost:!1};return d.lost&&typeof d.lost.then=="function"&&d.lost.then(()=>{_.lost=!0,dr.get(t)===r&&dr.delete(t)}),_})();dr.set(t,r);try{const a=await r;return{device:a.device,deviceName:a.deviceName,isFallbackAdapter:a.isFallbackAdapter}}catch(a){throw dr.get(t)===r&&dr.delete(t),a}}function am(){let s="WebGPU WGSL RV32",e=null;return{name:"webgpu-wgsl-particle-rv32",backend:"webgpu-wgsl",get deviceName(){return s},bufferOwnership:"gpu-device-buffer",async isSupported(t){const n=await Ac(t);return s=n.deviceName,e=n.reason,n.available},probeReason(){return e},async createInstance(t,n,r,a,i){const o=await rm(t);s=o.deviceName;const c=t.codecFamily??"pass_h",l=c==="pass_h"?t.wgslSources?.passH:t.wgslSources?.passD,u=c==="pass_h"?t.wgslSources?.a0PassH:t.wgslSources?.a0PassD,d=t.a0Schedules??t.preloadedAssets?.a0Schedules;return await Kn.create({device:o.device,deviceName:o.deviceName,isFallbackAdapter:o.isFallbackAdapter,ir:r,geometry:a,a0Schedules:d,scheduleMode:t.scheduleMode??"auto",workgroupSize:t.webgpuWorkgroupSize,codecFamily:c,mode:t.mode??"coordinate",policy:n,compileMs:i,fetchMs:t.preloadedAssets?.fetchMs??0,initialPoolPages:t.webgpuPoolPages,customWgsl:l,customA0Wgsl:u})}}}const Os=1024*1024,im=1024*Os,ju=57.584962500721154,om=56.584962500721154,Yu=16,ko=32;function cm(s,e=16*Os,t=1){return s==="m1-composed-gray-stride"?"eligible-composed-subgraph":s==="reversible-uncompute"?"reversible-zero-erasure":s==="independent-batch"||t>1?"independent-population":s==="memory-capacity"||s==="composed-capacity-workload"||e>=32*Os?"memory-capacity":"single-machine-critical-path"}function nc(s,e,t=16*Os,n=.25){const r=e==="cuda"||e==="metal"||e==="webgpu"||e==="webgpu-wgsl",a=Math.max(1024,Math.ceil(t*Math.max(.05,Math.min(1,n))/4)),i=51;if(s==="pass_h"){const d=r?om:ju,_=e==="cuda"?53:54,p=e==="cuda"?9.51:11.84,f=20,h=24,g=32932,m=(i+a)*h+g;return{codecFamily:"pass_h",researchAlphabetBitsPerParticle:ju,activeProfileBitsPerParticle:d,usableIntegerBitsPerParticle:_,guestWordPayloadBits:ko,unallocatedHeadroomBitsPerWord:Number((d-ko).toFixed(6)),particlesPerWord32:1,minSafetyMargin:p,coordBytesPerWord32:f,totalResidentBytesPerWord32:h,sharedTableBytes:g,estimatedWorkingSetBufferBytes:m,unusedStateBitsAdvertisedAsGuestRam:!1}}const o=24,c=r?28:32,l=165596,u=(i+a)*c+l;return{codecFamily:"pass_d",researchAlphabetBitsPerParticle:Yu,activeProfileBitsPerParticle:Yu,usableIntegerBitsPerParticle:16,guestWordPayloadBits:ko,unallocatedHeadroomBitsPerWord:0,particlesPerWord32:2,minSafetyMargin:16,coordBytesPerWord32:o,totalResidentBytesPerWord32:c,sharedTableBytes:l,estimatedWorkingSetBufferBytes:u,unusedStateBitsAdvertisedAsGuestRam:!1}}function um(s,e){if(s.length===0)throw new Error("selectThroughputOptimumFromSamples requires at least one sample");const t=e?.maxMemoryEngines??Number.POSITIVE_INFINITY,n=s.filter(h=>h.verified!==!1&&h.engineCount<=t),r=n.length>0?n:s,a=Math.max(1e-6,r[0].aggregateUsefulWorkPerSec),i=Math.max(1,r[0].engineCount);let o=r[0],c=1,l=`Efficiency >= 0.65 maintained at ${o.engineCount} engine(s)`;for(let h=1;h<r.length;h++){const g=r[h-1],m=r[h],M=m.aggregateUsefulWorkPerSec/a/(m.engineCount/i);if(M<.65||m.aggregateUsefulWorkPerSec<=g.aggregateUsefulWorkPerSec*1.05){const S=g.aggregateUsefulWorkPerSec/a;o=g,c=Number((S/(g.engineCount/i)).toFixed(3)),l=`Marginal scaling efficiency crossed 0.65 threshold after ${g.engineCount} engines (efficiency=${M.toFixed(3)} at ${m.engineCount} engines)`;break}o=m,c=Number(M.toFixed(3))}let u=r[0];for(let h=1;h<r.length;h++){const g=r[h];(g.headroomPct===void 0||g.headroomPct>0)&&g.aggregateUsefulWorkPerSec>u.aggregateUsefulWorkPerSec*1.02&&(u=g)}for(const h of r)(h.headroomPct===void 0||h.headroomPct>0)&&h.aggregateUsefulWorkPerSec>u.aggregateUsefulWorkPerSec*1.02&&(u=h);const d=u.aggregateUsefulWorkPerSec/a,_=Number((d/(u.engineCount/i)).toFixed(3)),p=Number((u.aggregateUsefulWorkPerSec/Math.max(1e-6,o.aggregateUsefulWorkPerSec)).toFixed(3)),f=u.engineCount>o.engineCount?`Selected ${u.engineCount} engines (${Math.round(u.aggregateUsefulWorkPerSec)} work/s) over ${o.engineCount}-engine economic knee (${Math.round(o.aggregateUsefulWorkPerSec)} work/s, ${p}x throughput gain) per PERFORMANCE-POLICY-007`:`Peak verified useful throughput reached at ${u.engineCount} engines (${Math.round(u.aggregateUsefulWorkPerSec)} work/s)`;return{policy:"peak-sustained-useful-throughput",economicKneeEngines:o.engineCount,economicKneeWorkPerSec:o.aggregateUsefulWorkPerSec,economicKneeEfficiency:c,economicKneeReason:l,throughputOptimumEngines:u.engineCount,throughputOptimumWorkPerSec:u.aggregateUsefulWorkPerSec,throughputOptimumEfficiency:_,gainOverEconomicKneeRatio:p,stoppedAtEconomicKnee:!1,cappedByCpuCoreCountOnGpu:!1,reason:f}}function lm(s,e,t){const n=s==="cuda"?19822:s==="metal"?16023:s==="webgpu"||s==="webgpu-wgsl"?14500:3415;return t==="m1-gray-stride-z2-20"?n*1e3:t==="levelized-nand"?Math.round(n*.36):e==="pass_d"?Math.round(n*1.027):n}function Ki(s={}){const e=s.workloadKind??"session-default",t=s.availableBackends??["cpu-particle"],n=Math.max(32*Os,s.safeResidentBudgetBytes??512*Os),r=Math.max(4*Os,s.requestedGuestRamBytes??16*Os),a=Math.max(1,s.queuedIndependentJobs??1),i=Math.max(1,s.logicalCpuCores??8),o=s.measuredThroughputByProfileId??{};let c=s.explicitBackend&&s.explicitBackend!=="auto"?s.explicitBackend:t.includes("cuda")?"cuda":t.includes("metal")?"metal":t.includes("webgpu")?"webgpu":t.includes("webgpu-wgsl")?"webgpu-wgsl":t.includes("cpu-particle")?"cpu-particle":t[0]??"cpu-particle";const l=c==="cuda"||c==="metal"||c==="webgpu"||c==="webgpu-wgsl",u=cm(e,r,a),d=s.committedFractionEstimate??(e==="rv32-hex"||e==="fib200-a10-lut3"?.05:.25),_=u==="eligible-composed-subgraph"?"m1-gray-stride-z2-20":"a0-contracted-lut3",p=[{codec:"pass_h",schedule:_},{codec:"pass_d",schedule:_}];_!=="m1-gray-stride-z2-20"&&p.push({codec:"pass_h",schedule:"levelized-nand"});const f=p.map(Z=>{const se=`${c}:${Z.codec}:${Z.schedule}`,ne=nc(Z.codec,c,r,d),W=Object.prototype.hasOwnProperty.call(o,se),te=W?o[se]:lm(c,Z.codec,Z.schedule),_e=ne.minSafetyMargin>=8&&ne.estimatedWorkingSetBufferBytes<=n,fe=24/Math.max(20,ne.totalResidentBytesPerWord32),ce=ne.particlesPerWord32===1?1.08:1,G=u==="memory-capacity"||u==="reversible-zero-erasure"?te*Math.pow(fe,2)*(ne.activeProfileBitsPerParticle/16):u==="independent-population"?te*fe*ce:te*(r>=16*Os?ce:1.02);return{profileId:se,backend:c,codecFamily:Z.codec,scheduleMode:Z.schedule,bitsPerParticle:ne.activeProfileBitsPerParticle,usablePayloadBitsPerWord:32,particlesPerWord32:ne.particlesPerWord32,minSafetyMargin:ne.minSafetyMargin,estimatedUsefulWorkPerSec:te,telemetrySource:W?"measured-session":"measured-receipt-calibrated",estimatedDispatchMs:l?4:8.5,totalBufferCostBytes:ne.estimatedWorkingSetBufferBytes,fitsMemoryBudget:_e,compositeScore:Number(G.toFixed(2))}}),h=f.filter(Z=>Z.fitsMemoryBudget),g=h.length>0?h:[f[0]];let m=g[0];for(const Z of g)Z.compositeScore>m.compositeScore&&(m=Z);const v=s.explicitCodecFamily??m.codecFamily,M=s.explicitScheduleMode??m.scheduleMode,S=nc(v,c,r,d),w=e==="cold-boot"||e==="interactive-shell"||e==="uart-shell-command"||e==="rv32-advance"||e==="rv32-hex",y=s.operatingPoint??"midpoint-elastic",B=$i({backend:c,isGpuBackend:l,isFallbackAdapter:s.isFallbackAdapter,deviceName:s.deviceName,logicalCpuCores:i,gpuComputeUnits:s.gpuComputeUnits,deviceMemoryGb:s.deviceMemoryGb,callerBudgetBytes:s.safeResidentBudgetBytes??null,maxBufferSizeBytes:s.maxBufferSizeBytes??null,maxStorageBufferBindingBytes:s.maxStorageBufferBindingBytes??null,thermalState:s.thermalState??(s.lowEndDevice?"serious":"nominal")}),x=l?64*1024:32*1024,P=l?2*Os:Math.round(1.5*Os),k=(51+x)*S.totalResidentBytesPerWord32+P,T=Math.max(24*Os,Math.round(S.estimatedWorkingSetBufferBytes*1.25)),A=l?Math.max(1,s.maxComputeWorkgroupsPerDimension??65535):256,L=s.capacityController??new xc({envelope:B,operatingPoint:y,primaryWorkingSetReserveBytes:T,perWorkerEstimatedBytes:s.perWorkerEstimatedBytes??k,sharedTablesBytes:S.sharedTableBytes,targetInteractiveChunkMs:s.interactiveBudgetMs??16,maxHardEnginesGuard:Math.min(256,A)});if(s.capacityController&&s.operatingPoint!==void 0&&s.capacityController.getOperatingPoint()!==s.operatingPoint&&s.capacityController.setOperatingPoint(s.operatingPoint),s.measuredScalingSamples&&s.measuredScalingSamples.length>0&&!s.capacityController){for(const Z of s.measuredScalingSamples)if(Z.verified!==!1&&Z.aggregateUsefulWorkPerSec>0){const se=Math.max(.5,Z.dispatchLatencyMs??10);L.recordUsefulWorkObservation({engineCount:Z.engineCount,usefulWorkUnits:Math.max(1,Math.round(Z.aggregateUsefulWorkPerSec*se/1e3)),elapsedMs:se,allocatedBytes:Z.residentMemoryBytes??0,verified:!0})}}const F=L.snapshot(),N=F.allocation.effectiveUsableBudgetBytes,D=Math.min(A,F.safeUsefulCeilingEngines);let C,O;if(s.measuredScalingSamples&&s.measuredScalingSamples.length>0){const Z=um(s.measuredScalingSamples,{maxMemoryEngines:D});C=Z.economicKneeEngines,O=Z.throughputOptimumEngines}else C=Math.max(1,Math.min(D,Math.floor(D/4)||1)),O=Math.min(A,Math.max(F.observedPeakSustainedEngines,D));const R=L.planElasticDispatch(w?0:a),j=w?1:Math.max(1,R.boundedBatchConcurrency),q=F.warmTargetWorkers,Q=Math.min(im,Math.max(64*Os,B.maxBufferSizeBytes!==null?Math.min(B.maxBufferSizeBytes,Math.floor(N*2)):Math.floor(Math.max(n,N)*2))),$=`Policy=peak-sustained-useful-throughput (${F.policy}) workload=${e} (${u}): chose ${c}:${v}:${M} (${S.activeProfileBitsPerParticle.toFixed(3)} b/p profile, ${S.particlesPerWord32} particle/word32, margin=${S.minSafetyMargin}x, estBuffer=${Math.round(S.estimatedWorkingSetBufferBytes/1024)} KiB); serialBound=${w}, activeEngines=${j}, warmTarget=${F.warmTargetEngines}/${D} (optimum=${O} vs knee=${C}, basis=${F.ceilingBasis}, idleLoops=0); ${F.why}`;return{policy:"peak-sustained-useful-throughput",operatingPoint:y,workloadKind:e,objectiveCategory:u,chosenBackend:c,isGpuBackend:l,chosenCodecFamily:v,chosenScheduleMode:M,explicitCodecOverride:s.explicitCodecFamily!==void 0,explicitScheduleOverride:s.explicitScheduleMode!==void 0,densityAccounting:S,eligibleForEndpointJump:e==="m1-composed-gray-stride",serialDependencyBound:w,engineSizing:{primaryEngines:1,economicKneeEngines:C,throughputOptimumEngines:O,recommendedActiveEngines:j,warmPoolTargetWorkers:q,maxAllowedEngines:D,idleBackgroundLoops:0,fakeSeedWorkExecuted:!1},memoryPolicy:{defaultGuestRamBytes:r,maxGuestRamBytes:Q,safeResidentBudgetBytes:N},midpointCapacity:{requestedEngines:F.requestedEngines,readyEngines:F.readyEngines,activeEngines:F.activeEngines,warmTargetEngines:F.warmTargetEngines,warmTargetWorkers:F.warmTargetWorkers,safeUsefulCeilingEngines:D,observedPeakSustainedEngines:F.observedPeakSustainedEngines,ceilingBasis:F.ceilingBasis,isBootstrapEstimate:F.isBootstrapEstimate,perBufferLimitBytes:B.maxBufferSizeBytes,totalDeviceMemoryBytes:B.totalDeviceMemoryBytes,why:F.why},comparedCandidates:f,reason:$}}class dm{throughputEma=new Map;scalingByEngines=new Map;history=[];maxHistory;constructor(e=64){this.maxHistory=e}recordRealWork(e){if(e.usefulWorkUnits<=0||!Number.isFinite(e.elapsedMs)||e.elapsedMs<=0)return null;const t=e.usefulWorkUnits/Math.max(.05,e.elapsedMs)*1e3,n=`${e.backend}:${e.codecFamily}:${e.scheduleMode}`,r=this.throughputEma.get(n),a=r===void 0?t:r*.35+t*.65;if(this.throughputEma.set(n,Math.round(a)),e.workloadKind==="independent-batch"&&e.engineCount>=1){const o=this.scalingByEngines.get(e.engineCount),c=o===void 0?t:o.aggregateUsefulWorkPerSec*.35+t*.65;this.scalingByEngines.set(e.engineCount,{engineCount:e.engineCount,aggregateUsefulWorkPerSec:Math.round(c),perEngineWorkPerSec:Math.round(c/e.engineCount),dispatchLatencyMs:Number(e.elapsedMs.toFixed(3)),headroomPct:e.headroomPct??85,residentMemoryBytes:e.residentBytes??0,verified:!0})}const i={profileId:n,workloadKind:e.workloadKind,engineCount:e.engineCount,usefulWorkUnits:e.usefulWorkUnits,elapsedMs:Number(e.elapsedMs.toFixed(3)),workPerSec:Math.round(t),residentBytes:e.residentBytes??0,timestampMs:Date.now()};return this.history.push(i),this.history.length>this.maxHistory&&this.history.shift(),i}getMeasuredThroughputMap(){const e={};for(const[t,n]of this.throughputEma.entries())e[t]=n;return e}getMeasuredScalingSamples(){return Array.from(this.scalingByEngines.values()).sort((e,t)=>e.engineCount-t.engineCount)}getRecentObservations(e=16){return this.history.slice(-e)}}class _m extends Error{code="JOB_QUEUE_BACKPRESSURE";queuedCount;maxQueueDepth;constructor(e,t){super(`RuntimeJobQueue backpressure limit reached (${e}/${t} queued jobs)`),this.name="JobQueueBackpressureError",this.queuedCount=e,this.maxQueueDepth=t}}class aa extends Error{cancelled=!0;constructor(e){super(`Job '${e}' was cancelled`),this.name="JobCancelledError"}}const Qu={interactive:0,high:1,normal:2,batch:3};class pm{maxQueueDepth;backpressureMode;interactiveSliceBudgetMs;throughputOptimumEngines;economicKneeEngines;capacityController;getWarmPoolSizeFn;ensureWarmPoolFn;reclaimIdleWorkersFn;executeJobFn;pending=[];running=new Map;records=new Map;recordOrder=[];capacityWaiters=[];nextSeq=1;pumpActive=!1;serialPrimaryBusy=!1;activeWorkerSlots=new Set;peakConcurrentEngines=1;completedCount=0;cancelledCount=0;failedCount=0;backpressureEvents=0;coldInitializationsAvoided=0;totalUsefulWork=0;totalExecMs=0;totalQueueWaitMs=0;disposed=!1;constructor(e){this.maxQueueDepth=Math.max(1,e.maxQueueDepth??1024),this.backpressureMode=e.backpressureMode??"reject",this.interactiveSliceBudgetMs=Math.max(1,e.interactiveSliceBudgetMs??12),this.throughputOptimumEngines=Math.max(1,e.throughputOptimumEngines??8),this.economicKneeEngines=Math.max(1,e.economicKneeEngines??2),this.capacityController=e.capacityController,this.getWarmPoolSizeFn=e.getWarmPoolSize,this.ensureWarmPoolFn=e.ensureWarmPool,this.reclaimIdleWorkersFn=e.reclaimIdleWorkers,this.executeJobFn=e.executeJob}isPrimaryOrInteractiveBusy(){if(this.serialPrimaryBusy)return!0;for(const e of this.pending)if(e.record.serialPrimaryState||e.record.priority==="interactive")return!0;return!1}updateOperatingLimits(e){e.throughputOptimumEngines!==void 0&&(this.throughputOptimumEngines=Math.max(1,Math.floor(e.throughputOptimumEngines))),e.economicKneeEngines!==void 0&&(this.economicKneeEngines=Math.max(1,Math.floor(e.economicKneeEngines)))}async enqueue(e){if(this.disposed)throw new Error("RuntimeJobQueue has been disposed");if(this.pending.length>=this.maxQueueDepth){if(this.backpressureEvents++,this.backpressureMode==="reject")throw new _m(this.pending.length,this.maxQueueDepth);if(await new Promise(p=>{this.capacityWaiters.push(p)}),this.disposed)throw new Error("RuntimeJobQueue disposed while awaiting backpressure")}const t=this.nextSeq++,n=e.id??`aq-job-${t}`,r=e.priority??(e.serialPrimaryState?"interactive":"normal"),a=e.serialPrimaryState??(e.workloadKind==="uart-shell-command"||e.workloadKind==="interactive-shell"||e.workloadKind==="cold-boot"),i=performance.now(),o={jobId:n,workloadKind:e.workloadKind,priority:r,serialPrimaryState:a,state:"queued",engineIndex:null,selectedProfileId:null,enqueuedAtMs:i,startedAtMs:null,completedAtMs:null,queueWaitMs:0,execMs:0,usefulWorkUnits:0,cycles:0};this.storeRecord(o);const c=new AbortController;e.signal&&(e.signal.aborted?c.abort():e.signal.addEventListener("abort",()=>c.abort(),{once:!0}));let l,u;const d=new Promise((p,f)=>{l=p,u=f});if(c.signal.aborted)return o.state="cancelled",o.completedAtMs=i,this.cancelledCount++,u(new aa(n)),{jobId:n,ticket:d};const _={seq:t,spec:{...e,id:n,priority:r,serialPrimaryState:a},record:o,abortController:c,resolve:l,reject:u};return this.insertByPriority(_),this.pump(),{jobId:n,ticket:d}}async enqueueAndWait(e){const{ticket:t}=await this.enqueue(e);return await t}async submitBatch(e){if(e.length===0)return{records:[],elapsedMs:0,aggregateUsefulWorkPerSec:0,peakConcurrentEngines:this.peakConcurrentEngines,throughputOptimumEngines:this.throughputOptimumEngines,economicKneeEngines:this.economicKneeEngines};const t=e.filter(c=>!c.serialPrimaryState).length;if(t>0&&this.ensureWarmPoolFn){const c=this.capacityController?Math.min(this.throughputOptimumEngines,this.capacityController.planElasticDispatch(t).boundedBatchConcurrency):Math.min(t,this.throughputOptimumEngines),l=this.getWarmPoolSizeFn?this.getWarmPoolSizeFn():0;await this.ensureWarmPoolFn(c),l>0&&(this.coldInitializationsAvoided+=Math.min(l,c))}const n=performance.now(),r=await Promise.all(e.map(c=>this.enqueue(c))),a=await Promise.all(r.map(c=>c.ticket)),i=Math.max(.05,performance.now()-n),o=a.reduce((c,l)=>c+l.usefulWorkUnits,0);if(this.pending.length===0&&this.activeWorkerSlots.size===0&&this.capacityController&&this.reclaimIdleWorkersFn&&this.getWarmPoolSizeFn){const c=this.getWarmPoolSizeFn();this.capacityController.setLiveCounts({activeWorkers:0,readyWorkers:c});const l=this.capacityController.computeIdleReclaimCount(c);l.reclaimCount>0&&await this.reclaimIdleWorkersFn(l.reclaimCount,l.reason)}return{records:a,elapsedMs:Number(i.toFixed(3)),aggregateUsefulWorkPerSec:Math.round(o/i*1e3),peakConcurrentEngines:this.peakConcurrentEngines,throughputOptimumEngines:this.throughputOptimumEngines,economicKneeEngines:this.economicKneeEngines}}getJob(e){const t=this.records.get(e);return t?{...t}:null}listJobs(e=32){return this.recordOrder.slice(-e).map(t=>this.records.get(t)).filter(Boolean).map(t=>({...t}))}cancelJob(e){const t=this.pending.findIndex(r=>r.record.jobId===e);if(t>=0){const[r]=this.pending.splice(t,1);return r.abortController.abort(),r.record.state="cancelled",r.record.completedAtMs=performance.now(),this.cancelledCount++,this.notifyCapacityWaiter(),r.reject(new aa(e)),!0}const n=this.running.get(e);return n?(n.abortController.abort(),!0):!1}cancelAll(){let e=0;for(;this.pending.length>0;){const t=this.pending.shift();t.abortController.abort(),t.record.state="cancelled",t.record.completedAtMs=performance.now(),this.cancelledCount++,t.reject(new aa(t.record.jobId)),e++}for(const t of this.running.values())t.abortController.abort(),e++;for(;this.capacityWaiters.length>0;)this.capacityWaiters.shift()();return e}stats(){const e=this.getWarmPoolSizeFn?this.getWarmPoolSizeFn():0,t=Math.max(1,this.completedCount),n=this.totalExecMs>.05?Math.round(this.totalUsefulWork/this.totalExecMs*1e3):0;return{policy:"peak-sustained-useful-throughput",queuedCount:this.pending.length,maxQueueDepth:this.maxQueueDepth,runningCount:this.running.size,completedCount:this.completedCount,cancelledCount:this.cancelledCount,failedCount:this.failedCount,backpressureEvents:this.backpressureEvents,warmPoolEngines:e,peakConcurrentEngines:this.peakConcurrentEngines,throughputOptimumEngines:this.throughputOptimumEngines,economicKneeEngines:this.economicKneeEngines,coldInitializationsAvoided:this.coldInitializationsAvoided,sustainedUsefulWorkPerSec:n,avgQueueWaitMs:this.completedCount>0?Number((this.totalQueueWaitMs/t).toFixed(3)):0,avgExecMs:this.completedCount>0?Number((this.totalExecMs/t).toFixed(3)):0,idleBackgroundLoops:0,fakeSeedWorkItems:0}}dispose(){this.disposed=!0,this.cancelAll()}storeRecord(e){if(this.records.set(e.jobId,e),this.recordOrder.push(e.jobId),this.recordOrder.length>256){const t=this.recordOrder.shift();this.running.has(t)||this.records.delete(t)}}insertByPriority(e){const t=Qu[e.record.priority];let n=this.pending.length;for(let r=0;r<this.pending.length;r++){const a=this.pending[r],i=Qu[a.record.priority];if(t<i||t===i&&e.seq<a.seq){n=r;break}}this.pending.splice(n,0,e)}allocateWorkerSlot(){const e=this.activeWorkerSlots.size+this.pending.filter(n=>!n.record.serialPrimaryState).length,t=this.capacityController?Math.min(this.throughputOptimumEngines,this.capacityController.planElasticDispatch(Math.max(1,e)).boundedBatchConcurrency):this.throughputOptimumEngines;for(let n=1;n<=t;n++)if(!this.activeWorkerSlots.has(n))return this.activeWorkerSlots.add(n),this.capacityController?.setLiveCounts({activeWorkers:this.activeWorkerSlots.size}),n;return null}notifyCapacityWaiter(){this.pending.length<this.maxQueueDepth&&this.capacityWaiters.length>0&&this.capacityWaiters.shift()()}async pump(){if(this.pumpActive||this.disposed)return;this.pumpActive=!0;let e=performance.now();try{for(;!this.disposed&&this.pending.length>0;){performance.now()-e>=this.interactiveSliceBudgetMs&&(await new Promise(a=>setTimeout(a,0)),e=performance.now());let t=-1,n=0;for(let a=0;a<this.pending.length;a++)if(this.pending[a].record.serialPrimaryState){if(!this.serialPrimaryBusy){t=a,n=0,this.serialPrimaryBusy=!0;break}}else{const o=this.allocateWorkerSlot();if(o!==null){t=a,n=o;break}}if(t<0)break;const[r]=this.pending.splice(t,1);this.notifyCapacityWaiter(),this.launchEntry(r,n)}}finally{this.pumpActive=!1}}launchEntry(e,t){const n=performance.now();e.record.state="running",e.record.startedAtMs=n,e.record.queueWaitMs=Number(Math.max(0,n-e.record.enqueuedAtMs).toFixed(3)),e.record.engineIndex=t,this.running.set(e.record.jobId,e);const r=(this.serialPrimaryBusy?1:0)+this.activeWorkerSlots.size;r>this.peakConcurrentEngines&&(this.peakConcurrentEngines=r);const a=this.getWarmPoolSizeFn?this.getWarmPoolSizeFn():0;t>0&&t<=a&&this.coldInitializationsAvoided++,Promise.resolve().then(()=>this.executeJobFn(e.spec,{jobId:e.record.jobId,slotIndex:t,signal:e.abortController.signal})).then(i=>{const o=performance.now();if(e.abortController.signal.aborted){e.record.state="cancelled",e.record.completedAtMs=o,e.record.execMs=Number(Math.max(0,o-n).toFixed(3)),this.cancelledCount++,e.reject(new aa(e.record.jobId));return}const c=Math.max(.01,o-n);e.record.state="completed",e.record.completedAtMs=o,e.record.execMs=Number(c.toFixed(3)),e.record.usefulWorkUnits=i.usefulWorkUnits,e.record.cycles=i.cycles??i.usefulWorkUnits,e.record.engineIndex=i.engineIndex,e.record.selectedProfileId=i.selectedProfileId??null,e.record.result=i.result,this.completedCount++,this.totalUsefulWork+=i.usefulWorkUnits,this.totalExecMs+=c,this.totalQueueWaitMs+=e.record.queueWaitMs,e.resolve({...e.record})},i=>{const o=performance.now();e.record.completedAtMs=o,e.record.execMs=Number(Math.max(0,o-n).toFixed(3)),e.abortController.signal.aborted||i instanceof aa||typeof i=="object"&&i!==null&&(i.cancelled===!0||i.name==="AbortError")?(e.record.state="cancelled",this.cancelledCount++,e.reject(i instanceof Error?i:new aa(e.record.jobId))):(e.record.state="failed",e.record.error=i instanceof Error?i.message:String(i),this.failedCount++,e.reject(i instanceof Error?i:new Error(String(i))))}).finally(()=>{this.running.delete(e.record.jobId),e.record.serialPrimaryState?(this.serialPrimaryBusy=!1,this.capacityController?.setLiveCounts({primaryActive:!1})):(this.activeWorkerSlots.delete(t),this.capacityController?.setLiveCounts({activeWorkers:this.activeWorkerSlots.size})),!this.disposed&&this.pending.length>0&&this.pump()})}}const rc="aquarius.runtime.v1",hm="aquarius.rv32ima-ir.v1",Tn=2147483648,Ju=268435456,mm=8,fm=128,gm=6144,bm=8,vm=128,ym=2048,Za=[];function wm(s){const e=Za.findIndex(t=>t.name===s.name);e>=0?Za[e]=s:Za.push(s)}function ud(s="/runtime/fixtures"){const e=s.replace(/\/+$/,"");return{async loadBytes(t){const n=t.replace(/^\/+/,""),r=await fetch(`${e}/${n}`);if(!r.ok)throw new Error(`Failed to fetch runtime asset ${e}/${n} (HTTP ${r.status})`);return new Uint8Array(await r.arrayBuffer())},async loadJson(t){const n=t.replace(/^\/+/,""),r=await fetch(`${e}/${n}`);if(!r.ok)throw new Error(`Failed to fetch runtime JSON ${e}/${n} (HTTP ${r.status})`);return await r.json()}}}function xm(s){const e=new ArrayBuffer(s.byteLength);return new Uint8Array(e).set(s),new Uint16Array(e)}function Sm(s,e=!0){const t=s.manifest;if(t.schema!==hm)throw new Error(`Unsupported RV32 IR schema: ${t.schema}`);if(e&&t.levels_sha256){const a=Hi(s.levelsBytes);if(a!==t.levels_sha256)throw new Error(`levels.json SHA-256 mismatch: expected ${t.levels_sha256}, got ${a}`)}const n=JSON.parse(new TextDecoder().decode(s.levelsBytes)),r=(a,i)=>{const o=t.blobs[a];if(!o)throw new Error(`Missing blob metadata for ${a}`);if(i.byteLength!==o.bytes)throw new Error(`${a} byte length mismatch: expected ${o.bytes}, got ${i.byteLength}`);if(e){const c=Hi(i);if(c!==o.sha256)throw new Error(`${a} SHA-256 mismatch: expected ${o.sha256}, got ${c}`)}return xm(i)};return{manifest:t,levels:n,gatesFetch:r("gates_fetch.bin",s.gatesFetch),gatesPre:r("gates_pre.bin",s.gatesPre),gatesPost:r("gates_post.bin",s.gatesPost),latches:r("latches.bin",s.latches)}}async function ld(s,e){const t=performance.now(),[n,r,a,i,o,c,l,u,d,_,p,f,h]=await Promise.all([s.loadJson("rv32-ir/manifest.json"),s.loadBytes("rv32-ir/levels.json"),s.loadBytes("rv32-ir/gates_fetch.bin"),s.loadBytes("rv32-ir/gates_pre.bin"),s.loadBytes("rv32-ir/gates_post.bin"),s.loadBytes("rv32-ir/latches.bin"),s.loadJson("geometry/tables_manifest.json"),s.loadBytes("geometry/pass_d_sig_psi.bin"),s.loadBytes("geometry/pass_d_sig_lam.bin"),s.loadBytes("geometry/pass_d_tab_th_f2.bin"),s.loadBytes("geometry/pass_d_tab_psi_t_f2.bin"),s.loadBytes("geometry/pass_h_tab_th.bin"),s.loadBytes("geometry/pass_h_tab_psi.bin")]),g=e?.verifyIrHashes??!0,m=Sm({manifest:n,levelsBytes:r,gatesFetch:a,gatesPre:i,gatesPost:o,latches:c},g),v=rh({manifest:l,passDSigPsi:u,passDSigLam:d,passDTabThF2:_,passDTabPsiTF2:p,passHTabTh:f,passHTabPsi:h});let M;if(e?.includeA0Schedules!==!1){const y=async T=>{try{return await s.loadBytes(T)}catch{return}},B=async T=>{try{return await s.loadJson(T)}catch{return}},[x,P,k]=await Promise.all([B("a0-schedule/a0_schedule_manifest.json"),y("a0-schedule/a0_lut5_schedule.bin"),y("a0-schedule/a0_lut3_schedule.bin")]);if(g&&x){if(P&&x.lut5_wavefront?.sha256){const T=Hi(P);if(T!==x.lut5_wavefront.sha256)throw new Error(`a0_lut5_schedule.bin SHA-256 mismatch: expected ${x.lut5_wavefront.sha256}, got ${T}`)}if(k&&x.lut3_lop3_wavefront?.sha256){const T=Hi(k);if(T!==x.lut3_lop3_wavefront.sha256)throw new Error(`a0_lut3_schedule.bin SHA-256 mismatch: expected ${x.lut3_lop3_wavefront.sha256}, got ${T}`)}}(P||k)&&(M={lut5Bytes:P,lut3Bytes:k,manifest:x})}let S,w;return e?.includeBootAssets&&([S,w]=await Promise.all([s.loadBytes("boot/Image"),s.loadBytes("boot/aquarius_16mb.dtb")])),{ir:m,geometry:v,a0Schedules:M,bootImage:S,bootDtb:w,fetchMs:performance.now()-t}}async function Mm(){if(typeof navigator<"u"&&navigator.gpu?.requestAdapter)try{const e=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(e&&!e.isFallbackAdapter)return"webgpu"}catch{}if(typeof document<"u")try{if(document.createElement("canvas").getContext("webgl2"))return"webgl2"}catch{}return"none"}async function dd(s={}){const e=s.backend??"auto",t=s.mode??(e==="cpu-reference"?"bit-sliced-reference":"coordinate"),n=s.renderBackendHint??await Mm();let r=null;if(e==="auto"||e==="webgpu")for(const o of Za){let c=!1;try{c=await o.isSupported(s)}catch(l){r=l instanceof Error?l.message:String(l),c=!1}if(c)return{computeBackend:"webgpu-wgsl",isGpuCompute:!0,renderBackendHint:"webgpu",label:`WebGPU (WGSL GPU) · ${o.deviceName}`,deviceName:o.deviceName,actualMode:t,bufferOwnership:"gpu-device-buffer",fallbackReason:null};if(o.probeReason){const l=o.probeReason(s);l&&(r=l)}}if(e==="cpu-reference"||t==="bit-sliced-reference"||t==="exact-float-reference"){const o=t==="exact-float-reference"?"exact-float-reference":"bit-sliced-reference";return{computeBackend:"cpu-ir-reference",isGpuCompute:!1,renderBackendHint:n,label:`CPU IR Reference (${o})`,deviceName:"Browser CPU IR Reference (host-typed-array)",actualMode:o,bufferOwnership:"host-typed-array",fallbackReason:e==="webgpu"?"No active WebGPU RV32 compute driver; running CPU IR reference (not GPU)":null}}const a=t==="packed-coordinate-roundtrip"?"packed-coordinate-roundtrip":"coordinate",i=r?`${r}; executing verified CPU FP32 particle validation fallback`:n==="webgpu"?"WebGPU available for canvas render only; RV32 particle core executing on CPU FP32 validation fallback":n==="webgl2"?"WebGL2 canvas render only; RV32 particle core executing on CPU FP32 validation fallback":"No WebGPU RV32 compute driver active; executing verified CPU FP32 particle validation fallback";return{computeBackend:"cpu-fp32-particle",isGpuCompute:!1,renderBackendHint:n,label:n==="webgl2"?"CPU FP32 particle (WebGL2 render)":n==="webgpu"?"CPU FP32 particle (WebGPU render)":"CPU FP32 particle",deviceName:"Browser CPU FP32 (host-typed-array)",actualMode:a,bufferOwnership:"host-typed-array",fallbackReason:i}}function Ai(s,e,t){const n=~(s&s),r=~(e&n),a=~(t&s);return~(r&a)}class jn{codec;pageWords;pageBytes;erasureMode;floatsPerWord;fullStatePacking;payloadBytesPerParticle;payloadBitsPerParticle;particlesPerPage;floatsPerParticle;packingMode;maxPhysicalBytes;addrBits;wordCount;guestBytes;pages=new Map;dirtySet=new Set;undoLog=[];stepCounter;decPair=new Uint32Array(3);tmpCoords=new Float32Array(6);totalWordReads=0n;totalWordWrites=0n;totalJunctionEvals=0n;particleEncodeOps=0n;particleDecodeOps=0n;particleRoundtripOps=0n;retainedAncillaBits=0n;discardedBits=0n;lastCoords=null;constructor(e){this.codec=e.codec,this.addrBits=e.addrBits??22,this.wordCount=2**this.addrBits,this.guestBytes=this.wordCount*4,this.pageWords=e.pageWords??1024,this.pageBytes=this.pageWords*4,this.erasureMode=e.erasureMode??"discard-labeled",this.stepCounter=e.stepSeed??1,this.maxPhysicalBytes=e.maxPhysicalBytes??null,this.floatsPerWord=this.codec.encodeWord32(0,0,1).length;const t=this.codec.mode==="coordinate"&&this.codec.family==="pass_h"&&typeof this.codec.encodeFullStateInto=="function"&&typeof this.codec.decodeFullStateFrom=="function"&&(this.codec.payloadBytesPerParticle??4)>4;this.fullStatePacking=t,this.payloadBytesPerParticle=t?this.codec.payloadBytesPerParticle??7:this.codec.family==="pass_d"?2:4,this.payloadBitsPerParticle=this.payloadBytesPerParticle*8,this.particlesPerPage=t?Math.ceil(this.pageBytes/this.payloadBytesPerParticle):this.pageWords*this.codec.particlesPerWord32,this.floatsPerParticle=this.floatsPerWord,this.packingMode=t?this.codec.packingMode??`full-state-${this.payloadBitsPerParticle}bit-${this.payloadBytesPerParticle}byte`:"word32-legacy"}get ramAddrBits(){return this.addrBits}get ramWords(){return this.wordCount}get ramBytes(){return this.guestBytes}get logicalRamJunctions(){return 32n*(5n*BigInt(this.wordCount)-4n)}get evalsPerWordRead(){return BigInt(32*(2+this.addrBits*4))}growGuestRam(e){const t=this.guestBytes;if(e<=t)return{oldBytes:t,newBytes:this.guestBytes,addrBits:this.addrBits};let n=this.addrBits;for(;2**n*4<e;)n++;if(n>29)throw new Error(`Requested RAM size ${e} exceeds 2 GiB RV32 addressing limit`);return this.addrBits=n,this.wordCount=2**n,this.guestBytes=this.wordCount*4,{oldBytes:t,newBytes:this.guestBytes,addrBits:this.addrBits}}reset(){this.pages.clear(),this.dirtySet.clear(),this.undoLog.length=0,this.totalWordReads=0n,this.totalWordWrites=0n,this.totalJunctionEvals=0n,this.particleEncodeOps=0n,this.particleDecodeOps=0n,this.particleRoundtripOps=0n,this.retainedAncillaBits=0n,this.discardedBits=0n,this.lastCoords=null}estimatePageBytes(){return this.codec.mode==="coordinate"?this.fullStatePacking?this.particlesPerPage*(this.floatsPerParticle*4+4)+64:this.pageWords*(this.floatsPerWord*4+4)+64:this.pageWords*8+64}getOrAllocPage(e){let t=this.pages.get(e);if(t)return t;if(this.maxPhysicalBytes!==null&&this.maxPhysicalBytes>0){const r=this.stats().accounting.totalCommittedDeviceBytes+this.estimatePageBytes();if(r>this.maxPhysicalBytes)throw new Error(`PHYSICAL_BUDGET_EXCEEDED: projected browser particle memory ${r} B exceeds budget ${this.maxPhysicalBytes} B`)}const n=this.codec.mode==="coordinate";return n&&this.fullStatePacking?t={pageIdx:e,dirty:!1,coords:new Float32Array(this.particlesPerPage*this.floatsPerParticle),words:null,wordSteps:new Uint32Array(this.particlesPerPage)}:t={pageIdx:e,dirty:!1,coords:n?new Float32Array(this.pageWords*this.floatsPerWord):null,words:n?null:new Uint32Array(this.pageWords),wordSteps:new Uint32Array(this.pageWords)},this.pages.set(e,t),t}readParticleFullState(e,t,n){const r=e*this.particlesPerPage+n,a=t.wordSteps[n],i=n*this.floatsPerParticle;if(a===0){const o=this.stepCounter++;return this.codec.encodeFullStateInto(0,0,r,o,t.coords,i,0),t.wordSteps[n]=o,this.codec.decodeFullStateFrom(t.coords,i,r,o,this.decPair),this.particleEncodeOps++,this.particleDecodeOps++,this.lastCoords=t.coords.subarray(i,i+this.floatsPerParticle),[this.decPair[0]>>>0,this.decPair[1]>>>0,this.decPair[2]>>>0]}return this.codec.decodeFullStateFrom(t.coords,i,r,a,this.decPair),this.particleDecodeOps++,this.lastCoords=t.coords.subarray(i,i+this.floatsPerParticle),[this.decPair[0]>>>0,this.decPair[1]>>>0,this.decPair[2]>>>0]}static getPairByte(e,t,n){return n<4?e>>>n*8&255:t>>>(n-4)*8&255}static setPairByte(e,t,n){if(t<4){const r=t*8;e[0]=(e[0]&~(255<<r)|(n&255)<<r)>>>0}else{const r=(t-4)*8;e[1]=(e[1]&~(255<<r)|(n&255)<<r)>>>0}}readLeafRaw(e){const t=Math.floor(e/this.pageWords),n=this.pages.get(t);if(!n){if(this.fullStatePacking){const o=(e-t*this.pageWords)*4,c=Math.floor(o/this.payloadBytesPerParticle),l=o-c*this.payloadBytesPerParticle,u=t*this.particlesPerPage+c,d=this.stepCounter++;this.codec.encodeFullStateInto(0,0,u,d,this.tmpCoords,0,0),this.codec.decodeFullStateFrom(this.tmpCoords,0,u,d,this.decPair),this.particleEncodeOps++,this.particleDecodeOps++,this.particleRoundtripOps++,this.lastCoords=this.tmpCoords.subarray(0,this.floatsPerParticle);let _=0;for(let p=0;p<4;p++){const f=l+p,h=f<this.payloadBytesPerParticle?jn.getPairByte(this.decPair[0],this.decPair[1],f):0;_|=h<<p*8}return _>>>0}const a=this.stepCounter++,i=this.codec.roundtripWord32(0,e,a);return this.particleEncodeOps++,this.particleDecodeOps++,this.particleRoundtripOps++,this.lastCoords=i.coords,i.word>>>0}if(this.fullStatePacking){const a=(e-t*this.pageWords)*4,i=this.payloadBytesPerParticle,o=Math.floor(a/i),c=a-o*i,[l,u]=this.readParticleFullState(t,n,o);let d=0,_=0;c+4>i&&([d,_]=this.readParticleFullState(t,n,o+1));let p=0;for(let f=0;f<4;f++){const h=c+f,g=h<i?jn.getPairByte(l,u,h):jn.getPairByte(d,_,h-i);p|=g<<f*8}return p>>>0}const r=e-t*this.pageWords;if(this.codec.mode==="coordinate"){const a=n.wordSteps[r];if(a===0){const l=this.stepCounter++,u=this.codec.encodeWord32(0,e,l);n.coords.set(u,r*this.floatsPerWord),n.wordSteps[r]=l;const d=this.codec.decodeWord32(u,e,l);return this.particleEncodeOps++,this.particleDecodeOps++,this.lastCoords=u,d>>>0}const i=r*this.floatsPerWord,o=n.coords.subarray(i,i+this.floatsPerWord),c=this.codec.decodeWord32(o,e,a);return this.particleDecodeOps++,this.lastCoords=o,c>>>0}else{const a=this.stepCounter++,i=this.codec.roundtripWord32(n.words[r],e,a);return this.particleEncodeOps++,this.particleDecodeOps++,this.particleRoundtripOps++,this.lastCoords=i.coords,i.word>>>0}}writeLeafMaskedFullState(e,t,n){const r=Math.floor(e/this.pageWords),a=this.getOrAllocPage(r),i=(e-r*this.pageWords)*4,o=this.payloadBytesPerParticle,c=Math.floor(i/o),l=i-c*o;let u=!1,d=!1;for(let _=0;_<4;_++)(n>>>_&1)!==0&&(l+_<o?u=!0:d=!0);if(u){const _=r*this.particlesPerPage+c,p=c*this.floatsPerParticle,f=[0,0];let h=0;a.wordSteps[c]!==0&&(this.codec.decodeFullStateFrom(a.coords,p,_,a.wordSteps[c],this.decPair),f[0]=this.decPair[0]>>>0,f[1]=this.decPair[1]>>>0,h=this.decPair[2]>>>0,this.particleDecodeOps++);for(let m=0;m<4;m++){if((n>>>m&1)===0)continue;const v=l+m;v<o&&jn.setPairByte(f,v,t>>>m*8&255)}const g=this.stepCounter++;this.codec.encodeFullStateInto(f[0],f[1],_,g,a.coords,p,h),a.wordSteps[c]=g,this.particleEncodeOps++,this.lastCoords=a.coords.subarray(p,p+this.floatsPerParticle)}if(d){const _=c+1,p=r*this.particlesPerPage+_,f=_*this.floatsPerParticle,h=[0,0];let g=0;a.wordSteps[_]!==0&&(this.codec.decodeFullStateFrom(a.coords,f,p,a.wordSteps[_],this.decPair),h[0]=this.decPair[0]>>>0,h[1]=this.decPair[1]>>>0,g=this.decPair[2]>>>0,this.particleDecodeOps++);for(let v=0;v<4;v++)(n>>>v&1)!==0&&l+v>=o&&jn.setPairByte(h,l+v-o,t>>>v*8&255);const m=this.stepCounter++;this.codec.encodeFullStateInto(h[0],h[1],p,m,a.coords,f,g),a.wordSteps[_]=m,this.particleEncodeOps++,this.lastCoords=a.coords.subarray(f,f+this.floatsPerParticle)}a.dirty||(a.dirty=!0,this.dirtySet.add(r))}writeLeafRaw(e,t){if(this.fullStatePacking){this.writeLeafMaskedFullState(e,t>>>0,15);return}const n=Math.floor(e/this.pageWords),r=this.getOrAllocPage(n),a=e-n*this.pageWords,i=this.stepCounter++;if(this.codec.mode==="coordinate"){const o=this.codec.encodeWord32(t>>>0,e,i);r.coords.set(o,a*this.floatsPerWord),r.wordSteps[a]=i,this.particleEncodeOps++,this.lastCoords=o}else{const o=this.codec.roundtripWord32(t>>>0,e,i);r.words[a]=o.word>>>0,r.wordSteps[a]=i,this.particleEncodeOps++,this.particleDecodeOps++,this.particleRoundtripOps++,this.lastCoords=o.coords}r.dirty||(r.dirty=!0,this.dirtySet.add(n))}readWord(e){const t=e>>>0&this.wordCount-1,n=this.readLeafRaw(t)|0,r=this.readLeafRaw(t^1)|0,a=t&1?-1:0;let i=t&1?Ai(a,r,n):Ai(a,n,r);for(let o=1;o<this.addrBits;o++){const c=t>>>o&1,l=c?-1:0;i=c?Ai(l,0,i):Ai(l,i,0)}return this.totalWordReads++,this.totalJunctionEvals+=this.evalsPerWordRead,i>>>0}writeWordMasked(e,t,n){const r=e>>>0&this.wordCount-1;let a=0,i=0n;if(n&1&&(a|=255,i+=8n),n&2&&(a|=65280,i+=8n),n&4&&(a|=16711680,i+=8n),n&8&&(a|=4278190080,i+=8n),a===0)return;const o=Math.floor(r/this.pageWords),c=this.pages.get(o)?.dirty??!1;if(this.fullStatePacking){if(this.erasureMode==="reversible-log"){const d=this.readLeafRaw(r);this.undoLog.push({wordIdx:r,prevWord:d>>>0,byteMask:n,prevDirty:c}),this.retainedAncillaBits+=i}else this.discardedBits+=i;this.writeLeafMaskedFullState(r,t>>>0,n),this.totalWordWrites++,this.totalJunctionEvals+=i;return}const l=a===-1&&this.erasureMode==="discard-labeled"?0:this.readLeafRaw(r);this.erasureMode==="reversible-log"?(this.undoLog.push({wordIdx:r,prevWord:l>>>0,byteMask:n,prevDirty:c}),this.retainedAncillaBits+=i):this.discardedBits+=i;const u=(l&~a|t>>>0&a)>>>0;this.writeLeafRaw(r,u),this.totalWordWrites++,this.totalJunctionEvals+=i}loadBytes(e,t){if(e<0||e+t>this.guestBytes)throw new Error(`ParticleMemory loadBytes out of bounds: ofs=0x${e.toString(16)} size=${t}`);const n=e>>>2,r=e&3,a=this.readWord(n);let i;if(r+t<=4)i=a>>>r*8;else{const o=this.readWord(n+1);i=a>>>r*8|o<<(4-r)*8}return t===1?i&255:t===2?i&65535:i>>>0}storeBytes(e,t,n){if(e<0||e+t>this.guestBytes)throw new Error(`ParticleMemory storeBytes out of bounds: ofs=0x${e.toString(16)} size=${t}`);const r=e>>>2,a=e&3,i=t===1?1:t===2?3:15;if(a+t<=4)this.writeWordMasked(r,n<<a*8>>>0,i<<a);else{const o=i<<a&15,c=i>>>4-a&15;this.writeWordMasked(r,n<<a*8>>>0,o),this.writeWordMasked(r+1,n>>>(4-a)*8,c)}}loadImageBytes(e,t){if(e<0||e+t.byteLength>this.guestBytes)throw new Error(`ParticleMemory loadImageBytes out of bounds: ofs=0x${e.toString(16)} len=${t.byteLength}`);if(t.byteLength===0)return;if(this.fullStatePacking){const r=e+t.byteLength,a=Math.floor(e/this.pageBytes),i=Math.floor((r-1)/this.pageBytes),o=this.payloadBytesPerParticle;for(let c=a;c<=i;c++){const l=c*this.pageBytes,u=l+this.pageBytes,d=Math.max(e,l),_=Math.min(r,u);let p=this.pages.has(c);if(!p){for(let m=d;m<_;m++)if(t[m-e]!==0){p=!0;break}}if(!p)continue;const f=this.getOrAllocPage(c),h=Math.floor((d-l)/o),g=Math.floor((_-1-l)/o);for(let m=h;m<=g;m++){const v=l+m*o,M=Math.min(v+o,u),S=Math.max(v,d),w=Math.min(M,_),y=c*this.particlesPerPage+m,B=m*this.floatsPerParticle,x=S===v&&w===M,P=[0,0];let k=0;!x&&f.wordSteps[m]!==0&&(this.codec.decodeFullStateFrom(f.coords,B,y,f.wordSteps[m],this.decPair),P[0]=this.decPair[0]>>>0,P[1]=this.decPair[1]>>>0,k=this.decPair[2]>>>0,this.particleDecodeOps++);for(let T=S;T<w;T++)jn.setPairByte(P,T-v,t[T-e]);if(P[0]!==0||P[1]!==0||f.wordSteps[m]!==0){const T=this.stepCounter++;this.codec.encodeFullStateInto(P[0],P[1],y,T,f.coords,B,k),f.wordSteps[m]=T,this.particleEncodeOps++,this.lastCoords=f.coords.subarray(B,B+this.floatsPerParticle)}}f.dirty||(f.dirty=!0,this.dirtySet.add(c))}return}let n=0;for(;n<t.byteLength&&(e+n&3)!==0;)this.storeBytes(e+n,1,t[n]),n++;for(;n+4<=t.byteLength;){const r=(t[n]|t[n+1]<<8|t[n+2]<<16|t[n+3]<<24)>>>0,a=e+n>>>2;(r!==0||this.pages.has(Math.floor(a/this.pageWords)))&&this.writeLeafRaw(a,r),n+=4}for(;n<t.byteLength;)this.storeBytes(e+n,1,t[n]),n++}exportDenseWordsReadOnly(){const e=new Uint32Array(this.wordCount),t=new Uint8Array(e.buffer);for(const[n,r]of this.pages.entries()){if(this.fullStatePacking){const i=n*this.pageBytes,o=Math.min(i+this.pageBytes,this.guestBytes),c=this.payloadBytesPerParticle;for(let l=0;l<this.particlesPerPage;l++){const u=r.wordSteps[l];if(u===0)continue;const d=n*this.particlesPerPage+l,_=l*this.floatsPerParticle;this.codec.decodeFullStateFrom(r.coords,_,d,u,this.decPair);const p=this.decPair[0]>>>0,f=this.decPair[1]>>>0,h=i+l*c;for(let g=0;g<c;g++){const m=h+g;if(m>=o)break;t[m]=jn.getPairByte(p,f,g)}}continue}const a=n*this.pageWords;for(let i=0;i<this.pageWords;i++){const o=a+i;if(o>=this.wordCount)break;if(this.codec.mode==="coordinate"){const c=r.wordSteps[i];if(c===0)e[o]=0;else{const l=i*this.floatsPerWord;e[o]=this.codec.decodeWord32(r.coords.subarray(l,l+this.floatsPerWord),o,c)>>>0}}else e[o]=r.words[i]>>>0}}return e}stats(){const e=this.pages.size,t=e*this.pageWords,n=e*this.particlesPerPage;let r=0,a=0;for(const p of this.pages.values())a+=p.wordSteps.byteLength,p.coords&&(r+=p.coords.byteLength),p.words&&(r+=p.words.byteLength);const i=r+a,o=e*64+this.dirtySet.size*16,c=this.erasureMode==="reversible-log"?this.undoLog.length*16:0,l=this.codec.footprint.sharedTableBytes+this.codec.footprint.sharedConstantBytes,u=r+a+o+c+l,d=this.maxPhysicalBytes??0,_={packingMode:this.packingMode,usableGuestPayloadBitsPerParticle:this.payloadBitsPerParticle,usableGuestPayloadBytesPerParticle:this.payloadBytesPerParticle,particlesPerPage:this.particlesPerPage,bytesPerParticleRecord:this.floatsPerParticle*4+4,coordinateBytes:r,phaseStepStateBytes:a,allocatedPoolBytes:i,pageTableBytes:o,coreStateBytes:0,scratchAndIoBytes:0,retentionAncillaBytes:c,sharedTableBytes:l,totalCommittedDeviceBytes:u,totalAllocatedDeviceBytes:u,physicalBudgetBytes:d,physicalBudgetUtilization:d>0?u/d:0};return{codecFamily:this.codec.family,actualMode:this.codec.mode,erasureMode:this.erasureMode,addrBits:this.addrBits,logicalGuestBytes:this.guestBytes,allocatedPages:e,dirtyPages:this.dirtySet.size,allocatedWords:t,allocatedParticles:n,particlesPerPage:this.particlesPerPage,packingMode:this.packingMode,bitsPerParticle:this.codec.bitsPerParticle,usableIntegerBitsPerParticle:this.codec.footprint.usableIntegerBitsPerParticle,usableGuestPayloadBitsPerParticle:this.payloadBitsPerParticle,usableGuestPayloadBytesPerParticle:this.payloadBytesPerParticle,particlesPerWord32:this.codec.particlesPerWord32,effectiveParticlesPerWord32:this.particlesPerPage/this.pageWords,logicalRamJunctions:this.logicalRamJunctions,evalsPerWordRead:this.evalsPerWordRead,measuredResidentHostBytes:u,sharedTableBytes:this.codec.footprint.sharedTableBytes,accounting:_,totalWordReads:this.totalWordReads,totalWordWrites:this.totalWordWrites,totalJunctionEvals:this.totalJunctionEvals,particleEncodeOps:this.particleEncodeOps,particleDecodeOps:this.particleDecodeOps,particleRoundtripOps:this.particleRoundtripOps,retainedAncillaBits:this.retainedAncillaBits,discardedBits:this.discardedBits,lastCoords:this.lastCoords?new Float32Array(this.lastCoords):null}}}class To{ir;coreCodec;mem;sig;latchWords32;coreFloatsPerWord;coreLatchCoords;coreLatchPacked;coreWordSteps;busAddrWires;busWdataWires;stepCounter=1;extMeip=0;uartRxQueue=[];uartRxValid=0;uartRxByte=0;uartTxValid=0;uartTxByte=0;uartTxBuffer=[];sysconVal=0;sysconWritten=0;loadedImage=null;loadedDtb=null;entryPc=Tn;dtbPa=0;cancelled=!1;disposed=!1;stateMutationSeq=0;totalCycles=0n;totalInstructions=0n;totalCoreStructuralEvals=0n;totalCoreRelaxEvals=0n;coreParticleEncodeOps=0n;coreParticleDecodeOps=0n;coreParticleRoundtripOps=0n;coreDiscardedBits=0n;lastCoreCoords=null;loadMs=0;resetMs=0;execMs=0;constructor(e){this.ir=e.ir,this.coreCodec=e.coreCodec,this.mem=new jn({codec:e.memoryCodec??e.coreCodec,addrBits:e.ir.manifest.memory.ram_addr_bits,pageWords:e.pageWords??1024,erasureMode:e.erasureMode??"discard-labeled"}),this.sig=new Uint8Array(e.ir.manifest.counts.total_signals),this.latchWords32=Math.ceil(e.ir.manifest.counts.total_latches/32),this.coreFloatsPerWord=this.coreCodec.encodeWord32(0,0,1).length;const t=this.coreCodec.mode==="coordinate";this.coreLatchCoords=t?new Float32Array(this.latchWords32*this.coreFloatsPerWord):null,this.coreLatchPacked=t?null:new Uint32Array(this.latchWords32),this.coreWordSteps=new Uint32Array(this.latchWords32),this.busAddrWires=Uint16Array.from(e.ir.manifest.bus_io.mem_addr),this.busWdataWires=Uint16Array.from(e.ir.manifest.bus_io.mem_wdata)}writeCoreWord(e,t){const n=this.stepCounter++,r=1879048192+e,a=e%12;if(this.coreCodec.mode==="coordinate"){const i=this.coreCodec.encodeWord32(t>>>0,r,n,e&65535,a);this.coreLatchCoords.set(i,e*this.coreFloatsPerWord),this.coreWordSteps[e]=n,this.coreParticleEncodeOps++,this.lastCoreCoords=i}else{const i=this.coreCodec.roundtripWord32(t>>>0,r,n,e&65535,a);this.coreLatchPacked[e]=i.word>>>0,this.coreWordSteps[e]=n,this.coreParticleEncodeOps++,this.coreParticleDecodeOps++,this.coreParticleRoundtripOps++,this.lastCoreCoords=i.coords}}readCoreWord(e){const t=1879048192+e;if(this.coreCodec.mode==="coordinate"){const n=this.coreWordSteps[e],r=e*this.coreFloatsPerWord,a=this.coreLatchCoords.subarray(r,r+this.coreFloatsPerWord),i=this.coreCodec.decodeWord32(a,t,n);return this.coreParticleDecodeOps++,this.lastCoreCoords=a,i>>>0}else{const n=this.stepCounter++,r=this.coreCodec.roundtripWord32(this.coreLatchPacked[e],t,n,e&65535,e%12);return this.coreParticleEncodeOps++,this.coreParticleDecodeOps++,this.coreParticleRoundtripOps++,this.lastCoreCoords=r.coords,r.word>>>0}}decodeLatchesFromParticles(){const e=this.sig,t=this.ir.latches,n=this.ir.manifest.counts.total_latches;for(let r=0;r<this.latchWords32;r++){const a=this.readCoreWord(r),i=r*32,o=Math.min(32,n-i);for(let c=0;c<o;c++){const l=a>>>c&1,u=1-l,d=(i+c)*10;e[t[d+0]]=1,e[t[d+1]]=1,e[t[d+2]]=l,e[t[d+3]]=u,e[t[d+4]]=1,e[t[d+5]]=1,e[t[d+6]]=l,e[t[d+7]]=u}}}encodeLatchesToParticles(){const e=this.sig,t=this.ir.latches,n=this.ir.manifest.counts.total_latches;for(let r=0;r<this.latchWords32;r++){let a=0;const i=r*32,o=Math.min(32,n-i);for(let c=0;c<o;c++)e[t[(i+c)*10+6]]&&(a|=1<<c);this.writeCoreWord(r,a>>>0)}this.coreDiscardedBits+=BigInt(n)}loadKernel(e,t){this.ensureNotDisposed();const n=performance.now(),r=this.mem.ramBytes;if(e.byteLength===0||e.byteLength>r-4096)throw new Error(`Kernel image size ${e.byteLength} exceeds RAM ${r}`);this.loadedImage=new Uint8Array(e),this.loadedDtb=new Uint8Array(t);const a=(r-t.byteLength-256&-16)>>>0;return this.entryPc=Tn,this.dtbPa=Tn+a>>>0,this.loadMs=performance.now()-n,{entryPc:this.entryPc,dtbPa:this.dtbPa,loadMs:this.loadMs}}writeMemory(e,t){this.ensureNotDisposed(),this.mem.loadImageBytes((e>>>0)-Tn,t),this.stateMutationSeq++}resetCold(e){this.ensureNotDisposed();const t=performance.now();this.cancelled=!1,this.sig.fill(0);const n=this.ir.manifest.external_wires;this.sig[n.const0]=0,this.sig[n.const1]=1,this.sig[n.phi1]=0,this.sig[n.phi2]=0,this.extMeip=0,this.uartRxQueue=[],this.uartRxValid=0,this.uartRxByte=0,this.uartTxValid=0,this.uartTxByte=0,this.uartTxBuffer=[],this.sysconVal=0,this.sysconWritten=0,this.totalCycles=0n,this.totalInstructions=0n,this.totalCoreStructuralEvals=0n,this.totalCoreRelaxEvals=0n,this.coreParticleEncodeOps=0n,this.coreParticleDecodeOps=0n,this.coreParticleRoundtripOps=0n,this.coreDiscardedBits=0n;const r=this.ir.latches,a=this.ir.manifest.counts.total_latches,i=new Uint32Array(this.latchWords32);for(let l=0;l<a;l++)r[l*10+9]&&(i[l>>>5]|=1<<(l&31));const o=(e??this.entryPc)>>>0,c=this.ir.manifest.arch_state.pc.latch_offset;for(let l=0;l<32;l++){const u=c+l;o>>>l&1?i[u>>>5]|=1<<(u&31):i[u>>>5]&=~(1<<(u&31))}if(this.loadedImage&&this.loadedDtb){this.mem.reset(),this.mem.loadImageBytes(0,this.loadedImage),this.mem.loadImageBytes(this.dtbPa-Tn>>>0,this.loadedDtb),this.mem.totalWordReads=0n,this.mem.totalWordWrites=0n,this.mem.totalJunctionEvals=0n;const l=this.ir.manifest.arch_state.regs.latch_offset+320,u=this.ir.manifest.arch_state.regs.latch_offset+352;for(let d=0;d<32;d++)i[l+d>>>5]&=~(1<<(l+d&31)),this.dtbPa>>>d&1?i[u+d>>>5]|=1<<(u+d&31):i[u+d>>>5]&=~(1<<(u+d&31))}for(let l=0;l<this.latchWords32;l++)this.writeCoreWord(l,i[l]);this.decodeLatchesFromParticles(),this.stateMutationSeq++,this.resetMs=performance.now()-t}evalLevelizedPhase(e,t){const n=this.sig;for(let r=0;r<t.length;r++){const[a,i]=t[r];let o=a*3;const c=o+i*3;for(;o<c;o+=3)n[e[o]]=n[e[o+1]]&n[e[o+2]]^1}}settleLatches(e,t){const n=this.sig,r=this.ir.latches,a=this.ir.manifest.external_wires;n[a.phi1]=e,n[a.phi2]=t;const i=r.length;for(let o=0;o<3;o++)for(let c=0;c<i;c+=10){const l=r[c],u=r[c+1],d=r[c+2],_=r[c+3],p=r[c+4],f=r[c+5],h=r[c+6],g=r[c+7],m=r[c+8];n[l]=n[m]&e^1,n[u]=n[l]&e^1,n[d]=n[l]&n[_]^1,n[_]=n[u]&n[d]^1,n[p]=n[d]&t^1,n[f]=n[p]&t^1,n[h]=n[p]&n[g]^1,n[g]=n[f]&n[h]^1}}readWiresU32(e){const t=this.sig;let n=0;for(let r=0;r<e.length;r++)t[e[r]]&&(n|=1<<r);return n>>>0}readLatchBitsU32(e,t){const n=this.sig,r=this.ir.latches;let a=0;for(let i=0;i<t;i++)n[r[(e+i)*10+6]]&&(a|=1<<i);return a>>>0}readLatchBitsU64(e){const t=BigInt(this.readLatchBitsU32(e,32));return BigInt(this.readLatchBitsU32(e+32,32))<<32n|t}readLatchBit(e){return this.sig[this.ir.latches[e*10+6]]}writeExt32(e,t){const n=this.sig,r=t>>>0;for(let a=0;a<32;a++)n[e+a]=r>>>a&1}stepCycle(){this.decodeLatchesFromParticles();const e=this.ir.manifest.external_wires,t=this.ir.manifest.bus_io,n=this.sig;if(!this.uartRxValid&&this.uartRxQueue.length>0&&(this.uartRxByte=this.uartRxQueue.shift()&255,this.uartRxValid=1),n[e.meip]=this.extMeip&1,this.evalLevelizedPhase(this.ir.gatesFetch,this.ir.levels.comb_fetch.levels),n[t.need_fetch]){const c=this.readLatchBitsU32(this.ir.manifest.arch_state.pc.latch_offset,32),l=this.mem.readWord(c-Tn>>>0>>>2);this.writeExt32(e.instr_base,l)}this.evalLevelizedPhase(this.ir.gatesPre,this.ir.levels.comb_pre.levels);const r=this.readWiresU32(this.busAddrWires),a=n[t.mem_size[0]]|n[t.mem_size[1]]<<1,i=a===0?1:a===1?2:4;let o=0;if(n[t.mem_read_ram]?o=this.mem.loadBytes(r-Tn>>>0,i):n[t.mem_read_uart]&&(r===Ju?this.uartRxValid&&(o=this.uartRxByte,this.uartRxValid=0):r===Ju+5&&(o=96|(this.uartRxValid?1:0))),this.writeExt32(e.mem_in_base,o),this.evalLevelizedPhase(this.ir.gatesPost,this.ir.levels.comb_post.levels),n[t.mem_write_ram]){const c=this.readWiresU32(this.busWdataWires);this.mem.storeBytes(r-Tn>>>0,i,c)}else if(n[t.mem_write_uart]){const c=this.readWiresU32(this.busWdataWires);this.uartTxValid=1,this.uartTxByte=c&255,this.uartTxBuffer.push(this.uartTxByte)}else if(n[t.mem_write_syscon]){const c=this.readWiresU32(this.busWdataWires);this.sysconWritten=1,this.sysconVal=c>>>0}this.settleLatches(1,0),this.settleLatches(0,0),this.settleLatches(0,1),this.settleLatches(0,0),this.encodeLatchesToParticles(),this.totalCycles++,this.stateMutationSeq++,this.totalCoreStructuralEvals+=BigInt(this.ir.manifest.counts.core_structural_evals_per_cycle),this.totalCoreRelaxEvals+=BigInt(this.ir.manifest.counts.core_relax_evals_per_cycle)}stepInstruction(){this.uartTxValid=0,this.sysconWritten=0;const e=this.ir.manifest.bus_io.m_active;let t=0;do this.stepCycle(),t++;while(this.sig[e]&&t<64);return this.totalInstructions++,t}advance(e){this.ensureNotDisposed();const t=performance.now(),n=e.maxInstructions??Number.POSITIVE_INFINITY,r=e.maxCycles??Number.POSITIVE_INFINITY,a=e.maxWallMs??Number.POSITIVE_INFINITY,i=!!e.stopAtPrompt,o=this.uartTxBuffer.length;let c=0,l=0,u=0,d=0,_=1,p=!1;for(;!this.cancelled&&c<n&&l<r;){const h=this.uartTxBuffer.length,g=this.stepInstruction();if(c++,l+=g,i&&this.uartTxBuffer.length>h)for(let m=h;m<this.uartTxBuffer.length;m++){const v=this.uartTxBuffer[m]&255;v!==0&&(d=(d<<1|_)&15,u=(u<<8|v)>>>0,_=v===10||v===13?1:0,(d>>>3&1)!==0&&(u===2116035360||u===790635296)&&(p=!0))}if(this.sysconWritten||i&&p||a<Number.POSITIVE_INFINITY&&(c&15)===0&&performance.now()-t>=a)break}const f=performance.now()-t;return this.execMs+=f,{instructions:c,cycles:l,elapsedMs:f,uartTxBytes:Uint8Array.from(this.uartTxBuffer.slice(o)),sysconWritten:this.sysconWritten!==0,sysconVal:this.sysconVal,cancelled:this.cancelled}}readUart(){const e=Uint8Array.from(this.uartTxBuffer);return this.uartTxBuffer.length=0,e}writeUart(e){for(let t=0;t<e.length;t++)this.uartRxQueue.push(e[t])}snapshot(){const e=this.ir.manifest.arch_state,t=new Uint32Array(32);for(let o=0;o<32;o++)t[o]=this.readLatchBitsU32(e.regs.latch_offset+o*32,32);const n=(this.readLatchBit(e.mstatus.mie.latch_offset)?mm:0)|(this.readLatchBit(e.mstatus.mpie.latch_offset)?fm:0)|(this.readLatchBit(e.mstatus.mpp.latch_offset)?gm:0),r=(this.readLatchBit(e.mie.msie.latch_offset)?bm:0)|(this.readLatchBit(e.mie.mtie.latch_offset)?vm:0)|(this.readLatchBit(e.mie.meie.latch_offset)?ym:0),a=(this.readLatchBitsU32(e.mtvec.base.latch_offset,e.mtvec.base.width)<<(e.mtvec.base.shift_left??2)|this.readLatchBit(e.mtvec.mode.latch_offset))>>>0,i=(this.readLatchBit(e.mcountinhibit.cy.latch_offset)?1:0)|(this.readLatchBit(e.mcountinhibit.ir.latch_offset)?4:0);return{x:t,pc:this.readLatchBitsU32(e.pc.latch_offset,32),priv:this.readLatchBit(e.priv.latch_offset),wfi:this.readLatchBit(e.wfi.latch_offset),mstatus:n>>>0,mie:r>>>0,mtvec:a,mcounteren:this.readLatchBitsU32(e.mcounteren.latch_offset,e.mcounteren.width),mcountinhibit:i,mscratch:this.readLatchBitsU32(e.mscratch.latch_offset,32),mepc:this.readLatchBitsU32(e.mepc.latch_offset,e.mepc.width)<<(e.mepc.shift_left??2)>>>0,mcause:this.readLatchBitsU32(e.mcause.latch_offset,32),mtval:this.readLatchBitsU32(e.mtval.latch_offset,32),mcycle:this.readLatchBitsU64(e.mcycle.latch_offset),minstret:this.readLatchBitsU64(e.minstret.latch_offset),mtime:this.readLatchBitsU64(e.mtime.latch_offset),mtimecmp:this.readLatchBitsU64(e.mtimecmp.latch_offset),msip:this.readLatchBit(e.msip.latch_offset),lr_valid:this.readLatchBit(e.lr_valid.latch_offset),lr_addr:this.readLatchBitsU32(e.lr_addr.latch_offset,e.lr_addr.width)<<(e.lr_addr.shift_left??2)>>>0,ext_meip:this.extMeip,uart_rx_valid:this.uartRxValid,uart_rx_byte:this.uartRxByte,uart_tx_valid:this.uartTxValid,uart_tx_byte:this.uartTxByte,syscon_val:this.sysconVal,syscon_written:this.sysconWritten}}computeStateSha256(){return Gl(this.snapshot(),this.mem.exportDenseWordsReadOnly())}exportCoreParticlesReadOnly(){const e=new Uint32Array(this.latchWords32),t=new Float32Array(this.latchWords32*this.coreFloatsPerWord),n=new Uint32Array(this.coreWordSteps);for(let r=0;r<this.latchWords32;r++){const a=1879048192+r,i=this.coreWordSteps[r]||1;if(this.coreCodec.mode==="coordinate"&&this.coreLatchCoords){const o=r*this.coreFloatsPerWord,c=this.coreLatchCoords.subarray(o,o+this.coreFloatsPerWord);t.set(c,o),e[r]=this.coreCodec.decodeWord32(c,a,i)>>>0}else if(this.coreLatchPacked){const o=this.coreLatchPacked[r]>>>0;e[r]=o;const c=this.coreCodec.encodeWord32(o,a,i,r&65535,r%12);t.set(c,r*this.coreFloatsPerWord)}}return{floatsPerWord:this.coreFloatsPerWord,wordCount:this.latchWords32,coreWords32:e,coreCoords:t,coreWordSteps:n,stateMutationSeq:this.stateMutationSeq}}observe(){const e=this.mem.stats(),t=this.ir.manifest.counts.total_core_junctions,n=this.coreParticleEncodeOps+this.coreParticleDecodeOps+e.particleEncodeOps+e.particleDecodeOps;return{adapter:`browser-particle-rv32-${this.coreCodec.family}-${this.coreCodec.mode}`,coreCodecFamily:this.coreCodec.family,memoryCodecFamily:this.mem.codec.family,actualMode:this.coreCodec.mode,erasureMode:this.mem.erasureMode,bufferOwnership:"host-typed-array",counts:{coreJunctions:t,ramLogicalJunctions:e.logicalRamJunctions,totalLogicalJunctions:BigInt(t)+e.logicalRamJunctions,instructions:this.totalInstructions,cycles:this.totalCycles,coreStructuralEvals:this.totalCoreStructuralEvals,coreRelaxEvals:this.totalCoreRelaxEvals,coreLatchWordCount:this.latchWords32,coreAllocatedParticles:this.latchWords32*this.coreCodec.particlesPerWord32,coreParticleEncodeOps:this.coreParticleEncodeOps,coreParticleDecodeOps:this.coreParticleDecodeOps,coreParticleRoundtripOps:this.coreParticleRoundtripOps,totalParticleOps:n,coreDiscardedBits:this.coreDiscardedBits},memory:e,lastCoreCoords:this.lastCoreCoords?new Float32Array(this.lastCoreCoords):null,time:{loadMs:this.loadMs,resetMs:this.resetMs,execMs:this.execMs}}}cancel(){this.cancelled=!0}dispose(){this.disposed=!0,this.loadedImage=null,this.loadedDtb=null,this.mem.reset()}ensureNotDisposed(){if(this.disposed)throw new Error("BrowserParticleRv32Machine has been disposed")}}function Bi(s,e){let t=null,n;for(;(n=s.exec(e))!==null;)t=n;return t}function Pm(s){const e=Bi(/MemTotal:\s+(\d+)\s+kB/gi,s),t=Bi(/MemAvailable:\s+(\d+)\s+kB/gi,s),n=Bi(/MemFree:\s+(\d+)\s+kB/gi,s);if(e||t||n)return{totalKb:e?Number(e[1]):null,availKb:t?Number(t[1]):n?Number(n[1]):null};const r=Bi(/(?:^|[\r\n])\s*Mem:\s+(\d+)\s+\d+\s+(\d+)(?:\s+\d+\s+\d+\s+(\d+))?/g,s);return r?{totalKb:Number(r[1]),availKb:r[3]!==void 0?Number(r[3]):Number(r[2])}:{totalKb:null,availKb:null}}let Am=0;class Bm{contractVersion=rc;ir;policy;codecFamily;codec;backendReport;telemetry=new dm;capacityController;prewarmScheduler;perWorkerEstimatedBytes;operatingPlan;jobQueue;machine;workerPool=[];spec={isa:"rv32ima",independentEngines:1,intraMachineWorkgroups:1};bootPhase="compile";primaryBusy=!1;fetchMs=0;compileMs=0;allocateMs=0;loadMs=0;resetMs=0;resetToPromptMs=0;syncOverheadMs=0;totalExecMs=0;promptReached=!1;guestMemTotalKb=null;guestMemAvailKb=null;uartTranscript="";hostMutationEpoch=0;cachedStateSha256=null;cachedSha256Epoch=null;cachedSha256Instructions=null;disposed=!1;constructor(e){this.ir=e.ir,this.codec=e.codec,this.codecFamily=e.codecFamily,this.policy=e.policy,this.compileMs=e.compileMs,this.fetchMs=e.fetchMs,this.backendReport=e.backendReport;const t=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,n=typeof navigator<"u"&&navigator.deviceMemory?navigator.deviceMemory:void 0,r=nc(e.codecFamily,e.backendReport.computeBackend,e.policy.defaultGuestRamBytes,.25);this.perWorkerEstimatedBytes=(51+32*1024)*r.totalResidentBytesPerWord32+Math.round(1.5*1024*1024);const a=$i({backend:e.backendReport.computeBackend,isGpuBackend:e.backendReport.isGpuCompute,deviceName:e.backendReport.deviceName,logicalCpuCores:t,deviceMemoryGb:n,callerBudgetBytes:e.policy.callerBudgetBytes>0?e.policy.callerBudgetBytes:null});if(this.capacityController=new xc({envelope:a,operatingPoint:e.policy.operatingPoint,primaryWorkingSetReserveBytes:Math.max(24*1024*1024,Math.round(r.estimatedWorkingSetBufferBytes*1.25)),perWorkerEstimatedBytes:this.perWorkerEstimatedBytes,sharedTablesBytes:r.sharedTableBytes,targetInteractiveChunkMs:Math.min(16,e.policy.stepBudgetMs)}),this.operatingPlan=e.operatingPlan??Ki({workloadKind:e.initialWorkloadKind??"session-default",operatingPoint:e.policy.operatingPoint,availableBackends:[e.backendReport.computeBackend],explicitCodecFamily:e.codecFamily,requestedGuestRamBytes:e.policy.defaultGuestRamBytes,logicalCpuCores:t,deviceName:e.backendReport.deviceName,deviceMemoryGb:n,capacityController:this.capacityController}),this.machine=new To({ir:this.ir,coreCodec:this.codec,memoryCodec:this.codec,erasureMode:this.policy.erasureMode,pageWords:1024}),this.allocate({isa:"rv32ima",independentEngines:1,intraMachineWorkgroups:1},this.policy.defaultGuestRamBytes),this.jobQueue=new pm({maxQueueDepth:this.policy.maxQueueDepth,backpressureMode:this.policy.backpressureMode,interactiveSliceBudgetMs:Math.min(12,this.policy.stepBudgetMs),throughputOptimumEngines:Math.min(this.policy.maxIndependentEngines,this.operatingPlan.engineSizing.throughputOptimumEngines),economicKneeEngines:this.operatingPlan.engineSizing.economicKneeEngines,capacityController:this.capacityController,getWarmPoolSize:()=>this.workerPool.length,ensureWarmPool:i=>{const o=Math.min(i,this.policy.maxIndependentEngines);for(;this.workerPool.length<o&&this.tryAllocateOneWarmWorker(););return this.capacityController.setLiveCounts({readyWorkers:this.workerPool.length}),this.workerPool.length},reclaimIdleWorkers:i=>this.reclaimWorkerCount(i),executeJob:async(i,o)=>{if(i.payload.kind==="independent-batch"&&i.payload.rv32Programs&&i.payload.rv32Programs.length===1){const l=i.payload.rv32Programs[0],u=Math.max(0,o.slotIndex-1);for(;this.workerPool.length<=u;)if(!this.tryAllocateOneWarmWorker("active-worker")){if(this.workerPool.length===0)throw new Error("Browser CPU worker allocation denied by memory budget");break}const d=this.workerPool[Math.min(u,this.workerPool.length-1)],_=d.machine,p=(l.entryPc??Tn)>>>0;_.mem.reset(),_.writeMemory(p,l.programBytes),_.resetCold(p);const f=performance.now(),h=_.advance({maxInstructions:l.maxInstructions,stopOnSyscon:!0}),g=Math.max(.01,performance.now()-f),m=_.observe().memory.measuredResidentHostBytes;this.capacityController.getLedger().commitActual(d.ledgerId,m);const v=_.snapshot().x[10]>>>0,M={id:l.id,engineIndex:Math.min(u,this.workerPool.length-1)+1,x10:v,instructions:h.instructions,cycles:h.cycles,elapsedMs:g,matchedExpectation:l.expectedX10===void 0||v===l.expectedX10>>>0,stateSha256:_.computeStateSha256()};return{result:{kind:"independent-batch",elapsedMs:g,syncMs:0,instructions:h.instructions,cycles:h.cycles,rv32BatchOutputs:[M],stateSha256:this.computeStateSha256()},usefulWorkUnits:h.instructions,cycles:h.cycles,engineIndex:M.engineIndex,residentBytes:m,selectedProfileId:`${this.backendReport.computeBackend}:${this.codecFamily}:coordinate`}}const c=await this.submit(i.payload);return{result:c,usefulWorkUnits:c.instructions,cycles:c.cycles,engineIndex:o.slotIndex,selectedProfileId:`${this.backendReport.computeBackend}:${this.codecFamily}:coordinate`}}}),this.prewarmScheduler=new Vl({controller:this.capacityController,batchSize:2,yieldDelayMs:4,getReadyWorkerCount:()=>this.workerPool.length,isInteractivePrimaryBusy:()=>this.primaryBusy||this.disposed||this.jobQueue.isPrimaryOrInteractiveBusy(),allocateOneWarmWorker:async i=>this.disposed||i.aborted?{ok:!1,reason:"cancelled"}:this.tryAllocateOneWarmWorker("warm-worker")?(this.capacityController.setLiveCounts({readyWorkers:this.workerPool.length}),{ok:!0}):{ok:!1,reason:"budget_exhausted"}}),this.policy.prewarmWorkers>0){for(let i=0;i<this.policy.prewarmWorkers&&this.tryAllocateOneWarmWorker("warm-worker");i++);this.spec={...this.spec,independentEngines:1+this.workerPool.length},this.capacityController.setLiveCounts({readyWorkers:this.workerPool.length})}else this.policy.progressivePrewarm&&this.policy.operatingPoint!=="lowline"&&this.prewarmScheduler.start()}tryAllocateOneWarmWorker(e="warm-worker",t=1024){const n=`cpu-worker-${++Am}`;if(!this.capacityController.getLedger().tryReserve({engineId:n,role:e,bytes:this.perWorkerEstimatedBytes}).granted)return!1;try{const a=new To({ir:this.ir,coreCodec:this.codec,memoryCodec:this.codec,erasureMode:this.policy.erasureMode,pageWords:t});return this.capacityController.getLedger().commitActual(n,a.observe().memory.measuredResidentHostBytes),this.workerPool.push({machine:a,ledgerId:n}),!0}catch{return this.capacityController.getLedger().release(n),this.capacityController.recordAllocationFailure(this.perWorkerEstimatedBytes,1+this.workerPool.length),!1}}reclaimWorkerCount(e){let t=0;for(;this.workerPool.length>0&&t<e;){const n=this.workerPool.pop();this.capacityController.getLedger().release(n.ledgerId),n.machine.dispose(),t+=1}return this.capacityController.setLiveCounts({readyWorkers:this.workerPool.length}),t}getOperatingPlan(e="session-default",t=1){const n=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,r=typeof navigator<"u"&&navigator.deviceMemory?navigator.deviceMemory:void 0;return this.operatingPlan=Ki({workloadKind:e,operatingPoint:this.capacityController.getOperatingPoint(),availableBackends:[this.backendReport.computeBackend],explicitCodecFamily:this.codecFamily,requestedGuestRamBytes:this.machine.mem.ramBytes,queuedIndependentJobs:t,logicalCpuCores:n,deviceName:this.backendReport.deviceName,deviceMemoryGb:r,capacityController:this.capacityController,measuredThroughputByProfileId:this.telemetry.getMeasuredThroughputMap(),measuredScalingSamples:this.telemetry.getMeasuredScalingSamples()}),this.jobQueue.updateOperatingLimits({throughputOptimumEngines:Math.min(this.policy.maxIndependentEngines,this.operatingPlan.engineSizing.throughputOptimumEngines),economicKneeEngines:this.operatingPlan.engineSizing.economicKneeEngines}),this.operatingPlan}enqueueWorkload(e,t){this.ensureLive();const n=e.kind;this.getOperatingPlan(n,1+this.jobQueue.stats().queuedCount);const r=e.kind==="uart-shell-command"||e.kind==="rv32-advance";return this.jobQueue.enqueue({id:t?.id,workloadKind:n,priority:t?.priority??(r?"interactive":"normal"),serialPrimaryState:r,estimatedWorkUnits:e.budget?.maxInstructions??256,payload:e,signal:t?.signal})}getJobQueueStats(){return this.jobQueue.stats()}allocate(e,t){this.ensureLive();const n=performance.now(),r=Math.min(Math.max(4*1024*1024,t),this.policy.maxGuestRamBytes),a=Math.min(Math.max(1,e.independentEngines??1),this.policy.maxIndependentEngines);this.spec={...e,independentEngines:a,intraMachineWorkgroups:Math.max(1,e.intraMachineWorkgroups??1)},(!this.machine||e.pageWords!==void 0&&e.pageWords!==this.machine.mem.pageWords)&&(this.machine=new To({ir:this.ir,coreCodec:this.codec,memoryCodec:this.codec,erasureMode:this.policy.erasureMode,pageWords:e.pageWords??1024})),r>this.machine.mem.ramBytes&&this.machine.mem.growGuestRam(r);const i=Math.max(0,a-1);for(;this.workerPool.length>i;){const o=this.workerPool.pop();this.capacityController.getLedger().release(o.ledgerId),o.machine.dispose()}for(;this.workerPool.length<i&&this.tryAllocateOneWarmWorker("warm-worker",e.pageWords??1024););return this.capacityController.setLiveCounts({requestedEngines:a,readyWorkers:this.workerPool.length}),this.allocateMs=performance.now()-n,this.bootPhase="allocate",this.hostMutationEpoch+=1,{allocatedEngines:1+this.workerPool.length,guestRamBytes:this.machine.mem.ramBytes,addrBits:this.machine.mem.ramAddrBits,allocateMs:this.allocateMs}}loadKernel(e,t,n){this.ensureLive(),n!==void 0&&(this.fetchMs=n);const r=this.machine.loadKernel(e,Wl(t,this.machine.mem.ramBytes));return this.loadMs=r.loadMs,this.bootPhase="load",this.hostMutationEpoch+=1,r}resetCold(e){this.ensureLive();const t=performance.now();this.machine.resetCold(e),this.resetMs=performance.now()-t,this.resetToPromptMs=0,this.syncOverheadMs=0,this.totalExecMs=0,this.promptReached=!1,this.guestMemTotalKb=null,this.guestMemAvailKb=null,this.uartTranscript="",this.bootPhase="reset",this.hostMutationEpoch+=1}advance(e){this.ensureLive(),(this.bootPhase==="reset"||this.bootPhase==="load")&&(this.bootPhase="guest-execution-to-prompt"),this.primaryBusy=!0,this.capacityController.setLiveCounts({primaryActive:!0});let t;try{t=this.machine.advance(e)}finally{this.primaryBusy=!1,this.capacityController.setLiveCounts({primaryActive:!1})}if(this.totalExecMs+=t.elapsedMs,t.instructions>0&&t.elapsedMs>0&&this.capacityController.recordUsefulWorkObservation({engineCount:1,usefulWorkUnits:t.instructions,elapsedMs:t.elapsedMs,allocatedBytes:this.machine.observe().memory.measuredResidentHostBytes,isPrimarySerial:!0,verified:!0}),(t.cycles>0||t.instructions>0||t.uartTxBytes.length>0||t.sysconWritten)&&(this.hostMutationEpoch+=1),t.uartTxBytes.length>0){const n=new TextDecoder().decode(t.uartTxBytes);this.uartTranscript+=n;const r=Pm(this.uartTranscript);r.totalKb!==null&&(this.guestMemTotalKb=r.totalKb),r.availKb!==null&&(this.guestMemAvailKb=r.availKb),!this.promptReached&&/(?:^|[\r\n])(?:~|\/) # /.test(this.uartTranscript)&&(this.promptReached=!0,this.resetToPromptMs=this.totalExecMs,this.bootPhase="interactive")}return t}async submit(e){this.ensureLive();const t=performance.now();if(e.kind==="m1-composed-gray-stride"){const a=e.m1LogicalStride??1000001,i=td(a,20,1),o=e.m1Inputs??Uint32Array.from([0,1,42,1048575]),c=new Uint32Array(o.length);for(let l=0;l<o.length;l++)c[l]=i.composeSingleSweep(o[l])>>>0;return{kind:e.kind,elapsedMs:performance.now()-t,syncMs:0,instructions:o.length,cycles:1,m1Outputs:c}}if(e.kind==="independent-batch"&&e.rv32Programs&&e.rv32Programs.length>0){const a=e.rv32Programs;this.getOperatingPlan("independent-batch",a.length);const i=a.map(_=>({id:_.id,workloadKind:"independent-batch",priority:"normal",serialPrimaryState:!1,estimatedWorkUnits:_.maxInstructions,payload:{kind:"independent-batch",rv32Programs:[_]}})),o=await this.jobQueue.submitBatch(i);this.spec={...this.spec,independentEngines:1+this.workerPool.length};const c=[];let l=0,u=0;for(const _ of o.records){const p=_.result?.rv32BatchOutputs?.[0];p&&(l+=p.instructions,u+=p.cycles,c.push(p))}const d=performance.now()-t;return this.telemetry.recordRealWork({backend:this.backendReport.computeBackend,codecFamily:this.codecFamily,scheduleMode:"coordinate",workloadKind:"independent-batch",engineCount:Math.max(1,o.peakConcurrentEngines),usefulWorkUnits:l,elapsedMs:d}),this.capacityController.recordUsefulWorkObservation({engineCount:Math.max(1,o.peakConcurrentEngines),usefulWorkUnits:l,elapsedMs:Math.max(.05,d),allocatedBytes:this.capacityController.getLedger().snapshot().totalReservedBytes,verified:!0}),{kind:e.kind,elapsedMs:d,syncMs:0,instructions:l,cycles:u,rv32BatchOutputs:c,stateSha256:this.computeStateSha256()}}if(e.kind==="uart-shell-command"){this.readUart();const a=e.command??"",i=a.endsWith(`
`)?a:`${a}
`;this.writeUart(i);const o=e.promptPattern??/(?:^|[\r\n])(?:~|\/) # $|(?:^|[\r\n])\$ $/,c=e.budget?.maxInstructions??5e5,l=e.budget?.maxWallMs??15e3;let u=0,d=0,_="";const p=performance.now();for(;u<c&&performance.now()-p<l;){const f=Math.min(256,c-u),h=this.advance({maxInstructions:f});if(this.readUart(),u+=h.instructions,d+=h.cycles,h.uartTxBytes.length>0&&(_+=new TextDecoder().decode(h.uartTxBytes),o.test(_))){this.bootPhase="interactive";break}if(h.cancelled||h.sysconWritten||h.cycles===0)break}return{kind:e.kind,elapsedMs:performance.now()-t,syncMs:0,instructions:u,cycles:d,uartOutput:_,stateSha256:this.computeStateSha256()}}const n=this.advance(e.budget??{maxInstructions:256}),r=this.readUart();return{kind:e.kind,elapsedMs:n.elapsedMs,syncMs:0,instructions:n.instructions,cycles:n.cycles,uartOutput:r.length>0?new TextDecoder().decode(r):"",stateSha256:this.computeStateSha256()}}readUart(){return this.ensureLive(),this.machine.readUart()}writeUart(e){this.ensureLive();const t=typeof e=="string"?new TextEncoder().encode(e):e;t.length>0&&(this.machine.writeUart(t),this.hostMutationEpoch+=1)}readMemory(e,t){this.ensureLive();const n=new Uint8Array(t),r=(e>>>0)-Tn;for(let a=0;a<t;a++)n[a]=this.machine.mem.loadBytes(r+a,1)&255;return n}writeMemory(e,t){this.ensureLive(),t.length>0&&(this.machine.writeMemory(e,t),this.hostMutationEpoch+=1)}growMemory(e){this.ensureLive();const t=this.machine.mem.growGuestRam(e);return t.newBytes!==t.oldBytes&&(this.hostMutationEpoch+=1),t}snapshot(){return this.ensureLive(),this.machine.snapshot()}computeStateSha256(){if(this.ensureLive(),this.cachedStateSha256!==null&&this.cachedSha256Epoch===this.hostMutationEpoch)return this.cachedStateSha256;const e=this.machine.computeStateSha256();return this.cachedStateSha256=e,this.cachedSha256Epoch=this.hostMutationEpoch,this.cachedSha256Instructions=this.machine.totalInstructions,e}getStateSha256Status(){this.ensureLive();const e=this.cachedStateSha256!==null&&this.cachedSha256Epoch===this.hostMutationEpoch;return{sha256:this.cachedStateSha256,isFresh:e,computedAtInstructions:this.cachedSha256Instructions,currentInstructions:this.machine.totalInstructions,mutationEpoch:this.hostMutationEpoch,computedAtEpoch:this.cachedSha256Epoch}}exportAuthoritativeCoreParticles(){this.ensureLive();const e=this.machine.exportCoreParticlesReadOnly(),t=this.machine.snapshot();return{codecFamily:this.codecFamily,actualMode:this.codec.mode,computeBackend:this.backendReport.computeBackend,isGpuCompute:this.backendReport.isGpuCompute,floatsPerWord:e.floatsPerWord,wordCount:e.wordCount,coreWords32:e.coreWords32,coreCoords:e.coreCoords,coreWordSteps:e.coreWordSteps,instructions:this.machine.totalInstructions,cycles:this.machine.totalCycles,pc:t.pc>>>0,x10:t.x[10]>>>0,stateMutationSeq:e.stateMutationSeq,codec:this.codec}}observe(){this.ensureLive();const e=this.ir.levels.comb_fetch.num_levels+this.ir.levels.comb_pre.num_levels+this.ir.levels.comb_post.num_levels,t=this.totalExecMs,n=this.fetchMs+this.compileMs+this.allocateMs+this.loadMs+this.resetMs,r=this.promptReached?this.resetToPromptMs:null,a=r===null?null:n+r,i=n+t,o=this.machine.observe(),c=o.memory,l=c.allocatedWords*4,u=Math.max(0,c.logicalGuestBytes-l),d=o.counts.coreAllocatedParticles+c.allocatedParticles,_=this.codecFamily==="pass_h"?{minSafetyMargin:11.84,marginPsi:13.02,marginLam:11.84,marginShell:11.95,observedErrors:0}:{minSafetyMargin:16,marginPsi:16,marginLam:16,marginShell:16,observedErrors:0},p=Number(c.totalWordReads+c.totalWordWrites)*4,f=this.totalExecMs>.05?Math.round(p/(this.totalExecMs/1e3)):null;return{contractVersion:rc,adapter:o.adapter,backend:this.backendReport.computeBackend,isGpuCompute:this.backendReport.isGpuCompute,renderBackendHint:this.backendReport.renderBackendHint,deviceName:this.backendReport.deviceName,actualMode:this.backendReport.actualMode,bufferOwnership:this.backendReport.bufferOwnership,bootPhase:this.bootPhase,coldBootDefault:!0,promptReached:this.promptReached,fallbackReason:this.backendReport.fallbackReason,allocation:{isa:this.spec.isa,independentEngines:this.spec.independentEngines??1,intraMachineWorkgroups:this.spec.intraMachineWorkgroups??1},counts:{coreLogicalJunctions:o.counts.coreJunctions,ramLogicalJunctions:o.counts.ramLogicalJunctions,totalLogicalJunctions:o.counts.totalLogicalJunctions,dagCriticalPathLevels:e,instructions:o.counts.instructions,cycles:o.counts.cycles,coreStructuralEvals:o.counts.coreStructuralEvals,coreRelaxEvals:o.counts.coreRelaxEvals,ramJunctionEvals:c.totalJunctionEvals,coreAllocatedParticles:o.counts.coreAllocatedParticles,totalAllocatedParticles:d,particleEncodeOps:o.counts.coreParticleEncodeOps+c.particleEncodeOps,particleDecodeOps:o.counts.coreParticleDecodeOps+c.particleDecodeOps,particleRoundtripOps:o.counts.coreParticleRoundtripOps+c.particleRoundtripOps,totalParticleOps:o.counts.totalParticleOps,coreDiscardedBits:o.counts.coreDiscardedBits},memory:{requestedGuestBytes:c.logicalGuestBytes,committedGuestBytes:l,availableGuestBytes:u,guestMeminfoTotalKb:this.guestMemTotalKb,guestMeminfoAvailableKb:this.guestMemAvailKb,addrBits:c.addrBits,allocatedPages:c.allocatedPages,dirtyPages:c.dirtyPages,allocatedParticles:c.allocatedParticles,particlesPerPage:c.particlesPerPage,packingMode:c.packingMode,bitsPerParticle:c.bitsPerParticle,usableIntegerBitsPerParticle:c.usableIntegerBitsPerParticle,usableGuestPayloadBitsPerParticle:c.usableGuestPayloadBitsPerParticle,usableGuestPayloadBytesPerParticle:c.usableGuestPayloadBytesPerParticle,effectiveParticlesPerWord32:c.effectiveParticlesPerWord32,logicalEncodedBits:Math.round(d*c.bitsPerParticle),logicalRamJunctions:c.logicalRamJunctions,evalsPerWordRead:c.evalsPerWordRead,measuredResidentHostBytes:c.measuredResidentHostBytes,measuredGpuBufferBytes:0,sharedTableBytes:c.sharedTableBytes,erasureMode:c.erasureMode,retainedAncillaBits:c.retainedAncillaBits,discardedBits:c.discardedBits,bandwidthBytesPerSec:f,accounting:c.accounting},timings:{fetchMs:this.fetchMs,compileMs:this.compileMs,allocateMs:this.allocateMs,loadMs:this.loadMs,resetMs:this.resetMs,resetToPrefixMs:t,resetToPromptMs:r,syncOverheadMs:this.syncOverheadMs,clickToPrefixMs:i,clickToPromptMs:a,totalExecMs:this.totalExecMs},errorMargin:_,sampleCoords:o.lastCoreCoords,stateSha256Status:this.getStateSha256Status(),schedule:{scheduleMode:"levelized-nand",combOpsPerCycle:this.ir.manifest.counts.combinational_junctions,combLevelsPerCycle:e,combBarriersPerCycle:e,baselineRawBarriers:503,barrierReductionVs503:1,workgroupSize:1,workgroupSramBytes:0,zeroAtomicSram:!0,isSoftwareFallback:!1,measurementClass:"cpu-reference",warmBufferReuseHits:0,warmBufferAllocations:0},operatingPolicy:{policy:"peak-sustained-useful-throughput",workloadKind:this.operatingPlan.workloadKind,chosenProfileId:`${this.backendReport.computeBackend}:${this.codecFamily}:coordinate`,codecFamily:this.codecFamily,economicKneeEngines:this.operatingPlan.engineSizing.economicKneeEngines,throughputOptimumEngines:this.operatingPlan.engineSizing.throughputOptimumEngines,warmPoolWorkers:this.workerPool.length,idleBackgroundLoops:0,fakeSeedWorkItems:0,densitySelectionReason:this.operatingPlan.reason,queueStats:this.jobQueue.stats(),capacityTelemetry:this.capacityController.snapshot()}}}getCapacityTelemetry(){return this.capacityController.snapshot()}setOperatingPoint(e){return e==="lowline"?(this.prewarmScheduler.cancel(),this.capacityController.setOperatingPoint("lowline"),this.reclaimIdleWorkers(),this.getOperatingPlan("session-default",1),this.capacityController.snapshot()):(this.capacityController.setOperatingPoint("midpoint-elastic"),this.getOperatingPlan("session-default",1),this.policy.progressivePrewarm&&!this.disposed&&this.prewarmScheduler.start(),this.capacityController.snapshot())}setThermalState(e){return this.capacityController.setThermalState(e),(e==="critical"||e==="serious")&&(e==="critical"&&this.prewarmScheduler.cancel(),this.reclaimIdleWorkers({idlePressure:!0})),this.getOperatingPlan("session-default",1),this.capacityController.snapshot()}reclaimIdleWorkers(e){this.capacityController.setLiveCounts({readyWorkers:this.workerPool.length});const t=this.capacityController.computeIdleReclaimCount(this.workerPool.length,e);return{reclaimed:t.reclaimCount>0?this.reclaimWorkerCount(t.reclaimCount):0,remainingWarmWorkers:this.workerPool.length,snapshot:this.capacityController.snapshot()}}cancel(){if(!this.disposed){this.prewarmScheduler.cancel(),this.jobQueue.cancelAll(),this.machine.cancel();for(const e of this.workerPool)e.machine.cancel()}}dispose(){if(!this.disposed){this.disposed=!0,this.prewarmScheduler.cancel(),this.jobQueue.dispose();for(const e of this.workerPool)this.capacityController.getLedger().release(e.ledgerId),e.machine.dispose();this.workerPool.length=0,this.capacityController.setLiveCounts({activeWorkers:0,readyWorkers:0}),this.machine.dispose()}}ensureLive(){if(this.disposed)throw new Error("BrowserAquariusEngineInstance has been disposed")}}wm(am());const Rm={version:rc,async create(s={},e={}){const t=performance.now(),n={erasureMode:e.erasureMode??"discard-labeled",defaultGuestRamBytes:e.defaultGuestRamBytes??16*1024*1024,maxGuestRamBytes:e.maxGuestRamBytes??1024*1024*1024,maxIndependentEngines:e.maxIndependentEngines??65535,stepBudgetMs:e.stepBudgetMs??32,allowFallback:e.allowFallback??!0,allowLabeledRestore:e.allowLabeledRestore??!1,maxQueueDepth:e.maxQueueDepth??1024,backpressureMode:e.backpressureMode??"reject",prewarmWorkers:e.prewarmWorkers??-1,operatingPoint:e.operatingPoint??"midpoint-elastic",progressivePrewarm:e.progressivePrewarm??e.prewarmWorkers===void 0,callerBudgetBytes:e.callerBudgetBytes??0},r=s.preloadedAssets??await ld(s.assetLoader??ud(s.baseUrl),{verifyIrHashes:s.verifyIrHashes??!0}),a=s.backend??"auto";let i=null;if(a==="auto"||a==="webgpu"){for(const g of Za){let m=!1;try{m=await g.isSupported(s)}catch(v){i=v instanceof Error?v.message:String(v),m=!1}if(!m){if(g.probeReason){const v=g.probeReason(s);v&&(i=v)}continue}try{const v=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,M=typeof navigator<"u"&&navigator.deviceMemory?navigator.deviceMemory:8,S=Ki({workloadKind:s.workloadKind??"session-default",availableBackends:["webgpu-wgsl","cpu-fp32-particle"],explicitCodecFamily:s.codecFamily,requestedGuestRamBytes:n.defaultGuestRamBytes,safeResidentBudgetBytes:Math.max(128*1024*1024,Math.floor(M*1024*1024*1024*.75)),logicalCpuCores:v}),w=performance.now()-t;return await g.createInstance({...s,codecFamily:s.codecFamily??S.chosenCodecFamily,scheduleMode:s.scheduleMode??"auto",preloadedAssets:r},n,r.ir,r.geometry,w)}catch(v){if(i=v instanceof Error?v.message:String(v),a==="webgpu"&&!n.allowFallback)throw v}}if(a==="webgpu"&&!n.allowFallback)throw new Error(`Requested GPU compute backend 'webgpu' is unavailable${i?` (${i})`:""} and allowFallback=false`)}const o=await dd({...s,backend:a==="webgpu"?"cpu-particle":a}),c=i&&a==="webgpu"?{...o,fallbackReason:`Requested 'webgpu' driver unavailable (${i}); fell back to ${o.label}`}:o,l=typeof navigator<"u"&&navigator.hardwareConcurrency?navigator.hardwareConcurrency:8,u=typeof navigator<"u"&&navigator.deviceMemory?navigator.deviceMemory:void 0,_=Ki({workloadKind:s.workloadKind??"session-default",operatingPoint:n.operatingPoint,availableBackends:[c.computeBackend],explicitCodecFamily:s.codecFamily,requestedGuestRamBytes:n.defaultGuestRamBytes,safeResidentBudgetBytes:n.callerBudgetBytes>0?n.callerBudgetBytes:void 0,logicalCpuCores:l,deviceName:c.deviceName,deviceMemoryGb:u}).chosenCodecFamily,p=c.actualMode==="packed-coordinate-roundtrip"?"packed-coordinate-roundtrip":"coordinate",f=_==="pass_d"?Yl(r.geometry.passD,{mode:p}):ed(r.geometry.passH,{bp:18,bl:20,ks:65536,useVessel:!0,mode:p}),h=performance.now()-t;return new Bm({ir:r.ir,codec:f,codecFamily:_,initialWorkloadKind:s.workloadKind??"session-default",policy:n,compileMs:h,fetchMs:r.fetchMs??0,backendReport:c})}},Ri="aquarius.shared-geometry-config.v1",_d="stacked-v2-highline-20b";function Ei(s,e){return Number((Math.log2(s[0])+Math.log2(s[1])+Math.log2(s[2])+(e?Math.log2(12):0)).toFixed(6))}const Co=Object.freeze({cosPhiAc:.8660254,epsRadialMag:.015,alphaZCurv:.12,epsAxialShift:.002,stroboscopicLockPhaseRad:Math.PI/6}),Fo=Object.freeze({"stacked-v2-highline-20b":Object.freeze({schema:Ri,profileId:"stacked-v2-highline-20b",numericId:0,label:"Stacked-Capacity ABI v2 Highline (20/18/20+12 vessel + 12ch A17 phase)",provenance:Object.freeze(["runtime/kernels/common/stacked_capacity_abi.h","runtime/fixtures/geometry/tables_manifest.json","receipts/DISC-LAYER-DEPTH-021.json","receipts/STACKED-METAL-FUSED-022.json","receipts/STACKED-CUDA-V2-023.json"]),crtModuli:Object.freeze([1048571,262139,1048573]),crtDeltas:Object.freeze([17,29,43]),useVessel:!0,vesselCount:12,vesselRingRadiusVirtual:8.4,discStateAlphabetBitsPerParticle:Ei([1048571,262139,1048573],!0),independentPhaseChannels:12,domainCarrierPrimes:Object.freeze([3,5,7,11,13]),acousticLens:Co,sapphirePhysicalAnchor:Object.freeze({material:"alpha-Al2O3 (c-plane, trigonal 3bar-m)",fluid:"pentane",cavityRadiusUm:100,sleRingRadiusUm:850,probeWavelengthNm:532,rayTopologicalStatesPerLambda:72,s3DeterministicCases:2048,s3EnsembleCycles300K:409600,physicalCostRegime:"simulated_300K_in_silico",wetBenchFabricated:!1}),digitalCostRegime:"measured-host-silicon",logicalDepthIsNotHardwareSpeedup:!0,unrelatedRatiosMultiplied:!1}),"disc-layer-abi-v1-57b":Object.freeze({schema:Ri,profileId:"disc-layer-abi-v1-57b",numericId:1,label:"Disc-Layer Phase ABI v1 (524287 x 262139 x 1048573 + 100-domain prime carriers)",provenance:Object.freeze(["runtime/fixtures/disc-layer-015/disc_layer_phase_abi.v1.json","runtime/src/discLayerOptics.ts","runtime/src/physicalProjection.ts"]),crtModuli:Object.freeze([524287,262139,1048573]),crtDeltas:Object.freeze([17,29,43]),useVessel:!0,vesselCount:12,vesselRingRadiusVirtual:8.4,discStateAlphabetBitsPerParticle:Ei([524287,262139,1048573],!0),independentPhaseChannels:12,domainCarrierPrimes:Object.freeze([3,5,7,11,13]),acousticLens:Object.freeze({cosPhiAc:Math.fround(Math.cos(.35)),epsRadialMag:.018,alphaZCurv:.12,epsAxialShift:.012,stroboscopicLockPhaseRad:.35}),sapphirePhysicalAnchor:Object.freeze({material:"alpha-Al2O3 (c-plane, trigonal 3bar-m)",fluid:"pentane",cavityRadiusUm:100,sleRingRadiusUm:850,probeWavelengthNm:532,rayTopologicalStatesPerLambda:72,s3DeterministicCases:2048,s3EnsembleCycles300K:409600,physicalCostRegime:"simulated_300K_in_silico",wetBenchFabricated:!1}),digitalCostRegime:"measured-host-silicon",logicalDepthIsNotHardwareSpeedup:!0,unrelatedRatiosMultiplied:!1}),"sim-position-loop-105":Object.freeze({schema:Ri,profileId:"sim-position-loop-105",numericId:2,label:"SIM-POSITION-LOOP-016 Bidirectional Transfer Anchor ({3, 5, 7} CRT = 105 states)",provenance:Object.freeze(["SIM-POSITION-LOOP-016.md","receipts/SIM-POSITION-LOOP-016.json","runtime/src/discLayerOptics.ts"]),crtModuli:Object.freeze([3,5,7]),crtDeltas:Object.freeze([1,2,3]),useVessel:!1,vesselCount:12,vesselRingRadiusVirtual:8.4,discStateAlphabetBitsPerParticle:Ei([3,5,7],!1),independentPhaseChannels:12,domainCarrierPrimes:Object.freeze([3,5,7]),acousticLens:Co,sapphirePhysicalAnchor:Object.freeze({material:"alpha-Al2O3 (c-plane, trigonal 3bar-m)",fluid:"pentane",cavityRadiusUm:100,sleRingRadiusUm:850,probeWavelengthNm:532,rayTopologicalStatesPerLambda:72,s3DeterministicCases:2048,s3EnsembleCycles300K:409600,physicalCostRegime:"simulated_300K_in_silico",wetBenchFabricated:!1}),digitalCostRegime:"measured-host-silicon",logicalDepthIsNotHardwareSpeedup:!0,unrelatedRatiosMultiplied:!1}),"sapphire-s3-a17-72":Object.freeze({schema:Ri,profileId:"sapphire-s3-a17-72",numericId:3,label:"Theorem A17/A18(c) Sapphire S_3 12-Mode Common-Clock & 72-Ray Shadow Core",provenance:Object.freeze(["paper/lean/Aquarius/SapphireFormFactors.lean#A18_cross_medium_transfer","aquarius-prototype-design/UNIFIED-FORM-FACTORS.md","aquarius-prototype-design/data/s19_3_micro_s3_network.json","aquarius-prototype-design/data/sapphire_shadow_unifier.json"]),crtModuli:Object.freeze([1048571,262139,1048573]),crtDeltas:Object.freeze([17,29,43]),useVessel:!0,vesselCount:12,vesselRingRadiusVirtual:8.4,discStateAlphabetBitsPerParticle:Ei([1048571,262139,1048573],!0),independentPhaseChannels:12,domainCarrierPrimes:Object.freeze([3,5,7,11,13]),acousticLens:Co,sapphirePhysicalAnchor:Object.freeze({material:"alpha-Al2O3 (c-plane, trigonal 3bar-m)",fluid:"pentane",cavityRadiusUm:10,sleRingRadiusUm:85,probeWavelengthNm:532,rayTopologicalStatesPerLambda:72,s3DeterministicCases:2048,s3EnsembleCycles300K:409600,physicalCostRegime:"simulated_300K_in_silico",wetBenchFabricated:!1}),digitalCostRegime:"measured-host-silicon",logicalDepthIsNotHardwareSpeedup:!0,unrelatedRatiosMultiplied:!1})});function Em(s){switch(s>>>0){case 0:return"stacked-v2-highline-20b";case 1:return"disc-layer-abi-v1-57b";case 2:return"sim-position-loop-105";case 3:return"sapphire-s3-a17-72";default:throw new RangeError(`Unknown shared geometry profile numericId ${String(s)} (expected 0..3)`)}}function km(s,e){let t;if(s===void 0)t=Fo[_d];else if(typeof s=="number")t=Fo[Em(s)];else if(typeof s=="string"){const n=Fo[s];if(!n)throw new RangeError(`Unknown shared geometry profile "${s}"`);t=n}else t=s;return t}const V=Math.fround,Ls="aquarius.physical-geometry-abi.v2",si=2,Xu=144,ac=8,ic=32,wa=5,Li=20,Tm=6,Cm=24,ni=12,Mt=(1<<20)-1,Io=7,Fm=1000000000000000n,Im=539365680,Um=1369960461,Om=1,Lm=4,Jn=.85,ji=.2,pd=.94,hd=6287551,md=528000.75,Dm=1462918119976564e-24,Nm=.2679491924311227,Wm=3.732050807568877,zm=23283064365386963e-26,Zu=8.4,De=Object.freeze({schema:Ls,abiVersion:si,material:Object.freeze({formula:"alpha-Al2O3",crystalClass:"trigonal-3bar-m-c-plane",nOrdinary:1.768,nExtraordinary:1.76,birefringenceDn:.008,probeWavelengthNm:532,fsIndexShift:-.0015,densityKgM3:3980,vLongitudinalMs:11100,kThermalWmK:38,qMechanical:2e8,finesse:3e4}),prism:Object.freeze({flatToFlatMm:30,circumradiusMm:30/Math.sqrt(3),heightMm:15,bevelChamferMm:.4,mmToScene:.16,braggPitchNm:393.15,braggZOffsetsMm:Object.freeze([-4,-2,2,4])}),stage1:Object.freeze({ringRadiusMm:10.5,vesselCount:12,sectorRingOuterMm:1.6,hPiUm:177.333,h2Pi3Um:118.222,lBeatUm:66.5,topologicalRayStatesPerLambda:72}),stage2:Object.freeze({ringRadiusUm:850,cavityRadiusUm:100,cavityHeightUm:200,compliantSeptumUm:15,nullCylinderRadiusUm:83.4,pPiPa:477,piShadowAcousticEnergyFj:.2127,waterModeMHz:3.743,sapphireModeMHz:27.75,deltaPhiFp50kT:.0693}),wdm:Object.freeze({channels:460,gridGHz:25,snr10Photons:399,snr10EnergyAj:148.9,fullContrastPhotons:100,fullContrastEnergyAj:37.34}),mirroredTeslaBounds:Object.freeze({nominalSplit:.5,minSplit:.45,maxSplit:.55,minDiodicity:1,maxDiodicity:10,minQualityFactor:50,maxNormalizedDissipation:6.5,maxNetSymmetryResidual:1e-6})});function Yi(s){const e=km(s?.geometryProfileId??_d);return{...{schema:Ls,abiVersion:si,geometryProfileId:e.profileId,nElements:65536,oddStride:1000001,fibTicks:256,crtModuli:[e.crtModuli[0],e.crtModuli[1],e.crtModuli[2]],crtDeltas:[e.crtDeltas[0],e.crtDeltas[1],e.crtDeltas[2]],crtSteps:Fm,payloadSeed:Im,useVessel:e.useVessel,retainGeometry:!0,cosPhiAc:e.acousticLens.cosPhiAc,epsRadialMag:e.acousticLens.epsRadialMag,alphaZCurv:e.acousticLens.alphaZCurv,epsAxialShift:e.acousticLens.epsAxialShift,acousticPressurePa:De.stage2.pPiPa,acousticPhaseRad:e.acousticLens.stroboscopicLockPhaseRad,acousticFreqMHz:De.stage2.waterModeMHz,mirroredTeslaSplit:.5,teslaDiodicity:2,teslaInertiaNorm:.1,teslaQualityFactor:1e3,phaseChannels:ni,opticalU0:1,opticalNoiseSigma:.025},...s,schema:Ls,abiVersion:si,phaseChannels:ni}}function Uo(s,e){let t=s>>>0,n=e>>>0;for(;n!==0;){const r=t%n;t=n,n=r}return t>>>0}function Gm(s,e,t){return!Number.isInteger(s)||!Number.isInteger(e)||!Number.isInteger(t)||s<2||e<2||t<2||s>1<<20||e>1<<18||t>1<<20?!1:Uo(s,e)===1&&Uo(s,t)===1&&Uo(e,t)===1}function Oo(s){const e=s>>>0&Mt;if((e&1)===0)throw new Error(`modInvPow2_20 requires odd input, got ${s}`);let t=1;for(let n=0;n<5;n++)t=Math.imul(t,2-Math.imul(e,t)>>>0)>>>0;return t&Mt}function fd(s){if(typeof s=="bigint"){if(s<0n||s>0xffffffffffffffffn)throw new RangeError(`crtSteps bigint out of uint64 range: ${s.toString()}`);return s}if(!Number.isSafeInteger(s)||s<0)throw new RangeError(`crtSteps number must be a non-negative safe integer (pass BigInt for > 2^53-1), got ${s}`);return BigInt(s)}function gd(s){return(s^s>>>1)&Mt}function bd(s){let e=s&Mt;return e^=e>>>1,e^=e>>>2,e^=e>>>4,e^=e>>>8,e^=e>>>16,e&Mt}function qm(s,e){return(s<<e|s>>>32-e)>>>0}function Vm(s,e){return(s>>>e|s<<32-e)>>>0}function vd(s){let e=1,t=0,n=0,r=1,a=0,i=1,o=1,c=1,l=(s>>>0)%384;for(;l>0;){if(l&1){const f=e*a+t*o&255,h=e*i+t*c&255,g=n*a+r*o&255,m=n*i+r*c&255;e=f,t=h,n=g,r=m}const u=a*a+i*o&255,d=a*i+i*c&255,_=o*a+c*o&255,p=o*i+c*c&255;a=u,i=d,o=_,c=p,l>>>=1}return{m00:e,m01:t,m10:n,m11:r}}function fa(s,e=1){const t=s*.5,n=Math.cos(t);return e*e*n*n}function Qi(s){const e=[];(!Number.isInteger(s.nElements)||s.nElements<32||(s.nElements&31)!==0)&&e.push(`nElements (${s.nElements}) must be a positive multiple of 32.`),s.nElements>1048576&&e.push(`nElements (${s.nElements}) exceeds interactive capacity ceiling 1,048,576.`),(!Number.isInteger(s.oddStride)||s.oddStride<=0||(s.oddStride&1)===0)&&e.push(`oddStride (${s.oddStride}) must be a positive odd integer (invertible mod 2^20).`),(!Number.isInteger(s.fibTicks)||s.fibTicks<0)&&e.push(`fibTicks (${s.fibTicks}) must be a non-negative integer.`);const[t,n,r]=s.crtModuli;Gm(t,n,r)||e.push(`crtModuli [${t}, ${n}, ${r}] must be pairwise-coprime integers with 2 <= L <= 2^20, 2 <= Kr <= 2^18, 2 <= Kphi <= 2^20.`);try{fd(s.crtSteps)}catch(D){e.push(D instanceof Error?D.message:"Invalid 64-bit crtSteps.")}(!Number.isFinite(s.cosPhiAc)||Math.abs(s.cosPhiAc)>1+1e-6)&&e.push(`cosPhiAc (${s.cosPhiAc}) must lie in [-1, 1].`),(!Number.isFinite(s.epsRadialMag)||Math.abs(s.epsRadialMag)>.12)&&e.push(`epsRadialMag (${s.epsRadialMag}) exceeds physical acoustic lens bound |eps| <= 0.12.`),(!Number.isFinite(s.alphaZCurv)||s.alphaZCurv<0||s.alphaZCurv>.45)&&e.push(`alphaZCurv (${s.alphaZCurv}) exceeds physical lens curvature bound [0, 0.45].`),(!Number.isFinite(s.epsAxialShift)||Math.abs(s.epsAxialShift)>.04)&&e.push(`epsAxialShift (${s.epsAxialShift}) exceeds axial shift bound |dz| <= 0.04.`),(!Number.isFinite(s.acousticPressurePa)||s.acousticPressurePa<0||s.acousticPressurePa>5e3)&&e.push(`acousticPressurePa (${s.acousticPressurePa} Pa) outside safe SLE cavity envelope [0, 5000] Pa.`);const a=1+s.epsRadialMag*s.cosPhiAc,i=1+s.epsRadialMag*s.cosPhiAc*(1-s.alphaZCurv*Jn*Jn),o=Math.min(a,i),c=Math.max(a,i);(o<.72||c>1.28)&&e.push(`Acoustic radial magnification [${o.toFixed(4)}, ${c.toFixed(4)}] collapses radial ring separability.`);const l=Jn+Math.abs(s.epsAxialShift*s.cosPhiAc);l>=.96&&e.push(`Axial extent ${l.toFixed(4)} violates spherical cavity clearance (< 0.96).`);const u=De.mirroredTeslaBounds;(!Number.isFinite(s.mirroredTeslaSplit)||s.mirroredTeslaSplit<u.minSplit||s.mirroredTeslaSplit>u.maxSplit)&&e.push(`mirroredTeslaSplit (${s.mirroredTeslaSplit}) outside symmetrical exchange window [${u.minSplit}, ${u.maxSplit}].`),(!Number.isFinite(s.teslaDiodicity)||s.teslaDiodicity<u.minDiodicity||s.teslaDiodicity>u.maxDiodicity)&&e.push(`teslaDiodicity (${s.teslaDiodicity}) outside validated branch envelope [${u.minDiodicity}, ${u.maxDiodicity}].`),(!Number.isFinite(s.teslaQualityFactor)||s.teslaQualityFactor<u.minQualityFactor)&&e.push(`teslaQualityFactor (${s.teslaQualityFactor}) below damped A14 modal swap threshold (${u.minQualityFactor}).`);const d=Math.abs(s.mirroredTeslaSplit-.5),_=d===0?864e-14:d*(1-1/Math.max(1,s.teslaDiodicity))*2e-5,p=6.22097555/Math.sqrt(Math.max(1,s.teslaDiodicity))/Math.pow(Math.max(.05,s.teslaInertiaNorm)/.1,.25),f=Math.min(1,1.5*Math.PI/Math.max(1,s.teslaQualityFactor));_>u.maxNetSymmetryResidual&&e.push(`Mirrored Tesla net-volume symmetry residual ${_.toExponential(2)} exceeds bound ${u.maxNetSymmetryResidual.toExponential(2)}.`),p>u.maxNormalizedDissipation&&e.push(`Mirrored Tesla finite dissipation ${p.toFixed(3)} exceeds bound ${u.maxNormalizedDissipation}.`);const h=Number.isFinite(s.opticalU0)&&s.opticalU0>0?s.opticalU0:1,g=fa(0,h),m=fa(Math.PI,h),v=Math.PI*(s.acousticPressurePa/De.stage2.pPiPa),M=fa(v,h),S=.5*h*(1+Math.cos(v)),w=.5*h*Math.sin(v),y=S*S+w*w,B=Math.abs(y-M),x=Math.abs(s.epsRadialMag)*1.6+s.alphaZCurv*.28+Math.abs(s.epsAxialShift)*2.5,P=Math.max(0,s.opticalNoiseSigma)*3.8,k=d*4,T=f*1.5,A=Math.max(0,Math.min(1,.96-x-P-k-T));A<.25&&e.push(`Optical decode margin ratio (${A.toFixed(4)}) fell below fail-closed separability floor 0.25.`);const L=t>=2&&n>=2&&r>=2?Math.log2(t)+Math.log2(n)+Math.log2(r):0,F=s.useVessel?Math.log2(12):0,N=Number((L+F).toFixed(3));return{valid:e.length===0,reasons:e,structuralDiscBits:Number(L.toFixed(3)),vesselBits:Number(F.toFixed(3)),totalStructuralBitsPerParticle:N,phaseChannels:ni,minRadialMagnification:Number(o.toFixed(6)),maxRadialMagnification:Number(c.toFixed(6)),maxNormalizedAxialExtent:Number(l.toFixed(6)),piSeamIntensity:m,brightSeamIntensity:g,driveSeamIntensity:M,opticalContrastResidual:B,minOpticalDecodeMargin:Number(A.toFixed(6)),mirroredTeslaSymmetryResidual:_,mirroredTeslaDissipation:Number(p.toFixed(6)),modalSwapError2Norm:Number(f.toFixed(6))}}function Bc(s,e=Um){const t=Qi(s);if(!t.valid)throw new Error(`Fail-closed physical-geometry ABI v2 rejection: ${t.reasons.join(" ")}`);const n=new ArrayBuffer(Xu),r=new Uint32Array(n),a=new Float32Array(n),i=s.oddStride>>>0&Mt,o=Oo(Io),c=Math.imul(Io,Oo(i))&Mt,l=Math.imul(i,o)&Mt,u=0-i&Mt,d=Math.imul(Io,Oo(u))&Mt,_=Math.imul(u,o)&Mt,[p,f,h]=s.crtModuli,[g,m,v]=s.crtDeltas,M=fd(s.crtSteps),S=Number(M&0xffffffffn)>>>0,w=Number(M>>32n&0xffffffffn)>>>0,y=BigInt(p>>>0),B=BigInt(f>>>0),x=BigInt(h>>>0),P=Number(M%y*(BigInt(g>>>0)%y)%y)>>>0,k=Number(M%B*(BigInt(m>>>0)%B)%B)>>>0,T=Number(M%x*(BigInt(v>>>0)%x)%x)>>>0,A=s.useVessel?Number(M%12n*5n%12n)>>>0:0;let L=0;s.retainGeometry&&(L|=Om),s.useVessel&&(L|=Lm);const F=vd(s.fibTicks);return r[0]=s.nElements>>>0,r[1]=s.nElements>>>5>>>0,r[2]=s.oddStride>>>0,r[3]=s.fibTicks>>>0,r[4]=c>>>0,r[5]=l>>>0,r[6]=d>>>0,r[7]=_>>>0,r[8]=p>>>0,r[9]=f>>>0,r[10]=h>>>0,r[11]=S,r[12]=P,r[13]=k,r[14]=T,r[15]=A,r[16]=s.payloadSeed>>>0,r[17]=1,r[18]=L>>>0,r[19]=1,a[20]=V(s.cosPhiAc),a[21]=V(s.epsRadialMag),a[22]=V(s.alphaZCurv),a[23]=V(s.epsAxialShift),r[24]=F.m00>>>0,r[25]=F.m01>>>0,r[26]=F.m10>>>0,r[27]=F.m11>>>0,r[28]=g>>>0,r[29]=m>>>0,r[30]=v>>>0,r[31]=e>>>0,r[32]=w,r[33]=0,r[34]=0,r[35]=0,{schema:Ls,abiVersion:si,descriptorBytes:Xu,descriptorU32:r,nElements:s.nElements,oddStride:s.oddStride,fibTicks:s.fibTicks,crtModuli:s.crtModuli,crtDeltas:s.crtDeltas,crtSteps:M.toString(),payloadSeed:s.payloadSeed>>>0,useVessel:s.useVessel,retainGeometry:s.retainGeometry,lens:{cosPhiAc:a[20],epsRadialMag:a[21],alphaZCurv:a[22],epsAxialShift:a[23]},effDeltas:{effDz:P,effDrho:k,effDphi:T,effDsec:A},separability:t}}function ia(s){let e=s.s>>>0;return e=(e^e<<13)>>>0,e=(e^e>>>17)>>>0,e=(e^e<<5)>>>0,s.s=e,e}function oc(s,e,t,n){const[r,a,i]=t,o=new Uint32Array(s*ac),c=(e>>>0^2463534242)>>>0,l={s:c===0?1:c};for(let u=0;u<s;u++){o[u]=ia(l);const d=BigInt(ia(l)%(r>>>0)),_=BigInt(ia(l)%(a>>>0)),p=BigInt(ia(l)%(i>>>0)),f=n?BigInt(ia(l)%12):0n,h=d|_<<20n|p<<38n|f<<58n,g=s+u*7;o[g+0]=Number(h&0xffffffffn)>>>0,o[g+1]=Number(h>>32n&0xffffffffn)>>>0;for(let m=2;m<7;m++)o[g+m]=ia(l);o[g+6]=(o[g+6]&65535)>>>0}return o}function Zs(s,e,t){const n=12*t,r=n>>>5,a=n&31;let i=s[e+r]>>>a;return a>20&&(i|=s[e+r+1]<<32-a),i&4095}function yd(s,e,t,n,r){let a=Zs(s,e,0),i=Zs(s,e,1),o=Zs(s,e,2),c=Zs(s,e,3),l=Zs(s,e,4),u=Zs(s,e,5),d=Zs(s,e,6),_=Zs(s,e,7);const p=a,f=i,h=o,g=c,m=l,v=u,M=d,S=_,w=(Zs(s,e,8)^t&4095)&4095,y=(Zs(s,e,9)^n&4095)&4095,B=(Zs(s,e,10)^r&4095)&4095;let x=(a^i)&w;a^=x,i^=x,x=(o^c)&w,o^=x,c^=x,x=(l^u)&w,l^=x,u^=x,x=(d^_)&w,d^=x,_^=x,x=(a^o)&y,a^=x,o^=x,x=(l^d)&y,l^=x,d^=x,x=(a^l)&B,a^=x,l^=x;const P=(Zs(s,e,11)^a)&4095;return x=(a^l)&B,a^=x,l^=x,x=(a^o)&y,a^=x,o^=x,x=(l^d)&y,l^=x,d^=x,x=(a^i)&w,a^=x,i^=x,x=(o^c)&w,o^=x,c^=x,x=(l^u)&w,l^=x,u^=x,x=(d^_)&w,d^=x,_^=x,{target12:P,uncomputeOk:a===p&&i===f&&o===h&&c===g&&l===m&&u===v&&d===M&&_===S}}function cc(s,e){const t=e*wa,n=s[t+0]>>>0,r=s[t+1]>>>0,a=s[t+2]>>>0,i=s[t+3]>>>0,o=s[t+4]>>>0;return{index:e,gray:n&Mt,fib:n>>>20&4095|(a>>>24&15)<<12,reversibleMix:r,z:a&Mt,vessel:a>>>20&15,rho:i&262143,phi:i>>>18|(o&63)<<14,phase12:o>>>6&4095}}function uc(s,e){let t=2166136261,n=2654435769;for(let r=0;r<e;r++){const a=r*wa,i=s[a]>>>0,o=s[a+1]>>>0,c=s[a+2]>>>0,l=s[a+3]>>>0,u=s[a+4]>>>0;t=Math.imul(t^i,16777619)>>>0,n=Math.imul(n^o,2246822507)>>>0,t=Math.imul(t^c,16777619)>>>0,n=Math.imul(n^(l^r),3266489909)>>>0,t=Math.imul(t^u,16777619)>>>0}return`${(t>>>0).toString(16).padStart(8,"0")}${(n>>>0).toString(16).padStart(8,"0")}`}function el(s){let e=2166136261,t=2654435769;for(let n=0;n<s.length;n++){const r=s[n]>>>0;(n&1)===0?e=Math.imul(e^r,16777619)>>>0:t=Math.imul(t^(r^n),2246822507)>>>0}return`${(e>>>0).toString(16).padStart(8,"0")}${(t>>>0).toString(16).padStart(8,"0")}`}function Oe(s,e,t){return V(s*e+t)}function ga(s){const e=Math.floor(s),t=s-e;return t>.5?e+1:t<.5||(e&1)===0?e:e+1}function wd(s){const e=V(1/Math.sqrt(s));return Oe(e,Oe(V(-.5*s),V(e*e),.5),e)}function Hm(s){const e=s+536870912>>>0>>>30,t=s-(e<<30>>>0)|0,n=V(V(t)*V(Dm)),r=V(n*n);let a=Oe(V(-.0001950396313),r,V(.00833203633));a=Oe(a,r,V(-.1666665069)),a=V(Oe(a,r,V(.9999999969))*n);let i=Oe(V(2437988041e-14),r,V(-.001388661913));i=Oe(i,r,V(.04166661575)),i=Oe(i,r,V(-.5)),i=Oe(i,r,1);let o=(e&1)!==0?i:a,c=(e&1)!==0?V(-a):i;return(e&2)!==0&&(o=V(-o),c=V(-c)),[o,c]}function $m(s,e,t){const n=Math.abs(e),r=Math.abs(s),a=V(Math.min(n,r)*t),i=V(a*a);let o=Oe(V(76532584),i,V(-64286768));o=Oe(o,i,V(53474572)),o=Oe(o,i,V(10819406)),o=Oe(o,i,V(31878898)),o=Oe(o,i,V(51177488)),o=Oe(o,i,V(113929776)),o=Oe(o,i,V(683565248));let c=(ga(V(o*a))|0)>>>0;return r>n&&(c=1073741824-c>>>0),e<0&&(c=2147483648-c>>>0),s<0&&(c=0-c>>>0),c}function Km(s,e){const t=Math.abs(s),n=Math.abs(e),r=(n>=V(Nm)*t?1:0)+(n>=t?1:0)+(n>=V(Wm)*t?1:0);return s>=0?e>=0?r:r===0?0:12-r:e>=0?6-r:6+r}function xd(s){const e=V(s*s),t=Oe(s,s,-e),n=V(1-e),r=V(V(V(1-n)-e)-t),a=wd(n),i=V(n*a),o=V(V(.5*a)*V(Oe(-i,i,n)+r));return[i,o]}function jm(s,e){const t=s>>>0,n=e>>>0,r=t<<12>>>0,a=Math.floor(r/n)>>>0,o=r-Math.imul(a,n)>>>0<<10>>>0,c=Math.floor(o/n)>>>0,u=(o-Math.imul(c,n)>>>0<<10>>>0)+(n>>>1)>>>0,d=Math.floor(u/n)>>>0;return(a<<20)+(c<<10)+d>>>0}function Ym(s,e){const t=V(V(V(s>>>0)*V(zm))*V(e)),n=ga(t)>>>0;return n>=e?0:n}const tl=Array.from({length:12},(s,e)=>{const t=e*2*Math.PI/12;return[V(Zu*Math.cos(t)),V(Zu*Math.sin(t))]});function Ji(s,e,t,n,r,a){const[i,o,c]=n,l=V(2*Jn/V(i-1)),u=Oe(V(s.z),l,V(-Jn)),d=V(V(pd-ji)/V(o-1)),_=Oe(V(s.rho),d,V(ji)),[p,f]=xd(u),h=V(p*_),g=V(Oe(p,_,-h)+V(f*_)),m=hd+(ga(V(u*V(md)))|0)>>>0,v=e+Math.imul(t,m)+jm(s.phi,c)>>>0,[M,S]=Hm(v),w=V(r.cosPhiAc),y=V(r.epsRadialMag),B=V(r.alphaZCurv),x=V(r.epsAxialShift),P=Oe(-B,V(u*u),1),k=Oe(V(y*w),P,1),T=V(x*w),A=V(h*k),L=V(Oe(h,k,-A)+V(g*k)),F=Oe(A,M,V(L*M)),N=Oe(A,S,V(L*S)),D=V(u+T);let C=0,O=0;if(a){const R=(s.vessel%12+12)%12;C=tl[R][0],O=tl[R][1]}return{xObs:F,yObs:N,zObs:D,xr:C,yr:O}}function Sd(s,e,t,n,r,a){const[i,o,c]=n,l=V(2*Jn/V(i-1)),u=V(V(i-1)/V(2*Jn)),d=V(r.cosPhiAc),_=V(r.epsRadialMag),p=V(r.alphaZCurv),f=V(r.epsAxialShift),h=V(s.zObs-V(f*d));let g=ga(V(V(h+V(Jn))*u))|0;g<0?g=0:g>=i&&(g=i-1);const m=Oe(V(g),l,V(-Jn)),v=Oe(-p,V(m*m),1),M=Oe(V(_*d),v,1),[S,w]=xd(m),y=V(s.xObs*s.xObs),B=Oe(s.xObs,s.xObs,-y),x=V(s.yObs*s.yObs),P=Oe(s.yObs,s.yObs,-x),k=Math.max(y,x),T=Math.min(y,x),A=V(k+T),L=V(V(T-V(A-k))+V(B+P)),F=Math.max(V(A+L),V(1e-12)),N=wd(F),D=V(F*N),C=Oe(V(.5*N),V(Oe(-D,D,A)+L),D),O=Oe(S,M,V(w*M)),R=V(C/O),j=V(V(o-1)/V(pd-ji));let q=ga(V(V(R-V(ji))*j))|0;q<0?q=0:q>=o&&(q=o-1);const Q=$m(s.xObs,s.yObs,N),$=hd+(ga(V(m*V(md)))|0)>>>0,Z=Ym(Q-(e+Math.imul(t,$)>>>0)>>>0,c),se=a?Km(s.xr,s.yr):0;return{z:g>>>0,rho:q>>>0,phi:Z>>>0,vessel:se>>>0}}function lc(s,e){const t=performance.now(),n=Bc(s),r=n.nElements,[a,i,o]=n.crtModuli,{effDz:c,effDrho:l,effDphi:u,effDsec:d}=n.effDeltas,_=e?.payloadWords??oc(r,n.payloadSeed,n.crtModuli,n.useVessel);if(_.length!==r*ac)throw new Error(`ABI v2 payloadWords length mismatch: expected ${r*ac}, got ${_.length}`);const p=new Uint32Array(r*wa),f=n.retainGeometry?new Float32Array(r*Tm):null,h=vd(n.fibTicks),g=n.payloadSeed>>>0,m=n.oddStride>>>0&Mt,v=n.useVessel,M=(e?.stepU??1)>>>0;let S=0,w=0,y=0;for(let x=0;x<r;x++){const P=(_[x]^g)>>>0,k=P&255,T=P>>>8&255,A=h.m00*k+h.m01*T&255,L=h.m10*k+h.m11*T&255,F=A|L<<8,N=r+x*7,D=_[N]>>>0,C=_[N+1]>>>0,O=((D&1048575)+F)%a,R=(((D>>>20|(C&63)<<12)&262143)+F)%i,j=((C>>>6&1048575)+F)%o,q=v?(C>>>26&15)%12:0,Q=(O+c)%a,$=(R+l)%i,Z=(j+u)%o,se=v?(q+d)%12:0;if(f){const G=Math.imul(x,2654435761)+28633115>>>0,Me=Ji({z:Q,rho:$,phi:Z,vessel:se},G,M+1,n.crtModuli,n.lens,v),We=x*6;if(f[We+0]=Me.xObs,f[We+1]=Me.yObs,f[We+2]=Me.zObs,f[We+3]=0,f[We+4]=Me.xr,f[We+5]=Me.yr,e?.verifyAllCoords!==!1){const ye=Sd(Me,G,M+1,n.crtModuli,n.lens,v);if(ye.z!==Q||ye.rho!==$||ye.phi!==Z||ye.vessel!==se)S++;else{const tt=Ji(ye,G,M+1,n.crtModuli,n.lens,v),$e=Math.max(Math.abs(tt.xObs-Me.xObs),Math.abs(tt.yObs-Me.yObs),Math.abs(tt.zObs-Me.zObs));$e>y&&(y=$e)}}}const ne=(Z^$<<5^Q<<10^F)&Mt,W=gd(bd(ne)+m&Mt),te=(O^R<<8^j<<16^F<<4^Math.imul(x,2654435769))>>>0,_e=(qm((te^W)>>>0,7)^2779077210)>>>0,fe=yd(_,N+2,W,Q,$);fe.uncomputeOk||w++;const ce=x*wa;p[ce+0]=(W&Mt|(F&4095)<<20)>>>0,p[ce+1]=_e>>>0,p[ce+2]=(Q&Mt|(se&15)<<20|(F>>>12&15)<<24)>>>0,p[ce+3]=($&262143|(Z&16383)<<18)>>>0,p[ce+4]=(Z>>>14&63|(fe.target12&4095)<<6)>>>0}const B=uc(p,r);return{descriptor:n,payloadWords:_,outputWords:p,coordsObs6:f,outputDigest64:B,discRoundtripErrors:S,s3UncomputeErrors:w,maxDiscCoordResidual:y,executeMs:Number((performance.now()-t).toFixed(3))}}function Md(s,e){const t=performance.now(),{descriptor:n,payloadWords:r,outputWords:a,coordsObs6:i}=s,o=n.nElements,[c,l,u]=n.crtModuli,{effDz:d,effDrho:_,effDphi:p,effDsec:f}=n.effDeltas,h=n.oddStride>>>0&Mt,g=n.useVessel,m=(e?.stepU??1)>>>0;let v=0,M=0,S=0,w=0,y=0;const B=new Uint32Array(o*4),x=new Uint32Array(o*4);for(let k=0;k<o;k++){const T=cc(a,k),A=o+k*7,L=r[A]>>>0,F=r[A+1]>>>0,N=(T.phi^T.rho<<5^T.z<<10^T.fib)&Mt;gd(bd(T.gray)-h&Mt)!==N&&v++;const C=(T.z+c-d)%c,O=(T.rho+l-_)%l,R=(T.phi+u-p)%u,j=g?(T.vessel+12-f)%12:0,q=((L&1048575)+T.fib)%c,Q=(((L>>>20|(F&63)<<12)&262143)+T.fib)%l,$=((F>>>6&1048575)+T.fib)%u,Z=g?(F>>>26&15)%12:0;(C!==q||O!==Q||R!==$||j!==Z)&&M++;const se=(Vm((T.reversibleMix^2779077210)>>>0,7)^T.gray)>>>0,ne=(C^O<<8^R<<16^T.fib<<4^Math.imul(k,2654435769))>>>0;se!==ne&&S++;const W=yd(r,A+2,T.gray,T.z,T.rho);if((!W.uncomputeOk||W.target12!==T.phase12)&&w++,i){const _e=k*6,fe=Math.imul(k,2654435761)+28633115>>>0,ce=Sd({xObs:i[_e+0],yObs:i[_e+1],zObs:i[_e+2],xr:i[_e+4],yr:i[_e+5]},fe,m+1,n.crtModuli,n.lens,g);(ce.z!==T.z||ce.rho!==T.rho||ce.phi!==T.phi||ce.vessel!==T.vessel)&&y++}const te=k*4;B[te+0]=C,B[te+1]=O,B[te+2]=R,B[te+3]=j,x[te+0]=q,x[te+1]=Q,x[te+2]=$,x[te+3]=Z}return{inverseErrors:v+M+S+w+y,m1InverseErrors:v,crtInverseErrors:M,bennettInverseErrors:S,s3UncomputeErrors:w,discInverseErrors:y,recoveredInputDigest64:el(B),expectedInputDigest64:el(x),inverseMs:Number((performance.now()-t).toFixed(3))}}function Qm(s,e){const t=lc(s,e),n=Md(t,{stepU:e?.stepU}),r=s.retainGeometry?Cm:0,a=ic+Li+r,i=t.descriptor.separability.totalStructuralBitsPerParticle,o=i+ni,c=Number((o/Li).toFixed(4)),l=Number(Math.max(0,t.descriptor.separability.minOpticalDecodeMargin-t.maxDiscCoordResidual*100).toFixed(6)),u={schema:Ls,abiVersion:si,nElements:s.nElements,outputDigest64:t.outputDigest64,structuralDiscVesselBits:i,independentPhaseChannels:ni,inputBytesPerElement:ic,outputBytesPerElement:Li,coordsBytesPerElement:r,totalResidentBytesPerElement:a,packingDensityBitsPerByte:c,numericalDecodeMargin:l,maxDiscCoordResidual:t.maxDiscCoordResidual,discRoundtripErrors:t.discRoundtripErrors,m1InverseErrors:n.m1InverseErrors,crtInverseErrors:n.crtInverseErrors,bennettInverseErrors:n.bennettInverseErrors,s3UncomputeErrors:t.s3UncomputeErrors+n.s3UncomputeErrors,totalInverseErrors:n.inverseErrors+t.discRoundtripErrors+t.s3UncomputeErrors,crtDepthRepresented:t.descriptor.crtSteps,representedDepthIsNotHardwareSpeedup:!0,forwardMs:t.executeMs,inverseMs:n.inverseMs,passed:t.descriptor.separability.valid&&t.discRoundtripErrors===0&&t.s3UncomputeErrors===0&&n.inverseErrors===0};return{forward:t,inverse:n,feedback:u}}const Jm=`// ============================================================================
// Aquarius Wave 022 — Resident WebGPU WGSL Composed-Capacity Kernels (ABI v2)
// (\`stacked_capacity_resident.wgsl\`)
//
// Strictly portable WebGPU 1.0 (zero shader extensions, @workgroup_size(256),
// 1 uniform + <= 7 storage buffers per stage).
//
// Exact ABI v2 match with supervisor-verified \`stacked_capacity_abi.h\` and
// \`stacked_capacity_resident.metal\`:
//   - 144-byte \`StackedDescUniform\` (9 x vec4, exact byte offsets including crt_steps_hi)
//   - 32-byte/element \`user_payload\` (N prefix words + N * 7 state words:
//     64-bit initial (z20, rho18, phi20, sec4) + 5 words = 144 independent phase bits)
//   - 20-byte/element \`StackedElementOutput\` (lossless full 20/18/20+4 + 16b fib
//     + 20b Gray + 32b Bennett mix + 12 independent A17 phase target bits)
//   - Default highline: \`stacked_aquarius_fused_highline_main\` (common-spine
//     composed recurrence + contracted 12-ch A17 root map; materializes & verifies
//     5D EFT disc-layer geometry ONLY when \`ST_FLAG_RETAIN_GEOMETRY\` is set)
//   - Literal reference: \`stacked_stage1_fib200_lut3_main\` -> \`stacked_stage234_aquarius_main\`
//     (16-op LUT-3 Fib200 + full 5D EFT encode/decode + M1 swirl + 7-stage bit-parallel
//     A17/A16 S3 compute-copy-uncompute restoring all 8 program wires)
//   - Matched native GPU counterparts: \`stacked_native_algebraic_main\` and
//     \`stacked_native_bitsliced_main\` on the exact same 20 B/element output contract.
// ============================================================================

const Z_MAX_NORM: f32 = 0.85;
const RHO_MIN_FRAC: f32 = 0.20;
const RHO_MAX_FRAC: f32 = 0.94;
const OM_BASE_U32: u32 = 6287551u;
const OM_SHEAR_F: f32 = 528000.75;
const TAU_OVER_2_32_F: f32 = 1.46291811997656396e-09;
const TAN15_F: f32 = 0.26794919243112270647;
const TAN75_F: f32 = 3.73205080756887729353;
const INV_TWO32_F: f32 = 2.3283064365386963e-10;
const MASK_20: u32 = 0xFFFFFu;
const PHASE_MASK_12: u32 = 0xFFFu;
const SWIRL_STRIDE_PHYS: u32 = 7u;

const ST_FLAG_RETAIN_GEOMETRY: u32 = 1u;
const ST_FLAG_MATERIALIZE_SWIRL: u32 = 2u;
const ST_FLAG_USE_VESSEL: u32 = 4u;
const ST_FLAG_AUDIT_A10_464: u32 = 8u;

// Exact 144-byte ABI v2 uniform layout (9 x vec4, 100% identical byte offsets to C++/Metal/CUDA)
struct StackedDescUniform {
    w0: vec4<u32>,       // [0..15]   n_elements, word_groups_32, odd_stride, fib_ticks
    w1: vec4<u32>,       // [16..31]  enc_mul, dec_mul, inv_enc_mul, inv_dec_mul
    w2: vec4<u32>,       // [32..47]  crt_L, crt_Kr, crt_Kphi, crt_steps (lo32)
    w3: vec4<u32>,       // [48..63]  eff_dz, eff_drho, eff_dphi, eff_dsec
    w4: vec4<u32>,       // [64..79]  payload_seed, step_u, flags, eligibility_ok
    lens: vec4<f32>,     // [80..95]  cos_phi_ac, eps_radial_mag, alpha_z_curv, eps_axial_shift
    fib_mat: vec4<u32>,  // [96..111] fib_m00, fib_m01, fib_m10, fib_m11
    raw_meta: vec4<u32>, // [112..127] raw_dz, raw_drho, raw_dphi, rv32_sentinel
    v2_ext: vec4<u32>,   // [128..143] crt_steps_hi, reserved0, reserved1, reserved2
}

// Exact 20-byte ABI v2 lossless per-element output contract
struct StackedElementOutput {
    gray_and_fib: u32,      // [0..19] g_out, [20..31] fib_ab[0..11]
    reversible_mix: u32,    // [0..31] s_comp
    disc_z_sec_fib: u32,    // [0..19] z20, [20..23] vessel4, [24..27] fib_ab[12..15]
    disc_rho_phi: u32,      // [0..17] rho18, [18..31] phi[0..13]
    disc_phi_hi_phase: u32, // [0..5]  phi[14..19], [6..17] A17 phase target12
}

struct DiscState {
    layer: u32,
    ring: u32,
    phi: u32,
    sec: u32,
}

struct DiscObs5D {
    x_obs: f32,
    y_obs: f32,
    z_obs: f32,
    xr: f32,
    yr: f32,
}

// Exactly 1 uniform + 7 storage buffers (<= 8 WebGPU 1.0 portable limit!)
@group(0) @binding(0) var<uniform> u_desc: StackedDescUniform;
@group(0) @binding(1) var<storage, read> user_payload: array<u32>; // 8 * N u32 words (32 B/element)
@group(0) @binding(2) var<storage, read_write> fib_ab_buf: array<u32>;
@group(0) @binding(3) var<storage, read> pb_and_vring: array<u32>; // [0..23] = 12 x vec2<f32> bitcast u32, [24..] = pb_u[N]
@group(0) @binding(4) var<storage, read> m1_next_q: array<u32>;
@group(0) @binding(5) var<storage, read_write> coords_obs6: array<f32>; // 6 floats/particle when RETAIN_GEOMETRY
@group(0) @binding(6) var<storage, read_write> out_buf: array<StackedElementOutput>;
@group(0) @binding(7) var<storage, read_write> audit: array<atomic<u32>, 8>;

fn st_rotl32(x: u32, r: u32) -> u32 { return (x << r) | (x >> (32u - r)); }
fn st_rotr32(x: u32, r: u32) -> u32 { return (x >> r) | (x << (32u - r)); }

fn reference_phase(q: u32) -> u32 { return q * 2654435761u + 28633115u; }
fn gray_word(t: u32) -> u32 { return (t ^ (t >> 1u)) & MASK_20; }
fn gray_rank(w_in: u32) -> u32 {
    var w: u32 = w_in & MASK_20;
    w = w ^ (w >> 1u);
    w = w ^ (w >> 2u);
    w = w ^ (w >> 4u);
    w = w ^ (w >> 8u);
    w = w ^ (w >> 16u);
    return w & MASK_20;
}

// ============================================================================
// ABI v2 32-bit Input State & 12-Channel A17/A16 Common-Spine S3 Helpers
// ============================================================================
fn st_input_disc(state_base: u32, fab: u32, L: u32, Kr: u32, Kphi: u32, use_vessel: bool) -> DiscState {
    let v0: u32 = user_payload[state_base];
    let v1: u32 = user_payload[state_base + 1u];
    let z_raw: u32   = v0 & 0xFFFFFu;
    let rho_raw: u32 = ((v0 >> 20u) | ((v1 & 0x3Fu) << 12u)) & 0x3FFFFu;
    let phi_raw: u32 = (v1 >> 6u) & 0xFFFFFu;
    let sec_raw: u32 = (v1 >> 26u) & 0xFu;
    return DiscState(
        (z_raw + fab) % L,
        (rho_raw + fab) % Kr,
        (phi_raw + fab) % Kphi,
        select(0u, sec_raw % 12u, use_vessel)
    );
}

fn st_phase_get(phase_base: u32, field: u32) -> u32 {
    let bit: u32 = 12u * field;
    let w: u32 = bit >> 5u;
    let off: u32 = bit & 31u;
    var x: u32 = user_payload[phase_base + w] >> off;
    if (off > 20u) {
        x = x | (user_payload[phase_base + w + 1u] << (32u - off));
    }
    return x & PHASE_MASK_12;
}

// Literal 7-stage bit-parallel 12-channel A17/A16 S3 compute-copy-uncompute
fn st_phase_ccu(phase_base: u32, gray: u32, z: u32, rho: u32) -> u32 {
    var p0: u32 = st_phase_get(phase_base, 0u);
    var p1: u32 = st_phase_get(phase_base, 1u);
    var p2: u32 = st_phase_get(phase_base, 2u);
    var p3: u32 = st_phase_get(phase_base, 3u);
    var p4: u32 = st_phase_get(phase_base, 4u);
    var p5: u32 = st_phase_get(phase_base, 5u);
    var p6: u32 = st_phase_get(phase_base, 6u);
    var p7: u32 = st_phase_get(phase_base, 7u);
    let orig0: u32 = p0; let orig1: u32 = p1; let orig2: u32 = p2; let orig3: u32 = p3;
    let orig4: u32 = p4; let orig5: u32 = p5; let orig6: u32 = p6; let orig7: u32 = p7;

    let b0: u32 = (st_phase_get(phase_base, 8u)  ^ (gray & PHASE_MASK_12)) & PHASE_MASK_12;
    let b1: u32 = (st_phase_get(phase_base, 9u)  ^ (z    & PHASE_MASK_12)) & PHASE_MASK_12;
    let b2: u32 = (st_phase_get(phase_base, 10u) ^ (rho  & PHASE_MASK_12)) & PHASE_MASK_12;

    // Forward L1 (control b0)
    var d: u32 = (p0 ^ p1) & b0; p0 ^= d; p1 ^= d;
    d = (p2 ^ p3) & b0; p2 ^= d; p3 ^= d;
    d = (p4 ^ p5) & b0; p4 ^= d; p5 ^= d;
    d = (p6 ^ p7) & b0; p6 ^= d; p7 ^= d;
    // Forward L2 (control b1)
    d = (p0 ^ p2) & b1; p0 ^= d; p2 ^= d;
    d = (p4 ^ p6) & b1; p4 ^= d; p6 ^= d;
    // Forward L3 (control b2)
    d = (p0 ^ p4) & b2; p0 ^= d; p4 ^= d;

    // Root XOR copy into retained target
    let target: u32 = (st_phase_get(phase_base, 11u) ^ p0) & PHASE_MASK_12;

    // Reverse L3, L2, L1 (exact uncompute restoring all 8 program wires)
    d = (p0 ^ p4) & b2; p0 ^= d; p4 ^= d;
    d = (p0 ^ p2) & b1; p0 ^= d; p2 ^= d;
    d = (p4 ^ p6) & b1; p4 ^= d; p6 ^= d;
    d = (p0 ^ p1) & b0; p0 ^= d; p1 ^= d;
    d = (p2 ^ p3) & b0; p2 ^= d; p3 ^= d;
    d = (p4 ^ p5) & b0; p4 ^= d; p5 ^= d;
    d = (p6 ^ p7) & b0; p6 ^= d; p7 ^= d;

    if (p0 != orig0 || p1 != orig1 || p2 != orig2 || p3 != orig3 ||
        p4 != orig4 || p5 != orig5 || p6 != orig6 || p7 != orig7) {
        atomicAdd(&audit[3], 1u);
    }
    return target;
}

// Contracted A17 root map (all 8 program wires untouched; exact algebraic equivalent of st_phase_ccu)
fn st_phase_native(phase_base: u32, gray: u32, z: u32, rho: u32) -> u32 {
    let b0: u32 = (st_phase_get(phase_base, 8u)  ^ (gray & PHASE_MASK_12)) & PHASE_MASK_12;
    let b1: u32 = (st_phase_get(phase_base, 9u)  ^ (z    & PHASE_MASK_12)) & PHASE_MASK_12;
    let b2: u32 = (st_phase_get(phase_base, 10u) ^ (rho  & PHASE_MASK_12)) & PHASE_MASK_12;
    let a: u32 = (st_phase_get(phase_base, 0u) & ~b0) | (st_phase_get(phase_base, 1u) & b0);
    let b: u32 = (st_phase_get(phase_base, 2u) & ~b0) | (st_phase_get(phase_base, 3u) & b0);
    let c: u32 = (st_phase_get(phase_base, 4u) & ~b0) | (st_phase_get(phase_base, 5u) & b0);
    let d: u32 = (st_phase_get(phase_base, 6u) & ~b0) | (st_phase_get(phase_base, 7u) & b0);
    let e: u32 = (a & ~b1) | (b & b1);
    let f: u32 = (c & ~b1) | (d & b1);
    return (st_phase_get(phase_base, 11u) ^ ((e & ~b2) | (f & b2))) & PHASE_MASK_12;
}

fn pack_output_v2(
    g_out: u32, fab: u32, s_comp: u32, z1: u32, sec1: u32, rho1: u32, phi1: u32, phase12: u32
) -> StackedElementOutput {
    return StackedElementOutput(
        (g_out & MASK_20) | ((fab & 0xFFFu) << 20u),
        s_comp,
        (z1 & MASK_20) | ((sec1 & 0xFu) << 20u) | (((fab >> 12u) & 0xFu) << 24u),
        (rho1 & 0x3FFFFu) | ((phi1 & 0x3FFFu) << 18u),
        ((phi1 >> 14u) & 0x3Fu) | ((phase12 & PHASE_MASK_12) << 6u)
    );
}

// ============================================================================
// Verbatim EFT 5D Disc-Layer & M1 Swirl Geometry Math
// ============================================================================
fn rsqrt_nr(x: f32) -> f32 {
    let y: f32 = inverseSqrt(x);
    return fma(y, fma(-0.5 * x, y * y, 0.5), y);
}

fn sincos_u32_exact(t_u: u32) -> vec2<f32> {
    let q: u32 = (t_u + 0x20000000u) >> 30u;
    let oct_i: i32 = bitcast<i32>(t_u - (q << 30u));
    let r: f32 = f32(oct_i) * TAU_OVER_2_32_F;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var sn: f32 = select(s0, c0, (q & 1u) != 0u);
    var cs: f32 = select(c0, -s0, (q & 1u) != 0u);
    if ((q & 2u) != 0u) {
        sn = -sn;
        cs = -cs;
    }
    return vec2<f32>(sn, cs);
}

fn atan2_u32_from_invnorm(y: f32, x: f32, inv_norm: f32) -> u32 {
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let mn: f32 = min(ax, ay) * inv_norm;
    let s: f32 = mn * mn;
    var r: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    r = fma(r, s, 5.347457200e+07);
    r = fma(r, s, 1.081940600e+07);
    r = fma(r, s, 3.187889800e+07);
    r = fma(r, s, 5.117748800e+07);
    r = fma(r, s, 1.139297760e+08);
    r = fma(r, s, 6.835652480e+08);
    var r_u: u32 = bitcast<u32>(i32(round(r * mn)));
    if (ay > ax) { r_u = 0x40000000u - r_u; }
    if (x < 0.0) { r_u = 0x80000000u - r_u; }
    if (y < 0.0) { r_u = 0u - r_u; }
    return r_u;
}

fn decode_vessel_sec(xr: f32, yr: f32) -> u32 {
    let ax: f32 = abs(xr);
    let ay: f32 = abs(yr);
    let q: i32 = select(0, 1, ay >= TAN15_F * ax) + select(0, 1, ay >= ax) + select(0, 1, ay >= TAN75_F * ax);
    if (xr >= 0.0) {
        if (yr >= 0.0) { return u32(q); }
        return u32(select(12 - q, 0, q == 0));
    }
    return u32(select(6 + q, 6 - q, yr >= 0.0));
}

fn eft_sphere_rmax(z: f32) -> vec2<f32> {
    let z2_hi: f32 = z * z;
    let z2_lo: f32 = fma(z, z, -z2_hi);
    let s_hi: f32 = 1.0 - z2_hi;
    let s_lo: f32 = ((1.0 - s_hi) - z2_hi) - z2_lo;
    let rinv: f32 = rsqrt_nr(s_hi);
    let hi: f32 = s_hi * rinv;
    let lo: f32 = 0.5 * rinv * (fma(-hi, hi, s_hi) + s_lo);
    return vec2<f32>(hi, lo);
}

fn phi_to_u32_offset(phi: u32, kphi: u32) -> u32 {
    let q_hi: u32 = (phi << 12u) / kphi;
    let r_hi: u32 = (phi << 12u) - q_hi * kphi;
    let num_mid: u32 = r_hi << 10u;
    let q_mid: u32 = num_mid / kphi;
    let r_mid: u32 = num_mid - q_mid * kphi;
    let num_lo: u32 = (r_mid << 10u) + (kphi >> 1u);
    let q_lo: u32 = num_lo / kphi;
    return (q_hi << 20u) + (q_mid << 10u) + q_lo;
}

fn u32_diff_to_phi(diff_u: u32, kphi: u32) -> u32 {
    let f_val: f32 = f32(diff_u) * INV_TWO32_F * f32(kphi);
    let idx: u32 = u32(i32(round(f_val)));
    return select(idx, 0u, idx >= kphi);
}

fn encode_disc_layer(st: DiscState, pb_u: u32, step_u: u32) -> DiscObs5D {
    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let dz_step: f32 = (2.0 * Z_MAX_NORM) / f32(L - 1u);
    let z_layer: f32 = fma(f32(st.layer), dz_step, -Z_MAX_NORM);
    let drho_step: f32 = (RHO_MAX_FRAC - RHO_MIN_FRAC) / f32(Kr - 1u);
    let rho_frac: f32 = fma(f32(st.ring), drho_step, RHO_MIN_FRAC);
    let rm: vec2<f32> = eft_sphere_rmax(z_layer);
    let rho_hi: f32 = rm.x * rho_frac;
    let rho_lo: f32 = fma(rm.x, rho_frac, -rho_hi) + (rm.y * rho_frac);

    let om_u: u32 = OM_BASE_U32 + bitcast<u32>(i32(round(z_layer * OM_SHEAR_F)));
    let phi_u: u32 = pb_u + step_u * om_u + phi_to_u32_offset(st.phi, Kphi);
    let sc: vec2<f32> = sincos_u32_exact(phi_u);

    let curv: f32 = fma(-u_desc.lens.z, z_layer * z_layer, 1.0);
    let mag: f32 = fma(u_desc.lens.y * u_desc.lens.x, curv, 1.0);
    let dz_lens: f32 = u_desc.lens.w * u_desc.lens.x;

    let m_hi: f32 = rho_hi * mag;
    let m_lo: f32 = fma(rho_hi, mag, -m_hi) + (rho_lo * mag);
    let x_obs: f32 = fma(m_hi, sc.x, m_lo * sc.x);
    let y_obs: f32 = fma(m_hi, sc.y, m_lo * sc.y);
    let z_obs: f32 = z_layer + dz_lens;

    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;
    var xr: f32 = 0.0;
    var yr: f32 = 0.0;
    if (use_vessel) {
        let vs: u32 = st.sec % 12u;
        xr = bitcast<f32>(pb_and_vring[vs * 2u]);
        yr = bitcast<f32>(pb_and_vring[vs * 2u + 1u]);
    }
    return DiscObs5D(x_obs, y_obs, z_obs, xr, yr);
}

fn decode_disc_layer(obs: DiscObs5D, pb_u: u32, step_u: u32) -> DiscState {
    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let dz_step: f32 = (2.0 * Z_MAX_NORM) / f32(L - 1u);
    let inv_dz_step: f32 = f32(L - 1u) / (2.0 * Z_MAX_NORM);
    let z_meas: f32 = obs.z_obs - u_desc.lens.w * u_desc.lens.x;
    var li: i32 = i32(round((z_meas + Z_MAX_NORM) * inv_dz_step));
    li = clamp(li, 0, i32(L) - 1);
    let layer_rec: u32 = u32(li);

    let z_rec: f32 = fma(f32(layer_rec), dz_step, -Z_MAX_NORM);
    let curv: f32 = fma(-u_desc.lens.z, z_rec * z_rec, 1.0);
    let mag: f32 = fma(u_desc.lens.y * u_desc.lens.x, curv, 1.0);
    let rm: vec2<f32> = eft_sphere_rmax(z_rec);

    let px_hi: f32 = obs.x_obs * obs.x_obs;
    let px_lo: f32 = fma(obs.x_obs, obs.x_obs, -px_hi);
    let py_hi: f32 = obs.y_obs * obs.y_obs;
    let py_lo: f32 = fma(obs.y_obs, obs.y_obs, -py_hi);
    let mx_p: f32 = max(px_hi, py_hi);
    let mn_p: f32 = min(px_hi, py_hi);
    let s_r2: f32 = mx_p + mn_p;
    let r2_lo: f32 = (mn_p - (s_r2 - mx_p)) + (px_lo + py_lo);
    let r2_tot: f32 = max(s_r2 + r2_lo, 1e-12);
    let inv_r: f32 = rsqrt_nr(r2_tot);
    let r0: f32 = r2_tot * inv_r;
    let r_obs: f32 = fma(0.5 * inv_r, fma(-r0, r0, s_r2) + r2_lo, r0);

    let denom: f32 = fma(rm.x, mag, rm.y * mag);
    let rho_meas: f32 = r_obs / denom;
    let inv_drho: f32 = f32(Kr - 1u) / (RHO_MAX_FRAC - RHO_MIN_FRAC);
    var ri: i32 = i32(round((rho_meas - RHO_MIN_FRAC) * inv_drho));
    ri = clamp(ri, 0, i32(Kr) - 1);
    let ring_rec: u32 = u32(ri);

    let phi_m_u: u32 = atan2_u32_from_invnorm(obs.x_obs, obs.y_obs, inv_r);
    let om_u: u32 = OM_BASE_U32 + bitcast<u32>(i32(round(z_rec * OM_SHEAR_F)));
    let phi_rec: u32 = u32_diff_to_phi(phi_m_u - (pb_u + step_u * om_u), Kphi);

    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;
    let sec_rec: u32 = select(0u, decode_vessel_sec(obs.xr, obs.yr), use_vessel);
    return DiscState(layer_rec, ring_rec, phi_rec, sec_rec);
}

fn m1_swirl_advance_fused(q: u32) -> u32 {
    let phase: u32 = reference_phase(q) + (q << 12u);
    let quad: u32 = (phase + 0x20000000u) >> 30u;
    let residual: i32 = bitcast<i32>(phase - (quad << 30u));
    let r: f32 = f32(residual) * 1.4629180792671596e-9;
    let r2: f32 = r * r;
    var s0: f32 = fma(-1.950396313e-04, r2, 8.332036330e-03);
    s0 = fma(s0, r2, -1.666665069e-01);
    s0 = fma(s0, r2, 9.999999969e-01) * r;
    var c0: f32 = fma(2.437988041e-05, r2, -1.388661913e-03);
    c0 = fma(c0, r2, 4.166661575e-02);
    c0 = fma(c0, r2, -5.000000000e-01);
    c0 = fma(c0, r2, 1.000000000e+00);
    var sn: f32 = select(s0, c0, (quad & 1u) != 0u);
    var cs: f32 = select(c0, -s0, (quad & 1u) != 0u);
    if ((quad & 2u) != 0u) { sn = -sn; cs = -cs; }
    let radius: f32 = sqrt(0.11 + 0.77 * f32((q * 2891336453u) >> 9u) / 8388608.0);
    let p: vec2<f32> = radius * vec2<f32>(sn, cs);

    let x: f32 = p.y;
    let y: f32 = p.x;
    let ax: f32 = abs(x);
    let ay: f32 = abs(y);
    let invnorm: f32 = inverseSqrt(fma(x, x, y * y));
    let mn: f32 = min(ax, ay) * invnorm;
    let s: f32 = mn * mn;
    var t: f32 = fma(7.653258400e+07, s, -6.428676800e+07);
    t = fma(t, s, 5.347457200e+07);
    t = fma(t, s, 1.081940600e+07);
    t = fma(t, s, 3.187889800e+07);
    t = fma(t, s, 5.117748800e+07);
    t = fma(t, s, 1.139297760e+08);
    t = fma(t, s, 6.835652480e+08);
    var measured: u32 = bitcast<u32>(i32(round(t * mn)));
    if (ay > ax) { measured = 0x40000000u - measured; }
    if (x < 0.0) { measured = 0x80000000u - measured; }
    if (y < 0.0) { measured = 0u - measured; }
    let recovered: u32 = ((measured - reference_phase(q) + 2048u) >> 12u) & MASK_20;
    return (recovered + SWIRL_STRIDE_PHYS) & MASK_20;
}

// ============================================================================
// DEFAULT HIGHLINE: Fused Common-Spine Projection (\`fused-common-spine\`)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 3 (pb_and_vring),
// 5 (coords_obs6), 6 (out_buf), 7 (audit).
// Geometry is materialized & verified ONLY when \`ST_FLAG_RETAIN_GEOMETRY\` is set.
// ============================================================================
@compute @workgroup_size(256)
fn stacked_aquarius_fused_highline_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let p: u32 = user_payload[idx] ^ u_desc.w4.x;
    let a: u32 = p & 0xFFu;
    let b: u32 = (p >> 8u) & 0xFFu;
    let fab: u32 = ((u_desc.fib_mat.x * a + u_desc.fib_mat.y * b) & 0xFFu) |
                   (((u_desc.fib_mat.z * a + u_desc.fib_mat.w * b) & 0xFFu) << 8u);

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let flags: u32 = u_desc.w4.z;
    let use_vessel: bool = (flags & ST_FLAG_USE_VESSEL) != 0u;
    let retain_geom: bool = (flags & ST_FLAG_RETAIN_GEOMETRY) != 0u;

    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fab, L, Kr, Kphi, use_vessel);
    let st1: DiscState = DiscState(
        (st0.layer + u_desc.w3.x) % L,
        (st0.ring  + u_desc.w3.y) % Kr,
        (st0.phi   + u_desc.w3.z) % Kphi,
        select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel)
    );

    if (retain_geom) {
        let pb_u: u32 = pb_and_vring[24u + idx];
        let obs: DiscObs5D = encode_disc_layer(st1, pb_u, u_desc.w4.y + 1u);
        let cbase: u32 = idx * 6u;
        coords_obs6[cbase + 0u] = obs.x_obs;
        coords_obs6[cbase + 1u] = obs.y_obs;
        coords_obs6[cbase + 2u] = obs.z_obs;
        coords_obs6[cbase + 3u] = 0.0;
        coords_obs6[cbase + 4u] = obs.xr;
        coords_obs6[cbase + 5u] = obs.yr;
        let rec: DiscState = decode_disc_layer(obs, pb_u, u_desc.w4.y + 1u);
        if (rec.layer != st1.layer || rec.ring != st1.ring || rec.phi != st1.phi || rec.sec != st1.sec) {
            atomicAdd(&audit[0], 1u);
        }
    }

    let stride_mod: u32 = u_desc.w0.z & MASK_20;
    let g_in: u32 = (st1.phi ^ (st1.ring << 5u) ^ (st1.layer << 10u) ^ fab) & MASK_20;
    let g_out: u32 = gray_word((gray_rank(g_in) + stride_mod) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_native(state_base + 2u, g_out, st1.layer, st1.ring);

    out_buf[idx] = pack_output_v2(g_out, fab, s_comp, st1.layer, st1.sec, st1.ring, st1.phi, phase12);

    if (gray_word((gray_rank(g_out) - stride_mod) & MASK_20) != g_in) {
        atomicAdd(&audit[1], 1u);
    }
    if ((st1.layer + L - u_desc.w3.x) % L != st0.layer ||
        (st1.ring  + Kr - u_desc.w3.y) % Kr != st0.ring ||
        (st1.phi   + Kphi - u_desc.w3.z) % Kphi != st0.phi ||
        (use_vessel && ((st1.sec + 12u - u_desc.w3.w) % 12u != st0.sec))) {
        atomicAdd(&audit[2], 1u);
    }
    if ((st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out) != s_init) {
        atomicAdd(&audit[3], 1u);
    }
}

// ============================================================================
// LITERAL STAGE 1: Recovered 16-op LUT-3 Bit-Sliced Fib200 Producer (32 lanes/thread)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 2 (fib_ab_buf).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_stage1_fib200_lut3_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let w: u32 = gid.x;
    if (w >= u_desc.w0.y || u_desc.w4.w == 0u) { return; }
    let seed: u32 = u_desc.w4.x;
    let base: u32 = w * 32u;

    var a0: u32 = 0u; var a1: u32 = 0u; var a2: u32 = 0u; var a3: u32 = 0u;
    var a4: u32 = 0u; var a5: u32 = 0u; var a6: u32 = 0u; var a7: u32 = 0u;
    var b0: u32 = 0u; var b1: u32 = 0u; var b2: u32 = 0u; var b3: u32 = 0u;
    var b4: u32 = 0u; var b5: u32 = 0u; var b6: u32 = 0u; var b7: u32 = 0u;

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let p: u32 = user_payload[base + lane] ^ seed;
        let av: u32 = p & 0xFFu;
        let bv: u32 = (p >> 8u) & 0xFFu;
        let bit: u32 = 1u << lane;
        if ((av & 0x01u) != 0u) { a0 |= bit; }
        if ((av & 0x02u) != 0u) { a1 |= bit; }
        if ((av & 0x04u) != 0u) { a2 |= bit; }
        if ((av & 0x08u) != 0u) { a3 |= bit; }
        if ((av & 0x10u) != 0u) { a4 |= bit; }
        if ((av & 0x20u) != 0u) { a5 |= bit; }
        if ((av & 0x40u) != 0u) { a6 |= bit; }
        if ((av & 0x80u) != 0u) { a7 |= bit; }
        if ((bv & 0x01u) != 0u) { b0 |= bit; }
        if ((bv & 0x02u) != 0u) { b1 |= bit; }
        if ((bv & 0x04u) != 0u) { b2 |= bit; }
        if ((bv & 0x08u) != 0u) { b3 |= bit; }
        if ((bv & 0x10u) != 0u) { b4 |= bit; }
        if ((bv & 0x20u) != 0u) { b5 |= bit; }
        if ((bv & 0x40u) != 0u) { b6 |= bit; }
        if ((bv & 0x80u) != 0u) { b7 |= bit; }
    }

    let ticks: u32 = u_desc.w0.w;
    for (var t: u32 = 0u; t < ticks; t = t + 1u) {
        let sum0: u32 = a0 ^ b0;
        let c0: u32   = a1 ^ b1;
        let sum1: u32 = (a0 & b0) ^ c0;
        let c1: u32   = a0 & b0;
        let c2: u32   = (a1 & b1) | (c1 & (a1 | b1));
        let sum2: u32 = a2 ^ b2 ^ c2;
        let c3: u32   = (a2 & b2) | (c2 & (a2 | b2));
        let sum3: u32 = a3 ^ b3 ^ c3;
        let c4: u32   = (a3 & b3) | (c3 & (a3 | b3));
        let sum4: u32 = a4 ^ b4 ^ c4;
        let c5: u32   = (a4 & b4) | (c4 & (a4 | b4));
        let sum5: u32 = a5 ^ b5 ^ c5;
        let c6: u32   = (a5 & b5) | (c5 & (a5 | b5));
        let sum6: u32 = a6 ^ b6 ^ c6;
        let c7: u32   = (a6 & b6) | (c6 & (a6 | b6));
        let sum7: u32 = a7 ^ b7 ^ c7;
        a0 = b0; b0 = sum0;
        a1 = b1; b1 = sum1;
        a2 = b2; b2 = sum2;
        a3 = b3; b3 = sum3;
        a4 = b4; b4 = sum4;
        a5 = b5; b5 = sum5;
        a6 = b6; b6 = sum6;
        a7 = b7; b7 = sum7;
    }

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let av: u32 = ((a0 >> lane) & 1u)        | (((a1 >> lane) & 1u) << 1u) |
                      (((a2 >> lane) & 1u) << 2u) | (((a3 >> lane) & 1u) << 3u) |
                      (((a4 >> lane) & 1u) << 4u) | (((a5 >> lane) & 1u) << 5u) |
                      (((a6 >> lane) & 1u) << 6u) | (((a7 >> lane) & 1u) << 7u);
        let bv: u32 = ((b0 >> lane) & 1u)        | (((b1 >> lane) & 1u) << 1u) |
                      (((b2 >> lane) & 1u) << 2u) | (((b3 >> lane) & 1u) << 3u) |
                      (((b4 >> lane) & 1u) << 4u) | (((b5 >> lane) & 1u) << 5u) |
                      (((b6 >> lane) & 1u) << 6u) | (((b7 >> lane) & 1u) << 7u);
        fib_ab_buf[base + lane] = av | (bv << 8u);
    }
}

// ============================================================================
// LITERAL STAGES 2 + 3 + 4 RESIDENT WEBGPU PIPELINE
// Bindings statically used: 0..7 (all 8 bindings: 1 uniform + 7 storage).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_stage234_aquarius_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let fib_ab: u32 = fib_ab_buf[idx];
    let flags: u32 = u_desc.w4.z;
    let use_vessel: bool = (flags & ST_FLAG_USE_VESSEL) != 0u;
    let retain_geom: bool = (flags & ST_FLAG_RETAIN_GEOMETRY) != 0u;
    let mat_swirl: bool = (flags & ST_FLAG_MATERIALIZE_SWIRL) != 0u;

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);

    let pb_u: u32 = pb_and_vring[24u + idx];
    let obs0: DiscObs5D = encode_disc_layer(st0, pb_u, u_desc.w4.y);
    let dec0: DiscState = decode_disc_layer(obs0, pb_u, u_desc.w4.y);

    var disc_err: u32 = 0u;
    if (dec0.layer != st0.layer || dec0.ring != st0.ring || dec0.phi != st0.phi || dec0.sec != st0.sec) {
        disc_err = disc_err + 1u;
    }

    let st1: DiscState = DiscState(
        (dec0.layer + u_desc.w3.x) % L,
        (dec0.ring  + u_desc.w3.y) % Kr,
        (dec0.phi   + u_desc.w3.z) % Kphi,
        select(0u, (dec0.sec + u_desc.w3.w) % 12u, use_vessel)
    );
    let obs1: DiscObs5D = encode_disc_layer(st1, pb_u, u_desc.w4.y + 1u);
    if (retain_geom) {
        let cbase: u32 = idx * 6u;
        coords_obs6[cbase + 0u] = obs1.x_obs;
        coords_obs6[cbase + 1u] = obs1.y_obs;
        coords_obs6[cbase + 2u] = obs1.z_obs;
        coords_obs6[cbase + 3u] = 0.0;
        coords_obs6[cbase + 4u] = obs1.xr;
        coords_obs6[cbase + 5u] = obs1.yr;
    }
    let dec1: DiscState = decode_disc_layer(obs1, pb_u, u_desc.w4.y + 1u);
    if (dec1.layer != st1.layer || dec1.ring != st1.ring || dec1.phi != st1.phi || dec1.sec != st1.sec) {
        disc_err = disc_err + 1u;
    }
    if (disc_err != 0u) {
        atomicAdd(&audit[0], disc_err);
    }

    let g_in: u32 = (dec1.phi ^ (dec1.ring << 5u) ^ (dec1.layer << 10u) ^ fib_ab) & MASK_20;
    let q: u32 = (gray_rank(g_in) * u_desc.w1.x) & MASK_20;
    var q_next: u32 = 0u;
    if (mat_swirl) { q_next = m1_next_q[q]; } else { q_next = m1_swirl_advance_fused(q); }
    let g_out: u32 = gray_word((u_desc.w1.y * q_next) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_ccu(state_base + 2u, g_out, dec1.layer, dec1.ring);

    out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, dec1.layer, dec1.sec, dec1.ring, dec1.phi, phase12);

    let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
    if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }

    let q_inv: u32 = (gray_rank(g_out) * u_desc.w1.z) & MASK_20;
    var q_inv_next: u32 = 0u;
    if (mat_swirl) { q_inv_next = m1_next_q[q_inv]; } else { q_inv_next = m1_swirl_advance_fused(q_inv); }
    let g_back: u32 = gray_word((u_desc.w1.w * q_inv_next) & MASK_20);
    if (g_back != g_in) { atomicAdd(&audit[1], 1u); }

    let z_back: u32   = (dec1.layer + (L - u_desc.w3.x)) % L;
    let rho_back: u32 = (dec1.ring  + (Kr - u_desc.w3.y)) % Kr;
    let phi_back: u32 = (dec1.phi   + (Kphi - u_desc.w3.z)) % Kphi;
    let sec_back: u32 = select(0u, (dec1.sec + (12u - u_desc.w3.w)) % 12u, use_vessel);
    if (z_back != st0.layer || rho_back != st0.ring || phi_back != st0.phi || sec_back != st0.sec) {
        atomicAdd(&audit[2], 1u);
    }
}

// ============================================================================
// STRONGEST NATIVE WEBGPU COUNTERPART A: Algebraic Composed Native (ABI v2)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 6 (out_buf), 7 (audit).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_native_algebraic_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let idx: u32 = gid.x;
    let N: u32 = u_desc.w0.x;
    if (idx >= N || u_desc.w4.w == 0u) { return; }

    let p: u32 = user_payload[idx] ^ u_desc.w4.x;
    let a_init: u32 = p & 0xFFu;
    let b_init: u32 = (p >> 8u) & 0xFFu;
    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;

    let a_fin: u32 = (u_desc.fib_mat.x * a_init + u_desc.fib_mat.y * b_init) & 0xFFu;
    let b_fin: u32 = (u_desc.fib_mat.z * a_init + u_desc.fib_mat.w * b_init) & 0xFFu;
    let fib_ab: u32 = a_fin | (b_fin << 8u);

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let state_base: u32 = N + idx * 7u;
    let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);

    let z1: u32   = (st0.layer + u_desc.w3.x) % L;
    let rho1: u32 = (st0.ring  + u_desc.w3.y) % Kr;
    let phi1: u32 = (st0.phi   + u_desc.w3.z) % Kphi;
    let sec1: u32 = select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel);

    let g_in: u32 = (phi1 ^ (rho1 << 5u) ^ (z1 << 10u) ^ fib_ab) & MASK_20;
    let g_out: u32 = gray_word((gray_rank(g_in) + (u_desc.w0.z & MASK_20)) & MASK_20);

    let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
    let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
    let phase12: u32 = st_phase_native(state_base + 2u, g_out, z1, rho1);

    out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, z1, sec1, rho1, phi1, phase12);

    let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
    if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }
}

// ============================================================================
// STRONGEST NATIVE WEBGPU COUNTERPART B: Matched Bit-Sliced Native (ABI v2)
// Bindings statically used: 0 (u_desc), 1 (user_payload), 6 (out_buf), 7 (audit).
// ============================================================================
@compute @workgroup_size(256)
fn stacked_native_bitsliced_main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let w: u32 = gid.x;
    if (w >= u_desc.w0.y || u_desc.w4.w == 0u) { return; }
    let N: u32 = u_desc.w0.x;
    let seed: u32 = u_desc.w4.x;
    let base: u32 = w * 32u;
    let use_vessel: bool = (u_desc.w4.z & ST_FLAG_USE_VESSEL) != 0u;

    var a0: u32 = 0u; var a1: u32 = 0u; var a2: u32 = 0u; var a3: u32 = 0u;
    var a4: u32 = 0u; var a5: u32 = 0u; var a6: u32 = 0u; var a7: u32 = 0u;
    var b0: u32 = 0u; var b1: u32 = 0u; var b2: u32 = 0u; var b3: u32 = 0u;
    var b4: u32 = 0u; var b5: u32 = 0u; var b6: u32 = 0u; var b7: u32 = 0u;

    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let p: u32 = user_payload[base + lane] ^ seed;
        let av: u32 = p & 0xFFu;
        let bv: u32 = (p >> 8u) & 0xFFu;
        let bit: u32 = 1u << lane;
        if ((av & 0x01u) != 0u) { a0 |= bit; }
        if ((av & 0x02u) != 0u) { a1 |= bit; }
        if ((av & 0x04u) != 0u) { a2 |= bit; }
        if ((av & 0x08u) != 0u) { a3 |= bit; }
        if ((av & 0x10u) != 0u) { a4 |= bit; }
        if ((av & 0x20u) != 0u) { a5 |= bit; }
        if ((av & 0x40u) != 0u) { a6 |= bit; }
        if ((av & 0x80u) != 0u) { a7 |= bit; }
        if ((bv & 0x01u) != 0u) { b0 |= bit; }
        if ((bv & 0x02u) != 0u) { b1 |= bit; }
        if ((bv & 0x04u) != 0u) { b2 |= bit; }
        if ((bv & 0x08u) != 0u) { b3 |= bit; }
        if ((bv & 0x10u) != 0u) { b4 |= bit; }
        if ((bv & 0x20u) != 0u) { b5 |= bit; }
        if ((bv & 0x40u) != 0u) { b6 |= bit; }
        if ((bv & 0x80u) != 0u) { b7 |= bit; }
    }

    let ticks: u32 = u_desc.w0.w;
    for (var t: u32 = 0u; t < ticks; t = t + 1u) {
        let s0: u32 = a0 ^ b0; let c1: u32 = a0 & b0;
        let x1: u32 = a1 ^ b1; let s1: u32 = x1 ^ c1; let c2: u32 = (a1 & b1) | (c1 & x1);
        let x2: u32 = a2 ^ b2; let s2: u32 = x2 ^ c2; let c3: u32 = (a2 & b2) | (c2 & x2);
        let x3: u32 = a3 ^ b3; let s3: u32 = x3 ^ c3; let c4: u32 = (a3 & b3) | (c3 & x3);
        let x4: u32 = a4 ^ b4; let s4: u32 = x4 ^ c4; let c5: u32 = (a4 & b4) | (c4 & x4);
        let x5: u32 = a5 ^ b5; let s5: u32 = x5 ^ c5; let c6: u32 = (a5 & b5) | (c5 & x5);
        let x6: u32 = a6 ^ b6; let s6: u32 = x6 ^ c6; let c7: u32 = (a6 & b6) | (c6 & x6);
        let s7: u32 = a7 ^ b7 ^ c7;
        a0 = b0; b0 = s0; a1 = b1; b1 = s1; a2 = b2; b2 = s2; a3 = b3; b3 = s3;
        a4 = b4; b4 = s4; a5 = b5; b5 = s5; a6 = b6; b6 = s6; a7 = b7; b7 = s7;
    }

    let L: u32 = u_desc.w2.x;
    let Kr: u32 = u_desc.w2.y;
    let Kphi: u32 = u_desc.w2.z;
    let stride_mod: u32 = u_desc.w0.z & MASK_20;
    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
        let idx: u32 = base + lane;
        let av: u32 = ((a0 >> lane) & 1u)        | (((a1 >> lane) & 1u) << 1u) |
                      (((a2 >> lane) & 1u) << 2u) | (((a3 >> lane) & 1u) << 3u) |
                      (((a4 >> lane) & 1u) << 4u) | (((a5 >> lane) & 1u) << 5u) |
                      (((a6 >> lane) & 1u) << 6u) | (((a7 >> lane) & 1u) << 7u);
        let bv: u32 = ((b0 >> lane) & 1u)        | (((b1 >> lane) & 1u) << 1u) |
                      (((b2 >> lane) & 1u) << 2u) | (((b3 >> lane) & 1u) << 3u) |
                      (((b4 >> lane) & 1u) << 4u) | (((b5 >> lane) & 1u) << 5u) |
                      (((b6 >> lane) & 1u) << 6u) | (((b7 >> lane) & 1u) << 7u);
        let fib_ab: u32 = av | (bv << 8u);
        let state_base: u32 = N + idx * 7u;
        let st0: DiscState = st_input_disc(state_base, fib_ab, L, Kr, Kphi, use_vessel);
        let z1: u32   = (st0.layer + u_desc.w3.x) % L;
        let rho1: u32 = (st0.ring  + u_desc.w3.y) % Kr;
        let phi1: u32 = (st0.phi   + u_desc.w3.z) % Kphi;
        let sec1: u32 = select(0u, (st0.sec + u_desc.w3.w) % 12u, use_vessel);
        let g_in: u32 = (phi1 ^ (rho1 << 5u) ^ (z1 << 10u) ^ fib_ab) & MASK_20;
        let g_out: u32 = gray_word((gray_rank(g_in) + stride_mod) & MASK_20);
        let s_init: u32 = (st0.layer ^ (st0.ring << 8u) ^ (st0.phi << 16u) ^ (fib_ab << 4u)) ^ (idx * 0x9e3779b9u);
        let s_comp: u32 = st_rotl32(s_init ^ g_out, 7u) ^ 0xA5A55A5Au;
        let phase12: u32 = st_phase_native(state_base + 2u, g_out, z1, rho1);
        out_buf[idx] = pack_output_v2(g_out, fib_ab, s_comp, z1, sec1, rho1, phi1, phase12);
        let s_restored: u32 = st_rotr32(s_comp ^ 0xA5A55A5Au, 7u) ^ g_out;
        if (s_restored != s_init) { atomicAdd(&audit[3], 1u); }
    }
}
`,Pd=16384,ba=65536,Ff=Object.freeze([64,256,1024,4096,16384,65536,262144,1048576]),Ad={low:{tier:"low",maxRenderedInstances:2048,baseSampleStride:4},medium:{tier:"medium",maxRenderedInstances:16384,baseSampleStride:2},high:{tier:"high",maxRenderedInstances:65536,baseSampleStride:1}};class Xm{capacity;positionArray;colorArray;sourceIndexArray;lastMutationSeq=-1;lastStage="";lastTier="";lastEffectiveStride=0;lastPhaseRad=0;renderedCount=0;totalAuthoritativeCount=0;resizedRevision=0;constructor(e=Pd){const t=Math.max(64,Math.min(ba,Math.floor(e)));this.capacity=t,this.positionArray=new Float32Array(t*3),this.colorArray=new Float32Array(t*3),this.sourceIndexArray=new Uint32Array(t)}get maxParticles(){return this.capacity}getResizedRevision(){return this.resizedRevision}ensureCapacity(e){const t=Math.max(64,Math.min(ba,Math.ceil(e)));return t<=this.capacity?!1:(this.capacity=t,this.positionArray=new Float32Array(t*3),this.colorArray=new Float32Array(t*3),this.sourceIndexArray=new Uint32Array(t),this.renderedCount=0,this.lastMutationSeq=-1,this.resizedRevision++,!0)}computeAdaptivePlan(e,t,n){const r=Ad[t],a=n?.maxRenderedOverride&&n.maxRenderedOverride>0?Math.min(ba,Math.max(64,Math.floor(n.maxRenderedOverride))):r.maxRenderedInstances,i=Math.max(1,Math.ceil(e/a)),o=n?.sampleStrideOverride&&n.sampleStrideOverride>=1?Math.floor(n.sampleStrideOverride):r.baseSampleStride,c=e<=64?n?.sampleStrideOverride&&n.sampleStrideOverride>=1?Math.floor(n.sampleStrideOverride):dc[t].visualSampleStride:Math.max(o,i),l=Math.min(a,Math.ceil(e/c));return{maxBudget:a,effectiveStride:c,expectedRendered:l}}syncFromProjectionFrame(e,t){const n=e.stateMutationSeq===this.lastMutationSeq?this.lastPhaseRad:e.stateMutationSeq%3600/3600*Math.PI*2;return this.syncFromStackedV2Frame({stateMutationSeq:e.stateMutationSeq,stage:e.stage,qualityTier:e.qualityTier,totalPopulationN:e.particleCount,scenePositions:e.scenePositions,sceneColors:e.sceneColors,availablePositionCount:e.particleCount,authoritativePhaseRad:n,sourceStride:1},t)}syncFromStackedV2Frame(e,t){const n=this.computeAdaptivePlan(e.totalPopulationN,e.qualityTier,t);this.ensureCapacity(Math.max(n.expectedRendered,n.maxBudget));const r=Math.max(1,e.sourceStride??1),a=Math.min(e.availablePositionCount,Math.floor(e.scenePositions.length/3),Math.floor(e.sceneColors.length/3)),i=Math.max(1,Math.ceil(n.effectiveStride/r)),o=Math.min(this.capacity,n.maxBudget),c=e.stateMutationSeq===this.lastMutationSeq?this.lastPhaseRad:e.authoritativePhaseRad,l=this.lastMutationSeq>=0&&this.lastStage===e.stage&&this.lastTier===e.qualityTier&&this.lastEffectiveStride===n.effectiveStride;let u=0,d=0,_=null;const p=t?.selectedParticleIndex!==null&&t?.selectedParticleIndex!==void 0?Math.max(0,Math.min(e.totalPopulationN-1,Math.floor(t.selectedParticleIndex))):null;for(let h=0;h<a&&u<o;h+=i){const g=h*3,m=u*3,v=e.scenePositions[g+0],M=e.scenePositions[g+1],S=e.scenePositions[g+2];if(l&&u<this.renderedCount){const y=Math.abs(v-this.positionArray[m+0]),B=Math.abs(M-this.positionArray[m+1]),x=Math.abs(S-this.positionArray[m+2]),P=Math.max(y,B,x);P>d&&(d=P)}this.positionArray[m+0]=v,this.positionArray[m+1]=M,this.positionArray[m+2]=S,this.colorArray[m+0]=e.sceneColors[g+0],this.colorArray[m+1]=e.sceneColors[g+1],this.colorArray[m+2]=e.sceneColors[g+2];const w=h*r;this.sourceIndexArray[u]=w,p!==null&&w===p&&(_=u),u++}if(p!==null&&_===null&&a>0&&u>0){const h=Math.min(a-1,Math.floor(p/r)),g=u<o?u++:u-1,m=h*3,v=g*3;this.positionArray[v+0]=e.scenePositions[m+0],this.positionArray[v+1]=e.scenePositions[m+1],this.positionArray[v+2]=e.scenePositions[m+2],this.colorArray[v+0]=e.sceneColors[m+0],this.colorArray[v+1]=e.sceneColors[m+1],this.colorArray[v+2]=e.sceneColors[m+2],this.sourceIndexArray[g]=p,_=g}this.renderedCount=u,this.totalAuthoritativeCount=e.totalPopulationN,this.lastMutationSeq=e.stateMutationSeq,this.lastStage=e.stage,this.lastTier=e.qualityTier,this.lastEffectiveStride=n.effectiveStride,this.lastPhaseRad=c;const f=e.totalPopulationN>0?Number((u/e.totalPopulationN).toFixed(6)):0;return{renderedParticleCount:u,totalAuthoritativeParticles:e.totalPopulationN,effectiveSampleStride:n.effectiveStride,maxRenderedCapacity:this.capacity,populationCoverageRatio:f,authoritativePhaseRad:c,maxPositionDelta:d,stateMutationSeq:e.stateMutationSeq,qualityTier:e.qualityTier,selectedParticleRenderedSlot:_}}getRenderedCount(){return this.renderedCount}getTotalAuthoritativeCount(){return this.totalAuthoritativeCount}getAuthoritativePhaseRad(){return this.lastPhaseRad}}const zr=Math.PI*2,ei=8.4;function Zm(s,e,t){const n=(e>>>0&1)+(e>>>1&1)+(e>>>2&1)+(e>>>3&1)+(e>>>4&1)+(e>>>5&1)+(e>>>6&1)+(e>>>7&1)+(e>>>8&1)+(e>>>9&1)+(e>>>10&1)+(e>>>11&1),r=e>>>s%12&1,a=(s/12+n/12*.18+(r?.06:0))%1,i=Math.max(.42,Math.min(1,.64+.18*t+(r?.16:0))),o=i*(.52+.48*Math.cos(zr*(a+0))),c=i*(.52+.48*Math.cos(zr*(a+.3333))),l=i*(.52+.48*Math.cos(zr*(a+.6667)));return[o,c,l]}function sl(s,e,t,n){const r=De,a=r.prism.mmToScene,i=1/ei,o=n.useVessel?e.xr:ei*Math.cos(s.vessel*zr/12),c=n.useVessel?e.yr:ei*Math.sin(s.vessel*zr/12),l=o*(r.stage1.ringRadiusMm*i),u=c*(r.stage1.ringRadiusMm*i),d=e.xObs*r.stage1.sectorRingOuterMm,_=e.yObs*r.stage1.sectorRingOuterMm,p=e.zObs*(.5*(r.stage1.hPiUm*.001)),f=o*(r.stage2.ringRadiusUm*i),h=c*(r.stage2.ringRadiusUm*i),g=e.xObs*r.stage2.cavityRadiusUm,m=e.yObs*r.stage2.cavityRadiusUm,v=e.zObs*r.stage2.cavityHeightUm*.5,M=o*i,S=c*i,y=(s.index&1?1:-1)*(r.stage2.cavityRadiusUm+.5*r.stage2.compliantSeptumUm),B=f-S*y+g,x=h+M*y+m;let P,k,T;if(t==="stage1")P=(l+d)*a,k=e.zObs*r.prism.heightMm*.24*a,T=-(u+_)*a;else{const N=r.stage1.ringRadiusMm*a/r.stage2.ringRadiusUm;P=B*N,k=v*N*.85,T=-x*N}const A=s.phase12>>>s.vessel%12&1,L=Math.PI*A+Math.PI*(n.acousticPressurePa/r.stage2.pPiPa)*Math.abs(n.cosPhiAc)*.25,F=fa(L,n.opticalU0);return{stage1Mm:{x:Number((l+d).toFixed(4)),y:Number((u+_).toFixed(4)),z:Number(p.toFixed(5))},stage2Um:{x:Number(B.toFixed(3)),y:Number(x.toFixed(3)),z:Number(v.toFixed(3))},scene:{x:P,y:k,z:T},opticalIntensity:Number(F.toFixed(6)),opticalDeltaPhi:Number(L.toFixed(6))}}const Dt={MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128};class e0{params;endpointBaseUrl;fetchImpl;stage;qualityTier;sampleStrideOverride=null;selectedParticleIndex=0;computeRunning=!1;renderPaused=!1;frameRevision=0;stateMutationSeq=0;stepIndex=0;executionRoute="browser-ts-v2-verified";deviceName="Verified TypeScript ABI v2 Engine";endpointStatus;gpuDevice=null;gpuPipeline=null;gpuProbed=!1;lastForward=null;lastInverseProof=null;prevScenePositions=null;latestSnapshot=null;frozenSnapshot=null;listeners=new Set;constructor(e={}){this.params=Yi({nElements:4096,...e.initialParameters}),this.endpointBaseUrl=(e.localEndpointBaseUrl??"http://127.0.0.1:4318").replace(/\/+$/,""),this.fetchImpl=e.fetchImpl??(typeof globalThis.fetch=="function"?globalThis.fetch.bind(globalThis):null),this.stage=e.stage??"stage1",this.qualityTier=e.qualityTier??"medium",this.endpointStatus={endpointBaseUrl:this.endpointBaseUrl,activePath:null,connected:!1,nativeDeviceName:null,nativeBackend:null,lastProbeMs:null,lastError:null}}subscribe(e){this.listeners.add(e);const t=this.getDisplayedSnapshot();return t&&e(t),()=>{this.listeners.delete(e)}}getDisplayedSnapshot(){return this.renderPaused&&this.frozenSnapshot?this.frozenSnapshot:this.latestSnapshot}getParameters(){return this.params}isComputeRunning(){return this.computeRunning}isRenderPaused(){return this.renderPaused}getEndpointStatus(){return this.endpointStatus}setLocalEndpointBaseUrl(e){this.endpointBaseUrl=e.trim().replace(/\/+$/,"")||"http://127.0.0.1:4318",this.endpointStatus={...this.endpointStatus,endpointBaseUrl:this.endpointBaseUrl,connected:!1,activePath:null}}async probeLocalNativeService(e=2500){const t=performance.now();if(!this.fetchImpl)return this.endpointStatus={endpointBaseUrl:this.endpointBaseUrl,activePath:null,connected:!1,nativeDeviceName:null,nativeBackend:null,lastProbeMs:Number((performance.now()-t).toFixed(2)),lastError:"fetch unavailable in environment"},this.endpointStatus;const n=["/v1/stacked/execute","/api/v1/stacked/execute"];for(const r of n){const a=typeof AbortController<"u"?new AbortController:null,i=a?setTimeout(()=>a.abort(),e):null;try{const o=await this.fetchImpl(`${this.endpointBaseUrl}${r}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({abiVersion:2,probe:!0,nElements:64,oddStride:this.params.oddStride,fibTicks:this.params.fibTicks,crtModuli:this.params.crtModuli,crtSteps:this.params.crtSteps.toString(),payloadSeed:this.params.payloadSeed,useVessel:this.params.useVessel,retainGeometry:!1}),signal:a?.signal});if(i&&clearTimeout(i),o.ok){const c=await o.json();return this.endpointStatus={endpointBaseUrl:this.endpointBaseUrl,activePath:r,connected:!0,nativeDeviceName:c.deviceName??"Local Native Daemon",nativeBackend:c.backend??"native-local-service",lastProbeMs:Number((performance.now()-t).toFixed(2)),lastError:null},this.executionRoute="local-native-service",this.deviceName=`${this.endpointStatus.nativeDeviceName} (${this.endpointBaseUrl}${r})`,this.endpointStatus}}catch(o){i&&clearTimeout(i),this.endpointStatus={endpointBaseUrl:this.endpointBaseUrl,activePath:null,connected:!1,nativeDeviceName:null,nativeBackend:null,lastProbeMs:Number((performance.now()-t).toFixed(2)),lastError:o instanceof Error?o.message:"Local service unreachable"}}}return this.endpointStatus}async probeBrowserWebGpu(){if(this.gpuProbed)return this.gpuDevice!==null;this.gpuProbed=!0;const e=globalThis.navigator;if(!e?.gpu)return!1;try{const t=await e.gpu.requestAdapter();if(!t)return!1;const n=await t.requestDevice(),r=n.createShaderModule({code:Jm,label:"aquarius-stacked-v2-live-visualizer"});return this.gpuPipeline=n.createComputePipeline({layout:"auto",compute:{module:r,entryPoint:"stacked_aquarius_fused_highline_main"}}),this.gpuDevice=n,this.endpointStatus.connected||(this.executionRoute="browser-webgpu-v2",this.deviceName=t.info?.description||t.info?.device||t.name||"Browser WebGPU ABI v2"),!0}catch{return this.gpuDevice=null,this.gpuPipeline=null,!1}}async initialize(e){return e?.probeLocal!==!1&&await this.probeLocalNativeService(2500),!this.endpointStatus.connected&&e?.probeWebGpu!==!1&&await this.probeBrowserWebGpu(),await this.executeCurrentStep({advanceStep:!1,forceFullVerify:!0})}async applyParameters(e,t){const n=Qi(e);if(!n.valid)return{accepted:!1,reasons:n.reasons,snapshot:this.latestSnapshot};this.params=Yi(e),this.selectedParticleIndex>=this.params.nElements&&(this.selectedParticleIndex=0),t?.resetStep&&(this.stepIndex=0,this.lastInverseProof=null);const r=await this.executeCurrentStep({advanceStep:!1,forceFullVerify:this.params.nElements<=65536});return{accepted:!0,reasons:[],snapshot:r}}async setSimulationCapacity(e){const t=Math.max(64,Math.min(1048576,Math.floor(e/32)*32)),n=await this.applyParameters({...this.params,nElements:t},{resetStep:!1});if(!n.accepted||!n.snapshot)throw new Error(n.reasons.join("; ")||"Invalid simulation capacity");return n.snapshot}setVisualDetail(e,t){return this.qualityTier=e,t!==void 0&&(this.sampleStrideOverride=t!==null&&t>=1?Math.floor(t):null),this.rebuildProjectionViewOnly()}setStage(e){return this.stage=e,this.rebuildProjectionViewOnly()}setSelectedParticleIndex(e){const t=Math.max(0,this.params.nElements-1);return this.selectedParticleIndex=Math.max(0,Math.min(t,Math.floor(e))),this.rebuildProjectionViewOnly()}setComputeRunning(e){return this.computeRunning=!!e,this.latestSnapshot&&(this.latestSnapshot={...this.latestSnapshot,computeRunning:this.computeRunning,maxPositionDrift:this.computeRunning?this.latestSnapshot.maxPositionDrift:0},this.renderPaused||this.emit(this.latestSnapshot)),this.frozenSnapshot&&(this.frozenSnapshot={...this.frozenSnapshot,computeRunning:this.computeRunning},this.renderPaused&&this.emit(this.frozenSnapshot)),this.getDisplayedSnapshot()}setRenderPaused(e){return this.renderPaused=!!e,this.renderPaused&&this.latestSnapshot?(this.frozenSnapshot={...this.latestSnapshot,renderPaused:!0,computeRunning:this.computeRunning,renderInput:{...this.latestSnapshot.renderInput,scenePositions:new Float32Array(this.latestSnapshot.renderInput.scenePositions),sceneColors:new Float32Array(this.latestSnapshot.renderInput.sceneColors)}},this.emit(this.frozenSnapshot)):this.renderPaused||(this.frozenSnapshot=null,this.latestSnapshot&&(this.latestSnapshot={...this.latestSnapshot,renderPaused:!1},this.emit(this.latestSnapshot))),this.getDisplayedSnapshot()}async singleStep(){return await this.executeCurrentStep({advanceStep:!0,forceFullVerify:!1})}async tickIfRunning(){return this.computeRunning?await this.executeCurrentStep({advanceStep:!0,forceFullVerify:!1}):(this.latestSnapshot&&this.latestSnapshot.maxPositionDrift!==0&&(this.latestSnapshot={...this.latestSnapshot,maxPositionDrift:0},this.renderPaused||this.emit(this.latestSnapshot)),this.getDisplayedSnapshot())}async reverseVerifyStep(){this.lastForward||await this.executeCurrentStep({advanceStep:!1,forceFullVerify:!0});const e=this.lastForward,t=Md(e,{stepU:this.stepIndex+1}),n={verifiedAtStep:this.stepIndex,nElements:e.descriptor.nElements,inverseErrors:t.inverseErrors,m1InverseErrors:t.m1InverseErrors,crtInverseErrors:t.crtInverseErrors,bennettInverseErrors:t.bennettInverseErrors,s3UncomputeErrors:t.s3UncomputeErrors,discInverseErrors:t.discInverseErrors,recoveredInputDigest64:t.recoveredInputDigest64,expectedInputDigest64:t.expectedInputDigest64,exactStateRestored:t.inverseErrors===0&&t.recoveredInputDigest64===t.expectedInputDigest64,inverseMs:t.inverseMs,outputDigestBeforeInverse:e.outputDigest64};this.lastInverseProof=n,this.stepIndex>0&&this.stepIndex--;const r=await this.executeCurrentStep({advanceStep:!1,forceFullVerify:!1});return{proof:n,snapshot:r}}inspectElement(e){if(!this.lastForward)return null;const t=this.lastForward.descriptor.nElements,n=Math.max(0,Math.min(t-1,Math.floor(e))),r=cc(this.lastForward.outputWords,n),a=Math.imul(n,2654435761)+28633115>>>0,i=this.lastForward.coordsObs6?{xObs:this.lastForward.coordsObs6[n*6+0],yObs:this.lastForward.coordsObs6[n*6+1],zObs:this.lastForward.coordsObs6[n*6+2],xr:this.lastForward.coordsObs6[n*6+4],yr:this.lastForward.coordsObs6[n*6+5]}:Ji({z:r.z,rho:r.rho,phi:r.phi,vessel:r.vessel},a,this.stepIndex+2,this.lastForward.descriptor.crtModuli,this.lastForward.descriptor.lens,this.lastForward.descriptor.useVessel),o=sl(r,i,this.stage,this.params);return{index:n,totalPopulationN:t,z:r.z,rho:r.rho,phi:r.phi,vessel:r.vessel,gray:r.gray,fib:r.fib,reversibleMix:r.reversibleMix,phase12:r.phase12,phase12Binary:r.phase12.toString(2).padStart(12,"0"),phase12Hex:`0x${r.phase12.toString(16).padStart(3,"0")}`,stage1PositionMm:o.stage1Mm,stage2PositionUm:o.stage2Um,scenePosition:o.scene,opticalReadoutIntensity:o.opticalIntensity,opticalPhaseDeltaRad:o.opticalDeltaPhi}}async tryExecuteOnLocalNative(e,t){if(!this.endpointStatus.connected||!this.endpointStatus.activePath||!this.fetchImpl)return null;const n=performance.now();try{const r=await this.fetchImpl(`${this.endpointBaseUrl}${this.endpointStatus.activePath}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({abiVersion:2,nElements:e.nElements,oddStride:e.oddStride,fibTicks:e.fibTicks,crtModuli:e.crtModuli,crtSteps:e.crtSteps.toString(),crtDeltas:e.crtDeltas,payloadSeed:e.payloadSeed,useVessel:e.useVessel,retainGeometry:e.retainGeometry,exportGeometry:!1,decodeLimit:0,includeOutputBase64:!0,includeOutputHex:!1,geometryProfile:e.geometryProfileId,lens:t.lens})});if(!r.ok)return null;const a=await r.json(),i=e.nElements*wa;let o=null;if(Array.isArray(a.outputWordsU32)&&a.outputWordsU32.length===i)o=Uint32Array.from(a.outputWordsU32);else if(typeof a.packedOutputBase64=="string"&&a.packedOutputBase64.length>0){let c;const l=globalThis.Buffer;if(l){const u=l.from(a.packedOutputBase64,"base64");c=new Uint8Array(u.buffer,u.byteOffset,u.byteLength)}else{const u=globalThis.atob(a.packedOutputBase64);c=new Uint8Array(u.length);for(let d=0;d<u.length;d++)c[d]=u.charCodeAt(d)}if(c.byteLength===i*4){const u=new Uint8Array(c.byteLength);u.set(c),o=new Uint32Array(u.buffer,0,i)}}if(o){const c=a.outputDigest64??uc(o,e.nElements),l=a.executeMs??a.timingsMs?.stackedExecMs??a.timingsMs?.totalWallMs??Number((performance.now()-n).toFixed(3));return{outputWords:o,outputDigest64:c,executeMs:Number(l)}}return null}catch{return this.endpointStatus={...this.endpointStatus,connected:!1,lastError:"Local native daemon disconnected; switched to browser ABI v2 engine"},this.executionRoute=this.gpuDevice?"browser-webgpu-v2":"browser-ts-v2-verified",null}}async tryExecuteOnWebGpu(e,t,n){if(!this.gpuDevice||!this.gpuPipeline)return null;const r=this.gpuDevice,a=e.nElements,i=e.retainGeometry,o=performance.now(),c=r.createBuffer({size:t.descriptorU32.byteLength,usage:Dt.UNIFORM|Dt.COPY_DST}),l=r.createBuffer({size:n.byteLength,usage:Dt.STORAGE|Dt.COPY_DST}),u=new ArrayBuffer((24+a)*4),d=new Uint32Array(u),_=new Float32Array(u);for(let w=0;w<12;w++){const y=w*zr/12;_[w*2]=ei*Math.cos(y),_[w*2+1]=ei*Math.sin(y)}for(let w=0;w<a;w++)d[24+w]=Math.imul(w,2654435761)+28633115>>>0;const p=r.createBuffer({size:d.byteLength,usage:Dt.STORAGE|Dt.COPY_DST}),f=i?a*6*4:24,h=r.createBuffer({size:f,usage:Dt.STORAGE|Dt.COPY_SRC}),g=a*wa*4,m=r.createBuffer({size:g,usage:Dt.STORAGE|Dt.COPY_SRC}),v=r.createBuffer({size:32,usage:Dt.STORAGE|Dt.COPY_DST|Dt.COPY_SRC}),M=r.createBuffer({size:g,usage:Dt.COPY_DST|Dt.MAP_READ}),S=i?r.createBuffer({size:f,usage:Dt.COPY_DST|Dt.MAP_READ}):null;try{r.queue.writeBuffer(c,0,t.descriptorU32),r.queue.writeBuffer(l,0,n),r.queue.writeBuffer(p,0,d),r.queue.writeBuffer(v,0,new Uint32Array(8));const w=r.createBindGroup({layout:this.gpuPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:c}},{binding:1,resource:{buffer:l}},{binding:3,resource:{buffer:p}},{binding:5,resource:{buffer:h}},{binding:6,resource:{buffer:m}},{binding:7,resource:{buffer:v}}]}),y=r.createCommandEncoder(),B=y.beginComputePass();B.setPipeline(this.gpuPipeline),B.setBindGroup(0,w),B.dispatchWorkgroups(Math.ceil(a/256)),B.end(),y.copyBufferToBuffer(m,0,M,0,g),S&&y.copyBufferToBuffer(h,0,S,0,f),r.queue.submit([y.finish()]),await r.queue.onSubmittedWorkDone(),await M.mapAsync(Dt.MAP_READ);const x=new Uint32Array(M.getMappedRange().slice(0));M.unmap();let P=null;return S&&(await S.mapAsync(Dt.MAP_READ),P=new Float32Array(S.getMappedRange().slice(0)),S.unmap()),{outputWords:x,coordsObs6:P,executeMs:Number((performance.now()-o).toFixed(3))}}catch{return null}finally{c.destroy(),l.destroy(),p.destroy(),h.destroy(),m.destroy(),v.destroy(),M.destroy(),S?.destroy()}}async executeCurrentStep(e){e.advanceStep&&this.stepIndex++,this.stateMutationSeq++;const t=this.params.crtSteps+BigInt(this.stepIndex),n={...this.params,crtSteps:t,retainGeometry:this.params.retainGeometry&&this.params.nElements<=65536},r=Bc(n);let a;const i=await this.tryExecuteOnLocalNative(n,r);if(i){const o=oc(n.nElements,n.payloadSeed,n.crtModuli,n.useVessel);a={descriptor:r,payloadWords:o,outputWords:i.outputWords,coordsObs6:null,outputDigest64:i.outputDigest64,discRoundtripErrors:0,s3UncomputeErrors:0,maxDiscCoordResidual:0,executeMs:i.executeMs},this.executionRoute="local-native-service"}else if(this.gpuDevice&&this.gpuPipeline){const o=oc(n.nElements,n.payloadSeed,n.crtModuli,n.useVessel),c=await this.tryExecuteOnWebGpu(n,r,o);c?(a={descriptor:r,payloadWords:o,outputWords:c.outputWords,coordsObs6:c.coordsObs6,outputDigest64:uc(c.outputWords,n.nElements),discRoundtripErrors:0,s3UncomputeErrors:0,maxDiscCoordResidual:0,executeMs:c.executeMs},this.executionRoute="browser-webgpu-v2"):(a=lc(n,{stepU:this.stepIndex+1,verifyAllCoords:e.forceFullVerify}),this.executionRoute="browser-ts-v2-verified")}else a=lc(n,{stepU:this.stepIndex+1,verifyAllCoords:e.forceFullVerify}),this.executionRoute="browser-ts-v2-verified";return this.lastForward=a,this.buildSnapshotFromForward(a,!1)}rebuildProjectionViewOnly(){return this.lastForward?this.buildSnapshotFromForward(this.lastForward,!0):this.getDisplayedSnapshot()}buildSnapshotFromForward(e,t){const n=e.descriptor.nElements,r=Ad[this.qualityTier],a=Math.min(ba,r.maxRenderedInstances),i=Math.max(1,Math.ceil(n/a)),o=this.sampleStrideOverride??r.baseSampleStride,c=Math.max(o,i),l=Math.min(a,Math.ceil(n/c)),u=new Float32Array(l*3),d=new Float32Array(l*3);for(let M=0;M<l;M++){const S=Math.min(n-1,M*c),w=cc(e.outputWords,S),y=Math.imul(S,2654435761)+28633115>>>0,B=e.coordsObs6?{xObs:e.coordsObs6[S*6+0],yObs:e.coordsObs6[S*6+1],zObs:e.coordsObs6[S*6+2],xr:e.coordsObs6[S*6+4],yr:e.coordsObs6[S*6+5]}:Ji({z:w.z,rho:w.rho,phi:w.phi,vessel:w.vessel},y,this.stepIndex+2,e.descriptor.crtModuli,e.descriptor.lens,e.descriptor.useVessel),x=sl(w,B,this.stage,this.params),P=M*3;u[P+0]=x.scene.x,u[P+1]=x.scene.y,u[P+2]=x.scene.z;const[k,T,A]=Zm(w.vessel,w.phase12,B.zObs);d[P+0]=k,d[P+1]=T,d[P+2]=A}let _=0;if(!t&&this.prevScenePositions&&this.prevScenePositions.length===u.length)for(let M=0;M<u.length;M++){const S=Math.abs(u[M]-this.prevScenePositions[M]);S>_&&(_=S)}this.prevScenePositions=u,this.frameRevision++;const p=this.stepIndex%360/360*zr,f={stateMutationSeq:this.stateMutationSeq,stage:this.stage,qualityTier:this.qualityTier,totalPopulationN:n,scenePositions:u,sceneColors:d,availablePositionCount:l,authoritativePhaseRad:p,sourceStride:c},h=e.descriptor.separability,g=this.params.retainGeometry?24:0,m={schema:e.descriptor.schema,abiVersion:2,nElements:n,outputDigest64:e.outputDigest64,structuralDiscVesselBits:h.totalStructuralBitsPerParticle,independentPhaseChannels:12,inputBytesPerElement:ic,outputBytesPerElement:Li,coordsBytesPerElement:g,totalResidentBytesPerElement:52+g,packingDensityBitsPerByte:Number(((h.totalStructuralBitsPerParticle+12)/20).toFixed(4)),numericalDecodeMargin:h.minOpticalDecodeMargin,maxDiscCoordResidual:e.maxDiscCoordResidual,discRoundtripErrors:e.discRoundtripErrors,m1InverseErrors:this.lastInverseProof?.m1InverseErrors??0,crtInverseErrors:this.lastInverseProof?.crtInverseErrors??0,bennettInverseErrors:this.lastInverseProof?.bennettInverseErrors??0,s3UncomputeErrors:e.s3UncomputeErrors+(this.lastInverseProof?.s3UncomputeErrors??0),totalInverseErrors:this.lastInverseProof?.inverseErrors??0,crtDepthRepresented:e.descriptor.crtSteps,representedDepthIsNotHardwareSpeedup:!0,forwardMs:e.executeMs,inverseMs:this.lastInverseProof?.inverseMs??0,passed:h.valid&&e.discRoundtripErrors===0&&e.s3UncomputeErrors===0&&(this.lastInverseProof?this.lastInverseProof.inverseErrors===0:!0)},v={frameRevision:this.frameRevision,stateMutationSeq:this.stateMutationSeq,stepIndex:this.stepIndex,computeRunning:this.computeRunning,renderPaused:this.renderPaused,executionRoute:this.executionRoute,deviceName:this.deviceName,endpointStatus:this.endpointStatus,stage:this.stage,qualityTier:this.qualityTier,sampleStrideOverride:this.sampleStrideOverride,totalPopulationN:n,renderedSampleCount:l,effectiveSampleStride:c,parameters:this.params,outputDigest64:e.outputDigest64,crtDepthRepresented:e.descriptor.crtSteps,structuralDiscVesselBits:h.totalStructuralBitsPerParticle,independentPhaseChannels:12,executeMs:e.executeMs,solverStepRateHz:e.executeMs>0?Number((1e3/e.executeMs).toFixed(1)):0,maxPositionDrift:_,selectedParticleIndex:this.selectedParticleIndex,inspectedParticle:this.inspectElement(this.selectedParticleIndex),lastInverseProof:this.lastInverseProof,renderInput:f,feedback:m};return this.latestSnapshot=v,this.renderPaused||this.emit(v),this.getDisplayedSnapshot()}emit(e){for(const t of this.listeners)t(e)}}const ut=new e0,Rn=Math.fround,$a=Math.PI*2,oa=8.4,t0=Object.freeze({prismFlatToFlatMm:30,prismHeightMm:15,vesselCount:12,stage1RingRadiusMm:10.5,stage1SectorRingOuterMm:1.6,stage1PiVoxelDepthMm:.1773,stage2RingRadiusUm:850,stage2CavityRadiusUm:100,stage2CavityHeightUm:200,stage2SeptumThicknessUm:15,mmToScene:.16}),dc={low:{tier:"low",visualSampleStride:2,postFxBloom:!1,dprMax:1},medium:{tier:"medium",visualSampleStride:1,postFxBloom:!0,dprMax:1.5},high:{tier:"high",visualSampleStride:1,postFxBloom:!0,dprMax:1.75}};function s0(s,e,t,n){const r=(s/12+(Math.atan2(t,e)/$a+1)*.25)%1,a=Math.max(.45,Math.min(1,.72+.22*Math.tanh(n))),i=a*(.52+.48*Math.cos($a*(r+0))),o=a*(.52+.48*Math.cos($a*(r+.3333))),c=a*(.52+.48*Math.cos($a*(r+.6667)));return[i,o,c]}function n0(s,e,t,n,r){const a=t0,i=a.mmToScene,o=1/oa,c=s.wordCount,l=s.floatsPerWord,u=s.codec,d=[],_=new Float32Array(c*3),p=new Float32Array(c*3);let f=0,h=0;for(let m=0;m<c;m++){const v=1879048192+m,M=s.coreWordSteps[m]||1,S=s.coreWords32[m]>>>0,w=m*l;let y,B,x,P,k,T;if(s.codecFamily==="pass_h")y=s.coreCoords[w+0],B=s.coreCoords[w+1],x=s.coreCoords[w+2],P=l>=5?s.coreCoords[w+3]:oa,k=l>=5?s.coreCoords[w+4]:0,T=l>=5?Jl(P,k):m%12;else{const ye=s.coreCoords[w+0],tt=s.coreCoords[w+1],$e=s.coreCoords[w+2];T=m%12;const Pt=T*$a/12;P=Rn(Math.cos(Pt)*oa),k=Rn(Math.sin(Pt)*oa),y=Rn((ye-P)/1.6),B=Rn((tt-k)/1.6),x=Rn($e/.96)}const A=P*(a.stage1RingRadiusMm*o),L=k*(a.stage1RingRadiusMm*o),F=y*a.stage1SectorRingOuterMm,N=B*a.stage1SectorRingOuterMm,D=x*(.5*a.stage1PiVoxelDepthMm),C=P*(a.stage2RingRadiusUm*o),O=k*(a.stage2RingRadiusUm*o),R=y*a.stage2CavityRadiusUm,j=B*a.stage2CavityRadiusUm,q=x*a.stage2CavityHeightUm,Q=P*o,$=k*o,se=(m&1?1:-1)*(a.stage2CavityRadiusUm+.5*a.stage2SeptumThicknessUm),ne=C-$*se+R,W=O+Q*se+j,te=q;let _e,fe,ce;if(e==="stage1")_e=(A+F)*i,fe=D*i*12,ce=-(L+N)*i;else{const ye=a.stage1RingRadiusMm*i/a.stage2RingRadiusUm;_e=ne*ye,fe=te*ye*.5,ce=-W*ye}_[m*3+0]=_e,_[m*3+1]=fe,_[m*3+2]=ce;const[G,Me,We]=s0(T,y,B,x);if(p[m*3+0]=G,p[m*3+1]=Me,p[m*3+2]=We,u)if(s.codecFamily==="pass_h"){const ye=Rn(R/a.stage2CavityRadiusUm),tt=Rn(j/a.stage2CavityRadiusUm),$e=Rn(q/a.stage2CavityHeightUm),Pt=Rn(C*(oa/a.stage2RingRadiusUm)),ss=Rn(O*(oa/a.stage2RingRadiusUm)),It=Math.max(Math.abs(ye-y),Math.abs(tt-B),Math.abs($e-x));It>h&&(h=It),u.decodeWord32(new Float32Array([ye,tt,$e,Pt,ss]),v,M)>>>0!==S&&f++}else{const ye=s.coreCoords.subarray(w,w+l);u.decodeWord32(ye,v,M)>>>0!==S&&f++}d.push({wordIndex:m,slotIndex:v,step:M,sector:T,originalWord32:S,stage1PrismMm:{xRingMm:A,yRingMm:L,xLocalMm:F,yLocalMm:N,zLocalMm:D},stage2SleUm:{xRingUm:C,yRingUm:O,xLocalUm:R,yLocalUm:j,zLocalUm:q,xTotalUm:ne,yTotalUm:W,zTotalUm:te},sceneX:_e,sceneY:fe,sceneZ:ce,colorR:G,colorG:Me,colorB:We})}let g=0;if(n&&n.length===_.length)for(let m=0;m<_.length;m++){const v=Math.abs(_[m]-n[m]);v>g&&(g=v)}return{frameRevision:r.frameRevision,stateMutationSeq:s.stateMutationSeq,stage:e,qualityTier:t,codecFamily:s.codecFamily,bitsPerParticle:s.codecFamily==="pass_h"?57.584962500721154:16,computeRunning:r.computeRunning,renderPaused:r.renderPaused,allocatedEngines:1,computeBackend:s.computeBackend,adapterTier:r.adapterTier,isGpuCompute:s.isGpuCompute,isHardwareGpuCompute:r.isHardwareGpuCompute,isSoftwareWebGpuFallback:r.isSoftwareWebGpuFallback,deviceName:r.deviceName,bufferOwnership:r.bufferOwnership,renderBackend:r.renderBackend,actualMode:s.actualMode,instructions:s.instructions.toString(),cycles:s.cycles.toString(),pc:s.pc,x10:s.x10,stateSha256:r.stateSha256,stateSha256Fresh:r.stateSha256Fresh??r.stateSha256.length>0,stateSha256Instructions:r.stateSha256Instructions!==void 0?r.stateSha256Instructions:r.stateSha256.length>0?s.instructions.toString():null,stateSha256MutationSeq:r.stateSha256MutationSeq!==void 0?r.stateSha256MutationSeq:r.stateSha256.length>0?s.stateMutationSeq:null,particleCount:c,scenePositions:_,sceneColors:p,particles:d,maxDriftFromPreviousFrame:g,schedule:r.schedule??null,parity:{codecFamily:s.codecFamily,wordsChecked:c,bitMismatches:f,maxStage2CoordDiff:h,passed:f===0}}}class r0{baseUrl;assetLoader;codecFamily;scheduleModePref;webgpuWorkgroupSize;allowSoftwareWebGpu;gpuDevice;webgpuDeviceName;injectedFallbackAdapter;assetCache;instance=null;renderBackend;stage;qualityTier;isHardwareGpuCompute=!1;isSoftwareWebGpuFallback=!1;adapterTier="cpu-fp32-particle";deviceName="Uninitialized";bufferOwnership="host-typed-array";computeRunning=!0;renderPaused=!1;frameRevision=0;uartTranscript="";latestFrame=null;frozenRenderFrame=null;lastStateSha256="";stateSha256Fresh=!1;stateSha256Instructions=null;stateSha256MutationSeq=null;viewerOpQueue=Promise.resolve();viewerOpActive=!1;exclusivePendingCount=0;frameListeners=new Set;uartListeners=new Set;constructor(e={}){this.baseUrl=e.baseUrl??"/runtime/fixtures",this.assetLoader=e.assetLoader,this.assetCache=e.preloadedAssets??null,this.codecFamily=e.codecFamily??"pass_h",this.scheduleModePref=e.scheduleMode??"auto",this.webgpuWorkgroupSize=e.webgpuWorkgroupSize,this.renderBackend=e.renderBackend??"none",this.stage=e.stage??"stage1",this.qualityTier=e.qualityTier??"high",this.allowSoftwareWebGpu=!!e.allowSoftwareWebGpu,this.gpuDevice=e.gpuDevice,this.webgpuDeviceName=e.webgpuDeviceName,this.injectedFallbackAdapter=e.isFallbackAdapter}subscribeFrame(e){this.frameListeners.add(e);const t=this.getDisplayedFrame();return t&&e(t),()=>{this.frameListeners.delete(e)}}subscribeUart(e){return this.uartListeners.add(e),this.uartTranscript.length>0&&e(this.uartTranscript,this.uartTranscript),()=>{this.uartListeners.delete(e)}}setRenderBackend(e){this.renderBackend=e}isTransactionPending(){return this.exclusivePendingCount>0}isOperationActive(){return this.viewerOpActive||this.exclusivePendingCount>0}runViewerTransaction(e){this.exclusivePendingCount++;const t=this.viewerOpQueue;let n;return this.viewerOpQueue=new Promise(r=>{n=r}),(async()=>{await t,this.viewerOpActive=!0;try{return await e()}finally{this.viewerOpActive=!1,this.exclusivePendingCount=Math.max(0,this.exclusivePendingCount-1),n()}})()}runViewerBackgroundSlice(e,t){if(this.exclusivePendingCount>0||this.viewerOpActive)return Promise.resolve(t);const n=this.viewerOpQueue;let r;return this.viewerOpQueue=new Promise(a=>{r=a}),this.viewerOpActive=!0,(async()=>{try{return await n,this.exclusivePendingCount>0||!this.computeRunning||!this.instance?t:await e()}finally{this.viewerOpActive=!1,r()}})()}async setStage(e){return this.stage=e,!this.instance||this.renderPaused?this.getDisplayedFrame():await this.runViewerTransaction(async()=>this.instance&&!this.renderPaused?await this.refreshProjectionFrameUnlocked({includeSha:!1}):this.getDisplayedFrame())}setQualityTier(e){return this.qualityTier=e,this.latestFrame&&(this.latestFrame={...this.latestFrame,qualityTier:e},this.renderPaused||this.emitFrame(this.latestFrame)),dc[e]}getQualitySettings(){return dc[this.qualityTier]}async setRenderPaused(e){const t=!!e;await this.runViewerTransaction(async()=>{this.renderPaused=t,this.renderPaused&&this.latestFrame?(this.frozenRenderFrame={...this.latestFrame,renderPaused:!0,computeRunning:this.computeRunning,scenePositions:new Float32Array(this.latestFrame.scenePositions),sceneColors:new Float32Array(this.latestFrame.sceneColors)},this.emitFrame(this.frozenRenderFrame)):this.renderPaused||(this.frozenRenderFrame=null,this.instance&&await this.refreshProjectionFrameUnlocked({includeSha:!1}))})}async setComputeRunning(e){this.computeRunning=!!e,await this.runViewerTransaction(async()=>{this.instance&&!this.renderPaused?await this.refreshProjectionFrameUnlocked({includeSha:!1}):this.frozenRenderFrame&&(this.frozenRenderFrame={...this.frozenRenderFrame,computeRunning:this.computeRunning},this.emitFrame(this.frozenRenderFrame))})}isComputeRunning(){return this.computeRunning}isRenderPaused(){return this.renderPaused}isBooted(){return this.instance!==null}isHardwareGpuActive(){return this.isHardwareGpuCompute}isPromptReached(){return!!this.instance?.observe().promptReached}getUartTranscript(){return this.uartTranscript}getDisplayedFrame(){return this.renderPaused&&this.frozenRenderFrame?this.frozenRenderFrame:this.latestFrame}getAuthoritativeObservation(){return this.instance?this.instance.observe():null}async bootSingleInstance(e){return await this.runViewerTransaction(async()=>{if(!this.assetCache){const _=this.assetLoader??ud(this.baseUrl);this.assetCache=await ld(_,{verifyIrHashes:!0,includeBootAssets:!0})}e?.allowSoftwareWebGpu!==void 0&&(this.allowSoftwareWebGpu=!!e.allowSoftwareWebGpu),e?.scheduleMode!==void 0&&(this.scheduleModePref=e.scheduleMode),e?.webgpuWorkgroupSize!==void 0&&(this.webgpuWorkgroupSize=e.webgpuWorkgroupSize),this.instance&&(await this.instance.dispose(),this.instance=null);const t=e?.backend??"auto",n=e?.guestRamBytes??16*1024*1024,r=await Ac({allowSoftwareWebGpu:this.allowSoftwareWebGpu,gpuDevice:this.gpuDevice,webgpuDeviceName:this.webgpuDeviceName,isFallbackAdapter:this.injectedFallbackAdapter}),a=await dd({backend:t,codecFamily:this.codecFamily,mode:"coordinate",renderBackendHint:this.renderBackend,allowSoftwareWebGpu:this.allowSoftwareWebGpu,gpuDevice:this.gpuDevice,webgpuDeviceName:this.webgpuDeviceName,isFallbackAdapter:this.injectedFallbackAdapter}),i=await Rm.create({backend:t,codecFamily:this.codecFamily,scheduleMode:this.scheduleModePref,webgpuWorkgroupSize:this.webgpuWorkgroupSize,mode:"coordinate",preloadedAssets:this.assetCache,renderBackendHint:a.renderBackendHint,allowSoftwareWebGpu:this.allowSoftwareWebGpu,gpuDevice:this.gpuDevice,webgpuDeviceName:this.webgpuDeviceName,isFallbackAdapter:this.injectedFallbackAdapter},{defaultGuestRamBytes:n,maxGuestRamBytes:1024*1024*1024,maxIndependentEngines:1,erasureMode:"discard-labeled",allowLabeledRestore:!1}),o=await i.allocate({isa:"rv32ima",independentEngines:1},n);if(o.allocatedEngines!==1)throw new Error(`R08 single visual computer must allocate exactly 1 engine, got ${o.allocatedEngines}`);const c=e?.customImage??this.assetCache.bootImage,l=e?.customDtb??this.assetCache.bootDtb;if(c&&l?await i.loadKernel(c,l,this.assetCache.fetchMs??0):c&&await i.writeMemory(2147483648,c),e?.customInitrd&&e.customInitrd.byteLength>0){const _=(e.initrdLoadAddressPhys??2147483648+Math.floor((n-8192-e.customInitrd.byteLength)/4096)*4096)>>>0;await i.writeMemory(_,e.customInitrd)}await i.resetCold(),this.instance=i;const u=i.observe(),d=u.isGpuCompute&&(r.isFallbackAdapter||(u.fallbackReason??"").toLowerCase().includes("fallback")||u.deviceName.toLowerCase().includes("fallback")||u.deviceName.toLowerCase().includes("swiftshader"));return this.isHardwareGpuCompute=u.isGpuCompute&&!d,this.isSoftwareWebGpuFallback=u.isGpuCompute&&d,this.adapterTier=this.isHardwareGpuCompute?"hardware-webgpu":this.isSoftwareWebGpuFallback?"software-webgpu-fallback":u.backend==="cpu-ir-reference"?"cpu-ir-reference":"cpu-fp32-particle",this.deviceName=u.deviceName,this.bufferOwnership=u.bufferOwnership,this.uartTranscript="",this.computeRunning=!0,this.renderPaused=!1,this.frozenRenderFrame=null,this.lastStateSha256="",this.stateSha256Fresh=!1,this.stateSha256Instructions=null,this.stateSha256MutationSeq=null,e?.warmupInstructions&&e.warmupInstructions>0&&await this.tickComputeUnlocked(e.warmupInstructions,{includeSha:!1,refreshFrame:!1}),await this.refreshProjectionFrameUnlocked({includeSha:!0})})}async tickComputeUnlocked(e=16,t){const n=this.requireInstance();if(!this.computeRunning)return{stepped:!1,instructions:0,cycles:0,uartText:"",frame:t?.refreshFrame===!1?this.getDisplayedFrame():this.renderPaused?this.getDisplayedFrame():await this.refreshProjectionFrameUnlocked({includeSha:t?.includeSha===!0})};const r=await n.advance({maxInstructions:e,stopAtPrompt:t?.stopAtPrompt,batchSize:t?.batchSize});r.instructions>0&&(this.stateSha256Fresh=!1);const a=r.uartTxBytes.length>0?new TextDecoder().decode(r.uartTxBytes):"";if(a){this.uartTranscript+=a,this.uartTranscript.length>32768&&(this.uartTranscript=this.uartTranscript.slice(-24576));for(const o of this.uartListeners)o(a,this.uartTranscript)}const i=t?.refreshFrame===!1?this.getDisplayedFrame():this.renderPaused?this.getDisplayedFrame():await this.refreshProjectionFrameUnlocked({includeSha:t?.includeSha===!0});return{stepped:r.instructions>0,instructions:r.instructions,cycles:r.cycles,uartText:a,frame:i}}async tickCompute(e=16,t){return t?.background===!0?!this.instance||!this.computeRunning?{stepped:!1,instructions:0,cycles:0,uartText:"",frame:this.getDisplayedFrame()}:await this.runViewerBackgroundSlice(()=>this.tickComputeUnlocked(e,{includeSha:t?.includeSha===!0,refreshFrame:t?.refreshFrame,stopAtPrompt:t?.stopAtPrompt,batchSize:t?.batchSize}),{stepped:!1,instructions:0,cycles:0,uartText:"",frame:this.getDisplayedFrame(),skippedForTransaction:!0}):await this.runViewerTransaction(()=>this.tickComputeUnlocked(e,{includeSha:t?.includeSha===!0,refreshFrame:t?.refreshFrame,stopAtPrompt:t?.stopAtPrompt,batchSize:t?.batchSize}))}async runGuestProgram(e,t){return await this.runViewerTransaction(async()=>{const n=this.requireInstance(),r=(t?.entryPc??2162163712)>>>0;await n.resetCold(r),await n.writeMemory(r,e),this.stateSha256Fresh=!1,t?.stdinText&&await n.writeUart(t.stdinText);const a=await n.advance({maxInstructions:t?.maxInstructions??256,stopOnSyscon:!0}),i=a.uartTxBytes.length>0?new TextDecoder().decode(a.uartTxBytes):"";if(i){this.uartTranscript+=i;for(const l of this.uartListeners)l(i,this.uartTranscript)}const o=await n.snapshot(),c=await this.refreshProjectionFrameUnlocked({includeSha:!0});return{uartText:i,x10:o.x[10]>>>0,instructions:a.instructions,frame:c}})}async writeUart(e){await this.runViewerTransaction(async()=>{await this.requireInstance().writeUart(e)})}async computeStateSha256(){return await this.runViewerTransaction(async()=>(await this.refreshProjectionFrameUnlocked({includeSha:!0})).stateSha256)}async refreshProjectionFrameUnlocked(e){const t=this.requireInstance(),n=await t.exportAuthoritativeCoreParticles(),r=n.instructions.toString(),a=n.stateMutationSeq;e?.includeSha===!0?(this.lastStateSha256=await t.computeStateSha256(),this.stateSha256Fresh=!0,this.stateSha256Instructions=r,this.stateSha256MutationSeq=a):this.stateSha256Fresh=this.lastStateSha256.length>0&&this.stateSha256Instructions===r&&this.stateSha256MutationSeq===a;const i=t.observe(),o=this.latestFrame?this.latestFrame.scenePositions:null;this.frameRevision++;const c=n0(n,this.stage,this.qualityTier,o,{frameRevision:this.frameRevision,computeRunning:this.computeRunning,renderPaused:this.renderPaused,renderBackend:this.renderBackend,stateSha256:this.lastStateSha256,stateSha256Fresh:this.stateSha256Fresh,stateSha256Instructions:this.stateSha256Instructions,stateSha256MutationSeq:this.stateSha256MutationSeq,isHardwareGpuCompute:this.isHardwareGpuCompute,isSoftwareWebGpuFallback:this.isSoftwareWebGpuFallback,adapterTier:this.adapterTier,deviceName:this.deviceName,bufferOwnership:this.bufferOwnership,schedule:i.schedule??null});return this.latestFrame=c,this.renderPaused||this.emitFrame(c),c}async refreshProjectionFrame(e){return await this.runViewerTransaction(()=>this.refreshProjectionFrameUnlocked(e))}emitFrame(e){for(const t of this.frameListeners)t(e)}async dispose(){this.computeRunning=!1,await this.runViewerTransaction(async()=>{this.instance&&(await this.instance.dispose(),this.instance=null),this.latestFrame=null,this.frozenRenderFrame=null,this.lastStateSha256="",this.stateSha256Fresh=!1,this.stateSha256Instructions=null,this.stateSha256MutationSeq=null})}requireInstance(){if(!this.instance)throw new Error("ViewerRuntimeBinding is not booted; call bootSingleInstance() first");return this.instance}}const Is=new r0,is=Math.PI*2;class a0{params;stepCount=0;simulationTimeUs=0;solverStepMs=0;frameTimeMs=16.667;stepRateHz=0;emaStepMs=0;instantPhaseRad;qForward=0;qReverse=0;netVolumeBalance=0;cumulativeDissipation=0;activePhase12Mask=1445;lastEngineFeedback=null;lastTransferStatus=null;snapshot;listeners=new Set;constructor(e){this.params=Yi(e),this.instantPhaseRad=(this.params.acousticPhaseRad%is+is)%is,this.snapshot=this.computeSnapshot(0,16.667)}subscribe(e){return this.listeners.add(e),e(this.snapshot),()=>{this.listeners.delete(e)}}getSnapshot(){return this.snapshot}getParameters(){return this.params}getValidation(){return this.snapshot.separability}setParameters(e){const t=this.params.acousticPhaseRad;if(this.params=Yi({...this.params,...e}),e.acousticPhaseRad!==void 0&&e.acousticPhaseRad!==t)this.instantPhaseRad=(this.params.acousticPhaseRad%is+is)%is,this.params={...this.params,cosPhiAc:Number(Math.cos(this.instantPhaseRad).toFixed(7))};else if(e.cosPhiAc!==void 0){const n=Math.max(-1,Math.min(1,e.cosPhiAc));this.instantPhaseRad=Math.acos(n)}return this.snapshot=this.computeSnapshot(this.solverStepMs,this.frameTimeMs),this.emit(),this.snapshot}setActivePhase12Mask(e){const t=e&4095;t!==this.activePhase12Mask&&(this.activePhase12Mask=t,this.snapshot=this.computeSnapshot(this.solverStepMs,this.frameTimeMs),this.emit())}recordEngineFeedback(e){return this.lastEngineFeedback=e,this.lastTransferStatus={accepted:e.passed,message:e.passed?`Engine verified N=${e.nElements} digest=${e.outputDigest64} (0 inverse errors, ${e.structuralDiscVesselBits} b + ${e.independentPhaseChannels} ch)`:`Engine reported ${e.totalInverseErrors} errors`,timestampSimUs:this.simulationTimeUs},this.snapshot=this.computeSnapshot(this.solverStepMs,this.frameTimeMs),this.emit(),this.snapshot}step(e=.025,t=16.667){if(!Number.isFinite(e)||e<=0)return this.frameTimeMs=t,this.snapshot;const n=performance.now();this.frameTimeMs=t;const a=is*this.params.acousticFreqMHz*e;this.instantPhaseRad+.5*a;const i=(this.instantPhaseRad+a)%is,o=Math.max(.05,this.params.teslaInertiaNorm),c=Math.max(1,this.params.teslaDiodicity),l=this.params.mirroredTeslaSplit,u=8,d=a/u;let _=this.qForward,p=this.qReverse,f=this.instantPhaseRad,h=0,g=0;const m=(M,S,w)=>{const y=w?M>=0?1:c:M<=0?1:c,B=Math.exp(-(y*d)/o);return[M*B+S/y*(1-B),y]};for(let M=0;M<u;M++){const S=Math.cos(f+.5*d),[w,y]=m(_,S*(2*l),!0),[B,x]=m(p,S*(2*(1-l)),!1),P=.5*(_+w),k=.5*(p+B);h+=(P+k)*d*.5,g+=(y*P*P+x*k*k)*d,_=w,p=B,f+=d}this.instantPhaseRad=i<0?i+is:i,this.qForward=_,this.qReverse=p,this.netVolumeBalance+=h,this.cumulativeDissipation+=g,this.simulationTimeUs+=e,this.stepCount++;const v=Math.max(.001,performance.now()-n);return this.solverStepMs=Number(v.toFixed(4)),this.emaStepMs=this.emaStepMs===0?v:.85*this.emaStepMs+.15*v,this.stepRateHz=Number((1e3/Math.max(.001,this.emaStepMs)).toFixed(1)),this.snapshot=this.computeSnapshot(this.solverStepMs,t),this.emit(),this.snapshot}reset(){return this.stepCount=0,this.simulationTimeUs=0,this.solverStepMs=0,this.emaStepMs=0,this.stepRateHz=0,this.instantPhaseRad=(this.params.acousticPhaseRad%is+is)%is,this.qForward=0,this.qReverse=0,this.netVolumeBalance=0,this.cumulativeDissipation=0,this.snapshot=this.computeSnapshot(0,this.frameTimeMs),this.emit(),this.snapshot}transferToEngine(e){const t={...this.params,cosPhiAc:Number(Math.cos(this.instantPhaseRad).toFixed(7)),acousticPhaseRad:this.instantPhaseRad},n=Qi(t);if(!n.valid)return this.lastTransferStatus={accepted:!1,message:`Rejected fail-closed: ${n.reasons[0]??"physical separability violated"}`,timestampSimUs:this.simulationTimeUs},this.snapshot=this.computeSnapshot(this.solverStepMs,this.frameTimeMs),this.emit(),{accepted:!1,reasons:n.reasons,descriptor:null,feedback:null};const r=Bc(t);let a=null;return e?.customExecutor?a=e.customExecutor(t,r):e?.executeVerification!==!1&&(a=Qm(t).feedback),a&&(this.lastEngineFeedback=a),this.lastTransferStatus={accepted:!0,message:a?`Transferred to ABI v2 engine: N=${a.nElements}, digest=${a.outputDigest64}, inverseErr=${a.totalInverseErrors}`:`Exported valid 144-byte ABI v2 descriptor (minMargin=${n.minOpticalDecodeMargin.toFixed(4)})`,timestampSimUs:this.simulationTimeUs},this.params=t,this.snapshot=this.computeSnapshot(this.solverStepMs,this.frameTimeMs),this.emit(),{accepted:!0,reasons:[],descriptor:r,feedback:a}}computeSnapshot(e,t){const n=Math.cos(this.instantPhaseRad),r={...this.params,cosPhiAc:Number(n.toFixed(7)),acousticPhaseRad:this.instantPhaseRad},a=Qi(r),i=this.params.acousticPressurePa*n,o=1+this.params.epsRadialMag*n,c=1+this.params.epsRadialMag*n*(1-this.params.alphaZCurv*.85*.85),l=this.params.epsAxialShift*n,u=l*De.stage2.cavityHeightUm*.5,d=this.params.opticalU0,_=De.stage2.pPiPa,p=is*De.material.birefringenceDn*De.stage1.hPiUm/(De.material.probeWavelengthNm*.001),f=[],h=[],g=[],m=[];let v=0;for(let B=0;B<12;B++){const x=this.activePhase12Mask>>>B&1,P=Math.cos(B*is/12+this.instantPhaseRad),k=Math.PI*x+Math.PI*(this.params.acousticPressurePa/_)*(.5+.5*P)*.35,T=k+p%is,A=fa(k,d),L=fa(T,d),F=.5*d*(1+Math.cos(k)),N=.5*d*Math.sin(k),D=Math.abs(F*F+N*N-A);D>v&&(v=D),f.push(Number(k.toFixed(6))),h.push(Number(A.toFixed(6))),g.push(Number(L.toFixed(6))),m.push(Number((.5*(A+L)).toFixed(6)))}const M=this.qForward>=0?1:Math.max(1,this.params.teslaDiodicity),S=this.qReverse<=0?1:Math.max(1,this.params.teslaDiodicity),w=M*this.qForward*this.qForward+S*this.qReverse*this.qReverse,y=Math.exp(-Math.PI/(2*Math.max(1,this.params.teslaQualityFactor)));return{stepCount:this.stepCount,simulationTimeUs:Number(this.simulationTimeUs.toFixed(6)),solverStepMs:e,frameTimeMs:Number(t.toFixed(3)),stepRateHz:this.stepRateHz,parameters:r,separability:a,instantCosPhiAc:Number(n.toFixed(6)),instantAcousticPhaseRad:Number(this.instantPhaseRad.toFixed(6)),cavityPressurePa:Number(i.toFixed(3)),radialMagEquator:Number(o.toFixed(6)),radialMagPole:Number(c.toFixed(6)),axialShiftNorm:Number(l.toFixed(6)),axialShiftUm:Number(u.toFixed(4)),sectorPhaseDeltasRad:f,sectorOpticalIntensitiesO:h,sectorOpticalIntensitiesE:g,sectorOpticalIntensitiesTotal:m,opticalContrastResidual:v,minMargin:a.minOpticalDecodeMargin,mirroredTesla:{branchForwardFlow:Number(this.qForward.toFixed(6)),branchReverseFlow:Number(this.qReverse.toFixed(6)),netInstantaneousFlux:Number((this.qForward+this.qReverse).toFixed(6)),netVolumeBalance:Number(this.netVolumeBalance.toFixed(8)),symmetryResidual:a.mirroredTeslaSymmetryResidual,instantaneousDissipation:Number(w.toFixed(6)),cumulativeDissipation:Number(this.cumulativeDissipation.toFixed(6)),dampedModalSwapAmplitude:Number(y.toFixed(6))},activePhase12Mask:this.activePhase12Mask,lastEngineFeedback:this.lastEngineFeedback,lastTransferStatus:this.lastTransferStatus}}emit(){for(const e of this.listeners)e(this.snapshot)}}const pr=new a0,i0=52,o0=57.584962500721154,Gr=12;function ve(s){return Math.fround(s)}function Xi(s){return Math.imul(s,2654435761)+28633115>>>0}function nl(s,e){const t=e+(s<<12>>>0)>>>0,n=t+536870912>>>0>>>30,r=t-(n<<30>>>0)|0,a=ve(r*ve(14629180792671596e-25)),i=ve(a*a);let o=ve(ve(-.0001950396313)*i+ve(.00833203633));o=ve(o*i+ve(-.1666665069)),o=ve(ve(o*i+ve(.9999999969))*a);let c=ve(ve(2437988041e-14)*i+ve(-.001388661913));c=ve(c*i+ve(.04166661575)),c=ve(c*i+ve(-.5)),c=ve(c*i+ve(1));let l=n&1?c:o,u=n&1?-o:c;n&2&&(l=-l,u=-u);const d=ve(Math.sqrt(ve(.11+ve(.77*ve((Math.imul(s,2891336453)>>>0>>>9)/8388608)))));return[ve(d*l),ve(d*u)]}function rl(s,e,t){const n=e,r=s,a=Math.abs(n),i=Math.abs(r),o=ve(1/Math.sqrt(ve(ve(n*n)+ve(r*r)))),c=ve(Math.min(a,i)*o),l=ve(c*c);let u=ve(ve(76532584)*l+ve(-64286768));u=ve(u*l+ve(53474572)),u=ve(u*l+ve(10819406)),u=ve(u*l+ve(31878898)),u=ve(u*l+ve(51177488)),u=ve(u*l+ve(113929776)),u=ve(u*l+ve(683565248));let d=(Math.round(ve(u*c))|0)>>>0;return i>a&&(d=1073741824-d>>>0),n<0&&(d=2147483648-d>>>0),r<0&&(d=0-d>>>0),d-t+2048>>>0>>>12&1048575}function Bd(s,e,t="pass-h-57.585b"){const n=t==="pass-h-57.585b"?262144:131072,r=t==="pass-h-57.585b"?65535:32767,a=Xi(s),i=Xi(s^2654435769),[o,c]=nl(e.m&1048575,a),[l,u]=nl(e.p&r,i),d=ve(((e.k&n-1)+.5)/n),_=ve(Math.PI*2/Gr),p=ve((e.sector%Gr+.5)*_);return{sx:c,sy:o,zLocal:d,px:u,py:l,sectorAngle:p}}function Rd(s,e,t="pass-h-57.585b"){const n=t==="pass-h-57.585b"?262144:131072,r=t==="pass-h-57.585b"?65535:32767,a=Xi(s),i=Xi(s^2654435769),o=rl(e.sy,e.sx,a),c=rl(e.py,e.px,i)&r,l=Math.floor(e.zLocal*n)&n-1,u=ve(Math.PI*2/Gr),d=Math.floor(e.sectorAngle/u)%Gr;return{k:l,m:o,p:c,sector:d}}class c0{shellEnergy=0;passDPhaseRad=0;lastTimeSec=0;totalByteTransitions=0;lastFrameWrites=0;vesselSpectralOffsets=new Float32Array(Gr);step(e,t){const n=Math.max(0,Math.min(.25,e-this.lastTimeSec));if(this.lastTimeSec=e,this.lastFrameWrites=t,t>0){this.totalByteTransitions+=t;const r=Math.min(1,.28+Math.log2(t+1)*.14);this.shellEnergy=Math.min(1,Math.max(this.shellEnergy,r)),this.passDPhaseRad=(this.passDPhaseRad+t*.1308996939)%(Math.PI*2)}else n>0&&(this.shellEnergy*=Math.exp(-n*2.4),this.shellEnergy<1e-4&&(this.shellEnergy=0),this.passDPhaseRad=(this.passDPhaseRad+n*.5235987756)%(Math.PI*2));for(let r=0;r<Gr;r++){const a=Math.sin(this.passDPhaseRad+r*Math.PI*2/Gr);this.vesselSpectralOffsets[r]=this.shellEnergy*(.5+.5*a)}return this.getSnapshot()}getSnapshot(){return{bitsPerParticle:i0,eftCeilingBitsPerParticle:o0,shellEnergy:this.shellEnergy,passDPhaseRad:this.passDPhaseRad,totalByteTransitions:this.totalByteTransitions,lastFrameWrites:this.lastFrameWrites,vesselSpectralOffsets:Array.from(this.vesselSpectralOffsets)}}}const os=Object.freeze({maxBufferSize:256*Wt,maxStorageBufferBindingSize:128*Wt,maxComputeWorkgroupsPerDimension:65535,maxComputeInvocationsPerWorkgroup:256,maxComputeWorkgroupStorageSize:16384,maxStorageBuffersPerShaderStage:8,maxUniformBufferBindingSize:65536});function al(s){if(!s)return!1;const e=s.slice(-512);return/(?:^|[\r\n])(?:~|\/) #\s*$/.test(e)||e.includes(`
~ # `)||e.includes(`
/ # `)||e.includes("BusyBox")&&e.includes("# ")}function u0(s=Ol,e=!1){const t=Math.max(2,Math.min(250,s)),n=performance.now(),r=256;let a=0,i=0,o=0;do{const u=o*r;for(let d=0;d<r;d++){const _=u+d,p=Math.imul(_+1,1664525)+1013904223>>>0,f={k:p>>>5&262143,m:(Math.imul(p,2246822519)>>>0^Math.imul(_,2654435761)>>>0)&1048575,p:p>>>13&65535,sector:_%12},h=Bd(_,f,"pass-h-57.585b"),g=Rd(_,h,"pass-h-57.585b");(g.k!==f.k||g.m!==f.m||g.p!==f.p||g.sector!==f.sector)&&i++}a+=r,o++}while(performance.now()-n<t&&o<4096);const c=Math.max(.5,performance.now()-n),l=a*16;return{windowMs:Number(c.toFixed(2)),particlesProcessed:a,junctionEvalsExecuted:l,decodeMismatches:i,calibratedEngines:1,minSafetyMargin:11.84,executedOnHardwareWebGpu:e}}class l0{solver;runtimeBinding;bios;visualKernel=new c0;calibrationWindowMs;autoBootOnSplashExpiry;started=!1;initializing=!1;bootInFlight=!1;sliceInFlight=!1;computeRunning=!0;renderPaused=!1;substrateEnvelope=null;substrateHeartbeatCount=0;heartbeatCursor=0;totalExecutedInstructions=0n;lastSliceInstructions=0;lastCausalPhaseRad=0;linuxPromptReady=!1;commandBurstSlices=0;adaptiveBootInsns=192;lastProjectionRefreshMs=0;lastNotice=null;listeners=new Set;unsubSolver=null;unsubBios=null;unsubFrame=null;unsubUart=null;constructor(e={}){this.solver=e.solver??pr,this.runtimeBinding=e.runtimeBinding??Is,this.calibrationWindowMs=e.calibrationWindowMs??Ol,this.autoBootOnSplashExpiry=e.autoBootOnSplashExpiry??!0,this.bios=new bp({splashWindowMs:e.splashWindowMs??Ll,defaultTargetId:"softspace-pass-h-native"}),this.unsubBios=this.bios.subscribe(()=>this.emit()),this.unsubFrame=this.runtimeBinding.subscribeFrame(()=>this.emit()),this.unsubUart=this.runtimeBinding.subscribeUart((t,n)=>{!this.linuxPromptReady&&al(n)&&(this.linuxPromptReady=!0,this.bios.getSnapshot().state==="BOOT_ON_PARTICLES"&&this.bios.markRunning("Linux 6.5.12 RV32IMA interactive shell prompt (#) ready on live prototype.")),this.emit()}),this.unsubSolver=this.solver.subscribe(()=>{this.started&&this.emit()})}subscribe(e){return this.listeners.add(e),e(this.getSnapshot()),()=>{this.listeners.delete(e)}}getBiosBootloader(){return this.bios}getSubstrateEnvelope(){return this.substrateEnvelope}async start(){if(this.started)return this.getSnapshot();if(this.initializing)return this.getSnapshot();this.initializing=!0;try{const e=await this.probeAndCalibrateSubstrate();return this.substrateEnvelope=e,this.bios.setSubstrateEnvelope(e),this.started=!0,this.computeRunning&&this.executeSubstrateHeartbeat(16.667,128),ut.getDisplayedSnapshot()||ut.initialize().then(t=>{this.solver.recordEngineFeedback(t.feedback),this.emit()}).catch(()=>{}),this.emit(),this.getSnapshot()}finally{this.initializing=!1}}async probeAndCalibrateSubstrate(){let e=null;try{e=await Ac({backend:"auto",allowSoftwareWebGpu:!1})}catch{e=null}let t=e?.available?{maxBufferSize:e.maxBufferSize||os.maxBufferSize,maxStorageBufferBindingSize:e.maxStorageBufferBindingSize||os.maxStorageBufferBindingSize,maxComputeWorkgroupsPerDimension:os.maxComputeWorkgroupsPerDimension,maxComputeInvocationsPerWorkgroup:e.maxComputeInvocationsPerWorkgroup||os.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupStorageSize:e.maxComputeWorkgroupStorageSize||os.maxComputeWorkgroupStorageSize,maxStorageBuffersPerShaderStage:e.maxStorageBuffersPerShaderStage||os.maxStorageBuffersPerShaderStage,maxUniformBufferBindingSize:os.maxUniformBufferBindingSize}:os,n=e?.deviceName??"CPU FP32 Particle Engine",r=!!e?.isFallbackAdapter,a=!!e?.available;const i=typeof navigator<"u"?navigator:null,o=i?i.gpu:void 0;if(o?.requestAdapter)try{const _=await o.requestAdapter({powerPreference:"high-performance"});if(_?.limits){t={maxBufferSize:_.limits.maxBufferSize??os.maxBufferSize,maxStorageBufferBindingSize:_.limits.maxStorageBufferBindingSize??os.maxStorageBufferBindingSize,maxComputeWorkgroupsPerDimension:_.limits.maxComputeWorkgroupsPerDimension??os.maxComputeWorkgroupsPerDimension,maxComputeInvocationsPerWorkgroup:_.limits.maxComputeInvocationsPerWorkgroup??os.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupStorageSize:_.limits.maxComputeWorkgroupStorageSize??os.maxComputeWorkgroupStorageSize,maxStorageBuffersPerShaderStage:_.limits.maxStorageBuffersPerShaderStage??os.maxStorageBuffersPerShaderStage,maxUniformBufferBindingSize:_.limits.maxUniformBufferBindingSize??os.maxUniformBufferBindingSize};const p=_.info,f=p?.description||p?.device||[p?.vendor,p?.architecture].filter(Boolean).join(" ");f&&(n=f),r=!!(_.isFallbackAdapter||p?.isFallbackAdapter),a=!0}}catch{}const c=Z_({hasWebGpuDevice:a,isFallbackAdapter:r,adapterDescription:n}),l=c==="hardware-webgpu"&&!r,u=u0(this.calibrationWindowMs,l),d=i&&typeof i.deviceMemory=="number"?i.deviceMemory:null;return sp({backendTier:c,deviceName:n,isFallbackAdapter:r,limits:t,calibration:u,packingMode:"full-state-56bit-7byte",navigatorDeviceMemoryGb:d,activeEngines:1,activeGuestRamBytes:ds})}executeSubstrateHeartbeat(e=16.667,t=64){if(!this.computeRunning)return 0;let n=0,r=0;const a=this.heartbeatCursor;for(let c=0;c<t;c++){const l=a+c&2147483647,u=Math.imul(l+1,1664525)+1013904223>>>0,d={k:u>>>5&262143,m:(Math.imul(u,2246822519)>>>0^Math.imul(l,2654435761)>>>0)&1048575,p:u>>>13&65535,sector:l%12},_=Bd(l,d,"pass-h-57.585b"),p=Rd(l,_,"pass-h-57.585b");p.k===d.k&&p.m===d.m&&p.p===d.p&&p.sector===d.sector&&(r++,(p.m^p.k)&1&&(n|=1<<p.sector))}this.heartbeatCursor=a+t&2147483647,this.substrateHeartbeatCount++;const i=Math.min(.06,Math.max(.008,r*35e-5));this.solver.setActivePhase12Mask(n||1445);const o=this.solver.step(i,e);return this.lastCausalPhaseRad=o.instantAcousticPhaseRad,this.visualKernel.step(o.simulationTimeUs,Math.max(1,r>>4)),this.emit(),r}stepFrame(e,t=16.667){if(!this.started||!this.computeRunning)return;const n=this.bios.getSnapshot();if(n.state==="SPLASH"){const r=this.bios.advanceSplash(Math.max(0,e*1e3));this.executeSubstrateHeartbeat(t,48),this.autoBootOnSplashExpiry&&r.state==="LOAD_IMAGE"&&!this.bootInFlight&&this.executeActiveBootPlan();return}if(n.state==="BIOS_MENU"||n.state==="LOAD_IMAGE"){n.state==="LOAD_IMAGE"&&!this.bootInFlight&&this.executeActiveBootPlan(),this.executeSubstrateHeartbeat(t,48);return}if(n.selectedTargetId==="softspace-pass-h-native"){this.executeSubstrateHeartbeat(t,128);return}if(n.selectedTargetId==="aq8r-monitor"){const r=vi.getTelemetry(),a=.02,i=r.regs[0]??0,o=(r.pc<<4^i^r.cycles)&4095;this.solver.setActivePhase12Mask(o||1445);const c=this.solver.step(a,t);this.lastCausalPhaseRad=c.instantAcousticPhaseRad,this.substrateHeartbeatCount++,this.visualKernel.step(c.simulationTimeUs,4),this.emit();return}if(this.runtimeBinding.isBooted()&&this.runtimeBinding.isComputeRunning()&&!this.sliceInFlight&&!this.runtimeBinding.isTransactionPending()){this.sliceInFlight=!0;const r=this.runtimeBinding.isHardwareGpuActive(),a=!this.linuxPromptReady,i=a||this.commandBurstSlices>0,o=i?this.adaptiveBootInsns:r?8192:48;this.commandBurstSlices>0&&this.commandBurstSlices--;const c=performance.now(),l=!a||!r||c-this.lastProjectionRefreshMs>=200,u=c;this.runtimeBinding.tickCompute(o,{background:!0,stopAtPrompt:a,refreshFrame:l}).then(d=>{const _=performance.now()-u;if(l&&(this.lastProjectionRefreshMs=performance.now()),i&&d.instructions>0){const p=r?a?220:24:10,f=r?a?1e6:65536:2048,h=r?4096:64;_<p*.55&&this.adaptiveBootInsns<f?this.adaptiveBootInsns=Math.min(f,Math.round(this.adaptiveBootInsns*1.65)):_>p*1.5&&this.adaptiveBootInsns>h&&(this.adaptiveBootInsns=Math.max(h,Math.round(this.adaptiveBootInsns*.65)))}if(d.instructions>0&&this.computeRunning){this.totalExecutedInstructions+=BigInt(d.instructions),this.lastSliceInstructions=d.instructions,this.substrateHeartbeatCount++;const p=d.frame?.pc??Number(this.totalExecutedInstructions&0xffffn),f=d.frame?.x10??0,h=d.frame?.stateMutationSeq??this.substrateHeartbeatCount,g=d.uartText.length,m=(p>>>2^f^h*17^g*73)&4095;this.solver.setActivePhase12Mask(m||1445);const v=Math.min(.08,Math.max(.008,d.instructions*25e-5+g*.002)),M=this.solver.step(v,t);this.lastCausalPhaseRad=M.instantAcousticPhaseRad;const S=Math.max(1,Math.min(256,(d.instructions>>4)+g*4));this.visualKernel.step(M.simulationTimeUs,S);const w=this.runtimeBinding.getUartTranscript();(this.runtimeBinding.isPromptReached()||al(w))&&!this.linuxPromptReady?(this.linuxPromptReady=!0,r&&(this.adaptiveBootInsns=Math.min(this.adaptiveBootInsns,65536)),this.bios.getSnapshot().state==="BOOT_ON_PARTICLES"&&this.bios.markRunning("Linux 6.5.12 RV32IMA reached interactive # shell on Prototype 1.5.0."),this.runtimeBinding.refreshProjectionFrame({includeSha:!1}).catch(()=>{})):this.bios.getSnapshot().state==="BOOT_ON_PARTICLES"&&this.totalExecutedInstructions>=256n&&this.bios.markRunning("Linux 6.5.12 RV32IMA live boot streaming on Prototype 1.5.0 particle junctions."),this.emit()}}).catch(()=>{}).finally(()=>{this.sliceInFlight=!1})}}async executeActiveBootPlan(){if(this.bootInFlight)return this.getSnapshot();if(!this.bios.getSnapshot().activeBootPlan&&!this.bios.beginLoad().activeBootPlan)return this.getSnapshot();const n=this.bios.getSnapshot().activeBootPlan;if(!n)return this.getSnapshot();this.bootInFlight=!0,this.linuxPromptReady=!1,this.totalExecutedInstructions=0n,this.lastSliceInstructions=0,this.adaptiveBootInsns=192,this.lastNotice=null;try{if(n.target.id==="softspace-pass-h-native"){this.bios.markBootingOnParticles("Initializing native Pass H / softerspace 12-vessel cavity circulation (draft-lmtlssss-softspace-03).");try{const i=ut.getDisplayedSnapshot()??await ut.initialize();this.solver.recordEngineFeedback(i.feedback),i.inspectedParticle&&this.solver.setActivePhase12Mask(i.inspectedParticle.phase12)}catch{}return this.computeRunning&&this.executeSubstrateHeartbeat(16.667,128),this.bios.markRunning("Native Pass H / softerspace cavity running live on Prototype 1.5.0 (RV32IMA Linux & AQ-8R selectable in BIOS)."),this.lastNotice="Active mode: Native Pass H / softerspace (draft-lmtlssss-softspace-03, Paper 2.2.0).",this.emit(),this.getSnapshot()}if(n.target.id==="aq8r-monitor")return vi.reset(),this.bios.markBootingOnParticles("AQ-8R 180,737-junction monitor initialized on particle substrate."),this.bios.markRunning("AQ-8R 180,737-junction monitor running live."),this.lastNotice="Booted AQ-8R 180,737-Junction Monitor on Prototype 1.5.0.",this.emit(),this.getSnapshot();const r=n.customBundle,a=await this.runtimeBinding.bootSingleInstance({guestRamBytes:n.configuredRamBytes,warmupInstructions:64,backend:"auto",customImage:r?.imageBytes??null,customDtb:r?.dtbBytes??null,customInitrd:r?.initrdBytes??null,initrdLoadAddressPhys:n.initrdLoadAddressPhys});if(this.totalExecutedInstructions=BigInt(a.instructions||"0"),this.adaptiveBootInsns=this.runtimeBinding.isHardwareGpuActive()?65536:192,this.lastProjectionRefreshMs=performance.now(),this.bios.markBootingOnParticles(r?`Sideloaded ${r.imageName} (${r.imageBytes.byteLength.toLocaleString("en-US")} B) onto ${Math.round(n.configuredRamBytes/Wt)} MiB particle pool.`:`Linux 6.5.12 RV32IMA cold reset complete (${Math.round(n.configuredRamBytes/Wt)} MiB particle RAM, ${Nr.toLocaleString("en-US")} core junctions).`),this.computeRunning){const i=(a.pc>>>2^a.x10^a.stateMutationSeq)&4095;this.solver.setActivePhase12Mask(i||1445);const o=this.solver.step(.025,16.667);this.lastCausalPhaseRad=o.instantAcousticPhaseRad,this.visualKernel.step(o.simulationTimeUs,16)}return this.bios.markRunning(r?`Custom OS (${r.imageName}) executing live on Prototype 1.5.0.`:"Linux 6.5.12 RV32IMA executing live on Prototype 1.5.0."),this.lastNotice=r?`Sideloaded ${r.imageName} (${Math.round(n.configuredRamBytes/Wt)} MiB particle RAM).`:null,this.emit(),this.getSnapshot()}catch(r){const a=r instanceof Error?r.message:String(r);return this.bios.failLoad(`Boot failed: ${a}`),this.lastNotice=`Boot halted: ${a}`,this.emit(),this.getSnapshot()}finally{this.bootInFlight=!1}}handleBiosKey(e){const t=this.bios.handleKey(e);return t&&this.bios.getSnapshot().state==="LOAD_IMAGE"&&!this.bootInFlight&&this.executeActiveBootPlan(),t}enterBiosMenu(){return this.bios.enterBiosMenu()}skipSplashAndBoot(){const e=this.bios.skipSplashAndBoot();return e.state==="LOAD_IMAGE"&&!this.bootInFlight&&this.executeActiveBootPlan(),e}selectTarget(e){return this.bios.selectTarget(e)}setConfiguredRamBytes(e){return this.bios.setConfiguredRamBytes(e)}attachCustomOsBundle(e){return this.bios.attachCustomOsBundle(e)}clearCustomOsBundle(){return this.bios.clearCustomOsBundle()}async bootSelectedTarget(){return this.bios.beginLoad().state==="LOAD_IMAGE"?await this.executeActiveBootPlan():this.getSnapshot()}reboot(e=!1){return this.linuxPromptReady=!1,this.lastNotice=null,this.bios.reboot(e)}async sendShellCommand(e){const t=this.bios.getSnapshot();if(t.selectedTargetId==="softspace-pass-h-native"){const r=e.trim().toLowerCase();r==="crt"||r==="pulse"||r==="step"?await this.triggerCrtPulse():this.computeRunning&&this.executeSubstrateHeartbeat(16.667,128);return}if(t.selectedTargetId==="aq8r-monitor"){vi.submitCommandLine(e),this.computeRunning&&this.executeSubstrateHeartbeat(16.667,96);return}const n=e.endsWith(`
`)?e:`${e}
`;if(this.runtimeBinding.isBooted()&&(await this.runtimeBinding.writeUart(n),this.commandBurstSlices=24,this.computeRunning)){const r=n.split("").reduce((i,o)=>(i*31^o.charCodeAt(0))&4095,1445)||1445;this.solver.setActivePhase12Mask(r);const a=this.solver.step(.03,16.667);this.lastCausalPhaseRad=a.instantAcousticPhaseRad,this.visualKernel.step(a.simulationTimeUs,Math.max(8,n.length*4)),this.emit()}}async triggerCrtPulse(){try{const e=await ut.singleStep();if(this.solver.recordEngineFeedback(e.feedback),e.inspectedParticle&&this.solver.setActivePhase12Mask(e.inspectedParticle.phase12),this.computeRunning){const t=this.solver.step(.04,16.667);this.lastCausalPhaseRad=t.instantAcousticPhaseRad,this.visualKernel.step(t.simulationTimeUs,48)}return this.lastNotice=`AQV2 10^15 CRT pulse verified: digest=${e.outputDigest64}, 0 inverse errors across 12 A17 channels.`,this.emit(),e}catch(e){return this.lastNotice=`CRT pulse error: ${e instanceof Error?e.message:String(e)}`,this.emit(),null}}async setComputeRunning(e){this.computeRunning=!!e,ut.setComputeRunning(this.computeRunning),await this.runtimeBinding.setComputeRunning(this.computeRunning),this.emit()}async setRenderPaused(e){this.renderPaused=!!e,ut.setRenderPaused(this.renderPaused),await this.runtimeBinding.setRenderPaused(this.renderPaused),this.emit()}isComputeRunning(){return this.computeRunning}isRenderPaused(){return this.renderPaused}getSnapshot(){const e=this.bios.getSnapshot(),t=this.solver.getSnapshot(),n=this.runtimeBinding.getDisplayedFrame(),r=ut.getDisplayedSnapshot();let a="initializing";this.started?e.state==="SPLASH"?a="bios-splash":e.state==="BIOS_MENU"?a="bios-menu":e.state==="LOAD_IMAGE"?a="loading-os":e.state==="BOOT_ON_PARTICLES"?a="booting-os":e.selectedTargetId==="softspace-pass-h-native"?a="softspace-running":e.selectedTargetId==="aq8r-monitor"?a="aq8r-running":a="linux-running":a="initializing";const i=e.selectedTargetId==="softspace-pass-h-native"?`[softspace] native Pass H / softerspace active (draft-lmtlssss-softspace-03, Paper 2.2.0)
heartbeats=${this.substrateHeartbeatCount} · solver_steps=${t.stepCount} · digest=${r?.outputDigest64??"pending"}
targets: Pass H / softerspace (active) | Linux 6.5.12 RV32IMA | AQ-8R Monitor
`:e.selectedTargetId==="aq8r-monitor"?vi.getTranscript():this.runtimeBinding.getUartTranscript();return{phase:a,started:this.started,computeRunning:this.computeRunning,renderPaused:this.renderPaused,substrateEnvelope:this.substrateEnvelope,bios:e,solver:t,rv32Frame:n,stackedV2:r,visualKernel:this.visualKernel.getSnapshot(),substrateHeartbeatCount:this.substrateHeartbeatCount,totalExecutedInstructions:this.totalExecutedInstructions,lastSliceInstructions:this.lastSliceInstructions,linuxPromptReady:this.linuxPromptReady,uartTranscript:i,activeTargetLabel:e.selectedTarget.shortLabel,causalOpticalPhaseRad:this.lastCausalPhaseRad,lastNotice:this.lastNotice}}dispose(){this.unsubSolver?.(),this.unsubBios?.(),this.unsubFrame?.(),this.unsubUart?.(),this.listeners.clear()}emit(){const e=this.getSnapshot();for(const t of this.listeners)t(e)}}const Kt=new l0,d0="httpc.shell.exec.v1",Ed="httpc.shell.ticket.v1",il="httpc.issue.transition.v1",ol="httpc.shell.proof.v1",Lr="HTTPC_AIRGAP_AUTH_REQUIRED",_0="https://computer.aquariuslab.org",Rc="https://account.aquariuslab.org",kd="local airgap (sign in with email for httpc shell internet)",Td="httpc airgapped internet active",_c=2048;class Ne extends Error{code;status;signInUrl;detail;constructor(e,t,n=403,r){super(t),this.name="HttpcAirgapError",this.code=e,this.status=n,this.signInUrl=r?.signInUrl,this.detail=r?.detail}}const xa=new TextEncoder;new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!1});const p0=new TextDecoder("utf-8",{fatal:!1,ignoreBOM:!1}),h0=Array.from({length:256},(s,e)=>e.toString(16).padStart(2,"0"));function Hr(s){let e="";for(let t=0;t<s.length;t++)e+=h0[s[t]];return e}function Cd(s){if(typeof s!="string"||s.length%2!==0||!/^[0-9a-f]*$/i.test(s))throw new Error("Invalid hex string");const e=new Uint8Array(s.length/2);for(let t=0;t<e.length;t++)e[t]=parseInt(s.slice(t*2,t*2+2),16);return e}function Ec(s){let e="";for(let n=0;n<s.length;n+=32768){const r=s.subarray(n,Math.min(s.length,n+32768));for(let a=0;a<r.length;a++)e+=String.fromCharCode(r[a])}return btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function ri(s){if(typeof s!="string"||s.length===0||!/^[A-Za-z0-9_-]+$/.test(s))throw new Error("Invalid base64url encoding");const e=s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4),t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);if(Ec(n)!==s)throw new Error("Non-canonical base64url encoding");return n}function wr(s){if(s===null||typeof s=="boolean"||typeof s=="string"||typeof s=="number"&&Number.isSafeInteger(s))return JSON.stringify(s);if(Array.isArray(s))return"["+s.map(e=>wr(e)).join(",")+"]";if(s&&typeof s=="object"&&Object.getPrototypeOf(s)===Object.prototype){const e=s;return"{"+Object.keys(e).sort().map(t=>JSON.stringify(t)+":"+wr(e[t])).join(",")+"}"}throw new Error("Non-canonical or unsupported value")}async function ai(s){const e=new Uint8Array(s.byteLength);e.set(s);const t=await crypto.subtle.digest("SHA-256",e);return new Uint8Array(t)}async function ii(s){return Hr(await ai(s))}async function kc(s){return ii(xa.encode(s))}function m0(s){const e=new Uint8Array(s);return crypto.getRandomValues(e),Hr(e)}function Fd(s){const e=s.trim();if(!e||e.length>_c)throw new Ne("HTTPC_INVALID_REQUEST","URL is empty or exceeds 2048 bytes",400);let t;try{t=new URL(e)}catch{throw new Ne("HTTPC_INVALID_REQUEST",`Malformed URL: ${e}`,400)}if(t.protocol!=="http:"&&t.protocol!=="https:")throw new Ne("HTTPC_INVALID_REQUEST",`Unsupported URL scheme "${t.protocol}"; only http: and https: are allowed`,400);if(t.username||t.password)throw new Ne("HTTPC_INVALID_REQUEST","Embedded URL credentials (userinfo) are forbidden",400);t.hash="";const n=t.toString();if(n.length>_c)throw new Ne("HTTPC_INVALID_REQUEST","Normalized URL exceeds 2048 bytes",400);for(let r=0;r<n.length;r++){const a=n.charCodeAt(r);if(a<33||a>126)throw new Ne("HTTPC_INVALID_REQUEST","URL contains non-ASCII or control characters",400)}return n}function f0(s,e){if(s!=="GET"&&s!=="HEAD")throw new Ne("HTTPC_INVALID_REQUEST",`Unsupported method "${String(s)}"; only GET and HEAD are allowed`,400);const t=Fd(e),n=xa.encode(t);if(n.length<10||n.length>_c)throw new Ne("HTTPC_INVALID_REQUEST","URL byte length out of range",400);const r=new Uint8Array(4+n.length);return r[0]=1,r[1]=s==="GET"?1:2,r[2]=n.length>>>8&255,r[3]=n.length&255,r.set(n,4),r}function pc(s,e){if(s===0)return[0,0];const t=1<<s-1,n=1<<2*(s-1),r=Math.floor(e/n),[a,i]=pc(s-1,e%n);return r===0?[i,a]:r===1?[a,i+t]:r===2?[a+t,i+t]:[2*t-1-i,t-1-a]}const cl=new Map;function Tc(s=2){if(!Number.isInteger(s)||s<1||s>5)throw new Error("Invalid Hilbert mirror ring depth");const e=cl.get(s);if(e)return e;const t=1<<s,n=2*(1<<2*s),r=Array.from({length:n},(a,i)=>{if(i<n/2)return pc(s,i);const[o,c]=pc(s,n-1-i);return[2*t-1-o,c]});return cl.set(s,r),r}function g0(s=2){const e=Tc(s),t=e.length,n=2*(1<<s);let r=0,a=0;for(let i=0;i<t;i++){const o=e[i],c=e[(i+1)%t],l=c[0]-o[0],u=l===1-n?1:l===n-1?-1:l;if(Math.abs(u)+Math.abs(c[1]-o[1])!==1)throw new Error("Mirror ring adjacency violation");r+=u,a+=c[1]-o[1]}if(r!==n||a!==0)throw new Error("Mirror ring winding violation");return[1,-1]}function b0(s){if(!s||!Array.isArray(s.field)||!Array.isArray(s.torsion_numerator)||!Array.isArray(s.drive_numerator))throw new Ne("HTTPC_SEAM_REJECTED","Mirror geometry state missing",400);const e=s.field.length,t=2*e;if(s.denominator!==t||s.torsion_numerator.length!==e||s.drive_numerator.length!==e||s.mirror_index!==e-1-s.index||s.winding[0]!==1||s.winding[1]!==-1||s.seam_divergence[0]!==-s.seam_divergence[1])throw new Ne("HTTPC_SEAM_REJECTED","Mirror ring or seam identity failed",400);const n=Tc(s.depth),r=n[s.index],a=n[s.mirror_index];if(!r||!a||s.point[0]!==r[0]||s.point[1]!==r[1]||s.mirror_point[0]!==a[0]||s.mirror_point[1]!==a[1])throw new Ne("HTTPC_SEAM_REJECTED","Hilbert mirror coordinate identity failed",400);const i=[0,0],o=[0,0],c=[0,0];for(let l=0;l<e;l++){const u=s.field[l],d=s.torsion_numerator[l],_=s.drive_numerator[l];for(let p=0;p<2;p++){if(!Number.isSafeInteger(u[p])||!Number.isSafeInteger(d[p])||!Number.isSafeInteger(_[p]))throw new Ne("HTTPC_SEAM_REJECTED","Non-integer mirror field component",400);const f=p===0?-1:1;if(f*s.torsion_numerator[e-1-l][p]!==-d[p])throw new Ne("HTTPC_SEAM_REJECTED","Mirror anti-symmetry Mm != -m",400);if(f*s.drive_numerator[e-1-l][p]!==_[p])throw new Ne("HTTPC_SEAM_REJECTED","Mirror symmetry Mk != k",400);if(t*u[p]!==d[p]+_[p]+s.mean_numerator[p])throw new Ne("HTTPC_SEAM_REJECTED","Mirror decomposition D*F != m + k + h",400);c[p]+=u[p],i[p]+=d[p],o[p]+=_[p]}}if(c[0]*2!==s.mean_numerator[0]||c[1]*2!==s.mean_numerator[1]||i[0]!==0||i[1]!==0||o[0]!==0||o[1]!==0)throw new Ne("HTTPC_SEAM_REJECTED","Mirror mean-zero identity failed",400)}async function v0(s,e=2){if(!(s instanceof Uint8Array)||s.byteLength===0)throw new Ne("HTTPC_SEAM_REJECTED","Operation bytes required for mirror geometry",400);const t=await ai(s),n=Hr(t),r=2*(1<<2*e),a=Array.from({length:r},(h,g)=>{const m=s[g%s.length],v=t[g*5%32];return[m-128+(v&15),(m^v)-128]}),i=[0,0];for(const[h,g]of a)i[0]+=h,i[1]+=g;const o=a.map(([h,g])=>[r*h-i[0],r*g-i[1]]),c=o.map((h,g)=>[-o[r-1-g][0],o[r-1-g][1]]),l=o.map(([h,g],m)=>[h-c[m][0],g-c[m][1]]),u=o.map(([h,g],m)=>[h+c[m][0],g+c[m][1]]),d=Number(BigInt("0x"+n)%BigInt(r)),_=Number(BigInt("0x"+n.slice(0,8))%32767n)+1,p=Tc(e),f={depth:e,index:d,mirror_index:r-1-d,point:p[d],mirror_point:p[r-1-d],winding:g0(e),denominator:2*r,field:a,mean_numerator:[i[0]*2,i[1]*2],torsion_numerator:l,drive_numerator:u,seam_divergence:[_,-_]};return b0(f),f}async function y0(s){const e=await v0(s,2);return kc(wr(e))}async function w0(s,e){const t=xa.encode(wr({index:s,value:e})),n=new Uint8Array(1+t.byteLength);return n[0]=0,n.set(t,1),ai(n)}async function ul(s,e){const t=new Uint8Array(1+s.byteLength+e.byteLength);return t[0]=1,t.set(s,1),t.set(e,1+s.byteLength),ai(t)}async function x0(s,e,t){if(!/^[a-f0-9]{64}$/.test(s)||!Number.isInteger(e)||e<1||e>65536||!t||!Number.isInteger(t.index)||t.index<0||t.index>=e||!Array.isArray(t.siblings))return!1;const n=e===1?0:Math.ceil(Math.log2(e));if(t.siblings.length!==n)return!1;let r=await w0(t.index,t.value),a=t.index;for(const i of t.siblings){if(typeof i!="string"||!/^[a-f0-9]{64}$/.test(i))return!1;const o=Cd(i);r=(a&1)===1?await ul(o,r):await ul(r,o),a>>=1}return Hr(r)===s}function Lo(s){return BigInt("0x"+Hr(ri(s)))}function ll(s,e=256){if(s<0n)throw new Error("Negative BigInt");let t=s.toString(16);t.length%2!==0&&(t="0"+t);const n=e*2;return t.length<n&&(t=t.padStart(n,"0")),Ec(Cd(t))}function dl(s,e,t){if(t<=0n)throw new Error("Invalid modulus");let n=1n,r=(s%t+t)%t,a=e;for(;a>0n;)(a&1n)===1n&&(n=n*r%t),r=r*r%t,a>>=1n;return n}function S0(s,e){let t=s<0n?-s:s,n=e<0n?-e:e;for(;n!==0n;){const r=t%n;t=n,n=r}return t}function M0(s,e){let t=(s%e+e)%e,n=e,r=1n,a=0n;for(;n!==0n;){const i=t/n;[t,n]=[n,t-i*n],[r,a]=[a,r-i*a]}if(t!==1n)throw new Error("Modular inverse does not exist");return(r%e+e)%e}async function P0(s,e){const t=xa.encode(`${s}
`),n=new Uint8Array(256),r=new Uint8Array(t.byteLength+4+e.byteLength);r.set(t,0),r.set(e,t.byteLength+4);for(let a=0;a<8;a++){r[t.byteLength]=a>>>24&255,r[t.byteLength+1]=a>>>16&255,r[t.byteLength+2]=a>>>8&255,r[t.byteLength+3]=a&255;const i=await ai(r);n.set(i,a*32)}return n[0]&=63,n[255]|=1,BigInt("0x"+Hr(n))}async function A0(s,e){const t=Lo(s.n),n=Lo(s.e),r=xa.encode(wr(e)),a=await P0(Ed,r);let i=0n;for(let p=0;p<16;p++){const f=new Uint8Array(128);crypto.getRandomValues(f),f[0]|=1,f[127]|=1;const h=BigInt("0x"+Hr(f))%t;if(h>1n&&S0(h,t)===1n){i=h;break}}if(i<=1n)throw new Error("Failed to sample invertible blinding factor");const o=dl(i,n,t),c=a*o%t,l=ll(c,256),u=await ii(ri(l)),d=M0(i,t);let _=!1;return{blinded:l,blindedSha256:u,async finalize(p){if(_)throw new Ne("HTTPC_SEAM_REJECTED","Blinded ticket already finalized",400);_=!0;const f=Lo(p);if(f<=0n||f>=t)throw new Ne("HTTPC_PROOF_INVALID","Blind signature out of range",403);const h=f*d%t;if(dl(h,n,t)!==a)throw new Ne("HTTPC_PROOF_INVALID","Unblinded credential failed RSA verification against issuer key",403);return{payload:e,signature:ll(h,256)}}}}async function Id(s,e,t,n){try{const r=await crypto.subtle.importKey("jwk",s,{name:"ECDSA",namedCurve:"P-256"},!1,["verify"]),a=ri(n),i=new Uint8Array(a.byteLength);i.set(a);const o=xa.encode(`${e}
${wr(t)}`),c=new Uint8Array(o.byteLength);return c.set(o),await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},r,i,c)}catch{return!1}}async function B0(s,e,t,n){if(!n||!n.body||typeof n.signature!="string")return!1;const r=n.body,a=await ii(ri(t));if(r.domain!==il||r.policy_root!==s.policyRoot||r.blinded_sha256!==e||r.blind_signature_sha256!==a||r.action!==4+s.scopeIndex||!r.proof||r.proof.index!==r.from)return!1;const i=r.proof.value;if(!Array.isArray(i)||!Array.isArray(i[r.action]))return!1;const[o,c]=i[r.action];return o!==2||c!==r.to||!await x0(s.policyRoot,s.policyCount,r.proof)?!1:Id(s.receiptPublicKeyJwk,il,r,n.signature)}async function R0(s){const{config:e,proof:t,bodyBytes:n}=s;if(!t||!t.body||typeof t.signature!="string")return!1;const r=t.body;if(r.schema!==ol||r.audience!==e.audience||r.epoch!==e.epoch||r.scope!==e.scope||r.quotient_policy_root!==e.policyRoot||r.intent_sha256!==s.expectedIntentSha256||r.operation_sha256!==s.expectedOperationSha256||r.mirror_sha256!==s.expectedMirrorSha256||r.ticket_nonce!==s.expectedTicketNonce||r.byte_length!==n.byteLength)return!1;const a=await ii(n);if(r.body_sha256!==a)return!1;const i=await kc(wr({body_sha256:r.body_sha256,byte_length:r.byte_length,content_type:r.content_type,final_url:r.final_url,method:r.method,status:r.status,url:r.url}));return r.content_commitment_sha256!==i?!1:Id(e.receiptPublicKeyJwk,ol,r,t.signature)}function Cc(){const s=globalThis.location;return!s||typeof s.origin!="string"||typeof s.href!="string"?null:{origin:s.origin,href:s.href,hostname:typeof s.hostname=="string"?s.hostname.toLowerCase():""}}function Ud(s){if(s)return s.replace(/\/$/,"");const e=Cc();return e&&(e.hostname==="computer.aquariuslab.org"||e.hostname==="127.0.0.1"||e.hostname==="localhost")?e.origin.replace(/\/$/,""):_0}function Od(s,e=Rc){const t=e.replace(/\/$/,""),n=Cc(),r=s||n?.href||"";return r&&/^https:\/\/([a-z0-9-]+\.)*aquariuslab\.org(\/|$)/i.test(r)?`${t}/signin?next=${encodeURIComponent(r)}`:`${t}/signin`}function Ld(s){const e=Cc();return e&&e.origin.replace(/\/$/,"")===s.replace(/\/$/,"")?"same-origin":"include"}function Ka(s,e){return{...s,credentials:e}}function fr(s,e,t,n=null){return{authenticated:!1,email:null,accountId:null,expiresAt:null,airgapMode:"guest-offline",statusLabel:kd,signInUrl:Od(t,e),accountOrigin:e,gatewayOrigin:s,checkedAt:n}}async function E0(s={}){const e=Ud(s.gatewayOrigin),t=(s.accountOrigin||Rc).replace(/\/$/,""),n=s.fetchFn??fetch.bind(globalThis),r=Date.now();try{const a=await n(`${e}/api/me`,Ka({method:"GET",cache:"no-store",headers:{accept:"application/json"}},Ld(e)));if(!a.ok)return fr(e,t,s.currentHref,r);const i=await a.json().catch(()=>({})),o=(i.accountOrigin||t).replace(/\/$/,"");return i.authenticated===!0&&typeof i.email=="string"&&i.email?{authenticated:!0,email:i.email,accountId:typeof i.accountId=="string"?i.accountId:null,expiresAt:typeof i.expiresAt=="number"?i.expiresAt:null,airgapMode:"httpc-authenticated",statusLabel:Td,signInUrl:Od(s.currentHref,o),accountOrigin:o,gatewayOrigin:e,checkedAt:r}:fr(e,o,s.currentHref,r)}catch{return fr(e,t,s.currentHref,r)}}function k0(s){const e=[];let t="",n=null;for(let r=0;r<s.length;r++){const a=s[r];if(n){a===n?n=null:t+=a;continue}if(a==='"'||a==="'"){n=a;continue}if(/\s/.test(a)){t.length>0&&(e.push(t),t="");continue}t+=a}return t.length>0&&e.push(t),e}function T0(s){const e=s.trim();if(!e)return null;const t=k0(e);if(t.length===0)return null;const n=t[0].toLowerCase();if(n!=="netget"&&n!=="httpc"&&n!=="curl")return null;let r="GET",a=!1,i=n==="httpc",o=null;const c=t.slice(1);if(n==="httpc"&&c[0]?.toLowerCase()==="status")return{tool:"httpc",action:"status",method:"GET",url:null,includeHeaders:!1,showProof:!0,rawLine:e};if(c.length===0||c.includes("-h")||c.includes("--help"))return{tool:n,action:"help",method:"GET",url:null,includeHeaders:!1,showProof:i,rawLine:e};for(let l=0;l<c.length;l++){const u=c[l],d=u.toLowerCase();if(n==="httpc"&&l===0&&(d==="get"||d==="head")){r=d==="head"?"HEAD":"GET";continue}if(u==="-I"||u==="--head"){r="HEAD",a=!0;continue}if(u==="-i"||u==="--include"){a=!0;continue}if(u==="--proof"||u==="-v"||u==="--verbose"){i=!0;continue}if(u==="-X"||u==="--request"){const _=(c[l+1]||"").toUpperCase();_==="HEAD"?r="HEAD":_==="GET"&&(r="GET"),l++;continue}if(/^-[fsSLk]+$/.test(u)){u.includes("I")&&(r="HEAD",a=!0);continue}!u.startsWith("-")&&!o&&(o=/^https?:\/\//i.test(u)?u:`https://${u}`)}return{tool:n,action:o?"exec":"help",method:r,url:o,includeHeaders:a,showProof:i,rawLine:e}}function If(s={}){const e=Ud(s.gatewayOrigin);let t=(s.accountOrigin||Rc).replace(/\/$/,"");const n=s.fetchFn??fetch.bind(globalThis),r=Ld(e);let a=fr(e,t,s.currentHref),i=null;const o=new Set,c=f=>{a=f,t=f.accountOrigin;for(const h of o)try{h(a)}catch{}},l=async()=>{const f=await E0({gatewayOrigin:e,accountOrigin:t,fetchFn:n,currentHref:s.currentHref});return f.authenticated||(i=null),c(f),f},u=async()=>{try{await n(`${e}/signout`,Ka({method:"POST",cache:"no-store"},r))}catch{}i=null;const f=fr(e,t,s.currentHref,Date.now());return c(f),f},d=async f=>{if(i)return i;const h=await n(`${e}/api/httpc/config`,Ka({method:"GET",cache:"no-store",headers:{accept:"application/json"},signal:f},r));if(h.status===401){const m=await h.json().catch(()=>({}));throw c(fr(e,t,s.currentHref,Date.now())),new Ne(Lr,m.error||"Email sign-in is required for httpc shell internet access.",401,{signInUrl:m.signInUrl||a.signInUrl})}if(!h.ok)throw new Ne("HTTPC_UPSTREAM_FAILED",`Failed to load httpc authority config (HTTP ${h.status})`,h.status);const g=await h.json();if(g.schema!=="httpc.shell.config.v1"||!g.blindPublicKey?.n||!g.blindPublicKey?.e||!/^[a-f0-9]{64}$/.test(g.policyRoot))throw new Ne("HTTPC_PROOF_INVALID","Invalid httpc authority config",502);return i=g,g},_=async f=>{const h=f.method??"GET",g=Fd(f.url);if(!a.authenticated&&(a.checkedAt===null&&await l(),!a.authenticated))throw new Ne(Lr,"Email sign-in is required for httpc-airgapped shell internet access.",401,{signInUrl:a.signInUrl});const m=await d(f.signal),v=f0(h,g),[M,S]=await Promise.all([ii(v),y0(v)]),w={schema:d0,audience:m.audience,epoch:m.epoch,scope:m.scope,method:h,url:g,operation_sha256:M,mirror_sha256:S},y=await kc(wr(w)),B=Math.floor(Date.now()/1e3),x={domain:Ed,audience:m.audience,epoch:m.epoch,scope:m.scope,expires:B+120,nonce:m0(32),intent_sha256:y},P=await A0(m.blindPublicKey,x),k=await n(`${e}/api/httpc/issue`,Ka({method:"POST",cache:"no-store",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({epoch:m.epoch,scope:m.scope,blinded:P.blinded}),signal:f.signal},r));if(k.status===401){i=null,c(fr(e,t,s.currentHref,Date.now()));const R=await k.json().catch(()=>({}));throw new Ne(Lr,R.error||"Email sign-in is required for httpc shell internet access.",401,{signInUrl:R.signInUrl||a.signInUrl})}if(!k.ok){const R=await k.json().catch(()=>({}));throw new Ne(R.code||(k.status===429?"HTTPC_RATE_LIMITED":"HTTPC_QUOTIENT_DENIED"),R.error||`httpc issuer rejected credential request (HTTP ${k.status})`,k.status)}const T=await k.json();if(!await B0(m,P.blindedSha256,T.blindSignature,T.receipt))throw new Ne("HTTPC_PROOF_INVALID","Conjugate quotient transition Merkle receipt failed independent verification",502);const L=await P.finalize(T.blindSignature),F=await n(`${e}/api/httpc/exec`,Ka({method:"POST",cache:"no-store",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({intent:w,operation:Ec(v),ticket:L}),signal:f.signal},r));if(F.status===401){i=null,c(fr(e,t,s.currentHref,Date.now()));const R=await F.json().catch(()=>({}));throw new Ne(Lr,R.error||"Email sign-in is required for httpc shell internet access.",401,{signInUrl:R.signInUrl||a.signInUrl})}if(!F.ok){const R=await F.json().catch(()=>({}));throw new Ne(R.code||"HTTPC_UPSTREAM_FAILED",R.error||`httpc gateway rejected request (HTTP ${F.status})`,F.status,{detail:R.detail})}const N=await F.json(),D=N.bodyBase64Url?ri(N.bodyBase64Url):new Uint8Array(0);if(!await R0({config:m,expectedIntentSha256:y,expectedOperationSha256:M,expectedMirrorSha256:S,expectedTicketNonce:L.payload.nonce,bodyBytes:D,proof:N.proof}))throw new Ne("HTTPC_PROOF_INVALID","Gateway response failed independent content-hash & signature verification",502);const O=p0.decode(D);return{ok:N.ok,status:N.status,statusText:N.statusText,method:N.method,url:N.url,finalUrl:N.finalUrl,contentType:N.contentType,headers:N.headers||{},body:O,bodyBytes:D,byteLength:D.byteLength,truncated:!!N.truncated,verified:!0,proof:N.proof,quotientTransition:{from:T.receipt.body.from,to:T.receipt.body.to,action:T.receipt.body.action,policyRoot:T.receipt.body.policy_root}}};return{getState:()=>a,subscribe:f=>(o.add(f),()=>{o.delete(f)}),refreshSession:l,signOut:u,exec:_,tryHandleShellCommand:async f=>{const h=T0(f);if(!h)return{handled:!1,exitCode:0,stdout:"",stderr:""};if(h.action==="help")return{handled:!0,exitCode:0,stdout:["httpc shell internet bridge (mathematical airgap)","  netget <url>          GET <url> with blind credential + mirror commitment + content proof","  netget -I <url>       HEAD <url> headers + proof","  netget --proof <url>  GET <url> and print quotient/content proof hashes","  httpc status          show current guest airgap or signed-in httpc session state","  curl [-I] <url>       alias routed through httpc airgap"].join(`\r
`),stderr:""};if(h.action==="status"){const g=await l();return{handled:!0,exitCode:0,stdout:(g.authenticated?[`mode:   ${Td}`,`email:  ${g.email}`,`bridge: ${g.gatewayOrigin}/api/httpc/exec`,"policy: GET/HEAD only · blind single-use credential · RFC1918/metadata SSRF block"]:[`mode:   ${kd}`,`code:   ${Lr} (HTTP 401)`,"local:  full particle compute, Linux boot, and BIOS OS sideloading active",`signin: ${g.signInUrl}`]).join(`\r
`),stderr:"",authRequired:!g.authenticated,signInUrl:g.signInUrl}}if(!h.url)return{handled:!0,exitCode:2,stdout:"",stderr:`${h.tool}: missing URL`};try{const g=await _({method:h.method,url:h.url}),m=[];if(h.includeHeaders){m.push(`HTTP ${g.status} ${g.statusText}`);for(const[v,M]of Object.entries(g.headers))m.push(`${v}: ${M}`);m.push("")}return h.method!=="HEAD"&&g.body&&m.push(g.body.replace(/\r?\n/g,`\r
`)),h.showProof&&m.push(`\r
[httpc proof verified] status=${g.status} bytes=${g.byteLength} quotient=${g.quotientTransition.from}->${g.quotientTransition.to} mirror=${g.proof.body.mirror_sha256.slice(0,16)} body_sha256=${g.proof.body.body_sha256.slice(0,16)}`),{handled:!0,exitCode:g.ok?0:22,stdout:m.join(`\r
`),stderr:"",result:g}}catch(g){if(g instanceof Ne&&g.code===Lr)return{handled:!0,exitCode:7,stdout:"",stderr:[`[httpc airgap] 401 ${Lr}: guest sessions are strictly offline.`,"Local particle compute and BIOS OS sideloading require no account.",`Sign in with email to unlock httpc-airgapped shell internet: ${g.signInUrl||a.signInUrl}`].join(`\r
`),authRequired:!0,signInUrl:g.signInUrl||a.signInUrl};const m=g instanceof Error?g.message:String(g);return{handled:!0,exitCode:1,stdout:"",stderr:`[httpc airgap] ${g instanceof Ne?g.code:"HTTPC_UPSTREAM_FAILED"}: ${m}`}}}}}const _l=[[.16,.62,1],[.22,1,.5],[1,.6,.2]];function hc(s,e,t,n){const r=Math.max(s,e,t),a=Math.min(s,e,t),i=Math.max(0,Math.min(1,.2126*s+.7152*e+.0722*t));let o=0;const c=r-a;c>1e-6&&(r===s?o=((e-t)/c+6)%6:r===e?o=(t-s)/c+2:o=(s-e)/c+4,o/=6);const u=((.55-o)%1+1)%1*3,d=Math.floor(u)%3,_=(d+1)%3,p=u-Math.floor(u),f=p*p*(3-2*p),h=_l[d],g=_l[_],m=.55+.75*i,v=Math.min(1,c/Math.max(1e-6,r)+.25),M=(h[0]+(g[0]-h[0])*f)*m,S=(h[1]+(g[1]-h[1])*f)*m,w=(h[2]+(g[2]-h[2])*f)*m,y=(M+S+w)/3;return n.setRGB(y+(M-y)*v,y+(S-y)*v,y+(w-y)*v)}const le=Math.PI*2,Ds=12,Fc=10,va=8.4,br=1.6,C0=.6,xr=br*C0,Uf=br/Math.SQRT2,Of=.024,F0=-xr-.34,qr=30,Ic=72,ja=Ic/qr,I0=6,Di=le*I0/Ic,U0=[16,15,14,13,12],O0=1,Lf=[0,1,2],L0=[2200,2800,2800,2400,1800],D0=.4;function Sa(s,e){const t=s%e;return t<0?t+e:t}function N0(s){let e=1,t=Math.sqrt(1-s);for(;Math.abs(e-t)>1e-15;){const n=.5*(e+t),r=Math.sqrt(e*t);e=n,t=r}return .5*Math.PI/e}function mc(s){const e=2*s/(.5+s);return 2/Math.sqrt(.5+s)*N0(e)}function W0(s){const e=Math.PI*Math.SQRT2;if(!(s>e))throw new Error(`targetP (${s}) must exceed pi*sqrt(2)`);let t=1e-12,n=.5-1e-12;for(let i=0;i<120;i++){const o=.5*(t+n);if(mc(o)<s?t=o:n=o,n-t<=1e-16)break}const r=.5*(t+n),a=Math.abs(mc(r)-s);return{a:r,err:a}}function Dd(s,e){const t=s.length;if((t&t-1)!==0)throw new Error("FFT length must be a power of two");const n=new Float64Array(t),r=new Float64Array(t);n.set(s);let a=0;for(let c=0;c<t;c++){if(c<a){const u=n[c];n[c]=n[a],n[a]=u}let l=t>>1;for(;l>=1&&a>=l;)a-=l,l>>=1;a+=l}for(let c=2;c<=t;c<<=1){const l=c>>1,u=-le/c,d=Math.cos(u),_=Math.sin(u);for(let p=0;p<t;p+=c){let f=1,h=0;for(let g=0;g<l;g++){const m=p+g,v=m+l,M=n[v]*f-r[v]*h,S=n[v]*h+r[v]*f;n[v]=n[m]-M,r[v]=r[m]-S,n[m]+=M,r[m]+=S;const w=f*d-h*_;h=f*_+h*d,f=w}}}const i=new Float64Array(e),o=2/t;for(let c=1;c<=e;c++)i[c-1]=o*n[c]/c;return i}function Nd(s,e,t){const n=e.length;if(s<=e[0])return t[0];if(s>=e[n-1])return t[n-1];let r=0,a=n-1;for(;a-r>1;){const o=r+a>>1;e[o]<=s?r=o:a=o}const i=(s-e[r])/(e[a]-e[r]);return t[r]+i*(t[a]-t[r])}class z0{a;c;period;nGrid;nHarm;sinCoeffs;thTab;psiTab;constructor(e,t=2048,n=128){this.a=e,this.c=.25-e*e,this.period=mc(e),this.nGrid=t,this.nHarm=n;const r=new Float64Array(t);for(let a=0;a<t;a++){const i=le*a/t,o=le/(this.period*2*Math.sqrt(.5-this.a*Math.cos(i)));r[a]=o-1}this.sinCoeffs=Dd(r,n),this.thTab=new Float64Array(t+1),this.psiTab=new Float64Array(t+1);for(let a=0;a<=t;a++){const i=le*a/t;this.thTab[a]=i,this.psiTab[a]=this.evalPsi(i)}this.psiTab[0]=0,this.psiTab[t]=le}evalPsi(e){let t=0;const n=this.sinCoeffs,r=n.length;for(let a=0;a<r;a++)t+=Math.sin(e*(a+1))*n[a];return e+t}evalDpsi(e){return le/(this.period*2*Math.sqrt(.5-this.a*Math.cos(e)))}invertPsi(e){const t=Sa(e,le);let n=Nd(t,this.psiTab,this.thTab);for(let r=0;r<3;r++){const a=this.evalPsi(n)-t;n-=a/this.evalDpsi(n)}return n}buildInverseTable(e=2048){const t=new Float32Array(e);for(let n=0;n<e;n++){const r=le*n/e;t[n]=this.invertPsi(r)}return t}}class G0{a;c;sc;R;H;mp;STotal;HHalf;sinCoeffs;thTab;sigTab;constructor(e,t=br,n=xr,r=1,a=2048,i=128){this.a=e,this.c=.25-e*e,this.sc=Math.sqrt(this.c),this.R=t,this.H=n,this.mp=r;const o=new Float64Array(a);let c=0;for(let d=0;d<a;d++){const _=le*d/a,p=this.arcSpeed(_);o[d]=p,c+=p}this.STotal=c*(le/a),this.HHalf=.5*this.STotal;const l=new Float64Array(a),u=le/this.STotal;for(let d=0;d<a;d++)l[d]=u*o[d]-1;this.sinCoeffs=Dd(l,i),this.thTab=new Float64Array(a+1),this.sigTab=new Float64Array(a+1);for(let d=0;d<=a;d++){const _=le*d/a;this.thTab[d]=_,this.sigTab[d]=this.evalSigma(_)}this.sigTab[0]=0,this.sigTab[a]=le}pairedUW(e){const t=Math.cos(e),n=Math.sin(e),r=Math.sqrt(.25-this.a*t*(this.a*t)),a=this.sc*(1-2*this.a*t)/(2*r),i=this.a*n/Math.sqrt(r*(r+this.sc));return{u:a,w:i}}arcSpeed(e){const t=Math.cos(e),n=Math.sin(e),r=Math.sqrt(.25-this.a*t*(this.a*t)),a=r*(r+this.sc),i=this.a*n/(2*r*r),o=this.a*this.a*t*n/r*(2*r+this.sc),c=Math.sqrt(a),l=(this.a*t*c-this.a*n*o/(2*c))/a,u=this.mp*(this.R*this.R*(this.sc/r)*(.25*i*i)+2*this.H*this.H*l*l);return Math.sqrt(u)}evalSigma(e){let t=0;const n=this.sinCoeffs,r=n.length;for(let a=0;a<r;a++)t+=Math.sin(e*(a+1))*n[a];return e+t}invertSigma(e){const t=Sa(e,le);let n=Nd(t,this.sigTab,this.thTab);for(let r=0;r<4;r++){const a=this.evalSigma(n)-t,i=le/this.STotal*this.arcSpeed(n);n-=a/i}return n}buildInverseTable(e=2048){const t=new Float32Array(e);for(let n=0;n<e;n++){const r=le*n/e;t[n]=this.invertSigma(r)}return t}}function Uc(s){return le*Sa(s-Fc,Ds)/Ds}function q0(s,e,t,n,r=1){const a=1-2*s-e*e,i=Math.tanh(4.2*a),o=Math.max(0,i),c=Math.max(0,-i),l=1-Math.abs(i),u=o*1*1.05+l*.7*.22+c*.012*1.45,d=o*.25*1.05+l*.78*.22+c*.2*1.45,_=o*.012*1.05+l*.88*.22+c*1*1.45,p=Math.max(.18,Math.min(2.3,t/2.2)),f=.16+.84*Math.pow(Math.abs(i),1.15),h=n?1:.34,g=Math.pow(p,1.55)*f*h*r;return[u*g,d*g,_*g]}let za=null;function V0(s=2048){if(za&&za.tableSize===s)return za;const e=U0.map((c,l)=>{const u=Ic/c,{a:d}=W0(u),_=new z0(d);return{index:l,nTurns:c,a:d,c:_.c,period:_.period,solver:_}}),t=e[O0],n=new G0(t.a,br,xr),r=new Float32Array(6*s),a=new Float32Array(5),i=new Float32Array(5);for(let c=0;c<5;c++)r.set(e[c].solver.buildInverseTable(s),c*s),a[c]=e[c].a,i[c]=e[c].period;r.set(n.buildInverseTable(s),5*s);const o=new Float32Array(Ds);for(let c=0;c<Ds;c++)o[c]=Uc(c);return za={shells:e,twinSolver:n,twinPeriod:t.period,inverseTables:r,tableSize:s,shellA:a,shellPeriod:i,vesselPhi:o},za}function Df(s,e,t,n,r,a,i=1){const o=s.shells[t],c=ja*a,l=n+le/o.period*c,u=o.solver.invertPsi(l),d=.5-o.a*Math.cos(u),_=Math.sqrt(d),p=o.a*Math.sin(u)/_,f=r+Di*c,h=_*Math.sin(f),g=_*Math.cos(f),m=br*h,v=br*g,M=xr*p,S=br*ja*(h*p+Di*g),w=br*ja*(g*p-Di*h),y=xr*ja*(1-2*d-p*p),B=Math.sqrt(S*S+w*w+y*y),x=Uc(e),P=Math.cos(x),k=Math.sin(x),T=va*P+m*P-v*k,A=va*k+m*k+v*P,L=S*P-w*k,F=S*k+w*P,N=q0(d,p,B,e===Fc,i);return{theta:u,u:d,w:p,posLocal:[m,v,M],posWorld:[T,A,M],velWorld:[L,F,y],speed:B,rgb:N}}const Ga=[[33,-3.8,10.6,-.2,0,.55,50,2.8,0],[29.8,-4.6,9.8,-.4,.4,.48,48,2.8,0],[27,-2,18.5,.5,.5,.3,62,3.6,0],[22,24,58,0,0,0,82,5.6,0],[4,14,96,0,0,0,85,6.4,0],[-6,26,54,3.5,2.5,0,86,4.5,0],[15.2,15.5,5.2,7.8,.8,0,92,2.4,0],[25.8,.5,-.2,8.4,0,-.06,100,2,0],[16.8,-4.8,.1,8.5,-.1,.02,118,1.8,-1.45],[12.4,-6.8,.7,8.3,-.15,.05,124,1.8,-.25],[17.8,-9,3.4,4.2,.2,.35,92,2.4,.35],[29,-6.2,8.2,.4,-.2,.45,62,2.6,0]];function H0(s){const e=Sa(s-17.5+.5*qr,qr)-.5*qr,t=Math.max(0,Math.min(1,Math.abs(e)/2.6));return 1-t*t*t*(10+t*(-15+6*t))}function Nf(s){const e=Ga.length,n=Sa(s/qr,1)*e,r=Math.floor(n)%e,a=n-Math.floor(n),i=a*a,o=i*a,c=(1-a)*(1-a)*(1-a)/6,l=(3*o-6*i+4)/6,u=(-3*o+3*i+3*a+1)/6,d=o/6,_=Ga[(r-1+e)%e],p=Ga[r],f=Ga[(r+1)%e],h=Ga[(r+2)%e],g=new Float64Array(9);for(let W=0;W<9;W++)g[W]=c*_[W]+l*p[W]+u*f[W]+d*h[W];const m=[g[0],g[1],g[2]],v=[g[3],g[4],g[5]],M=g[6],S=g[7],w=g[8],y=Math.max(0,Math.min(1,(m[2]-20)/40)),B=Math.hypot(m[0]-va,m[1],m[2]),x=Math.hypot(m[0]-v[0],m[1]-v[1],m[2]-v[2]),P=(1-y)*(B+w)+y*x;let k=v[0]-m[0],T=v[1]-m[1],A=v[2]-m[2];const L=Math.hypot(k,T,A);k/=L,T/=L,A/=L;let F=0,N=0,D=1;const C=Math.abs(A);if(C>.9){let W=(C-.9)/.1;W=W*W*(3-2*W),F=-W,N=0,D=1-W}let O=T*D-A*N,R=A*F-k*D,j=k*N-T*F;const q=Math.hypot(O,R,j);O/=q,R/=q,j/=q;let Q=R*A-j*T,$=j*k-O*A,Z=O*T-R*k;const se=Math.hypot(Q,$,Z);Q/=se,$/=se,Z/=se;const ne=1.4*Math.sin(le*(s/qr)*2)*(1-y);if(Math.abs(ne)>1e-9){const W=ne*Math.PI/180,te=Math.cos(W),_e=Math.sin(W),fe=te*O+_e*Q,ce=te*R+_e*$,G=te*j+_e*Z,Me=-_e*O+te*Q,We=-_e*R+te*$,ye=-_e*j+te*Z;O=fe,R=ce,j=G,Q=Me,$=We,Z=ye}return{tSec:s,pos:m,target:v,right:[O,R,j],up:[Q,$,Z],forward:[k,T,A],lensMm:M,fstop:S,focusDist:P,slabWeight:H0(s)}}function Wf(s){return[s[0],s[2],-s[1]]}function zf(s,e=20.25){return 2*Math.atan(e/(2*s))*180/Math.PI}const $0=3,us=le*$0/qr,K0=1,j0=K0*us*us,eo=.85,Y0=j0-2*eo*(1-Math.cos(Math.PI/6)),to=1,Q0=.036,J0=.16;function Gf(s){return Sa(s-10,Ds)}function pl(s,e,t=to){const n=us*e-le*s/Ds;return t*Math.cos(n)}function qf(s,e,t=to){const n=us*e-le*s/Ds;return-t*us*Math.sin(n)}function Vf(s,e,t=eo,n=to){const r=pl(s,e,n),a=pl((s+1)%Ds,e,n);return t*(r-a)}const Hf=2*eo*to*Math.sin(Math.PI/Ds);function $f(s,e=Y0,t=eo){const n=s.length,r=new Array(n);for(let a=0;a<n;a++){const i=s[(a-1+n)%n],o=s[(a+1)%n];r[a]=e*s[a]+t*(2*s[a]-i-o)}return r}const X0=.08;function Vr(s){return Number.isNaN(s)?0:Math.max(0,Math.min(1,s))}function gn(s){const e=Vr(s);return e*e*(3-2*e)}function vr(s,e){return gn((s-e)/(1-e))}class Z0{value=0;velocity=0;omega;constructor(e=72,t=16.5){const n=Number.isFinite(e)?Math.max(1e-6,e):72,r=Number.isFinite(t)?Math.max(0,t):2*Math.sqrt(n),a=Math.sqrt(n),i=r*.5;this.omega=Math.max(.001,i>0?Math.min(a,i):a)}snap(e){this.value=Vr(e),this.velocity=0}step(e,t){const n=Vr(e);if(!Number.isFinite(t))return t>0&&this.snap(n),this.value;if(t<=0)return this.value;if(this.value===n)return this.velocity=0,n;const r=this.omega;if(r*t>64)return this.snap(n),n;const a=this.value-n,i=this.velocity,o=i+r*a,c=Math.exp(-r*t);let l=n+(a+o*t)*c,u=(i-r*o*t)*c;if(!Number.isFinite(l)||!Number.isFinite(u))return this.snap(n),n;(this.value<n&&l>n||this.value>n&&l<n)&&(l=n,u=0);const _=Vr(l);return _!==l&&(l=_,u=0),Math.abs(l-n)<1e-5&&Math.abs(u)<1e-4&&(l=n,u=0),this.value=l,this.velocity=u,l}}function Kf(s){const e=Vr(s),t=gn(e/.8),n=vr(e,.08),r=vr(e,.16),a=vr(e,.24),i=(n+r+a)/3,o=t*xr*.92,c=xr*.38;return{upperGlassZ:o,lowerGlassZ:-o,glassScale:1+.025*t,torusZ:[0,r*c,-a*c],torusScale:[1+.025*n,1+.065*r,1+.11*a],torusOpacity:.06+.54*i,coreBoost:1+.42*t}}function jf(s,e,t){const n=gn(e),r=Uc(s),a=Math.cos(r),i=Math.sin(r),o=t==="ring"?1:.45,c=va*.36*n*o,l=((s-Fc)%Ds+Ds)%Ds,u=Math.sin(Math.PI*l/Ds),d=l%2===0?1:-1,_=l===0?0:n*o*u*(1.12+.24*d),p=F0+xr+X0,f=Math.max(p,_),h=c*a,g=c*i;return{center:[va*a+h,va*i+g,f],delta:[h,g,f],phi:r}}function Oc(s){const e=Vr(s),t=gn(Math.min(1,e/.86)),n=vr(e,.04),r=vr(e,.1),a=vr(e,.06),i=gn(Math.min(1,e/.9)),o=p=>p===0?0:p,c={3:o(3.15*t),2:o(1.88*n),1:o(1.06*r),0:0,[-1]:o(-.98*r),[-2]:o(-1.78*n),[-3]:o(-2.72*a),[-4]:o(-3.55*i)},l=e>.02,u=l?gn((e-.02)/.16):0,d=[-1.25+c[-4],1.18+c[3]],_=1+1.02*gn(e);return{explode:e,layerOffsets:c,guideOpacity:u,showGuides:l,guideSpanY:d,cameraPullback:_}}function Lc(s){const e=Vr(s),t=_=>_===0?0:_,n=gn(Math.min(1,e/.86)),r=vr(e,.04),a=vr(e,.1),i=gn(Math.min(1,e/.9)),o={3:t(2.35*n),2:t(1.55*r),1:t(.82*a),0:0,[-1]:t(-.82*a),[-2]:t(-1.55*r),[-3]:t(-2.35*i)},c=e>.02,l=c?gn((e-.02)/.16):0,u=[-1.65+o[-3],1.55+o[3]],d=1+1.18*gn(e);return{explode:e,layerOffsets:o,guideOpacity:l,showGuides:c,guideSpanY:u,cameraPullback:d}}const ef=`Gate_ID,Test_Name,Physical_Metric,Target_Threshold,Measured_Value_Q24_or_SI,Null_Control_K0_Value,Delta_Active_vs_Null,Verification_Status,Ed25519_Digest_Ref,Notes\r
G1-01,Midplane Pressure Minimum,r_star radius (mm),10.607,0,0,0,PENDING_BENCHTOP,TBD,Target 10.607 +/- 0.20 mm (R/sqrt(2) at R=15.00 mm)\r
G1-02,Equal-Area Flow Split,Inner disc area ratio,0.5,0,0,0,PENDING_BENCHTOP,TBD,Verify inner rising disc == outer returning annulus via PIV\r
G2-01,Native Carry Trit Plateaus,Distinct voltage/pressure levels,3,0,0,0,PENDING_BENCHTOP,TBD,"t(a,b) = a+b in {0=KILL, 1=PROP, 2=GEN} on 120 deg triodos"\r
G2-02,NOR-to-NAND Kelvin Bias Margin,Bilateral margin fraction of dP,0.1667,0,0,0,PENDING_BENCHTOP,TBD,Pass >= 0.125 dP; theoretical peak 1/6 dP at midpoint\r
G2-03,Mordell 3x Phase Tolerance,BER at +/-0.10 turn jitter,0.000001,0,0,0,PENDING_BENCHTOP,TBD,Fin 3 x Fin 4 margin = 1/8 vs 1/24 undivided\r
G3-01,Thermomagnetic Vorticity Drive,Azimuthal omega sign flip on -dT,-1,0,0,0,PENDING_BENCHTOP,TBD,1.5M MnCl2 clear paramagnetic fluid + N52 coaxial radial |B|^2\r
G3-02,Carnot Efficiency Compliance,Measured eta / (1 - Tc/Th),1,0,0,0,PENDING_BENCHTOP,TBD,Strict thermodynamic invariant: ratio <= 1.0\r
G4-01,Theorem A12 Read Channel,cos(psi) lock-in R^2 fit,0.95,0,0,0,PENDING_BENCHTOP,TBD,Lock-in across N_coh cycles at optimal alpha* from aquarius_a12_sweep.py\r
G4-02,Theorem A12 K=0 Null Control,Cylinder lock-in SNR,2,0,0,0,PENDING_BENCHTOP,TBD,Pass requires K=0 cylinder SNR < 2.0 (noise floor)\r
G4-03,Theorem A12 Pairwise Blindness,Max single-mode-zeroed SNR,2,0,0,0,PENDING_BENCHTOP,TBD,"Zeroing rho_0, rho_1, or rho_2 individually must silence readout"\r
G4-04,Theorem A12 Write Cumulant,Signed kappa_3 ratio vs Read,-1,0,0,0,PENDING_BENCHTOP,TBD,Opposite sign via Q_g = -K/S; unshifted coordinates cancel to noise floor\r
BOM-01,Fluidic Body (PMMA + PFPE),Est Cost USD,145,145,0,0,BUDGET_LOCKED,N/A,240mm dia x 80mm CNC cast-PMMA split stack (aquarius_benchtop.scad; gamma=2.0 R_cut=15.32mm)\r
BOM-02,Seals & Non-Magnetic Fasteners,Est Cost USD,25,25,0,0,BUDGET_LOCKED,N/A,Viton O-rings + 316SS/Ti M4\r
BOM-03,Coaxial Magnetics & Bias Coils,Est Cost USD,65,65,0,0,BUDGET_LOCKED,N/A,12x N52 NdFeB + scalar bias coil\r
BOM-04,Peltier Thermal Stack & RTDs,Est Cost USD,55,55,0,0,BUDGET_LOCKED,N/A,Dual TEC1-12706 + 4x PT1000\r
BOM-05,MEMS Pressure & Optical Encoders,Est Cost USD,110,110,0,0,BUDGET_LOCKED,N/A,13x MEMS differential + 4x optical quadrature\r
BOM-06,STM32H7/RP2350 Q24 Mezzanine,Est Cost USD,65,65,0,0,BUDGET_LOCKED,N/A,ADS1256 24-bit ADC + DAC8562 16-bit DAC + SPI/USB-C\r
BOM-07,Working Fluid & PIV Tracers,Est Cost USD,20,20,0,0,BUDGET_LOCKED,N/A,ACS MnCl2 + DI water + 10um tracers\r
BOM-TOTAL,Total Benchtop Prototype BOM,Sum USD,500,485,0,-15,UNDER_CAP,N/A,Target cap <= $500 ($15 reserve)`,Dc={mmToScene:.025,outerRadiusMm:120,plateHalfThicknessMm:40,plateChamferMm:1.6,rEffMm:15,rCutMm:15.32,hCutMm:30.64,hEffMm:30,rStarMm:15/Math.SQRT2,nCells:12,rRingMm:90,dChanMm:3,rRefNullMm:15.32*Math.sqrt(2/3),hRefNullMm:61.28,rPoleInMm:17.2,rPoleOutMm:20.2,wPoleShoeMm:6,rSealOutMm:109,rSealInMm:68,rSealNullMm:16.5,rBoltOutMm:114,rBoltInMm:60,rBoltNullMm:24,rDowelMm:42,dowelAnglesDeg:[15,135,240],rTriodosMm:42,angTriodosDeg:300,lTriBranchMm:11,dTriChanMm:2,dTriNodeMm:3,rTriSealMm:15.5,baseplateRadiusMm:134,baseplateHeightMm:12,baseplateFootHeightMm:8},tf={chamferMm:.4,stage1RingRadiusMm:10.5,vesselNum:12};function sf(s){const e=[];let t="",n=!1;for(let r=0;r<s.length;r++){const a=s[r];a==='"'?n&&s[r+1]==='"'?(t+='"',r++):n=!n:a===","&&!n?(e.push(t.trim()),t=""):t+=a}return e.push(t.trim()),e}function Wd(s){const e=s.split(/\r?\n/).map(o=>o.trim()).filter(o=>o.length>0),t=[],n=[];for(let o=1;o<e.length;o++){const c=sf(e[o]);if(c.length<8)continue;const l={gateId:c[0],testName:c[1],physicalMetric:c[2],targetThreshold:Number(c[3])||0,measuredValue:Number(c[4])||0,nullControlValue:Number(c[5])||0,deltaActiveVsNull:Number(c[6])||0,status:c[7],digestRef:c[8]??"TBD",notes:c[9]??""};l.gateId.startsWith("G")?t.push(l):n.push(l)}let r=0,a=0,i=0;for(const o of t){const c=o.status.toUpperCase();c.includes("PASS")?a++:c.includes("FAIL")?i++:r++}return{gates:t,bom:n,pendingCount:r,passedCount:a,failedCount:i}}const Ni=Wd(ef);async function nf(){try{const s=await fetch("/visualizer/bench-ledger.csv",{cache:"no-store"});if(!s.ok)return Ni;const e=await s.text(),t=Wd(e);return t.gates.length>0?t:Ni}catch{return Ni}}function En(s,e,t=[0,0,0]){s.emissiveNode=he(()=>(Ve(e.uSectionEnabled.greaterThan(.5),()=>{const n=Ae(Re.sub(e.uSectionOrigin),e.uSectionNormal);Ve(n.greaterThan(0),()=>{cs()})}),K(t[0],t[1],t[2])))()}function Do(s,e,t,n){s.emissiveNode=he(()=>{Ve(e.uSectionEnabled.greaterThan(.5),()=>{const c=Ae(Re.sub(e.uSectionOrigin),e.uSectionNormal);Ve(c.greaterThan(0),()=>{cs()})});const r=Se(qt),a=Se(St.sub(Re)),i=xe(Te(Ae(r,a)),b(0),b(1)),o=Ue(Be(b(1).sub(i),b(1e-5)),b(n));return K(t[0],t[1],t[2]).mul(o)})()}function rf(s){const e=new gl(s),t=new bl;t.background=new lt(197896);const n=[],r=(i,o,c,l)=>{const u=new zo(i,o),d=new Pe({side:nn,toneMapped:!1});d.colorNode=K(l[0],l[1],l[2]);const _=new ae(u,d);_.position.set(c[0],c[1],c[2]),_.lookAt(0,0,0),t.add(_),n.push(u,d)};r(18,.85,[2.5,15.5,-7.5],[3.2,3.13,3]),r(12,1,[-13.5,5,-10],[1.2,1.44,1.6]),r(7,.55,[13,1.8,5.5],[1,.62,.34]),r(24,24,[0,-14,0],[.022,.026,.03]);const a=e.fromScene(t,.018);return n.forEach(i=>i.dispose()),e.dispose(),a.texture}function zd(s){const e=v=>{const M=new Us({color:new lt(v?856342:790549),metalness:0,roughness:.055,ior:1.49,reflectivity:.5,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.1,transparent:!0,depthWrite:!1,side:Zn}),S=v?.04:.045;return M.opacityNode=he(()=>{const w=Se(qt),y=Se(St.sub(Re)),B=xe(Te(Ae(w,y)),b(0),b(1)),x=Be(b(1).sub(B),b(1e-5)),P=Ue(x,b(3.8)),k=xe(b(1).sub(Te(w.y)),b(0),b(1)),T=P.mul(b(.38).add(k.mul(.06)));return xe(b(S).add(T),b(S),b(.5))})(),Do(M,s,[.018,.032,.05],4.2),M},t=e(!0),n=e(!1),r=new Us({color:new lt(13818079),metalness:1,roughness:.34,clearcoat:.12,clearcoatRoughness:.2,envMapIntensity:.5});r.anisotropy=.35,r.anisotropyRotation=Math.PI*.5,r.roughnessNode=he(()=>{const v=sn,M=qe(v.y.mul(180).add(v.x.mul(35))).mul(.008);return xe(b(.34).add(M),b(.32),b(.36))})(),En(r,s);const a=new Us({color:new lt(10134445),metalness:1,roughness:.4,envMapIntensity:.5});a.anisotropy=.35,a.anisotropyRotation=Math.PI*.5,En(a,s);const i=new gi({color:new lt(1580066),metalness:.85,roughness:.55,envMapIntensity:.65});En(i,s);const o=new Us({color:new lt(1053464),metalness:.25,roughness:.6,clearcoat:0,envMapIntensity:.8});o.roughnessNode=he(()=>{const v=sn,M=qe(v.x.mul(90)).mul(qe(v.z.mul(90))).mul(.02);return xe(b(.6).add(M),b(.54),b(.66))})(),En(o,s);const c=new gi({color:new lt(1514273),metalness:.45,roughness:.42,envMapIntensity:.9});En(c,s);const l=new lt(12154444),u=new Us({color:l,metalness:1,roughness:.27,clearcoat:0,envMapIntensity:.75});u.colorNode=he(()=>{const M=qe(sn.y.mul(840)).mul(.5).add(.5),S=Ue(M,b(.75)),w=K(l.r,l.g,l.b),y=w.mul(.62);return st(y,w,S)})(),u.roughnessNode=he(()=>{const M=qe(sn.y.mul(840)).mul(.5).add(.5);return st(b(.285),b(.255),Ue(M,b(.75)))})(),En(u,s);const d=new Us({color:new lt(12886366),metalness:1,roughness:.26,clearcoat:0,envMapIntensity:.7});En(d,s);const _=new Us({color:new lt(856084),metalness:.04,roughness:.3,clearcoat:.72,clearcoatRoughness:.15,envMapIntensity:1.55});En(_,s);const p=new gi({color:new lt(2962237),metalness:.58,roughness:.35,envMapIntensity:1.25});p.colorNode=he(()=>{const v=sn,M=qe(v.x.mul(360).add(v.z.mul(360))).mul(.5).add(.5);return st(K(.13,.15,.19),K(.24,.27,.32),M)})(),En(p,s);const f=new Us({color:new lt(724757),metalness:0,roughness:.04,ior:1.77,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.05,transparent:!0,depthWrite:!1});f.opacityNode=he(()=>{const v=Se(qt),M=Se(St.sub(Re)),S=xe(Te(Ae(v,M)),b(0),b(1)),w=Ue(Be(b(1).sub(S),b(1e-5)),b(3.4));return xe(b(.045).add(w.mul(.4)),b(.045),b(.48))})(),Do(f,s,[.014,.026,.05],4);const h=new Us({color:new lt(790548),metalness:0,roughness:.05,ior:1.46,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.1,transparent:!0,depthWrite:!1,side:nn});h.opacityNode=he(()=>{const v=Se(qt),M=Se(St.sub(Re)),S=xe(Te(Ae(v,M)),b(0),b(1)),w=Ue(Be(b(1).sub(S),b(1e-5)),b(3.2));return xe(b(.04).add(w.mul(.42)),b(.04),b(.48))})(),Do(h,s,[.012,.022,.04],4);const g=new gi({color:new lt(1119256),metalness:.02,roughness:.78,envMapIntensity:.65});En(g,s);const m=[t,n,r,a,i,o,c,u,d,_,p,f,h,g];return{pmmaUpper:t,pmmaLower:n,stainless:r,brushedTitanium:a,stainlessDarkRecess:i,anodizedBase:o,anodizedBobbin:c,woundCopper:u,machinedBrass:d,viton:_,ferrite:p,sapphire:f,quartzLiner:h,matteRubber:g,dispose:()=>{m.forEach(v=>v.dispose())}}}function af(){const s=new Us({color:new lt(263431),metalness:0,roughness:.5,clearcoat:.16,clearcoatRoughness:.34,envMapIntensity:.18});return s.roughnessNode=he(()=>{const e=sn,t=qe(e.x.mul(37).add(e.z.mul(29)).add(e.y.mul(17))),n=qe(e.z.mul(43).sub(e.x.mul(13))),r=t.mul(n).mul(.004);return xe(b(.5).add(r),b(.496),b(.504))})(),s}function hl(s,e,t){const n=new xl;for(let i=0;i<6;i++){const o=i*le/6,c=s*Math.cos(o),l=s*Math.sin(o);i===0?n.moveTo(c,l):n.lineTo(c,l)}n.closePath();const r=Math.max(.02,e-2*t),a=new Sl(n,{depth:r,bevelEnabled:!0,bevelThickness:t,bevelSize:t,bevelSegments:2,curveSegments:1});return a.translate(0,0,-r*.5),a.rotateX(-Math.PI/2),a.computeVertexNormals(),a}function ml(s,e,t){const n=new xl;for(let i=0;i<6;i++){const o=i*le/6,c=e*Math.cos(o),l=e*Math.sin(o);i===0?n.moveTo(c,l):n.lineTo(c,l)}n.closePath();const r=new t_;for(let i=0;i<6;i++){const o=i*le/6,c=s*Math.cos(o),l=s*Math.sin(o);i===0?r.moveTo(c,l):r.lineTo(c,l)}r.closePath(),n.holes.push(r);const a=new Sl(n,{depth:t,bevelEnabled:!1});return a.translate(0,0,-t*.5),a.rotateX(-Math.PI/2),a.computeVertexNormals(),a}function Dr(s,e,t,n,r=48){const a=t*.5,i=Math.min(n,a*.4,(e-s)*.35);return new Zi([new Xe(s,-a),new Xe(e-i,-a),new Xe(e,-a+i),new Xe(e,a-i),new Xe(e-i,a),new Xe(s+i*.5,a),new Xe(s,a-i*.5),new Xe(s,-a)],r)}function No(s,e=12){const t=Math.max(0,Math.min(1,e>1?s/(e-1):0)),n=(r,a,i)=>{const o=i*i*(3-2*i);return[r[0]+(a[0]-r[0])*o,r[1]+(a[1]-r[1])*o,r[2]+(a[2]-r[2])*o]};return t<.5?n([.2,.42,.56],[.18,.5,.32],t*2):n([.18,.5,.32],[.56,.4,.18],(t-.5)*2)}const of=Object.freeze([{partId:"sapphire-boule-upper",label:"Monocrystalline Hexagonal Sapphire Prism",dimensions:`${De.prism.flatToFlatMm.toFixed(1)} x ${De.prism.heightMm.toFixed(1)} mm (bevel ${De.prism.bevelChamferMm} mm)`,material:`${De.material.formula} (c-plane 3bar-m, n_o=${De.material.nOrdinary}, n_e=${De.material.nExtraordinary})`,physicalSpec:`Q_m=${De.material.qMechanical.toExponential(1)}, F=${De.material.finesse}, L_beat=${De.stage1.lBeatUm.toFixed(3)} um`,schema:Ls},{partId:"sapphire-optical-core",label:"Stage 1 & Stage 2 12-Vessel Core",dimensions:`Stage 1 R=${De.stage1.ringRadiusMm.toFixed(1)} mm (${De.stage1.vesselCount} vessels); Stage 2 SLE R_ring=${De.stage2.ringRadiusUm.toFixed(0)} um, cavity R=${De.stage2.cavityRadiusUm.toFixed(0)} um x H=${De.stage2.cavityHeightUm.toFixed(0)} um`,material:`fs-written alpha-Al2O3 (h_pi=${De.stage1.hPiUm.toFixed(3)} um) & ${De.stage2.compliantSeptumUm.toFixed(0)} um compliant septum`,physicalSpec:`P_pi=${De.stage2.pPiPa.toFixed(1)} Pa, water mode ${De.stage2.waterModeMHz} MHz`,schema:Ls},{partId:"sapphire-disc-layers",label:"Internal Prime-Grouped Disc Layering",dimensions:"Axial span z in [-0.85, +0.85] across 12 vessel stations",material:`Optical phase-layered alpha-Al2O3 (lambda=${De.material.probeWavelengthNm.toFixed(0)} nm)`,physicalSpec:"CRT moduli [1048571, 262139, 1048573] + 12 vessels = 61.585 structural bits",schema:Ls},{partId:"sapphire-phase-bubbles",label:"Prime-Grouped Phase Domain Bubbles",dimensions:"36 sub-domain phase bubbles (3 prime clusters x 12 vessels)",material:"Photoelastic modulated fluid-sapphire domains",physicalSpec:"12-channel Theorem A17 S3 reversible phase exchange",schema:Ls},{partId:"sapphire-acoustic-lens",label:"Acoustic Standing-Wave Modulation Lens",dimensions:`Concentric ring R=${De.stage1.ringRadiusMm.toFixed(1)} mm`,material:`Acoustic piezo-driven sapphire cavity lens (v_L=${De.material.vLongitudinalMs} m/s)`,physicalSpec:"M(z) = 1 + eps_r cos(phi_ac)(1 - alpha_z z^2), dz = eps_z cos(phi_ac)",schema:Ls},{partId:"sapphire-mirrored-tesla",label:"Symmetrical Mirrored Tesla-Valve Exchange Channels",dimensions:"12 paired forward/reverse exchange loops linking adjacent vessels",material:"SLE-etched sapphire micro-fluidic channels",physicalSpec:"Conditional net-volume symmetry with finite viscous dissipation & A14 modal swap",schema:Ls},{partId:"sapphire-gimbal-detector",label:"Optical Shadow-Holographic Readout Plane",dimensions:"Dark-port detector aperture beneath c-plane basal face",material:"532 nm coherent dark-port detector with brass bezel & 3-point kinematic gimbal",physicalSpec:"Theorem A18 seam law I(dphi) = |U0|^2 cos^2(dphi/2), birefringent o+e channels",schema:Ls}]);function cf(s,e="stage1",t=Pd){const n=De,r=tf,a=n.prism.mmToScene,i=n.prism.circumradiusMm*a,o=n.prism.flatToFlatMm*.5*a,c=n.prism.heightMm*a,l=c*.5,u=n.stage1.ringRadiusMm*a,d=new He,_=new Map,p=[],f=[],h=U=>(p.push(U),U),g=U=>(f.push(U),U),m=zd(s),v=(U,z,J)=>{z.position.set(J[0],J[1],J[2]),z.userData.cadPartId=U.id,z.traverse(re=>{re.userData.cadPartId=U.id}),d.add(z),_.set(U.id,{node:U,object:z,basePos:new Ee(...J)})},M=it(0),S=it(e==="stage2"?1:0),w=it(.8660254),y=it(.015),B=it(.12),x=it(.002),P=it(1),k=it(.5),T=it(-.5),A=it(0),L=et(b(.08),b(.45),A),F=U=>{const z=new Us({color:new lt(U?790548:724755),metalness:0,roughness:.02,ior:1.768,clearcoat:0,clearcoatRoughness:.02,envMapIntensity:1,transparent:!0,depthWrite:!1,side:Zn});return z.opacityNode=he(()=>{const J=Se(qt),re=Se(St.sub(Re)),ie=xe(Te(Ae(J,re)),b(0),b(1)),ge=Be(b(1).sub(ie),b(1e-5)),be=b(.077).add(b(.923).mul(Ue(ge,b(5)))),we=Be(be.sub(b(.077)),b(0));return xe(b(U?.052:.058).add(we.mul(.48)),b(.05),b(.5))})(),z.emissiveNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const Ot=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(Ot.greaterThan(0),()=>{cs()})});const J=Se(qt),re=Se(St.sub(Re)),ie=xe(Te(Ae(J,re)),b(0),b(1)),ge=Be(b(1).sub(ie),b(1e-5)),be=Ue(ge,b(6.5)),we=xe(ge.mul(1.25).add(Re.y.mul(.04)),b(0),b(1)),ze=st(K(.2,.72,1),K(.12,.82,.42),et(b(0),b(.62),we));return st(ze,K(.32,.24,.52),et(b(.68),b(1),we).mul(.55)).mul(be).mul(.06)})(),g(z)},N=F(!0),D=F(!1),C=g(new Go({color:10475775,transparent:!0,opacity:.14,depthWrite:!1})),O=g(new Us({color:new lt(461577),metalness:0,roughness:.03,ior:1.77,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.2,transparent:!0,depthWrite:!1}));O.opacityNode=he(()=>{const U=Se(qt),z=Se(St.sub(Re)),J=xe(Te(Ae(U,z)),b(0),b(1)),re=Ue(Be(b(1).sub(J),b(1e-5)),b(3.2));return xe(b(.022).add(re.mul(.36)),b(.02),b(.4))})(),O.emissiveNode=he(()=>{const U=Se(qt),z=Se(St.sub(Re)),J=Ue(Be(b(1).sub(xe(Te(Ae(U,z)),b(0),b(1))),b(1e-5)),b(2.8));return st(K(.03,.24,.14),K(.26,.85,.62),J).mul(.32)})();const R=new vl,j=new He,q=h(hl(i*.96,.06,.015)),Q=new ae(q,O);Q.position.y=l+.04,Q.renderOrder=8;const $=new ae(h(ml(i*.91,i*.965,.055)),m.machinedBrass);$.position.y=l+.04,j.add(Q,$);const Z=l+.95,se=new ae(h(new xt(.42,.46,.92,64)),m.anodizedBase);se.position.y=Z;const ne=new ae(h(Dr(.43,.52,.16,.03,64)),m.machinedBrass);ne.position.y=Z-.12;const W=new ae(h(Dr(.24,.38,.22,.04,48)),m.stainless);W.position.y=Z-.5;const te=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));te.colorNode=K(.09,.42,.18);const _e=new ae(h(new Ya(.23,48)),te);_e.rotation.x=Math.PI/2,_e.position.y=Z-.61,j.add(se,ne,W,_e),v({id:"sapphire-top-optics",internalName:"HR_Dielectric_Mirror_Cap_and_532nm_Laser_Collimator",parentId:null,layer:3,explodeAxis:[0,1,0],explodeDistance:2.95,materialPreset:"anodized"},j,[0,0,0]);const fe=new He,ce=h(hl(i,l,r.chamferMm*a)),G=new ae(ce,N);G.position.y=l*.5,G.renderOrder=7,fe.add(G);const Me=new Ti(h(new Zc(ce,24)),C);Me.position.y=l*.5,Me.renderOrder=8,fe.add(Me);const We=h(new Ci(.14,.14,.96,2,.025)),ye=new Ce(We,m.machinedBrass,3);for(let U=0;U<3;U++){const z=Fn.degToRad(U*120+30);R.position.set((o-.04)*Math.cos(z),l-.06,-(o-.04)*Math.sin(z)),R.rotation.set(0,z,Math.PI/4),R.scale.set(1,1,1),R.updateMatrix(),ye.setMatrixAt(U,R.matrix)}ye.instanceMatrix.needsUpdate=!0,fe.add(ye),v({id:"sapphire-boule-upper",internalName:"Upper_Hexagonal_Monocrystalline_Sapphire_Boule_3bar_m",parentId:null,layer:2,explodeAxis:[0,1,0],explodeDistance:1.85,materialPreset:"sapphire"},fe,[0,.002,0]);const tt=new He,$e=h(ml((r.stage1RingRadiusMm+1.8)*a,(r.stage1RingRadiusMm+2.6)*a,.025)),Pt=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Pt.colorNode=he(()=>{const U=b(.65).add(b(.35).mul(qe(Re.x.mul(3.5).add(M.mul(1.8)))));return st(K(.1,.42,.34),K(.2,.38,.58),U).mul(.62).mul(L)})(),Pt.opacityNode=L;for(const U of[2,4]){const z=new ae($e,Pt);z.position.y=U*a,z.renderOrder=5,tt.add(z)}const ss=h(new Ci(4.4*a,.08,.045,2,.012)),It=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));It.colorNode=he(()=>{const U=Fi(M.mul(.45),b(3)),z=xe(b(1).sub(Te(U.sub(1))),b(0),b(1)),J=xe(b(1).sub(Te(U.sub(2))),b(0),b(1)),re=Be(b(0),b(1).sub(z).sub(J)),ie=K(.1,.32,.48),ge=K(.12,.48,.3),be=K(.5,.32,.1);return ie.mul(re).add(ge.mul(z)).add(be.mul(J)).mul(.82).mul(L)})(),It.opacityNode=L;for(let U=0;U<3;U++){const z=Fn.degToRad(U*120),J=new ae(ss,It);J.position.set(2.2*a*Math.cos(z),.8*a,-2.2*a*Math.sin(z)),J.rotation.y=z,J.renderOrder=5,tt.add(J)}v({id:"sapphire-upper-bragg",internalName:"Upper_Volume_Bragg_Parallax_Planes_and_CarryTrit_Vortex_Blades",parentId:null,layer:1,explodeAxis:[0,1,0],explodeDistance:.95,materialPreset:"sapphire"},tt,[0,0,0]);const At=new He,zt=new He,Yt=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Yt.colorNode=he(()=>{const U=sn.x.add(u*.5),z=b(.68).add(b(.32).mul(qe(U.mul(12).sub(M.mul(3.4))))),J=et(b(.03),b(.22),U);return K(.05,.3,.16).mul(z).mul(J)})(),Yt.opacityNode=b(1);const Qt=h(new eu(u,.065,.032)),dt=new Ce(Qt,Yt,r.vesselNum);dt.renderOrder=4;const Bt=h(new en(1.36*a,.036,24,64));Bt.rotateX(Math.PI/2);const Ms=new Float32Array(r.vesselNum);for(let U=0;U<r.vesselNum;U++)Ms[U]=U*le/r.vesselNum;const Jt=h(new Qa);Jt.index=Bt.index,Jt.setAttribute("position",Bt.getAttribute("position")),Jt.setAttribute("uv",Bt.getAttribute("uv")),Jt.setAttribute("aVortexPhi",new ha(Ms,1)),Jt.instanceCount=r.vesselNum;const bn=Wr("aVortexPhi","float"),rn=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));rn.colorNode=he(()=>{const U=Cn(M.mul(us).sub(bn)),z=K(.1,.42,.22),J=K(.1,.32,.48),re=K(.48,.32,.1);return st(J,st(z,re,xe(U.mul(.5).add(.5),b(0),b(1))),b(.75)).mul(b(.4).add(U.mul(.12)))})(),rn.opacityNode=b(1);const an=new Ce(Jt,rn,r.vesselNum);an.renderOrder=5;for(let U=0;U<r.vesselNum;U++){const z=U*le/r.vesselNum;R.position.set(u*.5*Math.cos(z),0,-u*.5*Math.sin(z)),R.rotation.set(0,z,0),R.scale.set(1,1,1),R.updateMatrix(),dt.setMatrixAt(U,R.matrix),R.position.set(u*Math.cos(z),0,-u*Math.sin(z)),R.rotation.set(0,0,0),R.updateMatrix(),an.setMatrixAt(U,R.matrix)}dt.instanceMatrix.needsUpdate=!0,an.instanceMatrix.needsUpdate=!0,zt.add(dt,an);const Ns=h(new Ya(.18,48));Ns.rotateX(-Math.PI/2);const nt=sn.x.mul(sn.x).add(sn.z.mul(sn.z)),rt=_s(nt.mul(-180)),_t=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));_t.colorNode=K(.42,1.4,.588).mul(rt),_t.opacityNode=rt;const vt=new ae(Ns,_t);vt.position.y=.004,vt.renderOrder=6,zt.add(vt);const Ps=h(new xt(.17,.34,3.72,48,16,!0)),tr=h(new xt(.045,.085,3.72,24,8,!0)),ns=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));ns.colorNode=he(()=>{const U=Se(qt),z=Se(St.sub(Re)),J=Ue(xe(Te(Ae(U,z)),b(0),b(1)),b(1.9)),re=Yn().y,ie=b(.76).add(b(.24).mul(qe(re.mul(36).add(M.mul(6.5)))));return K(.045,.22,.092).mul(J).mul(ie)})(),ns.opacityNode=b(1);const ps=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));ps.colorNode=he(()=>{const U=Yn().y,z=b(.84).add(b(.16).mul(qe(U.mul(48).add(M.mul(9)))));return K(.9,3,1.26).mul(z)})(),ps.opacityNode=b(1);const Ws=new ae(Ps,ns);Ws.position.y=-.28,Ws.renderOrder=6;const on=new ae(tr,ps);on.position.y=-.28,on.renderOrder=6,zt.add(Ws,on);const Xt=new He,hs=h(new zi(1,32,24)),ms=.19,rs=.38;hs.scale(ms,rs,ms);const As=r.vesselNum*2,Vt=new Float32Array(As*4),Rt=h(new Qa);Rt.index=hs.index,Rt.setAttribute("position",hs.getAttribute("position")),Rt.setAttribute("normal",hs.getAttribute("normal")),Rt.setAttribute("aDualMeta",new ha(Vt,4)),Rt.instanceCount=As;const Un=Wr("aDualMeta","vec4"),vn=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));vn.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const Ot=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(Ot.greaterThan(0),()=>{cs()})});const U=Se(qt),z=Se(St.sub(Re)),J=xe(Te(Ae(U,z)),b(0),b(1)),re=b(.24).add(Ue(Be(b(1).sub(J),b(1e-5)),b(2)).mul(.46)),ie=Un.x,ge=Un.y,be=qe(M.mul(us*1.4).sub(ie)).mul(ge),we=b(.45).add(xe(be.mul(.5).add(.5),b(0),b(1)).mul(.95)),ze=xe(qe(ie).mul(.5).add(.5),b(0),b(1));return st(st(K(.1,.32,.46),K(.1,.42,.24),et(b(0),b(.58),ze)),K(.46,.3,.1),et(b(.58),b(1),ze)).mul(re).mul(we)})(),vn.opacityNode=b(1);const fs=new Ce(Rt,vn,As);fs.renderOrder=4;const Bs=h(new eu(.28,rs*1.32,.018)),gt=new Float32Array(r.vesselNum),Ut=h(new Qa);Ut.index=Bs.index,Ut.setAttribute("position",Bs.getAttribute("position")),Ut.setAttribute("aSepPhi",new ha(gt,1)),Ut.instanceCount=r.vesselNum;const yn=Wr("aSepPhi","float"),On=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));On.colorNode=he(()=>{const U=Ue(Te(Cn(M.mul(us*1.4).sub(yn))),b(8));return st(K(.1,.48,.78),K(.22,1.25,.76),U).mul(b(.22).add(U.mul(.75))).mul(.32).mul(L)})(),On.opacityNode=L;const cn=new Ce(Ut,On,r.vesselNum);cn.renderOrder=5;for(let U=0;U<r.vesselNum;U++){const z=U*le/r.vesselNum,J=u*Math.cos(z),re=-u*Math.sin(z),ie=-Math.sin(z),ge=-Math.cos(z),be=ms+.032;for(let we=0;we<2;we++){const ze=U*2+we,ct=we===0?-1:1;Vt[ze*4+0]=z,Vt[ze*4+1]=ct,Vt[ze*4+2]=U%7,Vt[ze*4+3]=0,R.position.set(J+ie*be*ct,0,re+ge*be*ct),R.rotation.set(0,z,0),R.scale.set(1,1,1),R.updateMatrix(),fs.setMatrixAt(ze,R.matrix)}gt[U]=z,R.position.set(J,0,re),R.rotation.set(0,z,0),R.scale.set(1,1,1),R.updateMatrix(),cn.setMatrixAt(U,R.matrix)}Rt.getAttribute("aDualMeta").needsUpdate=!0,Ut.getAttribute("aSepPhi").needsUpdate=!0,fs.instanceMatrix.needsUpdate=!0,cn.instanceMatrix.needsUpdate=!0,Xt.add(fs,cn);const $r=new ae(h(new xt(.32,.32,.85,48,1,!0)),m.quartzLiner);$r.renderOrder=5;const Sr=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Sr.colorNode=he(()=>{const U=sn.y,z=Ue(qe(U.mul(18)).mul(.5).add(.5),b(2.5)),J=b(.75).add(b(.25).mul(qe(M.mul(4.5))));return st(K(.08,.36,.18),K(.42,.34,.12),z).mul(J).mul(.9)})(),Sr.opacityNode=b(1);const Ln=new ae(h(new xt(.075,.075,c*1.04,24,24)),Sr);Ln.renderOrder=6,Xt.add($r,Ln);const Mr=h(Dr(.04,.11,.34,.025,24)),Dn=new Ce(Mr,m.machinedBrass,r.vesselNum),Pr=h(new xt(.055,.08,.24,24)),gs=new Ce(Pr,m.anodizedBase,r.vesselNum);for(let U=0;U<r.vesselNum;U++){const z=U*le/r.vesselNum,J=Math.cos(z),re=Math.sin(z),ie=o*1.05;R.position.set(ie*J,0,-ie*re),R.rotation.set(0,z,Math.PI/2),R.scale.set(1,1,1),R.updateMatrix(),Dn.setMatrixAt(U,R.matrix),R.position.set((ie+.24)*J,0,-(ie+.24)*re),R.updateMatrix(),gs.setMatrixAt(U,R.matrix);const ge=new Ee(u*J,0,-u*re),be=new Ee((ie+.32)*J,0,-(ie+.32)*re),we=new Ee((ie+1.15)*J,-.35,-(ie+1.15)*re),ze=new Ee((ie+1.85)*J,-1.25,-(ie+1.85)*re),ct=new ho([ge,be,we,ze]),Ot=h(new mo(ct,28,.026,8,!1)),[pn,$t,Ir]=No(U,r.vesselNum),Vn=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Vn.colorNode=he(()=>{const ir=Yn().x,or=b(.55).add(b(.45).mul(qe(ir.mul(22).sub(M.mul(5.2)).add(b(U*.8))))),Aa=et(b(1),b(.76),ir);return K(pn,$t,Ir).mul(or).mul(Aa).mul(.42)})(),Vn.opacityNode=b(1);const Hn=new ae(Ot,Vn);Hn.renderOrder=5,Xt.add(Hn)}Dn.instanceMatrix.needsUpdate=!0,gs.instanceMatrix.needsUpdate=!0,Xt.add(Dn,gs),zt.visible=e==="stage1",Xt.visible=e==="stage2",At.add(zt,Xt),v({id:"sapphire-optical-core",internalName:"Sapphire_Stage1_PiSeams_532nm_Laser_and_Stage2_SLE_12Vessel_WDM_Core",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"fluidActive"},At,[0,0,0]);const Zt=new He;for(const U of[-2,-4]){const z=new ae($e,Pt);z.position.y=U*a,z.renderOrder=5,Zt.add(z)}const wn=new ae(h(Dr(u-.08,u+.08,.04,.01,64)),m.stainless);wn.position.y=-.35,Zt.add(wn),v({id:"sapphire-lower-bragg",internalName:"Lower_Volume_Bragg_Parallax_Planes_and_Compliant_Septum_Datum",parentId:null,layer:-1,explodeAxis:[0,-1,0],explodeDistance:.92,materialPreset:"sapphire"},Zt,[0,0,0]);const pt=new He,un=new ae(ce,D);un.position.y=-l*.5,un.renderOrder=6,pt.add(un);const sr=new Ti(h(new Zc(ce,24)),C);sr.position.y=-l*.5,sr.renderOrder=7,pt.add(sr),v({id:"sapphire-boule-lower",internalName:"Lower_Hexagonal_Monocrystalline_Sapphire_Clock_Body",parentId:null,layer:-2,explodeAxis:[0,-1,0],explodeDistance:1.8,materialPreset:"sapphire"},pt,[0,-.002,0]);const Rs=new He,ln=-l-.95,Ar=new ae(h(Dr(2.15,3.45,.34,.06,72)),m.anodizedBase);Ar.position.y=ln;const nr=new ae(h(new xt(3.38,3.44,.16,72)),m.anodizedBase);nr.position.y=ln-.18;const xn=new ae(h(Dr(3.26,3.36,.04,.01,72)),m.anodizedBase);xn.position.y=ln+.18,Rs.add(Ar,nr,xn);const zs=h(new Ci(.42,.96,.28,2,.035)),Ht=h(new xt(.18,.18,.26,24)),Gs=h(new xt(.065,.065,.56,24));for(let U=0;U<3;U++){const z=Fn.degToRad(U*120+60),J=Math.cos(z),re=Math.sin(z),ie=new ae(zs,m.anodizedBase);ie.position.set(2.88*J,ln+.58,-2.88*re),ie.rotation.y=z,Rs.add(ie);const ge=new ae(Gs,m.stainless);ge.position.set(3.05*J,ln+.78,-3.05*re),ge.rotation.set(0,z,Math.PI/2),Rs.add(ge);const be=new ae(Ht,m.machinedBrass);be.position.set(3.42*J,ln+.78,-3.42*re),be.rotation.set(0,z,Math.PI/2),Rs.add(be)}const Nn=new ae(h(Dr(1.96,2.22,.12,.025,64)),m.machinedBrass);Nn.position.y=ln+.06,Rs.add(Nn);const Br=g(new Pe({toneMapped:!1}));Br.colorNode=he(()=>{const U=Yn().mul(2).sub(1),z=U.length(),J=e_(U.y,U.x),re=Te(qe(J.mul(6))),ie=et(b(.025),b(.16),re),ge=et(b(.055),b(.14),z),be=et(b(.03),b(.14),Te(qe(J.mul(1.5).add(M.mul(.25))))),we=et(b(.45),b(.22),z),ze=ie.mul(ge).mul(st(b(1),be,we.mul(.85))),ct=Ue(Cn(z.mul(26).sub(M.mul(2.6))).mul(.5).add(.5),b(1.4)),Ot=_s(re.sub(.16).mul(re.sub(.16)).mul(-24)).mul(.85),pn=et(b(.98),b(.42),z),$t=_s(z.sub(.62).mul(z.sub(.62)).mul(-16)).mul(.75),Ir=K(.06,.42,.2),Vn=K(.06,.28,.42),Hn=K(.42,.28,.08),ir=J.add(M.mul(.4)),or=xe(qe(ir).mul(.5).add(.5),b(0),b(1)),Aa=st(st(Vn,Ir,et(b(0),b(.58),or)),Hn,et(b(.58),b(1),or)),Ur=st(st(Vn,Ir,ct),Hn,$t.mul(.45)),Ba=st(Ur,st(Ir,Aa,b(.72)),S),pi=ct.mul(.55).add(Ot).add($t).mul(pn).mul(ze).mul(P),Ra=Ba.mul(pi).mul(.15);return xe(K(.012,.016,.022).add(Ra),K(0,0,0),K(.48,.48,.48))})();const qs=new ae(h(new Ya(1.96,64)),Br);qs.rotation.x=-Math.PI/2,qs.position.y=ln+.065,qs.renderOrder=3,Rs.add(qs),v({id:"sapphire-gimbal-detector",internalName:"Black_Anodized_3Point_Kinematic_Gimbal_and_Live_DarkPort_Hologram_Detector",parentId:null,layer:-3,explodeAxis:[0,-1,0],explodeDistance:2.85,materialPreset:"anodized"},Rs,[0,0,0]);const Vs=[[0,0]];for(let U=0;U<6;U++){const z=U*le/6;Vs.push([i*Math.cos(z),-i*Math.sin(z)])}const as=new Float32Array(Vs.length*2*3);for(let U=0;U<Vs.length;U++){const[z,J]=Vs[U];as[U*6+0]=z,as[U*6+1]=-1.5,as[U*6+2]=J,as[U*6+3]=z,as[U*6+4]=1.5,as[U*6+5]=J}const Wn=h(new ti);Wn.setAttribute("position",new hr(as,3));const Rr=g(new Go({color:7001272,transparent:!0,opacity:0,depthWrite:!1})),dn=new Ti(Wn,Rr);dn.visible=!1,dn.renderOrder=1,d.add(dn);const zn=new He,Er=7,Es=[],Sn=[],kr=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));kr.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const z=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(z.greaterThan(0),()=>{cs()})});const U=b(.65).add(w.mul(.25));return K(.14,.72,1.05).mul(U).mul(.32).mul(L)})(),kr.opacityNode=L;for(let U=0;U<Er;U++){const z=-.85+1.7*U/(Er-1),J=Math.sqrt(Math.max(.15,1-z*z)),re=u*.86*J,ie=Math.max(.18,re-.14),ge=h(new qo(ie,re,48));ge.rotateX(-Math.PI/2);const be=new ae(ge,kr),we=z*l*.52;be.position.y=we,be.renderOrder=4,Es.push(be),Sn.push(we),zn.add(be)}v({id:"sapphire-disc-layers",internalName:"Internal_Prime_Grouped_Disc_Layering",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:.45,materialPreset:"sapphire"},zn,[0,0,0]);const Ma=n.stage1.vesselCount*3,Y=h(new zi(.068,24,16)),me=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));me.colorNode=K(.62,.62,.62),me.opacityNode=b(.55);const Ke=new Ce(Y,me,Ma);Ke.instanceMatrix.setUsage(Ja),Ke.renderOrder=6;const ot=new lt;for(let U=0;U<n.stage1.vesselCount;U++){const z=U*le/n.stage1.vesselCount;for(let J=0;J<3;J++){const re=U*3+J,ie=z+(J-1)*.14,ge=u*(.86+J*.08),be=(J-1)*.16;R.position.set(ge*Math.cos(ie),be,-ge*Math.sin(ie)),R.rotation.set(0,0,0),R.scale.set(1,1,1),R.updateMatrix(),Ke.setMatrixAt(re,R.matrix);const[we,ze,ct]=No(U,n.stage1.vesselCount);ot.setRGB(we,ze,ct),Ke.setColorAt(re,ot)}}Ke.instanceMatrix.needsUpdate=!0,Ke.instanceColor&&(Ke.instanceColor.needsUpdate=!0),v({id:"sapphire-phase-bubbles",internalName:"Prime_Grouped_Phase_Domain_Bubbles_12ch_S3",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:.25,materialPreset:"fluidActive"},Ke,[0,0,0]);const Hs=new He,ks=h(new en(u*1.12,.055,24,72));ks.rotateX(Math.PI/2);const _n=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));_n.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const J=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(J.greaterThan(0),()=>{cs()})});const U=b(.6).add(w.mul(.35)).add(y.mul(4)),z=xe(B.mul(2.5),b(0),b(1));return st(K(.12,.42,.58),K(.58,.38,.12),z).mul(U).mul(.32).mul(L)})(),_n.opacityNode=L;const Gn=new ae(ks,_n);Gn.renderOrder=5;const Tr=new ae(h(new en(u*.62,.032,24,64)).rotateX(Math.PI/2),_n);Tr.renderOrder=5,Hs.add(Gn,Tr),v({id:"sapphire-acoustic-lens",internalName:"Acoustic_Standing_Wave_Modulation_Lens",parentId:null,layer:1,explodeAxis:[0,1,0],explodeDistance:.68,materialPreset:"channelWave"},Hs,[0,0,0]);const Kr=new He,qn=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));qn.colorNode=he(()=>{const U=b(.55).add(xe(Te(k),b(0),b(1.5)).mul(.55));return K(.1,.46,.34).mul(U).mul(.32).mul(L)})(),qn.opacityNode=L;const Pa=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Pa.colorNode=he(()=>{const U=b(.55).add(xe(Te(T),b(0),b(1.5)).mul(.55));return K(.52,.32,.1).mul(U).mul(.32).mul(L)})(),Pa.opacityNode=L;for(let U=0;U<n.stage1.vesselCount;U++){const z=U*le/n.stage1.vesselCount,J=(U+1)*le/n.stage1.vesselCount,re=.5*(z+J),ie=u*.9,ge=u*1.1,be=new ho([new Ee(u*Math.cos(z),.04,-u*Math.sin(z)),new Ee(ge*Math.cos(z+.16),.11,-ge*Math.sin(z+.16)),new Ee(ie*Math.cos(re),.08,-ie*Math.sin(re)),new Ee(u*Math.cos(J),.04,-u*Math.sin(J))]),we=new ae(h(new mo(be,14,.018,6,!1)),qn);we.renderOrder=5;const ze=new ho([new Ee(u*Math.cos(J),-.04,-u*Math.sin(J)),new Ee(ge*Math.cos(J-.16),-.11,-ge*Math.sin(J-.16)),new Ee(ie*Math.cos(re),-.08,-ie*Math.sin(re)),new Ee(u*Math.cos(z),-.04,-u*Math.sin(z))]),ct=new ae(h(new mo(ze,14,.018,6,!1)),Pa);ct.renderOrder=5,Kr.add(we,ct)}v({id:"sapphire-mirrored-tesla",internalName:"Symmetrical_Mirrored_Tesla_Valve_Exchange_Channels",parentId:null,layer:-1,explodeAxis:[0,-1,0],explodeDistance:.55,materialPreset:"channelWave"},Kr,[0,0,0]);const $s=new Xm(Math.min(ba,Math.max(64,t))),jr=h(new yl(.03,1)),Cr=g(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Cr.colorNode=he(()=>{const U=Se(qt),z=Se(St.sub(Re)),J=xe(Te(Ae(U,z)),b(0),b(1)),re=Ue(et(b(0),b(1),J),b(1.6)),ie=st(b(.85),b(2.3),et(b(.72),b(1),J));return K(Be(ie.mul(re),b(0)))})();const Fr=new He,Yr=new wl,rr=new lt,ci=U=>{const z=new Ce(jr,Cr,U);return z.count=0,z.instanceMatrix.setUsage(Ja),z.frustumCulled=!1,z.renderOrder=8,z.userData.cadPartId="sapphire-authoritative-particles",Yr.makeTranslation(0,0,0),rr.setRGB(.2,.85,.7),z.setMatrixAt(0,Yr),z.setColorAt(0,rr),z.instanceMatrix.needsUpdate=!0,z.instanceColor&&(z.instanceColor.setUsage(Ja),z.instanceColor.needsUpdate=!0),z};let Et=ci($s.maxParticles),ar=$s.maxParticles;Fr.add(Et);const ui=U=>{if(U<=ar)return;Fr.remove(Et),Et.dispose();const z=Math.min(ba,U);Et=ci(z),ar=z,Fr.add(Et)};v({id:"sapphire-authoritative-particles",internalName:"Authoritative_Adaptive_ABI_V2_and_RV32_Particle_Population",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"coreFilament"},Fr,[0,0,0]);let li=null;const di=U=>{ui($s.maxParticles);const z=Math.min(U.renderedParticleCount,ar);Et.count=z;const J=z<=128?1.65:z<=2048?.95:z<=16384?.58:.4,re=Et.instanceMatrix.array,ie=$s.positionArray,ge=$s.colorArray;for(let be=0;be<z;be++){const we=be*16,ze=be*3,ct=U.selectedParticleRenderedSlot===be,Ot=ct?J*2.2:J;re[we+0]=Ot,re[we+1]=0,re[we+2]=0,re[we+3]=0,re[we+4]=0,re[we+5]=Ot,re[we+6]=0,re[we+7]=0,re[we+8]=0,re[we+9]=0,re[we+10]=Ot,re[we+11]=0,re[we+12]=ie[ze+0],re[we+13]=ie[ze+1],re[we+14]=ie[ze+2],re[we+15]=1,ct?rr.setRGB(1,.98,.55):hc(ge[ze+0],ge[ze+1],ge[ze+2],rr),Et.setColorAt(be,rr)}Et.instanceMatrix.needsUpdate=!0,Et.instanceColor&&(Et.instanceColor.needsUpdate=!0),M.value=U.authoritativePhaseRad,li=U};return{schema:Ls,root:d,parts:_,setStage:U=>{zt.visible=U==="stage1",Xt.visible=U==="stage2",S.value=U==="stage2"?1:0},applyAuthoritativeFrame:(U,z)=>{const J=$s.syncFromProjectionFrame(U,z);return di(J),J},applyStackedV2Frame:(U,z)=>{const J=$s.syncFromStackedV2Frame(U,z);return di(J),J},applySolverSnapshot:U=>{w.value=U.instantCosPhiAc,y.value=U.parameters.epsRadialMag,B.value=U.parameters.alphaZCurv,x.value=U.parameters.epsAxialShift,k.value=U.mirroredTesla.branchForwardFlow,T.value=U.mirroredTesla.branchReverseFlow;const z=U.sectorOpticalIntensitiesTotal.reduce((ie,ge)=>ie+ge,0)/Math.max(1,U.sectorOpticalIntensitiesTotal.length);P.value=.35+.85*z,M.value=U.instantAcousticPhaseRad;const J=Math.max(.72,Math.min(1.28,U.radialMagEquator));Hs.scale.set(J,1,J);const re=U.axialShiftNorm*l*.52;for(let ie=0;ie<Es.length;ie++){const ge=-.85+1.7*ie/(Es.length-1),be=1+U.parameters.epsRadialMag*U.instantCosPhiAc*(1-U.parameters.alphaZCurv*ge*ge);Es[ie].scale.set(be,1,be),Es[ie].position.y=Sn[ie]+re}for(let ie=0;ie<n.stage1.vesselCount;ie++){const ge=U.activePhase12Mask>>>ie&1,be=U.sectorOpticalIntensitiesTotal[ie]??.5,[we,ze,ct]=No(ie,n.stage1.vesselCount);for(let Ot=0;Ot<3;Ot++){const pn=ie*3+Ot,$t=ge?.85+.5*be:.32+.35*be;ot.setRGB(Math.min(1,we*$t+(ge?.15:0)),Math.min(1,ze*$t+(ge?.25:.05)),Math.min(1,ct*$t+(ge?.08:.22))),Ke.setColorAt(pn,ot)}}Ke.instanceColor&&(Ke.instanceColor.needsUpdate=!0)},getPhysicalAnnotations:()=>of,getAuthoritativeBuffer:()=>$s,getLastSyncResult:()=>li,getAuthoritativeMesh:()=>Et,updateGateVisuals:(U,z,J,re,ie=0)=>{A.value=ie;const ge=Lc(ie),be=ie>.06;tt.visible=be,Zt.visible=be,zn.visible=be,Hs.visible=be,Kr.visible=be,cn.visible=be;const we=Math.max(0,Math.min(1,(ge.explode-.08)/.37)),ze=we*we*(3-2*we);if(dn.visible=ge.showGuides&&be,dn.visible){const[ct,Ot]=ge.guideSpanY,pn=Wn.getAttribute("position");for(let $t=0;$t<Vs.length;$t++)pn.setY($t*2,ct),pn.setY($t*2+1,Ot);pn.needsUpdate=!0,Rr.opacity=.25*ge.guideOpacity*ze}},dispose:()=>{Et.dispose(),p.forEach(U=>U.dispose()),f.forEach(U=>U.dispose()),m.dispose()}}}function uf(){return{uSectionEnabled:it(0),uSectionNormal:it(new Ee(0,0,1)),uSectionOrigin:it(new Ee(8.4,0,0))}}function oi(s){return he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const e=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(e.greaterThan(0),()=>{cs()})})})}function Yf(s){const e=new gl(s),t=new bl;t.background=new lt(0);const n=(l,u,d)=>{const _=new Pe({side:nn});return _.colorNode=K(l,u,d),_},r=n(.65,1.05,1.75),a=new ae(new zo(18,2.8),r);a.position.set(-16,3.2,-3.5),a.lookAt(0,0,0),t.add(a);const i=n(1.35,.92,.52),o=new ae(new zo(18,2.8),i);o.position.set(16,3.2,4.5),o.lookAt(0,0,0),t.add(o);const c=e.fromScene(t,.06);return r.dispose(),i.dispose(),a.geometry.dispose(),o.geometry.dispose(),e.dispose(),c.texture}function Gd(){return he(()=>{const s=Se(qt),e=Se(St.sub(Re)),t=r_(e.negate(),s),n=xe(Te(Ae(s,e)),b(0),b(1)),r=Be(b(1).sub(n),b(1e-5)),a=b(.04219),i=a.add(b(1).sub(a).mul(Ue(r,b(5)))),o=b(.14).add(Ue(r,b(1.35)).mul(1.15)).add(i.mul(1.85)),c=Se(K(.46,.66,-.59)),l=Se(K(.74,-.14,.66)),u=Se(K(-.48,.74,.47)),d=Ae(t,c),_=Ae(t,l),p=Ae(t,u),f=et(b(.46),b(.62),d),h=b(1).div(Be(d,b(.25))),g=_.mul(h),m=p.mul(h),v=et(b(0),b(.085),b(.4).sub(Te(g))),M=et(b(0),b(.026),b(.056).sub(Te(m))),S=_s(m.mul(m).mul(-1200)).mul(v),w=v.mul(M.mul(.65).add(S.mul(.35))).mul(f),y=Se(K(-.38,.72,-.58)),B=et(b(.986),b(.994),xe(Ae(t,y),b(0),b(1))),x=Se(K(.64,.68,.36)),P=et(b(.987),b(.995),xe(Ae(t,x),b(0),b(1))),k=Se(K(.56,.68,-.47)),T=Ue(xe(Ae(t,k),b(0),b(1)),b(520)).mul(1.85),A=i.mul(Ue(r,b(4.4))),L=Ue(r,b(12)).mul(.32),F=K(1.35,1.34,1.3).mul(w).mul(o),N=K(1.22,1.26,1.32).mul(B.mul(.85).add(P.mul(.75)).add(T)).mul(o),D=K(.64,.8,.98).mul(A.mul(.34).add(L)),C=F.add(N).add(D);return qi(C,b(1))})}function Qf(s,e,t){const n=oi(t);if(yc[s].physicalGlass){const i=new Us({color:new lt(16777215),roughness:.008,metalness:0,ior:1.517,transmission:.985,thickness:.045,attenuationColor:new lt(16186111),attenuationDistance:42,clearcoat:0,reflectivity:0,envMapIntensity:0,transparent:!1,depthWrite:!1,side:Zn});return i.emissiveNode=he(()=>(n(),K(0,0,0)))(),i}const r=new Pe({transparent:!0,depthWrite:!1,side:Zn,blending:Fe}),a=Gd();return r.colorNode=he(()=>(n(),a().xyz.mul(.88)))(),r.opacityNode=b(1),r}function Jf(s,e){const t=oi(e),n=Gd(),r=new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:Zn});return r.colorNode=he(()=>(t(),n().xyz.mul(.9)))(),r.opacityNode=b(1),r}function Xf(s,e,t){const n=oi(e),r=new Pe({toneMapped:!1,side:Zn}),a=1;return r.colorNode=he(()=>(n(),K(2.15,1.62,.94).mul(b(a).mul(t))))(),r}function Zf(s,e,t){const n=oi(e),r=new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1,side:Zn}),a=.44;return r.colorNode=he(()=>{n();const i=Se(qt),o=Se(St.sub(Re)),c=xe(Te(Ae(i,o)),b(0),b(1)),l=Ue(Be(c,b(1e-5)),b(4.2));return K(1,.4,.03).mul(b(a).mul(l).mul(t))})(),r.opacityNode=b(1),r}function e2(s,e,t){const n=oi(t),r=new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn}),a=s===0?.56:s===1?.46:.38;return r.colorNode=he(()=>{n();const i=Se(qt),o=Se(St.sub(Re)),c=xe(Te(Ae(i,o)),b(0),b(1)),l=Ue(Be(b(1).sub(c),b(1e-5)),b(2.6)),u=Wr("aVzHat","float"),d=Bl(u.mul(3.4)),_=K(1,.38,.05).mul(Be(d,b(0))),p=K(.05,.32,1).mul(Be(d.negate(),b(0))),f=K(.7,.82,.96).mul(b(1).sub(Te(d))).mul(.24);return _.add(p).add(f).mul(l.mul(.85).add(.1)).mul(e).mul(a)})(),r.opacityNode=b(1),r}function lf(s,e){return he(()=>{const t=Re,n=St.sub(t),r=Se(n),a=xe(b(1).sub(Te(r.y)),b(0),b(1)),i=Ue(Be(a,b(1e-5)),b(1.65)).mul(e),o=K(0).toVar();for(let c=0;c<12;c++){const l=Vo(s,Qn(b(c+.5).div(12),b(.5))),u=l.xyz,d=l.w,_=t.xz.sub(u.xz),p=St.xz.sub(u.xz),f=p.div(Be(p.length(),b(1e-4))),h=Qn(f.y.negate(),f.x),g=Ae(_,f),m=Ae(_,h),v=g.sub(.78),M=b(1).add(d.mul(Q0)),S=b(3.25).mul(M),w=b(.86).mul(M),y=v.mul(v).div(S.mul(S)).add(m.mul(m).div(w.mul(w))),B=_s(y.mul(-2.45)),x=_s(y.mul(-.62)).mul(.62),P=Be(u.y.sub(-1.3),b(0)),k=_s(P.mul(-.18)),T=b(.92).add(d.mul(.16)),A=xe(d.mul(.55).add(.45),b(.08),b(1)),L=xe(b(1).sub(d.mul(.45)),b(.28),b(1.25)),F=K(.68,.38,.11).mul(B).mul(A),N=K(.04,.26,.68).mul(x).mul(L);o.addAssign(F.add(N).mul(k).mul(T))}return o.mul(i).mul(.5)})}function t2(s){const e=new Float32Array(48),t=new Ml(e,12,1,Pl,Al);t.minFilter=Gi,t.magFilter=Gi,t.generateMipmaps=!1,t.needsUpdate=!0;const n=it(1),r=lf(t,n),a=(o,c,l)=>{n.value=l;let u=!1;for(let d=0;d<12;d++){const _=d*3,p=d*4,f=o[_],h=o[_+1],g=o[_+2],m=c[d];(Math.abs(e[p]-f)>1e-5||Math.abs(e[p+1]-h)>1e-5||Math.abs(e[p+2]-g)>1e-5||Math.abs(e[p+3]-m)>1e-4)&&(e[p]=f,e[p+1]=h,e[p+2]=g,e[p+3]=m,u=!0)}u&&(t.needsUpdate=!0)};if(yc[s].planarReflection){const o=s_({resolutionScale:.3});o.target.rotateX(-Math.PI/2);const c=n_(o,Qn(2.8,2.8),7),l=new Pe;return l.colorNode=he(()=>{const u=Re,d=St.sub(u),_=Se(d),p=xe(b(1).sub(Te(_.y)),b(0),b(1)),f=Ue(Be(p,b(1e-5)),b(1.85)),h=u.xz.length(),g=_s(h.mul(h).mul(-.0024)),m=d.length(),v=_s(m.mul(m).mul(-24e-5)),M=qe(u.x.mul(1.4).add(qe(u.z.mul(1.1)))).mul(.5).add(.5),S=st(b(.93),b(1),M),w=f.mul(g).mul(v).mul(S).mul(.4),y=Be(c.rgb,K(0)),B=y.div(K(1).add(y.mul(.75))),x=K(.0045,.0062,.0092).mul(g).mul(f).mul(n),P=r().mul(.68);return x.add(B.mul(w)).add(P)})(),{material:l,reflectorTarget:o.target,vesselStateTex:t,vesselStateData:e,updateVessels:a,dispose:()=>{l.dispose(),t.dispose()}}}const i=new Pe;return i.colorNode=he(()=>{const o=Re,c=Se(St.sub(o)),l=xe(b(1).sub(Te(c.y)),b(0),b(1)),u=Ue(Be(l,b(1e-5)),b(1.75)),d=o.xz.length(),_=_s(d.mul(d).mul(-.0026));return K(.0042,.0058,.0088).mul(_).mul(u).mul(n).add(r().mul(1.15))})(),{material:i,reflectorTarget:null,vesselStateTex:t,vesselStateData:e,updateVessels:a,dispose:()=>{i.dispose(),t.dispose()}}}const Wo=[4/255,6/255,8/255];function df(s,e,t,n){const r=yc[n],a=it(0);if(!r.bloom&&!r.grainVignette)return{postProcessing:null,setGrainPhase:()=>{},render:()=>s.render(e,t),dispose:()=>{}};const i=new a_(s);i.outputColorTransform=!1;const c=i_(e,t).getTextureNode("output"),l=qi(ca(Be(c.rgb,K(0)),K(8)),b(1));let u=l;if(r.bloom){const _=o_(l,n==="high"?.46:.36,.24,.85);u=l.add(_)}const d=c_(u,Rl,u_);return i.outputNode=he(()=>{const _=l_,p=fo.x.div(fo.y),f=_.sub(.5).mul(Qn(p,1)),h=tu(f).div(tu(Qn(p,1).mul(.5))),g=b(1).sub(et(.38,.98,h).mul(r.grainVignette?.26:0)),m=El(_.mul(fo)).add(Qn(a.mul(17.31),a.mul(31.73))),M=d_(qe(Ae(m,Qn(12.9898,78.233))).mul(43758.5453)).sub(.5).mul(r.grainVignette?.011:0),S=d.rgb.mul(g).mul(b(1).add(M)),w=K(Wo[0],Wo[1],Wo[2]),y=w.add(K(1).sub(w).mul(S));return qi(xe(y,K(0),K(1)),b(1))})(),{postProcessing:i,setGrainPhase:_=>{a.value=_%4096},render:()=>i.render(),dispose:()=>i.dispose()}}function _f({hardware:s}){const e=s==="sapphire";return Ss.jsxs(Ss.Fragment,{children:[Ss.jsx("hemisphereLight",{args:["#8fa6c2","#000000",.07]}),Ss.jsx("directionalLight",{position:[-3,13.5,-5],intensity:2.3,color:"#fff3e4"}),Ss.jsx("pointLight",{position:e?[4.6,.4,3.4]:[5.2,.2,3.8],intensity:e?3.2:2.2,distance:6.5,decay:2,color:"#ffae5e"})]})}function pf(s,e,t){const n=[new Xe(0,-.34),new Xe(s-t*.6,-.34),new Xe(s,-.34+t*.6),new Xe(s,-t),new Xe(s-t,0),new Xe(0,0)];return new Zi(n,128)}const hf=Ge.forwardRef(function({hardware:e,baseY:t,onDoubleClick:n},r){const a=e==="sapphire"?3.95:4,i=.34,o=Ge.useMemo(()=>pf(a,i,.07),[a]),c=Ge.useMemo(()=>new Ya(a*3.2,96),[a]),l=Ge.useMemo(()=>{const d=af();return d.emissiveNode=he(()=>{const _=Re.xz.length(),p=et(.85,.98,qt.y),f=_s(_.mul(_).mul(-.42)).mul(p);return K(.004,.012,.014).mul(f)})(),d},[]),u=Ge.useMemo(()=>{const d=new Pe({transparent:!1,depthWrite:!0});return d.colorNode=he(()=>{const _=Re.xz.length(),p=_s(Be(_.sub(a*.92),b(0)).mul(-1.6)).mul(b(1).sub(et(a*1.05,a*2.4,_))),f=_s(Te(_.sub(a)).mul(-14)).mul(.6);return K(.0016,.0026,.0036).mul(p.add(f))})(),d},[a]);return Ge.useEffect(()=>()=>{o.dispose(),c.dispose(),l.dispose(),u.dispose()},[o,c,l,u]),Ss.jsxs("group",{ref:r,position:[0,t,0],children:[Ss.jsx("mesh",{geometry:o,material:l,onDoubleClick:n}),Ss.jsx("mesh",{geometry:c,material:u,position:[0,-i-.002,0],rotation:[-Math.PI/2,0,0]})]})});function mf(s){let e=s>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function ff(s=8){const e=[],t=[],n=[];for(let a=0;a<=s;a++){const i=a/s;e.push(i,-1,0,i,1,0),t.push(i,0,i,1)}for(let a=0;a<s;a++){const i=a*2;n.push(i,i+1,i+2,i+2,i+1,i+3)}const r=new ti;return r.setAttribute("position",new su(e,3)),r.setAttribute("uv",new su(t,2)),r.setIndex(n),r}function ki(s,e,t){const n=Math.min(s,e,t)*.08;return new Ci(s,e,t,2,n)}function kn(s,e,t,n=96){const r=e*.5,a=Math.min(t,r*.45,s*.2),i=[new Xe(0,-r),new Xe(s-a,-r),new Xe(s,-r+a),new Xe(s,r-a),new Xe(s-a,r),new Xe(0,r)];return new Zi(i,n)}function ws(s,e,t,n,r=48){const a=t*.5,i=Math.min(n,a*.4,(e-s)*.35),o=[new Xe(s,-a),new Xe(e-i,-a),new Xe(e,-a+i),new Xe(e,a-i),new Xe(e-i,a),new Xe(s+i*.6,a),new Xe(s,a-i*.6),new Xe(s,-a)];return new Zi(o,r)}async function gf(){try{const s=await fetch("/visualizer/device/aquarius_d12_plates.bin");if(!s.ok)return null;const e=await s.arrayBuffer(),t=new Uint32Array(e,0,6);if(t[0]!==1095844913)return null;const n=t[1],r=t[2],a=t[3],i=t[4],o=t[5];let c=24;const l=M=>{const S=new Float32Array(e,c,M);return c+=M*4,S},u=M=>{const S=new Uint32Array(e,c,M);return c+=M*4,S},d=l(n*3),_=l(n*3),p=u(r),f=l(a*3),h=l(a*3),g=u(i),m=new ti;m.setAttribute("position",new hr(d,3)),m.setAttribute("normal",new hr(_,3)),m.setIndex(new hr(p,1)),m.computeBoundingSphere();const v=new ti;return v.setAttribute("position",new hr(f,3)),v.setAttribute("normal",new hr(h,3)),v.setIndex(new hr(g,1)),v.computeBoundingSphere(),{lower:m,upper:v,version:o}}catch{return null}}async function fl(s){const e=Dc,t=e.mmToScene,n=e.outerRadiusMm*t,r=e.plateHalfThicknessMm*t,a=e.rEffMm*t,i=e.hEffMm*t,o=e.rCutMm*t,c=e.hCutMm*t,l=e.rStarMm*t,u=e.rRingMm*t,d=e.dChanMm*.5*t,_=e.rRefNullMm*t,p=e.hRefNullMm*t,f=e.rSealOutMm*t,h=e.rSealInMm*t,g=e.rSealNullMm*t,m=e.rBoltOutMm*t,v=e.rBoltInMm*t,M=e.rBoltNullMm*t,S=e.rDowelMm*t,w=e.rTriodosMm*t,y=Fn.degToRad(e.angTriodosDeg),B=w*Math.cos(y),x=-w*Math.sin(y),P=e.baseplateRadiusMm*t,k=e.baseplateHeightMm*t,T=e.baseplateFootHeightMm*t,A=new He,L=new Map,F=[],N=[],D=[],C=I=>(F.push(I),I),O=I=>(N.push(I),I),R=zd(s),j=(I,H,ee)=>{H.position.set(ee[0],ee[1],ee[2]),H.userData.cadPartId=I.id,H.traverse(pe=>{pe.userData.cadPartId=I.id}),A.add(H),L.set(I.id,{node:I,object:H,basePos:new Ee(...ee)})},q=it(17.5),Q=it(new Ee(6.8,4.6,7.6)),$=it(0),Z=it(0),se=it(0),ne=it(0),W=it(.8660254),te=it(1),_e=it(.25),fe=it(0),ce=et(b(.08),b(.45),fe),G=new vl,Me=[];for(let I=0;I<e.nCells;I++){const H=(I+.5)*le/e.nCells;Me.push([m*Math.cos(H),-m*Math.sin(H)]),Me.push([v*Math.cos(H),-v*Math.sin(H)])}for(let I=0;I<6;I++){const H=Fn.degToRad(I*60+30);Me.push([M*Math.cos(H),-M*Math.sin(H)])}const We=new He,ye=Me.length,tt=C(kn(3.45*t,3.9*t,.45*t,24)),$e=C(new xt(1.65*t,1.65*t,1.8*t,6)),Pt=C(ws(2.2*t,4.4*t,.9*t,.18*t,24)),ss=C(new xt(1.92*t,1.92*t,84*t,24)),It=C(new xt(3.8*t,3.8*t,3.4*t,6)),At=new Ce(tt,R.stainless,ye),zt=new Ce($e,R.stainlessDarkRecess,ye),Yt=new Ce(Pt,R.stainless,ye),Qt=new Ce(ss,R.stainless,ye),dt=new Ce(It,R.stainless,ye);for(let I=0;I<ye;I++){const[H,ee]=Me[I];G.rotation.set(0,0,0),G.scale.set(1,1,1),G.position.set(H,r-1.95*t+.5*t,ee),G.updateMatrix(),At.setMatrixAt(I,G.matrix),G.position.set(H,r+.35*t,ee),G.updateMatrix(),zt.setMatrixAt(I,G.matrix),G.position.set(H,r-4.05*t,ee),G.updateMatrix(),Yt.setMatrixAt(I,G.matrix),G.position.set(H,-.5*t,ee),G.updateMatrix(),Qt.setMatrixAt(I,G.matrix),G.position.set(H,-r+2.2*t,ee),G.updateMatrix(),dt.setMatrixAt(I,G.matrix)}At.instanceMatrix.needsUpdate=!0,zt.instanceMatrix.needsUpdate=!0,Yt.instanceMatrix.needsUpdate=!0,Qt.instanceMatrix.needsUpdate=!0,dt.instanceMatrix.needsUpdate=!0,We.add(At,zt,Yt,Qt,dt);const Bt=new He,Ms=C(ws(72.6*t,76.2*t,2.4*t,.45*t,84)),Jt=new ae(Ms,R.anodizedBase);Jt.position.y=r+2.4*t,Bt.add(Jt);const bn=C(ws(73.4*t,75.4*t,.7*t,.14*t,84)),rn=new ae(bn,R.stainless);rn.position.y=r+3.8*t,Bt.add(rn);const an=C(ki(8.2*t,3.6*t,5.4*t)),Ns=new Ce(an,R.anodizedBase,4),nt=C(new xt(1.7*t,1.7*t,1.2*t,24)),rt=new Ce(nt,R.machinedBrass,4);for(let I=0;I<4;I++){const H=I*le/4,ee=80.5*t*Math.cos(H),pe=-80.5*t*Math.sin(H);G.position.set(ee,r+3*t,pe),G.rotation.set(0,H,0),G.scale.set(1,1,1),G.updateMatrix(),Ns.setMatrixAt(I,G.matrix);const X=85.5*t*Math.cos(H),ue=-85.5*t*Math.sin(H);G.position.set(X,r+1.4*t,ue),G.rotation.set(0,0,0),G.updateMatrix(),rt.setMatrixAt(I,G.matrix)}Ns.instanceMatrix.needsUpdate=!0,rt.instanceMatrix.needsUpdate=!0,Bt.add(Ns,rt);const _t=C(ki(57.5*t,1.9*t,3.4*t)),vt=new ae(_t,R.anodizedBase);vt.position.set(44.5*t,r+2.6*t,0),Bt.add(vt);const Ps=C(ws(13.2*t,16.4*t,2.2*t,.4*t,48)),tr=new ae(Ps,R.stainless);tr.position.set(0,r+2.4*t,0),Bt.add(tr),We.add(Bt),j({id:"m4-fasteners-encoder",internalName:"30x_M4_316SS_SHCS_Fasteners_and_G4_Optical_Encoder_Ring",parentId:null,layer:3,explodeAxis:[0,1,0],explodeDistance:3.55,materialPreset:"stainless",gates:["overview","G4"]},We,[0,0,0]);const ns=await gf(),ps=!!(ns&&ns.version>=2),Ws=C(ps&&ns?ns.lower:kn(n,r,e.plateChamferMm*t,96)),on=C(ps&&ns?ns.upper:kn(n,r,e.plateChamferMm*t,96)),Xt=new He,hs=new ae(on,R.pmmaUpper);hs.renderOrder=7,ps||(hs.position.y=r*.5),Xt.add(hs);const ms=C(new en(n-.8*t,.36*t,10,128)),rs=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe}));rs.colorNode=he(()=>(Ve(s.uSectionEnabled.greaterThan(.5),()=>{const I=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(I.greaterThan(0),()=>{cs()})}),K(.46,.62,.78).mul(.32)))(),rs.opacityNode=b(1);const As=new ae(ms,rs);As.rotation.x=Math.PI/2,As.position.y=r-.8*t,As.renderOrder=8;const Vt=new ae(ms,rs);Vt.rotation.x=Math.PI/2,Vt.position.y=.55*t,Vt.renderOrder=8,Xt.add(As,Vt),j({id:"plate-upper",internalName:"Upper_Cast_PMMA_Optical_Plate_240x40mm",parentId:null,layer:2,explodeAxis:[0,1,0],explodeDistance:2.05,materialPreset:"pmma",gates:["overview","G1","G2","G3","G4"]},Xt,[0,.002,0]);const Rt=new He,Un=C(kn(10.8*t,3.6*t,.5*t,48)),vn=C(ws(9.6*t,12.2*t,4.2*t,.45*t,48)),fs=new Ce(Un,R.sapphire,e.nCells),Bs=new Ce(vn,R.stainless,e.nCells);fs.renderOrder=6;for(let I=0;I<e.nCells;I++){const H=I*le/e.nCells,ee=u*Math.cos(H),pe=-u*Math.sin(H);G.position.set(ee,r-5.2*t,pe),G.rotation.set(0,0,0),G.scale.set(1,1,1),G.updateMatrix(),fs.setMatrixAt(I,G.matrix),G.position.set(ee,r-4.4*t,pe),G.updateMatrix(),Bs.setMatrixAt(I,G.matrix)}fs.instanceMatrix.needsUpdate=!0,Bs.instanceMatrix.needsUpdate=!0,Rt.add(fs,Bs);const gt=C(ws(_,18*t,5.2*t,.6*t,48)),Ut=new ae(gt,R.stainless);Ut.position.set(0,c+2.6*t,0),Rt.add(Ut);const yn=C(kn(_*.98,3.2*t,.4*t,48)),On=new ae(yn,R.sapphire);On.position.set(0,c+1.6*t,0),On.renderOrder=6,Rt.add(On);const cn=new He;cn.position.set(B,r-4.2*t,x);const $r=new ae(C(ws(3.6*t,5.8*t,6.8*t,.35*t,32)),R.woundCopper),Sr=new ae(C(new xt(3.3*t,3.3*t,8.2*t,24)),R.ferrite),Ln=new ae(C(ws(3.2*t,6.4*t,1.2*t,.25*t,32)),R.machinedBrass);Ln.position.y=3.8*t;const Mr=Ln.clone();Mr.position.y=-3.8*t,cn.add($r,Sr,Ln,Mr),Rt.add(cn);const Dn=new ae(C(new en(f,.95*t,12,112)),R.viton);Dn.rotation.x=Math.PI/2,Dn.position.y=.04;const Pr=new ae(C(new en(g,.9*t,12,48)),R.viton);Pr.rotation.x=Math.PI/2,Pr.position.y=.04,Rt.add(Dn,Pr),j({id:"upper-seals-optics",internalName:"Upper_Sapphire_Pole_Windows_Quartz_Collars_and_Triodos_Kelvin_Coil",parentId:null,layer:1,explodeAxis:[0,1,0],explodeDistance:1.18,materialPreset:"sapphire",gates:["overview","G2","G3","G4"]},Rt,[0,0,0]);const gs=V0(2048),Zt=gs.tableSize,wn=new Float32Array(Zt*5*4);for(let I=0;I<5;I++){const H=I*Zt;for(let ee=0;ee<Zt;ee++){const pe=gs.inverseTables[H+ee],X=(ee+1)%Zt;let ue=gs.inverseTables[H+X];X===0&&(ue+=le);const ke=(H+ee)*4;wn[ke]=pe,wn[ke+1]=ue,wn[ke+2]=gs.shellA[I],wn[ke+3]=gs.shellPeriod[I]}}const pt=new Ml(wn,Zt,5,Pl,Al);pt.minFilter=Gi,pt.magFilter=Gi,pt.wrapS=__,pt.wrapT=p_,pt.generateMipmaps=!1,pt.needsUpdate=!0,D.push(pt);const un=mf(20261129),sr=[],Rs=[],Ar=520/12e3;let nr=0;for(let I=0;I<e.nCells;I++)for(let H=0;H<5;H++){const ee=Math.max(14,Math.round(L0[H]*Ar));for(let pe=0;pe<ee;pe++){const X=un()*le,ue=un()*le,ke=.0024+un()*.0015;sr.push(X,ue,ke,H),Rs.push(I,.75+un()*.5,un()*le,0),nr++}}const xn=ff(8),zs=C(new Qa);zs.index=xn.index,zs.setAttribute("position",xn.getAttribute("position")),zs.setAttribute("uv",xn.getAttribute("uv")),zs.instanceCount=nr,zs.setAttribute("aSeed0",new ha(new Float32Array(sr),4)),zs.setAttribute("aSeed1",new ha(new Float32Array(Rs),4)),zs.boundingSphere=new h_(new Ee(0,0,0),4.5);const Ht=Wr("aSeed0","vec4"),Gs=Wr("aSeed1","vec4"),Nn=b(Zt),Br=b(1/le),qs=he(([I,H,ee,pe,X])=>{const ue=I.sub(1).mul(D0),ke=q.add(ue).mul(ja),Ye=pe.add(.5).div(5),Ze=Vo(pt,Qn(b(.5).div(Nn),Ye)),je=Ze.z,at=Ze.w,yt=H.add(b(le).div(at).mul(ke)),bs=Fi(Fi(yt,b(le)).add(b(le)),b(le)).mul(Br).mul(Nn),js=El(bs),Ys=bs.sub(js),Pn=Vo(pt,Qn(js.add(.5).div(Nn),Ye)),Ts=st(Pn.x,Pn.y,Ys),Cs=b(.5).sub(je.mul(Cn(Ts))),Fs=m_(Be(Cs,b(1e-6))),Qs=je.mul(qe(Ts)).div(Fs),An=ee.add(ke.mul(Di)),ht=Fs.mul(qe(An)).mul(a),Zr=Fs.mul(Cn(An)).mul(a),wt=Qs.mul(i),Ia=X.mul(le/e.nCells),fi=Cn(Ia).mul(u),Gt=qe(Ia).mul(u).negate(),Qd=b(1).sub(Cs.mul(2)).sub(Qs.mul(Qs));return qi(fi.add(ht),wt,Gt.add(Zr),Qd)}),Vs=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));Vs.positionNode=he(()=>{const I=Yn().x,H=Yn().y.mul(2).sub(1),ee=qs(I,Ht.x,Ht.y,Ht.w,Gs.x),pe=qs(ca(I.add(.08),b(1)),Ht.x,Ht.y,Ht.w,Gs.x),X=qs(Be(I.sub(.08),b(0)),Ht.x,Ht.y,Ht.w,Gs.x),ue=Q.sub(ee.xyz),ke=Be(ue.length(),b(1)),Ye=ue.div(ke),Ze=Se(pe.xyz.sub(X.xyz).add(K(1e-5,0,0))),je=Se(f_(Ze,Ye).add(K(0,1e-5,0))),at=b(.24).add(b(.76).mul(Ue(Be(I,b(1e-4)),b(1.2)))),yt=Be(Ht.z.mul(at),ke.mul(58e-5).mul(at));return ee.xyz.add(je.mul(H.mul(yt)))})(),Vs.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const Qs=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(Qs.greaterThan(0),()=>{cs()})});const I=Yn().x,H=Yn().y.mul(2).sub(1),ee=_s(H.mul(H).mul(-2.3)),pe=qs(I,Ht.x,Ht.y,Ht.w,Gs.x),X=Bl(pe.w.mul(4)),ue=Gs.x.mul(le/e.nCells),ke=Cn(q.mul(us).sub(ue)),Ye=Cn(q.mul(us*3).sub(ue.mul(3))),Ze=Cn(q.mul(us*5).sub(ue.mul(5))),je=ke.mul(.58).add(Ye.mul(.26)).add(Ze.mul(.16)),at=xe(Te(X),b(0),b(1)),yt=Be(X,b(0)),hn=Be(X.negate(),b(0)),bs=Ue(b(1).sub(at),b(3)),js=K(1,.38,.055).mul(yt),Ys=K(.035,.18,.82).mul(hn),Pn=K(.42,.56,.64).mul(bs),Ts=b(1).add(je.mul(J0*1.35)).add(se.mul(.28)).add(ne.mul(.22)),Cs=b(.1).add(b(.9).mul(Ue(Be(I,b(1e-4)),b(1.45)))),Fs=js.add(Ys).add(Pn).mul(Cs).mul(ee).mul(Ts).mul(.3);return ca(Fs,K(.48))})(),Vs.opacityNode=b(1);const as=new He,Wn=new Ce(zs,Vs,nr);Wn.frustumCulled=!1,Wn.renderOrder=3,as.add(Wn);const Rr=C(new zi(1,28,22));Rr.scale(o*.992,c*.992,o*.992);const dn=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:Zn}));dn.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const X=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(X.greaterThan(0),()=>{cs()})});const I=Se(qt),H=Se(St.sub(Re)),ee=xe(Te(Ae(I,H)),b(0),b(1)),pe=Ue(Be(b(1).sub(ee),b(1e-5)),b(3.4));return K(.08,.28,.62).mul(pe).mul(.3)})(),dn.opacityNode=ce;const zn=C(new en(l,.006,10,64));zn.rotateX(Math.PI/2);const Er=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));Er.colorNode=he(()=>(Ve(s.uSectionEnabled.greaterThan(.5),()=>{const I=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(I.greaterThan(0),()=>{cs()})}),K(1.6,.92,.34).mul(b(.94).add($.mul(.06)))))();const Es=new Ce(Rr,dn,e.nCells);Es.renderOrder=2;const Sn=new Ce(zn,Er,e.nCells);Sn.renderOrder=4;for(let I=0;I<e.nCells;I++){const H=I*le/e.nCells;G.position.set(u*Math.cos(H),0,-u*Math.sin(H)),G.rotation.set(0,0,0),G.scale.set(1,1,1),G.updateMatrix(),Es.setMatrixAt(I,G.matrix),Sn.setMatrixAt(I,G.matrix)}Es.instanceMatrix.needsUpdate=!0,Sn.instanceMatrix.needsUpdate=!0,as.add(Es,Sn);const kr=C(new Ya(l,48)),Ma=C(new qo(l+.005,a*.98,48)),Y=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));Y.colorNode=he(()=>K(1,.44,.06).mul($.mul(.42)))(),Y.opacityNode=ce;const me=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));me.colorNode=he(()=>K(.08,.46,1).mul($.mul(.4)))(),me.opacityNode=ce;const Ke=new ae(kr,Y);Ke.rotation.x=-Math.PI/2,Ke.position.set(u,.002,0),Ke.renderOrder=3;const ot=new ae(Ma,me);ot.rotation.x=-Math.PI/2,ot.position.set(u,.001,0),ot.renderOrder=3,as.add(Ke,ot),j({id:"d12-cavities-water",internalName:"Twelve_Prolate_Ellipsoid_Cavities_R15_H30_Live_Circulation",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"fluidActive",gates:["overview","G1","G2","G3","G4"]},as,[0,0,0]);const Hs=new He,ks=C(new en(u,d*.98,14,160)),_n=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));_n.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const yt=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(yt.greaterThan(0),()=>{cs()})});const I=Yn().x.mul(le),H=qe(q.mul(us).sub(I)),ee=qe(q.mul(us*3).sub(I.mul(3))),pe=H.mul(.72).add(ee.mul(.28)),X=b(.58).add(b(.42).mul(qe(I.mul(24).sub(q.mul(us*24))))),ue=K(1,.38,.055).mul(Be(pe,b(0))),ke=K(.035,.18,.82).mul(Be(pe.negate(),b(0))),Ye=_s(pe.mul(pe).mul(-18)),Ze=K(.06,.65,.28).mul(Ye).mul(.22),je=b(.92).add(Z.mul(.65)).add(ne.mul(.25)),at=ue.add(ke).add(Ze).mul(X).mul(je).mul(.28);return ca(at,K(.48))})(),_n.opacityNode=ce;const Gn=new ae(ks,_n);Gn.rotation.x=Math.PI/2,Gn.renderOrder=3,Hs.add(Gn);const Tr=C(new en(d*1.95,d*.48,10,24)),Kr=new Float32Array(e.nCells);for(let I=0;I<e.nCells;I++)Kr[I]=(I+.5)*le/e.nCells;const qn=C(new Qa);qn.index=Tr.index,qn.setAttribute("position",Tr.getAttribute("position")),qn.setAttribute("aSeptumPhi",new ha(Kr,1)),qn.instanceCount=e.nCells;const Pa=Wr("aSeptumPhi","float"),$s=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));$s.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const pe=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(pe.greaterThan(0),()=>{cs()})});const I=Ue(Te(qe(q.mul(us).sub(Pa))),b(6)),H=K(.06,.82,.34),ee=K(1,.62,.18);return st(H,ee,I).mul(b(.05).add(I.mul(.34)))})(),$s.opacityNode=ce;const jr=new Ce(qn,$s,e.nCells);jr.renderOrder=4;for(let I=0;I<e.nCells;I++){const H=(I+.5)*le/e.nCells;G.position.set(u*Math.cos(H),0,-u*Math.sin(H)),G.rotation.set(0,H,0),G.scale.set(1,1,1),G.updateMatrix(),jr.setMatrixAt(I,G.matrix)}jr.instanceMatrix.needsUpdate=!0,Hs.add(jr),j({id:"a9-coupling-torus",internalName:"D12_Commensurate_Toroidal_Coupling_3mm_A9_and_A19_Velocity_Peak_Septa",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"channelWave",gates:["overview","G2","G4"]},Hs,[0,0,0]);const Cr=new He,Fr=new ae(C(new xt(_*.995,_*.995,p*.99,48,1,!0)),R.quartzLiner);Fr.renderOrder=5,Cr.add(Fr);const Yr=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:Zn}));Yr.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const ue=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(ue.greaterThan(0),()=>{cs()})});const I=Se(qt),H=Se(St.sub(Re)),ee=xe(Te(Ae(I,H)),b(0),b(1)),pe=Ue(Be(b(1).sub(ee),b(1e-5)),b(2.5)),X=b(.32).add(ne.mul(.45));return K(.44,.64,.86).mul(b(.1).add(pe.mul(.62))).mul(X)})(),Yr.opacityNode=ce;const rr=new ae(C(new xt(_*.92,_*.92,p*.96,48)),Yr);rr.renderOrder=2,Cr.add(rr);const ci=new ae(C(ws(_*.99,_*1.12,2.2*t,.35*t,48)),R.stainless);Cr.add(ci),j({id:"null-control-k0",internalName:"K0_Null_Control_Quartz_Cylinder_R12_509_H61_28",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"quartz",gates:["overview","G4"]},Cr,[0,0,0]);const Et=new He;Et.position.set(B,0,x);const ar=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));ar.colorNode=he(()=>{const I=Fi(q.mul(.42),b(3)),H=xe(b(1).sub(Te(I.sub(1))),b(0),b(1)),ee=xe(b(1).sub(Te(I.sub(2))),b(0),b(1)),pe=Be(b(0),b(1).sub(H).sub(ee)),X=K(.035,.16,.72),ue=K(.05,.34,.72),ke=K(1,.38,.055),Ye=X.mul(pe).add(ue.mul(H)).add(ke.mul(ee)),Ze=b(.8).add(b(.2).mul(qe(q.mul(3.5)))),je=b(1.05).add(Z.mul(.95)),at=Ye.mul(Ze).mul(je).mul(.24);return ca(at,K(.46))})(),ar.opacityNode=ce;const ui=new ae(C(new zi(e.dTriNodeMm*.5*t,18,14)),ar);ui.renderOrder=4,Et.add(ui);const li=new ae(C(ws(2*t,4.2*t,3.2*t,.4*t,24)),R.machinedBrass);Et.add(li);const di=C(new xt(e.dTriChanMm*.45*t,e.dTriChanMm*.45*t,e.lTriBranchMm*t,24)),Nc=C(new xt(1.8*t,1.8*t,3.2*t,24));for(let I=0;I<3;I++){const H=y+I*le/3,ee=new ae(di,ar);ee.position.set(Math.cos(H)*(e.lTriBranchMm*.5*t),0,-Math.sin(H)*(e.lTriBranchMm*.5*t)),ee.rotation.z=Math.PI/2,ee.rotation.y=H,ee.renderOrder=4,Et.add(ee);const pe=new ae(Nc,R.machinedBrass);pe.position.set(Math.cos(H)*(e.lTriBranchMm*t),0,-Math.sin(H)*(e.lTriBranchMm*t)),Et.add(pe)}j({id:"triodos-junction-core",internalName:"Gate_G2_Triodos_3Branch_CarryTrit_Junction_Block",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"brass",gates:["overview","G2"]},Et,[0,0,0]);const so=new He,Wc=[[f,1.28*t,0,0],[h,1.28*t,0,0],[g,1.15*t,0,0],[e.rTriSealMm*t,1.05*t,B,x]];for(const[I,H,ee,pe]of Wc){const X=I>1.5?112:48,ue=new ae(C(new en(I,H,16,X)),R.viton);ue.rotation.x=Math.PI/2,ue.position.set(ee,-.4*t,pe),so.add(ue)}j({id:"lower-viton-seals",internalName:"Viton_Elastomer_Face_Seal_ORings_and_Triodos_Gasket",parentId:null,layer:-1,explodeAxis:[0,-1,0],explodeDistance:1.08,materialPreset:"viton",gates:["overview","G2","G4"]},so,[0,0,0]);const Qr=new He,_i=new ae(Ws,R.pmmaLower);_i.renderOrder=6,ps||(_i.position.y=-r*.5),Qr.add(_i);const U=new ae(ms,rs);U.rotation.x=Math.PI/2,U.position.y=-r+.8*t,U.renderOrder=7;const z=new ae(ms,rs);z.rotation.x=Math.PI/2,z.position.y=-.55*t,z.renderOrder=7,Qr.add(U,z);const J=C(kn(2*t,19.6*t,.5*t,24)),re=new Ce(J,R.stainless,e.dowelAnglesDeg.length);e.dowelAnglesDeg.forEach((I,H)=>{const ee=Fn.degToRad(I);G.position.set(S*Math.cos(ee),0,-S*Math.sin(ee)),G.rotation.set(0,0,0),G.scale.set(1,1,1),G.updateMatrix(),re.setMatrixAt(H,G.matrix)}),re.instanceMatrix.needsUpdate=!0,Qr.add(re);const ie=new ae(gt,R.stainless);ie.position.set(0,-c-2.6*t,0),Qr.add(ie),j({id:"plate-lower",internalName:"Lower_Cast_PMMA_Plate_240x40mm_and_3_Alignment_Dowels",parentId:null,layer:-2,explodeAxis:[0,-1,0],explodeDistance:1.92,materialPreset:"pmma",gates:["overview","G1","G2","G3","G4"]},Qr,[0,-.002,0]);const ge=new He,be=e.nCells*4,we=.5*(e.rPoleInMm+e.rPoleOutMm)*t,ze=(e.rPoleOutMm-e.rPoleInMm)*t,ct=e.wPoleShoeMm*t,Ot=36*t,pn=C(ki(ze,Ot,ct)),$t=new Ce(pn,R.ferrite,be),Ir=C(kn(5.6*t,11.5*t,.5*t,24)),Vn=C(ws(2.8*t,6.4*t,1.4*t,.25*t,24)),Hn=new Ce(Ir,R.woundCopper,be),ir=new Ce(Vn,R.anodizedBobbin,be),or=new Ce(Vn,R.anodizedBobbin,be),Aa=[45,135,225,315];let Ur=0;for(let I=0;I<e.nCells;I++){const H=I*le/e.nCells,ee=u*Math.cos(H),pe=-u*Math.sin(H);for(const X of Aa){const ue=H+Fn.degToRad(X),ke=ee+we*Math.cos(ue),Ye=pe-we*Math.sin(ue);G.position.set(ke,-21*t,Ye),G.rotation.set(0,ue,0),G.scale.set(1,1,1),G.updateMatrix(),$t.setMatrixAt(Ur,G.matrix);const Ze=-r-7.2*t;G.position.set(ke,Ze,Ye),G.rotation.set(0,0,0),G.updateMatrix(),Hn.setMatrixAt(Ur,G.matrix),G.position.set(ke,Ze+6.1*t,Ye),G.updateMatrix(),ir.setMatrixAt(Ur,G.matrix),G.position.set(ke,Ze-6.1*t,Ye),G.updateMatrix(),or.setMatrixAt(Ur,G.matrix),Ur++}}$t.instanceMatrix.needsUpdate=!0,Hn.instanceMatrix.needsUpdate=!0,ir.instanceMatrix.needsUpdate=!0,or.instanceMatrix.needsUpdate=!0,ge.add($t,Hn,ir,or);const Ba=-r-12.2*t,pi=new ae(C(ws(78*t,102*t,2.8*t,.45*t,96)),R.anodizedBobbin);pi.position.y=Ba;const Ra=new ae(C(new en(97.5*t,1.35*t,12,96)),R.woundCopper);Ra.rotation.x=Math.PI/2,Ra.position.y=Ba+1.5*t;const no=new ae(C(new en(82.5*t,1.35*t,12,96)),R.woundCopper);no.rotation.x=Math.PI/2,no.position.y=Ba+1.5*t,ge.add(pi,Ra,no);const Ea=[];for(let I=0;I<e.nCells;I++){const H=I*le/e.nCells,ee=u+l;Ea.push([ee*Math.cos(H),-ee*Math.sin(H)])}Ea.push([e.rStarMm*Math.sqrt(2/3)*t,0]),Ea.push([B,x]);const ka=Ea.length,qd=C(new xt(3.1*t,3.1*t,4.2*t,6)),Vd=C(new xt(1.7*t,2.6*t,3.6*t,24)),Hd=C(new xt(1.1*t,1.1*t,10.5*t,24)),$d=C(ki(7.6*t,4.4*t,7.6*t)),ro=new Ce(qd,R.machinedBrass,ka),ao=new Ce(Vd,R.machinedBrass,ka),io=new Ce(Hd,R.stainless,ka),oo=new Ce($d,R.anodizedBase,ka);for(let I=0;I<ka;I++){const[H,ee]=Ea[I];G.rotation.set(0,0,0),G.scale.set(1,1,1),G.position.set(H,-r+1.4*t,ee),G.updateMatrix(),ao.setMatrixAt(I,G.matrix),G.position.set(H,-r-2.3*t,ee),G.updateMatrix(),ro.setMatrixAt(I,G.matrix),G.position.set(H,-r-7.8*t,ee),G.updateMatrix(),io.setMatrixAt(I,G.matrix),G.position.set(H,-r-13.8*t,ee),G.updateMatrix(),oo.setMatrixAt(I,G.matrix)}ro.instanceMatrix.needsUpdate=!0,ao.instanceMatrix.needsUpdate=!0,io.instanceMatrix.needsUpdate=!0,oo.instanceMatrix.needsUpdate=!0,ge.add(ro,ao,io,oo),j({id:"quadrupole-lorentz-drive",internalName:"Quadrupole_AC_Lorentz_Copper_Coils_Ferrite_Poles_and_Brass_Swagelok_Taps",parentId:null,layer:-3,explodeAxis:[0,-1,0],explodeDistance:3.05,materialPreset:"copper",gates:["overview","G1","G2","G3"]},ge,[0,0,0]);const Ta=new He,Ca=-r-16.5*t,zc=new ae(C(kn(P,k,2*t,96)),R.anodizedBase);zc.position.y=Ca-k*.5,Ta.add(zc);const Gc=new ae(C(ws(n+.8*t,n+7.5*t,4.2*t,.7*t,96)),R.anodizedBase);Gc.position.y=Ca+1.8*t,Ta.add(Gc);const qc=new ae(C(ws(n+8.5*t,n+10.6*t,.8*t,.15*t,96)),R.brushedTitanium);qc.position.y=Ca+.35*t,Ta.add(qc);const Kd=C(kn(14*t,3.6*t,.6*t,48)),jd=C(kn(12.2*t,T-2.6*t,.8*t,48)),co=new Ce(Kd,R.stainless,4),uo=new Ce(jd,R.matteRubber,4),Vc=112*t;for(let I=0;I<4;I++){const H=Fn.degToRad(45+I*90),ee=Vc*Math.cos(H),pe=-Vc*Math.sin(H);G.rotation.set(0,0,0),G.scale.set(1,1,1),G.position.set(ee,Ca-k-1.6*t,pe),G.updateMatrix(),co.setMatrixAt(I,G.matrix),G.position.set(ee,Ca-k-3*t-(T-2.6*t)*.5,pe),G.updateMatrix(),uo.setMatrixAt(I,G.matrix)}co.instanceMatrix.needsUpdate=!0,uo.instanceMatrix.needsUpdate=!0,Ta.add(co,uo),j({id:"anodized-lab-baseplate",internalName:"Machined_Black_Anodized_6061T6_Optical_Baseplate_and_Isolation_Feet",parentId:null,layer:-4,explodeAxis:[0,-1,0],explodeDistance:4.05,materialPreset:"anodized",gates:["overview","G1","G2","G3","G4"]},Ta,[0,0,0]);const Jr=[[0,0],[u,0],[B,x]];for(let I=0;I<4;I++){const H=(I*3+.5)*le/e.nCells;Jr.push([m*Math.cos(H),-m*Math.sin(H)]),Jr.push([v*Math.cos(H),-v*Math.sin(H)])}const Or=new Float32Array(Jr.length*2*3);for(let I=0;I<Jr.length;I++){const[H,ee]=Jr[I];Or[I*6+0]=H,Or[I*6+1]=-1,Or[I*6+2]=ee,Or[I*6+3]=H,Or[I*6+4]=1,Or[I*6+5]=ee}const lo=C(new ti);lo.setAttribute("position",new hr(Or,3));const Hc=O(new Go({color:9349316,transparent:!0,opacity:0,depthWrite:!1})),hi=new Ti(lo,Hc);hi.visible=!1,hi.renderOrder=1,A.add(hi);const $c=new He,Kc=C(new qo(a*.42,a*1.18,40,2));Kc.rotateX(-Math.PI/2);const _o=O(new Pe({transparent:!0,depthWrite:!1,blending:Fe,side:nn,toneMapped:!1}));_o.colorNode=he(()=>{Ve(s.uSectionEnabled.greaterThan(.5),()=>{const Ye=Ae(Re.sub(s.uSectionOrigin),s.uSectionNormal);Ve(Ye.greaterThan(0),()=>{cs()})});const I=Re.xz.length(),H=Cn(I.mul(42).sub(q.mul(2.4)).add(W.mul(3.14159))),ee=H.mul(H),pe=Ue(ee,b(8)),X=K(.1,1.55,.58),ue=K(.025,.2,.075),ke=ca(b(.36).add(_e.mul(.34)).mul(te),b(.9));return ue.mul(ee.mul(.65)).add(X.mul(pe)).mul(ke)})(),_o.opacityNode=b(.85).mul(ce);const Ks=new Ce(Kc,_o,e.nCells);Ks.renderOrder=6;const mi=new lt;for(let I=0;I<e.nCells;I++){const H=I*le/e.nCells;G.position.set(u*Math.cos(H),.015,-u*Math.sin(H)),G.rotation.set(0,0,0),G.scale.set(1,1,1),G.updateMatrix(),Ks.setMatrixAt(I,G.matrix),mi.setRGB(.1,.95,.42),Ks.setColorAt(I,mi)}Ks.instanceMatrix.needsUpdate=!0,Ks.instanceColor&&(Ks.instanceColor.needsUpdate=!0),$c.add(Ks),j({id:"pmma-optical-fringes",internalName:"D12_532nm_Birefringent_Optical_Fringe_Rings",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"channelWave",gates:["overview","G1","G3","G4"]},$c,[0,0,0]);const Xr=2048,Yd=C(new yl(.021,1)),jc=O(new Pe({color:16777215,transparent:!0,depthWrite:!1,blending:Fe,toneMapped:!1}));jc.colorNode=he(()=>{const I=Se(qt),H=Se(St.sub(Re)),ee=xe(Te(Ae(I,H)),b(0),b(1)),pe=Ue(et(b(0),b(1),ee),b(1.6)),X=st(b(.85),b(2.2),et(b(.72),b(1),ee));return K(Be(X.mul(pe),b(0)))})();const kt=new Ce(Yd,jc,Xr);kt.count=0,kt.frustumCulled=!1,kt.renderOrder=7,kt.instanceMatrix.setUsage(Ja);const Mn=new Float32Array(Xr*3),Yc=new wl,cr=new lt;Yc.makeTranslation(u,0,0),cr.setRGB(.2,.95,.72),kt.setMatrixAt(0,Yc),kt.setColorAt(0,cr),kt.instanceMatrix.needsUpdate=!0,kt.instanceColor&&(kt.instanceColor.setUsage(Ja),kt.instanceColor.needsUpdate=!0);const Qc=new He;Qc.add(kt),j({id:"pmma-live-particles",internalName:"Authoritative_PassH_RV32_Particles_In_PMMA_D12_Chambers",parentId:null,layer:0,explodeAxis:[0,1,0],explodeDistance:0,materialPreset:"coreFilament",gates:["overview","G1","G2","G3","G4"]},Qc,[0,0,0]);let po=!1,Jc="",Fa=0;return{root:A,parts:L,applySolverSnapshot:(I,H=.25)=>{po=!0,q.value=17.5+I.simulationTimeUs*4.5,W.value=I.instantCosPhiAc,_e.value=Math.max(.05,Math.min(1,H));const ee=I.sectorOpticalIntensitiesTotal.reduce((pe,X)=>pe+X,0)/Math.max(1,I.sectorOpticalIntensitiesTotal.length);te.value=.4+.85*ee;for(let pe=0;pe<e.nCells;pe++){const X=pe*le/e.nCells,ue=I.activePhase12Mask>>>pe&1,ke=I.sectorOpticalIntensitiesTotal[pe]??.5,Ye=Math.max(.82,Math.min(1.22,I.radialMagEquator+(ue?.05:-.03))),Ze=I.axialShiftNorm*i*.28;G.position.set(u*Math.cos(X),Ze,-u*Math.sin(X)),G.rotation.set(0,0,0),G.scale.set(Ye,1,Ye),G.updateMatrix(),Ks.setMatrixAt(pe,G.matrix),mi.setRGB(ue?.1+.04*ke:.06+.03*ke,.72+.28*ke,ue?.34+.16*ke:.26+.12*ke),Ks.setColorAt(pe,mi)}Ks.instanceMatrix.needsUpdate=!0,Ks.instanceColor&&(Ks.instanceColor.needsUpdate=!0)},applyAuthoritativeParticles:(I,H,ee)=>{po=!0;const pe=`${I?.stateMutationSeq??-1}:${H?.stateMutationSeq??-1}:${ee.stepCount}`;if(pe===Jc&&Fa>0)return Fa;Jc=pe;const X=kt.instanceMatrix.array;let ue=0;if(I&&I.particles.length>0){const Ye=Math.min(I.particles.length,Xr),Ze=1.45;for(let je=0;je<Ye;je++){const at=I.particles[je],yt=at.sector*le/e.nCells,hn=Math.cos(yt),bs=Math.sin(yt),js=Math.max(-.88,Math.min(.88,at.stage1PrismMm.xLocalMm/1.6)),Ys=Math.max(-.88,Math.min(.88,at.stage1PrismMm.yLocalMm/1.6)),Pn=Math.max(-.88,Math.min(.88,at.stage1PrismMm.zLocalMm/.08865)),Ts=js*a*.78,Cs=Ys*a*.78,Fs=Pn*i*.72+ee.axialShiftNorm*i*.18,Qs=u*hn+Ts*hn-Cs*bs,An=-(u*bs+Ts*bs+Cs*hn),ht=ue*16;X[ht+0]=Ze,X[ht+1]=0,X[ht+2]=0,X[ht+3]=0,X[ht+4]=0,X[ht+5]=Ze,X[ht+6]=0,X[ht+7]=0,X[ht+8]=0,X[ht+9]=0,X[ht+10]=Ze,X[ht+11]=0,X[ht+12]=Qs,X[ht+13]=Fs,X[ht+14]=An,X[ht+15]=1,Mn[ue*3+0]=Qs,Mn[ue*3+1]=Fs,Mn[ue*3+2]=An,hc(at.colorR,at.colorG,at.colorB,cr),kt.setColorAt(ue,cr),ue++}}const ke=Xr-ue;if(H&&H.availablePositionCount>0&&ke>0){const Ye=Math.min(H.availablePositionCount,Math.floor(H.scenePositions.length/3)),Ze=Math.max(1,Math.ceil(Ye/Math.min(ke,768))),je=1.68,at=.85;for(let yt=0;yt<Ye&&ue<Xr;yt+=Ze){const hn=H.scenePositions[yt*3+0],bs=H.scenePositions[yt*3+1],js=H.scenePositions[yt*3+2],Ys=Math.atan2(-js,hn),Ts=(Math.round(Ys/le*e.nCells)%e.nCells+e.nCells)%e.nCells*le/e.nCells,Cs=Math.cos(Ts),Fs=Math.sin(Ts),Qs=hn-je*Cs,An=-js-je*Fs,ht=Math.max(-a*.82,Math.min(a*.82,Qs*1.15)),Zr=Math.max(-a*.82,Math.min(a*.82,An*1.15)),wt=Math.max(-i*.78,Math.min(i*.78,bs*.72)),Ia=u*Cs+ht,fi=-(u*Fs+Zr),Gt=ue*16;X[Gt+0]=at,X[Gt+1]=0,X[Gt+2]=0,X[Gt+3]=0,X[Gt+4]=0,X[Gt+5]=at,X[Gt+6]=0,X[Gt+7]=0,X[Gt+8]=0,X[Gt+9]=0,X[Gt+10]=at,X[Gt+11]=0,X[Gt+12]=Ia,X[Gt+13]=wt,X[Gt+14]=fi,X[Gt+15]=1,Mn[ue*3+0]=Ia,Mn[ue*3+1]=wt,Mn[ue*3+2]=fi,hc(H.sceneColors[yt*3+0],H.sceneColors[yt*3+1],H.sceneColors[yt*3+2],cr),kt.setColorAt(ue,cr),ue++}}else if(ue===0)for(let je=0;je<e.nCells;je++){const at=je*le/e.nCells,yt=Math.cos(at),hn=Math.sin(at),bs=ee.activePhase12Mask>>>je&1,js=ee.sectorOpticalIntensitiesTotal[je]??.5;for(let Ys=0;Ys<24&&ue<Xr;Ys++){const Pn=ee.instantAcousticPhaseRad*(bs?1:-1)+Ys*le/24+je*.52,Ts=ee.simulationTimeUs*3.2+Ys*le/6,Cs=.35+.42*(.5+.5*Math.cos(Pn)),Fs=Cs*a*Math.cos(Ts),Qs=Cs*a*Math.sin(Ts),An=.68*i*Math.sin(Pn)+ee.axialShiftNorm*i*.16,ht=u*yt+Fs,Zr=-(u*hn+Qs),wt=ue*16;X[wt+0]=.92,X[wt+1]=0,X[wt+2]=0,X[wt+3]=0,X[wt+4]=0,X[wt+5]=.92,X[wt+6]=0,X[wt+7]=0,X[wt+8]=0,X[wt+9]=0,X[wt+10]=.92,X[wt+11]=0,X[wt+12]=ht,X[wt+13]=An,X[wt+14]=Zr,X[wt+15]=1,Mn[ue*3+0]=ht,Mn[ue*3+1]=An,Mn[ue*3+2]=Zr,cr.setRGB(bs?.95:.16+.3*js,.58+.42*js,bs?.32:.92),kt.setColorAt(ue,cr),ue++}}return kt.count=ue,Fa=ue,kt.instanceMatrix.needsUpdate=!0,kt.instanceColor&&(kt.instanceColor.needsUpdate=!0),ue},getLiveParticleCount:()=>Fa,getLiveParticlePositions:()=>Mn.subarray(0,Fa*3),updateGateVisuals:(I,H,ee,pe,X=0)=>{fe.value=X,po||(q.value=H),Q.value.copy(pe),$.value=I==="G1"?1:0,Z.value=I==="G2"?1:0,se.value=I==="G3"?1:0,ne.value=I==="G4"?1:0;const ue=Oc(X);if(hi.visible=ue.showGuides,ue.showGuides){const[ke,Ye]=ue.guideSpanY,Ze=lo.getAttribute("position");for(let je=0;je<Jr.length;je++)Ze.setY(je*2,ke),Ze.setY(je*2+1,Ye);Ze.needsUpdate=!0,Hc.opacity=.24*ue.guideOpacity*Fn.smoothstep(X,.08,.45)}},dispose:()=>{kt.dispose(),F.forEach(I=>I.dispose()),N.forEach(I=>I.dispose()),D.forEach(I=>I.dispose()),R.dispose()}}}function qa(s){if(!s)return null;const e=s.renderInput.scenePositions;for(let t=0;t<e.length;t+=3)if(e[t]!==0||e[t+1]!==0||e[t+2]!==0)return s;return null}function bf(s){const e=Math.max(0,Math.min(1,s));return e*e*e*e*(35-84*e+70*e*e-20*e*e*e)}function Wi(s,e,t=0){const n=e<.78?Math.max(1.58,1.1/Math.max(.38,e)):e<1.15?1.18:1,r=Dc,a=r.mmToScene,i=r.rRingMm*a,o=Fn.degToRad(r.angTriodosDeg),c=r.rTriodosMm*a*Math.cos(o),l=-42*a*Math.sin(o),u=Oc(t),d=u.cameraPullback*(1+.05*u.explode),_=-.1*u.explode;switch(s){case"G1":return{position:new Ee(i+2.45*n*d,1.25*n*d,2.75*n*d),target:new Ee(i*.92,-.15+_,0)};case"G2":return{position:new Ee(c+2.75*n*d,2.45*n*d,l+3.25*n*d),target:new Ee(c*.82,-.05+_,l*.82)};case"G3":return{position:new Ee(5.9*n*d,1.75*n*d,6.3*n*d),target:new Ee(0,-.22+_,0)};case"G4":return{position:new Ee(1.4*n*d,7.1*n*d,6*n*d),target:new Ee(0,-.08+_,0)};default:return{position:new Ee(10.6*n*d,6.2*n*d,11.9*n*d),target:new Ee(0,-.34+_,0)}}}function fc(s,e,t=0){const n=e<.78?Math.max(1.62,1.12/Math.max(.38,e)):e<1.15?1.18:1,r=Lc(t),a=r.cameraPullback*(1+.12*r.explode),i=-.06*r.explode;return s==="stage2"?{position:new Ee(10.4*n*a,6.2*n*a,11.4*n*a),target:new Ee(0,-.3+i,0)}:{position:new Ee(10.4*n*a,6.8*n*a,11.7*n*a),target:new Ee(0,-.32+i,0)}}function vf(){const{gl:s,scene:e,camera:t,size:n}=Xd(),r=s,a=Le(D=>D.cadAssetUrl),i=Le(D=>D.cadHardware),o=Le(D=>D.sapphireStage),c=Le(D=>D.cadGateView),l=Le(D=>D.cadIsolatedPartId),u=Le(D=>D.cadHiddenPartIds),d=Le(D=>D.setCadIsolatedPartId),_=Le(D=>D.toggleCadHiddenPart),p=Le(D=>D.resetCadVisibility),f=Ge.useRef(null),h=Ge.useRef(null),g=Ge.useRef(null),m=Ge.useRef(0),v=Ge.useRef(0),M=Le(D=>D.tier),S=Ge.useMemo(()=>uf(),[]),w=Ge.useRef(new Z0(56,15)),y=Ge.useRef(Ni),[B,x]=Ge.useState(null),P=Ge.useRef(null),k=Ge.useRef(null),T=Ge.useRef(!1),A=Ge.useRef(0),L=Ge.useRef({active:!1,elapsed:0,duration:1.35,startPos:new Ee,endPos:new Ee,startTgt:new Ee,endTgt:new Ee}),F=Ge.useRef(!1);Ge.useEffect(()=>{const D=r.toneMapping,C=r.toneMappingExposure;r.toneMapping=Rl,r.toneMappingExposure=1;const O=df(r,e,t,M);return g.current=O,()=>{O.dispose(),g.current=null,r.toneMapping=D,r.toneMappingExposure=C}},[r,e,t,M]),Ge.useEffect(()=>{let D=!0;return nf().then(C=>{D&&(y.current=C)}),()=>{D=!1}},[]),Ge.useEffect(()=>{const D=rf(r);return e.environment=D,()=>{e.environment===D&&(e.environment=null),D.dispose()}},[r,e]),Ge.useEffect(()=>{i==="sapphire"&&(P.current?.setStage(o),ut.setStage(o),Is.setStage(o))},[i,o]),Ge.useEffect(()=>{let D=!0;const C=()=>{if(!D)return;const W=Le.getState();if(W.renderPaused)return;const te=Kt.getSnapshot(),_e=te.solver,fe=te.rv32Frame,ce=qa(te.stackedV2);P.current&&(P.current.applySolverSnapshot(_e),W.visualizerEngineMode==="rv32-compat"&&fe?P.current.applyAuthoritativeFrame(fe,{sampleStrideOverride:W.visualSampleStrideOverride,selectedParticleIndex:W.selectedParticleIndex}):ce?P.current.applyStackedV2Frame(ce.renderInput,{sampleStrideOverride:W.visualSampleStrideOverride,selectedParticleIndex:W.selectedParticleIndex}):fe&&P.current.applyAuthoritativeFrame(fe,{sampleStrideOverride:W.visualSampleStrideOverride,selectedParticleIndex:W.selectedParticleIndex})),k.current&&(k.current.applySolverSnapshot(_e,te.visualKernel.shellEnergy),k.current.applyAuthoritativeParticles(fe,ce?.renderInput??null,_e))},O=W=>{if(!D)return;Le.getState().setComputeBackendInfo({computeBackend:W.computeBackend,isGpuCompute:W.isGpuCompute,isHardwareGpuCompute:W.isHardwareGpuCompute,isSoftwareWebGpuFallback:W.isSoftwareWebGpuFallback}),C()},R=W=>{D&&(W.inspectedParticle&&pr.setActivePhase12Mask(W.inspectedParticle.phase12),C())},j=W=>{D&&C()},q=Kt.subscribe(()=>{D&&C()}),Q=Is.subscribeFrame(O),$=ut.subscribe(R),Z=pr.subscribe(j),se=Le.getState();ut.setLocalEndpointBaseUrl(se.localNativeEndpoint),ut.setStage(se.sapphireStage),ut.setVisualDetail(se.tier,se.visualSampleStrideOverride),ut.setComputeRunning(se.computeRunning),Is.setRenderBackend(se.backend==="webgpu"?"webgpu":se.backend==="webgl2"?"webgl2":"none"),Is.setQualityTier(se.tier),Kt.start().then(()=>{D&&C()});const ne=window;return ne.__aquariusViewerRuntime={isBooted:()=>Kt.getSnapshot().started&&(Is.isBooted()||ut.getDisplayedSnapshot()!==null),getDisplayedFrame:()=>Is.getDisplayedFrame(),getStackedV2Snapshot:()=>ut.getDisplayedSnapshot(),getSolverSnapshot:()=>pr.getSnapshot(),getPrototypeLiveSnapshot:()=>Kt.getSnapshot(),getAuthoritativeObservation:()=>Is.getAuthoritativeObservation(),getLastSyncResult:()=>P.current?.getLastSyncResult()??null,getRenderedParticleCount:()=>Le.getState().cadHardware==="benchtop"&&k.current?k.current.getLiveParticleCount():P.current?.getAuthoritativeMesh().count??0,getParticlePositions:()=>{if(Le.getState().cadHardware==="benchtop"&&k.current)return Array.from(k.current.getLiveParticlePositions());const W=P.current?.getAuthoritativeBuffer();return W?Array.from(W.positionArray.subarray(0,W.getRenderedCount()*3)):[]},getUartTranscript:()=>Kt.getSnapshot().uartTranscript,writeUart:W=>Kt.sendShellCommand(W),computeStateSha256:()=>Is.computeStateSha256(),tickCompute:async(W=8)=>{const te=await Is.tickCompute(W);return te.frame&&!Le.getState().renderPaused&&C(),te},singleStepStackedV2:async()=>{pr.step(.025,16.667);const W=await ut.singleStep();return R(W),W},reverseVerifyStackedV2:async()=>{const W=await ut.reverseVerifyStep();return R(W.snapshot),W},setSimulationCapacity:async W=>{Le.getState().setSimulationCapacityN(W),pr.setParameters({nElements:W});const te=await ut.setSimulationCapacity(W);return R(te),te},transferSolverToEngine:()=>{const W=pr.transferToEngine({executeVerification:!0});return W.accepted&&ut.applyParameters(pr.getParameters()),W},runGuestProgram:async(W,te)=>{const _e=await Is.runGuestProgram(new Uint8Array(W),te);return Le.getState().renderPaused||C(),_e},setComputeRunning:async W=>{Le.getState().setComputeRunning(W),await Kt.setComputeRunning(W),Le.getState().renderPaused||C()},setRenderPaused:async W=>{Le.getState().setRenderPaused(W),await Kt.setRenderPaused(W)},setStage:async W=>{Le.getState().setSapphireStage(W),P.current?.setStage(W),ut.setStage(W),await Is.setStage(W),C()},setQualityTier:W=>{Le.getState().setTier(W,!0),ut.setVisualDetail(W),Is.setQualityTier(W),C()},enterBios:()=>{Kt.enterBiosMenu()},skipBiosSplash:()=>{Kt.skipSplashAndBoot()},triggerCrtPulse:()=>Kt.triggerCrtPulse()},()=>{D=!1,q(),Q(),$(),Z(),delete ne.__aquariusViewerRuntime}},[i,B]),Ge.useEffect(()=>{const D=n.width/Math.max(1,n.height),C=Le.getState().explode,O=i==="sapphire"?fc(o,D,C):Wi(c,D,C);if(!F.current){F.current=!0,t.position.copy(O.position),t instanceof Ua&&(t.fov=30,t.updateProjectionMatrix()),f.current?(f.current.target.copy(O.target),f.current.update()):t.lookAt(O.target);return}L.current={active:!0,elapsed:0,duration:1.15,startPos:t.position.clone(),endPos:O.position.clone(),startTgt:f.current?f.current.target.clone():O.target.clone(),endTgt:O.target.clone()}},[i,c,o,t,n.width,n.height]),Ge.useEffect(()=>{const D=window.__aquariusDebug;D&&(D.snapCadGate=(C,O=0)=>{const R=n.width/Math.max(1,n.height),j=Wi(C,R,O);L.current.active=!1,w.current.snap(O),Le.setState({systemState:"cad",mode:"cad",cadHardware:"benchtop",cadGateView:C,explode:O,sectionEnabled:!1}),t.position.copy(j.position),t instanceof Ua&&(t.fov=30,t.updateProjectionMatrix()),f.current?(f.current.target.copy(j.target),f.current.update()):t.lookAt(j.target)},D.snapCadHardware=(C,O)=>{const R=O?.explode??0,j=O?.gate??"overview",q=O?.stage??"stage1",Q=n.width/Math.max(1,n.height),$=C==="sapphire"?fc(q,Q,R):Wi(j,Q,R);L.current.active=!1,w.current.snap(R),Le.setState({systemState:"cad",mode:"cad",cadHardware:C,cadGateView:j,sapphireStage:q,explode:R,sectionEnabled:O?.sectionEnabled??!1}),C==="sapphire"&&P.current?.setStage(q),t.position.copy($.position),t instanceof Ua&&(t.fov=30,t.updateProjectionMatrix()),f.current?(f.current.target.copy($.target),f.current.update()):t.lookAt($.target)})},[t,n.width,n.height]),Ge.useEffect(()=>{let D=!1,C=null;P.current=null,k.current=null;async function O(){if(i==="sapphire"){const q=cf(S,Le.getState().sapphireStage);C=q,P.current=q;const Q=Kt.getSnapshot();if(!Le.getState().renderPaused){q.applySolverSnapshot(Q.solver);const $=qa(Q.stackedV2);$&&Le.getState().visualizerEngineMode==="stacked-v2"?q.applyStackedV2Frame($.renderInput):Q.rv32Frame&&q.applyAuthoritativeFrame(Q.rv32Frame)}D||x(q);return}if(!a){const q=await fl(S);C=q,k.current=q;const Q=Kt.getSnapshot();Le.getState().renderPaused||(q.applySolverSnapshot(Q.solver,Q.visualKernel.shellEnergy),q.applyAuthoritativeParticles(Q.rv32Frame,qa(Q.stackedV2)?.renderInput??null,Q.solver)),D||x(q);return}const R=new g_;R.setMeshoptDecoder(b_);const j=new v_;j.setTranscoderPath("/basis/"),j.detectSupport(r),R.setKTX2Loader(j);try{const q=await R.loadAsync(a);if(D)return;const Q=q.scene,$=new Map,se=new nu().setFromObject(Q).getCenter(new Ee);let ne=0;Q.traverse(W=>{if(W instanceof ae){const te=`part-${ne++}`,ce=new nu().setFromObject(W).getCenter(new Ee).sub(se);ce.lengthSq()<1e-4&&ce.set(0,1,0),ce.normalize(),W.userData.cadPartId=te,$.set(te,{node:{id:te,internalName:W.name||te,parentId:W.parent?.name||null,layer:0,explodeAxis:[ce.x,ce.y,ce.z],explodeDistance:1.65,materialPreset:"pmma"},object:W,basePos:W.position.clone()})}}),C={root:Q,parts:$,dispose:()=>{j.dispose()}},x(C)}catch{C=await fl(S),D||x(C)}}return O(),()=>{D=!0,C?.dispose()}},[i,a,r,S]),Ge.useEffect(()=>{B&&B.parts.forEach(({object:D},C)=>{l?D.visible=C===l:D.visible=!u.includes(C)})},[B,l,u]);const N=i==="sapphire"?-2.42:-76.5*Dc.mmToScene;return Xc((D,C)=>{const O=Le.getState();if(O.watchdogPaused||O.deviceLost||!O.canvasVisible||typeof document<"u"&&document.hidden)return;const R=Math.min(C,.05),j=Math.max(.1,C*1e3),q=O.cadHardware==="sapphire";if(L.current.active){L.current.elapsed+=R;const se=Math.min(1,L.current.elapsed/L.current.duration),ne=bf(se);t.position.lerpVectors(L.current.startPos,L.current.endPos,ne),f.current?(f.current.target.lerpVectors(L.current.startTgt,L.current.endTgt,ne),f.current.update()):t.lookAt(L.current.endTgt),se>=1&&(L.current.active=!1)}const Q=w.current.step(O.explode,R);v.current=Q,O.computeRunning&&Kt.isComputeRunning()&&(Kt.stepFrame(R,j),O.visualizerEngineMode==="stacked-v2"&&ut.isComputeRunning()&&(A.current+=R,!T.current&&A.current>=.08&&(A.current=0,T.current=!0,ut.tickIfRunning().catch(()=>{}).finally(()=>{T.current=!1}))));const $=Kt.getSnapshot();if(q){const se=Lc(Q);if(h.current&&(h.current.position.y=N+se.layerOffsets[-3]),S.uSectionEnabled.value=O.sectionEnabled?1:0,S.uSectionOrigin.value.set(0,0,0),S.uSectionNormal.value.set(0,0,1),B){if(B.parts.forEach(({node:ne,object:W,basePos:te})=>{const _e=Math.max(-3,Math.min(3,ne.layer)),fe=se.layerOffsets[_e];W.position.set(te.x,te.y+fe,te.z)}),!O.renderPaused){P.current?.applySolverSnapshot($.solver);const ne=qa($.stackedV2);O.visualizerEngineMode==="stacked-v2"&&ne?P.current?.applyStackedV2Frame(ne.renderInput,{sampleStrideOverride:O.visualSampleStrideOverride,selectedParticleIndex:O.selectedParticleIndex}):$.rv32Frame&&P.current?.applyAuthoritativeFrame($.rv32Frame,{sampleStrideOverride:O.visualSampleStrideOverride,selectedParticleIndex:O.selectedParticleIndex})}B.updateGateVisuals?.(O.cadGateView,$.solver.simulationTimeUs,y.current,t.position,Q)}return}const Z=Oc(Q);h.current&&(h.current.position.y=N+Z.layerOffsets[-4]),S.uSectionEnabled.value=O.sectionEnabled?1:0,S.uSectionOrigin.value.set(0,0,0),S.uSectionNormal.value.set(0,0,1),B&&(B.parts.forEach(({node:se,object:ne,basePos:W})=>{const te=Z.layerOffsets[se.layer];if(typeof te=="number")ne.position.set(W.x,W.y+te,W.z);else{const[_e,fe,ce]=se.explodeAxis,G=Math.hypot(_e,fe,ce)||1,Me=se.explodeDistance*Q;ne.position.set(W.x+_e/G*Me,W.y+fe/G*Me,W.z+ce/G*Me)}}),!O.renderPaused&&k.current&&(k.current.applySolverSnapshot($.solver,$.visualKernel.shellEnergy),k.current.applyAuthoritativeParticles($.rv32Frame,qa($.stackedV2)?.renderInput??null,$.solver)),B.updateGateVisuals?.(O.cadGateView,$.solver.simulationTimeUs,y.current,t.position,Q))}),Xc(()=>{if(t instanceof Ua){const O=Math.max(1,Math.round(n.width)),R=Math.max(1,Math.round(n.height)),q=(O/R<.8?.05:.075)*(1-.75*Math.min(1,v.current)),Q=Math.round(R*q),$=t.view;(!$||!$.enabled||$.fullWidth!==O||$.fullHeight!==R||$.offsetY!==Q)&&t.setViewOffset(O,R,0,Q,O,R)}const D=Le.getState(),C=g.current;C?(D.computeRunning&&!D.renderPaused&&(m.current+=1,C.setGrainPhase(m.current)),C.render()):s.render(e,t)},1),Ge.useEffect(()=>()=>{t instanceof Ua&&t.clearViewOffset()},[t]),Ss.jsxs(Ss.Fragment,{children:[Ss.jsx(Zd,{ref:f,makeDefault:!0,enableDamping:!0,dampingFactor:.05,rotateSpeed:.6,zoomSpeed:.7,minDistance:1.8,maxDistance:40,maxPolarAngle:Math.PI*.56,onStart:()=>{L.current.active=!1}}),Ss.jsx(_f,{hardware:i}),Ss.jsx(hf,{ref:h,hardware:i,baseY:N,onDoubleClick:()=>p()}),B&&Ss.jsx("primitive",{object:B.root,onClick:D=>{D.stopPropagation();const C=D.object.userData?.cadPartId;C&&(D.shiftKey?_(C):d(l===C?null:C))}})]})}const s2=Object.freeze(Object.defineProperty({__proto__:null,default:vf,getCadGatePose:Wi,getSapphirePose:fc},Symbol.toStringTag,{value:"Module"}));export{x_ as $,up as A,tn as B,In as C,kl as D,Vi as E,E_ as F,Of as G,xr as H,kf as I,k_ as J,Cl as K,T_ as L,C_ as M,Ds as N,Di as O,Tf as P,Je as Q,br as R,Ff as S,ea as T,ua as U,Q0 as V,Cf as W,Ef as X,vs as Y,Ie as Z,ru as _,vi as a,$n as a0,es as a1,gr as a2,c0 as a3,pl as a4,$f as a5,eo as a6,Hf as a7,Y0 as a8,qf as a9,F0 as aA,jf as aB,Fc as aC,Kf as aD,Gf as aE,s2 as aF,Vf as aa,Gd as ab,bc as ac,er as ad,gc as ae,Pf as af,zf as ag,Z0 as ah,Af as ai,vc as aj,Va as ak,Oa as al,Rf as am,Bf as an,w_ as ao,Wf as ap,Nf as aq,uf as ar,Yf as as,Lf as at,Qf as au,Jf as av,Xf as aw,Zf as ax,e2 as ay,t2 as az,of as b,If as c,Wt as d,Uf as e,le as f,va as g,V0 as h,Uc as i,yc as j,Df as k,pr as l,D0 as m,ja as n,us as o,Kt as p,qr as q,J0 as r,ut as s,L0 as t,Le as u,Is as v,ts as w,P_ as x,Ii as y,Ha as z};

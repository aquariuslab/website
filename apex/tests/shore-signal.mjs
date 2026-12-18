import A from 'node:assert/strict'
import {chromium,webkit} from 'playwright-core'
// Without worker wakes, only the parent can admit a completed date.
// The two visits share the arrival, seed and dates. Only one has a print.
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4934/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview required')
const deadline=setTimeout(()=>process.exit(3),150000)
const b=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
try{
 const p=await b.newPage({viewport:{width:402,height:874},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 const runs=[]
 for(const press of [false,true]){
   if(press)await p.goBack()
   await p.locator('.aq-launch a[href="https://beach.aquariuslab.org/"]').tap()
   await p.waitForFunction(()=>window.__aquariusBeach?.getSnapshot()?.framesRendered>0)
   const result=await p.evaluate(async press=>{
     const a=window.__aquariusBeach,p=a.pool,w=p.simWorker,mem=window.__aquariusStage.memory
     if(p.control.buffer!==mem.buffer || p.issued.buffer!==mem.buffer)throw Error('outside parent')
     let wakes=0,accepted=0
     const send=w.onmessage
     w.onmessage=e=>{if(e.data===1){wakes++;return}send.call(w,e)}
     const note=p.onCommit
     p.onCommit=x=>{if(x.buffer!==mem.buffer)throw Error('separate payload');accepted++;note(x)}
     a.setPaused(true)
     const events=[]
     async function go(t){
       await a.seekTime(t/120)
       if(p.simStep!==t)throw Error('late '+[p.simStep,t])
       const index=p.latRecSlot,n=512*256*4
       const field=new Float32Array(mem.buffer,p.recOffsets[index],n)
       const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',field.slice())),v=>v.toString(16).padStart(2,'0')).join('')
       const wet=[0,.001,.01].map(c=>{
         let last=256
         for(let j=0;j<256;j++)if(field[(j*512+276)*4+1]>c){last=j;break}
         return last
       })
       const r={t,hash,digest:a.getSnapshot().latticeDigest,wet,water:p.depthAt(2,-3.55),slot:index}
       events.push(r);return r
     }
     await go(630);await go(637)
     if(press && !a.pressFootprint(2,-3.55))throw Error('touch')
     for(const t of [638,642,650,657,676,725,792,850,1020,1230])await go(t)
     for(const t of [630,638,657,850,1230])await go(t)
     const before=[p.latGen,p.simStep]
     for(let k=0;k<4;k++)send.call(w,{data:1})
     const after=[p.latGen,p.simStep]
     return {press,events,wakes,accepted,before,after,bytes:mem.buffer.byteLength,offset:p.control.byteOffset}
   },press)
   runs.push(result);console.log(JSON.stringify(result))
   A.deepEqual(result.before,result.after);A.ok(result.wakes>13 && result.accepted>=17)
   A.equal(result.bytes,50331648)
   for(const r of result.events)A.equal(r.hash,result.events.find(x=>x.t===r.t).hash)
 }
 A.deepEqual(errors,[])
 const deltas=runs[0].events.map((q,i)=>({t:q.t,same:q.hash===runs[1].events[i].hash,delta:runs[1].events[i].water-q.water}))
 A.equal(deltas[0].same,true);A.equal(deltas[1].same,true);A.equal(deltas[2].same,false)
 A.ok(deltas.find(q=>q.t===657).delta>0)
 A.equal(deltas.at(-1).delta,deltas.filter(q=>q.t===1230)[0].delta)
 console.log(JSON.stringify({deltas,errors}))
}finally{await b.close();clearTimeout(deadline)}

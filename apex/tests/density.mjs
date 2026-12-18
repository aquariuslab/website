import {chromium,webkit} from 'playwright-core'
import A from 'node:assert/strict'
import {createHash} from 'node:crypto'
// Pre-attachment, ordered reference on the same 1206 x 2622 surface.
// The digests cover all 144 requests and all native replies in sequence.
const ref={
 "3": {
  "sent": "df62a5fd08cc249b2af512aa2fb5b758194262b440e1975e1effb0264cd0a4e1",
  "received": "e4967cc6126251f7a3719bce2d67bb3bb0ff7b7677b50b04d1d8f7635a7930b0",
  "norms": [
   [
    0.35734209418296814,
    0.9113399982452393,
    0.8944782018661499,
    0
   ],
   [
    1.2504783868789673,
    3.6306204795837402,
    6.51057243347168,
    0
   ],
   [
    2.085301160812378,
    6.441614151000977,
    12.26451587677002,
    0
   ],
   [
    2.982147693634033,
    9.122114181518555,
    18.174068450927734,
    0
   ],
   [
    3.802417278289795,
    11.805301666259766,
    24.180809020996094,
    0
   ]
  ],
  "images": [
   "60b618fea4f38990e54b3bd7eb30a80c24c8d245b3ba8fc70783a917b4b42122",
   "f1bee5b8f32571a8748f77b03cbb0bdbf0788d6c8a62ad41f6390ddcf27111a0",
   "2f36c30b97a64ed06fd32c4a220e789ac0a7b67550b714c8d7546515c7da6c6c",
   "66e58e864eb7f997d21d6cfee640dabf20a2b7a654c28dacff75b1ff3c69d75b",
   "ac4f4ac6547c78ff5558bb1fe55d1f0851fc0fcc2e7cb5c320bb7622b5e59a0a"
  ],
  "stages": [
   [
    1,
    96000,
    10079
   ],
   [
    12,
    1152000,
    119300
   ],
   [
    24,
    2304000,
    237556
   ],
   [
    36,
    3456000,
    357870
   ],
   [
    48,
    4608000,
    480560
   ]
  ]
 },
 "6": {
  "sent": "baded43928ee50ee9cf652bd38982c90102b399f72fa5a0589a863aedf8b5c9d",
  "received": "418192cc320e133afa43f63fa6a411290e7e2b5851880b60bfdb37ba35bdc3d6",
  "norms": [
   [
    0.5164900422096252,
    1.2804327011108398,
    1.4929141998291016,
    0
   ],
   [
    1.3852643966674805,
    3.819851875305176,
    6.888254165649414,
    0
   ],
   [
    2.100924253463745,
    6.451695442199707,
    12.584306716918945,
    0
   ],
   [
    2.936060667037964,
    9.022661209106445,
    18.256771087646484,
    0
   ],
   [
    3.802417278289795,
    11.805301666259766,
    24.180809020996094,
    0
   ]
  ],
  "images": [
   "925bcffaa963b4fcd604b5fa8d2461a32d1f484aef5e954aae91f6b4b5c03dbf",
   "319206d21c4dbc141c60a399f3223e3ad4ccd82e6f16b56030a25e8752d629f3",
   "c65f18960a31e034f4a6d4b722b89e0d196c9ce8fc9e57b99a62d754ce435fc0",
   "f51c9acbcce2c85cb228c7b18e13484e238b428ef339f971a18c0b1706197a6b",
   "ac4f4ac6547c78ff5558bb1fe55d1f0851fc0fcc2e7cb5c320bb7622b5e59a0a"
  ],
  "stages": [
   [
    1,
    192000,
    20262
   ],
   [
    6,
    1152000,
    121370
   ],
   [
    12,
    2304000,
    239614
   ],
   [
    18,
    3456000,
    360271
   ],
   [
    24,
    4608000,
    480560
   ]
  ]
 }
}
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4934/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview required')
const width=402,height=874,deviceScaleFactor=3,family='nebulabrot'
const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
try{
for(const cores of [3,6]){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true})
 const faults=[]
 p.on('pageerror',e=>{console.error(e.message);faults.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,140))})
 await p.addInitScript(cores=>{
   Object.defineProperty(navigator,'hardwareConcurrency',{value:cores})
   window.claims=[]
   const make=globalThis.SharedArrayBuffer
   if(make)globalThis.SharedArrayBuffer=new Proxy(make,{construct(t,args){const val=Reflect.construct(t,args);claims.push(val.byteLength);return val}})
 },cores)
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 await p.locator('.aq-launch a[href="https://brot.aquariuslab.org/"]').tap()
 await p.waitForFunction(()=>window.__aquariusBrot?.pool?.framesRendered>0)
 const data=await p.evaluate(async family=>{
   const app=window.__aquariusBrot,pool=app.pool
   const next=()=>new Promise(requestAnimationFrame)
   const started=performance.now()
   const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x.slice())),b=>b.toString(16).padStart(2,'0')).join('')
   const sent=[],received=[],stages=[],pictures=[],uniforms=[],init=[],seen=new Map()
   const send=Worker.prototype.postMessage,mem=pool.mainEx.memory
   if(!pool.work||mem!==window.__aquariusStage.memory)throw Error("not attached")
   Worker.prototype.postMessage=function(q,...rest){
     if(q.type==='init'){
       init.push([q.workerId,q.memory===mem,q.bank])
       this.addEventListener('message',e=>{
         const r=e.data, x=seen.get(r.id+":"+r.workerId)
         if(r.type==="folded"&&x)received.push([x.wave,x.slot,x.band,r.orbits,r.accepted,x.proposals])
       })
     }
     if(q.op==='advance'&&q.wave===pool.metroWavesDone){
       sent.push([q.wave,q.slot,q.band,q.lo,q.hi,q.proposals])
       seen.set(q.id+":"+(pool.workers.length===6?q.slot:q.slot>>1),q)
     }
     return send.call(this,q,...rest)
   }
   let raster,canvasHash
   const put=CanvasRenderingContext2D.prototype.putImageData
   CanvasRenderingContext2D.prototype.putImageData=function(im,x,y,...args){
     if(this===pool.presentCtx && pool.fold){
       raster??=new Uint8Array(this.canvas.width*this.canvas.height*4)
       raster.set(im.data.subarray(0,(args[3]??im.height)*im.width*4),y*im.width*4)
     }
     return put.call(this,im,x,y,...args)
   }
   const copy=app.brotCtx.copy
   app.brotCtx.copy=function(source,id){
     const ok=copy.call(this,source,id)
     if(pool.fold && source===pool.presentCanvas){
       const w=source.width,h=source.height
       const rgba=raster
       pictures.push({size:[w,h],stage:pool.presentedStage,hash:digest(rgba),copied:ok})
       stages.push({at:pool.metroWavesDone,samples:pool.metropolisSamples,accepted:pool.metroAcceptedVal,executions:pool.fold.executions,ms:performance.now()-started})
       uniforms.push(Array.from(pool.uniforms.slice(29,33)))
     }
     return ok
   }
   app.setFamily(family)
   while(!pool.isSettled || pool.metropolisSamples!==4608000){
     if(pool.failed || performance.now()-started>240000)throw Error('stalled '+JSON.stringify({family,progress:pool.metroWavesDone,ready:pool.readyCount,fail:pool.failed,stages:stages.length,init}))
     await next()
   }
   for(const x of pictures)x.hash=await x.hash
   received.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   return {stages,pictures,uniforms,sent,received,init,samples:pool.metropolisSamples,elapsed:performance.now()-started,
     dims:[pool.metroW,pool.metroH],workers:pool.workers.length,claims:window.claims,isolated:crossOriginIsolated,
     work:pool.work,bytes:mem.buffer.byteLength,old:[!!pool.sharedRgba,!!pool.planarView,!!pool.assembleImg],windows:pool.fold.windows.length}
 },family)
 await p.close()
 A.deepEqual(faults,[])
 A.ok(data.isolated)
 A.equal(data.bytes,48*1024**2)
 A.equal(data.init.length,cores)
 A.ok(data.init.every(x=>x[1]))
 A.deepEqual(data.claims,[])
 A.deepEqual(data.old,[false,false,false])
 A.equal(data.sent.length,144)
 A.equal(data.received.length,144)
 A.equal(digest(data.sent),ref[cores].sent)
 A.equal(digest(data.received),ref[cores].received)
 A.deepEqual(data.uniforms,ref[cores].norms)
 A.deepEqual(data.stages.map(q=>[q.at,q.samples,q.accepted]),ref[cores].stages)
 A.ok(data.pictures.every(x=>x.copied && x.size[0]===width*deviceScaleFactor && x.size[1]===height*deviceScaleFactor))
 A.deepEqual(data.pictures.map(x=>x.hash),ref[cores].images)
 console.log(cores,'attached lanes, 144 original batches, five complete images',data.pictures.at(-1).hash)
}
}finally{await browser.close()}

import {chromium,webkit} from 'playwright-core'
import A from 'node:assert/strict'
// Both lane counts must consume the same six seeded histories. Pause
// only the test driver at each observation to inspect all five images.
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4934/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview required')
const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
const width=402,height=874,deviceScaleFactor=3
const family='nebulabrot'
const results=[]
try{
 for(const cores of [3,6]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true})
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,140))})
  await p.addInitScript(cores=>{
   Object.defineProperty(navigator,'hardwareConcurrency',{value:cores})
   window.claims=[]
   const make=globalThis.SharedArrayBuffer
   if(make)globalThis.SharedArrayBuffer=new Proxy(make,{construct(t,args){const val=Reflect.construct(t,args);claims.push(val.byteLength);return val}})
  },cores)
  await p.goto(url.href)
  await p.locator('.aq-launch a[href="/brot/"]').tap()
  await p.waitForFunction(()=>window.__aquariusBrot?.pool?.framesRendered>0)
  const data=await p.evaluate(async family=>{
    const app=window.__aquariusBrot,pool=app.pool
    const next=()=>new Promise(requestAnimationFrame)
    const started=performance.now()
    const bytes=x=>new Uint8Array(x.buffer,x.byteOffset,x.byteLength).slice()
    const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(x))),b=>b.toString(16).padStart(2,'0')).join('')
    const sent=[],received=[],stages=[],pictures=[],uniforms=[]
    let shared=0,direct=0,transfer=0,clears=0,admitted=0,pending=false,stale=0
    const send=Worker.prototype.postMessage
    Worker.prototype.postMessage=function(q,...rest){
      if(q.type==='metro_batch'){
       sent.push([q.batchId,q.laneSlot,q.band,q.seedLo,q.seedHi,q.proposals,+q.clearFirst])
       if(q.clearFirst)clears++
      }
      if(q.type==='tonemap_frame' && q.uniforms)uniforms.push(Array.from(q.uniforms.slice(29,33)))
      return send.call(this,q,...rest)
    }
    const put=CanvasRenderingContext2D.prototype.putImageData
    CanvasRenderingContext2D.prototype.putImageData=function(im,...args){
      if(this===pool.presentCtx && pool.activeMode==='tonemap')pictures.push({size:[im.width,im.height],stage:pool.activeStage,hash:digest(im.data)})
      return put.call(this,im,...args)
    }
    const handle=pool.handleWorkerMessage
    pool.handleWorkerMessage=function(q){
      if(q.type==='error')throw Error('worker '+q.error)
      if(q.type==='metro_batch_done'){
        if(q.sessionId!==this.metroSessionId)stale++
        received.push([q.batchId,q.laneSlot,q.band,q.orbits,q.accepted,q.proposals])
        if(q.density){
          if(!(q.density.buffer instanceof SharedArrayBuffer)||q.density.length!==pool.metroW*pool.metroH)throw Error('wrong grant')
          direct++
        }else if(q.densityBuffer){transfer++;admitted+=q.densityBuffer.byteLength}
        else if(q.shared){shared++;admitted+=pool.metroW*pool.metroH*4}
      }
      return handle.call(this,q)
    }
    // Hold only the next wave of the test until every native strip
    // of the current observation reaches its normal presentation.
    const advance=pool.dispatchNextMetroWave
    pool.dispatchNextMetroWave=function(){
      if(pending)return
      return advance.call(this)
    }
    const sum=pool.reduceMetroChannels
    pool.reduceMetroChannels=function(){
      sum.call(this)
      const dim=this.metroW*this.metroH
      stages.push({at:this.metroWavesDone,samples:this.metropolisSamples,accepted:this.metroAcceptedVal,hash:digest(this.planarView.subarray(0,dim*3))})
      pending=true
    }
    const old=app.getSnapshot().family
    app.setFamily(family)
    while(true){
      await next()
      if(pool.failed || performance.now()-started>155000)throw Error('incomplete '+JSON.stringify({family,progress:pool.metroWavesDone,ready:pool.readyCount,fail:pool.failed,stages:stages.length,pictures:pictures.length,sent:sent.length,received:received.length}))
      if(pending && !pool.frameInFlight && !pool.metroNeedsTonemap && pictures.length===stages.length){
        if(pool.metroWavesDone===pool.metroWavesTotal)break
        pending=false
        advance.call(pool)
      }
    }
    for(const list of [stages,pictures])for(const x of list)x.hash=await x.hash
    received.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    return {stages,pictures,uniforms,sent,received,old,samples:pool.metropolisSamples,clears,elapsed:performance.now()-started,
      dims:[pool.metroW,pool.metroH],direct,shared,transfer,admitted,workers:pool.workers.length,stale,claims:window.claims,isolated:crossOriginIsolated}
  },family)
  await p.close()
  console.log(cores,'workers',data.direct,'grants',data.samples,'proposals',data.pictures.at(-1).hash)
  A.deepEqual(faults,[])
  A.ok(data.isolated)
  A.equal(data.workers,cores)
  A.equal(data.samples,4608000)
  A.equal(data.received.length,144);A.equal(data.sent.length,144)
  A.equal(data.pictures.length,5);A.equal(data.stages.length,5)
  A.equal(data.stale,0)
  A.equal(data.clears,cores===3?3:0)
  A.deepEqual(data.dims,[width*deviceScaleFactor,height*deviceScaleFactor])
  A.equal(data.direct,cores*5)
  A.equal(data.admitted,0)
  A.ok(!data.claims.includes(data.dims[0]*data.dims[1]*24))
  A.deepEqual(data.stages.map(s=>s.at),cores===3?[1,12,24,36,48]:[1,6,12,18,24])
  results.push(data)
 }
 const [a,b]=results
 // Logical slots use the same seeds regardless of scheduling. Only
 // the final exposure contains all slots at their final sample count.
 for(const key of ['sent','received']){
   const canonical=rows=>rows.map(([batch,slot,band,x,y,n])=>[slot,batch%24,band,x,y,n])
     .sort((x,y)=>x[0]-y[0]||x[1]-y[1])
   A.deepEqual(canonical(a[key]),canonical(b[key]))
 }
 A.equal(a.stages.at(-1).hash,b.stages.at(-1).hash)
 A.deepEqual(a.uniforms.at(-1),b.uniforms.at(-1))
 A.deepEqual(a.pictures.at(-1),b.pictures.at(-1))
}finally{await browser.close()}

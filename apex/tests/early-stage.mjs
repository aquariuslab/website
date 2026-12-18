import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:5234/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}) : await webkit.launch()
try {
 for(const name of ['Water','Beach','Brot','Fluid'])for(const order of ['before','after','leave']){
   const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
   const errors=[],requests=[],docs=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(r.resourceType()==='document')docs.push(r.url())})
   await p.addInitScript(()=>{
     Object.defineProperty(navigator,'onLine',{value:false})
     window.seeds=0
     const get=crypto.getRandomValues.bind(crypto)
     crypto.getRandomValues=a=>{if(a instanceof Uint32Array && a.length===8192)window.seeds++;return get(a)}
   })
   const gate=Promise.withResolvers(),seen=Promise.withResolvers()
   const key=name.toLowerCase()
   const tap=key=>p.locator('.aq-launch a[href="https://'+key.toLowerCase()+'.aquariuslab.org/"]').tap()
   const ready=key=>p.waitForFunction(n=>{
    const s=window['__aquarius'+n]?.getSnapshot()
    return (s?.framesRendered||s?.opticsFramesRendered)>0
   },key,{timeout:12000})
   await p.route('**/*.aq',async r=>{
     requests.push(r.request().url());seen.resolve();await gate.promise;await r.continue()
   })
   await p.goto(url.href,{waitUntil:'domcontentloaded'})
   await seen.promise
   if(order==='before'){
    gate.resolve()
    await p.evaluate(()=>__aquariusAdmission)
   }
   await tap(key)
   if(order!=='before'){
     A.equal(new URL(p.url()).pathname,'/')
     A.equal(await p.evaluate(()=>!window.__aquariusStage&&seeds===0),true)
   }
   const selected=order==='leave'?(name==='Brot'?'Water':'Brot'):name
   if(selected!==name)await tap(selected)
   gate.resolve()
   await ready(selected)
   if(selected!==name)A.ok(await p.evaluate(n=>!window['__aquarius'+n],name))
   A.equal(new URL(p.url()).pathname,'/')
   A.equal(await p.evaluate(()=>document.getElementById('aq-surface').dataset.world),selected.toLowerCase())
   await p.evaluate(n=>{
     const a=window['__aquarius'+n]
     a.setPaused(true)
     window.prior=a
     window.shared=window.__aquariusStage.memory
   },selected)
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   await p.goForward()
   await ready(selected)
   const s=await p.evaluate(n=>{
     const a=window['__aquarius'+n],m=n==='Fluid'?a:a.fluid?.wasmSim||a.pool?.mainEx||a.pool?.queryEx
     return {seeds:window.seeds,same:prior===a&&shared===window.__aquariusStage.memory&&shared===m.memory}
   },selected)
   A.deepEqual(s,{seeds:1,same:true})
   console.log(name,order,requests.length,JSON.stringify(errors))
   A.equal(requests.length,1);A.deepEqual(errors,[]);A.deepEqual(docs,[url.href])
   await p.close()
 }
}finally{await b.close()}

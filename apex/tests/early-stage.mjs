import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:5234/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}) : await webkit.launch()
try {
 for(const name of ['Water','Beach','Brot'])for(const order of ['before','after','leave']){
   const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
   const errors=[],requests=[],docs=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(r.resourceType()==='document')docs.push(r.url())})
   await p.addInitScript(()=>{
     window.seeds=0
     const get=crypto.getRandomValues.bind(crypto)
     crypto.getRandomValues=a=>{if(a instanceof Uint32Array && a.length===8192)window.seeds++;return get(a)}
   })
   const gate=Promise.withResolvers(),seen=Promise.withResolvers()
   const key=name.toLowerCase(),path='/'+key+'/'
   await p.route('**/'+key+'/**/*.wasm',async r=>{requests.push(r.request().url());seen.resolve();await gate.promise;await r.continue()})
   await p.goto(url.href)
   await p.locator('.aq-launch a[href="'+path+'"]').tap()
   await seen.promise
   await p.waitForTimeout(80)
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   if(order==='leave'){
     const other=name==='Brot'?'Water':'Brot'
     await p.locator('.aq-launch a[href="/'+other.toLowerCase()+'/"]').tap()
     await p.waitForFunction(n=>window['__aquarius'+n]?.getSnapshot()?.framesRendered||window['__aquarius'+n]?.getSnapshot()?.opticsFramesRendered,other,{timeout:8000})
     gate.resolve()
     await p.waitForTimeout(270)
     A.ok(await p.evaluate(n=>!window['__aquarius'+n],name))
   }else{
     if(order==='before'){gate.resolve();await p.waitForTimeout(550)}
     await p.goForward()
     await p.waitForTimeout(150)
     gate.resolve()
     await p.waitForFunction(n=>window['__aquarius'+n]?.getSnapshot()?.framesRendered||window['__aquarius'+n]?.getSnapshot()?.opticsFramesRendered,name,{timeout:8000})
     const s=await p.evaluate(n=>{
       const a=window['__aquarius'+n],m=a.fluid?.wasmSim||a.pool?.mainEx||a.pool?.queryEx
       return {step:a.getSnapshot().simStep,seeds:window.seeds,same:window.__aquariusStage.memory===m.memory}
     },name)
     A.ok(s.same)
     if(name==='Water'){A.equal(s.step,1);A.equal(s.seeds,1)}
   }
   console.log(name,order,requests.length,JSON.stringify(errors))
   A.equal(requests.length,1);A.deepEqual(errors,[]);A.deepEqual(docs,[url.href])
   await p.close()
 }
}finally{await b.close()}

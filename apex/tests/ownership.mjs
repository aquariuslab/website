// A delayed admission must leave the current Forward entry intact. An
// acknowledged replacement must remain navigable while the writer exits.
import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:5734/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}) : await webkit.launch()
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 const errors=[],docs=[]
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.resourceType()==='document')docs.push(r.url())})
 const loaded=Promise.withResolvers(),allow=Promise.withResolvers()
 await p.route('**/beach/assets/stage-*.mjs',async r=>{
   loaded.resolve();await allow.promise;await r.continue()
 })
 await p.route('**/water/assets/stage-*.mjs',async r=>{
   const response=await r.fetch()
   const body=(await response.text()).replace('export function install(){',`export function install(){
    {const port=window.__aquariusStage,register=port.register
    port.register=(key,boot)=>register(key,()=>window.testSlot=boot())}
   `)
   await r.fulfill({response,body})
 })
 await p.goto(url.href)
 const press=async key=>p.locator('.aq-launch a[href="/'+key+'/"]').tap()
 const ready=async key=>p.waitForFunction(key=>{
  const s=window['__aquarius'+key]?.getSnapshot()
  return (s?.framesRendered||s?.opticsFramesRendered)>0
 },key,{timeout:12000})
 await press('water');await ready('Water')
 await p.evaluate(()=>{
  window.w=window.__aquariusWater
  window.mem=window.__aquariusStage.memory
  window.own=document
  w.setPaused(true)
  const src=w.fluid.contactTree(10n**24n-4098n,44)
  if(!src||!w.changeContact(src.id,17,src.folds,src.folds))throw Error('cannot seed')
  w.stepExact(12)
  window.original=w.stateDigest()
 })
 await p.goBack()
 await press('beach');await loaded.promise
 await p.goForward();await ready('Water')
 allow.resolve()
 await p.waitForTimeout(220)
 const check=await p.evaluate(()=>[document===own,w===window.__aquariusWater,original===w.stateDigest(),mem===window.__aquariusStage.memory,w.fluid.contactBytes])
 A.deepEqual(check,[true,true,true,true,16])
 console.log('Forward during a delayed import',check)
 await p.goBack()
 await p.evaluate(()=>{
   // Hold the close promise through two navigation events.
   const entry=window.testSlot, old=entry.close.bind(entry)
   const pending=Promise.withResolvers()
   window.endClose=()=>pending.resolve()
   entry.close=async()=>{window.closing=true;await pending.promise;await old()}
 })
 await press('beach')
 await p.waitForFunction(()=>window.closing)
 await p.goBack()
 await p.waitForFunction(()=>location.pathname==='/'&&!document.body.inert)
 await p.goForward()
 await p.waitForFunction(()=>location.pathname==='/beach/'&&document.body.inert)
 await p.evaluate(()=>endClose());await ready('Beach')
 const next=await p.evaluate(()=>[document===own,mem===window.__aquariusStage.memory,history.state.aqStage])
 A.deepEqual(next,[true,true,[2,2]])
 console.log('Back and Forward during retirement',next)
 A.deepEqual(docs,[url.href]);A.deepEqual(errors,[])
}finally{await b.close()}

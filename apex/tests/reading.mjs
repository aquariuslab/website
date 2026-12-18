import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:5734/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}):await webkit.launch()
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 const errors=[],resources=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>resources.push(new URL(r.url()).pathname))
 const loaded=Promise.withResolvers(),allow=Promise.withResolvers(),sent=Promise.withResolvers()
 await p.route('**/paper-body.html',async r=>{
   const response=await r.fetch()
   loaded.resolve();await allow.promise;await r.fulfill({response});sent.resolve()
 })
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 await p.waitForFunction(()=>document.fonts.check('14px BudMax'))
 A.ok(!resources.some(s=>s.includes('newsreader-')||s.includes('aq-text-')))
 await p.evaluate(()=>{
   window.book=document.getElementById('paper')
   window.puts=[0,0,0]
   const orig=Element.prototype.insertAdjacentHTML
   Element.prototype.insertAdjacentHTML=function(where,html){
     if(book.contains(this)){puts[0]++;puts[1]+=html.length;if(!book.isConnected)puts[2]++}
     return orig.call(this,where,html)
   }
   scrollTo(0,495)
   dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown'}))
 })
 await loaded.promise
 const y=await p.evaluate(()=>scrollY)
 await p.locator('.aq-launch a[href="https://water.aquariuslab.org/"]').tap()
 await p.waitForFunction(()=>window.__aquariusWater?.optics?.plate?.submitted>0)
 await p.evaluate(()=>{window.app=window.__aquariusWater;app.setPaused(true);window.start=app.stateDigest()})
 allow.resolve();await sent.promise;await p.waitForTimeout(500)
 A.deepEqual(await p.evaluate(()=>puts),[0,0,0])
 await p.goBack()
 await p.waitForFunction(()=>book.dataset.complete==='true',undefined,{timeout:18000})
 const result=await p.evaluate(()=>[puts,scrollY,!!document.getElementById('aq-paper-type')])
 A.deepEqual(result,[[201,4436587,0],y,false])
 A.equal(resources.filter(s=>s==='/paper-body.html').length,1)
 await p.goForward()
 A.equal(await p.evaluate(()=>app===window.__aquariusWater&&app.stateDigest()===start),true)
 A.deepEqual(errors,[])
 console.log('Resumed paper, scroll, exact Water return',result)
}finally{await b.close()}

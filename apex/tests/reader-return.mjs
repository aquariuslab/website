import {webkit,chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4934/')
if(!['localhost','127.0.0.1'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}) : await webkit.launch()
try{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:402,height:874},deviceScaleFactor:3})
 await p.addInitScript(()=>{
  const gl=WebGL2RenderingContext.prototype,dr=gl.drawArrays
  window.draws=0
  gl.drawArrays=function(){if(this.canvas.id==='aq-hero-canvas')draws++;return dr.apply(this,arguments)}
 })
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 await p.waitForFunction(()=>window.draws>0&&!!document.querySelector('#paper p'))
 const article=async k=>p.evaluate(async k=>{
   scrollTo(0,document.getElementById('aq-surface').offsetHeight+innerHeight*k)
   await new Promise(done=>setTimeout(done,320))
   return {y:scrollY,n:draws,below:document.querySelector('#aq-hero-canvas').getBoundingClientRect().bottom<0}
 },k)
 const open=async ()=>{
  await p.waitForFunction(()=>window.__aquariusFluid?.getSnapshot().framesRendered>0&&window.__aquariusStage)
  return p.evaluate(()=>{window.kept=document.querySelector('#stage canvas');return kept.ownerDocument===document})
 }
 const back=async ()=>{
  await p.goBack()
  await p.waitForFunction(()=>!window.__aquariusStage&&document.querySelector('#aq-hero-canvas'))
  await p.waitForTimeout(370)
  return p.evaluate(()=>({y:scrollY,n:draws,parked:kept.ownerDocument===document&&kept.ownerDocument.defaultView===window,below:document.querySelector('#aq-hero-canvas').getBoundingClientRect().bottom<0}))
 }
 // Scrolling into the paper loads its remaining sections. Start the walk
 // after layout has caught up, at a position the cover cannot intersect.
 await article(.7)
 await p.waitForFunction(()=>document.documentElement.scrollHeight>innerHeight*4)
 const a=await article(.7)
 // Do not let a synthetic click reach a hidden link. Both actions must be
 // reachable by touch from the current reading position without scrolling.
 const toggle=p.locator('.top > .aq-index-toggle')
 const button=await toggle.boundingBox()
 assert.ok(button&&button.y>=0&&button.y+button.height<=p.viewportSize().height)
 assert.ok(await toggle.evaluate(el=>{
   const r=el.getBoundingClientRect()
   return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
 }))
 await toggle.tap()
 assert.equal(await p.evaluate(()=>scrollY),a.y)
 await p.locator('#aq-index a[href="https://fluid.aquariuslab.org/"]').tap()
 assert(await open())
 const r=await back()
 const c=await article(1.5)
 await p.goForward();assert(await open())
 const s=await back()
 console.log({initial:a,firstReturn:r,afterReading:c,secondReturn:s})
 assert(r.parked&&s.parked)
 assert(a.below&&r.below&&c.below&&s.below)
 assert.equal(r.y,a.y);assert.equal(c.y,s.y)
 assert.equal(r.n,a.n);assert.equal(s.n,c.n);assert.equal(c.n,a.n)
 await p.evaluate(()=>scrollTo(0,0))
 await p.waitForFunction(n=>window.draws>n,s.n)
}finally{await b.close()}

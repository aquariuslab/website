// Leave through each live launcher and compare the returning document's
// optical uniforms against the complete motion originally saved on exit.
import {webkit,chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4528/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('local preview required')
const b=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}):await webkit.launch()
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
 const errors=[]
 if(process.env.TRACE)p.on('console',m=>{if(m.text().startsWith('entry '))console.log(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(trace=>{
   if(trace){
     const report=evt=>console.log('entry '+[location.pathname,evt,document.visibilityState,performance.timeOrigin,history.state?.aqOpticalVisit1?.words.length,!!history.state?.aqBrot1].join(' '))
     const save=history.replaceState.bind(history)
     history.replaceState=(...args)=>{save(...args);report('save')}
     report('init');addEventListener('pageshow',()=>report('show'));addEventListener('pagehide',()=>report('hide'))
   }
   if(location.hostname.endsWith('.aquariuslab.org'))return
   const proto=WebGL2RenderingContext.prototype
   window.views=[]
   const view=proto.uniform4f,pulse=proto.uniform3fv
   proto.uniform4f=function(loc,...args){
    if(this.canvas.id==='aq-hero-canvas')views.push(args)
    return view.call(this,loc,...args)
   }
   proto.uniform3fv=function(loc,data,...args){
    if(this.canvas.id==='aq-hero-canvas'&&views.length)views.at(-1).push(...data)
    return pulse.call(this,loc,data,...args)
   }
   addEventListener('pageshow',e=>{window.cacheHit=e.persisted})
 },!!process.env.TRACE)
 await p.goto(url.href,{waitUntil:'domcontentloaded'})
 const wait=()=>p.waitForFunction(()=>window.views?.at(-1)?.length===7)
 await wait()
 const observe=()=>p.evaluate(()=>({view:views.at(-1),clock:performance.timeOrigin,cache:window.cacheHit,step:performance.now()}))
 const t0=(await observe()).clock
 // An untouched root has a clock. A first jump carries no input words.
 await p.locator('.aq-launch a[href="https://brot.aquariuslab.org/"]').tap()
 await p.waitForURL('https://brot.aquariuslab.org/')
 await p.waitForFunction(()=>window.__aquariusBrot?.getSnapshot().computerTicks>0)
 await p.goBack({waitUntil:'domcontentloaded'})
 await p.waitForURL(url.href)
 await wait()
 const untouched=await p.evaluate(()=>history.state?.aqOpticalVisit1)
 assert.equal(untouched?.origin,t0)
 assert.equal(untouched.words.length,0)
 const clean=await observe()
 assert.ok(Math.abs(clean.view[2]-(clean.clock-t0+clean.step)/1000)<.5)
 console.log('untouched',untouched.origin,clean.view[2])
 let previous=[]
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,JSON.stringify([a,b]))
 for(const dir of ['water','brot','beach']){
   await p.evaluate(()=>scrollTo(0,0))
   await p.mouse.move(172,340)
   await p.mouse.down()
   await p.mouse.move(284,353,{steps:4})
   await p.mouse.up()
   await p.touchscreen.tap(194,310)
   const n=await p.evaluate(()=>views.length)
   await p.waitForFunction(n=>views.length>n && views.at(-1)[6]>=0&&views.at(-1)[6]<.35,n)
   const original=await observe()
   await p.locator('.aq-launch a[href="https://'+dir+'.aquariuslab.org/"]').tap()
   await p.waitForURL('https://'+dir+'.aquariuslab.org/')
   await p.waitForFunction(()=>!!(window.__aquariusWater||window.__aquariusBrot||window.__aquariusBeach))
   if(dir==='beach')await p.waitForTimeout(3300)
   await p.goBack({waitUntil:'domcontentloaded'})
   await p.waitForURL(url.href)
   await p.evaluate(()=>scrollTo(0,0))
   await wait()
   const state=await p.evaluate(()=>{
     const entry=history.state?.aqOpticalVisit1
     if(!entry)return null
     const orig=new Float64Array([0,.43,0,0,-99000]),out=new Uint32Array(orig.buffer),w=entry.words
     for(let n=0;n<w.length;){
       const mask=w[n++]
       for(let i=0;i<5;i++)if(mask&(1<<i)){out[2*i]^=w[n++];out[2*i+1]^=w[n++]}
     }
     return {epoch:entry.origin,words:[...w],values:[...orig]}
   })
   assert.equal(state?.epoch,t0)
   assert.deepEqual(state.words.slice(0,previous.length),previous)
   assert.ok(state.words.length>previous.length)
   previous=state.words
   const [yaw,pitch,x,y,birth]=state.values
   assert.ok(yaw>.3&&birth>0)
   const back=await observe()
   for(const {view:[a,c,t,,u,v,age]} of [original,back]){
    near(a,yaw+t*.025);near(c,pitch+.12*Math.sin(.19*t))
    near(u,x);near(v,y)
    if(age!==-1)near(age,Math.max(0,t-birth*.001))
   }
   if(dir==='beach'){
     await p.waitForFunction(()=>views.at(-1)[6]===-1)
     const quiet=await p.evaluate(()=>views.length)
     await p.waitForTimeout(160)
     assert.equal(await p.evaluate(()=>views.length),quiet)
   }
   console.log(dir,JSON.stringify({cache:back.cache,payload:state.words.length*4,yaw,pitch,birth,age:back.view[6]}))
 }
 await p.goto(url.href+'?new=1')
 await wait()
 const {view:[a,c,t,,,,age]}=await observe()
 near(a,.025*t);near(c,.43+.12*Math.sin(.19*t));assert.equal(age,-1)
 assert.deepEqual(errors,[])
}finally{await b.close()}

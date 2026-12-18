// Induce loss exactly between the first draw and its deferred check.
// Verify that each restored context gets one fresh check, and that a
// real error on that context still reaches the optical fallback.
import {webkit, chromium} from "playwright-core"
import assert from "node:assert/strict"
const url=new URL(process.env.AQ_URL||"http://127.0.0.1:4541/")
if(!["localhost","127.0.0.1"].includes(url.hostname))throw Error("local preview required")
const baseline=process.env.CONTROL==="1"
const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
try{
 for(const name of ["Water","Beach","Brot"])for(const fail of (baseline?[false]:[false,true])){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3})
  const errors=[]
  p.on("pageerror",err=>errors.push(err.message))
  await p.addInitScript(({name,fail})=>{
   const id=name.toLowerCase()+"-viewport",v=WebGL2RenderingContext.prototype
   const report=window.firstDraw={checks:[],lost:0,restored:0,draws:0,workers:[],before:0}
   window.Worker=new Proxy(window.Worker,{construct:(fn,args)=>{
     report.workers.push(new URL(args[0],location.href).pathname)
     return Reflect.construct(fn,args)
   }})
   const draw=v.drawArrays,read=v.getError
   v.drawArrays=function(...args){
    if(this.canvas.id===id)report.draws++
    return draw.apply(this,args)
   }
   v.getError=function(){
    if(this.canvas.id!==id || !report.draws)return read.call(this)
    if(!report.checks.length){
     const ext=this.getExtension("WEBGL_lose_context")
     this.canvas.addEventListener("webglcontextlost",()=>{
      report.lost++
      setTimeout(()=>ext.restoreContext(),230)
     },{once:true})
     this.canvas.addEventListener("webglcontextrestored",()=>{report.restored++},{once:true})
     report.before=report.workers.length
     ext.loseContext()
    }else if(fail&&report.restored&&report.checks.length===1){
     this.enable(65535)
    }
    const value=read.call(this)
    report.checks.push([value,this.isContextLost(),report.restored,report.draws])
    return value
   }
  },{name,fail})
  await p.goto(url.href)
  await p.evaluate(()=>__aquariusAdmission)
  await p.context().setOffline(true)
  await p.locator('.aq-launch a[href="https://'+name.toLowerCase()+'.aquariuslab.org/"]').tap()
  await p.waitForFunction(()=>window.firstDraw.restored>0,null,{timeout:12000})
  // Ask for another observation after a static camera loses its surface.
  const first=await p.evaluate(n=>{
    const a=window['__aquarius'+n],plate=a.optics?.plate||a.pool.optics
    a.setPaused(false)
    if(n==='Water')a.triggerPourImpulse(1.25)
    if(n==='Brot')a.setFamily("julia")
    return plate.submitted
  },name)
  await p.touchscreen.tap(181,383)
  if(!baseline)await p.waitForFunction(()=>window.firstDraw.checks.length>=2,null,{timeout:12000})
  await p.waitForTimeout(460)
  const result=await p.evaluate(n=>{
   const a=window['__aquarius'+n],plate=a.optics?.plate||a.pool.optics
   const {workers,...r}=window.firstDraw
   return {...r,paths:workers.map(s=>s.startsWith("/")?s.split("/").at(-1):"inline"),workers:workers.length,revision:plate.generation,available:plate.available,submitted:plate.submitted,
    dims:[plate.surface.width,plate.surface.height]}
  },name)
  console.log(JSON.stringify({name,fail,first,...result,errors}))
  assert.equal(result.lost,1);assert.equal(result.restored,1);assert.equal(result.revision,1)
  assert.equal(result.checks[0][1],true)
  assert.deepEqual(result.dims,[1170,2532])
  assert.deepEqual(errors,[])
  if(!baseline){
   assert.equal(result.checks.length,2)
   assert.deepEqual(result.checks[1].slice(0,3),[fail?1280:0,false,1])
   assert.equal(result.available,!fail)
   if(!fail){assert.equal(result.before,result.workers);assert.ok(result.submitted>first)}
  }
  await p.close()
 }
}finally{await browser.close()}

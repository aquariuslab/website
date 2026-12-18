// Serve the output of assemble.py with the release isolation headers.
// AQ_URL selects the local preview. CHROMIUM can select a second browser.
import {webkit, chromium} from "playwright-core"
import assert from "node:assert/strict"

const url=new URL(process.env.AQ_URL || "http://127.0.0.1:4510/")
if(!["localhost","127.0.0.1"].includes(url.hostname))throw Error("local preview required")
const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
try{
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
  const errors=[],requests=[],workers=[]
  p.on("pageerror",e=>errors.push(e.message))
  p.on("response",r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
  p.on("request",r=>requests.push(new URL(r.url())))
  p.on("worker",w=>workers.push(new URL(w.url())))
  await p.goto(url.href,{waitUntil:"domcontentloaded"})
  // With one live document, Brave may finish the cover's SVG icon
  // request after a tap. Only accept the exact declared home icons.
  const homeIcons=await p.locator('head link[rel="icon"]').evaluateAll(nodes=>nodes.map(n=>n.href))
  assert.ok(homeIcons.some(s=>new URL(s).pathname==="/favicon.svg"))
  let lens
  for(const name of ["Water","Beach","Brot"]){
    const dir="/"+name.toLowerCase()+"/"
    const link=p.locator('.aq-launch a[href="'+dir+'"]')
    await link.waitFor()
    const file=await link.getAttribute("data-stage")
    const from=requests.length, workerFrom=workers.length
    await link.tap()
    await p.waitForURL(new URL(dir,url).href)
    await p.waitForFunction(n=>{
      const s=window["__aquarius"+n]?.getSnapshot()
      return (s?.framesRendered||s?.opticsFramesRendered)>0
    },name)
    const result=await p.evaluate(async name=>{
      const a=window["__aquarius"+name], key=name.toLowerCase()
      const canvas=document.getElementById(key+"-viewport")
      const ready=performance.now(), dpr=devicePixelRatio
      const dims=[canvas.width,canvas.height]
      const manifest=await fetch(document.querySelector('link[rel="manifest"]').href).then(r=>r.json())
      const icons=await Promise.all([document.querySelector('link[rel="apple-touch-icon"]').href,...manifest.icons.map(i=>i.src)].map(async src=>{
        const img=new Image();img.src=src;await img.decode();return img.naturalWidth
      }))
      const first=a.getSnapshot()
      a.setPaused(true)
      let replay, changed
      if(name==="Beach"){
        await a.seekTime(637/120)
        const before=a.getSnapshot().footprintsCount
        a.pressFootprint(2,-3.55)
        await a.seekTime(860/120)
        changed=a.getSnapshot().footprintsCount>before
        const state=a.getSnapshot().latticeDigest
        await a.seekTime(630/120);await a.seekTime(860/120)
        replay=state===a.getSnapshot().latticeDigest
      }else{
        const old=a.stateDigest()
        if(name==="Brot"){a.setFamily("julia");a.stepExact(32768)}
        else{a.triggerPourImpulse(1.29);a.stepExact(60)}
        const end=a.stateDigest()
        changed=old!==end
        a.stepExact(-20);a.stepExact(20)
        replay=end===a.stateDigest()
      }
      return {ready,dims,dpr,replay,changed,isolated:crossOriginIsolated,icons,
        app:[manifest.id,manifest.start_url,manifest.scope],parent:first.computerTicks}
    },name)
    assert.ok(result.isolated && result.changed && result.replay)
    assert.deepEqual(result.dims,[1170,2532])
    assert.deepEqual(result.app,[dir,dir,dir])
    assert.deepEqual(result.icons,[180,192,512])
    const button=p.locator("#instrument-dock button").first()
    await button.tap()
    await p.waitForFunction(()=>document.getElementById("computer-viewport").dataset.ready==="true",null,{timeout:20000})
    await button.tap()
    const assets=requests.slice(from).filter(x=>x.protocol!=="data:" && x.protocol!=="blob:")
    const children=workers.slice(workerFrom)
    console.log(name,JSON.stringify({...result,workers:children.map(x=>x.pathname),paths:assets.map(x=>x.pathname),errors}))
    const current=await p.evaluate(async file=>(await import(file)).observer,file)
    if(!lens)lens=current
    assert.deepEqual(current,lens)
    const visible=[lens.worker,lens.spec.url]
    assert.match(lens.worker,/^\/observer-[0-9a-f]{16}\.js$/)
    assert.match(lens.spec.url,/^\/observer-[0-9a-f]{16}\.wasm$/)
    assert.ok(assets.every(x=>x.origin===url.origin && (x.pathname.startsWith(dir)||visible.includes(x.pathname)||x.pathname==="/favicon.ico"||homeIcons.includes(x.href))))
    assert.ok(children.every(x=>x.origin===url.origin && (x.pathname.startsWith(dir)||x.pathname===lens.worker)))
    assert.ok(!children.some(x=>x.pathname.includes("vessel12")))
    assert.equal(workers.filter(x=>x.pathname===lens.worker).length,await p.evaluate(()=>navigator.hardwareConcurrency>=8?3:2))
    assert.equal(requests.filter(x=>x.pathname===lens.spec.url).length,1)
    assert.equal(assets.filter(x=>x.pathname.endsWith(".wasm")&&x.pathname.startsWith(dir)).length,1)
    assert.deepEqual(errors,[])
    await p.goBack({waitUntil:"domcontentloaded"})
    assert.equal(p.url(),url.href)
  }
}finally{await browser.close()}

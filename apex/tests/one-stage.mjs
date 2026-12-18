// Trace a real stage in the assembled release. A navigation fallback or
// allocating the same number of bytes again must both fail this test.
import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4934/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview only')
const b=process.env.CHROMIUM ? await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']}) : await webkit.launch()
try {
 const p=await b.newPage({viewport:{width:430,height:815},screen:{width:430,height:932},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 const errors=[],docs=[],requests=[],editions=[]
 p.on('request',r=>{if(r.url().endsWith('.aq'))editions.push(r.url())})
 p.on('request',r=>{if(/\.(?:wasm|tide)$/.test(r.url()))requests.push(new URL(r.url()).pathname)})
 p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)})
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,146))})
 p.on('request',r=>{if(r.resourceType()==='document')docs.push(r.url())})
 await p.addInitScript(()=>{
  Object.defineProperty(visualViewport,'scale',{configurable:true,get:()=>.99999994})
  window.compiles=[]
  const compile=WebAssembly.compile.bind(WebAssembly)
  WebAssembly.compile=bytes=>{window.compiles.push(bytes.byteLength);return compile(bytes)}
  const memories=window.allocations=[],NativeMemory=WebAssembly.Memory
  WebAssembly.Memory=new Proxy(NativeMemory,{construct(base,args){
    if(args[0].initial!==768||args[0].maximum!==768||!args[0].shared)throw Error('Expandable parent')
    const m=Reflect.construct(base,args);memories.push(m);return m
  }})
  document.addEventListener('click',e=>{
    if(e.target.closest('a[data-stage]'))window.start=performance.now()
  },true)
 })
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 // Check the composited page. Submitted draws alone cannot distinguish
 // moving light from a transparent canvas on WebKit.
 const cover=await p.locator('#aq-hero-canvas').boundingBox()
 const clip={x:cover.x+cover.width*.3,y:cover.y+cover.height*.3,width:cover.width*.4,height:cover.height*.4}
 const capture=async()=> (await p.screenshot({clip,scale:'css'})).toString('base64')
 const before=await capture()
 await p.evaluate(()=>new Promise(done=>{
   let n=12
   const tick=()=>--n?requestAnimationFrame(tick):done()
   requestAnimationFrame(tick)
 }))
 const change=await p.evaluate(async frames=>{
   const canvas=document.createElement('canvas')
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   const images=[]
   for(const frame of frames){
     const image=new Image()
     image.src='data:image/png;base64,'+frame
     await image.decode()
     canvas.width=image.width;canvas.height=image.height
     ctx.drawImage(image,0,0)
     images.push(ctx.getImageData(0,0,image.width,image.height).data)
   }
   const [a,b]=images
   let changed=0
   for(let i=0;i<a.length;i+=4){
     if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>12)changed++
   }
   return changed/(a.length/4)
 },[before,await capture()])
 A.ok(change>.01,'cover did not visibly evolve before touch')
 console.log('visible cover change',change)
 A.equal(await p.evaluate(()=>{
   window.shell=()=>[document,document.head,document.body,document.querySelector('meta[name="viewport"]'),document.querySelector('#aq-surface')]
   window.resident=shell()
   window.checkSurface=()=>{
     if(!shell().every((node,i)=>node&&node===resident[i]))throw Error('Replaced surface')
     const plane=resident.at(-1),c=plane.querySelector('canvas')
     const r=plane.getBoundingClientRect(),q=c.getBoundingClientRect()
     if(q.top!==r.top||q.bottom!==r.bottom||q.left!==r.left||q.right!==r.right||
        r.width!==screen.width||r.height!==screen.height)throw Error('Uncovered edge')
     const read=plane.querySelector('#reading,#aq-reading').getBoundingClientRect()
     if(read.height<=0||read.top<0||read.bottom>innerHeight)throw Error('Hidden reading')
   }
   checkSurface()
   window.firstDocument=document
   window.landingMemory=window.allocations[0]
   if(!landingMemory||window.allocations.length!==1)return false
   const first=new Uint8Array(landingMemory.buffer,0,65536)
   if(!first.subarray(64,96).some(x=>x))return false
   window.homeRoot=first.slice(64,96)
   first.fill(0xbc,65100)
   // Pre-existing output is not an initialized world.
   new Uint8Array(landingMemory.buffer,28*65536).fill(0xbd)
   const entries=new Map()
   for(const link of document.querySelectorAll('.aq-launch a[data-sources]')){
     for(const src of Object.values(JSON.parse(link.dataset.sources)))entries.set(src.url,src)
   }
   window.sources=entries
   window.inlet=new Uint32Array(landingMemory.buffer,17*65536,8192).slice()
   return true
 }),true)
 const wait=async name=>p.waitForFunction(name=>{
  const a=window['__aquarius'+name],s=a?.getSnapshot()
  return (s?.framesRendered||s?.opticsFramesRendered)>0
 },name,{timeout:8000})

 for(const name of ['Water','Beach','Brot','Fluid','Water','Brot','Beach','Fluid','Water']){
   const path='https://'+name.toLowerCase()+'.aquariuslab.org/'
   const menu=name==='Fluid'
   if(menu)await p.locator('.top > .aq-index-toggle').tap()
   const link=p.locator((menu?'#aq-index':'.aq-launch')+' a[href="'+path+'"]')
   await link.tap()
   await wait(name)
   const signature=await p.evaluate(async()=>{
     const entries=window.sources
     const material=new Uint32Array(landingMemory.buffer,17*65536,8192)
     if(!material.every((x,i)=>inlet[i]===x))throw Error('Material changed')
     const seen=[]
     for(const {url,bank,size,integrity} of entries.values()){
       if(bank===undefined)continue
       const bytes=new Uint8Array(landingMemory.buffer,bank,size)
       const sha=await crypto.subtle.digest("SHA-256",bytes.slice())
       const token="sha256-"+btoa(String.fromCharCode(...new Uint8Array(sha)))
       if(token!==integrity)throw Error("Overwrote "+url)
       seen.push([url,bank,size])
     }
     return {seen,compiles:window.compiles}
   })
   A.equal(signature.compiles.length,4) // one for each published world
   A.equal(signature.seen.length,3)
   A.deepEqual(requests,[])
   A.equal(editions.length,1)
   const data=await p.evaluate(async name=>{
    const a=window['__aquarius'+name],m=window.__aquariusStage?.memory
    checkSurface()
    const ready=performance.now()-window.start
    const live=name==='Fluid'?a:a.fluid?.wasmSim||a.pool?.mainEx||a.pool?.queryEx
    const c=document.querySelector('#'+name.toLowerCase()+'-viewport')
    if(window.firstDocument!==document || !m || live?.memory!==m || m!==window.allocations[0])throw Error('Lost stage '+name)
    if(m!==window.landingMemory)throw Error('Lost page memory')
    const first=new Uint8Array(m.buffer,0,65536)
    if(!homeRoot.every((x,i)=>first[i+64]===x)||!first.subarray(65100).every(x=>x===0xbc))throw Error('Site page overwritten')
    a.setPaused(true)
    if(name==='Water'){
      a.triggerPourImpulse(1.26);a.setPaused(true);a.stepExact(16)
      if(!a.setContact(10n**24n-2n,17))throw Error('Missing material contact')
      a.stepExact(8)
    }else if(name==='Beach'){
      await a.seekTime(637/120);a.pressFootprint(2,-3.55);await a.seekTime(860/120)
    }else if(name==='Fluid'){
      await a.seekStep(24)
    }else{
      a.setFamily('julia');a.stepExact(32768)
    }
    const digest=()=>{
      if(name==='Fluid'){
        const {state,stateBytes}=a.frame().work
        const field=new Uint8Array(m.buffer,state,stateBytes)
        return field.reduce((h,x)=>Math.imul(h^x,16777619)>>>0,2166136261)
      }
      return name==='Beach'?a.getSnapshot().latticeDigest:a.stateDigest()
    }
    window.activeApp=a
    window.before=digest()
    window.observe=digest
    return {name,ready,born:performance.timeOrigin,bytes:m.buffer.byteLength,
      dims:[c.width,c.height],count:window.allocations.length,before:window.before,
      entry:history.state.aqStage}
   },name)
   A.equal(data.bytes,768*65536);A.equal(data.count,1);A.deepEqual(data.dims,[1290,2796])
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   A.equal(await p.evaluate(()=>!window.__aquariusStage&&!window.activeApp.running),true)
   await p.goForward()
   await wait(name)
   const resume=await p.evaluate(name=>{
     const a=window['__aquarius'+name]
     checkSurface()
     return [window.activeApp===a,window.observe()===window.before,window.allocations[0]===window.__aquariusStage.memory]
   },name)
   console.log(JSON.stringify({...data,resume,signature}))
   A.deepEqual(resume,[true,true,true])
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   // Choosing the same world from the cover must return its exact
   // writer. the same admission stays live across cover taps and forward.
   const selected=p.locator('.aq-launch a[href="'+path+'"]')
   await selected.tap()
   await wait(name)
   const again=await p.evaluate(name=>{
     const a=window['__aquarius'+name]
     const w=name==='Fluid'?a.frame().work:null
     return [a===window.activeApp,window.observe()===window.before,history.state.aqStage,
             w?.opens??1,w?.rebuild??0,window.allocations.length]
   },name)
   A.deepEqual(again,[true,true,data.entry,1,0,1])
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   await p.goForward()
   await wait(name)
   A.ok(await p.evaluate(n=>window.activeApp===window['__aquarius'+n]&&window.observe()===window.before,name))
   await p.goBack()
   await p.locator('.aq-launch').first().waitFor({state:'visible'})
   await p.evaluate(()=>{checkSurface();delete window.observe;delete window.activeApp})
 }
 A.deepEqual(docs,[url.href]);A.deepEqual(errors,[]);A.equal(requests.length,0);A.equal(editions.length,1)
 console.log('One document, one foreground memory, nine held writers, nine cover reopens and eighteen exact history returns')
}finally{await b.close()}

// A direct world launch (including an icon or refresh) must enter the
// shared parent once. A partial landing launch must wait for the sealed input.
import {webkit, chromium} from 'playwright-core'
import A from 'node:assert/strict'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4574/')
A.ok(['localhost','127.0.0.1'].includes(url.hostname))
const br=process.env.CHROMIUM
const b=br?await chromium.launch({executablePath:br}):await webkit.launch()
const shape={isMobile:true,hasTouch:true,deviceScaleFactor:3,viewport:{width:402,height:874}}
try{
 for(const direct of [true,false])for(const key of ['Water','Brot','Beach','Fluid']){
  const path='https://'+key.toLowerCase()+'.aquariuslab.org/',p=await b.newPage(shape)
  const errors=[],files=[],documents=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{
    if(r.resourceType()==='document')documents.push(r.url())
    if(/\.(wasm|tide)$/.test(r.url()))files.push(new URL(r.url()).pathname)
  })
  await p.addInitScript(()=>{
     Object.defineProperty(navigator,'onLine',{value:false})
   const M=WebAssembly.Memory
   window.alloc=[]
   WebAssembly.Memory=new Proxy(M,{construct(base,args){
    if(args[0].initial!==768||args[0].maximum!==768||!args[0].shared)throw Error('Expandable parent')
    const m=Reflect.construct(base,args);alloc.push(m);return m
   }})
  })
  if(direct){
    const target = new URL('/?visit=1',url)
    target.port=String(Number(target.port)+['','Fluid','Water','Beach','Brot'].indexOf(key))
    await p.goto(target.href)
  }
  else{
   const freeze=Promise.withResolvers(),waiting=Promise.withResolvers()
   await p.route('**/*.aq',async r=>{waiting.resolve();await freeze.promise;await r.continue()})
   await p.goto(url.href,{waitUntil:"domcontentloaded"})
   A.deepEqual(files,[])
   await p.locator('.aq-launch a[href="'+path+'"]').tap()
   await waiting.promise
   try{
    A.ok(await p.evaluate(()=>alloc.length===1&&!window.__aquariusStage))
    A.equal(new URL(p.url()).pathname,'/')
   }finally{freeze.resolve()}
  }
  await p.waitForFunction(k=>window['__aquarius'+k]?.getSnapshot()?.framesRendered||
                            window['__aquarius'+k]?.getSnapshot()?.opticsFramesRendered,key,{timeout:10000})
  const info=await p.evaluate(async key=>{
   const a=window['__aquarius'+key],e=key==='Fluid'?a:a.fluid?.wasmSim||a.pool?.mainEx||a.pool?.queryEx
   const m=alloc[0],canvas=document.getElementById(key.toLowerCase()+'-viewport')
   if(!m || !window.__aquariusStage || window.__aquariusStage.memory!==m || e?.memory!==m)throw Error('missing parent '+key)
   const first=new Uint8Array(m.buffer,64,32)
   if(!first.some(Boolean))throw Error('uninitialized parent')
   a.setPaused(true)
   if(key==='Beach'){
    await a.seekTime(637/120);a.pressFootprint(2,-3.55)
    await a.seekTime(659/120)
    const before=a.getSnapshot().latticeDigest
    await a.seekTime(657/120);await a.seekTime(659/120)
    if(before!==a.getSnapshot().latticeDigest || a.pool.issued[4])throw Error('coast')
   }else if(key==='Fluid'){
    await a.seekStep(0)
    const {state,stateBytes}=a.frame().work
    const view=new Uint8Array(m.buffer,state,stateBytes)
    const origin=view.slice(),start=a.frame().work
    await a.stepExact(24)
    if(view.every((x,i)=>x===origin[i]))throw Error('no motion')
    await a.stepExact(-24)
    const end=a.frame().work
    if(!view.every((x,i)=>x===origin[i])||end.opens!==1||end.rebuild||
       end.inverse-start.inverse!==24||end.forward-start.forward!==24)throw Error('flow return')
   }else{
    if(key==='Water')a.triggerPourImpulse(1.29)
    else a.setFamily('julia')
    a.stepExact(24)
    const before=a.stateDigest()
    a.stepExact(-16);a.stepExact(16)
    if(before!==a.stateDigest())throw Error('inverse')
   }
   const icon=document.querySelector('link[rel=apple-touch-icon]')
   const img=new Image();img.src=icon.href;await img.decode()
   return {allocation:alloc.length,bytes:m.buffer.byteLength,icon:img.naturalWidth,plate:[canvas.width,canvas.height]}
  },key)
  A.deepEqual(info,{allocation:1,bytes:50331648,icon:180,plate:[1206,2622]})
  A.equal(documents.length,1);A.equal(new URL(p.url()).pathname,'/')
  A.deepEqual(files,[])
  A.deepEqual(errors,[])
  console.log(JSON.stringify({direct,key,files,info}))
  await p.close()
 }
}finally{await b.close()}

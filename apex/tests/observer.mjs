// Exercise all three mounted lenses, including a handoff during a frame.
// Compare each presented RGBA byte string with the standalone renderer
// of *that* world, in a separate reference process outside the visit.
import {webkit,chromium} from 'playwright-core'
import A from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4558/')
if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Local preview required')
const engine=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
function reference(name){
 const source={Water:'softspace_vessel12',Beach:'softspace_beach',Brot:'softspace_brot'}[name]
 const wasm=readFileSync(new URL('../../../aquarius-'+name.toLowerCase()+'/public/space/'+source+'.wasm',import.meta.url))
 const m=new WebAssembly.Instance(new WebAssembly.Module(wasm),{}).exports
 m.ss_v12_init()
 return command=>{
   const [w,h,yaw,pitch,dist,focus]=command.slice(41)
   new Float64Array(m.memory.buffer,m.ss_v12_lens_ptr(),41).set(command.slice(0,41))
   m.ss_v12_observe()
   const hash=createHash('sha256')
   const stride=Math.floor(1048576/w)
   for(let y=0;y<h;y+=stride){
     const end=Math.min(h,y+stride)
     m.ss_v12_render_band(w,h,y,end,yaw,pitch,dist,focus)
     hash.update(new Uint8Array(m.memory.buffer,m.ss_v12_rgba_ptr(),4*w*(end-y)))
   }
   return hash.digest('hex')
 }
}
try {
 const p=await engine.newPage({viewport:{width:402,height:874},isMobile:true,hasTouch:true,deviceScaleFactor:3})
 const faults=[],requests=[]
 p.on('pageerror',e=>faults.push(e.message))
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,140))})
 p.on('request',r=>{if(r.url().endsWith('.wasm'))requests.push(new URL(r.url()).pathname)})
 await p.addInitScript(()=>{
   const workers=new Map()
   const send=Worker.prototype.postMessage,put=CanvasRenderingContext2D.prototype.putImageData
   window.physical=[]
   window.admissions=[]
   window.starts=[]
   let current
   Worker.prototype.postMessage=function(msg,...args){
     if(msg?.init===true && msg.mod instanceof WebAssembly.Module && msg.at){
       if(window.parentMemory!==msg.memory)throw Error('Another boundary')
       const roles=WebAssembly.Module.exports(msg.mod).map(x=>x.name)
       if(roles.length!==4 || roles.includes('ss_v12_advance'))throw Error('Unexpected observer role')
       workers.set(this,msg)
       admissions.push({lane:msg.lane,at:msg.at,serial:msg.serial,roles})
     }
     const lane=workers.get(this)
     if(lane && lane.lane===0 && msg.output){
       const {memory,at,serial}=lane
       if(msg.lens || Atomics.load(new Int32Array(memory.buffer,serial,1),0)!==msg.serial)
         throw Error('Command was not resident')
       current={key:history.state.aqStage[1],grant:msg.serial,command:Array.from(new Float64Array(memory.buffer,at,47))}
       starts.push(msg.serial)
     }
     return send.call(this,msg,...args)
   }
   CanvasRenderingContext2D.prototype.putImageData=function(img,...args){
     if(this.canvas.id==='computer-viewport' && current && physical.length<4){
       const q=current
       if(q.key!==history.state?.aqStage?.[1])throw Error('Late image for prior visitor')
       if(q.command[41]!==img.width || q.command[42]!==img.height)throw Error('Wrong projection')
       physical.push(q)
       crypto.subtle.digest('SHA-256',img.data).then(b=>q.hash=Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''))
     }
     return put.call(this,img,...args)
   }
 })
 await p.goto(url.href)
 await p.evaluate(()=>__aquariusAdmission)
 await p.context().setOffline(true)
 const views=['Water','Beach','Brot','Water']
 let last=0
 for(const name of views){
   await p.locator('.aq-launch a[href="https://'+name.toLowerCase()+'.aquariuslab.org/"]').tap()
   await p.waitForFunction(n=>{
     const s=window['__aquarius'+n]?.getSnapshot()
     return (s?.framesRendered||s?.opticsFramesRendered)>0
   },name)
   await p.evaluate(async name=>{
     const a=window['__aquarius'+name],memory=window.__aquariusStage.memory
     if(window.parentMemory && window.parentMemory!==memory)throw Error('Different parent')
     window.parentMemory=memory
     window.physical=[]
     await a.setComputerVisible(true)
   },name)
   await p.waitForFunction(()=>physical.length===4 && physical.every(x=>x.hash),null,{timeout:16000})
   const {records,lanes,bytes}=await p.evaluate(()=>({records:physical,lanes:admissions,bytes:parentMemory.buffer.byteLength}))
   A.equal(bytes,50331648)
   A.equal(lanes.length,await p.evaluate(()=>navigator.hardwareConcurrency>=8?3:2))
   const digest=reference(name)
   for(const {grant,command,hash} of records){
     A.ok(grant>last)
     last=grant
     A.equal(hash,digest(command),name+' grant '+grant)
     console.log(JSON.stringify({name,grant,dims:command.slice(41,43),hash,lanes:lanes.length,bytes}))
   }
   // Leave a submission in flight before crossing worlds.
   await p.evaluate(name=>{window['__aquarius'+name].computer.present();history.back()},name)
   await p.waitForFunction(()=>location.pathname==='/'&&!window.__aquariusStage)
 }
 A.deepEqual(faults,[])
 A.equal(requests.filter(k=>k.startsWith('/observer-')).length,1)
 console.log(JSON.stringify({requests,errors:faults}))
}finally{await engine.close()}

import {chromium,webkit} from 'playwright-core'
import A from 'node:assert/strict'

// Read three rows of observers across the middle of the section.
// This test runs outside the program. The presentation path has no readback.
// Check the packed record bit by bit independently of the shader's table.
const rec=new Uint32Array(4)
function check(){
 if(rec.some(v=>(v&~0x7fffff)!==0x3f800000))return false
 let c=0
 for(let i=74;i>=0;i--){
   const b=(rec[Math.floor(i/23)]>>>(i%23))&1
   c=((c<<1)&131071)^((b^(c>>>16))?0x1685b:0)
 }
 return c===((rec[3]>>>6)&131071)
}
const keys=new Set([2630,2978,3040,2489,2141,2079,2016,1954,1606,1055,1117,1465])
const url=new URL(process.env.AQ_URL||'http://127.0.0.1:4574/')
A.ok(['localhost','127.0.0.1'].includes(url.hostname))
url.port=String(Number(url.port)+2)
const b=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch()
try{
const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:402,height:874},deviceScaleFactor:3})
p.on('pageerror',e=>console.error(e.message.slice(0,180)))
await p.addInitScript(()=>{
 const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays
 let samples=0
 window.proof=[]
 proto.drawArrays=function(...args){
   const out=draw.apply(this,args)
   if(this.canvas.id==='machine-viewport'&&this.getParameter(this.FRAMEBUFFER_BINDING)&&samples<2){
      const view=new Uint32Array(this.canvas.width*3*4)
      this.readPixels(0,this.canvas.height/2-1,this.canvas.width,3,this.RGBA_INTEGER,this.UNSIGNED_INT,view)
      if(this.getError())throw Error('readback')
      proof.push(Array.from(view));samples++
   }
   return out
 }
})
await p.goto(url.href)
await p.waitForFunction(()=>window.__aquariusWater?.getSnapshot().opticsFramesRendered)
await p.locator('[data-action=computer]').tap()
await p.waitForFunction(()=>proof.length===2)
const data=await p.evaluate(()=>proof)
for(const [j,row]of data.entries()){
 const modes=new Set(),addresses=new Set()
 let samples=0,bad=0,hits=0
 for(let i=0;i<row.length;i+=4){
   rec.set(row.slice(i,i+4))
   if(rec.every(x=>x===0x3f800000))continue
   ++samples;A.ok(check(),'CRC mismatch on '+Array.from(rec).map(v=>v.toString(16)))
   const k=rec[1]>>>7&4095
   A.ok(keys.has(k)||k===0)
   addresses.add(k)
   modes.add(rec[3]>>>4&3);A.ok((rec[3]>>>1&7)>0)
   if(!hits&&k){
     for(let bit=0;bit<128;bit++){
       rec[bit>>>5]^=1<<(bit&31);if(check())bad++;rec[bit>>>5]^=1<<(bit&31)
     }
     hits++
   }
 }
 A.ok(samples>900&&addresses.size>=6&&hits===1&&bad===0)
 A.deepEqual([...modes],[3-j])
 console.log({samples,addresses:addresses.size,mode:[...modes][0],rejected:128-bad})
}
}finally{await b.close()}

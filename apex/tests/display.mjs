// Exercise the actual owner with changing cadence, non-integral scale,
// mobile browser controls and an emulated compositor reporting css pixels.
import assert from 'node:assert/strict'
import {display,glassSurface} from '../display.mjs'
let callback,id=0,measure
const vp={width:402,height:874,offsetLeft:0,offsetTop:0,scale:1}
Object.assign(globalThis,{devicePixelRatio:3,window:{visualViewport:vp},
 requestAnimationFrame(fn){assert.equal(callback,undefined);callback=fn;return ++id},
 cancelAnimationFrame(n){assert.equal(n,id);callback=undefined},
 ResizeObserver:class{constructor(fn){measure=fn}observe(){}unobserve(){}}
})
const css={width:402,height:874,left:0,top:0}
const canvas={getBoundingClientRect:()=>css}
const sizes=(o=display.read(canvas))=>[o.width,o.height,o.x,o.y,o.visibleWidth,o.visibleHeight]
const box=(w,h)=>measure([{target:canvas,contentRect:{...css},devicePixelContentBoxSize:[{inlineSize:w,blockSize:h}]}])
function tick(t){const fn=callback;callback=undefined;fn(t)}
let last=0,count=0
function render(t,v){
 assert.equal(v.serial,++count)
 if(last)assert.equal(v.interval,t-last)
 last=t
 assert.deepEqual(sizes(v),[1206,2622,0,0,1206,2622])
 const handle=display.request(canvas,render)
 assert.equal(display.request(canvas,()=>assert.fail('second writer')),handle)
}
display.request(canvas,render)
box(402,874)
let t=1
for(const hz of [60,120,90,144,48]){
 for(let i=0;i<hz;i++){
  t+=1000/hz
  tick(t);tick(t)
 }
}
assert.equal(count,462)
display.cancel(display.request(canvas,render))
assert.equal(callback,undefined)
Object.assign(css,{width:406.18,height:879.18})
Object.assign(vp,{width:327.33,height:761.33,offsetLeft:31.67,offsetTop:39})
box(1218,2637)
assert.deepEqual(sizes(),[1218,2637,95,117,982,2284])
Object.assign(css,{width:430,height:932,top:-58})
Object.assign(vp,{width:430,height:775,offsetLeft:0,offsetTop:0})
glassSurface({contains:c=>c===canvas},58,932)
assert.deepEqual(sizes(),[1290,2796,0,0,1290,2796])
Object.assign(vp,{width:215,height:387.5,scale:2})
assert.deepEqual(sizes(),[2580,5592,0,348,1290,2325])
glassSurface(null,0,0)
const other={getBoundingClientRect:()=>css}
let b
display.request(canvas,()=>display.cancel(b))
b=display.request(other,()=>assert.fail('cancelled while handing off'))
tick(t+100)
assert.equal(callback,undefined)
console.log('462 unique deliveries, duplicate timestamps ignored, cancelled reader stayed quiet, native edges and visible bounds matched')

// Magnification must not allocate the invisible part of the plane.
// Re-reading the resized canvas cannot recursively shrink the camera.
const plane={width:402,height:874,left:0,top:0}
const port={style:{left:'',top:'',width:'',height:''},
 parentElement:{getBoundingClientRect:()=>plane},
 getBoundingClientRect(){return this.style.width?{left:100,top:60,width:134,height:291}:plane}}
for(const scale of [1,1.25,2,3,5,2,1]){
 const left=scale>1?40:0,top=scale>1?22:0
 Object.assign(vp,{width:402/scale,height:874/scale,offsetLeft:left,offsetTop:top,scale})
 const v=display.read(port)
 const area=display.project(port,v)
 assert.deepEqual(area,{x:Math.round(left*3*scale),y:Math.round(top*3*scale),width:1206,height:2622})
 assert.deepEqual(display.rect(port),plane)
 assert.deepEqual(sizes(display.read(port)),[Math.round(1206*scale),Math.round(2622*scale),area.x,area.y,1206,2622])
 assert.equal(display.project(port,v),area)
}
assert.deepEqual(port.style,{left:'',top:'',width:'',height:''})

// Every writer can change its mind. The section must see the final one.
{
 const camera={},seen=[]
 display.observe(camera,()=>assert.fail('stale camera'))
 display.request(canvas,()=>{
    display.observe(camera,()=>seen.push('first'))
    display.observe(camera,()=>seen.push('last'))
 })
 tick(t+=16)
 assert.deepEqual(seen,['last'])
 assert.equal(callback,undefined)
 display.observe(camera,()=>seen.push('turn'))
 tick(t+=16)
 display.observe(camera,()=>seen.push('gone'))
 display.forget(camera)
 assert.equal(callback,undefined)
 assert.deepEqual(seen,['last','turn'])
}

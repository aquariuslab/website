// Count real scheduling and submission decisions independently of GPU speed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const page=readFileSync(new URL('../site/index.html',import.meta.url),'utf8')
assert.ok(page.includes(readFileSync(new URL('../site/apex-optical-hero.mjs',import.meta.url),'utf8')))
const win=new EventTarget(),menu=new EventTarget(),canvas=new EventTarget(),doc=new EventTarget()
let pulseAge, birth, yaw, pitch, flux
const reduced=Object.assign(new EventTarget(),{matches:false})
function live(){
  const start=paint,prev=flux
  for(let i=0;i<10;i++){assert.equal(callbacks.size,1);tick()}
  assert.equal(paint,start+10)
  assert.notDeepEqual(flux,prev)
}

let open=false,clock=100,paint=0,observer,number=0
const callbacks=new Map()
function event(target,type,props={}){target.dispatchEvent(Object.assign(new Event(type),props))}
function tick(ms=17){
  clock+=ms
  for(const [id,fn] of [...callbacks]){callbacks.delete(id);fn(clock)}
}
function quiet(){
  const start=paint
  for(let i=0;i<60;i++)tick()
  assert.equal(paint,start)
  assert.equal(callbacks.size,0)
}
const noop=()=>{}
const gl=new Proxy({
  TRIANGLES:4,
  getUniformLocation(p,n){return n},
  get drawingBufferWidth(){return canvas.width},
  get drawingBufferHeight(){return canvas.height},
  clear(){assert.fail('extra clear')},
  uniform1ui(loc,key){
    if(loc==="mode"){assert.ok(key===2||key===3);return}
    if(loc==="epoch"){assert.equal(key>>>0,key);return}
    assert.equal(key,loc==="stride"?1206:438472293)
  },
  viewport(x,y,w,h){
    assert.ok(x>=0 && x+w<=1206 && y>0 && y+h<2622)
    assert.ok(w*h<1206*2622/2)
  },
  getExtension:()=>null,getProgramParameter:()=>true,isContextLost:()=>false,
  uniform4f(loc,x,y){yaw=x;pitch=y},
  uniform1fv(loc,v){flux=v.slice()},
  uniform3fv(loc,pulse){pulseAge=pulse[2]},
  drawArrays(mode,first,n){
    assert.deepEqual([mode,first,n],[gl.TRIANGLES,0,3])
    assert.deepEqual([canvas.width,canvas.height],[1206,2622])
    paint++
  }
},{get:(o,k)=>o[k]??noop})
Object.assign(canvas,{
  clientWidth:402,clientHeight:874,parentElement:{style:{setProperty:noop},getBoundingClientRect:()=>canvas.getBoundingClientRect()},
  getContext:()=>gl,getBoundingClientRect:()=>({width:402,height:874,top:0,left:0}),
  setPointerCapture:noop,hasPointerCapture:()=>true
})
menu.matches=()=>open
doc.documentElement={clientWidth:402}
doc.getElementById=id=>({'aq-hero-canvas':canvas,'aq-index':menu,'aq-reading':{}}[id])
Object.assign(globalThis,{
  window:win,document:doc,innerHeight:714,screen:{width:402,height:874},devicePixelRatio:3,
  addEventListener:win.addEventListener.bind(win),
  matchMedia:()=>reduced,
  IntersectionObserver:class{constructor(fn){observer=fn}observe(){}},
  ResizeObserver:class{observe(){}},
  requestAnimationFrame(fn){callbacks.set(++number,fn);return number},
  cancelAnimationFrame(id){callbacks.delete(id)}
})
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock}})
await import('../site/apex-optical-hero.mjs')
assert.equal(paint,0);tick();assert.equal(paint,1);live()
const send=(type,x,y)=>event(canvas,'pointer'+type,{pointerType:'touch',pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y})
const initialPitch=pitch
send('down',196,512);tick();assert.equal(paint,12);assert.ok(pulseAge>=0)
send('move',196,486);tick();assert.ok(pitch<initialPitch-.18)
const grip=yaw
send('move',336,486);tick();assert.ok(yaw>grip+1)
send('cancel',336,485);finish()
const afterCancel=yaw
send('move',115,485);live()
assert.ok(Math.abs(yaw-afterCancel)<.01)
send('down',26,360);send('move',375,360);tick();assert.ok(yaw>grip+4)
finish()
send('move',375,360);live()
const prev=paint
send('move',365,360);tick();assert.equal(paint,prev+1);live()
send('up',365,360);tick();live()
const tap=()=>{birth=clock;send('down',308,360);send('up',308,360)}
tap();const n=paint;tick();tick()
assert.equal(paint,n+2)
event(menu,'beforetoggle',{newState:'open'});open=true;event(menu,'toggle');quiet()
function observePulse(){
  const prev=paint
  tick()
  assert.equal(paint,prev+1)
  assert.equal(pulseAge,Math.fround((clock-birth)*.001))
}
function finish(){
  const prev=paint
  tick(3200)
  assert.equal(paint,prev+1)
  assert.equal(pulseAge,-1)
  live()
}
open=false;event(menu,'toggle');observePulse();finish()
tap();tick();observer([{isIntersecting:false,intersectionRatio:0}]);quiet()
observer([{isIntersecting:true,intersectionRatio:1}]);observePulse();finish()
tap();tick();event(win,'pagehide');quiet()
event(win,'pageshow',{persisted:true});observePulse();finish()
tap();tick();event(win,'scroll');observePulse();finish()
tap();tick();event(canvas,'webglcontextlost');quiet()
event(canvas,'webglcontextrestored');observePulse();finish()
tap();tick();doc.hidden=true;event(doc,'visibilitychange');quiet()
tick(3200);quiet();doc.hidden=false;event(doc,'visibilitychange')
const clean=paint;tick();assert.equal(paint,clean+1);assert.equal(pulseAge,-1);live()
tap();tick()
send('down',103,315);send('move',252,316);tick()
const whileHeld=paint
tick();tick();assert.equal(paint,whileHeld+2)
tick(3200);live()
send('move',252,316);live()
send('move',274,316);tick();assert.equal(paint,whileHeld+24)
send('up',274,316);live()
observer([{isIntersecting:false,intersectionRatio:0}]);quiet()
observer([{isIntersecting:true,intersectionRatio:1}]);live()
reduced.matches=true;event(reduced,'change');tick();quiet()
const beforeTap=paint
tap();tick();assert.equal(paint,beforeTap+1);quiet()
reduced.matches=false;event(reduced,'change');live()
console.log('Native draws, cancellation, gestures, index, exposure and return passed')

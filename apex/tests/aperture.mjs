import {RingModesSolver as Reference} from '../site/colony-optical-engine.mjs'
import {RingModesSolver,OpticalVisit,Site,Projection} from '../site/apex-optical-hero.mjs'
import assert from 'node:assert/strict'
const ref=new Reference(),ring=new RingModesSolver(),visit=new OpticalVisit()
const a=new Float32Array(12),b=a.slice(),c=a.slice(),d=a.slice(),initial=visit.words.slice()
for(let t=-8192;t<=8192;t++){
 const ms=t*19.71875
 ring.flux(ms,a,b);ref.flux(ms,c,d)
 assert.deepEqual(a,c);assert.deepEqual(b,d)
 visit.turn(t*.007,Math.sin(t));visit.pulse(t*.005,.15,ms)
}
const checkpoint=visit.words.slice()
visit.observe(1e9,a);visit.observe(-2e6,a);visit.observe(0,a)
assert.deepEqual(visit.words,checkpoint)
while(visit.changes.length)visit.rewind()
assert.deepEqual(visit.words,initial)
console.log('16385 signed times, 393240 matching charge and flux values, exact camera and pulse restoration')

// Exercise the bundled page. Independent reader and optical requests share
// the same arrival, including when a stale link finishes after a newer one.
const site=new Site(), lens=new Projection(site), port=lens.port, origin=structuredClone(site.origin)
const args=[1170,2532,3,true,false]
const sample=t=>{lens.at(t,...args);return port.slice()}
const left=site.navigate(37),right=site.navigate(5)
site.seek(5,213)
assert.ok(!site.owns(left,37)&&site.owns(right,5))
const reader=structuredClone([site.paper,site.cursor,site.navigation])
const start=sample(800)
lens.visit.turn(.125,-.75)
const turn=sample(800)
lens.visit.pulse(.3,.4,520)
const wave=sample(800)
assert.notDeepEqual(start,turn);assert.notDeepEqual(turn,wave)
for(let t=-8192;t<=8192;t++){
  lens.at(t*2.25,...args)
  assert.equal(lens.port,port)
  assert.equal(lens.port.byteLength,132)
}
assert.deepEqual(sample(800),wave)
lens.visit.rewind()
assert.deepEqual(sample(800),turn)
lens.visit.pulse(-.25,.4,520)
const alt=sample(800)
assert.notDeepEqual(alt,wave)
assert.notDeepEqual(alt.slice(9,21),wave.slice(9,21))
assert.notDeepEqual(alt.slice(21),wave.slice(21))
const charge=p=>p.slice(9,21).reduce((a,x)=>a+x,0)
for(const frame of [wave,alt]){
  assert.ok(Math.abs(charge(frame)-charge(turn))<1e-6)
  for(let i=0;i<12;i++)assert.equal(frame[21+i],
    Math.fround(2.488033871712585*(frame[9+i]-frame[9+(i+1)%12])))
}
const earlier=sample(510)
assert.equal(earlier[8],-1)
lens.visit.rewind()
assert.deepEqual(sample(510).slice(9),earlier.slice(9))
lens.visit.pulse(-.25,.4,520)
assert.deepEqual(sample(800),alt)
lens.visit.rewind()
lens.visit.rewind()
assert.deepEqual(sample(800),start)
assert.deepEqual(site.origin,origin)
assert.deepEqual([site.paper,site.cursor,site.navigation],reader)
const word=lens.visit.roots[2].p[0]
word[0]^=1
assert.throws(()=>sample(800),/invalid Softspace/)
word[0]^=1
assert.deepEqual(sample(800),start)
console.log('One 132-byte projection, signed times, independent reader, changed pulse, tamper check and exact inverse')

// The software surface observes the same 33 words, including a pulse.
// Poisoning the previous raster cannot affect replay or a changed camera.
const {radiance}=await import('../radiance.mjs')
const image={width:360,height:480,data:new Uint8ClampedArray(360*480*4)}
const capture=()=>{
  lens.at(800,image.width,image.height,1,true,false)
  radiance(image,lens.port)
  return image.data.slice()
}
const view=capture()
assert.ok(view.some((v,i)=>!(i%4)&&v>100))
lens.visit.pulse(.12,.34,570)
const hit=capture()
assert.notDeepEqual(view,hit)
image.data.fill(255)
assert.deepEqual(capture(),hit)
lens.visit.rewind()
assert.deepEqual(capture(),view)
console.log('Software radiance, changed contact and restored projection passed')

// A document recreated by Forward or Back must reopen the input stream
// at the same coordinate, then invert all the way to its arrival.
{
 const source=new OpticalVisit(),entry=new OpticalVisit()
 source.turn(.12,.065)
 source.pulse(-.082,.19,143.6)
 source.turn(-1.19,.4)
 const words=source.pack()
 assert.ok(entry.reopen(words))
 assert.deepEqual(entry.words,source.words)
 assert.deepEqual(entry.pack(),words)
 assert.ok(!entry.reopen(words))
 while(source.changes.length){
   source.rewind();entry.rewind()
   assert.deepEqual(entry.decode(),source.decode())
 }
 assert.deepEqual(entry.words,initial)
 for(const bad of [null,[],words.slice(0,-1),[1,0,0],[0],[32],[5],[1,0,0x7ff00000],[2,initial[2],initial[3]^0x7ff00000]]){
   assert.ok(!entry.reopen(Array.isArray(bad)?Uint32Array.from(bad.length?bad:[7]):bad))
   assert.equal(entry.changes.length,0)
   assert.deepEqual(entry.decode(),source.decode())
 }
 assert.ok(entry.reopen(new Uint32Array(0)))
 console.log('Reconstructed the optical visit, reversed each change and rejected partial and nonfinite records')
}

// One real shared page, including the two carriers, lens, journal and
// forward/inverse apertures. A sibling may use every byte of the rest.
{
 const memory=new WebAssembly.Memory({initial:2,maximum:4,shared:true})
 const parent=new Site(memory),camera=new Projection(parent),v=camera.visit
 assert.ok(parent.top<65536)
 const a=parent.stage.p[1],b=v.roots[1].p[0]
 for(const p of [a,b,v.next,v.state,v.words,v.journal,camera.port,camera.solver.basis,camera.solver.modes]){
  assert.equal(p.buffer,memory.buffer)
  assert.ok(p.byteOffset+p.byteLength<65536)
 }
 camera.at(800,...args)
 const before=camera.port.slice()
 const n=parent.enterStage(1)
 new Uint8Array(memory.buffer,65536).fill(93)
 v.turn(.25,.5)
 assert.equal(v.changes[0].buffer,memory.buffer)
 v.pulse(.25,.4,520)
 parent.leaveStage()
 assert.equal(parent.resumeStage(1,n),true)
 assert.equal(parent.stage.p[1],a)
 assert.equal(v.roots[1].p[0],b)
 camera.at(800,...args);assert.notDeepEqual(camera.port,before)
 v.rewind();v.rewind()
 camera.at(800,...args);assert.deepEqual(camera.port,before)
 for(let i=0;i<3200;i++)v.pulse(i/100,i*.25,100+i)
 assert.equal(v.changes.length,3200)
 assert.equal(v.extra.length,0)
 assert.ok(v.changes.every(p=>p.buffer===memory.buffer))
 const history=v.pack(),copy=new OpticalVisit()
 assert.equal(copy.reopen(history),true)
 assert.deepEqual(copy.pack(),history)
 assert.deepEqual(copy.words,v.words)
 console.log('3200 pulse inputs in parent',v.used,'bytes, wire',history.byteLength)

 for(let i=0;i<3200;i++)v.rewind()
 camera.at(800,...args);assert.deepEqual(camera.port,before)
 assert.equal(v.used,0)
 assert.ok(new Uint8Array(memory.buffer,65536).every(x=>x===93))
 console.log('First page, stable carriers, 3200 exact gesture inverses and unchanged sibling page',parent.top)
}

// Explicit controls retain all 64 bits. Include finite values with
// sparse and dense fractions, outgrown first-page inputs and a fork.
{
 const site=Site.resident()
 assert.throws(()=>site.memory.grow(1),RangeError)
 const v=new OpticalVisit(site),expected=new OpticalVisit()
 let a=1868353
 const rand=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)
 const apply=(which,...args)=>{v[which](...args);expected[which](...args)}
 for(let i=0;i<5200;i++){
  if(i%3===0)apply('turn',rand()-rand(),rand()*3-1.5)
  else apply('pulse',rand(),-rand(),i+rand())
 }
 assert.ok(v.extra.length>0)
 assert.equal(site.memory.buffer.byteLength,50331648)
 const restored=new OpticalVisit(Site.resident())
 assert.ok(restored.reopen(v.pack()))
 assert.deepEqual(restored.pack(),expected.pack())
 while(v.count){
  v.rewind();expected.rewind();restored.rewind()
  assert.deepEqual(v.words,expected.words)
  assert.deepEqual(v.words,restored.words)
 }
 assert.equal(v.used,0);assert.equal(v.wordCount,0);assert.equal(v.extra.length,0)
 console.log('5200 ordered external inputs through first-page exhaustion, exact return and fixed site memory')
}

// A held camera is a child of the press, with two reversible offsets.
// Neither an extra event nor a later view of the same press is an edit.
{
 const site=Site.resident(),p=new Projection(site),v=p.visit
 const first=site.requestStage(1),next=site.requestStage(2)
 assert.ok(!site.requested(first,1)&&site.requested(next,2))
 const turn=site.enterStage(2),armed=site.stage.p.map(x=>x.slice())
 site.requestStage(0)
 site.leaveStage()
 assert.equal(site.activeStage(),0)
 assert.ok(!site.resumeStage(1,turn))
 assert.ok(site.resumeStage(2,turn))
 assert.deepEqual(site.stage.p,armed)
 site.leaveStage()
 const aperture=()=>[...v.roots.slice(0,2),v.grip,...v.anchor,...v.delta].map(x=>x.p.map(t=>t.slice()))
 const original=aperture(),rect={left:13,top:39,width:393,height:852}
 const view=t=>{p.at(t,...args);return p.port.slice()}
 const initial=view(810)
 assert.ok(v.press(18,87,149,true,rect,500))
 assert.ok(!v.press(19,12,39,false,rect,523))
 assert.ok(!v.move(19,43,71))
 assert.ok(!v.move(18,90,151))
 const pulse=view(810),held=v.used,journal=v.pack()
 const unchanged=v.roots.map(x=>x.p.map(t=>t.slice()))
 for(let i=0;i<32768;i++){
   assert.ok(v.move(18,100+i/64,80+i/128))
   if((i&511)===0)view(820+i)
 }
 assert.ok(!v.release(19))
 assert.equal(v.used,held)
 assert.equal(v.count,1)
 assert.deepEqual(v.pack(),journal)
 assert.deepEqual(v.roots.map(x=>x.p),unchanged)
 assert.ok(v.move(18,137.25,101.5))
 const live=view(810)
 assert.notDeepEqual(live,pulse)
 assert.equal(view(1e12)[8],-1)
 assert.deepEqual(view(810),live)
 assert.ok(v.release(18))
 assert.ok(!v.release(18))
 assert.deepEqual(view(810),live)
 assert.equal(v.count,2)
 const one=new OpticalVisit()
 assert.ok(one.reopen(journal))
 one.turn((137.25-87)*.009,.43+(101.5-149)*.009)
 assert.deepEqual(v.pack(),one.pack())
 v.rewind()
 assert.deepEqual(view(810),pulse)
 assert.deepEqual(aperture(),original)
 v.rewind()
 assert.deepEqual(view(810),initial)
 assert.ok(v.press(-1,87,149,false,rect,500))
 assert.ok(v.move(-1,199,500))
 assert.ok(v.release(-1,false))
 assert.deepEqual(view(810),pulse)
 assert.deepEqual(aperture(),original)
 v.rewind()
 assert.deepEqual(view(810),initial)
 assert.equal(v.used,0)
 assert.equal(site.memory.buffer.byteLength,50331648)
 console.log('32768 samples, original carriers unchanged, one turn on release, exact inverse and cancelled branch')
}

// Pitch and yaw are signed, continuous coordinates. They can both pass
// a pole repeatedly. Only the angle sent to the lens is reduced.
{
 const visit=new OpticalVisit(),entry=new OpticalVisit()
 const first=visit.decode().slice()
 const size={width:402,height:874,left:0,top:0}
 for(let n=0;n<8;n++){
    visit.press(7,16,60,true,size,n*100)
    assert.ok(visit.move(7,388,767))
    visit.release(7)
 }
 const angles=visit.decode().slice()
 assert.ok(angles[0]>4*Math.PI&&angles[1]>12*Math.PI)
 assert.ok(entry.reopen(visit.pack()))
 assert.deepEqual(entry.decode(),angles)
 while(entry.count)entry.rewind()
 assert.deepEqual(entry.decode(),first)
 console.log('eight turns across the poles, exact reentry and inverse')
}

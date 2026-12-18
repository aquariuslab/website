import {RingModesSolver as Reference} from '../site/colony-optical-engine.mjs'
import {RingModesSolver,OpticalVisit} from '../site/apex-optical-hero.mjs'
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

// Read the release's member descriptors. Exercise the same parent and
// linker outside the browser while controlling network completion order.
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Site} from '../site/apex-optical-hero.mjs'
import {arrivals} from '../stage.mjs'
const dir=resolve(process.argv[2])
const html=await readFile(dir+'/index.html','utf8')
const entries=['water','beach','brot']
const sources=await Promise.all(entries.map(async name=>{
 const file=html.match(new RegExp('data-stage="(/'+name+'/assets/stage-[a-f0-9]+.mjs)"'))[1]
 return (await import(pathToFileURL(dir+file).href)).sources
}))
const [water,beach,brot]=sources
const tide=beach.tide
const memory=new WebAssembly.Memory({initial:768,maximum:4096,shared:true})
const site=new Site(memory)
const parent=new Uint8Array(memory.buffer)
parent.fill(0xac,65536)
const get=arrivals(site),calls=[]
const gate=Promise.withResolvers()
let truncated=true
globalThis.fetch=async (url,{integrity})=>{
 calls.push(url)
 if(url===water.machine.url)await gate.promise
 if(url===brot.machine.url)return new Response(null,{status:404})
 const data=await readFile(dir+url)
 assert.equal('sha256-'+createHash('sha256').update(data).digest('base64'),integrity)
 if(url===tide.url && truncated)return new Response(data.subarray(0,data.length-1))
 return new Response(data)
}
const w1=get(1,water.machine),w2=get(1,water.machine)
await assert.rejects(get(2,{...water.machine}),/Overlapping/)
await assert.rejects(get(3,{...brot.machine,bank:0}),/Outside/)
await assert.rejects(get(3,{...brot.machine,bank:28*65536-3}),/Outside/)
await assert.rejects(get(4,{...tide,bank:65537}),/Outside/)
await assert.rejects(get(4,tide),/Incomplete tide/)
assert.throws(()=>site.source(4,tide.bank,tide.size),/Wrong site member/)
truncated=false
const coast=await get(2,beach.machine)
const arrival=await get(4,tide)
const orbit=await get(3,brot.machine)
assert.equal(arrival.bank,65536)
assert.equal(arrival.byteLength,tide.size)
assert.equal(coast.linked,null)
assert.equal(orbit.mod,orbit.linked)
assert.equal(orbit.bytes.lanePages,128)
const lane=new WebAssembly.Memory({initial:orbit.bytes.lanePages,maximum:4096,shared:true})
const renderer=new WebAssembly.Instance(orbit.mod,{env:{memory:lane}})
assert.equal(renderer.exports.memory,lane)
assert.equal(lane.buffer.byteLength,8388608)
const instance=new WebAssembly.Instance(orbit.linked,{env:{memory}})
assert.ok(instance.exports.ss_site_claim(orbit.end))
instance.exports.ss_v12_init()
const active=parent.slice(28*65536)
gate.resolve()
const [a,b]=await Promise.all([w1,w2])
assert.equal(a.linked,b.linked)
assert.equal(a.mod,b.mod)
assert.deepEqual(parent.subarray(28*65536),active)
assert.equal(calls.filter(x=>x===water.machine.url).length,1)
assert.equal(calls.length,6)
await assert.rejects(get(1,{...water.machine}),/different edition/)
for(const [i,s] of [water.machine,beach.machine,brot.machine,tide].entries()){
 const original=await readFile(dir+s.url)
 const bytes=site.source(i+1,s.bank,s.size)
 assert.equal(Buffer.compare(bytes,original),0)
 if(i<3){
   const {bytes:src}=await get(i+1,s)
   const worker=src.slice(0)
   assert.equal(Buffer.compare(new Uint8Array(worker),original),0)
   new Uint8Array(worker).fill(0)
   assert.equal(Buffer.compare(bytes,original),0)
 }
}
assert.equal(calls.length,6)
console.log('Verified independent output while Water arrived late, one source per admission, retry after truncation, matching fallback, address guards and all worker copies')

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
const members=resolve(dir,'..')
const html=await readFile(dir+'/index.html','utf8')
const entries=['water','beach','brot']
const sources=await Promise.all(entries.map(async name=>{
 const file=html.match(new RegExp('data-stage="(/'+name+'/assets/stage-[a-f0-9]+.mjs)"'))[1]
 return (await import(pathToFileURL(members+file).href)).sources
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
 const data=await readFile(members+url)
 assert.equal('sha256-'+createHash('sha256').update(data).digest('base64'),integrity)
 if(url===tide.url && truncated)return new Response(data.subarray(0,data.length-1))
 return new Response(data)
}
const w1=get(1,water.machine),w2=get(1,water.machine)
await assert.rejects(get(2,{...water.machine}),/Outside/)
await assert.rejects(get(2,{...beach.machine,bank:17*65536}),/Outside/)
await assert.rejects(get(3,{...brot.machine,bank:0}),/Outside/)
await assert.rejects(get(3,{...brot.machine,bank:28*65536-3}),/Outside/)
await assert.rejects(get(4,{...tide,bank:65537}),/Outside/)
await assert.rejects(get(4,tide),/Incomplete tide/)
assert.throws(()=>site.source(4,tide.bank,tide.size),/Wrong site member/)
truncated=false
const coast=await get(2,beach.machine)
await assert.rejects(get(3,{...brot.machine,bank:beach.machine.bank}),/Overlapping/)
const arrival=await get(4,tide)
const orbit=await get(3,brot.machine)
assert.equal(arrival.bank,65536)
assert.equal(arrival.byteLength,tide.size)
assert.equal(coast.linked,null)
assert.equal(orbit.mod,orbit.linked)
const instance=new WebAssembly.Instance(orbit.linked,{env:{memory}})
assert.equal(orbit.bytes.attached,true)
orbit.initialize()
assert.ok(instance.exports.ss_site_claim(orbit.end))
const sort=instance.exports.br_site_open()
assert.ok(sort && sort+280000*4+288*4 <= 124*65536)
instance.exports.ss_v12_init()
const bank=instance.exports.ss_v12_rgba_ptr()
const locations=new Set([instance.exports.ss_brot_uniforms_ptr()])
for(let i=0;i<6;i++){
 const renderer=new WebAssembly.Instance(orbit.linked,{env:{memory}}).exports
 assert.equal(renderer.memory,memory)
 renderer.__stack_pointer.value=bank+(10*i+1)*65536
 const size=renderer.br_lane_bind(i),at=renderer.ss_brot_uniforms_ptr()
 assert.ok(size && size<=9*65536-66560)
 assert.ok(at>=renderer.__stack_pointer.value && at<bank+(10*i+10)*65536)
 assert.ok(!locations.has(at))
 locations.add(at)
 new Float64Array(memory.buffer,at,64)[0]=i+.5
}
assert.equal(locations.size,7)
assert.equal(memory.buffer.byteLength,50331648)
const active=parent.slice(28*65536)
// A late attached instance must be incapable of replaying initializers.
for(const {start} of orbit.data)parent[start]^=0x55
const modified=parent.slice(28*65536)
new WebAssembly.Instance(orbit.linked,{env:{memory}})
assert.deepEqual(parent.subarray(28*65536),modified)
for(const {start} of orbit.data)parent[start]^=0x55
gate.resolve()
const [a,b]=await Promise.all([w1,w2])
assert.equal(a.linked,b.linked)
assert.equal(a.mod,b.mod)
assert.deepEqual(parent.subarray(28*65536),active)
assert.equal(calls.filter(x=>x===water.machine.url).length,1)
assert.equal(calls.length,6)
await assert.rejects(get(1,{...water.machine}),/different edition/)
for(const [i,s] of [water.machine,beach.machine,brot.machine,tide].entries()){
 const original=await readFile(members+s.url)
 if(i===0){
   assert.equal(s.bank,undefined)
   assert.equal(a.bytes.slice,undefined)
   assert.equal(s.word,createHash('sha256').update(original).digest().readUInt32LE())
   assert.throws(()=>site.checkImage(1,(s.word+1)>>>0,s.size),/Wrong compiled/)
   assert.equal((await get(1,s)).linked,a.linked)
   assert.throws(()=>site.source(1,s.word,s.size),/Wrong site member/)
   continue
 }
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

// Admission must deliver the exact authored bytes even when the paper
// shares its opening and the tide arrives in its own native envelope.
const {gunzipSync}=await import('node:zlib')
const file=html.match(/<meta name="aq-edition" content="\/([^"]+)"/)[1]
const program=await readFile(resolve(dir,file))
assert.equal(file,'aquarius-'+createHash('sha256').update(program).digest('hex').slice(0,20)+'.aq')
const offset=4+program.readUInt32LE()
const {segments}=JSON.parse(program.subarray(4,offset))
function member(key){
 const [start,length,raw]=segments[key]
 const payload=program.subarray(offset+start,offset+start+length)
 const bytes=key===tide.url ? payload : gunzipSync(payload)
 assert.equal(bytes.length,raw)
 return bytes
}
assert.deepEqual(member(tide.url),await readFile(members+tide.url))
const body=await readFile(resolve(dir,'paper-body.html'))
const front=await readFile(resolve(dir,'paper-start.html'))
const original=JSON.parse(await readFile(resolve(dir,'paper-parts.json')))
const plan=JSON.parse(member('/paper-parts.json'))
const span=member('/paper-body.html')
const first=original.parts[0][1]
assert.deepEqual(member('/paper-start.html'),front)
assert.equal(plan.bytes,span.length)
assert.equal(plan.parts.length,original.parts.length)
assert.deepEqual(Buffer.concat([front.subarray(0,first),span,front.subarray(first)]),body)
for(const [i,[depth,start,end]] of plan.parts.entries()){
 const [level,left,right]=original.parts[i]
 assert.deepEqual([depth,start+first,end+first],[level,left,right])
 assert.deepEqual(span.subarray(start,end),body.subarray(left,right))
}
console.log('verified tide and all',plan.parts.length,'paper sections')

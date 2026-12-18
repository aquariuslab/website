// Run the shipping worker against dirty memory, with odd, partial and
// native-height bands. A stale command must leave even the output intact.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import A from 'node:assert/strict'
import {createHash} from 'node:crypto'
const hash=x=>createHash('sha256').update(x).digest('hex')
const program=file=>new WebAssembly.Module(readFileSync(new URL(file,import.meta.url)))
const mod=program('../../../aquarius-water/public/space/observer.wasm')
const ref=new WebAssembly.Instance(program('../../../aquarius-water/public/space/softspace_vessel12.wasm')).exports
const worker=readFileSync(new URL('../observer.js',import.meta.url),'utf8')
A.deepEqual(WebAssembly.Module.imports(mod).map(p=>p.name).sort(),
 ['__memory_base','__stack_pointer','__table_base','memory','ss_output'])
A.deepEqual(WebAssembly.Module.exports(mod).map(p=>p.name).sort(),
 ['ss_v12_init','ss_v12_lens_ptr','ss_v12_observe','ss_v12_render_band'])
const memory=new WebAssembly.Memory({initial:768,maximum:4096,shared:true})
const bytes=new Uint8Array(memory.buffer)
const at=63120,serial=at+47*8
const command=new Float64Array(memory.buffer,at,47),issue=new Int32Array(memory.buffer,serial,1)
const end=17*65536,span=9216
const dirty=0xbd
bytes.fill(dirty)
function outside(lane){
 const lo=end-(3-lane)*span
 return [hash(bytes.subarray(0,lo)),hash(bytes.subarray(lo+span))]
}
let guards=0
function lane(i){
 let packet
 const self={postMessage(data){packet=data}}
 runInNewContext(worker,{self,WebAssembly,Int32Array,Uint8Array,Float64Array,Atomics})
 const send=data=>{
   const pre=outside(i)
   packet=null
   self.onmessage({data})
   A.deepEqual(outside(i),pre)
   guards++
   return packet
 }
 A.equal(send({init:true,at,serial,memory,mod,lane:i}).type,'ready')
 return send
}
const lanes=[0,1,2].map(lane)
ref.ss_v12_init()
let k=0,total=0
for(const [w,h] of [[1,1],[1023,3],[1024,3],[1025,4],[1206,2622],[2611,71],[20000,13]]){
 k++
 ref.ss_v12_set_sim_units(k*17631.25,k/3)
 ref.ss_v12_pulse(31*k,.61)
 const angles=[.1*k,.72,25,k%2]
 command.set(new Float64Array(ref.memory.buffer,ref.ss_v12_read(),41))
 command.set([w,h,...angles],41)
 Atomics.store(issue,0,k)
 const output=new SharedArrayBuffer(4*w*h)
 const image=new Uint8Array(output)
 image.fill(dirty)
 const msg={serial:k-1,output,frameId:k,y0:0,y1:h}
 A.equal(lanes[0](msg),null)
 A.ok(image.every(x=>x===dirty))
 const cuts=[0,Math.floor(h/3),Math.floor(2*h/3),h]
 for(const i of [1,2,0]){
   const result=lanes[i]({...msg,serial:k,y0:cuts[i],y1:cuts[i+1]})
   A.equal(result.serial,k)
   A.equal(result.workerId,i)
 }
 const stride=Math.floor(1048576/w)
 for(let y=0;y<h;y+=stride){
   const last=Math.min(h,y+stride)
   ref.ss_v12_render_band(w,h,y,last,...angles)
   const a=image.subarray(4*w*y,4*w*last)
   const b=new Uint8Array(ref.memory.buffer,ref.ss_v12_rgba_ptr(),a.length)
   A.equal(Buffer.compare(a,b),0)
 }
 total+=w*h
 console.log(JSON.stringify({w,h,digest:hash(image)}))
}
const old={}
for(const [world,filename] of [['water','vessel12'],['beach','beach_shared'],['brot','brot']]){
 const file=program('../../../aquarius-'+world+'/public/space/softspace_'+filename+'.wasm')
 const instance=world==='beach'?await (await import('../../../aquarius-beach/src/engine/shoreLink.js')).openCoast(file):new WebAssembly.Instance(file)
 instance.exports.ss_v12_init()
 old[world]=instance.exports.memory.buffer.byteLength
}
console.log(JSON.stringify({total,guards,old,span,lanes:lanes.length,bytes:memory.buffer.byteLength}))

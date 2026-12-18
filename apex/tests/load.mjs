import assert from 'node:assert/strict'
import {loadReading} from '../load.mjs'
const owner={take:(Type,n)=>{assert.equal(Type.BYTES_PER_ELEMENT*n,80);return new Type(n)}}
let open=false,ready=false,bad=false,begins=0,ends=0,reads=0;
const api={getExtension:()=>({TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}),
 createQuery:()=>({}),QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,
 beginQuery(){assert.ok(!open);open=true;begins++},
 endQuery(){assert.ok(open);open=false;ends++},
 getQueryParameter(q,k){
   if(k===3)return ready;
   assert.ok(ready&&!bad);reads++;return 2500000;
 },
 getParameter(k){assert.equal(k,2);return bad}}
for(const gl of [null,{getExtension:()=>null},api]){
 const label={};const r=loadReading(owner,label,gl)
 r.context()
 function run(at,fps,w,h,duration=1.25){
   for(let i=0;i<=fps/2;i++){
     const t=at+i*1000/fps
     r.before(t,w,h,false);r.after(t,duration,false)
   }
   console.log(label.textContent)
   return label.textContent
 }
 const frame=run(0,120,1290,2796)
 assert.equal(frame,'120 fps  ·  1290 × 2796\n'+(gl?'3,606,840 contacts  ·  1.3 ms submit':'786,432 samples  ·  1.3 ms draw'))
 r.reset()
 assert.match(run(30000,60,1206,2622),/^60 fps/)
 if(gl===api){
   assert.equal(reads,0);assert.equal(begins,1)
   ready=true
   assert.match(run(30510,100,1206,2622),/2.5 ms gpu/)
   bad=true
   assert.match(run(31020,60,430,932),/1.3 ms submit/)
   assert.equal(begins,ends)
 }
 r.before(40000,390,844,true);r.after(40000,0,true)
 assert.ok(label.textContent.startsWith('still  ·  390 × 844'))
 assert.doesNotMatch(label.textContent,/fps| ms /)
}

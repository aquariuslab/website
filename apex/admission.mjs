// A single sealed input owns every launch, observer, worker and reader.
// The transient source views die after compilation. The cover can paint
// while the browser authenticates the edition. It cannot lend a world yet.
export function admit(site,arrivals){
 const tag=document.querySelector('meta[name=aq-edition]')
 if(!tag)return
 const ready=unpack(site,tag,arrivals)
 site.ready=ready
 // Expose completion and the size alone, never the writer or the root.
 globalThis.__aquariusAdmission=ready.then(()=>Number(tag.dataset.bytes))
 globalThis.__aquariusAdmission.catch(error=>console.error('Edition admission failed',error))
 return ready
}
async function unpack(site,tag,arrivals){
 const url=tag.content,integrity=tag.dataset.integrity,size=Number(tag.dataset.bytes)
 if(!/^sha256-[a-zA-Z0-9+/]{43}=$/.test(integrity)||!/^\/aquarius-[a-f0-9]{20}\.aq$/.test(url))
   throw Error('Invalid edition descriptor')
 const begin=performance.now()
 // All first-party pages ask for exactly the same content-addressed
 // program. Use anonymous requests on the cover too, so its cache entry
 // can satisfy a subsequent top-level visit to any of the four hosts.
 const direct=location.hostname.endsWith('.aquariuslab.org')
 const source=direct?'https://aquariuslab.org'+url:url
 const options={integrity,priority:'high',credentials:'omit',mode:'cors'}
 let response
 try{
   response=await fetch(source,options)
   if(!response.ok)throw Error('Unavailable edition')
 }catch(error){
   // A new digest may be between worker versions during publication.
   // Only accept the same sealed bytes from the visitor's direct host.
   if(!direct)throw error
   response=await fetch(url,options)
 }
 if(!response.ok)throw Error('Unavailable edition')
 const data=await response.blob()
 const received=performance.now()
 // Private Mac diagnostics can supply the class from ProcessInfo in
 // the same response. Mobile Safari has no attached sensor here.
 const local=location.hostname==='127.0.0.1'||location.hostname==='localhost'
 const thermal=local?response.headers.get('AQ-Local-Thermal'):null
 const heat=thermal!=null&&/^[0-3]$/.test(thermal)?Number(thermal)+1:0
 if(data.size!==size||size<4)throw Error('Truncated edition')
 const start=new DataView(await data.slice(0,4).arrayBuffer()).getUint32(0,true)+4
 if(start>size)throw Error('Truncated source directory')
 const {segments,modules}=JSON.parse(await data.slice(4,start).text())
 const parts=new Map(),workers=new Map(),programs=new Map(),sources=new Map()
 let at=start
 for(const [path,[off,n,len]] of Object.entries(segments)){
   if(start+off!==at||n<=0||len<=0||at+n>size)throw Error('Bad source extent')
   // The browser can lend the same immutable backing to workers,
   // article fonts and code. Only a member being read is expanded.
   const block=data.slice(at,at+n)
   // The tide already carries its native gzip envelope. Keep handing
   // older, double-packed editions through the original reader below.
   if(path.endsWith('.tide') && n===len){
     parts.set(path,()=>block.arrayBuffer())
     at+=n
     continue
   }
   if(path.endsWith('.woff2') && n===len){
     parts.set(path,()=>block.slice(0,n,'font/woff2'))
     at+=n
     continue
   }
   parts.set(path,async()=>{
     const raw=await new Response(block.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
     if(raw.byteLength!==len)throw Error('Incomplete source '+path)
     return raw
   })
   at+=n
 }
 if(at!==size)throw Error('Trailing data')
 const script=bytes=>URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
 // Each worker is issued the same immutable script. A reopen or another
 // lane may use the URL without a new read from the server.
 let type
 await Promise.all([...parts].map(async([path,inflate])=>{
   if(!/\.(m?js|wasm|tide)$/.test(path))return
   const src=await inflate()
   parts.delete(path)
   if(path.endsWith('.js'))workers.set(path,script(src))
   else if(path.endsWith('.mjs')){
     const blob=script(src)
     try{
       const member=await import(blob)
       if(path.startsWith('/type-'))type=path
       else programs.set(path,member)
     }finally{URL.revokeObjectURL(blob)}
   }else sources.set(path,src)
 }))
 const unpacked=performance.now()
 const worker=(uri,owner)=>{
   let path=new URL(uri,document.baseURI).pathname
   // A direct subdomain starts at / while the sealed worker names
   // remain under their canonical world directory.
   const root=owner||document.querySelector('meta[name=aq-entry]')?.content
   if(root&&!workers.has(path))path='/'+root+path
   if(!workers.has(path))throw Error('Unadmitted worker '+path)
   return workers.get(path)
 }
 const obtain=arrivals(site,sources),pending=[]
 const numbers={water:1,beach:2,brot:3,fluid:6}
 let observer,water
 for(const [name,path] of Object.entries(modules)){
   const p=programs.get(path)
   if(!p||!numbers[name])throw Error('Missing program '+name)
   if(!observer)observer=p.observer
   else if(JSON.stringify(observer)!==JSON.stringify(p.observer))throw Error('Mismatched lens')
   const member=obtain(numbers[name],p.sources.machine)
   if(name==='water')water=member
   pending.push(member)
   if(p.sources.tide)pending.push(obtain(4,p.sources.tide))
 }
 if(programs.size!==4||!type||type!==observer?.type)throw Error('Missing site member')
 await Promise.all(pending)
 const llRaw=sources.get('/liquidlight_core.wasm'),ssRaw=sources.get('/softshell.wasm')
 sources.delete('/liquidlight_core.wasm');sources.delete('/softshell.wasm')
 const runtime=llRaw&&ssRaw?{liquidlight:new Uint8Array(llRaw),softshell:new Uint8Array(ssRaw)}:null
 if(sources.size)throw Error('Unclaimed source')
 // First and only draw per document. This is before ownership. The
 // same native Pass-H code as standalone checks 4096 addressed payloads,
 // proves the inverse to the empty vault and exposes the decoded words.
 // Only that immutable field survives the first writer's admission.
 const {linked}=await water
 const {exports:m}=new WebAssembly.Instance(linked,{env:{memory:site.memory}})
 const material=new Uint32Array(site.memory.buffer,17*65536,8192)
 new Uint32Array(site.memory.buffer,m.ss_material_inlet(),material.length)
   .set(crypto.getRandomValues(new Uint32Array(material.length)))
 const sample=new Uint32Array(site.memory.buffer,material.byteOffset+material.byteLength,4)
 // Intervals of existing work only. Never spin the CPU for noise.
 sample.set([Math.round(1e6*(received-begin)),Math.round(1e6*(unpacked-received)),
   Math.round(1e6*(performance.now()-unpacked)),heat])
 if(m.ss_material_fold(...sample)!==material.length)throw Error('Invalid heat sample')
 if(m.ss_material_install()!==material.length)throw Error('Material admission failed')
 material.set(new Uint32Array(site.memory.buffer,m.ss_material_words(),material.length))
 const seal=Number.parseInt(url.slice(10,18),16)
 site.sealEdition(seal,size)
 return {obtain,programs,modules,observer,worker,parts,material,runtime}
}

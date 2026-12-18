import {observers} from './observer.mjs';
// The two standalone programs import the site memory when mounted.
// The parent also installs Brot's active data once, so opening a lane
// cannot overwrite the active visit. Beach already imports its memory.
export function linkStage(buffer,layout={}) {
 const pending=layout.attach?[]:null;
 let omit=0,after=0;
 const bytes=new Uint8Array(buffer);
 let i=8,insert=0,from=0,end=0;
 function u32(){
   let value=0;
   for(let j=0;j<=28 && i<bytes.length;j+=7){
     const n=bytes[i++];
     value+=(n&127)*2**j;
     if(!(n&128))return value;
   }
   throw Error('Invalid vessel section');
 }
 while(i<bytes.length){
   const at=i,kind=bytes[i++],length=u32(),next=i+length;
   if(next>bytes.length||kind===2)throw Error('Unexpected program imports');
   if(kind===1)insert=next;
   if(pending&&(kind===8||kind===12))throw Error('Active lane initialization');
   if(kind===11){
     if(omit)throw Error('Duplicate data');
     if(pending){omit=at;after=next;}
     // LLVM places all active initializers before the zero-initialized
     // region. The linker moved both stack and data above the parent.
     let last=28*65536;
     for(let n=u32();n>0;n--){
       if(u32()!==0||bytes[i++]!==65)throw Error('Expected active data');
       const start=u32();
       if(start<last||bytes[i++]!==11)throw Error('Unexpected data address');
       const size=u32();
       if(i+size>next || start+size>65536*layout.pages)throw Error('Data outside machine');
       pending?.push({start,from:i,size});
       i+=size;
       last=start+size;
     }
     if(i!==next)throw Error('Truncated image');
     layout.end=last;
   }
   if(kind===5){
     if(from||u32()!==1||u32()>1||(layout.pages=u32())>768)throw Error('Incompatible memory');
     from=at;end=next;
   }
   i=next;
 }
 if(!insert||!end||from<insert||!layout.end)throw Error('Missing stage');
 // A lane can use the same linked program as the visit. Retain its
 // declared minimum, so creating a lane never replicates the whole site.
 if(layout.pages<128)throw Error('Unexpected lane minimum');
 const section=Uint8Array.of(2,18,1,3,101,110,118,6,109,101,109,111,114,121,2,3,128|(layout.pages&127),layout.pages>>>7,128,32);
 // A second active initialization can reset the first writer. Keep
 // the original data ranges in the signed site bank. Only the admitting
 // parent installs them. Every attached instance starts without stores.
 const out=new Uint8Array(bytes.length-end+from+section.length-(after-omit));
 out.set(bytes.subarray(0,insert));out.set(section,insert);
 out.set(bytes.subarray(insert,from),insert+section.length);
 if(pending){
   if(omit<=end)throw Error('Missing lane initializers');
   layout.data=pending;
   out.set(bytes.subarray(end,omit),from+section.length);
   out.set(bytes.subarray(after),from+section.length+omit-end);
 }else out.set(bytes.subarray(end),from+section.length);
 return out;
}

// Only immutable images are shared across serials. Pending compilation
// cannot write to the active world. It may publish its own source interval
// even if Back has detached the stage that first requested it.
export function arrivals(site){
 const members=new Map();
 async function read(spec){
   for(const [delay,url] of [[0,spec.url],[0,spec.fallback],[250,spec.url],[1000,spec.url],[3000,spec.url]]){
     if(delay)await new Promise(done=>setTimeout(done,delay));
     try{
       const res=await fetch(url,{priority:'high',integrity:spec.integrity});
       if(res.ok)return res;
     }catch{}
   }
   throw Error('Could not open this edition of '+spec.url);
 }
 async function load(id,spec){
   const {bank,size}=spec;
   const response=await read(spec);
   const dst=new Uint8Array(site.memory.buffer,bank,size);
   let mod,linked,end,data;
   if(id===4){
     // Pass the encoded tide to the producer by address. No independent
     // heap copy survives the network read.
     const reader=response.body.getReader();
     let n=0;
     try{
       for(;;){
         const {done,value}=await reader.read();
         if(done)break;
         dst.set(value,n);n+=value.byteLength;
       }
     }finally{reader.releaseLock()}
     if(n!==size)throw Error('Incomplete tide');
   }else{
     const bytes=await response.arrayBuffer();
     if(bytes.byteLength!==size)throw Error('Wrong program length');
     const layout={attach:id===3};
     const init=id===2||id===5?null:WebAssembly.compile(linkStage(bytes,layout));
     linked=await init;
     mod=linked??await WebAssembly.compile(bytes);
     end=layout.end;data=layout.data;
     dst.set(new Uint8Array(bytes));
   }
   site.publishSource(id,bank,size);
   return {mod,linked,end,data};
 }
 return async function acquire(id,spec){
   let member=members.get(id);
   if(!member){
     const {bank,size}=spec, stop=bank+size;
     if(!Number.isInteger(id) || id<1 || id>5 ||
        !Number.isSafeInteger(bank) || !Number.isSafeInteger(size) || size<=0 ||
        (id===4 ? bank!==65536 || stop>17*65536-3*9216 : bank<17*65536 || stop>28*65536))
       throw Error('Outside site member range');
     // Include in-flight reads. A late response may belong to a stage
     // already released while another stage is still admitting its data.
     for(const {spec:x} of members.values()){
       if(bank<x.bank+x.size && x.bank<stop)throw Error('Overlapping site members');
     }
     Object.freeze(spec);
     member={spec,promise:load(id,spec)};
     members.set(id,member);
     member.promise.catch(()=>members.delete(id));
   }
   if(member.spec!==spec)throw Error('A different edition is already open');
   const program=await member.promise;
   const bytes=site.source(id,spec.bank,spec.size);
   if(id===4)return {bank:bytes.byteOffset,byteLength:bytes.length};
   // Some browsers require a byte string instead of a module when
   // starting the cutaway worker. Copy only on that path.
   const source={attached:!!program.data,byteLength:bytes.byteLength,slice:(a,b)=>bytes.slice(a,b).buffer};
   const initialize=()=>{
     for(const {start,from,size} of program.data??[])
       new Uint8Array(site.memory.buffer,start,size).set(bytes.subarray(from,from+size));
   };
   return {...program,bytes:source,initialize};
 };
}

const names=['','water','beach','brot'];
// Only the two immutable source ranges can arrive before ownership.
// Casting the first live view, initializing its memory and opening a
// writer must all wait for the previous owner's last acknowledgement.
export function reserve(name,sources,obtain){
 const id=names.indexOf(name);
 if(id<1)throw Error('Unknown world');
 const machine=obtain(id,sources.machine);
 const tide=id===2?obtain(4,sources.tide):null;
 machine.catch(()=>{});tide?.catch(()=>{});
 return {id,machine,tide};
}
export function stagePort(memory,{machine,tide},observer,observe,owns,register){
 let admitted=false;
 return {
   memory,register,
   tide(){return tide;},
   async acquire(){
     const {mod,linked,end,bytes,initialize}=await machine;
     if(!owns() || admitted)throw Error('Stage released or already admitted');
     admitted=true;
     bytes.observe=(i,receive)=>observe(observer,i,receive);
     if(!linked)return {mod,bytes};
     const instance=new WebAssembly.Instance(linked,{env:{memory}});
     initialize();
     if(!instance.exports.ss_site_claim(end))throw Error('Unknown program layout');
     return {mod,bytes,instance};
   }
 };
}
export function enterSite(site,cover) {
 const memory=site.memory;
 if(!memory)return;
 const links=[...document.querySelectorAll('.aq-launch a[data-stage]')];
 if(!links.length)return;
 const parent={head:document.head,body:document.body};
 const type=parent.head.querySelector('#aq-shared-type');
 const programs=new Map(),addresses=new Map();
 const obtain=arrivals(site);
 const observe=observers(site,obtain);
 let child,retiring,incoming,sequence=0,backY=0;
 function show(doc){
   document.documentElement.replaceChildren(doc.head,doc.body);
 }
 function launch(name,program,pending){
   const shell={head:document.createElement('head'),body:document.createElement('body')};
   shell.head.innerHTML=program.head;
   if(type)shell.head.prepend(type.cloneNode(true));
   shell.body.innerHTML=program.body;
   show(shell);
   const slot={...shell,name,port:null,app:null};
   child=slot;
   const port=slot.port=stagePort(memory,pending,program.observer,observe,()=>slot===child,(key,boot)=>{
     if(key!==name || programs.has(key))throw Error('Wrong stage');
     programs.set(key,boot);
   });
   window.__aquariusStage=port;
   program.prepare();
   if(!programs.has(name))program.install();
   slot.app=programs.get(name)();
 }
 function suspend(){
   if(child?.body.isConnected){
     child.app.hold(true);
     delete window.__aquariusStage;
     show(parent);
   }else if(incoming?.active){
     incoming.active=false;
     parent.body.inert=false;
   }else return;
   site.leaveStage();
   scrollTo(0,backY);
   cover(false);
 }
 async function release(){
   if(retiring)return retiring;
   if(!child)return;
   const slot=child;
   child=undefined;
   // Keep a rejected retirement latched. No later opening can lend
   // these pages while an unacknowledged writer might still reach them.
   retiring=(async()=>{
     await slot.app.close();
     // A new owner initializes its own live fields. Dormant samples,
     // output slabs and unallocated pages have no value to clear.
   })();
   await retiring;
   retiring=undefined;
 }
 // The new history entry owns the program while the previous workers
 // acknowledge release. Back can park that entry and Forward can mount it.
 async function present(next,turn){
   next.active=true;
   parent.body.inert=true;
   cover(true);
   try{
     await next.ready;
     if(turn!==sequence || incoming!==next || !next.active)return;
     incoming=undefined;
     parent.body.inert=false;
     launch(next.name,next.program,next.pending);
     scrollTo(0,0);
   }catch(error){
     if(turn!==sequence || !next.active)return;
     console.error('Stage could not start',error);
     location.replace(next.path);
   }
 }
 async function open(link){
   const path=link.getAttribute('href'),name=path.split('/')[1],id=names.indexOf(name);
   if(incoming?.active || id<1 || path!=='/'+name+'/' || !parent.body.isConnected)return;
   const turn=++sequence;
   try{
     // Until admission, Forward still belongs to the previous visit.
     // The user's selection identifies the whole immutable child before
     // the browser has decoded any of its JS. Start both reads together.
     let sources=addresses.get(name);
     if(!sources){
       sources=JSON.parse(link.dataset.sources);
       addresses.set(name,sources);
     }
     const loading=import(link.dataset.stage),pending=reserve(name,sources,obtain);
     const program=await loading;
     if(JSON.stringify(program.sources)!==JSON.stringify(sources))throw Error('Different site edition');
     if(turn!==sequence||!parent.body.isConnected)return;
     backY=scrollY;
     const serial=site.enterStage(id);
     history.pushState({aqStage:[id,serial]},'',path);
     incoming={name,program,pending,serial,path,ready:release(),active:false};
     await present(incoming,turn);
   }catch(error){
     if(turn!==sequence)return;
     console.error('Stage could not start',error);
     if(location.pathname===path)location.replace(path);
     else location.assign(path);
   }
 }
 for(const link of links)link.addEventListener('click',e=>{
   if(e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download'))return;
   e.preventDefault();
   open(link);
 });
 addEventListener('popstate',e=>{
   sequence++;
   const [id,serial]=e.state?.aqStage||[];
   if(!id){suspend();return;}
   if(incoming && incoming.serial===serial && incoming.name===names[id] && site.resumeStage(id,serial)){
     void present(incoming,sequence);
     return;
   }
   if(!child || child.name!==names[id] || !site.resumeStage(id,serial)){
     location.reload();return;
   }
   cover(true);
   window.__aquariusStage=child.port;
   show(child);
   child.app.hold(false);
 });
}

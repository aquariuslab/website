import {display} from './display.mjs';
import {admit} from './admission.mjs';
import {observers} from './observer.mjs';
import {ensureSiteRuntime,bindCoverChrome} from './shell-host.mjs';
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
export function arrivals(site,source){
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
   const src=source?.get(spec.url);
   if(source&&(!src||src.byteLength!==size))throw Error('Missing admitted source '+spec.url);
   source?.delete(spec.url);
   const response=src?null:await read(spec);
   if(id===1||id===6){
     // Fetch has verified the entire SHA-256 digest. Bind this compiled
     // image to the parent and discard the transient network bytes.
     const encoded=src??await response.arrayBuffer();
     if(encoded.byteLength!==size)throw Error('Wrong program length');
     const layout={};
     const mod=await WebAssembly.compile(id===1?linkStage(encoded,layout):encoded);
     const deps=WebAssembly.Module.imports(mod);
     if(deps.length!==1 || deps[0].module!=='env' || deps[0].name!=='memory' || deps[0].kind!=='memory')
       throw Error('Compiled member must import only site memory');
     site.admitImage(id,spec.word,size);
     return id===1?{mod,linked:mod,end:layout.end,initialize(){}}:{mod};
   }
   const dst=new Uint8Array(site.memory.buffer,bank,size);
   let mod,linked,end,data;
   if(id===4 && src){dst.set(new Uint8Array(src));}
   else if(id===4){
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
     const bytes=src??await response.arrayBuffer();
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
     if(id===1||id===6){
       if(bank!==undefined || !(size>0) || (size>>>0)!==size || (spec.word>>>0)!==spec.word ||
          !/^sha256-[a-zA-Z0-9+/]{43}=$/.test(spec.integrity))throw Error('Invalid image seal');
     }else if(!Number.isInteger(id) || id<1 || id>5 ||
        !Number.isSafeInteger(bank) || !Number.isSafeInteger(size) || size<=0 ||
        (id===4 ? bank!==65536 || stop>17*65536-3*9216 : bank<17*65536+8192*4+16 || stop>28*65536))
       throw Error('Outside site member range');
     // Include in-flight reads. A late response may belong to a stage
     // already released while another stage is still admitting its data.
     if(id!==1&&id!==6)for(const {spec:x} of members.values()){
       if(x.bank===undefined)continue;
       if(bank<x.bank+x.size && x.bank<stop)throw Error('Overlapping site members');
     }
     Object.freeze(spec);
     member={spec,promise:load(id,spec)};
     members.set(id,member);
     member.promise.catch(()=>members.delete(id));
   }
   if(member.spec!==spec)throw Error('A different edition is already open');
   const program=await member.promise;
   if(id===1||id===6){
     const contacts=site.checkImage(id,spec.word,spec.size);
     const bytes={byteLength:spec.size};
     if(id===6)Object.assign(bytes,{contacts,section:site.section});
     return {...program,bytes};
   }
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

const names=['','water','beach','brot','fluid'];
// Only the two immutable source ranges can arrive before ownership.
// Casting the first live view, initializing its memory and opening a
// writer must all wait for the previous owner's last acknowledgement.
export function reserve(name,sources,obtain){
 const id=names.indexOf(name);
 if(id<1)throw Error('Unknown world');
 const machine=obtain(id===4?6:id,sources.machine);
 const tide=id===2?obtain(4,sources.tide):null;
 machine.catch(()=>{});tide?.catch(()=>{});
 return {id,machine,tide};
}
export function stagePort(memory,{id,machine,tide},observer,observe,owns,register,getRuntime=null){
 let admitted=false;
 return {
   memory,register,display,material:observe.material,
   get liquidlight(){return getRuntime?.()?.liquidlight;},
   get shell(){return getRuntime?.()?.shell;},
   worker(uri){return observe.worker?observe.worker(uri,names[id]):uri;},
   machine:!observer?.spec?undefined:async(root,shrink)=>{
     if(!owns())throw Error('Closed machine');
     const view=await observe.screen(observer,root,shrink);
     if(!owns()){view.close();throw Error('Released observer');}
     return view;
   },
   tide(){return tide;},
   async acquire(){
     const {mod,linked,end,bytes,initialize}=await machine;
     if(!owns() || admitted)throw Error('Stage released or already admitted');
     admitted=true;
     if(observer?.spec)bytes.observe=(i,receive)=>observe(observer,i,receive);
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
 const links=[...document.querySelectorAll('.aq-launch a[data-stage],#aq-index a[data-stage]')];
 if(!links.length)return;
 const plane=document.getElementById('aq-surface');
 const body=document.body,home=document.getElementById('aq-hero-canvas');
 const title=document.title,coverNodes=document.createDocumentFragment();
 // Keep scrollable article content dormant while the instrument owns input.
 // Only disconnect the article. The document and its viewport never move.
 const back=document.getElementById('aq-return');
 // A resident visit already has its cover in the preceding history entry.
 // Direct entries always follow the ordinary, bookmarkable home link.
 back?.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!history.state?.aqStage)return;
   e.preventDefault();
   history.back();
 });
 const outside=[...body.children].filter(el=>el!==plane&&el!==back&&!el.matches('script,style,template'));
 const markers=outside.map(()=>document.createComment(''));
 const rest=document.createDocumentFragment();
 history.scrollRestoration='manual';
 const programs=new Map(),addresses=new Map();
 const ready=admit(site,arrivals);
 const legacy=ready?null:arrivals(site);
 let observe=observers(site,legacy);
 let runtimeBus=null;
 const runtimeReady=ready
   ?ready.then(book=>{observe.attach(book);return ensureSiteRuntime(site,book.runtime);})
   :ensureSiteRuntime(site);
 runtimeReady.then(bus=>{if(bus){runtimeBus=bus;bindCoverChrome(site,bus);}}).catch(()=>{});
 let child,retiring,incoming;
 function enter(slot){
   for(let i=0;i<outside.length;i++){
     outside[i].replaceWith(markers[i]);rest.append(outside[i]);
   }
   while(plane.firstChild)coverNodes.append(plane.firstChild);
   plane.dataset.world=slot.name;
   document.title=slot.title;
   document.head.append(...slot.assets);
   plane.append(slot.scene);
 }
 function leave(slot){
   for(const asset of slot.assets)asset.remove();
   while(plane.firstChild)slot.scene.append(plane.firstChild);
   delete plane.dataset.world;
   plane.append(coverNodes);
   document.title=title;
   for(let i=0;i<outside.length;i++)markers[i].replaceWith(outside[i]);
 }
 function launch(name,program,pending,serial){
   const source=document.createElement('template');
   source.innerHTML=program.assets;
   const assets=Array.from(source.content.children);
   if(assets.some(el=>!el.matches('style,script[type="application/json"]')))throw Error('Unexpected scene asset');
   source.innerHTML=program.body;
   // A template owns an inert document. Adopt once at admission. A held
   // canvas keeps its original window, including while the reader is open.
   const scene=document.createDocumentFragment();
   scene.append(source.content);
   const slot={scene,assets,title:program.title,name,serial,port:null,app:null};
   enter(slot);
   child=slot;
   const port=slot.port=stagePort(memory,pending,observe.meta??program.observer,observe,()=>slot===child,(key,boot)=>{
     if(key!==name || programs.has(key))throw Error('Wrong stage');
     programs.set(key,boot);
   },()=>runtimeBus);
   window.__aquariusStage=port;
   window.dispatchEvent(new Event("resize"));
   program.prepare();
   if(!programs.has(name))program.install();
   slot.app=programs.get(name)();
 }
 function suspend(){
   if(child&&!home.isConnected){
     child.app.hold(true);
     delete window.__aquariusStage;
     leave(child);
   }else if(incoming && site.activeStage()===incoming.id){
     body.inert=false;
   }else return;
   site.leaveStage();
   cover(false);
 }
 function resume(){
   cover(true);
   window.__aquariusStage=child.port;
   enter(child);
   child.app.hold(false);
   window.dispatchEvent(new Event("resize"));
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
   body.inert=true;
   cover(true);
   try{
     await next.ready;
     if(!site.requested(turn,next.id) || incoming!==next || site.activeStage()!==next.id)return;
     incoming=undefined;
     body.inert=false;
     launch(next.name,next.program,next.pending,next.serial);
   }catch(error){
     if(!site.requested(turn,next.id) || site.activeStage()!==next.id)return;
     console.error('Stage could not start',error);
     body.inert=false;
     if(child&&!child.app){
       delete window.__aquariusStage;
       leave(child);
       child=undefined;
     }
     incoming=undefined;
     site.leaveStage();
     cover(false);
     history.back();
   }
 }
 async function open(link){
   const name=link.hostname.split('.')[0],id=names.indexOf(name);
   if(site.activeStage() || id<1 || link.href!=='https://'+name+'.aquariuslab.org/' || !home.isConnected)return;
   const turn=site.requestStage(id);
   try{
     const book=await ready;
     if(!site.requested(turn,id)||!home.isConnected)return;
     let sources=addresses.get(name);
     if(!sources){
       sources=JSON.parse(link.dataset.sources);
       addresses.set(name,sources);
     }
     const program=book?book.programs.get(link.dataset.stage):await import(link.dataset.stage);
     if(!site.requested(turn,id)||!home.isConnected)return;
     if(!program)throw Error('Missing resident program');
     if(JSON.stringify(program.sources)!==JSON.stringify(sources))throw Error('Different site edition');
     // Back parks the current writer under one serial. Selecting that
     // world again is the inverse of that leave on the same operands,
     // as Forward is. The new browser entry names the same admission.
     // Only a new owner takes the next serial.
     if(child?.name===name && home.isConnected && site.resumeStage(id,child.serial)){
       history.pushState({aqStage:[id,child.serial]},'');
       resume();
       return;
     }
     const pending=reserve(name,book?program.sources:sources,book?.obtain??legacy);
     if(!site.requested(turn,id)||!home.isConnected)return;
     const serial=site.enterStage(id);
     history.pushState({aqStage:[id,serial]},'');
     incoming={id,name,program,pending,serial,ready:Promise.all([release(),runtimeReady])};
     await present(incoming,turn);
   }catch(error){
     if(!site.requested(turn,id))return;
     console.error('Stage could not start',error);
     if(history.state?.aqStage?.[0]===id)history.back();
   }
 }
 for(const link of links)link.addEventListener('click',e=>{
   if(e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download'))return;
   // A normal visit follows the real host, including the address bar,
   // bookmarks and Back. A disconnected visit can still use the program
   // already here, with a history state and no invented path.
   if(navigator.onLine||!ready)return;
   e.preventDefault();
   open(link);
 });
 addEventListener('popstate',e=>{
   const [id,serial]=e.state?.aqStage||[];
   const turn=site.requestStage(id||0);
   if(!id){suspend();return;}
   if(incoming && incoming.serial===serial && incoming.name===names[id] && site.resumeStage(id,serial)){
     void present(incoming,turn);
     return;
   }
   if(!child || child.name!==names[id] || !site.resumeStage(id,serial)){
     // An old browser entry cannot claim an unrelated live writer.
     // A fresh choice is made on the same resident cover.
     if(!home.isConnected)suspend();
     history.replaceState(null,'','/');
     return;
   }
   resume();
 });
}

// Link the standalone zero-import Water and Brot images into the site's
// memory. Only the declaration of memory changes. Keep the entire type,
// function, data, export and code sections byte-for-byte. Beach already
// imports this memory in its row workers and projection.
export function linkStage(buffer,layout={}) {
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
   if(kind===11){
     // LLVM places all active initializers before the zero-initialized
     // region. The linker moved both stack and data above the parent.
     let last=65536;
     for(let n=u32();n>0;n--){
       if(u32()!==0||bytes[i++]!==65)throw Error('Expected active data');
       const start=u32();
       if(start<last||bytes[i++]!==11)throw Error('Unexpected data address');
       const size=u32();
       i+=size;
       last=start+size;
     }
     if(i!==next)throw Error('Truncated image');
     layout.end=last;
   }
   if(kind===5){
     if(from||u32()!==1||u32()>1||u32()>768)throw Error('Incompatible memory');
     from=at;end=next;
   }
   i=next;
 }
 if(!insert||!end||from<insert||!layout.end)throw Error('Missing stage');
 // (import "env" "memory" (memory 768 4096 shared))
 const section=Uint8Array.of(2,18,1,3,101,110,118,6,109,101,109,111,114,121,2,3,128,6,128,32);
 const out=new Uint8Array(bytes.length-end+from+section.length);
 out.set(bytes.subarray(0,insert));out.set(section,insert);
 out.set(bytes.subarray(insert,from),insert+section.length);
 out.set(bytes.subarray(end),from+section.length);
 return out;
}

const names=['','water','beach','brot'];
export function enterSite(site,cover) {
 const memory=site.memory;
 if(!memory)return;
 const links=[...document.querySelectorAll('.aq-launch a[data-stage]')];
 if(!links.length)return;
 const parent={head:document.head,body:document.body};
 const type=parent.head.querySelector('#aq-shared-type');
 const programs=new Map();
 let child,retiring,incoming,sequence=0,backY=0;
 function show(doc){
   document.documentElement.replaceChildren(doc.head,doc.body);
 }
 function launch(name,program){
   const shell={head:document.createElement('head'),body:document.createElement('body')};
   shell.head.innerHTML=program.head;
   if(type)shell.head.prepend(type.cloneNode(true));
   shell.body.innerHTML=program.body;
   show(shell);
   const slot={...shell,name,port:null,app:null};
   child=slot;
   const port=slot.port={
     memory,
     register(key,boot){
       if(key!==name || programs.has(key))throw Error('Wrong stage');
       programs.set(key,boot);
     },
     async instantiate(bytes){
       const layout={};
       const compiled=await WebAssembly.compile(linkStage(bytes,layout));
       // A stale compilation cannot initialize the next child's data.
       if(slot!==child)return Promise.reject(Error('Stage released'));
       const image=new WebAssembly.Instance(compiled,{env:{memory}});
       if(!image.exports.ss_site_claim(layout.end))throw Error('Unknown program layout');
       return image;
     }
   };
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
     launch(next.name,next.program);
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
     const program=await import(link.dataset.stage);
     if(turn!==sequence||!parent.body.isConnected)return;
     backY=scrollY;
     const serial=site.enterStage(id);
     history.pushState({aqStage:[id,serial]},'',path);
     incoming={name,program,serial,path,ready:release(),active:false};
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

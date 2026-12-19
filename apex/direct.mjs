import {bindSurface} from './surface.mjs';
import {admit} from './admission.mjs';
// A bookmark, reload or standalone web app enters the same site at a
// different coordinate. The browser already owns the right document.
// No cover draw, history rewrite or second boot is necessary.
import {Site} from './space.mjs';
import {arrivals,reserve,stagePort} from './stage.mjs';
import {observers} from './observer.mjs';
import {ensureSiteRuntime} from './shell-host.mjs';

export function enter(name,sources,observer){
 const site=Site.resident();
 const ready=admit(site,arrivals);
 if(ready){
   const parsed=document.readyState!=='loading'?null:new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
   return Promise.all([ready,parsed]).then(async([book])=>{
     const program=book.programs.get(book.modules[name]);
     if(!program||JSON.stringify(program.sources)!==JSON.stringify(sources))throw Error('Invalid direct member');
     const runtimeBus=await ensureSiteRuntime(site,book.runtime);
     const observe=observers(site,book.obtain);observe.attach(book);
     const pending=reserve(name,program.sources,book.obtain);
     site.enterStage(pending.id);
     let started=false;
     const port=stagePort(site.memory,pending,book.observer,observe,()=>window.__aquariusStage===port,(key,boot)=>{
       if(key!==name||started)throw Error('Invalid launch');
       started=true;
       boot();
     },()=>runtimeBus);
     window.__aquariusStage=port;
     program.install();
   });
 }
 let runtimeBus=null;
 ensureSiteRuntime(site).then(b=>{runtimeBus=b;}).catch(()=>{});
 const obtain=arrivals(site), observe=observers(site,obtain);
 const pending=reserve(name,sources,obtain);
 site.enterStage(pending.id);
 let started=false;
 const port=stagePort(site.memory,pending,observer,observe,()=>window.__aquariusStage===port,(key,boot)=>{
   if(key!==name || started)throw Error('Wrong direct entry');
   started=true;
   boot();
 },()=>runtimeBus);
 window.__aquariusStage=port;
}

// The plane belongs to the document even before admission completes.
export function surface(){
 const attach=()=>bindSurface(document.getElementById('aq-surface'));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});
 else attach();
}

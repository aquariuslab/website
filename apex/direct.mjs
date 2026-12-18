import {bindSurface} from './surface.mjs';
import {admit} from './admission.mjs';
// A bookmark, reload or standalone web app enters the same site at a
// different coordinate. The browser already owns the right document.
// No cover draw, history rewrite or second boot is necessary.
import {Site} from './space.mjs';
import {arrivals,reserve,stagePort} from './stage.mjs';
import {observers} from './observer.mjs';

export function enter(name,sources,observer){
 const site=Site.resident();
 const ready=admit(site,arrivals);
 if(ready){
   const parsed=document.readyState!=='loading'?null:new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
   return Promise.all([ready,parsed]).then(([book])=>{
     bindSurface(document.getElementById("aq-surface"));
     const program=book.programs.get(book.modules[name]);
     if(!program||JSON.stringify(program.sources)!==JSON.stringify(sources))throw Error('Invalid direct member');
     const observe=observers(site,book.obtain);observe.attach(book);
     const pending=reserve(name,program.sources,book.obtain);
     site.enterStage(pending.id);
     let started=false;
     const port=stagePort(site.memory,pending,book.observer,observe,()=>window.__aquariusStage===port,(key,boot)=>{
       if(key!==name||started)throw Error('Invalid launch');
       started=true;
       boot();
     });
     window.__aquariusStage=port;
     program.install();
   });
 }
 document.addEventListener("DOMContentLoaded",()=>bindSurface(document.getElementById("aq-surface")),{once:true});
 const obtain=arrivals(site), observe=observers(site,obtain);
 const pending=reserve(name,sources,obtain);
 site.enterStage(pending.id);
 let started=false;
 const port=stagePort(site.memory,pending,observer,observe,()=>window.__aquariusStage===port,(key,boot)=>{
   if(key!==name || started)throw Error('Wrong direct entry');
   started=true;
   boot();
 });
 window.__aquariusStage=port;
}

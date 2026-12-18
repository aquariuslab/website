// A bookmark, reload or standalone web app enters the same site at a
// different coordinate. The browser already owns the right document.
// No cover draw, history rewrite or second boot is necessary.
import {Site} from './space.mjs';
import {arrivals,reserve,stagePort} from './stage.mjs';
import {observers} from './observer.mjs';

export function enter(name,sources,observer){
 const site=new Site(new WebAssembly.Memory({initial:768,maximum:4096,shared:true}));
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

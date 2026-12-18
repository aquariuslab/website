import {display} from './display.mjs'
// A world backs one observation with 41 live double words and six camera
// arguments. Only a serial and the band bounds travel to each attached lane.
// The display owns a separate native raster, shared among those lanes.
export function observers(site,obtain){
 let command,generation,surface;
 function reserve(){
   if(command)return;
   command=site.take(Float64Array,47);generation=site.take(Int32Array,1);
   surface=site.take(Float32Array,48);
 }
 let spec,worker,serial=0;
 const lanes=[];
 let full;
 function open(meta,index,receive){
   if(!Number.isInteger(index) || index<0 || index>=3)throw Error('Invalid lens lane');
   reserve();
   if(!spec){spec=meta.spec;worker=meta.worker;}
   if(worker!==meta.worker || spec.integrity!==meta.spec.integrity ||
      spec.bank!==meta.spec.bank || spec.size!==meta.spec.size)throw Error('Wrong site lens');
   let slot=lanes[index];
   if(!slot){
     slot=lanes[index]={ready:false};
     obtain(5,spec).then(({mod})=>{
       const w=slot.worker=new Worker(open.worker?open.worker(worker):worker);
       w.onmessage=({data})=>{
         if(data.type==='ready')slot.ready=true;
         else if(data.serial!==slot.owner?.serial)return;
         slot.owner?.receive(data);
       };
       w.postMessage({init:true,memory:site.memory,mod,lane:index,
          at:command.byteOffset,serial:generation.byteOffset});
     });
   }
   if(slot.owner)throw Error('Concurrent lens owner');
   const owner=slot.owner={receive,serial:0};
   if(slot.ready)queueMicrotask(()=>{if(slot.owner===owner)receive({type:'ready',workerId:index});});
   return {
     postMessage(msg){
       if(slot.owner!==owner || !slot.ready || !msg.sharedRgba || msg.type!=='render' || msg.lens.length!==41)
         throw Error('Invalid lens command');
       if(!index){
         // A new owner may open while the previous display is retiring.
         Atomics.store(generation,0,0);
         command.set(msg.lens);
         command[41]=msg.width;command[42]=msg.height;command[43]=msg.yaw;
         command[44]=msg.pitch;command[45]=msg.dist;command[46]=msg.focusRing;
         serial=(serial+1|0)||1;
         Atomics.store(generation,0,serial);
       }
       owner.serial=serial;
       slot.worker.postMessage({serial,output:msg.sharedRgba,frameId:msg.frameId,y0:msg.y0,y1:msg.y1});
     },
     terminate(){if(slot.owner===owner)slot.owner=undefined;}
   };
 }
 open.attach=book=>{
   obtain=book.obtain;open.worker=book.worker;
   open.meta=book.observer;open.material=book.material;full=book.screen;
 };
 open.screen=async(meta,root)=>{
   reserve();
   const {machine}=full??await import(meta.view)
   const canvas=document.createElement('canvas');
   canvas.hidden=true;
   const result=machine(canvas,surface,display);
   root.append(canvas);
   return result;
 };
 return open;
}

// A single browser callback for the whole visit. Each canvas can have
// one outstanding writer. Work offered inside a delivery belongs to the
// next delivery, including a completion from an attached optical lane.
const owners=new WeakMap(),pending=new Map()
let glass
// The image beneath translucent browser controls is visible. The shell
// supplies the same dynamic underlay that it already uses for placement.
export function glassSurface(plane,origin,extent){
 glass=origin?{plane,origin,extent}:undefined
}
let clock=0,sequence=0,serial=0,previous,observed,observer
function owner(canvas){
 let entry=owners.get(canvas)
 if(!entry){
   entry={canvas,view:{serial:0,interval:0},handle:0}
   owners.set(canvas,entry)
 }
 return entry
}
function observe(canvas){
 if(canvas===observed||typeof ResizeObserver==='undefined')return
 observer??=new ResizeObserver(changes=>{
   for(const change of changes){
     const size=change.devicePixelContentBoxSize?.[0]
     if(!size||change.target!==observed)continue
     const o=owners.get(change.target)
     o.box=size
     o.css=change.contentRect
     o.scale=devicePixelRatio||1
   }
 })
 if(observed)observer.unobserve?.(observed)
 observed=canvas
 try{observer.observe(canvas,{box:'device-pixel-content-box'})}
 catch{observer.observe(canvas)}
}
// The stage carries the camera even when the browser can see only
// part of it. A gesture still names the same point on that camera.
function rect(canvas){
 return (owners.get(canvas)?.plane||canvas).getBoundingClientRect()
}
function project(canvas,v){
 const o=owner(canvas)
 o.plane??=canvas.parentElement
 const area=o.area??={x:0,y:0,width:0,height:0}
 const cropped=o.zoom>1&&v.visibleWidth>0&&v.visibleHeight>0&&
   (v.visibleWidth<v.width||v.visibleHeight<v.height)
 const x=cropped?v.x:0,y=cropped?v.y:0
 const width=cropped?v.visibleWidth:v.width,height=cropped?v.visibleHeight:v.height
 if(x===area.x&&y===area.y&&width===area.width&&height===area.height&&
    o.fullW===v.width&&o.fullH===v.height&&cropped===!!o.before)return area
 if(cropped){
   // Only full-stage surfaces opt in. Percentages name the part of
   // their original plane occupied by this 1:1 device-pixel window.
   const s=canvas.style
   o.before??=[s.left,s.top,s.width,s.height]
   s.left=100*x/v.width+'%'
   s.top=100*y/v.height+'%'
   s.width=100*width/v.width+'%'
   s.height=100*height/v.height+'%'
 }else if(o.before){
   const s=canvas.style
   ;[s.left,s.top,s.width,s.height]=o.before
   o.before=undefined
 }
 area.x=x;area.y=y;area.width=width;area.height=height
 o.fullW=v.width;o.fullH=v.height
 return area
}
function read(canvas){
 const o=owner(canvas),v=o.view
 const r=rect(canvas),vp=window.visualViewport
 const scale=devicePixelRatio||1,zoom=vp?.scale||1,dpr=scale*zoom
 // A fractional css edge can round to either adjacent device pixel.
 // Use the compositor's actual extent when it belongs to this layout.
 // Some webviews deliver CSS-sized boxes under a different emulated
 // device ratio. Physical edge rounding must stay inside floor..ceil.
 const spans=(n,css)=>n>=Math.floor(css*scale)&&n<=Math.ceil(css*scale)
 const box=o.scale===scale&&o.css.width===r.width&&o.css.height===r.height&&
   spans(o.box.inlineSize,r.width)&&spans(o.box.blockSize,r.height)&&o.box
 const width=Math.max(1,Math.round(box?box.inlineSize*zoom:r.width*dpr))
 const height=Math.max(1,Math.round(box?box.blockSize*zoom:r.height*dpr))
 o.zoom=zoom
 const under=zoom===1&&glass?.plane.contains(canvas)
 const x=(vp?.offsetLeft||0)-r.left,y=(vp?.offsetTop||0)-r.top-(under?glass.origin:0)
 const clip=(n,max)=>Math.max(0,Math.min(max,Math.round(n*dpr)))
 v.width=width;v.height=height;v.dpr=dpr
 v.x=clip(x,width);v.y=clip(y,height)
 v.visibleWidth=clip(x+(vp?.width??window.innerWidth??r.width),width)-v.x
 v.visibleHeight=clip(y+(under?glass.extent:vp?.height??window.innerHeight??r.height),height)-v.y
 return v
}
// Stage observers consume the most recent committed field, after all
// world writers for this delivery. A resting scene can also be turned.
const sections=new Map()
let delivering=false
function section(canvas,fn){sections.set(canvas,fn);issue()}
function forget(canvas){
 sections.delete(canvas)
 if(!sections.size&&!pending.size&&clock){cancelAnimationFrame(clock);clock=0}
}
function issue(){
 if(!delivering&&!clock&&(pending.size||sections.size))clock=requestAnimationFrame(deliver)
}
function deliver(time){
 clock=0
 if(time===previous){issue();return}
 const last=sequence,interval=previous===undefined?0:time-previous
 previous=time;serial++;delivering=true
 // Map iteration can see entries appended by a callback. Only consume
 // handles which existed on entry, respecting intervening cancellations.
 for(const [handle,o] of pending){
   if(handle>last)break
   pending.delete(handle);o.handle=0
   const fn=o.fn
   o.fn=undefined
   const v=read(o.canvas)
   v.serial=serial;v.interval=o.last===serial-1?interval:0;o.last=serial
   try{fn(time,v)}catch(error){queueMicrotask(()=>{throw error})}
 }
 if(sections.size){
   for(const [canvas,fn] of Array.from(sections)){
     if(!sections.delete(canvas))continue
     try{fn(time)}catch(error){queueMicrotask(()=>{throw error})}
   }
 }
 delivering=false
 issue()
}
function request(canvas,fn){
 const o=owner(canvas)
 if(o.handle)return o.handle
 observe(canvas)
 o.fn=fn;o.handle=++sequence
 pending.set(o.handle,o)
 issue()
 return o.handle
}
function cancel(handle){
 const o=pending.get(handle)
 if(!o)return
 pending.delete(handle);o.handle=0;o.fn=undefined;o.last=undefined
 if(!pending.size&&!sections.size&&clock){cancelAnimationFrame(clock);clock=0}
}
export const display={read,request,cancel,rect,project,observe:section,forget}

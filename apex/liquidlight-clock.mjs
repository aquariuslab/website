// liquidlight display clock. the observation surface owns one exclusive
// writer per canvas. instruments can also subscribe to the same opportunity
// without authorising another write. the world keeps its own tick period.
export class LiquidLightDisplayClock {
 constructor({env,exclusive=false,measure}={}){
  const stats={opportunities:0,callbacks:0,requests:0}
  const win=()=>env?.window??globalThis.window
  const ratio=()=>env?.devicePixelRatio?.()||globalThis.devicePixelRatio||1
  const resize=()=>env?.ResizeObserver??globalThis.ResizeObserver
  const owners=new WeakMap(),pending=new Map()
  let glass
  // The image beneath translucent browser controls is visible. The shell
  // supplies the same dynamic underlay that it already uses for placement.
  function glassSurface(plane,origin,extent){
   glass=origin?{plane,origin,extent}:undefined
  }
  let clock=null,sequence=0,serial=0,previous,observed,observer
  function owner(canvas){
   let entry=owners.get(canvas)
   if(!entry){
     entry={canvas,view:{serial:0,interval:0},handle:0}
     owners.set(canvas,entry)
   }
   return entry
  }
  function observe(canvas){
   if(measure||canvas===observed||!resize())return
   observer??=new (resize())(changes=>{
     for(const change of changes){
       const size=change.devicePixelContentBoxSize?.[0]
       if(!size||change.target!==observed)continue
       const o=owners.get(change.target)
       if(!o)continue
       o.box=size
       o.css=change.contentRect
       o.scale=ratio()
     }
   })
   if(observed){
     if(observer.unobserve)observer.unobserve(observed)
     else observer.disconnect()
   }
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
   const r=rect(canvas),vp=env?.visualViewport??win()?.visualViewport
   const scale=ratio(),zoom=vp?.scale||1,dpr=scale*zoom
   // A fractional css edge can round to either adjacent device pixel.
   // Use the compositor's actual extent when it belongs to this layout.
   // Some webviews deliver CSS-sized boxes under a different emulated
   // device ratio. Physical edge rounding must stay inside floor..ceil.
   const spans=(n,css)=>n>=Math.floor(css*scale)&&n<=Math.ceil(css*scale)
   const box=o.scale===scale&&o.css?.width===r.width&&o.css.height===r.height&&
     spans(o.box.inlineSize,r.width)&&spans(o.box.blockSize,r.height)&&o.box
   const width=Math.max(1,Math.round(box?box.inlineSize*zoom:r.width*dpr))
   const height=Math.max(1,Math.round(box?box.blockSize*zoom:r.height*dpr))
   o.zoom=zoom
   const under=zoom===1&&glass?.plane.contains(canvas)
   const x=(vp?.offsetLeft||0)-r.left,y=(vp?.offsetTop||0)-r.top-(under?glass.origin:0)
   const clip=(n,max)=>Math.max(0,Math.min(max,Math.round(n*dpr)))
   v.width=width;v.height=height;v.dpr=dpr
   v.x=clip(x,width);v.y=clip(y,height)
   v.visibleWidth=clip(x+(vp?.width??win()?.innerWidth??r.width),width)-v.x
   v.visibleHeight=clip(y+(under?glass.extent:vp?.height??win()?.innerHeight??r.height),height)-v.y
   return v
  }

  // after all writers, publish only the latest requested section.
  const sections=new Map()
  let delivering=false
  function section(canvas,fn){
   sections.set(canvas,fn)
   issue()
  }
  function sleep(){
   if(!pending.size&&!sections.size&&clock!==null){
    if(env?.requestAnimationFrame)env.cancelAnimationFrame?.(clock)
    else cancelAnimationFrame(clock)
    clock=null
   }
  }
  function forget(canvas){sections.delete(canvas);sleep()}
  function issue(){
   if(delivering||clock!==null||(!pending.size&&!sections.size))return
   stats.requests++
   clock=env?.requestAnimationFrame?env.requestAnimationFrame(deliver):requestAnimationFrame(deliver)
  }
  function deliver(time){
   clock=null
   if(time===previous){issue();return}
   const last=sequence,interval=previous===undefined?0:time-previous
   previous=time;serial++;delivering=true
   stats.opportunities++
   try{
    for(const [handle,job] of pending){
     if(handle>last)break
     pending.delete(handle)
     const o=job.owner||job,fn=job.fn
     if(job===o){o.handle=0;o.fn=undefined}
     try{
      // A second subscriber sees the very same physical observation.
      // No later registration can change the date of this delivery.
      const v=o.view
      if(v.serial!==serial){
       if(measure)measure(o.canvas,v)
       else read(o.canvas)
       v.interval=o.last===serial-1?interval:0
       o.last=serial;v.serial=serial
      }
      stats.callbacks++
      fn(time,v)
     }catch(error){queueMicrotask(()=>{throw error})}
    }
    if(sections.size){
     for(const [canvas,fn] of Array.from(sections)){
      if(sections.get(canvas)!==fn)continue
      sections.delete(canvas)
      try{fn(time)}catch(error){queueMicrotask(()=>{throw error})}
     }
    }
   }finally{delivering=false;issue()}
  }
  // A frame can be requested after a promise or a worker response.
  // An empty queue alone says nothing about time in the active world.
  function rest(canvas){
   const o=owners.get(canvas)
   if(o)o.last=undefined
  }
  function write(canvas,fn){
   const o=owner(canvas)
   if(o.handle)return o.handle
   observe(canvas)
   o.fn=fn;o.handle=++sequence
   pending.set(o.handle,o)
   issue()
   return o.handle
  }
  function subscribe(canvas,fn){
   const handle=++sequence
   pending.set(handle,{owner:owner(canvas),fn})
   issue()
   return handle
  }
  function cancel(handle){
   const job=pending.get(handle)
   if(!job)return
   pending.delete(handle)
   if(!job.owner){job.handle=0;job.fn=undefined;job.last=undefined}
   sleep()
  }
  Object.assign(this,{read,request:exclusive?write:subscribe,write,cancel,rest,rect,project,
    observe:section,forget,glassSurface,stats})
 }
}

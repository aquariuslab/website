// One document owns the type metrics, hit targets and selection policy.
import {prepareWithSegments,layout,measureNaturalWidth,clearCache} from '@chenglou/pretext'

const surface='.top,#stage,[role=toolbar],button,[role=button],canvas'
const prose='#paper,article,.aq-doc,input,textarea,[contenteditable=true]'
const sheet=new CSSStyleSheet()
sheet.replaceSync(`
:is(${surface}),:is(.top,#stage,button,[role=button],[role=toolbar]) *{
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none
}
:is(${prose}){ -webkit-user-select:text;user-select:text;-webkit-touch-callout:default }
.top #aq-hero-canvas,#stage canvas{touch-action:none}
.top a,.top button,#stage button{touch-action:pan-x pan-y}
`)
document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet]
function owns(e){
 for(const n of e.composedPath()){
   if(!n.matches)continue
   if(n.matches('input,textarea,[contenteditable=true]'))return false
   if(n.matches(surface))return true
   if(n.matches(prose))return false
 }
 return false
}
function reserve(e){if(e.cancelable&&owns(e))e.preventDefault()}
for(const type of ['selectstart','dragstart','contextmenu','gesturechange'])
 document.addEventListener(type,reserve,{capture:true,passive:false})
document.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)reserve(e)
},{capture:true,passive:false})

// Keep native copy ranges and the original links. Only measure visible text.
// Every metric is in the current loaded face and the live content box.
const labels='.top nav a,.aq-launch h1,#aq-reading,#reading,#stage output,#stage [id$="-gesture"],footer a'
const paragraphs='#paper :is(p,h1,h2,h3,h4,blockquote,li),article :is(p,h1,h2,h3,li)'
const selector=labels+','+paragraphs
const tracked=new Set(), visible=new Set(), dirty=new Set(), metrics=new WeakMap()
let frame=0,versions=0
function update(el){
 if(visible.has(el)&&!document.hidden){
   dirty.add(el)
   if(!frame)frame=requestAnimationFrame(flush)
 }
}
function refresh(){for(const el of visible)update(el)}
function flush(){
 frame=0
 const set=[]
 for(const el of dirty){
   if(!el.isConnected||!visible.has(el)||!el.clientWidth)continue
   const s=getComputedStyle(el)
   const width=el.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)
   const line=parseFloat(s.lineHeight)
   const text=el.textContent.trim()
   if(!text||!(width>0&&line>0)||text.length>8192)continue
   const font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily
   if(document.fonts.status==='loading'&&!document.fonts.check(font)){
     document.fonts.load(font).then(()=>update(el),()=>{})
     continue
   }
   const whiteSpace=s.whiteSpace.startsWith('pre')?'pre-wrap':'normal'
   const spacing=parseFloat(s.letterSpacing)||0
   let m=metrics.get(el)
   if(!m||m.font!==font||m.text!==text||m.spacing!==spacing||m.whiteSpace!==whiteSpace){
     if(++versions>256){versions=0;clearCache()}
     const run=prepareWithSegments(text,font,{whiteSpace,letterSpacing:spacing})
     m={font,text,spacing,whiteSpace,run}
     metrics.set(el,m)
   }
   const result=layout(m.run,Math.ceil(width),line)
   const basis=el.matches('.aq-launch nav a')?Math.ceil(measureNaturalWidth(m.run)):0
   set.push([el,result.lineCount,result.height,basis])
 }
 dirty.clear()
 for(const [el,n,height,basis] of set){
   if(el.dataset.textLines!==String(n))el.dataset.textLines=String(n)
   // Preserve the dock's native hit area. Give prose its measured line box.
   if(basis&&el.style.flexBasis!==basis+'px')el.style.flexBasis=basis+'px'
   if((el.matches(paragraphs)||el.matches('#reading,#aq-reading,#stage output'))&&!el.childElementCount){
     const block=height+'px'
     if(el.style.minBlockSize!==block)el.style.minBlockSize=block
   }
 }
}
const size=new ResizeObserver(items=>{for(const i of items)update(i.target)})
const view=new IntersectionObserver(items=>{
 for(const {target:t,isIntersecting} of items){
   if(isIntersecting){visible.add(t);size.observe(t);update(t)}
   else{visible.delete(t);dirty.delete(t);size.unobserve(t)}
 }
})
function watch(el){
 if(!el.isConnected||tracked.has(el)||el.closest('.katex,svg,math'))return
 // An equation keeps its authored breakpoints, ink and selectable source.
 if(el.matches(paragraphs)&&el.querySelector('.katex,math,svg'))return
 tracked.add(el);view.observe(el)
}
function scan(root){
 if(root.matches?.(selector))watch(root)
 root.querySelectorAll(selector).forEach(watch)
}
new MutationObserver(changes=>{
 for(const change of changes){
   const target=change.target
   if(tracked.has(target))update(target)
   for(const node of change.addedNodes)if(node.nodeType===1)scan(node)
 }
 if(changes.some(c=>[...c.removedNodes].some(n=>n.nodeType===1))){
   for(const el of tracked)if(!el.isConnected){
     view.unobserve(el);size.unobserve(el)
     tracked.delete(el);visible.delete(el);dirty.delete(el)
   }
 }
}).observe(document.documentElement,{childList:true,subtree:true})
scan(document)
addEventListener('pageshow',refresh)
document.addEventListener('visibilitychange',refresh)
document.fonts.addEventListener('loadingdone',refresh)

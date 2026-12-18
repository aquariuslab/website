import {glassSurface} from './display.mjs'

// The painting plane is the document. Controls stay in the small viewport.
// The browser can report a different screen width from the layout width.
// Fit the screen shape to the actual document instead of checking equality.
export function bindSurface(plane){
 let origin=0,reading=0
 const coarse=matchMedia('(any-pointer:coarse)')
 const standalone=matchMedia('(display-mode:standalone)')
 const atStart=()=>!location.hash&&scrollY<=origin
 function align(){
   if(!origin||!plane.isConnected||window.visualViewport?.scale>1)return
   if((atStart()||plane.hasAttribute('data-world'))&&Math.round(scrollY)!==origin)
     scrollTo(0,origin)
 }
 function layout(){
   if(!plane.isConnected)return
   const w=document.documentElement.clientWidth
   const large=parseFloat(getComputedStyle(plane).minHeight)
   const hand=navigator.maxTouchPoints>0||coarse.matches
   const screenW=Math.min(screen.width,screen.height)
   const screenH=Math.max(screen.width,screen.height)
   const portrait=large>w
   const glass=CSS.supports('-webkit-touch-callout','none')&&!standalone.matches
   const full=hand&&screenW>0&&(glass||w===screen.width||w===screen.height)
   const height=full?Math.ceil(portrait?w*screenH/screenW:w*screenW/screenH):0
   const extent=height>large?height:0
   const anchored=atStart()||plane.hasAttribute('data-world')
   plane.style.setProperty('--panel',extent+'px')
   origin=extent&&portrait&&glass?Math.round((extent-large)/2):0
   plane.style.setProperty('--origin',origin+'px')
   glassSurface(plane,origin,extent)
   if(anchored&&Math.round(scrollY)!==origin)scrollTo(0,origin)
 }
 layout()
 addEventListener('resize',layout,{passive:true})
 addEventListener('pageshow',layout)
 // Safari's status-bar tap can move the document without a resize.
 addEventListener('scroll',align,{passive:true})
 addEventListener('scrollend',align,{passive:true})
 window.visualViewport?.addEventListener('resize',layout,{passive:true})
 return active=>{
   if(active)reading=atStart()?0:scrollY
   else {scrollTo(0,reading);layout()}
 }
}

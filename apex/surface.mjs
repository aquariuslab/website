// The browser owns the viewport. The visit owns a single painting surface
// across navigation. Its children only observe their containing rectangle.
export function bindSurface(plane){
 let origin=0
 function layout(){
   if(!plane.isConnected)return
   const w=document.documentElement.clientWidth
   const touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches
   // A split window uses the browser's extent. At full width include the
   // screen behind floating browser controls, even during viewport zoom.
   const extent=!touch?0:w===screen.width?screen.height:w===screen.height?screen.width:0
   plane.style.setProperty('--panel',extent+'px')
   const large=parseFloat(getComputedStyle(plane).minHeight)
   const underGlass=extent>w&&extent>large&&CSS.supports('-webkit-touch-callout','none')&&
     !matchMedia('(display-mode:standalone)').matches
   const atStart=!location.hash&&(scrollY===0||scrollY===Math.round(origin)||scrollY===Math.floor(origin))
   origin=underGlass?(extent-large)/2:0
   plane.style.setProperty('--origin',origin+'px')
   if((atStart||plane.hasAttribute('data-world'))&&Math.round(scrollY)!==Math.round(origin))scrollTo(0,origin)
 }
 layout()
 addEventListener('resize',layout,{passive:true})
 addEventListener('pageshow',layout)
 window.visualViewport?.addEventListener('resize',layout,{passive:true})
 return layout
}

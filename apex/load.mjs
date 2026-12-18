// Observation only. Borrow one fixed interval from the parent. Neither the
// clock nor the meter schedules work or waits for a device to finish.
export function loadReading(site,label,gl){
 const a=site.take(Float64Array,10);
 const start=0,frames=1,cost=2,width=3,height=4,gpu=5,count=6,issue=7,first=8,active=9;
 let timer,query,pending=false,discard=false,measuring=false;
 function reset(){
   a.fill(0);
   if(pending)discard=true;
 }
 function context(){
   reset();
   pending=discard=measuring=false;
   timer=gl?.getExtension('EXT_disjoint_timer_query_webgl2');
   query=timer&&gl.createQuery();
 }
 function before(t,w,h,still){
   if(!a[active]||a[width]!==w||a[height]!==h||still){
     reset();a[start]=t;a[width]=w;a[height]=h;a[active]=1;a[first]=1;
   }
   if(!query||still)return;
   if(pending&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
     if(!gl.getParameter(timer.GPU_DISJOINT_EXT)&&!discard){
       const elapsed=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;
       if(elapsed>0){a[gpu]+=elapsed;a[count]++;}
     }
     pending=discard=false;
   }
   if(!pending&&t>=a[issue]){
     gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
     measuring=true;
     a[issue]=t+100;
   }
 }
 function after(t,ms,still){
   if(measuring){
     gl.endQuery(timer.TIME_ELAPSED_EXT);
     measuring=false;pending=true;
   }
   const span=t-a[start];
   if(!a[first]){
     a[frames]++;a[cost]+=ms;
     if(span<500)return;
   }
   const w=a[width],h=a[height];
   const contacts=gl?(w*h).toLocaleString('en-US')+' contacts':'786,432 samples';
   const fps=a[frames]?Math.round(1000*a[frames]/span)+' fps':still?'still':'';
   const timed=a[count]>0;
   // GPU samples measure draw time. Without the extension, report only the
   // CPU wall interval spent preparing and submitting the actual draw.
   const work=timed?a[gpu]/a[count]:a[frames]?a[cost]/a[frames]:ms;
   const kind=timed?'gpu':gl?'submit':'draw';
   const value=work>0?(work<.05?'<0.1':work.toFixed(1))+' ms '+kind:'';
   const next=(fps?fps+'  ·  ':'')+w+' × '+h+'\n'+contacts+(value?'  ·  '+value:'');
   if(label.textContent!==next)label.textContent=next;
   a[start]=t;a[first]=a[frames]=a[cost]=a[gpu]=a[count]=0;
 }
 return {context,before,after,reset};
}

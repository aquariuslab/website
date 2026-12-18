// The only external write is a consecutive run of finished display pixels.
// The caller owns the image. These lanes never retain the image or a world.
let memory, generation, command, m, lane, frame, cursor, start, limit, input;
function ss_output(ptr,bytes){
  if(ptr<start || ptr+bytes>limit || bytes%4 || cursor+bytes>frame.length)
    throw Error('Invalid lens output');
  frame.set(new Uint8Array(memory.buffer,ptr,bytes),cursor);
  cursor+=bytes;
}
self.onmessage=({data:q})=>{
  if(q.init){
    if(m || !Number.isInteger(q.lane) || q.lane<0 || q.lane>=3)throw Error('Invalid lens lane');
    lane=q.lane;
    memory=q.memory;
    command=new Float64Array(memory.buffer,q.at,47);
    generation=new Int32Array(memory.buffer,q.serial,1);
    // The stack grows down and the lens state grows up. A sentinel at
    // each end detects an incompatible module even on a dirty arrival.
    const base=17*65536-9216*(3-lane);
    start=base+2304;limit=base+9216-64;
    new Uint8Array(memory.buffer,base,9216).fill(0);
    const env={memory,__memory_base:start,__table_base:0,
      __stack_pointer:new WebAssembly.Global({value:'i32',mutable:true},start),ss_output};
    m=new WebAssembly.Instance(q.mod,{env}).exports;
    m.ss_v12_init();
    input=new Float64Array(memory.buffer,m.ss_v12_lens_ptr(),41);
    if(input.byteOffset<start || input.byteOffset+328>limit)throw Error('Invalid lens input');
    self.postMessage({type:'ready',workerId:lane});
    return;
  }
  // Reading an old command is harmless. Recheck the grant before the
  // first output byte. Even a revoked in-flight job can only finish into
  // its own display buffer, never the next owner's image.
  if(!m || Atomics.load(generation,0)!==q.serial)return;
  input.set(command.subarray(0,41));
  const w=command[41],h=command[42],yaw=command[43],pitch=command[44],dist=command[45],focus=command[46];
  if(Atomics.load(generation,0)!==q.serial)return;
  const {y0,y1}=q;
  if(y0<0 || y1>h || y1<y0 || !Number.isSafeInteger(w*h*4))throw Error('Invalid optical band');
  frame=new Uint8Array(q.output,4*w*y0,4*w*(y1-y0));
  cursor=0;
  m.ss_v12_observe();
  const lit=m.ss_v12_render_band(w,h,y0,y1,yaw,pitch,dist,focus);
  if(cursor!==frame.length || new Uint8Array(memory.buffer,limit,64).some(Boolean) ||
     new Uint8Array(memory.buffer,start-2304,64).some(Boolean))throw Error('Incomplete lens band');
  frame=null;
  self.postMessage({type:'band',workerId:lane,shared:true,lit,frameId:q.frameId,y0,y1,serial:q.serial});
};

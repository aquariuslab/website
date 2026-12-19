// A page has one arrival. Each owned word mounts at a distinct path under
// that arrival. Signed time is an argument to the observation, never a
// history of frames. The only retained differences are actual user inputs.
import {
  n5RootInitU32, n5RootReadU32, n5OpenU32, n5MountU32, n5Commit, n5Close
} from '../computer/src/shared/plato/softspaceSubstrate.ts';

function checked(value) {
  if (!value) throw Error('invalid Softspace coordinate');
  return value;
}
const scratch = new Uint32Array(2);
function read(root, out=scratch, offset=0) {
  checked(n5RootReadU32(root,out,offset));
  return out;
}
// An open child is a value in its parent's coordinate system. Closing
// its birth overlay leaves both carriers of the parent untouched.
export function mount(parent,id,lo=0,hi=0) {
  const [a,b]=read(parent);
  const branch=checked(n5OpenU32(parent,a^lo,b^hi,id));
  const child=checked(n5MountU32(parent,branch));
  checked(n5Close(parent,branch));
  return child;
}
function change(root,lo,hi,id) {
  const trial=checked(n5OpenU32(root,lo,hi,id));
  checked(n5Commit(root,trial));
}

export class Site {
  static resident(){
    // A child may import this address space but cannot enlarge it.
    const pages=768;
    return new Site(new WebAssembly.Memory({initial:pages,maximum:pages,shared:true}));
  }
  constructor(memory=null){
    this.memory=memory;
    this.top=64;
    this.origin=this.bind(n5RootInitU32(0,0,0x2652));
    this.aperture=this.child(this.origin,1);
    this.paper=this.child(this.origin,2);
    this.navigation=this.child(this.paper,1);
    this.cursor=this.child(this.paper,2);
    this.stage=this.child(this.origin,3);
    this.programs=[1,2,3].map(id=>this.child(this.stage,id));
    this.sources=this.programs.map(p=>this.child(p,1));
    this.sources.push(this.child(this.programs[1],2),this.child(this.stage,4));
    // Stage path 4 already belongs to the shared observer. The fourth
    // world takes the next free path. It imports the site directly, so
    // only the admitted module and its seal need survive a return.
    const fluid=this.child(this.stage,5);
    this.programs.push(fluid);
    this.fluidSeal=this.child(fluid,1);
    this.intent=this.child(this.stage,6);
    this.contacts=this.take(Float32Array,32*7);
    this.section=this.take(Float64Array,41);
    this.edition=this.child(this.origin,4);
    this.shell=this.child(this.origin,5);
  }
  bindShell(arenaBytes,observers){
    const [a,b]=read(this.shell);
    const lo=arenaBytes>>>0,hi=observers>>>0;
    if((a^lo)|(b^hi))change(this.shell,a^lo,b^hi,5);
  }
  sealEdition(seal,bytes){
    if(read(this.edition)[1]||!bytes)throw Error('Duplicate edition');
    change(this.edition,seal,bytes,4);
  }
  // The first page belongs to the parent even while a child owns the
  // screen. Every image places its data AND downward stack above it.
  take(Type,n){
    if(!this.memory)return new Type(n);
    const start=(this.top+7)&~7;
    const end=start+n*Type.BYTES_PER_ELEMENT;
    if(end>65536)throw Error('Site page overflow');
    this.top=end;
    return new Type(this.memory.buffer,start,n);
  }
  bind(root){
    if(this.memory)for(let i=0;i<2;i++){
      const words=this.take(Uint32Array,4);
      words.set(root.p[i]);
      // n5Commit writes a new four-word tuple for each carrier. Keep
      // the tuple at its birth address on every commit and inverse.
      Object.defineProperty(root.p,i,{get:()=>words,set:value=>words.set(value)});
    }
    return root;
  }
  child(root,id,lo=0,hi=0){
    return this.bind(mount(root,id,lo,hi));
  }
  // Source coordinates belong to the arrival, independent of each
  // serial number. Publish only after the complete member is resident.
  imageRoot(id){
    if(id===1)return this.sources[0];
    if(id===6)return this.fluidSeal;
    throw Error('Unknown compiled member');
  }
  admitImage(id,word,size){
    const root=this.imageRoot(id),[old,n]=read(root);
    if(old || n || !size)throw Error('Image already admitted');
    change(root,word,size,id);
  }
  checkImage(id,word,size){
    const [key,n]=read(this.imageRoot(id));
    if(!n || n!==size || key!==word)throw Error('Wrong compiled edition');
    return this.contacts;
  }
  publishSource(id,bank,length){
    const root=this.sources[id-1], [start,size]=read(root);
    if(id===1 || start || size || !length || bank<65536 || bank+length>28*65536)
      throw Error('Invalid site member');
    for(const other of this.sources){
      if(other===this.sources[0])continue;
      const [lo,n]=read(other);
      if(n && bank<lo+n && lo<bank+length)throw Error('Overlapping site members');
    }
    change(root,bank,length,id);
  }
  source(id,bank,length){
    const [start,size]=read(this.sources[id-1]);
    if(id===1 || !size || bank!==start || length!==size)throw Error('Wrong site member');
    return new Uint8Array(this.memory.buffer,start,size);
  }
  // A request can be withdrawn before a world opens. Authenticate the
  // request separately from the one writer already holding the stage.
  requestStage(id){
    const [n,old]=read(this.intent);
    const next=(n+1)>>>0;
    change(this.intent,n^next,old^id,6);
    return next;
  }
  requested(n,id){
    const [turn,target]=read(this.intent);
    return n===turn && target===id;
  }
  activeStage(){return read(this.stage)[1];}
  // The parent retains the last issued coordinate on return. Only that
  // same child can resume through browser Forward, without a second birth.
  enterStage(id){
    const [serial,active]=read(this.stage);
    if(active || !this.programs[id-1])throw Error('Stage already open');
    const next=(serial+1)>>>0;
    change(this.stage,serial^next,id,3);
    const ticket=this.programs[id-1];
    const [old]=read(ticket);
    change(ticket,old^next,0,id);
    return next;
  }
  leaveStage(){
    const active=read(this.stage)[1];
    if(active)change(this.stage,0,active,3);
  }
  resumeStage(id,serial){
    const [current,active]=read(this.stage),ticket=this.programs[id-1];
    if(!ticket || active || current!==serial || read(ticket)[0]!==serial)return false;
    change(this.stage,0,id,3);
    return true;
  }
  // The reader owns its request generation, anchor and the exact cut in
  // the immutable edition. A late asynchronous completion must still own
  // the same generation before changing the aperture.
  navigate(id){
    const [serial,old]=read(this.navigation);
    const next=(serial+1)>>>0;
    change(this.navigation,serial^next,old^id,1);
    return next;
  }
  owns(serial,id){
    const [generation,target]=read(this.navigation);
    return generation===serial && target===id;
  }
  position(){return read(this.cursor)[0];}
  seek(part,byte){
    const [i,b]=read(this.cursor);
    if (part!==i || byte!==b) change(this.cursor,i^part,b^byte,2);
  }
}

export class OpticalVisit {
  constructor(site=new Site()){
    const camera=site.child(site.aperture,1), wave=site.child(site.aperture,2);
    this.state=site.take(Float64Array,5);
    this.state.set([0,.43,0,0,-99000]);
    this.words=new Uint32Array(this.state.buffer,this.state.byteOffset,10);
    this.roots=Array.from(this.state,(_,i)=>site.child(i<2?camera:wave,i+1,this.words[2*i],this.words[2*i+1]));
    // A held turn is an open child of the camera. Its two offsets
    // are relative to the press, even after a million pointer samples.
    this.grip=site.child(camera,3);
    this.anchor=[1,2].map(id=>site.child(this.grip,id));
    this.delta=this.roots.slice(0,2).map(root=>site.child(root,1));
    this.next=site.take(Float64Array,5);
    this.bits=new Uint32Array(this.next.buffer,this.next.byteOffset,10);
    // The first page owns the same 60 KiB. Only external gestures enter
    // here. Store a mask of changed axes and a byte mask per changed
    // double. A trailing extent makes the preceding edit addressable
    // without a JS index, a forward walk or an array of per-event views.
    this.journal=site.memory?site.take(Uint8Array,61440):null;
    this.patch=site.take(Uint32Array,9);
    this.payload=site.take(Uint8Array,29);
    this.used=this.count=this.revision=this.wordCount=0;
    this.extra=[];
  }
  append(patch){
    const b=this.payload;
    let n=1;b[0]=0;
    for(let j=0;j<patch.length;j+=3){
      b[0]|=1<<patch[j];
      const at=n++;b[at]=0;
      for(let k=0;k<8;k++){
        const x=(patch[j+1+(k>>2)]>>>(8*(k&3)))&255;
        if(x){b[at]|=1<<k;b[n++]=x;}
      }
    }
    b[n]=n+1;n++;
    if(this.journal && !this.extra.length && this.used+n<=this.journal.length){
      this.journal.set(b.subarray(0,n),this.used);
      this.used+=n;
    }else{
      // Standalone readers and excess external input retain the original
      // controls. Never evict an earlier touch or grow the site memory.
      this.extra.push(b.slice(0,n));
    }
    this.count++;this.revision++;this.wordCount+=1+2*(patch.length/3);
  }
  unpack(b,start){
    let at=start,j=0;
    const mask=b[at++];
    for(let i=0;i<5;i++)if(mask&(1<<i)){
      const lanes=b[at++];
      this.patch[j++]=i;
      this.patch[j]=this.patch[j+1]=0;
      for(let k=0;k<8;k++)if(lanes&(1<<k))
        this.patch[j+(k>>2)]|=b[at++]<<(8*(k&3));
      j+=2;
    }
    if(b[at]!==at-start+1)throw Error('Damaged optical input');
    return this.patch.subarray(0,j);
  }
  // Walk controls in order only for a browser hand-off or inspection.
  *records(){
    for(let i=0;i<this.used;){
      const start=i,mask=this.journal[i++];
      for(let j=0;j<5;j++)if(mask&(1<<j)){
        let used=this.journal[i++];
        while(used){used&=used-1;i++;}
      }
      if(this.journal[i++]!==i-start)throw Error('Damaged gesture');
      yield this.journal.subarray(start,i);
    }
    yield* this.extra;
  }
  get changes(){return Array.from(this.records());}
  // A move replaces only the two child coordinates. Opening and
  // cancelling this branch preserves the camera's exact carrier bits.
  set(root,lo,hi,id){
    const [a,b]=read(root);
    if((a^lo)|(b^hi))change(root,a^lo,b^hi,id);
  }
  press(id,x,y,touch,rect,ms){
    if(read(this.grip)[1])return false;
    this.next[0]=x;this.next[1]=y;
    for(let i=0;i<2;i++)this.set(this.anchor[i],this.bits[2*i],this.bits[2*i+1],i+1);
    this.set(this.grip,id,touch?1:2,3);
    const r=Math.min(.455*rect.width,.30*rect.height);
    if(r)this.pulse((x-rect.left-.5*rect.width)/r,(.414*rect.height-y+rect.top)/r,ms);
    return true;
  }
  move(id,x,y,gain=.009){
    const [owner,mode]=read(this.grip);
    if(!mode || owner!==(id>>>0))return false;
    for(let i=0;i<2;i++)read(this.anchor[i],this.bits,2*i);
    const dx=x-this.next[0],dy=y-this.next[1];
    if(mode!==3){
      if(Math.hypot(dx,dy)<(mode===1?7:2))return false;
      this.set(this.grip,id,3,3);
    }
    // Always evaluate the endpoint from the original two angles.
    // No path integration or dependence on event coalescing.
    for(let i=0;i<2;i++)read(this.roots[i],this.bits,2*i);
    this.next[0]+=dx*gain;
    this.next[1]+=dy*gain;
    for(let i=0;i<2;i++){
      const [lo,hi]=read(this.roots[i]);
      this.set(this.delta[i],lo^this.bits[2*i],hi^this.bits[2*i+1],1);
    }
    return true;
  }
  release(id,accept=true){
    const [owner,mode]=read(this.grip);
    if(!mode || (id!==undefined && owner!==(id>>>0)))return false;
    if(mode===3 && accept){
      this.decode();
      this.next[0]=this.state[0];this.next[1]=this.state[1];
      this.commit(0,2);
    }
    for(let i=0;i<2;i++){
      this.set(this.delta[i],0,0,1);
      this.set(this.anchor[i],0,0,i+1);
    }
    this.set(this.grip,0,0,3);
    return true;
  }
  decode(){
    for(let i=0;i<5;i++)read(this.roots[i],this.words,i*2);
    if(read(this.grip)[1]===3)for(let i=0;i<2;i++){
      const [lo,hi]=read(this.delta[i]);
      this.words[2*i]^=lo;
      this.words[2*i+1]^=hi;
    }
    return this.state;
  }
  commit(offset,end){
    let n=0;
    for(let i=offset;i<end;i++){
      const [lo,hi]=read(this.roots[i]);
      const x=lo^this.bits[2*i],y=hi^this.bits[2*i+1];
      if(x||y){this.patch[n++]=i;this.patch[n++]=x;this.patch[n++]=y;}
    }
    if(!n)return;
    const patch=this.patch.subarray(0,n);
    this.apply(patch);
    this.append(patch);
  }
  apply(patch){
    for(let j=0;j<patch.length;j+=3){
      const i=patch[j];
      change(this.roots[i],patch[j+1],patch[j+2],i+1);
      read(this.roots[i],this.words,2*i);
    }
  }
  // Each input selects a subset of the five double words. Silent
  // intervals of any duration have no representation in this stream.
  pack(){
    const words=new Uint32Array(this.wordCount);
    let n=0;
    for(const bytes of this.records()){
      const p=this.unpack(bytes,0);
      const header=n++;
      for(let j=0;j<p.length;j+=3){
        words[header]|=1<<p[j];
        words[n++]=p[j+1];words[n++]=p[j+2];
      }
    }
    return words;
  }
  reopen(words){
    if(this.count)return false;
    const candidate=this.words.slice(),values=new Float64Array(candidate.buffer);
    if(!(words instanceof Uint32Array))return false;
    const patches=[];
    for(let n=0;n<words.length;){
      const mask=words[n++],p=[];
      if(!mask||mask>31||((mask&3)&&(mask&28)))return false;
      for(let i=0;i<5;i++)if(mask&(1<<i)){
        if(n+2>words.length)return false;
        if(!(words[n]|words[n+1]))return false;
        candidate[i*2]^=words[n];candidate[i*2+1]^=words[n+1];
        if(!Number.isFinite(values[i]))return false;
        p.push(i,words[n++],words[n++]);
      }
      patches.push(Uint32Array.from(p));
    }
    // A truncated last event must leave all earlier coordinates alone.
    for(const p of patches){this.apply(p);this.append(p);}
    return true;
  }
  rewind(){
    if(!this.count)return;
    let p;
    if(this.extra.length)p=this.unpack(this.extra.pop(),0);
    else{
      const start=this.used-this.journal[this.used-1];
      p=this.unpack(this.journal,start);
      this.used=start;
    }
    this.apply(p);
    this.count--;this.revision++;this.wordCount-=1+2*(p.length/3);
  }
  pulse(x,y,ms){
    this.next[2]=x;this.next[3]=y;this.next[4]=ms;
    this.commit(2,5);
  }
  turn(x,y){
    this.next[0]=x;this.next[1]=y;
    this.commit(0,2);
  }
  observe(ms,out){
    const v=this.decode();
    out[0]=v[2];out[1]=v[3];out[2]=Math.max(0,(ms-v[4])*.001);
  }
}

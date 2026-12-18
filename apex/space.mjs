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
  publishSource(id,bank,length){
    const root=this.sources[id-1], [start,size]=read(root);
    if(start || size || !length || bank<65536 || bank+length>28*65536)
      throw Error('Invalid site member');
    for(const other of this.sources){
      const [lo,n]=read(other);
      if(n && bank<lo+n && lo<bank+length)throw Error('Overlapping site members');
    }
    change(root,bank,length,id);
  }
  source(id,bank,length){
    const [start,size]=read(this.sources[id-1]);
    if(!size || bank!==start || length!==size)throw Error('Wrong site member');
    return new Uint8Array(this.memory.buffer,start,size);
  }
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
    this.changes=[];
    this.next=site.take(Float64Array,5);
    this.bits=new Uint32Array(this.next.buffer,this.next.byteOffset,10);
    this.journal=site.memory?site.take(Uint32Array,15360):null;
    this.used=0;
  }
  append(patch){
    // Only independent touches consume space. Preserve a longer history
    // beyond the first page, without bounding the user's gesture.
    if(this.journal && this.used+patch.length<=this.journal.length){
      const event=this.journal.subarray(this.used,this.used+patch.length);
      event.set(patch);
      this.used+=patch.length;
      this.changes.push(event);
    }else this.changes.push(patch);
  }
  decode(){
    for(let i=0;i<5;i++)read(this.roots[i],this.words,i*2);
    return this.state;
  }
  commit(offset,end){
    const delta=[];
    for(let i=offset;i<end;i++){
      const [lo,hi]=read(this.roots[i]);
      const x=lo^this.bits[2*i],y=hi^this.bits[2*i+1];
      if(x||y)delta.push(i,x,y);
    }
    if(!delta.length)return;
    const patch=Uint32Array.from(delta);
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
    let size=0;
    for(const p of this.changes)size+=1+2*(p.length/3);
    const words=new Uint32Array(size);
    let n=0;
    for(const p of this.changes){
      const header=n++;
      for(let j=0;j<p.length;j+=3){
        words[header]|=1<<p[j];
        words[n++]=p[j+1];words[n++]=p[j+2];
      }
    }
    return words;
  }
  reopen(words){
    if(this.changes.length)return false;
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
        if(!Number.isFinite(values[i]) || (i===1 && Math.abs(values[i])>1.6))return false;
        p.push(i,words[n++],words[n++]);
      }
      patches.push(Uint32Array.from(p));
    }
    // A truncated last event must leave all earlier coordinates alone.
    for(const p of patches){this.apply(p);this.append(p);}
    return true;
  }
  rewind(){
    const p=this.changes.pop();
    if(!p)return;
    this.apply(p);
    if(this.journal && p.buffer===this.journal.buffer)this.used-=p.length;
  }
  pulse(x,y,ms){
    this.next[2]=x;this.next[3]=y;this.next[4]=ms;
    this.commit(2,5);
  }
  turn(x,y){
    this.next[0]=x;this.next[1]=Math.max(-1.6,Math.min(1.6,y));
    this.commit(0,2);
  }
  observe(ms,out){
    const v=this.decode();
    out[0]=v[2];out[1]=v[3];out[2]=Math.max(0,(ms-v[4])*.001);
  }
}

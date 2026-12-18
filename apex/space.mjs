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
  constructor(){
    this.origin=n5RootInitU32(0,0,0x2652);
    this.aperture=mount(this.origin,1);
    this.paper=mount(this.origin,2);
    this.navigation=mount(this.paper,1);
    this.cursor=mount(this.paper,2);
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
    const camera=mount(site.aperture,1), wave=mount(site.aperture,2);
    this.state=new Float64Array([0,.43,0,0,-99000]);
    this.words=new Uint32Array(this.state.buffer);
    this.roots=Array.from(this.state,(_,i)=>mount(i<2?camera:wave,i+1,this.words[2*i],this.words[2*i+1]));
    this.changes=[];
    this.next=new Float64Array(5);
    this.bits=new Uint32Array(this.next.buffer);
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
    this.changes.push(patch);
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
    for(const p of patches){this.apply(p);this.changes.push(p);}
    return true;
  }
  rewind(){if(this.changes.length)this.apply(this.changes.pop());}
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

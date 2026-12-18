// The same address and circulation integral as the point program.
// A line shares its conserved eccentricity, longitude and flux. No
// position, vertex buffer or prior image is input to a subsequent sample.
const {sin,cos,sqrt,exp,min,max,floor,ceil,imul}=Math;
function noise(v){
  v=imul(v^(v>>>16),0x7feb352d);
  v=imul(v^(v>>>15),0x846ca68b);
  return ((v^(v>>>16))>>>8)/16777216;
}
const unit=x=>min(1,max(0,x));
export function radiance(image,port){
  const {width:w,height:h,data}=image;
  const [,,yaw,pitch,time,dpr,px,py,age]=port;
  const span=min(.91*w,.6*h),density=max(.25,min(3.5,span*span/(485000*dpr*dpr)));
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),ca=cos(-.23),sa=sin(-.23);
  const tau=2*Math.PI;
  data.fill(0);
  for(let line=0;line<768;line++){
    const cell=line%12,lng=(cell+.5)/12,hair=noise(line*401),r=noise(line+107);
    const gate=port[9+cell],stream=port[21+cell],e=.08+.905*r**1.32;
    const offset=time*(.34+.12*r)+gate*.75;
    const angle=tau*(lng+(hair-.5)*.046)+.92*e+.32*gate+.16*stream+time*.052+.025*((line/12|0)%4);
    const copper=.31+.36*sqrt(1-e)+.4*stream,hot=.062+.89*hair**6,gold=.6+stream;
    for(let i=0;i<1024;i++){
      const id=line*1024+i,arc=tau*(i+.55*noise(id))/1024,a=arc+offset;
      const radius=sqrt(.5+.5*e*cos(a)),lift=.32*e*sin(a)/radius;
      const bundle=sin(2*a+lng*tau+e),az=angle+.74*sin(a+e*.82)+.14*bundle;
      const u=radius*cos(az),v=radius*sin(az),x=cy*u-sy*v,y=sy*u+cy*v;
      const j=cp*y-sp*lift,X=ca*x-sa*j,Y=sa*x+ca*j;
      let z=sp*y+cp*lift,impulse=0;
      if(age>=0){
        const k=3.77/(3.85-z),dx=X*k-px,dy=Y*k-py,d=sqrt(dx*dx+dy*dy);
        impulse=exp(-3.5*age-25*(d-1.6*age)**2);
        z+=.145*impulse*cos(19*d-15*age);
      }
      const k=span*1.885/(3.85-z),cx=w*.5+X*k,cz=h*.414-Y*k;
      const near=unit(.49+z*.59),fleck=noise(id+71);
      const dot=max(1,dpr*(1.08+.86*near+1.75*fleck**31)),half=dot*.5;
      const marker=max(0,cos(3*arc+r*tau-.32*time))**26;
      const t=unit((copper+.325*sin(a+gate+.62)-.48)/.41),c=t*t*(3-2*t),b=.55+.43*bundle;
      const m=(hot+.38*marker+.92*impulse)*(.084+.916*near*near)*(.3+.7*fleck)*density;
      const l=fleck**72*(.084+.16*marker)*near;
      const red=((.016+.073*b)*(1-c)+(.86+.14*gold)*c)*m+.39*l;
      const green=((.079+.661*b)*(1-c)+(.175+.555*gold)*c)*m+.69*l;
      const blue=((.32+.68*b)*(1-c)+(.035+.285*gold)*c)*m+.95*l;
      const left=max(0,ceil(cx-half-.5)),right=min(w,ceil(cx+half-.5));
      const bottom=min(h,ceil(cz+half-.5));
      for(let row=max(0,ceil(cz-half-.5));row<bottom;row++){
        const dy=(row+.5-cz)/half;
        for(let col=left;col<right;col++){
          const dx=(col+.5-cx)/half;
          const s=515.1*max(0,1-dx*dx-dy*dy),p=4*(row*w+col);
          data[p]+=red*s;data[p+1]+=green*s;data[p+2]+=blue*s;
          data[p+3]=255;
        }
      }
    }
  }
}

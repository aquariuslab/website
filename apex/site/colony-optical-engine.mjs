var Xr=22500;var Zr=147456e4,Kr=16384,Ye=11;var or=8.4,Jr=1.6,Qr=.96,$r=1.6/Math.SQRT2,eo=[16,15,14,13,12],Cr=[.1285142150931625,.2930116187879621,.3727955411779278,.42238495341763227,.45445923647020203],kr=[.22,.16,.11,.07,.04],to=Cr[1],ro=.16414419125525798,Tr=1.198046575961994,oo=.22179155315900076,Ar=2.488033871712585,rr=3300,ao=.35,no=[.4363323129985824,.9599310885968813,1.7453292519943295,2.530727415391778,3.4033920413889427,4.4505895925855405,5.235987755982989],so=[.4122214708,.5363325363,.0514459929,.2119034982,.6806995451,.1073969566,.0883024619,.2817188376,.6299787005,.2104542553,.793617785,-.0040720468,1.9779984951,-2.428592205,.4505937099,.0259040371,.7827717662,-.808675766,4.076741661347994,-3.3077115904081933,.23096992872942793,-1.2684380040921763,2.6097574006633715,-.3413193963102196,-.004196086541837074,-.7034186144594495,1.7076147009309446,.9999999984505196,.3963377921737678,.21580375806075877,1.0000000088817607,-.10556134232365633,-.0638541747717059,1.0000000546724108,-.08948418209496574,-1.2914855378640917],io=0,lo=132,co=264,po=348,fo=360,uo=372,mo=384,vo=396,ho=408,xo=540,go=672,_o=684,bo=696,yo=707,wo=718,Po=729,So=740,Mo=745,Uo=752,ko=788,ar=820,To=0,Ao=1,Ro=2,Co=3,Fo=4,Lo=5,zo=6,Io=7,Oo=8,Go=9,Eo=10,Do=11,Bo=12,No=13,qo=14,Ho=15,Vo=16,jo=17,Wo=18,Yo=19,Xo=20,Zo=21,Ko=22,Jo=23,Qo=24,$o=0,ea=55,nr=68,xe=Array.from({length:12},(c,t)=>(t+2)%12*Math.PI*2/12);function ta(c){let t=c>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ue(c){let t=(c/(Math.PI*2)%1+1)%1;return Math.floor(t*147456e4)%147456e4}function We(c,t){let e=c%t;return e<0?e+t:e}function Rr(c,t,e){let o=Math.max(0,Math.min(1,(e-c)/(t-c)));return o*o*(3-2*o)}function Fr(){let c=new Float32Array(98304),t=[...kr,kr[1]],e=Math.PI*2;for(let o=0;o<6;o++){let u=t[o],f=o*16384;for(let P=0;P<16384;P++){let M=P/16384*e,z=M;for(let D=0;D<6;D++){let y=z+u*Math.sin(z)-M,U=1+u*Math.cos(z);z-=y/U}let Y=((z-M+Math.PI)%e+e)%e-Math.PI;c[f+P]=Y}}return c}function sr(c=32e3,t=4201){let e=Math.max(6e3,Math.min(96e3,Math.floor(c))),o=Math.max(240,Math.floor(e*.024)),u=Math.max(360,Math.floor(e*.044)),f=Math.max(2400,Math.floor(e*.612)),P=Math.max(2400,e-o-u-f),M=P+o+u+f,z=new ArrayBuffer(M*32),Y=new Uint32Array(z),D=new Float32Array(z),y=ta(t),U=Math.PI*2,Z=0,R=(h,V,m,a,i,l,S,x,I,_,k)=>{let O=Z*8,ee=m&3|(a&15)<<2|(i&7)<<6|(l&7)<<9;Y[O+0]=h%147456e4,Y[O+1]=V%147456e4,Y[O+2]=ee>>>0,D[O+3]=S,D[O+4]=x,D[O+5]=I,D[O+6]=_,D[O+7]=k,Z++};for(let h=0;h<P;h++){let V=h%12,m=h%5,a=Math.floor(h/12)%7,i=Ue(y()*U),l=Ue(y()*U),S=.0022+.0028*y();R(i,l,0,V,m,a,S,.14+.14*y(),y()*U,0,0)}for(let h=0;h<o;h++){let V=h%12,m=Math.floor(h/12)%7,a=Ue(y()*U),i=Ue(y()*U),l=.0026+.002*y();R(a,i,1,V,1,m,l,.12+.1*y(),y()*U,0,0)}for(let h=0;h<u;h++){let V=h%12,m=Math.floor(h/12)%7,a=y(),i=y()*U,l=.025+.055*Math.sqrt(y()),S=.0032+.0024*y();R(0,0,2,V,0,m,S,.24+.18*y(),i,l/.105,a)}for(let h=0;h<f;h++){let m=h%5,a=h%7,i=Ue(y()*U),l=Ue(y()*U),S=.0018+.0024*y();R(i,l,3,10,m,a,S,.14+.14*y(),y()*U,0,0)}return{particleBuffer:z,tableData:Fr(),nTotal:M,nFlow:P,nTwins:o,nChannels:u,nDetail:f}}var Ut=class{cosjm=[];dcos=[];wm=[];h=[];constructor(){let t=Math.PI*2;for(let e=0;e<7;e++){let o=2*e+1;this.h.push(o),this.wm.push(1/(o*o))}for(let e=0;e<12;e++){let o=[];for(let u=0;u<7;u++)o.push(Math.cos(t*(e-10)*u/12));this.cosjm.push(o)}for(let e=0;e<12;e++){let o=[];for(let u=0;u<7;u++)o.push(this.cosjm[e][u]-this.cosjm[(e+1)%12][u]);this.dcos.push(o)}}sinH(t,e){return Math.sin(Math.PI*2*We(t*(e-rr),22500)/22500)}cosH(t,e){return Math.cos(Math.PI*2*We(t*(e-rr),22500)/22500)}q(t,e){let o=new Float64Array(7);for(let u=0;u<7;u++)o[u]=this.wm[u]*this.sinH(this.h[u],t);for(let u=0;u<12;u++){let f=0;for(let P=0;P<7;P++)f+=this.cosjm[u][P]*o[P];e[u]=f/Tr}}flux(t,e,o){this.q(t,e);for(let u=0;u<12;u++)o[u]=Ar*(e[u]-e[(u+1)%12])}fluxIntegral(t,e){let o=Math.PI*2/30,u=new Float64Array(7);for(let f=0;f<7;f++)u[f]=this.wm[f]/(this.h[f]*o)*this.cosH(this.h[f],t);for(let f=0;f<12;f++){let P=0;for(let M=0;M<7;M++)P+=this.dcos[f][M]*u[M];e[f]=-(Ar/Tr)*P}}},ke=class{rm=new Ut;hostU=new Float32Array(ar);hostT=new Uint32Array(nr);qTmp=new Float64Array(12);flTmp=new Float64Array(12);fiTmp=new Float64Array(12);cx=new Float64Array(12);cy=new Float64Array(12);constructor(){for(let t=0;t<5;t++)this.hostU[So+t]=Cr[t];for(let t=0;t<7;t++)this.hostU[Mo+t]=no[t];for(let t=0;t<36;t++)this.hostU[Uo+t]=so[t];for(let t=0;t<11;t++){let e=t/10;this.hostU[bo+t]=.2+.8*Math.pow(e,1.2)*(1-.14*Math.pow(e,6)),this.hostU[yo+t]=.06+.94*Math.pow(e,1.75),this.hostU[wo+t]=.22+.78*Math.pow(e,1.2),this.hostU[Po+t]=.1+.9*e*e}}update(t){let e=Math.floor(t.simUnits),o=this.hostU,u=this.hostT,f=this.rm,P=t.telemetry.passHActive?1.18:1,M=Math.max(0,Math.min(2,t.telemetry.pulseIntensity??0)),z=Math.max(.35,Math.min(2.2,(t.telemetry.shellEnergy??1)*P+M*.45)),Y=t.telemetry.activePhase12Mask??4095,D=8.4*(1+t.explode*.22);for(let l=0;l<11;l++){let S=e-30*(10-l),x=We(S,22500);for(let k=0;k<5;k++)u[$o+k*11+l]=eo[k]*x%22500<<16>>>0;u[ea+l]=6*x%22500<<16>>>0,f.q(S,this.qTmp);for(let k=0;k<12;k++){let ee=Y>>k&1?1:.42;o[io+k*11+l]=.15*this.qTmp[k]*(1+M*.35),o[lo+k*11+l]=(1+.2*this.qTmp[k])*ee*z}let I=e-21*(10-l);f.flux(I,this.qTmp,this.flTmp),f.fluxIntegral(I,this.fiTmp);let _=Math.max(oo,1e-12);for(let k=0;k<12;k++)o[ho+k*11+l]=this.flTmp[k]/_*z,o[xo+k*11+l]=1.85/_*this.fiTmp[k]}for(let l=0;l<12;l++)for(let S=0;S<7;S++){let x=Math.sin(Math.PI*2*We(f.h[S]*(e-rr),22500)/22500);o[co+l*7+S]=Math.abs(f.cosjm[l][S]*x)}let y=0;for(let l=0;l<12;l++){let S=Math.cos(xe[l]),x=Math.sin(xe[l]);this.cx[l]=D*S,this.cy[l]=D*x,o[mo+l]=S,o[vo+l]=x;let I=t.camPos[0]-this.cx[l],_=t.camPos[1]-this.cy[l],k=Math.hypot(I,_);o[fo+l]=I/(k+1e-12),o[uo+l]=_/(k+1e-12),o[po+l]=Rr(.8,2.5,k)}for(let l=0;l<12;l++){let S=(l+1)%12,x=this.cx[S]-this.cx[l],I=this.cy[S]-this.cy[l],_=Math.hypot(x,I);l===0&&(y=_),o[go+l]=x/_,o[_o+l]=I/_}let U=Math.hypot(t.camPos[0]-this.cx[10],t.camPos[1]-this.cy[10],t.camPos[2]),Z=2*Math.PI*2*We(e,22500)/22500,R=t.detailWeight!==void 0?t.detailWeight:Rr(9.5,4,U),h=((t.timeSec-4.4+7.5)%15+15)%15-7.5,V=1+.28*Math.exp(-.5*(h/.35)*(h/.35))+M*.4,m=ko;o[m+To]=Z%(Math.PI*2),o[m+Ao]=R,o[m+Ro]=D,o[m+Co]=ao,o[m+Fo]=V,o[m+Lo]=1.1/Math.max(t.pxPerUnitAtZ1??1200,100),o[m+zo]=to,o[m+Io]=Math.sqrt(ro),o[m+Oo]=t.camPos[0],o[m+Go]=t.camPos[1],o[m+Eo]=t.camPos[2],o[m+Do]=R*.35,o[m+Bo]=this.cx[10],o[m+No]=this.cy[10];let a=1.6+.03,i=y-(1.6+.03);o[m+Ho]=a,o[m+qo]=Math.max(.1,i-a),o[m+Vo]=t.sapphireMorph,o[m+jo]=t.cutaway,o[m+Wo]=t.explode,o[m+Yo]=z,o[m+Xo]=M,o[m+Zo]=t.timeSec,o[m+Ko]=t.telemetry.offline?1:0,o[m+Jo]=Y,o[m+Qo]=t.vesselVisMask??4095}};var Lr=`
const TWO_PI: f32 = 6.283185307179586;
const PI_F: f32 = 3.141592653589793;
const MMOD: u32 = 1474560000u;
const TAB_DIV: u32 = 90000u;
const TAB_N: u32 = 16384u;
const RV: f32 = 1.60;
const HV: f32 = 0.96;
const TPS: f32 = 2.4;
const OSW: f32 = 0.5235987755982988;

const U_BSWIRL: u32 = 0u;
const U_BBRIGHT: u32 = 132u;
const U_STAB: u32 = 264u;
const U_SLABEXT: u32 = 348u;
const U_CAMDIRX: u32 = 360u;
const U_CAMDIRY: u32 = 372u;
const U_CN: u32 = 384u;
const U_SN: u32 = 396u;
const U_CHFN: u32 = 408u;
const U_CHDISP: u32 = 540u;
const U_CHTX: u32 = 672u;
const U_CHTY: u32 = 684u;
const U_RADT: u32 = 696u;
const U_LUMT: u32 = 707u;
const U_CHRADT: u32 = 718u;
const U_CHLUMT: u32 = 729u;
const U_SHELLA: u32 = 740u;
const U_HUE: u32 = 745u;
const U_OK: u32 = 752u;
const U_SCAL: u32 = 788u;

const S_LOOP2: u32 = 0u;
const S_DETAILW: u32 = 1u;
const S_RRING: u32 = 2u;
const S_TINTK: u32 = 3u;
const S_GLINT: u32 = 4u;
const S_CAPPX: u32 = 5u;
const S_TWINA: u32 = 6u;
const S_TWINSC: u32 = 7u;
const S_CAMX: u32 = 8u;
const S_CAMY: u32 = 9u;
const S_CAMZ: u32 = 10u;
const S_GIN: u32 = 11u;
const S_HEROCX: u32 = 12u;
const S_HEROCY: u32 = 13u;
const S_CHLSPAN: u32 = 14u;
const S_CHSSTART: u32 = 15u;
const S_SAPPHIRE_MORPH: u32 = 16u;
const S_CUTAWAY: u32 = 17u;
const S_EXPLODE: u32 = 18u;
const S_ENERGY: u32 = 19u;
const S_PULSE: u32 = 20u;
const S_TIME: u32 = 21u;
const S_OFFLINE: u32 = 22u;
const S_PHASE_MASK: u32 = 23u;
const S_VIS_MASK: u32 = 24u;

const T_MSTEP: u32 = 0u;
const T_LSTEP: u32 = 55u;

struct Particle {
    p0: u32,
    l0: u32,
    pmeta: u32,
    rad: f32,
    a: f32,
    b: f32,
    c: f32,
    d: f32,
};

struct Point {
    px: f32,
    py: f32,
    pz: f32,
    opac: f32,
    sx: f32,
    sy: f32,
    sz: f32,
    cr: f32,
    cg: f32,
    cb: f32,
};

@group(0) @binding(0) var<storage, read> mat_parts: array<Particle>;
@group(0) @binding(1) var<storage, read> mat_tab: array<f32>;
@group(0) @binding(2) var<storage, read> mat_U: array<f32>;
@group(0) @binding(3) var<storage, read> mat_T: array<u32>;
@group(0) @binding(4) var<storage, read_write> mat_out: array<Point>;

fn addmod(a: u32, b: u32) -> u32 {
    let s = a + b;
    return select(s, s - MMOD, s >= MMOD);
}

fn safe_pow(x: f32, y: f32) -> f32 {
    return select(pow(x, y), 0.0, x <= 0.0);
}

fn safe_pow3(v: vec3<f32>, y: f32) -> vec3<f32> {
    return vec3<f32>(safe_pow(v.x, y), safe_pow(v.y, y), safe_pow(v.z, y));
}

fn phase_cs(P: u32, row: u32) -> vec2<f32> {
    let idx = P / TAB_DIV;
    let rem = P - idx * TAB_DIV;
    let fr = f32(rem) * (1.0 / 90000.0);
    let g0 = mat_tab[row * TAB_N + idx];
    let g1 = mat_tab[row * TAB_N + ((idx + 1u) & (TAB_N - 1u))];
    let g = g0 + (g1 - g0) * fr;
    var turn = (f32(idx) + fr) * (1.0 / 16384.0);
    turn = select(turn, turn - 1.0, turn >= 0.5);
    let th = turn * TWO_PI + g;
    return vec2<f32>(cos(th), sin(th));
}

fn lattice_angle(L: u32) -> f32 {
    let s = select(i32(L), i32(L) - i32(MMOD), L >= (MMOD >> 1u));
    return f32(s) * (TWO_PI / 1474560000.0);
}

fn mul3_u(off: u32, v: vec3<f32>) -> vec3<f32> {
    return vec3<f32>(
        mat_U[off + 0u] * v.x + mat_U[off + 1u] * v.y + mat_U[off + 2u] * v.z,
        mat_U[off + 3u] * v.x + mat_U[off + 4u] * v.y + mat_U[off + 5u] * v.z,
        mat_U[off + 6u] * v.x + mat_U[off + 7u] * v.y + mat_U[off + 8u] * v.z
    );
}

fn pack_point(pos: vec3<f32>, opac: f32, side: vec3<f32>, col: vec3<f32>) -> Point {
    return Point(pos.x, pos.y, pos.z, opac, side.x, side.y, side.z, col.x, col.y, col.z);
}

// Project a cylindrical point inside the hexagonal alpha-Al2O3 crystal eigenmode lattice
fn sapphire_eigenmode(
    xl: f32,
    yl: f32,
    zl: f32,
    sidx: u32,
    tsec: f32,
    heroCenter: vec3<f32>,
    pulse: f32
) -> vec4<f32> {
    let r = sqrt(xl * xl + yl * yl) / RV;
    let ang = atan2(yl, xl);
    // Exact positive modulo for 6-fold hexagonal c-plane symmetry (WGSL % is truncated-sign!)
    let sector = PI_F / 3.0;
    let aPos = ang - floor(ang / sector) * sector;
    let hexScale = 1.0 / max(cos(aPos - PI_F / 6.0), 0.8660254);
    let rHex = clamp(r * 0.86, 0.0, 1.0) * (1.06 * hexScale);
    let twist = 0.28 * f32(sidx) + tsec * 0.35;
    let aHex = ang + 0.05 * sin(6.0 * ang + twist);
    let zSap = clamp(zl / HV, -1.0, 1.0) * 0.74;
    let fringe = 0.5 + 0.5 * cos(r * 18.0 - tsec * 2.2 + f32(sidx) * 1.1);
    let isAxial = select(0.0, 1.0, sidx == 0u);
    let rFinal = mix(rHex, r * 0.14, isAxial);
    let pLocal = vec3<f32>(
        rFinal * cos(aHex),
        rFinal * sin(aHex),
        zSap + 0.025 * sin(6.0 * aHex + tsec * 1.8) * (1.0 - isAxial)
    );
    let energyNode = mix(fringe, 1.35 + pulse * 0.5, isAxial);
    return vec4<f32>(heroCenter + pLocal, energyNode);
}

@compute @workgroup_size(64)
fn materialize(@builtin(global_invocation_id) gid: vec3<u32>) {
    let tid = gid.x;
    if (tid >= arrayLength(&mat_parts)) {
        return;
    }
    let p = mat_parts[tid];
    let kind = p.pmeta & 3u;
    let vessel = (p.pmeta >> 2u) & 15u;
    let sidx = (p.pmeta >> 6u) & 7u;
    let chan = (p.pmeta >> 9u) & 7u;

    let rr = mat_U[U_SCAL + S_RRING];
    let cam = vec3<f32>(mat_U[U_SCAL + S_CAMX], mat_U[U_SCAL + S_CAMY], mat_U[U_SCAL + S_CAMZ]);
    let detailW = mat_U[U_SCAL + S_DETAILW];
    let sapMorph = mat_U[U_SCAL + S_SAPPHIRE_MORPH];
    let cutaway = mat_U[U_SCAL + S_CUTAWAY];
    let explode = mat_U[U_SCAL + S_EXPLODE];
    let pulse = mat_U[U_SCAL + S_PULSE];
    let tsec = mat_U[U_SCAL + S_TIME];
    let offline = mat_U[U_SCAL + S_OFFLINE];
    let visMask = u32(mat_U[U_SCAL + S_VIS_MASK] + 0.5);
    let heroCenter = vec3<f32>(mat_U[U_SCAL + S_HEROCX], mat_U[U_SCAL + S_HEROCY], 0.0);

    // \xA77 Governor: cull invisible vessels (and non-hero vessels when fully in sapphire mode)
    let vesselVisible = ((visMask >> vessel) & 1u) != 0u;
    if (!vesselVisible || (sapMorph > 0.995 && vessel != 10u && kind != 3u)) {
        let zero_pt = pack_point(heroCenter, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            mat_out[tid * 11u + k] = zero_pt;
        }
        return;
    }

    if (kind == 3u && detailW <= 0.0) {
        let zero_pt = pack_point(heroCenter, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            mat_out[tid * 11u + k] = zero_pt;
        }
        return;
    }

    var pos: array<vec3<f32>, 11>;
    var col: array<vec3<f32>, 11>;
    var rad: array<f32, 11>;
    var opac: array<f32, 11>;

    let shellExp = 1.0 + explode * (0.08 * f32(sidx));
    let zExp = explode * (f32(i32(sidx) - 2) * 0.22);

    if (kind == 0u || kind == 3u) {
        let a = mat_U[U_SHELLA + sidx];
        let cn = mat_U[U_CN + vessel];
        let sn = mat_U[U_SN + vessel];
        let cdx = mat_U[U_CAMDIRX + vessel];
        let cdy = mat_U[U_CAMDIRY + vessel];
        let se = mat_U[U_SLABEXT + vessel];
        let tintw = mat_U[U_SCAL + S_TINTK] * mat_U[U_STAB + vessel * 7u + chan];
        let htarget = mat_U[U_HUE + chan];
        let shimmer = p.a * (0.85 + 0.15 * sin(mat_U[U_SCAL + S_LOOP2] + p.b));
        let mult = select(1.0, detailW, kind == 3u);

        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            let P = addmod(p.p0, mat_T[T_MSTEP + sidx * 11u + k]);
            let cs = phase_cs(P, sidx);
            let u = 0.5 - a * cs.x;
            let su = sqrt(max(u, 1e-6));
            let w = a * cs.y / su;
            let L = addmod(p.l0, mat_T[T_LSTEP + k]);
            let lam = lattice_angle(L) + mat_U[U_BSWIRL + vessel * 11u + k];
            let sl = sin(lam);
            let cl = cos(lam);
            let X = su * sl;
            let Y = su * cl;
            let xl = RV * X * shellExp;
            let yl = RV * Y * shellExp;
            let zl = HV * w + zExp;
            let vzh = 1.0 - 2.0 * u - w * w;
            let vx = (RV * TPS) * (X * w + OSW * Y);
            let vy = (RV * TPS) * (Y * w - OSW * X);
            let vz = (HV * TPS) * vzh;
            let speed = sqrt(vx * vx + vy * vy + vz * vz);
            let relx = xl * cn - yl * sn;
            let rely = xl * sn + yl * cn;
            var wPos = vec3<f32>(rr * cn + relx, rr * sn + rely, zl);

            let svz = tanh(6.2 * vzh);
            let pw = max(0.0, svz);
            let nw = max(0.0, -svz);
            let neu = 1.0 - abs(svz);
            // Exact denserender golden-amber inner core & cobalt-cyan outer shell
            let base = pw * vec3<f32>(1.00, 0.31, 0.018) * 2.35
                     + neu * vec3<f32>(0.76, 0.82, 0.90) * 0.16
                     + nw * vec3<f32>(0.015, 0.24, 1.00) * 1.24;

            var lms = mul3_u(U_OK, base);
            lms = safe_pow3(max(lms, vec3<f32>(0.0)), 1.0 / 3.0);
            let lab = mul3_u(U_OK + 9u, lms);
            let C0 = length(lab.yz);
            let h0 = atan2(lab.z, lab.y);
            var dh = htarget - h0 + PI_F;
            dh = dh - TWO_PI * floor(dh / TWO_PI) - PI_F;
            let drot = clamp(tintw * dh, -0.6981317007977318, 0.6981317007977318);
            let h1 = h0 + drot;
            let lab1 = vec3<f32>(lab.x, C0 * cos(h1), C0 * sin(h1));
            let lc = mul3_u(U_OK + 27u, lab1);
            var rgb = max(mul3_u(U_OK + 18u, lc * lc * lc), vec3<f32>(0.0));

            let speedn = clamp(speed / 2.2, 0.24, 2.35);
            let vzc = 0.15 + 0.85 * safe_pow(abs(svz), 1.12);
            let dp = abs(relx * cdx + rely * cdy) / RV;
            let inslab = exp(-(dp / 0.26) * (dp / 0.26));
            let sgain = se * (0.52 + 1.05 * inslab) + (1.0 - se) * 1.08;
            let sopac = se * (0.44 + 0.72 * inslab) + (1.0 - se) * 0.86;
            var inten = safe_pow(speedn, 1.40) * vzc * shimmer * mat_U[U_LUMT + k] * mat_U[U_BBRIGHT + vessel * 11u + k] * sgain;

            // Smooth morph to Sapphire alpha-Al2O3 532nm + birefringent eigenmodes
            var sapFade = 1.0;
            if (sapMorph > 0.001) {
                if (vessel == 10u || kind == 3u) {
                    let sEig = sapphire_eigenmode(xl, yl, zl, sidx, tsec, heroCenter, pulse);
                    wPos = mix(wPos, sEig.xyz, sapMorph);
                    // 532nm emerald-cyan axial laser + cool sapphire blue + amber dark-port nodes
                    let isAx = select(0.0, 1.0, sidx == 0u);
                    let sapCol = mix(
                        mix(vec3<f32>(0.04, 0.42, 1.00) * 1.45, vec3<f32>(0.08, 0.96, 0.62) * 2.1, sEig.w),
                        vec3<f32>(0.42, 1.00, 0.74) * 3.4,
                        isAx
                    ) + pw * vec3<f32>(1.0, 0.62, 0.16) * 0.55;
                    rgb = mix(rgb, sapCol, sapMorph);
                    inten = mix(inten, inten * (0.85 + 0.65 * sEig.w), sapMorph);
                } else {
                    sapFade = 1.0 - smoothstep(0.0, 0.72, sapMorph);
                }
            }

            // Subtle offline local-softspace amber-gold warmth shift when network airgapped
            if (offline > 0.5) {
                rgb = mix(rgb, rgb * vec3<f32>(1.08, 0.98, 0.88), 0.28);
            }

            // Analytic meridian/equatorial cutaway clipping for hero vessel
            var cutAlpha = 1.0;
            if (cutaway > 0.01 && (vessel == 10u || kind == 3u)) {
                let loc = wPos - heroCenter;
                let cutPlane = mix(1.85, -0.05, cutaway);
                if (loc.y < -cutPlane && loc.z > -0.15) {
                    cutAlpha = 0.0;
                }
            }

            pos[k] = wPos;
            col[k] = rgb * (inten * mult * sapFade * cutAlpha * (1.0 + pulse * 0.45));
            opac[k] = clamp((0.52 * pw + 0.18 * nw + 0.20 * neu) * sopac, 0.06, 0.72) * mult * sapFade * cutAlpha;
            rad[k] = p.rad * mat_U[U_RADT + k] * (1.14 * pw + 0.72 * nw + 0.82 * neu) * mix(1.0, 0.82, sapMorph);
        }
    } else if (kind == 1u) {
        let a = mat_U[U_SCAL + S_TWINA];
        let sc = mat_U[U_SCAL + S_TWINSC];
        let cn = mat_U[U_CN + vessel];
        let sn = mat_U[U_SN + vessel];
        let sapFade = select(1.0 - smoothstep(0.0, 0.7, sapMorph), 1.0, vessel == 10u);
        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            let P = addmod(p.p0, mat_T[T_MSTEP + 11u + k]);
            let cs = phase_cs(P, 5u);
            let da = sqrt(max(0.25 - (a * cs.x) * (a * cs.x), 1e-6));
            let u = sc * (1.0 - 2.0 * a * cs.x) / (2.0 * da);
            let w = a * cs.y / sqrt(max(da * (da + sc), 1e-6));
            let su = sqrt(max(u, 1e-6));
            let L = addmod(p.l0, mat_T[T_LSTEP + k]);
            let lam = lattice_angle(L) + mat_U[U_BSWIRL + vessel * 11u + k];
            let xl = RV * su * sin(lam);
            let yl = RV * su * cos(lam);
            let zl = HV * w;
            var wPos = vec3<f32>(rr * cn + xl * cn - yl * sn, rr * sn + xl * sn + yl * cn, zl);
            let vzh = 1.0 - 2.0 * u - w * w;
            let st = tanh(3.2 * vzh);
            var base = max(0.0, st) * vec3<f32>(1.00, 0.82, 0.52)
                     + (1.0 - abs(st)) * vec3<f32>(0.90, 0.95, 1.00)
                     + max(0.0, -st) * vec3<f32>(0.52, 0.80, 1.00);
            if (sapMorph > 0.001 && vessel == 10u) {
                let sEig = sapphire_eigenmode(xl, yl, zl, 0u, tsec, heroCenter, pulse);
                wPos = mix(wPos, sEig.xyz, sapMorph);
                base = mix(base, vec3<f32>(0.55, 1.0, 0.82) * 1.9, sapMorph);
            }
            let pulseG = 0.55 + 1.40 * exp(-(cs.x / 0.16) * (cs.x / 0.16)) + pulse * 0.45;
            pos[k] = wPos;
            // Per Opus visual review: twins are sparse delicate sparks (0.45x opacity), never dominant
            col[k] = base * (0.72 * pulseG * mat_U[U_LUMT + k] * mat_U[U_BBRIGHT + vessel * 11u + k] * sapFade);
            rad[k] = p.rad * mat_U[U_RADT + k];
            opac[k] = 0.19 * sapFade;
        }
    } else {
        // Inter-vessel optical coupling channels (fade out smoothly in sapphire mode)
        let sapFade = 1.0 - smoothstep(0.0, 0.55, sapMorph);
        let c = vessel;
        let p0v = rr * vec2<f32>(mat_U[U_CN + c], mat_U[U_SN + c]);
        let tg = vec2<f32>(mat_U[U_CHTX + c], mat_U[U_CHTY + c]);
        let ro = vec2<f32>(tg.y, -tg.x);
        let lspan = mat_U[U_SCAL + S_CHLSPAN];
        let sstart = mat_U[U_SCAL + S_CHSSTART];
        let pois = 0.45 + 0.55 * (1.0 - p.c * p.c);
        let glint = mat_U[U_SCAL + S_GLINT];
        var upos: array<f32, 11>;
        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            let v = p.d + mat_U[U_CHDISP + c * 11u + k] * pois / max(lspan, 0.1);
            upos[k] = v - floor(v);
        }
        let uhead = upos[10];
        var wrapped = false;
        for (var k: u32 = 0u; k < 10u; k = k + 1u) {
            if (abs(upos[k + 1u] - upos[k]) > 0.35) {
                wrapped = true;
            }
        }
        let wrapMul = select(1.0, 0.0, wrapped);
        for (var k: u32 = 0u; k < 11u; k = k + 1u) {
            var du = upos[k] - uhead + 0.5;
            du = du - floor(du) - 0.5;
            let uu = clamp(uhead + du, 0.0, 1.0);
            let salong = sstart + uu * lspan;
            let ang = p.b + 1.4 * uu;
            let rrad = p.c * 0.105;
            let xy = p0v + tg * salong + ro * (rrad * cos(ang));
            pos[k] = vec3<f32>(xy.x, xy.y, rrad * sin(ang));
            let fn_v = mat_U[U_CHFN + c * 11u + k];
            let mag = abs(fn_v);
            let wp = 0.5 * (1.0 + tanh(12.0 * fn_v));
            let base = wp * vec3<f32>(1.00, 0.44, 0.045) * 1.90 + (1.0 - wp) * vec3<f32>(0.07, 0.50, 1.00) * 2.10;
            let edge = safe_pow(max(sin(PI_F * uu), 0.0), 0.72);
            let inten = (0.16 + 7.20 * safe_pow(mag, 1.32)) * edge * mat_U[U_CHLUMT + k] * p.a * glint * sapFade * wrapMul;
            col[k] = base * inten;
            rad[k] = p.rad * mat_U[U_CHRADT + k] * (0.44 + 1.25 * mag);
            opac[k] = clamp((0.28 + 0.60 * safe_pow(mag, 0.85)) * edge, 0.0, 0.88) * sapFade * wrapMul;
        }
    }

    var side: array<vec3<f32>, 11>;
    var hw: array<f32, 11>;
    var maxratio: f32 = 1.0;
    let capWorldPerM = mat_U[U_SCAL + S_CAPPX];
    for (var k: u32 = 0u; k < 11u; k = k + 1u) {
        var tg: vec3<f32>;
        if (k == 0u) {
            tg = pos[1] - pos[0];
        } else if (k == 10u) {
            tg = pos[10] - pos[9];
        } else {
            tg = pos[k + 1u] - pos[k - 1u];
        }
        tg = tg / (length(tg) + 1e-9);
        let tocam = cam - pos[k];
        let sd = cross(tg, tocam);
        side[k] = sd / (length(sd) + 1e-9);
        hw[k] = rad[k] * 1.45;
        if (capWorldPerM > 0.0) {
            let lim = capWorldPerM * length(tocam);
            maxratio = max(maxratio, hw[k] / max(lim, 1e-12));
        }
    }
    for (var k: u32 = 0u; k < 11u; k = k + 1u) {
        mat_out[tid * 11u + k] = pack_point(pos[k], opac[k], side[k] * (hw[k] / maxratio), col[k]);
    }
}
`;var Te=`
struct FrameU {
  camPos: vec4<f32>,            //   0  xyz, timeSec
  right:  vec4<f32>,            //  16  xyz, 1/tanHalfX
  up:     vec4<f32>,            //  32  xyz, 1/tanHalfY
  fwd:    vec4<f32>,            //  48  xyz, pxPerUnitAtZ1 = 0.5 * heightPx * up.w
  dims:   vec4<f32>,            //  64  widthPx, heightPx, near, far
  optic:  vec4<f32>,            //  80  sapphireMorph, cutaway (eased), explode, pulse
  grade:  vec4<f32>,            //  96  exposure, ribbonGain, bloomIntensity, vignette
  hero:   vec4<f32>,            // 112  heroX, heroY, rRing, offline
  vessel: array<vec4<f32>, 12>, // 128  centre xyz, ground-light intensity
  chanA:  array<vec4<f32>, 12>, // 320  mid xy, intensity, code
  chanB:  array<vec4<f32>, 12>, // 512  tangent xy, activeBit, projected screen radius px (0 = unknown, <0 = culled)
  rigR:   vec4<f32>,            // 704  rig right (unit), keyGain
  rigU:   vec4<f32>,            // 720  rig up (unit), envGain
  rigB:   vec4<f32>,            // 736  rig back = toward camera (unit), overheadGain
  lamp:   vec4<f32>,            // 752  backlight world xyz, glareGain
  cut:    vec4<f32>,            // 768  section normal xyz (unit, points into the removed side), offset s
  lens:   vec4<f32>,            // 784  cocPxPerUnit, focusDist, maxCocPx, sheetGain
  sap:    vec4<f32>,            // 800  polarizerAngle, bertrandF, laserGain, prismScale
  tone:   vec4<f32>,            // 816  saturation, filmSlope, displayP3 (0|1), ditherLsb
  misc:   vec4<f32>,            // 832  vesselVisMask (12-bit as f32), bloomThreshold, bloomKnee, groundGain
};
`,zr=`
fn oe_section_eval(wp: vec3<f32>, z: f32, cut: vec4<f32>, hero: vec3<f32>,
                   pxPerUnitAtZ1: f32, cutaway: f32, sheetGain: f32) -> vec2<f32> {
  if (cutaway <= 0.0) {
    return vec2<f32>(1.0, 0.0);
  }
  let q = wp - hero;
  // the section only removes the hero vessel; neighbours are never cut
  let inHero = 1.0 - smoothstep(1.70, 1.95, length(q.xy));
  let d = dot(q, cut.xyz) - cut.w;
  let w = max(z, 1e-3) / max(pxPerUnitAtZ1, 1e-3); // world units per pixel at this depth
  let keep = 1.0 - smoothstep(-w, w, d);
  // PIV laser light-sheet: filaments crossing the section plane are lit by it
  let sheet = exp(-(d / 0.032) * (d / 0.032)) * cutaway * sheetGain;
  return vec2<f32>(mix(1.0, keep, inHero), sheet * inHero * keep);
}
`;var Ir=`
const PI_F: f32 = 3.141592653589793;
const TWO_PI: f32 = 6.283185307179586;

struct Point {
    px: f32,
    py: f32,
    pz: f32,
    opac: f32,
    sx: f32,
    sy: f32,
    sz: f32,
    cr: f32,
    cg: f32,
    cb: f32,
};

${Te}
${zr}

@group(0) @binding(0) var<storage, read> rib_pts: array<Point>;
@group(0) @binding(1) var<uniform> rib_cu: FrameU;

struct RibbonV {
    @builtin(position) position: vec4<f32>,
    @location(0) rel: vec3<f32>,
    @location(1) col: vec4<f32>,
    @location(2) @interpolate(linear, center) d: f32,
    @location(3) @interpolate(linear, center) w: f32,
    @location(4) @interpolate(linear, center) a: f32,
    @location(5) wp: vec3<f32>,
    @location(6) viewZ: f32,
};

fn ribbon_cov(d: f32, w: f32, a: f32) -> f32 {
    return smoothstep(-a, a, d + w) - smoothstep(-a, a, d - w);
}

@vertex
fn ribbon_vs(@builtin(vertex_index) vid: u32, @builtin(instance_index) iid: u32) -> RibbonV {
    let k = vid >> 1u;
    let sgn = select(-1.0, 1.0, (vid & 1u) != 0u);
    let p = rib_pts[iid * 11u + k];
    let c = vec3<f32>(p.px, p.py, p.pz);
    let sd = vec3<f32>(p.sx, p.sy, p.sz);
    let hwm = length(sd);
    let relc = c - rib_cu.camPos.xyz;
    let zv = dot(relc, rib_cu.fwd.xyz);
    let pxPerM = rib_cu.fwd.w / max(abs(zv), 0.04);
    let wpx = min(hwm * pxPerM, 1.10);
    let dir = select(vec3<f32>(0.0), sd / hwm, hwm > 0.0);
    let ka = 0.62;
    let we = wpx + ka;
    let rel = relc + dir * (sgn * we / max(pxPerM, 1e-4));
    let wp = rib_cu.camPos.xyz + rel;
    let xv = dot(rel, rib_cu.right.xyz);
    let yv = dot(rel, rib_cu.up.xyz);
    let z2 = dot(rel, rib_cu.fwd.xyz);
    let n = rib_cu.dims.z;
    let f = rib_cu.dims.w;
    var o: RibbonV;
    var pos4 = vec4<f32>(xv * rib_cu.right.w, yv * rib_cu.up.w, (z2 - n) * f / (f - n), z2);
    if (hwm <= 0.0 || p.opac <= 0.001 || z2 <= n) {
        pos4 = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    }
    o.position = pos4;
    o.rel = rel;
    o.col = vec4<f32>(p.cr, p.cg, p.cb, p.opac);
    o.d = sgn * we;
    o.w = wpx;
    o.a = ka;
    o.wp = wp;
    o.viewZ = max(z2, 0.01);
    return o;
}

@fragment
fn ribbon_fs(in: RibbonV) -> @location(0) vec4<f32> {
    let cov = ribbon_cov(in.d, in.w, in.a);
    let fade = smoothstep(0.10, 0.45, length(in.rel));
    let sec = oe_section_eval(
        in.wp,
        in.viewZ,
        rib_cu.cut,
        vec3<f32>(rib_cu.hero.xy, 0.0),
        rib_cu.fwd.w,
        rib_cu.optic.y,
        rib_cu.lens.w
    );
    let a = in.col.a * fade * cov * sec.x;
    if (a <= 0.0005) {
        discard;
    }
    let rgb = in.col.rgb * (rib_cu.grade.y * fade) * (1.0 + sec.y);
    return vec4<f32>(rgb, a);
}

@vertex
fn core_ring_vs(@builtin(vertex_index) vid: u32, @builtin(instance_index) iid: u32) -> RibbonV {
    let segs: u32 = 96u;
    let vessel = iid / segs;
    let seg = iid % segs;
    let k = vid >> 1u;
    let sgn = select(-1.0, 1.0, (vid & 1u) != 0u);
    let sapMorph = rib_cu.optic.x;
    let pulse = rib_cu.optic.w;
    let a0 = TWO_PI * f32(seg + k) / f32(segs);
    let rad = 1.60 / 1.4142135623730951;

    let vc = rib_cu.vessel[vessel].xyz;
    let pos = vec3<f32>(vc.x + rad * cos(a0), vc.y + rad * sin(a0), vc.z);
    let tg = vec3<f32>(-sin(a0), cos(a0), 0.0);
    let relc = pos - rib_cu.camPos.xyz;
    let tocam = -relc;
    let sd = normalize(cross(tg, tocam));
    let zv = dot(relc, rib_cu.fwd.xyz);
    let pxPerM = rib_cu.fwd.w / max(abs(zv), 0.04);
    let hwm = 0.0046;
    let wWorldPx = hwm * pxPerM;
    let wDrawnPx = max(wWorldPx, 0.65);
    let energyScale = wWorldPx / wDrawnPx;
    let ka = 0.72;
    let we = wDrawnPx + ka;
    let rel = relc + sd * (sgn * we / max(pxPerM, 1e-4));
    let wp = rib_cu.camPos.xyz + rel;
    let xv = dot(rel, rib_cu.right.xyz);
    let yv = dot(rel, rib_cu.up.xyz);
    let z2 = dot(rel, rib_cu.fwd.xyz);
    let n = rib_cu.dims.z;
    let f = rib_cu.dims.w;

    let visMask = u32(rib_cu.misc.x + 0.5);
    let vOn = ((visMask >> vessel) & 1u) != 0u;
    let vis = select(0.0, 1.0 - smoothstep(0.0, 0.5, sapMorph), vOn);
    let waterCol = vec3<f32>(1.00, 0.78, 0.56) * (3.6 + pulse * 1.4) * energyScale;

    var o: RibbonV;
    var pos4 = vec4<f32>(xv * rib_cu.right.w, yv * rib_cu.up.w, (z2 - n) * f / (f - n), z2);
    if (vis <= 0.005 || z2 <= n) {
        pos4 = vec4<f32>(0.0, 0.0, -2.0, 1.0);
    }
    o.position = pos4;
    o.rel = rel;
    o.col = vec4<f32>(waterCol * vis, 0.98 * vis);
    o.d = sgn * we;
    o.w = wDrawnPx;
    o.a = ka;
    o.wp = wp;
    o.viewZ = max(z2, 0.01);
    return o;
}

@fragment
fn core_ring_fs(in: RibbonV) -> @location(0) vec4<f32> {
    let cov = ribbon_cov(in.d, in.w, in.a);
    let coreGlow = exp(-(in.d * in.d) / max(in.w * in.w * 2.4 + 2.4, 1.0));
    let sec = oe_section_eval(
        in.wp,
        in.viewZ,
        rib_cu.cut,
        vec3<f32>(rib_cu.hero.xy, 0.0),
        rib_cu.fwd.w,
        rib_cu.optic.y,
        rib_cu.lens.w
    );
    let a = clamp(cov + coreGlow * 0.42, 0.0, 1.0) * in.col.a * sec.x;
    if (a <= 0.0005) {
        discard;
    }
    return vec4<f32>(in.col.rgb * (cov * 0.95 + coreGlow * 0.34) * sec.x, a);
}
`;var Or=`
const PI_F: f32 = 3.141592653589793;
const TWO_PI: f32 = 6.283185307179586;

struct ColonyU {
    dims: vec4<f32>,    // width, height, timeSec, theme (0=light, 1=dark)
    morph: vec4<f32>,   // prevIdx, nextIdx, blend (0..1), pulse
    pointer: vec4<f32>, // ptrX (-1..1), ptrY (-1..1), loupeActive (0..1), reducedMotion
};

struct FsV {
    @builtin(position) position: vec4<f32>,
    @location(0) uv: vec2<f32>,
};

@vertex
fn fs_vs(@builtin(vertex_index) vid: u32) -> FsV {
    let p = vec2<f32>(f32((vid << 1u) & 2u), f32(vid & 2u));
    var o: FsV;
    o.position = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);
    o.uv = vec2<f32>(p.x, 1.0 - p.y);
    return o;
}

@group(0) @binding(0) var<uniform> u: ColonyU;

fn rot2(p: vec2<f32>, a: f32) -> vec2<f32> {
    let c = cos(a);
    let s = sin(a);
    return vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);
}

fn sd_segment(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 {
    let pa = p - a;
    let ba = b - a;
    let h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
}

fn stroke_w(d: f32, w: f32, px: f32) -> f32 {
    // Razor-crisp line with 0.35px ink-spread edge feather
    let spread = px * 0.85;
    return 1.0 - smoothstep(w - spread, w + spread, abs(d));
}

fn hash12(p: vec2<f32>) -> f32 {
    var p3 = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);
    p3 = p3 + vec3<f32>(dot(p3, p3.yzx + vec3<f32>(33.33)));
    return fract((p3.x + p3.y) * p3.z);
}

// Arc-length pen-plotter reveal mask: progress in [0..1] draws cleanly around [0..2pi]
fn plot_reveal(ang: f32, progress: f32, px: f32) -> f32 {
    if (progress >= 0.999) { return 1.0; }
    if (progress <= 0.001) { return 0.0; }
    let normA = fract((ang + PI_F) / TWO_PI);
    return 1.0 - smoothstep(progress - 0.015, progress + 0.015, normA);
}

// Returns vec2(inkDensity D, accentCoverage A) for Beer-Lambert ink accumulation
fn prim_colony(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    let r = length(p);
    let ang = atan2(p.y, p.x);
    let rev = plot_reveal(ang, prog, px);
    var d = 0.0;
    var acc = 0.0;

    d = d + stroke_w(r - 0.60, 0.0036, px) * 0.95 * rev;
    d = d + stroke_w(r - 0.44, 0.0018, px) * 0.40 * rev;
    // Open C-arc (\u1455.)
    let openArc = smoothstep(0.32, 0.42, abs(ang));
    d = d + stroke_w(r - 0.34, 0.0105, px) * 1.45 * openArc * rev;
    // Single vermilion contraction dot (.)
    let dotPos = vec2<f32>(0.24, 0.0);
    let dDot = length(p - dotPos) - 0.042 * smoothstep(0.55, 1.0, prog);
    acc = max(acc, 1.0 - smoothstep(-px, px, dDot));

    for (var i: i32 = 0; i < 6; i = i + 1) {
        let a = f32(i) * (PI_F / 3.0) + t * 0.08;
        let q = rot2(p, a);
        let chord = stroke_w(length(q - vec2<f32>(0.22, 0.0)) - 0.39, 0.0016, px) * smoothstep(0.62, 0.58, r);
        d = d + chord * 0.32 * rev;
    }
    return vec2<f32>(d, acc);
}

fn prim_softspace(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let cL = vec2<f32>(-0.24, 0.0);
    let cR = vec2<f32>(0.24, 0.0);
    let rL = length(p - cL);
    let rR = length(p - cR);
    let revL = plot_reveal(atan2(p.y, p.x - cL.x), prog, px);
    let revR = plot_reveal(-atan2(p.y, p.x - cR.x), prog, px);

    for (var i: i32 = 0; i < 5; i = i + 1) {
        let rad = 0.13 + f32(i) * 0.062;
        let ph = sin(atan2(p.y, p.x - cL.x) * 3.0 - t * 0.7 + f32(i)) * 0.007;
        let ph2 = sin(atan2(p.y, p.x - cR.x) * 3.0 + t * 0.7 + f32(i)) * 0.007;
        d = d + stroke_w(rL - rad + ph, 0.0024, px) * (0.95 - f32(i) * 0.12) * revL;
        d = d + stroke_w(rR - rad + ph2, 0.0024, px) * (0.95 - f32(i) * 0.12) * revR;
    }
    // Boundary cut line x = 0
    let ySpan = 0.56 * prog;
    d = d + stroke_w(sd_segment(p, vec2<f32>(0.0, -ySpan), vec2<f32>(0.0, ySpan)), 0.0032, px) * 0.9;
    // Single vermilion index bead on the reversible lemniscate
    let ph = t * 0.8 + 0.4;
    let denom = 1.0 + sin(ph) * sin(ph);
    let bead = vec2<f32>(0.42 * cos(ph) / denom, 0.42 * sin(ph) * cos(ph) / denom);
    acc = max(acc, (1.0 - smoothstep(-px, px, length(p - bead) - 0.024)) * smoothstep(0.5, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn prim_denserender(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let r = length(p);
    let ang = atan2(p.y, p.x);
    let rev = plot_reveal(ang, prog, px);
    for (var k: i32 = 0; k < 5; k = k + 1) {
        let off = f32(k) * (TWO_PI / 5.0);
        let targetR = 0.36 + 0.17 * cos(3.0 * (ang + t * 0.14) + off);
        let s = stroke_w(r - targetR, select(0.0024, 0.0034, k == 0), px) * rev;
        d = d + s * 0.88;
    }
    d = d + stroke_w(r - 0.53, 0.0018, px) * 0.35 * rev;
    d = d + stroke_w(r - 0.19, 0.0018, px) * 0.35 * rev;
    // Single vermilion Z_M x Z_M phase index point on the (3,5) knot
    let aMark = fract(t * 0.08 + 0.12) * TWO_PI - PI_F;
    let rMark = 0.36 + 0.17 * cos(3.0 * (aMark + t * 0.14));
    let mPos = vec2<f32>(cos(aMark), sin(aMark)) * rMark;
    acc = max(acc, (1.0 - smoothstep(-px, px, length(p - mPos) - 0.024)) * smoothstep(0.45, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn prim_minefield(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let r = length(p);
    let ang = atan2(p.y, p.x);
    let rev = plot_reveal(ang, prog, px);
    for (var m: i32 = 0; m < 7; m = m + 1) {
        let baseR = 0.16 + f32(m) * 0.064;
        let freq = f32(6 + m * 2);
        let wave = 0.022 * sin(freq * ang + t * (0.35 - f32(m) * 0.03) * select(-1.0, 1.0, (m & 1) == 0));
        d = d + stroke_w(r - (baseR + wave), 0.0022, px) * 0.72 * rev;
    }
    let needle = rot2(vec2<f32>(0.56 * prog, 0.0), t * 0.24 + 0.5);
    d = d + stroke_w(sd_segment(p, vec2<f32>(0.0), needle), 0.0026, px) * 0.85;
    acc = max(acc, (1.0 - smoothstep(-px, px, length(p - needle) - 0.022)) * smoothstep(0.5, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn prim_particleaccelerator(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let r = length(p);
    let ang = atan2(p.y, p.x);
    let rev = plot_reveal(ang, prog, px);
    d = d + stroke_w(r - 0.44, 0.0032, px) * 0.88 * rev;
    d = d + stroke_w(r - 0.22, 0.0020, px) * 0.48 * rev;
    for (var i: i32 = 0; i < 8; i = i + 1) {
        let a = f32(i) * (TWO_PI / 8.0) + t * 0.16;
        let node = vec2<f32>(cos(a), sin(a)) * 0.44;
        let nextA = f32((i + 3) % 8) * (TWO_PI / 8.0) + t * 0.16;
        let nextNode = vec2<f32>(cos(nextA), sin(nextA)) * 0.44;
        let endP = mix(node, nextNode, prog);
        d = d + stroke_w(sd_segment(p, node, endP), 0.0018, px) * 0.52;
        let dN = length(p - node) - 0.026;
        if (i == 0) {
            acc = max(acc, (1.0 - smoothstep(-px, px, dN)) * smoothstep(0.4, 1.0, prog));
        } else {
            d = d + stroke_w(dN, 0.0032, px) * 0.92 * smoothstep(0.2, 0.9, prog);
        }
    }
    return vec2<f32>(d, acc);
}

fn prim_frac(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let q = rot2(p, t * 0.10 + 0.18);
    let rev = plot_reveal(atan2(q.y, q.x), prog, px);
    let s1 = 0.42;
    let s2 = 0.21;
    let boxOuter = max(abs(q.x), abs(q.y)) - s1;
    let boxInner = max(abs(q.x), abs(q.y)) - s2;
    d = d + stroke_w(boxOuter, 0.0036, px) * 0.95 * rev;
    d = d + stroke_w(boxInner, 0.0028, px) * 0.82 * rev;

    for (var i: i32 = 0; i < 4; i = i + 1) {
        let sx = select(-1.0, 1.0, (i & 1) != 0);
        let sy = select(-1.0, 1.0, (i & 2) != 0);
        let a = vec2<f32>(sx * s2, sy * s2);
        let b = mix(a, vec2<f32>(sx * s1, sy * s1), prog);
        d = d + stroke_w(sd_segment(q, a, b), 0.0024, px) * 0.72;
    }
    let g = abs(fract((q + s2) / (s2 * 0.5)) - 0.5) * (s2 * 0.5);
    let inInner = step(max(abs(q.x), abs(q.y)), s2);
    d = d + stroke_w(min(g.x, g.y), 0.0016, px) * inInner * 0.42 * rev;
    let cur = vec2<f32>(cos(t * 0.8) * 0.12, sin(t * 1.2) * 0.12);
    acc = max(acc, (1.0 - smoothstep(-px, px, length(q - cur) - 0.022)) * smoothstep(0.5, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn prim_pricklypair(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let f = 0.28;
    let r1 = length(p - vec2<f32>(-f, 0.0));
    let r2 = length(p - vec2<f32>(f, 0.0));
    let tau = log(max(r1, 1e-4) / max(r2, 1e-4));
    let sigma = atan2(p.y, p.x - f) - atan2(p.y, p.x + f);
    let mask = smoothstep(0.64, 0.56, length(p)) * plot_reveal(atan2(p.y, p.x), prog, px);

    let fTau = abs(fract(tau * 1.45 + t * 0.10) - 0.5) / 1.45;
    let fSig = abs(fract(sigma * 1.90 / PI_F) - 0.5) / 1.90;
    d = d + stroke_w(fTau, 0.009, px * 2.2) * mask * 0.72;
    d = d + stroke_w(fSig, 0.011, px * 2.2) * mask * 0.48;
    let ySpan = 0.56 * prog;
    d = d + stroke_w(sd_segment(p, vec2<f32>(0.0, -ySpan), vec2<f32>(0.0, ySpan)), 0.0032, px) * 0.90;
    // Single vermilion boundary checkpoint on cut origin
    acc = max(acc, (1.0 - smoothstep(-px, px, length(p) - 0.024)) * smoothstep(0.45, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn prim_httpc(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let r = length(p);
    let ang = atan2(p.y, p.x);
    let rev = plot_reveal(ang, prog, px);
    d = d + stroke_w(r - 0.54, 0.0036, px) * 0.92 * rev;
    d = d + stroke_w(r - 0.34, 0.0036, px) * 0.92 * rev;
    let cell = abs(fract((ang + t * 0.10) * 32.0 / TWO_PI) - 0.5) * (TWO_PI / 32.0) * r;
    let inAnn = step(0.34, r) * step(r, 0.54);
    d = d + stroke_w(cell, 0.0018, px) * inAnn * 0.58 * rev;
    // Single vermilion 4,096 B uniform frame cell
    let pa = fract(t * 0.14 + 0.25) * TWO_PI - PI_F;
    let dA = abs(atan2(sin(ang - pa), cos(ang - pa)));
    let pkt = step(dA, TWO_PI / 32.0) * inAnn * smoothstep(0.45, 1.0, prog);
    acc = max(acc, pkt * 0.92);
    return vec2<f32>(d, acc);
}

fn prim_speedrunpapi(p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    var d = 0.0;
    var acc = 0.0;
    let xGate = mix(-0.62, 0.62, prog);
    let mask = smoothstep(0.62, 0.56, length(p)) * (1.0 - smoothstep(xGate - 0.02, xGate + 0.02, p.x));
    for (var i: i32 = -4; i <= 4; i = i + 1) {
        let y0 = f32(i) * 0.095;
        let k = exp(-pow((p.x - 0.22) * 3.4, 2.0));
        let yCurve = y0 * (1.0 - 0.86 * k) + 0.012 * sin(p.x * 8.0 - t * 0.9 + f32(i)) * (1.0 - k);
        d = d + stroke_w(p.y - yCurve, select(0.0020, 0.0034, i == 0), px) * mask * 0.78;
    }
    let ySpan = 0.52 * prog;
    d = d + stroke_w(sd_segment(p, vec2<f32>(0.22, -ySpan), vec2<f32>(0.22, ySpan)), 0.0030, px) * 0.85;
    acc = max(acc, (1.0 - smoothstep(-px, px, length(p - vec2<f32>(0.22, 0.0)) - 0.024)) * smoothstep(0.5, 1.0, prog));
    return vec2<f32>(d, acc);
}

fn eval_primitive(idx: i32, p: vec2<f32>, t: f32, px: f32, prog: f32) -> vec2<f32> {
    if (idx == 0) { return prim_colony(p, t, px, prog); }
    if (idx == 1) { return prim_softspace(p, t, px, prog); }
    if (idx == 2) { return prim_denserender(p, t, px, prog); }
    if (idx == 3) { return prim_minefield(p, t, px, prog); }
    if (idx == 4) { return prim_particleaccelerator(p, t, px, prog); }
    if (idx == 5) { return prim_frac(p, t, px, prog); }
    if (idx == 6) { return prim_pricklypair(p, t, px, prog); }
    if (idx == 7) { return prim_httpc(p, t, px, prog); }
    return prim_speedrunpapi(p, t, px, prog);
}

fn sample_plate(p: vec2<f32>, t: f32, px: f32) -> vec2<f32> {
    // 1960s architectural drafting reticle: outer calibration circle + 12 degree ticks
    let r = length(p);
    let ang = atan2(p.y, p.x);
    var reticle = stroke_w(r - 0.68, 0.0014, px) * 0.16;
    let tickAng = abs(fract((ang + PI_F) * 12.0 / TWO_PI + 0.5) - 0.5) * (TWO_PI / 12.0) * r;
    let inTick = step(0.655, r) * step(r, 0.705);
    reticle = reticle + stroke_w(tickAng, 0.0016, px) * inTick * 0.28;
    let crossH = (stroke_w(p.x, 0.0012, px) + stroke_w(p.y, 0.0012, px)) * step(0.68, r) * step(r, 0.74) * 0.22;
    reticle = reticle + crossH;

    // \xA76.3 Pen-plotter draw-off / draw-on morph along arc length (NEVER cross-fade blur!)
    let prevI = i32(round(u.morph.x));
    let nextI = i32(round(u.morph.y));
    let b = clamp(u.morph.z, 0.0, 1.0);

    var val = vec2<f32>(0.0);
    if (prevI == nextI || b >= 0.999) {
        val = eval_primitive(nextI, p, t, px, 1.0);
    } else if (b < 0.45) {
        // Phase 1 (0..0.45): retract previous primitive strokes cleanly
        let progOut = 1.0 - smoothstep(0.0, 0.45, b);
        val = eval_primitive(prevI, p, t, px, progOut);
    } else {
        // Phase 2 (0.45..1.0): plot new primitive strokes cleanly
        let progIn = smoothstep(0.45, 1.0, b);
        val = eval_primitive(nextI, p, t, px, progIn);
    }
    return vec2<f32>(val.x + reticle, val.y);
}

fn shade_ink(dens: vec2<f32>, fragPos: vec2<f32>, isDark: bool) -> vec3<f32> {
    let vermilion = vec3<f32>(0.910, 0.243, 0.125); // Exact #E83E20
    if (isDark) {
        // Dark plate: engraved silver lines, emissive & additive on pure #000000
        let silver = vec3<f32>(0.92, 0.94, 0.98) * (1.0 - exp(-dens.x * 1.45));
        return mix(silver, vermilion * 1.15, clamp(dens.y, 0.0, 1.0));
    }
    // Light archival paper: Beer-Lambert density paper * 10^(-D) + 0.6% paper fiber
    let grain = (hash12(floor(fragPos * 0.75)) - 0.5) * 0.012;
    let paper = vec3<f32>(1.0 + grain);
    let trans = pow(10.0, -dens.x * 1.35);
    let inked = clamp(paper * trans, vec3<f32>(0.02), vec3<f32>(1.0));
    return mix(inked, vermilion, clamp(dens.y, 0.0, 1.0));
}

@fragment
fn colony_fs(in: FsV) -> @location(0) vec4<f32> {
    let w = max(u.dims.x, 1.0);
    let h = max(u.dims.y, 1.0);
    let minDim = min(w, h);
    let aspect = w / h;
    let t = select(u.dims.z, 0.0, u.pointer.w > 0.5);
    let isDark = u.dims.w > 0.5;

    let pBase = (in.uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.48;
    let px = 1.60 / minDim;

    // \xA76.3 PMMA 64px-radius drafting loupe following the pointer over the plate
    let ptrUv = vec2<f32>(u.pointer.x * 0.5 + 0.5, u.pointer.y * 0.5 + 0.5);
    let pLoupe = (ptrUv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.48;
    let dLoupePx = length((in.uv - ptrUv) * vec2<f32>(w, h));
    let loupeR = 64.0 * max(minDim / 560.0, 0.75);
    let loupeActive = u.pointer.z;

    if (loupeActive > 0.05 && dLoupePx < loupeR + 3.0) {
        let rn = dLoupePx / loupeR;
        if (rn < 1.0) {
            // 2.2x optical magnification + real radial barrel distortion + 0.6px chromatic dispersion
            let rel = pBase - pLoupe;
            let mag = 1.0 / 2.2;
            let barrel = 1.0 + 0.14 * rn * rn;
            let dir = select(vec2<f32>(0.0), rel / max(length(rel), 1e-6), rn > 0.01);
            let disp = 0.65 * px * rn * rn;

            let pR = pLoupe + rel * mag * barrel + dir * disp;
            let pG = pLoupe + rel * mag * barrel;
            let pB = pLoupe + rel * mag * barrel - dir * disp;

            let pxMag = px * mag;
            let cR = shade_ink(sample_plate(pR, t, pxMag), in.position.xy, isDark).r;
            let cG = shade_ink(sample_plate(pG, t, pxMag), in.position.xy, isDark).g;
            let cB = shade_ink(sample_plate(pB, t, pxMag), in.position.xy, isDark).b;
            var lCol = vec3<f32>(cR, cG, cB);

            // Subtle PMMA meniscus edge highlight
            let rim = smoothstep(0.84, 1.0, rn);
            let tint = select(vec3<f32>(0.94, 0.96, 1.0), vec3<f32>(0.10, 0.14, 0.20), isDark);
            lCol = mix(lCol, tint, rim * 0.14);

            // Crisp 1px machined hairline bezel
            let bezel = 1.0 - smoothstep(0.4, 1.4, abs(dLoupePx - loupeR));
            let bezelCol = select(vec3<f32>(0.12, 0.12, 0.14), vec3<f32>(0.78, 0.82, 0.88), isDark);
            lCol = mix(lCol, bezelCol, bezel * 0.78);

            let baseCol = shade_ink(sample_plate(pBase, t, px), in.position.xy, isDark);
            return vec4<f32>(mix(baseCol, lCol, loupeActive), 1.0);
        }
        // Outside bezel edge feather
        let baseCol = shade_ink(sample_plate(pBase, t, px), in.position.xy, isDark);
        let bezel = 1.0 - smoothstep(0.4, 1.4, abs(dLoupePx - loupeR));
        let bezelCol = select(vec3<f32>(0.12, 0.12, 0.14), vec3<f32>(0.78, 0.82, 0.88), isDark);
        return vec4<f32>(mix(baseCol, bezelCol, bezel * 0.78 * loupeActive), 1.0);
    }

    let col = shade_ink(sample_plate(pBase, t, px), in.position.xy, isDark);
    return vec4<f32>(col, 1.0);
}
`;var Gr=`
${Te}

const PI: f32 = 3.141592653589793;
const TAU: f32 = 6.283185307179586;
const RV: f32 = 1.60;
const HV: f32 = 0.96;
const WALL: f32 = 0.024;
const Z_GROUND: f32 = -1.30;
const R_OUT: vec3<f32> = vec3<f32>(1.60, 1.60, 0.96);
const R_IN: vec3<f32> = vec3<f32>(1.576, 1.576, 0.936);
// cast PMMA: C 656.3 nm, e 546.1 nm, 450 nm
const N_PMMA: vec3<f32> = vec3<f32>(1.4892, 1.4936, 1.4991);
// alpha-Al2O3 ordinary index, same wavelengths; n_e = n_o - 0.008
const N_SAP: vec3<f32> = vec3<f32>(1.7649, 1.7710, 1.7782);
const SAP_DN: f32 = 0.008;
const SAP_AP: f32 = 1.1431535;   // apothem = 1.32 * cos 30
const SAP_H: f32 = 0.76;
const DET_Z: f32 = -0.98;
const DET_R: f32 = 1.62;
const CONO_K: f32 = 273.7;       // t * dn / lambda  (18.2 mm * 0.008 / 532 nm)
const LASER_532: vec3<f32> = vec3<f32>(-0.4736, 1.0, -0.0998);
const VESSEL_LIGHT: vec3<f32> = vec3<f32>(0.503, 0.617, 0.752);
const KEY_COL: vec3<f32> = vec3<f32>(1.0, 0.98, 0.95);
const SOFT_COL: vec3<f32> = vec3<f32>(0.90, 0.95, 1.00);

@group(0) @binding(0) var<uniform> F: FrameU;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var sceneTex: texture_2d<f32>;

struct FsV {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn fs_vs(@builtin(vertex_index) vid: u32) -> FsV {
  let p = vec2<f32>(f32((vid << 1u) & 2u), f32(vid & 2u));
  var o: FsV;
  o.position = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);
  o.uv = vec2<f32>(p.x, 1.0 - p.y);
  return o;
}

// ------------------------------------------------------------------ camera
fn pixel_ray(uv: vec2<f32>) -> vec3<f32> {
  let ndc = vec2<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  return normalize(F.fwd.xyz + F.right.xyz * (ndc.x / F.right.w) + F.up.xyz * (ndc.y / F.up.w));
}

// world point -> (u, v, view depth)
fn to_uv(p: vec3<f32>) -> vec3<f32> {
  let r = p - F.camPos.xyz;
  let z = max(dot(r, F.fwd.xyz), 1e-4);
  let nx = dot(r, F.right.xyz) * F.right.w / z;
  let ny = dot(r, F.up.xyz) * F.up.w / z;
  return vec3<f32>(nx * 0.5 + 0.5, 0.5 - ny * 0.5, z);
}

// small world displacement at view depth z -> uv displacement
fn duv(D: vec3<f32>, z: f32) -> vec2<f32> {
  return vec2<f32>(dot(D, F.right.xyz) * F.right.w, -dot(D, F.up.xyz) * F.up.w) * (0.5 / max(z, 1e-4));
}

fn view_depth(p: vec3<f32>) -> f32 {
  return dot(p - F.camPos.xyz, F.fwd.xyz);
}

fn world_per_px(z: f32) -> f32 {
  return max(z, 1e-4) / max(F.fwd.w, 1e-4);
}

// ------------------------------------------------------------------ math
fn safe_pow(x: f32, y: f32) -> f32 {
  return select(pow(x, y), 0.0, x <= 0.0);
}

// exact unpolarised dielectric Fresnel; eta = n_transmitted / n_incident
fn fresnel_dielectric(cosi: f32, eta: f32) -> f32 {
  let c = clamp(cosi, 0.0, 1.0);
  let s2 = (1.0 - c * c) / (eta * eta);
  if (s2 >= 1.0) {
    return 1.0;
  }
  let ct = sqrt(1.0 - s2);
  let rs = (c - eta * ct) / (c + eta * ct);
  let rp = (eta * c - ct) / (eta * c + ct);
  return 0.5 * (rs * rs + rp * rp);
}

fn ray_ellipsoid(ro: vec3<f32>, rd: vec3<f32>, c: vec3<f32>, r: vec3<f32>) -> vec2<f32> {
  let oc = (ro - c) / r;
  let dd = rd / r;
  let A = dot(dd, dd);
  let B = dot(oc, dd);
  let C = dot(oc, oc) - 1.0;
  let disc = B * B - A * C;
  if (disc <= 0.0) {
    return vec2<f32>(1e9, -1e9);
  }
  let s = sqrt(disc);
  return vec2<f32>((-B - s) / A, (-B + s) / A);
}

fn ellipsoid_n(p: vec3<f32>, c: vec3<f32>, r: vec3<f32>) -> vec3<f32> {
  return normalize((p - c) / (r * r));
}

fn hash12(p: vec2<f32>) -> f32 {
  var p3 = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + vec3<f32>(dot(p3, p3.yzx + vec3<f32>(33.33)));
  return fract((p3.x + p3.y) * p3.z);
}

// cheap per-vessel screen early-out (chanB[j].w = projected radius px; 0 = unknown, < 0 = culled)
fn vessel_live(j: u32, px: vec2<f32>) -> bool {
  if (((u32(F.misc.x) >> j) & 1u) == 0u) {
    return false;
  }
  let rpx = F.chanB[j].w;
  if (rpx < 0.0) {
    return false;
  }
  if (rpx == 0.0) {
    return true;
  }
  let c = to_uv(F.vessel[j].xyz);
  let cpx = c.xy * F.dims.xy;
  return distance(cpx, px) <= rpx * 1.15 + 3.0;
}

// ------------------------------------------------------------------ ground (denserender exact)
fn ground_light(p: vec3<f32>, v: vec3<f32>, lpos: vec3<f32>, lcol: vec3<f32>, cd: f32,
                softR: f32, specScale: f32, attR: f32) -> vec3<f32> {
  let L = lpos - p;
  let d2 = max(dot(L, L), 1e-6);
  let d = sqrt(d2);
  let l = L / d;
  let nol = max(l.z, 0.0);
  let att4 = attR * attR * attR * attR;
  let win = clamp(1.0 - (d2 * d2) / att4, 0.0, 1.0);
  let E = cd / d2 * win * win * nol;
  let h = normalize(l + v);
  let noh = max(h.z, 0.0);
  let nov = max(v.z, 1e-4);
  let voh = max(dot(v, h), 0.0);
  var a2: f32 = 0.00332;
  let ss = clamp(softR / d, 0.0, 1.0);
  a2 = clamp(a2 + ss * ss / (voh * 3.6 + 0.4), 0.0, 1.0);
  let dn = noh * noh * (a2 - 1.0) + 1.0;
  let D = a2 / (PI * dn * dn);
  let al = sqrt(a2);
  let vis = 0.5 / (nol * (nov * (1.0 - al) + al) + nov * (nol * (1.0 - al) + al) + 1e-5);
  let fc = safe_pow(1.0 - voh, 5.0);
  let Fr = fc + (1.0 - fc) * 0.040;
  let base = vec3<f32>(0.011, 0.013, 0.018) * 0.95;
  return lcol * E * (base * (1.0 / PI) + D * vis * Fr * specScale);
}

fn chan_colour(code: f32) -> vec3<f32> {
  if (code < 0.5) {
    return vec3<f32>(0.565, 0.659, 0.716);
  } else if (code < 1.5) {
    return vec3<f32>(0.122, 0.445, 0.871);
  }
  return vec3<f32>(0.855, 0.445, 0.093);
}

fn water_weight() -> f32 {
  return 1.0 - smoothstep(0.15, 0.75, F.optic.x);
}

fn sapphire_weight() -> f32 {
  return smoothstep(0.25, 0.85, F.optic.x);
}

fn ground_shade(q: vec3<f32>, v: vec3<f32>) -> vec3<f32> {
  var acc = vec3<f32>(0.0);
  let ww = water_weight();
  if (ww > 0.0) {
    for (var j: u32 = 0u; j < 12u; j = j + 1u) {
      acc = acc + ground_light(q, v, vec3<f32>(F.vessel[j].xy, 0.15), VESSEL_LIGHT,
                               F.vessel[j].w * ww, 2.4, 0.52, 18.0);
      let ic = F.chanA[j].z * ww;
      if (ic > 0.0) {
        acc = acc + ground_light(q, v, vec3<f32>(F.chanA[j].xy, 0.10), chan_colour(F.chanA[j].w),
                                 ic, 1.8, 0.65, 14.0);
      }
    }
  }
  let ws = sapphire_weight();
  if (ws > 0.0) {
    // 532 nm light leaking from the analyser window onto the satin floor, plus a cool key bounce
    let hc = vec3<f32>(F.hero.xy, 0.0);
    acc = acc + ground_light(q, v, hc + vec3<f32>(0.0, 0.0, DET_Z + 0.05), LASER_532 * 0.18,
                             10.0 * ws * F.sap.z, 1.7, 0.55, 9.0);
    acc = acc + ground_light(q, v, hc + vec3<f32>(0.0, 0.0, 1.4), VESSEL_LIGHT, 14.0 * ws, 2.6, 0.45, 16.0);
  }
  return acc;
}

// floor seen in a reflection: 3 nearest vessel lights only (cost bound)
fn floor_reflection(p: vec3<f32>, R: vec3<f32>, j: i32) -> vec3<f32> {
  let gg = F.misc.w;
  if (R.z >= -1e-3 || gg <= 0.0) {
    return vec3<f32>(0.0);
  }
  let t = (Z_GROUND - p.z) / R.z;
  let q = p + R * t;
  let v = -R;
  let ww = water_weight();
  var acc = vec3<f32>(0.0);
  if (j >= 0) {
    for (var k: i32 = -1; k <= 1; k = k + 1) {
      let jj = u32((j + k + 12) % 12);
      acc = acc + ground_light(q, v, vec3<f32>(F.vessel[jj].xy, 0.15), VESSEL_LIGHT,
                               F.vessel[jj].w * ww, 2.4, 0.52, 18.0);
    }
  }
  return acc * gg * exp(-t * 0.08);
}

// ------------------------------------------------------------------ studio rig (contract \xA73.2, v1.1 solve)
// Camera-locked: rig = low-passed camera basis (R right, U up, B back toward the camera). Every element
// was reverse-solved from plate 05 by tracing the true oblate shell (1.60 x 0.96) through the plate
// camera (38 mm, D = 6.455), then cross-checked on plates 06 and 03, which share the arrangement.
const KEY_AZ_C: f32 = 0.7845;    // key arc centre azimuth in the R-U plane (24.3 .. 65.6 deg)
const KEY_AZ_H: f32 = 0.3604;    // half span
const KEY_EL_C: f32 = 0.5498;    // 31.5 deg elevation toward the camera
const KEY_EL_T: f32 = 0.0209;    // +-1.2 deg tilt across the span
const KEY_HW: f32 = 0.0463;      // angular half width (5.3 deg full)
const DISC_A: vec4<f32> = vec4<f32>(-0.3556, 0.9087, 0.2184, 0.1257);  // dir, angular radius
const DISC_B: vec4<f32> = vec4<f32>(0.8894, -0.2811, 0.3604, 0.1588);
const PIN_D: vec4<f32> = vec4<f32>(0.6166, 0.3192, 0.7197, 0.0211);
const BOX_D: vec3<f32> = vec3<f32>(-0.8070, 0.1740, -0.5645);          // floor softbox, left-behind
const BAND_COL: vec3<f32> = vec3<f32>(0.060, 0.088, 0.125);            // studio walls 90 deg off-axis

fn rig(R: vec3<f32>) -> vec3<f32> {
  return vec3<f32>(dot(R, F.rigR.xyz), dot(R, F.rigU.xyz), dot(R, F.rigB.xyz));
}

fn disc_mask(r: vec3<f32>, c: vec3<f32>, rad: f32, e: f32) -> f32 {
  return smoothstep(cos(rad + e), cos(max(rad - e, 0.0)), dot(r, c));
}

// the signature streak: a ring-light segment in the upper-right quadrant, 31.5 deg toward the camera
fn key_arc_mask(r: vec3<f32>, e: f32) -> f32 {
  let el = asin(clamp(r.z, -1.0, 1.0));
  let az = atan2(r.y, r.x);
  let s = clamp((az - KEY_AZ_C) / KEY_AZ_H, -1.0, 1.0);
  let daz = max(abs(az - KEY_AZ_C) - KEY_AZ_H, 0.0) * cos(el);
  let d = length(vec2<f32>(daz, el - (KEY_EL_C + KEY_EL_T * s))) - KEY_HW;
  return 1.0 - smoothstep(-e, e, d);
}

// large soft panel left-behind the subject: the satin floor sheen and the lower-left glass rims
fn softbox(r: vec3<f32>, e: f32) -> f32 {
  return smoothstep(cos(0.62 + e), cos(0.30), dot(r, BOX_D));
}

// ------------------------------------------------------------------ void + cyclorama
// dark navy sweep, 5:1 left-to-right falloff (plate 04 backdrop); black at the pole (groundGain 0)
fn void_colour(dir: vec3<f32>) -> vec3<f32> {
  let g = F.misc.w;
  let r = rig(dir);
  let navy = vec3<f32>(0.0012, 0.0085, 0.0170) * exp(-1.6 * r.x) * (1.0 - 0.35 * clamp(dir.z, 0.0, 1.0));
  return vec3<f32>(0.0003, 0.0004, 0.0006) + navy * g;
}

// radiance seen along reflection direction R from surface point p (e = angular AA width)
fn studio(p: vec3<f32>, R: vec3<f32>, e: f32, j: i32, hard: f32) -> vec3<f32> {
  let r = rig(R);
  var L = KEY_COL * (200.0 * F.rigR.w) * key_arc_mask(r, e);
  L = L + SOFT_COL * 13.0 * disc_mask(r, DISC_A.xyz, DISC_A.w, e);
  L = L + SOFT_COL * 11.0 * disc_mask(r, DISC_B.xyz, DISC_B.w, e);
  L = L + vec3<f32>(1.0, 0.97, 0.92) * 500.0 * disc_mask(r, PIN_D.xyz, PIN_D.w, e);
  L = L * (F.rigU.w * hard);
  // studio walls at 90 deg to the view axis: the thin cool rim on every silhouette (plate 05 edge 0.06)
  L = L + BAND_COL * exp(-(r.z / 0.20) * (r.z / 0.20));
  L = L + vec3<f32>(0.92, 0.95, 1.0) * (2.1 * F.misc.w) * softbox(r, e);
  if (R.z > 0.0) {
    L = L + void_colour(R);
  }
  L = L + floor_reflection(p, R, j);
  return L;
}

// angular AA width of a reflection for one pixel footprint on a curved surface
fn refl_aa(z: f32, cosi: f32, curv: f32) -> f32 {
  return clamp(2.0 * world_per_px(z) / (curv * max(cosi, 0.08)), 0.0015, 0.25);
}

// glossy satin floor (GGX a = 0.058 in denserender): blurred studio + cyclorama reflection.
// The softbox is a finite panel near the set, so its sheen lives on the near floor (t = camera distance)
// and the far floor dissolves into the navy sweep with no horizon seam.
fn floor_env(dir: vec3<f32>, t: f32) -> vec3<f32> {
  let R = vec3<f32>(dir.x, dir.y, -dir.z);
  let c = max(-dir.z, 1e-3);
  let fr = 0.04 + 0.96 * safe_pow(1.0 - c, 5.0);
  let r = rig(R);
  let near = exp(-max(t - 4.0, 0.0) / 6.0);
  let env = void_colour(R) * 1.4 + vec3<f32>(0.92, 0.95, 1.0) * (3.4 * near) * softbox(r, 0.24);
  return env * fr * F.misc.w;
}

// ------------------------------------------------------------------ sapphire geometry
fn hex_normal(k: u32) -> vec3<f32> {
  // side faces at 30, 90, 150 deg (a vertical edge faces +X); k = 3 is the c-plane
  if (k == 0u) {
    return vec3<f32>(0.8660254, 0.5, 0.0);
  } else if (k == 1u) {
    return vec3<f32>(0.0, 1.0, 0.0);
  } else if (k == 2u) {
    return vec3<f32>(-0.8660254, 0.5, 0.0);
  }
  return vec3<f32>(0.0, 0.0, 1.0);
}

struct HexHit {
  t0: f32,
  t1: f32,
  n0: vec3<f32>,   // outward normal at entry
  n1: vec3<f32>,   // outward normal at exit
  k0: u32,         // slab index of the entry face
};

// exact convex slab intersection of a regular hexagonal prism (3 side slab pairs + z slab)
fn hex_hit(ro: vec3<f32>, rd: vec3<f32>, c: vec3<f32>, s: f32) -> HexHit {
  let p = ro - c;
  var h: HexHit;
  h.t0 = -1e9;
  h.t1 = 1e9;
  h.n0 = vec3<f32>(0.0, 0.0, 1.0);
  h.n1 = vec3<f32>(0.0, 0.0, 1.0);
  h.k0 = 3u;
  for (var k: u32 = 0u; k < 4u; k = k + 1u) {
    let n = hex_normal(k);
    let a = select(SAP_AP, SAP_H, k == 3u) * s;
    let dn = dot(rd, n);
    let pn = dot(p, n);
    if (abs(dn) < 1e-8) {
      if (abs(pn) > a) {
        h.t0 = 1e9;
        h.t1 = -1e9;
      }
      continue;
    }
    let ta = (-a - pn) / dn;
    let tb = (a - pn) / dn;
    let tn = min(ta, tb);
    let tf = max(ta, tb);
    let sg = select(1.0, -1.0, dn > 0.0);
    if (tn > h.t0) {
      h.t0 = tn;
      h.n0 = n * sg;
      h.k0 = k;
    }
    if (tf < h.t1) {
      h.t1 = tf;
      h.n1 = -n * sg;
    }
  }
  return h;
}

// distance (world) from a point on the prism surface to its nearest edge, ignoring face k0
fn hex_edge_dist(p: vec3<f32>, c: vec3<f32>, s: f32, k0: u32) -> f32 {
  let q = p - c;
  var d: f32 = 1e9;
  for (var k: u32 = 0u; k < 4u; k = k + 1u) {
    if (k == k0) {
      continue;
    }
    let a = select(SAP_AP, SAP_H, k == 3u) * s;
    // side-to-side dihedral is 120 deg (sin 60), side-to-cap is 90 deg
    let f = select(0.8660254, 1.0, k == 3u || k0 == 3u);
    d = min(d, (a - abs(dot(q, hex_normal(k)))) / f);
  }
  return d;
}

// one-pixel Gaussian line along the c-axis through c (the 532 nm beam)
fn beam_glow(o: vec3<f32>, d: vec3<f32>, tMax: f32, c: vec3<f32>, zLo: f32, zHi: f32, wpx: f32, topFade: f32) -> f32 {
  let a = dot(d.xy, d.xy);
  if (a < 1e-8) {
    return 0.0;
  }
  let t = clamp(-dot(o.xy - c.xy, d.xy) / a, 0.0, tMax);
  let q = o + d * t;
  if (q.z < zLo || q.z > zHi) {
    return 0.0;
  }
  let r = length(q.xy - c.xy);
  let w = max(0.022, wpx * 0.9);
  let energy = 0.022 / w; // keep line energy constant when it is wider than one pixel
  let fade = select(1.0, 1.0 - smoothstep(zHi - topFade, zHi, q.z), topFade > 0.0);
  return (exp(-(r / w) * (r / w)) * 0.9 + 0.05 / (1.0 + (r / (5.0 * w)) * (r / (5.0 * w)))) * energy * fade;
}

// conoscopic interference figure of a c-cut plate between crossed polarisers (dark port)
fn conoscope(rel: vec2<f32>, r: f32, wpx: f32) -> f32 {
  let f = max(F.sap.y, 0.5);
  let nG = N_SAP.y;
  let the = atan(r / f);
  let st = sin(the) / nG;
  let ct = sqrt(max(1.0 - st * st, 1e-4));
  let gam = CONO_K * st * st / ct + 0.5 * F.optic.w;
  let phi = atan2(rel.y, rel.x) - F.sap.x;
  let s2 = sin(2.0 * phi);
  let rings = sin(PI * gam);
  var I = s2 * s2 * rings * rings;
  // band-limit: fade fringe contrast when fringe spacing falls under ~3 px
  let dGdr = 2.0 * CONO_K * r / (f * f * nG * nG) + 1e-3;
  let spacingPx = (1.0 / dGdr) / max(wpx, 1e-6);
  I = mix(0.5 * s2 * s2, I, smoothstep(1.6, 4.0, spacingPx));
  // induced retardance lights the dark port: each live computation opens the melatope
  I = I + 0.8 * F.optic.w * exp(-r * r / 0.035);
  return I;
}

// analyser window + machined housing top (z = DET_Z)
fn detector_shade(rel: vec2<f32>, r: f32, wpx: f32) -> vec3<f32> {
  var col = vec3<f32>(0.0055, 0.0062, 0.0080);
  // fine lathe rings (anisotropic sheen of turned aluminium)
  col = col * (0.88 + 0.12 * sin(r * 260.0));
  let aa = max(wpx, 0.002);
  let bezel = 1.0 - smoothstep(0.010 - aa, 0.010 + aa, abs(r - 1.36));
  col = col + vec3<f32>(0.85, 0.60, 0.26) * 0.30 * bezel;
  let arris = 1.0 - smoothstep(0.005 - aa, 0.005 + aa, abs(r - 1.60));
  col = col + vec3<f32>(0.60, 0.66, 0.74) * 0.20 * arris;
  // drafted reticle: polariser / analyser axes as hairlines inside the window
  let pol = F.sap.x;
  let ax = abs(dot(rel, vec2<f32>(-sin(pol), cos(pol))));
  let ay = abs(dot(rel, vec2<f32>(cos(pol), sin(pol))));
  let hair = (1.0 - smoothstep(0.5 * aa, 1.5 * aa, min(ax, ay))) * (1.0 - smoothstep(1.18, 1.30, r));
  col = col + vec3<f32>(0.55, 0.60, 0.66) * 0.035 * hair;
  if (r < 1.30) {
    let aperture = 1.0 - smoothstep(1.20, 1.30, r);
    col = col + LASER_532 * (2.6 * F.sap.z) * conoscope(rel, r, wpx) * aperture;
  }
  return col;
}

// ------------------------------------------------------------------ stage pass
@fragment
fn stage_fs(in: FsV) -> @location(0) vec4<f32> {
  let o = F.camPos.xyz;
  let dir = pixel_ray(in.uv);
  let px = in.position.xy;
  let ws = sapphire_weight();
  let ww = water_weight();
  let hc = vec3<f32>(F.hero.xy, 0.0);

  // 1. void / satin ground
  var acc = void_colour(dir);
  var tFloor: f32 = 1e9;
  if (F.misc.w > 0.0 && dir.z < -1e-5 && o.z > Z_GROUND) {
    tFloor = (Z_GROUND - o.z) / dir.z;
    let q = o + dir * tFloor;
    acc = acc + ground_shade(q, -dir) * F.misc.w + floor_env(dir, tFloor);
  }

  // 2. sapphire housing + analyser window, direct view (fades in with the morph)
  if (ws > 0.0) {
    let s = F.sap.w * mix(0.72, 1.0, ws);
    var hcol = vec3<f32>(0.0);
    var hitH = false;
    // top face
    if (dir.z < 0.0 && o.z > DET_Z) {
      let t = (DET_Z - o.z) / dir.z;
      let q = o + dir * t;
      let rel = q.xy - hc.xy;
      let r = length(rel);
      if (r < DET_R && t < tFloor) {
        hcol = detector_shade(rel, r / s, world_per_px(view_depth(q)) / s);
        hitH = true;
      }
    }
    // turned side wall of the housing (cylinder r = DET_R, z in [Z_GROUND, DET_Z])
    if (!hitH) {
      let oc = o.xy - hc.xy;
      let a = dot(dir.xy, dir.xy);
      let b = dot(oc, dir.xy);
      let cc = dot(oc, oc) - DET_R * DET_R;
      let disc = b * b - a * cc;
      if (a > 1e-8 && disc > 0.0) {
        let t = (-b - sqrt(disc)) / a;
        let q = o + dir * t;
        if (t > 0.0 && q.z < DET_Z && q.z > Z_GROUND && t < tFloor) {
          let N = vec3<f32>(normalize(q.xy - hc.xy), 0.0);
          let R = reflect(dir, N);
          let cosi = max(dot(N, -dir), 1e-4);
          let Fm = 0.04 + 0.96 * safe_pow(1.0 - cosi, 5.0);
          let e = refl_aa(view_depth(q), cosi, DET_R) + 0.06; // satin anodised: soft reflections
          hcol = vec3<f32>(0.004, 0.0045, 0.0055) + studio(q, R, e, -1, 1.0) * Fm * 0.06;
          hitH = true;
        }
      }
    }
    if (hitH) {
      acc = mix(acc, hcol, ws);
    }
    // 532 nm beam in air: from a collimator above the c-plane down into the analyser
    let wpx = world_per_px(view_depth(hc));
    let b = beam_glow(o, dir, 1e4, hc, DET_Z, SAP_H * s + 2.2, wpx, 1.8);
    acc = acc + LASER_532 * (0.55 * F.sap.z * ws) * b;
  }

  // 3. glass that sits behind the nearest front wall: back inner walls of every vessel the ray
  //    crosses, plus the front walls of all but the nearest (the nearest is shaded in glass_fs)
  if (ww > 0.0) {
    var frontSum = vec3<f32>(0.0);
    var nearT: f32 = 1e9;
    var nearRefl = vec3<f32>(0.0);
    for (var j: u32 = 0u; j < 12u; j = j + 1u) {
      if (!vessel_live(j, px)) {
        continue;
      }
      let c = F.vessel[j].xyz;
      let to = ray_ellipsoid(o, dir, c, R_OUT);
      if (to.y <= 0.0 || to.x >= to.y || to.x >= tFloor) {
        continue;
      }
      let cutOn = (j == 10u && F.optic.y > 0.0);
      // far inner wall
      let ti = ray_ellipsoid(o, dir, c, R_IN);
      if (ti.y > 0.0 && ti.x < ti.y) {
        let pb = o + dir * ti.y;
        var removed = false;
        if (cutOn) {
          removed = dot(pb - c, F.cut.xyz) - F.cut.w > 0.0;
        }
        if (!removed) {
          let Nin = -ellipsoid_n(pb, c, R_IN);
          let cosb = max(dot(Nin, -dir), 1e-4);
          let Fb = fresnel_dielectric(cosb, N_PMMA.y);
          let Rb = 2.0 * Fb / (1.0 + Fb);
          let Tb = (1.0 - Fb) / (1.0 + Fb);
          let Rv = reflect(dir, Nin);
          let e = refl_aa(view_depth(pb), cosb, RV * 0.9);
          acc = acc * Tb + studio(pb, Rv, e, i32(j), 0.0) * (Rb * ww);
        }
      }
      // front wall of this vessel
      if (to.x > 0.0) {
        let pf = o + dir * to.x;
        var removedF = false;
        if (cutOn) {
          removedF = dot(pf - c, F.cut.xyz) - F.cut.w > 0.0;
        }
        if (!removedF) {
          let N = ellipsoid_n(pf, c, R_OUT);
          let cosi = max(dot(N, -dir), 1e-4);
          let Ff = fresnel_dielectric(cosi, N_PMMA.y);
          let Rs = 2.0 * Ff / (1.0 + Ff);
          let e = refl_aa(view_depth(pf), cosi, RV * 0.9);
          let refl = studio(pf, reflect(dir, N), e, i32(j), 1.0) * (Rs * ww);
          frontSum = frontSum + refl;
          if (to.x < nearT) {
            nearT = to.x;
            nearRefl = refl;
          }
        }
      }
    }
    acc = acc + frontSum - nearRefl;
  }
  return vec4<f32>(acc, 1.0);
}

// ------------------------------------------------------------------ PMMA front wall
fn shade_pmma(uv: vec2<f32>, o: vec3<f32>, dir: vec3<f32>, j: u32, t: f32, base: vec3<f32>) -> vec3<f32> {
  let c = F.vessel[j].xyz;
  let p = o + dir * t;
  let N = ellipsoid_n(p, c, R_OUT);
  let V = -dir;
  let cosi = max(dot(N, V), 1e-4);
  let Fr = fresnel_dielectric(cosi, N_PMMA.y);
  let Rs = 2.0 * Fr / (1.0 + Fr);
  let Ts = (1.0 - Fr) / (1.0 + Fr);
  let z = view_depth(p);

  // Snell lateral displacement through the 0.024 wall, per wavelength
  let sin_i = sqrt(max(1.0 - cosi * cosi, 0.0));
  var perp = -N - dot(-N, dir) * dir;
  let pl = length(perp);
  perp = select(vec3<f32>(0.0), perp / max(pl, 1e-6), pl > 1e-6);
  let ct = sqrt(max(vec3<f32>(1.0) - vec3<f32>(sin_i * sin_i) / (N_PMMA * N_PMMA), vec3<f32>(1e-4)));
  let d = WALL * sin_i * (vec3<f32>(1.0) - vec3<f32>(cosi) / (N_PMMA * ct));
  let zi = z + RV * 0.8;
  let interior = vec3<f32>(
    textureSampleLevel(sceneTex, samp, uv + duv(perp * d.x, zi), 0.0).r,
    textureSampleLevel(sceneTex, samp, uv + duv(perp * d.y, zi), 0.0).g,
    textureSampleLevel(sceneTex, samp, uv + duv(perp * d.z, zi), 0.0).b);

  // reflection of the studio
  let e = refl_aa(z, cosi, RV * 0.9);
  let env = studio(p, reflect(dir, N), e, i32(j), 1.0);

  // light-piped rim: interior light guided by TIR through the wall to the silhouette
  let cuv = to_uv(c);
  var inward = (cuv.xy - uv) * F.dims.xy;
  inward = inward / max(length(inward), 1e-4);
  let pipeUv = uv + inward * (9.0 / F.dims.xy);
  let piped = textureSampleLevel(sceneTex, samp, pipeUv, 0.0).rgb;
  let om = 1.0 - cosi;
  let rim = piped * (1.35 * om * om * om * om * om * om) + vec3<f32>(0.20, 0.30, 0.46) * (0.05 * om * om * om * om * om * om * om * om);

  return interior * Ts + env * Rs + rim;
}

// polished section face of the PMMA wall (between inner and outer ellipsoid on the cut plane)
fn shade_cut_face(uv: vec2<f32>, o: vec3<f32>, dir: vec3<f32>, j: u32, t: f32) -> vec3<f32> {
  let c = F.vessel[j].xyz;
  let p = o + dir * t;
  let q = p - c;
  let n = F.cut.xyz;
  let cosi = max(dot(n, -dir), 1e-4);
  let Fr = fresnel_dielectric(cosi, N_PMMA.y);
  let z = view_depth(p);
  let wpx = world_per_px(z);
  // edge-lit acrylic glows on its polished cut: light gathered from the interior just inside the wall
  let cuv = to_uv(c);
  var inward = (cuv.xy - uv) * F.dims.xy;
  inward = inward / max(length(inward), 1e-4);
  let glow = textureSampleLevel(sceneTex, samp, uv + inward * (6.0 / F.dims.xy), 0.0).rgb;
  var col = glow * 0.9 + vec3<f32>(0.20, 0.26, 0.34) * 0.12;
  col = col + studio(p, reflect(dir, n), 0.01, i32(j), 1.0) * Fr;
  // drafted hairlines on both section boundaries (inner and outer ellipse), 1 px, razor clean
  let fo = dot(q / R_OUT, q / R_OUT) - 1.0;
  let go = length(2.0 * q / (R_OUT * R_OUT));
  let fi = dot(q / R_IN, q / R_IN) - 1.0;
  let gi = length(2.0 * q / (R_IN * R_IN));
  let dpx = min(abs(fo / go), abs(fi / gi)) / wpx;
  let line = 1.0 - smoothstep(0.35, 1.1, dpx);
  col = mix(col, vec3<f32>(1.6, 1.62, 1.68), line * 0.85);
  return col;
}

// ------------------------------------------------------------------ sapphire prism
// one wavelength through the crystal: entry refraction, exit (with one TIR bounce), screen lookup
fn sap_channel(o: vec3<f32>, dir: vec3<f32>, h: HexHit, c: vec3<f32>, s: f32, n: f32, ch: u32) -> vec2<f32> {
  let p1 = o + dir * h.t0;
  let din0 = refract(dir, h.n0, 1.0 / n);
  var din = din0;
  var pin = p1 + din * 1e-4;
  var ex = hex_hit(pin, din, c, s);
  var p2 = pin + din * ex.t1;
  var nOut = ex.n1;
  var dout = refract(din, -nOut, n);
  var bounced = 0.0;
  if (dot(dout, dout) < 1e-8) {
    // total internal reflection: one bounce (brilliance), then try again
    din = reflect(din, -nOut);
    pin = p2 + din * 1e-4;
    ex = hex_hit(pin, din, c, s);
    p2 = pin + din * ex.t1;
    nOut = ex.n1;
    dout = refract(din, -nOut, n);
    bounced = 1.0;
  }
  let F2 = fresnel_dielectric(max(dot(din, nOut), 0.0), 1.0 / n);

  // 532 nm beam scattered inside the crystal, seen through the entry face
  let wpx = world_per_px(view_depth(p1));
  let beam = beam_glow(p1, din0, max(h.t1 - h.t0, 0.0) * 2.0, c, -SAP_H * s, SAP_H * s, wpx, 0.0) * 2.2;
  let laser = LASER_532;
  let beamC = laser[ch] * F.sap.z * beam;

  if (dot(dout, dout) < 1e-8) {
    // trapped light: return only the in-crystal beam (dark, gem-like facet)
    return vec2<f32>(beamC, 0.0);
  }

  // where the exiting ray lands: analyser window / floor, else a far point
  var tgt = p2 + dout * 6.0;
  if (dout.z < -1e-4) {
    let tq = (DET_Z - p2.z) / dout.z;
    let q = p2 + dout * tq;
    if (length(q.xy - c.xy) < DET_R) {
      tgt = q;
    } else if (F.misc.w > 0.0) {
      tgt = p2 + dout * ((Z_GROUND - p2.z) / dout.z);
    }
  }
  let tu = to_uv(tgt);
  var behind: f32 = 0.0;
  if (tu.z > 0.01) {
    behind = textureSampleLevel(sceneTex, samp, clamp(tu.xy, vec2<f32>(0.0), vec2<f32>(1.0)), 0.0)[ch];
  }
  return vec2<f32>(beamC + behind * (1.0 - F2) * (1.0 - 0.18 * bounced), 1.0);
}

fn shade_sapphire(uv: vec2<f32>, o: vec3<f32>, dir: vec3<f32>, h: HexHit, c: vec3<f32>, s: f32) -> vec3<f32> {
  let p1 = o + dir * h.t0;
  let N1 = h.n0;
  let cos1 = max(dot(N1, -dir), 1e-4);
  let z1 = view_depth(p1);
  let wpx = world_per_px(z1);
  let nv = N_SAP;

  // ordinary ray, three wavelengths
  var T = vec3<f32>(0.0);
  for (var ch: u32 = 0u; ch < 3u; ch = ch + 1u) {
    let F1 = fresnel_dielectric(cos1, nv[ch]);
    T[ch] = sap_channel(o, dir, h, c, s, nv[ch], ch).x * (1.0 - F1);
  }
  // extraordinary ray (green): n_e(theta) from the angle between the refracted ray and the c-axis
  let tG = refract(dir, N1, 1.0 / nv.y);
  let c2 = tG.z * tG.z;
  let nE = nv.y - SAP_DN;
  let ne = 1.0 / sqrt(c2 / (nv.y * nv.y) + (1.0 - c2) / (nE * nE));
  let F1e = fresnel_dielectric(cos1, ne);
  let Ge = sap_channel(o, dir, h, c, s, ne, 1u).x * (1.0 - F1e);
  T.y = 0.5 * (T.y + Ge);

  // reflection off the entry facet (flat: crisp highlights, tiny AA)
  let F1g = fresnel_dielectric(cos1, nv.y);
  let refl = studio(p1, reflect(dir, N1), max(wpx * 0.02, 0.0015), 10, 1.0) * F1g;

  // polished arrises: hairline highlights on the prism edges
  let ed = hex_edge_dist(p1, c, s, h.k0) / max(wpx, 1e-6);
  let arris = exp(-(ed / 0.85) * (ed / 0.85));
  let arrisCol = vec3<f32>(0.82, 0.90, 1.0) * (0.9 + 0.6 * F.optic.w);

  return T + refl + arrisCol * arris;
}

// glossy satin floor: mirror ray from the floor point into the nearest visible vessel, read back
// through the scene texture (ribbons, core rings, back glass); 4 taps along the chord = satin blur
fn floor_ssr(o: vec3<f32>, dir: vec3<f32>) -> vec3<f32> {
  if (F.misc.w <= 0.0 || dir.z >= -1e-4) {
    return vec3<f32>(0.0);
  }
  let t = (Z_GROUND - o.z) / dir.z;
  let q = o + dir * t;
  let R = vec3<f32>(dir.x, dir.y, -dir.z);
  var tA: f32 = 1e9;
  var tB: f32 = 0.0;
  let mask = u32(F.misc.x);
  for (var j: u32 = 0u; j < 12u; j = j + 1u) {
    if (((mask >> j) & 1u) == 0u) {
      continue;
    }
    let tt = ray_ellipsoid(q, R, F.vessel[j].xyz, R_OUT);
    if (tt.x > 0.0 && tt.x < tt.y && tt.x < tA) {
      tA = tt.x;
      tB = tt.y;
    }
  }
  if (tA > 1e8) {
    return vec3<f32>(0.0);
  }
  // anisotropic satin lobe: the reflection smears along screen-vertical, widening with the gap
  let hm = q + R * mix(tA, tB, 0.35);
  let um = to_uv(hm);
  let spread = clamp(0.010 + 0.022 * tA, 0.0, 0.09);
  var acc = vec3<f32>(0.0);
  var wsum: f32 = 0.0;
  for (var k: u32 = 0u; k < 6u; k = k + 1u) {
    let fk = (f32(k) - 2.5) / 2.5;
    let u = um.xy + vec2<f32>(0.08 * spread * fk, spread * fk);
    let w = exp(-1.2 * fk * fk);
    let edge = smoothstep(0.0, 0.03, min(min(u.x, 1.0 - u.x), min(u.y, 1.0 - u.y)));
    acc = acc + textureSampleLevel(sceneTex, samp, clamp(u, vec2<f32>(0.0), vec2<f32>(1.0)), 0.0).rgb * (w * edge);
    wsum = wsum + w;
  }
  let fr = 0.04 + 0.96 * safe_pow(1.0 - max(-dir.z, 0.0), 5.0);
  return acc * (fr * exp(-0.45 * tA) * F.misc.w / wsum);
}

// ------------------------------------------------------------------ glass composite pass
@fragment
fn glass_fs(in: FsV) -> @location(0) vec4<f32> {
  let uv = in.uv;
  let px = in.position.xy;
  let base = textureSampleLevel(sceneTex, samp, uv, 0.0).rgb;
  let o = F.camPos.xyz;
  let dir = pixel_ray(uv);
  let ww = water_weight();
  let ws = sapphire_weight();

  // nearest PMMA front surface (with the section plane on the hero)
  var bestT: f32 = 1e9;
  var bestJ: u32 = 99u;
  var bestMode: u32 = 0u; // 1 glass, 2 cut face, 3 open interior
  if (ww > 0.0) {
    for (var j: u32 = 0u; j < 12u; j = j + 1u) {
      if (!vessel_live(j, px)) {
        continue;
      }
      let c = F.vessel[j].xyz;
      let tt = ray_ellipsoid(o, dir, c, R_OUT);
      if (tt.y <= 0.0 || tt.x >= tt.y) {
        continue;
      }
      var tE = tt.x;
      var mode: u32 = 1u;
      if (j == 10u && F.optic.y > 0.0) {
        let n = F.cut.xyz;
        let g0 = dot(o - c, n) - F.cut.w;
        let dn = dot(dir, n);
        if (g0 + dn * tt.x > 0.0) {
          if (dn >= 0.0) {
            continue;
          }
          let tp = -g0 / dn;
          if (tp >= tt.y) {
            continue;
          }
          tE = tp;
          let q = o + dir * tp - c;
          mode = select(3u, 2u, dot(q / R_IN, q / R_IN) > 1.0);
        }
      }
      if (tE > 0.0 && tE < bestT) {
        bestT = tE;
        bestJ = j;
        bestMode = mode;
      }
    }
  }

  // sapphire prism
  var sapT: f32 = 1e9;
  var hh: HexHit;
  let hc = vec3<f32>(F.hero.xy, 0.0);
  let s = F.sap.w * mix(0.72, 1.0, ws);
  if (ws > 0.0) {
    hh = hex_hit(o, dir, hc, s);
    if (hh.t0 < hh.t1 && hh.t0 > 0.0) {
      sapT = hh.t0;
    }
  }

  var col = base;
  if (bestJ > 11u && sapT > 1e8) {
    col = col + floor_ssr(o, dir) * ww;
  }
  if (bestJ < 12u && bestT < sapT) {
    var g = base;
    if (bestMode == 1u) {
      g = shade_pmma(uv, o, dir, bestJ, bestT, base);
    } else if (bestMode == 2u) {
      g = shade_cut_face(uv, o, dir, bestJ, bestT);
    }
    col = mix(base, g, ww);
  }
  if (sapT < 1e8 && sapT <= bestT) {
    col = mix(col, shade_sapphire(uv, o, dir, hh, hc, s), ws);
  }
  return vec4<f32>(col, 1.0);
}
`;var ir=[.3465,.138,.1176,.066,.066,.061],Er=`
${Te}

const PI: f32 = 3.141592653589793;
const INV_LN10: f32 = 0.4342944819032518;

@group(0) @binding(0) var<uniform> F: FrameU;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var tex0: texture_2d<f32>;
@group(0) @binding(3) var tex1: texture_2d<f32>;

struct FsV {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn fs_vs(@builtin(vertex_index) vid: u32) -> FsV {
  let p = vec2<f32>(f32((vid << 1u) & 2u), f32(vid & 2u));
  var o: FsV;
  o.position = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);
  o.uv = vec2<f32>(p.x, 1.0 - p.y);
  return o;
}

fn safe_pow(x: f32, y: f32) -> f32 {
  return select(pow(x, y), 0.0, x <= 0.0);
}

fn safe_pow3(v: vec3<f32>, y: f32) -> vec3<f32> {
  return vec3<f32>(safe_pow(v.x, y), safe_pow(v.y, y), safe_pow(v.z, y));
}

fn log10_f32(x: f32) -> f32 {
  return log(x) * INV_LN10;
}

fn log10_vec3(v: vec3<f32>) -> vec3<f32> {
  return log(v) * INV_LN10;
}

fn luma(c: vec3<f32>) -> f32 {
  return dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
}

fn hash12(p: vec2<f32>) -> f32 {
  var p3 = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + vec3<f32>(dot(p3, p3.yzx + vec3<f32>(33.33)));
  return fract((p3.x + p3.y) * p3.z);
}

// ------------------------------------------------------------------ bloom
fn soft_knee(c: vec3<f32>) -> vec3<f32> {
  let lum = luma(c) * F.grade.x;
  let thr = F.misc.y;
  let knee = max(F.misc.z, 1e-4);
  var soft = clamp(lum - thr + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-5);
  let contrib = max(soft, lum - thr) / max(lum, 1e-5);
  return c * max(contrib, 0.0);
}

@fragment
fn bright_fs(in: FsV) -> @location(0) vec4<f32> {
  // the four full-res texels under this half-res texel, Karis-weighted against fireflies
  let ts = 1.0 / vec2<f32>(textureDimensions(tex0));
  var acc = vec3<f32>(0.0);
  var wsum: f32 = 0.0;
  for (var i: u32 = 0u; i < 4u; i = i + 1u) {
    let o = vec2<f32>(select(-0.5, 0.5, (i & 1u) != 0u), select(-0.5, 0.5, (i & 2u) != 0u)) * ts;
    let b = soft_knee(textureSampleLevel(tex0, samp, in.uv + o, 0.0).rgb);
    let w = 1.0 / (1.0 + max(luma(b), 0.0));
    acc = acc + b * w;
    wsum = wsum + w;
  }
  return vec4<f32>(acc / max(wsum, 1e-5), 1.0);
}

@fragment
fn down_fs(in: FsV) -> @location(0) vec4<f32> {
  let dims = vec2<f32>(textureDimensions(tex0));
  let px = 1.0 / dims;
  var c = textureSampleLevel(tex0, samp, in.uv, 0.0).rgb * 4.0;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>(-1.0, -1.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 1.0, -1.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>(-1.0,  1.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 1.0,  1.0), 0.0).rgb;
  return vec4<f32>(c / 8.0, 1.0);
}

@fragment
fn up_fs(in: FsV) -> @location(0) vec4<f32> {
  let dims = vec2<f32>(textureDimensions(tex0));
  let px = 0.5 / dims;
  var c = textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>(-2.0, 0.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 2.0, 0.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 0.0, -2.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 0.0,  2.0), 0.0).rgb;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>(-1.0,  1.0), 0.0).rgb * 2.0;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 1.0,  1.0), 0.0).rgb * 2.0;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>(-1.0, -1.0), 0.0).rgb * 2.0;
  c = c + textureSampleLevel(tex0, samp, in.uv + px * vec2<f32>( 1.0, -1.0), 0.0).rgb * 2.0;
  return vec4<f32>(c / 12.0, 1.0);
}

// ------------------------------------------------------------------ lamp glare (lens effect of the backlight)
fn lamp_glare(uv: vec2<f32>) -> vec3<f32> {
  let g = F.lamp.w;
  if (g <= 0.0) {
    return vec3<f32>(0.0);
  }
  let r = F.lamp.xyz - F.camPos.xyz;
  let z = dot(r, F.fwd.xyz);
  if (z <= 0.05) {
    return vec3<f32>(0.0);
  }
  let lu = vec2<f32>(dot(r, F.right.xyz) * F.right.w / z * 0.5 + 0.5,
                     0.5 - dot(r, F.up.xyz) * F.up.w / z * 0.5);
  let rr = length((uv - lu) * F.dims.xy) / max(F.dims.y, 1.0);
  // occluded by the hero vessel? (camera -> lamp segment vs outer ellipsoid)
  let hc = vec3<f32>(F.hero.xy, 0.0);
  let dl = length(r);
  let L = r / dl;
  let rad = vec3<f32>(1.60, 1.60, 0.96);
  let oc = (F.camPos.xyz - hc) / rad;
  let dd = L / rad;
  let A = dot(dd, dd);
  let B = dot(oc, dd);
  let C = dot(oc, oc) - 1.0;
  let disc = B * B - A * C;
  var occl: f32 = 1.0;
  if (disc > 0.0) {
    let t0 = (-B - sqrt(disc)) / A;
    if (t0 > 0.0 && t0 < dl) {
      occl = 0.55;
    }
  }
  let core = 8.0 * exp(-(rr / 0.004) * (rr / 0.004));
  let halo = 0.9 / pow(1.0 + (rr / 0.035) * (rr / 0.035), 1.6);
  let veil = 0.08 * exp(-rr / 0.22);
  return vec3<f32>(1.0, 0.85, 0.68) * ((core + halo + veil) * g * occl);
}

// ------------------------------------------------------------------ UE5 FilmToneMap (denserender verbatim)
fn film_curve(ap1: vec3<f32>, slope: f32) -> vec3<f32> {
  let AP1_2_AP0 = mat3x3<f32>(
    vec3<f32>(0.6954522414, 0.0447945634, -0.0055258826),
    vec3<f32>(0.1406786965, 0.8596711185, 0.0040252103),
    vec3<f32>(0.1638690622, 0.0955343182, 1.0015006723)
  );
  let AP0_2_AP1 = mat3x3<f32>(
    vec3<f32>(1.4514393161, -0.0765537734, 0.0083161484),
    vec3<f32>(-0.2365107469, 1.1762296998, -0.0060324498),
    vec3<f32>(-0.2149285693, -0.0996759264, 0.9977163014)
  );
  let AP1_Y = vec3<f32>(0.2722287168, 0.6740817658, 0.0536895174);
  var ap0 = AP1_2_AP0 * ap1;
  let mn = min(ap0.r, min(ap0.g, ap0.b));
  let mx = max(ap0.r, max(ap0.g, ap0.b));
  let sat = (max(mx, 1e-10) - max(mn, 1e-10)) / max(mx, 1e-2);
  let r = ap0.r;
  let g = ap0.g;
  let b = ap0.b;
  let chroma = sqrt(max(b * (b - g) + g * (g - r) + r * (r - b), 0.0));
  let yc = (b + g + r + 1.75 * chroma) / 3.0;
  let sx = (sat - 0.4) / 0.2;
  let sg = select(1.0, -1.0, sx < 0.0);
  let tt = max(1.0 - abs(0.5 * sx), 0.0);
  let sig = (1.0 + sg * (1.0 - tt * tt)) * 0.5;
  let glowGain = 0.05 * sig;
  let glowMid: f32 = 0.08;
  var glow: f32;
  if (yc <= (2.0 / 3.0) * glowMid) {
    glow = glowGain;
  } else if (yc >= 2.0 * glowMid) {
    glow = 0.0;
  } else {
    glow = glowGain * (glowMid / yc - 0.5);
  }
  ap0 = ap0 * (1.0 + glow);

  var hue: f32 = 0.0;
  if (!(ap0.r == ap0.g && ap0.g == ap0.b)) {
    hue = (180.0 / PI) * atan2(sqrt(3.0) * (ap0.g - ap0.b), 2.0 * ap0.r - ap0.g - ap0.b);
  }
  if (hue < 0.0) {
    hue = hue + 360.0;
  }
  var ch = hue;
  if (ch < -180.0) {
    ch = ch + 360.0;
  } else if (ch > 180.0) {
    ch = ch - 360.0;
  }
  var hw = smoothstep(0.0, 1.0, 1.0 - abs(2.0 * ch / 135.0));
  hw = hw * hw;
  ap0.r = ap0.r + hw * sat * (0.03 - ap0.r) * (1.0 - 0.82);

  var wc = max(AP0_2_AP1 * ap0, vec3<f32>(0.0));
  wc = mix(vec3<f32>(dot(wc, AP1_Y)), wc, 0.96);

  let toe: f32 = 0.55;
  let shoulder: f32 = 0.26;
  let blackClip: f32 = 0.0;
  let whiteClip: f32 = 0.04;
  let toeScale = 1.0 + blackClip - toe;
  let shoulderScale = 1.0 + whiteClip - shoulder;
  let inMatch: f32 = 0.18;
  let outMatch: f32 = 0.18;
  let bt = (outMatch + blackClip) / toeScale - 1.0;
  let toeMatch = log10_f32(inMatch) - 0.5 * log((1.0 + bt) / (1.0 - bt)) * (toeScale / slope);
  let straightMatch = (1.0 - toe) / slope - toeMatch;
  let shoulderMatch = shoulder / slope - straightMatch;
  let lc = log10_vec3(max(wc, vec3<f32>(1e-10)));
  let straight = slope * (lc + straightMatch);
  var toeC = (-blackClip) + (2.0 * toeScale) / (1.0 + exp((-2.0 * slope / toeScale) * (lc - toeMatch)));
  var shC = (1.0 + whiteClip) - (2.0 * shoulderScale) / (1.0 + exp((2.0 * slope / shoulderScale) * (lc - shoulderMatch)));
  toeC = select(straight, toeC, lc < vec3<f32>(toeMatch));
  shC = select(straight, shC, lc > vec3<f32>(shoulderMatch));
  var t = clamp((lc - toeMatch) / (shoulderMatch - toeMatch), vec3<f32>(0.0), vec3<f32>(1.0));
  if (shoulderMatch < toeMatch) {
    t = vec3<f32>(1.0) - t;
  }
  t = (vec3<f32>(3.0) - 2.0 * t) * t * t;
  var tone = mix(toeC, shC, t);
  tone = mix(vec3<f32>(dot(tone, AP1_Y)), tone, 0.93);
  return max(tone, vec3<f32>(0.0));
}

fn vignette2(uv: vec2<f32>) -> f32 {
  let asp = F.dims.y / max(F.dims.x, 1.0);
  let q = (uv - vec2<f32>(0.5)) * vec2<f32>(1.0, asp) * (2.0 * 1.41421356 / sqrt(1.0 + asp * asp)) * F.grade.w;
  let v = 1.0 / (1.0 + dot(q, q));
  return v * v;
}

@fragment
fn tone_fs(in: FsV) -> @location(0) vec4<f32> {
  var c = textureSampleLevel(tex0, samp, in.uv, 0.0).rgb
        + textureSampleLevel(tex1, samp, in.uv, 0.0).rgb * F.grade.z;
  // lens veiling glare comes from the 6-level bloom of the real highlights (lamp_glare kept for v1.1 flares)
  c = c + lamp_glare(in.uv) * 0.0;

  let sRGB_2_AP1 = mat3x3<f32>(
    vec3<f32>(0.61319, 0.07021, 0.02062),
    vec3<f32>(0.33951, 0.91634, 0.10957),
    vec3<f32>(0.04737, 0.01345, 0.86961)
  );
  let AP1_2_sRGB = mat3x3<f32>(
    vec3<f32>(1.70505, -0.13026, -0.02400),
    vec3<f32>(-0.62179, 1.14080, -0.12897),
    vec3<f32>(-0.08326, -0.01055, 1.15297)
  );
  let AP1_2_P3 = mat3x3<f32>(
    vec3<f32>(1.37921, -0.06933, -0.00216),
    vec3<f32>(-0.30886, 1.08230, -0.04546),
    vec3<f32>(-0.07035, -0.01296, 1.04762)
  );
  let AP1_Y = vec3<f32>(0.2722287168, 0.6740817658, 0.0536895174);

  var ap1 = sRGB_2_AP1 * (c * (F.grade.x * vignette2(in.uv)));
  ap1 = max(mix(vec3<f32>(dot(ap1, AP1_Y)), ap1, F.tone.x), vec3<f32>(0.0));
  let film = film_curve(ap1, F.tone.y);
  var lin: vec3<f32>;
  if (F.tone.z > 0.5) {
    lin = AP1_2_P3 * film;
  } else {
    lin = AP1_2_sRGB * film;
  }
  lin = clamp(lin, vec3<f32>(0.0), vec3<f32>(1.0));
  let hi = 1.055 * safe_pow3(lin, 1.0 / 2.4) - vec3<f32>(0.055);
  let srgb = select(hi, lin * 12.92, lin <= vec3<f32>(0.0031308));
  // triangular-PDF dither, +-1 LSB: keeps the obsidian gradients free of 8-bit banding
  let ft = fract(F.camPos.w * 0.61803399) * 97.0;
  let n = hash12(in.position.xy + vec2<f32>(ft, 0.0)) + hash12(in.position.xy * 1.37 + vec2<f32>(17.0, ft)) - 1.0;
  return vec4<f32>(clamp(srgb + vec3<f32>(n * (F.tone.w / 255.0)), vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`;var ra=["colony","softspace","denserender","minefield","particleaccelerator","frac","pricklypair","httpc","speedrunpapi"],kt={colony:0,softspace:1,denserender:2,minefield:3,particleaccelerator:4,frac:5,pricklypair:6,httpc:7,speedrunpapi:8};var oa=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`,aa=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec4 uDims;   // width, height, time, morph
uniform vec4 uOptic;  // cutaway, explode, pulse, offline
uniform vec4 uCam;    // yaw, pitch, ptrX, ptrY

const float PI = 3.14159265359;

void main() {
  vec2 res = max(uDims.xy, vec2(1.0));
  float t = uDims.z;
  float morph = uDims.w;
  float pulse = uOptic.z;
  vec2 p = (vUv - 0.5) * vec2(res.x / res.y, 1.0) * 2.2 - uCam.zw * 0.08;
  float r = length(p);
  float ang = atan(p.y, p.x);

  vec3 col = vec3(0.0);
  // Subtle darkroom ground vignette
  col += vec3(0.01, 0.015, 0.024) * exp(-r * r * 1.4);

  // Water PMMA D12 analytic vortex + equatorial core ring
  float waterW = 1.0 - smoothstep(0.15, 0.85, morph);
  if (waterW > 0.001 && r < 0.94) {
    float rNorm = r / 0.86;
    float shell = smoothstep(1.02, 0.92, rNorm);
    float innerCore = exp(-pow((rNorm - 0.42) * 3.8, 2.0));
    float outerShell = smoothstep(0.45, 0.92, rNorm) * shell;
    float swirl1 = 0.5 + 0.5 * sin(ang * 14.0 - t * 2.2 + rNorm * 18.0);
    float swirl2 = 0.5 + 0.5 * sin(ang * 9.0 + t * 1.6 - rNorm * 24.0);
    float fil = pow(swirl1 * swirl2, 1.4);
    vec3 amber = vec3(1.00, 0.36, 0.04) * innerCore * (0.55 + 1.15 * fil);
    vec3 cobalt = vec3(0.04, 0.34, 1.00) * outerShell * (0.35 + 0.95 * fil);
    float coreRing = exp(-pow((rNorm - 0.707) * 52.0, 2.0));
    vec3 ringCol = vec3(1.00, 0.82, 0.54) * coreRing * (2.2 + pulse * 0.9);
    float fres = pow(clamp(rNorm, 0.0, 1.0), 4.5);
    vec3 glass = vec3(0.28, 0.42, 0.65) * fres * shell;
    // Overhead softbox reflection
    float sb = exp(-pow(length(p - vec2(0.28, -0.26)) * 5.2, 2.0)) * 0.95;
    col += (amber + cobalt + ringCol + glass + vec3(0.92, 0.95, 1.0) * sb) * waterW;
  }

  // Sapphire hexagonal alpha-Al2O3 prism fallback
  if (morph > 0.001) {
    vec2 q = abs(p);
    float hexD = max(dot(q, normalize(vec2(1.0, 1.73205))), q.x) - 0.68;
    float inside = smoothstep(0.02, -0.02, hexD);
    float edge = exp(-abs(hexD) * 48.0);
    float rings = pow(0.5 + 0.5 * cos(r * r * 34.0 - t * 2.4), 3.0) * exp(-r * 1.5);
    float beam = exp(-r * r * 42.0) * (1.8 + pulse);
    vec3 sap = vec3(0.06, 0.92, 0.62) * (rings * 0.65 + beam) * inside
             + vec3(0.26, 0.62, 1.00) * edge * 1.1;
    col += sap * morph;
  }

  // Filmic shoulder
  col = col / (1.0 + col * 0.65);
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`,na=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec4 uDims;    // width, height, time, darkTheme
uniform vec4 uMorph;   // prevIdx, nextIdx, blend, pulse
uniform vec4 uPointer; // ptrX, ptrY, zoom, reducedMotion

const float PI = 3.14159265359;
const float TWO_PI = 6.28318530718;

float stroke(float d, float w, float px) {
  return 1.0 - smoothstep(w - px, w + px, abs(d));
}

void main() {
  vec2 res = max(uDims.xy, vec2(1.0));
  float t = uPointer.w > 0.5 ? 0.0 : uDims.z;
  bool isDark = uDims.w > 0.5;
  vec2 p = (vUv - 0.5) * vec2(res.x / res.y, 1.0) * 1.48 - uPointer.xy * 0.032;
  float px = 1.65 / min(res.x, res.y);
  float r = length(p);
  float ang = atan(p.y, p.x);

  float reticle = stroke(r - 0.68, 0.0018, px) * 0.28;
  float ink = stroke(r - 0.52, 0.004, px) * 0.85;
  float idx = uMorph.y;
  float wave = 0.08 * sin((3.0 + idx) * ang + t * 0.6);
  ink = max(ink, stroke(r - (0.36 + wave), 0.0032, px) * 0.9);
  float acc = 1.0 - smoothstep(-px, px, length(p - vec2(0.24 * cos(t * 0.5), 0.24 * sin(t * 0.5))) - 0.028);

  vec3 paper = isDark ? vec3(0.0) : vec3(1.0);
  vec3 inkCol = isDark ? vec3(0.93, 0.95, 0.98) : vec3(0.04, 0.04, 0.045);
  vec3 verm = vec3(0.910, 0.243, 0.125);
  vec3 col = mix(paper, inkCol, clamp(reticle + ink, 0.0, 1.0));
  col = mix(col, verm, clamp(acc, 0.0, 1.0));
  fragColor = vec4(col, 1.0);
}
`;function Dr(c,t,e){let o=c.createShader(t);if(!o)throw new Error("WebGL2 createShader failed");if(c.shaderSource(o,e),c.compileShader(o),!c.getShaderParameter(o,c.COMPILE_STATUS)){let u=c.getShaderInfoLog(o)||"unknown shader error";throw c.deleteShader(o),new Error(`WebGL2 compile failed: ${u}`)}return o}function Br(c,t){let e=c.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!e)return null;let o=Dr(e,e.VERTEX_SHADER,oa),u=Dr(e,e.FRAGMENT_SHADER,t==="colony"?na:aa),f=e.createProgram();if(!f)return null;if(e.attachShader(f,o),e.attachShader(f,u),e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS))return e.deleteProgram(f),null;let P=e.createVertexArray(),M=e.getUniformLocation(f,"uDims"),z=e.getUniformLocation(f,"uOptic"),Y=e.getUniformLocation(f,"uCam"),D=e.getUniformLocation(f,"uMorph"),y=e.getUniformLocation(f,"uPointer");return{renderAquarius(U,Z,R,h,V,m,a,i,l,S,x,I){e.viewport(0,0,U,Z),e.useProgram(f),e.bindVertexArray(P),e.uniform4f(M,U,Z,R,h),e.uniform4f(z,V,m,a,i?1:0),e.uniform4f(Y,l,S,x,I),e.drawArrays(e.TRIANGLES,0,3)},renderColony(U,Z,R,h,V,m,a,i,l,S,x){e.viewport(0,0,U,Z),e.useProgram(f),e.bindVertexArray(P),e.uniform4f(M,U,Z,R,h?1:0),e.uniform4f(D,V,m,a,i),e.uniform4f(y,l,S,1,x?1:0),e.drawArrays(e.TRIANGLES,0,3)},destroy(){e.deleteVertexArray(P),e.deleteProgram(f),e.deleteShader(o),e.deleteShader(u)}}}var Nr=212,Re=18/38,de={pole:{azimuthDeg:0,elevationDeg:89.5,framing:.74,objectDiameter:3.2,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:0,focusRingCenter:!1,screenUpMinusX:!0,overheadGain:0,groundGain:0},equator:{azimuthDeg:-8,elevationDeg:7,framing:.66,objectDiameter:3.2,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:-.05,focusRingCenter:!1,screenUpMinusX:!1,overheadGain:1,groundGain:1},oblique:{azimuthDeg:-28,elevationDeg:36,framing:.62,objectDiameter:3.2,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:0,focusRingCenter:!1,screenUpMinusX:!1,overheadGain:.8,groundGain:1},ring:{azimuthDeg:0,elevationDeg:13,framing:.92,objectDiameter:20,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:-.4,focusRingCenter:!0,screenUpMinusX:!1,overheadGain:.6,groundGain:1},sapphire:{azimuthDeg:-20,elevationDeg:24,framing:.6,objectDiameter:2.64,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:.1,focusRingCenter:!1,screenUpMinusX:!1,overheadGain:.35,groundGain:0},split:{azimuthDeg:-24,elevationDeg:28,framing:.58,objectDiameter:3.2,targetOffsetX:0,targetOffsetY:0,targetOffsetZ:0,focusRingCenter:!1,screenUpMinusX:!1,overheadGain:.8,groundGain:1}};function Xe(c,t,e,o){let u=e/Math.max(1,o),f=u>=1?Re/u:Re*u;return c*.5/Math.max(t*f,.05)}function w(c,t,e){return c+(t-c)*e}function j(c,t,e){return Math.max(t,Math.min(e,c))}function ge(c,t,e){let o=Math.hypot(c,t,e)||1;return[c/o,t/o,e/o]}function Ae(c,t,e,o,u,f){return[t*f-e*u,e*o-c*f,c*u-t*o]}async function sa(c,t){let e=t.scene==="colony-primitives",o=j(t.maxDpr??2,1,2.5),u=t.targetFrameMs??14,f=typeof window<"u"&&typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,P=t.scene==="aquarius-sapphire"?"sapphire":"water",M=P==="sapphire"?1:0,z=M,Y=t.theme??(e?"light":"dark"),D=kt[t.primitive??"colony"]??0,y=D,U=1,Z=t.primitive??"colony",R={passHActive:!0,offline:!1,shellEnergy:1,activePhase12Mask:4095,pulseIntensity:0},h=Math.PI/180,V=t.cameraPreset??(P==="sapphire"?"sapphire":"pole"),m=de[V],a={yaw:m.azimuthDeg*h,pitch:m.elevationDeg*h,distance:Xe(m.objectDiameter,m.framing,1440,900),fovDeg:38,cutaway:0,explode:0,scrollPlate:-1,focusRingCenter:m.focusRingCenter?1:0,targetZ:m.targetOffsetZ,screenUpMinusX:m.screenUpMinusX?1:0,overheadGain:m.overheadGain,groundGain:m.groundGain,framing:m.framing,objectDiameter:m.objectDiameter,autoFraming:!0,pointerX:0,pointerY:0},i={...a},l=0,S=!0,x=[1,0,0],I=[0,1,0],_=[0,0,1],k=typeof window<"u"&&typeof window.matchMedia=="function"&&window.matchMedia("(color-gamut: p3)").matches,O=Math.min(o,typeof window<"u"&&window.devicePixelRatio||1),ee=[],Ze=0,Ke=16.6,Je=16.6,lr=60,cr=0,oe=2,Qe="poster",Tt="none",_e=0,pr=!1,At=0,fr=!1,Rt=!1,Ct=0,Ft=0,Lt=!1,be=0,te=!0,$e={cx:-999,cy:-999,r:-999},zt=!1,ur=()=>{Lt=!0,te=!0},dr=()=>{Lt=!1,te=!0},mr=r=>{t.interactive!==!1&&(Rt=!0,Ct=r.clientX,Ft=r.clientY,c.setPointerCapture?.(r.pointerId))},vr=r=>{let d=c.getBoundingClientRect();if(d.width>0&&d.height>0){let F=j((r.clientX-d.left)/d.width*2-1,-1,1),L=j((r.clientY-d.top)/d.height*2-1,-1,1);(Math.abs(F-a.pointerX)>1e-4||Math.abs(L-a.pointerY)>1e-4)&&(a.pointerX=F,a.pointerY=L,te=!0)}if(!Rt||e)return;let p=r.clientX-Ct,g=r.clientY-Ft;Ct=r.clientX,Ft=r.clientY,a.scrollPlate=-1,a.autoFraming=!1,a.screenUpMinusX=0,a.yaw-=p*.0065,a.pitch=j(a.pitch+g*.0055,.06,1.56)},hr=()=>{Rt=!1},xr=r=>{t.interactive===!1||e||!r.ctrlKey&&Math.abs(r.deltaY)<4||(a.scrollPlate=-1,a.autoFraming=!1,a.distance=j(a.distance*(1+r.deltaY*8e-4),3.1,28))};c.addEventListener("pointerenter",ur,{passive:!0}),c.addEventListener("pointerleave",dr,{passive:!0}),c.addEventListener("pointerdown",mr),window.addEventListener("pointermove",vr,{passive:!0}),window.addEventListener("pointerup",hr,{passive:!0}),t.interactive!==!1&&!e&&c.addEventListener("wheel",xr,{passive:!0});let B=1,N=1,et=()=>{let r=c.getBoundingClientRect(),d=Math.max(1,Math.round(r.width||c.clientWidth||640)),p=Math.max(1,Math.round(r.height||c.clientHeight||480)),g=Math.max(2,Math.round(d*O)),F=Math.max(2,Math.round(p*O));return g!==B||F!==N?(B=g,N=F,c.width=B,c.height=N,!0):!1};et();let q=null,tt=null,Ce="bgra8unorm",A=null,rt=null,ot=null,Fe=null,Le=null,at=null,ae=null,nt=null,It=null,st=null,Ot=null,Gt=null,ze=null,Ie=null,Oe=null,Ge=null,Ee=null,De=null,me=null,Et=null,it=null,Dt=null,Be=null,lt=[],se=[],Bt=null,ct=null,Nt=null,qt=null,pt=[],ft=[],Ht=null,n=new Float32Array(Nr),ut=null,Ne=null,Vt=null,K=new Float32Array(12),ye=null,dt=()=>{if(!q||!me||!ae||!ze||!Ie||!Oe||!Ge||!Ee||!De)return;Et?.destroy(),Dt?.destroy();for(let b of lt)b.destroy();lt=[],se=[],pt=[],ft=[];let r=(b,C)=>{let G=q.createTexture({size:{width:Math.max(1,b),height:Math.max(1,C)},format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return{tex:G,view:G.createView()}},d=r(B,N);Et=d.tex,it=d.view;let p=r(B,N);Dt=p.tex,Be=p.view;let g=B,F=N;for(let b=0;b<6;b++){g=Math.max(1,g>>1),F=Math.max(1,F>>1);let C=r(g,F);lt.push(C.tex),se.push(C.view)}Nt=q.createBindGroup({layout:ze.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:me},{binding:2,resource:it}]}),qt=q.createBindGroup({layout:Ie.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:me},{binding:2,resource:Be}]});for(let b=1;b<6;b++){let C=(b===5?Ge:Oe).getBindGroupLayout(0);pt.push(q.createBindGroup({layout:C,entries:[{binding:1,resource:me},{binding:2,resource:se[b-1]}]}))}let L=Ee.getBindGroupLayout(0);for(let b=0;b<5;b++)ft.push(q.createBindGroup({layout:L,entries:[{binding:1,resource:me},{binding:2,resource:se[b+1]}]}));Ht=q.createBindGroup({layout:De.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:me},{binding:2,resource:Be},{binding:3,resource:se[0]}]})};!await(async()=>{if(t.forceTier===1||t.forceTier===2||typeof navigator>"u"||!navigator.gpu)return!1;try{let r=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!r)return!1;let d=r.info||(r.requestAdapterInfo?await r.requestAdapterInfo():void 0);Tt=[d?.vendor,d?.architecture,d?.description].filter(Boolean).join(" ").trim()||(r.isFallbackAdapter?"webgpu-software":"webgpu-hardware");let p=await r.requestDevice();p.addEventListener?.("uncapturederror",fe=>{let xt=fe.error;console.error("[optical-engine webgpu]",xt?.message||fe)});let g=c.getContext("webgpu");if(!g)return!1;Ce=navigator.gpu.getPreferredCanvasFormat();let F={device:p,format:Ce,alphaMode:"opaque",...k?{colorSpace:"display-p3"}:{}};try{g.configure(F)}catch{g.configure({device:p,format:Ce,alphaMode:"opaque"})}if(q=p,tt=g,e){let fe=p.createShaderModule({code:Or});return ut=p.createRenderPipeline({layout:"auto",vertex:{module:fe,entryPoint:"fs_vs"},fragment:{module:fe,entryPoint:"colony_fs",targets:[{format:Ce}]},primitive:{topology:"triangle-list"}}),Ne=p.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),Vt=p.createBindGroup({layout:ut.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:Ne}}]}),A=new ke,_e=0,oe=0,Qe="webgpu",!0}let L=t.particleCount??(typeof window<"u"&&window.innerWidth<=768?12e3:24e3),b=sr(L,4201);_e=b.nTotal,A=new ke,rt=p.createBuffer({size:b.particleBuffer.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),p.queue.writeBuffer(rt,0,b.particleBuffer),ot=p.createBuffer({size:b.tableData.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),p.queue.writeBuffer(ot,0,b.tableData),Fe=p.createBuffer({size:ar*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),Le=p.createBuffer({size:nr*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),at=p.createBuffer({size:b.nTotal*11*40,usage:GPUBufferUsage.STORAGE}),ae=p.createBuffer({size:Nr*4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});let C=p.createShaderModule({code:Lr});nt=p.createComputePipeline({layout:"auto",compute:{module:C,entryPoint:"materialize"}}),It=p.createBindGroup({layout:nt.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:rt}},{binding:1,resource:{buffer:ot}},{binding:2,resource:{buffer:Fe}},{binding:3,resource:{buffer:Le}},{binding:4,resource:{buffer:at}}]});let G=p.createShaderModule({code:Gr}),X=p.createShaderModule({code:Ir}),E=p.createShaderModule({code:Er}),re="rgba16float",ce=p.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}},{binding:1,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),pe=p.createPipelineLayout({bindGroupLayouts:[ce]});st=p.createRenderPipeline({layout:"auto",vertex:{module:G,entryPoint:"fs_vs"},fragment:{module:G,entryPoint:"stage_fs",targets:[{format:re}]},primitive:{topology:"triangle-list"}});let ve={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one-minus-src-alpha",operation:"add"}},ht={color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}};return Ot=p.createRenderPipeline({layout:pe,vertex:{module:X,entryPoint:"ribbon_vs"},fragment:{module:X,entryPoint:"ribbon_fs",targets:[{format:re,blend:ve}]},primitive:{topology:"triangle-strip"}}),Gt=p.createRenderPipeline({layout:pe,vertex:{module:X,entryPoint:"core_ring_vs"},fragment:{module:X,entryPoint:"core_ring_fs",targets:[{format:re,blend:ht}]},primitive:{topology:"triangle-strip"}}),ze=p.createRenderPipeline({layout:"auto",vertex:{module:G,entryPoint:"fs_vs"},fragment:{module:G,entryPoint:"glass_fs",targets:[{format:re}]},primitive:{topology:"triangle-list"}}),Ie=p.createRenderPipeline({layout:"auto",vertex:{module:E,entryPoint:"fs_vs"},fragment:{module:E,entryPoint:"bright_fs",targets:[{format:re}]},primitive:{topology:"triangle-list"}}),Oe=p.createRenderPipeline({layout:"auto",vertex:{module:E,entryPoint:"fs_vs"},fragment:{module:E,entryPoint:"down_fs",targets:[{format:re}]},primitive:{topology:"triangle-list"}}),Ge=p.createRenderPipeline({layout:"auto",vertex:{module:E,entryPoint:"fs_vs"},fragment:{module:E,entryPoint:"down_fs",targets:[{format:re,blend:{color:{srcFactor:"constant",dstFactor:"zero",operation:"add"},alpha:{srcFactor:"one",dstFactor:"zero",operation:"add"}}}]},primitive:{topology:"triangle-list"}}),Ee=p.createRenderPipeline({layout:"auto",vertex:{module:E,entryPoint:"fs_vs"},fragment:{module:E,entryPoint:"up_fs",targets:[{format:re,blend:{color:{srcFactor:"one",dstFactor:"constant",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}}}]},primitive:{topology:"triangle-list"}}),De=p.createRenderPipeline({layout:"auto",vertex:{module:E,entryPoint:"fs_vs"},fragment:{module:E,entryPoint:"tone_fs",targets:[{format:Ce}]},primitive:{topology:"triangle-list"}}),me=p.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),Bt=p.createBindGroup({layout:st.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ae}}]}),ct=p.createBindGroup({layout:ce,entries:[{binding:0,resource:{buffer:at}},{binding:1,resource:{buffer:ae}}]}),dt(),oe=0,Qe="webgpu",!0}catch{return!1}})()&&t.forceTier!==2&&(ye=Br(c,e?"colony":"aquarius"),ye&&(oe=1,Qe="webgl2",Tt="webgl2-fallback"));let qe=r=>{let d=j(r,0,1);return d*d*d*(d*(d*6-15)+10)},gr=r=>{let d=j(r,0,3),p=(g,F,L)=>{let b=qe(L);a.yaw=w(g.azimuthDeg,F.azimuthDeg,b)*h,a.pitch=w(g.elevationDeg,F.elevationDeg,b)*h;let C=Xe(g.objectDiameter,g.framing,B,N),G=Xe(F.objectDiameter,F.framing,B,N);a.distance=Math.exp(w(Math.log(C),Math.log(G),b)),a.targetZ=w(g.targetOffsetZ,F.targetOffsetZ,b),a.focusRingCenter=w(g.focusRingCenter?1:0,F.focusRingCenter?1:0,b),a.screenUpMinusX=w(g.screenUpMinusX?1:0,F.screenUpMinusX?1:0,b),a.overheadGain=w(g.overheadGain,F.overheadGain,b),a.groundGain=w(g.groundGain,F.groundGain,b),a.autoFraming=!1};if(d<=1)p(de.pole,de.equator,d),a.cutaway=qe(d),a.explode=0,M=0;else if(d<=2){let g=d-1;p(de.equator,de.sapphire,g),a.cutaway=1-qe(g),a.explode=0,M=qe(g)}else{let g=d-2;p(de.sapphire,de.ring,g),a.cutaway=0,a.explode=0,M=1-qe(g)}},ie=0,mt=performance.now(),qr=mt,vt=0,jt=()=>({tier:oe,backend:Qe,fps:Number(lr.toFixed(1)),avgFrameMs:Number(Ke.toFixed(2)),p95FrameMs:Number(Je.toFixed(2)),gpuPassMs:Number(cr.toFixed(2)),particles:_e,pointsPerFrame:_e*11,dpr:Number(O.toFixed(2)),width:B,height:N,adapterName:Tt,scene:t.scene,vessel:P,primitive:Z,frameCount:Ze,reducedMotion:f});typeof window<"u"&&(window.__colonyOpticalEngineStats=jt);let _r=r=>{if(pr)return;if(At=requestAnimationFrame(_r),typeof document<"u"&&document.hidden||zt){mt=r;return}let d=Math.min(100,Math.max(.5,r-mt));mt=r;let p=d*.001,g=(r-qr)*.001;if(e){let C=Lt?1:0,G=Math.abs(be-C)>.005,X=U<1,E=Math.abs(i.pointerX-a.pointerX)>5e-4||Math.abs(i.pointerY-a.pointerY)>5e-4;if(!te&&!G&&!X&&!E&&Ze>=3)return;te=!1,be=w(be,C,1-Math.exp(-p*14)),Math.abs(be-C)<=.005&&(be=C)}if(ee.push(d),ee.length>45&&ee.shift(),ee.length>=10){let C=[...ee].sort((G,X)=>G-X);Ke=ee.reduce((G,X)=>G+X,0)/ee.length,Je=C[Math.min(C.length-1,Math.floor(C.length*.95))],lr=Ke>0?1e3/Ke:60,vt--,vt<=0&&oe===0&&(Je>u+4.5&&O>.85?(O=Math.max(.75,O-.15),vt=45):Je<u-3.5&&O<o&&(O=Math.min(o,O+.1),vt=60))}et()&&oe===0&&!e&&dt();let L=1-Math.exp(-p*6.5);a.scrollPlate>=0?gr(a.scrollPlate):a.autoFraming&&(a.distance=Xe(a.objectDiameter,a.framing,B,N)),i.yaw=w(i.yaw,a.yaw,L),i.pitch=w(i.pitch,a.pitch,L),i.distance=w(i.distance,a.distance,L),i.fovDeg=w(i.fovDeg,a.fovDeg,L),i.cutaway=w(i.cutaway,a.cutaway,L),i.explode=w(i.explode,a.explode,L),i.focusRingCenter=w(i.focusRingCenter,a.focusRingCenter,L),i.targetZ=w(i.targetZ,a.targetZ,L),i.screenUpMinusX=w(i.screenUpMinusX,a.screenUpMinusX,L),i.overheadGain=w(i.overheadGain,a.overheadGain,L),i.groundGain=w(i.groundGain,a.groundGain,L),i.pointerX=w(i.pointerX,a.pointerX,L),i.pointerY=w(i.pointerY,a.pointerY,L),z=w(z,M,1-Math.exp(-p*4.5)),l=Math.max(0,l-p*1.6),U<1&&(U=Math.min(1,U+p/.9));let b=performance.now();if(oe===0&&q&&tt){if(e&&ut&&Ne&&Vt){let C=f?.25:1;ie=(ie+Math.max(1,Math.round(p*750*.55*C)))%225e4;let G=ie*2*Math.PI/45e3;A&&(A.rm.q(Math.floor(ie),A.qTmp),G+=A.qTmp[10]*.18),K[0]=B,K[1]=N,K[2]=G,K[3]=Y==="dark"?1:0,K[4]=D,K[5]=y,K[6]=U,K[7]=l,K[8]=i.pointerX,K[9]=i.pointerY,K[10]=be,K[11]=f?1:0,q.queue.writeBuffer(Ne,0,K);let X=q.createCommandEncoder(),E=X.beginRenderPass({colorAttachments:[{view:tt.getCurrentTexture().createView(),clearValue:Y==="dark"?{r:0,g:0,b:0,a:1}:{r:1,g:1,b:1,a:1},loadOp:"clear",storeOp:"store"}]});E.setPipeline(ut),E.setBindGroup(0,Vt),E.draw(3),E.end(),q.queue.submit([X.finish()])}else if(A&&Fe&&Le&&ae&&nt&&It&&st&&Bt&&Ot&&ct&&Gt&&ze&&Nt&&Ie&&Oe&&Ge&&Ee&&De&&it&&Be&&se.length===6&&qt&&pt.length===5&&ft.length===5&&Ht){let C=(f?.25:1)*(R.passHActive?1:.45);ie=(ie+p*750*.55*C)%225e4;let G=f?0:i.pointerX*(3*h),X=f?0:-i.pointerY*(2*h),E=i.yaw+G,re=j(i.pitch+X,.05,89.6*h),ce=8.4*(1+i.explode*.22),pe=ce*Math.cos(xe[10]),ve=ce*Math.sin(xe[10]),ht=w(pe,0,i.focusRingCenter),fe=w(ve,0,i.focusRingCenter),xt=i.targetZ,br=Math.cos(re),we=ht+i.distance*br*Math.cos(E),Pe=fe+i.distance*br*Math.sin(E),He=xt+i.distance*Math.sin(re),H=ge(ht-we,fe-Pe,xt-He),yr=i.screenUpMinusX,Xt=ge(-yr,0,1-yr*.999),Zt=Ae(H[0],H[1],H[2],Xt[0],Xt[1],Xt[2]),J=ge(Zt[0],Zt[1],Zt[2]),Kt=Ae(J[0],J[1],J[2],H[0],H[1],H[2]),Q=ge(Kt[0],Kt[1],Kt[2]),gt=[-H[0],-H[1],-H[2]];if(S)x=[...J],I=[...Q],_=[...gt],S=!1;else{let v=1-Math.exp(-p/1.2);_=ge(w(_[0],gt[0],v),w(_[1],gt[1],v),w(_[2],gt[2],v));let T=Ae(Q[0],Q[1],Q[2],_[0],_[1],_[2]);x=ge(w(x[0],T[0],v),w(x[1],T[1],v),w(x[2],T[2],v)),I=ge(Ae(_[0],_[1],_[2],x[0],x[1],x[2])[0],Ae(_[0],_[1],_[2],x[0],x[1],x[2])[1],Ae(_[0],_[1],_[2],x[0],x[1],x[2])[2])}let _t=B/Math.max(1,N),bt=_t>=1?Re:Re*_t,Se=_t>=1?Re/_t:Re,yt=.5*N/Se,Jt=pe-we,Qt=ve-Pe,$t=0-He,Me=Jt*H[0]+Qt*H[1]+$t*H[2];if(Me>.2){let v=B/O,T=N/O,W=(Jt*J[0]+Qt*J[1]+$t*J[2])/bt/Me,le=(Jt*Q[0]+Qt*Q[1]+$t*Q[2])/Se/Me,$=(W*.5+.5)*v,he=(.5-le*.5)*T,je=1.6/Me*(T/(2*Se));(Math.abs($-$e.cx)>.5||Math.abs(he-$e.cy)>.5||Math.abs(je-$e.r)>.5)&&($e={cx:$,cy:he,r:je},c.dispatchEvent(new CustomEvent("hero:projected",{detail:{cx:$,cy:he,r:je}})))}let Ve=0,er=new Float32Array(12).fill(-1);for(let v=0;v<12;v++){let T=ce*Math.cos(xe[v])-we,W=ce*Math.sin(xe[v])-Pe,le=-He,$=T*H[0]+W*H[1]+le*H[2];if($>.15){let he=1.65/$*yt,je=Math.abs((T*J[0]+W*J[1]+le*J[2])/$)/bt,jr=Math.abs((T*Q[0]+W*Q[1]+le*Q[2])/$)/Se,Wr=1.75/$/bt,Yr=1.75/$/Se;je<=1.05+Wr&&jr<=1.05+Yr&&(Ve|=1<<v,er[v]=he)}}Ve===0&&(Ve=1024,er[10]=1.65/Math.max(Me,.5)*yt);let Hr=1-j(i.focusRingCenter*1.4,0,1);A.update({simUnits:ie,timeSec:g,camPos:[we,Pe,He],sapphireMorph:z,cutaway:i.cutaway,explode:i.explode,vesselVisMask:Ve,detailWeight:Hr,pxPerUnitAtZ1:yt,telemetry:{...R,pulseIntensity:Math.max(R.pulseIntensity??0,l)}}),q.queue.writeBuffer(Fe,0,A.hostU),q.queue.writeBuffer(Le,0,A.hostT);let s=0;n[s++]=we,n[s++]=Pe,n[s++]=He,n[s++]=g,n[s++]=J[0],n[s++]=J[1],n[s++]=J[2],n[s++]=1/bt,n[s++]=Q[0],n[s++]=Q[1],n[s++]=Q[2],n[s++]=1/Se,n[s++]=H[0],n[s++]=H[1],n[s++]=H[2],n[s++]=yt,n[s++]=B,n[s++]=N,n[s++]=.08,n[s++]=120,n[s++]=z,n[s++]=i.cutaway,n[s++]=i.explode,n[s++]=l,n[s++]=.9013,n[s++]=1.72,n[s++]=.45,n[s++]=.28,n[s++]=pe,n[s++]=ve,n[s++]=ce,n[s++]=R.offline?1:0;let wr=A.qTmp;A.rm.q(Math.floor(ie),wr);for(let v=0;v<12;v++)n[s++]=A.cx[v],n[s++]=A.cy[v],n[s++]=0,n[s++]=26*(1+.16*wr[v]);A.rm.flux(Math.floor(ie),A.qTmp,A.flTmp);for(let v=0;v<12;v++){let T=(v+1)%12,W=A.flTmp[v]/.2218,le=Math.abs(W),$=le<=.1?0:W>=0?1:2,he=le>.1?2+24*Math.pow(le,1.35):0;n[s++]=.5*(A.cx[v]+A.cx[T]),n[s++]=.5*(A.cy[v]+A.cy[T]),n[s++]=he,n[s++]=$}for(let v=0;v<12;v++)n[s++]=A.hostU[672+v],n[s++]=A.hostU[684+v],n[s++]=(R.activePhase12Mask??4095)>>v&1,n[s++]=er[v];n[s++]=x[0],n[s++]=x[1],n[s++]=x[2],n[s++]=1,n[s++]=I[0],n[s++]=I[1],n[s++]=I[2],n[s++]=1,n[s++]=_[0],n[s++]=_[1],n[s++]=_[2],n[s++]=i.overheadGain,n[s++]=pe+1.6*(.62*x[0]+.75*I[0])-1.4*_[0],n[s++]=ve+1.6*(.62*x[1]+.75*I[1])-1.4*_[1],n[s++]=0+1.6*(.62*x[2]+.75*I[2])-1.4*_[2],n[s++]=1;let Pr=we-pe,Sr=Pe-ve,Mr=Math.hypot(Pr,Sr)||1;n[s++]=Pr/Mr,n[s++]=Sr/Mr,n[s++]=0,n[s++]=w(1.68,0,i.cutaway);let tr=.038,Ur=Math.max(Me,.5),Vr=tr*tr/(4*Math.max(Ur-tr,.1))/.036*B;n[s++]=Vr,n[s++]=Ur,n[s++]=24,n[s++]=2.4,n[s++]=0,n[s++]=4.15,n[s++]=1,n[s++]=1,n[s++]=.84,n[s++]=.82,n[s++]=k?1:0,n[s++]=1,n[s++]=Ve,n[s++]=2.6,n[s++]=1.3,n[s++]=i.groundGain,q.queue.writeBuffer(ae,0,n);let ue=q.createCommandEncoder(),wt=ue.beginComputePass();wt.setPipeline(nt),wt.setBindGroup(0,It),wt.dispatchWorkgroups(Math.ceil(_e/64)),wt.end();let ne=ue.beginRenderPass({colorAttachments:[{view:it,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});ne.setPipeline(st),ne.setBindGroup(0,Bt),ne.draw(3),ne.setPipeline(Ot),ne.setBindGroup(0,ct),ne.draw(22,_e),ne.setPipeline(Gt),ne.setBindGroup(0,ct),ne.draw(4,1152),ne.end();let Pt=ue.beginRenderPass({colorAttachments:[{view:Be,clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});Pt.setPipeline(ze),Pt.setBindGroup(0,Nt),Pt.draw(3),Pt.end();let St=ue.beginRenderPass({colorAttachments:[{view:se[0],clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});St.setPipeline(Ie),St.setBindGroup(0,qt),St.draw(3),St.end();for(let v=1;v<6;v++){let T=ue.beginRenderPass({colorAttachments:[{view:se[v],clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});if(T.setPipeline(v===5?Ge:Oe),T.setBindGroup(0,pt[v-1]),v===5){let W=ir[5];T.setBlendConstant([W,W,W,1])}T.draw(3),T.end()}for(let v=4;v>=0;v--){let T=ue.beginRenderPass({colorAttachments:[{view:se[v],loadOp:"load",storeOp:"store"}]});T.setPipeline(Ee),T.setBindGroup(0,ft[v]);let W=ir[v];T.setBlendConstant([W,W,W,1]),T.draw(3),T.end()}let Mt=ue.beginRenderPass({colorAttachments:[{view:tt.getCurrentTexture().createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:"clear",storeOp:"store"}]});Mt.setPipeline(De),Mt.setBindGroup(0,Ht),Mt.draw(3),Mt.end(),q.queue.submit([ue.finish()])}}else oe===1&&ye&&(e?ye.renderColony(B,N,g,Y==="dark",D,y,U,l,i.pointerX,i.pointerY,f):ye.renderAquarius(B,N,g,z,i.cutaway,i.explode,l,!!R.offline,i.yaw,i.pitch,i.pointerX,i.pointerY));cr=performance.now()-b,Ze++,!fr&&Ze>=2&&(fr=!0,t.onReady?.(jt()))};At=requestAnimationFrame(_r);let Wt=null;typeof ResizeObserver<"u"&&(Wt=new ResizeObserver(()=>{let r=et();te=!0,r&&oe===0&&!e&&dt()}),Wt.observe(c));let Yt=null;return typeof IntersectionObserver<"u"&&(Yt=new IntersectionObserver(r=>{let d=r[0];d&&(zt=!d.isIntersecting&&d.intersectionRatio===0,zt||(te=!0))},{threshold:0}),Yt.observe(c)),{setVessel(r){r!==P&&(P=r,M=r==="sapphire"?1:0,l=Math.max(l,.75))},setCameraPreset(r){let d=de[r];d&&(V=r,a.scrollPlate=-1,a.yaw=d.azimuthDeg*h,a.pitch=d.elevationDeg*h,a.framing=d.framing,a.objectDiameter=d.objectDiameter,a.autoFraming=!0,a.distance=Xe(d.objectDiameter,d.framing,B,N),a.targetZ=d.targetOffsetZ,a.focusRingCenter=d.focusRingCenter?1:0,a.screenUpMinusX=d.screenUpMinusX?1:0,a.overheadGain=d.overheadGain,a.groundGain=d.groundGain,S=!0,r==="sapphire"?(P="sapphire",M=1):(r==="pole"||r==="equator"||r==="oblique"||r==="ring")&&(P="water",M=0))},setCameraState(r){typeof r.scrollPlate=="number"&&(a.scrollPlate=r.scrollPlate,gr(r.scrollPlate)),typeof r.yaw=="number"&&(a.yaw=r.yaw),typeof r.pitch=="number"&&(a.pitch=j(r.pitch,.04,1.54)),typeof r.distance=="number"&&(a.distance=j(r.distance,2.8,28)),typeof r.fovDeg=="number"&&(a.fovDeg=j(r.fovDeg,24,65)),typeof r.cutaway=="number"&&(a.cutaway=j(r.cutaway,0,1)),typeof r.explode=="number"&&(a.explode=j(r.explode,0,1)),typeof r.pointerX=="number"&&(a.pointerX=j(r.pointerX,-1,1)),typeof r.pointerY=="number"&&(a.pointerY=j(r.pointerY,-1,1))},setTelemetry(r){let d=typeof r.commandCount=="number"&&r.commandCount!==R.commandCount,p=typeof r.stateMutationSeq=="number"&&r.stateMutationSeq!==R.stateMutationSeq,g=r.activeProject!==R.activeProject;R={...R,...r},(d||p||g)&&(l=Math.max(l,.85)),typeof r.pulseIntensity=="number"&&r.pulseIntensity>l&&(l=r.pulseIntensity)},setColonyPrimitive(r){let d=kt[r];d===void 0||r===Z||(D=y,y=d,U=0,Z=r,l=Math.max(l,.65),te=!0)},setTheme(r){Y=r,te=!0},triggerPulse(r=.9){l=Math.max(l,j(r,0,1.8)),te=!0},resize(){let r=et();te=!0,r&&oe===0&&!e&&dt()},getStats:jt,destroy(){pr=!0,cancelAnimationFrame(At),Wt?.disconnect(),Yt?.disconnect(),c.removeEventListener("pointerenter",ur),c.removeEventListener("pointerleave",dr),c.removeEventListener("pointerdown",mr),window.removeEventListener("pointermove",vr),window.removeEventListener("pointerup",hr),c.removeEventListener("wheel",xr),rt?.destroy(),ot?.destroy(),Fe?.destroy(),Le?.destroy(),at?.destroy(),ae?.destroy(),Ne?.destroy(),Et?.destroy(),Dt?.destroy();for(let r of lt)r.destroy();ye?.destroy(),q?.destroy()}}}export{kt as COLONY_PRIMITIVE_INDEX,ra as COLONY_PRIMITIVE_ORDER,ke as FrameLatticeUpdater,Qr as H_VESSEL,Ye as K_TRAIL,Zr as MMOD,$r as R_CORE,or as R_RING,Jr as R_VESSEL,Ut as RingModesSolver,Kr as TAB_N,Xr as UNITS,sr as buildParticlePack,Fr as buildPhaseTables,sa as createOpticalEngine};

/* Approximate RF models: radiation pattern (analytic) and feed impedance (series-RLC) for the Smith chart.
   These are teaching-grade estimates, not a NEC/method-of-moments simulation. */
(function(root){
const TAU=2*Math.PI, DEG=Math.PI/180;

/* ---- complex helpers: [re, im] ---- */
const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
const cpar=(a,b)=>cdiv(cmul(a,b),cadd(a,b));
function csqrt(a){const m=Math.hypot(a[0],a[1]);const re=Math.sqrt((m+a[0])/2);let im=Math.sqrt(Math.max((m-a[0])/2,0));if(a[1]<0)im=-im;return [re,im];}

/* ---- ground: Fresnel reflection for 4 ground types ---- */
const GROUNDS={
  poor:{name:"พื้นดินแห้ง/ภูเขาหิน (Poor)",er:4,sigma:0.001},
  avg:{name:"พื้นดินเฉลี่ย (Average)",er:13,sigma:0.005},
  good:{name:"พื้นชื้น/ทุ่งหญ้า (Good)",er:20,sigma:0.03},
  salt:{name:"น้ำทะเล (Salt Water)",er:80,sigma:5.0}
};
function groundOf(g){return typeof g==="string"?(GROUNDS[g]||GROUNDS.avg):(g&&g.er?g:GROUNDS.avg);}
function fresnel(phi,fMHz,pol,ground){
  const g=groundOf(ground),s=Math.sin(phi),c2=Math.cos(phi)**2,ec=[g.er,-18000*g.sigma/fMHz],r=csqrt([ec[0]-c2,ec[1]]);
  if(pol==="h")return cdiv([s-r[0],-r[1]],[s+r[0],r[1]]);
  const es=[ec[0]*s,ec[1]*s];return cdiv([es[0]-r[0],es[1]-r[1]],[es[0]+r[0],es[1]+r[1]]);
}
function gfV(phi,ctx){const G=fresnel(phi,ctx.f,"v",ctx.ground);return Math.hypot(1+G[0],G[1])/2;}
function gfH(phi,ctx){
  const G=fresnel(phi,ctx.f,"h",ctx.ground),p=-2*ctx.k*ctx.h*Math.sin(phi);
  return Math.hypot(1+G[0]*Math.cos(p)-G[1]*Math.sin(p),G[1]*Math.cos(p)+G[0]*Math.sin(p));
}

/* ---- field-expedient antenna helpers ---- */
const WHIP={RG:10,QC:200,a:0.005}; /* ground-system loss (ohm), loading-coil Q, whip radius (m): stated assumptions */
const NV_BASE={nvis:"dipole"};
function sloperGeom(H,L){
  const dv=Math.max(Math.min(L*Math.SQRT1_2,H-1),0.3),dx=Math.sqrt(Math.max(L*L-dv*dv,0));
  return {dv,dx,he:H-dv,ang:Math.atan2(dx,dv)/DEG};
}
function whipElec(f,Lw,rg,qc){
  const RG=rg!==undefined?rg:WHIP.RG,QC=qc!==undefined?qc:WHIP.QC;
  const lam=300/f,k=TAU/lam,x=Lw/lam,Zc=60*(Math.log(Lw/WHIP.a)-1);
  const Rr=Math.min(40*Math.PI**2*x*x,36.5),X0=-Zc/Math.tan(k*Lw);
  const Lcoil=X0<0?-X0/(TAU*f):0,Rcoil=X0<0?-X0/QC:0,eta=Rr/(Rr+RG+Rcoil);
  return {Rr,X0,Zc,Lcoil,Rcoil,RG,QC,eta,effDb:10*Math.log10(eta),Rtot:Rr+RG+Rcoil};
}
function magloopElec(f,D,tubeMm){
  const lam=300/f,d=Math.max(0.4,D||1.0),C=Math.PI*d,A=Math.PI*(d/2)**2,rt=(tubeMm||22)/2000;
  const Rr=31171*(A/(lam*lam))**2;
  const Rcond=(C/(TAU*rt))*(2.61e-4*Math.sqrt(f)),Rcap=0.025,Rloss=Rcond+Rcap;
  const eta=Math.min(0.98,Rr/(Rr+Rloss)),effDb=10*Math.log10(Math.max(eta,1e-6));
  const LuH=4e-7*Math.PI*(d/2)*(Math.log(8*d/(2*rt))-2)*1e6;
  const w=TAU*f*1e6,XL=w*LuH*1e-6,CpF=1e12/(w*XL);
  const Q=XL/(2*(Rr+Rloss)),bwKHz=(f*1000)/Math.max(Q,1);
  const Vcap100=Math.sqrt(100/(Rr+Rloss))*XL;
  return {D:d,C,A,Rr,Rcond,Rloss,eta,effDb,LuH,XL,CpF,Q,bwKHz,Vcap100,tooLarge:C>0.25*lam};
}
/* open standing-wave wire of length L (current sin(kx) from the open end): F = (k/2)*sin(psi)*|J| */
function lwF(c,k,L){
  const s=Math.sqrt(Math.max(0,1-c*c));if(s<1e-9)return 0;
  const I=a=>{const q=k*a;if(Math.abs(q)<1e-9)return [L,0];const th=q*L;return [Math.sin(th)/q,(1-Math.cos(th))/q];};
  const a=I(1+c),b=I(c-1);return k/2*s*Math.hypot(a[0]-b[0],a[1]-b[1])/2;
}
/* centre-fed doublet of length L with sinusoidal current */
function dbF(c,k,L){const s=Math.sqrt(Math.max(0,1-c*c));if(s<1e-9)return 0;return Math.abs(Math.cos(k*L/2*c)-Math.cos(k*L/2))/s;}
/* free-space directivity (linear), radiation resistance (ohm, referred to peak current) and lobe angle for F(c) */
function freeInfo(F){
  const N=720;let P=0,mx=0,mp=0;
  for(let i=0;i<N;i++){const psi=(i+.5)/N*Math.PI,v=F(Math.cos(psi));P+=v*v*Math.sin(psi)*Math.PI/N;if(v>mx){mx=v;mp=psi;}}
  return {D:2*mx*mx/P,Rrad:60*P,Fmax:mx,psiMax:mp/DEG};
}
/* electrical length: the practical cutting formulas include end-effect shortening (x0.95 for a doublet, -0.05 half-wave for a long wire) */
const leOf=(type,L,n)=>type==="doublet"?L/0.95:type==="randomwire"?L:L*(n||4)/((n||4)-0.05);
const wireF=(type,f,Le)=>{const k=TAU*f/300;return type==="longwire"||type==="randomwire"?c=>lwF(c,k,Le):c=>dbF(c,k,Le);};

/* effective radiating height above ground (m) and per-type constants */
function context(S,L){
  const t=S.type,fa=t==="spidernvis"&&S.spiderBand==="2"?(S.f2||7.5):S.f;
  const lam=300/fa,k=TAU/lam,gKey=typeof S.ground==="string"&&GROUNDS[S.ground]?S.ground:"avg";
  let h=S.H;const ctx={f:fa,lam,k,L,type:t,ground:gKey};
  if(t==="invv")h=S.H-L/2*0.2;
  if(t==="nvis"&&S.nvisRef){ctx.refDb=gKey==="poor"?2.0:gKey==="avg"?1.8:1.5;}
  if(t==="spidernvis"){h=Math.max(S.H*0.72,0.8);ctx.f1=S.f;ctx.f2=S.f2||7.5;ctx.spiderBand=S.spiderBand||"both";}
  if(t==="efhw"||t==="longwire"||t==="randomwire"){const hf=2.2,dh=S.H-hf,yb=L>dh?S.H:hf+L;h=(hf+yb)/2;}
  if(t==="vert")h=1.5;
  if(t==="whip"){h=2;const w=whipElec(S.f,L,S.whipRg,S.whipQc);ctx.effDb=w.effDb;}
  if(t==="magloop"){h=Math.max(S.H,1.5);const ml=magloopElec(S.f,S.loopD||1.0,S.loopTube||22);ctx.effDb=ml.effDb;ctx.ml=ml;}
  if(t==="loop"){const s=L/4;h=Math.max(2,S.H-s)+s/2;}
  if(t==="sloper"){const g=sloperGeom(S.H,L);h=(S.H+g.he)/2;ctx.axis=[-g.dx/L,g.dv/L,0];}
  if(t==="invertedl"){
    const hvRaw=S.hVert!==undefined?S.hVert:S.H,hv=Math.max(0.5,Math.min(hvRaw||5,L*0.95)),lh=Math.max(0,L-hv);
    h=hv;ctx.hv=hv;ctx.lh=lh;ctx.fv=hv/L;ctx.fh=lh/L;ctx.invLMode=S.invLMode==="3/4"?"3/4":"1/4";
    ctx.dfree=2.15+3.0*ctx.fv;
  }
  if(t==="longwire"||t==="doublet"||t==="randomwire"){ctx.Le=leOf(t,L,S.n);const fi=freeInfo(wireF(t,S.f,ctx.Le));ctx.Fmax=fi.Fmax;ctx.dfree=10*Math.log10(fi.D);ctx.psiMax=fi.psiMax;ctx.Rrad=fi.Rrad;}
  ctx.h=h;return ctx;
}

/* far-field amplitude toward unit vector d=[x,y,z] (y up, y>=0). Wire axis = x (loop normal = z, vertical axis = y). */
function field(type,d,ctx){
  const phi=Math.asin(Math.min(1,Math.max(0,d[1]))),t=NV_BASE[type]||type;
  const hw=c=>{const s=Math.sqrt(Math.max(0,1-c*c));return s<1e-6?0:Math.cos(Math.PI/2*c)/s;};
  if(t==="loop")return (0.1+0.9*Math.abs(d[2]))*gfH(phi,ctx);
  if(t==="vert")return hw(d[1])*gfV(phi,ctx);
  if(t==="whip")return Math.sqrt(Math.max(0,1-d[1]*d[1]))*gfV(phi,ctx);
  if(t==="sloper"){
    const a=ctx.axis,c=d[0]*a[0]+d[1]*a[1]+d[2]*a[2],wv=a[1]*a[1],gv=gfV(phi,ctx),gh=gfH(phi,ctx);
    const bias=1+0.16*d[0]; /* ~2.5 dB forward bias toward the downward-sloping wire (+x) */
    return hw(c)*Math.sqrt(wv*gv*gv+(1-wv)*gh*gh)*bias;
  }
  if(t==="invertedl"){
    const ev=Math.SQRT2*hw(d[1])*gfV(phi,ctx),eh=hw(d[0])*gfH(phi,ctx);
    return Math.hypot(ctx.fv*ev,ctx.fh*eh);
  }
  if(t==="spidernvis")return Math.hypot(hw(d[0]),hw(d[2]))/Math.SQRT2*gfH(phi,ctx);
  if(t==="ocfdipole")return hw(d[0])*(1+0.04*d[0])*gfH(phi,ctx);
  if(t==="magloop"){
    const s=Math.sqrt(Math.max(0,1-d[2]*d[2]));
    return s*Math.hypot(Math.abs(d[0])*gfV(phi,ctx)*1.2,d[1]*gfH(phi,ctx)*0.65);
  }
  if(t==="moxon"){
    const af=Math.max(0.09,0.55+0.45*d[2]); /* >20 dB front-to-back toward +z (Driven) */
    return hw(d[0])*af*gfH(phi,ctx);
  }
  if(t==="longwire"||t==="randomwire")return lwF(d[0],ctx.k,ctx.Le)/ctx.Fmax*gfH(phi,ctx);
  if(t==="doublet")return dbF(d[0],ctx.k,ctx.Le)/ctx.Fmax*gfH(phi,ctx);
  return hw(d[0])*gfH(phi,ctx); /* dipole, invv, efhw, nvis */
}
const dirOf=(a,e)=>[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];
const DFREE={dipole:2.15,nvis:2.15,invv:1.8,efhw:2.0,vert:5.15,whip:4.77,sloper:2.15,loop:3.3,randomwire:2.15,invertedl:2.15,spidernvis:1.8,ocfdipole:2.15,magloop:1.76,moxon:5.5};

function analyze(S,L){
  const ctx=context(S,L),fn=(a,e)=>field(S.type,dirOf(a,e),ctx);
  let best=0,ba=0,be=0;
  for(let e=0;e<=90;e++)for(let a=0;a<360;a+=3){const v=fn(a*DEG,e*DEG);if(v>best){best=v;ba=a;be=e;}}
  if(best<=0)best=1e-9;
  const cut=(az)=>{const o=[];for(let t=0;t<=180;t+=2){const up=t<=90;o.push(fn((up?az:az+180)*DEG,(up?t:180-t)*DEG)/best);}return o;};
  const elev=cut(ba);
  /* a flat-topped lobe (low dipole) has no sharp peak: report the centre of the region within 3% of the maximum */
  let sum=0,cnt=0;for(let t=0;t<=90;t+=2){if(elev[t/2]>=0.97){sum+=t;cnt++;}}
  if(cnt)be=Math.round(sum/cnt);
  const azim=[];for(let a=0;a<360;a+=3)azim.push(fn(a*DEG,be*DEG)/best);
  const i=Math.round(be/2);let lo=i,hi=i;
  while(lo>0&&elev[lo-1]>=Math.SQRT1_2)lo--;while(hi<elev.length-1&&elev[hi+1]>=Math.SQRT1_2)hi++;
  const d0=dirOf(ba*DEG,be*DEG),dfree=ctx.dfree!==undefined?ctx.dfree:DFREE[S.type];
  return {ctx,fn,best,az:ba,takeoff:be,elev,azim,gain:dfree+20*Math.log10(best)+(ctx.effDb||0)+(ctx.refDb||0),bw:(hi-lo+1)*2,loElev:lo*2,hiElev:Math.min(90,hi*2),psi:Math.acos(Math.min(1,Math.abs(d0[0])))/DEG};
}

/* ---- impedance model ---- */
function Ci(x){
  const n=2*Math.ceil(Math.max(100,x*3)),h=x/n,f=t=>t===0?0:(Math.cos(t)-1)/t;let s=f(0)+f(x);
  for(let i=1;i<n;i++)s+=f(i*h)*(i%2?4:2);
  return 0.5772156649+Math.log(x)+s*h/3;
}
function R12(d,lam){ // mutual resistance, two parallel half-wave dipoles, spacing d (m)
  const k=TAU/lam,l=lam/2,q=Math.sqrt(d*d+l*l);
  return 30*(2*Ci(k*d)-Ci(k*(q+l))-Ci(k*(q-l)));
}
const QF={dipole:14,nvis:10,invv:12,efhw:20,vert:10,loop:9,sloper:12,invertedl:11,spidernvis:11,ocfdipole:13,moxon:16};
function model(S,L){
  const ctx=context(S,L),t=S.type;let R0;
  if(t==="whip"){
    const w=whipElec(S.f,L,S.whipRg,S.whipQc),f0=S.f;
    return {f0,zf:f=>{const lam=300/f,k=TAU/lam,x=L/lam,Rr=Math.min(40*Math.PI**2*x*x,36.5),w2=TAU*f*w.Lcoil;
      return [Rr+w.RG+w2/w.QC,-w.Zc/Math.tan(k*L)+w2];}};
  }
  if(t==="randomwire"){
    const a=0.8e-3,Zc=60*(Math.log(Math.max(L,1)/a)-1),f0=S.f;
    return {f0,zf:f=>{const k=TAU*f/300,th=k*L,sn=Math.sin(th);
      const Rraw=Math.min(225/Math.max(sn*sn,0.05)+40,4500);
      const Xraw=Math.max(-4500,Math.min(4500,-Zc*Math.cos(th)/(Math.abs(sn)<1e-3?1e-3*Math.sign(sn||1):sn)));
      return [Rraw/9,Xraw/9];}};
  }
  if(t==="spidernvis"){
    const f1=S.f,f2=S.f2||7.5,Q=14;
    const rAt=ff=>{const G=fresnel(Math.PI/2,ff,"h",ctx.ground)[0];return Math.max((73.1+G*R12(2*ctx.h,300/ff))*0.8+14,32);};
    const R1=rAt(f1),R2=rAt(f2);
    if(S.spiderBand==="1")return {R0:R1,Q,f0:f1};
    if(S.spiderBand==="2")return {R0:R2,Q,f0:f2};
    const z1=f=>[R1,R1*Q*(f/f1-f1/f)],z2=f=>[R2,R2*Q*(f/f2-f2/f)];
    return {f0:f1,f1,f2,zf:f=>cpar(z1(f),z2(f))};
  }
  if(t==="longwire"||t==="doublet"){
    const a=0.8e-3,Zc=120*(Math.log(L/a)-1),f0=S.f,Le=ctx.Le;
    return {f0,zf:f=>{const k=TAU*f/300,Rr=freeInfo(wireF(t,f,Le)).Rrad,th=t==="doublet"?k*Le/2:k*Le,sn=Math.sin(th);
      const R=Math.min(Rr/Math.max(sn*sn,2e-3)+2,5000),X=Math.max(-8000,Math.min(8000,-Zc*Math.cos(th)/(Math.abs(sn)<1e-3?1e-3*Math.sign(sn||1):sn)));return [R,X];}};
  }
  if(t==="dipole"||t==="invv"||t==="nvis"||t==="ocfdipole"){
    const G=fresnel(Math.PI/2,S.f,"h",ctx.ground)[0];
    R0=73.1+G*R12(2*ctx.h,ctx.lam);
    if(t==="invv")R0*=0.8;
    if(t==="ocfdipole")R0=Math.max(R0*2.75/4,25);
  }else if(t==="magloop"){
    const ml=ctx.ml||magloopElec(S.f,S.loopD||1.0,S.loopTube||22);
    return {R0:50,Q:Math.min(Math.max(ml.Q,40),450),f0:S.f};
  }else if(t==="moxon"){
    const G=fresnel(Math.PI/2,S.f,"h",ctx.ground)[0];
    R0=Math.max(50+G*R12(2*ctx.h,ctx.lam)*0.25,28);
  }else if(t==="efhw")R0=2800/49;
  else if(t==="vert")R0=36;
  else if(t==="sloper")R0=42;
  else if(t==="invertedl")R0=ctx.invLMode==="3/4"?35+25*ctx.fv:15+21*ctx.fv;
  else R0=105;
  return {R0:Math.max(R0,5),Q:QF[t]||12,f0:S.f};
}
const zAt=(m,f)=>m.zf?m.zf(f):[m.R0,m.R0*m.Q*(f/m.f0-m.f0/f)];
function gamma(z,z0){return cdiv([z[0]-z0,z[1]],[z[0]+z0,z[1]]);}
const swrOf=g=>{const m=Math.min(Math.hypot(g[0],g[1]),0.9999);return (1+m)/(1-m);};
function bandwidth(m,z0){
  const ok=f=>swrOf(gamma(zAt(m,f),z0))<=2;if(!ok(m.f0))return null;
  let lo=m.f0,hi=m.f0;const st=m.f0*0.0005;
  while(ok(lo-st)&&lo>m.f0*0.8)lo-=st;while(ok(hi+st)&&hi<m.f0*1.2)hi+=st;
  return {lo,hi};
}

/* ---- feedline: transforms the load reflection coefficient to the transmitter end ----
   a = matched loss in dB per 100 m at 10 MHz (scales with sqrt(f)), vf = velocity factor. Typical published values. */
const CABLES={rg58:{name:"RG-58",vf:.66,a:4.6},rg8x:{name:"RG-8X",vf:.78,a:3.8},rg213:{name:"RG-213",vf:.66,a:2.1},lmr400:{name:"LMR-400",vf:.85,a:1.55},ladder:{name:"สายคู่เปิด 450 Ω",vf:.91,a:.35}};
function feedIn(gL,f,cable,len){
  if(!cable||!(len>0))return {g:gL,loss:0};
  const al=cable.a*Math.sqrt(f/10)/100/8.685889638,be=TAU*f/(cable.vf*299.79),mag=Math.exp(-2*al*len),ph=-2*be*len;
  const g=[mag*(gL[0]*Math.cos(ph)-gL[1]*Math.sin(ph)),mag*(gL[0]*Math.sin(ph)+gL[1]*Math.cos(ph))];
  const pl=1-(gL[0]**2+gL[1]**2),pin=1-(g[0]**2+g[1]**2);
  return {g,loss:-10*Math.log10(Math.max(mag*pl/pin,1e-9))};
}
const zFromGamma=(g,z0)=>{const z=cdiv([1+g[0],g[1]],[1-g[0],-g[1]]);return [z[0]*z0,z[1]*z0];};

/* ---- 2D spherical-Earth single-hop skywave & skip zone estimate ---- */
const RE_KM=6371;
function hopKm(elDeg,hI){
  const th=Math.max(0.5,Math.min(90,elDeg))*DEG;
  if(th>=Math.PI/2-1e-4)return 0;
  const sinA=Math.min(1,RE_KM/(RE_KM+hI)*Math.cos(th));
  const psi=Math.max(0,Math.PI/2-th-Math.asin(sinA));
  return 2*RE_KM*psi;
}
function skywave(takeoffDeg,loElevDeg,hiElevDeg,layerH,gwKm){
  const hI=layerH||280,gw=gwKm!==undefined?gwKm:40;
  const mainKm=hopKm(takeoffDeg,hI);
  const hi=Math.min(90,Math.max(takeoffDeg,hiElevDeg!==undefined?hiElevDeg:takeoffDeg+15));
  const lo=Math.max(2,Math.min(takeoffDeg,loElevDeg!==undefined?loElevDeg:takeoffDeg-15));
  const innerKm=hopKm(hi,hI),outerKm=hopKm(lo,hI);
  const skipKm=Math.max(0,innerKm-gw);
  return {hI,gw,mainKm,innerKm,outerKm,skipKm,maxHopKm:hopKm(0.5,hI),loElev:lo,hiElev:hi};
}

/* ---- MUF / Ionospheric band planner (teaching estimate) ---- */
function mufEstimate(fMHz,takeoffDeg,timeOfDay,solar){
  const baseFoF2={low:{day:6.0,night:3.2},med:{day:8.8,night:4.8},high:{day:12.0,night:6.8}}[solar||"med"]||{day:8.8,night:4.8};
  const foF2=timeOfDay==="night"?baseFoF2.night:baseFoF2.day;
  const hI=timeOfDay==="night"?300:260;
  const th=Math.max(1,Math.min(90,takeoffDeg))*DEG;
  const sinA=Math.min(0.999,RE_KM/(RE_KM+hI)*Math.cos(th));
  const secA=1/Math.max(Math.sqrt(1-sinA*sinA),0.22);
  const muf=foF2*secA,fot=muf*0.85;
  const status=fMHz>muf?"penetrate":fMHz>fot?"marginal":"reflect";
  return {foF2,muf,fot,hI,status};
}

/* ---- Multi-band SWR overview across standard HF amateur bands ---- */
const HF_BANDS=[["80 ม.",3.6],["40 ม.",7.1],["30 ม.",10.12],["20 ม.",14.2],["17 ม.",18.1],["15 ม.",21.2],["12 ม.",24.94],["10 ม.",28.5]];
function multibandSwr(S,L){
  const t=S.type,z0=S.z0||50,f0=S.f;
  const direct=["randomwire","doublet","longwire","spidernvis"].includes(t);
  const md=direct?model(S,L):null;
  return HF_BANDS.map(([band,f])=>{
    let z;
    if(direct){z=zAt(md,f);}
    else if(t==="efhw"){
      /* EFHW resonates at harmonics n * f0 (n = 1, 2, 3, 4...) */
      const n=Math.max(1,Math.round(f/f0)),fn=n*f0,R0=57*(1+0.08*(n-1));
      z=[R0,R0*18*(f/fn-fn/f)];
    }else if(t==="ocfdipole"){
      /* OCF 33%/67% resonates cleanly at 1x, 2x, 4x; 3x (odd harmonic) has higher impedance */
      const n=Math.max(1,Math.round(f/f0)),fn=n*f0,isOdd3=n%3===0;
      const R0=isOdd3?165:52*(1+0.06*(n-1));
      z=[R0,R0*14*(f/fn-fn/f)];
    }else{
      const m1=model(S,L);z=zAt(m1,f);
    }
    const gL=gamma(z,z0),swr=swrOf(gL),status=swr<=2?"good":swr<=5?"atu":"hard";
    return {band,f,swr,status};
  });
}

/* ---- RF Exposure / Safe Distance estimator (FCC OET-65 / ICNIRP HF limits) ---- */
const RF_MODES={ssb:{name:"SSB (25%)",duty:0.25},cw:{name:"CW (45%)",duty:0.45},ft8:{name:"FT8 / Digital (80%)",duty:0.80},fm:{name:"FM / Carrier (100%)",duty:1.0}};
function rfExposure(watts,gainDbi,fMHz,mode,feedLossDb){
  const m=RF_MODES[mode]||RF_MODES.ssb,pW=Math.max(0.5,Number(watts)||100),f=Math.max(1,Number(fMHz)||7.1);
  const lossLin=Math.pow(10,-Math.max(0,Number(feedLossDb)||0)/10);
  const pAvg=pW*m.duty*lossLin,eirp=pAvg*Math.pow(10,(Number(gainDbi)||0)/10);
  const sCtrl=f<3?100:f<=30?900/(f*f):1.0;
  const sPub=f<1.34?100:f<=30?180/(f*f):0.2;
  /* FCC OET-65 Eq. 10 with conservative ground reflection factor 1.6 (1.6^2 = 2.56 -> 0.256 in mW/cm^2) */
  const dCtrl=Math.sqrt((0.256*eirp)/(4*Math.PI*sCtrl));
  const dPub=Math.sqrt((0.256*eirp)/(4*Math.PI*sPub));
  return {watts:pW,mode:mode||"ssb",duty:m.duty,pAvg,eirp,sCtrl,sPub,dCtrl,dPub};
}

root.AntennaRF={leOf,whipElec,magloopElec,sloperGeom,freeInfo,wireF,WHIP,GROUNDS,groundOf,CABLES,HF_BANDS,RF_MODES,feedIn,zFromGamma,hopKm,skywave,mufEstimate,multibandSwr,rfExposure,analyze,model,zAt,gamma,swrOf,bandwidth,fresnel,Ci,R12,context,field};
if(typeof module!=="undefined")module.exports=root.AntennaRF;
})(typeof window!=="undefined"?window:globalThis);

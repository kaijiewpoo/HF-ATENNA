/* Approximate RF models: radiation pattern (analytic) and feed impedance (series-RLC) for the Smith chart.
   These are teaching-grade estimates, not a NEC/method-of-moments simulation. */
(function(root){
const TAU=2*Math.PI, DEG=Math.PI/180;

/* ---- complex helpers: [re, im] ---- */
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
function csqrt(a){const m=Math.hypot(a[0],a[1]);const re=Math.sqrt((m+a[0])/2);let im=Math.sqrt(Math.max((m-a[0])/2,0));if(a[1]<0)im=-im;return [re,im];}

/* ---- ground: Fresnel reflection, average ground (er=13, sigma=5 mS/m) ---- */
function fresnel(phi,fMHz,pol){
  const s=Math.sin(phi),c2=Math.cos(phi)**2,ec=[13,-90/fMHz],r=csqrt([ec[0]-c2,ec[1]]);
  if(pol==="h")return cdiv([s-r[0],-r[1]],[s+r[0],r[1]]);
  const es=[ec[0]*s,ec[1]*s];return cdiv([es[0]-r[0],es[1]-r[1]],[es[0]+r[0],es[1]+r[1]]);
}
function gfV(phi,ctx){const G=fresnel(phi,ctx.f,"v");return Math.hypot(1+G[0],G[1])/2;}
function gfH(phi,ctx){
  const G=fresnel(phi,ctx.f,"h"),p=-2*ctx.k*ctx.h*Math.sin(phi);
  return Math.hypot(1+G[0]*Math.cos(p)-G[1]*Math.sin(p),G[1]*Math.cos(p)+G[0]*Math.sin(p));
}

/* ---- field-expedient antenna helpers ---- */
const WHIP={RG:10,QC:200,a:0.005}; /* ground-system loss (ohm), loading-coil Q, whip radius (m): stated assumptions */
const NV_BASE={nvis:"dipole"};
function sloperGeom(H,L){
  const dv=Math.max(Math.min(L*Math.SQRT1_2,H-1),0.3),dx=Math.sqrt(Math.max(L*L-dv*dv,0));
  return {dv,dx,he:H-dv,ang:Math.atan2(dx,dv)/DEG};
}
function whipElec(f,Lw){
  const lam=300/f,k=TAU/lam,x=Lw/lam,Zc=60*(Math.log(Lw/WHIP.a)-1);
  const Rr=Math.min(40*Math.PI**2*x*x,36.5),X0=-Zc/Math.tan(k*Lw);
  const Lcoil=X0<0?-X0/(TAU*f):0,Rcoil=X0<0?-X0/WHIP.QC:0,eta=Rr/(Rr+WHIP.RG+Rcoil);
  return {Rr,X0,Zc,Lcoil,Rcoil,eta,effDb:10*Math.log10(eta),Rtot:Rr+WHIP.RG+Rcoil};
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
const leOf=(type,L,n)=>type==="doublet"?L/0.95:L*(n||4)/((n||4)-0.05);
const wireF=(type,f,Le)=>{const k=TAU*f/300;return type==="longwire"?c=>lwF(c,k,Le):c=>dbF(c,k,Le);};

/* effective radiating height above ground (m) and per-type constants */
function context(S,L){
  const lam=300/S.f,k=TAU/lam,t=S.type;let h=S.H;const ctx={f:S.f,lam,k,L,type:t};
  if(t==="invv")h=S.H-L/2*0.2;
  if(t==="efhw"||t==="longwire"){const hf=2.2,dh=S.H-hf,yb=L>dh?S.H:hf+L;h=(hf+yb)/2;}
  if(t==="vert")h=1.5;
  if(t==="whip"){h=2;const w=whipElec(S.f,L);ctx.effDb=w.effDb;}
  if(t==="loop"){const s=L/4;h=Math.max(2,S.H-s)+s/2;}
  if(t==="sloper"){const g=sloperGeom(S.H,L);h=(S.H+g.he)/2;ctx.axis=[-g.dx/L,g.dv/L,0];}
  if(t==="longwire"||t==="doublet"){ctx.Le=leOf(t,L,S.n);const fi=freeInfo(wireF(t,S.f,ctx.Le));ctx.Fmax=fi.Fmax;ctx.dfree=10*Math.log10(fi.D);ctx.psiMax=fi.psiMax;ctx.Rrad=fi.Rrad;}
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
    return hw(c)*Math.sqrt(wv*gv*gv+(1-wv)*gh*gh);
  }
  if(t==="longwire")return lwF(d[0],ctx.k,ctx.Le)/ctx.Fmax*gfH(phi,ctx);
  if(t==="doublet")return dbF(d[0],ctx.k,ctx.Le)/ctx.Fmax*gfH(phi,ctx);
  return hw(d[0])*gfH(phi,ctx); /* dipole, invv, efhw, nvis */
}
const dirOf=(a,e)=>[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];
const DFREE={dipole:2.15,nvis:2.15,invv:1.8,efhw:2.0,vert:5.15,whip:4.77,sloper:2.15,loop:3.3};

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
  return {ctx,fn,best,az:ba,takeoff:be,elev,azim,gain:dfree+20*Math.log10(best)+(ctx.effDb||0),bw:(hi-lo+1)*2,psi:Math.acos(Math.min(1,Math.abs(d0[0])))/DEG};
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
const QF={dipole:14,nvis:10,invv:12,efhw:20,vert:10,loop:9,sloper:12};
function model(S,L){
  const ctx=context(S,L),t=S.type;let R0;
  if(t==="whip"){
    const w=whipElec(S.f,L),f0=S.f;
    return {f0,zf:f=>{const lam=300/f,k=TAU/lam,x=L/lam,Rr=Math.min(40*Math.PI**2*x*x,36.5),w2=TAU*f*w.Lcoil;
      return [Rr+WHIP.RG+w2/WHIP.QC,-w.Zc/Math.tan(k*L)+w2];}};
  }
  if(t==="longwire"||t==="doublet"){
    const a=0.8e-3,Zc=120*(Math.log(L/a)-1),f0=S.f,Le=ctx.Le;
    return {f0,zf:f=>{const k=TAU*f/300,Rr=freeInfo(wireF(t,f,Le)).Rrad,th=t==="doublet"?k*Le/2:k*Le,sn=Math.sin(th);
      const R=Math.min(Rr/Math.max(sn*sn,2e-3)+2,5000),X=Math.max(-8000,Math.min(8000,-Zc*Math.cos(th)/(Math.abs(sn)<1e-3?1e-3*Math.sign(sn||1):sn)));return [R,X];}};
  }
  if(t==="dipole"||t==="invv"||t==="nvis"){
    const G=fresnel(Math.PI/2,S.f,"h")[0];
    R0=73.1+G*R12(2*ctx.h,ctx.lam);if(t==="invv")R0*=0.8;
  }else if(t==="efhw")R0=2800/49;
  else if(t==="vert")R0=36;
  else if(t==="sloper")R0=42;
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
root.AntennaRF={leOf,whipElec,sloperGeom,freeInfo,wireF,WHIP,CABLES,feedIn,zFromGamma,analyze,model,zAt,gamma,swrOf,bandwidth,fresnel,Ci,R12,context,field};
if(typeof module!=="undefined")module.exports=root.AntennaRF;
})(typeof window!=="undefined"?window:globalThis);

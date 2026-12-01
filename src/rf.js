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
function groundFactor(type,phi,ctx){
  if(type==="vert"){const G=fresnel(phi,ctx.f,"v");return Math.hypot(1+G[0],G[1])/2;}
  const G=fresnel(phi,ctx.f,"h"),p=-2*ctx.k*ctx.h*Math.sin(phi);
  return Math.hypot(1+G[0]*Math.cos(p)-G[1]*Math.sin(p),G[1]*Math.cos(p)+G[0]*Math.sin(p));
}

/* effective radiating height above ground (m) for each type */
function context(S,L){
  const lam=300/S.f,k=TAU/lam;let h=S.H;
  if(S.type==="invv")h=S.H-L/2*0.2;
  if(S.type==="efhw"){const hf=2.2,dh=S.H-hf,yb=L>dh?S.H:hf+L;h=(hf+yb)/2;}
  if(S.type==="vert")h=1.5;
  if(S.type==="loop"){const s=L/4;h=Math.max(2,S.H-s)+s/2;}
  return {f:S.f,lam,k,h};
}

/* far-field amplitude toward unit vector d=[x,y,z] (y up, y>=0). Wire axis = x (loop normal = z, vertical axis = y). */
function field(type,d,ctx){
  const phi=Math.asin(Math.min(1,Math.max(0,d[1])));let elem;
  if(type==="loop")elem=0.1+0.9*Math.abs(d[2]);
  else{const c=type==="vert"?d[1]:d[0],s=Math.sqrt(Math.max(0,1-c*c));elem=s<1e-6?0:Math.cos(Math.PI/2*c)/s;}
  return elem*groundFactor(type,phi,ctx);
}
const dirOf=(a,e)=>[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];
const DFREE={dipole:2.15,invv:1.8,efhw:2.0,vert:5.15,loop:3.3};

function analyze(S,L){
  const ctx=context(S,L),fn=(a,e)=>field(S.type,dirOf(a,e),ctx);
  let best=0,ba=0,be=0;
  for(let e=0;e<=90;e++)for(let a=0;a<360;a+=3){const v=fn(a*DEG,e*DEG);if(v>best){best=v;ba=a;be=e;}}
  if(best<=0)best=1e-9;
  const cut=(az)=>{const o=[];for(let t=0;t<=180;t+=2){const up=t<=90;o.push(fn((up?az:az+180)*DEG,(up?t:180-t)*DEG)/best);}return o;};
  let elev=cut(ba);
  /* a flat-topped lobe (low dipole) has no sharp peak: report the centre of the region within 3% of the maximum */
  let sum=0,cnt=0;for(let t=0;t<=90;t+=2){if(elev[t/2]>=0.97){sum+=t;cnt++;}}
  if(cnt)be=Math.round(sum/cnt);
  const azim=[];for(let a=0;a<360;a+=3)azim.push(fn(a*DEG,be*DEG)/best);
  const i=Math.round(be/2);let lo=i,hi=i;
  while(lo>0&&elev[lo-1]>=Math.SQRT1_2)lo--;while(hi<elev.length-1&&elev[hi+1]>=Math.SQRT1_2)hi++;
  return {ctx,fn,best,az:ba,takeoff:be,elev,azim,gain:DFREE[S.type]+20*Math.log10(best),bw:(hi-lo+1)*2};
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
const QF={dipole:14,invv:12,efhw:20,vert:10,loop:9};
function model(S,L){
  const ctx=context(S,L);let R0;
  if(S.type==="dipole"||S.type==="invv"){
    const G=fresnel(Math.PI/2,S.f,"h")[0];
    R0=73.1+G*R12(2*ctx.h,ctx.lam);if(S.type==="invv")R0*=0.8;
  }else if(S.type==="efhw")R0=2800/49;
  else if(S.type==="vert")R0=36;
  else R0=105;
  return {R0:Math.max(R0,5),Q:QF[S.type],f0:S.f};
}
const zAt=(m,f)=>[m.R0,m.R0*m.Q*(f/m.f0-m.f0/f)];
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
const CABLES={rg58:{name:"RG-58",vf:.66,a:4.6},rg8x:{name:"RG-8X",vf:.78,a:3.8},rg213:{name:"RG-213",vf:.66,a:2.1},lmr400:{name:"LMR-400",vf:.85,a:1.55}};
function feedIn(gL,f,cable,len){
  if(!cable||!(len>0))return {g:gL,loss:0};
  const al=cable.a*Math.sqrt(f/10)/100/8.685889638,be=TAU*f/(cable.vf*299.79),mag=Math.exp(-2*al*len),ph=-2*be*len;
  const g=[mag*(gL[0]*Math.cos(ph)-gL[1]*Math.sin(ph)),mag*(gL[0]*Math.sin(ph)+gL[1]*Math.cos(ph))];
  const pl=1-(gL[0]**2+gL[1]**2),pin=1-(g[0]**2+g[1]**2);
  return {g,loss:-10*Math.log10(Math.max(mag*pl/pin,1e-9))};
}
const zFromGamma=(g,z0)=>{const z=cdiv([1+g[0],g[1]],[1-g[0],-g[1]]);return [z[0]*z0,z[1]*z0];};
root.AntennaRF={CABLES,feedIn,zFromGamma,analyze,model,zAt,gamma,swrOf,bandwidth,fresnel,Ci,R12,context,field};
if(typeof module!=="undefined")module.exports=root.AntennaRF;
})(typeof window!=="undefined"?window:globalThis);

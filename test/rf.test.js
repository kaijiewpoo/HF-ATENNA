const test=require("node:test"),assert=require("node:assert");
const RF=require("../src/rf.js"),{calc}=require("../src/calc.js");
const near=(a,b,e)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
const S=(type,f=7.1,H=10)=>({type,f,k:1,H});
test("Ci(1) matches the known value",()=>near(RF.Ci(1),0.3374,1e-3));
test("R12 -> 73.1 as spacing -> 0",()=>near(RF.R12(0.01,42),73.1,1.5));
test("grazing reflection is -1 for horizontal polarisation",()=>near(RF.fresnel(0,7.1,"h")[0],-1,1e-6));
test("dipole: broadside lobe, null along wire, takeoff in 10-90 deg",()=>{
  const a=RF.analyze(S("dipole",7.1,10),calc(S("dipole")).L);
  assert.ok(Math.abs(a.az-90)<=3||Math.abs(a.az-270)<=3);assert.ok(a.takeoff>=10&&a.takeoff<=90);
  assert.ok(a.gain>3&&a.gain<9);
});
test("dipole at 0.5 lambda height peaks lower than at 0.15 lambda",()=>{
  const lam=300/7.1,lo=RF.analyze(S("dipole",7.1,lam*.15),calc(S("dipole")).L),hi=RF.analyze(S("dipole",7.1,lam*.5),calc(S("dipole")).L);
  assert.ok(hi.takeoff<lo.takeoff);
});
test("vertical is omnidirectional with low takeoff",()=>{
  const a=RF.analyze(S("vert",14.2),calc(S("vert",14.2)).L);
  assert.ok(a.takeoff<=40);const mx=Math.max(...a.azim),mn=Math.min(...a.azim);near(mn/mx,1,1e-6);
});
test("Smith model: SWR 1 at resonance when R0 = Z0, grows off resonance",()=>{
  const m={R0:50,Q:14,f0:7.1};near(RF.swrOf(RF.gamma(RF.zAt(m,7.1),50)),1,1e-9);
  assert.ok(RF.swrOf(RF.gamma(RF.zAt(m,7.1*1.05),50))>2);
});
test("bandwidth is centred on f0 and null when SWR>2 at f0",()=>{
  const b=RF.bandwidth({R0:50,Q:14,f0:7.1},50);assert.ok(b.lo<7.1&&b.hi>7.1);
  assert.strictEqual(RF.bandwidth({R0:200,Q:14,f0:7.1},50),null);
});
test("|Gamma| < 1 for every type across the sweep",()=>{
  for(const t of ["dipole","invv","efhw","vert","loop","moxon","whip","nvis","sloper","longwire","doublet","randomwire","invertedl","spidernvis","ocfdipole","magloop"]){
    const s={...S(t),whipL:3,whipRg:10,whipQc:200,n:4,fd:7.1,rwL:16.2,hVert:5,invLMode:"1/4",f2:9.5,spiderBand:"both",loopD:1.0,loopTube:22};
    const m=RF.model(s,calc(s).L);
    for(let f=6.7;f<=7.5;f+=.05){const g=RF.gamma(RF.zAt(m,f),50);assert.ok(Math.hypot(g[0],g[1])<1,`${t} @ ${f}`);}
  }
});
test("R12 matches textbook values (0.25λ: 40.8, 0.5λ: -12.5, 1λ: 4.0 ohm)",()=>{
  const lam=42.25;near(RF.R12(.25*lam,lam),40.8,.2);near(RF.R12(.5*lam,lam),-12.5,.2);near(RF.R12(lam,lam),4.0,.2);
});
test("flat-topped low dipole reports a centred takeoff, not an arbitrary edge of the plateau",()=>{
  const a=RF.analyze(S("dipole",7.1,10),calc(S("dipole")).L);assert.ok(a.takeoff>=60&&a.takeoff<=80,"takeoff "+a.takeoff);
});
test("feedline: lossless half-wave repeats the load, quarter-wave inverts it",()=>{
  const c={vf:.66,a:0},f=7.1,lam=.66*299.79/f;
  const h=RF.feedIn([.5,.2],f,c,lam/2).g,q=RF.feedIn([.5,.2],f,c,lam/4).g;
  near(h[0],.5,1e-9);near(h[1],.2,1e-9);near(q[0],-.5,1e-9);near(q[1],-.2,1e-9);
});
test("feedline: matched load loses exactly the cable attenuation, scaled by sqrt(f)",()=>{
  const c=RF.CABLES.rg213;near(RF.feedIn([0,0],10,c,100).loss,2.1,1e-9);near(RF.feedIn([0,0],40,c,100).loss,4.2,1e-9);
});
test("feedline: mismatch loss is never negative and SWR at the transmitter is lower with a lossy cable",()=>{
  const gL=[.6,0],r=RF.feedIn(gL,14,RF.CABLES.rg58,50);assert.ok(r.loss>0);
  assert.ok(RF.swrOf(r.g)<RF.swrOf(gL));
});
test("zFromGamma round-trips gamma",()=>{const z=RF.zFromGamma(RF.gamma([75,20],50),50);near(z[0],75,1e-9);near(z[1],20,1e-9);});
test("ground types change Fresnel reflection and vertical takeoff/gain",()=>{
  const res={};
  for(const g of ["poor","avg","good","salt"]){
    const s={type:"vert",f:14.2,k:1,H:10,ground:g};
    res[g]=RF.analyze(s,calc(s).L);
  }
  assert.ok(res.salt.takeoff<res.avg.takeoff&&res.avg.takeoff<=res.poor.takeoff);
  assert.ok(res.salt.gain>res.good.gain&&res.good.gain>res.avg.gain&&res.avg.gain>res.poor.gain);
});
test("invertedl blends vertical DX and horizontal NVIS by h_vert",()=>{
  const loS={type:"invertedl",f:7.1,k:1,H:10,hVert:2,invLMode:"1/4"};
  const hiS={type:"invertedl",f:7.1,k:1,H:10,hVert:8,invLMode:"1/4"};
  const lo=RF.analyze(loS,calc(loS).L),hi=RF.analyze(hiS,calc(hiS).L);
  assert.ok(lo.takeoff>=60,"low h_vert should be NVIS, got "+lo.takeoff);
  assert.ok(hi.takeoff<30,"high h_vert should be DX <30, got "+hi.takeoff);
});
test("spidernvis is omnidirectional NVIS with dual-band SWR dips",()=>{
  const sp={type:"spidernvis",f:5.4,f2:7.5,k:1,H:3,spiderBand:"both"};
  const r=calc(sp),a=RF.analyze(sp,r.L),m=RF.model(sp,r.L);
  assert.ok(a.takeoff>=70&&a.takeoff<=90,"takeoff "+a.takeoff);
  const mx=Math.max(...a.azim),mn=Math.min(...a.azim);near(mn/mx,1,0.05);
  const s1=RF.swrOf(RF.gamma(RF.zAt(m,5.4),50)),smid=RF.swrOf(RF.gamma(RF.zAt(m,6.4),50)),s2=RF.swrOf(RF.gamma(RF.zAt(m,7.5),50));
  assert.ok(s1<=2&&s2<=2&&smid>4,`expected dips at 5.4 (${s1}) & 7.5 (${s2}) and high mid (${smid})`);
});
test("sloper has ~2-3 dB directional bias toward sloping wire (+x)",()=>{
  const s=S("sloper",7.1,10),ctx=RF.context(s,calc(s).L);
  const el=2*Math.PI/180,c=Math.cos(el),sn=Math.sin(el);
  const fwd=RF.field("sloper",[c,sn,0],ctx),bak=RF.field("sloper",[-c,sn,0],ctx);
  const db=20*Math.log10(fwd/bak);
  assert.ok(db>=2.0&&db<=3.6,"sloper forward bias dB: "+db);
});
test("nvis reflector wire toggle increases gain by 1.5-2.0 dB",()=>{
  const s0={type:"nvis",f:7.1,k:1,H:3,nvisRef:false},s1={type:"nvis",f:7.1,k:1,H:3,nvisRef:true};
  const d=RF.analyze(s1,calc(s1).L).gain-RF.analyze(s0,calc(s0).L).gain;
  assert.ok(d>=1.5&&d<=2.1,"reflector delta "+d);
});
test("skywave calculates single-hop distance and skip zone",()=>{
  const nvis=RF.skywave(85,55,90,280,40);
  assert.strictEqual(nvis.skipKm,0);
  const dxF=RF.skywave(20,10,35,280,40),dxE=RF.skywave(20,10,35,110,40);
  assert.ok(dxF.mainKm>1000&&dxF.skipKm>400);
  assert.ok(dxF.mainKm>dxE.mainKm);
});
test("moxon has high forward gain and >15 dB front-to-back ratio",()=>{
  const s={type:"moxon",f:14.2,k:1,H:12},r=calc(s),a=RF.analyze(s,r.L),ctx=RF.context(s,r.L);
  const el=a.takeoff*Math.PI/180,fwd=RF.field("moxon",[0,Math.sin(el),Math.cos(el)],ctx),bak=RF.field("moxon",[0,Math.sin(el),-Math.cos(el)],ctx);
  assert.ok(a.gain>=10&&20*Math.log10(fwd/bak)>15);
});
test("magloop has deep null along loop normal (z-axis)",()=>{
  const s={type:"magloop",f:14.2,k:1,H:2,loopD:1.0,loopTube:22},ctx=RF.context(s,calc(s).L);
  const el=20*Math.PI/180,inPlane=RF.field("magloop",[Math.cos(el),Math.sin(el),0],ctx),onAxis=RF.field("magloop",[0,0,1],ctx);
  assert.ok(inPlane>0&&onAxis===0);
});
test("mufEstimate reflects daytime DX and penetrates nighttime high-angle 20m",()=>{
  assert.strictEqual(RF.mufEstimate(14.2,25,"day","med").status,"reflect");
  assert.strictEqual(RF.mufEstimate(14.2,80,"night","med").status,"penetrate");
});
test("multibandSwr evaluates all 8 HF bands realistically for EFHW, OCF, and Random Wire",()=>{
  const efhw=RF.multibandSwr({type:"efhw",f:7.1,k:1,H:10,z0:50},calc({type:"efhw",f:7.1,k:1,H:10}).L);
  assert.strictEqual(efhw.length,8);
  assert.strictEqual(efhw.find(b=>b.f===7.1).status,"good");
  assert.strictEqual(efhw.find(b=>b.f===14.2).status,"good");
  assert.strictEqual(efhw.find(b=>b.f===21.2).status,"good");
  const ocf=RF.multibandSwr({type:"ocfdipole",f:7.1,k:1,H:10,z0:50},calc({type:"ocfdipole",f:7.1,k:1,H:10}).L);
  assert.strictEqual(ocf.find(b=>b.f===7.1).status,"good");
  assert.strictEqual(ocf.find(b=>b.f===14.2).status,"good");
  assert.ok(ocf.find(b=>b.f===21.2).swr>2.5,"OCF 3rd harmonic should have higher SWR than even harmonics");
  const rw=RF.multibandSwr({type:"randomwire",f:7.1,k:1,H:10,rwL:16.2,z0:50},16.2);
  assert.ok(rw.every(b=>Number.isFinite(b.swr)&&b.swr>=1));
});
test("rfExposure computes realistic FCC OET-65 safe distances",()=>{
  const ssb=RF.rfExposure(100,6.5,14.2,"ssb",0),ft8=RF.rfExposure(100,6.5,14.2,"ft8",0);
  assert.ok(ssb.dPub>ssb.dCtrl&&ssb.dCtrl>0.5);
  assert.ok(ft8.dPub>ssb.dPub&&ft8.dPub>2.0&&ft8.dPub<4.0,"FT8 100W 20m dipole public dist ~2.9m, got "+ft8.dPub);
  const lossy=RF.rfExposure(100,6.5,14.2,"ft8",3);
  assert.ok(lossy.dPub<ft8.dPub,"feedline loss reduces radiated EIRP and safe distance");
});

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
  for(const t of ["dipole","invv","efhw","vert","loop"]){const s=S(t),m=RF.model(s,calc(s).L);
    for(let f=6.7;f<=7.5;f+=.05){const g=RF.gamma(RF.zAt(m,f),50);assert.ok(Math.hypot(g[0],g[1])<1);}}
});
test("R12 matches textbook values (0.25λ: 40.8, 0.5λ: -12.5, 1λ: 4.0 ohm)",()=>{
  const lam=42.25;near(RF.R12(.25*lam,lam),40.8,.2);near(RF.R12(.5*lam,lam),-12.5,.2);near(RF.R12(lam,lam),4.0,.2);
});
test("flat-topped low dipole reports a centred takeoff, not an arbitrary edge of the plateau",()=>{
  const a=RF.analyze(S("dipole",7.1,10),calc(S("dipole")).L);assert.ok(a.takeoff>=60&&a.takeoff<=80,"takeoff "+a.takeoff);
});

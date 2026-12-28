const test=require("node:test"),assert=require("node:assert");
const {calc,RW_PRESETS,buildNec}=require("../src/calc.js");
const near=(a,b,e=0.01)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test("dipole 7.1 MHz",()=>{const r=calc({type:"dipole",f:7.1,k:1,H:10});near(r.L,142.5/7.1);near(r.rows[1][1],r.L/2);});
test("insulated wire is 3% shorter",()=>{const a=calc({type:"dipole",f:14.2,k:1,H:10}),b=calc({type:"dipole",f:14.2,k:.97,H:10});near(b.L/a.L,.97,1e-9);});
test("inverted-V is 3% shorter than dipole",()=>{const d=calc({type:"dipole",f:7.1,k:1,H:12}),v=calc({type:"invv",f:7.1,k:1,H:12});near(v.L/d.L,.97,1e-9);});
test("vertical quarter wave",()=>{near(calc({type:"vert",f:14.2,k:1,H:10}).L,71.3/14.2);});
test("loop perimeter",()=>{near(calc({type:"loop",f:14.2,k:1,H:10}).L,306.3/14.2);});
test("wavelength",()=>{near(calc({type:"dipole",f:10,k:1,H:10}).lam,30);});
test("randomwire presets and half-wave multiple warning",()=>{
  assert.deepStrictEqual(RW_PRESETS,[10.8,12.5,16.2,21.6,25.6,32.6]);
  const safe=calc({type:"randomwire",f:7.1,k:1,H:10,rwL:16.2});
  assert.strictEqual(safe.nearHalfWave,false);
  assert.match(safe.bal,/9:1/);assert.match(safe.bal,/ATU/);assert.match(safe.bal,/Counterpoise/);
  const warn=calc({type:"randomwire",f:7.1,k:1,H:10,rwL:150/7.1});
  assert.strictEqual(warn.nearHalfWave,true);
  assert.strictEqual(warn.nNear,1);
});
test("invertedl quarter-wave and 3/4-wave formulas",()=>{
  const q=calc({type:"invertedl",f:7.1,k:1,H:10,hVert:4,invLMode:"1/4"});
  near(q.L,71.3/7.1);near(q.hv,4);near(q.lh,q.L-4);near(q.hv+q.lh,q.L,1e-9);
  const tq=calc({type:"invertedl",f:7.1,k:1,H:10,hVert:10,invLMode:"3/4"});
  near(tq.L,3*71.3/7.1);near(tq.hv+tq.lh,tq.L,1e-9);
});
test("spidernvis dual-band lengths follow 142.5/f*k*0.97",()=>{
  const r=calc({type:"spidernvis",f:5.4,f2:7.5,k:1,H:3,spiderBand:"both"});
  near(r.L1,142.5/5.4*0.97);near(r.L2,142.5/7.5*0.97);
  const r2=calc({type:"spidernvis",f:5.4,f2:7.5,k:0.97,H:3,spiderBand:"2"});
  near(r2.L,142.5/7.5*0.97*0.97);
});
test("whip custom R_ground and Q_coil affect efficiency",()=>{
  const bad=calc({type:"whip",f:14.2,k:1,H:10,whipL:3,whipRg:25,whipQc:80});
  const good=calc({type:"whip",f:14.2,k:1,H:10,whipL:3,whipRg:4,whipQc:300});
  assert.ok(good.eta>bad.eta);assert.strictEqual(good.rg,4);assert.strictEqual(good.qc,300);
});
test("buildNec produces valid 4nec2/EZNEC cards for core antennas",()=>{
  for(const type of ["dipole","invv","vert","invertedl","ocfdipole","moxon","magloop"]){
    const deck=buildNec({type,f:14.2,k:1,H:10,hVert:4,invLMode:"1/4",ground:"good",loopD:1.0,loopTube:22});
    for(const card of ["CM ","HF Antenna Atelier","kaijiewpoo.github.io/HF-ATENNA","CE\n","GW 1 ","GE 1\n","GN 2 0 0 0 20 0.03","EX 0 ","FR 0 1 0 0 14.2 0","RP 0 ","EN\n"]){
      assert.ok(deck.includes(card),`${type} missing ${card}`);
    }
  }
});
test("ocfdipole splits 33% / 67% of half-wave dipole",()=>{
  const r=calc({type:"ocfdipole",f:7.1,k:1,H:10});
  near(r.L,142.5/7.1);near(r.Ls/r.L,0.33,1e-6);near(r.Ll/r.L,0.67,1e-6);
});
test("magloop efficiency, capacitance, and voltage scale realistically",()=>{
  const s1=calc({type:"magloop",f:14.2,k:1,H:2,loopD:0.8,loopTube:22});
  const s2=calc({type:"magloop",f:14.2,k:1,H:2,loopD:1.4,loopTube:22});
  assert.ok(s2.eta>s1.eta&&s1.eta>0.2&&s2.eta>0.7);
  assert.ok(s1.CpF>20&&s1.CpF<150&&s1.Vcap100>2000);
});
test("moxon dimensions follow Cebik ratios",()=>{
  const r=calc({type:"moxon",f:14.2,k:1,H:10}),lam=300/14.2;
  near(r.A,0.36*lam,0.02);near(r.E,r.B+r.C+r.D,1e-9);
});

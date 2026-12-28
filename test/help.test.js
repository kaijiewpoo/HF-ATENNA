const test=require("node:test"),assert=require("node:assert");
const H=require("../src/help.js");
test("every related key points to an existing help entry",()=>{
  for(const [k,e] of Object.entries(H))for(const r of e.rel||[])assert.ok(H[r],`${k} -> ${r}`);
});
test("every entry has a title and body; all 16 antenna types are covered",()=>{
  for(const [k,e] of Object.entries(H)){assert.ok(e.t,k);assert.ok(e.h,k);}
  for(const t of ["dipole","invv","efhw","vert","loop","moxon","whip","nvis","sloper","longwire","doublet","randomwire","invertedl","spidernvis","ocfdipole","magloop"])assert.ok(H["type_"+t],t);
  for(const k of ["unun9","balunpower","winding","rfexp","skywave","muf"])assert.ok(H[k],k);
});
test("dynamic entries render with sample state and contain no NaN/undefined",()=>{
  const x={S:{f:14.2,H:10,type:"dipole",whipL:3},A:{takeoff:70,gain:6.5,bw:130},R:{D:1.0,CpF:51.3,Vcap100:5300,eta:0.58,effDb:-2.4,rg:10,qc:200,rows:[[0,0],[0,0],[0,0],["Rr",5],["Rg",10],["L",12]]},lam:21.13,swrA:1.5,swrT:1.4,fs:14.2};
  for(const [k,e] of Object.entries(H)){const h=typeof e.h==="function"?e.h(x):e.h;assert.ok(!/undefined|NaN/.test(h),k);}
});

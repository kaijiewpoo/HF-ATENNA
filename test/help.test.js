const test=require("node:test"),assert=require("node:assert");
const H=require("../src/help.js");
test("every related key points to an existing help entry",()=>{
  for(const [k,e] of Object.entries(H))for(const r of e.rel||[])assert.ok(H[r],`${k} -> ${r}`);
});
test("every entry has a title and body; all 13 antenna types are covered",()=>{
  for(const [k,e] of Object.entries(H)){assert.ok(e.t,k);assert.ok(e.h,k);}
  for(const t of ["dipole","invv","efhw","vert","loop","whip","nvis","sloper","longwire","doublet","randomwire","invertedl","spidernvis"])assert.ok(H["type_"+t],t);
  for(const k of ["unun9","balunpower","skywave"])assert.ok(H[k],k);
});
test("dynamic entries render with sample state and contain no NaN/undefined",()=>{
  const x={S:{f:7.1,H:10,type:"dipole",whipL:3},A:{takeoff:70,gain:6.5,bw:130},R:{eta:0.4,effDb:-4,rg:10,qc:200,rows:[[0,0],[0,0],[0,0],["Rr",5],["Rg",10],["L",12]]},lam:42.25,swrA:1.5,swrT:1.4,fs:7.1};
  for(const [k,e] of Object.entries(H)){const h=typeof e.h==="function"?e.h(x):e.h;assert.ok(!/undefined|NaN/.test(h),k);}
});

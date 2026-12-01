const test=require("node:test"),assert=require("node:assert");
const H=require("../src/help.js");
test("every related key points to an existing help entry",()=>{
  for(const [k,e] of Object.entries(H))for(const r of e.rel||[])assert.ok(H[r],`${k} -> ${r}`);
});
test("every entry has a title and body; the five antenna types are covered",()=>{
  for(const [k,e] of Object.entries(H)){assert.ok(e.t,k);assert.ok(e.h,k);}
  for(const t of ["dipole","invv","efhw","vert","loop"])assert.ok(H["type_"+t],t);
});
test("dynamic entries render with sample state and contain no NaN/undefined",()=>{
  const x={S:{f:7.1,H:10,type:"dipole"},A:{takeoff:70,gain:6.5,bw:130},lam:42.25,swrA:1.5,swrT:1.4,fs:7.1};
  for(const [k,e] of Object.entries(H)){const h=typeof e.h==="function"?e.h(x):e.h;assert.ok(!/undefined|NaN/.test(h),k);}
});

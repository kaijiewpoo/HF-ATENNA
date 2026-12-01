const test=require("node:test"),assert=require("node:assert");
const {calc}=require("../src/calc.js");
const near=(a,b,e=0.01)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test("dipole 7.1 MHz",()=>{const r=calc({type:"dipole",f:7.1,k:1,H:10});near(r.L,142.5/7.1);near(r.rows[1][1],r.L/2);});
test("insulated wire is 3% shorter",()=>{const a=calc({type:"dipole",f:14.2,k:1,H:10}),b=calc({type:"dipole",f:14.2,k:.97,H:10});near(b.L/a.L,.97,1e-9);});
test("inverted-V is 3% shorter than dipole",()=>{const d=calc({type:"dipole",f:7.1,k:1,H:12}),v=calc({type:"invv",f:7.1,k:1,H:12});near(v.L/d.L,.97,1e-9);});
test("vertical quarter wave",()=>{near(calc({type:"vert",f:14.2,k:1,H:10}).L,71.3/14.2);});
test("loop perimeter",()=>{near(calc({type:"loop",f:14.2,k:1,H:10}).L,306.3/14.2);});
test("wavelength",()=>{near(calc({type:"dipole",f:10,k:1,H:10}).lam,30);});

const test=require("node:test"),assert=require("node:assert");
const EX=require("../src/exercises.js"),RF=require("../src/rf.js"),{calc}=require("../src/calc.js");
const base={type:"dipole",f:7.1,k:1,H:10,z0:50,cable:"",len:0,whipL:3,n:4,fd:7.1};
function ctx(S){
  const R=calc(S),A=RF.analyze(S,R.L),MD=RF.model(S,R.L);
  const gL=RF.gamma(RF.zAt(MD,S.f),S.z0),loss=RF.feedIn(gL,S.f,RF.CABLES[S.cable],S.len).loss;
  return {S,A,R,MD,loss};
}
for(const e of EX){
  test(`exercise "${e.id}": starting state fails, listed solution passes`,()=>{
    const s0={...base,...e.setup};assert.strictEqual(e.check(ctx(s0)).ok,false,"setup should not already pass");
    const s1={...s0,...e.solution};const r=e.check(ctx(s1));assert.ok(r.ok,r.msg);
  });
}
test("a wrong antenna type is rejected with guidance",()=>{
  const r=EX.find(e=>e.id==="nvis").check(ctx({...base,type:"dipole"}));assert.strictEqual(r.ok,false);assert.match(r.msg,/ตั้งค่าโจทย์/);
});

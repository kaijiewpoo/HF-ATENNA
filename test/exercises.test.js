const test=require("node:test"),assert=require("node:assert");
const EX=require("../src/exercises.js"),RF=require("../src/rf.js"),{calc}=require("../src/calc.js");
const base={type:"dipole",f:7.1,k:1,H:10,z0:50,cable:"",len:0,whipL:3,whipRg:10,whipQc:200,n:4,fd:7.1,rwL:16.2,hVert:5,invLMode:"1/4",f2:7.5,spiderBand:"both",ground:"avg",nvisRef:false,efhwChoke:true,loopD:1.0,loopTube:22};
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
  const r=EX.find(e=>e.id==="nvis").check(ctx({...base,type:"dipole"}));assert.strictEqual(r.ok,false);assert.match(r.msg,/เริ่มโจทย์/);
});

const test=require("node:test"),assert=require("node:assert"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"..");
test("every script/stylesheet in index.html carries the service-worker cache version",()=>{
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8"),sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
  const v=sw.match(/VERSION="hf-antenna-v(\d+)"/)[1];
  const refs=[...html.matchAll(/(?:src|href)="((?:src|vendor)\/[^"]+)"/g)].map(m=>m[1]);
  assert.ok(refs.length>=8,"found "+refs.length);
  for(const r of refs)assert.ok(r.endsWith("?v="+v),`${r} should end with ?v=${v}`);
});

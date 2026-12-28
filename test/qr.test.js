const test=require("node:test"),assert=require("node:assert");
const QR=require("../src/qr.js");
test("QR format and version info match ISO/IEC 18004",()=>{
  assert.strictEqual(QR.formatBits(0),0x77C4);
  assert.strictEqual(QR.versionBits(7),0x07C94);
});
test("QR encodes short and long share URLs with valid finder patterns",()=>{
  const q1=QR.encode("https://kaijiewpoo.github.io/HF-ATENNA/");
  assert.ok(q1.version>=2&&q1.size===4*q1.version+17);
  /* top-left 7x7 finder outer border must be dark */
  for(let i=0;i<7;i++){assert.strictEqual(q1.grid[0][i],1);assert.strictEqual(q1.grid[6][i],1);assert.strictEqual(q1.grid[i][0],1);assert.strictEqual(q1.grid[i][6],1);}
  const longUrl="https://kaijiewpoo.github.io/HF-ATENNA/#t=invertedl&f=7.1&hv=7&g=salt&io=280&mt=night&ms=med";
  const svg=QR.qrSvg(longUrl,104);
  assert.ok(svg.startsWith("<svg")&&svg.includes('fill="#111"')&&svg.endsWith("</svg>"));
});

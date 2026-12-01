/* Pure antenna formulas. S = {type, f (MHz), k (wire factor), H (m)} */
(function(root){
function calc(S){
  const {type,f,k,H}=S, lam=300/f, D=142.5/f*k;
  const base={lam};
  if(type==="dipole"){const L=D;return {...base,L,name:"ความยาวรวม",rows:[["ความยาวรวม",L],["แต่ละข้าง",L/2],["ตัดจริง ข้างละ (+5%)",L/2*1.05]],z:"≈ 50–73 Ω",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};}
  if(type==="invv"){const L=D*0.97,leg=L/2,end=H-leg*0.5;return {...base,L,leg,end,name:"ความยาวรวม",rows:[["ความยาวรวม",L],["แต่ละข้าง",leg],["ตัดจริง ข้างละ (+5%)",leg*1.05],["ระยะห่างปลายสองข้าง",2*leg*0.866],["ความสูงปลายสาย",Math.max(end,0)]],z:"≈ 45–55 Ω",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};}
  if(type==="efhw"){const L=D;return {...base,L,name:"ความยาวสายแผ่",rows:[["สายแผ่ (½λ)",L],["ตัดจริง (+5%)",L*1.05],["Counterpoise ≈ 0.05λ",15/f*k]],z:"≈ 2,500–4,000 Ω",bal:"UN-UN 1:49 หรือ 1:64",feed:"สาย 50 Ω + choke"};}
  if(type==="vert"){const R=71.3/f*k,r=75/f*k;return {...base,L:R,name:"ความยาวแท่งตั้ง",rows:[["แท่งตั้ง (¼λ)",R],["เรเดียล ×4 (+5%)",r],["จุดป้อนสูงจากพื้น",1.5]],z:"≈ 36 Ω (เรเดียลตก 45° ≈ 50 Ω)",bal:"Choke 1:1",feed:"สาย 50 Ω"};}
  const C=306.3/f*k;return {...base,L:C,name:"เส้นรอบวง",rows:[["เส้นรอบวง (1λ)",C],["ด้านละ (สี่เหลี่ยม)",C/4],["ตัดจริง ด้านละ (+5%)",C/4*1.05]],z:"≈ 100–120 Ω",bal:"Balun 1:2 หรือสาย 75 Ω ¼λ",feed:"สาย 50 Ω"};
}

root.AntennaCalc={calc};
if(typeof module!=="undefined")module.exports={calc};
})(typeof window!=="undefined"?window:globalThis);

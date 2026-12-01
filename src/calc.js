/* Pure antenna formulas. S = {type, f (MHz), k (wire factor), H (m)} */
(function(root){
const RF=()=>typeof module!=="undefined"?require("./rf.js"):root.AntennaRF;
const fmtZ=z=>`≈ ${z[0]>=1000?(Math.round(z[0]/10)*10).toLocaleString("en-US"):z[0].toFixed(0)} ${z[1]<0?"−":"+"} j${Math.abs(z[1])>=1000?(Math.round(Math.abs(z[1])/10)*10).toLocaleString("en-US"):Math.abs(z[1]).toFixed(0)} Ω`;
function calc(S){
  const {type,f,k,H}=S, lam=300/f, D=142.5/f*k;
  const base={lam};
  if(type==="nvis"){const L=D;return {...base,L,name:"ความยาวรวม",rows:[["ความยาวรวม",L],["แต่ละข้าง",L/2],["ตัดจริง ข้างละ (+5%)",L/2*1.05],["ความสูงที่แนะนำ (≈ 0.15λ)",0.15*lam],["ลวดสะท้อนบนพื้น (+5%)",L*1.05]],z:"≈ 25–50 Ω (ต่ำกว่าปกติเพราะอยู่ใกล้พื้น)",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};}
  if(type==="whip"){
    const Lw=S.whipL||3,w=RF().whipElec(f,Lw);
    return {...base,L:Lw,eta:w.eta,effDb:w.effDb,name:"ความยาวเสาแส้",rows:[["เสาแส้ที่ใช้",Lw],["เทียบ ¼λ ที่ความถี่นี้",71.3/f*k],["ความยาวไฟฟ้า h/λ",Lw/lam,"λ"],["ความต้านทานแผ่คลื่น Rr",w.Rr,"Ω"],["ขดลวดโหลดที่ฐาน",w.Lcoil,"µH"],["ประสิทธิภาพ (ประมาณ)",w.eta*100,"%"],["สูญเสียเทียบสายอากาศอุดมคติ",-w.effDb,"dB"]],z:`≈ ${w.Rtot.toFixed(1)} Ω (รวมกราวด์และขดลวด)`,bal:"เครื่องจูน (ATU) ที่ฐานเสา",feed:"สาย 50 Ω จาก ATU"};
  }
  if(type==="sloper"){
    const L=71.3/f*k,g=RF().sloperGeom(H,L);
    return {...base,L,end:g.he,name:"ความยาวลวดสลิง (¼λ)",rows:[["ลวดสลิง (¼λ)",L],["ตัดจริง (+5%)",L*1.05],["ความสูงยอดเสา",H],["ปลายล่างสูงจากพื้น",g.he],["ระยะปลายห่างเสา",g.dx],["มุมจากแนวดิ่ง",g.ang,"°"]],z:"≈ 35–50 Ω",bal:"Choke 1:1 ที่จุดป้อน",feed:"สาย 50 Ω ลงตามเสา"};
  }
  if(type==="longwire"){
    const n=S.n||4,L=150*(n-0.05)/f*k,R=RF(),fi=R.freeInfo(R.wireF("longwire",f,R.leOf("longwire",L,n)));
    return {...base,L,n,psi:fi.psiMax,name:"ความยาวลวด",rows:[[`ลวดยาว (${n} ครึ่งคลื่น)`,L],["ความยาวเป็นแลมบ์ดา",L/lam,"λ"],["ตัดจริง (+5%)",L*1.05],["Counterpoise ≥ 0.05λ",15/f*k],["มุมลำหลักจากแนวสาย (อากาศอิสระ)",fi.psiMax,"°"]],z:"สูงมากและไม่แน่นอน (ต้องใช้ ATU)",bal:"UN-UN 1:49 หรือ ATU + counterpoise",feed:"ATU ที่จุดป้อน"};
  }
  if(type==="doublet"){
    const fd=S.fd||7.1,L=142.5/fd*k,R=RF(),fi=R.freeInfo(R.wireF("doublet",f,R.leOf("doublet",L))),z=R.model({...S,type:"doublet"},L).zf(f);
    return {...base,L,ratio:L/lam,psi:fi.psiMax,name:"ความยาวรวม",rows:[[`ความยาวรวม (½λ ที่ ${fd} MHz)`,L],["แต่ละข้าง",L/2],[`ความยาวไฟฟ้าที่ ${f} MHz`,L/lam,"λ"],["มุมลำหลักจากแนวสาย (อากาศอิสระ)",fi.psiMax,"°"]],z:fmtZ(z)+" (ประมาณ)",bal:"ATU + Balun 4:1 หรือ 1:1",feed:"สายคู่เปิด 450 Ω → ATU"};
  }
  if(type==="dipole"){const L=D;return {...base,L,name:"ความยาวรวม",rows:[["ความยาวรวม",L],["แต่ละข้าง",L/2],["ตัดจริง ข้างละ (+5%)",L/2*1.05]],z:"≈ 50–73 Ω",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};}
  if(type==="invv"){const L=D*0.97,leg=L/2,end=H-leg*0.5;return {...base,L,leg,end,name:"ความยาวรวม",rows:[["ความยาวรวม",L],["แต่ละข้าง",leg],["ตัดจริง ข้างละ (+5%)",leg*1.05],["ระยะห่างปลายสองข้าง",2*leg*0.866],["ความสูงปลายสาย",Math.max(end,0)]],z:"≈ 45–55 Ω",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};}
  if(type==="efhw"){const L=D;return {...base,L,name:"ความยาวสายแผ่",rows:[["สายแผ่ (½λ)",L],["ตัดจริง (+5%)",L*1.05],["Counterpoise ≈ 0.05λ",15/f*k]],z:"≈ 2,500–4,000 Ω",bal:"UN-UN 1:49 หรือ 1:64",feed:"สาย 50 Ω + choke"};}
  if(type==="vert"){const R=71.3/f*k,r=75/f*k;return {...base,L:R,name:"ความยาวแท่งตั้ง",rows:[["แท่งตั้ง (¼λ)",R],["เรเดียล ×4 (+5%)",r],["จุดป้อนสูงจากพื้น",1.5]],z:"≈ 36 Ω (เรเดียลตก 45° ≈ 50 Ω)",bal:"Choke 1:1",feed:"สาย 50 Ω"};}
  const C=306.3/f*k;return {...base,L:C,name:"เส้นรอบวง",rows:[["เส้นรอบวง (1λ)",C],["ด้านละ (สี่เหลี่ยม)",C/4],["ตัดจริง ด้านละ (+5%)",C/4*1.05]],z:"≈ 100–120 Ω",bal:"Balun 1:2 หรือสาย 75 Ω ¼λ",feed:"สาย 50 Ω"};
}

root.AntennaCalc={calc};
if(typeof module!=="undefined")module.exports={calc};
})(typeof window!=="undefined"?window:globalThis);

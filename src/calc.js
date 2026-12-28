/* Pure antenna formulas. S = {type, f (MHz), k (wire factor), H (m)} */
(function(root){
const RF=()=>typeof module!=="undefined"?require("./rf.js"):root.AntennaRF;
const RW_PRESETS=[10.8,12.5,16.2,21.6,25.6,32.6];
const fmtZ=z=>`≈ ${z[0]>=1000?(Math.round(z[0]/10)*10).toLocaleString("en-US"):z[0].toFixed(0)} ${z[1]<0?"−":"+"} j${Math.abs(z[1])>=1000?(Math.round(Math.abs(z[1])/10)*10).toLocaleString("en-US"):Math.abs(z[1]).toFixed(0)} Ω`;
function balunInfo(type){
  if(type==="efhw")return {core:"FT140-43 / FT240-43 (Mix 43)",ssb:"100W (FT140) · 250W (FT240)",digi:"30W (FT140) · 100W (FT240)",summary:"FT140-43 (SSB ≤100W / FT8 ≤30W) · FT240-43 (SSB ≤250W / FT8 ≤100W)"};
  if(type==="randomwire")return {core:"FT140-43 / FT240-43 (Mix 43)",ssb:"100W (FT140) · 300W (FT240)",digi:"40W (FT140) · 100W (FT240)",summary:"FT140-43 (SSB ≤100W / FT8 ≤40W) · FT240-43 (SSB ≤300W / FT8 ≤100W)"};
  if(type==="doublet"||type==="longwire")return {core:"FT240-43 (Mix 43) + ATU",ssb:"250W (ขึ้นกับพิกัด ATU)",digi:"100W (CW/FT8 Duty Cycle สูง)",summary:"FT240-43 (SSB ≤250W / CW·FT8 ≤100W) ตามพิกัด ATU"};
  if(type==="whip")return {core:"ขดลวด/แกนใน ATU ที่ฐานเสา",ssb:"50–100W (ตาม ATU)",digi:"20–50W (ขดโหลดร้อนง่าย)",summary:"ตามพิกัด ATU (ทั่วไป SSB ≤100W / CW·FT8 ≤30–50W)"};
  if(type==="loop")return {core:"FT140-43 / FT240-43 (1:2) หรือสาย 75 Ω ¼λ",ssb:"100W (FT140) · 400W (FT240)",digi:"50W (FT140) · 150W (FT240)",summary:"FT140-43 (SSB ≤100W / FT8 ≤50W) · FT240-43 (SSB ≤400W / FT8 ≤150W)"};
  if(type==="ocfdipole")return {core:"FT240-43 (4:1 Current Balun)",ssb:"250W (FT240) · 100W (FT140)",digi:"100W (FT240) · 40W (FT140)",summary:"FT240-43 4:1 Current Balun (SSB ≤250W / CW·FT8 ≤100W) + Choke 1:1"};
  if(type==="magloop")return {core:"Faraday Coupling Loop (ไม่ต้องใช้ Balun)",ssb:"100W (ขึ้นกับพิกัดแรงดัน C)",digi:"25–50W (C จูนร้อน/แรงดันสูงมาก)",summary:"จำกัดตามพิกัดแรงดันของตัวเก็บประจุจูน (มักใช้ QRP 5–25W หรือ C สุญญากาศสำหรับ 100W)"};
  if(type==="moxon")return {core:"FT140-43 / FT240-43 (1:1 Choke)",ssb:"100W (FT140) · 400W (FT240)",digi:"50W (FT140) · 150W (FT240)",summary:"FT140-43 (SSB ≤100W / FT8 ≤50W) · FT240-43 (SSB ≤400W / FT8 ≤150W)"};
  return {core:"FT140-43 / FT240-43 (Mix 43)",ssb:"100W (FT140) · 400W (FT240)",digi:"50W (FT140) · 150W (FT240)",summary:"FT140-43 (SSB ≤100W / FT8 ≤50W) · FT240-43 (SSB ≤400W / FT8 ≤150W)"};
}
function calc(S){
  const {type,f,k,H}=S, lam=300/f, D=142.5/f*k;
  const base={lam,power:balunInfo(type)};
  if(type==="ocfdipole"){
    const L=D,Ls=L*0.33,Ll=L*0.67;
    return {...base,L,Ls,Ll,name:"ความยาวรวม OCF Dipole",rows:[["ความยาวรวม (½λ)",L],["ขาด้านสั้น (33%)",Ls],["ขาด้านยาว (67%)",Ll],["ตัดจริง ด้านสั้น (+5%)",Ls*1.05],["ตัดจริง ด้านยาว (+5%)",Ll*1.05]],z:"≈ 200 Ω → ~50 Ω หลัง Balun 4:1 (หลายย่านคู่)",bal:"Current Balun 4:1 + RF Choke 1:1",feed:"สาย 50 Ω"};
  }
  if(type==="magloop"){
    const d=Math.max(0.4,S.loopD||1.0),tube=S.loopTube||22,ml=RF().magloopElec(f,d,tube);
    return {...base,L:ml.C,D:ml.D,eta:ml.eta,effDb:ml.effDb,CpF:ml.CpF,Vcap100:ml.Vcap100,bwKHz:ml.bwKHz,tooLarge:ml.tooLarge,name:"เส้นรอบวงห่วงแม่เหล็ก",rows:[["เส้นรอบวงห่วง (π·D)",ml.C],["เส้นผ่านศูนย์กลาง (D)",ml.D],["ห่วงป้อน (Coupling Loop ≈ D/5)",ml.D/5],["ค่า C จูนที่ต้องการ",ml.CpF,"pF"],["แบนด์วิดท์ SWR ≤ 2 (ประมาณ)",ml.bwKHz,"kHz"],["ประสิทธิภาพ (ประมาณ)",ml.eta*100,"%"],["แรงดันตกคร่อม C ที่ 100W",ml.Vcap100,"V"]],z:"≈ 50 Ω (แมตช์ด้วย Coupling Loop · Q สูงมาก)",bal:"Faraday Coupling Loop (ไม่ต้องใช้ Balun)",feed:"สาย 50 Ω + Choke 1:1"};
  }
  if(type==="moxon"){
    const A=0.360*lam*k,B=0.052*lam*k,C=0.014*lam*k,Dref=0.068*lam*k,E=B+C+Dref;
    return {...base,L:A,A,B,C,D:Dref,E,name:"ความกว้าง Moxon (A)",rows:[["ความกว้างรวม (A)",A],["ขาพับ Driven (B)",B],["ช่องว่างปลายฉนวน (C)",C],["ขาพับ Reflector (D)",Dref],["ความลึกหน้า-หลัง (E = B+C+D)",E],["ลวด Driven รวม (A + 2B)",A+2*B],["ลวด Reflector รวม (A + 2D)",A+2*Dref]],z:"≈ 50 Ω โดยตรง (ไม่ต้องมี Gamma Match)",bal:"Choke Balun 1:1 ที่จุดป้อน",feed:"สาย 50 Ω"};
  }
  if(type==="randomwire"){
    const L=Math.max(1,S.rwL||16.2),halfLam=150/f,nNear=Math.max(1,Math.round(L/halfLam));
    const nearHalfWave=Math.abs(L/halfLam-nNear)<0.08;
    const R=RF(),fi=R.freeInfo(R.wireF("randomwire",f,L)),z=R.model({...S,type:"randomwire"},L).zf(f);
    const cp=Math.max(15/f*k,3);
    return {...base,L,ratio:L/lam,halfLam,nNear,nearHalfWave,psi:fi.psiMax,name:"ความยาวสาย Random Wire",rows:[["ความยาวลวดที่เลือก",L],["ความยาวเป็นแลมบ์ดา",L/lam,"λ"],["Counterpoise แนะนำ (≥ 0.05λ)",cp],["มุมลำหลักจากแนวสาย (อากาศอิสระ)",fi.psiMax,"°"]],z:fmtZ(z)+" หลัง UnUn 9:1 (ก่อนแปลง ≈ 450 Ω)",bal:"UN-UN 9:1 + เครื่องจูน (ATU) + Counterpoise",feed:"สาย 50 Ω → ATU (จำเป็นต้องใช้)"};
  }
  if(type==="invertedl"){
    const mode=S.invLMode==="3/4"?"3/4":"1/4",mult=mode==="3/4"?3:1;
    const L=mult*71.3/f*k,hvRaw=S.hVert!==undefined?S.hVert:H;
    const hv=Math.max(0.5,Math.min(hvRaw||5,L*0.95)),lh=Math.max(0,L-hv),fv=hv/L,r=75/f*k;
    const zEst=mode==="3/4"?"≈ 45–65 Ω (ใช้ ATU/C อนุกรมปรับรีแอกแตนซ์)":`≈ ${Math.round(15+21*fv)} Ω (ต่ำกว่า 50 Ω ตามสัดส่วนแนวดิ่ง)`;
    return {...base,L,hv,lh,fracV:fv,mode,name:`ความยาวรวม (${mode==="3/4"?"¾λ":"¼λ"})`,rows:[[`ความยาวรวม (${mode==="3/4"?"¾λ":"¼λ"})`,L],["ส่วนแนวดิ่ง (h_vert)",hv],["ส่วนแนวนอน (L_horiz)",lh],["ตัดจริง (+5%)",L*1.05],["สัดส่วนแนวดิ่ง h_vert / L",fv*100,"%"],["เรเดียลกราวด์ ×4 (¼λ)",r]],z:zEst,bal:mode==="3/4"?"Choke 1:1 + ATU (หรือ C อนุกรม)":"Choke 1:1 ที่จุดป้อน (+ ATU ถ้าใช้หลายย่าน)",feed:"สาย 50 Ω ที่โคนเสา + เรเดียลกราวด์"};
  }
  if(type==="spidernvis"){
    const f1=f,f2=S.f2||7.5,L1=142.5/f1*k*0.97,L2=142.5/f2*k*0.97,leg1=L1/2,leg2=L2/2;
    const active2=S.spiderBand==="2";
    return {...base,L:active2?L2:L1,L1,L2,leg1,leg2,f1,f2,lam:300/(active2?f2:f1),name:active2?`ความยาวชุดที่ 2 (${f2} MHz)`:`ความยาวชุดที่ 1 (${f1} MHz)`,rows:[[`ชุดที่ 1 (${f1} MHz) รวม`,L1],[`ชุดที่ 1 ข้างละ (+5%)`,leg1*1.05],[`ชุดที่ 2 (${f2} MHz) รวม`,L2],[`ชุดที่ 2 ข้างละ (+5%)`,leg2*1.05],["ความสูงเสาค้ำกลาง (แนะนำ 2–4 ม.)",H]],z:"≈ 35–55 Ω (จุดป้อนร่วม 2 ย่านแบบขนาน)",bal:"Balun / Choke 1:1 ที่ยอดเสา",feed:"สาย 50 Ω ลงตามเสา"};
  }
  if(type==="nvis"){
    const L=D,rows=[["ความยาวรวม",L],["แต่ละข้าง",L/2],["ตัดจริง ข้างละ (+5%)",L/2*1.05],["ความสูงที่แนะนำ (≈ 0.15λ)",0.15*lam]];
    rows.push([S.nvisRef?"ลวดสะท้อนบนพื้น (+5% · เปิดใช้งาน)":"ลวดสะท้อนบนพื้น (+5% · ตัวเลือกเสริม)",L*1.05]);
    return {...base,L,nvisRef:!!S.nvisRef,name:"ความยาวรวม",rows,z:"≈ 25–50 Ω (ต่ำกว่าปกติเพราะอยู่ใกล้พื้น)",bal:"Balun / Choke 1:1",feed:"สาย 50 Ω"};
  }
  if(type==="whip"){
    const Lw=S.whipL||3,w=RF().whipElec(f,Lw,S.whipRg,S.whipQc);
    return {...base,L:Lw,eta:w.eta,effDb:w.effDb,rg:w.RG,qc:w.QC,name:"ความยาวเสาแส้",rows:[["เสาแส้ที่ใช้",Lw],["เทียบ ¼λ ที่ความถี่นี้",71.3/f*k],["ความยาวไฟฟ้า h/λ",Lw/lam,"λ"],["ความต้านทานแผ่คลื่น Rr",w.Rr,"Ω"],["ความต้านทานกราวด์ R_ground",w.RG,"Ω"],["ขดลวดโหลดที่ฐาน (Q="+w.QC+")",w.Lcoil,"µH"],["ประสิทธิภาพ (ประมาณ)",w.eta*100,"%"],["สูญเสียเทียบสายอากาศอุดมคติ",-w.effDb,"dB"]],z:`≈ ${w.Rtot.toFixed(1)} Ω (Rr + R_ground + R_coil)`,bal:"เครื่องจูน (ATU) ที่ฐานเสา",feed:"สาย 50 Ω จาก ATU"};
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

const APP_META={name:"HF Antenna Atelier",version:"1.0.0",url:"https://kaijiewpoo.github.io/HF-ATENNA/",repo:"https://github.com/kaijiewpoo/HF-ATENNA"};
function buildNec(S,R){
  const res=R||calc(S),rf=RF(),g=rf.groundOf(S.ground),f4=n=>Number(n).toFixed(4);
  const t=S.type,H=S.H||10,L=res.L,wr=0.001;
  const lines=[
    `CM ================================================================`,
    `CM ${APP_META.name} v${APP_META.version} - NEC2 Input Deck (4nec2 / EZNEC)`,
    `CM Web App : ${APP_META.url}`,
    `CM Source  : ${APP_META.repo}`,
    `CM Antenna : ${t} @ ${S.f} MHz (lambda = ${(300/S.f).toFixed(2)} m, L = ${L.toFixed(2)} m)`,
    `CM Ground  : ${g.name} (er=${g.er}, sigma=${g.sigma} S/m) | Wire factor k=${S.k}`,
    `CM ================================================================`,
    `CE`
  ];
  let feedTag=1,feedSeg=11;
  if(t==="dipole"||t==="nvis"||t==="doublet"){
    lines.push(`GW 1 21 ${f4(-L/2)} 0.0000 ${f4(H)} ${f4(L/2)} 0.0000 ${f4(H)} ${wr}`);
    if(t==="nvis"&&S.nvisRef){const rl=L*1.05;lines.push(`GW 2 21 ${f4(-rl/2)} 0.0000 0.0500 ${f4(rl/2)} 0.0000 0.0500 ${wr}`);}
    feedTag=1;feedSeg=11;
  }else if(t==="invv"){
    const leg=res.leg,dx=leg*0.866,ey=Math.max(H-leg*0.5,0.5);
    lines.push(`GW 1 11 ${f4(-dx)} 0.0000 ${f4(ey)} 0.0000 0.0000 ${f4(H)} ${wr}`);
    lines.push(`GW 2 11 0.0000 0.0000 ${f4(H)} ${f4(dx)} 0.0000 ${f4(ey)} ${wr}`);
    feedTag=1;feedSeg=11;
  }else if(t==="vert"){
    const fy=1.5,r=75/S.f*S.k,dxr=Math.sqrt(Math.max(r*r-1.4*1.4,0.01));
    lines.push(`GW 1 21 0.0000 0.0000 ${f4(fy)} 0.0000 0.0000 ${f4(fy+L)} 0.0100`);
    for(let i=0;i<4;i++){const an=Math.PI/4+i*Math.PI/2;
      lines.push(`GW ${i+2} 15 0.0000 0.0000 ${f4(fy)} ${f4(Math.cos(an)*dxr)} ${f4(Math.sin(an)*dxr)} 0.3000 ${wr}`);}
    feedTag=1;feedSeg=1;
  }else if(t==="invertedl"){
    const fy=0.35,hv=res.hv,lh=res.lh,r=75/S.f*S.k;
    lines.push(`GW 1 11 0.0000 0.0000 ${f4(fy)} 0.0000 0.0000 ${f4(hv)} ${wr}`);
    if(lh>0.1)lines.push(`GW 2 15 0.0000 0.0000 ${f4(hv)} ${f4(lh)} 0.0000 ${f4(hv)} ${wr}`);
    for(let i=0;i<4;i++){const an=Math.PI/4+i*Math.PI/2;
      lines.push(`GW ${i+3} 11 0.0000 0.0000 ${f4(fy)} ${f4(Math.cos(an)*r)} ${f4(Math.sin(an)*r)} 0.1000 ${wr}`);}
    feedTag=1;feedSeg=1;
  }else if(t==="spidernvis"){
    const ey1=Math.max(H-res.leg1*0.28,0.6),ey2=Math.max(H-res.leg2*0.28,0.6);
    const dx1=Math.sqrt(Math.max(res.leg1*res.leg1-(H-ey1)**2,0.1)),dy2=Math.sqrt(Math.max(res.leg2*res.leg2-(H-ey2)**2,0.1));
    lines.push(`GW 1 11 ${f4(-dx1)} 0.0000 ${f4(ey1)} 0.0000 0.0000 ${f4(H)} ${wr}`);
    lines.push(`GW 2 11 0.0000 0.0000 ${f4(H)} ${f4(dx1)} 0.0000 ${f4(ey1)} ${wr}`);
    lines.push(`GW 3 11 0.0000 ${f4(-dy2)} ${f4(ey2)} 0.0000 0.0000 ${f4(H)} ${wr}`);
    lines.push(`GW 4 11 0.0000 0.0000 ${f4(H)} 0.0000 ${f4(dy2)} ${f4(ey2)} ${wr}`);
    feedTag=1;feedSeg=11;
  }else if(t==="sloper"){
    const sg=rf.sloperGeom(H,L);
    lines.push(`GW 1 21 0.0000 0.0000 ${f4(H)} ${f4(sg.dx)} 0.0000 ${f4(sg.he)} ${wr}`);
    feedTag=1;feedSeg=1;
  }else if(t==="loop"){
    const s=L/4,z0=Math.max(2,H-s),h=s/2;
    lines.push(`GW 1 15 ${f4(-h)} 0.0000 ${f4(z0)} ${f4(h)} 0.0000 ${f4(z0)} ${wr}`);
    lines.push(`GW 2 15 ${f4(h)} 0.0000 ${f4(z0)} ${f4(h)} 0.0000 ${f4(z0+s)} ${wr}`);
    lines.push(`GW 3 15 ${f4(h)} 0.0000 ${f4(z0+s)} ${f4(-h)} 0.0000 ${f4(z0+s)} ${wr}`);
    lines.push(`GW 4 15 ${f4(-h)} 0.0000 ${f4(z0+s)} ${f4(-h)} 0.0000 ${f4(z0)} ${wr}`);
    feedTag=1;feedSeg=8;
  }else if(t==="ocfdipole"){
    lines.push(`GW 1 21 ${f4(-L/2)} 0.0000 ${f4(H)} ${f4(L/2)} 0.0000 ${f4(H)} ${wr}`);
    feedTag=1;feedSeg=7;
  }else if(t==="moxon"){
    const A=res.A,B=res.B,C=res.C,Dr=res.D,E=res.E,ha=A/2,zd=E/2,zr=-E/2;
    lines.push(`GW 1 15 ${f4(-ha)} ${f4(zd)} ${f4(H)} ${f4(ha)} ${f4(zd)} ${f4(H)} ${wr}`);
    lines.push(`GW 2 5 ${f4(-ha)} ${f4(zd)} ${f4(H)} ${f4(-ha)} ${f4(zd-B)} ${f4(H)} ${wr}`);
    lines.push(`GW 3 5 ${f4(ha)} ${f4(zd)} ${f4(H)} ${f4(ha)} ${f4(zd-B)} ${f4(H)} ${wr}`);
    lines.push(`GW 4 15 ${f4(-ha)} ${f4(zr)} ${f4(H)} ${f4(ha)} ${f4(zr)} ${f4(H)} ${wr}`);
    lines.push(`GW 5 5 ${f4(-ha)} ${f4(zr)} ${f4(H)} ${f4(-ha)} ${f4(zr+Dr)} ${f4(H)} ${wr}`);
    lines.push(`GW 6 5 ${f4(ha)} ${f4(zr)} ${f4(H)} ${f4(ha)} ${f4(zr+Dr)} ${f4(H)} ${wr}`);
    feedTag=1;feedSeg=8;
  }else if(t==="magloop"){
    const N=16,r=res.D/2,zc=Math.max(H,1.5)+r,rt=(S.loopTube||22)/2000;
    for(let i=0;i<N;i++){const a1=i/N*Math.PI*2-Math.PI/2,a2=(i+1)/N*Math.PI*2-Math.PI/2;
      lines.push(`GW ${i+1} 1 ${f4(r*Math.cos(a1))} 0.0000 ${f4(zc+r*Math.sin(a1))} ${f4(r*Math.cos(a2))} 0.0000 ${f4(zc+r*Math.sin(a2))} ${f4(rt)}`);}
    feedTag=1;feedSeg=1;
  }else if(t==="whip"){
    lines.push(`GW 1 15 0.0000 0.0000 2.0000 0.0000 0.0000 ${f4(2+L)} 0.0050`);
    feedTag=1;feedSeg=1;
  }else{
    const hf=2.2,dh=H-hf,hr=L>dh?Math.sqrt(L*L-dh*dh):0,yb=L>dh?H:hf+L;
    lines.push(`GW 1 31 ${f4(-hr/2)} 0.0000 ${f4(hf)} ${f4(hr/2)} 0.0000 ${f4(yb)} ${wr}`);
    feedTag=1;feedSeg=1;
  }
  lines.push(`GE 1`);
  lines.push(`GN 2 0 0 0 ${g.er} ${g.sigma}`);
  lines.push(`EX 0 ${feedTag} ${feedSeg} 0 1.0000 0.0000`);
  lines.push(`FR 0 1 0 0 ${S.f} 0`);
  lines.push(`RP 0 19 37 1000 0 0 5 10`);
  lines.push(`EN`);
  return lines.join("\n")+"\n";
}

root.AntennaCalc={calc,RW_PRESETS,balunInfo,buildNec,APP_META};
if(typeof module!=="undefined")module.exports={calc,RW_PRESETS,balunInfo,buildNec,APP_META};
})(typeof window!=="undefined"?window:globalThis);

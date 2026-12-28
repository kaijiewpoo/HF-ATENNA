/* Classroom exercises. setup = starting state; focus = id of the field the student should change; solution = one state that passes (used by tests);
   check(c) -> {ok, msg} where c = {S, A (pattern analysis), R (calc result), MD (impedance model), loss (feedline loss dB at f)} */
(function(root){
const n1=x=>x.toFixed(1);
const need=(c,t)=>c.S.type!==t?{ok:false,msg:"โจทย์นี้ใช้สายอากาศชนิดอื่น กดปุ่ม \"เริ่มโจทย์\" ก่อน"}:null;
const EX=[
{id:"dx",focus:"fldH",title:"DX ด้วย Dipole 40 ม.",text:"Dipole ติดตั้งต่ำเกินไป ลำคลื่นพุ่งขึ้นฟ้า ปรับ <b>ความสูง</b> ให้มุมยกสูงสุด <b>ไม่เกิน 45°</b> เพื่อให้เหมาะกับการติดต่อระยะไกล (DX)",
 setup:{type:"dipole",f:7.1,H:5},solution:{H:15},
 check:c=>need(c,"dipole")||(c.A.takeoff<=45?{ok:true,msg:`ถูกต้อง มุมยก ${c.A.takeoff}° เมื่อสูง ${c.S.H} ม. (≈ ${n1(c.S.H/c.R.lam)}λ) ยิ่งสูงเทียบกับ λ มุมยกยิ่งต่ำ`}:{ok:false,msg:`มุมยกยังเป็น ${c.A.takeoff}° ต้องไม่เกิน 45° ลองเพิ่มความสูง`}),
 hint:"มุมยกต่ำเมื่อสายสูงอย่างน้อยประมาณ 0.3λ ขึ้นไป ที่ 7.1 MHz λ = 42 ม. ลองเลื่อนแถบความสูงแล้วดูค่าในกล่อง \"รูปแบบการแผ่คลื่น\""},
{id:"nvis",focus:"fldH",title:"NVIS: ลดความสูงให้ชี้ขึ้นฟ้า",text:"ต้องการติดต่อระยะใกล้ในภูเขา (0–500 กม.) ด้วย NVIS Dipole ที่ตอนนี้สูงเกินไป ปรับ <b>ความสูง</b> ให้มุมยกสูงสุด <b>ตั้งแต่ 80° ขึ้นไป</b>",
 setup:{type:"nvis",f:7.1,H:20},solution:{H:4},
 check:c=>need(c,"nvis")||(c.A.takeoff>=80?{ok:true,msg:`ถูกต้อง มุมยก ${c.A.takeoff}° ที่ความสูง ${c.S.H} ม. (≈ ${n1(c.S.H/c.R.lam)}λ) NVIS ใช้สายต่ำกว่า ≈ 0.25λ`}:{ok:false,msg:`มุมยกยังเป็น ${c.A.takeoff}° ต้องถึง 80° ลองลดความสูง`}),
 hint:"NVIS ต้องการให้สายอยู่ต่ำ ประมาณ 0.1–0.25λ ดูแถว \"ความสูงที่แนะนำ\" ในตารางผลคำนวณ"},
{id:"whip",focus:"fldF",title:"เสาแส้ 3 ม. ประสิทธิภาพต่ำ",text:"เสาแส้ 3 ม. ที่ 4 MHz ส่งออกได้เพียงไม่กี่เปอร์เซ็นต์ ปรับ <b>ความถี่</b> หรือ <b>ความยาวเสา</b> ให้ประสิทธิภาพ <b>ตั้งแต่ 50% ขึ้นไป</b>",
 setup:{type:"whip",f:4,whipL:3},solution:{f:18.1},
 check:c=>need(c,"whip")||(c.R.eta>=0.5?{ok:true,msg:`ถูกต้อง ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% ที่ ${c.S.f} MHz เสา ${c.S.whipL} ม. (h/λ = ${(c.S.whipL/c.R.lam).toFixed(2)}) เสายาวขึ้นเมื่อเทียบกับ λ ต้านทานแผ่คลื่น Rr สูงขึ้นมาก`}:{ok:false,msg:`ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% ยังไม่ถึง 50%`}),
 hint:"ความต้านทานแผ่คลื่น Rr แปรตาม (h/λ)² เสาสั้นมากมี Rr ต่ำกว่าความต้านทานกราวด์ที่ 10 Ω หลายเท่า กำลังส่วนใหญ่จึงสูญเสียเป็นความร้อน ลองเพิ่มความถี่"},
{id:"coax",focus:"fldCable",title:"สายนำสัญญาณสูญเสียมาก",text:"Dipole 10 ม. ที่ 28.5 MHz ต่อ RG-58 ยาว 50 ม. กำลังหายไปในสายมาก เปลี่ยน <b>ชนิดสาย</b> หรือ <b>ความยาว</b> ให้ <b>สูญเสียรวมไม่เกิน 2 dB</b>",
 setup:{type:"dipole",f:28.5,H:10,cable:"rg58",len:50},solution:{cable:"rg213"},
 check:c=>c.loss<=2?{ok:true,msg:`ถูกต้อง สูญเสียรวม ${c.loss.toFixed(2)} dB กับ ${c.S.cable?c.S.cable.toUpperCase():"ไม่มีสาย"} ยาว ${c.S.len} ม. (ความถี่สูง สายยาวและสายเล็ก = เสียมาก)`}:{ok:false,msg:`สูญเสียรวม ${c.loss.toFixed(2)} dB ยังเกิน 2 dB`},
 hint:"ลองเปลี่ยนเป็น RG-213 หรือ LMR-400 หรือย่นสายให้สั้นลง สายหนากว่าสูญเสียต่อเมตรน้อยกว่า"},
{id:"invv",focus:"fldH",title:"Inverted-V ปลอดภัย",text:"Inverted-V 80 ม. ปลายสายอยู่ต่ำจนมีคนเดินชนได้ ปรับ <b>ความสูงเสา</b> ให้ปลายสายสูงจากพื้น <b>ตั้งแต่ 2.5 ม.</b>",
 setup:{type:"invv",f:3.6,H:8},solution:{H:13},
 check:c=>need(c,"invv")||(c.R.end>=2.5?{ok:true,msg:`ถูกต้อง ปลายสายสูง ${n1(c.R.end)} ม. เมื่อเสาสูง ${c.S.H} ม. ปลายห่อลงไป ½ ของความยาวขา`}:{ok:false,msg:`ปลายสายสูงเพียง ${n1(Math.max(c.R.end,0))} ม. ยังไม่ถึง 2.5 ม.`}),
 hint:"ปลายสายต่ำกว่ายอดเสาอยู่ครึ่งหนึ่งของความยาวขา ที่ 3.6 MHz ขาละ ≈ 19 ม. จึงต้องใช้เสาสูงมาก หรือเพิ่มความสูงให้ถึงตามต้องการ"},
{id:"longwire",focus:"fldN",title:"Long Wire: บีบลำให้แคบ",text:"ลวดยาวต้องการให้ลำหลักชี้ใกล้แนวลวดมากขึ้น ปรับ <b>จำนวนครึ่งคลื่น (n)</b> ให้มุมลำหลักห่างจากแนวสาย <b>ไม่เกิน 30°</b>",
 setup:{type:"longwire",f:7.1,H:10,n:2},solution:{n:6},
 check:c=>need(c,"longwire")||(c.R.psi<=30?{ok:true,msg:`ถูกต้อง n = ${c.S.n} ลวดยาว ${n1(c.R.L)} ม. (${n1(c.R.L/c.R.lam)}λ) ลำหลักเอียงจากแนวสาย ${c.R.psi.toFixed(0)}° ยิ่งยาวยิ่งเข้าหาแนวสาย`}:{ok:false,msg:`ยังเอียงจากแนวสาย ${c.R.psi.toFixed(0)}° ต้องไม่เกิน 30°`}),
 hint:"ลวดยาวขึ้น ลำหลักจะค่อยๆ ชิดแนวสาย แต่ต้องใช้พื้นที่มากขึ้น ลองเพิ่ม n ทีละ 1"},
{id:"doublet",focus:"fldF",title:"Doublet: ย่านที่จูนยาก",text:"Doublet ตัดไว้ครึ่งคลื่นที่ 7.1 MHz ใช้หลายย่านด้วย ATU แต่ที่บางย่านลวดยาวเท่ากับจำนวนเต็มของแลมบ์ดา อิมพีแดนซ์สูงมาก เปลี่ยน <b>ความถี่ใช้งาน</b> ไปหาย่านที่ <b>ความต้านทานที่จุดป้อนเกิน 2,000 Ω</b>",
 setup:{type:"doublet",f:7.1,H:10,fd:7.1},solution:{f:14.2},
 check:c=>need(c,"doublet")||(()=>{const z=c.MD.zf(c.S.f);return z[0]>2000?{ok:true,msg:`ถูกต้อง ที่ ${c.S.f} MHz ลวดยาว ${c.R.ratio.toFixed(2)}λ กระแสที่จุดป้อนต่ำมาก R ≈ ${Math.round(z[0]).toLocaleString("en-US")} Ω ATU จูนยาก (ใช้สายคู่เปิดเพราะสูญเสียน้อยแม้ SWR สูง)`}:{ok:false,msg:`ที่ ${c.S.f} MHz R ≈ ${Math.round(z[0]).toLocaleString("en-US")} Ω ยังไม่เกิน 2,000 Ω`};})(),
 hint:"ที่ 7.1 MHz ลวดยาว ½λ ลองหาความถี่ที่ลวดยาว ≈ 1λ ซึ่งเป็นสองเท่า ≈ 14.2 MHz (ดูแถว \"ความยาวไฟฟ้า\")"},
{id:"invertedl",focus:"fldHV",title:"Inverted-L: ลดมุมยิงต่ำกว่า 30° สำหรับ DX",text:"Inverted-L ย่าน 40 ม. (7.1 MHz) ตอนนี้ตั้งส่วนแนวดิ่งเตี้ยเกินไป (2 ม.) ทำให้คลื่นพุ่งขึ้นฟ้าแบบ NVIS ปรับ <b>ความสูงส่วนแนวดิ่ง (h_vert)</b> ให้มุมยกสูงสุด <b>ต่ำกว่า 30°</b> เพื่อใช้ติดต่อระยะไกล (DX)",
 setup:{type:"invertedl",f:7.1,hVert:2,invLMode:"1/4"},solution:{hVert:8},
 check:c=>need(c,"invertedl")||(c.A.takeoff<30?{ok:true,msg:`ถูกต้อง มุมยิง ${c.A.takeoff}° เมื่อ h_vert = ${c.R.hv.toFixed(1)} ม. (สัดส่วนแนวดิ่ง ${(c.R.fracV*100).toFixed(0)}%) ยิ่งส่วนแนวดิ่งยาว คลื่นโพลาไรซ์แนวตั้งมุมต่ำยิ่งเด่น`}:{ok:false,msg:`มุมยิงยังเป็น ${c.A.takeoff}° ต้องต่ำกว่า 30° ลองเพิ่มความสูงส่วนแนวดิ่ง h_vert`}),
 hint:"เพิ่มแถบ h_vert ให้ส่วนแนวดิ่งยาวขึ้นประมาณ 75–85% ของความยาวรวม (ราว 8 ม. ที่ 7.1 MHz) แล้วสังเกตมุมยกในขั้นที่ 5"},
{id:"whipground",focus:"fldWRg",title:"เสาแส้: ปรับปรุงกราวด์ให้ประสิทธิภาพเกิน 50%",text:"เสาแส้ 3 ม. ที่ 14.2 MHz แต่ระบบกราวด์แย่ (R_ground = 22 Ω) ทำให้กำลังส่วนใหญ่เสียเป็นความร้อนในดิน ปรับลด <b>ความต้านทานกราวด์ (R_ground)</b> (หรือเพิ่ม Q ขดลวด) ให้ประสิทธิภาพ <b>เกิน 50%</b>",
 setup:{type:"whip",f:14.2,whipL:3,whipRg:22,whipQc:200},solution:{whipRg:4},
 check:c=>need(c,"whip")||(c.R.eta>0.5?{ok:true,msg:`ถูกต้อง ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% เมื่อ R_ground = ${c.R.rg} Ω, Q = ${c.R.qc} กราวด์ที่ดี (สายเรเดียล/ตัวถังรถที่ต่อแน่น) ช่วยลดการสูญเสียได้มหาศาล`}:{ok:false,msg:`ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% ยังไม่เกิน 50% ลองลดค่า R_ground`}),
 hint:"ประสิทธิภาพ = Rr ÷ (Rr + R_ground + R_coil) ลองเลื่อนแถบ R_ground ลงไปทางซ้าย (เช่น 4–5 Ω) เพื่อจำลองการต่อกราวด์และเรเดียลที่ดี"},
{id:"magloop",focus:"fldLoopD",title:"Magnetic Loop: ขยายห่วงเพิ่มประสิทธิภาพเกิน 60%",text:"ห่วงแม่เหล็กขนาดเส้นผ่านศูนย์กลาง 0.8 ม. ที่ 14.2 MHz มีประสิทธิภาพต่ำกว่า 40% ปรับ <b>เส้นผ่านศูนย์กลางห่วง (D)</b> (หรือขนาดท่อทองแดง) ให้ประสิทธิภาพ <b>เกิน 60%</b> โดยเส้นรอบวงไม่เกิน 0.25λ",
 setup:{type:"magloop",f:14.2,H:2,loopD:0.8,loopTube:22},solution:{loopD:1.2},
 check:c=>need(c,"magloop")||(c.R.eta>0.6&&!c.R.tooLarge?{ok:true,msg:`ถูกต้อง ห่วง Ø ${c.R.D.toFixed(1)} ม. ให้ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% (C จูน ≈ ${c.R.CpF.toFixed(1)} pF) เพราะความต้านทานแผ่คลื่น Rr แปรตามพื้นที่กำลังสอง (A²)`}:{ok:false,msg:c.R.tooLarge?"ห่วงใหญ่เกิน 0.25λ ลองลดเส้นผ่านศูนย์กลางลงเล็กน้อย":`ประสิทธิภาพ ${(c.R.eta*100).toFixed(0)}% ยังไม่เกิน 60% ลองเพิ่มเส้นผ่านศูนย์กลางห่วง D`}),
 hint:"Rr ของ Magnetic Loop แปรตามกำลังสี่ของเส้นผ่านศูนย์กลาง (D⁴) เพิ่ม D จาก 0.8 ม. เป็น 1.1–1.4 ม. ประสิทธิภาพจะพุ่งขึ้นเร็วมาก"},
{id:"moxon",focus:"fldH",title:"Moxon 2-Element: ติดตั้งสูงสำหรับ DX มุมต่ำ",text:"Moxon ย่าน 20 ม. (14.2 MHz) ติดตั้งไว้เตี้ยเพียง 4 ม. ทำให้มุมยกสูงเกินไป ปรับ <b>ความสูงติดตั้ง</b> ให้มุมยก <b>ต่ำกว่า 25°</b> และได้เกน <b>ตั้งแต่ 10 dBi ขึ้นไป</b>",
 setup:{type:"moxon",f:14.2,H:4},solution:{H:12},
 check:c=>need(c,"moxon")||(c.A.takeoff<25&&c.A.gain>=10?{ok:true,msg:`ถูกต้อง มุมยก ${c.A.takeoff}° เกน ${c.A.gain.toFixed(1)} dBi เมื่อสูง ${c.S.H} ม. (≈ ${(c.S.H/c.R.lam).toFixed(2)}λ) พร้อมอัตราส่วนหน้า-หลังสูง เหมาะกับ DX มาก`}:{ok:false,msg:`ตอนนี้มุมยก ${c.A.takeoff}° เกน ${c.A.gain.toFixed(1)} dBi ต้องมุมยกต่ำกว่า 25° และเกน ≥ 10 dBi`}),
 hint:"ที่ 14.2 MHz ความยาวคลื่น λ ≈ 21 ม. ลองยกเสาให้สูงอย่างน้อย ~0.5λ (ประมาณ 11–13 ม.)"}
];
root.EXERCISES=EX;
if(typeof module!=="undefined")module.exports=EX;
})(typeof window!=="undefined"?window:globalThis);

<div align="center">

<img src="icons/icon.svg" width="88" alt="HF Antenna Atelier">

# HF Antenna Atelier

**ออกแบบสายอากาศ HF แสวงเครื่อง และสายอากาศสนามทางทหาร แบบ 3 มิติ**
*Design homebrew HF and field-expedient antennas in 3D, entirely in your browser.*

[![CI](https://github.com/kaijiewpoo/HF-ATENNA/actions/workflows/ci.yml/badge.svg)](https://github.com/kaijiewpoo/HF-ATENNA/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-172230.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-0F7B8A.svg)](https://kaijiewpoo.github.io/HF-ATENNA/)
[![Works offline](https://img.shields.io/badge/works-offline%20(PWA)-0F7B8A.svg)](#ใช้งาน)
[![No build step](https://img.shields.io/badge/build-none-172230.svg)](#ใช้งาน)

[**ลองใช้งาน**](https://kaijiewpoo.github.io/HF-ATENNA/) · [สายอากาศ 16 แบบ](#สายอากาศ-16-แบบ) · [สำหรับครูผู้สอน](#สำหรับครูผู้สอน) · [สูตร](#สูตรและโมเดล) · [ข้อจำกัด](#ข้อจำกัด-อ่านก่อนใช้งานจริง)

<br>

<img src="docs/screenshots/hero.jpg" alt="หน้าจอหลัก: Dipole 40 ม. พร้อมลำคลื่น 3 มิติและตารางความยาว" width="860">

</div>

<br>

เลือกชนิดสายอากาศและย่านความถี่ แล้วดู **รูปทรง ความยาวที่ต้องตัด รูปแบบการแผ่คลื่น Smith chart และ SWR** ในหน้าเดียว
ทำงานในเบราว์เซอร์ ไม่ต้องติดตั้ง ไม่ต้อง build และใช้ออฟไลน์ได้ เหมาะกับคนแสวงเครื่อง นักเรียน และครูที่สอนการสื่อสารทางทหาร

---

## สายอากาศ 16 แบบ

<table>
<tr>
<td width="33%"><img src="docs/screenshots/scene-whip.jpg" alt="เสาแส้บนรถ"><br><b>เสาแส้ (Whip) & Magnetic Loop</b><br><sub>ปรับ R_ground / Q_coil ของเสาแส้ และคำนวณประสิทธิภาพ C จูน แรงดันไฟสูง (kV) ของ MagLoop</sub></td>
<td width="33%"><img src="docs/screenshots/scene-longwire.jpg" alt="Long wire 4 กลีบ"><br><b>Long Wire, Random Wire 9:1 & OCF Dipole</b><br><sub>ลวดหลายครึ่งคลื่น ลวดสุ่ม 9:1 UnUn พร้อมคำเตือน ½λ และ OCF Windom 33%/67% + Balun 4:1</sub></td>
<td width="33%"><img src="docs/screenshots/scene-doublet.jpg" alt="Doublet และสายคู่เปิด"><br><b>Doublet, Inverted-L & Moxon 2-El</b><br><sub>สายคู่เปิดหลายย่าน, Inverted-L ผสม DX/NVIS และ Moxon ทิศทาง F/B > 20 dB</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/screenshots/scene-nvis.jpg" alt="NVIS dipole"><br><b>NVIS Dipole & Spider NVIS (2 ย่าน)</b><br><sub>NVIS พร้อมสวิตช์ลวดสะท้อน (+1.5–2 dB) และ Spider NVIS ไขว้ 2 ย่าน (กลางวัน/กลางคืน) รอบทิศทาง</sub></td>
<td width="33%"><img src="docs/screenshots/scene-sloper.jpg" alt="Sloper"><br><b>Sloper ¼λ</b><br><sub>เสาเดียว ลวดลาดลง ติดตั้งเร็ว พร้อมความเป็นทิศทาง ~2–3 dB ไปทางปลายสาย</sub></td>
<td width="33%" valign="top"><b>และพื้นฐานอีก 5 แบบ</b><br><sub>Dipole · Inverted-V · End-Fed ½λ (พร้อมตัวเลือก Counterpoise/Choke) · Vertical ¼λ · Full-wave Loop</sub></td>
</tr>
</table>

| กลุ่ม | ชนิด | ผลที่ได้ |
|---|---|---|
| **พื้นฐาน (6 แบบ)** | Dipole, Inverted-V, End-Fed ½λ, Vertical ¼λ, Full-wave Loop, **Moxon 2-Element** | ความยาวแต่ละท่อน (เมตร/ซม./ฟุต) ค่า +5% อิมพีแดนซ์ พิกัดแกนเฟอร์ไรต์/กำลังส่ง และมิติ Moxon A/B/C/D/E (F/B > 20 dB) |
| **สายอากาศสนาม (10 แบบ)** | เสาแส้ (Whip), NVIS Dipole, Sloper ¼λ, Long Wire, Doublet + ATU, Random Wire 9:1, Inverted-L, Spider NVIS (2 ย่าน), **OCF Dipole 4:1**, **Magnetic Loop** | ประสิทธิภาพเสาแส้/MagLoop, ค่า C จูน (pF) และแรงดัน 100W (V), ลวดสะท้อน NVIS (+1.5–2 dB), คำเตือน ½λ, จุดป้อน 33/67% และกราฟ SWR 2 ย่าน |

## ทำอะไรได้บ้าง

| | |
|---|---|
| **ลำคลื่น 3 มิติ** | ก้อนโปร่งแสงรอบสายอากาศ ป้ายบอกทิศแรงสุดและทิศที่ไม่แผ่ ลากหมุนและซูมได้ |
| **รูปแบบการแผ่คลื่น + โหมดเปรียบเทียบ (Overlay) + พื้นดิน 4 แบบ** | ภาพตัดแนวตั้ง/แนวนอน มุมยก เกน ความกว้างลำ เลือกสภาพพื้นดิน 4 แบบ และกด **📌 ล็อกเทียบ** เพื่อซ้อนเส้นประสีทองเปรียบเทียบ 2 การตั้งค่าบนกราฟเดียวกัน |
| **2D Skip Zone, Skywave & MUF Planner** | ภาพตัดขวางความโค้งโลกและชั้น F/E ยิงรังสีตามมุมยกจริง แสดงระยะตกและ Skip Zone พร้อมตัวประเมิน **foF2 / MUF** ตามช่วงเวลา (กลางวัน/กลางคืน) และ Solar Activity |
| **Smith chart** | เลื่อนดูอิมพีแดนซ์ SWR Return loss และแบนด์วิดท์ SWR ≤ 2 เลือก Z₀ ได้ 50/75/450 Ω |
| **สายนำสัญญาณและพิกัด Balun/UnUn** | RG-58 · RG-8X · RG-213 · LMR-400 · สายคู่เปิด ยาว 0–60 ม. พร้อมคำแนะนำแกนเฟอร์ไรต์ Mix 43 (FT140-43/FT240-43) และกำลังส่ง SSB vs CW/FT8 |
| **กราฟ SWR เทียบความถี่** | ทั้งที่สายอากาศและที่เครื่องส่ง แถบสีเขียวคือช่วงที่ใช้งานได้ รองรับแสดงผล 2 ย่านพร้อมกันสำหรับ Spider NVIS |
| **Export ข้อมูล (JSON & `.nec`) + Dark Mode** | ดาวน์โหลดพารามิเตอร์ทั้งหมดเป็น **JSON** และส่งออกไฟล์ **`.nec`** (4nec2/EZNEC) พร้อมปุ่ม **🌙 โหมดมืด** สำหรับใช้งานกลางคืน/ห้องโปรเจกเตอร์ |
| **popup อธิบาย** | ปุ่ม **?** ข้างทุกศัพท์ พร้อมค่าจริงของสายอากาศที่กำลังดู และหน้ารวมศัพท์ |

<div align="center">
<img src="docs/screenshots/pattern.png" alt="รูปแบบการแผ่คลื่น" width="440"> <img src="docs/screenshots/smith.png" alt="Smith chart" width="300">
<br><br>
<img src="docs/screenshots/swr.png" alt="กราฟ SWR เทียบความถี่" width="440"> <img src="docs/screenshots/popup.png" alt="popup อธิบาย SWR" width="300">
</div>

## สำหรับครูผู้สอน

- **หน้าจอเรียงเป็น 7 ขั้น** เลือกชนิด → ตั้งค่า → ความยาว → ภาพ 3 มิติ → การแผ่คลื่น → SWR → แบบฝึกหัด แถบขั้นตอนด้านบนกดกระโดดไปแต่ละขั้นได้
- **▶ เริ่มบทเรียนทีละขั้น** พาไปทีละขั้นพร้อมคำอธิบายและ "ลองทำ" ใช้รีโมตพรีเซนเทชัน (PageDown/PageUp) หรือลูกศรเปลี่ยนขั้นได้
- **ระดับ พื้นฐาน / ขั้นสูง** ระดับพื้นฐานซ่อน Smith chart และค่าเทคนิค เปิดขั้นสูงเมื่อสอนเรื่องอิมพีแดนซ์
- **ขนาดตัวอักษร 3 ระดับ** ใช้ขนาดใหญ่สุดเมื่อฉายโปรเจกเตอร์ (จำค่าไว้ในเบราว์เซอร์)
- **คู่มือครู** ในโปรแกรม มีตัวอย่างแผนการสอน 50 นาที
- **แบบฝึกหัด 11 ข้อ** กดเริ่มโจทย์ ช่องที่ต้องปรับจะกระพริบ แล้วกดตรวจคำตอบ มีคำใบ้ ตัวนับข้อที่ผ่าน และปุ่มโจทย์ถัดไป (รวมโจทย์ Inverted-L, เสาแส้ปรับกราวด์, Magnetic Loop และ Moxon 2-Element) นิยามอยู่ใน [`src/exercises.js`](src/exercises.js)
- **ลิงก์แชร์** ค่าที่ตั้งทั้งหมดเก็บอยู่ใน URL กดปุ่ม "แชร์ลิงก์" ส่งให้นักเรียนเปิดแล้วเห็นเหมือนกัน
- **ใบตัดสายพิมพ์ได้** ตารางความยาว ขั้นตอนตัดแต่ง และกล่องความปลอดภัย
- **ใช้ในห้องที่ไม่มีเน็ต** ฟอนต์และ three.js เก็บไว้ใน repo ติดตั้งเป็นแอปได้ (PWA)
- **ใช้บนมือถือ** หน้าจอปรับตามขนาดโดยไม่เลื่อนข้าง

<div align="center"><img src="docs/screenshots/mobile.jpg" alt="หน้าจอมือถือ" width="260"></div>

## ใช้งาน

เปิดเว็บ: **https://kaijiewpoo.github.io/HF-ATENNA/**

หรือรันในเครื่อง (ไม่มี build step):

```bash
git clone https://github.com/kaijiewpoo/HF-ATENNA.git
cd HF-ATENNA
npm start          # เปิด http://localhost:8080
```

```bash
npm test           # ทดสอบสูตร โมเดล และแบบฝึกหัด (Node ล้วน ไม่ต้องติดตั้งแพ็กเกจ)
npm run e2e        # ทดสอบหน้าเว็บในเบราว์เซอร์ (ต้องมี playwright)
```

## สูตรและโมเดล

<details>
<summary><b>ความยาวสาย</b> (f เป็น MHz, k = 1 สายเปลือย / 0.97 สายหุ้มฉนวน)</summary>

| ชนิด | ความยาว (เมตร) |
|---|---|
| Dipole / NVIS | 142.5 / f × k |
| Inverted-V | Dipole × 0.97 |
| End-Fed ½λ | 142.5 / f × k |
| Vertical ¼λ | 71.3 / f × k (เรเดียล 75 / f × k) |
| Full-wave Loop | 306.3 / f × k (เส้นรอบวง) |
| Sloper ¼λ | 71.3 / f × k |
| Long Wire | 150 × (n − 0.05) / f × k |
| Doublet | 142.5 / f<sub>ต่ำสุด</sub> × k |
| Random Wire + 9:1 UnUn | ความยาวแนะนำหลีกเลี่ยง n×(150/f) (10.8, 12.5, 16.2, 21.6, 25.6, 32.6 ม.) หรือกรอกเอง |
| Inverted-L | 71.3 / f × k (¼λ) หรือ 3×71.3 / f × k (¾λ) โดย L<sub>horiz</sub> = L − h<sub>vert</sub> |
| Spider NVIS (2 ย่าน) | 142.5 / f × k × 0.97 สำหรับแต่ละชุด (ย่าน 1 และ ย่าน 2 ไขว้ตั้งฉาก 90°) |
| OCF Dipole (Windom) | 142.5 / f × k ป้อนเยื้องศูนย์ 33% / 67% ผ่าน 4:1 Current Balun |
| Magnetic Loop | เส้นรอบวง π·D (≤ 0.25λ), $R_r = 31171 (A/\lambda^2)^2$, คำนวณ C จูน (pF) และแรงดันที่ 100W |
| Moxon 2-Element | A = 0.360λ·k, B = 0.052λ·k, C = 0.014λ·k, D = 0.068λ·k (E = B+C+D) |

ตัดยาวกว่า 5% แล้วค่อยๆ ตัดปลายจน SWR ต่ำสุด
</details>

<details>
<summary><b>เสาแส้</b></summary>

- ความต้านทานแผ่คลื่น Rr ≈ 40π²(h/λ)² (เสาสั้น) และไม่เกิน ≈ 36.5 Ω
- รีแอกแตนซ์ X = −Z<sub>c</sub>·cot(kh), Z<sub>c</sub> = 60(ln(h/a) − 1)
- ขดลวดโหลด L = |X| / (2πf)
- ประสิทธิภาพ = Rr / (Rr + R<sub>กราวด์</sub> + R<sub>ขดลวด</sub>) ปรับได้เอง (`R_ground`: 2–30 Ω ค่าเริ่ม 10 Ω, `Q_coil`: 50–400 ค่าเริ่ม 200)
</details>

<details>
<summary><b>รูปแบบการแผ่คลื่น สภาพพื้นดิน และ Skywave</b></summary>

- องค์ประกอบสาย: Dipole `cos(π/2·cosθ)/sinθ`, ลวดคลื่นนิ่ง (Long Wire / Random Wire) และ Doublet ใช้รูปแบบปิดจากกระแส `sin(kx)`, Inverted-L ผสมโพลาไรซ์แนวตั้ง+แนวนอนตามสัดส่วน `h_vert / L`, Spider NVIS รวมองค์ประกอบตั้งฉาก 2 แกนให้แผ่รอบตัว
- พื้นดิน: การสะท้อนแบบ Fresnel เลือกได้ 4 สภาพ — Poor (`εr=4, σ=0.001`), Average (`εr=13, σ=0.005`), Good (`εr=20, σ=0.03`), Salt Water (`εr=80, σ=5.0`)
- Sloper มีความเป็นทิศทาง (~2–3 dB) ไปทางด้านที่สายลาดลง และ NVIS Dipole รองรับลวดสะท้อนบนพื้น (เพิ่มเกน ~1.5–2.0 dB)
- Skywave / Skip Zone: คำนวณระยะ 1-hop บนผิวโลกโค้ง ($R_E = 6371$ กม.) ที่ชั้น F (~250–280 กม.) หรือชั้น E (~110 กม.) จากมุมยกและช่วง −3 dB
</details>

<details>
<summary><b>อิมพีแดนซ์ Smith chart และสายนำสัญญาณ</b></summary>

- Dipole: R = 73.1 + Γ·R₁₂(2h) (วิธีภาพสะท้อน) ค่า R₁₂ ตรวจเทียบตำราแล้ว (0.25λ: 40.8, 0.5λ: −12.5, 1λ: +4.0 Ω)
- Spider NVIS (2 ย่าน): คำนวณวงจรขนานของสายอากาศ 2 ชุดที่จุดป้อนร่วม ให้กราฟ SWR 2 หุบพร้อมกัน
- Random Wire: คำนวณอิมพีแดนซ์ปลายสายผ่านหม้อแปลง 9:1 UnUn (R ≈ 450 Ω → ~50 Ω + รีแอกแตนซ์สำหรับ ATU)
- Long Wire / Doublet / เสาแส้: คำนวณ Z(f) โดยตรง (โมเดลสตับและรีแอกแตนซ์ของเสา)
- สายนำสัญญาณ: Γ<sub>in</sub> = Γ<sub>L</sub>·e<sup>−2(α+jβ)l</sup> ค่าสูญเสียปรับตาม √f
</details>

## ข้อจำกัด (อ่านก่อนใช้งานจริง)

โปรแกรมนี้เป็น **เครื่องมือเรียนรู้และตั้งค่าเริ่มต้น** ไม่ใช่การจำลองแบบ NEC/MoM (แต่สามารถกด **Export `.nec`** เพื่อนำไปจำลองต่อใน 4nec2 หรือ EZNEC ได้)

- ความยาวสายจริงต่างจากสูตรได้ ±1–5% ตามเส้นผ่านศูนย์กลางสาย ฉนวน ความสูง และสิ่งแวดล้อม จึงต้องวัดด้วย SWR meter หรือ NanoVNA เสมอ
- รูปแบบการแผ่คลื่น เกน และระยะ Skywave/Skip Zone เป็นค่าประมาณทางทฤษฎี อาจคลาดเคลื่อนตามสภาพไอโอโนสเฟียร์จริงและสิ่งกีดขวางรอบข้าง
- Smith chart สมมติว่าตัดสายให้เรโซแนนซ์ที่ความถี่ใช้งานพอดี (ยกเว้น Long Wire, Doublet, Random Wire, Whip) ค่า Q ของแต่ละชนิดเป็นค่าประมาณ

## โครงสร้างโปรเจกต์

```text
index.html           หน้าเว็บ
src/
  calc.js            สูตรความยาวและค่าที่ต้องแสดง (ฟังก์ชันล้วน)
  rf.js              รูปแบบการแผ่คลื่น อิมพีแดนซ์ สายนำสัญญาณ
  app.js             ฉาก 3D (three.js) และ UI
  help.js            เนื้อหา popup สำหรับนักเรียน
  exercises.js       แบบฝึกหัด
  style.css
vendor/              three.js (MIT) เก็บไว้ในโปรเจกต์
fonts/               IBM Plex Sans Thai, Noto Serif Thai
test/                เทสต์สูตร + test/e2e/smoke.js (เบราว์เซอร์)
```

### เพิ่มสายอากาศชนิดใหม่

1. เพิ่มสูตรใน `calc()` ที่ `src/calc.js` พร้อมเทสต์
2. เพิ่มรูปแบบการแผ่คลื่นใน `field()` / `context()` และโมเดลอิมพีแดนซ์ใน `model()` ที่ `src/rf.js`
3. เพิ่มชื่อใน `TYPES` / `GROUPS` และบล็อกสร้างรูปทรงใน `build()` ที่ `src/app.js`
4. เพิ่มคำอธิบายใน `src/help.js` (`type_<ชื่อ>`)

## ความปลอดภัยและกฎหมาย

อยู่ห่างสายไฟฟ้าแรงสูง งดติดตั้งหรือส่งขณะฟ้าคะนอง ต่อกราวด์และสายล่อฟ้า และอย่าให้ใครแตะปลายสายหรือปลายเสาขณะส่ง
**การส่งวิทยุต้องมีใบอนุญาตและใช้ความถี่ตามที่ กสทช. กำหนด** งานของหน่วยให้ปฏิบัติตามระเบียบของหน่วย

## License

[MIT](LICENSE) © 2026 kaijiewpoo
three.js (MIT), IBM Plex Sans Thai และ Noto Serif Thai (SIL Open Font License) เก็บไว้ใน `vendor/` และ `fonts/` พร้อมไฟล์ license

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

[**ลองใช้งาน**](https://kaijiewpoo.github.io/HF-ATENNA/) · [สายอากาศ 10 แบบ](#สายอากาศ-10-แบบ) · [สำหรับครูผู้สอน](#สำหรับครูผู้สอน) · [สูตร](#สูตรและโมเดล) · [ข้อจำกัด](#ข้อจำกัด-อ่านก่อนใช้งานจริง)

<br>

<img src="docs/screenshots/hero.jpg" alt="หน้าจอหลัก: Dipole 40 ม. พร้อมลำคลื่น 3 มิติและตารางความยาว" width="860">

</div>

<br>

เลือกชนิดสายอากาศและย่านความถี่ แล้วดู **รูปทรง ความยาวที่ต้องตัด รูปแบบการแผ่คลื่น Smith chart และ SWR** ในหน้าเดียว
ทำงานในเบราว์เซอร์ ไม่ต้องติดตั้ง ไม่ต้อง build และใช้ออฟไลน์ได้ เหมาะกับคนแสวงเครื่อง นักเรียน และครูที่สอนการสื่อสารทางทหาร

---

## สายอากาศ 10 แบบ

<table>
<tr>
<td width="33%"><img src="docs/screenshots/scene-whip.jpg" alt="เสาแส้บนรถ"><br><b>เสาแส้ (Whip)</b><br><sub>บนรถ พร้อมขดลวดโหลดและ ATU ดูว่าเสาสั้นเสียกำลังไปเท่าไร</sub></td>
<td width="33%"><img src="docs/screenshots/scene-longwire.jpg" alt="Long wire 4 กลีบ"><br><b>Long Wire</b><br><sub>n ครึ่งคลื่น ลำคลื่นแตกเป็นหลายกลีบ ยิ่งยาวยิ่งเข้าหาแนวสาย</sub></td>
<td width="33%"><img src="docs/screenshots/scene-doublet.jpg" alt="Doublet และสายคู่เปิด"><br><b>Doublet + ATU</b><br><sub>สายคู่เปิด 450 Ω ใช้หลายย่านด้วยลวดเส้นเดียว</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/screenshots/scene-nvis.jpg" alt="NVIS dipole"><br><b>NVIS Dipole</b><br><sub>ติดตั้งต่ำ ลำคลื่นชี้ขึ้นฟ้า ติดต่อระยะใกล้ในภูเขา</sub></td>
<td width="33%"><img src="docs/screenshots/scene-sloper.jpg" alt="Sloper"><br><b>Sloper ¼λ</b><br><sub>เสาเดียว ลวดลาดลง ติดตั้งเร็ว</sub></td>
<td width="33%" valign="top"><b>และพื้นฐานอีก 5 แบบ</b><br><sub>Dipole · Inverted-V · End-Fed ½λ · Vertical ¼λ · Full-wave Loop</sub></td>
</tr>
</table>

| กลุ่ม | ชนิด | ผลที่ได้ |
|---|---|---|
| **พื้นฐาน** | Dipole, Inverted-V, End-Fed ½λ, Vertical ¼λ, Full-wave Loop | ความยาวแต่ละท่อน (เมตร/ซม./ฟุต) พร้อมค่า +5% สำหรับตัดแต่ง อิมพีแดนซ์ และอุปกรณ์แมตช์ |
| **สนาม** | เสาแส้, NVIS Dipole, Sloper ¼λ, Long Wire, Doublet + ATU | ประสิทธิภาพเสาแส้ ขดลวดโหลด (µH) ความสูง NVIS ที่เหมาะ มุมลำหลักของลวดยาว และอิมพีแดนซ์ตามย่านของ Doublet |

## ทำอะไรได้บ้าง

| | |
|---|---|
| **ลำคลื่น 3 มิติ** | ก้อนโปร่งแสงรอบสายอากาศ ป้ายบอกทิศแรงสุดและทิศที่ไม่แผ่ ลากหมุนและซูมได้ |
| **รูปแบบการแผ่คลื่น** | ภาพตัดแนวตั้ง/แนวนอน มุมยก (takeoff) เกน (dBi) ความกว้างลำ บนพื้นดินเฉลี่ย |
| **Smith chart** | เลื่อนดูอิมพีแดนซ์ SWR Return loss และแบนด์วิดท์ SWR ≤ 2 เลือก Z₀ ได้ 50/75/450 Ω |
| **สายนำสัญญาณ** | RG-58 · RG-8X · RG-213 · LMR-400 · สายคู่เปิด ยาว 0–60 ม. ดู SWR ที่เครื่องส่งเทียบกับที่สายอากาศ พร้อมค่าสูญเสียรวม |
| **กราฟ SWR เทียบความถี่** | ทั้งที่สายอากาศและที่เครื่องส่ง แถบสีเขียวคือช่วงที่ใช้งานได้ |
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
- **แบบฝึกหัด 7 ข้อ** กดเริ่มโจทย์ ช่องที่ต้องปรับจะกระพริบ แล้วกดตรวจคำตอบ มีคำใบ้ ตัวนับข้อที่ผ่าน และปุ่มโจทย์ถัดไป (เช่น ทำเสาแส้ 3 ม. ให้ประสิทธิภาพ ≥ 50%, ทำให้ปลาย Inverted-V สูง ≥ 2.5 ม.) นิยามอยู่ใน [`src/exercises.js`](src/exercises.js)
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

ตัดยาวกว่า 5% แล้วค่อยๆ ตัดปลายจน SWR ต่ำสุด
</details>

<details>
<summary><b>เสาแส้</b></summary>

- ความต้านทานแผ่คลื่น Rr ≈ 40π²(h/λ)² (เสาสั้น) และไม่เกิน ≈ 36.5 Ω
- รีแอกแตนซ์ X = −Z<sub>c</sub>·cot(kh), Z<sub>c</sub> = 60(ln(h/a) − 1)
- ขดลวดโหลด L = |X| / (2πf)
- ประสิทธิภาพ = Rr / (Rr + R<sub>กราวด์</sub> + R<sub>ขดลวด</sub>) สมมติ R<sub>กราวด์</sub> = 10 Ω, Q ขดลวด = 200
</details>

<details>
<summary><b>รูปแบบการแผ่คลื่นและเกน</b></summary>

- องค์ประกอบสาย: Dipole `cos(π/2·cosθ)/sinθ`, ลวดคลื่นนิ่ง (Long Wire) และ Doublet ใช้รูปแบบปิดจากกระแส `sin(kx)` จึงตรงกับ Dipole ครึ่งคลื่น (2.15 dBi, 73 Ω) เมื่อ n = 1
- พื้นดิน: การสะท้อนแบบ Fresnel บนพื้นเฉลี่ย (εr = 13, σ = 5 mS/m) แยกโพลาไรซ์แนวนอน/แนวตั้ง
- เกน = เกนในอากาศอิสระ + 20·log₁₀(ตัวคูณจากพื้นดิน) (+ ประสิทธิภาพสำหรับเสาแส้)
</details>

<details>
<summary><b>อิมพีแดนซ์ Smith chart และสายนำสัญญาณ</b></summary>

- Dipole: R = 73.1 + Γ·R₁₂(2h) (วิธีภาพสะท้อน) ค่า R₁₂ ตรวจเทียบตำราแล้ว (0.25λ: 40.8, 0.5λ: −12.5, 1λ: +4.0 Ω)
- ประเภทอื่น: วงจรอนุกรม Z = R(1 + jQ(f/f₀ − f₀/f)) ที่เรโซแนนซ์ ณ ความถี่ใช้งาน
- Long Wire / Doublet / เสาแส้: คำนวณ Z(f) โดยตรง (โมเดลสตับและรีแอกแตนซ์ของเสา)
- สายนำสัญญาณ: Γ<sub>in</sub> = Γ<sub>L</sub>·e<sup>−2(α+jβ)l</sup> ค่าสูญเสียปรับตาม √f
</details>

## ข้อจำกัด (อ่านก่อนใช้งานจริง)

โปรแกรมนี้เป็น **เครื่องมือเรียนรู้และตั้งค่าเริ่มต้น** ไม่ใช่การจำลองแบบ NEC/MoM

- ความยาวสายจริงต่างจากสูตรได้ ±1–5% ตามเส้นผ่านศูนย์กลางสาย ฉนวน ความสูง และสิ่งแวดล้อม จึงต้องวัดด้วย SWR meter หรือ NanoVNA เสมอ
- รูปแบบการแผ่คลื่นและเกนเป็นค่าประมาณ อาจคลาดเคลื่อน 1–3 dB
- โมเดล **Sloper ไม่คิดความเป็นทิศทาง** และ **ผลของลวดสะท้อน NVIS ยังไม่ถูกคิดในเกน**
- ค่ากราวด์ของเสาแส้ (10 Ω) และ Q ของขดลวด (200) เป็นค่าสมมติทั่วไป
- Smith chart สมมติว่าตัดสายให้เรโซแนนซ์ที่ความถี่ใช้งานพอดี ค่า Q ของแต่ละชนิดเป็นค่าประมาณ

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

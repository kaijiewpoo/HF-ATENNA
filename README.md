<div align="center">

<img src="icons/icon.svg" width="88" alt="HF Antenna Atelier">

# HF Antenna Atelier

**ออกแบบและจำลองสายอากาศ HF แสวงเครื่องและสายอากาศสนามแบบ 3 มิติ**
*Design, visualize, and teach 16 homebrew & field-expedient HF antennas in 3D — entirely in your browser.*

[![CI](https://github.com/kaijiewpoo/HF-ATENNA/actions/workflows/ci.yml/badge.svg)](https://github.com/kaijiewpoo/HF-ATENNA/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-0F7B8A.svg)](https://kaijiewpoo.github.io/HF-ATENNA/)
[![Antennas](https://img.shields.io/badge/HF%20antennas-16%20types-0F7B8A.svg)](#สายอากาศ-16-แบบ)
[![Exercises](https://img.shields.io/badge/exercises-11%20interactive-0F7B8A.svg)](#สำหรับครูผู้สอน)
[![Offline PWA](https://img.shields.io/badge/works-offline%20(PWA)-172230.svg)](#การใช้งานในเครื่องและการทดสอบ)
[![No Build Step](https://img.shields.io/badge/build-none%20(Vanilla%20JS)-172230.svg)](#โครงสร้างโปรเจกต์)
[![License: MIT](https://img.shields.io/badge/license-MIT-172230.svg)](LICENSE)

[**▶ เปิดใช้งานทันที**](https://kaijiewpoo.github.io/HF-ATENNA/) · [สายอากาศ 16 แบบ](#สายอากาศ-16-แบบ) · [ฟีเจอร์เด่น](#ฟีเจอร์เด่น) · [สำหรับครูผู้สอน](#สำหรับครูผู้สอน) · [สูตรและโมเดล](#สูตรและโมเดล) · [การติดตั้งและทดสอบ](#การใช้งานในเครื่องและการทดสอบ) · [ข้อจำกัด](#ข้อจำกัด-อ่านก่อนใช้งานจริง)

<br>

<img src="docs/screenshots/hero.jpg" alt="หน้าจอหลัก: Dipole 40 ม. พร้อมลำคลื่น 3 มิติและตารางความยาว" width="860">

</div>

<br>

เลือกชนิดสายอากาศและย่านความถี่ แล้วเห็น **รูปทรง 3 มิติ ความยาวที่ต้องตัด รูปแบบการแผ่คลื่น แผนภาพ Skywave/Skip Zone กราฟ SWR และ Smith Chart** ครบจบในหน้าเดียว
พัฒนาด้วย **Vanilla JS + three.js** ไม่มี build step ทำงานออฟไลน์เต็มรูปแบบ (PWA) และปรับขนาดตัวอักษร/ธีมมืดได้สำหรับมือถือและห้องเรียนโปรเจกเตอร์

---

## สายอากาศ 16 แบบ

<table>
<tr>
<td width="33%"><img src="docs/screenshots/scene-whip.jpg" alt="เสาแส้บนรถ"><br><b>เสาแส้ (Whip)</b><br><sub>ปรับ <code>R_ground</code> และ <code>Q_coil</code> ดูประสิทธิภาพและขดลวดโหลดแบบเรียลไทม์</sub></td>
<td width="33%"><img src="docs/screenshots/scene-longwire.jpg" alt="Long wire 4 กลีบ"><br><b>Long Wire & Random Wire 9:1</b><br><sub>ลวดหลายครึ่งคลื่น และลวดสุ่ม 9:1 UnUn พร้อมคำเตือนความยาวใกล้ ½λ</sub></td>
<td width="33%"><img src="docs/screenshots/scene-doublet.jpg" alt="Doublet และสายคู่เปิด"><br><b>Doublet + ATU</b><br><sub>ป้อนกลางด้วยสายคู่เปิด 450 Ω ใช้งานหลายย่านด้วยลวดเส้นเดียว</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/screenshots/scene-nvis.jpg" alt="NVIS dipole"><br><b>NVIS Dipole & Spider NVIS</b><br><sub>ยิงคลื่นขึ้นฟ้า 0–500 กม. พร้อมสวิตช์ลวดสะท้อน และแบบไขว้ 2 ย่าน (กลางวัน/กลางคืน)</sub></td>
<td width="33%"><img src="docs/screenshots/scene-sloper.jpg" alt="Sloper"><br><b>Sloper ¼λ</b><br><sub>เสาเดียว ลวดลาดลง ติดตั้งเร็ว พร้อมความเป็นทิศทาง ~2–3 dB</sub></td>
<td width="33%" valign="top"><b>และอีก 9 แบบครบทั้ง DX / พกพา</b><br><sub>Dipole · Inverted-V · End-Fed ½λ · Vertical ¼λ · Full-wave Loop · <b>Moxon 2-El</b> · <b>Inverted-L</b> · <b>OCF Dipole 4:1</b> · <b>Magnetic Loop</b></sub></td>
</tr>
</table>

### ตารางสายอากาศทั้งหมด

| # | ชนิดสายอากาศ | กลุ่ม | จุดเด่นและการใช้งาน | จุดป้อน / แมตช์ |
|---:|---|---|---|---|
| 1 | **Dipole ½λ** | พื้นฐาน | สายอากาศมาตรฐานสำหรับเรียนรู้และประจำสถานี | Balun / Choke 1:1 (50–73 Ω) |
| 2 | **Inverted-V** | พื้นฐาน | ใช้เสาเดี่ยวตรงกลาง ประหยัดพื้นที่ ปลายลู่ลง | Balun / Choke 1:1 (45–55 Ω) |
| 3 | **End-Fed ½λ (EFHW)** | พื้นฐาน | ป้อนปลายสาย พกพาง่าย พร้อมตัวเลือก Counterpoise + RF Choke | UN-UN 1:49 / 1:64 + Choke |
| 4 | **Vertical ¼λ** | พื้นฐาน | รอบทิศทาง มุมยกต่ำสำหรับ DX พร้อมเรเดียล 4 เส้น | Choke 1:1 (~36–50 Ω) |
| 5 | **Full-wave Loop** | พื้นฐาน | ห่วง 1λ สัญญาณรบกวนต่ำ เกนมากกว่า Dipole เล็กน้อย | Balun 1:2 หรือ 75 Ω ¼λ |
| 6 | **Moxon 2-Element** | พื้นฐาน | สายอากาศทิศทางพับปลาย เกนสูง **F/B > 20 dB** ต่อ 50 Ω ตรง | Choke Balun 1:1 (~50 Ω) |
| 7 | **เสาแส้ (Whip)** | สนาม | ติดรถ/พกพา ปรับความยาว, `R_ground` (2–30 Ω) และ `Q_coil` (50–400) ได้ | ขดโหลด + ATU ที่ฐาน |
| 8 | **NVIS Dipole** | สนาม | ติดตั้งต่ำ (0.1–0.25λ) พร้อมสวิตช์ **ลวดสะท้อนบนพื้น** (+1.5–2 dB) | Balun / Choke 1:1 |
| 9 | **Sloper ¼λ** | สนาม | ลวด ¼λ ลาดจากยอดเสาโลหะ มีความเป็นทิศทาง ~2–3 dB | Choke 1:1 ที่ยอดเสา |
| 10 | **Long Wire** | สนาม | ลวดยาว `n` ครึ่งคลื่น ลำคลื่นบีบแคบชี้เข้าหาแนวสาย | ATU + Counterpoise |
| 11 | **Doublet + ATU** | สนาม | ป้อนกลางด้วยสายคู่เปิด 450 Ω ใช้ได้หลายย่าน | สายคู่เปิด 450 Ω → ATU |
| 12 | **Random Wire 9:1** | สนาม | ความยาวแนะนำหลีกเลี่ยง `n×(150/f)` พร้อมคำเตือนอัตโนมัติ | UN-UN 9:1 + ATU + Counterpoise |
| 13 | **Inverted-L** | สนาม | โหมด ¼λ / ¾λ ปรับ `h_vert` ผสมคลื่นแนวตั้ง (DX) + แนวนอน (NVIS) | Choke 1:1 (+ ATU) + เรเดียล |
| 14 | **Spider NVIS (2 ย่าน)** | สนาม | Inverted-V ไขว้ตั้งฉาก 2 ย่านบนเสาเตี้ยต้นเดียว รอบทิศทาง + กราฟ SWR คู่ | Balun / Choke 1:1 ร่วมจุดป้อน |
| 15 | **OCF Dipole (Windom)** | สนาม | ป้อนเยื้องศูนย์ **33% / 67%** ใช้ได้หลายย่านฮาร์มอนิกคู่ | Current Balun 4:1 + Choke 1:1 |
| 16 | **Magnetic Loop** | สนาม | ห่วงกะทัดรัด Null คมตัด QRM คำนวณ C จูน (pF), BW และแรงดัน @100W (V) | Faraday Coupling Loop |

---

## ฟีเจอร์เด่น

| ฟีเจอร์ | รายละเอียด |
|---|---|
| **ฉาก 3 มิติและลำคลื่น 3D** | ลากหมุน/ซูม ป้ายบอกขนาดทุกส่วน เปิด-ปิดลำคลื่น 3D หยุดหมุนระหว่างสอน และกด **📷 บันทึกภาพ** เพื่อเซฟรูป 3D เป็น PNG |
| **สภาพพื้นดิน 4 แบบ** | เลือก **Poor** (ดินแห้ง/หิน), **Average** (ค่าเฉลี่ย), **Good** (ดินชื้น/หญ้า), หรือ **Salt Water** (น้ำทะเล) อัปเดตมุมยก เกน และอิมพีแดนซ์ทันที |
| **รูปแบบการแผ่คลื่น + เข็มทิศ N/E/S/W + Compare Overlay** | ภาพตัดแนวตั้ง/แนวนอน **หมุนทิศการติดตั้ง 0–360°** (หมุนทั้งกราฟเข็มทิศและฉาก 3 มิติพร้อมทิศเป้าหมาย DX จากไทย), สภาพพื้นดิน 4 แบบ และปุ่ม **📌 ล็อกเทียบ** ซ้อนเส้นเปรียบเทียบ |
| **2D Skywave, Skip Zone & MUF Planner** | ภาพตัดขวางความโค้งโลกและชั้นไอโอโนสเฟียร์ (F-layer ~250–280 กม. / E-layer ~110 กม.) แสดงระยะตก 1-hop, เขตอับสัญญาณ (Skip Zone) และประเมิน **foF2 / FOT / MUF** ตามกลางวัน–กลางคืนและสภาพดวงอาทิตย์ |
| **Smith Chart, SWR หลายย่าน & สายนำสัญญาณ** | จำลองสาย **RG-58, RG-8X, RG-213, LMR-400, สายคู่เปิด 450 Ω** (0–60 ม.), Return Loss, แบนด์วิดท์ SWR ≤ 2 (รองรับ Dual-band สำหรับ Spider NVIS) และ **ตารางสรุป SWR ทุกย่านสมัครเล่น 80–10 ม.** สำหรับสายอากาศหลายย่าน |
| **พิกัด Balun/UnUn + คู่มือพันแกน + ระยะปลอดภัย RF** | แนะนำแกน **Mix 43** (FT140-43 / FT240-43) กำลังส่ง SSB vs CW/FT8, **🧮 คู่มือวิธีพันจริง** (1:1, 4:1, 9:1, 1:49 + C 100 pF) และ **⚡ คำนวณระยะปลอดภัยคลื่น RF** ตามเกณฑ์ FCC OET-65 / ICNIRP |
| **Export / Import & QR Cut Sheet** | ส่งออก/นำเข้า **JSON**, ส่งออก **`.nec`** (4nec2/EZNEC), บันทึกภาพ PNG พร้อมสเปกการ์ด (3D, Pattern+Skywave, SWR) และพิมพ์ใบตัดสาย A4 พร้อม **QR Code ออฟไลน์** สแกนเปิดแบบจำลองบนมือถือได้ทันที |
| **Dark Mode & Offline PWA** | ปุ่ม **🌙 โหมดมืด** สำหรับใช้งานกลางคืน/ห้องมืดฉายโปรเจกเตอร์ และติดตั้งใช้งานแบบออฟไลน์ได้เต็มรูปแบบ |

<div align="center">
<img src="docs/screenshots/pattern.png" alt="รูปแบบการแผ่คลื่น" width="440"> <img src="docs/screenshots/smith.png" alt="Smith chart" width="300">
<br><br>
<img src="docs/screenshots/swr.png" alt="กราฟ SWR เทียบความถี่" width="440"> <img src="docs/screenshots/popup.png" alt="popup อธิบาย SWR" width="300">
</div>

---

## สำหรับครูผู้สอน

- **ลำดับการเรียนรู้ 7 ขั้น**: เลือกชนิด → ตั้งค่า → ความยาว → ภาพ 3 มิติ → การแผ่คลื่น/Skywave → SWR/สายนำสัญญาณ → แบบฝึกหัด (กดแถบด้านบนเพื่อกระโดดข้ามขั้นได้)
- **▶ เริ่มบทเรียนทีละขั้น**: โหมดนำเสนอพร้อมคำอธิบายและกิจกรรม *"ลองทำ"* รองรับรีโมตพรีเซนเทชัน (`PageDown` / `PageUp`) และลูกศรซ้าย-ขวา
- **ระดับ พื้นฐาน / ขั้นสูง**: ซ่อน Smith Chart เมื่อสอนมือใหม่ และเปิดเมื่อสอนเรื่องอิมพีแดนซ์
- **ขนาดตัวอักษร 3 ระดับ + โหมดมืด**: เหมาะสำหรับฉายขึ้นจอโปรเจกเตอร์และห้องมืด (บันทึกค่าไว้ในเบราว์เซอร์)
- **คู่มือครูในตัว**: มีตัวอย่างแผนการสอน 50 นาที และหน้ารวมศัพท์ + ปุ่ม `?` อธิบายทุกพารามิเตอร์พร้อมตัวเลขสด
- **ลิงก์แชร์ & ใบตัดสายพิมพ์ได้**: ค่าที่ตั้งทั้งหมดถูกเก็บใน URL Hash กด *"แชร์ลิงก์"* ส่งให้นักเรียนเปิดเห็นค่าเดียวกันได้ทันที หรือกด *"พิมพ์ใบตัดสาย"* เพื่อนำไปทำภาคสนาม
- **รองรับมือถือเต็มรูปแบบ**: จัดเรียงแนวตั้งอัตโนมัติไม่มีการเลื่อนข้าง

<details>
<summary><b>แบบฝึกหัดโต้ตอบ 11 ข้อ</b> (ใน <code>src/exercises.js</code> — กดดูรายการโจทย์ทั้งหมด)</summary>

| ข้อ | หัวข้อ | เป้าหมายการเรียนรู้ |
|---:|---|---|
| 1 | **DX ด้วย Dipole 40 ม.** | เพิ่มความสูง Dipole ให้มุมยก ≤ 45° |
| 2 | **NVIS: ลดความสูงให้ชี้ขึ้นฟ้า** | ลดความสูง NVIS Dipole ให้มุมยก ≥ 80° |
| 3 | **เสาแส้ 3 ม. ประสิทธิภาพต่ำ** | เพิ่มความถี่หรือความยาวเสาให้ประสิทธิภาพ ≥ 50% |
| 4 | **สายนำสัญญาณสูญเสียมาก** | เปลี่ยนชนิดสายหรือลดความยาวให้สูญเสียรวม ≤ 2 dB |
| 5 | **Inverted-V ปลอดภัย** | เพิ่มความสูงเสาให้ปลายสายสูงพ้นคน ≥ 2.5 ม. |
| 6 | **Long Wire: บีบลำให้แคบ** | เพิ่มจำนวนครึ่งคลื่น `n` ให้มุมลำหลักจากแนวสาย ≤ 30° |
| 7 | **Doublet: ย่านที่จูนยาก** | หาความถี่ที่ความยาวสายเป็นจำนวนเต็มของ λ (R > 2,000 Ω) |
| 8 | **Inverted-L: ลดมุมยิงต่ำกว่า 30°** | เพิ่มความสูงส่วนแนวดิ่ง `h_vert` เพื่อให้คลื่นแนวตั้ง DX เด่น |
| 9 | **เสาแส้: ปรับปรุงกราวด์เกิน 50%** | ลดความต้านทานกราวด์ `R_ground` เพื่อเพิ่มประสิทธิภาพการแผ่คลื่น |
| 10 | **Magnetic Loop: ขยายห่วงเกิน 60%** | ปรับเส้นผ่านศูนย์กลางห่วง `D` ให้ประสิทธิภาพ > 60% โดยไม่เกิน 0.25λ |
| 11 | **Moxon 2-Element: DX มุมต่ำ** | ยกความสูง Moxon ย่าน 20 ม. ให้มุมยก < 25° และเกน ≥ 10 dBi |

</details>

<div align="center"><img src="docs/screenshots/mobile.jpg" alt="หน้าจอมือถือ" width="260"></div>

---

## การใช้งานในเครื่องและการทดสอบ

เปิดผ่านเว็บได้ทันที: **https://kaijiewpoo.github.io/HF-ATENNA/**

หรือรันในเครื่องโดยไม่ต้อง build:

```bash
git clone https://github.com/kaijiewpoo/HF-ATENNA.git
cd HF-ATENNA
npm start          # เปิด http://localhost:8080
```

รันชุดทดสอบอัตโนมัติ (Node.js 20+ ไม่ต้องลงแพ็กเกจเพิ่มสำหรับ unit test):

```bash
npm test           # ทดสอบสูตร โมเดล RF QR Code แบบฝึกหัด help และ cache version (58 เทสต์)
npm run e2e        # ทดสอบหน้าเว็บจริงในเบราว์เซอร์ทุกสายอากาศ (ต้องมี playwright)
```

---

## สูตรและโมเดล

<details>
<summary><b>1. สูตรความยาวสายอากาศทั้ง 16 แบบ</b> (f = MHz, λ = 300/f, k = 1 ลวดเปลือย / 0.97 หุ้มฉนวน)</summary>

| ชนิด | สูตรความยาว (เมตร) |
|---|---|
| Dipole / NVIS | `142.5 / f × k` |
| Inverted-V | `142.5 / f × k × 0.97` |
| End-Fed ½λ (EFHW) | `142.5 / f × k` (Counterpoise ≈ `15 / f × k`) |
| Vertical ¼λ | แท่งตั้ง `71.3 / f × k`, เรเดียล `75 / f × k` |
| Full-wave Loop | เส้นรอบวง `306.3 / f × k` (ด้านละ `C / 4`) |
| Moxon 2-Element | `A = 0.360λ·k`, `B = 0.052λ·k`, `C = 0.014λ·k`, `D = 0.068λ·k`, `E = B + C + D` |
| Sloper ¼λ | `71.3 / f × k` |
| Long Wire | `150 × (n − 0.05) / f × k` |
| Doublet | `142.5 / f_ต่ำสุด × k` |
| Random Wire 9:1 | ความยาวแนะนำหลีกเลี่ยง `n×(150/f)`: `10.8, 12.5, 16.2, 21.6, 25.6, 32.6` ม. หรือกรอกเอง |
| Inverted-L | `71.3 / f × k` (¼λ) หรือ `3 × 71.3 / f × k` (¾λ) โดย `L_horiz = L − h_vert` |
| Spider NVIS (2 ย่าน) | `142.5 / f × k × 0.97` ทั้ง 2 ย่าน (ไขว้ตั้งฉาก 90°) |
| OCF Dipole (Windom) | `142.5 / f × k` ป้อนเยื้องศูนย์ `33% / 67%` |
| Magnetic Loop | เส้นรอบวง `C = π·D` (แนะนำ `C ≤ 0.25λ`), Coupling Loop ≈ `D / 5` |

> [!TIP]
> สำหรับสายอากาศเรโซแนนซ์ควรตัดเผื่อ **+5%** แล้ววัดด้วย SWR meter หรือ NanoVNA ค่อยๆ พับหรือตัดปลายทีละ 2–5 ซม. จน SWR ต่ำสุดที่ความถี่ใช้งาน

</details>

<details>
<summary><b>2. เสาแส้ (Whip) และ Magnetic Loop</b></summary>

**เสาแส้ (Whip)**
- ความต้านทานแผ่คลื่น: `Rr ≈ min(40π²(h/λ)², 36.5)` Ω
- รีแอกแตนซ์ฐานเสา: `X = −Zc·cot(kh)` เมื่อ `Zc = 60(ln(h/a) − 1)`
- ขดลวดโหลด: `L = |X| / (2πf)` และความต้านทานขดลวด `R_coil = |X| / Q_coil`
- ประสิทธิภาพ: `η = Rr / (Rr + R_ground + R_coil)` ปรับ `R_ground` (2–30 Ω) และ `Q_coil` (50–400) ได้อิสระ

**Magnetic Loop (Small Transmitting Loop)**
- ความต้านทานแผ่คลื่น: `Rr = 31,171 × (A / λ²)²` เมื่อ `A = π(D/2)²`
- ความต้านทานสูญเสียจาก Skin Effect ท่อทองแดง (`12 / 22 / 28 มม.`) + รอยต่อ/ตัวเก็บประจุ
- คำนวณความเหนี่ยวนำห่วง `L (µH)`, ค่าความจุจูนเรโซแนนซ์ `C (pF)`, แบนด์วิดท์ `SWR ≤ 2 (kHz)` และแรงดันตกคร่อมตัวเก็บประจุที่ 100W (`Vcap100`)

</details>

<details>
<summary><b>3. รูปแบบการแผ่คลื่น สภาพพื้นดิน Skywave และ MUF</b></summary>

- **การสะท้อนพื้นดิน (Fresnel Reflection)**: รองรับ 4 สภาพพื้นดินแยกโพลาไรซ์แนวนอน/แนวตั้ง — Poor (`εr=4, σ=0.001`), Average (`εr=13, σ=0.005`), Good (`εr=20, σ=0.03`), Salt Water (`εr=80, σ=5.0`)
- **องค์ประกอบสาย**: Dipole `cos(π/2·cosθ)/sinθ`, ลวดคลื่นนิ่ง (Long Wire/Random Wire) และ Doublet จากกระแส `sin(kx)`, Sloper มี bias ทิศทาง ~2–3 dB, NVIS Reflector เพิ่มเกน +1.5–2.0 dB, Inverted-L ผสมโพลาไรซ์ตาม `h_vert/L`, Spider NVIS รวมแกนตั้งฉาก 2 แกน, Moxon ให้ F/B > 20 dB และ MagLoop มี Null คมตามแกนห่วง
- **Skywave & Skip Zone**: คำนวณระยะ 1-hop บนผิวโลกทรงกลม (`R_E = 6,371 กม.`) ที่ชั้น F (250–280 กม.) หรือชั้น E (110 กม.) จากมุมยกและช่วง −3 dB
- **MUF Planner**: ประมาณค่า `foF2`, `FOT (0.85 × MUF)` และ `MUF = foF2 · sec(α)` ตามช่วงเวลากลางวัน/กลางคืนและระดับกิจกรรมดวงอาทิตย์

</details>

<details>
<summary><b>4. อิมพีแดนซ์ Smith Chart สายนำสัญญาณ และไฟล์ .nec</b></summary>

- **Dipole / OCF / Moxon**: วิธีภาพสะท้อน `R = 73.1 + Γ·R₁₂(2h)` (ตรวจเทียบค่าตำรา `R₁₂` แล้วที่ 0.25λ, 0.5λ, 1λ)
- **Spider NVIS (2 ย่าน)**: คำนวณอิมพีแดนซ์แบบขนาน `Z₁ ∥ Z₂` ที่จุดป้อนร่วม ให้กราฟ SWR 2 หุบพร้อมกัน
- **Random Wire 9:1 / Long Wire / Doublet / Whip**: คำนวณ `Z(f)` เชิงวิเคราะห์ตามความถี่โดยตรง
- **สายนำสัญญาณ**: `Γ_in = Γ_L · e^(−2(α + jβ)l)` โดยค่าสูญเสีย `α` ปรับตาม `√f`
- **Export `.nec`**: สร้างการ์ด NEC2 (`CM`, `CE`, `GW`, `GE`, `GN 2` ตามพื้นดินที่เลือก, `EX`, `FR`, `RP`, `EN`) พร้อมเปิดจำลองต่อใน 4nec2 หรือ EZNEC

</details>

---

## ข้อจำกัด (อ่านก่อนใช้งานจริง)

> [!NOTE]
> โปรแกรมนี้เป็น **เครื่องมือเรียนรู้และหาค่าตั้งต้น** ไม่ใช่โปรแกรมจำลองแบบ Method of Moments (MoM) เต็มรูปแบบ — หากต้องการวิเคราะห์ละเอียดสามารถกด **Export `.nec`** เพื่อนำไปจำลองต่อใน **4nec2** หรือ **EZNEC** ได้

- ความยาวสายจริงอาจต่างจากสูตรได้ ±1–5% ตามขนาดลวด ฉนวน ความสูง และสิ่งกีดขวางรอบข้าง ควรตรวจวัดจริงด้วย SWR meter หรือ NanoVNA เสมอ
- รูปแบบการแผ่คลื่น เกน ระยะ Skywave/Skip Zone และค่า MUF เป็นค่าประมาณทางทฤษฎี สภาพบรรยากาศไอโอโนสเฟียร์จริงเปลี่ยนแปลงตลอดเวลา
- Smith Chart สำหรับสายอากาศเรโซแนนซ์สมมติว่าตัดแต่งสายจนเรโซแนนซ์ที่ความถี่ใช้งานพอดี

---

## โครงสร้างโปรเจกต์

```text
index.html           หน้าหลัก (7 ขั้น + Modal ช่วยเหลือ + ใบตัดสายพิมพ์ได้)
sw.js                Service Worker สำหรับทำงานออฟไลน์ (PWA)
src/
  calc.js            สูตรความยาว พิกัด Balun/UnUn และตัวสร้างไฟล์ .nec (Pure JS)
  rf.js              โมเดล RF: Fresnel 4 พื้นดิน, Pattern, Impedance, Skywave, MUF, Multi-band SWR
  qr.js              ตัวสร้าง QR Code มาตรฐาน ISO/IEC 18004 (Pure JS ออฟไลน์)
  app.js             ฉาก 3D (three.js), กราฟ SVG, Compare Overlay, Export/Import และ UI
  help.js            ฐานข้อมูลคำอธิบายปุ่ม ? และคู่มือครู
  exercises.js       แบบฝึกหัดโต้ตอบ 11 ข้อ
  style.css          สไตล์ responsive + Dark Mode + Print Cut Sheet
vendor/              three.js + OrbitControls (MIT, self-hosted)
fonts/               IBM Plex Sans Thai & Noto Serif Thai (self-hosted)
scripts/serve.js     เซิร์ฟเวอร์ทดสอบด้วย Node.js (รองรับ Windows/macOS/Linux)
test/                Unit tests 58 ข้อ + test/e2e/smoke.js (Playwright)
```

### วิธีเพิ่มสายอากาศชนิดใหม่

1. เพิ่มสูตรและข้อมูลใน `calc()` + การ์ด `.nec` ใน `buildNec()` ที่ [`src/calc.js`](src/calc.js)
2. เพิ่มรูปแบบการแผ่คลื่นใน `context()` / `field()` และอิมพีแดนซ์ใน `model()` ที่ [`src/rf.js`](src/rf.js)
3. เพิ่มชื่อใน `TYPES` / `GROUPS` / `TYPE_INFO` และโมเดล 3D ใน `build()` ที่ [`src/app.js`](src/app.js)
4. เพิ่มคำอธิบาย `type_<id>` ใน [`src/help.js`](src/help.js) และเพิ่มเทสต์ใน `test/`

---

## ความปลอดภัยและกฎหมาย

> [!WARNING]
> - ติดตั้งให้ห่างจากสายไฟฟ้าแรงสูงอย่างน้อยเท่า **ความสูงเสา + ความยาวสาย** เสมอ และงดติดตั้งหรือส่งขณะฝนฟ้าคะนอง
> - ปลายสาย End-Fed / Long Wire / Random Wire และ **ตัวเก็บประจุของ Magnetic Loop** มี **แรงดัน RF สูงมาก (หลายพันโวลต์)** ห้ามสัมผัสหรือเข้าใกล้ขณะส่ง
> - ต่อระบบกราวด์และสายล่อฟ้าที่จุดเข้าอาคาร และปฏิบัติตามกฎหมาย/ใบอนุญาตการใช้คลื่นความถี่ตามที่ **กสทช.** หรือระเบียบของหน่วยงานกำหนด

---

## License

[MIT](LICENSE) © 2026 kaijiewpoo
`three.js` (MIT), `IBM Plex Sans Thai` และ `Noto Serif Thai` (SIL Open Font License) เก็บไว้ในโฟลเดอร์ `vendor/` และ `fonts/` พร้อมไฟล์ลิขสิทธิ์ครบถ้วน

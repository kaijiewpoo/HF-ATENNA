(function(){
const $=id=>document.getElementById(id);
const TYPES={dipole:"Dipole",invv:"Inverted-V",efhw:"End-Fed ½λ",vert:"Vertical ¼λ",loop:"Full-wave Loop",moxon:"Moxon 2-El",whip:"เสาแส้ (Whip)",nvis:"NVIS Dipole",sloper:"Sloper ¼λ",longwire:"Long Wire",doublet:"Doublet + ATU",randomwire:"Random Wire 9:1",invertedl:"Inverted-L",spidernvis:"Spider NVIS (2 ย่าน)",ocfdipole:"OCF Dipole 4:1",magloop:"Magnetic Loop"};
const GROUPS=[["พื้นฐาน",["dipole","invv","efhw","vert","loop","moxon"]],["สายอากาศสนาม",["whip","nvis","sloper","longwire","doublet","randomwire","invertedl","spidernvis","ocfdipole","magloop"]]];
const BANDS=[["80 ม.",3.6],["40 ม.",7.1],["30 ม.",10.12],["20 ม.",14.2],["17 ม.",18.1],["15 ม.",21.2],["12 ม.",24.94],["10 ม.",28.5]];
/* one-line "what is it for" shown under the type buttons (step 1) */
const TYPE_INFO={
  dipole:["สายอากาศพื้นฐานที่สุด ลวดสองข้างยาวรวม ½λ ป้อนตรงกลาง","ใช้สอนหลักการและใช้ประจำสถานี"],
  invv:["Dipole ที่ใช้เสาเดียวตรงกลาง ปลายสองข้างลาดลงหาพื้น","พื้นที่จำกัด มีเสาต้นเดียว"],
  efhw:["ลวด ½λ ป้อนที่ปลายผ่านหม้อแปลง UN-UN","พกพา ผูกกับต้นไม้หรือเสาต้นเดียว"],
  vert:["แท่งตั้ง ¼λ กับเรเดียลบนพื้น แผ่คลื่นรอบตัว มุมยกต่ำ","ติดต่อระยะไกล (DX) ทุกทิศ"],
  loop:["ลวดวงรอบยาว 1λ รับเสียงรบกวนน้อย","สถานีประจำที่ต้องการสัญญาณสะอาด"],
  moxon:["สายอากาศทิศทาง 2 อิลิเมนต์พับปลายเป็นสี่เหลี่ยม เกนสูงและ F/B > 20 dB","ติดต่อ DX ทิศทางเฉพาะ ตัดสัญญาณรบกวนด้านหลังได้ดีเยี่ยม"],
  whip:["เสาแส้บนยานพาหนะ สั้นกว่าความยาวคลื่นมาก ต้องมีขดโหลด/ATU","สื่อสารขณะเคลื่อนที่"],
  nvis:["Dipole ติดต่ำ ยิงคลื่นขึ้นฟ้าแล้วสะท้อนลงรอบตัว","ติดต่อระยะใกล้ 0–500 กม. ในภูเขาและหุบเขา"],
  sloper:["ลวด ¼λ ลาดลงจากยอดเสาต้นเดียว แผ่แรงไปทางที่ลวดชี้","ตั้งสถานีสนามอย่างรวดเร็ว"],
  longwire:["ลวดยาวหลายช่วงครึ่งคลื่น ลำคลื่นชี้ตามแนวลวด","ติดต่อไกลในทิศที่กำหนด ใช้ ATU + counterpoise"],
  doublet:["ลวดป้อนกลางด้วยสายคู่เปิด จูนด้วย ATU","ใช้หลายย่านความถี่ด้วยลวดเส้นเดียว"],
  randomwire:["ลวดเดี่ยวความยาวไม่ลงตัวกับ ½λ ป้อนผ่าน 9:1 UnUn + ATU","งานสนามพกพา ใช้หลายย่านด้วยลวดเส้นเดียว ต้องมี Counterpoise"],
  invertedl:["ลวด ¼λ หรือ ¾λ ขึ้นแนวดิ่งแล้วหักงอขนานพื้น ผสมคลื่นตั้ง+นอน","ย่านต่ำที่เสาไม่สูงพอ ปรับสัดส่วน DX/NVIS ตามความสูงเสาได้"],
  spidernvis:["Inverted-V ไขว้ตั้งฉาก 2 ย่าน (กลางวัน/กลางคืน) บนเสาเตี้ยต้นเดียว","สื่อสารทางทหาร/กู้ภัย NVIS รอบทิศทาง สลับความถี่ได้ทันที"],
  ocfdipole:["Dipole ½λ ป้อนเยื้องศูนย์ 33%/67% ผ่าน 4:1 Current Balun","ใช้งานหลายย่านฮาร์มอนิกคู่ (เช่น 40/20/10 ม.) ด้วยสายโคแอกซ์ 50 Ω"],
  magloop:["ห่วงโลหะขนาดเล็กจูนด้วยตัวเก็บประจุ มี Null คมมากและไม่ต้องใช้กราวด์","พื้นที่จำกัดมาก/ระเบียงคอนโด หรือหมุนตัดสัญญาณรบกวน QRM"]
};
const S={type:"dipole",f:7.1,k:1,H:10,z0:50,cable:"rg213",len:10,whipL:3,whipRg:10,whipQc:200,n:4,fd:7.1,rwL:16.2,hVert:5,invLMode:"1/4",f2:7.5,spiderBand:"both",ground:"avg",nvisRef:false,efhwChoke:true,ionoH:280,loopD:1.0,loopTube:22,mufTime:"day",mufSolar:"med",rot:0,txPower:100,txMode:"ssb"};
let showLobe=true,sweepPct=0,A=null,MD=null,lobe=null,CMP=null;
const ft=m=>m*3.28084, n2=x=>x.toFixed(2);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* viewer preferences (font size, content level, theme) are per-browser conveniences */
const store={get(k,d){try{const v=localStorage.getItem("hfa."+k);return v===null?d:JSON.parse(v);}catch(_){return d;}},set(k,v){try{localStorage.setItem("hfa."+k,JSON.stringify(v));}catch(_){}}};
const PREF={scale:store.get("scale",1),level:store.get("level","basic"),theme:store.get("theme","light")};
let FS=PREF.scale;const fz=n=>(n*Math.min(FS,1.2)).toFixed(1);


/* ---------- three.js scene ---------- */
const stage=$("s4"),cv=$("gl"),labelsEl=$("labels");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(34,1,.1,1000);
camera.position.set(1,.55,1.35).multiplyScalar(30);
const controls=new THREE.OrbitControls(camera,cv);
controls.enableDamping=true;controls.dampingFactor=.07;controls.maxPolarAngle=Math.PI*.495;controls.autoRotate=!reduce;controls.autoRotateSpeed=.5;
scene.add(new THREE.HemisphereLight(0xffffff,0xcfdcea,.95));
const sun=new THREE.DirectionalLight(0xffffff,.85);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const world=new THREE.Group();scene.add(world);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const M={
  wire:new THREE.MeshStandardMaterial({color:0xC28A3E,metalness:.7,roughness:.28}),
  mast:new THREE.MeshStandardMaterial({color:0xE3EAF1,metalness:.2,roughness:.55}),
  alu:new THREE.MeshStandardMaterial({color:0xC9D3DD,metalness:.8,roughness:.25}),
  ink:new THREE.MeshStandardMaterial({color:0x2A3647,metalness:.3,roughness:.5}),
  acc:new THREE.MeshStandardMaterial({color:0x0F7B8A,metalness:.2,roughness:.4}),
  rope:new THREE.MeshStandardMaterial({color:0xA9B6C4,roughness:.8})
};
let pulses=[],labels=[],E=10,settle=0,antGroup=null;
const addObj=o=>(antGroup||world).add(o);

function cyl(a,b,r,mat,rb){
  const d=b.clone().sub(a),len=d.length();if(len<1e-4)return null;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,rb||r,len,18),mat);
  m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;addObj(m);return m;
}
function ball(p,r,mat){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat);m.position.copy(p);m.castShadow=true;addObj(m);return m}
function box(p,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.copy(p);m.castShadow=true;addObj(m);return m}
function label(text,p,acc,fixed){const el=document.createElement("div");el.className="lbl"+(acc?" a":"");el.textContent=text;labelsEl.appendChild(el);labels.push({el,p,fixed:!!fixed});}
function mast(x,z,top,r){cyl(V(x,0,z),V(x,top,z),r,M.mast,r*1.7);const b=new THREE.Mesh(new THREE.CylinderGeometry(r*3,r*3.6,r*.8,24),M.ink);b.position.set(x,r*.4,z);b.receiveShadow=true;addObj(b);}
function rope(a,b,r){cyl(a,b,r*.45,M.rope);}
function coax(feed,r){const g=V(feed.x,.06,feed.z);cyl(feed,g,r*1.4,M.ink);cyl(g,V(g.x,.06,g.z+E*.9),r*1.4,M.ink);}
const lerpV=(a,b,t)=>a.clone().lerp(b,t);
const mfmt=x=>n2(x)+" ม.";

function build(){
  while(world.children.length){const c=world.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose();});}
  labelsEl.innerHTML="";labels=[];pulses=[];
  const R=AntennaCalc.calc(S),{type,H}=S,L=R.L;
  A=AntennaRF.analyze(S,L);MD=AntennaRF.model(S,L);
  E=Math.max(type==="vert"?Math.max(L*1.7,L*.5+7):type==="loop"?L/4*2.4:type==="whip"?Math.max(L*2.4,8):type==="magloop"?Math.max(R.D*3.2,H*1.4,4.5):type==="moxon"?Math.max(R.A*1.3,H*1.2,7):type==="spidernvis"?Math.max(R.L1,R.L2,H*2):type==="invertedl"?Math.max(R.lh*1.5,R.hv*1.6,8):Math.max(L,H*1.3),6);
  const wr=Math.min(Math.max(E*.0038,.025),.2), mr=wr*1.9;

  /* ground, compass rings, pulses */
  const dark=PREF.theme==="dark";
  const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
  const gr=g.createRadialGradient(128,128,10,128,128,128);
  if(dark){gr.addColorStop(0,"rgba(30,45,66,1)");gr.addColorStop(.6,"rgba(20,32,49,.95)");gr.addColorStop(1,"rgba(12,20,32,0)");}
  else{gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.6,"rgba(247,250,253,.95)");gr.addColorStop(1,"rgba(247,250,253,0)");}
  g.fillStyle=gr;g.fillRect(0,0,256,256);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(E*2.4,64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  disc.rotation.x=-Math.PI/2;disc.position.y=-.01;world.add(disc);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(E*5,E*5),new THREE.ShadowMaterial({opacity:.16}));sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;world.add(sh);
  [.5,1,1.5].forEach(k=>{const r=new THREE.Mesh(new THREE.RingGeometry(E*k-E*.004,E*k,128),new THREE.MeshBasicMaterial({color:0x0F7B8A,transparent:true,opacity:.14,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.01;world.add(r);});
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.975,1,128),new THREE.MeshBasicMaterial({color:0x0F7B8A,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.02;world.add(m);pulses.push(m);}
  antGroup=new THREE.Group();antGroup.rotation.y=-(S.rot||0)*Math.PI/180;world.add(antGroup);
  label("N (เหนือ)",V(0,.2,-E*1.45),false,true);

  sun.position.set(E*.8,E*1.6,E*.7);sun.target.position.set(0,0,0);
  const sc=sun.shadow.camera;sc.left=sc.bottom=-E*1.6;sc.right=sc.top=E*1.6;sc.near=.1;sc.far=E*6;sc.updateProjectionMatrix();

  let focusY=H*.5;
  if(type==="dipole"){
    const a=V(-L/2,H,0),b=V(L/2,H,0),f=V(0,H,0);
    cyl(a,f,wr,M.wire);cyl(f,b,wr,M.wire);
    [a,b].forEach(p=>{ball(p,wr*2.6,M.acc);mast(p.x,0,H+.3,mr);});
    box(f,wr*7,wr*7,wr*7,M.ink);coax(f,wr);
    label("ข้างละ "+mfmt(L/2),lerpV(a,f,.5).setY(H+.2));label("ข้างละ "+mfmt(L/2),lerpV(f,b,.5).setY(H+.2));label("จุดป้อน",f,true);
  }
  if(type==="invv"){
    const leg=R.leg,dx=leg*.866,ey=Math.max(H-leg*.5,.6),a=V(-dx,ey,0),b=V(dx,ey,0),f=V(0,H,0);
    cyl(a,f,wr,M.wire);cyl(f,b,wr,M.wire);mast(0,0,H-.15,mr);
    [a,b].forEach(p=>{ball(p,wr*2.6,M.acc);rope(p,V(p.x*1.06,0,0),wr);});
    box(f,wr*7,wr*7,wr*7,M.ink);coax(f,wr);
    label("ข้างละ "+mfmt(leg),lerpV(a,f,.5));label("ข้างละ "+mfmt(leg),lerpV(f,b,.5));label("จุดป้อน",f.clone().setY(H+.5),true);
  }
  if(type==="efhw"){
    const hf=2.2,dh=H-hf;let hr,yb;
    if(L>dh){hr=Math.sqrt(L*L-dh*dh);yb=H;}else{hr=0;yb=hf+L;}
    const a=V(-hr/2,hf,0),b=V(hr/2,yb,0);
    cyl(a,b,wr,M.wire);ball(b,wr*2.6,M.acc);mast(b.x,0,yb+.3,mr);
    box(a,wr*10,wr*14,wr*8,M.acc);
    rope(a,V(a.x,0,0),wr);coax(a,wr);
    if(S.efhwChoke){
      const cp=Math.min(R.rows[2][1],E);cyl(a,V(a.x-cp*.95,.35,.5),wr*.7,M.wire);
      cyl(V(a.x,hf*.45,0),V(a.x,hf*.6,0),wr*3.4,M.acc);
      label("Counterpoise "+mfmt(R.rows[2][1]),V(a.x-cp*.5,.7,.5));
      label("RF Choke",V(a.x,hf*.52,.35));
    }
    label("สายแผ่ "+mfmt(L),lerpV(a,b,.5).setY(lerpV(a,b,.5).y+.3));label("UN-UN 1:49",a.clone().setY(hf+.6),true);
  }
  if(type==="vert"){
    const fy=1.5,f=V(0,fy,0),top=V(0,fy+L,0),r=R.rows[1][1];
    cyl(V(0,0,0),f,mr,M.mast);cyl(f,top,mr*1.1,M.alu,mr*.55);ball(top,mr*1.0,M.acc);
    const dxr=Math.sqrt(Math.max(r*r-1.4*1.4,.01));
    for(let i=0;i<4;i++){const an=Math.PI/4+i*Math.PI/2,e=V(Math.cos(an)*dxr,.3,Math.sin(an)*dxr);cyl(f,e,wr*.8,M.wire);ball(e,wr*2.2,M.acc);}
    box(f,mr*3,mr*3,mr*3,M.ink);coax(f,wr);
    label("แท่งตั้ง "+mfmt(L),V(0,fy+L*.55,0));label("เรเดียล "+mfmt(r),V(dxr*.35,.9,dxr*.35));label("จุดป้อน",f,true);focusY=(fy+L)*.45;
  }
  if(type==="loop"){
    const s=L/4,y0=Math.max(2,H-s),h=s/2,P=[V(-h,y0,0),V(h,y0,0),V(h,y0+s,0),V(-h,y0+s,0)],f=V(0,y0,0);
    cyl(P[0],f,wr,M.wire);cyl(f,P[1],wr,M.wire);cyl(P[1],P[2],wr,M.wire);cyl(P[2],P[3],wr,M.wire);cyl(P[3],P[0],wr,M.wire);
    P.forEach(p=>ball(p,wr*1.15,M.wire));
    [P[2],P[3]].forEach(p=>{ball(p,wr*2.6,M.acc);mast(p.x,0,p.y+.3,mr);});
    box(f,wr*7,wr*7,wr*7,M.ink);coax(f,wr);
    label("ด้านละ "+mfmt(s),V(0,y0+s,0));label("เส้นรอบวง "+mfmt(L),V(0,y0+s*.5,0));label("จุดป้อน",f,true);focusY=y0+s*.5;
  }

  if(type==="nvis"){
    const a=V(-L/2,H,0),b=V(L/2,H,0),f=V(0,H,0),rl=L*1.05;
    cyl(a,f,wr,M.wire);cyl(f,b,wr,M.wire);
    [a,b].forEach(p=>{ball(p,wr*2.6,M.acc);mast(p.x,0,H+.3,mr);});
    box(f,wr*7,wr*7,wr*7,M.ink);coax(f,wr);
    if(S.nvisRef){cyl(V(-rl/2,.08,0),V(rl/2,.08,0),wr*1.0,M.acc);label("ลวดสะท้อนบนพื้น (+"+(A.ctx.refDb||1.8).toFixed(1)+" dB)",V(rl*.3,.55,0),true);}
    label("ข้างละ "+mfmt(L/2),lerpV(a,f,.5).setY(H+.2));label("ข้างละ "+mfmt(L/2),lerpV(f,b,.5).setY(H+.2));label("จุดป้อน",f,true);
  }
  if(type==="whip"){
    const body=new THREE.Mesh(new THREE.BoxGeometry(3.6,1.3,1.7),new THREE.MeshStandardMaterial({color:0xD3DCE6,roughness:.7}));body.position.set(0,1.3,0);body.castShadow=true;addObj(body);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(1.2,.7,1.6),new THREE.MeshStandardMaterial({color:0xC2CDD9,roughness:.7}));cab.position.set(1.0,2.0,0);cab.castShadow=true;addObj(cab);
    [[-1.2,.85],[-1.2,-.85],[1.2,.85],[1.2,-.85]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.3,24),M.ink);w.rotation.x=Math.PI/2;w.position.set(x,.45,z);w.castShadow=true;addObj(w);});
    const base=V(-1.2,1.95,0),cb=V(-1.2,2.3,0),top=V(-1.2,2.3+L,0);
    cyl(base,cb,.09,M.acc);cyl(cb,top,wr*.6,M.alu,wr*1.4);ball(top,wr*1.6,M.acc);
    label("เสาแส้ "+mfmt(L),V(-1.2,2.3+L*.6,0));label("ขดโหลด + ATU",cb,true);label("กราวด์ = ตัวรถ",V(0,.2,0));
    focusY=(2.3+L)/2;
  }
  if(type==="sloper"){
    const g=AntennaRF.sloperGeom(H,L),top=V(0,H,0),end=V(g.dx,H-g.dv,0);
    mast(0,0,H+.2,mr);cyl(top,end,wr,M.wire);ball(end,wr*2.6,M.acc);rope(end,V(end.x*1.08,0,0),wr);
    box(top,wr*7,wr*7,wr*7,M.ink);coax(V(-.1,H-.05,0),wr);
    label("ลวดสลิง "+mfmt(L),lerpV(top,end,.5));label("จุดป้อน (ยอดเสา)",top.clone().setY(H+.5),true);label("มุม "+Math.round(g.ang)+"° จากแนวดิ่ง",V(g.dx*.35,H-g.dv*.2,0));
  }
  if(type==="longwire"){
    const hf=2.2,dh=H-hf;let hr,yb;
    if(L>dh){hr=Math.sqrt(L*L-dh*dh);yb=H;}else{hr=0;yb=hf+L;}
    const a=V(-hr/2,hf,0),b=V(hr/2,yb,0),cp=Math.min(15/S.f*S.k*1.1,E*.4),mid=lerpV(a,b,.5);
    cyl(a,b,wr,M.wire);ball(b,wr*2.6,M.acc);mast(b.x,0,yb+.3,mr);
    box(a,Math.max(wr*14,.35),Math.max(wr*10,.3),Math.max(wr*8,.25),M.acc);
    cyl(a,V(a.x-cp,.35,.5),wr*.7,M.wire);rope(a,V(a.x,0,0),wr);coax(a,wr);
    label("ลวด "+mfmt(L)+" ("+(S.n||4)+" ครึ่งคลื่น)",mid.clone().setY(mid.y+.4));label("ATU",a.clone().setY(hf+.8),true);label("counterpoise",V(a.x-cp*.5,.7,.5));
  }
  if(type==="doublet"){
    const a=V(-L/2,H,0),b=V(L/2,H,0),f=V(0,H,0),ay=Math.max(1.2,H*.15),gap=Math.max(wr*5,.12),bw=Math.max(E*.035,.3);
    cyl(a,f,wr,M.wire);cyl(f,b,wr,M.wire);
    [a,b].forEach(p=>{ball(p,wr*2.6,M.acc);mast(p.x,0,H+.3,mr);});
    box(f,wr*7,wr*7,wr*7,M.ink);
    cyl(V(0,H,-gap/2),V(0,ay+bw*.5,-gap/2),wr*.55,M.ink);cyl(V(0,H,gap/2),V(0,ay+bw*.5,gap/2),wr*.55,M.ink);
    for(let i=1;i<=7;i++){const y=H-(H-ay-bw*.5)*i/8;cyl(V(0,y,-gap/2),V(0,y,gap/2),wr*.35,M.rope);}
    box(V(0,ay,0),bw*1.6,bw,bw,M.acc);coax(V(0,ay-bw*.5,0),wr);
    label("ข้างละ "+mfmt(L/2),lerpV(a,f,.5).setY(H+.2));label("ข้างละ "+mfmt(L/2),lerpV(f,b,.5).setY(H+.2));
    label("สายคู่เปิด 450 Ω",V(0,(H+ay)/2,0));label("ATU",V(0,ay+bw*.7,0),true);
  }
  if(type==="randomwire"){
    const hf=2.2,dh=H-hf;let hr,yb;
    if(L>dh){hr=Math.sqrt(L*L-dh*dh);yb=H;}else{hr=0;yb=hf+L;}
    const a=V(-hr/2,hf,0),b=V(hr/2,yb,0),cp=Math.min(R.rows[2][1],E*.45),mid=lerpV(a,b,.5);
    cyl(a,b,wr,M.wire);ball(b,wr*2.6,M.acc);mast(b.x,0,yb+.3,mr);
    box(a,Math.max(wr*12,.32),Math.max(wr*12,.32),Math.max(wr*8,.24),M.acc);
    cyl(a,V(a.x-cp,.35,.5),wr*.7,M.wire);rope(a,V(a.x,0,0),wr);coax(a,wr);
    label("Random Wire "+mfmt(L),mid.clone().setY(mid.y+.4));label("UN-UN 9:1 + ATU",a.clone().setY(hf+.75),true);label("Counterpoise "+mfmt(R.rows[2][1]),V(a.x-cp*.5,.7,.5));
  }
  if(type==="invertedl"){
    const fy=0.35,hv=R.hv,lh=R.lh,r=R.rows[5][1];
    const base=V(0,fy,0),bend=V(0,hv,0),tip=V(lh,hv,0);
    mast(0,0,hv+.3,mr);
    if(lh>0.4){mast(lh,0,hv+.3,mr*.85);}
    cyl(base,bend,wr*1.1,M.wire);cyl(bend,tip,wr*1.1,M.wire);ball(tip,wr*2.6,M.acc);
    box(base,wr*8,wr*8,wr*8,M.ink);coax(base,wr);
    const rVis=Math.min(r,E*.75);
    for(let i=0;i<4;i++){const an=Math.PI/4+i*Math.PI/2,e=V(Math.cos(an)*rVis,.08,Math.sin(an)*rVis);cyl(V(0,.08,0),e,wr*.65,M.rope);}
    label("แนวดิ่ง "+mfmt(hv),V(0,(fy+hv)/2,0));
    if(lh>0.2)label("แนวนอน "+mfmt(lh),V(lh/2,hv+.35,0));
    label("จุดป้อน + เรเดียล",base.clone().setY(fy+.5),true);
    focusY=hv*.55;
  }
  if(type==="spidernvis"){
    const f=V(0,H,0),ey1=Math.max(H-R.leg1*.28,.6),ey2=Math.max(H-R.leg2*.28,.6);
    const dx1=Math.sqrt(Math.max(R.leg1*R.leg1-(H-ey1)**2,.1)),dz2=Math.sqrt(Math.max(R.leg2*R.leg2-(H-ey2)**2,.1));
    const a1=V(-dx1,ey1,0),b1=V(dx1,ey1,0),a2=V(0,ey2,-dz2),b2=V(0,ey2,dz2);
    mast(0,0,H-.1,mr);box(f,wr*8,wr*8,wr*8,M.ink);coax(f,wr);
    cyl(a1,f,wr,M.wire);cyl(f,b1,wr,M.wire);
    cyl(a2,f,wr,M.alu);cyl(f,b2,wr,M.alu);
    [a1,b1].forEach(p=>{ball(p,wr*2.4,M.acc);rope(p,V(p.x*1.08,0,0),wr);});
    [a2,b2].forEach(p=>{ball(p,wr*2.4,M.wire);rope(p,V(0,0,p.z*1.08),wr);});
    label(`ชุด 1 (${R.f1} MHz) ข้างละ `+mfmt(R.leg1),lerpV(f,b1,.55));
    label(`ชุด 2 (${R.f2} MHz) ข้างละ `+mfmt(R.leg2),lerpV(f,b2,.55));
    label("จุดป้อนร่วม 2 ย่าน",f.clone().setY(H+.55),true);
    focusY=H*.6;
  }
  if(type==="ocfdipole"){
    const a=V(-L/2,H,0),b=V(L/2,H,0),f=V(-L/2+R.Ls,H,0);
    cyl(a,f,wr,M.wire);cyl(f,b,wr,M.wire);
    [a,b].forEach(p=>{ball(p,wr*2.6,M.acc);mast(p.x,0,H+.3,mr);});
    box(f,wr*9,wr*9,wr*7,M.acc);coax(f,wr);
    label("ด้านสั้น 33% ("+mfmt(R.Ls)+")",lerpV(a,f,.5).setY(H+.25));
    label("ด้านยาว 67% ("+mfmt(R.Ll)+")",lerpV(f,b,.5).setY(H+.25));
    label("4:1 Balun (เยื้องศูนย์)",f.clone().setY(H+.65),true);
  }
  if(type==="magloop"){
    const r=R.D/2,baseY=Math.max(H,1.5),cy=baseY+r,tr=Math.max((S.loopTube||22)/1000,wr*1.3);
    mast(0,0,baseY,mr*.9);
    const torus=new THREE.Mesh(new THREE.TorusGeometry(r,tr,20,64),M.wire);
    torus.position.set(0,cy,0);torus.castShadow=true;addObj(torus);
    const cr=r*.22,coup=new THREE.Mesh(new THREE.TorusGeometry(cr,tr*.45,14,36),M.alu);
    coup.position.set(0,baseY+cr+.05,0);coup.castShadow=true;addObj(coup);
    box(V(0,cy+r,0),tr*5,tr*4,tr*4,M.acc);
    coax(V(0,baseY+.05,0),wr);
    label("ห่วงหลัก Ø "+mfmt(R.D),V(r+.15,cy,0));
    label("C จูน ("+R.CpF.toFixed(0)+" pF · แรงดันสูง!)",V(0,cy+r+.25,0),true);
    label("Coupling Loop",V(0,baseY+cr*.5,.25));
    focusY=cy;
  }
  if(type==="moxon"){
    const ha=R.A/2,zd=R.E/2,zr=-R.E/2;
    const dL=V(-ha,H,zd),dR=V(ha,H,zd),dTL=V(-ha,H,zd-R.B),dTR=V(ha,H,zd-R.B);
    const rL=V(-ha,H,zr),rR=V(ha,H,zr),rTL=V(-ha,H,zr+R.D),rTR=V(ha,H,zr+R.D);
    mast(0,0,H,mr);cyl(V(0,H,zr),V(0,H,zd),mr*.75,M.mast);
    cyl(dL,dR,wr*1.15,M.wire);cyl(dL,dTL,wr*1.15,M.wire);cyl(dR,dTR,wr*1.15,M.wire);
    cyl(rL,rR,wr*1.15,M.alu);cyl(rL,rTL,wr*1.15,M.alu);cyl(rR,rTR,wr*1.15,M.alu);
    rope(dTL,rTL,wr);rope(dTR,rTR,wr);
    [dTL,dTR,rTL,rTR].forEach(p=>ball(p,wr*2,M.acc));
    const feed=V(0,H,zd);box(feed,wr*8,wr*8,wr*8,M.ink);coax(feed,wr);
    label("Driven (A="+mfmt(R.A)+")",V(0,H+.45,zd),true);
    label("Reflector",V(0,H+.35,zr));
    label("ช่องว่าง C="+mfmt(R.C),V(ha+.25,H,(zd-R.B+zr+R.D)/2));
    label("ทิศยิงหลัก →",V(0,H+.2,zd+R.E*.55),true);
  }
  addLobe();
  controls.target.set(0,focusY,0);controls.minDistance=E*.7;controls.maxDistance=E*5;
  const dir=camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).addScaledVector(dir,E*2.2);camera.near=E*.02;camera.far=E*40;camera.updateProjectionMatrix();
  settle=0;
}

/* ---------- 3D radiation lobe ---------- */
function addLobe(){
  const NE=45,NA=96,pos=[],col=[],idx=[],sc=E*.52,c0=new THREE.Color(0xDDF0F2),c1=new THREE.Color(0x0F7B8A),c=new THREE.Color();
  for(let i=0;i<=NE;i++){const e=i/NE*Math.PI/2;
    for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2,r=A.fn(a,e)/A.best,d=[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];
      pos.push(d[0]*r*sc,d[1]*r*sc,d[2]*r*sc);c.copy(c0).lerp(c1,Math.min(1,r*r*1.1));col.push(c.r,c.g,c.b);}}
  for(let i=0;i<NE;i++)for(let j=0;j<NA;j++){const p=i*(NA+1)+j,q=p+NA+1;idx.push(p,q,p+1,p+1,q,q+1);}
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}));
  const wf=new THREE.LineSegments(new THREE.WireframeGeometry(g),new THREE.LineBasicMaterial({color:0x0F7B8A,transparent:true,opacity:.12,depthWrite:false}));
  lobe=new THREE.Group();lobe.add(mesh,wf);lobe.visible=showLobe;addObj(lobe);
  const tag=(t,p,acc)=>{label(t,p,acc);labels[labels.length-1].lobe=true;};
  const pk=A.az*Math.PI/180,te=A.takeoff*Math.PI/180;
  tag("แรงสุด "+A.takeoff+"°",V(Math.cos(te)*Math.cos(pk)*sc,Math.sin(te)*sc,Math.cos(te)*Math.sin(pk)*sc),true);
  if(!["vert","whip","sloper","spidernvis","invertedl","magloop","moxon"].includes(S.type)){tag("ไม่แผ่ (ตามแนวสาย)",V(sc*.7,.4,0));}
  if(S.type==="magloop"){tag("Null ตัด QRM (ตั้งฉากห่วง)",V(0,.5,sc*.7));}
  if(S.type==="moxon"){tag("ด้านหลัง (F/B > 20 dB)",V(0,.5,-sc*.65));}
  pulses.forEach(p=>p.visible=!showLobe);
}

/* ---------- help popups ---------- */
function ib(k){return `<button type="button" class="ib" data-help="${k}" aria-label="อธิบายเพิ่มเติม">?</button>`;}
const dlg=$("help");
function openHelp(k){
  const e=HELP[k];if(!e)return;
  const fs=S.f*(1+sweepPct/100),o=inOf(fs),R=AntennaCalc.calc(S);
  const ctx={S,A,R,lam:300/S.f,fs,swrA:AntennaRF.swrOf(o.gL),swrT:AntennaRF.swrOf(o.g)};
  $("helpTitle").textContent=e.t;$("helpBody").innerHTML=typeof e.h==="function"?e.h(ctx):e.h;
  const rel=(e.rel||[]).filter(r=>HELP[r]);$("helpRel").innerHTML=rel.map(r=>`<button type="button" class="chip" data-help="${r}">${HELP[r].t}</button>`).join("");$("helpRel").hidden=!rel.length;
  if(!dlg.open)dlg.showModal();$("helpBody").scrollTop=0;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-help]");if(!b)return;e.preventDefault();e.stopPropagation();openHelp(b.dataset.help);});
$("helpClose").addEventListener("click",()=>dlg.close());
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close();});

/* ---------- UI ---------- */
function render(){
  const R=AntennaCalc.calc(S),{H,f}=S;
  $("mainName").textContent=TYPES[S.type]+" · "+R.name;$("typeHelp").dataset.help="type_"+S.type;
  $("main").innerHTML=n2(R.L)+"<small>เมตร</small>";
  $("mainFt").textContent="≈ "+n2(ft(R.L))+" ฟุต · λ = "+n2(R.lam)+" ม.";
  const rowHelp=n=>(/\+5%/.test(n)?ib("cut"):"")+(/Counterpoise/.test(n)?ib("counterpoise"):"")+(/เรเดียล/.test(n)?ib("radials"):"")+(/ขดลวดโหลด/.test(n)?ib("loading"):"")+(/ประสิทธิภาพ|สูญเสียเทียบ/.test(n)?ib("whipeff"):"")+(/Rr/.test(n)?ib("rr"):"")+(/มุมลำหลัก/.test(n)?ib("psi"):"")+(/ความสูงที่แนะนำ/.test(n)?ib("nvis"):"")+(/ลวดสะท้อน/.test(n)?ib("reflector"):"")+(/แลมบ์ดา|ความยาวไฟฟ้า/.test(n)?ib("elec"):"");
  $("rows").innerHTML=R.rows.map(r=>r[2]?`<tr><td>${r[0]}${rowHelp(r[0])}</td><td class="v" colspan="2">${r[1].toFixed(r[2]==="%"||r[2]==="°"||r[2]==="V"?0:r[2]==="pF"||r[2]==="kHz"?1:2)} ${r[2]}</td></tr>`:`<tr${/\+5%/.test(r[0])?' class="key"':""}><td>${r[0]}${rowHelp(r[0])}</td><td class="v">${n2(r[1])}</td><td>${n2(ft(r[1]))}</td></tr>`).join("");
  const ti=TYPE_INFO[S.type];$("typeDesc").innerHTML=`<b>${TYPES[S.type]}</b> — ${ti[0]}<br><b>เหมาะกับ</b> ${ti[1]}${ib("type_"+S.type)}`;
  $("meta").innerHTML=`<dt>อิมพีแดนซ์ที่จุดป้อน${ib("impedance")}</dt><dd>${R.z}</dd><dt>อุปกรณ์แมตช์${ib(S.type==="efhw"?"unun":S.type==="randomwire"?"unun9":/ATU|เครื่องจูน/.test(R.bal)?"atu":"balun")}</dt><dd>${R.bal}</dd><dt>แกนเฟอร์ไรต์ / กำลังส่ง${ib("balunpower")}</dt><dd>${R.power.summary}</dd><dt>สายนำสัญญาณ</dt><dd>${R.feed}</dd>`;
  const w=$("warn");
  const ok=(t)=>{w.className="warn ok";w.textContent=t;},bad=(t)=>{w.className="warn";w.textContent=t;};
  if(S.type==="whip"){R.effDb<-6?bad(`ประสิทธิภาพต่ำ ≈ ${(R.eta*100).toFixed(0)}% (−${(-R.effDb).toFixed(1)} dB) เสาสั้นเมื่อเทียบกับความยาวคลื่น เพิ่มความยาวเสา ปรับปรุงกราวด์ หรือใช้ความถี่ที่สูงขึ้น`):ok(`ประสิทธิภาพพอใช้ ≈ ${(R.eta*100).toFixed(0)}% (−${(-R.effDb).toFixed(1)} dB) ต้องใช้ ATU จูนเสาทุกครั้งที่เปลี่ยนความถี่`);}
  else if(S.type==="randomwire"){R.nearHalfWave?bad(`ความยาว ${n2(R.L)} ม. ใกล้เคียง ${R.nNear}×(150/f) = ${n2(R.nNear*R.halfLam)} ม. อิมพีแดนซ์จะสูงมากจน ATU จูนยาก ควรเปลี่ยนความยาวลวดอื่น`):ok(`ความยาว ${n2(R.L)} ม. หลีกเลี่ยงทวีคูณของ ½λ ได้ดี ใช้กับ UnUn 9:1 + ATU และต่อ Counterpoise (≈ ${n2(R.rows[2][1])} ม.) เสมอ`);}
  else if(S.type==="invertedl"){ok(`สัดส่วนแนวดิ่ง ${(R.fracV*100).toFixed(0)}% (h_vert = ${n2(R.hv)} ม.) แนวนอน ${n2(R.lh)} ม. — เพิ่ม h_vert เพื่อให้มุมยิงต่ำลง (DX) หรือลดลงเพื่อเน้น NVIS`);}
  else if(S.type==="spidernvis"){S.H>0.25*Math.min(300/R.f1,300/R.f2)?bad(`เสาสูง ${S.H} ม. ค่อนข้างสูงสำหรับ NVIS ที่ย่านบน แนะนำเสาเตี้ย 2–4 ม.`):ok(`Spider NVIS 2 ย่าน (${R.f1} และ ${R.f2} MHz) เสาสูง ${S.H} ม. แผ่ขึ้นฟ้ามุมสูงรอบทิศทาง ไม่มีจุดบอดปลายสาย`);}
  else if(S.type==="ocfdipole"){ok(`OCF Dipole จุดป้อนเยื้องศูนย์ 33% (${n2(R.Ls)} ม.) / 67% (${n2(R.Ll)} ม.) ใช้ได้หลายย่านฮาร์มอนิกคู่ผ่าน Current Balun 4:1 + Choke 1:1`);}
  else if(S.type==="magloop"){R.tooLarge?bad(`เส้นรอบวง ${n2(R.L)} ม. ยาวเกิน 0.25λ ที่ความถี่นี้ ห่วงใหญ่เกินสมมติฐาน Small Loop แนะนำลดเส้นผ่านศูนย์กลาง D`):R.eta<0.3?bad(`ประสิทธิภาพต่ำ ≈ ${(R.eta*100).toFixed(0)}% (−${(-R.effDb).toFixed(1)} dB) แบนด์วิดท์ ≈ ${R.bwKHz.toFixed(1)} kHz · ระวังแรงดันที่ C จูน ≈ ${Math.round(R.Vcap100).toLocaleString("en-US")} V ที่ 100W!`):ok(`ประสิทธิภาพ ≈ ${(R.eta*100).toFixed(0)}% (−${(-R.effDb).toFixed(1)} dB) · C จูน ≈ ${R.CpF.toFixed(1)} pF · แบนด์วิดท์แคบ ≈ ${R.bwKHz.toFixed(1)} kHz · ระวังแรงดัน ≈ ${Math.round(R.Vcap100).toLocaleString("en-US")} V ที่ 100W`);}
  else if(S.type==="moxon"){ok(`Moxon 2-Element ให้ F/B > 20 dB พุ่งไปด้านหน้า (Driven) และต่อสาย 50 Ω ตรงผ่าน Choke 1:1 ได้เลย`);}
  else if(S.type==="sloper"){R.end<2.5?bad(`ปลายล่างสูงจากพื้นเพียง ${n2(R.end)} ม. ควรสูงพ้นศีรษะ (≥ 2.5 ม.) เพิ่มความสูงเสาหรือทำเครื่องหมายให้เห็นชัด`):ok("ใช้เสาเดียว ติดตั้งเร็ว ผูกปลายล่างด้วยเชือกฉนวน ระวังให้ห่างคนและสายไฟ");}
  else if(S.type==="nvis"){S.H>0.3*R.lam?bad(`สูง ${S.H} ม. มากกว่า 0.3λ (${n2(0.3*R.lam)} ม.) มุมยกจะต่ำลง ไม่ใช่ NVIS เหมาะ ≈ ${n2(0.15*R.lam)} ม.`):ok(`ความสูงเหมาะกับ NVIS (≈ 0.1–0.25λ = ${n2(0.1*R.lam)}–${n2(0.25*R.lam)} ม.) ลำคลื่นชี้ขึ้นเกือบตั้งฉาก`+(S.nvisRef?` · เปิดลวดสะท้อนบนพื้นช่วยเพิ่มเกน +${(A.ctx.refDb||1.8).toFixed(1)} dB`:" · ลองเปิดลวดสะท้อนบนพื้นเพื่อเพิ่มเกน +1.5–2 dB"));}
  else if(S.type==="efhw"){const cp=15/f*S.k;!S.efhwChoke?bad(`ยังไม่ได้เปิด Counterpoise / RF Choke! ปลายสาย EFHW มีแรงดันไฟฟ้า RF สูงมาก และหากไม่มี Choke จะเกิดกระแส Common-mode ไหลย้อนบนสายโคแอกซ์เข้าเครื่องส่ง แนะนำต่อ Counterpoise ≈ ${n2(cp)} ม. (0.05λ) + RF Choke 1:1`):ok(`ต่อ Counterpoise แนะนำ ≈ ${n2(cp)} ม. (0.05λ) + RF Choke แล้ว ช่วยลด Common-mode current แต่ต้องระวังแรงดันไฟฟ้าสูงที่ปลายสายแผ่เสมอ`);}
  else if(S.type==="longwire"){ok(`ลำหลักเอียงเข้าหาแนวสาย ≈ ${R.psi.toFixed(0)}° ยิ่ง n มาก ยิ่งแคบและชี้ตามแนวลวด ต้องมี ATU และ counterpoise`);}
  else if(S.type==="doublet"){Math.abs(R.ratio-Math.round(R.ratio))<0.08&&Math.round(R.ratio)>=1?bad(`ที่ความถี่นี้ลวดยาว ≈ ${Math.round(R.ratio)}λ จุดป้อนเป็นจุดกระแสต่ำ อิมพีแดนซ์สูงมาก ATU อาจจูนไม่ได้ ลองเลื่อนความถี่หรือเปลี่ยนความยาวลวด`):ok(`ลวดยาว ${n2(R.ratio)}λ ที่ความถี่นี้ ใช้ได้หลายย่านด้วย ATU และสายคู่เปิด ลำคลื่นจะเปลี่ยนรูปตามความถี่`);}
  else if(S.type==="invv"&&R.end<1.5){w.className="warn";w.textContent="ปลายสายต่ำกว่า 1.5 ม. เสี่ยงต่อผู้ผ่านไปมา เพิ่มความสูงหรือใช้ปลายพับขึ้น";}
  else if(S.type==="vert"){w.className="warn ok";w.textContent="แท่งตั้งมีมุมแผ่ต่ำ เหมาะ DX วางเรเดียลอย่างน้อย 4 เส้นให้แผ่ออกสมมาตร";}
  else if(S.type==="loop"&&S.H<R.L/4+2){w.className="warn";w.textContent="ความสูงน้อยกว่าด้านของลูป จึงตั้งขอบล่างไว้ที่ 2 ม.";}
  else if(H<R.lam/4){w.className="warn";w.textContent=`ความสูง ${H} ม. ต่ำกว่า ¼λ (${n2(R.lam/4)} ม.) ลำคลื่นจะชี้ขึ้นสูง เหมาะระยะใกล้ (NVIS)`;}
  else{w.className="warn ok";w.textContent=`ความสูงเพียงพอ (≥ ¼λ = ${n2(R.lam/4)} ม.) ได้มุมแผ่ต่ำสำหรับระยะไกล`;}
  w.insertAdjacentHTML("beforeend",ib("height"));
  $("hv").textContent=H.toFixed(1)+" ม.";
  $("hvv").textContent=(S.type==="invertedl"?R.hv:S.hVert).toFixed(1)+" ม.";
  document.querySelectorAll("#chips .chip").forEach(c=>c.setAttribute("aria-pressed",String(parseFloat(c.dataset.f)===f)));
  document.querySelectorAll("#rwChips .chip").forEach(c=>c.setAttribute("aria-pressed",String(Math.abs(parseFloat(c.dataset.l)-S.rwL)<0.05)));
  renderPattern();renderSmith();renderSwr();writeHash();
}
function update(){build();render();}
$("types").innerHTML=GROUPS.map(([g,ks])=>`<div class="tgrp" role="group" aria-label="${g}"><span class="tlab">${g}</span>${ks.map(k=>`<button type="button" class="tab" data-t="${k}" aria-pressed="${k===S.type}">${TYPES[k]}</button>`).join("")}</div>`).join("");
$("types").addEventListener("click",e=>{const b=e.target.closest(".tab[data-t]");if(!b)return;setType(b.dataset.t);});
function setType(t){
  if(!TYPES[t]||t===S.type)return;
  const prev=S.type;S.type=t;
  if(t==="nvis"||t==="spidernvis")S.H=3;else if(t==="magloop")S.H=2;else if((prev==="nvis"||prev==="spidernvis"||prev==="magloop")&&S.H<5)S.H=10;
  if(t==="moxon"&&S.f<14)S.f=14.2;
  if(t==="spidernvis"){S.f=5.4;S.f2=7.5;S.spiderBand="both";}
  if(t==="doublet"){S.z0=450;S.cable="ladder";}else if(prev==="doublet"){if(S.z0===450)S.z0=50;if(S.cable==="ladder")S.cable="rg213";}
  syncControls();update();
}
/* push the state S into every control (used after type changes, share links and exercises) */
function syncControls(){
  $("f").value=S.f;$("wire").value=String(S.k);$("ground").value=S.ground||"avg";$("ionoLayer").value=String(S.ionoH||280);$("h").value=S.H;$("wl").value=S.whipL;$("wrg").value=S.whipRg;$("wqc").value=S.whipQc;$("nn").value=S.n;$("fd").value=S.fd;
  $("nvisRef").checked=!!S.nvisRef;$("efhwChoke").checked=S.efhwChoke!==false;
  $("rwl").value=S.rwL;$("invlMode").value=S.invLMode;$("hvSl").value=S.hVert;$("f2").value=S.f2;$("spiderBand").value=S.spiderBand;
  $("loopD").value=S.loopD;$("loopTube").value=String(S.loopTube);$("mufTime").value=S.mufTime;$("mufSolar").value=S.mufSolar;
  $("rotSl").value=S.rot||0;$("txPower").value=String(S.txPower||100);$("txMode").value=S.txMode||"ssb";
  $("z0").value=String(S.z0);$("cable").value=S.cable;$("len").value=S.len;
  $("fldH").hidden=S.type==="whip"||S.type==="invertedl";$("fldW").hidden=S.type!=="whip";$("fldWRg").hidden=S.type!=="whip";$("fldWQc").hidden=S.type!=="whip";
  $("fldNvisRef").hidden=S.type!=="nvis";$("fldEfhw").hidden=S.type!=="efhw";
  $("fldN").hidden=S.type!=="longwire";$("fldD").hidden=S.type!=="doublet";
  $("fldRW").hidden=S.type!=="randomwire";$("fldInvLM").hidden=S.type!=="invertedl";$("fldHV").hidden=S.type!=="invertedl";$("fldF2").hidden=S.type!=="spidernvis";$("fldLoopD").hidden=S.type!=="magloop";
  if(S.type==="invertedl"){const maxHv=Math.max(2,Math.floor(((S.invLMode==="3/4"?3:1)*71.3/S.f*S.k*0.95)*2)/2);$("hvSl").max=String(Math.min(30,maxHv));if(S.hVert>maxHv)S.hVert=maxHv;$("hvSl").value=S.hVert;}
  $("wlv").textContent=S.whipL.toFixed(1)+" ม.";$("wrgv").textContent=S.whipRg+" Ω";$("wqcv").textContent="Q = "+S.whipQc;$("nnv").textContent=S.n+" ครึ่งคลื่น";$("hvv").textContent=S.hVert.toFixed(1)+" ม.";$("loopDv").textContent=S.loopD.toFixed(1)+" ม.";
  document.querySelectorAll(".tab[data-t]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.t===S.type)));
}
let pend=false;function updateSoon(){if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;update();});}
/* share link: state lives in the URL hash */
const HK={t:"type",f:"f",k:"k",h:"H",g:"ground",z:"z0",c:"cable",l:"len",w:"whipL",rg:"whipRg",qc:"whipQc",n:"n",d:"fd",rw:"rwL",hv:"hVert",im:"invLMode",f2:"f2",sb:"spiderBand",nr:"nvisRef",ec:"efhwChoke",ld:"loopD",lt:"loopTube",io:"ionoH",mt:"mufTime",ms:"mufSolar",r:"rot"};
function writeHash(){try{const p=new URLSearchParams();for(const [k,v] of Object.entries(HK))p.set(k,typeof S[v]==="boolean"?(S[v]?"1":"0"):S[v]);history.replaceState(null,"","#"+p.toString());}catch(_){}}
function readHash(){
  try{const p=new URLSearchParams(location.hash.slice(1));if(!p.has("t"))return;
    const num=(k,lo,hi)=>{const v=parseFloat(p.get(k));return v>=lo&&v<=hi?v:undefined;};
    if(TYPES[p.get("t")])S.type=p.get("t");
    const set=(key,v)=>{if(v!==undefined)S[key]=v;};
    set("f",num("f",1,60));set("k",[1,.97].includes(parseFloat(p.get("k")))?parseFloat(p.get("k")):undefined);set("H",num("h",1.5,30));set("z0",[50,75,450].includes(parseFloat(p.get("z")))?parseFloat(p.get("z")):undefined);
    if(AntennaRF.GROUNDS[p.get("g")])S.ground=p.get("g");
    if(["","rg58","rg8x","rg213","lmr400","ladder"].includes(p.get("c")))S.cable=p.get("c");
    set("len",num("l",0,60));set("whipL",num("w",1,6));set("whipRg",num("rg",2,30));set("whipQc",num("qc",50,400));set("n",num("n",2,10));set("fd",num("d",1,30));
    set("rwL",num("rw",2,100));set("hVert",num("hv",1,30));
    if(["1/4","3/4"].includes(p.get("im")))S.invLMode=p.get("im");
    set("f2",num("f2",1,30));
    if(["both","1","2"].includes(p.get("sb")))S.spiderBand=p.get("sb");
    if(p.has("nr"))S.nvisRef=p.get("nr")==="1";
    if(p.has("ec"))S.efhwChoke=p.get("ec")!=="0";
    set("loopD",num("ld",0.6,3.0));
    if([12,22,28].includes(parseInt(p.get("lt"),10)))S.loopTube=parseInt(p.get("lt"),10);
    if([110,250,280].includes(parseInt(p.get("io"),10)))S.ionoH=parseInt(p.get("io"),10);
    if(["day","night"].includes(p.get("mt")))S.mufTime=p.get("mt");
    if(["low","med","high"].includes(p.get("ms")))S.mufSolar=p.get("ms");
    set("rot",num("r",0,355));
  }catch(_){}
}
$("chips").innerHTML=BANDS.map(b=>`<button class="chip" data-f="${b[1]}">${b[0]}</button>`).join("");
$("chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;S.f=parseFloat(b.dataset.f);$("f").value=S.f;syncControls();update();});
$("rwChips").innerHTML=AntennaCalc.RW_PRESETS.map(v=>`<button type="button" class="chip" data-l="${v}">${v} ม.</button>`).join("");
$("rwChips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;S.rwL=parseFloat(b.dataset.l);$("rwl").value=S.rwL;update();});
$("rwl").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=2&&v<=100){S.rwL=v;updateSoon();}});
$("invlMode").addEventListener("change",e=>{S.invLMode=e.target.value;syncControls();update();});
$("hvSl").addEventListener("input",e=>{S.hVert=parseFloat(e.target.value);$("hvv").textContent=S.hVert.toFixed(1)+" ม.";updateSoon();});
$("f2").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=30){S.f2=v;updateSoon();}});
$("spiderBand").addEventListener("change",e=>{S.spiderBand=e.target.value;update();});
$("ground").addEventListener("change",e=>{S.ground=e.target.value;update();});
$("ionoLayer").addEventListener("change",e=>{S.ionoH=parseInt(e.target.value,10)||280;renderSkywave();writeHash();});
$("wrg").addEventListener("input",e=>{S.whipRg=parseFloat(e.target.value);$("wrgv").textContent=S.whipRg+" Ω";updateSoon();});
$("wqc").addEventListener("input",e=>{S.whipQc=parseFloat(e.target.value);$("wqcv").textContent="Q = "+S.whipQc;updateSoon();});
$("nvisRef").addEventListener("change",e=>{S.nvisRef=e.target.checked;update();});
$("efhwChoke").addEventListener("change",e=>{S.efhwChoke=e.target.checked;update();});
$("loopD").addEventListener("input",e=>{S.loopD=parseFloat(e.target.value);$("loopDv").textContent=S.loopD.toFixed(1)+" ม.";updateSoon();});
$("loopTube").addEventListener("change",e=>{S.loopTube=parseInt(e.target.value,10)||22;update();});
$("mufTime").addEventListener("change",e=>{S.mufTime=e.target.value;renderSkywave();writeHash();});
$("mufSolar").addEventListener("change",e=>{S.mufSolar=e.target.value;renderSkywave();writeHash();});
$("rotSl").addEventListener("input",e=>{S.rot=parseInt(e.target.value,10)||0;if(antGroup)antGroup.rotation.y=-S.rot*Math.PI/180;renderPattern();writeHash();});
$("txPower").addEventListener("change",e=>{S.txPower=parseInt(e.target.value,10)||100;renderRfExp();});
$("txMode").addEventListener("change",e=>{S.txMode=e.target.value;renderRfExp();});
$("cmpSnap").addEventListener("click",()=>{
  const gInfo=AntennaRF.groundOf(S.ground);
  CMP={label:`${TYPES[S.type]} @ ${S.f} MHz (H=${S.type==="invertedl"?S.hVert:S.H}ม., ${gInfo.name.split(" ")[0]})`,elev:[...A.elev],azim:[...A.azim],takeoff:A.takeoff,gain:A.gain,bw:A.bw,rot:S.rot||0};
  $("cmpClear").hidden=false;renderPattern();
});
$("cmpClear").addEventListener("click",()=>{CMP=null;$("cmpClear").hidden=true;renderPattern();});
$("themeBtn").addEventListener("click",()=>{PREF.theme=PREF.theme==="dark"?"light":"dark";store.set("theme",PREF.theme);applyPrefs();build();renderPattern();renderSmith();renderSwr();});
$("f").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=60){S.f=v;if(S.type==="invertedl")syncControls();updateSoon();}});
$("wl").addEventListener("input",e=>{S.whipL=parseFloat(e.target.value);$("wlv").textContent=S.whipL.toFixed(1)+" ม.";updateSoon();});
$("nn").addEventListener("input",e=>{S.n=parseInt(e.target.value,10);$("nnv").textContent=S.n+" ครึ่งคลื่น";updateSoon();});
$("fd").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=30){S.fd=v;updateSoon();}});
$("wire").addEventListener("change",e=>{S.k=parseFloat(e.target.value);update();});
$("tabs").insertAdjacentHTML("beforeend",'<button type="button" class="tab" id="spinBtn" aria-pressed="false">⏸ หยุดหมุน</button><button type="button" class="tab" id="viewBtn">⟲ มุมมองเดิม</button><button type="button" class="tab" id="shotBtn">📷 บันทึกภาพ</button><button type="button" class="tab tog" id="lobeBtn" aria-pressed="true">ลำคลื่น 3D</button>');
$("tabs").insertAdjacentHTML("beforeend",ib("lobe3d"));
/* auto-rotation distracts while explaining: it stops when the user grabs the model, and the button toggles it */
function setSpin(on){controls.autoRotate=on;const b=$("spinBtn");b.textContent=on?"⏸ หยุดหมุน":"▶ หมุนอัตโนมัติ";b.setAttribute("aria-pressed",String(!on));}
setSpin(!reduce);
$("spinBtn").addEventListener("click",()=>setSpin(!controls.autoRotate));
controls.addEventListener("start",()=>{if(controls.autoRotate)setSpin(false);});
$("viewBtn").addEventListener("click",()=>{camera.position.copy(controls.target).addScaledVector(V(1,.55,1.35).normalize(),E*2.2);controls.update();});
const APP_URL="https://kaijiewpoo.github.io/HF-ATENNA/",APP_REPO="https://github.com/kaijiewpoo/HF-ATENNA",APP_VER="1.0.0";
const DEF_S={type:"dipole",f:7.1,k:1,H:10,z0:50,cable:"rg213",len:10,whipL:3,whipRg:10,whipQc:200,n:4,fd:7.1,rwL:16.2,hVert:5,invLMode:"1/4",f2:7.5,spiderBand:"both",ground:"avg",nvisRef:false,efhwChoke:true,ionoH:280,loopD:1.0,loopTube:22,mufTime:"day",mufSolar:"med",rot:0,txPower:100,txMode:"ssb"};
const shareUrl=()=>{writeHash();return location.protocol==="http:"||location.protocol==="https:"?(location.hostname==="localhost"||location.hostname==="127.0.0.1"?APP_URL+location.hash:location.href):APP_URL+location.hash;};
function compactShareUrl(){
  const p=new URLSearchParams();p.set("t",S.type);p.set("f",S.f);
  for(const [k,v] of Object.entries(HK)){
    if(k==="t"||k==="f")continue;
    if(S[v]!==DEF_S[v])p.set(k,typeof S[v]==="boolean"?(S[v]?"1":"0"):S[v]);
  }
  return APP_URL+"#"+p.toString();
}
const fmtNow=()=>new Date().toLocaleString("th-TH",{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
function svgToImg(svgEl,w,h){
  const cs=getComputedStyle(document.documentElement);
  const vars=["--accent","--accent-ink","--accent-soft","--ink","--muted","--line","--brass","--bg","--bg2","--soft"];
  let markup=svgEl.outerHTML;
  if(!/xmlns=/.test(markup))markup=markup.replace("<svg","<svg xmlns=\"http://www.w3.org/2000/svg\"");
  for(const v of vars){const val=cs.getPropertyValue(v).trim();if(val)markup=markup.split(`var(${v})`).join(val);}
  markup=markup.replace(/<svg\b([^>]*)>/,`<svg$1 width="${w}" height="${h}">`);
  const blob=new Blob([markup],{type:"image/svg+xml;charset=utf-8"}),url=URL.createObjectURL(blob);
  return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{URL.revokeObjectURL(url);res(im);};im.onerror=e=>{URL.revokeObjectURL(url);rej(e);};im.src=url;});
}
function applyImportedState(raw){
  const src=raw&&typeof raw==="object"?(raw.state&&typeof raw.state==="object"?raw.state:raw):null;
  if(!src||!TYPES[src.type])return false;
  const num=(v,lo,hi,def)=>{const n=Number(v);return Number.isFinite(n)&&n>=lo&&n<=hi?n:def;};
  const next={...DEF_S,type:src.type};
  next.f=num(src.f,1,60,DEF_S.f);
  next.k=[1,0.97].includes(Number(src.k))?Number(src.k):1;
  next.H=num(src.H,1.5,30,DEF_S.H);
  next.z0=[50,75,450].includes(Number(src.z0))?Number(src.z0):50;
  if(AntennaRF.GROUNDS[src.ground])next.ground=src.ground;
  if(["","rg58","rg8x","rg213","lmr400","ladder"].includes(src.cable))next.cable=src.cable;
  next.len=num(src.len,0,60,DEF_S.len);
  next.whipL=num(src.whipL,1,6,DEF_S.whipL);
  next.whipRg=num(src.whipRg,2,30,DEF_S.whipRg);
  next.whipQc=num(src.whipQc,50,400,DEF_S.whipQc);
  next.n=Math.round(num(src.n,2,10,DEF_S.n));
  next.fd=num(src.fd,1,30,DEF_S.fd);
  next.rwL=num(src.rwL,2,100,DEF_S.rwL);
  next.hVert=num(src.hVert,1,30,DEF_S.hVert);
  if(["1/4","3/4"].includes(src.invLMode))next.invLMode=src.invLMode;
  next.f2=num(src.f2,1,30,DEF_S.f2);
  if(["both","1","2"].includes(src.spiderBand))next.spiderBand=src.spiderBand;
  next.nvisRef=Boolean(src.nvisRef);
  next.efhwChoke=src.efhwChoke!==false;
  if([110,250,280].includes(Number(src.ionoH)))next.ionoH=Number(src.ionoH);
  next.loopD=num(src.loopD,0.6,3.0,DEF_S.loopD);
  if([12,22,28].includes(Number(src.loopTube)))next.loopTube=Number(src.loopTube);
  if(["day","night"].includes(src.mufTime))next.mufTime=src.mufTime;
  if(["low","med","high"].includes(src.mufSolar))next.mufSolar=src.mufSolar;
  next.rot=Math.round(num(src.rot,0,355,0)/5)*5;
  Object.assign(S,next);
  sweepPct=0;$("sw").value=0;syncControls();update();return true;
}
$("shotBtn").addEventListener("click",()=>{
  renderer.render(scene,camera);
  const R=AntennaCalc.calc(S),o0=inOf(MD.f0||S.f),gInfo=AntennaRF.groundOf(S.ground);
  const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,S.ionoH||280,(S.type==="vert"||S.type==="whip")?50:35);
  const out=document.createElement("canvas");out.width=Math.max(cv.width,1200);out.height=Math.max(cv.height,760);
  const ctx=out.getContext("2d"),dark=PREF.theme==="dark",W=out.width,Ht=out.height;
  const gr=ctx.createRadialGradient(W*.5,Ht*.25,10,W*.5,Ht*.5,W*.8);
  if(dark){gr.addColorStop(0,"#1E2D42");gr.addColorStop(.55,"#142031");gr.addColorStop(1,"#0C1420");}
  else{gr.addColorStop(0,"#FFFFFF");gr.addColorStop(.55,"#EAF1F8");gr.addColorStop(1,"#D9E5F0");}
  ctx.fillStyle=gr;ctx.fillRect(0,0,W,Ht);
  /* fit 3D render preserving aspect */
  const scale=Math.min(W/cv.width,Ht/cv.height),dw=cv.width*scale,dh=cv.height*scale;
  ctx.drawImage(cv,(W-dw)/2,(Ht-dh)/2,dw,dh);
  const pad=Math.round(W*0.022),ink=dark?"#E6EEF7":"#172230",muted=dark?"#95A6BA":"#4C5A6B",acc=dark?"#28B5C7":"#0F7B8A";
  const cardBg=dark?"rgba(15,24,38,0.84)":"rgba(255,255,255,0.88)",lineCol=dark?"rgba(149,166,186,0.28)":"rgba(23,34,48,0.14)";
  const rrect=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();};
  /* top-left branded badge */
  const bw=Math.round(W*0.44),bh=Math.round(Ht*0.135);
  ctx.fillStyle=cardBg;ctx.strokeStyle=lineCol;ctx.lineWidth=1.5;rrect(pad,pad,bw,bh,14);
  ctx.fillStyle=acc;ctx.fillRect(pad,pad+14,5,bh-28);
  ctx.fillStyle=acc;ctx.font=`700 ${Math.round(Ht*0.017)}px "IBM Plex Sans Thai",sans-serif`;
  ctx.fillText(`HF ANTENNA ATELIER · v${APP_VER}`,pad+18,pad+Math.round(bh*0.30));
  ctx.fillStyle=ink;ctx.font=`600 ${Math.round(Ht*0.030)}px "IBM Plex Sans Thai",sans-serif`;
  ctx.fillText(`${TYPES[S.type]} @ ${S.f} MHz`,pad+18,pad+Math.round(bh*0.64));
  ctx.fillStyle=muted;ctx.font=`400 ${Math.round(Ht*0.017)}px "IBM Plex Sans Thai",sans-serif`;
  ctx.fillText(`λ = ${n2(R.lam)} ม. · สูง ${S.type==="invertedl"?R.hv.toFixed(1):S.H} ม. · ${gInfo.name.split(" ")[0]} · ${fmtNow()}`,pad+18,pad+Math.round(bh*0.88));
  /* bottom engineering spec bar + web app attribution */
  const fh=Math.round(Ht*0.095),fy=Ht-fh-pad;
  ctx.fillStyle=cardBg;ctx.strokeStyle=lineCol;rrect(pad,fy,W-pad*2,fh,14);
  const swrVal=AntennaRF.swrOf(o0.gL);
  const specs=[
    [R.name,`${n2(R.L)} ม. (${n2(ft(R.L))} ฟุต)`],
    ["มุมยก / เกน",`${A.takeoff}° · ${A.gain.toFixed(1)} dBi`],
    ["SWR (สายอากาศ)",swrVal>20?">20":swrVal.toFixed(2)+":1"],
    ["Skywave 1-hop",sw.mainKm<15?"NVIS (0–300 กม.)":`${Math.round(sw.mainKm).toLocaleString("en-US")} กม.`]
  ];
  const colW=(W-pad*2)*0.68/specs.length;
  specs.forEach(([k,v],i)=>{
    const sx=pad+18+i*colW;
    ctx.fillStyle=muted;ctx.font=`500 ${Math.round(Ht*0.015)}px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(k,sx,fy+Math.round(fh*0.36));
    ctx.fillStyle=ink;ctx.font=`600 ${Math.round(Ht*0.021)}px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(v,sx,fy+Math.round(fh*0.74));
  });
  ctx.textAlign="right";
  ctx.fillStyle=acc;ctx.font=`600 ${Math.round(Ht*0.017)}px "IBM Plex Sans Thai",sans-serif`;
  ctx.fillText("kaijiewpoo.github.io/HF-ATENNA",W-pad-18,fy+Math.round(fh*0.44));
  ctx.fillStyle=muted;ctx.font=`400 ${Math.round(Ht*0.014)}px "IBM Plex Sans Thai",sans-serif`;
  ctx.fillText("Free Offline 3D HF Antenna Designer (MIT)",W-pad-18,fy+Math.round(fh*0.76));
  ctx.textAlign="left";
  /* outer frame */
  ctx.strokeStyle=lineCol;ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,Ht-2);
  const a=document.createElement("a");a.download=`hf-antenna-3d-${S.type}-${S.f}MHz.png`;a.href=out.toDataURL("image/png");
  document.body.appendChild(a);a.click();a.remove();
});
$("lobeBtn").addEventListener("click",e=>{showLobe=!showLobe;e.currentTarget.setAttribute("aria-pressed",String(showLobe));if(lobe)lobe.visible=showLobe;pulses.forEach(p=>p.visible=!showLobe);});
$("sw").addEventListener("input",e=>{sweepPct=parseFloat(e.target.value);renderSmith();renderSwr();});
$("cable").addEventListener("change",e=>{S.cable=e.target.value;renderSmith();renderSwr();});
$("len").addEventListener("input",e=>{S.len=parseFloat(e.target.value);renderSmith();renderSwr();});
$("z0").addEventListener("change",e=>{S.z0=parseFloat(e.target.value);renderSmith();renderSwr();});
$("h").addEventListener("input",e=>{S.H=parseFloat(e.target.value);updateSoon();});
$("copy").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),o0=inOf(MD.f0||S.f),gInfo=AntennaRF.groundOf(S.ground);
  const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,S.ionoH||280,(S.type==="vert"||S.type==="whip")?50:35);
  const swrA=AntennaRF.swrOf(o0.gL);
  const lines=[
    `━━━ HF Antenna Atelier v${APP_VER} ━━━`,
    `สายอากาศ : ${TYPES[S.type]} @ ${S.f} MHz (λ = ${n2(R.lam)} ม.)`,
    `การติดตั้ง : สูง ${S.type==="invertedl"?R.hv.toFixed(1):S.H} ม. · ${S.k===1?"ลวดเปลือย":"ลวดหุ้มฉนวน"} · พื้นดิน: ${gInfo.name}`,
    ``,
    `[ขนาดที่ต้องตัด]`,
    ...R.rows.map(r=>r[2]?`• ${r[0]}: ${r[1].toFixed(r[2]==="%"||r[2]==="°"||r[2]==="V"?0:1)} ${r[2]}`:`• ${r[0]}: ${n2(r[1])} ม. (${n2(ft(r[1]))} ฟุต)`),
    ``,
    `[สรุปค่า RF และการต่อใช้งาน]`,
    `• มุมยก: ${A.takeoff}° | เกนสูงสุด: ${A.gain.toFixed(1)} dBi | ความกว้างลำ: ≈ ${A.bw}°`,
    `• ระยะ Skywave (1-hop, ชั้น ${sw.hI>=200?"F":"E"}): ${sw.mainKm<15?"NVIS (0–300 กม.)":Math.round(sw.mainKm).toLocaleString("en-US")+" กม."} | Skip Zone: ${sw.skipKm<=20?"ไม่มี (NVIS)":Math.round(sw.skipKm).toLocaleString("en-US")+" กม."}`,
    `• อิมพีแดนซ์: ${R.z}`,
    `• อุปกรณ์แมตช์: ${R.bal}`,
    `• แกนเฟอร์ไรต์/กำลังส่ง: ${R.power.summary}`,
    `• SWR (สายอากาศ): ${swrA>20?">20":swrA.toFixed(2)}:1 | สายนำสัญญาณ: ${R.feed}`,
    ``,
    `เปิดดูแบบจำลอง 3 มิติและปรับค่าต่อได้ที่:`,
    shareUrl(),
    `สร้างโดย HF Antenna Atelier (${APP_URL})`
  ];
  const b=$("copy"),ok=()=>{b.textContent="คัดลอกแล้ว ✓";setTimeout(()=>b.textContent="คัดลอกผล",1800);};
  try{navigator.clipboard.writeText(lines.join("\n")).then(ok,()=>{});}catch(_){}
});

/* ---------- pattern + Smith charts ---------- */
/* stat tile: label, help key, value, caption, unit, state class */
function stat(k,h,v,cap,unit,cls){return `<div class="stat ${cls||""}"><div class="k">${k}${h?ib(h):""}</div><div class="v">${v}${unit?`<small>${unit}</small>`:""}</div>${cap?`<div class="k">${cap}</div>`:""}</div>`;}
const pr=v=>Math.max(0,(20*Math.log10(Math.max(v,1e-6))+30)/30);
function renderPattern(){
  const cx=150,Rr=130,ring=(k,i)=>`<path d="M${cx-Rr*k} 150A${Rr*k} ${Rr*k} 0 0 1 ${cx+Rr*k} 150" fill="none" stroke="var(--line)" ${i?'stroke-dasharray="3 3"':'stroke-width="1.4"'}/>`;
  let s=[1,2/3,1/3].map((k,i)=>ring(k,i)).join("");
  for(let d=0;d<=180;d+=30){const t=d*Math.PI/180;s+=`<line x1="150" y1="150" x2="${cx+Rr*Math.cos(t)}" y2="${150-Rr*Math.sin(t)}" stroke="var(--line)"/>`;}
  s+=`<line x1="8" y1="150" x2="292" y2="150" stroke="var(--ink)" stroke-width="1.4"/>`;
  let d="";A.elev.forEach((v,i)=>{const t=i*2*Math.PI/180,r=pr(v)*Rr;d+=(i?"L":"M")+(cx+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
  if(CMP){
    let dc="";CMP.elev.forEach((v,i)=>{const t=i*2*Math.PI/180,r=pr(v)*Rr;dc+=(i?"L":"M")+(cx+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
    s+=`<path d="${dc}L150 150Z" fill="var(--brass)" fill-opacity=".12" stroke="var(--brass)" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"/>`;
  }
  s+=`<path d="${d}L150 150Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
  const tk=A.takeoff*Math.PI/180,px=cx+Rr*Math.cos(tk),py=150-Rr*Math.sin(tk);
  s+=`<line x1="150" y1="150" x2="${px}" y2="${py}" stroke="var(--ink)" stroke-dasharray="2 3"/><circle cx="${px}" cy="${py}" r="4.5" fill="var(--ink)"/>`;
  s+=`<text x="${Math.min(Math.max(px+(Math.cos(tk)>=0?9:-9),30),270)}" y="${Math.max(py-6,12)}" font-size="${fz(14)}" font-weight="600" fill="var(--ink)" text-anchor="${Math.cos(tk)>=0?"start":"end"}">${A.takeoff}°</text>`;
  s+=`<text x="${cx+3}" y="${150-Rr*2/3+12}" font-size="${fz(10)}" fill="var(--muted)">−10 dB</text><text x="${cx+3}" y="${150-Rr/3+12}" font-size="${fz(10)}" fill="var(--muted)">−20 dB</text><text x="150" y="170" font-size="${fz(11)}" text-anchor="middle" fill="var(--muted)">พื้นดิน</text><text x="290" y="145" font-size="${fz(10)}" text-anchor="end" fill="var(--muted)">ขอบฟ้า 0°</text><text x="145" y="14" font-size="${fz(10)}" text-anchor="end" fill="var(--muted)">90° ตรงขึ้นฟ้า</text>`;
  $("polEl").innerHTML=s;
  const rot=S.rot||0,rotRad=rot*Math.PI/180;
  let z=[1,2/3,1/3].map((k,i)=>`<circle cx="150" cy="150" r="${Rr*k}" fill="none" stroke="var(--line)" ${i?'stroke-dasharray="3 3"':'stroke-width="1.4"'}/>`).join("");
  for(let a=0;a<180;a+=30){const t=a*Math.PI/180;z+=`<line x1="${150-Rr*Math.cos(t)}" y1="${150+Rr*Math.sin(t)}" x2="${150+Rr*Math.cos(t)}" y2="${150-Rr*Math.sin(t)}" stroke="var(--line)"/>`;}
  d="";A.azim.forEach((v,i)=>{const t=i*3*Math.PI/180-rotRad,r=pr(v)*Rr;d+=(i?"L":"M")+(150+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
  if(CMP){
    const cRad=(CMP.rot||0)*Math.PI/180;let dc="";
    CMP.azim.forEach((v,i)=>{const t=i*3*Math.PI/180-cRad,r=pr(v)*Rr;dc+=(i?"L":"M")+(150+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
    z+=`<path d="${dc}Z" fill="var(--brass)" fill-opacity=".12" stroke="var(--brass)" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"/>`;
  }
  z+=`<path d="${d}Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
  const wdx=Rr*.28*Math.cos(-rotRad),wdy=Rr*.28*Math.sin(-rotRad);
  z+=(S.type==="vert"||S.type==="whip")?`<circle cx="150" cy="150" r="4.5" fill="var(--ink)"/>`:S.type==="spidernvis"?`<line x1="${(150-wdx).toFixed(1)}" y1="${(150+wdy).toFixed(1)}" x2="${(150+wdx).toFixed(1)}" y2="${(150-wdy).toFixed(1)}" stroke="var(--brass)" stroke-width="3.5" stroke-linecap="round"/><line x1="${(150+wdy).toFixed(1)}" y1="${(150+wdx).toFixed(1)}" x2="${(150-wdy).toFixed(1)}" y2="${(150-wdx).toFixed(1)}" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/>`:`<line x1="${(150-wdx).toFixed(1)}" y1="${(150+wdy).toFixed(1)}" x2="${(150+wdx).toFixed(1)}" y2="${(150-wdy).toFixed(1)}" stroke="var(--brass)" stroke-width="4" stroke-linecap="round"/>`;
  /* N / E / S / W compass markers */
  z+=`<text x="150" y="13" font-size="${fz(12)}" font-weight="700" text-anchor="middle" fill="var(--accent-ink)">N 0°</text>`;
  z+=`<text x="291" y="154" font-size="${fz(11)}" font-weight="600" text-anchor="end" fill="var(--muted)">E</text>`;
  z+=`<text x="150" y="296" font-size="${fz(11)}" font-weight="600" text-anchor="middle" fill="var(--muted)">S</text>`;
  z+=`<text x="9" y="154" font-size="${fz(11)}" font-weight="600" text-anchor="start" fill="var(--muted)">W</text>`;
  z+=`<text x="${150+3}" y="${150-Rr*2/3+12}" font-size="${fz(10)}" fill="var(--muted)">−10 dB</text><text x="${150+3}" y="${150-Rr/3+12}" font-size="${fz(10)}" fill="var(--muted)">−20 dB</text>`;
  $("polAz").innerHTML=z;
  const dirs=["N (เหนือ)","NE (ตะวันออกเฉียงเหนือ)","E (ตะวันออก)","SE (ตะวันออกเฉียงใต้)","S (ใต้)","SW (ตะวันตกเฉียงใต้)","W (ตะวันตก)","NW (ตะวันตกเฉียงเหนือ)"];
  const dirName=deg=>dirs[Math.round(((deg%360)+360)%360/45)%8];
  const mainBear=((90-A.az+rot)%360+360)%360;
  const dxHint=b=>b>=25&&b<=65?" · ทิศญี่ปุ่น/เกาหลี":b>=295&&b<=340?" · ทิศยุโรป":b>=130&&b<=175?" · ทิศออสเตรเลีย":b>=245&&b<=290?" · ทิศตะวันออกกลาง/แอฟริกา":"";
  $("rotv").textContent=`${rot}° (${dirName(rot).split(" ")[0]})`;
  $("rotInfo").innerHTML=["vert","whip","spidernvis"].includes(S.type)?`สายอากาศแผ่รอบทิศทาง 360° (Omni)`:`ทิศลำหลักชี้ไปที่ <b>${Math.round(mainBear)}° ${dirName(mainBear)}</b>${dxHint(mainBear)}`;
  const use=A.takeoff>=60?"ระยะใกล้ (NVIS)":A.takeoff>=35?"ระยะกลาง":"ระยะไกล (DX)";
  $("patMeta").innerHTML=stat("มุมยกสูงสุด","takeoff",A.takeoff+"°",use)+stat("ความกว้างลำ (แนวตั้ง)","beamwidth","≈ "+A.bw+"°")+stat("เกนสูงสุด","gain",A.gain.toFixed(1),"","dBi");
  const cb=$("cmpBar");
  if(CMP){
    const dTk=A.takeoff-CMP.takeoff,dGn=A.gain-CMP.gain,sgn=v=>(v>0?"+":"")+v;
    cb.hidden=false;
    cb.innerHTML=`<b>เส้นประสีทอง (ล็อกไว้):</b> ${CMP.label} · มุมยก ${CMP.takeoff}° (${sgn(dTk)}°) · เกน ${CMP.gain.toFixed(1)} dBi (${sgn(dGn.toFixed(1))} dB)`;
  }else{cb.hidden=true;}
  const gInfo=AntennaRF.groundOf(S.ground);
  const pn=$("patNote");if(pn)pn.textContent=`ยิ่งเส้นห่างจากจุดศูนย์กลาง คลื่นยิ่งแรงในทิศนั้น วงแหวนคือ 0, −10, −20 dB · สภาพพื้นดิน: ${gInfo.name} (εr=${gInfo.er}, σ=${gInfo.sigma} S/m) เป็นค่าประมาณเพื่อการเรียนรู้`;
  renderSkywave();
}
function renderSkywave(){
  const svg=$("skyChart");if(!svg||!A)return;
  const hI=S.ionoH||280,gwKm=(S.type==="vert"||S.type==="whip")?50:35;
  const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,hI,gwKm);
  const W=640,Ht=230,cx=90,RE_PX=540,R_E=RE_PX,R_I=RE_PX+(hI>=200?112:66),cy=196+R_E;
  /* map ground distance d (km) along Earth arc: 0 km -> ang0, maxScale km -> angMax */
  const maxScale=Math.max(3800,sw.maxHopKm*1.04),spanRad=0.92,ang0=-Math.PI/2-0.06;
  const angOf=km=>ang0+Math.min(km,maxScale)/maxScale*spanRad;
  const pt=(R,a)=>[cx+R*Math.cos(a),cy+R*Math.sin(a)];
  const arc=(R,a1,a2)=>{const p1=pt(R,a1),p2=pt(R,a2);return `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;};
  const aStart=ang0-0.05,aEnd=ang0+spanRad+0.04;
  let s=`<defs><linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${PREF.theme==="dark"?"#162A3A":"#E7F3F7"}"/><stop offset="100%" stop-color="${PREF.theme==="dark"?"#101A28":"#F9FBFD"}"/></linearGradient></defs>`;
  s+=`<rect x="0" y="0" width="${W}" height="${Ht}" rx="12" fill="url(#skyBg)"/>`;
  /* ionosphere band */
  const iBand=arc(R_I,aStart,aEnd);
  s+=`<path d="${iBand}" fill="none" stroke="var(--accent)" stroke-width="14" stroke-opacity=".14"/>`;
  s+=`<path d="${iBand}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  const ilp=pt(R_I+12,ang0+spanRad*0.58);
  s+=`<text x="${ilp[0].toFixed(1)}" y="${Math.max(16,ilp[1]).toFixed(1)}" font-size="${fz(11)}" fill="var(--accent-ink)" font-weight="600" text-anchor="middle">ไอโอโนสเฟียร์ (${hI>=200?"F":"E"}-layer ≈ ${hI} กม.)</text>`;
  /* curved Earth */
  const eStart=pt(R_E,aStart),eEnd=pt(R_E,aEnd);
  s+=`<path d="M${eStart[0].toFixed(1)} ${eStart[1].toFixed(1)} A${R_E} ${R_E} 0 0 1 ${eEnd[0].toFixed(1)} ${eEnd[1].toFixed(1)} L${eEnd[0].toFixed(1)} ${Ht} L${eStart[0].toFixed(1)} ${Ht} Z" fill="${PREF.theme==="dark"?"#1E3148":"#DCE6F0"}" stroke="var(--ink)" stroke-width="1.5"/>`;
  /* distance ticks */
  [0,500,1000,2000,3000].forEach(km=>{
    if(km>maxScale)return;
    const a=angOf(km),p1=pt(R_E,a),p2=pt(R_E-7,a),p3=pt(R_E-18,a);
    s+=`<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="var(--ink)" stroke-width="1"/>`;
    s+=`<text x="${p3[0].toFixed(1)}" y="${p3[1].toFixed(1)}" font-size="${fz(10)}" fill="var(--muted)" text-anchor="middle">${km===0?"TX":km+" กม."}</text>`;
  });
  const tx=pt(R_E,ang0);
  /* ground wave arc */
  s+=`<path d="${arc(R_E-2,ang0,angOf(sw.gw))}" fill="none" stroke="#2D8A56" stroke-width="4" stroke-linecap="round"/>`;
  /* skip zone highlight */
  if(sw.skipKm>20){
    s+=`<path d="${arc(R_E-2,angOf(sw.gw),angOf(sw.innerKm))}" fill="none" stroke="#D97706" stroke-width="5" stroke-dasharray="4 3"/>`;
    const sm=pt(R_E+16,angOf((sw.gw+sw.innerKm)/2));
    s+=`<text x="${sm[0].toFixed(1)}" y="${sm[1].toFixed(1)}" font-size="${fz(10)}" fill="#9A5300" font-weight="600" text-anchor="middle">เขตอับ ${Math.round(sw.skipKm)} กม.</text>`;
  }
  /* coverage zone arc */
  const cov1=angOf(Math.min(sw.innerKm,maxScale)),cov2=angOf(Math.min(sw.outerKm,maxScale));
  if(cov2>cov1+0.002)s+=`<path d="${arc(R_E-2,cov1,cov2)}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-opacity=".75"/>`;
  /* beam cone rays (inner & outer -3 dB) */
  const rIn=pt(R_I,angOf(sw.innerKm/2)),lIn=pt(R_E,angOf(sw.innerKm));
  const rOut=pt(R_I,angOf(sw.outerKm/2)),lOut=pt(R_E,angOf(sw.outerKm));
  s+=`<polygon points="${tx[0].toFixed(1)},${tx[1].toFixed(1)} ${rIn[0].toFixed(1)},${rIn[1].toFixed(1)} ${rOut[0].toFixed(1)},${rOut[1].toFixed(1)}" fill="var(--accent)" fill-opacity=".12"/>`;
  s+=`<polygon points="${rIn[0].toFixed(1)},${rIn[1].toFixed(1)} ${rOut[0].toFixed(1)},${rOut[1].toFixed(1)} ${lOut[0].toFixed(1)},${lOut[1].toFixed(1)} ${lIn[0].toFixed(1)},${lIn[1].toFixed(1)}" fill="var(--accent)" fill-opacity=".10"/>`;
  /* main takeoff ray */
  const rMain=pt(R_I,angOf(sw.mainKm/2)),lMain=pt(R_E,angOf(sw.mainKm));
  s+=`<polyline points="${tx[0].toFixed(1)},${tx[1].toFixed(1)} ${rMain[0].toFixed(1)},${rMain[1].toFixed(1)} ${lMain[0].toFixed(1)},${lMain[1].toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+=`<circle cx="${tx[0].toFixed(1)}" cy="${tx[1].toFixed(1)}" r="4.5" fill="var(--ink)"/><circle cx="${rMain[0].toFixed(1)}" cy="${rMain[1].toFixed(1)}" r="3.5" fill="var(--accent)"/><circle cx="${lMain[0].toFixed(1)}" cy="${lMain[1].toFixed(1)}" r="4.5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>`;
  /* callout */
  const lx=Math.min(Math.max(lMain[0],110),W-75),ly=Math.max(lMain[1]-14,40);
  s+=`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="${fz(12)}" font-weight="600" fill="var(--ink)" text-anchor="middle">${sw.mainKm<15?"NVIS รอบตัว":Math.round(sw.mainKm).toLocaleString("en-US")+" กม."}</text>`;
  s+=`<text x="${(tx[0]+14).toFixed(1)}" y="${(tx[1]-18).toFixed(1)}" font-size="${fz(11)}" fill="var(--accent-ink)" font-weight="600">${A.takeoff}°</text>`;
  svg.innerHTML=s;
  const skipCls=sw.skipKm<=20?"good":sw.skipKm>600?"bad":"";
  const skipVal=sw.skipKm<=20?"ไม่มี (NVIS)":Math.round(sw.skipKm).toLocaleString("en-US");
  $("skyMeta").innerHTML=
    stat("ระยะตกหลัก (1-hop)","skywave",sw.mainKm<15?"0–300":Math.round(sw.mainKm).toLocaleString("en-US"),`มุมยก ${A.takeoff}°`,"กม.")+
    stat("ช่วงครอบคลุม (−3 dB)","",`${Math.round(sw.innerKm).toLocaleString("en-US")}–${Math.round(sw.outerKm).toLocaleString("en-US")}`,`ชั้น ${hI>=200?"F":"E"} (${hI} กม.)`,"กม.")+
    stat("เขตอับสัญญาณ (Skip Zone)","",skipVal,sw.skipKm<=20?"ครอบคลุมใกล้ต่อเนื่อง":"ระหว่างคลื่นดินถึงคลื่นฟ้า",sw.skipKm<=20?"":"กม.",skipCls);
  const mf=AntennaRF.mufEstimate(S.f,A.takeoff,S.mufTime,S.mufSolar),mo=$("mufOut");
  if(mo){
    const tLab=S.mufTime==="night"?"กลางคืน":"กลางวัน";
    if(mf.status==="penetrate"){mo.className="warn";mo.textContent=`${S.f} MHz สูงกว่า MUF ประมาณ ${mf.muf.toFixed(1)} MHz (${tLab}, foF2≈${mf.foF2.toFixed(1)} MHz, มุมยก ${A.takeoff}°) คลื่นมีแนวโน้มทะลุชั้น F ออกนอกโลก! ลองลดความถี่ลงต่ำกว่า ${mf.fot.toFixed(1)} MHz หรือลดมุมยก`;}
    else if(mf.status==="marginal"){mo.className="warn";mo.textContent=`${S.f} MHz ใกล้ขีดจำกัด MUF (${mf.muf.toFixed(1)} MHz · FOT ≈ ${mf.fot.toFixed(1)} MHz, ${tLab}) สัญญาณอาจจางหรือเปิด-ปิดตามสภาพบรรยากาศ`;}
    else{mo.className="warn ok";mo.textContent=`${S.f} MHz ต่ำกว่า FOT (${mf.fot.toFixed(1)} MHz) และ MUF (${mf.muf.toFixed(1)} MHz · ${tLab}, foF2≈${mf.foF2.toFixed(1)} MHz) สะท้อนชั้น F กลับมาได้ดี`;}
  }
}
let smithReady=false;
const gOf=f=>AntennaRF.gamma(AntennaRF.zAt(MD,f),S.z0);
const inOf=f=>{const gL=gOf(f);return {gL,...AntennaRF.feedIn(gL,f,AntennaRF.CABLES[S.cable],S.len)};};
const mag=g=>Math.hypot(g[0],g[1]);
function renderSmith(){
  const cx=150,cy=150,R=130,f0=MD.f0||S.f;
  if(!smithReady){
    let s='<defs><clipPath id="smClip"><circle cx="150" cy="150" r="130"/></clipPath></defs><g clip-path="url(#smClip)" fill="none" stroke="var(--line)">';
    [.2,.5,1,2,5].forEach(r=>{s+=`<circle cx="${cx+R*r/(1+r)}" cy="${cy}" r="${R/(1+r)}"/>`;});
    [.2,.5,1,2,5].forEach(x=>{s+=`<circle cx="${cx+R}" cy="${cy-R/x}" r="${R/x}"/><circle cx="${cx+R}" cy="${cy+R/x}" r="${R/x}"/>`;});
    s+=`<line x1="20" y1="150" x2="280" y2="150"/></g><circle cx="150" cy="150" r="130" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`;
    s+=`<circle cx="150" cy="150" r="${R/3}" fill="none" stroke="var(--accent)" stroke-dasharray="4 3" stroke-opacity=".7"/>`;
    [.2,.5,1,2,5].forEach(r=>{s+=`<text x="${cx+R*(r-1)/(r+1)+2}" y="${cy+12}" font-size="11" fill="var(--muted)">${r}</text>`;});
    s+=`<text x="${cx-R/3+3}" y="${cy-R/3+14}" font-size="11" fill="var(--accent)">SWR 2</text><g id="smDyn"></g>`;
    $("smith").innerHTML=s;smithReady=true;
  }
  const N=120,span=.06,P=g=>[cx+R*g[0],cy-R*g[1]],hasLine=S.cable&&S.len>0;let segs="",prev=null,load="";
  for(let i=0;i<=N;i++){const f=f0*(1-span+2*span*i/N),o=inOf(f),p=P(o.g),w=AntennaRF.swrOf(o.g);
    if(hasLine){const q=P(o.gL);load+=(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);}
    if(prev)segs+=`<line x1="${prev[0].toFixed(1)}" y1="${prev[1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="${w<=2?"var(--accent)":"var(--brass)"}" stroke-width="2.4" stroke-linecap="round"/>`;
    prev=p;}
  if(hasLine)segs=`<path d="${load}" fill="none" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8"/>`+segs;
  const p0=P(inOf(f0).g),fs=f0*(1+sweepPct/100),o=inOf(fs),ps=P(o.g),swT=AntennaRF.swrOf(o.g),swA=AntennaRF.swrOf(o.gL),zs=AntennaRF.zFromGamma(o.g,S.z0);
  segs+=`<circle cx="${p0[0]}" cy="${p0[1]}" r="4.5" fill="none" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${ps[0]}" cy="${ps[1]}" r="6" fill="var(--ink)" stroke="#fff" stroke-width="2"/>`;
  $("smDyn").innerHTML=segs;
  const bw=AntennaRF.bandwidth(MD,S.z0),sf=x=>x>20?"> 20":x.toFixed(2);
  $("swv").textContent=fs.toFixed(3)+" MHz";$("lv").textContent=S.len+" ม.";
  $("smMeta").innerHTML=`<dt>อิมพีแดนซ์ที่เครื่องส่ง${ib("impedance")}</dt><dd>${zs[0].toFixed(1)} ${zs[1]<0?"−":"+"} j${Math.abs(zs[1]).toFixed(1)} Ω</dd><dt>SWR ที่เครื่องส่ง</dt><dd>${sf(swT)}</dd><dt>Return loss${ib("rl")}</dt><dd>${(-20*Math.log10(Math.max(mag(o.g),1e-4))).toFixed(1)} dB</dd>`;
  /* the basic tiles always show the design frequency, so they stay meaningful when the sweep slider is hidden */
  const o0=inOf(f0),a0=AntennaRF.swrOf(o0.gL),t0=AntennaRF.swrOf(o0.g),cls=v=>v<=2?"good":v>3?"bad":"";
  $("feedMeta").innerHTML=stat("SWR ที่ปลายสายอากาศ","swr",sf(a0),"","",cls(a0))+stat("SWR ที่เครื่องส่ง","",sf(t0),"","",cls(t0))+stat("สูญเสียในสาย","feedloss",o0.loss.toFixed(2),"","dB",o0.loss>2?"bad":"")+stat("ช่วงใช้งาน SWR ≤ 2","bandwidth",bw?((bw.hi-bw.lo)*1000).toFixed(0):"—",bw?((bw.hi-bw.lo)/f0*100).toFixed(1)+"% ของความถี่":"ต้องแมตช์เพิ่ม",bw?"kHz":"");
}
function renderSwr(){
  const W=640,Ht=250,l=44,r=30,t=16,b=40,w=W-l-r,h=Ht-t-b,f0=MD.f0||S.f;
  const dual=S.type==="spidernvis"&&S.spiderBand==="both"&&MD.f1&&MD.f2&&Math.abs(MD.f1-MD.f2)>0.05;
  const span=.06,fmin=dual?Math.min(MD.f1,MD.f2)*0.92:f0*(1-span),fmax=dual?Math.max(MD.f1,MD.f2)*1.08:f0*(1+span);
  const X=f=>l+(f-fmin)/(fmax-fmin)*w,Y=v=>t+(1-(Math.min(Math.max(v,1),5)-1)/4)*h;
  let s="";
  if(dual){
    [MD.f1,MD.f2].forEach(fb=>{const b2=AntennaRF.bandwidth({...MD,f0:fb},S.z0);
      if(b2)s+=`<rect x="${X(Math.max(b2.lo,fmin))}" y="${t}" width="${Math.max(0,X(Math.min(b2.hi,fmax))-X(Math.max(b2.lo,fmin)))}" height="${h}" fill="var(--accent)" opacity=".13"/>`;});
  }else{
    const bw=AntennaRF.bandwidth(MD,S.z0);
    if(bw)s+=`<rect x="${X(Math.max(bw.lo,fmin))}" y="${t}" width="${X(Math.min(bw.hi,fmax))-X(Math.max(bw.lo,fmin))}" height="${h}" fill="var(--accent)" opacity=".13"/>`;
  }
  [1,2,3,4,5].forEach(v=>{s+=`<line x1="${l}" y1="${Y(v)}" x2="${W-r}" y2="${Y(v)}" stroke="${v===2?"var(--accent)":"var(--line)"}" ${v===2?'stroke-dasharray="5 4"':""}/><text x="${l-8}" y="${Y(v)+4}" fill="var(--muted)" text-anchor="end" font-size="${fz(13)}">${v===5?"≥5":v}</text>`;});
  if(dual){
    for(let i=0;i<=4;i++){const f=fmin+(fmax-fmin)*i/4;s+=`<line x1="${X(f)}" y1="${t+h}" x2="${X(f)}" y2="${t+h+5}" stroke="var(--muted)"/><text x="${X(f)}" y="${t+h+20}" font-size="${fz(13)}" fill="var(--muted)" text-anchor="middle">${f.toFixed(2)}</text>`;}
    [MD.f1,MD.f2].forEach((fb,idx)=>{s+=`<line x1="${X(fb)}" y1="${t}" x2="${X(fb)}" y2="${t+h}" stroke="var(--brass)" stroke-dasharray="3 3" opacity=".7"/><text x="${X(fb)}" y="${t+h-6}" font-size="${fz(11)}" fill="var(--brass)" text-anchor="middle" font-weight="600">f${idx+1}</text>`;});
  }else{
    [-6,-3,0,3,6].forEach(p=>{const f=f0*(1+p/100);s+=`<line x1="${X(f)}" y1="${t+h}" x2="${X(f)}" y2="${t+h+5}" stroke="var(--muted)"/><text x="${X(f)}" y="${t+h+20}" font-size="${fz(13)}" fill="var(--muted)" text-anchor="middle">${f.toFixed(3)}</text>`;});
  }
  s+=`<text x="${W-r}" y="${Ht-2}" font-size="${fz(12)}" fill="var(--muted)" text-anchor="end">ความถี่ (MHz)</text><text x="12" y="${t+h/2}" font-size="${fz(13)}" fill="var(--muted)" transform="rotate(-90 12 ${t+h/2})" text-anchor="middle">SWR</text>`;
  const N=dual?240:160,hasLine=S.cable&&S.len>0;let da="",dt="";
  for(let i=0;i<=N;i++){const f=fmin+(fmax-fmin)*i/N,o=inOf(f),c=i?"L":"M";
    da+=c+X(f).toFixed(1)+" "+Y(AntennaRF.swrOf(o.gL)).toFixed(1);dt+=c+X(f).toFixed(1)+" "+Y(AntennaRF.swrOf(o.g)).toFixed(1);}
  s+=`<path d="${da}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>`;
  if(hasLine)s+=`<path d="${dt}" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="5 3" stroke-linejoin="round"/>`;
  const fs=Math.min(fmax,Math.max(fmin,f0*(1+sweepPct/100))),o=inOf(fs),xs=X(fs);
  s+=`<line x1="${xs}" y1="${t}" x2="${xs}" y2="${t+h}" stroke="var(--ink)" stroke-opacity=".45"/><circle cx="${xs}" cy="${Y(AntennaRF.swrOf(o.gL))}" r="4.5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>`;
  if(hasLine)s+=`<circle cx="${xs}" cy="${Y(AntennaRF.swrOf(o.g))}" r="4.5" fill="var(--ink)" stroke="#fff" stroke-width="1.5"/>`;
  s+=`<g font-size="${fz(13)}" fill="var(--ink)"><line x1="${l+w*.3}" y1="${t+8}" x2="${l+w*.3+22}" y2="${t+8}" stroke="var(--accent)" stroke-width="2.4"/><text x="${l+w*.3+28}" y="${t+12}">ที่สายอากาศ</text>${hasLine?`<line x1="${l+w*.3+124}" y1="${t+8}" x2="${l+w*.3+146}" y2="${t+8}" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="5 3"/><text x="${l+w*.3+152}" y="${t+12}">ที่เครื่องส่ง</text>`:""}</g>`;
  $("swrChart").innerHTML=s;
  renderMultiband();renderRfExp();
}
function renderRfExp(){
  const el=$("rfExpMeta");if(!el||!A||!MD)return;
  const o0=inOf(MD.f0||S.f),ex=AntennaRF.rfExposure(S.txPower||100,A.gain,S.f,S.txMode||"ssb",o0.loss);
  const f1=x=>x<0.5?"< 0.5":x.toFixed(1);
  el.innerHTML=
    stat("ระยะปลอดภัยผู้ปฏิบัติงาน (Controlled)","rfexp",f1(ex.dCtrl),`EIRP เฉลี่ย ${ex.eirp.toFixed(0)} W`,"ม.",ex.dCtrl>3?"bad":"good")+
    stat("ระยะปลอดภัยบุคคลทั่วไป (Public)","",f1(ex.dPub),`เกณฑ์ FCC/ICNIRP @ ${S.f} MHz`,"ม.",ex.dPub>5?"bad":"");
}
const MB_TYPES=["ocfdipole","efhw","randomwire","doublet","longwire","spidernvis"];
function renderMultiband(){
  const box=$("mbBox"),grid=$("mbGrid");if(!box||!grid)return;
  if(!MB_TYPES.includes(S.type)){box.hidden=true;return;}
  box.hidden=false;
  const R=AntennaCalc.calc(S),rows=AntennaRF.multibandSwr(S,R.L);
  grid.innerHTML=rows.map(r=>{
    const lab=r.status==="good"?"✓ ดีเยี่ยม (≤2)":r.status==="atu"?"~ ใช้ ATU (2–5)":"✕ จูนยาก (>5)";
    const swrTxt=r.swr>20?">20":r.swr.toFixed(1)+":1";
    return `<button type="button" class="mbitem ${r.status}" data-mbf="${r.f}" title="คลิกเพื่อสลับไปที่ ${r.f} MHz"><span class="mbh"><span>${r.band}</span><span>${r.f} MHz</span></span><span class="mbv">SWR ${swrTxt}</span><span class="mbs">${lab}</span></button>`;
  }).join("");
}
$("mbGrid").addEventListener("click",e=>{
  const b=e.target.closest(".mbitem[data-mbf]");if(!b)return;
  S.f=parseFloat(b.dataset.mbf);$("f").value=S.f;syncControls();update();
});
$("savePatPng").addEventListener("click",async()=>{
  try{
    const R=AntennaCalc.calc(S),gInfo=AntennaRF.groundOf(S.ground);
    const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,S.ionoH||280,(S.type==="vert"||S.type==="whip")?50:35);
    const [imEl,imAz,imSky]=await Promise.all([svgToImg($("polEl"),600,350),svgToImg($("polAz"),480,480),svgToImg($("skyChart"),1320,474)]);
    const W=1400,Ht=1020,out=document.createElement("canvas");out.width=W;out.height=Ht;
    const ctx=out.getContext("2d"),dark=PREF.theme==="dark",bg=dark?"#0E1520":"#F5F8FB",card=dark?"#152030":"#FFFFFF",ink=dark?"#E6EEF7":"#172230",muted=dark?"#95A6BA":"#4C5A6B",acc=dark?"#28B5C7":"#0F7B8A",line=dark?"#27374C":"#D5DDE6";
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,Ht);
    const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();};
    /* header */
    ctx.fillStyle=card;ctx.strokeStyle=line;ctx.lineWidth=1.5;rr(24,20,W-48,92,14);
    ctx.fillStyle=acc;ctx.fillRect(24,34,6,64);
    ctx.font=`700 15px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(`HF ANTENNA ATELIER · v${APP_VER} · รายงานรูปแบบการแผ่คลื่นและ Skywave`,46,50);
    ctx.fillStyle=ink;ctx.font=`600 28px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(`${TYPES[S.type]} @ ${S.f} MHz  ·  มุมยก ${A.takeoff}°  ·  เกน ${A.gain.toFixed(1)} dBi`,46,88);
    ctx.textAlign="right";ctx.fillStyle=muted;ctx.font=`500 15px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText(`พื้นดิน: ${gInfo.name.split(" ")[0]} · สูง ${S.type==="invertedl"?R.hv.toFixed(1):S.H} ม. · ${fmtNow()}`,W-42,56);
    ctx.fillStyle=acc;ctx.font=`600 15px "IBM Plex Sans Thai",sans-serif`;ctx.fillText("kaijiewpoo.github.io/HF-ATENNA",W-42,84);ctx.textAlign="left";
    /* polar panel */
    ctx.fillStyle=card;ctx.strokeStyle=line;rr(24,128,W-48,404,14);
    ctx.fillStyle=ink;ctx.font=`600 17px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText("ภาพตัดแนวตั้ง (Elevation / มุมยก)",52,162);ctx.fillText("ภาพตัดแนวนอน (Azimuth / ทิศทาง)",780,162);
    ctx.drawImage(imEl,48,176,620,340);ctx.drawImage(imAz,780,170,350,350);
    if(CMP){ctx.fillStyle=dark?"#E0A955":"#C28A3E";ctx.font=`600 14px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(`เส้นประสีทอง: ${CMP.label} (มุมยก ${CMP.takeoff}°, เกน ${CMP.gain.toFixed(1)} dBi)`,52,520);}
    /* skywave panel */
    ctx.fillStyle=card;ctx.strokeStyle=line;rr(24,548,W-48,404,14);
    ctx.fillStyle=ink;ctx.font=`600 17px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText(`2D Skywave & Skip Zone (ชั้น ${sw.hI>=200?"F":"E"} ≈ ${sw.hI} กม.) · ระยะตกหลัก ${sw.mainKm<15?"NVIS":Math.round(sw.mainKm).toLocaleString("en-US")+" กม."} · Skip Zone: ${sw.skipKm<=20?"ไม่มี (NVIS)":Math.round(sw.skipKm).toLocaleString("en-US")+" กม."}`,52,580);
    ctx.drawImage(imSky,48,596,W-96,336);
    /* footer */
    ctx.fillStyle=muted;ctx.font=`500 14px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText(`สร้างโดย HF Antenna Atelier v${APP_VER} (${APP_URL}) · ฟรี ทำงานออฟไลน์ได้ · เพื่อการเรียนรู้และตั้งค่าเริ่มต้น`,28,Ht-24);
    const a=document.createElement("a");a.download=`hf-antenna-pattern-${S.type}-${S.f}MHz.png`;a.href=out.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();
  }catch(_){}
});
$("saveSwrPng").addEventListener("click",async()=>{
  try{
    const R=AntennaCalc.calc(S),o0=inOf(MD.f0||S.f),swrA=AntennaRF.swrOf(o0.gL),swrT=AntennaRF.swrOf(o0.g);
    const imSwr=await svgToImg($("swrChart"),1200,468);
    const W=1280,Ht=700,out=document.createElement("canvas");out.width=W;out.height=Ht;
    const ctx=out.getContext("2d"),dark=PREF.theme==="dark",bg=dark?"#0E1520":"#F5F8FB",card=dark?"#152030":"#FFFFFF",ink=dark?"#E6EEF7":"#172230",muted=dark?"#95A6BA":"#4C5A6B",acc=dark?"#28B5C7":"#0F7B8A",line=dark?"#27374C":"#D5DDE6";
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,Ht);
    const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();};
    ctx.fillStyle=card;ctx.strokeStyle=line;ctx.lineWidth=1.5;rr(24,20,W-48,96,14);
    ctx.fillStyle=acc;ctx.fillRect(24,34,6,68);
    ctx.font=`700 15px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(`HF ANTENNA ATELIER · v${APP_VER} · รายงานกราฟ SWR และสายนำสัญญาณ`,46,50);
    ctx.fillStyle=ink;ctx.font=`600 26px "IBM Plex Sans Thai",sans-serif`;ctx.fillText(`${TYPES[S.type]} @ ${S.f} MHz  ·  SWR ${swrA>20?">20":swrA.toFixed(2)}:1 (ที่เครื่องส่ง ${swrT>20?">20":swrT.toFixed(2)}:1)`,46,88);
    ctx.textAlign="right";ctx.fillStyle=muted;ctx.font=`500 14px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText(`สายนำสัญญาณ: ${S.cable?AntennaRF.CABLES[S.cable].name+" "+S.len+" ม.":"ไม่คิดสาย"} · สูญเสีย ${o0.loss.toFixed(2)} dB`,W-42,56);
    ctx.fillStyle=acc;ctx.font=`600 15px "IBM Plex Sans Thai",sans-serif`;ctx.fillText("kaijiewpoo.github.io/HF-ATENNA",W-42,86);ctx.textAlign="left";
    ctx.fillStyle=card;ctx.strokeStyle=line;rr(24,132,W-48,504,14);
    ctx.drawImage(imSwr,44,146,W-88,450);
    ctx.fillStyle=muted;ctx.font=`500 14px "IBM Plex Sans Thai",sans-serif`;
    ctx.fillText(`อิมพีแดนซ์: ${R.z}  ·  อุปกรณ์: ${R.bal}  ·  ${R.power.summary}`,48,622);
    ctx.fillText(`สร้างโดย HF Antenna Atelier v${APP_VER} (${APP_URL}) · ${fmtNow()}`,28,Ht-24);
    const a=document.createElement("a");a.download=`hf-antenna-swr-${S.type}-${S.f}MHz.png`;a.href=out.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();
  }catch(_){}
});

/* ---------- exercises, share link, printable cut sheet ---------- */
const exCtx=()=>{const R=AntennaCalc.calc(S),o=inOf(S.f);return {S,A,R,MD,loss:o.loss};};
let exI=0;const exDone=new Set(store.get("exdone",[]));
function exOptions(){$("exSel").innerHTML=EXERCISES.map((e,i)=>`<option value="${i}">${exDone.has(e.id)?"✓ ":""}${i+1}. ${e.title}</option>`).join("");$("exSel").value=String(exI);
  $("exProg").textContent=`ผ่านแล้ว ${[...exDone].filter(id=>EXERCISES.some(e=>e.id===id)).length} / ${EXERCISES.length}`;}
function showEx(){const e=EXERCISES[exI];$("exText").innerHTML=`<span class="gt">โจทย์ที่ ${exI+1} จาก ${EXERCISES.length}</span>${e.text}`;$("exOut").hidden=true;$("exNext").hidden=true;}
exOptions();
$("exSel").addEventListener("change",e=>{exI=parseInt(e.target.value,10);showEx();});
/* make the control the student has to change blink, and bring it into view */
function pulseField(id){const el=$(id);if(!el||el.offsetParent===null)return;el.classList.remove("pulse");void el.offsetWidth;el.classList.add("pulse");
  el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});setTimeout(()=>el.classList.remove("pulse"),4600);}
$("exSet").addEventListener("click",()=>{const e=EXERCISES[exI];
  Object.assign(S,{k:1,ground:"avg",whipL:3,whipRg:10,whipQc:200,n:4,fd:7.1,rwL:16.2,hVert:5,invLMode:"1/4",f2:7.5,spiderBand:"both",nvisRef:false,efhwChoke:true,loopD:1.0,loopTube:22,cable:"",len:0,z0:50},e.setup);
  if(S.type==="doublet"){S.z0=450;S.cable="ladder";if(!e.setup.len)S.len=10;}
  sweepPct=0;$("sw").value=0;syncControls();update();$("exOut").hidden=true;$("exNext").hidden=true;
  if(e.focus)pulseField(e.focus);});
$("exCheck").addEventListener("click",()=>{const e=EXERCISES[exI],r=e.check(exCtx()),o=$("exOut");o.hidden=false;o.className="warn"+(r.ok?" ok":"");o.textContent=r.msg;
  if(r.ok){exDone.add(e.id);store.set("exdone",[...exDone]);exOptions();}
  $("exNext").hidden=!(r.ok&&exI<EXERCISES.length-1);});
$("exHint").addEventListener("click",()=>{const o=$("exOut");o.hidden=false;o.className="warn ok hintbox";o.textContent="คำใบ้: "+EXERCISES[exI].hint;});
$("exNext").addEventListener("click",()=>{exI=Math.min(exI+1,EXERCISES.length-1);$("exSel").value=String(exI);showEx();$("exSet").focus();});
showEx();
function downloadFile(name,content,mime){
  const blob=new Blob([content],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("exportJson").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),o0=inOf(MD.f0||S.f),gInfo=AntennaRF.groundOf(S.ground);
  const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,S.ionoH||280,(S.type==="vert"||S.type==="whip")?50:35);
  const mf=AntennaRF.mufEstimate(S.f,A.takeoff,S.mufTime,S.mufSolar);
  const payload={
    generator:{name:"HF Antenna Atelier",version:APP_VER,url:APP_URL,repository:APP_REPO,shareUrl:shareUrl(),exportedAt:new Date().toISOString()},
    antenna:{id:S.type,name:TYPES[S.type],frequencyMHz:S.f,wavelengthM:Number(R.lam.toFixed(3)),wireFactor:S.k},
    environment:{ground:gInfo,ionosphereLayerKm:S.ionoH||280,mufTime:S.mufTime,mufSolar:S.mufSolar},
    dimensions:{mainName:R.name,L_m:Number(R.L.toFixed(4)),rows:R.rows,impedance:R.z,balun:R.bal,powerRating:R.power,feedline:R.feed},
    rfAnalysis:{takeoffDeg:A.takeoff,beamwidthDeg:A.bw,gainDbi:Number(A.gain.toFixed(2)),swrAntenna:Number(AntennaRF.swrOf(o0.gL).toFixed(2)),swrTx:Number(AntennaRF.swrOf(o0.g).toFixed(2)),feedLossDb:Number(o0.loss.toFixed(2)),skywave:sw,muf:mf},
    state:{...S}
  };
  downloadFile(`hf-antenna-${S.type}-${S.f}MHz.json`,JSON.stringify(payload,null,2),"application/json;charset=utf-8");
});
$("exportNec").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),nec=AntennaCalc.buildNec(S,R);
  downloadFile(`hf-antenna-${S.type}-${S.f}MHz.nec`,nec,"text/plain;charset=utf-8");
});
$("importJson").addEventListener("click",()=>$("importJsonFile").click());
$("importJsonFile").addEventListener("change",e=>{
  const file=e.target.files&&e.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    const b=$("importJson");
    try{
      const data=JSON.parse(String(reader.result||""));
      if(applyImportedState(data)){b.textContent="นำเข้าแล้ว ✓";setTimeout(()=>b.textContent="Import JSON",1800);}
      else{b.textContent="ไฟล์ไม่ถูกต้อง";setTimeout(()=>b.textContent="Import JSON",2000);}
    }catch(_){b.textContent="อ่าน JSON ไม่ได้";setTimeout(()=>b.textContent="Import JSON",2000);}
    e.target.value="";
  };
  reader.readAsText(file);
});
$("share").addEventListener("click",()=>{const b=$("share"),done=()=>{b.textContent="คัดลอกลิงก์แล้ว";setTimeout(()=>b.textContent="แชร์ลิงก์",1500);};
  writeHash();try{navigator.clipboard.writeText(location.href).then(done,()=>{b.textContent=location.href;});}catch(_){b.textContent=location.href;}});
$("printSheet").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),o0=inOf(MD.f0||S.f),gInfo=AntennaRF.groundOf(S.ground);
  const sw=AntennaRF.skywave(A.takeoff,A.loElev,A.hiElev,S.ionoH||280,(S.type==="vert"||S.type==="whip")?50:35);
  const swrA=AntennaRF.swrOf(o0.gL),link=compactShareUrl();
  const qrHtml=typeof QR!=="undefined"?`<div class="cs-qr">${QR.qrSvg(link,84)}<span>สแกนเปิดแบบจำลอง 3D</span></div>`:"";
  const rows=R.rows.map(r=>r[2]?`<tr><td>${r[0]}</td><td colspan="2"><b>${r[1].toFixed(r[2]==="%"||r[2]==="°"||r[2]==="V"?0:1)} ${r[2]}</b></td></tr>`:`<tr${/\+5%/.test(r[0])?' class="ckey"':""}><td>${r[0]}</td><td><b>${n2(r[1])} ม.</b> (${Math.round(r[1]*100)} ซม.)</td><td>${n2(ft(r[1]))} ฟุต</td></tr>`).join("");
  $("cutsheet").innerHTML=`
  <div class="cs-head">
    <div><div class="cs-brand">HF ANTENNA ATELIER · v${APP_VER} · ใบตัดสายและข้อมูลทางเทคนิค (FIELD CUT SHEET)</div><h1>${TYPES[S.type]} @ ${S.f} MHz</h1></div>
    <div class="cs-right"><div class="cs-meta">วันที่พิมพ์: ${fmtNow()}<br><b>${APP_URL}</b></div>${qrHtml}</div>
  </div>
  <div class="cs-grid">
    <div class="cs-stat"><span>ความถี่ / ความยาวคลื่น</span><b>${S.f} MHz · λ = ${n2(R.lam)} ม.</b></div>
    <div class="cs-stat"><span>ความสูง / พื้นดิน</span><b>${S.type==="invertedl"?R.hv.toFixed(1):S.H} ม. · ${gInfo.name.split(" ")[0]}</b></div>
    <div class="cs-stat"><span>มุมยก / เกนสูงสุด</span><b>${A.takeoff}° · ${A.gain.toFixed(1)} dBi</b></div>
    <div class="cs-stat"><span>SWR / Skywave 1-hop</span><b>${swrA>20?">20":swrA.toFixed(2)}:1 · ${sw.mainKm<15?"NVIS":Math.round(sw.mainKm).toLocaleString("en-US")+" กม."}</b></div>
  </div>
  <table><thead><tr><th>รายการส่วนประกอบ</th><th>ความยาว (เมตร / ซม.)</th><th>ฟุต</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="cs-spec">
    <div><b>อิมพีแดนซ์ที่จุดป้อน:</b> ${R.z}</div>
    <div><b>อุปกรณ์แมตช์:</b> ${R.bal}</div>
    <div><b>แกนเฟอร์ไรต์ / กำลังส่งแนะนำ:</b> ${R.power.summary}</div>
    <div><b>สายนำสัญญาณ:</b> ${R.feed} · <b>ชนิดลวด:</b> ${S.k===1?"สายเปลือย (k=1.00)":"สายหุ้มฉนวน (k=0.97)"}</div>
  </div>
  <h3>ขั้นตอนการติดตั้งและปรับแต่งภาคสนาม</h3>
  ${S.type==="whip"?"<ol><li>ติดเสาบนฐานที่แน่นหนา ต่อกราวด์เข้าตัวรถหรือแผ่นกราวด์ให้สนิทเพื่อลด R_ground</li><li>ต่อขดลวดโหลด/ATU ที่ฐานเสา แล้วจูนทุกครั้งที่เปลี่ยนความถี่</li><li>ตรวจ SWR ที่ ATU และบันทึกผล</li></ol>":S.type==="magloop"?"<ol><li>ประกอบห่วงท่อทองแดงด้วยรอยต่อบัดกรี/เชื่อมให้แน่นสนิทเพื่อลดความต้านทานสูญเสีย</li><li>ต่อตัวเก็บประจุจูนที่พิกัดแรงดันสูง (≥ 5 kV สำหรับ 100W) และปรับ Coupling Loop จน SWR ต่ำสุด</li><li>ห้ามสัมผัสห่วงหรือตัวเก็บประจุขณะส่งสัญญาณเด็ดขาด</li></ol>":S.type==="doublet"||S.type==="longwire"||S.type==="randomwire"?"<ol><li>ตัดลวดตามความยาวที่ระบุ (ไม่ต้องเผื่อมาก เพราะใช้ ATU)</li><li>ต่อ ATU, UnUn และ counterpoise/สายคู่เปิดตามที่ระบุ</li><li>จูนแต่ละย่านแล้วบันทึกค่า ATU</li></ol>":"<ol><li>ตัดลวดให้ยาวกว่าค่าที่คำนวณ 5% ตรงจุดที่ไฮไลต์ (ตัดทีหลังง่าย ต่อกลับยาก)</li><li>ติดตั้งในที่โล่ง ห่างสายไฟและโลหะ</li><li>วัด SWR (SWR meter/NanoVNA) แล้วตัด/พับปลายทีละ 2–5 ซม. จน SWR ต่ำสุดที่ความถี่ใช้งาน</li><li>บันทึกผลวัดจริงและเก็บสายให้เรียบร้อย</li></ol>"}
  <div class="box"><b>ความปลอดภัยและกฎหมาย:</b> อยู่ห่างสายไฟฟ้าแรงสูงอย่างน้อยเท่าความสูงเสา+ลวด งดติดตั้งขณะฝนฟ้าคะนอง ต่อกราวด์สายล่อฟ้าที่จุดเข้าอาคาร ห้ามสัมผัสปลายสาย/ตัวเก็บประจุขณะส่ง และการส่งต้องมีใบอนุญาตตามที่ กสทช. กำหนด</div>
  <div class="cs-foot">
    <div><b>สร้างและคำนวณโดย HF Antenna Atelier v${APP_VER}</b> — เว็บแอปออกแบบสายอากาศ HF 3 มิติ (ใช้งานฟรี ออฟไลน์ได้): <b>${APP_URL}</b></div>
    <div class="cs-link">ลิงก์เปิดแบบจำลองนี้ซ้ำ: ${link}</div>
  </div>`;
  window.print();});

/* ---------- steps rail + guided lesson ---------- */
const STEPS=[
  {id:"s1",s:"เลือกชนิด",t:"เลือกชนิดสายอากาศ (16 แบบ)",d:"กลุ่ม <b>พื้นฐาน</b> ใช้สอนหลักการ (รวม Moxon 2-El) กลุ่ม <b>สายอากาศสนาม</b> คือแบบที่ใช้ในภารกิจจริง (Whip, NVIS, Spider 2 ย่าน, Inverted-L, Random Wire, OCF, MagLoop) กล่องใต้ปุ่มบอกจุดเด่นและงานที่เหมาะ",try:"ลองกด Inverted-L หรือ Spider NVIS แล้วอ่านกล่องคำอธิบาย"},
  {id:"s2",s:"ตั้งค่า",t:"ตั้งความถี่ ความสูง และสภาพพื้นดิน",d:"กดปุ่มย่านความถี่ หรือพิมพ์ความถี่เป็น MHz เลือก <b>สภาพพื้นดิน 4 แบบ</b> (Poor/Average/Good/Salt Water) และเลื่อนความสูงติดตั้ง ทุกส่วนของหน้าจะคำนวณใหม่ทันที",try:"เปลี่ยนสภาพพื้นดินเป็น น้ำทะเล แล้วสังเกตมุมยกและเกนที่เปลี่ยนไป"},
  {id:"s3",s:"ความยาว",t:"อ่านความยาวที่ต้องตัดและส่งออกข้อมูล",d:"ตัวเลขใหญ่คือความยาวรวม ตารางแยกแต่ละส่วนเป็นเมตรและฟุต แถวไฮไลต์ <b>(+5%)</b> คือความยาวที่ควรตัดจริง สามารถพิมพ์ใบตัดสาย แชร์ลิงก์ หรือกด <b>Export JSON / .nec</b> เพื่อนำไปจำลองต่อใน 4nec2",try:"กด \"Export .nec\" หรือ \"พิมพ์ใบตัดสาย\" เพื่อนำไปใช้ภาคสนาม"},
  {id:"s4",s:"ภาพ 3 มิติ",t:"ดูรูปร่างจริงแบบ 3 มิติ",d:"ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อซูม ป้ายบอกความยาวแต่ละส่วนและจุดป้อน กลีบสีฟ้าคือรูปทรงลำคลื่น กด <b>หยุดหมุน</b> ระหว่างอธิบาย หรือกด <b>📷 บันทึกภาพ</b> เพื่อเซฟรูปใส่สไลด์",try:"ปิด/เปิดปุ่ม \"ลำคลื่น 3D\" เพื่อเทียบตัวสายกับลำคลื่น"},
  {id:"s5",s:"การแผ่คลื่น",t:"ดูทิศทางการแผ่คลื่น Skywave และเปรียบเทียบ",d:"ภาพบนแสดง <b>มุมยก</b> และทิศทาง สามารถกด <b>📌 ล็อกเทียบ</b> เพื่อซ้อนเส้นเปรียบเทียบ 2 การตั้งค่า ด้านล่างเป็นแผนภาพ <b>2D Skywave & Skip Zone</b> พร้อมตัวประเมิน <b>MUF</b> กลางวัน/กลางคืน",try:"กด \"📌 ล็อกเทียบ\" แล้วลองเปลี่ยนความสูงเพื่อเทียบเส้นประสีทองกับเส้นใหม่"},
  {id:"s6",s:"SWR",t:"ป้อนสัญญาณ พิกัด Balun และตรวจ SWR",d:"บอกอิมพีแดนซ์ อุปกรณ์แมตช์ และคำแนะนำ <b>แกนเฟอร์ไรต์ Mix 43 / กำลังส่ง SSB vs FT8</b> ช่อง SWR สีเขียวคือใช้ได้ (≤ 2) และดูผลสูญเสียในสายนำสัญญาณได้ทันที",try:"เปลี่ยนสายเป็น RG-58 ยาว 50 ม. แล้วดูค่าสูญเสียในสาย"},
  {id:"s7",s:"แบบฝึกหัด",t:"ฝึกทำโจทย์ (11 ข้อ)",d:"เลือกโจทย์ กด <b>เริ่มโจทย์</b> ช่องที่ต้องปรับจะกระพริบ ปรับค่าแล้วกด <b>ตรวจคำตอบ</b> ทำผ่านแล้วจะมีเครื่องหมาย ✓ ครอบคลุมตั้งแต่ Dipole, NVIS, Inverted-L, Whip จนถึง MagLoop และ Moxon",try:"เริ่มจากโจทย์ที่ 1 แล้วกดโจทย์ถัดไป"}
];
$("steps").innerHTML=STEPS.map((x,i)=>`${i?'<span class="arrow" aria-hidden="true">›</span>':""}<button type="button" data-go="${x.id}"><span class="num">${i+1}</span>${x.s}</button>`).join("");
function goStep(id,flash){const el=$(id);if(!el)return;el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
  if(flash){el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash");}}
$("steps").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)goStep(b.dataset.go,true);});
let tourI=-1;
function tourShow(i){
  document.querySelectorAll(".tour-on").forEach(n=>n.classList.remove("tour-on"));
  tourI=i;const x=STEPS[i];
  $("tourStep").innerHTML=`ขั้นที่ ${i+1} จาก ${STEPS.length}<span class="tdots">${STEPS.map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</span>`;
  $("tourTitle").textContent=x.t;$("tourText").innerHTML=x.d+`<span class="try">ลองทำ: ${x.try}</span>`;
  $("tourPrev").disabled=i===0;$("tourNext").textContent=i===STEPS.length-1?"จบบทเรียน ✓":"ถัดไป →";
  $(x.id).classList.add("tour-on");goStep(x.id,false);
}
function tourEnd(){tourI=-1;$("tour").hidden=true;document.body.classList.remove("touring");document.querySelectorAll(".tour-on").forEach(n=>n.classList.remove("tour-on"));$("tourBtn").focus();}
$("tourBtn").addEventListener("click",()=>{$("tour").hidden=false;document.body.classList.add("touring");tourShow(0);$("tourNext").focus();});
$("tourNext").addEventListener("click",()=>tourI>=STEPS.length-1?tourEnd():tourShow(tourI+1));
$("tourPrev").addEventListener("click",()=>tourI>0&&tourShow(tourI-1));
$("tourEnd").addEventListener("click",tourEnd);
/* presentation clickers send PageDown/PageUp; arrows also work unless a control has focus */
document.addEventListener("keydown",e=>{if(tourI<0||dlg.open)return;const tag=(e.target.tagName||"").toLowerCase();if(["input","select","textarea"].includes(tag))return;
  if(e.key==="Escape"){tourEnd();}
  else if(e.key==="PageDown"||e.key==="ArrowRight"){e.preventDefault();$("tourNext").click();}
  else if(e.key==="PageUp"||e.key==="ArrowLeft"){e.preventDefault();if(tourI>0)tourShow(tourI-1);}});

/* ---------- font size + content level ---------- */
function applyPrefs(){
  document.documentElement.style.setProperty("--scale",PREF.scale);document.documentElement.dataset.level=PREF.level;document.documentElement.dataset.theme=PREF.theme;FS=PREF.scale;
  const tb=$("themeBtn");if(tb){tb.setAttribute("aria-pressed",String(PREF.theme==="dark"));tb.textContent=PREF.theme==="dark"?"☀ โหมดสว่าง":"🌙 โหมดมืด";}
  document.querySelectorAll("[data-scale]").forEach(b=>b.setAttribute("aria-pressed",String(parseFloat(b.dataset.scale)===PREF.scale)));
  document.querySelectorAll("[data-level]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.level===PREF.level)));
  if(PREF.level==="basic"&&sweepPct){sweepPct=0;$("sw").value=0;}
  labels.forEach(l=>{l.w=0;});
}
document.querySelector("header").addEventListener("click",e=>{
  const s=e.target.closest("[data-scale]"),l=e.target.closest("[data-level]");
  if(s){PREF.scale=parseFloat(s.dataset.scale);store.set("scale",PREF.scale);}else if(l){PREF.level=l.dataset.level;store.set("level",PREF.level);}else return;
  applyPrefs();renderPattern();renderSmith();renderSwr();checkSticky();});
/* keep steps 2–3 in view while scrolling the left column, but only when they fit the window */
const side=$("side");
function checkSticky(){side.classList.toggle("stick",innerWidth>960&&side.scrollHeight<innerHeight-24);}
new ResizeObserver(checkSticky).observe(side);addEventListener("resize",checkSticky);
applyPrefs();

/* ---------- loop ---------- */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);
const tmp=new THREE.Vector3();
function frame(t){
  requestAnimationFrame(frame);
  controls.update();
  pulses.forEach((m,i)=>{const p=reduce?(i+.5)/3:((t*.00016)+i/3)%1;m.scale.setScalar(E*(.25+1.9*p));m.material.opacity=.32*(1-p);});
  const w=stage.clientWidth,h=stage.clientHeight,placed=[];
  /* project labels; push a label upward when it would cover one already placed */
  labels.forEach(l=>{tmp.copy(l.p);if(!l.fixed&&antGroup){antGroup.updateMatrixWorld();tmp.applyMatrix4(antGroup.matrixWorld);}tmp.project(camera);if(tmp.z>1||(l.lobe&&!showLobe)){l.el.style.display="none";return;}l.el.style.display="";
    if(!l.w){l.w=l.el.offsetWidth;l.h=l.el.offsetHeight;}
    const x=(tmp.x*.5+.5)*w;let y=(-tmp.y*.5+.5)*h;
    for(let pass=0;pass<3;pass++){let moved=false;for(const q of placed)if(Math.abs(x-q.x)<(l.w+q.w)/2+4&&Math.abs(y-q.y)<l.h+3){y=q.y-l.h-4;moved=true;}if(!moved)break;}
    placed.push({x,y,w:l.w});l.el.style.left=x+"px";l.el.style.top=y+"px";});
  renderer.render(scene,camera);
}
readHash();syncControls();resize();update();requestAnimationFrame(frame);
})();

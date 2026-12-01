(function(){
const $=id=>document.getElementById(id);
const TYPES={dipole:"Dipole",invv:"Inverted-V",efhw:"End-Fed ½λ",vert:"Vertical ¼λ",loop:"Full-wave Loop"};
const BANDS=[["80 ม.",3.6],["40 ม.",7.1],["30 ม.",10.12],["20 ม.",14.2],["17 ม.",18.1],["15 ม.",21.2],["12 ม.",24.94],["10 ม.",28.5]];
const S={type:"dipole",f:7.1,k:1,H:10};
const ft=m=>m*3.28084, n2=x=>x.toFixed(2);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- three.js scene ---------- */
const stage=$("stage"),cv=$("gl"),labelsEl=$("labels");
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
let pulses=[],labels=[],E=10,settle=0;

function cyl(a,b,r,mat,rb){
  const d=b.clone().sub(a),len=d.length();if(len<1e-4)return null;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,rb||r,len,18),mat);
  m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;world.add(m);return m;
}
function ball(p,r,mat){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat);m.position.copy(p);m.castShadow=true;world.add(m);return m}
function box(p,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.copy(p);m.castShadow=true;world.add(m);return m}
function label(text,p,acc){const el=document.createElement("div");el.className="lbl"+(acc?" a":"");el.textContent=text;labelsEl.appendChild(el);labels.push({el,p});}
function mast(x,z,top,r){cyl(V(x,0,z),V(x,top,z),r,M.mast,r*1.7);const b=new THREE.Mesh(new THREE.CylinderGeometry(r*3,r*3.6,r*.8,24),M.ink);b.position.set(x,r*.4,z);b.receiveShadow=true;world.add(b);}
function rope(a,b,r){cyl(a,b,r*.45,M.rope);}
function coax(feed,r){const g=V(feed.x,.06,feed.z);cyl(feed,g,r*1.4,M.ink);cyl(g,V(g.x,.06,g.z+E*.9),r*1.4,M.ink);}
const lerpV=(a,b,t)=>a.clone().lerp(b,t);
const mfmt=x=>n2(x)+" ม.";

function build(){
  while(world.children.length){const c=world.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose();});}
  labelsEl.innerHTML="";labels=[];pulses=[];
  const R=AntennaCalc.calc(S),{type,H}=S,L=R.L;
  E=Math.max(type==="vert"?Math.max(L*1.7,L*.5+7):type==="loop"?L/4*2.4:Math.max(L,H*1.3),6);
  const wr=Math.max(E*.0038,.025), mr=wr*1.9;

  /* ground, compass rings, pulses */
  const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
  const gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.6,"rgba(247,250,253,.95)");gr.addColorStop(1,"rgba(247,250,253,0)");
  g.fillStyle=gr;g.fillRect(0,0,256,256);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(E*2.4,64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  disc.rotation.x=-Math.PI/2;disc.position.y=-.01;world.add(disc);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(E*5,E*5),new THREE.ShadowMaterial({opacity:.16}));sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;world.add(sh);
  [.5,1,1.5].forEach(k=>{const r=new THREE.Mesh(new THREE.RingGeometry(E*k-E*.004,E*k,128),new THREE.MeshBasicMaterial({color:0x0F7B8A,transparent:true,opacity:.14,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.01;world.add(r);});
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.975,1,128),new THREE.MeshBasicMaterial({color:0x0F7B8A,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.02;world.add(m);pulses.push(m);}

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
    const cp=Math.min(R.rows[2][1],E);cyl(a,V(a.x-cp*.95,.35,.5),wr*.7,M.wire);rope(a,V(a.x,0,0),wr);
    coax(a,wr);label("สายแผ่ "+mfmt(L),lerpV(a,b,.5).setY(lerpV(a,b,.5).y+.3));label("UN-UN 1:49",a.clone().setY(hf+.6),true);label("counterpoise",V(a.x-cp*.5,.7,.5));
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
  controls.target.set(0,focusY,0);controls.minDistance=E*.7;controls.maxDistance=E*5;
  const dir=camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).addScaledVector(dir,E*2.2);camera.near=E*.02;camera.far=E*40;camera.updateProjectionMatrix();
  settle=0;
}

/* ---------- UI ---------- */
function render(){
  const R=AntennaCalc.calc(S),{H,f}=S;
  $("mainName").textContent=TYPES[S.type]+" · "+R.name;
  $("main").innerHTML=n2(R.L)+"<small>เมตร</small>";
  $("mainFt").textContent="≈ "+n2(ft(R.L))+" ฟุต · λ = "+n2(R.lam)+" ม.";
  $("rows").innerHTML=R.rows.map(r=>`<tr><td>${r[0]}</td><td class="v">${n2(r[1])}</td><td>${n2(ft(r[1]))}</td></tr>`).join("");
  $("meta").innerHTML=`<dt>อิมพีแดนซ์ที่จุดป้อน</dt><dd>${R.z}</dd><dt>อุปกรณ์แมตช์</dt><dd>${R.bal}</dd><dt>สายนำสัญญาณ</dt><dd>${R.feed}</dd>`;
  const w=$("warn");
  if(S.type==="invv"&&R.end<1.5){w.className="warn";w.textContent="ปลายสายต่ำกว่า 1.5 ม. เสี่ยงต่อผู้ผ่านไปมา เพิ่มความสูงหรือใช้ปลายพับขึ้น";}
  else if(S.type==="vert"){w.className="warn ok";w.textContent="แท่งตั้งมีมุมแผ่ต่ำ เหมาะ DX วางเรเดียลอย่างน้อย 4 เส้นให้แผ่ออกสมมาตร";}
  else if(S.type==="loop"&&S.H<R.L/4+2){w.className="warn";w.textContent="ความสูงน้อยกว่าด้านของลูป จึงตั้งขอบล่างไว้ที่ 2 ม.";}
  else if(H<R.lam/4){w.className="warn";w.textContent=`ความสูง ${H} ม. ต่ำกว่า ¼λ (${n2(R.lam/4)} ม.) ลำคลื่นจะชี้ขึ้นสูง เหมาะระยะใกล้ (NVIS)`;}
  else{w.className="warn ok";w.textContent=`ความสูงเพียงพอ (≥ ¼λ = ${n2(R.lam/4)} ม.) ได้มุมแผ่ต่ำสำหรับระยะไกล`;}
  $("hv").textContent=H.toFixed(1)+" ม.";
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(parseFloat(c.dataset.f)===f)));
}
function update(){render();build();}
$("tabs").innerHTML=Object.entries(TYPES).map(([k,v])=>`<button class="tab" data-t="${k}" aria-pressed="${k===S.type}">${v}</button>`).join("");
$("tabs").addEventListener("click",e=>{const b=e.target.closest(".tab");if(!b)return;S.type=b.dataset.t;document.querySelectorAll(".tab").forEach(t=>t.setAttribute("aria-pressed",String(t===b)));update();});
$("chips").innerHTML=BANDS.map(b=>`<button class="chip" data-f="${b[1]}">${b[0]}</button>`).join("");
$("chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;S.f=parseFloat(b.dataset.f);$("f").value=S.f;update();});
$("f").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=60){S.f=v;update();}});
$("wire").addEventListener("change",e=>{S.k=parseFloat(e.target.value);update();});
$("h").addEventListener("input",e=>{S.H=parseFloat(e.target.value);update();});
$("copy").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),t=`${TYPES[S.type]} @ ${S.f} MHz\n`+R.rows.map(r=>`${r[0]}: ${n2(r[1])} ม. (${n2(ft(r[1]))} ฟุต)`).join("\n");
  const b=$("copy");const ok=()=>{b.textContent="คัดลอกแล้ว";setTimeout(()=>b.textContent="คัดลอกผลคำนวณ",1500)};
  try{navigator.clipboard.writeText(t).then(ok,()=>{});}catch(_){}
});

/* ---------- loop ---------- */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);
const tmp=new THREE.Vector3();
function frame(t){
  requestAnimationFrame(frame);
  controls.update();
  pulses.forEach((m,i)=>{const p=reduce?(i+.5)/3:((t*.00016)+i/3)%1;m.scale.setScalar(E*(.25+1.9*p));m.material.opacity=.32*(1-p);});
  const w=stage.clientWidth,h=stage.clientHeight;
  labels.forEach(l=>{tmp.copy(l.p).project(camera);if(tmp.z>1){l.el.style.display="none";return;}l.el.style.display="";
    l.el.style.left=((tmp.x*.5+.5)*w)+"px";l.el.style.top=((-tmp.y*.5+.5)*h)+"px";});
  renderer.render(scene,camera);
}
resize();update();requestAnimationFrame(frame);
})();

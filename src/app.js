(function(){
const $=id=>document.getElementById(id);
const TYPES={dipole:"Dipole",invv:"Inverted-V",efhw:"End-Fed ½λ",vert:"Vertical ¼λ",loop:"Full-wave Loop"};
const BANDS=[["80 ม.",3.6],["40 ม.",7.1],["30 ม.",10.12],["20 ม.",14.2],["17 ม.",18.1],["15 ม.",21.2],["12 ม.",24.94],["10 ม.",28.5]];
const S={type:"dipole",f:7.1,k:1,H:10,z0:50,cable:"rg213",len:10};
let showLobe=true,sweepPct=0,A=null,MD=null,lobe=null;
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
  A=AntennaRF.analyze(S,L);MD=AntennaRF.model(S,L);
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
  lobe=new THREE.Group();lobe.add(mesh,wf);lobe.visible=showLobe;world.add(lobe);
  const tag=(t,p,acc)=>{label(t,p,acc);labels[labels.length-1].lobe=true;};
  const pk=A.az*Math.PI/180,te=A.takeoff*Math.PI/180;
  tag("แรงสุด "+A.takeoff+"°",V(Math.cos(te)*Math.cos(pk)*sc,Math.sin(te)*sc,Math.cos(te)*Math.sin(pk)*sc),true);
  if(S.type!=="vert"){tag("ไม่แผ่ (ตามแนวสาย)",V(sc*.7,.4,0));}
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
  $("rows").innerHTML=R.rows.map(r=>`<tr><td>${r[0]}${/\+5%/.test(r[0])?ib("cut"):""}${/Counterpoise/.test(r[0])?ib("counterpoise"):""}${/เรเดียล/.test(r[0])?ib("radials"):""}</td><td class="v">${n2(r[1])}</td><td>${n2(ft(r[1]))}</td></tr>`).join("");
  $("meta").innerHTML=`<dt>อิมพีแดนซ์ที่จุดป้อน${ib("impedance")}</dt><dd>${R.z}</dd><dt>อุปกรณ์แมตช์${ib(S.type==="efhw"?"unun":"balun")}</dt><dd>${R.bal}</dd><dt>สายนำสัญญาณ</dt><dd>${R.feed}</dd>`;
  const w=$("warn");
  if(S.type==="invv"&&R.end<1.5){w.className="warn";w.textContent="ปลายสายต่ำกว่า 1.5 ม. เสี่ยงต่อผู้ผ่านไปมา เพิ่มความสูงหรือใช้ปลายพับขึ้น";}
  else if(S.type==="vert"){w.className="warn ok";w.textContent="แท่งตั้งมีมุมแผ่ต่ำ เหมาะ DX วางเรเดียลอย่างน้อย 4 เส้นให้แผ่ออกสมมาตร";}
  else if(S.type==="loop"&&S.H<R.L/4+2){w.className="warn";w.textContent="ความสูงน้อยกว่าด้านของลูป จึงตั้งขอบล่างไว้ที่ 2 ม.";}
  else if(H<R.lam/4){w.className="warn";w.textContent=`ความสูง ${H} ม. ต่ำกว่า ¼λ (${n2(R.lam/4)} ม.) ลำคลื่นจะชี้ขึ้นสูง เหมาะระยะใกล้ (NVIS)`;}
  else{w.className="warn ok";w.textContent=`ความสูงเพียงพอ (≥ ¼λ = ${n2(R.lam/4)} ม.) ได้มุมแผ่ต่ำสำหรับระยะไกล`;}
  w.insertAdjacentHTML("beforeend",ib("height"));
  $("hv").textContent=H.toFixed(1)+" ม.";
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(parseFloat(c.dataset.f)===f)));
  renderPattern();renderSmith();renderSwr();
}
function update(){build();render();}
$("tabs").innerHTML=Object.entries(TYPES).map(([k,v])=>`<button class="tab" data-t="${k}" aria-pressed="${k===S.type}">${v}</button>`).join("");
$("tabs").addEventListener("click",e=>{const b=e.target.closest(".tab[data-t]");if(!b)return;S.type=b.dataset.t;document.querySelectorAll(".tab[data-t]").forEach(t=>t.setAttribute("aria-pressed",String(t===b)));update();});
$("chips").innerHTML=BANDS.map(b=>`<button class="chip" data-f="${b[1]}">${b[0]}</button>`).join("");
$("chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;S.f=parseFloat(b.dataset.f);$("f").value=S.f;update();});
$("f").addEventListener("input",e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=60){S.f=v;update();}});
$("wire").addEventListener("change",e=>{S.k=parseFloat(e.target.value);update();});
$("tabs").insertAdjacentHTML("beforeend",'<button class="tab tog" id="lobeBtn" aria-pressed="true">ลำคลื่น 3D</button>');
$("tabs").insertAdjacentHTML("beforeend",ib("lobe3d"));
$("lobeBtn").addEventListener("click",e=>{showLobe=!showLobe;e.currentTarget.setAttribute("aria-pressed",String(showLobe));if(lobe)lobe.visible=showLobe;pulses.forEach(p=>p.visible=!showLobe);});
$("sw").addEventListener("input",e=>{sweepPct=parseFloat(e.target.value);renderSmith();renderSwr();});
$("cable").addEventListener("change",e=>{S.cable=e.target.value;renderSmith();renderSwr();});
$("len").addEventListener("input",e=>{S.len=parseFloat(e.target.value);renderSmith();renderSwr();});
$("z0").addEventListener("change",e=>{S.z0=parseFloat(e.target.value);renderSmith();renderSwr();});
$("h").addEventListener("input",e=>{S.H=parseFloat(e.target.value);update();});
$("copy").addEventListener("click",()=>{
  const R=AntennaCalc.calc(S),t=`${TYPES[S.type]} @ ${S.f} MHz\n`+R.rows.map(r=>`${r[0]}: ${n2(r[1])} ม. (${n2(ft(r[1]))} ฟุต)`).join("\n");
  const b=$("copy");const ok=()=>{b.textContent="คัดลอกแล้ว";setTimeout(()=>b.textContent="คัดลอกผลคำนวณ",1500)};
  try{navigator.clipboard.writeText(t).then(ok,()=>{});}catch(_){}
});

/* ---------- pattern + Smith charts ---------- */
const pr=v=>Math.max(0,(20*Math.log10(Math.max(v,1e-6))+30)/30);
function renderPattern(){
  const cx=150,Rr=130,ring=(k,i)=>`<path d="M${cx-Rr*k} 150A${Rr*k} ${Rr*k} 0 0 1 ${cx+Rr*k} 150" fill="none" stroke="var(--line)" ${i?'stroke-dasharray="3 3"':'stroke-width="1.4"'}/>`;
  let s=[1,2/3,1/3].map((k,i)=>ring(k,i)).join("");
  for(let d=0;d<=180;d+=30){const t=d*Math.PI/180;s+=`<line x1="150" y1="150" x2="${cx+Rr*Math.cos(t)}" y2="${150-Rr*Math.sin(t)}" stroke="var(--line)"/>`;}
  s+=`<line x1="8" y1="150" x2="292" y2="150" stroke="var(--ink)" stroke-width="1.4"/>`;
  let d="";A.elev.forEach((v,i)=>{const t=i*2*Math.PI/180,r=pr(v)*Rr;d+=(i?"L":"M")+(cx+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
  s+=`<path d="${d}L150 150Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
  const tk=A.takeoff*Math.PI/180,px=cx+Rr*Math.cos(tk),py=150-Rr*Math.sin(tk);
  s+=`<line x1="150" y1="150" x2="${px}" y2="${py}" stroke="var(--ink)" stroke-dasharray="2 3"/><circle cx="${px}" cy="${py}" r="4.5" fill="var(--ink)"/>`;
  s+=`<text x="${Math.min(Math.max(px+(Math.cos(tk)>=0?9:-9),30),270)}" y="${Math.max(py-6,12)}" font-size="11" fill="var(--ink)" text-anchor="${Math.cos(tk)>=0?"start":"end"}">${A.takeoff}°</text>`;
  s+=`<text x="${cx+3}" y="${150-Rr*2/3+11}" font-size="8.5" fill="var(--muted)">−10 dB</text><text x="${cx+3}" y="${150-Rr/3+11}" font-size="8.5" fill="var(--muted)">−20 dB</text><text x="150" y="169" font-size="9" text-anchor="middle" fill="var(--muted)">พื้นดิน</text>`;
  $("polEl").innerHTML=s;
  let z=[1,2/3,1/3].map((k,i)=>`<circle cx="150" cy="150" r="${Rr*k}" fill="none" stroke="var(--line)" ${i?'stroke-dasharray="3 3"':'stroke-width="1.4"'}/>`).join("");
  for(let a=0;a<180;a+=30){const t=a*Math.PI/180;z+=`<line x1="${150-Rr*Math.cos(t)}" y1="${150+Rr*Math.sin(t)}" x2="${150+Rr*Math.cos(t)}" y2="${150-Rr*Math.sin(t)}" stroke="var(--line)"/>`;}
  d="";A.azim.forEach((v,i)=>{const t=i*3*Math.PI/180,r=pr(v)*Rr;d+=(i?"L":"M")+(150+r*Math.cos(t)).toFixed(1)+" "+(150-r*Math.sin(t)).toFixed(1);});
  z+=`<path d="${d}Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
  z+=S.type==="vert"?`<circle cx="150" cy="150" r="4.5" fill="var(--ink)"/>`:`<line x1="${150-Rr*.28}" y1="150" x2="${150+Rr*.28}" y2="150" stroke="var(--brass)" stroke-width="4" stroke-linecap="round"/>`;
  z+=`<text x="${150+3}" y="${150-Rr*2/3+11}" font-size="8.5" fill="var(--muted)">−10 dB</text><text x="${150+3}" y="${150-Rr/3+11}" font-size="8.5" fill="var(--muted)">−20 dB</text>`;
  $("polAz").innerHTML=z;
  $("patMeta").innerHTML=`<dt>มุมยกสูงสุด (takeoff)${ib("takeoff")}</dt><dd>${A.takeoff}°</dd><dt>ความกว้างลำ −3 dB (แนวตั้ง)${ib("beamwidth")}</dt><dd>≈ ${A.bw}°</dd><dt>เกนสูงสุดโดยประมาณ${ib("gain")}</dt><dd>${A.gain.toFixed(1)} dBi</dd>`;
}
let smithReady=false;
const gOf=f=>AntennaRF.gamma(AntennaRF.zAt(MD,f),S.z0);
const inOf=f=>{const gL=gOf(f);return {gL,...AntennaRF.feedIn(gL,f,AntennaRF.CABLES[S.cable],S.len)};};
const mag=g=>Math.hypot(g[0],g[1]);
function renderSmith(){
  const cx=150,cy=150,R=130,f0=S.f;
  if(!smithReady){
    let s='<defs><clipPath id="smClip"><circle cx="150" cy="150" r="130"/></clipPath></defs><g clip-path="url(#smClip)" fill="none" stroke="var(--line)">';
    [.2,.5,1,2,5].forEach(r=>{s+=`<circle cx="${cx+R*r/(1+r)}" cy="${cy}" r="${R/(1+r)}"/>`;});
    [.2,.5,1,2,5].forEach(x=>{s+=`<circle cx="${cx+R}" cy="${cy-R/x}" r="${R/x}"/><circle cx="${cx+R}" cy="${cy+R/x}" r="${R/x}"/>`;});
    s+=`<line x1="20" y1="150" x2="280" y2="150"/></g><circle cx="150" cy="150" r="130" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`;
    s+=`<circle cx="150" cy="150" r="${R/3}" fill="none" stroke="var(--accent)" stroke-dasharray="4 3" stroke-opacity=".7"/>`;
    [.2,.5,1,2,5].forEach(r=>{s+=`<text x="${cx+R*(r-1)/(r+1)+2}" y="${cy+10}" font-size="8" fill="var(--muted)">${r}</text>`;});
    s+=`<text x="${cx-R/3+3}" y="${cy-R/3+14}" font-size="8" fill="var(--accent)">SWR 2</text><g id="smDyn"></g>`;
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
  $("smMeta").innerHTML=`<dt>อิมพีแดนซ์ที่เครื่องส่ง${ib("impedance")}</dt><dd>${zs[0].toFixed(1)} ${zs[1]<0?"−":"+"} j${Math.abs(zs[1]).toFixed(1)} Ω</dd><dt>SWR ที่ปลายสายอากาศ${ib("swr")}</dt><dd>${sf(swA)}</dd><dt>SWR ที่เครื่องส่ง</dt><dd>${sf(swT)}</dd><dt>Return loss (เครื่องส่ง)${ib("rl")}</dt><dd>${(-20*Math.log10(Math.max(mag(o.g),1e-4))).toFixed(1)} dB</dd><dt>สูญเสียในสายรวม${ib("feedloss")}</dt><dd>${o.loss.toFixed(2)} dB</dd><dt>แบนด์วิดท์ SWR ≤ 2 (ที่สายอากาศ)${ib("bandwidth")}</dt><dd>${bw?((bw.hi-bw.lo)*1000).toFixed(0)+" kHz ("+((bw.hi-bw.lo)/f0*100).toFixed(1)+"%)":"ไม่ถึง (ต้องแมตช์เพิ่ม)"}</dd>`;
}
function renderSwr(){
  const W=640,Ht=250,l=44,r=14,t=14,b=34,w=W-l-r,h=Ht-t-b,f0=S.f,span=.06,fmin=f0*(1-span),fmax=f0*(1+span);
  const X=f=>l+(f-fmin)/(fmax-fmin)*w,Y=v=>t+(1-(Math.min(Math.max(v,1),5)-1)/4)*h;
  let s="";const bw=AntennaRF.bandwidth(MD,S.z0);
  if(bw)s+=`<rect x="${X(Math.max(bw.lo,fmin))}" y="${t}" width="${X(Math.min(bw.hi,fmax))-X(Math.max(bw.lo,fmin))}" height="${h}" fill="var(--accent)" opacity=".13"/>`;
  [1,2,3,4,5].forEach(v=>{s+=`<line x1="${l}" y1="${Y(v)}" x2="${W-r}" y2="${Y(v)}" stroke="${v===2?"var(--accent)":"var(--line)"}" ${v===2?'stroke-dasharray="5 4"':""}/><text x="${l-8}" y="${Y(v)+4}" font-size="11" fill="var(--muted)" text-anchor="end">${v===5?"≥5":v}</text>`;});
  [-6,-3,0,3,6].forEach(p=>{const f=f0*(1+p/100);s+=`<line x1="${X(f)}" y1="${t+h}" x2="${X(f)}" y2="${t+h+5}" stroke="var(--muted)"/><text x="${X(f)}" y="${t+h+19}" font-size="11" fill="var(--muted)" text-anchor="middle">${f.toFixed(3)}</text>`;});
  s+=`<text x="${l}" y="${Ht-3}" font-size="10" fill="var(--muted)">MHz</text><text x="12" y="${t+h/2}" font-size="11" fill="var(--muted)" transform="rotate(-90 12 ${t+h/2})" text-anchor="middle">SWR</text>`;
  const N=160,hasLine=S.cable&&S.len>0;let da="",dt="";
  for(let i=0;i<=N;i++){const f=fmin+(fmax-fmin)*i/N,o=inOf(f),c=i?"L":"M";
    da+=c+X(f).toFixed(1)+" "+Y(AntennaRF.swrOf(o.gL)).toFixed(1);dt+=c+X(f).toFixed(1)+" "+Y(AntennaRF.swrOf(o.g)).toFixed(1);}
  s+=`<path d="${da}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>`;
  if(hasLine)s+=`<path d="${dt}" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="5 3" stroke-linejoin="round"/>`;
  const fs=f0*(1+sweepPct/100),o=inOf(fs),xs=X(fs);
  s+=`<line x1="${xs}" y1="${t}" x2="${xs}" y2="${t+h}" stroke="var(--ink)" stroke-opacity=".45"/><circle cx="${xs}" cy="${Y(AntennaRF.swrOf(o.gL))}" r="4.5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>`;
  if(hasLine)s+=`<circle cx="${xs}" cy="${Y(AntennaRF.swrOf(o.g))}" r="4.5" fill="var(--ink)" stroke="#fff" stroke-width="1.5"/>`;
  s+=`<g font-size="11" fill="var(--ink)"><line x1="${l+w*.3}" y1="${t+8}" x2="${l+w*.3+22}" y2="${t+8}" stroke="var(--accent)" stroke-width="2.4"/><text x="${l+w*.3+28}" y="${t+12}">ที่สายอากาศ</text>${hasLine?`<line x1="${l+w*.3+104}" y1="${t+8}" x2="${l+w*.3+126}" y2="${t+8}" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="5 3"/><text x="${l+w*.3+132}" y="${t+12}">ที่เครื่องส่ง</text>`:""}</g>`;
  $("swrChart").innerHTML=s;
}

/* ---------- loop ---------- */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);
const tmp=new THREE.Vector3();
function frame(t){
  requestAnimationFrame(frame);
  controls.update();
  pulses.forEach((m,i)=>{const p=reduce?(i+.5)/3:((t*.00016)+i/3)%1;m.scale.setScalar(E*(.25+1.9*p));m.material.opacity=.32*(1-p);});
  const w=stage.clientWidth,h=stage.clientHeight;
  labels.forEach(l=>{tmp.copy(l.p).project(camera);if(tmp.z>1||(l.lobe&&!showLobe)){l.el.style.display="none";return;}l.el.style.display="";
    l.el.style.left=((tmp.x*.5+.5)*w)+"px";l.el.style.top=((-tmp.y*.5+.5)*h)+"px";});
  renderer.render(scene,camera);
}
resize();update();requestAnimationFrame(frame);
})();

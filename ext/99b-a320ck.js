/* ===== A320 조종석 실내: 에어버스 색·패널·푸시버튼·조명 =====
 - 색: 에어버스 블루그레이 패널(계기판·페데스탈·옆 콘솔), 밝은 회색 벽·천장, 짙은 회색 글레어실드. (재질 색만 바꿈)
 - 계기판 그림(pan 텍스처)을 다시 그림: 패널 이음선·Dzus 나사, 흰 글씨 그룹 테두리(AUTO BRK / AUTO FLT / EXT LT / TRIM 등),
   버튼 자리 홈. 버튼 위치·클릭(레이캐스트)은 그대로.
 - 버튼: 에어버스 푸시버튼처럼 버튼 면에 흰 글씨 + 켜지면 아래 "ON" 막대가 녹색으로 켜짐(버튼 전체가 초록으로 빛나던 방식 대신).
 - 조명: 주황 LED 줄 조명은 숨기고(삭제 아님) 실제 A320 처럼
   · 낮: 패널은 자연광 그대로, 글씨는 인쇄된 흰색
   · 해질녘/밤: 패널 바탕은 어둡게, 글씨(일체형 조명)는 따뜻한 흰빛으로 빛남, 글레어실드 아래 플러드 조명·페데스탈 조명은 따뜻한 흰색.
 - 99-a320 의 표시기 띠는 새 패널 그림과 겹치므로 숨김.
 ?noa320ck 로 끄기. */
(function(){'use strict';
if(/[?&]noa320ck/.test(location.search)||typeof ckUpdate!=='function')return;
const FONT='"Arial Narrow","Helvetica Neue",Arial,sans-serif',WH='#f3f1ea';
const W=2048,H=512,X=x=>(x+1.2)/2.4*W,Y=y=>(.3-y)/.6*H,SX=v=>v/2.4*W,SY=v=>v/.6*H;
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
/* ---------- 패널 그림 ---------- */
// 그룹 테두리: 흰 선 + 제목(가운데 위, 선을 끊고)
const GROUPS=[
 {t:'AUTO BRK',x0:-1.165,x1:-.905,y0:-.305,y1:-.24},
 {t:'ENG / SYS',x0:-1.165,x1:-.89,y0:-.232,y1:-.104},
 {t:'AUTO FLT',x0:-.755,x1:-.425,y0:-.232,y1:-.104},
 {t:'EXT LT',x0:-.886,x1:-.49,y0:-.305,y1:-.245},
 {t:'ENG MASTER',x0:-.215,x1:.215,y0:-.29,y1:-.096},
 {t:'BRK / SPLR',x0:.235,x1:.44,y0:-.236,y1:-.104},
 {t:'TRIM / WIPER',x0:.235,x1:.44,y0:-.31,y1:-.245},
 {t:'LDG GEAR',x0:.545,x1:.755,y0:-.285,y1:-.096},
 {t:'BRK & N/W',x0:.96,x1:1.11,y0:-.225,y1:-.096},
 {t:'CLOCK',x0:-.42,x1:-.325,y0:-.255,y1:-.145},
 {t:'STBY',x0:-.33,x1:-.23,y0:-.255,y1:-.145}];
function paintPan(g,legend){
 if(!legend){
  let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#74828d');gr.addColorStop(.55,'#6a7883');gr.addColorStop(1,'#5f6c76');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // 미세 질감(분체 도장)
  for(let i=0;i<16000;i++){const a=Math.random();g.fillStyle=a<.5?'rgba(255,255,255,'+(.012+Math.random()*.03)+')':'rgba(0,0,0,'+(.015+Math.random()*.04)+')';g.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*1.6,1+Math.random()*1.6)}
  // 윗부분(글레어실드 앞면) 짙은 회색
  gr=g.createLinearGradient(0,0,0,Y(.155));gr.addColorStop(0,'#2c3236');gr.addColorStop(1,'#3a4146');g.fillStyle=gr;g.fillRect(0,0,W,Y(.155));
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,Y(.155),W,3);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,Y(.155)+3,W,2);
  // 표시기 줄: 살짝 들어간 판
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,Y(.15),W,Y(-.1)-Y(.15));g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,Y(-.1),W,2);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,Y(-.1)+2,W,2);
  // 패널 이음선(조종사 / 중앙 / 부조종사 패널)
  for(const x of[-.735,-.445,.225,.765]){g.fillStyle='rgba(0,0,0,.42)';g.fillRect(X(x)-1.5,Y(-.1),3,H);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(X(x)+1.5,Y(-.1),1.5,H)}
  // Dzus 나사
  const dz=(x,y)=>{const r=g.createRadialGradient(x-1.5,y-1.5,.5,x,y,6);r.addColorStop(0,'#b9c2c8');r.addColorStop(1,'#48525a');g.fillStyle=r;g.beginPath();g.arc(x,y,5.5,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.4;g.beginPath();g.moveTo(x-4,y+1.5);g.lineTo(x+4,y-1.5);g.stroke()};
  for(const x of[-1.19,-.75,-.72,-.46,-.43,.21,.24,.75,.78,1.19])for(const y of[-.115,-.29])dz(X(x),Y(y));
  for(let x=-1.15;x<1.2;x+=.23)dz(X(x),Y(.165));
  // 버튼 자리 홈
  for(const[bx,by,,k]of CKB){const wd=k==='gr'||k==='fl'||k==='sb',ro=k==='mt'||k==='vw'||k==='dim',w=SX(wd?.058:.052),h=SY(.046),x=X(bx)-w/2,y=Y(by)-h/2;
   g.fillStyle='#14181b';if(ro){g.beginPath();g.arc(X(bx),Y(by),SX(.027),0,7);g.fill()}else{rr(g,x,y,w,h,3);g.fill()}
   g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=1.2;if(ro){g.beginPath();g.arc(X(bx),Y(by),SX(.027)+1,0,Math.PI)}else{g.beginPath();g.moveTo(x,y+h+1);g.lineTo(x+w,y+h+1)}g.stroke()}
  // 자동 브레이크 버튼(LO/MED/MAX), BRK & N/W 표시등 자리
  const pb=(cx,cy)=>{const w=SX(.056),h=SY(.042),x=X(cx)-w/2,y=Y(cy)-h/2;g.fillStyle='#121518';rr(g,x,y,w,h,3);g.fill();g.fillStyle='#1d2226';rr(g,x+3,y+3,w-6,h-6,2);g.fill()};
  [-1.1,-1.03,-.96].forEach(x=>pb(x,-.27));[[1.0,-.13],[1.07,-.13],[1.0,-.193],[1.07,-.193]].forEach(a=>pb(a[0],a[1]));
  // 착륙장치 패널 바탕
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(X(.555),Y(-.1),SX(.19),SY(.178));
  g.fillStyle='#101315';g.fillRect(X(.65)-9,Y(-.15),18,Y(-.262)-Y(-.15));
  for(const x of[.6,.65,.7]){g.fillStyle='#111416';g.beginPath();g.arc(X(x),Y(-.12),20,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.5;g.stroke()}
  // 엔진 마스터 패널 바탕
  g.fillStyle='rgba(0,0,0,.16)';g.fillRect(X(-.205),Y(-.09),SX(.41),SY(.19));
  for(const x of[-.13,0,.13]){g.fillStyle='#121518';g.fillRect(X(x)-SX(.03),Y(-.19),SX(.06),SY(.075))}
  // 시계·대기계기 테 자리
  for(const x of[-.37,-.28]){g.fillStyle='#0c0e10';g.beginPath();g.arc(X(x),Y(-.2),SX(.045)+9,0,7);g.fill()}
  {const x=X(-.37),y=Y(-.2),r=SX(.045);g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle='#101214';g.fillRect(x-r,y-r,2*r,2*r);
   g.strokeStyle='#eceae2';for(let i=0;i<60;i++){const a=i*Math.PI/30,l=i%5?4:9;g.lineWidth=i%5?1.2:2.4;g.beginPath();g.moveTo(x+Math.cos(a)*(r-2-l),y+Math.sin(a)*(r-2-l));g.lineTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2));g.stroke()}
   g.fillStyle='#eceae2';g.font='600 13px '+FONT;g.textAlign='center';g.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6-Math.PI/2;g.fillText(String(i*5%60||60),x+Math.cos(a)*(r-20),y+Math.sin(a)*(r-20))}
   g.fillStyle='#050607';g.fillRect(x-22,y+8,44,16);g.fillStyle='#3cff7a';g.font='600 12px '+FONT;g.fillText('12:00',x,y+16);
   g.strokeStyle='#eceae2';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.55,y-r*.5);g.stroke();g.restore()}
  {const x=X(-.28),y=Y(-.2),r=SX(.045);g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle='#2f7fd0';g.fillRect(x-r,y-r,2*r,r);g.fillStyle='#7a4a22';g.fillRect(x-r,y,2*r,r);
   g.fillStyle='#fff';g.fillRect(x-r,y-1,2*r,2);for(const k of[-2,-1,1,2]){const w=k%2?14:24;g.fillRect(x-w/2,y-k*9-.8,w,1.6)}
   g.fillStyle='#ffd400';g.fillRect(x-r*.62,y-2,r*.38,4);g.fillRect(x+r*.24,y-2,r*.38,4);g.fillRect(x-2,y-2,4,4);g.restore();
   g.strokeStyle='#c9cdd0';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}}
 // ---- 글씨(인쇄 흰 글씨 = 밤에는 일체형 조명) ----
 g.fillStyle=WH;g.strokeStyle=legend?'rgba(255,244,226,.9)':'rgba(243,241,234,.75)';g.textAlign='center';g.textBaseline='middle';
 for(const G of GROUPS){const x0=X(G.x0),x1=X(G.x1),y0=Y(G.y1),y1=Y(G.y0);g.font='600 15px '+FONT;const tw=g.measureText(G.t).width+12,cx=(x0+x1)/2;
  g.lineWidth=1.6;g.beginPath();g.moveTo(cx-tw/2,y0);g.lineTo(x0+6,y0);g.arcTo(x0,y0,x0,y0+6,6);g.lineTo(x0,y1-6);g.arcTo(x0,y1,x0+6,y1,6);g.lineTo(x1-6,y1);g.arcTo(x1,y1,x1,y1-6,6);g.lineTo(x1,y0+6);g.arcTo(x1,y0,x1-6,y0,6);g.lineTo(cx+tw/2,y0);g.stroke();
  g.fillText(G.t,cx,y0)}
 g.font='600 13px '+FONT;
 [['LO',-1.1],['MED',-1.03],['MAX',-.96]].forEach(a=>g.fillText(a[0],X(a[1]),Y(-.27)-SY(.012)));
 [['SKID',1.0,-.13],['N/W',1.07,-.13],['AUTO',1.0,-.193],['BRK',1.07,-.193]].forEach(a=>g.fillText(a[0],X(a[1]),Y(a[2])-SY(.012)));
 [['ENG 1',-.13],['ENG 2',0],['FUEL SYS',.13]].forEach(a=>g.fillText(a[0],X(a[1]),Y(-.115)));
 g.font='600 11px '+FONT;[-.13,0,.13].forEach(x=>{g.fillText('ON',X(x),Y(-.2)-4);g.fillText('OFF',X(x),Y(-.25)+6)});
 g.fillText('UP',X(.585),Y(-.17));g.fillText('DN',X(.585),Y(-.25));
 [['LEFT',.6],['NOSE',.65],['RIGHT',.7]].forEach(a=>g.fillText(a[0],X(a[1]),Y(-.152)));
 g.font='600 10px '+FONT;g.fillText('LOUD SPKR',X(-.82),Y(-.125));g.fillText('PNL FLOOD',X(.86),Y(-.125))}
/* ---------- 푸시버튼 글씨 아틀라스 ---------- */
const CW=128,CHh=112;let ATL=null;
function atlas(){if(ATL)return ATL;const n=CKB.length,cols=8,rows=Math.ceil(n/cols),c=document.createElement('canvas');c.width=cols*CW;c.height=rows*CHh;const g=c.getContext('2d');
 g.textAlign='center';g.textBaseline='middle';
 CKB.forEach(([, ,l],i)=>{const x=(i%cols)*CW,y=Math.floor(i/cols)*CHh;g.fillStyle='rgba(255,250,240,.96)';let f=38;g.font='600 '+f+'px '+FONT;while(g.measureText(l).width>CW-14&&f>18){f-=2;g.font='600 '+f+'px '+FONT}
  g.fillText(l,x+CW/2,y+40);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.strokeRect(x+18,y+72,CW-36,26)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=typeof MAXA!=='undefined'?MAXA:8;ATL={t,cols,rows};return ATL}
/* ---------- 적용 ---------- */
const ST={done:null,lg:null,bars:[],leg:[]};
const COL={0x1d2226:0x7a848b,0x2a3138:0x66747f,0x20262b:0x2e353a,0x353a40:0x59646d};
function apply(){const c=CK;if(!c||!c.G||!c.PG||!c.pan)return;if(ST.done===c)return;ST.done=c;ST.bars=[];ST.leg=[];ST.mats=[];ST.ws=null;
 const KT=CKT;
 // 1) 패널 그림
 {const g=KT.pan.g;g.save();g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);paintPan(g,false);g.restore();KT.pan.t.needsUpdate=true}
 // 일체형 조명(글씨만): 가산 합성 판
 {const cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.shadowColor='rgba(255,236,200,.9)';g.shadowBlur=6;paintPan(g,true);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=typeof MAXA!=='undefined'?MAXA:8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:t,color:0xffe9c8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.z=.0062;m.renderOrder=6;c.PG.add(m);ST.lg=m}
 // 기존 패널 번짐(주황 블룸)·99-a320 띠 숨김
 if(c.BLM&&c.BLM[1])c.BLM[1].visible=false;if(c.BLM&&c.BLM[0])c.BLM[0].material.color.setHex(0xffe6c0);
 c.PG.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(o.isMesh&&p&&Math.abs(p.width-2.26)<.001&&Math.abs(p.height-.26)<.001)o.visible=false});
 // 2) 재질 색(에어버스 팔레트)
 const CT=typeof ckShellTex==='function'?ckShellTex():null,seen=new Set();
 c.G.traverse(o=>{if(!o.isMesh||!o.material||seen.has(o.material))return;const m=o.material;seen.add(m);if(!m.isMeshStandardMaterial)return;
  if(CT&&m.map===CT.wall){m.color.setRGB(2.05,2.08,2.1);ST.mats.push({m,c:m.color.clone()});return}if(CT&&m.map===CT.ceil){m.color.setRGB(1.95,1.97,2.0);ST.mats.push({m,c:m.color.clone()});return}if(CT&&m.map===CT.carpet){m.color.setRGB(1.05,1.12,1.3);return}
  if(m.map)return;const h=m.color.getHex();if(COL[h]!==undefined){m.color.setHex(COL[h]);ST.mats.push({m,c:m.color.clone()})}});
 // 앞유리 와이퍼 자국 판: 밤에는 거의 안 보이게
 c.G.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(o.isMesh&&p&&Math.abs(p.width-2.4)<.001&&Math.abs(p.height-.8)<.001&&o.material.transparent)ST.ws=o.material});
 // 3) 푸시버튼: 짙은 회색 몸체 + 흰 글씨 + ON 막대
 const A=atlas();
 c.BT.forEach((b,i)=>{b.mt.color.setHex(0x2a2f33);b.mt.roughness=.55;b.mt.metalness=.15;
  const u0=(i%A.cols)/A.cols,v1=1-Math.floor(i/A.cols)/A.rows,u1=u0+1/A.cols,v0=v1-1/A.rows;
  const gq=new THREE.PlaneGeometry(.04,.034),uv=gq.attributes.uv;for(let k=0;k<uv.count;k++){uv.setXY(k,uv.getX(k)?u1:u0,uv.getY(k)?v1:v0)}
  const lm=new THREE.MeshBasicMaterial({map:A.t,transparent:true,depthWrite:false,toneMapped:false,color:0xd8d6cf});const lp=new THREE.Mesh(gq,lm);lp.position.z=.0106;lp.renderOrder=7;b.cap.add(lp);ST.leg.push(lm);
  const bm=new THREE.MeshBasicMaterial({color:0x0c1a10,toneMapped:false});const bar=new THREE.Mesh(new THREE.PlaneGeometry(.02,.0055),bm);bar.position.set(0,-.0105,.0108);bar.renderOrder=8;b.cap.add(bar);ST.bars.push({b,bm})});
 // 4) 조명: 주황 LED 줄 숨김, 번짐·광원은 따뜻한 흰색
 const strSet=new Set(c.STR||[]);c.G.traverse(o=>{if(o.isMesh&&strSet.has(o.material))o.visible=false});
 (c.SPL||[]).forEach(m=>m.color.setHex(0xffe2b8));
 (c.SLT||[]).forEach((s,i,a)=>{s.l.color.setHex(0xffe6c4);s.i=s.i.map(v=>v*(i===a.length-1?.45:1.15))});
 // 추력 레버·플랩·스피드브레이크 손잡이: 짙은 회색(실기처럼), 금속 축은 그대로
 {const hm=new THREE.MeshStandardMaterial({color:0x23282c,roughness:.5,metalness:.25});
  [...(c.TL||[]),c.FL].forEach(l=>l&&l.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&o.material.metalness<.5&&o.material.color.getHex()!==0x08090b)o.material=hm}))}

 // 5) 착륙장치 표시등 위치(새 테두리 안), 전원 꺼짐 덮개·표시기 번짐을 새 표시기 자리로
 (c.GL||[]).forEach(m=>m.position.y=-.12);
 const NX={'-0.9':-.95,'-0.5':-.72,'0.5':.72,'0.9':.95},key=x=>String(Math.round(x*10)/10);
 if(c.PWO){c.PWO.slice(0,6).forEach((m,i)=>{if(m.parent!==c.PG)return;const p=m.geometry.parameters,sp=[[-.95,.025,.19],[-.72,.025,.19],[0,.025,.426,.19],[.72,.025,.19],[.95,.025,.19],[-.535,.06,.11]][i];m.position.x=sp[0];m.position.y=sp[1];m.scale.set(sp[2]/p.width,(sp[3]||sp[2])/p.height,1)})}
 {const gs=new Set(c.GLW||[]);c.PG.children.forEach(o=>{if(o.isMesh&&gs.has(o.material)&&Math.abs(o.position.y-.025)<.001){const n=NX[key(o.position.x)];if(n!==undefined)o.position.x=n}})}
 // 6) 오버헤드 패널: 앞유리 윗선 바로 위에서 시작해 머리 위로 15° 올라가는 실제 배치(천장 위로 숨던 문제 수정)
 c.G.children.forEach(o=>{if(o.isGroup&&o!==c.PG&&Math.abs(o.rotation.x-1.133)<.01&&Math.abs(o.position.y-.89)<.01)o.visible=false;
  const p=o.geometry&&o.geometry.parameters;if(o.isMesh&&p&&Math.abs(p.width-2.4)<.001&&Math.abs(p.height-.22)<.001&&Math.abs(o.position.z+.99)<.01)o.visible=false});
 ST.og=c.OG;poseOG();
 // 코어가 자리를 채우지 않은 인스턴스(단위 행렬 그대로 = 1m 상자)가 패널 한가운데 보이던 문제 → 개수 0
 {const m4=new THREE.Matrix4(),I=new THREE.Matrix4();c.OG.children.forEach(o=>{if(o.isInstancedMesh&&o.count>0){o.getMatrixAt(0,m4);if(m4.equals(I))o.count=0}})}
 {const wm=new THREE.MeshStandardMaterial({color:0x7a848b,roughness:.85}),fm=new THREE.MeshStandardMaterial({color:0x8c959b,roughness:.8});
  // 앞유리 위 벽(유리 위쪽 띠를 막음) + 오버헤드 앞 덮개
  const w=new THREE.Mesh(new THREE.BoxGeometry(2.5,.36,.03),wm);w.position.set(0,.96,-1.70);c.G.add(w);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(2.1,.03,.2),fm);fr.position.set(0,.79,-1.66);fr.rotation.x=.2;c.G.add(fr);
  // 오버헤드 테두리(옆·뒤)
  const og=new THREE.Group();og.position.copy(c.OG.position);og.rotation.copy(c.OG.rotation);c.G.add(og);
  const sx=OGS*1.9/2,sy=OGS*.475/2;[[0,sy+.015,2*sx+.06,.03],[0,-sy-.015,2*sx+.06,.03],[-sx-.015,0,.03,2*sy],[sx+.015,0,.03,2*sy]].forEach(a=>{const b=new THREE.Mesh(new THREE.BoxGeometry(a[2],a[3],.05),fm);b.position.set(a[0],a[1],-.012);og.add(b)});
  const back=new THREE.Mesh(new THREE.BoxGeometry(2*sx+.06,2*sy+.06,.02),wm);back.position.z=-.035;og.add(back)}
 // 7) 오버헤드 그림을 에어버스 블루그레이 바탕으로 다시 그림(스위치 위치 그대로)
 try{if(typeof ovhBase==='function'&&CKT.ovh){const g=CKT.ovh.g;g.save();AIRBG=1;ovhBase(g,1024,256);AIRBG=0;g.restore();CKT.ovh.t.needsUpdate=true;if(typeof ovhDyn==='function')try{ovhDyn(true)}catch(e){}}}catch(e){AIRBG=0;console.warn('[a320ck] ovh',e)}
 console.info('[a320ck] 에어버스 조종석 적용')}
// 오버헤드 위치: 앞 가장자리 (y .81, z -1.61), 뒤로 15° 올라감. 앞(아래) 방향으로 기울어 조종사를 향함
const OGS=1.05,OGA=1.309;
function poseOG(){const o=ST.og;if(!o)return;o.userData.ovFix=1;const half=.475*OGS/2;o.scale.setScalar(OGS);o.rotation.set(OGA,0,0);o.position.set(0,.81+half*Math.cos(OGA),-1.61+half*Math.sin(OGA))}
// 오버헤드 바탕(ovhBase 첫 fillRect)만 에어버스 색으로
let AIRBG=0;
if(typeof ovhBase==='function'){const _ob=ovhBase;ovhBase=function(g,w,h){if(!AIRBG)return _ob(g,w,h);const fr=g.fillRect;let n=0;
 g.fillRect=function(x,y,ww,hh){if(n++===0){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#74828d');gr.addColorStop(1,'#66737d');g.fillStyle=gr;return fr.call(g,x,y,ww,hh)}return fr.call(g,x,y,ww,hh)};
 try{return _ob(g,w,h)}finally{delete g.fillRect}}}
// 매 프레임 꺼야 하는 것(코어가 다시 켜거나 99-a320 이 나중에 다는 것)
const OLDK=()=>new Set([CKT.pfd.t,CKT.nd.t,CKT.eic.t,CKT.nd2.t,CKT.pfd2.t,CKT.lcd&&CKT.lcd.t].filter(Boolean));let kf=0;
let HID=[],HIDC=null;
function keep(){const c=CK;for(const o of HID)o.visible=false;if(++kf%15&&HIDC===c)return;HIDC=c;const old=OLDK();HID=[];c.PG.children.forEach(o=>{if(!o.isMesh)return;const p=o.geometry&&o.geometry.parameters;
 if(old.has(o.material.map)||(p&&Math.abs(p.width-2.26)<.001&&Math.abs(p.height-.26)<.001)){o.visible=false;HID.push(o)}});
 if(c.OG&&(c.OG.position.y>1.0||Math.abs(c.OG.rotation.x-OGA)>.01)){ST.og=c.OG;poseOG()}}
const _u=ckUpdate;
ckUpdate=function(dt,fr){_u(dt,fr);try{if(typeof CK==='undefined'||!CK||!CK.G||!CK.G.visible)return;apply();
 const br=typeof CKBR==='number'?CKBR:1,pw=typeof PWR!=='undefined'&&PWR&&PWR.ok?1:0,td=typeof tod==='number'?tod:0;
 // 패널 바탕: 낮엔 그대로, 밤엔 어둡게(색 틴트 없이)
 keep();
 {const mk=[1,.72,.36][td];for(const o of ST.mats)o.m.color.copy(o.c).multiplyScalar(mk);if(ST.ws)ST.ws.opacity=[1,.55,.2][td]}
 const pk=[1,.5,.15][td];CK.pan.material.color.setRGB(pk,pk,pk*1.02);
 if(CK.OG&&CK.OG.material)CK.OG.material.color.setScalar([.95,.5,.16][td]*Math.min(1.2,br));
 if(ST.lg)ST.lg.material.opacity=[0,.5,.95][td]*pw*Math.min(1.3,br);
 const lk=[.86,.8,.95][td]*(pw?1:.35);for(const m of ST.leg)m.color.setRGB(lk,lk*.98,lk*.93);
 for(const o of ST.bars){const on=o.b.g?o.b.g():0;o.b.mt.emissive.setHex(0);o.bm.color.setHex(on&&pw?0x3cff7a:0x0c1a10)}}
 catch(e){if(!ST.err){ST.err=1;console.warn('[a320ck]',e)}}};
window.A320CK=ST;
})();

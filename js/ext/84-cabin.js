/* ===== 여객 객실(실내) + 객실 시점 =====
 - 동체(fus) 안에 객실을 만든다: 바닥 카펫·통로, 곡면 측벽(창 구멍), 창 리빌(터널)·안쪽 유리·창 가리개, 머리 위 짐칸, 승객 서비스 패널(독서등),
   천장·간접 조명 띠, 앞/뒤 칸막이(화장실·갤리 문), 좌석(비즈니스+이코노미, 인스턴싱), 좌석 등 화면, 승객(앉은 자세로 구운 3D 사람, 인스턴싱).
 - 동체 반경(acRad)과 창 위치(z −6~6.5, 높이 .43)는 기존 기체 코드와 같은 식을 써서 맞춘다. 기체 크기(TY.s)에 따라 좌석 배치(2-4-2 / 3-3 …)를 고른다.
 - 승객 수: 탑승 완료 st.pax, 탑승 중이면 예약 인원 × 진행률. 자유 비행(승객 없음)이면 빈 객실.
 - 객실 시점(툴바 '객실' 버튼): 창가석 → 통로(앞에서 뒤로) → 끔. 끌어서 둘러보기. 이 시점에서만 객실을 그리고, 바깥 창 그림(가짜 실내 텍스처)은 숨겨 실제 바깥이 보이게.
 - 기존 코드는 수정하지 않는다(build·camU 를 감싸기만). ?nocabin 으로 끄기. */
(function(){
if(/[?&]nocabin/.test(location.search)||typeof build!=='function'||typeof camU!=='function'||typeof acRad!=='function')return;
const CV=window.CABV={on:0,seat:0,G:null,fus:null,ly:0,lp:0,pax:-1,n:{}};
const L=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler();
const UL={value:.3},UD={value:.38},PT={value:0},PTU={value:0};// PT: 승객 애니메이션 시간, PTU: 난기류 세기
let STRIPM=[];// 객실 조명(자체 발광 비율)
/* ---------- 재질 ---------- */
function cabMat(o,extra){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0,fog:false},o));
 m.onBeforeCompile=sh=>{sh.uniforms.uCabL=UL;sh.uniforms.uCabD=UD;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCabL;uniform float uCabD;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uCabL;')
  // 바깥 해·하늘빛은 동체에 가려 일부만 들어옴(객실 안은 객실 조명 위주)
  .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=uCabD;reflectedLight.indirectDiffuse*=uCabD;reflectedLight.directSpecular*=uCabD;reflectedLight.indirectSpecular*=uCabD;\n#include <aomap_fragment>');if(extra)extra(sh)};
 m.customProgramCacheKey=()=>'cab'+(extra?extra.k||'x':'');return m}
const tex=(w,h,fn,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rx)t.repeat.set(rx,ry||1);return t};
const rnd=(a,b)=>a+Math.random()*(b-a);
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(255,255,255,${rnd(.01,a)})`:`rgba(0,0,0,${rnd(.01,a*1.5)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.5),rnd(1,2.5))}};
let TX=null;function texs(){if(TX)return TX;TX={
 carpet:tex(512,512,(g,w,h)=>{g.fillStyle='#34405a';g.fillRect(0,0,w,h);// 섞인 털(헤더) + 항공사 카펫 무늬(작은 마름모 + 점 줄)
  for(let i=0;i<60000;i++){const l=rnd(-30,30);g.fillStyle=`rgba(${70+l},${88+l},${120+l},.35)`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.5),rnd(1,2.5))}
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*64+(j%2?32:0),y=j*64+32;g.strokeStyle='rgba(170,190,225,.22)';g.lineWidth=2.5;g.beginPath();g.moveTo(x-9,y);g.lineTo(x,y-9);g.lineTo(x+9,y);g.lineTo(x,y+9);g.closePath();g.stroke();
   g.fillStyle='rgba(205,175,110,.35)';g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}
  for(let i=0;i<1500;i++){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},1,1),
 runner:tex(128,512,(g,w,h)=>{g.fillStyle='#283247';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const l=rnd(-25,25);g.fillStyle=`rgba(${60+l},${74+l},${104+l},.35)`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.5),rnd(1,2.5))}
  g.fillStyle='rgba(205,175,110,.45)';g.fillRect(10,0,3,h);g.fillRect(w-13,0,3,h);g.strokeStyle='rgba(170,190,225,.18)';g.lineWidth=2;for(let y=32;y<h;y+=64){g.beginPath();g.moveTo(w/2-14,y);g.lineTo(w/2,y-14);g.lineTo(w/2+14,y);g.lineTo(w/2,y+14);g.closePath();g.stroke()}}),
 grille:tex(256,64,(g,w,h)=>{g.fillStyle='#b9bec2';g.fillRect(0,0,w,h);noise(g,w,h,800,.04);g.fillStyle='#3a3f44';for(let x=8;x<w-8;x+=8)g.fillRect(x,18,4,30);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,w,2)}),
 fabric:tex(256,256,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);// 능직(사선 결) + 섞인 실 + 작은 무늬
  for(let y=0;y<h;y++)for(let x=0;x<w;x+=2){const t=((x>>1)+y)%4<2?0:1;g.fillStyle=t?'rgba(0,0,0,.07)':'rgba(255,255,255,.06)';g.fillRect(x,y,2,1)}
  for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.10)':'rgba(255,255,255,.12)';g.fillRect(rnd(0,w),rnd(0,h),rnd(2,6),1)}
  g.fillStyle='rgba(0,0,0,.09)';for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*64+(j%2?32:0)+16,y=j*64+32;g.fillRect(x-5,y-1,10,2);g.fillRect(x-1,y-5,2,10)}},4,4),
 lining:tex(256,256,(g,w,h)=>{g.fillStyle='#eef0ee';g.fillRect(0,0,w,h);noise(g,w,h,3500,.03);
  g.fillStyle='rgba(0,0,0,.016)';for(let i=-h;i<w;i+=4)g.fillRect(i,0,1,h);
  g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=2;g.beginPath();g.moveTo(0,1);g.lineTo(w,1);g.moveTo(1,0);g.lineTo(1,h);g.stroke();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(0,3.5);g.lineTo(w,3.5);g.moveTo(3.5,0);g.lineTo(3.5,h);g.stroke();
  },1,1),
 bin:tex(512,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f4f5f3');gr.addColorStop(1,'#dfe2e0');g.fillStyle=gr;g.fillRect(0,0,w,h);noise(g,w,h,2500,.03);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillStyle='#b9bfc3';g.fillRect(w/2-40,h-26,80,12);g.fillStyle='#8a9399';g.fillRect(w/2-34,h-23,68,6);
  g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,h-6,w,6)}),
 psu:tex(256,64,(g,w,h)=>{g.fillStyle='#e3e6e4';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,0,w,2);g.fillRect(0,h-2,w,2);
  for(const x of[38,88,138]){g.fillStyle='#c9cfd2';g.beginPath();g.arc(x,22,11,0,7);g.fill();g.fillStyle='#9ba3a8';g.beginPath();g.arc(x,22,5,0,7);g.fill();g.fillStyle='#fff8e2';g.beginPath();g.arc(x,46,6,0,7);g.fill()}
  g.fillStyle='#2b2f33';g.fillRect(180,12,56,40);g.fillStyle='#f4f4f4';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('NO SMOKING',208,28);g.fillText('FASTEN',208,40);g.fillText('SEAT BELT',208,49)}),
 wall:tex(512,256,(g,w,h)=>{g.fillStyle='#e9ebe8';g.fillRect(0,0,w,h);noise(g,w,h,6000,.03);
  // 화장실 문 2개 + 갤리 커튼 + 안내 화면
  const door=(x)=>{g.fillStyle='#dcdfdb';g.fillRect(x,40,120,216);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=3;g.strokeRect(x+1.5,41.5,117,213);g.fillStyle='#9aa2a7';g.fillRect(x+96,140,8,30);
   g.fillStyle='#283038';g.fillRect(x+30,60,60,22);g.fillStyle='#7cff9a';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('VACANT',x+60,76)};
  g.fillStyle='#38465a';g.fillRect(170,30,172,226);for(let x=170;x<342;x+=10){g.fillStyle=x%20?'rgba(255,255,255,.06)':'rgba(0,0,0,.12)';g.fillRect(x,30,5,226)}
  g.fillStyle='#0b0e12';g.fillRect(196,52,120,70);g.fillStyle='#14375a';g.fillRect(200,56,112,62);g.strokeStyle='#4fb3ff';g.lineWidth=2;g.beginPath();g.moveTo(208,106);g.quadraticCurveTo(250,62,302,72);g.stroke();g.fillStyle='#fff';g.font='bold 10px sans-serif';g.fillText('MOVING MAP',256,114)})};return TX}
/* ---------- 기하 보조 ---------- */
// 단면(profile) 을 z 방향으로 쓸어 만든 면. prof(z) → [[x,y],...] (미터)
function sweep(z0,z1,nz,prof,vScale){const pos=[],uv=[],ix=[];let np=0;
 for(let i=0;i<=nz;i++){const z=z0+(z1-z0)*i/nz,pr=prof(z);np=pr.length;let s=0;for(let j=0;j<np;j++){if(j)s+=Math.hypot(pr[j][0]-pr[j-1][0],pr[j][1]-pr[j-1][1]);pos.push(pr[j][0],pr[j][1],z);uv.push(s,z*(vScale||1))}}
 for(let i=0;i<nz;i++)for(let j=0;j<np-1;j++){const a=i*np+j,b=a+np;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function rb(w,h,d,r){r=Math.min(r,w/2-.001,h/2-.001);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
 const bv=Math.min(r*.7,d/2-.001),dp=Math.max(.001,d-2*bv),g=new THREE.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.8,bevelSegments:3,curveSegments:4});g.translate(0,0,-dp/2);return g}
// 여러 조각을 정점색과 함께 하나로
function merge(parts){const P=[],N=[],U=[],Cc=[];for(const [g0,col,m] of parts){const g=(g0.index?g0.toNonIndexed():g0.clone());if(m)g.applyMatrix4(m);if(!g.attributes.normal)g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(u?u.getX(i):0,u?u.getY(i):0);Cc.push(col.r,col.g,col.b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));return g}
const M4=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx||1,sy||1,sz||1));
const col=h=>new THREE.Color(h);
/* 좌석 하나(원점: 좌석 중앙 바닥, 승객은 −z 를 봄) */
function seatGeo(){const F=col(0xffffff),SH=col(0x9aa3aa),MT=col(0x5c646b),HR=col(0xf2f2ee);// F: 직물(재질 색이 곱해짐)
 return merge([
  [new THREE.BoxGeometry(.035,.36,.035),MT,M4(-.15,.2,-.16)],[new THREE.BoxGeometry(.035,.36,.035),MT,M4(.15,.2,-.16)],
  [new THREE.BoxGeometry(.035,.36,.035),MT,M4(-.15,.2,.16)],[new THREE.BoxGeometry(.035,.36,.035),MT,M4(.15,.2,.16)],
  [new THREE.BoxGeometry(.36,.03,.36),MT,M4(0,.36,0)],
  [rb(.45,.12,.48,.045),F,M4(0,.44,-.02)],
  [rb(.44,.74,.1,.05),F,M4(0,.86,.26,.2,0,0)],
  [rb(.45,.72,.035,.03),SH,M4(0,.85,.325,.2,0,0)],
  [rb(.32,.17,.02,.02),HR,M4(0,1.11,.25,.2,0,0)],
  [new THREE.BoxGeometry(.3,.02,.2),SH,M4(0,.86,.34,.2+Math.PI/2*0,0,0)]])}
function armGeo(){return merge([[rb(.05,.05,.42,.02),col(0x6d757c),M4(0,.64,.0)],[new THREE.BoxGeometry(.03,.26,.03),col(0x5c646b),M4(0,.5,.16)]])}
/* 좌석 v2(실제 이코노미 좌석처럼): 직물(방석·등판·머리받침) / 딱딱한 부분(등 덮개·트레이·주머니·프레임) / 머리받침 흰 커버 — 3개로 나눠 재질을 따로 */
function seatGeo2(){const SH=col(0xd5d9dc),SD=col(0xaab1b7),MT=col(0x8f979d),DK=col(0x24282c),PK=col(0x3c4247),F=col(0xffffff);
 const SM=M4(0,.86,.30,.2),at=(x,y,z,rx,ry,rz)=>SM.clone().multiply(M4(x,y,z,rx,ry,rz));const cy=(r,l,s)=>new THREE.CylinderGeometry(r,r,l,s||10);
 const f=merge([
  [rb(.44,.09,.44,.04),F,M4(0,.455,0)],                     // 방석
  [cy(.048,.43,14),F,M4(0,.452,-.2,0,0,Math.PI/2)],         // 앞쪽 둥근 모서리(무릎 받침)
  [rb(.42,.3,.09,.04),F,at(0,-.19,-.065)],                  // 허리 받침(두꺼움)
  [rb(.42,.36,.07,.033),F,at(0,.1,-.05)],                   // 등판 위
  [rb(.34,.17,.08,.04),F,at(0,.27,-.055)],                  // 머리받침
  [rb(.06,.17,.09,.025),F,at(-.19,.27,-.065,0,.35,0)],[rb(.06,.17,.09,.025),F,at(.19,.27,-.065,0,-.35,0)]]);// 머리받침 날개
 const h=merge([
  [rb(.45,.68,.03,.03),SH,at(0,0,.006)],                    // 등 덮개(플라스틱)
  [rb(.36,.22,.016,.012),SD,at(0,-.14,.029)],               // 트레이 테이블(접힌 상태)
  [new THREE.BoxGeometry(.3,.004,.004),DK,at(0,-.25,.038)], // 트레이 아래 틈
  [rb(.045,.016,.014,.006),DK,at(0,-.017,.035)],            // 트레이 걸쇠
  [rb(.04,.03,.02,.008),SD,at(.16,.25,.028)],               // 옷걸이 고리
  [rb(.42,.15,.035,.012),PK,M4(0,.43,.27)],                 // 좌석 주머니
  [new THREE.BoxGeometry(.4,.012,.006),DK,M4(0,.502,.29)],  // 주머니 고무줄
  [rb(.44,.045,.42,.015),SD,M4(0,.39,0)],                   // 방석 아래 덮개
  [new THREE.BoxGeometry(.22,.035,.12),col(0x5a6066),M4(0,.35,-.06)], // 구명조끼 주머니
  [cy(.021,.49),MT,M4(0,.34,-.13,0,0,Math.PI/2)],[cy(.021,.49),MT,M4(0,.34,.13,0,0,Math.PI/2)],// 가로 빔(옆 좌석과 이어짐)
  [cy(.009,.46,8),MT,M4(0,.1,-.21,0,0,Math.PI/2)]]);        // 짐 막이 봉
 const c=merge([[rb(.28,.13,.01,.005),col(0xffffff),at(0,.29,-.1)]]);// 머리받침 커버
 return{f,h,c}}
/* 다리 틀(좌석 묶음마다 2개): 앞다리 + 비스듬한 뒷다리 + 바닥판 + 레일 고정쇠 */
function legGeo(){const MT=col(0x8f979d),DK=col(0x4a5056);return merge([
 [rb(.03,.34,.035,.01),MT,M4(0,.18,-.13)],
 [rb(.03,.42,.035,.01),MT,M4(0,.19,.1,-.55,0,0)],
 [rb(.035,.04,.48,.012),MT,M4(0,.03,-.01)],
 [rb(.05,.012,.06,.004),DK,M4(0,.006,-.22)],[rb(.05,.012,.06,.004),DK,M4(0,.006,.2)]])}
function armGeo2(){return merge([[rb(.055,.045,.4,.02),col(0x2e3338),M4(0,.64,0)],[rb(.03,.22,.14,.012),col(0xc9ced2),M4(0,.52,.12)],[rb(.06,.055,.045,.018),col(0xc9ced2),M4(0,.635,-.205)],
 [new THREE.CylinderGeometry(.007,.007,.01,10),col(0x9aa2a8),M4(0,.665,-.15)]])}
/* ---------- 승객: 앉은 자세로 구운 인체(인스턴싱) ---------- */
const REG={clavicle:0,upperarm:0,lowerarm:0,spine:1,pelvis:2,thigh:2,calf:2,foot:3,ball:3};
function bakeSeated(src,hairs){const A=THREE.addons,K=new THREE.Group();K.rotation.y=Math.PI;const M=A.SkeletonUtils.clone(src.g.scene);K.add(M);
 const bb=new THREE.Box3().setFromObject(M);K.scale.setScalar(1.78/(bb.max.y-bb.min.y));K.updateMatrixWorld(true);
 let body=null;M.traverse(o=>{if(o.isSkinnedMesh&&(!body||o.geometry.index.count>body.geometry.index.count))body=o});
 const bones=body.skeleton.bones,byN={};bones.forEach(b=>byN[b.name]=b);
 const wq=o=>o.getWorldQuaternion(new THREE.Quaternion()),wp=o=>o.getWorldPosition(new THREE.Vector3());
 const R=new Map();bones.forEach(b=>R.set(b,wq(b)));const headRest=byN.Head.matrixWorld.clone();
 const Rx=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),a);
 // 팔 내림 정렬(T자세 → 아래)
 const al={};for(const sd of['l','r']){const u=byN['upperarm_'+sd],h=byN['hand_'+sd],s=Math.sign(wp(u).x);al[sd]=new THREE.Quaternion().setFromUnitVectors(wp(h).sub(wp(u)).normalize(),new THREE.Vector3(s*.05,-1,.02).normalize())}
 // 목표 자세(w 공간 회전): 몸통 약간 뒤로, 허벅지 앞으로, 정강이 수직, 팔뚝은 허벅지 위로
 const D=new Map(),tor=Rx(.14);
 const set=(n,q,pre)=>{const b=byN[n];if(b)D.set(b,q.clone().multiply(pre?pre.clone().multiply(R.get(b)):R.get(b)))};
 set('spine_01',tor);set('Head',tor.clone().multiply(Rx(-.18)));
 for(const sd of['l','r']){set('thigh_'+sd,Rx(1.5));set('calf_'+sd,Rx(.08));set('foot_'+sd,Rx(0));
  const sg=Math.sign(wp(byN['upperarm_'+sd]).x)||1,Ry=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a),Rz=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),a);
  // 팔: 위팔은 몸통에 붙여(약간 안쪽) 내리고, 팔뚝은 앞으로 + 무릎 가운데 쪽으로 모아 손이 허벅지 위에 놓이게
  set('upperarm_'+sd,tor.clone().multiply(Rz(-sg*.1)).multiply(Rx(.18)),al[sd]);set('lowerarm_'+sd,tor.clone().multiply(Ry(sg*.62)).multiply(Rx(1.2)),al[sd]);set('hand_'+sd,tor.clone().multiply(Ry(sg*.7)).multiply(Rx(1.35)),al[sd]);
  // 손바닥이 아래(허벅지)를 향하게: 모델마다 손 휴식 비틀림이 달라 엄지 방향으로 손목 비틀림을 맞춤
  const hb=byN['hand_'+sd],mid=byN['middle_01_'+sd]||byN['index_01_'+sd],th=byN['thumb_01_'+sd]||byN['thumb_02_'+sd];
  if(hb&&mid&&th&&D.has(hb)){const Mh=D.get(hb).clone().multiply(R.get(hb).clone().invert()),h0=wp(hb),f=wp(mid).sub(h0).applyQuaternion(Mh).normalize(),t=wp(th).sub(h0).applyQuaternion(Mh),
   want=new THREE.Vector3(-sg,.5,0),pj=v=>v.sub(f.clone().multiplyScalar(v.dot(f))).normalize();pj(t);pj(want);
   if(t.lengthSq()>.5&&want.lengthSq()>.5){const tw=new THREE.Quaternion().setFromUnitVectors(t,want);D.set(hb,tw.multiply(D.get(hb)))}}}
 const top=bones.find(b=>!b.parent||!b.parent.isBone),W=new Map(),topP=wq(top.parent);
 top.traverse(b=>{if(!b.isBone)return;const pW=b===top?topP:W.get(b.parent);let cur;if(D.has(b)){cur=D.get(b);b.quaternion.copy(pW.clone().invert().multiply(cur))}else cur=pW.clone().multiply(b.quaternion);W.set(b,cur)});
 K.updateMatrixWorld(true);
 // 골반을 좌석 위(0,.5,.10)로
 const pv=wp(byN.pelvis),off=new THREE.Vector3(-pv.x,.5-pv.y,.1-pv.z);
 const B={P:[],N:[],U:[],RG:[],HR:[]};const v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
 M.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,p=g.attributes.position,nr=g.attributes.normal,uv=g.attributes.uv,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,idx=g.index;
  const isBody=o===body,bn=o.skeleton.bones.map(b=>{const k=Object.keys(REG).find(k=>b.name.startsWith(k));return k==null?-1:REG[k]});
  const PV=[],NV=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld).add(off);PV.push(v.clone());
   // 법선: 가장 큰 가중 뼈의 회전으로 근사
   let bw=-1,bi=0;for(let c=0;c<4;c++){const w=sw.getComponent(i,c);if(w>bw){bw=w;bi=si.getComponent(i,c)}}
   const bone=o.skeleton.bones[bi];const bm=new THREE.Matrix4().multiplyMatrices(bone.matrixWorld,o.skeleton.boneInverses[bi]);nm.getNormalMatrix(new THREE.Matrix4().multiplyMatrices(bm,o.bindMatrix));n.fromBufferAttribute(nr,i).applyMatrix3(nm).normalize();NV.push(n.clone())}
  const reg=i=>{const r=[0,0,0,0];for(let c=0;c<4;c++){const w=sw.getComponent(i,c),b=bn[si.getComponent(i,c)];if(w>0&&b>=0)r[b]+=w}return r};
  for(let t=0;t<idx.count;t++){const i=idx.getX(t);B.P.push(PV[i].x,PV[i].y,PV[i].z);B.N.push(NV[i].x,NV[i].y,NV[i].z);B.U.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
   const r=isBody?reg(i):[0,0,0,0];B.RG.push(r[0],r[1],r[2],r[3]);B.HR.push(isBody?0:1)}});
 // 머리카락(정지 메시, 캐릭터 공간): 머리 뼈가 움직인 만큼 같이 옮김
 const HD=new THREE.Matrix4().multiplyMatrices(byN.Head.matrixWorld,headRest.clone().invert());const H={};
 for(const k in (hairs||{})){const sc=hairs[k].clone();M.add(sc);sc.updateMatrixWorld(true);const h={P:[],N:[]};
  sc.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,nr=g.attributes.normal,idx=g.index,mw=new THREE.Matrix4().multiplyMatrices(HD,o.matrixWorld),nmm=new THREE.Matrix3().getNormalMatrix(mw);
   const cnt=idx?idx.count:p.count;for(let t=0;t<cnt;t++){const i=idx?idx.getX(t):t;v.fromBufferAttribute(p,i).applyMatrix4(mw).add(off);n.fromBufferAttribute(nr,i).applyMatrix3(nmm).normalize();h.P.push(v.x,v.y,v.z);h.N.push(n.x,n.y,n.z)}});
  M.remove(sc);H[k]=h}
 // 변형(머리 모양 조합) → 기하
 return list=>{const P=B.P.slice(),N=B.N.slice(),U=B.U.slice(),RG=B.RG.slice(),HR=B.HR.slice();
  for(const k of list){const h=H[k];if(!h)continue;for(let i=0;i<h.P.length;i++){P.push(h.P[i]);N.push(h.N[i])}const c=h.P.length/3;for(let i=0;i<c;i++){U.push(0,0);RG.push(0,0,0,0);HR.push(1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  g.setAttribute('aReg',new THREE.Float32BufferAttribute(RG,4));g.setAttribute('aHair',new THREE.Float32BufferAttribute(HR,1));return g}}
function paxMat(map){const m=cabMat({map,roughness:.75},sh=>{
  sh.uniforms.uPT=PT;sh.uniforms.uPTu=PTU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aReg;attribute float aHair;attribute vec3 aShirt;attribute vec3 aPants;attribute vec3 aHairC;uniform float uPT;uniform float uPTu;varying vec4 vReg;varying float vHair;varying vec3 vShirt;varying vec3 vPants;varying vec3 vHairC;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvReg=aReg;vHair=aHair;vShirt=aShirt;vPants=aPants;vHairC=aHairC;transformed+=normal*dot(clamp(aReg,0.,1.),vec4(.012,.02,.018,.014));{float ph=instanceMatrix[3].x*12.9898+instanceMatrix[3].z*7.233;float ph2=fract(sin(ph)*43758.5)*6.2832;float t=uPT;float hd=smoothstep(1.06,1.14,position.y);float ch=smoothstep(.6,.85,position.y)*(1.-hd);float br=sin(t*1.5+ph2);transformed+=normal*ch*br*.0045;transformed.z+=ch*br*.0025;float yaw=(sin(t*.31+ph2)*sin(t*.17+ph2*1.7)*.38)+sin(t*7.+ph2)*uPTu*.05;float nod=sin(t*.23+ph2*2.1)*sin(t*.11+ph2)*.09+sin(t*5.3+ph2*.5)*uPTu*.04;vec3 pv=vec3(0.,1.08,.0);vec3 d=transformed-pv;float cy=cos(yaw*hd),sy=sin(yaw*hd);d.xz=mat2(cy,-sy,sy,cy)*d.xz;float cn=cos(nod*hd),sn=sin(nod*hd);d.yz=mat2(cn,-sn,sn,cn)*d.yz;transformed=pv+d;transformed.x+=(ch+hd)*sin(t*3.1+ph2)*uPTu*.012;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vReg;varying float vHair;varying vec3 vShirt;varying vec3 vPants;varying vec3 vHairC;')
   .replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 t=diffuseColor.rgb;float l=dot(t,vec3(.3,.59,.11));float s=clamp(.82+.5*(l-.45),.7,1.05);vec3 c=t;
    c=mix(c,vPants*s,smoothstep(.4,.6,vReg.z));c=mix(c,vShirt*s,smoothstep(.4,.6,vReg.x+vReg.y));c=mix(c,vec3(.06,.06,.07)*s,smoothstep(.4,.6,vReg.w));
    c=mix(c,vHairC,vHair);diffuseColor.rgb=c;}`)});m.userData.k='pax';return m}
/* ---------- 좌석 등 화면(IFE): 실제 기내 화면처럼 ----------
 - 화면 종류: 움직이는 지도(실제 비행 데이터: 현재 위치·방향·남은 거리·도착 예정·고도·속도, 1초마다 갱신) / 영상 메뉴 / 환영 화면 / 꺼짐(검은 유리).
 - 앞판: 검은 유광 베젤 + 아래 턱(USB-C·이어폰 단자·밝기 버튼), 뒤쪽 두께(둥근 상자). 화면에 유리 반사 그라데이션.
 - 객실 시점 창가석 바로 앞줄은 항상 지도. */
const IW=512,IH=358;
function plane(g,x,y,s,rot,col){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle=col||'#fff';g.beginPath();
 g.moveTo(0,-20);g.quadraticCurveTo(3,-18,3,-10);g.lineTo(3,-4);g.lineTo(20,6);g.lineTo(20,10);g.lineTo(3,5);g.lineTo(2.5,14);g.lineTo(8,19);g.lineTo(8,22);g.lineTo(0,19.5);
 g.lineTo(-8,22);g.lineTo(-8,19);g.lineTo(-2.5,14);g.lineTo(-3,5);g.lineTo(-20,10);g.lineTo(-20,6);g.lineTo(-3,-4);g.lineTo(-3,-10);g.quadraticCurveTo(-3,-18,0,-20);g.fill();g.restore()}
function gloss(g,w,h){const gr=g.createLinearGradient(0,0,w*.7,h);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(.45,'rgba(255,255,255,.03)');gr.addColorStop(.46,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
function logo(g,x,y,sz,a){g.save();g.globalAlpha=a==null?1:a;plane(g,x,y,sz/40,-.5,'#7fc4ff');g.fillStyle='#e8f3ff';g.font=`bold ${sz*.55}px sans-serif`;g.textAlign='left';g.textBaseline='middle';g.fillText('FLIGHTSIM AIR',x+sz*.6,y);g.restore()}
function drawMap(g,w,h){
 const ok=typeof RW!=='undefined'&&typeof P!=='undefined'&&typeof st!=='undefined'&&typeof CFG!=='undefined';
 const sea=g.createLinearGradient(0,0,0,h);sea.addColorStop(0,'#0a2d4d');sea.addColorStop(1,'#0f4870');g.fillStyle=sea;g.fillRect(0,0,w,h);
 const mh=h-70;let px=0,pz=0,hd=0,dep=null,dst=null;
 if(ok){px=P.position.x;pz=P.position.z;const f=new THREE.Vector3(0,0,-1).applyQuaternion(P.quaternion);hd=Math.atan2(f.x,-f.z);dep=RW[CFG.dep];dst=CFG.free?null:RW[CFG.dst]}
 const pts=ok?RW.map(r=>[r.x,r.z]).concat([[px,pz]]):[[0,0]];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)}
 const span=Math.max(x1-x0,(z1-z0)*w/mh,2000)*1.25,cx=(x0+x1)/2,cz=(z0+z1)/2,k=w/span,M=(x,z)=>[w/2+(x-cx)*k,mh/2+(z-cz)*k];
 // 땅(공항 주변 부드러운 섬) + 위경도 격자
 if(ok)for(const r of RW){const[a,b]=M(r.x,r.z),gr=g.createRadialGradient(a,b,4,a,b,70);gr.addColorStop(0,'rgba(88,128,86,.95)');gr.addColorStop(.6,'rgba(70,110,72,.75)');gr.addColorStop(1,'rgba(60,100,70,0)');g.fillStyle=gr;g.beginPath();g.arc(a,b,70,0,7);g.fill()}
 g.strokeStyle='rgba(160,200,235,.12)';g.lineWidth=1;for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,mh);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,i*mh/5);g.lineTo(w,i*mh/5);g.stroke()}
 // 항로: 출발→도착 점선, 지나온 길 실선
 const pp=M(px,pz);
 if(dep&&dst){const a=M(dep.x,dep.z),b=M(dst.x,dst.z);g.setLineDash([8,7]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.beginPath();g.moveTo(pp[0],pp[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);
  g.strokeStyle='#ffd34d';g.lineWidth=3.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(pp[0],pp[1]);g.stroke()}
 if(ok){g.font='bold 15px sans-serif';g.textAlign='center';for(const r of RW){const[a,b]=M(r.x,r.z),hot=r===dep||r===dst;g.fillStyle=hot?'#fff':'rgba(220,235,250,.7)';g.beginPath();g.arc(a,b,hot?5:3.5,0,7);g.fill();g.fillStyle=hot?'#fff':'rgba(220,235,250,.75)';g.fillText(r.sn,a,b-11)}}
 plane(g,pp[0],pp[1],.95,hd,'#ffffff');
 logo(g,18,20,22,.9);
 // 아래 정보 띠
 g.fillStyle='rgba(4,14,26,.88)';g.fillRect(0,mh,w,h-mh);g.fillStyle='#2f86d6';g.fillRect(0,mh,w,3);
 let kmh=0,ft=0,dkm=0,eta='--:--',to='자유 비행';
 if(ok){kmh=Math.round(st.v.length()*3.6);ft=Math.max(0,Math.round(P.position.y*3.281/10)*10);if(dst){to=dst.sn;const d=Math.hypot(dst.x-px,dst.z-pz);dkm=d/1000;const s=d/Math.max(60,st.v.length());eta=Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')}}
 const col=[['목적지',to],['남은 거리',dst?dkm.toFixed(dkm<10?1:0)+' km':'—'],['도착까지',dst?eta:'—'],['고도',ft.toLocaleString()+' ft'],['속도',kmh+' km/h']];
 col.forEach(([t,v],i)=>{const x=12+i*(w-24)/5;g.textAlign='left';g.fillStyle='#8fb8dc';g.font='13px sans-serif';g.fillText(t,x,mh+24);g.fillStyle='#fff';g.font='bold 19px sans-serif';g.fillText(v,x,mh+50)});
 gloss(g,w,h)}
function drawMenu(g,w,h){const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#10141f');bg.addColorStop(1,'#1b2235');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,w,40);logo(g,14,20,20);
 const tabs=['영화','TV','음악','게임','지도'];g.font='bold 14px sans-serif';g.textAlign='center';tabs.forEach((t,i)=>{const x=260+i*50;g.fillStyle=i==0?'#fff':'#8d97ad';g.fillText(t,x,25);if(i==0){g.fillStyle='#3ba0ff';g.fillRect(x-16,33,32,3)}});
 // 추천 배너
 const hb=g.createLinearGradient(16,52,w-16,180);hb.addColorStop(0,'#5a1f3d');hb.addColorStop(.55,'#b4532b');hb.addColorStop(1,'#f2b13a');g.fillStyle=hb;g.fillRect(16,52,w-32,128);
 g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(w-110,150,90,0,7);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(w-260,180);g.lineTo(w-150,92);g.lineTo(w-60,180);g.fill();
 g.textAlign='left';g.fillStyle='#fff';g.font='bold 26px sans-serif';g.fillText('이번 달 추천',32,104);g.font='15px sans-serif';g.fillStyle='rgba(255,255,255,.85)';g.fillText('새 영화 · 드라마 120편 이상',32,130);
 g.fillStyle='#fff';g.fillRect(32,146,74,24);g.fillStyle='#111';g.font='bold 13px sans-serif';g.fillText('▶ 재생',44,163);
 g.fillStyle='#fff';g.font='bold 14px sans-serif';g.fillText('새로 나온 영화',16,204);
 const pal=[['#1d3b6b','#4fa3e0'],['#3d1b4d','#c255a8'],['#14412f','#5cc48a'],['#4a3212','#e0a04a'],['#2a2a2a','#9aa4b2']],lab=['드라마','액션','가족','다큐','코미디'];
 for(let i=0;i<5;i++){const x=16+i*97,y=214,pw=86,ph=112,gr=g.createLinearGradient(x,y,x+pw,y+ph);gr.addColorStop(0,pal[i][0]);gr.addColorStop(1,pal[i][1]);g.fillStyle=gr;g.fillRect(x,y,pw,ph);
  g.fillStyle='rgba(255,255,255,.22)';if(i%2){g.beginPath();g.arc(x+pw*.6,y+ph*.4,26,0,7);g.fill()}else{g.beginPath();g.moveTo(x+10,y+ph-30);g.lineTo(x+pw/2,y+22);g.lineTo(x+pw-10,y+ph-30);g.fill()}
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,y+ph-24,pw,24);g.fillStyle='#fff';g.font='12px sans-serif';g.textAlign='center';g.fillText(lab[i],x+pw/2,y+ph-8);g.textAlign='left'}
 gloss(g,w,h)}
function drawWelcome(g,w,h){const bg=g.createRadialGradient(w*.7,h*.3,20,w*.6,h*.5,w*.8);bg.addColorStop(0,'#2a6fb0');bg.addColorStop(1,'#0a1d38');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=40;g.beginPath();g.arc(w*.85,h*1.1,h*.9,Math.PI,1.5*Math.PI);g.stroke();
 plane(g,w*.74,h*.36,2.6,.9,'rgba(255,255,255,.9)');logo(g,24,30,24);
 g.textAlign='left';g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText('환영합니다',28,h*.58);g.font='20px sans-serif';g.fillStyle='#cfe6ff';g.fillText('Welcome aboard',30,h*.58+32);
 g.fillStyle='rgba(255,255,255,.14)';g.fillRect(28,h-58,w-56,34);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText('화면을 눌러 시작하세요  ·  좌석벨트를 매 주세요',42,h-36);gloss(g,w,h)}
function drawOff(g,w,h){g.fillStyle='#050608';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(.5,'rgba(255,255,255,.015)');gr.addColorStop(.51,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);logo(g,w/2-90,h/2,22,.12)}
function drawFace(g,w,h){// 앞판(베젤 + 아래 턱): 화면 자리는 뒤에 가려짐
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b1e22');gr.addColorStop(1,'#0e1013');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4);
 const cy=h-22;g.fillStyle='#000';g.beginPath();g.roundRect?g.roundRect(w/2-60,cy-6,22,12,6):g.rect(w/2-60,cy-6,22,12);g.fill();g.strokeStyle='#555c63';g.lineWidth=1.5;g.stroke();// USB-C
 g.beginPath();g.arc(w/2-14,cy,6,0,7);g.fillStyle='#000';g.fill();g.stroke();// 이어폰
 for(const[x,t]of[[w/2+18,'−'],[w/2+46,'+']]){g.beginPath();g.arc(x,cy,9,0,7);g.fillStyle='#22262b';g.fill();g.stroke();g.fillStyle='#aab3bb';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(t,x,cy+5)}
 g.fillStyle='#3ddc84';g.beginPath();g.arc(w-16,cy,2.5,0,7);g.fill()}
let IFEX=null;
function ifeTex(){if(IFEX)return IFEX;IFEX={map:tex(IW,IH,drawMap),menu:tex(IW,IH,drawMenu),wel:tex(IW,IH,drawWelcome),off:tex(IW,IH,drawOff),face:tex(256,256,drawFace)};
 for(const k in IFEX){IFEX[k].wrapS=IFEX[k].wrapT=THREE.ClampToEdgeWrapping}return IFEX}
// 지도 화면: 객실 시점일 때만 1초마다 다시 그림(실제 위치·속도)
setInterval(()=>{if(!CV.on||!IFEX)return;try{const c=IFEX.map.image;drawMap(c.getContext('2d'),c.width,c.height);IFEX.map.needsUpdate=true}catch(e){}},1000);
function ifeBuild(G,seats,rows,yF){const X=ifeTex(),h1=i=>{const x=Math.sin(i*91.17+12.3)*43758.5453;return x-Math.floor(x)};
 const eco=rows.filter(r=>!r.b),zM=(eco.length?eco.reduce((a,b)=>Math.abs(b.z)<Math.abs(a.z)?b:a):rows[0]).z,front=eco.filter(r=>r.z<zM-.01).reduce((a,b)=>!a||b.z>a.z?b:a,null);
 const kind=seats.map((q,i)=>{if(front&&!q.b&&Math.abs(q.z-front.z)<.01)return'map';const r=h1(i);return r<.38?'map':r<.66?'menu':r<.82?'wel':'off'});
 const o=new THREE.Object3D(),place=(q)=>{o.position.set(q.x,yF+.98*q.sc[1],q.z+.372*q.sc[2]);o.rotation.set(0,0,0);o.scale.set(q.sc[0],q.sc[1],1);o.updateMatrix();return o.matrix};
 const IM=(g,m,list)=>{if(!list.length)return;const im=new THREE.InstancedMesh(g,m,list.length);list.forEach((q,j)=>im.setMatrixAt(j,place(q)));im.frustumCulled=false;G.add(im);return im};
 // 화면
 const S2=window.IFE2?IFE2.make(G,seats,kind,place,CV):null;
 const gS=new THREE.PlaneGeometry(.2,.14);gS.translate(0,0,.0012);gS.rotateX(.2);
 // 화면은 종류별 InstancedMesh(용량=좌석 수). 누르면 좌석마다 종류·밝기를 바꾸고 인스턴스를 다시 배치한다(CV.ifeTap).
 const KS=['map','menu','wel','off'],bright=S2?S2.bright:new Float32Array(seats.length).fill(1),cc=new THREE.Color(),scr=S2?S2.scr:{};
 const apply=S2?S2.apply:()=>{for(const k of KS){const im=scr[k],idx=[];seats.forEach((q,i)=>{if(kind[i]===k)idx.push(i)});im.count=idx.length;
   idx.forEach((si,j)=>{im.setMatrixAt(j,place(seats[si]));im.setColorAt(j,cc.setScalar(bright[si]))});
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.userData.idx=idx;im.boundingSphere=null}
  CV.ife&&(CV.ife.kinds=kind.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}))};
 if(!S2)for(const k of KS){const im=new THREE.InstancedMesh(gS,new THREE.MeshBasicMaterial({map:X[k],toneMapped:true,fog:false}),seats.length);im.frustumCulled=false;G.add(im);scr[k]=im}
 // 앞판 + 뒤 두께
 const gF=new THREE.PlaneGeometry(.224,.19);gF.translate(0,-.019,0);gF.rotateX(.2);const faceIM=IM(gF,cabMat({map:X.face,roughness:.3,metalness:.1}),seats);
 const gB=rb(.226,.192,.03,.014);gB.translate(0,-.019,-.0155);gB.rotateX(.2);IM(gB,cabMat({color:0x141619,roughness:.35,metalness:.15}),seats);
 CV.ife={n:seats.length,kinds:{},scr,faceIM,kind,bright,apply};if(S2)CV.ife.s2=S2;apply();
 // 화면/단자부를 눌렀을 때: 화면=다음 화면(꺼짐→환영→영화 메뉴→지도→꺼짐), 아래 턱의 −/+=밝기, 턱의 왼쪽=전원
 const NEXT={off:'wel',wel:'menu',menu:'map',map:'off'},NM={off:'꺼짐',wel:'환영 화면',menu:'영화 메뉴',map:'비행 지도'};
 CV.ifeTap=(hit)=>{const o=hit.object;
  if(o===faceIM){const si=hit.instanceId,u=hit.uv;if(si==null||!u||u.y>.2)return false;
   if(u.x>.5&&u.x<.63){bright[si]=Math.max(.2,bright[si]-.2);apply();try{toast('화면 밝기 '+Math.round(bright[si]*100)+'%')}catch(e){}return true}
   if(u.x>=.63&&u.x<.76){bright[si]=Math.min(1,bright[si]+.2);apply();try{toast('화면 밝기 '+Math.round(bright[si]*100)+'%')}catch(e){}return true}
   if(u.x<.45){kind[si]=kind[si]==='off'?'wel':'off';apply();try{toast('화면 '+(kind[si]==='off'?'끔':'켬'))}catch(e){}return true}
   return false}
  if(S2&&S2.tap(hit))return true;
  for(const k of KS)if(scr[k]===o){const si=o.userData.idx&&o.userData.idx[hit.instanceId];if(si==null)return false;kind[si]=NEXT[kind[si]];apply();try{toast('화면: '+NM[kind[si]])}catch(e){}return true}
  return false}}
/* ---------- 편의시설: 화장실(실내 포함)·갤리(카트·오븐·커피메이커)·화장실 안내등 ----------
 - 앞쪽: 왼쪽 화장실 + 오른쪽 갤리, 뒤쪽: 양쪽 화장실 + 가운데 갤리. 동체 곡면을 따라 깎은 칸막이 상자.
 - 화장실 문은 가운데(통로) 쪽 벽에 있음. 사용 중(문 닫힘·빨간 OCCUPIED) / 비어 있음(접이문 열림·안이 보임·초록 VACANT).
 - 승객이 있으면 가끔 사용 상태가 바뀜(무작위). 승객이 없으면 모두 비어 있음. */
let FTX=null;
function pict(g,x,y,s,col){g.fillStyle=col;// 남·녀 그림 기호
 g.beginPath();g.arc(x-s*.55,y-s*.62,s*.16,0,7);g.fill();g.fillRect(x-s*.75,y-s*.42,s*.4,s*.62);g.fillRect(x-s*.72,y+s*.2,s*.14,s*.5);g.fillRect(x-s*.52,y+s*.2,s*.14,s*.5);
 g.beginPath();g.arc(x+s*.55,y-s*.62,s*.16,0,7);g.fill();g.beginPath();g.moveTo(x+s*.55,y-s*.44);g.lineTo(x+s*.85,y+s*.25);g.lineTo(x+s*.25,y+s*.25);g.closePath();g.fill();g.fillRect(x+s*.42,y+s*.25,s*.1,s*.45);g.fillRect(x+s*.58,y+s*.25,s*.1,s*.45);
 g.fillRect(x-s*.03,y-s*.8,s*.06,s*1.55)}
function ftex(){if(FTX)return FTX;
 const door=occ=>tex(160,480,(g,w,h)=>{g.fillStyle='#e4e6e2';g.fillRect(0,0,w,h);noise(g,w,h,2500,.03);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);
  g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.beginPath();g.moveTo(w/2,8);g.lineTo(w/2,h-8);g.stroke();// 접이문 가운데 경첩선
  g.fillStyle='#2b3138';g.fillRect(w/2-46,70,92,40);g.fillStyle=occ?'#ff4d4d':'#5dff8a';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText(occ?'OCCUPIED':'VACANT',w/2,96);
  g.fillStyle='#ffffff';g.fillRect(w/2-40,140,80,80);pict(g,w/2,182,52,'#2d3a4a');
  g.fillStyle='#b9c0c5';g.fillRect(w-36,230,14,60);g.fillStyle='#8e979d';g.fillRect(w-34,232,10,56);// 손잡이
  g.fillStyle='#c9ced1';g.fillRect(w/2-26,300,52,20);g.fillStyle='#7b848a';g.fillRect(w/2-22,304,44,12);g.fillStyle='#d33';g.beginPath();g.arc(w/2,262,13,0,7);g.fill();g.fillStyle='#fff';g.fillRect(w/2-8,260,16,4)},1,1);
 const ind=occ=>tex(128,40,(g,w,h)=>{g.fillStyle='#1c2127';g.fillRect(0,0,w,h);g.fillStyle=occ?'#ff4d4d':'#5dff8a';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText(occ?'OCCUPIED':'VACANT',w/2,27)});
 const sign=occ=>tex(160,64,(g,w,h)=>{g.fillStyle='#20262d';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(8,8,64,48);pict(g,40,34,30,'#20262d');g.fillStyle=occ?'#ff4d4d':'#3ddc84';g.beginPath();g.arc(116,32,16,0,7);g.fill()});
 FTX={doorO:door(1),doorV:door(0),indO:ind(1),indV:ind(0),signO:sign(1),signV:sign(0),
  mirror:tex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#c9d6de');gr.addColorStop(.5,'#8ea2ae');gr.addColorStop(1,'#b6c4cc');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(30,0);g.lineTo(90,0);g.lineTo(10,h);g.lineTo(-50,h);g.fill()}),
  vinyl:tex(256,256,(g,w,h)=>{g.fillStyle='#8a9096';g.fillRect(0,0,w,h);noise(g,w,h,6000,.08);g.strokeStyle='rgba(0,0,0,.15)';for(let i=0;i<=w;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},2,2),
  lam:tex(256,256,(g,w,h)=>{g.fillStyle='#eceeea';g.fillRect(0,0,w,h);noise(g,w,h,3000,.025)},1,1)};return FTX}
// 갤리 앞면 그림(폭 W m, 높이 1.95 m). 아래 카트 칸(실제 카트는 3D), 작업대 위 오븐·커피메이커·보관함
function galleyTex(W,nc,cw){const PX=260,w=Math.round(W*PX),h=Math.round(1.95*PX);return tex(w,h,(g)=>{
 const Y=m=>h-m*PX;// 바닥에서 m 미터 높이 → 픽셀
 g.fillStyle='#c3c9ce';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.18)':'rgba(0,0,0,.06)';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*60+10,1)}// 스테인리스 결
 // 아래: 카트 칸(어두운 홈) + 오른쪽 쓰레기통 칸
 g.fillStyle='#2a2f34';for(let i=0;i<nc;i++)g.fillRect((.1+i*cw)*PX,Y(1.02),(cw-.02)*PX,1.02*PX);
 const bx=(.1+nc*cw)*PX;if(w-bx>40){g.fillStyle='#b4bbc0';g.fillRect(bx+6,Y(1.0),w-bx-16,.98*PX);g.fillStyle='#8a9399';g.fillRect(bx+14,Y(.92),w-bx-32,.1*PX);g.fillStyle='#e8ecef';g.font='bold 13px sans-serif';g.fillText('WASTE',bx+16,Y(.6))}
 // 작업대 그림자
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,Y(1.08),w,6);
 // 위: 오븐 2(검은 유리창), 커피메이커 2, 나머지 보관함(빨간 걸쇠)
 const top=1.12,ht=.72;let x=.08;
 const oven=()=>{const ow=.5;g.fillStyle='#8d959b';g.fillRect(x*PX,Y(top+ht),ow*PX,ht*PX);g.fillStyle='#14181c';g.fillRect((x+.05)*PX,Y(top+ht-.12),(ow-.1)*PX,(ht-.3)*PX);g.fillStyle='#e9edf0';g.fillRect((x+.05)*PX,Y(top+ht-.06),(ow-.1)*PX,5);
  g.fillStyle='#0e2a18';g.fillRect((x+.06)*PX,Y(top+.14),.16*PX,.07*PX);g.fillStyle='#3ddc84';g.font='bold 12px monospace';g.fillText('12:40',(x+.075)*PX,Y(top+.085));g.fillStyle='#555d63';for(let k=0;k<3;k++){g.beginPath();g.arc((x+.3+k*.06)*PX,Y(top+.11),7,0,7);g.fill()}x+=ow+.04};
 const coffee=()=>{const cw2=.34;g.fillStyle='#1e2226';g.fillRect(x*PX,Y(top+ht),cw2*PX,ht*PX);g.fillStyle='#3a4046';g.fillRect((x+.04)*PX,Y(top+ht-.06),(cw2-.08)*PX,.18*PX);
  g.fillStyle='#9aa2a8';g.fillRect((x+.12)*PX,Y(top+.36),.1*PX,.05*PX);g.fillStyle='#d8dde0';g.fillRect((x+.09)*PX,Y(top+.3),.16*PX,.22*PX);// 포트
  g.fillStyle='#ffb84d';g.beginPath();g.arc((x+.06)*PX,Y(top+.6),5,0,7);g.fill();x+=cw2+.04};
 if(W>1.4){oven();}if(W>2.2)oven();coffee();if(W>1.9)coffee();
 const rest=W-x-.06;if(rest>.2){const cols=Math.max(1,Math.round(rest/.3)),cw3=rest/cols;for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const xx=x+c*cw3,yy=top+r*ht/2;g.fillStyle='#d2d7db';g.fillRect(xx*PX+2,Y(yy+ht/2)+2,cw3*PX-4,ht/2*PX-4);g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(xx*PX+2,Y(yy+ht/2)+2,cw3*PX-4,ht/2*PX-4);
  g.fillStyle='#d33';g.fillRect((xx+cw3/2)*PX-6,Y(yy+ht/4)-4,12,8)}}
 // 맨 위 가림판 + 조명
 g.fillStyle='#e7eae8';g.fillRect(0,0,w,Y(top+ht+.02));g.fillStyle='#fff6dc';g.fillRect(12,Y(top+ht+.04),w-24,4);
 g.fillStyle='#5f676d';g.font='bold 15px sans-serif';g.fillText('GALLEY',16,24)},1,1)}
function facilities(c){const{G,hw,Ri,yF,yC,Z0,Z1,ZF,ZA,fd,ad}=c,X=ftex(),F={lav:[],signs:[]};
 const lamM=cabMat({map:X.lam,roughness:.45,side:THREE.DoubleSide}),whiteM=cabMat({color:0xf4f4f2,roughness:.35}),steel=cabMat({color:0xb9c0c5,roughness:.3,metalness:.6}),dark=cabMat({color:0x2a2f34,roughness:.5});
 const hullX=(z,y)=>Math.max(0,hw(z,y)-.025);
 const yTop=(z,xi)=>Math.min(yC,Math.sqrt(Math.max(0,Ri(z)**2-xi*xi))-.03);
 const xiAt=z=>Math.max(.45,hw(z,yF+1.0)-1.0);
 // 동체 곡면을 따라 깎은 칸막이 상자(안쪽 벽은 따로)
 function shell(sd,z0,z1,xi){const prof=z=>{const yT=yTop(z,xi),pts=[[xi,yT]],xT=hullX(z,yT);if(xT>xi+.01)pts.push([xT,yT]);for(let j=1;j<=8;j++){const y=yT-(yT-yF)*j/8;pts.push([Math.max(xi,hullX(z,y)),y])}pts.push([xi,yF]);return sd>0?pts:pts.map(p=>[-p[0],p[1]]).reverse()};
  G.add(new THREE.Mesh(sweep(z0,z1,6,prof),lamM));
  for(const z of[z0,z1]){const pr=prof(z),sh=new THREE.Shape();pr.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.closePath();const g=new THREE.ShapeGeometry(sh);g.translate(0,0,z);G.add(new THREE.Mesh(g,lamM))}
  return Math.min(yTop(z0,xi),yTop(z1,xi))}
 // 안쪽 벽(z-y 평면, x=sd*xi). hole=[za,zb,yh] 이면 문 구멍
 function innerWall(sd,z0,z1,xi,yT,hole,mat){const sh=new THREE.Shape();sh.moveTo(z0,yF);sh.lineTo(z1,yF);sh.lineTo(z1,yT);sh.lineTo(z0,yT);sh.closePath();
  if(hole){const h=new THREE.Path();h.moveTo(hole[0],yF);h.lineTo(hole[0],yF+hole[2]);h.lineTo(hole[1],yF+hole[2]);h.lineTo(hole[1],yF);h.closePath();sh.holes.push(h)}
  const g=new THREE.ShapeGeometry(sh);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);p.setXYZ(i,sd*xi,y,z)}g.computeVertexNormals();
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getZ(i),p.getY(i));G.add(new THREE.Mesh(g,mat||lamM))}
 // 문/판(z-y 평면 사각형): 중심 z, 아래 y, 폭, 높이, 벽에서 띄울 거리
 function wallQuad(sd,xi,zc,y0,wd,ht,mat,off){const g=new THREE.PlaneGeometry(wd,ht);g.rotateY(sd>0?-Math.PI/2:Math.PI/2);const m=new THREE.Mesh(g,mat);m.position.set(sd*(xi-(off||.004)),y0+ht/2,zc);
  if(sd<0)m.scale.x=1;G.add(m);return m}
 // 화장실 하나. zs = 세면대 쪽 끝벽, dir = 변기 쪽 방향(+1/−1)
 function lav(sd,z0,z1,zs,dir){const xi=xiAt((z0+z1)/2),yT=shell(sd,z0,z1,xi),L=Math.abs(z1-z0),dz0=zs+dir*.5,dz1=zs+dir*1.12,da=Math.min(dz0,dz1),db=Math.max(dz0,dz1);
  innerWall(sd,z0,z1,xi,yT,[da,db,1.9]);
  // 실내(로컬: x' 안쪽벽→동체, z' 세면대벽→변기, y 바닥 기준)
  const I=new THREE.Group();I.position.set(sd*xi,yF,zs);I.scale.set(sd,1,dir);G.add(I);
  const ad_=(g,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);I.add(o);return o};
  ad_(new THREE.PlaneGeometry(1.1,L).rotateX(-Math.PI/2),cabMat({map:X.vinyl,roughness:.6}),.55,.004,L/2);
  ad_(rb(.8,.8,.43,.02),lamM,.47,.42,.235);ad_(rb(.84,.05,.47,.02),whiteM,.47,.845,.245);
  ad_(new THREE.CylinderGeometry(.13,.1,.03,20),steel,.47,.86,.24);ad_(new THREE.BoxGeometry(.025,.11,.025),steel,.47,.92,.05);ad_(new THREE.BoxGeometry(.025,.02,.1),steel,.47,.97,.1);
  ad_(new THREE.PlaneGeometry(.76,.66),cabMat({map:X.mirror,roughness:.08,metalness:.5}),.47,1.3,.006);
  ad_(new THREE.PlaneGeometry(.7,.035),new THREE.MeshBasicMaterial({color:0xfff3d6,fog:false}),.47,1.67,.008);
  ad_(rb(.1,.16,.06,.01),whiteM,.82,1.15,.04);// 비누·종이 수건
  const tz=L-.38;ad_(rb(.44,.46,.26,.04),whiteM,.45,.23,L-.14);ad_(new THREE.CylinderGeometry(.2,.15,.38,24),whiteM,.45,.19,tz);
  ad_(new THREE.TorusGeometry(.165,.028,10,28),cabMat({color:0xdedfdc,roughness:.4}),.45,.395,tz,Math.PI/2);
  ad_(rb(.36,.42,.03,.05),cabMat({color:0xdedfdc,roughness:.4}),.45,.62,L-.27,-.18);ad_(new THREE.CylinderGeometry(.025,.025,.012,14),steel,.7,.75,L-.02,Math.PI/2);
  ad_(rb(.6,.4,.06,.03),lamM,.45,1.35,L-.04);// 기저귀 교환대(접힘)
  ad_(new THREE.CylinderGeometry(.012,.012,.5,8),steel,.92,1.0,L*.55,Math.PI/2);// 손잡이 봉
  ad_(new THREE.PlaneGeometry(.45,.25).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xf6f8ff,fog:false}),.45,yT-yF-.01,L/2);// 천장 조명
  // 문: 닫힘(사용 중) 판 / 열림(접힌 두 장) + 문 위 표시등
  const zc=(da+db)/2,door=wallQuad(sd,xi,zc,yF,.6,1.9,cabMat({map:X.doorO,roughness:.45}),.002);
  const fold=new THREE.Group();for(const k of[0,1]){const pg=new THREE.PlaneGeometry(.3,1.88);const m=new THREE.Mesh(pg,cabMat({map:X.doorV,roughness:.45,side:THREE.DoubleSide}));
   m.position.set(sd*(xi+.15),yF+.95,(dir>0?db:da)+(dir>0?-1:1)*(.02+k*.035));m.rotation.y=0;fold.add(m)}G.add(fold);
  const ind=wallQuad(sd,xi,zc,yF+1.98,.22,.07,new THREE.MeshBasicMaterial({map:X.indV,fog:false}),.006);
  const o={door,fold,ind,occ:0,t:5+Math.random()*30};F.lav.push(o);return xi}
 // 갤리 앞면(로컬: 앞면 z=0 이 −z 를 봄, x 가운데 기준, y 바닥)
 function galley(W,px,pz,ry,yT){if(W<.9)return;const Gg=new THREE.Group();Gg.position.set(px,yF,pz);Gg.rotation.y=ry;G.add(Gg);
  const cw=.33,nc=Math.max(1,Math.min(8,Math.floor((W-.45)/cw)));const gm=cabMat({map:galleyTex(W,nc,cw),roughness:.35,metalness:.25});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W,1.95),gm);f.position.set(0,.975,-.001);f.rotation.y=Math.PI;Gg.add(f);
  if(yT-yF>1.97){const t=new THREE.Mesh(new THREE.PlaneGeometry(W,yT-yF-1.95),lamM);t.position.set(0,1.95+(yT-yF-1.95)/2,-.001);t.rotation.y=Math.PI;Gg.add(t)}
  const ws=new THREE.Mesh(rb(W,.04,.14,.012),steel);ws.position.set(0,1.06,-.06);Gg.add(ws);// 작업대
  for(let i=0;i<nc;i++){const x=-W/2+.1+i*cw+(cw-.02)/2;const cf=new THREE.Mesh(rb(cw-.05,.98,.05,.012),cabMat({color:0xd5dade,roughness:.3,metalness:.4}));cf.position.set(x,.5,-.02);Gg.add(cf);
   const hb=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,cw-.1,8),dark);hb.rotation.z=Math.PI/2;hb.position.set(x,.9,-.06);Gg.add(hb);
   const lt=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,.02),cabMat({color:i%3?0x2f9e44:0xc92a2a,roughness:.5}));lt.position.set(x,.8,-.05);Gg.add(lt)}
  for(const x of[-W/2+.33,-W/2+.87])if(x+.25<W/2){const h=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.36,8),steel);h.rotation.z=Math.PI/2;h.position.set(x,1.79,-.03);Gg.add(h)}// 오븐 손잡이
 }
 // 사인(천장에 매단 화장실 안내등)
 function sign(x,z){const g=new THREE.BoxGeometry(.32,.13,.05),m=new THREE.Mesh(g,[dark,dark,dark,dark,new THREE.MeshBasicMaterial({map:X.signV,fog:false}),new THREE.MeshBasicMaterial({map:X.signV,fog:false})]);m.position.set(x,yC-.1,z);G.add(m);
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.12,6),steel);rod.position.set(x,yC-.01,z);G.add(rod);F.signs.push(m)}
 // 앞쪽 구역
 if(fd>0){const z0=Z0+.02,z1=ZF-.7;lav(-1,z0,z1,z1,-1);const xi=xiAt((z0+z1)/2),yT=shell(1,z0,z1,xi);innerWall(1,z0,z1,xi,yT,null);galley(z1-z0-.1,xi-.002,(z0+z1)/2,Math.PI/2,yT);
  for(const ax of c.B1.aisles)sign(ax,ZF-.35)}
 // 뒤쪽 구역
 if(ad>0){const z0=ZA+.75,z1=Z1-.02;const xi=lav(-1,z0,z1,z0,1);lav(1,z0,z1,z0,1);const zg=Z1-.8,yT=yTop(zg,0);
  galley(2*(xi-.03),0,zg,0,Math.min(yC,yT));// 가운데 갤리 몸통(옆·위 막음)
  const body=new THREE.Mesh(new THREE.BoxGeometry(2*(xi-.03),Math.min(yC,yT)-yF,.78),lamM);body.position.set(0,yF+(Math.min(yC,yT)-yF)/2,zg+.39);G.add(body);
  for(const ax of c.E1.aisles)sign(ax,ZA+.35)}
 return F}
// 화장실 사용 상태 바꾸기(승객 있을 때만 사용 중이 될 수 있음)
function facTick(dt){const F=CV.fac;if(!F)return;const X=ftex(),busy=(CV.pax|0)>0;let any=0;
 for(const o of F.lav){o.t-=dt;if(o.t<=0||(!busy&&o.occ)){o.occ=busy?(Math.random()<.45?1:0):0;o.t=20+Math.random()*70;o.door.visible=!!o.occ;o.fold.visible=!o.occ;o.ind.material.map=o.occ?X.indO:X.indV;o.ind.material.needsUpdate=true}if(!o.occ)any=1}
 const m=any?X.signV:X.signO;for(const s of F.signs){if(s.material[4].map!==m){s.material[4].map=m;s.material[5].map=m;s.material[4].needsUpdate=s.material[5].needsUpdate=true}}}
/* ---------- 객실 만들기 ---------- */
function make(){const s=mdl.scale.x,T=texs();const G=new THREE.Group();G.name='cabinInterior';G.scale.setScalar(1/s);G.visible=false;
 const Rm=zm=>acRad(zm/s)*s;// 동체 반경(미터)
 const yWin=.43*s,yF=yWin-1.0,Ri=zm=>Rm(zm)-.07;
 const Z0=-6.35*s,Z1=7.0*s;// 앞/뒤 칸막이
 const hw=(zm,y)=>Math.sqrt(Math.max(0,Ri(zm)**2-y*y));// 높이 y 에서 측벽까지 반폭
 const seatW=.49,aisle=.5;
 const fit=(opts,sw,ai,W)=>{for(const o of opts){const w=o.reduce((a,b)=>a+b,0)*sw+(o.length-1)*ai;if(w<=W)return o}return opts[opts.length-1]};
 const Wa=2*(hw(0,yF+.65)-.12);
 const ECO=fit([[2,4,2],[3,3],[2,3],[2,2]],seatW,aisle,Wa),BUS=fit([[2,2,2],[2,2],[1,2,1],[1,1]],.64,.55,Wa);
 const xs=(lay,sw,ai)=>{const w=lay.reduce((a,b)=>a+b,0)*sw+(lay.length-1)*ai;let x=-w/2;const out=[],blk=[];for(let k=0;k<lay.length;k++){const b=[];for(let i=0;i<lay[k];i++){out.push(x+sw/2);b.push(x+sw/2);x+=sw}blk.push(b);x+=ai}return{x:out,blk,aisles:blk.slice(0,-1).map((b,k)=>(b[b.length-1]+blk[k+1][0])/2)}};
 const E1=xs(ECO,seatW,aisle),B1=xs(BUS,.64,.55);
 // 편의시설 구역(앞 fd·뒤 ad m)과 이코노미 좌석 간격: 이 기종 최대 탑승 인원(+시점용 2석)을 앉힐 수 있는 것 중 시설이 가장 많은 배치
 const plan=(fd,ad,pitch,nb,rv)=>{const rows=[];if(rv)rows.push(...rv);else{let z=Z0+(fd?fd+.6:1.0);for(let r=0;r<(nb==null?3:nb);r++){rows.push({z,b:1});z+=1.05}z+=.25;while(z<Z1-(ad?ad+.45:.75)){rows.push({z,b:0});z+=pitch}}
 const seats=[],arms=[];
  for(const rw of rows){const L_=rw.b?B1:E1,sc=rw.b?[1.3,1.06,1.2]:[1,1,1],hwz=hw(rw.z,yF+.65)-.08;
   for(const b of L_.blk){const ok=b.filter(x=>Math.abs(x)+(rw.b?.32:.245)<hwz);if(!ok.length)continue;for(const x of ok)seats.push({x,z:rw.z,sc,b:rw.b});
    const sw=rw.b?.64:seatW;for(let i=0;i<=ok.length;i++)arms.push({x:ok[0]-sw/2+i*sw,z:rw.z,sc})}}
  return{rows,seats,arms,fd,ad,pitch}};
 const need=(typeof PXH==='number'?PXH:176)+2;let PL=null;
 /* 소형 비즈니스 제트(최대 24명 이하): 여객기식 빽빽한 일반석 대신 넓은 간격의 비즈니스 좌석만, 정원에 맞는 줄 수를 객실 길이에 고르게 배치 */
 if(PXH<=24){const z0=Z0+1.95+.6,zE=Z1-(2.3+.45),one=z=>{const h=hw(z,yF+.65)-.08;let n=0;for(const bk of B1.blk)n+=bk.filter(x=>Math.abs(x)+.32<h).length;return n},per=Math.max(1,one(z0+2)),rn=Math.max(2,Math.ceil(need/per)),pit=Math.max(1.05,Math.min(2.4,(zE-z0)/rn)),rv=[];
  for(let i=0;i<rn;i++)rv.push({z:z0+i*pit,b:1});const p=plan(1.95,2.3,pit,0,rv);if(p.seats.length>=need)PL=p}
 if(!PL)for(const o of[[1.95,2.3,.79,3],[1.95,2.3,.77,3],[1.95,2.3,.79,2],[1.95,2.3,.77,2],[1.95,2.3,.75,2],[1.8,2.2,.76,2],[1.8,2.2,.74,2],[0,2.3,.78,3],[0,2.3,.75,3],[0,0,.8,3]]){const p=plan(...o);if(p.seats.length>=need){PL=p;break}}
 if(!PL)PL=plan(0,0,.8);
 const{rows,seats,arms,fd,ad}=PL,ZF=Z0+fd,ZA=Z1-ad;
 const yC=Math.min(yF+2.32,Rm(0)*.8),yBb=yF+1.8,yBt=Math.min(yF+2.16,yC-.04);
 const NZ=Math.ceil((Z1-Z0)/.4);
 // 1) 바닥
 const floorM=cabMat({map:T.carpet,roughness:.95});T.carpet.repeat.set(1,1);
 {const g=sweep(Z0,Z1,NZ,z=>{const w=hw(z,yF);return[[w,yF],[-w,yF]]},1);g.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*.8});const m=new THREE.Mesh(g,floorM);G.add(m);
  const fb=sweep(Z0,Z1,NZ,z=>{const w=hw(z,yF);return[[-w,yF-.02],[w,yF-.02]]});G.add(new THREE.Mesh(fb,cabMat({color:0x30363d})))}
 // 2) 측벽(창 구멍은 셰이더로)
 const linM=cabMat({map:T.lining,roughness:.7,side:THREE.DoubleSide},sh=>{sh.uniforms.uS={value:s};sh.uniforms.uWp={value:WPT};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uS;uniform float uWp;varying vec3 vLP;
float hullR(float z){float zs[13]=float[13](-10.6,-10.25,-9.65,-8.8,-7.7,-6.2,-3.8,0.,4.8,7.3,9.1,10.2,10.8);float rs[13]=float[13](.035,.18,.48,.88,1.18,1.38,1.48,1.5,1.46,1.3,.98,.58,.12);
 for(int i=1;i<13;i++){if(z<=zs[i]||i==12)return mix(rs[i-1],rs[i],clamp((z-zs[i-1])/(zs[i]-zs[i-1]),0.,1.));}return rs[12];}`)
  .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  {float zf=vLP.z/uS;float zc=clamp(floor((zf+6.)/uWp+.5)*uWp-6.,-6.,6.5);float ac=acos(clamp(.43/hullR(zc),-1.,1.));float a=atan(abs(vLP.x),vLP.y);
   float q=1.22;if(pow(abs(zf-zc)/(.11*q),1.667)+pow(abs(a-ac)/(.12*q),1.667)<1.)discard;}`)});linM.userData.k='lin';
 {const cm=linM.customProgramCacheKey;linM.customProgramCacheKey=()=>'cabLin'}
 for(const sd of[-1,1]){const g=sweep(Z0,Z1,NZ*2,z=>{const r=Ri(z),a0=Math.acos(Math.max(-1,yF/r)),a1=Math.acos(Math.min(1,yBt/r)),pts=[];for(let j=0;j<=22;j++){const a=a0+(a1-a0)*j/22;pts.push([sd*r*Math.sin(a),r*Math.cos(a)])}return sd>0?pts:pts.reverse()},.6);
  G.add(new THREE.Mesh(g,linM));
  // 바닥 쪽 공조 그릴 띠
  G.add(new THREE.Mesh(sweep(Z0,Z1,NZ,z=>{const w=hw(z,yF+.1);return sd>0?[[w-.005,yF+.06],[w-.03,yF+.14]]:[[-w+.03,yF+.14],[-w+.005,yF+.06]]}),cabMat({color:0x9ea6ab,roughness:.6})))}
 // 3) 창 리빌(터널)·안쪽 유리·가리개
 {const revM=cabMat({color:0xe6e8e5,roughness:.6,side:THREE.DoubleSide}),paneM=new THREE.MeshPhysicalMaterial({fog:false,color:0x9fb8c8,transparent:true,opacity:.12,roughness:.05,depthWrite:false,side:THREE.DoubleSide}),
   shM=cabMat({color:0xd8dcda,roughness:.55,side:THREE.DoubleSide});const RV=[],PN=[],SHD=[];
  const se=(t,p)=>Math.sign(t)*Math.pow(Math.abs(t),p);
  for(const sd of[-1,1])for(let zf=-6;zf<=6.6;zf+=WPT){const zm=zf*s,ac=Math.acos(Math.min(1,.43/acRad(zf)));
   const P=(zz,aa,r)=>[sd*r*Math.sin(aa),r*Math.cos(aa),zz];
   const ring=(q,r,zfz)=>{const o=[];for(let i=0;i<=24;i++){const t=i/24*6.2832,c=Math.cos(t),n=Math.sin(t),z2=zf+se(c,.6)*.11*q,a2=ac+se(n,.6)*.12*q;o.push(P(z2*s,a2,(r==null?acRad(z2)*s+.02*s:Ri(z2*s))))}return o};
   const A=ring(1.22,0),B=ring(1.0,null);// 안쪽(측벽) → 바깥(유리)
   for(let i=0;i<24;i++)RV.push(...A[i],...B[i],...A[i+1],...A[i+1],...B[i],...B[i+1]);
   // 안쪽 유리(바깥 유리보다 약간 안쪽)
   const C0=ring(1.0,null).map(p=>{const k=1-.035/Math.hypot(p[0],p[1]);return[p[0]*k,p[1]*k,p[2]]}),cc=[0,0,0];C0.forEach(p=>{cc[0]+=p[0]/25;cc[1]+=p[1]/25;cc[2]+=p[2]/25});
   for(let i=0;i<24;i++)PN.push(...cc,...C0[i],...C0[i+1]);
   // 가리개: 위에서 f 만큼 내려옴(창마다 다름)
   const f=(Math.random()<.35&&Math.abs(zf)>1.2)?rnd(.2,1):0;if(f>0){const C1=C0.map(p=>{const k=1-.012/Math.hypot(p[0],p[1]);return[p[0]*k,p[1]*k,p[2]]});const ys=C1.map(p=>p[1]),y1=Math.max(...ys),y0=Math.min(...ys),cut=y1-(y1-y0)*f;
    const cl_=p=>[p[0],Math.max(p[1],cut),p[2]];const c2=[cc[0],Math.max(cc[1],cut),cc[2]].map((v,i)=>i==1?Math.max(cut,(y1+cut)/2):v);
    for(let i=0;i<24;i++)SHD.push(...c2,...cl_(C1[i]),...cl_(C1[i+1]))}}
  const tri=(a,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();const o=new THREE.Mesh(g,m);G.add(o);return o};
  tri(RV,revM);tri(PN,paneM).renderOrder=2;if(SHD.length)tri(SHD,shM)}
 // 4) 짐칸(좌우) + 승객 서비스 패널
 const binM=cabMat({map:T.bin,roughness:.5});T.bin.repeat.set(1,1);
 const binD=.58;
 for(const sd of[-1,1]){const prof=z=>{const xo=hw(z,yBb+.03)-.01,xt=hw(z,yBt)-.01,xi=xo-binD;const p=[[xt,yBt],[xi+.12,yBt+.01],[xi+.02,yBt-.06],[xi-.03,yBb+.18],[xi,yBb+.02],[xi+.05,yBb],[xo,yBb]];return(sd>0?p:p.map(q=>[-q[0],q[1]]).reverse())};
  const g=sweep(ZF+.05,ZA-.05,NZ*2,prof);const uv=g.attributes.uv.array,ps=g.attributes.position.array;for(let i=0;i<uv.length/2;i++){uv[i*2]=uv[i*2]/1.1;uv[i*2+1]=ps[i*3+2]/1.55}
  // 문 면 텍스처: u=단면 거리 → 앞면 영역만 그림이 오도록(대략)
  for(let i=0;i<uv.length/2;i++){const t=uv[i*2+1];uv[i*2+1]=uv[i*2]*1.0;uv[i*2]=t}
  CV._binSideG=CV._binSideG||{};CV._binSideG[sd]=g;// (문 열리는 짐칸으로 대체: binsBuild)
  // PSU 띠(짐칸 아래)
  const pg=sweep(ZF+.05,ZA-.05,NZ,z=>{const xo=hw(z,yBb)-.01,xi=xo-binD+.08;return sd>0?[[xi,yBb-.005],[xo-.12,yBb-.005]]:[[-xo+.12,yBb-.005],[-xi,yBb-.005]]});
  {const u=pg.attributes.uv.array,p=pg.attributes.position.array;for(let i=0;i<u.length/2;i++){u[i*2]=p[i*3+2]/.8;u[i*2+1]=u[i*2+1]/(binD-.2)}}
  G.add(new THREE.Mesh(pg,cabMat({map:T.psu,roughness:.6,side:THREE.DoubleSide})))}
 // 5) 천장 + 간접조명 띠
 {const ceilM=cabMat({map:T.lining,roughness:.7,side:THREE.DoubleSide});
  const g=sweep(Z0,Z1,NZ,z=>{const xi=hw(z,yBb+.03)-.01-binD+.12,p=[];for(let j=0;j<=12;j++){const x=-xi+2*xi*j/12;p.push([x,yC+.1*(1-(x/xi)**2)])}return p});G.add(new THREE.Mesh(g,ceilM));
  for(const sd of[-1,1]){const lg=sweep(Z0,Z1,NZ,z=>{const xi=hw(z,yBb+.03)-.01-binD+.12;return sd>0?[[xi-.02,yC-.005],[xi+.08,yBt+.02]]:[[-xi-.08,yBt+.02],[-xi+.02,yC-.005]]});
   {const sm=new THREE.MeshBasicMaterial({color:0xe8f0ff,side:THREE.DoubleSide,fog:false});STRIPM.push(sm);G.add(new THREE.Mesh(lg,sm))}}
  // 짐칸~천장 사이 막음 + 통로 천장 조명 줄
  for(const sd of[-1,1])G.add(new THREE.Mesh(sweep(Z0,Z1,NZ,z=>{const xi=hw(z,yBb+.03)-.01-binD+.12,xt=hw(z,yBt)-.01;return sd>0?[[xi+.08,yBt+.02],[xt,yBt]]:[[-xt,yBt],[-xi-.08,yBt+.02]]}),ceilM))}
 // 6) 앞/뒤 칸막이
 {const wallT=T.wall;for(const [z,face] of[[Z0,1],[Z1,-1]]){const sh=new THREE.Shape(),r=Ri(z),a0=Math.acos(Math.max(-1,yF/r)),a1=Math.acos(Math.min(1,(yC+.1)/r));
   sh.moveTo(-r*Math.sin(a0),yF);for(let j=0;j<=16;j++){const a=a0+(a1-a0)*j/16;sh.lineTo(-r*Math.sin(a),r*Math.cos(a))}for(let j=16;j>=0;j--){const a=a0+(a1-a0)*j/16;sh.lineTo(r*Math.sin(a),r*Math.cos(a))}sh.closePath();
   const g=new THREE.ShapeGeometry(sh,8),p=g.attributes.position,u=g.attributes.uv,W=hw(z,yF);for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)*face/(2*Math.min(W,2.4))+.5),(p.getY(i)-yF)/2.2);
   const m=new THREE.Mesh(g,cabMat({map:wallT,roughness:.6}));m.position.z=z;if(face<0)m.rotation.y=Math.PI;G.add(m)}}
 // 7) 좌석
 const fab=cabMat({map:T.fabric,vertexColors:true,color:0x2f4f86,roughness:.85}),fabB=cabMat({map:T.fabric,vertexColors:true,color:0x5a2d3a,roughness:.7});
 const SG=seatGeo2(),mk=(g,m,list)=>{const im=new THREE.InstancedMesh(g,m,Math.max(1,list.length));const o=new THREE.Object3D();list.forEach((q,i)=>{o.position.set(q.x,yF,q.z);o.rotation.set(0,0,0);o.scale.set(...q.sc);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.count=list.length;im.frustumCulled=false;G.add(im);return im};
 mk(SG.f,fabB,seats.filter(q=>q.b));mk(SG.f,fab,seats.filter(q=>!q.b));
 mk(SG.h,cabMat({vertexColors:true,roughness:.45}),seats);mk(SG.c,cabMat({map:T.fabric,color:0xf3f1ea,roughness:.9}),seats);
 mk(armGeo2(),cabMat({vertexColors:true,roughness:.5}),arms);
 // 다리 틀(좌석 묶음마다 2개) + 바닥 좌석 레일
 {const legs=[],rails=new Map();for(const rw of rows){const L_=rw.b?B1:E1,sw=rw.b?.64:seatW,sc=rw.b?[1.3,1.06,1.2]:[1,1,1],hwz=hw(rw.z,yF+.65)-.08;
   for(const b of L_.blk){const ok=b.filter(x=>Math.abs(x)+(rw.b?.32:.245)<hwz);if(!ok.length)continue;const x0=ok[0]-sw/2,x1=ok[ok.length-1]+sw/2,cx=(x0+x1)/2,bw=x1-x0;
    for(const lx of(ok.length==1?[cx-.18*sc[0],cx+.18*sc[0]]:[cx-bw*.3,cx+bw*.3])){legs.push({x:lx,z:rw.z,sc:[1,sc[1],sc[2]]});const k=(rw.b?'b':'e')+lx.toFixed(2),r=rails.get(k)||{x:lx,z0:1e9,z1:-1e9};r.z0=Math.min(r.z0,rw.z-.35);r.z1=Math.max(r.z1,rw.z+.35);rails.set(k,r)}}}
  mk(legGeo(),cabMat({vertexColors:true,roughness:.4,metalness:.3}),legs);
  const rM=cabMat({color:0x8a9298,roughness:.35,metalness:.5});for(const r of rails.values()){const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.008,r.z1-r.z0),rM);m.position.set(r.x,yF+.004,(r.z0+r.z1)/2);G.add(m)}}
 // 통로 카펫 + 바닥 비상 유도등(통로 양쪽 띠)
 {const bR=rows.filter(r=>r.b),eR=rows.filter(r=>!r.b),runM=cabMat({map:T.runner,roughness:.95}),emM=new THREE.MeshBasicMaterial({color:0xcfe6b6,fog:false}),emD=cabMat({color:0x6c7378,roughness:.5});
  const seg=(axs,za,zb)=>{if(zb<=za)return;for(const ax of axs){const L=zb-za,g=new THREE.PlaneGeometry(.5,L);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*L/1.6);
    const m=new THREE.Mesh(g,runM);m.position.set(ax,yF+.003,(za+zb)/2);G.add(m);
    for(const s2 of[-1,1]){const d=new THREE.Mesh(new THREE.BoxGeometry(.03,.006,L),emD);d.position.set(ax+s2*.26,yF+.003,(za+zb)/2);G.add(d);const e=new THREE.Mesh(new THREE.BoxGeometry(.014,.004,L-.02),emM);e.position.set(ax+s2*.26,yF+.0065,(za+zb)/2);G.add(e)}}};
  const zb=bR.length?bR[bR.length-1].z+.65:Z0+.4;if(bR.length)seg(B1.aisles,Math.max(Z0+.25,ZF-.6),zb);if(eR.length)seg(E1.aisles,zb,Math.min(Z1-.25,ZA+.6));}
 // 벽 아래 공기 흡입 그릴(측벽 하단 띠)
 {const gM=cabMat({map:T.grille,roughness:.6,side:THREE.DoubleSide});for(const sd of[-1,1]){const g=sweep(ZF+.05,ZA-.05,NZ,z=>{const a=hw(z,yF)-.005,b=hw(z,yF+.2)-.005;return sd>0?[[a,yF],[b,yF+.2]]:[[-b,yF+.2],[-a,yF]]});
   const u=g.attributes.uv.array,p=g.attributes.position.array;for(let i=0;i<u.length/2;i++){u[i*2]=p[i*3+2]/.5;u[i*2+1]=(p[i*3+1]-yF)/.2}G.add(new THREE.Mesh(g,gM))}}
 // 가운데 짐칸(통로가 둘인 배치)
 if(E1.blk.length>=3){const mb=E1.blk[1],xl=mb[0]-.16,xr=mb[mb.length-1]+.16,yb=yF+1.86,yt=yC+.06;
  const g=sweep(Math.max(Z0+.6,ZF+.1),Math.min(Z1-.4,ZA-.1),NZ,()=>[[xl,yt],[xl,yb+.16],[xl+.03,yb+.03],[xl+.1,yb],[xr-.1,yb],[xr-.03,yb+.03],[xr,yb+.16],[xr,yt]]);
  {const u=g.attributes.uv.array,ps=g.attributes.position.array;for(let i=0;i<u.length/2;i++){const t=ps[i*3+2]/1.55;u[i*2+1]=Math.min(1,u[i*2]/.5);u[i*2]=t}}
  CV._binC={xl,xr,yb,yt};const pg=sweep(Math.max(Z0+.6,ZF+.1),Math.min(Z1-.4,ZA-.1),NZ,()=>[[xl+.12,yb-.004],[xr-.12,yb-.004]]);{const u=pg.attributes.uv.array,ps=pg.attributes.position.array;for(let i=0;i<u.length/2;i++){u[i*2+1]=u[i*2]/(xr-xl-.24);u[i*2]=ps[i*3+2]/.8}}
  G.add(new THREE.Mesh(pg,cabMat({map:T.psu,roughness:.6,side:THREE.DoubleSide})))}
 // 편의시설(화장실·갤리)
 CV.fac=facilities({G,hw,Ri,yF,yC,Z0,Z1,ZF,ZA,fd,ad,E1,B1});
 try{CV.bins=binsBuild({G,hw,yF,yC,yBb,yBt,binD,Z0,Z1,ZF,ZA,E1,B1,binM,C:E1.blk.length>=3?CV._binC:null})}catch(e){console.warn('[cabin] 짐칸 만들기 실패',e);CV.bins=null}CV.ZF=ZF;CV.ZA=ZA;CV.plan={fd,ad,pitch:PL.pitch,need,bus:rows.filter(r=>r.b).length};
 // 좌석 등 화면(IFE)
 ifeBuild(G,seats,rows,yF);
 // 비상구 표시(앞뒤 칸막이 위)
 {const ex=tex(256,64,(g,w,h)=>{g.fillStyle='#0d6b2f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('EXIT',w/2,46)});
  for(const [zz,ry] of[[Z0+.02,0],[Z1-.02,Math.PI]])for(const sd of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.075),new THREE.MeshBasicMaterial({map:ex,fog:false}));m.position.set(sd*.9,yC-.12,zz);m.rotation.y=ry;G.add(m)}}
 fus.add(G);
 {const eco=rows.filter(r=>!r.b),zM=(eco.length?eco.reduce((a,b)=>Math.abs(b.z)<Math.abs(a.z)?b:a):rows[0]).z,row=seats.map((q,i)=>[q,i]).filter(([q])=>!q.b&&Math.abs(q.z-zM)<.01).sort((a,b)=>a[0].x-b[0].x);CV.camSeats=new Set(row.slice(0,2).map(a=>a[1]))}
 CV.G=G;CV.fus=fus;CV.s=s;CV.yF=yF;CV.Z0=Z0;CV.Z1=Z1;CV.seats=seats;CV.E1=E1;CV.B1=B1;CV.hw=hw;CV.rows=rows;CV.pax=-1;CV.paxIM=null;CV.n={seats:seats.length,rows:rows.length,eco:ECO.join('-'),bus:BUS.join('-')};
 return G}
/* ---------- 객실 조명 단계 + 승객 애니메이션 시간 ----------
 탑승·하차: 밝게 / 이착륙(고도 낮음): 어둡게 / 순항: 낮엔 보통, 밤엔 어둡고 따뜻한 색. */
const LC=new THREE.Color();
function cabLight(dt){PT.value+=dt;
 let tu=0;try{tu=Math.min(1,(Math.abs(st.az||0)+Math.abs(st.turb||0))*.5)}catch(e){}PTU.value+=(tu-PTU.value)*Math.min(1,dt*2);
 let ul=.3,ud=.38,warm=0;try{const night=(typeof NI!=='undefined'?NI:0);
  if(st.bd>0||!st.air&&P.position.y<60&&CV.pax<=0){ul=.34;ud=.42}
  else if(st.air&&P.position.y<900){ul=.11;ud=.2;warm=.6}
  else if(st.air){ul=.3-.17*night;ud=.38-.16*night;warm=night*.8}}catch(e){}
 const k=Math.min(1,dt*1.5);UL.value+=(ul-UL.value)*k;UD.value+=(ud-UD.value)*k;
 STRIPM.forEach(m=>{m.color.setRGB(.91,.94,1).lerp(LC.setRGB(1,.82,.55),warm).multiplyScalar(.45+UL.value*1.9)})}
/* ---------- 승객 배치 ---------- */
let PAXG=null,HAIR=null;
const HAIRF=['simpleparted','buzzed','beard','long','buns'];
function loadHair(){if(HAIR)return;HAIR={};const gl=new THREE.addons.GLTFLoader();let left=HAIRF.length;
 for(const k of HAIRF)gl.load('assets/people/hair_'+k+'.glb',g=>{HAIR[k]=g.scene;if(!--left)HAIR.ok=1},null,()=>{if(!--left)HAIR.ok=1})}
// 머리 모양 조합: 남(가르마/짧은 머리/수염 조합), 여(긴 머리/올림머리)
const VAR={m:[['simpleparted'],['buzzed'],['simpleparted','beard'],['buzzed','beard'],['simpleparted']],f:[['long'],['buns'],['long']]};
function paxGeo(){if(PAXG)return PAXG;const pe=window.PEOPLE;if(!pe||!pe.ready||!pe.src.male)return null;loadHair();if(!HAIR.ok)return null;
 try{const hm={},hf={};for(const k of['simpleparted','buzzed','beard'])if(HAIR[k])hm[k]=HAIR[k];for(const k of['long','buns'])if(HAIR[k])hf[k]=HAIR[k];
  const bm=bakeSeated(pe.src.male,hm),bf=bakeSeated(pe.src.female,hf);PAXG={m:VAR.m.map(v=>bm(v)),f:VAR.f.map(v=>bf(v))}}catch(e){console.warn('[cabin] 승객 굽기 실패',e);PAXG={fail:1}}return PAXG}
const SHIRTS=[0x2b4a7a,0xb03a2e,0x2f6b45,0xe8e4da,0x333840,0x7a4a8c,0xc8a24a,0x4a7fa8,0x8a8f96,0x1f2a3a,0xf2efe8,0x5c3a2e],PANTS=[0x1f2a3a,0x2b2f36,0x3e4a5c,0x5a4a3a,0x22262b,0x6b6f75],
 HAIRC=[0x0e0b0a,0x16110e,0x1e1611,0x2b1d14,0x3e2a1c,0x5a3f28,0x8a6a45,0x6e6e70];
/* 승객 배치: 실제 탑승 인원만큼, 비행마다 다른 무작위 좌석.
 - 좌석 순서·외모는 비행마다 바뀌는 시드(탑승 인원 st.bn + 누적 운항 횟수)로 섞음 → 같은 비행 안에서는 시점을 다시 열어도 그대로.
 - 시드마다 한 번만 모두 만들고, 인원이 바뀌면 그룹별 표시 개수(count)만 바꿈(탑승·하차 중에도 매 프레임 다시 만들지 않음). */
function paxSeed(){if(CV.force!=null)return 7;try{return(((st.bn|0)*7919+((typeof TOT!=='undefined'&&TOT)?TOT[0]|0:0)*104729)%1000003)+11}catch(e){return 11}}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function paxBuild(seed){const G=CV.G,pg=paxGeo();if(CV.paxIM)CV.paxIM.forEach(m=>{G.remove(m);m.geometry.dispose();m.dispose()});CV.paxIM=[];CV.paxSeed=seed;
 const R_=rng(seed),idx=CV.seats.map((q,i)=>i).filter(i=>!(CV.camSeats&&CV.camSeats.has(i)));
 for(let i=idx.length-1;i>0;i--){const j=Math.floor(R_()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}// 무작위 탑승 순서
 const A=CV.seats.map(()=>[R_(),R_(),R_(),R_(),R_(),R_(),R_(),R_()]);// 좌석별 외모 난수
 const pe=window.PEOPLE,groups={};idx.forEach((i,rk)=>{const a=A[i],fem=a[0]<.45,dark=a[1]<.25,vi=Math.floor(a[2]*(fem?VAR.f:VAR.m).length),k=(fem?'f':'m')+(dark?'d':'l')+vi;(groups[k]=groups[k]||[]).push([i,rk])});
 const o=new THREE.Object3D();
 for(const k in groups){const list=groups[k],fem=k[0]=='f',src=fem?pe.src.female:pe.src.male,map=src.tex[k[1]=='d'?1:0],g=(fem?pg.f:pg.m)[+k.slice(2)].clone();
  const sh=new Float32Array(list.length*3),pa=new Float32Array(list.length*3),hc=new Float32Array(list.length*3),c=new THREE.Color();
  list.forEach(([i],j)=>{const a=A[i];c.setHex(SHIRTS[Math.floor(a[3]*SHIRTS.length)]);sh.set([c.r,c.g,c.b],j*3);c.setHex(PANTS[Math.floor(a[4]*PANTS.length)]);pa.set([c.r,c.g,c.b],j*3);
   const hr=a[5];c.setHex(HAIRC[hr<.86?Math.floor(hr/.86*4):4+Math.floor((hr-.86)/.14*4)]);hc.set([c.r,c.g,c.b],j*3)});
  g.setAttribute('aShirt',new THREE.InstancedBufferAttribute(sh,3));g.setAttribute('aPants',new THREE.InstancedBufferAttribute(pa,3));g.setAttribute('aHairC',new THREE.InstancedBufferAttribute(hc,3));
  const im=new THREE.InstancedMesh(g,paxMat(map),list.length);list.forEach(([i],j)=>{const q=CV.seats[i],a=A[i];o.position.set(q.x,CV.yF+(q.b?.03:0),q.z+(q.b?.06:0));o.rotation.set(0,(a[6]-.5)*.12,0);o.scale.setScalar(.97+a[7]*.05);o.updateMatrix();im.setMatrixAt(j,o.matrix)});
  im.userData.rk=list.map(x=>x[1]);im.count=0;im.frustumCulled=false;G.add(im);CV.paxIM.push(im)}}
function setPax(n){const G=CV.G;if(!G)return;const pg=paxGeo();if(!pg||pg.fail)return;n=Math.max(0,Math.min(n|0,CV.seats.length-(CV.camSeats?CV.camSeats.size:0)));
 if(n>0){const sd=paxSeed();if(sd!==CV.paxSeed||!CV.paxIM||!CV.paxIM.length){paxBuild(sd);CV.pax=-1}}
 if(n===CV.pax)return;CV.pax=n;if(CV.paxIM)CV.paxIM.forEach(im=>{const r=im.userData.rk;let c=0;while(c<r.length&&r[c]<n)c++;im.count=c});CV.n.pax=n}
// 지금 기내 인원: 탑승 중(진행률×인원) / 탑승 완료(st.pax) / 하차 중(남은 비율) / 자유 비행 0
function paxNow(){if(CV.force!=null)return CV.force;if(!st||CFG&&CFG.free)return 0;if(st.pax>0)return st.bd>0?Math.round(st.pax*(1-st.bd)):st.pax;if(st.bd>0&&st.bn)return Math.round(st.bn*st.bd);return 0}
/* ---------- 객실 시점 ---------- */
let hidden=[];
const isIn=(o,G)=>{for(let q=o;q;q=q.parent)if(q===G)return true;return false};
function exteriorWin(on){// 바깥 창(가짜 실내 그림) 숨김/복원
 if(on){hidden=[];fus.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry||isIn(o,CV.G))return;const g=o.geometry,p=g.attributes.position;let hide=!!g.attributes.aWl;
  // 창 둘레 원판(실링·프레임, 가운데가 막힌 것): 첫 줄 21개 정점이 모두 한 점(중심)
  if(!hide&&p&&p.count===63){hide=true;for(let i=1;i<21;i++)if(Math.abs(p.getX(i)-p.getX(0))+Math.abs(p.getY(i)-p.getY(0))+Math.abs(p.getZ(i)-p.getZ(0))>1e-6){hide=false;break}}
  if(hide){o.visible=false;hidden.push(o)}})}else{hidden.forEach(o=>o.visible=true);hidden=[]}}
function ensure(){if(!CV.G||CV.fus!==fus||!CV.G.parent){try{if(CV.G&&CV.G.parent)CV.G.parent.remove(CV.G);make()}catch(e){console.warn('[cabin] 만들기 실패',e);CV.G=null;return false}}return true}
function seatCam(){const E=CV.E1,G=CV.G;if(!G)return;if(CV.seat===3)return walkCam();const eco=CV.rows.filter(r=>!r.b),zMid=(eco.length?eco.reduce((a,b)=>Math.abs(b.z)<Math.abs(a.z)?b:a):CV.rows[0]).z;
 if(CV.seat===1){const xs=CV.seats.filter(q=>!q.b&&Math.abs(q.z-zMid)<.01).map(q=>q.x).sort((a,b)=>a-b),xw=xs.length>1?xs[1]:xs[0];L.set(xw,CV.yF+1.16,zMid+.12);return{pos:L.clone(),yaw:.95,pit:-.1}}
 const ax=E.aisles.length?E.aisles[0]:0;return{pos:new THREE.Vector3(ax,CV.yF+1.62,(CV.ZF||CV.Z0)+((CV.ZF||CV.Z0)>CV.Z0+.1?.3:.55)),yaw:Math.PI,pit:-.12}}
function setOn(k){CV.seat=k;CV.on=k?1:0;if(CV.on){if(!ensure()){CV.on=0;CV.seat=0}else{CV.G.visible=true;exteriorWin(true);CV.ly=0;CV.lp=0;CV.pax=-1;if(k===3)walkStart()}}else{if(CV.G)CV.G.visible=false;exteriorWin(false);try{wingClip(false)}catch(e){}}
 btn&&btn.classList.toggle('on',!!CV.on);if(btn)btn.textContent=['객실','객실·창가','객실·통로','객실·걷기'][CV.seat];if(typeof walkUI==='function')walkUI();try{toast(CV.on?(CV.seat==1?'객실 시점 — 창가석 (끌어서 둘러보기)':CV.seat==3?'객실 걷기 — WASD/방향키로 이동, Shift 빠르게, 끌어서 둘러보기':'객실 시점 — 통로'):'객실 시점 끔')}catch(_){}}
/* 날개 상자가 객실 바닥 위로 살짝 솟는 부분: 객실 시점일 때만 동체 안·바닥 위 영역에서 잘라냄(바깥에서 보이는 날개는 그대로).
 clipIntersection: 세 평면 모두의 음(−)쪽 = |x|<동체 폭 && y>바닥 인 곳만 잘림. 끌 때는 평면을 멀리 보내(다시 컴파일 없이) 아무것도 안 자름. */
const WCL={L:[new THREE.Plane(new THREE.Vector3(-1,0,0),0),new THREE.Plane(new THREE.Vector3(1,0,0),0),new THREE.Plane(new THREE.Vector3(0,-1,0),0)],W:null,mats:null,fus:null};
WCL.W=WCL.L.map(p=>p.clone());WCL.spr=new Set();WCL.k=0;
function wingClip(on){const G=CV.G;if(!G)return;
 if(WCL.fus!==fus){WCL.fus=fus;WCL.mats=new Set();G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),v=new THREE.Vector3(),W=hwMax()+.1;
  try{R.localClippingEnabled=true}catch(e){}
  P.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position)return;for(let q=o;q;q=q.parent)if(q===G||q===fus)return;
   const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),p=o.geometry.attributes.position;let hit=false;
   for(let i=0;i<p.count&&!hit;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);if(Math.abs(v.x)<W&&v.y>CV.yF+.005&&v.y<CV.yF+2.6&&v.z>CV.Z0&&v.z<CV.Z1)hit=true}
   if(hit)for(const mt of(Array.isArray(o.material)?o.material:[o.material])){if(!mt.clippingPlanes){mt.clippingPlanes=WCL.W;mt.clipIntersection=true;mt.needsUpdate=true}WCL.mats.add(mt)}})}
 const W=hwMax()+.1;
 // 평면(객실 좌표): x > −W, x < W, y > 바닥(+.004)
 WCL.L[0].set(new THREE.Vector3(1,0,0),W);WCL.L[0].negate();
 WCL.L[1].set(new THREE.Vector3(1,0,0),-W);
 WCL.L[2].set(new THREE.Vector3(0,-1,0),on?CV.yF+.004:1e6);
 G.updateMatrixWorld(true);WCL.L.forEach((p,i)=>WCL.W[i].copy(p).applyMatrix4(G.matrixWorld))
 // 날개·꼬리 불빛 번짐(스프라이트)은 화면을 향한 큰 사각형이라 객실 안까지 들어와 뿌옇게 보임 → 객실 시점일 때만 카메라 레이어에서 뺌
 if(on){if(!(WCL.k++%30)){P.traverse(o=>{if(!o.isSprite)return;for(let q=o;q;q=q.parent)if(q===G)return;if(o.layers.mask===1){o.layers.set(30);WCL.spr.add(o)}})}}
 else if(WCL.spr.size){WCL.spr.forEach(o=>o.layers.set(0));WCL.spr.clear();WCL.k=0}}
function hwMax(){return CV.s?acRad(0)*CV.s:2}
const _camU=camU;
window.camU=camU=function(dt){
 try{binState(dt)}catch(e){}
 const ok=CV.on&&!fc&&st&&!st.dead&&!(pil&&cm==3);
 if(!ok){if(CV.on&&(st&&st.dead))setOn(0);return _camU(dt)}
 const cm0=cm;cm=0;try{_camU(dt)}finally{cm=cm0}
 if(CV.fus!==fus&&!ensure())return;
 if(CK)CK.G.visible=false;fus.visible=true;CV.G.visible=true;
 try{wingClip(true)}catch(e){}
 try{facTick(dt)}catch(e){}
 const pn=paxNow();if(pn!==CV.pax)setPax(pn);
 try{cabLight(dt)}catch(e){}
 if(CV.seat===3){if(!walkAllowed()){const why=apOn()||!st.air?'기체가 움직여':'오토파일럿이 꺼져';setOn(0);try{toast(why+' 원래 시점으로 돌아왔어요 — 조종하세요','w')}catch(_){}return _camU(dt)}else walkTick(dt)}
 const sc=seatCam();P.updateMatrixWorld(true);C.position.copy(CV.G.localToWorld(sc.pos.clone()));
 E.set(sc.pit+CV.lp,sc.yaw+CV.ly,0,'YXZ');C.quaternion.copy(P.quaternion).multiply(Q.setFromEuler(E));
 const asp=innerWidth/innerHeight;camProj(asp<1.2?82:68,.05)};
/* 끌어서 둘러보기(객실 시점에서만; 비행 조종 드래그 대신) */
{let d=null,tp=null;const cvs=(typeof cv!=='undefined'&&cv)||R.domElement,rc=new THREE.Raycaster(),nd=new THREE.Vector2();rc.far=4;
 // 짧게 눌렀을 때(끌지 않음) 좌석 화면 조작
 const tap=(x,y)=>{if(!CV.ife||!CV.ifeTap)return;const r=cvs.getBoundingClientRect();nd.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height*2-1));
  try{C.updateMatrixWorld(true);CV.G.updateMatrixWorld(true);rc.setFromCamera(nd,C);const objs=[CV.ife.faceIM,...Object.values(CV.ife.scr)].filter(Boolean),hits=rc.intersectObjects(objs,false);
   for(const h of hits)if(CV.ifeTap(h))return}catch(e){console.warn('[cabin] 화면 누르기 실패',e)}};
 cvs.addEventListener('pointerdown',e=>{if(!CV.on)return;d={x:e.clientX,y:e.clientY};tp={x:e.clientX,y:e.clientY,t:performance.now()};e.stopImmediatePropagation()},true);
 addEventListener('pointermove',e=>{if(!CV.on||!d)return;CV.ly=CV.seat===3?CV.ly-(e.clientX-d.x)*.004:Math.max(-2.6,Math.min(2.6,CV.ly-(e.clientX-d.x)*.004));CV.lp=Math.max(-1,Math.min(.9,CV.lp-(e.clientY-d.y)*.004));d={x:e.clientX,y:e.clientY};e.stopImmediatePropagation()},true);
 addEventListener('pointerup',e=>{if(tp&&CV.on&&performance.now()-tp.t<450&&Math.hypot(e.clientX-tp.x,e.clientY-tp.y)<8)tap(e.clientX,e.clientY);tp=null;d=null},true)}
/* 툴바 버튼 */
let btn=null;
{const st_=document.createElement('style');const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M7 4v9a2 2 0 002 2h7l2 5M7 13h8M9 4h0M16 15v-3a1 1 0 00-1-1H9'/></svg>`;
 st_.textContent=`[data-ic="seat"]{--m:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;document.head.appendChild(st_);
 const tb=document.getElementById('tb');if(tb){btn=document.createElement('button');btn.id='tbcab';btn.title='객실 시점 (창가석 → 통로 → 끔)';btn.textContent='객실';btn.dataset.ic='seat';
  btn.onclick=()=>{if(window.GW&&GW.on)GW.set(0);if(typeof fc!=='undefined'&&fc&&typeof fcT==='function'&&CV.seat===0)fcT();setOn(CV.seat===2&&walkAllowed()?3:CV.seat>=2?0:CV.seat+1)};const ref=document.getElementById('tbzi');tb.insertBefore(btn,ref||null)}}
// 기체가 다시 만들어지면 다음 진입 때 새로 만든다
const _b=window.build;window.build=build=function(){const r=_b.apply(this,arguments);if(CV.on)setOn(0);CV.G=null;PAXG=PAXG;return r};
/* ===== 오토파일럿 중 객실 걷기(서서 돌아다니기) =====
 - 객실 버튼: 창가 → 통로 → (오토파일럿 켜져 있으면) 걷기 → 끔. 오토파일럿이 꺼지면 통로 시점으로 돌아감.
 - 이동: WASD/방향키(Shift 빠르게), 모바일은 왼쪽 아래 조이스틱. 시선은 화면 끌기.
 - 충돌: 좌석 줄 근처에서는 통로 안에서만, 줄 사이가 넓은 곳(앞·뒤 구역, 등급 경계)은 측벽까지. 화장실·갤리 칸은 들어가지 않음. */
function apOn(){return typeof ap!=='undefined'&&ap&&!!ap.on}
// 주차 중: 지상·정지(속도 거의 0)·생존 — 이때도 객실을 걸어 다닐 수 있음
function parked(){return !!(st&&!st.air&&!st.dead&&!st.ej&&st.v&&st.v.length()<.6)}
function walkAllowed(){return apOn()||parked()||!!(window.NET&&NET.mode==='guest'&&NET.G&&NET.G.on)}
const WK={},WJ={x:0,y:0};CV.wx=0;CV.wz=0;CV.wt=0;CV.wv=0;
function walkStart(){const z0=(CV.ZF||CV.Z0)+((CV.ZF||CV.Z0)>CV.Z0+.1?.3:.55),r=CV.rows[0],A=(r&&r.b&&CV.B1?CV.B1:CV.E1).aisles;CV.wx=A.length?A[0]:0;CV.wz=z0;CV.wy=Math.PI;CV.ly=0;CV.lp=0;
 if(!walkOK(CV.wx,CV.wz)){let best=null,bd=1e9;for(let z=CV.Z0;z<CV.Z1;z+=.1)for(let x=-2.5;x<=2.5;x+=.05)if(walkOK(x,z)){const d=Math.hypot(x-CV.wx,z-CV.wz);if(d<bd){bd=d;best=[x,z]}}if(best){CV.wx=best[0];CV.wz=best[1]}}}
function walkOK(x,z){const ZF=CV.ZF||CV.Z0,ZA=CV.ZA||CV.Z1,lo=ZF>CV.Z0+.1?ZF-.6:CV.Z0+.35,hi=ZA<CV.Z1-.1?ZA+.68:CV.Z1-.35;if(z<lo||z>hi)return false;
 if(Math.abs(x)>CV.hw(z,CV.yF+1.0)-.45)return false;let r=null,dm=1e9;for(const q of CV.rows){const d=Math.abs(q.z-z);if(d<dm){dm=d;r=q}}
 if(!r||dm>.55)return true;const A=(r.b&&CV.B1?CV.B1:CV.E1).aisles,hw=r.b?.15:.12;for(const a of A)if(Math.abs(x-a)<hw)return true;return false}
function walkTick(dt){dt=Math.min(dt||.016,.05);let f=0,s=0;
 if(WK.KeyW||WK.ArrowUp)f+=1;if(WK.KeyS||WK.ArrowDown)f-=1;if(WK.KeyD||WK.ArrowRight)s+=1;if(WK.KeyA||WK.ArrowLeft)s-=1;f+=-WJ.y;s+=WJ.x;
 const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}const sp=(WK.ShiftLeft||WK.ShiftRight?2.2:1.25),yaw=CV.wy+CV.ly;
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),dx=(fx*f+rx*s)*sp*dt,dz=(fz*f+rz*s)*sp*dt;
 if(walkOK(CV.wx+dx,CV.wz+dz)){CV.wx+=dx;CV.wz+=dz}else if(walkOK(CV.wx+dx,CV.wz)){CV.wx+=dx}else if(walkOK(CV.wx,CV.wz+dz)){CV.wz+=dz}
 const v=Math.min(1,Math.hypot(dx,dz)/dt/1.25);CV.wv+=(v-CV.wv)*Math.min(1,dt*8);CV.wt+=dt*(6+4*CV.wv)*CV.wv}
function walkCam(){const b=Math.sin(CV.wt*2)*.022*CV.wv;return{pos:new THREE.Vector3(CV.wx+Math.sin(CV.wt)*.012*CV.wv,CV.yF+1.62+b,CV.wz),yaw:CV.wy,pit:-.05}}
{const KS=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
 addEventListener('keydown',e=>{if(!walkInput()||!KS.has(e.code))return;if(/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||''))return;WK[e.code]=1;e.preventDefault();e.stopImmediatePropagation()},true);
 addEventListener('keyup',e=>{if(KS.has(e.code)&&WK[e.code]){WK[e.code]=0;if(walkInput())e.stopImmediatePropagation()}},true);
 addEventListener('blur',()=>{for(const k in WK)WK[k]=0})}
// 모바일 조이스틱(걷기 모드에서만 보임)
let JOY=null;
function walkInput(){return (CV.on&&CV.seat===3)||!!(window.GW&&GW.on)}
function walkUI(){const on=walkInput();if(on&&!JOY){JOY=document.createElement('div');JOY.id='cabjoy';
  JOY.style.cssText='position:fixed;left:22px;bottom:96px;width:120px;height:120px;border-radius:50%;background:rgba(20,24,30,.28);border:2px solid rgba(255,255,255,.35);z-index:40;touch-action:none;display:none';
  const k=document.createElement('div');k.style.cssText='position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.55);pointer-events:none';JOY.appendChild(k);document.body.appendChild(JOY);
  let id=null;const mv=e=>{const r=JOY.getBoundingClientRect();let x=(e.clientX-r.left-60)/46,y=(e.clientY-r.top-60)/46;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}WJ.x=x;WJ.y=y;k.style.transform=`translate(${x*38}px,${y*38}px)`};
  JOY.addEventListener('pointerdown',e=>{id=e.pointerId;JOY.setPointerCapture(id);mv(e);e.stopPropagation()});
  JOY.addEventListener('pointermove',e=>{if(e.pointerId===id){mv(e);e.stopPropagation()}});
  const up=e=>{if(e.pointerId!==id)return;id=null;WJ.x=WJ.y=0;k.style.transform=''};JOY.addEventListener('pointerup',up);JOY.addEventListener('pointercancel',up)}
 if(JOY)JOY.style.display=on&&matchMedia('(pointer:coarse)').matches?'block':'none';if(!on){WJ.x=WJ.y=0;for(const k in WK)WK[k]=0}}
/* ===== 머리 위 짐칸: 문 열림/닫힘 · 안쪽 가방 · 승무원이 닫기 =====
 - 짐칸을 1.1~1.3m 칸으로 나눠 칸마다 위 경첩 문(위로 약 72° 열림). 안쪽은 바닥·뒷벽·천장 안감 + 칸막이.
 - 게이트에 서 있고 푸시백 전: 열림. 가방은 탑승 인원 비율만큼 보임(탑승 중엔 늘고 하차 중엔 줄어듦), 사람 없으면 빈 짐칸.
 - 푸시백 요청(st.pb 생김) 순간: 객실 시점이 아니면 곧바로 모두 닫힘. 객실 시점이면 통로마다 승무원이 앞에서 뒤로 걸으며 지나가는 칸을 닫음
   (도중에 객실 시점을 끄면 남은 칸도 바로 닫힘). 이륙 후·푸시백 뒤엔 닫힌 채로, 다시 게이트에 서면 열림. */
const BST={shut:null,pb:false,crew:[],pend:false};
function binsBuild(c){const {G,hw,yF,yBb,yBt,binD,ZF,ZA,binM}=c,B={doors:[],bags:null,N:0};
 const inM=cabMat({color:0xc4c9cd,roughness:.8,side:THREE.DoubleSide}),divM=cabMat({color:0xe2e5e3,roughness:.6,side:THREE.DoubleSide});
 const doorG=(z0,z1,prof,hx,hy)=>{const g=sweep(z0,z1,2,prof),p=g.attributes.position,u=g.attributes.uv;let L=0;{const pr=prof((z0+z1)/2);for(let j=1;j<pr.length;j++)L+=Math.hypot(pr[j][0]-pr[j-1][0],pr[j][1]-pr[j-1][1])}
  for(let i=0;i<p.count;i++){u.setXY(i,(p.getZ(i)-z0)/(z1-z0),1-u.getX(i)/L);p.setX(i,p.getX(i)-hx);p.setY(i,p.getY(i)-hy)}g.computeVertexNormals();return g};
 const mkDoor=(z0,z1,prof,hx,hy,face,owner)=>{const pv=new THREE.Group();pv.position.set(hx,hy,0);const m=new THREE.Mesh(doorG(z0,z1,prof,hx,hy),binM);m.material=binM;pv.add(m);G.add(pv);
  const d={pv,face,owner,zc:(z0+z1)/2,cur:1,tgt:1,dl:0};B.doors.push(d);return d};
 const slots=[];// 가방 자리 {x,y,z,d(깊이 방향 x 크기 한도)}
 const segs=(a,b)=>{const L=b-a,n=Math.max(1,Math.round(L/1.2)),out=[];for(let i=0;i<n;i++)out.push([a+L*i/n,a+L*(i+1)/n]);return out};
 // 좌우 짐칸
 const za=ZF+.05,zb=ZA-.05;
 for(const sd of[-1,1]){
  const P=z=>{const xo=hw(z,yBb+.03)-.01,xt=hw(z,yBt)-.01,xi=xo-binD;return{xo,xt,xi}};
  const M=pts=>sd>0?pts:pts.map(q=>[-q[0],q[1]]).reverse();
  // 껍데기: 윗턱 + 바닥·뒷벽
  G.add(new THREE.Mesh(sweep(za,zb,24,z=>{const {xt,xi}=P(z);return M([[xt,yBt],[xi+.12,yBt+.01]])}),inM));
  G.add(new THREE.Mesh(sweep(za,zb,24,z=>{const {xo,xt,xi}=P(z);return M([[xi+.05,yBb],[xo,yBb],[xo+.005,(yBb+yBt)/2],[xt,yBt]])}),inM));
  const face=z=>{const {xi}=P(z);return M([[xi+.12,yBt+.01],[xi+.02,yBt-.06],[xi-.03,yBb+.18],[xi,yBb+.02],[xi+.05,yBb]])};
  const S_=segs(za,zb);
  for(const [z0,z1] of S_){const {xi}=P((z0+z1)/2);mkDoor(z0+.006,z1-.006,face,sd*(xi+.12),yBt+.01,-sd,sd<0?'L':'R');
   const k=Math.max(1,Math.floor((z1-z0-.06)/.37));for(let j=0;j<k;j++){const zz=z0+.04+(z1-z0-.08)*(j+.5)/k,{xo}=P(zz);slots.push({x:sd*((xi+.05+xo)/2),y:yBb+.012,z:zz,dmax:Math.min(.52,xo-xi-.1),w:(z1-z0-.08)/k})}}
  for(const z of [za,...S_.map(q=>q[1])]){const {xo,xt,xi}=P(z),pts=M([[xt,yBt],[xi+.12,yBt+.01],[xi+.02,yBt-.06],[xi-.03,yBb+.18],[xi,yBb+.02],[xi+.05,yBb],[xo,yBb]]);
   const sh=new THREE.Shape();pts.forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));sh.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),divM);m.position.z=z;G.add(m)}}
 // 가운데 짐칸(통로 둘)
 if(c.C){const {xl,xr,yb,yt}=c.C,z0c=Math.max(c.Z0+.6,ZF+.1),z1c=Math.min(c.Z1-.4,ZA-.1),yh=Math.min(yt,yb+.42),xm=(xl+xr)/2;
  G.add(new THREE.Mesh(sweep(z0c,z1c,8,()=>[[xl+.1,yb],[xr-.1,yb]]),inM));
  G.add(new THREE.Mesh(sweep(z0c,z1c,8,()=>[[xl,yt],[xl,yh]]),binM));G.add(new THREE.Mesh(sweep(z0c,z1c,8,()=>[[xr,yh],[xr,yt]]),binM));
  G.add(new THREE.Mesh(sweep(z0c,z1c,8,()=>[[xm,yb],[xm,yh]]),inM));G.add(new THREE.Mesh(sweep(z0c,z1c,8,()=>[[xl,yh],[xr,yh]]),inM));
  const S_=segs(z0c,z1c);
  for(const [z0,z1] of S_){mkDoor(z0+.006,z1-.006,()=>[[xl,yh],[xl,yb+.16],[xl+.03,yb+.03],[xl+.1,yb]],xl,yh,-1,'CL');mkDoor(z0+.006,z1-.006,()=>[[xr-.1,yb],[xr-.03,yb+.03],[xr,yb+.16],[xr,yh]],xr,yh,1,'CR');
   const k=Math.max(1,Math.floor((z1-z0-.06)/.37));for(let j=0;j<k;j++){const zz=z0+.04+(z1-z0-.08)*(j+.5)/k;for(const s2 of[-1,1])slots.push({x:xm+s2*(xm-xl)/2,y:yb+.012,z:zz,dmax:Math.min(.52,(xr-xl)/2-.1),w:(z1-z0-.08)/k})}}
  for(const z of [z0c,...S_.map(q=>q[1])]){const m=new THREE.Mesh(new THREE.PlaneGeometry(xr-xl-.02,yh-yb),divM);m.position.set(xm,(yb+yh)/2,z);G.add(m)}}
 // 가방(인스턴싱): 바퀴 달린 가방은 눕혀서 깊이 방향으로, 가끔 배낭·더플(낮고 둥근 것)
 if(slots.length){const geo=rb(1,1,1,.12);geo.computeBoundingBox();{const bb=geo.boundingBox,sz=bb.getSize(new THREE.Vector3()),cc=bb.getCenter(new THREE.Vector3());geo.translate(-cc.x,-cc.y,-cc.z);geo.scale(1/sz.x,1/sz.y,1/sz.z)}const im=new THREE.InstancedMesh(geo,cabMat({roughness:.55,metalness:.05}),slots.length);const o=new THREE.Object3D(),cl=new THREE.Color();
  const pal=[0x1f2328,0x2b2f36,0x3b4a5c,0x5a2430,0x1d3a5f,0x6b6f74,0x8a5a2b,0x2e4a3a,0xb8bcc0,0x7a1f2a,0x384050];
  const ord=slots.map((q,i)=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);// 무작위 순서 → count 만큼 앞에서부터 보임
  ord.forEach((q,i)=>{const soft=Math.random()<.25,h=soft?.16+Math.random()*.05:.2+Math.random()*.04,d=Math.min(q.dmax,soft?.38+Math.random()*.1:.44+Math.random()*.08),w=Math.min(q.w-.03,soft?.3:.3+Math.random()*.06);
   o.position.set(q.x+(Math.random()-.5)*.03,q.y+h/2,q.z+(Math.random()-.5)*.03);o.rotation.set(0,(Math.random()-.5)*.12,soft?(Math.random()-.5)*.2:0);o.scale.set(d,h,w);o.updateMatrix();im.setMatrixAt(i,o.matrix);
   cl.setHex(pal[(Math.random()*pal.length)|0]);im.setColorAt(i,cl)});
  im.count=0;im.frustumCulled=false;G.add(im);B.bags=im;B.N=slots.length}
 // 처음 상태: 지금 닫혀 있어야 하면 닫힌 채로
 const sh=BST.shut===null?shutNow():BST.shut;B.doors.forEach(d=>{d.cur=d.tgt=sh?0:1;pose(d)});
 return B}
function pose(d){const e=d.cur*d.cur*(3-2*d.cur);d.pv.rotation.z=d.face*1.25*e}
function shutNow(){if(!st)return true;if(st.air||st.pb)return true;return !st.gate}
function crewClear(){for(const c of BST.crew){if(c.w){c.w.visible=false;if(c.w.parent)c.w.parent.remove(c.w);const i=PPL.indexOf(c.w);if(i>=0)PPL.splice(i,1)}}BST.crew=[]}
function closeAll(inst){const B=CV.bins;if(!B)return;B.doors.forEach(d=>{d.tgt=0;if(inst){d.cur=0;pose(d)}})}
// 승무원 복장: 남색 재킷·바지(남) / 재킷·치마·스타킹(여), 흰 셔츠 깃, 넥타이(남)·스카프(여), 금색 날개 배지, 승객과 같은 머리 모델(여: 올림머리)
function crewDress(w){const st_=w.userData.ppl;if(!st_||w.userData.cabD)return;w.userData.cabD=1;w.traverse(o=>{if(o.userData&&o.userData.pplGear)o.visible=false});
 const sk=st_.sk,U=sk.material&&sk.material.userData&&sk.material.userData.u,PE=window.PEOPLE,map=sk.material.map,fem=!!(PE&&PE.src.female&&PE.src.female.tex.includes(map)),dark=!!(PE&&(PE.src.female.tex[1]===map||PE.src.male.tex[1]===map));
 const NAVY=0x1b2645;w.userData.fem=fem;
 if(U){U.uVest.value.set(NAVY);U.uShirt.value.set(NAVY);U.uRefl.value.set(NAVY);U.uBoot.value.set(0x0b0c0e);U.uPants.value.set(fem?0x2a2320:0x141a2e)}
 w.updateMatrixWorld(true);const bones={};sk.skeleton.bones.forEach(b=>bones[b.name]=b);const V=THREE.Vector3;
 const loc=b=>w.worldToLocal(b.getWorldPosition(new V())),rc=new THREE.Raycaster(),hit=(o,d)=>{rc.set(w.localToWorld(o.clone()),d.clone().transformDirection(w.matrixWorld));const h=rc.intersectObject(sk,false)[0];return h?w.worldToLocal(h.point.clone()):null};
 const put=(m,bn)=>{w.add(m);m.updateMatrixWorld(true);const b=bones[bn];if(b)b.attach(m)};
 const navyM=new THREE.MeshStandardMaterial({color:NAVY,roughness:.7}),whiteM=new THREE.MeshStandardMaterial({color:0xf3f4f6,roughness:.6}),goldM=new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.35,metalness:.8}),
  accM=new THREE.MeshStandardMaterial({color:fem?0xb3202e:0x8c1c2b,roughness:.55});
 // 머리카락: 승객 머리 모델(쉬는 자세 기준)을 머리 뼈의 현재 변형만큼 옮겨 붙임
 let hairOK=false;try{const H=HAIR&&HAIR.ok?HAIR[fem?'buns':'simpleparted']:null,hb=bones.Head;if(H&&hb){const M=sk.parent;let root=sk;while(root.parent&&root.parent!==st_.K)root=root.parent;
  const hi=sk.skeleton.bones.indexOf(hb),A=new THREE.Matrix4().copy(sk.bindMatrixInverse).multiply(hb.matrixWorld).multiply(sk.skeleton.boneInverses[hi]).multiply(sk.bindMatrix);
  const Mm=new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(sk.matrixWorld);// 몸 메시 ← 모델 뿌리
  const hc=H.clone();hc.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:[0x100c0a,0x1c140e,0x261a12][(Math.random()*3)|0],roughness:.92,metalness:0,envMapIntensity:.25});o.castShadow=true}});
  root.updateMatrixWorld(true);const Wm=new THREE.Matrix4().copy(sk.matrixWorld).multiply(A).multiply(Mm.clone().invert());// 모델 공간 → 월드(머리 변형 포함)
  hc.matrixAutoUpdate=true;const L=new THREE.Matrix4().copy(hb.matrixWorld).invert().multiply(Wm);L.decompose(hc.position,hc.quaternion,hc.scale);hb.add(hc);hairOK=true}}catch(e){console.warn('[cabin] 승무원 머리',e)}
 const hb=bones.Head;if(!hairOK&&hb){const hp=loc(hb),top=hit(new V(hp.x,hp.y+1,hp.z),new V(0,-1,0))||new V(hp.x,hp.y+.2,hp.z);const hm=new THREE.MeshStandardMaterial({color:0x2a1d14,roughness:.75});
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.112,18,12,0,Math.PI*2,0,1.6),hm);cap.position.set(top.x,top.y-.1,top.z+.012);put(cap,'Head')}
 // 셔츠 깃(흰 V) + 넥타이/스카프
 const nk=bones.neck_01||bones.spine_03;if(nk){const np=loc(nk),f0=hit(new V(0,np.y-.06,-1),new V(0,0,1));
  if(f0){const sh=new THREE.Shape();sh.moveTo(-.055,0);sh.lineTo(.055,0);sh.lineTo(0,-.1);sh.closePath();const v=new THREE.Mesh(new THREE.ShapeGeometry(sh),whiteM);v.position.set(0,np.y-.02,f0.z-.012);v.rotation.y=Math.PI;v.rotation.x=-.25;put(v,'spine_03')}
  if(!fem){const pts=[];let zmin=1e9;for(let k=0;k<=15;k++){const y=np.y-.05-k*.02;let zf=null;for(const x of[-.035,0,.035]){const h=hit(new V(x,y,-1),new V(0,0,1));if(h&&(zf==null||h.z<zf))zf=h.z}if(zf==null)continue;zmin=Math.min(zmin,zf);pts.push(new V(0,y,zmin-.014-Math.min(1,pts.length/4)*.03))}
   for(let k=0;k+1<pts.length;k++){const a=pts[k],b=pts[k+1],t=k/(pts.length-1),m=new THREE.Mesh(new THREE.BoxGeometry(k<2?.028:.04+t*.025,a.distanceTo(b)+.006,.008),accM);m.position.copy(a).add(b).multiplyScalar(.5);m.rotation.x=Math.atan2(a.z-b.z,a.y-b.y);put(m,m.position.y>np.y-.16?'spine_03':'spine_02')}}
  else{// 목 스카프: 목 둘레 고리 + 옆으로 맨 매듭과 두 자락
   const r0=hit(new V(1,np.y,np.z),new V(-1,0,0)),rx=r0?Math.abs(r0.x)+.012:.065;const ring=new THREE.Mesh(new THREE.TorusGeometry(rx,.016,8,20),accM);ring.rotation.x=Math.PI/2;ring.position.set(0,np.y-.01,np.z);ring.scale.set(1,1.1,1);put(ring,'neck_01');
   const kn=new THREE.Mesh(new THREE.SphereGeometry(.022,10,8),accM);kn.position.set(-rx*.6,np.y-.03,np.z-rx*.85);put(kn,'neck_01');
   for(const [dx,ry] of[[-.02,.3],[.015,-.2]]){const t=new THREE.Mesh(new THREE.BoxGeometry(.035,.07,.006),accM);t.position.set(-rx*.6+dx,np.y-.075,np.z-rx*.85-.005);t.rotation.z=ry;put(t,'spine_03')}}}
 // 금색 날개 배지(왼쪽 가슴)
 {const s3=bones.spine_03;if(s3){const p3=loc(s3),h=hit(new V(-.09,p3.y+.06,-1),new V(0,0,1));if(h){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.07,.012,.004),goldM);g.add(b);for(const sx of[-1,1]){const wg=new THREE.Mesh(new THREE.BoxGeometry(.03,.008,.004),goldM);wg.position.set(sx*.03,.006,0);wg.rotation.z=sx*.25;g.add(wg)}g.position.set(-.09,p3.y+.06,h.z-.022);put(g,'spine_03')}}}
 // 재킷 아랫단(허리~엉덩이 위를 감싸는 짧은 통) + 앞 단추 + 소매 금줄
 {const s1=bones.spine_01||bones.pelvis,pv=bones.pelvis;if(s1&&pv){const p1=loc(s1),pp=loc(pv),yt=p1.y+.04,yb=pp.y-(fem?.02:.07);
   const sx=hit(new V(1,(yt+yb)/2,p1.z),new V(-1,0,0)),fz=hit(new V(0,(yt+yb)/2,-1),new V(0,0,1)),bz=hit(new V(0,(yt+yb)/2,1),new V(0,0,-1));
   const tx=Math.max(Math.abs((bones.thigh_l?loc(bones.thigh_l).x:.09)),Math.abs((bones.thigh_r?loc(bones.thigh_r).x:.09))),rx=Math.min(sx?Math.abs(sx.x):.16,tx+.1)+.018,rf=(fz?Math.abs(fz.z-p1.z):.12)+.02,rb_=(bz?Math.abs(bz.z-p1.z):.12)+.02;
   const g=new THREE.CylinderGeometry(1,1.06,1,24,2,true),q=g.attributes.position;for(let i=0;i<q.count;i++){const z=q.getZ(i);q.setZ(i,z*(z<0?rf:rb_)/rx)}g.computeVertexNormals();
   const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:NAVY,roughness:.7,side:THREE.DoubleSide}));m.scale.set(rx,yt-yb,rx);m.position.set(0,(yt+yb)/2,p1.z);put(m,'spine_01');
   const btm=new THREE.MeshStandardMaterial({color:0xd4af37,roughness:.3,metalness:.85});
   for(let k=0;k<(fem?2:3);k++){const y=yt+.05+k*.08,h=hit(new V(fem?0:.04,y,-1),new V(0,0,1));if(!h)continue;const bt=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),btm);bt.scale.z=.5;bt.position.set(fem?0:.04,y,h.z-(k?.026:.03));put(bt,k?'spine_02':'spine_01')}}}
 for(const sd of['l','r']){const la=bones['lowerarm_'+sd],hd=bones['hand_'+sd];if(!la||!hd)continue;const a=loc(la),h=loc(hd),c=a.clone().lerp(h,.86),dir=h.clone().sub(a).normalize();
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(.043,.043,.016,16,1,true),goldM);ring.position.copy(c);ring.quaternion.setFromUnitVectors(new V(0,1,0),dir);put(ring,'lowerarm_'+sd)}
 // 치마(여): 골반에서 무릎 위까지, 약간 퍼지는 남색
 if(fem){const pv=bones.pelvis,cl=bones.calf_l||bones.calf_r;if(pv&&cl){const pp=loc(pv),ky=loc(cl).y;const y0=pp.y+.1,y1=ky+.06;
  const tx=Math.max(Math.abs((bones.thigh_l?loc(bones.thigh_l).x:.09)),Math.abs((bones.thigh_r?loc(bones.thigh_r).x:.09)));let rx=tx+.165,rzf=.1,rzb=.11;for(let y=pp.y+.06;y>=pp.y-.2;y-=.04){const fz=hit(new V(0,y,-1),new V(0,0,1));if(fz)rzf=Math.max(rzf,Math.abs(fz.z-pp.z));
   for(const x of[-.07,0,.07]){const bz=hit(new V(x,y,1),new V(0,0,-1));if(bz)rzb=Math.max(rzb,Math.abs(bz.z-pp.z))}}rx+=.015;rzf=Math.min(rzf,.17)+.03;rzb=Math.min(rzb,.19)+.035;
  const g=new THREE.CylinderGeometry(1,1.07,1,24,4,true);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setZ(i,z*(z<0?rzf:rzb)/rx)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:NAVY,roughness:.75,side:THREE.DoubleSide}));m.scale.set(rx,y0-y1,rx);m.position.set(0,(y0+y1)/2,pp.z);put(m,'pelvis')}}}
function crewStart(){crewClear();const B=CV.bins;if(!B||typeof mkPerson!=='function')return false;const E=CV.E1.aisles,Bb=(CV.B1&&CV.B1.aisles)||E;if(!E.length)return false;
 const rows=CV.rows,bR=rows.filter(r=>r.b),zbx=bR.length?bR[bR.length-1].z+.65:-1e9;
 const z0=(CV.ZF>CV.Z0+.1?CV.ZF+.25:CV.Z0+.6),z1=Math.min((CV.ZA||CV.Z1)+.3,CV.Z1-.5);
 E.forEach((ex,i)=>{const bx=Bb.length===E.length?Bb[i]:Bb[Math.min(Bb.length-1,i?Bb.length-1:0)];
  const w=mkPerson({vest:0x1d2b4f,shirt:0x1d2b4f});w.userData.cab=1;CV.G.add(w);w.visible=true;w.rotation.y=Math.PI;
  const own=E.length===1?['L','R']:i===0?['L','CL']:['R','CR'];
  BST.crew.push({w,ex,bx,z:z0-i*.6,z1,own,zbx,reach:0,wait:0})});
 if(window.PEOPLE)PEOPLE.seen=-1;// 인원 수가 같아도 새 인물을 3D 모델로 바꾸게
 return true}
function crewTick(dt){if(!BST.crew.length)return;const B=CV.bins;let done=true;
 for(const c of BST.crew){const w=c.w,u=w.userData.p;if(!w.userData.cabD&&w.userData.ppl)try{crewDress(w)}catch(e){w.userData.cabD=1}
  if(c.wait>0){c.wait-=dt}else if(c.z<c.z1){c.z=Math.min(c.z1,c.z+dt*.85)}
  if(c.z<c.z1||c.wait>0)done=false;
  const t=Math.max(0,Math.min(1,(c.z-(c.zbx-.5))/1));const x=c.bx+(c.ex-c.bx)*(c.zbx>-1e8?t:1);
  w.position.set(x,CV.yF,c.z);w.rotation.y=c.z<c.z1?Math.PI:0;
  // 지나가는 칸 닫기(손 뻗음)
  if(B)for(const d of B.doors)if(d.tgt>0&&c.own.includes(d.owner)&&Math.abs(c.z-d.zc)<.25&&!(c.rt>0&&c.rt<.8)){c.rt=1e-4;c.door=d;c.armS=-Math.sign(d.pv.position.x-x)||1;c.wait=Math.max(c.wait,1.0)}
  // 손 뻗어 닫기: 0~.35s 팔 올림 → .45s 에 문 닫기 시작 → 1.0s 내림
  if(c.rt>0){c.rt+=dt;if(c.door&&c.rt>.4){c.door.tgt=0;c.door.dl=0;c.door=null}if(c.rt>1.05)c.rt=0}
  const rr=c.rt>0?(c.rt<.35?c.rt/.35:c.rt>.75?Math.max(0,(1.05-c.rt)/.3):1):0;c.r=rr*rr*(3-2*rr);if(u)u.reach=0;
  w.rotation.y+=(c.z<c.z1?1:-1)*c.r*.35*(c.armS||0)}
 if(done&&B&&B.doors.every(d=>d.tgt===0&&d.cur===0))BST.pend=false}
function binState(dt){dt=Math.min(dt||.016,.05);if(!st)return;
 const pb=!!st.pb,sh=shutNow();
 // 푸시백 요청 순간
 if(pb&&!BST.pb){if(CV.on&&CV.bins){if(!crewStart())closeAll(true);BST.pend=true}else{closeAll(true);crewClear()}}
 BST.pb=pb;
 const B=CV.bins;
 if(BST.shut!==sh){BST.shut=sh;if(!sh&&B){B.doors.forEach(d=>{d.tgt=1;d.dl=Math.random()*1.5;if(!CV.on){d.cur=1;pose(d)}});crewClear()}
  if(sh&&B&&!BST.crew.length){closeAll(!CV.on)}}
 if(!B)return;
 // 객실 시점을 끄면 남은 칸 바로 닫고 승무원 정리
 if(!CV.on&&BST.crew.length){closeAll(true);crewClear()}
 if(st.air&&BST.crew.length)crewClear();
 if(CV.on){crewTick(dt);for(const d of B.doors){if(d.dl>0){d.dl-=dt;continue}if(d.cur!==d.tgt){d.cur=d.tgt>d.cur?Math.min(d.tgt,d.cur+dt*1.4):Math.max(d.tgt,d.cur-dt*2.2);pose(d)}}}
 // 가방: 탑승 인원 비율(문이 하나라도 열려 있을 때만 의미 있음)
 if(B.bags){const tot=CV.seats?CV.seats.length:1,pn=Math.max(0,paxNow()),n=Math.round(B.N*Math.min(1,.92*pn/Math.max(1,tot*.85)));if(B.bags.count!==n){B.bags.count=n}}}
// 객실 승무원은 지상 인물 충돌(장애물·동체 밀어내기)에서 뺌
if(typeof pplClip==='function'){const _pc=pplClip;window.pplClip=pplClip=function(w){if(w&&w.userData&&w.userData.cab)return;return _pc(w)}}
CV.binState=BST;CV.closeBins=closeAll;CV._crewStart=()=>crewStart();
// 승무원 팔 자세: 지상 인물 보행 동작(pplTick) 뒤에 짐칸 쪽 팔만 옆·위로 들어 올리고 다시 뼈에 맞춤
{const _pt=window.pplTick;window.pplTick=pplTick=function(dt){_pt(dt);if(!BST.crew.length)return;const PE=window.PEOPLE;
 for(const c of BST.crew){if(!c.r||!c.w.visible)continue;const u=c.w.userData.p;if(!u)continue;const a=u.arms.find(m=>m.s===c.armS);if(!a)continue;const r=c.r,L=(x,y)=>x+(y-x)*r;
  a.sh.rotation.x=L(a.sh.rotation.x,.55);a.sh.rotation.z=L(a.sh.rotation.z,c.armS*CV.abd*2.35);a.el.rotation.x=L(a.el.rotation.x,.35);
  u.hd.rotation.x=L(u.hd.rotation.x,-.3);u.hd.rotation.y=L(u.hd.rotation.y,c.armS*CV.abd*-.25*0);u.tor.rotation.z=L(u.tor.rotation.z,-c.armS*CV.abd*.06);
  if(PE&&PE._sync&&c.w.userData.ppl)try{PE._sync(c.w)}catch(e){}}}}
CV.abd=1;
CV.camNow=seatCam;CV.walkOK=walkOK;CV.walkIn={WK,WJ,ui:()=>walkUI()};CV.parked=parked;CV.walkAllowed=walkAllowed;CV.set=setOn;CV.make=()=>{CV.G=null;return ensure()};CV.setPax=setPax;
// 다른 모듈(조종석 부기장)에서 재사용
CV._bake=bakeSeated;CV._paxMat=paxMat;CV._hair=()=>{loadHair();return HAIR};
console.info('[cabin] 객실 모듈');
})();

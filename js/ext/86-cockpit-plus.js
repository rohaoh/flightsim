/* ===== 조종석 실내 개선(겉모습) =====
 - 기존 3D 조종석(buildCockpit)은 그대로 두고, 만든 직후 덧붙인다. 조작(레이캐스트 버튼·계기)은 건드리지 않음.
 1) 조종사 좌석: 상자 모양 → 조형 좌석(받침 기둥·바닥 레일·조절 레버, 등판 곡면·옆 받침, 머리 받침, 양쪽 팔걸이, 양털 커버, 5점식 벨트·버클, 뒤 덮개·주머니).
    기존 좌석 상자는 숨김(삭제 아님). 옵저버(보조) 좌석은 그대로.
 2) 옆벽: 옆창 위 햇빛 가리개(반투명 갈색), 산소 마스크 보관함(O2), 컵홀더, 서류 집게.
 3) 천장: 돔 조명 하우징 2개, 천장 테두리 몰딩, 독서등(구스넥) 2개.
 ?nockplus 로 끄기. */
(function(){
if(/[?&]nockplus/.test(location.search)||typeof buildCockpit!=='function')return;
const KP=window.CKPLUS={n:0,hidden:0};
const tex=(w,h,fn,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rx)t.repeat.set(rx,ry||1);return t};
const rnd=(a,b)=>a+Math.random()*(b-a);
let TX=null;function texs(){if(TX)return TX;TX={
 fleece:tex(256,256,(g,w,h)=>{g.fillStyle='#cdbf9f';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(1.5,4.5),l=rnd(-28,26);g.fillStyle=`rgba(${205+l},${191+l},${159+l},.55)`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  for(let i=0;i<900;i++){g.fillStyle='rgba(90,75,50,.12)';g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,2.5),0,7);g.fill()}},2,2),
 leather:tex(256,256,(g,w,h)=>{g.fillStyle='#2a2622';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,2))}
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.setLineDash([5,4]);g.strokeRect(10,10,w-20,h-20);g.setLineDash([])},1,1),
 o2:tex(128,96,(g,w,h)=>{g.fillStyle='#3a4046';g.fillRect(0,0,w,h);g.strokeStyle='#8a939a';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#e8eef2';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText('O₂',w/2-18,40);
  g.fillStyle='#22c55e';g.fillRect(w/2+8,22,30,14);g.fillStyle='#d9dde1';g.font='bold 11px sans-serif';g.fillText('PRESS TO TEST',w/2,70);g.fillText('& RESET',w/2,84)})};return TX}
const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},o));
function rb(w,h,d,r){r=Math.min(r,w/2-.001,h/2-.001);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
 const bv=Math.min(r*.8,d/2-.001),dp=Math.max(.001,d-2*bv),g=new THREE.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.85,bevelSegments:4,curveSegments:6});g.translate(0,0,-dp/2);
 // 상자 UV → 위치 기반(텍스처가 늘어나지 않게)
 const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));u.setXY(i,ax>.6?p.getZ(i)*2:p.getX(i)*2,ay>.6?p.getZ(i)*2:p.getY(i)*2)}return g}
function add(p,g,m,x,y,z,rx,ry,rz){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
/* ---------- 조종사 좌석 하나(원점: 좌석 중심 바닥 기준, 앞 = −z) ---------- */
function pilotSeat(T){const S=new THREE.Group();S.name='ckSeat+';
 const met=M({color:0x6f777e,metalness:.75,roughness:.35}),dk=M({color:0x1c2024,roughness:.6,metalness:.2}),shell=M({color:0x3b4147,roughness:.45,metalness:.1}),
  lea=M({map:T.leather,roughness:.55}),fl=M({map:T.fleece,roughness:.95,color:0xffffff}),strap=M({color:0x22262b,roughness:.7}),chrome=M({color:0xc8cfd5,metalness:.95,roughness:.2});
 // 바닥 레일(앞뒤) + 받침 기둥 + 받침 판
 for(const x of[-.15,.15])add(S,rb(.05,.035,.95,.012),met,x,.02,.05);
 add(S,rb(.34,.06,.5,.02),dk,0,.08,.08);
 add(S,new THREE.CylinderGeometry(.075,.095,.32,20),dk,0,.27,.1);
 add(S,new THREE.CylinderGeometry(.06,.06,.06,20),chrome,0,.44,.1);
 add(S,rb(.42,.05,.42,.02),shell,0,.48,.08);
 // 조절 레버(앞 아래)
 {const lv=add(S,new THREE.CylinderGeometry(.008,.008,.16,8),chrome,.17,.42,-.12,0,0,Math.PI/2);add(S,new THREE.SphereGeometry(.018,12,8),dk,.25,.42,-.12)}
 // 좌석 방석(가죽 바탕 + 양털 커버) + 옆 받침
 add(S,rb(.5,.1,.5,.045),lea,0,.56,.06,-.05);
 add(S,rb(.42,.035,.44,.016),fl,0,.62,.05,-.05);
 for(const x of[-.22,.22])add(S,rb(.07,.07,.46,.03),lea,x,.62,.06,-.05);
 // 등판: 곡면(아래 허리 받침 + 위), 뒤 덮개, 옆 받침
 const B=new THREE.Group();B.position.set(0,.6,.33);B.rotation.x=.17;S.add(B);
 add(B,rb(.5,.42,.12,.05),lea,0,.22,0);add(B,rb(.5,.4,.12,.05),lea,0,.62,.02);
 add(B,rb(.42,.36,.03,.015),fl,0,.22,-.065);add(B,rb(.42,.34,.03,.015),fl,0,.6,-.045);
 for(const x of[-.24,.24]){add(B,rb(.07,.66,.16,.03),lea,x,.4,-.03,0,x>0?-.18:.18,0)}
 add(B,rb(.52,.86,.04,.04),shell,0,.42,.08);add(B,rb(.36,.28,.02,.01),dk,0,.28,.105);// 뒤 주머니
 // 머리 받침
 add(B,rb(.3,.2,.12,.05),lea,0,.97,.0);add(B,rb(.24,.14,.02,.01),fl,0,.97,-.065);
 for(const x of[-.08,.08])add(B,new THREE.CylinderGeometry(.009,.009,.1,8),chrome,x,.85,.02);
 // 팔걸이(양쪽, 접이식)
 for(const x of[-.3,.3]){add(S,rb(.07,.06,.34,.025),lea,x,.82,.03);add(S,rb(.05,.3,.05,.015),shell,x,.66,.2,.2,0,0)}
 // 5점식 벨트: 어깨 2, 허리 2, 다리 1 + 버클
 for(const x of[-.11,.11]){add(B,new THREE.BoxGeometry(.05,.75,.008),strap,x,.48,-.088)}
 for(const x of[-.15,.15])add(S,new THREE.BoxGeometry(.13,.008,.05),strap,x,.66,-.02,0,x>0?-.5:.5,0);
 add(S,new THREE.BoxGeometry(.05,.008,.14),strap,0,.645,-.1);
 add(S,new THREE.CylinderGeometry(.045,.045,.018,20),chrome,0,.665,.0,Math.PI/2*0,0,0);
 return S}
/* ---------- 덧붙이기 ---------- */
function enhance(ck){if(!ck||!ck.G||ck.G.userData.plus)return;const G=ck.G,T=texs();G.userData.plus=1;
 // 1) 기존 좌석 상자 숨김: 좌석 영역 안(직속 자식, 위치 기준)
 for(const s of[-1,1]){const sx=s*.5;for(const o of G.children){if(!o.isMesh||!o.visible||!/^(Box|Extrude)Geometry$/.test(o.geometry.type))continue;const p=o.position;if(Math.abs(p.x-sx)<.34&&p.y>-1.25&&p.y<.72&&p.z>-.12&&p.z<.86){o.visible=false;o.userData.ckOld=1;KP.hidden++}}
  const S=pilotSeat(T);S.position.set(sx,-1.25,.12);G.add(S)}
 // 2) 옆벽: 누빈 패널(벽 상단 넓은 면 위에 덧댐), 햇빛 가리개, O2 보관함, 컵홀더, 서류 집게
 const visor=new THREE.MeshPhysicalMaterial({color:0x5a3a1c,transparent:true,opacity:.55,roughness:.2,side:THREE.DoubleSide,depthWrite:false}),
  frm=M({color:0x2a3036,roughness:.5,metalness:.3}),dk=M({color:0x15181b,roughness:.6}),chrome=M({color:0xc8cfd5,metalness:.95,roughness:.2});
 for(const s of[-1,1]){
  // 옆창 햇빛 가리개(위로 접힌 상태, 레일)
  {const v=new THREE.Mesh(new THREE.PlaneGeometry(.55,.3),visor);v.position.set(s*1.19,.74,-1.05);v.rotation.set(-.15,-s*Math.PI/2,0);v.renderOrder=3;G.add(v);
   add(G,rb(.6,.03,.03,.01),frm,s*1.2,.9,-1.05);add(G,rb(.03,.02,.58,.008),frm,s*1.205,.9,-1.05,0,0,0)}
  // 산소 마스크 보관함(옆 콘솔 바깥쪽)
  {add(G,rb(.2,.12,.16,.02),frm,s*1.13,-.68,.3);const lab=new THREE.Mesh(new THREE.PlaneGeometry(.18,.135),M({map:T.o2,roughness:.5}));lab.position.set(s*1.13,-.618,.3);lab.rotation.x=-Math.PI/2;G.add(lab)}
  // 컵홀더
  {const cup=add(G,new THREE.CylinderGeometry(.045,.04,.07,20,1,true),dk,s*1.13,-.72,.05);cup.material=cup.material.clone();cup.material.side=THREE.DoubleSide;add(G,new THREE.TorusGeometry(.045,.006,8,24),chrome,s*1.13,-.686,.05,Math.PI/2,0,0)}
  // 서류 집게(옆 창틀 아래)
  {add(G,rb(.22,.3,.012,.008),M({color:0xe9e6dc,roughness:.9}),s*1.235,.12,-.35,0,-s*Math.PI/2,0);add(G,rb(.12,.03,.02,.006),chrome,s*1.228,.26,-.35,0,-s*Math.PI/2,0)}
  // 독서등(구스넥, 옆벽 위쪽)
  {const a=add(G,new THREE.TorusGeometry(.12,.01,8,20,Math.PI/2),dk,s*1.15,.55,.45,0,s>0?Math.PI:0,0);add(G,new THREE.CylinderGeometry(.025,.035,.06,14),dk,s*1.03,.67,.45,0,0,s*Math.PI/2);
   add(G,new THREE.CircleGeometry(.022,14),new THREE.MeshBasicMaterial({color:0xfff2d0,toneMapped:false}),s*1.0,.67,.45,0,s*Math.PI/2,0)}}
 // 3) 천장: 돔 조명 하우징 + 테두리 몰딩
 for(const z of[.35,-.75]){add(G,new THREE.CylinderGeometry(.13,.15,.03,28),frm,0,1.125,z);add(G,new THREE.TorusGeometry(.12,.008,8,28),chrome,0,1.11,z,Math.PI/2,0,0)}
 for(const s of[-1,1])add(G,rb(.05,.05,3.2,.02),frm,s*1.24,1.12,-.15);
 add(G,rb(2.45,.05,.05,.02),frm,0,1.12,1.55);
 KP.n++}
/* ---------- 부기장(오른쪽 좌석, 앉은 3D 사람: 객실 승객과 같은 굽기 재사용) ----------
 흰 셔츠·남색 바지 제복 + 헤드셋(머리띠·이어컵·마이크). 사람 모델/머리카락이 다 불러와진 뒤 붙음. ?nofo 로 끄기. */
const FO_DY=.19,FO_DZ=0;
function addFO(){if(typeof CK==='undefined'||!CK||!CK.G)return;const G=CK.G;if(G.userData.fo)return;
 const pe=window.PEOPLE,cv=window.CABV;if(!pe||!pe.ready||!pe.src||!pe.src.male||!cv||!cv._bake)return;const H=cv._hair();if(!H||!H.ok)return;
 G.userData.fo=1;try{const hm={};if(H.simpleparted)hm.simpleparted=H.simpleparted;
  const g=cv._bake(pe.src.male,hm)(['simpleparted']);const at=(hx)=>{const c=new THREE.Color(hx);return new THREE.InstancedBufferAttribute(new Float32Array([c.r,c.g,c.b]),3)};
  g.setAttribute('aShirt',at(0xe9edf2));g.setAttribute('aPants',at(0x1a2132));g.setAttribute('aHairC',at(0x17110d));
  const im=new THREE.InstancedMesh(g,cv._paxMat(pe.src.male.tex[0]),1);im.setMatrixAt(0,new THREE.Matrix4());im.frustumCulled=false;im.raycast=()=>{};
  const F=new THREE.Group();F.name='firstOfficer';F.position.set(.5,-1.25+FO_DY,.12+FO_DZ);F.add(im);
  // 머리 위치(가장 높은 점 근처 평균) → 헤드셋
  const p=g.attributes.position;let top=-9;for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));let hx=0,hz=0,hn=0,xmin=9,xmax=-9;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>top-.22){hx+=p.getX(i);hz+=p.getZ(i);hn++}if(y>top-.2&&y<top-.08){xmin=Math.min(xmin,p.getX(i));xmax=Math.max(xmax,p.getX(i))}}
  hx/=hn;hz/=hn;const hw=Math.max(.07,(xmax-xmin)/2)+.012,hc=top-.11;
  const dk=M({color:0x1b1e22,roughness:.5}),pad=M({color:0x111315,roughness:.8}),HS=new THREE.Group();HS.position.set(hx,hc,hz);F.add(HS);
  add(HS,new THREE.TorusGeometry(hw,.009,8,28,Math.PI),dk,0,0,0);
  for(const s of[-1,1]){add(HS,new THREE.CylinderGeometry(.045,.045,.03,20),pad,s*hw,-.02,0,0,0,Math.PI/2)}
  {const b=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-hw,-.03,0),new THREE.Vector3(-hw+.01,-.1,-.08),new THREE.Vector3(-.03,-.13,-.11)),12,.004,6),dk);HS.add(b);
   add(HS,new THREE.SphereGeometry(.012,10,8),pad,-.03,-.13,-.11)}
  HS.traverse(o=>o.raycast=()=>{});G.add(F);KP.fo=F}catch(e){console.warn('[ckplus] 부기장 실패',e);KP.foFail=1}}
if(!/[?&]nofo/.test(location.search))setInterval(addFO,700);
// 이미 만들어진 조종석 + 이후 다시 만들 때
const _b=buildCockpit;window.buildCockpit=buildCockpit=function(){const r=_b.apply(this,arguments);try{enhance(r)}catch(e){console.warn('[ckplus]',e)}return r};
try{if(typeof CK!=='undefined'&&CK)enhance(CK)}catch(e){console.warn('[ckplus]',e)}
console.info('[ckplus] 조종석 개선 모듈');
})();

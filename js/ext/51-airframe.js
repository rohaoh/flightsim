/* ===== 기체 외형 추가 개선 (build() 직후 덧붙이는 방식, 기존 메시 모양은 그대로) =====
 1) 엔진 파일론: 직육면체 → 앞전이 앞으로 기울고 뒷전이 깎인 유선형 (지오메트리 교체라 그리기 호출 증가 없음)
 2) 나셀 스트레이크: 엔진 안쪽 앞부분의 작은 와류 발생판 (엔진당 1메시)
 3) 화물칸 도어 윤곽: 동체 아래 옆면 앞/뒤 화물 도어 (전체 1메시로 병합)
 4) SK-300: 메인기어를 4륜 보기(앞뒤 2축)로 — 바퀴는 간략 구성(타이어+림)으로 그리기 호출 최소화
 5) 역추진 시 엔진 뒤 덮개가 뒤로 밀리며 안쪽 베인이 드러남 (엔진 하나씩 따로, 엔진 정지·화재차단 시 제외)
 ?noairframe 로 끔. */
(function(){'use strict';
if(/[?&]noairframe/.test(location.search))return;
if(typeof build!=='function'||!window.THREE)return;
const T=THREE;

/* ---- 1) 파일론 ---- */
function pylons(){let n=0;
 for(const e of engO){const old=e.g.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.geometry.parameters.width-.14)<1e-3&&Math.abs(o.geometry.parameters.depth-1.9)<1e-3);
  if(!old||old.userData.m51)continue;
  // (z, y) 단면: 상단은 앞으로 길게(날개 앞전 앞), 하단 앞전은 둥글게 후퇴, 뒷전 하단은 깎음
  const sh=new T.Shape();sh.moveTo(-.55,-.275);sh.lineTo(-.9,-.02);sh.lineTo(-1.22,.275);sh.lineTo(.95,.275);sh.lineTo(.95,.04);sh.lineTo(.62,-.275);sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:4});
  g.rotateY(-Math.PI/2);g.translate(.05,0,0);g.computeVertexNormals();
  old.geometry.dispose();old.geometry=g;old.userData.m51=1;n++}
 return n}

/* ---- 2) 나셀 스트레이크 ---- */
function strakes(){let n=0;
 for(const e of engO){if(e.g.userData.m51s)continue;
  const ref=e.g.children.find(o=>o.isMesh&&o.userData.m51);if(!ref)continue;
  const sd=Math.sign(e.g.position.x)||1,th=1.05,r=.77,geo=[];
  // 안쪽(-sd) 위쪽 45~60도 위치에 반경 방향 판 2장(앞 0.6m, 뒤 0.45m 간격)
  for(const[zc,len,ang]of[[-1.15,.5,th],[-.8,.32,th+.3]]){const b=new T.BoxGeometry(.012,.16,len);
   b.rotateZ(sd*ang);const rr=r+.06;b.translate(-sd*Math.sin(ang)*rr,Math.cos(ang)*rr,zc);geo.push(b)}
  const m=new T.Mesh(mergeGeo(geo),ref.material);m.userData.noBatch=1;e.g.add(m);e.g.userData.m51s=1;n++}
 return n}
function mergeGeo(list){const v=[],nm=[],ix=[];let o=0;for(const g of list){const p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){v.push(p.getX(i),p.getY(i),p.getZ(i));nm.push(q.getX(i),q.getY(i),q.getZ(i))}
  const id=g.index;for(let i=0;i<id.count;i++)ix.push(id.getX(i)+o);o+=p.count}
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(v,3));r.setAttribute('normal',new T.Float32BufferAttribute(nm,3));r.setIndex(ix);return r}

/* ---- 3) 화물칸 도어 윤곽 (동체 곡면 위, 기존 이음선 a=2.1 / 2.6 사이) ---- */
const PR=[[-10.6,.035],[-10.25,.18],[-9.65,.48],[-8.8,.88],[-7.7,1.18],[-6.2,1.38],[-3.8,1.48],[0,1.5],[4.8,1.46],[7.3,1.3],[9.1,.98],[10.2,.58],[10.8,.12]];
const rad=z=>{let i=1;while(i<PR.length-1&&z>PR[i][0])i++;const a=PR[i-1],b=PR[i];return a[1]+(b[1]-a[1])*Math.min(1,Math.max(0,(z-a[0])/(b[0]-a[0])))};
function cargo(){if(typeof fus==='undefined'||!fus||fus.userData.m51c)return 0;
 const v=[],ix=[],OFF=.017,pt=(z,a,sd)=>{const r=rad(z)+OFF;return[sd*r*Math.sin(a),r*Math.cos(a),z]};
 // (z,a) 공간의 사각 띠: [z0,z1]×[a0,a1]
 const quadStrip=(z0,z1,a0,a1,sd,nz,na)=>{const b=v.length/3;for(let i=0;i<=nz;i++)for(let j=0;j<=na;j++)v.push(...pt(z0+(z1-z0)*i/nz,a0+(a1-a0)*j/na,sd));
  for(let i=0;i<nz;i++)for(let j=0;j<na;j++){const p=b+i*(na+1)+j,q=p+na+1;ix.push(p,q,p+1,q,q+1,p+1)}};
 const W=.022,AW=.016;
 const door=(z0,z1,a0,a1,sd)=>{quadStrip(z0,z1,a0,a0+AW,sd,10,1);quadStrip(z0,z1,a1-AW,a1,sd,10,1);quadStrip(z0,z0+W,a0,a1,sd,1,6);quadStrip(z1-W,z1,a0,a1,sd,1,6);
  // 도어 손잡이(작은 사각 홈)
  const zc=(z0+z1)/2,ac=a0+(a1-a0)*.62;quadStrip(zc-.09,zc+.09,ac-.025,ac+.025,sd,2,1)};
 for(const sd of[-1,1]){door(-4.85,-3.75,2.2,2.52,sd);door(3.55,4.7,2.2,2.52,sd)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x8a929a,roughness:.6,metalness:.4,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
 m.userData.noBatch=1;fus.add(m);fus.userData.m51c=1;return 1}

/* ---- 4) SK-300 4륜 보기 ---- */
function bogie(){if(typeof ACI==='undefined'||(ACI>>1)!==2||!gearG||gearG.userData.m51b)return 0;
 const u=gearG.userData;let n=0;const steel=new T.MeshStandardMaterial({color:0x3a4046,metalness:.8,roughness:.4});
 for(const q of u.rg){if(!q.main)continue;const rg=q.g,ws=u.wh.filter(w=>w.parent===rg);if(ws.length<2)continue;
  const Z=.55;
  for(const w of ws){
   // 간략 복제: 타이어 + 양쪽 휠 디스크(앞 4개 자식은 타이어/디스크/림/허브, 17번째부터 반대쪽)
   const c=new T.Group(),ch=w.children;for(const i of[0,1,2,3,17,18,19,20]){if(ch[i])c.add(ch[i].clone())}
   c.position.set(w.position.x,w.position.y,Z);w.position.z=-Z;rg.add(c);u.wh.push(c)}
  // 보기 빔: 두 축을 잇는 대들보 + 중심 피벗
  const x0=ws[0].position.x,x1=ws[ws.length-1].position.x;
  for(const x of[x0,x1]){const b=new T.Mesh(new T.CylinderGeometry(.045,.045,2*Z,10).rotateX(Math.PI/2),steel);b.position.set(x*.55,-1.25,0);b.userData.noBatch=1;rg.add(b)}
  const ax=new T.Mesh(new T.CylinderGeometry(.05,.05,(x1-x0)+.1,12).rotateZ(Math.PI/2),steel);ax.position.set(0,-1.25,Z);ax.userData.noBatch=1;rg.add(ax);n++}
 gearG.userData.m51b=1;return n}


/* ---- 5) 역추진: 나셀 뒤쪽 덮개(트랜스레이팅 슬리브)가 뒤로 밀리며 안쪽 캐스케이드 베인이 드러남 (st.rev 에 반응) ---- */
const NR=z=>.71+(.56-.71)*(z-.6)/.8; // 나셀 반지름(z 0.6~1.4 구간 선형)
function revParts(){let n=0;
 for(const e of engO){const g=e.g;if(g.userData.m51r)continue;const ref=g.children.find(o=>o.isMesh&&o.userData.m51);if(!ref)continue;
  const prof=(z0,z1,off,N)=>{const a=[];for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N;a.push(new T.Vector2(NR(z)+off,z))}return new T.LatheGeometry(a,40).rotateX(Math.PI/2)};
  const dark=new T.MeshStandardMaterial({color:0x14171a,roughness:.6,metalness:.6,side:T.DoubleSide});
  // 캐스케이드: 어두운 띠 + 방사 베인
  const cas=new T.Group();cas.add(new T.Mesh(prof(.62,1.2,.006,6),dark));
  const vg=[];for(let i=0;i<30;i++){const b=new T.BoxGeometry(.012,.07,.5),an=i/30*Math.PI*2,r=NR(.95)+.03;b.rotateZ(an);b.translate(-Math.sin(an)*r,Math.cos(an)*r,.92);vg.push(b)}
  const vm=new T.Mesh(mergeGeo(vg),new T.MeshStandardMaterial({color:0x6b737a,roughness:.5,metalness:.8}));cas.add(vm);
  // 슬리브: 나셀과 같은 흰 도장(파일론 재질 공유), 뒤로 슬라이드
  const sl=new T.Mesh(prof(.62,1.4,.022,8),ref.material);
  cas.visible=sl.visible=false;cas.userData.noBatch=sl.userData.noBatch=1;
  g.add(cas,sl);g.userData.m51r={cas,sl,v:0};n++}
 return n}
function revTick(dt){if(typeof st==='undefined'||!st||typeof engO==='undefined')return;
 for(let i=0;i<engO.length;i++){const r=engO[i].g.userData.m51r;if(!r)continue;
  const live=!st.dead&&!(st.edead&&st.edead[i])&&!(st.cut&&st.cut[i])&&st.wing&&st.wing[i],goal=st.rev&&live?1:0;
  const d=goal-r.v;r.v+=Math.sign(d)*Math.min(Math.abs(d),dt*.8);
  const k=r.v*r.v*(3-2*r.v),on=r.v>.01;r.cas.visible=on;r.sl.visible=on;
  if(on){r.sl.position.z=.52*k;const sc=1-.04*k;r.sl.scale.set(1,1,1);r.cas.scale.set(1,1,1)}}}

function all(){const r=[pylons(),strakes(),cargo(),bogie(),revParts()];if(window.AF_DEBUG)console.info('[AF]',r.join(','));return r}
const b0=build;
window.build=build=function(){const r=b0.apply(this,arguments);try{all()}catch(e){console.warn('[AF]',e)}return r};
try{if(typeof P!=='undefined'&&P&&!P.userData.m51){P.userData.m51=1;all()}}catch(e){console.warn('[AF] init',e)}
const fx0=window.fx;if(typeof fx0==='function'){window.fx=fx=function(dt){try{revTick(dt)}catch(e){}return fx0.apply(this,arguments)}}
window.AIRFRAME={revTick,all,pylons,strakes,cargo,bogie};
})();

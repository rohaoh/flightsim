/* ===== 주차 중 지상 걷기(3인칭 / 1인칭) =====
 - 기체가 지상에 멈춰 있을 때만(속도 거의 0) 툴바 '걷기' 버튼으로 켬: 3인칭 → 1인칭 → 끔.
 - 걷는 사람은 기존 mkPerson(지상 작업자와 같은 인물·보행 동작, 82-people 이 3D 인체로 바꿔 줌)을 그대로 씀.
   충돌도 기존 pplClip(장애물·엔진·동체) 그대로.
 - 이동: WASD/방향키(Shift 빠르게), 모바일은 객실 걷기와 같은 조이스틱. 시선은 화면 끌기.
 - 기체가 움직이기 시작하거나(지상 이동·이륙) 객실 시점을 켜면 자동으로 끄고 원래 시점으로 돌아감.
 - 기존 코드는 camU 를 감싸기만 함. ?nogwalk 로 끄기. */
(function(){
if(/[?&]nogwalk/.test(location.search)||typeof camU!=='function'||typeof mkPerson!=='function')return;
const V=THREE.Vector3,GW=window.GW={on:0,av:null,yaw:0,pit:-.15,pos:new V(),fp:0};
const CVW=()=>window.CABV&&CABV.walkIn;
function parked(){return window.CABV&&CABV.parked?CABV.parked():!!(st&&!st.air&&!st.dead&&st.v&&st.v.length()<.6)}
function gy(x,z){if(st&&st.gate&&st.gate.el!=null)return st.gate.el;return Math.max(0,terrain(x,z))}
function avatar(){if(GW.av&&GW.av.parent)return GW.av;
 const w=mkPerson({vest:0xeef1f5,shirt:0xeef1f5});w.userData.gw=1;GW.av=w;return w}
function start(){P.updateMatrixWorld(true);
 // 기체 왼쪽(앞문 쪽) 바깥에서 시작: 동체 반지름 + 3m
 const r=(typeof acRad==='function'?acRad(-6):2)+3,p=fus.localToWorld(new V(-r,0,-6));
 const w=avatar();w.position.set(p.x,gy(p.x,p.z),p.z);w.visible=true;
 // 기체 쪽을 보게
 const dx=P.position.x-p.x,dz=P.position.z-p.z;GW.yaw=Math.atan2(-dx,-dz);w.rotation.y=GW.yaw;GW.pit=-.15}
function set(k){if(k&&!parked()){try{toast('기체가 지상에 멈춰 있을 때만 걸을 수 있어요','w')}catch(_){}k=0}
 if(k&&window.CABV&&CABV.on)CABV.set(0);
 const was=GW.on;GW.on=k;GW.fp=k===2;
 if(k&&!was)start();if(!k&&GW.av)GW.av.visible=false;
 const W=CVW();if(W){if(!k)for(const c in W.WK)W.WK[c]=0;W.ui()}
 if(btn){btn.classList.toggle('on',!!k);btn.textContent=['걷기','걷기·3인칭','걷기·1인칭'][k]}
 try{toast(k?(k==1?'지상 걷기 — 3인칭 (WASD/방향키, Shift 빠르게, 끌어서 둘러보기)':'지상 걷기 — 1인칭'):(was?'걷기 끔 — 원래 시점':''))}catch(_){}}
GW.set=set;
/* 조종사 복장: 3D 인체로 바뀐 뒤 한 번 — 작업자 장비(안전모·귀마개) 숨김, 반사띠 없앰,
   흰 셔츠·남색 바지·검은 구두 + 정모(남색·검은 챙·금색 띠), 넥타이, 견장(검정 바탕 금줄 4개). 장식은 몸 표면을 광선으로 찾아 붙임. */
function dress(w){const st_=w.userData.ppl;if(!st_||w.userData.gwDressed)return;w.userData.gwDressed=1;
 w.traverse(o=>{if(o.userData&&o.userData.pplGear)o.visible=false});
 const sk=st_.sk,U=sk.material&&sk.material.userData&&sk.material.userData.u;
 if(U){U.uVest.value.set(0xeef1f5);U.uShirt.value.set(0xeef1f5);U.uPants.value.set(0x1a2132);U.uBoot.value.set(0x0b0c0e);U.uRefl.value.set(0xeef1f5)}
 w.updateMatrixWorld(true);const bones={};sk.skeleton.bones.forEach(b=>bones[b.name]=b);
 const loc=b=>w.worldToLocal(b.getWorldPosition(new V())),rc=new THREE.Raycaster(),hit=(o,d)=>{rc.set(w.localToWorld(o.clone()),d.clone().transformDirection(w.matrixWorld));const h=rc.intersectObject(sk,false)[0];return h?w.worldToLocal(h.point.clone()):null};
 const navy=new THREE.MeshStandardMaterial({color:0x141b2b,roughness:.7}),blk=new THREE.MeshStandardMaterial({color:0x0a0a0c,roughness:.35,metalness:.2}),gold=new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.35,metalness:.8}),
  tieM=new THREE.MeshStandardMaterial({color:0x182238,roughness:.6});
 const put=(m,bn)=>{w.add(m);m.updateMatrixWorld(true);const b=bones[bn];if(b)b.attach(m)};
 // 정모: 머리 꼭대기(위에서 아래로 광선)
 const hb=bones.Head;if(hb){const hp=loc(hb);const top=hit(new V(hp.x,hp.y+1,hp.z),new V(0,-1,0))||new V(hp.x,hp.y+.2,hp.z);
  const cap=new THREE.Group();const cr=new THREE.Mesh(new THREE.CylinderGeometry(.125,.104,.07,24),navy);cr.position.y=.005;cap.add(cr);
  const tp=new THREE.Mesh(new THREE.CylinderGeometry(.142,.13,.022,28),navy);tp.position.set(0,.046,.012);tp.scale.z=1.08;cap.add(tp);
  const bd=new THREE.Mesh(new THREE.CylinderGeometry(.106,.106,.028,24,1,true),blk);bd.position.y=-.02;cap.add(bd);
  const gl=new THREE.Mesh(new THREE.TorusGeometry(.104,.004,6,28),gold);gl.rotation.x=Math.PI/2;gl.position.y=-.006;cap.add(gl);
  const vs=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.008,20,1,false,Math.PI*.5,Math.PI),blk);vs.position.set(0,-.034,-.045);vs.rotation.x=-.32;vs.scale.set(1,1,.75);cap.add(vs);
  const bdg=new THREE.Mesh(new THREE.BoxGeometry(.035,.028,.006),gold);bdg.position.set(0,.005,-.112);cap.add(bdg);
  cap.position.set(top.x,top.y-.035,top.z+.008);put(cap,'Head')}
 // 넥타이: 목 아래에서 늘어뜨림 — 가슴 가운데 오목한 곳은 건너뛰고(좌우 몇 점 중 가장 앞), 가장 튀어나온 곳 아래로는 수직으로
 const nk=bones.neck_01||bones.spine_03;if(nk){const np=loc(nk),pts=[];let zmin=1e9;
  for(let k=0;k<=18;k++){const y=np.y-.035-k*.02;let zf=null;for(const x of[-.035,0,.035]){const h=hit(new V(x,y,-1),new V(0,0,1));if(h&&(zf==null||h.z<zf))zf=h.z}if(zf==null)continue;zmin=Math.min(zmin,zf);pts.push(new V(0,y,zmin-.01-Math.min(1,pts.length/4)*.03))}
  for(let k=0;k+1<pts.length;k++){const a=pts[k],b=pts[k+1],t=k/(pts.length-1),wdt=k<2?.032:.045+t*.03,len=a.distanceTo(b)+.006;
   const m=new THREE.Mesh(new THREE.BoxGeometry(wdt,len,.008),tieM);m.position.copy(a).add(b).multiplyScalar(.5);m.rotation.x=Math.atan2(a.z-b.z,a.y-b.y);if(k===pts.length-2){m.scale.x=.7}
   put(m,m.position.y>np.y-.16?'spine_03':'spine_02')}
  if(pts.length>1){const tip=pts[pts.length-1],tg=new THREE.Mesh(new THREE.CylinderGeometry(.038,.0,.045,4,1),tieM);tg.rotation.y=Math.PI/4;tg.scale.set(1,1,.2);tg.position.set(0,tip.y-.02,tip.z);put(tg,'spine_02')}}
 // 견장: 어깨 위(위에서 아래로 광선)
 for(const sd of['l','r']){const ua=bones['upperarm_'+sd],cl=bones['clavicle_'+sd];if(!ua||!cl)continue;const a=loc(cl),b=loc(ua),x=a.x+(b.x-a.x)*.75,z=a.z+(b.z-a.z)*.75;
  const h=hit(new V(x,b.y+1,z),new V(0,-1,0));if(!h)continue;const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(.11,.008,.05),blk);g.add(base);
  for(let k=0;k<4;k++){const st2=new THREE.Mesh(new THREE.BoxGeometry(.006,.003,.046),gold);st2.position.set((k-1.5)*.014*Math.sign(x)+Math.sign(x)*.02,.005,0);g.add(st2)}
  g.position.set(x,h.y+.016,h.z);g.rotation.z=-Math.sign(x)*.32;put(g,'clavicle_'+sd)}}
function tick(dt){dt=Math.min(dt||.016,.05);if(GW.av&&GW.av.userData.ppl&&!GW.av.userData.gwDressed)try{dress(GW.av)}catch(e){console.warn('[gwalk] 복장 실패',e);GW.av.userData.gwDressed=1}const W=CVW(),K_=W?W.WK:{},J=W?W.WJ:{x:0,y:0},w=GW.av;if(!w)return;
 let f=0,s=0;if(K_.KeyW||K_.ArrowUp)f+=1;if(K_.KeyS||K_.ArrowDown)f-=1;if(K_.KeyD||K_.ArrowRight)s+=1;if(K_.KeyA||K_.ArrowLeft)s-=1;f+=-J.y;s+=J.x;
 const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}const sp=K_.ShiftLeft||K_.ShiftRight?4.2:1.5,y=GW.yaw;
 const dx=(-Math.sin(y)*f+Math.cos(y)*s)*sp*dt,dz=(-Math.cos(y)*f-Math.sin(y)*s)*sp*dt;
 if(dx||dz){w.position.x+=dx;w.position.z+=dz;w.rotation.y=Math.atan2(-dx,-dz);try{pplClip(w)}catch(_){}}
 w.position.y=gy(w.position.x,w.position.z);
 // 기체에서 너무 멀어지지 않게(600m)
 const ox=w.position.x-P.position.x,oz=w.position.z-P.position.z,d=Math.hypot(ox,oz);if(d>600){w.position.x=P.position.x+ox/d*600;w.position.z=P.position.z+oz/d*600}}
const E=new THREE.Euler(),T=new V();
const _camU=camU;
window.camU=camU=function(dt){
 if(!GW.on)return _camU(dt);
 if(!parked()||fc||(st&&st.dead)){set(0);try{toast('기체가 움직여 걷기를 끝냈어요 — 조종하세요','w')}catch(_){}return _camU(dt)}
 const cm0=cm;cm=0;try{_camU(dt)}finally{cm=cm0}
 if(typeof CK!=='undefined'&&CK)CK.G.visible=false;fus.visible=true;
 tick(dt);const w=GW.av;w.visible=!GW.fp;
 const asp=innerWidth/innerHeight;
 if(GW.fp){C.position.set(w.position.x,w.position.y+1.62,w.position.z);E.set(GW.pit,GW.yaw,0,'YXZ');C.quaternion.setFromEuler(E);camProj(asp<1.2?80:66,.05)}
 else{const dist=4.2,h=1.4,cp=Math.cos(GW.pit),sp=Math.sin(GW.pit);
  T.set(w.position.x,w.position.y+h,w.position.z);
  C.position.set(T.x+Math.sin(GW.yaw)*cp*dist,T.y-sp*dist+.4,T.z+Math.cos(GW.yaw)*cp*dist);
  const g=gy(C.position.x,C.position.z)+.3;if(C.position.y<g)C.position.y=g;
  C.up.set(0,1,0);C.lookAt(T);camProj(asp<1.2?72:60,.1)}};
/* 끌어서 둘러보기 */
{let d=null;const cvs=(typeof cv!=='undefined'&&cv)||R.domElement;
 cvs.addEventListener('pointerdown',e=>{if(!GW.on)return;d={x:e.clientX,y:e.clientY};e.stopImmediatePropagation()},true);
 addEventListener('pointermove',e=>{if(!GW.on||!d)return;GW.yaw-=(e.clientX-d.x)*.005;GW.pit=Math.max(-1.2,Math.min(GW.fp?1.1:.5,GW.pit-(e.clientY-d.y)*.004));d={x:e.clientX,y:e.clientY};e.stopImmediatePropagation()},true);
 addEventListener('pointerup',()=>{d=null},true)}
/* 툴바 버튼(주차 중에만 보임) */
let btn=null;
{const st_=document.createElement('style');const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='13' cy='4' r='2'/><path d='M9 21l2-6 3 3v3M8 12l3-4 3 2 3 1M11 8l1 7'/></svg>`;
 st_.textContent=`[data-ic="walk"]{--m:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;document.head.appendChild(st_);
 const tb=document.getElementById('tb');if(tb){btn=document.createElement('button');btn.id='tbwalk';btn.title='지상 걷기 (주차 중: 3인칭 → 1인칭 → 끔)';btn.textContent='걷기';btn.dataset.ic='walk';btn.style.display='none';
  btn.onclick=()=>set((GW.on+1)%3);const ref=document.getElementById('tbcab')||document.getElementById('tbzi');tb.insertBefore(btn,ref||null)}
 setInterval(()=>{if(!btn)return;const ok=!!st&&parked();btn.style.display=ok||GW.on?'':'none'},500)}
// 기체가 다시 만들어지면 끔
const _b=window.build;window.build=build=function(){if(GW.on)set(0);if(GW.av){GW.av.visible=false}return _b.apply(this,arguments)};
})();

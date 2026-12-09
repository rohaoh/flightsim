/* ===== 비행 물리 현실화 · 수상 비상착륙(Ditching) · 구명정 =====
 1) 피치: 기존엔 조종간이 기수 회전 속도를 직접 정해서, 속도가 없어도 기수가 한 바퀴 돌았다(에너지 없는 루프).
    → 받음각(AoA) 명령 방식: 조종간 = 목표 받음각. 실제 기수 회전 = 비행경로 회전(양력·중력이 만든 가속 / 속도) + 받음각 수렴.
      속도·양력이 모자라면 경로가 꺾이지 않으므로 기수도 못 들고, 꼭대기에서 실속 → 중력에 끌려 기수가 떨어진다.
 2) 롤: 여객기 최대 롤 속도(약 15~25°/s)로 제한.
 3) 구조 하중: +2.5G / -1.0G 넘으면 경고, +3.75G / -1.5G(극한 하중) 넘으면 기체 파손.
 4) 물: 바다에 닿을 때 조건(기어 업, 하강률·속도·자세)이 맞으면 수상 비상착륙 → 기체가 떠서 물 저항으로 멈춤.
    조건이 나쁘면 '땅에 부딪히는' 폭발 대신 물보라 + 기체 파손 + 침몰.
 5) 착수 후 '구명정 전개' 버튼: 비상 슬라이드 래프트가 문마다 펼쳐지고 승객(구명조끼)이 옮겨 탄다.
 기존 step/crash/reset 은 감싸서 쓰고 지우지 않는다. ?nophys 로 끄기. */
(function(){'use strict';
if(/[?&]nophys/.test(location.search)||typeof step!=='function'||typeof st==='undefined')return;
const V=THREE.Vector3,q0=new THREE.Quaternion(),dq=new THREE.Quaternion(),Eu=new THREE.Euler(),EY=new THREE.Euler(),
 f=new V(),u=new V(),nv=new V(),an=new V();
const PH=window.PHYS={on:1,nz:1,rollK:.42,warnT:0,ovT:0};
const fl=()=>{const fi=Math.floor(st.fp);return .2+FL[fi]+(FL[Math.min(3,fi+1)]-FL[fi])*(st.fp-fi)};
const ICO=(d,s)=>'<svg viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';

/* ---------- 1~3) 비행 물리 ---------- */
const _step=step;
step=function(dt){
 if(st.ditch)return ditchStep(dt);
 if(st.sinkW)return;
 const air0=st.air&&!st.dead&&!st.ej;q0.copy(P.quaternion);
 _step(dt);
 if(!PH.on||!air0||st.dead||!st.air||st.ditch)return;
 const p=P.position,gh=Math.max(0,terrain(p.x,p.z)),agl=p.y-gh-(st.gd>.8?HG:HB);
 const v=st.v,spd=Math.max(v.length(),.1),m=EM+st.fuel+(st.pax|0)*95;
 // 하중계수(조종사가 느끼는 G): 중력 뺀 가속의 기체 위쪽 성분
 u.set(0,1,0).applyQuaternion(q0);an.copy(AC);an.y+=G;const nz=an.dot(u)/G;PH.nz+=(nz-PH.nz)*Math.min(1,dt*8);
 if(agl<1.2)return; // 접지 직전·직후만 기존 지상 처리(예전 4m: 플레어 도중 피치 모델이 바뀌어 기수가 튀었다)
 // 기존 회전량에서 요·롤만 가져오고 피치는 새 모델로
 dq.copy(q0).invert().multiply(P.quaternion);Eu.setFromQuaternion(dq,'XYZ');
 f.set(0,0,-1).applyQuaternion(q0);
 const vf=v.dot(f),vu=v.dot(u),al=Math.atan2(-vu,Math.max(vf,1));
 nv.copy(u).addScaledVector(v,-u.dot(v)/(spd*spd));const nl=nv.length();
 const pathQ=nl>1e-4?AC.dot(nv)/nl/spd:0;
 const rho=1.225*Math.exp(-Math.max(p.y,0)/8500),qd=.5*rho*spd*spd,c0=fl(),bk=Math.atan2(-(new V(1,0,0).applyQuaternion(q0)).y,u.y);
 const a1g=cl((m*G*Math.cos(cl(bk,-1.2,1.2))/Math.max(qd*WA,1)-c0)/5,-.08,.24);
 const cp=cl(ctl.p+st.trim,-1,1),aT=cp>=0?a1g+cp*(.335-a1g):a1g+cp*(a1g+.14);
 const kA=2.4*cl(st.ias/75,.12,1)*(st.tail?1:.25);
 let q=pathQ+(aT-al)*kA+(PH.bS||0)+(PH.bM||0);q=cl(q,-.32,.32);
 if(!st.tail)q+=-.05+Math.sin(performance.now()/700)*.04;
 const rs=ap.on?.75:PH.rollK;
 P.quaternion.copy(q0).multiply(dq.setFromEuler(EY.set(q*dt,Eu.y,Eu.z*rs,'XYZ'))).normalize();
 st.wp=q;
 // 구조 하중
 const nowT=performance.now();
 if(PH.nz>2.5||PH.nz<-1){if(nowT-PH.warnT>2500){PH.warnT=nowT;toast('과부하 경고 '+PH.nz.toFixed(1)+'G — 조종간을 풀어!','w')}}
 if(PH.nz>3.75||PH.nz<-1.5){PH.ovT+=dt;if(PH.ovT>.25){PH.ovT=0;try{st.wing[0]&&killWing(0)}catch(e){}return crash('구조 하중 한계 초과('+PH.nz.toFixed(1)+'G) — 날개 파손')}}else PH.ovT=Math.max(0,PH.ovT-dt)};

/* ---------- 4) 물: 착수 / 침몰 ---------- */
const _crash=crash;
crash=function(why){
 if(st.dead||st.ditch)return;
 if(/바다에 추락/.test(why)){const r=ditchOK();if(r===true)return ditchStart();return waterCrash(r)}
 return _crash(why)};
function ditchOK(){const a=att(),sink=-st.v.y,vh=Math.hypot(st.v.x,st.v.z),bk=Math.abs(a.bk*57.3),pi=a.pi*57.3;
 if(st.gd>.3)return '기어를 내린 채 착수 — 바퀴가 물에 걸려 기체 전복';
 if(sink>6.5)return '착수 충격 과다 (하강률 '+Math.round(sink*196.85)+'fpm, 한계 1280fpm)';
 if(vh>92.6)return '너무 빠른 속도로 착수 ('+Math.round(vh*1.944)+'kt)';
 if(bk>16)return '날개가 기운 채 착수 — 날개 끝이 물에 박힘';
 if(pi<-5)return '기수부터 물에 박힘';
 if(pi>20)return '꼬리부터 물에 박혀 동체 파손';
 return true}
function ditchStart(){const p=P.position;st.ditch={t:0,stop:0,spray:0,yaw:0};st.air=false;st.roll=0;ap.on=ap.appr=0;ap.navArm=0;st.thr=0;st.rev=0;
 st.sink=Math.max(0,-st.v.y);st.v.y=0;st.cut=[1,1];shake=Math.max(shake||0,.6);
 try{splash(p,1.6);snd.touch(.9)}catch(e){}
 toast('수상 비상착륙! 기체가 물 위에 떴다 — 멈추면 구명정을 펼쳐','w')}
const WL=()=>(typeof HB!=='undefined'?HB:3)*.42;
function ditchStep(dt){const d=st.ditch,p=P.position,v=st.v,vh=Math.hypot(v.x,v.z);d.t+=dt;
 // 물 저항: 속도 제곱에 비례 + 점성, 처음 몇 초는 동체가 물을 파고들어 크게 감속
 const k=.18+vh*.012+(d.t<3?.35:0),nvh=Math.max(0,vh-(k*vh+.4)*dt);
 if(vh>.01){v.x*=nvh/vh;v.z*=nvh/vh}v.y=0;if(nvh<.05){v.x=v.z=0}
 p.x+=v.x*dt;p.z+=v.z*dt;
 const tn=performance.now()/1000,y0=WL()+Math.sin(tn*.9)*.18+Math.sin(tn*1.7+1)*.07-Math.min(1.4,d.t/600);
 p.y+=(y0-p.y)*Math.min(1,dt*(d.t<1?12:3));
 EY.setFromQuaternion(P.quaternion,'YXZ');
 EY.x+=((nvh>15?.06:.015)+Math.sin(tn*.7)*.012-EY.x)*Math.min(1,dt*1.5);
 EY.z+=(Math.sin(tn*.55)*.025-EY.z)*Math.min(1,dt*1.5);
 P.quaternion.setFromEuler(EY);
 if(nvh>4&&(d.spray-=dt)<0){d.spray=.07;try{const r=new V(1,0,0).applyQuaternion(P.quaternion);for(const s of[-1,1]){const q=p.clone().addScaledVector(r,s*4);q.y=.4;em(q,new V(r.x*s*rnd(4,10)+v.x*.3,rnd(4,9)*Math.min(1,nvh/30),r.z*s*rnd(4,10)+v.z*.3),rnd(.8,1.5),rnd(2.5,5)*Math.min(1.4,nvh/25),3,24)}}catch(e){}}
 if(!d.stop&&nvh<.5){d.stop=1;st.landed=null;try{msg('수상 비상착륙 성공','기체가 물 위에 멈췄다. 화면 아래 [구명정 전개]로 비상 탈출 슬라이드 래프트를 펼쳐 승객을 대피시켜라.','y')}catch(e){}}
 raftUI()}
let sinkRAF=0;
function waterCrash(why){const p=P.position.clone();st.dead=1;st.sinkW=1;ap.on=0;st.thr=0;st.cut=[1,1];
 try{P.updateMatrixWorld(true);P.getWorldPosition(deathPos);wreck.copy(deathPos)}catch(e){}
 const sev=cl((st.v.length()-20)/60,0,1);shake=Math.max(shake||0,1);
 try{splash(p,2.4+sev*1.5);snd.touch(1)}catch(e){}
 [250,600,1100].forEach((t,i)=>setTimeout(()=>{try{splash(P.position,1.2+sev*.8-i*.25)}catch(e){}},t));
 if(sev>.45)try{[0,1].forEach(i=>{if(st.wing[i])setTimeout(()=>{try{detach(wingG[i],new V(i?10:-10,3,2),1)}catch(e){}},200+i*250)})}catch(e){}
 const v0=st.v.clone();v0.y=0;let t0=performance.now(),last=t0;
 const E0=new THREE.Euler().setFromQuaternion(P.quaternion,'YXZ'),nose=-(.25+.35*sev);
 cancelAnimationFrame(sinkRAF);
 (function sk(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000;last=now;if(!st.sinkW)return;
  v0.multiplyScalar(Math.exp(-dt*(t<1?3.5:1.2)));P.position.addScaledVector(v0,dt);
  P.position.y=WL()-Math.max(0,t-2.5)*.55*(1+sev)+(t<2.5?Math.sin(t*3)*.2:0);
  EY.set(E0.x+(nose-E0.x)*Math.min(1,t/14),E0.y,E0.z+(.35*sev)*Math.min(1,t/10),'YXZ');P.quaternion.setFromEuler(EY);
  if(t>1.5&&Math.random()<dt*3)try{em(P.position.clone().add(new V(rnd(-6,6),0,rnd(-6,6))).setY(.3),new V(rnd(-1,1),rnd(1,3),rnd(-1,1)),2,rnd(1.5,3),3,24)}catch(e){}
  if(P.position.y>-40)sinkRAF=requestAnimationFrame(sk);else P.visible=false})();
 try{$('cp').style.display='none'}catch(e){}
 setTimeout(()=>{try{msg('추락 (수면 충돌)','원인: '+why+' — 기체가 물에 가라앉았다.','r')}catch(e){}},1700);
 toast('수면 충돌: '+why,'w')}

/* ---------- 5) 구명정(슬라이드 래프트) ---------- */
const RG=new THREE.Group();RG.visible=false;S.add(RG);let RS=null;
const raftM=new THREE.MeshStandardMaterial({color:0xf26b1d,roughness:.55}),raftD=new THREE.MeshStandardMaterial({color:0xffb04a,roughness:.7}),
 floorM=new THREE.MeshStandardMaterial({color:0x2b2f36,roughness:.9}),slideM=new THREE.MeshStandardMaterial({color:0xffc14d,roughness:.5,side:THREE.DoubleSide});
function mkRaft(){const g=new THREE.Group();
 const tube=new THREE.Mesh(new THREE.TorusGeometry(2.3,.38,12,40),raftM);tube.rotation.x=Math.PI/2;tube.scale.set(1.35,1,1);tube.position.y=.38;g.add(tube);
 const t2=tube.clone();t2.scale.set(1.35*.98,.98,.98);t2.position.y=1.0;g.add(t2);
 const fl0=new THREE.Mesh(new THREE.CircleGeometry(2.3,32),floorM);fl0.rotation.x=-Math.PI/2;fl0.scale.set(1.35,1,1);fl0.position.y=.12;g.add(fl0);
 // 캐노피 아치
 const arch=new THREE.Mesh(new THREE.TorusGeometry(1.9,.09,8,24,Math.PI),raftD);arch.position.y=1.1;g.add(arch);
 return g}
function mkSlide(len){const g=new THREE.Group();const geo=new THREE.BoxGeometry(1.8,.35,len);geo.translate(0,0,len/2);const m=new THREE.Mesh(geo,slideM);g.add(m);
 for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,len,10),raftM);t.rotation.x=Math.PI/2;t.position.set(s*.95,.25,len/2);g.add(t)}return g}
function raftDeploy(){if(!st.ditch||RS)return;P.updateMatrixWorld(true);
 const bb=new THREE.Box3();try{bb.setFromObject(typeof fus!=='undefined'?fus:P)}catch(e){bb.setFromObject(P)}
 const inv=P.matrixWorld.clone().invert(),c=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])c.push(new V(x,y,z).applyMatrix4(inv));
 let hw=0,z0=1e9,z1=-1e9;c.forEach(q=>{hw=Math.max(hw,Math.abs(q.x));z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)});hw=Math.min(hw,3.2)||2;
 const L=z1-z0,doors=[z0+L*.14,z0+L*.86],pts=[];
 RS={t:0,list:[],ppl:[],need:Math.max(8,Math.min(48,Math.round((st.pax||60)/6)))};
 for(const dz of doors)for(const s of[-1,1]){const door=new V(s*hw,.6,dz).applyMatrix4(P.matrixWorld),out=new V(s*(hw+7),0,dz).applyMatrix4(P.matrixWorld);out.y=0;
  const sl=mkSlide(door.distanceTo(out)*1.02);sl.position.copy(door);sl.lookAt(out);sl.scale.set(1,1,.01);RG.add(sl);
  const r=mkRaft();r.position.copy(out);r.rotation.y=Math.atan2(out.x-door.x,out.z-door.z);r.scale.setScalar(.01);RG.add(r);
  RS.list.push({sl,r,door,out,d:Math.random()*.6})}
 RG.visible=true;toast('구명정 전개! 승객들이 슬라이드로 대피 중','g');try{snd.click&&snd.click()}catch(e){}raftUI()}
function raftTick(dt){if(!RS)return;RS.t+=dt;const t=RS.t,tn=performance.now()/1000;
 RS.list.forEach((o,i)=>{const k=cl((t-o.d)/2.2,0,1),e=1-Math.pow(1-k,3);o.sl.scale.set(1,1,Math.max(.01,e));o.r.scale.setScalar(Math.max(.01,cl((t-o.d-.5)/2.2,0,1)));
  o.r.position.y=Math.sin(tn*1.1+i)*.12-.2;o.r.rotation.z=Math.sin(tn*.8+i*2)*.03});
 // 승객 대피: 문 → 슬라이드 → 래프트
 if(t>3&&RS.ppl.length<RS.need&&typeof mkPerson==='function'&&(RS.nx=(RS.nx||0)-dt)<0){RS.nx=.45;const o=RS.list[RS.ppl.length%RS.list.length];
  try{const w=mkPerson({vest:0xffd21f});S.add(w);w.position.copy(o.door);RS.ppl.push({w,o,s:0,seat:new V(rnd(-1.6,1.6),0,rnd(-1.2,1.2))});if(window.PEOPLE)PEOPLE.seen=-1}catch(e){RS.need=0}}
 RS.ppl.forEach(h=>{h.s=Math.min(1,h.s+dt*.55);const a=h.o.door,b=h.o.out,tg=h.s<1?a.clone().lerp(b,h.s):b.clone().add(h.seat.clone().applyAxisAngle(new V(0,1,0),h.o.r.rotation.y));
  tg.y=h.s<1?a.y+(b.y-a.y)*h.s:h.o.r.position.y+.15;h.w.position.copy(tg);h.w.rotation.y=h.o.r.rotation.y+Math.PI})}
function raftClear(){if(!RS)return;RS.ppl.forEach(h=>{try{h.w.parent&&h.w.parent.remove(h.w);h.w.visible=false}catch(e){}});RS=null;
 while(RG.children.length)RG.remove(RG.children[0]);RG.visible=false;if(window.PEOPLE)PEOPLE.seen=-1}
const btn=document.createElement('button');btn.id='raftBtn';
btn.innerHTML=ICO('<path d="M3 15c3 2.5 15 2.5 18 0"/><path d="M4 15l1.5-5h13L20 15"/><path d="M12 10V4M12 4l4 3"/><path d="M2 19c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 6 0"/>',20)+'<span>구명정 전개</span>';
btn.style.cssText='position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:30;display:none;align-items:center;gap:8px;padding:12px 20px;border-radius:14px;border:1px solid rgba(255,190,90,.6);background:rgba(120,40,0,.82);color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4);cursor:pointer';
btn.onclick=e=>{e.stopPropagation();raftDeploy()};document.body.appendChild(btn);
function raftUI(){const on=!!(st.ditch&&st.ditch.stop&&!RS&&!(typeof inMenu!=='undefined'&&inMenu));btn.style.display=on?'flex':'none'}
let lt=performance.now();(function lp(){const n=performance.now(),dt=Math.min(.1,(n-lt)/1000);lt=n;try{raftTick(dt);if(!st.ditch)btn.style.display='none'}catch(e){}requestAnimationFrame(lp)})();

/* ---------- 리셋 ---------- */
const _reset=reset;
reset=function(){st.ditch=null;st.sinkW=0;cancelAnimationFrame(sinkRAF);P.visible=true;raftClear();btn.style.display='none';PH.nz=1;PH.ovT=0;return _reset.apply(this,arguments)};
PH.ditchStart=ditchStart;PH.waterCrash=waterCrash;PH.raftDeploy=raftDeploy;
})();

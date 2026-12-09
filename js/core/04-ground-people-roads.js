/* ===== 지상 인력: 관절 보행 인물 + 차량 겹침 방지 ===== */
const PPL=[];
const _fm=new Map(),FM=(c,r)=>{const k=c+'/'+r;let m=_fm.get(k);if(!m){m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0});_fm.set(k,m)}return m};
const PICK=a=>a[Math.floor(Math.random()*a.length)];
function mkPerson(o){o=o||{};const V=VK,P_=V.paint,w=new THREE.Group(),SKC=o.skin||PICK([0xf3cfb0,0xe3b48c,0xd09a72,0xb07a52,0x8d5a3b,0x6b4429]),HRC=o.hair||PICK([0x15110e,0x2a1d14,0x4a3222,0x7a5a36,0x2b2b2d,0x8a8a8a]),
 skin=FM(SKC,.62),vest=FM(o.vest||0xf97316,.8),shirt=FM(o.shirt||0x334155,.9),pants=FM(PICK([0x1f2a3a,0x2b2f36,0x3a3f2b,0x30343c]),.92),boot=V.rub,hair=FM(HRC,.8),
 refl=new THREE.MeshStandardMaterial({color:0xe5e7eb,metalness:.6,roughness:.25,emissive:0x8a8f94,emissiveIntensity:.55}),
 cap=(p,r0,r1,l,mt,y)=>{V.add(p,new THREE.CylinderGeometry(r0,r1,l,12),mt,0,y,0);V.add(p,new THREE.SphereGeometry(r0,12,8),mt,0,y+l/2,0);V.add(p,new THREE.SphereGeometry(r1,12,8),mt,0,y-l/2,0)},
 grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
 const body=grp(w,0,0,0),legs=[],arms=[];
 for(const s of[-1,1]){const hip=grp(body,s*.105,.93,0);cap(hip,.088,.068,.4,pants,-.21);const kn=grp(hip,0,-.43,0);cap(kn,.068,.052,.38,pants,-.2);V.add(kn,new THREE.CylinderGeometry(.064,.064,.05,12),refl,0,-.3,0);
  const ft=grp(kn,0,-.43,0);V.prof(ft,[[-.19,-.07],[.08,-.07],[.08,.05],[-.05,.05],[-.19,-.01]],.12,boot,.025);legs.push({hip,kn,ft,s})}
 cap(body,.15,.15,.04,pants,.95);V.add(body,new THREE.CylinderGeometry(.154,.154,.03,18),V.dk,0,.985,0);V.box(body,.04,.03,.01,V.chr,0,.985,-.155);
 const tor=grp(body,0,.98,0);V.prof(tor,[[-.11,0],[.11,0],[.135,.34],[.09,.5],[-.09,.5],[-.135,.34]],.37,vest,.065);
 for(const y of[.1,.2])V.box(tor,.378,.036,.268,refl,0,y,0);for(const x of[-.1,.1])for(const z of[-.138,.138])V.box(tor,.036,.27,.008,refl,x,.35,z*(.96));
 V.box(tor,.012,.42,.01,V.dk,0,.24,-.14);V.box(tor,.07,.11,.04,V.dk,.11,.36,-.15);
 for(const s of[-1,1]){const sh=grp(tor,s*.235,.43,0);cap(sh,.062,.048,.24,shirt,-.13);const el=grp(sh,0,-.28,0);cap(el,.047,.036,.22,shirt,-.12);V.add(el,new THREE.CylinderGeometry(.045,.045,.035,10),refl,0,-.18,0);{const hg=grp(el,0,-.3,0);V.box(hg,.07,.085,.032,skin,0,-.045,0);for(let f=0;f<4;f++){const fg=grp(hg,(f-1.5)*.017,-.092,0);fg.rotation.x=-.28;V.box(fg,.015,.04,.015,skin,0,-.02,0);const f2=grp(fg,0,-.04,0);f2.rotation.x=-.45;V.box(f2,.0135,.032,.0135,skin,0,-.015,0)}
  const th=grp(hg,-s*.04,-.04,0);th.rotation.z=s*.5;th.rotation.x=-.2;V.box(th,.018,.045,.018,skin,0,-.02,0);V.add(el,new THREE.SphereGeometry(.04,10,8),skin,0,-.295,0)}
  arms.push({sh,el,s})}
 const hd=grp(tor,0,.56,0);V.add(hd,new THREE.CylinderGeometry(.05,.055,.09,10),skin,0,0,0);const head=V.add(hd,new THREE.SphereGeometry(.115,18,14),skin,0,.12,0);head.scale.set(.92,1.1,1);
 {const nz=V.add(hd,new THREE.SphereGeometry(.026,10,8),skin,0,.1,-.118);nz.scale.set(.9,1.25,1.1);
 for(const x of[-.042,.042]){const ew=V.add(hd,new THREE.SphereGeometry(.0175,10,8),FM(0xf5f5f2,.4),x,.142,-.104);ew.scale.set(1.1,.7,.55);V.add(hd,new THREE.SphereGeometry(.0085,8,6),FM(0x1b1410,.3),x,.142,-.111);
  const br=V.box(hd,.045,.007,.012,hair,x,.17,-.108);br.rotation.z=x>0?-.08:.08;const ear=V.add(hd,new THREE.SphereGeometry(.026,8,6),skin,x*2.55,.12,.004);ear.scale.set(.45,1,.75)}
 V.box(hd,.042,.006,.01,FM(0x8a4b45,.5),0,.062,-.11);const ha=V.add(hd,new THREE.SphereGeometry(.121,16,10,0,Math.PI,0,2.05),hair,0,.12,.004);ha.scale.set(.92,1.1,1);
 const col=V.add(hd,new THREE.TorusGeometry(.06,.018,6,16),shirt,0,-.03,0);col.rotation.x=Math.PI/2}
 V.add(hd,new THREE.SphereGeometry(.135,20,10,0,6.2832,0,1.45),P_(o.helmet||0xfacc15),0,.155,0);V.add(hd,new THREE.CylinderGeometry(.148,.148,.016,22),P_(o.helmet||0xfacc15),0,.17,-.012);
 for(const x of[-.122,.122])V.cyl(hd,.055,.05,P_(0xdc2626),x,.115,.005,'x',14);const band=V.add(hd,new THREE.TorusGeometry(.128,.012,6,20,Math.PI),V.dk,0,.12,.005);
 if(o.pad){const p=V.box(arms[0].el,.22,.015,.3,V.dk,0,-.33,-.06);V.box(p,.18,.006,.25,V.hl,0,.012,0)}
 w.scale.set(.9*(.94+Math.random()*.1)*(o.big?1.06:1),.9*(.95+Math.random()*.1),.9*(.94+Math.random()*.1)*(o.big?1.06:1));w.userData.p={body,tor,hd,legs,arms,ph:Math.random()*6,a:0,last:null,reach:0,pad:o.pad,work:0};w.visible=false;S.add(w);PPL.push(w);return w}
const _pl=new V3(),_eb2=new THREE.Box3();
function engRects(y0){const r=[];if(typeof engO==='undefined')return r;for(const e of engO){if(!e.g)continue;_eb2.setFromObject(e.g);if(y0<_eb2.max.y&&y0+1.62>_eb2.min.y)r.push([_eb2.min.x-.7,_eb2.max.x+.7,_eb2.min.z-.7,_eb2.max.z+.7])}return r}
function segHitR(ax,az,bx,bz,q){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const[p,lo,hi,a]of[[dx,q[0],q[1],ax],[dz,q[2],q[3],az]]){if(Math.abs(p)<1e-9){if(a<lo||a>hi)return false}else{let u=(lo-a)/p,v=(hi-a)/p;if(u>v){const t=u;u=v;v=t}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true}
// 엔진·건물에 막히면 모서리를 돌아서 가는 중간 목표점
function detour(px,pz,tx,tz,y0){const rs=engRects(y0);for(const o of OBS)rs.push([o.x-o.hx-.8,o.x+o.hx+.8,o.z-o.hz-.8,o.z+o.hz+.8]);
 for(const q of rs){if(tx>q[0]&&tx<q[1]&&tz>q[2]&&tz<q[3])continue;if(px>q[0]&&px<q[1]&&pz>q[2]&&pz<q[3])continue;if(!segHitR(px,pz,tx,tz,q))continue;
  let best=null,bd=1e9;for(const[cx,cz]of[[q[0]-.4,q[2]-.4],[q[0]-.4,q[3]+.4],[q[1]+.4,q[2]-.4],[q[1]+.4,q[3]+.4]]){if(segHitR(px,pz,cx,cz,q))continue;const d=Math.hypot(cx-px,cz-pz)+Math.hypot(tx-cx,tz-cz);if(d<bd){bd=d;best=[cx,cz]}}
  if(best)return best}return null}
function pplClip(w){const y0=w.position.y;
 for(const o of OBS){const dx=w.position.x-o.x,dz=w.position.z-o.z,ex=o.hx+.8,ez=o.hz+.8;if(Math.abs(dx)<ex&&Math.abs(dz)<ez){if(ex-Math.abs(dx)<ez-Math.abs(dz))w.position.x=o.x+(Math.sign(dx)||1)*ex;else w.position.z=o.z+(Math.sign(dz)||1)*ez}}
 if(typeof engO==='undefined')return;for(const e of engO){if(!e.g)continue;_eb2.setFromObject(e.g);if(w.position.x>_eb2.min.x-.5&&w.position.x<_eb2.max.x+.5&&w.position.z>_eb2.min.z-.5&&w.position.z<_eb2.max.z+.5&&y0<_eb2.max.y&&y0+1.62>_eb2.min.y){const cx=(_eb2.min.x+_eb2.max.x)/2,cz=(_eb2.min.z+_eb2.max.z)/2,hx=(_eb2.max.x-_eb2.min.x)/2+.5,hz=(_eb2.max.z-_eb2.min.z)/2+.5,dx=w.position.x-cx,dz=w.position.z-cz;if(hx-Math.abs(dx)<hz-Math.abs(dz))w.position.x=cx+(Math.sign(dx)||1)*hx;else w.position.z=cz+(Math.sign(dz)||1)*hz}}
 if(typeof fus==='undefined'||!fus||y0>((st&&st.gate)?st.gate.el:P.position.y)+.4)return;
 for(const h of[.5,1.55]){_pl.set(w.position.x,y0+h,w.position.z);fus.worldToLocal(_pl);if(_pl.z<-10.6||_pl.z>10.8)continue;const R=acRad(_pl.z)+.03;if(Math.hypot(_pl.x,_pl.y)<R){const nx=Math.sqrt(Math.max(0,R*R-_pl.y*_pl.y));_pl.x=(_pl.x<0?-1:1)*nx;fus.localToWorld(_pl);w.position.x=_pl.x;w.position.z=_pl.z;break}}}
function pplTick(dt){const T=performance.now()*.001;for(const w of PPL){const u=w.userData.p;if(!w.visible){u.last=null;continue}if(!u.ride)try{pplClip(w)}catch(_){}
 const d=u.last?Math.hypot(w.position.x-u.last.x,w.position.z-u.last.z):0;(u.last||(u.last=new V3())).copy(w.position);
 const v=d/Math.max(dt,.001),mv=v>.12&&d<2&&!u.ride?1:0;u.a+=(mv-u.a)*Math.min(1,dt*7);if(mv)u.ph+=d*4.1;const a=u.a,s=Math.sin(u.ph),c=Math.cos(u.ph);
 if(u.ride){u.legs.forEach(l=>{l.hip.rotation.x=1.45;l.kn.rotation.x=-1.45;l.ft.rotation.x=0})}else u.legs.forEach((l,i)=>{const q=i?-1:1,sw=s*q;l.hip.rotation.x=sw*.55*a;l.kn.rotation.x=-(.08+Math.max(0,c*q)*.95)*a;l.ft.rotation.x=(Math.max(0,c*q)*.95-sw*.55+.08)*a*.8});
 u.arms.forEach((m,i)=>{const q=i?1:-1;let x=s*q*.5*a,e=.18+.3*a;if(u.pad&&i==0){x=.45;e=1.15}const r=u.reach;if(r>0){x+=(2.55+Math.sin(T*7+i)*.05*u.work-x)*r;e+=(.35-e)*r}m.sh.rotation.x=x;m.el.rotation.x=e;m.sh.rotation.z=m.s*.07*(1-r)});
 u.body.position.y=Math.abs(c)*.045*a-.02*a;u.tor.rotation.x=-.07*a+u.reach*.05;u.tor.rotation.y=s*.07*a;u.hd.rotation.y=(1-a)*(1-u.reach)*Math.sin(T*.8+u.ph)*.35;u.hd.rotation.x=u.reach*.4}}
const face=(w,dx,dz)=>{if(dx*dx+dz*dz>1e-6)w.rotation.y=Math.atan2(-dx,-dz)};
// 차량 발자국(OBB) — 겹치면 대기
const VEH=[];
const vehBox=g=>{if(g.userData.fb)return g.userData.fb;const p=g.position.clone(),r=g.rotation.y,sc=g.scale.x,vis=g.visible;g.position.set(0,0,0);g.rotation.y=0;g.scale.setScalar(1);g.updateMatrixWorld(true);
 const b=new THREE.Box3(),t=new THREE.Box3(),walk=o=>{if(!o.visible&&o!==g)return;if(o.isMesh){o.geometry.boundingBox||o.geometry.computeBoundingBox();b.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}o.children.forEach(walk)};walk(g);
 g.position.copy(p);g.rotation.y=r;g.scale.setScalar(sc);g.updateMatrixWorld(true);return g.userData.fb={x0:b.min.x*.9,x1:b.max.x*.9,z0:b.min.z+.15,z1:b.max.z-.15}};
const obb=g=>{const b=vehBox(g),k=g.scale.x,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),cx=(b.x0+b.x1)/2*k,cz=(b.z0+b.z1)/2*k;return{x:g.position.x+cx*c+cz*s,z:g.position.z-cx*s+cz*c,ax:[c,-s],az:[s,c],hx:(b.x1-b.x0)/2*k,hz:(b.z1-b.z0)/2*k}};
const obbHit=(A,B)=>{const dx=B.x-A.x,dz=B.z-A.z;for(const n of[A.ax,A.az,B.ax,B.az]){const pr=o=>o.hx*Math.abs(o.ax[0]*n[0]+o.ax[1]*n[1])+o.hz*Math.abs(o.az[0]*n[0]+o.az[1]*n[1]);if(Math.abs(dx*n[0]+dz*n[1])>pr(A)+pr(B))return false}return true};
// 이동한 직후 호출: 다른 차와 겹치면 직전 위치로 되돌리고 true (서로 막히면 14초 뒤 통과)
const _eb=new THREE.Box3();
function engHit(me){if(typeof engO==='undefined'||!engO.length)return false;for(const e of engO){if(!e.g)continue;_eb.setFromObject(e.g);const cx=(_eb.min.x+_eb.max.x)/2,cz=(_eb.min.z+_eb.max.z)/2,hx=(_eb.max.x-_eb.min.x)/2+1.5,hz=(_eb.max.z-_eb.min.z)/2+1.5;if(obbHit(me,{x:cx,z:cz,ax:[1,0],az:[0,1],hx,hz}))return true}return false}
function wallHit(me){for(const o of OBS)if(obbHit(me,{x:o.x,z:o.z,ax:[1,0],az:[0,1],hx:o.hx,hz:o.hz}))return true;return false}
function vehGuard(g,dt){const u=g.userData;if(u.lat==null){u.lat=0;u.keep=0;u.ld=1}
 // 1) 원래 경로 위치에서 다른 차와 겹치는지 확인 → 멈추지 않고 옆으로 비켜 지나간다
 let me=obb(g),oth=null;for(const o of VEH)if(o!==g&&o.visible){const ob=obb(o);if(obbHit(me,ob)){oth=ob;break}}
 if(oth){if(u.keep<=0)u.ld=((me.x-oth.x)*me.ax[0]+(me.z-oth.z)*me.ax[1])>=0?1:-1;u.keep=1.4}
 else u.keep=Math.max(0,u.keep-dt);
 const tg=u.keep>0?u.ld*(me.hx+2.2):0;u.lat+=(tg-u.lat)*Math.min(1,dt*3.2);
 if(Math.abs(u.lat)>.02){g.position.x+=me.ax[0]*u.lat;g.position.z+=me.ax[1]*u.lat;me=obb(g)}
 // 2) 건물·엔진 여유 구역에 걸려도 멈추지 않는다: 옆으로 비키던 중이면 원래 경로로 돌아와 계속 진행
 if(Math.abs(u.lat)>.02&&(wallHit(me)||engHit(me))){g.position.x-=me.ax[0]*u.lat;g.position.z-=me.ax[1]*u.lat;u.lat=0;u.keep=0}
 u.hold=0;return false}
function vehReset(){for(const g of VEH)if(!g.visible&&!g.userData.hold){g.userData.ok=null;g.userData.wt=0;g.userData.lat=0;g.userData.keep=0}}
// 연결 작업자: p=0 차량 옆 → 케이블/호스를 끌고 이동 → p=1 연결. 연결 후 rest(0→1) 동안 차량 옆으로 복귀
function crewLink(w,mesh_,plug,step,A,B,el,p,rest,rad,fwdOut){const out=fwdOut,S0=new V3(A.x+out.x*.8,el,A.z+out.z*.8),U=new V3(B.x+out.x*.42,el,B.z+out.z*.42),sm=x=>x*x*(3-2*x),
 wk=sm(cl((p-.12)/.63,0,1)),up=sm(cl((p-.77)/.17,0,1)),rs=sm(cl(rest,0,1)),hh=Math.max(0,B.y-el-2.05);
 const q=wk*(1-rs),pos=new V3().lerpVectors(S0,U,q);pos.y=el+(p>.75&&rs<=0?hh*cl((p-.75)/.05,0,1):0);w.visible=p>.001;w.position.copy(pos);
 const dir=new V3().subVectors(U,S0);if(rs>0&&rs<1)face(w,-dir.x,-dir.z);else if(rs>=1)face(w,B.x-pos.x,B.z-pos.z);else if(wk<1)face(w,dir.x,dir.z);else face(w,B.x-U.x,B.z-U.z);
 w.userData.p.reach=rs>0?0:up;w.userData.p.work=up>=1?1:0;
 if(step){step.visible=hh>.15&&w.visible;if(step.visible){step.position.set(U.x,el,U.z);step.scale.set(1,hh,1)}}
 if(p<.12){mesh_.visible=plug.visible=false;return}
 const f=new V3(-Math.sin(w.rotation.y),0,-Math.cos(w.rotation.y)),hand=new V3(pos.x+f.x*.32,pos.y+1.02,pos.z+f.z*.32),E=rs>0||p>=.995?B.clone():hand.lerp(B,up);
 const g1=new V3().lerpVectors(A,E,.2),g2=new V3().lerpVectors(A,E,.68);g1.y=g2.y=el+.07;g1.addScaledVector(out,.35);g2.addScaledVector(out,.45);
 const pts=[A.clone(),new V3(A.x+out.x*.3,Math.max(el+.3,A.y-.55),A.z+out.z*.3),g1,g2,new V3(E.x+out.x*.16,Math.max(el+.1,E.y-.8),E.z+out.z*.16),new V3(E.x,E.y-.2,E.z),E];
 mesh_.geometry.dispose();mesh_.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),48,rad,8,false);mesh_.visible=true;plug.position.copy(E);plug.visible=true}
const mkStep=()=>{const g=new THREE.Group(),V=VK;V.box(g,.85,.07,.85,V.hz,0,.99,0);for(const x of[-.38,.38])for(const z of[-.38,.38])V.box(g,.07,1,.07,V.chr,x,.5,z);for(const y of[.33,.66])for(const z of[-.38,.38])V.box(g,.76,.03,.04,V.chr,0,y,z);g.visible=false;S.add(g);return g};
let FCR=null;const fuelCrew=()=>FCR||(FCR={w:mkPerson({vest:0xd9f20b,helmet:0xffffff}),s:mkStep()});
const FSV_BASE=a=>a.big?420:240,FSV_KG=.09,FVG=new THREE.Group(),FVT=new THREE.Group(),FVC=new THREE.Group(),FHM=mat(0x20252b,{roughness:.8}),FNZ=new THREE.Group(),FHS=new THREE.Mesh(new THREE.BufferGeometry(),FHM),FV1=new V3(),FV2=new V3(),FV3=new V3(),FV4=new V3(),FQE=new THREE.Euler(),FQQ=new QT();
{const V=VK,B=V.box,C=V.cyl,pn=V.paint;
 // 급유 탱크로리
 V.chassis(FVT,2.4,-4.2,4.4,.85);V.cab(FVT,2.35,-4.55,-2.35,1.0,1.75,0xf1f5f9);
 for(const z of[-3.5,1.7,3.2])for(const x of[-1.13,1.13])V.wheel(FVT,x,z,.55,.4);
 {const t=C(FVT,1.15,5.6,pn(0xe8edf1),0,2.25,1.15,'z',40);t.scale.y=.88;for(const z of[-1.65,3.95]){const e=V.add(FVT,new THREE.SphereGeometry(1.15,32,16),pn(0xe8edf1),0,2.25,z);e.scale.set(1,.88,.28)}
  for(const z of[-1.2,.35,1.9,3.45]){const r=C(FVT,1.165,.09,V.chr,0,2.25,z,'z',40);r.scale.y=.88}
  const r=C(FVT,1.158,.42,pn(0xdc2626),0,2.25,1.15,'z',40);r.scale.y=.88;
  B(FVT,.7,.06,5.2,V.dk,0,3.29,1.15);for(const z of[-.4,1.15,2.7])C(FVT,.26,.14,V.chr,0,3.36,z);V.rail(FVT,[[-.45,-1.4],[-.45,1.15],[-.45,3.7]],3.3,.42);
  for(const x of[-.3,.3])V.rod(FVT,[x,.7,4.52],[x,3.35,4.2],.025,V.chr);for(let i=0;i<8;i++)B(FVT,.6,.03,.03,V.chr,0,.9+i*.31,4.5-i*.04);
  V.sides(FVT,'JET A-1','#111827',2.4,.6,1.17,2.55,.4);V.sides(FVT,'FLAMMABLE','#b91c1c',1.6,.4,1.17,2.0,2.9);
  B(FVT,.4,.75,1.3,pn(0x374151),1.2,1.55,.6);const hr=C(FVT,.3,.2,V.chr,1.45,1.6,.3,'x',24);C(FVT,.2,.23,V.rub,1.45,1.6,.3,'x',20);for(let i=0;i<4;i++)C(FVT,.07,.03,i%2?V.hl:V.chr,1.42,1.75,.8+i*.17,'x');
  C(FVT,.12,.55,pn(0xdc2626),1.15,1.35,-1.8);}
 // 급유 카트 (연료 구역)
 V.chassis(FVC,1.7,-1.7,1.7,.55);V.prof(FVC,[[-1.2,.68],[1.4,.68],[1.4,1.95],[.9,2.25],[-1.2,2.25]],1.6,pn(0xf97316),.1);
 for(const z of[-1.15,1.15])for(const x of[-.88,.88])V.wheel(FVC,x,z,.36,.28);
 B(FVC,.2,.8,1.2,V.dk,.82,1.55,.3);C(FVC,.27,.16,V.chr,.94,1.5,.05,'x',22);for(let i=0;i<3;i++)C(FVC,.08,.03,V.chr,.93,1.8,.45+i*.2,'x');V.sides(FVC,'FUEL','#fff',1.2,.4,.81,2.05,-.5);V.beacon(FVC,0,2.33,-.5);V.rod(FVC,[0,.55,-1.75],[0,.75,-2.5],.05,V.dk);
 FBC=mesh(new THREE.SphereGeometry(.1,8,8),new THREE.MeshBasicMaterial({color:0xffa500}),0,2.95,-3.6);FVT.add(FBC);
 FVG.add(FVT,FVC);FVG.visible=false;S.add(FVG);FHS.frustumCulled=false;FHS.visible=false;S.add(FHS);
 FNZ.add(mesh(new THREE.CylinderGeometry(.09,.09,.35,10),mat(0xfacc15)));FNZ.visible=false;S.add(FNZ)}
function foClear(){FO=null;ACD.fuel=0;FVG.userData.fb=null;FVG.userData.ok=null;FVG.userData.hold=0;if(FCR)FCR.w.visible=FCR.s.visible=false;FVG.visible=false;FHS.visible=false;FNZ.visible=false}
function foPort(o){const w=wingG[0];if(!w||!w.userData.fp)return null;P.updateMatrixWorld(true);return w.localToWorld(o.copy(w.userData.fp))}
const RDC=new Map();
function roadBez(o,A,C,B,t){if(!STN.rd.length||Math.hypot(A.x-B.x,A.z-B.z)<45)return 0;
 const fw=Math.hypot(A.x-C.x,A.z-C.z)>Math.hypot(B.x-C.x,B.z-C.z),S_=fw?A:B,E=fw?B:A;let rd=null,bd=1e9;
 for(const r of STN.rd){const d=Math.abs(S_.x-r.x)+Math.abs(E.x-r.x);if(d<bd&&S_.z>r.z0-200&&S_.z<r.z1+200){bd=d;rd=r}}
 if(!rd||bd>1500)return 0;const key=[S_.x,S_.z,C.x,C.z,E.x,E.z].map(v=>v|0).join();let cv=RDC.get(key);
 if(!cv){const zc=v=>Math.max(rd.z0,Math.min(rd.z1,v)),raw=[S_,new V3(rd.x,0,zc(S_.z)),new V3(rd.x,0,zc(C.z)),C,E].map(q=>new V3(q.x,0,q.z)),pts=[];for(const q of raw)if(!pts.length||pts[pts.length-1].distanceTo(q)>2)pts.push(q);
  cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');if(RDC.size>40)RDC.clear();RDC.set(key,cv)}
 const u=Math.min(.999,Math.max(0,fw?t:1-t)),q=cv.getPoint(u),g=cv.getTangent(u),s=fw?1:-1;o.set(q.x,0,q.z);FTX=g.x*s;FTZ=g.z*s;return 1}
function foBez0(o,A,C,B,t){if(roadBez(o,A,C,B,t))return;const a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;o.set(a*A.x+b*C.x+c*B.x,0,a*A.z+b*C.z+c*B.z);const u=Math.min(.999,t);FTX=2*(1-u)*(C.x-A.x)+2*u*(B.x-C.x);FTZ=2*(1-u)*(C.z-A.z)+2*u*(B.z-C.z)}
const PCH=new Map(),_pt=new V3(),_fb=new THREE.Box3();
function acRects(){const r=[];try{P.updateMatrixWorld(true);_fb.setFromObject(fus);r.push([_fb.min.x-2.3,_fb.max.x+2.3,_fb.min.z-2.3,_fb.max.z+2.3]);if(typeof engO!=='undefined')for(const e of engO){if(!e.g)continue;_fb.setFromObject(e.g);r.push([_fb.min.x-1.8,_fb.max.x+1.8,_fb.min.z-1.8,_fb.max.z+1.8])}}catch(_){}return r}
const inR=(a,q)=>a[0]>q[0]&&a[0]<q[1]&&a[1]>q[2]&&a[1]<q[3];
function detourPoly(pts,rs){const cr=q=>[[q[0]-.5,q[2]-.5],[q[0]-.5,q[3]+.5],[q[1]+.5,q[2]-.5],[q[1]+.5,q[3]+.5]],cl2=(a,b,q)=>!segHitR(a[0],a[1],b[0],b[1],q),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let it=0;it<80;it++){let fix=false;
  for(let i=0;i<pts.length-1&&!fix;i++){const a=pts[i],b=pts[i+1];
   for(const q of rs){if(inR(a,q)||inR(b,q)||!segHitR(a[0],a[1],b[0],b[1],q))continue;const C=cr(q);let best=null,bd=1e9;
    for(const c of C)if(cl2(a,c,q)&&cl2(c,b,q)){const d=D(a,c)+D(c,b);if(d<bd){bd=d;best=[c]}}
    if(!best)for(const c1 of C)for(const c2 of C)if(c1!==c2&&cl2(a,c1,q)&&cl2(c1,c2,q)&&cl2(c2,b,q)){const d=D(a,c1)+D(c1,c2)+D(c2,b);if(d<bd){bd=d;best=[c1,c2]}}
    if(best){pts.splice(i+1,0,...best);fix=true;break}}}
  if(!fix)break}return pts}
function foBez(o,A,C,B,t){obsScan();
 const key=[A.x,A.z,C.x,C.z,B.x,B.z,P.position.x,P.position.z,OBS.length].map(v=>v|0).join();let pc=PCH.get(key);
 if(!pc){const rs=acRects();for(const q of OBS)rs.push([q.x-q.hx-3.2,q.x+q.hx+3.2,q.z-q.hz-3.2,q.z+q.hz+3.2]);
  let pts=[];for(let i=0;i<=40;i++){foBez0(_pt,A,C,B,i/40);pts.push([_pt.x,_pt.z])}
  let hit=false;for(let i=0;i<40&&!hit;i++)for(const q of rs)if(!inR(pts[i],q)&&!inR(pts[i+1],q)&&segHitR(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],q)){hit=true;break}
  if(hit){pts=detourPoly(pts,rs);const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));pc={pts,cum}}else pc={plain:1};
  if(PCH.size>60)PCH.clear();PCH.set(key,pc)}
 if(pc.plain)return foBez0(o,A,C,B,t);
 const T=pc.cum[pc.cum.length-1],d=Math.max(0,Math.min(.999,t))*T;let j=1;while(j<pc.cum.length-1&&pc.cum[j]<d)j++;
 const a=pc.pts[j-1],b=pc.pts[j],f=(d-pc.cum[j-1])/Math.max(1e-6,pc.cum[j]-pc.cum[j-1]);
 o.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);FTX=b[0]-a[0];FTZ=b[1]-a[1]}
function foSteer(dt,rate,snap){const want=Math.atan2(-FTX,-FTZ),cur=FVG.rotation.y;FVG.rotation.y=snap?want:cur+Math.max(-rate*dt,Math.min(rate*dt,wrapA(want-cur)))}
function foPlan(){const T=ACT[ACI>>1]||ACT[0],R=FV1.set(1,0,0).applyQuaternion(P.quaternion),F=FV2.set(0,0,-1).applyQuaternion(P.quaternion);R.y=F.y=0;R.normalize();F.normalize();const pt=foPort(FV3);if(!pt)return 0;
 const lat=4.35*T.s+1.3*T.s*T.e+5.4,al=(pt.x-P.position.x)*F.x+(pt.z-P.position.z)*F.z,sp=new V3(P.position.x-R.x*lat+F.x*(al+.6),0,P.position.z-R.z*lat+F.z*(al+.6));
 FO.F=F.clone();FO.sp=sp;FO.s0=sp.clone().addScaledVector(F,-40).addScaledVector(R,-30);FO.c0=sp.clone().addScaledVector(F,-16);FO.s1=sp.clone().addScaledVector(F,18).addScaledVector(R,-36);FO.c1=sp.clone().addScaledVector(F,20);{const n=window.stnNear&&stnNear('fuel',sp);if(n){FO.s0=new V3(n.x,0,n.z);FO.s1=FO.s0}}return 1}
function foSum(){const o=FO;return '+'+Math.round(o.add).toLocaleString()+'kg ('+Math.round(st.fuel/FMAX*100)+'%)'+(CFG.free?' · 자유 비행은 무료':' · 연료비 -$'+o.cf.toLocaleString()+(o.cs?' · 서비스비 -$'+o.cs.toLocaleString():'')+' (잔액 $'+MONEY.toLocaleString()+')')}
function foStart(mode,z){const g=mode=='gate'?st.gate:null,i=mode=='gate'?g.i:z.i;
 FO={mode,z,g,i,ph:0,t:0,tg:Math.max(st.fuel,FMAX*FLIM/100),add:0,cf:0,cs:0,sa:0,hp:0,pr:fuelP(i),el:mode=='gate'?g.el:RW[i].el,vis:0,sn:0,sv:0,yaw:0,ol:mode=='gate'?new V3(1.5,1.6,.3):new V3(1.0,1.5,.05)};
 FVT.visible=mode=='gate';FVC.visible=mode!='gate';
 if(mode=='gate'){if(!CFG.free){const b=FSV_BASE(apD(i));MONEY-=b;LED.svc+=b;FO.cs+=b;sv()}if(!foPlan()){foClear();return}FO.vis=1;toast('연료차 호출 · 호출 서비스비 '+(CFG.free?'무료':'-$'+FO.cs.toLocaleString()),'g')}
 else{FQE.setFromQuaternion(P.quaternion,'YXZ');FO.yaw=Math.round(FQE.y/(Math.PI/2))*Math.PI/2;toast('연료 구역 도착 — 자동 정렬 중','g')}}
function foAbort(msg){if(!FO)return;if(FO.ph>=3)return;if(!FO.vis){foClear();FZarm=0;toast(msg,'w');return}FO.ph=3;FO.t=0;toast(msg,'w')}
function fsCall(){if(!st||st.dead||st.air||st.ej)return;if(FO){if(FO.ph==5)return window.disAll();return foAbort('연료 보급을 취소했어요')}
 if(!st.fsys)return toast('연료 시스템이 OFF예요 — J 키로 켜세요','w');if(st.pb)return toast('푸시백 중에는 보급할 수 없어요','w');
 if(st.gate)return foStart('gate');
 const p=P.position,z=FZ.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r);if(z&&st.v.length()<6)return foStart('zone',z);toast('게이트 정지선 안이나 연료 구역(주황 기둥)에서만 보급할 수 있어요','w')}

function foHose(t){const C=FCR;if(!FO||!FO.vis||!FVG.visible||!(FO.ph==1||FO.ph==2||FO.ph==3||FO.ph==5)){FHS.visible=false;FNZ.visible=false;ACD.fuel=0;if(C)C.w.visible=C.s.visible=false;return}
 FVG.updateMatrixWorld(true);const A=FVG.localToWorld(new V3().copy(FO.ol)),B=foPort(new V3());if(!B){FHS.visible=false;FNZ.visible=false;return}
 const c=fuelCrew(),o=FO,out=new V3(A.x-B.x,0,A.z-B.z).normalize();let rest=0;
 if(o.ph==2||o.ph==5){o.rt=(o.rt||0)+Math.min(.05,(t-(o.lt||t))/1000);rest=o.rt/4}else if(o.ph==3&&o.back>0)rest=o.back/3;o.lt=t;
 ACD.fuel=o.hp>.001||o.ph==1?1:0;crewLink(c.w,FHS,FNZ,c.s,A,B,o.el,o.hp,rest,.075,out);if(o.hp<=.001)c.w.visible=o.ph==1;
 if(!FNG){FNG=GL(0xfb923c,.8);FNZ.add(FNG)}const fl=FO.ph==2;FNG.visible=fl;if(fl)FNG.scale.setScalar(.7+.2*Math.sin(t*.012));FHM.emissive.setHex(fl?0xfb923c:0);FHM.emissiveIntensity=fl?.12+.08*Math.sin(t*.01):0}
function fuelOps(dt){
 if(!st||st.dead||st.ej||st.air){if(FO)foClear();return}
 const p=P.position,V=st.v,now=performance.now();
 if(FO&&!st.fsys&&FO.ph<3)foAbort('연료 시스템이 꺼져서 보급을 중단했어요');
 if(!FO){let z=null,near=0;for(const q of FZ){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<q.r)z=q;if(d<q.r+14)near=1}
  if(!near){FZarm=1;FZmsg=0}
  else if(z&&FZarm&&st.fsys&&!st.pb&&!st.gate&&V.length()<6&&st.thr<.3){if(st.fuel>=FMAX*FLIM/100-1){if(!FZmsg){FZmsg=1;toast('연료가 한도('+FLIM+'%) 이상이라 보급하지 않아요 — 연료 버튼에서 한도를 올려요','w')}}else foStart('zone',z)}
  if(window.fsUi&&now-FUt>250){FUt=now;fsUi()}return}
 const o=FO;o.t+=dt;
 if(o.mode=='zone'&&o.ph<3&&st.thr>.3)foAbort('추력을 올려서 연료 보급을 중단했어요');
 let aligned=1;
 if(o.mode=='zone'&&(o.ph<=3||o.ph==5)){V.x=V.z=0;const k=Math.min(1,dt*1.6);p.x+=(o.z.x-p.x)*k;p.z+=(o.z.z-p.z)*k;FQQ.setFromEuler(FQE.set(0,o.yaw,0,'YXZ'));P.quaternion.slerp(FQQ,k);aligned=Math.hypot(o.z.x-p.x,o.z.z-p.z)<.8&&P.quaternion.angleTo(FQQ)<.03}
 if(o.ph==0){
  if(!o.vis){if(aligned||o.t>7){if(!foPlan())return foClear();o.vis=1;o.t=0}}
  else{const D=o.mode=='gate'?Math.max(8,drvT(o)):6,a=Math.min(1,o.t/D),e=a*a*(3-2*a);foBez(FV1,o.s0,o.c0,o.sp,e);FVG.visible=true;FVG.position.set(FV1.x,o.el,FV1.z);foSteer(dt,3,!o.sn);o.sn=1;if(vehGuard(FVG,dt))o.t-=dt;else if(a>=1){o.ph=1;o.t=0}}}
 else if(o.ph==1){o.hp=Math.min(1,o.t/10);if(o.t>=10){o.ph=2;o.t=0;toast('호스 연결 — 연료 보급 시작 ('+(o.mode=='gate'?'연료차':'충전기')+' · $'+o.pr.toFixed(2)+'/kg)','g')}}
 else if(o.ph==2){const add=Math.min(Math.max(0,o.tg-st.fuel),(o.mode=='gate'?420:450)*dt);st.fuel+=add;o.add+=add;
  if(!CFG.free){st.fcA=(st.fcA||0)+add*o.pr;const c=Math.floor(st.fcA);if(c>0){st.fcA-=c;MONEY-=c;LED.fuel+=c;o.cf+=c}
   if(o.mode=='gate'){o.sa+=add*FSV_KG;const c2=Math.floor(o.sa);if(c2>0){o.sa-=c2;MONEY-=c2;LED.svc+=c2;o.cs+=c2}}
   o.sv+=dt;if(o.sv>1){o.sv=0;sv()}}
  if(st.fuel>=o.tg-.5){o.ph=5;o.t=0;toast('연료 보급 완료 · '+foSum()+' · 연결 유지 — "모든 연결 해제"로 분리','g');sv()}}
 else if(o.ph==5){o.hp=1;if(st.thr>.3&&(o.nt=(o.nt||0)-dt)<0){o.nt=4;toast('연료차가 연결돼 있어요 — "모든 연결 해제"를 먼저 누르세요','w')}}
 else if(o.ph==3){if(o.h0==null){o.h0=o.hp;o.back=o.hp>=1?3*cl(o.rt/4||0,0,1):0;o.t=0}if(o.back>0)o.back=Math.max(0,o.back-dt);else o.p3=(o.p3||0)+dt;o.hp=Math.max(0,o.h0-(o.p3||0)/7);if(o.hp<=0){o.ph=4;o.t=0;o.hp=0;FZarm=0}}
 else{const a=Math.min(1,o.t/Math.max(7,drvT({s0:o.s1,sp:o.sp}))),e=a*a*(3-2*a);foBez(FV1,o.sp,o.c1,o.s1,e);FVG.position.set(FV1.x,o.el,FV1.z);foSteer(dt,2.4,0);if(vehGuard(FVG,dt))o.t-=dt;else if(a>=1)foClear()}
 if(FBC)FBC.visible=Math.sin(now*.012)>0;
 foHose(now);
 if(window.fsUi&&now-FUt>250){FUt=now;fsUi()}}


// PAPI, 터미널
const PAPI=[];RW.forEach(rw=>{for(let i=0;i<4;i++){const pp=mesh(new THREE.BoxGeometry(3,1.5,2),new THREE.MeshBasicMaterial({color:i<2?0xffffff:0xff2222}),rw.x-rw.w/2-12-i*7,rw.el+1,rw.z+rw.len/2-300);S.add(pp);PAPI.push({m:pp,i,w:i<2,s:1})}
 const x=rw.x+(rw===RW[0]?1:-1)*105,sx=rw===RW[0]?1:-1;
 if(0){S.add(mesh(new THREE.BoxGeometry(36,18,240),mat(0xd5dbe0),x,rw.el+9,rw.z-220),mesh(new THREE.BoxGeometry(37,7,236),pm(0x12344d,100),x,rw.el+10,rw.z-220),
   mesh(new THREE.BoxGeometry(22,28,26),mat(0xc7ced4),x,rw.el+14,rw.z-330),mesh(new THREE.BoxGeometry(23,6,27),pm(0x12344d,100),x,rw.el+25,rw.z-330),
   mesh(new THREE.BoxGeometry(24,12,110),mat(0xcdd3d9),x,rw.el+6,rw.z-440),mesh(new THREE.BoxGeometry(70,.15,150),mat(0x3a3f45),x+sx*60,rw.el+.1,rw.z-220))}
 else{S.add(mesh(new THREE.BoxGeometry(16,7,64),mat(0xe2d9c8),x,rw.el+3.5,rw.z-220),mesh(new THREE.BoxGeometry(17,3,60),pm(0x12344d,100),x,rw.el+4,rw.z-220),mesh(new THREE.BoxGeometry(18,1,68),mat(0x8b3a2e),x,rw.el+7.5,rw.z-220),mesh(new THREE.BoxGeometry(60,.15,60),mat(0x4a4a44),x+sx*60,rw.el+.1,rw.z-220));
   const wx=rw.x-sx*(rw.w/2+40),wz=rw.z+rw.len/2-200,wc=mesh(new THREE.ConeGeometry(1,4.5,10,1,true),mat(0xff7a1a,{side:THREE.DoubleSide}),wx+2.2,rw.el+8.6,wz);wc.rotation.z=-Math.PI/2;
   S.add(mesh(new THREE.CylinderGeometry(.25,.25,9,6),mat(0xf1f5f9),wx,rw.el+4.5,wz),wc)}
 });
// 도시: 도로, 건물(인스턴스), 야간 창문
const cityM=[],blds=new Map();
{const tex=(wall,glass)=>{const c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=64;c.height=e.height=128;const g=c.getContext('2d'),k=e.getContext('2d');g.fillStyle=wall;g.fillRect(0,0,64,128);k.fillStyle='#000';k.fillRect(0,0,64,128);
  for(let y=4;y<124;y+=8)for(let x=4;x<60;x+=8){g.fillStyle=glass;g.fillRect(x,y,5,5);if(Math.random()<.4){k.fillStyle=Math.random()<.8?'#ffd27a':'#bfe0ff';k.fillRect(x,y,5,5)}}
  const t=[c,e].map(v=>{const q=new THREE.CanvasTexture(v);q.encoding=THREE.sRGBEncoding;q.anisotropy=MAXA;return q});const side=new THREE.MeshStandardMaterial({map:t[0],emissiveMap:t[1],emissive:0xffffff,emissiveIntensity:0,roughness:.5,metalness:.25});cityM.push(side);
  const roof=mat(0x6b6f73);return[side,side,roof,roof,side,side]};
 const kinds=[tex('#b9b2a6','#34495c'),tex('#8a5a48','#26333f'),tex('#5d7f9c','#a9d4ee'),tex('#d7dade','#40576b')],list=[[],[],[],[]],road=mat(0x33363b),line=mat(0xd8c34a);
 // 도시: 사각형 안에서 중심은 빽빽하고 가장자리는 들쭉날쭉한 유기적 모양(잡음), 공원·빈터, 가장자리는 낮은 주택가. 도로는 건물이 있는 구간만.
 CITY.forEach(([cx,cz,hx,hz],ci)=>{
  const sd=ci*7.31+(typeof SEED!=='undefined'?SEED:0)*.001,den=(x,z)=>{const e=Math.hypot((x-cx)/hx,(z-cz)/hz),n=nz(x*.0042+sd,z*.0042-sd)*.7+nz(x*.013-sd,z*.013+sd)*.3;return Math.max(0,1.14-e*(.74+.6*n)-(nz(x*.011+sd*2,z*.011-sd)>.8?.6:0))};
  for(let x=cx-hx;x<=cx+hx;x+=90){let a=1e9,b=-1e9;for(let z=cz-hz;z<=cz+hz;z+=45)if(den(x,z)>.1){a=Math.min(a,z);b=Math.max(b,z)}
   if(b>a)S.add(mesh(new THREE.BoxGeometry(14,.5,b-a+14),road,x,3.6,(a+b)/2),mesh(new THREE.BoxGeometry(.7,.52,b-a+14),line,x,3.62,(a+b)/2))}
  for(let z=cz-hz;z<=cz+hz;z+=90){let a=1e9,b=-1e9;for(let x=cx-hx;x<=cx+hx;x+=45)if(den(x,z)>.1){a=Math.min(a,x);b=Math.max(b,x)}
   if(b>a)S.add(mesh(new THREE.BoxGeometry(b-a+14,.48,14),road,(a+b)/2,3.6,z))}
  for(let x=cx-hx+45;x<cx+hx;x+=90)for(let z=cz-hz+45;z<cz+hz;z+=90){const core=Math.max(0,1-Math.hypot((x-cx-150)/hx,(z-cz)/hz));
   for(const dx of[-19,19])for(const dz of[-19,19]){const dd=den(x+dx,z+dz),y=terrain(x+dx,z+dz);if(y>12||y<2.5||Math.random()>Math.min(1,(dd-.06)/.4)||Math.random()<.05)continue;
    const low=dd<.42,w=low?rnd(12,22):rnd(18,30),d=low?rnd(12,22):rnd(18,30),h=low?rnd(5,12):rnd(9,24)+(Math.random()<core?rnd(25,130)*core:0),k=h>55?2+(Math.random()*2|0):(Math.random()*4|0);
    list[k].push([x+dx,y,z+dz,w,h,d]);const key=Math.floor((x+dx)/90)+','+Math.floor((z+dz)/90);if(!blds.has(key))blds.set(key,[]);blds.get(key).push([x+dx,y+h,z+dz,w/2,d/2])}}});
 const box=new THREE.BoxGeometry(1,1,1);box.translate(0,.5,0);const o=new THREE.Object3D();
 list.forEach((l,k)=>{const im=new THREE.InstancedMesh(box,kinds[k],l.length);l.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;S.add(im)})}
const hitCity=p=>(blds.get(Math.floor(p.x/90)+','+Math.floor(p.z/90))||[]).some(b=>p.y-2<b[1]&&Math.abs(p.x-b[0])<b[3]+3&&Math.abs(p.z-b[2])<b[4]+3);
/* ===== 도로 메시 + 자동차 ===== */
const CAR_R=2400,CG=[],CO=new THREE.Object3D();let carMesh=null,lampMesh=null,lampMat=null;
{const asph=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#3b3e43';g.fillRect(0,0,64,128);
  for(let i=0;i<500;i++){const v=40+Math.random()*40|0;g.fillStyle='rgba('+v+','+v+','+v+',.35)';g.fillRect(rnd(0,64),rnd(0,128),rnd(1,3),rnd(1,3))}
  g.fillStyle='#e8e8e8';g.fillRect(3,0,2,128);g.fillRect(59,0,2,128);g.fillStyle='#e0b92e';g.fillRect(31,0,2,64);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXA;t.encoding=THREE.sRGBEncoding;return t})(),
 rmat=new THREE.MeshStandardMaterial({map:asph,roughness:.92,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
 mkRun=P=>{const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,cum,L:cum[cum.length-1]}},
 ribbon=(r,ex=0,dy=.3)=>{const pos=[],uv=[],ix=[],n=r.P.length,hw=(r.P.w||11)/2+ex;
  for(let i=0;i<n;i++){const a=r.P[Math.max(0,i-1)],b=r.P[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*hw,nz2=dx/l*hw,p=r.P[i];
   for(const s of[-1,1]){const x=p[0]+nx*s,z=p[1]+nz2*s;pos.push(x,terrain(x,z)+dy,z);uv.push(s<0?0:1,r.cum[i]/16)}}
  for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const smat=new THREE.MeshStandardMaterial({color:0x6e6a5a,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 ROADS.forEach(P=>{const r=mkRun(P),m=new THREE.Group(),ra=new THREE.Mesh(ribbon(r),rmat),rb=new THREE.Mesh(ribbon(r,2.6,.2),smat);ra.receiveShadow=rb.receiveShadow=true;m.add(rb,ra);S.add(m);
  const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;let rad=0;P.forEach(p=>rad=Math.max(rad,Math.hypot(p[0]-cx,p[1]-cz)));
  CG.push({x:cx,z:cz,r:rad+20,m,runs:[r],cars:[],spd:[20,30],on:0})});
 {const pg=new THREE.CircleGeometry(15,28);pg.rotateX(-Math.PI/2);const pm=new THREE.MeshStandardMaterial({color:0x3b3e43,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});VIL.forEach(v=>{const o=mesh(pg,pm,v[0],terrain(v[0],v[1])+.34,v[1]);o.receiveShadow=true;S.add(o)})}
  CITY.forEach(([cx,cz,hx,hz])=>{const rs=[];for(let x=cx-hx;x<=cx+hx;x+=90)rs.push(mkRun([[x,cz-hz,3.86],[x,cz+hz,3.86]]));for(let z=cz-hz;z<=cz+hz;z+=90)rs.push(mkRun([[cx-hx,z,3.86],[cx+hx,z,3.86]]));
  CG.push({x:cx,z:cz,r:Math.hypot(hx,hz)+20,m:null,runs:rs,cars:[],spd:[8,14],on:0})});
 let CN=0;const PAL=[0xf2f2f2,0xf2f2f2,0x1a1a1c,0x9aa0a6,0xb8261a,0x1f4f9c,0x2d6b3f,0xd9a22b,0x5b5f66];
 for(const g of CG){const n=g.runs.length==1?Math.max(1,Math.round(g.runs[0].L/340)):26;
  for(let k=0;k<n&&CN<1600;k++){const r=g.runs[Math.floor(srng()*g.runs.length)];g.cars.push({r,s0:srng()*r.L,v:g.spd[0]+srng()*(g.spd[1]-g.spd[0]),d:srng()<.5?1:-1,id:CN++,vis:0,col:PAL[Math.floor(srng()*PAL.length)]})}}
 for(const g of CG){const by=new Map();for(const c of g.cars){c.v=(g.spd[0]+g.spd[1])/2;(by.get(c.r)||by.set(c.r,[]).get(c.r)).push(c)}
  for(const[r,a]of by)for(const d of[1,-1]){const b=a.filter(c=>c.d==d);b.forEach((c,i)=>{c.s0=(i+.5)/b.length*r.L})}}
 if(CN){const B=new THREE.BoxGeometry(1,1,1),K=[.02,.02,.02],
  carG=mg([{g:B,s:[1.9,.7,4.4],p:[0,.7,0],c:[1,1,1]},{g:B,s:[1.65,.55,2.3],p:[0,1.3,-.25],c:[.1,.13,.17]},
   {g:B,s:[.28,.6,.7],p:[-.9,.3,1.4],c:K},{g:B,s:[.28,.6,.7],p:[.9,.3,1.4],c:K},{g:B,s:[.28,.6,.7],p:[-.9,.3,-1.4],c:K},{g:B,s:[.28,.6,.7],p:[.9,.3,-1.4],c:K}]),
  lampG=mg([{g:B,s:[.4,.2,.1],p:[-.65,.78,2.2],c:[1,.96,.8]},{g:B,s:[.4,.2,.1],p:[.65,.78,2.2],c:[1,.96,.8]},{g:B,s:[.4,.2,.1],p:[-.65,.8,-2.2],c:[1,.05,.03]},{g:B,s:[.4,.2,.1],p:[.65,.8,-2.2],c:[1,.05,.03]}]);
  lampMat=new THREE.MeshBasicMaterial({vertexColors:true});
  carMesh=new THREE.InstancedMesh(carG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.55}),CN);lampMesh=new THREE.InstancedMesh(lampG,lampMat,CN);
  CO.position.set(0,-9999,0);CO.scale.setScalar(0);CO.updateMatrix();const cc=new THREE.Color();
  for(const g of CG)for(const c of g.cars){carMesh.setColorAt(c.id,cc.setHex(c.col));carMesh.setMatrixAt(c.id,CO.matrix);lampMesh.setMatrixAt(c.id,CO.matrix)}
  carMesh.instanceColor.needsUpdate=true;[carMesh,lampMesh].forEach(m=>{m.frustumCulled=false;S.add(m)})}}
// 도로변: 전신주 + 전선 + 가로수
{const B=new THREE.BoxGeometry(1,1,1),pg=mg([{g:B,s:[.35,9,.35],p:[0,4.5,0],c:[.33,.26,.2]},{g:B,s:[3.2,.2,.2],p:[0,8.4,0],c:[.28,.22,.17]},{g:B,s:[2.2,.18,.18],p:[0,7.5,0],c:[.28,.22,.17]}]),
 pm=new THREE.InstancedMesh(pg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),2600),tm=new THREE.InstancedMesh(TG.oak,TM,7000),o=new THREE.Object3D(),col=new THREE.Color(),wv=[];let np=0,nt=0;
 const bad=(x,z,m)=>inCity(x,z,m)||rwAt(x,z,m)||platAt(x,z,20);
 ROADS.forEach(P=>{const hw=(P.w||11)/2;let ap=0,at=0,prev=null;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,tx=dx/l,tz=dz/l;ap+=l;at+=l;
   if(ap>=60&&np<2600){ap=0;const off=hw+4.5,x=b[0]-tz*off,z=b[1]+tx*off,y=terrain(x,z);
    if(bad(x,z,40)||y<1.5){prev=null}else{o.position.set(x,y-.2,z);o.rotation.set(0,Math.atan2(-tx,-tz),0);o.scale.set(1,1,1);o.updateMatrix();pm.setMatrixAt(np++,o.matrix);
     const cur={x,z,y:y+8.4,lx:-tz,lz:tx};
     if(prev&&Math.hypot(x-prev.x,z-prev.z)<90)for(const s of[-1.4,0,1.4]){const x0=prev.x+prev.lx*s,z0=prev.z+prev.lz*s,x1=x+cur.lx*s,z1=z+cur.lz*s;wv.push(x0,prev.y,z0,(x0+x1)/2,(prev.y+cur.y)/2-.8,(z0+z1)/2,(x0+x1)/2,(prev.y+cur.y)/2-.8,(z0+z1)/2,x1,cur.y,z1)}
     prev=cur}}
   if(at>=11&&nt<7000){at=0;if(srng()<.3)continue;const sd=srng()<.5?-1:1,off=hw+7+srng()*10,x=b[0]-tz*off*sd,z=b[1]+tx*off*sd,y=terrain(x,z);if(bad(x,z,50)||y<2.5||y>60)continue;
    const th=7+srng()*7;o.position.set(x,y-.3,z);o.rotation.set(0,srng()*6.28,0);o.scale.set(th*.26,th*.72,th*.26);o.updateMatrix();tm.setMatrixAt(nt,o.matrix);col.setRGB(.85+srng()*.3,.85+srng()*.3,.85+srng()*.3);tm.setColorAt(nt++,col)}}});
 pm.count=np;tm.count=nt;[pm,tm].forEach(m=>{m.frustumCulled=false;m.castShadow=false;S.add(m)});pm.castShadow=true;
 if(wv.length){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(wv,3));const ls=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1b1b1d}));ls.frustumCulled=false;S.add(ls)}}
function hideCar(c){if(!c.vis)return;CO.position.set(0,-9999,0);CO.scale.setScalar(0);CO.updateMatrix();carMesh.setMatrixAt(c.id,CO.matrix);lampMesh.setMatrixAt(c.id,CO.matrix);c.vis=0}
function carsTick(t){if(!carMesh)return;const cp=C.position;let dirty=0;lampMat.color.setScalar(.35+.65*Math.min(1,NI*1.3));
 for(const g of CG){const gd=Math.hypot(cp.x-g.x,cp.z-g.z);if(g.m)g.m.visible=gd<g.r+13500;
  if(gd>g.r+CAR_R){if(g.on){g.on=0;for(const c of g.cars)hideCar(c);dirty=1}continue}
  g.on=1;dirty=1;
  for(const c of g.cars){const r=c.r,L=r.L,cum=r.cum;let s=(c.s0+c.v*t)%L;if(c.d<0)s=L-s;
   let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
   const a=r.P[lo],b=r.P[hi],seg=cum[hi]-cum[lo]||1,u=(s-cum[lo])/seg;let fx=(b[0]-a[0])/seg,fz=(b[1]-a[1])/seg;if(c.d<0){fx=-fx;fz=-fz}
   const x=a[0]+(b[0]-a[0])*u-fz*3,z=a[1]+(b[1]-a[1])*u+fx*3,dx=cp.x-x,dz=cp.z-z;
   if(dx*dx+dz*dz>CAR_R*CAR_R){hideCar(c);continue}
   CO.position.set(x,a[2]+(b[2]-a[2])*u+.05,z);CO.rotation.set(0,Math.atan2(fx,fz),0);CO.scale.setScalar(1);CO.updateMatrix();carMesh.setMatrixAt(c.id,CO.matrix);lampMesh.setMatrixAt(c.id,CO.matrix);c.vis=1}}
 if(dirty){carMesh.instanceMatrix.needsUpdate=true;lampMesh.instanceMatrix.needsUpdate=true}}

// 농촌: 논, 가정집, 정원수
{const rr=srng,B=new THREE.BoxGeometry(1,1,1);B.translate(0,.5,0);
 const ok=(x,z,m)=>{const y=terrain(x,z);return y>2.5&&y<4&&cityD(x,z)>m&&!rwAt(x,z,m+150)&&!platAt(x,z,m)&&(m>100||!onRoad(x,z,m))},
 mk=(g,m,N)=>{const im=new THREE.InstancedMesh(g,m,N);im.frustumCulled=false;im.receiveShadow=true;S.add(im);return im},
 o=new THREE.Object3D(),c=new THREE.Color(),PN=Math.round(7000*MAPSZ*MAPSZ),
 bd=mk(B,mat(0x7a8444,{roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),PN),rf=mk(B,mat(0xffffff,{roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),PN),wf=mk(B,mat(0x6d9bb8,{roughness:.07,metalness:.15,envMapIntensity:1.7,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),PN),
 RC=[0x5fa03a,0x79b246,0x9cc24f,0xc2c54e,0x4f9a45],seen=new Set();let nb=0,nr=0,nw=0;
 for(let i=0;i<90000*MAPSZ*MAPSZ&&nb<PN;i++){const x=Math.round((TOX+(rr()-.5)*TW)/70)*70,z=Math.round((TOZ+(rr()-.5)*TH)/52)*52,key=x+','+z;
  if(seen.has(key)||nz(x*.0016+3,z*.0016+8)<.52||!ok(x,z,40)||![[-1,-1],[1,-1],[-1,1],[1,1]].every(q=>{const y=terrain(x+q[0]*33,z+q[1]*24);return y>2.45&&y<4}))continue;
  seen.add(key);const y=terrain(x,z);
  o.rotation.set(0,0,0);o.position.set(x,y-.35,z);o.scale.set(66,.85,48);o.updateMatrix();bd.setMatrixAt(nb++,o.matrix);
  o.scale.set(61,1.1,43);o.updateMatrix();
  if(rr()<.3)wf.setMatrixAt(nw++,o.matrix);else{rf.setMatrixAt(nr,o.matrix);c.setHex(RC[rr()*5|0]);c.offsetHSL(0,0,(rr()-.5)*.06);rf.setColorAt(nr++,c)}}
 bd.count=nb;rf.count=nr;wf.count=nw;
 const HN=4600,TN=5200,hb=mk(B,mat(0xffffff,{roughness:.85,emissive:0x5a3a14,emissiveIntensity:0}),HN),rg=new THREE.ConeGeometry(.78,1,4);rg.rotateY(Math.PI/4);rg.translate(0,.5,0);
 const hr=mk(rg,mat(0xffffff,{roughness:.8}),HN),tr=mk(TG.oak,TM,TN);
 cityM.push(hb.material);
 const WL=[0xf1e7d0,0xe8e2d6,0xd9c9a8,0xf4f1ea,0xcfd8dc],RL=[0xa8432f,0x7a4a35,0x3f5f7a,0x5a5f66,0x8b3a2e];let nh=0,nt=0;
 const near=(x,z)=>seen.has(Math.round(x/70)*70+','+Math.round(z/52)*52),
  RH=new Map(),rd=(x,z)=>{let m=1e9;const a=Math.floor(x/60),b=Math.floor(z/60);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const L=RH.get(i+','+j);if(L)for(const p of L){const d=Math.hypot(p[0]-x,p[1]-z)-p[2]/2;if(d<m)m=d}}return m},
  hok=(x,z)=>{const y=terrain(x,z);return y>2.5&&y<4.2&&cityD(x,z)>40&&!rwAt(x,z,150)&&!platAt(x,z,40)&&!near(x,z)&&rd(x,z)>13};
 ROADS.forEach(P=>{for(let i=0;i<P.length;i++){const p=P[i],q=P[i+1]||p;for(const f of[0,.5]){const x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f,k=Math.floor(x/60)+','+Math.floor(z/60);if(!RH.has(k))RH.set(k,[]);RH.get(k).push([x,z,P.w||11])}}});
 const addH=(x,z,ry,w,d,h,rh)=>{if(nh>=HN)return 0;const y=terrain(x,z)-.25;o.rotation.set(0,ry,0);o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();hb.setMatrixAt(nh,o.matrix);c.setHex(WL[rr()*5|0]);hb.setColorAt(nh,c);
  o.position.set(x,y+h,z);o.scale.set(w*1.04,rh,d*1.04);o.updateMatrix();hr.setMatrixAt(nh,o.matrix);c.setHex(RL[rr()*5|0]);hr.setColorAt(nh,c);nh++;
  const key=Math.floor(x/90)+','+Math.floor(z/90);if(!blds.has(key))blds.set(key,[]);blds.get(key).push([x,y+h+rh*.4,z,Math.max(w,d)/2,Math.max(w,d)/2]);
  for(let q=0;q<2&&nt<TN;q++){const tx=x+(rr()-.5)*30,tz=z+(rr()-.5)*30,ty=terrain(tx,tz);if(ty<2.5||ty>4.2||near(tx,tz)||rd(tx,tz)<9||Math.hypot(tx-x,tz-z)<w*.7)continue;const th=6+rr()*6;o.rotation.set(0,rr()*6,0);o.position.set(tx,ty-.3,tz);o.scale.set(th*.2,th*.72,th*.2);o.updateMatrix();tr.setMatrixAt(nt,o.matrix);c.setRGB(.85+rr()*.3,.85+rr()*.3,.85+rr()*.3);tr.setColorAt(nt++,c)}
  return 1};
 VIL.forEach(v=>{const rad=v[2]?260:190,cap=v[2]?46:28;let cnt=0;
  for(const P of ROADS){let acc=1e3;for(let i=1;i<P.length&&cnt<cap;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;acc+=l;if(Math.hypot(b[0]-v[0],b[1]-v[1])>rad||acc<20+rr()*8)continue;acc=0;const tx=dx/l,tz=dz/l;
   for(const sd of[-1,1]){if(rr()<.25)continue;const off=(P.w||7)/2+14+rr()*8,x=b[0]-tz*off*sd,z=b[1]+tx*off*sd;if(!hok(x,z))continue;const d0=6+rr()*3.5,ry0=Math.atan2(-tz,tx);if(addH(x,z,ry0,7+rr()*4,d0,3+rr()*1.6,2.1+rr()*1.3))cnt++;const o2=off+d0+9+rr()*5,x2=b[0]-tz*o2*sd,z2=b[1]+tx*o2*sd;if(rr()<.5&&hok(x2,z2)&&addH(x2,z2,ry0,7+rr()*4,6+rr()*3.5,3+rr()*1.6,2.1+rr()*1.3))cnt++}}}
  for(let k=0;k<0;k++){const x=v[0]+(rr()-.5)*200,z=v[1]+(rr()-.5)*180;if(hok(x,z))addH(x,z,(rr()*4|0)*1.5708+(rr()-.5)*.3,7+rr()*4,6+rr()*3.5,3+rr()*1.6,2.1+rr()*1.3)}
  for(let k=0;k<8;k++){const an=rr()*6.28,x=v[0]+Math.cos(an)*30,z=v[1]+Math.sin(an)*30;if(hok(x,z)){addH(x,z,(rr()*4|0)*1.5708,15+rr()*6,10+rr()*3,5+rr()*2,3);break}}});
 hb.count=hr.count=nh;tr.count=nt}
// 야간 은은한 빛 번짐 (활주로·관제탑·승강장·도시·집)
const GLAP=GLP.length;
blds.forEach(a=>a.forEach(b=>{GLP.push(b[0],Math.max(3,b[1]*.55),b[2],1,.78+Math.random()*.1,.45+Math.random()*.15,Math.min(Math.max(b[3],b[4])*3.2+6,46))}));
const GLM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uA:{value:0},uS:{value:600},uM:{value:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.2,'rgba(255,255,255,.5)');gr.addColorStop(.55,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()}},
 vertexShader:'attribute float sz;attribute vec3 cl;varying vec3 vC;varying float vF;uniform float uS;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=-mv.z;vC=cl;vF=1.-smoothstep(5000.,13000.,d);gl_PointSize=clamp(sz*uS/max(d,1.),1.5,70.);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform sampler2D uM;uniform float uA;varying vec3 vC;varying float vF;void main(){float t=texture2D(uM,gl_PointCoord).a;gl_FragColor=vec4(vC,t*uA*vF);}'});
const GLO=(()=>{const n=GLP.length/7,ps=new Float32Array(n*3),cs=new Float32Array(n*3),sz=new Float32Array(n);for(let i=0;i<n;i++){ps.set(GLP.slice(i*7,i*7+3),i*3);cs.set(GLP.slice(i*7+3,i*7+6),i*3);sz[i]=GLP[i*7+6]}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('cl',new THREE.BufferAttribute(cs,3));g.setAttribute('sz',new THREE.BufferAttribute(sz,1));const o=new THREE.Points(g,GLM);o.frustumCulled=false;o.visible=false;S.add(o);return o})();
// 공항 등화는 낮에도 켜 둔다 (도시 불빛은 밤에만)
const GLMD=GLM.clone();GLMD.uniforms.uM.value=GLM.uniforms.uM.value;const GLD=(()=>{const g=new THREE.BufferGeometry(),n=GLAP/7,ps=GLO.geometry.attributes.position.array.slice(0,n*3),cs=GLO.geometry.attributes.cl.array.slice(0,n*3),sz=GLO.geometry.attributes.sz.array.slice(0,n).map(v=>v*.55);g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('cl',new THREE.BufferAttribute(cs,3));g.setAttribute('sz',new THREE.BufferAttribute(sz,1));const o=new THREE.Points(g,GLMD);o.frustumCulled=false;S.add(o);return o})();


// 구름 (스프라이트 기반 실사형 적운/층운/적란운 + 시간대별 색조)
{clouds=new THREE.Group();
 const cloudTex=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let i=0;i<36;i++){const a=rnd(0,6.283),rr=Math.pow(Math.random(),.7)*86,x=128+Math.cos(a)*rr*1.25,y=138+Math.sin(a)*rr*.55,rd=rnd(26,54)*(1-rr/200),gr=g.createRadialGradient(x,y,0,x,y,rd);
   gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.55,'rgba(255,255,255,.27)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,rd,0,7);g.fill()}
  g.globalCompositeOperation='source-atop';const lg=g.createLinearGradient(0,56,0,218);lg.addColorStop(0,'rgba(255,252,246,.55)');lg.addColorStop(.5,'rgba(235,240,248,0)');lg.addColorStop(1,'rgba(118,134,162,.78)');g.fillStyle=lg;g.fillRect(0,0,256,256);
  g.globalCompositeOperation='destination-out';const fg=g.createLinearGradient(0,188,0,238);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=fg;g.fillRect(0,188,256,68);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
 const CT=[0,1,2,3,4].map(cloudTex),CMs=[];
 CT.forEach(t=>[0,1,2].forEach(k=>{const m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,opacity:.93});m.userData={k};CMs.push(m)}));
 for(let n=0;n<150;n++){const kind=Math.random()<.6?0:Math.random()<.65?1:2,g=new THREE.Group(),cnt=kind==1?10:kind==2?24:16,W=kind==1?1100:kind==2?560:480,Hh=kind==1?70:kind==2?650:260;
  for(let i=0;i<cnt;i++){const u=rnd(-1,1),w=rnd(-1,1),rr=Math.min(1,u*u+w*w),yy=Math.pow(Math.random(),1.2)*Hh*(1-rr*.75),tier=yy>Hh*.62?2:yy>Hh*.28?1:0,
    s=(kind==1?rnd(220,380):rnd(150,330))*(kind==2?(1.15-yy/Hh*.55):1)*(1-rr*.35),sp=new THREE.Sprite(CMs[(i%5)*3+tier]);
   sp.position.set(u*W*.5,yy,w*W*.32);sp.scale.set(s*1.25,s*.95,1);g.add(sp)}
  g.position.set(rnd(-14000,15000),rnd(550,1900),rnd(-21000,9500));clouds.add(g)}
 cloudMats=CMs;S.add(clouds)}
const CTINT=[[[.7,.76,.86],[.93,.96,1],[1,1,1]],[[.5,.38,.45],[.96,.66,.55],[1,.86,.7]],[[.07,.09,.15],[.13,.17,.26],[.2,.25,.36]]];
function cloudTint(t){cloudMats.forEach(m=>{const c=CTINT[t][m.userData.k];m.color.setRGB(c[0],c[1],c[2])})}
cloudTint(0);
// 그림자(블롭)
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(0,0,0,.6)';g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=7;
 g.beginPath();g.ellipse(64,64,6,56,0,0,7);g.fill();g.beginPath();g.moveTo(64,46);g.lineTo(6,82);g.lineTo(8,92);g.lineTo(64,72);g.lineTo(120,92);g.lineTo(122,82);g.closePath();g.fill();
 g.beginPath();g.moveTo(64,100);g.lineTo(38,118);g.lineTo(40,122);g.lineTo(64,112);g.lineTo(88,122);g.lineTo(90,118);g.closePath();g.fill();
 const sg=new THREE.PlaneGeometry(1,1);sg.rotateX(-Math.PI/2);
 shadow=mesh(sg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,fog:false}));shadow.renderOrder=1;S.add(shadow)}

/* ===================== 파티클 ===================== */
const PT=[],ptex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
for(let i=0;i<1700;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ptex,transparent:true,depthWrite:false}));s.visible=false;S.add(s);PT.push({s,v:new V3(),life:0,max:1,sz:1,k:0,g:0,d:1})}
let pi=0;
// k: 0 연기, 1 불꽃, 2 소화제, 3 물
// 256px 절차적 텍스처: 연기(구름형)·화염·불꽃·섬광
const PX=(()=>{const mk=f=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');f(g);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;return t},
 blob=(g,x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,'+a+')');gr.addColorStop(.6,'rgba(255,255,255,'+a*.45+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()},
 edge=g=>{g.globalCompositeOperation='destination-in';const gr=g.createRadialGradient(128,128,40,128,128,126);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);g.globalCompositeOperation='source-over'},
 smoke=()=>mk(g=>{for(let i=0;i<26;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*66;blob(g,128+Math.cos(a)*d,128+Math.sin(a)*d,rnd(26,54),rnd(.25,.5))}edge(g)}),
 fire=()=>mk(g=>{for(let i=0;i<18;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*52;blob(g,128+Math.cos(a)*d,128+Math.sin(a)*d,rnd(24,48),rnd(.35,.7))}blob(g,128,128,70,.9);edge(g)}),
 soft=mk(g=>blob(g,128,128,126,1)),
 spark=mk(g=>{const gr=g.createRadialGradient(128,128,0,128,128,126);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.1,'rgba(255,255,255,.9)');gr.addColorStop(.35,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)}),
 flash=mk(g=>{blob(g,128,128,126,1);for(const ang of[0,1.5708]){g.save();g.translate(128,128);g.rotate(ang);const gr=g.createLinearGradient(-126,0,126,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(0,0,126,5,0,0,7);g.fill();g.restore()}}),
 S3=[smoke(),smoke(),smoke()],F3=[fire(),fire(),fire()];
 return[S3,F3,[soft],[soft],[flash],[spark],[S3[0],S3[1]],[soft]]})();
const SC0=new THREE.Color(0x1d1a18),SC1=new THREE.Color(0x8d8883),DC=new THREE.Color(0x9c8c72),FST=[[1,0xfff4c8],[.65,0xffa43a],[.35,0xe5420f],[0,0x3a1006]].map(s=>[s[0],new THREE.Color(s[1])]);
function fireCol(o,a){for(let i=0;i<3;i++){const A=FST[i],B=FST[i+1];if(a>=B[0]){o.copy(B[1]).lerp(A[1],(a-B[0])/(A[0]-B[0]));return}}o.copy(FST[3][1])}
function partLook(q,a,dt){const m=q.s.material,k=q.k,t=1-a;m.rotation+=q.sp*dt;
 if(k==0){q.s.scale.setScalar(q.sz*(.7+1.7*t));m.color.copy(SC0).lerp(SC1,Math.min(1,t*1.3));m.opacity=Math.min(1,t*9)*a*.62}
 else if(k==1){q.s.scale.setScalar(q.sz*(.55+.9*a));fireCol(m.color,a);m.opacity=Math.min(1,a*1.8)}
 else if(k==2){q.s.scale.setScalar(q.sz*(1.6-.6*a));m.color.setHex(0xffffff);m.opacity=a*.8}
 else if(k==3){q.s.scale.setScalar(q.sz);m.color.setHex(0xcfe8ff);m.opacity=a*.85}
 else if(k==4){q.s.scale.setScalar(q.sz*(.35+1.5*t));m.color.setHex(0xfff2d0);m.opacity=a*a}
 else if(k==5){q.s.scale.setScalar(q.sz*(.4+.6*a));m.color.setHex(a>.55?0xffe8a0:0xff6a20);m.opacity=Math.min(1,a*2)}
 else if(k==7){q.s.scale.setScalar(q.sz*(.8+.9*t));m.color.setHex(0xe8eef2);m.opacity=Math.min(1,t*6)*a*.07}
else{q.s.scale.setScalar(q.sz*(.8+1.6*t));m.color.copy(DC);m.opacity=a*.45}}
// k: 0 연기, 1 화염, 2 소화제, 3 물, 4 섬광, 5 불씨, 6 먼지
function em(p,v,life,sz,k,g){const q=PT[pi++%PT.length],m=q.s.material;q.s.visible=true;q.s.position.copy(p);q.v.copy(v);q.life=q.max=life;q.sz=sz;q.k=k;q.g=g||0;q.d=g?.2:k==1?1.5:k==3?.3:k==5?.25:k==4?0:.7;
 const L=PX[k]||PX[0];m.map=L[(Math.random()*L.length)|0];q.sp=rnd(-1.2,1.2);m.rotation=rnd(0,6.283);m.blending=(k==1||k==4||k==5)?THREE.AdditiveBlending:THREE.NormalBlending}
function puff(p,n){for(let k=0;k<n;k++){em(p,rv(14),rnd(.6,1.4),rnd(5,12),1);em(p,rv(7),rnd(2,4),rnd(8,16),0)}}
const SWV=[],RING=new THREE.RingGeometry(.75,1,28);let shake=0;
function _boomOld(p,sc,vb){
 snd.boom(sc);shake=Math.min(2.2,shake+.55*sc);fl.position.copy(p);fl.intensity=9*sc;
 const vv=vb?vb.clone().multiplyScalar(.3):new V3(),sz=Math.min(sc,1.8);
 for(let k=0;k<30*sc;k++)em(p.clone().add(rv(4*sc)),rv(34*sc).add(vv),rnd(.8,1.8),rnd(10,24)*sz,1);
 for(let k=0;k<24*sc;k++)em(p.clone().add(rv(4*sc)),rv(13*sc).add(vv),rnd(2.5,5),rnd(14,30)*sz,0);
 for(let k=0;k<18*sc;k++)em(p,rv(55*sc).add(vv),rnd(.8,1.8),rnd(2,4),1,16);
 const m=mesh(RING,new THREE.MeshBasicMaterial({color:0xffd180,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(p);m.lookAt(C.position);m.scale.setScalar(2*sc);S.add(m);SWV.push({m,life:.6,max:.6,sp:60*sc})}
function boom(p,sc,vb){
 snd.boom(sc);shake=Math.min(2.2,shake+.55*sc);fl.position.copy(p);fl.intensity=12*sc;
 const vv=vb?vb.clone().multiplyScalar(.3):new V3(),sz=Math.min(sc,1.8),Z=new V3();
 em(p,Z,.3,70*sc,4);em(p,Z,.55,38*sc,4);
 for(let k=0;k<38*sc;k++)em(p.clone().add(rv(3*sc)),rv(26*sc).add(vv),rnd(.7,1.7),rnd(12,26)*sz,1);
 for(let k=0;k<16*sc;k++)em(p.clone().add(rv(2*sc)),rv(9*sc).add(new V3(0,rnd(8,22)*sc,0)).add(vv),rnd(1,2.2),rnd(14,28)*sz,1);
 for(let k=0;k<22*sc;k++)em(p.clone().add(rv(4*sc)),rv(9*sc).add(new V3(0,rnd(10,26),0)).add(vv.clone().multiplyScalar(.3)),rnd(3,6.5),rnd(16,34)*sz,0);
 for(let k=0;k<12*sc;k++){const a=rnd(0,6.283),r=rnd(10,20)*sc;em(p.clone().add(new V3(0,rnd(8,16)*sc,0)),new V3(Math.cos(a)*r,rnd(2,8),Math.sin(a)*r),rnd(2.5,4.5),rnd(14,26)*sz,0)}
 for(let k=0;k<40*sc;k++)em(p,rv(60*sc).add(new V3(0,rnd(8,26)*sc,0)).add(vv),rnd(.8,2.2),rnd(1.6,3.6),5,18);
 const gh=Math.max(0,terrain(p.x,p.z));
 if(gh>.5&&p.y-gh<70){for(let k=0;k<18*sc;k++){const a=rnd(0,6.283),r=rnd(14,34)*sc;em(new V3(p.x,gh+1,p.z),new V3(Math.cos(a)*r,rnd(1,4),Math.sin(a)*r),rnd(1.6,3),rnd(12,22)*sz,6)}
  const gm=mesh(RING,new THREE.MeshBasicMaterial({color:0xffe0b0,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));gm.position.set(p.x,gh+.6,p.z);gm.rotation.x=-Math.PI/2;gm.scale.setScalar(3*sc);S.add(gm);SWV.push({m:gm,life:.9,max:.9,sp:48*sc,flat:1})}
 const m=mesh(RING,new THREE.MeshBasicMaterial({color:0xffd180,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(p);m.lookAt(C.position);m.scale.setScalar(2*sc);S.add(m);SWV.push({m,life:.6,max:.6,sp:60*sc})}
function splash(p,sc){for(let k=0;k<26*sc;k++){const a=rnd(0,6.283),h=rnd(6,22)*sc;em(new V3(p.x,.5,p.z),new V3(Math.cos(a)*h,rnd(18,46)*sc,Math.sin(a)*h),rnd(1.2,2.1),rnd(5,12)*sc,3,24)}}

/* ===================== 사운드 ===================== */
const snd={c:null,mute:false,la:0,
 init(){if(this.c){if(this.c.state=='suspended')this.c.resume();return}
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=this.c=new AC();
   this.mg=c.createGain();this.mg.gain.value=this.mute?0:.45;this.mg.connect(c.destination);
   const n=c.sampleRate*2,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let lo=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;d[i]=(lo+.04*w)/1.04;lo=d[i];d[i]*=2.8}
   const ns=c.createBufferSource();ns.buffer=b;ns.loop=true;this.nf=c.createBiquadFilter();this.nf.type='bandpass';this.nf.frequency.value=260;this.nf.Q.value=.7;
   this.eg=c.createGain();this.eg.gain.value=.001;ns.connect(this.nf);this.nf.connect(this.eg);this.eg.connect(this.mg);ns.start();
   this.to=c.createOscillator();this.to.type='sawtooth';this.to.frequency.value=180;const tf=c.createBiquadFilter();tf.type='lowpass';tf.frequency.value=900;
   this.tg=c.createGain();this.tg.gain.value=.001;this.to.connect(tf);tf.connect(this.tg);this.tg.connect(this.mg);this.to.start();this.ok=1}catch(e){}},
 setMute(m){this.mute=m;if(this.mg)this.mg.gain.setTargetAtTime(m?0:.45,this.c.currentTime,.04)},
 eng(thr,alive,kt,dead){if(!this.ok)return;const n=this.c.currentTime;
  if(dead||alive<=.01){this.eg.gain.setTargetAtTime(.001,n,.15);this.tg.gain.setTargetAtTime(.001,n,.15);return}
  const pw=(.12+thr*.88)*alive;this.eg.gain.setTargetAtTime(.08+pw*.42+Math.min(kt/350,.25)*.15,n,.08);this.nf.frequency.setTargetAtTime(180+thr*580,n,.08);
  this.to.frequency.setTargetAtTime(130+thr*390*(.7+.3*alive),n,.08);this.tg.gain.setTargetAtTime(.01+pw*.055,n,.08)},
 osc(type,f1,f2,dur,vol,lp){if(!this.ok||this.mute)return;const c=this.c,n=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),n+dur);
  g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);let x=o;if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);x=f}x.connect(g);g.connect(this.mg);o.start(n);o.stop(n+dur+.02)},
 boom(sc){if(!this.ok||this.mute)return;const c=this.c,n=c.currentTime,dur=Math.min(2.6,1+sc*.65);
  this.osc('triangle',110+sc*25,22,dur*.75,Math.min(1,.65*sc));
  const ns=c.createBufferSource();ns.buffer=this.nb;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1400*Math.min(1.5,sc),n);f.frequency.exponentialRampToValueAtTime(140,n+dur);
  const g=c.createGain();g.gain.setValueAtTime(Math.min(1.2,.85*sc),n);g.gain.exponentialRampToValueAtTime(.001,n+dur);ns.connect(f);f.connect(g);g.connect(this.mg);ns.start(n);ns.stop(n+dur)},
 touch(i){this.osc('sine',95,32,.24,.45*Math.min(1.3,i+.3));this.osc('sawtooth',1250,880,.15,.06)},
 gear(){this.osc('square',140,195,.45,.08,350)},
 click(){this.osc('square',900,450,.03,.06,350)},
 alarm(t){if(!this.ok||this.mute)return;const n=this.c.currentTime;if(n-this.la<.85)return;this.la=n;
  if(t=='stall')this.osc('sawtooth',520,390,.3,.09,1800);else this.osc('square',880,660,.3,.09,1800)}};


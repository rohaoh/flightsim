/* ===== 기체 모델 개선 =====
 1) 꼬리 로고가 꼬리(러더)를 따라가게: 로고 데칼이 수직꼬리(고정부)와 러더(가동부)에 걸쳐 있어 러더가 움직이면 로고가 떠 있었음
    → 로고를 힌지선(시위 0.68)에서 둘로 나눠 고정부/러더 힌지 그룹에 각각 붙임. 꼬리 파괴 시에도 함께 떨어져 나감.
 2) 정전기 방전봉(static discharger): 주날개·수평꼬리·수직꼬리 끝 뒷전
 3) 레이돔(기수 돔): 이음선 링 + 레이돔 도장 톤 구분
 모두 build() 직후 덧붙이는 방식 — 기존 기체 메시는 그대로. */
(function(){'use strict';
if(typeof build!=='function'||!window.THREE)return;
const V=new THREE.Vector3(),V2=new THREE.Vector3();
/* ---- 1) 꼬리 로고 분할 ---- */
function splitLogo(){if(typeof tailG==='undefined'||!tailG||typeof surf==='undefined')return 0;const rud=surf.find(s=>s.kind==='rud');if(!rud)return 0;const h=rud.h;let n=0;
 const logos=tailG.children.filter(o=>o.isMesh&&o.material&&o.material.map&&o.material.transparent&&o.material.polygonOffset&&o.geometry.attributes.position&&o.geometry.attributes.position.count===195);
 for(const lg of logos){const g=lg.geometry,P=g.attributes.position,U=g.attributes.uv,NC=15,NR=13,c0=.38,c1=.88,jh=(.68-c0)/(c1-c0)*14,jr=(.69-c0)/(c1-c0)*14;
  const mk=cols=>{const pos=[],uv=[],ix=[],w=cols.length;for(let i=0;i<NR;i++)for(const c of cols){const j0=Math.min(13,Math.floor(c)),t=c-j0,a=i*NC+j0,b=a+1;
    pos.push(P.getX(a)+(P.getX(b)-P.getX(a))*t,P.getY(a)+(P.getY(b)-P.getY(a))*t,P.getZ(a)+(P.getZ(b)-P.getZ(a))*t);uv.push(U.getX(a)+(U.getX(b)-U.getX(a))*t,U.getY(a)+(U.getY(b)-U.getY(a))*t)}
   for(let i=0;i<NR-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;ix.push(a,b,a+1,b,b+1,a+1)}
   const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();return q};
  const fixedCols=[];for(let j=0;j<=Math.floor(jh);j++)fixedCols.push(j);fixedCols.push(jh);
  const movCols=[jr];for(let j=Math.ceil(jr);j<=14;j++)movCols.push(j);
  const fm=new THREE.Mesh(mk(fixedCols),lg.material),mm=new THREE.Mesh(mk(movCols),lg.material);
  fm.position.copy(lg.position);fm.quaternion.copy(lg.quaternion);fm.scale.copy(lg.scale);fm.castShadow=mm.castShadow=lg.castShadow;fm.renderOrder=mm.renderOrder=lg.renderOrder;
  mm.position.copy(lg.position).sub(h.position);mm.quaternion.copy(lg.quaternion);mm.scale.copy(lg.scale);
  tailG.remove(lg);lg.geometry.dispose();tailG.add(fm);h.add(mm);n++}
 return n}
/* ---- 정점 헬퍼: 그룹의 모든 정점(기체 P 로컬 좌표) ---- */
function vertsIn(root){const out=[];P.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const a=o.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/1500));
  for(let i=0;i<a.count;i+=st){V.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);P.worldToLocal(V);out.push(V.x,V.y,V.z)}});return out}
const dMat=()=>new THREE.MeshStandardMaterial({color:0x1b1e21,roughness:.6,metalness:.3});
function rod(par,pLocal,len,r,m,dir){const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.5,r,len,6),m);o.userData.noBatch=1;
 V2.copy(pLocal);P.localToWorld(V2);par.worldToLocal(V2);o.position.copy(V2);
 const d=(dir||new THREE.Vector3(0,0,1)).clone();P.localToWorld(d.add(pLocal));par.worldToLocal(d);d.sub(o.position).normalize();
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);o.position.addScaledVector(d,len*.5);par.add(o);return o}
/* ---- 2) 정전기 방전봉 ---- */
function dischargers(){const m=dMat();let n=0;
 const onTip=(grp,side)=>{const vs=vertsIn(grp);if(!vs.length)return;let xT=0;for(let i=0;i<vs.length;i+=3)if(side*vs[i]>xT)xT=side*vs[i];if(xT<1)return;
  for(const off of[.12,.75,1.5]){const xs=xT-off;let bz=-1e9,by=0;for(let i=0;i<vs.length;i+=3){if(Math.abs(side*vs[i]-xs)<.25&&vs[i+2]>bz){bz=vs[i+2];by=vs[i+1]}}if(bz>-1e9){rod(grp,new THREE.Vector3(side*xs,by,bz-.03),.38,.014,m);n++}}};
 if(typeof wingG!=='undefined')wingG.forEach(w=>{if(!w)return;const vs=vertsIn(w);let sx=0;for(let i=0;i<vs.length;i+=3)sx+=vs[i];onTip(w,sx<0?-1:1)});
 if(typeof tailG!=='undefined'&&tailG){tailG.children.filter(o=>o.isGroup&&o.scale.x!==0&&Math.abs(o.rotation.z)>.05).forEach(h=>{const vs=vertsIn(h);let sx=0;for(let i=0;i<vs.length;i+=3)sx+=vs[i];onTip(h,sx<0?-1:1)});
  // 수직꼬리 끝
  const vs=vertsIn(tailG);let yT=-1e9;for(let i=1;i<vs.length;i+=3)if(vs[i]>yT)yT=vs[i];let bz=-1e9;for(let i=0;i<vs.length;i+=3)if(vs[i+1]>yT-.35&&Math.abs(vs[i])<.2&&vs[i+2]>bz)bz=vs[i+2];
  if(bz>-1e9){rod(tailG,new THREE.Vector3(0,yT-.12,bz-.02),.36,.014,m);n++}}
 return n}
/* ---- 3) 레이돔 ---- */
function radome(){if(typeof fus==='undefined'||!fus)return 0;const vs=vertsIn(fus);if(!vs.length)return 0;let zN=1e9;for(let i=2;i<vs.length;i+=3)if(vs[i]<zN)zN=vs[i];
 const zs=zN+1.05;let cy=0,cx=0,k=0;const ring=[];for(let i=0;i<vs.length;i+=3)if(Math.abs(vs[i+2]-zs)<.12){ring.push(i);cx+=vs[i];cy+=vs[i+1];k++}if(k<6)return 0;cx/=k;cy/=k;
 let r=0;for(const i of ring)r=Math.max(r,Math.hypot(vs[i]-cx,vs[i+1]-cy));if(r<.2)return 0;
 const m=new THREE.MeshStandardMaterial({color:0x8d949b,roughness:.45,metalness:.5}),t=new THREE.Mesh(new THREE.TorusGeometry(r*1.004,.012,6,56),m);t.userData.noBatch=1;
 V2.set(cx,cy,zs);P.localToWorld(V2);fus.worldToLocal(V2);t.position.copy(V2);
 const ax=new THREE.Vector3(0,0,1);P.localToWorld(ax.add(new THREE.Vector3(cx,cy,zs)));fus.worldToLocal(ax);ax.sub(t.position).normalize();t.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);fus.add(t);return 1}
const b0=build;
window.build=build=function(){const r=b0.apply(this,arguments);try{const a=splitLogo(),b=dischargers(),c=radome();if(window.MODEL_DEBUG)console.info('[MODEL] logo',a,'dischargers',b,'radome',c)}catch(e){console.warn('[MODEL]',e)}return r};
// 이미 만들어진 기체(메뉴 배경)에도 적용
try{if(typeof P!=='undefined'&&P&&!P.userData.m6){P.userData.m6=1;splitLogo();dischargers();radome()}}catch(e){console.warn('[MODEL] init',e)}
window.MODEL6={splitLogo,dischargers,radome};
})();

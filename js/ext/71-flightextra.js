/* ===== 비행 물리 보강 3종 =====
 1) 지면효과 쿠션: 날개폭의 절반(약 17m) 아래로 내려오면 양력이 최대 10% 늘어 착륙 플레어에서 기체가 살짝 뜬다(지금은 유도항력만 줄고 양력은 그대로).
 2) 엔진 정지 비대칭: 좌우 엔진 출력이 다르면 약한 쪽으로 롤(최대 약 .06rad/s)·요가 더 생긴다(지금은 요만 약하게 있었다). 방향타로 받아낼 수 있다.
 3) 측풍 지상 풍향계 효과: 지상 활주 중 옆바람이 있으면 기수가 바람 쪽으로 돌려 한다(15~80 속도에서). 방향타·조향으로 받아낸다.
 `?noflightextra` 로 끈다. */
(function(){'use strict';
if(/[?&]noflightextra/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,U=new THREE.Vector3(),Rr=new THREE.Vector3(),W=new THREE.Vector3(),E=new THREE.Euler(),Q=new THREE.Quaternion();
window.step=step=function(dt){
 s0(dt);
 if(!st||st.dead||!st.v||st.ej)return;
 const p=P.position,q=P.quaternion,v=st.v,gh=Math.max(0,terrain(p.x,p.z)),agl=p.y-gh-(st.gd>.8?HG:HB);
 if(st.air){
  U.set(0,1,0).applyQuaternion(q);
  const nz=window.PHYS&&isFinite(PHYS.nz)?Math.max(0,Math.min(2,PHYS.nz)):1;
  if(agl>.5&&agl<17&&!st.stall){const k=1-agl/17;v.addScaledVector(U,G*nz*.10*k*k*dt)}
  const d=(st.cut[0]||!st.wing[0]?0:st.n1[0])-(st.cut[1]||!st.wing[1]?0:st.n1[1]);
  if(Math.abs(d)>.05&&agl>4){const f=Math.min(1,(st.ias||0)/60);E.set(0,-d*.12*f*dt,-d*.06*f*dt);Q.setFromEuler(E);q.multiply(Q).normalize()}
 }else if(window.WX&&WX.vec&&st.roll!==undefined){
  const sp=Math.hypot(v.x,v.z);if(sp>15){
   Rr.set(1,0,0).applyQuaternion(q);
   const w=WX.vec(W,p,performance.now()/1000,0,1),cw=w.dot(Rr),f=sp<80?1:.5;
   q.multiply(Q.setFromEuler(E.set(0,cw*.004*Math.min(1,(sp-15)/25)*f*dt,0))).normalize()}}
};
})();

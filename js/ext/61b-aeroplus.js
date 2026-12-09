/* ===== 공력 보강: 실속 이후·옆미끄럼 저항 =====
 core step() 의 항력은 CD = 기본 + 유도항력(CL² 에 비례) + 장치 + 마하 로 계산되는데, CL 이 상한(2.3)에 걸리고 실속 뒤로 떨어지기 때문에
 받음각이 아주 커져도(깊은 실속, 기수를 든 채 하강) 항력이 거의 늘지 않아 비행기가 실제보다 훨씬 덜 감속한다.
 또 옆미끄럼(be)이 커져도 옆힘만 있고 항력은 늘지 않는다.
 → step() 뒤에 '평판 항력'을 더한다: 받음각 0.28rad(실속 직전)를 넘은 만큼 1.2·sin²(초과분), 옆미끄럼 0.08rad 를 넘은 만큼 0.9·sin²(초과분).
   평소 비행(받음각·옆미끄럼이 작은 때)에는 값이 0 이라 아무 변화가 없다. `?noaeroplus` 로 끈다. */
(function(){'use strict';
if(/[?&]noaeroplus/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,F=new THREE.Vector3(),U=new THREE.Vector3(),Rr=new THREE.Vector3();
window.step=step=function(dt){
 s0(dt);
 if(!st||st.dead||!st.air||!P)return;
 const v=st.v,sp=v.length();if(!(sp>20))return;
 const q=P.quaternion;F.set(0,0,-1).applyQuaternion(q);U.set(0,1,0).applyQuaternion(q);Rr.set(1,0,0).applyQuaternion(q);
 const vf=v.dot(F),vu=v.dot(U),vr=v.dot(Rr),al=Math.atan2(-vu,Math.max(vf,1)),be=Math.atan2(vr,Math.max(vf,1));
 const a1=Math.max(0,Math.abs(al)-.28),b1=Math.max(0,Math.abs(be)-.08);if(!a1&&!b1)return;
 const sa=Math.sin(Math.min(a1,1.2)),sb=Math.sin(Math.min(b1,1.2)),cdx=1.2*sa*sa+.9*sb*sb;
 const rho=1.225*Math.exp(-Math.max(P.position.y,0)/8500),m=(typeof EM!=='undefined'?EM:50000)+(st.fuel||0)+(st.pax|0)*95;
 const a=.5*rho*sp*sp*(typeof WA!=='undefined'?WA:125)*cdx/Math.max(m,1000);
 v.multiplyScalar(1-Math.min(.5,a*dt/sp))};
})();

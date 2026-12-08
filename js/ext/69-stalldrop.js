/* ===== 실속 때 날개 떨어짐 =====
 core 는 실속 중 좌우로 살짝 흔들리기만 해서(±0.1rad/s 정도) 실속에 들어가도 기체가 얌전했다.
 실제로는 한쪽 날개가 먼저 실속해 그쪽으로 급히 기울고, 기수가 옆으로 돌며 내려간다(기수 내림은 91-flightphys 의 피치 모델에 PHYS.bS 로 전달).
 - st.stall(받음각 0.3rad 초과, 속도 25 이상, 지상 8m 초과)이 이어지면 0.7초에 걸쳐 한쪽(실속마다 무작위)으로 롤·요가 커지고 기수가 내려간다.
 - 깊은 실속일수록(받음각 초과분) 세다. 롤 최대 1.0rad/s.
 - 실속에서 벗어나면(받음각이 내려가면) 힘이 0.5초 안에 사라진다. 회복법: 기수를 내려 받음각을 줄이고 출력을 올린다.
 - 지상·사망·날개 파손 상태에서는 쓰지 않는다. `?nostalldrop` 로 끈다. */
(function(){'use strict';
if(/[?&]nostalldrop/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,F=new THREE.Vector3(),U=new THREE.Vector3(),E=new THREE.Euler(),Q=new THREE.Quaternion();
let t=0,side=1,pst=null;const PH=()=>window.PHYS||(window.PHYS={});
window.step=step=function(dt){
 s0(dt);
 if(!st||st.dead){PH().bS=0;return}
 if(pst!==st){pst=st;t=0}
 if(!st.stall||!st.air||!st.wing[0]||!st.wing[1]){t=Math.max(0,t-dt*2);if(t<=0){PH().bS=0;return}}
 else{if(t<=0)side=Math.random()<.5?-1:1;t=Math.min(1.5,t+dt)}
 const v=st.v,sp=v.length();if(!(sp>25))return;
 const q=P.quaternion;F.set(0,0,-1).applyQuaternion(q);U.set(0,1,0).applyQuaternion(q);
 const al=Math.atan2(-v.dot(U),Math.max(v.dot(F),1)),depth=Math.max(0,al-.3),ramp=Math.min(1,t/.7)*(st.stall?1:Math.min(1,t/.5));
 const k=ramp*Math.min(1,.45+3*depth);
 PH().bS=-.3*k;E.set(0,.3*side*k*dt,1.0*side*k*dt);Q.setFromEuler(E);q.multiply(Q).normalize()};
})();

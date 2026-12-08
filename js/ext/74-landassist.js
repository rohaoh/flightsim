/* ===== 착륙 보조 =====
 일반 착륙·동체착륙·비상착륙 모두 '접지 직전 순간'이 너무 어려웠다(하강률·기울기·기수 각도를 한꺼번에 맞춰야 함).
 오토파일럿이 꺼진 상태로 지면 18m 안에 들어오면 다음을 도와 준다(기어 내림/올림 무관).
 - 하강률 완화: 목표 하강률을 높이에 비례(18m: 3.1m/s → 0m: 0.6m/s)로 두고, 그보다 빨리 내려가면 부드럽게 끌어올린다(내려가는 쪽으로는 절대 밀지 않는다).
 - 뜸 억제: 10m 아래에서 출력이 낮은(스로틀 40% 미만) 채 위로 떠오르면(플레어 때 기체가 뜨는 현상) 상승 속도를 부드럽게 눌러 준다. 이륙·복행(출력 높음)에는 쓰지 않는다.
 - 수평 보조: 10m 아래에서는 기울기를 천천히 0 으로 되돌린다.
 - 기수 보조: 4m 아래에서 기수가 수평보다 숙여져 있으면 천천히 들어 올린다(기수부터 접지 방지).
 지상·AP 접근·사망·엔진 파손으로 이미 추락 중일 때는 쓰지 않는다. 최초 1회 안내 문구. `?nolandassist` 로 끈다. */
(function(){'use strict';
if(/[?&]nolandassist/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,U=new THREE.Vector3(),F=new THREE.Vector3(),Rr=new THREE.Vector3(),E=new THREE.Euler(),Q=new THREE.Quaternion();
let told=0,pst=null;
window.step=step=function(dt){
 s0(dt);
 if(!st||st.dead||!st.air||st.ej||st.ditch||ap.on)return;
 if(pst!==st){pst=st;told=0}
 const p=P.position,v=st.v,gh=Math.max(0,terrain(p.x,p.z)),agl=p.y-gh-(st.gd>.8?HG:HB);
 if(!(agl>0&&agl<18)||st.ias*1.944<60)return;
 const want=-(.6+agl*.14);
 if(v.y<want){if(!told){told=1;try{toast('착륙 보조: 접지 직전 하강률을 부드럽게 줄여 준다','g')}catch(e){}}v.y+=(want-v.y)*Math.min(1,dt*1.2)}
 if(agl<10&&v.y>.2&&st.thr<.4)v.y-=v.y*Math.min(1,dt*1.6)*(1-agl/10);
 const q=P.quaternion;U.set(0,1,0).applyQuaternion(q);F.set(0,0,-1).applyQuaternion(q);Rr.set(1,0,0).applyQuaternion(q);
 let ex=0,ez=0;
 if(agl<10){const bk=Math.atan2(-Rr.y,U.y);if(Math.abs(bk)<.6)ez=bk*1.5*dt}
 if(agl<4){const pi=Math.asin(Math.max(-1,Math.min(1,F.y)));if(pi<.02)ex=(.04-pi)*1.5*dt}
 if(ex||ez){E.set(ex,0,ez);Q.setFromEuler(E);q.multiply(Q).normalize()}
};
})();

/* ===== 지면 효과 =====
 날개폭 정도 이내로 지면에 가까워지면 날개 아래 공기가 눌려 양력이 늘고 유도항력이 줄어든다. 착륙 플레어에서 기체가 '뜨는' 느낌(플로트)이 생기고, 너무 빨리 들어오면 활주로 위를 길게 떠 간다.
 - 전파고도 1.5m ~ 날개폭 정도(35m) 사이에서만 작용. 양력 +최대 7%(고도 3.5m 부근), 항력 최대 -약 2%/초 효과(속도 약간 유지).
 - 지상·조종 불능·사망 상태에서는 작용하지 않는다. 경사가 크면(>35도) 약해진다. `?noge` 로 끈다. */
(function(){'use strict';
if(/[?&]noge/.test(location.search)||typeof step!=='function'||typeof st==='undefined'||typeof P==='undefined')return;
const s0=step,B=35;
window.step=step=function(dt){
 s0(dt);
 try{
  if(!st||!st.air||st.dead||st.ditch||!st.v||(st.gd>.8&&st.sp===undefined&&0))return;
  const p=P.position,gh=Math.max(0,terrain(p.x,p.z)),agl=p.y-gh-(st.gd>.8?HG:HB);
  if(agl<1.5||agl>B)return;
  const x=1-agl/B,k=.09*x*x*Math.max(0,1-Math.abs(att().bk)/.6);
  st.v.y+=G*k*dt;
  st.v.multiplyScalar(1+k*.25*dt);
 }catch(e){}
};
})();

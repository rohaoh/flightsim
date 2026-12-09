/* ===== 젖은 활주로 =====
 비(약한 비~폭우·뇌우)가 내리면 활주로가 어두워지고 물웅덩이(거울처럼 매끈한 반사)가 생긴다. 비가 그치면 몇 분에 걸쳐 서서히 마른다.
 - 98-runway 의 활주로 셰이더가 읽는 공용 값 window.RWWET.value(0~1) 만 바꾼다. 재질·그리기 호출 변화 없음.
 - 젖음은 비 세기에 따라 약 25초 만에 차오르고, 마르는 데 약 5분. 비행 시작 직후에는 지금 날씨의 값으로 바로 맞춘다.
 - 젖은 활주로를 25m/s 이상으로 달리면 바퀴에서 물보라(기존 타이어 연기 입자 재사용)가 일어난다.
 `?nowetrwy` 로 끈다. */
(function(){'use strict';
if(/[?&]nowetrwy/.test(location.search))return;
const W=window.RWWET||(window.RWWET={value:0});let last=performance.now(),first=1;
setInterval(()=>{
 const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;
 if(typeof inMenu!=='undefined'&&inMenu)return;
 let tg=0;try{const h=window.WXP&&WXP.here();if(h&&h.T&&h.T.rain&&h.int>.05)tg=Math.min(1,.45+h.int*.8)}catch(e){}
 if(first){first=0;W.value=tg;return}
 W.value+=tg>W.value?(tg-W.value)*Math.min(1,dt/25):-Math.min(W.value,dt/300);
},500);
if(typeof step==='function'&&typeof tireSmoke==='function'){const s0=step;
 window.step=step=function(dt){s0(dt);
  try{if(W.value>.3&&st&&!st.air&&!st.dead&&st.v){const sp=Math.hypot(st.v.x,st.v.z);if(sp>25&&P.position.y<60&&rwAt(P.position.x,P.position.z,20)&&Math.random()<dt*9*W.value*Math.min(1,(sp-25)/40))tireSmoke(1,.6)}}catch(e){}}}
})();

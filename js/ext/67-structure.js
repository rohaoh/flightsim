/* ===== 과속 기체 파손 =====
 과하중(+3.75G / -1.5G)은 91-flightphys.js 가 이미 처리한다. 여기서는 빠져 있던 과속만 다룬다.
 - 지시대기속도 380kt 를 넘으면 응력이 쌓인다(넘은 정도 /80 per 초). 0.6 에서 경고, 1 이 되면 꼬리날개(떨림)가 먼저, 다음엔 날개가 떨어진다.
 - 한계 안으로 들어오면 천천히 줄어든다. 지상·사망 상태에서는 쌓이지 않는다. `?nostructure` 로 끈다. */
(function(){'use strict';
if(/[?&]nostructure/.test(location.search)||typeof step!=='function'||typeof killWing!=='function'||typeof killTail!=='function')return;
const s0=step;let sx=0,warnT=0,pst=null;
window.step=step=function(dt){
 s0(dt);
 if(st!==pst){pst=st;sx=0;warnT=0}
 if(!st||st.dead||!st.air||!P||P.position.y<30)return;
 const kt=(st.ias||0)*1.944;
 let r=0,why='';
 if(kt>380){r=(kt-380)/80;why='v'}
 if(r>0)sx+=r*dt;else sx=Math.max(0,sx-.25*dt);
 if(sx>=.6&&sx<1){const n=performance.now();if(n-warnT>6000){warnT=n;toast('과속! 기체 떨림 — 속도를 줄여','w');try{snd.alarm('warning')}catch(e){}}}
 if(sx>=1){sx=.45;
  if(st.tail)killTail();else killWing(st.wing[0]&&st.wing[1]?(Math.random()<.5?0:1):st.wing[0]?0:1)}
};
})();

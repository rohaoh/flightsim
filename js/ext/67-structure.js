/* ===== 기체 강도 한계: 과하중(G)과 과속 =====
 지금까지는 아무리 세게 당기거나 급강하해도 기체가 멀쩡했다(st.gT 는 계산만 하고 쓰지 않음, 과속은 경고 글자뿐).
 - 과하중: 양(+) 3.3G 초과 또는 음(-) 1.0G 미만이면 응력이 쌓인다. 한계를 넘은 정도가 클수록 빨리 쌓임.
 - 과속(깨끗한 형상 기준): 지시대기속도 380kt 초과이면 응력이 쌓인다.
 - 응력(0~1)이 0.6 에 닿으면 경고를 한 번 띄우고, 1 이 되면 파손: 과하중은 날개 한쪽, 과속은 꼬리날개(떨림)가 먼저 떨어진다.
 - 한계 안으로 들어오면 응력이 천천히 줄어든다. 지상·정지·사망 상태에서는 쌓이지 않는다.
 `?nostructure` 로 끈다. 기존 killWing/killTail 을 그대로 쓴다. */
(function(){'use strict';
if(/[?&]nostructure/.test(location.search)||typeof step!=='function'||typeof killWing!=='function'||typeof killTail!=='function')return;
const s0=step;let sx=0,warnT=0,pst=null;
window.step=step=function(dt){
 s0(dt);
 if(st!==pst){pst=st;sx=0;warnT=0}
 if(!st||st.dead||!st.air||!P||P.position.y<30)return;
 const kt=(st.ias||0)*1.944,g=st.gT||0;
 let r=0,why='';
 if(g>3.3){r=Math.max(r,(g-3.3)/.7*.7);why='g'}
 else if(g<-1){r=Math.max(r,(-1-g)/.5*.5);why='g'}
 if(kt>380){const o=(kt-380)/80;if(o>r){r=o;why='v'}}
 if(r>0)sx+=r*dt;else sx=Math.max(0,sx-.25*dt);
 if(sx>=.6&&sx<1){const n=performance.now();if(n-warnT>6000){warnT=n;toast(why=='v'?'과속! 기체 떨림 — 속도를 줄여':'과하중! 기체가 한계 — 조종간을 풀어','w');try{snd.alarm('warning')}catch(e){}}}
 if(sx>=1){sx=.45;
  if(why=='v'){if(st.tail)killTail();else killWing(Math.random()<.5?0:1)}
  else{const i=st.wing[0]&&st.wing[1]?(Math.random()<.5?0:1):st.wing[0]?0:1;if(st.wing[i])killWing(i)}}
};
})();

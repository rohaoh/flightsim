/* ===== 이륙 형상 경고 (TO CONFIG) =====
 이륙 추력(스로틀 85% 이상)을 넣었는데 형상이 맞지 않으면 경보음과 안내 문구로 알린다.
 - 플랩이 접혀 있음(이륙 플랩 1 이상 필요), 스포일러가 펴져 있음, 주차/브레이크가 걸려 있음, 트림이 한계 가까이(±35%), 연료 시스템 꺼짐.
 - 추력을 넣은 채 지상에서 움직이기 전(속도 3m/s 미만)과 활주 초기(30m/s 미만)에만 판정. 문구는 6초에 한 번. `?notoconfig` 로 끈다. */
(function(){'use strict';
if(/[?&]notoconfig/.test(location.search)||typeof step!=='function'||typeof st==='undefined')return;
const s0=step;let last=0,pst=null;
window.step=step=function(dt){
 s0(dt);
 try{
  if(!st||st.dead||st.air||st.rev||st.landed)return;
  if(st!==pst){pst=st;last=0}
  const sp=st.v?Math.hypot(st.v.x,st.v.z):0;
  if((st.thr||0)<.85||sp>30||(st.cut&&st.cut[0]&&st.cut[1]))return;
  const bad=[];
  if(!(st.flap>=1))bad.push('플랩');
  if(st.spl>0)bad.push('스포일러');
  if(st.brake&&sp<12)bad.push('브레이크');
  if(Math.abs(st.trim||0)>.35)bad.push('트림');
  if(!st.fsys)bad.push('연료');
  if(!bad.length)return;
  try{snd.alarm('warning')}catch(e){}
  const n=performance.now();if(n-last>6000){last=n;toast('TO CONFIG — '+bad.join(' · ')+' 확인','w')}
 }catch(e){}
};
})();

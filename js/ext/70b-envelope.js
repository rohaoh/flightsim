/* ===== 비행 한계(Vmo/Mmo) 현실화 =====
 - 제트: Vmo 340kt(지시), Mmo 0.82. 프롭: Vmo 250kt, Mmo 0.50. (window.VMO.kt / .mach 로 계기가 읽는다)
 - 한계를 넘으면 계속 경보(과속 딸깍음)·떨림. Vmo+50kt(설계 급강하 속도)를 4초 넘게 유지하면 꼬리가 구조 파손된다.
 - 제트는 마하 0.80 부터 조파 항력이 급격히 늘어(CD +3.1*(M-0.8)^2) 해수면에서 500kt 이상 나가던 최고속이 사라진다.
 - 오토파일럿 속도 목표는 Vmo-10kt / Mmo-0.02 와 '고도 10,000ft 아래 250kt' 로 제한한다. 수동 비행에서 250kt 를 넘기면 한 번 안내한다.
 `?noenvelope` 로 끈다. */
(function(){'use strict';
if(/[?&]noenvelope/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step;let wO=0,wA=0,oD=0,pst=null;
const V=window.VMO={kt:340,mach:.82,prop:0};
window.step=step=function(dt){
 const pre=st&&st.air&&!st.dead&&st.v&&!st.ditch&&!st.sinkW;
 s0(dt);
 if(st!==pst){pst=st;oD=0}
 if(!st||!st.air||st.dead||!st.v)return;
 const pr=typeof ENGS!=='undefined'&&ENGS.length>0&&ENGS.every(e=>e.kind==='prop');
 V.prop=pr?1:0;V.kt=pr?250:340;V.mach=pr?.5:.82;
 const p=P.position,y=Math.max(p.y,0),sp=st.v.length(),kt=(st.ias||0)*1.944,n=performance.now();
 const mach=sp/(340.3-.0045*Math.min(y,11000));
 // 조파 항력(제트)
 if(pre&&!pr&&mach>.8&&typeof WA!=='undefined'){
  const rho=1.225*Math.exp(-y/8500),dc=3.1*(mach-.8)*(mach-.8),m=EM+st.fuel+(st.pax|0)*95;
  st.v.multiplyScalar(Math.max(0,1-.5*rho*sp*WA*dc/m*dt))}
 // 한계 초과 경보
 const over=kt>V.kt+1||mach>V.mach+.005;
 if(over){
  if(typeof shake!=='undefined')shake=Math.max(shake,Math.min(.45,.06+Math.max(kt-V.kt,(mach-V.mach)*400)*.004));
  try{snd.alarm('warning')}catch(e){}
  if(n-wO>6000){wO=n;toast('과속 — Vmo '+V.kt+'kt / M'+V.mach.toFixed(2)+' 초과. 스로틀을 줄이고 스포일러로 감속','w')}}
 // 설계 급강하 속도 초과 -> 꼬리 파손
 if(kt>V.kt+50&&st.tail){oD+=dt;if(oD>4&&typeof killTail==='function'){oD=0;toast('구조 한계 초과 — 꼬리 날개가 떨어져 나갔다','w');killTail()}}else oD=Math.max(0,oD-dt*.5);
 // 오토파일럿 속도 제한 + 250kt 규정
 const low=y<3048;
 if(ap&&ap.on){const a=340.3-.0045*Math.min(y,11000),cap=Math.min((V.kt-10)/1.944,(V.mach-.02)*a*Math.sqrt(Math.exp(-y/8500)));
  let c=Math.min(cap,y<3048&&!st.landed?250/1.944:1e9);if(st.flap>0||st.gd>.1)c=1e9;
  if(ap.spdT>c&&!ap.appr)ap.spdT=Math.max(c,60)}
 else if(low&&kt>262&&!pr&&st.fp<.5&&p.y>152&&n-wA>45000){wA=n;toast('고도 10,000ft 아래는 지시 250kt 이하로 비행하세요','w')}
};
})();

/* ===== 고속 비행 보강: 마하 떨림·턱, 플랩·기어 속도 한계 경고 =====
 - 마하 0.86 을 넘으면 기체가 떨리고(버페팅), 0.87 부터는 기수가 서서히 내려간다(마하 턱). 마하가 높을수록 세다.
   기수를 당겨 받아내거나 속도를 줄이면 된다. 경고 문구는 한 번 띄운다.
 - 플랩이 내려가 있는데 230kt 초과, 기어가 내려가 있는데 270kt 초과이면 경고(8초에 한 번). 파손은 시키지 않는다.
 지상·사망·정지 상태에서는 동작하지 않는다. `?nohighspeed` 로 끈다. */
(function(){'use strict';
if(/[?&]nohighspeed/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,E=new THREE.Euler(),Q=new THREE.Quaternion();let wM=0,wF=0,wG=0;
window.step=step=function(dt){
 s0(dt);
 if(!st||st.dead||!st.air||!st.v)return;
 const p=P.position,sp=st.v.length(),kt=(st.ias||0)*1.944,n=performance.now();
 const mach=sp/(340.3-.0045*Math.min(Math.max(p.y,0),11000));
 if(mach>.86){
  const o=Math.min(.12,mach-.86);
  if(typeof shake!=='undefined')shake=Math.max(shake,Math.min(.5,o*5));
  if(mach>.87){E.set(-Math.min(.5,(mach-.87)*6)*dt,0,0);Q.setFromEuler(E);P.quaternion.multiply(Q).normalize()}
  if(n-wM>8000){wM=n;toast('마하 한계 근접 — 기체 떨림, 속도를 줄여','w')}}
 if(st.fp>.5&&kt>230&&n-wF>8000){wF=n;toast('플랩 속도 초과 — 속도를 줄이거나 플랩을 올려','w')}
 if(st.gd>.1&&kt>270&&n-wG>8000){wG=n;toast('기어 속도 초과 — 속도를 줄여','w')}
};
})();

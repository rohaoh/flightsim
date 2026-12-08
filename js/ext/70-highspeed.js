/* ===== 고속 비행 보강: 마하 떨림·턱, 플랩·기어 속도 한계 경고 =====
 - 마하 0.86 을 넘으면 기체가 떨리고(버페팅), 0.87 부터는 기수가 서서히 내려간다(마하 턱). 마하가 높을수록 세다.
   기수를 당겨 받아내거나 속도를 줄이면 된다. 경고 문구는 한 번 띄운다.
 - 플랩이 내려가 있는데 230kt 초과, 기어가 내려가 있는데 270kt 초과이면 경고(8초에 한 번). 260kt 초과가 4초 이어지면 플랩이 파손돼(올려지고 이후 사용 불가) 착륙 속도가 올라간다. 기어를 내린 채 300kt 를 넘으면 기어 도어 저항으로 감속이 커진다.
 지상·사망·정지 상태에서는 동작하지 않는다. `?nohighspeed` 로 끈다. */
(function(){'use strict';
if(/[?&]nohighspeed/.test(location.search)||typeof step!=='function'||typeof P==='undefined')return;
const s0=step,E=new THREE.Euler(),Q=new THREE.Quaternion();let wM=0,wF=0,wG=0,oF=0,oG=0,pst=null;
window.step=step=function(dt){
 s0(dt);
 if(st!==pst){pst=st;oF=oG=0}
 const PH=window.PHYS||(window.PHYS={});if(!st||st.dead||!st.air||!st.v){PH.bM=0;return}
 const p=P.position,sp=st.v.length(),kt=(st.ias||0)*1.944,n=performance.now();
 const mach=sp/(340.3-.0045*Math.min(Math.max(p.y,0),11000));
 PH.bM=0;
 if(mach>.86){
  const o=Math.min(.12,mach-.86);
  if(typeof shake!=='undefined')shake=Math.max(shake,Math.min(.5,o*5));
  PH.bM=mach>.87?-Math.min(.6,(mach-.87)*8):0;
  if(n-wM>8000){wM=n;toast('마하 한계 근접 — 기체 떨림, 속도를 줄여','w')}}
 if(st.fp>.5&&kt>260&&!st.flapBad){oF+=dt;if(oF>4){st.flapBad=1;st.flap=0;toast('플랩 파손 — 과속으로 플랩이 손상됐다. 더 이상 쓸 수 없다','w');try{snd.alarm('warning')}catch(e){}}}else oF=Math.max(0,oF-dt);
 if(st.gd>.1&&kt>300){oG+=dt;st.v.multiplyScalar(1-Math.min(.03,.0006*(kt-300))*dt*10)}else oG=0;
 if(st.fp>.5&&kt>230&&n-wF>8000){wF=n;toast('플랩 속도 초과 — 속도를 줄이거나 플랩을 올려','w')}
 if(st.gd>.1&&kt>270&&n-wG>8000){wG=n;toast('기어 속도 초과 — 속도를 줄여','w')}
};
const f0=window.flap;if(typeof f0==='function')window.flap=flap=function(){if(st&&st.flapBad){toast('플랩 파손 — 사용 불가','w');return}return f0.apply(this,arguments)};
})();

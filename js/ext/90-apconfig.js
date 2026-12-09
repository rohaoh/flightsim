/* ===== LNAV 기체 형상 자동 관리 =====
 LNAV(경로 자동 추적) 중에는 AP 가 고도·방향·속도만 맡고 기어·플랩은 손대지 않아서, 이륙 뒤 기어를 안 올리면 계속 느리고
 플랩 1 인 채 가속하면 플랩 과속(260kt)으로 플랩이 부서졌다. 접근 때도 직접 속도를 줄이고 플랩·기어를 내려야 했다.
 LNAV 가 켜져 있을 때만(손으로 나는 중에는 건드리지 않음):
 - 이륙 후: 지상 60m 이상 + 상승 중이면 기어 올림, 고도 150m 이상 + 속도 165kt 이상이면 플랩을 한 단계씩 수납.
 - 도착 활주로 앞 26km 안(중심선 6km 이내): 속도 상한을 단계적으로(17km 220kt, 12km 194kt, 8km 175kt) 줄이고,
   플랩 1(17km·225kt 이하) → 플랩 2(12km·195kt 이하) → 기어 내림(9.5km·210kt 이하). 플랩 3 은 ILS 포착(appr)이 그대로 맡는다.
 `?noapconfig` 로 끈다. */
(function(){'use strict';
if(/[?&]noapconfig/.test(location.search)||typeof window.lnav!=='function'||typeof ils!=='function')return;
const l0=window.lnav;let tF=0,tG=0,told={};
const say=(k,m)=>{if(told[k]===st)return;told[k]=st;try{toast(m,'g')}catch(e){}};
function cfg(p){
 if(!st.air||st.dead||st.ej||CFG.free)return;
 const now=performance.now(),kt=st.ias*1.944,agl=p.y-Math.max(0,terrain(p.x,p.z))-HG,q=ils(),fin=q.d>0&&q.d<26000&&Math.abs(q.x)<6000;
 if(!fin){
  if(st.gt&&agl>60&&st.v.y>1&&now>tG){st.gt=0;tG=now+2000;try{snd.gear()}catch(e){}say('gu','LNAV: 기어 올림')}
  if(st.flap>0&&agl>150&&kt>165&&now>tF){st.flap--;tF=now+2500;say('fu','LNAV: 플랩 수납')}
  return}
 const d=q.d,cap=d>19000?0:d>16000?113:d>11000?100:d>7000?90:0;
 if(cap)ap.cap=ap.cap?Math.min(ap.cap,cap):cap;
 if(ap.appr)return;
 if(d<17000&&kt<225&&st.flap<1&&now>tF){st.flap=1;tF=now+2500;say('f1','LNAV: 플랩 1')}
 if(d<12000&&kt<195&&st.flap<2&&now>tF){st.flap=2;tF=now+2500;say('f2','LNAV: 플랩 2')}
 if(d<9500&&kt<210&&!st.gt&&now>tG){st.gt=1;tG=now+2000;try{snd.gear()}catch(e){}say('gd','LNAV: 기어 내림')}
}
window.lnav=function(p,at){const r=l0.apply(this,arguments);try{cfg(p)}catch(e){}return r};
})();

/* ===== 오토브레이크 + 자동 지상 스포일러 =====
 Q 키(또는 화면 오른쪽 아래 표시 클릭)로 OFF -> 1 -> 2 -> 3 -> MAX 순환. 지상(활주로·유도로)에서만 바꿀 수 있고 착륙 전에 미리 걸어 둔다.
 - 접지 후(스로틀 아이들, 바퀴가 땅에 닿음) 스포일러를 자동으로 최대로 펴고, 목표 감속도(1: 1.6 / 2: 2.6 / 3: 3.6 m/s^2, MAX: 최대)를 유지하도록 브레이크를 자동으로 밟는다.
 - 조종사가 브레이크(B)를 누르거나 스로틀을 올리면(역추진 제외 50% 이상) 해제. 속도가 3m/s 아래로 내려가면 정지 후 해제.
 `?noautobrake` 로 끈다. */
(function(){'use strict';
if(/[?&]noautobrake/.test(location.search)||typeof step!=='function'||typeof st==='undefined')return;
const LV=['OFF','1','2','3','MAX'],TG=[0,1.6,2.6,3.6,99];
let lv=0,act=0,pst=null,spd0=0,t0=0,dec=0,sp0=0;
const el=document.createElement('div');el.style.cssText='position:fixed;right:12px;bottom:56px;z-index:30;padding:3px 9px;border-radius:6px;font:600 12px system-ui;background:rgba(10,20,30,.65);color:#9fb3c8;border:1px solid rgba(255,255,255,.18);cursor:pointer;display:none;user-select:none';
document.body.appendChild(el);
function ui(){const m=typeof inMenu!=='undefined'&&inMenu;el.style.display=!m&&st&&!st.dead?'block':'none';el.textContent='AUTO BRK '+LV[lv]+(act?' *':'');el.style.color=act?'#3ddc84':lv?'#ffd24a':'#9fb3c8'}
function cyc(){if(!st||st.dead)return;if(st.air&&st.gd<.5)return toast('오토브레이크는 착륙 전에 설정해요','w');lv=(lv+1)%5;act=0;toast('오토브레이크 '+LV[lv]);ui()}
el.onclick=cyc;
addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))cyc()});
const s0=step;
if(typeof brk==='function'){const b0=brk;window.brk=brk=function(){if(act||lv){lv=0;act=0;ui()}return b0.apply(this,arguments)}}
window.step=step=function(dt){
 s0(dt);
 try{
 if(!st||st.dead){return}
 if(st!==pst){pst=st;lv=0;act=0;dec=0}
 const on=!st.air&&st.gd>.5,sp=st.v?Math.hypot(st.v.x,st.v.z):0;
 if(!on){if(st.air&&act){act=0}sp0=sp;dec=0;ui();return}
 if(lv&&!act&&st.landed&&sp>12&&st.thr<.3)act=1; // 접지 판정: 착륙 기록이 생기고 아이들
 if(act){
  const th=st.thr||0;
  if(sp<3||(th>.5&&!st.rev)){if(th>.5)st.brake=0;act=0;lv=0;ui();return}
  st.spl=3;
  dec+=((sp0-sp)/Math.max(dt,.001)-dec)*Math.min(1,dt*3);
  if(lv===4)st.brake=1;
  else{const want=TG[lv];if(dec<want-.25)st.brake=1;else if(dec>want+.25)st.brake=0}
 }
 sp0=sp;ui()
 }catch(e){}
};
setInterval(ui,500);
})();

/* ===== 조종석 PFD 디테일 추가 =====
 drawPFD3 가 그린 뒤 같은 캔버스(660x315 논리 좌표) 위에 실제 여객기 PFD 요소를 덧그린다.
 - 속도 테이프: 최대 속도(Vmo) 빨강-검정 띠, 저속 경고(실속 여유) 호박색/빨강 띠, 속도 추세 화살표(10초 뒤 예상), V1/VR 표식(지상·이륙 직후)
 - 속도 아래: 마하수(0.4 이상), 대지속도 GS
 - 선택 속도(자홍)·선택 고도(청록) 작은 상자(테이프 위쪽), 고도 테이프 아래 기압 설정(STD / QNH 1013)
 `?nopfdplus` 로 끈다. */
(function(){'use strict';
if(/[?&]nopfdplus/.test(location.search)||typeof drawPFD3!=='function'||typeof st==='undefined')return;
const d0=drawPFD3;let pk=null,pt=0,trend=0;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
window.drawPFD3=drawPFD3=function(g){d0(g);
 try{
  if(typeof ap==='undefined'||st.dead)return;
  const kt=Math.max(0,st.ias*1.944),now=performance.now()/1000;
  if(pk!==null&&now>pt){const dt=now-pt;if(dt<.5)trend+=((kt-pk)/dt*10-trend)*Math.min(1,dt*1.2)}
  pk=kt;pt=now;
  const sy=v=>128-(v-kt)*2.6,agl=P.position.y-Math.max(0,typeof terrain==='function'?terrain(P.position.x,P.position.z):0);
  g.save();g.beginPath();g.rect(0,26,120,204);g.clip();
  // Vmo 띠(빨강-검정 사선)
  const VM=window.VMO&&window.VMO.kt||340,yv=sy(VM);
  if(yv>26){const y1=Math.min(yv,230);g.fillStyle='#d11';g.fillRect(85,26,7,y1-26);g.fillStyle='#111';for(let y=26;y<y1;y+=8)g.fillRect(85,y,7,4)}
  // 저속 띠: 실속 속도(현재 형상)의 1.1배 아래 호박색, 실속 속도 아래 빨강
  if(window.CALL){const vs=window.CALL.vr()/1.13;if(vs>20){const ya=sy(vs*1.12),yr=sy(vs);if(ya<230){g.fillStyle='#ffb020';g.fillRect(85,Math.max(26,ya),7,230-Math.max(26,ya))}
   if(yr<230){g.fillStyle='#d11';g.fillRect(85,Math.max(26,yr),7,230-Math.max(26,yr))}}}
  // V1 / VR 표식(지상 활주 또는 이륙 직후 저고도)
  if(window.CALL&&(!st.air||agl<450)&&kt<260){for(const[v,t]of[[window.CALL.v1(),'V1'],[window.CALL.vr(),'VR']]){const y=sy(v);if(y>30&&y<226){g.strokeStyle='#38e8ff';g.lineWidth=2;g.beginPath();g.moveTo(80,y);g.lineTo(92,y);g.stroke();g.fillStyle='#38e8ff';g.font='bold 12px monospace';g.textAlign='left';g.fillText(t,96,y+4)}}}
  // 속도 추세 화살표
  if(Math.abs(trend)>2){const ty=cl(sy(kt+cl(trend,-40,40)),28,228);g.strokeStyle='#3dff90';g.fillStyle='#3dff90';g.lineWidth=2.5;g.beginPath();g.moveTo(78,128);g.lineTo(78,ty);g.stroke();const dir=ty<128?1:-1;g.beginPath();g.moveTo(78,ty);g.lineTo(72,ty+dir*8);g.lineTo(84,ty+dir*8);g.closePath();g.fill()}
  g.restore();
  // 선택 속도 상자(테이프 위)
  g.font='bold 14px monospace';g.textAlign='right';
  g.fillStyle='#000';g.fillRect(0,26,56,17);g.fillStyle='#ff4fd8';g.fillText(Math.round(ap.spdT*1.944),52,40);
  g.fillStyle='#000';g.fillRect(586,26,74,17);g.fillStyle='#38e8ff';g.fillText(Math.round(ap.altT*3.281/100)*100,654,40);
  // 마하·대지속도
  const sp=Math.hypot(st.v.x,st.v.y,st.v.z),mach=sp/(340.3-.0045*Math.min(Math.max(P.position.y,0),11000));
  g.textAlign='left';g.font='bold 14px monospace';
  if(mach>.4){g.fillStyle='#3dff90';g.fillText('M '+mach.toFixed(2).replace(/^0/,''),6,244)}
  g.fillStyle='#fff';g.font='bold 12px monospace';g.fillText('GS '+Math.round(Math.hypot(st.v.x,st.v.z)*1.944),6,258);
  // 기압 설정
  g.textAlign='center';g.fillStyle='#38e8ff';g.font='bold 14px monospace';g.fillText(P.position.y*3.281>5000?'STD':'QNH 1013',614,262);
 }catch(e){}};
})();

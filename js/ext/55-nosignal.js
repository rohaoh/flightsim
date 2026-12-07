/* 기체가 파괴(st.dead)되면 PFD 에 NO SIGNAL 표시.
   기존 drawPFD(HUD 계기)·drawPFD3(조종석 3D 계기)를 감싸서, 파괴 상태에서는 원래 그리기 대신 신호 없음 화면을 그린다.
   ?nonosignal 로 끔. */
(function(){
if(/[?&]nonosignal/.test(location.search))return;
function nosig(g,w,h){g.save();g.shadowBlur=0;g.globalAlpha=1;g.fillStyle='#030507';g.fillRect(0,0,w,h);
 // 약한 주사선 + 깜빡이는 글자(0.9초 주기)
 g.fillStyle='rgba(120,150,170,.05)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);
 const on=(performance.now()%1800)<1300;g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=on?'#9fb4c2':'#3a4650';g.font='600 '+Math.round(h*.13)+'px system-ui,sans-serif';g.fillText('-  NO SIGNAL  -',w/2,h/2);
 g.fillStyle='#55626c';g.font='500 '+Math.round(h*.055)+'px system-ui,sans-serif';g.fillText('PFD DATA LOST',w/2,h/2+h*.12);g.restore()}
const dead=()=>typeof st!=='undefined'&&st&&st.dead;
if(typeof drawPFD==='function'){const d0=drawPFD;window.drawPFD=drawPFD=function(){if(dead()){try{const c=document.getElementById('pfd'),g=c.getContext('2d');g.setTransform(3,0,0,3,0,0);nosig(g,440,210);return}catch(e){}}return d0.apply(this,arguments)}}
if(typeof drawPFD3==='function'){const d3=drawPFD3;window.drawPFD3=drawPFD3=function(g){if(dead()){try{g.setTransform(2,0,0,2,0,0);nosig(g,660,315);return}catch(e){}}return d3.apply(this,arguments)}}
// 파괴되면 Flight deck 숫자(SPEED, ALT, V/S, HDG, FUEL)를 ---로
if(typeof hud==='function'){const h0=hud;window.hud=hud=function(){const r=h0.apply(this,arguments);
 if(dead()){for(const id of['bSpd','bAlt','bVs','bHdg','bFu']){const e=document.getElementById(id);if(e){e.textContent='---';e.style.color='#5b6773'}}}return r}}
window.NOSIGNAL={nosig};
})();

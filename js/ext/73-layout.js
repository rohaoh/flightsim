/* ===== 화면 배치 개선 =====
 1) 조종석 버튼 막대(#ckb: 기어·플랩·AP 등)가 비행 계기판 위에 떠서 화면 가운데를 가리고 왼쪽 카드와 겹쳤다.
    → 계기판(왼쪽)과 스로틀·플랩·기어(오른쪽) 사이의 빈 바닥 중앙에 놓는다(너비는 그 사이에 맞춤, 넘치면 옆으로 밀기).
    계기판이 넓어진 모드(PFD만, 조종석 시점 등)나 좁은 화면(760px 미만)에서는 기존 위치를 그대로 쓴다.
 2) 왼쪽 위 '조종' 카드는 4×2 아이콘 격자라 세로 공간을 차지했다 → 한 줄 10칸(900px 이상, 좁으면 5칸 2줄)으로 펼친다(좁으면 알아서 줄바꿈).
 3) '비행 설정' 카드(공항·링·시작 버튼)는 지상 대기 때만 필요하다 → 이륙하거나 25kt 이상으로 움직이면 한 번 접는다(다시 펼치면 그대로 유지).
 `?nolayout` 로 끈다. */
(function(){'use strict';
if(/[?&]nolayout/.test(location.search))return;
const css=document.createElement('style');
css.textContent=`body.ckside #ckb{left:var(--ckl,320px);right:var(--ckr,290px);transform:none;width:auto;bottom:calc(var(--sb,0px) + 6px)}
body #L details.ctlg .g{grid-template-columns:repeat(5,32px)!important;min-width:0!important;max-width:none!important}
@media(min-width:900px){body #L details.ctlg .g{grid-template-columns:repeat(10,32px)!important}}`;
document.head.appendChild(css);
const ck=document.getElementById('cockpit'),thr=document.getElementById('thr'),kb=document.getElementById('ckb');
function layout(){
 if(!ck||!kb)return;
 const wide=innerWidth>=760;let on=false;
 if(wide&&getComputedStyle(kb).display!=='none'&&getComputedStyle(ck).display!=='none'){
  const r=ck.getBoundingClientRect(),t=thr&&getComputedStyle(thr).display!=='none'?thr.getBoundingClientRect():null;
  if(r.width>0&&r.width<=340&&r.left<innerWidth/2&&r.bottom>innerHeight-40){
   const l=Math.round(r.right+8),rr=t&&t.width>0&&t.left>innerWidth/2?Math.round(innerWidth-t.left+8):8;
   if(innerWidth-l-rr>=320){on=true;const b=document.body.style;b.setProperty('--ckl',l+'px');b.setProperty('--ckr',rr+'px')}}}
 document.body.classList.toggle('ckside',on)}
let pst=null;
function autoFold(){
 if(!st||st===pst&&st._lAuto)return;if(st!==pst){pst=st}
 if(st.dead||!(st.air||(st.ias||0)*1.944>25))return;
 st._lAuto=1;
 for(const d of document.querySelectorAll('#L details')){const s=d.querySelector('summary');if(s&&/비행 설정/.test(s.textContent))d.open=false}}
setInterval(()=>{try{layout();autoFold()}catch(e){}},400);
addEventListener('resize',()=>{try{layout()}catch(e){}});
})();

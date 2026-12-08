/* ===== ATC 창 이동 =====
 ATC 창(#atcP)은 오른쪽 위에 고정돼 있어 다른 패널·지도를 가렸다.
 - 머리줄(ATC 글자 부분)을 끌어서 원하는 곳으로 옮긴다(마우스·터치). 위치는 저장되어 다음 실행에도 유지된다.
 - 5픽셀 이상 움직였을 때만 이동으로 보고, 그때는 접기/펼치기가 눌리지 않는다. 그냥 누르면 예전처럼 접기/펼치기.
 - 머리줄을 두 번 누르면(더블클릭) 원래 위치로 돌아간다. 화면 크기가 바뀌면 화면 밖으로 나가지 않게 보정한다.
 `?noatcdrag` 로 끈다. */
(function(){'use strict';
if(/[?&]noatcdrag/.test(location.search))return;
const P=document.getElementById('atcP'),H=document.getElementById('atcH');if(!P||!H)return;
const KEY='sim_atcpos';let pos=null;try{pos=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
H.style.touchAction='none';H.title='끌어서 이동 · 두 번 누르면 원위치';
const clampPos=()=>{if(!pos)return;const w=P.offsetWidth||252,h=P.offsetHeight||40;pos.x=Math.max(-w+60,Math.min(innerWidth-60,pos.x));pos.y=Math.max(0,Math.min(innerHeight-40,pos.y))};
function apply(){if(!pos){P.style.removeProperty('left');P.style.removeProperty('top');P.style.removeProperty('right');return}
 clampPos();P.style.setProperty('left',pos.x+'px','important');P.style.setProperty('top',pos.y+'px','important');P.style.setProperty('right','auto','important')}
const save=()=>{try{if(pos)localStorage.setItem(KEY,JSON.stringify(pos));else localStorage.removeItem(KEY)}catch(e){}};
apply();addEventListener('resize',apply);
let drag=null,moved=false;
H.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('button'))return;const r=P.getBoundingClientRect();drag={id:e.pointerId,ox:e.clientX-r.left,oy:e.clientY-r.top,sx:e.clientX,sy:e.clientY};moved=false;try{H.setPointerCapture(e.pointerId)}catch(_){}});
H.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
 if(!moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5)return;moved=true;e.preventDefault();
 pos={x:e.clientX-drag.ox,y:e.clientY-drag.oy};apply()});
const end=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(moved){save();setTimeout(()=>{moved=false},0)}};
H.addEventListener('pointerup',end);H.addEventListener('pointercancel',end);
// 끌고 난 뒤의 click 은 접기/펼치기로 가지 않게 막는다
H.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault()}},true);
H.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;pos=null;apply();save()});
})();

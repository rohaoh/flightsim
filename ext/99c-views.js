/* ===== 시점 선택 창 + 조종석 좌석 시점(기장 / 중앙 / 부기장) =====
 - '시점 (C)' 버튼(또는 C 키)을 누르면 순환하던 방식 대신 시점 선택 창이 뜨고, 고른 시점으로 바로 바뀜.
   조종석: 기장석(왼쪽, 실제 눈 위치 = PFD·ND 가 정면 가까이), 중앙(기존), 부기장석(오른쪽) / 3인칭 추적 / 궤도 / 프리캠.
 - 좌석 시점은 기존 조종석 카메라(camU)에 기체 기준 위치 차이만 더함 → 둘러보기·확대·버튼 클릭 그대로 동작.
 - 고른 좌석은 저장(sim_seat). camN(순환) 함수 자체는 그대로 둠(다른 곳에서 부를 수 있음).
 ?noviews 로 끄기. */
(function(){'use strict';
if(/[?&]noviews/.test(location.search)||typeof camU!=='function')return;
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
// 좌석 눈 위치(기체 좌표, 중앙 시점 기준 차이 [x, y, z(-가 앞)])
const SEATS={capt:{n:'기장석',d:[-.62,-.06,-.7],p:-.13},ctr:{n:'중앙',d:[0,0,0]},fo:{n:'부기장석',d:[.62,-.06,-.7],p:-.13}};
const V=window.VIEWS={seat:SEATS[LS('sim_seat')]?LS('sim_seat'):'capt',SEATS};
const T=new THREE.Vector3(),T2=new THREE.Vector3(),AX=new THREE.Vector3();
// 3인칭 추적 높이(각도): 0 = 기본, + = 위에서 내려다봄, - = 아래에서 올려다봄
const CH=V.chase={p:cl(+(LS('sim_chp')||0)||0,-.3,1.35)};let chSave=0;
function chBy(d){CH.p=cl(CH.p+d,-.3,1.35);clearTimeout(chSave);chSave=setTimeout(()=>LS('sim_chp',CH.p.toFixed(3)),400)}
const _c=camU;
camU=function(dt){_c(dt);try{if(typeof fc!=='undefined'&&fc)return;
 if(cm===0&&!st.dead&&!(typeof pil!=='undefined'&&pil)&&Math.abs(CH.p)>.002&&typeof cq!=='undefined'){
  const z=typeof ZM!=='undefined'&&ZM.c?ZM.c:1;T.set(0,5.5,32).multiplyScalar(z).applyQuaternion(cq);AX.set(1,0,0).applyQuaternion(cq);T.applyAxisAngle(AX,-CH.p);
  C.position.copy(P.position).add(T);const gy=Math.max(0,terrain(C.position.x,C.position.z))+2;if(C.position.y<gy)C.position.y=gy;
  const k=cl(CH.p/1.1,0,1);T2.set(0,1.5,-40).applyQuaternion(cq).multiplyScalar(1-k).add(P.position);C.up.set(0,1,0);C.lookAt(T2);C.updateMatrixWorld();return}if(cm!==1||st.dead)return;if(typeof pil!=='undefined'&&pil&&cm===3)return;
 const d=SEATS[V.seat].d;if(!d[0]&&!d[1]&&!d[2])return;C.position.add(T.set(d[0],d[1],d[2]).applyQuaternion(P.quaternion));if(SEATS[V.seat].p)C.rotateX(SEATS[V.seat].p);C.updateMatrixWorld()}catch(e){}};
/* ---------- 선택 창 ---------- */
const SV=(p)=>'<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const ICON={
 cabw:SV('<rect x="8" y="10" width="20" height="26" rx="9"/><path d="M12 30c3 2 9 2 12 0"/><path d="M34 14v22M34 36h6"/>'),
 caba:SV('<path d="M14 6v36M34 6v36"/><path d="M24 12v24M19 31l5 5 5-5"/>'),
 walk:SV('<circle cx="26" cy="8" r="4"/><path d="M24 14l-4 12 6 5 2 11M20 26l-6 4M24 16l8 6 6-2M22 31l-6 11"/>'),
 capt:SV('<path d="M6 30h36M10 30l4-14h20l4 14"/><rect x="11" y="33" width="9" height="7" rx="1.5" fill="currentColor" stroke="none"/><rect x="28" y="33" width="9" height="7" rx="1.5"/><path d="M24 16v14"/>'),
 ctr:SV('<path d="M6 30h36M10 30l4-14h20l4 14"/><rect x="11" y="33" width="9" height="7" rx="1.5"/><rect x="28" y="33" width="9" height="7" rx="1.5"/><circle cx="24" cy="37" r="3" fill="currentColor" stroke="none"/><path d="M24 16v14"/>'),
 fo:SV('<path d="M6 30h36M10 30l4-14h20l4 14"/><rect x="11" y="33" width="9" height="7" rx="1.5"/><rect x="28" y="33" width="9" height="7" rx="1.5" fill="currentColor" stroke="none"/><path d="M24 16v14"/>'),
 chase:SV('<path d="M24 10l3 9 10 3-10 3-3 9-3-9-10-3 10-3z"/><path d="M24 44v-6M18 44h12"/>'),
 orbit:SV('<ellipse cx="24" cy="24" rx="18" ry="8"/><path d="M24 20l2 3 4 1-4 1-2 3-2-3-4-1 4-1z" fill="currentColor"/><path d="M40 20l2 4-4 0"/>'),
 free:SV('<rect x="8" y="14" width="24" height="18" rx="3"/><path d="M32 20l8-5v18l-8-5"/><circle cx="20" cy="23" r="4"/>')};
const ITEMS=[
 {k:'capt',t:'조종석 · 기장석',s:'왼쪽 좌석, PFD·ND 정면',g:()=>cm===1&&V.seat==='capt'&&!isFc()},
 {k:'ctr',t:'조종석 · 중앙',s:'두 좌석 사이, 전체 계기판',g:()=>cm===1&&V.seat==='ctr'&&!isFc()},
 {k:'fo',t:'조종석 · 부기장석',s:'오른쪽 좌석',g:()=>cm===1&&V.seat==='fo'&&!isFc()},
 {k:'chase',t:'3인칭 추적',s:'기체 뒤에서 따라감',g:()=>cm===0&&!isFc()},
 {k:'orbit',t:'궤도',s:'드래그로 기체 주위 회전',g:()=>cm===2&&!isFc()},
 {k:'free',t:'프리캠',s:'자유 이동 카메라',g:()=>isFc()},
 {k:'cabw',t:'객실 · 창가석',s:'승객 자리에서 창밖',g:()=>!!(window.CABV&&CABV.on&&CABV.seat===1),av:()=>!!window.CABV},
 {k:'caba',t:'객실 · 통로',s:'통로에서 앞→뒤',g:()=>!!(window.CABV&&CABV.on&&CABV.seat===2),av:()=>!!window.CABV},
 {k:'walk',t:'기체에서 나가 걷기',s:'지상 정지 중에만 · WASD',g:()=>!!(window.GW&&GW.on),av:()=>!!(window.GW&&window.CABV&&CABV.parked&&CABV.parked())}];
const isFc=()=>typeof fc!=='undefined'&&!!fc;
const css=document.createElement('style');css.textContent=`
#vwPop{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(4,8,14,.45);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
#vwPop.on{display:flex}
#vwPop .bx{width:min(560px,92vw);max-height:88vh;overflow:auto;background:rgba(14,20,28,.94);border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:16px 16px 18px;color:#eef2f5;font:500 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif}
#vwPop .hd{display:flex;align-items:center;justify-content:space-between;margin:0 2px 12px}
#vwPop .hd b{font-size:16px;letter-spacing:.2px}
#vwPop .x{width:32px;height:32px;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
#vwPop .sec{font-size:12px;color:#8fa3b3;margin:10px 4px 8px;letter-spacing:.4px}
#vwPop .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#vwPop .it{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#dfe7ee;cursor:pointer;text-align:center;transition:background .15s,border-color .15s}
#vwPop .it:hover{background:rgba(255,255,255,.09)}
#vwPop .it.on{border-color:#3ad6ff;background:rgba(58,214,255,.12);color:#fff}
#vwPop .it .t{font-weight:650;font-size:13.5px}
#vwPop .it .s{font-size:11.5px;color:#93a6b5;line-height:1.3}
@media (max-width:520px){#vwPop .gr{grid-template-columns:repeat(2,1fr)}}`;
document.head.appendChild(css);
const pop=document.createElement('div');pop.id='vwPop';
pop.innerHTML='<div class="bx" role="dialog" aria-label="시점 선택"><div class="hd"><b>시점 선택</b><button class="x" title="닫기 (Esc)">'+SV('<path d="M14 14l20 20M34 14L14 34"/>').replace('width="40" height="40"','width="16" height="16"')+'</button></div>'+
 '<div class="sec">조종석</div><div class="gr" data-g="ck"></div><div class="sec">외부</div><div class="gr" data-g="ex"></div><div class="sec">탑승객 · 지상</div><div class="gr" data-g="ps"></div></div>';
document.body.appendChild(pop);
const btns={};
ITEMS.forEach((it,i)=>{const b=document.createElement('button');b.className='it';b.innerHTML=ICON[it.k]+'<span class="t">'+it.t+'</span><span class="s">'+it.s+'</span>';
 b.onclick=e=>{e.stopPropagation();go(it.k)};pop.querySelector(i<3?'[data-g=ck]':i<6?'[data-g=ex]':'[data-g=ps]').appendChild(b);btns[it.k]=b});
pop.querySelector('.x').onclick=e=>{e.stopPropagation();close()};
pop.addEventListener('click',e=>{if(e.target===pop)close()});
['pointerdown','touchstart','mousedown','wheel'].forEach(ev=>pop.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
function mark(){ITEMS.forEach(it=>{btns[it.k].classList.toggle('on',!!it.g());const ok=!it.av||it.av();btns[it.k].disabled=!ok;btns[it.k].style.opacity=ok?'':'.4'})}
function open(){if(typeof inMenu!=='undefined'&&inMenu)return;mark();pop.classList.add('on')}
function close(){pop.classList.remove('on')}
function go(k){try{
 if(k==='cabw'||k==='caba'){if(isFc()&&typeof fcT==='function')fcT();if(window.GW&&GW.on)GW.set(0);CABV.set(k==='cabw'?1:2);close();return}
 if(k==='walk'){if(isFc()&&typeof fcT==='function')fcT();GW.set(1);close();return}
 if(window.CABV&&CABV.on)CABV.set(0);if(window.GW&&GW.on)GW.set(0);
 if(k==='free'){if(!isFc()&&typeof fcT==='function')fcT();close();return}
 if(isFc()&&typeof fcT==='function')fcT();
 if(SEATS[k]){V.seat=k;LS('sim_seat',k);cm=1;if(typeof LK!=='undefined'){LK.y=0;LK.p=0}}
 else if(k==='chase'){cm=0}else if(k==='orbit')cm=2;
 const it=ITEMS.find(i=>i.k===k);if(typeof toast==='function')toast(it?it.t:k)}catch(e){console.warn('[views]',e)}close()}
V.open=open;V.close=close;V.go=go;
{const cvs=()=>document.querySelector('canvas');let ly=null;const TP=new Map();let ty=null;
 addEventListener('pointerdown',e=>{if(e.target!==cvs())return;if(e.pointerType==='touch'){TP.set(e.pointerId,e.clientY);if(TP.size===2)ty=[...TP.values()].reduce((a,b)=>a+b)/2}else if(e.button===2)ly=e.clientY},true);
 addEventListener('pointermove',e=>{if(cm!==0||isFc()||st.dead)return;
  if(e.pointerType==='touch'&&TP.has(e.pointerId)){TP.set(e.pointerId,e.clientY);if(TP.size===2&&ty!=null){const y=[...TP.values()].reduce((a,b)=>a+b)/2;chBy((y-ty)*.006);ty=y}}
  else if(ly!=null&&(e.buttons&2)){chBy((e.clientY-ly)*.005);ly=e.clientY}},true);
 const up=e=>{TP.delete(e.pointerId);if(TP.size<2)ty=null;if(e.pointerType!=='touch')ly=null};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 addEventListener('keydown',e=>{if(cm!==0||isFc())return;if(e.code==='PageUp'){chBy(.06);e.preventDefault()}else if(e.code==='PageDown'){chBy(-.06);e.preventDefault()}});
 // 화면 버튼(누르고 있으면 계속): 추적 시점에서만 보임
 const bx=document.createElement('div');bx.id='chUD';bx.style.cssText='position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:11;display:none;flex-direction:column;gap:8px';
 const mk=(d,dir,t)=>{const b=document.createElement('button');b.title=t;b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  b.style.cssText='width:40px;height:40px;border-radius:20px;border:1px solid rgba(255,255,255,.35);background:rgba(10,20,30,.62);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none';
  let iv=null;const stop=()=>{clearInterval(iv);iv=null};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();chBy(dir*.04);stop();iv=setInterval(()=>chBy(dir*.025),40)});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));bx.appendChild(b)};
 mk('M6 15l6-6 6 6',1,'카메라 위로 (PageUp · 오른쪽 끌기 · 두 손가락 위아래)');mk('M6 9l6 6 6-6',-1,'카메라 아래로 (PageDown)');document.body.appendChild(bx);
 setInterval(()=>{const m=typeof inMenu!=='undefined'&&inMenu;bx.style.display=!m&&cm===0&&!isFc()&&!(st&&st.dead)&&!(window.GW&&GW.on)&&!(window.CABV&&CABV.on)?'flex':'none'},250)}
// '시점 (C)' 버튼: 순환 대신 선택 창
function hook(){document.querySelectorAll('button').forEach(b=>{if(b.dataset.vwHook)return;if(b.textContent.trim()==='시점 (C)'){b.dataset.vwHook=1;b.onclick=()=>{try{snd.init()}catch(e){}open()}}})}
hook();setInterval(hook,2000);
// C 키: 선택 창 열기/닫기, Esc: 닫기, 창이 열려 있으면 1~6 으로 고르기
addEventListener('keydown',e=>{const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;
 if(pop.classList.contains('on')){if(e.code==='Escape'||e.code==='KeyC'){close();e.preventDefault();e.stopImmediatePropagation();return}
  const n=+((e.code.match(/^(?:Digit|Numpad)([1-9])$/)||[])[1]||0);if(n){go(ITEMS[n-1].k);e.preventDefault();e.stopImmediatePropagation();return}}
 else if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(typeof inMenu!=='undefined'&&inMenu)return;open();e.preventDefault();e.stopImmediatePropagation()}},true);
console.info('[views] 시점 선택 창 · 좌석 '+V.seat);
})();

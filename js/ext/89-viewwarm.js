/* ===== 시점 전환 끊김 방지: 비행 시작 직후 한 번 미리 컴파일 =====
 조종석(cm 1)·바깥 시점(cm 2)·객실 시점은 처음 들어갈 때 셰이더 약 80~170개가 한꺼번에 컴파일되어 화면이 멈춘다(측정: 조종석 +169, 시점2 +79, 객실 +134).
 비행이 막 시작된 뒤 로딩 화면을 덮은 채로 각 시점을 몇 프레임씩 돌려 미리 컴파일해 두고 원래 시점으로 돌아온다. 화면·그래픽은 그대로, 멈춤 시점만 앞당긴다.
 `?nowarmview` 로 끈다. */
(function(){'use strict';
if(/[?&]nowarmview/.test(location.search)||typeof cm==='undefined')return;
let done=0,ready=0;const $=id=>document.getElementById(id);
const frames=n=>new Promise(r=>{const f=()=>{if(--n<=0)r();else requestAnimationFrame(f)};requestAnimationFrame(f)});
async function warm(){done=1;const ov=$('load'),tip=$('loadTip'),c0=cm,hid=ov&&ov.hidden,t0=tip&&tip.textContent;
 try{if(ov){ov.hidden=false;if(tip)tip.textContent='화면 준비 중…'}await frames(2);
  /* 조명 목록은 120프레임 뒤에야 다시 만들어져서, 기체 조명이 목록에 없다가 한참 뒤 갑자기 들어오며 조명 개수가 바뀌고 셰이더 약 200개가 재컴파일됨(측정 +216) → 로딩 화면 뒤에서 미리 한 번 다시 만든다 */
  try{const L=window.PERF_LIGHT;if(L&&L.collect){L.collect();await frames(3)}}catch(e){}
  for(const v of [1,2]){cm=v;await frames(4)}
  cm=c0;await frames(2);
  if(window.CABV&&CABV.set&&!CABV.on){CABV.set(1);await frames(5);CABV.set(0);await frames(3)}
  /* 비행 중 항법등·착륙등이 켜질 때 조명 개수 조합이 바뀌어 세계 셰이더 100~230개가 다시 컴파일됨(측정 +168, +107) → 쓰일 조합을 미리 컴파일 */
  try{const L=window.PERF_LIGHT;if(L&&L.warm&&!/[?&]noprecompile/.test(location.search))for(const[a,b]of[[4,3],[7,3],[7,0]]){const k=a+'/'+b;if(!(L.done.has(k)||L.combos.has(k)))await L.warm(a,b)}}catch(e){console.warn('[viewwarm light]',e)}
 }catch(e){console.warn('[viewwarm]',e)}finally{cm=c0;try{if(window.CABV&&CABV.on&&CABV.set)CABV.set(0)}catch(e){}if(ov){ov.hidden=!!hid;if(tip&&t0!=null)tip.textContent=t0}window.VIEWWARM={done:1}}}
setInterval(()=>{if(done)return;const fly=typeof inMenu!=='undefined'&&!inMenu&&typeof loading!=='undefined'&&!loading&&typeof st==='object'&&st&&!st.dead;
 if(!fly){ready=0;return}if(++ready>=6){warm()}},400);
})();

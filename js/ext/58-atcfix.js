/* ATC 입력 개선
   1) 전송 버튼/제안 항목을 눌러도 키보드가 뜨지 않게(전송 후 입력창 포커스 해제, 제안 선택 때 포커스 이동 금지)
   2) 음성 인식 결과가 나오면 바로 아래에 제안 항목 표시(입력창에 포커스를 주지 않음)
   3) 통신 두절/수신 범위 밖에서 요청을 보내면 로그에 ----- NO RESPOND ----- 한 줄만 표시
   ?noatcfix 로 끔. */
(function(){
if(/[?&]noatcfix/.test(location.search))return;
let tries=0;
function noResp(){try{return !!(window.ATCData&&ATCData.on&&window.ATCLogic&&(ATCLogic.connection()==='LOST'||ATCLogic.connection()==='RANGE'))}catch(e){return false}}
function install(){const E=id=>document.getElementById(id),inp=E('atcIn'),snd0=E('atcSend'),sg=E('atcSg'),hint=E('atcHint');
 if(!inp||!snd0||!sg||!window.ATCComm||!window.ATCManager)return false;
 // 1) 포커스 억제: 제안 선택 클릭 중에는 입력창 focus() 호출을 무시
 let nof=0;const f0=inp.focus.bind(inp);inp.focus=function(o){if(nof)return;return f0(o)};
 sg.addEventListener('click',()=>{nof=1;setTimeout(()=>{nof=0},0)},true);
 sg.addEventListener('pointerdown',e=>e.preventDefault()); // 눌러도 입력창이 포커스를 얻거나 잃지 않게
 // 전송 버튼: 전송만 하고 키보드는 닫음
 snd0.addEventListener('pointerdown',e=>e.preventDefault());
 snd0.onclick=()=>{try{snd.init()}catch(e){}ATCComm.send(inp.value);inp.blur()};
 // 2) 음성 인식 직후 제안 항목 표시
 if(hint){new MutationObserver(()=>{const t=hint.textContent||'';if(t.indexOf('인식됨')!==0)return;
   inp.dispatchEvent(new Event('input'));
   if(!sg.classList.contains('open')){const v=inp.value;inp.value='';inp.dispatchEvent(new Event('input'));inp.value=v} // 일치하는 문장이 없으면 기본 추천 목록
  }).observe(hint,{childList:true,characterData:true,subtree:true})}
 // 3) NO RESPOND
 const s0=ATCComm.send.bind(ATCComm);
 ATCComm.send=function(text){if(String(text||'').trim()&&noResp()){ATCManager.sys('----- NO RESPOND -----');inp.value='';try{ATCComm.hint('','')}catch(e){}return{ok:0,reason:'no response'}}return s0(text)};
 const r0=ATCManager.request.bind(ATCManager);
 ATCManager.request=function(){if(noResp()){ATCManager.sys('----- NO RESPOND -----');return{ok:0,reason:'no response',silent:1}}return r0.apply(ATCManager,arguments)};
 return true}
const t=setInterval(()=>{try{if(install()||++tries>40)clearInterval(t)}catch(e){console.warn('[atcfix]',e);clearInterval(t)}},500);
})();

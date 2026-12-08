/* ===== 함께 비행(P2P) 3/3: 방 화면 =====
 연결되면 마이크 켜기(음성 대화)·상대 음량도 이 화면에서 조절한다.
 시작 메뉴의 '함께 비행' 버튼, 또는 툴바 더보기의 '함께 비행' 버튼으로 연다.
 방장: 방 만들기 → 연결 코드를 참가자에게 보냄 → 참가자의 응답 코드를 붙여 넣고 연결.
 참가자: 연결 코드를 붙여 넣기 → 응답 코드를 방장에게 보냄. 방장과 맵·기종이 다르면 같은 설정으로 다시 열고 자동으로 이어 간다.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const $=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent=`#netPn{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:80;width:min(420px,calc(100vw - 20px));max-height:calc(100vh - 24px);overflow:auto;padding:14px;background:rgba(8,14,22,.96);border:1px solid #ffffff38;border-radius:14px;box-shadow:0 14px 40px #000b;color:#e6f1f8;font:13px/1.45 system-ui,"Noto Sans KR",sans-serif;display:none}
#netPn.open{display:block}
#netPn h3{margin:0 0 6px;font-size:16px}#netPn p{margin:6px 0;color:#b8cad6}
#netPn textarea{width:100%;height:84px;resize:none;background:#0b141d;color:#d8ecf7;border:1px solid #ffffff30;border-radius:8px;padding:8px;font:11px/1.3 ui-monospace,monospace;user-select:text;-webkit-user-select:text}
#netPn .row{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}#netPn .row button{flex:1;min-width:110px;min-height:40px}
#netPn .msg{min-height:18px;color:#ffd34d}#netPn .ok{color:#5dff8a}
#netPn .qr{display:flex;justify-content:center;margin:8px 0}#netPn .qr svg{width:min(360px,100%);height:auto;background:#fff;border-radius:8px}
#netChip{position:fixed;left:calc(var(--sl,0px) + 8px);top:calc(var(--sa,0px) + 8px);z-index:9;padding:3px 10px;border-radius:999px;background:rgba(8,14,22,.85);border:1px solid #ffffff30;color:#d8ecf7;font:12px system-ui,sans-serif;display:none;cursor:pointer}
body.inmenu #netChip{display:none!important}`;
document.head.appendChild(css);
const pn=document.createElement('div');pn.id='netPn';document.body.appendChild(pn);
const chip=document.createElement('div');chip.id='netChip';document.body.appendChild(chip);
const qrUrl=(k,c)=>location.origin+location.pathname+'#'+k+'='+c;
function qrSvg(k,c){try{const q=qrcode(0,'L');q.addData(qrUrl(k,c));q.make();return q.createSvgTag({cellSize:4,margin:3,scalable:true})}catch(e){return ''}}
async function paste(){try{return await navigator.clipboard.readText()}catch(e){return ''}}
let view='home',code='',msg='',ok='',busy=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const meta=()=>({v:1,seed:SEED,size:MAPKEY,aci:ACI});
const open=()=>{pn.classList.add('open');pn.style.setProperty('visibility','visible','important');render()};
const close=()=>{pn.classList.remove('open')};
window.NETUI={open,close};
function status(){const s=NET.state;if(s==='open')return NET.mode==='host'?'연결됨 — 승객이 함께 타고 있어요':'연결됨 — 방장의 비행을 함께 보고 있어요';if(s==='wait')return NET.mode==='host'?'참가자의 응답 코드를 기다리는 중':'방장이 응답 코드를 입력하면 연결돼요';if(s==='closed')return '연결이 끊겼어요';return ''}
function copy(t){return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>1,()=>0):Promise.resolve(0)}
function render(){
 let h='<h3>함께 비행</h3>';const s=NET.state;
 if(s==='open'){h+='<p class="ok">'+esc(status())+'</p><p>방장이 기장이고, 참가자는 승객(객실 시점)으로 같은 기체를 타요. 참가자는 조종할 수 없어요.</p><div class="row"><button id="nMic">'+(NET.micState==='on'?'마이크 끄기 (켜짐)':'마이크 켜기')+'</button></div><div class="row" style="align-items:center"><span>상대 음량</span><input id="nVol" type="range" min="0" max="100" value="'+Math.round(NET.vol*100)+'" style="flex:1"></div><p>음성 대화: 마이크를 켜면 서로 말이 들려요. 같은 방에 있으면 헤드폰을 쓰세요(울림 방지).</p><div class="row"><button id="nDis">연결 끊기</button><button id="nX">닫기</button></div>'}
 else if(view==='home'){h+='<p>서버 없이 같은 Wi-Fi의 기기끼리 한 기체를 함께 타요. 기종·제조사는 상관없어요. 코드를 한 번씩 주고받아 연결해요.</p><div class="row">'+(typeof inMenu!=='undefined'&&inMenu?'':'<button id="nHost">방 만들기 (기장)</button>')+'<button id="nJoin">참가하기 (승객)</button></div><div class="row"><button id="nX">닫기</button></div>'}
 else if(view==='host'){h+='<p>1. 아래 연결 코드를 참가자에게 보내세요(메시지·AirDrop 등).</p><textarea id="nCode" readonly>'+esc(code||'만드는 중…')+'</textarea><div class="row"><button id="nCopy">복사</button><button id="nShare">공유</button></div>'+(code?'<p>또는 참가자가 카메라로 QR을 찍으면 코드가 자동으로 복사돼요.</p><div class="qr">'+qrSvg('fsc',code)+'</div>':'')+'<p>2. 참가자가 돌려준 응답 코드를 붙여 넣고 연결하세요.</p><textarea id="nAns" placeholder="응답 코드"></textarea><div class="row"><button id="nPasteA">붙여넣기</button><button id="nGo">연결</button><button id="nBack">뒤로</button></div>'}
 else if(view==='guest'){h+=(code?'<p>방장에게 아래 응답 코드를 보내세요. 방장이 입력하면 연결돼요.</p><textarea id="nCode" readonly>'+esc(code)+'</textarea><div class="row"><button id="nCopy">복사</button><button id="nShare">공유</button></div><p>방장이 이 QR을 카메라로 찍으면 응답 코드가 복사돼요.</p><div class="qr">'+qrSvg('fsa',code)+'</div>':'<p>방장이 보낸 연결 코드를 붙여 넣으세요.</p><textarea id="nIn" placeholder="연결 코드"></textarea><div class="row"><button id="nPasteI">붙여넣기</button><button id="nJoinGo">참가</button><button id="nBack">뒤로</button></div>')+(code?'<div class="row"><button id="nBack">처음으로</button></div>':'')}
 else if(view==='match'){h+='<p>방장과 맵 또는 기종이 달라요. 같은 설정으로 다시 열고 자동으로 이어 갈게요.</p><div class="row"><button id="nReopen">맞춰서 다시 열기</button><button id="nBack">뒤로</button></div>'}
 h+='<div class="msg'+(ok?' ok':'')+'" id="nMsg">'+esc(msg||ok||status())+'</div>';pn.innerHTML=h;bind()}
function bind(){const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('nX',close);on('nBack',()=>{NET.close();view='home';code='';msg=ok='';render()});
 on('nDis',()=>{NET.close();view='home';code='';msg=ok='';render()});
 on('nHost',async()=>{view='host';code='';msg=ok='';render();try{code=await NET.createRoom(meta())}catch(e){msg='방을 만들지 못했어요: '+e.message}render()});
 on('nJoin',()=>{view='guest';code='';msg=ok='';render()});
 on('nCopy',async()=>{ok=(await copy(code))?'복사했어요':'';msg=ok?'':'길게 눌러 직접 복사해 주세요';render()});
 on('nShare',()=>{if(navigator.share)navigator.share({text:code}).catch(()=>{});else{msg='이 브라우저는 공유를 지원하지 않아요 — 복사를 눌러 주세요';render()}});
 on('nMic',async()=>{msg=ok='';try{await NET.setMic(NET.micState!=='on')}catch(e){msg=e.message}render()});
 {const v=$('nVol');if(v)v.oninput=()=>NET.setVolume(v.value/100)}
 on('nGo',async()=>{const t=($('nAns')||{}).value||'';msg=ok='';try{await NET.acceptAnswer(t);ok='연결 중…'}catch(e){msg=e.message}render()});
 on('nPasteA',async()=>{const t=await paste();if(t&&$('nAns'))$('nAns').value=t;else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nPasteI',async()=>{const t=await paste();if(t&&$('nIn'))$('nIn').value=t;else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nJoinGo',()=>joinWith(($('nIn')||{}).value||''));
 on('nReopen',()=>{const m=pend.m;try{sessionStorage.setItem('fs_join',pend.code);localStorage.setItem('sim_ac',String(m.aci));localStorage.setItem('sim_map',String(m.size))}catch(e){}
  location.href=location.pathname+'?seed='+m.seed+'&size='+m.size})}
let pend={};
async function joinWith(t){msg=ok='';if(busy)return;busy=1;try{const m=await NET.peek(t);
  if(m.seed!==SEED||m.size!==MAPKEY||m.aci!==ACI){pend={m,code:t.replace(/\s+/g,'')};view='match';busy=0;return render()}
  code=await NET.joinRoom(t);view='guest'}catch(e){msg='참가하지 못했어요: '+e.message}busy=0;render()}
NET.on('mic',()=>{updateChip();if(pn.classList.contains('open'))render()});
NET.on('state',()=>{updateChip();if(pn.classList.contains('open'))render()});
NET.on('open',()=>{updateChip();if(pn.classList.contains('open')){render();setTimeout(close,1200)}});
NET.on('close',()=>{updateChip();msg='연결이 끊겼어요';if(pn.classList.contains('open'))render()});
function updateChip(){const s=NET.state;if(s==='open'){chip.textContent='함께 비행 · '+(NET.mode==='host'?'기장':'승객')+(NET.micState==='on'?' · 마이크 켜짐':'');chip.style.display='block'}else if(s==='wait'||s==='offer'){chip.textContent='함께 비행 · 연결 대기';chip.style.display='block'}else chip.style.display='none'}
chip.onclick=open;
/* 진입점: 시작 메뉴 버튼 + 툴바 버튼 */
{const home=document.querySelector('#menu [data-pg="home"]');if(home){const b=document.createElement('button');b.id='netMenuBtn';b.textContent='함께 비행 (멀티)';b.onclick=open;home.appendChild(b)}
 const tb=$('tb');if(tb){const b=document.createElement('button');b.id='tbnet';b.textContent='함께 비행';b.title='같은 Wi-Fi의 기기와 한 기체를 함께 (서버 없음)';b.onclick=open;tb.appendChild(b)}}
/* QR 로 열린 경우: #fsc=연결코드(참가자) / #fsa=응답코드(방장) — 클립보드에 복사하고 이어 간다 */
async function clip(t){try{await navigator.clipboard.writeText(t);return 1}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const r=document.execCommand('copy');a.remove();return r}catch(e){}return 0}
try{const m=/^#(fsc|fsa)=([\w.\-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);const k=m[1],c=m[2];
 const once=()=>{removeEventListener('pointerdown',once,true);clip(c)};
 clip(c).then(r=>{if(!r)addEventListener('pointerdown',once,true)});
 if(k==='fsc'){view='guest';open();joinWith(c)}
 else{view='home';open();ok='응답 코드를 클립보드에 복사했어요. 방장 기기의 방 화면 \'응답 코드\' 칸에 붙여 넣고 연결을 누르세요.';render()}}}catch(e){}
/* 다시 열린 뒤 자동 참가 */
try{const j=sessionStorage.getItem('fs_join');if(j){sessionStorage.removeItem('fs_join');view='guest';open();joinWith(j)}}catch(e){}
})();

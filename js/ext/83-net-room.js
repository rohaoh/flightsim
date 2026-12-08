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
css.textContent=`#netPn{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10001;width:min(420px,calc(100vw - 20px));max-height:calc(100vh - 24px);overflow:auto;padding:14px;background:rgba(8,14,22,.96);border:1px solid #ffffff38;border-radius:14px;box-shadow:0 14px 40px #000b;color:#e6f1f8;font:13px/1.45 system-ui,"Noto Sans KR",sans-serif;display:none}
#netPn.open{display:block}
#netPn.full{left:0;top:0;transform:none;width:100vw;max-width:none;height:100vh;max-height:none;border-radius:0;padding:22px 16px;box-sizing:border-box;background:#070d14;text-align:center}
#netPn.open.full{display:flex;flex-direction:column;align-items:center;justify-content:safe center}
#netPn.full>*{width:min(460px,100%);box-sizing:border-box}
#netPn input.nm{width:100%;box-sizing:border-box;min-height:40px;background:#0b141d;color:#d8ecf7;border:1px solid #ffffff30;border-radius:8px;padding:6px 10px;font:14px system-ui,sans-serif}
#netPn label{display:block;margin:8px 0 4px;color:#b8cad6}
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
function qrSvg(t){try{const q=qrcode(0,'L');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:3,scalable:true})}catch(e){return ''}}
const normCode=t=>{const m=/FS[12][a-z]\.[\w\-]+/.exec(String(t||''));return m?m[0]:String(t||'').replace(/\s+/g,'')};
const nameRow=()=>'<label for="nName">내 표시 이름</label><input id="nName" class="nm" maxlength="12" placeholder="'+esc(NETV.def())+'" value="'+esc(NETV.name)+'">';
const peerLine=()=>{const v=NETV.peer;return v?'<p><b>'+esc(v.name)+'</b> · '+esc(NETV.where(v))+' · 시점: '+esc(NETV.label(v))+'</p>':''};
/* 앱 안 카메라로 QR 스캔: BarcodeDetector 가 있으면 쓰고, 없으면 jsQR. 읽은 글자(링크든 코드든)를 돌려준다. */
function scanQR(){return new Promise(async(res,rej)=>{
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return rej(new Error('이 브라우저는 카메라를 지원하지 않아요(HTTPS 필요)'));
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})}catch(e){return rej(new Error('카메라 사용이 허용되지 않았어요'))}
 const ov=document.createElement('div');ov.id='netScan';ov.style.cssText='position:fixed;inset:0;z-index:10002;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:14px system-ui,sans-serif';
 ov.style.setProperty('visibility','visible','important');
 ov.innerHTML='<video playsinline muted autoplay style="width:100%;max-height:75vh;object-fit:cover;background:#000"></video><p style="margin:12px">QR을 화면 가운데에 맞춰 주세요</p><button style="min-height:44px;padding:0 24px">취소</button>';
 document.body.appendChild(ov);const v=ov.querySelector('video'),cvs=document.createElement('canvas'),cx=cvs.getContext('2d',{willReadFrequently:true});v.srcObject=stream;
 let done=0,bd=null;try{if(window.BarcodeDetector)bd=new BarcodeDetector({formats:['qr_code']})}catch(e){}
 const end=(t,err)=>{if(done)return;done=1;clearInterval(iv);stream.getTracks().forEach(x=>x.stop());ov.remove();err?rej(err):res(t)};
 ov.querySelector('button').onclick=()=>end(null,new Error('스캔을 취소했어요'));
 try{await v.play()}catch(e){}
 let busyF=0;const iv=setInterval(async()=>{if(done||busyF||!v.videoWidth)return;busyF=1;try{
   if(bd){const r=await bd.detect(v);if(r&&r[0]&&r[0].rawValue)return end(r[0].rawValue)}
   if(window.jsQR){const w=Math.min(720,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);cvs.width=w;cvs.height=h;cx.drawImage(v,0,0,w,h);const d=cx.getImageData(0,0,w,h),r=jsQR(d.data,w,h,{inversionAttempts:'dontInvert'});if(r&&r.data)return end(r.data)}
  }catch(e){}finally{busyF=0}},180)})}
async function paste(){try{return await navigator.clipboard.readText()}catch(e){return ''}}
let view='home',code='',msg='',ok='',busy=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const meta=()=>({v:1,seed:SEED,size:MAPKEY,aci:ACI});
const open=()=>{pn.classList.add('open');pn.style.setProperty('visibility','visible','important');render()};
const close=()=>{pn.classList.remove('open','full')};
window.NETUI={open,close};
function status(){const s=NET.state;const menu=typeof inMenu!=='undefined'&&inMenu;if(s==='open')return NET.mode==='host'?(menu?'연결됨 — 비행을 시작하면 참가자도 같은 설정으로 시작해요':'연결됨 — 승객이 함께 타고 있어요'):(menu?'연결됨 — 방장이 비행을 시작하기를 기다리는 중':'연결됨 — 방장의 비행을 함께 보고 있어요');if(s==='wait')return NET.mode==='host'?'참가자의 응답 코드를 기다리는 중':'방장이 응답 코드를 입력하면 연결돼요';if(s==='closed')return '연결이 끊겼어요';return ''}
function copy(t){return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>1,()=>0):Promise.resolve(0)}
function render(){
 let h='<h3>함께 비행</h3>';const s=NET.state;
 if(s==='open'){h+='<p class="ok">'+esc(status())+'</p>'+peerLine()+'<div class="row"><button id="nFol">'+(NETV.follow?'상대 시점 따라가기 끄기 (켜짐)':'상대 시점 따라가기')+'</button></div>'+nameRow()+'<p>방장이 기장이고, 참가자는 승객(객실 시점)으로 같은 기체를 타요. 참가자는 조종할 수 없어요.</p><div class="row"><button id="nMic">'+(NET.micState==='on'?'마이크 끄기 (켜짐)':'마이크 켜기')+'</button></div><div class="row" style="align-items:center"><span>상대 음량</span><input id="nVol" type="range" min="0" max="100" value="'+Math.round(NET.vol*100)+'" style="flex:1"></div><p>음성 대화: 마이크를 켜면 서로 말이 들려요. 같은 방에 있으면 헤드폰을 쓰세요(울림 방지).</p><div class="row"><button id="nDis">연결 끊기</button><button id="nX">닫기</button></div>'}
 else if(view==='home'){h+='<p>서버 없이 같은 Wi-Fi의 기기끼리 한 기체를 함께 타요. 기종·제조사는 상관없어요. 링크나 QR을 한 번씩 주고받아 연결해요. 시작 화면에서도 방을 만들 수 있어요.</p>'+nameRow()+'<div class="row"><button id="nHost">방 만들기 (기장)</button><button id="nJoin">참가하기 (승객)</button></div><div class="row"><button id="nX">닫기</button></div>'}
 else if(view==='host'){h+='<p>1. 아래 공유 링크를 참가자에게 보내세요(메시지·AirDrop 등). 링크를 열면 바로 참가 화면이 전체 화면으로 떠요.</p><textarea id="nCode" readonly>'+esc(code?qrUrl('fsc',code):'만드는 중…')+'</textarea><div class="row"><button id="nCopy">링크 복사</button><button id="nShare">공유</button></div>'+(code?'<p>또는 참가자가 카메라로 이 QR을 찍으면 링크가 열려요.</p><div class="qr">'+qrSvg(qrUrl('fsc',code))+'</div>':'')+nameRow()+'<p>2. 참가자가 돌려준 응답 코드를 붙여 넣고 연결하세요.</p><textarea id="nAns" placeholder="응답 코드"></textarea><div class="row"><button id="nScan">카메라로 QR 스캔</button><button id="nPasteA">붙여넣고 연결</button><button id="nGo">연결</button><button id="nBack">뒤로</button></div>'}
 else if(view==='guest'){h+=(code?'<p>방장에게 아래 응답 코드를 보여 주세요. 방장이 카메라로 QR을 찍으면 코드가 텍스트로 나와요. 복사해서 방장 화면에 붙여 넣으면 연결돼요.</p><div class="qr">'+qrSvg(code)+'</div><textarea id="nCode" readonly>'+esc(code)+'</textarea><div class="row"><button id="nCopy">코드 복사</button><button id="nShare">공유</button></div>'+nameRow():'<p>방장이 보낸 연결 코드나 링크를 붙여 넣으세요.</p>'+nameRow()+'<textarea id="nIn" placeholder="연결 코드"></textarea><div class="row"><button id="nScan">카메라로 QR 스캔</button><button id="nPasteI">붙여넣기</button><button id="nJoinGo">참가</button><button id="nBack">뒤로</button></div>')+(code?'<div class="row"><button id="nBack">처음으로</button></div>':'')}
 else if(view==='match'){h+='<p>방장과 맵 또는 기종이 달라요. 같은 설정으로 다시 열고 자동으로 이어 갈게요.</p><div class="row"><button id="nReopen">맞춰서 다시 열기</button><button id="nBack">뒤로</button></div>'}
 h+='<div class="msg'+(ok?' ok':'')+'" id="nMsg">'+esc(msg||ok||status())+'</div>';pn.innerHTML=h;bind()}
function bind(){const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('nX',close);on('nBack',()=>{NET.close();view='home';code='';msg=ok='';render()});
 on('nDis',()=>{NET.close();view='home';code='';msg=ok='';render()});
 on('nHost',async()=>{view='host';code='';msg=ok='';render();try{code=await NET.createRoom(meta())}catch(e){msg='방을 만들지 못했어요: '+e.message}render()});
 on('nJoin',()=>{view='guest';code='';msg=ok='';render()});
 on('nCopy',async()=>{ok=(await copy(NET.mode==='host'?qrUrl('fsc',code):code))?'복사했어요':'';msg=ok?'':'길게 눌러 직접 복사해 주세요';render()});
 on('nShare',()=>{if(navigator.share)navigator.share(NET.mode==='host'?{title:'함께 비행',url:qrUrl('fsc',code)}:{text:code}).catch(()=>{});else{msg='이 브라우저는 공유를 지원하지 않아요 — 복사를 눌러 주세요';render()}});
 on('nMic',async()=>{msg=ok='';try{await NET.setMic(NET.micState!=='on')}catch(e){msg=e.message}render()});
 {const v=$('nVol');if(v)v.oninput=()=>NET.setVolume(v.value/100)}
 on('nGo',async()=>{const t=normCode(($('nAns')||{}).value||'');msg=ok='';try{await NET.acceptAnswer(t);ok='연결 중…'}catch(e){msg=e.message}render()});
 on('nPasteA',async()=>{const t=normCode(await paste());if(/^FS[12][ra]/.test(t)&&$('nAns')){$('nAns').value=t;msg=ok='';try{await NET.acceptAnswer(t);ok='연결 중…'}catch(e){msg=e.message}render()}else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nPasteI',async()=>{const t=normCode(await paste());if(/^FS[12][zo]/.test(t)&&$('nIn')){$('nIn').value=t;joinWith(t)}else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nJoinGo',()=>joinWith(normCode(($('nIn')||{}).value||'')));
 on('nScan',async()=>{msg=ok='';let t='';try{t=normCode(await scanQR())}catch(e){msg=e.message;return render()}
  if(/^FS[12][ra]/.test(t)&&NET.mode==='host'){try{await NET.acceptAnswer(t);ok='연결 중…'}catch(e){msg=e.message}render()}
  else if(/^FS[12][zo]/.test(t)&&view==='guest'&&!code){joinWith(t)}
  else{msg='이 화면에서 쓸 수 없는 QR이에요';render()}});
 on('nFol',()=>{NETV.setFollow(!NETV.follow);render()});
 {const nm=$('nName');if(nm)nm.oninput=()=>NETV.setName(nm.value)}
 on('nReopen',()=>{const m=pend.m;try{sessionStorage.setItem('fs_join',pend.code);localStorage.setItem('sim_ac',String(m.aci));localStorage.setItem('sim_map',String(m.size))}catch(e){}
  location.href=location.pathname+'?seed='+m.seed+'&size='+m.size})}
let pend={};
async function joinWith(t){msg=ok='';if(busy)return;busy=1;try{const m=await NET.peek(t);
  if(m.seed!==SEED||m.size!==MAPKEY||m.aci!==ACI){pend={m,code:t.replace(/\s+/g,'')};view='match';busy=0;return render()}
  code=await NET.joinRoom(t);view='guest'}catch(e){msg='참가하지 못했어요: '+e.message}busy=0;render()}
NET.on('mic',()=>{updateChip();if(pn.classList.contains('open'))render()});
NET.on('state',()=>{updateChip();if(pn.classList.contains('open'))render()});
NET.on('open',()=>{updateChip();if(pn.classList.contains('open')){render();const w=NET.mode==='guest'&&typeof inMenu!=='undefined'&&inMenu;if(!w)setTimeout(close,1200)}});
NET.on('m:hello',()=>setTimeout(()=>{if(pn.classList.contains('open')&&NET.state==='open')close()},600));
NETV.on(()=>{updateChip();if(pn.classList.contains('open')&&NET.state==='open'&&!document.activeElement.matches('#netPn input'))render()});
NET.on('close',()=>{updateChip();msg='연결이 끊겼어요';if(pn.classList.contains('open'))render()});
function updateChip(){const s=NET.state;if(s==='open'){chip.textContent='함께 비행 · '+NETV.me()+(NETV.peer?' + '+NETV.peer.name+' ('+NETV.where(NETV.peer)+')':'')+(NET.micState==='on'?' · 마이크 켜짐':'');chip.style.display='block'}else if(s==='wait'||s==='offer'){chip.textContent='함께 비행 · 연결 대기';chip.style.display='block'}else chip.style.display='none'}
chip.onclick=open;
/* 진입점: 시작 메뉴 버튼 + 툴바 버튼 */
{const home=document.querySelector('#menu [data-pg="home"]');if(home){const b=document.createElement('button');b.id='netMenuBtn';b.textContent='함께 비행 (멀티)';b.onclick=open;home.appendChild(b)}
 const tb=$('tb');if(tb){const b=document.createElement('button');b.id='tbnet';b.textContent='함께 비행';b.title='같은 Wi-Fi의 기기와 한 기체를 함께 (서버 없음)';b.onclick=open;tb.appendChild(b)}}
/* 공유 링크(#fsc=연결코드)로 열린 경우: 전체 화면 참가 화면으로 바로 들어가 자동 참가한다 */
try{const m=/^#fsc=(FS[12][zo]\.[\w\-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);pn.classList.add('full');view='guest';open();joinWith(m[1])}}catch(e){}
/* 다시 열린 뒤 자동 참가 */
try{const j=sessionStorage.getItem('fs_join');if(j){sessionStorage.removeItem('fs_join');view='guest';pn.classList.add('full');open();joinWith(j)}}catch(e){}
})();

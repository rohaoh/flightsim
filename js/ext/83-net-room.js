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
let view='home',inv={id:0,code:''},acode='',msg='',ok='',busy=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const meta=()=>({v:1,seed:SEED,size:MAPKEY,aci:ACI});
const open=()=>{pn.classList.add('open');pn.style.setProperty('visibility','visible','important');render()};
const close=()=>{pn.classList.remove('open','full')};
window.NETUI={open,close};
const inMenuNow=()=>typeof inMenu!=='undefined'&&inMenu;
function copy(t){return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>1,()=>0):Promise.resolve(0)}
const pname=id=>{const v=NETV.peers.get(id);return v?v.name:(id?'승객'+id:'기장')};
function people(){let h='';const fol=NETV.follow();
 const row=(id,name,v,extra)=>'<div class="row" style="align-items:center;margin:4px 0"><div style="flex:1;min-width:0;text-align:left">'+(NET.speaking&&NET.speaking.has(id)?'<span style="color:#5dff8a">● </span>':'')+'<b>'+esc(name)+'</b> <span style="color:#9fb4c4">['+esc(NETV.roleOf(id))+']</span>'+(NET.rtt[id]!=null?' <span style="color:'+(NET.rtt[id]>150?'#ffd34d':'#7f93a3')+'">'+NET.rtt[id]+'ms</span>':'')+(v?' · '+esc(NETV.where(v))+' · '+esc(NETV.label(v)):'')+(extra||'')+'</div>'+(v?'<button data-fol="'+id+'" style="flex:0 0 auto;min-width:96px;min-height:34px">'+(fol===id?'따라가는 중':'시점 따라가기')+'</button>':'')+'</div>';
 if(NET.mode==='host'){for(let i=1;i<=NET.max;i++){const p=NET.peers.get(i);if(!p){continue}
   const st_=p.state==='open'?(NET.HO&&NET.HO.to===i?' <span style="color:#5dff8a">조종 중</span>':''):p.state==='closed'?' <span style="color:#ff9b9b">끊김</span>':' <span style="color:#ffd34d">연결 중…</span>';
   h+=row(i,pname(i),p.state==='open'?NETV.peers.get(i):null,st_);
   if(p.state==='closed')h+='<div class="row"><button data-re="'+i+'">'+esc(pname(i))+' 다시 연결</button><button data-kick="'+i+'">자리 비우기</button></div>';
   else if(p.state==='open')h+='<div class="row" style="margin:0 0 6px;align-items:center"><select data-role="'+i+'" style="flex:0 0 auto;min-height:30px;min-width:84px">'+NETV.ROLES.map(r=>'<option'+(NETV.roleOf(i)===r?' selected':'')+'>'+r+'</option>').join('')+'</select>'+(NET.HO&&NET.HO.to===i?'<button data-ho="'+i+'" style="min-height:30px">조종권 회수'+(NET.HO.mode==='eng'?' (스로틀·버튼)':'')+'</button>':'<button data-ho="'+i+'" style="min-height:30px">조종권 넘기기</button><button data-hoe="'+i+'" style="min-height:30px">스로틀·버튼만</button>')+'<button data-hub="'+i+'" style="min-height:30px">방장 넘기기</button><button data-kick="'+i+'" style="min-height:30px">내보내기</button></div>'}}
 else{for(const v of NETV.list())h+=row(v.id,v.name,v,NET.HO&&NET.HO.to===v.id?' <span style="color:#5dff8a">조종 중</span>':'');if(NET.HO&&NET.HO.me)h+='<div class="row"><button id="nGive">조종권 반납</button></div>'}

 return h+(window.NETM?NETM.note():'')}
function inviteBox(){if(!inv.code)return '';return '<p>새 참가자: 앱의 \'참가하기\'에서 \'카메라로 QR 스캔\'으로 이 QR을 찍게 하세요. 코드 글자를 직접 보내도 돼요.</p><div class="qr">'+qrSvg(inv.code)+'</div><textarea id="nCode" readonly>'+esc(inv.code)+'</textarea><div class="row"><button id="nCopy">코드 복사</button><button id="nShare">공유</button></div>'+
 '<p>참가자가 보여 주는 응답 QR을 스캔하거나 코드를 붙여 넣으세요.</p><textarea id="nAns" placeholder="응답 코드"></textarea><div class="row"><button id="nScan">카메라로 QR 스캔</button><button id="nPasteA">붙여넣고 연결</button></div><div class="row"><button id="nGo">연결</button></div>'}
function diagBox(){const t=NET.diag&&NET.diag.text||[...NET.peers.values()].map(p=>p.diag).find(Boolean)||'';if(!t)return '';
 return '<p style="color:#ffd34d">연결이 안 되는 것 같아요. '+esc(t)+'</p>'+(NET.useStun()?'<div class="row"><button id="nStun">인터넷 경유(STUN) 끄기 (켜짐)</button></div>':'<div class="row"><button id="nStun">인터넷 경유(STUN) 켜기</button></div>')}
const chatHtml=()=>NETV.chat.slice(-30).map(m=>'<div><b>'+esc(m.name)+'</b> '+esc(m.x)+'</div>').join('');
function chatPaint(){const l=$('nChatLog');if(l){l.innerHTML=chatHtml();l.scrollTop=l.scrollHeight}}
function chatBox(){return '<div id="nChatLog" style="max-height:110px;overflow:auto;text-align:left;font-size:12px;background:#0b141d;border-radius:8px;padding:6px 8px;margin:6px 0"></div><div class="row"><input id="nChatIn" class="nm" style="flex:1;min-width:0" maxlength="200" placeholder="메시지 (Enter로 보내기)"><button id="nChatGo" style="flex:0 0 72px;min-width:72px">보내기</button></div>'}
function voiceBox(){return '<div class="row"><button id="nMic">'+(NET.micState==='on'?'마이크 끄기 (켜짐)':'마이크 켜기')+'</button></div><div class="row" style="align-items:center"><span>상대 음량</span><input id="nVol" type="range" min="0" max="100" value="'+Math.round(NET.vol*100)+'" style="flex:1"></div><p>마이크를 켜면 모두에게 들려요(방장이 섞어서 전달). 같은 방에 있으면 헤드폰을 쓰세요.</p>'}
function render(){
 let h='<h3>함께 비행</h3>';const s=NET.state;
 if(NET.mode==='host'){const n=NET.count();
  h+='<p class="'+(n?'ok':'')+'">'+(n?'참가자 '+n+'명 연결됨'+(inMenuNow()?' — 비행을 시작하면 모두 같은 설정으로 시작해요':''):'참가자를 기다리는 중')+' (최대 '+NET.max+'명)</p>'+people()+inviteBox()+diagBox()+
  '<div class="row"><button id="nAdd">참가자 추가</button></div>'+(n?chatBox()+voiceBox():'')+nameRow()+'<div class="row"><button id="nDis">방 닫기</button><button id="nX">닫기</button></div>'}
 else if(NET.mode==='guest'&&s==='open'){h+='<p class="ok">'+(inMenuNow()?'연결됨 — 방장이 비행을 시작하기를 기다리는 중':'연결됨 — 방장의 비행을 함께 보고 있어요')+'</p>'+people()+chatBox()+voiceBox()+nameRow()+'<p>방장이 기장이고 참가자는 객실에서 같은 기체를 타요.</p><div class="row"><button id="nDis">연결 끊기</button><button id="nX">닫기</button></div>'}
 else if(NET.mode==='guest'&&s==='closed'){h+='<p style="color:#ff9b9b">연결이 끊겼어요.</p>'+diagBox()+'<p>방장 화면의 \'다시 연결\'로 새 QR을 만들게 하고 스캔하면 비행이 이어져요. 그동안 이 기기에서 계속 비행해도 돼요.</p><div class="row"><button id="nScan">카메라로 QR 스캔</button><button id="nPasteI">붙여넣기</button></div><textarea id="nIn" placeholder="연결 코드"></textarea><div class="row"><button id="nJoinGo">다시 연결</button><button id="nDis">나가기</button></div><div class="row"><button id="nX">이 기기에서 계속 비행</button></div>'}
 else if(NET.mode==='guest'&&(view==='ans'||s==='wait'||s==='offer')){h+='<p>방장에게 아래 응답 코드를 보여 주세요. 방장이 카메라로 QR을 찍으면 코드가 텍스트로 나와요. 복사해서 방장 화면에 붙여 넣으면 연결돼요.</p>'+(acode?'<div class="qr">'+qrSvg(acode)+'</div>':'')+'<textarea id="nCode" readonly>'+esc(acode||'만드는 중…')+'</textarea><div class="row"><button id="nCopy">코드 복사</button><button id="nShare">공유</button></div>'+diagBox()+nameRow()+'<div class="row"><button id="nBack">처음으로</button></div>'}
 else if(view==='join'){h+='<p>방장 화면의 QR을 카메라로 스캔하거나, 받은 연결 코드를 붙여 넣으세요.</p>'+nameRow()+'<textarea id="nIn" placeholder="연결 코드"></textarea><div class="row"><button id="nScan">카메라로 QR 스캔</button></div><div class="row"><button id="nPasteI">붙여넣기</button><button id="nJoinGo">참가</button></div><div class="row"><button id="nBack">뒤로</button></div>'}
 else if(view==='match'){h+='<p>방장과 맵 또는 기종이 달라요. 같은 설정으로 다시 열고 자동으로 이어 갈게요.</p><div class="row"><button id="nReopen">맞춰서 다시 열기</button><button id="nBack">뒤로</button></div>'}
 else{h+='<p>서버 없이 같은 Wi-Fi의 기기끼리 한 기체를 함께 타요(방장 1명 + 참가자 최대 '+NET.max+'명, 권장은 방장 포함 4명). 기종·제조사는 상관없어요. QR을 한 번씩 주고받아 연결해요. 시작 화면에서도 방을 만들 수 있어요.</p>'+nameRow()+'<div class="row"><button id="nHost">방 만들기 (기장)</button><button id="nJoin">참가하기 (승객)</button></div><div class="row"><button id="nX">닫기</button></div>'}
 h+='<div class="msg'+(ok?' ok':'')+'" id="nMsg">'+esc(msg||ok||'')+'</div>';pn.innerHTML=h;bind()}
async function invite(id){msg=ok='';inv={id:0,code:''};render();try{inv.code=id?await NET.reoffer(id):await NET.addPeer();inv.id=id||[...NET.peers.values()].filter(p=>p.code===inv.code).map(p=>p.id)[0]||0}catch(e){msg=e.message}render()}
async function answerWith(t){msg=ok='';try{await NET.acceptAnswer(t);ok='연결 중…'}catch(e){msg=e.message}render()}
function bind(){const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('nX',close);on('nBack',()=>{NET.close();view='home';acode='';inv={id:0,code:''};msg=ok='';render()});
 on('nDis',()=>{NET.close();view='home';acode='';inv={id:0,code:''};msg=ok='';render()});
 on('nHost',async()=>{view='home';msg=ok='';inv={id:0,code:''};render();try{inv.code=await NET.createRoom(meta());inv.id=1}catch(e){msg='방을 만들지 못했어요: '+e.message}render()});
 on('nAdd',()=>{const n=[...NET.peers.values()].filter(p=>p.state==='open'||p.state==='wait').length;if(n>=3&&!confirm('방장 포함 4명을 넘기면 방장 기기에 부담이 커져요. 방장 기기가 아주 고사양이 아니면 4명까지를 권장해요. 계속할까요?'))return;invite(0)});
 on('nJoin',()=>{view='join';msg=ok='';render()});
 on('nCopy',async()=>{const c=NET.mode==='host'?inv.code:acode;ok=(await copy(c))?'복사했어요':'';msg=ok?'':'길게 눌러 직접 복사해 주세요';render()});
 on('nShare',()=>{const c=NET.mode==='host'?inv.code:acode;if(navigator.share)navigator.share({text:c}).catch(()=>{});else{msg='이 브라우저는 공유를 지원하지 않아요 — 복사를 눌러 주세요';render()}});
 on('nMic',async()=>{msg=ok='';try{await NET.setMic(NET.micState!=='on')}catch(e){msg=e.message}render()});
 {const v=$('nVol');if(v)v.oninput=()=>NET.setVolume(v.value/100)}
 on('nGo',()=>answerWith(normCode(($('nAns')||{}).value||'')));
 on('nPasteA',async()=>{const t=normCode(await paste());if(/^FS[12][ra]/.test(t)){if($('nAns'))$('nAns').value=t;answerWith(t)}else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nPasteI',async()=>{const t=normCode(await paste());if(/^FS[12][zo]/.test(t)&&$('nIn')){$('nIn').value=t;joinWith(t)}else{msg='붙여넣지 못했어요 — 칸을 길게 눌러 붙여 넣어 주세요';render()}});
 on('nJoinGo',()=>joinWith(normCode(($('nIn')||{}).value||'')));
 on('nScan',async()=>{msg=ok='';let t='';try{t=normCode(await scanQR())}catch(e){msg=e.message;return render()}
  if(/^FS[12][ra]/.test(t)&&NET.mode==='host')answerWith(t);
  else if(/^FS[12][zo]/.test(t)&&NET.mode!=='host')joinWith(t);
  else{msg='이 화면에서 쓸 수 없는 QR이에요';render()}});
 on('nStun',()=>{NET.setStun(!NET.useStun());ok=NET.useStun()?'인터넷 경유를 켰어요 — 코드를 새로 만들어 다시 주고받으세요':'인터넷 경유를 껐어요 — 코드를 새로 만들어 다시 주고받으세요';render()});
 pn.querySelectorAll('[data-fol]').forEach(b=>b.onclick=()=>{const id=+b.dataset.fol;NETV.setFollow(NETV.follow()===id?-1:id);render()});
 on('nGive',()=>{NET.HO.giveBack();render()});
 pn.querySelectorAll('[data-ho]').forEach(b=>b.onclick=()=>{const id=+b.dataset.ho;if(NET.HO.to===id)NET.HO.take();else{NET.HO.give(id,'full');if(NETV.roleOf(id)==='승객')NETV.setRole(id,'부기장')}render()});
 pn.querySelectorAll('[data-hub]').forEach(b=>b.onclick=()=>{const id=+b.dataset.hub;if(confirm(pname(id)+'님에게 방장을 넘길까요? 비행 상태가 그대로 넘어가고 나는 참가자가 돼요.')){NETM.handover(id);render()}});
 pn.querySelectorAll('[data-hoe]').forEach(b=>b.onclick=()=>{const id=+b.dataset.hoe;NET.HO.give(id,'eng');if(NETV.roleOf(id)==='승객')NETV.setRole(id,'부기장');render()});
 pn.querySelectorAll('[data-role]').forEach(b=>b.onchange=()=>{NETV.setRole(+b.dataset.role,b.value);render()});
 {const ci=$('nChatIn'),go=()=>{if(ci&&NETV.say(ci.value))ci.value='';chatPaint()};if(ci)ci.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};on('nChatGo',go);chatPaint()}
 pn.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>invite(+b.dataset.re));
 pn.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>{NET.drop(+b.dataset.kick);render()});
 {const nm=$('nName');if(nm)nm.oninput=()=>NETV.setName(nm.value)}
 on('nReopen',()=>{const m=pend.m;try{sessionStorage.setItem('fs_join',pend.code);localStorage.setItem('sim_ac',String(m.aci));localStorage.setItem('sim_map',String(m.size))}catch(e){}
  location.href=location.pathname+'?seed='+m.seed+'&size='+m.size})}
let pend={};
async function joinWith(t){msg=ok='';acode='';if(busy)return;busy=1;try{const m=await NET.peek(t);
  if(m.seed!==SEED||m.size!==MAPKEY||m.aci!==ACI){pend={m,code:t.replace(/\s+/g,'')};view='match';busy=0;return render()}
  acode=await NET.joinRoom(t);view='ans'}catch(e){msg='참가하지 못했어요: '+e.message}busy=0;render()}
const R_=()=>{updateChip();if(pn.classList.contains('open')&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('#netPn input,#netPn textarea')))render()};
NET.on('mic',R_);NET.on('state',R_);NET.on('peers',R_);NET.on('diag',R_);NET.on('speak',R_);NET.on('stats',R_);NETV.onChat(chatPaint);
NET.on('open',id=>{ok='';if(NET.mode==='host'&&inv.id===id)inv={id:0,code:''};updateChip();if(pn.classList.contains('open')){render();const w=NET.mode==='guest'&&inMenuNow();if(!w&&!inMenuNow())setTimeout(()=>{if(NET.mode==='guest'||!NET.peers.size||![...NET.peers.values()].some(p=>p.state==='wait'))close()},1500)}});
NET.on('m:hello',()=>setTimeout(()=>{if(pn.classList.contains('open')&&NET.state==='open'&&NET.mode==='guest')close()},600));
NETV.on(R_);
NET.on('close',o=>{updateChip();msg=NET.mode==='guest'?'':(o&&o.id>0?pname(o.id)+' 연결이 끊겼어요':'');if(NET.mode==='guest'&&o&&o.why!=='local'){pn.classList.remove('full');open()}else if(pn.classList.contains('open'))render()});
function updateChip(){const s=NET.state;
 if(NET.mode&&(s==='open'||(NET.mode==='host'&&NET.peers.size))){const n=NET.count(),names=NETV.list().filter(v=>NET.mode==='guest'||NET.peers.get(v.id)&&NET.peers.get(v.id).state==='open').map(v=>v.name).slice(0,3).join(', ');
  chip.textContent='함께 비행 · '+NETV.me()+(names?' + '+names:'')+(NET.mode==='host'&&!n?' (대기)':'')+(NET.micState==='on'?' · 마이크 켜짐':'');chip.style.display='block'}
 else if(NET.mode==='guest'&&s==='closed'){chip.textContent='함께 비행 · 연결 끊김 (눌러서 다시 연결)';chip.style.display='block'}
 else if(s==='wait'||s==='offer'){chip.textContent='함께 비행 · 연결 대기';chip.style.display='block'}else chip.style.display='none'}
chip.onclick=open;
/* 진입점: 시작 메뉴 버튼 + 툴바 버튼 */
{const home=document.querySelector('#menu [data-pg="home"]');if(home){const b=document.createElement('button');b.id='netMenuBtn';b.textContent='함께 비행 (멀티)';b.onclick=open;home.appendChild(b)}
 const tb=$('tb');if(tb){const b=document.createElement('button');b.id='tbnet';b.textContent='함께 비행';b.title='같은 Wi-Fi의 기기와 한 기체를 함께 (서버 없음)';b.onclick=open;tb.appendChild(b)}}
/* 공유 링크(#fsc=연결코드)로 열린 경우(옛 방식): 전체 화면 참가 화면으로 바로 들어가 자동 참가한다 */
try{const m=/^#fsc=(FS[12][zo]\.[\w\-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);pn.classList.add('full');view='join';open();joinWith(m[1])}}catch(e){}
/* 다시 열린 뒤 자동 참가 */
try{const j=sessionStorage.getItem('fs_join');if(j){sessionStorage.removeItem('fs_join');view='join';pn.classList.add('full');open();joinWith(j)}}catch(e){}
})();

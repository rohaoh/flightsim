/* ===== 함께 비행(P2P) 1/3: 연결 계층 (방장 허브 · 다중 참가자 + 음성 대화) =====
 서버 없이 기기끼리 직접 연결한다(WebRTC DataChannel). 같은 공유기(LAN)에서는 외부 서버·STUN 없이도 연결된다.
 구조: 방장이 허브. 참가자마다 방장과 따로 연결한다(최대 NET.max 명). 참가자끼리는 직접 잇지 않고 방장이 중계한다.
 연결 순서(참가자 한 명당): 방장 NET.addPeer() → 연결 코드 → 참가자 NET.joinRoom(code) → 응답 코드 → 방장 NET.acceptAnswer(code).
  (NET.createRoom(meta) 는 방을 만들고 첫 참가자 코드를 돌려준다.) 코드는 SDP 에서 꼭 필요한 값만 담은 짧은 문자열(FS2o./FS2a.).
 - 재연결: 끊긴 참가자 자리를 NET.reoffer(id) 로 다시 열고 새 코드를 주고받는다(같은 방 토큰이면 참가자는 비행을 이어 간다).
 - 빠른 채널(순서·재전송 없음): 상태 스냅샷 / 신뢰 채널: hello·이벤트·채팅. 받은 메시지는 JSON 으로만 받고 64KB 를 넘으면 버린다.
 - 보내기: 방장 sendR/sendF(t,d,to?) = 모든 참가자(또는 to 한 명), 참가자는 방장에게. NET.RELAY 에 든 종류는 방장이 다른 참가자에게 전달한다(보낸 사람 id 를 같이).
 - 받기: NET.on('m:종류',(데이터,보낸이id)).
 - 음성: 방장이 믹서. 참가자 목소리와 방장 마이크를 섞어 각 참가자에게 (그 사람 목소리는 빼고) 보낸다. 마이크는 켤 때만 열린다(재협상 없음).
 - 연결이 안 될 때: 후보 주소를 비교해 원인을 짐작해 알려 준다(NET.diag). 인터넷 경유(STUN)는 NET.setStun(true).
 `?nonet` 로 끈다. */
(function(){'use strict';
if(/[?&]nonet/.test(location.search)||typeof RTCPeerConnection==='undefined'){window.NET={ok:0};return}
const NET=window.NET={ok:1,mode:null,state:'idle',peers:new Map(),mesh:new Map(),id:0,room:'',meta:null,h:{},max:7,vol:1,mic:null,micState:'off',t0:0,diag:null};
NET.RELAY=new Set(['V','W','Ch','Sg']);
NET.speaking=new Set();NET.rtt={};
NET.emitHO=()=>emit('peers');
const emit=(n,a,b)=>{for(const f of NET.h[n]||[])try{f(a,b)}catch(e){console.error('[net]',n,e)}};
NET.on=(n,f)=>{(NET.h[n]||(NET.h[n]=[])).push(f)};
const setState=s=>{if(NET.state!==s){NET.state=s;emit('state',s)}};
const rid=()=>{const u=new Uint8Array(6);crypto.getRandomValues(u);return b64(u)};
/* ---- 코드 만들기/읽기 ---- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pipe(u8,Ctor,mode){const cs=new Ctor(mode),w=cs.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())}
const HEX=u=>Array.from(u,x=>(x<16?'0':'')+x.toString(16).toUpperCase()).join(':');
function pack(sdp,m,i,r){const L=sdp.split(/\r?\n/),g=re=>{for(const l of L){const k=re.exec(l);if(k)return k[1]}return ''};
 const fp=g(/^a=fingerprint:sha-256 (\S+)/).split(':').map(h=>parseInt(h,16)),set=g(/^a=setup:(\S+)/),c=[];
 let sec=0;for(const l of L){if(/^m=/.test(l)){if(++sec>1)break}const k=/^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)/.exec(l);if(k)c.push([+k[1],k[2],+k[3],k[4]==='host'?0:1])}
 if(!c.length)throw new Error('이 네트워크에서 연결 주소를 찾지 못했어요 (VPN·방화벽·브라우저의 로컬 네트워크 권한을 확인하세요)');
 const o={u:g(/^a=ice-ufrag:(\S+)/),p:g(/^a=ice-pwd:(\S+)/),f:b64(new Uint8Array(fp)),s:set==='active'?1:set==='passive'?2:0,c};if(m)o.m=m;if(i!=null)o.i=i;if(r)o.r=r;return o}
function unpack(o,offer){if(!o||!o.u||!o.p||!o.f||!Array.isArray(o.c))throw new Error('코드 내용이 올바르지 않아요');
 const fp=HEX(unb64(o.f)),setup=offer?'actpass':(o.s===2?'passive':'active'),cand=o.c.map((x,i)=>'a=candidate:'+(i+1)+' 1 udp '+(x[0]|0)+' '+String(x[1]).replace(/[^\w.:\-]/g,'')+' '+(x[2]|0)+' typ '+(x[3]?'srflx raddr 0.0.0.0 rport 0':'host')).join('\r\n'),
 sec='a=ice-ufrag:'+o.u+'\r\na=ice-pwd:'+o.p+'\r\na=ice-options:trickle\r\na=fingerprint:sha-256 '+fp+'\r\na=setup:'+setup+'\r\n';
 return 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0 1\r\na=msid-semantic: WMS\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\nc=IN IP4 0.0.0.0\r\na=rtcp:9 IN IP4 0.0.0.0\r\n'+cand+'\r\n'+sec+'a=mid:0\r\na=sendrecv\r\na=rtcp-mux\r\na=rtpmap:111 opus/48000/2\r\na=fmtp:111 minptime=10;useinbandfec=1\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n'+cand+'\r\n'+sec+'a=mid:1\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n'}
const enc2=(k,o)=>'FS2'+k+'.'+b64(new TextEncoder().encode(JSON.stringify(o)));
async function decode(code){code=String(code||'').replace(/\s+/g,'');
 {const m2=/^FS2([oa])\.([A-Za-z0-9_-]+)$/.exec(code);if(m2){let o;try{o=JSON.parse(new TextDecoder().decode(unb64(m2[2])))}catch(e){throw new Error('코드 형식이 올바르지 않아요')}return{t:m2[1],sdp:unpack(o,m2[1]==='o'),m:o.m||{},i:o.i==null?null:o.i|0,r:o.r||'',c:o.c}}}
 const m=/^FS1([zr])\.([A-Za-z0-9_-]+)$/.exec(code);if(!m)throw new Error('코드 형식이 올바르지 않아요');
 let u=unb64(m[2]);if(m[1]==='z'){if(typeof DecompressionStream==='undefined')throw new Error('이 브라우저는 압축 코드를 읽지 못해요');u=await pipe(u,DecompressionStream,'deflate-raw')}
 const o=JSON.parse(new TextDecoder().decode(u));if(!o||!o.sdp)throw new Error('코드 내용이 비어 있어요');return{t:o.t,sdp:o.sdp,m:o.m||{},i:null,r:'',c:[]}}
NET.peek=async code=>{const o=await decode(code);return Object.assign({},o.m,{_i:o.i,_r:o.r})};
/* ---- 인터넷 경유(STUN) 설정 ---- */
NET.useStun=()=>/[?&]stun/.test(location.search)||(()=>{try{return localStorage.getItem('fs_stun')==='1'}catch(e){return false}})();
NET.setStun=v=>{try{localStorage.setItem('fs_stun',v?'1':'0')}catch(e){}};
/* ---- 연결 실패 원인 짐작 ---- */
const priv=a=>/^(10\.|192\.168\.|169\.254\.)/.test(a)||/^172\.(1[6-9]|2\d|3[01])\./.test(a)||/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a);
const v4=a=>/^\d+\.\d+\.\d+\.\d+$/.test(a),net24=a=>a.split('.').slice(0,3).join('.');
NET.diagnose=p=>{const L=(p.lc||[]).map(x=>x[1]),R=(p.rc||[]).map(x=>x[1]),ml=a=>/\.local$/.test(a),out=[];
 if(!L.length||!R.length)return '상대 기기의 연결 주소를 알 수 없어요. 코드를 다시 만들어 주고받아 보세요.';
 const lv=L.filter(v4),rv=R.filter(v4);
 if(lv.length&&rv.length){const same=lv.some(a=>rv.some(b=>net24(a)===net24(b)));
  if(!same&&lv.every(priv)&&rv.every(priv))out.push('두 기기가 서로 다른 네트워크에 있는 것 같아요 (내 주소 '+lv[0]+' / 상대 '+rv[0]+'). 같은 와이파이에 연결해 주세요. 한쪽이 LTE·5G이거나 다른 공유기면 연결이 안 돼요.');
  else if(!same)out.push('두 기기의 공인/사설 주소가 달라요. 같은 와이파이에 있는지 확인하세요. 서로 다른 망이면 아래 \'인터넷 경유\'를 켜고 코드를 다시 만들어 보세요.');
  else out.push('같은 와이파이인데도 연결이 안 돼요. 공용·게스트 와이파이의 \'기기 간 통신 차단(AP 격리)\'이 켜져 있을 수 있어요. 집 공유기의 일반 와이파이나 휴대폰 핫스팟을 써 보세요.')}
 else if(L.some(ml)||R.some(ml))out.push('기기 주소가 숨겨져(mDNS) 있어서 같은 네트워크인지 확인할 수 없어요. 같은 와이파이인지 확인하고, 공용 와이파이의 기기 간 통신 차단이나 VPN·방화벽이 없는지 보세요.');
 else out.push('연결 경로를 찾지 못했어요. 같은 와이파이인지, VPN이 꺼져 있는지 확인하세요.');
 if(!NET.useStun())out.push('인터넷 경유(STUN)를 켜면 다른 망끼리도 연결될 때가 있어요(일부 공유기에선 안 돼요). 켠 뒤 코드를 다시 만들어 주세요.');
 return out.join(' ')};
/* ---- 참가자 자리(peer) ---- */
const iceCfg=()=>({iceServers:NET.useStun()?[{urls:'stun:stun.l.google.com:19302'}]:[]});
function mkPeer(id,mesh){const M=mesh?NET.mesh:NET.peers,old=M.get(id);if(old)killPeer(old,1);
 const pc=new RTCPeerConnection(iceCfg()),p={id,pc,fast:null,rel:null,open:0,state:'offer',lc:[],rc:[],code:'',dead:0,gt:0,wd:0,diag:'',mesh:mesh?1:0};M.set(id,p);
 pc.ontrack=e=>onTrack(p,e);pc.onconnectionstatechange=()=>connState(p);return p}
function killPeer(p,quiet){p.dead=1;clearTimeout(p.gt);clearTimeout(p.wd);try{if(p.fast)p.fast.onclose=null;if(p.rel)p.rel.onclose=null;p.pc.close()}catch(e){}
 try{if(p.ael){p.ael.srcObject=null;p.ael.remove();p.ael=null}}catch(e){}try{if(p.src)p.src.disconnect();if(p.dst)p.dst.disconnect()}catch(e){}p.src=p.dst=null;p.open=0;if(!quiet)hubMix()}
function aggState(){let s='idle';if(NET.mode==='host'){let any=0,w=0;for(const p of NET.peers.values()){if(p.state==='open')any=1;else if(p.state==='offer'||p.state==='wait')w=1}s=any?'open':w?'wait':NET.peers.size?'closed':'idle'}
 else if(NET.mode==='guest'){const p=NET.peers.get(0);s=p?p.state:'idle'}setState(s)}
function lose(p,why){if(p.mesh){if(p.dead)return;killPeer(p);p.state='closed';if(NET.mesh.get(p.id)===p)NET.mesh.delete(p.id);emit('mclose',{id:p.id,why});return}
 if(p.dead&&p.state==='closed')return;const was=p.open||p.state==='wait';killPeer(p);if(!was)return;p.state='closed';
 if(why==='failed'||!p.open)p.diag=NET.diagnose(p);p.why=why;aggState();emit('close',{id:p.id,why,diag:p.diag});emit('peers')}
function connState(p){if(p.dead)return;const s=p.pc.connectionState;clearTimeout(p.gt);
 if(s==='disconnected')p.gt=setTimeout(()=>lose(p,'disconnected'),8000);else if(s==='failed'||s==='closed')lose(p,s)}
function watch(p,ms){clearTimeout(p.wd);p.wd=setTimeout(()=>{if(!p.dead&&!p.open&&p.state==='wait'){p.diag=NET.diagnose(p);NET.diag={id:p.id,text:p.diag};emit('diag',NET.diag)}},ms)}
function wire(p,ch){ch.binaryType='arraybuffer';
 ch.onopen=()=>{if(p.dead||p.open||!p.fast||!p.rel||p.fast.readyState!=='open'||p.rel.readyState!=='open')return;p.open=1;p.state='open';if(p.mesh){clearTimeout(p.wd);emit('mopen',p.id);return}p.diag='';NET.diag=null;clearTimeout(p.wd);NET.t0=performance.now();aggState();if(NET.mode==='host')hubPeerOpen(p);emit('open',p.id);emit('peers')};
 ch.onclose=()=>{if(p.open)lose(p,'channel')};
 ch.onmessage=e=>{const d=e.data;if(typeof d!=='string'||d.length>65536)return;let o;try{o=JSON.parse(d)}catch(_){return}if(!o||typeof o.t!=='string')return;
  if(NET.mode==='host'&&!p.mesh&&NET.RELAY.has(o.t)){const s=JSON.stringify({t:o.t,d:o.d,f:p.id});for(const q of NET.peers.values())if(q!==p&&q.open&&q.rel&&q.rel.readyState==='open')try{q.rel.send(s)}catch(_){}}
  const from=NET.mode==='host'||p.mesh?p.id:(typeof o.f==='number'?o.f:0);emit('msg',o,from);emit('m:'+o.t,o.d,from)}}
const gather=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);res()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(res,3500)});
/* ---- 방장: 방 만들기 / 참가자 자리 열기 ---- */
NET.createRoom=async meta=>{NET.close(true);NET.mode='host';NET.id=0;NET.meta=meta||{};NET.room=rid();return NET.addPeer()};
async function offerFor(id){const p=mkPeer(id),pc=p.pc;pc.addTransceiver('audio',{direction:'sendrecv'});p.fast=pc.createDataChannel('f',{ordered:false,maxRetransmits:0});p.rel=pc.createDataChannel('r');wire(p,p.fast);wire(p,p.rel);
 setState('offer');await pc.setLocalDescription(await pc.createOffer());await gather(pc);
 const o=pack(pc.localDescription.sdp,NET.meta,id,NET.room);p.lc=o.c;p.state='wait';aggState();p.code=enc2('o',o);emit('peers');return p.code}
NET.addPeer=async()=>{if(NET.mode!=='host')throw new Error('먼저 방을 만들어 주세요');
 let id=0;for(let i=1;i<=NET.max;i++){const q=NET.peers.get(i);if(!q||q.state==='closed'){id=i;break}}
 if(!id)throw new Error('방이 가득 찼어요 (참가자 최대 '+NET.max+'명)');return offerFor(id)};
NET.reoffer=async id=>{if(NET.mode!=='host'||!NET.peers.has(id))throw new Error('다시 열 자리가 없어요');return offerFor(id)};
NET.acceptAnswer=async code=>{if(NET.mode!=='host')throw new Error('먼저 방을 만들어 주세요');const o=await decode(code);
 const p=NET.peers.get(o.i==null?[...NET.peers.keys()].find(k=>NET.peers.get(k).state==='wait'):o.i);if(!p||p.dead)throw new Error('이 응답 코드에 맞는 참가자 자리가 없어요. 코드를 새로 만들어 주세요');
 if(o.r&&o.r!==NET.room)throw new Error('다른 방의 응답 코드예요');
 p.rc=o.c||[];await p.pc.setRemoteDescription({type:'answer',sdp:o.sdp});watch(p,18000)};
NET.drop=id=>{const p=NET.peers.get(id);if(!p)return;killPeer(p);NET.peers.delete(id);aggState();emit('close',{id,why:'kick'});emit('peers')};
/* ---- 참가자: 들어가기 ---- */
NET.joinRoom=async code=>{const o=await decode(code);NET.close(true);NET.mode='guest';NET.meta=o.m||{};NET.id=o.i==null?1:o.i;NET.room=o.r||'';
 const p=mkPeer(0),pc=p.pc;p.rc=o.c||[];
 pc.ondatachannel=e=>{const ch=e.channel;if(ch.label==='f')p.fast=ch;else p.rel=ch;wire(p,ch);if(ch.readyState==='open')ch.onopen()};
 setState('offer');await pc.setRemoteDescription({type:'offer',sdp:o.sdp});for(const t of pc.getTransceivers())if(t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio')try{t.direction='sendrecv'}catch(e){}
 await pc.setLocalDescription(await pc.createAnswer());await gather(pc);const a=pack(pc.localDescription.sdp,null,NET.id,NET.room);p.lc=a.c;p.state='wait';aggState();watch(p,25000);emit('peers');return enc2('a',a)};

/* ---- 참가자끼리 직접 연결(메쉬): 방장 이전을 위해 미리 열어 둔다. 신호(SDP)는 방장 중계('Sg')로 주고받는다 ---- */
async function meshNew(id,offer){const p=mkPeer(id,1),pc=p.pc;p.state='wait';p.wd=setTimeout(()=>{if(!p.dead&&!p.open)lose(p,'timeout')},25000);
 if(offer){pc.addTransceiver('audio',{direction:'sendrecv'});p.fast=pc.createDataChannel('f',{ordered:false,maxRetransmits:0});p.rel=pc.createDataChannel('r');wire(p,p.fast);wire(p,p.rel)}
 else pc.ondatachannel=e=>{const ch=e.channel;if(ch.label==='f')p.fast=ch;else p.rel=ch;wire(p,ch);if(ch.readyState==='open')ch.onopen()};
 return p}
NET.meshOffer=async id=>{const p=await meshNew(id,1),pc=p.pc;await pc.setLocalDescription(await pc.createOffer());await gather(pc);return pc.localDescription.sdp};
NET.meshAnswer=async(id,sdp)=>{const p=await meshNew(id,0),pc=p.pc;await pc.setRemoteDescription({type:'offer',sdp});for(const t of pc.getTransceivers())if(t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio')try{t.direction='sendrecv'}catch(e){}
 await pc.setLocalDescription(await pc.createAnswer());await gather(pc);return pc.localDescription.sdp};
NET.meshAccept=async(id,sdp)=>{const p=NET.mesh.get(id);if(!p||p.dead||p.open)return;await p.pc.setRemoteDescription({type:'answer',sdp})};
/* ---- 구조 연결: 방장과 끊긴 참가자가 다른 참가자를 통해 방장에게 새 연결 신호를 보낸다 ---- */
NET.rescueOffer=async()=>{if(NET.mode!=='guest')throw new Error('참가자만 쓸 수 있어요');const p=mkPeer(0),pc=p.pc;pc.addTransceiver('audio',{direction:'sendrecv'});p.fast=pc.createDataChannel('f',{ordered:false,maxRetransmits:0});p.rel=pc.createDataChannel('r');wire(p,p.fast);wire(p,p.rel);
 p.state='wait';aggState();await pc.setLocalDescription(await pc.createOffer());await gather(pc);watch(p,15000);return pc.localDescription.sdp};
NET.rescueAccept=async sdp=>{const p=NET.peers.get(0);if(!p||p.dead||p.open)return;await p.pc.setRemoteDescription({type:'answer',sdp})};
NET.rescueAnswer=async(id,sdp)=>{if(NET.mode!=='host')throw new Error('방장만 쓸 수 있어요');const p=mkPeer(id),pc=p.pc;p.state='wait';
 pc.ondatachannel=e=>{const ch=e.channel;if(ch.label==='f')p.fast=ch;else p.rel=ch;wire(p,ch);if(ch.readyState==='open')ch.onopen()};
 await pc.setRemoteDescription({type:'offer',sdp});for(const t of pc.getTransceivers())if(t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio')try{t.direction='sendrecv'}catch(e){}
 await pc.setLocalDescription(await pc.createAnswer());await gather(pc);aggState();watch(p,20000);return pc.localDescription.sdp};
NET.attachMic=()=>{const p0=NET.peers.get(0);if(NET.mode==='guest'&&p0&&p0.open&&NET.mic){const t=audioTr(p0);if(t){try{t.direction='sendrecv'}catch(e){}t.sender.replaceTrack(NET.mic.getAudioTracks()[0]).catch(()=>{})}}};
NET.meshIds=()=>[...NET.mesh.values()].filter(p=>p.open).map(p=>p.id);
NET.sendM=(id,t,d)=>{const p=NET.mesh.get(id);return !!(p&&p.open&&snd(p.rel,JSON.stringify({t,d})))};
/* ---- 방장 교체: 방장(id 0)과 k 번 참가자가 자리를 맞바꾼다(dead 면 방장은 이미 없고 k 가 0 이 된다). 연결은 그대로 두고 이름표·역할만 바꾼다 ---- */
NET.swapHub=(k,dead)=>{const me=NET.id,all=[...NET.peers.values(),...NET.mesh.values()],was=NET.mode;
 const ren=r=>dead?(r===k?0:r):(r===0?k:r===k?0:r),nid=dead?(me===k?0:me):(me===0?k:me===k?0:me);
 if(was==='host')for(const p of all){try{if(p.src)p.src.disconnect();if(p.dst)p.dst.disconnect()}catch(e){}p.src=p.dst=null;try{const t=audioTr(p);if(t&&t.sender)t.sender.replaceTrack(null).catch(()=>{})}catch(e){}}
 try{if(VX.micSrc)VX.micSrc.disconnect()}catch(e){}VX.micSrc=VX.micGain=VX.micAn=null;
 NET.peers.clear();NET.mesh.clear();
 for(const p of all){if(dead&&p.id===0){killPeer(p,1);continue}if(p.dead)continue;p.id=ren(p.id);p.mesh=(nid!==0&&p.id!==0)?1:0;(p.mesh?NET.mesh:NET.peers).set(p.id,p)}
 NET.id=nid;NET.mode=nid===0?'host':'guest';NET.speaking=new Set();NET.rtt={};
 for(const p of NET.peers.values()){const t=audioTr(p);if(t&&!p.stream&&t.receiver.track)p.stream=new MediaStream([t.receiver.track]);if(p.ael)p.ael.muted=false}
 for(const p of NET.mesh.values())if(p.ael)p.ael.muted=true;
 if(NET.mode==='host'){const c=ctxGet();if(c){for(const p of NET.peers.values())if(p.open)hubPeerOpen(p);
   if(NET.mic){try{VX.micSrc=c.createMediaStreamSource(NET.mic);VX.micGain=c.createGain();VX.micGain.gain.value=NET.micState==='on'?1:0;VX.micSrc.connect(VX.micGain);VX.micAn=c.createAnalyser();VX.micAn.fftSize=1024;VX.micSrc.connect(VX.micAn);hubMix()}catch(e){}}}}
 else{const p0=NET.peers.get(0);for(const p of NET.mesh.values()){try{const t=audioTr(p);if(t)t.sender.replaceTrack(null).catch(()=>{})}catch(e){}}
  if(p0&&NET.mic){const t=audioTr(p0);if(t){try{t.direction='sendrecv'}catch(e){};t.sender.replaceTrack(NET.mic.getAudioTracks()[0]).catch(()=>{})}}
  if(p0&&p0.ael)unlockAudio(p0.ael)}
 aggState();emit('swap',{k,dead:!!dead,was,me:NET.id});emit('peers');
 if(NET.mode==='host'){for(const p of NET.peers.values())if(p.open)emit('open',p.id)}else{const p0=NET.peers.get(0);if(p0&&p0.open)emit('open',0)}};
/* ---- 닫기 ---- */
NET.close=quiet=>{try{if(NET.mic){NET.mic.getTracks().forEach(t=>t.stop());NET.mic=null;NET.micState='off'}}catch(e){}
 try{if(VX.micSrc)VX.micSrc.disconnect()}catch(e){}VX.micSrc=VX.micGain=null;
 const was=NET.state==='open';for(const p of NET.peers.values())killPeer(p,1);NET.peers.clear();for(const p of NET.mesh.values())killPeer(p,1);NET.mesh.clear();
 if(!quiet){NET.mode=null;NET.diag=null;setState('idle');if(was)emit('close',{id:-1,why:'local'})}else{NET.state='idle'}emit('peers')};
/* ---- 보내기 ---- */
const snd=(ch,s)=>{if(!ch||ch.readyState!=='open')return false;try{ch.send(s);return true}catch(e){return false}};
function bcast(kind,t,d,to,f){const s=JSON.stringify(f==null?{t,d}:{t,d,f});let n=0;
 if(NET.mode==='host'){for(const p of NET.peers.values()){if(!p.open||(to!=null&&p.id!==to))continue;if(snd(p[kind],s))n++}}
 else{const p=NET.peers.get(0);if(p&&p.open&&snd(p[kind],s))n++}return n>0}
NET.sendR=(t,d,to,f)=>bcast('rel',t,d,to,f);NET.sendF=(t,d,to,f)=>bcast('fast',t,d,to,f);
NET.open=()=>{for(const p of NET.peers.values())if(p.open)return true;return false};
NET.count=()=>{let n=0;for(const p of NET.peers.values())if(p.open)n++;return n};
NET.openIds=()=>[...NET.peers.values()].filter(p=>p.open).map(p=>p.id);
/* ---- 음성: 방장이 믹서 ---- */
const VX={ctx:null,micSrc:null,micGain:null,micAn:null};
function mkAn(p,c){try{p.an=c.createAnalyser();p.an.fftSize=1024;p.src.connect(p.an)}catch(e){p.an=null}}
const audioTr=p=>p.pc.getTransceivers().find(t=>t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio');
function ctxGet(){if(!VX.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{VX.ctx=new C()}catch(e){return null}}if(VX.ctx.state==='suspended')VX.ctx.resume().catch(()=>{});return VX.ctx}
function hubMix(){if(NET.mode!=='host'||!VX.ctx)return;const ps=[...NET.peers.values()].filter(p=>p.open&&p.dst);
 for(const p of NET.peers.values())if(p.src)try{p.src.disconnect();if(p.an)p.src.connect(p.an)}catch(e){}
 if(VX.micGain)try{VX.micGain.disconnect()}catch(e){}
 for(const d of ps){if(VX.micGain)try{VX.micGain.connect(d.dst)}catch(e){}for(const s of NET.peers.values())if(s!==d&&s.src&&s.open)try{s.src.connect(d.dst)}catch(e){}}}
function hubPeerOpen(p){const c=ctxGet();if(!c)return;p.dst=c.createMediaStreamDestination();const tr=audioTr(p);
 if(tr){try{tr.direction='sendrecv'}catch(e){}tr.sender.replaceTrack(p.dst.stream.getAudioTracks()[0]).catch(()=>{})}
 if(p.stream&&!p.src)try{p.src=c.createMediaStreamSource(p.stream);mkAn(p,c)}catch(e){}hubMix()}
function onTrack(p,e){if(e.track.kind!=='audio')return;const stream=e.streams&&e.streams[0]||new MediaStream([e.track]);p.stream=stream;
 let a=p.ael;if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.style.display='none';document.body.appendChild(a);p.ael=a}
 a.srcObject=stream;a.volume=NET.vol;unlockAudio(a);
 if(NET.mode==='host'){const c=ctxGet();if(c){try{if(p.src)p.src.disconnect();p.src=c.createMediaStreamSource(stream);mkAn(p,c)}catch(x){}hubMix()}}}
function unlockAudio(a){const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{if(!NET._u){NET._u=1;const f=()=>{document.removeEventListener('pointerdown',f,true);NET._u=0;for(const p of NET.peers.values())try{p.ael&&p.ael.play()}catch(e){}if(VX.ctx&&VX.ctx.state==='suspended')VX.ctx.resume()};document.addEventListener('pointerdown',f,true)}})}
NET.unlockAudio=()=>{for(const p of NET.peers.values())if(p.ael&&p.ael.srcObject)unlockAudio(p.ael)};
NET.setVolume=v=>{NET.vol=Math.max(0,Math.min(1,v));for(const p of NET.peers.values())if(p.ael)p.ael.volume=NET.vol};
NET.setMic=async on=>{
 if(!on){if(NET.mic)NET.mic.getAudioTracks().forEach(t=>{t.enabled=false});if(VX.micGain)VX.micGain.gain.value=0;NET.micState=NET.mic?'muted':'off';emit('mic',NET.micState);return NET.micState}
 if(!NET.open()&&!NET.peers.size)throw new Error('연결되어 있지 않아요');
 if(!NET.mic){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('이 브라우저는 마이크를 지원하지 않아요(HTTPS 필요)');
  try{NET.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}catch(e){NET.micState='denied';emit('mic',NET.micState);throw new Error('마이크 사용이 허용되지 않았어요')}
  if(NET.mode==='host'){const c=ctxGet();if(!c)throw new Error('이 브라우저는 음성 믹서를 지원하지 않아요');VX.micSrc=c.createMediaStreamSource(NET.mic);VX.micGain=c.createGain();VX.micSrc.connect(VX.micGain);VX.micAn=c.createAnalyser();VX.micAn.fftSize=1024;VX.micSrc.connect(VX.micAn);hubMix()}
  else{const p=NET.peers.get(0),tr=p&&audioTr(p);if(!tr)throw new Error('음성 통로가 없어요');try{tr.direction='sendrecv'}catch(e){}await tr.sender.replaceTrack(NET.mic.getAudioTracks()[0])}}
 NET.mic.getAudioTracks().forEach(t=>{t.enabled=true});if(VX.micGain)VX.micGain.gain.value=1;NET.micState='on';emit('mic',NET.micState);NET.unlockAudio();return NET.micState};
/* ---- 말하는 중 표시(방장이 소리 크기를 재서 모두에게 알림) + 연결 지연 ---- */
const lvl=an=>{if(!an)return 0;const b=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b);let m=0;for(let i=0;i<b.length;i++){const v=Math.abs(b[i]-128)/128;if(v>m)m=v}return m};
const hold=new Map();
setInterval(()=>{if(NET.mode!=='host'||!VX.ctx)return;const now=performance.now(),on=new Set();
 const chk=(id,an,enabled)=>{if(enabled&&lvl(an)>.04)hold.set(id,now+500);if((hold.get(id)||0)>now)on.add(id)};
 chk(0,VX.micAn,NET.micState==='on');for(const p of NET.peers.values())if(p.open)chk(p.id,p.an,true);
 const a=[...on].sort().join(),b=[...NET.speaking].sort().join();if(a!==b){NET.speaking=on;try{NET.sendR('Sp',[...on])}catch(e){}emit("speak")}},70);
NET.on('m:Sp',a=>{if(NET.mode!=='guest'||!Array.isArray(a))return;NET.speaking=new Set(a.filter(x=>typeof x==='number'));emit('speak')});
NET.on('state',s=>{if(s==='idle'||s==='closed'){NET.speaking=new Set();NET.rtt={};emit('speak')}});
setInterval(async()=>{let ch=0;for(const p of NET.peers.values()){if(!p.open||p.dead)continue;try{const r=await p.pc.getStats();let rt=null;r.forEach(x=>{if(x.type==='candidate-pair'&&(x.nominated||x.selected)&&x.state==='succeeded'&&typeof x.currentRoundTripTime==='number')rt=Math.round(x.currentRoundTripTime*1000)});
  if(rt!=null&&NET.rtt[p.id]!==rt){NET.rtt[p.id]=rt;ch=1}}catch(e){}}if(ch)emit('stats')},2500);
})();

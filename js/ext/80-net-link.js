/* ===== 함께 비행(P2P) 1/3: 연결 계층 (+ 음성 대화) =====
 서버 없이 기기끼리 직접 연결한다(WebRTC DataChannel). 같은 공유기(LAN)에서는 외부 서버·STUN 없이도 연결된다.
 사용: 방장 NET.createRoom(meta) → 연결 코드(문자열) → 참가자에게 전달 → 참가자 NET.joinRoom(code) → 응답 코드 → 방장 NET.acceptAnswer(code).
 코드는 SDP 를 deflate 로 줄여 base64url 로 만든 문자열(약 500~900자)이라 메신저/AirDrop/복사 붙여넣기로 보낼 수 있다.
 - 빠른 채널(순서·재전송 없음): 상태 스냅샷 / 신뢰 채널: hello·이벤트·채팅.
 - 받은 메시지는 JSON 으로만 받고 64KB 를 넘으면 버린다.
 - 음성 대화: 연결 코드에 오디오 통로를 미리 넣어 두고, 마이크는 켤 때(NET.setMic(true)) 같은 통로에 실어 보낸다(재협상 없음). 상대 음성은 숨은 <audio> 로 재생.
   에코를 막으려고 브라우저 기본 에코 제거·잡음 억제를 켠다. 같은 방에서는 헤드폰을 권장.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(/[?&]nonet/.test(location.search)||typeof RTCPeerConnection==='undefined'){window.NET={ok:0};return}
const NET=window.NET={ok:1,mode:null,state:'idle',pc:null,fast:null,rel:null,meta:null,h:{},peerOpen:0,t0:0,vol:1,mic:null,micState:'off',audioEl:null};
const emit=(n,a)=>{for(const f of NET.h[n]||[])try{f(a)}catch(e){console.error('[net]',n,e)}};
NET.on=(n,f)=>{(NET.h[n]||(NET.h[n]=[])).push(f)};
const setState=s=>{if(NET.state!==s){NET.state=s;emit('state',s)}};
/* ---- 코드 만들기/읽기 ---- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pipe(u8,Ctor,mode){const cs=new Ctor(mode),w=cs.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())}
async function encode(o){const raw=new TextEncoder().encode(JSON.stringify(o));
 if(typeof CompressionStream!=='undefined')try{return 'FS1z.'+b64(await pipe(raw,CompressionStream,'deflate-raw'))}catch(e){}
 return 'FS1r.'+b64(raw)}
/* ---- 짧은 코드(FS2): SDP 에서 꼭 필요한 값(ICE 계정·지문·후보 주소)만 뽑아 담고, 받는 쪽이 고정 틀로 SDP 를 다시 만든다 ---- */
const HEX=u=>Array.from(u,x=>(x<16?'0':'')+x.toString(16).toUpperCase()).join(':');
function pack(sdp,m){const L=sdp.split(/\r?\n/),g=re=>{for(const l of L){const k=re.exec(l);if(k)return k[1]}return ''};
 const fp=g(/^a=fingerprint:sha-256 (\S+)/).split(':').map(h=>parseInt(h,16)),set=g(/^a=setup:(\S+)/),c=[];
 let sec=0;for(const l of L){if(/^m=/.test(l)){if(++sec>1)break}const k=/^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)/.exec(l);if(k)c.push([+k[1],k[2],+k[3],k[4]==='host'?0:1])}
 if(!c.length)throw new Error('이 네트워크에서 연결 주소를 찾지 못했어요');
 const o={u:g(/^a=ice-ufrag:(\S+)/),p:g(/^a=ice-pwd:(\S+)/),f:b64(new Uint8Array(fp)),s:set==='active'?1:set==='passive'?2:0,c};if(m)o.m=m;return o}
function unpack(o,offer){if(!o||!o.u||!o.p||!o.f||!Array.isArray(o.c))throw new Error('코드 내용이 올바르지 않아요');
 const fp=HEX(unb64(o.f)),setup=offer?'actpass':(o.s===2?'passive':'active'),cand=o.c.map((x,i)=>'a=candidate:'+(i+1)+' 1 udp '+(x[0]|0)+' '+String(x[1]).replace(/[^\w.:\-]/g,'')+' '+(x[2]|0)+' typ '+(x[3]?'srflx raddr 0.0.0.0 rport 0':'host')).join('\r\n'),
 sec='a=ice-ufrag:'+o.u+'\r\na=ice-pwd:'+o.p+'\r\na=ice-options:trickle\r\na=fingerprint:sha-256 '+fp+'\r\na=setup:'+setup+'\r\n';
 return 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0 1\r\na=msid-semantic: WMS\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\nc=IN IP4 0.0.0.0\r\na=rtcp:9 IN IP4 0.0.0.0\r\n'+cand+'\r\n'+sec+'a=mid:0\r\na=sendrecv\r\na=rtcp-mux\r\na=rtpmap:111 opus/48000/2\r\na=fmtp:111 minptime=10;useinbandfec=1\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n'+cand+'\r\n'+sec+'a=mid:1\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n'}
const enc2=(k,sdp,m)=>'FS2'+k+'.'+b64(new TextEncoder().encode(JSON.stringify(pack(sdp,m))));
async function decode(code){code=String(code||'').replace(/\s+/g,'');
 {const m2=/^FS2([oa])\.([A-Za-z0-9_-]+)$/.exec(code);if(m2){let o;try{o=JSON.parse(new TextDecoder().decode(unb64(m2[2])))}catch(e){throw new Error('코드 형식이 올바르지 않아요')}return{t:m2[1],sdp:unpack(o,m2[1]==='o'),m:o.m||{}}}}const m=/^FS1([zr])\.([A-Za-z0-9_-]+)$/.exec(code);if(!m)throw new Error('코드 형식이 올바르지 않아요');
 let u=unb64(m[2]);if(m[1]==='z'){if(typeof DecompressionStream==='undefined')throw new Error('이 브라우저는 압축 코드를 읽지 못해요');u=await pipe(u,DecompressionStream,'deflate-raw')}
 const o=JSON.parse(new TextDecoder().decode(u));if(!o||!o.sdp)throw new Error('코드 내용이 비어 있어요');return o}
NET.peek=async code=>(await decode(code)).m||{};
/* ---- 연결 ---- */
function newPC(){NET.close(true);const pc=new RTCPeerConnection({iceServers:/[?&]stun/.test(location.search)?[{urls:'stun:stun.l.google.com:19302'}]:[]});NET.pc=pc;NET.peerOpen=0;
 pc.ontrack=e=>{if(e.track.kind!=='audio')return;let a=NET.audioEl;if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.style.display='none';document.body.appendChild(a);NET.audioEl=a}
  a.srcObject=e.streams&&e.streams[0]||new MediaStream([e.track]);a.volume=NET.vol;NET.unlockAudio()};
 pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='connected')setState('open');else if(s==='failed'||s==='closed'||s==='disconnected'){if(NET.state==='open'||NET.state==='wait'){setState('closed');emit('close',s)}}};
 return pc}
function wire(ch){ch.binaryType='arraybuffer';
 ch.onopen=()=>{if(NET.fast&&NET.rel&&NET.fast.readyState==='open'&&NET.rel.readyState==='open'&&!NET.peerOpen){NET.peerOpen=1;NET.t0=performance.now();setState('open');emit('open')}};
 ch.onclose=()=>{if(NET.peerOpen){NET.peerOpen=0;setState('closed');emit('close','channel')}};
 ch.onmessage=e=>{const d=e.data;if(typeof d!=='string'||d.length>65536)return;let o;try{o=JSON.parse(d)}catch(_){return}if(!o||typeof o.t!=='string')return;emit('msg',o);emit('m:'+o.t,o.d)}}
const gather=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);res()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(res,3500)});
NET.createRoom=async meta=>{const pc=newPC();NET.mode='host';NET.meta=meta||{};
 pc.addTransceiver('audio',{direction:'sendrecv'});NET.fast=pc.createDataChannel('f',{ordered:false,maxRetransmits:0});NET.rel=pc.createDataChannel('r');wire(NET.fast);wire(NET.rel);
 setState('offer');await pc.setLocalDescription(await pc.createOffer());await gather(pc);setState('wait');
 return enc2('o',pc.localDescription.sdp,NET.meta)};
NET.joinRoom=async code=>{const o=await decode(code),pc=newPC();NET.mode='guest';NET.meta=o.m||{};
 pc.ondatachannel=e=>{const ch=e.channel;if(ch.label==='f')NET.fast=ch;else NET.rel=ch;wire(ch);if(ch.readyState==='open')ch.onopen()};
 setState('offer');await pc.setRemoteDescription({type:'offer',sdp:o.sdp});for(const t of pc.getTransceivers())if(t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio')try{t.direction='sendrecv'}catch(e){}await pc.setLocalDescription(await pc.createAnswer());await gather(pc);setState('wait');
 return enc2('a',pc.localDescription.sdp)};
NET.acceptAnswer=async code=>{if(NET.mode!=='host'||!NET.pc)throw new Error('먼저 방을 만들어 주세요');const o=await decode(code);await NET.pc.setRemoteDescription({type:'answer',sdp:o.sdp})};
NET.close=quiet=>{try{if(NET.mic){NET.mic.getTracks().forEach(t=>t.stop());NET.mic=null;NET.micState='off'}}catch(e){}try{if(NET.fast)NET.fast.onclose=null;if(NET.rel)NET.rel.onclose=null;if(NET.pc)NET.pc.close()}catch(e){}const was=NET.peerOpen||NET.state==='open';NET.pc=NET.fast=NET.rel=null;NET.peerOpen=0;if(!quiet){NET.mode=null;setState('idle');if(was)emit('close','local')}};
const snd=(ch,t,d)=>{if(!ch||ch.readyState!=='open')return false;try{ch.send(JSON.stringify({t,d}));return true}catch(e){return false}};
NET.sendR=(t,d)=>snd(NET.rel,t,d);NET.sendF=(t,d)=>snd(NET.fast,t,d);
NET.open=()=>!!NET.peerOpen;
/* ---- 음성 ---- */
NET.unlockAudio=()=>{const a=NET.audioEl;if(!a||!a.srcObject)return;const p=a.play();if(p&&p.catch)p.catch(()=>{if(!NET._u){NET._u=1;const f=()=>{document.removeEventListener('pointerdown',f,true);NET._u=0;try{a.play()}catch(e){}};document.addEventListener('pointerdown',f,true)}})};
NET.setVolume=v=>{NET.vol=Math.max(0,Math.min(1,v));if(NET.audioEl)NET.audioEl.volume=NET.vol};
NET.setMic=async on=>{
 if(!on){if(NET.mic)NET.mic.getAudioTracks().forEach(t=>{t.enabled=false});NET.micState=NET.mic?'muted':'off';emit('mic',NET.micState);return NET.micState}
 if(!NET.pc)throw new Error('연결되어 있지 않아요');
 if(!NET.mic){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('이 브라우저는 마이크를 지원하지 않아요(HTTPS 필요)');
  try{NET.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}catch(e){NET.micState='denied';emit('mic',NET.micState);throw new Error('마이크 사용이 허용되지 않았어요')}
  const tr=NET.pc.getTransceivers().find(t=>t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio');if(!tr)throw new Error('음성 통로가 없어요');
  try{tr.direction='sendrecv'}catch(e){}await tr.sender.replaceTrack(NET.mic.getAudioTracks()[0])}
 NET.mic.getAudioTracks().forEach(t=>{t.enabled=true});NET.micState='on';emit('mic',NET.micState);NET.unlockAudio();return NET.micState};
})();

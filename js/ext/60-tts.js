/* ===== TTS 음성 개선 =====
 - 음성 품질 순위: Natural/Neural/Online/Enhanced/Premium/Google 음성 우선, macOS 장난 음성(Bubbles·Zarvox 등) 제외
 - ATC: 관제소(GROUND/TOWER/DEPARTURE/APPROACH/CENTER)마다 서로 다른 좋은 음성 배정(부족하면 같은 음성 + 속도 차이)
 - 무전 느낌: 관제 송신 시작/끝에 짧은 스켈치(잡음) — WebAudio, 음소거면 무음
 - 발음 보정: QNH·ILS·ATIS·kt·FL·RWY 등 약어, 한국어 문장은 가장 좋은 한국어 음성으로
 - 크롬 장문 끊김 방지(일시정지/재개 keepalive)
 기존 say()/VO 를 감싸서 동작(호출 방식 그대로). */
(function(){'use strict';
const SS=window.speechSynthesis;if(!SS||typeof say!=='function')return;
const BAD=/espeak|festival|robot|compact|novelty|bad news|bubbles|whisper|zarvox|trinoids|cellos|boing|organ|bells|good news|jester|hysterical|albert|fred|junior|kathy|ralph|superstar|bahh|wobble|grandma|grandpa|rocko|eddy|flo\b|reed|sandy|shelley/;
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const BADI=new RegExp(BAD.source.replace('|compact|','|'),BAD.flags);
function score(v,lang){const n=(v.name+' '+v.voiceURI).toLowerCase(),L=v.lang||'';let s=0;
 if(lang==='en'){if(!/^en/i.test(L))return-1;s+=/^en[-_](us)/i.test(L)?30:/^en[-_](gb|au|ie|ca)/i.test(L)?26:18}else if(lang==='ko'){if(!/^ko/i.test(L))return-1;s+=30}
 if(/natural|neural/.test(n))s+=70;if(/online/.test(n))s+=30;if(/premium/.test(n))s+=45;if(/enhanced/.test(n))s+=35;if(/google/.test(n))s+=40;
 if(/samantha|alex|daniel|karen|moira|tessa|serena|aaron|nicky|evan|zoe|ava|allison|tom|susan|aria|jenny|guy|davis|ryan|sonia|libby|natasha|william|yuna|sora|minsu|heami|sunhi|injoon/.test(n))s+=22;
 if((isIOS()?BADI:BAD).test(n))s-=200;if(v.localService)s+=3;return s}
const TTSV=window.TTSV={en:[],ko:null,map:{},
 refresh(){const L=SS.getVoices()||[];if(!L.length)return;this.en=L.map(v=>[v,score(v,'en')]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
  const k=L.map(v=>[v,score(v,'ko')]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]);this.ko=k.length?k[0][0]:null;this.map={};
  if(typeof VO!=='undefined'&&this.en[0]){VO.v=this.en[0];VO.ko=false;VO.ready=true}},
 // 관제소별 음성: 가능한 한 서로 다른 음성(같은 이름 제외), 기장 콜아웃 음성(en[0])은 마지막에 재사용
 STN:['TOWER','GROUND','APPROACH','DEPARTURE','CENTER'],
 forStation(stn){if(!this.en.length)this.refresh();if(!this.en.length)return null;if(this.map[stn])return this.map[stn].v;
  const pool=this.en.length>1?this.en.slice(1).concat(this.en[0]):this.en,used=new Set(Object.values(this.map).map(o=>o.v.name)),i=this.STN.indexOf(stn);
  let v=pool.find(x=>!used.has(x.name))||pool[(i<0?0:i)%pool.length];this.map[stn]={v};return v},
 cfg(stn){const base={GROUND:[1.0,1],TOWER:[.98,1],DEPARTURE:[1.03,1],APPROACH:[1.0,1],CENTER:[.95,1]}[stn]||[1,1];const v=this.forStation(stn),dup=v&&Object.values(this.map).filter(o=>o.v===v).length>1;
  const nat=v&&/natural|neural|online|premium|enhanced|google/i.test(v.name);return{voice:v,rate:base[0]*(dup?1+(this.STN.indexOf(stn)-2)*.04:1),pitch:nat?1:(dup?.9+this.STN.indexOf(stn)*.05:1)}}};
TTSV.refresh();SS.addEventListener?SS.addEventListener('voiceschanged',()=>TTSV.refresh()):0;
{const oc=SS.onvoiceschanged;SS.onvoiceschanged=function(){try{oc&&oc.apply(this,arguments)}catch(e){}TTSV.refresh()}}

/* ---- 발음 보정 ---- */
function fix(t){return String(t)
 .replace(/\bQNH\b/g,'Q N H').replace(/\bILS\b/g,'I L S').replace(/\bATIS\b/g,'atis').replace(/\bVOR\b/g,'V O R').replace(/\bRWY\b/gi,'runway')
 .replace(/\bFL\s?(\d{2,3})\b/g,(m,n)=>'flight level '+n.split('').join(' ')).replace(/(\d)\s?kts?\b/gi,'$1 knots').replace(/\bft\b/g,'feet').replace(/\bNM\b/g,'miles')
 .replace(/\bATC\b/g,'A T C').replace(/\bGPWS\b/g,'G P W S').replace(/\s+,/g,',')}
const HANGUL=/[가-힣]/;

/* ---- 스켈치(무전 잡음) ---- */
let nb=null;function squelch(vol){try{if(typeof snd==='undefined'||snd.mute||!snd.c)return;const c=snd.c;if(!nb){nb=c.createBuffer(1,Math.floor(c.sampleRate*.12),c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)}
 const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.8;g.gain.value=vol||.07;s.connect(bp);bp.connect(g);g.connect(c.destination);s.start()}catch(e){}}

/* ---- say 감싸기 ---- */
const s0=say;let ka=0;
// iOS/iPadOS(WebKit): 고른 개별 음성이 조용히 실패하는 경우가 있어(칙 소리만 나고 목소리 없음) 영어는 시스템 기본 음성(en-US)으로 읽는다
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
try{localStorage.removeItem('sim_ttsmode')}catch(e){}window.__ttsMode=0
window.__ttsNext=()=>{return;window.__ttsMode=((window.__ttsMode||0)+1)%3;try{localStorage.setItem('sim_ttsmode',window.__ttsMode)}catch(e){}console.warn('[TTS] 방식 전환 →',window.__ttsMode)};
window.say=say=function(t,gap,pr,o){let x=t;const ko=HANGUL.test(String(t));
 if(!ko&&!/^\d+$/.test(String(t)))x=fix(t);
 if(ko&&TTSV.ko){o=Object.assign({},o||{},{voice:TTSV.ko,rate:(o&&o.rate)||1.02,pitch:1})}
 const atc=!!(o&&(o.voice!==undefined||o.onend));
 if(atc&&o&&o.rate&&o.pitch)o=Object.assign({},o,{rate:o.rate*(1+(Math.random()-.5)*.08),pitch:Math.max(.5,Math.min(2,o.pitch*(1+(Math.random()-.5)*.12)))});
 if(atc&&o&&o.onend){const e0=o.onend;o=Object.assign({},o,{onend:function(){squelch(.05);return e0.apply(this,arguments)}})}
 const r=s0(x,gap,pr,o);
 if(r){if(atc)squelch(.07);clearInterval(ka);const v=(o&&o.voice)||(typeof VO!=='undefined'&&VO.v);if(!IOS&&v&&!v.localService){let k0=performance.now();ka=setInterval(()=>{if(!SS.speaking){clearInterval(ka);return}if(performance.now()-k0>12500){k0=performance.now();SS.pause();SS.resume()}},1000)}}
 return r};
console.info('[TTS] voices',TTSV.en.slice(0,5).map(v=>v.name),'ko',TTSV.ko&&TTSV.ko.name);

/* ---- iOS/iPadOS(WebKit) 대응: 음성이 아예 안 나오는 문제 ----
   1) WebKit 은 첫 speak() 가 사용자 터치/키 입력 안에서 호출돼야 이후 음성이 나온다. 관제 응답은 타이머로 늦게 나오므로
      첫 입력 때 음량 0 짜리 발화를 한 번 해서 음성 재생을 풀어 둔다(소리 없음).
   2) 고른 음성이 기기에 내려받아지지 않았거나 깨져 있으면 조용히 실패한다 → 시작/오류를 감시해, 안 나오면 기본 음성으로 한 번 다시 읽는다. */
{let lastU=0;window.__ttsOk=false;
 // WebKit(iOS)는 사용자 터치/키 입력 안에서 호출된 speak() 만 소리를 낸다(타이머로 늦게 부르면 오류도 없이 조용함).
 // 공백·음량 0 발화는 엔진이 건너뛸 수 있어 풀리지 않으므로, 실제 글자 + 아주 작은 음량으로 풀고,
 // 진짜 발화가 한 번 시작할 때까지는 입력이 있을 때마다(최대 1.5초 간격) 다시 푼다.
 const unlock=()=>{if(window.__ttsOk)return;const n=performance.now();if(n-lastU<350)return;lastU=n;
  try{if(SS.paused)SS.resume()}catch(e){}
  // (예전에는 여기서 음량 0.01 짜리 'a' 를 읽혔으나, iOS 에서 그 발화가 시작만 하고 끝나지 않아 엔진 큐를 막았다 → 발화는 하지 않는다)
  try{if(typeof snd!=='undefined'&&snd.c&&snd.c.state==='suspended')snd.c.resume()}catch(e){}};
 // 주의: pointerdown/touchstart 는 '사용자 활성화'로 인정되지 않는다(touchend·click·keydown 만 인정) → 그 이벤트에서만 푼다
 ['touchend','click','keydown'].forEach(t=>addEventListener(t,unlock,{capture:true,passive:true}));
 ['touchend','click','keydown'].forEach(t=>addEventListener(t,()=>{const q=window.__ttsPend;if(!q)return;window.__ttsPend=null;if(performance.now()-q.t>20000)return;
  try{const n=new SpeechSynthesisUtterance(q.text);n.lang='en-US';n.rate=q.rate;n.pitch=q.pitch;n.volume=1;n.__rt=1;SS.speak(n)}catch(e){}},{capture:true,passive:true}));
 const sp0=SS.speak.bind(SS);
 SS.speak=function(u){
  try{if(u&&u.voice&&!u.__rt){let started=false;const retry=why=>{if(u.__rt)return;u.__rt=1;try{console.warn('[TTS] 음성 재생 실패, 기본 음성으로 재시도:',why,u.voice&&u.voice.name);
     const n=new SpeechSynthesisUtterance(u.text);n.lang=u.lang||'en-US';n.rate=u.rate;n.pitch=u.pitch;n.volume=u.volume;n.__rt=1;sp0(n)}catch(e){}};
    u.addEventListener('start',()=>{started=true});
    u.addEventListener('error',e=>{if(e&&(e.error==='canceled'||e.error==='interrupted'))return;if(!started)retry(e&&e.error)});
    setTimeout(()=>{if(!started&&!SS.speaking&&!SS.paused){try{SS.cancel()}catch(e){}retry('no start')}},2500)}}catch(e){}
  window.__ttsLast=performance.now();
  // iOS: 기본 음성(0) → 영어(미국) 음성 지정(1) → Samantha/Siri/Alex 지정(2) 순으로, 발화가 시작/종료되지 않으면 다음 방식으로 넘어가고 기기에 기억한다
  if(IOS&&u&&!u.__rt&&!u.__md){u.__md=1;const m=0;if(m===1||m===2){try{const L=SS.getVoices()||[];let v=L.find(x=>/^en[-_]US/i.test(x.lang)&&x.localService)||L.find(x=>/^en/i.test(x.lang));
    if(m===2)v=L.find(x=>/samantha|siri|alex/i.test(x.name))||v;if(v){u.voice=v;u.lang=v.lang}}catch(e){}}}
  if(window.__ttsTrack)window.__ttsTrack(u);
  try{if(SS.paused)SS.resume()}catch(e){}
  if(IOS&&u&&!u.__un&&u.text&&u.text.trim().length>1&&!u.__ns){u.__ns=1;let st_=0;u.addEventListener('start',()=>{st_=1;window.__ttsOk=true});
   // 4초 안에 시작하지 않으면 조용히 버려진 것 → 끝난 것으로 처리해 관제 큐를 계속 진행하고, 다음 터치 때 다시 읽는다
   setTimeout(()=>{if(st_||u.__tr===2)return;u.__tr=2;try{window.__ttsNext()}catch(e){}window.__ttsOk=false;window.__ttsPend={text:u.text,rate:u.rate,pitch:u.pitch,t:performance.now()};
    if(!window.__ttsHint){window.__ttsHint=1;try{toast('음성이 막혀 있어요 — 화면을 한 번 터치하면 재생돼요','w')}catch(e){}}
    try{cn0()}catch(e){}const f=u.onend;u.onend=null;u.onerror=null;try{f&&f.call(u,new Event('end'))}catch(e){}},4000)}
  // iOS: 사용자 입력 없이 시작한 발화는 'not-allowed' 로 거부될 수 있다 → 가장 최근 발화를 보관했다가 다음 터치/키 입력 때 읽는다.
  //      오류 종류는 화면에 한 번 알려 원인을 알 수 있게 한다.
  try{if(u&&!u.__rt&&u.text&&u.text.trim()&&!u.__ev){u.__ev=1;const t0=performance.now();u.addEventListener('error',e=>{const k=e&&e.error;if(k==='canceled'||k==='interrupted')return;
    console.warn('[TTS] 발화 오류:',k);if(!window.__ttsErrShown){window.__ttsErrShown=1;try{toast('음성 재생 오류: '+(k||'알 수 없음'),'w')}catch(_){}}
    if(k==='not-allowed'&&performance.now()-t0<20000){window.__ttsPend={text:u.text,rate:u.rate,pitch:u.pitch,t:performance.now()}}})}}catch(e){}
  // WebKit: (1) 발화 객체를 참조로 붙들지 않으면 도중에 가비지 수집돼 소리가 끊기거나 나오지 않는다
  //         (2) cancel() 직후의 speak() 는 조용히 버려진다 → cancel 뒤 120ms 안에 들어온 발화는 잠깐 미룬다
  try{const H=(window.__ttsHold=window.__ttsHold||new Set());H.add(u);const rel=()=>{setTimeout(()=>H.delete(u),500)};u.addEventListener('end',rel);u.addEventListener('error',rel);setTimeout(()=>H.delete(u),60000)}catch(e){}
  const dt=IOS?120-(performance.now()-lastCancel):0;if(dt>5){setTimeout(()=>{try{sp0(u)}catch(e){}},dt);return}
  return sp0(u)};
 let lastCancel=0;const cn0=SS.cancel.bind(SS);SS.cancel=function(){lastCancel=performance.now();if(window.__ttsAct)window.__ttsAct.clear();return cn0()};
 /* iOS: speechSynthesis.speaking 이 말이 끝난 뒤에도 true 로 남거나 'end' 이벤트가 안 오는 경우가 있다.
    그러면 관제 큐(pump)가 "아직 말하는 중"으로 알고 영원히 기다려 아무 소리도 나지 않는다(오류도 없음).
    → iOS 에서는 speaking/pending 을 직접 센 값으로 바꾸고, 끝 신호가 없으면 글자 수에 비례한 시간 뒤 강제로 끝낸다. */
 if(IOS){const act=window.__ttsAct=new Set();
  try{Object.defineProperty(SS,'speaking',{configurable:true,get(){return act.size>0}});Object.defineProperty(SS,'pending',{configurable:true,get(){return false}})}catch(e){}
  // 우리가 추적하지 않는 발화(예: 시작만 하고 끝나지 않은 것)가 엔진을 3초 넘게 붙잡고 있으면 cancel() 로 풀어 준다
  {let stuck=0;setInterval(()=>{let nsp=false;try{nsp=!!Object.getOwnPropertyDescriptor(SpeechSynthesis.prototype,'speaking').get.call(SS)}catch(e){}
    if(nsp&&act.size===0){if(++stuck>=3){stuck=0;console.warn('[TTS] 방치된 발화 → cancel');try{cn0()}catch(e){}}}else stuck=0},1000)}
  window.__ttsTrack=u=>{if(!u||u.__tr||u.__un||!u.text||!String(u.text).trim())return;u.__tr=1;act.add(u);let done=0,w=0;
   const fin=()=>{if(done)return;done=1;act.delete(u);clearTimeout(w)};u.addEventListener('end',fin);u.addEventListener('error',fin);
   w=setTimeout(()=>{if(done)return;fin();console.warn('[TTS] 끝 신호 없음 → 강제 종료');try{window.__ttsNext()}catch(e){}try{cn0()}catch(e){}const f=u.onend;u.onend=null;u.onerror=null;try{f&&f.call(u,new Event('end'))}catch(e){}},4000+String(u.text).length*140)}}}

/* ---- iOS: 관제 응답을 '터치 안에서' 바로 만들고 말하기 ----
   iOS 는 터치/클릭/키 입력 처리 도중에 부른 speak() 만 소리를 낸다. 관제 응답은 원래 0.9~1.6초 타이머(ATCManager.later) 뒤에 만들어져
   타이머 안에서 speak() 가 불려 소리가 막힌다. → 사용자가 전송한 그 입력 안에서는 지연 없이 응답을 바로 만들어(= speak 도 입력 안에서 호출)
   응답 지연은 음량 0 의 짧은 '채움 발화'를 먼저 큐에 넣어 흉내 낸다(엔진이 채움을 읽는 동안이 지연처럼 들리고, 이어서 진짜 문장이 나온다).
   맥/윈도우 등 다른 환경은 원래 방식 그대로. 입력 밖(관제가 먼저 부르는 교신 등)에서 불린 later() 도 원래 방식. */
if(IOS&&window.ATCManager&&typeof ATCManager.later==='function'){
 let gest=false;const mark=()=>{gest=true;setTimeout(()=>{gest=false},0)};
 ['click','touchend','keydown'].forEach(t=>addEventListener(t,mark,{capture:true,passive:true}));
 const l0=ATCManager.later;
 ATCManager.later=function(f){
  if(!gest)return l0.apply(this,arguments);
  clearTimeout(this._pend);try{f()}catch(e){console.error(e)}}}
})();

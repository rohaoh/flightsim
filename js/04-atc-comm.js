(function(){'use strict';
if(window.ATCComm||!window.ATCManager)return;
const A=ATCManager,T=ATCData,L=ATCLogic,AC=window.ATCAircraft,RWY=window.ATCRunway;
const safe=f=>{try{return f()}catch(e){console.error('[COMM]',e);return null}};
const LS={mute:'sim_atc_mute',ko:'sim_atc_ko',flt:'sim_atc_flt',log:'sim_atc_log'};
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const AC_OK=()=>typeof st!=='undefined'&&st&&typeof P!=='undefined'&&P&&!(typeof inMenu!=='undefined'&&inMenu);

/* ---------------- 한국어 번역 (로컬 규칙) ---------------- */
const KO_RULES=[
 [/^new route, (.*)$/i,(m,a)=>'새 경로: '+KO_BODY(a)],
 [/^taxi to holding point (\w+) runway (\w+)(?: via ([\w, ]+))?\. Hold short of runway (\w+)\.$/i,(m,h,r,v,r2)=>'활주로 '+r+' 대기 지점 '+h+'까지 '+(v?v.replace(/, /g,'·')+' 경유 ':'')+'택싱. 활주로 '+r2+' 앞에서 대기.'],
 [/^taxi to holding point runway (\w+)\. Hold short of runway (\w+)\.$/i,(m,r,r2)=>'활주로 '+r+' 대기 지점까지 택싱. 활주로 '+r2+' 앞에서 대기.'],
 [/^taxi to gate (\w+)(?: via ([\w, ]+))?\.$/i,(m,g,v)=>'게이트 '+g+'까지 '+(v?v.replace(/, /g,'·')+' 경유 ':'')+'택싱.'],
 [/^taxi to the apron\.$/i,()=>'계류장으로 택싱.'],
 [/^pushback approved(?: from gate (\w+))?\. Advise ready for taxi\.$/i,(m,g)=>(g?'게이트 '+g+' ':'')+'푸시백 허가. 택싱 준비되면 알려 주세요.'],
 [/^start-up approved\. Advise ready for pushback\.$/i,()=>'시동 허가. 푸시백 준비되면 알려 주세요.'],
 [/^wind calm, runway (\w+), cleared for takeoff\.$/i,(m,r)=>'바람 잔잔, 활주로 '+r+' 이륙 허가.'],
 [/^wind calm, runway (\w+), cleared to land\.$/i,(m,r)=>'바람 잔잔, 활주로 '+r+' 착륙 허가.'],
 [/^climb and maintain flight level (\d+)\.$/i,(m,f)=>'비행고도 FL'+f+'까지 상승 후 유지.'],
 [/^climb and maintain (\d+) feet\.$/i,(m,f)=>f+'피트까지 상승 후 유지.'],
 [/^contact (.+?) on ([\d.]+)\.$/i,(m,s,f)=>s+' '+f+'로 교신하세요.'],
 [/^Contact (.+?) on ([\d.]+) for that request\.$/i,(m,s,f)=>'해당 요청은 '+s+' '+f+'로 하세요.'],
 [/^fly heading (\d+), vectors for runway (\w+)\.$/i,(m,h,r)=>'방위 '+h+'로 비행, 활주로 '+r+' 레이더 유도.'],
 [/^progressive taxi: turn (left|right) onto (\w+) in (\d+) meters\.$/i,(m,d,w,n)=>'단계별 택싱: '+n+'m 앞에서 '+(d=='left'?'좌회전':'우회전')+'하여 '+w+'로.'],
 [/^progressive taxi: continue straight, hold short of runway (\w+) in (\d+) meters\.$/i,(m,r,n)=>'단계별 택싱: 직진, '+n+'m 앞 활주로 '+r+' 앞에서 대기.'],
 [/^progressive taxi: continue to gate (\w+), (\d+) meters\.$/i,(m,g,n)=>'단계별 택싱: 게이트 '+g+'까지 직진 '+n+'m.'],
 [/^read you five by five\.$/i,()=>'감도 양호 (5/5).'],
 [/^say again\.$/i,()=>'다시 말씀해 주세요.'],
 [/^negative, (.*)$/i,(m,a)=>'아닙니다. '+KO_BODY(a)],
 [/^runway is (\w+), read back again\.$/i,(m,r)=>'활주로는 '+r+'입니다. 다시 복창하세요.'],
 [/^frequency is ([\d.]+), read back again\.$/i,(m,f)=>'주파수는 '+f+'입니다. 다시 복창하세요.'],
 [/^altitude is (.+?), read back again\.$/i,(m,a)=>'고도는 '+a+'입니다. 다시 복창하세요.'],
 [/^read back (.+)\.$/i,(m,a)=>a+' 복창이 필요합니다.'],
 [/^Station calling, standby\.$/i,()=>'호출국, 대기하세요.'],
 [/^Remain this frequency\.$/i,()=>'현재 주파수를 유지하세요.'],
 [/^Pushback required before taxi\. Request pushback\.$/i,()=>'택싱 전 푸시백이 필요합니다. 푸시백을 요청하세요.'],
 [/^Standby, complete pushback first\.$/i,()=>'대기, 푸시백을 먼저 마치세요.'],
 [/^Report pushback complete first\.$/i,()=>'푸시백 완료를 먼저 보고하세요.'],
 [/^Hold position, runway occupied\.$/i,()=>'현 위치 대기, 활주로 사용 중.'],
 [/^Unable, report holding short of the runway\.$/i,()=>'불가, 활주로 대기 위치에서 보고하세요.'],
 [/^Unable, stop the aircraft(?: first| at the holding point)?\.$/i,()=>'불가, 항공기를 먼저 정지하세요.'],
 [/^Unable, you are airborne\.$/i,()=>'불가, 비행 중입니다.'],
 [/^Unable, you are on the ground\.$/i,()=>'불가, 지상에 있습니다.'],
 [/^Unable, you are not at a gate\.$/i,()=>'불가, 게이트에 있지 않습니다.'],
 [/^Unable, you are on the runway\.$/i,()=>'불가, 활주로 위에 있습니다.'],
 [/^Unable, you are not at the airport\.$/i,()=>'불가, 공항에 있지 않습니다.'],
 [/^Unable, not on approach\.$/i,()=>'불가, 접근 중이 아닙니다.'],
 [/^Continue approach, too far for landing clearance\.$/i,()=>'접근 계속, 착륙 허가를 받기엔 너무 멉니다.'],
 [/^Pushback already in progress\.$/i,()=>'이미 푸시백 진행 중입니다.'],
 [/^Vacate the runway first\.$/i,()=>'먼저 활주로를 벗어나세요.'],
 [/^Contact ground for taxi instructions\.$/i,()=>'택싱 지시는 그라운드에 요청하세요.'],
 [/^Unable (pushback|taxi|route revision|taxi to gate)(?: clearance)? in current phase(?: \((\w+)\))?\.$/i,(m,w,s)=>'현재 단계'+(s?'('+s+')':'')+'에서는 '+({pushback:'푸시백','taxi':'택싱','route revision':'경로 재지정','taxi to gate':'게이트 택싱'}[w.toLowerCase()]||w)+' 불가.'],
 [/^unable taxi clearance, say position, you are not on a taxiway\.$/i,()=>'택싱 허가 불가, 유도로 위에 있지 않습니다. 위치를 알려 주세요.'],
 [/^unable taxi clearance, no valid taxi route\.$/i,()=>'택싱 허가 불가, 유효한 경로가 없습니다.'],
 [/^unable route revision, taxiway data not available at this airport\.$/i,()=>'경로 재지정 불가, 이 공항은 유도로 데이터가 없습니다.'],
 [/^Unable, ([\w ]+?) not available\.$/i,(m,w)=>'불가, '+w+' 제공 안 됨.'],
 [/^Unable\.?$/i,()=>'불가.'],
 // 조종사
 [/^request pushback(?: from gate (\w+))?( and start-?up)?$/i,(m,g,s)=>(g?'게이트 '+g+' ':'')+'푸시백'+(s?' 및 시동':'')+' 요청'],
 [/^request start-?up$/i,()=>'시동 요청'],
 [/^request taxi to runway (\w+)$/i,(m,r)=>'활주로 '+r+'까지 택싱 요청'],
 [/^request taxi to gate(?: (\w+))?$/i,(m,g)=>(g?'게이트 '+g+'까지 ':'게이트까지 ')+'택싱 요청'],
 [/^(?:request taxi|ready for taxi)$/i,()=>'택싱 요청'],
 [/^request taxi route revision$/i,()=>'택싱 경로 재지정 요청'],
 [/^request progressive taxi$/i,()=>'단계별 택싱 안내 요청'],
 [/^(?:holding short, )?ready for (?:departure|takeoff)(?: runway (\w+))?$/i,(m,r)=>(r?'활주로 '+r+' ':'')+'이륙 준비 완료'],
 [/^request takeoff$/i,()=>'이륙 요청'],
 [/^request landing(?: runway (\w+))?$/i,(m,r)=>(r?'활주로 '+r+' ':'')+'착륙 요청'],
 [/^request climb(?: to (.+))?$/i,(m,a)=>(a?a+'까지 ':'')+'상승 요청'],
 [/^request frequency change$/i,()=>'주파수 변경 요청'],
 [/^request vectors$/i,()=>'레이더 유도 요청'],
 [/^radio check$/i,()=>'감도 확인'],
 [/^(?:wilco|roger)$/i,()=>'알겠습니다'],
 [/^taxi to holding point (\w+) runway (\w+)(?: via ([\w, ]+))?, hold short runway (\w+)$/i,(m,h,r,v)=>'활주로 '+r+' 대기 지점 '+h+'까지 '+(v?v.replace(/, /g,'·')+' 경유 ':'')+'택싱, 활주로 '+r+' 앞 대기'],
 [/^taxi to holding point runway (\w+), hold short runway (\w+)$/i,(m,r)=>'활주로 '+r+' 대기 지점까지 택싱, 앞에서 대기'],
 [/^taxi to gate (\w+)(?: via ([\w, ]+))?$/i,(m,g,v)=>'게이트 '+g+'까지 '+(v?v.replace(/, /g,'·')+' 경유 ':'')+'택싱'],
 [/^pushback approved$/i,()=>'푸시백 허가 확인'],[/^start-?up approved$/i,()=>'시동 허가 확인'],
 [/^cleared for takeoff runway (\w+)$/i,(m,r)=>'활주로 '+r+' 이륙 허가 확인'],[/^cleared to land runway (\w+)$/i,(m,r)=>'활주로 '+r+' 착륙 허가 확인'],
 [/^climb and maintain (.+)$/i,(m,a)=>a.replace(/flight level (\d+)/i,'FL$1').replace(/ feet/i,'피트')+'까지 상승 유지'],
 [/^([\d.]{5,7})$/i,(m,f)=>f+' 주파수로 변경'],[/^heading (\d+)$/i,(m,h)=>'방위 '+h]];
function KO_BODY(b){b=String(b).trim();for(const[re,f]of(window.ATC_KO_EXTRA||[])){const m=b.match(re);if(m){const r=f(...m);if(r!=null)return r}}for(const[re,f]of KO_RULES){const m=b.match(re);if(m)return f(...m)}return null}
function translate(msg){if(msg.from==='SYS'||msg.from==='WARN')return null;let tx=msg.text,cs=T.cs(),pre='',body=tx;
 if(msg.from==='ATC'){const i=tx.indexOf(', ');if(i>0){pre=tx.slice(0,i);body=tx.slice(i+2)}}else{body=tx.replace(new RegExp(',?\\s*'+cs.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i'),'')}
 const k=KO_BODY(body);return k?(pre?pre+', ':'')+k:null}

/* ---------------- 음성 출력: 기존 say() 재사용 + 큐/우선순위/중복 방지/음소거 ---------------- */
const VOICE_CFG={GROUND:{rate:1.0,pitch:.95,vi:0},TOWER:{rate:.95,pitch:.85,vi:1},DEPARTURE:{rate:1.02,pitch:1.0,vi:2},CENTER:{rate:.9,pitch:.8,vi:3},APPROACH:{rate:.96,pitch:1.05,vi:4}};
const SP={q:[],cur:null,recent:new Map(),wd:0,
 voices(){const L=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[];return L},
 voiceFor(stn){const L=this.voices(),c=VOICE_CFG[stn]||VOICE_CFG.GROUND;if(L.length<2)return null;const pref=L.filter(v=>/^en[-_]us/i.test(v.lang));const P2=pref.length>1?pref:L;return P2[c.vi%P2.length]},
 // TTS 발음용 변환 (기록 문장과 같은 내용, 숫자 읽는 방식만 항공식으로)
 spoken(text){const D=['zero','one','two','three','four','five','six','seven','eight','niner'];const dg=s=>s.split('').map(c=>c==='.'?'decimal':D[+c]||c).join(' ');
  return text.replace(/\b(\d{3})\.(\d{1,3})\b/g,(m,a,b)=>dg(a)+' decimal '+dg(b.replace(/0+$/,'')||'0'))
   .replace(/\brunway (\d{2})([LRC])?\b/gi,(m,n,s)=>'runway '+dg(n)+(s?' '+{L:'left',R:'right',C:'center'}[s.toUpperCase()]:''))
   .replace(/\bflight level (\d{2,3})\b/gi,(m,n)=>'flight level '+dg(n))
   .replace(/\bheading (\d{3})\b/gi,(m,n)=>'heading '+dg(n))
   .replace(new RegExp('\\b'+(T.callsign.num||'#none#')+'\\b','g'),dg(T.callsign.num||''))},
 enqueue(text,stn,pr){if(ATCComm.muted||(typeof snd!=='undefined'&&snd.mute)||!window.speechSynthesis)return;
  const n=Date.now();if((this.recent.get(text)||0)>n-4000||this.q.some(i=>i.text===text))return; // 중복 방지
  this.recent.set(text,n);if(this.recent.size>40)this.recent.delete(this.recent.keys().next().value);
  const it={text,stn,pr:pr||1,t:n};this.q.push(it);this.q.sort((a,b)=>b.pr-a.pr||a.t-b.t);while(this.q.length>4)this.q.pop();
  if(this.cur&&it.pr>=3&&this.cur.pr<3){safe(()=>speechSynthesis.cancel())}this.pump()},
 pump(){if(this.cur||!this.q.length)return;if(speechSynthesis.speaking||speechSynthesis.pending){clearTimeout(this.rt);this.rt=setTimeout(()=>this.pump(),400);return} // 기존 콜아웃(GPWS 등) 우선
  const it=this.q.shift(),c=VOICE_CFG[it.stn]||VOICE_CFG.GROUND,done=()=>{if(this.cur!==it)return;this.cur=null;clearTimeout(this.wd);setTimeout(()=>this.pump(),250)};
  this.cur=it;const tv=window.TTSV?TTSV.cfg(it.stn):null;const ok=typeof say==='function'&&say(this.spoken(it.text),0,1,{voice:tv?tv.voice:this.voiceFor(it.stn),rate:tv?tv.rate:c.rate,pitch:tv?tv.pitch:c.pitch,onend:done});
  if(!ok){this.cur=null;this.q.length=0;return}clearTimeout(this.wd);this.wd=setTimeout(done,Math.min(20000,2500+it.text.length*90))},
 stop(){this.q.length=0;if(this.cur){this.cur=null;safe(()=>speechSynthesis.cancel())}}};

/* ---------------- 음성 입력 ---------------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const MIC={rec:null,on:false,
 start(){if(!SR){ATCComm.hint('이 브라우저는 음성 인식을 지원하지 않아요 — 텍스트로 입력하세요','bad');return}
  if(this.on){this.stop();return}
  const r=this.rec=new SR();r.lang='en-US';r.interimResults=true;r.maxAlternatives=3;r.continuous=false;
  this.on=true;UIc.mic(true);ATCComm.hint('듣는 중… 영어로 말하세요','');
  r.onresult=e=>{let fin=null,inter='';for(let i=e.resultIndex;i<e.results.length;i++){const R=e.results[i];if(R.isFinal){const alts=[...R].map(a=>a.transcript.trim());fin=alts.find(a=>Parser.parse(a).type!=='UNKNOWN')||alts[0]}else inter+=R[0].transcript}
   if(fin!=null){UIc.setInput(fin,true);const p=Parser.parse(fin);ATCComm.hint(p.type==='UNKNOWN'?'인식됨: "'+fin+'" — 교신 문장으로 인식할 수 없어요. 수정하거나 다시 시도':'인식됨 — 확인 후 전송 버튼을 누르세요',p.type==='UNKNOWN'?'bad':'ok')}
   else if(inter)UIc.setInput(inter,false)};
  r.onerror=e=>{const m={'no-speech':'음성이 들리지 않았어요','not-allowed':'마이크 권한이 거부됨','audio-capture':'마이크를 찾을 수 없음','network':'네트워크 오류'}[e.error]||e.error;ATCComm.hint('음성 인식 실패 ('+m+') — 마이크 버튼으로 다시 시도하거나 텍스트로 입력','bad')};
  r.onend=()=>{this.on=false;UIc.mic(false)};
  try{r.start()}catch(e){this.on=false;UIc.mic(false);ATCComm.hint('음성 인식 시작 실패 — 다시 시도','bad')}},
 stop(){try{this.rec&&this.rec.stop()}catch(e){}this.on=false;UIc.mic(false)}};

/* ---------------- 문장 해석 (로컬 규칙) ---------------- */
const NUMW={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,niner:9,ten:10,tree:3,fife:5};
const Parser={
 norm(s){let t=String(s||'').toLowerCase().replace(/[‐-―]/g,'-').replace(/[^a-z0-9.\- ]+/g,' ');
  t=t.replace(/\b(zero|one|two|three|tree|four|five|fife|six|seven|eight|nine|niner)\b/g,m=>NUMW[m]);
  t=t.replace(/(\d)\s*\b(?:decimal|point)\b\s*(?=\d)/g,'$1.').replace(/(\d)\s+(?=\d)/g,'$1').replace(/(\d)\s*\.\s*(\d)/g,'$1.$2');
  t=t.replace(/\b(\d{1,2})\s*(left|right|center)\b/g,(m,n,s)=>n+s[0]).replace(/\b(\d{1,2})\s+([lrc])\b/g,'$1$2');
  t=t.replace(/\bthousand\b/g,'000').replace(/(\d)\s+000\b/g,'$1000').replace(/\bhundred\b/g,'00').replace(/(\d)\s+00\b/g,'$100');
  return t.replace(/\s+/g,' ').trim()},
 alt(t){let m=t.match(/flight ?level ?(\d{2,3})|\bfl ?(\d{2,3})\b/);if(m)return(+(m[1]||m[2]))*100;m=t.match(/\b(\d{4,5})\s*(?:feet|ft)?\b/);if(m)return+m[1];return null},
 runway(t){const m=t.match(/runway ?(\d{1,2}[lrc]?)\b/);if(!m)return null;const r=m[1].toUpperCase();return/^\d(\D|$)/.test(r)?'0'+r:r},
 freq(t){const m=t.match(/\b(1[1-3]\d\.\d{1,3})\b/);return m?parseFloat(m[1]):null},
 parse(raw){const t=this.norm(raw);if(!t)return{type:'EMPTY',t};const rq=/\b(request|requesting|ready|req)\b/.test(t);
  const P=T.pending;
  if(P&&!rq&&!/radio check|say again/.test(t))return{type:'READBACK',t};
  if(/radio check/.test(t))return{type:'RADIO_CHECK',t};
  if(/say again/.test(t))return{type:'SAYAGAIN',t};
  if(/push ?back/.test(t))return{type:'PUSHBACK',t,gate:(t.match(/gate (\w+)/)||[])[1]};
  if(/start ?-?up/.test(t))return{type:'STARTUP',t};
  if(/progressive/.test(t))return{type:'PROGRESSIVE',t};
  if(/revision|re-?route|new route|revised|alternate route/.test(t))return{type:'TAXI_REVISE',t};
  if(/taxi/.test(t))return{type:/gate|stand|apron|parking/.test(t)||T.state==='GROUND'?'TAXI_IN':'TAXI',t,runway:this.runway(t)};
  if(/take ?off|departure/.test(t))return{type:'TAKEOFF',t,runway:this.runway(t)};
  if(/\bland(ing)?\b/.test(t))return{type:'LANDING',t};
  if(/vector/.test(t))return{type:'VECTORS',t};
  if(/climb|higher|flight ?level/.test(t))return{type:'CLIMB',t,alt:this.alt(t)};
  if(/frequency|contact|switch|hand ?off|change over/.test(t))return{type:'FREQ_CHANGE',t};
  return{type:'UNKNOWN',t}},
 // 복창 검사: 허가 핵심 요소(활주로·주파수·고도·게이트)가 맞는지
 checkReadback(t,P){const R=s=>String(s).toLowerCase(),has=s=>t.replace(/\s/g,'').includes(R(s).replace(/\s/g,''));
  if(P.runway){const r=this.runway(t);if(r&&R(r)!==R(P.runway))return{ok:0,why:'runway is '+P.runway+', read back again.',ko:'활주로 불일치'};if(!r&&!has(P.runway))return{ok:0,why:'read back runway '+P.runway+'.',ko:'활주로 복창 누락'}}
  if(P.freq){const f=this.freq(t);if(f!=null&&Math.abs(f-P.freq)>.004)return{ok:0,why:'frequency is '+P.freq.toFixed(3)+', read back again.',ko:'주파수 불일치'};if(f==null&&!/wilco|roger/.test(t))return{ok:0,why:'read back frequency '+P.freq.toFixed(3)+'.',ko:'주파수 복창 누락'}}
  if(P.alt){const a=this.alt(t);if(a&&a!==P.alt)return{ok:0,why:'altitude is '+(P.alt>=18000?'flight level '+P.alt/100:P.alt+' feet')+', read back again.',ko:'고도 불일치'};if(!a&&!/wilco|roger/.test(t))return{ok:0,why:'read back altitude.',ko:'고도 복창 누락'}}
  if(P.gate&&/gate/.test(t)){const g=(t.match(/gate (\w+)/)||[])[1];if(g&&R(g)!==R(P.gate))return{ok:0,why:'gate is '+P.gate+', read back again.',ko:'게이트 불일치'}}
  return{ok:1}}};

/* ---------------- 추가 요청 처리 (시동 · 레이더 유도 · 단계별 택싱 · 감도 확인 · 다시 말씀) ---------------- */
ATCController.HANDLES.GROUND.push('STARTUP','PROGRESSIVE');ATCController.HANDLES.APPROACH.push('VECTORS');
for(const k in A.controllers)A.controllers[k].handles=ATCController.HANDLES[k];
function simple(type,text){const cn=L.connection();if(!T.on)return{ok:0,reason:'off'};if(cn==='RANGE'){A.sys('응답 없음 — '+A.stationLabel()+' 수신 범위 밖');return{ok:0}}if(cn!=='OK')return{ok:0};
 A.pilot(text);if(T.busy){A.atc('Station calling, standby.');return{ok:0}}
 const c=A.controllers[T.station];if(!['RADIO_CHECK','SAYAGAIN'].includes(type)&&!c.canHandle(type)){const to=type==='VECTORS'?'APPROACH':'GROUND';A.later(()=>A.atc('Contact '+ATCData.callAp(L.apFor(to),A.controllers[to])+' on '+T.freqOf(to,L.apFor(to)).toFixed(3)+' for that request.'));return{ok:0}}
 A.later(()=>{switch(type){
  case'RADIO_CHECK':A.atc('read you five by five.');break;
  case'SAYAGAIN':{const last=[...T.log].reverse().find(m=>m.from==='ATC'&&m.stn===T.station&&!/say again|Station calling/i.test(m.text));if(last){const i=last.text.indexOf(', ');A.atc(i>0?last.text.slice(i+2):last.text)}else A.atc('no further instructions.');break}
  case'STARTUP':if(st.air||!['PARKED','PUSHBACK_CLEARED'].includes(T.state)){A.atc('Unable, start-up not available.');break}
   T.pending={type:'STARTUP',next:null,text:'start-up approved. Advise ready for pushback.',rb:'Start-up approved',station:T.station,t:Date.now()};A.atc(T.pending.text);break;
  case'VECTORS':{if(!st.air||T.state!=='APPROACH'){A.atc('Unable, vectors not available.');break}const a=RWY.arrival(AC.dstIx()),r=a.rw,p=P.position,fz=r.z+(a.north?1:-1)*(r.len/2+8000),h=Math.round(((Math.atan2(r.x-p.x,-(fz-p.z))*57.2958+360)%360)/5)*5%360||360,hs=String(h).padStart(3,'0');
   T.pending={type:'VECTORS',next:null,text:'fly heading '+hs+', vectors for runway '+a.name+'.',rb:'Heading '+hs,hdg:h,runway:null,station:T.station,t:Date.now()};A.atc(T.pending.text);break}
  case'PROGRESSIVE':{const G=window.TaxiGuide,R=G&&G.route;if(!R||!['TAXI_CLEARED','TAXIING','GROUND'].includes(T.state)){A.atc('Unable progressive taxi, no taxi clearance active.');break}
   const nx=G.next,h=R.holds[0];if(nx&&nx.dir!=='STRAIGHT')A.atc('progressive taxi: turn '+nx.dir.toLowerCase()+' onto '+nx.onto+' in '+Math.max(0,Math.round(nx.s-G.s))+' meters.');
   else if(h)A.atc('progressive taxi: continue straight, hold short of runway '+h.runway+' in '+Math.max(0,Math.round(h.s-G.s))+' meters.');else A.atc('progressive taxi: continue to gate '+(R.gate||'')+', '+Math.max(0,Math.round(R.length-G.s))+' meters.');break}}});
 return{ok:1}}
// CLIMB: 요청 고도 반영
const _respond=A.respond.bind(A);
A.respond=function(type,prev,r){if(type==='CLIMB'&&A._opt&&A._opt.alt){const cur=AC.altFt(),a=Math.round(A._opt.alt/100)*100;A._opt=null;
  if(a<=cur+300||a>41000){A.atc(a>41000?'Unable, maximum flight level 410.':'Unable, requested altitude below present altitude.');return}
  const fl=a>=18000?'flight level '+(a/100):a+' feet';T.pending={type:'CLIMB',next:null,alt:a,text:'climb and maintain '+fl+'.',rb:'Climb and maintain '+fl,station:T.station,t:Date.now()};A.atc(T.pending.text);A.emit('clearance',{pending:T.pending});return}
 A._opt=null;return _respond(type,prev,r)};

/* ---------------- ATCComm ---------------- */
const ATCComm={muted:lsG(LS.mute)==='1',ko:lsG(LS.ko)!=='0',flt:lsG(LS.flt)==='1',
 speech:SP,mic:MIC,parser:Parser,translate,
 setMute(v){this.muted=!!v;lsS(LS.mute,v?'1':'0');if(v)SP.stop();UIc.tb()},
 setKo(v){this.ko=!!v;lsS(LS.ko,v?'1':'0');T.viewRev=(T.viewRev|0)+1;UIc.tb()},
 setFilter(v){this.flt=!!v;lsS(LS.flt,v?'1':'0');T.viewRev=(T.viewRev|0)+1;UIc.tb()},
 hint(t,c){UIc.hint(t,c)},
 // 전송 전 유효성 검사 → {ok, type, msg}
 validate(text){if(!T.on)return{ok:0,msg:'ATC가 꺼져 있어요'};if(!AC_OK())return{ok:0,msg:'비행 중에만 교신할 수 있어요'};
  const p=Parser.parse(text);if(p.type==='EMPTY')return{ok:0,msg:''};if(p.type==='UNKNOWN')return{ok:0,type:p.type,msg:'인식할 수 없는 요청 — 추천 문장을 사용하세요'};
  if(p.type==='READBACK')return{ok:1,p,msg:'복창: '+T.pending.type};
  const act=L.actions().find(a=>a.type===p.type),simpleT=['RADIO_CHECK','SAYAGAIN','STARTUP','VECTORS','PROGRESSIVE'].includes(p.type);
  if(!simpleT&&!act&&!A.controllers[T.station].canHandle(p.type))return{ok:1,p,warn:1,msg:'현재 관제소('+A.controllers[T.station].short+') 담당이 아님 — 관제사가 이관을 지시할 수 있어요'};
  if(act&&act.why)return{ok:1,p,warn:1,msg:'현재 상태에서 거부될 수 있음: '+act.why};
  return{ok:1,p,msg:'전송 가능'}},
 send(text){text=String(text||'').trim();const v=this.validate(text);if(!v.ok){this.hint(v.msg||'',v.msg?'bad':'');return v}
  const p=v.p;let r;
  if(p.type==='READBACK'){const c=T.pending,chk=Parser.checkReadback(p.t,c);
   if(!chk.ok){A.pilot(text);A.later(()=>A.atc('negative, '+chk.why));this.hint('복창 오류: '+chk.ko,'bad');return{ok:0}}
   r=A.request('READBACK',{text})}
  else if(['RADIO_CHECK','SAYAGAIN','STARTUP','VECTORS','PROGRESSIVE'].includes(p.type))r=simple(p.type,text);
  else{if(p.type==='CLIMB')A._opt={alt:p.alt};r=A.request(p.type,{text})}
  this.hint(r&&r.ok?'전송됨':'전송됨 (관제사 응답 확인)',r&&r.ok?'ok':'');UIc.setInput('',true);UIc.sugg();return r||{ok:0}},
 // 상황별 추천 문장 (템플릿 + 현재 상태 값)
 ctx(){const ok=AC_OK();const gate=ok&&st.gate?st.gate.n:null,rwy=T.clearance&&T.clearance.runway||(ok?safe(()=>RWY.departure(T.airport,AC.dstIx()).name):null),
   arr=ok&&st.air?safe(()=>RWY.arrival(AC.dstIx()).name):null,alt=ok?Math.round(AC.altFt()/1000)*1000:0,
   dg=ok&&T.state==='GROUND'?safe(()=>{const g=tgGate();return g&&g.n}):null;
  return{s:T.state,stn:T.station,air:ok&&st.air,gate,rwy,arr,alt,dg,pending:T.pending,ok}},
 templates(){const c=this.ctx(),A2=L.actions(),av=t=>{const a=A2.find(x=>x.type===t);return a?(a.why?a.why:true):false},S=c.s,out=[];
  const add=(text,type,pref,why)=>{text=String(text).trim();if(/\{|null|undefined/.test(text)||out.some(o=>o.text===text))return;const a=why!==undefined?why:av(type);out.push({text,type,ok:a===true,why:a===true?'':(a||'현재 단계에서 사용 불가'),pref:!!pref})};
  if(c.pending&&c.pending.rb){out.push({text:c.pending.rb,type:'READBACK',ok:true,pref:true,top:1,why:''});if(c.pending.type!=='TAXI'&&c.pending.type!=='TAXI_REVISE')out.push({text:'Wilco',type:'READBACK',ok:true,pref:true,why:''})}
  add('Request pushback','PUSHBACK',S==='PARKED');add('Request pushback from gate '+c.gate,'PUSHBACK',S==='PARKED');add('Request pushback and start-up','PUSHBACK',S==='PARKED');
  add('Request start-up','STARTUP',S==='PARKED',c.stn==='GROUND'&&!c.air&&['PARKED','PUSHBACK_CLEARED'].includes(S)?true:'GROUND · 주기 중에만');
  add('Request taxi','TAXI',S==='PUSHBACK_CLEARED');add('Request taxi to runway '+c.rwy,'TAXI',S==='PUSHBACK_CLEARED');add('Ready for taxi','TAXI',S==='PUSHBACK_CLEARED');
  add('Request taxi to gate','TAXI_IN',S==='GROUND');add('Request taxi to gate '+(c.dg||''),'TAXI_IN',S==='GROUND');
  add('Request taxi route revision','TAXI_REVISE',S==='TAXIING'||S==='TAXI_CLEARED');
  add('Request progressive taxi','PROGRESSIVE',S==='TAXIING'||S==='TAXI_CLEARED',c.stn==='GROUND'&&window.TaxiGuide&&TaxiGuide.route?true:'택싱 경로 허가 후');
  add('Ready for departure','TAKEOFF',S==='HOLD_SHORT');add('Ready for takeoff','TAKEOFF',S==='HOLD_SHORT');add('Ready for departure runway '+c.rwy,'TAKEOFF',S==='HOLD_SHORT');add('Request takeoff','TAKEOFF',S==='HOLD_SHORT');
  add('Request climb','CLIMB',c.air&&['AIRBORNE','DEPARTURE','CENTER'].includes(S));
  if(c.air)for(const d of[2000,4000])add('Request climb to '+(c.alt+d>=18000?'flight level '+(c.alt+d)/100:(c.alt+d)+' feet'),'CLIMB',['DEPARTURE','CENTER'].includes(S));
  add('Request landing','LANDING',S==='APPROACH');add('Request landing runway '+c.arr,'LANDING',S==='APPROACH');
  add('Request vectors','VECTORS',S==='APPROACH',c.stn==='APPROACH'&&S==='APPROACH'?true:'APPROACH 관제 중에만');
  add('Request frequency change','FREQ_CHANGE',T.expected&&T.expected!==T.station);
  add('Radio check','RADIO_CHECK',false,true);add('Say again','SAYAGAIN',false,true);
  return out},
 suggest(input){const q=Parser.norm(input),qt=q.split(' ').filter(Boolean),L2=this.templates();const res=[];
  for(const it of L2){const low=it.text.toLowerCase(),nl=Parser.norm(it.text);let sc=0,hl=null;
   if(!q){if(!(it.pref&&it.ok)&&!it.top)continue;sc=10}
   else if(low.startsWith(input.trim().toLowerCase())){sc=100;hl=[[0,input.trim().length]]}
   else{const ws=[...low.matchAll(/\S+/g)];let wi=0;hl=[];for(const tk of qt){let f=false;for(;wi<ws.length;wi++){const w=ws[wi][0].replace(/[^a-z0-9.\-]/g,'');if(Parser.norm(w).startsWith(tk)||w.startsWith(tk)){hl.push([ws[wi].index,Math.min(tk.length,ws[wi][0].length)]);wi++;f=true;break}}if(!f){hl=null;break}}if(!hl)continue;sc=60}
   if(it.ok)sc+=50;if(it.pref)sc+=30;if(it.top)sc+=200;sc-=it.text.length*.05;res.push(Object.assign({sc,hl},it))}
  res.sort((a,b)=>b.sc-a.sc);return res.slice(0,7)},
 // 교신 기록 저장 / 복원
 save(){clearTimeout(this._sv);this._sv=setTimeout(()=>lsS(LS.log,JSON.stringify(T.log.slice(-120))),1500)},
 restore(){try{const a=JSON.parse(lsG(LS.log)||'[]');if(Array.isArray(a)&&a.length){T.log.unshift(...a.filter(m=>m&&m.text).map(m=>Object.assign(m,{old:1})),{t:Date.now(),from:'SYS',stn:T.station,fq:0,text:'— 이전 교신 기록 (저장됨) —',old:1})}}catch(e){}}};

/* ---------------- 관제사 메시지 → 음성 (기록과 같은 문장) ---------------- */
const _atc=A.atc.bind(A);
A.atc=function(text,stn){_atc(text,stn);const m=T.log[T.log.length-1];if(m&&m.from==='ATC'){const pr=/negative|hold position|unable|incursion|stop/i.test(m.text)?3:/cleared|taxi to|contact|climb|heading|hold short/i.test(m.text)?2:1;SP.enqueue(m.text,m.stn,pr)}ATCComm.save()};
const _pilot=A.pilot.bind(A);A.pilot=function(t){_pilot(t);ATCComm.save()};
const _sys=A.sys.bind(A);A.sys=function(t){_sys(t);ATCComm.save()};
A.on('power',d=>{if(!d.on){SP.stop();MIC.stop()}UIc.tb()});

/* ---------------- 기록 표시 (번역 · 주파수 필터) ---------------- */
window.ATCLogView=function(log,esc){const fq=T.freqOf(T.station,T.airport);let L2=log;if(ATCComm.flt)L2=log.filter(m=>(m.from!=='ATC'&&m.from!=='PILOT')||Math.abs(m.fq-fq)<.001);
 L2=L2.slice(-40);if(!L2.length)return'<div class="S">교신 기록 없음</div>';
 return L2.map(m=>{const cls=m.from==='ATC'?'A':m.from==='PILOT'?'P':m.from==='WARN'?'W':'S',who=m.from==='ATC'?((A.controllers[m.stn]||{}).short||m.stn):m.from==='PILOT'?'PLT':m.from==='WARN'?'!':'SYS';
  const k=ATCComm.ko?translate(m):null;return'<div class="'+cls+'"'+(m.old?' style="opacity:.6"':'')+'><i>'+who+((m.from==='ATC'||m.from==='PILOT')&&m.fq?' '+(+m.fq).toFixed(1):'')+'</i>'+esc(m.text)+(k?'<span class="ko">'+esc(k)+'</span>':'')+'</div>'}).join('')};

/* ---------------- UI ---------------- */
const UIc={el:{},items:[],ai:-1,open:false,
 init(){const ab=document.querySelector('#atcP .ab'),rq=document.getElementById('atcRq');if(!ab||!rq)return false;
  const d=document.createElement('div');d.id='atcCm';d.innerHTML='<div class="tb"><button id="atcMute" title="관제 음성 켜기/끄기"></button><button id="atcKo" title="한국어 번역 표시"></button><button id="atcFlt" title="교신 기록: 전체 / 현재 주파수"></button></div>'+
   '<div class="ir"><button id="atcMic" title="음성 입력 (영어)" aria-label="음성 입력"></button><input id="atcIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="교신 입력 (예: request taxi)"><button id="atcSend" title="전송" aria-label="전송"></button></div>'+
   '<div id="atcSg" role="listbox"></div><div id="atcHint"></div>';
  rq.parentNode.insertBefore(d,rq);
  ['atcMute','atcKo','atcFlt','atcMic','atcIn','atcSend','atcSg','atcHint'].forEach(k=>this.el[k]=document.getElementById(k));const E=this.el;
  E.atcMic.innerHTML=ATCIcon('mic');E.atcSend.innerHTML=ATCIcon('send')+'<span> 전송</span>';
  if(!SR){E.atcMic.disabled=true;E.atcMic.title='이 브라우저는 음성 인식 미지원 — 텍스트로 입력하세요'}
  E.atcMute.onclick=()=>ATCComm.setMute(!ATCComm.muted);E.atcKo.onclick=()=>ATCComm.setKo(!ATCComm.ko);E.atcFlt.onclick=()=>ATCComm.setFilter(!ATCComm.flt);
  E.atcMic.onclick=()=>{safe(()=>snd.init());MIC.start()};
  E.atcSend.onclick=()=>{safe(()=>snd.init());ATCComm.send(E.atcIn.value);E.atcIn.focus()};
  E.atcIn.addEventListener('input',()=>{this.sugg(true);this.live()});
  E.atcIn.addEventListener('focus',()=>{this.sugg(true)});
  E.atcIn.addEventListener('blur',()=>setTimeout(()=>this.close(),180));
  // 기존 비행 단축키로 새지 않도록 입력창 키 이벤트는 여기서 멈춘다
  for(const ev of['keyup','keypress'])E.atcIn.addEventListener(ev,e=>e.stopPropagation());
  E.atcIn.addEventListener('keydown',e=>{e.stopPropagation();const k=e.key;
   if(k==='ArrowDown'||k==='ArrowUp'){if(!this.open)this.sugg(true);this.move(k==='ArrowDown'?1:-1);e.preventDefault();return}
   if(k==='Escape'){if(this.open){this.close();e.preventDefault()}else E.atcIn.blur();return}
   if(k==='Enter'){e.preventDefault();if(this.open&&this.ai>=0){this.pick(this.ai);return}if(!this.open){safe(()=>snd.init());ATCComm.send(E.atcIn.value)}else this.close();return}
   if(k==='Tab'&&this.open&&this.ai>=0){e.preventDefault();this.pick(this.ai)}});
  E.atcSg.addEventListener('mousedown',e=>e.preventDefault());
  E.atcSg.addEventListener('click',e=>{const it=e.target.closest('[data-i]');if(it)this.pick(+it.dataset.i)});
  this.tb();return true},
 tb(){const E=this.el;if(!E.atcMute)return;E.atcMute.innerHTML=ATCComm.muted?ATCIcon('spkOff')+' 음성 꺼짐':ATCIcon('spk')+' 관제 음성';E.atcMute.classList.toggle('on',!ATCComm.muted);
  E.atcKo.innerHTML=ATCIcon('lang')+(ATCComm.ko?' 한/EN':' EN');E.atcKo.classList.toggle('on',ATCComm.ko);E.atcFlt.innerHTML=ATCIcon(ATCComm.flt?'radio':'list')+(ATCComm.flt?' 현재 주파수':' 전체 기록');E.atcFlt.classList.toggle('on',ATCComm.flt)},
 hint(t,c){const h=this.el.atcHint;if(!h)return;h.textContent=t||'';h.className=c||''},
 live(){const v=this.el.atcIn.value;if(!v.trim()){this.hint('');return}const r=ATCComm.validate(v);if(!r.ok&&r.type==='UNKNOWN'&&this.items&&this.items.some(x=>x.ok)){this.hint('추천 문장을 고르세요 (방향키 · Enter)','');return}if(!r.ok&&r.type==='UNKNOWN'&&this.items&&this.items.length){this.hint('추천 문장이 현재 단계에서 모두 사용 불가 (회색 항목에 사유 표시)','bad');return}this.hint(r.msg,r.ok?(r.warn?'bad':'ok'):'bad')},
 mic(on){const b=this.el.atcMic;if(b)b.classList.toggle('rec',!!on)},
 setInput(v,final){const i=this.el.atcIn;if(!i)return;i.value=v;i.style.color=final?'':'#8aa0b3';if(final)this.live()},
 sugg(show){const E=this.el;if(!E.atcSg)return;if(!T.on){this.close();return}const v=E.atcIn.value;if(show===undefined&&!this.open)return;
  this.items=ATCComm.suggest(v);if(!this.items.length||(document.activeElement!==E.atcIn&&!show)){this.close();return}
  const esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
  E.atcSg.innerHTML=this.items.map((it,i)=>{let s='',p=0;for(const[a,l]of(it.hl||[])){s+=esc(it.text.slice(p,a))+'<mark>'+esc(it.text.slice(a,a+l))+'</mark>';p=a+l}s+=esc(it.text.slice(p));
   const k=ATCComm.ko?KO_BODY(it.text):null;return'<div data-i="'+i+'" role="option" class="'+(it.ok?'':'dis')+'" title="'+esc(it.why||'')+'"><span>'+s+'</span><small>'+esc(it.ok?(k||''):(it.why||'불가'))+'</small></div>'}).join('');
  this.ai=this.items.findIndex(x=>x.ok);E.atcSg.classList.add('open');this.open=true;this.hl()},
 hl(){[...this.el.atcSg.children].forEach((d,i)=>d.classList.toggle('on',i===this.ai));const a=this.el.atcSg.children[this.ai];if(a)a.scrollIntoView({block:'nearest'})},
 move(d){if(!this.items.length)return;let i=this.ai;for(let n=0;n<this.items.length;n++){i=(i+d+this.items.length)%this.items.length;if(this.items[i].ok)break}this.ai=i;this.hl()},
 pick(i){const it=this.items[i];if(!it||!it.ok)return;this.setInput(it.text,true);this.close();this.el.atcIn.focus();this.hint('선택됨 — 전송 버튼(또는 Enter)으로 보내세요','ok')}, // 선택만으로 전송하지 않음
 close(){if(this.el.atcSg)this.el.atcSg.classList.remove('open');this.open=false;this.ai=-1}};

window.ATCComm=ATCComm;
ATCComm.restore();UIc.init();T.viewRev=(T.viewRev|0)+1;
A.on('state',()=>{if(UIc.open)UIc.sugg()});A.on('clearance',()=>{if(UIc.open)UIc.sugg()});
console.info('[COMM] ready · speech in:',!!SR,'· speech out:',!!window.speechSynthesis);
})();

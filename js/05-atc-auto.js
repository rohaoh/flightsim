(function(){'use strict';
if(window.ATCAuto||!window.ATCManager)return;
const A=ATCManager,T=ATCData,L=ATCLogic,AC=window.ATCAircraft,RWY=window.ATCRunway;
const safe=f=>{try{return f()}catch(e){console.error('[AUTO]',e);return null}};
const AC_OK=()=>typeof st!=='undefined'&&st&&typeof P!=='undefined'&&P&&!(typeof inMenu!=='undefined'&&inMenu);
const ONCE=new Set(),once=k=>{if(ONCE.has(k))return false;ONCE.add(k);return true},drop=p=>{for(const k of[...ONCE])if(k.startsWith(p))ONCE.delete(k)};
const callAp=(stn)=>ATCData.callAp(L.apFor(stn),A.controllers[stn]);
const fq=stn=>T.freqOf(stn,L.apFor(stn)).toFixed(3);
const PENDING_TTL=45000;

/* ---------------- 공통: 관제사 선행 교신 ---------------- */
const ATCAuto={enabled:true,log:[],last:0,
 free(){return T.on&&AC_OK()&&!AC.dead()&&L.connection()==='OK'&&!T.busy&&!T.pending},
 // 정보성 교신 (복창 불필요)
 say(text,key){if(key&&!once(key))return false;A.later(()=>A.atc(text));this.note(key||text);return true},
 // 이관 지시 (복창 시 Turn 1 readback이 주파수를 바꾼다)
 handoff(to,pre,key){if(key&&!once(key))return false;const ap=L.apFor(to),f=T.freqOf(to,ap);
  A.later(()=>{if(T.pending)return;T.handoff={to};T.pending={type:'FREQ_CHANGE',next:L.STATE_FOR_STATION[to]||null,to,ap,freq:f,text:(pre?pre+' ':'')+'contact '+ATCData.callAp(ap,A.controllers[to])+' on '+f.toFixed(3)+'.',rb:f.toFixed(3),station:T.station,t:Date.now(),auto:1};A.atc(T.pending.text);A.emit('clearance',{pending:T.pending})});
  this.note(key);return true},
 // 복창이 필요한 허가
 clear(p,key){if(key&&!once(key))return false;A.later(()=>{if(T.pending)return;T.pending=Object.assign({station:T.station,t:Date.now(),auto:1},p);A.atc(p.text);A.emit('clearance',{pending:T.pending})});this.note(key);return true},
 note(k){this.log.push({t:Date.now(),k});if(this.log.length>60)this.log.shift()},
 // 긴급 교신: 응답 대기/허가 대기와 상관없이 즉시 (우선순위 높음)
 urgent(text,key){if(key&&!once(key))return;if(!T.on||!AC_OK())return;A.atc(text);A.warn(text.replace(/^[^,]+, /,''))}};

/* ---------------- 상태 추적 ---------------- */
let prevState=T.state,gateKey=null,parkT=0,lastPend=null;
A.on('state',d=>{if(d.why==='sync'){ONCE.clear();gateKey=null;parkT=0}prevState=d.prevState||prevState});
const _set=L.setState.bind(L),_force=L.forceState.bind(L);
L.setState=function(s,why){const p=T.state,r=_set(s,why);if(r&&p!==s)ATCAuto._prev=p;return r};
L.forceState=function(s){ATCAuto._prev=T.state;return _force(s)};

/* ---------------- 자동 관제 (1Hz) ---------------- */
function tick(){if(!T.on||!AC_OK()||!ATCAuto.enabled)return;const s=T.state,stn=T.station,air=AC.air(),gs=AC.gs(),now=Date.now();
 // 복창 없는 허가 만료 → 다시 지시할 수 있게
 if(T.pending&&now-T.pending.t>PENDING_TTL){const p=T.pending;T.pending=null;if(p.type==='FREQ_CHANGE')T.handoff=null;if(s.endsWith('_REQUESTED'))L.forceState(ATCAuto._prev&&!ATCAuto._prev.endsWith('_REQUESTED')?ATCAuto._prev:'PARKED');
  A.sys('복창 없음 — '+p.type+' 허가 만료 (다시 요청하거나 관제사 재지시 대기)');drop('ho-');drop('cl-');UIx()}
 safety(s,stn,air,gs);
 if(!ATCAuto.free())return;
 const cs=T.cs();
 // 1) 게이트 대기: 푸시백 안내
 if(!air&&s==='PARKED'&&stn==='GROUND'&&AC.atGate()&&gs<.5){const g=st.gate.n;if(gateKey!==g){gateKey=g;parkT=now}
  if(now-parkT>8000&&!(st.bd>0))ATCAuto.say(callAp('GROUND')+', gate '+g+', advise ready for pushback.','gate-'+g)}
 else if(!AC.atGate())gateKey=null;
 // 2) 푸시백 완료 → 택싱 요청 안내 (pushbackComplete 이벤트에서)
 // 3) 활주로 대기선 도착 → 정지 지시 + TOWER 이관
 if(!air&&s==='HOLD_SHORT'&&stn==='GROUND'){const rw=(T.clearance&&T.clearance.runway)||safe(()=>RWY.departure(T.airport,AC.dstIx()).name);ATCAuto.handoff('TOWER','hold short runway '+rw+',','ho-twr-dep')}
 // 4) 이륙 후 → DEPARTURE 이관 (AGL 150m 이상)
 if(air&&s==='AIRBORNE'&&(stn==='TOWER'||stn==='GROUND')&&AC.agl()>150)ATCAuto.handoff('DEPARTURE','',`ho-dep`);
 // 5) 출발 관제권 이탈 → CENTER
 if(air&&stn==='DEPARTURE'&&L.expectedStation()==='CENTER')ATCAuto.handoff('CENTER','','ho-ctr');
 // 6) 목적지 접근 → APPROACH
 if(air&&stn==='CENTER'&&L.expectedStation()==='APPROACH')ATCAuto.handoff('APPROACH','descend at pilot discretion,','ho-app');
 // 7) 접근 관제 → TOWER
 if(air&&stn==='APPROACH'&&L.expectedStation()==='TOWER')ATCAuto.handoff('TOWER','','ho-twr-arr');
 // 8) TOWER: 최종 접근 중 착륙 허가 (조종사가 먼저 요청하지 않았을 때)
 if(air&&stn==='TOWER'&&s==='APPROACH'&&AC.distTo(AC.dstIx())<L.TWR_R){const a=RWY.arrival(AC.dstIx());ATCAuto.clear({type:'LANDING',next:'LANDING_CLEARED',runway:a.name,text:(window.WX?WX.windPhrase(AC.dstIx()):'wind calm')+', runway '+a.name+', cleared to land.',rb:'Cleared to land runway '+a.name},'cl-land')}
 // 9) 착륙 후 활주로 이탈 → GROUND 이관
 if(!air&&s==='LANDED'&&stn==='TOWER'&&!AC.onRunway(0)&&gs<15)ATCAuto.handoff('GROUND','runway vacated,','ho-gnd-arr');
 // 10) GROUND: 착륙 후 게이트 택싱 허가 (경로 포함, 복창 필요)
 if(!air&&s==='GROUND'&&stn==='GROUND'&&!T.clearance&&gs<12&&once('cl-taxiin')){A.later(()=>{if(!T.pending)A.respond('TAXI_IN','GROUND',{})})}
 UIx()}
setInterval(()=>safe(tick),1000);

/* ---------------- 이벤트 기반 자동 교신 ---------------- */
A.on('pushbackComplete',()=>{if(T.on&&T.station==='GROUND')setTimeout(()=>{if(ATCAuto.free())ATCAuto.say('pushback complete, request taxi when ready.','pbdone')},1200)});
A.on('taxiTurn',d=>{if(!T.on||T.station!=='GROUND'||!d.turn||d.turn.dir==='STRAIGHT')return;const t=d.turn;if(once('turn-'+Math.round(t.s)+'-'+t.onto)){if(T.busy||T.pending){A.sys('회전 안내: '+(t.dir==='LEFT'?'좌회전':'우회전')+' → '+t.onto);return}A.atc('turn '+t.dir.toLowerCase()+' onto '+t.onto+'.')}});
A.on('taxiOffRoute',()=>{ATCAuto.urgent(T.cs()+', you appear off the cleared route, hold position and request new routing.','off-'+(window.TaxiGuide&&TaxiGuide.route?TaxiGuide.route.length|0:0))});
A.on('handoff',d=>{if(d.self)return;const to=d.to,cs=T.cs();drop('cl-');
 setTimeout(()=>{if(!T.on||T.station!==to)return;
  if(to==='TOWER'&&T.state==='HOLD_SHORT'){const rw=(T.clearance&&T.clearance.runway)||RWY.departure(T.airport,AC.dstIx()).name;ATCAuto.say(callAp('TOWER')+', hold short runway '+rw+', report ready for departure.','c-twr')}
  else if(to==='DEPARTURE'){const cur=Math.round(AC.altFt()/1000)*1000,alt=Math.max(6000,cur+3000),fl=alt>=18000?'flight level '+alt/100:alt+' feet';ATCAuto.clear({type:'CLIMB',next:null,alt,text:callAp('DEPARTURE')+', radar contact, climb and maintain '+fl+'.',rb:'Climb and maintain '+fl},'c-dep')}
  else if(to==='CENTER')ATCAuto.say(callAp('CENTER')+', radar contact, maintain present altitude.','c-ctr');
  else if(to==='APPROACH'){const a=RWY.arrival(AC.dstIx());ATCAuto.say(callAp('APPROACH')+', expect visual approach runway '+a.name+', report field in sight.','c-app')}
  else if(to==='TOWER'&&['APPROACH','LANDING_CLEARED'].includes(T.state))ATCAuto.say(callAp('TOWER')+', continue approach.','c-twr-arr')},1800)});
A.on('airborne',()=>{if(ATCAuto._prev!=='TAKEOFF_CLEARED')ATCAuto.urgent(T.cs()+', you departed without takeoff clearance, contact '+callAp('TOWER')+' on '+fq('TOWER')+' immediately.','to-noclr-'+Date.now())});
A.on('landed',d=>{if(!d.cleared)ATCAuto.urgent(T.cs()+', you landed without clearance, vacate the runway and contact '+callAp('GROUND')+'.','ld-noclr-'+Date.now())});

/* ---------------- 안전 검사 ---------------- */
let incT=0,passSeen=false;
function safety(s,stn,air,gs){
 // 허가 없는 활주로 진입 / 이륙 활주
 if(!air&&AC.onRunway(0)&&gs>1.5&&!['TAKEOFF_CLEARED','LANDED','LANDING_CLEARED'].includes(s)&&!(window.TaxiCross&&TaxiCross.onCleared())){if(!incT)incT=Date.now();if(Date.now()-incT>700)ATCAuto.urgent(T.cs()+', stop immediately, you are not cleared onto the runway.','inc')}
 else if(!AC.onRunway(30)){incT=0;drop('inc')}
 // 택싱 정지선 통과 (TaxiGuide)
 const G=window.TaxiGuide;if(G&&G.route&&G.passed&&!passSeen){passSeen=true;if(T.state!=='TAKEOFF_CLEARED')ATCAuto.urgent(T.cs()+', hold position, you crossed the holding point without clearance.','pass')}
 if(!G||!G.route||!G.passed){passSeen=false;drop('pass')}
 // 지상 과속 택싱 (활주로 밖 30kt 초과)
 if(!air&&!AC.onRunway(0)&&gs>15.5&&['TAXIING','TAXI_CLEARED','GROUND'].includes(s))ATCAuto.urgent(T.cs()+', reduce taxi speed.','spd-'+(Date.now()/60000|0))}

/* ---------------- 푸시백 연동: 허가 후 조종사가 기존 기능으로 시작 ---------------- */
const _acts=L.actions.bind(L);
L.actions=function(){const Lx=_acts();if(T.on&&AC_OK()&&T.station==='GROUND'&&T.state==='PUSHBACK_CLEARED'&&AC.atGate()&&!AC.inPushback()&&!T.pbDone)Lx.unshift({type:'PB_START',label:'Start pushback (T)',why:null,icon:'push'});return Lx};
const _req=A.request.bind(A);
A.request=function(type,opt){if(type==='PB_START'){if(typeof pbReq==='function')pbReq();A.sys('조종사: 기존 푸시백 기능 실행 (pbReq)');return{ok:1}}return _req(type,opt)};
// 허가 없이 기존 푸시백(T 키 등)을 시작하면 Turn 1이 경고 — 여기서는 관제사 음성 경고 추가
const _tick=A.tick.bind(A);
A.tick=function(){_tick();if(T.on&&AC_OK()&&AC.inPushback()&&T.state==='PARKED'&&T.station==='GROUND')ATCAuto.urgent(T.cs()+', pushback not approved, stop pushback and request clearance.','pb-noclr')};

/* ---------------- 패널: 공항별 유도로 지원 표시 + 자동 관제 표시 ---------------- */
function UIx(){const nt=document.getElementById('atcNt');if(!nt)return;let el=document.getElementById('atcAu');if(!el){el=document.createElement('div');el.id='atcAu';el.className='nt';nt.parentNode.insertBefore(el,nt.nextSibling)}
 const N=window.TAXI_NET,sup=N?RW.map((r,i)=>r.sn+(N.aps.has(i)?'':' (미지원)')).join(' · '):'—';
 const k=sup+'|'+ATCAuto.enabled;if(el._k===k)return;el._k=k;el.textContent='자동 관제 '+(ATCAuto.enabled?'ON':'OFF')+' · 유도로 안내: '+sup}
window.ATCAuto=ATCAuto;window.ATCAutoState=()=>({once:[...ONCE],last:ATCAuto.log.slice(-5)});
setTimeout(()=>safe(UIx),500);
console.info('[AUTO] mixed ATC ready');
})();

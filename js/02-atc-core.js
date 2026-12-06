(function(){'use strict';
if(window.ATCManager)return; // 중복 로드 방지
/* ---------------- ATCIcon: 자체 SVG 픽토그램 (이모지 대신, currentColor로 기존 UI 색을 따른다) ---------------- */
const ATCIcon=(()=>{const P={
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
 spk:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
 spkOff:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
 lang:'<path d="M3.5 6h9M8 4v2M5.5 6c.8 3.2 3 5.6 6 7M11 6c-.9 3.6-3.4 6.4-7 8"/><path d="M13.5 20l3.5-9 3.5 9M14.8 17h4.4"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".9"/><circle cx="4" cy="12" r=".9"/><circle cx="4" cy="18" r=".9"/>',
 radio:'<path d="M12 13v8M8.5 21h7"/><circle cx="12" cy="10" r="1.6"/><path d="M8.6 6.6a4.8 4.8 0 0 0 0 6.8M15.4 6.6a4.8 4.8 0 0 1 0 6.8M5.8 3.8a8.8 8.8 0 0 0 0 12.4M18.2 3.8a8.8 8.8 0 0 1 0 12.4"/>',
 send:'<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
 left:'<path d="M17 20v-7a4 4 0 0 0-4-4H5"/><path d="M9 5L5 9l4 4"/>',
 right:'<path d="M7 20v-7a4 4 0 0 1 4-4h8"/><path d="M15 5l4 4-4 4"/>',
 straight:'<path d="M12 21V4M7 9l5-5 5 5"/>',
 warn:'<path d="M12 3.5L21.5 20h-19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
 stop:'<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="M7.5 12h9"/>',
 down:'<path d="M12 4v15M6.5 13.5L12 19l5.5-5.5"/>',
 push:'<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5"/><path d="M5 20h14"/>'};
 const f=(k,cls)=>'<svg class="aic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[k]||'')+'</svg>';f.P=P;return f})();
window.ATCIcon=ATCIcon;
const LS_ON='sim_atc_on',LS_OPEN='sim_atc_open';
const safe=f=>{try{return f()}catch(e){console.error('[ATC]',e);return null}};

/* ---------------- ATCData: 관제소 · 주파수 · 호출부호 · 상태 · 허가 · 교신 기록 ---------------- */
const ATCData={
 // 주의: 시뮬레이터용 가상 주파수 (실제 공항 데이터 아님)
 STATIONS:{
  GROUND:   {id:'GROUND',   short:'GND',name:'Ground',   local:true, duties:['푸시백 허가','택싱 허가','지상 이동 관제','착륙 후 게이트 유도']},
  TOWER:    {id:'TOWER',    short:'TWR',name:'Tower',    local:true, duties:['이륙 허가','착륙 허가','활주로 관리','활주로 횡단']},
  DEPARTURE:{id:'DEPARTURE',short:'DEP',name:'Departure',local:false,duties:['이륙 후 상승 관제','출발 경로','항로 관제소 이관']},
  CENTER:   {id:'CENTER',   short:'CTR',name:'Center',   local:false,duties:['순항 고도 관제','항로 관제','접근 관제소 이관']},
  APPROACH: {id:'APPROACH', short:'APP',name:'Approach', local:false,duties:['강하 관제','접근 유도','타워 이관']}},
 FREQ:{GROUND:[121.900,121.800,121.750,121.650,121.700],TOWER:[118.100,118.300,118.500,118.700,118.900],DEPARTURE:[124.000,124.200,124.350,124.500,124.650],CENTER:[132.450],APPROACH:[119.100,119.250,119.400,119.550,119.700]},
 STATES:['PARKED','PUSHBACK_REQUESTED','PUSHBACK_CLEARED','TAXI_REQUESTED','TAXI_CLEARED','TAXIING','HOLD_SHORT','TAKEOFF_REQUESTED','TAKEOFF_CLEARED','AIRBORNE','DEPARTURE','CENTER','APPROACH','LANDING_CLEARED','LANDED','GROUND'],
 STATE_KO:{PARKED:'주기 중',PUSHBACK_REQUESTED:'푸시백 요청',PUSHBACK_CLEARED:'푸시백 허가',TAXI_REQUESTED:'택싱 요청',TAXI_CLEARED:'택싱 허가',TAXIING:'택싱 중',HOLD_SHORT:'활주로 대기',TAKEOFF_REQUESTED:'이륙 요청',TAKEOFF_CLEARED:'이륙 허가',AIRBORNE:'이륙',DEPARTURE:'출발',CENTER:'순항',APPROACH:'접근',LANDING_CLEARED:'착륙 허가',LANDED:'착륙',GROUND:'지상 (착륙 후)'},
 on:false,station:'GROUND',airport:0,state:'PARKED',
 clearance:null,   // 현재 유효한 허가 {type,text,runway,gate,t}
 pending:null,     // 관제사가 발부했지만 조종사 복창 전인 허가 {type,text,next,station,...}
 handoff:null,     // 관제사가 지시한 이관 {to,freq} — 복창 시 주파수 전환
 pbDone:false,pbSeen:false,busy:false,log:[],LOG_MAX:200,
 callsign:{tel:'',num:'',reg:''},
 freqOf(stn,ap){const a=this.FREQ[stn]||[0];return a[Math.min(a.length-1,Math.max(0,ap|0))]},
 cs(){return this.callsign.tel+' '+this.callsign.num},
 push(from,text,stn){const e={t:Date.now(),from,stn:stn||this.station,fq:this.freqOf(stn||this.station,this.airport),text};this.log.push(e);if(this.log.length>this.LOG_MAX)this.log.splice(0,this.log.length-this.LOG_MAX);return e}};

/* ---------------- 항공기 상태 읽기 (기존 전역을 읽기만) ---------------- */
const AC={
 ok(){return typeof st!=='undefined'&&typeof P!=='undefined'&&!!st&&!!P&&!!st.v&&!(typeof inMenu!=='undefined'&&inMenu)},
 pos(){return P.position},
 gs(){return Math.hypot(st.v.x,st.v.z)},
 air(){return !!st.air},
 dead(){return !!(st.dead||st.ej)},
 hdg(){return safe(()=>att().hd)||0},
 agl(){const p=P.position;return p.y-(safe(()=>terrain(p.x,p.z))||0)},
 altFt(){return P.position.y*3.281},
 atGate(){return !!st.gate},
 inPushback(){return !!st.pb},
 nearestAirport(){const p=P.position;let b=-1,bd=1e18;RW.forEach((r,i)=>{const d=Math.hypot(p.x-r.x,p.z-r.z);if(d<bd){bd=d;b=i}});return{i:b,d:bd}},
 distTo(i){const r=RW[i],p=P.position;return r?Math.hypot(p.x-r.x,p.z-r.z):1e9},
 depIx(){return st.dep==null?CFG.dep:st.dep},
 dstIx(){return st.tgt==null?CFG.dst:st.tgt},
 onRunway(m){const p=P.position;return safe(()=>rwAt(p.x,p.z,m||0))||null}};

/* ---------------- 활주로 이름 (기존 활주로 도색 규칙과 동일: 36/18 + L/R) ---------------- */
const RWY={
 // 기존 코드: 주 활주로 mkRwTex(...,'36',ts>0?'L':'R','18',ts>0?'R':'L'), 보조(RW2) RTf(ts)='36'+(ts>0?'R':'L')
 name(rw,north){if(!rw)return'—';
  if(rw.h!==undefined){ // ARW: 방위로 번호 계산 (도색 번호와 다를 수 있음 → R1 표기 병기)
   let h=(Math.atan2(rw.sh,-rw.ch)*57.2958+360)%360;if(!north)h=(h+180)%360;let n=Math.round(h/10)%36;if(n==0)n=36;return String(n).padStart(2,'0')+' ('+rw.id.replace(rw.p.id,'')+')'}
  const main=!rw.p,ts=main?rw.ts:rw.p.ts,L=main?(ts>0?'L':'R'):(ts>0?'R':'L'),Rr=L=='L'?'R':'L';return north?'36'+L:'18'+Rr},
 // 임시 배정 규칙 (풍향 데이터가 기존 코드에 없음): 목적지 방향으로 출발
 departure(ap,dst){const a=RW[ap],b=RW[dst];const north=!b||b===a?true:(b.z<a.z);return{rw:a,north,name:this.name(a,north)}},
 arrival(ap){const a=RW[ap],p=P.position;const north=p.z>a.z;return{rw:a,north,name:this.name(a,north)}}};

/* ---------------- ATCController: 관제소별 담당 업무 ---------------- */
class ATCController{
 constructor(def){Object.assign(this,def);this.handles=ATCController.HANDLES[def.id]||[]}
 freq(ap){return ATCData.freqOf(this.id,this.STN_AP(ap))}
 STN_AP(ap){return this.local?ap:ap}
 canHandle(type){return this.handles.includes(type)}
 label(ap){return ATCData.callAp(ap,this)}}
ATCController.HANDLES={GROUND:['PUSHBACK','TAXI','TAXI_IN','FREQ_CHANGE'],TOWER:['TAKEOFF','LANDING','FREQ_CHANGE'],DEPARTURE:['CLIMB','FREQ_CHANGE'],CENTER:['CLIMB','FREQ_CHANGE'],APPROACH:['FREQ_CHANGE']};
ATCData.callAp=(ap,c)=>(c.local?(RW[ap]?RW[ap].sn+' ':''):'')+c.name;
const CTRL={};Object.keys(ATCData.STATIONS).forEach(k=>CTRL[k]=new ATCController(ATCData.STATIONS[k]));

/* ---------------- ATCLogic: 조건 검사 · 요청 처리 · 상태 전환 · 거부 · 중복 방지 ---------------- */
const T=ATCData;
// 허용된 상태 전환 (실제 항공기 상태/조종사 복창 확인 후에만 이동)
const TRANS={PARKED:['PUSHBACK_REQUESTED','TAXI_REQUESTED','HOLD_SHORT','AIRBORNE'],PUSHBACK_REQUESTED:['PUSHBACK_CLEARED','PARKED'],PUSHBACK_CLEARED:['TAXI_REQUESTED','PARKED'],
 TAXI_REQUESTED:['TAXI_CLEARED','PARKED','PUSHBACK_CLEARED','GROUND'],TAXI_CLEARED:['TAXIING','HOLD_SHORT','PARKED'],TAXIING:['HOLD_SHORT','TAXI_CLEARED','PARKED','AIRBORNE'],
 HOLD_SHORT:['TAKEOFF_REQUESTED','TAXIING','AIRBORNE'],TAKEOFF_REQUESTED:['TAKEOFF_CLEARED','HOLD_SHORT'],TAKEOFF_CLEARED:['AIRBORNE','HOLD_SHORT'],
 AIRBORNE:['DEPARTURE','CENTER','APPROACH','LANDED'],DEPARTURE:['CENTER','APPROACH','LANDED'],CENTER:['APPROACH','DEPARTURE','LANDED'],APPROACH:['LANDING_CLEARED','CENTER','LANDED'],
 LANDING_CLEARED:['LANDED','APPROACH'],LANDED:['GROUND','AIRBORNE'],GROUND:['PARKED','TAXIING','AIRBORNE','GROUND']};
const ONCE=new Set();
const ATCLogic={
 RANGE_LOCAL:9000,          // GROUND/TOWER 수신 범위 (m)
 TWR_R:6500,APP_R:12000,DEP_R:7000, // 관제권 경계 (시뮬레이터 축척, 임시 값)
 // 관제소별 담당 공항: DEP=출발 공항, APP=도착 공항, GND/TWR=공중이면 가까운 쪽(출발/도착), 지상이면 현재 공항
 apFor(stn){if(!AC.ok())return T.airport;const dep=AC.depIx(),dst=AC.dstIx();if(stn==='DEPARTURE')return dep;if(stn==='APPROACH')return dst==null?dep:dst;if(stn==='CENTER')return T.airport;
  if(AC.air())return dst!=null&&AC.distTo(dst)<AC.distTo(dep)?dst:dep;const n=AC.nearestAirport().i;return n<0?T.airport:n},
 once(k){if(ONCE.has(k))return false;ONCE.add(k);return true},
 clearOnce(prefix){for(const k of [...ONCE])if(k.startsWith(prefix))ONCE.delete(k)},
 setState(s,why){if(s===T.state)return true;const ok=(TRANS[T.state]||[]).includes(s);
  if(!ok){console.warn('[ATC] 거부된 상태 전환',T.state,'→',s,why||'');return false}
  T.state=s;ATCManager.emit('state',{state:s,why});return true},
 forceState(s){T.state=s;ATCManager.emit('state',{state:s,why:'sync'})},
 connection(){if(!T.on)return'OFF';if(!AC.ok())return'IDLE';if(AC.dead())return'LOST';
  const c=CTRL[T.station];if(c.local&&AC.distTo(T.airport)>this.RANGE_LOCAL)return'RANGE';return'OK'},
 // 현재 항공기 상황에서 담당해야 할 관제소 (이관 판단용)
 expectedStation(){if(!AC.ok())return T.station;const air=AC.air(),s=T.state;
  if(!air){if(['HOLD_SHORT','TAKEOFF_REQUESTED','TAKEOFF_CLEARED'].includes(s))return T.station==='GROUND'?'TOWER':T.station;
   if(s==='LANDED')return AC.onRunway(0)||AC.gs()>15?'TOWER':'GROUND';
   return'GROUND'}
  const dep=AC.depIx(),dst=AC.dstIx(),dd=AC.distTo(dep),dt=AC.distTo(dst),agl=AC.agl();
  if(dst!=null&&dst!==dep&&dt<this.TWR_R&&['APPROACH','LANDING_CLEARED'].includes(s))return'TOWER';
  if(dst!=null&&dst!==dep&&dt<this.APP_R&&!(dd<this.DEP_R&&['AIRBORNE','DEPARTURE'].includes(s)))return'APPROACH';
  if(dd<this.DEP_R&&agl<1500/3.281&&['AIRBORNE','TAKEOFF_CLEARED'].includes(s)&&T.station==='TOWER')return agl>120?'DEPARTURE':'TOWER';
  if(dd<this.DEP_R&&['AIRBORNE','DEPARTURE'].includes(s))return'DEPARTURE';
  return'CENTER'},
 STATE_FOR_STATION:{DEPARTURE:'DEPARTURE',CENTER:'CENTER',APPROACH:'APPROACH'},
 // 조종사 요청 목록 (현재 관제소 · 상태 기준). 사용할 수 없는 요청은 사유와 함께 disabled
 actions(){const L=[];if(!T.on||!AC.ok())return L;const s=T.state,stn=T.station,air=AC.air();
  if(T.pending)L.push({type:'READBACK',label:'복창 (Readback)',rb:1});
  const add=(type,label,why)=>L.push({type,label,why:why||null});
  if(stn==='GROUND'&&!air){
   if(s==='PARKED')add('PUSHBACK','Request pushback',AC.atGate()?null:'게이트에 있을 때만');
   if(s==='PARKED'||s==='PUSHBACK_CLEARED')add('TAXI','Request taxi',this.taxiBlock());
   if(s==='GROUND')add('TAXI_IN','Request taxi to gate');}
  if(stn==='TOWER'){if(s==='HOLD_SHORT')add('TAKEOFF','Request takeoff');if(s==='APPROACH')add('LANDING','Request landing')}
  if((stn==='DEPARTURE'||stn==='CENTER')&&air)add('CLIMB','Request climb');
  const exp=this.expectedStation();add('FREQ_CHANGE','Request frequency change',T.handoff?null:exp===stn?'현재 관제소 유지':null);
  return L},
 taxiBlock(){if(AC.inPushback())return'푸시백 진행 중';if(AC.atGate())return'게이트 — 푸시백 먼저';if(AC.onRunway(0))return'활주로 위';return null},
 // 요청 검사: {ok, reason, ...}
 check(type,sOv){if(!T.on)return{ok:0,reason:'ATC OFF'};if(!AC.ok())return{ok:0,reason:'비행 중이 아님'};
  const cn=this.connection();if(cn==='RANGE')return{ok:0,reason:'no response',silent:1};if(cn!=='OK')return{ok:0,reason:'통신 불가'};
  if(T.busy)return{ok:0,reason:'standby',atc:'Station calling, standby.'};
  if(type==='READBACK')return T.pending?{ok:1}:{ok:0,reason:'복창할 허가 없음'};
  const c=CTRL[T.station];if(!c.canHandle(type)){const to=this.ownerOf(type);return{ok:0,reason:'wrong station',atc:to?'Contact '+ATCData.callAp(this.apFor(to),CTRL[to])+' on '+T.freqOf(to,this.apFor(to)).toFixed(3)+' for that request.':'Unable.'}}
  const s=sOv||T.state,air=AC.air(),gs=AC.gs();
  switch(type){
   case'PUSHBACK':if(air)return{ok:0,atc:'Unable, you are airborne.'};if(s!=='PARKED')return{ok:0,atc:'Unable pushback in current phase ('+s+').'};if(!AC.atGate())return{ok:0,atc:'Unable, you are not at a gate.'};if(AC.inPushback())return{ok:0,atc:'Pushback already in progress.'};if(gs>1)return{ok:0,atc:'Unable, stop the aircraft first.'};return{ok:1};
   case'TAXI':{if(air)return{ok:0,atc:'Unable, you are airborne.'};if(!['PARKED','PUSHBACK_CLEARED'].includes(s))return{ok:0,atc:'Unable taxi in current phase ('+s+').'};const b=this.taxiBlock();if(b==='푸시백 진행 중')return{ok:0,atc:'Standby, complete pushback first.'};if(b)return{ok:0,atc:AC.atGate()?'Pushback required before taxi. Request pushback.':'Unable, you are on the runway.'};if(s==='PUSHBACK_CLEARED'&&T.pbSeen&&!T.pbDone)return{ok:0,atc:'Report pushback complete first.'};if(AC.nearestAirport().d>4500)return{ok:0,atc:'Unable, you are not at the airport.'};return{ok:1}}
   case'TAXI_IN':if(air||s!=='GROUND')return{ok:0,atc:'Unable taxi to gate in current phase.'};if(AC.onRunway(0))return{ok:0,atc:'Vacate the runway first.'};return{ok:1};
   case'TAKEOFF':{if(air)return{ok:0,atc:'Unable, you are airborne.'};if(s!=='HOLD_SHORT')return{ok:0,atc:'Unable, report holding short of the runway.'};if(gs>2)return{ok:0,atc:'Unable, stop the aircraft at the holding point.'};const occ=this.runwayOccupied();if(occ)return{ok:0,atc:'Hold position, runway occupied.'};return{ok:1}}
   case'LANDING':if(!air)return{ok:0,atc:'Unable, you are on the ground.'};if(s!=='APPROACH')return{ok:0,atc:'Unable, not on approach.'};if(AC.distTo(AC.dstIx())>this.TWR_R*1.6)return{ok:0,atc:'Continue approach, too far for landing clearance.'};return{ok:1};
   case'CLIMB':if(!air)return{ok:0,atc:'Unable, you are on the ground.'};return{ok:1};
   case'FREQ_CHANGE':{if(T.handoff)return{ok:1};const e=this.expectedStation();if(e===T.station)return{ok:0,atc:'Remain this frequency.'};return{ok:1,to:e}}}
  return{ok:0,reason:'unknown'}},
 ownerOf(type){for(const k in CTRL)if(CTRL[k].canHandle(type)&&type!=='FREQ_CHANGE')return k;return null},
 // 다른 항공기 데이터가 기존 코드에 없음 → 현재 점유자는 없음. (TURN 4에서 확장 지점)
 runwayOccupied(){return false}};

/* ---------------- ATCManager: 전체 관리 · 모니터링 · 이벤트 ---------------- */
const listeners={};
const ATCManager={
 data:T,controllers:CTRL,logic:ATCLogic,_st:null,_air:null,_timer:null,_pend:null,
 on(ev,f){(listeners[ev]||(listeners[ev]=[])).push(f);return()=>{const a=listeners[ev];const i=a.indexOf(f);if(i>=0)a.splice(i,1)}},
 emit(ev,d){(listeners[ev]||[]).slice().forEach(f=>safe(()=>f(d)));if(ev!=='tick')UI.dirty=1},
 init(){if(this._timer)return;T.on=(()=>{try{return localStorage.getItem(LS_ON)==='1'}catch(e){return false}})();
  this._timer=setInterval(()=>safe(()=>this.tick()),250);UI.init();this.emit('init',{});console.info('[ATC] initialized',T.on?'ON':'OFF')},
 setOn(v){v=!!v;if(T.on===v)return;T.on=v;try{localStorage.setItem(LS_ON,v?'1':'0')}catch(e){}
  if(v){this._st=null;this.sync(true);this.sys('ATC ON — '+this.stationLabel()+' '+this.freqStr())}else{clearTimeout(this._pend);T.busy=false;T.pending=null;T.handoff=null;this.sys('ATC OFF — 기존 비행은 그대로 동작')}this.emit('power',{on:v})},
 stationLabel(){return ATCData.callAp(T.airport,CTRL[T.station])},
 freqStr(){return T.freqOf(T.station,T.airport).toFixed(3)},
 sys(text){T.push('SYS',text);this.emit('msg',{})},
 warn(text,key){if(key&&!ATCLogic.once(key))return;T.push('WARN',text);this.emit('msg',{});safe(()=>toast('ATC: '+text,'w'))},
 atc(text,stn){T.push('ATC',T.cs()+', '+text,stn);this.emit('msg',{})},
 pilot(text){text=String(text).trim().replace(/[.,\s]+$/,'');const has=T.callsign.num&&text.toLowerCase().includes(T.callsign.num);T.push('PILOT',has?text:text+', '+T.cs());this.emit('msg',{})},
 updateCallsign(){safe(()=>{const t=ACT[ACI>>1]||ACT[0],l=ACL[t.al[ACI&1]]||ACL[0];let h=0;const s=l.r+'|'+(typeof SEED!=='undefined'?SEED:0);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
   T.callsign={tel:l.n.split(' ')[0].replace(/^./,c=>c)+'',num:String(100+h%900),reg:l.r,airline:l.n}})},
 // 리셋/새 비행 감지 시 실제 항공기 상태로 관제 상태 재구성
 sync(force){if(!AC.ok())return;if(!force&&this._st===st)return;this._st=st;this._air=AC.air();
  clearTimeout(this._pend);T.busy=false;T.pending=null;T.handoff=null;T.clearance=null;T.pbDone=false;T.pbSeen=false;ONCE.clear();this.updateCallsign();
  const na=AC.nearestAirport();T.airport=na.i<0?0:na.i;
  if(AC.air()){const d=AC.distTo(AC.dstIx());if(d<ATCLogic.APP_R&&AC.dstIx()!==AC.depIx()){T.station='APPROACH';ATCLogic.forceState('APPROACH')}else{T.station='CENTER';ATCLogic.forceState('CENTER')}T.airport=AC.dstIx()}
  else if(AC.onRunway(0)){T.station='TOWER';ATCLogic.forceState('HOLD_SHORT');T.clearance={type:'LINEUP',text:'Lined up on runway'}}
  else{T.station='GROUND';ATCLogic.forceState('PARKED')}
  if(T.on)this.sys('비행 상태 동기화: '+T.state+' · '+this.stationLabel())},
 // 조종사 요청 (UI 버튼 · TURN 3 텍스트/음성 입력에서 같은 진입점 사용)
 request(type,opt){if(!T.on)return{ok:0,reason:'ATC OFF'};const r=ATCLogic.check(type);
  const say=PILOT_TXT[type];
  if(type==='READBACK'){if(!r.ok)return r;return this.readback(opt&&opt.text)}
  const typed=opt&&opt.text;if((say||typed)&&r.reason!=='no response'&&type!=='READBACK')this.pilot(typed||say(opt||{}));
  if(!r.ok){if(r.silent){
    if(type==='FREQ_CHANGE'){const to=ATCLogic.expectedStation();if(to!==T.station){const from=T.station,tap=ATCLogic.apFor(to);T.station=to;T.airport=tap;T.pending=null;T.handoff=null;const nx=ATCLogic.STATE_FOR_STATION[to];if(nx)ATCLogic.setState(nx,'self-tune');
     this.sys('응답 없음 — 조종사가 직접 주파수 변경: '+CTRL[from].short+' → '+CTRL[to].short+' '+T.freqOf(to,tap).toFixed(3));this.emit('handoff',{from,to,self:1});return{ok:1,self:1}}}
    this.sys('응답 없음 — '+this.stationLabel()+' 수신 범위 밖');return r}
   if(r.reason==='standby'){this.atc(r.atc);return r}
   this.later(()=>{this.atc(r.atc||('Unable. '+(r.reason||'')));this.emit('reject',{type,r})});return r}
  const prev=T.state;
  if(type==='PUSHBACK')ATCLogic.setState('PUSHBACK_REQUESTED');
  if(type==='TAXI')ATCLogic.setState('TAXI_REQUESTED');
  if(type==='TAKEOFF')ATCLogic.setState('TAKEOFF_REQUESTED');
  this.later(()=>this.respond(type,prev,r));return{ok:1}},
 later(f){T.busy=true;UI.dirty=1;clearTimeout(this._pend);this._pend=setTimeout(()=>{T.busy=false;safe(f);UI.dirty=1},900+Math.random()*700)},
 // 관제사 응답: 허가를 발부하고 조종사 복창을 기다린다 (복창 전에는 상태가 CLEARED로 바뀌지 않음)
 respond(type,prev,r){const ap=T.airport;
  // 응답 지연 중 항공기 상태가 바뀌었으면 다시 검사
  const again=ATCLogic.check(type,prev);if(!again.ok&&again.reason!=='standby'){if(T.state.endsWith('_REQUESTED'))ATCLogic.forceState(prev);this.atc(again.atc||'Unable.');return}
  switch(type){
   case'PUSHBACK':{const g=st.gate;T.pending={type,next:'PUSHBACK_CLEARED',gate:g&&g.n,text:'pushback approved'+(g?' from gate '+g.n:'')+'. Advise ready for taxi.',rb:'Pushback approved'};break}
   case'TAXI':{const d=RWY.departure(ap,AC.dstIx());T.pending={type,next:'TAXI_CLEARED',runway:d.name,text:'taxi to holding point runway '+d.name+'. Hold short of runway '+d.name+'.',rb:'Taxi to holding point runway '+d.name+', hold short runway '+d.name};break}
   case'TAXI_IN':{const g=safe(()=>tgGate());T.pending={type,next:'GROUND',gate:g&&g.n,text:'taxi to '+(g?'gate '+g.n:'the apron')+'.',rb:'Taxi to '+(g?'gate '+g.n:'the apron')};break}
   case'TAKEOFF':{const rw=AC.onRunway(60)||RW[ap];const north=AC.hdg()<90||AC.hdg()>270;const n=RWY.name(rw,north);T.pending={type,next:'TAKEOFF_CLEARED',runway:n,text:(window.WX?WX.windPhrase(ap):'wind calm')+', runway '+n+', cleared for takeoff.',rb:'Cleared for takeoff runway '+n};break}
   case'LANDING':{const a=RWY.arrival(AC.dstIx());T.pending={type,next:'LANDING_CLEARED',runway:a.name,text:(window.WX?WX.windPhrase(AC.dstIx()):'wind calm')+', runway '+a.name+', cleared to land.',rb:'Cleared to land runway '+a.name};break}
   case'CLIMB':{const cur=Math.round(AC.altFt()/1000)*1000,tgt=Math.min(41000,cur+(cur<10000?3000:4000)),fl=tgt>=18000?'flight level '+(tgt/100):tgt+' feet';T.pending={type,next:null,alt:tgt,text:'climb and maintain '+fl+'.',rb:'Climb and maintain '+fl};break}
   case'FREQ_CHANGE':{const to=T.handoff?T.handoff.to:r.to,tap=ATCLogic.apFor(to),fq=T.freqOf(to,tap);
    T.pending={type,next:ATCLogic.STATE_FOR_STATION[to]||null,to,ap:tap,freq:fq,text:'contact '+ATCData.callAp(tap,CTRL[to])+' on '+fq.toFixed(3)+'.',rb:fq.toFixed(3)};break}}
  if(T.pending){T.pending.station=T.station;T.pending.t=Date.now();this.atc(T.pending.text);this.emit('clearance',{pending:T.pending})}},
 readback(tx){const c=T.pending;if(!c)return{ok:0};if(c.station!==T.station){T.pending=null;return{ok:0}}
  this.pilot(tx||c.rb);T.pending=null;
  if(c.type==='FREQ_CHANGE'){const from=T.station;T.station=c.to;T.handoff=null;if(c.ap!=null)T.airport=c.ap;
   if(c.next&&T.state!==c.next)ATCLogic.setState(c.next,'handoff');
   if(c.to==='GROUND'&&T.state==='LANDED')ATCLogic.setState('GROUND','handoff');
   this.sys('주파수 변경: '+CTRL[from].short+' → '+CTRL[c.to].short+' '+this.freqStr()+' (이전 교신 기록 유지)');this.emit('handoff',{from,to:c.to});return{ok:1}}
  if(c.next)ATCLogic.setState(c.next,'readback');
  T.clearance={type:c.type,text:c.text,runway:c.runway||null,gate:c.gate||null,alt:c.alt||null,t:Date.now()};
  if(c.type==='PUSHBACK'){T.pbDone=false;T.pbSeen=false;this.sys('허가만 발부됨 — 실제 푸시백은 기존 푸시백 기능(T / MCDU ATC <PUSHBACK)으로 직접 시작')}
  if(c.type==='TAXI')this.sys('택싱 허가 — 항공기는 자동으로 움직이지 않음. 직접 지상 이동');
  if(c.type==='TAKEOFF')this.sys('이륙 허가 — 스로틀은 직접 조작');
  if(c.type==='LANDING')this.sys('착륙 허가 — 착륙은 직접 조종');
  this.emit('cleared',{clearance:T.clearance});return{ok:1}},
 // 항공기 상태 모니터링 (4Hz, 렌더 루프와 분리)
 tick(){if(!AC.ok()){UI.render();return}
  if(this._st!==st)this.sync(false);
  if(!T.on){UI.render();return}
  if(AC.dead()){if(ATCLogic.once('dead'))this.warn('통신 두절 — 항공기 손상');UI.render();return}
  const s=T.state,air=AC.air(),gs=AC.gs(),wasAir=this._air;this._air=air;
  // 푸시백: 기존 시스템(st.pb) 진행 감지
  if(AC.inPushback()){T.pbSeen=true;if(!['PUSHBACK_CLEARED'].includes(s)&&ATCLogic.once('pb-noclr'))this.warn('푸시백 허가 없이 푸시백 시작됨');}
  else if(T.pbSeen&&!T.pbDone&&!AC.atGate()){T.pbDone=true;this.sys('푸시백 완료 감지');this.emit('pushbackComplete',{})}
  // 지상 이동
  if(!air){
   if(s==='TAXI_CLEARED'&&gs>2&&!AC.inPushback())ATCLogic.setState('TAXIING','moving');
   if((s==='TAXIING'||s==='TAXI_CLEARED')&&gs<1&&!AC.onRunway(0)&&AC.onRunway(90)&&!(window.TaxiCross&&TaxiCross.suppress())){if(ATCLogic.setState('HOLD_SHORT','stopped near runway')){this.sys('활주로 대기 위치 정지 감지 — TOWER 이관 필요');ATCLogic.clearOnce('rwy-')}}
   if(['PARKED','PUSHBACK_CLEARED','PUSHBACK_REQUESTED','TAXI_REQUESTED'].includes(s)&&gs>3&&!AC.inPushback()&&ATCLogic.once('mv-'+s))this.warn('택싱 허가 없이 이동 중');
   if(AC.onRunway(0)&&!['TAKEOFF_CLEARED','LANDED','HOLD_SHORT'].includes(s)&&gs>1&&!(window.TaxiCross&&TaxiCross.onCleared())&&ATCLogic.once('rwy-'+s))this.warn('허가 없이 활주로 진입');
   if(s==='GROUND'&&AC.atGate()&&gs<.5){ATCLogic.setState('PARKED','at gate');this.sys('게이트 도착 — 주기 완료');T.clearance=null}
   if(s==='LANDED'&&!AC.onRunway(0)&&gs<15&&ATCLogic.once('vacated'))this.sys('활주로 이탈 완료 — GROUND 이관 가능');}
  // 이륙 / 착륙 감지 (항공기 실제 상태 기반)
  if(air&&!wasAir){if(s!=='TAKEOFF_CLEARED')this.warn('이륙 허가 없이 이륙함','to-'+Date.now());ATCLogic.forceState('AIRBORNE');T.clearance=null;this.emit('airborne',{})}
  if(!air&&wasAir){const ok=s==='LANDING_CLEARED';if(!ok)this.warn('착륙 허가 없이 착지함');ATCLogic.forceState('LANDED');T.clearance=null;T.airport=AC.nearestAirport().i;ONCE.delete('vacated');this.emit('landed',{cleared:ok})}
  // 이관 가능 여부 표시 (자동 이관 지시는 TURN 4)
  const e=ATCLogic.expectedStation();T.expected=e;if(T.station!=='CENTER'&&!T.pending){const a=ATCLogic.apFor(T.station);if(a!=null&&a>=0)T.airport=a}
  UI.render()}};
const PILOT_TXT={PUSHBACK:()=>'Request pushback',TAXI:()=>'Request taxi',TAXI_IN:()=>'Request taxi to gate',TAKEOFF:()=>'Holding short, ready for departure',LANDING:()=>'Request landing',CLIMB:()=>'Request climb',FREQ_CHANGE:()=>'Request frequency change'};

/* ---------------- UI ---------------- */
const UI={dirty:1,_k:'',el:{},
 init(){const g=id=>document.getElementById(id);['atcP','atcH','atcDot','atcSum','atcOn','atcSt','atcFq','atcCs','atcPh','atcCl','atcCn','atcLg','atcRq','atcNt'].forEach(k=>this.el[k]=g(k));
  const E=this.el;if(!E.atcP)return;
  {const hi=document.getElementById('atcHi');if(hi)hi.innerHTML=ATCIcon('radio')}
  try{if(localStorage.getItem(LS_OPEN)==='1')E.atcP.classList.add('open')}catch(e){}
  E.atcH.addEventListener('click',ev=>{if(ev.target===E.atcOn)return;E.atcP.classList.toggle('open');try{localStorage.setItem(LS_OPEN,E.atcP.classList.contains('open')?'1':'0')}catch(e){}});
  E.atcOn.addEventListener('click',ev=>{ev.stopPropagation();ATCManager.setOn(!T.on)});
  E.atcRq.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;ATCManager.request(b.dataset.t)});
  // 패널 안의 터치/클릭이 기존 화면 터치 조작으로 새지 않도록
  ['pointerdown','touchstart','mousedown','wheel'].forEach(t=>E.atcP.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
  this.dirty=1;this.render()},
 render(){const E=this.el;if(!E.atcP)return;
  const cn=ATCLogic.connection(),c=CTRL[T.station],fq=T.freqOf(T.station,T.airport).toFixed(3);
  const acts=ATCLogic.actions();
  const key=[T.on,T.station,T.airport,T.state,cn,T.busy,T.pending&&T.pending.t,T.clearance&&T.clearance.t,T.log.length,T.viewRev|0,T.expected,T.callsign.num,acts.map(a=>a.type+(a.why||'')).join()].join('|');
  if(key===this._k&&!this.dirty)return;this._k=key;this.dirty=0;
  E.atcP.classList.toggle('off',!T.on);E.atcOn.textContent=T.on?'ON':'OFF';E.atcOn.classList.toggle('on',T.on);
  E.atcDot.className='dot'+(cn==='OK'?' ok':cn==='RANGE'||cn==='IDLE'?' wn':cn==='OFF'?'':' bd');
  E.atcSum.textContent=T.on?c.short+' '+fq+' · '+T.state:'OFF';
  E.atcSt.textContent=ATCData.callAp(T.airport,c);E.atcFq.textContent=fq;E.atcCs.textContent=T.cs()+(T.callsign.reg?' ('+T.callsign.reg+')':'');
  E.atcPh.textContent=T.state+' · '+(T.STATE_KO[T.state]||'');E.atcPh.title=c.duties.join(', ');
  E.atcCl.textContent=T.pending?'복창 대기: '+T.pending.type:T.clearance?T.clearance.type+(T.clearance.runway?' '+T.clearance.runway:'')+(T.clearance.gate?' '+T.clearance.gate:''):'없음';
  E.atcCn.textContent={OK:'연결됨',RANGE:'수신 범위 밖',OFF:'꺼짐',IDLE:'대기 (메뉴)',LOST:'두절'}[cn]+(T.busy?' · 응답 대기':'');
  const last=T.log.slice(-30),esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
  E.atcLg.innerHTML=window.ATCLogView?window.ATCLogView(T.log,esc):last.map(m=>{const cls=m.from==='ATC'?'A':m.from==='PILOT'?'P':m.from==='WARN'?'W':'S',who=m.from==='ATC'?CTRL[m.stn].short:m.from==='PILOT'?'PLT':m.from==='WARN'?'!':'SYS';return'<div class="'+cls+'"><i>'+who+(m.from==='ATC'||m.from==='PILOT'?' '+m.fq.toFixed(1):'')+'</i>'+esc(m.text)+'</div>'}).join('')||'<div class="S">교신 기록 없음</div>';
  E.atcLg.scrollTop=E.atcLg.scrollHeight;
  E.atcRq.innerHTML=acts.map(a=>'<button data-t="'+a.type+'"'+(a.rb?' class="rb"':'')+(a.why||T.busy?' disabled':'')+' title="'+esc(a.why||'')+'">'+esc(a.label)+'</button>').join('');
  const ex=T.expected&&T.expected!==T.station&&T.on?'이관 대상: '+CTRL[T.expected].short+' '+T.freqOf(T.expected,ATCLogic.apFor(T.expected)).toFixed(3)+' · ':'';
  E.atcNt.textContent=T.on?ex+'담당: '+c.duties.join(' · '):'ATC가 꺼져 있어도 비행은 정상 동작합니다.'}};

window.ATCData=ATCData;window.ATCController=ATCController;window.ATCLogic=ATCLogic;window.ATCManager=ATCManager;window.ATCRunway=RWY;window.ATCAircraft=AC;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>ATCManager.init(),{once:true});else ATCManager.init();
})();

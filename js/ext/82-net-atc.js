/* ===== 함께 비행(P2P) 2.7/3: ATC 상태 동기화 =====
 방장의 관제(켜짐 여부·관제소·주파수·상태·허가·복창 대기·이관)와 교신 기록을 참가자에게 그대로 보여 준다.
 - 방장: ATCData.push(교신 한 줄)를 가로채 보내고, 상태는 1초마다 바뀐 때만 보낸다. 연결 직후에는 최근 기록 40줄을 먼저 보낸다.
 - 참가자: 자기 쪽 관제 엔진(tick·자동 관제·요청·켜기/끄기)은 멈추고 받은 내용만 반영한다. 관제사 교신은 음성으로도 읽어 준다.
   연결이 끊기면 이 기기에서 관제를 다시 시작한다(상태 재동기화).
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok||!window.ATCManager||!window.ATCData)return;
const A=ATCManager,T=ATCData,G=()=>NET.G||{},isG=()=>NET.mode==='guest'&&G().on;
const isH=()=>NET.mode==='host'&&NET.open();
let remote=0;
/* ---- 방장: 교신 기록 보내기 ---- */
const _push=T.push.bind(T);
T.push=function(from,text,stn){
 if(isG()&&!remote)return {t:Date.now(),from,stn:stn||this.station,text:'',skip:1};
 const e=_push(from,text,stn);
 if(isH())try{NET.sendR('Al',{f:from,x:String(text).slice(0,400),s:e.stn})}catch(x){}
 return e};
/* ---- 방장: 상태 보내기 ---- */
const KEYS=['on','station','airport','state','busy','expected'];
let lastS='';
function snapA(){const o={};for(const k of KEYS)o[k]=T[k];
 const cp=x=>x?JSON.parse(JSON.stringify(x,(k,v)=>typeof v==='function'?undefined:v)):null;
 o.clearance=cp(T.clearance);o.pending=cp(T.pending);o.handoff=cp(T.handoff);return o}
setInterval(()=>{if(!isH())return;try{const o=snapA(),j=JSON.stringify(o);if(j!==lastS){lastS=j;NET.sendR('As',o)}}catch(e){}},1000);
NET.on('open',id=>{lastS='';if(NET.mode!=='host')return;try{NET.sendR('Ah',T.log.slice(-40).map(m=>({f:m.from,x:String(m.text||'').slice(0,400),s:m.stn})),id)}catch(e){}});
/* ---- 참가자: 받기 ---- */
const speakPri=t=>/negative|hold position|unable|incursion|stop/i.test(t)?3:/cleared|taxi to|contact|climb|heading|hold short/i.test(t)?2:1;
function add(m,speak){if(!m||typeof m.x!=='string'||typeof m.f!=='string')return;remote=1;try{const e=_push(m.f,m.x,m.s);
  if(speak&&m.f==='ATC'&&window.ATCComm&&ATCComm.speech&&ATCComm.speech.enqueue)ATCComm.speech.enqueue(m.x,m.s,speakPri(m.x))}finally{remote=0}A.emit('msg',{})}
NET.on('m:Al',m=>{if(isG())add(m,true)});
NET.on('m:Ah',a=>{if(!isG()||!Array.isArray(a))return;remote=1;try{for(const m of a)if(m&&typeof m.x==='string')_push(String(m.f),m.x,m.s)}finally{remote=0}A.emit('msg',{})});
NET.on('m:As',o=>{if(!isG()||!o||typeof o!=='object')return;
 const was=T.on,ps=T.state;for(const k of KEYS)if(k in o)T[k]=o[k];T.clearance=o.clearance||null;T.pending=o.pending||null;T.handoff=o.handoff||null;
 if(was!==T.on)A.emit('power',{on:T.on});if(ps!==T.state)A.emit('state',{state:T.state,why:'net'});A.emit('msg',{})});
/* ---- 참가자: 자기 관제 엔진 멈춤 ---- */
{const tk=A.tick.bind(A),ok0=window.ATCAircraft&&ATCAircraft.ok;
 A.tick=function(){if(!isG())return tk();A._st=typeof st!=='undefined'?st:A._st;const a=ATCAircraft,o=a.ok;a.ok=()=>false;try{tk()}finally{a.ok=o}}}
let deny=0;const warn=()=>{const n=performance.now();if(n-deny>2000){deny=n;try{toast('관제는 방장이 조종사예요 — 교신은 방장 쪽에서 해요','w')}catch(e){}}};
{const r=A.request.bind(A);A.request=function(){if(isG()){warn();return{ok:0,reason:'guest'}}return r.apply(A,arguments)}}
{const s=A.setOn.bind(A);A.setOn=function(v){if(isG()){warn();return}return s(v)}}
if(window.ATCComm&&ATCComm.send){const s=ATCComm.send.bind(ATCComm);ATCComm.send=function(){if(isG()){warn();return{ok:0}}return s.apply(ATCComm,arguments)}}
{let au=null;
 setInterval(()=>{if(!window.ATCAuto)return;if(isG()){if(au===null){au=ATCAuto.enabled;ATCAuto.enabled=false}}else if(au!==null){ATCAuto.enabled=au;au=null}},500)}
/* ---- 연결이 끊기면 이 기기에서 관제 재개 ---- */
NET.on('close',()=>{if(NET.mode==='guest'){setTimeout(()=>{try{A.sync(true)}catch(e){}},300)}});
})();

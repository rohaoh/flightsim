/* ===== 함께 비행(P2P) 3/3: 조종권 넘기기 =====
 방장이 한 참가자에게 조종권을 넘기면(방 화면의 '조종권 넘기기'), 그 참가자의 조종 입력(스틱·페달·스로틀)과 조종 버튼(기어·플랩·스포일러·브레이크·오토파일럿 등)이 방장 기체에 적용된다.
 - 물리는 계속 방장 기기에서 돈다. 참가자는 입력만 보낸다(30Hz, 'Ci'), 버튼은 'Cx' 로 방장이 대신 실행한다(허용 목록만).
 - 조종권이 넘어간 동안 방장의 스틱·스로틀 입력은 무시된다(방장도 버튼은 쓸 수 있고, '조종권 회수'로 언제든 되찾는다).
 - 조종권을 가진 참가자가 끊기거나 0.8초 넘게 입력이 안 오면 방장 입력으로 돌아온다. 입력→방장 물리→상태 전송이라 반응이 0.2~0.3초 늦는다(오토파일럿 병용 권장).
 NET.HO={to:조종 중인 id(-1=방장), me:내가 조종권을 가졌는가}. 알림 'Co'(방장→모두), 반납 요청 'Cr'. `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const HO=NET.HO={to:-1,me:0,mode:'full',I:null,thr:null,t:0};
const G=()=>NET.G||{},isG=()=>NET.mode==='guest'&&G().on,isH=()=>NET.mode==='host';
const T_=(m,k)=>{try{toast(m,k||'')}catch(e){}};
const nm=id=>(window.NETV&&NETV.peers.get(id)||{}).name||(id?'승객'+id:'기장');
const emit=()=>{try{NET.emitHO&&NET.emitHO()}catch(e){}};
const PERM=NET.PERM={'부기장':['gear','flap','spl','splStep','trm','rev','brk']};
const rolePerm=(id,n)=>{const r=window.NETV&&NETV.roleOf(id);return !!(PERM[r]&&PERM[r].includes(n))};
const ALLOW=['gear','flap','spl','splStep','brk','rev','trm','apT','apOff','apAdj','apTo','goAround','engT','engSet','appr'];
/* ---------- 방장: 넘기기/회수 ---------- */
HO.give=(id,mode)=>{if(!isH()||!NET.peers.get(id)||!NET.peers.get(id).open)return false;HO.to=id;HO.mode=mode==='eng'?'eng':'full';HO.I=null;HO.t=0;NET.sendR('Co',{to:id,m:HO.mode});T_(nm(id)+'님에게 '+(HO.mode==='eng'?'스로틀·버튼':'조종권')+'을 넘겼어요');emit();return true};
HO.take=()=>{if(!isH())return;const was=HO.to;HO.to=-1;HO.I=null;HO.thr=null;HO.mode='full';NET.sendR('Co',{to:-1});if(was>=0)T_('조종권을 되찾았어요');emit()};
NET.on('close',o=>{if(isH()&&o&&o.id===HO.to)HO.take()});
NET.on('open',id=>{if(isH()&&HO.to>=0)NET.sendR('Co',{to:HO.to,m:HO.mode},id)});
NET.on('m:Cr',(o,from)=>{if(isH()&&from===HO.to)HO.take()});
NET.on('m:Co',o=>{if(NET.mode!=='guest'||!o||typeof o.to!=='number')return;const me=o.to===NET.id;HO.to=o.to;HO.mode=o.m==='eng'?'eng':'full';
 if(me&&!HO.me)T_(HO.mode==='eng'?'스로틀과 조종 버튼을 받았어요 (R/F 스로틀) — 스틱은 방장이 잡아요':'조종권을 받았어요 — 이제 이 기기로 조종해요 (R/F 스로틀, 스틱·터치 조종)');
 if(!me&&HO.me)T_('방장이 조종권을 되찾았어요');HO.me=me?1:0;if(me)HO.thr=typeof st==='object'&&st?st.thr:0;emit()});
NET.on('state',s=>{if(s==='idle'||s==='closed'){HO.me=0;if(NET.mode!=='host')HO.to=-1}});
HO.giveBack=()=>{if(NET.mode==='guest'&&HO.me)NET.sendR('Cr',{})};
/* ---------- 방장: 입력 적용 ---------- */
NET.on('m:Ci',(o,from)=>{if(!isH()||from!==HO.to||!o)return;const c=v=>Math.max(-1,Math.min(1,+v||0));HO.I={p:c(o.p),r:c(o.r),y:c(o.y)};if(typeof o.t==='number')HO.thr=Math.max(0,Math.min(1,o.t));HO.t=performance.now()});
const live=()=>isH()&&HO.to>=0&&HO.I&&performance.now()-HO.t<800,liveI=()=>live()&&HO.mode!=='eng';
if(typeof inp==='function'){const i0=inp;window.inp=inp=function(){return liveI()?{p:HO.I.p,r:HO.I.r,y:HO.I.y}:i0.apply(this,arguments)}}
const clean=a=>Array.isArray(a)?a.slice(0,3).map(x=>typeof x==='number'||typeof x==='boolean'?x:typeof x==='string'?x.slice(0,24):0):[];
NET.on('m:Cx',(o,from)=>{if(!isH()||!o||!ALLOW.includes(o.f)||!(from===HO.to||rolePerm(from,o.f)))return;const f=window[o.f];if(typeof f==='function')try{f.apply(null,clean(o.a))}catch(e){console.warn('[net] Cx',e)}});
/* ---------- 참가자: 입력 보내기 ---------- */
let ci=0;setInterval(()=>{if(!isG()||!HO.me||typeof inp!=='function')return;let r;try{r=inp()}catch(e){return}
 try{NET.sendF('Ci',{p:+r.p.toFixed(3),r:+r.r.toFixed(3),y:+r.y.toFixed(3),t:+(HO.thr==null?0:HO.thr).toFixed(3)})}catch(e){}},33);
/* ---------- step 앞뒤: 스로틀 적용(방장) / 레버 키(참가자) ---------- */
{const s0=step;window.step=step=function(dt){
  if(live()&&!(typeof ap==='object'&&ap&&ap.on)&&HO.thr!=null&&typeof st==='object'&&st&&!st.dead)st.thr=HO.thr;
  if(isG()&&HO.me&&typeof st==='object'&&st&&typeof K==='object'){const d=(+dt||0);let t=typeof st.thr==='number'?st.thr:0;
   if(K.KeyR||K.ShiftLeft||K.ShiftRight)t=Math.min(1,t+d*.35);if(K.KeyF||K.ControlLeft||K.ControlRight)t=Math.max(0,t-d*.35);
   if(typeof THT!=='undefined'&&THT!==null){const dd=THT-t,rr=.25*d;t=Math.abs(dd)<=rr?THT:t+Math.sign(dd)*rr}
   st.thr=t;HO.thr=t}
  return s0.apply(this,arguments)}}
/* ---------- 참가자: 버튼은 방장에게 대신 시키기 ---------- */
for(const n of ALLOW){const f=window[n];if(typeof f!=='function')continue;
 window[n]=new Function('f','isG','HO','NET','n','rolePerm','return function '+n+'(){if(isG()&&(HO.me||rolePerm(NET.id,n))){var a=[].slice.call(arguments).filter(function(x){return typeof x!=="object"&&typeof x!=="function"});NET.sendR("Cx",{f:n,a:a});return}return f.apply(this,arguments)}')(f,isG,HO,NET,n,rolePerm)}
})();

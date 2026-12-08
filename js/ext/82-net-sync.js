/* ===== 함께 비행(P2P) 2.8/3: 사건 알림 · 일시정지 · 날씨 · 지상 차량 · 택싱 경로 동기화 =====
 방장이 보내고 참가자가 그대로 따른다.
 - 사건(E): 이륙·착륙·사고·비행 다시 시작·시작 화면으로 나감. 참가자 화면에 알림으로 뜬다.
 - 일시정지: 방장이 멈추면 참가자도 멈추고 '방장이 일시정지했어요'가 뜬다. 참가자는 풀 수 없다(63-pause 의 PAUSE.lock). 1초마다 상태를 다시 보내 놓치지 않게 한다.
 - 날씨(X): 바람 시간축(WX.t) 오프셋·모드, 강수(WXP) 모드/종류 + 벽시계 오프셋을 맞춘다. 5초마다.
 - 지상 차량(Hv): 연료차·급수차·캐터링·수하물·터그 등 VEH/TUGO 의 위치·방향·보임 여부를 0.1초마다 보내고, 참가자는 부드럽게 따라간다.
   (차량 안의 팔·호스 같은 세부 동작과 승객 계단·탑승교는 아직 같이 보이지 않는다.)
 - 택싱 경로(Tr/Tc): 허가 후 표시되는 경로를 그대로 띄우고, 방장이 지우면 같이 지운다.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const G=()=>NET.G||{},isG=()=>NET.mode==='guest'&&G().on,isH=()=>NET.mode==='host'&&NET.open();
const T_=(m,k)=>{try{toast(m,k||'')}catch(e){}};
const menu=()=>typeof inMenu!=='undefined'&&inMenu;
/* ---------- 일시정지 ---------- */
if(window.PAUSE&&PAUSE.set){PAUSE.lock=()=>isG();PAUSE.lockMsg='일시정지는 방장만 바꿀 수 있어요'}
function applyPause(on,say){if(!window.PAUSE||!PAUSE.set)return;const ch=PAUSE.on!==!!on;if(ch)PAUSE.set(!!on);if(PAUSE.note)PAUSE.note(on?'방장이 일시정지했어요':'');if(ch&&say)T_(on?'방장이 일시정지했어요':'방장이 계속했어요')}
/* ---------- 사건 (방장) ---------- */
let pa=null,pd=null,pp=null,pm=null;
function ev(k,x){if(isH())try{NET.sendR('E',Object.assign({k},x||{}))}catch(e){}}
setInterval(()=>{if(NET.mode!=='host')return;
 const m=menu();if(m!==pm){if(pm===false&&m)ev('menu');pm=m;pa=null;pd=null}
 if(m||typeof st==='undefined'||!st)return;
 if(pa!==null&&st.air!==pa)ev(st.air?'takeoff':'land');pa=!!st.air;
 if(st.dead&&!pd)ev('crash');pd=!!st.dead;
 const z=!!(window.PAUSE&&PAUSE.on);if(pp!==null&&z!==pp)ev('pause',{on:z});pp=z},200);
setInterval(()=>{if(isH()&&window.PAUSE)ev('pz',{on:!!PAUSE.on})},1000);
{const r0=window.reset;if(typeof r0==='function'){window.reset=function(){const r=r0.apply(this,arguments);if(isH())ev('reset');return r}}}
NET.on('m:E',o=>{if(!isG()||!o||typeof o.k!=='string')return;
 if(o.k==='pause'){applyPause(o.on,1);return}if(o.k==='pz'){applyPause(o.on,0);return}
 const M={takeoff:'이륙했어요',land:'착륙했어요',crash:'사고가 났어요',reset:'방장이 비행을 다시 시작했어요',menu:'방장이 시작 화면으로 나갔어요'};
 if(M[o.k])T_(M[o.k],o.k==='crash'?'w':'')});
NET.on('close',()=>{if(NET.mode==='guest'&&window.PAUSE&&PAUSE.on)try{PAUSE.set(false);PAUSE.note('')}catch(e){}});
/* ---------- 날씨 ---------- */
let wOff=0,dOff=0,wApplied=0;
const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
function sendX(to){if(!window.WX)return;const o={wm:WX.mode,wt:WX.t(),dn:Date.now()};if(window.WXP){o.pm=WXP.mode;o.ps=WXP.sel}try{NET.sendR('X',o,to)}catch(e){}}
setInterval(()=>{if(isH())sendX()},5000);NET.on('open',id=>{if(NET.mode==='host')setTimeout(()=>sendX(id),300)});
NET.on('m:X',o=>{if(!isG()||!o||!window.WX)return;
 if(!wApplied){wApplied=1;WX.t=function(){return performance.now()/1000+wOff}}
 if(typeof o.wt==='number')wOff=o.wt-performance.now()/1000;if(typeof o.dn==='number')dOff=o.dn-Date.now();
 if(typeof o.wm==='string'&&o.wm!==WX.mode){WX.mode=o.wm;WX._c={}}
 if(window.WXP&&typeof o.pm==='string'){WXP.mode=o.pm==='manual'?'manual':'auto';if(typeof o.ps==='string'&&WXP.TYPES&&WXP.TYPES[o.ps])WXP.sel=o.ps;
  if(!WXP._g){WXP._g=WXP.at;WXP.at=function(ap){if(!isG())return WXP._g.call(this,ap);if(this.mode==='manual')return this.sel;const per=Math.floor((Date.now()+dOff)/this.PERIOD),r=hash((typeof SEED!=='undefined'?SEED:1)+':wxp:'+ap+':'+per);return r<.34?'CLR':r<.58?'CLD':r<.76?'RA':r<.83?'HRA':r<.94?'SN':'TS'}}}});
NET.on('close',()=>{if(NET.mode==='guest'&&wApplied){wOff=0;dOff=0}});
/* ---------- 지상 차량 ---------- */
const vehs=()=>{const a=typeof VEH!=='undefined'?VEH.slice():[];if(typeof TUGO!=='undefined'&&TUGO)a.push(TUGO);return a};
let lastV='';
setInterval(()=>{if(!isH()||menu())return;const a=vehs();if(!a.length)return;
 const o=a.map(g=>g.visible?[1,+g.position.x.toFixed(1),+g.position.y.toFixed(2),+g.position.z.toFixed(1),+g.rotation.y.toFixed(3),+g.scale.x.toFixed(2)]:0),j=JSON.stringify(o);
 if(j===lastV)return;lastV=j;try{NET.sendF('Hv',o)}catch(e){}},100);
NET.on('open',()=>{lastV=''});
const VT=[];let vt0=0;
NET.on('m:Hv',o=>{if(!isG()||!Array.isArray(o))return;VT.length=0;for(const x of o)VT.push(x)});
(function loop(t){requestAnimationFrame(loop);if(!isG()||!VT.length)return;const dt=Math.min(.1,(t-vt0)/1000||.016);vt0=t;const a=vehs(),k=1-Math.exp(-dt*12);
 for(let i=0;i<a.length&&i<VT.length;i++){const g=a[i],v=VT[i];if(!v){if(g.visible)g.visible=false;continue}
  const far=!g.visible||Math.hypot(g.position.x-v[1],g.position.z-v[3])>25;if(!g.visible)g.visible=true;
  if(far){g.position.set(v[1],v[2],v[3]);g.rotation.y=v[4]}else{g.position.x+=(v[1]-g.position.x)*k;g.position.y+=(v[2]-g.position.y)*k;g.position.z+=(v[3]-g.position.z)*k;let d=v[4]-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*k}
  if(v[5]&&g.scale.x!==v[5])g.scale.setScalar(v[5])}})(0);
/* ---------- 차량 세부 동작(팔·호스·리프트·탑승교 등): 바뀐 마디만 보낸다 ---------- */
const XN=['BELT','CTL','GPL','LNZ','CHG','SCS','FHS','FNZ'];
function roots(){const a=vehs().map(g=>({g,sk:1}));for(const n of XN){let o;try{o=(0,eval)('typeof '+n+"!=='undefined'?"+n+':null')}catch(e){o=null}if(o&&o.isObject3D&&!a.some(x=>x.g===o))a.push({g:o,sk:0})}return a}
let RT=null,RL=[],lastN=[];
function nodes(){const rs=roots();if(!RT||RT.length!==rs.length){RT=rs;RL=rs.map(r=>{const l=[];r.g.traverse(o=>l.push(o));return l});lastN=rs.map(()=>[])}return RT}
const q=(v,d)=>+v.toFixed(d);
setInterval(()=>{if(!isH()||menu())return;nodes();const out=[];
 for(let ri=0;ri<RT.length;ri++){const L=RL[ri],last=lastN[ri];for(let ni=RT[ri].sk?1:0;ni<L.length;ni++){const o=L[ni],e=o.rotation,k=[o.visible?1:0,q(o.position.x,2),q(o.position.y,2),q(o.position.z,2),q(e.x,3),q(e.y,3),q(e.z,3),q(o.scale.x,2),q(o.scale.y,2),q(o.scale.z,2)],j=k.join();
   if(last[ni]!==j){last[ni]=j;out.push([ri,ni].concat(k))}}}
 for(let i=0;i<out.length;i+=200)try{NET.sendR('Hn',out.slice(i,i+200))}catch(e){}},150);
NET.on('open',()=>{RT=null});
NET.on('m:Hn',a=>{if(!isG()||!Array.isArray(a))return;nodes();for(const x of a){if(!Array.isArray(x)||x.length<12)continue;const L=RL[x[0]],o=L&&L[x[1]];if(!o)continue;
 o.visible=!!x[2];o.position.set(x[3],x[4],x[5]);o.rotation.set(x[6],x[7],x[8]);o.scale.set(x[9],x[10],x[11])}});
/* ---------- 빨리감기·슬로모션 ---------- */
setInterval(()=>{if(isH()&&typeof ff!=='undefined')try{NET.sendR('Ff',{f:ff,s:typeof slow!=='undefined'?slow:0})}catch(e){}},1500);
NET.on('m:Ff',o=>{if(!isG()||!o||typeof ff==='undefined'||(window.PAUSE&&PAUSE.on))return;if(typeof o.f==='number'&&o.f>.01&&o.f<=64&&ff!==o.f)ff=o.f;if(typeof o.s==='number'&&typeof slow!=='undefined'&&slow!==o.s)slow=o.s});
/* ---------- 택싱 경로 ---------- */
const TG=()=>window.TaxiGuide;
function sendRoute(to){const g=TG();if(!g||!g.route)return;try{const s=JSON.stringify(g.route);if(s.length<60000)NET.sendR('Tr',JSON.parse(s),to)}catch(e){}}
if(window.ATCManager)ATCManager.on('taxiRoute',()=>{if(isH())sendRoute()});
{const g=TG();if(g&&g.clear){const c0=g.clear.bind(g);g.clear=function(why){const had=!!this.route;const r=c0(why);if(had&&isH())try{NET.sendR('Tc',{})}catch(e){}return r}}}
NET.on('open',id=>{if(NET.mode==='host')setTimeout(()=>sendRoute(id),500)});
NET.on('m:Tr',r=>{const g=TG();if(!isG()||!g||!r||!Array.isArray(r.points))return;try{g.activate(r)}catch(e){console.warn('[net] route',e)}});
NET.on('m:Tc',()=>{const g=TG();if(isG()&&g&&g.route)try{g.clear('')}catch(e){}});
})();

/* ===== 함께 비행(P2P) 4: 방장 이전 =====
 방장은 일(연결 허브 + 물리/상태 권한)을 둘 다 하므로, 참가자끼리 미리 직접 연결(메쉬)해 두었다가 방장 자리를 통째로 넘긴다.
 - 메쉬: 방장이 참가자 명단('Mr')을 알리면 참가자끼리 방장 중계('Sg')로 SDP 를 주고받아 자동 연결한다(QR 필요 없음). 번호가 낮은 쪽이 먼저 제안.
 - A(우선) 방장 넘기기: 방장이 현재 상태 전체(st·AP·조종·돈 등)를 새 방장에게 보내고('Mh') 모두에게 알린다('Ms').
   새 방장은 id 0 이 되고, 옛 방장은 새 방장의 옛 번호를 받아 참가자가 된다. 연결은 그대로, 이름표만 바꾼다.
 - B(비상) 방장이 갑자기 끊기면 번호가 가장 낮고 메쉬가 살아 있는 참가자가 이어받는다('Mf'). 마지막으로 받은 스냅샷에서 이어 가며,
   스냅샷에 없는 값(돈·정비·서비스 진행 등)은 잃을 수 있다.
 - 방장이 내보내기('Kk') 한 참가자는 비상 승계를 하지 않는다. `?nomigrate` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok||/[?&]nomigrate/.test(location.search))return;
const M=window.NETM={roster:[],status:new Map(),fo:0,bad:new Set(),kicked:0,last:''};
const toast_=(t,k)=>{try{toast(t,k||'')}catch(e){}};
const nameOf=id=>{const v=window.NETV&&NETV.peers.get(id);return v&&v.name?v.name:id?'승객'+id:'기장'};
/* ---------- 명단·메쉬 ---------- */
function bRoster(){if(NET.mode!=='host')return;const ids=NET.openIds().sort((a,b)=>a-b),k=ids.join();M.roster=ids;try{NET.sendR('Mr',{ids})}catch(e){}return k}
NET.on('open',()=>{if(NET.mode==='host')setTimeout(bRoster,300)});
NET.on('close',o=>{if(NET.mode==='host'){if(o&&o.id>0)M.status.delete(o.id);setTimeout(bRoster,100)}});
setInterval(()=>{if(NET.mode==='host')bRoster()},3000);
NET.on('m:Mr',o=>{if(NET.mode!=='guest'||!o||!Array.isArray(o.ids))return;M.roster=o.ids.filter(x=>typeof x==='number')});
NET.on('m:Mm',(o,from)=>{if(NET.mode!=='host'||!o||!Array.isArray(o.o))return;M.status.set(from,o.o.filter(x=>typeof x==='number'))});
setInterval(()=>{if(NET.mode==='guest'&&NET.open()){try{NET.sendR('Mm',{o:NET.meshIds()})}catch(e){}}},2000);
const pend=new Map();
async function connect(j){pend.set(j,performance.now());try{const sdp=await NET.meshOffer(j);NET.sendR('Sg',{to:j,k:'o',s:sdp})}catch(e){console.warn('[migrate] offer',e)}}
setInterval(()=>{if(NET.mode!=='guest'||!NET.open())return;const now=performance.now();
 for(const j of M.roster){if(j===NET.id||j===0)continue;const p=NET.mesh.get(j);
  if(p&&!p.dead)continue;if(NET.id<j&&now-(pend.get(j)||0)>8000)connect(j)}
 for(const [j,p] of NET.mesh)if(!M.roster.includes(j)&&p.state!=='open'){try{p.pc.close()}catch(e){}NET.mesh.delete(j)}},1500);
NET.on('m:Sg',async(o,from)=>{if(!o||o.to!==NET.id||NET.mode!=='guest'||typeof o.s!=='string'||o.s.length>30000||o.s.slice(0,3)!=='v=0'||from===0)return;
 try{if(o.k==='o'){const sdp=await NET.meshAnswer(from,o.s);NET.sendR('Sg',{to:from,k:'a',s:sdp})}else if(o.k==='a')await NET.meshAccept(from,o.s)}catch(e){console.warn('[migrate] sig',e)}});
/* ---------- 승계 후보·준비 상태 ---------- */
M.deputy=()=>{const ids=NET.mode==='host'?NET.openIds():M.roster.filter(x=>x!==0);return ids.length?Math.min(...ids):-1};
M.ready=k=>{if(NET.mode!=='host')return{ok:false,why:'방장만 할 수 있어요'};const g=NET.openIds();if(!g.includes(k))return{ok:false,why:'연결된 참가자가 아니에요'};
 for(const j of g){if(j===k)continue;const a=M.status.get(j)||[],b=M.status.get(k)||[];if(!a.includes(k)||!b.includes(j))return{ok:false,why:nameOf(j)+'님과 '+nameOf(k)+'님 사이 연결을 준비하는 중이에요. 잠시 뒤 다시 눌러 주세요'}}
 return{ok:true}};
M.note=()=>{const d=M.deputy();if(d<0)return '';
 if(NET.mode==='host'){const bad=NET.openIds().some(k=>!M.ready(k).ok);return '<p style="margin:6px 0;font-size:12px;color:#9fb4c4">방장 이전: '+(bad?'참가자끼리 연결을 준비하는 중…':'준비됨')+' · 방장이 갑자기 끊기면 <b>'+nameOf(d)+'</b>님이 이어받아요</p>'}
 return '<p style="margin:6px 0;font-size:12px;color:#9fb4c4">방장이 끊기면 '+(d===NET.id?'<b>내가</b>':'<b>'+nameOf(d)+'</b>님이')+' 이어받아요 (참가자 간 연결 '+NET.meshIds().length+'/'+Math.max(0,M.roster.filter(x=>x!==NET.id).length)+')</p>'};
/* ---------- 상태 덤프/적용(A 에서 새 방장에게 통째로) ---------- */
const isV=v=>v&&typeof v==='object'&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.z==='number'&&typeof v.set==='function';
function dump(o){const r={};if(!o)return r;for(const k of Object.keys(o)){const v=o[k],t=typeof v;
 if(t==='number'){if(isFinite(v))r[k]=v}else if(t==='boolean')r[k]=v;else if(t==='string'){if(v.length<80)r[k]=v}
 else if(Array.isArray(v)){if(v.length<80&&v.every(x=>typeof x==='number'&&isFinite(x)))r[k]=v}
 else if(isV(v)&&[v.x,v.y,v.z].every(isFinite))r[k]={_v:1,x:v.x,y:v.y,z:v.z}}return r}
function put(o,d){if(!o||!d)return;for(const k in d){const v=d[k],c=o[k];
 if(v&&v._v){if(isV(c))c.set(v.x,v.y,v.z)}else if(Array.isArray(v)){if(Array.isArray(c)){for(let i=0;i<c.length&&i<v.length;i++)if(typeof c[i]==='number')c[i]=v[i]}}
 else if(typeof v===typeof c&&k!=='gate')o[k]=v}}
function capture(){const b={};try{b.st=dump(st);b.ap=dump(ap);b.ctl=dump(ctl);b.p=[P.position.x,P.position.y,P.position.z];b.q=[P.quaternion.x,P.quaternion.y,P.quaternion.z,P.quaternion.w];
 if(typeof MONEY==='number')b.m=MONEY;if(typeof LED==='object')b.led=dump(LED);if(typeof TOT!=='undefined'&&Array.isArray(TOT))b.tot=TOT.slice(0,4);
 b.gi=st.gate&&typeof GS!=='undefined'?GS.indexOf(st.gate):-1}catch(e){console.warn('[migrate] capture',e)}return b}
function apply(b){if(!b)return;try{put(st,b.st);put(ap,b.ap);put(ctl,b.ctl);
 if(Array.isArray(b.p)&&b.p.every(isFinite))P.position.set(b.p[0],b.p[1],b.p[2]);if(Array.isArray(b.q)&&b.q.every(isFinite))P.quaternion.set(b.q[0],b.q[1],b.q[2],b.q[3]);
 if(typeof b.m==='number'&&typeof MONEY==='number')MONEY=b.m;if(b.led&&typeof LED==='object')put(LED,b.led);if(Array.isArray(b.tot)&&typeof TOT!=='undefined'&&Array.isArray(TOT))for(let i=0;i<TOT.length&&i<b.tot.length;i++)TOT[i]=b.tot[i];
 if(typeof b.gi==='number'&&typeof GS!=='undefined')st.gate=b.gi>=0&&GS[b.gi]?GS[b.gi]:st.gate}catch(e){console.warn('[migrate] apply',e)}}
/* ---------- A: 방장 넘기기 ---------- */
M.canFail=()=>NET.mode==='guest'&&M.roster.filter(x=>x!==NET.id&&x!==0).length>0&&!M.kicked;
M.quiet=()=>performance.now()<(M.qt||0);
M.handover=k=>{if(M.busy)return false;const r=M.ready(k);if(!r.ok){toast_(r.why,'w');return false}
 if(typeof inMenu!=='undefined'&&inMenu){toast_('비행을 시작한 뒤에 방장을 넘길 수 있어요','w');return false}
 const blob=capture();if(!NET.sendR('Mh',{b:blob},k)){toast_('상대에게 상태를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요','w');return false}
 M.busy=1;setTimeout(()=>{M.busy=0},4000);for(const j of NET.openIds())if(j!==k)NET.sendR('Ms',{k},j);NET.sendR('Ms',{k},k);
 const name=nameOf(k);NET.swapHub(k,false);toast_(name+'님에게 방장을 넘겼어요');return true};
let blob=null;
NET.on('m:Mh',(o,from)=>{if(NET.mode==='guest'&&from===0&&o&&o.b)blob=o.b});
NET.on('m:Ms',(o,from)=>{if(NET.mode!=='guest'||from!==0||!o||typeof o.k!=='number'||o.k<1)return;if(o.k!==NET.id&&!NET.mesh.has(o.k))return;NET.swapHub(o.k,false)});
/* ---------- B: 비상 승계 ---------- */
NET.on('m:Kk',(o,from)=>{if(from===0)M.kicked=1});
{const d0=NET.drop;NET.drop=id=>{const p=NET.peers.get(id);if(p&&p.open){try{NET.sendR('Kk',{},id)}catch(e){}setTimeout(()=>d0(id),250)}else d0(id)}}
const hostGone=()=>NET.mode==='guest'&&!(NET.peers.get(0)&&NET.peers.get(0).open);
NET.on('close',o=>{if(!o||o.id!==0||NET.mode!=='guest'||o.why==='local'||o.why==='kick')return;
 if(M.kicked){M.kicked=0;return}if(M.roster.filter(x=>x!==NET.id&&x!==0).length)failover()});
NET.on('m:Mf',(o,from)=>{if(!o||o.k!==from||!hostGone()||!NET.mesh.has(from))return;NET.swapHub(from,true)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function failover(){if(M.fo)return;M.fo=1;M.bad.clear();
 try{await sleep(900);const t0=performance.now();
  while(hostGone()&&performance.now()-t0<12000){
   const c=[NET.id,...NET.meshIds()].filter(x=>!M.bad.has(x)).sort((a,b)=>a-b)[0];
   if(c===NET.id){for(const j of NET.meshIds())NET.sendM(j,'Mf',{k:NET.id});NET.swapHub(NET.id,true);break}
   const t1=performance.now();while(hostGone()&&performance.now()-t1<3500)await sleep(150);
   if(hostGone())M.bad.add(c)}
 }finally{M.fo=0}}
/* ---------- 방장 교체 뒤 모듈 상태 정리 ---------- */
NET.on('swap',o=>{const k=o.k,dead=o.dead,nh=nameOf(k),ren=r=>dead?(r===k?0:r):(r===0?k:r===k?0:r);
 M.qt=performance.now()+4000;M.roster=[];M.status.clear();pend.clear();M.bad.clear();blob&&0;
 if(window.NETV){const rl=[...NETV.roles].map(([id,r])=>[ren(id),r]);NETV.roles=new Map(rl);NETV.roles.delete(0);if(!dead&&o.was==='host')NETV.roles.set(k,'부기장');NETV.peers.clear();NETV.setFollow&&NETV.setFollow(-1)}
 if(NET.HO){NET.HO.to=-1;NET.HO.me=0;NET.HO.mode='full'}
 const G=NET.G;
 if(NET.mode==='host'&&!dead&&window.NETV)NETV.roles.set(k,'부기장');
 if(NET.mode==='host'){if(G){G.on=0;G.hs.clear();G.keepCfg=G.hello&&G.hello.cfg||null}
  if(blob&&!dead){apply(blob)}blob=null;
  setTimeout(()=>{bRoster();if(window.NETV&&NETV.roles.size){const i=[...NETV.roles.keys()][0];NETV.setRole(i,NETV.roleOf(i))}},400);
  toast_(dead?'방장이 끊겨서 내가 새 방장이 됐어요 — 마지막 스냅샷에서 이어 갑니다':'내가 새 방장이 됐어요','w')}
 else{if(G){const cfg=typeof CFG==='object'?{dep:CFG.dep,dst:CFG.dst,free:CFG.free?1:0,gate:CFG.gate|0,dgate:CFG.dgate|0,ring:CFG.ring|0}:null;
  if(!G.hello&&cfg)G.hello={v:1,seed:SEED,size:MAPKEY,aci:ACI,cfg,air:st&&st.air?1:0};G.on=1;G.buf.length=0;G.last=null}
  toast_(dead?'새 방장: '+nh+'님 (자동 승계)':'새 방장: '+nh+'님',dead?'w':'')}});
console.info('[migrate] 방장 이전 모듈');
})();

/* ===== 함께 비행(P2P) 2/3: 상태 거울 =====
 방장(기장)이 비행 물리·시스템·정산을 전부 돌리고, 참가자(승객)는 방장이 보내 준 기체 위치와 상태를 그대로 반영해 본다.
 - 방장: 66ms 마다 스냅샷(위치·회전·속도·st 핵심 값·조종 입력·AP·조명)을 빠른 채널로 보낸다. 연결되면 hello(지형 시드·맵·기종·출발 설정)를 보낸다.
 - 참가자: step()(물리)·mis()(승객/정산)·gateTick()·svcOps()·fuelOps()를 건너뛰고, 130ms 늦춰 보간한 위치로 기체를 놓는다.
   기어·플랩·AP 같은 조종 함수와 배속/슬로모션은 참가자 쪽에서 막는다(방장에게 전달하는 기능은 다음 단계).
 - 연결이 끊기면 참가자는 그 자리에서 자기 기기의 물리로 비행을 이어 간다(혼자 비행).
 지금 단계에서 참가자 쪽에는 지상 차량(연료차·케이터링)과 날씨가 방장과 같게 보이지 않는다.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok||typeof step!=='function'||typeof P==='undefined')return;
const NUM=['fuel','fp','sp','trim','thr','flap','spl','rev','gt','brake','gT','pax','bd','bn','tgt','dep','ias','gl','sink'],
 FLG=['air','dead','ej','tail','fsys','hasTO','stall'],ARR=['n1','fire','cut','edead','wing','td','bot'],APK=['on','appr','altT','hdgT','spdT','vs'];
const G=NET.G={on:0,buf:[],last:null,delay:130,hello:null,hs:new Set(),sent:0};
const fin=x=>typeof x==='number'&&isFinite(x);
const r3=x=>Math.round(x*1000)/1000;
/* ---------- 방장: 스냅샷 ---------- */
function snap(){const p=P.position,q=P.quaternion,v=st.v,s={};
 for(const k of NUM)if(fin(st[k]))s[k]=r3(st[k]);
 for(const k of FLG)s[k]=st[k]?1:0;
 for(const k of ARR)if(Array.isArray(st[k]))s[k]=st[k].map(x=>fin(x)?r3(x):0);
 s.gi=st.gate?GS.indexOf(st.gate):-1;
 const a={};for(const k of APK)if(fin(ap[k])||typeof ap[k]==='boolean')a[k]=+ap[k]||0;
 const o={p:[r3(p.x),r3(p.y),r3(p.z)],q:[r3(q.x),r3(q.y),r3(q.z),r3(q.w)],v:[r3(v.x),r3(v.y),r3(v.z)],s,a,c:[r3(ctl.p),r3(ctl.r),r3(ctl.y)],ls:typeof LS==='object'?LS:null};
 if(((++G.sent)%15)===1&&typeof SKT==='object')o.sk=[SKT.real?1:0,r3(SKT.h)];
 return o}
function sendHello(){if(typeof inMenu==='undefined'||inMenu||!st||!P)return;
 for(const id of NET.openIds()){if(G.hs.has(id))continue;G.hs.add(id);
  NET.sendR('hello',{v:1,seed:SEED,size:MAPKEY,aci:ACI,cfg:G.keepCfg||{dep:CFG.dep,dst:CFG.dst,free:CFG.free?1:0,gate:CFG.gate|0,dgate:CFG.dgate|0,ring:CFG.ring|0},air:st.air?1:0},id)}}
setInterval(()=>{if(NET.mode!=='host'||!NET.open())return;if(typeof inMenu!=='undefined'&&inMenu){G.hs.clear();G.keepCfg=null;return}sendHello();if(inMenu||!st)return;try{NET.sendF('S',snap())}catch(e){console.error('[net] snap',e)}},66);
NET.on('open',id=>{if(NET.mode==='host')G.hs.delete(id);else{G.sent=0;G.buf.length=0;G.last=null}});
NET.on('close',o=>{if(o&&NET.mode==='host')G.hs.delete(o.id)});
/* ---------- 참가자: 받기 ---------- */
NET.on('m:hello',h=>{if(NET.mode!=='guest'||!h||h.v!==1)return;
 if(h.seed!==SEED||h.size!==MAPKEY||h.aci!==ACI){NET.error='방장과 맵이나 기종이 달라요. 방장과 같은 설정으로 다시 열어 주세요.';NET.close();return}
 const fly=typeof inMenu!=='undefined'&&!inMenu&&G.hello&&G.hello.seed===h.seed,same=fly&&JSON.stringify(G.hello.cfg)===JSON.stringify(h.cfg);G.hello=h;G.on=1;
 if(!fly)startGuest(h);else if(same){if(!(window.NETM&&NETM.quiet()))try{toast('다시 연결됐어요','')}catch(e){}}else{try{toast('방장이 새 비행을 시작했어요 — 같은 설정으로 이어 갑니다','')}catch(e){}if(typeof menuOpen==='function')menuOpen();setTimeout(()=>startGuest(h),400)}});
NET.on('m:S',o=>{if(NET.mode!=='guest'||!o||!Array.isArray(o.p)||!Array.isArray(o.q)||!Array.isArray(o.v))return;
 for(const a of[o.p,o.q,o.v])for(const x of a)if(!fin(x))return;
 const b=G.buf;b.push({rt:performance.now(),p:o.p,q:o.q,v:o.v});if(b.length>40)b.splice(0,b.length-40);G.last=o;
 if(typeof st==='object'&&st&&G.on&&!inMenu)applyState(o)});
function applyState(o){const s=o.s||{};
 for(const k of NUM)if(fin(s[k])&&!(k==='thr'&&NET.HO&&NET.HO.me))st[k]=s[k];
 for(const k of FLG)if(k in s)st[k]=!!s[k];
 for(const k of ARR)if(Array.isArray(s[k])&&Array.isArray(st[k])){for(let i=0;i<st[k].length&&i<s[k].length;i++)if(fin(s[k][i]))st[k][i]=s[k][i]}
 if(typeof s.gi==='number')st.gate=s.gi>=0&&GS[s.gi]?GS[s.gi]:null;
 if(o.a)for(const k of APK)if(k in o.a)ap[k]=o.a[k];
 if(Array.isArray(o.c)){ctl.p=o.c[0];ctl.r=o.c[1];ctl.y=o.c[2]}
 if(o.ls&&typeof LS==='object')for(const k in o.ls)if(k in LS)LS[k]=o.ls[k];
 if(o.sk&&typeof SKT==='object'){SKT.real=o.sk[0]?1:0;if(!SKT.real&&typeof skyTime==='function')skyTime(o.sk[1])}}
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
function guestStep(){const b=G.buf;if(!b.length||!P||!st)return;const now=performance.now()-G.delay;let a=null,n=null;
 for(let i=b.length-1;i>=0;i--)if(b[i].rt<=now){a=b[i];n=b[i+1]||null;break}
 if(!a){a=b[0];n=null}
 let px,py,pz,vx,vy,vz;
 if(n){const f=Math.max(0,Math.min(1,(now-a.rt)/Math.max(1,n.rt-a.rt)));px=a.p[0]+(n.p[0]-a.p[0])*f;py=a.p[1]+(n.p[1]-a.p[1])*f;pz=a.p[2]+(n.p[2]-a.p[2])*f;vx=a.v[0]+(n.v[0]-a.v[0])*f;vy=a.v[1]+(n.v[1]-a.v[1])*f;vz=a.v[2]+(n.v[2]-a.v[2])*f;qa.set(a.q[0],a.q[1],a.q[2],a.q[3]);qb.set(n.q[0],n.q[1],n.q[2],n.q[3]);qa.slerp(qb,f)}
 else{const d=Math.min(.25,Math.max(0,(now-a.rt)/1000));px=a.p[0]+a.v[0]*d;py=a.p[1]+a.v[1]*d;pz=a.p[2]+a.v[2]*d;vx=a.v[0];vy=a.v[1];vz=a.v[2];qa.set(a.q[0],a.q[1],a.q[2],a.q[3])}
 P.position.set(px,py,pz);P.quaternion.copy(qa).normalize();st.v.set(vx,vy,vz)}
/* ---------- 참가자: 시작 ---------- */
function startGuest(h){const $=id=>document.getElementById(id),c=h.cfg||{},air=h.air?'air':'rwy',set=(id,v)=>{const e=$(id);if(e&&v!=null)e.value=v};
 set('mFree',c.dep);set('mDep',c.dep);set('mSt',air);set('pSt',air);set('mG',c.gate);set('pG',c.gate);set('pG2',c.dgate);set('mDst',c.dst);set('mRing',c.ring);
 if(typeof inMenu!=='undefined'&&inMenu&&typeof loadStart==='function'){const m=$('menu');loadStart(!!c.free)}
 setTimeout(()=>{if(window.CABV&&!CABV.on){const b=$('tbcab');if(b)b.click()}},4500)}
NET.on('close',()=>{if(NET.mode==='guest'&&G.on){G.on=0;if(window.NETM&&NETM.canFail())return;try{toast('연결이 끊겼어요 — 다시 연결하거나 이 기기에서 계속 비행해요','w')}catch(e){}}});
NET.on('state',s=>{if(s==='idle'){G.on=0;G.hs.clear()}});
/* ---------- 참가자 쪽에서 건너뛰는 것 ---------- */
const isG=()=>NET.mode==='guest'&&G.on;
{const s0=step;window.step=step=function(dt){return isG()?guestStep(dt):s0.apply(this,arguments)}}
for(const n of['mis','gateTick','svcOps','fuelOps']){const f=window[n];if(typeof f==='function')window[n]=new Function('f','isG','return function '+n+'(){return isG()?undefined:f.apply(this,arguments)}')(f,isG)}
let dT=0;const deny=()=>{const n=performance.now();if(n-dT>2000){dT=n;try{toast('승객은 조종할 수 없어요 (방장이 조종 중)','w')}catch(e){}}};
for(const n of['gear','flap','spl','apT','apOff','apAdj','apTo','engT','engSet','fuelT','asst','pbReq','handle','bottle','fire','killEng','killWing','killTail','ffT','slowT','goAround']){const f=window[n];if(typeof f==='function')window[n]=new Function('f','isG','deny','return function '+n+'(){if(isG()){deny();return}return f.apply(this,arguments)}')(f,isG,deny)}
})();

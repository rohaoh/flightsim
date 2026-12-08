/* ===== 함께 비행(P2P) 2.5/3: 표시 이름 + 모두의 시점·위치 공유 =====
 - 표시 이름: localStorage fs_name (기본 방장 '기장' / 참가자 '승객N'). 연결되면 서로에게 보냄(참가자 것은 방장이 전달).
 - 내 시점(3인칭·조종석·궤도, 객실 좌석)이 바뀌면 보낸다. 같은 기체를 타므로 '위치'는 기체 안의 자리(조종석/객실)로 보여 줌.
 - 사람마다 '따라가기'를 켤 수 있다(V.followId). 켜면 그 사람이 시점을 바꿀 때마다 내 시점도 같은 시점으로 바꾼다.
 - V.peers: id → {name,cm,cab}. 내 id 는 NET.id(방장 0). 새로 들어온 사람에게는 방장이 지금까지의 모두를 다시 알려 준다.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const V=window.NETV={name:'',peers:new Map(),followId:-1,_l:[],on:fn=>{V._l.push(fn)}};
const emit=()=>{for(const f of V._l)try{f()}catch(e){}};
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>&"]/g,'').trim().slice(0,12);
V.def=()=>NET.mode==='guest'?'승객'+(NET.id||''):'기장';
try{V.name=clean(localStorage.getItem('fs_name'))}catch(e){}
V.setName=n=>{V.name=clean(n);try{localStorage.setItem('fs_name',V.name)}catch(e){}send(1)};
V.me=()=>V.name||V.def();
const CMN=['3인칭 외부','조종석','궤도'];
V.label=v=>{if(!v)return '';if(v.cab===3)return '객실(걷는 중)';if(v.cab===2)return '객실 통로석';if(v.cab===1)return '객실 창가석';return CMN[v.cm]||CMN[0]};
V.where=v=>!v?'':v.cab?'객실':v.cm===1?'조종석':'기체 밖에서 보는 중';
V.list=()=>[...V.peers].map(([id,v])=>Object.assign({id},v)).sort((a,b)=>a.id-b.id);
V.follow=()=>V.followId>=0&&V.peers.has(V.followId)?V.followId:-1;
function cur(){const cab=window.CABV&&CABV.on?(CABV.seat|0):0;return{cm:typeof cm==='number'?cm:0,cab}}
let last='',lt=0;
function send(force,to){if(!NET.open())return;const c=cur(),k=c.cm+','+c.cab+','+V.me(),n=performance.now();
 if(!force&&k===last&&n-lt<3000)return;last=k;lt=n;try{NET.sendR('V',{n:V.me(),cm:c.cm,cab:c.cab},to)}catch(e){}}
setInterval(()=>send(0),400);
NET.on('open',id=>{last='';send(1);
 if(NET.mode==='host')for(const [pid,v] of V.peers)if(pid!==id)try{NET.sendR('V',{n:v.name,cm:v.cm,cab:v.cab},id,pid)}catch(e){}});
const drop=o=>{if(!o||o.id==null||o.id<0||NET.mode==='guest'){V.peers.clear();V.followId=-1}else{V.peers.delete(o.id);if(V.followId===o.id)V.followId=-1}emit()};
NET.on('close',o=>{drop(o);if(NET.mode==='host'&&o&&o.id>0)try{NET.sendR('Lv',{id:o.id})}catch(e){}});
NET.on('m:Lv',o=>{if(NET.mode==='guest'&&o&&typeof o.id==='number'){V.peers.delete(o.id);if(V.followId===o.id)V.followId=-1;emit()}});
NET.on('state',s=>{if(s==='idle'){V.peers.clear();V.followId=-1;emit()}});
NET.on('m:V',(o,from)=>{if(!o||typeof o!=='object'||from===NET.id&&NET.mode==='guest')return;
 const p={name:clean(o.n)||(from?'승객'+from:'기장'),cm:(o.cm|0)>=0&&(o.cm|0)<=2?o.cm|0:0,cab:Math.max(0,Math.min(3,o.cab|0))},old=V.peers.get(from);
 const ch=!old||old.cm!==p.cm||old.cab!==p.cab;V.peers.set(from,p);emit();
 if(V.followId===from&&ch)apply(p)});
function apply(p){try{
 const wantCab=p.cab===3?2:p.cab;
 if(wantCab){if(window.CABV&&CABV.set&&CABV.seat!==wantCab)CABV.set(wantCab)}
 else{if(window.CABV&&CABV.on&&CABV.set)CABV.set(0);if(typeof cm==='number'&&cm!==p.cm&&!(typeof st==='object'&&st&&st.dead))cm=p.cm}
}catch(e){console.warn('[net] follow',e)}}
/* ---------- 역할(방장이 정함) ---------- */
const ROLES=['승객','부기장','승무원','관제'];V.ROLES=ROLES;V.roles=new Map();
V.roleOf=id=>V.roles.get(id)||(id===0?'기장':'승객');
V.setRole=(id,r)=>{if(NET.mode!=='host'||!ROLES.includes(r))return;V.roles.set(id,r);bRoles();emit()};
function bRoles(to){if(NET.mode==='host')try{NET.sendR('Ro',{r:[...V.roles]},to)}catch(e){}}
NET.on('m:Ro',o=>{if(NET.mode!=='guest'||!o||!Array.isArray(o.r))return;V.roles=new Map(o.r.filter(x=>Array.isArray(x)&&typeof x[0]==='number'&&ROLES.includes(x[1])));emit()});
NET.on('open',id=>{if(NET.mode==='host')setTimeout(()=>bRoles(id),200)});
/* ---------- 채팅 ---------- */
V.chat=[];V.chatL=[];
V.onChat=f=>V.chatL.push(f);
function pushChat(from,name,x){const m={from,name:clean(name)||(from?'승객'+from:'기장'),x:String(x||'').replace(/[\u0000-\u001f]/g,' ').slice(0,200),t:Date.now()};if(!m.x.trim())return;V.chat.push(m);if(V.chat.length>60)V.chat.shift();for(const f of V.chatL)try{f(m)}catch(e){}return m}
V.say=x=>{x=String(x||'').trim();if(!x||!NET.open())return false;pushChat(NET.id,V.me(),x);try{NET.sendR('Ch',{n:V.me(),x:x.slice(0,200)})}catch(e){}return true};
NET.on('m:Ch',(o,from)=>{if(!o||typeof o.x!=='string')return;const m=pushChat(from,(V.peers.get(from)||{}).name||o.n,o.x);if(m)try{toast(m.name+': '+m.x.slice(0,60),'')}catch(e){}});
NET.on('state',st=>{if(st==='idle')V.chat.length=0});
V.setFollow=id=>{V.followId=id==null?-1:id;const p=V.peers.get(V.followId);if(p)apply(p);emit()};
})();

/* ===== 함께 비행(P2P) 2.5/3: 표시 이름 + 상대 시점·위치 공유 =====
 - 표시 이름: localStorage fs_name (기본 방장 '기장' / 참가자 '승객'). 연결되면 서로에게 보냄.
 - 내 시점(3인칭·조종석·궤도, 객실 좌석)을 0.4초마다 확인해 바뀌면 상대에게 보냄. 같은 기체를 타므로 '위치'는 기체 안의 자리(조종석/객실)로 보여 줌.
 - '상대 시점 따라가기'를 켜면 상대가 시점을 바꿀 때마다 내 시점도 같은 시점으로 바꾼다. 끄면 그대로 둠.
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const V=window.NETV={name:'',peer:null,follow:0,on:fn=>{(V._l=V._l||[]).push(fn)}};
const emit=()=>{for(const f of V._l||[])try{f()}catch(e){}};
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>&"]/g,'').trim().slice(0,12);
V.def=()=>NET.mode==='guest'?'승객':'기장';
try{V.name=clean(localStorage.getItem('fs_name'))}catch(e){}
V.setName=n=>{V.name=clean(n);try{localStorage.setItem('fs_name',V.name)}catch(e){}send(1)};
V.me=()=>V.name||V.def();
const CMN=['3인칭 외부','조종석','궤도'];
V.label=v=>{if(!v)return '';if(v.cab===3)return '객실(걷는 중)';if(v.cab===2)return '객실 통로석';if(v.cab===1)return '객실 창가석';return CMN[v.cm]||CMN[0]};
V.where=v=>!v?'':v.cab?'객실':v.cm===1?'조종석':'기체 밖에서 보는 중';
function cur(){const cab=window.CABV&&CABV.on?(CABV.seat|0):0;return{cm:typeof cm==='number'?cm:0,cab}}
let last='',lt=0;
function send(force){if(!NET.open())return;const c=cur(),k=c.cm+','+c.cab+','+V.me(),n=performance.now();
 if(!force&&k===last&&n-lt<3000)return;last=k;lt=n;try{NET.sendR('V',{n:V.me(),cm:c.cm,cab:c.cab})}catch(e){}}
setInterval(()=>send(0),400);
NET.on('open',()=>{last='';send(1)});
NET.on('close',()=>{V.peer=null;emit()});
NET.on('state',s=>{if(s==='idle'||s==='closed'){V.peer=null;emit()}});
NET.on('m:V',o=>{if(!o||typeof o!=='object')return;
 const p={name:clean(o.n)||(NET.mode==='guest'?'기장':'승객'),cm:(o.cm|0)>=0&&(o.cm|0)<=2?o.cm|0:0,cab:Math.max(0,Math.min(3,o.cab|0))};
 const ch=!V.peer||V.peer.cm!==p.cm||V.peer.cab!==p.cab;V.peer=p;emit();
 if(V.follow&&ch)apply(p)});
function apply(p){try{
 const wantCab=p.cab===3?2:p.cab;
 if(wantCab){if(window.CABV&&CABV.set&&CABV.seat!==wantCab)CABV.set(wantCab)}
 else{if(window.CABV&&CABV.on&&CABV.set)CABV.set(0);if(typeof cm==='number'&&cm!==p.cm&&!(typeof st==='object'&&st&&st.dead))cm=p.cm}
}catch(e){console.warn('[net] follow',e)}}
V.setFollow=on=>{V.follow=on?1:0;if(V.follow&&V.peer)apply(V.peer);emit()};
})();

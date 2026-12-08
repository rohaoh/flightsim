/* ===== 함께 비행(P2P) 3.5/3: 객실 안 서로의 모습(걷기 포함) =====
 객실 시점(창가·통로·걷기)에 있는 사람의 객실 안 위치를 10Hz 로 서로 보낸다('W', 방장이 중계).
 내가 객실 시점일 때, 같은 객실에 있는 다른 사람을 사람 모형 + 이름표로 보여 준다(걸을 때 걸음걸이는 생략, 위치·방향만).
 조종석에 있는 사람(기장)은 객실에 안 보인다. 참가자는 비행 중에도 객실을 걸어 다닐 수 있다(84-cabin 의 walkAllowed).
 `?nonet` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok)return;
const R=new Map();let lastS='',lt=0;
const cv=()=>window.CABV;
function mine(){const c=cv();if(!c||!c.on||!c.camNow)return null;try{const k=c.camNow();if(!k)return null;return{x:+k.pos.x.toFixed(2),z:+k.pos.z.toFixed(2),y:+k.yaw.toFixed(2),s:c.seat|0}}catch(e){return null}}
setInterval(()=>{if(!NET.open())return;const m=mine(),now=performance.now();
 if(!m){if(lastS!=='0'){lastS='0';try{NET.sendR('W',{s:0})}catch(e){}}return}
 const k=m.x+','+m.z+','+m.y+','+m.s;if(k===lastS&&now-lt<2000)return;lastS=k;lt=now;try{NET.sendF('W',m)}catch(e){}},100);
NET.on('m:W',(o,from)=>{if(!o||typeof o.s!=='number')return;let r=R.get(from);if(!r)R.set(from,r={g:null,x:0,z:0,y:0,s:0,t:0,init:0});
 r.s=o.s|0;r.t=performance.now();if(r.s>0&&isFinite(o.x)&&isFinite(o.z)){if(!r.init){r.x=o.x;r.z=o.z;r.y=o.y||0;r.init=1}r.tx=o.x;r.tz=o.z;r.ty=o.y||0}});
const gone=id=>{const r=R.get(id);if(r&&r.g){r.g.parent&&r.g.parent.remove(r.g);r.g=null}R.delete(id)};
NET.on('close',o=>{if(!o||o.id==null||o.id<0)for(const id of [...R.keys()])gone(id);else gone(o.id)});
NET.on('swap',()=>{for(const id of [...R.keys()])gone(id)});
NET.on('m:Lv',o=>{if(o&&typeof o.id==='number')gone(o.id)});
function tag(name){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(8,14,22,.78)';x.fillRect(0,8,256,48);x.strokeStyle='#7dd3fc';x.lineWidth=2;x.strokeRect(1,9,254,46);x.fillStyle='#e6f6ff';x.font='bold 28px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(name,128,33);
 const t=new THREE.CanvasTexture(c);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.scale.set(.62,.155,1);sp.position.y=2.0;sp.renderOrder=999;return sp}
function walk(body,d,dt){const u=body&&body.userData&&body.userData.p;if(!u||!u.legs)return;const v=d/Math.max(dt,.001),mv=v>.12&&d<2?1:0;u.a+=(mv-u.a)*Math.min(1,dt*7);if(mv)u.ph+=d*4.1;
 const s=Math.sin(u.ph),c=Math.cos(u.ph),a=u.a;u.legs.forEach((l,i)=>{const q=i?-1:1,sw=s*q;l.hip.rotation.x=sw*.55*a;l.kn.rotation.x=-(.08+Math.max(0,c*q)*.95)*a;l.ft.rotation.x=(Math.max(0,c*q)*.95-sw*.55+.08)*a*.8});
 if(u.arms)u.arms.forEach((m,i)=>{const q=i?-1:1;m.sh.rotation.x=-s*q*.45*a;m.el.rotation.x=-.12-Math.max(0,-s*q)*.35*a})}
/* 역할별 제복: 기장·부기장=흰 셔츠+남색 견장(조끼), 승무원=남색 제복+붉은 스카프(조끼), 승객=사복 */
const UNI={'기장':{shirt:0xf1f5f9,vest:0x1e2a4a},'부기장':{shirt:0xf1f5f9,vest:0x1e2a4a},'승무원':{shirt:0x1e3a8a,vest:0xb91c1c}};
const role=id=>window.NETV?NETV.roleOf(id):(id===0?'기장':'승객');
function make(id){const g=new THREE.Group();let body=null;const u=UNI[role(id)];g.userData.role=role(id);try{if(typeof mkPerson==='function')body=mkPerson(u?{shirt:u.shirt,vest:u.vest}:{shirt:[0x2563eb,0x16a34a,0xdb2777,0xca8a04][id%4],vest:0x2563eb})}catch(e){}
 if(body){body.rotation.y=Math.PI;g.add(body);g.userData.body=body;if(body.userData.p){body.userData.p.a=0;body.userData.p.ph=0}}else{const m=new THREE.Mesh(new THREE.CapsuleGeometry(.22,1.1,4,8),new THREE.MeshStandardMaterial({color:0x2563eb}));m.position.y=.9;g.add(m)}
 const n=(window.NETV&&NETV.peers.get(id)||{}).name||(id?'승객'+id:'기장');g.userData.name=n;const sp=tag(n);g.add(sp);g.userData.tag=sp;return g}
(function loop(){requestAnimationFrame(loop);const c=cv(),G=c&&c.G,show=!!(G&&c.on&&G.visible&&NET.open());
 for(const [id,r] of R){const want=show&&r.s>0&&performance.now()-r.t<3000&&r.init;
  if(!want){if(r.g)r.g.visible=false;continue}
  if(r.g&&r.g.userData.role!==role(id)){r.g.parent&&r.g.parent.remove(r.g);r.g=null}
  if(!r.g){r.g=make(id)}if(r.g.parent!==G)G.add(r.g);r.g.visible=true;
  const nm=(window.NETV&&NETV.peers.get(id)||{}).name;if(nm&&r.g.userData.name!==nm){r.g.remove(r.g.userData.tag);r.g.userData.name=nm;r.g.userData.tag=tag(nm);r.g.add(r.g.userData.tag)}
  const ox=r.x,oz=r.z;r.x+=(r.tx-r.x)*.25;r.z+=(r.tz-r.z)*.25;walk(r.g.userData.body,Math.hypot(r.x-ox,r.z-oz),.016);let d=r.ty-r.y;d=Math.atan2(Math.sin(d),Math.cos(d));r.y+=d*.25;
  r.g.position.set(r.x,(c.yF||0)+(r.s===3?0:-.35),r.z);r.g.rotation.y=r.y}})();
/* 조종석: 부기장 자리 모형에 이름표(부기장 역할 사람, 없으면 조종석 시점인 다른 참가자) */
let foTag=null,foName='';
setInterval(()=>{const F=window.CKPLUS&&CKPLUS.fo;if(!F)return;let nm='';
 if(NET.open()&&window.NETV){const ids=[];if(NETV.peers)for(const [id,v] of NETV.peers)if(id!==NET.id)ids.push([id,v]);
  const f=ids.find(([id])=>NETV.roleOf(id)==='부기장')||ids.find(([id,v])=>v.cm===1&&id!==0&&!(NET.HO&&NET.HO.to===id));if(f)nm=f[1].name||''}
 if(nm===foName&&(foTag||!nm))return;foName=nm;if(foTag){F.remove(foTag);foTag=null}
 if(nm){foTag=tag(nm);foTag.position.set(0,.95,0);F.add(foTag)}},700);
})();

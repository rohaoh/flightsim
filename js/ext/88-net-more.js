/* ===== 함께 비행(P2P) 5: 핑(지점 표시) + 연결 상태 경고 =====
 - 핑: 화면 가운데가 가리키는 땅(없으면 정면 3km)에 12초 동안 빛기둥+이름표를 모두에게 보여 준다('Pg', 방장이 중계).
 - 연결 경고: 가장 느린 연결의 왕복 지연이 250ms 를 넘는 상태가 이어지면 화면 위쪽에 알린다.
 `?nonet` / `?nomore` 로 끈다. */
(function(){'use strict';
if(!window.NET||!NET.ok||typeof THREE==='undefined'||/[?&]nomore/.test(location.search))return;
NET.RELAY.add('Pg');
const css=document.createElement('style');css.textContent=`#netPing{position:fixed;left:calc(var(--sl,0px) + 8px);top:calc(var(--sa,0px) + 38px);z-index:9;padding:3px 10px;border-radius:999px;background:rgba(8,14,22,.85);border:1px solid #ffffff30;color:#d8ecf7;font:12px system-ui,sans-serif;display:none;cursor:pointer}
#netQ{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--sa,0px) + 8px);z-index:9;padding:3px 12px;border-radius:999px;background:rgba(60,40,0,.9);border:1px solid #ffd34d;color:#ffe9a8;font:12px system-ui,sans-serif;display:none;pointer-events:none}
body.inmenu #netPing,body.inmenu #netQ{display:none!important}`;document.head.appendChild(css);
const btn=document.createElement('div');btn.id='netPing';btn.textContent='핑 찍기';document.body.appendChild(btn);
const qb=document.createElement('div');qb.id='netQ';document.body.appendChild(qb);
const COL=[0xffd34d,0x5dd6ff,0xff7aa8,0x7dff8a,0xc59cff,0xff9b5d,0x5dffd0,0xe6e6e6];
const pings=[];
function aim(){const d=new THREE.Vector3();C.getWorldDirection(d);const o=C.getWorldPosition(new THREE.Vector3());
 for(let t=50;t<=20000;t+=t<2000?50:200){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;let h=0;try{h=Math.max(0,terrain(x,z))}catch(e){}if(y<=h){return{x,y:h,z}}}
 return{x:o.x+d.x*3000,y:Math.max(0,o.y+d.y*3000),z:o.z+d.z*3000}}
function label(name,col){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(8,14,22,.8)';x.fillRect(0,8,256,48);x.strokeStyle='#'+col.toString(16).padStart(6,'0');x.lineWidth=3;x.strokeRect(1,9,254,46);x.fillStyle='#fff';x.font='bold 28px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(name,128,33);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));sp.renderOrder=999;return sp}
function add(o,from){if(!o||![o.x,o.y,o.z].every(isFinite)||typeof S==='undefined')return;const col=COL[(from|0)%COL.length],g=new THREE.Group();g.position.set(o.x,o.y,o.z);
 const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending}),cy=new THREE.Mesh(new THREE.CylinderGeometry(6,6,1200,16,1,true),m);cy.position.y=600;cy.frustumCulled=false;g.add(cy);
 const nm=(window.NETV&&NETV.peers.get(from)||{}).name||(from?'승객'+from:'방장'),sp=label(nm,col);sp.position.y=1250;sp.scale.set(520,130,1);g.add(sp);
 S.add(g);pings.push({g,m,t:performance.now(),sp});if(pings.length>6){const q=pings.shift();S.remove(q.g)}
 try{toast(nm+'님이 핑을 찍었어요','')}catch(e){}}
NET.on('m:Pg',(o,from)=>add(o,from));
btn.onclick=()=>{if(!NET.open())return;const a=aim(),o={x:+a.x.toFixed(1),y:+a.y.toFixed(1),z:+a.z.toFixed(1)};add(o,NET.id);try{NET.sendR('Pg',o)}catch(e){}};
(function loop(){requestAnimationFrame(loop);const n=performance.now();
 for(let i=pings.length-1;i>=0;i--){const p=pings[i],a=(n-p.t)/12000;if(a>=1){S.remove(p.g);p.m.dispose();pings.splice(i,1);continue}p.m.opacity=.45*(a<.8?1:(1-a)/.2)*(.75+.25*Math.sin(n/160));p.sp.material.opacity=a<.8?1:(1-a)/.2}})();
setInterval(()=>{const on=NET.open()&&!(typeof inMenu!=='undefined'&&inMenu);btn.style.display=on?'block':'none';if(!on)qb.style.display='none'},700);
let bad=0;NET.on('stats',()=>{const v=Object.values(NET.rtt||{}).filter(x=>typeof x==='number');const m=v.length?Math.max(...v):0;
 if(m>250)bad++;else if(m<180)bad=0;
 if(bad>=2&&NET.open()){qb.textContent='연결 지연 '+m+'ms — 와이파이 상태를 확인하세요';qb.style.display=btn.style.display==='block'?'block':'none'}else qb.style.display='none'});
})();

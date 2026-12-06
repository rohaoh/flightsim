/* ===== 날씨: 자동(랜덤) / 지정 · 비·눈 강수 표현 · 와이퍼/방빙(ANTI ICE) 안내 · 지상 제빙 =====
 - 날씨 값은 모두 시뮬레이터가 만든 가상 데이터(실제 기상 아님).
 - 물리(양력·항력)는 바꾸지 않음. 결빙(ICE)은 표시·경고용 상태값.
 - 기존 WX(바람) 모듈의 obs/metar 를 감싸서 강수·시정·구름을 반영 → ATC 기상 브리핑/METAR 에 자동 반영. */
(function(){'use strict';
if(!window.THREE||typeof S==='undefined')return;
const $=id=>document.getElementById(id),LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const TYPES={CLR:{ko:'맑음',en:'',m:'',p:0,vis:10},CLD:{ko:'흐림',en:'overcast',m:'',p:0,vis:10},
 RA:{ko:'비',en:'moderate rain',m:'RA',p:.55,vis:6,rain:1},HRA:{ko:'폭우',en:'heavy rain',m:'+RA',p:1,vis:2,rain:1},
 SN:{ko:'눈',en:'snow',m:'SN',p:.7,vis:3,snow:1},TS:{ko:'뇌우',en:'thunderstorm with rain',m:'TSRA',p:.85,vis:4,rain:1,ts:1}};
const ORDER=['CLR','CLD','RA','HRA','SN','TS'];
const ICONS={CLR:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
 CLD:'<path d="M7 18h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.3 11 3.5 3.5 0 0 0 7 18z"/>',
 RA:'<path d="M7 14h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.3 7 3.5 3.5 0 0 0 7 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/>',
 HRA:'<path d="M7 13h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.3 6 3.5 3.5 0 0 0 7 13z"/><path d="M8 15.5l-1.5 5M12 15.5l-1.5 5M16 15.5l-1.5 5"/>',
 SN:'<path d="M7 13h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.3 6 3.5 3.5 0 0 0 7 13z"/><path d="M8 17h.01M12 19h.01M16 17h.01M10 21h.01M14 21h.01" stroke-width="2.6"/>',
 TS:'<path d="M7 13h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.3 6 3.5 3.5 0 0 0 7 13z"/><path d="M12.5 13l-2.5 4h3l-2 4"/>'};
const ic=(k,s)=>'<svg viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[k]+'</svg>';
const WXP=window.WXP={mode:LS('sim_wxp_mode')==='manual'?'manual':'auto',sel:TYPES[LS('sim_wxp_sel')]?LS('sim_wxp_sel'):'RA',TYPES,ORDER,icon:ic,
 PERIOD:15*60*1000,
 at(ap){if(this.mode==='manual')return this.sel;const per=Math.floor(Date.now()/this.PERIOD),r=hash((typeof SEED!=='undefined'?SEED:1)+':wxp:'+ap+':'+per);
  return r<.34?'CLR':r<.58?'CLD':r<.76?'RA':r<.83?'HRA':r<.94?'SN':'TS'},
 nearestAp(){if(typeof RW==='undefined'||!P)return 0;let b=0,bd=1e18;RW.forEach((r,i)=>{const d=Math.hypot(P.position.x-r.x,P.position.z-r.z);if(d<bd){bd=d;b=i}});return b},
 here(){const ap=this.nearestAp(),k=this.at(ap),T=TYPES[k],alt=P?P.position.y-(typeof terrain==='function'?Math.max(0,terrain(P.position.x,P.position.z)):0):0;
  const top=T.snow?2200:2800,f=T.p?Math.max(0,Math.min(1,(top-alt)/600)):0;return{ap,k,T,int:T.p*f}},
 setMode(m){this.mode=m==='manual'?'manual':'auto';LS('sim_wxp_mode',this.mode);this.changed()},
 setSel(k){if(!TYPES[k])return;this.sel=k;LS('sim_wxp_sel',k);this.mode='manual';LS('sim_wxp_mode','manual');this.changed()},
 changed(){ADV.t=0;try{window.ATCData&&(ATCData.viewRev=(ATCData.viewRev|0)+1)}catch(e){}panelRender();const h=this.here();if(typeof toast==='function')toast('날씨: '+(this.mode==='auto'?'자동(랜덤) — ':'지정 — ')+TYPES[h.k].ko+' ('+RW[h.ap].sn+')','g')}};

/* ---- 기존 WX(바람) obs / metar 확장 ---- */
if(window.WX){const o0=WX.obs.bind(WX),m0=WX.metar.bind(WX);
 WX.obs=function(ap){const o=o0(ap),k=WXP.at(ap),T=TYPES[k];o.wx=k;o.wxEn=T.en;o.wxKo=T.ko;
  if(T.p){o.vis=Math.min(o.vis,T.vis);o.cl=[[k==='TS'?'broken':'broken',k==='HRA'||k==='TS'?800:1200],['overcast',3000]]}else if(k==='CLD')o.cl=[['broken',2500],['overcast',5000]];
  if(T.snow){o.tC=Math.min(o.tC,-2-Math.round(hash(ap+'sn')*4));o.dew=o.tC-1}return o};
 WX.metar=function(ap){const s=m0(ap),T=TYPES[WXP.at(ap)];if(!T.m)return s;const a=s.split(' ');a.splice(4,0,T.m);let r=a.join(' ');if(T.ts)r=r.replace(/BKN(\d{3})/,'BKN$1CB');return r}}

/* ---- 강수 파티클 (카메라 주변 상자, 화질 영향 없음) ---- */
const BOX={x:140,y:90,z:140},NR=3200,NS=2600;
const rg=new THREE.BufferGeometry(),rp=new Float32Array(NR*6);rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xaebccc,transparent:true,opacity:.45,depthWrite:false,fog:true}));rain.frustumCulled=false;rain.visible=false;rain.userData.noBatch=1;rain.renderOrder=3;
const sg=new THREE.BufferGeometry(),sp=new Float32Array(NS*3);sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const flake=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
const snow=new THREE.Points(sg,new THREE.PointsMaterial({size:.55,map:flake,transparent:true,opacity:.9,depthWrite:false,sizeAttenuation:true,color:0xffffff}));snow.frustumCulled=false;snow.visible=false;snow.userData.noBatch=1;snow.renderOrder=3;
const seedP=()=>{for(let i=0;i<NR;i++){const x=(Math.random()-.5)*BOX.x,y=(Math.random()-.5)*BOX.y,z=(Math.random()-.5)*BOX.z;rp.set([x,y,z,x,y-1,z],i*6)}for(let i=0;i<NS;i++)sp.set([(Math.random()-.5)*BOX.x,(Math.random()-.5)*BOX.y,(Math.random()-.5)*BOX.z],i*3)};seedP();
S.add(rain);S.add(snow);
const W3=new THREE.Vector3(),VA=new THREE.Vector3();let lastT=performance.now(),flash=0;
const wrapA=(v,h)=>v>h?v-2*h:v<-h?v+2*h:v;
function precipTick(){const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;
 if(typeof C==='undefined'||!P||(typeof inMenu!=='undefined'&&inMenu)){rain.visible=snow.visible=false;return}
 const h=WXP.here(),T=h.T,I=h.int;
 rain.position.copy(C.position);snow.position.copy(C.position);
 // 바람(m/s, 불어가는 방향) + 기체 상대 속도(카메라가 기체를 따라가므로 빗줄기가 지나가는 느낌)
 if(window.WX&&WX.vec){try{WX.vec(W3,P.position,0,50,1)}catch(e){W3.set(0,0,0)}}else W3.set(0,0,0);
 const v=(typeof st!=='undefined'&&st&&st.v)?VA.copy(st.v):VA.set(0,0,0);
 if(T.rain&&I>.02){rain.visible=true;const n=Math.floor(NR*Math.min(1,I)),fall=11,hx=BOX.x/2,hy=BOX.y/2,hz=BOX.z/2,dx=(W3.x-v.x)*dt,dz=(W3.z-v.z)*dt,dy=(-fall-v.y)*dt,
   lx=(W3.x-v.x)*.06,ly=-(fall+Math.max(0,v.y))*.06-.35,lz=(W3.z-v.z)*.06;
  for(let i=0;i<NR;i++){const o=i*6;let x=rp[o]+dx,y=rp[o+1]+dy,z=rp[o+2]+dz;x=wrapA(x,hx);y=wrapA(y,hy);z=wrapA(z,hz);
   if(i>=n){y=1e5}rp[o]=x;rp[o+1]=y;rp[o+2]=z;rp[o+3]=x-lx;rp[o+4]=y-ly;rp[o+5]=z-lz}
  rg.attributes.position.needsUpdate=true;rain.material.opacity=.25+.35*Math.min(1,I)}else rain.visible=false;
 if(T.snow&&I>.02){snow.visible=true;const n=Math.floor(NS*Math.min(1,I)),hx=BOX.x/2,hy=BOX.y/2,hz=BOX.z/2,t=now/1000;
  for(let i=0;i<NS;i++){const o=i*3;let x=sp[o]+(W3.x-v.x)*dt+Math.sin(t*.9+i)*.25*dt,y=sp[o+1]+(-1.3-v.y)*dt,z=sp[o+2]+(W3.z-v.z)*dt+Math.cos(t*.7+i*1.3)*.25*dt;
   sp[o]=wrapA(x,hx);sp[o+1]=i<n?wrapA(y,hy):1e5;sp[o+2]=wrapA(z,hz)}sg.attributes.position.needsUpdate=true}else snow.visible=false;
 // 뇌우: 가끔 번개(화면 플래시)
 if(T.ts&&I>.2&&Math.random()<dt*.07)flash=1;flash=Math.max(0,flash-dt*3.5);FL.style.opacity=flash>0?(flash*.55).toFixed(2):'0'}
const FL=document.createElement('div');FL.style.cssText='position:fixed;inset:0;pointer-events:none;background:#e8eeff;opacity:0;z-index:5;transition:none';document.body.appendChild(FL);
(function loop(){try{precipTick();iceTick()}catch(e){}requestAnimationFrame(loop)})();

/* ---- 방빙(ANTI ICE) · 결빙 · 제빙 ---- */
const AICE=window.AICE={eng:0,wing:0,ice:0,deice:0,
 set(k,v){this[k]=v?1:0;if(typeof toast==='function')toast((k==='eng'?'ENG':'WING')+' ANTI ICE '+(v?'ON':'OFF'),v?'g':'');try{snd&&snd.click&&snd.click()}catch(e){}panelRender()},
 tog(k){this.set(k,!this[k])}};
let iceLast=performance.now();
function iceTick(){const n=performance.now(),dt=Math.min(.5,(n-iceLast)/1000);iceLast=n;if(!P||typeof st==='undefined'||!st||(typeof inMenu!=='undefined'&&inMenu))return;
 const h=WXP.here(),cold=h.T.snow||(h.int>0&&window.WX&&WX.obs(h.ap).tC<=0);
 if(AICE.deice>0){AICE.deice=Math.max(0,AICE.deice-dt);AICE.ice=Math.max(0,AICE.ice-dt*.08);return}
 if(cold&&h.int>.05&&!AICE.wing)AICE.ice=Math.min(1,AICE.ice+dt*h.int*(st.air?.006:.002));
 else AICE.ice=Math.max(0,AICE.ice-dt*(AICE.wing?.02:.002))}

/* ---- 와이퍼 / 방빙 안내 ---- */
const ADV={t:0,last:''};const adv=document.createElement('div');adv.id='wxAdv';document.body.appendChild(adv);
adv.addEventListener('click',()=>panelToggle(true));
function advTick(){if(!P||typeof st==='undefined'||!st||(typeof inMenu!=='undefined'&&inMenu)){adv.hidden=true;return}
 const h=WXP.here(),T=h.T,wpm=typeof WPM!=='undefined'?WPM:0,msgs=[];
 if(h.int>.05&&(T.rain||T.snow)){if(!wpm)msgs.push(['wiper',T.snow?'눈 — 와이퍼를 켜세요':(h.k==='HRA'||h.k==='TS'?'폭우 — 와이퍼를 FAST로 켜세요':'비 — 와이퍼를 켜세요')]);
  else if((h.k==='HRA'||h.k==='TS')&&wpm<2)msgs.push(['wiper','폭우 — 와이퍼를 FAST로 올리세요'])}
 if(T.snow&&h.int>.05){if(!AICE.eng||!AICE.wing)msgs.push(['ice','눈 — ENG·WING ANTI ICE(방빙)를 켜세요']);if(!st.air&&AICE.ice>.15&&!AICE.deice)msgs.push(['ice','기체에 눈·얼음이 쌓였어요 — 이륙 전 지상 제빙을 요청하세요'])}
 if(AICE.ice>.35&&st.air)msgs.push(['ice','ICE DETECTED — WING ANTI ICE ON'])
 adv.hidden=!msgs.length;if(!msgs.length){ADV.last='';return}
 const html=msgs.map(m=>'<div class="'+m[0]+'">'+(m[0]==='wiper'?'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18a8 8 0 0 1 16 0"/><path d="M12 18L7 8"/></svg>':'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>')+'<span>'+m[1]+'</span></div>').join('');
 if(adv._h!==html){adv._h=html;adv.innerHTML=html}
 const key=msgs.map(m=>m[1]).join('|'),n=performance.now();
 if(key!==ADV.last||n-ADV.t>40000){ADV.last=key;ADV.t=n;if(typeof toast==='function')toast(msgs[0][1],'w');try{if(typeof say==='function'&&msgs[0][0]==='ice'&&st.air)say('Ice detected',30000,1)}catch(e){}}}
setInterval(advTick,1000);

/* ---- 지상 제빙 요청 ---- */
function deice(){if(!st||st.air)return toast('지상에서만 제빙할 수 있어요','w');if(AICE.deice)return;const fee=typeof CFG!=='undefined'&&CFG.free?0:Math.round(250+AICE.ice*600);
 if(fee&&typeof MONEY!=='undefined'){MONEY-=fee;try{LED.svc+=fee}catch(e){}}AICE.deice=20;toast('제빙차 작업 시작 (약 20초)'+(fee?' · 제빙비 -$'+fee.toLocaleString():' · 자유 비행 무료'),'g');setTimeout(()=>{AICE.ice=0;toast('제빙 완료 — 홀드오버 시간 안에 이륙하세요','g');panelRender()},20000);panelRender()}

/* ---- 날씨 패널 (상단 메뉴 "날씨") ---- */
const pn=document.createElement('div');pn.id='wxPn';pn.hidden=true;document.body.appendChild(pn);
['pointerdown','touchstart','mousedown','wheel'].forEach(t=>pn.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
function panelRender(){if(pn.hidden)return;const h=WXP.here(),o=window.WX?WX.obs(h.ap):null,wpn=typeof WPN!=='undefined'?WPN:['OFF','SLOW','FAST'],wpm=typeof WPM!=='undefined'?WPM:0;
 const seg=(on,a,t)=>'<button class="'+(on?'on':'')+'" data-w="'+a+'">'+t+'</button>';
 pn.innerHTML='<div class="hd"><b>날씨</b><button data-w="x" aria-label="닫기"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
 '<div class="seg">'+seg(WXP.mode==='auto','auto','자동 (랜덤)')+seg(WXP.mode==='manual','manual','지정')+'</div>'+
 (WXP.mode==='manual'?'<div class="chips">'+ORDER.map(k=>'<button class="'+(WXP.sel===k?'on':'')+'" data-w="s:'+k+'">'+ic(k,20)+'<span>'+TYPES[k].ko+'</span></button>').join('')+'</div>':'<div class="nt">공항마다 15분 간격으로 무작위 날씨가 바뀌어요 (가상 데이터).</div>')+
 '<div class="now">'+ic(h.k,34)+'<div><b>'+RW[h.ap].sn+' · '+TYPES[h.k].ko+'</b><small>'+(o?'기온 '+o.tC+'° · 시정 '+(o.vis>=10?'10km+':o.vis+'km')+' · QNH '+o.qnh:'')+'</small><small class="mt">'+(window.WX?WX.metar(h.ap):'')+'</small></div></div>'+
 '<div class="rows"><div class="r"><span>와이퍼</span><b>'+wpn[wpm]+'</b><button data-w="wp">전환</button></div>'+
 '<div class="r"><span>ENG ANTI ICE</span><b class="'+(AICE.eng?'g':'')+'">'+(AICE.eng?'ON':'OFF')+'</b><button data-w="ae">전환</button></div>'+
 '<div class="r"><span>WING ANTI ICE</span><b class="'+(AICE.wing?'g':'')+'">'+(AICE.wing?'ON':'OFF')+'</b><button data-w="aw">전환</button></div>'+
 '<div class="r"><span>기체 결빙</span><b class="'+(AICE.ice>.35?'w':'')+'">'+Math.round(AICE.ice*100)+'%</b><button data-w="di"'+(AICE.deice||(st&&st.air)?' disabled':'')+'>'+(AICE.deice?'제빙 중…':'지상 제빙')+'</button></div></div>'}
function panelToggle(on){pn.hidden=on===undefined?!pn.hidden:!on;if(!pn.hidden)panelRender();BTN.classList.toggle('on',!pn.hidden)}
pn.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w;
 if(a==='x')return panelToggle(false);if(a==='auto'||a==='manual')WXP.setMode(a);else if(a.startsWith('s:'))WXP.setSel(a.slice(2));
 else if(a==='wp'){try{wpCycle()}catch(e){try{wiperT()}catch(_){}}}else if(a==='ae')AICE.tog('eng');else if(a==='aw')AICE.tog('wing');else if(a==='di')deice();panelRender()});
setInterval(()=>{if(!pn.hidden)panelRender()},1500);
const BTN=document.createElement('button');BTN.id='tbwx';BTN.title='날씨 — 자동(랜덤)/지정 · 와이퍼 · 방빙 · 제빙';BTN.textContent='날씨';BTN.onclick=()=>panelToggle();
{const tb=$('tb'),ref=$('tbt');if(tb)ref?tb.insertBefore(BTN,ref):tb.appendChild(BTN)}
WXP.panel=panelToggle;WXP.deice=deice;
console.info('[WX6] weather ready',WXP.mode,WXP.sel);
})();

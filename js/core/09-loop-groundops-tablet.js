/* ===================== 루프 ===================== */
{const rb=document.createElement('button');rb.textContent='⌖ 시점 초기화';rb.title='시점을 정면으로 되돌리기';rb.style.cssText='position:fixed;right:12px;top:calc(var(--st,0px) + 96px);z-index:9;padding:8px 12px;border-radius:8px;border:1px solid #4c7186;background:rgba(10,22,32,.88);color:#cfe9f7;font:700 13px system-ui;display:none;touch-action:manipulation';
 rb.onclick=()=>{LK.y=0;LK.p=0;LK.t=performance.now();ZM.f=1};document.body.appendChild(rb);
 setInterval(()=>{try{rb.style.display=(cm==1&&!inMenu&&!loading&&!st.dead&&(Math.abs(LK.y)>.01||Math.abs(LK.p)>.01||ZM.f!=1))?'block':'none'}catch(_){}},200)}
{const eb=document.createElement('button');eb.className='ez keep';eb.textContent='쉬운 조작';eb.title='콕핏 안에서 모든 조작 (안내 숨김 · 내비/목표만 표시)';
 const set=on=>{document.body.classList.toggle('easy',on);eb.classList.toggle('on',on);try{localStorage.setItem('ez',on?'1':'')}catch(_){}if(on){if(fc)fcT();cm=1;LK.y=0;LK.p=0;ZM.f=1}};
 eb.onclick=()=>set(!document.body.classList.contains('easy'));$('tb').insertBefore(eb,$('tbe'));
 setInterval(()=>{if(document.body.classList.contains('easy')&&cm!=1&&!fc&&!inMenu)cm=1},250);
 try{if(localStorage.getItem('ez')==='1')setTimeout(()=>set(true),600)}catch(_){}}
{const gb=document.createElement('button');gb.className='ez keep';gb.textContent='가이드';gb.title='전원·엔진 시동 순서를 하이라이트로 안내';
 const bn=document.createElement('div');bn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--st,0px) + 56px);z-index:12;padding:8px 14px;border-radius:10px;background:rgba(10,22,32,.93);border:1px solid #ffe14a;color:#fff6c2;font:700 14px/1.35 system-ui;display:none;text-align:center;max-width:92vw';document.body.appendChild(bn);
 const OV='오버헤드(고개를 위로)',GD=[
  {t:'BAT 1 켜기',w:OV+' ELEC',h:/오버헤드: BAT 1$/,ok:()=>APU.b1},
  {t:'BAT 2 켜기',w:OV+' ELEC',h:/오버헤드: BAT 2$/,ok:()=>APU.b2},
  {t:'APU MASTER 켜기',w:OV+' APU',h:/오버헤드: APU MASTER/,ok:()=>APU.am},
  {t:'APU START 누르기',w:OV+' APU',h:/오버헤드: APU START/,ok:()=>APU.as||APU.n>0},
  {t:()=>'APU 시동 중… '+Math.round(APU.n*100)+'% (AVAIL 점등까지 대기)',w:'',h:/^$/,ok:()=>APU.n>=1},
  {t:'APU BLEED 켜기',w:OV+' APU',h:/오버헤드: APU BLEED/,ok:()=>APU.bl},
  {t:'엔진 1 시동',w:'오버헤드 ENG 또는 중앙 페데스탈 스위치',h:/^엔진 1 시동|오버헤드: ENG 1$/,ok:()=>!st.cut[0]},
  {t:'엔진 2 시동',w:'오버헤드 ENG 또는 중앙 페데스탈 스위치',h:/^엔진 2 시동|오버헤드: ENG 2$/,ok:()=>!ENBK[1]||!st.cut[1]},
  {t:'APU MASTER 끄기 (선택, 엔진은 계속 가동)',w:OV+' APU',h:/오버헤드: APU MASTER/,ok:()=>!APU.am},
  {t:'파킹 브레이크 해제 (ABRK)',w:'정면 하단 패널',h:/^ABRK$/,ok:()=>!st.brake}];
 let on=0,gi=0,done=0;
 const clr=()=>{if(CK&&CK.hs)CK.hs.forEach(m=>m.userData.gd=0)},
 off=()=>{on=0;bn.style.display='none';gb.classList.remove('on');clr()};
 gb.onclick=()=>{if(on)return off();on=1;gi=0;done=0;gb.classList.add('on');if(fc)fcT();cm=1};
 $('tb').insertBefore(gb,$('tbe'));
 setInterval(()=>{if(!on||!st||!st.cut)return;while(gi<GD.length&&GD[gi].ok())gi++;
  if(gi>=GD.length){clr();bn.style.display='block';bn.textContent='✔ 시동 완료 — 스로틀을 밀어 이륙하세요';if(!done){done=1;setTimeout(off,4500)}return}
  const g=GD[gi];if(CK&&CK.hs)CK.hs.forEach(m=>m.userData.gd=g.h.test(m.userData.label)?1:0);
  bn.style.display='block';bn.innerHTML=(gi+1)+'/'+GD.length+' · '+(typeof g.t=='function'?g.t():g.t)+(g.w?'<br><small style="font-weight:500;color:#ffe9a0">'+g.w+(cm!=1?' · 조종석 시점으로 전환하세요':'')+'</small>':'')},150)}

{const css=document.createElement('style');css.textContent='#fsp{display:none;position:fixed;left:calc(var(--sl,0px) + 8px);bottom:calc(var(--sb,0px) + 130px);z-index:8;width:232px;padding:10px;background:rgba(8,15,22,.9);border:1px solid var(--ln);border-radius:12px;gap:6px;flex-direction:column;font-size:12px;color:#fff}#fsp.o{display:flex}#fsp b{font-size:13px}#fsp small{opacity:.85;line-height:1.5}#fsp input{width:100%}#fsp button{justify-content:center}';document.head.appendChild(css);
 const q=el('div','',document.body);q.id='fsp';q.addEventListener('pointerdown',e=>e.stopPropagation());el('b','',q).textContent='연료 보급';
 const sA=el('small','',q),lb=el('small','',q),r=el('input','',q);r.type='range';r.min=10;r.max=100;r.step=5;r.value=FLIM;const sE=el('small','',q),bt=el('button','',q);bt.dataset.ic='fuel';
 const upd=window.fsUi=()=>{if(!st||!P||!q.classList.contains('o'))return;const p=P.position,z=FZ.find(k=>Math.hypot(p.x-k.x,p.z-k.z)<k.r),gate=st.gate,i=FO?FO.i:gate?gate.i:z?z.i:apIx(p.x,p.z),tg=FMAX*FLIM/100,need=Math.max(0,tg-st.fuel),pr=fuelP(i),ph=['정렬·이동 중','호스 연결 중','보급 중','호스 분리 중','연료차 복귀 중','연결 유지 중'];
  sA.textContent='연료 '+Math.round(st.fuel).toLocaleString()+' / '+FMAX.toLocaleString()+' kg ('+Math.round(st.fuel/FMAX*100)+'%)'+(FO?' · '+ph[FO.ph]:'');lb.textContent='충전 한도 '+FLIM+'% ('+Math.round(tg).toLocaleString()+' kg)';
  const gm=FO?FO.mode=='gate':!!gate;sE.textContent=CFG.free?'자유 비행은 무료':'예상 연료비 $'+Math.round(need*pr).toLocaleString()+(gm?' + 서비스비 $'+(FSV_BASE(apD(i))+Math.round(need*FSV_KG)).toLocaleString()+' (연료차 호출비 포함)':' (연료 구역은 서비스비 없음)');
  bt.textContent=FO?(FO.ph==5?'모든 연결 해제':'보급 취소'):gate?'연료차 호출':z?'보급 시작':'게이트 · 연료 구역에서 사용';bt.disabled=!FO&&!gate&&!z};
 r.oninput=()=>{FLIM=+r.value;try{localStorage.setItem('sim_flim',FLIM)}catch(_){}if(FO&&FO.ph<3)FO.tg=Math.max(st.fuel,FMAX*FLIM/100);upd()};r.onchange=()=>r.blur();bt.onclick=()=>{snd.init();fsCall();upd()};
 window.fspT=()=>{q.classList.toggle('o');upd()};setInterval(upd,500);
 const b=document.createElement('button');b.textContent='연료';b.dataset.ic='fuel';b.title='연료 보급 · 충전 한도 · 연료차 호출';b.onclick=window.fspT;$('tb').appendChild(b)}
/* ===== 지상 조업: 청소팀 · GPU 전원차 · 모든 연결 해제 ===== */
{
const bx=(w,h,d,c,x,y,z,p)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),mat(c),x,y,z);o.castShadow=true;p.add(o);return o},
 cy=(r,l,c,x,y,z,p,rx)=>{const g=new THREE.CylinderGeometry(r,r,l,14);if(rx)g.rotateX(Math.PI/2);else g.rotateZ(Math.PI/2);const o=mesh(g,mat(c),x,y,z);o.castShadow=true;p.add(o);return o};
const GVG=new THREE.Group(),CVG=new THREE.Group(),LVG=new THREE.Group(),LHS=new THREE.Mesh(new THREE.BufferGeometry(),mat(0x2f6b3a,{roughness:.75})),GHS=new THREE.Mesh(new THREE.BufferGeometry(),mat(0x14171b)),GPL=new THREE.Group(),WK=[];
{const V=VK,B=V.box,C=V.cyl,pn=V.paint;
// GPU 전원차 (앞쪽 = -Z)
V.chassis(GVG,1.8,-1.9,1.9,.58);V.cab(GVG,1.65,-2.05,-.7,.74,1.4,0xf1f5f9);
V.prof(GVG,[[-.55,.72],[1.85,.72],[1.85,2.08],[1.7,2.22],[-.4,2.22],[-.55,2.08]],1.75,pn(0xf2b705),.08);
for(const z of[-1.35,1.25])for(const x of[-.9,.9])V.wheel(GVG,x,z,.39,.3);
for(const s of[-1,1]){for(let i=0;i<9;i++)B(GVG,.02,.045,.8,V.dk,s*.885,1.2+i*.09,.05);B(GVG,.02,1.05,.025,V.dk,s*.882,1.45,.6);B(GVG,.03,.55,.7,pn(0xd9a404),s*.88,1.5,1.2);B(GVG,.05,.05,.2,V.chr,s*.9,1.5,1.0)}
V.sides(GVG,'GPU 400Hz','#111827',1.1,.28,.9,2.0,.9);C(GVG,.12,.55,V.dk,-.45,2.45,1.35);C(GVG,.15,.06,V.chr,-.45,2.74,1.35);B(GVG,.9,.06,.8,V.dk,.15,2.27,.4);for(let i=0;i<6;i++)B(GVG,.86,.02,.05,V.chr,.15,2.31,.1+i*.13);
{const r=V.add(GVG,new THREE.TorusGeometry(.34,.07,8,28),V.rub,0,1.35,2.0);V.add(GVG,new THREE.TorusGeometry(.22,.06,8,24),V.rub,0,1.35,2.03);C(GVG,.12,.2,V.chr,0,1.35,1.95,'z')}
// 객실 청소 차량 (앞쪽 = -Z)
V.chassis(CVG,2.2,-2.9,2.8,.68);V.cab(CVG,2.1,-3.1,-1.35,.85,1.55,0x2563eb);
V.prof(CVG,[[-1.2,.85],[2.75,.85],[2.75,2.95],[2.6,3.08],[-1.05,3.08],[-1.2,2.95]],2.2,pn(0xf1f5f9),.1);
for(const z of[-2.25,1.8])for(const x of[-1.05,1.05])V.wheel(CVG,x,z,.43,.32);
for(const s of[-1,1]){B(CVG,.02,.3,3.9,pn(0x2563eb),s*1.108,1.35,.78);for(const z of[-.2,.55,1.3])B(CVG,.015,1.8,.025,V.dk,s*1.11,1.95,z);B(CVG,.04,.28,.05,V.chr,s*1.12,1.85,.7);V.sides(CVG,'CABIN SERVICE','#1d4ed8',2.8,.65,1.116,2.5,.8)}
for(let i=0;i<10;i++)B(CVG,1.9,.025,.02,V.chr,0,1.05+i*.19,2.76);B(CVG,2.0,.1,.4,V.chr,0,.7,3.05);V.rail(CVG,[[-1,-1],[-1,.8],[-1,2.6]],3.08,.25);V.rail(CVG,[[1,-1],[1,.8],[1,2.6]],3.08,.25);V.beacon(CVG,0,3.12,2.3);
// 오수(화장실) 서비스 차량 (앞쪽 = -Z, 오른쪽 뒤에서 호스)
V.chassis(LVG,2.0,-2.6,2.6,.65);V.cab(LVG,1.9,-2.85,-1.25,.82,1.4,0x0f766e);
for(const z of[-2.05,1.5])for(const x of[-.98,.98])V.wheel(LVG,x,z,.41,.31);
{const t=C(LVG,.82,2.9,pn(0x14b8a6),0,1.72,.45,'z',32);for(const z of[-1.0,1.9]){const e=V.add(LVG,new THREE.SphereGeometry(.82,28,14),pn(0x14b8a6),0,1.72,z);e.scale.z=.3}for(const z of[-.6,.45,1.5])C(LVG,.84,.08,V.chr,0,1.72,z,'z',32);C(LVG,.24,.14,V.chr,0,2.56,.45);
B(LVG,.5,.65,.55,pn(0xf1f5f9),.68,1.25,2.3);const h=V.add(LVG,new THREE.TorusGeometry(.26,.065,8,26),V.paint(0x2f6b3a),.99,1.3,2.25);h.rotation.y=Math.PI/2;C(LVG,.09,.1,V.chr,.98,1.3,2.25,'x');
C(LVG,.28,.8,pn(0x2563eb),-.5,1.2,2.35);V.sides(LVG,'LAVATORY SERVICE','#fff',2.2,.45,.835,1.75,.45)}}
CVG.visible=LVG.visible=GVG.visible=false;S.add(GVG,CVG,LVG);GHS.frustumCulled=false;GHS.visible=false;S.add(GHS);LHS.frustumCulled=false;LHS.visible=false;S.add(LHS);
VK.cyl(GPL,.13,.3,VK.paint(0xf2b705),0,-.05,0);VK.cyl(GPL,.15,.06,VK.chr,0,.12,0);GPL.visible=false;S.add(GPL);
const LNZ=new THREE.Group();VK.cyl(LNZ,.13,.22,VK.chr,0,-.1,0);VK.cyl(LNZ,.15,.05,VK.paint(0x2f6b3a),0,-.22,0);LNZ.visible=false;S.add(LNZ);
for(let i=0;i<3;i++)WK.push(mkPerson({vest:0xf97316,helmet:[0xfacc15,0xffffff,0x22c55e][i],shirt:0x1d4ed8}));
const STG=new THREE.Group();{const V=VK,H=3.4,n=12,B=V.box;V.chassis(STG,2.0,-.4,3.6,.7);V.cab(STG,1.9,2.4,3.6,.8,1.4,0xf1f5f9);for(const z of[.4,3.0])for(const x of[-.98,.98])V.wheel(STG,x,z,.42,.3);
 B(STG,1.8,.12,1.7,V.chr,0,H,-.95);for(const s of[-1,1]){B(STG,.06,.9,1.7,V.chr,s*.87,H+.5,-.95);V.rod(STG,[s*.62,1.2,6.8],[s*.62,H+.95,-.1],.03,V.chr);const sr=B(STG,.06,.14,7.5,V.chr,s*.62,(H+.25)/2,3.3);sr.rotation.x=Math.atan2(H-.25,6.9)}
 for(let i=0;i<=n;i++)B(STG,1.2,.05,.34,V.hz,0,.25+(H-.25)*i/n,6.8-6.9*i/n);STG.visible=false;S.add(STG)}
VEH.push(FVG,GVG,CVG,LVG,STG);
const gp0=()=>{try{return gpf()}catch(_){return{ng:13}}},ts=()=>((ACT[ACI>>1]||ACT[0]).s||1.8)/1.8;
const steer=(g,dt,rate,snap)=>{const want=Math.atan2(-FTX,-FTZ),cur=g.rotation.y;g.rotation.y=snap?want:cur+Math.max(-rate*dt,Math.min(rate*dt,wrapA(want-cur)))};
const plan=(al,lat)=>{const R=new V3(1,0,0).applyQuaternion(P.quaternion),F=new V3(0,0,-1).applyQuaternion(P.quaternion);R.y=F.y=0;R.normalize();F.normalize();const sp=new V3(P.position.x+R.x*lat+F.x*al,0,P.position.z+R.z*lat+F.z*al);
 return{F,R,sp,s0:sp.clone().addScaledVector(F,-55).addScaledVector(R,14),c0:sp.clone().addScaledVector(F,-22),s1:sp.clone().addScaledVector(F,60).addScaledVector(R,14),c1:sp.clone().addScaledVector(F,22)}};
const gnd=()=>st.gate?st.gate.el:P.position.y;
// --- 고임목 · 엔진 경고 꼬깔콘 (주차하면 자동 설치, 비용 없음) ---
const CHG=new THREE.Group(),CHS={on:0,t:0,still:0},CH=[],CN=[];CHG.visible=false;S.add(CHG);
{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(.5,0);sh.lineTo(0,.24);sh.lineTo(0,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:false});g.translate(0,0,-.17);const m=mat(0xfacc15);
 for(let i=0;i<6;i++){const o=new THREE.Mesh(g,m);o.castShadow=true;CHG.add(o);CH.push(o)}
 const cm=mat(0xff6a00),wm=mat(0xf8fafc),cg=new THREE.ConeGeometry(.2,.7,16),bg=new THREE.BoxGeometry(.5,.04,.5),rg=new THREE.CylinderGeometry(.087,.127,.14,16,1,true);
 for(let i=0;i<10;i++){const c=new THREE.Group();const a=new THREE.Mesh(cg,cm),b=new THREE.Mesh(bg,cm),r=new THREE.Mesh(rg,wm);a.position.y=.39;b.position.y=.02;r.position.y=.39;a.castShadow=true;c.add(a,b,r);CHG.add(c);CN.push(c)}}
window.stnNear=(ty,p)=>{obsScan();let b=null,bd=1e9;const fb=new THREE.Box3();try{fb.setFromObject(fus);fb.expandByScalar(3)}catch(_){fb.makeEmpty()}
 for(const q of ((ty!='depot'&&STN.maint.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<1800))?STN.maint:(STN[ty]||[]))){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>=bd||d>=1800||obsIn(q.x,q.z,4))continue;let ok=true;for(let i=0;i<=24&&ok;i++){const t=i/24*.6,x=q.x+(p.x-q.x)*t,z=q.z+(p.z-q.z)*t;if(obsIn(x,z,4)||(!fb.isEmpty()&&x>fb.min.x&&x<fb.max.x&&z>fb.min.z&&z<fb.max.z))ok=false}if(ok){bd=d;b=q}}
 return b?b:null};
window.drvT=pl=>Math.max(7,Math.hypot(pl.s0.x-pl.sp.x,pl.s0.z-pl.sp.z)/9);
const CCW=[mkPerson({vest:0xf97316,helmet:0xffffff}),mkPerson({vest:0xf97316,helmet:0xfacc15,shirt:0x1d4ed8})];

const CRTS=[0,1,2,3,4,5,6,7].map(()=>{const g=new THREE.Group(),V=VK,bd=V.paint(0xf59e0b);V.box(g,1.2,.14,2.4,V.dk,0,.4,0);V.box(g,1.25,.45,.8,bd,0,.65,-.85);V.box(g,1.2,.1,1.4,bd,0,.46,.5);V.box(g,1.0,.1,.5,V.dk,0,.8,.15);V.box(g,1.0,.5,.08,V.dk,0,1.05,.42);
 for(const x of[-.6,.6])for(const z of[-.45,.5])V.box(g,.05,1.3,.05,V.dk,x,1.3,z);V.box(g,1.4,.06,1.2,bd,0,1.95,.03);for(const x of[-.62,.62])for(const z of[-.85,.95])V.wheel(g,x,z,.28,.2);V.beacon(g,0,2.0,.03);g.visible=false;S.add(g);return{g,ph:0,t:0,sp:0,d:0,rd:null,i:0}});
window.CRTS_=CRTS;
const crtRides=k=>k.rds||(k.rds=[]);
const crtUnride=k=>{if(k.rds)k.rds.forEach(h=>h.userData.p.ride=0)};
const crtStop=i=>{const k=CRTS[i];if(k&&k.ph){k.ph=0;k.g.visible=false;crtUnride(k)}};
const crtOff=()=>{CRTS.forEach((k,i)=>{if(k.ph)crtStop(i);crtUnride(k)})};
const crtStn=p=>{const n=stnNear('train',p);return n&&Math.hypot(n.x-p.x,n.z-p.z)>40?new V3(n.x,0,n.z):null};
const crtSeat=(k,w,i,n)=>{const o=n>1?[[-.28,.12],[.28,.12]][i]:[0,.15];w.position.copy(k.g.localToWorld(new V3(o[0],.09,o[1])));w.rotation.y=k.g.rotation.y};
// 퇴장: 두 요원이 한 카트를 같이 타고 정비 센터로 (센터가 없으면 멀리 사라짐)
const crtGoAll=()=>{const cs=CHS.cw.filter(c=>c.home);if(!cs.length)return;const k=CRTS[CHS.rm?2:0];if(!k)return;const hm=cs[0].home,sn=crtStn(hm),R=cs[0].R;
 k.ph=1;k.t=0;k.sp=0;k.d=0;k.rds=cs.map(c=>c.h);k.el=gnd();const g=k.g;g.position.set(hm.x,k.el,hm.z);
 k.tg=sn||new V3(hm.x+R.x*260,0,hm.z+R.z*260);k.far=sn?5:1e9;g.rotation.y=Math.atan2(-(k.tg.x-hm.x),-(k.tg.z-hm.z));g.visible=true;k.rds.forEach(h=>{h.userData.p.ride=1;h.visible=true})};
// 입장: 정비 센터에서 한 카트에 같이 타고 와서 내려준다
const crtArriveAll=cs=>{cs=cs.filter(c=>c.home);if(!cs.length)return;const hm=cs[0].home,sn=crtStn(hm),k=CRTS[4+(CHS.rm?2:0)];if(!sn||!k){cs.forEach(c=>{c.arr=1;c.h.visible=true});return}
 cs.forEach(c=>{c.arr=0;c.sn=sn});k.ph=2;k.t=0;k.sp=0;k.d=0;k.rds=cs.map(c=>c.h);k.cs=cs;k.el=gnd();k.tg=hm.clone();k.far=3.5;const g=k.g;g.position.set(sn.x,k.el,sn.z);g.rotation.y=Math.atan2(-(hm.x-sn.x),-(hm.z-sn.z));g.visible=true;
 k.rds.forEach(h=>{h.userData.p.ride=1;h.position.set(sn.x,k.el,sn.z);h.visible=true})};
window.crtTick=dt=>{for(const k of CRTS){if(!k.ph)continue;k.t+=dt;const g=k.g,p=g.position;let tx=k.tg.x,tz=k.tg.z;const fd=Math.hypot(tx-p.x,tz-p.z);const wp=detour(p.x,p.z,tx,tz,k.el);if(wp){tx=wp[0];tz=wp[1]}
 const dx=tx-p.x,dz=tz-p.z,want=Math.atan2(-dx,-dz);let df=want-g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));g.rotation.y+=Math.max(-2.6*dt,Math.min(2.6*dt,df));
 const top=Math.abs(df)>1.1?1.5:fd<12?3.5:9;k.sp=Math.min(top,k.sp+4*dt);const s=k.sp*dt;p.x+=-Math.sin(g.rotation.y)*s;p.z+=-Math.cos(g.rotation.y)*s;p.y=k.el;k.d+=s;VK.roll(g);
 g.updateMatrixWorld(true);const rs=k.ph==3?[]:(k.rds||[]);rs.forEach((w,i)=>crtSeat(k,w,i,rs.length));
 const near=k.far!=null&&k.far<1e8&&fd<k.far;
 if(k.ph==1){if(near||k.d>(k.far>1e8?120:900)||k.t>90){k.ph=0;g.visible=false;rs.forEach(w=>{w.visible=false;w.userData.p.ride=0})}}
 else if(k.ph==2){if(near||k.t>90){(k.cs||[]).forEach(c=>{c.h.userData.p.ride=0;c.h.position.set(c.home.x,gnd(),c.home.z);c.arr=1});k.ph=3;k.t=0;k.d=0;k.sp=0;k.tg=k.cs[0].sn.clone();k.far=5}}
 else if(k.ph==3){if(near||k.t>90){k.ph=0;g.visible=false}}}};
const chOff=k=>{CHS.on=0;CHS.still=0;CHG.visible=false;CCW.forEach(w=>{if(!(k&&w.userData.p.ride))w.visible=false});if(!k)crtOff();CHS.cw=null;CHS.rm=0;CHS.pbq=0};
window.chRemoving=()=>{if(CHS.rm)return true;if(!CHS.on||!CHS.cw)return false;CHS.rm=1;CHS.pbq=1;CHS.cw.forEach(c=>{c.L=c.L.filter(m=>m.visible);c.i=0;c.ph=0;c.t=0;c.done=0;crtStop(0);crtStop(2);crtStop(4);crtStop(6);if(c.home){c.h.position.copy(c.home)}});crtArriveAll(CHS.cw);toast('요원이 고임목·꼬깔콘을 치우는 중 — 끝나면 터그차가 와요','g');return true};
const crewGo=()=>{const R=new V3(1,0,0).applyQuaternion(P.quaternion);R.y=0;R.normalize();CHS.cw=[CHS.a,CHS.b].map((L,i)=>{const h=CCW[i],c={L,i:0,t:0,ph:0,h,R,n:i,arr:1};if(L.length){const q=L[0].position;h.position.set(q.x+R.x*16,gnd(),q.z+R.z*16);c.home=h.position.clone();h.visible=true}L.forEach(m=>m.userData.age=0);return c});crtArriveAll(CHS.cw)};
const crewTick=dt=>{if(!CHS.cw)return;const k=(ACT[ACI>>1]||ACT[0]).s/1.8,mvTo=(h,dx,dz,d)=>{const wp=detour(h.position.x,h.position.z,h.position.x+dx,h.position.z+dz,h.position.y);if(wp){dx=wp[0]-h.position.x;dz=wp[1]-h.position.z;d=Math.hypot(dx,dz)||1e-6}const s=Math.min(d,1.9*dt);h.position.x+=dx/d*s;h.position.z+=dz/d*s;face(h,dx,dz)};
 for(const c of CHS.cw){if(!c.home||c.done||c.arr===0)continue;const h=c.h,u=h.userData.p;h.position.y=gnd();
  if(c.i>=c.L.length){const dx=c.home.x-h.position.x,dz=c.home.z-h.position.z,d=Math.hypot(dx,dz);u.reach=0;if(d<.3){if(!c.done){c.done=1;if(CHS.cw.every(q=>!q.home||q.done))crtGoAll()}}else mvTo(h,dx,dz,d);continue}
  const m=c.L[c.i],dx=m.position.x+c.R.x*.7-h.position.x,dz=m.position.z+c.R.z*.7-h.position.z,d=Math.hypot(dx,dz);
  if(c.ph==0){c.wt=(c.wt||0)+dt;if(d<.15||c.wt>6){c.ph=1;c.t=0;c.wt=0}else{mvTo(h,dx,dz,d);u.reach=Math.max(0,u.reach-dt*3)}}
  else{c.t+=dt;face(h,m.position.x-h.position.x,m.position.z-h.position.z);u.reach=Math.min(.55,c.t*3);if(c.t>.6&&(CHS.rm?m.visible:!m.visible)){m.visible=!CHS.rm;m.userData.age=0}if(c.t>1){c.ph=0;c.i++;u.reach=0}}}
 if(CHS.rm&&CHS.cw&&CHS.cw.every(c=>!c.home||(c.i>=c.L.length&&c.done))){const q=CHS.pbq;chOff(1);if(q)pbReq();return}
 for(const m of CH)if(m.visible){m.userData.age+=dt;const g=Math.max(.001,Math.min(1,m.userData.age/.3));m.scale.set(2*k*g,1.3*k*g,2.2*k*g)}
 for(const m of CN)if(m.visible){m.userData.age+=dt;m.scale.setScalar(k*.75*Math.max(.001,Math.min(1,m.userData.age/.3)))}};
const chPlace=()=>{const T=ACT[ACI>>1]||ACT[0],k=T.s/1.8,y=gnd();P.updateMatrixWorld(true);
 const F=new V3(0,0,-1).applyQuaternion(P.quaternion),R=new V3(1,0,0).applyQuaternion(P.quaternion);F.y=R.y=0;F.normalize();R.normalize();
 CHS.a=[];CHS.b=[];for(const m of CH)m.visible=false;for(const c of CN)c.visible=false;let n=0;for(const l of gearG.userData.rg){const w=l.lg.getWorldPosition(new V3());for(const d of[1,-1]){const m=CH[n];if(!m)break;const off=.43*T.s*.8;m.position.set(w.x+F.x*d*off,y,w.z+F.z*d*off);m.rotation.y=Math.atan2(-F.z*d,F.x*d);m.scale.setScalar(.001);CHS.a.push(m);n++}}
 const O=[[6.2,0],[4.6,2.5],[4.6,-2.5],[.5,3.6],[.5,-3.6]];n=0;
 for(const e of engO.slice(0,1)){const w=e.g.getWorldPosition(new V3());for(const q of O){const c=CN[n];if(!c)break;c.position.set(w.x+F.x*q[0]*k+R.x*q[1]*k,y,w.z+F.z*q[0]*k+R.z*q[1]*k);c.scale.setScalar(.001);CHS.b.push(c);n++}}
 CHS.on=1;CHS.t=0;CHG.visible=true;crewGo();toast('지상조업 요원 2명이 고임목과 엔진 경고 꼬깔콘을 놓는 중','g')};
const chTick=dt=>{const p=P.position,zn=st.gate?null:FZ.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r),at=!!(st.gate||zn),sp=st.v.length();
 if(!CHS.on){if(at&&!st.pb&&sp<1.2&&st.thr<.3){CHS.still+=dt;if(CHS.still>2)chPlace()}else CHS.still=0;return}
 if(!at||st.pb||sp>3||st.thr>.3){chOff();return}
 CHS.t+=dt;crewTick(dt)};

let GCR=null;const gpuCrew=()=>GCR||(GCR={w:mkPerson({vest:0xff7a00}),s:mkStep()});
const gpuClear=()=>{ACD.gpu=0;if(GCR)GCR.w.visible=GCR.s.visible=false;GPS.ph=-1;GPS.as=0;GVG.visible=false;GHS.visible=false;GPL.visible=false};
const clClear=()=>{CLN.ph=-1;STG.visible=false;ACD.clean=0;CVG.visible=LVG.visible=LHS.visible=LNZ.visible=false;ACD.waste=0;WK.forEach(w=>w.visible=false)};
window.svcClear=()=>{gpuClear();clClear();chOff();window.svxClear&&window.svxClear()};
window.svcReset=()=>{window.inspOff&&inspOff();gpuClear();clClear();chOff();CABIN.max=0;WMAXU.value=0;TK.w=.12;TK.t=.1;TK.wa=.85;try{foClear()}catch(_){}window.svxClear&&window.svxClear()};
// --- GPU 호출 ---
window.gpuCall=()=>{if(!st||st.dead||st.air||st.ej)return;
 if(GPS.ph>=0)return toast(GPS.ph==2?'GPU 전원 공급 중 — 분리는 "모든 연결 해제" 버튼':'GPU 트럭이 이미 작업 중이에요','w');
 if(st.pb)return toast('푸시백 중에는 부를 수 없어요','w');
 const p=P.position,z=st.gate?null:FZ.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r);
 if(!st.gate&&!(z&&st.v.length()<6))return toast('게이트 정지선 안이나 연료 구역에서만 GPU 트럭을 부를 수 있어요','w');
 const i=st.gate?st.gate.i:z.i,k=ts(),g=gp0(),pl=plan(g.ng*1.5,-(2.6*k+.6)),fee=CFG.free?0:(apD(i).big?150:80);
 const R=pl.R,F=pl.F;pl.s0=pl.sp.clone().addScaledVector(R,-18).addScaledVector(F,6);pl.c0=pl.sp.clone().addScaledVector(F,8);pl.s1=pl.s0;pl.c1=pl.c0;{const n=stnNear('gpu',pl.sp);if(n){pl.s0=new V3(n.x,0,n.z);pl.s1=pl.s0}}GPS={ph:0,t:0,hp:0,sn:0,rt:0,h0:null,p3:0,back:0,el:gnd(),pl,fee,rp:acWorld((AC_GP.z0+AC_GP.z1)/2,(AC_GP.a0+AC_GP.a1)/2,.05),ol:new V3(0,1.35,2.1)};
 if(fee){MONEY-=fee;LED.svc+=fee;sv()}toast('GPU 트럭 호출'+(fee?' · 호출비 -$'+fee.toLocaleString():' · 무료'),'g')};
const gpuHose=dt=>{const g=GPS;if(!(g.ph>=1&&g.ph<=3)||!GVG.visible){GHS.visible=GPL.visible=false;ACD.gpu=0;if(GCR)GCR.w.visible=GCR.s.visible=false;return}
 GVG.updateMatrixWorld(true);const A=GVG.localToWorld(new V3().copy(g.ol)),B=acWorld((AC_GP.z0+AC_GP.z1)/2,(AC_GP.a0+AC_GP.a1)/2,.05),out=new V3(A.x-B.x,0,A.z-B.z).normalize(),c=gpuCrew();let rest=0;
 if(g.ph==2){g.rt=(g.rt||0)+dt;rest=g.rt/4}else if(g.ph==3&&g.back>0)rest=g.back/3;
 ACD.gpu=g.hp>.001||g.ph==1?1:0;crewLink(c.w,GHS,GPL,c.s,A,B,g.el,g.hp,rest,.055,out);if(g.hp<=.001)c.w.visible=g.ph==1};
const gpuTick=dt=>{const g=GPS;if(g.ph<0)return;g.t+=dt;if(!st.gate&&g.ph<=3){st.v.x=st.v.z=0}
 if(g.ph==0){const a=Math.min(1,g.t/drvT(g.pl)),e=a*a*(3-2*a);foBez(FV1,g.pl.s0,g.pl.c0,g.pl.sp,e);GVG.visible=true;GVG.position.set(FV1.x,g.el,FV1.z);steer(GVG,dt,3,!g.sn);g.sn=1;if(vehGuard(GVG,dt))g.t-=dt;else if(a>=1){g.ph=1;g.t=0}}
 else if(g.ph==1){g.hp=Math.min(1,g.t/9);if(g.t>=9){g.ph=2;g.t=0;toast('GPU 연결 — 외부전원 공급 중 · APU 없이도 전력 유지','g')}}
 else if(g.ph==2){g.hp=1;if(st.thr>.3&&(g.nt=(g.nt||0)-dt)<0){g.nt=4;toast('GPU가 연결돼 있어요 — "모든 연결 해제"를 먼저 누르세요','w')}}
 else if(g.ph==3){if(g.h0==null){g.h0=g.hp;g.back=g.hp>=1?3*cl(g.rt/4||0,0,1):0}if(g.back>0)g.back=Math.max(0,g.back-dt);else g.p3=(g.p3||0)+dt;g.hp=Math.max(0,g.h0-(g.p3||0)/7);if(g.hp<=0){g.ph=4;g.t=0;g.hp=0;toast('GPU 분리 완료','g')}}
 else{const a=Math.min(1,g.t/drvT(g.pl)),e=a*a*(3-2*a);foBez(FV1,g.pl.sp,g.pl.c1,g.pl.s1,e);GVG.position.set(FV1.x,g.el,FV1.z);steer(GVG,dt,2.4,0);if(vehGuard(GVG,dt))g.t-=dt;else if(a>=1){gpuClear();return}}
 gpuHose(dt)};
// --- 청소팀 ---
window.svcStart=(pn,ti)=>{if(!st||!st.gate||!(pn>0))return;const k=ts(),g=gp0(),big=apD(ti).big?1:0;
 TK.w=Math.min(1,TK.w+pn/180*.8);TK.t=Math.min(1,TK.t+pn/180*.9);TK.wa=Math.max(0,TK.wa-pn/180*.7);
 CLN={ph:0,t:-3,hp:0,pl:plan(-g.ng*1.35,7.2*k+1.2),dr:new V3(0,0,0),el:gnd(),D:Math.max(9,Math.min(18,8+pn/20)),fee:CFG.free?0:Math.round(pn*2.2+(big?380:160)),ch:0,k1:0,k2:0,k3:0,w0:TK.w,t0:TK.t,a0:TK.wa};{const n=stnNear('cater',CLN.pl.sp);if(n){CLN.pl.s0=new V3(n.x,0,n.z);CLN.pl.s1=CLN.pl.s0}}};
const clTick=dt=>{const c=CLN;if(c.ph<0)return;c.t+=dt;
 if(c.t<0)return;if(!c.ch){c.ch=1;MONEY-=c.fee;LED.svc+=c.fee;sv();toast('청소팀 투입 · '+(c.fee?'청소비 -$'+c.fee.toLocaleString():'무료')+' (잔액 $'+MONEY.toLocaleString()+')','g')}
 const g=gp0(),k=ts();
 if(!c.lv){const R=new V3(1,0,0).applyQuaternion(P.quaternion),F=new V3(0,0,-1).applyQuaternion(P.quaternion);R.y=F.y=0;R.normalize();F.normalize();const pt=acWorld(AC_WS.z,AC_WS.a,.03),sp=new V3(pt.x-R.x*3.6*k-F.x*3.2*k,0,pt.z-R.z*3.6*k-F.z*3.2*k);c.lv={sp,s0:sp.clone().addScaledVector(F,-34).addScaledVector(R,-10),c0:sp.clone().addScaledVector(F,-14),rp:pt};{const n=stnNear('fuel',sp);if(n)c.lv.s0=new V3(n.x,0,n.z)}
 {const dr=acWorld((AC_CL.z0+AC_CL.z1)/2,AC_CL.a0,.04),Hh=Math.max(2.4,(dr.y-c.el)/k),ssp=new V3(dr.x+R.x*1.9*k,0,dr.z+R.z*1.9*k),n2=stnNear('train',ssp);c.st={sp:ssp,s0:n2?new V3(n2.x,0,n2.z):ssp.clone().addScaledVector(R,20).addScaledVector(F,-16),c0:ssp.clone().addScaledVector(R,12)};STG.scale.set(k,k*cl(Hh/3.4,.6,1.8),k);STG.userData.fb=null}LVG.scale.setScalar(k);CVG.scale.setScalar(k)}
 const lvd=(e,rv)=>{foBez(FV1,c.lv.s0,c.lv.c0,c.lv.sp,e);LVG.visible=true;LVG.position.set(FV1.x,c.el,FV1.z);LVG.rotation.y=Math.atan2(-FTX,-FTZ)+(rv?Math.PI:0);foBez(FV1,c.st.s0,c.st.c0,c.st.sp,e);STG.visible=true;STG.position.set(FV1.x,c.el,FV1.z);STG.rotation.y=Math.atan2(-FTX,-FTZ)+(rv?Math.PI:0)};
 if(!c.dp){const R=c.pl.R,F=c.pl.F;c.dp=new V3(P.position.x+R.x*2.6*k+F.x*-g.ng*1.1,c.el,P.position.z+R.z*2.6*k+F.z*-g.ng*1.1);c.vp=new V3(c.pl.sp.x-R.x*1.6,c.el,c.pl.sp.z-R.z*1.6)}
 const walk=(a,fw)=>{STG.updateMatrixWorld(true);const P_=[c.vp.clone().setY(c.el),STG.localToWorld(new V3(0,.25,6.8)),STG.localToWorld(new V3(0,3.4,-.6)),STG.localToWorld(new V3(0,3.4,-2.0))],Ls=[0,1,2].map(i=>P_[i].distanceTo(P_[i+1])),T=Ls[0]+Ls[1]+Ls[2];
  WK.forEach((w,i)=>{const u=Math.max(0,Math.min(1,a*1.2-i*.12)),e=fw?u:1-u;let d=e*T,j=0;while(j<2&&d>Ls[j]){d-=Ls[j];j++}const f=Ls[j]?d/Ls[j]:0,A=P_[j],B=P_[j+1],o=(i-1)*.25;w.position.set(A.x+(B.x-A.x)*f+c.pl.F.x*o,A.y+(B.y-A.y)*f,A.z+(B.z-A.z)*f+c.pl.F.z*o);w.visible=true;const s=fw?1:-1;face(w,(B.x-A.x)*s,(B.z-A.z)*s)})};
 if(c.ph==0){const a=Math.min(1,c.t/Math.max(6,drvT(c.pl),drvT(c.lv))),e=a*a*(3-2*a);lvd(e);foBez(FV1,c.pl.s0,c.pl.c0,c.pl.sp,e);CVG.visible=true;CVG.position.set(FV1.x,c.el,FV1.z);steer(CVG,dt,3,!c.sn);c.sn=1;const h1=vehGuard(CVG,dt),h2=vehGuard(LVG,dt);if(h1||h2)c.t-=dt;else if(a>=1){c.ph=1;c.t=0}}
 else if(c.ph==1){ACD.clean=1;walk(Math.min(1,c.t/6),1);if(c.t>=6){c.ph=2;c.t=0;WK.forEach(w=>w.visible=false)}}
 else if(c.ph==2){ACD.clean=1;const q=Math.min(1,c.t/c.D);
  if(q>.2&&!c.k1){c.k1=1;toast('객실 청소 · 쓰레기 수거 중','g')}
  if(q>.5&&!c.k2){c.k2=1;toast('오물통(화장실 탱크) 비우는 중','g')}
  if(q>.75&&!c.k3){c.k3=1;toast('급수 · 물품 보충 중','g')}
  ACD.waste=q>.25&&q<.88?1:0;c.hp=cl(Math.min((q-.34)/.12,(.84-q)/.1),0,1);
  TK.t=c.t0*(1-Math.min(1,q/.5));TK.w=c.w0*(1-Math.max(0,Math.min(1,(q-.3)/.4)));TK.wa=c.a0+(1-c.a0)*Math.max(0,Math.min(1,(q-.6)/.4));
  if(q>=1){TK.t=0;TK.w=0;TK.wa=1;CABIN.max=1;c.ph=3;c.t=0;c.hp=0;ACD.waste=0;toast('청소 완료 · 오물통 비움 · 창문 전부 개방 · 객실 조명 균일','g')}}
 else if(c.ph==3){ACD.clean=1;walk(Math.min(1,c.t/6),0);if(c.t>=6){c.ph=5;c.t=0;WK.forEach(w=>w.visible=false);toast('청소팀 대기 중 — "모든 연결 해제"를 누르면 철수','g')}}
 else if(c.ph==5){if(st.thr>.3&&(c.nt=(c.nt||0)-dt)<0){c.nt=4;toast('청소 차량이 대기 중이에요 — "모든 연결 해제"를 먼저 누르세요','w')}}
 else{const a=Math.min(1,c.t/Math.max(6,drvT(c.pl),drvT(c.lv))),e=a*a*(3-2*a);lvd(1-e,1);foBez(FV1,c.pl.sp,c.pl.c1,c.pl.s1,e);CVG.position.set(FV1.x,c.el,FV1.z);steer(CVG,dt,2.4,0);const h1=vehGuard(CVG,dt),h2=vehGuard(LVG,dt);if(h1||h2)c.t-=dt;else if(a>=1){clClear();return}}
 if(c.ph==2&&c.hp>.01){LVG.updateMatrixWorld(true);const A=LVG.localToWorld(new V3(1.02,1.3,2.25)),B=c.lv.rp,h=c.hp*c.hp*(3-2*c.hp),E=A.clone().lerp(B,h),M1=A.clone().lerp(E,.3),M2=A.clone().lerp(E,.7);M1.y=c.el+.25;M2.y=c.el+.4*(1-h)+.5;
  LHS.geometry.dispose();LHS.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A,M1,M2,new V3(E.x,E.y-.55,E.z),new V3(E.x,E.y-.2,E.z)]),36,.085,8,false);LHS.visible=LNZ.visible=true;LNZ.position.copy(E)}else LHS.visible=LNZ.visible=false};
// --- GPU 연결 시 외부 시점 자동 시동 (2번 → 1번) ---
const extStart=dt=>{if(cm==1||st.air||st.dead||FO){st.asT=1;return}const thr=st.thr>.1,park=!!st.gate&&!st.pb&&!thr;if(st.pb&&st.pb.ph<2){st.asT=1;return}
 const i=(park?[1]:[1,0]).find(i=>st.cut[i]&&ew(i)&&!st.edead[i]&&!(st.fire[i]>0)&&!(st.hnd&&st.hnd[i])&&(thr||!(st.man&&st.man[i])));if(i===undefined||(st.fsys&&st.fuel<=0)){st.asT=1;return}
 st.asT=(st.asT==null?1:st.asT)-dt;if(st.asT<=0){APU.b1=APU.b2=1;engSet(i,1);st.asT=6}};
const autoStart=dt=>{if(GPS.ph!=2||cm==1||st.air||st.pb)return;const a=GPS.as||(GPS.as={t:0,n:0});if(a.n>=3)return;
 if(!a.n){APU.b1=APU.b2=1;if(FO)return;a.n=1;a.t=0;toast('GPU 전원 확인 — 자동 시동 시작','g')}a.t+=dt;
 if(a.n==1&&a.t>2){a.n=2;a.t=0;if(st.cut[1]&&ew(1)&&!st.edead[1]&&!(st.man&&st.man[1])&&!(st.hnd&&st.hnd[1]))engSet(1,1)}
 else if(a.n==2){a.n=3}};
window.paxWin=dt=>{const bd=!st.dead&&!st.air&&st.gate&&!st.pax&&st.bd>0,hold=!st.dead&&!st.air&&st.gate&&st.pax&&!st.pb&&st.paxW>0;
 if(bd){CABIN.max=0;st.paxW=1;PXN.value=Math.min(1,st.bd*1.15+.08)}else if(st.paxW&&(st.air||st.pb||!st.gate||!st.pax))st.paxW=0;else if(hold&&(st.paxH=(st.paxH||0)+dt)>20)st.paxW=0;if(bd)st.paxH=0;
 const tg=(bd||(st.paxW&&st.pax))?1:0;PXB.value+=cl(tg-PXB.value,-dt*.3,dt*.8);PXE.value=elec()?1:0};
let ASYS=1;try{ASYS=localStorage.getItem('sim_asys')==='0'?0:1}catch(_){}
// 조종석이 아닌 시점: 비행 단계별 시스템 점검을 한 항목씩 자동 수행. 한 번 한 항목은 다시 건드리지 않아 수동 조작이 유지된다
window.autoSys=dt=>{if(!st||st.dead||st.ej)return;const A=st.as||(st.as={ph:'',done:{},t:1,air:0});
 const kt=st.ias*1.944,vy=st.v.y,agl=P.position.y-Math.max(0,terrain(P.position.x,P.position.z));
 let ph=A.ph;
 if(st.air){A.air=1;if(vy>3&&st.thr>.6&&agl>30)ph='climb';else if(vy<-2&&agl<500&&kt<260)ph='appr';else if(ph!='climb'&&ph!='appr')ph='cruise'}
 else{if(A.air&&(st.pb||(st.v.length()<4&&st.thr>.3&&!st.rev)))A.air=0;ph=A.air?'post':'pre'}
 if(ph!=A.ph){A.ph=ph;A.done={};A.t=1}
 if(!ASYS||cm==1)return;A.t-=dt;if(A.t>0)return;
 const eng=(!ENBK[0]||!st.cut[0])&&(!ENBK[1]||!st.cut[1]),L=[];
 const add=(k,need,fn,msg)=>{if(!A.done[k])L.push([k,need,fn,msg])};
 const flapTo=(n,up)=>{const k='f'+n;add(k,up?st.flap<n:st.flap>n,()=>{st.flap=n},'플랩 '+(n||'수납'))};
 const spl=()=>add('spl',st.spl>0,()=>{st.spl=0},'에어브레이크 수납');
 if(ph=='pre'){add('bat',!(APU.b1&&APU.b2),()=>{APU.b1=APU.b2=1},'BAT 1·2 ON');add('lt',!LS.auto,()=>{LS.auto=1},'기체 조명 AUTO');
  add('trim',Math.abs(st.trim)>.01,()=>{st.trim=0},'트림 중립');spl();add('rev',!!st.rev,()=>{st.rev=0},'역추진 OFF');
  if(eng){add('apu',!!(APU.am||APU.bl||APU.ag),()=>{APU.am=APU.as=APU.bl=APU.ag=0},'APU OFF (엔진 전원 사용)');if(st.v.length()<20&&!st.flap)flapTo(1,1)}}
 else if(ph=='climb'){add('gear',!!st.gt,()=>gear(),'기어 올림');spl();if(!ap.appr){if(kt>180)flapTo(1,0);if(kt>200&&agl>150)flapTo(0,0)}}
 else if(ph=='appr'&&!ap.appr){if(kt<230)flapTo(1,1);if(kt<200)flapTo(2,1);if(kt<170&&agl<300){flapTo(3,1);add('gear',!st.gt,()=>gear(),'기어 내림')}}
 else if(ph=='post'&&kt<40){spl();add('rev',!!st.rev,()=>{st.rev=0},'역추진 OFF');flapTo(0,0)}
 for(const[k,need,fn,msg]of L){if(!need){if(k[0]!='f'&&k!='apu')A.done[k]=1;continue}A.done[k]=1;fn();if(k!='gear')toast('자동 점검 · '+msg,'g');A.t=1.2;return}
 if(ph=='pre'&&eng&&!A.done.ok){A.done.ok=1;toast('자동 점검 완료 — 이륙 준비 상태','g')}A.t=.5};
{const tb=document.getElementById('tb');if(tb){const b=document.createElement('button'),u=()=>{b.textContent='자동점검 '+(ASYS?'ON':'OFF');b.classList.toggle('on',!!ASYS)};b.title='조종석이 아닌 시점에서 시스템 점검 자동 수행';b.onclick=()=>{ASYS^=1;try{localStorage.setItem('sim_asys',ASYS)}catch(_){}u();toast('자동 점검 '+(ASYS?'ON':'OFF'),ASYS?'g':'')};u();tb.appendChild(b)}}
window.svcOps=dt=>{if(!st)return;try{window.autoSys(dt)}catch(e){console.error(e)}try{window.paxWin(dt)}catch(e){console.error(e)}WOPU.value=CABIN.max?Math.min(1,WOPU.value+dt/10):0;obsScan();acDoorTick(dt);try{window.crtTick&&window.crtTick(dt)}catch(e){}pplTick(dt);vehReset();if(st.dead||st.air||st.ej)window.inspOff&&inspOff();else window.inspTick&&inspTick(dt);VK.blink();VK.roll(GVG);VK.roll(CVG);VK.roll(LVG);VK.roll(FVG);if(st.dead||st.air||st.ej){if(CHS.on||GPS.ph>=0||CLN.ph>=0||(window.SVX&&(SVX.cat.ph>=0||SVX.bag.ph>=0)))window.svcClear();return}WMAXU.value=CABIN.max;chTick(dt);gpuTick(dt);autoStart(dt);extStart(dt);clTick(dt);window.svxTick&&window.svxTick(dt)};
// --- 외부 점검 (형광 조끼 점검원 2명이 비행기 한 바퀴) ---
{const IN={ph:-1};window.INSP=IN;let who=null;
 const crew=()=>who||(who=[mkPerson({vest:0xccff00,helmet:0xffffff,pad:1}),mkPerson({vest:0xccff00,helmet:0x2563eb})]);
 const off=()=>{IN.ph=-1;if(who)who.forEach(w=>w.visible=false)};window.inspOff=off;
 const P2=(x,f)=>new V3(P.position.x+IN.R.x*x+IN.F.x*f,gnd(),P.position.z+IN.R.z*x+IN.F.z*f);
 const eng=i=>st.edead[i]?['bad','파손']:st.fire[i]>0?['bad','화재 흔적']:!st.cut[i]?['warn','작동 중 — 흡입구 접근 없이 원거리 확인']:['ok','팬 블레이드·카울 이상 없음'];
 const wing=i=>st.wing[i]?['ok','앞전·조종면·항법등 이상 없음']:['bad','날개 파손'];
 window.inspCall=()=>{if(!st||st.dead||st.air||st.ej)return;if(IN.ph>=0)return toast('외부 점검이 이미 진행 중이에요','w');if(st.pb||st.v.length()>1)return toast('정지한 상태에서 점검할 수 있어요','w');
  const R=new V3(1,0,0).applyQuaternion(P.quaternion),F=new V3(0,0,-1).applyQuaternion(P.quaternion);R.y=F.y=0;R.normalize();F.normalize();
  const g=gp0(),k=ts(),L=g.ng/13;P.updateMatrixWorld(true);let W=0;{const t=new THREE.Box3().setFromObject(wingG[1]||wingG[0]);for(const x of[t.min.x,t.max.x])for(const z of[t.min.z,t.max.z])W=Math.max(W,Math.abs((x-P.position.x)*R.x+(z-P.position.z)*R.z))}W=cl(W+1,12*k,30*k);
  Object.assign(IN,{ph:0,t:0,i:0,R,F,res:[]});
  const pt=(x,f,n,fn,look)=>({x:x*k,f:f*L,n,fn,look});
  IN.path=[pt(5,21,null),pt(2.6,15.5,'앞바퀴·노즈 기어',()=>st.gt?['ok','타이어 마모·스트럿 정상, 고임목 확인']:['bad','기어 수납 상태'],[0,13]),
   pt(0,24,'레이돔·피토관',()=>['ok','손상 · 막힘 없음'],[0,18]),pt(-5,21,null),pt(-10,11,'1번 엔진',()=>eng(0),[-8,2]),
   {x:-W,f:1*L,n:'좌측 날개',fn:()=>wing(0),look:[-8*k,-1]},{x:-W,f:-12*L,n:'좌측 주 기어·브레이크',fn:()=>st.gt?['ok','타이어·브레이크 마모 한도 이내']:['bad','기어 이상'],look:[-4*k,-3*L]},
   pt(-9,-26,null),pt(0,-27,'꼬리 날개·APU 배기구',()=>st.tail?['ok','수평·수직 안정판 정상']:['bad','꼬리 파손'],[0,-17]),pt(8,-24,'객실문·화물칸·서비스 패널',()=>{const o=[ACD.cargo&&'화물칸',ACD.cater&&'후방 문(좌)',ACD.clean&&'후방 문(우)',ACD.waste&&'오수 패널',ACD.gpu&&'외부전원 패널',ACD.fuel&&'연료 패널'].filter(Boolean);return o.length?['warn','열림: '+o.join(', ')+' (작업 중)']:['ok','모두 닫힘·잠김']},[0,-10]),
   {x:W,f:-12*L,n:'우측 주 기어·브레이크',fn:()=>st.gt?['ok','타이어·브레이크 정상, 유압 누설 없음']:['bad','기어 이상'],look:[4*k,-3*L]},{x:W,f:1*L,n:'우측 날개',fn:()=>wing(1),look:[8*k,-1]},
   pt(12,14,'2번 엔진 (거리 유지)',()=>eng(1),[8,2]),pt(5,19,null)];
  const s=IN.path[0];IN.pos=[P2(s.x,s.f),P2(s.x+1.1,s.f+.6)];IN.trail=[IN.pos[0].clone()];crew().forEach((w,i)=>{w.position.copy(IN.pos[i]);w.visible=true});toast('점검원 2명이 외부 점검을 시작해요','g')};
 // 차량을 만나면 바깥으로 비켜 걷는다
 const dodge=p=>{for(const g of VEH){if(!g.visible)continue;const o=obb(g),dx=p.x-o.x,dz=p.z-o.z,a=dx*o.ax[0]+dz*o.ax[1],b=dx*o.az[0]+dz*o.az[1],ex=o.hx+.7,ez=o.hz+.7;if(Math.abs(a)<ex&&Math.abs(b)<ez){if(ex-Math.abs(a)<ez-Math.abs(b)){const d=(Math.sign(a)||1)*ex-a;p.x+=o.ax[0]*d;p.z+=o.ax[1]*d}else{const d=(Math.sign(b)||1)*ez-b;p.x+=o.az[0]*d;p.z+=o.az[1]*d}}}return p};
 const report=()=>{const bad=IN.res.filter(r=>r[1]=='bad').length,wn=IN.res.filter(r=>r[1]=='warn').length,extra=[['연료',st.fsys&&st.fuel<FMAX*.2?'warn':'ok',st.fsys?Math.round(st.fuel/FMAX*100)+'%':'무한'],['오물통',TK.w>.7?'warn':'ok',Math.round(TK.w*100)+'%']];
  const old=$('insR');if(old)old.remove();const d=document.createElement('div');d.id='insR';d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(92vw,440px);max-height:78vh;overflow:auto;background:#10171df2;color:#fff;border:1px solid #ffffff35;border-radius:14px;padding:14px;font-size:13px;line-height:1.45';
  const h=document.createElement('b');h.style.fontSize='16px';h.textContent='외부 점검 결과 — '+(bad?'결함 '+bad+'건 (운항 불가)':wn?'주의 '+wn+'건':'이상 없음 (운항 가능)');d.appendChild(h);
  for(const[n,c,t]of IN.res.concat(extra)){const r=document.createElement('div');r.style.cssText='padding:5px 0;border-bottom:1px solid #ffffff18';r.textContent=(c=='ok'?'✅ ':c=='warn'?'⚠️ ':'❌ ')+n+' — '+t;d.appendChild(r)}
  const b=document.createElement('button');b.textContent='닫기';b.style.cssText='margin-top:10px;width:100%;justify-content:center';b.onclick=()=>d.remove();d.appendChild(b);document.body.appendChild(d)};
 window.inspTick=dt=>{if(IN.ph<0)return;if(st.pb||st.v.length()>2){off();return toast('기체가 움직여서 점검을 중단했어요','w')}const W2=crew();
  if(IN.ph==0){const c=IN.path[IN.i],T=P2(c.x,c.f),p=IN.pos[0];
   if(IN.t>0){IN.t-=dt;const l=P2(c.look[0],c.look[1]);W2.forEach((w,i)=>{face(w,l.x-w.position.x,l.z-w.position.z);w.userData.p.reach=i&&IN.t<1.7&&IN.t>.7?.55:0});
    if(IN.t<=0){W2.forEach(w=>w.userData.p.reach=0);IN.i++}}
   else{const dx=T.x-p.x,dz=T.z-p.z,d=Math.hypot(dx,dz),m=Math.min(d,2.7*dt);if(d>.01){p.x+=dx/d*m;p.z+=dz/d*m}IN.st=(IN.st||0)+dt;
    if(d<.6||IN.st>25){IN.st=0;if(c.n){const r=c.fn();IN.res.push([c.n,r[0],r[1]]);toast('점검 '+c.n+': '+r[1],r[0]=='ok'?'g':'w');IN.t=2.4}else IN.i++}}
   if(IN.i>=IN.path.length){IN.ph=1;IN.t=0;report()}
   const v=dodge(p.clone()),last=IN.trail[IN.trail.length-1];if(last.distanceTo(v)>.15){IN.trail.push(v.clone());if(IN.trail.length>12)IN.trail.shift()}
   const a=W2[0],b=W2[1],mv=(w,to)=>{const dx=to.x-w.position.x,dz=to.z-w.position.z,d=Math.hypot(dx,dz);if(d>.03){const m=Math.min(d,3.4*dt);w.position.x+=dx/d*m;w.position.z+=dz/d*m;if(IN.t<=0)face(w,dx,dz)}w.position.y=gnd()};
   mv(a,v);mv(b,dodge(IN.trail[0].clone().addScaledVector(IN.R,.5)))}
  else{IN.t+=dt;if(IN.t>4)off()}};
 const q=document.getElementById('fsp'),tb=$('tb');
 for(const par of[q,tb])if(par){const b=document.createElement('button');b.textContent=par===q?'외부 점검 (점검원 2명)':'점검';b.title='외부 점검';b.onclick=()=>{snd.init();window.inspCall()};par.appendChild(b)}
}

// --- 모든 연결 해제 ---
window.disAll=()=>{let n=0;
 if(FO){if(FO.ph==5){FO.ph=3;FO.t=0;n=1}else if(FO.ph<3){foAbort('연료 보급을 중단했어요');n=1}}
 if(CLN.ph==5){CLN.ph=4;CLN.t=0;n=1}
 if(GPS.ph==0){gpuClear();n=1}else if(GPS.ph==1||GPS.ph==2){GPS.ph=3;GPS.t=0;n=1}
 if(window.SVX)for(const q of[SVX.cat,SVX.bag]){if(q.ph==1||q.ph==3){q.ph=2;q.t=0;n=1}else if(q.ph==0){q.ph=-1;q.G.visible=false;n=1;if(q===SVX.bag)window.svxHideTrain()}}
 if(n)toast('모든 연결 해제 — 연료차 · GPU · 케이터링 · 수하물 철수','g');else toast('분리할 장비가 없어요')};
// --- UI: 연료 패널에 조업 항목 추가 + 툴바 버튼 ---
{const sty=document.createElement('style');sty.textContent=Object.entries({plug:'M9 3v5M15 3v5M7 8h10v4a5 5 0 01-10 0zM12 17v4',unplug:'M4 4l16 16M9 3v4M15 3v3M7 8h6M17 11v1a5 5 0 01-7 4.5M12 17v4'}).map(([k,d])=>`[data-ic="${k}"]{--m:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`)}")}`).join('\n');document.head.appendChild(sty);
 const q=document.getElementById('fsp'),tb=$('tb');
 if(q){q.querySelector('b').textContent='연료 · 지상 조업';const sg=el('small','',q),sc=el('small','',q),st2=el('small','',q),b1=el('button','',q),b2=el('button','',q);b1.dataset.ic='plug';b2.dataset.ic='unplug';b1.textContent='GPU 트럭 호출';b2.textContent='모든 연결 해제';
  b1.onclick=()=>{snd.init();window.gpuCall()};b2.onclick=()=>{snd.init();window.disAll()};
  setInterval(()=>{if(!st||!q.classList.contains('o'))return;const gs=['접근 중','케이블 연결 중','전원 공급 중 (APU 불필요)','분리 중','복귀 중'][GPS.ph];sg.textContent='GPU: '+(GPS.ph<0?'없음':gs)+(FO?' · 연료차: '+['접근 중','호스 연결 중','보급 중','분리 중','복귀 중','연결 유지'][FO.ph]:'');
   sc.textContent='청소팀: '+(CLN.ph<0?'대기':['도착 중','객실 진입','청소 중','퇴장','철수','연결 유지'][CLN.ph]);st2.textContent='오물통 '+Math.round(TK.w*100)+'% · 쓰레기 '+Math.round(TK.t*100)+'% · 급수 '+Math.round(TK.wa*100)+'%';
   b1.textContent=GPS.ph<0?'GPU 트럭 호출':GPS.ph==2?'GPU 전원 공급 중':'GPU 작업 중';b1.disabled=GPS.ph>=0;b2.disabled=!FO&&GPS.ph<0&&CLN.ph!=5&&!(window.SVX&&(SVX.cat.ph==3||SVX.bag.ph==3))},500)}
 if(tb){const b=document.createElement('button');b.textContent='연결 해제';b.dataset.ic='unplug';b.title='연료차·GPU 등 모든 연결 해제';b.onclick=()=>window.disAll();tb.appendChild(b);
  const g=document.createElement('button');g.textContent='GPU';g.dataset.ic='plug';g.title='GPU 전원차 호출 (APU 대신 외부전원)';g.onclick=()=>window.gpuCall();tb.appendChild(g)}}

// --- 케이터링 · 수하물 정식 서비스 (실제 문 위치에 맞춰 접속) ---
{const V=VK,B=V.box,C=V.cyl,pn=V.paint;
 const SV=window.SVX={cat:{ph:-1,u:0},bag:{ph:-1,u:0}},CTG=new THREE.Group(),CTL=new THREE.Group(),BGG=new THREE.Group(),BTR=new THREE.Group(),BELT=new THREE.Group(),SCS=new THREE.Group(),LG=[];
 // 케이터링 하이로더: 앞(-Z)=동체 쪽, 운전실 위로 접속 플랫폼
 V.chassis(CTG,2.4,-3.2,3.8,.78);V.cab(CTG,2.3,-3.7,-1.9,.95,1.4,0xf1f5f9);
 for(const z of[-2.8,1.7,2.95])for(const x of[-1.08,1.08])V.wheel(CTG,x,z,.48,.34);
 for(const x of[-1.25,1.25]){for(const z of[-1.4,.4]){B(CTG,.5,.1,.14,V.dk,x*1.1,.72,z);C(CTG,.06,.62,V.chr,x*1.28,.36,z);C(CTG,.2,.07,V.dk,x*1.28,.05,z)}}
 {const bz=1.2,L=4.9;B(CTL,2.45,2.15,L,pn(0xe9edf0),0,3.68,bz);B(CTL,2.52,.16,L+.06,V.dk,0,2.56,bz);B(CTL,2.5,.08,L+.04,V.chr,0,4.78,bz);
  for(const s of[-1,1]){for(let z=-1.1;z<=3.6;z+=.52)B(CTL,.02,2.05,.03,V.chr,s*1.232,3.68,z);B(CTL,.02,.36,L,pn(0x1d4ed8),s*1.24,3.1,bz);for(const z of[-1.15,3.55])for(const y of[2.75,4.6])B(CTL,.05,.1,.16,s<0?V.hl:V.dk,s*1.245,y,z)}
  V.sides(CTL,'SKY CATERING','#1d4ed8',3.4,.8,1.256,4.0,bz);
  B(CTL,1.4,1.75,.03,V.dk,0,3.53,-1.27);for(let i=0;i<9;i++)B(CTL,1.36,.02,.02,V.chr,0,2.75+i*.19,-1.29);
  // 앞 접속 플랫폼 (z -1.25 → -4.6) + 완충 범퍼 + 난간 + 접이식 차양
  B(CTL,1.9,.12,3.35,V.chr,0,2.58,-2.93);B(CTL,1.94,.12,.14,V.hz,0,2.52,-4.55);B(CTL,1.5,.1,.12,V.rub,0,2.6,-4.63);
  for(const s of[-1,1]){V.rail(CTL,[[s*.92,-1.3],[s*.92,-2.4],[s*.92,-3.5],[s*.92,-4.45]],2.64,1.05);V.rod(CTL,[s*.9,2.5,-4.2],[s*.9,2.2,-1.3],.045,V.dk)}
  B(CTL,2.0,.07,1.2,pn(0x1d4ed8),0,4.66,-1.85);
  // 기내식 카트
  const cart=(x,z)=>{const y0=2.64;B(CTL,.3,.84,.8,V.chr,x,y0+.52,z);B(CTL,.32,.05,.82,V.dk,x,y0+.1,z);for(const sx of[-1,1])for(const sz of[-1,1])C(CTL,.045,.04,V.dk,x+sx*.1,y0+.045,z+sz*.33,'x',10);B(CTL,.322,.03,.82,pn(0x1d4ed8),x,y0+.98,z);
   for(const s of[-1,1]){for(const yy of[.38,.77])B(CTL,.012,.34,.74,V.dk,x+s*.155,y0+yy,z);for(const q of[-.3,.3])B(CTL,.02,.05,.06,V.hl,x+s*.158,y0+.58,z+q)}
   B(CTL,.36,.03,.03,V.chr,x,y0+.92,z+.44);for(const sx of[-1,1])B(CTL,.03,.2,.03,V.chr,x+sx*.16,y0+.84,z+.44)};
  const mv=[];for(const x of[-.55,.55]){const n=CTL.children.length;cart(x,-1.75);mv.push(CTL.children.slice(n))}CTL.userData.mv=mv}
 // 시저 리프트
 for(const s of[-1,1])for(const d of[-1,1]){const o=B(SCS,.09,.12,1,V.chr,s*.8,0,1.2);o.userData.d=d}
 const hyd=[-1,1].map(s=>C(SCS,.07,1,V.chr,s*.35,0,1.2));CTG.add(SCS,CTL);
 const lift=h=>{CTL.position.y=h;const y0=.92,y1=2.5+h,dy=y1-y0,L=3.6,dz=Math.sqrt(Math.max(.1,L*L-dy*dy));for(const o of SCS.children){if(o.userData.d){o.position.y=(y0+y1)/2;o.scale.z=L;o.rotation.x=o.userData.d*Math.atan2(dy,dz)}}for(const o of hyd){o.position.y=(y0+y1)/2;o.scale.y=dy}};lift(0);
 // 벨트 로더 (수하물 컨베이어 차량): 앞(-Z) 벨트 끝이 화물칸 문턱에 닿음
 V.chassis(BGG,1.9,-1.9,2.5,.55);for(const z of[-1.35,1.7])for(const x of[-.92,.92])V.wheel(BGG,x,z,.39,.3);
 V.prof(BGG,[[-1.9,.66],[2.4,.66],[2.4,.82],[-1.9,.82]],1.7,pn(0xf59e0b),.04);
 {const k=new THREE.Group();k.position.x=-1.0;BGG.add(k);V.prof(k,[[.5,.8],[1.9,.8],[1.9,1.25],[.9,1.35],[.5,1.1]],.62,pn(0xf59e0b),.06);B(k,.45,.1,.42,V.rub,0,1.32,1.45);B(k,.45,.5,.1,V.rub,0,1.6,1.72);const w=C(k,.17,.035,V.dk,0,1.57,.95,'z',20);w.rotation.x=-.4;V.rail(k,[[-.3,.55],[-.3,1.9]],.85,.5);V.beacon(k,0,2.0,1.75);V.rod(k,[0,.8,1.75],[0,2.0,1.75],.025,V.dk)}
 const bm=new THREE.Group();BELT.add(bm);B(bm,1.0,.1,1,V.rub,0,0,-.5);B(bm,1.06,.12,1,V.dk,0,-.11,-.5);
 for(const s of[-1,1]){B(bm,.08,.2,1,pn(0xf59e0b),s*.58,0,-.5);B(bm,.02,.05,1,V.chr,s*.62,.12,-.5)}
 const rl=[];for(let i=0;i<22;i++)rl.push(B(BELT,.96,.025,.035,V.dk,0,.06,0));
 const ends=[0,1].map(i=>C(BELT,.1,1.04,V.chr,0,-.03,0,'x',16));
 BELT.position.set(0,1.05,3.2);BGG.add(BELT);const pist=[-1,1].map(s=>C(BGG,.065,1,V.chr,s*.4,1,-1));
 const COL=[0x7c2d12,0x1e3a8a,0x374151,0x9f1239,0x166534,0x111827,0xb45309];
 const bagM=(i)=>{const g=new THREE.Group(),w=.62+(i%3)*.08,h=.32+(i%2)*.1;V.prof(g,[[-.25,0],[.25,0],[.25,h],[-.25,h]],w,pn(COL[i%7]),.07);for(const x of[-w*.25,w*.25])B(g,.045,h+.012,.51,V.dk,x,h/2,0);const hd=V.add(g,new THREE.TorusGeometry(.09,.018,6,14,Math.PI),V.rub,0,h,0);B(g,.12,.01,.08,pn(0xf8fafc),.12,h+.008,.12);return g};
 for(let i=0;i<7;i++){const b=bagM(i);b.visible=false;BGG.add(b);LG.push(b)}
 // 수하물 트랙터 + 돌리 2대 (동체와 나란히)
 V.chassis(BTR,1.55,-5.6,-3.7,.55);V.cab(BTR,1.5,-5.6,-4.1,.72,1.25,0xf59e0b);for(const z of[-5.15,-4.05])for(const x of[-.74,.74])V.wheel(BTR,x,z,.35,.27);
 const stack=[];
 for(const z of[-1.6]){V.chassis(BTR,1.9,z-1.7,z+1.7,.55);B(BTR,2.05,.1,3.55,V.chr,0,.76,z);for(const dz of[-1.25,1.25])for(const x of[-.88,.88])V.wheel(BTR,x,z+dz,.3,.22);
  for(const x of[-.98,.98])for(const dz of[-1.72,0,1.72])B(BTR,.07,1.35,.07,V.dk,x,1.45,z+dz);B(BTR,2.1,.07,3.6,pn(0x334155),0,2.15,z);B(BTR,.04,1.25,3.45,pn(0x475569),.98,1.45,z);
  V.rod(BTR,[0,.55,z-1.72],[0,.55,z-2.35],.05,V.dk);
  for(let i=0;i<9;i++){const b=bagM(i+(z>0?3:0));b.position.set((i%2?.3:-.38),.82+((i/6)|0)*.44,z-1.1+(i%6>>1)*1.1);b.rotation.y=(i%3-1)*.09+Math.PI/2;BTR.add(b);stack.push(b)}}
 CTG.visible=BGG.visible=BTR.visible=false;S.add(CTG,BGG,BTR);VEH.push(CTG,BGG,BTR);SV.cat.G=CTG;SV.bag.G=BGG;
 const setBelt=(rise,len)=>{const dy=.12+(rise-.12)*1,L=Math.hypot(6.8,dy);BELT.rotation.x=Math.atan2(dy,6.8);bm.scale.z=L;ends[0].position.z=0;ends[1].position.z=-L;
  const t=SV.bag.ph==1?performance.now()*.0004:0;rl.forEach((r,i)=>r.position.z=-L*((i/22+t)%1));
  for(const p of pist){const top=1.05+dy*(4.2/6.8)-.18,h=Math.max(.15,top-.75);p.position.y=.75+h/2;p.scale.y=h}return L};
 const HW=mkPerson({vest:0xf59e0b,helmet:0xffffff});
 const CW=[0,1].map(i=>mkPerson({vest:0x1d4ed8,helmet:0xffffff,shirt:0xf1f5f9}));
 const catCrew=(i,z,q)=>{const w=CW[i];if(q>=.99)return;CTG.updateMatrixWorld(true);w.position.copy(CTG.localToWorld(new V3(i?.55:-.55,2.64+CTL.position.y,z+.95)));const d=new V3(0,0,-1).transformDirection(CTG.matrixWorld);face(w,d.x,d.z);w.userData.p.reach=.5;w.visible=true};
 HW.visible=false;CW.forEach(w=>w.visible=false);window.svxClear=()=>{for(const q of[SV.cat,SV.bag]){q.ph=-1;q.u=0;q.fl=q.re=0;CW.forEach(w=>w.visible=false);HW.visible=false;if(q.G)q.G.visible=false}BTR.visible=false;ACD.cargo=ACD.cater=0;lift(0)};
 window.bagBooked=()=>{const s=SV.bag;if(s.ph==3&&s.fl){s.fl=0;s.re=1;s.ph=2;s.t=0;s.nt=0;toast('예약 확인 — 수하물 차량이 연결을 풀고 집하장에서 짐을 싣고 와요','g')}};window.svxHideTrain=()=>{BTR.visible=false};
 const call=(s,name,kind,base,bigB,per,Dn)=>{
  if(!st||st.dead||st.air||st.ej)return;
  if(s.ph>=0)return toast(name+'가 이미 작업 중이에요','w');
  if(st.pb)return toast('푸시백 중에는 부를 수 없어요','w');
  const p=P.position,z=st.gate?null:FZ.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r);
  if(!st.gate&&!(z&&st.v.length()<6))return toast('게이트 정지선 안이나 연료 구역에서만 '+name+'를 부를 수 있어요','w');
  const i=st.gate?st.gate.i:z.i,k=ts(),big=apD(i).big?1:0,pax=st.pax||0,fee=CFG.free?0:Math.round((big?bigB:base)+pax*per),el=gnd(),R=new V3(1,0,0).applyQuaternion(P.quaternion),F=new V3(0,0,-1).applyQuaternion(P.quaternion);R.y=F.y=0;R.normalize();F.normalize();
  const d=kind=='cat'?AC_CT:AC_CG,door=acWorld((d.z0+d.z1)/2,d.a1,.04),tip=kind=='cat'?4.68:3.6;
  // 문 바깥쪽에서 동체를 향해 직각으로 접근
  const sp=new V3(door.x-R.x*tip*k,0,door.z-R.z*tip*k);if(kind=='cat'){const mx=acWorld((d.z0+d.z1)/2,1.5708,.04),off=(mx.x-door.x)*R.x+(mx.z-door.z)*R.z;sp.addScaledVector(R,Math.min(0,off))}
  let s0=sp.clone().addScaledVector(R,-20).addScaledVector(F,-16);const _n=stnNear(kind=='cat'?'cater':'depot',sp);if(_n)s0=new V3(_n.x,0,_n.z);const c0=sp.clone().addScaledVector(R,-13);
  Object.assign(s,{ph:0,t:0,u:0,fee,el,sill:(door.y-el)/k,D:Math.max(12,Math.min(24,Dn+pax/18)),sn:0,m:0,k,R,F,pl:{sp,s0,c0},dur:Math.max(7,Math.hypot(s0.x-sp.x,s0.z-sp.z)/9),fl:(kind=='bag'&&CFG.free)?1:0,ld:0,re:0,w:0});s.G.scale.setScalar(k);
  if(kind=='bag'){const tail=sp.clone().addScaledVector(R,-3.2*k),o=tail.clone().addScaledVector(R,-3.6*k).addScaledVector(F,-2.7*k);s.tr={sp:o,s0:_n?s0.clone().addScaledVector(F,-9):o.clone().addScaledVector(F,-34).addScaledVector(R,-9),c0:o.clone().addScaledVector(F,-15)};BTR.scale.setScalar(k)}
  if(fee){MONEY-=fee;LED.svc+=fee;sv()}
  toast(name+' 호출'+(fee?' · 서비스비 -$'+fee.toLocaleString()+(pax?' (승객 '+pax+'명 기준)':''):' · 무료')+' (잔액 $'+MONEY.toLocaleString()+')','g')};
 window.catCall=()=>call(SV.cat,'케이터링 트럭','cat',140,300,9,13);
 window.bagCall=()=>call(SV.bag,'수하물 차량','bag',90,220,5,13);
 const sm=x=>x*x*(3-2*x),tc=(s,m,msg)=>{if(!(s.m&m)){s.m|=m;toast(msg,'g')}};
 const drive=(G,pl,el,e,rv)=>{foBez(FV1,pl.s0,pl.c0,pl.sp,e);G.visible=true;G.position.set(FV1.x,el,FV1.z);G.rotation.y=Math.atan2(-FTX,-FTZ)+(rv?Math.PI:0)};
 const tick=(s,dt,kind,work)=>{const ak=kind=='cat'?'cater':'cargo';if(s.ph<0){return}s.t+=dt;if(!st.gate&&s.ph!=2){st.v.x=st.v.z=0}
  if(s.ph==0){const a=Math.min(1,s.t/s.dur);drive(s.G,s.pl,s.el,sm(a));let h=vehGuard(s.G,dt);if(kind=='bag'){drive(BTR,s.tr,s.el,sm(a));h=vehGuard(BTR,dt)||h}if(h)s.t-=dt;else if(a>=1){s.ph=1;s.t=0;s.w=s.ld?s.D*.5:0}}
  else if(s.ph==1){ACD[ak]=1;if(s.t>2)s.u=Math.min(1,s.u+dt/2.5);if(s.u>=1&&s.fl){s.ph=3;s.t=0;s.nt=0;toast('자유 비행 · 수하물 차량은 연결만 해 둬요 (하역·탑재 생략) — 예약하면 집하장에서 짐을 싣고 와요','g')}else if(s.u>=1){s.w=(s.w||0)+dt;const q=Math.min(1,s.w/s.D);work(s,q);if(q>=1){s.ph=3;s.t=0;s.nt=0}}}
  else if(s.ph==3){ACD[ak]=1;if(st.thr>.3&&(s.nt=(s.nt||0)-dt)<0){s.nt=4;toast((kind=='cat'?'케이터링 트럭':'수하물 차량')+'이 연결돼 있어요 — "모든 연결 해제"를 먼저 누르세요','w')}}
  else if(s.ph==4){ACD[ak]=0;if(s.t>12){s.ph=0;s.t=0;s.sn=0;s.ld=1;toast('수하물 적재 완료 — 항공기로 되돌아가요','g')}}
  else{if(s.u>0){s.u=Math.max(0,s.u-dt/2.5);s.t=0}else{ACD[ak]=0;const t2=s.t-2,a=cl(t2/s.dur,0,1);let h=false;if(t2>0){drive(s.G,s.pl,s.el,1-sm(a),1);h=vehGuard(s.G,dt);if(kind=='bag'){drive(BTR,s.tr,s.el,1-sm(a),1);h=vehGuard(BTR,dt)||h}}if(h)s.t-=dt;else if(a>=1){if(s.re){s.re=0;s.ph=4;s.t=0;s.w=0;s.m=0;toast('수하물 집하장 도착 — 짐을 싣는 중','g')}else{s.ph=-1;s.w=0;s.G.visible=false;if(kind=='bag')BTR.visible=false}}}}
  if(s.ph==0)s.w=0};
 const catWork=q=>{CTG.updateMatrixWorld(true);CTL.userData.mv.forEach((g,i)=>{const w=CW[i],lane=i?.55:-.55,t0=.06+i*.07,E=.22,Dw=.3,X=.26,t=q-t0,ZP0=-1.35,ZP1=-5.45;
 let zp=ZP0,turn=0,ex=0;if(t>=0&&t<E)zp=ZP0+(ZP1-ZP0)*sm(t/E);else if(t>=E&&t<E+Dw){zp=ZP1;turn=0}else if(t>=E+Dw&&t<E+Dw+X){const u2=(t-E-Dw)/X,tt=.28;ex=1;if(u2<tt){zp=-5.1;turn=sm(u2/tt)}else{zp=-5.1+(ZP0+5.1)*sm((u2-tt)/(1-tt));turn=1}}else if(t>=E+Dw+X){turn=1;ex=1}
 const inside=t>=E&&t<E+Dw,zc=zp-.95,ln=z=>lane*(1-sm(cl((-z-3.3)/1,0,1))),xc=ln(zc),xp=ln(zp),cv=!inside&&zc>-4.78;
 g.forEach(o=>{if(o.userData.z0==null){o.userData.z0=o.position.z;o.userData.x0=o.position.x}o.position.z=o.userData.z0+(zc+1.75);o.position.x=o.userData.x0+(xc-lane);o.visible=cv});
 if(q>=.99){w.visible=false;return}
 if(zp<-5.15||inside){w.visible=false;return}
 w.position.copy(CTG.localToWorld(new V3(xp,2.64+CTL.position.y,zp)));const ang=Math.PI*(ex?turn:0),d=new V3(Math.sin(ang),0,-Math.cos(ang)).transformDirection(CTG.matrixWorld);face(w,d.x,d.z);w.userData.p.reach=ex?.15:.5;w.visible=true})};
 window.svxTick=dt=>{const c=SV.cat,b=SV.bag;CW.forEach(w=>w.visible=false);HW.visible=false;
  tick(c,dt,'cat',(s,q)=>{catWork(q);
   if(q>.1)tc(s,1,'후방 문 개방 · 기내식 카트 교체 중');if(q>.55)tc(s,2,'음료 · 간식 · 식자재 보충 중');if(q>.9)tc(s,4,'케이터링 완료 · 연결 유지 — "모든 연결 해제"로 철수')});
  if(c.ph>=0)lift((c.sill-2.64)*sm(c.u));
  tick(b,dt,'bag',(s,q)=>{if(q>.05&&q<.5)tc(s,1,'수하물 하역 — 비행기 짐을 내려 차량에 실어요');if(q>.52)tc(s,2,'수하물 탑재 — 차량의 짐을 비행기에 실어요');if(q>.97)tc(s,4,'수하물 작업 완료 · 연결 유지 — "모든 연결 해제"로 철수')});
  if(b.ph>=0){const rise=b.sill-1.05-.06,L=setBelt(.12+(rise-.12)*sm(b.u),0),w=b.w||0,q=Math.min(1,w/b.D),on=b.ph==1&&b.u>=1,load=q>.5,ang=BELT.rotation.x;
   LG.forEach((o,i)=>{const u=(w*.2+i/7)%1,f=load?u:1-u;o.visible=on&&q<.99;o.position.set(0,1.12+Math.sin(ang)*L*f,3.2-Math.cos(ang)*L*f);o.rotation.x=ang;o.scale.setScalar(f>.96?Math.max(.05,(1-f)*25):1)});if(on&&q<.99){BGG.updateMatrixWorld(true);HW.position.copy(BELT.localToWorld(new V3(0,.05,-L-.7)));const d=new V3(0,0,-1).transformDirection(BELT.matrixWorld);face(HW,d.x,d.z);HW.userData.p.reach=.3+.3*Math.pow(Math.sin(w*2.2),2);HW.userData.p.work=1;HW.visible=true}
   const n=stack.length,have=b.ph==0?n:b.ph==1?(load?Math.round(n*(1-(q-.5)*2)):Math.round(n*q*2)):b.m&4?0:n;stack.forEach((o,i)=>o.visible=i<(b.ph==0?n*.6:b.ph==1&&!load?n*.6+n*.4*q*2:have))}
  V.roll(CTG);V.roll(BGG);V.roll(BTR)};
 const q=document.getElementById('fsp'),tb=$('tb');
 if(q){const sx=el('small','',q),b3=el('button','',q),b4=el('button','',q);b3.textContent='케이터링 트럭 호출';b4.textContent='수하물 차량 호출';
  b3.onclick=()=>{snd.init();window.catCall()};b4.onclick=()=>{snd.init();window.bagCall()};
  const nm=['접근 중','작업 중','철수 중','연결 유지','짐 싣는 중'];
  setInterval(()=>{if(!st||!q.classList.contains('o'))return;sx.textContent='케이터링: '+(SV.cat.ph<0?'대기':nm[SV.cat.ph])+' · 수하물: '+(SV.bag.ph<0?'대기':nm[SV.bag.ph]);
   b3.disabled=SV.cat.ph>=0;b4.disabled=SV.bag.ph>=0},500)}
 if(tb)for(const[t,f,h]of[['케이터링',()=>window.catCall(),'케이터링 트럭 호출 (기본료+승객당 요금)'],['수하물',()=>window.bagCall(),'수하물 차량 호출 (기본료+승객당 요금)']]){const b=document.createElement('button');b.textContent=t;b.title=h;b.onclick=f;tb.appendChild(b)}
}

// --- Flight Pad 앱: 지상조업 (연료차 · 터그 · GPU · 청소 · 케이터링 · 수하물) ---
{const SX=window.SVX,nm=['접근 중','작업 중','철수 중','연결 유지','짐 싣는 중'];
 const lab={fuel:()=>FO?['접근 중','호스 연결 중','보급 중','분리 중','복귀 중','연결 유지'][FO.ph]:'대기',tug:()=>st.pb?'푸시백 진행 중':'대기',gpu:()=>GPS.ph<0?'대기':['접근 중','케이블 연결 중','전원 공급 중','분리 중','복귀 중'][GPS.ph],cln:()=>CLN.ph<0?'대기':['도착 중','객실 진입','청소 중','퇴장','철수','연결 유지'][CLN.ph],insp:()=>INSP.ph==0?'점검 중':INSP.ph==1?'완료':'대기',cat:()=>SX.cat.ph<0?'대기':nm[SX.cat.ph],bag:()=>SX.bag.ph<0?'대기':nm[SX.bag.ph]},
  on={insp:()=>INSP.ph>=0,fuel:()=>!!FO,tug:()=>!!st.pb,gpu:()=>GPS.ph>=0,cln:()=>CLN.ph>=0,cat:()=>SX.cat.ph>=0,bag:()=>SX.bag.ph>=0},
  rel={insp:()=>false,cln:()=>CLN.ph==5,fuel:()=>!!FO,gpu:()=>GPS.ph>=0&&GPS.ph<3,cat:()=>SX.cat.ph==3,bag:()=>SX.bag.ph==3},
  btn={insp:()=>INSP.ph<0?'호출':'점검 중',fuel:()=>FO?(FO.ph==5?'연결 해제':'보급 취소'):'호출',tug:()=>'푸시백 호출',gpu:()=>GPS.ph<0?'호출':GPS.ph<3?'분리':'철수 중',cln:()=>CLN.ph<0?'호출':CLN.ph==5?'연결 해제':'작업 중',cat:()=>SX.cat.ph<0?'호출':SX.cat.ph==3?'연결 해제':'작업 중',bag:()=>SX.bag.ph<0?'호출':SX.bag.ph==3?'연결 해제':'작업 중'},
  off={insp:()=>INSP.ph>=0,tug:()=>!!st.pb,gpu:()=>GPS.ph>=3,cln:()=>CLN.ph>=0&&CLN.ph!=5,cat:()=>SX.cat.ph>=0&&SX.cat.ph!=3,bag:()=>SX.bag.ph>=0&&SX.bag.ph!=3},
  SVS=[['insp','🦺 외부 점검','점검원 2명 · 무료'],['fuel','⛽ 연료차','연료비 + 호출비'],['gpu','⚡ GPU 전원','$80 (대형 $150)'],['cln','🧹 청소팀','$160 (대형 $380) + 승객당 $2.2'],['cat','🍽 케이터링','$140 (대형 $300) + 승객당 $9'],['bag','🧳 수하물','$90 (대형 $220) + 승객당 $5']];
 window.gopsHtml=()=>{if(!st)return'<div class="cd">비행 시작 후 사용할 수 있어요.</div>';
  const p=P.position,z=st.gate?null:FZ.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r),
   loc=st.gate?'게이트 정지선 안':z?'연료 구역':'호출 불가 — 게이트 정지선이나 연료 구역에 서세요';
  let h='<div class="cd"><small>위치</small><b>'+loc+'</b><div class="ds">잔액 $'+Math.round(MONEY).toLocaleString()+' · 이번 서비스비 $'+Math.round(LED.svc||0).toLocaleString()+(CFG.free?' · 자유 비행은 무료':'')+'</div></div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">';
  for(const[k,n,pr]of SVS){const a=on[k](),r=rel[k]&&rel[k](),d=off[k]&&off[k]();
   h+='<div class="cd" style="margin:0"><b>'+n+'</b><small>'+pr+'</small><div class="stt">'+lab[k]()+'</div><button class="go'+(r?' cx':'')+'" data-g="'+k+'"'+(d?' disabled':'')+' style="margin-top:6px;padding:8px;font-size:13px">'+btn[k]()+'</button></div>'}
  h+='</div><div class="cd" style="margin-top:8px"><div class="sr"><span>충전 한도</span><button data-g="fl-">−</button><b>'+FLIM+'%</b><button data-g="fl+">＋</button></div></div>';
  h+='<button class="go cx" data-g="all">모든 연결 해제</button><div class="nt">호출은 게이트 정지선 안이나 연료 구역에서 가능하고, 케이터링·수하물·연료차·GPU는 연결 해제를 누를 때까지 붙어 있어요.</div>'+'<button class="go" data-g="tug"'+(st.pb?' disabled':'')+' style="margin-top:22px;padding:12px;background:linear-gradient(#c62828,#7f1d1d);border-color:#ff5a4a">🚜 터그차 호출 (푸시백) · $150 (대형 $350)</button><div class="nt">'+lab.tug()+' · 실수로 누르지 않게 맨 아래에 따로 뒀어요</div>';return h};
 const flSet=d=>{FLIM=Math.max(10,Math.min(100,FLIM+d));try{localStorage.setItem('sim_flim',FLIM)}catch(_){}if(FO&&FO.ph<3)FO.tg=Math.max(st.fuel,FMAX*FLIM/100)},
  act={insp:()=>window.inspCall(),fuel:()=>fsCall(),tug:()=>pbReq(),
   gpu:()=>{if(GPS.ph<0)window.gpuCall();else if(GPS.ph==0)gpuClear();else if(GPS.ph<3){GPS.ph=3;GPS.t=0;toast('GPU 분리','g')}},
   cln:()=>{if(CLN.ph==5){CLN.ph=4;CLN.t=0;toast('청소팀 철수','g');return}if(CLN.ph>=0)return;if(!st||!st.gate)return toast('게이트 정지선 안에서만 청소팀을 부를 수 있어요','w');if(st.bd>0||st.pb)return toast('승객 탑승/하차·푸시백이 끝난 뒤에 불러요','w');window.svcStart(100,st.gate.i)},
   cat:()=>{const q=SX.cat;if(q.ph==3){q.ph=2;q.t=0;toast('케이터링 철수','g')}else window.catCall()},
   bag:()=>{const q=SX.bag;if(q.ph==3){q.ph=2;q.t=0;toast('수하물 차량 철수','g')}else window.bagCall()},
   all:()=>window.disAll(),'fl-':()=>flSet(-10),'fl+':()=>flSet(10)};
 $('tab').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;snd.init();try{act[b.dataset.g]()}catch(x){toast('지금은 사용할 수 없어요','w')}setTimeout(tabRender,60)});
 setInterval(()=>{if(TAB.open&&TAB.pg=='gops')tabRender()},500);
}
}

// --- Flight Pad 앱: 공항 지도 (내 위치 · 지상조업 차량 · 요원 · 건물 · 게이트) ---
{let MZ=500;
 const VN=[['연료차','#fb923c'],['GPU 전원차','#facc15'],['청소 차량','#38bdf8'],['오수 차량','#2dd4bf'],['계단차','#a3e635'],['케이터링','#60a5fa'],['벨트로더','#f59e0b'],['수하물 트랙터','#f59e0b']];
 window.mapHtml=()=>'<div class="mp" style="display:flex;gap:8px;height:calc(min(450px,100vh - 24px - var(--sa) - var(--sb)) - 118px);overflow:hidden"><canvas id="gmap" width="640" height="640" style="height:100%;aspect-ratio:1;flex:none;border-radius:10px;background:#0b1118;touch-action:none"></canvas><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;overflow:hidden"><div class="cd" style="margin:0;padding:6px 8px"><div class="sr" style="margin:0;justify-content:space-between"><button data-m="z-">−</button><b id="gmz"></b><button data-m="z+">＋</button></div></div><div class="cd" id="gml" style="margin:0;padding:8px;flex:1;min-height:0;overflow:auto;font-size:12px"></div></div></div>';
 
 const SAT={c:document.createElement('canvas'),x:1e9,z:1e9,R:0,N:128,t:0};SAT.c.width=SAT.c.height=SAT.N;
 const clm=(v,a,b)=>Math.max(a,Math.min(b,v));
 function satBG(px,pz,R){const N=SAT.N,M=N+2,g=SAT.c.getContext('2d'),im=g.createImageData(N,N),d=im.data,H=new Float32Array(M*M),s=2*R/N;
  for(let j=0;j<M;j++)for(let i=0;i<M;i++)H[j*M+i]=terrain(px-R+(i-.5)*s,pz-R+(j-.5)*s);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=H[(j+1)*M+i+1],dx=(H[(j+1)*M+i+2]-H[(j+1)*M+i])/(2*s),dz=(H[(j+2)*M+i+1]-H[j*M+i+1])/(2*s),nz=(Math.sin(i*12.9898+j*78.233)*43758.5453%1+1)%1-.5;
   let r,gg,b,sh=clm(1-(dx+dz)*1.1,.6,1.4);const x=px-R+(i+.5)*s,z=pz-R+(j+.5)*s;
   if(h<=.05){const dp=clm(-h/8,0,1);r=30-18*dp;gg=95-45*dp;b=140-45*dp;sh=1}else if(h<1.2){r=214;gg=200;b=150}
   else if(cityD(x,z)<=0){r=125+nz*30;gg=123+nz*30;b=118+nz*30;if(((i>>1)+(j>>1))&1){r-=10;gg-=10;b-=10}}
   else if(h<40){r=70+nz*22;gg=104+nz*22;b=52+nz*14}else if(h<180){r=46+nz*16;gg=80+nz*16;b=44+nz*10}else if(h<380){r=100+nz*16;gg=95+nz*16;b=72+nz*12}else{r=132+nz*14;gg=126+nz*14;b=116+nz*14}
   const o=(j*N+i)*4;d[o]=clm(r*sh,0,255);d[o+1]=clm(gg*sh,0,255);d[o+2]=clm(b*sh,0,255);d[o+3]=255}
  g.putImageData(im,0,0);SAT.x=px;SAT.z=pz;SAT.R=R;SAT.t=performance.now()}
 // 지도 앱용 실제 탑뷰 렌더: 직교 카메라로 씬을 위에서 찍어 2D 위성사진처럼 사용
 const RM={rt:null,c:document.createElement('canvas'),x:1e9,z:1e9,E:0,t:0,N:640};RM.c.width=RM.c.height=RM.N;
 function realMap(p,range){const E=range*1.15,now=performance.now();
  if(Math.abs(RM.E-E)<E*.03&&Math.hypot(p.x-RM.x,p.z-RM.z)<E*.1&&now-RM.t<400)return RM.c;
  const N=RM.N,fog=S.fog,bg=S.background,oc=clouds&&clouds.visible,od=dome&&dome.visible,old=R.getRenderTarget(),sh=R.shadowMap.autoUpdate;
  try{if(!RM.rt){RM.rt=new THREE.WebGLRenderTarget(N,N);RM.rt.texture.encoding=THREE.sRGBEncoding;RM.buf=new Uint8Array(N*N*4);RM.cam=new THREE.OrthographicCamera(-1,1,1,-1,1,2600);RM.img=RM.c.getContext('2d').createImageData(N,N)}
   const cam=RM.cam;cam.left=-E;cam.right=E;cam.top=E;cam.bottom=-E;cam.up.set(0,0,-1);cam.position.set(p.x,1000,p.z);cam.lookAt(p.x,0,p.z);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   S.fog=null;S.background=new THREE.Color(0x0e2a44);if(clouds)clouds.visible=false;if(dome)dome.visible=false;R.shadowMap.autoUpdate=false;
   R.setRenderTarget(RM.rt);R.clear();R.render(S,cam);R.readRenderTargetPixels(RM.rt,0,0,N,N,RM.buf);
   const d=RM.img.data;for(let y=0;y<N;y++)d.set(RM.buf.subarray(y*N*4,(y+1)*N*4),(N-1-y)*N*4);RM.c.getContext('2d').putImageData(RM.img,0,0);
   RM.E=E;RM.x=p.x;RM.z=p.z;RM.t=now;return RM.c}
  catch(e){console.error(e);RM.fail=(RM.fail||0)+1;return null}
  finally{S.fog=fog;S.background=bg;if(clouds)clouds.visible=oc;if(dome)dome.visible=od;R.shadowMap.autoUpdate=sh;R.setRenderTarget(old)}}
 function drawSat(cv,range,mini){if(!st)return;obsScan();const g=cv.getContext('2d'),W=cv.width,p=P.position,k=W/2/range,X=x=>W/2+(x-p.x)*k,Y=z=>W/2+(z-p.z)*k,R=range*1.6,rm=(!mini&&range<=3500&&!(RM.fail>2))?realMap(p,range):null;
  if(!rm&&Math.abs(SAT.R-R)>R*.02||Math.abs(p.x-SAT.x)>R*.18||Math.abs(p.z-SAT.z)>R*.18||performance.now()-SAT.t>8000)satBG(p.x,p.z,R);
  g.save();g.clearRect(0,0,W,W);if(mini){g.beginPath();g.arc(W/2,W/2,W/2-2,0,7);g.clip()}
  g.imageSmoothingEnabled=true;if(rm)g.drawImage(rm,X(RM.x-RM.E),Y(RM.z-RM.E),2*RM.E*k,2*RM.E*k);else g.drawImage(SAT.c,X(SAT.x-SAT.R),Y(SAT.z-SAT.R),2*SAT.R*k,2*SAT.R*k);
  if(!rm){
  if(range<4500){g.strokeStyle='#5b5f66';g.lineCap='round';for(const r of ROADS){g.lineWidth=Math.max(1,(r.w||8)*k);g.beginPath();let mv=1;for(const q of r){const x=X(q[0]),y=Y(q[1]);if(x<-50||y<-50||x>W+50||y>W+50){mv=1;continue}if(mv){g.moveTo(x,y);mv=0}else g.lineTo(x,y)}g.stroke()}}
  g.fillStyle='rgba(150,152,156,.88)';for(const rw of RW){const u0=-60,u1=860+(rw.xr||0),xa=rw.x+rw.ts*u0,xb=rw.x+rw.ts*u1;g.fillRect(X(Math.min(xa,xb)),Y(rw.z-rw.len/2-60),Math.abs(xb-xa)*k,(rw.len+120)*k)}
  g.fillStyle='#34373c';for(const rw of RWA){g.fillRect(X(rw.x-rw.w/2),Y(rw.z-rw.len/2),rw.w*k,rw.len*k);if(k*rw.len>40){g.strokeStyle='#e5e7eb';g.lineWidth=Math.max(1,1.2*k);g.setLineDash([Math.max(3,18*k),Math.max(3,18*k)]);g.beginPath();g.moveTo(X(rw.x),Y(rw.z-rw.len/2));g.lineTo(X(rw.x),Y(rw.z+rw.len/2));g.stroke();g.setLineDash([])}}
  for(const a of ARW){g.save();g.translate(X(a.x),Y(a.z));g.rotate(-Math.atan2(a.sh,a.ch));g.fillStyle='#34373c';g.fillRect(-a.w/2*k,-a.len/2*k,a.w*k,a.len*k);g.restore()}
  for(const o of OBS){const x=X(o.x-o.hx),y=Y(o.z-o.hz),w=o.hx*2*k,h=o.hz*2*k;if(x>W||y>W||x+w<0||y+h<0)continue;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+2,y+2,w,h);g.fillStyle='#b9bec4';g.fillRect(x,y,w,h);g.strokeStyle='#7d838a';g.lineWidth=1;g.strokeRect(x,y,w,h)}
  }
  if(range<1500){g.fillStyle='#38bdf8';for(const q of GS){const x=X(q.x),y=Y(q.z);if(x<0||y<0||x>W||y>W)continue;g.beginPath();g.arc(x,y,3,0,7);g.fill()}g.strokeStyle='#fb923c';g.lineWidth=2;for(const q of FZ){g.beginPath();g.arc(X(q.x),Y(q.z),Math.max(4,q.r*k),0,7);g.stroke()}}
  const L=[],dot=(o,c,n,sz)=>{const x=X(o.position.x),y=Y(o.position.z);g.save();g.translate(x,y);g.rotate(-o.rotation.y);g.fillStyle=c;g.fillRect(-sz/2,-sz,sz,sz*2);g.restore();if(!mini&&n){g.fillStyle=c;g.font='bold 18px sans-serif';g.textAlign='center';g.fillText(n,x,y-sz-3)}L.push([n,Math.hypot(o.position.x-p.x,o.position.z-p.z),c])};
  VEH.forEach((v,i)=>{if(v.visible&&VN[i])dot(v,VN[i][1],VN[i][0],5)});if(TUGO&&TUGO.visible)dot(TUGO,'#f87171','터그',5);
  if(window.CRTS_)window.CRTS_.forEach(k2=>{if(k2.g.visible)dot(k2.g,'#fbbf24','',3)});FFT.forEach(v=>{if(v.visible)dot(v,'#ef4444','소방차',6)});
  g.fillStyle='#fde68a';for(const w of PPL){if(w.visible){g.beginPath();g.arc(X(w.position.x),Y(w.position.z),2,0,7);g.fill()}}
  if(WF.i>0&&st.dead){g.fillStyle='rgba(255,90,20,.9)';g.beginPath();g.arc(X(deathPos.x),Y(deathPos.z),6,0,7);g.fill()}
  const F=new V3(0,0,-1).applyQuaternion(P.quaternion),a=Math.atan2(F.x,-F.z);g.save();g.translate(W/2,W/2);g.rotate(a);g.fillStyle='#ef4444';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.fill();g.stroke();g.restore();
  g.fillStyle='#fff';g.font='bold '+(mini?14:20)+'px sans-serif';g.textAlign='center';g.fillText('N',W/2,mini?16:24);g.restore();
  if(mini){g.strokeStyle='#e2e8f0';g.lineWidth=3;g.beginPath();g.arc(W/2,W/2,W/2-2,0,7);g.stroke()}return L}
 let LDt=0;
 function mapBusy(cv,txt,pr,full){const g=cv.getContext('2d'),W=cv.width,h=full?W:110,y=full?0:W-h,cy=full?W/2:y+h/2,a=performance.now()*.006;g.save();g.fillStyle=full?'#0b1118':'rgba(8,14,22,.82)';g.fillRect(0,y,W,h);
  const sx=full?W/2:60,sy=full?cy-50:cy;g.lineWidth=7;g.lineCap='round';g.strokeStyle='#ffffff22';g.beginPath();g.arc(sx,sy,24,0,7);g.stroke();g.strokeStyle='#38bdf8';g.beginPath();g.arc(sx,sy,24,a,a+1.8);g.stroke();
  g.fillStyle='#fff';g.font='bold 28px sans-serif';g.textBaseline='middle';g.textAlign=full?'center':'left';g.fillText(txt+(pr==null?'':' '+pr+'%'),full?W/2:108,full?cy+18:cy-(pr==null?0:12));
  if(pr!=null){const bx=full?W*.2:108,bw=full?W*.6:W-140,by=full?cy+52:cy+20;g.fillStyle='#ffffff25';g.fillRect(bx,by,bw,9);g.fillStyle='#38bdf8';g.fillRect(bx,by,bw*pr/100,9)}g.restore()}
 function mapLeft(){const R=Math.min(MZ,3500)*1.3+CH;let n=0;const near=q=>{const dx=X0+(q.i+.5)*CH-P.position.x,dz=Z0+(q.j+.5)*CH-P.position.z;return dx*dx+dz*dz<R*R};for(const q of TQ)if(near(q))n++;if(TQc&&near(TQc))n++;return n}
 function drawMap(){const cv=$('gmap');if(!cv||!st)return;
  if(!cv.dataset.r){if(!cv.dataset.w){cv.dataset.w=1;LDt=0;setTimeout(()=>{cv.dataset.r=1;drawMap()},350);const spin=()=>{if(cv.dataset.r||!cv.isConnected)return;mapBusy(cv,'지도 로딩중…',null,1);requestAnimationFrame(spin)};spin()}return}
  const L=drawSat(cv,MZ,0)||[];const left=MZ<=3500?mapLeft():0;if(left){LDt=Math.max(LDt,left);mapBusy(cv,'지형 로딩중…',Math.min(99,Math.round((1-left/LDt)*100)),0)}else LDt=0;const rw=RW[apIx(P.position.x,P.position.z)];
  $('gmz').textContent='±'+Math.round(MZ)+' m';const el=$('gml');if(el)el.innerHTML='<small>내 위치</small><b>'+rw.sn+' 공항 · '+(st.gate?'게이트 '+st.gate.n:'게이트 밖')+'</b><div class="ds">'+(L.length?L.map(r=>'<span style="color:'+r[2]+'">■</span> '+(r[0]||'카트')+' — '+Math.round(r[1])+' m').join('<br>'):'호출된 지상조업 차량이 없어요')+'</div>'}
 $('tab').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;MZ=clm(b.dataset.m=='z+'?MZ*1.6:MZ/1.6,80,8000);drawMap()});
 const PTR=new Map();let pd=0;
 $('tab').addEventListener('wheel',e=>{if(e.target.id!='gmap')return;e.preventDefault();MZ=clm(MZ*(e.deltaY>0?1.2:1/1.2),80,8000);drawMap()},{passive:false});
 $('tab').addEventListener('pointerdown',e=>{if(e.target.id=='gmap'){if(e.isPrimary)PTR.clear();PTR.set(e.pointerId,e);pd=0}});
 $('tab').addEventListener('pointermove',e=>{if(!PTR.has(e.pointerId))return;PTR.set(e.pointerId,e);if(PTR.size==2){const[a,b]=[...PTR.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pd>0){MZ=clm(MZ*pd/d,80,8000);drawMap()}pd=d}});
 const pe=e=>{PTR.delete(e.pointerId);pd=0};$('tab').addEventListener('pointerup',pe);$('tab').addEventListener('pointercancel',pe);
 setInterval(()=>{if(TAB.open&&TAB.pg=='map')drawMap()},200)}
function sv(){try{localStorage.setItem('sim_save',JSON.stringify({v:1,m:MONEY,t:TOT,f:FMK.map(v=>+v.toFixed(3)),c:{dep:CFG.dep,dst:CFG.dst,free:CFG.free||CFG.fb?1:0,ring:CFG.ring,st:CFG.st,gate:CFG.gate,dgate:CFG.dgate}}))}catch(e){}$('tbmo').textContent=(MONEY<0?'−':'')+'$'+Math.abs(MONEY).toLocaleString();$('tbmo').style.color=MONEY<0?'#f87171':'';if(MONEY<0&&!NEG){NEG=1;toast('잔액 부족! 마이너스 $'+Math.abs(MONEY).toLocaleString(),'w')}else if(MONEY>=0)NEG=0}
function ld(){try{const d=JSON.parse(localStorage.getItem('sim_save')||'null');if(d){MONEY=Number.isFinite(d.m)?Math.round(d.m):0;TOT=d.t||[0,0];if(Array.isArray(d.f)&&d.f.length==FMK.length)d.f.forEach((v,i)=>FMK[i]=cl(+v||1,.7,1.45));Object.assign(CFG,d.c||{})}else{MONEY=1000000;sv()}}catch(e){}$('tbmo').textContent='$'+MONEY.toLocaleString()}
setInterval(()=>{for(let i=0;i<FMK.length;i++)FMK[i]=cl(FMK[i]*(1+(Math.random()-.5)*.16)+(1-FMK[i])*.05,.7,1.45)},30000);FMK.forEach((_,i)=>FMK[i]=.85+Math.random()*.4);
uiInit();setSky(0);let last=performance.now(),fr=0,acc=0;ld();reset(0);$('tbmo').onclick=()=>{sv();toast('진행 상황 저장됨 · 잔액 $'+MONEY.toLocaleString(),'g')};setInterval(sv,4000);addEventListener('pagehide',sv);document.addEventListener('visibilitychange',()=>{if(document.hidden)sv()});
function loop(t){requestAnimationFrame(loop);const raw=Math.min(.05,(t-last)/1000||.016);last=t;DPRtick(raw);const dt=slow?raw*.25:raw*ff;tPump(inMenu||loading?14:raw>.028?1:3.5);if(window.acTick)acTick(t);if((fr&3)==0)treeVis();if(!inMenu&&!loading&&(fr%90)==45)tFocus(P.position.x,P.position.z);
  if(inMenu){const rw=RW[0],a=t*.00004;camProj(55,1);if(SKT.real&&performance.now()-SKT.t>8000){SKT.t=performance.now();const dd=new Date();skyTime(dd.getHours()+dd.getMinutes()/60+dd.getSeconds()/3600)}GLM.uniforms.uA.value=NI;GLM.uniforms.uS.value=R.domElement.height/(2*Math.tan(C.fov*Math.PI/360));GLO.visible=NI>.02;GLD.visible=NI<.55;GLMD.uniforms.uA.value=Math.max(0,.65-NI);GLMD.uniforms.uS.value=GLM.uniforms.uS.value;C.up.set(0,1,0);C.position.set(rw.x+Math.sin(a)*620,rw.el+230,rw.z+500+Math.cos(a)*620);C.lookAt(rw.x,rw.el,rw.z+350);dome.position.copy(C.position);ocean.position.set(rw.x,-.04,rw.z);sunL.target.position.set(rw.x,rw.el,rw.z+500);sunL.position.copy(sunL.target.position).addScaledVector(SUND,1700);sunL.target.updateMatrixWorld();ocean.material.uniforms.t.value=TU.value=t*.001;carsTick(t*.001);if(!window.acOn)R.render(S,C);return}
 if(ap.on)THT=null;if(THT!==null&&!st.dead){const d=THT-st.thr,r=.25*dt;st.td=[0,0];if(Math.abs(d)<=r){st.thr=THT;THT=null}else st.thr+=Math.sign(d)*r}
 acc+=dt;while(acc>=1/120){if(!st.dead)step(1/120);acc-=1/120}
 for(const q of surf){const el=-cl(ctl.p+st.trim,-1,1)*.65,a=q.kind=='flap'?st.fp*.23:q.kind=='spoil'?-st.sp*.85-Math.max(0,q.side*ctl.r)*.45:q.kind=='ail'?-q.side*ctl.r*.45:q.kind=='rud'?-cl(ctl.y+(st.air?0:ctl.r*.7),-1,1)*.7:el;
  if(q.ax){q.h.quaternion.setFromAxisAngle(q.ax,a);if(q.kind=='flap')q.h.position.set(q.p.x,q.p.y-st.fp*.035,q.p.z+st.fp*.13)}else q.h.rotation.x=a}
 ltUpd(t);
 st.gd+=Math.sign(st.gt-st.gd)*Math.min(Math.abs(st.gt-st.gd),dt*GEAR_RATE);gearAnim(dt);gearG.visible=st.gd>.03&&!st.dead;
 if(gearG.children[0])gearG.children[0].rotation.y=(!st.air&&!st.dead)?-cl(ctl.y+ctl.r*.9,-1,1)*.6:0;
 {const on=!st.air&&!st.dead,br=on&&st.brake&&st.v.length()>3?.06:0,tr=on?cl(st.wy*st.v.length()*.012,-.08,.08):0;
  st.sus.forEach((w,i)=>{const goal=on?.12+(i==0?br:-br/2)+(i==1?tr:i==2?-tr:0):-.08;w.v+=((goal-w.x)*70-w.v*11)*dt;w.x=cl(w.x+w.v*dt,-.12,.38);if(on&&st.v.length()<.35){w.v=0;w.x+=(goal-w.x)*Math.min(1,dt*12)}gearG.children[i].position.y=-.95+w.x});
  const[n,l,r]=st.sus.map(w=>on?w.x-.12:0);mdl.position.y=-(n+l+r)*.6;mdl.rotation.set(-n*.06+(l+r)*.03,0,(r-l)*.09)}
 fx(dt);try{ffTick(dt)}catch(e){console.error(e)}mis(dt);gateTick(dt);if(window.TaxiGuide)try{TaxiGuide.frame()}catch(e){console.error(e)}fuelOps(dt);if(window.svcOps)svcOps(dt);camU(raw);
 if(!st.dead)for(const e of engO){if(e.dead)continue;const i=e.bank,run=!st.cut[i]&&ew(i),th=Math.max(0,(st.n1[i]-.2)/.8);e.fan.rotation.z+=st.n1[i]*40*dt;{const ag=st.n1[i]*40*dt,bl=cl((ag-.05)/.2,0,1);if(e.fm)e.fm.opacity=1-.82*bl;if(e.blur){e.blur.visible=bl>.01;e.blur.material.opacity=bl*.8;e.blur.rotation.z-=ag*.35}}e.flame.visible=run&&th>.12;if(e.flame.visible)e.flame.scale.set(.7+th*.5,.7+th*.5,.5+th*1.3+Math.random()*.15)}
 radars.forEach(r=>r.rotation.y+=dt*1.4);dome.userData.U.tm.value=t*.00001;dome.position.copy(C.position);ocean.position.set(P.position.x,-.04,P.position.z);ocean.material.uniforms.t.value=TU.value=performance.now()*.001;GLM.uniforms.uA.value=NI;GLM.uniforms.uS.value=R.domElement.height/(2*Math.tan(C.fov*Math.PI/360));GLO.visible=NI>.02;GLD.visible=NI<.55;GLMD.uniforms.uA.value=Math.max(0,.65-NI);GLMD.uniforms.uS.value=GLM.uniforms.uS.value;if(SKT.real&&performance.now()-SKT.t>8000){SKT.t=performance.now();const dd=new Date();skyTime(dd.getHours()+dd.getMinutes()/60+dd.getSeconds()/3600)}
 {const gh=Math.max(0,terrain(P.position.x,P.position.z)),a=Math.max(0,P.position.y-gh),sy=Math.max(.22,SUND.y),
  len=Math.min(a/sy,2200),hz=cl(280+len*.5,280,1100);
  T1.copy(P.position).addScaledVector(SUND,-len*.5);sunL.target.position.copy(T1);sunL.position.copy(T1).addScaledVector(SUND,1700);sunL.target.updateMatrixWorld();
  const sc=sunL.shadow.camera;if(Math.abs(sc.right-hz)>10){sc.left=-hz;sc.right=hz;sc.top=hz;sc.bottom=-hz;sc.updateProjectionMatrix()}
  const sx=P.position.x-SUND.x/sy*a,sz=P.position.z-SUND.z/sy*a,g2=Math.max(0,terrain(sx,sz));
  shadow.position.set(sx,g2+.15,sz);shadow.rotation.y=E.y;shadow.scale.setScalar(36+a*.03);
  shadow.material.opacity=st.dead?0:cl(1-a/450,0,1)*(a<120?.3+.7*a/120:1)*.5}
 if(++fr%2==0)hud();if(fr%12==0)ui();if(fr%3==0)papiTick();try{ckUpdate(raw,fr)}catch(e){ckErr(e)}carsTick(t*.001);ckRender();hudDraw()}
let inMenu=1;R.domElement.classList.add('gl');
let mBusy=0;
function menuPage(n,anim){const all=[...document.querySelectorAll('#menu [data-pg]')],cur=all.find(e=>!e.hidden),next=all.find(e=>e.dataset.pg==n),swap=()=>all.forEach(e=>e.hidden=e!==next);
 if(!anim||!cur||!cur.animate)return swap();if(mBusy||cur===next)return;mBusy=1;const d=n=='home'?-1:1,x=v=>'translateX('+v*d+'px)';
 const out=cur.animate([{opacity:1,transform:x(0)},{opacity:0,transform:x(-90)}],{duration:200,easing:'ease-in',fill:'forwards'});
 out.onfinish=()=>{swap();out.cancel();next.animate([{opacity:0,transform:x(90)},{opacity:1,transform:x(0)}],{duration:350,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>mBusy=0}}
function menuOpen(){ckGlareHide();inMenu=1;document.body.classList.add('inmenu');$('menu').hidden=false;$('msg').style.display='none';menuPage('home');if(window.speechSynthesis)speechSynthesis.cancel();snd.setMute(true)}
function menuStart(free){CFG.dep=+$(free?'mFree':'mDep').value;CFG.st=$(free?'mSt':'pSt').value;CFG.gate=+$(free?'mG':'pG').value||0;if(!free)CFG.dgate=+$('pG2').value||0;CFG.free=free;CFG.fb=0;if(!free){CFG.dst=+$('mDst').value;CFG.ring=+$('mRing').value}else CFG.dst=(CFG.dep+1)%RW.length;
 inMenu=0;document.body.classList.remove('inmenu');$('menu').hidden=true;snd.init();snd.setMute($('tbm').dataset.ic=='mute');acc=0;gyro.ready=false;reset(CFG.st=='air'?1:0);bkInit(free);if(free&&CFG.st=='rwy')toast('자유 비행 — B 브레이크 해제 → R 스로틀','g')}
['mFree','mDep','mDst'].forEach(id=>RW.forEach((r,i)=>$(id).add(new Option(r.name,i))));$('mDst').value=1;
$('mDep').onchange=()=>{if($('mDep').value==$('mDst').value)$('mDst').value=(+$('mDep').value+1)%RW.length};
$('mDst').onchange=()=>{if($('mDep').value==$('mDst').value)$('mDep').value=(+$('mDst').value+1)%RW.length};
document.querySelectorAll('#menu [data-go]').forEach(b=>b.onclick=()=>{const go=()=>menuPage(b.dataset.go,1);if(b.closest('[data-pg]').dataset.pg!='home'||!b.animate)return go();if(mBusy)return;mBusy=1;
 setTimeout(()=>{const f=document.createElement('span');f.className='fly';f.innerHTML='<i><svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="transform:rotate(90deg);vertical-align:-.12em"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg></i>';b.appendChild(f);
 f.animate([{transform:'translateX(-100%)'},{transform:'translateX(110%)'}],{duration:480,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>{f.remove();mBusy=0;go()}},500)});
const TIPS=['B로 브레이크를 풀고 R로 스로틀을 올리면 출발해요','약 145kt에서 S(↓)로 기수를 들면 이륙해요','이륙한 뒤에는 G로 기어를 올려요','착륙 전에는 G로 기어, V로 플랩을 내려요','P를 누르면 오토파일럿이 고도·방향·속도를 유지해요','C로 시점을 바꿀 수 있어요','자이로 버튼을 탭하면 켜고 끌 수 있고, 길게 누르면 중립 자세를 다시 잡아요','H를 누르면 조작 안내가 열려요'];
// ===== 가상 태블릿 (비행 예약 / 탑승권) =====
let BK=null;const TAB={pg:'home',open:0,sel:null};
const bkGates=i=>GS.filter(q=>q.i==i);
function bkOK(q){return!!BK&&!BK.on&&q.i==BK.dep&&(!BK.gt||q===BK.gt)}
function bkTarget(){if(!BK)return null;if(BK.gt)return BK.gt;let b=null,bd=1e18;const p=P.position;for(const q of bkGates(BK.dep)){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd){bd=d;b=q}}return b||RW[BK.dep]}
function bkMake(dep,dgi,tg,tgi){const dg=bkGates(dep),tgg=bkGates(tg);BK={dep,tg,gt:dg[dgi%(dg.length||1)]||null,tgg:tgg[tgi%(tgg.length||1)]||null,no:'FS'+(100+dep*10+tg*3),on:0}}
function bkInit(free){BK=null;if(free||!st)return;const dep=CFG.dep,tg=CFG.dst,g=CFG.st=='gate'?bkGates(dep)[CFG.gate|0]:null,L=bkGates(tg);bkMake(dep,0,tg,(CFG.dgate|0));BK.gt=g||null;if(st.pax){BK.on=1;st.dep=dep;st.tg=BK.tgg}}
function tabSelInit(){let best=0,bd=1e18;RW.forEach((r,i)=>{const d=Math.hypot(P.position.x-r.x,P.position.z-r.z);if(d<bd){bd=d;best=i}});TAB.sel={dep:best,dg:0,tg:(best+1)%RW.length,tgg:0}}
function tabAct(a){if(!TAB.sel)tabSelInit();const S=TAB.sel,n=RW.length,m=(v,d,l)=>((v+d)%l+l)%l;
 if(a=='cancel'){if(BK&&!BK.on){BK=null;toast('예약을 취소했어요')}}
 else if(a=='swap'){const t=S.dep;S.dep=S.tg;S.tg=t;S.dg=0;S.tgg=0}
 else if(a=='book'){if(BK)return toast('이미 예약이 있어요','w');if(st.pax)return toast('승객 탑승 중이에요','w');bkMake(S.dep,S.dg,S.tg,S.tgg);const g=BK.gt;window.bagBooked&&window.bagBooked();if(CFG.free){CFG.free=0;CFG.fb=1;CFG.dst=BK.tg;if(!st.pax)st.tgt=CFG.dst;routeSet()} // 자유 비행 중 즉석 승객: 임무로 전환, 하차 후 자유 비행 복귀
  toast('예약 완료 '+BK.no+' — '+RW[BK.dep].sn+(g?' 게이트 '+g.n:'')+'까지 직접 이동하세요 (순간이동 없음)','g')}
 else{const k=a.slice(0,-1),d=a.endsWith('+')?1:-1;if(k=='dep'){S.dep=m(S.dep,d,n);if(S.dep==S.tg)S.tg=m(S.tg,1,n);S.dg=0}else if(k=='dg')S.dg=m(S.dg,d,bkGates(S.dep).length||1);else if(k=='tg'){S.tg=m(S.tg,d,n);if(S.tg==S.dep)S.tg=m(S.tg,d,n);S.tgg=0}else if(k=='tgg')S.tgg=m(S.tgg,d,bkGates(S.tg).length||1)}
 tabRender()}
const tabKm=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km';
function tabNav(){if(!BK)return'';const p=P.position,o=BK.on?(BK.tgg||RW[BK.tg]):(bkTarget()||RW[BK.dep]),d=Math.hypot(p.x-o.x,p.z-o.z);let h='<div class="ds">'+(BK.on?'도착 게이트':'출발 게이트')+'까지 '+tabKm(d)+'</div>';
 if(BK.on){const A=RW[BK.dep],B=RW[BK.tg],t=Math.hypot(A.x-B.x,A.z-B.z)||1,r=Math.max(0,Math.min(100,Math.round((1-d/t)*100)));h+='<div class="pg"><i style="width:'+r+'%"></i></div>'}return h}
function tabRender(){const f=n=>Math.round(n).toLocaleString(),pg=TAB.pg,now=new Date(),gn=(i,k)=>{const L=bkGates(i);return L.length?L[k%L.length].n:'-'};
 if(!TAB.sel)tabSelInit();
 $('tabT').textContent=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');$('tabBk').style.visibility=pg=='home'?'hidden':'visible';
 $('tabH').textContent={home:'홈',book:'비행 예약',pass:'탑승권',gops:'지상조업',map:'공항 지도'}[pg];let h='';
 const est=(a,b)=>{const R=RW[a],T=RW[b],km=Math.hypot(R.x-T.x,R.z-T.z)/1000,px=Math.round((PXL+PXH)/2);return{km,px,fare:Math.round(px*(40+km*6)*(apD(a).fm+apD(b).fm)/2),fee:apD(b).fee}};
 const stat=()=>BK.on?'비행 중 — 도착 게이트에 접현하면 하차':'탑승 대기 — '+RW[BK.dep].sn+(BK.gt?' 게이트 '+BK.gt.n:' 게이트')+'까지 직접 이동하세요';
 if(pg=='home')h='<div class="ap"><button data-t="book"><i>✈</i>비행 예약</button><button data-t="pass"><i>▤</i>탑승권</button><button data-t="gops"><i>🛠</i>지상조업</button><button data-t="map"><i>🗺</i>공항 지도</button></div>'+(BK?'<div class="cd" style="margin-top:12px"><small>내 예약 '+BK.no+'</small><div class="rt"><div>'+RW[BK.dep].sn+'</div><span>✈</span><div style="text-align:right">'+RW[BK.tg].sn+'</div></div><div class="stt">'+stat()+'</div>'+tabNav()+(BK.on?'':'<button class="go cx" data-b="cancel">예약 취소</button>')+'</div>':'');
 else if(pg=='book'){
  if(BK){const e=est(BK.dep,BK.tg);h='<div class="cd"><small>항공편 '+BK.no+' · 예약됨</small><div class="rt"><div>'+RW[BK.dep].sn+'<small>'+RW[BK.dep].name+'</small></div><span>✈</span><div style="text-align:right">'+RW[BK.tg].sn+'<small>'+RW[BK.tg].name+'</small></div></div><div class="kv"><div>출발 게이트<b>'+(BK.gt?BK.gt.n:'아무 게이트')+'</b></div><div>도착 게이트<b>'+(BK.tgg?BK.tgg.n:'-')+'</b></div><div>거리<b>'+e.km.toFixed(1)+' km</b></div><div>탑승 승객<b>'+(st.pax?st.pax+'명':'탑승 전')+'</b></div><div>예상 운임<b>$'+f(st.pax?Math.round(st.pax*(40+e.km*6)*(apD(BK.dep).fm+apD(BK.tg).fm)/2):e.fare)+'</b></div><div>도착 착륙료<b>$'+f(e.fee)+'</b></div></div><div class="stt">'+stat()+'</div>'+tabNav()+(BK.on?'':'<button class="go cx" data-b="cancel">예약 취소</button>')+'</div>'}
  else{const S=TAB.sel,e=est(S.dep,S.tg);h='<div class="cd"><div class="sr"><span>출발 공항</span><button data-b="dep-">‹</button><b>'+RW[S.dep].sn+' · '+RW[S.dep].name+'</b><button data-b="dep+">›</button></div><div class="sr"><span>출발 게이트</span><button data-b="dg-">‹</button><b>'+gn(S.dep,S.dg)+'</b><button data-b="dg+">›</button></div><button class="sw" data-b="swap">⇅ 출발·도착 바꾸기</button><div class="sr"><span>도착 공항</span><button data-b="tg-">‹</button><b>'+RW[S.tg].sn+' · '+RW[S.tg].name+'</b><button data-b="tg+">›</button></div><div class="sr"><span>도착 게이트</span><button data-b="tgg-">‹</button><b>'+gn(S.tg,S.tgg)+'</b><button data-b="tgg+">›</button></div><div class="kv"><div>거리<b>'+e.km.toFixed(1)+' km</b></div><div>예상 운임 (평균 '+e.px+'명)<b>$'+f(e.fare)+'</b></div><div>도착 착륙료<b>$'+f(e.fee)+'</b></div><div>도착 연료 시세<b>$'+fuelP(S.tg).toFixed(2)+'/kg</b></div></div><button class="go" data-b="book">예약하기</button><div class="nt">예약해도 순간이동하지 않아요'+(CFG.free?' (자유 비행 중 예약하면 승객 임무로 바뀌고, 하차하면 자유 비행으로 돌아와요)':'')+'. 출발 공항까지 이동해 예약한 게이트에 접현해야 탑승하고, 도착 게이트에 접현해야 하차해요.</div></div>'}}
 else{if(!BK)h='<div class="cd">탑승권이 없어요.<br><small>「비행 예약」에서 항공편을 예약하세요.</small></div>';else h='<div class="cd"><div class="rt"><div>'+RW[BK.dep].sn+'<small>출발</small></div><span>✈</span><div style="text-align:right">'+RW[BK.tg].sn+'<small>도착</small></div></div><div class="kv"><div>항공편<b>'+BK.no+'</b></div><div>좌석<b>1A</b></div><div>탑승자<b>CAPTAIN</b></div><div>출발 게이트<b>'+(BK.gt?BK.gt.n:'아무 게이트')+'</b></div><div>도착 게이트<b>'+(BK.tgg?BK.tgg.n:'-')+'</b></div><div>상태<b>'+(BK.on?'탑승 완료':'탑승 전')+'</b></div></div>'+tabNav()+'<div class="bc"></div></div>'}
 if(pg=='gops'&&window.gopsHtml)h=window.gopsHtml();else if(pg=='map'&&window.mapHtml)h=window.mapHtml();const B=$('tabB');if(B._h!==h){const y=B.scrollTop,same=B._p===pg;B._h=h;B._p=pg;B.innerHTML=h;if(same){B.scrollTop=y;B.style.animation='none'}else{B.style.animation='';B.scrollTop=0}}}
function tabToggle(on){TAB.open=on?1:0;$('tab').hidden=!on;$('tbt').classList.toggle('on',!!on);if(on){TAB.pg='home';tabRender()}try{padSync(!!on)}catch(e){}}
$('tbt').onclick=()=>tabToggle(!TAB.open);
$('tab').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(e.target.closest('[data-x]')||e.target.id=='tab')return tabToggle(0);if(b){TAB.pg=b.dataset.t;tabRender()}});
document.querySelector('#tabS .hm').onclick=()=>{if(TAB.pg=='home')tabToggle(0);else{TAB.pg='home';tabRender()}};
['pointerdown','touchstart','mousedown','wheel'].forEach(ev=>$('tab').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
$('tab').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)tabAct(b.dataset.b)});addEventListener('keydown',e=>{if(TAB.open&&e.key=='Escape')tabToggle(0)});setInterval(()=>{if(TAB.open)tabRender()},2000);

// ===== 콕핏 팔걸이 패드 스탠드 (누르면 눈앞으로 빠져나옴) =====
const PAD={side:0,s:0,t:0};
function padBuild(G,bx,dk2,mtl,M){const out=[],bz=M(0x0b0d0f,.25,.5);
 for(const s of[-1,1]){const cap=s<0,pk=cap?.72:1, // 기장(왼쪽)=제자리 유지하되 스탠드째 축소 · 부기장(오른쪽)=오른쪽 벽 쪽 사이드 콘솔 위
  X0=cap?-.26:1,Y0=cap?-.372:-.748,Z0=cap?-.03:-.2,YW=cap?0:-.8;
  const bs=new THREE.Group();bs.position.set(X0,Y0,Z0);bs.rotation.y=YW;bs.scale.setScalar(pk);G.add(bs);
  bx(.13,.014,.2,dk2,0,0,0,bs);bx(.02,.05,.2,mtl,s*.055,.02,0,bs);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.11,10),mtl);post.position.set(0,.065,.02);bs.add(post);
  const hg=new THREE.Mesh(new THREE.SphereGeometry(.02,12,8),dk2);hg.position.set(0,.125,.02);bs.add(hg);
  const cr=new THREE.Group();cr.position.set(0,.155,0);cr.rotation.x=-.95;bs.add(cr);
  bx(.245,.175,.008,dk2,0,0,-.011,cr);bx(.245,.012,.03,mtl,0,-.09,0,cr);
  const pd=new THREE.Group();pd.position.set(X0,Y0+.155*pk,Z0);pd.rotation.set(-.95,YW,0,'YXZ');G.add(pd);pd.scale.setScalar(pk);
  bx(.23,.16,.014,bz,0,0,0,pd);
  const cv=document.createElement('canvas');cv.width=256;cv.height=176;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(.214,.147),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));sc.position.z=.0075;pd.add(sc);
  pd.userData={sc:pk,rp:pd.position.clone(),rq:pd.quaternion.clone(),cv,g:cv.getContext('2d'),tx};out.push(pd)}
 return out}
function padDraw(p){const u=p.userData,g=u.g,gr=g.createLinearGradient(0,0,256,176);gr.addColorStop(0,'#0f2a44');gr.addColorStop(1,'#1b2f66');g.fillStyle=gr;g.fillRect(0,0,256,176);
 g.textAlign='left';g.fillStyle='#9fd4ff';g.font='bold 12px system-ui,sans-serif';g.fillText('FlightSim Pad',10,18);
 let a=['',''],b='',c='';
 if(typeof CFG!='undefined'&&CFG.free&&!BK){a=['자유 비행',''];b='탭하여 승객 예약'}
 else if(!BK){a=['예약 없음',''];b='탭하여 비행 예약'}
 else{a=[BK.no,RW[BK.dep].sn+'  ✈  '+RW[BK.tg].sn];b=BK.on?'비행 중':'탑승 대기';c=BK.on?'도착 게이트 '+(BK.tgg?BK.tgg.n:'-'):'출발 게이트 '+(BK.gt?BK.gt.n:'아무 게이트')}
 g.fillStyle='#fff';g.font='bold 22px system-ui,sans-serif';g.fillText(a[0],10,62);g.font='bold 20px system-ui,sans-serif';g.fillText(a[1],10,92);
 g.fillStyle='#ffd166';g.font='bold 15px system-ui,sans-serif';g.fillText(b,10,124);g.fillStyle='#cfe3ee';g.font='13px system-ui,sans-serif';g.fillText(c,10,146);
 g.fillStyle='#ffffff99';g.fillRect(83,166,90,4);u.tx.needsUpdate=true}
function padOut(k){if(PAD.s||TAB.open||cm!=1)return;PAD.side=k;PAD.s=1;PAD.t=0}
function padSync(on){if(on){if(PAD.s==0&&cm==1&&CK&&CK.PDK){PAD.s=2;PAD.t=1}}else if(PAD.s==1||PAD.s==2)PAD.s=3}
function padTick(dt,fr){const c=CK;if(!c||!c.PDK)return;const A=PAD;
 if(A.s==1){A.t=Math.min(1,A.t+dt/.6);if(A.t>=1){A.s=2;tabToggle(1)}}else if(A.s==3){A.t=Math.max(0,A.t-dt/.5);if(A.t<=0)A.s=0}
 if(fr%30==0||!c.PDK[0].userData.dr){c.PDK.forEach(padDraw);c.PDK[0].userData.dr=1}
 c.PDK.forEach((p,k)=>{const u=p.userData;
  if(A.s&&k==A.side){p.visible=A.s!=2;const e=A.t*A.t*(3-2*A.t),G=c.G,gq=new THREE.Quaternion(),wr=new THREE.Vector3(),wo=new THREE.Vector3(),qr=new THREE.Quaternion();
   G.updateMatrixWorld(true);C.updateMatrixWorld(true);G.getWorldQuaternion(gq);wr.copy(u.rp);G.localToWorld(wr);qr.copy(gq).multiply(u.rq);
   wo.set(0,-.012,-.34);C.localToWorld(wo);wr.lerp(wo,e);qr.slerp(C.quaternion,e);G.worldToLocal(wr);gq.conjugate();
   p.position.copy(wr);p.quaternion.copy(gq.multiply(qr));p.scale.setScalar(u.sc+(1.4-u.sc)*e)}
  else{p.position.copy(u.rp);p.quaternion.copy(u.rq);p.scale.setScalar(u.sc);p.visible=true}})}
// ===== MCDU 사용법 익히기 (인터랙티브 튜토리얼, 실제 게임 상태는 건드리지 않음) =====
const MT={o:0,s:0,pg:'MENU',sp:'',msg:'',tgt:null,gear:0,flap:0,clr:0,gt:0,tm:0};
const MTK='1234567890'.split('').concat(['.','+/-'],'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),['/','SP','DEL','CLR']),MTF=['F-PLN','PROG','PERF','INIT','DATA','FUEL','RAD','SEC','ATC','MENU','AIRPT','DIR'];
const mtCode=()=>String((RW[1]||RW[0]).sn).toUpperCase(),mtE=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function mtReset(){clearTimeout(MT.tm);Object.assign(MT,{s:0,pg:'MENU',sp:'',msg:'',tgt:null,gear:0,flap:0,clr:0,gt:0})}
function mtMsg(m){MT.msg=m;clearTimeout(MT.tm);MT.tm=setTimeout(()=>{MT.msg='';if(MT.o)mtDraw()},2500)}
function mtPages(){const G='#2cff7a',W='#fff',M='#ff6bd6',C='#3dc0ff',A='#ffb020',row=(l,lc,lf,r,rc,rf)=>({l,lc,lf,r,rc,rf}),mn=()=>MT.pg='MENU',pg=n=>()=>MT.pg=n,dp=RW[0].sn,tg=MT.tgt==null?'----':RW[MT.tgt].sn,
 setD=i=>{if(i==0)return mtMsg('SAME AS DEPARTURE');MT.tgt=i;MT.sp='';mtMsg('DEST '+RW[i].sn+' SET')},demo=t=>({t,r:[row('TRAINING PAGE',A),row('NO LIVE DATA',W),row(''),row(''),row(''),row('<MENU',G,mn)]});
 switch(MT.pg){
 case 'F-PLN':return{t:'ACTIVE / F-PLN',r:[row('FROM '+dp,G),row('TO   '+tg,M,()=>{const q=MT.sp.trim().toUpperCase(),i=RW.findIndex(a=>String(a.sn).toUpperCase()==q);if(!q)return mtMsg('TYPE AIRPORT + PRESS LSK');if(i<0)return mtMsg('NOT IN DATABASE');setD(i)}),row('DIST --KM',C,null,'ETA --:--',C),row('SPD ---KT',G,null,'ALT -----FT',G),row('<DIR TO',W,pg('DIR')),row('<MENU',G,mn)]};
 case 'DIR':case 'AIRPT':return{t:MT.pg=='DIR'?'DIRECT TO':'AIRPORTS',r:RW.slice(0,5).map((a,i)=>row('<'+a.sn+(i==MT.tgt?' *':''),i==MT.tgt?M:G,()=>setD(i))).concat([row('<MENU',G,mn)])};
 case 'PERF':return{t:'PERF',r:[row('VR ---KT',G),row('<FLAP '+MT.flap,W,()=>{MT.flap=(MT.flap+1)%4}),row('<GEAR '+(MT.gear?'DOWN':'UP'),W,()=>{MT.gear^=1;MT.gt=1}),row(''),row(''),row('<MENU',G,mn)]};
 case 'PROG':case 'INIT':case 'DATA':case 'FUEL':case 'RAD':case 'SEC':case 'ATC':return demo(MT.pg);
 default:return{t:'MCDU MENU',r:[row('<F-PLN',G,pg('F-PLN'),'AIRPT>',G,pg('AIRPT')),row('<PROG',G,pg('PROG'),'RAD>',G,pg('RAD')),row('<PERF',G,pg('PERF'),'SEC>',G,pg('SEC')),row('<INIT',G,pg('INIT'),'ATC>',G,pg('ATC')),row('<DATA',G,pg('DATA'),'DIR>',G,pg('DIR')),row('<FUEL',G,pg('FUEL'))]}}}
const MTS=[
 {t:()=>'화면은 맨 위 제목, 6줄 내용, 맨 아래 입력칸(스크래치패드)으로 되어 있어요. 줄 양옆의 작은 회색 버튼은 그 줄을 선택하는 LSK예요.',nx:1},
 {t:()=>'아래 기능 키 중 F-PLN 을 눌러 비행 계획 페이지를 열어요.',hl:()=>['k:F-PLN'],ok:()=>MT.pg=='F-PLN'},
 {t:()=>'키패드로 도착 공항 코드 '+mtCode()+' 를 입력해요. 입력한 글자는 맨 아래 입력칸에 나타나요.',hl:()=>{const c=mtCode(),x=MT.sp;return c.startsWith(x)?['k:'+c[x.length]]:['k:CLR','k:DEL']},ok:()=>MT.sp==mtCode()},
 {t:()=>'TO 줄(위에서 두 번째) 왼쪽 LSK 를 눌러 입력칸의 공항을 도착지로 확정해요.',hl:()=>['l:L2'],ok:()=>MT.tgt!=null&&String(RW[MT.tgt].sn).toUpperCase()==mtCode()},
 {t:()=>'잘못 입력했을 땐 CLR 로 한 글자씩, DEL 로 전부 지워요. 글자를 하나 입력한 뒤 CLR 을 눌러 보세요.',hl:()=>[MT.sp?'k:CLR':'k:A'],ok:()=>MT.clr},
 {t:()=>'기능 키 PERF 를 눌러 성능 페이지로 가요. MENU 키로는 언제든 메뉴로 돌아올 수 있어요.',hl:()=>['k:PERF'],ok:()=>MT.pg=='PERF'},
 {t:()=>'세 번째 줄 왼쪽 LSK 를 눌러 기어를 내려 보세요. 줄 앞에 < 가 붙은 항목은 눌러서 동작시킬 수 있어요.',hl:()=>['l:L3'],ok:()=>MT.gt},
 {t:()=>'완료! 실제 콕핏 MCDU 도 같은 방식이에요. 기능 키로 페이지 이동 → 키패드로 입력 → LSK 로 확정.',nx:2}];
function mtBuild(){$('mcW').innerHTML='<div class="mh"><b>MCDU 사용법 익히기</b><button data-c="x">✕</button></div><div id="mcG"></div><div id="mcSc"></div><div id="mcF">'+MTF.map(k=>`<button data-k="${k}" data-h="k:${k}">${k}</button>`).join('')+'</div><div id="mcK">'+MTK.map(k=>`<button data-k="${k}" data-h="k:${k}">${k}</button>`).join('')+'</div>'}
function mtDraw(){const p=mtPages(),S=MTS[MT.s],hl=S&&S.hl?S.hl():[];let h='<div></div><div class="ti">'+mtE(p.t)+'</div><div></div>';
 for(let k=0;k<6;k++){const r=p.r[k]||{};h+=`<button class="ls" data-l="L${k+1}" data-h="l:L${k+1}"></button><div class="tx"><span style="color:${r.lc||'#fff'}">${mtE(r.l||'')}</span><span style="color:${r.rc||'#fff'}">${mtE(r.r||'')}</span></div><button class="ls" data-l="R${k+1}" data-h="l:R${k+1}"></button>`}
 h+='<div></div><div class="sp" style="color:'+(MT.msg?'#ffb020':'#fff')+'">'+mtE(MT.msg||(MT.sp?MT.sp+'_':'[         ]'))+'</div><div></div>';$('mcSc').innerHTML=h;
 $('mcG').innerHTML='<small>단계 '+(MT.s+1)+' / '+MTS.length+'</small>'+mtE(S.t())+(S.nx==1?'<br><button data-c="nx">다음</button>':S.nx==2?'<br><button data-c="rs">다시 하기</button><button data-c="x">닫기</button>':'');
 $('mcW').querySelectorAll('[data-h]').forEach(b=>b.classList.toggle('hi',hl.includes(b.dataset.h)))}
function mtKey(t){if(MTF.includes(t)){MT.pg=t;MT.msg='';return}
 if(t=='CLR'){if(MT.sp){MT.sp=MT.sp.slice(0,-1);MT.clr=1}else MT.msg=''}else if(t=='DEL')MT.sp='';else if(t=='SP'){if(MT.sp.length<14)MT.sp+=' '}
 else if(t=='+/-')MT.sp=MT.sp[0]=='-'?MT.sp.slice(1):'-'+MT.sp;else if(MT.sp.length<14)MT.sp+=t}
function mtOpen(){mtReset();mtBuild();MT.o=1;$('mcT').hidden=false;mtDraw()}
function mtClose(){MT.o=0;clearTimeout(MT.tm);$('mcT').hidden=true;$('hp').style.display='flex'}
$('hpMc').onclick=()=>{$('hp').style.display='none';mtOpen()};
$('mcT').addEventListener('click',e=>{const b=e.target.closest('button'),d=b?b.dataset:{};if(e.target.id=='mcT'||d.c=='x')return mtClose();if(!b)return;
 if(d.c=='nx'){MT.s++;return mtDraw()}if(d.c=='rs'){mtReset();return mtDraw()}
 if(d.k)mtKey(d.k);else if(d.l){const r=mtPages().r[+d.l[1]-1],f=r&&(d.l[0]=='R'?r.rf:r.lf);if(f)f()}
 const S=MTS[MT.s];if(S&&S.ok&&S.ok())MT.s++;mtDraw()});
['pointerdown','touchstart','mousedown','wheel'].forEach(ev=>$('mcT').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
addEventListener('keydown',e=>{if(MT.o&&e.key=='Escape')mtClose()});
let loading=0;
function loadStart(free){if(loading)return;loading=1;snd.init();$('loadTip').textContent='Tip: '+TIPS[Math.random()*TIPS.length|0];$('load').hidden=false;
 const ai=+$(free?'mFree':'mDep').value,rw=RW[ai]||RW[0],t0=performance.now();tFocus(rw.x,rw.z);
 const RR=6000;let tot=0;for(let j=0;j<CNZ;j++)for(let i=0;i<CNX;i++){const dx=X0+(i+.5)*CH-rw.x,dz=Z0+(j+.5)*CH-rw.z;if(dx*dx+dz*dz<RR*RR)tot+=2}tot=Math.max(1,tot);
 const wait=()=>{const rem=TQ.filter(q=>{const dx=X0+(q.i+.5)*CH-rw.x,dz=Z0+(q.j+.5)*CH-rw.z;return dx*dx+dz*dz<RR*RR}).length+(TQc?1:0),done=Math.max(0,tot-rem),pr=Math.round(done/tot*100);$('loadTip').textContent='지형 생성 중… '+Math.max(0,Math.min(99,pr))+'% ('+done+'/'+tot+')';
  if((tReady(rw.x,rw.z,RR)&&performance.now()-t0>900)||performance.now()-t0>45000){$('loadTip').textContent='지형 생성 완료 100%';menuStart(free);$('load').hidden=true;loading=0}else setTimeout(wait,60)};wait()}
$('mGoF').onclick=()=>acOpen(1);$('mGoP').onclick=()=>acOpen(0);
{const hx=n=>'#'+n.toString(16).padStart(6,'0'),L=$('acL');let K=ACI,FR=1;
 const PS=new THREE.Scene(),pc=new THREE.PerspectiveCamera(32,1.6,.5,800),PMC={},floor=new THREE.Mesh(new THREE.CircleGeometry(90,64).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x16222e,roughness:.9,metalness:0}));
 PS.background=new THREE.Color(0x0b1a2a);const hh=new THREE.HemisphereLight(0xdbeafe,0x334455,.8);PS.add(hh);{const a=new THREE.DirectionalLight(0xfff3dc,2.4);a.position.set(30,50,40);PS.add(a);const b=new THREE.DirectionalLight(0x9fc8ff,.9);b.position.set(-40,20,-30);PS.add(b);window.acLs=[[hh,.8],[a,2.4],[b,.9]]}PS.add(floor);
 let cur=null,yaw=.7,pit=.22,zm=1,drag=0,lx=0,ly=0,idle=0,lt=0,rt=null,buf=null,img=null,cw=0,ch=0;const cv=$('acC'),cx=cv.getContext('2d');
 const mk=k=>{const sv={P,mdl,fus,wingG,engO,tailG,gearG,stump,surf,strobe,CK,ACI,HG,HB,FMAX,FB,TT,TMK,EM,WA,VR,PXL,PXH,LTS,CD0,CDI,ENGS,EW,EA,EHW,ENBK};let pm=null,fans=[],lts=null;
  try{wingG=[];engO=[];surf=[];strobe=[];ACI=k;build();pm=P;S.remove(pm);lts=LTS;fans=engO.map(e=>e.fan);pm.traverse(o=>{if(o.isMesh&&o.material&&o.material.envMapIntensity!==undefined)o.material.envMapIntensity=1.15})}
  finally{({P,mdl,fus,wingG,engO,tailG,gearG,stump,surf,strobe,CK,ACI,HG,HB,FMAX,FB,TT,TMK,EM,WA,VR,PXL,PXH,LTS,CD0,CDI,ENGS,EW,EA,EHW,ENBK}=sv)}
  pm.updateMatrixWorld(true);const bx=new THREE.Box3();{const tb=new THREE.Box3();pm.traverse(o=>{if(!o.isMesh||o.userData.bm||!o.geometry)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bx.union(tb)})}const c=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3());pm.position.sub(c);const g=new THREE.Group();g.add(pm);return{g,fans,lts,r:sz.length()/2,fy:bx.min.y-c.y-.05}};
 const show=k=>{if(cur)PS.remove(cur.g);cur=PMC[k]||(PMC[k]=mk(k));PS.add(cur.g);floor.position.y=cur.fy;zm=1};
 const fit=()=>{const w=Math.min(760,Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,1.5))),h=Math.min(520,Math.round(cv.clientHeight*Math.min(devicePixelRatio||1,1.5)));if(w<8||h<8||(w==cw&&h==ch))return;cw=w;ch=h;cv.width=w;cv.height=h;if(!rt){rt=new THREE.WebGLRenderTarget(w,h);rt.texture.encoding=THREE.sRGBEncoding}rt.setSize(w,h);img=cx.createImageData(w,h);buf=new Uint8Array(w*h*4);pc.aspect=w/h;pc.updateProjectionMatrix()};
 window.acTick=t=>{if($('acp').hidden){window.acOn=0;return}window.acOn=1;if(!cur)return;fit();if(!rt)return;const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;if(idle>0)idle-=dt;else if(!drag)yaw+=dt*.45;cur.fans.forEach(f=>f.rotation.z+=dt*9);ltApply(cur.lts,{nav:0,bcn:0,stb:0,lnd:0,txi:0,tof:0,logo:0},t,0);
  const d=cur.r*(pc.aspect<1.3?3.4:2.7)*zm,cp=Math.cos(pit);pc.position.set(d*cp*Math.sin(yaw),d*Math.sin(pit),d*cp*Math.cos(yaw));pc.lookAt(0,0,0);PS.environment=S.environment;
  const old=R.getRenderTarget();R.setRenderTarget(rt);R.render(PS,pc);R.readRenderTargetPixels(rt,0,0,cw,ch,buf);R.setRenderTarget(old);
  for(let y=0;y<ch;y++)img.data.set(buf.subarray(y*cw*4,(y+1)*cw*4),(ch-1-y)*cw*4);cx.putImageData(img,0,0)};
 cv.addEventListener('pointerdown',e=>{drag=1;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lx)*.01;pit=Math.max(-.15,Math.min(1.2,pit+(e.clientY-ly)*.008));lx=e.clientX;ly=e.clientY;idle=2.5});
 const up=()=>{drag=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zm=Math.max(.55,Math.min(1.8,zm*(e.deltaY>0?1.08:.92)));idle=2.5},{passive:false});
 const row=(k,v)=>'<div>'+k+'<b>'+v+'</b></div>';
 const draw=()=>{const t=ACT[K>>1],l=ACL[t.al[K&1]];[...L.children].forEach((b,i)=>b.classList.toggle('on',i==(K>>1)));show(K);
  $('acI').innerHTML=row('기종',t.n)+row('항공사',l.n)+row('좌석 (탑승객)',t.px[0]+'~'+t.px[1]+'명')+row('전장',(21.4*t.s*t.l*((t.spec&&t.spec.fl)||1)).toFixed(1)+' m')+row('날개폭',(18*t.s*((t.spec&&t.spec.ws)||1)).toFixed(1)+' m')+row('엔진',(t.eng?t.eng.length:2)+'발 '+(t.eng&&t.eng.some(e=>e.kind==='prop')?'터보프롭':'터보팬'))+row('엔진 출력 (1기)',(t.t/1000)+' kN')+row('연료 탑재',(t.f/1000)+' t')+row('운항 중량 (만재)',((t.em+t.f)/1000).toFixed(0)+' t')+row('연료 소모','표준 대비 ×'+(t.fb*(t.eng?t.eng.length:2)/2/6).toFixed(1))+row('등록번호',l.r)+(()=>{try{const a=acStats(t);return row('날개 면적',a.WA.toFixed(0)+' m²')+row('종횡비',a.AR.toFixed(1))+row('추정 양항비',a.LD.toFixed(1))}catch(e){return ''}})()};
const fill=()=>{L.innerHTML='';ACT.forEach((t,i)=>{const a=t.al[0],b=document.createElement('button');b.innerHTML='<span><i class="sw" style="background:'+hx(ACL[a].a)+'"></i>'+t.n+'</span><small>'+t.px[0]+'~'+t.px[1]+'석 · '+(t.eng?t.eng.length:2)+'발</small>';b.onclick=()=>{K=i*2;draw()};L.appendChild(b)})};fill();
 window.acHook={K:()=>K,sel:k=>{K=k;draw()},fill:()=>{Object.keys(PMC).forEach(k=>{const t=ACT[k>>1];if(!t||t.cus)delete PMC[k]});fill();K=Math.min(K,ACT.length*2-1);draw()},refresh:k=>{delete PMC[k];if(K===k)draw()}};
 // 풍동용: 현재 미리보기 모델을 직교 투영(side: 옆면, top: 위)한 실루엣 마스크(1=기체). 반환 s=격자/미터, hh/vh=가로/세로 길이(m)
 acHook.sil=(view,W,H)=>{if(!cur)return null;const g=cur.g;g.updateMatrixWorld(true);const bb=new THREE.Box3(),tb=new THREE.Box3();
  g.traverse(o=>{if(!o.isMesh||o.userData.bm||!o.geometry||!o.visible)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bb.union(tb)});
  const c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),top=view==='top',hh=sz.z,vh=top?sz.x:sz.y,hc=c.z,vc=top?c.x:c.y,s=Math.min(.6*W/hh,.72*H/vh),l=hc-.34*W/s,t=vc+H/(2*s);
  const cam=new THREE.OrthographicCamera(l,l+W/s,t,t-H/s,.1,3000);if(top){cam.position.set(0,400,0);cam.up.set(1,0,0)}else cam.position.set(-400,0,0);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  const rt=new THREE.WebGLRenderTarget(W,H),ov=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide}),hid=[],bg=PS.background,fv=floor.visible,buf=new Uint8Array(W*H*4),old=R.getRenderTarget();
  PS.traverse(o=>{if((o.isSprite||o.isLine||o.isPoints||(o.isMesh&&o.userData.bm))&&o.visible){o.visible=false;hid.push(o)}});
  floor.visible=false;PS.background=new THREE.Color(0xffffff);PS.overrideMaterial=ov;
  try{R.setRenderTarget(rt);R.render(PS,cam);R.readRenderTargetPixels(rt,0,0,W,H,buf)}finally{R.setRenderTarget(old);PS.overrideMaterial=null;PS.background=bg;floor.visible=fv;hid.forEach(o=>o.visible=true);rt.dispose();ov.dispose()}
  const mask=new Uint8Array(W*H);for(let k=0;k<W*H;k++)mask[k]=buf[k*4]<128?1:0;return{mask,s,hh,vh}};
 window.acOpen=f=>{FR=f;K=Math.min(ACI,ACT.length*2-1);$('acp').hidden=false;window.acOn=1;draw()};
 $('acBk').onclick=()=>$('acp').hidden=true;
 $('acGo').onclick=()=>{ACI=K;try{localStorage.setItem('sim_ac',ACI)}catch(e){}$('acp').hidden=true;loadStart(FR)}}$('rm').onclick=menuOpen;
addEventListener('keydown',e=>{if(inMenu)e.stopImmediatePropagation()},true);
{const mkSt=(sId,gId,dId,lId,def)=>{const sS=$(sId),gS=$(gId),dS=$(dId),lb=$(lId),fill=()=>{gS.innerHTML='';GS.filter(q=>q.i==+dS.value).forEach((q,i)=>gS.add(new Option('게이트 '+q.n,i)))},sh=()=>{lb.style.display=sS.value=='gate'?'':'none'};sS.value=def;fill();sh();sS.onchange=sh;dS.addEventListener('change',fill)};mkSt('mSt','mG','mFree','mGl','rwy');mkSt('pSt','pG','mDep','pGl','gate')}
{const d=$('mDst'),g2=$('pG2'),f=()=>{g2.innerHTML='';GS.filter(q=>q.i==+d.value).forEach((q,i)=>g2.add(new Option('게이트 '+q.n,i)))};f();d.addEventListener('change',f);$('mDep').addEventListener('change',f)}
{const b=document.getElementById('boot');if(b)b.remove()}
menuOpen();requestAnimationFrame(loop);
/* ?perf 를 주소에 붙였을 때만 켜지는 성능 측정 오버레이 (평소엔 아무 것도 하지 않음) */
(function(){if(!/[?&]perf(=|&|$)/.test(location.search))return;
 const el=document.createElement('pre');el.style.cssText='position:fixed;left:4px;bottom:4px;z-index:99999;margin:0;padding:4px 6px;font:11px/1.35 monospace;color:#9f9;background:rgba(0,0,0,.7);pointer-events:none;white-space:pre';document.body.appendChild(el);
 R.info.autoReset=false;const L=window.PERF={log:[]};let last=performance.now(),t0=last,ft=[],long=0,nfr=0,calls=0,tris=0;
 function tick(t){requestAnimationFrame(tick);const d=t-last;last=t;ft.push(d);if(d>33.4)long++;nfr++;const f=R.info.render;calls+=f.calls;tris+=f.triangles;R.info.reset();
  if(t-t0<1000)return;ft.sort((a,b)=>a-b);const avg=ft.reduce((a,b)=>a+b,0)/ft.length,p95=ft[Math.floor(ft.length*.95)]||0,mx=ft[ft.length-1]||0,m=R.info.memory,pm=performance.memory,
  row={t:Math.round(t/1000),fps:+(1000/avg).toFixed(1),avg:+avg.toFixed(1),p95:+p95.toFixed(1),max:+mx.toFixed(1),long,calls:Math.round(calls/nfr),tris:Math.round(tris/nfr),geo:m.geometries,tex:m.textures,prog:R.info.programs?R.info.programs.length:0,heapMB:pm?+(pm.usedJSHeapSize/1048576).toFixed(1):null,tq:(typeof TQ!='undefined'?TQ.length+(TQc?1:0):0)};
  L.log.push(row);if(L.log.length>900)L.log.shift();
  el.textContent='FPS '+row.fps+'  avg '+row.avg+'ms  p95 '+row.p95+'  max '+row.max+'  >33ms:'+long+'\ncalls '+row.calls+'  tris '+row.tris+'\ngeo '+row.geo+'  tex '+row.tex+'  prog '+row.prog+'\nheap '+(row.heapMB==null?'n/a':row.heapMB+' MB')+'  지형큐 '+row.tq;
  ft=[];long=0;nfr=0;calls=0;tris=0;t0=t}
 requestAnimationFrame(tick);window.PERF.dump=()=>JSON.stringify(L.log)})();
gyroAuto();


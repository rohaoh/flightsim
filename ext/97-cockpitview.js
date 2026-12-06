/* ===== 조종석 시야 확보 + 미니맵 =====
 1) 조종석 시야: 오버헤드 패널이 눈높이 앞(유리창 앞)까지 내려와 앞유리 위쪽 절반을 가리던 문제.
    실제 A320 계열처럼 앞유리 윗선 위에서 시작해 머리 위 뒤쪽으로 눕도록 올리고(+0.42m) 뒤로(+0.62m) 옮기고 기울기 조정.
    패널 위 버튼은 자식이라 함께 이동 → 클릭(레이캐스트) 그대로 동작. 조종석을 다시 만들면 자동으로 다시 맞춤.
 2) 미니맵: 기수 방향이 위(헤딩 업)인 원형 지도. 지형(수심·해변·평야·숲·산·눈 + 음영), 공항 활주로, 현재 위치·방향 화살표,
    북쪽 표시, 축척(5/10/20/40km). 지도 밖 섬도 보임. 버튼 또는 M 키로 켜고 끔(설정 저장).
 ?nockview 로 1) 끄기. */
(function(){'use strict';
/* ---------- 1) 오버헤드 패널 ---------- */
if(!/[?&]nockview/.test(location.search)){
 const fix=()=>{if(typeof P==='undefined'||!P)return;P.traverse(o=>{if(o.isMesh&&!o.userData.ovFix&&o.children.length>=60&&Math.abs(o.rotation.x-1.13)<.08&&o.position.y>.6&&o.position.y<1.2&&o.position.z<-.3){
  o.userData.ovFix=1;o.position.y+=.42;o.position.z+=.62;o.rotation.x=1.36}})};
 setInterval(()=>{try{fix()}catch(e){}},1000)}

/* ---------- 2) 미니맵 ---------- */
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const MM=window.MINIMAP={on:LS('sim_mm')!=='0',range:+(LS('sim_mm_r')||10000),RNG:[5000,10000,20000,40000]};
const SZ=180,BN=200;
const box=document.createElement('div');box.id='minimap';
box.style.cssText='position:fixed;right:12px;top:64px;width:'+SZ+'px;height:'+SZ+'px;z-index:12;border-radius:50%;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.35);background:#0b2236;touch-action:none;user-select:none';
const cv=document.createElement('canvas');cv.width=cv.height=SZ*2;cv.style.cssText='width:100%;height:100%;display:block';box.appendChild(cv);
const ui=document.createElement('div');ui.style.cssText='position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:6px;pointer-events:auto';
const mkB=(svg,t,f)=>{const b=document.createElement('button');b.title=t;b.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">'+svg+'</svg>';b.style.cssText='width:24px;height:24px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:rgba(10,20,30,.7);color:#fff;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer';b.onclick=e=>{e.stopPropagation();f()};return b};
const lbl=document.createElement('div');lbl.style.cssText='font:600 10px system-ui,sans-serif;color:#fff;background:rgba(10,20,30,.7);border-radius:8px;padding:5px 6px;line-height:1';
ui.appendChild(mkB('<path d="M6 12h12"/>','축소',()=>zoom(1)));ui.appendChild(lbl);ui.appendChild(mkB('<path d="M6 12h12M12 6v12"/>','확대',()=>zoom(-1)));
const xb=mkB('<path d="M7 7l10 10M17 7L7 17"/>','미니맵 끄기',()=>MM.set(0));xb.style.position='absolute';xb.style.top='10px';xb.style.right='22px';box.appendChild(xb);
box.appendChild(ui);document.body.appendChild(box);
const tog=document.createElement('button');tog.title='미니맵 켜기 (M)';
tog.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>';
tog.style.cssText='position:fixed;right:12px;top:64px;z-index:12;width:38px;height:38px;border-radius:19px;border:1px solid rgba(255,255,255,.35);background:rgba(10,20,30,.72);color:#fff;display:none;align-items:center;justify-content:center;cursor:pointer';
tog.onclick=e=>{e.stopPropagation();MM.set(1)};document.body.appendChild(tog);
function zoom(d){const i=MM.RNG.indexOf(MM.range);MM.range=MM.RNG[cl((i<0?1:i)+d,0,MM.RNG.length-1)];LS('sim_mm_r',MM.range);bk.cx=1e12}
MM.set=v=>{MM.on=!!v;LS('sim_mm',v?'1':'0');vis()};
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))&&!(typeof inMenu!=='undefined'&&inMenu)){MM.set(!MM.on)}});
function vis(){const m=typeof inMenu!=='undefined'&&inMenu;box.style.display=MM.on&&!m?'block':'none';tog.style.display=!MM.on&&!m?'flex':'none'}
// 지형 배경(카메라 주변, 행 단위로 나눠 굽기)
const bc=document.createElement('canvas');bc.width=bc.height=BN;const bg=bc.getContext('2d'),bim=bg.createImageData(BN,BN);
const bk={cx:1e12,cz:0,span:0,row:BN,H:new Float32Array((BN+1)*(BN+1)),ready:null};
const col=(h,x,z)=>{if(h<=0){const d=window.WATER&&WATER.depthAt?Math.min(1,Math.sqrt(Math.max(0,-h,WATER.depthAt(x,z))/120)):Math.min(1,-h/40);return[30-18*d,120-70*d,150-60*d]}
 if(h<2.4)return[214,199,156];if(typeof cityD==='function'&&cityD(x,z)<60)return[132,134,128];
 const f=typeof nz==='function'?nz(x*.0013+11,z*.0013+5):0;if(h<90)return f>.55?[46,92,38]:[92,140,62];if(h<260)return[52,98,44];if(h<520)return[118,112,104];return[236,238,240]};
function bake(){const p=P.position;const span=MM.range*2.4;
 if(bk.row>=BN){if(Math.hypot(p.x-bk.cx,p.z-bk.cz)<span*.18&&bk.span===span)return;bk.ncx=p.x;bk.ncz=p.z;bk.nspan=span;bk.row=0}
 const t0=performance.now(),s=bk.nspan/BN,x0=bk.ncx-bk.nspan/2,z0=bk.ncz-bk.nspan/2;
 while(bk.row<BN&&performance.now()-t0<3){const j=bk.row++;for(let i=0;i<BN;i++){const x=x0+(i+.5)*s,z=z0+(j+.5)*s,h=terrain(x,z),hx=terrain(x+s,z),k=(j*BN+i)*4;const c=col(h,x,z);
  const sh=h>0?cl(1+(h-hx)/s*2.5,.55,1.35):1;bim.data[k]=cl(c[0]*sh,0,255);bim.data[k+1]=cl(c[1]*sh,0,255);bim.data[k+2]=cl(c[2]*sh,0,255);bim.data[k+3]=255}}
 if(bk.row>=BN){bg.putImageData(bim,0,0);bk.cx=bk.ncx;bk.cz=bk.ncz;bk.span=bk.nspan;bk.ready=1}}
const g=cv.getContext('2d');
function draw(){const W=cv.width,R=W/2,p=P.position,a=att(),hd=a.hd*Math.PI/180,sc=R/MM.range;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#0d3550';g.fillRect(0,0,W,W);
 g.save();g.translate(R,R);g.rotate(-hd);
 if(bk.ready){const k=sc*bk.span/BN;g.imageSmoothingEnabled=true;g.drawImage(bc,(bk.cx-bk.span/2-p.x)*sc,(bk.cz-bk.span/2-p.z)*sc,BN*k,BN*k)}
 // 활주로
 g.lineCap='round';const rws=(typeof RWA!=='undefined'?RWA:RW);
 for(const rw of rws){const dx=(rw.x-p.x)*sc,dz=(rw.z-p.z)*sc;if(Math.abs(dx)>W||Math.abs(dz)>W)continue;g.strokeStyle='#f8fafc';g.lineWidth=Math.max(2.5,rw.w*sc);g.beginPath();g.moveTo(dx,dz-rw.len/2*sc);g.lineTo(dx,dz+rw.len/2*sc);g.stroke()}
 if(typeof ARW!=='undefined')for(const a2 of ARW){const dx=(a2.x-p.x)*sc,dz=(a2.z-p.z)*sc;if(Math.abs(dx)>W||Math.abs(dz)>W)continue;g.lineWidth=Math.max(2.5,a2.w*sc);g.beginPath();g.moveTo(dx-a2.sh*a2.len/2*sc,dz-a2.ch*a2.len/2*sc);g.lineTo(dx+a2.sh*a2.len/2*sc,dz+a2.ch*a2.len/2*sc);g.stroke()}
 // 공항 이름(회전 보정)
 g.font='bold 18px system-ui,sans-serif';g.textAlign='center';
 for(const rw of RW){const dx=(rw.x-p.x)*sc,dz=(rw.z-p.z)*sc;if(Math.hypot(dx,dz)>R*.92)continue;g.save();g.translate(dx,dz);g.rotate(hd);g.fillStyle='rgba(0,0,0,.55)';g.fillText(rw.sn,1,-12);g.fillStyle='#fde68a';g.fillText(rw.sn,0,-13);g.restore()}
 // 북쪽
 g.restore();const nx=R+Math.sin(-hd)*(R-22),ny=R-Math.cos(-hd)*(R-22);g.fillStyle='rgba(10,20,30,.75)';g.beginPath();g.arc(nx,ny,13,0,7);g.fill();g.fillStyle='#f87171';g.font='bold 16px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('N',nx,ny+1);
 // 거리 링
 g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.5;g.beginPath();g.arc(R,R,R*.5,0,7);g.stroke();
 // 기체 화살표
 g.save();g.translate(R,R);g.fillStyle='#fbbf24';g.strokeStyle='#111';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-16);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();
 // 진행 방향선(속도 벡터)
 const v=st.v,vh=Math.hypot(v.x,v.z);if(vh>3){const tr=Math.atan2(v.x,-v.z)-hd;g.strokeStyle='rgba(251,191,36,.7)';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(tr)*R*.8,-Math.cos(tr)*R*.8);g.stroke();g.setLineDash([])}
 g.restore();
 lbl.textContent=(MM.range*2/1000)+'km · '+String(Math.round(a.hd)).padStart(3,'0')+'°'}
let fr=0;(function loop(){requestAnimationFrame(loop);try{vis();if(!MM.on||typeof P==='undefined'||!P||(typeof inMenu!=='undefined'&&inMenu))return;bake();if((fr++&1)===0)draw()}catch(e){if(!MM.err){MM.err=1;console.warn('[minimap]',e)}}})();
console.info('[minimap] '+(MM.on?'ON':'OFF')+' (M 키)');
})();

/* ===================== 계기판/HUD ===================== */
const px=$('pfd').getContext('2d');px.setTransform(3,0,0,3,0,0);const TX=(s,x,y,sz,c,al)=>{px.font=sz+'px system-ui';px.fillStyle=c;px.textAlign=al||'left';px.fillText(s,x,y)};let pfdOn=1;{const cv=$('pfd'),fit=()=>{const cw=cv.clientWidth;if(!cw)return;const w=Math.max(660,Math.min(1320,Math.round(cw*(devicePixelRatio||1)*1.5)));if(cv.width!==w){cv.width=w;cv.height=Math.round(w*210/440);px.setTransform(w/440,0,0,w/440,0,0)}};if(window.ResizeObserver)new ResizeObserver(fit).observe(cv);fit()}
/* ===== 새 PFD (440x210 논리 좌표) ===== */
function gaugeArc(cx,cy,r,val,label,col,lb){px.lineWidth=4;px.strokeStyle='#26323c';px.beginPath();px.arc(cx,cy,r,Math.PI*.8,Math.PI*2.2);px.stroke();px.strokeStyle=col;px.beginPath();px.arc(cx,cy,r,Math.PI*.8,Math.PI*(.8+1.4*cl(val,0,1.05)));px.stroke();
 const an=Math.PI*(.8+1.4*cl(val,0,1.05));px.lineWidth=1.5;px.strokeStyle='#fff';px.beginPath();px.moveTo(cx+Math.cos(an)*(r-9),cy+Math.sin(an)*(r-9));px.lineTo(cx+Math.cos(an)*(r+2),cy+Math.sin(an)*(r+2));px.stroke();
 TX((val*100).toFixed(0),cx,cy+4,12,'#e8f6ff','center');TX(label,cx,cy+r+11,9,lb,'center')}
/* ===== PFD 롤링 드럼 + 오각형 포인터 ===== */
let dspK=null,dspA=null;
function drumCol(cx,c0,r,lh,fmt){const b=Math.floor(r);for(let k=b-1;k<=b+2;k++){const y=c0+6+(k-r)*lh;if(y<c0-16||y>c0+22)continue;const s=fmt(k);if(s!=null)px.fillText(s,cx,y)}}
const dgt=k=>k<=0?null:String(k%10);
function pfdBoxes(kt,alt,C0){
 kt=Math.max(0,kt);alt=Math.max(0,alt);
 if(dspK===null||Math.abs(dspK-kt)>150)dspK=kt;else dspK+=(kt-dspK)*.35;
 if(dspA===null||Math.abs(dspA-alt)>3000)dspA=alt;else dspA+=(alt-dspA)*.3;
 const K=dspK,A=dspA,H=12,car=(v,u)=>Math.max(0,(v/u%10)-9);
 const pent=(tip,x1,x2)=>{px.beginPath();px.moveTo(x1,C0-H);px.lineTo(x2,C0-H);px.lineTo(tip,C0);px.lineTo(x2,C0+H);px.lineTo(x1,C0+H);px.closePath()};
 const shade=(x,w)=>{const g=px.createLinearGradient(0,C0-H,0,C0+H);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');px.fillStyle=g;px.fillRect(x,C0-H,w,H*2)};
 px.save();pent(52,0,42);px.fillStyle='#000';px.fill();px.save();px.clip();
 px.font='bold 16px system-ui';px.textAlign='center';px.fillStyle=st.stall?'#ff4538':'#3ddc84';
 drumCol(35,C0,K,17,k=>String(((k%10)+10)%10));
 drumCol(25,C0,Math.floor(K/10)+car(K,1),17,dgt);
 drumCol(15,C0,Math.floor(K/100)+car(K,10),17,dgt);
 shade(0,42);px.restore();px.strokeStyle='#ffd400';px.lineWidth=1.5;pent(52,0,42);px.stroke();px.restore();
 px.save();pent(388,440,398);px.fillStyle='#000';px.fill();px.save();px.clip();
 px.textAlign='center';px.fillStyle='#3ddc84';px.font='bold 14px system-ui';
 const cr=Math.max(0,(A%100)/20-4);
 drumCol(403,C0,Math.floor(A/10000)+Math.max(0,(A/1000%10)-9),17,dgt);
 drumCol(411.5,C0,Math.floor(A/1000)+Math.max(0,(A/100%10)-9),17,dgt);
 drumCol(420,C0,Math.floor(A/100)+cr,17,dgt);
 px.font='bold 13px system-ui';
 drumCol(432.5,C0,A/20,17,k=>String(((k*20)%100+100)%100).padStart(2,'0'));
 shade(388,52);px.restore();px.strokeStyle='#ffd400';px.lineWidth=1.5;pent(388,440,398);px.stroke();px.restore()}
function drawPFD(a,kt,alt,vs,agl,spd){
 const lb='#7fa8bf',tx='#e8f6ff',mg='#ff6bd6',C0=87,CX=220,K=183.3,gh=Math.max(0,terrain(P.position.x,P.position.z));
 px.fillStyle='#05090d';px.fillRect(0,0,440,210);
 // ADI
 px.save();px.beginPath();px.rect(54,16,332,142);px.clip();px.translate(CX,C0);px.rotate(-a.bk);px.translate(0,a.pi*K);
 let g=px.createLinearGradient(0,-400,0,0);g.addColorStop(0,'#143f80');g.addColorStop(1,'#78b9ea');px.fillStyle=g;px.fillRect(-500,-600,1000,600);
 g=px.createLinearGradient(0,0,0,400);g.addColorStop(0,'#8c6d3e');g.addColorStop(1,'#3b2a14');px.fillStyle=g;px.fillRect(-500,0,1000,600);
 px.strokeStyle='#fff';px.lineWidth=1.6;px.beginPath();px.moveTo(-500,0);px.lineTo(500,0);px.stroke();px.lineWidth=1.2;px.fillStyle='#fff';
 for(let k=-12;k<=12;k++){if(!k)continue;const y=-k*5*3.2,w=k%2?14:30;px.beginPath();px.moveTo(-w,y);px.lineTo(w,y);px.stroke();if(k%2==0){TX(Math.abs(k*5),-w-14,y+3,9,'#fff');TX(Math.abs(k*5),w+3,y+3,9,'#fff')}}
 {const gam=Math.asin(cl(st.v.y/Math.max(spd,1),-1,1)),trk=Math.atan2(st.v.x,-st.v.z),da=cl(((trk-a.hd/57.2958+9.4248)%6.2832)-3.1416,-.5,.5);
  if(spd>8){const fx=da*K,fy=-gam*K;px.strokeStyle='#3ddc84';px.lineWidth=1.6;px.beginPath();px.arc(fx,fy,4,0,7);px.moveTo(fx-12,fy);px.lineTo(fx-4,fy);px.moveTo(fx+4,fy);px.lineTo(fx+12,fy);px.moveTo(fx,fy-4);px.lineTo(fx,fy-9);px.stroke()}}
 px.restore();
 px.save();px.translate(CX,C0+8);px.strokeStyle='#e8f6ff';px.fillStyle='#e8f6ff';px.lineWidth=1.2;
 for(const d of[-60,-45,-30,-20,-10,0,10,20,30,45,60]){const an=(d-90)*Math.PI/180,r0=70,r1=d%30==0?62:65;px.beginPath();px.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);px.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);px.stroke()}
 px.rotate(-a.bk);px.beginPath();px.moveTo(0,-70);px.lineTo(-5,-61);px.lineTo(5,-61);px.closePath();px.fill();px.restore();
 px.strokeStyle='#ffd400';px.lineWidth=3;px.beginPath();px.moveTo(CX-44,C0);px.lineTo(CX-16,C0);px.lineTo(CX-16,C0+7);px.moveTo(CX+44,C0);px.lineTo(CX+16,C0);px.lineTo(CX+16,C0+7);px.stroke();px.fillStyle='#ffd400';px.fillRect(CX-2,C0-2,4,4);
 // 속도/고도 테이프
 const tape=(x0,w,val,step,ppu,right,fmt,extra)=>{px.save();px.fillStyle='rgba(10,18,26,.88)';px.fillRect(x0,16,w,142);px.beginPath();px.rect(x0,16,w,142);px.clip();px.strokeStyle='#d6e8f2';px.fillStyle='#d6e8f2';px.lineWidth=1;px.font='9px system-ui';
  const c=C0,yv=v=>c-(v-val)/step*ppu;if(extra)extra(yv,x0,w);const b=Math.floor(val/step)*step;
  for(let k=-5;k<=6;k++){const v=b+k*step,y=yv(v);if(y<16||y>158)continue;const mj=Math.round(v/step)%2==0;px.beginPath();px.moveTo(right?x0:x0+w,y);px.lineTo(right?x0+(mj?9:5):x0+w-(mj?9:5),y);px.stroke();if(mj&&v>=0){px.textAlign=right?'left':'right';px.fillText(fmt(v),right?x0+12:x0+w-12,y+3)}}
  px.restore()};
 tape(0,52,kt,10,16,false,v=>Math.round(v),(yv,x0,w)=>{px.fillStyle='#e0301f';const y=yv(330);px.fillRect(x0+w-4,16,4,Math.max(0,y-16));px.fillStyle='#ffb020';if(st.flap){const lim=[0,230,200,180][st.flap],y2=yv(lim);px.fillRect(x0+w-4,16,4,Math.max(0,y2-16))}if(st.air){px.fillStyle='#e0301f';const vs0=yv(95-st.flap*8);px.fillRect(x0+w-4,vs0,4,160)}});
 tape(388,52,alt,100,22,true,v=>Math.round(v),(yv,x0,w)=>{const yg=yv(gh*3.281);if(yg<158){px.fillStyle='rgba(122,90,44,.85)';px.fillRect(x0,yg,w,160)}});
 if(ap.on){px.fillStyle=mg;const ty=cl(C0-(ap.spdT*1.944-kt)/10*16,18,156);px.beginPath();px.moveTo(52,ty);px.lineTo(46,ty-4);px.lineTo(46,ty+4);px.fill();const ay=cl(C0-(ap.altT*3.281-alt)/100*22,18,156);px.beginPath();px.moveTo(388,ay);px.lineTo(394,ay-4);px.lineTo(394,ay+4);px.fill()}
 // 현재값 박스
 pfdBoxes(kt,alt,C0);
 const mach=spd/(340.3-.0045*Math.min(Math.max(P.position.y,0),11000));if(mach>.4)TX('M '+mach.toFixed(2).slice(1),26,170,10,lb,'center');
 // VSI
 {const vx=366,vy=cl(vs/1000*34,-62,62);px.fillStyle='rgba(10,18,26,.85)';px.fillRect(vx,16,20,142);px.strokeStyle='#8fb3c8';px.lineWidth=1;for(let k=-2;k<=2;k++){px.beginPath();px.moveTo(vx,C0-k*34);px.lineTo(vx+6,C0-k*34);px.stroke();if(k)TX(Math.abs(k),vx+14,C0-k*34+3,8,lb,'center')}
  px.strokeStyle=vs<-1800?'#ff4538':'#3ddc84';px.lineWidth=2;px.beginPath();px.moveTo(vx+20,C0);px.lineTo(vx+6,C0-vy);px.stroke();if(Math.abs(vs)>150)TX((vs>0?'+':'')+Math.round(vs/50)*50,vx+10,vy>0?C0-vy-4:C0-vy+12,9,tx,'center')}
 // 전파고도
 if(agl*3.281<2500&&st.air)TX(Math.round(agl*3.281/5)*5,CX,150,13,agl*3.281<200?'#ffb020':'#3ddc84','center');
 // FMA
 px.fillStyle='#0a121a';px.fillRect(0,0,440,15);px.strokeStyle='#26323c';px.beginPath();px.moveTo(0,15);px.lineTo(440,15);px.stroke();
 TX(st.air?(ap.on?'SPEED':'MAN THR'):'GROUND',50,11,10,'#3ddc84');TX(ap.appr?'G/S':ap.on?'ALT / VS':'',140,11,10,'#3ddc84');TX(ap.appr?'LOC':ap.on?'HDG':'',230,11,10,'#3ddc84');TX(ap.on?'AP 1':'',320,11,10,'#fff');TX(st.assist?'STAB':'',380,11,10,'#fff');
 // 헤딩 테이프
 px.fillStyle='rgba(10,18,26,.9)';px.fillRect(54,160,332,20);px.save();px.beginPath();px.rect(54,160,332,20);px.clip();px.fillStyle='#d6e8f2';px.strokeStyle='#d6e8f2';px.font='9px system-ui';px.textAlign='center';
 for(let k=-24;k<=24;k+=1){const d=Math.round(a.hd/5)*5+k*5,x=CX+(d-a.hd)*3.4;px.fillRect(x,160,1,d%10?4:8);if(d%10==0){const n=((d%360)+360)%360;px.fillText(n%90==0?'NESW'[n/90]:String(n/10),x,177)}}
 if(ap.on){const hx=CX+(((ap.hdgT-a.hd+540)%360)-180)*3.4;px.fillStyle=mg;px.fillRect(cl(hx,56,384)-2,160,4,6)}px.restore();
 px.fillStyle='#ffd400';px.beginPath();px.moveTo(CX,181);px.lineTo(CX-4,187);px.lineTo(CX+4,187);px.fill();TX(String(Math.round(a.hd)%360).padStart(3,'0')+'°',CX,200,13,tx,'center');
 // 엔진/상태
 for(let i=0;i<2;i++){const c=st.fire[i]>0?'#ff4538':st.cut[i]||!ew(i)?'#667788':'#3ddc84';gaugeArc(20+i*34,190,13,st.n1[i],'N1 '+(engO.length>2?(i?'R':'L'):(i+1)),c,lb)}
 TX(st.fsys?'연료 '+(st.fuel/1000).toFixed(1)+'t':'연료 ∞',398,176,10,lb,'center');
 const L=[['기어 '+(st.gd>.95?'▼':st.gd<.05?'▲':'…'),st.gt?'#3ddc84':tx],['플랩 '+st.flap,tx],['BRK '+(st.brake?'ON':'OFF'),st.brake?'#ffb020':lb]];L.forEach((l,k)=>TX(l[0],414,187+k*10,10,l[1],'center'))}
const _ckEl=document.getElementById('cockpit');
function pfdNeed(){if(CK&&CK.G.visible)return 1;const b=document.body.classList;return!(_ckEl.classList.contains('folded')||b.contains('cmk')||b.contains('hudmode')||b.contains('inmenu'))}
function hud(){if(window.TRN){const tt=performance.now()*.001;for(const q of TRN)q(tt)}if(window.APSG){const kk=Math.max(.45,Math.min(1,(NI||0)*1.6));for(const m of APSG)m.emissiveIntensity=.05+1.0*kk}if(window.APSOCK){const tt=performance.now()*.001;for(const q of APSOCK)q.g.rotation.y=(window.WX?WX.sockYaw(q):-Math.PI/2)+Math.sin(tt*.7+q.ph)*.28+Math.sin(tt*2.1+q.ph)*.06}
if(window.spotUpd)spotUpd();if(window.APLM){const k=.1+.9*Math.max(.5,Math.min(1,(NI||0)*1.6));for(const m of APLM){if(m.userData.col)m.color.setRGB(.14+.86*k,.19+.67*k,.25+.3*k);else m.opacity=m.userData.k*k}}
 document.body.classList.toggle('cmk',cm==1&&!st.dead);document.body.classList.toggle('vbx',!!VB&&!(cm==1&&!st.dead));
 const a=att(),spd=st.v.length(),kt=st.ias*1.944,alt=P.position.y*3.281,vs=st.v.y*196.85,mg='#ff6bd6',tx='#d8ecf7',lb='#7fa8bf',gh=Math.max(0,terrain(P.position.x,P.position.z)),H=st.gd>.8?HG:HB,agl=Math.max(0,P.position.y-gh-H);
 if(pfdNeed())drawPFD(a,kt,alt,vs,agl,spd);
 {const bs=$('bSpd');bs.textContent=Math.round(kt);bs.style.color=st.stall||kt>(window.VMO?VMO.kt:340)?'#ff4538':'#3ddc84';$('bAlt').textContent=Math.round(alt/10)*10;const bv=$('bVs');bv.textContent=(vs>0?'+':'')+Math.round(vs/50)*50;bv.style.color=vs<-1800?'#ff4538':'#3ddc84';$('bHdg').textContent=String(Math.round(a.hd)%360).padStart(3,'0');const bf=$('bFu');bf.textContent=st.fsys?(st.fuel/1000).toFixed(1):'∞';bf.style.color=st.fsys&&st.fuel<1800?'#ffb020':'#3ddc84'}
 const W=[];for(let i=0;i<2;i++){if(st.fire[i]>0)W.push('엔진'+(i+1)+' 화재');else if(st.edead[i]&&ew(i))W.push('엔진'+(i+1)+' 파손');else if(st.cut[i]&&ew(i)&&st.air)W.push('엔진'+(i+1)+' 정지')}
 if(!st.tail)W.push('꼬리 파괴');if(!st.wing[0])W.push('좌익 파괴');if(!st.wing[1])W.push('우익 파괴');if(st.stall)W.push('실속');if(kt>(window.VMO?VMO.kt:340))W.push('과속');if(st.flap&&kt>[0,230,200,180][st.flap])W.push('플랩 과속');
 if(st.fsys&&st.fuel<1800&&st.fuel>0)W.push('연료 부족');let crit=0;
 if(st.air&&!st.dead){const p=P.position,v=st.v,sink=-v.y,landing=st.gt&&sink<7;let hit=st.hitC===undefined?99:st.hitC;
   // 전방 지형 예측(지형 8번 조회)은 4프레임에 한 번만 계산 — 경보는 약 1초 단위로 유지돼 체감 차이 없음
   if(((st.hitF=(st.hitF||0)+1)&3)===1||st.hitC===undefined){hit=99;for(let t=2;t<=16;t+=2){const x=p.x+v.x*t,z=p.z+v.z*t;if(landing&&rwAt(x,z,150))continue;if(p.y+v.y*t-H<Math.max(0,terrain(x,z))+10){hit=t;break}}st.hitC=hit}
   const now=performance.now();
   if(sink>8&&agl/sink<10||hit<=6&&agl>15){st.puT=now+1000}else if(hit<=16&&agl>20){st.trT=now+1000}
   if(now<(st.puT||0)){W.unshift('PULL UP');crit=2}else if(now<(st.trT||0)){W.unshift('TERRAIN 전방 지형');crit=1}
   if(agl<150&&!st.gt&&spd<110&&v.y<-1){W.push('기어 내려');crit=Math.max(crit,1)}}
  if(st.stall)crit=2;
 const alT=W.slice(0,3).join(' · ');if(!alT)MWACK='';const ackd=!!MWACK&&alT===MWACK;
 if(!st.dead&&!ackd&&(crit||st.fire[0]>0||st.fire[1]>0))snd.alarm(crit==2?'stall':'warning');
 $('al').textContent=alT;$('al').classList.toggle('ack',ackd);
 if(!st.dead){const ft=agl*3.281;if(st.air&&st.v.y<-.5)for(const a of[1000,500,100,50,40,30,20,10])if(ft<=a&&ft>a*.85)say(String(a),15000,1);
  if(st.stall)say('Stall, stall',2500,2);else if(W[0]=='PULL UP')say('Pull up',2500,2);else if(W[0]&&W[0].startsWith('TERRAIN')&&!ap.appr)say('Terrain',4000,2);
  else if(st.air&&agl<1000*.3048&&agl>15&&-st.v.y>5+agl*.02&&!ap.appr)say('Sink rate',5000,1);else if(st.air&&Math.abs(a.bk)>.66&&agl<300)say('Bank angle',5000,1);else if(kt>(window.VMO?VMO.kt:340))say('Overspeed',5000,1);
  if(W.includes('기어 내려'))say('Too low, gear');if(!st.air&&st.thr>.5&&kt>143&&kt<155)say('Rotate',20000);
  const q=ils();if(st.air&&q.d>0&&q.d<10000){const dm=(x,y)=>{px.fillStyle='#ff6bd6';px.fillRect(x-4,y-4,8,8)};dm(220-cl(q.x/150,-1,1)*70,152);dm(64,87+cl((q.h-q.gs)/60,-1,1)*60);if(ap.appr)TX('APPR',220,30,12,'#3ddc84','center')}}
 snd.eng(st.thr,((st.cut[0]||!ew(0)?0:.5)+(st.cut[1]||!ew(1)?0:.5)),kt,st.dead)}

/* ===================== UI ===================== */
const BT={},el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e};
const BIC={coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2M12 16v2',tug:'M3 16V8h9v8M12 11h5l3 3v2M3 16h17M7 19a2 2 0 100-4 2 2 0 000 4zM16 19a2 2 0 100-4 2 2 0 000 4z',gear:'M12 3v6M8 9h8M12 11a4 4 0 100 8 4 4 0 000-8z',flap:'M3 7h18M5 12h12l4 5H5z',brake:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 9a3 3 0 100 6 3 3 0 000-6z',assist:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',cam:'M3 8h4l2-3h6l2 3h4v11H3zM12 11a3 3 0 100 6 3 3 0 000-6z',spoil:'M3 18h18M6 18l2-8h8l2 8',rev:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',tup:'M6 15l6-6 6 6',tdn:'M6 9l6 6 6-6',sun:'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z',plane:'M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z',land:'M12 3v12M6 11l6 6 6-6M4 21h16',ring:'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9a3 3 0 100 6 3 3 0 000-6z',free:'M4 12l16-8-6 16-2-7z',play:'M7 4l13 8-13 8z',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',plus:'M12 5v14M5 12h14',minus:'M5 12h14',engine:'M5 8h9l4 2v4l-4 2H5zM9 12h3M2 10v4',fuel:'M5 21V5a2 2 0 012-2h6a2 2 0 012 2v16M4 21h10M15 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V9l-3-3M7 8h6',power:'M12 3v9M6.4 6.4a8 8 0 1011.2 0',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',rew:'M11 7l-5 5 5 5M18 7l-5 5 5 5',ff:'M6 7l5 5-5 5M13 7l5 5-5 5',nav:'M12 2l7 19-7-4-7 4z',handle:'M12 3v8M7 11h10v4H7zM12 15v6',drop:'M12 3s6 6 6 11a6 6 0 01-12 0c0-5 6-11 6-11z',eject:'M5 15l7-9 7 9zM5 19h14',fire:'M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',warn:'M12 3l10 18H2zM12 10v5M12 18v.01',restart:'M4 12a8 8 0 018-8 8 8 0 016 3M20 4v5h-5M20 12a8 8 0 01-8 8 8 8 0 01-6-3M4 20v-5h5',globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',snd:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6',mute:'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',gyro:'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',layout:'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',hud:'M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 100 6 3 3 0 000-6z',gauge:'M4 18a8 8 0 1116 0M12 18l4-6',help:'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5M12 17v.01',zin:'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5M8 11h6M11 8v6',zout:'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5M8 11h6',pc:'M3 5h18v11H3zM8 20h8M12 16v4',fold:'M6 9l6 6 6-6',swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7'};
{const st=document.createElement('style');st.textContent=Object.entries(BIC).map(([k,d])=>`[data-ic="${k}"]{--m:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`)}")}`).join('\n');document.head.appendChild(st)}
const ICR=[[/소화제/,'drop'],[/핸들/,'handle'],[/탈출/,'eject'],[/화재/,'fire'],[/폭발|파괴/,'warn'],[/^(활주로|공중)$/,'restart'],[/방향→/,'nav'],[/고도.*[−-]/,'down'],[/고도/,'up'],[/방향.*[−-]/,'left'],[/방향/,'right'],[/속도.*[−-]/,'rew'],[/속도/,'ff'],[/AP/,'power'],[/기어/,'gear'],[/플랩/,'flap'],[/브레이크/,'brake'],[/보조/,'assist'],[/시점/,'cam'],[/스포일러/,'spoil'],[/역추진/,'rev'],[/트림 ▲/,'tup'],[/트림 ▼/,'tdn'],[/낮\//,'sun'],[/출발 공항/,'plane'],[/도착 공항/,'land'],[/링/,'ring'],[/자유 비행/,'free'],[/시작/,'play'],[/시간 연동/,'clock'],[/시각 \+/,'plus'],[/시각/,'minus'],[/엔진/,'engine'],[/연료/,'fuel'],[/자동착륙|접근/,'land']];
const icFor=t=>{for(const[r,n]of ICR)if(r.test(t))return n};
{const m={tbmo:'coin',tbe:'layout',tbu:'hud',tbr:'globe',tbm:'snd',tbs:'clock',tbp:'gauge',gyroBtn:'gyro',tbzi:'zin',tbzo:'zout',tbv:'pc',tbh:'help',apToggle:'power',apRoute:'nav',nsw:'swap'};
for(const k in m){const b=document.getElementById(k);if(b)b.dataset.ic=m[k]}
['tbm','tbs','tbzi','tbzo','tbh','tbr'].forEach(k=>document.getElementById(k).classList.add('ico'));
document.querySelectorAll('[data-ap]').forEach(b=>{const[k,d]=b.dataset.ap.split(':');b.dataset.ic=k=='a'?(d<0?'down':'up'):k=='h'?(d<0?'left':'right'):(d<0?'rew':'ff')})}
{const NS='http://www.w3.org/2000/svg';
document.querySelectorAll('.apGroup').forEach(g=>{const b0=g.querySelector('[data-ap]');if(!b0)return;const[k,d0]=b0.dataset.ap.split(':'),step=Math.abs(+d0);
let t='';for(let i=0;i<24;i++){const a=i*15;t+=`<line x1="32" y1="3" x2="32" y2="${i%2?5.5:7.5}" stroke="${i%2?'#6f8796':'#cfe6f3'}" stroke-width="1.6" transform="rotate(${a} 32 32)"/>`}
const dl=document.createElement('div');dl.className='dial';
dl.innerHTML=`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#10171d" stroke="#000" stroke-width="1.5"/>${t}<g class="kn"><circle cx="32" cy="32" r="21" fill="url(#kg)" stroke="#0b0d0f" stroke-width="1.5"/><circle cx="32" cy="32" r="21" fill="none" stroke="#ffffff22" stroke-width="3" stroke-dasharray="1.6 2.2"/><circle cx="32" cy="32" r="14" fill="#2a3239" stroke="#ffffff30"/><line x1="32" y1="14" x2="32" y2="24" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><defs><radialGradient id="kg" cx=".35" cy=".3"><stop offset="0" stop-color="#7b8894"/><stop offset="1" stop-color="#2b333b"/></radialGradient></defs></svg><i class="dm">−</i><i class="dp">+</i>`;
const kn=dl.querySelector('.kn');let rot=0,acc=0,last=0,mv=0,down=0;
const fire=n=>{try{snd.init()}catch(e){}apAdj(k,n*step);rot+=n*30;kn.setAttribute('transform',`rotate(${rot} 32 32)`)};
const ang=e=>{const r=dl.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
dl.addEventListener('pointerdown',e=>{down=1;mv=0;acc=0;last=ang(e);dl.setPointerCapture(e.pointerId)});
dl.addEventListener('pointermove',e=>{if(!down)return;const a=ang(e);let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;mv+=Math.abs(d);acc+=d;while(acc>=30){acc-=30;fire(1)}while(acc<=-30){acc+=30;fire(-1)}});
dl.addEventListener('pointerup',e=>{if(!down)return;down=0;if(mv<8){const r=dl.getBoundingClientRect();fire(e.clientX>r.left+r.width/2?1:-1)}});
dl.addEventListener('pointercancel',()=>{down=0});
dl.addEventListener('wheel',e=>{e.preventDefault();fire(e.deltaY<0?1:-1)},{passive:false});
g.appendChild(dl);if(g.querySelector('#apRoute'))g.appendChild(g.querySelector('#apRoute'))})}
{const c=document.getElementById('cockpit'),b=document.getElementById('pfdOnly');b.dataset.ic='gauge';b.onclick=()=>{const on=c.classList.toggle('po');b.classList.toggle('on',on);b.textContent=on?'전체':'PFD만'}}
function grp(par,title,items,open){const d=el('details','',par);if(open)d.open=true;el('summary','',d).textContent=title;const g=el('div','g',d);items.forEach(([t,f,id])=>{const b=el('button','',g);b.textContent=t;{const n=icFor(t);if(n)b.dataset.ic=n}b.onclick=()=>{snd.init();f()};if(id)BT[id]=b});return d}
grp($('L'),'조종',[['기어 (G)',gear,'g'],['플랩 (V)',flap,'f'],['브레이크 (B)',brk,'b'],['보조 (T)',asst,'a'],['시점 (C)',camN],['스포일러 (Z)',spl],['역추진 (N)',rev],['트림 ▲ (])',()=>trm(.05)],['트림 ▼ ([)',()=>trm(-.05)],['낮/노을/밤 (L)',sky]],1);
grp($('L'),'비행 설정',[['출발 공항',cycDep,'sd'],['도착 공항',cycDst,'sa'],['도착 게이트 변경',()=>{CFG.dgate=((CFG.dgate|0)+1)%99;if(!st.pax)st.tg=null;const g=tgGate();if(g)toast('도착 게이트 '+g.n)}],['링 표시',cycRing,'sr'],['자유 비행 (링·임무 없이)',freeT,'sf'],['이 설정으로 시작 (활주로)',()=>{CFG.st='rwy';reset(0)}],['이 설정으로 시작 (게이트)',()=>{CFG.st='gate';reset(0)}],['이 설정으로 시작 (공중)',()=>reset(1)]],1);
grp($('L'),'하늘·시간',[['시간 연동',skySyncT,'ss'],['시각 +1h',()=>skyHr(1)],['시각 −1h',()=>skyHr(-1)]],1);
grp($('L'),'엔진·연료',[['엔진1 (K=전체)',()=>engT(0),'e0'],['엔진2',()=>engT(1),'e1'],['엔진 전체 (K)',()=>engT(2)],['연료 시스템 (J)',fuelT,'fs'],['연료 보급 패널 (한도·연료차)',()=>window.fspT()]],1);
{const d=el('details','',$('L'));el('summary','',d).textContent='공항 · 연료 시세';const g=el('div','h',d);g.style.cssText='max-width:236px;line-height:1.6;font-size:11px';
const upd=()=>{if(!P||!st||!d.open)return;const p=P.position,R=RW.map((r,i)=>{const dx=r.x-p.x,dz=r.z-p.z;return{i,sn:r.sn,d:Math.hypot(dx,dz),b:(Math.atan2(dx,-dz)*57.2958+360)%360,pr:fuelP(i)}}),mn=Math.min(...R.map(o=>o.pr));R.sort((a,b)=>a.d-b.d);
g.innerHTML=R.map(o=>'<div'+(o.i==st.tgt&&!CFG.free?' style="color:#7fe3ff"':'')+'>'+(o.i==st.tgt&&!CFG.free?'> ':'')+'<b>'+o.sn+'</b> '+(apD(o.i).big?'대형':'소형')+' · '+(o.d>=1000?(o.d/1000).toFixed(1)+'km':Math.round(o.d)+'m')+' '+String(Math.round(o.b)%360).padStart(3,'0')+'° · $'+o.pr.toFixed(2)+(o.pr==mn?' <span style="color:#34d399">최저</span>':'')+'</div>').join('')};
d.addEventListener('toggle',upd);setInterval(upd,1000)}
{const LK=[['nav','항법등 (NAV)'],['bcn','비콘 (BCN)'],['stb','스트로브 (STRB)'],['lnd','착륙등 (LAND)'],['txi','택싱등 (TAXI)'],['tof','이탈등 (RWY T/O)'],['logo','로고등 (LOGO)']],cp=()=>{const E=Object.assign({},ltEff());LK.forEach(([k])=>LS[k]=E[k]?1:0)};
 grp($('L'),'조명',[['자동 조명 (AUTO)',()=>{if(LS.auto){cp();LS.auto=0}else LS.auto=1},'lt_auto']].concat(LK.map(([k,n])=>[n,()=>{if(LS.auto){cp();LS.auto=0}LS[k]=LS[k]?0:1},'lt_'+k])),1);
 setInterval(()=>{if(!st||!P)return;let E;try{E=ltEff()}catch(e){return}BT.lt_auto.classList.toggle('on',!!LS.auto);BT.lt_auto.textContent='조명 '+(LS.auto?'자동 (AUTO)':'수동 (MANUAL)');LK.forEach(([k,n])=>{const b=BT['lt_'+k];b.classList.toggle('on',!!E[k]);b.textContent=n+(E[k]?' ON':' OFF')});
  const qa=$('ltqA');if(qa){qa.classList.toggle('on',!!LS.auto);qa.textContent='AUTO '+(LS.auto?'ON':'OFF');LK.forEach(([k])=>{const q=$('ltq_'+k);q.classList.toggle('on',!!E[k]);q.querySelector('i').textContent=E[k]?'ON':'OFF'})}},300);
 {const css=document.createElement('style');css.textContent='#ltq{display:none;position:fixed;right:calc(var(--sr,0px) + 8px);bottom:calc(var(--sb,0px) + 130px);z-index:8;width:176px;padding:8px;background:rgba(8,15,22,.86);border:1px solid var(--ln);border-radius:12px;gap:5px;flex-direction:column}#ltq.o{display:flex}#ltq b{font-size:12px;opacity:.8;text-align:center}#ltq button{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;font-size:13px;font-weight:700;border-radius:8px}#ltq button i{font-style:normal;font-size:11px;opacity:.7}';document.head.appendChild(css);
  const q=el('div','',document.body);q.id='ltq';el('b','',q).textContent='기체 조명 (O)';
  const ba=el('button','',q);ba.id='ltqA';ba.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(LS.auto){cp();LS.auto=0}else LS.auto=1};
  LK.forEach(([k,n])=>{const b=el('button','',q);b.id='ltq_'+k;b.innerHTML='<span>'+n.replace(/ \(.*\)/,'')+'</span><i>OFF</i>';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(LS.auto){cp();LS.auto=0}LS[k]=LS[k]?0:1}});
  window.ltqT=()=>q.classList.toggle('o');$('tbl').onclick=()=>window.ltqT()}}
grp($('L'),'오토파일럿 (P)',[['AP 켜기/끄기',apT,'p'],['고도 −500',()=>apAdj('a',-500)],['고도 +500',()=>apAdj('a',500)],['방향 −10°',()=>apAdj('h',-10)],['방향 +10°',()=>apAdj('h',10)],['속도 −10',()=>apAdj('s',-10)],['속도 +10',()=>apAdj('s',10)],['방향→활주로',apTo]]);
grp($('Rt'),'비상 절차',[['1 엔진1 핸들',()=>handle(0),'h0'],['3 엔진1 소화제',()=>bottle(0),'b0'],['2 엔진2 핸들',()=>handle(1),'h1'],['4 엔진2 소화제',()=>bottle(1),'b1'],['X 비상탈출',ejectBtn,'ej']],1);
grp($('Rt'),'고장 발생',[['7 엔진1 화재',()=>fire(0)],['8 엔진2 화재',()=>fire(1)],['5 좌엔진 폭발',()=>killEng(0)],['6 우엔진 폭발',()=>killEng(1)],['9 꼬리 파괴',killTail],['0 좌익 파괴',()=>killWing(0)],['\\ 우익 파괴',()=>killWing(1)],["' 동체 폭발",()=>destroyPart('f')]]);
grp($('Rt'),'외관',[['와이퍼 ON/OFF',wiperT]]);
{const d=grp($('Rt'),'기체 상태 (탭=즉시 파괴)',[]);d.querySelector('.g').innerHTML=
 '<svg id="sch" viewBox="0 0 160 150"><polygon id="sv-w0" data-p="w0" points="70,56 14,90 16,102 70,84"/><polygon id="sv-w1" data-p="w1" points="90,56 146,90 144,102 90,84"/>'+
 '<rect id="sv-e0" data-p="e0" x="42" y="64" width="11" height="24" rx="4"/><rect id="sv-e1" data-p="e1" x="107" y="64" width="11" height="24" rx="4"/>'+
 '<polygon id="sv-t" data-p="t" points="76,120 48,136 50,144 80,136 110,144 112,136 84,120"/>'+
 '<path id="sv-f" data-p="f" d="M 80 10 C 87 10 90 26 90 42 L 90 116 L 84 138 L 76 138 L 70 116 L 70 42 C 70 26 73 10 80 10 Z"/></svg>';
 d.querySelectorAll('[data-p]').forEach(e=>e.addEventListener('click',()=>destroyPart(e.dataset.p)))}
grp($('L'),'ILS 착륙',[['활주로 찾아 자동착륙',autoLand],['자동착륙 (I)',appr],['접근 상황에서 시작',apprStart]],1);
{const d=grp($('L'),'체크리스트',[],1);d.querySelector('.g').id='ck';$('ck').style.cursor='pointer';$('ck').onclick=()=>{CKP=CKP<0?0:CKP>=6?-1:CKP+1}}
grp($('Rt'),'다시 시작',[['활주로',()=>{CFG.st='rwy';reset(0)}],['게이트',()=>{CFG.st='gate';reset(0)}],['공중',()=>reset(1)]]);
/*FIT*/
{const css=document.createElement('style');css.textContent='#cockpit,body.mob #cockpit{width:340px}#cockpit.po,body.mob #cockpit.po{width:520px}#cockpit.folded,body.mob #cockpit.folded{width:250px}'+
'body.ext3 #L{align-items:flex-start}body.ext3 #L,body.ext3.mob #L{max-width:none}body.ext3 #L .ctlg{padding:4px 5px}body.ext3 #L .ctlg .g{grid-template-columns:repeat(5,32px);min-width:0;max-width:none;gap:4px}'+
'body.ext3 #L .ctlg .g button{width:32px;height:32px;min-height:32px;padding:0;gap:0;font-size:0;justify-content:center}body.ext3 #L .ctlg .g button::before{content:"";flex:none;width:19px;height:19px;background:#fff;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}body.ext3 #L .ctlg .g button::after{display:none}';
document.head.appendChild(css);
const PG=['M12 3v10M8 17a2 2 0 104 0 2 2 0 10-4 0M12 17a2 2 0 104 0','M3 9h11l7 7M3 9v3h10','M12 4a8 8 0 100 16 8 8 0 100-16M9 15V9h4a2 2 0 010 4H9','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4','M3 7h4l2-3h6l2 3h4v12H3zM12 10a3 3 0 100 6 3 3 0 100-6','M3 17h18M5 17L17 8M12 3v5M9 5l3-3 3 3','M20 12H7M11 7l-6 5 6 5M20 6v12','M12 20V5M6 11l6-6 6 6M5 21h14','M12 4v15M6 13l6 6 6-6M5 3h14','M12 8a4 4 0 100 8 4 4 0 100-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.5L5 19'];
const sum=[...document.querySelectorAll('#L summary')].find(e=>e.textContent=='조종');
if(sum){const d=sum.parentNode;d.classList.add('ctlg');d.querySelectorAll('.g button').forEach((b,i)=>{if(!PG[i])return;b.title=b.textContent;b.setAttribute('aria-label',b.textContent);b.dataset.ic='pg';b.style.setProperty('--m',"url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='"+PG[i]+"'/></svg>")+"\")")})}}
function uiFit(){const W=innerWidth,H=innerHeight,cl_=(v,a,b)=>Math.max(a,Math.min(b,v)),el=i=>document.getElementById(i);
 const set=(e,k,o)=>{if(!e)return;if(e.classList.contains('cu')){e.style.transform=e.style.transformOrigin='';return}e.style.transformOrigin=o;e.style.transform='scale('+k.toFixed(3)+')'};
 const ck=el('cockpit'),th=el('thr');let ckW=0,ckH=0,thH=0;
 if(ck&&ck.offsetHeight){const f=ck.classList.contains('folded'),k=cl_(Math.min(W*(ck.classList.contains('po')?.6:.46)/ck.offsetWidth,H*.45/ck.offsetHeight),.4,1.15);set(ck,k,f?'right bottom':'left bottom');if(!f){ckW=ck.offsetWidth*k;ckH=ck.offsetHeight*k}}
 if(th&&th.offsetHeight){const k=cl_(Math.min((W-ckW-24)/th.offsetWidth,H*.42/th.offsetHeight),.45,1);set(th,k,'right bottom');thH=th.offsetHeight*k}
 const bar=el('tb'),bb=bar&&bar.offsetHeight?bar.getBoundingClientRect().bottom:0;
 for(const[id,below,o]of[['L',ckH,'left top'],['Rt',thH,'right top']]){const e=el(id);if(!e)continue;e.style.top=!e.classList.contains('cu')&&bb>0&&bb<H*.4?Math.round(bb+6)+'px':'';const k=cl_(Math.min(W/900,H/720),.62,1);set(e,k,o);
  if(e.classList.contains('cu')){e.style.maxHeight='';continue}e.style.maxHeight=Math.round(Math.max(110,H-e.offsetTop-below-18)/k)+'px'}}
addEventListener('resize',uiFit);setInterval(()=>{try{document.body.classList.toggle('ext3',typeof cm!='undefined'&&cm!=1&&!document.body.classList.contains('easy'));uiFit()}catch(e){console.error(e)}},300);
/*ENDFIT*/
$('r1').onclick=()=>reset(0);$('r2').onclick=()=>reset(1);$('r0').onclick=()=>$('msg').style.display='none';
{const TQ=$('tq'),FQ=$('fq'),GQ=$('gq'),H=130,top=10,tr=H-20;let drag=null;
 const yv=(e,q)=>{const r=q.getBoundingClientRect();return(e.clientY-r.top)*(r.height?q.offsetHeight/r.height:1)};
 const pos=i=>cl(st.thr+st.td[i],0,1);
 const tm=e=>{const i=drag.id=='t0'?0:1;let p=cl(1-(yv(e,TQ)-top-drag.o)/tr,0,1);if(Math.abs(p-.5)<.025)p=.5;const n=p<.02?0:p>.98?2:p==.5?1:-1;if(n>=0&&n!==drag.n)snd.click();drag.n=n;if(e.shiftKey){st.thr=p;st.td=[0,0]}else st.td[i]=cl(p-st.thr,-1,1)};
 const tb=$('tbar');tb.onpointerdown=e=>{THT=null;e.preventDefault();e.stopPropagation();tb.setPointerCapture(e.pointerId);const a=(pos(0)+pos(1))/2;tb.dataset.o=yv(e,TQ)-top-(1-a)*tr;tb.dataset.n=-1};
 tb.onpointermove=e=>{if(tb.dataset.o===undefined)return;let p=cl(1-(yv(e,TQ)-top-+tb.dataset.o)/tr,0,1);if(Math.abs(p-.5)<.025)p=.5;const n=p<.02?0:p>.98?2:p==.5?1:-1;if(n>=0&&n!=tb.dataset.n)snd.click();tb.dataset.n=n;st.thr=p;st.td=[0,0]};
 tb.onpointerup=tb.onpointercancel=()=>{delete tb.dataset.o};
 const fm=e=>{if(st.dead)return;const f=cl(Math.round(3-(yv(e,FQ)-top)/tr*3),0,3);if(f!==st.flap){st.flap=f;snd.click()}};
 [['t0',TQ,tm],['t1',TQ,tm],['fh',FQ,fm]].forEach(([id,q,fn])=>{const h=$(id);h.onpointerdown=e=>{THT=null;e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);drag={id,o:id=='fh'?0:yv(e,q)-top-(1-pos(id=='t0'?0:1))*tr,n:-1};h.dataset.d=1};h.onpointermove=e=>{if(h.dataset.d)fn(e)};h.ondblclick=()=>{st.td=[0,0];snd.click()};h.onpointerup=h.onpointercancel=e=>{delete h.dataset.d;drag=null}});
 const gh=$('gh');gh.onpointerdown=e=>{e.preventDefault();e.stopPropagation();gh.setPointerCapture(e.pointerId);gh.dataset.y=e.clientY};
 gh.onpointerup=e=>{const y0=+gh.dataset.y;delete gh.dataset.y;const d=e.clientY-y0,want=Math.abs(d)<6?!st.gt:d>0;if(!!st.gt!==want)gear()};
 gh.onpointercancel=()=>{delete gh.dataset.y};
 UL=()=>{const fy=top+(1-st.flap/3)*tr,gy=top+(st.gt?.78:.05)*(tr-30);
  $('tbar').style.top=(top+(1-(pos(0)+pos(1))/2)*tr)+'px';$('t0').style.top=(top+(1-pos(0))*tr)+'px';$('t1').style.top=(top+(1-pos(1))*tr)+'px';if(ap.on)st.td=[0,0];$('fh').style.top=fy+'px';$('gh').style.top=gy+'px';
  const mv=st.gd>.03&&st.gd<.97&&!st.dead,dn=st.gd>=.97;for(let i=0;i<3;i++)$('gl'+i).className=mv?'lr':dn?'lg':'';
  $('tv').textContent=Math.round(pos(0)*100)+'/'+Math.round(pos(1)*100)}}
document.querySelectorAll('#tq .sc i').forEach((e,i)=>{const v=[1,.5,0][i],nm=['TO/GA','HALF','IDLE'][i];e.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault()});
 e.addEventListener('click',()=>{snd.init();if(st.dead||st.ej)return;if(ap.on)return toast('오토파일럿이 스로틀을 제어 중이야','w');THT=v;st.td=[0,0];toast('스로틀 → '+nm+' (천천히 이동)')})});
{const sel=$('mMap');if(sel){sel.value=MAPKEY;sel.onchange=()=>{try{localStorage.setItem('sim_map',sel.value)}catch(e){}location.search='?seed='+SEED+'&size='+sel.value}}}$('tbr').textContent='#'+(SEED%1000);$('tbr').onclick=()=>{location.search='?seed='+((Math.random()*1e9|0)+1)};$('tbm').onclick=muteT;$('tbs').onclick=slowT;{const b=document.createElement('button');b.id='tbff';b.textContent='';b.dataset.ic='ff';b.classList.add('ico');$('tbs').after(b);b.onclick=ffT}$('tbp').onclick=()=>{pfdOn^=1;$('cockpit').style.display=pfdOn?'block':'none'};
$('foldPfd').onclick=()=>{const c=$('cockpit');c.classList.toggle('folded');$('foldPfd').textContent=c.classList.contains('folded')?'펼치기':'접기';$('foldPfd').dataset.ic=c.classList.contains('folded')?'tup':'tdn';$('foldPfd').setAttribute('aria-expanded',String(!c.classList.contains('folded')))};
$('apToggle').onclick=()=>{snd.init();apT()};
{let lt=0;$('apRoute').onclick=()=>{snd.init();const n=performance.now();if(n-lt<500){lt=0;apNavT()}else{lt=n;apTo()}}}
document.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{snd.init();const [k,d]=b.dataset.ap.split(':');apAdj(k,Number(d))});
$('stx').onclick=()=>$('stl').style.display='none';$('tbh').onclick=()=>$('hp').style.display='flex';$('tbf').onclick=fcT;{const F={gear:()=>gear(),flap:()=>flap(),spl:()=>spl(),ap:()=>apT(),nav:()=>apTo(),lnav:()=>apNavT(),aland:()=>autoLand(),splm:()=>splStep(-1),e0:()=>engT(0),e1:()=>engT(1),wiper:()=>wpCycle(),fuel:()=>fuelT(),sky:()=>sky(),ltq:()=>window.ltqT(),mute:()=>muteT(),ctr:()=>{LK.y=0;LK.p=0},aU:()=>apAdj('a',500),aD:()=>apAdj('a',-500),hL:()=>apAdj('h',-10),hR:()=>apAdj('h',10),sU:()=>apAdj('s',10),sD:()=>apAdj('s',-10)};document.querySelectorAll('#ckb button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();snd.init();F[b.dataset.f]()}))}$('tbc').onclick=()=>{const f=$('tb').classList.toggle('fold');$('tbc').textContent=f?'▼':'▲'};{let mt=0;$('tbmain').onclick=()=>{const n=performance.now();if(n-mt<2500){mt=0;if(fc)fcT();menuOpen()}else{mt=n;toast('한 번 더 누르면 메인 화면으로 나갑니다','w')}}}document.querySelectorAll('#fcp button').forEach(b=>{const k=b.dataset.k,s=+b.dataset.s;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fcM[k]=s});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>{fcM[k]=0}))});$('hpx').onclick=()=>$('hp').style.display='none';
$('nsw').onclick=()=>{if(st.pax)return toast('승객 탑승 중에는 목적지를 바꿀 수 없어','w');if(BK)return toast('예약 중에는 패드에서 항공편을 바꿔요','w');st.tgt=(st.tgt+1)%RW.length;routeSet();toast('목표 활주로: '+RW[st.tgt].name)};
function paint(id,c,s,o){const e=$(id);e.setAttribute('fill',c);e.setAttribute('stroke',s);e.style.opacity=o||1}
function ui(){
 ckU();
 {for(let i=0;i<2;i++){const on=!st.cut[i]&&ew(i)&&!st.edead[i];BT['e'+i].classList.toggle('on',on);BT['e'+i].textContent=(engO.length>2?(i?'우측 엔진':'좌측 엔진'):'엔진'+(i+1))+(st.edead[i]||!ew(i)?' 파손':on?' ON':' OFF')}BT.fs.classList.toggle('on',!!st.fsys);cfgU();ringU();BT.fs.textContent='연료 시스템 (J) '+(st.fsys?'ON':'OFF');mi()}BT.g.classList.toggle('on',!!st.gt);BT.f.textContent='플랩 (V) '+st.flap;BT.b.classList.toggle('on',!!st.brake);BT.a.classList.toggle('on',!!st.assist);BT.p.classList.toggle('on',!!ap.on);
 for(let i=0;i<2;i++){BT['h'+i].classList.toggle('used',!!st.cut[i]);BT['h'+i].classList.toggle('bad',st.fire[i]>0&&!st.cut[i]);BT['b'+i].textContent=(i?'4 엔진2':'3 엔진1')+' 소화제 ×'+st.bot[i];BT['b'+i].classList.toggle('used',!st.bot[i])}
 BT.ej.classList.toggle('bad',!!st.ej);UL();
 const OK=['#10b981','#a7f3d0'],FI=['#f59e0b','#fef08a'],DE=['#991b1b','#f87171'];
 for(let i=0;i<2;i++){const w=st.wing[i]?OK:DE;paint('sv-w'+i,w[0],w[1],st.wing[i]?1:.45);const e=st.edead[i]||!ew(i)?DE:st.fire[i]>0?FI:st.cut[i]?['#64748b','#cbd5e1']:OK;paint('sv-e'+i,e[0],e[1],st.edead[i]||!ew(i)?.45:1)}
 paint('sv-t',...(st.tail?OK:DE),st.tail?1:.45);paint('sv-f',...(st.dead?DE:OK),st.dead?.45:1);
 $('apState').textContent=ap.on?'ENGAGED'+(ap.appr?' · ILS':ap.nav?' · LNAV':'')+(ap.taOn?' · TERR':''):'STANDBY';$('apRoute').classList.toggle('on',!!ap.nav);$('apState').style.color=ap.on?'#4ade80':'#f6bd55';
 $('apToggle').textContent=ap.on?'DISENGAGE':'AP ENGAGE';$('apToggle').classList.toggle('on',!!ap.on);
 $('apAlt').textContent=Math.round(ap.altT*3.281/100)*100+' FT';$('apHdg').textContent=String(Math.round(ap.hdgT)%360).padStart(3,'0')+'°';$('apSpd').textContent=Math.round(ap.spdT*1.944)+' KT';
 const b=brgTo();$('na').style.transform='rotate('+(b.b-att().hd)+'deg)';{const nb=$('nav').getBoundingClientRect();if(nb.height>0)$('mi').style.top=Math.round(nb.bottom+4)+'px'}$('nt').textContent=RW[st.tgt].sn+' '+(b.d>=1000?(b.d/1000).toFixed(1)+'km':Math.round(b.d)+'m')+' · '+String(Math.round(b.b)%360).padStart(3,'0')+'°'}

/* ===================== 입력 ===================== */
{let gyT=0,gyLong=0;const gb=$('gyroBtn'),gc=()=>clearTimeout(gyT);gb.addEventListener('pointerdown',()=>{gyLong=0;gc();gyT=setTimeout(()=>{if(gyro.enabled){gyLong=1;gyroCalibrate();toast('자이로 중립 자세 재설정','g')}},650)});['pointerup','pointerleave','pointercancel'].forEach(t=>gb.addEventListener(t,gc));gb.addEventListener('click',()=>{if(gyLong){gyLong=0;return}gyroToggle()})}
const KF={KeyK:()=>engT(2),KeyJ:fuelT,Equal:()=>zoomBy(1.2),Minus:()=>zoomBy(1/1.2),NumpadAdd:()=>zoomBy(1.2),NumpadSubtract:()=>zoomBy(1/1.2),KeyI:appr,KeyZ:spl,KeyY:()=>splStep(-1),KeyN:rev,KeyL:sky,KeyO:()=>window.ltqT(),BracketRight:()=>trm(.05),BracketLeft:()=>trm(-.05),KeyG:gear,KeyV:flap,KeyP:apT,KeyC:camN,KeyX:ejectBtn,KeyB:brk,KeyT:asst,KeyM:muteT,Space:slowT,KeyH:()=>$('hp').style.display=$('hp').style.display=='flex'?'none':'flex',
 Digit1:()=>handle(0),Digit2:()=>handle(1),Digit3:()=>bottle(0),Digit4:()=>bottle(1),Digit5:()=>killEng(0),Digit6:()=>killEng(1),Digit7:()=>fire(0),Digit8:()=>fire(1),Digit9:killTail,Digit0:()=>killWing(0),Backslash:()=>killWing(1),Quote:()=>destroyPart('f')};
addEventListener('keydown',e=>{snd.init();K[e.code]=1;if(e.code=='KeyR'||e.code=='KeyF'||e.code.startsWith('Shift')||e.code.startsWith('Control'))THT=null;if(e.code.startsWith('Arrow')||e.code=='Space'||e.code.startsWith('Control')||e.code=='Quote')e.preventDefault();if(KF[e.code]&&!e.repeat)KF[e.code]()});
addEventListener('keyup',e=>{K[e.code]=0});
const cv=R.domElement;let dx0=0,dy0=0,lx=0,ly=0;
const PT2=new Map();let pinch=null;
function lookBy(dx,dy){LK.y=cl(LK.y-dx*.004,-2.8,2.8);LK.p=cl(LK.p-dy*.004,-1.2,1);LK.t=performance.now()}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{snd.init();if(e.isPrimary){for(const id of[...PT2.keys()])PT2.delete(id);pinch=null}PT2.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(PT2.size>=2){const[a,b]=[...PT2.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};dr.on=0;dr.x=0;dr.y=0;LK.on=0;return}
 dx0=lx=e.clientX;dy0=ly=e.clientY;
 if(e.pointerType=='mouse'&&e.button==2){LK.on=1;LK.t=performance.now();return}
 dr.on=1;dr.x=0;dr.y=0});
cv.addEventListener('pointermove',e=>{if(PT2.has(e.pointerId))PT2.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&PT2.size>=2){const[a,b]=[...PT2.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  if(pinch.d>8&&d>8&&Math.abs(d-pinch.d)>.5)zoomBy(d/pinch.d);
  const ddx=mx-pinch.mx,ddy=my-pinch.my;if(cm==1&&!st.dead)lookBy(ddx,ddy);else if(cm==2||st.dead){orb.y-=ddx*.006;orb.p=cl(orb.p+ddy*.005,-.3,1.4)}
  pinch.d=d;pinch.mx=mx;pinch.my=my;return}
 if(LK.on){lookBy(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;return}
 if(!dr.on)return;
 if(fc){fcY-=(e.clientX-lx)*.005;fcPt=cl(fcPt-(e.clientY-ly)*.005,-1.5,1.5);lx=e.clientX;ly=e.clientY;return}
 if(cm==2||st.dead){orb.y-=(e.clientX-lx)*.006;orb.p=cl(orb.p+(e.clientY-ly)*.005,-.3,1.4);lx=e.clientX;ly=e.clientY}
 else{dr.x=cl((e.clientX-dx0)/90,-1,1);dr.y=cl((e.clientY-dy0)/90,-1,1);if(Math.abs(dr.x)<.12)dr.x=0;if(Math.abs(dr.y)<.12)dr.y=0}});
const up=e=>{PT2.delete(e.pointerId);if(PT2.size<2)pinch=null;if(PT2.size==0){dr.on=0;dr.x=0;dr.y=0;LK.on=0}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);addEventListener('pointerup',e=>{if(PT2.has(e.pointerId))up(e)},true);addEventListener('pointercancel',e=>{if(PT2.has(e.pointerId))up(e)},true);addEventListener('blur',()=>{PT2.clear();pinch=null;dr.on=0;dr.x=0;dr.y=0;LK.on=0});
cv.addEventListener('wheel',e=>{zoomBy(Math.exp(-e.deltaY*.0012))},{passive:true});
addEventListener('resize',()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});

/* ===================== 배치 편집 (이동/크기/숨김, 저장) ===================== */
const LY={ids:[['cockpit','계기판'],['L','좌 패널'],['Rt','우 패널'],['thr','스로틀'],['nav','내비']],cfg:{},edit:0,hs:{}};
try{LY.cfg=JSON.parse(localStorage.getItem('sim_layout')||'{}')||{}}catch(e){LY.cfg={}}
const HC={s:(LY.cfg._hs||100)/100,col:LY.cfg._hc||0};
function lySave(){try{LY.cfg._hs=Math.round(HC.s*100);LY.cfg._hc=HC.col;localStorage.setItem('sim_layout',JSON.stringify(LY.cfg))}catch(e){}}
function lyApply(id){const el=$(id),c=LY.cfg[id];if(!el)return;if(c&&c.x!=null){el.classList.add('cu');el.style.setProperty('--cx',c.x+'px');el.style.setProperty('--cy',c.y+'px');el.style.setProperty('--cs',c.s||1)}else el.classList.remove('cu');
 el.classList.toggle('hid',!!(c&&c.hide))}
function lyHandles(){for(const[id]of LY.ids){const h=LY.hs[id],el=$(id);if(!h)continue;const r=el.getBoundingClientRect();h.style.left=Math.min(innerWidth-30,r.right-14)+'px';h.style.top=Math.min(innerHeight-30,r.bottom-14)+'px'}}
function lyBegin(id){const el=$(id);el.classList.add('ed');
 el.addEventListener('click',e=>{if(LY.edit){e.preventDefault();e.stopPropagation()}},true);
 el.addEventListener('pointerdown',e=>{if(!LY.edit)return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect(),c=LY.cfg[id]=LY.cfg[id]||{};if(c.x==null){c.x=r.left;c.y=r.top;c.s=1;lyApply(id)}
  const ox=e.clientX-c.x,oy=e.clientY-c.y;el.setPointerCapture(e.pointerId);
  const mv=q=>{c.x=cl(q.clientX-ox,-r.width*.7,innerWidth-30);c.y=cl(q.clientY-oy,-10,innerHeight-30);lyApply(id)},up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);lySave()};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)},true);
 const h=document.createElement('div');h.className='rsz';h.textContent='●';document.body.appendChild(h);LY.hs[id]=h;
 h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect(),c=LY.cfg[id]=LY.cfg[id]||{};if(c.x==null){c.x=r.left;c.y=r.top;c.s=1;lyApply(id)}
  const s0=c.s||1,w0=r.width,x0=e.clientX;h.setPointerCapture(e.pointerId);
  const mv=q=>{c.s=cl(s0*(w0+q.clientX-x0)/w0,.35,2.4);lyApply(id)},up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);lySave()};
  h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up)})}
function lyEdit(on){LY.edit=on;document.body.classList.toggle('editing',!!on);
 for(const[id]of LY.ids){if(on&&!LY.hs[id])lyBegin(id);const el=$(id);el.classList.toggle('ed',!!on);if(on)el.classList.remove('hid')}
 if(!on)LY.ids.forEach(([id])=>lyApply(id));
 if(on){$('ebl').innerHTML=LY.ids.map(([id,n])=>'<label><input type="checkbox" data-h="'+id+'"'+((LY.cfg[id]&&LY.cfg[id].hide)?'':' checked')+'> '+n+'</label>').join('');
  $('ebl').querySelectorAll('input').forEach(i=>i.onchange=()=>{const c=LY.cfg[i.dataset.h]=LY.cfg[i.dataset.h]||{};c.hide=!i.checked;lySave()});lyHandles()}}
$('tbe').onclick=()=>lyEdit(!LY.edit);$('ebd').onclick=()=>lyEdit(0);
$('ebr').onclick=()=>{LY.ids.forEach(([id])=>{delete LY.cfg[id];const el=$(id);el.classList.remove('cu','hid');el.style.removeProperty('--cx');el.style.removeProperty('--cy');el.style.removeProperty('--cs')});HC.s=1;HC.col=0;$('hs').value=100;lySave();lyEdit(1)};
$('hs').value=Math.round(HC.s*100);$('hs').oninput=e=>{HC.s=e.target.value/100;lySave()};
$('hcb').onclick=()=>{HC.col=(HC.col+1)%4;lySave()};
setInterval(()=>{if(LY.edit)lyHandles()},100);
LY.ids.forEach(([id])=>lyApply(id));
/* ===================== 진짜 HUD (3D 화면 위 심볼만) ===================== */
const hc=$('hudc'),hx=hc.getContext('2d'),HCOL=['#5dff9a','#ffd34d','#ffffff','#7fe3ff'],hv=new V3(),hf=new V3();let hudOn=0;
function hudSize(){const d=Math.min(devicePixelRatio||1,2.5);hc.width=innerWidth*d;hc.height=innerHeight*d;hx.setTransform(d,0,0,d,0,0)}hudSize();addEventListener('resize',hudSize);
function hudT(){hudOn^=1;document.body.classList.toggle('hudmode',!!hudOn);$('tbu').classList.toggle('on',!!hudOn);if(hudOn){cm=1;toast('HUD 모드 — 조종석 시점. 배치 버튼으로 크기·색 조절, U 로 해제','g')}else hx.clearRect(0,0,innerWidth,innerHeight)}
$('tbu').onclick=hudT;KF.KeyU=hudT;
function hp(x,y,z){hv.set(x,y,z).multiplyScalar(3000).add(C.position);const front=new V3(x,y,z).dot(C.getWorldDirection(hf))>.15;hv.project(C);return[(hv.x*.5+.5)*innerWidth,(-hv.y*.5+.5)*innerHeight,front]}
const hd3=(az,el)=>[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)];
function hudDraw(){
 if(!hudOn)return;const W=innerWidth,H=innerHeight,s=HC.s*Math.min(1,Math.max(.6,Math.min(W,H)/520)),col=HCOL[HC.col],cx=W/2,cy=H/2,D=Math.PI/180;
 hx.clearRect(0,0,W,H);C.updateMatrixWorld();const a=att(),hr=a.hd*D,spd=st.v.length(),kt=st.ias*1.944,alt=P.position.y*3.281,vs=st.v.y*196.85;
 hx.strokeStyle=hx.fillStyle=col;hx.lineWidth=1.8;hx.shadowColor='rgba(0,30,10,.9)';hx.shadowBlur=4;hx.lineJoin='round';
 const T=(t,x,y,sz,al)=>{hx.font='bold '+sz*s+'px "B612",monospace';hx.textAlign=al||'center';hx.fillText(t,x,y)},line=(p,q)=>{if(p[2]&&q[2]){hx.moveTo(p[0],p[1]);hx.lineTo(q[0],q[1])}};
 // 수평선 + 피치 래더 (월드 좌표 고정 = 실제 HUD처럼 정합)
 hx.beginPath();
 for(let el=-30;el<=30;el+=5){const e=el*D;
  if(el==0){line(hp(...hd3(hr-40*D,0)),hp(...hd3(hr-5*D,0)));line(hp(...hd3(hr+5*D,0)),hp(...hd3(hr+40*D,0)));continue}
  const t=(el>0?-1:1)*.025;for(const sg of[-1,1]){const p0=hp(...hd3(hr+sg*4*D,e)),p1=hp(...hd3(hr+sg*11*D,e)),p2=hp(...hd3(hr+sg*11*D,e+t*(el>0?-1:1)*-1));
   if(el<0){const m=hp(...hd3(hr+sg*7.5*D,e));line(p0,m)}else line(p0,p1);line(p1,[p1[0],p1[1]+(el>0?10:-10)*s,p1[2]])}}
 hx.stroke();
 for(let el=-30;el<=30;el+=10){if(!el)continue;const p=hp(...hd3(hr+13.5*D,el*D)),q=hp(...hd3(hr-13.5*D,el*D));if(p[2])T(Math.abs(el),p[0],p[1]+4*s,11,'center');if(q[2])T(Math.abs(el),q[0],q[1]+4*s,11,'center')}
 // 기수 기준(보어사이트) + 비행경로 벡터
 P.updateMatrixWorld(true);const f=hf.set(0,0,-1).applyQuaternion(P.quaternion).clone(),bs=hp(f.x,f.y,f.z);
 if(bs[2]){hx.beginPath();hx.moveTo(bs[0]-14*s,bs[1]);hx.lineTo(bs[0]-5*s,bs[1]);hx.moveTo(bs[0]+14*s,bs[1]);hx.lineTo(bs[0]+5*s,bs[1]);hx.moveTo(bs[0],bs[1]-5*s);hx.lineTo(bs[0],bs[1]-12*s);hx.stroke()}
 if(spd>8){const vv=hp(st.v.x/spd,st.v.y/spd,st.v.z/spd);if(vv[2]){hx.beginPath();hx.arc(vv[0],vv[1],8*s,0,7);hx.moveTo(vv[0]-8*s,vv[1]);hx.lineTo(vv[0]-22*s,vv[1]);hx.moveTo(vv[0]+8*s,vv[1]);hx.lineTo(vv[0]+22*s,vv[1]);hx.moveTo(vv[0],vv[1]-8*s);hx.lineTo(vv[0],vv[1]-17*s);hx.stroke()}}
 // 헤딩 테이프(상단)
 {const w=170*s,y0=cy-H*.34;hx.save();hx.beginPath();hx.rect(cx-w,y0-26*s,w*2,50*s);hx.clip();hx.beginPath();
  for(let d=-40;d<=40;d++){const dd=Math.round(a.hd)+d,x=cx+(dd-a.hd)*4*s;if(dd%5)continue;hx.moveTo(x,y0);hx.lineTo(x,y0+(dd%10?5:10)*s)}hx.stroke();
  for(let d=-40;d<=40;d++){const dd=Math.round(a.hd)+d;if(dd%10)continue;const n=((dd%360)+360)%360,x=cx+(dd-a.hd)*4*s;T(n%90==0?'NESW'[n/90]:String(n/10|0),x,y0-4*s,12)}hx.restore();
  hx.beginPath();hx.moveTo(cx,y0+13*s);hx.lineTo(cx-5*s,y0+21*s);hx.lineTo(cx+5*s,y0+21*s);hx.closePath();hx.fill();T(String(Math.round(a.hd)%360).padStart(3,'0'),cx,y0-30*s,15)}
 // 속도 / 고도 / 수직속도
 const lx=cx-Math.min(W*.3,250*s),rx=cx+Math.min(W*.3,250*s);
 hx.strokeRect(lx-34*s,cy-12*s,68*s,24*s);T(Math.round(kt),lx,cy+7*s,20);T('KT',lx,cy-18*s,10);if(ap.on)T('▸'+Math.round(ap.spdT*1.944),lx,cy+34*s,12);
 {const m=spd/(340.3-.0045*Math.min(Math.max(P.position.y,0),11000));if(m>.4)T('M'+m.toFixed(2).slice(1),lx,cy+50*s,12)}
 hx.strokeRect(rx-40*s,cy-12*s,80*s,24*s);T(Math.round(alt/10)*10,rx,cy+7*s,20);T('FT',rx,cy-18*s,10);if(ap.on)T(Math.round(ap.altT*3.281/10)*10+' ◂',rx,cy+34*s,12);
 T((vs>0?'+':'')+Math.round(vs/10)*10+' fpm',rx,cy+52*s,13);
 const gh=Math.max(0,terrain(P.position.x,P.position.z)),agl=(P.position.y-gh-(st.gd>.8?HG:HB))*3.281;if(st.air&&agl<2500)T('RA '+Math.round(agl/5)*5,rx,cy+68*s,14);
 // 하단 상태
 const bot=cy+H*.3;T('THR '+Math.round(st.thr*100)+'%   FLAP '+st.flap+'   '+(st.gd>.95?'GEAR ▼':st.gd<.05?'GEAR ▲':'GEAR …')+(st.brake?'   BRK':'')+(ap.on?'   AP':''),cx,bot,13);
 const bg=brgTo();T(RW[st.tgt].sn+' '+(bg.d>=1000?(bg.d/1000).toFixed(1)+'km':Math.round(bg.d)+'m')+'  '+String(Math.round(bg.b)%360).padStart(3,'0')+'°',cx,bot+18*s,12);
 // ILS 편차
 {const q=ils();if(st.air&&q.d>0&&q.d<10000){const lo=cl(q.x/150,-1,1),gv=cl((q.h-q.gs)/60,-1,1);hx.beginPath();hx.moveTo(cx-80*s,bot-26*s);hx.lineTo(cx+80*s,bot-26*s);hx.moveTo(cx,bot-32*s);hx.lineTo(cx,bot-20*s);hx.stroke();hx.beginPath();hx.arc(cx-lo*80*s,bot-26*s,6*s,0,7);hx.stroke();
   hx.beginPath();hx.moveTo(rx+70*s,cy-60*s);hx.lineTo(rx+70*s,cy+60*s);hx.stroke();hx.beginPath();hx.arc(rx+70*s,cy+gv*60*s,6*s,0,7);hx.stroke()}}
 if(st.stall)T('STALL',cx,cy+H*.18,26)}
/* ===================== 사출 조종사 / 낙하산 ===================== */
function makePilot(){
 const g=new THREE.Group(),fig=new THREE.Group();fig.position.y=.95;g.add(fig);
 const sm=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.75:r,metalness:m||0}),
  suit=sm(0xe3560f),suit2=sm(0xc2470c,.8),gear=sm(0x2a3037,.8),skin=sm(0xd9a583,.6),helm=sm(0xf2f2ee,.22,.1),vis=sm(0x0e1822,.05,.7),boot=sm(0x1b1b1d,.7),web=sm(0x23272b,.9),metal=sm(0x8a8f95,.4,.6);
 vis.envMapIntensity=2;
 const add=(p,o)=>{o.castShadow=true;p.add(o);return o},cyl=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||9);
 add(fig,mesh(new THREE.BoxGeometry(.36,.2,.22),suit2,0,0,0));
 const torso=mesh(cyl(.2,.16,.55,12),suit,0,.37,0);torso.scale.z=.65;add(fig,torso);
 add(fig,mesh(new THREE.BoxGeometry(.48,.1,.2),suit,0,.64,0));
 add(fig,mesh(new THREE.BoxGeometry(.05,.5,.24),web,-.1,.4,0));add(fig,mesh(new THREE.BoxGeometry(.05,.5,.24),web,.1,.4,0));add(fig,mesh(new THREE.BoxGeometry(.2,.07,.05),web,0,.3,-.13));
 add(fig,mesh(cyl(.055,.065,.1,8),skin,0,.74,0));
 const head=new THREE.Group();head.position.set(0,.88,0);fig.add(head);
 add(head,mesh(new THREE.SphereGeometry(.105,14,12),skin,0,0,0));
 add(head,mesh(new THREE.SphereGeometry(.14,16,12,0,6.2832,0,1.95),helm,0,.02,0));
 add(head,mesh(new THREE.SphereGeometry(.146,14,8,4.712-.75,1.5,.95,.8),vis,0,.02,0));
 add(head,mesh(new THREE.BoxGeometry(.09,.07,.06),gear,0,-.04,-.12));
 const arm=s=>{const sh=new THREE.Group();sh.position.set(s*.25,.62,0);fig.add(sh);add(sh,mesh(cyl(.052,.045,.3,8),suit,0,-.15,0));
  const el=new THREE.Group();el.position.y=-.3;sh.add(el);add(el,mesh(cyl(.045,.04,.27,8),suit,0,-.135,0));add(el,mesh(new THREE.SphereGeometry(.05,8,6),gear,0,-.29,0));return{sh,el}};
 const leg=s=>{const hp=new THREE.Group();hp.position.set(s*.1,-.05,0);fig.add(hp);add(hp,mesh(cyl(.085,.065,.44,9),suit2,0,-.22,0));
  const kn=new THREE.Group();kn.position.y=-.44;hp.add(kn);add(kn,mesh(cyl(.062,.05,.42,9),suit2,0,-.21,0));add(kn,mesh(new THREE.BoxGeometry(.1,.09,.26),boot,0,-.45,-.05));return{hp,kn}};
 const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
 const seat=new THREE.Group();
 add(seat,mesh(new THREE.BoxGeometry(.5,.8,.08),gear,0,1.35,.2));add(seat,mesh(new THREE.BoxGeometry(.46,.08,.46),gear,0,.82,-.02));
 add(seat,mesh(cyl(.07,.09,.55,10),metal,-.14,1.3,.3));add(seat,mesh(cyl(.07,.09,.55,10),metal,.14,1.3,.3));add(seat,mesh(new THREE.BoxGeometry(.3,.16,.1),gear,0,1.82,.18));
 g.add(seat);g.userData={fig,seat,aL,aR,lL,lR,head};pilotPose(g,0);return g}
function pilotPose(g,hang){const u=g.userData;
 if(hang){u.lL.hp.rotation.set(.12,0,.04);u.lR.hp.rotation.set(.12,0,-.04);u.lL.kn.rotation.x=u.lR.kn.rotation.x=-.2;
  u.aL.sh.rotation.set(0,0,2.7);u.aR.sh.rotation.set(0,0,-2.7);u.aL.el.rotation.z=-.5;u.aR.el.rotation.z=.5}
 else{u.lL.hp.rotation.set(1.45,0,0);u.lR.hp.rotation.set(1.45,0,0);u.lL.kn.rotation.x=u.lR.kn.rotation.x=-1.5;
  u.aL.sh.rotation.set(.9,0,0);u.aR.sh.rotation.set(.9,0,0);u.aL.el.rotation.set(.6,0,0);u.aR.el.rotation.set(.6,0,0)}
 u.seat.visible=!hang}
function makeChute(){const g=new THREE.Group(),Rr=5.2,geo=new THREE.SphereGeometry(Rr,24,10,0,6.2832,0,1.32),pa=geo.attributes.position,col=[],c1=new THREE.Color(0xff5a1f),c2=new THREE.Color(0xfff2e0);
 for(let i=0;i<pa.count;i++){const a=Math.atan2(pa.getZ(i),pa.getX(i)),c=Math.floor((a/6.2832+.5)*12)%2?c1:c2;col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.scale(1,.66,1);
 const can=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.85}));can.castShadow=true;
 const rimY=Rr*Math.cos(1.32)*.66,rimR=Rr*Math.sin(1.32);can.position.y=-rimY;g.add(can);
 const pts=[];for(let i=0;i<12;i++){const a=i/12*6.2832,x=Math.cos(a)*rimR,z=Math.sin(a)*rimR;pts.push(x,0,z,x>0?.2:-.2,-6.05,0)}
 g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts,3)),new THREE.LineBasicMaterial({color:0xe6e6e6})));
 g.position.y=7.6;return g}

/* ===================== 줌 / 시점 회전 / PC·모바일 모드 ===================== */
const ZM={c:1,f:1,e:1},LK={y:0,p:0,t:0,on:0},UPQ=new QT(),HQ=new QT(),HE=new THREE.Euler();
function zoomBy(f){if(fc){fcS=cl(fcS*f,10,4000);toast('프리캠 속도 '+Math.round(fcS)+' m/s');return}if(pil&&cm==3)ZM.e=cl(ZM.e/f,.3,4);else if(st.dead||cm==2)orb.d=cl(orb.d/f,8,400);else if(cm==1)ZM.f=cl(ZM.f*f,.6,3.5);else ZM.c=cl(ZM.c/f,.6,3.5)}
let UIM='p',UIS=null;try{UIS=localStorage.getItem('sim_ui')}catch(e){}
function uiAuto(){return((window.matchMedia&&matchMedia('(pointer:coarse)').matches)||innerWidth<=700)?'m':'p'}
function uiMode(m,save){UIM=m;document.body.classList.toggle('mob',m=='m');const b=$('tbv');b.textContent=m=='m'?'모바일':'PC';b.title=m=='m'?'모바일 레이아웃 (누르면 PC)':'PC 레이아웃 (누르면 모바일)';
 DPRinit(Math.min(devicePixelRatio||1,GQ.pr,m=='m'?2:3),Math.min(GQ.sh,m=='m'?3072:4096));
 const sz=Math.min(GQ.sh,m=='m'?3072:4096);if(sunL.shadow.mapSize.x!=sz){sunL.shadow.mapSize.set(sz,sz);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}
 hudSize();if(save){UIS=m;try{localStorage.setItem('sim_ui',m)}catch(e){}}}
function uiInit(){uiMode(UIS||uiAuto(),0);gfxInit();vbInit();$('tbv').onclick=()=>uiMode(UIM=='m'?'p':'m',1);$('tbzi').onclick=()=>zoomBy(1.25);$('tbzo').onclick=()=>zoomBy(.8);
 addEventListener('resize',()=>{if(!UIS)uiMode(uiAuto(),0)})}


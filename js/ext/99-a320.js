/* ===== A320 계기판: 정사각 표시기 6개(DU) + A320 기호 체계 =====
 배치(조종석 정면 패널, 왼쪽→오른쪽): PFD1 · ND1 · ISIS(통합 대기계기) · E/WD(엔진·경고) · SD(시스템) · ND2 · PFD2
  (실제 A320 은 SD 가 E/WD 바로 아래(페데스탈 앞)지만 이 패널 아래쪽은 조작 버튼 줄이라 E/WD 옆에 나란히 둠)
 - PFD: 상단 FMA 5칸(추력/수직/수평/접근/AP·FD·A/THR), 속도 테이프(VLS 호박띠·VMAX 빨간 줄무늬·속도 추세 화살표·목표 속도 자홍/청록 삼각형),
        자세(하늘 파랑/땅 갈색, 롤 눈금·슬립 사다리꼴, 피치 사다리 2.5°마다, 노란 기체 기호), 고도 테이프(목표 고도 청록, 노란 고도창 롤링),
        V/S 바늘 눈금(녹색 수치), 헤딩 테이프(노란 기준선, 선택 헤딩 청록 삼각형), ILS 편차 표시(LS), 하단 QNH/STD, 마하.
 - ND: ARC 모드(전방 90°), 나침반 호(흰 눈금·숫자), 노란 기체 기호, 녹색 트랙 다이아몬드, 청록 선택 헤딩, 거리 링,
        목적지까지 자홍 경로선·공항(흰 원+이름), 다른 공항, 좌상단 GS/TAS·바람(화살표), 우상단 목적지 거리/ETA, 범위.
 - E/WD: N1 원호 게이지 2개(녹색 바늘·숫자, 호박/빨강 구역, 추력 레버 위치 청록 원), EGT 게이지, N2·FF 숫자, FOB, 플랩/슬랫 표시(S/F, CONF),
        아래 메모(T.O/LDG MEMO, 경고는 빨강/호박).
 - SD: 비행 중 CRUISE 페이지(엔진 F.USED·OIL·VIB, 객실 압력·온도), 지상 WHEEL 페이지(브레이크 온도·기어), 하단 영구 데이터(TAT/SAT/UTC/GW/CG).
 - ISIS: 작은 자세·속도·고도.
 기존 표시기(넓은 PFD 등)는 숨김만 함(삭제 아님). ?noa320 로 끄기. */
(function(){'use strict';
if(/[?&]noa320/.test(location.search))return;
const GRN='#3cf03c',AMB='#ffb21a',CYN='#3ad6ff',MAG='#ff5cff',WHT='#f2f4f5',RED='#ff3a2a',YEL='#ffe23a',SKY='#2a7fd4',GND='#8a5a2b';
const D2R=Math.PI/180,N=512;
const mkC=()=>{const c=document.createElement('canvas');c.width=c.height=N*2;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=typeof MAXA!=='undefined'?MAXA:8;t.minFilter=THREE.LinearMipmapLinearFilter;return{c,g:c.getContext('2d'),t}};
const DU={pfd1:mkC(),nd1:mkC(),ewd:mkC(),sd:mkC(),nd2:mkC(),pfd2:mkC(),isis:mkC()};
const A=window.A320={DU,on:true,built:null};
/* ---------- 데이터 ---------- */
function data(){const a=att(),p=P.position,v=st.v,spd=Math.max(v.length(),.01),alt=p.y*3.281,rho=1.225*Math.exp(-Math.max(p.y,0)/8500),a0=340.3-.0045*Math.min(Math.max(p.y,0),11000);
 const m=(typeof EM!=='undefined'?EM:48000)+(st.fuel||0)+(st.pax|0)*95,fi=Math.floor(st.fp||0),c0=.2+FL[fi]+(FL[Math.min(3,fi+1)]-FL[fi])*((st.fp||0)-fi),
  vs1g=Math.sqrt(2*m*9.81/(rho*(typeof WA!=='undefined'?WA:125)*(c0+1.5)))*Math.sqrt(rho/1.225),
  trk=(Math.atan2(v.x,-v.z)/D2R+360)%360,gs=Math.hypot(v.x,v.z),gh=Math.max(0,terrain(p.x,p.z)),ra=(p.y-gh-(st.gd>.8?HG:HB)+1.5)*3.281;
 const vmax=[350,230,200,185,177][Math.min(4,Math.round((st.fp||0)*4/3))]||350;
 return{a,pi:a.pi/D2R,bk:a.bk/D2R,hd:a.hd,kt:Math.max(0,(st.ias||0)*1.944),mach:spd/a0,alt,vs:v.y*196.85,trk,gs:gs*1.944,tas:spd*1.944,ra,
  vls:vs1g*1.23*1.944,vmax,m,air:!!st.air,gpa:Math.atan2(v.y,Math.max(gs,1))/D2R}}
let spdPrev=0,trend=0;
/* ---------- 공통 그리기: 항공 표시기 서체 + LCD 발광 ---------- */
const FONT='"Arial Narrow","Helvetica Neue",Helvetica,Arial,sans-serif';
const fnt=f=>(f||'bold 22px m').replace(/"Courier New",monospace|monospace|m$/,FONT).replace(/^bold /,'600 ');
const T=(g,s,x,y,c,f,al)=>{if(s==null||s==='')return;g.fillStyle=c;g.font=fnt(f);g.textAlign=al||'center';g.shadowColor=c;g.shadowBlur=3;g.fillText(s,x,y);g.shadowBlur=0};
const L=(g,x1,y1,x2,y2,c,w)=>{g.strokeStyle=c;g.lineWidth=w||2;g.lineCap='round';g.shadowColor=c;g.shadowBlur=2.5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.shadowBlur=0};
const bezel=g=>{g.setTransform(2,0,0,2,0,0);g.shadowBlur=0;g.fillStyle='#030507';g.fillRect(0,0,N,N)};
const box=(g,x,y,w,h,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw||2;g.shadowColor=c;g.shadowBlur=2.5;g.strokeRect(x,y,w,h);g.shadowBlur=0};
const tri=(g,pts,c)=>{g.fillStyle=c;g.shadowColor=c;g.shadowBlur=2;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();g.shadowBlur=0};
const tape=(g,x,y,w,h)=>{const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#4f565d');gr.addColorStop(.5,'#5d646b');gr.addColorStop(1,'#4f565d');g.fillStyle=gr;g.fillRect(x,y,w,h)};
/* ---------- PFD ---------- */
function fma(g,d){const cols=[0,100,200,304,408,512];for(let i=1;i<5;i++)L(g,cols[i],8,cols[i],62,'#9aa1a7',1.6);
 const thr=!ap.on||ap.noAt?(st.thr>.95?'MAN TOGA':''):(d.air?'SPEED':'');
 const ver=ap.on?(ap.appr?'G/S':ap.vsOn?'V/S':Math.abs(ap.altT*3.281-d.alt)<120?'ALT':(ap.altT*3.281>d.alt?'OP CLB':'OP DES')):'';
 const lat=ap.on?(ap.appr?'LOC':ap.nav?'NAV':'HDG'):'';
 if(thr){T(g,thr,50,30,thr==='MAN TOGA'?WHT:GRN,'bold 19px m');if(thr==='MAN TOGA')box(g,6,12,88,26,WHT,1.5)}
 T(g,ver,150,30,GRN,'bold 19px m');if(ap.on&&ap.vsOn&&!ap.appr)T(g,(ap.vsSel>0?'+':'')+Math.round(ap.vsSel*196.85/100)*100,150,54,CYN,'bold 17px m');
 if(ap.on&&!ap.appr&&!ap.vsOn&&Math.abs(ap.altT*3.281-d.alt)>=120)T(g,'ALT',150,54,CYN,'bold 17px m');
 T(g,lat,252,30,GRN,'bold 19px m');if(ap.on&&!ap.nav&&!ap.appr)T(g,'NAV',252,54,CYN,'bold 17px m');
 if(ap.appr){T(g,'CAT 3',356,28,WHT,'bold 17px m');T(g,'DUAL',356,50,WHT,'bold 17px m')}
 T(g,ap.on?'AP1':'',460,24,WHT,'bold 18px m');T(g,'1 FD 2',460,44,WHT,'bold 16px m');T(g,ap.on&&!ap.noAt?'A/THR':'',460,63,WHT,'bold 16px m')}
function attClip(g){const x0=104,x1=372,y0=94,y1=392;g.beginPath();g.moveTo(x0,y0+26);g.quadraticCurveTo((x0+x1)/2,y0-26,x1,y0+26);g.lineTo(x1,y1-26);g.quadraticCurveTo((x0+x1)/2,y1+26,x0,y1-26);g.closePath()}
function pfd(g,d){bezel(g);fma(g,d);
 const cx=238,cy=243,ppd=5.6,R=150;
 // 자세 구(球)
 g.save();attClip(g);g.clip();g.translate(cx,cy);g.rotate(-d.bk*D2R);const off=d.pi*ppd;
 let gr=g.createLinearGradient(0,-500+off,0,off);gr.addColorStop(0,'#0b4fa8');gr.addColorStop(1,'#2f8ce6');g.fillStyle=gr;g.fillRect(-500,-900+off,1000,900);
 gr=g.createLinearGradient(0,off,0,off+420);gr.addColorStop(0,'#8a5427');gr.addColorStop(1,'#5a3414');g.fillStyle=gr;g.fillRect(-500,off,1000,900);
 L(g,-500,off,500,off,WHT,2.4);
 // 수평선 위 헤딩 눈금
 for(let h=-30;h<=30;h+=10){const x=(h)*5.6;L(g,x,off,x,off+7,WHT,1.6)}
 // 피치 사다리(가운데 창 안만)
 g.save();g.beginPath();g.arc(0,0,118,0,7);g.clip();
 for(let k=-40;k<=40;k+=2.5){if(!k)continue;const y=off-k*ppd;if(Math.abs(y)>140)continue;const w=k%10===0?72:k%5===0?40:18;L(g,-w/2,y,w/2,y,WHT,2);
  if(k%10===0){T(g,String(Math.abs(k)),-w/2-17,y+7,WHT,'bold 17px m');T(g,String(Math.abs(k)),w/2+17,y+7,WHT,'bold 17px m')}}
 g.restore();g.restore();
 // 롤 눈금(고정)
 g.save();g.translate(cx,cy);const RR=128;
 for(const r of[-45,-30,-20,-10,10,20,30,45]){const q=(r-90)*D2R,r1=RR+(Math.abs(r)>=30?18:11);L(g,Math.cos(q)*RR,Math.sin(q)*RR,Math.cos(q)*r1,Math.sin(q)*r1,WHT,2.4)}
 tri(g,[0,-RR-1,-9,-RR-15,9,-RR-15],YEL);
 for(const s of[-1,1]){const q=(s*67-90)*D2R;for(const o of[-3,3]){const qq=q+o*.005;L(g,Math.cos(qq)*(RR+3),Math.sin(qq)*(RR+3),Math.cos(qq)*(RR+13),Math.sin(qq)*(RR+13),GRN,2)}}
 // 롤 지시 + 슬립
 g.rotate(-d.bk*D2R);tri(g,[0,-RR+2,-10,-RR+16,10,-RR+16],YEL);const sl=cl((st.wy||0)*90,-16,16);g.fillStyle=YEL;g.fillRect(-11+sl,-RR+19,22,6);
 g.restore();
 // FD 바(녹색) - AP 사용 중
 if(ap.on){const fv=cl(((ap.altT*3.281-d.alt)/400)*-12,-40,40),fh=cl(((((ap.hdgT-d.hd)+540)%360)-180)*1.6,-40,40);L(g,cx-60,cy+fv,cx+60,cy+fv,GRN,3);L(g,cx+fh,cy-60,cx+fh,cy+60,GRN,3)}
 // 기체 기호
 g.lineJoin='miter';for(const s of[-1,1]){const xa=s>0?cx+48:cx-108;g.fillStyle='#000';g.fillRect(xa,cy-5,60,10);g.fillRect(s>0?cx+48:cx-56,cy-5,8,24);g.strokeStyle=YEL;g.lineWidth=2.6;g.shadowColor=YEL;g.shadowBlur=2;g.strokeRect(xa,cy-5,60,10);g.strokeRect(s>0?cx+48:cx-56,cy+5,8,14);g.shadowBlur=0}
 g.fillStyle='#000';g.fillRect(cx-5,cy-5,10,10);g.strokeStyle=YEL;g.lineWidth=2.6;g.strokeRect(cx-5,cy-5,10,10);
 // ILS 편차
 if(ap.appr&&st.tgt!=null){try{const q=ils();if(q&&q.d>0&&q.d<25000){const lo=cl(-q.x/(q.rw.w*.9),-1.2,1.2),gs=cl((q.h-q.gs)/50,-1.2,1.2);
   for(const k of[-2,-1,1,2]){g.strokeStyle=WHT;g.lineWidth=2;g.beginPath();g.arc(cx+k*42,cy+136,4,0,7);g.stroke();g.beginPath();g.arc(cx+146,cy+k*42,4,0,7);g.stroke()}
   tri(g,[cx+lo*84,cy+128,cx+lo*84+8,cy+136,cx+lo*84,cy+144,cx+lo*84-8,cy+136],MAG);tri(g,[cx+146,cy+gs*84-8,cx+154,cy+gs*84,cx+146,cy+gs*84+8,cx+138,cy+gs*84],MAG);
   T(g,'ILS',22,440,MAG,'bold 16px m','left');T(g,q.rw.sn,22,460,MAG,'bold 16px m','left');T(g,(q.d/1852).toFixed(1)+'NM',22,480,MAG,'bold 16px m','left')}}catch(e){}}
 // 전파고도
 if(d.air&&d.ra<2500){T(g,String(d.ra<50?Math.round(d.ra):Math.round(d.ra/10)*10),cx,cy+118,d.ra<400?AMB:GRN,'bold 26px m')}
 // ===== 속도 테이프 =====
 const sx=22,sw=70,sy0=96,sh=294,kpp=4.4;tape(g,sx,sy0,sw,sh);
 g.save();g.beginPath();g.rect(sx,sy0,sw+20,sh);g.clip();
 for(let s=Math.floor((d.kt-40)/5)*5;s<=d.kt+40;s+=5){if(s<30)continue;const y=cy-(s-d.kt)*kpp;L(g,sx+sw-(s%10?7:13),y,sx+sw,y,WHT,2);if(s%20===0)T(g,String(s).padStart(3,'0'),sx+sw-18,y+7,WHT,'bold 20px m','right')}
 if(d.air){const yv=cy-(d.vls-d.kt)*kpp;g.fillStyle=AMB;g.fillRect(sx+sw-3,yv,3,sy0+sh-yv);
  const ym=cy-(d.vmax-d.kt)*kpp;for(let y=ym;y>sy0-12;y-=14){g.fillStyle=RED;g.fillRect(sx+sw-7,y-7,7,7);g.fillStyle='#000';g.fillRect(sx+sw-7,y-14,7,7)}}
 const tgs=ap.on?ap.spdT*1.944:null;if(tgs){const y=cl(cy-(tgs-d.kt)*kpp,sy0+4,sy0+sh-4);tri(g,[sx+sw+2,y,sx+sw+16,y-9,sx+sw+16,y+9],MAG)}
 g.restore();
 trend+=((d.kt-spdPrev)*30*10-trend)*.08;spdPrev=d.kt;
 if(Math.abs(trend)>2){const y2=cy-cl(trend,-70,70)*kpp;L(g,sx+sw+8,cy,sx+sw+8,y2,YEL,2.6);const s=Math.sign(trend);tri(g,[sx+sw+8,y2-s*2,sx+sw+2,y2+s*10,sx+sw+14,y2+s*10],YEL)}
 L(g,sx-8,cy,sx+sw+8,cy,YEL,3.6);tri(g,[sx+sw+4,cy,sx+sw+18,cy-8,sx+sw+18,cy+8],YEL);
 if(d.air&&d.mach>.45)T(g,'.'+String(Math.round(d.mach*1000)).padStart(3,'0').slice(0,2),sx+sw/2,sy0+sh+30,GRN,'bold 22px m');
 // ===== 고도 테이프 =====
 const ax=388,aw=60,fpp=.46;tape(g,ax,sy0,aw,sh);
 g.save();g.beginPath();g.rect(ax-16,sy0,aw+20,sh);g.clip();
 for(let h=Math.floor((d.alt-400)/100)*100;h<=d.alt+400;h+=100){const y=cy-(h-d.alt)*fpp;L(g,ax,y,ax+(h%500?8:14),y,WHT,2);if(h%500===0)T(g,String(Math.round(h/100)).padStart(3,'0'),ax+aw-4,y+7,WHT,'bold 20px m','right')}
 if(d.air){const gy=cy+(d.ra)*fpp;if(gy<sy0+sh){g.fillStyle='rgba(255,58,42,.85)';g.fillRect(ax+aw-8,gy,8,sy0+sh-gy)}}
 const at=ap.on?ap.altT*3.281:null;if(at!=null){const y=cl(cy-(at-d.alt)*fpp,sy0+14,sy0+sh-14);box(g,ax+2,y-14,22,28,CYN,2.4)}
 g.restore();if(at!=null)T(g,String(Math.round(at/100)*100),ax+aw/2,sy0-6,CYN,'bold 20px m');
 // 고도창 + 굴러가는 끝 두 자리
 const ah=Math.max(0,d.alt);g.fillStyle='#000';g.fillRect(ax-6,cy-22,aw+4,44);g.fillRect(ax+aw-4,cy-38,34,76);
 T(g,String(Math.floor(ah/100)).padStart(3,'0'),ax+aw-6,cy+10,GRN,'bold 28px m','right');
 g.save();g.beginPath();g.rect(ax+aw-4,cy-38,34,76);g.clip();const f20=(ah%100)/20,base=Math.floor(f20);for(let k=-2;k<=2;k++){const v=((base+k)*20+100)%100,y=cy+8-(k-(f20-base))*26;T(g,String(v).padStart(2,'0'),ax+aw+13,y,GRN,'bold 22px m')}g.restore();
 box(g,ax-6,cy-22,aw+4,44,YEL,2.6);box(g,ax+aw-4,cy-38,34,76,YEL,2.6);
 // ===== V/S =====
 const vx=481;g.fillStyle='#4f565d';g.beginPath();g.moveTo(vx,sy0+30);g.lineTo(vx+30,sy0+70);g.lineTo(vx+30,sy0+sh-70);g.lineTo(vx,sy0+sh-30);g.closePath();g.fill();
 const vsy=v=>cy-Math.sign(v)*Math.min(118,(1-Math.exp(-Math.abs(v)/1600))*150);
 for(const k of[-6,-2,-1,1,2,6]){const y=vsy(k*1000);L(g,vx,y,vx+(Math.abs(k)===1?8:12),y,WHT,2);T(g,String(Math.abs(k)),vx+20,y+6,WHT,'bold 15px m')}L(g,vx,cy,vx+14,cy,YEL,3);
 const vy=vsy(d.vs);L(g,vx+60,cy,vx+4,vy,Math.abs(d.vs)>6000?AMB:GRN,3.4);
 if(Math.abs(d.vs)>200){g.fillStyle='#000';const by=vy+(d.vs>0?-30:8);g.fillRect(vx+4,by,30,22);T(g,String(Math.round(Math.abs(d.vs)/100)).padStart(2,'0'),vx+19,by+18,GRN,'bold 18px m')}
 // ===== 헤딩 테이프 =====
 const hy=402,hw=250;tape(g,cx-hw/2,hy,hw,40);g.save();g.beginPath();g.rect(cx-hw/2,hy,hw,40);g.clip();
 for(let h=Math.floor(d.hd/5)*5-30;h<=d.hd+30;h+=5){const x=cx+(h-d.hd)*5.6,hh=((h%360)+360)%360;L(g,x,hy,x,hy+(h%10===0?12:7),WHT,2);if(hh%10===0)T(g,String(hh/10),x,hy+33,WHT,(hh%30===0?'bold 22px':'bold 17px')+' m')}
 if(ap.on&&!ap.nav){const x=cx+((((ap.hdgT-d.hd)+540)%360)-180)*5.6;tri(g,[x,hy,x-9,hy-1+14,x+9,hy-1+14],CYN)}
 {const x=cx+((((d.trk-d.hd)+540)%360)-180)*5.6;if(d.gs>30&&Math.abs(x-cx)<hw/2-5){g.strokeStyle=GRN;g.lineWidth=2.4;g.beginPath();g.moveTo(x,hy+2);g.lineTo(x+7,hy+11);g.lineTo(x,hy+20);g.lineTo(x-7,hy+11);g.closePath();g.stroke()}}
 g.restore();L(g,cx,hy-16,cx,hy+18,YEL,3.6);
 // 기압
 g.fillStyle='#000';g.fillRect(ax-2,sy0+sh+14,64,26);box(g,ax-2,sy0+sh+14,64,26,YEL,2);T(g,'STD',ax+30,sy0+sh+34,CYN,'bold 20px m');
 if(st.stall){T(g,'STALL',cx,cy+70,RED,'bold 28px m')}}
/* ---------- ND ---------- */
const NDR={r:[10,20,40,80,160],i:2,terr:true};
// EGPWS 지형 표시(TERR ON ND): 기체 기준 격자를 좌우로 훑으며(실기처럼 스윕) 높이를 표본 → 점 밀도/색으로
const TG={nx:104,ny:52,h:new Float32Array(104*52).fill(-1e4),col:0,dir:1,key:'',c:null,g:null,mx:-1e4,mn:1e4,peak:false};
TG.c=document.createElement('canvas');TG.c.width=1320;TG.c.height=660;TG.g=TG.c.getContext('2d');
function terrSweep(d){const cx=330,cy=330,R=330,rng=NDR.r[NDR.i]*1852,pxm=R/rng,h=d.hd*D2R,p=P.position,key=NDR.i+'';
 if(key!==TG.key){TG.key=key;TG.h.fill(-1e4);TG.col=0;TG.dir=1;TG.g.clearRect(0,0,1320,660)}
 const fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h),cw=660/TG.nx,ch=330/TG.ny,alt=d.alt,gd=st.gd>.5;
 for(let n=0;n<2;n++){const i=TG.col;let mx=-1e4,mn=1e4;
  for(let j=0;j<TG.ny;j++){const sx=(i+.5)*cw,sy=(j+.5)*ch,r=(sx-cx)/pxm,f=(cy-sy)/pxm;if((sx-cx)**2+(sy-cy)**2>R*R){TG.h[j*TG.nx+i]=-1e4;continue}
   const e=terrain(p.x+r*rx+f*fx,p.z+r*rz+f*fz)*3.281;TG.h[j*TG.nx+i]=e;if(e>mx)mx=e;if(e<mn)mn=e}
  // 이 열을 다시 칠함
  const g=TG.g;g.setTransform(2,0,0,2,0,0);g.clearRect(i*cw,0,cw+.5,330);
  for(let j=0;j<TG.ny;j++){const e=TG.h[j*TG.nx+i];if(e<=0)continue;const rel=e-alt;let c=null,dn=0;
   if(rel>2000){c='#ff2a1a';dn=.5}else if(rel>1000){c='#ffd21a';dn=.5}else if(rel>(gd?-250:-500)){c='#ffd21a';dn=.25}else if(rel>-1000){c='#2fd22f';dn=.5}else if(rel>-2000){c='#2fd22f';dn=.16}
   else if(TG.peak&&TG.mx>0){const k=e/TG.mx;if(k>.75){c='#2fd22f';dn=.55}else if(k>.4){c='#2fd22f';dn=.3}else if(k>.12){c='#2fd22f';dn=.12}}
   if(!c)continue;g.fillStyle=c;for(let a=0;a<3;a++)for(let b=0;b<3;b++){const hs=Math.abs(Math.sin((i*7.3+a*3.1)*12.9898+(j*5.7+b*2.3)*78.233)*43758.5)%1;if(hs<dn*1.25)g.fillRect(i*cw+(a+.5)*cw/3-1.1,j*ch+(b+.5)*ch/3-1.1,2.2,2.2)}}
  TG.col+=TG.dir;if(TG.col>=TG.nx||TG.col<0){TG.dir*=-1;TG.col+=TG.dir;
   // 스윕 끝: 최고/최저 갱신, 위험 지형이 없으면 PEAKS 모드
   let M=-1e4,m=1e4,hz=false;for(const e of TG.h){if(e<=-1e4)continue;if(e>M)M=e;if(e<m)m=e;if(e-alt>-2000)hz=true}TG.mx=M;TG.mn=m;TG.peak=!hz}}}
function nd(g,d){bezel(g);const cx=256,cy=420,R=330,rng=NDR.r[NDR.i]*1852,pxm=R/rng,hd=d.hd,p=P.position;
 const fwd=(x,z)=>{const dx=x-p.x,dz=z-p.z,h=hd*D2R,fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h);return[cx+(dx*rx+dz*rz)*pxm,cy-(dx*fx+dz*fz)*pxm]};
 g.save();g.beginPath();g.arc(cx,cy,R,Math.PI,2*Math.PI);g.lineTo(cx+R,N);g.lineTo(cx-R,N);g.closePath();g.clip();
 // 지형
 if(NDR.terr){g.drawImage(TG.c,0,0,1320,660,cx-R,cy-R,R*2,R)}
 // 거리 링 1/4·1/2·3/4 (흰 점선)
 g.setLineDash([3,7]);for(const k of[.25,.5,.75]){g.strokeStyle='rgba(242,244,245,.85)';g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,R*k,Math.PI*1.08,Math.PI*1.92);g.stroke()}g.setLineDash([]);
 // 다른 공항(자홍 별) + 활주로
 for(let i=0;i<RW.length;i++){const r=RW[i],[x,y]=fwd(r.x,r.z);if(x<-60||x>N+60||y<-60||y>N+60)continue;const dst=i===st.tgt;
  const[x1,y1]=fwd(r.x,r.z-r.len/2),[x2,y2]=fwd(r.x,r.z+r.len/2);
  if(dst||Math.hypot(x2-x1,y2-y1)>14){const nx=-(y2-y1),ny=x2-x1,l=Math.hypot(nx,ny)||1,o=Math.max(2.2,(r.w||60)*pxm*.5);g.strokeStyle=WHT;g.lineWidth=1.8;g.shadowColor=WHT;g.shadowBlur=2;g.beginPath();g.moveTo(x1+nx/l*o,y1+ny/l*o);g.lineTo(x2+nx/l*o,y2+ny/l*o);g.lineTo(x2-nx/l*o,y2-ny/l*o);g.lineTo(x1-nx/l*o,y1-ny/l*o);g.closePath();g.stroke();g.shadowBlur=0}
  else{g.strokeStyle=MAG;g.lineWidth=2.2;for(let k=0;k<4;k++){const q=k*Math.PI/4;L(g,x-Math.cos(q)*8,y-Math.sin(q)*8,x+Math.cos(q)*8,y+Math.sin(q)*8,MAG,2.2)}}
  T(g,r.sn,x+14,y-10,dst?WHT:MAG,'bold 15px m','left')}
 // 비행 계획: 기체 → 목적지 활주로 진입점(녹색 실선), 목적지(흰 글자)
 if(st.tgt!=null&&RW[st.tgt]){const r=RW[st.tgt];const ez=r.z+r.len/2*(p.z>r.z?1:-1),fz=ez+(p.z>r.z?1:-1)*9000;const[a1,b1]=fwd(r.x,fz),[a2,b2]=fwd(r.x,ez);
  L(g,cx,cy,a1,b1,GRN,2.6);L(g,a1,b1,a2,b2,GRN,2.6);g.strokeStyle=GRN;g.lineWidth=2;g.beginPath();g.moveTo(a1,b1-7);g.lineTo(a1+7,b1);g.lineTo(a1,b1+7);g.lineTo(a1-7,b1);g.closePath();g.stroke();T(g,'FF'+r.sn.slice(0,3),a1+12,b1+5,WHT,'bold 15px m','left')}
 g.restore();
 T(g,String(NDR.r[NDR.i]/2),cx-R*.5*.83-12,cy-R*.5*.55,CYN,'bold 15px m');T(g,String(NDR.r[NDR.i]*3/4),cx-R*.75*.83-12,cy-R*.75*.55,CYN,'bold 15px m');
 // 나침반 호
 g.strokeStyle=WHT;g.lineWidth=2.5;g.shadowColor=WHT;g.shadowBlur=2;g.beginPath();g.arc(cx,cy,R,Math.PI*1.2,Math.PI*1.8);g.stroke();g.shadowBlur=0;
 for(let h=Math.ceil((hd-55)/5)*5;h<=hd+55;h+=5){const q=(h-hd-90)*D2R,l=h%10===0?16:9;if(Math.abs(h-hd)>54)continue;L(g,cx+Math.cos(q)*R,cy+Math.sin(q)*R,cx+Math.cos(q)*(R-l),cy+Math.sin(q)*(R-l),WHT,2);
  const hh=((h%360)+360)%360;if(hh%10===0){g.save();g.translate(cx+Math.cos(q)*(R-30),cy+Math.sin(q)*(R-30));g.rotate(q+Math.PI/2);T(g,String(hh/10),0,8,WHT,hh%30===0?'bold 22px m':'bold 16px m');g.restore()}}
 // 기준선/트랙/선택 헤딩
 L(g,cx,cy-R-22,cx,cy-R+2,YEL,4);
 {const q=(d.trk-hd-90)*D2R;if(d.gs>30){g.save();g.translate(cx+Math.cos(q)*(R-2),cy+Math.sin(q)*(R-2));g.rotate(q+Math.PI/2);g.strokeStyle=GRN;g.lineWidth=2.5;g.shadowColor=GRN;g.shadowBlur=2;g.beginPath();g.moveTo(0,-9);g.lineTo(6,0);g.lineTo(0,9);g.lineTo(-6,0);g.closePath();g.stroke();g.restore()}}
 if(ap.on&&!ap.nav){const q=((((ap.hdgT-hd)+540)%360)-180-90)*D2R;g.save();g.translate(cx+Math.cos(q)*(R+4),cy+Math.sin(q)*(R+4));g.rotate(q+Math.PI/2);tri(g,[0,0,-9,-14,9,-14],CYN);g.restore()}
 // 기체 기호(노랑)
 L(g,cx,cy-28,cx,cy+22,YEL,4.4);L(g,cx-26,cy-9,cx+26,cy-9,YEL,4.4);L(g,cx-10,cy+16,cx+10,cy+16,YEL,4);
 // 좌상단 GS/TAS/바람
 T(g,'GS',8,26,WHT,'bold 15px m','left');T(g,String(Math.round(d.gs)),36,26,GRN,'bold 20px m','left');T(g,'TAS',84,26,WHT,'bold 15px m','left');T(g,String(Math.round(d.tas)),118,26,GRN,'bold 20px m','left');
 try{if(window.WX&&WX.vec){const W=new THREE.Vector3();WX.vec(W,p,performance.now()/1000,500,1);const ws=Math.hypot(W.x,W.z)*1.944,wf=(Math.atan2(-W.x,W.z)/D2R+360)%360;T(g,String(Math.round(wf)).padStart(3,'0')+'/'+Math.round(ws),8,50,GRN,'bold 18px m','left');
   if(ws>2){const q=(wf+180-hd)*D2R;g.save();g.translate(24,84);g.rotate(q);L(g,0,-16,0,16,GRN,3);tri(g,[0,18,-6,7,6,7],GRN);g.restore()}}}catch(e){}
 // 우상단 TO 지점
 if(st.tgt!=null&&RW[st.tgt]){const r=RW[st.tgt],dn=Math.hypot(r.x-p.x,r.z-p.z)/1852,br=((Math.atan2(r.x-p.x,-(r.z-p.z))/D2R)+360)%360;
  T(g,r.sn,N-96,26,WHT,'bold 18px m','right');T(g,String(Math.round(br)).padStart(3,'0')+'°',N-8,26,GRN,'bold 18px m','right');T(g,dn.toFixed(dn<10?1:0),N-34,50,GRN,'bold 20px m','right');T(g,'NM',N-8,50,CYN,'bold 14px m','right');
  if(d.gs>40){const mn=dn/d.gs*60,dt=new Date(Date.now()+mn*60000);T(g,String(dt.getUTCHours()).padStart(2,'0')+':'+String(dt.getUTCMinutes()).padStart(2,'0'),N-8,74,GRN,'bold 18px m','right')}}
 // 하단: 지형 표시 상태(청록 TERR), PEAKS 최고/최저 고도
 if(NDR.terr){T(g,'TERR',N-8,N-44,CYN,'bold 16px m','right');if(TG.peak&&TG.mx>0){T(g,String(Math.round(TG.mx/100)).padStart(3,'0'),N-8,N-24,GRN,'bold 16px m','right');T(g,String(Math.max(0,Math.round(TG.mn/100))).padStart(3,'0'),N-8,N-6,GRN,'bold 16px m','right')}}
 T(g,'VOR1',8,N-30,WHT,'bold 15px m','left');T(g,'---',8,N-10,GRN,'bold 15px m','left')}
/* ---------- E/WD ---------- */
// A320 N1/EGT 원호 게이지: 흰 눈금(안쪽 5·10 숫자), 빨간 한계 구간, 녹색 바늘, 회색 테두리 숫자창(소수점 작은 글자), 청록 추력 레버 원
function gauge(g,x,y,r,val,max,amb,red,lab,txt,cmd){const a0=Math.PI*.78,a1=Math.PI*2.02,ang=v=>a0+(a1-a0)*cl(v/max,0,1);
 g.shadowColor=WHT;g.shadowBlur=2;g.strokeStyle=WHT;g.lineWidth=3.2;g.beginPath();g.arc(x,y,r,a0,ang(red||max));g.stroke();
 if(red){g.strokeStyle=RED;g.shadowColor=RED;g.lineWidth=6;g.beginPath();g.arc(x,y,r,ang(red),a1);g.stroke()}g.shadowBlur=0;
 const nt=max>500?5:max/10;for(let k=0;k<=nt;k++){const v=max>500?k*max/5:k*10;if(v>max)break;const q=ang(v),big=max>500||k%5===0;L(g,x+Math.cos(q)*r,y+Math.sin(q)*r,x+Math.cos(q)*(r-(big?10:6)),y+Math.sin(q)*(r-(big?10:6)),WHT,big?2.4:1.6);
  if(max<=200&&(k===5||k===10))T(g,String(k),x+Math.cos(q)*(r-20),y+Math.sin(q)*(r-20)+6,WHT,'bold 15px m')}
 const q=ang(val);g.strokeStyle=GRN;g.lineWidth=4;g.shadowColor=GRN;g.shadowBlur=3;g.beginPath();g.moveTo(x+Math.cos(q)*r*.22,y+Math.sin(q)*r*.22);g.lineTo(x+Math.cos(q)*(r+6),y+Math.sin(q)*(r+6));g.stroke();g.shadowBlur=0;
 if(cmd!=null){const c=ang(cmd);g.strokeStyle=CYN;g.lineWidth=2.4;g.shadowColor=CYN;g.shadowBlur=2;g.beginPath();g.arc(x+Math.cos(c)*(r+11),y+Math.sin(c)*(r+11),5,0,7);g.stroke();g.shadowBlur=0}
 // 숫자창
 const bw=max>500?58:76,bh=max>500?26:32;g.fillStyle='#000';g.fillRect(x+2,y+4,bw,bh);g.strokeStyle='#8f969c';g.lineWidth=2;g.strokeRect(x+2,y+4,bw,bh);
 const dot=txt.indexOf('.');if(dot>0){T(g,txt.slice(0,dot),x+bw-22,y+bh,GRN,max>500?'bold 21px m':'bold 27px m','right');T(g,txt.slice(dot),x+bw-4,y+bh,GRN,'bold 19px m','right')}else T(g,txt,x+bw-5,y+bh-(max>500?3:1),GRN,max>500?'bold 21px m':'bold 27px m','right')}
function ewd(g,d){bezel(g);{const lim=d.air?(d.alt<1500&&st.thr>.9?'TOGA':'CL'):'TOGA',lv=lim==='TOGA'?'95.0':(89.4-Math.max(0,d.alt-20000)/1e4).toFixed(1);T(g,lim,N-74,22,CYN,'bold 17px m','right');T(g,lv,N-24,22,GRN,'bold 19px m','right');T(g,'%',N-8,22,CYN,'bold 14px m','right')}const n1=[0,1].map(i=>(st.cut&&st.cut[i])?Math.max(0,(st.n1[i]||0)*100*.3):(st.n1[i]||0)*100);
 for(let i=0;i<2;i++){const x=i?360:120;const n=n1[i],off=st.cut&&st.cut[i];
  if(off&&n<2){T(g,'XX',x+30,110,AMB,'bold 26px monospace')}else gauge(g,x,92,62,n,110,null,100,'N1',n.toFixed(1),(st.thr||0)*100);
  const egt=off?20:380+n*4.6+(st.fire&&st.fire[i]>0?400:0);gauge(g,x,232,44,egt,1100,null,1060,'EGT',String(Math.round(egt)))}
 T(g,'N1',240,96,WHT,'bold 18px monospace');T(g,'%',240,118,CYN,'bold 15px monospace');T(g,'EGT',240,232,WHT,'bold 18px monospace');T(g,'°C',240,252,CYN,'bold 15px monospace');
 const n2=[0,1].map(i=>st.cut&&st.cut[i]?0:58+(st.n1[i]||0)*41),ff=[0,1].map(i=>st.cut&&st.cut[i]?0:Math.round((typeof FB!=='undefined'?FB:6)*(.05+1.1*Math.max(0,((st.n1[i]||0)-.2)/.8))*3600));
 T(g,n2[0].toFixed(1),150,306,GRN,'bold 22px monospace');T(g,'N2',240,306,WHT,'bold 18px monospace');T(g,n2[1].toFixed(1),390,306,GRN,'bold 22px monospace');
 T(g,String(ff[0]),150,338,GRN,'bold 22px monospace');T(g,'FF',240,338,WHT,'bold 18px monospace');T(g,'KG/H',240,356,CYN,'bold 13px monospace');T(g,String(ff[1]),390,338,GRN,'bold 22px monospace');
 L(g,0,372,N,372,WHT,2);
 // FOB / 플랩
 T(g,'FOB :',12,402,WHT,'bold 18px monospace','left');T(g,String(Math.round((st.fuel||0)/10)*10),96,402,GRN,'bold 22px monospace','left');T(g,'KG',190,402,CYN,'bold 15px monospace','left');
 {const fp=st.fp||0,conf=['0','1','2','3','FULL'][Math.min(4,Math.round(fp*4/3))];T(g,'S',318,394,WHT,'bold 16px monospace');T(g,'F',468,394,WHT,'bold 16px monospace');T(g,'FLAP',393,394,WHT,'bold 15px monospace');
  for(let k=0;k<4;k++){g.fillStyle='#8a9096';g.fillRect(336+k*14,404+k*4,4,4);g.fillRect(410+k*14,404+k*4,4,4)}g.fillStyle=GRN;const sx=cl(fp/3,0,1);g.beginPath();g.moveTo(388-sx*50,402+sx*14);g.lineTo(380-sx*50,410+sx*14);g.lineTo(396-sx*50,410+sx*14);g.fill();g.beginPath();g.moveTo(398+sx*60,402+sx*14);g.lineTo(390+sx*60,410+sx*14);g.lineTo(406+sx*60,410+sx*14);g.fill();T(g,fp>.05?conf:'',393,436,GRN,'bold 18px monospace')}
 L(g,0,446,N,446,WHT,2);
 // 메모
 const memo=[],warn=[];
 if(st.fire&&(st.fire[0]>0||st.fire[1]>0))warn.push(['ENG '+(st.fire[0]>0?1:2)+' FIRE',RED]);
 if(st.cut&&(st.cut[0]||st.cut[1])&&st.air)warn.push(['ENG '+(st.cut[0]?1:2)+' SHUT DOWN',AMB]);
 if(st.stall)warn.push(['STALL',RED]);if(window.PHYS&&PHYS.nz>2.5)warn.push(['OVERSTRESS',RED]);
 if((st.fuel||0)<1500)warn.push(['FUEL LO LVL',AMB]);
 if(!st.air&&!st.hasTO)memo.push('T.O','  AUTO BRK MAX','  SIGNS ON','  SPLRS ARM','  FLAPS T.O','  T.O CONFIG NORM');
 else if(d.air&&d.alt<2000&&(st.gd>.5||(st.fp||0)>1))memo.push('LDG','  GEAR '+(st.gd>.9?'DN':'DN.....'),'  SIGNS ON','  SPLRS ARM','  FLAPS '+((st.fp||0)>2.5?'FULL':'.....FULL'));
 else{if(st.pax)memo.push('SEAT BELTS');if(ap.on)memo.push('');}
 let y=472;for(const w of warn){T(g,w[0],12,y,w[1],'bold 18px monospace','left');y+=22}
 for(const m of memo){if(y>N-6)break;T(g,m,warn.length?260:12,warn.length?472+(memo.indexOf(m))*22:y,m==='T.O'||m==='LDG'?WHT:CYN,'bold 17px monospace','left');if(!warn.length)y+=22}}
/* ---------- SD ---------- */
function sd(g,d){bezel(g);const page=d.air?'CRUISE':'WHEEL';T(g,page,N/2,30,WHT,'bold 22px monospace');L(g,N/2-56,36,N/2+56,36,WHT,2);
 if(d.air){T(g,'ENG',40,76,WHT,'bold 18px monospace','left');T(g,'F.USED',N/2,104,WHT,'bold 16px monospace');T(g,'KG',N/2,124,CYN,'bold 14px monospace');
  const used=Math.max(0,(A.fuel0||st.fuel||0)-(st.fuel||0));for(const s of[-1,1]){const x=N/2+s*140;T(g,String(Math.round(used/20)*10),x,110,GRN,'bold 22px monospace');T(g,(st.cut&&st.cut[s>0?1:0]?0:12.5+(st.n1[s>0?1:0]||0)*3).toFixed(1),x,170,GRN,'bold 22px monospace');T(g,(st.cut&&st.cut[s>0?1:0]?0:.6+(st.n1[s>0?1:0]||0)*.4).toFixed(1),x,224,GRN,'bold 20px monospace')}
  T(g,'OIL',N/2,166,WHT,'bold 16px monospace');T(g,'QT',N/2,184,CYN,'bold 14px monospace');T(g,'VIB N1',N/2,222,WHT,'bold 15px monospace');
  L(g,20,250,N-20,250,WHT,2);T(g,'AIR',40,280,WHT,'bold 18px monospace','left');
  const ca=Math.min(8000,d.alt*.26),dp=Math.max(0,(d.alt-ca)/2000*.95);T(g,'LDG ELEV AUTO',300,280,WHT,'bold 15px monospace');T(g,'0',460,280,GRN,'bold 18px monospace');
  T(g,'ΔP',70,320,WHT,'bold 16px monospace');T(g,dp.toFixed(1),70,346,GRN,'bold 22px monospace');T(g,'CAB V/S',220,320,WHT,'bold 16px monospace');T(g,String(Math.round(cl(d.vs*.3,-750,750)/50)*50),220,346,GRN,'bold 22px monospace');T(g,'CAB ALT',390,320,WHT,'bold 16px monospace');T(g,String(Math.round(ca/50)*50),390,346,GRN,'bold 22px monospace');
  T(g,'CKPT 22   FWD 23   AFT 22 °C',N/2,392,GRN,'bold 16px monospace')}
 else{T(g,'BRAKES',N/2,70,WHT,'bold 18px monospace');const bt=Math.round(A.bt||0);for(const x of[90,170,342,422]){T(g,String(bt),x,110,bt>300?AMB:GRN,'bold 20px monospace');g.strokeStyle='#8a9096';g.lineWidth=2;g.strokeRect(x-30,124,60,44)}
  T(g,'°C',N/2,110,CYN,'bold 14px monospace');T(g,'REL',N/2,150,WHT,'bold 14px monospace');
  for(const[x,y]of[[N/2,210],[130,250],[N/2+126,250]]){g.fillStyle=st.gd>.9?GRN:st.gd>.1?AMB:'#333';for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-20+k*14,y);g.lineTo(x-12+k*14,y+16);g.lineTo(x-28+k*14,y+16);g.fill()}}
  T(g,'NORM',N/2,300,GRN,'bold 18px monospace');T(g,'AUTO BRK',N/2,340,WHT,'bold 16px monospace');T(g,st.brake?'ON':'MAX',N/2,364,GRN,'bold 18px monospace')}
 L(g,0,420,N,420,WHT,2);L(g,170,420,170,N,WHT,2);L(g,342,420,342,N,WHT,2);
 const sat=Math.round(15-d.alt*.00198),tat=Math.round(sat+d.tas*d.tas/7592/1.94/1.94*0+d.mach*d.mach*(273+sat)*.2);
 T(g,'TAT',14,450,WHT,'bold 16px monospace','left');T(g,(tat>0?'+':'')+tat,70,450,GRN,'bold 18px monospace','left');T(g,'°C',120,450,CYN,'bold 14px monospace','left');
 T(g,'SAT',14,480,WHT,'bold 16px monospace','left');T(g,(sat>0?'+':'')+sat,70,480,GRN,'bold 18px monospace','left');T(g,'°C',120,480,CYN,'bold 14px monospace','left');
 const now=new Date();T(g,String(now.getUTCHours()).padStart(2,'0')+' H '+String(now.getUTCMinutes()).padStart(2,'0'),N/2,470,GRN,'bold 22px monospace');
 T(g,'GW',354,450,WHT,'bold 16px monospace','left');T(g,String(Math.round(d.m/100)*100),400,450,GRN,'bold 18px monospace','left');T(g,'CG',354,480,WHT,'bold 16px monospace','left');T(g,'27.5',400,480,GRN,'bold 18px monospace','left');T(g,'%',460,480,CYN,'bold 14px monospace','left')}
/* ---------- ISIS ---------- */
// 통합 대기계기: 자세(피치 눈금·롤 눈금), 왼쪽 속도 테이프, 오른쪽 고도 테이프, 노란 기준, 아래 기압·위 마하
function isis(g,d){bezel(g);const cx=256,cy=262,ppd=6.4;
 g.save();g.beginPath();g.rect(0,40,N,N-80);g.clip();g.translate(cx,cy);g.rotate(-d.bk*D2R);const off=d.pi*ppd;
 let gr=g.createLinearGradient(0,-400+off,0,off);gr.addColorStop(0,'#0d4c9e');gr.addColorStop(1,'#2f86e0');g.fillStyle=gr;g.fillRect(-500,-900+off,1000,900);
 gr=g.createLinearGradient(0,off,0,off+300);gr.addColorStop(0,'#8a5427');gr.addColorStop(1,'#5a3414');g.fillStyle=gr;g.fillRect(-500,off,1000,900);L(g,-500,off,500,off,WHT,2.6);
 g.save();g.beginPath();g.rect(-90,-150,180,280);g.clip();
 for(let k=-30;k<=30;k+=2.5){if(!k)continue;const y=off-k*ppd,w=k%10===0?90:k%5===0?50:22;L(g,-w/2,y,w/2,y,WHT,2.2);if(k%10===0){T(g,String(Math.abs(k)),-w/2-16,y+7,WHT,'bold 18px m');T(g,String(Math.abs(k)),w/2+16,y+7,WHT,'bold 18px m')}}g.restore();g.restore();
 // 롤 눈금
 g.save();g.translate(cx,cy);for(const a of[-45,-30,-20,-10,0,10,20,30,45]){const q=(a-90)*D2R,l=a%30===0||!a?16:9;L(g,Math.cos(q)*150,Math.sin(q)*150,Math.cos(q)*(150+l),Math.sin(q)*(150+l),WHT,2.4)}
 g.strokeStyle=WHT;g.lineWidth=2.2;g.beginPath();g.arc(0,0,150,(-135)*D2R,(-45)*D2R);g.stroke();g.rotate(-d.bk*D2R);tri(g,[0,-148,-10,-130,10,-130],YEL);g.restore();
 // 기체 기호
 g.fillStyle='#000';g.fillRect(cx-82,cy-5,52,12);g.fillRect(cx+30,cy-5,52,12);g.fillStyle=YEL;g.fillRect(cx-80,cy-3,48,8);g.fillRect(cx+32,cy-3,48,8);g.fillRect(cx-5,cy-5,10,10);
 // 속도 테이프
 const tw=86,sy0=70,sh=N-160;g.fillStyle='rgba(40,46,52,.92)';g.fillRect(0,sy0,tw,sh);g.save();g.beginPath();g.rect(0,sy0,tw,sh);g.clip();
 for(let v=Math.floor((d.kt-60)/10)*10;v<=d.kt+60;v+=10){if(v<30)continue;const y=cy-(v-d.kt)*3.2;L(g,tw-14,y,tw,y,WHT,2);if(v%20===0)T(g,String(v),tw-20,y+7,WHT,'bold 20px m','right')}g.restore();
 // 고도 테이프
 const ax=N-tw;g.fillStyle='rgba(40,46,52,.92)';g.fillRect(ax,sy0,tw,sh);g.save();g.beginPath();g.rect(ax,sy0,tw,sh);g.clip();
 for(let h=Math.floor((d.alt-600)/100)*100;h<=d.alt+600;h+=100){const y=cy-(h-d.alt)*.33;L(g,ax,y,ax+(h%500?8:14),y,WHT,2);if(h%500===0)T(g,String(h),N-6,y+7,WHT,'bold 18px m','right')}g.restore();
 // 현재값 창
 g.fillStyle='#000';g.fillRect(2,cy-20,tw-4,40);box(g,2,cy-20,tw-4,40,YEL,2.4);T(g,String(Math.round(d.kt)),tw/2,cy+11,WHT,'bold 28px m');
 g.fillStyle='#000';g.fillRect(ax+2,cy-20,tw-4,40);box(g,ax+2,cy-20,tw-4,40,YEL,2.4);T(g,String(Math.round(Math.max(0,d.alt)/10)*10),N-6,cy+10,WHT,'bold 24px m','right');
 // 상하 정보
 g.fillStyle='#000';g.fillRect(0,0,N,40);g.fillRect(0,N-40,N,40);
 T(g,d.mach>.3?'M .'+String(Math.round(d.mach*100)).padStart(2,'0'):'',60,30,WHT,'bold 20px m');T(g,String(Math.round(d.hd)).padStart(3,'0'),cx,30,WHT,'bold 22px m');box(g,cx-30,8,60,28,WHT,1.6);
 T(g,'STD',cx,N-12,CYN,'bold 24px m');T(g,Math.round(Math.max(0,d.alt)*.3048)+' M',N-8,N-12,CYN,'bold 18px m','right')}
/* ---------- 베젤·유리·패널 질감 ---------- */
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=typeof MAXA!=='undefined'?MAXA:8;return t}
const noise=(g,w,h,a)=>{const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*a;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0)};
function bezelTex(){return cv(512,512,(g,w)=>{let gr=g.createLinearGradient(0,0,0,w);gr.addColorStop(0,'#3a4148');gr.addColorStop(1,'#272c31');g.fillStyle=gr;g.fillRect(0,0,w,w);noise(g,w,w,10);
 const m=w*.069;g.fillStyle='#000';g.beginPath();g.roundRect?g.roundRect(m-6,m-6,w-2*m+12,w-2*m+12,10):g.rect(m-6,m-6,w-2*m+12,w-2*m+12);g.fill();
 g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=3;g.strokeRect(3,3,w-6,w-6);g.strokeStyle='rgba(0,0,0,.5)';g.strokeRect(m-8,m-8,w-2*m+16,w-2*m+16);
 for(const[x,y]of[[16,16],[w-16,16],[16,w-16],[w-16,w-16]]){const r=g.createRadialGradient(x-2,y-2,1,x,y,8);r.addColorStop(0,'#9aa3aa');r.addColorStop(1,'#3a4046');g.fillStyle=r;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.strokeStyle='#22272b';g.lineWidth=2;g.beginPath();g.moveTo(x-5,y+3);g.lineTo(x+5,y-3);g.stroke()}
 const kx=w-17,ky=w*.5;const r=g.createRadialGradient(kx-3,ky-3,1,kx,ky,11);r.addColorStop(0,'#5c646b');r.addColorStop(1,'#15191c');g.fillStyle=r;g.beginPath();g.arc(kx,ky,10,0,7);g.fill();g.strokeStyle='#e9edf0';g.lineWidth=2;g.beginPath();g.moveTo(kx,ky);g.lineTo(kx+5,ky-8);g.stroke();
 g.fillStyle='rgba(235,238,240,.75)';g.font='600 11px Arial';g.textAlign='center';g.save();g.translate(w-6,ky+28);g.rotate(-Math.PI/2);g.fillText('BRT',0,0);g.restore()})}
function glassTex(){return cv(256,256,(g,w)=>{const gr=g.createLinearGradient(0,0,w,w);gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(.35,'rgba(255,255,255,.03)');gr.addColorStop(.55,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.04)');g.fillStyle=gr;g.fillRect(0,0,w,w);
 const v=g.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,60,80,.10)');g.fillStyle=v;g.fillRect(0,0,w,w)})}
function panelTex(){return cv(2048,256,(g,w,h)=>{g.fillStyle='#4f5a62';g.fillRect(0,0,w,h);noise(g,w,h,9);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.06)');gr.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4);g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1.5;g.strokeRect(6,6,w-12,h-12);
 for(const x of[w*.17,w*.33,w*.5,w*.67,w*.83]){g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2;g.beginPath();g.moveTo(x,6);g.lineTo(x,h-6);g.stroke()}})}
/* ---------- 조종석에 장착 ---------- */
function mount(){if(typeof CK==='undefined'||!CK||typeof CKT==='undefined'||!CKT)return false;let PG=CK.PG&&CK.PG.isObject3D?CK.PG:null;
 CK.traverse?CK.traverse(o=>{if(!PG&&o.isMesh&&o.material&&o.material.map===CKT.pan.t)PG=o.parent}):null;
 if(!PG&&typeof P!=='undefined')P.traverse(o=>{if(!PG&&o.isMesh&&o.material&&o.material.map===CKT.pan.t)PG=o.parent});
 if(!PG)return false;if(PG.userData.a320){A.built=PG;return true}
 const old=new Set([CKT.pfd.t,CKT.nd.t,CKT.eic.t,CKT.nd2.t,CKT.pfd2.t,CKT.lcd.t]);if(typeof STBY!=='undefined'&&STBY)old.add(STBY.t);
 PG.children.forEach(o=>{if(!o.isMesh||!o.material)return;const m=o.material,gp=o.geometry&&o.geometry.parameters;
  if(old.has(m.map))o.visible=false;
  else if(CKT.shn&&m.map===CKT.shn.t&&gp&&Math.abs(gp.height-.2)<.001&&Math.abs(o.position.y-.025)<.01)o.visible=false});
 // 표시기 띠(배경) + 베젤
 const bandM=new THREE.MeshStandardMaterial({map:panelTex(),roughness:.78,metalness:.05}),bzM=new THREE.MeshStandardMaterial({color:0x15191c,roughness:.6,metalness:.2}),bzF=new THREE.MeshStandardMaterial({map:bezelTex(),roughness:.55,metalness:.15}),glT=glassTex();
 const band=new THREE.Mesh(new THREE.PlaneGeometry(2.26,.26),bandM);band.position.set(0,.025,.0025);PG.add(band);
 const S2=.19,list=[['pfd1',-.95],['nd1',-.72],['isis',-.535,.11],['ewd',-.118],['sd',.118],['nd2',.72],['pfd2',.95]];
 // SD 를 E/WD 오른쪽, ND2 앞 빈칸은 시계 자리
 
 for(const[k,x,sz]of list){const s=sz||S2;const yy=k==='isis'?.06:.025,bz=new THREE.Mesh(new THREE.BoxGeometry(s*1.16,s*1.16,.008),bzM);bz.position.set(x,yy,.003);PG.add(bz);const bf=new THREE.Mesh(new THREE.PlaneGeometry(s*1.16,s*1.16),bzF);bf.position.set(x,yy,.0072);PG.add(bf);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:DU[k].t,toneMapped:false}));pl.position.set(x,k==='isis'?.06:.025,.0078);pl.renderOrder=5;PG.add(pl);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:glT,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));gl.position.set(x,k==='isis'?.06:.025,.0085);gl.renderOrder=6;PG.add(gl)}
 // ND 범위 클릭(ND 화면을 누르면 범위 순환)
 PG.userData.a320=1;A.built=PG;return true}
let fr=0;
(function loop(){requestAnimationFrame(loop);try{if(!A.on||typeof cm==='undefined'||cm!==1||typeof st==='undefined'||!st||!st.v)return;if((!A.built||(CK&&CK.PG&&A.built!==CK.PG))&&!mount())return;
  if(A.fuel0==null||(!st.air&&!st.hasTO))A.fuel0=st.fuel;A.bt=(A.bt||20)+((st.brake&&!st.air&&st.v.length()>5?st.v.length()*2:-(A.bt-20)*.01))*.016;
  if(typeof PWR!=='undefined'&&PWR&&!PWR.ok){if(!A.blank){for(const k in DU){const u=DU[k];u.g.setTransform(1,0,0,1,0,0);u.g.fillStyle='#020304';u.g.fillRect(0,0,N*2,N*2);u.t.needsUpdate=true}A.blank=1}return}A.blank=0;
  const d=data();fr++;if(NDR.terr)try{terrSweep(d)}catch(e){}
  if(fr%2===0){pfd(DU.pfd1.g,d);DU.pfd1.t.needsUpdate=true;DU.pfd2.g.setTransform(1,0,0,1,0,0);DU.pfd2.g.drawImage(DU.pfd1.c,0,0);DU.pfd2.t.needsUpdate=true}
  if(fr%6===1){nd(DU.nd1.g,d);DU.nd1.t.needsUpdate=true;DU.nd2.g.setTransform(1,0,0,1,0,0);DU.nd2.g.drawImage(DU.nd1.c,0,0);DU.nd2.t.needsUpdate=true}
  if(fr%8===3){ewd(DU.ewd.g,d);DU.ewd.t.needsUpdate=true}
  if(fr%20===5){sd(DU.sd.g,d);DU.sd.t.needsUpdate=true}
  if(fr%4===2){isis(DU.isis.g,d);DU.isis.t.needsUpdate=true}}
 catch(e){if(!A.err){A.err=1;console.warn('[a320]',e)}}})();
// ND 범위: [ / ] 키
addEventListener('keydown',e=>{if(e.code==='BracketLeft')NDR.i=Math.max(0,NDR.i-1);if(e.code==='BracketRight')NDR.i=Math.min(NDR.r.length-1,NDR.i+1);if(e.code==='Backslash')NDR.terr=!NDR.terr});
A.ndRange=NDR;A.TG=TG;
})();

/* ===== 좌석 등 화면(IFE) 2: 터치로 조작하는 기내 엔터테인먼트 =====
 객실 시점에서 좌석 화면을 누르면 실제 기내 화면처럼 동작한다(84-cabin 의 ifeBuild 가 IFE2.make 를 부른다).
 - 화면 흐름: 꺼짐 -> 환영 -> 홈(영화·TV·음악·게임·비행 지도·비행 정보) -> 각 앱. 모든 앱에 '홈/뒤로' 버튼.
 - 영화: 목록(5편) -> 재생(움직이는 장면, 이전/다음 편, 아래 진행 막대를 눌러 이동). 좌석마다 따로 재생 시작 시각을 가져 진행 막대가 제각각 간다. 끝나면 다음 편.
 - 음악: 목록(3곡) -> 재생(앨범 이미지, 음 막대 움직임, 이전/다음 곡, 진행 막대).
 - TV: 실시간 뉴스 화면(시계·자막이 흐름). 게임: 스카이 러너(왼쪽/오른쪽 누르기로 차선 이동, 구름·새 피하기, 점수·최고점, 끝나면 가운데를 눌러 다시).
 - 비행 지도: 실제 위치·방향·출발/도착·남은 거리·도착 예정 1초마다. 비행 정보: 고도·대기속도·마하·방향·상승/하강률·외기온도·남은 거리·도착까지·비행 단계.
 - 움직이는 화면은 객실 시점이고 그 화면을 보는 좌석이 있을 때만 다시 그린다(영상 12번/초, 지도·정보 1번/초). 화면 종류마다 InstancedMesh 한 개(좌석 수 0이면 숨김).
 - 진행 막대는 인스턴스 속성(aProg)과 셰이더로 그려 좌석마다 다른 값을 쓴다.
 `?noifescreens` 로 끄면 예전 화면(지도·메뉴·환영·꺼짐)으로 돌아간다. */
(function(){'use strict';
if(/[?&]noifescreens/.test(location.search)||typeof THREE==='undefined')return;
const W=512,H=358,T0=performance.now()/1000,tnow=()=>performance.now()/1000;
const MOV=[{t:'해변의 일몰',m:112,c:['#ff9a4d','#6b2d5c']},{t:'도시의 밤',m:96,c:['#1c2b5a','#e0a24a']},{t:'산을 넘어서',m:104,c:['#4f8fd6','#e8f1fa']},{t:'별의 노래',m:88,c:['#0b0b2a','#7a4cc2']},{t:'숲속의 아침',m:127,c:['#2d5d3a','#e6e0a0']}];
const MUS=[{t:'Blue Horizon',a:'Aria Lane',m:4.0,c:['#1d3b6b','#4fa3e0']},{t:'Midnight Runway',a:'The Glidepath',m:3.5,c:['#3d1b4d','#c255a8']},{t:'Cloud Nine',a:'Nova Sky',m:3.8,c:['#14412f','#5cc48a']}];
const PAGES=['off','wel','home','movies','tv','music','games','game','map','info','p0','p1','p2','p3','p4','m0','m1','m2'];
const inR=(r,x,y)=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
const rr=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const TX=(g,s,x,y,sz,col,al,wt)=>{g.font=(wt||'bold')+' '+sz+'px sans-serif';g.textAlign=al||'left';g.textBaseline='alphabetic';g.fillStyle=col||'#fff';g.fillText(s,x,y)};
const tri=(g,x,y,s,dir,col)=>{g.fillStyle=col||'#fff';g.beginPath();if(dir<0){g.moveTo(x+s,y-s);g.lineTo(x-s*.8,y);g.lineTo(x+s,y+s)}else{g.moveTo(x-s,y-s);g.lineTo(x+s*.8,y);g.lineTo(x-s,y+s)}g.closePath();g.fill()};
function plane(g,x,y,s,rot,col){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle=col||'#fff';g.beginPath();
 g.moveTo(0,-20);g.quadraticCurveTo(3,-18,3,-10);g.lineTo(3,-4);g.lineTo(20,6);g.lineTo(20,10);g.lineTo(3,5);g.lineTo(2.5,14);g.lineTo(8,19);g.lineTo(8,22);g.lineTo(0,19.5);
 g.lineTo(-8,22);g.lineTo(-8,19);g.lineTo(-2.5,14);g.lineTo(-3,5);g.lineTo(-20,10);g.lineTo(-20,6);g.lineTo(-3,-4);g.lineTo(-3,-10);g.quadraticCurveTo(-3,-18,0,-20);g.fill();g.restore()}
function gloss(g){const gr=g.createLinearGradient(0,0,W*.7,H);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(.45,'rgba(255,255,255,.03)');gr.addColorStop(.46,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
function logo(g,x,y,sz,a){g.save();g.globalAlpha=a==null?1:a;plane(g,x,y,sz/40,-.5,'#7fc4ff');TX(g,'FLIGHTSIM AIR',x+sz*.6,y+sz*.2,sz*.55,'#e8f3ff');g.restore()}
const BK=[8,6,76,36];
function backBtn(g,label){g.fillStyle='rgba(0,0,0,.45)';rr(g,BK[0],BK[1],BK[2],BK[3],18);g.fill();tri(g,BK[0]+20,BK[1]+18,7,-1,'#fff');TX(g,label||'홈',BK[0]+32,BK[1]+24,15)}
const clk=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function bar(g,title){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,48);TX(g,title,W/2,31,18,'#fff','center');TX(g,clk(),W-14,31,15,'#9fb6d0','right')}
// ----- 비행 데이터 -----
function fd(){const ok=typeof RW!=='undefined'&&typeof P!=='undefined'&&typeof st!=='undefined'&&typeof CFG!=='undefined'&&st&&st.v;
 const o={ok,px:0,pz:0,hd:0,dep:null,dst:null,kmh:0,kt:0,ft:0,vs:0,mach:0,oat:15,dkm:0,eta:'--:--',air:0};
 if(!ok)return o;o.px=P.position.x;o.pz=P.position.z;const f=new THREE.Vector3(0,0,-1).applyQuaternion(P.quaternion);o.hd=Math.atan2(f.x,-f.z);o.dep=RW[CFG.dep];o.dst=CFG.free?null:RW[CFG.dst];
 const sp=st.v.length(),y=Math.max(0,P.position.y);o.kmh=Math.round(sp*3.6);o.kt=Math.round(sp*1.944);o.ft=Math.max(0,Math.round(y*3.281/10)*10);o.vs=Math.round(st.v.y*196.85/50)*50;
 o.mach=sp/(340.3-.0045*Math.min(y,11000));o.oat=Math.max(-56.5,15-6.5*y/1000);o.air=st.air?1:0;
 if(o.dst){const d=Math.hypot(o.dst.x-o.px,o.dst.z-o.pz);o.dkm=d/1000;const s=d/Math.max(60,sp);o.eta=Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')}return o}
// ----- 화면 그리기 -----
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const SK={};{ // 영상용 고정 난수 자료
 SK.city=[0,1,2].map(l=>{const a=[];let x=-20;while(x<W+240){const w=22+rnd()*34;a.push([x,w,40+rnd()*(60+l*30)]);x+=w+rnd()*6}return a});
 SK.ridge=[0,1,2].map(l=>{const a=[];for(let i=0;i<=40;i++)a.push(Math.sin(i*.7+l*2)*28+Math.sin(i*1.9+l)*14+Math.sin(i*.23+l*5)*34);return a});
 SK.stars=Array.from({length:120},()=>({a:rnd()*6.283,r:rnd()*260,z:rnd()}));
 SK.trees=[0,1].map(l=>Array.from({length:14},(_,i)=>({x:i*(W/12)+rnd()*30,h:80+rnd()*60+l*30,w:10+rnd()*8})))}
function videoScene(g,i,t){const m=MOV[i];
 if(i===0){const sg=g.createLinearGradient(0,0,0,210);sg.addColorStop(0,'#1d2650');sg.addColorStop(.55,m.c[1]);sg.addColorStop(1,m.c[0]);g.fillStyle=sg;g.fillRect(0,0,W,H);
  const sy=150+Math.sin(t*.15)*14,sx=300;const gl=g.createRadialGradient(sx,sy,6,sx,sy,120);gl.addColorStop(0,'rgba(255,230,160,.95)');gl.addColorStop(.25,'rgba(255,170,90,.5)');gl.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gl;g.fillRect(0,0,W,260);
  g.fillStyle='#ffe9b0';g.beginPath();g.arc(sx,sy,22,0,7);g.fill();
  const sea=g.createLinearGradient(0,210,0,H);sea.addColorStop(0,'#c8683c');sea.addColorStop(1,'#1c2447');g.fillStyle=sea;g.fillRect(0,210,W,H-210);
  for(let k=0;k<16;k++){const y=214+k*k*.55,w=60+k*14+Math.sin(t*1.5+k)*12;g.fillStyle='rgba(255,226,170,'+(.55-k*.03)+')';g.fillRect(sx-w/2+Math.sin(t+k*1.7)*6,y,w,2)}
  for(let k=0;k<3;k++){const bx=(t*22+k*170)%(W+60)-30,by=70+k*22+Math.sin(t*3+k)*4;g.strokeStyle='#2a1d33';g.lineWidth=2;g.beginPath();g.moveTo(bx-8,by);g.quadraticCurveTo(bx-4,by-6+Math.sin(t*9+k)*3,bx,by);g.quadraticCurveTo(bx+4,by-6+Math.sin(t*9+k)*3,bx+8,by);g.stroke()}}
 else if(i===1){const sg=g.createLinearGradient(0,0,0,H);sg.addColorStop(0,'#070a1c');sg.addColorStop(1,m.c[0]);g.fillStyle=sg;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<40;k++)g.fillRect((k*53)%W,(k*37)%120,1.5,1.5);
  for(let l=0;l<3;l++){const off=(t*(4+l*5))%W,col=['#0c1230','#10183c','#162049'][l];g.fillStyle=col;for(const[x,w,h]of SK.city[l]){const xx=((x-off)%(W+240)+W+240)%(W+240)-40;g.fillRect(xx,H-70-h,w,h+70);
    if(l>0)for(let wy=H-66-h;wy<H-80;wy+=9)for(let wx=xx+4;wx<xx+w-4;wx+=8){const hh=Math.sin(wx*12.9+wy*78.2+Math.floor(t*(.4+l*.2))*3.1)*43758;if(hh-Math.floor(hh)>.62){g.fillStyle=m.c[1];g.fillRect(wx,wy,4,5);g.fillStyle=col}}}}
  g.fillStyle='#05070f';g.fillRect(0,H-46,W,46);for(let k=0;k<8;k++){const x=((t*(90+k*7)+k*83)%(W+60))-30;g.fillStyle=k%2?'#ff4d4d':'#fff2c2';g.fillRect(k%2?W-x:x,H-30+(k%3)*8,9,3)}}
 else if(i===2){const sg=g.createLinearGradient(0,0,0,H);sg.addColorStop(0,m.c[0]);sg.addColorStop(1,'#dfeafa');g.fillStyle=sg;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<5;k++){const cx=((t*(6+k*2)+k*130)%(W+160))-80,cy=50+k*26;g.beginPath();g.ellipse(cx,cy,50+k*6,14,0,0,7);g.fill();g.beginPath();g.ellipse(cx+24,cy-8,28,12,0,0,7);g.fill()}
  const px=((t*28)%(W+80))-40;plane(g,px,70,.45,Math.PI/2,'#fff');
  for(let l=0;l<3;l++){const sc=[.35,.6,1][l],col=['#9db6d6','#6f8fb8','#3d5a86'][l],r=SK.ridge[l],sh=(t*(3+l*6))%(W/40*2);g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let k=0;k<=40;k++){const x=k*(W/20)-sh;g.lineTo(x,150+l*55+r[k]*sc)}g.lineTo(W*2,H);g.closePath();g.fill()}}
 else if(i===3){g.fillStyle='#04041a';g.fillRect(0,0,W,H);for(const[x,y,r,c]of[[140,110,200,'rgba(140,80,220,.35)'],[380,240,220,'rgba(60,110,230,.28)']]){const gr=g.createRadialGradient(x,y,10,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  for(const s of SK.stars){const z=(s.z+t*.06)%1,rad=z*z*330,x=W/2+Math.cos(s.a)*rad,y=H/2+Math.sin(s.a)*rad*.7;g.fillStyle='rgba(255,255,255,'+Math.min(1,z*1.3)+')';g.fillRect(x,y,1+z*1.6,1+z*1.6)}
  const pg=g.createRadialGradient(400,90,4,404,94,46);pg.addColorStop(0,'#f2c88a');pg.addColorStop(1,'#5b2f6e');g.fillStyle=pg;g.beginPath();g.arc(400,90,40,0,7);g.fill()}
 else{const sg=g.createLinearGradient(0,0,0,H);sg.addColorStop(0,'#f7e9b8');sg.addColorStop(.5,m.c[1]);sg.addColorStop(1,m.c[0]);g.fillStyle=sg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,246,200,.22)';g.lineWidth=14;for(let k=0;k<6;k++){g.beginPath();g.moveTo(420+k*14,-10);g.lineTo(150-k*48+Math.sin(t*.4+k)*14,H);g.stroke()}
  for(let l=0;l<2;l++){const off=(t*(8+l*14))%W,col=l?'#1b3b26':'#2f6a3e';for(const tr of SK.trees[l]){const x=((tr.x-off)%(W+40)+W+40)%(W+40)-20;g.fillStyle=col;g.fillRect(x-tr.w/2,H-60-tr.h*.4,tr.w,tr.h*.4+60);g.beginPath();g.moveTo(x-tr.w*2.2,H-60-tr.h*.35);g.lineTo(x,H-60-tr.h);g.lineTo(x+tr.w*2.2,H-60-tr.h*.35);g.fill()}}
  g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,H-110+Math.sin(t*.5)*6,W,34)}
 g.fillStyle='#000';g.fillRect(0,0,W,22);g.fillRect(0,H-26,W,26)}
function videoUI(g,i){const m=MOV[i],gr=g.createLinearGradient(0,H-80,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=gr;g.fillRect(0,H-80,W,80);
 backBtn(g,'목록');TX(g,m.t,W/2,H-46,19,'#fff','center');TX(g,'상영 시간 '+Math.floor(m.m/60)+'시간 '+(m.m%60)+'분',W/2,H-26,12,'#cfe0f2','center','normal');
 tri(g,W/2-96,H-40,10,-1);tri(g,W/2+96,H-40,10,1)}
function musicTile(g,i,t){const m=MUS[i],bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#10141f');bg.addColorStop(1,'#1b2235');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const ag=g.createLinearGradient(40,70,200,230);ag.addColorStop(0,m.c[0]);ag.addColorStop(1,m.c[1]);g.fillStyle=ag;rr(g,40,70,170,170,14);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(125,155,48+Math.sin(t*2)*3,0,7);g.fill();g.beginPath();g.arc(125,155,14,0,7);g.fillStyle='#10141f';g.fill();
 TX(g,m.t,236,110,24,'#fff');TX(g,m.a,236,138,15,'#9fb6d0','left','normal');
 for(let k=0;k<22;k++){const h=10+Math.abs(Math.sin(t*3.1+k*.7)*Math.sin(t*1.7+k*1.9))*60;g.fillStyle=k%2?m.c[1]:'#ffffff';g.globalAlpha=.85;g.fillRect(236+k*11,230-h,7,h);g.globalAlpha=1}
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,W,48);backBtn(g,'목록');TX(g,'지금 재생 중',W/2,31,16,'#fff','center');
 tri(g,W/2-60,H-44,10,-1);tri(g,W/2+60,H-44,10,1);g.fillStyle='#fff';g.fillRect(W/2-6,H-54,4,20);g.fillRect(W/2+2,H-54,4,20)}
const NEWS=['관제: 이륙 후 상승 중인 항공편은 주파수 121.9 로 전환하세요','오늘의 날씨: 전 지역 대체로 맑음, 오후 한때 바람이 강하게 불겠습니다','교통: 공항 연결 철도 정상 운행, 터미널 주차장 혼잡','과학: 새 위성 12기, 오늘 밤 궤도 투입 예정','스포츠: 어제 열린 결승전, 연장 끝에 2대1 승리'];
function tvTile(g,t){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0f2a5c');bg.addColorStop(1,'#071530');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let k=0;k<7;k++){g.fillStyle='rgba(255,255,255,'+(.04+.02*Math.sin(t*.8+k))+')';g.beginPath();g.arc(W*.7+Math.cos(t*.3+k)*60,H*.4+Math.sin(t*.4+k)*40,90-k*10,0,7);g.fill()}
 g.fillStyle='#16315f';rr(g,44,82,200,150,10);g.fill();g.fillStyle='#d9a37c';g.beginPath();g.arc(144,140,30,0,7);g.fill();g.fillStyle='#233a66';rr(g,98,172,92,60,14);g.fill();
 TX(g,'뉴스 24',270,110,28,'#fff');TX(g,'LIVE',272,138,16,'#ff5555');g.fillStyle='#ff5555';g.beginPath();g.arc(262,133,4+Math.sin(t*5)*1.4,0,7);g.fill();TX(g,clk(),270,168,32,'#9fd0ff');
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,H-70,W,34);const tx=-(t*50)%1100,s=NEWS.join('     |     ');g.save();g.beginPath();g.rect(0,H-70,W,34);g.clip();TX(g,s+'     |     '+s,tx+10,H-47,17,'#fff','left','normal');g.restore();
 g.fillStyle='#d92d2d';g.fillRect(0,H-70,76,34);TX(g,'속보',38,H-47,17,'#fff','center');
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,W,48);backBtn(g,'홈');TX(g,'TV',W/2,31,18,'#fff','center')}
const HOME=[['영화','movies','#c8553d'],['TV','tv','#3b7fd6'],['음악','music','#8e55c8'],['게임','games','#2f9e63'],['비행 지도','map','#2a8fb0'],['비행 정보','info','#d68a2f']];
const hcell=i=>[26+(i%3)*160,66+Math.floor(i/3)*122,148,108];
const ICO=[(g,x,y)=>{g.fillStyle='#fff';rr(g,x-20,y-14,40,28,4);g.fill();g.fillStyle='rgba(0,0,0,.45)';for(let k=0;k<4;k++){g.fillRect(x-17+k*9,y-11,5,4);g.fillRect(x-17+k*9,y+7,5,4)}tri(g,x+1,y,7,1,'rgba(0,0,0,.55)')},
 (g,x,y)=>{g.fillStyle='#fff';rr(g,x-20,y-14,40,26,4);g.fill();g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-17,y-11,34,20);g.fillStyle='#fff';g.fillRect(x-8,y+13,16,3)},
 (g,x,y)=>{g.fillStyle='#fff';g.beginPath();g.arc(x-8,y+10,8,0,7);g.fill();g.fillRect(x-1,y-16,4,26);g.fillRect(x-1,y-16,18,5)},
 (g,x,y)=>{g.fillStyle='#fff';rr(g,x-22,y-10,44,24,10);g.fill();g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-14,y-1,10,3);g.fillRect(x-11,y-4,3,9);g.beginPath();g.arc(x+10,y+2,3,0,7);g.arc(x+16,y-2,3,0,7);g.fill()},
 (g,x,y)=>{g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,18,0,7);g.stroke();plane(g,x,y,.45,.8,'#fff')},
 (g,x,y)=>{g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(x,y+6,18,Math.PI,0);g.stroke();g.beginPath();g.moveTo(x,y+6);g.lineTo(x+10,y-8);g.stroke()}];
function homeTile(g){const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0b1a35');bg.addColorStop(1,'#16294f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,48);logo(g,16,24,20);TX(g,clk(),W-14,31,15,'#9fb6d0','right');
 HOME.forEach((h,i)=>{const c=hcell(i),gr=g.createLinearGradient(c[0],c[1],c[0]+c[2],c[1]+c[3]);gr.addColorStop(0,h[2]);gr.addColorStop(1,'#0e1a33');g.fillStyle=gr;rr(g,c[0],c[1],c[2],c[3],14);g.fill();ICO[i](g,c[0]+c[2]/2,c[1]+44);TX(g,h[0],c[0]+c[2]/2,c[1]+c[3]-20,18,'#fff','center')});
 g.fillStyle='rgba(255,255,255,.12)';rr(g,26,H-48,W-52,32,16);g.fill();TX(g,'화면 끄기',W/2,H-26,15,'#cfe0f2','center')}
const OFFB=[26,H-48,W-52,32];
function listTile(g,title,items,col,rowfn){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#10141f');bg.addColorStop(1,'#1b2235');g.fillStyle=bg;g.fillRect(0,0,W,H);bar(g,title);backBtn(g,'홈');rowfn(g)}
function moviesTile(g){listTile(g,'영화',MOV,null,g=>{MOV.forEach((m,i)=>{const r=mrect(i),gr=g.createLinearGradient(r[0],r[1],r[0]+r[2],r[1]+r[3]);gr.addColorStop(0,m.c[0]);gr.addColorStop(1,m.c[1]);g.fillStyle=gr;rr(g,r[0],r[1],r[2],r[3],8);g.fill();
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(r[0]+r[2]*.6,r[1]+r[3]*.4,22,0,7);g.fill();g.fillStyle='rgba(0,0,0,.6)';g.fillRect(r[0],r[1]+r[3]-34,r[2],34);TX(g,m.t,r[0]+r[2]/2,r[1]+r[3]-18,11,'#fff','center');TX(g,Math.floor(m.m/60)+'시간 '+(m.m%60)+'분',r[0]+r[2]/2,r[1]+r[3]-6,10,'#cfe0f2','center','normal')});
  TX(g,'영화를 눌러 재생하세요',W/2,H-24,14,'#8fa3c0','center','normal')})}
const mrect=i=>[16+i*98,70,90,190];
function musicList(g){listTile(g,'음악',MUS,null,g=>{MUS.forEach((m,i)=>{const r=[24,64+i*76,W-48,66],gr=g.createLinearGradient(r[0],0,r[0]+r[2],0);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(1,'rgba(255,255,255,.03)');g.fillStyle=gr;rr(g,r[0],r[1],r[2],r[3],12);g.fill();
  const ag=g.createLinearGradient(r[0]+8,r[1]+8,r[0]+58,r[1]+58);ag.addColorStop(0,m.c[0]);ag.addColorStop(1,m.c[1]);g.fillStyle=ag;rr(g,r[0]+8,r[1]+8,50,50,8);g.fill();TX(g,m.t,r[0]+72,r[1]+30,18,'#fff');TX(g,m.a+'  ·  '+Math.floor(m.m)+':'+String(Math.round((m.m%1)*60)).padStart(2,'0'),r[0]+72,r[1]+52,13,'#9fb6d0','left','normal');tri(g,r[0]+r[2]-34,r[1]+33,9,1,'#fff')})})}
const mur=i=>[24,64+i*76,W-48,66];
function gamesTile(g){listTile(g,'게임',null,null,g=>{const r=[24,70,W-48,120],gr=g.createLinearGradient(r[0],r[1],r[0]+r[2],r[1]+r[3]);gr.addColorStop(0,'#1c5d9c');gr.addColorStop(1,'#59b6e8');g.fillStyle=gr;rr(g,r[0],r[1],r[2],r[3],14);g.fill();plane(g,r[0]+r[2]-90,r[1]+60,1.5,0,'#fff');TX(g,'스카이 러너',r[0]+22,r[1]+54,30,'#fff');TX(g,'구름과 새를 피해 최대한 멀리',r[0]+22,r[1]+84,14,'rgba(255,255,255,.85)','left','normal');
  g.fillStyle='#fff';rr(g,r[0]+22,r[1]+94,76,20,10);g.fill();TX(g,'시작',r[0]+60,r[1]+109,13,'#12365e','center')})}
const GR=[24,70,W-48,120];
const GM={lane:1,obs:[],score:0,best:0,over:1,spawn:0,speed:130,last:0};
function gameStep(dt){if(GM.over)return;GM.speed=130+GM.score*.02*3;GM.score+=dt*GM.speed*.1;GM.spawn-=dt;
 if(GM.spawn<=0){GM.spawn=Math.max(.35,1.1-GM.score*.0012)*(.7+Math.random()*.7);GM.obs.push({l:Math.floor(Math.random()*3),y:-30,t:Math.random()<.5})}
 for(const o of GM.obs)o.y+=GM.speed*dt;GM.obs=GM.obs.filter(o=>o.y<H+30);
 for(const o of GM.obs)if(o.l===GM.lane&&o.y>H-110&&o.y<H-52){GM.over=1;GM.best=Math.max(GM.best,Math.round(GM.score))}}
function gameTile(g,t){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a79c8');bg.addColorStop(1,'#a6d8f5');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const lx=l=>W/2+(l-1)*110;g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.setLineDash([10,12]);for(const x of[W/2-55,W/2+55]){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}g.setLineDash([]);
 g.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<6;k++){const y=((t*60*(1+k*.2)+k*77)%(H+40))-20;g.beginPath();g.ellipse(40+k*88,y,26,9,0,0,7);g.fill()}
 for(const o of GM.obs){if(o.t){g.fillStyle='#fff';g.beginPath();g.ellipse(lx(o.l),o.y,34,20,0,0,7);g.ellipse(lx(o.l)-20,o.y+4,20,13,0,0,7);g.fill();g.fillStyle='#bcd4ea';g.beginPath();g.ellipse(lx(o.l),o.y+8,28,9,0,0,7);g.fill()}else{g.fillStyle='#1d2433';g.beginPath();g.moveTo(lx(o.l)-14,o.y);g.quadraticCurveTo(lx(o.l)-7,o.y-8+Math.sin(t*14)*5,lx(o.l),o.y);g.quadraticCurveTo(lx(o.l)+7,o.y-8+Math.sin(t*14)*5,lx(o.l)+14,o.y);g.lineTo(lx(o.l),o.y+9);g.closePath();g.fill()}}
 plane(g,lx(GM.lane),H-80,1.15,0,GM.over?'#9aa7b5':'#ffffff');
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,48);backBtn(g,'목록');TX(g,'점수 '+Math.round(GM.score),W/2,31,18,'#fff','center');TX(g,'최고 '+GM.best,W-14,31,14,'#ffe28a','right');
 if(GM.over){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,100,W,140);TX(g,GM.score>0?'게임 오버':'스카이 러너',W/2,160,34,'#fff','center');TX(g,'가운데를 눌러 '+(GM.score>0?'다시 시작':'시작'),W/2,196,16,'#cfe0f2','center','normal');TX(g,'왼쪽 / 오른쪽을 눌러 차선 이동',W/2,222,13,'#9fb6d0','center','normal')}
 else{TX(g,'‹ 왼쪽',60,H-20,13,'rgba(255,255,255,.7)','center','normal');TX(g,'오른쪽 ›',W-60,H-20,13,'rgba(255,255,255,.7)','center','normal')}}
function mapTile(g){const f=fd(),sea=g.createLinearGradient(0,0,0,H);sea.addColorStop(0,'#0a2d4d');sea.addColorStop(1,'#0f4870');g.fillStyle=sea;g.fillRect(0,0,W,H);
 const mh=H-70;let pts=f.ok?RW.map(r=>[r.x,r.z]).concat([[f.px,f.pz]]):[[0,0]],x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)}
 const span=Math.max(x1-x0,(z1-z0)*W/mh,2000)*1.25,cx=(x0+x1)/2,cz=(z0+z1)/2,k=W/span,M=(x,z)=>[W/2+(x-cx)*k,mh/2+(z-cz)*k];
 if(f.ok)for(const r of RW){const[a,b]=M(r.x,r.z),gr=g.createRadialGradient(a,b,4,a,b,70);gr.addColorStop(0,'rgba(88,128,86,.95)');gr.addColorStop(.6,'rgba(70,110,72,.75)');gr.addColorStop(1,'rgba(60,100,70,0)');g.fillStyle=gr;g.beginPath();g.arc(a,b,70,0,7);g.fill()}
 g.strokeStyle='rgba(160,200,235,.12)';g.lineWidth=1;for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*W/8,0);g.lineTo(i*W/8,mh);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,i*mh/5);g.lineTo(W,i*mh/5);g.stroke()}
 const pp=M(f.px,f.pz);if(f.dep&&f.dst){const a=M(f.dep.x,f.dep.z),b=M(f.dst.x,f.dst.z);g.setLineDash([8,7]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.beginPath();g.moveTo(pp[0],pp[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);g.strokeStyle='#ffd34d';g.lineWidth=3.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(pp[0],pp[1]);g.stroke()}
 if(f.ok)for(const r of RW){const[a,b]=M(r.x,r.z),hot=r===f.dep||r===f.dst;g.fillStyle=hot?'#fff':'rgba(220,235,250,.7)';g.beginPath();g.arc(a,b,hot?5:3.5,0,7);g.fill();TX(g,r.sn,a,b-11,15,hot?'#fff':'rgba(220,235,250,.75)','center')}
 plane(g,pp[0],pp[1],.95,f.hd,'#fff');
 g.fillStyle='rgba(4,14,26,.88)';g.fillRect(0,mh,W,H-mh);g.fillStyle='#2f86d6';g.fillRect(0,mh,W,3);
 const col=[['목적지',f.dst?f.dst.sn:'자유 비행'],['남은 거리',f.dst?f.dkm.toFixed(f.dkm<10?1:0)+' km':'—'],['도착까지',f.dst?f.eta:'—'],['고도',f.ft.toLocaleString()+' ft'],['속도',f.kmh+' km/h']];
 col.forEach(([t,v],i)=>{const x=12+i*(W-24)/5;TX(g,t,x,mh+24,13,'#8fb8dc','left','normal');TX(g,v,x,mh+50,19,'#fff')});backBtn(g,'홈')}
function infoTile(g){const f=fd(),bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0a1830');bg.addColorStop(1,'#12264a');g.fillStyle=bg;g.fillRect(0,0,W,H);bar(g,'비행 정보');backBtn(g,'홈');
 const ph=!f.air?'지상':f.vs>400?'상승 중':f.vs<-400?'강하 중':f.ft>20000?'순항':'수평 비행';
 const cells=[['고도',f.ft.toLocaleString(),'ft'],['대기속도',String(f.kt),'kt'],['마하',f.mach.toFixed(2),''],['방향',String(Math.round((f.hd*57.2958+360)%360)).padStart(3,'0'),'°'],['상승/하강률',(f.vs>0?'+':'')+f.vs,'ft/분'],['외기 온도',(Math.round(f.oat)),'°C']];
 cells.forEach((c,i)=>{const x=22+(i%3)*160,y=64+Math.floor(i/3)*92;g.fillStyle='rgba(255,255,255,.07)';rr(g,x,y,148,80,10);g.fill();TX(g,c[0],x+12,y+22,13,'#8fb8dc','left','normal');TX(g,c[1],x+12,y+56,28,'#fff');TX(g,c[2],x+16+(String(c[1]).length*17),y+56,13,'#8fb8dc','left','normal')});
 g.fillStyle='rgba(255,255,255,.07)';rr(g,22,252,468,84,10);g.fill();
 TX(g,'비행 단계',36,274,13,'#8fb8dc','left','normal');TX(g,ph,36,306,24,'#ffd34d');
 TX(g,'목적지',200,274,13,'#8fb8dc','left','normal');TX(g,f.dst?f.dst.sn:'자유 비행',200,306,24,'#fff');
 TX(g,'남은 거리 / 도착까지',320,274,13,'#8fb8dc','left','normal');TX(g,f.dst?f.dkm.toFixed(f.dkm<10?1:0)+' km / '+f.eta:'—',320,306,20,'#fff')}
function welTile(g){const bg=g.createRadialGradient(W*.7,H*.3,20,W*.6,H*.5,W*.8);bg.addColorStop(0,'#2a6fb0');bg.addColorStop(1,'#0a1d38');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=40;g.beginPath();g.arc(W*.85,H*1.1,H*.9,Math.PI,1.5*Math.PI);g.stroke();plane(g,W*.74,H*.36,2.6,.9,'rgba(255,255,255,.9)');logo(g,24,30,24);
 TX(g,'환영합니다',28,H*.58,40,'#fff');TX(g,'Welcome aboard',30,H*.58+32,20,'#cfe6ff','left','normal');g.fillStyle='rgba(255,255,255,.14)';g.fillRect(28,H-58,W-56,34);TX(g,'화면을 눌러 시작하세요  ·  좌석벨트를 매 주세요',42,H-36,14,'#fff','left','normal');gloss(g)}
function offTile(g){g.fillStyle='#050608';g.fillRect(0,0,W,H);const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(.5,'rgba(255,255,255,.015)');gr.addColorStop(.51,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);logo(g,W/2-90,H/2,22,.12)}
const SPEC={off:{d:offTile},wel:{d:welTile},home:{d:homeTile},movies:{d:moviesTile},music:{d:musicList},games:{d:gamesTile},tv:{d:(g,t)=>tvTile(g,t),dyn:.12},game:{d:(g,t)=>gameTile(g,t),dyn:.08},map:{d:mapTile,dyn:1},info:{d:infoTile,dyn:1}};
MOV.forEach((m,i)=>{SPEC['p'+i]={d:(g,t)=>{videoScene(g,i,t);videoUI(g,i);gloss(g)},dyn:.083,prog:m.m*60}});
MUS.forEach((m,i)=>{SPEC['m'+i]={d:(g,t)=>musicTile(g,i,t),dyn:.083,prog:m.m*60}});
// ----- 만들기 -----
const FRAG_BAR='\nif(vProg>=0.&&vSU.y<.03){vec3 bc=vSU.x<vProg?vec3(.3,.65,1.):vec3(.22,.24,.28);gl_FragColor=vec4(bc,1.);}\n';
window.IFE2={make(G,seats,kind,place,CV){
 const N=seats.length,h1=i=>{const x=Math.sin(i*91.17+12.3)*43758.5453;return x-Math.floor(x)};
 const t0=new Float64Array(N),bright=new Float32Array(N).fill(1),cc=new THREE.Color();
 const pick=(i)=>{const r=h1(i*3.7+1.1);return r<.30?'home':r<.44?'map':r<.54?'movies':r<.68?'p'+Math.floor(h1(i+9)*5):r<.76?'m'+Math.floor(h1(i+4)*3):r<.82?'tv':r<.88?'info':r<.94?'off':'wel'};
 const tn=tnow();for(let i=0;i<N;i++){if(kind[i]!=='map')kind[i]=pick(i);const sp=SPEC[kind[i]];t0[i]=tn-(sp&&sp.prog?h1(i+30)*sp.prog*.8:0)}
 const gS=new THREE.PlaneGeometry(.2,.14);gS.translate(0,0,.0012);gS.rotateX(.2);
 const scr={},TXS={},last={};
 const mkTex=k=>{if(TXS[k])return TXS[k];const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;TXS[k]={c,g,t};SPEC[k].d(g,tnow()-T0);t.needsUpdate=true;return TXS[k]};
 for(const k of PAGES){const geo=gS.clone();geo.setAttribute('aProg',new THREE.InstancedBufferAttribute(new Float32Array(N).fill(-1),1));
  const mat=new THREE.MeshBasicMaterial({map:null,toneMapped:true,fog:false});
  mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aProg;varying float vProg;varying vec2 vSU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvProg=aProg;vSU=uv;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vProg;varying vec2 vSU;').replace('#include <dithering_fragment>',FRAG_BAR+'#include <dithering_fragment>')};
  mat.customProgramCacheKey=()=>'ife2';
  const im=new THREE.InstancedMesh(geo,mat,N);im.frustumCulled=false;im.count=0;im.visible=false;G.add(im);scr[k]=im}
 const progOf=(i,k)=>{const sp=SPEC[k];if(!sp||!sp.prog)return -1;return Math.min(1,Math.max(0,(tnow()-t0[i])/sp.prog))};
 const apply=()=>{for(const k of PAGES){const im=scr[k],idx=[];for(let i=0;i<N;i++)if(kind[i]===k)idx.push(i);
   im.count=idx.length;im.visible=idx.length>0;
   if(idx.length){if(!im.material.map){const T=mkTex(k);im.material.map=T.t;im.material.needsUpdate=true}
    const pa=im.geometry.attributes.aProg;idx.forEach((si,j)=>{im.setMatrixAt(j,place(seats[si]));im.setColorAt(j,cc.setScalar(bright[si]));pa.array[j]=progOf(si,k)});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;pa.needsUpdate=true}
   im.userData.idx=idx;im.boundingSphere=null}
  CV.ife&&(CV.ife.kinds=kind.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}))};
 const go=(si,k)=>{kind[si]=k;if(SPEC[k]&&SPEC[k].prog)t0[si]=tnow();apply()};
 const seek=(si,k,f)=>{t0[si]=tnow()-f*SPEC[k].prog;apply()};
 // 화면 누르기: (px,py)는 화면 그림 좌표(512x358, 위가 0)
 const tap=hit=>{const o=hit.object;let k=null;for(const q of PAGES)if(scr[q]===o){k=q;break}if(!k)return false;
  const si=o.userData.idx&&o.userData.idx[hit.instanceId];if(si==null||!hit.uv)return false;const x=hit.uv.x*W,y=(1-hit.uv.y)*H;
  const back=inR(BK,x,y);
  if(k==='off'){go(si,'wel');return true}
  if(k==='wel'){go(si,'home');return true}
  if(k==='home'){HOME.forEach((h,i)=>{if(inR(hcell(i),x,y))go(si,h[1])});if(inR(OFFB,x,y))go(si,'off');return true}
  if(k==='movies'){if(back)return go(si,'home'),true;for(let i=0;i<5;i++)if(inR(mrect(i),x,y))go(si,'p'+i);return true}
  if(k==='music'){if(back)return go(si,'home'),true;for(let i=0;i<3;i++)if(inR(mur(i),x,y))go(si,'m'+i);return true}
  if(k==='games'){if(back)return go(si,'home'),true;if(inR(GR,x,y)){GM.last=tnow();go(si,'game')}return true}
  if(k==='game'){if(back)return go(si,'games'),true;GM.last=tnow();if(GM.over){GM.over=0;GM.score=0;GM.obs=[];GM.lane=1;GM.spawn=.5}else if(x<W/2-60)GM.lane=Math.max(0,GM.lane-1);else if(x>W/2+60)GM.lane=Math.min(2,GM.lane+1);return true}
  if(k==='tv'||k==='map'||k==='info'){if(back)go(si,'home');return true}
  if(k[0]==='p'||k[0]==='m'){const i=+k[1],n=k[0]==='p'?5:3,pre=k[0];
   if(back)return go(si,pre==='p'?'movies':'music'),true;
   if(y>H-22){seek(si,k,Math.min(.99,Math.max(0,x/W)));return true}
   if(y>H-70&&x>W/2-130&&x<W/2-60)return go(si,pre+((i+n-1)%n)),true;
   if(y>H-70&&x>W/2+60&&x<W/2+130)return go(si,pre+((i+1)%n)),true;
   return true}
  return false};
 // 움직이는 화면 다시 그리기 + 진행 막대(객실 시점에서만)
 let ptick=0;
 setInterval(()=>{if(!CV.on)return;const t=tnow(),ts=t-T0;
  if(!GM.over&&t-GM.last>0){gameStep(Math.min(.2,t-(GM.t||t)))}GM.t=t;
  for(const k of PAGES){const sp=SPEC[k],im=scr[k];if(!sp||!sp.dyn||!im.count)continue;if(t-(last[k]||0)<sp.dyn)continue;last[k]=t;const T=TXS[k];if(!T)continue;sp.d(T.g,ts);T.t.needsUpdate=true}
  if(t-ptick>1){ptick=t;let ch=0;for(const k of PAGES){const sp=SPEC[k],im=scr[k];if(!sp||!sp.prog||!im.count)continue;const idx=im.userData.idx,pa=im.geometry.attributes.aProg;
    idx.forEach((si,j)=>{const p=progOf(si,k);if(p>=.999){const n=k[0]==='p'?5:3;t0[si]=t;kind[si]=k[0]+((+k[1]+1)%n);ch=1}pa.array[j]=p;});pa.needsUpdate=true}
   if(ch)apply()}},80);
 return{scr,apply,bright,tap,tex:mkTex,kind,t0,go}}}})();

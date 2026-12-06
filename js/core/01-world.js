const $=i=>document.getElementById(i),V3=THREE.Vector3,QT=THREE.Quaternion;let ckF=0,fc=0,fcY=0,fcPt=0,fcS=150;const fcM={f:0,r:0,u:0},fcP=new THREE.Vector3();
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rv=m=>new V3(rnd(-m,m),rnd(-m,m),rnd(-m,m));
var GFX=(()=>{try{const g=localStorage.getItem('sim_gfx');return g=='low'||g=='mid'?g:'high'}catch(_){return'high'}})(),VB=(()=>{try{return localStorage.getItem('sim_vb')==='0'?0:1}catch(_){return 1}})();
function envK(){return GFX=='low'?.35:1}
var GPS={ph:-1,t:0},CLN={ph:-1,t:0},CABIN={max:0},WMAXU={value:0},WOPU={value:0},WOT={value:null},WEM={value:null},TK={w:.12,t:.1,wa:.85};
const GQ={low:{dm:.5,cs:[32,24],tr:.3,pr:1,sh:1024},mid:{dm:.75,cs:[48,32],tr:.6,pr:1.5,sh:2048},high:{dm:1,cs:[64,40],tr:1,pr:2,sh:4096}}[GFX];
/* ===================== 월드 정의 ===================== */
const SEED=(()=>{const m=/[?&]seed=(\d+)/.exec(location.search);return m?(+m[1]>>>0)||1:(Math.random()*1e9|0)+1})();
const MAPKEY=(()=>{const m=/[?&]size=([sml])/.exec(location.search);let v=m?m[1]:null;if(!v)try{v=localStorage.getItem('sim_map')}catch(e){}return /^[sml]$/.test(v||'')?v:'l'})(),MAPSZ={s:1,m:1.35,l:1.7}[MAPKEY];
const srng=(()=>{let a=SEED>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
const HUE=(srng()-.5)*.05;
const RW=[
 {id:'ALPHA',name:'도심 공항 ALPHA',sn:'ALPHA',ct:1,x:0,z:0,w:60,len:3600,el:4},
 {id:'BRAVO',name:'도심 공항 BRAVO',sn:'BRAVO',ct:1,x:1500,z:-7500,w:60,len:3600,el:4},
 {id:'CHARLIE',name:'외곽 공항 CHARLIE (서쪽)',sn:'CHARLIE',x:-3300,z:-2500,w:60,len:3600,el:4},
 {id:'DELTA',name:'외곽 공항 DELTA (동쪽)',sn:'DELTA',x:4800,z:-2200,w:60,len:3600,el:4},
 {id:'ECHO',name:'외곽 공항 ECHO (북서쪽)',sn:'ECHO',x:-2500,z:-9500,w:60,len:3600,el:4}];
RW.forEach((r,i)=>r.ts=i?1:-1);
const EXC={ALPHA:[[1200,3000]]};
const ARC={ALPHA:[[2500,-2600,3000,58],[2900,1300,2800,-38],[-2700,-3600,2600,102]],BRAVO:[[-2400,-1800,2800,72],[-2500,2000,3000,-48]],CHARLIE:[[-2500,-1500,2800,28],[-2400,2200,2600,118],[3300,-2600,3000,-62]],DELTA:[[-2300,2300,2800,76],[2600,-2700,2600,-24],[2700,2400,3000,148]],ECHO:[[-2500,-1800,2800,44],[-2400,2100,3000,-72]]};
RW.forEach(r=>{r.ex=EXC[r.id]||[[640,3000]];r.xr=Math.max(0,r.ex[r.ex.length-1][0]-640);if(r.id!='ALPHA')r.xr=Math.max(r.xr,1300)});
const RW2=[];RW.forEach(r=>r.ex.forEach((e,k)=>RW2.push({id:r.id+(k+2),name:r.name+" · 활주로 "+(k+2),sn:r.sn,u:e[0],x:r.x+r.ts*e[0],z:r.z,w:60,len:e[1],el:r.el,p:r})));const RWA=RW.concat(RW2);RW[0].tz=2050;RW[0].sl=3000;const ARW=[];RW.forEach(r=>(ARC[r.id]||[]).forEach(([dx,dz,len,h],k)=>{const q=h*Math.PI/180;ARW.push({id:r.id+'R'+(k+1),name:r.name+' · 활주로 R'+(k+1),sn:r.sn,dx,dz,x:r.x+dx,z:r.z+dz,w:60,len,el:r.el,p:r,h:q,sh:Math.sin(q),ch:Math.cos(q)})}));
// [x,z,반경,높이]
const FT=[[-900,300,900,130],[-1200,-700,850,200],[950,-200,800,110],[1100,700,950,170],
 [-900,-3500,1050,380],[-1600,-4100,800,300],[2500,-3100,1200,520],[3400,-3900,900,350],[400,-4500,600,150],
 [500,-6600,900,170],[3000,-6300,1100,430],[2900,-7900,950,330],[700,-8200,850,230],
 [-2800,-6700,1500,700],[4300,-7100,1600,780],[1700,-9900,1700,650]];
FT.forEach((f,i)=>{const n=i<4;f[0]+=(srng()-.5)*(n?160:700);f[1]+=(srng()-.5)*(n?160:700);f[2]*=n?.9+srng()*.2:.8+srng()*.45;f[3]*=n?.8+srng()*.4:.6+srng()*.85});
FT.forEach((f,i)=>{if(i>=4){f[2]*=.8;f[3]*=.85}});
// 도시 부지 [중심x, 중심z, 반폭x, 반폭z]
const CITY=[[750,-250,550,1000],[550,-7500,600,1100]];
const cityD=(x,z)=>{let m=1e18;for(let i=0;i<CITY.length;i++){const c=CITY[i],a=Math.max(0,Math.abs(x-c[0])-c[2]),b=Math.max(0,Math.abs(z-c[1])-c[3]),d=a*a+b*b;if(d<m)m=d}return Math.sqrt(m)};
const hs=(i,j)=>{const n=Math.sin(i*127.1+j*311.7+SEED*.0173)*43758.5453;return n-Math.floor(n)};
function nz(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),w=fz*fz*(3-2*fz);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-w)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*w}
const landQ=(x,z)=>{const v=nz(x*.00065+7.3,z*.00065+3.1)*.7+nz(x*.0021+1.7,z*.0021+9.2)*.3,e=cl(Math.min(x-(500-13700*MAPSZ),(500+13700*MAPSZ)-x,z-(-5750-14700*MAPSZ),(-5750+14700*MAPSZ)-z)/700,0,1),q=cl((v-.46)/.07,0,1);return q*q*(3-2*q)*e};
// 랜덤 공항 배치 (시드마다 다름): 평야 위 · 산/다른 공항과 겹치지 않게. 산은 넓어진 맵에 맞춰 재배치
const APOS=[];
{const ox=500,oz=-5750,SX=2.05*MAPSZ,SZ=1.95*MAPSZ;
 FT.forEach((f,i)=>{if(i>=4){f[0]=ox+(f[0]-ox)*SX;f[1]=oz+(f[1]-oz)*SZ;f[2]*=1.15;f[3]*=1.1}});
 const dflt=[[0,0],[1500,-7500],[-3300,-2500],[4800,-2200],[-2500,-9500]];
 const score=(x,z,ts,city)=>{let g=0,n=0;for(let a=-1;a<=3;a++)for(let b=-6;b<=6;b++){n++;g+=landQ(x+ts*a*330,z+b*330)}
  if(city)for(const[a,b]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]){n+=3;g+=3*landQ(city[0]+a*city[2],city[1]+b*city[3])}return g/n};
 for(let i=0;i<5;i++){const ts=i?1:-1;let got=null,best=-1,minD=7000*(1+(MAPSZ-1)*.5);
  for(let t=0,v=0;t<20000*MAPSZ&&v<700;t++){if(t%3000==2999)minD*=.85;
   const x=500+(srng()-.5)*24600*MAPSZ,z=-5750+(srng()-.5)*26100*MAPSZ;
   if(APOS.some(q=>Math.hypot(q[0]-x,q[1]-z)<minD))continue;
   if(FT.some((f,k)=>k>=4&&Math.hypot(x+ts*450-f[0],z-f[1])<f[2]*1.9+1700))continue;
   {let hi=0;for(let dz=-4500;dz<=4500&&!hi;dz+=300)for(let dx=-300;dx<=900&&!hi;dx+=300){const px=x+ts*dx,pz=z+dz;for(let k=4;k<FT.length;k++){const f=FT[k],ex=px-f[0],ez=pz-f[1];if(f[3]*Math.exp(-(ex*ex+ez*ez)/(f[2]*f[2]*.42))>25){hi=1;break}}}if(hi)continue}
   v++;const city=i==0?[x+750,z-250,550,1000]:i==1?[x-950,z,600,1100]:null,sc=score(x,z,ts,city);
   if(sc>best){best=sc;got=[Math.round(x),Math.round(z)]}}
  APOS.push(got||dflt[i])}
 APOS.forEach((q,i)=>{RW[i].x=q[0];RW[i].z=q[1]});
 RW2.forEach(r=>{r.x=r.p.x+r.p.ts*r.u;r.z=r.p.z});ARW.forEach(a=>{a.x=a.p.x+a.dx;a.z=a.p.z+a.dz;const p=a.p,ts=p.ts,far=a.dx*ts<0,lim=(far?(p.tz||1700):(p.tz||1400))-60,hx=p.x+ts*(far?110:(p.xr?1090:560)),hz=p.z+Math.max(-lim,Math.min(lim,a.dz)),e1=[a.x+a.sh*a.len/2,a.z+a.ch*a.len/2],e2=[a.x-a.sh*a.len/2,a.z-a.ch*a.len/2],e=Math.hypot(e1[0]-hx,e1[1]-hz)<Math.hypot(e2[0]-hx,e2[1]-hz)?e1:e2,dx=e[0]-hx,dz=e[1]-hz,L=Math.hypot(dx,dz);a.tx={x:(hx+e[0])/2,z:(hz+e[1])/2,len:L,w:24,el:p.el,sh:dx/L,ch:dz/L,hx,hz}});
 CITY[0]=[RW[0].x+750,RW[0].z-250,550,1000];CITY[1]=[RW[1].x-950,RW[1].z,600,1100];
 for(let i=0;i<4;i++){FT[i][0]+=RW[0].x;FT[i][1]+=RW[0].z}}
// 랜덤 도시: 평야 위, 활주로/산/다른 도시와 안 겹치게
{const fit=(x,z,hx,hz)=>{
  for(const rw of RW)if(Math.abs(x-rw.x)<hx+rw.w*3+700&&Math.abs(z-rw.z)<hz+rw.len*.62+900)return 0;
  for(const c of CITY)if(Math.abs(x-c[0])<hx+c[2]+500&&Math.abs(z-c[1])<hz+c[3]+500)return 0;
  for(const f of FT)if(Math.hypot(x-f[0],z-f[1])<f[2]*1.7+Math.hypot(hx,hz))return 0;
  for(const[a,b]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]])if(landQ(x+a*hx,z+b*hz)<.98)return 0;
  return 1};
 for(let i=2;i<RW.length;i++){if(srng()<.6)for(let t=0;t<400;t++){const rw=RW[i],hx=330+srng()*280,hz=420+srng()*420,x=rw.x+(srng()<.5?-1:1)*(1500+srng()*1300),z=rw.z+(srng()-.5)*3000;if(fit(x,z,hx,hz)){CITY.push([Math.round(x),Math.round(z),Math.round(hx),Math.round(hz)]);break}}}
 for(let n=0,t=0;n<Math.round(13*MAPSZ*MAPSZ)&&t<20000*MAPSZ*MAPSZ;t++){const hx=330+srng()*280,hz=420+srng()*420,x=500+(srng()-.5)*26000*MAPSZ,z=-5750+(srng()-.5)*27500*MAPSZ;
  if(fit(x,z,hx,hz)){CITY.push([Math.round(x),Math.round(z),Math.round(hx),Math.round(hz)]);n++}}}
// 랜덤 산지: 산맥(봉우리 줄) + 평야 위 낮은 구릉
{const clr=(x,z,r)=>{
  for(const rw of RW)if(Math.abs(x-rw.x)<r*1.4+rw.w*3+500&&Math.abs(z-rw.z)<r*1.4+rw.len*.62+700)return 0;
  for(const c of CITY)if(Math.abs(x-c[0])<r*1.5+c[2]+400&&Math.abs(z-c[1])<r*1.5+c[3]+400)return 0;
  return 1};
 for(let k=0,t=0;k<Math.round(5*MAPSZ*MAPSZ)&&t<1500*MAPSZ*MAPSZ;t++){const cx=500+(srng()-.5)*23500*MAPSZ,cz=-5750+(srng()-.5)*26000*MAPSZ;if(!clr(cx,cz,1800))continue;k++;
  const ang=srng()*6.28,n=3+(srng()*2|0);
  for(let i=0;i<n;i++){const d=(i-n/2)*1300+srng()*500,x=cx+Math.cos(ang)*d+(srng()-.5)*500,z=cz+Math.sin(ang)*d+(srng()-.5)*500,r=650+srng()*800;
   if(!clr(x,z,r))continue;FT.push([x,z,r,240+srng()*330*(1-Math.abs(i-n/2)/n*.8)])}}
 for(let k=0,t=0;k<Math.round(10*MAPSZ*MAPSZ)&&t<1200*MAPSZ*MAPSZ;t++){const x=500+(srng()-.5)*26400*MAPSZ,z=-5750+(srng()-.5)*27400*MAPSZ,r=450+srng()*500;if(!clr(x,z,r))continue;k++;FT.push([x,z,r,50+srng()*90])}}
const axf=(rw,x)=>{const u=(x-rw.x)*rw.ts;return u>0?Math.max(0,u-620-(rw.xr||0)):-u};
function terrain(x,z){
 let h=-6;{const d=cityD(x,z);if(d<150)h=-6+9.5*(1-d/150)}
 for(const rw of RW){const dx=axf(rw,x),dz=Math.abs(z-rw.z),ex=Math.max(0,dx-rw.w*2.4),ez=Math.max(0,dz-(rw.sl?rw.sl*1.07:rw.len*.62)),dn=Math.sqrt(ex*ex/57600+ez*ez/67600);
  if(dn<1){const ih=-6+(rw.el+6)*.5*(1+Math.cos(Math.PI*dn));if(ih>h)h=ih}}
 for(const f of FT){const dx=x-f[0],dz=z-f[1],d2=dx*dx+dz*dz,r2=f[2]*f[2];
  if(d2<r2*2.5){const b=f[3]*Math.exp(-d2/(r2*.42)),rg=Math.sin(x*.015)*Math.cos(z*.015)*b*.08;h=Math.max(h,-4+b+rg)}}
 {const ls=landQ(x,z);if(ls>0){const ph=-6+(2.8+nz(x*.004,z*.004)*.6+6)*ls;if(ph>h)h=ph}}
 if(h>6)h+=(nz(x*.004,z*.004)*2-1)*Math.min(32,h*.22)+(nz(x*.018,z*.018)-.5)*Math.min(8,h*.08)+(nz(x*.07,z*.07)-.5)*Math.min(2.5,h*.03);
 for(const rw of RW){const dx=axf(rw,x),dz=Math.abs(z-rw.z),sw=rw.w*1.9,sl=rw.sl||rw.len*.58,bl=110;
  if(dx<sw+bl&&dz<sl+bl){const ux=Math.max(0,dx-sw)/bl,uz=Math.max(0,dz-sl)/bl,t=Math.min(1,Math.sqrt(ux*ux+uz*uz)),s=t*t*(3-2*t);h=rw.el*(1-s)+h*s}}
 for(const a0 of ARW)for(const a of[a0,a0.tx]){if(!a)continue;const dx=x-a.x,dz=z-a.z,al=Math.abs(dx*a.sh+dz*a.ch),ac=Math.abs(dx*a.ch-dz*a.sh),sw=a.w*1.9,sl=a.len*.58,bl=110;if(ac<sw+bl&&al<sl+bl){const ux=Math.max(0,ac-sw)/bl,uz=Math.max(0,al-sl)/bl,t=Math.min(1,Math.sqrt(ux*ux+uz*uz)),s=t*t*(3-2*t);h=a.el*(1-s)+h*s}}
 return h}
function platAt(x,z,m){for(const r of RW){const u=(x-r.x)*r.ts;if(u>-60-m&&u<860+(r.xr||0)+m&&Math.abs(z-r.z)<r.len/2+m+60)return 1}return 0}
function rwAt(x,z,m){for(const rw of RWA)if(Math.abs(x-rw.x)<=rw.w/2+m&&Math.abs(z-rw.z)<=rw.len/2+m)return rw;for(const a of ARW){const dx=x-a.x,dz=z-a.z,al=dx*a.sh+dz*a.ch,ac=dx*a.ch-dz*a.sh;if(Math.abs(ac)<=a.w/2+m&&Math.abs(al)<=a.len/2+m)return a}return null}

/* ===== 도로망 데이터: 도시·공항 연결, 바다/산/활주로 구간은 끊김 ===== */
const inCity=(x,z,m)=>CITY.some(c=>Math.abs(x-c[0])<c[2]+m&&Math.abs(z-c[1])<c[3]+m);
const ROADS=[],VIL=[];
{const okV=(x,z,m)=>{const y=terrain(x,z);return y>2.5&&y<4&&cityD(x,z)>m&&!rwAt(x,z,m+150)&&!platAt(x,z,m)};
 // 마을 52 + 도시 외곽 주거지 40
 for(let t=0;t<150000&&VIL.length<280;t++){const sub=VIL.length>=150;let x,z;
  if(sub){const c=CITY[(srng()*CITY.length)|0],a=srng()*6.2832;x=c[0]+Math.cos(a)*(c[2]+300+srng()*1100);z=c[1]+Math.sin(a)*(c[3]+300+srng()*1100)}
  else{x=500+(srng()-.5)*27500;z=-5750+(srng()-.5)*29500}
  if(okV(x,z,160)&&okV(x+70,z+50,160)&&okV(x-70,z-50,160)&&VIL.every(v=>Math.hypot(v[0]-x,v[1]-z)>(sub?420:1100)))VIL.push([x,z,sub?1:0])}
 const RN=[];CITY.forEach(c=>RN.push([c[0],c[1],0]));RW.forEach((rw,i)=>RN.push([rw.x+(i?-1:1)*175,rw.z-220,0]));const NH=RN.length;VIL.forEach(v=>RN.push([v[0],v[1],1]));
 const E=new Map(),add=(i,j)=>E.set(Math.min(i,j)+'-'+Math.max(i,j),[i,j]),dd=(i,j)=>Math.hypot(RN[i][0]-RN[j][0],RN[i][1]-RN[j][1]);
 {const inT=[0],rest=new Set(RN.map((_,i)=>i).filter(i=>i));while(rest.size){let bi=-1,bj=-1,bd=1e18;for(const j of rest)for(const i of inT){const d=dd(i,j);if(d<bd){bd=d;bi=i;bj=j}}add(bi,bj);inT.push(bj);rest.delete(bj)}}
 for(let i=0;i<NH;i++)RN.map((_,j)=>[j,dd(i,j)]).filter(q=>q[0]<NH&&q[0]!=i).sort((p,q)=>p[1]-q[1]).slice(0,2).forEach(([j])=>add(i,j));
 RN.forEach((A,i)=>{if(i>=NH)RN.map((_,j)=>[j,dd(i,j)]).filter(q=>q[0]!=i).sort((p,q)=>p[1]-q[1]).slice(0,2).forEach(([j,d])=>{if(d<3200)add(i,j)})});
 // 지형을 따라 흐르는 경로: 가로 오프셋을 비터비로 골라 급경사·물·산을 피함
 const route=(A,B)=>{const d=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(4,Math.ceil(d/30)),ex=(B[0]-A[0])/d,ez=(B[1]-A[1])/d,O=[-90,-60,-30,0,30,60,90],M=O.length,cs=[],bk=[];
  for(let s=0;s<=n;s++){const u=s/n,env=Math.min(1,Math.sin(u*Math.PI)*Math.min(3,d/400)),row=[];for(const o of O){const k=o*env,x=A[0]+(B[0]-A[0])*u-ez*k,z=A[1]+(B[1]-A[1])*u+ex*k;row.push([x,z,terrain(x,z),k])}cs.push(row)}
  let cost=new Array(M).fill(0);
  for(let s=1;s<=n;s++){const nc=[],bb=[];for(let m=0;m<M;m++){const q=cs[s][m],pen=(q[2]<2.2?500:q[2]>40?300:0)+(q[2]>14?(q[2]-14)*3:0);let best=1e18,bi=0;for(let p=0;p<M;p++){const r=cs[s-1][p],c=cost[p]+Math.abs(q[2]-r[2])*14+Math.abs(q[3]-r[3])*1.6;if(c<best){best=c;bi=p}}nc.push(best+pen);bb.push(bi)}cost=nc;bk.push(bb)}
  let m=cost.indexOf(Math.min(...cost));const idx=new Array(n+1);for(let s=n;s>=0;s--){idx[s]=m;if(s>0)m=bk[s-1][m]}
  let pts=idx.map((m,s)=>[cs[s][m][0],cs[s][m][1]]);
  for(let k=0;k<9;k++)pts=pts.map((p,i)=>i==0||i==n?p:[(pts[i-1][0]+2*p[0]+pts[i+1][0])/4,(pts[i-1][1]+2*p[1]+pts[i+1][1])/4]);
  return pts};
 E.forEach(([i,j])=>{const A=RN[i],B=RN[j];if(Math.hypot(A[0]-B[0],A[1]-B[1])<60)return;const w=(A[2]||B[2])?7:11.5;let cur=[],py=null;
  const flush=()=>{if(cur.length>6){cur.w=w;ROADS.push(cur)}cur=[];py=null};
  route(A,B).forEach(([x,z])=>{const y=terrain(x,z);if((A[2]&&Math.hypot(x-A[0],z-A[1])<16)||(B[2]&&Math.hypot(x-B[0],z-B[1])<16))return;
   if(y>1.9&&y<40&&!rwAt(x,z,70)&&!platAt(x,z,40)&&!inCity(x,z,15)&&(py===null||Math.abs(y-py)<6.5)){cur.push([x,z,y]);py=y}else flush()});flush()})}
const RDK=new Set();ROADS.forEach(r=>r.forEach(p=>RDK.add(Math.floor(p[0]/40)+','+Math.floor(p[1]/40))));
const onRoad=(x,z,m)=>{const a=Math.floor((x-m-6)/40),b=Math.floor((x+m+6)/40),c=Math.floor((z-m-6)/40),d=Math.floor((z+m+6)/40);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)if(RDK.has(i+','+j))return 1;return 0};

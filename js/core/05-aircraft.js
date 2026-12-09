/* ===================== 기체 ===================== */
const WBEND={value:0};
let UL=()=>{},surf=[],strobe=[],P,mdl,fus,wingG=[],engO=[],tailG,gearG,stump={},st,ap,ctl,cq=new QT(),pil=null,cm=0,slow=0,ff=1;
let HG=4.4,HB=2.7;const DB=[],deathPos=new V3(),wreck=new V3();
const ACL=[{n:'SKYLINE AIRLINES',r:'HL-SKY1',a:0x0a2a52,s:'#0a2a52',o:0xf26a1b},{n:'AURORA AIR',r:'HL-AUR2',a:0x0f5132,s:'#0f5132',o:0x38bdf8},{n:'PACIFIC WINGS',r:'HL-PAC3',a:0x9b1c1c,s:'#9b1c1c',o:0xfbbf24},{n:'NORDIC JET',r:'HL-NOR4',a:0x134e5e,s:'#134e5e',o:0xfacc15}],
ACT=[{n:'SK-200 표준형',s:1.8,l:1,e:1,t:120000,em:48000,w:125,vr:60,fb:6,f:19000,px:[110,176],al:[0,1]},
{n:'RJ-100 소형',s:1.45,l:.92,e:.9,t:70000,em:30000,w:80,vr:56,fb:4,f:11000,px:[60,100],al:[2,0]},
{n:'SK-300 대형',s:2.15,l:1.1,e:1.15,t:190000,em:72000,w:195,vr:64,fb:9,f:30000,px:[200,280],al:[3,2]}];
// ---- 추가 기종: 날개 위 엔진 높이/앞뒤를 형상에서 계산하는 보조 함수 ----
const _wY=(X,s)=>-.33+(s.wy||0)-.33*((s.fd||1)-1)+(.08+(s.wd||0))*X,
 _wLE=(X,s)=>{const w=s.ws||1,x=Math.abs(X)/w,le=x<2.4?-1.45+.78*x/2.4:-.67+2.09*(x-2.4)/6.4;return .5+(le-.5)*(s.wc||1)+(s.wsw||0)*Math.abs(X)+.1+(s.wz||0)},
 _eW=(X,s,sc,o)=>Object.assign({x:X,y:_wY(Math.abs(X),s)-1.12*sc,z:_wLE(X,s)-.77*sc,sc,kind:'fan',mount:'wing'},o||{}),
 _both=(X,s,sc,o)=>[-1,1].map(sd=>_eW(sd*X,s,sc,o));
{const A=(t,spec,eng)=>{t.spec=spec;t.eng=eng;ACT.push(t)};
 // 터보프롭 지역기: 고익, T형 꼬리, 가는 날개, 프롭 2발
 {const sp={ws:1.1,wc:.72,wtp:.8,wd:-.05,wy:1.45,fd:.88,wl:0,hs:.85,vs:1.1,tt:1,gx:1.2};
  A({n:'TP-70 터보프롭',s:1.35,l:.9,e:.85,t:36000,em:16000,w:85,vr:48,fb:2.2,f:5200,px:[48,72],al:[1,3],tmk:.9,crz:96},sp,
   [-1,1].map(sd=>({x:sd*3.9,y:_wY(3.9,sp)-.38,z:_wLE(3.9,sp)+.4,sc:.85,kind:'prop',mount:'wing',blades:4})))}
 // 4발 초대형기
 {const sp={ws:1.2,wc:1.08,wsw:.08,wlh:1.2,hs:1.2,vs:1.25,vc:1.1,fd:1.18,fl:1.15};
  A({n:'SK-900 초대형',s:2.4,l:1.15,e:1.05,t:150000,em:92500,w:262,vr:72,fb:7.5,f:72000,px:[420,520],al:[3,0],crz:140},sp,
   [].concat(_both(3.5,sp,1.05),_both(7.3,sp,1.05)))}
 // 비즈니스 제트: 후방 동체 엔진, T형 꼬리
 {const sp={ws:.8,wc:.68,wtp:.55,wsw:.28,wlh:.7,hs:.9,hc:.8,vs:.95,vc:.85,tt:1,fd:.82};
  A({n:'BJ-50 비즈니스',s:1.15,l:.78,e:.55,t:23000,em:14000,w:76,vr:52,fb:1.8,f:4800,px:[6,14],al:[0,2],crz:150},sp,
   [-1,1].map(sd=>({x:sd*2.05,y:.55,z:5.2,sc:.55,kind:'fan',mount:'fuse',pl:1.13})))}
 // 3발 중장거리기: 날개 2발 + 꼬리 중앙 1발
 {const sp={ws:1.12,wc:1.05,wlh:1.1,hs:1.1,vs:1.1};
  A({n:'TJ-400 3발',s:2.2,l:1.12,e:1,t:135000,em:65700,w:178,vr:66,fb:7.3,f:34000,px:[220,300],al:[2,1],crz:132},sp,
   [].concat(_both(4.7,sp,1),[{x:0,y:2.75,z:4.8,sc:1.05,kind:'fan',mount:'tail',pl:.9}]))}
}
let ACI=0;try{ACI=Math.max(0,Math.min(ACT.length*2-1,+localStorage.getItem('sim_ac')||0))|0}catch(e){}
/* ===== 엔진 배치 · 뱅크 =====
 엔진은 ENGS 목록(위치·크기·종류·장착 위치)으로 만든다. 조종석·계기는 엔진 1/2 두 채널(뱅크)로 동작한다:
 뱅크 0 = 왼쪽, 뱅크 1 = 오른쪽, 가운데(|x|<.6) 엔진은 양쪽에 절반씩, 엔진이 1개면 뱅크 0 전부.
 EW[b] = 뱅크 b 의 추력 가중치(대칭 배치면 [1,1]) · EA[b] = 팔 길이(요 모멘트) · EHW[b] = 뱅크가 날개에 달려 있는가 */
// 기체 스펙 기본값(= 기존 모델). 값이 전부 기본이면 모델이 바이트 단위로 같게 만들어진다.
// ws 날개 길이배율, wc 코드 배율, wtp 날개끝 코드 배율, wth 두께 배율, wsw 후퇴(좌표/좌표), wd 상반각 추가(좌표/좌표), wy 날개 상하, wz 날개 앞뒤,
// wl 윙렛(0 없음/1 있음), wlh 윙렛 높이 배율, hs 수평꼬리 길이, hc 수평꼬리 코드, hd 수평꼬리 상반각, vs 수직꼬리 높이, vc 수직꼬리 코드, tt T형 꼬리(0..1),
// fd 동체 지름 배율, fl 동체 길이 배율(추가)
const SPD={ws:1,wc:1,wtp:1,wth:1,wsw:0,wd:0,wy:0,wz:0,wl:1,wlh:1,hs:1,hc:1,hd:0,fm:0,fc:null,vs:1,vc:1,tt:0,fd:1,fl:1,gx:2.45,fn:1,tf:1,fk:1};
// 동체 재질 프리셋: 0 도장(기본), 1 복합재(무광), 2 연마 알루미늄, 3 광택 도장, 4 티타늄
const FMAT=[{},{metalness:0,roughness:.5,clearcoat:.25,clearcoatRoughness:.4},{color:0xdfe3e8,metalness:.95,roughness:.14,clearcoat:0},{metalness:.1,roughness:.12,clearcoat:1,clearcoatRoughness:.02},{color:0xb9b2a6,metalness:.85,roughness:.3,clearcoat:0}];
// 동체 선반 테이블 [z, 반경]: fn 기수 둥글기(>1 뭉툭), tf 꼬리 둥글기(>1 뭉툭). 기본값이면 원래 값 그대로.
const FPR0=[[-10.6,.035],[-10.25,.18],[-9.65,.48],[-8.8,.88],[-7.7,1.18],[-6.2,1.38],[-3.8,1.48],[0,1.5],[4.8,1.46],[7.3,1.3],[9.1,.98],[10.2,.58],[10.8,.12]];
function fusPR(SP){if(SP.fn===1&&SP.tf===1)return FPR0.map(p=>p.slice());
 return FPR0.map(([z,r])=>{if(z<-6.2&&SP.fn!==1)r=1.38*Math.pow(r/1.38,1/SP.fn);else if(z>4.8&&SP.tf!==1)r=1.46*Math.pow(r/1.46,1/SP.tf);return[z,r]})}
const specOf=TY=>Object.assign({},SPD,TY.spec||{});
let CD0=.025,CDI=.045,TMK=.45;
let ENGS=[],EW=[1,1],EA=[1,1],EHW=[1,1],ENBK=[1,1];
const ew=i=>EW[i]>0&&(!EHW[i]||st.wing[i])?1:0; // 뱅크 i 의 엔진이 (날개 포함) 살아 있는가
function engLayout(TY){let a=TY.eng;const sc=TY.e,sc0=TY.e,y0=-1.12+1.215*(1-sc);
 if(!a)a=[-1,1].map(sd=>({x:sd*4.35,y:y0,z:-.7,sc}));
 const n=a.length;a=a.map(e=>Object.assign({kind:'fan',mount:'wing',sc:1},e));a.forEach(e=>{if(e.k==null)e.k=e.thr!=null?e.thr:(e.sc/sc0)**2});const ks=a.reduce((t,e)=>t+e.k,0);a.forEach(e=>{e.k/=ks;e.dead=0;e.bw=n===1?[1,0]:e.x<-.6?[1,0]:e.x>.6?[0,1]:[.5,.5];e.bank=e.bw[0]>=e.bw[1]?0:1});return a}
function engRecalc(){EW=[0,0];EA=[0,0];EHW=[0,0];const n=ENGS.length,ar=[0,0];
 for(const e of ENGS){if(e.dead)continue;const w=e.bw;for(let b=0;b<2;b++)if(w[b]>0){EW[b]+=2*e.k*w[b];ar[b]+=2*e.k*w[b]*Math.abs(e.x)/4.35;if(e.mount==='wing')EHW[b]=1}}
 EA=[0,1].map(b=>EW[b]>0?ar[b]/EW[b]:0)}
function engBanks(){engRecalc();ENBK=[0,1].map(b=>ENGS.some(e=>e.bw[b]>0)?1:0)}
function aeroOf(TY,SP,engs){
 const wa=(ws,wc,tp)=>{let a=0;const N=44;for(let i=0;i<N;i++){const x=(i+.5)/N*8.8,c=x<2.4?3.95+(3.22-3.95)*x/2.4:3.22+(1.03-3.22)*(x-2.4)/6.4;a+=c*(1+(tp-1)*x/8.8)}return a*8.8/N*ws*wc};
 const r=wa(SP.ws,SP.wc,SP.wtp)/wa(1,1,1),W=TY.w*r;
 const b=17.6*TY.s*SP.ws,b0=17.6*TY.s,AR=b*b/W,AR0=b0*b0/TY.w,wf=1-.07*(SP.wl?Math.min(SP.wlh,1.6):0),wf0=1-.07;
 const sc0=TY.e,esz=TY.er||TY.e,esum=engs.reduce((t,e)=>t+(e.sc/esz)**2,0),tail=(SP.hs*SP.hc+SP.vs*SP.vc)/2;
 const th=engs.reduce((t,e)=>t+TY.t*(e.thr!=null?e.thr:(e.sc/sc0)**2),0);
 return{WA:W,AR,span:b,CDI:.045*(AR0/AR)*(wf/wf0)*(1+.15*Math.abs(SP.wsw)),
  CD0:.025*(.4*SP.fd*SP.fl*SP.fk+.3*r+.12*tail+.18*esum/2)/Math.sqrt(r)*(1+.05*Math.abs(SP.hd))*(1+.1*Math.abs(SP.wsw)),
  TT:th/2,thrust:th,FB:TY.fb*esum/2,EM:TY.em*(.38*SP.fd*SP.fd*SP.fl+.3*r*Math.sqrt(SP.ws)+.07*tail+.25*esum/2)}}
// 형상(스펙)에서 면적·항력·질량·추력을 계산한다. 기본 스펙이면 TY 값 그대로.
function deriveAero(TY,SP){const a=aeroOf(TY,SP,ENGS);WA=a.WA;CDI=a.CDI;CD0=a.CD0;TT=a.TT;FB=a.FB;EM=a.EM}
// 에디터/목록용: 빌드 없이 기종 통계를 계산
// 비행 모델(06-controls-physics)과 같은 식으로 수평비행 최고속도 등을 계산
function perfOf(TY){const SP=specOf(TY),a=aeroOf(TY,SP,engLayout(TY)),tk=TY.tmk||.45,m=a.EM+.5*TY.f+.8*TY.px[1]*95,G9=9.81;
 const vmax=h=>{const rho=1.225*Math.exp(-h/8500),sa=340.3-.0045*Math.min(h,11000);let best=0;
  for(let v=40;v<420;v+=1){const M=v/sa,q=.5*rho*v*v,CL=Math.min(2.3,m*G9/(q*a.WA)),CD=a.CD0+a.CDI*CL*CL+Math.pow(Math.max(0,M-.8)/.1,2)*.05,T=a.thrust*Math.pow(rho/1.225,.75)*(1-tk*Math.min(M,.85));
   if(T>=q*a.WA*CD&&m*G9/(q*a.WA)<=2.3)best=v}return best};
 const vs=(rho,cl)=>Math.sqrt(2*m*G9/(rho*a.WA*cl));
 return{m,vmax0:vmax(0),vmax10:vmax(10000),vsFull:vs(1.225,2.3),vsClean:vs(1.225,1.7),LDmax:1/(2*Math.sqrt(a.CD0*a.CDI)),CD0:a.CD0,CDI:a.CDI,WA:a.WA,AR:a.AR,span:a.span,thrust:a.thrust,TW:a.thrust/(m*G9)}}
function acStats(TY){const SP=specOf(TY),a=aeroOf(TY,SP,engLayout(TY));a.mtow=a.EM+TY.f;a.n=(TY.eng?TY.eng.length:2);a.LD=Math.sqrt(Math.PI*.8*a.AR/(4*a.CD0));return a}
// ---- 커스텀 기체: 편집기 설정(c)에서 엔진 배치와 기종(ACT 항목)을 만든다 ----
// c = {name, base, livery, spec:{...SPD 일부}, eng:{n:1..4, kind:'fan'|'prop', mount:'wing'|'fuse', sc, tm}}
function makeEng(c,SP){
 const n=Math.max(1,Math.min(4,c.n|0||2)),kind=c.kind||'fan',sc=c.sc||1,R=kind==='prop'?2*sc:1.1*sc,minX=1.5*SP.fd+R+.35;
 if(c.mount==='fuse'&&n===2&&kind==='fan'){const x=1.44*SP.fd+.45+.8*sc,gap=x-1.44*SP.fd;return[-1,1].map(sd=>({x:sd*x,y:.55,z:5.2,sc,kind,mount:'fuse',pl:Math.max(.3,gap/sc-.45)}))}
 const wing=X=>kind==='prop'?{x:X,y:_wY(Math.abs(X),SP)-.38,z:_wLE(X,SP)+.4,sc,kind,mount:'wing',blades:4}:_eW(X,SP,sc),out=[];
 let xs=n>=4?[Math.max(minX,.36*8.8*SP.ws)]:n>=2?[Math.max(minX,.5*8.8*SP.ws)]:[];
 if(n>=4)xs.push(Math.max(.78*8.8*SP.ws,xs[0]+2*R+.3));
 xs.forEach(x=>[-1,1].forEach(sd=>out.push(wing(sd*x))));
 if(n%2)out.push(kind==='prop'?{x:0,y:0,z:-10.9+2.05*sc,sc,kind,mount:'nose',blades:4}:{x:0,y:1.46*SP.fd-.1+1.4*sc,z:4.8,sc,kind,mount:'tail',pl:.9});
 return out}
const CUSMAX=6;let CUS=[];try{CUS=JSON.parse(localStorage.getItem('sim_custom')||'[]').filter(c=>c&&c.eng&&c.spec)}catch(e){}
function customType(c){
 const B=ACT[c.base]||ACT[0],SP=specOf({spec:c.spec}),eng=makeEng(c.eng,SP),n=eng.length,nb=B.eng?B.eng.length:2,tm=c.eng.tm||1;
 return Object.assign({},B,{n:c.name||'커스텀',e:c.eng.sc||1,er:B.e,t:B.t*nb*tm/n,fb:B.fb*nb*tm/n,spec:SP,eng,al:[(c.livery|0)%ACL.length,((c.livery|0)+1)%ACL.length],px:c.seats?[Math.max(1,Math.round(c.seats*.62)),c.seats]:B.px,cus:1,base:c.base,cfg:c,tmk:c.eng.kind==='prop'?.9:.45,crz:c.eng.kind==='prop'?96:(B.crz!=null?B.crz:[125,116,136][c.base]||125)})}
function seatCap(c){const B=ACT[c.base]||ACT[0],b=specOf(B),s=specOf({spec:c.spec});return Math.max(4,Math.round(B.px[1]*(s.fl*B.l/(b.fl*B.l))*(s.fd/b.fd)*1.2))}
function cusRebuild(){// ACT 의 커스텀 구간(기본 기종 뒤)을 저장 목록에 맞게 다시 채운다
 const nb=ACT.findIndex(t=>t.cus);if(nb>=0)ACT.length=nb;CUS.forEach(c=>ACT.push(customType(c)))}
function cusSave(){try{localStorage.setItem('sim_custom',JSON.stringify(CUS))}catch(e){}}
cusRebuild();try{ACI=Math.max(0,Math.min(ACT.length*2-1,+localStorage.getItem('sim_ac')||0))|0}catch(e){}
let LTS=null,LS={auto:1,nav:0,bcn:0,stb:0,lnd:0,txi:0,tof:0,logo:0};let FMAX=19000,FB=6,TT=120000,EM=48000,PXL=110,PXH=176,WPT=.5;const APD=RW.map((r,i)=>{const big=CITY.some(c=>Math.hypot(c[0]-r.x,c[1]-r.z)<3500)?1:0;return big?{big,fuel:[.74,.7,.72,.71,.73][i],fee:[1200,1100,1150,1150,1180][i],fm:[1.4,1.3,1.35,1.35,1.38][i]}:{big,fuel:[.6,.58,.6,.56,.64][i],fee:[400,380,400,350,450][i],fm:[.8,.78,.8,.75,.85][i]}}),apD=i=>APD[i]||APD[2],FMK=[1,1,1,1,1],fuelP=i=>apD(i).fuel*(FMK[i]||1),apIx=(x,z)=>{let b=0,m=1e12;RW.forEach((r,i)=>{const d=Math.hypot(r.x-x,r.z-z);if(d<m){m=d;b=i}});return b},CFG={dep:0,dst:1,free:0,ring:2,st:'gate',gate:0,dgate:0};let FS=1,TOT=[0,0],MONEY=0,LED={fuel:0,fee:0,gate:0,svc:0},NEG=0;

/* ===== 항공기 조명 시스템 ===== */
let _GT=null;const glowTex=()=>_GT||(_GT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,255,255,.7)');r.addColorStop(.35,'rgba(255,255,255,.22)');r.addColorStop(.7,'rgba(255,255,255,.05)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})());
function GL(c,sz){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.scale.set(sz*2.4,sz*2.4,1);return m}
function beam(){return new THREE.Group()}
function buildLights(lg){const L=LTS,lens=(par,x,y,z,k)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),new THREE.MeshBasicMaterial({color:0xcfd6dc,toneMapped:false}));m.position.set(x,y,z);par.add(m);if(k)L.lm[k].push(m);return m},
 at=(o,par,x,y,z,rx,ry)=>{o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0,'YXZ');par.add(o);return o};
 // 노즈기어: 택싱등 + 스포트라이트(지면 조명)
 lens(lg,0,-.36,-.16,'txi');{const g=GL(0xfff4dc,3);g.userData.gl=1;g.position.set(0,-.36,-.2);lg.add(g);L.txi.push(g);const b=at(beam(70,13,0xfff4dc,.5),lg,0,-.36,-.2,-.2);L.txi.push(b)}
 const sp=new THREE.SpotLight(0xfff1d6,0,300,.38,1,1);sp.position.set(0,-.4,-.3);const tg=new THREE.Object3D();tg.position.set(0,-6,-40);lg.add(sp);lg.add(tg);sp.target=tg;L.spot=sp;
 for(const sd of[-1,1]){
  {const sp2=new THREE.SpotLight(0xfff4e0,0,600,.17,.55,1);sp2.position.set(sd*2.6,-.2,-.7);const t2=new THREE.Object3D();t2.position.set(sd*2.6,-9,-70);mdl.add(sp2);mdl.add(t2);sp2.target=t2;L.sp2.push(sp2)}
  // 착륙등(날개 뿌리 앞전)
  lens(mdl,sd*2.6,-.2,-.66,'lnd');{const g=GL(0xffffff,3.4);g.userData.gl=1;g.position.set(sd*2.6,-.2,-.7);mdl.add(g);L.lnd.push(g);L.lnd.push(at(beam(160,13,0xfff4dc,.6),mdl,sd*2.6,-.2,-.7,-.07))}
  // 활주로 이탈등(동체 옆면)
  lens(mdl,sd*1.36,-.62,-2.0,'tof');{const g=GL(0xffffff,1.3);g.userData.gl=1;g.position.set(sd*1.38,-.62,-2.02);mdl.add(g);L.tof.push(g);L.tof.push(at(beam(30,8,0xfff4dc,.35),mdl,sd*1.38,-.62,-2.02,-.1,-sd*(Math.PI/2-.5)))}
 }}
const LOFF={nav:0,bcn:0,stb:0,lnd:0,txi:0,tof:0,logo:0};
function ltEff(){if(!elec())return LOFF;return ltEff0()}
function ltEff0(){if(!LS.auto)return LS;const p=P.position,alt=p.y*3.281,spd=st.ias*1.944,eng=[0,1].some(i=>!st.cut[i]&&ew(i)&&!st.edead[i]),gdn=st.gd>.5,rw=!st.air&&rwAt(p.x,p.z,2),low=alt<10000,lnd=!st.dead&&(st.air?low&&gdn:rw&&eng);
 if(st.dead)return{nav:0,bcn:0,stb:0,lnd:0,txi:0,tof:0,logo:0};
 // 실제 운용 절차: 비콘=엔진 가동, 항법등=전원, 스트로브=활주로 진입~비행, 택싱등=지상 이동 중(정지·활주로 제외), 착륙등=이륙 대기/이륙/착륙(10,000ft 미만 기어 다운)
 const mv=!st.air&&spd>2&&spd<45,tx=mv&&eng&&!rw;
 return{nav:eng||st.air,bcn:eng,stb:st.air||(rw&&eng),lnd,txi:tx,tof:lnd||(mv&&eng&&!!rw),logo:eng&&low&&(NI||0)>.2}}
const LTI={wing:1400,noseL:600,noseT:1000}; // 앞 조명 세기 (밝기 조절은 여기)
function ltApply(L,E,t,n){if(!L)return;L.nav.forEach(o=>o.visible=!!E.nav);{const pu=(x,w)=>x>=0&&x<w?Math.sin(x/w*Math.PI):0,eb=pu(t%1100,260),es=Math.max(pu(t%1200,130),pu(t%1200-190,130));
 const fl=(o,on,e)=>{o.visible=!!on&&e>.02;const g=o.children[0];if(g&&g.material){g.material.opacity=.4*e;o.scale.setScalar(.7+.3*e)}};
 L.bcn.forEach(o=>fl(o,E.bcn,eb));L.stb.forEach(o=>fl(o,E.stb,es));L.ebv=eb;L.esv=es}
 for(const k of['lnd','txi','tof'])L[k].forEach(o=>{o.visible=!!E[k];if(o.userData.op!==undefined)if(o.userData.bm)o.material.uniforms.uOp.value=o.userData.op*(.15+.85*n)});
 {const bo=.35+.65*n,fb=L.ebv*.6,fs=L.esv*.5;(L.pl||[]).forEach(q=>{let on=!!E[q.k];q.o.intensity=on?q.i*bo*(q.k==='bcn'?fb:q.k==='stb'?fs:1):0});
  (L.sp2||[]).forEach(o=>o.intensity=E.lnd?LTI.wing*n*n:0);
  if(L.lm)for(const k of['lnd','txi','tof'])L.lm[k].forEach(m=>{if(E[k])m.material.color.setRGB(3,2.9,2.6);else m.material.color.setHex(0xcfd6dc)})}
 if(L.spot){const k=n*n;L.spot.intensity=((E.lnd?LTI.noseL:0)+(E.txi?LTI.noseT:0))*k;L.spot.angle=E.lnd?.17:.36}
 L.logoM.forEach((m,i)=>{m.emissive.copy(m.color).multiplyScalar(E.logo?(i===2?.04+.12*n:.1+.45*n):0)})}
const LGp=new V3(),LGv=new V3(),LGf=new V3();
// 객실 창 조명: 야간에만 emissive 로 켜지며, 배터리가 꺼지면 어두워진다 (낮/밤 전환 sky() 후에도 다음 프레임에 다시 맞춘다)
let WINM=[];
function winPow(){if(!P)return;if(winPow.p!==P){winPow.p=P;WINM=[];P.traverse(o=>{if(o.isMesh&&o.material&&o.material.name=='win'&&WINM.indexOf(o.material)<0)WINM.push(o.material)});winPow.k=undefined}
 const pw=elec()?1:0,key=pw+'/'+tod;if(winPow.k===key)return;winPow.k=key;
 const b=tod==2?(pw?0xd0b070:0x040404):0x333333,t=tod==2?(pw?0xfff4d0:0x040404):(pw?0x777777:0x333333),ch=(h,n)=>(h>>n)&255;
 if(!WEM.value)WEM.value=new THREE.Vector3(1,1,1);WEM.value.set(ch(t,16)/ch(b,16),ch(t,8)/ch(b,8),ch(t,0)/ch(b,0));
 WINM.forEach(m=>m.emissive.setHex(b))}
function ltUpd(t){try{winPow()}catch(e){}ltApply(LTS,ltEff(),t,NI||0);if(!LTS||!P)return;P.getWorldQuaternion(QD);LGf.set(0,-.12,-1).applyQuaternion(QD);
 for(const k of['lnd','txi','tof'])for(const o of LTS[k]){if(!o.userData.gl||!o.visible)continue;o.getWorldPosition(LGp);LGv.copy(C.position).sub(LGp).normalize();const f=Math.max(0,LGv.dot(LGf));const dd=LGp.distanceTo(C.position);o.material.opacity=(.06+.94*Math.pow(f,4))*Math.min(1,Math.max(0,(dd-6)/20))}}
function build(){
 const TY=ACT[ACI>>1]||ACT[0],LV=ACL[TY.al[ACI&1]];LTS={nav:[],bcn:[],stb:[],lnd:[],txi:[],tof:[],logoM:[],spot:null,pl:[],sp2:[],lm:{lnd:[],txi:[],tof:[]}};const SP=specOf(TY);HG=4.4*TY.s/1.8;HB=2.7*TY.s/1.8;FMAX=TY.f;FB=TY.fb;TT=TY.t;TMK=TY.tmk||.45;EM=TY.em;WA=TY.w;VR=TY.vr;PXL=TY.px[0];PXH=TY.px[1];WPT=PXH<=24?1.1:.5;
 P=new THREE.Group();mdl=new THREE.Group();mdl.scale.set(TY.s,TY.s,TY.s*TY.l*SP.fl);P.add(mdl);
 // 두랄루민: 은회색, 반광, 패널 얼룩·이음선·리벳
 const sk=document.createElement('canvas');sk.width=sk.height=256;const k=sk.getContext('2d');
 for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=rnd(215,245)|0;k.fillStyle='rgb('+v+','+(v+1)+','+(v+3)+')';k.fillRect(a*64,b*64,64,64);
  k.strokeStyle='#8b9095';k.lineWidth=1;k.strokeRect(a*64+.5,b*64+.5,64,64);k.fillStyle='#9a9fa4';for(let q=4;q<64;q+=8){k.fillRect(a*64+q,b*64+3,2,2);k.fillRect(a*64+3,b*64+q,2,2)}}
 for(let n=0;n<700;n++){k.fillStyle=n%2?'rgba(255,255,255,.12)':'rgba(70,75,80,.08)';k.fillRect(rnd(0,256),rnd(0,256),rnd(8,40),1)}
 const skin=r=>{const t=new THREE.CanvasTexture(sk);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=MAXA;t.encoding=THREE.sRGBEncoding;
  return new THREE.MeshStandardMaterial({color:0xc6cacd,map:t,bumpMap:t,bumpScale:.012,metalness:.9,roughness:.43})};
 const W=skin(5),Wf=skin(.55),
  B=new THREE.MeshPhysicalMaterial({color:0x0b4f7d,metalness:.85,roughness:.24,clearcoat:1,clearcoatRoughness:.06}),
  Ac=new THREE.MeshStandardMaterial({color:0xf97316,metalness:.28,roughness:.36}),
  D=new THREE.MeshStandardMaterial({color:0x111827,metalness:.62,roughness:.3}),
  Mt=new THREE.MeshStandardMaterial({color:0xb8bfc7,metalness:1,roughness:.22}),
  Ch=new THREE.MeshStandardMaterial({color:0x171717,metalness:.12,roughness:.76}),
  glass=new THREE.MeshPhysicalMaterial({color:0x173b54,metalness:.22,roughness:.09,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:.94}),
  cabinGlass=new THREE.MeshPhysicalMaterial({color:0x071d31,metalness:.28,roughness:.12,clearcoat:1});

 // 오브젝트 공간 패널 라인·리벳 (LatheGeometry UV 와 무관하게 동체 축 z, 둘레각 θ 기준으로 계산)
 const panelize=(m,o)=>{o=Object.assign({N:18,zs:1.45,sp:.085,bump:1,dark:.2},o||{});
  m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 vOP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
   const D=(v)=>Number(v).toFixed(4);
   sh.fragmentShader='varying vec3 vOP;\nfloat skH;float skC;float skR;\n'+sh.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
{
 const float N=${D(o.N)},SKT=6.2831853,DA=SKT/N,ZS=${D(o.zs)},SP=${D(o.sp)},GW=.0065,RW=.0105,RO=.032;
 float pw=max(length(vec3(fwidth(vOP.x),fwidth(vOP.y),fwidth(vOP.z))),1e-5);
 float r=length(vOP.xy)+1e-4;
 float th=atan(vOP.x,vOP.y)+3.14159265;
 float t=th/DA+.5;float cell=mod(floor(t),N);float f=fract(t);
 float dL=min(f,1.-f)*DA*r;
 float off=fract(sin(cell*12.9898+1.7)*43758.5453)*ZS;
 float c=(vOP.z+off)/ZS;float dC=min(fract(c),1.-fract(c))*ZS;
 float fa=smoothstep(.07,.2,DA*r);
 float aL=max(GW,pw*1.2),aC=max(GW,pw*1.2);
 float gL=(1.-smoothstep(0.,aL,dL))*min(1.,GW/aL)*fa;
 float gC=(1.-smoothstep(0.,aC,dC))*min(1.,GW/aC);
 float ar=max(RW,pw*1.2),rf=1.-smoothstep(SP*.2,SP*.5,pw);
 float zl=(fract(vOP.z/SP)-.5)*SP;
 float al=(fract(th*r/SP)-.5)*SP;
 float rL=(1.-smoothstep(0.,ar,length(vec2(zl,dL-RO))))*min(1.,RW*RW/(ar*ar))*rf*fa;
 float rC=(1.-smoothstep(0.,ar,length(vec2(al,dC-RO))))*min(1.,RW*RW/(ar*ar))*rf;
 skR=max(rL,rC);skC=max(gL,gC);
 skH=-(skC*.0042)+skR*.0016;
 diffuseColor.rgb*=1.-${D(o.dark)}*skC-.08*skR;
}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{
 vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);
 vec3 R1=cross(dpy,normal),R2=cross(normal,dpx);
 float det=dot(dpx,R1);
 vec3 gr=sign(det)*(dFdx(skH)*R1+dFdy(skH)*R2);
 normal=normalize(abs(det)*normal-gr*${D(o.bump*1.8)});
}`)
   .replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normal;\n#endif')
   ;
  };return m};
 // 휠웰 개구부 [zc, 반길이, 안쪽각, 바깥각(바닥에서 잰 라디안), 웰 천장 y] — 동체 외피·남색 도장에서 이 영역을 파내고(discard) 안쪽에 웰 내부를 만든다
 const WELLS=[[-6.5,.95,.06,.5,-.35,0,1.25],[1.55,1.0,.28,1.1,-.45,1,-2.0]];
 const holeCut=(m,key)=>{const old=m.onBeforeCompile,F=v=>'('+Number(v).toFixed(4)+')';let cs='';WELLS.forEach(w=>{cs+='if(abs(vHQ.z-'+F(w[0])+')<'+F(w[1])+'&&vHQ.y<0.){float ha=atan(abs(vHQ.x),-vHQ.y);if(ha>'+F(w[2])+'&&ha<'+F(w[3])+')discard;}\n'});
  m.onBeforeCompile=sh=>{if(old)old(sh);sh.vertexShader='varying vec3 vHQ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHQ=position;');sh.fragmentShader='varying vec3 vHQ;\n'+sh.fragmentShader.replace('void main() {','void main() {\n'+cs)};
  m.customProgramCacheKey=()=>'holecut-'+key;return m};
 const lathe=(profile,material,rot=true)=>{const g=new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(v[0],v[1])),64);if(rot)g.rotateX(Math.PI/2);return mesh(g,material)};
 const extruded=(pts,depth,material)=>{const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.055,bevelThickness:.045,curveSegments:8});g.rotateX(Math.PI/2);g.computeVertexNormals();return mesh(g,material===W?Wf:material)};
 fus=new THREE.Group();
 // 압력동체: 앞은 뾰족하고 중앙은 넓으며 꼬리로 갈수록 가늘어지는 여객기 동체
 const PRT=fusPR(SP),body=lathe(PRT.map(q=>[q[1],q[0]]),holeCut(panelize(new THREE.MeshPhysicalMaterial(Object.assign({color:0xf3f5f7,metalness:.18,roughness:.28,clearcoat:1,clearcoatRoughness:.05},FMAT[SP.fm]||{},SP.fc!=null?{color:SP.fc}:{}))),'body'));fus.add(body);
  // APU 배기구: 꼬리 끝 절단면의 타원형 배기관 + 그을음 + 내부 터빈, 상부 후방 APU 흡입구 도어
  {const ds=THREE.DoubleSide,tit=new THREE.MeshStandardMaterial({color:0x4a4f55,metalness:.9,roughness:.4,side:ds}),soot=new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.2,roughness:.9,side:ds}),dark=new THREE.MeshBasicMaterial({color:0x050506,side:ds}),hot=new THREE.MeshStandardMaterial({color:0x6a5a48,metalness:.6,roughness:.5,side:ds});
   const pipe=mesh(new THREE.CylinderGeometry(.16,.2,.46,32,1,true).rotateX(Math.PI/2),tit,0,.02,10.66);fus.add(pipe);
   fus.add(mesh(new THREE.TorusGeometry(.18,.022,8,32),hot,0,.02,10.89));
   fus.add(mesh(new THREE.CylinderGeometry(.205,.205,.2,32,1,true).rotateX(Math.PI/2),soot,0,.02,10.5));
   fus.add(mesh(new THREE.CircleGeometry(.17,32),dark,0,.02,10.56));
   fus.add(mesh(new THREE.ConeGeometry(.07,.16,16).rotateX(Math.PI/2),tit,0,.02,10.64));
   for(let i=0;i<8;i++){const b=mesh(new THREE.BoxGeometry(.02,.09,.01),tit,0,0,0);b.position.set(Math.sin(i*.785)*.1,.02+Math.cos(i*.785)*.1,10.7);b.rotation.z=-i*.785;fus.add(b)}
   const fr=mesh(new THREE.SphereGeometry(1,24,10),tit,0,1.03,8.75);fr.scale.set(.2,.03,.46);fr.rotation.x=.18;fus.add(fr);
   const dr=mesh(new THREE.SphereGeometry(1,24,10),dark,0,1.045,8.75);dr.scale.set(.15,.02,.38);dr.rotation.x=.18;fus.add(dr);
   for(let i=-3;i<=3;i++){const sl=mesh(new THREE.BoxGeometry(.2,.008,.014),tit,0,1.062-Math.abs(i)*.001,8.75+i*.1);sl.rotation.x=.18;fus.add(sl)}}
 // 동체 반경 테이블/함수 (창문·도장·기어 도어에서 공용 — try 밖에 있어야 함)
 const PR=PRT;if(!window.acOn&&typeof ACPR!=='undefined'){ACPR.length=0;[0,5,6,7,8,9,10,11,12].forEach(i=>ACPR.push(PR[i].slice()))}
 const rad=z=>{let i=1;while(i<PR.length-1&&z>PR[i][0])i++;const a=PR[i-1],b=PR[i];return a[1]+(b[1]-a[1])*cl((z-a[0])/(b[0]-a[0]),0,1)};
 try{
 // 창문: 동체 곡면을 따라 붙는 형태
 const surfG=(fn,nu,nv,m,off,uvf)=>{const v=[],ix=[],uv=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const[z,a]=fn(i/nu,j/nv),r=rad(z)+off;v.push(r*Math.sin(a),r*Math.cos(a),z);if(uvf)uv.push(...uvf(z,a))}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=i*(nv+1)+j,q=p+nv+1;ix.push(p,q,p+1,q,q+1,p+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);if(uvf)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const mm=mesh(g,m);fus.add(mm);return mm};
 const cabin=k=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
  g.fillStyle='#1d2024';g.fillRect(0,0,256,256);
  g.save();rr(14,14,228,228,84);g.clip();
  const sky=g.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#3c5f8a');sky.addColorStop(.55,'#86a8c8');sky.addColorStop(1,'#c7d6e2');g.fillStyle=sky;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(255,255,255,.22)';for(const q of[[60,150,70,16],[150,120,60,12],[110,185,90,14]]){g.beginPath();g.ellipse(q[0],q[1],q[2],q[3],0,0,7);g.fill()}
  g.fillStyle='rgba(14,24,36,.34)';g.fillRect(0,0,256,256);
  if(k){const sh=k==1?96:206,gr=g.createLinearGradient(0,0,0,sh);gr.addColorStop(0,'#ece6d6');gr.addColorStop(1,'#cfc7b3');g.fillStyle=gr;g.fillRect(0,0,256,sh);
   g.strokeStyle='rgba(90,80,60,.28)';g.lineWidth=2;for(let y=10;y<sh;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}
   g.fillStyle='#b9b09a';g.fillRect(0,sh-6,256,6);g.fillStyle='#8f8672';rr(104,sh-15,48,12,5);g.fill();
   const sd=g.createLinearGradient(0,sh,0,sh+26);sd.addColorStop(0,'rgba(0,0,0,.35)');sd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sd;g.fillRect(0,sh,256,26)}
  const vg=g.createRadialGradient(128,128,70,128,128,150);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,256,256);
  const rf=g.createLinearGradient(30,0,226,256);rf.addColorStop(.18,'rgba(255,255,255,0)');rf.addColorStop(.3,'rgba(255,255,255,.2)');rf.addColorStop(.42,'rgba(255,255,255,0)');rf.addColorStop(.58,'rgba(255,255,255,.08)');rf.addColorStop(.66,'rgba(255,255,255,0)');g.fillStyle=rf;g.fillRect(0,0,256,256);
  {const s2=g.createLinearGradient(0,0,0,74);s2.addColorStop(0,'rgba(0,0,0,.55)');s2.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s2;g.fillRect(0,0,256,74);const s3=g.createLinearGradient(0,0,54,0);s3.addColorStop(0,'rgba(0,0,0,.3)');s3.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s3;g.fillRect(0,0,54,256)}
  g.restore();
  g.strokeStyle='#0c0e10';g.lineWidth=12;rr(14,14,228,228,84);g.stroke();g.strokeStyle='rgba(150,158,166,.55)';g.lineWidth=2;rr(21,21,214,214,78);g.stroke();
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const wmat=new THREE.MeshStandardMaterial({name:'win',map:t,emissiveMap:t,emissive:0x333333,roughness:.08,metalness:.15,side:THREE.DoubleSide});wmat.onBeforeCompile=WINSH;return wmat};
 const cabins=[cabin(0),cabin(1),cabin(2),cabin(1)];let wn=0;fus.userData.wopen=cabins[0].map;WOT.value=cabins[0].map;
 glass.side=cabinGlass.side=THREE.DoubleSide;glass.opacity=1;cabinGlass.name='win';
 const frame=new THREE.MeshStandardMaterial({color:0x9aa1a8,metalness:.8,roughness:.4,side:THREE.DoubleSide}),seal=new THREE.MeshStandardMaterial({color:0x1b1e22,roughness:.85,side:THREE.DoubleSide});
 const quad=(c,m,off,grow)=>{const mz=(c[0][0]+c[2][0])/2,ma=(c[0][1]+c[2][1])/2,k=c.map(p=>[mz+(p[0]-mz)*grow,ma+(p[1]-ma)*grow]);
  surfG((u,v)=>[0,1].map(n=>(k[0][n]*(1-u)+k[1][n]*u)*(1-v)+(k[3][n]*(1-u)+k[2][n]*u)*v),10,10,m,off)};
 // 창 둘레 링: 안쪽(gA, 높이 oA) → 바깥(gB, 높이 oB) 로 이어지는 띠 (벽·베젤용)
 const ringG=(c,m,gA,oA,gB,oB)=>{const mz=(c[0][0]+c[2][0])/2,ma=(c[0][1]+c[2][1])/2,K=g=>c.map(p=>[mz+(p[0]-mz)*g,ma+(p[1]-ma)*g]),KA=K(gA),KB=K(gB),v=[],ix=[],N=8;
  for(let e=0;e<4;e++){const b=v.length/3;for(let i=0;i<=N;i++)for(let j=0;j<=1;j++){const s=i/N,Q=j?KB:KA,o=j?oB:oA,p=[0,1].map(n=>Q[e][n]*(1-s)+Q[(e+1)%4][n]*s),r=rad(p[0])+o;v.push(r*Math.sin(p[1]),r*Math.cos(p[1]),p[0])}
   for(let i=0;i<N;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();fus.add(mesh(g,m))};
 for(const sd of[-1,1]){
  for(const c of[[[-9.12,.03],[-8.98,.5],[-8.3,.46],[-8.38,.03]],[[-8.94,.55],[-8.6,.98],[-8.0,.9],[-8.27,.51]],[[-8.52,1.03],[-8.2,1.3],[-7.75,1.2],[-7.94,.95]]]){
   // 조종석 창: 유리(.024)를 동체 쪽으로 들이고, 안쪽 벽(.024→.034) + 돌출 베젤(.034) 로 실제 오목한 리빌을 만든다
   const k=c.map(p=>[p[0],p[1]*sd]);quad(k,seal,.018,1.12);quad(k,glass,.024,1);
   ringG(k,seal,1.0,.024,1.025,.034);ringG(k,frame,1.025,.034,1.13,.034);ringG(k,frame,1.13,.034,1.15,.019)}
  // 객실 창: 둥근 사각형
  for(let z=-6;z<=6.6;z+=WPT){const a=Math.acos(cl(.43/rad(z),-1,1));
   const cm1=cabins[(wn++*7)%11%4],oval=(m,off,g,uvf,g0=0)=>surfG((u,v)=>{const q=g*(g0+(1-g0)*u),t=v*6.2832,c=Math.cos(t),n=Math.sin(t);return[z+Math.sign(c)*Math.pow(Math.abs(c),.6)*.11*q,sd*(a+Math.sign(n)*Math.pow(Math.abs(n),.6)*.12*q)]},2,20,m,off,uvf);
   oval(seal,.010,1.44);oval(frame,.016,1.3);
   {const wm=oval(cm1,.022,1,(zz,aa)=>[(zz-z)/.22+.5,(a-Math.abs(aa))/.24+.5]),n=wm.geometry.attributes.position.count;wm.geometry.setAttribute('aWl',new THREE.BufferAttribute(new Float32Array(n).fill(Math.random()),1));wm.geometry.setAttribute('aWz',new THREE.BufferAttribute(new Float32Array(n).fill(cl((z+6)/12.6,0,1)),1))}
   // 오목한 리빌: 유리(.022) < 안쪽 실링 턱(.027) < 돌출 베젤(.036) 의 3단 계단
   oval(seal,.027,1.07,null,.94);oval(frame,.036,1.34,null,.8)}}
 // 도색: 하부 남색, 주황·흰색 띠, 레이돔, 출입문 윤곽
 const paint=c=>new THREE.MeshPhysicalMaterial({color:c,metalness:.3,roughness:.3,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide});
 const navy=holeCut(paint(LV.a),'navy'),orange=paint(LV.o),white=paint(0xf4f6f8),radome=paint(0x7d858d);
 const sweep=u=>Math.pow(cl((u-.68)/.32,0,1),2)*1.05; // 꼬리 쪽에서 띠가 위로 올라감
 const band=(a0,a1,m,sd)=>surfG((u,v)=>[-9.4+19.4*u,sd*(a0+(a1-a0)*v-sweep(u))],90,3,m,.008);
 for(const sd of[-1,1]){band(1.58,1.61,navy,sd);band(1.66,1.76,orange,sd);band(1.76,1.82,white,sd);band(1.82,1.98,navy,sd);
  for(const z of[-6.7,7.0]){const a=Math.acos(cl(.2/rad(z),-1,1)),line=(z0,z1,a0,a1)=>surfG((u,v)=>[z0+(z1-z0)*u,sd*(a0+(a1-a0)*v)],4,8,radome,.014);
   for(const dz of[-.24,.22])line(z+dz,z+dz+.025,a-.48,a+.34);for(const da of[-.48,.325])line(z-.24,z+.245,a+da,a+da+.015)}}
 surfG((u,v)=>[-9.4+19.4*u,1.98-sweep(u)+(2*Math.PI-3.96+2*sweep(u))*v],90,36,navy,.008);
 surfG((u,v)=>[-10.6+1.15*u,v*2*Math.PI],8,40,radome,.01);

 // 글자: 곡면에 밀착
 const label=(text,col,z0,z1,a0,a1,w)=>{const c=document.createElement('canvas');c.width=w;c.height=96;const g=c.getContext('2d');g.fillStyle=col;g.font='italic bold 74px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,50,w-12);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXA;const m=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.3,side:THREE.DoubleSide});
  for(const sd of[-1,1])surfG((u,v)=>[z0+(z1-z0)*u,sd*(a0+(a1-a0)*v)],48,8,m,.02,(z,a)=>[sd>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0),(a1-Math.abs(a))/(a1-a0)])};
 label(LV.n,LV.s,-5.9,2.1,.66,1.1,1024);label(LV.r,LV.s,4.4,6.5,.82,1.06,384);
 label(TY.n.split(' ')[0],'#5b636b',-8.35,-7.45,.98,1.2,340);
 {const emM=new THREE.MeshStandardMaterial({map:emblemTex(LV.n,LV.s,'#'+LV.o.toString(16).padStart(6,'0')),transparent:true,depthWrite:false,roughness:.3,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  for(const sd of[-1,1])fus.add(wrapG(z=>rad(z)+.021,-6.55,-6.0,.62,1.08,sd,emM))}
 {const sq=(t,p)=>Math.sign(t)*Math.pow(Math.abs(t),p),rr=(zc,ac,hw,hh,m,off)=>surfG((u,v)=>{const t=v*6.2832;return[zc+sq(Math.cos(t),.45)*hw*u,-(ac+sq(Math.sin(t),.45)*hh*u)]},2,28,m,off);
  rr(-6.95,1.5708,.36,.56,paint(0x4b535a),.014);rr(-6.95,1.5708,.31,.51,paint(0xe4e8ec),.022);rr(-6.93,1.2,.1,.15,glass,.03)}
 for(const[y,z]of[[1.62,-3.2],[1.62,1.6]])fus.add(mesh(new THREE.BoxGeometry(.05,.34,.42),white,0,y,z));
 for(const by of[[1.55,-.6],[-1.55,.8]]){const bc=mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0xff2a1a}),0,by[0],by[1]);bc.add(GL(0xff2a1a,1.4));fus.add(bc);LTS.bcn.push(bc);{const pl=new THREE.PointLight(0xff2a1a,0,14,2);pl.position.set(0,by[0],by[1]);fus.add(pl);LTS.pl.push({o:pl,k:'bcn',i:260})}}
  // 외형 디테일: 세로 이음매, 피토/정압구, 안테나, 와이퍼, 벨리 페어링
  {const sm=holeCut(new THREE.MeshStandardMaterial({color:0x7d848b,metalness:.5,roughness:.5,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),'sm'),dk=new THREE.MeshStandardMaterial({color:0x14171a,roughness:.7}),sv=new THREE.MeshStandardMaterial({color:0xc9ced3,metalness:.9,roughness:.25}),
   rd=(A,B,r,m)=>{const d=B.clone().sub(A),l=d.length(),o=mesh(new THREE.CylinderGeometry(r,r,l,8),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o};
   for(const sd of[-1,1]){for(const a of[.5,2.1,2.6])surfG((u,v)=>[-6.2+13.4*u,sd*(a+.005*v)],60,1,sm,.0105);
   const P=(z,a,o)=>new V3(sd*(rad(z)+o)*Math.sin(a),(rad(z)+o)*Math.cos(a),z);
   for(const a of[1.72,2.0]){const p=P(-8.55,a,.02),t=mesh(new THREE.CylinderGeometry(.016,.022,.34,8).rotateX(Math.PI/2),sv,p.x,p.y,p.z-.17);fus.add(t,mesh(new THREE.BoxGeometry(.04,.04,.1),sv,p.x,p.y,p.z))}
   for(const[z,a]of[[-8.0,1.75],[-7.6,1.9],[3.4,1.45]]){const p=P(z,a,.0),s=mesh(new THREE.SphereGeometry(1,8,6),dk,p.x,p.y,p.z);s.scale.setScalar(.035);fus.add(s)}
   {const A=P(-8.36,.46,.05),B=P(-8.44,.04,.05),wg=new THREE.Group(),ra=rd(A,B,.008,sv),rb=rd(P(-8.41,.45,.055),P(-8.49,.06,.055),.014,dk),dz=(rad(-8.3)-rad(-8.5))/.2,nm=new V3(sd*Math.sin(.25),Math.cos(.25),-dz).normalize();
    wg.position.copy(A);ra.position.sub(A);rb.position.sub(A);wg.add(ra,rb);wg.userData={ax:nm,sg:new V3().crossVectors(nm,B.clone().sub(A)).z<0?1:-1};fus.add(wg);(fus.userData.wip=fus.userData.wip||[]).push(wg)}}
   for(const z of[-4.4,3.6]){const b=mesh(new THREE.BoxGeometry(.025,.3,.14),white,0,rad(z)+.12,z);b.rotation.x=-.35;fus.add(b)}
   for(const z of[-5.6,2.6]){const b=mesh(new THREE.BoxGeometry(.025,.26,.12),white,0,-rad(z)-.1,z);b.rotation.x=.3;fus.add(b)}
   const dm=mesh(new THREE.SphereGeometry(1,20,10),white,0,rad(3.0)+.02,3.0);dm.scale.set(.3,.13,.5);fus.add(dm);
   for(const sd of[-1,1]){const bf=mesh(new THREE.SphereGeometry(1,28,14),white,sd*1.58,-.72,.6);bf.scale.set(.26,.34,2.2);fus.add(bf)}}

 }catch(e){showErr('동체 장식: '+e.message)}
 // 동체 패널 이음선과 꼬리 안테나
 const panelMat=new THREE.MeshStandardMaterial({color:0xcbd5e1,metalness:.72,roughness:.38});
 for(let z=-5.4;z<=7.4;z+=2.2){const inW=WELLS.some(w=>Math.abs(z-w[0])<w[1]+.05),ring=mesh(inW?new THREE.TorusGeometry(1.475,.012,5,48,Math.PI*2-2.3):new THREE.TorusGeometry(1.475,.012,5,48),panelMat,0,0,z);if(inW)ring.rotation.z=-Math.PI/2+1.15;ring.scale.y=.96;fus.add(ring)}
 fus.add(mesh(new THREE.CylinderGeometry(.035,.055,.42,8),D,0,1.49,5.6));
 if(SP.fd!==1)fus.scale.set(SP.fd,SP.fd,1);
 mdl.add(fus);
 // 후퇴각이 있는 일체형 주익과 끝단 윙렛
 wingG=[];engO=[];surf=[];strobe=[];LTS.stb=strobe;
 const hinge=(par,o,y,z,kind,side)=>{const h=new THREE.Group();h.position.set(0,y,z);o.position.z-=z;o.position.y-=y;h.add(o);par.add(h);surf.push({h,kind,side})};
 for(const side of [-1,1]){
  const w=new THREE.Group();w.position.set(0,-.25+SP.wy-.33*(SP.fd-1),.1+SP.wz);w.scale.x=side;w.rotation.z=side*.08;
  // 에어포일 단면 날개: [x, 앞전 z, 뒷전 z, 최대두께]
  const WS=[[0,-1.45,2.5,.5],[2.4,-.67,2.55,.32],[8.8,1.42,2.45,.09]];
  if(SP.wtp!==1||SP.wth!==1)WS.forEach(r=>{const f=1+(SP.wtp-1)*r[0]/8.8;r[1]=r[2]-(r[2]-r[1])*f;r[3]*=SP.wth});
  const at_=x=>{const k=x<2.4?0:1,a=WS[k],b=WS[k+1],t=(x-a[0])/(b[0]-a[0]);return[1,2,3].map(n=>a[n]+(b[n]-a[n])*t)};
  const pt=(x,c,up,off=0)=>{const[le,te,th]=at_(x),y=5*th*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c);return[x,-.08+(up?y+off:-y*.7-off),le+(te-le)*c]};
  const loft=(x0,x1,c0,c1,m,o={})=>{const xs=[x0,...(x0<2.4&&x1>2.4?[2.4]:[]),x1],N=14,v=[],uv=[],ix=[],R2=2*N+2;
   for(const x of xs)for(let n=0;n<R2;n++){const up=n<=N,k=up?n/N:(R2-1-n)/N,c=c0+(c1-c0)*(c0?k:k*k),p=pt(x,c,up,o.off);if(o.top&&!up)p[1]=pt(x,c,true,o.off)[1]-.012;v.push(...p);uv.push(p[0],p[2])}
   for(let i=0;i<xs.length-1;i++)for(let n=0;n<R2;n++){const a=i*R2+n,b=i*R2+(n+1)%R2;ix.push(a,b,a+R2,b,b+R2,a+R2)}
   for(const i of[0,xs.length-1])for(let n=0;n<N;n++){const b=i*R2;ix.push(b+n,b+n+1,b+R2-1-n,b+n+1,b+R2-2-n,b+R2-1-n)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
   const flat=g.toNonIndexed();flat.computeVertexNormals();m.side=THREE.DoubleSide;return mesh(flat,m)};
  const paintW=(c,mt,r)=>new THREE.MeshStandardMaterial({color:c,metalness:mt,roughness:r});
  const grey=paintW(0xaeb6bd,.55,.38),lead=paintW(0xe6eaee,1,.18),line=paintW(0x30363c,.3,.6),tipC=paintW(LV.a,.35,.3),org=paintW(LV.o,.35,.3);
  // 조종면: 경첩선(후퇴각)을 축으로 회전
  const ctlS=(o,x0,x1,c,kind)=>{const a=new V3(...pt(x0,c,true)),b=new V3(...pt(x1,c,true));a.y=b.y=-.08;const h=new THREE.Group();h.position.copy(a);o.position.sub(a);h.add(o);w.add(h);surf.push({h,kind,side,ax:b.sub(a).normalize(),p:a.clone()})};
  w.add(loft(0,8.8,0,.72,W),loft(.35,8.7,.15,.6,grey,{off:.004,top:1}),loft(.1,8.8,0,.07,lead,{off:.006}));
  for(const[a,b]of[[0,.9],[5.9,6],[8.3,8.8]])w.add(loft(a,b,.72,1,W));
  for(const[a,b]of[[.92,2.38],[2.42,5.88]])ctlS(loft(a,b,.727,1,grey),a,b,.72,'flap');
  ctlS(loft(6.02,8.28,.727,1,tipC),6.02,8.28,.72,'ail');
  for(const[a,b]of[[2.5,3.55],[3.6,4.65],[4.7,5.75]])ctlS(loft(a,b,.56,.71,lead,{off:.012,top:1}),a,b,.56,'spoil');
  // 비상구 보행선, 플랩 트랙 페어링
  for(const c of[.2,.55])w.add(loft(.9,2.9,c,c+.012,line,{off:.009,top:1}));
  const steelW=paintW(0x8d949a,.9,.32);
  // 플랩 트랙 페어링: 물방울형 + 고정 브래킷 + 상단 힌지 라인 + 후단 슬릿
  {const fg=new THREE.LatheGeometry([[.001,-.35],[.04,-.28],[.08,-.1],[.1,.15],[.1,.5],[.08,.85],[.045,1.15],[.012,1.38],[.001,1.42]].map(v=>new THREE.Vector2(v[0],v[1])),20).rotateX(Math.PI/2);
   for(const x of[1.7,3.4,5.1]){const p=pt(x,.78,false),q=mesh(fg,grey,x,p[1]-.075,p[2]-.12);q.scale.set(1,1.15,.85);w.add(q);
    w.add(mesh(new THREE.BoxGeometry(.035,.14,.34),steelW,x,p[1]+.01,p[2]-.1),mesh(new THREE.BoxGeometry(.012,.012,.9),line,x,p[1]+.043,p[2]+.35),mesh(new THREE.BoxGeometry(.02,.02,.1),line,x,p[1]-.075,p[2]+.98))}}
  // 슬랫 틈새: 슬랫 사이 세로 틈(윗면·아랫면 감싸기) + 슬랫 뒷전 슬롯 라인
  for(const x of[1.0,2.25,3.5,5.2,6.4,7.5])w.add(loft(x,x+.028,0,.125,line,{off:.011}));
  w.add(loft(1.0,8.55,.112,.12,line,{off:.011,top:1}));
  // 날개 윗면 주유구 패널(캡+나사), 연료 배출 노즐, 서지탱크 NACA 벤트
  {const pM=paintW(0xdfe3e7,.55,.34),cap=paintW(0xd13a2a,.4,.4);
   w.add(loft(6.96,7.64,.235,.435,line,{off:.011,top:1}),loft(7.0,7.6,.25,.42,pM,{off:.0145,top:1}));
   const c1=pt(7.3,.335,true,.021);w.add(mesh(new THREE.CylinderGeometry(.062,.062,.01,24),cap,c1[0],c1[1],c1[2]),mesh(new THREE.CylinderGeometry(.075,.075,.008,24),line,c1[0],c1[1]-.002,c1[2]));
   for(const[dx,dz]of[[-.28,-.07],[.28,-.07],[-.28,.07],[.28,.07]]){const sp=pt(7.3+dx,.335+dz*.4,true,.0185);w.add(mesh(new THREE.CylinderGeometry(.01,.01,.006,8),steelW,sp[0],sp[1],sp[2]))}
   const fd=pt(8.15,.98,false);w.add(mesh(new THREE.CylinderGeometry(.012,.018,.3,10).rotateX(Math.PI/2),steelW,fd[0],fd[1]-.03,fd[2]+.1),mesh(new THREE.BoxGeometry(.028,.06,.16),steelW,fd[0],fd[1]-.01,fd[2]-.02));
   const nv=pt(8.3,.45,false);w.add(mesh(new THREE.BoxGeometry(.2,.012,.12),line,nv[0],nv[1]-.006,nv[2]))}
  {const fp=pt(3.15,.5,false);w.userData.fp=new V3(fp[0],fp[1]-.01,fp[2]);w.add(mesh(new THREE.CylinderGeometry(.055,.055,.03,14),steelW,fp[0],fp[1]-.012,fp[2]),mesh(new THREE.CylinderGeometry(.08,.08,.012,16),paintW(0xfbbf24,.3,.5),fp[0],fp[1]-.004,fp[2]))}
  // 기체 번호: 좌측 날개 아랫면
  if(side<0){const rgt=mesh(new THREE.PlaneGeometry(2.1,.62).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({map:textTex(LV.r,'#1a1d21',512,150,110),transparent:true,depthWrite:false,roughness:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),q=pt(6.45,.42,false);rgt.position.set(6.45,q[1]-.014,q[2]);rgt.scale.x=side;w.add(rgt)}
  const wl=(pts,th,m)=>{const sh=new THREE.Shape();sh.moveTo(...pts[0]);pts.slice(1).forEach(q=>sh.lineTo(...q));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2});g.rotateY(-Math.PI/2);const o=mesh(g,m,8.8+th/2,-.08,0);w.add(o)};
  if(SP.wl){const hh=SP.wlh,H2=p=>p.map(q=>[q[0],q[1]*hh]);wl(H2([[1.45,0],[2.35,1.35],[2.75,1.35],[2.45,0]]),.07,tipC);wl(H2([[1.9,.35],[2.45,1.17],[2.65,1.17],[2.2,.35]]),.1,org)}
 {const wk=new THREE.MeshStandardMaterial({color:0x2a2d30,roughness:.6});for(const x of[6.4,6.9,7.4,7.9]){const p=pt(x,1,true);w.add(mesh(new THREE.CylinderGeometry(.005,.01,.28,5).rotateX(Math.PI/2),wk,p[0],-.08,p[2]+.14))}}
  const st1=mesh(new THREE.SphereGeometry(.08,8,8),new THREE.MeshBasicMaterial({color:0xffffff}),8.85,-.06,2.46);st1.add(GL(0xffffff,1.1));w.add(st1);strobe.push(st1);
  {const nl=mesh(new THREE.SphereGeometry(.1,12,10),new THREE.MeshBasicMaterial({color:side<0?0xff3030:0x22dd88}),8.86,-.06,1.5);nl.add(GL(side<0?0xff3030:0x22dd88,.9));w.add(nl);LTS.nav.push(nl)}
  {const pl=new THREE.PointLight(side<0?0xff3030:0x22dd88,0,22,2);pl.position.set(8.86,-.06,1.5);w.add(pl);LTS.pl.push({o:pl,k:'nav',i:70})}
  {const pl=new THREE.PointLight(0xffffff,0,20,2);pl.position.set(8.85,-.06,2.46);w.add(pl);LTS.pl.push({o:pl,k:'stb',i:420})}
  mdl.add(w);wingG.push(w);wingBend(w);
  if(SP.ws!==1||SP.wc!==1||SP.wsw||SP.wd){const wi=new THREE.Group(),z0=.5,A=new THREE.Matrix4().set(SP.ws,0,0,0,SP.wd*SP.ws,1,0,0,SP.wsw*SP.ws,0,SP.wc,z0*(1-SP.wc),0,0,0,1);
   w.children.slice().forEach(c=>wi.add(c));wi.matrixAutoUpdate=false;wi.matrix.copy(A);w.add(wi);if(w.userData.fp)w.userData.fp.applyMatrix4(A)}
 }
 // ===== 엔진: 배치(ENGS)대로 종류별로 만든다 =====
 ENGS=engLayout(TY);
 const mkFan=(es)=>{
  // 터보팬 엔진 나셀: 둥근 흡입구, 팬 블레이드, 배기 노즐
  const e=new THREE.Group();e.position.set(es.x,es.y,es.z);e.scale.setScalar(es.sc);
  const npaint=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,metalness:.3,roughness:.3,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide},o||{}));
  const nWh=npaint(0xf4f6f8),nNv=npaint(LV.a),nOr=npaint(LV.o),nGy=npaint(0x2b3138,{metalness:.7,roughness:.35});
  const SK=sootTex(),sootM=nGy.clone();sootM.map=SK.alb;sootM.color.set(0xffffff);sootM.roughness=.62;sootM.metalness=.45;
  const decalM=new THREE.MeshStandardMaterial({color:0x0b0b0c,roughness:.92,metalness:0,transparent:true,opacity:.85,alphaMap:SK.am,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const lipM=npaint(LV.a,{metalness:.55,roughness:.16});lipM.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.);totalEmissiveRadiance+=vec3(.82,.9,1.)*fr*.34;}')};
  const chromeM=new THREE.MeshStandardMaterial({color:0xf2f5f8,metalness:1,roughness:.07,envMapIntensity:1.7});
  const fanM=Mt.clone();fanM.side=THREE.DoubleSide;fanM.transparent=true;fanM.metalness=.92;fanM.roughness=.26;
  const nac=lathe([[.67,-1.72],[.76,-1.35],[.77,-.4],[.71,.6],[.56,1.4]],nWh);e.add(nac);e.add(lathe([[.75,.2],[.714,.6],[.564,1.4]],decalM));
  {const nm=new THREE.MeshStandardMaterial({map:textTex(TY.n.split(' ')[0],'#5b636b',512,230,120),transparent:true,depthWrite:false,roughness:.4,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
   for(const sd of[-1,1])e.add(wrapG(z=>.77-.06*Math.max(0,z+.4)+.006,-.62,-.05,Math.PI/2-.17,Math.PI/2+.17,sd,nm))}
  e.add(lathe([[.565,1.38],[.5,1.7],[.41,2.0],[.3,2.2]],sootM));e.add(chevRing(.3,2.2,14,.24,.55,.045,sootM));
  e.add(mesh(new THREE.CylinderGeometry(.725,.725,.3,48,1,true).rotateX(Math.PI/2),nNv,0,0,.35));
  e.add(mesh(new THREE.TorusGeometry(.67,.085,24,64),lipM,0,0,-1.72));e.add(mesh(new THREE.TorusGeometry(.67,.013,8,96),chromeM,0,0,-1.803));
  for(const[z,len,c]of[[-1.05,.45,LV.a],[-.76,.09,LV.o]])e.add(mesh(new THREE.CylinderGeometry(.782,.782,len,48,1,true).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.35}),0,0,z));
  const duct=D.clone();duct.side=THREE.DoubleSide;
  e.add(mesh(new THREE.CylinderGeometry(.61,.61,.7,40,1,true).rotateX(Math.PI/2),duct,0,0,-1.37));
  e.add(mesh(new THREE.CircleGeometry(.62,40).rotateY(Math.PI),D,0,0,-1.1));
  const fan=new THREE.Group();fan.position.z=-1.45;
  const bg=fanBladeGeo();
  for(let j=0;j<22;j++){const blade=mesh(bg,fanM);blade.rotation.z=j/22*Math.PI*2;fan.add(blade)}
  fan.add(mesh(new THREE.ConeGeometry(.18,.42,24).rotateX(-Math.PI/2),nOr,0,0,-.12));e.add(fan);
  e.add(mesh(new THREE.RingGeometry(.38,.57,40),D,0,0,1.39));
  e.add(mesh(new THREE.CylinderGeometry(.28,.41,.65,32,1,true).rotateX(Math.PI/2),nGy,0,0,1.68));
  e.add(mesh(new THREE.ConeGeometry(.2,.7,24).rotateX(Math.PI/2),nGy,0,0,2.05));
  if(es.mount==='fuse'){const len=es.pl||1.3,sg=-Math.sign(es.x)||1;e.add(mesh(new THREE.BoxGeometry(len,.3,1.7),nWh,sg*(.55+len/2),.02,.5))}
  else if(es.mount==='tail'){const h=es.pl||1.2;e.add(mesh(new THREE.BoxGeometry(.16,h,1.7),nWh,0,-(.5+h/2),.5))}
  else{e.add(mesh(new THREE.BoxGeometry(.14,.55,1.9),nWh,0,.94,.55));
  e.add(mesh(new THREE.BoxGeometry(.15,.08,1.9),nNv,0,.68,.55))}
  const fm=(()=>{const gx=document.createElement('canvas');gx.width=4;gx.height=64;const gg=gx.getContext('2d'),gr=gg.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#000');gr.addColorStop(.4,'#555');gr.addColorStop(1,'#fff');gg.fillStyle=gr;gg.fillRect(0,0,4,64);const at=new THREE.CanvasTexture(gx),gp=new THREE.Group();gp.position.z=2.3;[[.3,2.6,0xff8a3a,.09],[.21,1.9,0xffc27a,.12],[.11,1.1,0xd8ecff,.16]].forEach(([r,l,c,o])=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,l,18,1,true).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,alphaMap:at,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));m.position.z=l/2;gp.add(m)});return gp})();fm.visible=false;e.add(fm);
  const blur=new THREE.Mesh(new THREE.CircleGeometry(.6,48),new THREE.MeshBasicMaterial({map:SK.bl,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));blur.position.z=-1.5;blur.visible=false;e.add(blur);
  mdl.add(e);engO.push({g:e,fan,fm:fanM,blur,flame:fm,by:es.mount==='wing'?e.position.y:undefined,bx:Math.abs(e.position.x),es,bank:es.bank,dead:0});
 };
 // 터보프롭: 가늘고 긴 엔진실 + 4~6엽 프로펠러(회전 속도에 따라 블레이드가 원판으로 흐려짐)
 const mkProp=(es)=>{const e=new THREE.Group();e.position.set(es.x,es.y,es.z);e.scale.setScalar(es.sc);
  const pm=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,metalness:.3,roughness:.32,clearcoat:.8,clearcoatRoughness:.1,side:THREE.DoubleSide},o||{}));
  const wh=pm(0xf4f6f8),nv=pm(LV.a),or=pm(LV.o),gy=pm(0x2b3138,{metalness:.7,roughness:.35});
  e.add(lathe([[.14,-2.05],[.4,-1.9],[.55,-1.45],[.62,-.7],[.62,.7],[.52,1.9],[.3,3.0],[.07,3.55]],wh));
  e.add(mesh(new THREE.CylinderGeometry(.635,.635,.34,40,1,true).rotateX(Math.PI/2),nv,0,0,-.95));
  e.add(mesh(new THREE.CylinderGeometry(.64,.64,.07,40,1,true).rotateX(Math.PI/2),or,0,0,-.66));
  // 흡입구(스피너 아래)와 배기 스택
  const dk=new THREE.MeshStandardMaterial({color:0x07090b,roughness:.9,metalness:.2,side:THREE.DoubleSide});
  {const sc=mesh(new THREE.SphereGeometry(.34,24,14),dk,0,-.34,-1.55);sc.scale.set(1.05,.62,1.2);e.add(sc);const rg=mesh(new THREE.TorusGeometry(.3,.035,8,28),gy,0,-.34,-1.78);rg.scale.set(1.05,.62,1);e.add(rg)}
  for(const sx of[-1,1])e.add(mesh(new THREE.CylinderGeometry(.075,.1,.55,12).rotateZ(sx*1.2),gy,sx*.42,.27,.55));
  // 프로펠러: 스피너 + 블레이드 N 개 (회전축 z)
  const NB=es.blades||4,RB=es.pr||2.0,bm=pm(0x15181c,{metalness:.55,roughness:.45,transparent:true,opacity:1});
  const prop=new THREE.Group();prop.position.z=-2.05;
  {const sh=new THREE.Shape();sh.moveTo(-.095,.2);sh.lineTo(.095,.2);sh.lineTo(.12,RB*.45);sh.lineTo(.07,RB*.93);sh.quadraticCurveTo(0,RB*1.01,-.07,RB*.93);sh.lineTo(-.12,RB*.45);sh.closePath();
   const bg=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1,curveSegments:6});bg.translate(0,0,-.017);bg.rotateY(.0);
   const tipM=pm(0xf5c518,{metalness:.2,roughness:.4});
   for(let j=0;j<NB;j++){const g=new THREE.Group();g.rotation.z=j/NB*Math.PI*2;const bl=mesh(bg,bm);bl.rotation.y=.42;g.add(bl);const tp=mesh(new THREE.BoxGeometry(.13,.2,.04),tipM,0,RB*.9,0);tp.rotation.y=.42;g.add(tp);prop.add(g)}}
  prop.add(mesh(new THREE.ConeGeometry(.22,.62,28).rotateX(-Math.PI/2),or,0,0,-.2),mesh(new THREE.CylinderGeometry(.26,.26,.16,28).rotateX(Math.PI/2),gy,0,0,.12));
  e.add(prop);
  const bt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,6,64,64,63);gr.addColorStop(0,'rgba(210,216,222,0)');gr.addColorStop(.22,'rgba(210,216,222,.18)');gr.addColorStop(.7,'rgba(220,226,232,.38)');gr.addColorStop(.93,'rgba(230,235,240,.22)');gr.addColorStop(1,'rgba(230,235,240,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const blur=new THREE.Mesh(new THREE.CircleGeometry(RB*1.02,48),new THREE.MeshBasicMaterial({map:bt,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));blur.position.z=-2.02;blur.visible=false;e.add(blur);
  const fm=new THREE.Group();fm.visible=false;e.add(fm);
  mdl.add(e);engO.push({g:e,fan:prop,fm:bm,blur,flame:fm,by:es.mount==='wing'?e.position.y:undefined,bx:Math.abs(e.position.x),es,bank:es.bank,dead:0,prop:1})};
 ENGS.forEach(es=>{(es.kind==='prop'?mkProp:mkFan)(es)});
 deriveAero(TY,SP);
 engBanks();
 // 수평꼬리날개와 대형 수직꼬리날개
 const hsG=[];tailG=new THREE.Group();tailG.position.set(0,.15,8.9);
 // 꼬리: 에어포일 단면. st=[[위치,앞전z,뒷전z,두께],뿌리 → 끝]
 {const lerp=(st,q)=>[1,2,3].map(n=>st[0][n]+(st[1][n]-st[0][n])*(q-st[0][0])/(st[1][0]-st[0][0]));
  const P3=(st,vert,q,c,side,off)=>{const[le,te,th]=lerp(st,q),y=side*(5*th*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c)+off),z=le+(te-le)*c;return vert?[y,q,z]:[q,y,z]};
  const surf3=(st,vert,q0,q1,c0,c1,m,side,off=0)=>{const NQ=12,NC=14,v=[],uv=[],ix=[],C0=typeof c0=='function'?c0:()=>c0,C1=typeof c1=='function'?c1:()=>c1;
   for(let i=0;i<=NQ;i++){const u=i/NQ,q=q0+(q1-q0)*u;for(let j=0;j<=NC;j++){const k=j/NC,c=C0(u)+(C1(u)-C0(u))*(C0(u)?k:k*k),p=P3(st,vert,q,c,side,off);v.push(...p);uv.push(p[2],q)}}
   for(let i=0;i<NQ;i++)for(let j=0;j<NC;j++){const a=i*(NC+1)+j,b=a+NC+1;ix.push(a,b,a+1,b,b+1,a+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();m.side=THREE.DoubleSide;return mesh(g,m)};
  const solid=(st,vert,q0,q1,c0,c1,m)=>{const g=new THREE.Group();for(const sd of[-1,1])g.add(surf3(st,vert,q0,q1,c0,c1,m,sd));return g};
  const ctlT=(par,o,st,vert,q0,q1,c,kind)=>{const a=new V3(...P3(st,vert,q0,c,0,0)),b=new V3(...P3(st,vert,q1,c,0,0)),h=new THREE.Group();h.position.copy(a);o.position.sub(a);h.add(o);par.add(h);surf.push({h,kind,side:1,ax:b.sub(a).normalize(),p:a.clone()})};
  const pnt=(c,mt,r)=>new THREE.MeshStandardMaterial({color:c,metalness:mt,roughness:r});
  const nv=pnt(LV.a,.35,.28),og=pnt(LV.o,.35,.3),wh=pnt(0xf4f6f8,.2,.3),ld=pnt(0xe6eaee,1,.18),gr=pnt(0xaeb6bd,.55,.38);LTS.logoM=[nv,og,wh];
  const HS=[[0,-.9,1.35,.26],[4.6,1.55,2.45,.07]],VS=[[.5,-2.5,1.9,.28],[4.9,1.05,2.65,.1]];
  for(const sd of[-1,1]){const h=new THREE.Group();h.scale.set(sd*SP.hs,1,SP.hc);h.rotation.z=sd*(.1+SP.hd);h.position.set(0,.1+SP.tt*4.9*SP.vs,SP.tt*1.6*SP.vc);hsG.push(h);
   h.add(solid(HS,false,0,4.6,0,.68,gr),solid(HS,false,0,.35,.68,1,gr),solid(HS,false,4.35,4.6,.68,1,gr));
   for(const f of[-1,1])h.add(surf3(HS,false,.2,4.55,0,.08,ld,f,.006));
   ctlT(h,solid(HS,false,.37,4.33,.69,1,wh),HS,false,.37,4.33,.68,'elev');tailG.add(h)}
  tailG.add(solid(VS,true,.5,4.9,0,.68,nv),solid(VS,true,.5,.9,.68,1,nv),solid(VS,true,4.65,4.9,.68,1,nv));
  ctlT(tailG,solid(VS,true,.92,4.63,.69,1,nv),VS,true,.92,4.63,.68,'rud');
  for(const sd of[-1,1]){tailG.add(surf3(VS,true,.6,4.88,0,.06,ld,sd,.008),
    surf3(VS,true,.95,4.88,u=>.08+.34*u*u,u=>.3+.36*u*u,og,sd,.007),surf3(VS,true,.95,4.88,u=>.34+.32*u*u,u=>.4+.27*u*u,wh,sd,.008))}
  {const et=emblemTex(LV.n,'#ffffff','#'+LV.o.toString(16).padStart(6,'0')),em2=new THREE.MeshStandardMaterial({map:et,transparent:true,depthWrite:false,roughness:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
   for(const sd of[-1,1]){const lg=surf3(VS,true,2.15,3.6,.38,.88,em2,sd,.013),uv=lg.geometry.attributes.uv;for(let i=0;i<=12;i++)for(let j=0;j<=14;j++)uv.setXY(i*15+j,sd>0?1-j/14:j/14,i/12);uv.needsUpdate=true;tailG.add(lg)}}
  // 도살 핀(수직꼬리 앞 연결부)
  const sh=new THREE.Shape();sh.moveTo(-3.9,.75);sh.lineTo(-1.95,1.2);sh.lineTo(-1.3,.7);sh.closePath();const dg=new THREE.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:false});dg.rotateY(-Math.PI/2);tailG.add(mesh(dg,nv,.045,0,0));
  {const tl=mesh(new THREE.SphereGeometry(.08,8,8),new THREE.MeshBasicMaterial({color:0xffffff}),0,4.93,2.55);tl.add(GL(0xffffff,.8));tailG.add(tl);LTS.nav.push(tl);const ts=mesh(new THREE.SphereGeometry(.08,8,8),new THREE.MeshBasicMaterial({color:0xffffff}),0,4.93,2.72);ts.add(GL(0xffffff,1.3));tailG.add(ts);strobe.push(ts)}}
 if(SP.vs!==1||SP.vc!==1){const fin=new THREE.Group();tailG.children.filter(c=>!hsG.includes(c)).forEach(c=>fin.add(c));tailG.add(fin);fin.scale.set(1,SP.vs,SP.vc);fin.position.z=-.3*(1-SP.vc)}
 mdl.add(tailG);
 // 접이식 메인 랜딩기어와 노즈기어
 gearG=new THREE.Group();gearG.userData={rg:[],wh:[],rate:0,spin:0};
 if(SP.gx!==2.45){const bm=new THREE.MeshStandardMaterial({color:0xf0f2f4,roughness:.35,metalness:.2});for(const sd of[-1,1]){const b=new THREE.Mesh(new THREE.SphereGeometry(1,24,14),bm);b.position.set(sd*SP.gx*.8,-.58*SP.fd,1.55);b.scale.set(.46,.42,2.0);mdl.add(b)}}
 {const mk=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r}),strutM=mk(0xd5d9dd,.55,.35),steel=mk(0x3a4046,.8,.4),hoseM=mk(0x0c0d0e,0,.6),rimM=mk(0xaab0b6,.9,.28),swM=mk(0x101010,0,.98),
  tyM=(()=>{const c=document.createElement('canvas');c.width=16;c.height=64;const g=c.getContext('2d');g.fillStyle='#c8c8c8';g.fillRect(0,0,16,64);g.fillStyle='#303030';for(const y of[10,22,34,46])g.fillRect(0,y,16,4);g.fillStyle='#eee';g.fillRect(0,0,16,3);g.fillRect(0,61,16,3);const t=new THREE.CanvasTexture(c);t.anisotropy=MAXA;return new THREE.MeshStandardMaterial({color:0x161616,roughness:.96,bumpMap:t,bumpScale:2.5})})(),
  rod=(a,b,r,m)=>{const A=new V3(a[0],a[1],a[2]),B=new V3(b[0],b[1],b[2]),d=B.clone().sub(A),l=d.length(),o=mesh(new THREE.CylinderGeometry(r,r,l,10),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o},
  wheel=()=>{const w=new THREE.Group(),tr=mesh(new THREE.CylinderGeometry(.43,.43,.24,32,1,true).rotateZ(Math.PI/2),tyM);w.add(tr);
   for(const s of[-1,1]){const d=mesh(new THREE.RingGeometry(.27,.43,32).rotateY(s*Math.PI/2),swM,s*.1205,0,0),rm=mesh(new THREE.RingGeometry(.2,.27,28).rotateY(s*Math.PI/2),rimM,s*.13,0,0),hb=mesh(new THREE.CylinderGeometry(.09,.09,.03,16).rotateZ(Math.PI/2),steel,s*.14,0,0),fl=mesh(new THREE.CylinderGeometry(.125,.125,.016,20).rotateZ(Math.PI/2),steel,s*.125,0,0);w.add(d,rm,hb,fl);
    for(let k=0;k<5;k++){const a=k*Math.PI*2/5,sp=mesh(new THREE.BoxGeometry(.018,.16,.045),rimM,s*.13,Math.cos(a)*.14,Math.sin(a)*.14);sp.rotation.x=a;w.add(sp)}
    for(let k=0;k<8;k++){const a=k*Math.PI/4,n=mesh(new THREE.CylinderGeometry(.012,.012,.02,6).rotateZ(Math.PI/2),Mt,s*.145,Math.sin(a)*.075,Math.cos(a)*.075);w.add(n)}}
   // 브레이크 로터 스택 + 토크 튜브 (림 스포크 사이로 보임)
   for(let k=0;k<4;k++)w.add(mesh(new THREE.CylinderGeometry(.19,.19,.012,28).rotateZ(Math.PI/2),rotM,(k-1.5)*.024,0,0));w.add(mesh(new THREE.CylinderGeometry(.12,.12,.2,20).rotateZ(Math.PI/2),steel,0,0,0));
   w.add(mesh(new THREE.CylinderGeometry(.26,.26,.23,28,1,true).rotateZ(Math.PI/2),rimM));return w};
  const rotM=new THREE.MeshStandardMaterial({color:0x2a2c2f,metalness:.8,roughness:.5,emissive:0xff5a14,emissiveIntensity:0}),calM=new THREE.MeshStandardMaterial({color:0xc0392b,metalness:.4,roughness:.45});gearG.userData.rot=rotM;
  for(const[x,z]of[[0,-7.2],[-SP.gx,1.55],[SP.gx,1.55]]){const main=z>0,sx=Math.sign(x),lg=new THREE.Group();lg.position.set(x,-.95,z);const rg=new THREE.Group();lg.add(rg);gearG.userData.rg.push({g:rg,main,sx,lg,x0:x});
   rg.add(mesh(new THREE.SphereGeometry(.14,14,10),steel,0,-.02,0),mesh(new THREE.CylinderGeometry(.1,.115,.58,16),strutM,0,-.29,0),mesh(new THREE.CylinderGeometry(.128,.128,.07,16),steel,0,-.58,0),mesh(new THREE.CylinderGeometry(.055,.055,.74,12),Mt,0,-.93,0),mesh(new THREE.BoxGeometry(.18,.14,.2),steel,0,-1.22,0));
   rg.add(rod([0,-.6,.1],[0,-.78,.24],.02,steel),rod([0,-.78,.24],[0,-.96,.1],.02,steel),mesh(new THREE.SphereGeometry(.035,8,6),Mt,0,-.78,.24));
   rg.add(main?rod([0,-.45,.08],[-sx*.55,-.02,.36],.036,strutM):rod([0,-.42,.08],[0,-.04,.62],.036,strutM));
   rg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(.1,-.32,0),new V3(.15,-.6,.09),new V3(.11,-.95,.1),new V3(.06,-1.2,.05)]),14,.012,6),hoseM));
   if(main)rg.add(mesh(new THREE.BoxGeometry(.025,.55,.3),strutM,sx*.17,-.32,0));else for(const d of[-1,1]){const o=mesh(new THREE.BoxGeometry(.025,.5,.3),strutM,d*.2,-.3,0);o.rotation.z=d*.3;rg.add(o)}
   const count=2;rg.add(mesh(new THREE.CylinderGeometry(.05,.05,count*.3+.1,12).rotateZ(Math.PI/2),Mt,0,-1.25,0));
   for(let j=0;j<count;j++){const wg=wheel();wg.position.set((j-(count-1)/2)*.3,-1.25,0);if(main&&j==0&&sx)wg.scale.x=1;rg.add(wg);gearG.userData.wh.push(wg)}
   if(main)for(let j=0;j<count;j++){const cx=(j-(count-1)/2)*.3,cb=mesh(new THREE.BoxGeometry(.1,.11,.15),calM,cx,-1.37,.13);cb.rotation.x=-.7;rg.add(cb,rod([cx,-1.33,.15],[0,-1.0,.1],.012,hoseM))}
   if(!main)lg.add(mesh(new THREE.BoxGeometry(.3,.62,.3),steel,0,.31,0));
   gearG.add(lg)}
  // 동체 배 쪽 기어 도어(좌우 쌍) + 휠웰 내부 (도어를 열면 아연크로메이트 도색 내부가 보인다)
  {const doorM=new THREE.MeshStandardMaterial({color:0xe3e7ea,metalness:.3,roughness:.38,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),inM=new THREE.MeshStandardMaterial({color:0x8d9a45,roughness:.85,side:THREE.BackSide}),
   wellM=new THREE.MeshStandardMaterial({map:wellTex(),roughness:.9,metalness:0,emissive:0x232908,emissiveIntensity:.6,side:THREE.DoubleSide});gearG.userData.doors=[];
   // 휠웰 내부: 개구부 둘레를 따라 천장·벽을 세운 실제 공간 (바퀴가 이 안으로 들어간다)
   const tubG=(w,sd)=>{const[zc,hl,a0,a1,yf]=w,z0=zc-hl,z1=zc+hl,NZ=10,NA=8,v=[],uv=[],ix=[];
    const strip=(B,T)=>{const b=v.length/3,n=B.length;for(let i=0;i<n;i++){v.push(...B[i],...T[i]);uv.push(i/(n-1),0,i/(n-1),1)}for(let i=0;i<n-1;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}};
    const sk=(z,a)=>{const r=rad(z);return[sd*r*Math.sin(a),-r*Math.cos(a),z]},up=q=>[q[0],yf,q[2]];
    const Zs=[...Array(NZ+1)].map((_,i)=>z0+(z1-z0)*i/NZ),As=[...Array(NA+1)].map((_,i)=>a0+(a1-a0)*i/NA);
    strip(Zs.map(z=>up(sk(z,a0))),Zs.map(z=>up(sk(z,a1))));
    strip(Zs.map(z=>sk(z,a0)),Zs.map(z=>up(sk(z,a0))));
    strip(Zs.map(z=>sk(z,a1)),Zs.map(z=>up(sk(z,a1))));
    for(const z of[z0,z1])strip(As.map(a=>sk(z,a)),As.map(a=>up(sk(z,a))));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,wellM)};
   // 도어: 외면은 동체 배 도장(남색)과 같은 도료, 내면은 웰 도색. 곡면 외피를 z 방향으로 촘촘히 따라가서 틈 없이 덮는다
   const dOut=new THREE.MeshPhysicalMaterial({color:LV.a,metalness:.3,roughness:.3,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
    dIn=new THREE.MeshStandardMaterial({color:0x8d9a45,roughness:.85,metalness:0,emissive:0x232908,emissiveIntensity:.5,side:THREE.DoubleSide});
   const doorG=(zc,hh,b0,b1,sd,off,hp)=>{const NZ=10,NA=10,v=[],ix=[];
    for(let i=0;i<=NZ;i++){const z=zc-hh+2*hh*i/NZ,r=rad(z)+off;for(let j=0;j<=NA;j++){const a=b0+(b1-b0)*j/NA;v.push(sd*r*Math.sin(a)-hp.x,-r*Math.cos(a)-hp.y,z-zc)}}
    for(let i=0;i<NZ;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ix.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
   for(const w of WELLS){const[zc,hl,a0,a1,yf,inner,mx]=w;
    for(const sd of[-1,1]){fus.add(tubG(w,sd));
     const b0=a0-.03,b1=a1+.03,hh=hl+.03,ta=inner?b0:b1,rm=rad(zc)+.014,hp=new V3(sd*rm*Math.sin(ta),-rm*Math.cos(ta),zc),dg=new THREE.Group();
     dg.position.copy(hp);dg.add(mesh(doorG(zc,hh,b0,b1,sd,.014,hp),dOut),mesh(doorG(zc,hh,b0,b1,sd,.002,hp),dIn));fus.add(dg);gearG.userData.doors.push({g:dg,sd,mx})}}}}
 buildLights(gearG.children[0]);mdl.add(gearG);
 const sl=mesh(new THREE.BoxGeometry(.9,.45,2.2),Ch,-1.6,-.25,.9);sl.visible=false;const sr=mesh(new THREE.BoxGeometry(.9,.45,2.2),Ch,1.6,-.25,.9);sr.visible=false;
 const stl=mesh(new THREE.CylinderGeometry(.65,.72,.8,10).rotateX(Math.PI/2),Ch,0,.1,8.8);stl.visible=false;mdl.add(sl,sr,stl);stump={w0:sl,w1:sr,t:stl};
 P.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.bm;o.receiveShadow=!o.userData.bm;o.material.envMapIntensity=[1.15,.7,.18][tod]*envK();if(o.material.name=='win')o.material.emissive.setHex(tod==2?0xd0b070:0x333333)}});try{CK=buildCockpit()}catch(e){ckErr(e)}S.add(P)}
const E=new THREE.Euler(),Vf=new V3(),Vu=new V3(),Vr=new V3(),Vh=new V3(),T1=new V3(),T2=new V3(),T3=new V3(),AC=new V3(),Ld=new V3(),ZERO=new V3();
let THT=null,WA=125,VR=60;const G=9.81,FL=[0,.35,.6,.85],K={},dr={on:0,x:0,y:0},orb={y:0,p:.25,d:50};
// 모바일 자이로 조종: 기준 자세에서의 기울기를 조종 입력으로 변환
/* 착륙/부서짐 판정 기준 (숫자 키우면 더 관대) — 하강률은 m/s, 각도는 도 */
const LAND={sinkDown:9,sinkBelly:8,bank:35,nose:-.3,offSink:8,offSinkBelly:7,offSpd:140,offSpdBelly:110,rollOff:80,rollOffBelly:110,rwMargin:25};
const gyro={enabled:false,ready:false,baseA:0,baseB:0,baseG:0,p:0,r:0,y:0,screen:0};
const angleDelta=(a,b)=>((a-b+540)%360)-180;
function gyroUpdate(e){if(!gyro.enabled||e.beta==null||e.gamma==null)return;
 // 중력 방향으로 기울기 계산 (각도 뒤집힘 방지) 후 화면 방향에 맞춤
 const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b),z=Math.cos(b)*Math.cos(g);
 const o=((screen.orientation&&screen.orientation.angle)??window.orientation??0)*Math.PI/180,sx=x*Math.cos(o)-y*Math.sin(o),sy=x*Math.sin(o)+y*Math.cos(o);
 const roll=Math.atan2(-sx,Math.hypot(sy,z))*57.2958,pitch=Math.atan2(sy,z)*57.2958;
 if(!gyro.ready||o!==gyro.screen){gyro.baseR=roll;gyro.baseP=pitch;gyro.screen=o;gyro.ready=true;gyro.p=gyro.r=0;gyro.t=0;toast('자이로 기준 자세 설정됨','g')}
 gyro.lastR=roll;gyro.lastP=pitch;
 // 데드존 2°, 중앙은 섬세하게, 시간 기반 저역 필터
 const curve=d=>{const v=cl((Math.abs(d)-2)/26,0,1);return Math.sign(d)*(.4*v+.6*v*v)},n=performance.now(),jump=Math.max(Math.abs(angleDelta(roll,gyro.baseR)/26-gyro.r),Math.abs(angleDelta(pitch,gyro.baseP)/26-gyro.p)),k=1-Math.exp(-Math.min(100,n-(gyro.t||n-16))/(jump>.3?45:100));gyro.t=n;
 gyro.r+=(curve(angleDelta(roll,gyro.baseR))-gyro.r)*k;gyro.p+=(curve(angleDelta(pitch,gyro.baseP))-gyro.p)*k;gyro.y=0;
}
function gyroToggle(){
 if(gyro.enabled){gyro.enabled=false;gyro.ready=false;window.removeEventListener('deviceorientation',gyroUpdate);gyro.p=gyro.r=gyro.y=0;try{localStorage.setItem('gyOff','1')}catch(_){}$('gyroBtn').textContent='자이로 OFF';$('gyroBtn').classList.remove('on');toast('자이로 조종 OFF');return}
 if(!window.isSecureContext)return toast('자이로는 HTTPS 주소에서만 동작해','w');
 if(typeof DeviceOrientationEvent==='undefined')return toast('이 기기/브라우저는 자이로를 지원하지 않아','w');
 const start=()=>{gyro.enabled=true;gyro.ready=false;gyro.lastR=null;$('gyroBtn').textContent='자이로 ON';$('gyroBtn').classList.add('on');window.addEventListener('deviceorientation',gyroUpdate);try{localStorage.removeItem('gyOff')}catch(_){}toast('자이로 ON — 탭=끄기, 길게 누르기=중립 재설정','g');
  setTimeout(()=>{if(gyro.enabled&&gyro.lastR==null)toast('센서값이 없어. Chrome 사이트 설정 → 동작 센서를 허용해줘','w')},1500)};
 // 버튼 탭 직후에 바로 호출해야 권한 요청이 가능
 if(typeof DeviceOrientationEvent.requestPermission==='function')DeviceOrientationEvent.requestPermission().then(v=>v==='granted'?start():toast('센서 권한이 거부됐어. 사이트 설정에서 허용해줘','w')).catch(()=>toast('권한 요청 실패','w'));else start();
}
// 터치 기기: 열자마자 바로 권한 요청. 브라우저가 탭 없이 거부하면 첫 터치 때 다시 요청
function gyroAuto(){try{if(localStorage.getItem('gyOff')==='1')return}catch(_){}const D=window.DeviceOrientationEvent;if(!window.matchMedia||!window.matchMedia('(pointer:coarse)').matches||!D)return;
 if(typeof D.requestPermission!=='function')return gyroToggle();
 const on=v=>{if(v==='granted'&&!gyro.enabled)gyroToggle()};
 D.requestPermission().then(on).catch(()=>addEventListener('click',()=>{if(!gyro.enabled)D.requestPermission().then(on).catch(()=>{})},{once:true,capture:true}))}
function gyroCalibrate(){gyro.ready=false}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gyro.ready=false;gyro.p=gyro.r=0}});
function inp(){const useGyro=gyro.enabled;const r={p:(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0),r:(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),y:(K.KeyE?1:0)-(K.KeyQ?1:0)};if(dr.on&&cm!==2){r.r+=dr.x;r.p+=dr.y}if(useGyro){r.p+=gyro.p;r.r+=gyro.r;r.y+=gyro.y}r.p=cl(r.p,-1,1);r.r=cl(r.r,-1,1);r.y=cl(r.y,-1,1);return r}

// 자세 계산: hd=방위(도, 0~360), pi=피치(rad), bk=뱅크(rad, 우측 +)
const _af=new V3(),_au=new V3(),_ar=new V3();
function att(){const f=_af.set(0,0,-1).applyQuaternion(P.quaternion),u=_au.set(0,1,0).applyQuaternion(P.quaternion),r=_ar.set(1,0,0).applyQuaternion(P.quaternion);
 return{hd:(Math.atan2(f.x,-f.z)*57.2958+360)%360,pi:Math.asin(cl(f.y,-1,1)),bk:Math.atan2(-r.y,u.y)}}
/* ===================== 상태/리셋 ===================== */
let tto;function toast(t,k){const e=$('tt');e.textContent=t;e.style.display='block';e.style.borderColor=k=='w'?'#ffb020':k=='g'?'#3ddc84':'';clearTimeout(tto);tto=setTimeout(()=>e.style.display='none',4200)}
/* GPU/힙 리소스 해제: 제거된 루트들이 쓰던 geometry/material/texture 중 현재 장면(S)이 아직 쓰는 것은 남기고 나머지만 dispose */
function resCollect(r,o){r.traverse(n=>{if(n.geometry)o.g.add(n.geometry);const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];for(const m of ms){o.m.add(m);for(const k in m){const v=m[k];if(v&&v.isTexture&&k!=='envMap')o.t.add(v)}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture)o.t.add(v)}}})}
function resFree(roots){const a={g:new Set(),m:new Set(),t:new Set()},u={g:new Set(),m:new Set(),t:new Set()};for(const r of roots)if(r)resCollect(r,a);resCollect(S,u);a.g.forEach(x=>{if(!u.g.has(x))x.dispose()});a.m.forEach(x=>{if(!u.m.has(x))x.dispose()});a.t.forEach(x=>{if(!u.t.has(x))x.dispose()})}
function reset(air){
 const _old=[P];DB.forEach(d=>_old.push(d.o));SWV.forEach(q=>_old.push(q.m));if(pil)_old.push(pil.o);
 try{foClear()}catch(e){}if(P)S.remove(P);DB.forEach(d=>S.remove(d.o));DB.length=0;SWV.forEach(s=>S.remove(s.m));SWV.length=0;PT.forEach(q=>{q.life=0;q.s.visible=false});if(pil){S.remove(pil.o);pil=null}
 build();try{resFree(_old)}catch(e){console.error(e)}
 apuReset(air);if(window.svcReset)svcReset();try{ffReset()}catch(e){}st={td:[0,0],roll:0,sus:[0,1,2].map(()=>({x:0,v:0})),fuel:FMAX,fsys:FS,pax:air&&!CFG.free?Math.round((PXL+PXH)/2):0,bd:0,bn:0,fp:air?0:1,spl:0,sp:0,rev:0,trim:0,ias:air?125:0,v:new V3(),thr:air?.25:0,flap:air?0:1,gt:air?0:1,gd:air?0:1,brake:air?0:1,n1:air?[.4,.4]:[0,0],fire:[0,0],cut:air?[0,0]:[1,1],edead:[0,0],bot:[2,2],ft:[0,0],wing:[1,1],gT:0,gl:0,gv:0,tail:1,dead:0,ej:0,air:!!air,assist:1,ejArm:0,ps:null,sa:0,stall:0,wp:0,wr:0,wy:0,hasTO:air?1:0,landed:null,maxAlt:0,sink:0,tgt:CFG.free?(CFG.dep+1)%RW.length:CFG.dst,dep:CFG.dep};
 ap={appr:0,vs:0,on:0,altT:1300,hdgT:0,spdT:125,i:0};ctl={p:0,r:0,y:0};cm=0;
 gearG.scale.y=1;gearG.visible=!air;
 if(air){const d0=RW[CFG.dep],a=RW[st.tgt],sx=d0.x+150,sz=d0.z+2000,dx=CFG.free?0:a.x-sx,dz=CFG.free?-1:a.z-sz,brg=Math.atan2(dx,-dz);P.position.set(sx,1300,sz);P.quaternion.setFromEuler(new THREE.Euler(0,-brg,0,'YXZ'));st.v.set(0,0,-1).applyQuaternion(P.quaternion).multiplyScalar(135);ap.hdgT=Math.round(brg*57.2958/5)*5}
 else{const rw=RW[CFG.dep],g=CFG.st=='gate'?GS.filter(q=>q.i==CFG.dep)[CFG.gate|0]:0;if(g){P.position.set(g.x+g.ts*gpf().dl,rw.el+HG,g.z);P.quaternion.setFromEuler(new THREE.Euler(0,g.yaw,0,'YXZ'))}else P.position.set(rw.x,rw.el+HG,rw.z+rw.len/2-70)}
 cq.copy(P.quaternion);$('msg').style.display='none';routeSet();
 const rwyReady=!air&&!(CFG.st=='gate'&&GS.some(q=>q.i==CFG.dep));if(rwyReady)readyRwy();
 toast(air?'공중 시작 — P로 오토파일럿, 상단 화살표가 목적지 방향':(!rwyReady?'게이트 대기: 승객이 타면 터그 트럭이 푸시백 → 유도로로 나가 활주로로':'활주로 대기: 부팅·엔진 시동·이륙 설정 완료 — B 브레이크 해제 → R 스로틀'))}

/* ===================== 고장/비상 ===================== */
function detach(o,imp,sec){if(!o||!o.visible)return;P.updateMatrixWorld(true);const wp=new V3(),wq=new QT(),ws=new V3();o.getWorldPosition(wp);o.getWorldQuaternion(wq);o.getWorldScale(ws);o.visible=false;
 const c=o.clone();c.traverse(m=>{if(m.material){m.material=m.material.clone();if(m.material.color)m.material.color.multiplyScalar(.45)}});c.visible=true;c.position.copy(wp);c.quaternion.copy(wq);c.scale.copy(ws);S.add(c);
 DB.push({o:c,v:st.v.clone().add(imp.clone().applyQuaternion(P.quaternion)),w:rv(7),t:0,burn:1,sec:sec||.8,hit:0,keep:1})}
function wpos(o,out){P.updateMatrixWorld(true);return o.getWorldPosition(out)}
function fire(i){if(st.dead||!ew(i)||st.edead[i])return;st.fire[i]=Math.max(st.fire[i],.15);snd.alarm('warning');toast('엔진'+(i+1)+' 화재! 핸들 당기기 → 소화제','w')}
function engPick(i,wingOnly){let b=-1,bx=-1;engO.forEach((e,k)=>{if(e.dead||e.es.dead||!(e.es.bw[i]>0)||(wingOnly&&e.es.mount!=='wing'))return;const x=Math.abs(e.es.x);if(x>bx){bx=x;b=k}});return b}
function engDrop(k,v){const e=engO[k];e.dead=1;e.es.dead=1;e.flame.visible=false;detach(e.g,v,.8)}
function killEng(i){if(st.dead||st.edead[i]||!ew(i))return;const k=engPick(i);if(k<0)return;const p=wpos(engO[k].g,T1.clone());st.fire[i]=Math.max(st.fire[i],.45);st.wy+=i?-.35:.35;st.wr+=i?-.25:.25;
 boom(p,1.15,st.v);engDrop(k,new V3(i?12:-12,6,4));engRecalc();if(!(EW[i]>0)){st.edead[i]=1;st.cut[i]=1}else st.fire[i]=0;snd.alarm('warning');
 const none=!(EW[0]>0||EW[1]>0);toast(none?'모든 엔진 정지! 무동력 활공 비상 착륙을 시도하세요':'엔진 폭발! 남은 엔진으로 비상 비행','w')}
function killWing(i){if(st.dead||!st.wing[i])return;st.wing[i]=0;st.fire[i]=0;const p=wpos(wingG[i],T1.clone());boom(p,1.55,st.v);detach(wingG[i],new V3(i?16:-16,6,6),1.1);stump['w'+i].visible=true;
 let k;while((k=engPick(i,1))>=0)engDrop(k,new V3(i?12:-12,-5,4));engRecalc();if(!(EW[i]>0)){st.edead[i]=1;st.cut[i]=1}
 st.wr+=i?-1.1:1.1;snd.alarm('warning');toast((i?'우측':'좌측')+' 날개 파괴! 급격한 롤 — 비상탈출 고려','w')}
function killTail(){if(st.dead||!st.tail)return;st.tail=0;const p=wpos(tailG,T1.clone());boom(p,1.45,st.v);detach(tailG,new V3(0,9,14),1);stump.t.visible=true;st.wp-=.6;st.wy+=rnd(-.4,.4);snd.alarm('warning');toast('꼬리날개 파괴! 피치·요 조종이 거의 안 먹는다','w')}
function handle(i){if(st.dead||st.cut[i]||!ew(i))return;st.cut[i]=1;(st.hnd||(st.hnd=[0,0]))[i]=1;toast('엔진'+(i+1)+' 연료 차단 — 소화제 사용 가능','g')}
function bottle(i){if(st.dead||!ew(i)||st.edead[i]&&!st.fire[i])return;if(!st.cut[i])return toast('먼저 엔진'+(i+1)+' 화재 핸들을 당겨!','w');if(!st.bot[i])return toast('소화제가 비었다','w');st.bot[i]--;
 const p=wpos(engO[i].g,T1.clone());for(let k=0;k<30;k++)em(p,rv(8),rnd(.6,1.2),rnd(3,6),2);
 if(st.fire[i]>0){st.fire[i]-=.6+rnd(0,.15);if(st.fire[i]<=.03){st.fire[i]=0;st.ft[i]=0;toast('엔진'+(i+1)+' 화재 진압! 이제 한쪽 엔진으로 착륙','g')}else toast('불길이 약해졌지만 계속 탄다 — 소화제 한 번 더','w')}else toast('소화제 방출 (화재 없음)')}
function chunks(c,f){f=f||1;const mw=mat(0xe2e8f0),mb=mat(0x0369a1),mc=mat(0x262626),cs=[[new THREE.CylinderGeometry(.4,1.4,3.6,10),mw,[0,0,-7.5]],[new THREE.CylinderGeometry(1.42,1.42,4.2,10),mw,[0,.2,-2.5]],[new THREE.CylinderGeometry(1.42,1.38,4.4,10),mb,[0,-.1,2.5]],[new THREE.CylinderGeometry(1.35,.6,4,10),mw,[0,.1,7.2]],[new THREE.BoxGeometry(2.4,.5,2.8),mc,[-1.4,-.5,0]],[new THREE.BoxGeometry(2.4,.5,2.8),mc,[1.4,-.5,0]]];
 cs.forEach(([g,m,o])=>{const me=mesh(g,m);if(g.type=='CylinderGeometry')me.rotation.x=Math.PI/2;const h=new THREE.Group();h.add(me);h.scale.setScalar(1.8);const off=new V3(o[0],o[1],o[2]).multiplyScalar(1.8);
  h.position.copy(c).add(off.clone().applyQuaternion(P.quaternion));h.quaternion.copy(P.quaternion);S.add(h);
  const rad=off.clone().normalize().add(new V3(rnd(-.4,.4),rnd(0,.8),rnd(-.4,.4))).normalize().applyQuaternion(P.quaternion).multiplyScalar(rnd(14,34)*f);
  DB.push({o:h,v:st.v.clone().add(rad),w:rv(9),t:0,burn:1,sec:.9,hit:0,keep:1})})}
function crash(why){
 if(st.dead)return;st.dead=1;ap.on=0;P.updateMatrixWorld(true);P.getWorldPosition(deathPos);wreck.copy(deathPos);
 const spd=st.v.length(),sev=cl((spd-18)/55,0,1),gen=window._crg=(window._crg||0)+1;window._sev=sev;
 const T=(ms,f)=>setTimeout(()=>{if(window._crg!==gen)return;try{f()}catch(e){console.error(e)}},ms);
 boom(deathPos,1.2+1.4*sev,st.v);gearG.visible=false;Object.values(stump).forEach(x=>x.visible=false);
 // 충격 순서: 기어 → 날개 → 엔진 → 꼬리 → 동체 파편 (저속이면 동체가 대부분 남는다)
 [0,1].forEach(i=>{
  if(st.wing[i]&&sev>.15)T(120+i*280,()=>{detach(wingG[i],new V3(i?22:-22,8,4).multiplyScalar(.4+.6*sev),1.1);boom(wpos(wingG[i],new V3()),.7,st.v)});
  if(!st.edead[i])T(300+i*260,()=>{detach(engO[i].g,new V3(i?15:-15,-6,8).multiplyScalar(.4+.6*sev),.9)})});
 if(st.tail&&sev>.4)T(900,()=>{detach(tailG,new V3(0,14,18).multiplyScalar(.5+.5*sev),1)});
 if(sev>.3)T(1100,()=>chunks(deathPos,.35+.65*sev));
 T(250,()=>wreckGo());
 $('cp').style.display='none';
 setTimeout(()=>{if(!pil)msg('추락','원인: '+why,'r')},1700);if(pil)toast('기체 추락 — 조종사는 이미 탈출했다','w');else toast('기체 파괴: '+why,'w')}
function msg(h,t,tone,sink){$('mh').textContent=h;$('mh').style.color=tone=='r'?'#ff6b60':tone=='y'?'#ffb020':'#3ddc84';$('mt').textContent=t;
 const ok=(st.wing[0]?1:0)+(st.wing[1]?1:0)+(st.tail?1:0)+(!st.edead[0]?1:0)+(!st.edead[1]?1:0)+(st.dead?0:1);
 $('s1').textContent=(st.sink*196.85|0)+' fpm';$('s2').textContent=Math.round(st.maxAlt*3.281)+' ft';$('s3').textContent=st.dead?'완전 파괴':ok==6?'100% 정상':Math.round(ok/6*100)+'% 가동';$('msg').style.display='flex'}


/* ===== 잔해 · 소방차 ===== */
const FFT=[],WF={i:0},ZERO2=new V3();let FFS={on:0},ffCD=0;
function wreckGo(){fus.traverse(m=>{if(m.material&&!Array.isArray(m.material)&&m.material.color){m.material=m.material.clone();m.material.color.multiplyScalar(.28)}});
 const bm=mat(0x2a2623);for(let k=0,KN=Math.round(5+9*(window._sev==null?1:window._sev));k<KN;k++){const h=new THREE.Group(),o=mesh(new THREE.BoxGeometry(rnd(.4,2.2),rnd(.15,.5),rnd(.6,2.8)),k%3?bm:mat(0xcfd6dc));h.add(o);h.position.copy(deathPos).add(new V3(rnd(-3,3),rnd(0,3),rnd(-3,3)));S.add(h);
  DB.push({o:h,v:st.v.clone().multiplyScalar(.5).add(rv(16)).add(new V3(0,rnd(4,16),0)),w:rv(10),t:0,burn:k%2,sec:.5,hit:0,keep:1})}
 [400,900,1600,2600].forEach(t=>setTimeout(()=>{try{boom(deathPos.clone().add(rv(6)),1.1,ZERO2)}catch(e){}},t));
 WF.i=1;setTimeout(()=>{try{ffCall(deathPos.clone(),'wreck')}catch(e){}},1200)}
const ffMk=()=>{const g=new THREE.Group(),V=VK,rd=V.paint(0xc81e1e);V.chassis(g,2.4,-3.2,3.8,.78);V.cab(g,2.3,-3.7,-1.9,.95,1.4,0xc81e1e);for(const z of[-2.8,1.7,2.95])for(const x of[-1.08,1.08])V.wheel(g,x,z,.48,.34);
 V.cyl(g,1.0,5,rd,0,1.9,1.4,'z',20);V.box(g,.5,.3,3,V.chr,0,3.1,1.4);V.rod(g,[0,3.1,-.6],[0,3.7,-1.6],.12,V.dk);V.beacon(g,0,2.6,-2.6);g.visible=false;S.add(g);return g};
function ffCall(tg,mode){if(FFS.on)return;const f=(STN.fire||[]).slice().sort((a,b)=>Math.hypot(a.x-tg.x,a.z-tg.z)-Math.hypot(b.x-tg.x,b.z-tg.z));
 FFS={on:1,t:0,mode,tg:tg.clone(),ex:0,et:0,tr:[0,1,2].map(i=>{const g=FFT[i]||(FFT[i]=ffMk()),s=f[i%Math.max(1,f.length)],a=i*2.1+.5,R0=mode=='eng'?36:48,sx=s?s.x:tg.x+500,sz=s?s.z:tg.z+500;
  return{g,sx,sz,ex:tg.x+Math.cos(a)*R0,ez:tg.z+Math.sin(a)*R0,T:cl(Math.hypot(sx-tg.x,sz-tg.z)/16,8,45),ar:0}})};toast('소방차 출동!','g')}
function ffReset(){FFS={on:0};FFT.forEach(g=>g.visible=false);WF.i=0;ffCD=0}
function ffTick(dt){if(!st)return;
 if(WF.i>0&&st.dead){WF.i=Math.max(0,WF.i-dt/300);const f=WF.i;if(Math.random()<.6*f)em(deathPos.clone().add(rv(5)),new V3(rnd(-1,1),rnd(3,7),rnd(-1,1)),rnd(.8,1.4),rnd(6,12)*(.5+f),1);if(Math.random()<.5*f)em(deathPos.clone().add(rv(5)),new V3(0,rnd(4,8),0),rnd(3,6),rnd(10,20),0)}
 if(!FFS.on){if(!st.dead&&!st.air&&(st.fire[0]>0||st.fire[1]>0)&&st.v.length()<12){if((ffCD+=dt)>3){ffCD=0;ffCall(P.position,'eng')}}else ffCD=0;return}
 const F=FFS,eng=F.mode=='eng';if(eng){if(st.dead||st.air||st.v.length()>14){FFS={on:0};FFT.forEach(g=>g.visible=false);return}F.tg.copy(P.position)}F.t+=dt;let n=0;
 for(const o of F.tr){const g=o.g,a=Math.min(1,F.t/o.T),e=a*a*(3-2*a),x=o.sx+(o.ex-o.sx)*e,z=o.sz+(o.ez-o.sz)*e;g.visible=true;g.position.set(x,Math.max(0,terrain(x,z))+.1,z);
  if(a<1)g.rotation.y=Math.atan2(-(o.ex-o.sx),-(o.ez-o.sz));else{g.rotation.y=Math.atan2(-(F.tg.x-x),-(F.tg.z-z));o.ar=1;n++;g.updateMatrixWorld(true);const tp=g.localToWorld(new V3(0,3.7,-1.6)),v=new V3(F.tg.x-tp.x,F.tg.y!=null?0:0,F.tg.z-tp.z).multiplyScalar(1/.9);v.y=(F.tg.y||P.position.y)-tp.y+4.4;if(!F.ex)for(let k=0;k<3;k++)em(tp,v.clone().add(rv(1.2)),.9,1.3,3,9.8)}
  VK.roll(g);VK.blink()}
 if(n&&!F.ex){let out=0;if(eng){for(let i=0;i<2;i++){if(st.fire[i]>0){st.fire[i]=Math.max(0,st.fire[i]-dt*.07*n);st.ft[i]=0;if(st.fire[i]<=.02)st.fire[i]=0}}out=st.fire[0]<=0&&st.fire[1]<=0}else{WF.i=Math.max(0,WF.i-dt*.06*n);out=WF.i<=0}
  if(out){F.ex=1;toast('소방차가 화재를 진압했다','g')}}
 if(F.ex){F.et+=dt;if(F.et>9){FFT.forEach(g=>g.visible=false);FFS={on:0}}}}
